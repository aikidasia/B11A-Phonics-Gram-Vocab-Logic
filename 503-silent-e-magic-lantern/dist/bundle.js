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

  // ../tmp/pf-build-phaser-shim-T79Gml/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-T79Gml/phaser-global-shim.cjs"(exports, module) {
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
        bgmVolume: 0.38,
        sfxVolume: 0.72,
        muteStorageKey: "silent_e_lantern_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/bgm_workshop.mp3",
        crystal_snap: "assets/audio/crystal_snap.wav",
        crystal_remove: "assets/audio/crystal_remove.wav",
        beam_ripple: "assets/audio/beam_ripple.wav",
        bird_chirp: "assets/audio/bird_chirp.wav",
        gentle_shock: "assets/audio/gentle_shock.wav",
        puzzle_solved: "assets/audio/puzzle_solved.wav",
        stage_clear: "assets/audio/stage_clear.wav",
        rune_hammer: "assets/audio/rune_hammer.wav",
        ui_click: "assets/audio/ui_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    playSnap() {
      this.mgr.playSfx("crystal_snap", { volume: 0.85, jitter: 0.04 });
    }
    playRemove() {
      this.mgr.playSfx("crystal_remove", { volume: 0.8, jitter: 0.04 });
    }
    playBeam() {
      this.mgr.playSfx("beam_ripple", { volume: 0.75, jitter: 0.03 });
    }
    playChirp() {
      this.mgr.playSfx("bird_chirp", { volume: 0.7, jitter: 0.06, minGapMs: 180 });
    }
    playShock() {
      this.mgr.playSfx("gentle_shock", { volume: 0.65, jitter: 0.05 });
    }
    playSolved() {
      this.mgr.playSfx("puzzle_solved", { volume: 0.85 });
    }
    playStageClear() {
      this.mgr.playSfx("stage_clear", { volume: 0.9 });
    }
    playRuneHammer() {
      this.mgr.playSfx("rune_hammer", { volume: 0.75, jitter: 0.04 });
    }
    playClick() {
      this.mgr.playSfx("ui_click", { volume: 0.55 });
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      this.mgr.dispose();
    }
  };

  // src/ui.ts
  var WorkshopUI = class {
    hudTop;
    hudBottom;
    stageTitleEl;
    progressPillEl;
    goalTextEl;
    clueTextEl;
    controlsHintEl;
    muteLabelEl;
    titleOverlay;
    titleControlsNote;
    startBtn;
    stageOverlay;
    stageEyebrow;
    stageHeading;
    stageSummary;
    nextStageBtn;
    ready = false;
    constructor(callbacks) {
      this.hudTop = document.getElementById("hud-top");
      this.hudBottom = document.getElementById("hud-bottom");
      this.stageTitleEl = document.getElementById("hud-stage-title");
      this.progressPillEl = document.getElementById("hud-progress-pill");
      this.goalTextEl = document.getElementById("hud-goal-text");
      this.clueTextEl = document.getElementById("bird-clue-text");
      this.controlsHintEl = document.getElementById("controls-hint");
      this.muteLabelEl = document.getElementById("mute-label");
      this.titleOverlay = document.getElementById("title-overlay");
      this.titleControlsNote = document.getElementById("title-controls-note");
      this.startBtn = document.getElementById("btn-start");
      this.stageOverlay = document.getElementById("stage-overlay");
      this.stageEyebrow = document.getElementById("stage-eyebrow");
      this.stageHeading = document.getElementById("stage-heading");
      this.stageSummary = document.getElementById("stage-summary");
      this.nextStageBtn = document.getElementById("btn-next-stage");
      this.startBtn.disabled = true;
      this.startBtn.textContent = "Lighting Lanterns...";
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      if (isTouch) {
        this.controlsHintEl.textContent = 'Tap a Word Rail to slide "e" \u2022 Drag crystal in/out \u2022 Tap Rune Slab for clues';
        this.titleControlsNote.textContent = 'Tap rails or drag the glowing "e" crystal directly!';
      }
      const triggerStart = () => {
        if (!this.ready) return;
        callbacks.onStart();
      };
      this.startBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        triggerStart();
      });
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          triggerStart();
        }
      });
      this.nextStageBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        callbacks.onNextStage();
      });
      const clueBtn = document.getElementById("btn-clue");
      clueBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        callbacks.onClue();
      });
      const clueBanner = document.getElementById("bird-clue-banner");
      clueBanner.addEventListener("click", (e) => {
        e.stopPropagation();
        callbacks.onClue();
      });
      const muteBtn = document.getElementById("btn-mute");
      muteBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const muted = callbacks.onToggleMute();
        this.setMuted(muted);
      });
    }
    setReady() {
      this.ready = true;
      this.startBtn.disabled = false;
      this.startBtn.textContent = "Enter Workshop";
    }
    setMuted(muted) {
      this.muteLabelEl.textContent = muted ? "Sound: Off" : "Sound: On";
    }
    showTitle() {
      this.titleOverlay.classList.add("visible");
      this.stageOverlay.classList.remove("visible");
      this.hudTop.classList.remove("visible");
      this.hudBottom.classList.remove("visible");
    }
    showPlaying() {
      this.titleOverlay.classList.remove("visible");
      this.stageOverlay.classList.remove("visible");
      this.hudTop.classList.add("visible");
      this.hudBottom.classList.add("visible");
    }
    updateStageHud(stage, solvedCount, activeCrystals) {
      this.stageTitleEl.textContent = stage.title;
      const total = stage.rails.length;
      const crystalNote = stage.maxActiveCrystals < total ? ` \u2022 Crystals: ${activeCrystals}/${stage.maxActiveCrystals}` : "";
      this.progressPillEl.textContent = `${solvedCount} / ${total} Solved${crystalNote}`;
      this.goalTextEl.textContent = stage.goalText;
    }
    setClue(text) {
      this.clueTextEl.textContent = text;
    }
    showStageClear(stage, isFinalStage, score) {
      this.stageOverlay.classList.add("visible");
      if (isFinalStage) {
        this.stageEyebrow.textContent = "All Workshops Illuminated!";
        this.stageHeading.textContent = "Master Lantern-Maker!";
        this.stageSummary.textContent = `${stage.clearMessage} Final Score: ${score} pts.`;
        this.nextStageBtn.textContent = "Play Again";
      } else {
        this.stageEyebrow.textContent = "Workshop Lanterns Lit!";
        this.stageHeading.textContent = `${stage.title} Cleared!`;
        this.stageSummary.textContent = stage.clearMessage;
        this.nextStageBtn.textContent = "Next Workshop";
      }
    }
  };

  // src/scenes/WorkshopScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var WORLD_WIDTH = 1280;
  var WORLD_HEIGHT = 720;
  var RUNE_SLAB_POS = { x: 640, y: 360 };
  var WORD_PAIRS = {
    kit_kite: {
      id: "kit_kite",
      textureKey: "pair_kit_kite",
      shortWord: "kit",
      longWord: "kite",
      letters: ["k", "i", "t"],
      shortSound: "/\u012D/",
      longSound: "/\u012B/",
      shortLabel: "Tool Kit",
      longLabel: "Paper Kite"
    },
    cap_cape: {
      id: "cap_cape",
      textureKey: "pair_cap_cape",
      shortWord: "cap",
      longWord: "cape",
      letters: ["c", "a", "p"],
      shortSound: "/\u0103/",
      longSound: "/\u0101/",
      shortLabel: "Cloth Cap",
      longLabel: "Cloak Cape"
    },
    tap_tape: {
      id: "tap_tape",
      textureKey: "pair_tap_tape",
      shortWord: "tap",
      longWord: "tape",
      letters: ["t", "a", "p"],
      shortSound: "/\u0103/",
      longSound: "/\u0101/",
      shortLabel: "Brass Tap",
      longLabel: "Seal Tape"
    },
    tub_tube: {
      id: "tub_tube",
      textureKey: "pair_tub_tube",
      shortWord: "tub",
      longWord: "tube",
      letters: ["t", "u", "b"],
      shortSound: "/\u016D/",
      longSound: "/\u016B/",
      shortLabel: "Wash Tub",
      longLabel: "Light Tube"
    },
    cub_cube: {
      id: "cub_cube",
      textureKey: "pair_cub_cube",
      shortWord: "cub",
      longWord: "cube",
      letters: ["c", "u", "b"],
      shortSound: "/\u016D/",
      longSound: "/\u016B/",
      shortLabel: "Bear Cub",
      longLabel: "Rune Cube"
    },
    pin_pine: {
      id: "pin_pine",
      textureKey: "pair_pin_pine",
      shortWord: "pin",
      longWord: "pine",
      letters: ["p", "i", "n"],
      shortSound: "/\u012D/",
      longSound: "/\u012B/",
      shortLabel: "Brass Pin",
      longLabel: "Pine Tree"
    },
    can_cane: {
      id: "can_cane",
      textureKey: "pair_can_cane",
      shortWord: "can",
      longWord: "cane",
      letters: ["c", "a", "n"],
      shortSound: "/\u0103/",
      longSound: "/\u0101/",
      shortLabel: "Oil Can",
      longLabel: "Hooked Cane"
    }
  };
  var STAGES = [
    {
      index: 0,
      title: "Stage 1: The Breezy Attic",
      goalText: 'Snap the glowing "e" crystal onto both rails to transform short vowels into long vowels!',
      maxActiveCrystals: 2,
      introClue: 'Chirp! Short "i" in "kit" says /\u012D/. Snap the "e" crystal on to make "kite" with long /\u012B/!',
      clearMessage: 'Bravo! Silent "e" beamed its magic to the middle vowels and lit the Attic lanterns!',
      rails: [
        {
          id: "s1_kit",
          pairId: "kit_kite",
          railX: 290,
          railY: 235,
          obstacleX: 290,
          obstacleY: 495,
          startsWithE: false,
          requiresE: true,
          obstacleTitle: "Wind Chasm",
          obstacleNeedHint: "Needs a flying Kite",
          clueUnsolved: 'Short "i" in "kit" says /\u012D/. Add silent "e" so "i" says its name, /\u012B/, to spawn a KITE!',
          clueSolved: 'Whoosh! "kit" + "e" = "kite" \u2014 the kite carried the lantern line across the chasm!'
        },
        {
          id: "s1_cap",
          pairId: "cap_cape",
          railX: 990,
          railY: 235,
          obstacleX: 990,
          obstacleY: 495,
          startsWithE: false,
          requiresE: true,
          obstacleTitle: "Shadow Draft",
          obstacleNeedHint: "Needs a warm Cape",
          clueUnsolved: 'Short "a" in "cap" says /\u0103/. Slide silent "e" on to make long /\u0101/ and spawn a CAPE!',
          clueSolved: 'Cozy! "cap" + "e" = "cape" \u2014 the enchanted cape shields the lantern flame!'
        }
      ]
    },
    {
      index: 1,
      title: "Stage 2: The Leaky Conduit",
      goalText: 'Add silent "e" where you need a long vowel, and REMOVE "e" to revert to a short vowel!',
      maxActiveCrystals: 2,
      introClue: 'Chirp! Sometimes we need to PULL silent "e" off to get a short vowel back!',
      clearMessage: 'Splendid! You mastered both adding silent "e" ("tape") and removing it ("tub")!',
      rails: [
        {
          id: "s2_tap",
          pairId: "tap_tape",
          railX: 290,
          railY: 235,
          obstacleX: 290,
          obstacleY: 495,
          startsWithE: false,
          requiresE: true,
          obstacleTitle: "Cracked Pipe",
          obstacleNeedHint: "Needs sealing Tape",
          clueUnsolved: 'Short "a" in "tap" says /\u0103/. Snap "e" onto "tap" to make long /\u0101/ \u2014 TAPE seals the pipe!',
          clueSolved: 'Sealed tight! "tap" + "e" = "tape" patched the hissing steam pipe!'
        },
        {
          id: "s2_tub",
          pairId: "tub_tube",
          railX: 990,
          railY: 235,
          obstacleX: 990,
          obstacleY: 495,
          startsWithE: true,
          requiresE: false,
          obstacleTitle: "Dripping Basin",
          obstacleNeedHint: "Needs a wide Tub",
          clueUnsolved: '"tube" has long /\u016B/ \u2014 too narrow! Pull the "e" crystal OFF to revert to short /\u016D/ TUB!',
          clueSolved: 'Splash! Removing "e" reverted "tube" back to "tub" to catch the lantern oil!'
        }
      ]
    },
    {
      index: 2,
      title: "Stage 3: The Rune Vault",
      goalText: "Tune all three word circuits around the Rune Slab using both short and long vowels!",
      maxActiveCrystals: 3,
      introClue: "Chirp! Three circuits to tune! Listen closely for short /\u0103/, /\u012D/, /\u016D/ vs. long /\u0101/, /\u012B/, /\u016B/!",
      clearMessage: "Marvelous! All three vault circuits are humming in harmony!",
      rails: [
        {
          id: "s3_cub",
          pairId: "cub_cube",
          railX: 265,
          railY: 215,
          obstacleX: 265,
          obstacleY: 485,
          startsWithE: false,
          requiresE: true,
          obstacleTitle: "Square Pedestal",
          obstacleNeedHint: "Needs a heavy Cube",
          clueUnsolved: '"cub" has short /\u016D/. Snap silent "e" on to make long /\u016B/ \u2014 a heavy CUBE unlocks the pedestal!',
          clueSolved: 'Clunk! "cub" + "e" = "cube" pressed down the glowing square rune lock!'
        },
        {
          id: "s3_pin",
          pairId: "pin_pine",
          railX: 640,
          railY: 165,
          obstacleX: 640,
          obstacleY: 565,
          startsWithE: true,
          requiresE: false,
          obstacleTitle: "Clockwork Gear",
          obstacleNeedHint: "Needs a small Pin",
          clueUnsolved: `A "pine" tree won't fit a gear! Pull silent "e" OFF to make short /\u012D/ \u2014 a brass PIN!`,
          clueSolved: 'Click! Removing "e" turned "pine" into "pin" and locked the brass gear!'
        },
        {
          id: "s3_can",
          pairId: "can_cane",
          railX: 1015,
          railY: 215,
          obstacleX: 1015,
          obstacleY: 485,
          startsWithE: false,
          requiresE: true,
          obstacleTitle: "High Chain Hook",
          obstacleNeedHint: "Needs a hooked Cane",
          clueUnsolved: 'Short "a" in "can" says /\u0103/. Add silent "e" to make long /\u0101/ \u2014 a hooked CANE reaches the chain!',
          clueSolved: 'Clang! "can" + "e" = "cane" pulled the chandelier lever right down!'
        }
      ]
    },
    {
      index: 3,
      title: "Stage 4: The Master Lantern",
      goalText: 'Only 2 "e" crystals can power the room at once! Remove "e" from the wrong rail to power the others.',
      maxActiveCrystals: 2,
      introClue: 'Chirp! The Rune Slab only powers 2 "e" crystals! Pull "e" off "kite" first so you have a crystal to spare!',
      clearMessage: "Master Lantern-Maker! You unlocked every silent-e and short-vowel circuit in the workshop!",
      rails: [
        {
          id: "s4_kit",
          pairId: "kit_kite",
          railX: 265,
          railY: 215,
          obstacleX: 265,
          obstacleY: 485,
          startsWithE: true,
          requiresE: false,
          obstacleTitle: "Broken Lantern Box",
          obstacleNeedHint: "Needs a Tool Kit",
          clueUnsolved: 'The lantern box needs a short-vowel tool KIT! Pull silent "e" OFF "kite" to free up a crystal!',
          clueSolved: 'Fixed! Pulling "e" off "kite" spawned the short /\u012D/ tool KIT and freed a crystal!'
        },
        {
          id: "s4_tub",
          pairId: "tub_tube",
          railX: 640,
          railY: 165,
          obstacleX: 640,
          obstacleY: 565,
          startsWithE: false,
          requiresE: true,
          obstacleTitle: "Light Conduit",
          obstacleNeedHint: "Needs a glass Tube",
          clueUnsolved: 'Short "u" in "tub" says /\u016D/. Snap silent "e" on to make long /\u016B/ \u2014 a glass TUBE carries light!',
          clueSolved: 'Radiant! "tub" + "e" = "tube" channeled the golden lantern beam!'
        },
        {
          id: "s4_pin",
          pairId: "pin_pine",
          railX: 1015,
          railY: 215,
          obstacleX: 1015,
          obstacleY: 485,
          startsWithE: false,
          requiresE: true,
          obstacleTitle: "Resin Hearth",
          obstacleNeedHint: "Needs a Pine tree",
          clueUnsolved: 'Short "i" in "pin" says /\u012D/. Snap silent "e" on to make long /\u012B/ \u2014 a fragrant PINE sparks the hearth!',
          clueSolved: 'Warm glow! "pin" + "e" = "pine" lit the Master Lantern hearth!'
        }
      ]
    }
  ];

  // src/scenes/WorkshopScene.ts
  var ANIM_KEYS = [
    "apprentice_idle",
    "apprentice_walk",
    "apprentice_slide",
    "apprentice_shock",
    "bird_hover",
    "bird_chirp"
  ];
  var PLAYER_SPEED = 235;
  var PLAYER_BODY_W = 34;
  var PLAYER_BODY_H = 26;
  var PLAYER_ON_SCREEN_H = 96;
  var WorkshopScene = class extends import_phaser.default.Scene {
    audio;
    ui;
    onReadyCb;
    screen = "title";
    stageIndex = 0;
    score = 0;
    elapsed = 0;
    floorTile;
    stageGroup;
    rails = [];
    dustMotes = [];
    conduitPulses = [];
    runeSlab;
    runeSlabGlow;
    runeLetterHighlights = {};
    runeWaveGraphics;
    runeWaveRadius = 0;
    runeWaveAlpha = 0;
    player;
    playerShadow;
    playerLanternGlow;
    playerState = "idle";
    actionLockTimer = 0;
    shockTimer = 0;
    shockCooldown = 0;
    walkTarget = null;
    bird;
    birdGlow;
    birdState = "hover";
    birdChirpTimer = 0;
    birdTarget = { x: 560, y: 310 };
    animMeta = {};
    cursors;
    keys;
    gamepadInteractLatch = false;
    gamepadClueLatch = false;
    stageClearScheduled = false;
    sceneReady = false;
    resizeHandler;
    constructor() {
      super("WorkshopScene");
    }
    configure(audio, ui, onReady) {
      this.audio = audio;
      this.ui = ui;
      this.onReadyCb = onReady;
    }
    preload() {
      this.load.image("workshop_floor", "assets/backgrounds/workshop_floor.png");
      this.load.image("rune_slab", "assets/sprites/rune_slab.png");
      this.load.image("e_crystal", "assets/sprites/e_crystal.png");
      this.load.image("workbench", "assets/sprites/workbench.png");
      for (const pair of Object.values(WORD_PAIRS)) {
        this.load.spritesheet(
          pair.textureKey,
          `assets/sprites/${pair.textureKey}_2x1.png`,
          { frameWidth: 512, frameHeight: 512 }
        );
      }
      for (const animKey of ANIM_KEYS) {
        this.load.pack(`${animKey}_pack`, `assets/${animKey}/pack.json`);
      }
    }
    create() {
      this.screen = "title";
      this.stageIndex = 0;
      this.score = 0;
      this.elapsed = 0;
      this.rails = [];
      this.dustMotes = [];
      this.conduitPulses = [];
      this.actionLockTimer = 0;
      this.shockTimer = 0;
      this.shockCooldown = 0;
      this.walkTarget = null;
      this.stageClearScheduled = false;
      this.createProceduralGlowTextures();
      this.parseAnimMetadata();
      this.floorTile = this.add.tileSprite(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH * 2.5, WORLD_HEIGHT * 2.5, "workshop_floor").setDepth(0).setTint(13161194);
      const roomBorder = this.add.graphics().setDepth(1);
      roomBorder.lineStyle(5, 10187832, 0.7);
      roomBorder.strokeRoundedRect(36, 52, WORLD_WIDTH - 72, WORLD_HEIGHT - 104, 24);
      roomBorder.lineStyle(2, 15909477, 0.35);
      roomBorder.strokeRoundedRect(46, 62, WORLD_WIDTH - 92, WORLD_HEIGHT - 124, 20);
      const benches = [
        { x: 112, y: 118, flip: false },
        { x: WORLD_WIDTH - 112, y: 118, flip: true },
        { x: 112, y: WORLD_HEIGHT - 112, flip: false },
        { x: WORLD_WIDTH - 112, y: WORLD_HEIGHT - 112, flip: true }
      ];
      for (const b of benches) {
        const bench = this.add.image(b.x, b.y, "workbench").setScale(0.42).setFlipX(b.flip).setDepth(4);
        this.add.image(b.x + (b.flip ? -6 : 6), b.y - 18, "glow_amber").setScale(0.9).setAlpha(0.45).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(5);
        bench.setInteractive({ useHandCursor: false });
      }
      this.buildCentralRuneSlab();
      this.stageGroup = this.add.group();
      this.buildPlayer();
      this.buildBrassBird();
      this.createDustMotes();
      this.setupInputs();
      this.loadStage(0, false);
      this.updateCameraLayout();
      this.resizeHandler = () => this.updateCameraLayout();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.sceneReady = true;
      this.ui.showTitle();
      this.ui.setReady();
      this.onReadyCb?.();
    }
    createProceduralGlowTextures() {
      if (!this.textures.exists("glow_amber")) {
        const c = this.textures.createCanvas("glow_amber", 128, 128);
        if (c) {
          const ctx = c.getContext();
          const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
          grad.addColorStop(0, "rgba(255, 224, 130, 1)");
          grad.addColorStop(0.35, "rgba(255, 174, 58, 0.55)");
          grad.addColorStop(0.7, "rgba(220, 118, 25, 0.18)");
          grad.addColorStop(1, "rgba(220, 118, 25, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 128, 128);
          c.refresh();
        }
      }
      if (!this.textures.exists("glow_spark")) {
        const c = this.textures.createCanvas("glow_spark", 32, 32);
        if (c) {
          const ctx = c.getContext();
          const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
          grad.addColorStop(0, "rgba(255, 252, 220, 1)");
          grad.addColorStop(0.45, "rgba(255, 200, 90, 0.7)");
          grad.addColorStop(1, "rgba(255, 160, 40, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 32, 32);
          c.refresh();
        }
      }
      if (!this.textures.exists("glow_cyan")) {
        const c = this.textures.createCanvas("glow_cyan", 48, 48);
        if (c) {
          const ctx = c.getContext();
          const grad = ctx.createRadialGradient(24, 24, 2, 24, 24, 24);
          grad.addColorStop(0, "rgba(210, 245, 255, 1)");
          grad.addColorStop(0.4, "rgba(115, 205, 255, 0.65)");
          grad.addColorStop(1, "rgba(80, 160, 255, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 48, 48);
          c.refresh();
        }
      }
    }
    parseAnimMetadata() {
      for (const animKey of ANIM_KEYS) {
        const data = this.cache.json.get(`${animKey}__anims`);
        this.animMeta[animKey] = {
          origin: data?.origin ?? [0.5, 0.92],
          cycleSeconds: data?.cycleSeconds,
          strideHeights: data?.strideHeights,
          durationSeconds: data?.durationSeconds
        };
      }
    }
    buildCentralRuneSlab() {
      const { x, y } = RUNE_SLAB_POS;
      this.runeSlabGlow = this.add.image(x, y, "glow_amber").setScale(2.5).setAlpha(0.32).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(6);
      this.runeWaveGraphics = this.add.graphics().setDepth(7);
      this.runeSlab = this.add.image(x, y, "rune_slab").setScale(0.34).setDepth(10);
      const slabZone = this.add.zone(x, y, 140, 130).setInteractive({ useHandCursor: true }).setDepth(12);
      slabZone.on("pointerdown", (pointer) => {
        if (this.screen !== "playing") return;
        pointer.event?.stopPropagation?.();
        this.hammerRuneSlab();
      });
      const vowels = ["a", "e", "i", "o", "u"];
      vowels.forEach((v, idx) => {
        const offsetX = (idx - 2) * 20;
        const txt = this.add.text(x + offsetX, y - 14, v.toUpperCase(), {
          fontFamily: "Spectral, serif",
          fontSize: "20px",
          color: "#fff6c4",
          stroke: "#3b2106",
          strokeThickness: 5
        }).setOrigin(0.5).setDepth(13).setAlpha(0);
        this.runeLetterHighlights[v] = txt;
      });
      this.add.text(x, y - 78, "VOWEL RUNE SLAB", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#e5c686",
        stroke: "#121526",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(11).setAlpha(0.88);
    }
    buildPlayer() {
      const startX = RUNE_SLAB_POS.x;
      const startY = RUNE_SLAB_POS.y + 130;
      this.playerShadow = this.add.ellipse(startX, startY + 2, 46, 18, 592662, 0.55).setDepth(18);
      this.playerLanternGlow = this.add.image(startX - 18, startY - 34, "glow_amber").setScale(1.15).setAlpha(0.52).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(19);
      this.player = this.physics.add.sprite(startX, startY, "apprentice_idle__f000").setDepth(25);
      this.player.setCollideWorldBounds(true);
      this.physics.world.setBounds(58, 72, WORLD_WIDTH - 116, WORLD_HEIGHT - 134);
      this.playPlayerAnim("apprentice_idle");
      this.player.on("animationupdate", () => this.syncPlayerBodyOffset());
      this.player.on("animationcomplete", (anim) => {
        if (anim.key === "apprentice_slide" || anim.key === "apprentice_shock") {
          this.actionLockTimer = 0;
          this.playPlayerAnim("apprentice_idle");
        }
      });
    }
    playPlayerAnim(animKey) {
      const meta = this.animMeta[animKey] ?? { origin: [0.5, 0.92] };
      this.player.setOrigin(meta.origin[0], meta.origin[1]);
      this.player.setScale(1);
      if (this.player.anims.currentAnim?.key !== animKey || !this.player.anims.isPlaying) {
        this.player.play(animKey, true);
      }
      this.player.anims.timeScale = 1;
      this.syncPlayerBodyOffset();
    }
    syncPlayerBodyOffset() {
      const body = this.player.body;
      if (!body) return;
      const animKey = this.player.anims.currentAnim?.key ?? "apprentice_idle";
      const meta = this.animMeta[animKey] ?? { origin: [0.5, 0.92] };
      const fw = this.player.frame.width || 128;
      const fh = this.player.frame.height || 128;
      body.setSize(PLAYER_BODY_W, PLAYER_BODY_H, false);
      body.setOffset((fw - PLAYER_BODY_W) / 2, meta.origin[1] * fh - PLAYER_BODY_H);
    }
    buildBrassBird() {
      this.birdGlow = this.add.image(this.birdTarget.x, this.birdTarget.y, "glow_amber").setScale(0.65).setAlpha(0.4).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(39);
      this.bird = this.add.sprite(this.birdTarget.x, this.birdTarget.y, "bird_hover__f000").setDepth(40).setInteractive({ useHandCursor: true });
      this.playBirdAnim("bird_hover");
      this.bird.on("pointerdown", (pointer) => {
        if (this.screen !== "playing") return;
        pointer.event?.stopPropagation?.();
        this.chirpClue();
      });
      this.bird.on("animationcomplete", (anim) => {
        if (anim.key === "bird_chirp") {
          this.birdState = "hover";
          this.playBirdAnim("bird_hover");
        }
      });
    }
    playBirdAnim(animKey) {
      const meta = this.animMeta[animKey] ?? { origin: [0.5, 0.85] };
      this.bird.setOrigin(meta.origin[0], meta.origin[1]);
      this.bird.setScale(1);
      this.bird.play(animKey, true);
    }
    createDustMotes() {
      for (let i = 0; i < 28; i++) {
        const x = import_phaser.default.Math.Between(60, WORLD_WIDTH - 60);
        const y = import_phaser.default.Math.Between(70, WORLD_HEIGHT - 70);
        const mote = this.add.image(x, y, "glow_spark").setScale(import_phaser.default.Math.FloatBetween(0.22, 0.52)).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(35);
        this.dustMotes.push({
          sprite: mote,
          vx: import_phaser.default.Math.FloatBetween(-10, 10),
          vy: import_phaser.default.Math.FloatBetween(-16, -5),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2),
          baseAlpha: import_phaser.default.Math.FloatBetween(0.25, 0.65)
        });
      }
    }
    setupInputs() {
      const kb = this.input.keyboard;
      if (kb) {
        this.cursors = kb.createCursorKeys();
        this.keys = {
          w: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          a: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          s: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          d: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          e: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E),
          space: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          enter: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER),
          h: kb.addKey(import_phaser.default.Input.Keyboard.KeyCodes.H)
        };
        kb.on("keydown-SPACE", () => this.handleInteractKey());
        kb.on("keydown-E", () => this.handleInteractKey());
        kb.on("keydown-ENTER", () => this.handleInteractKey());
        kb.on("keydown-H", () => {
          if (this.screen === "playing") this.chirpClue();
        });
      }
      this.input.on("pointerdown", (pointer, currentlyOver) => {
        if (this.screen !== "playing") return;
        this.audio.unlockAndStartBgm();
        if (currentlyOver.length > 0) return;
        const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        const tx = import_phaser.default.Math.Clamp(worldPt.x, 84, WORLD_WIDTH - 84);
        const ty = import_phaser.default.Math.Clamp(worldPt.y, 96, WORLD_HEIGHT - 84);
        this.walkTarget = { x: tx, y: ty };
      });
    }
    updateCameraLayout() {
      const w = this.scale.width || window.innerWidth;
      const h = this.scale.height || window.innerHeight;
      const cam = this.cameras.main;
      if (!cam) return;
      const zoom = Math.min(w / WORLD_WIDTH, h / WORLD_HEIGHT);
      cam.setZoom(Math.max(0.35, zoom));
      cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
    }
    // ===== PUBLIC CONTROL METHODS (UI & window.game) =====
    startGame() {
      if (!this.sceneReady) return;
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.score = 0;
      this.stageIndex = 0;
      this.screen = "playing";
      this.ui.showPlaying();
      this.loadStage(0, true);
    }
    nextStage() {
      if (!this.sceneReady) return;
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      if (this.stageIndex + 1 >= STAGES.length) {
        this.score = 0;
        this.stageIndex = 0;
      } else {
        this.stageIndex += 1;
      }
      this.screen = "playing";
      this.ui.showPlaying();
      this.loadStage(this.stageIndex, true);
    }
    toggleRailByIndex(index) {
      const rail = this.rails[index];
      if (!rail) return false;
      return this.toggleRail(rail, true);
    }
    chirpClue() {
      this.audio.unlockAndStartBgm();
      const stage = STAGES[this.stageIndex];
      const unsolved = this.rails.find((r) => !r.solved);
      const clueText = unsolved ? unsolved.config.clueUnsolved : stage.clearMessage;
      this.ui.setClue(clueText);
      this.audio.playChirp();
      this.birdState = "chirp";
      this.birdChirpTimer = 0.55;
      this.playBirdAnim("bird_chirp");
      if (unsolved) {
        this.birdTarget = {
          x: unsolved.config.railX + 95,
          y: unsolved.config.railY - 58
        };
        this.spawnSparkBurst(unsolved.config.railX, unsolved.config.railY, 16766323, 8);
      }
    }
    // ===== STAGE LOADING & RAIL CONSTRUCTION =====
    clearStageObjects() {
      this.stageGroup.clear(true, true);
      this.rails = [];
      for (const p of this.conduitPulses) {
        p.sprite.destroy();
      }
      this.conduitPulses = [];
      this.stageClearScheduled = false;
    }
    loadStage(index, announceClue) {
      this.clearStageObjects();
      this.stageIndex = index;
      const stage = STAGES[index];
      this.player.setPosition(RUNE_SLAB_POS.x, RUNE_SLAB_POS.y + 128);
      this.player.setVelocity(0, 0);
      this.walkTarget = null;
      this.actionLockTimer = 0;
      this.shockTimer = 0;
      this.playPlayerAnim("apprentice_idle");
      for (let i = 0; i < stage.rails.length; i++) {
        const entity = this.buildRailEntity(stage.rails[i], i);
        this.rails.push(entity);
        this.refreshRailVisuals(entity, false);
      }
      this.syncHud();
      if (announceClue) {
        this.ui.setClue(stage.introClue);
        this.audio.playChirp();
        this.birdState = "chirp";
        this.birdChirpTimer = 0.55;
        this.playBirdAnim("bird_chirp");
      }
    }
    buildRailEntity(cfg, index) {
      const pair = WORD_PAIRS[cfg.pairId];
      const hasE = cfg.startsWithE;
      const solved = hasE === cfg.requiresE;
      const conduitGraphics = this.add.graphics().setDepth(3);
      this.stageGroup.add(conduitGraphics);
      const slabToRailPath = [
        new import_phaser.default.Math.Vector2(RUNE_SLAB_POS.x, RUNE_SLAB_POS.y),
        new import_phaser.default.Math.Vector2(cfg.railX, RUNE_SLAB_POS.y),
        new import_phaser.default.Math.Vector2(cfg.railX, cfg.railY)
      ];
      const conduitPath = [
        new import_phaser.default.Math.Vector2(cfg.railX, cfg.railY + 34),
        new import_phaser.default.Math.Vector2(cfg.obstacleX, cfg.obstacleY - 46)
      ];
      const container = this.add.container(cfg.railX, cfg.railY).setDepth(14);
      this.stageGroup.add(container);
      const plate = this.add.graphics();
      plate.fillStyle(1580082, 0.94);
      plate.fillRoundedRect(-126, -38, 252, 76, 16);
      plate.lineStyle(3, 13145667, 0.95);
      plate.strokeRoundedRect(-126, -38, 252, 76, 16);
      plate.fillStyle(856096, 1);
      plate.fillRoundedRect(28, -10, 88, 20, 8);
      plate.lineStyle(1.5, 9399349, 0.7);
      plate.strokeRoundedRect(28, -10, 88, 20, 8);
      plate.lineStyle(2, 16763491, 0.65);
      plate.strokeRoundedRect(27, -23, 42, 46, 8);
      container.add(plate);
      const flareBar = this.add.rectangle(0, 0, 236, 62, 16762967, 0).setBlendMode(import_phaser.default.BlendModes.ADD);
      container.add(flareBar);
      const tileXs = [-88, -42, 4];
      const letterBoxes = [];
      const letterTexts = [];
      let vowelTileBg;
      let vowelText;
      pair.letters.forEach((ch, idx) => {
        const tx = tileXs[idx];
        const box = this.add.graphics();
        container.add(box);
        letterBoxes.push(box);
        const txt = this.add.text(tx, 0, ch, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "30px",
          color: "#f5ecd7",
          stroke: "#121526",
          strokeThickness: 4
        }).setOrigin(0.5);
        container.add(txt);
        letterTexts.push(txt);
        if (idx === 1) {
          vowelTileBg = box;
          vowelText = txt;
        }
      });
      const phoneticArc = this.add.graphics();
      container.add(phoneticArc);
      const soundPillBg = this.add.graphics();
      container.add(soundPillBg);
      const soundPillText = this.add.text(-42, -55, hasE ? pair.longSound : pair.shortSound, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#ffe8a8",
        stroke: "#121526",
        strokeThickness: 3
      }).setOrigin(0.5);
      container.add(soundPillText);
      const socketX = 48;
      const parkedX = 96;
      const crystalGroup = this.add.container(hasE ? socketX : parkedX, 0);
      const crystalGlow = this.add.image(0, 0, "glow_amber").setScale(0.75).setAlpha(hasE ? 0.8 : 0.25).setBlendMode(import_phaser.default.BlendModes.ADD);
      const crystalSprite = this.add.image(0, 0, "e_crystal").setScale(0.22);
      const crystalLetter = this.add.text(0, -1, "e", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "28px",
        color: "#fff9e6",
        stroke: "#4a2605",
        strokeThickness: 6
      }).setOrigin(0.5);
      crystalGroup.add([crystalGlow, crystalSprite, crystalLetter]);
      container.add(crystalGroup);
      const interactZone = this.add.zone(cfg.railX, cfg.railY, 260, 90).setInteractive({ useHandCursor: true }).setDepth(16);
      this.stageGroup.add(interactZone);
      const obstacleContainer = this.add.container(cfg.obstacleX, cfg.obstacleY).setDepth(12);
      this.stageGroup.add(obstacleContainer);
      const obstacleRing = this.add.graphics();
      obstacleContainer.add(obstacleRing);
      const obstacleGlow = this.add.image(0, -4, "glow_amber").setScale(1.3).setAlpha(solved ? 0.65 : 0.2).setBlendMode(import_phaser.default.BlendModes.ADD);
      obstacleContainer.add(obstacleGlow);
      const spawnedItem = this.add.sprite(0, -8, pair.textureKey, hasE ? 1 : 0).setScale(0.22);
      obstacleContainer.add(spawnedItem);
      const obstacleTitleText = this.add.text(0, 56, cfg.obstacleTitle, {
        fontFamily: "Spectral, serif",
        fontSize: "18px",
        color: "#ffe29c",
        stroke: "#101322",
        strokeThickness: 4
      }).setOrigin(0.5);
      obstacleContainer.add(obstacleTitleText);
      const obstacleStatusText = this.add.text(0, 77, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#dbe4ff",
        stroke: "#101322",
        strokeThickness: 4
      }).setOrigin(0.5);
      obstacleContainer.add(obstacleStatusText);
      const entity = {
        config: cfg,
        index,
        hasE,
        solved,
        container,
        letterBoxes,
        letterTexts,
        vowelTileBg,
        vowelText,
        phoneticArc,
        soundPillBg,
        soundPillText,
        flareBar,
        crystalGroup,
        crystalGlow,
        crystalSprite,
        crystalLetter,
        socketX,
        parkedX,
        obstacleContainer,
        obstacleRing,
        obstacleGlow,
        spawnedItem,
        obstacleTitleText,
        obstacleStatusText,
        conduitGraphics,
        conduitPath,
        slabToRailPath,
        interactZone
      };
      let dragStartX = 0;
      let isPointerDown = false;
      interactZone.on("pointerdown", (pointer) => {
        if (this.screen !== "playing") return;
        this.audio.unlockAndStartBgm();
        pointer.event?.stopPropagation?.();
        isPointerDown = true;
        dragStartX = pointer.x;
      });
      interactZone.on("pointerup", (pointer) => {
        if (!isPointerDown || this.screen !== "playing") return;
        isPointerDown = false;
        const dx = pointer.x - dragStartX;
        let desired = null;
        if (dx < -22) desired = true;
        else if (dx > 22) desired = false;
        this.approachAndToggleRail(entity, desired);
      });
      interactZone.on("pointerout", () => {
        isPointerDown = false;
      });
      return entity;
    }
    approachAndToggleRail(entity, desiredState) {
      const dist = import_phaser.default.Math.Distance.Between(
        this.player.x,
        this.player.y,
        entity.config.railX,
        entity.config.railY + 64
      );
      const doToggle = () => {
        if (desiredState !== null && entity.hasE === desiredState) {
          return;
        }
        this.toggleRail(entity, false);
      };
      if (dist <= 155) {
        doToggle();
      } else {
        this.walkTarget = {
          x: entity.config.railX,
          y: import_phaser.default.Math.Clamp(entity.config.railY + 72, 100, WORLD_HEIGHT - 96),
          onArrive: doToggle
        };
      }
    }
    toggleRail(entity, instant) {
      const stage = STAGES[this.stageIndex];
      const nextHasE = !entity.hasE;
      if (nextHasE) {
        const activeCount = this.rails.filter((r) => r.hasE).length;
        if (activeCount >= stage.maxActiveCrystals) {
          this.audio.playShock();
          this.triggerGentleShock(true);
          this.ui.setClue(
            `Chirp! Only ${stage.maxActiveCrystals} "e" crystals can power the room! Pull "e" off another rail first!`
          );
          return false;
        }
      }
      entity.hasE = nextHasE;
      entity.solved = entity.hasE === entity.config.requiresE;
      if (!instant) {
        this.actionLockTimer = 0.42;
        this.playerState = "slide";
        this.playPlayerAnim("apprentice_slide");
        this.time.delayedCall(150, () => {
          if (this.screen === "playing") {
            this.triggerGentleShock(false);
          }
        });
      }
      if (entity.hasE) {
        this.audio.playSnap();
        this.audio.playBeam();
        this.triggerWarmFlare(entity);
      } else {
        this.audio.playRemove();
        this.spawnSparkBurst(entity.config.railX + 60, entity.config.railY, 9226495, 10);
      }
      const pair = WORD_PAIRS[entity.config.pairId];
      this.pulseCentralRune(pair.letters[1], entity.hasE);
      this.spawnConduitPulse(entity.conduitPath, entity.hasE ? 16763740 : 8307455, () => {
        if (entity.solved) {
          this.audio.playSolved();
          this.score += 100;
          this.spawnSparkBurst(entity.config.obstacleX, entity.config.obstacleY - 8, 16769658, 18);
          this.ui.setClue(entity.config.clueSolved);
          this.birdState = "chirp";
          this.birdChirpTimer = 0.55;
          this.playBirdAnim("bird_chirp");
          this.birdTarget = {
            x: entity.config.obstacleX + 70,
            y: entity.config.obstacleY - 58
          };
          this.checkStageClear();
        } else {
          this.ui.setClue(entity.config.clueUnsolved);
        }
        this.syncHud();
      });
      this.refreshRailVisuals(entity, !instant);
      this.syncHud();
      if (instant) {
        if (entity.solved) {
          this.score += 100;
        }
        this.checkStageClear();
        this.syncHud();
      }
      return true;
    }
    refreshRailVisuals(entity, animate) {
      const pair = WORD_PAIRS[entity.config.pairId];
      const tileXs = [-88, -42, 4];
      entity.letterBoxes.forEach((box, idx) => {
        const tx = tileXs[idx];
        box.clear();
        const isVowel = idx === 1;
        if (isVowel && entity.hasE) {
          box.fillStyle(4861710, 1);
          box.fillRoundedRect(tx - 20, -24, 40, 48, 8);
          box.lineStyle(2.5, 16765538, 1);
          box.strokeRoundedRect(tx - 20, -24, 40, 48, 8);
        } else if (isVowel) {
          box.fillStyle(1846090, 1);
          box.fillRoundedRect(tx - 20, -24, 40, 48, 8);
          box.lineStyle(2, 8437759, 0.9);
          box.strokeRoundedRect(tx - 20, -24, 40, 48, 8);
        } else {
          box.fillStyle(2304066, 1);
          box.fillRoundedRect(tx - 20, -24, 40, 48, 8);
          box.lineStyle(1.5, 7306920, 0.7);
          box.strokeRoundedRect(tx - 20, -24, 40, 48, 8);
        }
      });
      entity.vowelText.setColor(entity.hasE ? "#ffe285" : "#a9d6ff");
      entity.phoneticArc.clear();
      if (entity.hasE) {
        const curve = new import_phaser.default.Curves.QuadraticBezier(
          new import_phaser.default.Math.Vector2(48, -24),
          new import_phaser.default.Math.Vector2(3, -64),
          new import_phaser.default.Math.Vector2(-42, -26)
        );
        entity.phoneticArc.lineStyle(5, 16755243, 0.32);
        curve.draw(entity.phoneticArc, 24);
        entity.phoneticArc.lineStyle(2.5, 16770191, 0.98);
        curve.draw(entity.phoneticArc, 24);
        entity.phoneticArc.fillStyle(16770191, 1);
        entity.phoneticArc.fillTriangle(-42, -23, -34, -33, -48, -33);
      }
      const soundLabel = entity.hasE ? `${pair.longWord}  ${pair.longSound}` : `${pair.shortWord}  ${pair.shortSound}`;
      entity.soundPillText.setText(soundLabel);
      entity.soundPillText.setColor(entity.hasE ? "#ffe699" : "#c2e0ff");
      entity.soundPillBg.clear();
      const pillW = Math.max(82, entity.soundPillText.width + 18);
      entity.soundPillBg.fillStyle(entity.hasE ? 3875849 : 1581885, 0.92);
      entity.soundPillBg.fillRoundedRect(-42 - pillW / 2, -67, pillW, 24, 12);
      entity.soundPillBg.lineStyle(1.5, entity.hasE ? 16763740 : 7779573, 0.85);
      entity.soundPillBg.strokeRoundedRect(-42 - pillW / 2, -67, pillW, 24, 12);
      const targetCrystalX = entity.hasE ? entity.socketX : entity.parkedX;
      if (animate) {
        this.tweens.add({
          targets: entity.crystalGroup,
          x: targetCrystalX,
          duration: 200,
          ease: "Back.easeOut"
        });
      } else {
        entity.crystalGroup.x = targetCrystalX;
      }
      entity.crystalGlow.setAlpha(entity.hasE ? 0.85 : 0.22);
      entity.crystalSprite.setAlpha(entity.hasE ? 1 : 0.78);
      entity.spawnedItem.setFrame(entity.hasE ? 1 : 0);
      if (animate) {
        entity.spawnedItem.setScale(0.12);
        this.tweens.add({
          targets: entity.spawnedItem,
          scaleX: 0.22,
          scaleY: 0.22,
          duration: 240,
          ease: "Back.easeOut"
        });
      }
      entity.obstacleRing.clear();
      if (entity.solved) {
        entity.obstacleRing.fillStyle(2044712, 0.88);
        entity.obstacleRing.fillCircle(0, -6, 52);
        entity.obstacleRing.lineStyle(4, 8254116, 0.95);
        entity.obstacleRing.strokeCircle(0, -6, 52);
        entity.obstacleRing.lineStyle(2, 16770191, 0.75);
        entity.obstacleRing.strokeCircle(0, -6, 44);
        entity.obstacleGlow.setAlpha(0.75);
        entity.obstacleStatusText.setText(
          `\u2713 ${entity.hasE ? pair.longLabel : pair.shortLabel} Ready!`
        );
        entity.obstacleStatusText.setColor("#9bf7b8");
      } else {
        entity.obstacleRing.fillStyle(1711670, 0.9);
        entity.obstacleRing.fillCircle(0, -6, 52);
        entity.obstacleRing.lineStyle(3, 13145667, 0.8);
        entity.obstacleRing.strokeCircle(0, -6, 52);
        entity.obstacleGlow.setAlpha(0.2);
        entity.obstacleStatusText.setText(entity.config.obstacleNeedHint);
        entity.obstacleStatusText.setColor("#ffd48a");
      }
      this.drawConduit(entity);
    }
    drawConduit(entity) {
      const g = entity.conduitGraphics;
      g.clear();
      g.lineStyle(8, 2498844, 0.85);
      g.beginPath();
      g.moveTo(entity.slabToRailPath[0].x, entity.slabToRailPath[0].y);
      for (let i = 1; i < entity.slabToRailPath.length; i++) {
        g.lineTo(entity.slabToRailPath[i].x, entity.slabToRailPath[i].y);
      }
      g.strokePath();
      const slabPipeColor = entity.solved ? 16764771 : entity.hasE ? 14260280 : 5661836;
      g.lineStyle(3, slabPipeColor, entity.solved ? 0.95 : 0.65);
      g.beginPath();
      g.moveTo(entity.slabToRailPath[0].x, entity.slabToRailPath[0].y);
      for (let i = 1; i < entity.slabToRailPath.length; i++) {
        g.lineTo(entity.slabToRailPath[i].x, entity.slabToRailPath[i].y);
      }
      g.strokePath();
      g.lineStyle(10, 2235672, 0.9);
      g.beginPath();
      g.moveTo(entity.conduitPath[0].x, entity.conduitPath[0].y);
      g.lineTo(entity.conduitPath[1].x, entity.conduitPath[1].y);
      g.strokePath();
      const obsPipeColor = entity.solved ? 8254116 : entity.hasE ? 16760653 : 6452387;
      g.lineStyle(4, obsPipeColor, entity.solved ? 0.95 : 0.72);
      g.beginPath();
      g.moveTo(entity.conduitPath[0].x, entity.conduitPath[0].y);
      g.lineTo(entity.conduitPath[1].x, entity.conduitPath[1].y);
      g.strokePath();
    }
    // ===== WARM FLARE VFX, RUNE SLAB & GENTLE SHOCK =====
    triggerWarmFlare(entity) {
      entity.flareBar.setAlpha(0.85);
      this.tweens.add({
        targets: entity.flareBar,
        alpha: 0,
        duration: 420,
        ease: "Cubic.easeOut"
      });
      for (let i = 0; i < 6; i++) {
        const startX = entity.config.railX + 48 - i * 16;
        const startY = entity.config.railY + import_phaser.default.Math.Between(-12, 12);
        this.time.delayedCall(i * 35, () => {
          this.spawnSparkBurst(startX, startY, 16766315, 4);
        });
      }
    }
    pulseCentralRune(vowel, isLong) {
      this.runeWaveRadius = 24;
      this.runeWaveAlpha = 0.85;
      this.tweens.add({
        targets: this.runeSlabGlow,
        scaleX: 3.1,
        scaleY: 3.1,
        alpha: 0.7,
        duration: 180,
        yoyo: true,
        ease: "Sine.easeOut"
      });
      const txt = this.runeLetterHighlights[vowel];
      if (txt) {
        txt.setColor(isLong ? "#fff6c4" : "#9ed4ff");
        txt.setAlpha(0);
        this.tweens.add({
          targets: txt,
          alpha: 1,
          scaleX: 1.55,
          scaleY: 1.55,
          duration: 240,
          yoyo: true,
          ease: "Back.easeOut"
        });
      }
    }
    hammerRuneSlab() {
      this.audio.playRuneHammer();
      this.runeWaveRadius = 18;
      this.runeWaveAlpha = 0.95;
      this.spawnSparkBurst(RUNE_SLAB_POS.x, RUNE_SLAB_POS.y - 10, 16766576, 14);
      this.chirpClue();
    }
    triggerGentleShock(playSfx) {
      if (this.shockCooldown > 0) return;
      this.shockTimer = 0.26;
      this.shockCooldown = 0.65;
      if (playSfx) {
        this.audio.playShock();
      } else {
        this.audio.playShock();
      }
      if (this.playerState !== "shock") {
        this.playerState = "shock";
        this.actionLockTimer = 0.3;
        this.playPlayerAnim("apprentice_shock");
      }
      this.spawnSparkBurst(this.player.x, this.player.y - 34, 10086143, 8);
      this.spawnSparkBurst(this.player.x, this.player.y - 34, 16766320, 6);
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(15);
      }
    }
    spawnSparkBurst(x, y, tint, count) {
      for (let i = 0; i < count; i++) {
        const sp = this.add.image(x, y, tint === 10086143 ? "glow_cyan" : "glow_spark").setScale(import_phaser.default.Math.FloatBetween(0.35, 0.85)).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(45);
        const angle = import_phaser.default.Math.FloatBetween(0, Math.PI * 2);
        const dist = import_phaser.default.Math.FloatBetween(22, 68);
        this.tweens.add({
          targets: sp,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          alpha: 0,
          scaleX: 0.08,
          scaleY: 0.08,
          duration: import_phaser.default.Math.Between(300, 560),
          ease: "Cubic.easeOut",
          onComplete: () => sp.destroy()
        });
      }
    }
    spawnConduitPulse(points, tint, onArrive) {
      const sprite = this.add.image(points[0].x, points[0].y, tint === 8307455 ? "glow_cyan" : "glow_amber").setScale(0.52).setBlendMode(import_phaser.default.BlendModes.ADD).setDepth(22);
      this.conduitPulses.push({
        sprite,
        points,
        t: 0,
        speed: 2.8,
        onArrive
      });
    }
    handleInteractKey() {
      if (this.screen === "title") {
        this.startGame();
        return;
      }
      if (this.screen === "stageclear" || this.screen === "gameover") {
        this.nextStage();
        return;
      }
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      let bestRail = null;
      let bestDist = 175;
      for (const r of this.rails) {
        const d = import_phaser.default.Math.Distance.Between(
          this.player.x,
          this.player.y,
          r.config.railX,
          r.config.railY + 20
        );
        if (d < bestDist) {
          bestDist = d;
          bestRail = r;
        }
      }
      if (bestRail) {
        this.toggleRail(bestRail, false);
        return;
      }
      const slabDist = import_phaser.default.Math.Distance.Between(
        this.player.x,
        this.player.y,
        RUNE_SLAB_POS.x,
        RUNE_SLAB_POS.y
      );
      if (slabDist < 145) {
        this.hammerRuneSlab();
        return;
      }
      this.chirpClue();
    }
    checkStageClear() {
      if (this.stageClearScheduled || this.screen !== "playing") return;
      if (this.rails.length > 0 && this.rails.every((r) => r.solved)) {
        this.stageClearScheduled = true;
        const stage = STAGES[this.stageIndex];
        const isFinal = this.stageIndex + 1 >= STAGES.length;
        this.score += 200;
        this.time.delayedCall(650, () => {
          if (this.screen !== "playing") return;
          this.audio.playStageClear();
          this.screen = isFinal ? "gameover" : "stageclear";
          this.ui.showStageClear(stage, isFinal, this.score);
        });
      }
    }
    syncHud() {
      const stage = STAGES[this.stageIndex];
      const solvedCount = this.rails.filter((r) => r.solved).length;
      const activeCrystals = this.rails.filter((r) => r.hasE).length;
      this.ui.updateStageHud(stage, solvedCount, activeCrystals);
    }
    // ===== MAIN UPDATE LOOP =====
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      for (const m of this.dustMotes) {
        m.sprite.x += m.vx * dt;
        m.sprite.y += m.vy * dt;
        if (m.sprite.y < 54) {
          m.sprite.y = WORLD_HEIGHT - 64;
          m.sprite.x = import_phaser.default.Math.Between(60, WORLD_WIDTH - 60);
        }
        if (m.sprite.x < 48) m.sprite.x = WORLD_WIDTH - 52;
        if (m.sprite.x > WORLD_WIDTH - 48) m.sprite.x = 52;
        m.sprite.setAlpha(m.baseAlpha * (0.65 + 0.35 * Math.sin(this.elapsed * 2.2 + m.phase)));
      }
      this.runeWaveGraphics.clear();
      if (this.runeWaveAlpha > 0.01) {
        this.runeWaveRadius += 210 * dt;
        this.runeWaveAlpha = Math.max(0, this.runeWaveAlpha - 1.45 * dt);
        this.runeWaveGraphics.lineStyle(4, 16766315, this.runeWaveAlpha);
        this.runeWaveGraphics.strokeCircle(RUNE_SLAB_POS.x, RUNE_SLAB_POS.y, this.runeWaveRadius);
      }
      for (let i = this.conduitPulses.length - 1; i >= 0; i--) {
        const p = this.conduitPulses[i];
        p.t += p.speed * dt;
        if (p.t >= 1) {
          p.sprite.destroy();
          this.conduitPulses.splice(i, 1);
          p.onArrive?.();
        } else {
          const start = p.points[0];
          const end = p.points[p.points.length - 1];
          p.sprite.x = import_phaser.default.Math.Linear(start.x, end.x, p.t);
          p.sprite.y = import_phaser.default.Math.Linear(start.y, end.y, p.t);
        }
      }
      for (const r of this.rails) {
        r.spawnedItem.y = -8 + Math.sin(this.elapsed * 2.6 + r.index * 1.4) * 3.5;
      }
      this.updatePlayer(dt);
      this.updateBird(dt);
    }
    updatePlayer(dt) {
      if (this.shockTimer > 0) this.shockTimer = Math.max(0, this.shockTimer - dt);
      if (this.shockCooldown > 0) this.shockCooldown = Math.max(0, this.shockCooldown - dt);
      if (this.actionLockTimer > 0) this.actionLockTimer = Math.max(0, this.actionLockTimer - dt);
      let vx = 0;
      let vy = 0;
      if (this.screen === "playing") {
        if (this.cursors?.left.isDown || this.keys?.a.isDown) vx -= 1;
        if (this.cursors?.right.isDown || this.keys?.d.isDown) vx += 1;
        if (this.cursors?.up.isDown || this.keys?.w.isDown) vy -= 1;
        if (this.cursors?.down.isDown || this.keys?.s.isDown) vy += 1;
        const pads = typeof navigator !== "undefined" && navigator.getGamepads ? navigator.getGamepads() : [];
        const pad = pads?.[0];
        if (pad) {
          const ax = Math.abs(pad.axes[0] ?? 0) > 0.2 ? pad.axes[0] : 0;
          const ay = Math.abs(pad.axes[1] ?? 0) > 0.2 ? pad.axes[1] : 0;
          vx += ax;
          vy += ay;
          const aPressed = Boolean(pad.buttons[0]?.pressed);
          if (aPressed && !this.gamepadInteractLatch) {
            this.handleInteractKey();
          }
          this.gamepadInteractLatch = aPressed;
          const yPressed = Boolean(pad.buttons[3]?.pressed);
          if (yPressed && !this.gamepadClueLatch) {
            this.chirpClue();
          }
          this.gamepadClueLatch = yPressed;
        }
        if (vx !== 0 || vy !== 0) {
          this.walkTarget = null;
          const len = Math.hypot(vx, vy);
          vx = vx / len * PLAYER_SPEED;
          vy = vy / len * PLAYER_SPEED;
        } else if (this.walkTarget) {
          const dx = this.walkTarget.x - this.player.x;
          const dy = this.walkTarget.y - this.player.y;
          const dist = Math.hypot(dx, dy);
          if (dist <= 10) {
            const cb = this.walkTarget.onArrive;
            this.walkTarget = null;
            cb?.();
          } else {
            vx = dx / dist * PLAYER_SPEED;
            vy = dy / dist * PLAYER_SPEED;
          }
        }
      }
      if (this.shockTimer > 0) {
        vx *= 0.12;
        vy *= 0.12;
      }
      this.player.setVelocity(vx, vy);
      const dxSlab = this.player.x - RUNE_SLAB_POS.x;
      const dySlab = this.player.y - RUNE_SLAB_POS.y;
      const slabDist = Math.hypot(dxSlab, dySlab);
      const minSlabDist = 88;
      if (slabDist > 1e-3 && slabDist < minSlabDist) {
        this.player.x = RUNE_SLAB_POS.x + dxSlab / slabDist * minSlabDist;
        this.player.y = RUNE_SLAB_POS.y + dySlab / slabDist * minSlabDist;
      }
      this.playerShadow.setPosition(this.player.x, this.player.y + 2);
      const lanternOffsetX = this.player.flipX ? 20 : -20;
      this.playerLanternGlow.setPosition(this.player.x + lanternOffsetX, this.player.y - 34);
      this.playerLanternGlow.setAlpha(0.46 + 0.1 * Math.sin(this.elapsed * 5.2));
      if (this.actionLockTimer <= 0) {
        const speed = Math.hypot(vx, vy);
        if (speed > 12) {
          if (vx < -8) this.player.setFlipX(true);
          else if (vx > 8) this.player.setFlipX(false);
          if (this.playerState !== "walk") {
            this.playerState = "walk";
            this.playPlayerAnim("apprentice_walk");
          }
          const meta = this.animMeta["apprentice_walk"];
          const cycle = meta?.cycleSeconds ?? 0.8;
          const stride = meta?.strideHeights ?? 0.9;
          const rate = import_phaser.default.Math.Clamp(
            speed * cycle / (stride * PLAYER_ON_SCREEN_H),
            0.6,
            2
          );
          this.player.anims.timeScale = rate;
        } else if (this.playerState !== "idle") {
          this.playerState = "idle";
          this.playPlayerAnim("apprentice_idle");
        }
      }
    }
    updateBird(dt) {
      if (this.birdChirpTimer > 0) {
        this.birdChirpTimer = Math.max(0, this.birdChirpTimer - dt);
      } else {
        this.birdTarget.x = this.player.x + (this.player.flipX ? -56 : 56);
        this.birdTarget.y = this.player.y - 52;
      }
      const dx = this.birdTarget.x - this.bird.x;
      const dy = this.birdTarget.y - this.bird.y;
      this.bird.x += dx * Math.min(1, 3.8 * dt);
      this.bird.y += dy * Math.min(1, 3.8 * dt) + Math.sin(this.elapsed * 4.2) * 0.25;
      if (dx < -4) this.bird.setFlipX(true);
      else if (dx > 4) this.bird.setFlipX(false);
      this.birdGlow.setPosition(this.bird.x, this.bird.y - 10);
    }
    // ===== DETERMINISTIC STATE SNAPSHOT =====
    getStateSnapshot() {
      const stage = STAGES[this.stageIndex] ?? STAGES[0];
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        stageIndex: this.stageIndex,
        stageTitle: stage.title,
        solvedCount: this.rails.filter((r) => r.solved).length,
        totalCount: this.rails.length,
        activeCrystals: this.rails.filter((r) => r.hasE).length,
        maxActiveCrystals: stage.maxActiveCrystals,
        player: {
          x: Math.round(this.player?.x ?? RUNE_SLAB_POS.x),
          y: Math.round(this.player?.y ?? RUNE_SLAB_POS.y),
          shocked: this.shockTimer > 0
        },
        rails: this.rails.map((r) => {
          const pair = WORD_PAIRS[r.config.pairId];
          return {
            id: r.config.id,
            word: r.hasE ? pair.longWord : pair.shortWord,
            hasE: r.hasE,
            requiresE: r.config.requiresE,
            solved: r.solved
          };
        })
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
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const audio = new WorkshopAudio();
    void audio.init();
    const scene = new WorkshopScene();
    const ui = new WorkshopUI({
      onStart: () => scene.startGame(),
      onNextStage: () => scene.nextStage(),
      onClue: () => scene.chirpClue(),
      onToggleMute: () => audio.toggleMute()
    });
    ui.setMuted(audio.isMuted());
    scene.configure(audio, ui);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#131626",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      physics: {
        default: "arcade",
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false
        }
      },
      scene: [scene],
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      }
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const handle = {
      get state() {
        return scene.getStateSnapshot();
      },
      sim(seconds) {
        const step = 1 / 60;
        let remaining = Math.max(0, seconds);
        while (remaining > 0) {
          const dt = Math.min(step, remaining);
          scene.stepSimulation(dt);
          remaining -= dt;
        }
      },
      pause() {
        game.scene.pause("WorkshopScene");
      },
      resume() {
        game.scene.resume("WorkshopScene");
      },
      startGame() {
        scene.startGame();
      },
      nextStage() {
        scene.nextStage();
      },
      toggleRail(index) {
        return scene.toggleRailByIndex(index);
      },
      chirpClue() {
        scene.chirpClue();
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVQ3OUdtbC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3VpLnRzIiwgIi4uL3NyYy9zY2VuZXMvV29ya3Nob3BTY2VuZS50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFdvcmtzaG9wQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFdvcmtzaG9wVUkgfSBmcm9tICcuL3VpJztcbmltcG9ydCB7IFdvcmtzaG9wU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Xb3Jrc2hvcFNjZW5lJztcbmltcG9ydCB0eXBlIHsgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyBhbnkpPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGxiYWNrIHNhZmVseSBpZiBmb250IEFQSSBmYWlsc1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IFdvcmtzaG9wQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5pbml0KCk7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgV29ya3Nob3BTY2VuZSgpO1xuXG4gIGNvbnN0IHVpID0gbmV3IFdvcmtzaG9wVUkoe1xuICAgIG9uU3RhcnQ6ICgpID0+IHNjZW5lLnN0YXJ0R2FtZSgpLFxuICAgIG9uTmV4dFN0YWdlOiAoKSA9PiBzY2VuZS5uZXh0U3RhZ2UoKSxcbiAgICBvbkNsdWU6ICgpID0+IHNjZW5lLmNoaXJwQ2x1ZSgpLFxuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYXVkaW8udG9nZ2xlTXV0ZSgpLFxuICB9KTtcbiAgdWkuc2V0TXV0ZWQoYXVkaW8uaXNNdXRlZCgpKTtcblxuICBzY2VuZS5jb25maWd1cmUoYXVkaW8sIHVpKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzEzMTYyNicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgcGh5c2ljczoge1xuICAgICAgZGVmYXVsdDogJ2FyY2FkZScsXG4gICAgICBhcmNhZGU6IHtcbiAgICAgICAgZ3Jhdml0eTogeyB4OiAwLCB5OiAwIH0sXG4gICAgICAgIGRlYnVnOiBmYWxzZSxcbiAgICAgIH0sXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQsXG4gICAgfSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICAgIHdoaWxlIChyZW1haW5pbmcgPiAwKSB7XG4gICAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcCwgcmVtYWluaW5nKTtcbiAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucGF1c2UoJ1dvcmtzaG9wU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdXb3Jrc2hvcFNjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBzY2VuZS5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIG5leHRTdGFnZSgpIHtcbiAgICAgIHNjZW5lLm5leHRTdGFnZSgpO1xuICAgIH0sXG4gICAgdG9nZ2xlUmFpbChpbmRleDogbnVtYmVyKSB7XG4gICAgICByZXR1cm4gc2NlbmUudG9nZ2xlUmFpbEJ5SW5kZXgoaW5kZXgpO1xuICAgIH0sXG4gICAgY2hpcnBDbHVlKCkge1xuICAgICAgc2NlbmUuY2hpcnBDbHVlKCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBXb3Jrc2hvcEF1ZGlvIHtcbiAgcHJpdmF0ZSByZWFkb25seSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzgsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3NpbGVudF9lX2xhbnRlcm5fbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV93b3Jrc2hvcC5tcDMnLFxuICAgICAgY3J5c3RhbF9zbmFwOiAnYXNzZXRzL2F1ZGlvL2NyeXN0YWxfc25hcC53YXYnLFxuICAgICAgY3J5c3RhbF9yZW1vdmU6ICdhc3NldHMvYXVkaW8vY3J5c3RhbF9yZW1vdmUud2F2JyxcbiAgICAgIGJlYW1fcmlwcGxlOiAnYXNzZXRzL2F1ZGlvL2JlYW1fcmlwcGxlLndhdicsXG4gICAgICBiaXJkX2NoaXJwOiAnYXNzZXRzL2F1ZGlvL2JpcmRfY2hpcnAud2F2JyxcbiAgICAgIGdlbnRsZV9zaG9jazogJ2Fzc2V0cy9hdWRpby9nZW50bGVfc2hvY2sud2F2JyxcbiAgICAgIHB1enpsZV9zb2x2ZWQ6ICdhc3NldHMvYXVkaW8vcHV6emxlX3NvbHZlZC53YXYnLFxuICAgICAgc3RhZ2VfY2xlYXI6ICdhc3NldHMvYXVkaW8vc3RhZ2VfY2xlYXIud2F2JyxcbiAgICAgIHJ1bmVfaGFtbWVyOiAnYXNzZXRzL2F1ZGlvL3J1bmVfaGFtbWVyLndhdicsXG4gICAgICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheVNuYXAoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnY3J5c3RhbF9zbmFwJywgeyB2b2x1bWU6IDAuODUsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHBsYXlSZW1vdmUoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnY3J5c3RhbF9yZW1vdmUnLCB7IHZvbHVtZTogMC44LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwbGF5QmVhbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdiZWFtX3JpcHBsZScsIHsgdm9sdW1lOiAwLjc1LCBqaXR0ZXI6IDAuMDMgfSk7XG4gIH1cblxuICBwbGF5Q2hpcnAoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnYmlyZF9jaGlycCcsIHsgdm9sdW1lOiAwLjcsIGppdHRlcjogMC4wNiwgbWluR2FwTXM6IDE4MCB9KTtcbiAgfVxuXG4gIHBsYXlTaG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdnZW50bGVfc2hvY2snLCB7IHZvbHVtZTogMC42NSwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcGxheVNvbHZlZCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdwdXp6bGVfc29sdmVkJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gIH1cblxuICBwbGF5U3RhZ2VDbGVhcigpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdzdGFnZV9jbGVhcicsIHsgdm9sdW1lOiAwLjkgfSk7XG4gIH1cblxuICBwbGF5UnVuZUhhbW1lcigpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdydW5lX2hhbW1lcicsIHsgdm9sdW1lOiAwLjc1LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgndWlfY2xpY2snLCB7IHZvbHVtZTogMC41NSB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBTdGFnZUNvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVpQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25OZXh0U3RhZ2U6ICgpID0+IHZvaWQ7XG4gIG9uQ2x1ZTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgV29ya3Nob3BVSSB7XG4gIHByaXZhdGUgcmVhZG9ubHkgaHVkVG9wOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRCb3R0b206IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHN0YWdlVGl0bGVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgcHJvZ3Jlc3NQaWxsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGdvYWxUZXh0RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGNsdWVUZXh0RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGNvbnRyb2xzSGludEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBtdXRlTGFiZWxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSB0aXRsZUNvbnRyb2xzTm90ZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3RhcnRCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHN0YWdlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3RhZ2VFeWVicm93OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBzdGFnZUhlYWRpbmc6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHN0YWdlU3VtbWFyeTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgbmV4dFN0YWdlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWR5ID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBVaUNhbGxiYWNrcykge1xuICAgIHRoaXMuaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gICAgdGhpcy5odWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgICB0aGlzLnN0YWdlVGl0bGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RhZ2UtdGl0bGUnKSE7XG4gICAgdGhpcy5wcm9ncmVzc1BpbGxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcHJvZ3Jlc3MtcGlsbCcpITtcbiAgICB0aGlzLmdvYWxUZXh0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWdvYWwtdGV4dCcpITtcbiAgICB0aGlzLmNsdWVUZXh0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmlyZC1jbHVlLXRleHQnKSE7XG4gICAgdGhpcy5jb250cm9sc0hpbnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9scy1oaW50JykhO1xuICAgIHRoaXMubXV0ZUxhYmVsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1sYWJlbCcpITtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMudGl0bGVDb250cm9sc05vdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbHMtbm90ZScpITtcbiAgICB0aGlzLnN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuc3RhZ2VPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWdlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5zdGFnZUV5ZWJyb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhZ2UtZXllYnJvdycpITtcbiAgICB0aGlzLnN0YWdlSGVhZGluZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFnZS1oZWFkaW5nJykhO1xuICAgIHRoaXMuc3RhZ2VTdW1tYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YWdlLXN1bW1hcnknKSE7XG4gICAgdGhpcy5uZXh0U3RhZ2VCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtc3RhZ2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuc3RhcnRCdG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgIHRoaXMuc3RhcnRCdG4udGV4dENvbnRlbnQgPSAnTGlnaHRpbmcgTGFudGVybnMuLi4nO1xuXG4gICAgY29uc3QgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBpZiAoaXNUb3VjaCkge1xuICAgICAgdGhpcy5jb250cm9sc0hpbnRFbC50ZXh0Q29udGVudCA9XG4gICAgICAgICdUYXAgYSBXb3JkIFJhaWwgdG8gc2xpZGUgXCJlXCIgXHUyMDIyIERyYWcgY3J5c3RhbCBpbi9vdXQgXHUyMDIyIFRhcCBSdW5lIFNsYWIgZm9yIGNsdWVzJztcbiAgICAgIHRoaXMudGl0bGVDb250cm9sc05vdGUudGV4dENvbnRlbnQgPSAnVGFwIHJhaWxzIG9yIGRyYWcgdGhlIGdsb3dpbmcgXCJlXCIgY3J5c3RhbCBkaXJlY3RseSEnO1xuICAgIH1cblxuICAgIGNvbnN0IHRyaWdnZXJTdGFydCA9ICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5yZWFkeSkgcmV0dXJuO1xuICAgICAgY2FsbGJhY2tzLm9uU3RhcnQoKTtcbiAgICB9O1xuXG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdHJpZ2dlclN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSB7XG4gICAgICAgIHRyaWdnZXJTdGFydCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5uZXh0U3RhZ2VCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGNhbGxiYWNrcy5vbk5leHRTdGFnZSgpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgY2x1ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2x1ZScpITtcbiAgICBjbHVlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBjYWxsYmFja3Mub25DbHVlKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBjbHVlQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JpcmQtY2x1ZS1iYW5uZXInKSE7XG4gICAgY2x1ZUJhbm5lci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgY2FsbGJhY2tzLm9uQ2x1ZSgpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgbXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcbiAgICBtdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IGNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZWQobXV0ZWQpO1xuICAgIH0pO1xuICB9XG5cbiAgc2V0UmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5yZWFkeSA9IHRydWU7XG4gICAgdGhpcy5zdGFydEJ0bi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RhcnRCdG4udGV4dENvbnRlbnQgPSAnRW50ZXIgV29ya3Nob3AnO1xuICB9XG5cbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVMYWJlbEVsLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgfVxuXG4gIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5zdGFnZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gIH1cblxuICBzaG93UGxheWluZygpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5zdGFnZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICB0aGlzLmh1ZEJvdHRvbS5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gIH1cblxuICB1cGRhdGVTdGFnZUh1ZChcbiAgICBzdGFnZTogU3RhZ2VDb25maWcsXG4gICAgc29sdmVkQ291bnQ6IG51bWJlcixcbiAgICBhY3RpdmVDcnlzdGFsczogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIHRoaXMuc3RhZ2VUaXRsZUVsLnRleHRDb250ZW50ID0gc3RhZ2UudGl0bGU7XG4gICAgY29uc3QgdG90YWwgPSBzdGFnZS5yYWlscy5sZW5ndGg7XG4gICAgY29uc3QgY3J5c3RhbE5vdGUgPVxuICAgICAgc3RhZ2UubWF4QWN0aXZlQ3J5c3RhbHMgPCB0b3RhbFxuICAgICAgICA/IGAgXHUyMDIyIENyeXN0YWxzOiAke2FjdGl2ZUNyeXN0YWxzfS8ke3N0YWdlLm1heEFjdGl2ZUNyeXN0YWxzfWBcbiAgICAgICAgOiAnJztcbiAgICB0aGlzLnByb2dyZXNzUGlsbEVsLnRleHRDb250ZW50ID0gYCR7c29sdmVkQ291bnR9IC8gJHt0b3RhbH0gU29sdmVkJHtjcnlzdGFsTm90ZX1gO1xuICAgIHRoaXMuZ29hbFRleHRFbC50ZXh0Q29udGVudCA9IHN0YWdlLmdvYWxUZXh0O1xuICB9XG5cbiAgc2V0Q2x1ZSh0ZXh0OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmNsdWVUZXh0RWwudGV4dENvbnRlbnQgPSB0ZXh0O1xuICB9XG5cbiAgc2hvd1N0YWdlQ2xlYXIoc3RhZ2U6IFN0YWdlQ29uZmlnLCBpc0ZpbmFsU3RhZ2U6IGJvb2xlYW4sIHNjb3JlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YWdlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgaWYgKGlzRmluYWxTdGFnZSkge1xuICAgICAgdGhpcy5zdGFnZUV5ZWJyb3cudGV4dENvbnRlbnQgPSAnQWxsIFdvcmtzaG9wcyBJbGx1bWluYXRlZCEnO1xuICAgICAgdGhpcy5zdGFnZUhlYWRpbmcudGV4dENvbnRlbnQgPSAnTWFzdGVyIExhbnRlcm4tTWFrZXIhJztcbiAgICAgIHRoaXMuc3RhZ2VTdW1tYXJ5LnRleHRDb250ZW50ID0gYCR7c3RhZ2UuY2xlYXJNZXNzYWdlfSBGaW5hbCBTY29yZTogJHtzY29yZX0gcHRzLmA7XG4gICAgICB0aGlzLm5leHRTdGFnZUJ0bi50ZXh0Q29udGVudCA9ICdQbGF5IEFnYWluJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGFnZUV5ZWJyb3cudGV4dENvbnRlbnQgPSAnV29ya3Nob3AgTGFudGVybnMgTGl0ISc7XG4gICAgICB0aGlzLnN0YWdlSGVhZGluZy50ZXh0Q29udGVudCA9IGAke3N0YWdlLnRpdGxlfSBDbGVhcmVkIWA7XG4gICAgICB0aGlzLnN0YWdlU3VtbWFyeS50ZXh0Q29udGVudCA9IHN0YWdlLmNsZWFyTWVzc2FnZTtcbiAgICAgIHRoaXMubmV4dFN0YWdlQnRuLnRleHRDb250ZW50ID0gJ05leHQgV29ya3Nob3AnO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFJVTkVfU0xBQl9QT1MsIFNUQUdFUywgV09SRF9QQUlSUywgV09STERfSEVJR0hULCBXT1JMRF9XSURUSCB9IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQgdHlwZSB7IFdvcmtzaG9wQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IFdvcmtzaG9wVUkgfSBmcm9tICcuLi91aSc7XG5pbXBvcnQgdHlwZSB7XG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBSYWlsQ29uZmlnLFxuICBTdGFnZUNvbmZpZyxcbiAgVm93ZWxMZXR0ZXIsXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEFuaW1NZXRhIHtcbiAgb3JpZ2luOiBbbnVtYmVyLCBudW1iZXJdO1xuICBjeWNsZVNlY29uZHM/OiBudW1iZXI7XG4gIHN0cmlkZUhlaWdodHM/OiBudW1iZXI7XG4gIGR1cmF0aW9uU2Vjb25kcz86IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIGJhc2VBbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQ29uZHVpdFB1bHNlIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHBvaW50czogUGhhc2VyLk1hdGguVmVjdG9yMltdO1xuICB0OiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIG9uQXJyaXZlPzogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFJhaWxFbnRpdHkge1xuICBjb25maWc6IFJhaWxDb25maWc7XG4gIGluZGV4OiBudW1iZXI7XG4gIGhhc0U6IGJvb2xlYW47XG4gIHNvbHZlZDogYm9vbGVhbjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBsZXR0ZXJCb3hlczogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzW107XG4gIGxldHRlclRleHRzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdO1xuICB2b3dlbFRpbGVCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB2b3dlbFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwaG9uZXRpY0FyYzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBzb3VuZFBpbGxCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBzb3VuZFBpbGxUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgZmxhcmVCYXI6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIGNyeXN0YWxHcm91cDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgY3J5c3RhbEdsb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgY3J5c3RhbFNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBjcnlzdGFsTGV0dGVyOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc29ja2V0WDogbnVtYmVyO1xuICBwYXJrZWRYOiBudW1iZXI7XG4gIC8vIE9ic3RhY2xlIHdvcmtzdGF0aW9uXG4gIG9ic3RhY2xlQ29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBvYnN0YWNsZVJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgb2JzdGFjbGVHbG93OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHNwYXduZWRJdGVtOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBvYnN0YWNsZVRpdGxlVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIG9ic3RhY2xlU3RhdHVzVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIC8vIENvbmR1aXQgcGF0aCBmcm9tIFJ1bmUgU2xhYiAtPiBSYWlsIC0+IE9ic3RhY2xlXG4gIGNvbmR1aXRHcmFwaGljczogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBjb25kdWl0UGF0aDogUGhhc2VyLk1hdGguVmVjdG9yMltdO1xuICBzbGFiVG9SYWlsUGF0aDogUGhhc2VyLk1hdGguVmVjdG9yMltdO1xuICBpbnRlcmFjdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xufVxuXG5jb25zdCBBTklNX0tFWVMgPSBbXG4gICdhcHByZW50aWNlX2lkbGUnLFxuICAnYXBwcmVudGljZV93YWxrJyxcbiAgJ2FwcHJlbnRpY2Vfc2xpZGUnLFxuICAnYXBwcmVudGljZV9zaG9jaycsXG4gICdiaXJkX2hvdmVyJyxcbiAgJ2JpcmRfY2hpcnAnLFxuXSBhcyBjb25zdDtcblxuY29uc3QgUExBWUVSX1NQRUVEID0gMjM1O1xuY29uc3QgUExBWUVSX0JPRFlfVyA9IDM0O1xuY29uc3QgUExBWUVSX0JPRFlfSCA9IDI2O1xuY29uc3QgUExBWUVSX09OX1NDUkVFTl9IID0gOTY7XG5cbmV4cG9ydCBjbGFzcyBXb3Jrc2hvcFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBhdWRpbyE6IFdvcmtzaG9wQXVkaW87XG4gIHByaXZhdGUgdWkhOiBXb3Jrc2hvcFVJO1xuICBwcml2YXRlIG9uUmVhZHlDYj86ICgpID0+IHZvaWQ7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHN0YWdlSW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcblxuICBwcml2YXRlIGZsb29yVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHN0YWdlR3JvdXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JvdXA7XG4gIHByaXZhdGUgcmFpbHM6IFJhaWxFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIGR1c3RNb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIGNvbmR1aXRQdWxzZXM6IENvbmR1aXRQdWxzZVtdID0gW107XG5cbiAgcHJpdmF0ZSBydW5lU2xhYiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBydW5lU2xhYkdsb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcnVuZUxldHRlckhpZ2hsaWdodHM6IFBhcnRpYWw8UmVjb3JkPFZvd2VsTGV0dGVyLCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dD4+ID0ge307XG4gIHByaXZhdGUgcnVuZVdhdmVHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBydW5lV2F2ZVJhZGl1cyA9IDA7XG4gIHByaXZhdGUgcnVuZVdhdmVBbHBoYSA9IDA7XG5cbiAgcHJpdmF0ZSBwbGF5ZXIhOiBQaGFzZXIuUGh5c2ljcy5BcmNhZGUuU3ByaXRlO1xuICBwcml2YXRlIHBsYXllclNoYWRvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICBwcml2YXRlIHBsYXllckxhbnRlcm5HbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBsYXllclN0YXRlOiAnaWRsZScgfCAnd2FsaycgfCAnc2xpZGUnIHwgJ3Nob2NrJyA9ICdpZGxlJztcbiAgcHJpdmF0ZSBhY3Rpb25Mb2NrVGltZXIgPSAwO1xuICBwcml2YXRlIHNob2NrVGltZXIgPSAwO1xuICBwcml2YXRlIHNob2NrQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHdhbGtUYXJnZXQ6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IG9uQXJyaXZlPzogKCkgPT4gdm9pZCB9IHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBiaXJkITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBiaXJkR2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiaXJkU3RhdGU6ICdob3ZlcicgfCAnY2hpcnAnID0gJ2hvdmVyJztcbiAgcHJpdmF0ZSBiaXJkQ2hpcnBUaW1lciA9IDA7XG4gIHByaXZhdGUgYmlyZFRhcmdldCA9IHsgeDogNTYwLCB5OiAzMTAgfTtcblxuICBwcml2YXRlIGFuaW1NZXRhOiBSZWNvcmQ8c3RyaW5nLCBBbmltTWV0YT4gPSB7fTtcbiAgcHJpdmF0ZSBjdXJzb3JzITogUGhhc2VyLlR5cGVzLklucHV0LktleWJvYXJkLkN1cnNvcktleXM7XG4gIHByaXZhdGUga2V5cyE6IHtcbiAgICB3OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgczogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGU6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgc3BhY2U6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZW50ZXI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgaDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgfTtcbiAgcHJpdmF0ZSBnYW1lcGFkSW50ZXJhY3RMYXRjaCA9IGZhbHNlO1xuICBwcml2YXRlIGdhbWVwYWRDbHVlTGF0Y2ggPSBmYWxzZTtcblxuICBwcml2YXRlIHN0YWdlQ2xlYXJTY2hlZHVsZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzY2VuZVJlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ1dvcmtzaG9wU2NlbmUnKTtcbiAgfVxuXG4gIGNvbmZpZ3VyZShhdWRpbzogV29ya3Nob3BBdWRpbywgdWk6IFdvcmtzaG9wVUksIG9uUmVhZHk/OiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMudWkgPSB1aTtcbiAgICB0aGlzLm9uUmVhZHlDYiA9IG9uUmVhZHk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd29ya3Nob3BfZmxvb3InLCAnYXNzZXRzL2JhY2tncm91bmRzL3dvcmtzaG9wX2Zsb29yLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncnVuZV9zbGFiJywgJ2Fzc2V0cy9zcHJpdGVzL3J1bmVfc2xhYi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2VfY3J5c3RhbCcsICdhc3NldHMvc3ByaXRlcy9lX2NyeXN0YWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3b3JrYmVuY2gnLCAnYXNzZXRzL3Nwcml0ZXMvd29ya2JlbmNoLnBuZycpO1xuXG4gICAgZm9yIChjb25zdCBwYWlyIG9mIE9iamVjdC52YWx1ZXMoV09SRF9QQUlSUykpIHtcbiAgICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldChcbiAgICAgICAgcGFpci50ZXh0dXJlS2V5LFxuICAgICAgICBgYXNzZXRzL3Nwcml0ZXMvJHtwYWlyLnRleHR1cmVLZXl9XzJ4MS5wbmdgLFxuICAgICAgICB7IGZyYW1lV2lkdGg6IDUxMiwgZnJhbWVIZWlnaHQ6IDUxMiB9XG4gICAgICApO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgYW5pbUtleSBvZiBBTklNX0tFWVMpIHtcbiAgICAgIHRoaXMubG9hZC5wYWNrKGAke2FuaW1LZXl9X3BhY2tgLCBgYXNzZXRzLyR7YW5pbUtleX0vcGFjay5qc29uYCk7XG4gICAgfVxuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnN0YWdlSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5yYWlscyA9IFtdO1xuICAgIHRoaXMuZHVzdE1vdGVzID0gW107XG4gICAgdGhpcy5jb25kdWl0UHVsc2VzID0gW107XG4gICAgdGhpcy5hY3Rpb25Mb2NrVGltZXIgPSAwO1xuICAgIHRoaXMuc2hvY2tUaW1lciA9IDA7XG4gICAgdGhpcy5zaG9ja0Nvb2xkb3duID0gMDtcbiAgICB0aGlzLndhbGtUYXJnZXQgPSBudWxsO1xuICAgIHRoaXMuc3RhZ2VDbGVhclNjaGVkdWxlZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5jcmVhdGVQcm9jZWR1cmFsR2xvd1RleHR1cmVzKCk7XG4gICAgdGhpcy5wYXJzZUFuaW1NZXRhZGF0YSgpO1xuXG4gICAgLy8gU2VhbWxlc3MgdHdpbGlnaHQgY29iYmxlc3RvbmUgZmxvb3IgZXh0ZW5kaW5nIHdlbGwgcGFzdCAxMjgweDcyMCBmb3Igd2lkZS90YWxsIHNjcmVlbnNcbiAgICB0aGlzLmZsb29yVGlsZSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZShXT1JMRF9XSURUSCAvIDIsIFdPUkxEX0hFSUdIVCAvIDIsIFdPUkxEX1dJRFRIICogMi41LCBXT1JMRF9IRUlHSFQgKiAyLjUsICd3b3Jrc2hvcF9mbG9vcicpXG4gICAgICAuc2V0RGVwdGgoMClcbiAgICAgIC5zZXRUaW50KDB4YzhkMmVhKTtcblxuICAgIC8vIFN1YnRsZSB0d2lsaWdodCB2aWduZXR0ZSBib3JkZXIgYXJvdW5kIHRoZSB3b3Jrc2hvcCBwbGF5ZmllbGRcbiAgICBjb25zdCByb29tQm9yZGVyID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcbiAgICByb29tQm9yZGVyLmxpbmVTdHlsZSg1LCAweDliNzQzOCwgMC43KTtcbiAgICByb29tQm9yZGVyLnN0cm9rZVJvdW5kZWRSZWN0KDM2LCA1MiwgV09STERfV0lEVEggLSA3MiwgV09STERfSEVJR0hUIC0gMTA0LCAyNCk7XG4gICAgcm9vbUJvcmRlci5saW5lU3R5bGUoMiwgMHhmMmMyNjUsIDAuMzUpO1xuICAgIHJvb21Cb3JkZXIuc3Ryb2tlUm91bmRlZFJlY3QoNDYsIDYyLCBXT1JMRF9XSURUSCAtIDkyLCBXT1JMRF9IRUlHSFQgLSAxMjQsIDIwKTtcblxuICAgIC8vIERlY29yYXRpdmUgd29vZGVuIHdvcmtiZW5jaGVzIHR1Y2tlZCBhbG9uZyB0aGUgY29ybmVycyBmb3Igd29ya3Nob3AgcmljaG5lc3NcbiAgICBjb25zdCBiZW5jaGVzID0gW1xuICAgICAgeyB4OiAxMTIsIHk6IDExOCwgZmxpcDogZmFsc2UgfSxcbiAgICAgIHsgeDogV09STERfV0lEVEggLSAxMTIsIHk6IDExOCwgZmxpcDogdHJ1ZSB9LFxuICAgICAgeyB4OiAxMTIsIHk6IFdPUkxEX0hFSUdIVCAtIDExMiwgZmxpcDogZmFsc2UgfSxcbiAgICAgIHsgeDogV09STERfV0lEVEggLSAxMTIsIHk6IFdPUkxEX0hFSUdIVCAtIDExMiwgZmxpcDogdHJ1ZSB9LFxuICAgIF07XG4gICAgZm9yIChjb25zdCBiIG9mIGJlbmNoZXMpIHtcbiAgICAgIGNvbnN0IGJlbmNoID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGIueCwgYi55LCAnd29ya2JlbmNoJylcbiAgICAgICAgLnNldFNjYWxlKDAuNDIpXG4gICAgICAgIC5zZXRGbGlwWChiLmZsaXApXG4gICAgICAgIC5zZXREZXB0aCg0KTtcbiAgICAgIC8vIFdhcm0gYW1iZXIgdGFibGV0b3AgbGFudGVybiBnbG93XG4gICAgICB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoYi54ICsgKGIuZmxpcCA/IC02IDogNiksIGIueSAtIDE4LCAnZ2xvd19hbWJlcicpXG4gICAgICAgIC5zZXRTY2FsZSgwLjkpXG4gICAgICAgIC5zZXRBbHBoYSgwLjQ1KVxuICAgICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgICAgLnNldERlcHRoKDUpO1xuICAgICAgYmVuY2guc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiBmYWxzZSB9KTtcbiAgICB9XG5cbiAgICAvLyBDZW50cmFsIEhlYXZ5IFN0b25lIFNsYWIgY2FydmVkIHdpdGggZ2xvd2luZyB2b3dlbCBydW5lcyAoQSBFIEkgTyBVKVxuICAgIHRoaXMuYnVpbGRDZW50cmFsUnVuZVNsYWIoKTtcblxuICAgIC8vIFN0YWdlIGR5bmFtaWMgb2JqZWN0cyBjb250YWluZXIgZ3JvdXBcbiAgICB0aGlzLnN0YWdlR3JvdXAgPSB0aGlzLmFkZC5ncm91cCgpO1xuXG4gICAgLy8gQ3JlYXRlIEFwcHJlbnRpY2UgUGxheWVyXG4gICAgdGhpcy5idWlsZFBsYXllcigpO1xuXG4gICAgLy8gQ3JlYXRlIFRpbnkgQnJhc3MgQmlyZCBDb21wYW5pb25cbiAgICB0aGlzLmJ1aWxkQnJhc3NCaXJkKCk7XG5cbiAgICAvLyBGbG9hdGluZyB3YXJtIGR1c3Qgc3BhcmtsZXNcbiAgICB0aGlzLmNyZWF0ZUR1c3RNb3RlcygpO1xuXG4gICAgLy8gSW5wdXQgc2V0dXBcbiAgICB0aGlzLnNldHVwSW5wdXRzKCk7XG5cbiAgICAvLyBMb2FkIFN0YWdlIDEgYmVoaW5kIHRoZSB0aXRsZSBzY3JlZW4gc28gdGhlIHdvcmtzaG9wIGlzIGFsaXZlIGltbWVkaWF0ZWx5XG4gICAgdGhpcy5sb2FkU3RhZ2UoMCwgZmFsc2UpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBjYW1lcmEgZnJhbWluZ1xuICAgIHRoaXMudXBkYXRlQ2FtZXJhTGF5b3V0KCk7XG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy51cGRhdGVDYW1lcmFMYXlvdXQoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmVSZWFkeSA9IHRydWU7XG4gICAgdGhpcy51aS5zaG93VGl0bGUoKTtcbiAgICB0aGlzLnVpLnNldFJlYWR5KCk7XG4gICAgdGhpcy5vblJlYWR5Q2I/LigpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVQcm9jZWR1cmFsR2xvd1RleHR1cmVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2dsb3dfYW1iZXInKSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdnbG93X2FtYmVyJywgMTI4LCAxMjgpO1xuICAgICAgaWYgKGMpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gYy5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoNjQsIDY0LCA0LCA2NCwgNjQsIDY0KTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyMjQsIDEzMCwgMSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4zNSwgJ3JnYmEoMjU1LCAxNzQsIDU4LCAwLjU1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjcsICdyZ2JhKDIyMCwgMTE4LCAyNSwgMC4xOCknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjIwLCAxMTgsIDI1LCAwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIDEyOCwgMTI4KTtcbiAgICAgICAgYy5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2dsb3dfc3BhcmsnKSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdnbG93X3NwYXJrJywgMzIsIDMyKTtcbiAgICAgIGlmIChjKSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IGMuZ2V0Q29udGV4dCgpO1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDE2LCAxNiwgMSwgMTYsIDE2LCAxNSk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjUyLCAyMjAsIDEpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNDUsICdyZ2JhKDI1NSwgMjAwLCA5MCwgMC43KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDE2MCwgNDAsIDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgMzIsIDMyKTtcbiAgICAgICAgYy5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2dsb3dfY3lhbicpKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ2dsb3dfY3lhbicsIDQ4LCA0OCk7XG4gICAgICBpZiAoYykge1xuICAgICAgICBjb25zdCBjdHggPSBjLmdldENvbnRleHQoKTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgyNCwgMjQsIDIsIDI0LCAyNCwgMjQpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyMTAsIDI0NSwgMjU1LCAxKScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjQsICdyZ2JhKDExNSwgMjA1LCAyNTUsIDAuNjUpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDgwLCAxNjAsIDI1NSwgMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCA0OCwgNDgpO1xuICAgICAgICBjLnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBhcnNlQW5pbU1ldGFkYXRhKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYW5pbUtleSBvZiBBTklNX0tFWVMpIHtcbiAgICAgIGNvbnN0IGRhdGEgPSB0aGlzLmNhY2hlLmpzb24uZ2V0KGAke2FuaW1LZXl9X19hbmltc2ApIGFzXG4gICAgICAgIHwge1xuICAgICAgICAgICAgb3JpZ2luPzogW251bWJlciwgbnVtYmVyXTtcbiAgICAgICAgICAgIGN5Y2xlU2Vjb25kcz86IG51bWJlcjtcbiAgICAgICAgICAgIHN0cmlkZUhlaWdodHM/OiBudW1iZXI7XG4gICAgICAgICAgICBkdXJhdGlvblNlY29uZHM/OiBudW1iZXI7XG4gICAgICAgICAgfVxuICAgICAgICB8IHVuZGVmaW5lZDtcbiAgICAgIHRoaXMuYW5pbU1ldGFbYW5pbUtleV0gPSB7XG4gICAgICAgIG9yaWdpbjogZGF0YT8ub3JpZ2luID8/IFswLjUsIDAuOTJdLFxuICAgICAgICBjeWNsZVNlY29uZHM6IGRhdGE/LmN5Y2xlU2Vjb25kcyxcbiAgICAgICAgc3RyaWRlSGVpZ2h0czogZGF0YT8uc3RyaWRlSGVpZ2h0cyxcbiAgICAgICAgZHVyYXRpb25TZWNvbmRzOiBkYXRhPy5kdXJhdGlvblNlY29uZHMsXG4gICAgICB9O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDZW50cmFsUnVuZVNsYWIoKTogdm9pZCB7XG4gICAgY29uc3QgeyB4LCB5IH0gPSBSVU5FX1NMQUJfUE9TO1xuXG4gICAgdGhpcy5ydW5lU2xhYkdsb3cgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHgsIHksICdnbG93X2FtYmVyJylcbiAgICAgIC5zZXRTY2FsZSgyLjUpXG4gICAgICAuc2V0QWxwaGEoMC4zMilcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldERlcHRoKDYpO1xuXG4gICAgdGhpcy5ydW5lV2F2ZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg3KTtcblxuICAgIHRoaXMucnVuZVNsYWIgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHgsIHksICdydW5lX3NsYWInKVxuICAgICAgLnNldFNjYWxlKDAuMzQpXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgem9uZSBvbiBjZW50cmFsIHJ1bmUgc2xhYjogY2xpY2sgb3IgcHJlc3MgU3BhY2UgbmVhcmJ5IHRvIGhhbW1lciBydW5lcyAmIGNoaXJwIGNsdWVcbiAgICBjb25zdCBzbGFiWm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSh4LCB5LCAxNDAsIDEzMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgIC5zZXREZXB0aCgxMik7XG5cbiAgICBzbGFiWm9uZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgdGhpcy5oYW1tZXJSdW5lU2xhYigpO1xuICAgIH0pO1xuXG4gICAgLy8gRmxvYXRpbmcgY3Jpc3Agdm93ZWwgcnVuZSBmbGFyZSBpbmRpY2F0b3JzIChoaWRkZW4gYXQgcmVzdCBzbyBjYXJ2ZWQgc3RvbmUgcnVuZXMgc3RheSBjbGVhbiwgZmxhcmluZyBicmlnaHQgd2hlbiB0cmlnZ2VyZWQpXG4gICAgY29uc3Qgdm93ZWxzOiBWb3dlbExldHRlcltdID0gWydhJywgJ2UnLCAnaScsICdvJywgJ3UnXTtcbiAgICB2b3dlbHMuZm9yRWFjaCgodiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvZmZzZXRYID0gKGlkeCAtIDIpICogMjA7XG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCh4ICsgb2Zmc2V0WCwgeSAtIDE0LCB2LnRvVXBwZXJDYXNlKCksIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjZjNCcsXG4gICAgICAgICAgc3Ryb2tlOiAnIzNiMjEwNicsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldERlcHRoKDEzKVxuICAgICAgICAuc2V0QWxwaGEoMCk7XG4gICAgICB0aGlzLnJ1bmVMZXR0ZXJIaWdobGlnaHRzW3ZdID0gdHh0O1xuICAgIH0pO1xuXG4gICAgLy8gU3VidGxlIGRpZWdldGljIGxhYmVsIGNsZWFubHkgYWJvdmUgdGhlIHNsYWIgc28gdGhlIGFwcHJlbnRpY2UgbmV2ZXIgb3ZlcmxhcHMgaXRcbiAgICB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSAtIDc4LCAnVk9XRUwgUlVORSBTTEFCJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNlNWM2ODYnLFxuICAgICAgICBzdHJva2U6ICcjMTIxNTI2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDExKVxuICAgICAgLnNldEFscGhhKDAuODgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFBsYXllcigpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydFggPSBSVU5FX1NMQUJfUE9TLng7XG4gICAgY29uc3Qgc3RhcnRZID0gUlVORV9TTEFCX1BPUy55ICsgMTMwO1xuXG4gICAgdGhpcy5wbGF5ZXJTaGFkb3cgPSB0aGlzLmFkZFxuICAgICAgLmVsbGlwc2Uoc3RhcnRYLCBzdGFydFkgKyAyLCA0NiwgMTgsIDB4MDkwYjE2LCAwLjU1KVxuICAgICAgLnNldERlcHRoKDE4KTtcblxuICAgIHRoaXMucGxheWVyTGFudGVybkdsb3cgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHN0YXJ0WCAtIDE4LCBzdGFydFkgLSAzNCwgJ2dsb3dfYW1iZXInKVxuICAgICAgLnNldFNjYWxlKDEuMTUpXG4gICAgICAuc2V0QWxwaGEoMC41MilcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldERlcHRoKDE5KTtcblxuICAgIHRoaXMucGxheWVyID0gdGhpcy5waHlzaWNzLmFkZFxuICAgICAgLnNwcml0ZShzdGFydFgsIHN0YXJ0WSwgJ2FwcHJlbnRpY2VfaWRsZV9fZjAwMCcpXG4gICAgICAuc2V0RGVwdGgoMjUpO1xuXG4gICAgdGhpcy5wbGF5ZXIuc2V0Q29sbGlkZVdvcmxkQm91bmRzKHRydWUpO1xuICAgIHRoaXMucGh5c2ljcy53b3JsZC5zZXRCb3VuZHMoNTgsIDcyLCBXT1JMRF9XSURUSCAtIDExNiwgV09STERfSEVJR0hUIC0gMTM0KTtcblxuICAgIHRoaXMucGxheVBsYXllckFuaW0oJ2FwcHJlbnRpY2VfaWRsZScpO1xuICAgIHRoaXMucGxheWVyLm9uKCdhbmltYXRpb251cGRhdGUnLCAoKSA9PiB0aGlzLnN5bmNQbGF5ZXJCb2R5T2Zmc2V0KCkpO1xuICAgIHRoaXMucGxheWVyLm9uKCdhbmltYXRpb25jb21wbGV0ZScsIChhbmltOiBQaGFzZXIuQW5pbWF0aW9ucy5BbmltYXRpb24pID0+IHtcbiAgICAgIGlmIChhbmltLmtleSA9PT0gJ2FwcHJlbnRpY2Vfc2xpZGUnIHx8IGFuaW0ua2V5ID09PSAnYXBwcmVudGljZV9zaG9jaycpIHtcbiAgICAgICAgdGhpcy5hY3Rpb25Mb2NrVGltZXIgPSAwO1xuICAgICAgICB0aGlzLnBsYXlQbGF5ZXJBbmltKCdhcHByZW50aWNlX2lkbGUnKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheVBsYXllckFuaW0oXG4gICAgYW5pbUtleTogJ2FwcHJlbnRpY2VfaWRsZScgfCAnYXBwcmVudGljZV93YWxrJyB8ICdhcHByZW50aWNlX3NsaWRlJyB8ICdhcHByZW50aWNlX3Nob2NrJ1xuICApOiB2b2lkIHtcbiAgICBjb25zdCBtZXRhID0gdGhpcy5hbmltTWV0YVthbmltS2V5XSA/PyB7IG9yaWdpbjogWzAuNSwgMC45Ml0gfTtcbiAgICB0aGlzLnBsYXllci5zZXRPcmlnaW4obWV0YS5vcmlnaW5bMF0sIG1ldGEub3JpZ2luWzFdKTtcbiAgICB0aGlzLnBsYXllci5zZXRTY2FsZSgxKTtcbiAgICBpZiAodGhpcy5wbGF5ZXIuYW5pbXMuY3VycmVudEFuaW0/LmtleSAhPT0gYW5pbUtleSB8fCAhdGhpcy5wbGF5ZXIuYW5pbXMuaXNQbGF5aW5nKSB7XG4gICAgICB0aGlzLnBsYXllci5wbGF5KGFuaW1LZXksIHRydWUpO1xuICAgIH1cbiAgICB0aGlzLnBsYXllci5hbmltcy50aW1lU2NhbGUgPSAxO1xuICAgIHRoaXMuc3luY1BsYXllckJvZHlPZmZzZXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1BsYXllckJvZHlPZmZzZXQoKTogdm9pZCB7XG4gICAgY29uc3QgYm9keSA9IHRoaXMucGxheWVyLmJvZHkgYXMgUGhhc2VyLlBoeXNpY3MuQXJjYWRlLkJvZHkgfCBudWxsO1xuICAgIGlmICghYm9keSkgcmV0dXJuO1xuICAgIGNvbnN0IGFuaW1LZXkgPSB0aGlzLnBsYXllci5hbmltcy5jdXJyZW50QW5pbT8ua2V5ID8/ICdhcHByZW50aWNlX2lkbGUnO1xuICAgIGNvbnN0IG1ldGEgPSB0aGlzLmFuaW1NZXRhW2FuaW1LZXldID8/IHsgb3JpZ2luOiBbMC41LCAwLjkyXSB9O1xuICAgIGNvbnN0IGZ3ID0gdGhpcy5wbGF5ZXIuZnJhbWUud2lkdGggfHwgMTI4O1xuICAgIGNvbnN0IGZoID0gdGhpcy5wbGF5ZXIuZnJhbWUuaGVpZ2h0IHx8IDEyODtcbiAgICBib2R5LnNldFNpemUoUExBWUVSX0JPRFlfVywgUExBWUVSX0JPRFlfSCwgZmFsc2UpO1xuICAgIGJvZHkuc2V0T2Zmc2V0KChmdyAtIFBMQVlFUl9CT0RZX1cpIC8gMiwgbWV0YS5vcmlnaW5bMV0gKiBmaCAtIFBMQVlFUl9CT0RZX0gpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEJyYXNzQmlyZCgpOiB2b2lkIHtcbiAgICB0aGlzLmJpcmRHbG93ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh0aGlzLmJpcmRUYXJnZXQueCwgdGhpcy5iaXJkVGFyZ2V0LnksICdnbG93X2FtYmVyJylcbiAgICAgIC5zZXRTY2FsZSgwLjY1KVxuICAgICAgLnNldEFscGhhKDAuNClcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldERlcHRoKDM5KTtcblxuICAgIHRoaXMuYmlyZCA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKHRoaXMuYmlyZFRhcmdldC54LCB0aGlzLmJpcmRUYXJnZXQueSwgJ2JpcmRfaG92ZXJfX2YwMDAnKVxuICAgICAgLnNldERlcHRoKDQwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHRoaXMucGxheUJpcmRBbmltKCdiaXJkX2hvdmVyJyk7XG4gICAgdGhpcy5iaXJkLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbj8uKCk7XG4gICAgICB0aGlzLmNoaXJwQ2x1ZSgpO1xuICAgIH0pO1xuICAgIHRoaXMuYmlyZC5vbignYW5pbWF0aW9uY29tcGxldGUnLCAoYW5pbTogUGhhc2VyLkFuaW1hdGlvbnMuQW5pbWF0aW9uKSA9PiB7XG4gICAgICBpZiAoYW5pbS5rZXkgPT09ICdiaXJkX2NoaXJwJykge1xuICAgICAgICB0aGlzLmJpcmRTdGF0ZSA9ICdob3Zlcic7XG4gICAgICAgIHRoaXMucGxheUJpcmRBbmltKCdiaXJkX2hvdmVyJyk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlCaXJkQW5pbShhbmltS2V5OiAnYmlyZF9ob3ZlcicgfCAnYmlyZF9jaGlycCcpOiB2b2lkIHtcbiAgICBjb25zdCBtZXRhID0gdGhpcy5hbmltTWV0YVthbmltS2V5XSA/PyB7IG9yaWdpbjogWzAuNSwgMC44NV0gfTtcbiAgICB0aGlzLmJpcmQuc2V0T3JpZ2luKG1ldGEub3JpZ2luWzBdLCBtZXRhLm9yaWdpblsxXSk7XG4gICAgdGhpcy5iaXJkLnNldFNjYWxlKDEpO1xuICAgIHRoaXMuYmlyZC5wbGF5KGFuaW1LZXksIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVEdXN0TW90ZXMoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyODsgaSsrKSB7XG4gICAgICBjb25zdCB4ID0gUGhhc2VyLk1hdGguQmV0d2Vlbig2MCwgV09STERfV0lEVEggLSA2MCk7XG4gICAgICBjb25zdCB5ID0gUGhhc2VyLk1hdGguQmV0d2Vlbig3MCwgV09STERfSEVJR0hUIC0gNzApO1xuICAgICAgY29uc3QgbW90ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh4LCB5LCAnZ2xvd19zcGFyaycpXG4gICAgICAgIC5zZXRTY2FsZShQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4yMiwgMC41MikpXG4gICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgICAuc2V0RGVwdGgoMzUpO1xuICAgICAgdGhpcy5kdXN0TW90ZXMucHVzaCh7XG4gICAgICAgIHNwcml0ZTogbW90ZSxcbiAgICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTAsIDEwKSxcbiAgICAgICAgdnk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTYsIC01KSxcbiAgICAgICAgcGhhc2U6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMiksXG4gICAgICAgIGJhc2VBbHBoYTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMjUsIDAuNjUpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0cygpOiB2b2lkIHtcbiAgICBjb25zdCBrYiA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ7XG4gICAgaWYgKGtiKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSBrYi5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLmtleXMgPSB7XG4gICAgICAgIHc6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICAgIGE6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIHM6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICAgIGQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICAgIGU6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRSksXG4gICAgICAgIHNwYWNlOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlNQQUNFKSxcbiAgICAgICAgZW50ZXI6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpLFxuICAgICAgICBoOiBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkgpLFxuICAgICAgfTtcblxuICAgICAga2Iub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB0aGlzLmhhbmRsZUludGVyYWN0S2V5KCkpO1xuICAgICAga2Iub24oJ2tleWRvd24tRScsICgpID0+IHRoaXMuaGFuZGxlSW50ZXJhY3RLZXkoKSk7XG4gICAgICBrYi5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHRoaXMuaGFuZGxlSW50ZXJhY3RLZXkoKSk7XG4gICAgICBrYi5vbigna2V5ZG93bi1IJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5jaGlycENsdWUoKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFRhcC9jbGljayBvbiBmbG9vciB0byB3YWxrIHRoZXJlXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGN1cnJlbnRseU92ZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10pID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAoY3VycmVudGx5T3Zlci5sZW5ndGggPiAwKSByZXR1cm47IC8vIEhhbmRsZWQgYnkgcmFpbCAvIHNsYWIgLyBiaXJkXG4gICAgICBjb25zdCB3b3JsZFB0ID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICBjb25zdCB0eCA9IFBoYXNlci5NYXRoLkNsYW1wKHdvcmxkUHQueCwgODQsIFdPUkxEX1dJRFRIIC0gODQpO1xuICAgICAgY29uc3QgdHkgPSBQaGFzZXIuTWF0aC5DbGFtcCh3b3JsZFB0LnksIDk2LCBXT1JMRF9IRUlHSFQgLSA4NCk7XG4gICAgICB0aGlzLndhbGtUYXJnZXQgPSB7IHg6IHR4LCB5OiB0eSB9O1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYW1lcmFMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGggfHwgd2luZG93LmlubmVyV2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0IHx8IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICBjb25zdCBjYW0gPSB0aGlzLmNhbWVyYXMubWFpbjtcbiAgICBpZiAoIWNhbSkgcmV0dXJuO1xuICAgIC8vIExlYXZlIGJyZWF0aGluZyByb29tIGZvciBIVUQgdG9wL2JvdHRvbSB3aGlsZSBmaWxsaW5nIHRoZSB2aWV3cG9ydFxuICAgIGNvbnN0IHpvb20gPSBNYXRoLm1pbih3IC8gV09STERfV0lEVEgsIGggLyBXT1JMRF9IRUlHSFQpO1xuICAgIGNhbS5zZXRab29tKE1hdGgubWF4KDAuMzUsIHpvb20pKTtcbiAgICBjYW0uY2VudGVyT24oV09STERfV0lEVEggLyAyLCBXT1JMRF9IRUlHSFQgLyAyKTtcbiAgfVxuXG4gIC8vID09PT09IFBVQkxJQyBDT05UUk9MIE1FVEhPRFMgKFVJICYgd2luZG93LmdhbWUpID09PT09XG5cbiAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zY2VuZVJlYWR5KSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdGFnZUluZGV4ID0gMDtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnVpLnNob3dQbGF5aW5nKCk7XG4gICAgdGhpcy5sb2FkU3RhZ2UoMCwgdHJ1ZSk7XG4gIH1cblxuICBuZXh0U3RhZ2UoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNjZW5lUmVhZHkpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICBpZiAodGhpcy5zdGFnZUluZGV4ICsgMSA+PSBTVEFHRVMubGVuZ3RoKSB7XG4gICAgICAvLyBSZXN0YXJ0IGZyb20gU3RhZ2UgMSBvbiBQbGF5IEFnYWluXG4gICAgICB0aGlzLnNjb3JlID0gMDtcbiAgICAgIHRoaXMuc3RhZ2VJbmRleCA9IDA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhZ2VJbmRleCArPSAxO1xuICAgIH1cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnVpLnNob3dQbGF5aW5nKCk7XG4gICAgdGhpcy5sb2FkU3RhZ2UodGhpcy5zdGFnZUluZGV4LCB0cnVlKTtcbiAgfVxuXG4gIHRvZ2dsZVJhaWxCeUluZGV4KGluZGV4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCByYWlsID0gdGhpcy5yYWlsc1tpbmRleF07XG4gICAgaWYgKCFyYWlsKSByZXR1cm4gZmFsc2U7XG4gICAgcmV0dXJuIHRoaXMudG9nZ2xlUmFpbChyYWlsLCB0cnVlKTtcbiAgfVxuXG4gIGNoaXJwQ2x1ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3Qgc3RhZ2UgPSBTVEFHRVNbdGhpcy5zdGFnZUluZGV4XTtcbiAgICBjb25zdCB1bnNvbHZlZCA9IHRoaXMucmFpbHMuZmluZCgocikgPT4gIXIuc29sdmVkKTtcbiAgICBjb25zdCBjbHVlVGV4dCA9IHVuc29sdmVkID8gdW5zb2x2ZWQuY29uZmlnLmNsdWVVbnNvbHZlZCA6IHN0YWdlLmNsZWFyTWVzc2FnZTtcblxuICAgIHRoaXMudWkuc2V0Q2x1ZShjbHVlVGV4dCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2hpcnAoKTtcblxuICAgIHRoaXMuYmlyZFN0YXRlID0gJ2NoaXJwJztcbiAgICB0aGlzLmJpcmRDaGlycFRpbWVyID0gMC41NTtcbiAgICB0aGlzLnBsYXlCaXJkQW5pbSgnYmlyZF9jaGlycCcpO1xuXG4gICAgaWYgKHVuc29sdmVkKSB7XG4gICAgICB0aGlzLmJpcmRUYXJnZXQgPSB7XG4gICAgICAgIHg6IHVuc29sdmVkLmNvbmZpZy5yYWlsWCArIDk1LFxuICAgICAgICB5OiB1bnNvbHZlZC5jb25maWcucmFpbFkgLSA1OCxcbiAgICAgIH07XG4gICAgICB0aGlzLnNwYXduU3BhcmtCdXJzdCh1bnNvbHZlZC5jb25maWcucmFpbFgsIHVuc29sdmVkLmNvbmZpZy5yYWlsWSwgMHhmZmQ1NzMsIDgpO1xuICAgIH1cbiAgfVxuXG4gIC8vID09PT09IFNUQUdFIExPQURJTkcgJiBSQUlMIENPTlNUUlVDVElPTiA9PT09PVxuXG4gIHByaXZhdGUgY2xlYXJTdGFnZU9iamVjdHMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFnZUdyb3VwLmNsZWFyKHRydWUsIHRydWUpO1xuICAgIHRoaXMucmFpbHMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5jb25kdWl0UHVsc2VzKSB7XG4gICAgICBwLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuY29uZHVpdFB1bHNlcyA9IFtdO1xuICAgIHRoaXMuc3RhZ2VDbGVhclNjaGVkdWxlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkU3RhZ2UoaW5kZXg6IG51bWJlciwgYW5ub3VuY2VDbHVlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhclN0YWdlT2JqZWN0cygpO1xuICAgIHRoaXMuc3RhZ2VJbmRleCA9IGluZGV4O1xuICAgIGNvbnN0IHN0YWdlID0gU1RBR0VTW2luZGV4XTtcblxuICAgIC8vIFBsYWNlIGFwcHJlbnRpY2UgaW4gY2xlYXIgY2VudHJhbC1sb3dlciBzdGFuZGluZyBhcmVhIGJlbG93IFJ1bmUgU2xhYlxuICAgIHRoaXMucGxheWVyLnNldFBvc2l0aW9uKFJVTkVfU0xBQl9QT1MueCwgUlVORV9TTEFCX1BPUy55ICsgMTI4KTtcbiAgICB0aGlzLnBsYXllci5zZXRWZWxvY2l0eSgwLCAwKTtcbiAgICB0aGlzLndhbGtUYXJnZXQgPSBudWxsO1xuICAgIHRoaXMuYWN0aW9uTG9ja1RpbWVyID0gMDtcbiAgICB0aGlzLnNob2NrVGltZXIgPSAwO1xuICAgIHRoaXMucGxheVBsYXllckFuaW0oJ2FwcHJlbnRpY2VfaWRsZScpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGFnZS5yYWlscy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgZW50aXR5ID0gdGhpcy5idWlsZFJhaWxFbnRpdHkoc3RhZ2UucmFpbHNbaV0sIGkpO1xuICAgICAgdGhpcy5yYWlscy5wdXNoKGVudGl0eSk7XG4gICAgICB0aGlzLnJlZnJlc2hSYWlsVmlzdWFscyhlbnRpdHksIGZhbHNlKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNIdWQoKTtcblxuICAgIGlmIChhbm5vdW5jZUNsdWUpIHtcbiAgICAgIHRoaXMudWkuc2V0Q2x1ZShzdGFnZS5pbnRyb0NsdWUpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2hpcnAoKTtcbiAgICAgIHRoaXMuYmlyZFN0YXRlID0gJ2NoaXJwJztcbiAgICAgIHRoaXMuYmlyZENoaXJwVGltZXIgPSAwLjU1O1xuICAgICAgdGhpcy5wbGF5QmlyZEFuaW0oJ2JpcmRfY2hpcnAnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUmFpbEVudGl0eShjZmc6IFJhaWxDb25maWcsIGluZGV4OiBudW1iZXIpOiBSYWlsRW50aXR5IHtcbiAgICBjb25zdCBwYWlyID0gV09SRF9QQUlSU1tjZmcucGFpcklkXTtcbiAgICBjb25zdCBoYXNFID0gY2ZnLnN0YXJ0c1dpdGhFO1xuICAgIGNvbnN0IHNvbHZlZCA9IGhhc0UgPT09IGNmZy5yZXF1aXJlc0U7XG5cbiAgICAvLyAxLiBCcmFzcyBDb25kdWl0IFBpcGUgY29ubmVjdGluZyBSdW5lIFNsYWIgLT4gUmFpbCAtPiBPYnN0YWNsZVxuICAgIGNvbnN0IGNvbmR1aXRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5zdGFnZUdyb3VwLmFkZChjb25kdWl0R3JhcGhpY3MpO1xuXG4gICAgY29uc3Qgc2xhYlRvUmFpbFBhdGggPSBbXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihSVU5FX1NMQUJfUE9TLngsIFJVTkVfU0xBQl9QT1MueSksXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihjZmcucmFpbFgsIFJVTkVfU0xBQl9QT1MueSksXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihjZmcucmFpbFgsIGNmZy5yYWlsWSksXG4gICAgXTtcblxuICAgIGNvbnN0IGNvbmR1aXRQYXRoID0gW1xuICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoY2ZnLnJhaWxYLCBjZmcucmFpbFkgKyAzNCksXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihjZmcub2JzdGFjbGVYLCBjZmcub2JzdGFjbGVZIC0gNDYpLFxuICAgIF07XG5cbiAgICAvLyAyLiBXb3JkIFJhaWwgQ29udGFpbmVyXG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKGNmZy5yYWlsWCwgY2ZnLnJhaWxZKS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5zdGFnZUdyb3VwLmFkZChjb250YWluZXIpO1xuXG4gICAgLy8gT3JuYXRlIHJhaWwgcGxhdGUgYmFja2luZ1xuICAgIGNvbnN0IHBsYXRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwbGF0ZS5maWxsU3R5bGUoMHgxODFjMzIsIDAuOTQpO1xuICAgIHBsYXRlLmZpbGxSb3VuZGVkUmVjdCgtMTI2LCAtMzgsIDI1MiwgNzYsIDE2KTtcbiAgICBwbGF0ZS5saW5lU3R5bGUoMywgMHhjODk2NDMsIDAuOTUpO1xuICAgIHBsYXRlLnN0cm9rZVJvdW5kZWRSZWN0KC0xMjYsIC0zOCwgMjUyLCA3NiwgMTYpO1xuICAgIC8vIFNsaWRlciB0cmFjayBncm9vdmUgb24gcmlnaHQgc2lkZVxuICAgIHBsYXRlLmZpbGxTdHlsZSgweDBkMTAyMCwgMSk7XG4gICAgcGxhdGUuZmlsbFJvdW5kZWRSZWN0KDI4LCAtMTAsIDg4LCAyMCwgOCk7XG4gICAgcGxhdGUubGluZVN0eWxlKDEuNSwgMHg4ZjZjMzUsIDAuNyk7XG4gICAgcGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoMjgsIC0xMCwgODgsIDIwLCA4KTtcbiAgICAvLyBTb2NrZXQgZ2xvdyBvdXRsaW5lIGF0IHggPSArNDhcbiAgICBwbGF0ZS5saW5lU3R5bGUoMiwgMHhmZmNhNjMsIDAuNjUpO1xuICAgIHBsYXRlLnN0cm9rZVJvdW5kZWRSZWN0KDI3LCAtMjMsIDQyLCA0NiwgOCk7XG4gICAgY29udGFpbmVyLmFkZChwbGF0ZSk7XG5cbiAgICAvLyBXYXJtIEZsYXJlIHJpcHBsZSBmbGFzaCBiYXIgKGFuaW1hdGVzIHJpZ2h0LXRvLWxlZnQgb24gc25hcClcbiAgICBjb25zdCBmbGFyZUJhciA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDIzNiwgNjIsIDB4ZmZjODU3LCAwKVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuICAgIGNvbnRhaW5lci5hZGQoZmxhcmVCYXIpO1xuXG4gICAgLy8gVGhyZWUgQ1ZDIGxldHRlciB0aWxlczogcG9zaXRpb25zIC04NiwgLTQwLCArNlxuICAgIGNvbnN0IHRpbGVYcyA9IFstODgsIC00MiwgNF07XG4gICAgY29uc3QgbGV0dGVyQm94ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljc1tdID0gW107XG4gICAgY29uc3QgbGV0dGVyVGV4dHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgICBsZXQgdm93ZWxUaWxlQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gICAgbGV0IHZvd2VsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gICAgcGFpci5sZXR0ZXJzLmZvckVhY2goKGNoLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHR4ID0gdGlsZVhzW2lkeF07XG4gICAgICBjb25zdCBib3ggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29udGFpbmVyLmFkZChib3gpO1xuICAgICAgbGV0dGVyQm94ZXMucHVzaChib3gpO1xuXG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCh0eCwgMCwgY2gsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMzBweCcsXG4gICAgICAgICAgY29sb3I6ICcjZjVlY2Q3JyxcbiAgICAgICAgICBzdHJva2U6ICcjMTIxNTI2JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnRhaW5lci5hZGQodHh0KTtcbiAgICAgIGxldHRlclRleHRzLnB1c2godHh0KTtcblxuICAgICAgaWYgKGlkeCA9PT0gMSkge1xuICAgICAgICB2b3dlbFRpbGVCZyA9IGJveDtcbiAgICAgICAgdm93ZWxUZXh0ID0gdHh0O1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUGhvbmV0aWMgQXJjIGN1cnZpbmcgZnJvbSBzaWxlbnQgJ2UnICgrNDgpIGJhY2sgdG8gbWlkZGxlIHZvd2VsICgtNDIpXG4gICAgY29uc3QgcGhvbmV0aWNBcmMgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnRhaW5lci5hZGQocGhvbmV0aWNBcmMpO1xuXG4gICAgLy8gRmxvYXRpbmcgcGhvbmV0aWMgc291bmQgcGlsbCBhYm92ZSB0aGUgbWlkZGxlIHZvd2VsXG4gICAgY29uc3Qgc291bmRQaWxsQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnRhaW5lci5hZGQoc291bmRQaWxsQmcpO1xuICAgIGNvbnN0IHNvdW5kUGlsbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoLTQyLCAtNTUsIGhhc0UgPyBwYWlyLmxvbmdTb3VuZCA6IHBhaXIuc2hvcnRTb3VuZCwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmU4YTgnLFxuICAgICAgICBzdHJva2U6ICcjMTIxNTI2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb250YWluZXIuYWRkKHNvdW5kUGlsbFRleHQpO1xuXG4gICAgLy8gU2xpZGFibGUgU2lsZW50LUUgQ3J5c3RhbCBhc3NlbWJseVxuICAgIGNvbnN0IHNvY2tldFggPSA0ODtcbiAgICBjb25zdCBwYXJrZWRYID0gOTY7XG4gICAgY29uc3QgY3J5c3RhbEdyb3VwID0gdGhpcy5hZGQuY29udGFpbmVyKGhhc0UgPyBzb2NrZXRYIDogcGFya2VkWCwgMCk7XG4gICAgY29uc3QgY3J5c3RhbEdsb3cgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdnbG93X2FtYmVyJylcbiAgICAgIC5zZXRTY2FsZSgwLjc1KVxuICAgICAgLnNldEFscGhhKGhhc0UgPyAwLjggOiAwLjI1KVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuICAgIGNvbnN0IGNyeXN0YWxTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZV9jcnlzdGFsJykuc2V0U2NhbGUoMC4yMik7XG4gICAgY29uc3QgY3J5c3RhbExldHRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMSwgJ2UnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjhweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjllNicsXG4gICAgICAgIHN0cm9rZTogJyM0YTI2MDUnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNyeXN0YWxHcm91cC5hZGQoW2NyeXN0YWxHbG93LCBjcnlzdGFsU3ByaXRlLCBjcnlzdGFsTGV0dGVyXSk7XG4gICAgY29udGFpbmVyLmFkZChjcnlzdGFsR3JvdXApO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgaGl0IHpvbmUgY292ZXJpbmcgdGhlIHJhaWwgJiBjcnlzdGFsIChzdXBwb3J0cyBib3RoIGNsaWNrL3RhcCBBTkQgaG9yaXpvbnRhbCBkcmFnKVxuICAgIGNvbnN0IGludGVyYWN0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZShjZmcucmFpbFgsIGNmZy5yYWlsWSwgMjYwLCA5MClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgIC5zZXREZXB0aCgxNik7XG4gICAgdGhpcy5zdGFnZUdyb3VwLmFkZChpbnRlcmFjdFpvbmUpO1xuXG4gICAgLy8gMy4gQ29ubmVjdGVkIE9ic3RhY2xlIFdvcmtzdGF0aW9uIFBlZGVzdGFsXG4gICAgY29uc3Qgb2JzdGFjbGVDb250YWluZXIgPSB0aGlzLmFkZFxuICAgICAgLmNvbnRhaW5lcihjZmcub2JzdGFjbGVYLCBjZmcub2JzdGFjbGVZKVxuICAgICAgLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLnN0YWdlR3JvdXAuYWRkKG9ic3RhY2xlQ29udGFpbmVyKTtcblxuICAgIGNvbnN0IG9ic3RhY2xlUmluZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgb2JzdGFjbGVDb250YWluZXIuYWRkKG9ic3RhY2xlUmluZyk7XG5cbiAgICBjb25zdCBvYnN0YWNsZUdsb3cgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIC00LCAnZ2xvd19hbWJlcicpXG4gICAgICAuc2V0U2NhbGUoMS4zKVxuICAgICAgLnNldEFscGhhKHNvbHZlZCA/IDAuNjUgOiAwLjIpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG4gICAgb2JzdGFjbGVDb250YWluZXIuYWRkKG9ic3RhY2xlR2xvdyk7XG5cbiAgICBjb25zdCBzcGF3bmVkSXRlbSA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKDAsIC04LCBwYWlyLnRleHR1cmVLZXksIGhhc0UgPyAxIDogMClcbiAgICAgIC5zZXRTY2FsZSgwLjIyKTtcbiAgICBvYnN0YWNsZUNvbnRhaW5lci5hZGQoc3Bhd25lZEl0ZW0pO1xuXG4gICAgY29uc3Qgb2JzdGFjbGVUaXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgNTYsIGNmZy5vYnN0YWNsZVRpdGxlLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmUyOWMnLFxuICAgICAgICBzdHJva2U6ICcjMTAxMzIyJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBvYnN0YWNsZUNvbnRhaW5lci5hZGQob2JzdGFjbGVUaXRsZVRleHQpO1xuXG4gICAgY29uc3Qgb2JzdGFjbGVTdGF0dXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDc3LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNkYmU0ZmYnLFxuICAgICAgICBzdHJva2U6ICcjMTAxMzIyJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBvYnN0YWNsZUNvbnRhaW5lci5hZGQob2JzdGFjbGVTdGF0dXNUZXh0KTtcblxuICAgIGNvbnN0IGVudGl0eTogUmFpbEVudGl0eSA9IHtcbiAgICAgIGNvbmZpZzogY2ZnLFxuICAgICAgaW5kZXgsXG4gICAgICBoYXNFLFxuICAgICAgc29sdmVkLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgbGV0dGVyQm94ZXMsXG4gICAgICBsZXR0ZXJUZXh0cyxcbiAgICAgIHZvd2VsVGlsZUJnLFxuICAgICAgdm93ZWxUZXh0LFxuICAgICAgcGhvbmV0aWNBcmMsXG4gICAgICBzb3VuZFBpbGxCZyxcbiAgICAgIHNvdW5kUGlsbFRleHQsXG4gICAgICBmbGFyZUJhcixcbiAgICAgIGNyeXN0YWxHcm91cCxcbiAgICAgIGNyeXN0YWxHbG93LFxuICAgICAgY3J5c3RhbFNwcml0ZSxcbiAgICAgIGNyeXN0YWxMZXR0ZXIsXG4gICAgICBzb2NrZXRYLFxuICAgICAgcGFya2VkWCxcbiAgICAgIG9ic3RhY2xlQ29udGFpbmVyLFxuICAgICAgb2JzdGFjbGVSaW5nLFxuICAgICAgb2JzdGFjbGVHbG93LFxuICAgICAgc3Bhd25lZEl0ZW0sXG4gICAgICBvYnN0YWNsZVRpdGxlVGV4dCxcbiAgICAgIG9ic3RhY2xlU3RhdHVzVGV4dCxcbiAgICAgIGNvbmR1aXRHcmFwaGljcyxcbiAgICAgIGNvbmR1aXRQYXRoLFxuICAgICAgc2xhYlRvUmFpbFBhdGgsXG4gICAgICBpbnRlcmFjdFpvbmUsXG4gICAgfTtcblxuICAgIC8vIFdpcmUgY2xpY2svdGFwIEFORCBkcmFnIGdlc3R1cmUgb24gdGhlIHJhaWxcbiAgICBsZXQgZHJhZ1N0YXJ0WCA9IDA7XG4gICAgbGV0IGlzUG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICBpbnRlcmFjdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgIGlzUG9pbnRlckRvd24gPSB0cnVlO1xuICAgICAgZHJhZ1N0YXJ0WCA9IHBvaW50ZXIueDtcbiAgICB9KTtcblxuICAgIGludGVyYWN0Wm9uZS5vbigncG9pbnRlcnVwJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIWlzUG9pbnRlckRvd24gfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaXNQb2ludGVyRG93biA9IGZhbHNlO1xuICAgICAgY29uc3QgZHggPSBwb2ludGVyLnggLSBkcmFnU3RhcnRYO1xuICAgICAgLy8gSWYgZHJhZ2dlZCBsZWZ0IC0+IHNuYXAgT047IGRyYWdnZWQgcmlnaHQgLT4gcHVsbCBPRkY7IHNpbXBsZSBjbGljay90YXAgLT4gdG9nZ2xlXG4gICAgICBsZXQgZGVzaXJlZDogYm9vbGVhbiB8IG51bGwgPSBudWxsO1xuICAgICAgaWYgKGR4IDwgLTIyKSBkZXNpcmVkID0gdHJ1ZTtcbiAgICAgIGVsc2UgaWYgKGR4ID4gMjIpIGRlc2lyZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuYXBwcm9hY2hBbmRUb2dnbGVSYWlsKGVudGl0eSwgZGVzaXJlZCk7XG4gICAgfSk7XG5cbiAgICBpbnRlcmFjdFpvbmUub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICBpc1BvaW50ZXJEb3duID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICByZXR1cm4gZW50aXR5O1xuICB9XG5cbiAgcHJpdmF0ZSBhcHByb2FjaEFuZFRvZ2dsZVJhaWwoZW50aXR5OiBSYWlsRW50aXR5LCBkZXNpcmVkU3RhdGU6IGJvb2xlYW4gfCBudWxsKTogdm9pZCB7XG4gICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oXG4gICAgICB0aGlzLnBsYXllci54LFxuICAgICAgdGhpcy5wbGF5ZXIueSxcbiAgICAgIGVudGl0eS5jb25maWcucmFpbFgsXG4gICAgICBlbnRpdHkuY29uZmlnLnJhaWxZICsgNjRcbiAgICApO1xuXG4gICAgY29uc3QgZG9Ub2dnbGUgPSAoKSA9PiB7XG4gICAgICBpZiAoZGVzaXJlZFN0YXRlICE9PSBudWxsICYmIGVudGl0eS5oYXNFID09PSBkZXNpcmVkU3RhdGUpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy50b2dnbGVSYWlsKGVudGl0eSwgZmFsc2UpO1xuICAgIH07XG5cbiAgICAvLyBJZiBhcHByZW50aWNlIGlzIHJlYXNvbmFibHkgY2xvc2UsIHRvZ2dsZSByaWdodCBhd2F5OyBvdGhlcndpc2Ugc2N1cnJ5IG92ZXIgc21vb3RobHlcbiAgICBpZiAoZGlzdCA8PSAxNTUpIHtcbiAgICAgIGRvVG9nZ2xlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMud2Fsa1RhcmdldCA9IHtcbiAgICAgICAgeDogZW50aXR5LmNvbmZpZy5yYWlsWCxcbiAgICAgICAgeTogUGhhc2VyLk1hdGguQ2xhbXAoZW50aXR5LmNvbmZpZy5yYWlsWSArIDcyLCAxMDAsIFdPUkxEX0hFSUdIVCAtIDk2KSxcbiAgICAgICAgb25BcnJpdmU6IGRvVG9nZ2xlLFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZVJhaWwoZW50aXR5OiBSYWlsRW50aXR5LCBpbnN0YW50OiBib29sZWFuKTogYm9vbGVhbiB7XG4gICAgY29uc3Qgc3RhZ2UgPSBTVEFHRVNbdGhpcy5zdGFnZUluZGV4XTtcbiAgICBjb25zdCBuZXh0SGFzRSA9ICFlbnRpdHkuaGFzRTtcblxuICAgIC8vIEVuZm9yY2UgY3J5c3RhbCBidWRnZXQgaW4gU3RhZ2UgNCAoXCJUaGUgTWFzdGVyIExhbnRlcm5cIilcbiAgICBpZiAobmV4dEhhc0UpIHtcbiAgICAgIGNvbnN0IGFjdGl2ZUNvdW50ID0gdGhpcy5yYWlscy5maWx0ZXIoKHIpID0+IHIuaGFzRSkubGVuZ3RoO1xuICAgICAgaWYgKGFjdGl2ZUNvdW50ID49IHN0YWdlLm1heEFjdGl2ZUNyeXN0YWxzKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNob2NrKCk7XG4gICAgICAgIHRoaXMudHJpZ2dlckdlbnRsZVNob2NrKHRydWUpO1xuICAgICAgICB0aGlzLnVpLnNldENsdWUoXG4gICAgICAgICAgYENoaXJwISBPbmx5ICR7c3RhZ2UubWF4QWN0aXZlQ3J5c3RhbHN9IFwiZVwiIGNyeXN0YWxzIGNhbiBwb3dlciB0aGUgcm9vbSEgUHVsbCBcImVcIiBvZmYgYW5vdGhlciByYWlsIGZpcnN0IWBcbiAgICAgICAgKTtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGVudGl0eS5oYXNFID0gbmV4dEhhc0U7XG4gICAgZW50aXR5LnNvbHZlZCA9IGVudGl0eS5oYXNFID09PSBlbnRpdHkuY29uZmlnLnJlcXVpcmVzRTtcblxuICAgIC8vIEFwcHJlbnRpY2UgcmVhY2gvc2xpZGUgYW5pbWF0aW9uXG4gICAgaWYgKCFpbnN0YW50KSB7XG4gICAgICB0aGlzLmFjdGlvbkxvY2tUaW1lciA9IDAuNDI7XG4gICAgICB0aGlzLnBsYXllclN0YXRlID0gJ3NsaWRlJztcbiAgICAgIHRoaXMucGxheVBsYXllckFuaW0oJ2FwcHJlbnRpY2Vfc2xpZGUnKTtcbiAgICAgIC8vIFN1YnRsZSBnZW50bGUgZW5lcmd5IHNob2NrIGZlZWRiYWNrIHdoZW4gc25hcHBpbmcvdW5sYXRjaGluZyBhIGNoYXJnZWQgcmFpbFxuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDE1MCwgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMudHJpZ2dlckdlbnRsZVNob2NrKGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgaWYgKGVudGl0eS5oYXNFKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTbmFwKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZWFtKCk7XG4gICAgICB0aGlzLnRyaWdnZXJXYXJtRmxhcmUoZW50aXR5KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5UmVtb3ZlKCk7XG4gICAgICB0aGlzLnNwYXduU3BhcmtCdXJzdChlbnRpdHkuY29uZmlnLnJhaWxYICsgNjAsIGVudGl0eS5jb25maWcucmFpbFksIDB4OGNjOGZmLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gSGlnaGxpZ2h0IG1hdGNoaW5nIHZvd2VsIHJ1bmUgb24gdGhlIGNlbnRyYWwgc3RvbmUgc2xhYlxuICAgIGNvbnN0IHBhaXIgPSBXT1JEX1BBSVJTW2VudGl0eS5jb25maWcucGFpcklkXTtcbiAgICB0aGlzLnB1bHNlQ2VudHJhbFJ1bmUocGFpci5sZXR0ZXJzWzFdLCBlbnRpdHkuaGFzRSk7XG5cbiAgICAvLyBTZW5kIGEgZ29sZGVuIGVuZXJneSBvcmIgYWxvbmcgdGhlIGNvbmR1aXQgZnJvbSByYWlsIHRvIG9ic3RhY2xlXG4gICAgdGhpcy5zcGF3bkNvbmR1aXRQdWxzZShlbnRpdHkuY29uZHVpdFBhdGgsIGVudGl0eS5oYXNFID8gMHhmZmNiNWMgOiAweDdlYzJmZiwgKCkgPT4ge1xuICAgICAgaWYgKGVudGl0eS5zb2x2ZWQpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U29sdmVkKCk7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMTAwO1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtCdXJzdChlbnRpdHkuY29uZmlnLm9ic3RhY2xlWCwgZW50aXR5LmNvbmZpZy5vYnN0YWNsZVkgLSA4LCAweGZmZTI3YSwgMTgpO1xuICAgICAgICB0aGlzLnVpLnNldENsdWUoZW50aXR5LmNvbmZpZy5jbHVlU29sdmVkKTtcbiAgICAgICAgdGhpcy5iaXJkU3RhdGUgPSAnY2hpcnAnO1xuICAgICAgICB0aGlzLmJpcmRDaGlycFRpbWVyID0gMC41NTtcbiAgICAgICAgdGhpcy5wbGF5QmlyZEFuaW0oJ2JpcmRfY2hpcnAnKTtcbiAgICAgICAgdGhpcy5iaXJkVGFyZ2V0ID0ge1xuICAgICAgICAgIHg6IGVudGl0eS5jb25maWcub2JzdGFjbGVYICsgNzAsXG4gICAgICAgICAgeTogZW50aXR5LmNvbmZpZy5vYnN0YWNsZVkgLSA1OCxcbiAgICAgICAgfTtcbiAgICAgICAgdGhpcy5jaGVja1N0YWdlQ2xlYXIoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudWkuc2V0Q2x1ZShlbnRpdHkuY29uZmlnLmNsdWVVbnNvbHZlZCk7XG4gICAgICB9XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVmcmVzaFJhaWxWaXN1YWxzKGVudGl0eSwgIWluc3RhbnQpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuXG4gICAgLy8gSWYgaW5zdGFudCAoZS5nLiBhdXRvbWF0ZWQgcHJvYmUgdmlhIHdpbmRvdy5nYW1lLnRvZ2dsZVJhaWwpLCBldmFsdWF0ZSBjbGVhciBpbW1lZGlhdGVseVxuICAgIGlmIChpbnN0YW50KSB7XG4gICAgICBpZiAoZW50aXR5LnNvbHZlZCkge1xuICAgICAgICB0aGlzLnNjb3JlICs9IDEwMDtcbiAgICAgIH1cbiAgICAgIHRoaXMuY2hlY2tTdGFnZUNsZWFyKCk7XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB9XG5cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFJhaWxWaXN1YWxzKGVudGl0eTogUmFpbEVudGl0eSwgYW5pbWF0ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHBhaXIgPSBXT1JEX1BBSVJTW2VudGl0eS5jb25maWcucGFpcklkXTtcbiAgICBjb25zdCB0aWxlWHMgPSBbLTg4LCAtNDIsIDRdO1xuXG4gICAgLy8gVXBkYXRlIENWQyBsZXR0ZXIgdGlsZSBib3hlc1xuICAgIGVudGl0eS5sZXR0ZXJCb3hlcy5mb3JFYWNoKChib3gsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdHggPSB0aWxlWHNbaWR4XTtcbiAgICAgIGJveC5jbGVhcigpO1xuICAgICAgY29uc3QgaXNWb3dlbCA9IGlkeCA9PT0gMTtcbiAgICAgIGlmIChpc1Zvd2VsICYmIGVudGl0eS5oYXNFKSB7XG4gICAgICAgIC8vIFdhcm0gZ2xvd2luZyBsb25nLXZvd2VsIGhpZ2hsaWdodFxuICAgICAgICBib3guZmlsbFN0eWxlKDB4NGEyZjBlLCAxKTtcbiAgICAgICAgYm94LmZpbGxSb3VuZGVkUmVjdCh0eCAtIDIwLCAtMjQsIDQwLCA0OCwgOCk7XG4gICAgICAgIGJveC5saW5lU3R5bGUoMi41LCAweGZmZDI2MiwgMSk7XG4gICAgICAgIGJveC5zdHJva2VSb3VuZGVkUmVjdCh0eCAtIDIwLCAtMjQsIDQwLCA0OCwgOCk7XG4gICAgICB9IGVsc2UgaWYgKGlzVm93ZWwpIHtcbiAgICAgICAgLy8gQ29vbCBjcmlzcCBzaG9ydC12b3dlbCBoaWdobGlnaHRcbiAgICAgICAgYm94LmZpbGxTdHlsZSgweDFjMmI0YSwgMSk7XG4gICAgICAgIGJveC5maWxsUm91bmRlZFJlY3QodHggLSAyMCwgLTI0LCA0MCwgNDgsIDgpO1xuICAgICAgICBib3gubGluZVN0eWxlKDIsIDB4ODBiZmZmLCAwLjkpO1xuICAgICAgICBib3guc3Ryb2tlUm91bmRlZFJlY3QodHggLSAyMCwgLTI0LCA0MCwgNDgsIDgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYm94LmZpbGxTdHlsZSgweDIzMjg0MiwgMSk7XG4gICAgICAgIGJveC5maWxsUm91bmRlZFJlY3QodHggLSAyMCwgLTI0LCA0MCwgNDgsIDgpO1xuICAgICAgICBib3gubGluZVN0eWxlKDEuNSwgMHg2ZjdlYTgsIDAuNyk7XG4gICAgICAgIGJveC5zdHJva2VSb3VuZGVkUmVjdCh0eCAtIDIwLCAtMjQsIDQwLCA0OCwgOCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBlbnRpdHkudm93ZWxUZXh0LnNldENvbG9yKGVudGl0eS5oYXNFID8gJyNmZmUyODUnIDogJyNhOWQ2ZmYnKTtcblxuICAgIC8vIFVwZGF0ZSBQaG9uZXRpYyBBcmMgZnJvbSBzaWxlbnQgJ2UnICgrNDgpIGN1cnZpbmcgYmFjayB0byBtaWRkbGUgdm93ZWwgKC00MilcbiAgICBlbnRpdHkucGhvbmV0aWNBcmMuY2xlYXIoKTtcbiAgICBpZiAoZW50aXR5Lmhhc0UpIHtcbiAgICAgIGNvbnN0IGN1cnZlID0gbmV3IFBoYXNlci5DdXJ2ZXMuUXVhZHJhdGljQmV6aWVyKFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMig0OCwgLTI0KSxcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoMywgLTY0KSxcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoLTQyLCAtMjYpXG4gICAgICApO1xuICAgICAgZW50aXR5LnBob25ldGljQXJjLmxpbmVTdHlsZSg1LCAweGZmYWEyYiwgMC4zMik7XG4gICAgICBjdXJ2ZS5kcmF3KGVudGl0eS5waG9uZXRpY0FyYywgMjQpO1xuICAgICAgZW50aXR5LnBob25ldGljQXJjLmxpbmVTdHlsZSgyLjUsIDB4ZmZlNDhmLCAwLjk4KTtcbiAgICAgIGN1cnZlLmRyYXcoZW50aXR5LnBob25ldGljQXJjLCAyNCk7XG4gICAgICAvLyBBcnJvd2hlYWQgcG9pbnRpbmcgcmlnaHQgb250byB0aGUgbWlkZGxlIHZvd2VsXG4gICAgICBlbnRpdHkucGhvbmV0aWNBcmMuZmlsbFN0eWxlKDB4ZmZlNDhmLCAxKTtcbiAgICAgIGVudGl0eS5waG9uZXRpY0FyYy5maWxsVHJpYW5nbGUoLTQyLCAtMjMsIC0zNCwgLTMzLCAtNDgsIC0zMyk7XG4gICAgfVxuXG4gICAgLy8gRmxvYXRpbmcgcGhvbmV0aWMgc291bmQgcGlsbCBhYm92ZSB0aGUgdm93ZWxcbiAgICBjb25zdCBzb3VuZExhYmVsID0gZW50aXR5Lmhhc0VcbiAgICAgID8gYCR7cGFpci5sb25nV29yZH0gICR7cGFpci5sb25nU291bmR9YFxuICAgICAgOiBgJHtwYWlyLnNob3J0V29yZH0gICR7cGFpci5zaG9ydFNvdW5kfWA7XG4gICAgZW50aXR5LnNvdW5kUGlsbFRleHQuc2V0VGV4dChzb3VuZExhYmVsKTtcbiAgICBlbnRpdHkuc291bmRQaWxsVGV4dC5zZXRDb2xvcihlbnRpdHkuaGFzRSA/ICcjZmZlNjk5JyA6ICcjYzJlMGZmJyk7XG5cbiAgICBlbnRpdHkuc291bmRQaWxsQmcuY2xlYXIoKTtcbiAgICBjb25zdCBwaWxsVyA9IE1hdGgubWF4KDgyLCBlbnRpdHkuc291bmRQaWxsVGV4dC53aWR0aCArIDE4KTtcbiAgICBlbnRpdHkuc291bmRQaWxsQmcuZmlsbFN0eWxlKGVudGl0eS5oYXNFID8gMHgzYjI0MDkgOiAweDE4MjMzZCwgMC45Mik7XG4gICAgZW50aXR5LnNvdW5kUGlsbEJnLmZpbGxSb3VuZGVkUmVjdCgtNDIgLSBwaWxsVyAvIDIsIC02NywgcGlsbFcsIDI0LCAxMik7XG4gICAgZW50aXR5LnNvdW5kUGlsbEJnLmxpbmVTdHlsZSgxLjUsIGVudGl0eS5oYXNFID8gMHhmZmNiNWMgOiAweDc2YjRmNSwgMC44NSk7XG4gICAgZW50aXR5LnNvdW5kUGlsbEJnLnN0cm9rZVJvdW5kZWRSZWN0KC00MiAtIHBpbGxXIC8gMiwgLTY3LCBwaWxsVywgMjQsIDEyKTtcblxuICAgIC8vIFNsaWRlIHRoZSAnZScgY3J5c3RhbCBpbnRvIHNvY2tldCAobGVmdCkgb3IgcGFya2VkIHNsb3QgKHJpZ2h0KVxuICAgIGNvbnN0IHRhcmdldENyeXN0YWxYID0gZW50aXR5Lmhhc0UgPyBlbnRpdHkuc29ja2V0WCA6IGVudGl0eS5wYXJrZWRYO1xuICAgIGlmIChhbmltYXRlKSB7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBlbnRpdHkuY3J5c3RhbEdyb3VwLFxuICAgICAgICB4OiB0YXJnZXRDcnlzdGFsWCxcbiAgICAgICAgZHVyYXRpb246IDIwMCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgZW50aXR5LmNyeXN0YWxHcm91cC54ID0gdGFyZ2V0Q3J5c3RhbFg7XG4gICAgfVxuICAgIGVudGl0eS5jcnlzdGFsR2xvdy5zZXRBbHBoYShlbnRpdHkuaGFzRSA/IDAuODUgOiAwLjIyKTtcbiAgICBlbnRpdHkuY3J5c3RhbFNwcml0ZS5zZXRBbHBoYShlbnRpdHkuaGFzRSA/IDEgOiAwLjc4KTtcblxuICAgIC8vIE1vcnBoIHRoZSBzcGF3bmVkIG9iamVjdCBzcHJpdGUgKEZyYW1lIDAgPSBzaG9ydCB2b3dlbCwgRnJhbWUgMSA9IHNpbGVudC1lIGxvbmcgdm93ZWwpXG4gICAgZW50aXR5LnNwYXduZWRJdGVtLnNldEZyYW1lKGVudGl0eS5oYXNFID8gMSA6IDApO1xuICAgIGlmIChhbmltYXRlKSB7XG4gICAgICBlbnRpdHkuc3Bhd25lZEl0ZW0uc2V0U2NhbGUoMC4xMik7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBlbnRpdHkuc3Bhd25lZEl0ZW0sXG4gICAgICAgIHNjYWxlWDogMC4yMixcbiAgICAgICAgc2NhbGVZOiAwLjIyLFxuICAgICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBPYnN0YWNsZSBXb3Jrc3RhdGlvbiBSaW5nICYgU3RhdHVzXG4gICAgZW50aXR5Lm9ic3RhY2xlUmluZy5jbGVhcigpO1xuICAgIGlmIChlbnRpdHkuc29sdmVkKSB7XG4gICAgICBlbnRpdHkub2JzdGFjbGVSaW5nLmZpbGxTdHlsZSgweDFmMzMyOCwgMC44OCk7XG4gICAgICBlbnRpdHkub2JzdGFjbGVSaW5nLmZpbGxDaXJjbGUoMCwgLTYsIDUyKTtcbiAgICAgIGVudGl0eS5vYnN0YWNsZVJpbmcubGluZVN0eWxlKDQsIDB4N2RmMmE0LCAwLjk1KTtcbiAgICAgIGVudGl0eS5vYnN0YWNsZVJpbmcuc3Ryb2tlQ2lyY2xlKDAsIC02LCA1Mik7XG4gICAgICBlbnRpdHkub2JzdGFjbGVSaW5nLmxpbmVTdHlsZSgyLCAweGZmZTQ4ZiwgMC43NSk7XG4gICAgICBlbnRpdHkub2JzdGFjbGVSaW5nLnN0cm9rZUNpcmNsZSgwLCAtNiwgNDQpO1xuICAgICAgZW50aXR5Lm9ic3RhY2xlR2xvdy5zZXRBbHBoYSgwLjc1KTtcbiAgICAgIGVudGl0eS5vYnN0YWNsZVN0YXR1c1RleHQuc2V0VGV4dChcbiAgICAgICAgYFx1MjcxMyAke2VudGl0eS5oYXNFID8gcGFpci5sb25nTGFiZWwgOiBwYWlyLnNob3J0TGFiZWx9IFJlYWR5IWBcbiAgICAgICk7XG4gICAgICBlbnRpdHkub2JzdGFjbGVTdGF0dXNUZXh0LnNldENvbG9yKCcjOWJmN2I4Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGVudGl0eS5vYnN0YWNsZVJpbmcuZmlsbFN0eWxlKDB4MWExZTM2LCAwLjkpO1xuICAgICAgZW50aXR5Lm9ic3RhY2xlUmluZy5maWxsQ2lyY2xlKDAsIC02LCA1Mik7XG4gICAgICBlbnRpdHkub2JzdGFjbGVSaW5nLmxpbmVTdHlsZSgzLCAweGM4OTY0MywgMC44KTtcbiAgICAgIGVudGl0eS5vYnN0YWNsZVJpbmcuc3Ryb2tlQ2lyY2xlKDAsIC02LCA1Mik7XG4gICAgICBlbnRpdHkub2JzdGFjbGVHbG93LnNldEFscGhhKDAuMik7XG4gICAgICBlbnRpdHkub2JzdGFjbGVTdGF0dXNUZXh0LnNldFRleHQoZW50aXR5LmNvbmZpZy5vYnN0YWNsZU5lZWRIaW50KTtcbiAgICAgIGVudGl0eS5vYnN0YWNsZVN0YXR1c1RleHQuc2V0Q29sb3IoJyNmZmQ0OGEnKTtcbiAgICB9XG5cbiAgICAvLyBSZWRyYXcgZ2xvd2luZyBicmFzcyBjb25kdWl0IHBpcGVcbiAgICB0aGlzLmRyYXdDb25kdWl0KGVudGl0eSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb25kdWl0KGVudGl0eTogUmFpbEVudGl0eSk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSBlbnRpdHkuY29uZHVpdEdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFBpcGUgZnJvbSBDZW50cmFsIFJ1bmUgU2xhYiB0byBSYWlsXG4gICAgZy5saW5lU3R5bGUoOCwgMHgyNjIxMWMsIDAuODUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oZW50aXR5LnNsYWJUb1JhaWxQYXRoWzBdLngsIGVudGl0eS5zbGFiVG9SYWlsUGF0aFswXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IGVudGl0eS5zbGFiVG9SYWlsUGF0aC5sZW5ndGg7IGkrKykge1xuICAgICAgZy5saW5lVG8oZW50aXR5LnNsYWJUb1JhaWxQYXRoW2ldLngsIGVudGl0eS5zbGFiVG9SYWlsUGF0aFtpXS55KTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICBjb25zdCBzbGFiUGlwZUNvbG9yID0gZW50aXR5LnNvbHZlZCA/IDB4ZmZjZjYzIDogZW50aXR5Lmhhc0UgPyAweGQ5OTgzOCA6IDB4NTY2NDhjO1xuICAgIGcubGluZVN0eWxlKDMsIHNsYWJQaXBlQ29sb3IsIGVudGl0eS5zb2x2ZWQgPyAwLjk1IDogMC42NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhlbnRpdHkuc2xhYlRvUmFpbFBhdGhbMF0ueCwgZW50aXR5LnNsYWJUb1JhaWxQYXRoWzBdLnkpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgZW50aXR5LnNsYWJUb1JhaWxQYXRoLmxlbmd0aDsgaSsrKSB7XG4gICAgICBnLmxpbmVUbyhlbnRpdHkuc2xhYlRvUmFpbFBhdGhbaV0ueCwgZW50aXR5LnNsYWJUb1JhaWxQYXRoW2ldLnkpO1xuICAgIH1cbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIFBpcGUgZnJvbSBSYWlsIGRvd24gdG8gT2JzdGFjbGUgV29ya3N0YXRpb25cbiAgICBnLmxpbmVTdHlsZSgxMCwgMHgyMjFkMTgsIDAuOSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhlbnRpdHkuY29uZHVpdFBhdGhbMF0ueCwgZW50aXR5LmNvbmR1aXRQYXRoWzBdLnkpO1xuICAgIGcubGluZVRvKGVudGl0eS5jb25kdWl0UGF0aFsxXS54LCBlbnRpdHkuY29uZHVpdFBhdGhbMV0ueSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICBjb25zdCBvYnNQaXBlQ29sb3IgPSBlbnRpdHkuc29sdmVkID8gMHg3ZGYyYTQgOiBlbnRpdHkuaGFzRSA/IDB4ZmZiZjRkIDogMHg2Mjc0YTM7XG4gICAgZy5saW5lU3R5bGUoNCwgb2JzUGlwZUNvbG9yLCBlbnRpdHkuc29sdmVkID8gMC45NSA6IDAuNzIpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oZW50aXR5LmNvbmR1aXRQYXRoWzBdLngsIGVudGl0eS5jb25kdWl0UGF0aFswXS55KTtcbiAgICBnLmxpbmVUbyhlbnRpdHkuY29uZHVpdFBhdGhbMV0ueCwgZW50aXR5LmNvbmR1aXRQYXRoWzFdLnkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgLy8gPT09PT0gV0FSTSBGTEFSRSBWRlgsIFJVTkUgU0xBQiAmIEdFTlRMRSBTSE9DSyA9PT09PVxuXG4gIHByaXZhdGUgdHJpZ2dlcldhcm1GbGFyZShlbnRpdHk6IFJhaWxFbnRpdHkpOiB2b2lkIHtcbiAgICAvLyBCcmlnaHQgYW1iZXIgZmxhc2ggcmlwcGxpbmcgZG93biB0aGUgcmFpbCBmcm9tIHJpZ2h0ICgnZScpIHRvIGxlZnQgKHZvd2VsKVxuICAgIGVudGl0eS5mbGFyZUJhci5zZXRBbHBoYSgwLjg1KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogZW50aXR5LmZsYXJlQmFyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogNDIwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgLy8gVHJhdmVsaW5nIGFtYmVyIHNwYXJrbGUgd2F2ZSBmcm9tICdlJyBzb2NrZXQgYmFjayB0byB0aGUgbWlkZGxlIHZvd2VsXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IGVudGl0eS5jb25maWcucmFpbFggKyA0OCAtIGkgKiAxNjtcbiAgICAgIGNvbnN0IHN0YXJ0WSA9IGVudGl0eS5jb25maWcucmFpbFkgKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xMiwgMTIpO1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKGkgKiAzNSwgKCkgPT4ge1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtCdXJzdChzdGFydFgsIHN0YXJ0WSwgMHhmZmQ1NmIsIDQpO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwdWxzZUNlbnRyYWxSdW5lKHZvd2VsOiBWb3dlbExldHRlciwgaXNMb25nOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5ydW5lV2F2ZVJhZGl1cyA9IDI0O1xuICAgIHRoaXMucnVuZVdhdmVBbHBoYSA9IDAuODU7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMucnVuZVNsYWJHbG93LFxuICAgICAgc2NhbGVYOiAzLjEsXG4gICAgICBzY2FsZVk6IDMuMSxcbiAgICAgIGFscGhhOiAwLjcsXG4gICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgY29uc3QgdHh0ID0gdGhpcy5ydW5lTGV0dGVySGlnaGxpZ2h0c1t2b3dlbF07XG4gICAgaWYgKHR4dCkge1xuICAgICAgdHh0LnNldENvbG9yKGlzTG9uZyA/ICcjZmZmNmM0JyA6ICcjOWVkNGZmJyk7XG4gICAgICB0eHQuc2V0QWxwaGEoMCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0eHQsXG4gICAgICAgIGFscGhhOiAxLFxuICAgICAgICBzY2FsZVg6IDEuNTUsXG4gICAgICAgIHNjYWxlWTogMS41NSxcbiAgICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbW1lclJ1bmVTbGFiKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVJ1bmVIYW1tZXIoKTtcbiAgICB0aGlzLnJ1bmVXYXZlUmFkaXVzID0gMTg7XG4gICAgdGhpcy5ydW5lV2F2ZUFscGhhID0gMC45NTtcbiAgICB0aGlzLnNwYXduU3BhcmtCdXJzdChSVU5FX1NMQUJfUE9TLngsIFJVTkVfU0xBQl9QT1MueSAtIDEwLCAweGZmZDY3MCwgMTQpO1xuICAgIHRoaXMuY2hpcnBDbHVlKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHZW50bGVTaG9jayhwbGF5U2Z4OiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2hvY2tDb29sZG93biA+IDApIHJldHVybjtcbiAgICB0aGlzLnNob2NrVGltZXIgPSAwLjI2O1xuICAgIHRoaXMuc2hvY2tDb29sZG93biA9IDAuNjU7XG4gICAgaWYgKHBsYXlTZngpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNob2NrKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFNvZnQgZmVlZGJhY2sgdGluZ2xlIHdoZW4gc25hcHBpbmcgYSBjaGFyZ2VkIHJhaWxcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNob2NrKCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGxheWVyU3RhdGUgIT09ICdzaG9jaycpIHtcbiAgICAgIHRoaXMucGxheWVyU3RhdGUgPSAnc2hvY2snO1xuICAgICAgdGhpcy5hY3Rpb25Mb2NrVGltZXIgPSAwLjM7XG4gICAgICB0aGlzLnBsYXlQbGF5ZXJBbmltKCdhcHByZW50aWNlX3Nob2NrJyk7XG4gICAgfVxuXG4gICAgdGhpcy5zcGF3blNwYXJrQnVyc3QodGhpcy5wbGF5ZXIueCwgdGhpcy5wbGF5ZXIueSAtIDM0LCAweDk5ZTZmZiwgOCk7XG4gICAgdGhpcy5zcGF3blNwYXJrQnVyc3QodGhpcy5wbGF5ZXIueCwgdGhpcy5wbGF5ZXIueSAtIDM0LCAweGZmZDU3MCwgNik7XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgIT09ICd1bmRlZmluZWQnICYmIG5hdmlnYXRvci52aWJyYXRlKSB7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZSgxNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRpbnQ6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCwgeSwgdGludCA9PT0gMHg5OWU2ZmYgPyAnZ2xvd19jeWFuJyA6ICdnbG93X3NwYXJrJylcbiAgICAgICAgLnNldFNjYWxlKFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjM1LCAwLjg1KSlcbiAgICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAgIC5zZXREZXB0aCg0NSk7XG4gICAgICBjb25zdCBhbmdsZSA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMik7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDIyLCA2OCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzcCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGVYOiAwLjA4LFxuICAgICAgICBzY2FsZVk6IDAuMDgsXG4gICAgICAgIGR1cmF0aW9uOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKDMwMCwgNTYwKSxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBzcC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ29uZHVpdFB1bHNlKFxuICAgIHBvaW50czogUGhhc2VyLk1hdGguVmVjdG9yMltdLFxuICAgIHRpbnQ6IG51bWJlcixcbiAgICBvbkFycml2ZT86ICgpID0+IHZvaWRcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShwb2ludHNbMF0ueCwgcG9pbnRzWzBdLnksIHRpbnQgPT09IDB4N2VjMmZmID8gJ2dsb3dfY3lhbicgOiAnZ2xvd19hbWJlcicpXG4gICAgICAuc2V0U2NhbGUoMC41MilcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldERlcHRoKDIyKTtcbiAgICB0aGlzLmNvbmR1aXRQdWxzZXMucHVzaCh7XG4gICAgICBzcHJpdGUsXG4gICAgICBwb2ludHMsXG4gICAgICB0OiAwLFxuICAgICAgc3BlZWQ6IDIuOCxcbiAgICAgIG9uQXJyaXZlLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVJbnRlcmFjdEtleSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3N0YWdlY2xlYXInIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLm5leHRTdGFnZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgLy8gQ2hlY2sgcHJveGltaXR5IHRvIG5lYXJlc3Qgd29yZCByYWlsIGZpcnN0XG4gICAgbGV0IGJlc3RSYWlsOiBSYWlsRW50aXR5IHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gMTc1O1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJhaWxzKSB7XG4gICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihcbiAgICAgICAgdGhpcy5wbGF5ZXIueCxcbiAgICAgICAgdGhpcy5wbGF5ZXIueSxcbiAgICAgICAgci5jb25maWcucmFpbFgsXG4gICAgICAgIHIuY29uZmlnLnJhaWxZICsgMjBcbiAgICAgICk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdFJhaWwgPSByO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChiZXN0UmFpbCkge1xuICAgICAgdGhpcy50b2dnbGVSYWlsKGJlc3RSYWlsLCBmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gT3RoZXJ3aXNlIGNoZWNrIHByb3hpbWl0eSB0byBjZW50cmFsIFJ1bmUgU2xhYlxuICAgIGNvbnN0IHNsYWJEaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihcbiAgICAgIHRoaXMucGxheWVyLngsXG4gICAgICB0aGlzLnBsYXllci55LFxuICAgICAgUlVORV9TTEFCX1BPUy54LFxuICAgICAgUlVORV9TTEFCX1BPUy55XG4gICAgKTtcbiAgICBpZiAoc2xhYkRpc3QgPCAxNDUpIHtcbiAgICAgIHRoaXMuaGFtbWVyUnVuZVNsYWIoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBGYWxsYmFjazogYXNrIEJyYXNzIEJpcmQgZm9yIGEgY2x1ZVxuICAgIHRoaXMuY2hpcnBDbHVlKCk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrU3RhZ2VDbGVhcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGFnZUNsZWFyU2NoZWR1bGVkIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5yYWlscy5sZW5ndGggPiAwICYmIHRoaXMucmFpbHMuZXZlcnkoKHIpID0+IHIuc29sdmVkKSkge1xuICAgICAgdGhpcy5zdGFnZUNsZWFyU2NoZWR1bGVkID0gdHJ1ZTtcbiAgICAgIGNvbnN0IHN0YWdlID0gU1RBR0VTW3RoaXMuc3RhZ2VJbmRleF07XG4gICAgICBjb25zdCBpc0ZpbmFsID0gdGhpcy5zdGFnZUluZGV4ICsgMSA+PSBTVEFHRVMubGVuZ3RoO1xuICAgICAgdGhpcy5zY29yZSArPSAyMDA7XG5cbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg2NTAsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U3RhZ2VDbGVhcigpO1xuICAgICAgICB0aGlzLnNjcmVlbiA9IGlzRmluYWwgPyAnZ2FtZW92ZXInIDogJ3N0YWdlY2xlYXInO1xuICAgICAgICB0aGlzLnVpLnNob3dTdGFnZUNsZWFyKHN0YWdlLCBpc0ZpbmFsLCB0aGlzLnNjb3JlKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY0h1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFnZSA9IFNUQUdFU1t0aGlzLnN0YWdlSW5kZXhdO1xuICAgIGNvbnN0IHNvbHZlZENvdW50ID0gdGhpcy5yYWlscy5maWx0ZXIoKHIpID0+IHIuc29sdmVkKS5sZW5ndGg7XG4gICAgY29uc3QgYWN0aXZlQ3J5c3RhbHMgPSB0aGlzLnJhaWxzLmZpbHRlcigocikgPT4gci5oYXNFKS5sZW5ndGg7XG4gICAgdGhpcy51aS51cGRhdGVTdGFnZUh1ZChzdGFnZSwgc29sdmVkQ291bnQsIGFjdGl2ZUNyeXN0YWxzKTtcbiAgfVxuXG4gIC8vID09PT09IE1BSU4gVVBEQVRFIExPT1AgPT09PT1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YU1zIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgLy8gVXBkYXRlIGFtYmllbnQgZHVzdCBzcGFya2xlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmR1c3RNb3Rlcykge1xuICAgICAgbS5zcHJpdGUueCArPSBtLnZ4ICogZHQ7XG4gICAgICBtLnNwcml0ZS55ICs9IG0udnkgKiBkdDtcbiAgICAgIGlmIChtLnNwcml0ZS55IDwgNTQpIHtcbiAgICAgICAgbS5zcHJpdGUueSA9IFdPUkxEX0hFSUdIVCAtIDY0O1xuICAgICAgICBtLnNwcml0ZS54ID0gUGhhc2VyLk1hdGguQmV0d2Vlbig2MCwgV09STERfV0lEVEggLSA2MCk7XG4gICAgICB9XG4gICAgICBpZiAobS5zcHJpdGUueCA8IDQ4KSBtLnNwcml0ZS54ID0gV09STERfV0lEVEggLSA1MjtcbiAgICAgIGlmIChtLnNwcml0ZS54ID4gV09STERfV0lEVEggLSA0OCkgbS5zcHJpdGUueCA9IDUyO1xuICAgICAgbS5zcHJpdGUuc2V0QWxwaGEobS5iYXNlQWxwaGEgKiAoMC42NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjIgKyBtLnBoYXNlKSkpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBjZW50cmFsIHJ1bmUgc2xhYiBzaG9ja3dhdmUgcmluZ1xuICAgIHRoaXMucnVuZVdhdmVHcmFwaGljcy5jbGVhcigpO1xuICAgIGlmICh0aGlzLnJ1bmVXYXZlQWxwaGEgPiAwLjAxKSB7XG4gICAgICB0aGlzLnJ1bmVXYXZlUmFkaXVzICs9IDIxMCAqIGR0O1xuICAgICAgdGhpcy5ydW5lV2F2ZUFscGhhID0gTWF0aC5tYXgoMCwgdGhpcy5ydW5lV2F2ZUFscGhhIC0gMS40NSAqIGR0KTtcbiAgICAgIHRoaXMucnVuZVdhdmVHcmFwaGljcy5saW5lU3R5bGUoNCwgMHhmZmQ1NmIsIHRoaXMucnVuZVdhdmVBbHBoYSk7XG4gICAgICB0aGlzLnJ1bmVXYXZlR3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKFJVTkVfU0xBQl9QT1MueCwgUlVORV9TTEFCX1BPUy55LCB0aGlzLnJ1bmVXYXZlUmFkaXVzKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgdHJhdmVsaW5nIGNvbmR1aXQgZW5lcmd5IHB1bHNlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNvbmR1aXRQdWxzZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmNvbmR1aXRQdWxzZXNbaV07XG4gICAgICBwLnQgKz0gcC5zcGVlZCAqIGR0O1xuICAgICAgaWYgKHAudCA+PSAxKSB7XG4gICAgICAgIHAuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5jb25kdWl0UHVsc2VzLnNwbGljZShpLCAxKTtcbiAgICAgICAgcC5vbkFycml2ZT8uKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBzdGFydCA9IHAucG9pbnRzWzBdO1xuICAgICAgICBjb25zdCBlbmQgPSBwLnBvaW50c1twLnBvaW50cy5sZW5ndGggLSAxXTtcbiAgICAgICAgcC5zcHJpdGUueCA9IFBoYXNlci5NYXRoLkxpbmVhcihzdGFydC54LCBlbmQueCwgcC50KTtcbiAgICAgICAgcC5zcHJpdGUueSA9IFBoYXNlci5NYXRoLkxpbmVhcihzdGFydC55LCBlbmQueSwgcC50KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBHZW50bGUgaG92ZXIgYm9iIG9uIHNwYXduZWQgaXRlbXMgJiBzdWJ0bGUgZ2xvdyBwdWxzZVxuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnJhaWxzKSB7XG4gICAgICByLnNwYXduZWRJdGVtLnkgPSAtOCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuNiArIHIuaW5kZXggKiAxLjQpICogMy41O1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBwbGF5ZXIgbW92ZW1lbnQgJiBnZW50bGUgc2hvY2sgcGF1c2VcbiAgICB0aGlzLnVwZGF0ZVBsYXllcihkdCk7XG5cbiAgICAvLyBVcGRhdGUgQnJhc3MgQmlyZCBjb21wYW5pb24gZm9sbG93aW5nIHNtb290aGx5XG4gICAgdGhpcy51cGRhdGVCaXJkKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGxheWVyKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaG9ja1RpbWVyID4gMCkgdGhpcy5zaG9ja1RpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zaG9ja1RpbWVyIC0gZHQpO1xuICAgIGlmICh0aGlzLnNob2NrQ29vbGRvd24gPiAwKSB0aGlzLnNob2NrQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLnNob2NrQ29vbGRvd24gLSBkdCk7XG4gICAgaWYgKHRoaXMuYWN0aW9uTG9ja1RpbWVyID4gMCkgdGhpcy5hY3Rpb25Mb2NrVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmFjdGlvbkxvY2tUaW1lciAtIGR0KTtcblxuICAgIGxldCB2eCA9IDA7XG4gICAgbGV0IHZ5ID0gMDtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAvLyBLZXlib2FyZCBpbnB1dFxuICAgICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlzPy5hLmlzRG93bikgdnggLT0gMTtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnM/LnJpZ2h0LmlzRG93biB8fCB0aGlzLmtleXM/LmQuaXNEb3duKSB2eCArPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycz8udXAuaXNEb3duIHx8IHRoaXMua2V5cz8udy5pc0Rvd24pIHZ5IC09IDE7XG4gICAgICBpZiAodGhpcy5jdXJzb3JzPy5kb3duLmlzRG93biB8fCB0aGlzLmtleXM/LnMuaXNEb3duKSB2eSArPSAxO1xuXG4gICAgICAvLyBIYXJkd2FyZSBHYW1lcGFkIHN1cHBvcnRcbiAgICAgIGNvbnN0IHBhZHMgPSB0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgICAgaWYgKHBhZCkge1xuICAgICAgICBjb25zdCBheCA9IE1hdGguYWJzKHBhZC5heGVzWzBdID8/IDApID4gMC4yID8gcGFkLmF4ZXNbMF0gOiAwO1xuICAgICAgICBjb25zdCBheSA9IE1hdGguYWJzKHBhZC5heGVzWzFdID8/IDApID4gMC4yID8gcGFkLmF4ZXNbMV0gOiAwO1xuICAgICAgICB2eCArPSBheDtcbiAgICAgICAgdnkgKz0gYXk7XG4gICAgICAgIGNvbnN0IGFQcmVzc2VkID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCk7XG4gICAgICAgIGlmIChhUHJlc3NlZCAmJiAhdGhpcy5nYW1lcGFkSW50ZXJhY3RMYXRjaCkge1xuICAgICAgICAgIHRoaXMuaGFuZGxlSW50ZXJhY3RLZXkoKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmdhbWVwYWRJbnRlcmFjdExhdGNoID0gYVByZXNzZWQ7XG4gICAgICAgIGNvbnN0IHlQcmVzc2VkID0gQm9vbGVhbihwYWQuYnV0dG9uc1szXT8ucHJlc3NlZCk7XG4gICAgICAgIGlmICh5UHJlc3NlZCAmJiAhdGhpcy5nYW1lcGFkQ2x1ZUxhdGNoKSB7XG4gICAgICAgICAgdGhpcy5jaGlycENsdWUoKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmdhbWVwYWRDbHVlTGF0Y2ggPSB5UHJlc3NlZDtcbiAgICAgIH1cblxuICAgICAgaWYgKHZ4ICE9PSAwIHx8IHZ5ICE9PSAwKSB7XG4gICAgICAgIHRoaXMud2Fsa1RhcmdldCA9IG51bGw7XG4gICAgICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QodngsIHZ5KTtcbiAgICAgICAgdnggPSAodnggLyBsZW4pICogUExBWUVSX1NQRUVEO1xuICAgICAgICB2eSA9ICh2eSAvIGxlbikgKiBQTEFZRVJfU1BFRUQ7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMud2Fsa1RhcmdldCkge1xuICAgICAgICBjb25zdCBkeCA9IHRoaXMud2Fsa1RhcmdldC54IC0gdGhpcy5wbGF5ZXIueDtcbiAgICAgICAgY29uc3QgZHkgPSB0aGlzLndhbGtUYXJnZXQueSAtIHRoaXMucGxheWVyLnk7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICAgIGlmIChkaXN0IDw9IDEwKSB7XG4gICAgICAgICAgY29uc3QgY2IgPSB0aGlzLndhbGtUYXJnZXQub25BcnJpdmU7XG4gICAgICAgICAgdGhpcy53YWxrVGFyZ2V0ID0gbnVsbDtcbiAgICAgICAgICBjYj8uKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdnggPSAoZHggLyBkaXN0KSAqIFBMQVlFUl9TUEVFRDtcbiAgICAgICAgICB2eSA9IChkeSAvIGRpc3QpICogUExBWUVSX1NQRUVEO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gR2VudGxlIHNob2NrIGJyaWVmbHkgcGF1c2VzIHNsaWRpbmcvbW92ZW1lbnQgc3BlZWQhXG4gICAgaWYgKHRoaXMuc2hvY2tUaW1lciA+IDApIHtcbiAgICAgIHZ4ICo9IDAuMTI7XG4gICAgICB2eSAqPSAwLjEyO1xuICAgIH1cblxuICAgIHRoaXMucGxheWVyLnNldFZlbG9jaXR5KHZ4LCB2eSk7XG5cbiAgICAvLyBLZWVwIHBsYXllciBzbW9vdGhseSBwdXNoZWQgb3V0c2lkZSBjZW50cmFsIHN0b25lIFJ1bmUgU2xhYiBlbGxpcHNlXG4gICAgY29uc3QgZHhTbGFiID0gdGhpcy5wbGF5ZXIueCAtIFJVTkVfU0xBQl9QT1MueDtcbiAgICBjb25zdCBkeVNsYWIgPSB0aGlzLnBsYXllci55IC0gUlVORV9TTEFCX1BPUy55O1xuICAgIGNvbnN0IHNsYWJEaXN0ID0gTWF0aC5oeXBvdChkeFNsYWIsIGR5U2xhYik7XG4gICAgY29uc3QgbWluU2xhYkRpc3QgPSA4ODtcbiAgICBpZiAoc2xhYkRpc3QgPiAwLjAwMSAmJiBzbGFiRGlzdCA8IG1pblNsYWJEaXN0KSB7XG4gICAgICB0aGlzLnBsYXllci54ID0gUlVORV9TTEFCX1BPUy54ICsgKGR4U2xhYiAvIHNsYWJEaXN0KSAqIG1pblNsYWJEaXN0O1xuICAgICAgdGhpcy5wbGF5ZXIueSA9IFJVTkVfU0xBQl9QT1MueSArIChkeVNsYWIgLyBzbGFiRGlzdCkgKiBtaW5TbGFiRGlzdDtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc2hhZG93IGFuZCBoYW5kaGVsZCBsYW50ZXJuIGdsb3dcbiAgICB0aGlzLnBsYXllclNoYWRvdy5zZXRQb3NpdGlvbih0aGlzLnBsYXllci54LCB0aGlzLnBsYXllci55ICsgMik7XG4gICAgY29uc3QgbGFudGVybk9mZnNldFggPSB0aGlzLnBsYXllci5mbGlwWCA/IDIwIDogLTIwO1xuICAgIHRoaXMucGxheWVyTGFudGVybkdsb3cuc2V0UG9zaXRpb24odGhpcy5wbGF5ZXIueCArIGxhbnRlcm5PZmZzZXRYLCB0aGlzLnBsYXllci55IC0gMzQpO1xuICAgIHRoaXMucGxheWVyTGFudGVybkdsb3cuc2V0QWxwaGEoMC40NiArIDAuMSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDUuMikpO1xuXG4gICAgLy8gQW5pbWF0aW9uIHN0YXRlICYgZ2FpdCBzcGVlZCBzeW5jXG4gICAgaWYgKHRoaXMuYWN0aW9uTG9ja1RpbWVyIDw9IDApIHtcbiAgICAgIGNvbnN0IHNwZWVkID0gTWF0aC5oeXBvdCh2eCwgdnkpO1xuICAgICAgaWYgKHNwZWVkID4gMTIpIHtcbiAgICAgICAgaWYgKHZ4IDwgLTgpIHRoaXMucGxheWVyLnNldEZsaXBYKHRydWUpO1xuICAgICAgICBlbHNlIGlmICh2eCA+IDgpIHRoaXMucGxheWVyLnNldEZsaXBYKGZhbHNlKTtcblxuICAgICAgICBpZiAodGhpcy5wbGF5ZXJTdGF0ZSAhPT0gJ3dhbGsnKSB7XG4gICAgICAgICAgdGhpcy5wbGF5ZXJTdGF0ZSA9ICd3YWxrJztcbiAgICAgICAgICB0aGlzLnBsYXlQbGF5ZXJBbmltKCdhcHByZW50aWNlX3dhbGsnKTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBtZXRhID0gdGhpcy5hbmltTWV0YVsnYXBwcmVudGljZV93YWxrJ107XG4gICAgICAgIGNvbnN0IGN5Y2xlID0gbWV0YT8uY3ljbGVTZWNvbmRzID8/IDAuODtcbiAgICAgICAgY29uc3Qgc3RyaWRlID0gbWV0YT8uc3RyaWRlSGVpZ2h0cyA/PyAwLjk7XG4gICAgICAgIGNvbnN0IHJhdGUgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgICAgICAoc3BlZWQgKiBjeWNsZSkgLyAoc3RyaWRlICogUExBWUVSX09OX1NDUkVFTl9IKSxcbiAgICAgICAgICAwLjYsXG4gICAgICAgICAgMi4wXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMucGxheWVyLmFuaW1zLnRpbWVTY2FsZSA9IHJhdGU7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGxheWVyU3RhdGUgIT09ICdpZGxlJykge1xuICAgICAgICB0aGlzLnBsYXllclN0YXRlID0gJ2lkbGUnO1xuICAgICAgICB0aGlzLnBsYXlQbGF5ZXJBbmltKCdhcHByZW50aWNlX2lkbGUnKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUJpcmQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmJpcmRDaGlycFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5iaXJkQ2hpcnBUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuYmlyZENoaXJwVGltZXIgLSBkdCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEdlbnRseSBmb2xsb3cgbmVhciBhcHByZW50aWNlJ3Mgc2hvdWxkZXJcbiAgICAgIHRoaXMuYmlyZFRhcmdldC54ID0gdGhpcy5wbGF5ZXIueCArICh0aGlzLnBsYXllci5mbGlwWCA/IC01NiA6IDU2KTtcbiAgICAgIHRoaXMuYmlyZFRhcmdldC55ID0gdGhpcy5wbGF5ZXIueSAtIDUyO1xuICAgIH1cblxuICAgIGNvbnN0IGR4ID0gdGhpcy5iaXJkVGFyZ2V0LnggLSB0aGlzLmJpcmQueDtcbiAgICBjb25zdCBkeSA9IHRoaXMuYmlyZFRhcmdldC55IC0gdGhpcy5iaXJkLnk7XG4gICAgdGhpcy5iaXJkLnggKz0gZHggKiBNYXRoLm1pbigxLCAzLjggKiBkdCk7XG4gICAgdGhpcy5iaXJkLnkgKz0gZHkgKiBNYXRoLm1pbigxLCAzLjggKiBkdCkgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA0LjIpICogMC4yNTtcblxuICAgIGlmIChkeCA8IC00KSB0aGlzLmJpcmQuc2V0RmxpcFgodHJ1ZSk7XG4gICAgZWxzZSBpZiAoZHggPiA0KSB0aGlzLmJpcmQuc2V0RmxpcFgoZmFsc2UpO1xuXG4gICAgdGhpcy5iaXJkR2xvdy5zZXRQb3NpdGlvbih0aGlzLmJpcmQueCwgdGhpcy5iaXJkLnkgLSAxMCk7XG4gIH1cblxuICAvLyA9PT09PSBERVRFUk1JTklTVElDIFNUQVRFIFNOQVBTSE9UID09PT09XG5cbiAgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3Qgc3RhZ2UgPSBTVEFHRVNbdGhpcy5zdGFnZUluZGV4XSA/PyBTVEFHRVNbMF07XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgc3RhZ2VJbmRleDogdGhpcy5zdGFnZUluZGV4LFxuICAgICAgc3RhZ2VUaXRsZTogc3RhZ2UudGl0bGUsXG4gICAgICBzb2x2ZWRDb3VudDogdGhpcy5yYWlscy5maWx0ZXIoKHIpID0+IHIuc29sdmVkKS5sZW5ndGgsXG4gICAgICB0b3RhbENvdW50OiB0aGlzLnJhaWxzLmxlbmd0aCxcbiAgICAgIGFjdGl2ZUNyeXN0YWxzOiB0aGlzLnJhaWxzLmZpbHRlcigocikgPT4gci5oYXNFKS5sZW5ndGgsXG4gICAgICBtYXhBY3RpdmVDcnlzdGFsczogc3RhZ2UubWF4QWN0aXZlQ3J5c3RhbHMsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnBsYXllcj8ueCA/PyBSVU5FX1NMQUJfUE9TLngpLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMucGxheWVyPy55ID8/IFJVTkVfU0xBQl9QT1MueSksXG4gICAgICAgIHNob2NrZWQ6IHRoaXMuc2hvY2tUaW1lciA+IDAsXG4gICAgICB9LFxuICAgICAgcmFpbHM6IHRoaXMucmFpbHMubWFwKChyKSA9PiB7XG4gICAgICAgIGNvbnN0IHBhaXIgPSBXT1JEX1BBSVJTW3IuY29uZmlnLnBhaXJJZF07XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgaWQ6IHIuY29uZmlnLmlkLFxuICAgICAgICAgIHdvcmQ6IHIuaGFzRSA/IHBhaXIubG9uZ1dvcmQgOiBwYWlyLnNob3J0V29yZCxcbiAgICAgICAgICBoYXNFOiByLmhhc0UsXG4gICAgICAgICAgcmVxdWlyZXNFOiByLmNvbmZpZy5yZXF1aXJlc0UsXG4gICAgICAgICAgc29sdmVkOiByLnNvbHZlZCxcbiAgICAgICAgfTtcbiAgICAgIH0pLFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFN0YWdlQ29uZmlnLCBXb3JkUGFpckRlZiwgV29yZFBhaXJJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgV09STERfV0lEVEggPSAxMjgwO1xuZXhwb3J0IGNvbnN0IFdPUkxEX0hFSUdIVCA9IDcyMDtcbmV4cG9ydCBjb25zdCBSVU5FX1NMQUJfUE9TID0geyB4OiA2NDAsIHk6IDM2MCB9O1xuXG5leHBvcnQgY29uc3QgV09SRF9QQUlSUzogUmVjb3JkPFdvcmRQYWlySWQsIFdvcmRQYWlyRGVmPiA9IHtcbiAga2l0X2tpdGU6IHtcbiAgICBpZDogJ2tpdF9raXRlJyxcbiAgICB0ZXh0dXJlS2V5OiAncGFpcl9raXRfa2l0ZScsXG4gICAgc2hvcnRXb3JkOiAna2l0JyxcbiAgICBsb25nV29yZDogJ2tpdGUnLFxuICAgIGxldHRlcnM6IFsnaycsICdpJywgJ3QnXSxcbiAgICBzaG9ydFNvdW5kOiAnL1x1MDEyRC8nLFxuICAgIGxvbmdTb3VuZDogJy9cdTAxMkIvJyxcbiAgICBzaG9ydExhYmVsOiAnVG9vbCBLaXQnLFxuICAgIGxvbmdMYWJlbDogJ1BhcGVyIEtpdGUnLFxuICB9LFxuICBjYXBfY2FwZToge1xuICAgIGlkOiAnY2FwX2NhcGUnLFxuICAgIHRleHR1cmVLZXk6ICdwYWlyX2NhcF9jYXBlJyxcbiAgICBzaG9ydFdvcmQ6ICdjYXAnLFxuICAgIGxvbmdXb3JkOiAnY2FwZScsXG4gICAgbGV0dGVyczogWydjJywgJ2EnLCAncCddLFxuICAgIHNob3J0U291bmQ6ICcvXHUwMTAzLycsXG4gICAgbG9uZ1NvdW5kOiAnL1x1MDEwMS8nLFxuICAgIHNob3J0TGFiZWw6ICdDbG90aCBDYXAnLFxuICAgIGxvbmdMYWJlbDogJ0Nsb2FrIENhcGUnLFxuICB9LFxuICB0YXBfdGFwZToge1xuICAgIGlkOiAndGFwX3RhcGUnLFxuICAgIHRleHR1cmVLZXk6ICdwYWlyX3RhcF90YXBlJyxcbiAgICBzaG9ydFdvcmQ6ICd0YXAnLFxuICAgIGxvbmdXb3JkOiAndGFwZScsXG4gICAgbGV0dGVyczogWyd0JywgJ2EnLCAncCddLFxuICAgIHNob3J0U291bmQ6ICcvXHUwMTAzLycsXG4gICAgbG9uZ1NvdW5kOiAnL1x1MDEwMS8nLFxuICAgIHNob3J0TGFiZWw6ICdCcmFzcyBUYXAnLFxuICAgIGxvbmdMYWJlbDogJ1NlYWwgVGFwZScsXG4gIH0sXG4gIHR1Yl90dWJlOiB7XG4gICAgaWQ6ICd0dWJfdHViZScsXG4gICAgdGV4dHVyZUtleTogJ3BhaXJfdHViX3R1YmUnLFxuICAgIHNob3J0V29yZDogJ3R1YicsXG4gICAgbG9uZ1dvcmQ6ICd0dWJlJyxcbiAgICBsZXR0ZXJzOiBbJ3QnLCAndScsICdiJ10sXG4gICAgc2hvcnRTb3VuZDogJy9cdTAxNkQvJyxcbiAgICBsb25nU291bmQ6ICcvXHUwMTZCLycsXG4gICAgc2hvcnRMYWJlbDogJ1dhc2ggVHViJyxcbiAgICBsb25nTGFiZWw6ICdMaWdodCBUdWJlJyxcbiAgfSxcbiAgY3ViX2N1YmU6IHtcbiAgICBpZDogJ2N1Yl9jdWJlJyxcbiAgICB0ZXh0dXJlS2V5OiAncGFpcl9jdWJfY3ViZScsXG4gICAgc2hvcnRXb3JkOiAnY3ViJyxcbiAgICBsb25nV29yZDogJ2N1YmUnLFxuICAgIGxldHRlcnM6IFsnYycsICd1JywgJ2InXSxcbiAgICBzaG9ydFNvdW5kOiAnL1x1MDE2RC8nLFxuICAgIGxvbmdTb3VuZDogJy9cdTAxNkIvJyxcbiAgICBzaG9ydExhYmVsOiAnQmVhciBDdWInLFxuICAgIGxvbmdMYWJlbDogJ1J1bmUgQ3ViZScsXG4gIH0sXG4gIHBpbl9waW5lOiB7XG4gICAgaWQ6ICdwaW5fcGluZScsXG4gICAgdGV4dHVyZUtleTogJ3BhaXJfcGluX3BpbmUnLFxuICAgIHNob3J0V29yZDogJ3BpbicsXG4gICAgbG9uZ1dvcmQ6ICdwaW5lJyxcbiAgICBsZXR0ZXJzOiBbJ3AnLCAnaScsICduJ10sXG4gICAgc2hvcnRTb3VuZDogJy9cdTAxMkQvJyxcbiAgICBsb25nU291bmQ6ICcvXHUwMTJCLycsXG4gICAgc2hvcnRMYWJlbDogJ0JyYXNzIFBpbicsXG4gICAgbG9uZ0xhYmVsOiAnUGluZSBUcmVlJyxcbiAgfSxcbiAgY2FuX2NhbmU6IHtcbiAgICBpZDogJ2Nhbl9jYW5lJyxcbiAgICB0ZXh0dXJlS2V5OiAncGFpcl9jYW5fY2FuZScsXG4gICAgc2hvcnRXb3JkOiAnY2FuJyxcbiAgICBsb25nV29yZDogJ2NhbmUnLFxuICAgIGxldHRlcnM6IFsnYycsICdhJywgJ24nXSxcbiAgICBzaG9ydFNvdW5kOiAnL1x1MDEwMy8nLFxuICAgIGxvbmdTb3VuZDogJy9cdTAxMDEvJyxcbiAgICBzaG9ydExhYmVsOiAnT2lsIENhbicsXG4gICAgbG9uZ0xhYmVsOiAnSG9va2VkIENhbmUnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFNUQUdFUzogU3RhZ2VDb25maWdbXSA9IFtcbiAge1xuICAgIGluZGV4OiAwLFxuICAgIHRpdGxlOiAnU3RhZ2UgMTogVGhlIEJyZWV6eSBBdHRpYycsXG4gICAgZ29hbFRleHQ6ICdTbmFwIHRoZSBnbG93aW5nIFwiZVwiIGNyeXN0YWwgb250byBib3RoIHJhaWxzIHRvIHRyYW5zZm9ybSBzaG9ydCB2b3dlbHMgaW50byBsb25nIHZvd2VscyEnLFxuICAgIG1heEFjdGl2ZUNyeXN0YWxzOiAyLFxuICAgIGludHJvQ2x1ZTogJ0NoaXJwISBTaG9ydCBcImlcIiBpbiBcImtpdFwiIHNheXMgL1x1MDEyRC8uIFNuYXAgdGhlIFwiZVwiIGNyeXN0YWwgb24gdG8gbWFrZSBcImtpdGVcIiB3aXRoIGxvbmcgL1x1MDEyQi8hJyxcbiAgICBjbGVhck1lc3NhZ2U6ICdCcmF2byEgU2lsZW50IFwiZVwiIGJlYW1lZCBpdHMgbWFnaWMgdG8gdGhlIG1pZGRsZSB2b3dlbHMgYW5kIGxpdCB0aGUgQXR0aWMgbGFudGVybnMhJyxcbiAgICByYWlsczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3MxX2tpdCcsXG4gICAgICAgIHBhaXJJZDogJ2tpdF9raXRlJyxcbiAgICAgICAgcmFpbFg6IDI5MCxcbiAgICAgICAgcmFpbFk6IDIzNSxcbiAgICAgICAgb2JzdGFjbGVYOiAyOTAsXG4gICAgICAgIG9ic3RhY2xlWTogNDk1LFxuICAgICAgICBzdGFydHNXaXRoRTogZmFsc2UsXG4gICAgICAgIHJlcXVpcmVzRTogdHJ1ZSxcbiAgICAgICAgb2JzdGFjbGVUaXRsZTogJ1dpbmQgQ2hhc20nLFxuICAgICAgICBvYnN0YWNsZU5lZWRIaW50OiAnTmVlZHMgYSBmbHlpbmcgS2l0ZScsXG4gICAgICAgIGNsdWVVbnNvbHZlZDogJ1Nob3J0IFwiaVwiIGluIFwia2l0XCIgc2F5cyAvXHUwMTJELy4gQWRkIHNpbGVudCBcImVcIiBzbyBcImlcIiBzYXlzIGl0cyBuYW1lLCAvXHUwMTJCLywgdG8gc3Bhd24gYSBLSVRFIScsXG4gICAgICAgIGNsdWVTb2x2ZWQ6ICdXaG9vc2ghIFwia2l0XCIgKyBcImVcIiA9IFwia2l0ZVwiIFx1MjAxNCB0aGUga2l0ZSBjYXJyaWVkIHRoZSBsYW50ZXJuIGxpbmUgYWNyb3NzIHRoZSBjaGFzbSEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzMV9jYXAnLFxuICAgICAgICBwYWlySWQ6ICdjYXBfY2FwZScsXG4gICAgICAgIHJhaWxYOiA5OTAsXG4gICAgICAgIHJhaWxZOiAyMzUsXG4gICAgICAgIG9ic3RhY2xlWDogOTkwLFxuICAgICAgICBvYnN0YWNsZVk6IDQ5NSxcbiAgICAgICAgc3RhcnRzV2l0aEU6IGZhbHNlLFxuICAgICAgICByZXF1aXJlc0U6IHRydWUsXG4gICAgICAgIG9ic3RhY2xlVGl0bGU6ICdTaGFkb3cgRHJhZnQnLFxuICAgICAgICBvYnN0YWNsZU5lZWRIaW50OiAnTmVlZHMgYSB3YXJtIENhcGUnLFxuICAgICAgICBjbHVlVW5zb2x2ZWQ6ICdTaG9ydCBcImFcIiBpbiBcImNhcFwiIHNheXMgL1x1MDEwMy8uIFNsaWRlIHNpbGVudCBcImVcIiBvbiB0byBtYWtlIGxvbmcgL1x1MDEwMS8gYW5kIHNwYXduIGEgQ0FQRSEnLFxuICAgICAgICBjbHVlU29sdmVkOiAnQ296eSEgXCJjYXBcIiArIFwiZVwiID0gXCJjYXBlXCIgXHUyMDE0IHRoZSBlbmNoYW50ZWQgY2FwZSBzaGllbGRzIHRoZSBsYW50ZXJuIGZsYW1lIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMSxcbiAgICB0aXRsZTogJ1N0YWdlIDI6IFRoZSBMZWFreSBDb25kdWl0JyxcbiAgICBnb2FsVGV4dDogJ0FkZCBzaWxlbnQgXCJlXCIgd2hlcmUgeW91IG5lZWQgYSBsb25nIHZvd2VsLCBhbmQgUkVNT1ZFIFwiZVwiIHRvIHJldmVydCB0byBhIHNob3J0IHZvd2VsIScsXG4gICAgbWF4QWN0aXZlQ3J5c3RhbHM6IDIsXG4gICAgaW50cm9DbHVlOiAnQ2hpcnAhIFNvbWV0aW1lcyB3ZSBuZWVkIHRvIFBVTEwgc2lsZW50IFwiZVwiIG9mZiB0byBnZXQgYSBzaG9ydCB2b3dlbCBiYWNrIScsXG4gICAgY2xlYXJNZXNzYWdlOiAnU3BsZW5kaWQhIFlvdSBtYXN0ZXJlZCBib3RoIGFkZGluZyBzaWxlbnQgXCJlXCIgKFwidGFwZVwiKSBhbmQgcmVtb3ZpbmcgaXQgKFwidHViXCIpIScsXG4gICAgcmFpbHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzMl90YXAnLFxuICAgICAgICBwYWlySWQ6ICd0YXBfdGFwZScsXG4gICAgICAgIHJhaWxYOiAyOTAsXG4gICAgICAgIHJhaWxZOiAyMzUsXG4gICAgICAgIG9ic3RhY2xlWDogMjkwLFxuICAgICAgICBvYnN0YWNsZVk6IDQ5NSxcbiAgICAgICAgc3RhcnRzV2l0aEU6IGZhbHNlLFxuICAgICAgICByZXF1aXJlc0U6IHRydWUsXG4gICAgICAgIG9ic3RhY2xlVGl0bGU6ICdDcmFja2VkIFBpcGUnLFxuICAgICAgICBvYnN0YWNsZU5lZWRIaW50OiAnTmVlZHMgc2VhbGluZyBUYXBlJyxcbiAgICAgICAgY2x1ZVVuc29sdmVkOiAnU2hvcnQgXCJhXCIgaW4gXCJ0YXBcIiBzYXlzIC9cdTAxMDMvLiBTbmFwIFwiZVwiIG9udG8gXCJ0YXBcIiB0byBtYWtlIGxvbmcgL1x1MDEwMS8gXHUyMDE0IFRBUEUgc2VhbHMgdGhlIHBpcGUhJyxcbiAgICAgICAgY2x1ZVNvbHZlZDogJ1NlYWxlZCB0aWdodCEgXCJ0YXBcIiArIFwiZVwiID0gXCJ0YXBlXCIgcGF0Y2hlZCB0aGUgaGlzc2luZyBzdGVhbSBwaXBlIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3MyX3R1YicsXG4gICAgICAgIHBhaXJJZDogJ3R1Yl90dWJlJyxcbiAgICAgICAgcmFpbFg6IDk5MCxcbiAgICAgICAgcmFpbFk6IDIzNSxcbiAgICAgICAgb2JzdGFjbGVYOiA5OTAsXG4gICAgICAgIG9ic3RhY2xlWTogNDk1LFxuICAgICAgICBzdGFydHNXaXRoRTogdHJ1ZSxcbiAgICAgICAgcmVxdWlyZXNFOiBmYWxzZSxcbiAgICAgICAgb2JzdGFjbGVUaXRsZTogJ0RyaXBwaW5nIEJhc2luJyxcbiAgICAgICAgb2JzdGFjbGVOZWVkSGludDogJ05lZWRzIGEgd2lkZSBUdWInLFxuICAgICAgICBjbHVlVW5zb2x2ZWQ6ICdcInR1YmVcIiBoYXMgbG9uZyAvXHUwMTZCLyBcdTIwMTQgdG9vIG5hcnJvdyEgUHVsbCB0aGUgXCJlXCIgY3J5c3RhbCBPRkYgdG8gcmV2ZXJ0IHRvIHNob3J0IC9cdTAxNkQvIFRVQiEnLFxuICAgICAgICBjbHVlU29sdmVkOiAnU3BsYXNoISBSZW1vdmluZyBcImVcIiByZXZlcnRlZCBcInR1YmVcIiBiYWNrIHRvIFwidHViXCIgdG8gY2F0Y2ggdGhlIGxhbnRlcm4gb2lsIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMixcbiAgICB0aXRsZTogJ1N0YWdlIDM6IFRoZSBSdW5lIFZhdWx0JyxcbiAgICBnb2FsVGV4dDogJ1R1bmUgYWxsIHRocmVlIHdvcmQgY2lyY3VpdHMgYXJvdW5kIHRoZSBSdW5lIFNsYWIgdXNpbmcgYm90aCBzaG9ydCBhbmQgbG9uZyB2b3dlbHMhJyxcbiAgICBtYXhBY3RpdmVDcnlzdGFsczogMyxcbiAgICBpbnRyb0NsdWU6ICdDaGlycCEgVGhyZWUgY2lyY3VpdHMgdG8gdHVuZSEgTGlzdGVuIGNsb3NlbHkgZm9yIHNob3J0IC9cdTAxMDMvLCAvXHUwMTJELywgL1x1MDE2RC8gdnMuIGxvbmcgL1x1MDEwMS8sIC9cdTAxMkIvLCAvXHUwMTZCLyEnLFxuICAgIGNsZWFyTWVzc2FnZTogJ01hcnZlbG91cyEgQWxsIHRocmVlIHZhdWx0IGNpcmN1aXRzIGFyZSBodW1taW5nIGluIGhhcm1vbnkhJyxcbiAgICByYWlsczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3MzX2N1YicsXG4gICAgICAgIHBhaXJJZDogJ2N1Yl9jdWJlJyxcbiAgICAgICAgcmFpbFg6IDI2NSxcbiAgICAgICAgcmFpbFk6IDIxNSxcbiAgICAgICAgb2JzdGFjbGVYOiAyNjUsXG4gICAgICAgIG9ic3RhY2xlWTogNDg1LFxuICAgICAgICBzdGFydHNXaXRoRTogZmFsc2UsXG4gICAgICAgIHJlcXVpcmVzRTogdHJ1ZSxcbiAgICAgICAgb2JzdGFjbGVUaXRsZTogJ1NxdWFyZSBQZWRlc3RhbCcsXG4gICAgICAgIG9ic3RhY2xlTmVlZEhpbnQ6ICdOZWVkcyBhIGhlYXZ5IEN1YmUnLFxuICAgICAgICBjbHVlVW5zb2x2ZWQ6ICdcImN1YlwiIGhhcyBzaG9ydCAvXHUwMTZELy4gU25hcCBzaWxlbnQgXCJlXCIgb24gdG8gbWFrZSBsb25nIC9cdTAxNkIvIFx1MjAxNCBhIGhlYXZ5IENVQkUgdW5sb2NrcyB0aGUgcGVkZXN0YWwhJyxcbiAgICAgICAgY2x1ZVNvbHZlZDogJ0NsdW5rISBcImN1YlwiICsgXCJlXCIgPSBcImN1YmVcIiBwcmVzc2VkIGRvd24gdGhlIGdsb3dpbmcgc3F1YXJlIHJ1bmUgbG9jayEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzM19waW4nLFxuICAgICAgICBwYWlySWQ6ICdwaW5fcGluZScsXG4gICAgICAgIHJhaWxYOiA2NDAsXG4gICAgICAgIHJhaWxZOiAxNjUsXG4gICAgICAgIG9ic3RhY2xlWDogNjQwLFxuICAgICAgICBvYnN0YWNsZVk6IDU2NSxcbiAgICAgICAgc3RhcnRzV2l0aEU6IHRydWUsXG4gICAgICAgIHJlcXVpcmVzRTogZmFsc2UsXG4gICAgICAgIG9ic3RhY2xlVGl0bGU6ICdDbG9ja3dvcmsgR2VhcicsXG4gICAgICAgIG9ic3RhY2xlTmVlZEhpbnQ6ICdOZWVkcyBhIHNtYWxsIFBpbicsXG4gICAgICAgIGNsdWVVbnNvbHZlZDogJ0EgXCJwaW5lXCIgdHJlZSB3b25cXCd0IGZpdCBhIGdlYXIhIFB1bGwgc2lsZW50IFwiZVwiIE9GRiB0byBtYWtlIHNob3J0IC9cdTAxMkQvIFx1MjAxNCBhIGJyYXNzIFBJTiEnLFxuICAgICAgICBjbHVlU29sdmVkOiAnQ2xpY2shIFJlbW92aW5nIFwiZVwiIHR1cm5lZCBcInBpbmVcIiBpbnRvIFwicGluXCIgYW5kIGxvY2tlZCB0aGUgYnJhc3MgZ2VhciEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzM19jYW4nLFxuICAgICAgICBwYWlySWQ6ICdjYW5fY2FuZScsXG4gICAgICAgIHJhaWxYOiAxMDE1LFxuICAgICAgICByYWlsWTogMjE1LFxuICAgICAgICBvYnN0YWNsZVg6IDEwMTUsXG4gICAgICAgIG9ic3RhY2xlWTogNDg1LFxuICAgICAgICBzdGFydHNXaXRoRTogZmFsc2UsXG4gICAgICAgIHJlcXVpcmVzRTogdHJ1ZSxcbiAgICAgICAgb2JzdGFjbGVUaXRsZTogJ0hpZ2ggQ2hhaW4gSG9vaycsXG4gICAgICAgIG9ic3RhY2xlTmVlZEhpbnQ6ICdOZWVkcyBhIGhvb2tlZCBDYW5lJyxcbiAgICAgICAgY2x1ZVVuc29sdmVkOiAnU2hvcnQgXCJhXCIgaW4gXCJjYW5cIiBzYXlzIC9cdTAxMDMvLiBBZGQgc2lsZW50IFwiZVwiIHRvIG1ha2UgbG9uZyAvXHUwMTAxLyBcdTIwMTQgYSBob29rZWQgQ0FORSByZWFjaGVzIHRoZSBjaGFpbiEnLFxuICAgICAgICBjbHVlU29sdmVkOiAnQ2xhbmchIFwiY2FuXCIgKyBcImVcIiA9IFwiY2FuZVwiIHB1bGxlZCB0aGUgY2hhbmRlbGllciBsZXZlciByaWdodCBkb3duIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMyxcbiAgICB0aXRsZTogJ1N0YWdlIDQ6IFRoZSBNYXN0ZXIgTGFudGVybicsXG4gICAgZ29hbFRleHQ6ICdPbmx5IDIgXCJlXCIgY3J5c3RhbHMgY2FuIHBvd2VyIHRoZSByb29tIGF0IG9uY2UhIFJlbW92ZSBcImVcIiBmcm9tIHRoZSB3cm9uZyByYWlsIHRvIHBvd2VyIHRoZSBvdGhlcnMuJyxcbiAgICBtYXhBY3RpdmVDcnlzdGFsczogMixcbiAgICBpbnRyb0NsdWU6ICdDaGlycCEgVGhlIFJ1bmUgU2xhYiBvbmx5IHBvd2VycyAyIFwiZVwiIGNyeXN0YWxzISBQdWxsIFwiZVwiIG9mZiBcImtpdGVcIiBmaXJzdCBzbyB5b3UgaGF2ZSBhIGNyeXN0YWwgdG8gc3BhcmUhJyxcbiAgICBjbGVhck1lc3NhZ2U6ICdNYXN0ZXIgTGFudGVybi1NYWtlciEgWW91IHVubG9ja2VkIGV2ZXJ5IHNpbGVudC1lIGFuZCBzaG9ydC12b3dlbCBjaXJjdWl0IGluIHRoZSB3b3Jrc2hvcCEnLFxuICAgIHJhaWxzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnczRfa2l0JyxcbiAgICAgICAgcGFpcklkOiAna2l0X2tpdGUnLFxuICAgICAgICByYWlsWDogMjY1LFxuICAgICAgICByYWlsWTogMjE1LFxuICAgICAgICBvYnN0YWNsZVg6IDI2NSxcbiAgICAgICAgb2JzdGFjbGVZOiA0ODUsXG4gICAgICAgIHN0YXJ0c1dpdGhFOiB0cnVlLFxuICAgICAgICByZXF1aXJlc0U6IGZhbHNlLFxuICAgICAgICBvYnN0YWNsZVRpdGxlOiAnQnJva2VuIExhbnRlcm4gQm94JyxcbiAgICAgICAgb2JzdGFjbGVOZWVkSGludDogJ05lZWRzIGEgVG9vbCBLaXQnLFxuICAgICAgICBjbHVlVW5zb2x2ZWQ6ICdUaGUgbGFudGVybiBib3ggbmVlZHMgYSBzaG9ydC12b3dlbCB0b29sIEtJVCEgUHVsbCBzaWxlbnQgXCJlXCIgT0ZGIFwia2l0ZVwiIHRvIGZyZWUgdXAgYSBjcnlzdGFsIScsXG4gICAgICAgIGNsdWVTb2x2ZWQ6ICdGaXhlZCEgUHVsbGluZyBcImVcIiBvZmYgXCJraXRlXCIgc3Bhd25lZCB0aGUgc2hvcnQgL1x1MDEyRC8gdG9vbCBLSVQgYW5kIGZyZWVkIGEgY3J5c3RhbCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzNF90dWInLFxuICAgICAgICBwYWlySWQ6ICd0dWJfdHViZScsXG4gICAgICAgIHJhaWxYOiA2NDAsXG4gICAgICAgIHJhaWxZOiAxNjUsXG4gICAgICAgIG9ic3RhY2xlWDogNjQwLFxuICAgICAgICBvYnN0YWNsZVk6IDU2NSxcbiAgICAgICAgc3RhcnRzV2l0aEU6IGZhbHNlLFxuICAgICAgICByZXF1aXJlc0U6IHRydWUsXG4gICAgICAgIG9ic3RhY2xlVGl0bGU6ICdMaWdodCBDb25kdWl0JyxcbiAgICAgICAgb2JzdGFjbGVOZWVkSGludDogJ05lZWRzIGEgZ2xhc3MgVHViZScsXG4gICAgICAgIGNsdWVVbnNvbHZlZDogJ1Nob3J0IFwidVwiIGluIFwidHViXCIgc2F5cyAvXHUwMTZELy4gU25hcCBzaWxlbnQgXCJlXCIgb24gdG8gbWFrZSBsb25nIC9cdTAxNkIvIFx1MjAxNCBhIGdsYXNzIFRVQkUgY2FycmllcyBsaWdodCEnLFxuICAgICAgICBjbHVlU29sdmVkOiAnUmFkaWFudCEgXCJ0dWJcIiArIFwiZVwiID0gXCJ0dWJlXCIgY2hhbm5lbGVkIHRoZSBnb2xkZW4gbGFudGVybiBiZWFtIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3M0X3BpbicsXG4gICAgICAgIHBhaXJJZDogJ3Bpbl9waW5lJyxcbiAgICAgICAgcmFpbFg6IDEwMTUsXG4gICAgICAgIHJhaWxZOiAyMTUsXG4gICAgICAgIG9ic3RhY2xlWDogMTAxNSxcbiAgICAgICAgb2JzdGFjbGVZOiA0ODUsXG4gICAgICAgIHN0YXJ0c1dpdGhFOiBmYWxzZSxcbiAgICAgICAgcmVxdWlyZXNFOiB0cnVlLFxuICAgICAgICBvYnN0YWNsZVRpdGxlOiAnUmVzaW4gSGVhcnRoJyxcbiAgICAgICAgb2JzdGFjbGVOZWVkSGludDogJ05lZWRzIGEgUGluZSB0cmVlJyxcbiAgICAgICAgY2x1ZVVuc29sdmVkOiAnU2hvcnQgXCJpXCIgaW4gXCJwaW5cIiBzYXlzIC9cdTAxMkQvLiBTbmFwIHNpbGVudCBcImVcIiBvbiB0byBtYWtlIGxvbmcgL1x1MDEyQi8gXHUyMDE0IGEgZnJhZ3JhbnQgUElORSBzcGFya3MgdGhlIGhlYXJ0aCEnLFxuICAgICAgICBjbHVlU29sdmVkOiAnV2FybSBnbG93ISBcInBpblwiICsgXCJlXCIgPSBcInBpbmVcIiBsaXQgdGhlIE1hc3RlciBMYW50ZXJuIGhlYXJ0aCEnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFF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RyxPQUFPO0FBQ25DLGVBQU8sWUFBWSxHQUFHO0FBQ3BCLGdCQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sU0FBUztBQUNuQyxnQkFBTSxlQUFlLEVBQUU7QUFDdkIsdUJBQWE7QUFBQSxRQUNmO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGFBQUssTUFBTSxNQUFNLGVBQWU7QUFBQSxNQUNsQztBQUFBLE1BQ0EsU0FBUztBQUNQLGFBQUssTUFBTSxPQUFPLGVBQWU7QUFBQSxNQUNuQztBQUFBLE1BQ0EsWUFBWTtBQUNWLGNBQU0sVUFBVTtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxZQUFZO0FBQ1YsY0FBTSxVQUFVO0FBQUEsTUFDbEI7QUFBQSxNQUNBLFdBQVcsT0FBZTtBQUN4QixlQUFPLE1BQU0sa0JBQWtCLEtBQUs7QUFBQSxNQUN0QztBQUFBLE1BQ0EsWUFBWTtBQUNWLGNBQU0sVUFBVTtBQUFBLE1BQ2xCO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsT0FBSyxVQUFVOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
