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

  // ../tmp/pf-build-phaser-shim-11y07O/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-11y07O/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser6 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/animHelper.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var ANIM_NAMES = [
    "drum_major_idle",
    "drum_major_march",
    "drum_major_celebrate",
    "drum_major_stumble",
    "snare_drummer_idle",
    "snare_drummer_march",
    "bass_drummer_idle",
    "bass_drummer_march"
  ];
  var FALLBACK_META = {
    origin: [0.5, 0.96],
    textureSize: [128, 256],
    contentBox: [0, 0, 128, 136],
    cycleSeconds: 0.7,
    strideHeights: 0.9,
    durationSeconds: 0.65
  };
  function getAnimMeta(scene, animKey) {
    const data = scene.cache.json.get(`${animKey}__anims`);
    if (!data) return FALLBACK_META;
    return {
      origin: data.origin ?? FALLBACK_META.origin,
      textureSize: data.textureSize ?? FALLBACK_META.textureSize,
      contentBox: data.contentBox ?? FALLBACK_META.contentBox,
      cycleSeconds: data.cycleSeconds ?? FALLBACK_META.cycleSeconds,
      strideHeights: data.strideHeights ?? FALLBACK_META.strideHeights,
      durationSeconds: data.durationSeconds ?? FALLBACK_META.durationSeconds
    };
  }
  function playCharAnim(scene, sprite, animKey, opts) {
    const meta = getAnimMeta(scene, animKey);
    const scale = opts?.scale ?? sprite.scaleX ?? 1;
    sprite.setOrigin(meta.origin[0], meta.origin[1]);
    sprite.setScale(scale);
    if (scene.anims.exists(animKey)) {
      const current = sprite.anims.currentAnim?.key;
      if (opts?.forceRestart || current !== animKey) {
        sprite.play(animKey, !opts?.forceRestart);
      }
      if (opts?.speedPxPerSec && opts.speedPxPerSec > 0 && meta.cycleSeconds) {
        const contentH = Math.max(
          60,
          (meta.contentBox[3] - meta.contentBox[1]) * scale
        );
        const stride = meta.strideHeights ?? 0.9;
        const rate = opts.speedPxPerSec * meta.cycleSeconds / (stride * contentH);
        sprite.anims.timeScale = import_phaser.default.Math.Clamp(rate, 0.75, 1.85);
      } else {
        sprite.anims.timeScale = 1;
      }
    }
    return meta;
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
  var AUDIO_TRACKS = {
    bgm: "assets/audio/parade_bgm.mp3",
    snare: "assets/audio/sfx_snare.wav",
    bass: "assets/audio/sfx_bass.wav",
    cymbal: "assets/audio/sfx_cymbal.wav",
    slice: "assets/audio/sfx_slice.wav",
    unslice: "assets/audio/sfx_unslice.wav",
    stumble: "assets/audio/sfx_stumble.wav",
    fanfare: "assets/audio/sfx_fanfare.wav",
    fever: "assets/audio/sfx_fever.wav",
    brush: "assets/audio/sfx_brush.wav",
    ui: "assets/audio/sfx_ui.wav"
  };
  var ParadeAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.85,
        muteStorageKey: "syllable_drumline_muted",
        defaultSfxMinGapMs: 30
      });
    }
    async initAndLoad() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load(AUDIO_TRACKS);
    }
    unlockAndStartBgm() {
      void this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    setFeverDuck(active) {
      this.manager.setBgmVolume(active ? 0.44 : 0.34);
    }
    playBeat(stressed, isFinal) {
      if (stressed) {
        this.manager.playSfx("bass", { volume: 0.9, jitter: 0.04 });
        if (isFinal) {
          this.manager.playSfx("cymbal", { volume: 0.72, jitter: 0.03 });
        }
      } else {
        this.manager.playSfx("snare", { volume: 0.82, jitter: 0.06 });
        if (isFinal) {
          this.manager.playSfx("cymbal", { volume: 0.55, jitter: 0.04 });
        }
      }
    }
    playSlice(placed) {
      this.manager.playSfx(placed ? "slice" : "unslice", {
        volume: 0.72,
        jitter: 0.06
      });
    }
    playStumble() {
      this.manager.playSfx("stumble", { volume: 0.85 });
    }
    playFanfare() {
      this.manager.playSfx("fanfare", { volume: 0.8 });
    }
    playFever() {
      this.manager.playSfx("fever", { volume: 0.9 });
    }
    playBrush() {
      this.manager.playSfx("brush", { volume: 0.65, jitter: 0.12 });
    }
    playUi() {
      this.manager.playSfx("ui", { volume: 0.65 });
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    /** Optional spoken pronunciation cue using browser SpeechSynthesis when unmuted */
    speakWord(word, slow = false) {
      if (this.manager.isMuted()) return;
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(word);
        utter.lang = "en-US";
        utter.rate = slow ? 0.72 : 0.92;
        utter.pitch = 1.08;
        utter.volume = 0.85;
        window.speechSynthesis.speak(utter);
      } catch {
      }
    }
  };
  var paradeAudio = new ParadeAudio();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser2.default.Scene {
    barFill;
    statusText;
    transitionStarted = false;
    constructor() {
      super("BootScene");
    }
    init() {
      this.transitionStarted = false;
    }
    preload() {
      const { width, height } = this.scale;
      const cx = width / 2;
      const cy = height / 2;
      this.cameras.main.setBackgroundColor("#24153d");
      this.add.text(cx, cy - 52, "SYLLABLE BEAT DRUMLINE", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "34px",
        color: "#ffd95e",
        stroke: "#3c1642",
        strokeThickness: 6
      }).setOrigin(0.5);
      const barW = Math.min(340, width * 0.7);
      this.add.rectangle(cx, cy + 8, barW + 8, 26, 3937858).setStrokeStyle(3, 16767326);
      this.barFill = this.add.rectangle(cx - barW / 2, cy + 8, 4, 18, 16734815).setOrigin(0, 0.5);
      this.statusText = this.add.text(cx, cy + 44, "Tuning the brass & drums...", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#f8e9d2"
      }).setOrigin(0.5);
      this.load.on("progress", (p) => {
        if (this.barFill) {
          this.barFill.width = Math.max(4, barW * p);
        }
      });
      this.load.image("parade_street", "assets/backgrounds/parade_street.png");
      this.load.image("crowd_layer", "assets/backgrounds/crowd_layer.png");
      this.load.image("cleaver_baton", "assets/sprites/cleaver_baton.png");
      this.load.image("drum_major_static", "assets/drum_major_idle.png");
      this.load.image("snare_drummer_static", "assets/snare_drummer_idle.png");
      this.load.image("bass_drummer_static", "assets/bass_drummer_idle.png");
      for (const animName of ANIM_NAMES) {
        this.load.pack(`${animName}_pack`, `assets/${animName}/pack.json`);
      }
    }
    create() {
      if (!this.textures.exists("confetti_piece")) {
        const g = this.add.graphics();
        g.fillStyle(16777215, 1);
        g.fillRoundedRect(0, 0, 18, 12, 3);
        g.generateTexture("confetti_piece", 18, 12);
        g.destroy();
      }
      if (!this.textures.exists("sparkle_dot")) {
        const g = this.add.graphics();
        g.fillStyle(16777215, 1);
        g.fillCircle(8, 8, 8);
        g.generateTexture("sparkle_dot", 16, 16);
        g.destroy();
      }
      const fontsReady = typeof document !== "undefined" && document.fonts ? document.fonts.ready.catch(() => void 0) : Promise.resolve();
      Promise.all([fontsReady, paradeAudio.initAndLoad().catch(() => void 0)]).then(
        () => {
          if (this.transitionStarted || !this.scene.isActive("BootScene")) return;
          this.transitionStarted = true;
          this.scene.start("TitleScene");
        }
      );
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var DEFAULT_SAVE = {
    bestScore: 0,
    bestStreak: 0,
    paradesCompleted: 0
  };
  var TitleScene = class extends import_phaser3.default.Scene {
    bgTile;
    crowdTile;
    roadStrip;
    drumMajor;
    snareDrummer;
    bassDrummer;
    titleContainer;
    startBtn;
    muteBtn;
    muteText;
    bestText;
    subtitleText;
    titleMainText;
    titleSubText;
    bannerBg;
    starting = false;
    scrollX = 0;
    saveData = { ...DEFAULT_SAVE };
    constructor() {
      super("TitleScene");
    }
    init() {
      this.starting = false;
      this.scrollX = 0;
    }
    create() {
      const { width, height } = this.scale;
      this.bgTile = this.add.tileSprite(0, 0, width, height, "parade_street").setOrigin(0, 0);
      this.crowdTile = this.add.tileSprite(0, height, width, height, "crowd_layer").setOrigin(0, 1).setAlpha(0.32);
      this.roadStrip = this.add.graphics();
      const dmKey = this.textures.exists("drum_major_march__f000") ? "drum_major_march__f000" : "drum_major_static";
      const sdKey = this.textures.exists("snare_drummer_march__f000") ? "snare_drummer_march__f000" : "snare_drummer_static";
      const bdKey = this.textures.exists("bass_drummer_march__f000") ? "bass_drummer_march__f000" : "bass_drummer_static";
      this.bassDrummer = this.add.sprite(0, 0, bdKey).setDepth(10);
      this.snareDrummer = this.add.sprite(0, 0, sdKey).setDepth(11);
      this.drumMajor = this.add.sprite(0, 0, dmKey).setDepth(12);
      playCharAnim(this, this.bassDrummer, "bass_drummer_march", { speedPxPerSec: 110 });
      playCharAnim(this, this.snareDrummer, "snare_drummer_march", { speedPxPerSec: 110 });
      playCharAnim(this, this.drumMajor, "drum_major_march", { speedPxPerSec: 110 });
      this.titleContainer = this.add.container(0, 0).setDepth(20);
      this.bannerBg = this.add.graphics();
      this.titleContainer.add(this.bannerBg);
      this.titleMainText = this.add.text(0, -34, "SYLLABLE BEAT", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "54px",
        color: "#ffd95e",
        stroke: "#3c1642",
        strokeThickness: 9
      }).setOrigin(0.5);
      this.titleSubText = this.add.text(0, 16, "DRUMLINE", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "36px",
        color: "#fff6e0",
        stroke: "#b81d38",
        strokeThickness: 7
      }).setOrigin(0.5);
      this.subtitleText = this.add.text(0, 56, "Slice words between syllables, then hit MARCH to beat the drum!", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "16px",
        color: "#fff8ec",
        stroke: "#2b1038",
        strokeThickness: 4,
        align: "center"
      }).setOrigin(0.5);
      this.bestText = this.add.text(0, 86, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#ffe484",
        stroke: "#2b1038",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.titleContainer.add([
        this.titleMainText,
        this.titleSubText,
        this.subtitleText,
        this.bestText
      ]);
      this.startBtn = this.createParadeButton("START PARADE", 260, 62, 14231096, 16767326, () => {
        this.startParade();
      });
      this.startBtn.setDepth(25);
      this.tweens.add({
        targets: this.startBtn,
        scaleX: 1.04,
        scaleY: 1.04,
        duration: 750,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
      this.muteBtn = this.add.container(0, 0).setDepth(30);
      const mBg = this.add.graphics().fillStyle(2955078, 0.88).fillRoundedRect(-52, -22, 104, 44, 14).lineStyle(2.5, 16767326, 1).strokeRoundedRect(-52, -22, 104, 44, 14);
      this.muteText = this.add.text(0, 0, paradeAudio.isMuted() ? "SOUND: OFF" : "SOUND: ON", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#fff6e0"
      }).setOrigin(0.5);
      this.muteBtn.add([mBg, this.muteText]);
      this.muteBtn.setSize(104, 44).setInteractive({ useHandCursor: true });
      this.muteBtn.on("pointerdown", () => {
        paradeAudio.unlockAndStartBgm();
        const muted = paradeAudio.toggleMute();
        this.muteText?.setText(muted ? "SOUND: OFF" : "SOUND: ON");
        if (!muted) paradeAudio.playUi();
      });
      this.input.keyboard?.on("keydown-ENTER", () => this.startParade());
      this.input.keyboard?.on("keydown-SPACE", () => this.startParade());
      loadState("syllable_drumline_save_v1", DEFAULT_SAVE).then((data) => {
        if (!this.scene.isActive("TitleScene")) return;
        this.saveData = data;
        if (data.bestScore > 0) {
          this.bestText?.setText(
            `Best Parade: ${data.bestScore.toLocaleString()} pts  \u2022  Best Streak: ${data.bestStreak}`
          );
        }
      });
      this.layout(width, height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.syncGameHandle();
    }
    createParadeButton(label, w, h, fillColor, borderColor, onClick) {
      const container = this.add.container(0, 0);
      const bg = this.add.graphics();
      const draw = (pressed) => {
        bg.clear();
        const yOff = pressed ? 3 : 0;
        bg.fillStyle(2822200, 0.75);
        bg.fillRoundedRect(-w / 2, -h / 2 + 6, w, h, 18);
        bg.fillStyle(fillColor, 1);
        bg.fillRoundedRect(-w / 2, -h / 2 + yOff, w, h, 18);
        bg.fillStyle(16777215, 0.18);
        bg.fillRoundedRect(-w / 2 + 6, -h / 2 + 4 + yOff, w - 12, h * 0.42, 12);
        bg.lineStyle(4, borderColor, 1);
        bg.strokeRoundedRect(-w / 2, -h / 2 + yOff, w, h, 18);
      };
      draw(false);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "28px",
        color: "#fff9ea",
        stroke: "#3c1642",
        strokeThickness: 5
      }).setOrigin(0.5);
      container.add([bg, txt]);
      container.setSize(w, h).setInteractive({ useHandCursor: true });
      container.on("pointerdown", () => {
        draw(true);
        txt.y = 3;
        onClick();
      });
      container.on("pointerup", () => {
        draw(false);
        txt.y = 0;
      });
      container.on("pointerout", () => {
        draw(false);
        txt.y = 0;
      });
      return container;
    }
    startParade() {
      if (this.starting) return;
      this.starting = true;
      paradeAudio.unlockAndStartBgm();
      paradeAudio.playUi();
      this.scene.start("ParadeScene", { saveData: this.saveData });
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    layout(w, h) {
      const compact = h < 460 || w < 640;
      if (this.bgTile) {
        this.bgTile.setSize(w, h);
        const texScale = Math.max(h / 1024, 0.45);
        this.bgTile.setTileScale(texScale, texScale);
      }
      if (this.crowdTile) {
        const crowdScale = Math.max(h * 0.65 / 1024, 0.3);
        this.crowdTile.setPosition(0, h - Math.max(48, h * 0.14));
        this.crowdTile.setSize(w, h * 0.55);
        this.crowdTile.setTileScale(crowdScale, crowdScale);
      }
      const roadH = Math.max(66, Math.min(130, h * 0.22));
      const groundY = h - roadH * 0.42;
      if (this.roadStrip) {
        this.roadStrip.clear();
        this.roadStrip.fillStyle(4862034, 0.92);
        this.roadStrip.fillRect(0, h - roadH, w, roadH);
        this.roadStrip.fillStyle(16767326, 1);
        this.roadStrip.fillRect(0, h - roadH, w, 5);
        this.roadStrip.fillStyle(14231096, 1);
        this.roadStrip.fillRect(0, h - roadH + 5, w, 4);
      }
      const charScale = import_phaser3.default.Math.Clamp(h / 660, 0.62, 1.12);
      const spacing = Math.min(108, w * 0.14) * charScale;
      const centerX = w * 0.5;
      if (this.drumMajor) {
        playCharAnim(this, this.drumMajor, "drum_major_march", {
          speedPxPerSec: 110,
          scale: charScale
        });
        this.drumMajor.setPosition(centerX + spacing, groundY);
      }
      if (this.snareDrummer) {
        playCharAnim(this, this.snareDrummer, "snare_drummer_march", {
          speedPxPerSec: 110,
          scale: charScale
        });
        this.snareDrummer.setPosition(centerX, groundY);
      }
      if (this.bassDrummer) {
        playCharAnim(this, this.bassDrummer, "bass_drummer_march", {
          speedPxPerSec: 110,
          scale: charScale
        });
        this.bassDrummer.setPosition(centerX - spacing, groundY);
      }
      const titleY = compact ? h * 0.25 : h * 0.26;
      const bannerW = Math.min(w - 36, compact ? 520 : 620);
      const bannerH = compact ? 148 : 178;
      if (this.titleContainer) {
        this.titleContainer.setPosition(w / 2, titleY);
      }
      if (this.bannerBg) {
        this.bannerBg.clear();
        this.bannerBg.fillStyle(2626368, 0.84);
        this.bannerBg.fillRoundedRect(-bannerW / 2, -bannerH / 2, bannerW, bannerH, 24);
        this.bannerBg.lineStyle(4, 16767326, 1);
        this.bannerBg.strokeRoundedRect(-bannerW / 2, -bannerH / 2, bannerW, bannerH, 24);
      }
      if (this.titleMainText && this.titleSubText && this.subtitleText && this.bestText) {
        this.titleMainText.setFontSize(compact ? "34px" : "54px");
        this.titleMainText.setY(compact ? -40 : -46);
        this.titleSubText.setFontSize(compact ? "22px" : "36px");
        this.titleSubText.setY(compact ? 6 : 10);
        this.subtitleText.setFontSize(compact ? "13px" : "16px");
        this.subtitleText.setWordWrapWidth(bannerW - 32);
        this.subtitleText.setY(compact ? 38 : 50);
        this.bestText.setY(compact ? 58 : 74);
      }
      if (this.startBtn) {
        this.startBtn.setPosition(w / 2, compact ? h * 0.56 : h * 0.52);
        this.startBtn.setScale(compact ? 0.86 : 1);
      }
      if (this.muteBtn) {
        this.muteBtn.setPosition(w - 72, 38);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.scrollX += 68 * dt;
      if (this.bgTile) {
        this.bgTile.tilePositionX = this.scrollX;
      }
      if (this.crowdTile) {
        this.crowdTile.tilePositionX = this.scrollX * 1.25;
      }
    }
    syncGameHandle() {
      if (!window.game) return;
      window.game.state = {
        screen: "title",
        score: 0,
        lives: 3,
        streak: 0,
        bestStreak: this.saveData.bestStreak,
        multiplier: 1,
        fever: 0,
        feverActive: false,
        wordIndex: 0,
        totalWords: 10,
        correctCount: 0,
        currentWord: "",
        targetSplits: [],
        placedSplits: [],
        phase: "idle",
        player: {
          x: this.drumMajor?.x ?? 0,
          y: this.drumMajor?.y ?? 0,
          anim: "drum_major_march"
        }
      };
      window.game.startParade = () => this.startParade();
    }
  };

  // src/scenes/ParadeScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/data/words.ts
  var RAW_WORDS = [
    // Tier 1: 2-syllable words (Closed, Open, VCe)
    {
      syllables: ["rab", "bit"],
      stress: [1, 0],
      pattern: "Closed",
      hint: "Split between twin consonants: rab-bit",
      tier: 1
    },
    {
      syllables: ["ti", "ger"],
      stress: [1, 0],
      pattern: "Open",
      hint: "Open syllable ends in a long vowel: ti-ger",
      tier: 1
    },
    {
      syllables: ["nap", "kin"],
      stress: [1, 0],
      pattern: "Closed",
      hint: "Split between two middle consonants: nap-kin",
      tier: 1
    },
    {
      syllables: ["cup", "cake"],
      stress: [1, 0],
      pattern: "VCe",
      hint: "Keep magic-e syllable together: cup-cake",
      tier: 1
    },
    {
      syllables: ["ro", "bot"],
      stress: [1, 0],
      pattern: "Open",
      hint: "Long O ends the open first syllable: ro-bot",
      tier: 1
    },
    {
      syllables: ["bas", "ket"],
      stress: [1, 0],
      pattern: "Closed",
      hint: "Two closed syllables split VC/CV: bas-ket",
      tier: 1
    },
    {
      syllables: ["mu", "sic"],
      stress: [1, 0],
      pattern: "Open",
      hint: "Long U ends the open first syllable: mu-sic",
      tier: 1
    },
    {
      syllables: ["pa", "per"],
      stress: [1, 0],
      pattern: "Open",
      hint: "Long A ends the open first syllable: pa-per",
      tier: 1
    },
    {
      syllables: ["pic", "nic"],
      stress: [1, 0],
      pattern: "Closed",
      hint: "Split between consonants C and N: pic-nic",
      tier: 1
    },
    {
      syllables: ["sun", "shine"],
      stress: [1, 0],
      pattern: "VCe",
      hint: "Closed + magic-e VCe syllable: sun-shine",
      tier: 1
    },
    {
      syllables: ["ta", "ble"],
      stress: [1, 0],
      pattern: "Open",
      hint: "Open first syllable + consonant-le: ta-ble",
      tier: 1
    },
    {
      syllables: ["ap", "ple"],
      stress: [1, 0],
      pattern: "Closed",
      hint: "Split between the twin Ps: ap-ple",
      tier: 1
    },
    {
      syllables: ["mar", "ket"],
      stress: [1, 0],
      pattern: "Closed",
      hint: "Split between R and K: mar-ket",
      tier: 1
    },
    {
      syllables: ["win", "dow"],
      stress: [1, 0],
      pattern: "Closed",
      hint: "Split between N and D: win-dow",
      tier: 1
    },
    {
      syllables: ["kit", "ten"],
      stress: [1, 0],
      pattern: "Closed",
      hint: "Split between twin Ts: kit-ten",
      tier: 1
    },
    {
      syllables: ["for", "est"],
      stress: [1, 0],
      pattern: "Closed",
      hint: "Split after the first vowel-r chunk: for-est",
      tier: 1
    },
    {
      syllables: ["dol", "phin"],
      stress: [1, 0],
      pattern: "Closed",
      hint: "Keep PH digraph together: dol-phin",
      tier: 1
    },
    {
      syllables: ["rep", "tile"],
      stress: [1, 0],
      pattern: "VCe",
      hint: "Closed + magic-e VCe syllable: rep-tile",
      tier: 1
    },
    {
      syllables: ["com", "pute"],
      stress: [0, 1],
      pattern: "VCe",
      hint: "Closed + magic-e VCe syllable: com-pute",
      tier: 1
    },
    // Tier 2: 3-syllable words
    {
      syllables: ["ba", "na", "na"],
      stress: [0, 1, 0],
      pattern: "Open",
      hint: "Three open vowel-ending beats: ba-na-na",
      tier: 2
    },
    {
      syllables: ["vol", "ca", "no"],
      stress: [0, 1, 0],
      pattern: "Mixed",
      hint: "Closed + two open syllables: vol-ca-no",
      tier: 2
    },
    {
      syllables: ["um", "brel", "la"],
      stress: [0, 1, 0],
      pattern: "Mixed",
      hint: "Split between M/B and twin Ls: um-brel-la",
      tier: 2
    },
    {
      syllables: ["po", "ta", "to"],
      stress: [0, 1, 0],
      pattern: "Open",
      hint: "Three open syllables: po-ta-to",
      tier: 2
    },
    {
      syllables: ["fan", "tas", "tic"],
      stress: [0, 1, 0],
      pattern: "Closed",
      hint: "Three crisp closed beats: fan-tas-tic",
      tier: 2
    },
    {
      syllables: ["to", "ma", "to"],
      stress: [0, 1, 0],
      pattern: "Open",
      hint: "Three open syllables: to-ma-to",
      tier: 2
    },
    {
      syllables: ["but", "ter", "fly"],
      stress: [1, 0, 0],
      pattern: "Mixed",
      hint: "Split twin Ts and before fly: but-ter-fly",
      tier: 2
    },
    {
      syllables: ["cel", "e", "brate"],
      stress: [1, 0, 0],
      pattern: "VCe",
      hint: "Ends with magic-e VCe beat: cel-e-brate",
      tier: 2
    },
    {
      syllables: ["mu", "si", "cal"],
      stress: [1, 0, 0],
      pattern: "Mixed",
      hint: "Open + open + closed: mu-si-cal",
      tier: 2
    },
    {
      syllables: ["val", "en", "tine"],
      stress: [1, 0, 0],
      pattern: "VCe",
      hint: "Ends with magic-e VCe beat: val-en-tine",
      tier: 2
    },
    // Tier 3: 4-syllable finale words
    {
      syllables: ["al", "li", "ga", "tor"],
      stress: [1, 0, 1, 0],
      pattern: "Mixed",
      hint: "Four parade beats: al-li-ga-tor",
      tier: 3
    },
    {
      syllables: ["wa", "ter", "mel", "on"],
      stress: [1, 0, 1, 0],
      pattern: "Mixed",
      hint: "Four juicy beats: wa-ter-mel-on",
      tier: 3
    },
    {
      syllables: ["hel", "i", "cop", "ter"],
      stress: [1, 0, 1, 0],
      pattern: "Mixed",
      hint: "Four spinning beats: hel-i-cop-ter",
      tier: 3
    },
    {
      syllables: ["cat", "er", "pil", "lar"],
      stress: [1, 0, 1, 0],
      pattern: "Mixed",
      hint: "Four marching beats: cat-er-pil-lar",
      tier: 3
    },
    {
      syllables: ["kin", "der", "gar", "ten"],
      stress: [1, 0, 1, 0],
      pattern: "Closed",
      hint: "Four closed beats: kin-der-gar-ten",
      tier: 3
    }
  ];
  function buildWordItem(raw) {
    const word = raw.syllables.join("");
    const splits = [];
    let cursor = 0;
    for (let i = 0; i < raw.syllables.length - 1; i++) {
      cursor += raw.syllables[i].length;
      splits.push(cursor);
    }
    return {
      word,
      syllables: raw.syllables,
      splits,
      stress: raw.stress,
      pattern: raw.pattern,
      hint: raw.hint,
      tier: raw.tier
    };
  }
  var ALL_WORDS = RAW_WORDS.map(buildWordItem);
  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function buildParadeSet() {
    const tier1 = shuffle(ALL_WORDS.filter((w) => w.tier === 1)).slice(0, 4);
    const tier2 = shuffle(ALL_WORDS.filter((w) => w.tier === 2)).slice(0, 4);
    const tier3 = shuffle(ALL_WORDS.filter((w) => w.tier === 3)).slice(0, 2);
    return [...tier1, ...tier2, ...tier3];
  }

  // src/scenes/ParadeScene.ts
  var CHUNK_COLORS = [15219530, 2132152, 15900452, 9126601];
  var CONFETTI_COLORS = [16731501, 16765286, 448160, 5032432, 16196997, 16752412];
  var ParadeScene = class extends import_phaser4.default.Scene {
    // Background & stage layers
    bgTile;
    crowdTile;
    feverBeams;
    stageGraphics;
    // Drumline characters
    drumMajor;
    snareDrummer;
    bassDrummer;
    drumMajorAnim = "drum_major_idle";
    // HUD elements
    hudGraphics;
    scoreText;
    streakBadgeBg;
    streakText;
    progressText;
    feverLabel;
    feverBarBg;
    feverBarFill;
    hearBtn;
    muteBtn;
    muteText;
    // Prompt & feedback banner
    statusBg;
    statusText;
    hintText;
    // Word drum-bar & slicing elements
    trackContainer;
    chunkGraphics;
    guideGraphics;
    letterTexts = [];
    slotZones = [];
    cleaverSprites = /* @__PURE__ */ new Map();
    cursorGraphic;
    beatIndicators;
    // Bottom action controls
    marchBtn;
    clearBtn;
    controlHintText;
    // Drag-slide state
    draggingSlot = null;
    dragSprite;
    dragHoverSlot = null;
    selectedCursorSlot = 1;
    pointerDownBrush = false;
    // Confetti gust state
    confettiPieces = [];
    gustTimer = 0;
    gustClearedBonusGiven = false;
    // Gameplay state
    words = [];
    wordIndex = 0;
    placedSplits = /* @__PURE__ */ new Set();
    phase = "slicing";
    score = 0;
    streak = 0;
    bestStreak = 0;
    correctCount = 0;
    fever = 0;
    feverActive = false;
    feverWordsLeft = 0;
    saveData = { bestScore: 0, bestStreak: 0, paradesCompleted: 0 };
    // Layout geometry cache
    trackY = 440;
    groundY = 340;
    charScale = 1;
    tileW = 72;
    tileH = 84;
    letterCenters = [];
    slotXs = [];
    trackLeftX = 200;
    trackRightX = 1e3;
    // Marching & timing state
    scrollX = 0;
    feverBeamTime = 0;
    crowdBouncePhase = 0;
    marchElapsed = 0;
    marchChunks = [];
    marchCorrect = false;
    marchStumbleIdx = -1;
    marchHitIndex = -1;
    marchStartX = 0;
    marchEndX = 0;
    marchDuration = 1.6;
    marchStumbled = false;
    feedbackTimer = 0;
    showCorrectGuide = false;
    isPaused = false;
    // Gamepad edge-trigger memory
    prevPadLeft = false;
    prevPadRight = false;
    prevPadA = false;
    prevPadB = false;
    prevPadX = false;
    constructor() {
      super("ParadeScene");
    }
    init(data) {
      this.saveData = data?.saveData ?? {
        bestScore: 0,
        bestStreak: 0,
        paradesCompleted: 0
      };
      this.words = buildParadeSet();
      this.wordIndex = 0;
      this.placedSplits = /* @__PURE__ */ new Set();
      this.phase = "slicing";
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.correctCount = 0;
      this.fever = 0;
      this.feverActive = false;
      this.feverWordsLeft = 0;
      this.draggingSlot = null;
      this.dragHoverSlot = null;
      this.selectedCursorSlot = 1;
      this.pointerDownBrush = false;
      this.confettiPieces = [];
      this.gustTimer = 4.2;
      this.gustClearedBonusGiven = false;
      this.scrollX = 0;
      this.feverBeamTime = 0;
      this.crowdBouncePhase = 0;
      this.marchElapsed = 0;
      this.marchHitIndex = -1;
      this.marchStumbled = false;
      this.feedbackTimer = 0;
      this.showCorrectGuide = false;
      this.isPaused = false;
      this.letterTexts = [];
      this.slotZones = [];
      this.cleaverSprites = /* @__PURE__ */ new Map();
    }
    create() {
      const { width, height } = this.scale;
      paradeAudio.unlockAndStartBgm();
      this.bgTile = this.add.tileSprite(0, 0, width, height, "parade_street").setOrigin(0, 0).setDepth(0);
      this.feverBeams = this.add.graphics().setDepth(2).setAlpha(0);
      this.crowdTile = this.add.tileSprite(0, height, width, height, "crowd_layer").setOrigin(0, 1).setDepth(4).setAlpha(0.28);
      this.stageGraphics = this.add.graphics().setDepth(6);
      const dmKey = this.textures.exists("drum_major_idle__f000") ? "drum_major_idle__f000" : "drum_major_static";
      const sdKey = this.textures.exists("snare_drummer_idle__f000") ? "snare_drummer_idle__f000" : "snare_drummer_static";
      const bdKey = this.textures.exists("bass_drummer_idle__f000") ? "bass_drummer_idle__f000" : "bass_drummer_static";
      this.bassDrummer = this.add.sprite(0, 0, bdKey).setDepth(14);
      this.snareDrummer = this.add.sprite(0, 0, sdKey).setDepth(15);
      this.drumMajor = this.add.sprite(0, 0, dmKey).setDepth(16);
      this.trackContainer = this.add.container(0, 0).setDepth(20);
      this.chunkGraphics = this.add.graphics();
      this.guideGraphics = this.add.graphics();
      this.cursorGraphic = this.add.graphics();
      this.beatIndicators = this.add.graphics().setDepth(24);
      this.trackContainer.add([this.chunkGraphics, this.guideGraphics, this.cursorGraphic]);
      this.dragSprite = this.add.image(0, 0, "cleaver_baton").setDepth(35).setVisible(false).setAlpha(0.92);
      this.statusBg = this.add.graphics().setDepth(25);
      this.statusText = this.add.text(0, 0, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#ffd95e",
        stroke: "#2b1038",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(26);
      this.hintText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#fff8ec",
        stroke: "#2b1038",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(26);
      this.hudGraphics = this.add.graphics().setDepth(40);
      this.scoreText = this.add.text(0, 0, "SCORE: 0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color: "#fff9ea",
        stroke: "#2b1038",
        strokeThickness: 4
      }).setOrigin(0, 0.5).setDepth(42);
      this.streakBadgeBg = this.add.graphics().setDepth(41);
      this.streakText = this.add.text(0, 0, "x1", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#2b1038"
      }).setOrigin(0.5).setDepth(42);
      this.progressText = this.add.text(0, 0, "WORD 1 / 10", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#ffe484",
        stroke: "#2b1038",
        strokeThickness: 3
      }).setOrigin(0, 0.5).setDepth(42);
      this.feverLabel = this.add.text(0, 0, "FEVER METER", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "14px",
        color: "#ffd95e",
        stroke: "#2b1038",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(42);
      this.feverBarBg = this.add.graphics().setDepth(41);
      this.feverBarFill = this.add.graphics().setDepth(42);
      this.hearBtn = this.createSmallHudBtn("HEAR", 2132152, () => {
        paradeAudio.unlockAndStartBgm();
        paradeAudio.playUi();
        const item = this.currentWordItem();
        if (item) paradeAudio.speakWord(item.word, true);
      });
      this.hearBtn.setDepth(45);
      this.muteBtn = this.createSmallHudBtn(
        paradeAudio.isMuted() ? "MUTE" : "SFX",
        5974662,
        () => {
          paradeAudio.unlockAndStartBgm();
          const muted = paradeAudio.toggleMute();
          this.muteText?.setText(muted ? "MUTE" : "SFX");
          if (!muted) paradeAudio.playUi();
        },
        (txt) => {
          this.muteText = txt;
        }
      );
      this.muteBtn.setDepth(45);
      this.clearBtn = this.createActionBtn("CLEAR", 124, 52, 4926315, 13083893, () => {
        if (this.phase !== "slicing") return;
        if (this.placedSplits.size > 0) {
          this.placedSplits.clear();
          paradeAudio.playSlice(false);
          this.rebuildWordVisuals();
          this.syncGameHandle();
        }
      });
      this.clearBtn.setDepth(45);
      this.marchBtn = this.createActionBtn("MARCH!", 210, 58, 14231096, 16767326, () => {
        this.triggerMarch();
      });
      this.marchBtn.setDepth(45);
      const isCoarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      const hintStr = isCoarse ? "Tap or slide between letters to slice syllables \u2022 Swipe confetti away!" : "Click or drag between letters to slice \u2022 Space/Enter to MARCH \u2022 Swipe confetti!";
      this.controlHintText = this.add.text(0, 0, hintStr, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#f8e9d2",
        stroke: "#2b1038",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(42);
      this.input.on("pointerdown", (pointer) => {
        paradeAudio.unlockAndStartBgm();
        this.pointerDownBrush = true;
        this.brushConfettiAt(pointer.x, pointer.y);
      });
      this.input.on("pointermove", (pointer) => {
        if (this.draggingSlot !== null) {
          this.updateCleaverDrag(pointer.x, pointer.y);
        } else if (this.pointerDownBrush || pointer.isDown) {
          this.brushConfettiAt(pointer.x, pointer.y);
        }
      });
      this.input.on("pointerup", (pointer) => {
        this.pointerDownBrush = false;
        if (this.draggingSlot !== null) {
          this.finishCleaverDrag(pointer.x, pointer.y);
        }
      });
      this.input.keyboard?.on("keydown-LEFT", () => this.moveCursor(-1));
      this.input.keyboard?.on("keydown-A", () => this.moveCursor(-1));
      this.input.keyboard?.on("keydown-RIGHT", () => this.moveCursor(1));
      this.input.keyboard?.on("keydown-D", () => this.moveCursor(1));
      this.input.keyboard?.on("keydown-UP", () => this.toggleSlot(this.selectedCursorSlot));
      this.input.keyboard?.on("keydown-DOWN", () => this.toggleSlot(this.selectedCursorSlot));
      this.input.keyboard?.on("keydown-S", () => this.toggleSlot(this.selectedCursorSlot));
      this.input.keyboard?.on("keydown-X", () => this.toggleSlot(this.selectedCursorSlot));
      this.input.keyboard?.on("keydown-SPACE", () => this.triggerMarch());
      this.input.keyboard?.on("keydown-ENTER", () => this.triggerMarch());
      this.input.keyboard?.on("keydown-C", () => {
        if (this.phase === "slicing") {
          this.placedSplits.clear();
          paradeAudio.playSlice(false);
          this.rebuildWordVisuals();
        }
      });
      this.input.keyboard?.on("keydown-H", () => {
        const item = this.currentWordItem();
        if (item) paradeAudio.speakWord(item.word, true);
      });
      this.input.keyboard?.on("keydown-M", () => {
        const muted = paradeAudio.toggleMute();
        this.muteText?.setText(muted ? "MUTE" : "SFX");
      });
      this.layout(width, height);
      this.loadWord(0);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        this.clearConfetti();
        paradeAudio.setFeverDuck(false);
      });
      this.syncGameHandle();
    }
    currentWordItem() {
      return this.words[this.wordIndex];
    }
    getMultiplier() {
      if (this.streak >= 6) return 4;
      if (this.streak >= 4) return 3;
      if (this.streak >= 2) return 2;
      return 1;
    }
    createSmallHudBtn(label, fillColor, onClick, onText) {
      const c = this.add.container(0, 0);
      const w = 66;
      const h = 44;
      const bg = this.add.graphics().fillStyle(fillColor, 0.94).fillRoundedRect(-w / 2, -h / 2, w, h, 12).lineStyle(2.5, 16767326, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "15px",
        color: "#fff9ea",
        stroke: "#2b1038",
        strokeThickness: 3
      }).setOrigin(0.5);
      if (onText) onText(txt);
      c.add([bg, txt]);
      c.setSize(w, h).setInteractive({ useHandCursor: true });
      c.on("pointerdown", (_p, _x, _y, ev) => {
        ev.stopPropagation();
        onClick();
      });
      return c;
    }
    createActionBtn(label, w, h, fillColor, borderColor, onClick) {
      const c = this.add.container(0, 0);
      const bg = this.add.graphics();
      const draw = (pressed) => {
        bg.clear();
        const yOff = pressed ? 3 : 0;
        bg.fillStyle(2166064, 0.8);
        bg.fillRoundedRect(-w / 2, -h / 2 + 5, w, h, 16);
        bg.fillStyle(fillColor, 1);
        bg.fillRoundedRect(-w / 2, -h / 2 + yOff, w, h, 16);
        bg.fillStyle(16777215, 0.18);
        bg.fillRoundedRect(-w / 2 + 6, -h / 2 + 4 + yOff, w - 12, h * 0.4, 10);
        bg.lineStyle(3.5, borderColor, 1);
        bg.strokeRoundedRect(-w / 2, -h / 2 + yOff, w, h, 16);
      };
      draw(false);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: label === "MARCH!" ? "28px" : "19px",
        color: "#fff9ea",
        stroke: "#2b1038",
        strokeThickness: 4
      }).setOrigin(0.5);
      c.add([bg, txt]);
      c.setSize(w, h).setInteractive({ useHandCursor: true });
      c.on("pointerdown", (_p, _x, _y, ev) => {
        ev.stopPropagation();
        draw(true);
        txt.y = 3;
        onClick();
      });
      c.on("pointerup", () => {
        draw(false);
        txt.y = 0;
      });
      c.on("pointerout", () => {
        draw(false);
        txt.y = 0;
      });
      return c;
    }
    loadWord(index) {
      this.wordIndex = index;
      this.placedSplits.clear();
      this.phase = "slicing";
      this.showCorrectGuide = false;
      this.marchHitIndex = -1;
      this.marchStumbled = false;
      this.selectedCursorSlot = 1;
      this.clearConfetti();
      this.gustTimer = index >= 2 ? this.feverActive ? 2.6 : 4.2 : 999;
      this.gustClearedBonusGiven = false;
      const item = this.currentWordItem();
      if (!item) {
        this.finishParade();
        return;
      }
      this.setDrumlineIdle();
      this.updateStatusBanner(
        `${item.pattern.toUpperCase()} PATTERN  \u2022  ${item.syllables.length} BEATS`,
        this.feverActive ? "FEVER PARADE 2x POINTS! Slice the beats and hit MARCH!" : "Tap or drag between letters to split the syllables!"
      );
      this.rebuildWordObjects();
      this.updateHud();
      this.syncGameHandle();
      paradeAudio.speakWord(item.word, false);
    }
    setDrumlineIdle() {
      const startX = Math.max(76, this.trackLeftX - 58);
      const gap = Math.max(54, 78 * this.charScale);
      if (this.drumMajor) {
        playCharAnim(this, this.drumMajor, "drum_major_idle", { scale: this.charScale });
        this.drumMajor.setPosition(startX, this.groundY);
        this.drumMajorAnim = "drum_major_idle";
      }
      if (this.snareDrummer) {
        playCharAnim(this, this.snareDrummer, "snare_drummer_idle", { scale: this.charScale });
        this.snareDrummer.setPosition(startX - gap, this.groundY);
      }
      if (this.bassDrummer) {
        playCharAnim(this, this.bassDrummer, "bass_drummer_idle", { scale: this.charScale });
        this.bassDrummer.setPosition(startX - gap * 2, this.groundY);
      }
    }
    rebuildWordObjects() {
      for (const t of this.letterTexts) t.destroy();
      this.letterTexts = [];
      for (const z of this.slotZones) z.destroy();
      this.slotZones = [];
      for (const s of this.cleaverSprites.values()) s.destroy();
      this.cleaverSprites.clear();
      const item = this.currentWordItem();
      if (!item || !this.trackContainer) return;
      const { width, height } = this.scale;
      const compact = height < 460 || width < 640;
      const len = item.word.length;
      const maxBarW = Math.min(width - (compact ? 44 : 110), 860);
      const gapExtra = 10;
      this.tileW = import_phaser4.default.Math.Clamp(
        Math.floor((maxBarW - gapExtra * (len - 1)) / len),
        compact ? 38 : 48,
        compact ? 64 : 84
      );
      this.tileH = compact ? 60 : 86;
      const totalW = len * this.tileW + (len - 1) * 4;
      this.trackLeftX = Math.round((width - totalW) / 2);
      this.trackRightX = this.trackLeftX + totalW;
      this.letterCenters = [];
      this.slotXs = [];
      const fontSize = Math.round(this.tileW * 0.62);
      for (let i = 0; i < len; i++) {
        const cx = this.trackLeftX + i * (this.tileW + 4) + this.tileW / 2;
        this.letterCenters.push(cx);
        const letterTxt = this.add.text(cx, this.trackY, item.word[i].toUpperCase(), {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: `${fontSize}px`,
          color: "#fffdf7",
          stroke: "#2b1038",
          strokeThickness: compact ? 5 : 7
        }).setOrigin(0.5);
        this.trackContainer.add(letterTxt);
        this.letterTexts.push(letterTxt);
        if (i > 0) {
          const slotX = Math.round((this.letterCenters[i - 1] + cx) / 2);
          this.slotXs.push(slotX);
          const hitW = Math.max(44, Math.round(this.tileW * 0.72));
          const hitH = this.tileH + 46;
          const slotIndex = i;
          const zone = this.add.zone(slotX, this.trackY, hitW, hitH).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(28);
          zone.on("pointerdown", (pointer) => {
            if (this.phase !== "slicing") return;
            paradeAudio.unlockAndStartBgm();
            this.selectedCursorSlot = slotIndex;
            if (this.placedSplits.has(slotIndex)) {
              this.draggingSlot = slotIndex;
              this.dragHoverSlot = slotIndex;
              this.showDragPreview(pointer.x, pointer.y);
            } else {
              this.toggleSlot(slotIndex);
            }
          });
          this.slotZones.push(zone);
        }
      }
      if (this.phase === "slicing") {
        this.setDrumlineIdle();
      }
      this.rebuildWordVisuals();
    }
    showDragPreview(x, y) {
      if (!this.dragSprite) return;
      const batonScale = (this.tileH + 34) / 380;
      this.dragSprite.setScale(batonScale).setPosition(x, y).setVisible(true);
      const existing = this.draggingSlot !== null ? this.cleaverSprites.get(this.draggingSlot) : void 0;
      existing?.setAlpha(0.3);
    }
    updateCleaverDrag(x, y) {
      if (!this.dragSprite) return;
      this.dragSprite.setPosition(x, y);
      if (Math.abs(y - this.trackY) > this.tileH * 1.15) {
        this.dragHoverSlot = null;
      } else {
        let bestSlot = 1;
        let bestDist = Infinity;
        for (let i = 0; i < this.slotXs.length; i++) {
          const d = Math.abs(x - this.slotXs[i]);
          if (d < bestDist) {
            bestDist = d;
            bestSlot = i + 1;
          }
        }
        this.dragHoverSlot = bestSlot;
        this.selectedCursorSlot = bestSlot;
      }
      this.drawCursorAndGuides();
    }
    finishCleaverDrag(_x, y) {
      const fromSlot = this.draggingSlot;
      const toSlot = this.dragHoverSlot;
      this.draggingSlot = null;
      this.dragHoverSlot = null;
      this.dragSprite?.setVisible(false);
      if (fromSlot === null) return;
      if (toSlot === null || Math.abs(y - this.trackY) > this.tileH * 1.15) {
        this.placedSplits.delete(fromSlot);
        paradeAudio.playSlice(false);
      } else if (toSlot === fromSlot) {
        this.placedSplits.delete(fromSlot);
        paradeAudio.playSlice(false);
      } else {
        this.placedSplits.delete(fromSlot);
        this.placedSplits.add(toSlot);
        paradeAudio.playSlice(true);
        this.spawnSliceSparks(this.slotXs[toSlot - 1], this.trackY);
      }
      this.rebuildWordVisuals();
      this.syncGameHandle();
    }
    moveCursor(dir) {
      if (this.phase !== "slicing") return;
      const item = this.currentWordItem();
      if (!item) return;
      const maxSlot = item.word.length - 1;
      this.selectedCursorSlot = import_phaser4.default.Math.Clamp(this.selectedCursorSlot + dir, 1, maxSlot);
      paradeAudio.playUi();
      this.drawCursorAndGuides();
    }
    toggleSlot(slotIndex) {
      if (this.phase !== "slicing") return;
      const item = this.currentWordItem();
      if (!item || slotIndex < 1 || slotIndex >= item.word.length) return;
      if (this.placedSplits.has(slotIndex)) {
        this.placedSplits.delete(slotIndex);
        paradeAudio.playSlice(false);
      } else {
        this.placedSplits.add(slotIndex);
        paradeAudio.playSlice(true);
        const sx = this.slotXs[slotIndex - 1];
        if (sx !== void 0) this.spawnSliceSparks(sx, this.trackY);
      }
      this.rebuildWordVisuals();
      this.syncGameHandle();
    }
    spawnSliceSparks(x, y) {
      for (let i = 0; i < 8; i++) {
        const ang = Math.PI * 2 * i / 8 + Math.random() * 0.4;
        const dot = this.add.image(x, y, "sparkle_dot").setDepth(32).setTint(i % 2 === 0 ? 16767326 : 16734815).setScale(0.45);
        this.tweens.add({
          targets: dot,
          x: x + Math.cos(ang) * (24 + Math.random() * 20),
          y: y + Math.sin(ang) * (24 + Math.random() * 20),
          alpha: 0,
          scale: 0.1,
          duration: 280,
          ease: "Cubic.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    computeChunks(splitsArr) {
      const item = this.currentWordItem();
      if (!item) return [];
      const sorted = [...splitsArr].sort((a, b) => a - b);
      const bounds = [0, ...sorted, item.word.length];
      const chunks = [];
      for (let c = 0; c < bounds.length - 1; c++) {
        const startIdx = bounds[c];
        const endIdx = bounds[c + 1];
        const leftX = this.letterCenters[startIdx] - this.tileW / 2;
        const rightX = this.letterCenters[endIdx - 1] + this.tileW / 2;
        chunks.push({
          text: item.word.slice(startIdx, endIdx),
          startIdx,
          endIdx,
          leftX,
          rightX,
          centerX: (leftX + rightX) / 2
        });
      }
      return chunks;
    }
    rebuildWordVisuals() {
      const item = this.currentWordItem();
      if (!item || !this.chunkGraphics || !this.trackContainer) return;
      for (const s of this.cleaverSprites.values()) s.destroy();
      this.cleaverSprites.clear();
      const sortedSplits = Array.from(this.placedSplits).sort((a, b) => a - b);
      const chunks = this.computeChunks(sortedSplits);
      this.chunkGraphics.clear();
      const padX = 14;
      const padY = 12;
      this.chunkGraphics.fillStyle(2626368, 0.82);
      this.chunkGraphics.fillRoundedRect(
        this.trackLeftX - padX,
        this.trackY - this.tileH / 2 - padY,
        this.trackRightX - this.trackLeftX + padX * 2,
        this.tileH + padY * 2,
        20
      );
      this.chunkGraphics.lineStyle(4, this.feverActive ? 16770669 : 14262587, 1);
      this.chunkGraphics.strokeRoundedRect(
        this.trackLeftX - padX,
        this.trackY - this.tileH / 2 - padY,
        this.trackRightX - this.trackLeftX + padX * 2,
        this.tileH + padY * 2,
        20
      );
      for (let c = 0; c < chunks.length; c++) {
        const ch = chunks[c];
        const inset = 3;
        const bx = ch.leftX + inset;
        const bw = Math.max(20, ch.rightX - ch.leftX - inset * 2);
        const by = this.trackY - this.tileH / 2;
        const color = CHUNK_COLORS[c % CHUNK_COLORS.length];
        const isLit = this.phase === "marching" && c === this.marchHitIndex;
        if (isLit) {
          this.chunkGraphics.fillStyle(16770669, 0.45);
          this.chunkGraphics.fillRoundedRect(bx - 6, by - 6, bw + 12, this.tileH + 12, 18);
        }
        this.chunkGraphics.fillStyle(isLit ? 16762941 : color, 1);
        this.chunkGraphics.fillRoundedRect(bx, by, bw, this.tileH, 14);
        this.chunkGraphics.fillStyle(16777215, 0.22);
        this.chunkGraphics.fillRoundedRect(bx + 5, by + 4, bw - 10, this.tileH * 0.36, 10);
        this.chunkGraphics.lineStyle(3, isLit ? 16777215 : 16767326, 1);
        this.chunkGraphics.strokeRoundedRect(bx, by, bw, this.tileH, 14);
      }
      for (let i = 0; i < this.slotXs.length; i++) {
        const sx = this.slotXs[i];
        const slotNum = i + 1;
        const hasCleaver = this.placedSplits.has(slotNum);
        this.chunkGraphics.fillStyle(hasCleaver ? 16767326 : 16045453, hasCleaver ? 1 : 0.7);
        this.chunkGraphics.fillCircle(sx, this.trackY - this.tileH / 2 - 5, hasCleaver ? 5 : 3.5);
        this.chunkGraphics.fillCircle(sx, this.trackY + this.tileH / 2 + 5, hasCleaver ? 5 : 3.5);
        if (hasCleaver) {
          const batonScale = (this.tileH + 34) / 380;
          const baton = this.add.image(sx, this.trackY - 2, "cleaver_baton").setScale(batonScale).setDepth(26);
          this.trackContainer.add(baton);
          this.cleaverSprites.set(slotNum, baton);
        }
      }
      this.drawCursorAndGuides();
    }
    drawCursorAndGuides() {
      if (!this.cursorGraphic || !this.guideGraphics) return;
      this.cursorGraphic.clear();
      this.guideGraphics.clear();
      const item = this.currentWordItem();
      if (!item) return;
      if (this.phase === "slicing") {
        const activeSlot = this.dragHoverSlot ?? this.selectedCursorSlot;
        const sx = this.slotXs[activeSlot - 1];
        if (sx !== void 0) {
          this.cursorGraphic.lineStyle(3, 16774064, 0.9);
          this.cursorGraphic.lineBetween(
            sx,
            this.trackY - this.tileH / 2 - 14,
            sx,
            this.trackY + this.tileH / 2 + 14
          );
          this.cursorGraphic.fillStyle(16767326, 1);
          this.cursorGraphic.fillTriangle(
            sx - 7,
            this.trackY - this.tileH / 2 - 22,
            sx + 7,
            this.trackY - this.tileH / 2 - 22,
            sx,
            this.trackY - this.tileH / 2 - 12
          );
        }
      }
      if (this.showCorrectGuide) {
        for (const targetSlot of item.splits) {
          const sx = this.slotXs[targetSlot - 1];
          if (sx === void 0) continue;
          this.guideGraphics.lineStyle(5, 448160, 1);
          this.guideGraphics.lineBetween(
            sx,
            this.trackY - this.tileH / 2 - 18,
            sx,
            this.trackY + this.tileH / 2 + 18
          );
          this.guideGraphics.fillStyle(448160, 1);
          this.guideGraphics.fillCircle(sx, this.trackY - this.tileH / 2 - 18, 7);
          this.guideGraphics.fillCircle(sx, this.trackY + this.tileH / 2 + 18, 7);
        }
      }
    }
    triggerMarch() {
      if (this.phase !== "slicing") return;
      const item = this.currentWordItem();
      if (!item) return;
      paradeAudio.unlockAndStartBgm();
      paradeAudio.playUi();
      const placed = Array.from(this.placedSplits).sort((a, b) => a - b);
      const target = item.splits;
      this.marchCorrect = placed.length === target.length && placed.every((v, idx) => v === target[idx]);
      this.marchChunks = this.computeChunks(placed);
      this.marchHitIndex = -1;
      this.marchStumbled = false;
      this.marchElapsed = 0;
      this.marchStumbleIdx = -1;
      if (!this.marchCorrect) {
        let firstMismatchSlot = null;
        for (let s = 1; s < item.word.length; s++) {
          const hasP = this.placedSplits.has(s);
          const hasT = target.includes(s);
          if (hasP !== hasT) {
            firstMismatchSlot = s;
            break;
          }
        }
        this.marchStumbleIdx = firstMismatchSlot ?? Math.ceil(item.word.length / 2);
      }
      this.phase = "marching";
      this.marchStartX = this.drumMajor?.x ?? this.trackLeftX - 58;
      this.marchEndX = this.marchCorrect ? this.trackRightX + 66 : this.slotXs[(this.marchStumbleIdx || 1) - 1] ?? (this.trackLeftX + this.trackRightX) / 2;
      const beatDuration = 0.44;
      this.marchDuration = this.marchCorrect ? Math.max(1.1, this.marchChunks.length * beatDuration + 0.35) : Math.max(0.65, (this.marchEndX - this.marchStartX) / Math.max(1, this.trackRightX - this.trackLeftX) * 1.15);
      const speed = Math.abs(this.marchEndX - this.marchStartX) / Math.max(0.3, this.marchDuration);
      if (this.drumMajor) {
        playCharAnim(this, this.drumMajor, "drum_major_march", {
          speedPxPerSec: speed,
          scale: this.charScale
        });
        this.drumMajorAnim = "drum_major_march";
      }
      if (this.snareDrummer) {
        playCharAnim(this, this.snareDrummer, "snare_drummer_march", {
          speedPxPerSec: speed,
          scale: this.charScale
        });
      }
      if (this.bassDrummer) {
        playCharAnim(this, this.bassDrummer, "bass_drummer_march", {
          speedPxPerSec: speed,
          scale: this.charScale
        });
      }
      this.syncGameHandle();
    }
    onChunkBeatHit(chunkIdx) {
      const item = this.currentWordItem();
      const ch = this.marchChunks[chunkIdx];
      if (!item || !ch) return;
      this.marchHitIndex = chunkIdx;
      this.rebuildWordVisuals();
      const stressed = (item.stress[chunkIdx] ?? (chunkIdx === 0 ? 1 : 0)) === 1;
      const isFinal = chunkIdx === this.marchChunks.length - 1;
      paradeAudio.playBeat(stressed, isFinal);
      for (let i = ch.startIdx; i < ch.endIdx; i++) {
        const txt = this.letterTexts[i];
        if (!txt) continue;
        this.tweens.add({
          targets: txt,
          y: this.trackY - (stressed ? 16 : 10),
          scaleX: stressed ? 1.2 : 1.12,
          scaleY: stressed ? 1.2 : 1.12,
          duration: 130,
          yoyo: true,
          ease: "Back.easeOut"
        });
      }
      this.spawnBeatRing(ch.centerX, this.trackY, stressed);
    }
    spawnBeatRing(x, y, stressed) {
      const ring = this.add.graphics().setDepth(24);
      const state = { r: 16, alpha: 0.95 };
      const color = stressed ? 16767326 : 5032432;
      this.tweens.add({
        targets: state,
        r: stressed ? 76 : 56,
        alpha: 0,
        duration: 360,
        ease: "Cubic.easeOut",
        onUpdate: () => {
          ring.clear();
          ring.lineStyle(stressed ? 6 : 4, color, state.alpha);
          ring.strokeCircle(x, y, state.r);
        },
        onComplete: () => ring.destroy()
      });
    }
    resolveMarchSuccess() {
      const item = this.currentWordItem();
      if (!item) return;
      this.phase = "feedback";
      this.correctCount += 1;
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const mult = this.getMultiplier();
      const feverBonus = this.feverActive ? 2 : 1;
      const gained = 100 * item.syllables.length * mult * feverBonus;
      this.score += gained;
      let triggeredFeverNow = false;
      if (this.feverActive) {
        this.feverWordsLeft -= 1;
        if (this.feverWordsLeft <= 0) {
          this.feverActive = false;
          this.fever = 0;
          paradeAudio.setFeverDuck(false);
        }
      } else {
        const feverGain = item.syllables.length >= 3 ? 35 : 25;
        this.fever = Math.min(100, this.fever + feverGain);
        if (this.fever >= 100) {
          this.feverActive = true;
          this.feverWordsLeft = 3;
          triggeredFeverNow = true;
          paradeAudio.playFever();
          paradeAudio.setFeverDuck(true);
        }
      }
      if (!triggeredFeverNow) {
        paradeAudio.playFanfare();
      }
      if (this.drumMajor) {
        playCharAnim(this, this.drumMajor, "drum_major_celebrate", {
          forceRestart: true,
          scale: this.charScale
        });
        this.drumMajorAnim = "drum_major_celebrate";
      }
      if (this.snareDrummer) {
        playCharAnim(this, this.snareDrummer, "snare_drummer_idle", { scale: this.charScale });
      }
      if (this.bassDrummer) {
        playCharAnim(this, this.bassDrummer, "bass_drummer_idle", { scale: this.charScale });
      }
      this.spawnFloatingBanner(
        this.scale.width / 2,
        this.trackY - this.tileH / 2 - 44,
        triggeredFeverNow ? `FEVER PARADE! +${gained}` : `PERFECT BEAT! +${gained}`,
        triggeredFeverNow ? "#ffe66d" : "#7ef9a0"
      );
      this.spawnCelebrationBurst(this.scale.width / 2, this.groundY - 40);
      this.updateStatusBanner(
        `${item.syllables.join(" \u2022 ").toUpperCase()}  \u2014  GREAT MARCH!`,
        triggeredFeverNow ? "CROWD GOES WILD! 2x FEVER POINTS ACTIVE!" : item.hint
      );
      this.updateHud();
      this.feedbackTimer = 1.45;
      this.syncGameHandle();
    }
    resolveMarchStumble() {
      const item = this.currentWordItem();
      if (!item) return;
      this.phase = "feedback";
      this.marchStumbled = true;
      this.streak = 0;
      if (!this.feverActive) {
        this.fever = Math.max(0, this.fever - 15);
      }
      this.showCorrectGuide = true;
      paradeAudio.playStumble();
      this.cameras.main.shake(180, 6e-3);
      if (this.drumMajor) {
        playCharAnim(this, this.drumMajor, "drum_major_stumble", {
          forceRestart: true,
          scale: this.charScale
        });
        this.drumMajorAnim = "drum_major_stumble";
      }
      if (this.snareDrummer) {
        playCharAnim(this, this.snareDrummer, "snare_drummer_idle", { scale: this.charScale });
      }
      if (this.bassDrummer) {
        playCharAnim(this, this.bassDrummer, "bass_drummer_idle", { scale: this.charScale });
      }
      this.drawCursorAndGuides();
      this.spawnFloatingBanner(
        this.scale.width / 2,
        this.trackY - this.tileH / 2 - 44,
        `SPLIT: ${item.syllables.join(" - ").toUpperCase()}`,
        "#ff9f68"
      );
      this.updateStatusBanner(
        `TRY THIS BEAT: ${item.syllables.join(" \u2022 ").toUpperCase()}`,
        item.hint
      );
      this.updateHud();
      this.feedbackTimer = 2.2;
      this.syncGameHandle();
    }
    spawnFloatingBanner(x, y, text, color) {
      const t = this.add.text(x, y, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "30px",
        color,
        stroke: "#2b1038",
        strokeThickness: 6
      }).setOrigin(0.5).setDepth(50);
      this.tweens.add({
        targets: t,
        y: y - 46,
        alpha: 0,
        duration: 1150,
        ease: "Cubic.easeOut",
        onComplete: () => t.destroy()
      });
    }
    spawnCelebrationBurst(x, y) {
      for (let i = 0; i < 18; i++) {
        const p = this.add.image(x + (Math.random() - 0.5) * 260, y, "confetti_piece").setDepth(48).setTint(CONFETTI_COLORS[i % CONFETTI_COLORS.length]).setScale(0.75 + Math.random() * 0.55);
        const vx = (Math.random() - 0.5) * 220;
        const vy = -120 - Math.random() * 140;
        this.tweens.add({
          targets: p,
          x: p.x + vx,
          y: p.y + vy + 180,
          angle: (Math.random() - 0.5) * 420,
          alpha: 0,
          duration: 900 + Math.random() * 300,
          ease: "Quad.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    spawnConfettiGust() {
      if (this.phase !== "slicing") return;
      if (this.confettiPieces.length > 10) return;
      this.gustClearedBonusGiven = false;
      const count = this.feverActive ? 14 : 10;
      const spanW = Math.max(160, this.trackRightX - this.trackLeftX);
      for (let i = 0; i < count; i++) {
        const sx = this.trackLeftX - 40 - Math.random() * 120;
        const sy = this.trackY + (Math.random() - 0.5) * (this.tileH + 24);
        const img = this.add.image(sx, sy, "confetti_piece").setDepth(34).setTint(CONFETTI_COLORS[i % CONFETTI_COLORS.length]).setScale(1.15 + Math.random() * 0.65).setAngle(Math.random() * 360);
        this.confettiPieces.push({
          sprite: img,
          vx: 75 + Math.random() * 65 + spanW / 800 * 35,
          vy: (Math.random() - 0.5) * 22,
          rotSpeed: (Math.random() - 0.5) * 220,
          swayPhase: Math.random() * Math.PI * 2,
          brushed: false
        });
      }
    }
    brushConfettiAt(x, y) {
      let brushedNow = 0;
      let remainingUnbrushed = 0;
      for (const c of this.confettiPieces) {
        if (c.brushed) continue;
        const dist = import_phaser4.default.Math.Distance.Between(x, y, c.sprite.x, c.sprite.y);
        if (dist < 56) {
          c.brushed = true;
          c.vx = (c.sprite.x >= x ? 1 : -1) * (240 + Math.random() * 140);
          c.vy = -180 - Math.random() * 120;
          c.rotSpeed *= 3;
          brushedNow += 1;
        } else {
          remainingUnbrushed += 1;
        }
      }
      if (brushedNow > 0) {
        paradeAudio.playBrush();
        if (remainingUnbrushed === 0 && !this.gustClearedBonusGiven) {
          this.gustClearedBonusGiven = true;
          this.score += 15;
          this.updateHud();
          this.spawnFloatingBanner(x, Math.max(120, y - 28), "GUST CLEARED! +15", "#4cc9f0");
        }
      }
    }
    clearConfetti() {
      for (const c of this.confettiPieces) {
        c.sprite.destroy();
      }
      this.confettiPieces = [];
    }
    updateStatusBanner(title, subtitle) {
      this.statusText?.setText(title);
      this.hintText?.setText(subtitle);
    }
    updateHud() {
      const mult = this.getMultiplier();
      this.scoreText?.setText(`SCORE: ${this.score.toLocaleString()}`);
      this.streakText?.setText(`x${mult}`);
      this.progressText?.setText(`WORD ${Math.min(this.wordIndex + 1, this.words.length)} / ${this.words.length}`);
      this.feverLabel?.setText(
        this.feverActive ? `FEVER 2x! (${this.feverWordsLeft} LEFT)` : "FEVER METER"
      );
      this.drawFeverBar();
      this.drawStreakBadge(mult);
    }
    drawStreakBadge(mult) {
      if (!this.streakBadgeBg || !this.streakText) return;
      this.streakBadgeBg.clear();
      const x = this.streakText.x;
      const y = this.streakText.y;
      const fill = mult >= 4 ? 16731501 : mult === 3 ? 16752412 : mult === 2 ? 448160 : 16767326;
      this.streakBadgeBg.fillStyle(fill, 1);
      this.streakBadgeBg.fillRoundedRect(x - 24, y - 16, 48, 32, 10);
      this.streakBadgeBg.lineStyle(2.5, 2822200, 1);
      this.streakBadgeBg.strokeRoundedRect(x - 24, y - 16, 48, 32, 10);
    }
    drawFeverBar() {
      if (!this.feverBarBg || !this.feverBarFill || !this.feverLabel) return;
      const cx = this.feverLabel.x;
      const by = this.feverLabel.y + 18;
      const barW = Math.min(240, Math.max(130, this.scale.width * 0.22));
      const barH = 16;
      this.feverBarBg.clear();
      this.feverBarBg.fillStyle(2166064, 0.92);
      this.feverBarBg.fillRoundedRect(cx - barW / 2, by - barH / 2, barW, barH, 8);
      this.feverBarBg.lineStyle(2.5, this.feverActive ? 16770669 : 14262587, 1);
      this.feverBarBg.strokeRoundedRect(cx - barW / 2, by - barH / 2, barW, barH, 8);
      const pct = this.feverActive ? 1 : import_phaser4.default.Math.Clamp(this.fever / 100, 0, 1);
      this.feverBarFill.clear();
      if (pct > 0.01) {
        const fillColor = this.feverActive ? 16731501 : 16758531;
        this.feverBarFill.fillStyle(fillColor, 1);
        this.feverBarFill.fillRoundedRect(
          cx - barW / 2 + 3,
          by - barH / 2 + 3,
          Math.max(8, (barW - 6) * pct),
          barH - 6,
          6
        );
      }
    }
    finishParade() {
      const newSave = {
        bestScore: Math.max(this.saveData.bestScore, this.score),
        bestStreak: Math.max(this.saveData.bestStreak, this.bestStreak),
        paradesCompleted: this.saveData.paradesCompleted + 1
      };
      void saveState("syllable_drumline_save_v1", newSave);
      this.scene.start("SummaryScene", {
        score: this.score,
        correctCount: this.correctCount,
        totalWords: this.words.length,
        bestStreak: this.bestStreak,
        saveData: newSave
      });
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
      this.rebuildWordObjects();
    }
    layout(w, h) {
      const compact = h < 460 || w < 640;
      if (this.bgTile) {
        this.bgTile.setSize(w, h);
        const texScale = Math.max(h / 1024, 0.42);
        this.bgTile.setTileScale(texScale, texScale);
      }
      const hudH = compact ? 54 : 68;
      this.groundY = Math.round(h * (compact ? 0.49 : 0.49));
      this.trackY = Math.round(h * (compact ? 0.67 : 0.66));
      this.charScale = import_phaser4.default.Math.Clamp(h / 740, 0.56, 0.96);
      if (this.crowdTile) {
        const crowdScale = Math.max(h * 0.58 / 1024, 0.28);
        this.crowdTile.setPosition(0, this.groundY + (compact ? 14 : 24));
        this.crowdTile.setSize(w, h * 0.48);
        this.crowdTile.setTileScale(crowdScale, crowdScale);
      }
      if (this.stageGraphics) {
        this.stageGraphics.clear();
        const roadTop = this.groundY - (compact ? 16 : 22);
        this.stageGraphics.fillStyle(3809864, 0.88);
        this.stageGraphics.fillRect(0, roadTop, w, h - roadTop);
        this.stageGraphics.fillStyle(16767326, 1);
        this.stageGraphics.fillRect(0, roadTop, w, 4);
        this.stageGraphics.fillStyle(14231096, 1);
        this.stageGraphics.fillRect(0, roadTop + 4, w, 3);
        this.stageGraphics.lineStyle(1.5, 16767326, 0.16);
        for (const offset of [-32, -16, 0, 16, 32]) {
          const ly = this.trackY + offset;
          this.stageGraphics.lineBetween(0, ly, w, ly);
        }
      }
      if (this.hudGraphics) {
        this.hudGraphics.clear();
        this.hudGraphics.fillStyle(2363704, 0.88);
        this.hudGraphics.fillRect(0, 0, w, hudH);
        this.hudGraphics.fillStyle(16767326, 1);
        this.hudGraphics.fillRect(0, hudH - 3, w, 3);
      }
      const leftPad = compact ? 58 : 24;
      if (this.scoreText) {
        this.scoreText.setFontSize(compact ? "17px" : "22px");
        this.scoreText.setPosition(leftPad, compact ? 18 : 22);
      }
      if (this.progressText) {
        this.progressText.setFontSize(compact ? "12px" : "14px");
        this.progressText.setPosition(leftPad, compact ? 38 : 46);
      }
      if (this.streakText) {
        this.streakText.setFontSize(compact ? "16px" : "20px");
        const sx = leftPad + (compact ? 138 : 185);
        this.streakText.setPosition(sx, hudH / 2);
      }
      if (this.feverLabel) {
        this.feverLabel.setFontSize(compact ? "12px" : "14px");
        this.feverLabel.setPosition(w * 0.52, compact ? 16 : 20);
      }
      if (this.muteBtn) {
        this.muteBtn.setPosition(w - 44, hudH / 2);
        this.muteBtn.setScale(compact ? 0.86 : 1);
      }
      if (this.hearBtn) {
        this.hearBtn.setPosition(w - (compact ? 108 : 120), hudH / 2);
        this.hearBtn.setScale(compact ? 0.86 : 1);
      }
      const statusY = hudH + (compact ? 24 : 34);
      const statusW = Math.min(w - 32, compact ? 460 : 580);
      const statusH = compact ? 38 : 48;
      if (this.statusBg) {
        this.statusBg.clear();
        this.statusBg.fillStyle(2626368, 0.78);
        this.statusBg.fillRoundedRect(w / 2 - statusW / 2, statusY - statusH / 2, statusW, statusH, 14);
        this.statusBg.lineStyle(2, 16767326, 0.85);
        this.statusBg.strokeRoundedRect(w / 2 - statusW / 2, statusY - statusH / 2, statusW, statusH, 14);
      }
      if (this.statusText) {
        this.statusText.setFontSize(compact ? "15px" : "19px");
        this.statusText.setPosition(w / 2, statusY - (compact ? 7 : 9));
      }
      if (this.hintText) {
        this.hintText.setFontSize(compact ? "11px" : "13px");
        this.hintText.setPosition(w / 2, statusY + (compact ? 9 : 11));
      }
      const btnY = h - (compact ? 42 : 60);
      if (this.marchBtn) {
        this.marchBtn.setPosition(w / 2 + (compact ? 48 : 66), btnY);
        this.marchBtn.setScale(compact ? 0.84 : 1);
      }
      if (this.clearBtn) {
        this.clearBtn.setPosition(w / 2 - (compact ? 104 : 126), btnY);
        this.clearBtn.setScale(compact ? 0.84 : 1);
      }
      if (this.controlHintText) {
        this.controlHintText.setVisible(!compact);
        this.controlHintText.setPosition(w / 2, h - 16);
      }
      this.updateHud();
    }
    pollGamepad() {
      const pads = typeof navigator !== "undefined" ? navigator.getGamepads?.() : null;
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const left = (pad.axes[0] ?? 0) < -0.5 || Boolean(pad.buttons[14]?.pressed);
      const right = (pad.axes[0] ?? 0) > 0.5 || Boolean(pad.buttons[15]?.pressed);
      const btnA = Boolean(pad.buttons[0]?.pressed);
      const btnB = Boolean(pad.buttons[1]?.pressed);
      const btnX = Boolean(pad.buttons[2]?.pressed);
      if (left && !this.prevPadLeft) this.moveCursor(-1);
      if (right && !this.prevPadRight) this.moveCursor(1);
      if (btnX && !this.prevPadX) this.toggleSlot(this.selectedCursorSlot);
      if (btnA && !this.prevPadA) this.triggerMarch();
      if (btnB && !this.prevPadB && this.phase === "slicing") {
        this.placedSplits.clear();
        paradeAudio.playSlice(false);
        this.rebuildWordVisuals();
      }
      this.prevPadLeft = left;
      this.prevPadRight = right;
      this.prevPadA = btnA;
      this.prevPadB = btnB;
      this.prevPadX = btnX;
    }
    stepSimulation(dt) {
      if (this.isPaused) return;
      const bgSpeed = this.phase === "marching" ? 92 : this.feverActive ? 45 : 14;
      this.scrollX += bgSpeed * dt;
      if (this.bgTile) this.bgTile.tilePositionX = this.scrollX;
      if (this.crowdTile) {
        this.crowdTile.tilePositionX = this.scrollX * 1.25;
        if (this.feverActive) {
          this.crowdBouncePhase += dt * 9.5;
          this.crowdTile.setAlpha(0.72);
          const baseCrowdY = this.groundY + (this.scale.height < 460 ? 14 : 24);
          this.crowdTile.y = baseCrowdY - Math.abs(Math.sin(this.crowdBouncePhase)) * 12;
        } else {
          this.crowdTile.setAlpha(0.28);
        }
      }
      if (this.feverBeams) {
        if (this.feverActive) {
          this.feverBeamTime += dt;
          this.feverBeams.setAlpha(0.22);
          this.feverBeams.clear();
          const w = this.scale.width;
          const h = this.scale.height;
          for (let i = 0; i < 3; i++) {
            const bx = w * (0.2 + i * 0.3);
            const sway = Math.sin(this.feverBeamTime * 2.2 + i * 1.7) * 140;
            this.feverBeams.fillStyle(i % 2 === 0 ? 16770669 : 16734858, 0.55);
            this.feverBeams.fillTriangle(bx, h * 0.5, bx - 90 + sway, 0, bx + 90 + sway, 0);
          }
        } else {
          this.feverBeams.setAlpha(0);
        }
      }
      if (this.phase === "slicing") {
        this.gustTimer -= dt;
        if (this.gustTimer <= 0) {
          this.spawnConfettiGust();
          this.gustTimer = this.feverActive ? 4.8 : 6.8;
        }
      }
      for (let i = this.confettiPieces.length - 1; i >= 0; i--) {
        const c = this.confettiPieces[i];
        c.swayPhase += dt * 5;
        c.sprite.x += c.vx * dt;
        c.sprite.y += (c.vy + Math.sin(c.swayPhase) * 26) * dt;
        c.sprite.angle += c.rotSpeed * dt;
        if (c.brushed) {
          c.sprite.alpha = Math.max(0, c.sprite.alpha - dt * 2.4);
        }
        if (c.sprite.x > this.scale.width + 60 || c.sprite.x < -180 || c.sprite.y < -80 || c.sprite.y > this.scale.height + 60 || c.sprite.alpha <= 0.02) {
          c.sprite.destroy();
          this.confettiPieces.splice(i, 1);
        }
      }
      if (this.phase === "marching") {
        this.marchElapsed += dt;
        const t = import_phaser4.default.Math.Clamp(this.marchElapsed / Math.max(0.2, this.marchDuration), 0, 1);
        const dmX = import_phaser4.default.Math.Linear(this.marchStartX, this.marchEndX, t);
        const gap = Math.max(54, 78 * this.charScale);
        if (this.drumMajor) this.drumMajor.x = dmX;
        if (this.snareDrummer) this.snareDrummer.x = dmX - gap;
        if (this.bassDrummer) this.bassDrummer.x = dmX - gap * 2;
        for (let c = 0; c < this.marchChunks.length; c++) {
          if (c > this.marchHitIndex && dmX >= this.marchChunks[c].centerX - 8) {
            if (!this.marchCorrect && dmX >= this.marchEndX - 10) break;
            this.onChunkBeatHit(c);
          }
        }
        if (t >= 1) {
          if (this.marchCorrect) {
            this.resolveMarchSuccess();
          } else {
            this.resolveMarchStumble();
          }
        }
      } else if (this.phase === "feedback") {
        this.feedbackTimer -= dt;
        if (this.feedbackTimer <= 0) {
          if (this.wordIndex + 1 >= this.words.length) {
            this.finishParade();
          } else {
            this.loadWord(this.wordIndex + 1);
          }
        }
      }
    }
    update(_time, delta) {
      this.pollGamepad();
      const dt = Math.min(delta, 50) / 1e3;
      this.stepSimulation(dt);
      this.syncGameHandle();
    }
    setSplitsProgrammatic(splits) {
      if (this.phase !== "slicing") return;
      this.placedSplits = new Set(splits);
      this.rebuildWordVisuals();
      this.syncGameHandle();
    }
    syncGameHandle() {
      if (!window.game) return;
      const item = this.currentWordItem();
      window.game.state = {
        screen: "playing",
        score: this.score,
        lives: 3,
        streak: this.streak,
        bestStreak: this.bestStreak,
        multiplier: this.getMultiplier(),
        fever: this.fever,
        feverActive: this.feverActive,
        wordIndex: this.wordIndex,
        totalWords: this.words.length,
        correctCount: this.correctCount,
        currentWord: item?.word ?? "",
        targetSplits: item?.splits ?? [],
        placedSplits: Array.from(this.placedSplits).sort((a, b) => a - b),
        phase: this.phase,
        player: {
          x: Math.round(this.drumMajor?.x ?? 0),
          y: Math.round(this.drumMajor?.y ?? 0),
          anim: this.drumMajorAnim
        }
      };
      window.game.placeSplits = (splits) => this.setSplitsProgrammatic(splits);
      window.game.triggerMarch = () => this.triggerMarch();
    }
  };

  // src/scenes/SummaryScene.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());
  var SummaryScene = class extends import_phaser5.default.Scene {
    bgTile;
    crowdTile;
    cardContainer;
    cardBg;
    titleText;
    scoreText;
    statsText;
    bestText;
    playAgainBtn;
    drumMajor;
    summary = {
      score: 0,
      correctCount: 0,
      totalWords: 10,
      bestStreak: 0,
      saveData: { bestScore: 0, bestStreak: 0, paradesCompleted: 0 }
    };
    restarting = false;
    scrollX = 0;
    constructor() {
      super("SummaryScene");
    }
    init(data) {
      this.restarting = false;
      this.scrollX = 0;
      this.summary = {
        score: data?.score ?? 0,
        correctCount: data?.correctCount ?? 0,
        totalWords: data?.totalWords ?? 10,
        bestStreak: data?.bestStreak ?? 0,
        saveData: data?.saveData ?? { bestScore: 0, bestStreak: 0, paradesCompleted: 0 }
      };
    }
    create() {
      const { width, height } = this.scale;
      paradeAudio.playFanfare();
      this.bgTile = this.add.tileSprite(0, 0, width, height, "parade_street").setOrigin(0, 0);
      this.crowdTile = this.add.tileSprite(0, height, width, height, "crowd_layer").setOrigin(0, 1).setAlpha(0.55);
      const dmKey = this.textures.exists("drum_major_celebrate__f000") ? "drum_major_celebrate__f000" : "drum_major_static";
      this.drumMajor = this.add.sprite(0, 0, dmKey).setDepth(15);
      playCharAnim(this, this.drumMajor, "drum_major_march", { speedPxPerSec: 100 });
      this.cardContainer = this.add.container(0, 0).setDepth(20);
      this.cardBg = this.add.graphics();
      this.cardContainer.add(this.cardBg);
      const acc = Math.round(this.summary.correctCount / Math.max(1, this.summary.totalWords) * 100);
      const headline = acc >= 90 ? "GRAND PARADE CHAMPION!" : acc >= 70 ? "AWESOME DRUMLINE!" : "PARADE COMPLETE!";
      this.titleText = this.add.text(0, -86, headline, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "36px",
        color: "#ffd95e",
        stroke: "#2b1038",
        strokeThickness: 7
      }).setOrigin(0.5);
      this.scoreText = this.add.text(0, -28, `${this.summary.score.toLocaleString()} PTS`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "46px",
        color: "#fff9ea",
        stroke: "#b81d38",
        strokeThickness: 7
      }).setOrigin(0.5);
      this.statsText = this.add.text(
        0,
        28,
        `Accuracy: ${this.summary.correctCount}/${this.summary.totalWords} (${acc}%)   \u2022   Best Streak: ${this.summary.bestStreak}`,
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "18px",
          color: "#7ef9a0",
          stroke: "#2b1038",
          strokeThickness: 4,
          align: "center"
        }
      ).setOrigin(0.5);
      this.bestText = this.add.text(
        0,
        62,
        `All-Time Best: ${this.summary.saveData.bestScore.toLocaleString()} pts`,
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "15px",
          color: "#ffe484",
          stroke: "#2b1038",
          strokeThickness: 3
        }
      ).setOrigin(0.5);
      this.cardContainer.add([this.titleText, this.scoreText, this.statsText, this.bestText]);
      this.playAgainBtn = this.add.container(0, 0).setDepth(25);
      const bw = 240;
      const bh = 60;
      const bBg = this.add.graphics().fillStyle(14231096, 1).fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 18).lineStyle(4, 16767326, 1).strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);
      const bTxt = this.add.text(0, 0, "PLAY AGAIN", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "28px",
        color: "#fff9ea",
        stroke: "#2b1038",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.playAgainBtn.add([bBg, bTxt]);
      this.playAgainBtn.setSize(bw, bh).setInteractive({ useHandCursor: true });
      this.playAgainBtn.on("pointerdown", () => this.playAgain());
      this.input.keyboard?.on("keydown-ENTER", () => this.playAgain());
      this.input.keyboard?.on("keydown-SPACE", () => this.playAgain());
      this.layout(width, height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      this.syncGameHandle();
    }
    playAgain() {
      if (this.restarting) return;
      this.restarting = true;
      paradeAudio.playUi();
      this.scene.start("ParadeScene", { saveData: this.summary.saveData });
    }
    handleResize(gameSize) {
      this.layout(gameSize.width, gameSize.height);
    }
    layout(w, h) {
      const compact = h < 460 || w < 640;
      if (this.bgTile) {
        this.bgTile.setSize(w, h);
        const s = Math.max(h / 1024, 0.42);
        this.bgTile.setTileScale(s, s);
      }
      if (this.crowdTile) {
        const cs = Math.max(h * 0.62 / 1024, 0.3);
        this.crowdTile.setPosition(0, h);
        this.crowdTile.setSize(w, h * 0.55);
        this.crowdTile.setTileScale(cs, cs);
      }
      const cardW = Math.min(w - 36, compact ? 500 : 580);
      const cardH = compact ? 190 : 230;
      if (this.cardContainer) {
        this.cardContainer.setPosition(w / 2, h * (compact ? 0.38 : 0.4));
      }
      if (this.cardBg) {
        this.cardBg.clear();
        this.cardBg.fillStyle(2626368, 0.9);
        this.cardBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 24);
        this.cardBg.lineStyle(4, 16767326, 1);
        this.cardBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 24);
      }
      if (this.titleText && this.scoreText && this.statsText && this.bestText) {
        this.titleText.setFontSize(compact ? "26px" : "36px").setY(compact ? -64 : -78);
        this.scoreText.setFontSize(compact ? "34px" : "46px").setY(compact ? -18 : -22);
        this.statsText.setFontSize(compact ? "14px" : "18px").setWordWrapWidth(cardW - 32).setY(compact ? 26 : 32);
        this.bestText.setFontSize(compact ? "13px" : "15px").setY(compact ? 58 : 70);
      }
      if (this.playAgainBtn) {
        this.playAgainBtn.setPosition(w / 2, h * (compact ? 0.8 : 0.76));
        this.playAgainBtn.setScale(compact ? 0.88 : 1);
      }
      if (this.drumMajor) {
        const charScale = import_phaser5.default.Math.Clamp(h / 740, 0.56, 0.96);
        playCharAnim(this, this.drumMajor, "drum_major_march", {
          speedPxPerSec: 100,
          scale: charScale
        });
        this.drumMajor.setPosition(Math.max(82, w * 0.14), h - 22);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.scrollX += 46 * dt;
      if (this.bgTile) this.bgTile.tilePositionX = this.scrollX;
      if (this.crowdTile) this.crowdTile.tilePositionX = this.scrollX * 1.25;
    }
    syncGameHandle() {
      if (!window.game) return;
      window.game.state = {
        screen: "gameover",
        score: this.summary.score,
        lives: 3,
        streak: 0,
        bestStreak: this.summary.bestStreak,
        multiplier: 1,
        fever: 0,
        feverActive: false,
        wordIndex: this.summary.totalWords,
        totalWords: this.summary.totalWords,
        correctCount: this.summary.correctCount,
        currentWord: "",
        targetSplits: [],
        placedSplits: [],
        phase: "idle",
        player: {
          x: Math.round(this.drumMajor?.x ?? 0),
          y: Math.round(this.drumMajor?.y ?? 0),
          anim: "drum_major_march"
        }
      };
      window.game.startParade = () => this.playAgain();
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser6.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser6.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
    type: import_phaser6.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#24153d",
    scale: {
      mode: import_phaser6.default.Scale.RESIZE,
      autoCenter: import_phaser6.default.Scale.NO_CENTER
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
    scene: [BootScene, TitleScene, ParadeScene, SummaryScene]
  };
  var phaserGame = new import_phaser6.default.Game(config);
  window.game = {
    state: {
      screen: "title",
      score: 0,
      lives: 3,
      streak: 0,
      bestStreak: 0,
      multiplier: 1,
      fever: 0,
      feverActive: false,
      wordIndex: 0,
      totalWords: 10,
      correctCount: 0,
      currentWord: "",
      targetSplits: [],
      placedSplits: [],
      phase: "idle",
      player: { x: 0, y: 0, anim: "drum_major_idle" }
    },
    sim(seconds) {
      const parade = phaserGame.scene.getScene("ParadeScene");
      if (parade && phaserGame.scene.isActive("ParadeScene")) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          parade.stepSimulation(dt);
        }
      }
    },
    pause() {
      phaserGame.scene.getScenes(true).forEach((s) => s.scene.pause());
    },
    resume() {
      phaserGame.scene.getScenes(false).forEach((s) => {
        if (s.scene.isPaused()) s.scene.resume();
      });
    }
  };
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTExeTA3Ty9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9hbmltSGVscGVyLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9UaXRsZVNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvUGFyYWRlU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvd29yZHMudHMiLCAiLi4vc3JjL3NjZW5lcy9TdW1tYXJ5U2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IFBhcmFkZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvUGFyYWRlU2NlbmUnO1xuaW1wb3J0IHsgU3VtbWFyeVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvU3VtbWFyeVNjZW5lJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKGs6IHN0cmluZykgPT4gYW55IH0gfSlcbiAgICA/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgYmFja2dyb3VuZENvbG9yOiAnIzI0MTUzZCcsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICB9LFxuICByZW5kZXI6IHtcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICB9LFxuICBjYWxsYmFja3M6IHtcbiAgICBwb3N0Qm9vdDogKGdhbWUpID0+IHtcbiAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lKTtcbiAgICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9LFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgVGl0bGVTY2VuZSwgUGFyYWRlU2NlbmUsIFN1bW1hcnlTY2VuZV0sXG59O1xuXG5jb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbndpbmRvdy5nYW1lID0ge1xuICBzdGF0ZToge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICBzY29yZTogMCxcbiAgICBsaXZlczogMyxcbiAgICBzdHJlYWs6IDAsXG4gICAgYmVzdFN0cmVhazogMCxcbiAgICBtdWx0aXBsaWVyOiAxLFxuICAgIGZldmVyOiAwLFxuICAgIGZldmVyQWN0aXZlOiBmYWxzZSxcbiAgICB3b3JkSW5kZXg6IDAsXG4gICAgdG90YWxXb3JkczogMTAsXG4gICAgY29ycmVjdENvdW50OiAwLFxuICAgIGN1cnJlbnRXb3JkOiAnJyxcbiAgICB0YXJnZXRTcGxpdHM6IFtdLFxuICAgIHBsYWNlZFNwbGl0czogW10sXG4gICAgcGhhc2U6ICdpZGxlJyxcbiAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCwgYW5pbTogJ2RydW1fbWFqb3JfaWRsZScgfSxcbiAgfSxcbiAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgIGNvbnN0IHBhcmFkZSA9IHBoYXNlckdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1BhcmFkZVNjZW5lJykgYXMgUGFyYWRlU2NlbmUgfCBudWxsO1xuICAgIGlmIChwYXJhZGUgJiYgcGhhc2VyR2FtZS5zY2VuZS5pc0FjdGl2ZSgnUGFyYWRlU2NlbmUnKSkge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBwYXJhZGUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH1cbiAgfSxcbiAgcGF1c2UoKSB7XG4gICAgcGhhc2VyR2FtZS5zY2VuZS5nZXRTY2VuZXModHJ1ZSkuZm9yRWFjaCgocykgPT4gcy5zY2VuZS5wYXVzZSgpKTtcbiAgfSxcbiAgcmVzdW1lKCkge1xuICAgIHBoYXNlckdhbWUuc2NlbmUuZ2V0U2NlbmVzKGZhbHNlKS5mb3JFYWNoKChzKSA9PiB7XG4gICAgICBpZiAocy5zY2VuZS5pc1BhdXNlZCgpKSBzLnNjZW5lLnJlc3VtZSgpO1xuICAgIH0pO1xuICB9LFxufTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBTklNX05BTUVTIH0gZnJvbSAnLi4vYW5pbUhlbHBlcic7XG5pbXBvcnQgeyBwYXJhZGVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmFyRmlsbD86IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgc3RhdHVzVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRyYW5zaXRpb25TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0Jvb3RTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy50cmFuc2l0aW9uU3RhcnRlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGN4ID0gd2lkdGggLyAyO1xuICAgIGNvbnN0IGN5ID0gaGVpZ2h0IC8gMjtcblxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzI0MTUzZCcpO1xuXG4gICAgdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIDUyLCAnU1lMTEFCTEUgQkVBVCBEUlVNTElORScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDk1ZScsXG4gICAgICAgIHN0cm9rZTogJyMzYzE2NDInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWluKDM0MCwgd2lkdGggKiAwLjcpO1xuICAgIHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKGN4LCBjeSArIDgsIGJhclcgKyA4LCAyNiwgMHgzYzE2NDIpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhmZmQ5NWUpO1xuXG4gICAgdGhpcy5iYXJGaWxsID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoY3ggLSBiYXJXIC8gMiwgY3kgKyA4LCA0LCAxOCwgMHhmZjVhNWYpXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLnN0YXR1c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5ICsgNDQsICdUdW5pbmcgdGhlIGJyYXNzICYgZHJ1bXMuLi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZTlkMicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsIChwOiBudW1iZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLmJhckZpbGwpIHtcbiAgICAgICAgdGhpcy5iYXJGaWxsLndpZHRoID0gTWF0aC5tYXgoNCwgYmFyVyAqIHApO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gTG9hZCBiYWNrZ3JvdW5kcyAmIGl0ZW0gc3ByaXRlc1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGFyYWRlX3N0cmVldCcsICdhc3NldHMvYmFja2dyb3VuZHMvcGFyYWRlX3N0cmVldC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nyb3dkX2xheWVyJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jcm93ZF9sYXllci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NsZWF2ZXJfYmF0b24nLCAnYXNzZXRzL3Nwcml0ZXMvY2xlYXZlcl9iYXRvbi5wbmcnKTtcblxuICAgIC8vIFN0YXRpYyBpZGxlIGZhbGxiYWNrc1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZHJ1bV9tYWpvcl9zdGF0aWMnLCAnYXNzZXRzL2RydW1fbWFqb3JfaWRsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NuYXJlX2RydW1tZXJfc3RhdGljJywgJ2Fzc2V0cy9zbmFyZV9kcnVtbWVyX2lkbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiYXNzX2RydW1tZXJfc3RhdGljJywgJ2Fzc2V0cy9iYXNzX2RydW1tZXJfaWRsZS5wbmcnKTtcblxuICAgIC8vIExvYWQgYWxsIDggZnJhbWUtc2VxdWVuY2UgYW5pbWF0aW9uIHBhY2tzXG4gICAgZm9yIChjb25zdCBhbmltTmFtZSBvZiBBTklNX05BTUVTKSB7XG4gICAgICB0aGlzLmxvYWQucGFjayhgJHthbmltTmFtZX1fcGFja2AsIGBhc3NldHMvJHthbmltTmFtZX0vcGFjay5qc29uYCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBHZW5lcmF0ZSBzbWFsbCBydW50aW1lIHRleHR1cmVzIGZvciBjb25mZXR0aSAmIGdsb3cgcmluZ3MgKGd1YXJkZWQgYnkgZXhpc3RzKVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2NvbmZldHRpX3BpZWNlJykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoMCwgMCwgMTgsIDEyLCAzKTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdjb25mZXR0aV9waWVjZScsIDE4LCAxMik7XG4gICAgICBnLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc3BhcmtsZV9kb3QnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUoOCwgOCwgOCk7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgnc3BhcmtsZV9kb3QnLCAxNiwgMTYpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgY29uc3QgZm9udHNSZWFkeSA9XG4gICAgICB0eXBlb2YgZG9jdW1lbnQgIT09ICd1bmRlZmluZWQnICYmIGRvY3VtZW50LmZvbnRzXG4gICAgICAgID8gZG9jdW1lbnQuZm9udHMucmVhZHkuY2F0Y2goKCkgPT4gdW5kZWZpbmVkKVxuICAgICAgICA6IFByb21pc2UucmVzb2x2ZSgpO1xuXG4gICAgUHJvbWlzZS5hbGwoW2ZvbnRzUmVhZHksIHBhcmFkZUF1ZGlvLmluaXRBbmRMb2FkKCkuY2F0Y2goKCkgPT4gdW5kZWZpbmVkKV0pLnRoZW4oXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnRyYW5zaXRpb25TdGFydGVkIHx8ICF0aGlzLnNjZW5lLmlzQWN0aXZlKCdCb290U2NlbmUnKSkgcmV0dXJuO1xuICAgICAgICB0aGlzLnRyYW5zaXRpb25TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICAgICAgfVxuICAgICk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7IEFuaW1NZXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBBTklNX05BTUVTID0gW1xuICAnZHJ1bV9tYWpvcl9pZGxlJyxcbiAgJ2RydW1fbWFqb3JfbWFyY2gnLFxuICAnZHJ1bV9tYWpvcl9jZWxlYnJhdGUnLFxuICAnZHJ1bV9tYWpvcl9zdHVtYmxlJyxcbiAgJ3NuYXJlX2RydW1tZXJfaWRsZScsXG4gICdzbmFyZV9kcnVtbWVyX21hcmNoJyxcbiAgJ2Jhc3NfZHJ1bW1lcl9pZGxlJyxcbiAgJ2Jhc3NfZHJ1bW1lcl9tYXJjaCcsXG5dIGFzIGNvbnN0O1xuXG5leHBvcnQgdHlwZSBBbmltTmFtZSA9ICh0eXBlb2YgQU5JTV9OQU1FUylbbnVtYmVyXTtcblxuY29uc3QgRkFMTEJBQ0tfTUVUQTogQW5pbU1ldGEgPSB7XG4gIG9yaWdpbjogWzAuNSwgMC45Nl0sXG4gIHRleHR1cmVTaXplOiBbMTI4LCAyNTZdLFxuICBjb250ZW50Qm94OiBbMCwgMCwgMTI4LCAxMzZdLFxuICBjeWNsZVNlY29uZHM6IDAuNyxcbiAgc3RyaWRlSGVpZ2h0czogMC45LFxuICBkdXJhdGlvblNlY29uZHM6IDAuNjUsXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0QW5pbU1ldGEoc2NlbmU6IFBoYXNlci5TY2VuZSwgYW5pbUtleTogc3RyaW5nKTogQW5pbU1ldGEge1xuICBjb25zdCBkYXRhID0gc2NlbmUuY2FjaGUuanNvbi5nZXQoYCR7YW5pbUtleX1fX2FuaW1zYCkgYXNcbiAgICB8IHtcbiAgICAgICAgb3JpZ2luPzogW251bWJlciwgbnVtYmVyXTtcbiAgICAgICAgdGV4dHVyZVNpemU/OiBbbnVtYmVyLCBudW1iZXJdO1xuICAgICAgICBjb250ZW50Qm94PzogW251bWJlciwgbnVtYmVyLCBudW1iZXIsIG51bWJlcl07XG4gICAgICAgIGN5Y2xlU2Vjb25kcz86IG51bWJlcjtcbiAgICAgICAgc3RyaWRlSGVpZ2h0cz86IG51bWJlcjtcbiAgICAgICAgZHVyYXRpb25TZWNvbmRzPzogbnVtYmVyO1xuICAgICAgfVxuICAgIHwgdW5kZWZpbmVkO1xuICBpZiAoIWRhdGEpIHJldHVybiBGQUxMQkFDS19NRVRBO1xuICByZXR1cm4ge1xuICAgIG9yaWdpbjogZGF0YS5vcmlnaW4gPz8gRkFMTEJBQ0tfTUVUQS5vcmlnaW4sXG4gICAgdGV4dHVyZVNpemU6IGRhdGEudGV4dHVyZVNpemUgPz8gRkFMTEJBQ0tfTUVUQS50ZXh0dXJlU2l6ZSxcbiAgICBjb250ZW50Qm94OiBkYXRhLmNvbnRlbnRCb3ggPz8gRkFMTEJBQ0tfTUVUQS5jb250ZW50Qm94LFxuICAgIGN5Y2xlU2Vjb25kczogZGF0YS5jeWNsZVNlY29uZHMgPz8gRkFMTEJBQ0tfTUVUQS5jeWNsZVNlY29uZHMsXG4gICAgc3RyaWRlSGVpZ2h0czogZGF0YS5zdHJpZGVIZWlnaHRzID8/IEZBTExCQUNLX01FVEEuc3RyaWRlSGVpZ2h0cyxcbiAgICBkdXJhdGlvblNlY29uZHM6IGRhdGEuZHVyYXRpb25TZWNvbmRzID8/IEZBTExCQUNLX01FVEEuZHVyYXRpb25TZWNvbmRzLFxuICB9O1xufVxuXG4vKipcbiAqIFBsYXlzIGEgZnJhbWUtc2VxdWVuY2UgYW5pbWF0aW9uIG9uIGEgUGhhc2VyIFNwcml0ZSwgdXBkYXRpbmcgaXRzIG9yaWdpbiBmcm9tXG4gKiBhbmltYXRpb24uanNvbiBhbmQgb3B0aW9uYWxseSBzeW5jaHJvbml6aW5nIGdhaXQgcGxheWJhY2sgcmF0ZSB0byBzcGVlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHBsYXlDaGFyQW5pbShcbiAgc2NlbmU6IFBoYXNlci5TY2VuZSxcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlLFxuICBhbmltS2V5OiBBbmltTmFtZSxcbiAgb3B0cz86IHsgZm9yY2VSZXN0YXJ0PzogYm9vbGVhbjsgc3BlZWRQeFBlclNlYz86IG51bWJlcjsgc2NhbGU/OiBudW1iZXIgfVxuKTogQW5pbU1ldGEge1xuICBjb25zdCBtZXRhID0gZ2V0QW5pbU1ldGEoc2NlbmUsIGFuaW1LZXkpO1xuICBjb25zdCBzY2FsZSA9IG9wdHM/LnNjYWxlID8/IHNwcml0ZS5zY2FsZVggPz8gMTtcbiAgc3ByaXRlLnNldE9yaWdpbihtZXRhLm9yaWdpblswXSwgbWV0YS5vcmlnaW5bMV0pO1xuICBzcHJpdGUuc2V0U2NhbGUoc2NhbGUpO1xuXG4gIGlmIChzY2VuZS5hbmltcy5leGlzdHMoYW5pbUtleSkpIHtcbiAgICBjb25zdCBjdXJyZW50ID0gc3ByaXRlLmFuaW1zLmN1cnJlbnRBbmltPy5rZXk7XG4gICAgaWYgKG9wdHM/LmZvcmNlUmVzdGFydCB8fCBjdXJyZW50ICE9PSBhbmltS2V5KSB7XG4gICAgICBzcHJpdGUucGxheShhbmltS2V5LCAhb3B0cz8uZm9yY2VSZXN0YXJ0KTtcbiAgICB9XG4gICAgaWYgKG9wdHM/LnNwZWVkUHhQZXJTZWMgJiYgb3B0cy5zcGVlZFB4UGVyU2VjID4gMCAmJiBtZXRhLmN5Y2xlU2Vjb25kcykge1xuICAgICAgY29uc3QgY29udGVudEggPSBNYXRoLm1heChcbiAgICAgICAgNjAsXG4gICAgICAgIChtZXRhLmNvbnRlbnRCb3hbM10gLSBtZXRhLmNvbnRlbnRCb3hbMV0pICogc2NhbGVcbiAgICAgICk7XG4gICAgICBjb25zdCBzdHJpZGUgPSBtZXRhLnN0cmlkZUhlaWdodHMgPz8gMC45O1xuICAgICAgY29uc3QgcmF0ZSA9IChvcHRzLnNwZWVkUHhQZXJTZWMgKiBtZXRhLmN5Y2xlU2Vjb25kcykgLyAoc3RyaWRlICogY29udGVudEgpO1xuICAgICAgc3ByaXRlLmFuaW1zLnRpbWVTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHJhdGUsIDAuNzUsIDEuODUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzcHJpdGUuYW5pbXMudGltZVNjYWxlID0gMTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIG1ldGE7XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY29uc3QgQVVESU9fVFJBQ0tTID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vcGFyYWRlX2JnbS5tcDMnLFxuICBzbmFyZTogJ2Fzc2V0cy9hdWRpby9zZnhfc25hcmUud2F2JyxcbiAgYmFzczogJ2Fzc2V0cy9hdWRpby9zZnhfYmFzcy53YXYnLFxuICBjeW1iYWw6ICdhc3NldHMvYXVkaW8vc2Z4X2N5bWJhbC53YXYnLFxuICBzbGljZTogJ2Fzc2V0cy9hdWRpby9zZnhfc2xpY2Uud2F2JyxcbiAgdW5zbGljZTogJ2Fzc2V0cy9hdWRpby9zZnhfdW5zbGljZS53YXYnLFxuICBzdHVtYmxlOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdHVtYmxlLndhdicsXG4gIGZhbmZhcmU6ICdhc3NldHMvYXVkaW8vc2Z4X2ZhbmZhcmUud2F2JyxcbiAgZmV2ZXI6ICdhc3NldHMvYXVkaW8vc2Z4X2ZldmVyLndhdicsXG4gIGJydXNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9icnVzaC53YXYnLFxuICB1aTogJ2Fzc2V0cy9hdWRpby9zZnhfdWkud2F2Jyxcbn0gYXMgY29uc3Q7XG5cbmNsYXNzIFBhcmFkZUF1ZGlvIHtcbiAgcHVibGljIHJlYWRvbmx5IG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjg1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzeWxsYWJsZV9kcnVtbGluZV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDMwLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGluaXRBbmRMb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZChBVURJT19UUkFDS1MpO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0RmV2ZXJEdWNrKGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5zZXRCZ21Wb2x1bWUoYWN0aXZlID8gMC40NCA6IDAuMzQpO1xuICB9XG5cbiAgcHVibGljIHBsYXlCZWF0KHN0cmVzc2VkOiBib29sZWFuLCBpc0ZpbmFsOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHN0cmVzc2VkKSB7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnYmFzcycsIHsgdm9sdW1lOiAwLjksIGppdHRlcjogMC4wNCB9KTtcbiAgICAgIGlmIChpc0ZpbmFsKSB7XG4gICAgICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdjeW1iYWwnLCB7IHZvbHVtZTogMC43Miwgaml0dGVyOiAwLjAzIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnc25hcmUnLCB7IHZvbHVtZTogMC44Miwgaml0dGVyOiAwLjA2IH0pO1xuICAgICAgaWYgKGlzRmluYWwpIHtcbiAgICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2N5bWJhbCcsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDQgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTbGljZShwbGFjZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChwbGFjZWQgPyAnc2xpY2UnIDogJ3Vuc2xpY2UnLCB7XG4gICAgICB2b2x1bWU6IDAuNzIsXG4gICAgICBqaXR0ZXI6IDAuMDYsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVN0dW1ibGUoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3N0dW1ibGUnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RmFuZmFyZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnZmFuZmFyZScsIHsgdm9sdW1lOiAwLjggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUZldmVyKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdmZXZlcicsIHsgdm9sdW1lOiAwLjkgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUJydXNoKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdicnVzaCcsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMTIgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVVpKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCd1aScsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIC8qKiBPcHRpb25hbCBzcG9rZW4gcHJvbnVuY2lhdGlvbiBjdWUgdXNpbmcgYnJvd3NlciBTcGVlY2hTeW50aGVzaXMgd2hlbiB1bm11dGVkICovXG4gIHB1YmxpYyBzcGVha1dvcmQod29yZDogc3RyaW5nLCBzbG93ID0gZmFsc2UpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGlmICh0eXBlb2Ygd2luZG93ID09PSAndW5kZWZpbmVkJyB8fCAhKCdzcGVlY2hTeW50aGVzaXMnIGluIHdpbmRvdykpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgd2luZG93LnNwZWVjaFN5bnRoZXNpcy5jYW5jZWwoKTtcbiAgICAgIGNvbnN0IHV0dGVyID0gbmV3IFNwZWVjaFN5bnRoZXNpc1V0dGVyYW5jZSh3b3JkKTtcbiAgICAgIHV0dGVyLmxhbmcgPSAnZW4tVVMnO1xuICAgICAgdXR0ZXIucmF0ZSA9IHNsb3cgPyAwLjcyIDogMC45MjtcbiAgICAgIHV0dGVyLnBpdGNoID0gMS4wODtcbiAgICAgIHV0dGVyLnZvbHVtZSA9IDAuODU7XG4gICAgICB3aW5kb3cuc3BlZWNoU3ludGhlc2lzLnNwZWFrKHV0dGVyKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNwZWVjaFN5bnRoZXNpcyB1bmF2YWlsYWJsZSBpbiBoZWFkbGVzcy9yZXN0cmljdGVkIGJyb3dzZXJzOyBzaWxlbnRseSBpZ25vcmVcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHBhcmFkZUF1ZGlvID0gbmV3IFBhcmFkZUF1ZGlvKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBwbGF5Q2hhckFuaW0gfSBmcm9tICcuLi9hbmltSGVscGVyJztcbmltcG9ydCB7IHBhcmFkZUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgYmVzdFNjb3JlOiAwLFxuICBiZXN0U3RyZWFrOiAwLFxuICBwYXJhZGVzQ29tcGxldGVkOiAwLFxufTtcblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnVGlsZT86IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGNyb3dkVGlsZT86IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHJvYWRTdHJpcD86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkcnVtTWFqb3I/OiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIHNuYXJlRHJ1bW1lcj86IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgYmFzc0RydW1tZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuXG4gIHByaXZhdGUgdGl0bGVDb250YWluZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHN0YXJ0QnRuPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJlc3RUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3VidGl0bGVUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGl0bGVNYWluVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRpdGxlU3ViVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJhbm5lckJnPzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgc3RhcnRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzY3JvbGxYID0gMDtcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdUaXRsZVNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5zY3JvbGxYID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuXG4gICAgLy8gMS4gTGl2ZSBzY3JvbGxpbmcgZmVzdGl2YWwgcGFyYWRlIHN0cmVldCBiYWNrZHJvcFxuICAgIHRoaXMuYmdUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB3aWR0aCwgaGVpZ2h0LCAncGFyYWRlX3N0cmVldCcpLnNldE9yaWdpbigwLCAwKTtcblxuICAgIC8vIFN1YnRsZSBjcm93ZCBhbG9uZyB0aGUgYmFja2dyb3VuZCBob3Jpem9uXG4gICAgdGhpcy5jcm93ZFRpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgaGVpZ2h0LCB3aWR0aCwgaGVpZ2h0LCAnY3Jvd2RfbGF5ZXInKVxuICAgICAgLnNldE9yaWdpbigwLCAxKVxuICAgICAgLnNldEFscGhhKDAuMzIpO1xuXG4gICAgLy8gV2FybSBjb2JibGVzdG9uZSBwYXJhZGUgcm9hZCBzdHJpcCBhbG9uZyBib3R0b21cbiAgICB0aGlzLnJvYWRTdHJpcCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAvLyAyLiBBbmltYXRlZCAzLXBlcnNvbiBkcnVtbGluZSBtYXJjaGluZyBqb3lmdWxseSBvbiB0aGUgbGl2ZSB0aXRsZSBzY2VuZSFcbiAgICBjb25zdCBkbUtleSA9IHRoaXMudGV4dHVyZXMuZXhpc3RzKCdkcnVtX21ham9yX21hcmNoX19mMDAwJylcbiAgICAgID8gJ2RydW1fbWFqb3JfbWFyY2hfX2YwMDAnXG4gICAgICA6ICdkcnVtX21ham9yX3N0YXRpYyc7XG4gICAgY29uc3Qgc2RLZXkgPSB0aGlzLnRleHR1cmVzLmV4aXN0cygnc25hcmVfZHJ1bW1lcl9tYXJjaF9fZjAwMCcpXG4gICAgICA/ICdzbmFyZV9kcnVtbWVyX21hcmNoX19mMDAwJ1xuICAgICAgOiAnc25hcmVfZHJ1bW1lcl9zdGF0aWMnO1xuICAgIGNvbnN0IGJkS2V5ID0gdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2Jhc3NfZHJ1bW1lcl9tYXJjaF9fZjAwMCcpXG4gICAgICA/ICdiYXNzX2RydW1tZXJfbWFyY2hfX2YwMDAnXG4gICAgICA6ICdiYXNzX2RydW1tZXJfc3RhdGljJztcblxuICAgIHRoaXMuYmFzc0RydW1tZXIgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgYmRLZXkpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLnNuYXJlRHJ1bW1lciA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCBzZEtleSkuc2V0RGVwdGgoMTEpO1xuICAgIHRoaXMuZHJ1bU1ham9yID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsIGRtS2V5KS5zZXREZXB0aCgxMik7XG5cbiAgICBwbGF5Q2hhckFuaW0odGhpcywgdGhpcy5iYXNzRHJ1bW1lciwgJ2Jhc3NfZHJ1bW1lcl9tYXJjaCcsIHsgc3BlZWRQeFBlclNlYzogMTEwIH0pO1xuICAgIHBsYXlDaGFyQW5pbSh0aGlzLCB0aGlzLnNuYXJlRHJ1bW1lciwgJ3NuYXJlX2RydW1tZXJfbWFyY2gnLCB7IHNwZWVkUHhQZXJTZWM6IDExMCB9KTtcbiAgICBwbGF5Q2hhckFuaW0odGhpcywgdGhpcy5kcnVtTWFqb3IsICdkcnVtX21ham9yX21hcmNoJywgeyBzcGVlZFB4UGVyU2VjOiAxMTAgfSk7XG5cbiAgICAvLyAzLiBUaXRsZSBCYW5uZXIgQ29udGFpbmVyXG4gICAgdGhpcy50aXRsZUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5iYW5uZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5hZGQodGhpcy5iYW5uZXJCZyk7XG5cbiAgICB0aGlzLnRpdGxlTWFpblRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTM0LCAnU1lMTEFCTEUgQkVBVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDk1ZScsXG4gICAgICAgIHN0cm9rZTogJyMzYzE2NDInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDksXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy50aXRsZVN1YlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTYsICdEUlVNTElORScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjZlMCcsXG4gICAgICAgIHN0cm9rZTogJyNiODFkMzgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5zdWJ0aXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgNTYsICdTbGljZSB3b3JkcyBiZXR3ZWVuIHN5bGxhYmxlcywgdGhlbiBoaXQgTUFSQ0ggdG8gYmVhdCB0aGUgZHJ1bSEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjhlYycsXG4gICAgICAgIHN0cm9rZTogJyMyYjEwMzgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmJlc3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDg2LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmU0ODQnLFxuICAgICAgICBzdHJva2U6ICcjMmIxMDM4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudGl0bGVDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMudGl0bGVNYWluVGV4dCxcbiAgICAgIHRoaXMudGl0bGVTdWJUZXh0LFxuICAgICAgdGhpcy5zdWJ0aXRsZVRleHQsXG4gICAgICB0aGlzLmJlc3RUZXh0LFxuICAgIF0pO1xuXG4gICAgLy8gNC4gUHJpbWFyeSBTdGFydCBQYXJhZGUgQ1RBIEJ1dHRvblxuICAgIHRoaXMuc3RhcnRCdG4gPSB0aGlzLmNyZWF0ZVBhcmFkZUJ1dHRvbignU1RBUlQgUEFSQURFJywgMjYwLCA2MiwgMHhkOTI2MzgsIDB4ZmZkOTVlLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0UGFyYWRlKCk7XG4gICAgfSk7XG4gICAgdGhpcy5zdGFydEJ0bi5zZXREZXB0aCgyNSk7XG5cbiAgICAvLyBHZW50bGUgaWRsZSBwdWxzZSBvbiBTdGFydCBidXR0b25cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5zdGFydEJ0bixcbiAgICAgIHNjYWxlWDogMS4wNCxcbiAgICAgIHNjYWxlWTogMS4wNCxcbiAgICAgIGR1cmF0aW9uOiA3NTAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbk91dCcsXG4gICAgfSk7XG5cbiAgICAvLyA1LiBNdXRlIFRvZ2dsZSBCdXR0b24gKHRvcC1yaWdodCBzYWZlIHpvbmUpXG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDMwKTtcbiAgICBjb25zdCBtQmcgPSB0aGlzLmFkZFxuICAgICAgLmdyYXBoaWNzKClcbiAgICAgIC5maWxsU3R5bGUoMHgyZDE3NDYsIDAuODgpXG4gICAgICAuZmlsbFJvdW5kZWRSZWN0KC01MiwgLTIyLCAxMDQsIDQ0LCAxNClcbiAgICAgIC5saW5lU3R5bGUoMi41LCAweGZmZDk1ZSwgMSlcbiAgICAgIC5zdHJva2VSb3VuZGVkUmVjdCgtNTIsIC0yMiwgMTA0LCA0NCwgMTQpO1xuICAgIHRoaXMubXV0ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgcGFyYWRlQXVkaW8uaXNNdXRlZCgpID8gJ1NPVU5EOiBPRkYnIDogJ1NPVU5EOiBPTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmNmUwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tdXRlQnRuLmFkZChbbUJnLCB0aGlzLm11dGVUZXh0XSk7XG4gICAgdGhpcy5tdXRlQnRuLnNldFNpemUoMTA0LCA0NCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubXV0ZUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBwYXJhZGVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSBwYXJhZGVBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVUZXh0Py5zZXRUZXh0KG11dGVkID8gJ1NPVU5EOiBPRkYnIDogJ1NPVU5EOiBPTicpO1xuICAgICAgaWYgKCFtdXRlZCkgcGFyYWRlQXVkaW8ucGxheVVpKCk7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dDogRW50ZXIgb3IgU3BhY2Ugc3RhcnRzIHBhcmFkZVxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4gdGhpcy5zdGFydFBhcmFkZSgpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMuc3RhcnRQYXJhZGUoKSk7XG5cbiAgICAvLyBMb2FkIHNhdmVkIGJlc3Qgc2NvcmUgYXN5bmNocm9ub3VzbHlcbiAgICBsb2FkU3RhdGU8U2F2ZURhdGE+KCdzeWxsYWJsZV9kcnVtbGluZV9zYXZlX3YxJywgREVGQVVMVF9TQVZFKS50aGVuKChkYXRhKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoJ1RpdGxlU2NlbmUnKSkgcmV0dXJuO1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IGRhdGE7XG4gICAgICBpZiAoZGF0YS5iZXN0U2NvcmUgPiAwKSB7XG4gICAgICAgIHRoaXMuYmVzdFRleHQ/LnNldFRleHQoXG4gICAgICAgICAgYEJlc3QgUGFyYWRlOiAke2RhdGEuYmVzdFNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9IHB0cyAgXHUyMDIyICBCZXN0IFN0cmVhazogJHtkYXRhLmJlc3RTdHJlYWt9YFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gTGF5b3V0ICYgcmVzaXplIGxpc3RlbmVyXG4gICAgdGhpcy5sYXlvdXQod2lkdGgsIGhlaWdodCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB9KTtcblxuICAgIC8vIFVwZGF0ZSB3aW5kb3cuZ2FtZSBzdGF0ZSBmb3IgVGl0bGUgc2NyZWVuXG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVQYXJhZGVCdXR0b24oXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGZpbGxDb2xvcjogbnVtYmVyLFxuICAgIGJvcmRlckNvbG9yOiBudW1iZXIsXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXcgPSAocHJlc3NlZDogYm9vbGVhbikgPT4ge1xuICAgICAgYmcuY2xlYXIoKTtcbiAgICAgIGNvbnN0IHlPZmYgPSBwcmVzc2VkID8gMyA6IDA7XG4gICAgICBiZy5maWxsU3R5bGUoMHgyYjEwMzgsIDAuNzUpO1xuICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyICsgNiwgdywgaCwgMTgpO1xuICAgICAgYmcuZmlsbFN0eWxlKGZpbGxDb2xvciwgMSk7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIgKyB5T2ZmLCB3LCBoLCAxOCk7XG4gICAgICBiZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuMTgpO1xuICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiArIDYsIC1oIC8gMiArIDQgKyB5T2ZmLCB3IC0gMTIsIGggKiAwLjQyLCAxMik7XG4gICAgICBiZy5saW5lU3R5bGUoNCwgYm9yZGVyQ29sb3IsIDEpO1xuICAgICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIgKyB5T2ZmLCB3LCBoLCAxOCk7XG4gICAgfTtcbiAgICBkcmF3KGZhbHNlKTtcblxuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmOWVhJyxcbiAgICAgICAgc3Ryb2tlOiAnIzNjMTY0MicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtiZywgdHh0XSk7XG4gICAgY29udGFpbmVyLnNldFNpemUodywgaCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGRyYXcodHJ1ZSk7XG4gICAgICB0eHQueSA9IDM7XG4gICAgICBvbkNsaWNrKCk7XG4gICAgfSk7XG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICBkcmF3KGZhbHNlKTtcbiAgICAgIHR4dC55ID0gMDtcbiAgICB9KTtcbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICBkcmF3KGZhbHNlKTtcbiAgICAgIHR4dC55ID0gMDtcbiAgICB9KTtcbiAgICByZXR1cm4gY29udGFpbmVyO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0UGFyYWRlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXJ0aW5nKSByZXR1cm47XG4gICAgdGhpcy5zdGFydGluZyA9IHRydWU7XG4gICAgcGFyYWRlQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBwYXJhZGVBdWRpby5wbGF5VWkoKTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdQYXJhZGVTY2VuZScsIHsgc2F2ZURhdGE6IHRoaXMuc2F2ZURhdGEgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ2MCB8fCB3IDwgNjQwO1xuXG4gICAgaWYgKHRoaXMuYmdUaWxlKSB7XG4gICAgICB0aGlzLmJnVGlsZS5zZXRTaXplKHcsIGgpO1xuICAgICAgY29uc3QgdGV4U2NhbGUgPSBNYXRoLm1heChoIC8gMTAyNCwgMC40NSk7XG4gICAgICB0aGlzLmJnVGlsZS5zZXRUaWxlU2NhbGUodGV4U2NhbGUsIHRleFNjYWxlKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5jcm93ZFRpbGUpIHtcbiAgICAgIGNvbnN0IGNyb3dkU2NhbGUgPSBNYXRoLm1heCgoaCAqIDAuNjUpIC8gMTAyNCwgMC4zKTtcbiAgICAgIHRoaXMuY3Jvd2RUaWxlLnNldFBvc2l0aW9uKDAsIGggLSBNYXRoLm1heCg0OCwgaCAqIDAuMTQpKTtcbiAgICAgIHRoaXMuY3Jvd2RUaWxlLnNldFNpemUodywgaCAqIDAuNTUpO1xuICAgICAgdGhpcy5jcm93ZFRpbGUuc2V0VGlsZVNjYWxlKGNyb3dkU2NhbGUsIGNyb3dkU2NhbGUpO1xuICAgIH1cblxuICAgIGNvbnN0IHJvYWRIID0gTWF0aC5tYXgoNjYsIE1hdGgubWluKDEzMCwgaCAqIDAuMjIpKTtcbiAgICBjb25zdCBncm91bmRZID0gaCAtIHJvYWRIICogMC40MjtcblxuICAgIGlmICh0aGlzLnJvYWRTdHJpcCkge1xuICAgICAgdGhpcy5yb2FkU3RyaXAuY2xlYXIoKTtcbiAgICAgIHRoaXMucm9hZFN0cmlwLmZpbGxTdHlsZSgweDRhMzA1MiwgMC45Mik7XG4gICAgICB0aGlzLnJvYWRTdHJpcC5maWxsUmVjdCgwLCBoIC0gcm9hZEgsIHcsIHJvYWRIKTtcbiAgICAgIHRoaXMucm9hZFN0cmlwLmZpbGxTdHlsZSgweGZmZDk1ZSwgMSk7XG4gICAgICB0aGlzLnJvYWRTdHJpcC5maWxsUmVjdCgwLCBoIC0gcm9hZEgsIHcsIDUpO1xuICAgICAgdGhpcy5yb2FkU3RyaXAuZmlsbFN0eWxlKDB4ZDkyNjM4LCAxKTtcbiAgICAgIHRoaXMucm9hZFN0cmlwLmZpbGxSZWN0KDAsIGggLSByb2FkSCArIDUsIHcsIDQpO1xuICAgIH1cblxuICAgIC8vIERydW1saW5lIGNoYXJhY3RlcnMgbWFyY2hpbmcgYWxvbmcgdGhlIHBhcmFkZSBib3VsZXZhcmRcbiAgICBjb25zdCBjaGFyU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChoIC8gNjYwLCAwLjYyLCAxLjEyKTtcbiAgICBjb25zdCBzcGFjaW5nID0gTWF0aC5taW4oMTA4LCB3ICogMC4xNCkgKiBjaGFyU2NhbGU7XG4gICAgY29uc3QgY2VudGVyWCA9IHcgKiAwLjU7XG5cbiAgICBpZiAodGhpcy5kcnVtTWFqb3IpIHtcbiAgICAgIHBsYXlDaGFyQW5pbSh0aGlzLCB0aGlzLmRydW1NYWpvciwgJ2RydW1fbWFqb3JfbWFyY2gnLCB7XG4gICAgICAgIHNwZWVkUHhQZXJTZWM6IDExMCxcbiAgICAgICAgc2NhbGU6IGNoYXJTY2FsZSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5kcnVtTWFqb3Iuc2V0UG9zaXRpb24oY2VudGVyWCArIHNwYWNpbmcsIGdyb3VuZFkpO1xuICAgIH1cbiAgICBpZiAodGhpcy5zbmFyZURydW1tZXIpIHtcbiAgICAgIHBsYXlDaGFyQW5pbSh0aGlzLCB0aGlzLnNuYXJlRHJ1bW1lciwgJ3NuYXJlX2RydW1tZXJfbWFyY2gnLCB7XG4gICAgICAgIHNwZWVkUHhQZXJTZWM6IDExMCxcbiAgICAgICAgc2NhbGU6IGNoYXJTY2FsZSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zbmFyZURydW1tZXIuc2V0UG9zaXRpb24oY2VudGVyWCwgZ3JvdW5kWSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmJhc3NEcnVtbWVyKSB7XG4gICAgICBwbGF5Q2hhckFuaW0odGhpcywgdGhpcy5iYXNzRHJ1bW1lciwgJ2Jhc3NfZHJ1bW1lcl9tYXJjaCcsIHtcbiAgICAgICAgc3BlZWRQeFBlclNlYzogMTEwLFxuICAgICAgICBzY2FsZTogY2hhclNjYWxlLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJhc3NEcnVtbWVyLnNldFBvc2l0aW9uKGNlbnRlclggLSBzcGFjaW5nLCBncm91bmRZKTtcbiAgICB9XG5cbiAgICAvLyBUaXRsZSBCYW5uZXJcbiAgICBjb25zdCB0aXRsZVkgPSBjb21wYWN0ID8gaCAqIDAuMjUgOiBoICogMC4yNjtcbiAgICBjb25zdCBiYW5uZXJXID0gTWF0aC5taW4odyAtIDM2LCBjb21wYWN0ID8gNTIwIDogNjIwKTtcbiAgICBjb25zdCBiYW5uZXJIID0gY29tcGFjdCA/IDE0OCA6IDE3ODtcblxuICAgIGlmICh0aGlzLnRpdGxlQ29udGFpbmVyKSB7XG4gICAgICB0aGlzLnRpdGxlQ29udGFpbmVyLnNldFBvc2l0aW9uKHcgLyAyLCB0aXRsZVkpO1xuICAgIH1cbiAgICBpZiAodGhpcy5iYW5uZXJCZykge1xuICAgICAgdGhpcy5iYW5uZXJCZy5jbGVhcigpO1xuICAgICAgdGhpcy5iYW5uZXJCZy5maWxsU3R5bGUoMHgyODEzNDAsIDAuODQpO1xuICAgICAgdGhpcy5iYW5uZXJCZy5maWxsUm91bmRlZFJlY3QoLWJhbm5lclcgLyAyLCAtYmFubmVySCAvIDIsIGJhbm5lclcsIGJhbm5lckgsIDI0KTtcbiAgICAgIHRoaXMuYmFubmVyQmcubGluZVN0eWxlKDQsIDB4ZmZkOTVlLCAxKTtcbiAgICAgIHRoaXMuYmFubmVyQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJhbm5lclcgLyAyLCAtYmFubmVySCAvIDIsIGJhbm5lclcsIGJhbm5lckgsIDI0KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50aXRsZU1haW5UZXh0ICYmIHRoaXMudGl0bGVTdWJUZXh0ICYmIHRoaXMuc3VidGl0bGVUZXh0ICYmIHRoaXMuYmVzdFRleHQpIHtcbiAgICAgIHRoaXMudGl0bGVNYWluVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzM0cHgnIDogJzU0cHgnKTtcbiAgICAgIHRoaXMudGl0bGVNYWluVGV4dC5zZXRZKGNvbXBhY3QgPyAtNDAgOiAtNDYpO1xuXG4gICAgICB0aGlzLnRpdGxlU3ViVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzIycHgnIDogJzM2cHgnKTtcbiAgICAgIHRoaXMudGl0bGVTdWJUZXh0LnNldFkoY29tcGFjdCA/IDYgOiAxMCk7XG5cbiAgICAgIHRoaXMuc3VidGl0bGVUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcpO1xuICAgICAgdGhpcy5zdWJ0aXRsZVRleHQuc2V0V29yZFdyYXBXaWR0aChiYW5uZXJXIC0gMzIpO1xuICAgICAgdGhpcy5zdWJ0aXRsZVRleHQuc2V0WShjb21wYWN0ID8gMzggOiA1MCk7XG5cbiAgICAgIHRoaXMuYmVzdFRleHQuc2V0WShjb21wYWN0ID8gNTggOiA3NCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhcnRCdG4pIHtcbiAgICAgIHRoaXMuc3RhcnRCdG4uc2V0UG9zaXRpb24odyAvIDIsIGNvbXBhY3QgPyBoICogMC41NiA6IGggKiAwLjUyKTtcbiAgICAgIHRoaXMuc3RhcnRCdG4uc2V0U2NhbGUoY29tcGFjdCA/IDAuODYgOiAxKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5tdXRlQnRuKSB7XG4gICAgICB0aGlzLm11dGVCdG4uc2V0UG9zaXRpb24odyAtIDcyLCAzOCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICB0aGlzLnNjcm9sbFggKz0gNjggKiBkdDtcbiAgICBpZiAodGhpcy5iZ1RpbGUpIHtcbiAgICAgIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblggPSB0aGlzLnNjcm9sbFg7XG4gICAgfVxuICAgIGlmICh0aGlzLmNyb3dkVGlsZSkge1xuICAgICAgdGhpcy5jcm93ZFRpbGUudGlsZVBvc2l0aW9uWCA9IHRoaXMuc2Nyb2xsWCAqIDEuMjU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jR2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgc3RyZWFrOiAwLFxuICAgICAgYmVzdFN0cmVhazogdGhpcy5zYXZlRGF0YS5iZXN0U3RyZWFrLFxuICAgICAgbXVsdGlwbGllcjogMSxcbiAgICAgIGZldmVyOiAwLFxuICAgICAgZmV2ZXJBY3RpdmU6IGZhbHNlLFxuICAgICAgd29yZEluZGV4OiAwLFxuICAgICAgdG90YWxXb3JkczogMTAsXG4gICAgICBjb3JyZWN0Q291bnQ6IDAsXG4gICAgICBjdXJyZW50V29yZDogJycsXG4gICAgICB0YXJnZXRTcGxpdHM6IFtdLFxuICAgICAgcGxhY2VkU3BsaXRzOiBbXSxcbiAgICAgIHBoYXNlOiAnaWRsZScsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogdGhpcy5kcnVtTWFqb3I/LnggPz8gMCxcbiAgICAgICAgeTogdGhpcy5kcnVtTWFqb3I/LnkgPz8gMCxcbiAgICAgICAgYW5pbTogJ2RydW1fbWFqb3JfbWFyY2gnLFxuICAgICAgfSxcbiAgICB9O1xuICAgIHdpbmRvdy5nYW1lLnN0YXJ0UGFyYWRlID0gKCkgPT4gdGhpcy5zdGFydFBhcmFkZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBwbGF5Q2hhckFuaW0gfSBmcm9tICcuLi9hbmltSGVscGVyJztcbmltcG9ydCB7IHBhcmFkZUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgYnVpbGRQYXJhZGVTZXQgfSBmcm9tICcuLi9kYXRhL3dvcmRzJztcbmltcG9ydCB0eXBlIHsgU2F2ZURhdGEsIFdvcmRJdGVtIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQ29uZmV0dGlQaWVjZSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByb3RTcGVlZDogbnVtYmVyO1xuICBzd2F5UGhhc2U6IG51bWJlcjtcbiAgYnJ1c2hlZDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIENodW5rSW5mbyB7XG4gIHRleHQ6IHN0cmluZztcbiAgc3RhcnRJZHg6IG51bWJlcjtcbiAgZW5kSWR4OiBudW1iZXI7XG4gIGNlbnRlclg6IG51bWJlcjtcbiAgbGVmdFg6IG51bWJlcjtcbiAgcmlnaHRYOiBudW1iZXI7XG59XG5cbmNvbnN0IENIVU5LX0NPTE9SUyA9IFsweGU4M2I0YSwgMHgyMDg4YjgsIDB4ZjI5ZjI0LCAweDhiNDJjOV07XG5jb25zdCBDT05GRVRUSV9DT0xPUlMgPSBbMHhmZjRkNmQsIDB4ZmZkMTY2LCAweDA2ZDZhMCwgMHg0Y2M5ZjAsIDB4ZjcyNTg1LCAweGZmOWYxY107XG5cbmV4cG9ydCBjbGFzcyBQYXJhZGVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIC8vIEJhY2tncm91bmQgJiBzdGFnZSBsYXllcnNcbiAgcHJpdmF0ZSBiZ1RpbGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBjcm93ZFRpbGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBmZXZlckJlYW1zPzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YWdlR3JhcGhpY3M/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gRHJ1bWxpbmUgY2hhcmFjdGVyc1xuICBwcml2YXRlIGRydW1NYWpvcj86IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgc25hcmVEcnVtbWVyPzogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBiYXNzRHJ1bW1lcj86IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgZHJ1bU1ham9yQW5pbSA9ICdkcnVtX21ham9yX2lkbGUnO1xuXG4gIC8vIEhVRCBlbGVtZW50c1xuICBwcml2YXRlIGh1ZEdyYXBoaWNzPzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNjb3JlVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0cmVha0JhZGdlQmc/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3RyZWFrVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByb2dyZXNzVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZldmVyTGFiZWw/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmZXZlckJhckJnPzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZldmVyQmFyRmlsbD86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoZWFyQnRuPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFByb21wdCAmIGZlZWRiYWNrIGJhbm5lclxuICBwcml2YXRlIHN0YXR1c0JnPzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YXR1c1RleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoaW50VGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFdvcmQgZHJ1bS1iYXIgJiBzbGljaW5nIGVsZW1lbnRzXG4gIHByaXZhdGUgdHJhY2tDb250YWluZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNodW5rR3JhcGhpY3M/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ3VpZGVHcmFwaGljcz86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsZXR0ZXJUZXh0czogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHNsb3Rab25lczogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmVbXSA9IFtdO1xuICBwcml2YXRlIGNsZWF2ZXJTcHJpdGVzOiBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIGN1cnNvckdyYXBoaWM/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmVhdEluZGljYXRvcnM/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gQm90dG9tIGFjdGlvbiBjb250cm9sc1xuICBwcml2YXRlIG1hcmNoQnRuPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBjbGVhckJ0bj86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY29udHJvbEhpbnRUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gRHJhZy1zbGlkZSBzdGF0ZVxuICBwcml2YXRlIGRyYWdnaW5nU2xvdDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1Nwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBkcmFnSG92ZXJTbG90OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZWxlY3RlZEN1cnNvclNsb3QgPSAxO1xuICBwcml2YXRlIHBvaW50ZXJEb3duQnJ1c2ggPSBmYWxzZTtcblxuICAvLyBDb25mZXR0aSBndXN0IHN0YXRlXG4gIHByaXZhdGUgY29uZmV0dGlQaWVjZXM6IENvbmZldHRpUGllY2VbXSA9IFtdO1xuICBwcml2YXRlIGd1c3RUaW1lciA9IDA7XG4gIHByaXZhdGUgZ3VzdENsZWFyZWRCb251c0dpdmVuID0gZmFsc2U7XG5cbiAgLy8gR2FtZXBsYXkgc3RhdGVcbiAgcHJpdmF0ZSB3b3JkczogV29yZEl0ZW1bXSA9IFtdO1xuICBwcml2YXRlIHdvcmRJbmRleCA9IDA7XG4gIHByaXZhdGUgcGxhY2VkU3BsaXRzOiBTZXQ8bnVtYmVyPiA9IG5ldyBTZXQoKTtcbiAgcHJpdmF0ZSBwaGFzZTogJ3NsaWNpbmcnIHwgJ21hcmNoaW5nJyB8ICdmZWVkYmFjaycgPSAnc2xpY2luZyc7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgYmVzdFN0cmVhayA9IDA7XG4gIHByaXZhdGUgY29ycmVjdENvdW50ID0gMDtcbiAgcHJpdmF0ZSBmZXZlciA9IDA7XG4gIHByaXZhdGUgZmV2ZXJBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmZXZlcldvcmRzTGVmdCA9IDA7XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0geyBiZXN0U2NvcmU6IDAsIGJlc3RTdHJlYWs6IDAsIHBhcmFkZXNDb21wbGV0ZWQ6IDAgfTtcblxuICAvLyBMYXlvdXQgZ2VvbWV0cnkgY2FjaGVcbiAgcHJpdmF0ZSB0cmFja1kgPSA0NDA7XG4gIHByaXZhdGUgZ3JvdW5kWSA9IDM0MDtcbiAgcHJpdmF0ZSBjaGFyU2NhbGUgPSAxO1xuICBwcml2YXRlIHRpbGVXID0gNzI7XG4gIHByaXZhdGUgdGlsZUggPSA4NDtcbiAgcHJpdmF0ZSBsZXR0ZXJDZW50ZXJzOiBudW1iZXJbXSA9IFtdO1xuICBwcml2YXRlIHNsb3RYczogbnVtYmVyW10gPSBbXTtcbiAgcHJpdmF0ZSB0cmFja0xlZnRYID0gMjAwO1xuICBwcml2YXRlIHRyYWNrUmlnaHRYID0gMTAwMDtcblxuICAvLyBNYXJjaGluZyAmIHRpbWluZyBzdGF0ZVxuICBwcml2YXRlIHNjcm9sbFggPSAwO1xuICBwcml2YXRlIGZldmVyQmVhbVRpbWUgPSAwO1xuICBwcml2YXRlIGNyb3dkQm91bmNlUGhhc2UgPSAwO1xuICBwcml2YXRlIG1hcmNoRWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgbWFyY2hDaHVua3M6IENodW5rSW5mb1tdID0gW107XG4gIHByaXZhdGUgbWFyY2hDb3JyZWN0ID0gZmFsc2U7XG4gIHByaXZhdGUgbWFyY2hTdHVtYmxlSWR4ID0gLTE7XG4gIHByaXZhdGUgbWFyY2hIaXRJbmRleCA9IC0xO1xuICBwcml2YXRlIG1hcmNoU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBtYXJjaEVuZFggPSAwO1xuICBwcml2YXRlIG1hcmNoRHVyYXRpb24gPSAxLjY7XG4gIHByaXZhdGUgbWFyY2hTdHVtYmxlZCA9IGZhbHNlO1xuICBwcml2YXRlIGZlZWRiYWNrVGltZXIgPSAwO1xuICBwcml2YXRlIHNob3dDb3JyZWN0R3VpZGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIEdhbWVwYWQgZWRnZS10cmlnZ2VyIG1lbW9yeVxuICBwcml2YXRlIHByZXZQYWRMZWZ0ID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldlBhZFJpZ2h0ID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldlBhZEEgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwcmV2UGFkQiA9IGZhbHNlO1xuICBwcml2YXRlIHByZXZQYWRYID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ1BhcmFkZVNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogeyBzYXZlRGF0YT86IFNhdmVEYXRhIH0pOiB2b2lkIHtcbiAgICB0aGlzLnNhdmVEYXRhID0gZGF0YT8uc2F2ZURhdGEgPz8ge1xuICAgICAgYmVzdFNjb3JlOiAwLFxuICAgICAgYmVzdFN0cmVhazogMCxcbiAgICAgIHBhcmFkZXNDb21wbGV0ZWQ6IDAsXG4gICAgfTtcbiAgICB0aGlzLndvcmRzID0gYnVpbGRQYXJhZGVTZXQoKTtcbiAgICB0aGlzLndvcmRJbmRleCA9IDA7XG4gICAgdGhpcy5wbGFjZWRTcGxpdHMgPSBuZXcgU2V0KCk7XG4gICAgdGhpcy5waGFzZSA9ICdzbGljaW5nJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLmNvcnJlY3RDb3VudCA9IDA7XG4gICAgdGhpcy5mZXZlciA9IDA7XG4gICAgdGhpcy5mZXZlckFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZmV2ZXJXb3Jkc0xlZnQgPSAwO1xuICAgIHRoaXMuZHJhZ2dpbmdTbG90ID0gbnVsbDtcbiAgICB0aGlzLmRyYWdIb3ZlclNsb3QgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRDdXJzb3JTbG90ID0gMTtcbiAgICB0aGlzLnBvaW50ZXJEb3duQnJ1c2ggPSBmYWxzZTtcbiAgICB0aGlzLmNvbmZldHRpUGllY2VzID0gW107XG4gICAgdGhpcy5ndXN0VGltZXIgPSA0LjI7XG4gICAgdGhpcy5ndXN0Q2xlYXJlZEJvbnVzR2l2ZW4gPSBmYWxzZTtcbiAgICB0aGlzLnNjcm9sbFggPSAwO1xuICAgIHRoaXMuZmV2ZXJCZWFtVGltZSA9IDA7XG4gICAgdGhpcy5jcm93ZEJvdW5jZVBoYXNlID0gMDtcbiAgICB0aGlzLm1hcmNoRWxhcHNlZCA9IDA7XG4gICAgdGhpcy5tYXJjaEhpdEluZGV4ID0gLTE7XG4gICAgdGhpcy5tYXJjaFN0dW1ibGVkID0gZmFsc2U7XG4gICAgdGhpcy5mZWVkYmFja1RpbWVyID0gMDtcbiAgICB0aGlzLnNob3dDb3JyZWN0R3VpZGUgPSBmYWxzZTtcbiAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5sZXR0ZXJUZXh0cyA9IFtdO1xuICAgIHRoaXMuc2xvdFpvbmVzID0gW107XG4gICAgdGhpcy5jbGVhdmVyU3ByaXRlcyA9IG5ldyBNYXAoKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuXG4gICAgcGFyYWRlQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIC8vIDEuIEJhY2tncm91bmQgTGF5ZXJzXG4gICAgdGhpcy5iZ1RpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHdpZHRoLCBoZWlnaHQsICdwYXJhZGVfc3RyZWV0Jykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDApO1xuICAgIHRoaXMuZmV2ZXJCZWFtcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMikuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5jcm93ZFRpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgaGVpZ2h0LCB3aWR0aCwgaGVpZ2h0LCAnY3Jvd2RfbGF5ZXInKVxuICAgICAgLnNldE9yaWdpbigwLCAxKVxuICAgICAgLnNldERlcHRoKDQpXG4gICAgICAuc2V0QWxwaGEoMC4yOCk7XG5cbiAgICAvLyBQYXJhZGUgYXZlbnVlICYgdHJhY2sgYmFzZVxuICAgIHRoaXMuc3RhZ2VHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG5cbiAgICAvLyAyLiBEcnVtbGluZSBDaGFyYWN0ZXJzXG4gICAgY29uc3QgZG1LZXkgPSB0aGlzLnRleHR1cmVzLmV4aXN0cygnZHJ1bV9tYWpvcl9pZGxlX19mMDAwJylcbiAgICAgID8gJ2RydW1fbWFqb3JfaWRsZV9fZjAwMCdcbiAgICAgIDogJ2RydW1fbWFqb3Jfc3RhdGljJztcbiAgICBjb25zdCBzZEtleSA9IHRoaXMudGV4dHVyZXMuZXhpc3RzKCdzbmFyZV9kcnVtbWVyX2lkbGVfX2YwMDAnKVxuICAgICAgPyAnc25hcmVfZHJ1bW1lcl9pZGxlX19mMDAwJ1xuICAgICAgOiAnc25hcmVfZHJ1bW1lcl9zdGF0aWMnO1xuICAgIGNvbnN0IGJkS2V5ID0gdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2Jhc3NfZHJ1bW1lcl9pZGxlX19mMDAwJylcbiAgICAgID8gJ2Jhc3NfZHJ1bW1lcl9pZGxlX19mMDAwJ1xuICAgICAgOiAnYmFzc19kcnVtbWVyX3N0YXRpYyc7XG5cbiAgICB0aGlzLmJhc3NEcnVtbWVyID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsIGJkS2V5KS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5zbmFyZURydW1tZXIgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgc2RLZXkpLnNldERlcHRoKDE1KTtcbiAgICB0aGlzLmRydW1NYWpvciA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCBkbUtleSkuc2V0RGVwdGgoMTYpO1xuXG4gICAgLy8gMy4gV29yZCBUcmFjayBDb250YWluZXJcbiAgICB0aGlzLnRyYWNrQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLmNodW5rR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZ3VpZGVHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5jdXJzb3JHcmFwaGljID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmJlYXRJbmRpY2F0b3JzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNCk7XG4gICAgdGhpcy50cmFja0NvbnRhaW5lci5hZGQoW3RoaXMuY2h1bmtHcmFwaGljcywgdGhpcy5ndWlkZUdyYXBoaWNzLCB0aGlzLmN1cnNvckdyYXBoaWNdKTtcblxuICAgIC8vIERyYWcgcHJldmlldyBzcHJpdGUgKGhpZGRlbiB1bnRpbCBkcmFnZ2luZyBhIGNsZWF2ZXIgYmF0b24pXG4gICAgdGhpcy5kcmFnU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnY2xlYXZlcl9iYXRvbicpXG4gICAgICAuc2V0RGVwdGgoMzUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSlcbiAgICAgIC5zZXRBbHBoYSgwLjkyKTtcblxuICAgIC8vIDQuIFN0YXR1cyAvIFBhdHRlcm4gSGludCBCYW5uZXJcbiAgICB0aGlzLnN0YXR1c0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNSk7XG4gICAgdGhpcy5zdGF0dXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmQ5NWUnLFxuICAgICAgICBzdHJva2U6ICcjMmIxMDM4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDI2KTtcbiAgICB0aGlzLmhpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjhlYycsXG4gICAgICAgIHN0cm9rZTogJyMyYjEwMzgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMjYpO1xuXG4gICAgLy8gNS4gVG9wIEhVRFxuICAgIHRoaXMuaHVkR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQwKTtcbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0NPUkU6IDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY5ZWEnLFxuICAgICAgICBzdHJva2U6ICcjMmIxMDM4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDQyKTtcblxuICAgIHRoaXMuc3RyZWFrQmFkZ2VCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNDEpO1xuICAgIHRoaXMuc3RyZWFrVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAneDEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyMyYjEwMzgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDQyKTtcblxuICAgIHRoaXMucHJvZ3Jlc3NUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdXT1JEIDEgLyAxMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlNDg0JyxcbiAgICAgICAgc3Ryb2tlOiAnIzJiMTAzOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg0Mik7XG5cbiAgICB0aGlzLmZldmVyTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0ZFVkVSIE1FVEVSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkOTVlJyxcbiAgICAgICAgc3Ryb2tlOiAnIzJiMTAzOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg0Mik7XG5cbiAgICB0aGlzLmZldmVyQmFyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQxKTtcbiAgICB0aGlzLmZldmVyQmFyRmlsbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNDIpO1xuXG4gICAgLy8gSGVhciBXb3JkICYgTXV0ZSBidXR0b25zXG4gICAgdGhpcy5oZWFyQnRuID0gdGhpcy5jcmVhdGVTbWFsbEh1ZEJ0bignSEVBUicsIDB4MjA4OGI4LCAoKSA9PiB7XG4gICAgICBwYXJhZGVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgcGFyYWRlQXVkaW8ucGxheVVpKCk7XG4gICAgICBjb25zdCBpdGVtID0gdGhpcy5jdXJyZW50V29yZEl0ZW0oKTtcbiAgICAgIGlmIChpdGVtKSBwYXJhZGVBdWRpby5zcGVha1dvcmQoaXRlbS53b3JkLCB0cnVlKTtcbiAgICB9KTtcbiAgICB0aGlzLmhlYXJCdG4uc2V0RGVwdGgoNDUpO1xuXG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5jcmVhdGVTbWFsbEh1ZEJ0bihcbiAgICAgIHBhcmFkZUF1ZGlvLmlzTXV0ZWQoKSA/ICdNVVRFJyA6ICdTRlgnLFxuICAgICAgMHg1YjJhODYsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIHBhcmFkZUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNvbnN0IG11dGVkID0gcGFyYWRlQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLm11dGVUZXh0Py5zZXRUZXh0KG11dGVkID8gJ01VVEUnIDogJ1NGWCcpO1xuICAgICAgICBpZiAoIW11dGVkKSBwYXJhZGVBdWRpby5wbGF5VWkoKTtcbiAgICAgIH0sXG4gICAgICAodHh0KSA9PiB7XG4gICAgICAgIHRoaXMubXV0ZVRleHQgPSB0eHQ7XG4gICAgICB9XG4gICAgKTtcbiAgICB0aGlzLm11dGVCdG4uc2V0RGVwdGgoNDUpO1xuXG4gICAgLy8gNi4gQm90dG9tIENvbnRyb2xzOiBDTEVBUiArIE1BUkNIIVxuICAgIHRoaXMuY2xlYXJCdG4gPSB0aGlzLmNyZWF0ZUFjdGlvbkJ0bignQ0xFQVInLCAxMjQsIDUyLCAweDRiMmI2YiwgMHhjN2E0ZjUsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlICE9PSAnc2xpY2luZycpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnBsYWNlZFNwbGl0cy5zaXplID4gMCkge1xuICAgICAgICB0aGlzLnBsYWNlZFNwbGl0cy5jbGVhcigpO1xuICAgICAgICBwYXJhZGVBdWRpby5wbGF5U2xpY2UoZmFsc2UpO1xuICAgICAgICB0aGlzLnJlYnVpbGRXb3JkVmlzdWFscygpO1xuICAgICAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5jbGVhckJ0bi5zZXREZXB0aCg0NSk7XG5cbiAgICB0aGlzLm1hcmNoQnRuID0gdGhpcy5jcmVhdGVBY3Rpb25CdG4oJ01BUkNIIScsIDIxMCwgNTgsIDB4ZDkyNjM4LCAweGZmZDk1ZSwgKCkgPT4ge1xuICAgICAgdGhpcy50cmlnZ2VyTWFyY2goKTtcbiAgICB9KTtcbiAgICB0aGlzLm1hcmNoQnRuLnNldERlcHRoKDQ1KTtcblxuICAgIGNvbnN0IGlzQ29hcnNlID1cbiAgICAgIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmXG4gICAgICB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgY29uc3QgaGludFN0ciA9IGlzQ29hcnNlXG4gICAgICA/ICdUYXAgb3Igc2xpZGUgYmV0d2VlbiBsZXR0ZXJzIHRvIHNsaWNlIHN5bGxhYmxlcyBcdTIwMjIgU3dpcGUgY29uZmV0dGkgYXdheSEnXG4gICAgICA6ICdDbGljayBvciBkcmFnIGJldHdlZW4gbGV0dGVycyB0byBzbGljZSBcdTIwMjIgU3BhY2UvRW50ZXIgdG8gTUFSQ0ggXHUyMDIyIFN3aXBlIGNvbmZldHRpISc7XG4gICAgdGhpcy5jb250cm9sSGludFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgaGludFN0ciwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmOGU5ZDInLFxuICAgICAgICBzdHJva2U6ICcjMmIxMDM4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDQyKTtcblxuICAgIC8vIDcuIFBvaW50ZXIgZXZlbnRzIGZvciBkcmFnZ2luZyBjbGVhdmVycyAmIGJydXNoaW5nIGNvbmZldHRpXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBhcmFkZUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnBvaW50ZXJEb3duQnJ1c2ggPSB0cnVlO1xuICAgICAgdGhpcy5icnVzaENvbmZldHRpQXQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nU2xvdCAhPT0gbnVsbCkge1xuICAgICAgICB0aGlzLnVwZGF0ZUNsZWF2ZXJEcmFnKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5wb2ludGVyRG93bkJydXNoIHx8IHBvaW50ZXIuaXNEb3duKSB7XG4gICAgICAgIHRoaXMuYnJ1c2hDb25mZXR0aUF0KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyRG93bkJydXNoID0gZmFsc2U7XG4gICAgICBpZiAodGhpcy5kcmFnZ2luZ1Nsb3QgIT09IG51bGwpIHtcbiAgICAgICAgdGhpcy5maW5pc2hDbGVhdmVyRHJhZyhwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyA4LiBLZXlib2FyZCBDb250cm9sc1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUxFRlQnLCAoKSA9PiB0aGlzLm1vdmVDdXJzb3IoLTEpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1BJywgKCkgPT4gdGhpcy5tb3ZlQ3Vyc29yKC0xKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tUklHSFQnLCAoKSA9PiB0aGlzLm1vdmVDdXJzb3IoMSkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUQnLCAoKSA9PiB0aGlzLm1vdmVDdXJzb3IoMSkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVVQJywgKCkgPT4gdGhpcy50b2dnbGVTbG90KHRoaXMuc2VsZWN0ZWRDdXJzb3JTbG90KSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRE9XTicsICgpID0+IHRoaXMudG9nZ2xlU2xvdCh0aGlzLnNlbGVjdGVkQ3Vyc29yU2xvdCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVMnLCAoKSA9PiB0aGlzLnRvZ2dsZVNsb3QodGhpcy5zZWxlY3RlZEN1cnNvclNsb3QpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1YJywgKCkgPT4gdGhpcy50b2dnbGVTbG90KHRoaXMuc2VsZWN0ZWRDdXJzb3JTbG90KSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB0aGlzLnRyaWdnZXJNYXJjaCgpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHRoaXMudHJpZ2dlck1hcmNoKCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUMnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3NsaWNpbmcnKSB7XG4gICAgICAgIHRoaXMucGxhY2VkU3BsaXRzLmNsZWFyKCk7XG4gICAgICAgIHBhcmFkZUF1ZGlvLnBsYXlTbGljZShmYWxzZSk7XG4gICAgICAgIHRoaXMucmVidWlsZFdvcmRWaXN1YWxzKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tSCcsICgpID0+IHtcbiAgICAgIGNvbnN0IGl0ZW0gPSB0aGlzLmN1cnJlbnRXb3JkSXRlbSgpO1xuICAgICAgaWYgKGl0ZW0pIHBhcmFkZUF1ZGlvLnNwZWFrV29yZChpdGVtLndvcmQsIHRydWUpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLU0nLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHBhcmFkZUF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZVRleHQ/LnNldFRleHQobXV0ZWQgPyAnTVVURScgOiAnU0ZYJyk7XG4gICAgfSk7XG5cbiAgICAvLyBMb2FkIGZpcnN0IHdvcmQgJiBsYXkgb3V0IGV2ZXJ5dGhpbmdcbiAgICB0aGlzLmxheW91dCh3aWR0aCwgaGVpZ2h0KTtcbiAgICB0aGlzLmxvYWRXb3JkKDApO1xuXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICAgIHRoaXMuY2xlYXJDb25mZXR0aSgpO1xuICAgICAgcGFyYWRlQXVkaW8uc2V0RmV2ZXJEdWNrKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3luY0dhbWVIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudFdvcmRJdGVtKCk6IFdvcmRJdGVtIHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gdGhpcy53b3Jkc1t0aGlzLndvcmRJbmRleF07XG4gIH1cblxuICBwcml2YXRlIGdldE11bHRpcGxpZXIoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5zdHJlYWsgPj0gNikgcmV0dXJuIDQ7XG4gICAgaWYgKHRoaXMuc3RyZWFrID49IDQpIHJldHVybiAzO1xuICAgIGlmICh0aGlzLnN0cmVhayA+PSAyKSByZXR1cm4gMjtcbiAgICByZXR1cm4gMTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU21hbGxIdWRCdG4oXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBmaWxsQ29sb3I6IG51bWJlcixcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkLFxuICAgIG9uVGV4dD86ICh0eHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0KSA9PiB2b2lkXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgdyA9IDY2O1xuICAgIGNvbnN0IGggPSA0NDtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkXG4gICAgICAuZ3JhcGhpY3MoKVxuICAgICAgLmZpbGxTdHlsZShmaWxsQ29sb3IsIDAuOTQpXG4gICAgICAuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMilcbiAgICAgIC5saW5lU3R5bGUoMi41LCAweGZmZDk1ZSwgMSlcbiAgICAgIC5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTIpO1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmOWVhJyxcbiAgICAgICAgc3Ryb2tlOiAnIzJiMTAzOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgaWYgKG9uVGV4dCkgb25UZXh0KHR4dCk7XG4gICAgYy5hZGQoW2JnLCB0eHRdKTtcbiAgICBjLnNldFNpemUodywgaCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGMub24oJ3BvaW50ZXJkb3duJywgKF9wOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX3g6IG51bWJlciwgX3k6IG51bWJlciwgZXY6IFBoYXNlci5UeXBlcy5JbnB1dC5FdmVudERhdGEpID0+IHtcbiAgICAgIGV2LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgb25DbGljaygpO1xuICAgIH0pO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVBY3Rpb25CdG4oXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGZpbGxDb2xvcjogbnVtYmVyLFxuICAgIGJvcmRlckNvbG9yOiBudW1iZXIsXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3ID0gKHByZXNzZWQ6IGJvb2xlYW4pID0+IHtcbiAgICAgIGJnLmNsZWFyKCk7XG4gICAgICBjb25zdCB5T2ZmID0gcHJlc3NlZCA/IDMgOiAwO1xuICAgICAgYmcuZmlsbFN0eWxlKDB4MjEwZDMwLCAwLjgpO1xuICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyICsgNSwgdywgaCwgMTYpO1xuICAgICAgYmcuZmlsbFN0eWxlKGZpbGxDb2xvciwgMSk7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIgKyB5T2ZmLCB3LCBoLCAxNik7XG4gICAgICBiZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuMTgpO1xuICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiArIDYsIC1oIC8gMiArIDQgKyB5T2ZmLCB3IC0gMTIsIGggKiAwLjQsIDEwKTtcbiAgICAgIGJnLmxpbmVTdHlsZSgzLjUsIGJvcmRlckNvbG9yLCAxKTtcbiAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyICsgeU9mZiwgdywgaCwgMTYpO1xuICAgIH07XG4gICAgZHJhdyhmYWxzZSk7XG5cbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBsYWJlbCA9PT0gJ01BUkNIIScgPyAnMjhweCcgOiAnMTlweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjllYScsXG4gICAgICAgIHN0cm9rZTogJyMyYjEwMzgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgYy5hZGQoW2JnLCB0eHRdKTtcbiAgICBjLnNldFNpemUodywgaCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGMub24oJ3BvaW50ZXJkb3duJywgKF9wOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX3g6IG51bWJlciwgX3k6IG51bWJlciwgZXY6IFBoYXNlci5UeXBlcy5JbnB1dC5FdmVudERhdGEpID0+IHtcbiAgICAgIGV2LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgZHJhdyh0cnVlKTtcbiAgICAgIHR4dC55ID0gMztcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcbiAgICBjLm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICBkcmF3KGZhbHNlKTtcbiAgICAgIHR4dC55ID0gMDtcbiAgICB9KTtcbiAgICBjLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgZHJhdyhmYWxzZSk7XG4gICAgICB0eHQueSA9IDA7XG4gICAgfSk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIGxvYWRXb3JkKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLndvcmRJbmRleCA9IGluZGV4O1xuICAgIHRoaXMucGxhY2VkU3BsaXRzLmNsZWFyKCk7XG4gICAgdGhpcy5waGFzZSA9ICdzbGljaW5nJztcbiAgICB0aGlzLnNob3dDb3JyZWN0R3VpZGUgPSBmYWxzZTtcbiAgICB0aGlzLm1hcmNoSGl0SW5kZXggPSAtMTtcbiAgICB0aGlzLm1hcmNoU3R1bWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkQ3Vyc29yU2xvdCA9IDE7XG4gICAgdGhpcy5jbGVhckNvbmZldHRpKCk7XG4gICAgdGhpcy5ndXN0VGltZXIgPSBpbmRleCA+PSAyID8gKHRoaXMuZmV2ZXJBY3RpdmUgPyAyLjYgOiA0LjIpIDogOTk5O1xuICAgIHRoaXMuZ3VzdENsZWFyZWRCb251c0dpdmVuID0gZmFsc2U7XG5cbiAgICBjb25zdCBpdGVtID0gdGhpcy5jdXJyZW50V29yZEl0ZW0oKTtcbiAgICBpZiAoIWl0ZW0pIHtcbiAgICAgIHRoaXMuZmluaXNoUGFyYWRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gZHJ1bWxpbmUgb24gdGhlIGxlZnQgc3RhZ2luZyBwYWQgaW4gaWRsZSBwb3NlXG4gICAgdGhpcy5zZXREcnVtbGluZUlkbGUoKTtcbiAgICB0aGlzLnVwZGF0ZVN0YXR1c0Jhbm5lcihcbiAgICAgIGAke2l0ZW0ucGF0dGVybi50b1VwcGVyQ2FzZSgpfSBQQVRURVJOICBcdTIwMjIgICR7aXRlbS5zeWxsYWJsZXMubGVuZ3RofSBCRUFUU2AsXG4gICAgICB0aGlzLmZldmVyQWN0aXZlXG4gICAgICAgID8gJ0ZFVkVSIFBBUkFERSAyeCBQT0lOVFMhIFNsaWNlIHRoZSBiZWF0cyBhbmQgaGl0IE1BUkNIISdcbiAgICAgICAgOiAnVGFwIG9yIGRyYWcgYmV0d2VlbiBsZXR0ZXJzIHRvIHNwbGl0IHRoZSBzeWxsYWJsZXMhJ1xuICAgICk7XG5cbiAgICB0aGlzLnJlYnVpbGRXb3JkT2JqZWN0cygpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZSgpO1xuXG4gICAgLy8gR2VudGxlIHNwb2tlbiBwcm9tcHQgZm9yIHRoZSB3b3JkXG4gICAgcGFyYWRlQXVkaW8uc3BlYWtXb3JkKGl0ZW0ud29yZCwgZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXREcnVtbGluZUlkbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRYID0gTWF0aC5tYXgoNzYsIHRoaXMudHJhY2tMZWZ0WCAtIDU4KTtcbiAgICBjb25zdCBnYXAgPSBNYXRoLm1heCg1NCwgNzggKiB0aGlzLmNoYXJTY2FsZSk7XG5cbiAgICBpZiAodGhpcy5kcnVtTWFqb3IpIHtcbiAgICAgIHBsYXlDaGFyQW5pbSh0aGlzLCB0aGlzLmRydW1NYWpvciwgJ2RydW1fbWFqb3JfaWRsZScsIHsgc2NhbGU6IHRoaXMuY2hhclNjYWxlIH0pO1xuICAgICAgdGhpcy5kcnVtTWFqb3Iuc2V0UG9zaXRpb24oc3RhcnRYLCB0aGlzLmdyb3VuZFkpO1xuICAgICAgdGhpcy5kcnVtTWFqb3JBbmltID0gJ2RydW1fbWFqb3JfaWRsZSc7XG4gICAgfVxuICAgIGlmICh0aGlzLnNuYXJlRHJ1bW1lcikge1xuICAgICAgcGxheUNoYXJBbmltKHRoaXMsIHRoaXMuc25hcmVEcnVtbWVyLCAnc25hcmVfZHJ1bW1lcl9pZGxlJywgeyBzY2FsZTogdGhpcy5jaGFyU2NhbGUgfSk7XG4gICAgICB0aGlzLnNuYXJlRHJ1bW1lci5zZXRQb3NpdGlvbihzdGFydFggLSBnYXAsIHRoaXMuZ3JvdW5kWSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmJhc3NEcnVtbWVyKSB7XG4gICAgICBwbGF5Q2hhckFuaW0odGhpcywgdGhpcy5iYXNzRHJ1bW1lciwgJ2Jhc3NfZHJ1bW1lcl9pZGxlJywgeyBzY2FsZTogdGhpcy5jaGFyU2NhbGUgfSk7XG4gICAgICB0aGlzLmJhc3NEcnVtbWVyLnNldFBvc2l0aW9uKHN0YXJ0WCAtIGdhcCAqIDIsIHRoaXMuZ3JvdW5kWSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkV29yZE9iamVjdHMoKTogdm9pZCB7XG4gICAgLy8gRGVzdHJveSBvbGQgbGV0dGVyIHRleHRzLCBzbG90IHpvbmVzLCBhbmQgY2xlYXZlciBzcHJpdGVzXG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMubGV0dGVyVGV4dHMpIHQuZGVzdHJveSgpO1xuICAgIHRoaXMubGV0dGVyVGV4dHMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IHogb2YgdGhpcy5zbG90Wm9uZXMpIHouZGVzdHJveSgpO1xuICAgIHRoaXMuc2xvdFpvbmVzID0gW107XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuY2xlYXZlclNwcml0ZXMudmFsdWVzKCkpIHMuZGVzdHJveSgpO1xuICAgIHRoaXMuY2xlYXZlclNwcml0ZXMuY2xlYXIoKTtcblxuICAgIGNvbnN0IGl0ZW0gPSB0aGlzLmN1cnJlbnRXb3JkSXRlbSgpO1xuICAgIGlmICghaXRlbSB8fCAhdGhpcy50cmFja0NvbnRhaW5lcikgcmV0dXJuO1xuXG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoZWlnaHQgPCA0NjAgfHwgd2lkdGggPCA2NDA7XG4gICAgY29uc3QgbGVuID0gaXRlbS53b3JkLmxlbmd0aDtcblxuICAgIGNvbnN0IG1heEJhclcgPSBNYXRoLm1pbih3aWR0aCAtIChjb21wYWN0ID8gNDQgOiAxMTApLCA4NjApO1xuICAgIGNvbnN0IGdhcEV4dHJhID0gMTA7XG4gICAgdGhpcy50aWxlVyA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgTWF0aC5mbG9vcigobWF4QmFyVyAtIGdhcEV4dHJhICogKGxlbiAtIDEpKSAvIGxlbiksXG4gICAgICBjb21wYWN0ID8gMzggOiA0OCxcbiAgICAgIGNvbXBhY3QgPyA2NCA6IDg0XG4gICAgKTtcbiAgICB0aGlzLnRpbGVIID0gY29tcGFjdCA/IDYwIDogODY7XG5cbiAgICBjb25zdCB0b3RhbFcgPSBsZW4gKiB0aGlzLnRpbGVXICsgKGxlbiAtIDEpICogNDtcbiAgICB0aGlzLnRyYWNrTGVmdFggPSBNYXRoLnJvdW5kKCh3aWR0aCAtIHRvdGFsVykgLyAyKTtcbiAgICB0aGlzLnRyYWNrUmlnaHRYID0gdGhpcy50cmFja0xlZnRYICsgdG90YWxXO1xuXG4gICAgdGhpcy5sZXR0ZXJDZW50ZXJzID0gW107XG4gICAgdGhpcy5zbG90WHMgPSBbXTtcblxuICAgIGNvbnN0IGZvbnRTaXplID0gTWF0aC5yb3VuZCh0aGlzLnRpbGVXICogMC42Mik7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBjb25zdCBjeCA9IHRoaXMudHJhY2tMZWZ0WCArIGkgKiAodGhpcy50aWxlVyArIDQpICsgdGhpcy50aWxlVyAvIDI7XG4gICAgICB0aGlzLmxldHRlckNlbnRlcnMucHVzaChjeCk7XG5cbiAgICAgIGNvbnN0IGxldHRlclR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4LCB0aGlzLnRyYWNrWSwgaXRlbS53b3JkW2ldLnRvVXBwZXJDYXNlKCksIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogYCR7Zm9udFNpemV9cHhgLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmRmNycsXG4gICAgICAgICAgc3Ryb2tlOiAnIzJiMTAzOCcsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiBjb21wYWN0ID8gNSA6IDcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMudHJhY2tDb250YWluZXIuYWRkKGxldHRlclR4dCk7XG4gICAgICB0aGlzLmxldHRlclRleHRzLnB1c2gobGV0dGVyVHh0KTtcblxuICAgICAgaWYgKGkgPiAwKSB7XG4gICAgICAgIGNvbnN0IHNsb3RYID0gTWF0aC5yb3VuZCgodGhpcy5sZXR0ZXJDZW50ZXJzW2kgLSAxXSArIGN4KSAvIDIpO1xuICAgICAgICB0aGlzLnNsb3RYcy5wdXNoKHNsb3RYKTtcblxuICAgICAgICAvLyBHZW5lcm91cyB0b3VjaC1mcmllbmRseSBpbnRlcmFjdGl2ZSB6b25lICg+PSA0NHB4KVxuICAgICAgICBjb25zdCBoaXRXID0gTWF0aC5tYXgoNDQsIE1hdGgucm91bmQodGhpcy50aWxlVyAqIDAuNzIpKTtcbiAgICAgICAgY29uc3QgaGl0SCA9IHRoaXMudGlsZUggKyA0NjtcbiAgICAgICAgY29uc3Qgc2xvdEluZGV4ID0gaTtcbiAgICAgICAgY29uc3Qgem9uZSA9IHRoaXMuYWRkXG4gICAgICAgICAgLnpvbmUoc2xvdFgsIHRoaXMudHJhY2tZLCBoaXRXLCBoaXRIKVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgICAgICAuc2V0RGVwdGgoMjgpO1xuXG4gICAgICAgIHpvbmUub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgICAgaWYgKHRoaXMucGhhc2UgIT09ICdzbGljaW5nJykgcmV0dXJuO1xuICAgICAgICAgIHBhcmFkZUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZEN1cnNvclNsb3QgPSBzbG90SW5kZXg7XG5cbiAgICAgICAgICBpZiAodGhpcy5wbGFjZWRTcGxpdHMuaGFzKHNsb3RJbmRleCkpIHtcbiAgICAgICAgICAgIC8vIFN0YXJ0IHBvdGVudGlhbCBkcmFnLXNsaWRlIE9SIGNsaWNrLXRvLXJlbW92ZVxuICAgICAgICAgICAgdGhpcy5kcmFnZ2luZ1Nsb3QgPSBzbG90SW5kZXg7XG4gICAgICAgICAgICB0aGlzLmRyYWdIb3ZlclNsb3QgPSBzbG90SW5kZXg7XG4gICAgICAgICAgICB0aGlzLnNob3dEcmFnUHJldmlldyhwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMudG9nZ2xlU2xvdChzbG90SW5kZXgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgdGhpcy5zbG90Wm9uZXMucHVzaCh6b25lKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSZS1wb3NpdGlvbiBpZGxlIGRydW1saW5lIHJlbGF0aXZlIHRvIHVwZGF0ZWQgdHJhY2tMZWZ0WFxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnc2xpY2luZycpIHtcbiAgICAgIHRoaXMuc2V0RHJ1bWxpbmVJZGxlKCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWJ1aWxkV29yZFZpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0RyYWdQcmV2aWV3KHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdTcHJpdGUpIHJldHVybjtcbiAgICBjb25zdCBiYXRvblNjYWxlID0gKHRoaXMudGlsZUggKyAzNCkgLyAzODA7XG4gICAgdGhpcy5kcmFnU3ByaXRlXG4gICAgICAuc2V0U2NhbGUoYmF0b25TY2FsZSlcbiAgICAgIC5zZXRQb3NpdGlvbih4LCB5KVxuICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLmRyYWdnaW5nU2xvdCAhPT0gbnVsbCA/IHRoaXMuY2xlYXZlclNwcml0ZXMuZ2V0KHRoaXMuZHJhZ2dpbmdTbG90KSA6IHVuZGVmaW5lZDtcbiAgICBleGlzdGluZz8uc2V0QWxwaGEoMC4zKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ2xlYXZlckRyYWcoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZHJhZ1Nwcml0ZSkgcmV0dXJuO1xuICAgIHRoaXMuZHJhZ1Nwcml0ZS5zZXRQb3NpdGlvbih4LCB5KTtcblxuICAgIC8vIEZpbmQgbmVhcmVzdCBzbG90IGlmIHdpdGhpbiB2ZXJ0aWNhbCBiYW5kXG4gICAgaWYgKE1hdGguYWJzKHkgLSB0aGlzLnRyYWNrWSkgPiB0aGlzLnRpbGVIICogMS4xNSkge1xuICAgICAgdGhpcy5kcmFnSG92ZXJTbG90ID0gbnVsbDtcbiAgICB9IGVsc2Uge1xuICAgICAgbGV0IGJlc3RTbG90ID0gMTtcbiAgICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNsb3RYcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBkID0gTWF0aC5hYnMoeCAtIHRoaXMuc2xvdFhzW2ldKTtcbiAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICBiZXN0U2xvdCA9IGkgKyAxO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLmRyYWdIb3ZlclNsb3QgPSBiZXN0U2xvdDtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDdXJzb3JTbG90ID0gYmVzdFNsb3Q7XG4gICAgfVxuICAgIHRoaXMuZHJhd0N1cnNvckFuZEd1aWRlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hDbGVhdmVyRHJhZyhfeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBmcm9tU2xvdCA9IHRoaXMuZHJhZ2dpbmdTbG90O1xuICAgIGNvbnN0IHRvU2xvdCA9IHRoaXMuZHJhZ0hvdmVyU2xvdDtcbiAgICB0aGlzLmRyYWdnaW5nU2xvdCA9IG51bGw7XG4gICAgdGhpcy5kcmFnSG92ZXJTbG90ID0gbnVsbDtcbiAgICB0aGlzLmRyYWdTcHJpdGU/LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgaWYgKGZyb21TbG90ID09PSBudWxsKSByZXR1cm47XG5cbiAgICAvLyBEcmFnZ2VkIGZhciBvZmYgdmVydGljYWxseSAtPiByZW1vdmVcbiAgICBpZiAodG9TbG90ID09PSBudWxsIHx8IE1hdGguYWJzKHkgLSB0aGlzLnRyYWNrWSkgPiB0aGlzLnRpbGVIICogMS4xNSkge1xuICAgICAgdGhpcy5wbGFjZWRTcGxpdHMuZGVsZXRlKGZyb21TbG90KTtcbiAgICAgIHBhcmFkZUF1ZGlvLnBsYXlTbGljZShmYWxzZSk7XG4gICAgfSBlbHNlIGlmICh0b1Nsb3QgPT09IGZyb21TbG90KSB7XG4gICAgICAvLyBRdWljayBjbGljayBvbiBhbiBleGlzdGluZyBjbGVhdmVyIHRvZ2dsZXMgaXQgb2ZmXG4gICAgICB0aGlzLnBsYWNlZFNwbGl0cy5kZWxldGUoZnJvbVNsb3QpO1xuICAgICAgcGFyYWRlQXVkaW8ucGxheVNsaWNlKGZhbHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU2xpZCB0byBhIG5ldyBib3VuZGFyeSBzbG90IVxuICAgICAgdGhpcy5wbGFjZWRTcGxpdHMuZGVsZXRlKGZyb21TbG90KTtcbiAgICAgIHRoaXMucGxhY2VkU3BsaXRzLmFkZCh0b1Nsb3QpO1xuICAgICAgcGFyYWRlQXVkaW8ucGxheVNsaWNlKHRydWUpO1xuICAgICAgdGhpcy5zcGF3blNsaWNlU3BhcmtzKHRoaXMuc2xvdFhzW3RvU2xvdCAtIDFdLCB0aGlzLnRyYWNrWSk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWJ1aWxkV29yZFZpc3VhbHMoKTtcbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIG1vdmVDdXJzb3IoZGlyOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3NsaWNpbmcnKSByZXR1cm47XG4gICAgY29uc3QgaXRlbSA9IHRoaXMuY3VycmVudFdvcmRJdGVtKCk7XG4gICAgaWYgKCFpdGVtKSByZXR1cm47XG4gICAgY29uc3QgbWF4U2xvdCA9IGl0ZW0ud29yZC5sZW5ndGggLSAxO1xuICAgIHRoaXMuc2VsZWN0ZWRDdXJzb3JTbG90ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5zZWxlY3RlZEN1cnNvclNsb3QgKyBkaXIsIDEsIG1heFNsb3QpO1xuICAgIHBhcmFkZUF1ZGlvLnBsYXlVaSgpO1xuICAgIHRoaXMuZHJhd0N1cnNvckFuZEd1aWRlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVTbG90KHNsb3RJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdzbGljaW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGl0ZW0gPSB0aGlzLmN1cnJlbnRXb3JkSXRlbSgpO1xuICAgIGlmICghaXRlbSB8fCBzbG90SW5kZXggPCAxIHx8IHNsb3RJbmRleCA+PSBpdGVtLndvcmQubGVuZ3RoKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5wbGFjZWRTcGxpdHMuaGFzKHNsb3RJbmRleCkpIHtcbiAgICAgIHRoaXMucGxhY2VkU3BsaXRzLmRlbGV0ZShzbG90SW5kZXgpO1xuICAgICAgcGFyYWRlQXVkaW8ucGxheVNsaWNlKGZhbHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wbGFjZWRTcGxpdHMuYWRkKHNsb3RJbmRleCk7XG4gICAgICBwYXJhZGVBdWRpby5wbGF5U2xpY2UodHJ1ZSk7XG4gICAgICBjb25zdCBzeCA9IHRoaXMuc2xvdFhzW3Nsb3RJbmRleCAtIDFdO1xuICAgICAgaWYgKHN4ICE9PSB1bmRlZmluZWQpIHRoaXMuc3Bhd25TbGljZVNwYXJrcyhzeCwgdGhpcy50cmFja1kpO1xuICAgIH1cblxuICAgIHRoaXMucmVidWlsZFdvcmRWaXN1YWxzKCk7XG4gICAgdGhpcy5zeW5jR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNsaWNlU3BhcmtzKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gOCArIE1hdGgucmFuZG9tKCkgKiAwLjQ7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCwgeSwgJ3NwYXJrbGVfZG90JylcbiAgICAgICAgLnNldERlcHRoKDMyKVxuICAgICAgICAuc2V0VGludChpICUgMiA9PT0gMCA/IDB4ZmZkOTVlIDogMHhmZjVhNWYpXG4gICAgICAgIC5zZXRTY2FsZSgwLjQ1KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGRvdCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZykgKiAoMjQgKyBNYXRoLnJhbmRvbSgpICogMjApLFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYW5nKSAqICgyNCArIE1hdGgucmFuZG9tKCkgKiAyMCksXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZTogMC4xLFxuICAgICAgICBkdXJhdGlvbjogMjgwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGRvdC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVDaHVua3Moc3BsaXRzQXJyOiBudW1iZXJbXSk6IENodW5rSW5mb1tdIHtcbiAgICBjb25zdCBpdGVtID0gdGhpcy5jdXJyZW50V29yZEl0ZW0oKTtcbiAgICBpZiAoIWl0ZW0pIHJldHVybiBbXTtcbiAgICBjb25zdCBzb3J0ZWQgPSBbLi4uc3BsaXRzQXJyXS5zb3J0KChhLCBiKSA9PiBhIC0gYik7XG4gICAgY29uc3QgYm91bmRzID0gWzAsIC4uLnNvcnRlZCwgaXRlbS53b3JkLmxlbmd0aF07XG4gICAgY29uc3QgY2h1bmtzOiBDaHVua0luZm9bXSA9IFtdO1xuXG4gICAgZm9yIChsZXQgYyA9IDA7IGMgPCBib3VuZHMubGVuZ3RoIC0gMTsgYysrKSB7XG4gICAgICBjb25zdCBzdGFydElkeCA9IGJvdW5kc1tjXTtcbiAgICAgIGNvbnN0IGVuZElkeCA9IGJvdW5kc1tjICsgMV07XG4gICAgICBjb25zdCBsZWZ0WCA9IHRoaXMubGV0dGVyQ2VudGVyc1tzdGFydElkeF0gLSB0aGlzLnRpbGVXIC8gMjtcbiAgICAgIGNvbnN0IHJpZ2h0WCA9IHRoaXMubGV0dGVyQ2VudGVyc1tlbmRJZHggLSAxXSArIHRoaXMudGlsZVcgLyAyO1xuICAgICAgY2h1bmtzLnB1c2goe1xuICAgICAgICB0ZXh0OiBpdGVtLndvcmQuc2xpY2Uoc3RhcnRJZHgsIGVuZElkeCksXG4gICAgICAgIHN0YXJ0SWR4LFxuICAgICAgICBlbmRJZHgsXG4gICAgICAgIGxlZnRYLFxuICAgICAgICByaWdodFgsXG4gICAgICAgIGNlbnRlclg6IChsZWZ0WCArIHJpZ2h0WCkgLyAyLFxuICAgICAgfSk7XG4gICAgfVxuICAgIHJldHVybiBjaHVua3M7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRXb3JkVmlzdWFscygpOiB2b2lkIHtcbiAgICBjb25zdCBpdGVtID0gdGhpcy5jdXJyZW50V29yZEl0ZW0oKTtcbiAgICBpZiAoIWl0ZW0gfHwgIXRoaXMuY2h1bmtHcmFwaGljcyB8fCAhdGhpcy50cmFja0NvbnRhaW5lcikgcmV0dXJuO1xuXG4gICAgLy8gQ2xlYXIgb2xkIGNsZWF2ZXIgc3ByaXRlc1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLmNsZWF2ZXJTcHJpdGVzLnZhbHVlcygpKSBzLmRlc3Ryb3koKTtcbiAgICB0aGlzLmNsZWF2ZXJTcHJpdGVzLmNsZWFyKCk7XG5cbiAgICBjb25zdCBzb3J0ZWRTcGxpdHMgPSBBcnJheS5mcm9tKHRoaXMucGxhY2VkU3BsaXRzKS5zb3J0KChhLCBiKSA9PiBhIC0gYik7XG4gICAgY29uc3QgY2h1bmtzID0gdGhpcy5jb21wdXRlQ2h1bmtzKHNvcnRlZFNwbGl0cyk7XG5cbiAgICB0aGlzLmNodW5rR3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIC8vIERyYXcgb3V0ZXIgYnJhc3Mgcmh5dGhtLXRyYWNrIHJhaWwgYmVoaW5kIGNodW5rc1xuICAgIGNvbnN0IHBhZFggPSAxNDtcbiAgICBjb25zdCBwYWRZID0gMTI7XG4gICAgdGhpcy5jaHVua0dyYXBoaWNzLmZpbGxTdHlsZSgweDI4MTM0MCwgMC44Mik7XG4gICAgdGhpcy5jaHVua0dyYXBoaWNzLmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIHRoaXMudHJhY2tMZWZ0WCAtIHBhZFgsXG4gICAgICB0aGlzLnRyYWNrWSAtIHRoaXMudGlsZUggLyAyIC0gcGFkWSxcbiAgICAgIHRoaXMudHJhY2tSaWdodFggLSB0aGlzLnRyYWNrTGVmdFggKyBwYWRYICogMixcbiAgICAgIHRoaXMudGlsZUggKyBwYWRZICogMixcbiAgICAgIDIwXG4gICAgKTtcbiAgICB0aGlzLmNodW5rR3JhcGhpY3MubGluZVN0eWxlKDQsIHRoaXMuZmV2ZXJBY3RpdmUgPyAweGZmZTY2ZCA6IDB4ZDlhMTNiLCAxKTtcbiAgICB0aGlzLmNodW5rR3JhcGhpY3Muc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLnRyYWNrTGVmdFggLSBwYWRYLFxuICAgICAgdGhpcy50cmFja1kgLSB0aGlzLnRpbGVIIC8gMiAtIHBhZFksXG4gICAgICB0aGlzLnRyYWNrUmlnaHRYIC0gdGhpcy50cmFja0xlZnRYICsgcGFkWCAqIDIsXG4gICAgICB0aGlzLnRpbGVIICsgcGFkWSAqIDIsXG4gICAgICAyMFxuICAgICk7XG5cbiAgICAvLyBEcmF3IGVhY2ggc2xpY2VkIGRydW0tYmFyIGNodW5rIGFzIGEgdmlicmFudCBnbG93aW5nIGNhcHN1bGVcbiAgICBmb3IgKGxldCBjID0gMDsgYyA8IGNodW5rcy5sZW5ndGg7IGMrKykge1xuICAgICAgY29uc3QgY2ggPSBjaHVua3NbY107XG4gICAgICBjb25zdCBpbnNldCA9IDM7XG4gICAgICBjb25zdCBieCA9IGNoLmxlZnRYICsgaW5zZXQ7XG4gICAgICBjb25zdCBidyA9IE1hdGgubWF4KDIwLCBjaC5yaWdodFggLSBjaC5sZWZ0WCAtIGluc2V0ICogMik7XG4gICAgICBjb25zdCBieSA9IHRoaXMudHJhY2tZIC0gdGhpcy50aWxlSCAvIDI7XG4gICAgICBjb25zdCBjb2xvciA9IENIVU5LX0NPTE9SU1tjICUgQ0hVTktfQ09MT1JTLmxlbmd0aF07XG5cbiAgICAgIGNvbnN0IGlzTGl0ID0gdGhpcy5waGFzZSA9PT0gJ21hcmNoaW5nJyAmJiBjID09PSB0aGlzLm1hcmNoSGl0SW5kZXg7XG5cbiAgICAgIC8vIEdsb3cgYmFja2luZyB3aGVuIGFjdGl2ZSBiZWF0XG4gICAgICBpZiAoaXNMaXQpIHtcbiAgICAgICAgdGhpcy5jaHVua0dyYXBoaWNzLmZpbGxTdHlsZSgweGZmZTY2ZCwgMC40NSk7XG4gICAgICAgIHRoaXMuY2h1bmtHcmFwaGljcy5maWxsUm91bmRlZFJlY3QoYnggLSA2LCBieSAtIDYsIGJ3ICsgMTIsIHRoaXMudGlsZUggKyAxMiwgMTgpO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWluIGRydW0gdGlsZSBjYXBzdWxlXG4gICAgICB0aGlzLmNodW5rR3JhcGhpY3MuZmlsbFN0eWxlKGlzTGl0ID8gMHhmZmM4M2QgOiBjb2xvciwgMSk7XG4gICAgICB0aGlzLmNodW5rR3JhcGhpY3MuZmlsbFJvdW5kZWRSZWN0KGJ4LCBieSwgYncsIHRoaXMudGlsZUgsIDE0KTtcblxuICAgICAgLy8gVG9wIGdsb3NzeSBoaWdobGlnaHRcbiAgICAgIHRoaXMuY2h1bmtHcmFwaGljcy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuMjIpO1xuICAgICAgdGhpcy5jaHVua0dyYXBoaWNzLmZpbGxSb3VuZGVkUmVjdChieCArIDUsIGJ5ICsgNCwgYncgLSAxMCwgdGhpcy50aWxlSCAqIDAuMzYsIDEwKTtcblxuICAgICAgLy8gQnJhc3MgcmltXG4gICAgICB0aGlzLmNodW5rR3JhcGhpY3MubGluZVN0eWxlKDMsIGlzTGl0ID8gMHhmZmZmZmYgOiAweGZmZDk1ZSwgMSk7XG4gICAgICB0aGlzLmNodW5rR3JhcGhpY3Muc3Ryb2tlUm91bmRlZFJlY3QoYngsIGJ5LCBidywgdGhpcy50aWxlSCwgMTQpO1xuICAgIH1cblxuICAgIC8vIERyYXcgc3VidGxlIG51bWJlci1saW5lIGJvdW5kYXJ5IG5vdGNoZXMgYmV0d2VlbiBldmVyeSBsZXR0ZXJcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc2xvdFhzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzeCA9IHRoaXMuc2xvdFhzW2ldO1xuICAgICAgY29uc3Qgc2xvdE51bSA9IGkgKyAxO1xuICAgICAgY29uc3QgaGFzQ2xlYXZlciA9IHRoaXMucGxhY2VkU3BsaXRzLmhhcyhzbG90TnVtKTtcblxuICAgICAgLy8gVG9wICYgYm90dG9tIGJyYXNzIHRpY2sgdHJpYW5nbGVzXG4gICAgICB0aGlzLmNodW5rR3JhcGhpY3MuZmlsbFN0eWxlKGhhc0NsZWF2ZXIgPyAweGZmZDk1ZSA6IDB4ZjRkNThkLCBoYXNDbGVhdmVyID8gMSA6IDAuNyk7XG4gICAgICB0aGlzLmNodW5rR3JhcGhpY3MuZmlsbENpcmNsZShzeCwgdGhpcy50cmFja1kgLSB0aGlzLnRpbGVIIC8gMiAtIDUsIGhhc0NsZWF2ZXIgPyA1IDogMy41KTtcbiAgICAgIHRoaXMuY2h1bmtHcmFwaGljcy5maWxsQ2lyY2xlKHN4LCB0aGlzLnRyYWNrWSArIHRoaXMudGlsZUggLyAyICsgNSwgaGFzQ2xlYXZlciA/IDUgOiAzLjUpO1xuXG4gICAgICBpZiAoaGFzQ2xlYXZlcikge1xuICAgICAgICBjb25zdCBiYXRvblNjYWxlID0gKHRoaXMudGlsZUggKyAzNCkgLyAzODA7XG4gICAgICAgIGNvbnN0IGJhdG9uID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2Uoc3gsIHRoaXMudHJhY2tZIC0gMiwgJ2NsZWF2ZXJfYmF0b24nKVxuICAgICAgICAgIC5zZXRTY2FsZShiYXRvblNjYWxlKVxuICAgICAgICAgIC5zZXREZXB0aCgyNik7XG4gICAgICAgIHRoaXMudHJhY2tDb250YWluZXIuYWRkKGJhdG9uKTtcbiAgICAgICAgdGhpcy5jbGVhdmVyU3ByaXRlcy5zZXQoc2xvdE51bSwgYmF0b24pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZHJhd0N1cnNvckFuZEd1aWRlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q3Vyc29yQW5kR3VpZGVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJzb3JHcmFwaGljIHx8ICF0aGlzLmd1aWRlR3JhcGhpY3MpIHJldHVybjtcbiAgICB0aGlzLmN1cnNvckdyYXBoaWMuY2xlYXIoKTtcbiAgICB0aGlzLmd1aWRlR3JhcGhpY3MuY2xlYXIoKTtcblxuICAgIGNvbnN0IGl0ZW0gPSB0aGlzLmN1cnJlbnRXb3JkSXRlbSgpO1xuICAgIGlmICghaXRlbSkgcmV0dXJuO1xuXG4gICAgLy8gRHJhdyBob3Zlci9rZXlib2FyZCBzZWxlY3RvciBzbG90IGluZGljYXRvciB3aGlsZSBzbGljaW5nXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdzbGljaW5nJykge1xuICAgICAgY29uc3QgYWN0aXZlU2xvdCA9IHRoaXMuZHJhZ0hvdmVyU2xvdCA/PyB0aGlzLnNlbGVjdGVkQ3Vyc29yU2xvdDtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy5zbG90WHNbYWN0aXZlU2xvdCAtIDFdO1xuICAgICAgaWYgKHN4ICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgdGhpcy5jdXJzb3JHcmFwaGljLmxpbmVTdHlsZSgzLCAweGZmZjNiMCwgMC45KTtcbiAgICAgICAgdGhpcy5jdXJzb3JHcmFwaGljLmxpbmVCZXR3ZWVuKFxuICAgICAgICAgIHN4LFxuICAgICAgICAgIHRoaXMudHJhY2tZIC0gdGhpcy50aWxlSCAvIDIgLSAxNCxcbiAgICAgICAgICBzeCxcbiAgICAgICAgICB0aGlzLnRyYWNrWSArIHRoaXMudGlsZUggLyAyICsgMTRcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5jdXJzb3JHcmFwaGljLmZpbGxTdHlsZSgweGZmZDk1ZSwgMSk7XG4gICAgICAgIHRoaXMuY3Vyc29yR3JhcGhpYy5maWxsVHJpYW5nbGUoXG4gICAgICAgICAgc3ggLSA3LFxuICAgICAgICAgIHRoaXMudHJhY2tZIC0gdGhpcy50aWxlSCAvIDIgLSAyMixcbiAgICAgICAgICBzeCArIDcsXG4gICAgICAgICAgdGhpcy50cmFja1kgLSB0aGlzLnRpbGVIIC8gMiAtIDIyLFxuICAgICAgICAgIHN4LFxuICAgICAgICAgIHRoaXMudHJhY2tZIC0gdGhpcy50aWxlSCAvIDIgLSAxMlxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIElmIHRoZSBwbGF5ZXIgbWlzc2VkL3N0dW1ibGVkLCBoaWdobGlnaHQgdGhlIGV4YWN0IGNvcnJlY3Qgc3lsbGFibGUgc3BsaXQgYm91bmRhcmllcyFcbiAgICBpZiAodGhpcy5zaG93Q29ycmVjdEd1aWRlKSB7XG4gICAgICBmb3IgKGNvbnN0IHRhcmdldFNsb3Qgb2YgaXRlbS5zcGxpdHMpIHtcbiAgICAgICAgY29uc3Qgc3ggPSB0aGlzLnNsb3RYc1t0YXJnZXRTbG90IC0gMV07XG4gICAgICAgIGlmIChzeCA9PT0gdW5kZWZpbmVkKSBjb250aW51ZTtcbiAgICAgICAgdGhpcy5ndWlkZUdyYXBoaWNzLmxpbmVTdHlsZSg1LCAweDA2ZDZhMCwgMSk7XG4gICAgICAgIHRoaXMuZ3VpZGVHcmFwaGljcy5saW5lQmV0d2VlbihcbiAgICAgICAgICBzeCxcbiAgICAgICAgICB0aGlzLnRyYWNrWSAtIHRoaXMudGlsZUggLyAyIC0gMTgsXG4gICAgICAgICAgc3gsXG4gICAgICAgICAgdGhpcy50cmFja1kgKyB0aGlzLnRpbGVIIC8gMiArIDE4XG4gICAgICAgICk7XG4gICAgICAgIHRoaXMuZ3VpZGVHcmFwaGljcy5maWxsU3R5bGUoMHgwNmQ2YTAsIDEpO1xuICAgICAgICB0aGlzLmd1aWRlR3JhcGhpY3MuZmlsbENpcmNsZShzeCwgdGhpcy50cmFja1kgLSB0aGlzLnRpbGVIIC8gMiAtIDE4LCA3KTtcbiAgICAgICAgdGhpcy5ndWlkZUdyYXBoaWNzLmZpbGxDaXJjbGUoc3gsIHRoaXMudHJhY2tZICsgdGhpcy50aWxlSCAvIDIgKyAxOCwgNyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJNYXJjaCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3NsaWNpbmcnKSByZXR1cm47XG4gICAgY29uc3QgaXRlbSA9IHRoaXMuY3VycmVudFdvcmRJdGVtKCk7XG4gICAgaWYgKCFpdGVtKSByZXR1cm47XG5cbiAgICBwYXJhZGVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHBhcmFkZUF1ZGlvLnBsYXlVaSgpO1xuXG4gICAgY29uc3QgcGxhY2VkID0gQXJyYXkuZnJvbSh0aGlzLnBsYWNlZFNwbGl0cykuc29ydCgoYSwgYikgPT4gYSAtIGIpO1xuICAgIGNvbnN0IHRhcmdldCA9IGl0ZW0uc3BsaXRzO1xuXG4gICAgdGhpcy5tYXJjaENvcnJlY3QgPVxuICAgICAgcGxhY2VkLmxlbmd0aCA9PT0gdGFyZ2V0Lmxlbmd0aCAmJiBwbGFjZWQuZXZlcnkoKHYsIGlkeCkgPT4gdiA9PT0gdGFyZ2V0W2lkeF0pO1xuXG4gICAgdGhpcy5tYXJjaENodW5rcyA9IHRoaXMuY29tcHV0ZUNodW5rcyhwbGFjZWQpO1xuICAgIHRoaXMubWFyY2hIaXRJbmRleCA9IC0xO1xuICAgIHRoaXMubWFyY2hTdHVtYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMubWFyY2hFbGFwc2VkID0gMDtcblxuICAgIC8vIEZpbmQgc3R1bWJsZSBib3VuZGFyeSBpZiB3cm9uZ1xuICAgIHRoaXMubWFyY2hTdHVtYmxlSWR4ID0gLTE7XG4gICAgaWYgKCF0aGlzLm1hcmNoQ29ycmVjdCkge1xuICAgICAgLy8gU3R1bWJsZSBhdCBmaXJzdCBtaXNtYXRjaGVkIGJvdW5kYXJ5IG9yIGhhbGZ3YXkgYWNyb3NzIHRoZSB3b3JkXG4gICAgICBsZXQgZmlyc3RNaXNtYXRjaFNsb3Q6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICAgICAgZm9yIChsZXQgcyA9IDE7IHMgPCBpdGVtLndvcmQubGVuZ3RoOyBzKyspIHtcbiAgICAgICAgY29uc3QgaGFzUCA9IHRoaXMucGxhY2VkU3BsaXRzLmhhcyhzKTtcbiAgICAgICAgY29uc3QgaGFzVCA9IHRhcmdldC5pbmNsdWRlcyhzKTtcbiAgICAgICAgaWYgKGhhc1AgIT09IGhhc1QpIHtcbiAgICAgICAgICBmaXJzdE1pc21hdGNoU2xvdCA9IHM7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMubWFyY2hTdHVtYmxlSWR4ID0gZmlyc3RNaXNtYXRjaFNsb3QgPz8gTWF0aC5jZWlsKGl0ZW0ud29yZC5sZW5ndGggLyAyKTtcbiAgICB9XG5cbiAgICB0aGlzLnBoYXNlID0gJ21hcmNoaW5nJztcbiAgICB0aGlzLm1hcmNoU3RhcnRYID0gdGhpcy5kcnVtTWFqb3I/LnggPz8gdGhpcy50cmFja0xlZnRYIC0gNTg7XG4gICAgdGhpcy5tYXJjaEVuZFggPSB0aGlzLm1hcmNoQ29ycmVjdFxuICAgICAgPyB0aGlzLnRyYWNrUmlnaHRYICsgNjZcbiAgICAgIDogKHRoaXMuc2xvdFhzWyh0aGlzLm1hcmNoU3R1bWJsZUlkeCB8fCAxKSAtIDFdID8/ICh0aGlzLnRyYWNrTGVmdFggKyB0aGlzLnRyYWNrUmlnaHRYKSAvIDIpO1xuXG4gICAgY29uc3QgYmVhdER1cmF0aW9uID0gMC40NDtcbiAgICB0aGlzLm1hcmNoRHVyYXRpb24gPSB0aGlzLm1hcmNoQ29ycmVjdFxuICAgICAgPyBNYXRoLm1heCgxLjEsIHRoaXMubWFyY2hDaHVua3MubGVuZ3RoICogYmVhdER1cmF0aW9uICsgMC4zNSlcbiAgICAgIDogTWF0aC5tYXgoMC42NSwgKCh0aGlzLm1hcmNoRW5kWCAtIHRoaXMubWFyY2hTdGFydFgpIC8gTWF0aC5tYXgoMSwgdGhpcy50cmFja1JpZ2h0WCAtIHRoaXMudHJhY2tMZWZ0WCkpICogMS4xNSk7XG5cbiAgICBjb25zdCBzcGVlZCA9IE1hdGguYWJzKHRoaXMubWFyY2hFbmRYIC0gdGhpcy5tYXJjaFN0YXJ0WCkgLyBNYXRoLm1heCgwLjMsIHRoaXMubWFyY2hEdXJhdGlvbik7XG5cbiAgICBpZiAodGhpcy5kcnVtTWFqb3IpIHtcbiAgICAgIHBsYXlDaGFyQW5pbSh0aGlzLCB0aGlzLmRydW1NYWpvciwgJ2RydW1fbWFqb3JfbWFyY2gnLCB7XG4gICAgICAgIHNwZWVkUHhQZXJTZWM6IHNwZWVkLFxuICAgICAgICBzY2FsZTogdGhpcy5jaGFyU2NhbGUsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuZHJ1bU1ham9yQW5pbSA9ICdkcnVtX21ham9yX21hcmNoJztcbiAgICB9XG4gICAgaWYgKHRoaXMuc25hcmVEcnVtbWVyKSB7XG4gICAgICBwbGF5Q2hhckFuaW0odGhpcywgdGhpcy5zbmFyZURydW1tZXIsICdzbmFyZV9kcnVtbWVyX21hcmNoJywge1xuICAgICAgICBzcGVlZFB4UGVyU2VjOiBzcGVlZCxcbiAgICAgICAgc2NhbGU6IHRoaXMuY2hhclNjYWxlLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmJhc3NEcnVtbWVyKSB7XG4gICAgICBwbGF5Q2hhckFuaW0odGhpcywgdGhpcy5iYXNzRHJ1bW1lciwgJ2Jhc3NfZHJ1bW1lcl9tYXJjaCcsIHtcbiAgICAgICAgc3BlZWRQeFBlclNlYzogc3BlZWQsXG4gICAgICAgIHNjYWxlOiB0aGlzLmNoYXJTY2FsZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0dhbWVIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgb25DaHVua0JlYXRIaXQoY2h1bmtJZHg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGl0ZW0gPSB0aGlzLmN1cnJlbnRXb3JkSXRlbSgpO1xuICAgIGNvbnN0IGNoID0gdGhpcy5tYXJjaENodW5rc1tjaHVua0lkeF07XG4gICAgaWYgKCFpdGVtIHx8ICFjaCkgcmV0dXJuO1xuXG4gICAgdGhpcy5tYXJjaEhpdEluZGV4ID0gY2h1bmtJZHg7XG4gICAgdGhpcy5yZWJ1aWxkV29yZFZpc3VhbHMoKTtcblxuICAgIGNvbnN0IHN0cmVzc2VkID0gKGl0ZW0uc3RyZXNzW2NodW5rSWR4XSA/PyAoY2h1bmtJZHggPT09IDAgPyAxIDogMCkpID09PSAxO1xuICAgIGNvbnN0IGlzRmluYWwgPSBjaHVua0lkeCA9PT0gdGhpcy5tYXJjaENodW5rcy5sZW5ndGggLSAxO1xuICAgIHBhcmFkZUF1ZGlvLnBsYXlCZWF0KHN0cmVzc2VkLCBpc0ZpbmFsKTtcblxuICAgIC8vIFBvcCBsZXR0ZXJzIGluIHRoaXMgY2h1bmtcbiAgICBmb3IgKGxldCBpID0gY2guc3RhcnRJZHg7IGkgPCBjaC5lbmRJZHg7IGkrKykge1xuICAgICAgY29uc3QgdHh0ID0gdGhpcy5sZXR0ZXJUZXh0c1tpXTtcbiAgICAgIGlmICghdHh0KSBjb250aW51ZTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgICAgeTogdGhpcy50cmFja1kgLSAoc3RyZXNzZWQgPyAxNiA6IDEwKSxcbiAgICAgICAgc2NhbGVYOiBzdHJlc3NlZCA/IDEuMiA6IDEuMTIsXG4gICAgICAgIHNjYWxlWTogc3RyZXNzZWQgPyAxLjIgOiAxLjEyLFxuICAgICAgICBkdXJhdGlvbjogMTMwLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFB1bHNpbmcgYmVhdCByaW5nIGluZGljYXRvciBhYm92ZSB0aGUgY2h1bmtcbiAgICB0aGlzLnNwYXduQmVhdFJpbmcoY2guY2VudGVyWCwgdGhpcy50cmFja1ksIHN0cmVzc2VkKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CZWF0UmluZyh4OiBudW1iZXIsIHk6IG51bWJlciwgc3RyZXNzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCByaW5nID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyNCk7XG4gICAgY29uc3Qgc3RhdGUgPSB7IHI6IDE2LCBhbHBoYTogMC45NSB9O1xuICAgIGNvbnN0IGNvbG9yID0gc3RyZXNzZWQgPyAweGZmZDk1ZSA6IDB4NGNjOWYwO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHN0YXRlLFxuICAgICAgcjogc3RyZXNzZWQgPyA3NiA6IDU2LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMzYwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25VcGRhdGU6ICgpID0+IHtcbiAgICAgICAgcmluZy5jbGVhcigpO1xuICAgICAgICByaW5nLmxpbmVTdHlsZShzdHJlc3NlZCA/IDYgOiA0LCBjb2xvciwgc3RhdGUuYWxwaGEpO1xuICAgICAgICByaW5nLnN0cm9rZUNpcmNsZSh4LCB5LCBzdGF0ZS5yKTtcbiAgICAgIH0sXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzb2x2ZU1hcmNoU3VjY2VzcygpOiB2b2lkIHtcbiAgICBjb25zdCBpdGVtID0gdGhpcy5jdXJyZW50V29yZEl0ZW0oKTtcbiAgICBpZiAoIWl0ZW0pIHJldHVybjtcblxuICAgIHRoaXMucGhhc2UgPSAnZmVlZGJhY2snO1xuICAgIHRoaXMuY29ycmVjdENvdW50ICs9IDE7XG4gICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICB0aGlzLmJlc3RTdHJlYWsgPSBNYXRoLm1heCh0aGlzLmJlc3RTdHJlYWssIHRoaXMuc3RyZWFrKTtcblxuICAgIGNvbnN0IG11bHQgPSB0aGlzLmdldE11bHRpcGxpZXIoKTtcbiAgICBjb25zdCBmZXZlckJvbnVzID0gdGhpcy5mZXZlckFjdGl2ZSA/IDIgOiAxO1xuICAgIGNvbnN0IGdhaW5lZCA9IDEwMCAqIGl0ZW0uc3lsbGFibGVzLmxlbmd0aCAqIG11bHQgKiBmZXZlckJvbnVzO1xuICAgIHRoaXMuc2NvcmUgKz0gZ2FpbmVkO1xuXG4gICAgLy8gRmV2ZXIgbWV0ZXIgcHJvZ3Jlc3Npb25cbiAgICBsZXQgdHJpZ2dlcmVkRmV2ZXJOb3cgPSBmYWxzZTtcbiAgICBpZiAodGhpcy5mZXZlckFjdGl2ZSkge1xuICAgICAgdGhpcy5mZXZlcldvcmRzTGVmdCAtPSAxO1xuICAgICAgaWYgKHRoaXMuZmV2ZXJXb3Jkc0xlZnQgPD0gMCkge1xuICAgICAgICB0aGlzLmZldmVyQWN0aXZlID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZmV2ZXIgPSAwO1xuICAgICAgICBwYXJhZGVBdWRpby5zZXRGZXZlckR1Y2soZmFsc2UpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBmZXZlckdhaW4gPSBpdGVtLnN5bGxhYmxlcy5sZW5ndGggPj0gMyA/IDM1IDogMjU7XG4gICAgICB0aGlzLmZldmVyID0gTWF0aC5taW4oMTAwLCB0aGlzLmZldmVyICsgZmV2ZXJHYWluKTtcbiAgICAgIGlmICh0aGlzLmZldmVyID49IDEwMCkge1xuICAgICAgICB0aGlzLmZldmVyQWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5mZXZlcldvcmRzTGVmdCA9IDM7XG4gICAgICAgIHRyaWdnZXJlZEZldmVyTm93ID0gdHJ1ZTtcbiAgICAgICAgcGFyYWRlQXVkaW8ucGxheUZldmVyKCk7XG4gICAgICAgIHBhcmFkZUF1ZGlvLnNldEZldmVyRHVjayh0cnVlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIXRyaWdnZXJlZEZldmVyTm93KSB7XG4gICAgICBwYXJhZGVBdWRpby5wbGF5RmFuZmFyZSgpO1xuICAgIH1cblxuICAgIC8vIERydW0gbWFqb3IgY2VsZWJyYXRlcyFcbiAgICBpZiAodGhpcy5kcnVtTWFqb3IpIHtcbiAgICAgIHBsYXlDaGFyQW5pbSh0aGlzLCB0aGlzLmRydW1NYWpvciwgJ2RydW1fbWFqb3JfY2VsZWJyYXRlJywge1xuICAgICAgICBmb3JjZVJlc3RhcnQ6IHRydWUsXG4gICAgICAgIHNjYWxlOiB0aGlzLmNoYXJTY2FsZSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5kcnVtTWFqb3JBbmltID0gJ2RydW1fbWFqb3JfY2VsZWJyYXRlJztcbiAgICB9XG4gICAgaWYgKHRoaXMuc25hcmVEcnVtbWVyKSB7XG4gICAgICBwbGF5Q2hhckFuaW0odGhpcywgdGhpcy5zbmFyZURydW1tZXIsICdzbmFyZV9kcnVtbWVyX2lkbGUnLCB7IHNjYWxlOiB0aGlzLmNoYXJTY2FsZSB9KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuYmFzc0RydW1tZXIpIHtcbiAgICAgIHBsYXlDaGFyQW5pbSh0aGlzLCB0aGlzLmJhc3NEcnVtbWVyLCAnYmFzc19kcnVtbWVyX2lkbGUnLCB7IHNjYWxlOiB0aGlzLmNoYXJTY2FsZSB9KTtcbiAgICB9XG5cbiAgICAvLyBDZWxlYnJhdG9yeSBmbG9hdGluZyBzY29yZSBwb3BcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdCYW5uZXIoXG4gICAgICB0aGlzLnNjYWxlLndpZHRoIC8gMixcbiAgICAgIHRoaXMudHJhY2tZIC0gdGhpcy50aWxlSCAvIDIgLSA0NCxcbiAgICAgIHRyaWdnZXJlZEZldmVyTm93ID8gYEZFVkVSIFBBUkFERSEgKyR7Z2FpbmVkfWAgOiBgUEVSRkVDVCBCRUFUISArJHtnYWluZWR9YCxcbiAgICAgIHRyaWdnZXJlZEZldmVyTm93ID8gJyNmZmU2NmQnIDogJyM3ZWY5YTAnXG4gICAgKTtcblxuICAgIC8vIEJ1cnN0IGNlbGVicmF0b3J5IGNvbmZldHRpXG4gICAgdGhpcy5zcGF3bkNlbGVicmF0aW9uQnVyc3QodGhpcy5zY2FsZS53aWR0aCAvIDIsIHRoaXMuZ3JvdW5kWSAtIDQwKTtcblxuICAgIHRoaXMudXBkYXRlU3RhdHVzQmFubmVyKFxuICAgICAgYCR7aXRlbS5zeWxsYWJsZXMuam9pbignIFx1MjAyMiAnKS50b1VwcGVyQ2FzZSgpfSAgXHUyMDE0ICBHUkVBVCBNQVJDSCFgLFxuICAgICAgdHJpZ2dlcmVkRmV2ZXJOb3cgPyAnQ1JPV0QgR09FUyBXSUxEISAyeCBGRVZFUiBQT0lOVFMgQUNUSVZFIScgOiBpdGVtLmhpbnRcbiAgICApO1xuXG4gICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICB0aGlzLmZlZWRiYWNrVGltZXIgPSAxLjQ1O1xuICAgIHRoaXMuc3luY0dhbWVIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzb2x2ZU1hcmNoU3R1bWJsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBpdGVtID0gdGhpcy5jdXJyZW50V29yZEl0ZW0oKTtcbiAgICBpZiAoIWl0ZW0pIHJldHVybjtcblxuICAgIHRoaXMucGhhc2UgPSAnZmVlZGJhY2snO1xuICAgIHRoaXMubWFyY2hTdHVtYmxlZCA9IHRydWU7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIGlmICghdGhpcy5mZXZlckFjdGl2ZSkge1xuICAgICAgdGhpcy5mZXZlciA9IE1hdGgubWF4KDAsIHRoaXMuZmV2ZXIgLSAxNSk7XG4gICAgfVxuICAgIHRoaXMuc2hvd0NvcnJlY3RHdWlkZSA9IHRydWU7XG5cbiAgICBwYXJhZGVBdWRpby5wbGF5U3R1bWJsZSgpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMDYpO1xuXG4gICAgaWYgKHRoaXMuZHJ1bU1ham9yKSB7XG4gICAgICBwbGF5Q2hhckFuaW0odGhpcywgdGhpcy5kcnVtTWFqb3IsICdkcnVtX21ham9yX3N0dW1ibGUnLCB7XG4gICAgICAgIGZvcmNlUmVzdGFydDogdHJ1ZSxcbiAgICAgICAgc2NhbGU6IHRoaXMuY2hhclNjYWxlLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmRydW1NYWpvckFuaW0gPSAnZHJ1bV9tYWpvcl9zdHVtYmxlJztcbiAgICB9XG4gICAgaWYgKHRoaXMuc25hcmVEcnVtbWVyKSB7XG4gICAgICBwbGF5Q2hhckFuaW0odGhpcywgdGhpcy5zbmFyZURydW1tZXIsICdzbmFyZV9kcnVtbWVyX2lkbGUnLCB7IHNjYWxlOiB0aGlzLmNoYXJTY2FsZSB9KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuYmFzc0RydW1tZXIpIHtcbiAgICAgIHBsYXlDaGFyQW5pbSh0aGlzLCB0aGlzLmJhc3NEcnVtbWVyLCAnYmFzc19kcnVtbWVyX2lkbGUnLCB7IHNjYWxlOiB0aGlzLmNoYXJTY2FsZSB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdDdXJzb3JBbmRHdWlkZXMoKTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdCYW5uZXIoXG4gICAgICB0aGlzLnNjYWxlLndpZHRoIC8gMixcbiAgICAgIHRoaXMudHJhY2tZIC0gdGhpcy50aWxlSCAvIDIgLSA0NCxcbiAgICAgIGBTUExJVDogJHtpdGVtLnN5bGxhYmxlcy5qb2luKCcgLSAnKS50b1VwcGVyQ2FzZSgpfWAsXG4gICAgICAnI2ZmOWY2OCdcbiAgICApO1xuXG4gICAgdGhpcy51cGRhdGVTdGF0dXNCYW5uZXIoXG4gICAgICBgVFJZIFRISVMgQkVBVDogJHtpdGVtLnN5bGxhYmxlcy5qb2luKCcgXHUyMDIyICcpLnRvVXBwZXJDYXNlKCl9YCxcbiAgICAgIGl0ZW0uaGludFxuICAgICk7XG5cbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgIHRoaXMuZmVlZGJhY2tUaW1lciA9IDIuMjtcbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdCYW5uZXIoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgdGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMHB4JyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMyYjEwMzgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNTApO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHQsXG4gICAgICB5OiB5IC0gNDYsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiAxMTUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ2VsZWJyYXRpb25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTg7IGkrKykge1xuICAgICAgY29uc3QgcCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjYwLCB5LCAnY29uZmV0dGlfcGllY2UnKVxuICAgICAgICAuc2V0RGVwdGgoNDgpXG4gICAgICAgIC5zZXRUaW50KENPTkZFVFRJX0NPTE9SU1tpICUgQ09ORkVUVElfQ09MT1JTLmxlbmd0aF0pXG4gICAgICAgIC5zZXRTY2FsZSgwLjc1ICsgTWF0aC5yYW5kb20oKSAqIDAuNTUpO1xuICAgICAgY29uc3QgdnggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyMjA7XG4gICAgICBjb25zdCB2eSA9IC0xMjAgLSBNYXRoLnJhbmRvbSgpICogMTQwO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcCxcbiAgICAgICAgeDogcC54ICsgdngsXG4gICAgICAgIHk6IHAueSArIHZ5ICsgMTgwLFxuICAgICAgICBhbmdsZTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDIwLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDkwMCArIE1hdGgucmFuZG9tKCkgKiAzMDAsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBwLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Db25mZXR0aUd1c3QoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdzbGljaW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLmNvbmZldHRpUGllY2VzLmxlbmd0aCA+IDEwKSByZXR1cm47XG5cbiAgICB0aGlzLmd1c3RDbGVhcmVkQm9udXNHaXZlbiA9IGZhbHNlO1xuICAgIGNvbnN0IGNvdW50ID0gdGhpcy5mZXZlckFjdGl2ZSA/IDE0IDogMTA7XG4gICAgY29uc3Qgc3BhblcgPSBNYXRoLm1heCgxNjAsIHRoaXMudHJhY2tSaWdodFggLSB0aGlzLnRyYWNrTGVmdFgpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBzeCA9IHRoaXMudHJhY2tMZWZ0WCAtIDQwIC0gTWF0aC5yYW5kb20oKSAqIDEyMDtcbiAgICAgIGNvbnN0IHN5ID0gdGhpcy50cmFja1kgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAodGhpcy50aWxlSCArIDI0KTtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShzeCwgc3ksICdjb25mZXR0aV9waWVjZScpXG4gICAgICAgIC5zZXREZXB0aCgzNClcbiAgICAgICAgLnNldFRpbnQoQ09ORkVUVElfQ09MT1JTW2kgJSBDT05GRVRUSV9DT0xPUlMubGVuZ3RoXSlcbiAgICAgICAgLnNldFNjYWxlKDEuMTUgKyBNYXRoLnJhbmRvbSgpICogMC42NSlcbiAgICAgICAgLnNldEFuZ2xlKE1hdGgucmFuZG9tKCkgKiAzNjApO1xuXG4gICAgICB0aGlzLmNvbmZldHRpUGllY2VzLnB1c2goe1xuICAgICAgICBzcHJpdGU6IGltZyxcbiAgICAgICAgdng6IDc1ICsgTWF0aC5yYW5kb20oKSAqIDY1ICsgKHNwYW5XIC8gODAwKSAqIDM1LFxuICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjIsXG4gICAgICAgIHJvdFNwZWVkOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyMjAsXG4gICAgICAgIHN3YXlQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBicnVzaGVkOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnJ1c2hDb25mZXR0aUF0KHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IGJydXNoZWROb3cgPSAwO1xuICAgIGxldCByZW1haW5pbmdVbmJydXNoZWQgPSAwO1xuXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY29uZmV0dGlQaWVjZXMpIHtcbiAgICAgIGlmIChjLmJydXNoZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oeCwgeSwgYy5zcHJpdGUueCwgYy5zcHJpdGUueSk7XG4gICAgICBpZiAoZGlzdCA8IDU2KSB7XG4gICAgICAgIGMuYnJ1c2hlZCA9IHRydWU7XG4gICAgICAgIGMudnggPSAoYy5zcHJpdGUueCA+PSB4ID8gMSA6IC0xKSAqICgyNDAgKyBNYXRoLnJhbmRvbSgpICogMTQwKTtcbiAgICAgICAgYy52eSA9IC0xODAgLSBNYXRoLnJhbmRvbSgpICogMTIwO1xuICAgICAgICBjLnJvdFNwZWVkICo9IDM7XG4gICAgICAgIGJydXNoZWROb3cgKz0gMTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJlbWFpbmluZ1VuYnJ1c2hlZCArPSAxO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChicnVzaGVkTm93ID4gMCkge1xuICAgICAgcGFyYWRlQXVkaW8ucGxheUJydXNoKCk7XG4gICAgICBpZiAocmVtYWluaW5nVW5icnVzaGVkID09PSAwICYmICF0aGlzLmd1c3RDbGVhcmVkQm9udXNHaXZlbikge1xuICAgICAgICB0aGlzLmd1c3RDbGVhcmVkQm9udXNHaXZlbiA9IHRydWU7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMTU7XG4gICAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ0Jhbm5lcih4LCBNYXRoLm1heCgxMjAsIHkgLSAyOCksICdHVVNUIENMRUFSRUQhICsxNScsICcjNGNjOWYwJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckNvbmZldHRpKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNvbmZldHRpUGllY2VzKSB7XG4gICAgICBjLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuY29uZmV0dGlQaWVjZXMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3RhdHVzQmFubmVyKHRpdGxlOiBzdHJpbmcsIHN1YnRpdGxlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXR1c1RleHQ/LnNldFRleHQodGl0bGUpO1xuICAgIHRoaXMuaGludFRleHQ/LnNldFRleHQoc3VidGl0bGUpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgbXVsdCA9IHRoaXMuZ2V0TXVsdGlwbGllcigpO1xuICAgIHRoaXMuc2NvcmVUZXh0Py5zZXRUZXh0KGBTQ09SRTogJHt0aGlzLnNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9YCk7XG4gICAgdGhpcy5zdHJlYWtUZXh0Py5zZXRUZXh0KGB4JHttdWx0fWApO1xuICAgIHRoaXMucHJvZ3Jlc3NUZXh0Py5zZXRUZXh0KGBXT1JEICR7TWF0aC5taW4odGhpcy53b3JkSW5kZXggKyAxLCB0aGlzLndvcmRzLmxlbmd0aCl9IC8gJHt0aGlzLndvcmRzLmxlbmd0aH1gKTtcbiAgICB0aGlzLmZldmVyTGFiZWw/LnNldFRleHQoXG4gICAgICB0aGlzLmZldmVyQWN0aXZlID8gYEZFVkVSIDJ4ISAoJHt0aGlzLmZldmVyV29yZHNMZWZ0fSBMRUZUKWAgOiAnRkVWRVIgTUVURVInXG4gICAgKTtcblxuICAgIHRoaXMuZHJhd0ZldmVyQmFyKCk7XG4gICAgdGhpcy5kcmF3U3RyZWFrQmFkZ2UobXVsdCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdHJlYWtCYWRnZShtdWx0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3RyZWFrQmFkZ2VCZyB8fCAhdGhpcy5zdHJlYWtUZXh0KSByZXR1cm47XG4gICAgdGhpcy5zdHJlYWtCYWRnZUJnLmNsZWFyKCk7XG4gICAgY29uc3QgeCA9IHRoaXMuc3RyZWFrVGV4dC54O1xuICAgIGNvbnN0IHkgPSB0aGlzLnN0cmVha1RleHQueTtcbiAgICBjb25zdCBmaWxsID1cbiAgICAgIG11bHQgPj0gNCA/IDB4ZmY0ZDZkIDogbXVsdCA9PT0gMyA/IDB4ZmY5ZjFjIDogbXVsdCA9PT0gMiA/IDB4MDZkNmEwIDogMHhmZmQ5NWU7XG4gICAgdGhpcy5zdHJlYWtCYWRnZUJnLmZpbGxTdHlsZShmaWxsLCAxKTtcbiAgICB0aGlzLnN0cmVha0JhZGdlQmcuZmlsbFJvdW5kZWRSZWN0KHggLSAyNCwgeSAtIDE2LCA0OCwgMzIsIDEwKTtcbiAgICB0aGlzLnN0cmVha0JhZGdlQmcubGluZVN0eWxlKDIuNSwgMHgyYjEwMzgsIDEpO1xuICAgIHRoaXMuc3RyZWFrQmFkZ2VCZy5zdHJva2VSb3VuZGVkUmVjdCh4IC0gMjQsIHkgLSAxNiwgNDgsIDMyLCAxMCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdGZXZlckJhcigpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZmV2ZXJCYXJCZyB8fCAhdGhpcy5mZXZlckJhckZpbGwgfHwgIXRoaXMuZmV2ZXJMYWJlbCkgcmV0dXJuO1xuICAgIGNvbnN0IGN4ID0gdGhpcy5mZXZlckxhYmVsLng7XG4gICAgY29uc3QgYnkgPSB0aGlzLmZldmVyTGFiZWwueSArIDE4O1xuICAgIGNvbnN0IGJhclcgPSBNYXRoLm1pbigyNDAsIE1hdGgubWF4KDEzMCwgdGhpcy5zY2FsZS53aWR0aCAqIDAuMjIpKTtcbiAgICBjb25zdCBiYXJIID0gMTY7XG5cbiAgICB0aGlzLmZldmVyQmFyQmcuY2xlYXIoKTtcbiAgICB0aGlzLmZldmVyQmFyQmcuZmlsbFN0eWxlKDB4MjEwZDMwLCAwLjkyKTtcbiAgICB0aGlzLmZldmVyQmFyQmcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gYmFyVyAvIDIsIGJ5IC0gYmFySCAvIDIsIGJhclcsIGJhckgsIDgpO1xuICAgIHRoaXMuZmV2ZXJCYXJCZy5saW5lU3R5bGUoMi41LCB0aGlzLmZldmVyQWN0aXZlID8gMHhmZmU2NmQgOiAweGQ5YTEzYiwgMSk7XG4gICAgdGhpcy5mZXZlckJhckJnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gYmFyVyAvIDIsIGJ5IC0gYmFySCAvIDIsIGJhclcsIGJhckgsIDgpO1xuXG4gICAgY29uc3QgcGN0ID0gdGhpcy5mZXZlckFjdGl2ZSA/IDEgOiBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmZldmVyIC8gMTAwLCAwLCAxKTtcbiAgICB0aGlzLmZldmVyQmFyRmlsbC5jbGVhcigpO1xuICAgIGlmIChwY3QgPiAwLjAxKSB7XG4gICAgICBjb25zdCBmaWxsQ29sb3IgPSB0aGlzLmZldmVyQWN0aXZlID8gMHhmZjRkNmQgOiAweGZmYjcwMztcbiAgICAgIHRoaXMuZmV2ZXJCYXJGaWxsLmZpbGxTdHlsZShmaWxsQ29sb3IsIDEpO1xuICAgICAgdGhpcy5mZXZlckJhckZpbGwuZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgICBjeCAtIGJhclcgLyAyICsgMyxcbiAgICAgICAgYnkgLSBiYXJIIC8gMiArIDMsXG4gICAgICAgIE1hdGgubWF4KDgsIChiYXJXIC0gNikgKiBwY3QpLFxuICAgICAgICBiYXJIIC0gNixcbiAgICAgICAgNlxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFBhcmFkZSgpOiB2b2lkIHtcbiAgICBjb25zdCBuZXdTYXZlOiBTYXZlRGF0YSA9IHtcbiAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgYmVzdFN0cmVhazogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U3RyZWFrLCB0aGlzLmJlc3RTdHJlYWspLFxuICAgICAgcGFyYWRlc0NvbXBsZXRlZDogdGhpcy5zYXZlRGF0YS5wYXJhZGVzQ29tcGxldGVkICsgMSxcbiAgICB9O1xuICAgIHZvaWQgc2F2ZVN0YXRlKCdzeWxsYWJsZV9kcnVtbGluZV9zYXZlX3YxJywgbmV3U2F2ZSk7XG5cbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdTdW1tYXJ5U2NlbmUnLCB7XG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGNvcnJlY3RDb3VudDogdGhpcy5jb3JyZWN0Q291bnQsXG4gICAgICB0b3RhbFdvcmRzOiB0aGlzLndvcmRzLmxlbmd0aCxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICAgIHNhdmVEYXRhOiBuZXdTYXZlLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlYnVpbGRXb3JkT2JqZWN0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ2MCB8fCB3IDwgNjQwO1xuXG4gICAgaWYgKHRoaXMuYmdUaWxlKSB7XG4gICAgICB0aGlzLmJnVGlsZS5zZXRTaXplKHcsIGgpO1xuICAgICAgY29uc3QgdGV4U2NhbGUgPSBNYXRoLm1heChoIC8gMTAyNCwgMC40Mik7XG4gICAgICB0aGlzLmJnVGlsZS5zZXRUaWxlU2NhbGUodGV4U2NhbGUsIHRleFNjYWxlKTtcbiAgICB9XG5cbiAgICBjb25zdCBodWRIID0gY29tcGFjdCA/IDU0IDogNjg7XG4gICAgdGhpcy5ncm91bmRZID0gTWF0aC5yb3VuZChoICogKGNvbXBhY3QgPyAwLjQ5IDogMC40OSkpO1xuICAgIHRoaXMudHJhY2tZID0gTWF0aC5yb3VuZChoICogKGNvbXBhY3QgPyAwLjY3IDogMC42NikpO1xuICAgIHRoaXMuY2hhclNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoaCAvIDc0MCwgMC41NiwgMC45Nik7XG5cbiAgICBpZiAodGhpcy5jcm93ZFRpbGUpIHtcbiAgICAgIGNvbnN0IGNyb3dkU2NhbGUgPSBNYXRoLm1heCgoaCAqIDAuNTgpIC8gMTAyNCwgMC4yOCk7XG4gICAgICB0aGlzLmNyb3dkVGlsZS5zZXRQb3NpdGlvbigwLCB0aGlzLmdyb3VuZFkgKyAoY29tcGFjdCA/IDE0IDogMjQpKTtcbiAgICAgIHRoaXMuY3Jvd2RUaWxlLnNldFNpemUodywgaCAqIDAuNDgpO1xuICAgICAgdGhpcy5jcm93ZFRpbGUuc2V0VGlsZVNjYWxlKGNyb3dkU2NhbGUsIGNyb3dkU2NhbGUpO1xuICAgIH1cblxuICAgIC8vIFN0YWdlIHBhcmFkZSBhdmVudWUgc3RyaXAgd2l0aCBzdWJ0bGUgZ29sZGVuIHJoeXRobS10cmFjayBzdGFmZiBsaW5lc1xuICAgIGlmICh0aGlzLnN0YWdlR3JhcGhpY3MpIHtcbiAgICAgIHRoaXMuc3RhZ2VHcmFwaGljcy5jbGVhcigpO1xuICAgICAgY29uc3Qgcm9hZFRvcCA9IHRoaXMuZ3JvdW5kWSAtIChjb21wYWN0ID8gMTYgOiAyMik7XG4gICAgICB0aGlzLnN0YWdlR3JhcGhpY3MuZmlsbFN0eWxlKDB4M2EyMjQ4LCAwLjg4KTtcbiAgICAgIHRoaXMuc3RhZ2VHcmFwaGljcy5maWxsUmVjdCgwLCByb2FkVG9wLCB3LCBoIC0gcm9hZFRvcCk7XG4gICAgICB0aGlzLnN0YWdlR3JhcGhpY3MuZmlsbFN0eWxlKDB4ZmZkOTVlLCAxKTtcbiAgICAgIHRoaXMuc3RhZ2VHcmFwaGljcy5maWxsUmVjdCgwLCByb2FkVG9wLCB3LCA0KTtcbiAgICAgIHRoaXMuc3RhZ2VHcmFwaGljcy5maWxsU3R5bGUoMHhkOTI2MzgsIDEpO1xuICAgICAgdGhpcy5zdGFnZUdyYXBoaWNzLmZpbGxSZWN0KDAsIHJvYWRUb3AgKyA0LCB3LCAzKTtcblxuICAgICAgLy8gU3VidGxlIGdvbGRlbiByaHl0aG0tdHJhY2sgc3RhZmYgbGluZXMgcnVubmluZyB0aHJvdWdoIHRyYWNrWVxuICAgICAgdGhpcy5zdGFnZUdyYXBoaWNzLmxpbmVTdHlsZSgxLjUsIDB4ZmZkOTVlLCAwLjE2KTtcbiAgICAgIGZvciAoY29uc3Qgb2Zmc2V0IG9mIFstMzIsIC0xNiwgMCwgMTYsIDMyXSkge1xuICAgICAgICBjb25zdCBseSA9IHRoaXMudHJhY2tZICsgb2Zmc2V0O1xuICAgICAgICB0aGlzLnN0YWdlR3JhcGhpY3MubGluZUJldHdlZW4oMCwgbHksIHcsIGx5KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUb3AgSFVEIGJhclxuICAgIGlmICh0aGlzLmh1ZEdyYXBoaWNzKSB7XG4gICAgICB0aGlzLmh1ZEdyYXBoaWNzLmNsZWFyKCk7XG4gICAgICB0aGlzLmh1ZEdyYXBoaWNzLmZpbGxTdHlsZSgweDI0MTEzOCwgMC44OCk7XG4gICAgICB0aGlzLmh1ZEdyYXBoaWNzLmZpbGxSZWN0KDAsIDAsIHcsIGh1ZEgpO1xuICAgICAgdGhpcy5odWRHcmFwaGljcy5maWxsU3R5bGUoMHhmZmQ5NWUsIDEpO1xuICAgICAgdGhpcy5odWRHcmFwaGljcy5maWxsUmVjdCgwLCBodWRIIC0gMywgdywgMyk7XG4gICAgfVxuXG4gICAgLy8gU2FmZSBsZWZ0IG1hcmdpbiBzbyB0b3AtbGVmdCBob3N0IFBsYXkgbWVudSBuZXZlciBjb2xsaWRlc1xuICAgIGNvbnN0IGxlZnRQYWQgPSBjb21wYWN0ID8gNTggOiAyNDtcbiAgICBpZiAodGhpcy5zY29yZVRleHQpIHtcbiAgICAgIHRoaXMuc2NvcmVUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTdweCcgOiAnMjJweCcpO1xuICAgICAgdGhpcy5zY29yZVRleHQuc2V0UG9zaXRpb24obGVmdFBhZCwgY29tcGFjdCA/IDE4IDogMjIpO1xuICAgIH1cbiAgICBpZiAodGhpcy5wcm9ncmVzc1RleHQpIHtcbiAgICAgIHRoaXMucHJvZ3Jlc3NUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuICAgICAgdGhpcy5wcm9ncmVzc1RleHQuc2V0UG9zaXRpb24obGVmdFBhZCwgY29tcGFjdCA/IDM4IDogNDYpO1xuICAgIH1cbiAgICBpZiAodGhpcy5zdHJlYWtUZXh0KSB7XG4gICAgICB0aGlzLnN0cmVha1RleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNnB4JyA6ICcyMHB4Jyk7XG4gICAgICBjb25zdCBzeCA9IGxlZnRQYWQgKyAoY29tcGFjdCA/IDEzOCA6IDE4NSk7XG4gICAgICB0aGlzLnN0cmVha1RleHQuc2V0UG9zaXRpb24oc3gsIGh1ZEggLyAyKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5mZXZlckxhYmVsKSB7XG4gICAgICB0aGlzLmZldmVyTGFiZWwuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG4gICAgICB0aGlzLmZldmVyTGFiZWwuc2V0UG9zaXRpb24odyAqIDAuNTIsIGNvbXBhY3QgPyAxNiA6IDIwKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5tdXRlQnRuKSB7XG4gICAgICB0aGlzLm11dGVCdG4uc2V0UG9zaXRpb24odyAtIDQ0LCBodWRIIC8gMik7XG4gICAgICB0aGlzLm11dGVCdG4uc2V0U2NhbGUoY29tcGFjdCA/IDAuODYgOiAxKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuaGVhckJ0bikge1xuICAgICAgdGhpcy5oZWFyQnRuLnNldFBvc2l0aW9uKHcgLSAoY29tcGFjdCA/IDEwOCA6IDEyMCksIGh1ZEggLyAyKTtcbiAgICAgIHRoaXMuaGVhckJ0bi5zZXRTY2FsZShjb21wYWN0ID8gMC44NiA6IDEpO1xuICAgIH1cblxuICAgIC8vIFN0YXR1cyAvIFBhdHRlcm4gQmFubmVyIGJlbG93IEhVRFxuICAgIGNvbnN0IHN0YXR1c1kgPSBodWRIICsgKGNvbXBhY3QgPyAyNCA6IDM0KTtcbiAgICBjb25zdCBzdGF0dXNXID0gTWF0aC5taW4odyAtIDMyLCBjb21wYWN0ID8gNDYwIDogNTgwKTtcbiAgICBjb25zdCBzdGF0dXNIID0gY29tcGFjdCA/IDM4IDogNDg7XG4gICAgaWYgKHRoaXMuc3RhdHVzQmcpIHtcbiAgICAgIHRoaXMuc3RhdHVzQmcuY2xlYXIoKTtcbiAgICAgIHRoaXMuc3RhdHVzQmcuZmlsbFN0eWxlKDB4MjgxMzQwLCAwLjc4KTtcbiAgICAgIHRoaXMuc3RhdHVzQmcuZmlsbFJvdW5kZWRSZWN0KHcgLyAyIC0gc3RhdHVzVyAvIDIsIHN0YXR1c1kgLSBzdGF0dXNIIC8gMiwgc3RhdHVzVywgc3RhdHVzSCwgMTQpO1xuICAgICAgdGhpcy5zdGF0dXNCZy5saW5lU3R5bGUoMiwgMHhmZmQ5NWUsIDAuODUpO1xuICAgICAgdGhpcy5zdGF0dXNCZy5zdHJva2VSb3VuZGVkUmVjdCh3IC8gMiAtIHN0YXR1c1cgLyAyLCBzdGF0dXNZIC0gc3RhdHVzSCAvIDIsIHN0YXR1c1csIHN0YXR1c0gsIDE0KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3RhdHVzVGV4dCkge1xuICAgICAgdGhpcy5zdGF0dXNUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTVweCcgOiAnMTlweCcpO1xuICAgICAgdGhpcy5zdGF0dXNUZXh0LnNldFBvc2l0aW9uKHcgLyAyLCBzdGF0dXNZIC0gKGNvbXBhY3QgPyA3IDogOSkpO1xuICAgIH1cbiAgICBpZiAodGhpcy5oaW50VGV4dCkge1xuICAgICAgdGhpcy5oaW50VGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcbiAgICAgIHRoaXMuaGludFRleHQuc2V0UG9zaXRpb24odyAvIDIsIHN0YXR1c1kgKyAoY29tcGFjdCA/IDkgOiAxMSkpO1xuICAgIH1cblxuICAgIC8vIEJvdHRvbSBBY3Rpb24gQmFyXG4gICAgY29uc3QgYnRuWSA9IGggLSAoY29tcGFjdCA/IDQyIDogNjApO1xuICAgIGlmICh0aGlzLm1hcmNoQnRuKSB7XG4gICAgICB0aGlzLm1hcmNoQnRuLnNldFBvc2l0aW9uKHcgLyAyICsgKGNvbXBhY3QgPyA0OCA6IDY2KSwgYnRuWSk7XG4gICAgICB0aGlzLm1hcmNoQnRuLnNldFNjYWxlKGNvbXBhY3QgPyAwLjg0IDogMSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmNsZWFyQnRuKSB7XG4gICAgICB0aGlzLmNsZWFyQnRuLnNldFBvc2l0aW9uKHcgLyAyIC0gKGNvbXBhY3QgPyAxMDQgOiAxMjYpLCBidG5ZKTtcbiAgICAgIHRoaXMuY2xlYXJCdG4uc2V0U2NhbGUoY29tcGFjdCA/IDAuODQgOiAxKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuY29udHJvbEhpbnRUZXh0KSB7XG4gICAgICB0aGlzLmNvbnRyb2xIaW50VGV4dC5zZXRWaXNpYmxlKCFjb21wYWN0KTtcbiAgICAgIHRoaXMuY29udHJvbEhpbnRUZXh0LnNldFBvc2l0aW9uKHcgLyAyLCBoIC0gMTYpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhZHMgPSB0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCkgOiBudWxsO1xuICAgIGlmICghcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IGxlZnQgPSAocGFkLmF4ZXNbMF0gPz8gMCkgPCAtMC41IHx8IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMTRdPy5wcmVzc2VkKTtcbiAgICBjb25zdCByaWdodCA9IChwYWQuYXhlc1swXSA/PyAwKSA+IDAuNSB8fCBCb29sZWFuKHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZCk7XG4gICAgY29uc3QgYnRuQSA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IGJ0bkIgPSBCb29sZWFuKHBhZC5idXR0b25zWzFdPy5wcmVzc2VkKTtcbiAgICBjb25zdCBidG5YID0gQm9vbGVhbihwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCk7XG5cbiAgICBpZiAobGVmdCAmJiAhdGhpcy5wcmV2UGFkTGVmdCkgdGhpcy5tb3ZlQ3Vyc29yKC0xKTtcbiAgICBpZiAocmlnaHQgJiYgIXRoaXMucHJldlBhZFJpZ2h0KSB0aGlzLm1vdmVDdXJzb3IoMSk7XG4gICAgaWYgKGJ0blggJiYgIXRoaXMucHJldlBhZFgpIHRoaXMudG9nZ2xlU2xvdCh0aGlzLnNlbGVjdGVkQ3Vyc29yU2xvdCk7XG4gICAgaWYgKGJ0bkEgJiYgIXRoaXMucHJldlBhZEEpIHRoaXMudHJpZ2dlck1hcmNoKCk7XG4gICAgaWYgKGJ0bkIgJiYgIXRoaXMucHJldlBhZEIgJiYgdGhpcy5waGFzZSA9PT0gJ3NsaWNpbmcnKSB7XG4gICAgICB0aGlzLnBsYWNlZFNwbGl0cy5jbGVhcigpO1xuICAgICAgcGFyYWRlQXVkaW8ucGxheVNsaWNlKGZhbHNlKTtcbiAgICAgIHRoaXMucmVidWlsZFdvcmRWaXN1YWxzKCk7XG4gICAgfVxuXG4gICAgdGhpcy5wcmV2UGFkTGVmdCA9IGxlZnQ7XG4gICAgdGhpcy5wcmV2UGFkUmlnaHQgPSByaWdodDtcbiAgICB0aGlzLnByZXZQYWRBID0gYnRuQTtcbiAgICB0aGlzLnByZXZQYWRCID0gYnRuQjtcbiAgICB0aGlzLnByZXZQYWRYID0gYnRuWDtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNQYXVzZWQpIHJldHVybjtcblxuICAgIC8vIDEuIEJhY2tncm91bmQgJiBGZXZlciBjcm93ZCBhbmltYXRpb25cbiAgICBjb25zdCBiZ1NwZWVkID0gdGhpcy5waGFzZSA9PT0gJ21hcmNoaW5nJyA/IDkyIDogdGhpcy5mZXZlckFjdGl2ZSA/IDQ1IDogMTQ7XG4gICAgdGhpcy5zY3JvbGxYICs9IGJnU3BlZWQgKiBkdDtcbiAgICBpZiAodGhpcy5iZ1RpbGUpIHRoaXMuYmdUaWxlLnRpbGVQb3NpdGlvblggPSB0aGlzLnNjcm9sbFg7XG5cbiAgICBpZiAodGhpcy5jcm93ZFRpbGUpIHtcbiAgICAgIHRoaXMuY3Jvd2RUaWxlLnRpbGVQb3NpdGlvblggPSB0aGlzLnNjcm9sbFggKiAxLjI1O1xuICAgICAgaWYgKHRoaXMuZmV2ZXJBY3RpdmUpIHtcbiAgICAgICAgdGhpcy5jcm93ZEJvdW5jZVBoYXNlICs9IGR0ICogOS41O1xuICAgICAgICB0aGlzLmNyb3dkVGlsZS5zZXRBbHBoYSgwLjcyKTtcbiAgICAgICAgY29uc3QgYmFzZUNyb3dkWSA9IHRoaXMuZ3JvdW5kWSArICh0aGlzLnNjYWxlLmhlaWdodCA8IDQ2MCA/IDE0IDogMjQpO1xuICAgICAgICB0aGlzLmNyb3dkVGlsZS55ID0gYmFzZUNyb3dkWSAtIE1hdGguYWJzKE1hdGguc2luKHRoaXMuY3Jvd2RCb3VuY2VQaGFzZSkpICogMTI7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNyb3dkVGlsZS5zZXRBbHBoYSgwLjI4KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBGZXZlciBzcG90bGlnaHRzXG4gICAgaWYgKHRoaXMuZmV2ZXJCZWFtcykge1xuICAgICAgaWYgKHRoaXMuZmV2ZXJBY3RpdmUpIHtcbiAgICAgICAgdGhpcy5mZXZlckJlYW1UaW1lICs9IGR0O1xuICAgICAgICB0aGlzLmZldmVyQmVhbXMuc2V0QWxwaGEoMC4yMik7XG4gICAgICAgIHRoaXMuZmV2ZXJCZWFtcy5jbGVhcigpO1xuICAgICAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICAgICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgICAgIGNvbnN0IGJ4ID0gdyAqICgwLjIgKyBpICogMC4zKTtcbiAgICAgICAgICBjb25zdCBzd2F5ID0gTWF0aC5zaW4odGhpcy5mZXZlckJlYW1UaW1lICogMi4yICsgaSAqIDEuNykgKiAxNDA7XG4gICAgICAgICAgdGhpcy5mZXZlckJlYW1zLmZpbGxTdHlsZShpICUgMiA9PT0gMCA/IDB4ZmZlNjZkIDogMHhmZjVhOGEsIDAuNTUpO1xuICAgICAgICAgIHRoaXMuZmV2ZXJCZWFtcy5maWxsVHJpYW5nbGUoYngsIGggKiAwLjUsIGJ4IC0gOTAgKyBzd2F5LCAwLCBieCArIDkwICsgc3dheSwgMCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZmV2ZXJCZWFtcy5zZXRBbHBoYSgwKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBDb25mZXR0aSBndXN0cyBkdXJpbmcgc2xpY2luZ1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnc2xpY2luZycpIHtcbiAgICAgIHRoaXMuZ3VzdFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuZ3VzdFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5zcGF3bkNvbmZldHRpR3VzdCgpO1xuICAgICAgICB0aGlzLmd1c3RUaW1lciA9IHRoaXMuZmV2ZXJBY3RpdmUgPyA0LjggOiA2Ljg7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY29uZmV0dGlQaWVjZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNvbmZldHRpUGllY2VzW2ldO1xuICAgICAgYy5zd2F5UGhhc2UgKz0gZHQgKiA1O1xuICAgICAgYy5zcHJpdGUueCArPSBjLnZ4ICogZHQ7XG4gICAgICBjLnNwcml0ZS55ICs9IChjLnZ5ICsgTWF0aC5zaW4oYy5zd2F5UGhhc2UpICogMjYpICogZHQ7XG4gICAgICBjLnNwcml0ZS5hbmdsZSArPSBjLnJvdFNwZWVkICogZHQ7XG4gICAgICBpZiAoYy5icnVzaGVkKSB7XG4gICAgICAgIGMuc3ByaXRlLmFscGhhID0gTWF0aC5tYXgoMCwgYy5zcHJpdGUuYWxwaGEgLSBkdCAqIDIuNCk7XG4gICAgICB9XG4gICAgICBpZiAoXG4gICAgICAgIGMuc3ByaXRlLnggPiB0aGlzLnNjYWxlLndpZHRoICsgNjAgfHxcbiAgICAgICAgYy5zcHJpdGUueCA8IC0xODAgfHxcbiAgICAgICAgYy5zcHJpdGUueSA8IC04MCB8fFxuICAgICAgICBjLnNwcml0ZS55ID4gdGhpcy5zY2FsZS5oZWlnaHQgKyA2MCB8fFxuICAgICAgICBjLnNwcml0ZS5hbHBoYSA8PSAwLjAyXG4gICAgICApIHtcbiAgICAgICAgYy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmNvbmZldHRpUGllY2VzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBNYXJjaGluZyBwbGF5YmFjayBwaGFzZVxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnbWFyY2hpbmcnKSB7XG4gICAgICB0aGlzLm1hcmNoRWxhcHNlZCArPSBkdDtcbiAgICAgIGNvbnN0IHQgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLm1hcmNoRWxhcHNlZCAvIE1hdGgubWF4KDAuMiwgdGhpcy5tYXJjaER1cmF0aW9uKSwgMCwgMSk7XG4gICAgICBjb25zdCBkbVggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5tYXJjaFN0YXJ0WCwgdGhpcy5tYXJjaEVuZFgsIHQpO1xuICAgICAgY29uc3QgZ2FwID0gTWF0aC5tYXgoNTQsIDc4ICogdGhpcy5jaGFyU2NhbGUpO1xuXG4gICAgICBpZiAodGhpcy5kcnVtTWFqb3IpIHRoaXMuZHJ1bU1ham9yLnggPSBkbVg7XG4gICAgICBpZiAodGhpcy5zbmFyZURydW1tZXIpIHRoaXMuc25hcmVEcnVtbWVyLnggPSBkbVggLSBnYXA7XG4gICAgICBpZiAodGhpcy5iYXNzRHJ1bW1lcikgdGhpcy5iYXNzRHJ1bW1lci54ID0gZG1YIC0gZ2FwICogMjtcblxuICAgICAgLy8gVHJpZ2dlciBiZWF0IGhpdCBhcyBEcnVtIE1ham9yIGNyb3NzZXMgZWFjaCBjaHVuayBjZW50ZXJcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgdGhpcy5tYXJjaENodW5rcy5sZW5ndGg7IGMrKykge1xuICAgICAgICBpZiAoYyA+IHRoaXMubWFyY2hIaXRJbmRleCAmJiBkbVggPj0gdGhpcy5tYXJjaENodW5rc1tjXS5jZW50ZXJYIC0gOCkge1xuICAgICAgICAgIC8vIElmIGluY29ycmVjdCBhbmQgd2UndmUgcGFzc2VkIHN0dW1ibGUgcG9pbnQsIGRvbid0IGNlbGVicmF0ZSBsYXRlciBjaHVua3NcbiAgICAgICAgICBpZiAoIXRoaXMubWFyY2hDb3JyZWN0ICYmIGRtWCA+PSB0aGlzLm1hcmNoRW5kWCAtIDEwKSBicmVhaztcbiAgICAgICAgICB0aGlzLm9uQ2h1bmtCZWF0SGl0KGMpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICh0ID49IDEpIHtcbiAgICAgICAgaWYgKHRoaXMubWFyY2hDb3JyZWN0KSB7XG4gICAgICAgICAgdGhpcy5yZXNvbHZlTWFyY2hTdWNjZXNzKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5yZXNvbHZlTWFyY2hTdHVtYmxlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdmZWVkYmFjaycpIHtcbiAgICAgIHRoaXMuZmVlZGJhY2tUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmZlZWRiYWNrVGltZXIgPD0gMCkge1xuICAgICAgICBpZiAodGhpcy53b3JkSW5kZXggKyAxID49IHRoaXMud29yZHMubGVuZ3RoKSB7XG4gICAgICAgICAgdGhpcy5maW5pc2hQYXJhZGUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmxvYWRXb3JkKHRoaXMud29yZEluZGV4ICsgMSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnBvbGxHYW1lcGFkKCk7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0U3BsaXRzUHJvZ3JhbW1hdGljKHNwbGl0czogbnVtYmVyW10pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3NsaWNpbmcnKSByZXR1cm47XG4gICAgdGhpcy5wbGFjZWRTcGxpdHMgPSBuZXcgU2V0KHNwbGl0cyk7XG4gICAgdGhpcy5yZWJ1aWxkV29yZFZpc3VhbHMoKTtcbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNHYW1lSGFuZGxlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICBjb25zdCBpdGVtID0gdGhpcy5jdXJyZW50V29yZEl0ZW0oKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogJ3BsYXlpbmcnLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICBtdWx0aXBsaWVyOiB0aGlzLmdldE11bHRpcGxpZXIoKSxcbiAgICAgIGZldmVyOiB0aGlzLmZldmVyLFxuICAgICAgZmV2ZXJBY3RpdmU6IHRoaXMuZmV2ZXJBY3RpdmUsXG4gICAgICB3b3JkSW5kZXg6IHRoaXMud29yZEluZGV4LFxuICAgICAgdG90YWxXb3JkczogdGhpcy53b3Jkcy5sZW5ndGgsXG4gICAgICBjb3JyZWN0Q291bnQ6IHRoaXMuY29ycmVjdENvdW50LFxuICAgICAgY3VycmVudFdvcmQ6IGl0ZW0/LndvcmQgPz8gJycsXG4gICAgICB0YXJnZXRTcGxpdHM6IGl0ZW0/LnNwbGl0cyA/PyBbXSxcbiAgICAgIHBsYWNlZFNwbGl0czogQXJyYXkuZnJvbSh0aGlzLnBsYWNlZFNwbGl0cykuc29ydCgoYSwgYikgPT4gYSAtIGIpLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmRydW1NYWpvcj8ueCA/PyAwKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmRydW1NYWpvcj8ueSA/PyAwKSxcbiAgICAgICAgYW5pbTogdGhpcy5kcnVtTWFqb3JBbmltLFxuICAgICAgfSxcbiAgICB9O1xuICAgIHdpbmRvdy5nYW1lLnBsYWNlU3BsaXRzID0gKHNwbGl0czogbnVtYmVyW10pID0+IHRoaXMuc2V0U3BsaXRzUHJvZ3JhbW1hdGljKHNwbGl0cyk7XG4gICAgd2luZG93LmdhbWUudHJpZ2dlck1hcmNoID0gKCkgPT4gdGhpcy50cmlnZ2VyTWFyY2goKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgU3lsbGFibGVQYXR0ZXJuLCBXb3JkSXRlbSB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFJhd1dvcmREZWYge1xuICBzeWxsYWJsZXM6IHN0cmluZ1tdO1xuICBzdHJlc3M6IG51bWJlcltdO1xuICBwYXR0ZXJuOiBTeWxsYWJsZVBhdHRlcm47XG4gIGhpbnQ6IHN0cmluZztcbiAgdGllcjogMSB8IDIgfCAzO1xufVxuXG5jb25zdCBSQVdfV09SRFM6IFJhd1dvcmREZWZbXSA9IFtcbiAgLy8gVGllciAxOiAyLXN5bGxhYmxlIHdvcmRzIChDbG9zZWQsIE9wZW4sIFZDZSlcbiAge1xuICAgIHN5bGxhYmxlczogWydyYWInLCAnYml0J10sXG4gICAgc3RyZXNzOiBbMSwgMF0sXG4gICAgcGF0dGVybjogJ0Nsb3NlZCcsXG4gICAgaGludDogJ1NwbGl0IGJldHdlZW4gdHdpbiBjb25zb25hbnRzOiByYWItYml0JyxcbiAgICB0aWVyOiAxLFxuICB9LFxuICB7XG4gICAgc3lsbGFibGVzOiBbJ3RpJywgJ2dlciddLFxuICAgIHN0cmVzczogWzEsIDBdLFxuICAgIHBhdHRlcm46ICdPcGVuJyxcbiAgICBoaW50OiAnT3BlbiBzeWxsYWJsZSBlbmRzIGluIGEgbG9uZyB2b3dlbDogdGktZ2VyJyxcbiAgICB0aWVyOiAxLFxuICB9LFxuICB7XG4gICAgc3lsbGFibGVzOiBbJ25hcCcsICdraW4nXSxcbiAgICBzdHJlc3M6IFsxLCAwXSxcbiAgICBwYXR0ZXJuOiAnQ2xvc2VkJyxcbiAgICBoaW50OiAnU3BsaXQgYmV0d2VlbiB0d28gbWlkZGxlIGNvbnNvbmFudHM6IG5hcC1raW4nLFxuICAgIHRpZXI6IDEsXG4gIH0sXG4gIHtcbiAgICBzeWxsYWJsZXM6IFsnY3VwJywgJ2Nha2UnXSxcbiAgICBzdHJlc3M6IFsxLCAwXSxcbiAgICBwYXR0ZXJuOiAnVkNlJyxcbiAgICBoaW50OiAnS2VlcCBtYWdpYy1lIHN5bGxhYmxlIHRvZ2V0aGVyOiBjdXAtY2FrZScsXG4gICAgdGllcjogMSxcbiAgfSxcbiAge1xuICAgIHN5bGxhYmxlczogWydybycsICdib3QnXSxcbiAgICBzdHJlc3M6IFsxLCAwXSxcbiAgICBwYXR0ZXJuOiAnT3BlbicsXG4gICAgaGludDogJ0xvbmcgTyBlbmRzIHRoZSBvcGVuIGZpcnN0IHN5bGxhYmxlOiByby1ib3QnLFxuICAgIHRpZXI6IDEsXG4gIH0sXG4gIHtcbiAgICBzeWxsYWJsZXM6IFsnYmFzJywgJ2tldCddLFxuICAgIHN0cmVzczogWzEsIDBdLFxuICAgIHBhdHRlcm46ICdDbG9zZWQnLFxuICAgIGhpbnQ6ICdUd28gY2xvc2VkIHN5bGxhYmxlcyBzcGxpdCBWQy9DVjogYmFzLWtldCcsXG4gICAgdGllcjogMSxcbiAgfSxcbiAge1xuICAgIHN5bGxhYmxlczogWydtdScsICdzaWMnXSxcbiAgICBzdHJlc3M6IFsxLCAwXSxcbiAgICBwYXR0ZXJuOiAnT3BlbicsXG4gICAgaGludDogJ0xvbmcgVSBlbmRzIHRoZSBvcGVuIGZpcnN0IHN5bGxhYmxlOiBtdS1zaWMnLFxuICAgIHRpZXI6IDEsXG4gIH0sXG4gIHtcbiAgICBzeWxsYWJsZXM6IFsncGEnLCAncGVyJ10sXG4gICAgc3RyZXNzOiBbMSwgMF0sXG4gICAgcGF0dGVybjogJ09wZW4nLFxuICAgIGhpbnQ6ICdMb25nIEEgZW5kcyB0aGUgb3BlbiBmaXJzdCBzeWxsYWJsZTogcGEtcGVyJyxcbiAgICB0aWVyOiAxLFxuICB9LFxuICB7XG4gICAgc3lsbGFibGVzOiBbJ3BpYycsICduaWMnXSxcbiAgICBzdHJlc3M6IFsxLCAwXSxcbiAgICBwYXR0ZXJuOiAnQ2xvc2VkJyxcbiAgICBoaW50OiAnU3BsaXQgYmV0d2VlbiBjb25zb25hbnRzIEMgYW5kIE46IHBpYy1uaWMnLFxuICAgIHRpZXI6IDEsXG4gIH0sXG4gIHtcbiAgICBzeWxsYWJsZXM6IFsnc3VuJywgJ3NoaW5lJ10sXG4gICAgc3RyZXNzOiBbMSwgMF0sXG4gICAgcGF0dGVybjogJ1ZDZScsXG4gICAgaGludDogJ0Nsb3NlZCArIG1hZ2ljLWUgVkNlIHN5bGxhYmxlOiBzdW4tc2hpbmUnLFxuICAgIHRpZXI6IDEsXG4gIH0sXG4gIHtcbiAgICBzeWxsYWJsZXM6IFsndGEnLCAnYmxlJ10sXG4gICAgc3RyZXNzOiBbMSwgMF0sXG4gICAgcGF0dGVybjogJ09wZW4nLFxuICAgIGhpbnQ6ICdPcGVuIGZpcnN0IHN5bGxhYmxlICsgY29uc29uYW50LWxlOiB0YS1ibGUnLFxuICAgIHRpZXI6IDEsXG4gIH0sXG4gIHtcbiAgICBzeWxsYWJsZXM6IFsnYXAnLCAncGxlJ10sXG4gICAgc3RyZXNzOiBbMSwgMF0sXG4gICAgcGF0dGVybjogJ0Nsb3NlZCcsXG4gICAgaGludDogJ1NwbGl0IGJldHdlZW4gdGhlIHR3aW4gUHM6IGFwLXBsZScsXG4gICAgdGllcjogMSxcbiAgfSxcbiAge1xuICAgIHN5bGxhYmxlczogWydtYXInLCAna2V0J10sXG4gICAgc3RyZXNzOiBbMSwgMF0sXG4gICAgcGF0dGVybjogJ0Nsb3NlZCcsXG4gICAgaGludDogJ1NwbGl0IGJldHdlZW4gUiBhbmQgSzogbWFyLWtldCcsXG4gICAgdGllcjogMSxcbiAgfSxcbiAge1xuICAgIHN5bGxhYmxlczogWyd3aW4nLCAnZG93J10sXG4gICAgc3RyZXNzOiBbMSwgMF0sXG4gICAgcGF0dGVybjogJ0Nsb3NlZCcsXG4gICAgaGludDogJ1NwbGl0IGJldHdlZW4gTiBhbmQgRDogd2luLWRvdycsXG4gICAgdGllcjogMSxcbiAgfSxcbiAge1xuICAgIHN5bGxhYmxlczogWydraXQnLCAndGVuJ10sXG4gICAgc3RyZXNzOiBbMSwgMF0sXG4gICAgcGF0dGVybjogJ0Nsb3NlZCcsXG4gICAgaGludDogJ1NwbGl0IGJldHdlZW4gdHdpbiBUczoga2l0LXRlbicsXG4gICAgdGllcjogMSxcbiAgfSxcbiAge1xuICAgIHN5bGxhYmxlczogWydmb3InLCAnZXN0J10sXG4gICAgc3RyZXNzOiBbMSwgMF0sXG4gICAgcGF0dGVybjogJ0Nsb3NlZCcsXG4gICAgaGludDogJ1NwbGl0IGFmdGVyIHRoZSBmaXJzdCB2b3dlbC1yIGNodW5rOiBmb3ItZXN0JyxcbiAgICB0aWVyOiAxLFxuICB9LFxuICB7XG4gICAgc3lsbGFibGVzOiBbJ2RvbCcsICdwaGluJ10sXG4gICAgc3RyZXNzOiBbMSwgMF0sXG4gICAgcGF0dGVybjogJ0Nsb3NlZCcsXG4gICAgaGludDogJ0tlZXAgUEggZGlncmFwaCB0b2dldGhlcjogZG9sLXBoaW4nLFxuICAgIHRpZXI6IDEsXG4gIH0sXG4gIHtcbiAgICBzeWxsYWJsZXM6IFsncmVwJywgJ3RpbGUnXSxcbiAgICBzdHJlc3M6IFsxLCAwXSxcbiAgICBwYXR0ZXJuOiAnVkNlJyxcbiAgICBoaW50OiAnQ2xvc2VkICsgbWFnaWMtZSBWQ2Ugc3lsbGFibGU6IHJlcC10aWxlJyxcbiAgICB0aWVyOiAxLFxuICB9LFxuICB7XG4gICAgc3lsbGFibGVzOiBbJ2NvbScsICdwdXRlJ10sXG4gICAgc3RyZXNzOiBbMCwgMV0sXG4gICAgcGF0dGVybjogJ1ZDZScsXG4gICAgaGludDogJ0Nsb3NlZCArIG1hZ2ljLWUgVkNlIHN5bGxhYmxlOiBjb20tcHV0ZScsXG4gICAgdGllcjogMSxcbiAgfSxcblxuICAvLyBUaWVyIDI6IDMtc3lsbGFibGUgd29yZHNcbiAge1xuICAgIHN5bGxhYmxlczogWydiYScsICduYScsICduYSddLFxuICAgIHN0cmVzczogWzAsIDEsIDBdLFxuICAgIHBhdHRlcm46ICdPcGVuJyxcbiAgICBoaW50OiAnVGhyZWUgb3BlbiB2b3dlbC1lbmRpbmcgYmVhdHM6IGJhLW5hLW5hJyxcbiAgICB0aWVyOiAyLFxuICB9LFxuICB7XG4gICAgc3lsbGFibGVzOiBbJ3ZvbCcsICdjYScsICdubyddLFxuICAgIHN0cmVzczogWzAsIDEsIDBdLFxuICAgIHBhdHRlcm46ICdNaXhlZCcsXG4gICAgaGludDogJ0Nsb3NlZCArIHR3byBvcGVuIHN5bGxhYmxlczogdm9sLWNhLW5vJyxcbiAgICB0aWVyOiAyLFxuICB9LFxuICB7XG4gICAgc3lsbGFibGVzOiBbJ3VtJywgJ2JyZWwnLCAnbGEnXSxcbiAgICBzdHJlc3M6IFswLCAxLCAwXSxcbiAgICBwYXR0ZXJuOiAnTWl4ZWQnLFxuICAgIGhpbnQ6ICdTcGxpdCBiZXR3ZWVuIE0vQiBhbmQgdHdpbiBMczogdW0tYnJlbC1sYScsXG4gICAgdGllcjogMixcbiAgfSxcbiAge1xuICAgIHN5bGxhYmxlczogWydwbycsICd0YScsICd0byddLFxuICAgIHN0cmVzczogWzAsIDEsIDBdLFxuICAgIHBhdHRlcm46ICdPcGVuJyxcbiAgICBoaW50OiAnVGhyZWUgb3BlbiBzeWxsYWJsZXM6IHBvLXRhLXRvJyxcbiAgICB0aWVyOiAyLFxuICB9LFxuICB7XG4gICAgc3lsbGFibGVzOiBbJ2ZhbicsICd0YXMnLCAndGljJ10sXG4gICAgc3RyZXNzOiBbMCwgMSwgMF0sXG4gICAgcGF0dGVybjogJ0Nsb3NlZCcsXG4gICAgaGludDogJ1RocmVlIGNyaXNwIGNsb3NlZCBiZWF0czogZmFuLXRhcy10aWMnLFxuICAgIHRpZXI6IDIsXG4gIH0sXG4gIHtcbiAgICBzeWxsYWJsZXM6IFsndG8nLCAnbWEnLCAndG8nXSxcbiAgICBzdHJlc3M6IFswLCAxLCAwXSxcbiAgICBwYXR0ZXJuOiAnT3BlbicsXG4gICAgaGludDogJ1RocmVlIG9wZW4gc3lsbGFibGVzOiB0by1tYS10bycsXG4gICAgdGllcjogMixcbiAgfSxcbiAge1xuICAgIHN5bGxhYmxlczogWydidXQnLCAndGVyJywgJ2ZseSddLFxuICAgIHN0cmVzczogWzEsIDAsIDBdLFxuICAgIHBhdHRlcm46ICdNaXhlZCcsXG4gICAgaGludDogJ1NwbGl0IHR3aW4gVHMgYW5kIGJlZm9yZSBmbHk6IGJ1dC10ZXItZmx5JyxcbiAgICB0aWVyOiAyLFxuICB9LFxuICB7XG4gICAgc3lsbGFibGVzOiBbJ2NlbCcsICdlJywgJ2JyYXRlJ10sXG4gICAgc3RyZXNzOiBbMSwgMCwgMF0sXG4gICAgcGF0dGVybjogJ1ZDZScsXG4gICAgaGludDogJ0VuZHMgd2l0aCBtYWdpYy1lIFZDZSBiZWF0OiBjZWwtZS1icmF0ZScsXG4gICAgdGllcjogMixcbiAgfSxcbiAge1xuICAgIHN5bGxhYmxlczogWydtdScsICdzaScsICdjYWwnXSxcbiAgICBzdHJlc3M6IFsxLCAwLCAwXSxcbiAgICBwYXR0ZXJuOiAnTWl4ZWQnLFxuICAgIGhpbnQ6ICdPcGVuICsgb3BlbiArIGNsb3NlZDogbXUtc2ktY2FsJyxcbiAgICB0aWVyOiAyLFxuICB9LFxuICB7XG4gICAgc3lsbGFibGVzOiBbJ3ZhbCcsICdlbicsICd0aW5lJ10sXG4gICAgc3RyZXNzOiBbMSwgMCwgMF0sXG4gICAgcGF0dGVybjogJ1ZDZScsXG4gICAgaGludDogJ0VuZHMgd2l0aCBtYWdpYy1lIFZDZSBiZWF0OiB2YWwtZW4tdGluZScsXG4gICAgdGllcjogMixcbiAgfSxcblxuICAvLyBUaWVyIDM6IDQtc3lsbGFibGUgZmluYWxlIHdvcmRzXG4gIHtcbiAgICBzeWxsYWJsZXM6IFsnYWwnLCAnbGknLCAnZ2EnLCAndG9yJ10sXG4gICAgc3RyZXNzOiBbMSwgMCwgMSwgMF0sXG4gICAgcGF0dGVybjogJ01peGVkJyxcbiAgICBoaW50OiAnRm91ciBwYXJhZGUgYmVhdHM6IGFsLWxpLWdhLXRvcicsXG4gICAgdGllcjogMyxcbiAgfSxcbiAge1xuICAgIHN5bGxhYmxlczogWyd3YScsICd0ZXInLCAnbWVsJywgJ29uJ10sXG4gICAgc3RyZXNzOiBbMSwgMCwgMSwgMF0sXG4gICAgcGF0dGVybjogJ01peGVkJyxcbiAgICBoaW50OiAnRm91ciBqdWljeSBiZWF0czogd2EtdGVyLW1lbC1vbicsXG4gICAgdGllcjogMyxcbiAgfSxcbiAge1xuICAgIHN5bGxhYmxlczogWydoZWwnLCAnaScsICdjb3AnLCAndGVyJ10sXG4gICAgc3RyZXNzOiBbMSwgMCwgMSwgMF0sXG4gICAgcGF0dGVybjogJ01peGVkJyxcbiAgICBoaW50OiAnRm91ciBzcGlubmluZyBiZWF0czogaGVsLWktY29wLXRlcicsXG4gICAgdGllcjogMyxcbiAgfSxcbiAge1xuICAgIHN5bGxhYmxlczogWydjYXQnLCAnZXInLCAncGlsJywgJ2xhciddLFxuICAgIHN0cmVzczogWzEsIDAsIDEsIDBdLFxuICAgIHBhdHRlcm46ICdNaXhlZCcsXG4gICAgaGludDogJ0ZvdXIgbWFyY2hpbmcgYmVhdHM6IGNhdC1lci1waWwtbGFyJyxcbiAgICB0aWVyOiAzLFxuICB9LFxuICB7XG4gICAgc3lsbGFibGVzOiBbJ2tpbicsICdkZXInLCAnZ2FyJywgJ3RlbiddLFxuICAgIHN0cmVzczogWzEsIDAsIDEsIDBdLFxuICAgIHBhdHRlcm46ICdDbG9zZWQnLFxuICAgIGhpbnQ6ICdGb3VyIGNsb3NlZCBiZWF0czoga2luLWRlci1nYXItdGVuJyxcbiAgICB0aWVyOiAzLFxuICB9LFxuXTtcblxuZnVuY3Rpb24gYnVpbGRXb3JkSXRlbShyYXc6IFJhd1dvcmREZWYpOiBXb3JkSXRlbSB7XG4gIGNvbnN0IHdvcmQgPSByYXcuc3lsbGFibGVzLmpvaW4oJycpO1xuICBjb25zdCBzcGxpdHM6IG51bWJlcltdID0gW107XG4gIGxldCBjdXJzb3IgPSAwO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHJhdy5zeWxsYWJsZXMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgY3Vyc29yICs9IHJhdy5zeWxsYWJsZXNbaV0ubGVuZ3RoO1xuICAgIHNwbGl0cy5wdXNoKGN1cnNvcik7XG4gIH1cbiAgcmV0dXJuIHtcbiAgICB3b3JkLFxuICAgIHN5bGxhYmxlczogcmF3LnN5bGxhYmxlcyxcbiAgICBzcGxpdHMsXG4gICAgc3RyZXNzOiByYXcuc3RyZXNzLFxuICAgIHBhdHRlcm46IHJhdy5wYXR0ZXJuLFxuICAgIGhpbnQ6IHJhdy5oaW50LFxuICAgIHRpZXI6IHJhdy50aWVyLFxuICB9O1xufVxuXG5leHBvcnQgY29uc3QgQUxMX1dPUkRTOiBXb3JkSXRlbVtdID0gUkFXX1dPUkRTLm1hcChidWlsZFdvcmRJdGVtKTtcblxuZnVuY3Rpb24gc2h1ZmZsZTxUPihhcnI6IFRbXSk6IFRbXSB7XG4gIGNvbnN0IGNvcHkgPSBbLi4uYXJyXTtcbiAgZm9yIChsZXQgaSA9IGNvcHkubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICBbY29weVtpXSwgY29weVtqXV0gPSBbY29weVtqXSwgY29weVtpXV07XG4gIH1cbiAgcmV0dXJuIGNvcHk7XG59XG5cbi8qKlxuICogR2VuZXJhdGVzIGEgMTAtd29yZCBwYXJhZGUgc2V0IHdpdGggc21vb3RoIGRpZmZpY3VsdHkgcHJvZ3Jlc3Npb246XG4gKiAtIFdvcmRzIDFcdTIwMTM0OiAyLXN5bGxhYmxlIHdvcmRzIChUaWVyIDEpXG4gKiAtIFdvcmRzIDVcdTIwMTM4OiAzLXN5bGxhYmxlIHdvcmRzIChUaWVyIDIpXG4gKiAtIFdvcmRzIDlcdTIwMTMxMDogNC1zeWxsYWJsZSBmaW5hbGUgd29yZHMgKFRpZXIgMylcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkUGFyYWRlU2V0KCk6IFdvcmRJdGVtW10ge1xuICBjb25zdCB0aWVyMSA9IHNodWZmbGUoQUxMX1dPUkRTLmZpbHRlcigodykgPT4gdy50aWVyID09PSAxKSkuc2xpY2UoMCwgNCk7XG4gIGNvbnN0IHRpZXIyID0gc2h1ZmZsZShBTExfV09SRFMuZmlsdGVyKCh3KSA9PiB3LnRpZXIgPT09IDIpKS5zbGljZSgwLCA0KTtcbiAgY29uc3QgdGllcjMgPSBzaHVmZmxlKEFMTF9XT1JEUy5maWx0ZXIoKHcpID0+IHcudGllciA9PT0gMykpLnNsaWNlKDAsIDIpO1xuICByZXR1cm4gWy4uLnRpZXIxLCAuLi50aWVyMiwgLi4udGllcjNdO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IHBsYXlDaGFyQW5pbSB9IGZyb20gJy4uL2FuaW1IZWxwZXInO1xuaW1wb3J0IHsgcGFyYWRlQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IFNhdmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU3VtbWFyeURhdGEge1xuICBzY29yZTogbnVtYmVyO1xuICBjb3JyZWN0Q291bnQ6IG51bWJlcjtcbiAgdG90YWxXb3JkczogbnVtYmVyO1xuICBiZXN0U3RyZWFrOiBudW1iZXI7XG4gIHNhdmVEYXRhOiBTYXZlRGF0YTtcbn1cblxuZXhwb3J0IGNsYXNzIFN1bW1hcnlTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmdUaWxlPzogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgY3Jvd2RUaWxlPzogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgY2FyZENvbnRhaW5lcj86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY2FyZEJnPzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRpdGxlVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNjb3JlVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YXRzVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJlc3RUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGxheUFnYWluQnRuPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBkcnVtTWFqb3I/OiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuXG4gIHByaXZhdGUgc3VtbWFyeTogU3VtbWFyeURhdGEgPSB7XG4gICAgc2NvcmU6IDAsXG4gICAgY29ycmVjdENvdW50OiAwLFxuICAgIHRvdGFsV29yZHM6IDEwLFxuICAgIGJlc3RTdHJlYWs6IDAsXG4gICAgc2F2ZURhdGE6IHsgYmVzdFNjb3JlOiAwLCBiZXN0U3RyZWFrOiAwLCBwYXJhZGVzQ29tcGxldGVkOiAwIH0sXG4gIH07XG4gIHByaXZhdGUgcmVzdGFydGluZyA9IGZhbHNlO1xuICBwcml2YXRlIHNjcm9sbFggPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdTdW1tYXJ5U2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE/OiBQYXJ0aWFsPFN1bW1hcnlEYXRhPik6IHZvaWQge1xuICAgIHRoaXMucmVzdGFydGluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2Nyb2xsWCA9IDA7XG4gICAgdGhpcy5zdW1tYXJ5ID0ge1xuICAgICAgc2NvcmU6IGRhdGE/LnNjb3JlID8/IDAsXG4gICAgICBjb3JyZWN0Q291bnQ6IGRhdGE/LmNvcnJlY3RDb3VudCA/PyAwLFxuICAgICAgdG90YWxXb3JkczogZGF0YT8udG90YWxXb3JkcyA/PyAxMCxcbiAgICAgIGJlc3RTdHJlYWs6IGRhdGE/LmJlc3RTdHJlYWsgPz8gMCxcbiAgICAgIHNhdmVEYXRhOiBkYXRhPy5zYXZlRGF0YSA/PyB7IGJlc3RTY29yZTogMCwgYmVzdFN0cmVhazogMCwgcGFyYWRlc0NvbXBsZXRlZDogMCB9LFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcblxuICAgIHBhcmFkZUF1ZGlvLnBsYXlGYW5mYXJlKCk7XG5cbiAgICB0aGlzLmJnVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgd2lkdGgsIGhlaWdodCwgJ3BhcmFkZV9zdHJlZXQnKS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy5jcm93ZFRpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgaGVpZ2h0LCB3aWR0aCwgaGVpZ2h0LCAnY3Jvd2RfbGF5ZXInKVxuICAgICAgLnNldE9yaWdpbigwLCAxKVxuICAgICAgLnNldEFscGhhKDAuNTUpO1xuXG4gICAgY29uc3QgZG1LZXkgPSB0aGlzLnRleHR1cmVzLmV4aXN0cygnZHJ1bV9tYWpvcl9jZWxlYnJhdGVfX2YwMDAnKVxuICAgICAgPyAnZHJ1bV9tYWpvcl9jZWxlYnJhdGVfX2YwMDAnXG4gICAgICA6ICdkcnVtX21ham9yX3N0YXRpYyc7XG4gICAgdGhpcy5kcnVtTWFqb3IgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgZG1LZXkpLnNldERlcHRoKDE1KTtcbiAgICBwbGF5Q2hhckFuaW0odGhpcywgdGhpcy5kcnVtTWFqb3IsICdkcnVtX21ham9yX21hcmNoJywgeyBzcGVlZFB4UGVyU2VjOiAxMDAgfSk7XG5cbiAgICB0aGlzLmNhcmRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMuY2FyZEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmNhcmRDb250YWluZXIuYWRkKHRoaXMuY2FyZEJnKTtcblxuICAgIGNvbnN0IGFjYyA9IE1hdGgucm91bmQoKHRoaXMuc3VtbWFyeS5jb3JyZWN0Q291bnQgLyBNYXRoLm1heCgxLCB0aGlzLnN1bW1hcnkudG90YWxXb3JkcykpICogMTAwKTtcbiAgICBjb25zdCBoZWFkbGluZSA9XG4gICAgICBhY2MgPj0gOTAgPyAnR1JBTkQgUEFSQURFIENIQU1QSU9OIScgOiBhY2MgPj0gNzAgPyAnQVdFU09NRSBEUlVNTElORSEnIDogJ1BBUkFERSBDT01QTEVURSEnO1xuXG4gICAgdGhpcy50aXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTg2LCBoZWFkbGluZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkOTVlJyxcbiAgICAgICAgc3Ryb2tlOiAnIzJiMTAzOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMjgsIGAke3RoaXMuc3VtbWFyeS5zY29yZS50b0xvY2FsZVN0cmluZygpfSBQVFNgLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzQ2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY5ZWEnLFxuICAgICAgICBzdHJva2U6ICcjYjgxZDM4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA3LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc3RhdHNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAyOCxcbiAgICAgICAgYEFjY3VyYWN5OiAke3RoaXMuc3VtbWFyeS5jb3JyZWN0Q291bnR9LyR7dGhpcy5zdW1tYXJ5LnRvdGFsV29yZHN9ICgke2FjY30lKSAgIFx1MjAyMiAgIEJlc3QgU3RyZWFrOiAke3RoaXMuc3VtbWFyeS5iZXN0U3RyZWFrfWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgICAgY29sb3I6ICcjN2VmOWEwJyxcbiAgICAgICAgICBzdHJva2U6ICcjMmIxMDM4JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmJlc3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICA2MixcbiAgICAgICAgYEFsbC1UaW1lIEJlc3Q6ICR7dGhpcy5zdW1tYXJ5LnNhdmVEYXRhLmJlc3RTY29yZS50b0xvY2FsZVN0cmluZygpfSBwdHNgLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZTQ4NCcsXG4gICAgICAgICAgc3Ryb2tlOiAnIzJiMTAzOCcsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmNhcmRDb250YWluZXIuYWRkKFt0aGlzLnRpdGxlVGV4dCwgdGhpcy5zY29yZVRleHQsIHRoaXMuc3RhdHNUZXh0LCB0aGlzLmJlc3RUZXh0XSk7XG5cbiAgICAvLyBQbGF5IEFnYWluIENUQVxuICAgIHRoaXMucGxheUFnYWluQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDI1KTtcbiAgICBjb25zdCBidyA9IDI0MDtcbiAgICBjb25zdCBiaCA9IDYwO1xuICAgIGNvbnN0IGJCZyA9IHRoaXMuYWRkXG4gICAgICAuZ3JhcGhpY3MoKVxuICAgICAgLmZpbGxTdHlsZSgweGQ5MjYzOCwgMSlcbiAgICAgIC5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxOClcbiAgICAgIC5saW5lU3R5bGUoNCwgMHhmZmQ5NWUsIDEpXG4gICAgICAuc3Ryb2tlUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxOCk7XG4gICAgY29uc3QgYlR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUExBWSBBR0FJTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjhweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjllYScsXG4gICAgICAgIHN0cm9rZTogJyMyYjEwMzgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMucGxheUFnYWluQnRuLmFkZChbYkJnLCBiVHh0XSk7XG4gICAgdGhpcy5wbGF5QWdhaW5CdG4uc2V0U2l6ZShidywgYmgpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLnBsYXlBZ2FpbkJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnBsYXlBZ2FpbigpKTtcblxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4gdGhpcy5wbGF5QWdhaW4oKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB0aGlzLnBsYXlBZ2FpbigpKTtcblxuICAgIHRoaXMubGF5b3V0KHdpZHRoLCBoZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnN5bmNHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlBZ2FpbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5yZXN0YXJ0aW5nKSByZXR1cm47XG4gICAgdGhpcy5yZXN0YXJ0aW5nID0gdHJ1ZTtcbiAgICBwYXJhZGVBdWRpby5wbGF5VWkoKTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdQYXJhZGVTY2VuZScsIHsgc2F2ZURhdGE6IHRoaXMuc3VtbWFyeS5zYXZlRGF0YSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDYwIHx8IHcgPCA2NDA7XG5cbiAgICBpZiAodGhpcy5iZ1RpbGUpIHtcbiAgICAgIHRoaXMuYmdUaWxlLnNldFNpemUodywgaCk7XG4gICAgICBjb25zdCBzID0gTWF0aC5tYXgoaCAvIDEwMjQsIDAuNDIpO1xuICAgICAgdGhpcy5iZ1RpbGUuc2V0VGlsZVNjYWxlKHMsIHMpO1xuICAgIH1cbiAgICBpZiAodGhpcy5jcm93ZFRpbGUpIHtcbiAgICAgIGNvbnN0IGNzID0gTWF0aC5tYXgoKGggKiAwLjYyKSAvIDEwMjQsIDAuMyk7XG4gICAgICB0aGlzLmNyb3dkVGlsZS5zZXRQb3NpdGlvbigwLCBoKTtcbiAgICAgIHRoaXMuY3Jvd2RUaWxlLnNldFNpemUodywgaCAqIDAuNTUpO1xuICAgICAgdGhpcy5jcm93ZFRpbGUuc2V0VGlsZVNjYWxlKGNzLCBjcyk7XG4gICAgfVxuXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbih3IC0gMzYsIGNvbXBhY3QgPyA1MDAgOiA1ODApO1xuICAgIGNvbnN0IGNhcmRIID0gY29tcGFjdCA/IDE5MCA6IDIzMDtcbiAgICBpZiAodGhpcy5jYXJkQ29udGFpbmVyKSB7XG4gICAgICB0aGlzLmNhcmRDb250YWluZXIuc2V0UG9zaXRpb24odyAvIDIsIGggKiAoY29tcGFjdCA/IDAuMzggOiAwLjQpKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuY2FyZEJnKSB7XG4gICAgICB0aGlzLmNhcmRCZy5jbGVhcigpO1xuICAgICAgdGhpcy5jYXJkQmcuZmlsbFN0eWxlKDB4MjgxMzQwLCAwLjkpO1xuICAgICAgdGhpcy5jYXJkQmcuZmlsbFJvdW5kZWRSZWN0KC1jYXJkVyAvIDIsIC1jYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMjQpO1xuICAgICAgdGhpcy5jYXJkQmcubGluZVN0eWxlKDQsIDB4ZmZkOTVlLCAxKTtcbiAgICAgIHRoaXMuY2FyZEJnLnN0cm9rZVJvdW5kZWRSZWN0KC1jYXJkVyAvIDIsIC1jYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMjQpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnRpdGxlVGV4dCAmJiB0aGlzLnNjb3JlVGV4dCAmJiB0aGlzLnN0YXRzVGV4dCAmJiB0aGlzLmJlc3RUZXh0KSB7XG4gICAgICB0aGlzLnRpdGxlVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzI2cHgnIDogJzM2cHgnKS5zZXRZKGNvbXBhY3QgPyAtNjQgOiAtNzgpO1xuICAgICAgdGhpcy5zY29yZVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICczNHB4JyA6ICc0NnB4Jykuc2V0WShjb21wYWN0ID8gLTE4IDogLTIyKTtcbiAgICAgIHRoaXMuc3RhdHNUZXh0XG4gICAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE0cHgnIDogJzE4cHgnKVxuICAgICAgICAuc2V0V29yZFdyYXBXaWR0aChjYXJkVyAtIDMyKVxuICAgICAgICAuc2V0WShjb21wYWN0ID8gMjYgOiAzMik7XG4gICAgICB0aGlzLmJlc3RUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcpLnNldFkoY29tcGFjdCA/IDU4IDogNzApO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBsYXlBZ2FpbkJ0bikge1xuICAgICAgdGhpcy5wbGF5QWdhaW5CdG4uc2V0UG9zaXRpb24odyAvIDIsIGggKiAoY29tcGFjdCA/IDAuOCA6IDAuNzYpKTtcbiAgICAgIHRoaXMucGxheUFnYWluQnRuLnNldFNjYWxlKGNvbXBhY3QgPyAwLjg4IDogMSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZHJ1bU1ham9yKSB7XG4gICAgICBjb25zdCBjaGFyU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChoIC8gNzQwLCAwLjU2LCAwLjk2KTtcbiAgICAgIHBsYXlDaGFyQW5pbSh0aGlzLCB0aGlzLmRydW1NYWpvciwgJ2RydW1fbWFqb3JfbWFyY2gnLCB7XG4gICAgICAgIHNwZWVkUHhQZXJTZWM6IDEwMCxcbiAgICAgICAgc2NhbGU6IGNoYXJTY2FsZSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5kcnVtTWFqb3Iuc2V0UG9zaXRpb24oTWF0aC5tYXgoODIsIHcgKiAwLjE0KSwgaCAtIDIyKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwO1xuICAgIHRoaXMuc2Nyb2xsWCArPSA0NiAqIGR0O1xuICAgIGlmICh0aGlzLmJnVGlsZSkgdGhpcy5iZ1RpbGUudGlsZVBvc2l0aW9uWCA9IHRoaXMuc2Nyb2xsWDtcbiAgICBpZiAodGhpcy5jcm93ZFRpbGUpIHRoaXMuY3Jvd2RUaWxlLnRpbGVQb3NpdGlvblggPSB0aGlzLnNjcm9sbFggKiAxLjI1O1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jR2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gICAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgICBzY3JlZW46ICdnYW1lb3ZlcicsXG4gICAgICBzY29yZTogdGhpcy5zdW1tYXJ5LnNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBzdHJlYWs6IDAsXG4gICAgICBiZXN0U3RyZWFrOiB0aGlzLnN1bW1hcnkuYmVzdFN0cmVhayxcbiAgICAgIG11bHRpcGxpZXI6IDEsXG4gICAgICBmZXZlcjogMCxcbiAgICAgIGZldmVyQWN0aXZlOiBmYWxzZSxcbiAgICAgIHdvcmRJbmRleDogdGhpcy5zdW1tYXJ5LnRvdGFsV29yZHMsXG4gICAgICB0b3RhbFdvcmRzOiB0aGlzLnN1bW1hcnkudG90YWxXb3JkcyxcbiAgICAgIGNvcnJlY3RDb3VudDogdGhpcy5zdW1tYXJ5LmNvcnJlY3RDb3VudCxcbiAgICAgIGN1cnJlbnRXb3JkOiAnJyxcbiAgICAgIHRhcmdldFNwbGl0czogW10sXG4gICAgICBwbGFjZWRTcGxpdHM6IFtdLFxuICAgICAgcGhhc2U6ICdpZGxlJyxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMuZHJ1bU1ham9yPy54ID8/IDApLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMuZHJ1bU1ham9yPy55ID8/IDApLFxuICAgICAgICBhbmltOiAnZHJ1bV9tYWpvcl9tYXJjaCcsXG4gICAgICB9LFxuICAgIH07XG4gICAgd2luZG93LmdhbWUuc3RhcnRQYXJhZGUgPSAoKSA9PiB0aGlzLnBsYXlBZ2FpbigpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixNQUFBQyxpQkFBbUI7OztBQ0FuQixzQkFBbUI7QUFHWixNQUFNLGFBQWE7QUFBQSxJQUN4QjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxFQUNGO0FBSUEsTUFBTSxnQkFBMEI7QUFBQSxJQUM5QixRQUFRLENBQUMsS0FBSyxJQUFJO0FBQUEsSUFDbEIsYUFBYSxDQUFDLEtBQUssR0FBRztBQUFBLElBQ3RCLFlBQVksQ0FBQyxHQUFHLEdBQUcsS0FBSyxHQUFHO0FBQUEsSUFDM0IsY0FBYztBQUFBLElBQ2QsZUFBZTtBQUFBLElBQ2YsaUJBQWlCO0FBQUEsRUFDbkI7QUFFTyxXQUFTLFlBQVksT0FBcUIsU0FBMkI7QUFDMUUsVUFBTSxPQUFPLE1BQU0sTUFBTSxLQUFLLElBQUksR0FBRyxPQUFPLFNBQVM7QUFVckQsUUFBSSxDQUFDLEtBQU0sUUFBTztBQUNsQixXQUFPO0FBQUEsTUFDTCxRQUFRLEtBQUssVUFBVSxjQUFjO0FBQUEsTUFDckMsYUFBYSxLQUFLLGVBQWUsY0FBYztBQUFBLE1BQy9DLFlBQVksS0FBSyxjQUFjLGNBQWM7QUFBQSxNQUM3QyxjQUFjLEtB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TUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsT0FBTyxNQUFNO0FBQUEsTUFDekIsUUFBUSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2IsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsTUFBTSxLQUFLO0FBQUEsTUFDdkIsUUFBUSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2IsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsT0FBTyxLQUFLO0FBQUEsTUFDeEIsUUFBUSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2IsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsTUFBTSxLQUFLO0FBQUEsTUFDdkIsUUFBUSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2IsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsTUFBTSxLQUFLO0FBQUEsTUFDdkIsUUFBUSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2IsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsT0FBTyxLQUFLO0FBQUEsTUFDeEIsUUFBUSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2IsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsT0FBTyxPQUFPO0FBQUEsTUFDMUIsUUFBUSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2IsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsTUFBTSxLQUFLO0FBQUEsTUFDdkIsUUFBUSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2IsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsTUFBTSxLQUFLO0FBQUEsTUFDdkIsUUFBUSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2IsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsT0FBTyxLQUFLO0FBQUEsTUFDeEIsUUFBUSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2IsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsT0FBTyxLQUFLO0FBQUEsTUFDeEIsUUFBUSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2IsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsT0FBTyxLQUFLO0FBQUEsTUFDeEIsUUFBUSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2IsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsT0FBTyxLQUFLO0FBQUEsTUFDeEIsUUFBUSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2IsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsT0FBTyxNQUFNO0FBQUEsTUFDekIsUUFBUSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2IsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsT0FBTyxNQUFNO0FBQUEsTUFDekIsUUFBUSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2IsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsT0FBTyxNQUFNO0FBQUEsTUFDekIsUUFBUSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2IsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQTtBQUFBLElBR0E7QUFBQSxNQUNFLFdBQVcsQ0FBQyxNQUFNLE1BQU0sSUFBSTtBQUFBLE1BQzVCLFFBQVEsQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUFBLE1BQ2hCLFNBQVM7QUFBQSxNQUNULE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsV0FBVyxDQUFDLE9BQU8sTUFBTSxJQUFJO0FBQUEsTUFDN0IsUUFBUSxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDaEIsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsTUFBTSxRQUFRLElBQUk7QUFBQSxNQUM5QixRQUFRLENBQUMsR0FBRyxHQUFHLENBQUM7QUFBQSxNQUNoQixTQUFTO0FBQUEsTUFDVCxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLFdBQVcsQ0FBQyxNQUFNLE1BQU0sSUFBSTtBQUFBLE1BQzVCLFFBQVEsQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUFBLE1BQ2hCLFNBQVM7QUFBQSxNQUNULE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsV0FBVyxDQUFDLE9BQU8sT0FBTyxLQUFLO0FBQUEsTUFDL0IsUUFBUSxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDaEIsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsTUFBTSxNQUFNLElBQUk7QUFBQSxNQUM1QixRQUFRLENBQUMsR0FBRyxHQUFHLENBQUM7QUFBQSxNQUNoQixTQUFTO0FBQUEsTUFDVCxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLFdBQVcsQ0FBQyxPQUFPLE9BQU8sS0FBSztBQUFBLE1BQy9CLFFBQVEsQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUFBLE1BQ2hCLFNBQVM7QUFBQSxNQUNULE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsV0FBVyxDQUFDLE9BQU8sS0FBSyxPQUFPO0FBQUEsTUFDL0IsUUFBUSxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDaEIsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsTUFBTSxNQUFNLEtBQUs7QUFBQSxNQUM3QixRQUFRLENBQUMsR0FBRyxHQUFHLENBQUM7QUFBQSxNQUNoQixTQUFTO0FBQUEsTUFDVCxNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLFdBQVcsQ0FBQyxPQUFPLE1BQU0sTUFBTTtBQUFBLE1BQy9CLFFBQVEsQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUFBLE1BQ2hCLFNBQVM7QUFBQSxNQUNULE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxJQUNSO0FBQUE7QUFBQSxJQUdBO0FBQUEsTUFDRSxXQUFXLENBQUMsTUFBTSxNQUFNLE1BQU0sS0FBSztBQUFBLE1BQ25DLFFBQVEsQ0FBQyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDbkIsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsTUFBTSxPQUFPLE9BQU8sSUFBSTtBQUFBLE1BQ3BDLFFBQVEsQ0FBQyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDbkIsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsT0FBTyxLQUFLLE9BQU8sS0FBSztBQUFBLE1BQ3BDLFFBQVEsQ0FBQyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDbkIsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsT0FBTyxNQUFNLE9BQU8sS0FBSztBQUFBLE1BQ3JDLFFBQVEsQ0FBQyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDbkIsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxXQUFXLENBQUMsT0FBTyxPQUFPLE9BQU8sS0FBSztBQUFBLE1BQ3RDLFFBQVEsQ0FBQyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDbkIsU0FBUztBQUFBLE1BQ1QsTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxFQUNGO0FBRUEsV0FBUyxjQUFjLEtBQTJCO0FBQ2hELFVBQU0sT0FBTyxJQUFJLFVBQVUsS0FBSyxFQUFFO0FBQ2xDLFVBQU0sU0FBbUIsQ0FBQztBQUMxQixRQUFJLFNBQVM7QUFDYixhQUFTLElBQUksR0FBRyxJQUFJLElBQUksVUFBVSxTQUFTLEdBQUcsS0FBSztBQUNqRCxnQkFBVSxJQUFJLFVBQVUsQ0FBQyxFQUFFO0FBQzNCLGFBQU8sS0FBSyxNQUFNO0FBQUEsSUFDcEI7QUFDQSxXQUFPO0FBQUEsTUFDTDtBQUFBLE1BQ0EsV0FBVyxJQUFJO0FBQUEsTUFDZjtBQUFBLE1BQ0EsUUFBUSxJQUFJO0FBQUEsTUFDWixTQUFTLElBQUk7QUFBQSxNQUNiLE1BQU0sSUFBSTtBQUFBLE1BQ1YsTUFBTSxJQUFJO0FBQUEsSUFDWjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLFlBQXdCLFVBQVUsSUFBSSxhQUFhO0FBRWhFLFdBQVMsUUFBVyxLQUFlO0FBQ2pDLFVBQU0sT0FBTyxDQUFDLEdBQUcsR0FBRztBQUNwQixhQUFTLElBQUksS0FBSyxTQUFTLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDeEMsWUFBTSxJQUFJLEtBQUssTUFBTSxLQUFLLE9BQU8sS0FBSyxJQUFJLEVBQUU7QUFDNUMsT0FBQyxLQUFLLENBQUMsR0FBRyxLQUFLLENBQUMsQ0FBQyxJQUFJLENBQUMsS0FBSyxDQUFDLEdBQUcsS0FBSyxDQUFDLENBQUM7QUFBQSxJQUN4QztBQUNBLFdBQU87QUFBQSxFQUNUO0FBUU8sV0FBUyxpQkFBNkI7QUFDM0MsVUFBTSxRQUFRLFFBQVEsVUFBVSxPQUFPLENBQUMsTUFBTSxFQUFFLFNBQVMsQ0FBQyxDQUFDLEVBQUUsTUFBTSxHQUFHLENBQUM7QUFDdkUsVUFBTSxRQUFRLFFBQVEsVUFBVSxPQUFPLENBQUMsTUFBTSxFQUFFLFNBQVMsQ0FBQyxDQUFDLEVBQUUsTUFBTSxHQUFHLENBQUM7QUFDdkUsVUFBTSxRQUFRLFFBQVEsVUFBVSxPQUFPLENBQUMsTUFBTSxFQUFFLFNBQVMsQ0FBQyxDQUFDLEVBQUUsTUFBTSxHQUFHLENBQUM7QUFDdkUsV0FBTyxDQUFDLEdBQUcsT0FBTyxHQUFHLE9BQU8sR0FBRyxLQUFLO0FBQUEsRUFDdEM7OztBRGhSQSxNQUFNLGVBQWUsQ0FBQyxVQUFVLFNBQVUsVUFBVSxPQUFRO0FBQzVELE1BQU0sa0JBQWtCLENBQUMsVUFBVSxVQUFVLFFBQVUsU0FBVSxVQUFVLFFBQVE7QUFFNUUsTUFBTSxjQUFOLGNBQTBCLGVBQUFDLFFBQU8sTUFBTTtBQUFBO0FBQUEsSUFFcEM7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsZ0JBQWdCO0FBQUE7QUFBQSxJQUdoQjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQSxjQUF5QyxDQUFDO0FBQUEsSUFDMUMsWUFBdUMsQ0FBQztBQUFBLElBQ3hDLGlCQUF3RCxvQkFBSSxJQUFJO0FBQUEsSUFDaEU7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0EsZUFBOEI7QUFBQSxJQUM5QjtBQUFBLElBQ0EsZ0JBQStCO0FBQUEsSUFDL0IscUJBQXFCO0FBQUEsSUFDckIsbUJBQW1CO0FBQUE7QUFBQSxJQUduQixpQkFBa0MsQ0FBQztBQUFBLElBQ25DLFlBQVk7QUFBQSxJQUNaLHdCQUF3QjtBQUFBO0FBQUEsSUFHeEIsUUFBb0IsQ0FBQztBQUFBLElBQ3JCLFlBQVk7QUFBQSxJQUNaLGVBQTRCLG9CQUFJLElBQUk7QUFBQSxJQUNwQyxRQUE2QztBQUFBLElBQzdDLFFBQVE7QUFBQSxJQUNSLFNBQVM7QUFBQSxJQUNULGFBQWE7QUFBQSxJQUNiLGVBQWU7QUFBQSxJQUNmLFFBQVE7QUFBQSxJQUNSLGNBQWM7QUFBQSxJQUNkLGlCQUFpQjtBQUFBLElBQ2pCLFdBQXFCLEVBQUUsV0FBVyxHQUFHLFlBQVksR0FBRyxrQkFBa0IsRUFBRTtBQUFBO0FBQUEsSUFHeEUsU0FBUztBQUFBLElBQ1QsVUFBVTtBQUFBLElBQ1YsWUFBWTtBQUFBLElBQ1osUUFBUTtBQUFBLElBQ1IsUUFBUTtBQUFBLElBQ1IsZ0JBQTBCLENBQUM7QUFBQSxJQUMzQixTQUFtQixDQUFDO0FBQUEsSUFDcEIsYUFBYTtBQUFBLElBQ2IsY0FBYztBQUFBO0FBQUEsSUFHZCxVQUFVO0FBQUEsSUFDVixnQkFBZ0I7QUFBQSxJQUNoQixtQkFBbUI7QUFBQSxJQUNuQixlQUFlO0FBQUEsSUFDZixjQUEyQixDQUFDO0FBQUEsSUFDNUIsZUFBZTtBQUFBLElBQ2Ysa0JBQWtCO0FBQUEsSUFDbEIsZ0JBQWdCO0FBQUEsSUFDaEIsY0FBYztBQUFBLElBQ2QsWUFBWTtBQUFBLElBQ1osZ0JBQWdCO0FBQUEsSUFDaEIsZ0JBQWdCO0FBQUEsSUFDaEIsZ0JBQWdCO0FBQUEsSUFDaEIsbUJBQW1CO0FBQUEsSUFDbkIsV0FBVztBQUFBO0FBQUEsSUFHWCxjQUFjO0FBQUEsSUFDZCxlQUFlO0FBQUEsSUFDZixXQUFXO0FBQUEsSUFDWCxXQUFXO0FBQUEsSUFDWCxXQUFXO0FBQUEsSUFFbkIsY0FBYztBQUNaLFlBQU0sYUFBYTtBQUFBLElBQ3JCO0FBQUEsSUFFTyxLQUFLLE1BQXNDO0FBQ2hELFdBQUssV0FBVyxNQUFNLFlBQVk7QUFBQSxRQUNoQyxXQUFXO0FBQUEsUUFDWCxZQUFZO0FBQUEsUUFDWixrQkFBa0I7QUFBQSxNQUNwQjtBQUNBLFdBQUssUUFBUSxlQUFlO0FBQzVCLFdBQUssWUFBWTtBQUNqQixXQUFLLGVBQWUsb0JBQUksSUFBSTtBQUM1QixXQUFLLFFBQVE7QUFDYixXQUFLLFFBQVE7QUFDYixXQUFLLFNBQVM7QUFDZCxXQUFLLGFBQWE7QUFDbEIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssUUFBUTtBQUNiLFdBQUssY0FBYztBQUNuQixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGVBQWU7QUFDcEIsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxpQkFBaUIsQ0FBQztBQUN2QixXQUFLLFlBQVk7QUFDakIsV0FBSyx3QkFBd0I7QUFDN0IsV0FBSyxVQUFVO0FBQ2YsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssV0FBVztBQUNoQixXQUFLLGNBQWMsQ0FBQztBQUNwQixXQUFLLFlBQVksQ0FBQztBQUNsQixXQUFLLGlCQUFpQixvQkFBSSxJQUFJO0FBQUEsSUFDaEM7QUFBQSxJQUVPLFNBQWU7QUFDcEIsWUFBTSxFQUFFLE9BQU8sT0FBTyxJQUFJLEtBQUs7QUFFL0Isa0JBQVksa0JBQWtCO0FBRzlCLFdBQUssU0FBUyxLQUFLLElBQUksV0FBVyxHQUFHLEdBQUcsT0FBTyxRQUFRLGVBQWUsRUFBRSxVQUFVLEdBQUcsQ0FBQyxFQUFFLFNBQVMsQ0FBQztBQUNsRyxXQUFLLGFBQWEsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUMsRUFBRSxTQUFTLENBQUM7QUFDNUQsV0FBSyxZQUFZLEtBQUssSUFDbkIsV0FBVyxHQUFHLFFBQVEsT0FBTyxRQUFRLGFBQWEsRUFDbEQsVUFBVSxHQUFHLENBQUMsRUFDZCxTQUFTLENBQUMsRUFDVixTQUFTLElBQUk7QUFHaEIsV0FBSyxnQkFBZ0IsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFHbkQsWUFBTSxRQUFRLEtBQUssU0FBUyxPQUFPLHVCQUF1QixJQUN0RCwwQkFDQTtBQUNKLFlBQU0sUUFBUSxLQUFLLFNBQVMsT0FBTywwQkFBMEIsSUFDekQsNkJBQ0E7QUFDSixZQUFNLFFBQVEsS0FBSyxTQUFTLE9BQU8seUJBQXlCLElBQ3hELDRCQUNBO0FBRUosV0FBSyxjQUFjLEtBQUssSUFBSSxPQUFPLEdBQUcsR0FBRyxLQUFLLEVBQUUsU0FBUyxFQUFFO0FBQzNELFdBQUssZUFBZSxLQUFLLElBQUksT0FBTyxHQUFHLEdBQUcsS0FBSyxFQUFFLFNBQVMsRUFBRTtBQUM1RCxXQUFLLFlBQVksS0FBSyxJQUFJLE9BQU8sR0FBRyxHQUFHLEtBQUssRUFBRSxTQUFTLEVBQUU7QUFHekQsV0FBSyxpQkFBaUIsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDLEVBQUUsU0FBUyxFQUFFO0FBQzFELFdBQUssZ0JBQWdCLEtBQUssSUFBSSxTQUFTO0FBQ3ZDLFdBQUssZ0JBQWdCLEtBQUssSUFBSSxTQUFTO0FBQ3ZDLFdBQUssZ0JBQWdCLEtBQUssSUFBSSxTQUFTO0FBQ3ZDLFdBQUssaUJBQWlCLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBQ3JELFdBQUssZUFBZSxJQUFJLENBQUMsS0FBSyxlQUFlLEtBQUssZUFBZSxLQUFLLGFBQWEsQ0FBQztBQUdwRixXQUFLLGFBQWEsS0FBSyxJQUNwQixNQUFNLEdBQUcsR0FBRyxlQUFlLEVBQzNCLFNBQVMsRUFBRSxFQUNYLFdBQVcsS0FBSyxFQUNoQixTQUFTLElBQUk7QUFHaEIsV0FBSyxXQUFXLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBQy9DLFdBQUssYUFBYSxLQUFLLElBQ3BCLEtBQUssR0FBRyxHQUFHLElBQUk7QUFBQSxRQUNkLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixTQUFTLEVBQUU7QUFDZCxXQUFLLFdBQVcsS0FBSyxJQUNsQixLQUFLLEdBQUcsR0FBRyxJQUFJO0FBQUEsUUFDZCxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBR2QsV0FBSyxjQUFjLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBQ2xELFdBQUssWUFBWSxLQUFLLElBQ25CLEtBQUssR0FBRyxHQUFHLFlBQVk7QUFBQSxRQUN0QixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHLEdBQUcsRUFDaEIsU0FBUyxFQUFFO0FBRWQsV0FBSyxnQkFBZ0IsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLEVBQUU7QUFDcEQsV0FBSyxhQUFhLEtBQUssSUFDcEIsS0FBSyxHQUFHLEdBQUcsTUFBTTtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixTQUFTLEVBQUU7QUFFZCxXQUFLLGVBQWUsS0FBSyxJQUN0QixLQUFLLEdBQUcsR0FBRyxlQUFlO0FBQUEsUUFDekIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFFBQ1IsaUJBQWlCO0FBQUEsTUFDbkIsQ0FBQyxFQUNBLFVBQVUsR0FBRyxHQUFHLEVBQ2hCLFNBQVMsRUFBRTtBQUVkLFdBQUssYUFBYSxLQUFLLElBQ3BCLEtBQUssR0FBRyxHQUFHLGVBQWU7QUFBQSxRQUN6QixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBRWQsV0FBSyxhQUFhLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBQ2pELFdBQUssZUFBZSxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUduRCxXQUFLLFVBQVUsS0FBSyxrQkFBa0IsUUFBUSxTQUFVLE1BQU07QUFDNUQsb0JBQVksa0JBQWtCO0FBQzlCLG9CQUFZLE9BQU87QUFDbkIsY0FBTSxPQUFPLEtBQUssZ0JBQWdCO0FBQ2xDLFlBQUksS0FBTSxhQUFZLFVBQVUsS0FBSyxNQUFNLElBQUk7QUFBQSxNQUNqRCxDQUFDO0FBQ0QsV0FBSyxRQUFRLFNBQVMsRUFBRTtBQUV4QixXQUFLLFVBQVUsS0FBSztBQUFBLFFBQ2xCLFlBQVksUUFBUSxJQUFJLFNBQVM7QUFBQSxRQUNqQztBQUFBLFFBQ0EsTUFBTTtBQUNKLHNCQUFZLGtCQUFrQjtBQUM5QixnQkFBTSxRQUFRLFlBQVksV0FBVztBQUNyQyxlQUFLLFVBQVUsUUFBUSxRQUFRLFNBQVMsS0FBSztBQUM3QyxjQUFJLENBQUMsTUFBTyxhQUFZLE9BQU87QUFBQSxRQUNqQztBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsZUFBSyxXQUFXO0FBQUEsUUFDbEI7QUFBQSxNQUNGO0FBQ0EsV0FBSyxRQUFRLFNBQVMsRUFBRTtBQUd4QixXQUFLLFdBQVcsS0FBSyxnQkFBZ0IsU0FBUyxLQUFLLElBQUksU0FBVSxVQUFVLE1BQU07QUFDL0UsWUFBSSxLQUFLLFVBQVUsVUFBVztBQUM5QixZQUFJLEtBQUssYUFBYSxPQUFPLEdBQUc7QUFDOUIsZUFBSyxhQUFhLE1BQU07QUFDeEIsc0JBQVksVUFBVSxLQUFLO0FBQzNCLGVBQUssbUJBQW1CO0FBQ3hCLGVBQUssZUFBZTtBQUFBLFFBQ3RCO0FBQUEsTUFDRixDQUFDO0FBQ0QsV0FBSyxTQUFTLFNBQVMsRUFBRTtBQUV6QixXQUFLLFdBQVcsS0FBSyxnQkFBZ0IsVUFBVSxLQUFLLElBQUksVUFBVSxVQUFVLE1BQU07QUFDaEYsYUFBSyxhQUFhO0FBQUEsTUFDcEIsQ0FBQztBQUNELFdBQUssU0FBUyxTQUFTLEVBQUU7QUFFekIsWUFBTSxXQUNKLE9BQU8sV0FBVyxlQUNsQixPQUFPLGFBQWEsbUJBQW1CLEVBQUU7QUFDM0MsWUFBTSxVQUFVLFdBQ1osZ0ZBQ0E7QUFDSixXQUFLLGtCQUFrQixLQUFLLElBQ3pCLEtBQUssR0FBRyxHQUFHLFNBQVM7QUFBQSxRQUNuQixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBR2QsV0FBSyxNQUFNLEdBQUcsZUFBZSxDQUFDLFlBQWtDO0FBQzlELG9CQUFZLGtCQUFrQjtBQUM5QixhQUFLLG1CQUFtQjtBQUN4QixhQUFLLGdCQUFnQixRQUFRLEdBQUcsUUFBUSxDQUFDO0FBQUEsTUFDM0MsQ0FBQztBQUVELFdBQUssTUFBTSxHQUFHLGVBQWUsQ0FBQyxZQUFrQztBQUM5RCxZQUFJLEtBQUssaUJBQWlCLE1BQU07QUFDOUIsZUFBSyxrQkFBa0IsUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUFBLFFBQzdDLFdBQVcsS0FBSyxvQkFBb0IsUUFBUSxRQUFRO0FBQ2xELGVBQUssZ0JBQWdCLFFBQVEsR0FBRyxRQUFRLENBQUM7QUFBQSxRQUMzQztBQUFBLE1BQ0YsQ0FBQztBQUVELFdBQUssTUFBTSxHQUFHLGFBQWEsQ0FBQyxZQUFrQztBQUM1RCxhQUFLLG1CQUFtQjtBQUN4QixZQUFJLEtBQUssaUJBQWlCLE1BQU07QUFDOUIsZUFBSyxrQkFBa0IsUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUFBLFFBQzdDO0FBQUEsTUFDRixDQUFDO0FBR0QsV0FBSyxNQUFNLFVBQVUsR0FBRyxnQkFBZ0IsTUFBTSxLQUFLLFdBQVcsRUFBRSxDQUFDO0FBQ2pFLFdBQUssTUFBTSxVQUFVLEdBQUcsYUFBYSxNQUFNLEtBQUssV0FBVyxFQUFFLENBQUM7QUFDOUQsV0FBSyxNQUFNLFVBQVUsR0FBRyxpQkFBaUIsTUFBTSxLQUFLLFdBQVcsQ0FBQyxDQUFDO0FBQ2pFLFdBQUssTUFBTSxVQUFVLEdBQUcsYUFBYSxNQUFNLEtBQUssV0FBVyxDQUFDLENBQUM7QUFDN0QsV0FBSyxNQUFNLFVBQVUsR0FBRyxjQUFjLE1BQU0sS0FBSyxXQUFXLEtBQUssa0JBQWtCLENBQUM7QUFDcEYsV0FBSyxNQUFNLFVBQVUsR0FBRyxnQkFBZ0IsTUFBTSxLQUFLLFdBQVcsS0FBSyxrQkFBa0IsQ0FBQztBQUN0RixXQUFLLE1BQU0sVUFBVSxHQUFHLGFBQWEsTUFBTSxLQUFLLFdBQVcsS0FBSyxrQkFBa0IsQ0FBQztBQUNuRixXQUFLLE1BQU0sVUFBVSxHQUFHLGFBQWEsTUFBTSxLQUFLLFdBQVcsS0FBSyxrQkFBa0IsQ0FBQztBQUNuRixXQUFLLE1BQU0sVUFBVSxHQUFHLGlCQUFpQixNQUFNLEtBQUssYUFBYSxDQUFDO0FBQ2xFLFdBQUssTUFBTSxVQUFVLEdBQUcsaUJBQWlCLE1BQU0sS0FBSyxhQUFhLENBQUM7QUFDbEUsV0FBSyxNQUFNLFVBQVUsR0FBRyxhQUFhLE1BQU07QUFDekMsWUFBSSxLQUFLLFVBQVUsV0FBVztBQUM1QixlQUFLLGFBQWEsTUFBTTtBQUN4QixzQkFBWSxVQUFVLEtBQUs7QUFDM0IsZUFBSyxtQkFBbUI7QUFBQSxRQUMxQjtBQUFBLE1BQ0YsQ0FBQztBQUNELFdBQUssTUFBTSxVQUFVLEdBQUcsYUFBYSxNQUFNO0FBQ3pDLGNBQU0sT0FBTyxLQUFLLGdCQUFnQjtBQUNsQyxZQUFJLEtBQU0sYUFBWSxVQUFVLEtBQUssTUFBTSxJQUFJO0FBQUEsTUFDakQsQ0FBQztBQUNELFdBQUssTUFBTSxVQUFVLEdBQUcsYUFBYSxNQUFNO0FBQ3pDLGNBQU0sUUFBUSxZQUFZLFdBQVc7QUFDckMsYUFBSyxVQUFVLFFBQVEsUUFBUSxTQUFTLEtBQUs7QUFBQSxNQUMvQyxDQUFDO0FBR0QsV0FBSyxPQUFPLE9BQU8sTUFBTTtBQUN6QixXQUFLLFNBQVMsQ0FBQztBQUVmLFdBQUssTUFBTSxHQUFHLFVBQVUsS0FBSyxjQUFjLElBQUk7QUFDL0MsV0FBSyxPQUFPLEtBQUssWUFBWSxNQUFNO0FBQ2pDLGFBQUssTUFBTSxJQUFJLFVBQVUsS0FBSyxjQUFjLElBQUk7QUFDaEQsYUFBSyxjQUFjO0FBQ25CLG9CQUFZLGFBQWEsS0FBSztBQUFBLE1BQ2hDLENBQUM7QUFFRCxXQUFLLGVBQWU7QUFBQSxJQUN0QjtBQUFBLElBRVEsa0JBQXdDO0FBQzlDLGFBQU8sS0FBSyxNQUFNLEtBQUssU0FBUztBQUFBLElBQ2xDO0FBQUEsSUFFUSxnQkFBd0I7QUFDOUIsVUFBSSxLQUFLLFVBQVUsRUFBRyxRQUFPO0FBQzdCLFVBQUksS0FBSyxVQUFVLEVBQUcsUUFBTztBQUM3QixVQUFJLEtBQUssVUFBVSxFQUFHLFFBQU87QUFDN0IsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLGtCQUNOLE9BQ0EsV0FDQSxTQUNBLFFBQzhCO0FBQzlCLFlBQU0sSUFBSSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFDakMsWUFBTSxJQUFJO0FBQ1YsWUFBTSxJQUFJO0FBQ1YsWUFBTSxLQUFLLEtBQUssSUFDYixTQUFTLEVBQ1QsVUFBVSxXQUFXLElBQUksRUFDekIsZ0JBQWdCLENBQUMsSUFBSSxHQUFHLENBQUMsSUFBSSxHQUFHLEdBQUcsR0FBRyxFQUFFLEVBQ3hDLFVBQVUsS0FBSyxVQUFVLENBQUMsRUFDMUIsa0JBQWtCLENBQUMsSUFBSSxHQUFHLENBQUMsSUFBSSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQzdDLFlBQU0sTUFBTSxLQUFLLElBQ2QsS0FBSyxHQUFHLEdBQUcsT0FBTztBQUFBLFFBQ2pCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFDaEIsVUFBSSxPQUFRLFFBQU8sR0FBRztBQUN0QixRQUFFLElBQUksQ0FBQyxJQUFJLEdBQUcsQ0FBQztBQUNmLFFBQUUsUUFBUSxHQUFHLENBQUMsRUFBRSxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDdEQsUUFBRSxHQUFHLGVBQWUsQ0FBQyxJQUEwQixJQUFZLElBQVksT0FBcUM7QUFDMUcsV0FBRyxnQkFBZ0I7QUFDbkIsZ0JBQVE7QUFBQSxNQUNWLENBQUM7QUFDRCxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRVEsZ0JBQ04sT0FDQSxHQUNBLEdBQ0EsV0FDQSxhQUNBLFNBQzhCO0FBQzlCLFlBQU0sSUFBSSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFDakMsWUFBTSxLQUFLLEtBQUssSUFBSSxTQUFTO0FBQzdCLFlBQU0sT0FBTyxDQUFDLFlBQXFCO0FBQ2pDLFdBQUcsTUFBTTtBQUNULGNBQU0sT0FBTyxVQUFVLElBQUk7QUFDM0IsV0FBRyxVQUFVLFNBQVUsR0FBRztBQUMxQixXQUFHLGdCQUFnQixDQUFDLElBQUksR0FBRyxDQUFDLElBQUksSUFBSSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQy9DLFdBQUcsVUFBVSxXQUFXLENBQUM7QUFDekIsV0FBRyxnQkFBZ0IsQ0FBQyxJQUFJLEdBQUcsQ0FBQyxJQUFJLElBQUksTUFBTSxHQUFHLEdBQUcsRUFBRTtBQUNsRCxXQUFHLFVBQVUsVUFBVSxJQUFJO0FBQzNCLFdBQUcsZ0JBQWdCLENBQUMsSUFBSSxJQUFJLEdBQUcsQ0FBQyxJQUFJLElBQUksSUFBSSxNQUFNLElBQUksSUFBSSxJQUFJLEtBQUssRUFBRTtBQUNyRSxXQUFHLFVBQVUsS0FBSyxhQUFhLENBQUM7QUFDaEMsV0FBRyxrQkFBa0IsQ0FBQyxJQUFJLEdBQUcsQ0FBQyxJQUFJLElBQUksTUFBTSxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQ3REO0FBQ0EsV0FBSyxLQUFLO0FBRVYsWUFBTSxNQUFNLEtBQUssSUFDZCxLQUFLLEdBQUcsR0FBRyxPQUFPO0FBQUEsUUFDakIsWUFBWTtBQUFBLFFBQ1osVUFBVSxVQUFVLFdBQVcsU0FBUztBQUFBLFFBQ3hDLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsUUFBRSxJQUFJLENBQUMsSUFBSSxHQUFHLENBQUM7QUFDZixRQUFFLFFBQVEsR0FBRyxDQUFDLEVBQUUsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQ3RELFFBQUUsR0FBRyxlQUFlLENBQUMsSUFBMEIsSUFBWSxJQUFZLE9BQXFDO0FBQzFHLFdBQUcsZ0JBQWdCO0FBQ25CLGFBQUssSUFBSTtBQUNULFlBQUksSUFBSTtBQUNSLGdCQUFRO0FBQUEsTUFDVixDQUFDO0FBQ0QsUUFBRSxHQUFHLGFBQWEsTUFBTTtBQUN0QixhQUFLLEtBQUs7QUFDVixZQUFJLElBQUk7QUFBQSxNQUNWLENBQUM7QUFDRCxRQUFFLEdBQUcsY0FBYyxNQUFNO0FBQ3ZCLGFBQUssS0FBSztBQUNWLFlBQUksSUFBSTtBQUFBLE1BQ1YsQ0FBQztBQUNELGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFUSxTQUFTLE9BQXFCO0FBQ3BDLFdBQUssWUFBWTtBQUNqQixXQUFLLGFBQWEsTUFBTTtBQUN4QixXQUFLLFFBQVE7QUFDYixXQUFLLG1CQUFtQjtBQUN4QixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLHFCQUFxQjtBQUMxQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxZQUFZLFNBQVMsSUFBSyxLQUFLLGNBQWMsTUFBTSxNQUFPO0FBQy9ELFdBQUssd0JBQXdCO0FBRTdCLFlBQU0sT0FBTyxLQUFLLGdCQUFnQjtBQUNsQyxVQUFJLENBQUMsTUFBTTtBQUNULGFBQUssYUFBYTtBQUNsQjtBQUFBLE1BQ0Y7QUFHQSxXQUFLLGdCQUFnQjtBQUNyQixXQUFLO0FBQUEsUUFDSCxHQUFHLEtBQUssUUFBUSxZQUFZLENBQUMscUJBQWdCLEtBQUssVUFBVSxNQUFNO0FBQUEsUUFDbEUsS0FBSyxjQUNELDJEQUNBO0FBQUEsTUFDTjtBQUVBLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssVUFBVTtBQUNmLFdBQUssZUFBZTtBQUdwQixrQkFBWSxVQUFVLEtBQUssTUFBTSxLQUFLO0FBQUEsSUFDeEM7QUFBQSxJQUVRLGtCQUF3QjtBQUM5QixZQUFNLFNBQVMsS0FBSyxJQUFJLElBQUksS0FBSyxhQUFhLEVBQUU7QUFDaEQsWUFBTSxNQUFNLEtBQUssSUFBSSxJQUFJLEtBQUssS0FBSyxTQUFTO0FBRTVDLFVBQUksS0FBSyxXQUFXO0FBQ2xCLHFCQUFhLE1BQU0sS0FBSyxXQUFXLG1CQUFtQixFQUFFLE9BQU8sS0FBSyxVQUFVLENBQUM7QUFDL0UsYUFBSyxVQUFVLFlBQVksUUFBUSxLQUFLLE9BQU87QUFDL0MsYUFBSyxnQkFBZ0I7QUFBQSxNQUN2QjtBQUNBLFVBQUksS0FBSyxjQUFjO0FBQ3JCLHFCQUFhLE1BQU0sS0FBSyxjQUFjLHNCQUFzQixFQUFFLE9BQU8sS0FBSyxVQUFVLENBQUM7QUFDckYsYUFBSyxhQUFhLFlBQVksU0FBUyxLQUFLLEtBQUssT0FBTztBQUFBLE1BQzFEO0FBQ0EsVUFBSSxLQUFLLGFBQWE7QUFDcEIscUJBQWEsTUFBTSxLQUFLLGFBQWEscUJBQXFCLEVBQUUsT0FBTyxLQUFLLFVBQVUsQ0FBQztBQUNuRixhQUFLLFlBQVksWUFBWSxTQUFTLE1BQU0sR0FBRyxLQUFLLE9BQU87QUFBQSxNQUM3RDtBQUFBLElBQ0Y7QUFBQSxJQUVRLHFCQUEyQjtBQUVqQyxpQkFBVyxLQUFLLEtBQUssWUFBYSxHQUFFLFFBQVE7QUFDNUMsV0FBSyxjQUFjLENBQUM7QUFDcEIsaUJBQVcsS0FBSyxLQUFLLFVBQVcsR0FBRSxRQUFRO0FBQzFDLFdBQUssWUFBWSxDQUFDO0FBQ2xCLGlCQUFXLEtBQUssS0FBSyxlQUFlLE9BQU8sRUFBRyxHQUFFLFFBQVE7QUFDeEQsV0FBSyxlQUFlLE1BQU07QUFFMUIsWUFBTSxPQUFPLEtBQUssZ0JBQWdCO0FBQ2xDLFVBQUksQ0FBQyxRQUFRLENBQUMsS0FBSyxlQUFnQjtBQUVuQyxZQUFNLEVBQUUsT0FBTyxPQUFPLElBQUksS0FBSztBQUMvQixZQUFNLFVBQVUsU0FBUyxPQUFPLFFBQVE7QUFDeEMsWUFBTSxNQUFNLEtBQUssS0FBSztBQUV0QixZQUFNLFVBQVUsS0FBSyxJQUFJLFNBQVMsVUFBVSxLQUFLLE1BQU0sR0FBRztBQUMxRCxZQUFNLFdBQVc7QUFDakIsV0FBSyxRQUFRLGVBQUFBLFFBQU8sS0FBSztBQUFBLFFBQ3ZCLEtBQUssT0FBTyxVQUFVLFlBQVksTUFBTSxNQUFNLEdBQUc7QUFBQSxRQUNqRCxVQUFVLEtBQUs7QUFBQSxRQUNmLFVBQVUsS0FBSztBQUFBLE1BQ2pCO0FBQ0EsV0FBSyxRQUFRLFVBQVUsS0FBSztBQUU1QixZQUFNLFNBQVMsTUFBTSxLQUFLLFNBQVMsTUFBTSxLQUFLO0FBQzlDLFdBQUssYUFBYSxLQUFLLE9BQU8sUUFBUSxVQUFVLENBQUM7QUFDakQsV0FBSyxjQUFjLEtBQUssYUFBYTtBQUVyQyxXQUFLLGdCQUFnQixDQUFDO0FBQ3RCLFdBQUssU0FBUyxDQUFDO0FBRWYsWUFBTSxXQUFXLEtBQUssTUFBTSxLQUFLLFFBQVEsSUFBSTtBQUU3QyxlQUFTLElBQUksR0FBRyxJQUFJLEtBQUssS0FBSztBQUM1QixjQUFNLEtBQUssS0FBSyxhQUFhLEtBQUssS0FBSyxRQUFRLEtBQUssS0FBSyxRQUFRO0FBQ2pFLGFBQUssY0FBYyxLQUFLLEVBQUU7QUFFMUIsY0FBTSxZQUFZLEtBQUssSUFDcEIsS0FBSyxJQUFJLEtBQUssUUFBUSxLQUFLLEtBQUssQ0FBQyxFQUFFLFlBQVksR0FBRztBQUFBLFVBQ2pELFlBQVk7QUFBQSxVQUNaLFVBQVUsR0FBRyxRQUFRO0FBQUEsVUFDckIsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFVBQ1IsaUJBQWlCLFVBQVUsSUFBSTtBQUFBLFFBQ2pDLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFDaEIsYUFBSyxlQUFlLElBQUksU0FBUztBQUNqQyxhQUFLLFlBQVksS0FBSyxTQUFTO0FBRS9CLFlBQUksSUFBSSxHQUFHO0FBQ1QsZ0JBQU0sUUFBUSxLQUFLLE9BQU8sS0FBSyxjQUFjLElBQUksQ0FBQyxJQUFJLE1BQU0sQ0FBQztBQUM3RCxlQUFLLE9BQU8sS0FBSyxLQUFLO0FBR3RCLGdCQUFNLE9BQU8sS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNLEtBQUssUUFBUSxJQUFJLENBQUM7QUFDdkQsZ0JBQU0sT0FBTyxLQUFLLFFBQVE7QUFDMUIsZ0JBQU0sWUFBWTtBQUNsQixnQkFBTSxPQUFPLEtBQUssSUFDZixLQUFLLE9BQU8sS0FBSyxRQUFRLE1BQU0sSUFBSSxFQUNuQyxVQUFVLEdBQUcsRUFDYixlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUMsRUFDdEMsU0FBUyxFQUFFO0FBRWQsZUFBSyxHQUFHLGVBQWUsQ0FBQyxZQUFrQztBQUN4RCxnQkFBSSxLQUFLLFVBQVUsVUFBVztBQUM5Qix3QkFBWSxrQkFBa0I7QUFDOUIsaUJBQUsscUJBQXFCO0FBRTFCLGdCQUFJLEtBQUssYUFBYSxJQUFJLFNBQVMsR0FBRztBQUVwQyxtQkFBSyxlQUFlO0FBQ3BCLG1CQUFLLGdCQUFnQjtBQUNyQixtQkFBSyxnQkFBZ0IsUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUFBLFlBQzNDLE9BQU87QUFDTCxtQkFBSyxXQUFXLFNBQVM7QUFBQSxZQUMzQjtBQUFBLFVBQ0YsQ0FBQztBQUVELGVBQUssVUFBVSxLQUFLLElBQUk7QUFBQSxRQUMxQjtBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssVUFBVSxXQUFXO0FBQzVCLGFBQUssZ0JBQWdCO0FBQUEsTUFDdkI7QUFFQSxXQUFLLG1CQUFtQjtBQUFBLElBQzFCO0FBQUEsSUFFUSxnQkFBZ0IsR0FBVyxHQUFpQjtBQUNsRCxVQUFJLENBQUMsS0FBSyxXQUFZO0FBQ3RCLFlBQU0sY0FBYyxLQUFLLFFBQVEsTUFBTTtBQUN2QyxXQUFLLFdBQ0YsU0FBUyxVQUFVLEVBQ25CLFlBQVksR0FBRyxDQUFDLEVBQ2hCLFdBQVcsSUFBSTtBQUNsQixZQUFNLFdBQVcsS0FBSyxpQkFBaUIsT0FBTyxLQUFLLGVBQWUsSUFBSSxLQUFLLFlBQVksSUFBSTtBQUMzRixnQkFBVSxTQUFTLEdBQUc7QUFBQSxJQUN4QjtBQUFBLElBRVEsa0JBQWtCLEdBQVcsR0FBaUI7QUFDcEQsVUFBSSxDQUFDLEtBQUssV0FBWTtBQUN0QixXQUFLLFdBQVcsWUFBWSxHQUFHLENBQUM7QUFHaEMsVUFBSSxLQUFLLElBQUksSUFBSSxLQUFLLE1BQU0sSUFBSSxLQUFLLFFBQVEsTUFBTTtBQUNqRCxhQUFLLGdCQUFnQjtBQUFBLE1BQ3ZCLE9BQU87QUFDTCxZQUFJLFdBQVc7QUFDZixZQUFJLFdBQVc7QUFDZixpQkFBUyxJQUFJLEdBQUcsSUFBSSxLQUFLLE9BQU8sUUFBUSxLQUFLO0FBQzNDLGdCQUFNLElBQUksS0FBSyxJQUFJLElBQUksS0FBSyxPQUFPLENBQUMsQ0FBQztBQUNyQyxjQUFJLElBQUksVUFBVTtBQUNoQix1QkFBVztBQUNYLHVCQUFXLElBQUk7QUFBQSxVQUNqQjtBQUFBLFFBQ0Y7QUFDQSxhQUFLLGdCQUFnQjtBQUNyQixhQUFLLHFCQUFxQjtBQUFBLE1BQzVCO0FBQ0EsV0FBSyxvQkFBb0I7QUFBQSxJQUMzQjtBQUFBLElBRVEsa0JBQWtCLElBQVksR0FBaUI7QUFDckQsWUFBTSxXQUFXLEtBQUs7QUFDdEIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssWUFBWSxXQUFXLEtBQUs7QUFFakMsVUFBSSxhQUFhLEtBQU07QUFHdkIsVUFBSSxXQUFXLFFBQVEsS0FBSyxJQUFJLElBQUksS0FBSyxNQUFNLElBQUksS0FBSyxRQUFRLE1BQU07QUFDcEUsYUFBSyxhQUFhLE9BQU8sUUFBUTtBQUNqQyxvQkFBWSxVQUFVLEtBQUs7QUFBQSxNQUM3QixXQUFXLFdBQVcsVUFBVTtBQUU5QixhQUFLLGFBQWEsT0FBTyxRQUFRO0FBQ2pDLG9CQUFZLFVBQVUsS0FBSztBQUFBLE1BQzdCLE9BQU87QUFFTCxhQUFLLGFBQWEsT0FBTyxRQUFRO0FBQ2pDLGFBQUssYUFBYSxJQUFJLE1BQU07QUFDNUIsb0JBQVksVUFBVSxJQUFJO0FBQzFCLGFBQUssaUJBQWlCLEtBQUssT0FBTyxTQUFTLENBQUMsR0FBRyxLQUFLLE1BQU07QUFBQSxNQUM1RDtBQUVBLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssZUFBZTtBQUFBLElBQ3RCO0FBQUEsSUFFUSxXQUFXLEtBQW1CO0FBQ3BDLFVBQUksS0FBSyxVQUFVLFVBQVc7QUFDOUIsWUFBTSxPQUFPLEtBQUssZ0JBQWdCO0FBQ2xDLFVBQUksQ0FBQyxLQUFNO0FBQ1gsWUFBTSxVQUFVLEtBQUssS0FBSyxTQUFTO0FBQ25DLFdBQUsscUJBQXFCLGVBQUFBLFFBQU8sS0FBSyxNQUFNLEtBQUsscUJBQXFCLEtBQUssR0FBRyxPQUFPO0FBQ3JGLGtCQUFZLE9BQU87QUFDbkIsV0FBSyxvQkFBb0I7QUFBQSxJQUMzQjtBQUFBLElBRVEsV0FBVyxXQUF5QjtBQUMxQyxVQUFJLEtBQUssVUFBVSxVQUFXO0FBQzlCLFlBQU0sT0FBTyxLQUFLLGdCQUFnQjtBQUNsQyxVQUFJLENBQUMsUUFBUSxZQUFZLEtBQUssYUFBYSxLQUFLLEtBQUssT0FBUTtBQUU3RCxVQUFJLEtBQUssYUFBYSxJQUFJLFNBQVMsR0FBRztBQUNwQyxhQUFLLGFBQWEsT0FBTyxTQUFTO0FBQ2xDLG9CQUFZLFVBQVUsS0FBSztBQUFBLE1BQzdCLE9BQU87QUFDTCxhQUFLLGFBQWEsSUFBSSxTQUFTO0FBQy9CLG9CQUFZLFVBQVUsSUFBSTtBQUMxQixjQUFNLEtBQUssS0FBSyxPQUFPLFlBQVksQ0FBQztBQUNwQyxZQUFJLE9BQU8sT0FBVyxNQUFLLGlCQUFpQixJQUFJLEtBQUssTUFBTTtBQUFBLE1BQzdEO0FBRUEsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxlQUFlO0FBQUEsSUFDdEI7QUFBQSxJQUVRLGlCQUFpQixHQUFXLEdBQWlCO0FBQ25ELGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sTUFBTyxLQUFLLEtBQUssSUFBSSxJQUFLLElBQUksS0FBSyxPQUFPLElBQUk7QUFDcEQsY0FBTSxNQUFNLEtBQUssSUFDZCxNQUFNLEdBQUcsR0FBRyxhQUFhLEVBQ3pCLFNBQVMsRUFBRSxFQUNYLFFBQVEsSUFBSSxNQUFNLElBQUksV0FBVyxRQUFRLEVBQ3pDLFNBQVMsSUFBSTtBQUNoQixhQUFLLE9BQU8sSUFBSTtBQUFBLFVBQ2QsU0FBUztBQUFBLFVBQ1QsR0FBRyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUFBLFVBQzdDLEdBQUcsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssS0FBSyxPQUFPLElBQUk7QUFBQSxVQUM3QyxPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsVUFDTixZQUFZLE1BQU0sSUFBSSxRQUFRO0FBQUEsUUFDaEMsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUFjLFdBQWtDO0FBQ3RELFlBQU0sT0FBTyxLQUFLLGdCQUFnQjtBQUNsQyxVQUFJLENBQUMsS0FBTSxRQUFPLENBQUM7QUFDbkIsWUFBTSxTQUFTLENBQUMsR0FBRyxTQUFTLEVBQUUsS0FBSyxDQUFDLEdBQUcsTUFBTSxJQUFJLENBQUM7QUFDbEQsWUFBTSxTQUFTLENBQUMsR0FBRyxHQUFHLFFBQVEsS0FBSyxLQUFLLE1BQU07QUFDOUMsWUFBTSxTQUFzQixDQUFDO0FBRTdCLGVBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxTQUFTLEdBQUcsS0FBSztBQUMxQyxjQUFNLFdBQVcsT0FBTyxDQUFDO0FBQ3pCLGNBQU0sU0FBUyxPQUFPLElBQUksQ0FBQztBQUMzQixjQUFNLFFBQVEsS0FBSyxjQUFjLFFBQVEsSUFBSSxLQUFLLFFBQVE7QUFDMUQsY0FBTSxTQUFTLEtBQUssY0FBYyxTQUFTLENBQUMsSUFBSSxLQUFLLFFBQVE7QUFDN0QsZUFBTyxLQUFLO0FBQUEsVUFDVixNQUFNLEtBQUssS0FBSyxNQUFNLFVBQVUsTUFBTTtBQUFBLFVBQ3RDO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQSxVQUFVLFFBQVEsVUFBVTtBQUFBLFFBQzlCLENBQUM7QUFBQSxNQUNIO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLHFCQUEyQjtBQUNqQyxZQUFNLE9BQU8sS0FBSyxnQkFBZ0I7QUFDbEMsVUFBSSxDQUFDLFFBQVEsQ0FBQyxLQUFLLGlCQUFpQixDQUFDLEtBQUssZUFBZ0I7QUFHMUQsaUJBQVcsS0FBSyxLQUFLLGVBQWUsT0FBTyxFQUFHLEdBQUUsUUFBUTtBQUN4RCxXQUFLLGVBQWUsTUFBTTtBQUUxQixZQUFNLGVBQWUsTUFBTSxLQUFLLEtBQUssWUFBWSxFQUFFLEtBQUssQ0FBQyxHQUFHLE1BQU0sSUFBSSxDQUFDO0FBQ3ZFLFlBQU0sU0FBUyxLQUFLLGNBQWMsWUFBWTtBQUU5QyxXQUFLLGNBQWMsTUFBTTtBQUd6QixZQUFNLE9BQU87QUFDYixZQUFNLE9BQU87QUFDYixXQUFLLGNBQWMsVUFBVSxTQUFVLElBQUk7QUFDM0MsV0FBSyxjQUFjO0FBQUEsUUFDakIsS0FBSyxhQUFhO0FBQUEsUUFDbEIsS0FBSyxTQUFTLEtBQUssUUFBUSxJQUFJO0FBQUEsUUFDL0IsS0FBSyxjQUFjLEtBQUssYUFBYSxPQUFPO0FBQUEsUUFDNUMsS0FBSyxRQUFRLE9BQU87QUFBQSxRQUNwQjtBQUFBLE1BQ0Y7QUFDQSxXQUFLLGNBQWMsVUFBVSxHQUFHLEtBQUssY0FBYyxXQUFXLFVBQVUsQ0FBQztBQUN6RSxXQUFLLGNBQWM7QUFBQSxRQUNqQixLQUFLLGFBQWE7QUFBQSxRQUNsQixLQUFLLFNBQVMsS0FBSyxRQUFRLElBQUk7QUFBQSxRQUMvQixLQUFLLGNBQWMsS0FBSyxhQUFhLE9BQU87QUFBQSxRQUM1QyxLQUFLLFFBQVEsT0FBTztBQUFBLFFBQ3BCO0FBQUEsTUFDRjtBQUdBLGVBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxRQUFRLEtBQUs7QUFDdEMsY0FBTSxLQUFLLE9BQU8sQ0FBQztBQUNuQixjQUFNLFFBQVE7QUFDZCxjQUFNLEtBQUssR0FBRyxRQUFRO0FBQ3RCLGNBQU0sS0FBSyxLQUFLLElBQUksSUFBSSxHQUFHLFNBQVMsR0FBRyxRQUFRLFFBQVEsQ0FBQztBQUN4RCxjQUFNLEtBQUssS0FBSyxTQUFTLEtBQUssUUFBUTtBQUN0QyxjQUFNLFFBQVEsYUFBYSxJQUFJLGFBQWEsTUFBTTtBQUVsRCxjQUFNLFFBQVEsS0FBSyxVQUFVLGNBQWMsTUFBTSxLQUFLO0FBR3RELFlBQUksT0FBTztBQUNULGVBQUssY0FBYyxVQUFVLFVBQVUsSUFBSTtBQUMzQyxlQUFLLGNBQWMsZ0JBQWdCLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxJQUFJLEtBQUssUUFBUSxJQUFJLEVBQUU7QUFBQSxRQUNqRjtBQUdBLGFBQUssY0FBYyxVQUFVLFFBQVEsV0FBVyxPQUFPLENBQUM7QUFDeEQsYUFBSyxjQUFjLGdCQUFnQixJQUFJLElBQUksSUFBSSxLQUFLLE9BQU8sRUFBRTtBQUc3RCxhQUFLLGNBQWMsVUFBVSxVQUFVLElBQUk7QUFDM0MsYUFBSyxjQUFjLGdCQUFnQixLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssSUFBSSxLQUFLLFFBQVEsTUFBTSxFQUFFO0FBR2pGLGFBQUssY0FBYyxVQUFVLEdBQUcsUUFBUSxXQUFXLFVBQVUsQ0FBQztBQUM5RCxhQUFLLGNBQWMsa0JBQWtCLElBQUksSUFBSSxJQUFJLEtBQUssT0FBTyxFQUFFO0FBQUEsTUFDakU7QUFHQSxlQUFTLElBQUksR0FBRyxJQUFJLEtBQUssT0FBTyxRQUFRLEtBQUs7QUFDM0MsY0FBTSxLQUFLLEtBQUssT0FBTyxDQUFDO0FBQ3hCLGNBQU0sVUFBVSxJQUFJO0FBQ3BCLGNBQU0sYUFBYSxLQUFLLGFBQWEsSUFBSSxPQUFPO0FBR2hELGFBQUssY0FBYyxVQUFVLGFBQWEsV0FBVyxVQUFVLGFBQWEsSUFBSSxHQUFHO0FBQ25GLGFBQUssY0FBYyxXQUFXLElBQUksS0FBSyxTQUFTLEtBQUssUUFBUSxJQUFJLEdBQUcsYUFBYSxJQUFJLEdBQUc7QUFDeEYsYUFBSyxjQUFjLFdBQVcsSUFBSSxLQUFLLFNBQVMsS0FBSyxRQUFRLElBQUksR0FBRyxhQUFhLElBQUksR0FBRztBQUV4RixZQUFJLFlBQVk7QUFDZCxnQkFBTSxjQUFjLEtBQUssUUFBUSxNQUFNO0FBQ3ZDLGdCQUFNLFFBQVEsS0FBSyxJQUNoQixNQUFNLElBQUksS0FBSyxTQUFTLEdBQUcsZUFBZSxFQUMxQyxTQUFTLFVBQVUsRUFDbkIsU0FBUyxFQUFFO0FBQ2QsZUFBSyxlQUFlLElBQUksS0FBSztBQUM3QixlQUFLLGVBQWUsSUFBSSxTQUFTLEtBQUs7QUFBQSxRQUN4QztBQUFBLE1BQ0Y7QUFFQSxXQUFLLG9CQUFvQjtBQUFBLElBQzNCO0FBQUEsSUFFUSxzQkFBNEI7QUFDbEMsVUFBSSxDQUFDLEtBQUssaUJBQWlCLENBQUMsS0FBSyxjQUFlO0FBQ2hELFdBQUssY0FBYyxNQUFNO0FBQ3pCLFdBQUssY0FBYyxNQUFNO0FBRXpCLFlBQU0sT0FBTyxLQUFLLGdCQUFnQjtBQUNsQyxVQUFJLENBQUMsS0FBTTtBQUdYLFVBQUksS0FBSyxVQUFVLFdBQVc7QUFDNUIsY0FBTSxhQUFhLEtBQUssaUJBQWlCLEtBQUs7QUFDOUMsY0FBTSxLQUFLLEtBQUssT0FBTyxhQUFhLENBQUM7QUFDckMsWUFBSSxPQUFPLFFBQVc7QUFDcEIsZUFBSyxjQUFjLFVBQVUsR0FBRyxVQUFVLEdBQUc7QUFDN0MsZUFBSyxjQUFjO0FBQUEsWUFDakI7QUFBQSxZQUNBLEtBQUssU0FBUyxLQUFLLFFBQVEsSUFBSTtBQUFBLFlBQy9CO0FBQUEsWUFDQSxLQUFLLFNBQVMsS0FBSyxRQUFRLElBQUk7QUFBQSxVQUNqQztBQUNBLGVBQUssY0FBYyxVQUFVLFVBQVUsQ0FBQztBQUN4QyxlQUFLLGNBQWM7QUFBQSxZQUNqQixLQUFLO0FBQUEsWUFDTCxLQUFLLFNBQVMsS0FBSyxRQUFRLElBQUk7QUFBQSxZQUMvQixLQUFLO0FBQUEsWUFDTCxLQUFLLFNBQVMsS0FBSyxRQUFRLElBQUk7QUFBQSxZQUMvQjtBQUFBLFlBQ0EsS0FBSyxTQUFTLEtBQUssUUFBUSxJQUFJO0FBQUEsVUFDakM7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxrQkFBa0I7QUFDekIsbUJBQVcsY0FBYyxLQUFLLFFBQVE7QUFDcEMsZ0JBQU0sS0FBSyxLQUFLLE9BQU8sYUFBYSxDQUFDO0FBQ3JDLGNBQUksT0FBTyxPQUFXO0FBQ3RCLGVBQUssY0FBYyxVQUFVLEdBQUcsUUFBVSxDQUFDO0FBQzNDLGVBQUssY0FBYztBQUFBLFlBQ2pCO0FBQUEsWUFDQSxLQUFLLFNBQVMsS0FBSyxRQUFRLElBQUk7QUFBQSxZQUMvQjtBQUFBLFlBQ0EsS0FBSyxTQUFTLEtBQUssUUFBUSxJQUFJO0FBQUEsVUFDakM7QUFDQSxlQUFLLGNBQWMsVUFBVSxRQUFVLENBQUM7QUFDeEMsZUFBSyxjQUFjLFdBQVcsSUFBSSxLQUFLLFNBQVMsS0FBSyxRQUFRLElBQUksSUFBSSxDQUFDO0FBQ3RFLGVBQUssY0FBYyxXQUFXLElBQUksS0FBSyxTQUFTLEtBQUssUUFBUSxJQUFJLElBQUksQ0FBQztBQUFBLFFBQ3hFO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLGVBQXFCO0FBQzFCLFVBQUksS0FBSyxVQUFVLFVBQVc7QUFDOUIsWUFBTSxPQUFPLEtBQUssZ0JBQWdCO0FBQ2xDLFVBQUksQ0FBQyxLQUFNO0FBRVgsa0JBQVksa0JBQWtCO0FBQzlCLGtCQUFZLE9BQU87QUFFbkIsWUFBTSxTQUFTLE1BQU0sS0FBSyxLQUFLLFlBQVksRUFBRSxLQUFLLENBQUMsR0FBRyxNQUFNLElBQUksQ0FBQztBQUNqRSxZQUFNLFNBQVMsS0FBSztBQUVwQixXQUFLLGVBQ0gsT0FBTyxXQUFXLE9BQU8sVUFBVSxPQUFPLE1BQU0sQ0FBQyxHQUFHLFFBQVEsTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUUvRSxXQUFLLGNBQWMsS0FBSyxjQUFjLE1BQU07QUFDNUMsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxlQUFlO0FBR3BCLFdBQUssa0JBQWtCO0FBQ3ZCLFVBQUksQ0FBQyxLQUFLLGNBQWM7QUFFdEIsWUFBSSxvQkFBbUM7QUFDdkMsaUJBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxLQUFLLFFBQVEsS0FBSztBQUN6QyxnQkFBTSxPQUFPLEtBQUssYUFBYSxJQUFJLENBQUM7QUFDcEMsZ0JBQU0sT0FBTyxPQUFPLFNBQVMsQ0FBQztBQUM5QixjQUFJLFNBQVMsTUFBTTtBQUNqQixnQ0FBb0I7QUFDcEI7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUNBLGFBQUssa0JBQWtCLHFCQUFxQixLQUFLLEtBQUssS0FBSyxLQUFLLFNBQVMsQ0FBQztBQUFBLE1BQzVFO0FBRUEsV0FBSyxRQUFRO0FBQ2IsV0FBSyxjQUFjLEtBQUssV0FBVyxLQUFLLEtBQUssYUFBYTtBQUMxRCxXQUFLLFlBQVksS0FBSyxlQUNsQixLQUFLLGNBQWMsS0FDbEIsS0FBSyxRQUFRLEtBQUssbUJBQW1CLEtBQUssQ0FBQyxNQUFNLEtBQUssYUFBYSxLQUFLLGVBQWU7QUFFNUYsWUFBTSxlQUFlO0FBQ3JCLFdBQUssZ0JBQWdCLEtBQUssZUFDdEIsS0FBSyxJQUFJLEtBQUssS0FBSyxZQUFZLFNBQVMsZUFBZSxJQUFJLElBQzNELEtBQUssSUFBSSxPQUFRLEtBQUssWUFBWSxLQUFLLGVBQWUsS0FBSyxJQUFJLEdBQUcsS0FBSyxjQUFjLEtBQUssVUFBVSxJQUFLLElBQUk7QUFFakgsWUFBTSxRQUFRLEtBQUssSUFBSSxLQUFLLFlBQVksS0FBSyxXQUFXLElBQUksS0FBSyxJQUFJLEtBQUssS0FBSyxhQUFhO0FBRTVGLFVBQUksS0FBSyxXQUFXO0FBQ2xCLHFCQUFhLE1BQU0sS0FBSyxXQUFXLG9CQUFvQjtBQUFBLFVBQ3JELGVBQWU7QUFBQSxVQUNmLE9BQU8sS0FBSztBQUFBLFFBQ2QsQ0FBQztBQUNELGFBQUssZ0JBQWdCO0FBQUEsTUFDdkI7QUFDQSxVQUFJLEtBQUssY0FBYztBQUNyQixxQkFBYSxNQUFNLEtBQUssY0FBYyx1QkFBdUI7QUFBQSxVQUMzRCxlQUFlO0FBQUEsVUFDZixPQUFPLEtBQUs7QUFBQSxRQUNkLENBQUM7QUFBQSxNQUNIO0FBQ0EsVUFBSSxLQUFLLGFBQWE7QUFDcEIscUJBQWEsTUFBTSxLQUFLLGFBQWEsc0JBQXNCO0FBQUEsVUFDekQsZUFBZTtBQUFBLFVBQ2YsT0FBTyxLQUFLO0FBQUEsUUFDZCxDQUFDO0FBQUEsTUFDSDtBQUVBLFdBQUssZUFBZTtBQUFBLElBQ3RCO0FBQUEsSUFFUSxlQUFlLFVBQXdCO0FBQzdDLFlBQU0sT0FBTyxLQUFLLGdCQUFnQjtBQUNsQyxZQUFNLEtBQUssS0FBSyxZQUFZLFFBQVE7QUFDcEMsVUFBSSxDQUFDLFFBQVEsQ0FBQyxHQUFJO0FBRWxCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssbUJBQW1CO0FBRXhCLFlBQU0sWUFBWSxLQUFLLE9BQU8sUUFBUSxNQUFNLGFBQWEsSUFBSSxJQUFJLFFBQVE7QUFDekUsWUFBTSxVQUFVLGFBQWEsS0FBSyxZQUFZLFNBQVM7QUFDdkQsa0JBQVksU0FBUyxVQUFVLE9BQU87QUFHdEMsZUFBUyxJQUFJLEdBQUcsVUFBVSxJQUFJLEdBQUcsUUFBUSxLQUFLO0FBQzVDLGNBQU0sTUFBTSxLQUFLLFlBQVksQ0FBQztBQUM5QixZQUFJLENBQUMsSUFBSztBQUNWLGFBQUssT0FBTyxJQUFJO0FBQUEsVUFDZCxTQUFTO0FBQUEsVUFDVCxHQUFHLEtBQUssVUFBVSxXQUFXLEtBQUs7QUFBQSxVQUNsQyxRQUFRLFdBQVcsTUFBTTtBQUFBLFVBQ3pCLFFBQVEsV0FBVyxNQUFNO0FBQUEsVUFDekIsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFFBQ1IsQ0FBQztBQUFBLE1BQ0g7QUFHQSxXQUFLLGNBQWMsR0FBRyxTQUFTLEtBQUssUUFBUSxRQUFRO0FBQUEsSUFDdEQ7QUFBQSxJQUVRLGNBQWMsR0FBVyxHQUFXLFVBQXlCO0FBQ25FLFlBQU0sT0FBTyxLQUFLLElBQUksU0FBUyxFQUFFLFNBQVMsRUFBRTtBQUM1QyxZQUFNLFFBQVEsRUFBRSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQ25DLFlBQU0sUUFBUSxXQUFXLFdBQVc7QUFFcEMsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVM7QUFBQSxRQUNULEdBQUcsV0FBVyxLQUFLO0FBQUEsUUFDbkIsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLFFBQ04sVUFBVSxNQUFNO0FBQ2QsZUFBSyxNQUFNO0FBQ1gsZUFBSyxVQUFVLFdBQVcsSUFBSSxHQUFHLE9BQU8sTUFBTSxLQUFLO0FBQ25ELGVBQUssYUFBYSxHQUFHLEdBQUcsTUFBTSxDQUFDO0FBQUEsUUFDakM7QUFBQSxRQUNBLFlBQVksTUFBTSxLQUFLLFFBQVE7QUFBQSxNQUNqQyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsc0JBQTRCO0FBQ2xDLFlBQU0sT0FBTyxLQUFLLGdCQUFnQjtBQUNsQyxVQUFJLENBQUMsS0FBTTtBQUVYLFdBQUssUUFBUTtBQUNiLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssVUFBVTtBQUNmLFdBQUssYUFBYSxLQUFLLElBQUksS0FBSyxZQUFZLEtBQUssTUFBTTtBQUV2RCxZQUFNLE9BQU8sS0FBSyxjQUFjO0FBQ2hDLFlBQU0sYUFBYSxLQUFLLGNBQWMsSUFBSTtBQUMxQyxZQUFNLFNBQVMsTUFBTSxLQUFLLFVBQVUsU0FBUyxPQUFPO0FBQ3BELFdBQUssU0FBUztBQUdkLFVBQUksb0JBQW9CO0FBQ3hCLFVBQUksS0FBSyxhQUFhO0FBQ3BCLGFBQUssa0JBQWtCO0FBQ3ZCLFlBQUksS0FBSyxrQkFBa0IsR0FBRztBQUM1QixlQUFLLGNBQWM7QUFDbkIsZUFBSyxRQUFRO0FBQ2Isc0JBQVksYUFBYSxLQUFLO0FBQUEsUUFDaEM7QUFBQSxNQUNGLE9BQU87QUFDTCxjQUFNLFlBQVksS0FBSyxVQUFVLFVBQVUsSUFBSSxLQUFLO0FBQ3BELGFBQUssUUFBUSxLQUFLLElBQUksS0FBSyxLQUFLLFFBQVEsU0FBUztBQUNqRCxZQUFJLEtBQUssU0FBUyxLQUFLO0FBQ3JCLGVBQUssY0FBYztBQUNuQixlQUFLLGlCQUFpQjtBQUN0Qiw4QkFBb0I7QUFDcEIsc0JBQVksVUFBVTtBQUN0QixzQkFBWSxhQUFhLElBQUk7QUFBQSxRQUMvQjtBQUFBLE1BQ0Y7QUFFQSxVQUFJLENBQUMsbUJBQW1CO0FBQ3RCLG9CQUFZLFlBQVk7QUFBQSxNQUMxQjtBQUdBLFVBQUksS0FBSyxXQUFXO0FBQ2xCLHFCQUFhLE1BQU0sS0FBSyxXQUFXLHdCQUF3QjtBQUFBLFVBQ3pELGNBQWM7QUFBQSxVQUNkLE9BQU8sS0FBSztBQUFBLFFBQ2QsQ0FBQztBQUNELGFBQUssZ0JBQWdCO0FBQUEsTUFDdkI7QUFDQSxVQUFJLEtBQUssY0FBYztBQUNyQixxQkFBYSxNQUFNLEtBQUssY0FBYyxzQkFBc0IsRUFBRSxPQUFPLEtBQUssVUFBVSxDQUFDO0FBQUEsTUFDdkY7QUFDQSxVQUFJLEtBQUssYUFBYTtBQUNwQixxQkFBYSxNQUFNLEtBQUssYUFBYSxxQkFBcUIsRUFBRSxPQUFPLEtBQUssVUFBVSxDQUFDO0FBQUEsTUFDckY7QUFHQSxXQUFLO0FBQUEsUUFDSCxLQUFLLE1BQU0sUUFBUTtBQUFBLFFBQ25CLEtBQUssU0FBUyxLQUFLLFFBQVEsSUFBSTtBQUFBLFFBQy9CLG9CQUFvQixrQkFBa0IsTUFBTSxLQUFLLGtCQUFrQixNQUFNO0FBQUEsUUFDekUsb0JBQW9CLFlBQVk7QUFBQSxNQUNsQztBQUdBLFdBQUssc0JBQXNCLEtBQUssTUFBTSxRQUFRLEdBQUcsS0FBSyxVQUFVLEVBQUU7QUFFbEUsV0FBSztBQUFBLFFBQ0gsR0FBRyxLQUFLLFVBQVUsS0FBSyxVQUFLLEVBQUUsWUFBWSxDQUFDO0FBQUEsUUFDM0Msb0JBQW9CLDZDQUE2QyxLQUFLO0FBQUEsTUFDeEU7QUFFQSxXQUFLLFVBQVU7QUFDZixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGVBQWU7QUFBQSxJQUN0QjtBQUFBLElBRVEsc0JBQTRCO0FBQ2xDLFlBQU0sT0FBTyxLQUFLLGdCQUFnQjtBQUNsQyxVQUFJLENBQUMsS0FBTTtBQUVYLFdBQUssUUFBUTtBQUNiLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssU0FBUztBQUNkLFVBQUksQ0FBQyxLQUFLLGFBQWE7QUFDckIsYUFBSyxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssUUFBUSxFQUFFO0FBQUEsTUFDMUM7QUFDQSxXQUFLLG1CQUFtQjtBQUV4QixrQkFBWSxZQUFZO0FBQ3hCLFdBQUssUUFBUSxLQUFLLE1BQU0sS0FBSyxJQUFLO0FBRWxDLFVBQUksS0FBSyxXQUFXO0FBQ2xCLHFCQUFhLE1BQU0sS0FBSyxXQUFXLHNCQUFzQjtBQUFBLFVBQ3ZELGNBQWM7QUFBQSxVQUNkLE9BQU8sS0FBSztBQUFBLFFBQ2QsQ0FBQztBQUNELGFBQUssZ0JBQWdCO0FBQUEsTUFDdkI7QUFDQSxVQUFJLEtBQUssY0FBYztBQUNyQixxQkFBYSxNQUFNLEtBQUssY0FBYyxzQkFBc0IsRUFBRSxPQUFPLEtBQUssVUFBVSxDQUFDO0FBQUEsTUFDdkY7QUFDQSxVQUFJLEtBQUssYUFBYTtBQUNwQixxQkFBYSxNQUFNLEtBQUssYUFBYSxxQkFBcUIsRUFBRSxPQUFPLEtBQUssVUFBVSxDQUFDO0FBQUEsTUFDckY7QUFFQSxXQUFLLG9CQUFvQjtBQUN6QixXQUFLO0FBQUEsUUFDSCxLQUFLLE1BQU0sUUFBUTtBQUFBLFFBQ25CLEtBQUssU0FBUyxLQUFLLFFBQVEsSUFBSTtBQUFBLFFBQy9CLFVBQVUsS0FBSyxVQUFVLEtBQUssS0FBSyxFQUFFLFlBQVksQ0FBQztBQUFBLFFBQ2xEO0FBQUEsTUFDRjtBQUVBLFdBQUs7QUFBQSxRQUNILGtCQUFrQixLQUFLLFVBQVUsS0FBSyxVQUFLLEVBQUUsWUFBWSxDQUFDO0FBQUEsUUFDMUQsS0FBSztBQUFBLE1BQ1A7QUFFQSxXQUFLLFVBQVU7QUFDZixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGVBQWU7QUFBQSxJQUN0QjtBQUFBLElBRVEsb0JBQW9CLEdBQVcsR0FBVyxNQUFjLE9BQXFCO0FBQ25GLFlBQU0sSUFBSSxLQUFLLElBQ1osS0FBSyxHQUFHLEdBQUcsTUFBTTtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWO0FBQUEsUUFDQSxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsU0FBUyxFQUFFO0FBRWQsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVM7QUFBQSxRQUNULEdBQUcsSUFBSTtBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLFFBQ04sWUFBWSxNQUFNLEVBQUUsUUFBUTtBQUFBLE1BQzlCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxzQkFBc0IsR0FBVyxHQUFpQjtBQUN4RCxlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixjQUFNLElBQUksS0FBSyxJQUNaLE1BQU0sS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPLEtBQUssR0FBRyxnQkFBZ0IsRUFDMUQsU0FBUyxFQUFFLEVBQ1gsUUFBUSxnQkFBZ0IsSUFBSSxnQkFBZ0IsTUFBTSxDQUFDLEVBQ25ELFNBQVMsT0FBTyxLQUFLLE9BQU8sSUFBSSxJQUFJO0FBQ3ZDLGNBQU0sTUFBTSxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQ25DLGNBQU0sS0FBSyxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQ2xDLGFBQUssT0FBTyxJQUFJO0FBQUEsVUFDZCxTQUFTO0FBQUEsVUFDVCxHQUFHLEVBQUUsSUFBSTtBQUFBLFVBQ1QsR0FBRyxFQUFFLElBQUksS0FBSztBQUFBLFVBQ2QsUUFBUSxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDL0IsT0FBTztBQUFBLFVBQ1AsVUFBVSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDaEMsTUFBTTtBQUFBLFVBQ04sWUFBWSxNQUFNLEVBQUUsUUFBUTtBQUFBLFFBQzlCLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRVEsb0JBQTBCO0FBQ2hDLFVBQUksS0FBSyxVQUFVLFVBQVc7QUFDOUIsVUFBSSxLQUFLLGVBQWUsU0FBUyxHQUFJO0FBRXJDLFdBQUssd0JBQXdCO0FBQzdCLFlBQU0sUUFBUSxLQUFLLGNBQWMsS0FBSztBQUN0QyxZQUFNLFFBQVEsS0FBSyxJQUFJLEtBQUssS0FBSyxjQUFjLEtBQUssVUFBVTtBQUU5RCxlQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFNLEtBQUssS0FBSyxhQUFhLEtBQUssS0FBSyxPQUFPLElBQUk7QUFDbEQsY0FBTSxLQUFLLEtBQUssVUFBVSxLQUFLLE9BQU8sSUFBSSxRQUFRLEtBQUssUUFBUTtBQUMvRCxjQUFNLE1BQU0sS0FBSyxJQUNkLE1BQU0sSUFBSSxJQUFJLGdCQUFnQixFQUM5QixTQUFTLEVBQUUsRUFDWCxRQUFRLGdCQUFnQixJQUFJLGdCQUFnQixNQUFNLENBQUMsRUFDbkQsU0FBUyxPQUFPLEtBQUssT0FBTyxJQUFJLElBQUksRUFDcEMsU0FBUyxLQUFLLE9BQU8sSUFBSSxHQUFHO0FBRS9CLGFBQUssZUFBZSxLQUFLO0FBQUEsVUFDdkIsUUFBUTtBQUFBLFVBQ1IsSUFBSSxLQUFLLEtBQUssT0FBTyxJQUFJLEtBQU0sUUFBUSxNQUFPO0FBQUEsVUFDOUMsS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDNUIsV0FBVyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDbEMsV0FBVyxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFBQSxVQUNyQyxTQUFTO0FBQUEsUUFDWCxDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVRLGdCQUFnQixHQUFXLEdBQWlCO0FBQ2xELFVBQUksYUFBYTtBQUNqQixVQUFJLHFCQUFxQjtBQUV6QixpQkFBVyxLQUFLLEtBQUssZ0JBQWdCO0FBQ25DLFlBQUksRUFBRSxRQUFTO0FBQ2YsY0FBTSxPQUFPLGVBQUFBLFFBQU8sS0FBSyxTQUFTLFFBQVEsR0FBRyxHQUFHLEVBQUUsT0FBTyxHQUFHLEVBQUUsT0FBTyxDQUFDO0FBQ3RFLFlBQUksT0FBTyxJQUFJO0FBQ2IsWUFBRSxVQUFVO0FBQ1osWUFBRSxNQUFNLEVBQUUsT0FBTyxLQUFLLElBQUksSUFBSSxPQUFPLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFDM0QsWUFBRSxLQUFLLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFDOUIsWUFBRSxZQUFZO0FBQ2Qsd0JBQWM7QUFBQSxRQUNoQixPQUFPO0FBQ0wsZ0NBQXNCO0FBQUEsUUFDeEI7QUFBQSxNQUNGO0FBRUEsVUFBSSxhQUFhLEdBQUc7QUFDbEIsb0JBQVksVUFBVTtBQUN0QixZQUFJLHVCQUF1QixLQUFLLENBQUMsS0FBSyx1QkFBdUI7QUFDM0QsZUFBSyx3QkFBd0I7QUFDN0IsZUFBSyxTQUFTO0FBQ2QsZUFBSyxVQUFVO0FBQ2YsZUFBSyxvQkFBb0IsR0FBRyxLQUFLLElBQUksS0FBSyxJQUFJLEVBQUUsR0FBRyxxQkFBcUIsU0FBUztBQUFBLFFBQ25GO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGdCQUFzQjtBQUM1QixpQkFBVyxLQUFLLEtBQUssZ0JBQWdCO0FBQ25DLFVBQUUsT0FBTyxRQUFRO0FBQUEsTUFDbkI7QUFDQSxXQUFLLGlCQUFpQixDQUFDO0FBQUEsSUFDekI7QUFBQSxJQUVRLG1CQUFtQixPQUFlLFVBQXdCO0FBQ2hFLFdBQUssWUFBWSxRQUFRLEtBQUs7QUFDOUIsV0FBSyxVQUFVLFFBQVEsUUFBUTtBQUFBLElBQ2pDO0FBQUEsSUFFUSxZQUFrQjtBQUN4QixZQUFNLE9BQU8sS0FBSyxjQUFjO0FBQ2hDLFdBQUssV0FBVyxRQUFRLFVBQVUsS0FBSyxNQUFNLGVBQWUsQ0FBQyxFQUFFO0FBQy9ELFdBQUssWUFBWSxRQUFRLElBQUksSUFBSSxFQUFFO0FBQ25DLFdBQUssY0FBYyxRQUFRLFFBQVEsS0FBSyxJQUFJLEtBQUssWUFBWSxHQUFHLEtBQUssTUFBTSxNQUFNLENBQUMsTUFBTSxLQUFLLE1BQU0sTUFBTSxFQUFFO0FBQzNHLFdBQUssWUFBWTtBQUFBLFFBQ2YsS0FBSyxjQUFjLGNBQWMsS0FBSyxjQUFjLFdBQVc7QUFBQSxNQUNqRTtBQUVBLFdBQUssYUFBYTtBQUNsQixXQUFLLGdCQUFnQixJQUFJO0FBQUEsSUFDM0I7QUFBQSxJQUVRLGdCQUFnQixNQUFvQjtBQUMxQyxVQUFJLENBQUMsS0FBSyxpQkFBaUIsQ0FBQyxLQUFLLFdBQVk7QUFDN0MsV0FBSyxjQUFjLE1BQU07QUFDekIsWUFBTSxJQUFJLEtBQUssV0FBVztBQUMxQixZQUFNLElBQUksS0FBSyxXQUFXO0FBQzFCLFlBQU0sT0FDSixRQUFRLElBQUksV0FBVyxTQUFTLElBQUksV0FBVyxTQUFTLElBQUksU0FBVztBQUN6RSxXQUFLLGNBQWMsVUFBVSxNQUFNLENBQUM7QUFDcEMsV0FBSyxjQUFjLGdCQUFnQixJQUFJLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxFQUFFO0FBQzdELFdBQUssY0FBYyxVQUFVLEtBQUssU0FBVSxDQUFDO0FBQzdDLFdBQUssY0FBYyxrQkFBa0IsSUFBSSxJQUFJLElBQUksSUFBSSxJQUFJLElBQUksRUFBRTtBQUFBLElBQ2pFO0FBQUEsSUFFUSxlQUFxQjtBQUMzQixVQUFJLENBQUMsS0FBSyxjQUFjLENBQUMsS0FBSyxnQkFBZ0IsQ0FBQyxLQUFLLFdBQVk7QUFDaEUsWUFBTSxLQUFLLEtBQUssV0FBVztBQUMzQixZQUFNLEtBQUssS0FBSyxXQUFXLElBQUk7QUFDL0IsWUFBTSxPQUFPLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxRQUFRLElBQUksQ0FBQztBQUNqRSxZQUFNLE9BQU87QUFFYixXQUFLLFdBQVcsTUFBTTtBQUN0QixXQUFLLFdBQVcsVUFBVSxTQUFVLElBQUk7QUFDeEMsV0FBSyxXQUFXLGdCQUFnQixLQUFLLE9BQU8sR0FBRyxLQUFLLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQztBQUMzRSxXQUFLLFdBQVcsVUFBVSxLQUFLLEtBQUssY0FBYyxXQUFXLFVBQVUsQ0FBQztBQUN4RSxXQUFLLFdBQVcsa0JBQWtCLEtBQUssT0FBTyxHQUFHLEtBQUssT0FBTyxHQUFHLE1BQU0sTUFBTSxDQUFDO0FBRTdFLFlBQU0sTUFBTSxLQUFLLGNBQWMsSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTSxLQUFLLFFBQVEsS0FBSyxHQUFHLENBQUM7QUFDM0UsV0FBSyxhQUFhLE1BQU07QUFDeEIsVUFBSSxNQUFNLE1BQU07QUFDZCxjQUFNLFlBQVksS0FBSyxjQUFjLFdBQVc7QUFDaEQsYUFBSyxhQUFhLFVBQVUsV0FBVyxDQUFDO0FBQ3hDLGFBQUssYUFBYTtBQUFBLFVBQ2hCLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDaEIsS0FBSyxPQUFPLElBQUk7QUFBQSxVQUNoQixLQUFLLElBQUksSUFBSSxPQUFPLEtBQUssR0FBRztBQUFBLFVBQzVCLE9BQU87QUFBQSxVQUNQO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxlQUFxQjtBQUMzQixZQUFNLFVBQW9CO0FBQUEsUUFDeEIsV0FBVyxLQUFLLElBQUksS0FBSyxTQUFTLFdBQVcsS0FBSyxLQUFLO0FBQUEsUUFDdkQsWUFBWSxLQUFLLElBQUksS0FBSyxTQUFTLFlBQVksS0FBSyxVQUFVO0FBQUEsUUFDOUQsa0JBQWtCLEtBQUssU0FBUyxtQkFBbUI7QUFBQSxNQUNyRDtBQUNBLFdBQUssVUFBVSw2QkFBNkIsT0FBTztBQUVuRCxXQUFLLE1BQU0sTUFBTSxnQkFBZ0I7QUFBQSxRQUMvQixPQUFPLEtBQUs7QUFBQSxRQUNaLGNBQWMsS0FBSztBQUFBLFFBQ25CLFlBQVksS0FBSyxNQUFNO0FBQUEsUUFDdkIsWUFBWSxLQUFLO0FBQUEsUUFDakIsVUFBVTtBQUFBLE1BQ1osQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGFBQWEsVUFBcUM7QUFDeEQsV0FBSyxPQUFPLFNBQVMsT0FBTyxTQUFTLE1BQU07QUFDM0MsV0FBSyxtQkFBbUI7QUFBQSxJQUMxQjtBQUFBLElBRVEsT0FBTyxHQUFXLEdBQWlCO0FBQ3pDLFlBQU0sVUFBVSxJQUFJLE9BQU8sSUFBSTtBQUUvQixVQUFJLEtBQUssUUFBUTtBQUNmLGFBQUssT0FBTyxRQUFRLEdBQUcsQ0FBQztBQUN4QixjQUFNLFdBQVcsS0FBSyxJQUFJLElBQUksTUFBTSxJQUFJO0FBQ3hDLGFBQUssT0FBTyxhQUFhLFVBQVUsUUFBUTtBQUFBLE1BQzdDO0FBRUEsWUFBTSxPQUFPLFVBQVUsS0FBSztBQUM1QixXQUFLLFVBQVUsS0FBSyxNQUFNLEtBQUssVUFBVSxPQUFPLEtBQUs7QUFDckQsV0FBSyxTQUFTLEtBQUssTUFBTSxLQUFLLFVBQVUsT0FBTyxLQUFLO0FBQ3BELFdBQUssWUFBWSxlQUFBQSxRQUFPLEtBQUssTUFBTSxJQUFJLEtBQUssTUFBTSxJQUFJO0FBRXRELFVBQUksS0FBSyxXQUFXO0FBQ2xCLGNBQU0sYUFBYSxLQUFLLElBQUssSUFBSSxPQUFRLE1BQU0sSUFBSTtBQUNuRCxhQUFLLFVBQVUsWUFBWSxHQUFHLEtBQUssV0FBVyxVQUFVLEtBQUssR0FBRztBQUNoRSxhQUFLLFVBQVUsUUFBUSxHQUFHLElBQUksSUFBSTtBQUNsQyxhQUFLLFVBQVUsYUFBYSxZQUFZLFVBQVU7QUFBQSxNQUNwRDtBQUdBLFVBQUksS0FBSyxlQUFlO0FBQ3RCLGFBQUssY0FBYyxNQUFNO0FBQ3pCLGNBQU0sVUFBVSxLQUFLLFdBQVcsVUFBVSxLQUFLO0FBQy9DLGFBQUssY0FBYyxVQUFVLFNBQVUsSUFBSTtBQUMzQyxhQUFLLGNBQWMsU0FBUyxHQUFHLFNBQVMsR0FBRyxJQUFJLE9BQU87QUFDdEQsYUFBSyxjQUFjLFVBQVUsVUFBVSxDQUFDO0FBQ3hDLGFBQUssY0FBYyxTQUFTLEdBQUcsU0FBUyxHQUFHLENBQUM7QUFDNUMsYUFBSyxjQUFjLFVBQVUsVUFBVSxDQUFDO0FBQ3hDLGFBQUssY0FBYyxTQUFTLEdBQUcsVUFBVSxHQUFHLEdBQUcsQ0FBQztBQUdoRCxhQUFLLGNBQWMsVUFBVSxLQUFLLFVBQVUsSUFBSTtBQUNoRCxtQkFBVyxVQUFVLENBQUMsS0FBSyxLQUFLLEdBQUcsSUFBSSxFQUFFLEdBQUc7QUFDMUMsZ0JBQU0sS0FBSyxLQUFLLFNBQVM7QUFDekIsZUFBSyxjQUFjLFlBQVksR0FBRyxJQUFJLEdBQUcsRUFBRTtBQUFBLFFBQzdDO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxhQUFhO0FBQ3BCLGFBQUssWUFBWSxNQUFNO0FBQ3ZCLGFBQUssWUFBWSxVQUFVLFNBQVUsSUFBSTtBQUN6QyxhQUFLLFlBQVksU0FBUyxHQUFHLEdBQUcsR0FBRyxJQUFJO0FBQ3ZDLGFBQUssWUFBWSxVQUFVLFVBQVUsQ0FBQztBQUN0QyxhQUFLLFlBQVksU0FBUyxHQUFHLE9BQU8sR0FBRyxHQUFHLENBQUM7QUFBQSxNQUM3QztBQUdBLFlBQU0sVUFBVSxVQUFVLEtBQUs7QUFDL0IsVUFBSSxLQUFLLFdBQVc7QUFDbEIsYUFBSyxVQUFVLFlBQVksVUFBVSxTQUFTLE1BQU07QUFDcEQsYUFBSyxVQUFVLFlBQVksU0FBUyxVQUFVLEtBQUssRUFBRTtBQUFBLE1BQ3ZEO0FBQ0EsVUFBSSxLQUFLLGNBQWM7QUFDckIsYUFBSyxhQUFhLFlBQVksVUFBVSxTQUFTLE1BQU07QUFDdkQsYUFBSyxhQUFhLFlBQVksU0FBUyxVQUFVLEtBQUssRUFBRTtBQUFBLE1BQzFEO0FBQ0EsVUFBSSxLQUFLLFlBQVk7QUFDbkIsYUFBSyxXQUFXLFlBQVksVUFBVSxTQUFTLE1BQU07QUFDckQsY0FBTSxLQUFLLFdBQVcsVUFBVSxNQUFNO0FBQ3RDLGFBQUssV0FBVyxZQUFZLElBQUksT0FBTyxDQUFDO0FBQUEsTUFDMUM7QUFFQSxVQUFJLEtBQUssWUFBWTtBQUNuQixhQUFLLFdBQVcsWUFBWSxVQUFVLFNBQVMsTUFBTTtBQUNyRCxhQUFLLFdBQVcsWUFBWSxJQUFJLE1BQU0sVUFBVSxLQUFLLEVBQUU7QUFBQSxNQUN6RDtBQUVBLFVBQUksS0FBSyxTQUFTO0FBQ2hCLGFBQUssUUFBUSxZQUFZLElBQUksSUFBSSxPQUFPLENBQUM7QUFDekMsYUFBSyxRQUFRLFNBQVMsVUFBVSxPQUFPLENBQUM7QUFBQSxNQUMxQztBQUNBLFVBQUksS0FBSyxTQUFTO0FBQ2hCLGFBQUssUUFBUSxZQUFZLEtBQUssVUFBVSxNQUFNLE1BQU0sT0FBTyxDQUFDO0FBQzVELGFBQUssUUFBUSxTQUFTLFVBQVUsT0FBTyxDQUFDO0FBQUEsTUFDMUM7QUFHQSxZQUFNLFVBQVUsUUFBUSxVQUFVLEtBQUs7QUFDdkMsWUFBTSxVQUFVLEtBQUssSUFBSSxJQUFJLElBQUksVUFBVSxNQUFNLEdBQUc7QUFDcEQsWUFBTSxVQUFVLFVBQVUsS0FBSztBQUMvQixVQUFJLEtBQUssVUFBVTtBQUNqQixhQUFLLFNBQVMsTUFBTTtBQUNwQixhQUFLLFNBQVMsVUFBVSxTQUFVLElBQUk7QUFDdEMsYUFBSyxTQUFTLGdCQUFnQixJQUFJLElBQUksVUFBVSxHQUFHLFVBQVUsVUFBVSxHQUFHLFNBQVMsU0FBUyxFQUFFO0FBQzlGLGFBQUssU0FBUyxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQ3pDLGFBQUssU0FBUyxrQkFBa0IsSUFBSSxJQUFJLFVBQVUsR0FBRyxVQUFVLFVBQVUsR0FBRyxTQUFTLFNBQVMsRUFBRTtBQUFBLE1BQ2xHO0FBQ0EsVUFBSSxLQUFLLFlBQVk7QUFDbkIsYUFBSyxXQUFXLFlBQVksVUFBVSxTQUFTLE1BQU07QUFDckQsYUFBSyxXQUFXLFlBQVksSUFBSSxHQUFHLFdBQVcsVUFBVSxJQUFJLEVBQUU7QUFBQSxNQUNoRTtBQUNBLFVBQUksS0FBSyxVQUFVO0FBQ2pCLGFBQUssU0FBUyxZQUFZLFVBQVUsU0FBUyxNQUFNO0FBQ25ELGFBQUssU0FBUyxZQUFZLElBQUksR0FBRyxXQUFXLFVBQVUsSUFBSSxHQUFHO0FBQUEsTUFDL0Q7QUFHQSxZQUFNLE9BQU8sS0FBSyxVQUFVLEtBQUs7QUFDakMsVUFBSSxLQUFLLFVBQVU7QUFDakIsYUFBSyxTQUFTLFlBQVksSUFBSSxLQUFLLFVBQVUsS0FBSyxLQUFLLElBQUk7QUFDM0QsYUFBSyxTQUFTLFNBQVMsVUFBVSxPQUFPLENBQUM7QUFBQSxNQUMzQztBQUNBLFVBQUksS0FBSyxVQUFVO0FBQ2pCLGFBQUssU0FBUyxZQUFZLElBQUksS0FBSyxVQUFVLE1BQU0sTUFBTSxJQUFJO0FBQzdELGFBQUssU0FBUyxTQUFTLFVBQVUsT0FBTyxDQUFDO0FBQUEsTUFDM0M7QUFDQSxVQUFJLEtBQUssaUJBQWlCO0FBQ3hCLGFBQUssZ0JBQWdCLFdBQVcsQ0FBQyxPQUFPO0FBQ3hDLGFBQUssZ0JBQWdCLFlBQVksSUFBSSxHQUFHLElBQUksRUFBRTtBQUFBLE1BQ2hEO0FBRUEsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFlBQU0sT0FBTyxPQUFPLGNBQWMsY0FBYyxVQUFVLGNBQWMsSUFBSTtBQUM1RSxVQUFJLENBQUMsS0FBTTtBQUNYLFlBQU0sTUFBTSxLQUFLLENBQUM7QUFDbEIsVUFBSSxDQUFDLElBQUs7QUFFVixZQUFNLFFBQVEsSUFBSSxLQUFLLENBQUMsS0FBSyxLQUFLLFFBQVEsUUFBUSxJQUFJLFFBQVEsRUFBRSxHQUFHLE9BQU87QUFDMUUsWUFBTSxTQUFTLElBQUksS0FBSyxDQUFDLEtBQUssS0FBSyxPQUFPLFFBQVEsSUFBSSxRQUFRLEVBQUUsR0FBRyxPQUFPO0FBQzFFLFlBQU0sT0FBTyxRQUFRLElBQUksUUFBUSxDQUFDLEdBQUcsT0FBTztBQUM1QyxZQUFNLE9BQU8sUUFBUSxJQUFJLFFBQVEsQ0FBQyxHQUFHLE9BQU87QUFDNUMsWUFBTSxPQUFPLFFBQVEsSUFBSSxRQUFRLENBQUMsR0FBRyxPQUFPO0FBRTVDLFVBQUksUUFBUSxDQUFDLEtBQUssWUFBYSxNQUFLLFdBQVcsRUFBRTtBQUNqRCxVQUFJLFNBQVMsQ0FBQyxLQUFLLGFBQWMsTUFBSyxXQUFXLENBQUM7QUFDbEQsVUFBSSxRQUFRLENBQUMsS0FBSyxTQUFVLE1BQUssV0FBVyxLQUFLLGtCQUFrQjtBQUNuRSxVQUFJLFFBQVEsQ0FBQyxLQUFLLFNBQVUsTUFBSyxhQUFhO0FBQzlDLFVBQUksUUFBUSxDQUFDLEtBQUssWUFBWSxLQUFLLFVBQVUsV0FBVztBQUN0RCxhQUFLLGFBQWEsTUFBTTtBQUN4QixvQkFBWSxVQUFVLEtBQUs7QUFDM0IsYUFBSyxtQkFBbUI7QUFBQSxNQUMxQjtBQUVBLFdBQUssY0FBYztBQUNuQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxXQUFXO0FBQ2hCLFdBQUssV0FBVztBQUNoQixXQUFLLFdBQVc7QUFBQSxJQUNsQjtBQUFBLElBRU8sZUFBZSxJQUFrQjtBQUN0QyxVQUFJLEtBQUssU0FBVTtBQUduQixZQUFNLFVBQVUsS0FBSyxVQUFVLGFBQWEsS0FBSyxLQUFLLGNBQWMsS0FBSztBQUN6RSxXQUFLLFdBQVcsVUFBVTtBQUMxQixVQUFJLEtBQUssT0FBUSxNQUFLLE9BQU8sZ0JBQWdCLEtBQUs7QUFFbEQsVUFBSSxLQUFLLFdBQVc7QUFDbEIsYUFBSyxVQUFVLGdCQUFnQixLQUFLLFVBQVU7QUFDOUMsWUFBSSxLQUFLLGFBQWE7QUFDcEIsZUFBSyxvQkFBb0IsS0FBSztBQUM5QixlQUFLLFVBQVUsU0FBUyxJQUFJO0FBQzVCLGdCQUFNLGFBQWEsS0FBSyxXQUFXLEtBQUssTUFBTSxTQUFTLE1BQU0sS0FBSztBQUNsRSxlQUFLLFVBQVUsSUFBSSxhQUFhLEtBQUssSUFBSSxLQUFLLElBQUksS0FBSyxnQkFBZ0IsQ0FBQyxJQUFJO0FBQUEsUUFDOUUsT0FBTztBQUNMLGVBQUssVUFBVSxTQUFTLElBQUk7QUFBQSxRQUM5QjtBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssWUFBWTtBQUNuQixZQUFJLEtBQUssYUFBYTtBQUNwQixlQUFLLGlCQUFpQjtBQUN0QixlQUFLLFdBQVcsU0FBUyxJQUFJO0FBQzdCLGVBQUssV0FBVyxNQUFNO0FBQ3RCLGdCQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLGdCQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLG1CQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixrQkFBTSxLQUFLLEtBQUssTUFBTSxJQUFJO0FBQzFCLGtCQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssZ0JBQWdCLE1BQU0sSUFBSSxHQUFHLElBQUk7QUFDNUQsaUJBQUssV0FBVyxVQUFVLElBQUksTUFBTSxJQUFJLFdBQVcsVUFBVSxJQUFJO0FBQ2pFLGlCQUFLLFdBQVcsYUFBYSxJQUFJLElBQUksS0FBSyxLQUFLLEtBQUssTUFBTSxHQUFHLEtBQUssS0FBSyxNQUFNLENBQUM7QUFBQSxVQUNoRjtBQUFBLFFBQ0YsT0FBTztBQUNMLGVBQUssV0FBVyxTQUFTLENBQUM7QUFBQSxRQUM1QjtBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssVUFBVSxXQUFXO0FBQzVCLGFBQUssYUFBYTtBQUNsQixZQUFJLEtBQUssYUFBYSxHQUFHO0FBQ3ZCLGVBQUssa0JBQWtCO0FBQ3ZCLGVBQUssWUFBWSxLQUFLLGNBQWMsTUFBTTtBQUFBLFFBQzVDO0FBQUEsTUFDRjtBQUVBLGVBQVMsSUFBSSxLQUFLLGVBQWUsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ3hELGNBQU0sSUFBSSxLQUFLLGVBQWUsQ0FBQztBQUMvQixVQUFFLGFBQWEsS0FBSztBQUNwQixVQUFFLE9BQU8sS0FBSyxFQUFFLEtBQUs7QUFDckIsVUFBRSxPQUFPLE1BQU0sRUFBRSxLQUFLLEtBQUssSUFBSSxFQUFFLFNBQVMsSUFBSSxNQUFNO0FBQ3BELFVBQUUsT0FBTyxTQUFTLEVBQUUsV0FBVztBQUMvQixZQUFJLEVBQUUsU0FBUztBQUNiLFlBQUUsT0FBTyxRQUFRLEtBQUssSUFBSSxHQUFHLEVBQUUsT0FBTyxRQUFRLEtBQUssR0FBRztBQUFBLFFBQ3hEO0FBQ0EsWUFDRSxFQUFFLE9BQU8sSUFBSSxLQUFLLE1BQU0sUUFBUSxNQUNoQyxFQUFFLE9BQU8sSUFBSSxRQUNiLEVBQUUsT0FBTyxJQUFJLE9BQ2IsRUFBRSxPQUFPLElBQUksS0FBSyxNQUFNLFNBQVMsTUFDakMsRUFBRSxPQUFPLFNBQVMsTUFDbEI7QUFDQSxZQUFFLE9BQU8sUUFBUTtBQUNqQixlQUFLLGVBQWUsT0FBTyxHQUFHLENBQUM7QUFBQSxRQUNqQztBQUFBLE1BQ0Y7QUFHQSxVQUFJLEtBQUssVUFBVSxZQUFZO0FBQzdCLGFBQUssZ0JBQWdCO0FBQ3JCLGNBQU0sSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTSxLQUFLLGVBQWUsS0FBSyxJQUFJLEtBQUssS0FBSyxhQUFhLEdBQUcsR0FBRyxDQUFDO0FBQ3ZGLGNBQU0sTUFBTSxlQUFBQSxRQUFPLEtBQUssT0FBTyxLQUFLLGFBQWEsS0FBSyxXQUFXLENBQUM7QUFDbEUsY0FBTSxNQUFNLEtBQUssSUFBSSxJQUFJLEtBQUssS0FBSyxTQUFTO0FBRTVDLFlBQUksS0FBSyxVQUFXLE1BQUssVUFBVSxJQUFJO0FBQ3ZDLFlBQUksS0FBSyxhQUFjLE1BQUssYUFBYSxJQUFJLE1BQU07QUFDbkQsWUFBSSxLQUFLLFlBQWEsTUFBSyxZQUFZLElBQUksTUFBTSxNQUFNO0FBR3ZELGlCQUFTLElBQUksR0FBRyxJQUFJLEtBQUssWUFBWSxRQUFRLEtBQUs7QUFDaEQsY0FBSSxJQUFJLEtBQUssaUJBQWlCLE9BQU8sS0FBSyxZQUFZLENBQUMsRUFBRSxVQUFVLEdBQUc7QUFFcEUsZ0JBQUksQ0FBQyxLQUFLLGdCQUFnQixPQUFPLEtBQUssWUFBWSxHQUFJO0FBQ3RELGlCQUFLLGVBQWUsQ0FBQztBQUFBLFVBQ3ZCO0FBQUEsUUFDRjtBQUVBLFlBQUksS0FBSyxHQUFHO0FBQ1YsY0FBSSxLQUFLLGNBQWM7QUFDckIsaUJBQUssb0JBQW9CO0FBQUEsVUFDM0IsT0FBTztBQUNMLGlCQUFLLG9CQUFvQjtBQUFBLFVBQzNCO0FBQUEsUUFDRjtBQUFBLE1BQ0YsV0FBVyxLQUFLLFVBQVUsWUFBWTtBQUNwQyxhQUFLLGlCQUFpQjtBQUN0QixZQUFJLEtBQUssaUJBQWlCLEdBQUc7QUFDM0IsY0FBSSxLQUFLLFlBQVksS0FBSyxLQUFLLE1BQU0sUUFBUTtBQUMzQyxpQkFBSyxhQUFhO0FBQUEsVUFDcEIsT0FBTztBQUNMLGlCQUFLLFNBQVMsS0FBSyxZQUFZLENBQUM7QUFBQSxVQUNsQztBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRU8sT0FBTyxPQUFlLE9BQXFCO0FBQ2hELFdBQUssWUFBWTtBQUNqQixZQUFNLEtBQUssS0FBSyxJQUFJLE9BQU8sRUFBRSxJQUFJO0FBQ2pDLFdBQUssZUFBZSxFQUFFO0FBQ3RCLFdBQUssZUFBZTtBQUFBLElBQ3RCO0FBQUEsSUFFTyxzQkFBc0IsUUFBd0I7QUFDbkQsVUFBSSxLQUFLLFVBQVUsVUFBVztBQUM5QixXQUFLLGVBQWUsSUFBSSxJQUFJLE1BQU07QUFDbEMsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxlQUFlO0FBQUEsSUFDdEI7QUFBQSxJQUVRLGlCQUF1QjtBQUM3QixVQUFJLENBQUMsT0FBTyxLQUFNO0FBQ2xCLFlBQU0sT0FBTyxLQUFLLGdCQUFnQjtBQUNsQyxhQUFPLEtBQUssUUFBUTtBQUFBLFFBQ2xCLFFBQVE7QUFBQSxRQUNSLE9BQU8sS0FBSztBQUFBLFFBQ1osT0FBTztBQUFBLFFBQ1AsUUFBUSxLQUFLO0FBQUEsUUFDYixZQUFZLEtBQUs7QUFBQSxRQUNqQixZQUFZLEtBQUssY0FBYztBQUFBLFFBQy9CLE9BQU8sS0FBSztBQUFBLFFBQ1osYUFBYSxLQUFLO0FBQUEsUUFDbEIsV0FBVyxLQUFLO0FBQUEsUUFDaEIsWUFBWSxLQUFLLE1BQU07QUFBQSxRQUN2QixjQUFjLEtBQUs7QUFBQSxRQUNuQixhQUFhLE1BQU0sUUFBUTtBQUFBLFFBQzNCLGNBQWMsTUFBTSxVQUFVLENBQUM7QUFBQSxRQUMvQixjQUFjLE1BQU0sS0FBSyxLQUFLLFlBQVksRUFBRSxLQUFLLENBQUMsR0FBRyxNQUFNLElBQUksQ0FBQztBQUFBLFFBQ2hFLE9BQU8sS0FBSztBQUFBLFFBQ1osUUFBUTtBQUFBLFVBQ04sR0FBRyxLQUFLLE1BQU0sS0FBSyxXQUFXLEtBQUssQ0FBQztBQUFBLFVBQ3BDLEdBQUcsS0FBSyxNQUFNLEtBQUssV0FBVyxLQUFLLENBQUM7QUFBQSxVQUNwQyxNQUFNLEtBQUs7QUFBQSxRQUNiO0FBQUEsTUFDRjtBQUNBLGFBQU8sS0FBSyxjQUFjLENBQUMsV0FBcUIsS0FBSyxzQkFBc0IsTUFBTTtBQUNqRixhQUFPLEtBQUssZUFBZSxNQUFNLEtBQUssYUFBYTtBQUFBLElBQ3JEO0FBQUEsRUFDRjs7O0FFam9EQSxNQUFBQyxpQkFBbUI7QUFhWixNQUFNLGVBQU4sY0FBMkIsZUFBQUMsUUFBTyxNQUFNO0FBQUEsSUFDckM7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUVBLFVBQXVCO0FBQUEsTUFDN0IsT0FBTztBQUFBLE1BQ1AsY0FBYztBQUFBLE1BQ2QsWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osVUFBVSxFQUFFLFdBQVcsR0FBRyxZQUFZLEdBQUcsa0JBQWtCLEVBQUU7QUFBQSxJQUMvRDtBQUFBLElBQ1EsYUFBYTtBQUFBLElBQ2IsVUFBVTtBQUFBLElBRWxCLGNBQWM7QUFDWixZQUFNLGNBQWM7QUFBQSxJQUN0QjtBQUFBLElBRU8sS0FBSyxNQUFtQztBQUM3QyxXQUFLLGFBQWE7QUFDbEIsV0FBSyxVQUFVO0FBQ2YsV0FBSyxVQUFVO0FBQUEsUUFDYixPQUFPLE1BQU0sU0FBUztBQUFBLFFBQ3RCLGNBQWMsTUFBTSxnQkFBZ0I7QUFBQSxRQUNwQyxZQUFZLE1BQU0sY0FBYztBQUFBLFFBQ2hDLFlBQVksTUFBTSxjQUFjO0FBQUEsUUFDaEMsVUFBVSxNQUFNLFlBQVksRUFBRSxXQUFXLEdBQUcsWUFBWSxHQUFHLGtCQUFrQixFQUFFO0FBQUEsTUFDakY7QUFBQSxJQUNGO0FBQUEsSUFFTyxTQUFlO0FBQ3BCLFlBQU0sRUFBRSxPQUFPLE9BQU8sSUFBSSxLQUFLO0FBRS9CLGtCQUFZLFlBQVk7QUFFeEIsV0FBSyxTQUFTLEtBQUssSUFBSSxXQUFXLEdBQUcsR0FBRyxPQUFPLFFBQVEsZUFBZSxFQUFFLFVBQVUsR0FBRyxDQUFDO0FBQ3RGLFdBQUssWUFBWSxLQUFLLElBQ25CLFdBQVcsR0FBRyxRQUFRLE9BQU8sUUFBUSxhQUFhLEVBQ2xELFVBQVUsR0FBRyxDQUFDLEVBQ2QsU0FBUyxJQUFJO0FBRWhCLFlBQU0sUUFBUSxLQUFLLFNBQVMsT0FBTyw0QkFBNEIsSUFDM0QsK0JBQ0E7QUFDSixXQUFLLFlBQVksS0FBSyxJQUFJLE9BQU8sR0FBRyxHQUFHLEtBQUssRUFBRSxTQUFTLEVBQUU7QUFDekQsbUJBQWEsTUFBTSxLQUFLLFdBQVcsb0JBQW9CLEVBQUUsZUFBZSxJQUFJLENBQUM7QUFFN0UsV0FBSyxnQkFBZ0IsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDLEVBQUUsU0FBUyxFQUFFO0FBQ3pELFdBQUssU0FBUyxLQUFLLElBQUksU0FBUztBQUNoQyxXQUFLLGNBQWMsSUFBSSxLQUFLLE1BQU07QUFFbEMsWUFBTSxNQUFNLEtBQUssTUFBTyxLQUFLLFFBQVEsZUFBZSxLQUFLLElBQUksR0FBRyxLQUFLLFFBQVEsVUFBVSxJQUFLLEdBQUc7QUFDL0YsWUFBTSxXQUNKLE9BQU8sS0FBSywyQkFBMkIsT0FBTyxLQUFLLHNCQUFzQjtBQUUzRSxXQUFLLFlBQVksS0FBSyxJQUNuQixLQUFLLEdBQUcsS0FBSyxVQUFVO0FBQUEsUUFDdEIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFFBQ1IsaUJBQWlCO0FBQUEsTUFDbkIsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixXQUFLLFlBQVksS0FBSyxJQUNuQixLQUFLLEdBQUcsS0FBSyxHQUFHLEtBQUssUUFBUSxNQUFNLGVBQWUsQ0FBQyxRQUFRO0FBQUEsUUFDMUQsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLFFBQ1AsUUFBUTtBQUFBLFFBQ1IsaUJBQWlCO0FBQUEsTUFDbkIsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixXQUFLLFlBQVksS0FBSyxJQUNuQjtBQUFBLFFBQ0M7QUFBQSxRQUNBO0FBQUEsUUFDQSxhQUFhLEtBQUssUUFBUSxZQUFZLElBQUksS0FBSyxRQUFRLFVBQVUsS0FBSyxHQUFHLDhCQUF5QixLQUFLLFFBQVEsVUFBVTtBQUFBLFFBQ3pIO0FBQUEsVUFDRSxZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixPQUFPO0FBQUEsVUFDUCxRQUFRO0FBQUEsVUFDUixpQkFBaUI7QUFBQSxVQUNqQixPQUFPO0FBQUEsUUFDVDtBQUFBLE1BQ0YsRUFDQyxVQUFVLEdBQUc7QUFFaEIsV0FBSyxXQUFXLEtBQUssSUFDbEI7QUFBQSxRQUNDO0FBQUEsUUFDQTtBQUFBLFFBQ0Esa0JBQWtCLEtBQUssUUFBUSxTQUFTLFVBQVUsZUFBZSxDQUFDO0FBQUEsUUFDbEU7QUFBQSxVQUNFLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLE9BQU87QUFBQSxVQUNQLFFBQVE7QUFBQSxVQUNSLGlCQUFpQjtBQUFBLFFBQ25CO0FBQUEsTUFDRixFQUNDLFVBQVUsR0FBRztBQUVoQixXQUFLLGNBQWMsSUFBSSxDQUFDLEtBQUssV0FBVyxLQUFLLFdBQVcsS0FBSyxXQUFXLEtBQUssUUFBUSxDQUFDO0FBR3RGLFdBQUssZUFBZSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUMsRUFBRSxTQUFTLEVBQUU7QUFDeEQsWUFBTSxLQUFLO0FBQ1gsWUFBTSxLQUFLO0FBQ1gsWUFBTSxNQUFNLEtBQUssSUFDZCxTQUFTLEVBQ1QsVUFBVSxVQUFVLENBQUMsRUFDckIsZ0JBQWdCLENBQUMsS0FBSyxHQUFHLENBQUMsS0FBSyxHQUFHLElBQUksSUFBSSxFQUFFLEVBQzVDLFVBQVUsR0FBRyxVQUFVLENBQUMsRUFDeEIsa0JBQWtCLENBQUMsS0FBSyxHQUFHLENBQUMsS0FBSyxHQUFHLElBQUksSUFBSSxFQUFFO0FBQ2pELFlBQU0sT0FBTyxLQUFLLElBQ2YsS0FBSyxHQUFHLEdBQUcsY0FBYztBQUFBLFFBQ3hCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFDaEIsV0FBSyxhQUFhLElBQUksQ0FBQyxLQUFLLElBQUksQ0FBQztBQUNqQyxXQUFLLGFBQWEsUUFBUSxJQUFJLEVBQUUsRUFBRSxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDeEUsV0FBSyxhQUFhLEdBQUcsZUFBZSxNQUFNLEtBQUssVUFBVSxDQUFDO0FBRTFELFdBQUssTUFBTSxVQUFVLEdBQUcsaUJBQWlCLE1BQU0sS0FBSyxVQUFVLENBQUM7QUFDL0QsV0FBSyxNQUFNLFVBQVUsR0FBRyxpQkFBaUIsTUFBTSxLQUFLLFVBQVUsQ0FBQztBQUUvRCxXQUFLLE9BQU8sT0FBTyxNQUFNO0FBQ3pCLFdBQUssTUFBTSxHQUFHLFVBQVUsS0FBSyxjQUFjLElBQUk7QUFDL0MsV0FBSyxPQUFPLEtBQUssWUFBWSxNQUFNO0FBQ2pDLGFBQUssTUFBTSxJQUFJLFVBQVUsS0FBSyxjQUFjLElBQUk7QUFBQSxNQUNsRCxDQUFDO0FBRUQsV0FBSyxlQUFlO0FBQUEsSUFDdEI7QUFBQSxJQUVRLFlBQWtCO0FBQ3hCLFVBQUksS0FBSyxXQUFZO0FBQ3JCLFdBQUssYUFBYTtBQUNsQixrQkFBWSxPQUFPO0FBQ25CLFdBQUssTUFBTSxNQUFNLGVBQWUsRUFBRSxVQUFVLEtBQUssUUFBUSxTQUFTLENBQUM7QUFBQSxJQUNyRTtBQUFBLElBRVEsYUFBYSxVQUFxQztBQUN4RCxXQUFLLE9BQU8sU0FBUyxPQUFPLFNBQVMsTUFBTTtBQUFBLElBQzdDO0FBQUEsSUFFUSxPQUFPLEdBQVcsR0FBaUI7QUFDekMsWUFBTSxVQUFVLElBQUksT0FBTyxJQUFJO0FBRS9CLFVBQUksS0FBSyxRQUFRO0FBQ2YsYUFBSyxPQUFPLFFBQVEsR0FBRyxDQUFDO0FBQ3hCLGNBQU0sSUFBSSxLQUFLLElBQUksSUFBSSxNQUFNLElBQUk7QUFDakMsYUFBSyxPQUFPLGFBQWEsR0FBRyxDQUFDO0FBQUEsTUFDL0I7QUFDQSxVQUFJLEtBQUssV0FBVztBQUNsQixjQUFNLEtBQUssS0FBSyxJQUFLLElBQUksT0FBUSxNQUFNLEdBQUc7QUFDMUMsYUFBSyxVQUFVLFlBQVksR0FBRyxDQUFDO0FBQy9CLGFBQUssVUFBVSxRQUFRLEdBQUcsSUFBSSxJQUFJO0FBQ2xDLGFBQUssVUFBVSxhQUFhLElBQUksRUFBRTtBQUFBLE1BQ3BDO0FBRUEsWUFBTSxRQUFRLEtBQUssSUFBSSxJQUFJLElBQUksVUFBVSxNQUFNLEdBQUc7QUFDbEQsWUFBTSxRQUFRLFVBQVUsTUFBTTtBQUM5QixVQUFJLEtBQUssZUFBZTtBQUN0QixhQUFLLGNBQWMsWUFBWSxJQUFJLEdBQUcsS0FBSyxVQUFVLE9BQU8sSUFBSTtBQUFBLE1BQ2xFO0FBQ0EsVUFBSSxLQUFLLFFBQVE7QUFDZixhQUFLLE9BQU8sTUFBTTtBQUNsQixhQUFLLE9BQU8sVUFBVSxTQUFVLEdBQUc7QUFDbkMsYUFBSyxPQUFPLGdCQUFnQixDQUFDLFFBQVEsR0FBRyxDQUFDLFFBQVEsR0FBRyxPQUFPLE9BQU8sRUFBRTtBQUNwRSxhQUFLLE9BQU8sVUFBVSxHQUFHLFVBQVUsQ0FBQztBQUNwQyxhQUFLLE9BQU8sa0JBQWtCLENBQUMsUUFBUSxHQUFHLENBQUMsUUFBUSxHQUFHLE9BQU8sT0FBTyxFQUFFO0FBQUEsTUFDeEU7QUFFQSxVQUFJLEtBQUssYUFBYSxLQUFLLGFBQWEsS0FBSyxhQUFhLEtBQUssVUFBVTtBQUN2RSxhQUFLLFVBQVUsWUFBWSxVQUFVLFNBQVMsTUFBTSxFQUFFLEtBQUssVUFBVSxNQUFNLEdBQUc7QUFDOUUsYUFBSyxVQUFVLFlBQVksVUFBVSxTQUFTLE1BQU0sRUFBRSxLQUFLLFVBQVUsTUFBTSxHQUFHO0FBQzlFLGFBQUssVUFDRixZQUFZLFVBQVUsU0FBUyxNQUFNLEVBQ3JDLGlCQUFpQixRQUFRLEVBQUUsRUFDM0IsS0FBSyxVQUFVLEtBQUssRUFBRTtBQUN6QixhQUFLLFNBQVMsWUFBWSxVQUFVLFNBQVMsTUFBTSxFQUFFLEtBQUssVUFBVSxLQUFLLEVBQUU7QUFBQSxNQUM3RTtBQUVBLFVBQUksS0FBSyxjQUFjO0FBQ3JCLGFBQUssYUFBYSxZQUFZLElBQUksR0FBRyxLQUFLLFVBQVUsTUFBTSxLQUFLO0FBQy9ELGFBQUssYUFBYSxTQUFTLFVBQVUsT0FBTyxDQUFDO0FBQUEsTUFDL0M7QUFFQSxVQUFJLEtBQUssV0FBVztBQUNsQixjQUFNLFlBQVksZUFBQUEsUUFBTyxLQUFLLE1BQU0sSUFBSSxLQUFLLE1BQU0sSUFBSTtBQUN2RCxxQkFBYSxNQUFNLEtBQUssV0FBVyxvQkFBb0I7QUFBQSxVQUNyRCxlQUFlO0FBQUEsVUFDZixPQUFPO0FBQUEsUUFDVCxDQUFDO0FBQ0QsYUFBSyxVQUFVLFlBQVksS0FBSyxJQUFJLElBQUksSUFBSSxJQUFJLEdBQUcsSUFBSSxFQUFFO0FBQUEsTUFDM0Q7QUFBQSxJQUNGO0FBQUEsSUFFTyxPQUFPLE9BQWUsT0FBcUI7QUFDaEQsWUFBTSxLQUFLLEtBQUssSUFBSSxPQUFPLEVBQUUsSUFBSTtBQUNqQyxXQUFLLFdBQVcsS0FBSztBQUNyQixVQUFJLEtBQUssT0FBUSxNQUFLLE9BQU8sZ0JBQWdCLEtBQUs7QUFDbEQsVUFBSSxLQUFLLFVBQVcsTUFBSyxVQUFVLGdCQUFnQixLQUFLLFVBQVU7QUFBQSxJQUNwRTtBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFVBQUksQ0FBQyxPQUFPLEtBQU07QUFDbEIsYUFBTyxLQUFLLFFBQVE7QUFBQSxRQUNsQixRQUFRO0FBQUEsUUFDUixPQUFPLEtBQUssUUFBUTtBQUFBLFFBQ3BCLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLFlBQVksS0FBSyxRQUFRO0FBQUEsUUFDekIsWUFBWTtBQUFBLFFBQ1osT0FBTztBQUFBLFFBQ1AsYUFBYTtBQUFBLFFBQ2IsV0FBVyxLQUFLLFFBQVE7QUFBQSxRQUN4QixZQUFZLEtBQUssUUFBUTtBQUFBLFFBQ3pCLGNBQWMsS0FBSyxRQUFRO0FBQUEsUUFDM0IsYUFBYTtBQUFBLFFBQ2IsY0FBYyxDQUFDO0FBQUEsUUFDZixjQUFjLENBQUM7QUFBQSxRQUNmLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxVQUNOLEdBQUcsS0FBSyxNQUFNLEtBQUssV0FBVyxLQUFLLENBQUM7QUFBQSxVQUNwQyxHQUFHLEtBQUssTUFBTSxLQUFLLFdBQVcsS0FBSyxDQUFDO0FBQUEsVUFDcEMsTUFBTTtBQUFBLFFBQ1I7QUFBQSxNQUNGO0FBQ0EsYUFBTyxLQUFLLGNBQWMsTUFBTSxLQUFLLFVBQVU7QUFBQSxJQUNqRDtBQUFBLEVBQ0Y7OztBVC9QQSxXQUFTLCtCQUErQixNQUF5QjtBQUMvRCxVQUFNLFFBQVMsS0FBSyxVQUNoQjtBQUNKLFVBQU0sWUFBWSxPQUFPLFVBQVUscUJBQXFCO0FBQ3hELFVBQU0sV0FBVyxPQUFPLFVBQVUsb0JBQW9CO0FBQ3RELFFBQUksQ0FBQyxhQUFhLENBQUMsWUFBWSxTQUFTLGlCQUFrQjtBQUMxRCxhQUFTLG1CQUFtQjtBQUM1QixVQUFNLFVBQVUsU0FBUztBQUN6QixhQUFTLE1BQU0sU0FBcUIsS0FBVSxJQUFTLElBQVM7QUFDOUQsY0FBUSxLQUFLLE1BQU0sS0FBSyxJQUFJLEVBQUU7QUFDOUIsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFFBQVEsR0FBRyxRQUFRO0FBQ3pCLFlBQU0sV0FDSixDQUFDLEdBQUcsYUFDSixPQUFPLFVBQVUsZUFBQUMsUUFBTyxTQUFTLFNBQVMsVUFDMUMsT0FBTyxVQUFVLGVBQUFBLFFBQU8sU0FBUyxTQUFTLFVBQzFDLEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTztBQUNYLGdCQUFVLGVBQWUsWUFBWSxDQUFDO0FBQ3RDLFVBQUksVUFBVTtBQUNaLGNBQU0sSUFBSSxLQUFLLFNBQVM7QUFDeEIsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsTUFBTSxTQUF1QztBQUFBLElBQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsT0FBTyxPQUFPO0FBQUEsSUFDZCxRQUFRLE9BQU87QUFBQSxJQUNmLGlCQUFpQjtBQUFBLElBQ2pCLE9BQU87QUFBQSxNQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxJQUMzQjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsY0FBYztBQUFBLElBQ2hCO0FBQUEsSUFDQSxXQUFXO0FBQUEsTUFDVCxVQUFVLENBQUMsU0FBUztBQUNsQix1Q0FBK0IsSUFBSTtBQUNuQyxjQUFNLFNBQVMsS0FBSztBQUNwQixZQUFJLFFBQVE7QUFDVixpQkFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxjQUFFLGVBQWU7QUFBQSxVQUNuQixDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQSxPQUFPLENBQUMsV0FBVyxZQUFZLGFBQWEsWUFBWTtBQUFBLEVBQzFEO0FBRUEsTUFBTSxhQUFhLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFFekMsU0FBTyxPQUFPO0FBQUEsSUFDWixPQUFPO0FBQUEsTUFDTCxRQUFRO0FBQUEsTUFDUixPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxRQUFRO0FBQUEsTUFDUixZQUFZO0FBQUEsTUFDWixZQUFZO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxhQUFhO0FBQUEsTUFDYixXQUFXO0FBQUEsTUFDWCxZQUFZO0FBQUEsTUFDWixjQUFjO0FBQUEsTUFDZCxhQUFhO0FBQUEsTUFDYixjQUFjLENBQUM7QUFBQSxNQUNmLGNBQWMsQ0FBQztBQUFBLE1BQ2YsT0FBTztBQUFBLE1BQ1AsUUFBUSxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsTUFBTSxrQkFBa0I7QUFBQSxJQUNoRDtBQUFBLElBQ0EsSUFBSSxTQUFpQjtBQUNuQixZQUFNLFNBQVMsV0FBVyxNQUFNLFNBQVMsYUFBYTtBQUN0RCxVQUFJLFVBQVUsV0FBVyxNQUFNLFNBQVMsYUFBYSxHQUFHO0FBQ3RELGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssV0FBVyxJQUFJLEdBQUcsQ0FBQztBQUN2RCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsaUJBQU8sZUFBZSxFQUFFO0FBQUEsUUFDMUI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0EsUUFBUTtBQUNOLGlCQUFXLE1BQU0sVUFBVSxJQUFJLEVBQUUsUUFBUSxDQUFDLE1BQU0sRUFBRSxNQUFNLE1BQU0sQ0FBQztBQUFBLElBQ2pFO0FBQUEsSUFDQSxTQUFTO0FBQ1AsaUJBQVcsTUFBTSxVQUFVLEtBQUssRUFBRSxRQUFRLENBQUMsTUFBTTtBQUMvQyxZQUFJLEVBQUUsTUFBTSxTQUFTLEVBQUcsR0FBRSxNQUFNLE9BQU87QUFBQSxNQUN6QyxDQUFDO0FBQUEsSUFDSDtBQUFBLEVBQ0Y7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
