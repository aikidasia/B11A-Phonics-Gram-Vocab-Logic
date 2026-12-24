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

  // ../tmp/pf-build-phaser-shim-C3gkIX/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-C3gkIX/phaser-global-shim.cjs"(exports, module) {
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
  var WorkshopAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "clockwork_verb_lock_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/workshop_bgm.mp3",
        shieldPop: "assets/audio/sfx_shield_pop.wav",
        ratchet: "assets/audio/sfx_ratchet.wav",
        lockChime: "assets/audio/sfx_lock_chime.wav",
        backlash: "assets/audio/sfx_backlash.wav",
        victory: "assets/audio/sfx_victory.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
    }
    playShieldPop() {
      this.mgr.unlock();
      this.mgr.playSfx("shieldPop", { volume: 0.85, jitter: 0.06 });
    }
    playRatchet() {
      this.mgr.unlock();
      this.mgr.playSfx("ratchet", { volume: 0.78, jitter: 0.05 });
    }
    playLockChime() {
      this.mgr.unlock();
      this.mgr.playSfx("lockChime", { volume: 0.9 });
    }
    playBacklash() {
      this.mgr.unlock();
      this.mgr.playSfx("backlash", { volume: 0.88 });
    }
    playVictory() {
      this.mgr.unlock();
      this.mgr.playSfx("victory", { volume: 0.92 });
    }
    toggleMute() {
      this.mgr.unlock();
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/ui.ts
  var UIController = class {
    constructor(callbacks) {
      this.callbacks = callbacks;
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      if (isTouch) {
        this.step1Copy.textContent = "Tap or drag away the translucent glass shields to uncover the core subject.";
        this.step2Copy.textContent = "Tap a verb on the brass wheel to match singular or plural, then tap Engage!";
      }
      this.btnStart.addEventListener("click", () => {
        this.callbacks.onStart();
      });
      this.btnPlayAgain.addEventListener("click", () => {
        this.callbacks.onPlayAgain();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.setMutedVisual(muted);
      });
    }
    callbacks;
    hudTop = document.getElementById("hud-top");
    sentenceWrap = document.getElementById("sentence-wrap");
    sentenceText = document.getElementById("sentence-text");
    hudBottom = document.getElementById("hud-bottom");
    feedbackToast = document.getElementById("feedback-toast");
    hudPuzzle = document.getElementById("hud-puzzle");
    hudScore = document.getElementById("hud-score");
    hudStreak = document.getElementById("hud-streak");
    hudBest = document.getElementById("hud-best");
    btnMute = document.getElementById("btn-mute");
    titleModal = document.getElementById("title-modal");
    victoryModal = document.getElementById("victory-modal");
    btnStart = document.getElementById("btn-start");
    btnPlayAgain = document.getElementById("btn-play-again");
    victoryRank = document.getElementById("victory-rank");
    victoryCopy = document.getElementById("victory-copy");
    statScore = document.getElementById("stat-score");
    statAccuracy = document.getElementById("stat-accuracy");
    statStreak = document.getElementById("stat-streak");
    step1Copy = document.getElementById("step1-copy");
    step2Copy = document.getElementById("step2-copy");
    setMutedVisual(muted) {
      this.btnMute.textContent = muted ? "\u{1F507} Muted" : "\u{1F50A} Sound";
    }
    showTitle() {
      this.titleModal.classList.add("visible");
      this.victoryModal.classList.remove("visible");
      this.hudTop.classList.remove("visible");
      this.sentenceWrap.classList.remove("visible");
      this.hudBottom.classList.remove("visible");
    }
    showGameplay() {
      this.titleModal.classList.remove("visible");
      this.victoryModal.classList.remove("visible");
      this.hudTop.classList.add("visible");
      this.sentenceWrap.classList.add("visible");
      this.hudBottom.classList.add("visible");
    }
    showVictory(params) {
      this.titleModal.classList.remove("visible");
      this.victoryModal.classList.add("visible");
      this.hudTop.classList.add("visible");
      this.sentenceWrap.classList.remove("visible");
      this.hudBottom.classList.remove("visible");
      const pct = Math.round(params.firstTryCount / Math.max(1, params.totalPuzzles) * 100);
      let rank = "Apprentice Watchmaker";
      let copy = "The observatory tower is turning! Practice stripping prepositional phrases to lock even faster.";
      if (pct >= 90) {
        rank = "Grand Horologist";
        copy = "Flawless craftsmanship! Every brass gear train meshed with golden precision.";
      } else if (pct >= 70) {
        rank = "Master Watchmaker";
        copy = "Splendid alignment! Your sharp eye spotted the true subject beneath the distractors.";
      }
      this.victoryRank.textContent = rank;
      this.victoryCopy.textContent = copy;
      this.statScore.textContent = String(params.score);
      this.statAccuracy.textContent = `${pct}%`;
      this.statStreak.textContent = String(params.bestStreak);
      this.hudBest.textContent = String(Math.max(params.highScore, params.score));
    }
    updateHud(params) {
      this.hudPuzzle.textContent = `${Math.min(params.puzzleIndex + 1, params.totalPuzzles)} / ${params.totalPuzzles}`;
      this.hudScore.textContent = String(params.score);
      this.hudStreak.textContent = String(params.streak);
      this.hudBest.textContent = String(Math.max(params.highScore, params.score));
    }
    updateSentence(puzzle, strippedCount, selectedVerb, verbState) {
      this.sentenceText.innerHTML = "";
      const subjSpan = document.createElement("span");
      subjSpan.className = "tok-subject";
      subjSpan.textContent = puzzle.subject;
      this.sentenceText.appendChild(subjSpan);
      puzzle.distractors.forEach((phrase, idx) => {
        this.sentenceText.appendChild(document.createTextNode(" "));
        const dSpan = document.createElement("span");
        dSpan.className = idx < strippedCount ? "tok-distractor stripped" : "tok-distractor";
        dSpan.textContent = phrase;
        this.sentenceText.appendChild(dSpan);
      });
      this.sentenceText.appendChild(document.createTextNode(" "));
      const verbSpan = document.createElement("span");
      verbSpan.className = verbState === "locked" ? "tok-verb locked" : verbState === "wrong" ? "tok-verb wrong" : "tok-verb";
      verbSpan.textContent = selectedVerb || "___";
      this.sentenceText.appendChild(verbSpan);
      this.sentenceText.appendChild(document.createTextNode(" " + puzzle.predicate));
    }
    setFeedback(message, tone = "neutral") {
      this.feedbackToast.textContent = message;
      this.feedbackToast.classList.remove("success", "error");
      if (tone === "success") this.feedbackToast.classList.add("success");
      if (tone === "error") this.feedbackToast.classList.add("error");
    }
  };

  // src/scenes/WorkshopScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/puzzles.ts
  var PUZZLES = [
    // 1-4: Singular subjects with plural-sounding prepositional phrases
    {
      id: 1,
      subject: "The basket",
      subjectCategory: "Singular",
      subjectNumber: "Singular",
      distractors: ["of red apples"],
      predicate: "on the counter.",
      verbOptions: ["sit", "sits"],
      correctVerb: "sits",
      hint: "Ignore 'of red apples' \u2014 'The basket' is singular, so use 'sits'."
    },
    {
      id: 2,
      subject: "The box",
      subjectCategory: "Singular",
      subjectNumber: "Singular",
      distractors: ["of chocolates"],
      predicate: "on the top shelf.",
      verbOptions: ["are", "is"],
      correctVerb: "is",
      hint: "Ignore 'of chocolates' \u2014 'The box' is singular, so use 'is'."
    },
    {
      id: 3,
      subject: "A flock",
      subjectCategory: "Singular",
      subjectNumber: "Singular",
      distractors: ["of bright parrots"],
      predicate: "over the tall trees.",
      verbOptions: ["fly", "flies", "were"],
      correctVerb: "flies",
      hint: "Ignore 'of bright parrots' \u2014 'A flock' is one group (singular), so use 'flies'."
    },
    {
      id: 4,
      subject: "Each",
      subjectCategory: "Singular",
      subjectNumber: "Singular",
      distractors: ["of the kittens", "in the basket"],
      predicate: "warm milk.",
      verbOptions: ["drink", "drinks", "are"],
      correctVerb: "drinks",
      hint: "Ignore both prepositional phrases \u2014 'Each' is always singular, so use 'drinks'."
    },
    // 5-8: Plural subjects with singular-sounding prepositional phrases
    {
      id: 5,
      subject: "The keys",
      subjectCategory: "Plural",
      subjectNumber: "Plural",
      distractors: ["to the front door"],
      predicate: "missing.",
      verbOptions: ["is", "are"],
      correctVerb: "are",
      hint: "Ignore 'to the front door' \u2014 'The keys' is plural, so use 'are'."
    },
    {
      id: 6,
      subject: "The dogs",
      subjectCategory: "Plural",
      subjectNumber: "Plural",
      distractors: ["in the backyard"],
      predicate: "at the squirrel.",
      verbOptions: ["barks", "bark"],
      correctVerb: "bark",
      hint: "Ignore 'in the backyard' \u2014 'The dogs' is plural, so use 'bark'."
    },
    {
      id: 7,
      subject: "The gears",
      subjectCategory: "Plural",
      subjectNumber: "Plural",
      distractors: ["inside the brass tower"],
      predicate: "at midnight.",
      verbOptions: ["spins", "spin", "was"],
      correctVerb: "spin",
      hint: "Ignore 'inside the brass tower' \u2014 'The gears' is plural, so use 'spin'."
    },
    {
      id: 8,
      subject: "The cookies",
      subjectCategory: "Plural",
      subjectNumber: "Plural",
      distractors: ["on the baking tray", "near the stove"],
      predicate: "golden brown.",
      verbOptions: ["looks", "look", "is"],
      correctVerb: "look",
      hint: "Ignore the prepositional phrases \u2014 'The cookies' is plural, so use 'look'."
    },
    // 9-12: Compound subjects ("and" = plural; "or/nor" = matches nearer subject)
    {
      id: 9,
      subject: "Maya and Leo",
      subjectCategory: "Compound (and)",
      subjectNumber: "Plural",
      distractors: ["with their puppy"],
      predicate: "to the park.",
      verbOptions: ["walks", "walk", "is"],
      correctVerb: "walk",
      hint: "'Maya and Leo' joined by 'and' makes a plural subject, so use 'walk'."
    },
    {
      id: 10,
      subject: "The watchmaker and his helper",
      subjectCategory: "Compound (and)",
      subjectNumber: "Plural",
      distractors: ["at the workbench"],
      predicate: "tiny springs.",
      verbOptions: ["polishes", "polish", "was"],
      correctVerb: "polish",
      hint: "Two people joined by 'and' are plural, so use 'polish'."
    },
    {
      id: 11,
      subject: "Either the owls or the fox",
      subjectCategory: "Compound (or/nor)",
      subjectNumber: "Singular",
      distractors: ["in the woods"],
      predicate: "at dusk.",
      verbOptions: ["hunt", "hunts", "are"],
      correctVerb: "hunts",
      hint: "With 'or', match the nearer subject: 'the fox' is singular, so use 'hunts'."
    },
    {
      id: 12,
      subject: "Neither the captain nor the sailors",
      subjectCategory: "Compound (or/nor)",
      subjectNumber: "Plural",
      distractors: ["on the tall ship"],
      predicate: "the storm.",
      verbOptions: ["fears", "fear", "was"],
      correctVerb: "fear",
      hint: "With 'nor', match the nearer subject: 'the sailors' is plural, so use 'fear'."
    }
  ];

  // src/scenes/WorkshopScene.ts
  var WorkshopScene = class extends import_phaser.default.Scene {
    deps;
    // Game state
    screen = "title";
    score = 0;
    streak = 0;
    bestStreak = 0;
    highScore = 0;
    firstTryCount = 0;
    puzzleIndex = 0;
    puzzleHadMiss = false;
    selectedVerbIndex = 0;
    isLocked = false;
    isBacklashing = false;
    advanceTimer = 0;
    backlashTimer = 0;
    backlashFlashTimer = 0;
    // Layout metrics
    gearDia = 280;
    subjX = 400;
    subjY = 380;
    verbX = 680;
    verbY = 380;
    meshX = 540;
    meshY = 380;
    engageX = 540;
    engageY = 530;
    // Display objects
    bg;
    towerGear;
    towerGlow;
    subjectGear;
    verbGear;
    meshBracket;
    subjectText;
    subjectSubLabel;
    engageContainer;
    engageSprite;
    engageRing;
    engageLabel;
    rotateUpBtn;
    rotateDownBtn;
    // Dynamic puzzle objects
    shields = [];
    verbPlaques = [];
    sparks = [];
    // Animation angles & speeds
    verbWheelAngle = 0;
    verbWheelTargetAngle = 0;
    subjectSpinSpeed = 0.08;
    verbSpinOffset = 0;
    towerSpinSpeed = 0.14;
    pulseTime = 0;
    // Gamepad edge-trigger state
    prevPadA = false;
    prevPadUp = false;
    prevPadDown = false;
    // Bound handlers
    resizeHandler;
    constructor() {
      super({ key: "WorkshopScene" });
    }
    setDeps(deps) {
      this.deps = deps;
      this.highScore = deps.initialHighScore;
    }
    init() {
      this.screen = "title";
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.firstTryCount = 0;
      this.puzzleIndex = 0;
      this.puzzleHadMiss = false;
      this.selectedVerbIndex = 0;
      this.isLocked = false;
      this.isBacklashing = false;
      this.advanceTimer = 0;
      this.backlashTimer = 0;
      this.backlashFlashTimer = 0;
      this.shields = [];
      this.verbPlaques = [];
      this.sparks = [];
      this.verbWheelAngle = 0;
      this.verbWheelTargetAngle = 0;
      this.subjectSpinSpeed = 0.08;
      this.verbSpinOffset = 0;
      this.towerSpinSpeed = 0.14;
      this.pulseTime = 0;
    }
    preload() {
      this.load.image("workshop_bg", "assets/backgrounds/workshop_bg.png");
      this.load.image("subject_gear", "assets/sprites/subject_gear.png");
      this.load.image("verb_gear", "assets/sprites/verb_gear.png");
      this.load.image("tower_gear", "assets/sprites/tower_gear.png");
      this.load.image("distractor_shield", "assets/sprites/distractor_shield.png");
      this.load.image("engage_lever", "assets/sprites/engage_lever.png");
    }
    create() {
      this.ensureSparkTexture();
      this.bg = this.add.image(0, 0, "workshop_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.towerGlow = this.add.graphics().setDepth(1);
      this.towerGear = this.add.image(0, 0, "tower_gear").setOrigin(0.5, 0.5).setDepth(2);
      this.subjectGear = this.add.image(0, 0, "subject_gear").setOrigin(0.5, 0.5).setDepth(5);
      this.verbGear = this.add.image(0, 0, "verb_gear").setOrigin(0.5, 0.5).setDepth(5);
      this.meshBracket = this.add.graphics().setDepth(8);
      this.subjectText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "26px",
        fontStyle: "bold",
        color: "#ffe394",
        align: "center",
        wordWrap: { width: 170 },
        shadow: { offsetX: 0, offsetY: 2, color: "#000000", blur: 6, fill: true }
      }).setOrigin(0.5, 0.5).setDepth(7);
      this.subjectSubLabel = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#9de2dc",
        align: "center",
        backgroundColor: "rgba(18, 16, 30, 0.85)",
        padding: { x: 8, y: 3 }
      }).setOrigin(0.5, 0.5).setDepth(7);
      this.engageContainer = this.add.container(0, 0).setDepth(14);
      this.engageRing = this.add.graphics();
      this.engageSprite = this.add.image(0, 0, "engage_lever").setOrigin(0.5, 0.5);
      this.engageLabel = this.add.text(0, 0, "ENGAGE", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#fff4cf",
        backgroundColor: "rgba(18, 14, 24, 0.88)",
        padding: { x: 10, y: 3 },
        shadow: { offsetX: 0, offsetY: 1, color: "#000000", blur: 3, fill: true }
      }).setOrigin(0.5, 0.5);
      this.engageContainer.add([this.engageRing, this.engageSprite, this.engageLabel]);
      this.engageSprite.setInteractive({ useHandCursor: true });
      this.engageSprite.on("pointerdown", () => {
        if (this.screen !== "playing") return;
        this.deps.audio.unlockAndStartBgm();
        this.tryEngage();
      });
      this.rotateUpBtn = this.createRotateButton("\u25B2", () => this.stepVerb(-1));
      this.rotateDownBtn = this.createRotateButton("\u25BC", () => this.stepVerb(1));
      this.verbGear.setInteractive({ useHandCursor: true });
      this.verbGear.on("pointerdown", () => {
        if (this.screen !== "playing" || this.isLocked || this.isBacklashing) return;
        this.deps.audio.unlockAndStartBgm();
        this.stepVerb(1);
      });
      this.input.keyboard?.on("keydown", (ev) => {
        if (ev.code === "KeyM") {
          const muted = this.deps.audio.toggleMute();
          this.deps.ui.setMutedVisual(muted);
          return;
        }
        if (this.screen === "title" && (ev.code === "Space" || ev.code === "Enter")) {
          ev.preventDefault();
          this.startNewRun();
          return;
        }
        if (this.screen === "gameover" && (ev.code === "Space" || ev.code === "Enter")) {
          ev.preventDefault();
          this.startNewRun();
          return;
        }
        if (this.screen !== "playing") return;
        this.deps.audio.unlockAndStartBgm();
        if (ev.code === "ArrowUp" || ev.code === "KeyW" || ev.code === "ArrowLeft" || ev.code === "KeyA") {
          ev.preventDefault();
          this.stepVerb(-1);
        } else if (ev.code === "ArrowDown" || ev.code === "KeyS" || ev.code === "ArrowRight" || ev.code === "KeyD") {
          ev.preventDefault();
          this.stepVerb(1);
        } else if (ev.code === "Space" || ev.code === "Enter") {
          ev.preventDefault();
          const nextShield = this.shields.find((s) => !s.stripped);
          if (nextShield) {
            this.stripShield(nextShield);
          } else {
            this.tryEngage();
          }
        }
      });
      this.layout();
      this.resizeHandler = () => this.layout();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.loadPuzzle(0, false);
      this.deps.ui.showTitle();
    }
    ensureSparkTexture() {
      if (this.textures.exists("spark_dot")) return;
      const canvasTex = this.textures.createCanvas("spark_dot", 32, 32);
      if (!canvasTex) return;
      const ctx = canvasTex.getContext();
      const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
      grad.addColorStop(0, "rgba(255, 255, 240, 1)");
      grad.addColorStop(0.35, "rgba(255, 218, 105, 0.95)");
      grad.addColorStop(0.75, "rgba(240, 145, 35, 0.45)");
      grad.addColorStop(1, "rgba(240, 145, 35, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 32, 32);
      canvasTex.refresh();
    }
    createRotateButton(symbol, onClick) {
      const c = this.add.container(0, 0).setDepth(13);
      const g = this.add.graphics();
      g.fillStyle(2629141, 0.92);
      g.lineStyle(2, 15252322, 0.9);
      g.fillCircle(0, 0, 22);
      g.strokeCircle(0, 0, 22);
      const t = this.add.text(0, 0, symbol, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "16px",
        color: "#f6d786"
      }).setOrigin(0.5, 0.5);
      const hit = this.add.zone(0, 0, 48, 48).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", () => {
        if (this.screen !== "playing" || this.isLocked || this.isBacklashing) return;
        this.deps.audio.unlockAndStartBgm();
        onClick();
      });
      c.add([g, t, hit]);
      return c;
    }
    startNewRun() {
      this.deps.audio.unlockAndStartBgm();
      this.screen = "playing";
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.firstTryCount = 0;
      this.puzzleIndex = 0;
      this.deps.ui.showGameplay();
      this.loadPuzzle(0, true);
    }
    getCurrentPuzzle() {
      return PUZZLES[Math.min(this.puzzleIndex, PUZZLES.length - 1)];
    }
    clearDynamicPuzzleObjects() {
      for (const s of this.shields) {
        s.container.destroy();
      }
      this.shields = [];
      for (const p of this.verbPlaques) {
        p.container.destroy();
      }
      this.verbPlaques = [];
    }
    loadPuzzle(index, showPrompt) {
      this.clearDynamicPuzzleObjects();
      this.puzzleIndex = index;
      this.puzzleHadMiss = false;
      this.isLocked = false;
      this.isBacklashing = false;
      this.advanceTimer = 0;
      this.backlashTimer = 0;
      this.backlashFlashTimer = 0;
      const puzzle = this.getCurrentPuzzle();
      const wrongIdx = puzzle.verbOptions.findIndex((v) => v !== puzzle.correctVerb);
      this.selectedVerbIndex = wrongIdx >= 0 ? wrongIdx : 0;
      this.verbWheelAngle = this.getAngleForVerbIndex(this.selectedVerbIndex, puzzle.verbOptions.length);
      this.verbWheelTargetAngle = this.verbWheelAngle;
      this.subjectSpinSpeed = 0.04;
      this.towerSpinSpeed = 0.14;
      this.subjectGear.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      this.verbGear.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      this.subjectText.setText(puzzle.subject);
      this.subjectText.setAlpha(0.32);
      this.subjectSubLabel.setText("HIDDEN SUBJECT");
      this.subjectSubLabel.setColor("#a09a8e");
      const count = puzzle.distractors.length;
      puzzle.distractors.forEach((phrase, i) => {
        const container = this.add.container(0, 0).setDepth(11 + i);
        const plate = this.add.image(0, 0, "distractor_shield").setOrigin(0.5, 0.5).setAlpha(0.94);
        const label = this.add.text(0, -4, phrase, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "19px",
          fontStyle: "bold",
          color: "#142026",
          align: "center",
          wordWrap: { width: 220 }
        }).setOrigin(0.5, 0.5);
        const tag = this.add.text(0, 26, "DISTRACTOR \u2014 TAP OR DRAG OFF", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "10px",
          fontStyle: "bold",
          color: "#1b474d",
          backgroundColor: "rgba(210, 246, 242, 0.85)",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5, 0.5);
        container.add([plate, label, tag]);
        const shield = {
          index: i,
          phrase,
          container,
          plate,
          label,
          tag,
          stripped: false,
          homeX: 0,
          homeY: 0,
          homeAngle: count === 1 ? -2.5 : i === 0 ? -4 : 3.5,
          dragging: false,
          dragStartX: 0,
          dragStartY: 0,
          pointerStartX: 0,
          pointerStartY: 0
        };
        plate.setInteractive({ useHandCursor: true });
        plate.on("pointerdown", (pointer) => {
          if (this.screen !== "playing" || shield.stripped || this.isLocked) return;
          this.deps.audio.unlockAndStartBgm();
          shield.dragging = true;
          shield.dragStartX = shield.container.x;
          shield.dragStartY = shield.container.y;
          shield.pointerStartX = pointer.x;
          shield.pointerStartY = pointer.y;
        });
        this.shields.push(shield);
      });
      this.input.off("pointermove");
      this.input.off("pointerup");
      this.input.on("pointermove", (pointer) => {
        for (const s of this.shields) {
          if (!s.dragging || s.stripped) continue;
          const dx = pointer.x - s.pointerStartX;
          const dy = pointer.y - s.pointerStartY;
          s.container.setPosition(s.dragStartX + dx, s.dragStartY + dy);
          if (Math.hypot(dx, dy) > 48) {
            s.dragging = false;
            this.stripShield(s, dx, dy);
          }
        }
      });
      this.input.on("pointerup", () => {
        for (const s of this.shields) {
          if (!s.dragging || s.stripped) continue;
          s.dragging = false;
          this.stripShield(s);
        }
      });
      puzzle.verbOptions.forEach((verb, i) => {
        const container = this.add.container(0, 0).setDepth(10);
        const bg = this.add.graphics();
        const label = this.add.text(0, 0, verb, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "22px",
          fontStyle: "bold",
          color: "#fff4d2",
          align: "center",
          shadow: { offsetX: 0, offsetY: 1, color: "#000000", blur: 3, fill: true }
        }).setOrigin(0.5, 0.5);
        const hit = this.add.zone(0, 0, 108, 48).setInteractive({ useHandCursor: true });
        hit.on("pointerdown", (_ptr, _lx, _ly, ev) => {
          ev.stopPropagation();
          if (this.screen !== "playing" || this.isLocked || this.isBacklashing) return;
          this.deps.audio.unlockAndStartBgm();
          this.selectVerb(i);
        });
        container.add([bg, label, hit]);
        this.verbPlaques.push({ index: i, verb, container, bg, label });
      });
      this.layout();
      this.refreshVerbPlaques();
      this.syncUI(showPrompt ? "neutral" : void 0);
    }
    getAngleForVerbIndex(idx, total) {
      const step = Math.PI * 2 / Math.max(1, total);
      return -idx * step;
    }
    stripShield(shield, dirX = -1, dirY = -0.6) {
      if (shield.stripped) return;
      shield.stripped = true;
      shield.plate.disableInteractive();
      this.deps.audio.playShieldPop();
      const len = Math.max(1, Math.hypot(dirX, dirY));
      const flyX = shield.container.x + dirX / len * 260;
      const flyY = shield.container.y + dirY / len * 200;
      this.tweens.add({
        targets: shield.container,
        x: flyX,
        y: flyY,
        angle: shield.homeAngle + (dirX >= 0 ? 18 : -18),
        alpha: 0,
        scaleX: 0.78,
        scaleY: 0.78,
        duration: 320,
        ease: "Cubic.easeOut"
      });
      this.spawnSparks(shield.homeX, shield.homeY, 10, 10347228);
      const remaining = this.getShieldsRemaining();
      if (remaining === 0) {
        const puzzle = this.getCurrentPuzzle();
        this.subjectText.setAlpha(1);
        this.subjectSubLabel.setText(puzzle.subjectCategory.toUpperCase());
        this.subjectSubLabel.setColor("#ffe394");
        this.tweens.add({
          targets: this.subjectText,
          scale: { from: 0.88, to: 1.04 },
          duration: 220,
          yoyo: true,
          ease: "Back.easeOut"
        });
      }
      this.syncUI("neutral");
    }
    stepVerb(delta) {
      const puzzle = this.getCurrentPuzzle();
      const n = puzzle.verbOptions.length;
      this.selectedVerbIndex = (this.selectedVerbIndex + delta + n) % n;
      const step = Math.PI * 2 / n;
      this.verbWheelTargetAngle -= delta * step;
      this.deps.audio.playRatchet();
      this.refreshVerbPlaques();
      this.syncUI();
    }
    selectVerb(targetIdx) {
      const puzzle = this.getCurrentPuzzle();
      const n = puzzle.verbOptions.length;
      if (targetIdx === this.selectedVerbIndex) return;
      let diff = targetIdx - this.selectedVerbIndex;
      if (diff > n / 2) diff -= n;
      if (diff < -n / 2) diff += n;
      this.selectedVerbIndex = targetIdx;
      const step = Math.PI * 2 / n;
      this.verbWheelTargetAngle -= diff * step;
      this.deps.audio.playRatchet();
      this.refreshVerbPlaques();
      this.syncUI();
    }
    tryEngage() {
      if (this.isLocked || this.isBacklashing) return;
      const remaining = this.getShieldsRemaining();
      if (remaining > 0) {
        this.deps.audio.playRatchet();
        for (const s of this.shields) {
          if (!s.stripped) {
            this.tweens.add({
              targets: s.container,
              scale: { from: 1, to: 1.08 },
              duration: 140,
              yoyo: true,
              repeat: 1
            });
          }
        }
        this.deps.ui.setFeedback(
          `Strip the ${remaining === 1 ? "translucent distractor shield" : `${remaining} distractor shields`} first to expose the true subject!`,
          "error"
        );
        return;
      }
      const puzzle = this.getCurrentPuzzle();
      const chosen = puzzle.verbOptions[this.selectedVerbIndex];
      if (chosen === puzzle.correctVerb) {
        this.handleCorrectLock(puzzle);
      } else {
        this.handleBacklash(puzzle);
      }
    }
    handleCorrectLock(puzzle) {
      this.isLocked = true;
      this.advanceTimer = 1.75;
      this.subjectSpinSpeed = 2.6;
      this.towerSpinSpeed = 3.2;
      if (!this.puzzleHadMiss) {
        this.firstTryCount++;
        this.streak++;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        this.score += 100 + Math.min(this.streak - 1, 5) * 25;
      } else {
        this.score += 60;
      }
      if (this.score > this.highScore) {
        this.highScore = this.score;
        this.deps.onSaveProgress(this.highScore, this.bestStreak, false);
      }
      this.deps.audio.playLockChime();
      navigator.vibrate?.(18);
      this.spawnSparks(this.meshX, this.meshY, 44, 16767083);
      this.spawnSparks(this.towerGear.x, this.towerGear.y, 16, 16771230);
      this.tweens.add({
        targets: this.engageContainer,
        scale: { from: 1, to: 1.12 },
        duration: 160,
        yoyo: true
      });
      this.deps.ui.updateHud({
        puzzleIndex: this.puzzleIndex,
        totalPuzzles: PUZZLES.length,
        score: this.score,
        streak: this.streak,
        highScore: this.highScore
      });
      this.deps.ui.updateSentence(puzzle, puzzle.distractors.length, puzzle.correctVerb, "locked");
      this.deps.ui.setFeedback(
        `Golden lock! "${puzzle.subject}" (${puzzle.subjectNumber}) meshes with "${puzzle.correctVerb}"!`,
        "success"
      );
    }
    handleBacklash(puzzle) {
      this.puzzleHadMiss = true;
      this.streak = 0;
      this.isBacklashing = true;
      this.backlashTimer = 0.65;
      this.backlashFlashTimer = 0.24;
      this.deps.audio.playBacklash();
      navigator.vibrate?.([25, 40, 25]);
      this.cameras.main.shake(300, 0.011);
      this.verbGear.setTint(16733491).setTintMode(import_phaser.default.TintModes.FILL);
      this.subjectGear.setTint(16742212).setTintMode(import_phaser.default.TintModes.FILL);
      this.spawnSparks(this.meshX, this.meshY, 18, 16739146);
      this.subjectSpinSpeed = -4.2;
      this.verbWheelTargetAngle -= 0.75;
      this.deps.ui.updateHud({
        puzzleIndex: this.puzzleIndex,
        totalPuzzles: PUZZLES.length,
        score: this.score,
        streak: this.streak,
        highScore: this.highScore
      });
      this.deps.ui.updateSentence(
        puzzle,
        puzzle.distractors.length,
        puzzle.verbOptions[this.selectedVerbIndex],
        "wrong"
      );
      this.deps.ui.setFeedback(`Clockwork backlash! ${puzzle.hint}`, "error");
    }
    spawnSparks(x, y, count, tint) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 70 + Math.random() * 240;
        const scale = 0.32 + Math.random() * 0.55;
        const sprite = this.add.image(x, y, "spark_dot").setDepth(18).setScale(scale).setTint(tint).setBlendMode(import_phaser.default.BlendModes.ADD);
        this.sparks.push({
          sprite,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.45,
          scale
        });
      }
    }
    getShieldsRemaining() {
      let n = 0;
      for (const s of this.shields) {
        if (!s.stripped) n++;
      }
      return n;
    }
    syncUI(feedbackTone) {
      const puzzle = this.getCurrentPuzzle();
      const strippedCount = puzzle.distractors.length - this.getShieldsRemaining();
      const chosen = puzzle.verbOptions[this.selectedVerbIndex] ?? "";
      this.deps.ui.updateHud({
        puzzleIndex: this.puzzleIndex,
        totalPuzzles: PUZZLES.length,
        score: this.score,
        streak: this.streak,
        highScore: this.highScore
      });
      this.deps.ui.updateSentence(
        puzzle,
        strippedCount,
        chosen,
        this.isLocked ? "locked" : "selecting"
      );
      if (feedbackTone === "neutral") {
        const rem = this.getShieldsRemaining();
        if (rem > 0) {
          this.deps.ui.setFeedback(
            rem === 1 ? "Step 1: Strip the translucent distractor shield to reveal the true subject!" : `Step 1: Strip both translucent distractor shields (${rem} left) to reveal the true subject!`,
            "neutral"
          );
        } else {
          this.deps.ui.setFeedback(
            "Step 2: Rotate the Verb Wheel to match the subject, then press ENGAGE!",
            "neutral"
          );
        }
      }
    }
    refreshVerbPlaques() {
      const radius = this.gearDia * 0.305;
      const count = this.verbPlaques.length;
      const step = Math.PI * 2 / Math.max(1, count);
      const compact = this.gearDia < 220;
      this.verbPlaques.forEach((p, idx) => {
        const a = Math.PI + idx * step + this.verbWheelAngle;
        const px = this.verbX + Math.cos(a) * radius;
        const py = this.verbY + Math.sin(a) * radius;
        p.container.setPosition(px, py);
        const isSelected = idx === this.selectedVerbIndex;
        p.bg.clear();
        const pw = compact ? 74 : 96;
        const ph = compact ? 32 : 40;
        if (isSelected) {
          p.bg.fillStyle(this.isLocked ? 1793603 : 4927762, 0.96);
          p.bg.lineStyle(2.5, this.isLocked ? 7271864 : 16769154, 1);
        } else {
          p.bg.fillStyle(2037542, 0.9);
          p.bg.lineStyle(1.5, 11041852, 0.78);
        }
        p.bg.fillRoundedRect(-pw / 2, -ph / 2, pw, ph, 10);
        p.bg.strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, 10);
        p.label.setFontSize(compact ? "16px" : "21px");
        p.label.setColor(isSelected ? "#fff6d4" : "#d6c4a0");
        p.container.setScale(isSelected ? 1.08 : 0.94);
      });
    }
    drawMeshingBracket() {
      this.meshBracket.clear();
      const r = this.gearDia * 0.14;
      this.meshBracket.lineStyle(3, this.isLocked ? 7271864 : 16768122, 0.92);
      this.meshBracket.fillStyle(this.isLocked ? 2520404 : 3876628, 0.9);
      const topY = this.meshY - r - 12;
      this.meshBracket.fillTriangle(
        this.meshX - 10,
        topY - 12,
        this.meshX + 10,
        topY - 12,
        this.meshX,
        topY + 2
      );
      this.meshBracket.strokeTriangle(
        this.meshX - 10,
        topY - 12,
        this.meshX + 10,
        topY - 12,
        this.meshX,
        topY + 2
      );
    }
    layout() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (w <= 0 || h <= 0) return;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const towerX = w * 0.885;
      const towerY = h < 460 ? h * 0.34 : h * 0.27;
      const towerScale = Math.min(w, h) * 42e-5;
      this.towerGear.setPosition(towerX, towerY).setScale(Math.max(0.24, Math.min(0.46, towerScale)));
      this.towerGlow.clear();
      this.towerGlow.fillStyle(16766576, 0.14);
      this.towerGlow.fillCircle(towerX, towerY, this.towerGear.displayWidth * 0.56);
      const isShort = h < 460;
      const topSafe = isShort ? 96 : Math.min(156, h * 0.23);
      const bottomSafe = isShort ? 46 : 66;
      const playH = Math.max(180, h - topSafe - bottomSafe);
      const playY = topSafe + playH * 0.48;
      this.gearDia = Math.min(playH * 0.86, w * 0.35, 344);
      const gearScale = this.gearDia / 512;
      this.meshX = w * 0.5;
      this.meshY = playY;
      this.subjX = this.meshX - this.gearDia * 0.485;
      this.subjY = playY;
      this.verbX = this.meshX + this.gearDia * 0.485;
      this.verbY = playY;
      this.subjectGear.setPosition(this.subjX, this.subjY).setScale(gearScale);
      this.verbGear.setPosition(this.verbX, this.verbY).setScale(gearScale);
      const subjFontSize = Math.max(15, Math.round(this.gearDia * 0.088));
      this.subjectText.setPosition(this.subjX, this.subjY - this.gearDia * 0.03).setFontSize(`${subjFontSize}px`).setWordWrapWidth(this.gearDia * 0.56);
      this.subjectSubLabel.setPosition(this.subjX, this.subjY + this.gearDia * 0.21).setFontSize(`${Math.max(10, Math.round(this.gearDia * 0.042))}px`);
      const shieldScale = this.gearDia * 0.92 / 512;
      const count = this.shields.length;
      this.shields.forEach((s, i) => {
        const offsetY = count === 1 ? 0 : i === 0 ? -this.gearDia * 0.11 : this.gearDia * 0.13;
        s.homeX = this.subjX;
        s.homeY = this.subjY + offsetY;
        if (!s.stripped && !s.dragging) {
          s.container.setPosition(s.homeX, s.homeY).setAngle(s.homeAngle).setScale(1);
        }
        s.plate.setScale(shieldScale);
        const shieldFont = Math.max(13, Math.round(this.gearDia * 0.068));
        s.label.setFontSize(`${shieldFont}px`).setWordWrapWidth(this.gearDia * 0.72);
        s.label.setPosition(0, -this.gearDia * 0.035);
        s.tag.setPosition(0, this.gearDia * 0.105).setFontSize(`${Math.max(9, Math.round(this.gearDia * 0.034))}px`);
      });
      const engageScale = Math.max(0.28, Math.min(0.44, this.gearDia * 0.34 / 256));
      this.engageX = this.meshX;
      this.engageY = Math.min(h - bottomSafe - 36, playY + this.gearDia * 0.43);
      this.engageContainer.setPosition(this.engageX, this.engageY);
      this.engageSprite.setScale(engageScale);
      this.engageLabel.setPosition(0, this.engageSprite.displayHeight * 0.48);
      const btnX = Math.min(w - 36, this.verbX + this.gearDia * 0.57);
      this.rotateUpBtn.setPosition(btnX, this.verbY - 34);
      this.rotateDownBtn.setPosition(btnX, this.verbY + 34);
      this.drawMeshingBracket();
      this.refreshVerbPlaques();
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      const pad = pads?.[0];
      if (!pad) return;
      const btnA = Boolean(pad.buttons[0]?.pressed);
      const up = Boolean(pad.buttons[12]?.pressed || (pad.axes[1] ?? 0) < -0.6);
      const down = Boolean(pad.buttons[13]?.pressed || (pad.axes[1] ?? 0) > 0.6);
      if (btnA && !this.prevPadA) {
        if (this.screen !== "playing") {
          this.startNewRun();
        } else {
          const nextShield = this.shields.find((s) => !s.stripped);
          if (nextShield) this.stripShield(nextShield);
          else this.tryEngage();
        }
      }
      if (this.screen === "playing" && !this.isLocked && !this.isBacklashing) {
        if (up && !this.prevPadUp) this.stepVerb(-1);
        if (down && !this.prevPadDown) this.stepVerb(1);
      }
      this.prevPadA = btnA;
      this.prevPadUp = up;
      this.prevPadDown = down;
    }
    stepSimulation(dtSec) {
      const dt = Math.min(dtSec, 0.05);
      this.pulseTime += dt;
      this.pollGamepad();
      this.towerGear.rotation += this.towerSpinSpeed * dt;
      if (this.isLocked) {
        this.subjectGear.rotation += this.subjectSpinSpeed * dt;
        this.verbSpinOffset -= this.subjectSpinSpeed * dt;
        this.verbGear.rotation = this.verbWheelAngle + this.verbSpinOffset;
        this.advanceTimer -= dt;
        if (this.advanceTimer <= 0) {
          if (this.puzzleIndex + 1 < PUZZLES.length) {
            this.loadPuzzle(this.puzzleIndex + 1, true);
          } else {
            this.finishRun();
          }
        }
      } else if (this.isBacklashing) {
        this.subjectGear.rotation += this.subjectSpinSpeed * dt;
        this.subjectSpinSpeed *= Math.pow(0.08, dt);
        this.verbWheelAngle = import_phaser.default.Math.Linear(this.verbWheelAngle, this.verbWheelTargetAngle, Math.min(1, dt * 10));
        this.verbGear.rotation = this.verbWheelAngle;
        if (this.backlashFlashTimer > 0) {
          this.backlashFlashTimer -= dt;
          if (this.backlashFlashTimer <= 0) {
            this.verbGear.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
            this.subjectGear.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          }
        }
        this.backlashTimer -= dt;
        if (this.backlashTimer <= 0) {
          this.isBacklashing = false;
          this.subjectSpinSpeed = 0.04;
          const puzzle = this.getCurrentPuzzle();
          this.verbWheelTargetAngle = this.getAngleForVerbIndex(
            this.selectedVerbIndex,
            puzzle.verbOptions.length
          );
          this.syncUI();
        }
        this.refreshVerbPlaques();
      } else {
        this.subjectGear.rotation += this.subjectSpinSpeed * dt;
        const diff = this.verbWheelTargetAngle - this.verbWheelAngle;
        if (Math.abs(diff) > 2e-3) {
          this.verbWheelAngle += diff * Math.min(1, dt * 12);
          this.refreshVerbPlaques();
        }
        this.verbGear.rotation = this.verbWheelAngle;
      }
      const ready = this.screen === "playing" && this.getShieldsRemaining() === 0 && !this.isLocked;
      this.engageContainer.setAlpha(ready || this.isLocked ? 1 : 0.62);
      this.engageRing.clear();
      if (ready) {
        const pulse = 0.55 + 0.35 * Math.sin(this.pulseTime * 4.5);
        const r = this.engageSprite.displayWidth * 0.54 + Math.sin(this.pulseTime * 4.5) * 3;
        this.engageRing.lineStyle(3, 7271864, pulse);
        this.engageRing.strokeCircle(0, 0, r);
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sp.sprite.destroy();
          this.sparks.splice(i, 1);
          continue;
        }
        sp.vy += 320 * dt;
        sp.sprite.x += sp.vx * dt;
        sp.sprite.y += sp.vy * dt;
        const t = sp.life / sp.maxLife;
        sp.sprite.setAlpha(1 - t);
        sp.sprite.setScale(sp.scale * (1 - t * 0.6));
      }
    }
    finishRun() {
      this.screen = "gameover";
      this.isLocked = false;
      this.highScore = Math.max(this.highScore, this.score);
      this.deps.onSaveProgress(this.highScore, this.bestStreak, true);
      this.deps.audio.playVictory();
      this.spawnSparks(this.towerGear.x, this.towerGear.y, 40, 16768890);
      this.deps.ui.showVictory({
        score: this.score,
        highScore: this.highScore,
        firstTryCount: this.firstTryCount,
        totalPuzzles: PUZZLES.length,
        bestStreak: this.bestStreak
      });
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
    getStateSnapshot() {
      const puzzle = this.getCurrentPuzzle();
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        streak: this.streak,
        bestStreak: this.bestStreak,
        highScore: this.highScore,
        puzzleIndex: this.puzzleIndex,
        totalPuzzles: PUZZLES.length,
        shieldsRemaining: this.getShieldsRemaining(),
        selectedVerb: puzzle.verbOptions[this.selectedVerbIndex] ?? "",
        locked: this.isLocked,
        player: { x: Math.round(this.meshX), y: Math.round(this.meshY) }
      };
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0,
    completions: 0
  };
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const audio = new WorkshopAudio();
    void audio.preload();
    const rawSave = await loadState("clockwork_verb_lock_save", DEFAULT_SAVE);
    const saveData = {
      schemaVersion: 1,
      highScore: Number.isFinite(rawSave?.highScore) ? Number(rawSave.highScore) : 0,
      bestStreak: Number.isFinite(rawSave?.bestStreak) ? Number(rawSave.bestStreak) : 0,
      completions: Number.isFinite(rawSave?.completions) ? Number(rawSave.completions) : 0
    };
    const workshopScene = new WorkshopScene();
    const ui = new UIController({
      onStart: () => workshopScene.startNewRun(),
      onPlayAgain: () => workshopScene.startNewRun(),
      onToggleMute: () => audio.toggleMute()
    });
    ui.setMutedVisual(audio.isMuted());
    workshopScene.setDeps({
      audio,
      ui,
      initialHighScore: saveData.highScore,
      onSaveProgress: (highScore, bestStreak, completedRun) => {
        saveData.highScore = Math.max(saveData.highScore, highScore);
        saveData.bestStreak = Math.max(saveData.bestStreak, bestStreak);
        if (completedRun) saveData.completions += 1;
        void saveState("clockwork_verb_lock_save", saveData);
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      backgroundColor: "#120e18",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [workshopScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    window.game = {
      get state() {
        return workshopScene.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          workshopScene.stepSimulation(dt);
        }
      },
      pause() {
        game.scene.pause("WorkshopScene");
      },
      resume() {
        game.scene.resume("WorkshopScene");
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUMzZ2tJWC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3VpLnRzIiwgIi4uL3NyYy9zY2VuZXMvV29ya3Nob3BTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9wdXp6bGVzLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBXb3Jrc2hvcEF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBVSUNvbnRyb2xsZXIgfSBmcm9tICcuL3VpJztcbmltcG9ydCB7IFdvcmtzaG9wU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Xb3Jrc2hvcFNjZW5lJztcbmltcG9ydCB0eXBlIHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0U3RyZWFrOiAwLFxuICBjb21wbGV0aW9uczogMCxcbn07XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGxvY2FsIE9GTCBmb250cyBzbyBDYW52YXMvUGhhc2VyIHRleHQgdXNlcyBTcGVjdHJhbCAmIFZhcmVsYVJvdW5kXG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGdyYWNlZnVsbHkgaWYgZm9udHMgQVBJIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBXb3Jrc2hvcEF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGNvbnN0IHJhd1NhdmUgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KCdjbG9ja3dvcmtfdmVyYl9sb2NrX3NhdmUnLCBERUZBVUxUX1NBVkUpO1xuICBjb25zdCBzYXZlRGF0YTogU2F2ZURhdGEgPSB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXdTYXZlPy5oaWdoU2NvcmUpID8gTnVtYmVyKHJhd1NhdmUuaGlnaFNjb3JlKSA6IDAsXG4gICAgYmVzdFN0cmVhazogTnVtYmVyLmlzRmluaXRlKHJhd1NhdmU/LmJlc3RTdHJlYWspID8gTnVtYmVyKHJhd1NhdmUuYmVzdFN0cmVhaykgOiAwLFxuICAgIGNvbXBsZXRpb25zOiBOdW1iZXIuaXNGaW5pdGUocmF3U2F2ZT8uY29tcGxldGlvbnMpID8gTnVtYmVyKHJhd1NhdmUuY29tcGxldGlvbnMpIDogMCxcbiAgfTtcblxuICBjb25zdCB3b3Jrc2hvcFNjZW5lID0gbmV3IFdvcmtzaG9wU2NlbmUoKTtcblxuICBjb25zdCB1aSA9IG5ldyBVSUNvbnRyb2xsZXIoe1xuICAgIG9uU3RhcnQ6ICgpID0+IHdvcmtzaG9wU2NlbmUuc3RhcnROZXdSdW4oKSxcbiAgICBvblBsYXlBZ2FpbjogKCkgPT4gd29ya3Nob3BTY2VuZS5zdGFydE5ld1J1bigpLFxuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYXVkaW8udG9nZ2xlTXV0ZSgpLFxuICB9KTtcbiAgdWkuc2V0TXV0ZWRWaXN1YWwoYXVkaW8uaXNNdXRlZCgpKTtcblxuICB3b3Jrc2hvcFNjZW5lLnNldERlcHMoe1xuICAgIGF1ZGlvLFxuICAgIHVpLFxuICAgIGluaXRpYWxIaWdoU2NvcmU6IHNhdmVEYXRhLmhpZ2hTY29yZSxcbiAgICBvblNhdmVQcm9ncmVzczogKGhpZ2hTY29yZSwgYmVzdFN0cmVhaywgY29tcGxldGVkUnVuKSA9PiB7XG4gICAgICBzYXZlRGF0YS5oaWdoU2NvcmUgPSBNYXRoLm1heChzYXZlRGF0YS5oaWdoU2NvcmUsIGhpZ2hTY29yZSk7XG4gICAgICBzYXZlRGF0YS5iZXN0U3RyZWFrID0gTWF0aC5tYXgoc2F2ZURhdGEuYmVzdFN0cmVhaywgYmVzdFN0cmVhayk7XG4gICAgICBpZiAoY29tcGxldGVkUnVuKSBzYXZlRGF0YS5jb21wbGV0aW9ucyArPSAxO1xuICAgICAgdm9pZCBzYXZlU3RhdGUoJ2Nsb2Nrd29ya192ZXJiX2xvY2tfc2F2ZScsIHNhdmVEYXRhKTtcbiAgICB9LFxuICB9KTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxMjBlMTgnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbd29ya3Nob3BTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBmLWluc3BlY3QgYW5kIHBmLXBsYXl0ZXN0XG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiB3b3Jrc2hvcFNjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHdvcmtzaG9wU2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnNjZW5lLnBhdXNlKCdXb3Jrc2hvcFNjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnV29ya3Nob3BTY2VuZScpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFdvcmtzaG9wQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY2xvY2t3b3JrX3ZlcmJfbG9ja19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tZ3IubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vd29ya3Nob3BfYmdtLm1wMycsXG4gICAgICBzaGllbGRQb3A6ICdhc3NldHMvYXVkaW8vc2Z4X3NoaWVsZF9wb3Aud2F2JyxcbiAgICAgIHJhdGNoZXQ6ICdhc3NldHMvYXVkaW8vc2Z4X3JhdGNoZXQud2F2JyxcbiAgICAgIGxvY2tDaGltZTogJ2Fzc2V0cy9hdWRpby9zZnhfbG9ja19jaGltZS53YXYnLFxuICAgICAgYmFja2xhc2g6ICdhc3NldHMvYXVkaW8vc2Z4X2JhY2tsYXNoLndhdicsXG4gICAgICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheVNoaWVsZFBvcCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdzaGllbGRQb3AnLCB7IHZvbHVtZTogMC44NSwgaml0dGVyOiAwLjA2IH0pO1xuICB9XG5cbiAgcGxheVJhdGNoZXQoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgncmF0Y2hldCcsIHsgdm9sdW1lOiAwLjc4LCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwbGF5TG9ja0NoaW1lKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2xvY2tDaGltZScsIHsgdm9sdW1lOiAwLjkgfSk7XG4gIH1cblxuICBwbGF5QmFja2xhc2goKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnYmFja2xhc2gnLCB7IHZvbHVtZTogMC44OCB9KTtcbiAgfVxuXG4gIHBsYXlWaWN0b3J5KCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3ZpY3RvcnknLCB7IHZvbHVtZTogMC45MiB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgUHV6emxlRGVmIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblBsYXlBZ2FpbjogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgVUlDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBzZW50ZW5jZVdyYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VudGVuY2Utd3JhcCcpITtcbiAgcHJpdmF0ZSBzZW50ZW5jZVRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VudGVuY2UtdGV4dCcpITtcbiAgcHJpdmF0ZSBodWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgcHJpdmF0ZSBmZWVkYmFja1RvYXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLXRvYXN0JykhO1xuXG4gIHByaXZhdGUgaHVkUHV6emxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wdXp6bGUnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGh1ZFN0cmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RyZWFrJykhO1xuICBwcml2YXRlIGh1ZEJlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJlc3QnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdGl0bGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1tb2RhbCcpITtcbiAgcHJpdmF0ZSB2aWN0b3J5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1tb2RhbCcpITtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QbGF5QWdhaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXktYWdhaW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHZpY3RvcnlSYW5rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktcmFuaycpITtcbiAgcHJpdmF0ZSB2aWN0b3J5Q29weSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LWNvcHknKSE7XG4gIHByaXZhdGUgc3RhdFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc2NvcmUnKSE7XG4gIHByaXZhdGUgc3RhdEFjY3VyYWN5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtYWNjdXJhY3knKSE7XG4gIHByaXZhdGUgc3RhdFN0cmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXN0cmVhaycpITtcblxuICBwcml2YXRlIHN0ZXAxQ29weSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGVwMS1jb3B5JykhO1xuICBwcml2YXRlIHN0ZXAyQ29weSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGVwMi1jb3B5JykhO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgY2FsbGJhY2tzOiBVSUNhbGxiYWNrcykge1xuICAgIGNvbnN0IGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgaWYgKGlzVG91Y2gpIHtcbiAgICAgIHRoaXMuc3RlcDFDb3B5LnRleHRDb250ZW50ID1cbiAgICAgICAgJ1RhcCBvciBkcmFnIGF3YXkgdGhlIHRyYW5zbHVjZW50IGdsYXNzIHNoaWVsZHMgdG8gdW5jb3ZlciB0aGUgY29yZSBzdWJqZWN0Lic7XG4gICAgICB0aGlzLnN0ZXAyQ29weS50ZXh0Q29udGVudCA9XG4gICAgICAgICdUYXAgYSB2ZXJiIG9uIHRoZSBicmFzcyB3aGVlbCB0byBtYXRjaCBzaW5ndWxhciBvciBwbHVyYWwsIHRoZW4gdGFwIEVuZ2FnZSEnO1xuICAgIH1cblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBsYXlBZ2Fpbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uUGxheUFnYWluKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zZXRNdXRlZFZpc3VhbChtdXRlZCk7XG4gICAgfSk7XG4gIH1cblxuICBzZXRNdXRlZFZpc3VhbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNyBNdXRlZCcgOiAnXHVEODNEXHVERDBBIFNvdW5kJztcbiAgfVxuXG4gIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlTW9kYWwuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIHRoaXMudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5zZW50ZW5jZVdyYXAuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgfVxuXG4gIHNob3dHYW1lcGxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5zZW50ZW5jZVdyYXAuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgfVxuXG4gIHNob3dWaWN0b3J5KHBhcmFtczoge1xuICAgIHNjb3JlOiBudW1iZXI7XG4gICAgaGlnaFNjb3JlOiBudW1iZXI7XG4gICAgZmlyc3RUcnlDb3VudDogbnVtYmVyO1xuICAgIHRvdGFsUHV6emxlczogbnVtYmVyO1xuICAgIGJlc3RTdHJlYWs6IG51bWJlcjtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICB0aGlzLnNlbnRlbmNlV3JhcC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuXG4gICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZCgocGFyYW1zLmZpcnN0VHJ5Q291bnQgLyBNYXRoLm1heCgxLCBwYXJhbXMudG90YWxQdXp6bGVzKSkgKiAxMDApO1xuICAgIGxldCByYW5rID0gJ0FwcHJlbnRpY2UgV2F0Y2htYWtlcic7XG4gICAgbGV0IGNvcHkgPSAnVGhlIG9ic2VydmF0b3J5IHRvd2VyIGlzIHR1cm5pbmchIFByYWN0aWNlIHN0cmlwcGluZyBwcmVwb3NpdGlvbmFsIHBocmFzZXMgdG8gbG9jayBldmVuIGZhc3Rlci4nO1xuICAgIGlmIChwY3QgPj0gOTApIHtcbiAgICAgIHJhbmsgPSAnR3JhbmQgSG9yb2xvZ2lzdCc7XG4gICAgICBjb3B5ID0gJ0ZsYXdsZXNzIGNyYWZ0c21hbnNoaXAhIEV2ZXJ5IGJyYXNzIGdlYXIgdHJhaW4gbWVzaGVkIHdpdGggZ29sZGVuIHByZWNpc2lvbi4nO1xuICAgIH0gZWxzZSBpZiAocGN0ID49IDcwKSB7XG4gICAgICByYW5rID0gJ01hc3RlciBXYXRjaG1ha2VyJztcbiAgICAgIGNvcHkgPSAnU3BsZW5kaWQgYWxpZ25tZW50ISBZb3VyIHNoYXJwIGV5ZSBzcG90dGVkIHRoZSB0cnVlIHN1YmplY3QgYmVuZWF0aCB0aGUgZGlzdHJhY3RvcnMuJztcbiAgICB9XG5cbiAgICB0aGlzLnZpY3RvcnlSYW5rLnRleHRDb250ZW50ID0gcmFuaztcbiAgICB0aGlzLnZpY3RvcnlDb3B5LnRleHRDb250ZW50ID0gY29weTtcbiAgICB0aGlzLnN0YXRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhwYXJhbXMuc2NvcmUpO1xuICAgIHRoaXMuc3RhdEFjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7cGN0fSVgO1xuICAgIHRoaXMuc3RhdFN0cmVhay50ZXh0Q29udGVudCA9IFN0cmluZyhwYXJhbXMuYmVzdFN0cmVhayk7XG4gICAgdGhpcy5odWRCZXN0LnRleHRDb250ZW50ID0gU3RyaW5nKE1hdGgubWF4KHBhcmFtcy5oaWdoU2NvcmUsIHBhcmFtcy5zY29yZSkpO1xuICB9XG5cbiAgdXBkYXRlSHVkKHBhcmFtczoge1xuICAgIHB1enpsZUluZGV4OiBudW1iZXI7XG4gICAgdG90YWxQdXp6bGVzOiBudW1iZXI7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBzdHJlYWs6IG51bWJlcjtcbiAgICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMuaHVkUHV6emxlLnRleHRDb250ZW50ID0gYCR7TWF0aC5taW4ocGFyYW1zLnB1enpsZUluZGV4ICsgMSwgcGFyYW1zLnRvdGFsUHV6emxlcyl9IC8gJHtwYXJhbXMudG90YWxQdXp6bGVzfWA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhwYXJhbXMuc2NvcmUpO1xuICAgIHRoaXMuaHVkU3RyZWFrLnRleHRDb250ZW50ID0gU3RyaW5nKHBhcmFtcy5zdHJlYWspO1xuICAgIHRoaXMuaHVkQmVzdC50ZXh0Q29udGVudCA9IFN0cmluZyhNYXRoLm1heChwYXJhbXMuaGlnaFNjb3JlLCBwYXJhbXMuc2NvcmUpKTtcbiAgfVxuXG4gIHVwZGF0ZVNlbnRlbmNlKFxuICAgIHB1enpsZTogUHV6emxlRGVmLFxuICAgIHN0cmlwcGVkQ291bnQ6IG51bWJlcixcbiAgICBzZWxlY3RlZFZlcmI6IHN0cmluZyxcbiAgICB2ZXJiU3RhdGU6ICdzZWxlY3RpbmcnIHwgJ2xvY2tlZCcgfCAnd3JvbmcnLFxuICApOiB2b2lkIHtcbiAgICB0aGlzLnNlbnRlbmNlVGV4dC5pbm5lckhUTUwgPSAnJztcblxuICAgIGNvbnN0IHN1YmpTcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIHN1YmpTcGFuLmNsYXNzTmFtZSA9ICd0b2stc3ViamVjdCc7XG4gICAgc3VialNwYW4udGV4dENvbnRlbnQgPSBwdXp6bGUuc3ViamVjdDtcbiAgICB0aGlzLnNlbnRlbmNlVGV4dC5hcHBlbmRDaGlsZChzdWJqU3Bhbik7XG5cbiAgICBwdXp6bGUuZGlzdHJhY3RvcnMuZm9yRWFjaCgocGhyYXNlLCBpZHgpID0+IHtcbiAgICAgIHRoaXMuc2VudGVuY2VUZXh0LmFwcGVuZENoaWxkKGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKCcgJykpO1xuICAgICAgY29uc3QgZFNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBkU3Bhbi5jbGFzc05hbWUgPSBpZHggPCBzdHJpcHBlZENvdW50ID8gJ3Rvay1kaXN0cmFjdG9yIHN0cmlwcGVkJyA6ICd0b2stZGlzdHJhY3Rvcic7XG4gICAgICBkU3Bhbi50ZXh0Q29udGVudCA9IHBocmFzZTtcbiAgICAgIHRoaXMuc2VudGVuY2VUZXh0LmFwcGVuZENoaWxkKGRTcGFuKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2VudGVuY2VUZXh0LmFwcGVuZENoaWxkKGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKCcgJykpO1xuICAgIGNvbnN0IHZlcmJTcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIHZlcmJTcGFuLmNsYXNzTmFtZSA9XG4gICAgICB2ZXJiU3RhdGUgPT09ICdsb2NrZWQnXG4gICAgICAgID8gJ3Rvay12ZXJiIGxvY2tlZCdcbiAgICAgICAgOiB2ZXJiU3RhdGUgPT09ICd3cm9uZydcbiAgICAgICAgICA/ICd0b2stdmVyYiB3cm9uZydcbiAgICAgICAgICA6ICd0b2stdmVyYic7XG4gICAgdmVyYlNwYW4udGV4dENvbnRlbnQgPSBzZWxlY3RlZFZlcmIgfHwgJ19fXyc7XG4gICAgdGhpcy5zZW50ZW5jZVRleHQuYXBwZW5kQ2hpbGQodmVyYlNwYW4pO1xuXG4gICAgdGhpcy5zZW50ZW5jZVRleHQuYXBwZW5kQ2hpbGQoZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUoJyAnICsgcHV6emxlLnByZWRpY2F0ZSkpO1xuICB9XG5cbiAgc2V0RmVlZGJhY2sobWVzc2FnZTogc3RyaW5nLCB0b25lOiAnbmV1dHJhbCcgfCAnc3VjY2VzcycgfCAnZXJyb3InID0gJ25ldXRyYWwnKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja1RvYXN0LnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLmZlZWRiYWNrVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgnc3VjY2VzcycsICdlcnJvcicpO1xuICAgIGlmICh0b25lID09PSAnc3VjY2VzcycpIHRoaXMuZmVlZGJhY2tUb2FzdC5jbGFzc0xpc3QuYWRkKCdzdWNjZXNzJyk7XG4gICAgaWYgKHRvbmUgPT09ICdlcnJvcicpIHRoaXMuZmVlZGJhY2tUb2FzdC5jbGFzc0xpc3QuYWRkKCdlcnJvcicpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgUFVaWkxFUyB9IGZyb20gJy4uL2RhdGEvcHV6emxlcyc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTdGF0ZVNuYXBzaG90LCBQdXp6bGVEZWYsIFNjcmVlblN0YXRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBXb3Jrc2hvcEF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBVSUNvbnRyb2xsZXIgfSBmcm9tICcuLi91aSc7XG5cbmludGVyZmFjZSBTaGllbGRFbnRpdHkge1xuICBpbmRleDogbnVtYmVyO1xuICBwaHJhc2U6IHN0cmluZztcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwbGF0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHRhZzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHN0cmlwcGVkOiBib29sZWFuO1xuICBob21lWDogbnVtYmVyO1xuICBob21lWTogbnVtYmVyO1xuICBob21lQW5nbGU6IG51bWJlcjtcbiAgZHJhZ2dpbmc6IGJvb2xlYW47XG4gIGRyYWdTdGFydFg6IG51bWJlcjtcbiAgZHJhZ1N0YXJ0WTogbnVtYmVyO1xuICBwb2ludGVyU3RhcnRYOiBudW1iZXI7XG4gIHBvaW50ZXJTdGFydFk6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFZlcmJQbGFxdWUge1xuICBpbmRleDogbnVtYmVyO1xuICB2ZXJiOiBzdHJpbmc7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgYmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xufVxuXG5pbnRlcmZhY2UgU3BhcmtQYXJ0aWNsZSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2NhbGU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBXb3Jrc2hvcFNjZW5lRGVwcyB7XG4gIGF1ZGlvOiBXb3Jrc2hvcEF1ZGlvO1xuICB1aTogVUlDb250cm9sbGVyO1xuICBpbml0aWFsSGlnaFNjb3JlOiBudW1iZXI7XG4gIG9uU2F2ZVByb2dyZXNzOiAoaGlnaFNjb3JlOiBudW1iZXIsIGJlc3RTdHJlYWs6IG51bWJlciwgY29tcGxldGVkUnVuOiBib29sZWFuKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgV29ya3Nob3BTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgZGVwcyE6IFdvcmtzaG9wU2NlbmVEZXBzO1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBiZXN0U3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIGZpcnN0VHJ5Q291bnQgPSAwO1xuICBwcml2YXRlIHB1enpsZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBwdXp6bGVIYWRNaXNzID0gZmFsc2U7XG4gIHByaXZhdGUgc2VsZWN0ZWRWZXJiSW5kZXggPSAwO1xuICBwcml2YXRlIGlzTG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgaXNCYWNrbGFzaGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGFkdmFuY2VUaW1lciA9IDA7XG4gIHByaXZhdGUgYmFja2xhc2hUaW1lciA9IDA7XG4gIHByaXZhdGUgYmFja2xhc2hGbGFzaFRpbWVyID0gMDtcblxuICAvLyBMYXlvdXQgbWV0cmljc1xuICBwcml2YXRlIGdlYXJEaWEgPSAyODA7XG4gIHByaXZhdGUgc3VialggPSA0MDA7XG4gIHByaXZhdGUgc3VialkgPSAzODA7XG4gIHByaXZhdGUgdmVyYlggPSA2ODA7XG4gIHByaXZhdGUgdmVyYlkgPSAzODA7XG4gIHByaXZhdGUgbWVzaFggPSA1NDA7XG4gIHByaXZhdGUgbWVzaFkgPSAzODA7XG4gIHByaXZhdGUgZW5nYWdlWCA9IDU0MDtcbiAgcHJpdmF0ZSBlbmdhZ2VZID0gNTMwO1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRvd2VyR2VhciE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0b3dlckdsb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3ViamVjdEdlYXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdmVyYkdlYXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbWVzaEJyYWNrZXQhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3ViamVjdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdWJqZWN0U3ViTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlbmdhZ2VDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGVuZ2FnZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBlbmdhZ2VSaW5nITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGVuZ2FnZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcm90YXRlVXBCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHJvdGF0ZURvd25CdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIER5bmFtaWMgcHV6emxlIG9iamVjdHNcbiAgcHJpdmF0ZSBzaGllbGRzOiBTaGllbGRFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIHZlcmJQbGFxdWVzOiBWZXJiUGxhcXVlW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrUGFydGljbGVbXSA9IFtdO1xuXG4gIC8vIEFuaW1hdGlvbiBhbmdsZXMgJiBzcGVlZHNcbiAgcHJpdmF0ZSB2ZXJiV2hlZWxBbmdsZSA9IDA7XG4gIHByaXZhdGUgdmVyYldoZWVsVGFyZ2V0QW5nbGUgPSAwO1xuICBwcml2YXRlIHN1YmplY3RTcGluU3BlZWQgPSAwLjA4O1xuICBwcml2YXRlIHZlcmJTcGluT2Zmc2V0ID0gMDtcbiAgcHJpdmF0ZSB0b3dlclNwaW5TcGVlZCA9IDAuMTQ7XG4gIHByaXZhdGUgcHVsc2VUaW1lID0gMDtcblxuICAvLyBHYW1lcGFkIGVkZ2UtdHJpZ2dlciBzdGF0ZVxuICBwcml2YXRlIHByZXZQYWRBID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldlBhZFVwID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldlBhZERvd24gPSBmYWxzZTtcblxuICAvLyBCb3VuZCBoYW5kbGVyc1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnV29ya3Nob3BTY2VuZScgfSk7XG4gIH1cblxuICBzZXREZXBzKGRlcHM6IFdvcmtzaG9wU2NlbmVEZXBzKTogdm9pZCB7XG4gICAgdGhpcy5kZXBzID0gZGVwcztcbiAgICB0aGlzLmhpZ2hTY29yZSA9IGRlcHMuaW5pdGlhbEhpZ2hTY29yZTtcbiAgfVxuXG4gIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmJlc3RTdHJlYWsgPSAwO1xuICAgIHRoaXMuZmlyc3RUcnlDb3VudCA9IDA7XG4gICAgdGhpcy5wdXp6bGVJbmRleCA9IDA7XG4gICAgdGhpcy5wdXp6bGVIYWRNaXNzID0gZmFsc2U7XG4gICAgdGhpcy5zZWxlY3RlZFZlcmJJbmRleCA9IDA7XG4gICAgdGhpcy5pc0xvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMuaXNCYWNrbGFzaGluZyA9IGZhbHNlO1xuICAgIHRoaXMuYWR2YW5jZVRpbWVyID0gMDtcbiAgICB0aGlzLmJhY2tsYXNoVGltZXIgPSAwO1xuICAgIHRoaXMuYmFja2xhc2hGbGFzaFRpbWVyID0gMDtcbiAgICB0aGlzLnNoaWVsZHMgPSBbXTtcbiAgICB0aGlzLnZlcmJQbGFxdWVzID0gW107XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLnZlcmJXaGVlbEFuZ2xlID0gMDtcbiAgICB0aGlzLnZlcmJXaGVlbFRhcmdldEFuZ2xlID0gMDtcbiAgICB0aGlzLnN1YmplY3RTcGluU3BlZWQgPSAwLjA4O1xuICAgIHRoaXMudmVyYlNwaW5PZmZzZXQgPSAwO1xuICAgIHRoaXMudG93ZXJTcGluU3BlZWQgPSAwLjE0O1xuICAgIHRoaXMucHVsc2VUaW1lID0gMDtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3b3Jrc2hvcF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvd29ya3Nob3BfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdWJqZWN0X2dlYXInLCAnYXNzZXRzL3Nwcml0ZXMvc3ViamVjdF9nZWFyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmVyYl9nZWFyJywgJ2Fzc2V0cy9zcHJpdGVzL3ZlcmJfZ2Vhci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Rvd2VyX2dlYXInLCAnYXNzZXRzL3Nwcml0ZXMvdG93ZXJfZ2Vhci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Rpc3RyYWN0b3Jfc2hpZWxkJywgJ2Fzc2V0cy9zcHJpdGVzL2Rpc3RyYWN0b3Jfc2hpZWxkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZW5nYWdlX2xldmVyJywgJ2Fzc2V0cy9zcHJpdGVzL2VuZ2FnZV9sZXZlci5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVuc3VyZVNwYXJrVGV4dHVyZSgpO1xuXG4gICAgLy8gQmFja2dyb3VuZFxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnd29ya3Nob3BfYmcnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gT2JzZXJ2YXRvcnkgdG93ZXIgZ2xvdyAmIGdlYXIgKHRvcC1yaWdodCBwb3J0aG9sZSlcbiAgICB0aGlzLnRvd2VyR2xvdyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMSk7XG4gICAgdGhpcy50b3dlckdlYXIgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndG93ZXJfZ2VhcicpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyBUd2luIG1haW4gZ2VhcnNcbiAgICB0aGlzLnN1YmplY3RHZWFyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N1YmplY3RfZ2VhcicpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy52ZXJiR2VhciA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd2ZXJiX2dlYXInKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDUpO1xuXG4gICAgLy8gR29sZGVuIG1lc2hpbmcgYnJhY2tldCBpbmRpY2F0b3IgYmV0d2VlbiBnZWFyc1xuICAgIHRoaXMubWVzaEJyYWNrZXQgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuXG4gICAgLy8gQ29yZSBzdWJqZWN0IHRleHQgb24gU3ViamVjdCBHZWFyIGZhY2VcbiAgICB0aGlzLnN1YmplY3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlMzk0JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogMTcwIH0sXG4gICAgICAgIHNoYWRvdzogeyBvZmZzZXRYOiAwLCBvZmZzZXRZOiAyLCBjb2xvcjogJyMwMDAwMDAnLCBibHVyOiA2LCBmaWxsOiB0cnVlIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg3KTtcblxuICAgIHRoaXMuc3ViamVjdFN1YkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzlkZTJkYycsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgxOCwgMTYsIDMwLCAwLjg1KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogMyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoNyk7XG5cbiAgICAvLyBFbmdhZ2UgLyBMb2NrIGxldmVyIGJ1dHRvblxuICAgIHRoaXMuZW5nYWdlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLmVuZ2FnZVJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZW5nYWdlU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2VuZ2FnZV9sZXZlcicpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5lbmdhZ2VMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnRU5HQUdFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjRjZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTgsIDE0LCAyNCwgMC44OCknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDEwLCB5OiAzIH0sXG4gICAgICAgIHNoYWRvdzogeyBvZmZzZXRYOiAwLCBvZmZzZXRZOiAxLCBjb2xvcjogJyMwMDAwMDAnLCBibHVyOiAzLCBmaWxsOiB0cnVlIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmVuZ2FnZUNvbnRhaW5lci5hZGQoW3RoaXMuZW5nYWdlUmluZywgdGhpcy5lbmdhZ2VTcHJpdGUsIHRoaXMuZW5nYWdlTGFiZWxdKTtcbiAgICB0aGlzLmVuZ2FnZVNwcml0ZS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5lbmdhZ2VTcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuZGVwcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy50cnlFbmdhZ2UoKTtcbiAgICB9KTtcblxuICAgIC8vIFZlcmIgd2hlZWwgcXVpY2stcm90YXRlIGJ1dHRvbnMgKFx1MjVCMiAvIFx1MjVCQylcbiAgICB0aGlzLnJvdGF0ZVVwQnRuID0gdGhpcy5jcmVhdGVSb3RhdGVCdXR0b24oJ1x1MjVCMicsICgpID0+IHRoaXMuc3RlcFZlcmIoLTEpKTtcbiAgICB0aGlzLnJvdGF0ZURvd25CdG4gPSB0aGlzLmNyZWF0ZVJvdGF0ZUJ1dHRvbignXHUyNUJDJywgKCkgPT4gdGhpcy5zdGVwVmVyYigxKSk7XG5cbiAgICAvLyBDbGlja2luZyB0aGUgVmVyYiBHZWFyIGl0c2VsZiBhbHNvIGN5Y2xlcyB0byB0aGUgbmV4dCB2ZXJiXG4gICAgdGhpcy52ZXJiR2Vhci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy52ZXJiR2Vhci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzTG9ja2VkIHx8IHRoaXMuaXNCYWNrbGFzaGluZykgcmV0dXJuO1xuICAgICAgdGhpcy5kZXBzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnN0ZXBWZXJiKDEpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgY29udHJvbHNcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKGV2LmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuZGVwcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuZGVwcy51aS5zZXRNdXRlZFZpc3VhbChtdXRlZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAgIHRoaXMuZGVwcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKGV2LmNvZGUgPT09ICdBcnJvd1VwJyB8fCBldi5jb2RlID09PSAnS2V5VycgfHwgZXYuY29kZSA9PT0gJ0Fycm93TGVmdCcgfHwgZXYuY29kZSA9PT0gJ0tleUEnKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RlcFZlcmIoLTEpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnQXJyb3dEb3duJyB8fCBldi5jb2RlID09PSAnS2V5UycgfHwgZXYuY29kZSA9PT0gJ0Fycm93UmlnaHQnIHx8IGV2LmNvZGUgPT09ICdLZXlEJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0ZXBWZXJiKDEpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgY29uc3QgbmV4dFNoaWVsZCA9IHRoaXMuc2hpZWxkcy5maW5kKChzKSA9PiAhcy5zdHJpcHBlZCk7XG4gICAgICAgIGlmIChuZXh0U2hpZWxkKSB7XG4gICAgICAgICAgdGhpcy5zdHJpcFNoaWVsZChuZXh0U2hpZWxkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnRyeUVuZ2FnZSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBJbml0aWFsIGxheW91dCArIHJlc3BvbnNpdmUgcmVzaXplIGxpc3RlbmVyXG4gICAgdGhpcy5sYXlvdXQoKTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB0aGlzLmxheW91dCgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gTG9hZCBwdXp6bGUgMCBvbnRvIHRoZSBsaXZlIHdvcmtiZW5jaCBiZWhpbmQgdGhlIHRpdGxlIHNjcmVlblxuICAgIHRoaXMubG9hZFB1enpsZSgwLCBmYWxzZSk7XG4gICAgdGhpcy5kZXBzLnVpLnNob3dUaXRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnN1cmVTcGFya1RleHR1cmUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudGV4dHVyZXMuZXhpc3RzKCdzcGFya19kb3QnKSkgcmV0dXJuO1xuICAgIGNvbnN0IGNhbnZhc1RleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdzcGFya19kb3QnLCAzMiwgMzIpO1xuICAgIGlmICghY2FudmFzVGV4KSByZXR1cm47XG4gICAgY29uc3QgY3R4ID0gY2FudmFzVGV4LmdldENvbnRleHQoKTtcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDE2LCAxNiwgMSwgMTYsIDE2LCAxNSk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNTUsIDI0MCwgMSknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjM1LCAncmdiYSgyNTUsIDIxOCwgMTA1LCAwLjk1KScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNzUsICdyZ2JhKDI0MCwgMTQ1LCAzNSwgMC40NSknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDAsIDE0NSwgMzUsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIDMyLCAzMik7XG4gICAgY2FudmFzVGV4LnJlZnJlc2goKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUm90YXRlQnV0dG9uKHN5bWJvbDogc3RyaW5nLCBvbkNsaWNrOiAoKSA9PiB2b2lkKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMyk7XG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZy5maWxsU3R5bGUoMHgyODFlMTUsIDAuOTIpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4ZThiYjYyLCAwLjkpO1xuICAgIGcuZmlsbENpcmNsZSgwLCAwLCAyMik7XG4gICAgZy5zdHJva2VDaXJjbGUoMCwgMCwgMjIpO1xuXG4gICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBzeW1ib2wsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZjZkNzg2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgNDgsIDQ4KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgaGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNMb2NrZWQgfHwgdGhpcy5pc0JhY2tsYXNoaW5nKSByZXR1cm47XG4gICAgICB0aGlzLmRlcHMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcblxuICAgIGMuYWRkKFtnLCB0LCBoaXRdKTtcbiAgICByZXR1cm4gYztcbiAgfVxuXG4gIHN0YXJ0TmV3UnVuKCk6IHZvaWQge1xuICAgIHRoaXMuZGVwcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmJlc3RTdHJlYWsgPSAwO1xuICAgIHRoaXMuZmlyc3RUcnlDb3VudCA9IDA7XG4gICAgdGhpcy5wdXp6bGVJbmRleCA9IDA7XG4gICAgdGhpcy5kZXBzLnVpLnNob3dHYW1lcGxheSgpO1xuICAgIHRoaXMubG9hZFB1enpsZSgwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3VycmVudFB1enpsZSgpOiBQdXp6bGVEZWYge1xuICAgIHJldHVybiBQVVpaTEVTW01hdGgubWluKHRoaXMucHV6emxlSW5kZXgsIFBVWlpMRVMubGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckR5bmFtaWNQdXp6bGVPYmplY3RzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNoaWVsZHMpIHtcbiAgICAgIHMuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5zaGllbGRzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy52ZXJiUGxhcXVlcykge1xuICAgICAgcC5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnZlcmJQbGFxdWVzID0gW107XG4gIH1cblxuICBwcml2YXRlIGxvYWRQdXp6bGUoaW5kZXg6IG51bWJlciwgc2hvd1Byb21wdDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJEeW5hbWljUHV6emxlT2JqZWN0cygpO1xuICAgIHRoaXMucHV6emxlSW5kZXggPSBpbmRleDtcbiAgICB0aGlzLnB1enpsZUhhZE1pc3MgPSBmYWxzZTtcbiAgICB0aGlzLmlzTG9ja2VkID0gZmFsc2U7XG4gICAgdGhpcy5pc0JhY2tsYXNoaW5nID0gZmFsc2U7XG4gICAgdGhpcy5hZHZhbmNlVGltZXIgPSAwO1xuICAgIHRoaXMuYmFja2xhc2hUaW1lciA9IDA7XG4gICAgdGhpcy5iYWNrbGFzaEZsYXNoVGltZXIgPSAwO1xuXG4gICAgY29uc3QgcHV6emxlID0gdGhpcy5nZXRDdXJyZW50UHV6emxlKCk7XG5cbiAgICAvLyBQaWNrIGEgc3RhcnRpbmcgdmVyYiBpbmRleCB0aGF0IGlzIE5PVCB0aGUgY29ycmVjdCBhbnN3ZXIgc28gcGxheWVyIGFjdGl2ZWx5IGFsaWducyBpdFxuICAgIGNvbnN0IHdyb25nSWR4ID0gcHV6emxlLnZlcmJPcHRpb25zLmZpbmRJbmRleCgodikgPT4gdiAhPT0gcHV6emxlLmNvcnJlY3RWZXJiKTtcbiAgICB0aGlzLnNlbGVjdGVkVmVyYkluZGV4ID0gd3JvbmdJZHggPj0gMCA/IHdyb25nSWR4IDogMDtcbiAgICB0aGlzLnZlcmJXaGVlbEFuZ2xlID0gdGhpcy5nZXRBbmdsZUZvclZlcmJJbmRleCh0aGlzLnNlbGVjdGVkVmVyYkluZGV4LCBwdXp6bGUudmVyYk9wdGlvbnMubGVuZ3RoKTtcbiAgICB0aGlzLnZlcmJXaGVlbFRhcmdldEFuZ2xlID0gdGhpcy52ZXJiV2hlZWxBbmdsZTtcbiAgICB0aGlzLnN1YmplY3RTcGluU3BlZWQgPSAwLjA0O1xuICAgIHRoaXMudG93ZXJTcGluU3BlZWQgPSAwLjE0O1xuXG4gICAgdGhpcy5zdWJqZWN0R2Vhci5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICB0aGlzLnZlcmJHZWFyLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuXG4gICAgLy8gQ29yZSBzdWJqZWN0IHRleHRcbiAgICB0aGlzLnN1YmplY3RUZXh0LnNldFRleHQocHV6emxlLnN1YmplY3QpO1xuICAgIHRoaXMuc3ViamVjdFRleHQuc2V0QWxwaGEoMC4zMik7XG4gICAgdGhpcy5zdWJqZWN0U3ViTGFiZWwuc2V0VGV4dCgnSElEREVOIFNVQkpFQ1QnKTtcbiAgICB0aGlzLnN1YmplY3RTdWJMYWJlbC5zZXRDb2xvcignI2EwOWE4ZScpO1xuXG4gICAgLy8gQ3JlYXRlIHRyYW5zbHVjZW50IGRpc3RyYWN0b3Igc2hpZWxkcyBvdmVyIHRoZSBTdWJqZWN0IEdlYXJcbiAgICBjb25zdCBjb3VudCA9IHB1enpsZS5kaXN0cmFjdG9ycy5sZW5ndGg7XG4gICAgcHV6emxlLmRpc3RyYWN0b3JzLmZvckVhY2goKHBocmFzZSwgaSkgPT4ge1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDExICsgaSk7XG4gICAgICBjb25zdCBwbGF0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdkaXN0cmFjdG9yX3NoaWVsZCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0QWxwaGEoMC45NCk7XG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIC00LCBwaHJhc2UsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTlweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMTQyMDI2JyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDIyMCB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgY29uc3QgdGFnID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMjYsICdESVNUUkFDVE9SIFx1MjAxNCBUQVAgT1IgRFJBRyBPRkYnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzFiNDc0ZCcsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyMTAsIDI0NiwgMjQyLCAwLjg1KScsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtwbGF0ZSwgbGFiZWwsIHRhZ10pO1xuXG4gICAgICBjb25zdCBzaGllbGQ6IFNoaWVsZEVudGl0eSA9IHtcbiAgICAgICAgaW5kZXg6IGksXG4gICAgICAgIHBocmFzZSxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBwbGF0ZSxcbiAgICAgICAgbGFiZWwsXG4gICAgICAgIHRhZyxcbiAgICAgICAgc3RyaXBwZWQ6IGZhbHNlLFxuICAgICAgICBob21lWDogMCxcbiAgICAgICAgaG9tZVk6IDAsXG4gICAgICAgIGhvbWVBbmdsZTogY291bnQgPT09IDEgPyAtMi41IDogaSA9PT0gMCA/IC00IDogMy41LFxuICAgICAgICBkcmFnZ2luZzogZmFsc2UsXG4gICAgICAgIGRyYWdTdGFydFg6IDAsXG4gICAgICAgIGRyYWdTdGFydFk6IDAsXG4gICAgICAgIHBvaW50ZXJTdGFydFg6IDAsXG4gICAgICAgIHBvaW50ZXJTdGFydFk6IDAsXG4gICAgICB9O1xuXG4gICAgICBwbGF0ZS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBwbGF0ZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgc2hpZWxkLnN0cmlwcGVkIHx8IHRoaXMuaXNMb2NrZWQpIHJldHVybjtcbiAgICAgICAgdGhpcy5kZXBzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHNoaWVsZC5kcmFnZ2luZyA9IHRydWU7XG4gICAgICAgIHNoaWVsZC5kcmFnU3RhcnRYID0gc2hpZWxkLmNvbnRhaW5lci54O1xuICAgICAgICBzaGllbGQuZHJhZ1N0YXJ0WSA9IHNoaWVsZC5jb250YWluZXIueTtcbiAgICAgICAgc2hpZWxkLnBvaW50ZXJTdGFydFggPSBwb2ludGVyLng7XG4gICAgICAgIHNoaWVsZC5wb2ludGVyU3RhcnRZID0gcG9pbnRlci55O1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuc2hpZWxkcy5wdXNoKHNoaWVsZCk7XG4gICAgfSk7XG5cbiAgICAvLyBHbG9iYWwgcG9pbnRlcm1vdmUvcG9pbnRlcnVwIGZvciBzbW9vdGggc2hpZWxkIGRyYWdnaW5nIG9yIHRhcC10by1zdHJpcFxuICAgIHRoaXMuaW5wdXQub2ZmKCdwb2ludGVybW92ZScpO1xuICAgIHRoaXMuaW5wdXQub2ZmKCdwb2ludGVydXAnKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2hpZWxkcykge1xuICAgICAgICBpZiAoIXMuZHJhZ2dpbmcgfHwgcy5zdHJpcHBlZCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IGR4ID0gcG9pbnRlci54IC0gcy5wb2ludGVyU3RhcnRYO1xuICAgICAgICBjb25zdCBkeSA9IHBvaW50ZXIueSAtIHMucG9pbnRlclN0YXJ0WTtcbiAgICAgICAgcy5jb250YWluZXIuc2V0UG9zaXRpb24ocy5kcmFnU3RhcnRYICsgZHgsIHMuZHJhZ1N0YXJ0WSArIGR5KTtcbiAgICAgICAgaWYgKE1hdGguaHlwb3QoZHgsIGR5KSA+IDQ4KSB7XG4gICAgICAgICAgcy5kcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuc3RyaXBTaGllbGQocywgZHgsIGR5KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNoaWVsZHMpIHtcbiAgICAgICAgaWYgKCFzLmRyYWdnaW5nIHx8IHMuc3RyaXBwZWQpIGNvbnRpbnVlO1xuICAgICAgICBzLmRyYWdnaW5nID0gZmFsc2U7XG4gICAgICAgIC8vIEEgY2xlYW4gdGFwL2NsaWNrIHN0cmlwcyB0aGUgc2hpZWxkIGltbWVkaWF0ZWx5IVxuICAgICAgICB0aGlzLnN0cmlwU2hpZWxkKHMpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQ3JlYXRlIFZlcmIgUGxhcXVlcyBvbiB0aGUgVmVyYiBXaGVlbFxuICAgIHB1enpsZS52ZXJiT3B0aW9ucy5mb3JFYWNoKCh2ZXJiLCBpKSA9PiB7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTApO1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCB2ZXJiLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY0ZDInLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBzaGFkb3c6IHsgb2Zmc2V0WDogMCwgb2Zmc2V0WTogMSwgY29sb3I6ICcjMDAwMDAwJywgYmx1cjogMywgZmlsbDogdHJ1ZSB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgY29uc3QgaGl0ID0gdGhpcy5hZGQuem9uZSgwLCAwLCAxMDgsIDQ4KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKF9wdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBfbHg6IG51bWJlciwgX2x5OiBudW1iZXIsIGV2OiBQaGFzZXIuVHlwZXMuSW5wdXQuRXZlbnREYXRhKSA9PiB7XG4gICAgICAgIGV2LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzTG9ja2VkIHx8IHRoaXMuaXNCYWNrbGFzaGluZykgcmV0dXJuO1xuICAgICAgICB0aGlzLmRlcHMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zZWxlY3RWZXJiKGkpO1xuICAgICAgfSk7XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoW2JnLCBsYWJlbCwgaGl0XSk7XG4gICAgICB0aGlzLnZlcmJQbGFxdWVzLnB1c2goeyBpbmRleDogaSwgdmVyYiwgY29udGFpbmVyLCBiZywgbGFiZWwgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxheW91dCgpO1xuICAgIHRoaXMucmVmcmVzaFZlcmJQbGFxdWVzKCk7XG4gICAgdGhpcy5zeW5jVUkoc2hvd1Byb21wdCA/ICduZXV0cmFsJyA6IHVuZGVmaW5lZCk7XG4gIH1cblxuICBwcml2YXRlIGdldEFuZ2xlRm9yVmVyYkluZGV4KGlkeDogbnVtYmVyLCB0b3RhbDogbnVtYmVyKTogbnVtYmVyIHtcbiAgICAvLyBJbmRleCBgaWR4YCBzaXRzIGF0IFBJICg5LW8nY2xvY2ssIGZhY2luZyBTdWJqZWN0IEdlYXIpIHdoZW4gd2hlZWxBbmdsZSA9IC1pZHggKiBzdGVwXG4gICAgY29uc3Qgc3RlcCA9IChNYXRoLlBJICogMikgLyBNYXRoLm1heCgxLCB0b3RhbCk7XG4gICAgcmV0dXJuIC1pZHggKiBzdGVwO1xuICB9XG5cbiAgcHJpdmF0ZSBzdHJpcFNoaWVsZChzaGllbGQ6IFNoaWVsZEVudGl0eSwgZGlyWCA9IC0xLCBkaXJZID0gLTAuNik6IHZvaWQge1xuICAgIGlmIChzaGllbGQuc3RyaXBwZWQpIHJldHVybjtcbiAgICBzaGllbGQuc3RyaXBwZWQgPSB0cnVlO1xuICAgIHNoaWVsZC5wbGF0ZS5kaXNhYmxlSW50ZXJhY3RpdmUoKTtcbiAgICB0aGlzLmRlcHMuYXVkaW8ucGxheVNoaWVsZFBvcCgpO1xuXG4gICAgY29uc3QgbGVuID0gTWF0aC5tYXgoMSwgTWF0aC5oeXBvdChkaXJYLCBkaXJZKSk7XG4gICAgY29uc3QgZmx5WCA9IHNoaWVsZC5jb250YWluZXIueCArIChkaXJYIC8gbGVuKSAqIDI2MDtcbiAgICBjb25zdCBmbHlZID0gc2hpZWxkLmNvbnRhaW5lci55ICsgKGRpclkgLyBsZW4pICogMjAwO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHNoaWVsZC5jb250YWluZXIsXG4gICAgICB4OiBmbHlYLFxuICAgICAgeTogZmx5WSxcbiAgICAgIGFuZ2xlOiBzaGllbGQuaG9tZUFuZ2xlICsgKGRpclggPj0gMCA/IDE4IDogLTE4KSxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgc2NhbGVYOiAwLjc4LFxuICAgICAgc2NhbGVZOiAwLjc4LFxuICAgICAgZHVyYXRpb246IDMyMCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIC8vIFN1YnRsZSBzaGltbWVyIHNwYXJrcyB3aGVyZSBzaGllbGQgcG9wcGVkXG4gICAgdGhpcy5zcGF3blNwYXJrcyhzaGllbGQuaG9tZVgsIHNoaWVsZC5ob21lWSwgMTAsIDB4OWRlMmRjKTtcblxuICAgIGNvbnN0IHJlbWFpbmluZyA9IHRoaXMuZ2V0U2hpZWxkc1JlbWFpbmluZygpO1xuICAgIGlmIChyZW1haW5pbmcgPT09IDApIHtcbiAgICAgIGNvbnN0IHB1enpsZSA9IHRoaXMuZ2V0Q3VycmVudFB1enpsZSgpO1xuICAgICAgdGhpcy5zdWJqZWN0VGV4dC5zZXRBbHBoYSgxKTtcbiAgICAgIHRoaXMuc3ViamVjdFN1YkxhYmVsLnNldFRleHQocHV6emxlLnN1YmplY3RDYXRlZ29yeS50b1VwcGVyQ2FzZSgpKTtcbiAgICAgIHRoaXMuc3ViamVjdFN1YkxhYmVsLnNldENvbG9yKCcjZmZlMzk0Jyk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLnN1YmplY3RUZXh0LFxuICAgICAgICBzY2FsZTogeyBmcm9tOiAwLjg4LCB0bzogMS4wNCB9LFxuICAgICAgICBkdXJhdGlvbjogMjIwLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuc3luY1VJKCduZXV0cmFsJyk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBWZXJiKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwdXp6bGUgPSB0aGlzLmdldEN1cnJlbnRQdXp6bGUoKTtcbiAgICBjb25zdCBuID0gcHV6emxlLnZlcmJPcHRpb25zLmxlbmd0aDtcbiAgICB0aGlzLnNlbGVjdGVkVmVyYkluZGV4ID0gKHRoaXMuc2VsZWN0ZWRWZXJiSW5kZXggKyBkZWx0YSArIG4pICUgbjtcbiAgICBjb25zdCBzdGVwID0gKE1hdGguUEkgKiAyKSAvIG47XG4gICAgdGhpcy52ZXJiV2hlZWxUYXJnZXRBbmdsZSAtPSBkZWx0YSAqIHN0ZXA7XG4gICAgdGhpcy5kZXBzLmF1ZGlvLnBsYXlSYXRjaGV0KCk7XG4gICAgdGhpcy5yZWZyZXNoVmVyYlBsYXF1ZXMoKTtcbiAgICB0aGlzLnN5bmNVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RWZXJiKHRhcmdldElkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcHV6emxlID0gdGhpcy5nZXRDdXJyZW50UHV6emxlKCk7XG4gICAgY29uc3QgbiA9IHB1enpsZS52ZXJiT3B0aW9ucy5sZW5ndGg7XG4gICAgaWYgKHRhcmdldElkeCA9PT0gdGhpcy5zZWxlY3RlZFZlcmJJbmRleCkgcmV0dXJuO1xuICAgIGxldCBkaWZmID0gdGFyZ2V0SWR4IC0gdGhpcy5zZWxlY3RlZFZlcmJJbmRleDtcbiAgICBpZiAoZGlmZiA+IG4gLyAyKSBkaWZmIC09IG47XG4gICAgaWYgKGRpZmYgPCAtbiAvIDIpIGRpZmYgKz0gbjtcbiAgICB0aGlzLnNlbGVjdGVkVmVyYkluZGV4ID0gdGFyZ2V0SWR4O1xuICAgIGNvbnN0IHN0ZXAgPSAoTWF0aC5QSSAqIDIpIC8gbjtcbiAgICB0aGlzLnZlcmJXaGVlbFRhcmdldEFuZ2xlIC09IGRpZmYgKiBzdGVwO1xuICAgIHRoaXMuZGVwcy5hdWRpby5wbGF5UmF0Y2hldCgpO1xuICAgIHRoaXMucmVmcmVzaFZlcmJQbGFxdWVzKCk7XG4gICAgdGhpcy5zeW5jVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJ5RW5nYWdlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzTG9ja2VkIHx8IHRoaXMuaXNCYWNrbGFzaGluZykgcmV0dXJuO1xuXG4gICAgY29uc3QgcmVtYWluaW5nID0gdGhpcy5nZXRTaGllbGRzUmVtYWluaW5nKCk7XG4gICAgaWYgKHJlbWFpbmluZyA+IDApIHtcbiAgICAgIC8vIEdlbnRseSBwdWxzZSByZW1haW5pbmcgc2hpZWxkcyBhbmQgcHJvbXB0IHBsYXllclxuICAgICAgdGhpcy5kZXBzLmF1ZGlvLnBsYXlSYXRjaGV0KCk7XG4gICAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zaGllbGRzKSB7XG4gICAgICAgIGlmICghcy5zdHJpcHBlZCkge1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiBzLmNvbnRhaW5lcixcbiAgICAgICAgICAgIHNjYWxlOiB7IGZyb206IDEuMCwgdG86IDEuMDggfSxcbiAgICAgICAgICAgIGR1cmF0aW9uOiAxNDAsXG4gICAgICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICAgICAgcmVwZWF0OiAxLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLmRlcHMudWkuc2V0RmVlZGJhY2soXG4gICAgICAgIGBTdHJpcCB0aGUgJHtyZW1haW5pbmcgPT09IDEgPyAndHJhbnNsdWNlbnQgZGlzdHJhY3RvciBzaGllbGQnIDogYCR7cmVtYWluaW5nfSBkaXN0cmFjdG9yIHNoaWVsZHNgfSBmaXJzdCB0byBleHBvc2UgdGhlIHRydWUgc3ViamVjdCFgLFxuICAgICAgICAnZXJyb3InLFxuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBwdXp6bGUgPSB0aGlzLmdldEN1cnJlbnRQdXp6bGUoKTtcbiAgICBjb25zdCBjaG9zZW4gPSBwdXp6bGUudmVyYk9wdGlvbnNbdGhpcy5zZWxlY3RlZFZlcmJJbmRleF07XG5cbiAgICBpZiAoY2hvc2VuID09PSBwdXp6bGUuY29ycmVjdFZlcmIpIHtcbiAgICAgIHRoaXMuaGFuZGxlQ29ycmVjdExvY2socHV6emxlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5oYW5kbGVCYWNrbGFzaChwdXp6bGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ29ycmVjdExvY2socHV6emxlOiBQdXp6bGVEZWYpOiB2b2lkIHtcbiAgICB0aGlzLmlzTG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLmFkdmFuY2VUaW1lciA9IDEuNzU7XG4gICAgdGhpcy5zdWJqZWN0U3BpblNwZWVkID0gMi42O1xuICAgIHRoaXMudG93ZXJTcGluU3BlZWQgPSAzLjI7XG5cbiAgICBpZiAoIXRoaXMucHV6emxlSGFkTWlzcykge1xuICAgICAgdGhpcy5maXJzdFRyeUNvdW50Kys7XG4gICAgICB0aGlzLnN0cmVhaysrO1xuICAgICAgdGhpcy5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5iZXN0U3RyZWFrLCB0aGlzLnN0cmVhayk7XG4gICAgICB0aGlzLnNjb3JlICs9IDEwMCArIE1hdGgubWluKHRoaXMuc3RyZWFrIC0gMSwgNSkgKiAyNTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY29yZSArPSA2MDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICB0aGlzLmRlcHMub25TYXZlUHJvZ3Jlc3ModGhpcy5oaWdoU2NvcmUsIHRoaXMuYmVzdFN0cmVhaywgZmFsc2UpO1xuICAgIH1cblxuICAgIHRoaXMuZGVwcy5hdWRpby5wbGF5TG9ja0NoaW1lKCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxOCk7XG5cbiAgICAvLyBHb2xkZW4gU3BhcmsgU2hvd2VyIGVydXB0aW5nIGZyb20gdGhlIG1lc2hpbmcgdGVldGghXG4gICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLm1lc2hYLCB0aGlzLm1lc2hZLCA0NCwgMHhmZmQ4NmIpO1xuICAgIHRoaXMuc3Bhd25TcGFya3ModGhpcy50b3dlckdlYXIueCwgdGhpcy50b3dlckdlYXIueSwgMTYsIDB4ZmZlODllKTtcblxuICAgIC8vIEJyaWVmIGdvbGRlbiBoaWdobGlnaHQgb24gYm90aCBnZWFyc1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmVuZ2FnZUNvbnRhaW5lcixcbiAgICAgIHNjYWxlOiB7IGZyb206IDEsIHRvOiAxLjEyIH0sXG4gICAgICBkdXJhdGlvbjogMTYwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICB9KTtcblxuICAgIHRoaXMuZGVwcy51aS51cGRhdGVIdWQoe1xuICAgICAgcHV6emxlSW5kZXg6IHRoaXMucHV6emxlSW5kZXgsXG4gICAgICB0b3RhbFB1enpsZXM6IFBVWlpMRVMubGVuZ3RoLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICB9KTtcbiAgICB0aGlzLmRlcHMudWkudXBkYXRlU2VudGVuY2UocHV6emxlLCBwdXp6bGUuZGlzdHJhY3RvcnMubGVuZ3RoLCBwdXp6bGUuY29ycmVjdFZlcmIsICdsb2NrZWQnKTtcbiAgICB0aGlzLmRlcHMudWkuc2V0RmVlZGJhY2soXG4gICAgICBgR29sZGVuIGxvY2shIFwiJHtwdXp6bGUuc3ViamVjdH1cIiAoJHtwdXp6bGUuc3ViamVjdE51bWJlcn0pIG1lc2hlcyB3aXRoIFwiJHtwdXp6bGUuY29ycmVjdFZlcmJ9XCIhYCxcbiAgICAgICdzdWNjZXNzJyxcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVCYWNrbGFzaChwdXp6bGU6IFB1enpsZURlZik6IHZvaWQge1xuICAgIHRoaXMucHV6emxlSGFkTWlzcyA9IHRydWU7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuaXNCYWNrbGFzaGluZyA9IHRydWU7XG4gICAgdGhpcy5iYWNrbGFzaFRpbWVyID0gMC42NTtcbiAgICB0aGlzLmJhY2tsYXNoRmxhc2hUaW1lciA9IDAuMjQ7XG5cbiAgICB0aGlzLmRlcHMuYXVkaW8ucGxheUJhY2tsYXNoKCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LihbMjUsIDQwLCAyNV0pO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDMwMCwgMC4wMTEpO1xuXG4gICAgLy8gQW1iZXItcmVkIHdhcm5pbmcgZmxhc2ggdXNpbmcgUGhhc2VyIDQgVGludE1vZGVzLkZJTExcbiAgICB0aGlzLnZlcmJHZWFyLnNldFRpbnQoMHhmZjU1MzMpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuRklMTCk7XG4gICAgdGhpcy5zdWJqZWN0R2Vhci5zZXRUaW50KDB4ZmY3NzQ0KS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuXG4gICAgLy8gUmVkLW9yYW5nZSBiYWNrbGFzaCBzcGFya3NcbiAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMubWVzaFgsIHRoaXMubWVzaFksIDE4LCAweGZmNmI0YSk7XG5cbiAgICAvLyBWaW9sZW50IGJhY2t3YXJkIHJlY29pbCBzcGluXG4gICAgdGhpcy5zdWJqZWN0U3BpblNwZWVkID0gLTQuMjtcbiAgICB0aGlzLnZlcmJXaGVlbFRhcmdldEFuZ2xlIC09IDAuNzU7XG5cbiAgICB0aGlzLmRlcHMudWkudXBkYXRlSHVkKHtcbiAgICAgIHB1enpsZUluZGV4OiB0aGlzLnB1enpsZUluZGV4LFxuICAgICAgdG90YWxQdXp6bGVzOiBQVVpaTEVTLmxlbmd0aCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgfSk7XG4gICAgdGhpcy5kZXBzLnVpLnVwZGF0ZVNlbnRlbmNlKFxuICAgICAgcHV6emxlLFxuICAgICAgcHV6emxlLmRpc3RyYWN0b3JzLmxlbmd0aCxcbiAgICAgIHB1enpsZS52ZXJiT3B0aW9uc1t0aGlzLnNlbGVjdGVkVmVyYkluZGV4XSxcbiAgICAgICd3cm9uZycsXG4gICAgKTtcbiAgICB0aGlzLmRlcHMudWkuc2V0RmVlZGJhY2soYENsb2Nrd29yayBiYWNrbGFzaCEgJHtwdXp6bGUuaGludH1gLCAnZXJyb3InKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya3MoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIsIHRpbnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGVlZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDI0MDtcbiAgICAgIGNvbnN0IHNjYWxlID0gMC4zMiArIE1hdGgucmFuZG9tKCkgKiAwLjU1O1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHgsIHksICdzcGFya19kb3QnKVxuICAgICAgICAuc2V0RGVwdGgoMTgpXG4gICAgICAgIC5zZXRTY2FsZShzY2FsZSlcbiAgICAgICAgLnNldFRpbnQodGludClcbiAgICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuXG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDQwLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUsXG4gICAgICAgIHNjYWxlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRTaGllbGRzUmVtYWluaW5nKCk6IG51bWJlciB7XG4gICAgbGV0IG4gPSAwO1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNoaWVsZHMpIHtcbiAgICAgIGlmICghcy5zdHJpcHBlZCkgbisrO1xuICAgIH1cbiAgICByZXR1cm4gbjtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1VJKGZlZWRiYWNrVG9uZT86ICduZXV0cmFsJyB8ICdzdWNjZXNzJyB8ICdlcnJvcicpOiB2b2lkIHtcbiAgICBjb25zdCBwdXp6bGUgPSB0aGlzLmdldEN1cnJlbnRQdXp6bGUoKTtcbiAgICBjb25zdCBzdHJpcHBlZENvdW50ID0gcHV6emxlLmRpc3RyYWN0b3JzLmxlbmd0aCAtIHRoaXMuZ2V0U2hpZWxkc1JlbWFpbmluZygpO1xuICAgIGNvbnN0IGNob3NlbiA9IHB1enpsZS52ZXJiT3B0aW9uc1t0aGlzLnNlbGVjdGVkVmVyYkluZGV4XSA/PyAnJztcblxuICAgIHRoaXMuZGVwcy51aS51cGRhdGVIdWQoe1xuICAgICAgcHV6emxlSW5kZXg6IHRoaXMucHV6emxlSW5kZXgsXG4gICAgICB0b3RhbFB1enpsZXM6IFBVWlpMRVMubGVuZ3RoLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICB9KTtcblxuICAgIHRoaXMuZGVwcy51aS51cGRhdGVTZW50ZW5jZShcbiAgICAgIHB1enpsZSxcbiAgICAgIHN0cmlwcGVkQ291bnQsXG4gICAgICBjaG9zZW4sXG4gICAgICB0aGlzLmlzTG9ja2VkID8gJ2xvY2tlZCcgOiAnc2VsZWN0aW5nJyxcbiAgICApO1xuXG4gICAgaWYgKGZlZWRiYWNrVG9uZSA9PT0gJ25ldXRyYWwnKSB7XG4gICAgICBjb25zdCByZW0gPSB0aGlzLmdldFNoaWVsZHNSZW1haW5pbmcoKTtcbiAgICAgIGlmIChyZW0gPiAwKSB7XG4gICAgICAgIHRoaXMuZGVwcy51aS5zZXRGZWVkYmFjayhcbiAgICAgICAgICByZW0gPT09IDFcbiAgICAgICAgICAgID8gJ1N0ZXAgMTogU3RyaXAgdGhlIHRyYW5zbHVjZW50IGRpc3RyYWN0b3Igc2hpZWxkIHRvIHJldmVhbCB0aGUgdHJ1ZSBzdWJqZWN0ISdcbiAgICAgICAgICAgIDogYFN0ZXAgMTogU3RyaXAgYm90aCB0cmFuc2x1Y2VudCBkaXN0cmFjdG9yIHNoaWVsZHMgKCR7cmVtfSBsZWZ0KSB0byByZXZlYWwgdGhlIHRydWUgc3ViamVjdCFgLFxuICAgICAgICAgICduZXV0cmFsJyxcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZGVwcy51aS5zZXRGZWVkYmFjayhcbiAgICAgICAgICAnU3RlcCAyOiBSb3RhdGUgdGhlIFZlcmIgV2hlZWwgdG8gbWF0Y2ggdGhlIHN1YmplY3QsIHRoZW4gcHJlc3MgRU5HQUdFIScsXG4gICAgICAgICAgJ25ldXRyYWwnLFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFZlcmJQbGFxdWVzKCk6IHZvaWQge1xuICAgIGNvbnN0IHJhZGl1cyA9IHRoaXMuZ2VhckRpYSAqIDAuMzA1O1xuICAgIGNvbnN0IGNvdW50ID0gdGhpcy52ZXJiUGxhcXVlcy5sZW5ndGg7XG4gICAgY29uc3Qgc3RlcCA9IChNYXRoLlBJICogMikgLyBNYXRoLm1heCgxLCBjb3VudCk7XG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMuZ2VhckRpYSA8IDIyMDtcblxuICAgIHRoaXMudmVyYlBsYXF1ZXMuZm9yRWFjaCgocCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBhID0gTWF0aC5QSSArIGlkeCAqIHN0ZXAgKyB0aGlzLnZlcmJXaGVlbEFuZ2xlO1xuICAgICAgY29uc3QgcHggPSB0aGlzLnZlcmJYICsgTWF0aC5jb3MoYSkgKiByYWRpdXM7XG4gICAgICBjb25zdCBweSA9IHRoaXMudmVyYlkgKyBNYXRoLnNpbihhKSAqIHJhZGl1cztcbiAgICAgIHAuY29udGFpbmVyLnNldFBvc2l0aW9uKHB4LCBweSk7XG5cbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBpZHggPT09IHRoaXMuc2VsZWN0ZWRWZXJiSW5kZXg7XG4gICAgICBwLmJnLmNsZWFyKCk7XG4gICAgICBjb25zdCBwdyA9IGNvbXBhY3QgPyA3NCA6IDk2O1xuICAgICAgY29uc3QgcGggPSBjb21wYWN0ID8gMzIgOiA0MDtcbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIHAuYmcuZmlsbFN0eWxlKHRoaXMuaXNMb2NrZWQgPyAweDFiNWU0MyA6IDB4NGIzMTEyLCAwLjk2KTtcbiAgICAgICAgcC5iZy5saW5lU3R5bGUoMi41LCB0aGlzLmlzTG9ja2VkID8gMHg2ZWY1YjggOiAweGZmZTA4MiwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwLmJnLmZpbGxTdHlsZSgweDFmMTcyNiwgMC45KTtcbiAgICAgICAgcC5iZy5saW5lU3R5bGUoMS41LCAweGE4N2MzYywgMC43OCk7XG4gICAgICB9XG4gICAgICBwLmJnLmZpbGxSb3VuZGVkUmVjdCgtcHcgLyAyLCAtcGggLyAyLCBwdywgcGgsIDEwKTtcbiAgICAgIHAuYmcuc3Ryb2tlUm91bmRlZFJlY3QoLXB3IC8gMiwgLXBoIC8gMiwgcHcsIHBoLCAxMCk7XG5cbiAgICAgIHAubGFiZWwuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNnB4JyA6ICcyMXB4Jyk7XG4gICAgICBwLmxhYmVsLnNldENvbG9yKGlzU2VsZWN0ZWQgPyAnI2ZmZjZkNCcgOiAnI2Q2YzRhMCcpO1xuICAgICAgcC5jb250YWluZXIuc2V0U2NhbGUoaXNTZWxlY3RlZCA/IDEuMDggOiAwLjk0KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd01lc2hpbmdCcmFja2V0KCk6IHZvaWQge1xuICAgIHRoaXMubWVzaEJyYWNrZXQuY2xlYXIoKTtcbiAgICBjb25zdCByID0gdGhpcy5nZWFyRGlhICogMC4xNDtcblxuICAgIC8vIEdsb3dpbmcgYnJhc3MgYWxpZ25tZW50IGFycm93IHBvaW50aW5nIHJpZ2h0IGludG8gdGhlIG1lc2hpbmcgdGVldGhcbiAgICB0aGlzLm1lc2hCcmFja2V0LmxpbmVTdHlsZSgzLCB0aGlzLmlzTG9ja2VkID8gMHg2ZWY1YjggOiAweGZmZGM3YSwgMC45Mik7XG4gICAgdGhpcy5tZXNoQnJhY2tldC5maWxsU3R5bGUodGhpcy5pc0xvY2tlZCA/IDB4MjY3NTU0IDogMHgzYjI3MTQsIDAuOSk7XG5cbiAgICAvLyBUb3AgJiBib3R0b20gYnJhc3MgYWxpZ25tZW50IGNoZXZyb25zIGF0IG1lc2hpbmcgcG9pbnRcbiAgICBjb25zdCB0b3BZID0gdGhpcy5tZXNoWSAtIHIgLSAxMjtcbiAgICB0aGlzLm1lc2hCcmFja2V0LmZpbGxUcmlhbmdsZShcbiAgICAgIHRoaXMubWVzaFggLSAxMCxcbiAgICAgIHRvcFkgLSAxMixcbiAgICAgIHRoaXMubWVzaFggKyAxMCxcbiAgICAgIHRvcFkgLSAxMixcbiAgICAgIHRoaXMubWVzaFgsXG4gICAgICB0b3BZICsgMixcbiAgICApO1xuICAgIHRoaXMubWVzaEJyYWNrZXQuc3Ryb2tlVHJpYW5nbGUoXG4gICAgICB0aGlzLm1lc2hYIC0gMTAsXG4gICAgICB0b3BZIC0gMTIsXG4gICAgICB0aGlzLm1lc2hYICsgMTAsXG4gICAgICB0b3BZIC0gMTIsXG4gICAgICB0aGlzLm1lc2hYLFxuICAgICAgdG9wWSArIDIsXG4gICAgKTtcbiAgfVxuXG4gIGxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgaWYgKHcgPD0gMCB8fCBoIDw9IDApIHJldHVybjtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmRcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gVG9wLXJpZ2h0IG9ic2VydmF0b3J5IHBvcnRob2xlIGdlYXJcbiAgICBjb25zdCB0b3dlclggPSB3ICogMC44ODU7XG4gICAgY29uc3QgdG93ZXJZID0gaCA8IDQ2MCA/IGggKiAwLjM0IDogaCAqIDAuMjc7XG4gICAgY29uc3QgdG93ZXJTY2FsZSA9IE1hdGgubWluKHcsIGgpICogMC4wMDA0MjtcbiAgICB0aGlzLnRvd2VyR2Vhci5zZXRQb3NpdGlvbih0b3dlclgsIHRvd2VyWSkuc2V0U2NhbGUoTWF0aC5tYXgoMC4yNCwgTWF0aC5taW4oMC40NiwgdG93ZXJTY2FsZSkpKTtcbiAgICB0aGlzLnRvd2VyR2xvdy5jbGVhcigpO1xuICAgIHRoaXMudG93ZXJHbG93LmZpbGxTdHlsZSgweGZmZDY3MCwgMC4xNCk7XG4gICAgdGhpcy50b3dlckdsb3cuZmlsbENpcmNsZSh0b3dlclgsIHRvd2VyWSwgdGhpcy50b3dlckdlYXIuZGlzcGxheVdpZHRoICogMC41Nik7XG5cbiAgICAvLyBTYWZlIHZlcnRpY2FsIHBsYXlmaWVsZCBiZXR3ZWVuIHRvcCBIVUQrU2VudGVuY2UgYW5kIGJvdHRvbSBGZWVkYmFjayBUb2FzdFxuICAgIGNvbnN0IGlzU2hvcnQgPSBoIDwgNDYwO1xuICAgIGNvbnN0IHRvcFNhZmUgPSBpc1Nob3J0ID8gOTYgOiBNYXRoLm1pbigxNTYsIGggKiAwLjIzKTtcbiAgICBjb25zdCBib3R0b21TYWZlID0gaXNTaG9ydCA/IDQ2IDogNjY7XG4gICAgY29uc3QgcGxheUggPSBNYXRoLm1heCgxODAsIGggLSB0b3BTYWZlIC0gYm90dG9tU2FmZSk7XG4gICAgY29uc3QgcGxheVkgPSB0b3BTYWZlICsgcGxheUggKiAwLjQ4O1xuXG4gICAgdGhpcy5nZWFyRGlhID0gTWF0aC5taW4ocGxheUggKiAwLjg2LCB3ICogMC4zNSwgMzQ0KTtcbiAgICBjb25zdCBnZWFyU2NhbGUgPSB0aGlzLmdlYXJEaWEgLyA1MTI7XG5cbiAgICB0aGlzLm1lc2hYID0gdyAqIDAuNTtcbiAgICB0aGlzLm1lc2hZID0gcGxheVk7XG4gICAgdGhpcy5zdWJqWCA9IHRoaXMubWVzaFggLSB0aGlzLmdlYXJEaWEgKiAwLjQ4NTtcbiAgICB0aGlzLnN1YmpZID0gcGxheVk7XG4gICAgdGhpcy52ZXJiWCA9IHRoaXMubWVzaFggKyB0aGlzLmdlYXJEaWEgKiAwLjQ4NTtcbiAgICB0aGlzLnZlcmJZID0gcGxheVk7XG5cbiAgICB0aGlzLnN1YmplY3RHZWFyLnNldFBvc2l0aW9uKHRoaXMuc3VialgsIHRoaXMuc3VialkpLnNldFNjYWxlKGdlYXJTY2FsZSk7XG4gICAgdGhpcy52ZXJiR2Vhci5zZXRQb3NpdGlvbih0aGlzLnZlcmJYLCB0aGlzLnZlcmJZKS5zZXRTY2FsZShnZWFyU2NhbGUpO1xuXG4gICAgLy8gQ29yZSBzdWJqZWN0IHRleHQgc2l6aW5nXG4gICAgY29uc3Qgc3ViakZvbnRTaXplID0gTWF0aC5tYXgoMTUsIE1hdGgucm91bmQodGhpcy5nZWFyRGlhICogMC4wODgpKTtcbiAgICB0aGlzLnN1YmplY3RUZXh0XG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5zdWJqWCwgdGhpcy5zdWJqWSAtIHRoaXMuZ2VhckRpYSAqIDAuMDMpXG4gICAgICAuc2V0Rm9udFNpemUoYCR7c3ViakZvbnRTaXplfXB4YClcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKHRoaXMuZ2VhckRpYSAqIDAuNTYpO1xuXG4gICAgdGhpcy5zdWJqZWN0U3ViTGFiZWxcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnN1YmpYLCB0aGlzLnN1YmpZICsgdGhpcy5nZWFyRGlhICogMC4yMSlcbiAgICAgIC5zZXRGb250U2l6ZShgJHtNYXRoLm1heCgxMCwgTWF0aC5yb3VuZCh0aGlzLmdlYXJEaWEgKiAwLjA0MikpfXB4YCk7XG5cbiAgICAvLyBEaXN0cmFjdG9yIHNoaWVsZHMgcG9zaXRpb25lZCBvdmVyIFN1YmplY3QgR2VhclxuICAgIGNvbnN0IHNoaWVsZFNjYWxlID0gKHRoaXMuZ2VhckRpYSAqIDAuOTIpIC8gNTEyO1xuICAgIGNvbnN0IGNvdW50ID0gdGhpcy5zaGllbGRzLmxlbmd0aDtcbiAgICB0aGlzLnNoaWVsZHMuZm9yRWFjaCgocywgaSkgPT4ge1xuICAgICAgY29uc3Qgb2Zmc2V0WSA9IGNvdW50ID09PSAxID8gMCA6IGkgPT09IDAgPyAtdGhpcy5nZWFyRGlhICogMC4xMSA6IHRoaXMuZ2VhckRpYSAqIDAuMTM7XG4gICAgICBzLmhvbWVYID0gdGhpcy5zdWJqWDtcbiAgICAgIHMuaG9tZVkgPSB0aGlzLnN1YmpZICsgb2Zmc2V0WTtcbiAgICAgIGlmICghcy5zdHJpcHBlZCAmJiAhcy5kcmFnZ2luZykge1xuICAgICAgICBzLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzLmhvbWVYLCBzLmhvbWVZKS5zZXRBbmdsZShzLmhvbWVBbmdsZSkuc2V0U2NhbGUoMSk7XG4gICAgICB9XG4gICAgICBzLnBsYXRlLnNldFNjYWxlKHNoaWVsZFNjYWxlKTtcbiAgICAgIGNvbnN0IHNoaWVsZEZvbnQgPSBNYXRoLm1heCgxMywgTWF0aC5yb3VuZCh0aGlzLmdlYXJEaWEgKiAwLjA2OCkpO1xuICAgICAgcy5sYWJlbC5zZXRGb250U2l6ZShgJHtzaGllbGRGb250fXB4YCkuc2V0V29yZFdyYXBXaWR0aCh0aGlzLmdlYXJEaWEgKiAwLjcyKTtcbiAgICAgIHMubGFiZWwuc2V0UG9zaXRpb24oMCwgLXRoaXMuZ2VhckRpYSAqIDAuMDM1KTtcbiAgICAgIHMudGFnLnNldFBvc2l0aW9uKDAsIHRoaXMuZ2VhckRpYSAqIDAuMTA1KS5zZXRGb250U2l6ZShgJHtNYXRoLm1heCg5LCBNYXRoLnJvdW5kKHRoaXMuZ2VhckRpYSAqIDAuMDM0KSl9cHhgKTtcbiAgICB9KTtcblxuICAgIC8vIEVuZ2FnZSBMb2NrIExldmVyIGJlbG93IG1lc2hpbmcgcG9pbnRcbiAgICBjb25zdCBlbmdhZ2VTY2FsZSA9IE1hdGgubWF4KDAuMjgsIE1hdGgubWluKDAuNDQsICh0aGlzLmdlYXJEaWEgKiAwLjM0KSAvIDI1NikpO1xuICAgIHRoaXMuZW5nYWdlWCA9IHRoaXMubWVzaFg7XG4gICAgdGhpcy5lbmdhZ2VZID0gTWF0aC5taW4oaCAtIGJvdHRvbVNhZmUgLSAzNiwgcGxheVkgKyB0aGlzLmdlYXJEaWEgKiAwLjQzKTtcbiAgICB0aGlzLmVuZ2FnZUNvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLmVuZ2FnZVgsIHRoaXMuZW5nYWdlWSk7XG4gICAgdGhpcy5lbmdhZ2VTcHJpdGUuc2V0U2NhbGUoZW5nYWdlU2NhbGUpO1xuICAgIHRoaXMuZW5nYWdlTGFiZWwuc2V0UG9zaXRpb24oMCwgdGhpcy5lbmdhZ2VTcHJpdGUuZGlzcGxheUhlaWdodCAqIDAuNDgpO1xuXG4gICAgLy8gUXVpY2stcm90YXRlIGJ1dHRvbnMgb24gdGhlIG91dGVyIHJpZ2h0IHJpbSBvZiBWZXJiIFdoZWVsXG4gICAgY29uc3QgYnRuWCA9IE1hdGgubWluKHcgLSAzNiwgdGhpcy52ZXJiWCArIHRoaXMuZ2VhckRpYSAqIDAuNTcpO1xuICAgIHRoaXMucm90YXRlVXBCdG4uc2V0UG9zaXRpb24oYnRuWCwgdGhpcy52ZXJiWSAtIDM0KTtcbiAgICB0aGlzLnJvdGF0ZURvd25CdG4uc2V0UG9zaXRpb24oYnRuWCwgdGhpcy52ZXJiWSArIDM0KTtcblxuICAgIHRoaXMuZHJhd01lc2hpbmdCcmFja2V0KCk7XG4gICAgdGhpcy5yZWZyZXNoVmVyYlBsYXF1ZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBidG5BID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCk7XG4gICAgY29uc3QgdXAgPSBCb29sZWFuKHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZCB8fCAocGFkLmF4ZXNbMV0gPz8gMCkgPCAtMC42KTtcbiAgICBjb25zdCBkb3duID0gQm9vbGVhbihwYWQuYnV0dG9uc1sxM10/LnByZXNzZWQgfHwgKHBhZC5heGVzWzFdID8/IDApID4gMC42KTtcblxuICAgIGlmIChidG5BICYmICF0aGlzLnByZXZQYWRBKSB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBuZXh0U2hpZWxkID0gdGhpcy5zaGllbGRzLmZpbmQoKHMpID0+ICFzLnN0cmlwcGVkKTtcbiAgICAgICAgaWYgKG5leHRTaGllbGQpIHRoaXMuc3RyaXBTaGllbGQobmV4dFNoaWVsZCk7XG4gICAgICAgIGVsc2UgdGhpcy50cnlFbmdhZ2UoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuaXNMb2NrZWQgJiYgIXRoaXMuaXNCYWNrbGFzaGluZykge1xuICAgICAgaWYgKHVwICYmICF0aGlzLnByZXZQYWRVcCkgdGhpcy5zdGVwVmVyYigtMSk7XG4gICAgICBpZiAoZG93biAmJiAhdGhpcy5wcmV2UGFkRG93bikgdGhpcy5zdGVwVmVyYigxKTtcbiAgICB9XG5cbiAgICB0aGlzLnByZXZQYWRBID0gYnRuQTtcbiAgICB0aGlzLnByZXZQYWRVcCA9IHVwO1xuICAgIHRoaXMucHJldlBhZERvd24gPSBkb3duO1xuICB9XG5cbiAgc3RlcFNpbXVsYXRpb24oZHRTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZHRTZWMsIDAuMDUpO1xuICAgIHRoaXMucHVsc2VUaW1lICs9IGR0O1xuXG4gICAgdGhpcy5wb2xsR2FtZXBhZCgpO1xuXG4gICAgLy8gUm90YXRlIG9ic2VydmF0b3J5IHRvd2VyIGdlYXJcbiAgICB0aGlzLnRvd2VyR2Vhci5yb3RhdGlvbiArPSB0aGlzLnRvd2VyU3BpblNwZWVkICogZHQ7XG5cbiAgICAvLyBTdWJqZWN0ICYgVmVyYiBnZWFyIHJvdGF0aW9uIHBoeXNpY3NcbiAgICBpZiAodGhpcy5pc0xvY2tlZCkge1xuICAgICAgdGhpcy5zdWJqZWN0R2Vhci5yb3RhdGlvbiArPSB0aGlzLnN1YmplY3RTcGluU3BlZWQgKiBkdDtcbiAgICAgIHRoaXMudmVyYlNwaW5PZmZzZXQgLT0gdGhpcy5zdWJqZWN0U3BpblNwZWVkICogZHQ7XG4gICAgICB0aGlzLnZlcmJHZWFyLnJvdGF0aW9uID0gdGhpcy52ZXJiV2hlZWxBbmdsZSArIHRoaXMudmVyYlNwaW5PZmZzZXQ7XG4gICAgICB0aGlzLmFkdmFuY2VUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmFkdmFuY2VUaW1lciA8PSAwKSB7XG4gICAgICAgIGlmICh0aGlzLnB1enpsZUluZGV4ICsgMSA8IFBVWlpMRVMubGVuZ3RoKSB7XG4gICAgICAgICAgdGhpcy5sb2FkUHV6emxlKHRoaXMucHV6emxlSW5kZXggKyAxLCB0cnVlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmZpbmlzaFJ1bigpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmlzQmFja2xhc2hpbmcpIHtcbiAgICAgIHRoaXMuc3ViamVjdEdlYXIucm90YXRpb24gKz0gdGhpcy5zdWJqZWN0U3BpblNwZWVkICogZHQ7XG4gICAgICB0aGlzLnN1YmplY3RTcGluU3BlZWQgKj0gTWF0aC5wb3coMC4wOCwgZHQpO1xuICAgICAgdGhpcy52ZXJiV2hlZWxBbmdsZSA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLnZlcmJXaGVlbEFuZ2xlLCB0aGlzLnZlcmJXaGVlbFRhcmdldEFuZ2xlLCBNYXRoLm1pbigxLCBkdCAqIDEwKSk7XG4gICAgICB0aGlzLnZlcmJHZWFyLnJvdGF0aW9uID0gdGhpcy52ZXJiV2hlZWxBbmdsZTtcblxuICAgICAgaWYgKHRoaXMuYmFja2xhc2hGbGFzaFRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLmJhY2tsYXNoRmxhc2hUaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMuYmFja2xhc2hGbGFzaFRpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnZlcmJHZWFyLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgICAgIHRoaXMuc3ViamVjdEdlYXIuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgdGhpcy5iYWNrbGFzaFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuYmFja2xhc2hUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuaXNCYWNrbGFzaGluZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLnN1YmplY3RTcGluU3BlZWQgPSAwLjA0O1xuICAgICAgICAvLyBTbmFwIHZlcmIgd2hlZWwgYmFjayBjbGVhbmx5IHRvIHRoZSBzZWxlY3RlZCBkZXRlbnRcbiAgICAgICAgY29uc3QgcHV6emxlID0gdGhpcy5nZXRDdXJyZW50UHV6emxlKCk7XG4gICAgICAgIHRoaXMudmVyYldoZWVsVGFyZ2V0QW5nbGUgPSB0aGlzLmdldEFuZ2xlRm9yVmVyYkluZGV4KFxuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRWZXJiSW5kZXgsXG4gICAgICAgICAgcHV6emxlLnZlcmJPcHRpb25zLmxlbmd0aCxcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5zeW5jVUkoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVmcmVzaFZlcmJQbGFxdWVzKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEdlbnRsZSBpZGxlIHdvcmtzaG9wIG1vdGlvblxuICAgICAgdGhpcy5zdWJqZWN0R2Vhci5yb3RhdGlvbiArPSB0aGlzLnN1YmplY3RTcGluU3BlZWQgKiBkdDtcbiAgICAgIGNvbnN0IGRpZmYgPSB0aGlzLnZlcmJXaGVlbFRhcmdldEFuZ2xlIC0gdGhpcy52ZXJiV2hlZWxBbmdsZTtcbiAgICAgIGlmIChNYXRoLmFicyhkaWZmKSA+IDAuMDAyKSB7XG4gICAgICAgIHRoaXMudmVyYldoZWVsQW5nbGUgKz0gZGlmZiAqIE1hdGgubWluKDEsIGR0ICogMTIpO1xuICAgICAgICB0aGlzLnJlZnJlc2hWZXJiUGxhcXVlcygpO1xuICAgICAgfVxuICAgICAgdGhpcy52ZXJiR2Vhci5yb3RhdGlvbiA9IHRoaXMudmVyYldoZWVsQW5nbGU7XG4gICAgfVxuXG4gICAgLy8gRW5nYWdlIGJ1dHRvbiByZWFkaW5lc3MgZ2xvd1xuICAgIGNvbnN0IHJlYWR5ID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLmdldFNoaWVsZHNSZW1haW5pbmcoKSA9PT0gMCAmJiAhdGhpcy5pc0xvY2tlZDtcbiAgICB0aGlzLmVuZ2FnZUNvbnRhaW5lci5zZXRBbHBoYShyZWFkeSB8fCB0aGlzLmlzTG9ja2VkID8gMSA6IDAuNjIpO1xuICAgIHRoaXMuZW5nYWdlUmluZy5jbGVhcigpO1xuICAgIGlmIChyZWFkeSkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMucHVsc2VUaW1lICogNC41KTtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLmVuZ2FnZVNwcml0ZS5kaXNwbGF5V2lkdGggKiAwLjU0ICsgTWF0aC5zaW4odGhpcy5wdWxzZVRpbWUgKiA0LjUpICogMztcbiAgICAgIHRoaXMuZW5nYWdlUmluZy5saW5lU3R5bGUoMywgMHg2ZWY1YjgsIHB1bHNlKTtcbiAgICAgIHRoaXMuZW5nYWdlUmluZy5zdHJva2VDaXJjbGUoMCwgMCwgcik7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGdvbGRlbiBzcGFyayBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHNwLmxpZmUgPj0gc3AubWF4TGlmZSkge1xuICAgICAgICBzcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgc3AudnkgKz0gMzIwICogZHQ7XG4gICAgICBzcC5zcHJpdGUueCArPSBzcC52eCAqIGR0O1xuICAgICAgc3Auc3ByaXRlLnkgKz0gc3AudnkgKiBkdDtcbiAgICAgIGNvbnN0IHQgPSBzcC5saWZlIC8gc3AubWF4TGlmZTtcbiAgICAgIHNwLnNwcml0ZS5zZXRBbHBoYSgxIC0gdCk7XG4gICAgICBzcC5zcHJpdGUuc2V0U2NhbGUoc3Auc2NhbGUgKiAoMSAtIHQgKiAwLjYpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFJ1bigpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5pc0xvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuZGVwcy5vblNhdmVQcm9ncmVzcyh0aGlzLmhpZ2hTY29yZSwgdGhpcy5iZXN0U3RyZWFrLCB0cnVlKTtcbiAgICB0aGlzLmRlcHMuYXVkaW8ucGxheVZpY3RvcnkoKTtcbiAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMudG93ZXJHZWFyLngsIHRoaXMudG93ZXJHZWFyLnksIDQwLCAweGZmZGY3YSk7XG5cbiAgICB0aGlzLmRlcHMudWkuc2hvd1ZpY3Rvcnkoe1xuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMuaGlnaFNjb3JlLFxuICAgICAgZmlyc3RUcnlDb3VudDogdGhpcy5maXJzdFRyeUNvdW50LFxuICAgICAgdG90YWxQdXp6bGVzOiBQVVpaTEVTLmxlbmd0aCxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICB9KTtcbiAgfVxuXG4gIG92ZXJyaWRlIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkZWx0YSAvIDEwMDApO1xuICB9XG5cbiAgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgcHV6emxlID0gdGhpcy5nZXRDdXJyZW50UHV6emxlKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgICBwdXp6bGVJbmRleDogdGhpcy5wdXp6bGVJbmRleCxcbiAgICAgIHRvdGFsUHV6emxlczogUFVaWkxFUy5sZW5ndGgsXG4gICAgICBzaGllbGRzUmVtYWluaW5nOiB0aGlzLmdldFNoaWVsZHNSZW1haW5pbmcoKSxcbiAgICAgIHNlbGVjdGVkVmVyYjogcHV6emxlLnZlcmJPcHRpb25zW3RoaXMuc2VsZWN0ZWRWZXJiSW5kZXhdID8/ICcnLFxuICAgICAgbG9ja2VkOiB0aGlzLmlzTG9ja2VkLFxuICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQodGhpcy5tZXNoWCksIHk6IE1hdGgucm91bmQodGhpcy5tZXNoWSkgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBQdXp6bGVEZWYgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBQVVpaTEVTOiBQdXp6bGVEZWZbXSA9IFtcbiAgLy8gMS00OiBTaW5ndWxhciBzdWJqZWN0cyB3aXRoIHBsdXJhbC1zb3VuZGluZyBwcmVwb3NpdGlvbmFsIHBocmFzZXNcbiAge1xuICAgIGlkOiAxLFxuICAgIHN1YmplY3Q6ICdUaGUgYmFza2V0JyxcbiAgICBzdWJqZWN0Q2F0ZWdvcnk6ICdTaW5ndWxhcicsXG4gICAgc3ViamVjdE51bWJlcjogJ1Npbmd1bGFyJyxcbiAgICBkaXN0cmFjdG9yczogWydvZiByZWQgYXBwbGVzJ10sXG4gICAgcHJlZGljYXRlOiAnb24gdGhlIGNvdW50ZXIuJyxcbiAgICB2ZXJiT3B0aW9uczogWydzaXQnLCAnc2l0cyddLFxuICAgIGNvcnJlY3RWZXJiOiAnc2l0cycsXG4gICAgaGludDogXCJJZ25vcmUgJ29mIHJlZCBhcHBsZXMnIFx1MjAxNCAnVGhlIGJhc2tldCcgaXMgc2luZ3VsYXIsIHNvIHVzZSAnc2l0cycuXCIsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBzdWJqZWN0OiAnVGhlIGJveCcsXG4gICAgc3ViamVjdENhdGVnb3J5OiAnU2luZ3VsYXInLFxuICAgIHN1YmplY3ROdW1iZXI6ICdTaW5ndWxhcicsXG4gICAgZGlzdHJhY3RvcnM6IFsnb2YgY2hvY29sYXRlcyddLFxuICAgIHByZWRpY2F0ZTogJ29uIHRoZSB0b3Agc2hlbGYuJyxcbiAgICB2ZXJiT3B0aW9uczogWydhcmUnLCAnaXMnXSxcbiAgICBjb3JyZWN0VmVyYjogJ2lzJyxcbiAgICBoaW50OiBcIklnbm9yZSAnb2YgY2hvY29sYXRlcycgXHUyMDE0ICdUaGUgYm94JyBpcyBzaW5ndWxhciwgc28gdXNlICdpcycuXCIsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBzdWJqZWN0OiAnQSBmbG9jaycsXG4gICAgc3ViamVjdENhdGVnb3J5OiAnU2luZ3VsYXInLFxuICAgIHN1YmplY3ROdW1iZXI6ICdTaW5ndWxhcicsXG4gICAgZGlzdHJhY3RvcnM6IFsnb2YgYnJpZ2h0IHBhcnJvdHMnXSxcbiAgICBwcmVkaWNhdGU6ICdvdmVyIHRoZSB0YWxsIHRyZWVzLicsXG4gICAgdmVyYk9wdGlvbnM6IFsnZmx5JywgJ2ZsaWVzJywgJ3dlcmUnXSxcbiAgICBjb3JyZWN0VmVyYjogJ2ZsaWVzJyxcbiAgICBoaW50OiBcIklnbm9yZSAnb2YgYnJpZ2h0IHBhcnJvdHMnIFx1MjAxNCAnQSBmbG9jaycgaXMgb25lIGdyb3VwIChzaW5ndWxhciksIHNvIHVzZSAnZmxpZXMnLlwiLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgc3ViamVjdDogJ0VhY2gnLFxuICAgIHN1YmplY3RDYXRlZ29yeTogJ1Npbmd1bGFyJyxcbiAgICBzdWJqZWN0TnVtYmVyOiAnU2luZ3VsYXInLFxuICAgIGRpc3RyYWN0b3JzOiBbJ29mIHRoZSBraXR0ZW5zJywgJ2luIHRoZSBiYXNrZXQnXSxcbiAgICBwcmVkaWNhdGU6ICd3YXJtIG1pbGsuJyxcbiAgICB2ZXJiT3B0aW9uczogWydkcmluaycsICdkcmlua3MnLCAnYXJlJ10sXG4gICAgY29ycmVjdFZlcmI6ICdkcmlua3MnLFxuICAgIGhpbnQ6IFwiSWdub3JlIGJvdGggcHJlcG9zaXRpb25hbCBwaHJhc2VzIFx1MjAxNCAnRWFjaCcgaXMgYWx3YXlzIHNpbmd1bGFyLCBzbyB1c2UgJ2RyaW5rcycuXCIsXG4gIH0sXG5cbiAgLy8gNS04OiBQbHVyYWwgc3ViamVjdHMgd2l0aCBzaW5ndWxhci1zb3VuZGluZyBwcmVwb3NpdGlvbmFsIHBocmFzZXNcbiAge1xuICAgIGlkOiA1LFxuICAgIHN1YmplY3Q6ICdUaGUga2V5cycsXG4gICAgc3ViamVjdENhdGVnb3J5OiAnUGx1cmFsJyxcbiAgICBzdWJqZWN0TnVtYmVyOiAnUGx1cmFsJyxcbiAgICBkaXN0cmFjdG9yczogWyd0byB0aGUgZnJvbnQgZG9vciddLFxuICAgIHByZWRpY2F0ZTogJ21pc3NpbmcuJyxcbiAgICB2ZXJiT3B0aW9uczogWydpcycsICdhcmUnXSxcbiAgICBjb3JyZWN0VmVyYjogJ2FyZScsXG4gICAgaGludDogXCJJZ25vcmUgJ3RvIHRoZSBmcm9udCBkb29yJyBcdTIwMTQgJ1RoZSBrZXlzJyBpcyBwbHVyYWwsIHNvIHVzZSAnYXJlJy5cIixcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIHN1YmplY3Q6ICdUaGUgZG9ncycsXG4gICAgc3ViamVjdENhdGVnb3J5OiAnUGx1cmFsJyxcbiAgICBzdWJqZWN0TnVtYmVyOiAnUGx1cmFsJyxcbiAgICBkaXN0cmFjdG9yczogWydpbiB0aGUgYmFja3lhcmQnXSxcbiAgICBwcmVkaWNhdGU6ICdhdCB0aGUgc3F1aXJyZWwuJyxcbiAgICB2ZXJiT3B0aW9uczogWydiYXJrcycsICdiYXJrJ10sXG4gICAgY29ycmVjdFZlcmI6ICdiYXJrJyxcbiAgICBoaW50OiBcIklnbm9yZSAnaW4gdGhlIGJhY2t5YXJkJyBcdTIwMTQgJ1RoZSBkb2dzJyBpcyBwbHVyYWwsIHNvIHVzZSAnYmFyaycuXCIsXG4gIH0sXG4gIHtcbiAgICBpZDogNyxcbiAgICBzdWJqZWN0OiAnVGhlIGdlYXJzJyxcbiAgICBzdWJqZWN0Q2F0ZWdvcnk6ICdQbHVyYWwnLFxuICAgIHN1YmplY3ROdW1iZXI6ICdQbHVyYWwnLFxuICAgIGRpc3RyYWN0b3JzOiBbJ2luc2lkZSB0aGUgYnJhc3MgdG93ZXInXSxcbiAgICBwcmVkaWNhdGU6ICdhdCBtaWRuaWdodC4nLFxuICAgIHZlcmJPcHRpb25zOiBbJ3NwaW5zJywgJ3NwaW4nLCAnd2FzJ10sXG4gICAgY29ycmVjdFZlcmI6ICdzcGluJyxcbiAgICBoaW50OiBcIklnbm9yZSAnaW5zaWRlIHRoZSBicmFzcyB0b3dlcicgXHUyMDE0ICdUaGUgZ2VhcnMnIGlzIHBsdXJhbCwgc28gdXNlICdzcGluJy5cIixcbiAgfSxcbiAge1xuICAgIGlkOiA4LFxuICAgIHN1YmplY3Q6ICdUaGUgY29va2llcycsXG4gICAgc3ViamVjdENhdGVnb3J5OiAnUGx1cmFsJyxcbiAgICBzdWJqZWN0TnVtYmVyOiAnUGx1cmFsJyxcbiAgICBkaXN0cmFjdG9yczogWydvbiB0aGUgYmFraW5nIHRyYXknLCAnbmVhciB0aGUgc3RvdmUnXSxcbiAgICBwcmVkaWNhdGU6ICdnb2xkZW4gYnJvd24uJyxcbiAgICB2ZXJiT3B0aW9uczogWydsb29rcycsICdsb29rJywgJ2lzJ10sXG4gICAgY29ycmVjdFZlcmI6ICdsb29rJyxcbiAgICBoaW50OiBcIklnbm9yZSB0aGUgcHJlcG9zaXRpb25hbCBwaHJhc2VzIFx1MjAxNCAnVGhlIGNvb2tpZXMnIGlzIHBsdXJhbCwgc28gdXNlICdsb29rJy5cIixcbiAgfSxcblxuICAvLyA5LTEyOiBDb21wb3VuZCBzdWJqZWN0cyAoXCJhbmRcIiA9IHBsdXJhbDsgXCJvci9ub3JcIiA9IG1hdGNoZXMgbmVhcmVyIHN1YmplY3QpXG4gIHtcbiAgICBpZDogOSxcbiAgICBzdWJqZWN0OiAnTWF5YSBhbmQgTGVvJyxcbiAgICBzdWJqZWN0Q2F0ZWdvcnk6ICdDb21wb3VuZCAoYW5kKScsXG4gICAgc3ViamVjdE51bWJlcjogJ1BsdXJhbCcsXG4gICAgZGlzdHJhY3RvcnM6IFsnd2l0aCB0aGVpciBwdXBweSddLFxuICAgIHByZWRpY2F0ZTogJ3RvIHRoZSBwYXJrLicsXG4gICAgdmVyYk9wdGlvbnM6IFsnd2Fsa3MnLCAnd2FsaycsICdpcyddLFxuICAgIGNvcnJlY3RWZXJiOiAnd2FsaycsXG4gICAgaGludDogXCInTWF5YSBhbmQgTGVvJyBqb2luZWQgYnkgJ2FuZCcgbWFrZXMgYSBwbHVyYWwgc3ViamVjdCwgc28gdXNlICd3YWxrJy5cIixcbiAgfSxcbiAge1xuICAgIGlkOiAxMCxcbiAgICBzdWJqZWN0OiAnVGhlIHdhdGNobWFrZXIgYW5kIGhpcyBoZWxwZXInLFxuICAgIHN1YmplY3RDYXRlZ29yeTogJ0NvbXBvdW5kIChhbmQpJyxcbiAgICBzdWJqZWN0TnVtYmVyOiAnUGx1cmFsJyxcbiAgICBkaXN0cmFjdG9yczogWydhdCB0aGUgd29ya2JlbmNoJ10sXG4gICAgcHJlZGljYXRlOiAndGlueSBzcHJpbmdzLicsXG4gICAgdmVyYk9wdGlvbnM6IFsncG9saXNoZXMnLCAncG9saXNoJywgJ3dhcyddLFxuICAgIGNvcnJlY3RWZXJiOiAncG9saXNoJyxcbiAgICBoaW50OiBcIlR3byBwZW9wbGUgam9pbmVkIGJ5ICdhbmQnIGFyZSBwbHVyYWwsIHNvIHVzZSAncG9saXNoJy5cIixcbiAgfSxcbiAge1xuICAgIGlkOiAxMSxcbiAgICBzdWJqZWN0OiAnRWl0aGVyIHRoZSBvd2xzIG9yIHRoZSBmb3gnLFxuICAgIHN1YmplY3RDYXRlZ29yeTogJ0NvbXBvdW5kIChvci9ub3IpJyxcbiAgICBzdWJqZWN0TnVtYmVyOiAnU2luZ3VsYXInLFxuICAgIGRpc3RyYWN0b3JzOiBbJ2luIHRoZSB3b29kcyddLFxuICAgIHByZWRpY2F0ZTogJ2F0IGR1c2suJyxcbiAgICB2ZXJiT3B0aW9uczogWydodW50JywgJ2h1bnRzJywgJ2FyZSddLFxuICAgIGNvcnJlY3RWZXJiOiAnaHVudHMnLFxuICAgIGhpbnQ6IFwiV2l0aCAnb3InLCBtYXRjaCB0aGUgbmVhcmVyIHN1YmplY3Q6ICd0aGUgZm94JyBpcyBzaW5ndWxhciwgc28gdXNlICdodW50cycuXCIsXG4gIH0sXG4gIHtcbiAgICBpZDogMTIsXG4gICAgc3ViamVjdDogJ05laXRoZXIgdGhlIGNhcHRhaW4gbm9yIHRoZSBzYWlsb3JzJyxcbiAgICBzdWJqZWN0Q2F0ZWdvcnk6ICdDb21wb3VuZCAob3Ivbm9yKScsXG4gICAgc3ViamVjdE51bWJlcjogJ1BsdXJhbCcsXG4gICAgZGlzdHJhY3RvcnM6IFsnb24gdGhlIHRhbGwgc2hpcCddLFxuICAgIHByZWRpY2F0ZTogJ3RoZSBzdG9ybS4nLFxuICAgIHZlcmJPcHRpb25zOiBbJ2ZlYXJzJywgJ2ZlYXInLCAnd2FzJ10sXG4gICAgY29ycmVjdFZlcmI6ICdmZWFyJyxcbiAgICBoaW50OiBcIldpdGggJ25vcicsIG1hdGNoIHRoZSBuZWFyZXIgc3ViamVjdDogJ3RoZSBzYWlsb3JzJyBpcyBwbHVyYWwsIHNvIHVzZSAnZmVhcicuXCIsXG4gIH0sXG5dO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixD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
