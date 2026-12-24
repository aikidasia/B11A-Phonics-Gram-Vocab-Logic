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

  // ../tmp/pf-build-phaser-shim-T5eTLJ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-T5eTLJ/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/soundManager.ts
  var WorkshopAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "bossy_r_gearworks_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_gearworks.mp3",
        switch: "assets/audio/sfx_switch.wav",
        zap: "assets/audio/sfx_zap.wav",
        chime: "assets/audio/sfx_chime.wav",
        gearLock: "assets/audio/sfx_gear_lock.wav",
        fizz: "assets/audio/sfx_fizz.wav",
        fanfare: "assets/audio/sfx_fanfare.wav",
        tick: "assets/audio/sfx_tick.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playSfx(key, opts) {
      this.audio.playSfx(key, opts);
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      if (muted && typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
        }
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    /**
     * Speaks the target word clearly using Web Speech API, with graceful fallback.
     */
    speakWord(word) {
      if (this.isMuted()) return;
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      try {
        const synth = window.speechSynthesis;
        synth.cancel();
        const utter = new SpeechSynthesisUtterance(word);
        utter.lang = "en-US";
        utter.rate = 0.88;
        utter.pitch = 1.05;
        utter.volume = 0.95;
        const voices = synth.getVoices();
        const enVoice = voices.find((v) => v.lang.startsWith("en-US") && /natural|google|samantha|aria/i.test(v.name)) || voices.find((v) => v.lang.startsWith("en"));
        if (enVoice) utter.voice = enVoice;
        synth.speak(utter);
      } catch {
      }
    }
    dispose() {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
        }
      }
      this.audio.dispose();
    }
  };

  // src/scenes/GearworksScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/art/wordIcons.ts
  function registerWordIconTextures(scene) {
    const ids = [
      "car",
      "star",
      "shark",
      "farm",
      "park",
      "barn",
      "fork",
      "corn",
      "horn",
      "storm",
      "fern",
      "herd",
      "germ",
      "bird",
      "girl",
      "shirt",
      "surf",
      "turn"
    ];
    for (const id of ids) {
      const key = `icon_${id}`;
      if (scene.textures.exists(key)) continue;
      const tex = scene.textures.createCanvas(key, 96, 96);
      if (!tex) continue;
      const ctx = tex.getContext();
      ctx.clearRect(0, 0, 96, 96);
      ctx.save();
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.fillStyle = "#fff9eb";
      ctx.strokeStyle = "#c49553";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(48, 48, 43, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawIcon(ctx, id);
      ctx.restore();
      tex.refresh();
    }
  }
  function drawIcon(ctx, id) {
    const ink = "#3b210e";
    switch (id) {
      case "car": {
        ctx.fillStyle = "#d93d32";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(16, 44, 64, 22, 8);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(26, 44);
        ctx.lineTo(34, 27);
        ctx.lineTo(62, 27);
        ctx.lineTo(70, 44);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#b9e8ff";
        ctx.beginPath();
        ctx.moveTo(31, 42);
        ctx.lineTo(37, 31);
        ctx.lineTo(59, 31);
        ctx.lineTo(65, 42);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        for (const wx of [30, 66]) {
          ctx.fillStyle = "#332822";
          ctx.beginPath();
          ctx.arc(wx, 66, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#f5c758";
          ctx.beginPath();
          ctx.arc(wx, 66, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "star": {
        ctx.fillStyle = "#ffcb3d";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? 32 : 14;
          const a = -Math.PI / 2 + i * Math.PI / 5;
          const x = 48 + Math.cos(a) * r;
          const y = 50 + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(42, 47, 2.5, 0, Math.PI * 2);
        ctx.arc(54, 47, 2.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "shark": {
        ctx.fillStyle = "#48b1d9";
        ctx.beginPath();
        ctx.arc(48, 72, 26, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = "#6f8ea6";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(18, 56);
        ctx.quadraticCurveTo(42, 34, 78, 52);
        ctx.quadraticCurveTo(54, 72, 18, 56);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(42, 44);
        ctx.lineTo(50, 22);
        ctx.lineTo(58, 43);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(22, 55);
        ctx.lineTo(13, 41);
        ctx.lineTo(15, 65);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(64, 51, 2.6, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "farm":
      case "barn": {
        ctx.fillStyle = "#6db34a";
        ctx.beginPath();
        ctx.ellipse(48, 74, 34, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#cc392c";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(24, 68);
        ctx.lineTo(24, 44);
        ctx.lineTo(34, 28);
        ctx.lineTo(48, 22);
        ctx.lineTo(62, 28);
        ctx.lineTo(72, 44);
        ctx.lineTo(72, 68);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#f8ecd4";
        ctx.fillRect(38, 46, 20, 22);
        ctx.strokeRect(38, 46, 20, 22);
        ctx.beginPath();
        ctx.moveTo(38, 46);
        ctx.lineTo(58, 68);
        ctx.moveTo(58, 46);
        ctx.lineTo(38, 68);
        ctx.stroke();
        if (id === "farm") {
          ctx.fillStyle = "#ffcf40";
          ctx.beginPath();
          ctx.arc(73, 25, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case "park": {
        ctx.fillStyle = "#73bd51";
        ctx.beginPath();
        ctx.ellipse(48, 72, 34, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#8b572a";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.fillRect(28, 46, 10, 24);
        ctx.strokeRect(28, 46, 10, 24);
        ctx.fillStyle = "#479c43";
        ctx.beginPath();
        ctx.arc(33, 36, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#c27b38";
        ctx.fillRect(48, 56, 26, 7);
        ctx.strokeRect(48, 56, 26, 7);
        ctx.beginPath();
        ctx.moveTo(52, 63);
        ctx.lineTo(52, 72);
        ctx.moveTo(70, 63);
        ctx.lineTo(70, 72);
        ctx.stroke();
        break;
      }
      case "fork": {
        ctx.strokeStyle = ink;
        ctx.fillStyle = "#c7d3db";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(43, 46, 10, 32, 5);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(33, 36, 30, 14, 6);
        ctx.fill();
        ctx.stroke();
        for (const tx of [35, 43, 51, 59]) {
          ctx.beginPath();
          ctx.moveTo(tx, 38);
          ctx.lineTo(tx, 18);
          ctx.lineWidth = 4;
          ctx.strokeStyle = ink;
          ctx.stroke();
          ctx.lineWidth = 2;
          ctx.strokeStyle = "#dde7ed";
          ctx.stroke();
        }
        break;
      }
      case "corn": {
        ctx.fillStyle = "#f6c93b";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(48, 44, 14, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#c48d18";
        ctx.lineWidth = 1.6;
        for (let y = 30; y <= 58; y += 7) {
          ctx.beginPath();
          ctx.moveTo(36, y);
          ctx.lineTo(60, y);
          ctx.stroke();
        }
        ctx.fillStyle = "#5ab046";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(48, 74);
        ctx.quadraticCurveTo(22, 64, 28, 38);
        ctx.quadraticCurveTo(38, 58, 48, 66);
        ctx.quadraticCurveTo(58, 58, 68, 38);
        ctx.quadraticCurveTo(74, 64, 48, 74);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "horn": {
        ctx.fillStyle = "#f2b838";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(22, 54);
        ctx.lineTo(58, 40);
        ctx.lineTo(72, 24);
        ctx.lineTo(78, 54);
        ctx.lineTo(58, 50);
        ctx.lineTo(24, 62);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(46, 56, 10, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }
      case "storm": {
        ctx.fillStyle = "#6c7c91";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(36, 40, 14, 0, Math.PI * 2);
        ctx.arc(52, 34, 17, 0, Math.PI * 2);
        ctx.arc(64, 42, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffd53d";
        ctx.beginPath();
        ctx.moveTo(50, 46);
        ctx.lineTo(40, 62);
        ctx.lineTo(49, 62);
        ctx.lineTo(43, 78);
        ctx.lineTo(60, 57);
        ctx.lineTo(51, 57);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "fern": {
        ctx.strokeStyle = "#2d7a36";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(48, 76);
        ctx.quadraticCurveTo(46, 48, 52, 20);
        ctx.stroke();
        ctx.fillStyle = "#53b54c";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
          const y = 66 - i * 10;
          const span = 20 - i * 2.5;
          ctx.beginPath();
          ctx.ellipse(48 - span * 0.65, y, span * 0.6, 5, -0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(48 + span * 0.65, y - 2, span * 0.6, 5, 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case "herd": {
        const drawCow = (cx, cy, s) => {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(s, s);
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = ink;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(-18, -10, 32, 20, 8);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#40342e";
          ctx.beginPath();
          ctx.arc(-6, -2, 5, 0, Math.PI * 2);
          ctx.arc(6, 3, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.arc(16, -6, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#f7b2be";
          ctx.beginPath();
          ctx.ellipse(19, -2, 5, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        };
        drawCow(35, 38, 0.78);
        drawCow(55, 62, 0.85);
        break;
      }
      case "germ": {
        ctx.fillStyle = "#7ed957";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          ctx.beginPath();
          ctx.moveTo(48 + Math.cos(a) * 18, 48 + Math.sin(a) * 18);
          ctx.lineTo(48 + Math.cos(a) * 29, 48 + Math.sin(a) * 29);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(48 + Math.cos(a) * 30, 48 + Math.sin(a) * 30, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(48, 48, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(41, 45, 5, 0, Math.PI * 2);
        ctx.arc(55, 45, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(42, 45, 2.2, 0, Math.PI * 2);
        ctx.arc(56, 45, 2.2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "bird": {
        ctx.fillStyle = "#3ea6e8";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(46, 52, 20, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#2579b8";
        ctx.beginPath();
        ctx.ellipse(42, 54, 12, 8, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#3ea6e8";
        ctx.beginPath();
        ctx.arc(60, 38, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff9c24";
        ctx.beginPath();
        ctx.moveTo(70, 35);
        ctx.lineTo(82, 40);
        ctx.lineTo(70, 44);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(63, 36, 2.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "girl": {
        ctx.fillStyle = "#6b3e26";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(24, 42, 11, 0, Math.PI * 2);
        ctx.arc(72, 42, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffd5b4";
        ctx.beginPath();
        ctx.arc(48, 50, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#6b3e26";
        ctx.beginPath();
        ctx.arc(48, 44, 22, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ink;
        ctx.beginPath();
        ctx.arc(40, 50, 2.6, 0, Math.PI * 2);
        ctx.arc(56, 50, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(48, 54, 7, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        break;
      }
      case "shirt": {
        ctx.fillStyle = "#48a899";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(34, 24);
        ctx.lineTo(18, 36);
        ctx.lineTo(26, 48);
        ctx.lineTo(32, 44);
        ctx.lineTo(32, 74);
        ctx.lineTo(64, 74);
        ctx.lineTo(64, 44);
        ctx.lineTo(70, 48);
        ctx.lineTo(78, 36);
        ctx.lineTo(62, 24);
        ctx.quadraticCurveTo(48, 34, 34, 24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffe07d";
        ctx.fillRect(34, 52, 28, 7);
        break;
      }
      case "surf": {
        ctx.fillStyle = "#33a8d8";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(16, 68);
        ctx.quadraticCurveTo(36, 44, 56, 56);
        ctx.quadraticCurveTo(70, 62, 80, 52);
        ctx.lineTo(80, 74);
        ctx.lineTo(16, 74);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.save();
        ctx.translate(48, 44);
        ctx.rotate(-0.45);
        ctx.fillStyle = "#ff6b4a";
        ctx.beginPath();
        ctx.ellipse(0, 0, 11, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffe066";
        ctx.fillRect(-3, -24, 6, 48);
        ctx.restore();
        break;
      }
      case "turn": {
        ctx.strokeStyle = ink;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.arc(48, 48, 22, -Math.PI * 0.75, Math.PI * 0.85);
        ctx.stroke();
        ctx.strokeStyle = "#ff9f2e";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(48, 48, 22, -Math.PI * 0.75, Math.PI * 0.85);
        ctx.stroke();
        ctx.fillStyle = "#ff9f2e";
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(22, 34);
        ctx.lineTo(39, 20);
        ctx.lineTo(41, 41);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
    }
  }

  // src/data/words.ts
  var GATE_ORDER = ["ar", "or", "er_ir_ur"];
  var GATE_META = {
    ar: {
      label: "ar",
      shortLabel: "ar",
      color: 15177252,
      darkColor: 9391624,
      accentHex: "#ffb84d",
      keyLabel: "1"
    },
    or: {
      label: "or",
      shortLabel: "or",
      color: 2788750,
      darkColor: 1199439,
      accentHex: "#5be0df",
      keyLabel: "2"
    },
    er_ir_ur: {
      label: "er / ir / ur",
      shortLabel: "er\xB7ir\xB7ur",
      color: 9129384,
      darkColor: 4989283,
      accentHex: "#d38ef7",
      keyLabel: "3"
    }
  };
  var WORD_BANK = [
    // 'ar' words
    { id: "car", word: "car", prefix: "c", suffix: "", vowel: "ar", gate: "ar", hint: "zooms on roads" },
    { id: "star", word: "star", prefix: "st", suffix: "", vowel: "ar", gate: "ar", hint: "shines in the sky" },
    { id: "shark", word: "shark", prefix: "sh", suffix: "k", vowel: "ar", gate: "ar", hint: "ocean swimmer" },
    { id: "farm", word: "farm", prefix: "f", suffix: "m", vowel: "ar", gate: "ar", hint: "barn and crops" },
    { id: "park", word: "park", prefix: "p", suffix: "k", vowel: "ar", gate: "ar", hint: "trees and bench" },
    { id: "barn", word: "barn", prefix: "b", suffix: "n", vowel: "ar", gate: "ar", hint: "red hay house" },
    // 'or' words
    { id: "fork", word: "fork", prefix: "f", suffix: "k", vowel: "or", gate: "or", hint: "dinner utensil" },
    { id: "corn", word: "corn", prefix: "c", suffix: "n", vowel: "or", gate: "or", hint: "yellow cob" },
    { id: "horn", word: "horn", prefix: "h", suffix: "n", vowel: "or", gate: "or", hint: "musical brass" },
    { id: "storm", word: "storm", prefix: "st", suffix: "m", vowel: "or", gate: "or", hint: "rain and lightning" },
    // 'er' words
    { id: "fern", word: "fern", prefix: "f", suffix: "n", vowel: "er", gate: "er_ir_ur", hint: "green leafy plant" },
    { id: "herd", word: "herd", prefix: "h", suffix: "d", vowel: "er", gate: "er_ir_ur", hint: "group of cows" },
    { id: "germ", word: "germ", prefix: "g", suffix: "m", vowel: "er", gate: "er_ir_ur", hint: "tiny wiggly bug" },
    // 'ir' words
    { id: "bird", word: "bird", prefix: "b", suffix: "d", vowel: "ir", gate: "er_ir_ur", hint: "chirps and flies" },
    { id: "girl", word: "girl", prefix: "g", suffix: "l", vowel: "ir", gate: "er_ir_ur", hint: "smiling kid" },
    { id: "shirt", word: "shirt", prefix: "sh", suffix: "t", vowel: "ir", gate: "er_ir_ur", hint: "cozy top to wear" },
    // 'ur' words
    { id: "surf", word: "surf", prefix: "s", suffix: "f", vowel: "ur", gate: "er_ir_ur", hint: "ride ocean waves" },
    { id: "turn", word: "turn", prefix: "t", suffix: "n", vowel: "ur", gate: "er_ir_ur", hint: "spin around" }
  ];
  var GEARS_PER_ROUND = 8;
  function shuffle(arr, seed) {
    const out = [...arr];
    let s = seed | 0;
    const nextRand = () => {
      s = s * 1664525 + 1013904223 | 0;
      return (s >>> 0) % 1e4 / 1e4;
    };
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(nextRand() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }
  function buildRoundWords(roundNumber) {
    const byVowel = (v) => shuffle(
      WORD_BANK.filter((w) => w.vowel === v),
      roundNumber * 7919 + v.charCodeAt(0) * 131
    );
    const ars = byVowel("ar");
    const ors = byVowel("or");
    const ers = byVowel("er");
    const irs = byVowel("ir");
    const urs = byVowel("ur");
    const deck = [
      ars[0],
      ors[0],
      irs[0],
      ars[1],
      ers[0],
      ors[1],
      urs[0],
      ars[2] ?? ors[2] ?? irs[1]
    ];
    const first = deck[0];
    const rest = shuffle(deck.slice(1), roundNumber * 3571 + 42);
    return [first, ...rest];
  }

  // src/scenes/GearworksScene.ts
  var GearworksScene = class extends import_phaser.default.Scene {
    audio;
    callbacks;
    // Game state
    screen = "title";
    score = 0;
    round = 1;
    gearsLocked = 0;
    totalAttempts = 0;
    correctAttempts = 0;
    selectedGate = "ar";
    phase = "idle";
    wordDeck = [];
    currentWordIndex = 0;
    activeWord = null;
    // Conveyor & motion state
    cartProgress = 0;
    // 0..1 on main track, then 0..1 on branch
    branchProgress = 0;
    phaseTimer = 0;
    conveyorOffset = 0;
    diverterAngle = 0;
    targetDiverterAngle = 0;
    carouselAngle = 0;
    carouselSpeed = 0.22;
    elapsed = 0;
    arcTimer = 0;
    arcActive = 0;
    arcTargetX = 0;
    arcTargetY = 0;
    arcColor = 6090495;
    flashAlpha = 0;
    bounceFromGate = "ar";
    bounceT = 0;
    tickAccum = 0;
    isPaused = false;
    gamepadCooldown = 0;
    isTouchDevice = false;
    // Layout
    L;
    // Display objects
    bgImage;
    trackGfx;
    arcGfx;
    sparkGfx;
    flashRect;
    // Carousel
    carouselBaseGfx;
    carouselSprite;
    carouselGlow;
    lockedGearSprites = [];
    carouselLabel;
    flyingGears = [];
    // Bossy R Magnet
    magnetContainer;
    magnetSprite;
    magnetRBadge;
    // Sorting Gates
    gateContainers = {};
    gateFrames = {};
    gatePlateBg = {};
    gateLabels = {};
    gateKeyBadges = {};
    // Word Cart
    cartContainer;
    cartSprite;
    cartIcon;
    cartWordText;
    cartHintText;
    cartSpeakerRing;
    // HUD
    hudContainer;
    hudRoundText;
    hudGearsText;
    hudScoreText;
    hudStatusBanner;
    hudStatusBg;
    hudStatusText;
    hearBtnContainer;
    muteBtnContainer;
    muteBtnText;
    // Bottom Gate Dock
    dockContainer;
    dockButtons = {};
    // er/ir/ur Tile-Lock Modal (in-canvas)
    tileLockContainer;
    tileLockBackdrop;
    tileLockPanelBg;
    tileLockIcon;
    tileLockWordText;
    tileLockPromptText;
    tileLockButtons = [];
    // Particles
    sparks = [];
    // Resize listener ref for clean teardown
    resizeHandler;
    constructor() {
      super({ key: "GearworksScene" });
    }
    init(data) {
      if (data?.audio) this.audio = data.audio;
      if (data?.callbacks) this.callbacks = data.callbacks;
      this.screen = "title";
      this.score = 0;
      this.round = 1;
      this.gearsLocked = 0;
      this.totalAttempts = 0;
      this.correctAttempts = 0;
      this.selectedGate = "ar";
      this.phase = "idle";
      this.activeWord = null;
      this.cartProgress = 0;
      this.branchProgress = 0;
      this.phaseTimer = 0;
      this.sparks = [];
      this.flyingGears = [];
      this.lockedGearSprites = [];
      this.isPaused = false;
      this.isTouchDevice = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window);
    }
    preload() {
      this.load.image("workbench", "assets/backgrounds/workbench.png");
      this.load.image("bossy_r_magnet", "assets/sprites/bossy_r_magnet.png");
      this.load.image("word_cart", "assets/sprites/word_cart.png");
      this.load.image("golden_gear", "assets/sprites/golden_gear.png");
      this.load.image("carousel_hub", "assets/sprites/carousel_hub.png");
      this.load.image("brass_gate", "assets/sprites/brass_gate.png");
    }
    create() {
      registerWordIconTextures(this);
      const w = this.scale.width;
      const h = this.scale.height;
      this.L = this.computeLayout(w, h);
      this.bgImage = this.add.image(w / 2, h / 2, "workbench").setOrigin(0.5);
      this.trackGfx = this.add.graphics().setDepth(2);
      this.createCarousel();
      this.createGates();
      this.createWordCart();
      this.createBossyRMagnet();
      this.arcGfx = this.add.graphics().setDepth(16);
      this.sparkGfx = this.add.graphics().setDepth(17);
      this.flashRect = this.add.rectangle(w / 2, h / 2, w, h, 16770180, 0).setDepth(18).setScrollFactor(0);
      this.createHud();
      this.createGateDock();
      this.createTileLockModal();
      this.bindInputs();
      this.applyLayout();
      this.resizeHandler = (gameSize) => {
        if (!this.scene.isActive()) return;
        this.L = this.computeLayout(gameSize.width, gameSize.height);
        this.applyLayout();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.callbacks?.onReady();
    }
    computeLayout(w, h) {
      const isCompact = w < 900 || h < 500;
      const carouselRadius = Math.min(w * 0.098, h * 0.22);
      const carouselX = Math.max(carouselRadius + 24, w * 0.135);
      const carouselY = h * 0.51;
      const trackStartX = Math.max(carouselX + carouselRadius + 38, w * 0.295);
      const junctionX = w * 0.585;
      const gateX = w * 0.855;
      const trackY = h * 0.53;
      const gateSpanY = Math.min(h * 0.265, 195);
      const gateYs = {
        ar: Math.max(88, trackY - gateSpanY),
        or: trackY,
        er_ir_ur: Math.min(h - 74, trackY + gateSpanY)
      };
      const magnetX = trackStartX + (junctionX - trackStartX) * 0.32;
      const magnetY = Math.max(92, trackY - Math.min(h * 0.27, 175));
      const magnetScale = import_phaser.default.Math.Clamp(Math.min(w / 1280, h / 720) * 0.52, 0.3, 0.56);
      const gateScale = import_phaser.default.Math.Clamp(Math.min(w / 1280, h / 720) * 0.62, 0.36, 0.66);
      const cartScale = import_phaser.default.Math.Clamp(Math.min(w / 1280, h / 720) * 0.58, 0.34, 0.62);
      return {
        w,
        h,
        isCompact,
        carouselX,
        carouselY,
        carouselRadius,
        magnetX,
        magnetY,
        magnetScale,
        trackStartX,
        junctionX,
        trackY,
        gateX,
        gateYs,
        gateScale,
        cartScale,
        dockY: h - (isCompact ? 34 : 42)
      };
    }
    createCarousel() {
      this.carouselBaseGfx = this.add.graphics().setDepth(4);
      this.carouselGlow = this.add.circle(0, 0, 80, 16766300, 0.08).setDepth(3);
      this.carouselSprite = this.add.image(0, 0, "carousel_hub").setDepth(6);
      for (let i = 0; i < GEARS_PER_ROUND; i++) {
        const g = this.add.image(0, 0, "golden_gear").setDepth(7).setVisible(false);
        this.lockedGearSprites.push(g);
      }
      this.carouselLabel = this.add.text(0, 0, "CAROUSEL 0/8", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "18px",
        color: "#ffe8a8",
        stroke: "#3c1e07",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(8);
    }
    createGates() {
      for (const gateId of GATE_ORDER) {
        const meta = GATE_META[gateId];
        const container = this.add.container(0, 0).setDepth(7);
        const frame = this.add.image(0, 0, "brass_gate").setOrigin(0.5);
        const plateBg = this.add.graphics();
        const label = this.add.text(0, 0, meta.label, {
          fontFamily: "Lilita One, sans-serif",
          fontSize: gateId === "er_ir_ur" ? "22px" : "30px",
          color: "#fff8e6",
          stroke: "#3b1e08",
          strokeThickness: 5
        }).setOrigin(0.5);
        const keyBadge = this.add.text(0, 0, meta.keyLabel, {
          fontFamily: "Lilita One, sans-serif",
          fontSize: "14px",
          color: "#3b1e08",
          backgroundColor: "#ffe38a",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5);
        container.add([frame, plateBg, label, keyBadge]);
        container.setInteractive(new import_phaser.default.Geom.Rectangle(-95, -65, 190, 130), import_phaser.default.Geom.Rectangle.Contains);
        container.on("pointerdown", () => {
          if (this.screen === "playing") {
            this.selectGate(gateId);
          }
        });
        this.gateContainers[gateId] = container;
        this.gateFrames[gateId] = frame;
        this.gatePlateBg[gateId] = plateBg;
        this.gateLabels[gateId] = label;
        this.gateKeyBadges[gateId] = keyBadge;
      }
    }
    createWordCart() {
      this.cartContainer = this.add.container(0, 0).setDepth(11).setVisible(false);
      this.cartSpeakerRing = this.add.graphics().setAlpha(0);
      this.cartSpeakerRing.lineStyle(5, 16769126, 0.95);
      this.cartSpeakerRing.strokeCircle(0, 0, 82);
      this.cartSprite = this.add.image(0, 0, "word_cart").setOrigin(0.5);
      this.cartIcon = this.add.image(-58, 0, "icon_car").setOrigin(0.5);
      this.cartWordText = this.add.text(24, -8, "c _ _", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "38px",
        color: "#3b1f09"
      }).setOrigin(0.5);
      this.cartHintText = this.add.text(24, 22, "tap to hear", {
        fontFamily: "Varela Round, sans-serif",
        fontSize: "13px",
        color: "#7a4d22"
      }).setOrigin(0.5);
      this.cartContainer.add([
        this.cartSpeakerRing,
        this.cartSprite,
        this.cartIcon,
        this.cartWordText,
        this.cartHintText
      ]);
      this.cartContainer.setInteractive(new import_phaser.default.Geom.Rectangle(-110, -56, 220, 112), import_phaser.default.Geom.Rectangle.Contains);
      this.cartContainer.on("pointerdown", () => {
        if (this.screen === "playing") {
          this.replayWord();
        }
      });
    }
    createBossyRMagnet() {
      this.magnetContainer = this.add.container(0, 0).setDepth(13);
      this.magnetSprite = this.add.image(0, 0, "bossy_r_magnet").setOrigin(0.5);
      this.magnetRBadge = this.add.container(0, 22);
      const coinBg = this.add.graphics();
      coinBg.fillStyle(16766287, 1);
      coinBg.lineStyle(4, 4924937, 1);
      coinBg.fillCircle(0, 0, 24);
      coinBg.strokeCircle(0, 0, 24);
      const rText = this.add.text(0, 1, "R", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "28px",
        color: "#8f1c14"
      }).setOrigin(0.5);
      this.magnetRBadge.add([coinBg, rText]);
      this.magnetContainer.add([this.magnetSprite, this.magnetRBadge]);
    }
    createHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(20);
      const pillStyle = {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "17px",
        color: "#fff6dc",
        backgroundColor: "#4c2911",
        padding: { x: 12, y: 6 }
      };
      this.hudRoundText = this.add.text(0, 0, "ROUND 1", pillStyle).setOrigin(0, 0.5);
      this.hudGearsText = this.add.text(0, 0, `GEARS 0/${GEARS_PER_ROUND}`, pillStyle).setOrigin(0, 0.5);
      this.hudScoreText = this.add.text(0, 0, "SCORE 0", pillStyle).setOrigin(0, 0.5);
      this.hearBtnContainer = this.add.container(0, 0);
      const hearBg = this.add.graphics();
      hearBg.fillStyle(15905842, 1);
      hearBg.lineStyle(3, 4924937, 1);
      hearBg.fillRoundedRect(-64, -22, 128, 44, 12);
      hearBg.strokeRoundedRect(-64, -22, 128, 44, 12);
      const hearText = this.add.text(0, 0, "\u{1F50A} Hear Word", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "16px",
        color: "#3c1e06"
      }).setOrigin(0.5);
      this.hearBtnContainer.add([hearBg, hearText]);
      this.hearBtnContainer.setInteractive(new import_phaser.default.Geom.Rectangle(-64, -22, 128, 44), import_phaser.default.Geom.Rectangle.Contains);
      this.hearBtnContainer.on("pointerdown", () => {
        if (this.screen === "playing") this.replayWord();
      });
      this.muteBtnContainer = this.add.container(0, 0);
      const muteBg = this.add.graphics();
      muteBg.fillStyle(5976854, 1);
      muteBg.lineStyle(3, 13933380, 1);
      muteBg.fillRoundedRect(-24, -22, 48, 44, 12);
      muteBg.strokeRoundedRect(-24, -22, 48, 44, 12);
      this.muteBtnText = this.add.text(0, 0, this.audio?.isMuted() ? "\u{1F507}" : "\u{1F3B5}", {
        fontFamily: "Varela Round, sans-serif",
        fontSize: "20px",
        color: "#fff6dc"
      }).setOrigin(0.5);
      this.muteBtnContainer.add([muteBg, this.muteBtnText]);
      this.muteBtnContainer.setInteractive(new import_phaser.default.Geom.Rectangle(-24, -22, 48, 44), import_phaser.default.Geom.Rectangle.Contains);
      this.muteBtnContainer.on("pointerdown", () => {
        const muted = this.audio.toggleMute();
        this.muteBtnText.setText(muted ? "\u{1F507}" : "\u{1F3B5}");
      });
      this.hudStatusBanner = this.add.container(0, 0).setAlpha(0);
      this.hudStatusBg = this.add.graphics();
      this.hudStatusText = this.add.text(0, 0, "", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "20px",
        color: "#fff9e6",
        stroke: "#3a1d08",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.hudStatusBanner.add([this.hudStatusBg, this.hudStatusText]);
      this.hudContainer.add([
        this.hudRoundText,
        this.hudGearsText,
        this.hudScoreText,
        this.hearBtnContainer,
        this.muteBtnContainer,
        this.hudStatusBanner
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
    }
    createGateDock() {
      this.dockContainer = this.add.container(0, 0).setDepth(20);
      for (const gateId of GATE_ORDER) {
        const meta = GATE_META[gateId];
        const container = this.add.container(0, 0);
        const bg = this.add.graphics();
        const textStr = this.isTouchDevice ? meta.label : `[${meta.keyLabel}] ${meta.label}`;
        const label = this.add.text(0, 0, textStr, {
          fontFamily: "Lilita One, sans-serif",
          fontSize: "18px",
          color: "#fff8e6",
          stroke: "#3b1e08",
          strokeThickness: 4
        }).setOrigin(0.5);
        container.add([bg, label]);
        container.setInteractive(new import_phaser.default.Geom.Rectangle(-66, -24, 132, 48), import_phaser.default.Geom.Rectangle.Contains);
        container.on("pointerdown", () => {
          if (this.screen === "playing") {
            this.selectGate(gateId);
          }
        });
        this.dockButtons[gateId] = { container, bg, label };
        this.dockContainer.add(container);
      }
      this.dockContainer.setScrollFactor(0, 0, true);
    }
    createTileLockModal() {
      this.tileLockContainer = this.add.container(0, 0).setDepth(25).setVisible(false);
      this.tileLockBackdrop = this.add.rectangle(0, 0, 1280, 720, 1707269, 0.56).setOrigin(0.5).setInteractive();
      this.tileLockPanelBg = this.add.graphics();
      this.tileLockIcon = this.add.image(-125, -44, "icon_bird").setOrigin(0.5).setScale(0.86);
      this.tileLockWordText = this.add.text(32, -52, "b [ __ ] d", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "42px",
        color: "#4a2408"
      }).setOrigin(0.5);
      this.tileLockPromptText = this.add.text(32, -12, "Pick the exact Bossy R spelling!", {
        fontFamily: "Varela Round, sans-serif",
        fontSize: "15px",
        color: "#7a481e"
      }).setOrigin(0.5);
      this.tileLockContainer.add([
        this.tileLockBackdrop,
        this.tileLockPanelBg,
        this.tileLockIcon,
        this.tileLockWordText,
        this.tileLockPromptText
      ]);
      const subVowels = [
        { vowel: "er", key: "1", x: -128, color: 10181046 },
        { vowel: "ir", key: "2", x: 0, color: 3049153 },
        { vowel: "ur", key: "3", x: 128, color: 14248743 }
      ];
      this.tileLockButtons = [];
      for (const item of subVowels) {
        const btn = this.add.container(item.x, 54);
        const bg = this.add.graphics();
        bg.fillStyle(item.color, 1);
        bg.lineStyle(4, 4924937, 1);
        bg.fillRoundedRect(-52, -30, 104, 60, 14);
        bg.strokeRoundedRect(-52, -30, 104, 60, 14);
        bg.lineStyle(2, 16771235, 0.55);
        bg.strokeRoundedRect(-48, -26, 96, 52, 11);
        const txt = this.add.text(0, -2, item.vowel, {
          fontFamily: "Lilita One, sans-serif",
          fontSize: "32px",
          color: "#fff9ea",
          stroke: "#3b1e08",
          strokeThickness: 5
        }).setOrigin(0.5);
        const keyHint = this.add.text(36, -18, this.isTouchDevice ? "" : item.key, {
          fontFamily: "Lilita One, sans-serif",
          fontSize: "12px",
          color: "#ffe8a3"
        }).setOrigin(0.5);
        btn.add([bg, txt, keyHint]);
        btn.setInteractive(new import_phaser.default.Geom.Rectangle(-52, -30, 104, 60), import_phaser.default.Geom.Rectangle.Contains);
        btn.on("pointerdown", () => {
          if (this.phase === "tile_lock") {
            this.pickSubVowel(item.vowel);
          }
        });
        this.tileLockButtons.push({ vowel: item.vowel, container: btn });
        this.tileLockContainer.add(btn);
      }
      this.tileLockContainer.setScrollFactor(0, 0, true);
    }
    bindInputs() {
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown-ONE", () => this.handleNumberKey(0));
      kb.on("keydown-TWO", () => this.handleNumberKey(1));
      kb.on("keydown-THREE", () => this.handleNumberKey(2));
      kb.on("keydown-LEFT", () => this.handleNumberKey(0));
      kb.on("keydown-DOWN", () => this.handleNumberKey(1));
      kb.on("keydown-RIGHT", () => this.handleNumberKey(2));
      kb.on("keydown-UP", () => {
        if (this.screen !== "playing" || this.phase === "tile_lock") return;
        const idx = GATE_ORDER.indexOf(this.selectedGate);
        this.selectGate(GATE_ORDER[(idx + GATE_ORDER.length - 1) % GATE_ORDER.length]);
      });
      kb.on("keydown-SPACE", () => {
        if (this.screen === "playing") {
          this.replayWord();
        }
      });
    }
    handleNumberKey(idx) {
      if (this.screen !== "playing") return;
      if (this.phase === "tile_lock") {
        const sub = ["er", "ir", "ur"];
        this.pickSubVowel(sub[idx]);
      } else {
        this.selectGate(GATE_ORDER[idx]);
      }
    }
    applyLayout() {
      const { w, h, isCompact } = this.L;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      this.flashRect.setPosition(w / 2, h / 2).setSize(w, h);
      const cScale = this.L.carouselRadius * 2.35 / 512;
      this.carouselSprite.setPosition(this.L.carouselX, this.L.carouselY).setScale(cScale);
      this.carouselGlow.setPosition(this.L.carouselX, this.L.carouselY).setRadius(this.L.carouselRadius * 1.18);
      this.carouselLabel.setPosition(this.L.carouselX, this.L.carouselY + this.L.carouselRadius + (isCompact ? 22 : 28)).setFontSize(isCompact ? "14px" : "18px");
      this.drawCarouselBase();
      this.updateLockedGearPositions();
      this.magnetContainer.setPosition(this.L.magnetX, this.L.magnetY).setScale(this.L.magnetScale);
      for (const gateId of GATE_ORDER) {
        const container = this.gateContainers[gateId];
        const gy = this.L.gateYs[gateId];
        container.setPosition(this.L.gateX, gy).setScale(this.L.gateScale);
        this.gateKeyBadges[gateId].setPosition(-72, -48).setVisible(!this.isTouchDevice);
        this.drawGatePlate(gateId);
      }
      this.cartContainer.setScale(this.L.cartScale);
      this.cartIcon.setPosition(-76, 0).setScale(0.92);
      this.cartWordText.setPosition(34, -8);
      this.cartHintText.setPosition(34, 22);
      const hudY = isCompact ? 24 : 30;
      const leftStart = Math.max(68, w * 0.055);
      const fontSize = isCompact ? "14px" : "17px";
      this.hudRoundText.setFontSize(fontSize).setPosition(leftStart, hudY);
      this.hudGearsText.setFontSize(fontSize).setPosition(this.hudRoundText.x + this.hudRoundText.width + 10, hudY);
      this.hudScoreText.setFontSize(fontSize).setPosition(this.hudGearsText.x + this.hudGearsText.width + 10, hudY);
      const muteX = w - 34;
      this.muteBtnContainer.setPosition(muteX, hudY).setScale(isCompact ? 0.85 : 1);
      this.hearBtnContainer.setPosition(muteX - (isCompact ? 86 : 102), hudY).setScale(isCompact ? 0.85 : 1);
      this.hudStatusBanner.setPosition(w * 0.52, isCompact ? 58 : 74);
      const dockCenterX = this.L.trackStartX + (this.L.junctionX - this.L.trackStartX) * 0.62;
      const btnSpacing = isCompact ? 116 : 144;
      this.dockContainer.setPosition(dockCenterX, this.L.dockY);
      GATE_ORDER.forEach((gateId, idx) => {
        const btn = this.dockButtons[gateId];
        btn.container.setPosition((idx - 1) * btnSpacing, 0).setScale(isCompact ? 0.84 : 1);
      });
      this.redrawDockButtons();
      this.tileLockContainer.setPosition(w / 2, h / 2);
      this.tileLockBackdrop.setSize(w, h);
      const modalScale = import_phaser.default.Math.Clamp(Math.min(w / 620, h / 380), 0.72, 1.05);
      this.tileLockPanelBg.clear();
      this.tileLockPanelBg.fillStyle(16774361, 1);
      this.tileLockPanelBg.lineStyle(5, 10250788, 1);
      this.tileLockPanelBg.fillRoundedRect(-215, -108, 430, 216, 22);
      this.tileLockPanelBg.strokeRoundedRect(-215, -108, 430, 216, 22);
      this.tileLockPanelBg.lineStyle(2, 4924937, 0.9);
      this.tileLockPanelBg.strokeRoundedRect(-220, -113, 440, 226, 25);
      for (const child of this.tileLockContainer.list) {
        if (child !== this.tileLockBackdrop && "setScale" in child) {
          if (child === this.tileLockIcon) {
            child.setScale(0.86 * modalScale);
          } else {
            child.setScale(modalScale);
          }
        }
      }
      this.drawTracks();
      this.updateCartTransform();
    }
    drawCarouselBase() {
      const g = this.carouselBaseGfx;
      g.clear();
      const { carouselX: cx, carouselY: cy, carouselRadius: r } = this.L;
      g.fillStyle(3809293, 0.55);
      g.fillCircle(cx + 5, cy + 7, r * 1.15);
      g.fillStyle(7225883, 1);
      g.lineStyle(4, 13933380, 1);
      g.fillCircle(cx, cy, r * 1.12);
      g.strokeCircle(cx, cy, r * 1.12);
      const socketOrbit = r * 0.96;
      const socketR = Math.max(11, r * 0.17);
      for (let i = 0; i < GEARS_PER_ROUND; i++) {
        const a = -Math.PI / 2 + i * Math.PI * 2 / GEARS_PER_ROUND;
        const sx = cx + Math.cos(a) * socketOrbit;
        const sy = cy + Math.sin(a) * socketOrbit;
        const filled = i < this.gearsLocked;
        g.fillStyle(filled ? 16767334 : 3875086, filled ? 0.35 : 0.85);
        g.lineStyle(2, filled ? 16770447 : 10711344, 0.9);
        g.fillCircle(sx, sy, socketR);
        g.strokeCircle(sx, sy, socketR);
      }
    }
    getGearSocketPos(slotIndex) {
      const { carouselX: cx, carouselY: cy, carouselRadius: r } = this.L;
      const socketOrbit = r * 0.96;
      const a = -Math.PI / 2 + slotIndex * Math.PI * 2 / GEARS_PER_ROUND;
      return {
        x: cx + Math.cos(a) * socketOrbit,
        y: cy + Math.sin(a) * socketOrbit
      };
    }
    updateLockedGearPositions() {
      const gearScale = Math.max(0.11, this.L.carouselRadius * 0.36 / 256);
      for (let i = 0; i < GEARS_PER_ROUND; i++) {
        const sprite = this.lockedGearSprites[i];
        const pos = this.getGearSocketPos(i);
        sprite.setPosition(pos.x, pos.y).setScale(gearScale);
        sprite.setVisible(i < this.gearsLocked);
      }
    }
    drawGatePlate(gateId) {
      const meta = GATE_META[gateId];
      const selected = this.selectedGate === gateId;
      const g = this.gatePlateBg[gateId];
      g.clear();
      const w = gateId === "er_ir_ur" ? 148 : 112;
      const h = 48;
      if (selected) {
        g.fillStyle(16770426, 0.32);
        g.fillRoundedRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 16);
      }
      g.fillStyle(meta.color, 1);
      g.lineStyle(4, selected ? 16773286 : 4924937, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
    }
    redrawDockButtons() {
      for (const gateId of GATE_ORDER) {
        const meta = GATE_META[gateId];
        const selected = this.selectedGate === gateId;
        const { bg } = this.dockButtons[gateId];
        bg.clear();
        if (selected) {
          bg.fillStyle(16769920, 0.38);
          bg.fillRoundedRect(-68, -26, 136, 52, 16);
        }
        bg.fillStyle(selected ? meta.color : meta.darkColor, 1);
        bg.lineStyle(3.5, selected ? 16773286 : 3874312, 1);
        bg.fillRoundedRect(-62, -21, 124, 42, 13);
        bg.strokeRoundedRect(-62, -21, 124, 42, 13);
      }
    }
    drawTracks() {
      const g = this.trackGfx;
      g.clear();
      const { trackStartX, junctionX, trackY, gateX, gateYs } = this.L;
      const trackHalfH = Math.max(22, Math.min(34, this.L.h * 0.048));
      g.fillStyle(4925970, 0.92);
      g.fillRoundedRect(trackStartX - 24, trackY - trackHalfH - 6, junctionX - trackStartX + 36, (trackHalfH + 6) * 2, 12);
      const rollerSpacing = 26;
      const offset = this.conveyorOffset % rollerSpacing;
      g.lineStyle(4, 13079100, 0.85);
      for (let rx = trackStartX - 10 + offset; rx < junctionX - 6; rx += rollerSpacing) {
        g.beginPath();
        g.moveTo(rx, trackY - trackHalfH + 4);
        g.lineTo(rx, trackY + trackHalfH - 4);
        g.strokePath();
      }
      g.lineStyle(5, 14197574, 1);
      g.strokeLineShape(new import_phaser.default.Geom.Line(trackStartX - 20, trackY - trackHalfH, junctionX, trackY - trackHalfH));
      g.strokeLineShape(new import_phaser.default.Geom.Line(trackStartX - 20, trackY + trackHalfH, junctionX, trackY + trackHalfH));
      for (const gateId of GATE_ORDER) {
        const gy = gateYs[gateId];
        const active = this.selectedGate === gateId;
        const meta = GATE_META[gateId];
        g.lineStyle(trackHalfH * 1.55, active ? 6043158 : 4137743, active ? 0.95 : 0.72);
        this.strokeBranchCurve(g, junctionX, trackY, gateX - 26, gy);
        if (active) {
          g.lineStyle(8, meta.color, 0.55);
          this.strokeBranchCurve(g, junctionX, trackY, gateX - 26, gy);
        }
        g.lineStyle(4, active ? 16769149 : 11172658, active ? 1 : 0.8);
        this.strokeBranchCurve(g, junctionX, trackY - 12, gateX - 26, gy - 12);
        this.strokeBranchCurve(g, junctionX, trackY + 12, gateX - 26, gy + 12);
      }
      const hubR = trackHalfH * 0.92;
      g.fillStyle(8145437, 1);
      g.lineStyle(4, 15909467, 1);
      g.fillCircle(junctionX, trackY, hubR);
      g.strokeCircle(junctionX, trackY, hubR);
      const armLen = hubR * 1.55;
      const ax = junctionX + Math.cos(this.diverterAngle) * armLen;
      const ay = trackY + Math.sin(this.diverterAngle) * armLen;
      g.lineStyle(10, 4005898, 1);
      g.strokeLineShape(new import_phaser.default.Geom.Line(junctionX, trackY, ax, ay));
      g.lineStyle(6, 16767334, 1);
      g.strokeLineShape(new import_phaser.default.Geom.Line(junctionX, trackY, ax, ay));
      g.fillStyle(16770713, 1);
      g.fillCircle(junctionX, trackY, 8);
    }
    strokeBranchCurve(g, x0, y0, x1, y1) {
      const cx = (x0 + x1) * 0.5;
      const steps = 14;
      g.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const pt = this.evalBranchPoint(x0, y0, cx, y0, cx, y1, x1, y1, t);
        if (i === 0) g.moveTo(pt.x, pt.y);
        else g.lineTo(pt.x, pt.y);
      }
      g.strokePath();
    }
    evalBranchPoint(x0, y0, c1x, c1y, c2x, c2y, x1, y1, t) {
      const u = 1 - t;
      const tt = t * t;
      const uu = u * u;
      const uuu = uu * u;
      const ttt = tt * t;
      return {
        x: uuu * x0 + 3 * uu * t * c1x + 3 * u * tt * c2x + ttt * x1,
        y: uuu * y0 + 3 * uu * t * c1y + 3 * u * tt * c2y + ttt * y1
      };
    }
    getBranchPosition(gateId, t) {
      const { junctionX, trackY, gateX, gateYs } = this.L;
      const gy = gateYs[gateId];
      const endX = gateX - 12;
      const cx = (junctionX + endX) * 0.5;
      return this.evalBranchPoint(junctionX, trackY, cx, trackY, cx, gy, endX, gy, t);
    }
    // ==================== PUBLIC CONTROLS & GAME FLOW ====================
    startGame() {
      this.audio?.unlockAndStartBgm();
      this.screen = "playing";
      this.score = 0;
      this.round = 1;
      this.startRound(1);
    }
    startNextRound() {
      this.audio?.unlockAndStartBgm();
      this.screen = "playing";
      this.round += 1;
      this.startRound(this.round);
    }
    restartGame() {
      this.audio?.unlockAndStartBgm();
      this.screen = "playing";
      this.score = 0;
      this.round = 1;
      this.startRound(1);
    }
    startRound(roundNum) {
      this.gearsLocked = 0;
      this.totalAttempts = 0;
      this.correctAttempts = 0;
      this.wordDeck = buildRoundWords(roundNum);
      this.currentWordIndex = 0;
      this.carouselSpeed = 0.28;
      this.tileLockContainer.setVisible(false);
      this.clearFlyingGears();
      this.updateLockedGearPositions();
      this.drawCarouselBase();
      this.updateHudText();
      this.selectGate("ar", true);
      this.spawnNextCart();
    }
    clearFlyingGears() {
      for (const fg of this.flyingGears) {
        fg.sprite.destroy();
      }
      this.flyingGears = [];
    }
    spawnNextCart() {
      if (this.gearsLocked >= GEARS_PER_ROUND) {
        this.finishRound();
        return;
      }
      this.activeWord = this.wordDeck[this.currentWordIndex % this.wordDeck.length];
      this.currentWordIndex += 1;
      this.phase = "conveyor";
      this.cartProgress = 0;
      this.branchProgress = 0;
      this.phaseTimer = 0;
      this.cartIcon.setTexture(`icon_${this.activeWord.id}`);
      this.cartWordText.setText(`${this.activeWord.prefix} _ _ ${this.activeWord.suffix}`.trim());
      this.cartWordText.setColor("#3b1f09");
      this.cartHintText.setText(this.activeWord.hint);
      this.cartContainer.setVisible(true).setAlpha(1).setRotation(0);
      this.updateCartTransform();
      this.triggerMagneticArc(this.cartContainer.x, this.cartContainer.y, 6090495, 0.52);
      this.audio?.playSfx("zap", { volume: 0.55, jitter: 0.08 });
      this.audio?.speakWord(this.activeWord.word);
      this.pulseSpeakerRing();
    }
    selectGate(gate, silent = false) {
      if (this.phase === "tile_lock") return;
      const changed = this.selectedGate !== gate;
      this.selectedGate = gate;
      const gy = this.L.gateYs[gate];
      this.targetDiverterAngle = Math.atan2(gy - this.L.trackY, this.L.gateX - this.L.junctionX);
      if (changed && !silent) {
        this.audio?.playSfx("switch", { volume: 0.75, jitter: 0.06 });
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate(12);
        }
      }
      for (const gId of GATE_ORDER) {
        this.drawGatePlate(gId);
      }
      this.redrawDockButtons();
    }
    replayWord() {
      if (!this.activeWord) return;
      this.audio?.unlockAndStartBgm();
      this.audio?.speakWord(this.activeWord.word);
      this.pulseSpeakerRing();
      this.triggerMagneticArc(this.cartContainer.x, this.cartContainer.y, 16769126, 0.32);
    }
    pulseSpeakerRing() {
      this.cartSpeakerRing.setScale(0.65).setAlpha(0.95);
      this.tweens.add({
        targets: this.cartSpeakerRing,
        scale: 1.32,
        alpha: 0,
        duration: 420,
        ease: "Cubic.Out"
      });
    }
    openTileLockModal() {
      if (!this.activeWord) return;
      this.phase = "tile_lock";
      this.tileLockIcon.setTexture(`icon_${this.activeWord.id}`);
      this.tileLockWordText.setText(`${this.activeWord.prefix} [ __ ] ${this.activeWord.suffix}`.trim());
      this.tileLockPromptText.setText("Which Bossy R spelling makes this word?");
      this.tileLockContainer.setVisible(true);
      this.audio?.playSfx("zap", { volume: 0.45 });
      this.audio?.speakWord(this.activeWord.word);
    }
    pickSubVowel(vowel) {
      if (this.phase !== "tile_lock" || !this.activeWord) return;
      this.totalAttempts += 1;
      if (vowel === this.activeWord.vowel) {
        this.correctAttempts += 1;
        this.tileLockContainer.setVisible(false);
        this.completeCorrectMatch();
      } else {
        this.audio?.playSfx("fizz", { volume: 0.65 });
        this.tileLockPromptText.setText(`Not "${vowel}" \u2014 listen to "${this.activeWord.hint}" and try again!`);
        this.tweens.add({
          targets: this.tileLockContainer,
          x: this.L.w / 2 + 10,
          duration: 55,
          yoyo: true,
          repeat: 3,
          onComplete: () => this.tileLockContainer.setX(this.L.w / 2)
        });
        this.audio?.speakWord(this.activeWord.word);
      }
    }
    handleGateArrival() {
      if (!this.activeWord) return;
      if (this.selectedGate === this.activeWord.gate) {
        if (this.activeWord.gate === "er_ir_ur") {
          this.openTileLockModal();
        } else {
          this.totalAttempts += 1;
          this.correctAttempts += 1;
          this.completeCorrectMatch();
        }
      } else {
        this.totalAttempts += 1;
        this.phase = "bouncing";
        this.bounceFromGate = this.selectedGate;
        this.bounceT = 0;
        this.audio?.playSfx("fizz", { volume: 0.78 });
        this.spawnSparks(this.cartContainer.x, this.cartContainer.y, 14, 16747586);
        this.showStatusBanner("Oops! Listen closely and switch the gate!", 12074020);
        this.audio?.speakWord(this.activeWord.word);
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate([18, 30, 18]);
        }
      }
    }
    completeCorrectMatch() {
      if (!this.activeWord) return;
      this.phase = "celebrating";
      this.phaseTimer = 0;
      this.score += 100;
      this.cartWordText.setText(this.activeWord.word);
      this.cartWordText.setColor("#b85d00");
      this.flashAlpha = 0.42;
      this.audio?.playSfx("chime", { volume: 0.85 });
      this.triggerMagneticArc(this.cartContainer.x, this.cartContainer.y, 16768870, 0.58);
      this.spawnSparks(this.cartContainer.x, this.cartContainer.y, 26, 16767314);
      this.showStatusBanner(`Golden Gear! "${this.activeWord.word.toUpperCase()}" (${this.activeWord.vowel})`, 3111480);
      const slotIdx = this.gearsLocked;
      if (slotIdx < GEARS_PER_ROUND) {
        const target = this.getGearSocketPos(slotIdx);
        const gearSprite = this.add.image(this.cartContainer.x, this.cartContainer.y, "golden_gear").setDepth(19).setScale(0.24);
        this.flyingGears.push({
          sprite: gearSprite,
          startX: this.cartContainer.x,
          startY: this.cartContainer.y,
          ctrlX: (this.cartContainer.x + target.x) * 0.5,
          ctrlY: Math.min(this.cartContainer.y, target.y) - 110,
          targetX: target.x,
          targetY: target.y,
          t: 0,
          slotIndex: slotIdx
        });
      }
      this.updateHudText();
    }
    finishRound() {
      this.phase = "round_complete";
      this.screen = "gameover";
      this.cartContainer.setVisible(false);
      this.carouselSpeed = 2.4;
      this.audio?.playSfx("fanfare", { volume: 0.85 });
      this.spawnSparks(this.L.carouselX, this.L.carouselY, 44, 16769126);
      const accuracy = this.totalAttempts > 0 ? Math.round(this.correctAttempts / this.totalAttempts * 100) : 100;
      this.callbacks?.onRoundComplete({
        round: this.round,
        score: this.score,
        gears: this.gearsLocked,
        target: GEARS_PER_ROUND,
        accuracy
      });
    }
    showStatusBanner(msg, bgColor) {
      this.hudStatusText.setText(msg);
      const padX = 18;
      const bw = Math.max(220, this.hudStatusText.width + padX * 2);
      const bh = 38;
      this.hudStatusBg.clear();
      this.hudStatusBg.fillStyle(bgColor, 0.94);
      this.hudStatusBg.lineStyle(3, 16769674, 1);
      this.hudStatusBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 12);
      this.hudStatusBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 12);
      this.tweens.killTweensOf(this.hudStatusBanner);
      this.hudStatusBanner.setAlpha(1).setScale(0.88);
      this.tweens.add({
        targets: this.hudStatusBanner,
        scale: 1,
        duration: 160,
        ease: "Back.Out"
      });
      this.tweens.add({
        targets: this.hudStatusBanner,
        alpha: 0,
        delay: 1450,
        duration: 380
      });
    }
    updateHudText() {
      this.hudRoundText.setText(`ROUND ${this.round}`);
      this.hudGearsText.setText(`GEARS ${this.gearsLocked}/${GEARS_PER_ROUND}`);
      this.hudScoreText.setText(`SCORE ${this.score}`);
      this.carouselLabel.setText(
        this.gearsLocked >= GEARS_PER_ROUND ? "POWERED!" : `CAROUSEL ${this.gearsLocked}/${GEARS_PER_ROUND}`
      );
      const leftStart = Math.max(68, this.L.w * 0.055);
      this.hudRoundText.setX(leftStart);
      this.hudGearsText.setX(this.hudRoundText.x + this.hudRoundText.width + 10);
      this.hudScoreText.setX(this.hudGearsText.x + this.hudGearsText.width + 10);
    }
    triggerMagneticArc(tx, ty, color, duration) {
      this.arcTargetX = tx;
      this.arcTargetY = ty;
      this.arcColor = color;
      this.arcActive = duration;
    }
    spawnSparks(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 65 + Math.random() * 170;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 20,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.4,
          size: 3 + Math.random() * 4.5,
          color
        });
      }
    }
    // ==================== UPDATE & DETERMINISTIC SIM ====================
    update(_time, delta) {
      if (this.isPaused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.pollGamepad(dt);
      this.stepSimulation(dt);
    }
    sim(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(step, remaining);
        this.stepSimulation(dt);
        remaining -= dt;
      }
    }
    setPaused(paused) {
      this.isPaused = paused;
    }
    pollGamepad(dt) {
      if (this.screen !== "playing") return;
      if (this.gamepadCooldown > 0) {
        this.gamepadCooldown -= dt;
        return;
      }
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      for (const pad of pads) {
        if (!pad) continue;
        if (pad.buttons[14]?.pressed || pad.axes[0] < -0.5) {
          this.handleNumberKey(0);
          this.gamepadCooldown = 0.22;
          return;
        }
        if (pad.buttons[13]?.pressed || pad.axes[1] > 0.5) {
          this.handleNumberKey(1);
          this.gamepadCooldown = 0.22;
          return;
        }
        if (pad.buttons[15]?.pressed || pad.axes[0] > 0.5) {
          this.handleNumberKey(2);
          this.gamepadCooldown = 0.22;
          return;
        }
        if (pad.buttons[0]?.pressed || pad.buttons[3]?.pressed) {
          this.replayWord();
          this.gamepadCooldown = 0.35;
          return;
        }
      }
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      const targetSpeed = this.phase === "round_complete" ? 2.4 : 0.22 + this.gearsLocked / GEARS_PER_ROUND * 1.45;
      this.carouselSpeed = import_phaser.default.Math.Linear(this.carouselSpeed, targetSpeed, Math.min(1, dt * 3));
      this.carouselAngle += this.carouselSpeed * dt;
      this.carouselSprite.setRotation(this.carouselAngle);
      for (let i = 0; i < this.gearsLocked; i++) {
        this.lockedGearSprites[i].setRotation(-this.carouselAngle * 1.6);
      }
      this.carouselGlow.setAlpha(0.08 + this.gearsLocked / GEARS_PER_ROUND * 0.22 + Math.sin(this.elapsed * 3.5) * 0.03);
      const bobY = Math.sin(this.elapsed * 2.8) * 6;
      const tilt = Math.sin(this.elapsed * 1.7) * 0.06;
      this.magnetContainer.setPosition(this.L.magnetX, this.L.magnetY + bobY).setRotation(tilt);
      this.arcTimer += dt;
      if (this.arcTimer > 2.6 && this.arcActive <= 0) {
        this.arcTimer = 0;
        const tx = this.cartContainer.visible ? this.cartContainer.x : this.L.trackStartX + 70;
        const ty = this.cartContainer.visible ? this.cartContainer.y : this.L.trackY;
        this.triggerMagneticArc(tx, ty, 6090495, 0.24);
      }
      this.diverterAngle = import_phaser.default.Math.Angle.RotateTo(this.diverterAngle, this.targetDiverterAngle, dt * 11);
      if (this.screen === "playing") {
        if (this.phase === "conveyor") {
          const conveyorSpeed = 0.165;
          this.cartProgress += conveyorSpeed * dt;
          this.conveyorOffset += 52 * dt;
          this.tickAccum += dt;
          if (this.tickAccum >= 0.42) {
            this.tickAccum = 0;
            this.audio?.playSfx("tick", { volume: 0.14, jitter: 0.04 });
          }
          if (this.cartProgress >= 1) {
            this.cartProgress = 1;
            this.phase = "branching";
            this.branchProgress = 0;
          }
          this.updateCartTransform();
        } else if (this.phase === "branching") {
          this.branchProgress += 0.62 * dt;
          this.conveyorOffset += 52 * dt;
          if (this.branchProgress >= 1) {
            this.branchProgress = 1;
            this.updateCartTransform();
            this.handleGateArrival();
          } else {
            this.updateCartTransform();
          }
        } else if (this.phase === "bouncing") {
          this.bounceT += dt * 1.55;
          if (this.bounceT >= 1) {
            this.phase = "conveyor";
            this.cartProgress = 0.22;
            this.branchProgress = 0;
            this.cartContainer.setRotation(0);
          } else {
            const eased = 1 - Math.pow(1 - this.bounceT, 2);
            const pos = this.getBranchPosition(this.bounceFromGate, 1 - eased);
            const wobble = Math.sin(this.bounceT * Math.PI * 5) * 0.14 * (1 - this.bounceT);
            this.cartContainer.setPosition(pos.x, pos.y).setRotation(wobble);
          }
        } else if (this.phase === "celebrating") {
          this.phaseTimer += dt;
          this.cartContainer.setAlpha(Math.max(0, 1 - this.phaseTimer * 1.3));
          if (this.phaseTimer >= 0.92) {
            this.spawnNextCart();
          }
        }
      } else {
        this.conveyorOffset += 22 * dt;
      }
      for (let i = this.flyingGears.length - 1; i >= 0; i--) {
        const fg = this.flyingGears[i];
        fg.t += dt * 1.45;
        if (fg.t >= 1) {
          fg.sprite.destroy();
          this.flyingGears.splice(i, 1);
          this.gearsLocked = Math.min(GEARS_PER_ROUND, Math.max(this.gearsLocked, fg.slotIndex + 1));
          this.updateLockedGearPositions();
          this.drawCarouselBase();
          this.updateHudText();
          const pos = this.getGearSocketPos(fg.slotIndex);
          this.spawnSparks(pos.x, pos.y, 18, 16769126);
          this.audio?.playSfx("gearLock", { volume: 0.8 });
        } else {
          const u = 1 - fg.t;
          const x = u * u * fg.startX + 2 * u * fg.t * fg.ctrlX + fg.t * fg.t * fg.targetX;
          const y = u * u * fg.startY + 2 * u * fg.t * fg.ctrlY + fg.t * fg.t * fg.targetY;
          fg.sprite.setPosition(x, y).setRotation(fg.t * Math.PI * 4);
        }
      }
      this.drawTracks();
      this.arcGfx.clear();
      if (this.arcActive > 0) {
        this.arcActive -= dt;
        this.drawMagneticArcs();
      }
      this.sparkGfx.clear();
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 120 * dt;
        const alpha = 1 - s.life / s.maxLife;
        this.sparkGfx.fillStyle(s.color, alpha);
        this.sparkGfx.fillCircle(s.x, s.y, s.size * alpha);
      }
      if (this.flashAlpha > 0) {
        this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.4);
        this.flashRect.setAlpha(this.flashAlpha);
      }
    }
    updateCartTransform() {
      if (!this.cartContainer.visible) return;
      if (this.phase === "conveyor") {
        const x = import_phaser.default.Math.Linear(this.L.trackStartX, this.L.junctionX, this.cartProgress);
        const bob = Math.sin(this.elapsed * 14) * 1.6;
        this.cartContainer.setPosition(x, this.L.trackY + bob).setRotation(0);
      } else if (this.phase === "branching" || this.phase === "tile_lock" || this.phase === "celebrating") {
        const pos = this.getBranchPosition(this.selectedGate, this.branchProgress);
        this.cartContainer.setPosition(pos.x, pos.y).setRotation(0);
      }
    }
    drawMagneticArcs() {
      const g = this.arcGfx;
      const poleOffset = 34 * this.L.magnetScale;
      const poleY = this.magnetContainer.y + 56 * this.L.magnetScale;
      const poles = [
        { x: this.magnetContainer.x - poleOffset, y: poleY },
        { x: this.magnetContainer.x + poleOffset, y: poleY }
      ];
      for (const pole of poles) {
        const segments = 6;
        g.lineStyle(6, this.arcColor, 0.35);
        this.strokeJaggedArc(g, pole.x, pole.y, this.arcTargetX, this.arcTargetY, segments, 16);
        g.lineStyle(2.5, 16777215, 0.92);
        this.strokeJaggedArc(g, pole.x, pole.y, this.arcTargetX, this.arcTargetY, segments, 12);
      }
    }
    strokeJaggedArc(g, x0, y0, x1, y1, segments, jitter) {
      g.beginPath();
      g.moveTo(x0, y0);
      for (let i = 1; i < segments; i++) {
        const t = i / segments;
        const mx = import_phaser.default.Math.Linear(x0, x1, t) + (Math.random() - 0.5) * jitter * 2;
        const my = import_phaser.default.Math.Linear(y0, y1, t) + (Math.random() - 0.5) * jitter * 2;
        g.lineTo(mx, my);
      }
      g.lineTo(x1, y1);
      g.strokePath();
    }
    // ==================== STATE SNAPSHOT ====================
    getStateSnapshot() {
      const accuracy = this.totalAttempts > 0 ? Math.round(this.correctAttempts / this.totalAttempts * 100) : 100;
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        round: this.round,
        gearsLocked: this.gearsLocked,
        gearsTarget: GEARS_PER_ROUND,
        selectedGate: this.selectedGate,
        phase: this.phase,
        activeWord: this.activeWord?.word ?? null,
        activeVowel: this.activeWord?.vowel ?? null,
        activeGate: this.activeWord?.gate ?? null,
        accuracy,
        player: {
          x: Math.round(this.cartContainer?.x ?? this.L?.trackStartX ?? 0),
          y: Math.round(this.cartContainer?.y ?? this.L?.trackY ?? 0),
          selectedGate: this.selectedGate
        }
      };
    }
  };

  // src/main.ts
  async function waitForFonts() {
    if (!("fonts" in document)) return;
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1200))
      ]);
    } catch {
    }
  }
  async function boot() {
    await waitForFonts();
    const audio = new WorkshopAudio();
    void audio.preload();
    const titleOverlay = document.getElementById("title-overlay");
    const playBtn = document.getElementById("play-btn");
    const controlsHint = document.getElementById("controls-hint");
    const victoryOverlay = document.getElementById("victory-overlay");
    const victoryTitle = document.getElementById("victory-title");
    const statScore = document.getElementById("stat-score");
    const statGears = document.getElementById("stat-gears");
    const statAccuracy = document.getElementById("stat-accuracy");
    const nextRoundBtn = document.getElementById("next-round-btn");
    const replayBtn = document.getElementById("replay-btn");
    const isTouch = window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window;
    if (isTouch && controlsHint) {
      controlsHint.textContent = "Tap any gate to switch the track \u2022 Tap the cart to hear the word";
    }
    let activeScene = null;
    let sceneReady = false;
    const startGameplay = () => {
      if (!sceneReady || !activeScene) return;
      titleOverlay.classList.add("hidden");
      victoryOverlay.classList.add("hidden");
      activeScene.startGame();
    };
    const scene = new GearworksScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#2c1a0e",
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
      scene: []
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    game.scene.add("GearworksScene", scene, true, {
      audio,
      callbacks: {
        onReady: () => {
          activeScene = scene;
          sceneReady = true;
          playBtn.disabled = false;
          playBtn.textContent = "PLAY";
        },
        onRoundComplete: (stats) => {
          victoryTitle.textContent = `Round ${stats.round} Complete!`;
          statScore.textContent = String(stats.score);
          statGears.textContent = `${stats.gears} / ${stats.target}`;
          statAccuracy.textContent = `${stats.accuracy}%`;
          victoryOverlay.classList.remove("hidden");
        }
      }
    });
    playBtn.addEventListener("click", startGameplay);
    nextRoundBtn.addEventListener("click", () => {
      if (!activeScene) return;
      victoryOverlay.classList.add("hidden");
      activeScene.startNextRound();
    });
    replayBtn.addEventListener("click", () => {
      if (!activeScene) return;
      victoryOverlay.classList.add("hidden");
      activeScene.restartGame();
    });
    window.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && !titleOverlay.classList.contains("hidden")) {
        e.preventDefault();
        startGameplay();
      }
    });
    window.game = {
      get state() {
        if (!activeScene) {
          return {
            screen: "title",
            score: 0,
            lives: 3,
            round: 1,
            gearsLocked: 0,
            gearsTarget: 8,
            selectedGate: "ar",
            phase: "idle",
            activeWord: null,
            activeVowel: null,
            activeGate: null,
            accuracy: 100,
            player: { x: 0, y: 0, selectedGate: "ar" }
          };
        }
        return activeScene.getStateSnapshot();
      },
      sim(seconds) {
        activeScene?.sim(seconds);
      },
      pause() {
        activeScene?.setPaused(true);
      },
      resume() {
        activeScene?.setPaused(false);
      },
      selectGate(gate) {
        activeScene?.selectGate(gate);
      },
      pickSubVowel(vowel) {
        activeScene?.pickSubVowel(vowel);
      },
      replayWord() {
        activeScene?.replayWord();
      },
      startGame() {
        startGameplay();
      },
      nextRound() {
        if (!activeScene) return;
        victoryOverlay.classList.add("hidden");
        activeScene.startNextRound();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVQ1ZVRMSi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vc291bmRNYW5hZ2VyLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2VhcndvcmtzU2NlbmUudHMiLCAiLi4vc3JjL2FydC93b3JkSWNvbnMudHMiLCAiLi4vc3JjL2RhdGEvd29yZHMudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgV29ya3Nob3BBdWRpbyB9IGZyb20gJy4vYXVkaW8vc291bmRNYW5hZ2VyJztcbmltcG9ydCB7IEdlYXJ3b3Jrc1NjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2VhcndvcmtzU2NlbmUnO1xuaW1wb3J0IHR5cGUgeyBHYXRlSWQgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gd2FpdEZvckZvbnRzKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoISgnZm9udHMnIGluIGRvY3VtZW50KSkgcmV0dXJuO1xuICB0cnkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDEyMDApKSxcbiAgICBdKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gQ29udGludWUgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzXG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgd2FpdEZvckZvbnRzKCk7XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgV29ya3Nob3BBdWRpbygpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBjb25zdCBwbGF5QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYXktYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIGNvbnN0IGNvbnRyb2xzSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9scy1oaW50JykgYXMgSFRNTERpdkVsZW1lbnQ7XG5cbiAgY29uc3QgdmljdG9yeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1vdmVybGF5JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIGNvbnN0IHZpY3RvcnlUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIGNvbnN0IHN0YXRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIGNvbnN0IHN0YXRHZWFycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWdlYXJzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIGNvbnN0IHN0YXRBY2N1cmFjeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWFjY3VyYWN5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIGNvbnN0IG5leHRSb3VuZEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCduZXh0LXJvdW5kLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBjb25zdCByZXBsYXlCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwbGF5LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGNvbnN0IGlzVG91Y2ggPVxuICAgIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyB8fCAnb250b3VjaHN0YXJ0JyBpbiB3aW5kb3c7XG4gIGlmIChpc1RvdWNoICYmIGNvbnRyb2xzSGludCkge1xuICAgIGNvbnRyb2xzSGludC50ZXh0Q29udGVudCA9ICdUYXAgYW55IGdhdGUgdG8gc3dpdGNoIHRoZSB0cmFjayBcdTIwMjIgVGFwIHRoZSBjYXJ0IHRvIGhlYXIgdGhlIHdvcmQnO1xuICB9XG5cbiAgbGV0IGFjdGl2ZVNjZW5lOiBHZWFyd29ya3NTY2VuZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2NlbmVSZWFkeSA9IGZhbHNlO1xuXG4gIGNvbnN0IHN0YXJ0R2FtZXBsYXkgPSAoKSA9PiB7XG4gICAgaWYgKCFzY2VuZVJlYWR5IHx8ICFhY3RpdmVTY2VuZSkgcmV0dXJuO1xuICAgIHRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB2aWN0b3J5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBhY3RpdmVTY2VuZS5zdGFydEdhbWUoKTtcbiAgfTtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBHZWFyd29ya3NTY2VuZSgpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMmMxYTBlJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgZ2FtZS5zY2VuZS5hZGQoJ0dlYXJ3b3Jrc1NjZW5lJywgc2NlbmUsIHRydWUsIHtcbiAgICBhdWRpbyxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIG9uUmVhZHk6ICgpID0+IHtcbiAgICAgICAgYWN0aXZlU2NlbmUgPSBzY2VuZTtcbiAgICAgICAgc2NlbmVSZWFkeSA9IHRydWU7XG4gICAgICAgIHBsYXlCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgICAgcGxheUJ0bi50ZXh0Q29udGVudCA9ICdQTEFZJztcbiAgICAgIH0sXG4gICAgICBvblJvdW5kQ29tcGxldGU6IChzdGF0czoge1xuICAgICAgICByb3VuZDogbnVtYmVyO1xuICAgICAgICBzY29yZTogbnVtYmVyO1xuICAgICAgICBnZWFyczogbnVtYmVyO1xuICAgICAgICB0YXJnZXQ6IG51bWJlcjtcbiAgICAgICAgYWNjdXJhY3k6IG51bWJlcjtcbiAgICAgIH0pID0+IHtcbiAgICAgICAgdmljdG9yeVRpdGxlLnRleHRDb250ZW50ID0gYFJvdW5kICR7c3RhdHMucm91bmR9IENvbXBsZXRlIWA7XG4gICAgICAgIHN0YXRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0cy5zY29yZSk7XG4gICAgICAgIHN0YXRHZWFycy50ZXh0Q29udGVudCA9IGAke3N0YXRzLmdlYXJzfSAvICR7c3RhdHMudGFyZ2V0fWA7XG4gICAgICAgIHN0YXRBY2N1cmFjeS50ZXh0Q29udGVudCA9IGAke3N0YXRzLmFjY3VyYWN5fSVgO1xuICAgICAgICB2aWN0b3J5T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH0sXG4gICAgfSxcbiAgfSk7XG5cbiAgcGxheUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN0YXJ0R2FtZXBsYXkpO1xuICBuZXh0Um91bmRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgaWYgKCFhY3RpdmVTY2VuZSkgcmV0dXJuO1xuICAgIHZpY3RvcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGFjdGl2ZVNjZW5lLnN0YXJ0TmV4dFJvdW5kKCk7XG4gIH0pO1xuICByZXBsYXlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgaWYgKCFhY3RpdmVTY2VuZSkgcmV0dXJuO1xuICAgIHZpY3RvcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIGFjdGl2ZVNjZW5lLnJlc3RhcnRHYW1lKCk7XG4gIH0pO1xuXG4gIC8vIEFsbG93IEVudGVyIC8gU3BhY2UgdG8gc3RhcnQgZnJvbSB0aXRsZSBvdmVybGF5XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICBpZiAoKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpICYmICF0aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc3RhcnRHYW1lcGxheSgpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGRlYnVnZ2luZ1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICBpZiAoIWFjdGl2ZVNjZW5lKSB7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiAndGl0bGUnIGFzIGNvbnN0LFxuICAgICAgICAgIHNjb3JlOiAwLFxuICAgICAgICAgIGxpdmVzOiAzLFxuICAgICAgICAgIHJvdW5kOiAxLFxuICAgICAgICAgIGdlYXJzTG9ja2VkOiAwLFxuICAgICAgICAgIGdlYXJzVGFyZ2V0OiA4LFxuICAgICAgICAgIHNlbGVjdGVkR2F0ZTogJ2FyJyBhcyBjb25zdCxcbiAgICAgICAgICBwaGFzZTogJ2lkbGUnIGFzIGNvbnN0LFxuICAgICAgICAgIGFjdGl2ZVdvcmQ6IG51bGwsXG4gICAgICAgICAgYWN0aXZlVm93ZWw6IG51bGwsXG4gICAgICAgICAgYWN0aXZlR2F0ZTogbnVsbCxcbiAgICAgICAgICBhY2N1cmFjeTogMTAwLFxuICAgICAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwLCBzZWxlY3RlZEdhdGU6ICdhcicgYXMgY29uc3QgfSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBhY3RpdmVTY2VuZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBhY3RpdmVTY2VuZT8uc2ltKHNlY29uZHMpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBhY3RpdmVTY2VuZT8uc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgYWN0aXZlU2NlbmU/LnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzZWxlY3RHYXRlKGdhdGU6IEdhdGVJZCkge1xuICAgICAgYWN0aXZlU2NlbmU/LnNlbGVjdEdhdGUoZ2F0ZSk7XG4gICAgfSxcbiAgICBwaWNrU3ViVm93ZWwodm93ZWw6ICdlcicgfCAnaXInIHwgJ3VyJykge1xuICAgICAgYWN0aXZlU2NlbmU/LnBpY2tTdWJWb3dlbCh2b3dlbCk7XG4gICAgfSxcbiAgICByZXBsYXlXb3JkKCkge1xuICAgICAgYWN0aXZlU2NlbmU/LnJlcGxheVdvcmQoKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHN0YXJ0R2FtZXBsYXkoKTtcbiAgICB9LFxuICAgIG5leHRSb3VuZCgpIHtcbiAgICAgIGlmICghYWN0aXZlU2NlbmUpIHJldHVybjtcbiAgICAgIHZpY3RvcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgYWN0aXZlU2NlbmUuc3RhcnROZXh0Um91bmQoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBXb3Jrc2hvcEF1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdib3NzeV9yX2dlYXJ3b3Jrc19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2dlYXJ3b3Jrcy5tcDMnLFxuICAgICAgc3dpdGNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9zd2l0Y2gud2F2JyxcbiAgICAgIHphcDogJ2Fzc2V0cy9hdWRpby9zZnhfemFwLndhdicsXG4gICAgICBjaGltZTogJ2Fzc2V0cy9hdWRpby9zZnhfY2hpbWUud2F2JyxcbiAgICAgIGdlYXJMb2NrOiAnYXNzZXRzL2F1ZGlvL3NmeF9nZWFyX2xvY2sud2F2JyxcbiAgICAgIGZpeno6ICdhc3NldHMvYXVkaW8vc2Z4X2Zpenoud2F2JyxcbiAgICAgIGZhbmZhcmU6ICdhc3NldHMvYXVkaW8vc2Z4X2ZhbmZhcmUud2F2JyxcbiAgICAgIHRpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3RpY2sud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoXG4gICAga2V5OiAnc3dpdGNoJyB8ICd6YXAnIHwgJ2NoaW1lJyB8ICdnZWFyTG9jaycgfCAnZml6eicgfCAnZmFuZmFyZScgfCAndGljaycsXG4gICAgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfVxuICApOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKG11dGVkICYmIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmICdzcGVlY2hTeW50aGVzaXMnIGluIHdpbmRvdykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgd2luZG93LnNwZWVjaFN5bnRoZXNpcy5jYW5jZWwoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmUgc3BlZWNoIHN5bnRoZXNpcyBlcnJvcnMgb24gcmVzdHJpY3RlZCBwbGF0Zm9ybXNcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgLyoqXG4gICAqIFNwZWFrcyB0aGUgdGFyZ2V0IHdvcmQgY2xlYXJseSB1c2luZyBXZWIgU3BlZWNoIEFQSSwgd2l0aCBncmFjZWZ1bCBmYWxsYmFjay5cbiAgICovXG4gIHB1YmxpYyBzcGVha1dvcmQod29yZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgaWYgKHR5cGVvZiB3aW5kb3cgPT09ICd1bmRlZmluZWQnIHx8ICEoJ3NwZWVjaFN5bnRoZXNpcycgaW4gd2luZG93KSkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzeW50aCA9IHdpbmRvdy5zcGVlY2hTeW50aGVzaXM7XG4gICAgICBzeW50aC5jYW5jZWwoKTtcbiAgICAgIGNvbnN0IHV0dGVyID0gbmV3IFNwZWVjaFN5bnRoZXNpc1V0dGVyYW5jZSh3b3JkKTtcbiAgICAgIHV0dGVyLmxhbmcgPSAnZW4tVVMnO1xuICAgICAgdXR0ZXIucmF0ZSA9IDAuODg7XG4gICAgICB1dHRlci5waXRjaCA9IDEuMDU7XG4gICAgICB1dHRlci52b2x1bWUgPSAwLjk1O1xuICAgICAgY29uc3Qgdm9pY2VzID0gc3ludGguZ2V0Vm9pY2VzKCk7XG4gICAgICBjb25zdCBlblZvaWNlID1cbiAgICAgICAgdm9pY2VzLmZpbmQoKHYpID0+IHYubGFuZy5zdGFydHNXaXRoKCdlbi1VUycpICYmIC9uYXR1cmFsfGdvb2dsZXxzYW1hbnRoYXxhcmlhL2kudGVzdCh2Lm5hbWUpKSB8fFxuICAgICAgICB2b2ljZXMuZmluZCgodikgPT4gdi5sYW5nLnN0YXJ0c1dpdGgoJ2VuJykpO1xuICAgICAgaWYgKGVuVm9pY2UpIHV0dGVyLnZvaWNlID0gZW5Wb2ljZTtcbiAgICAgIHN5bnRoLnNwZWFrKHV0dGVyKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEdyYWNlZnVsIGZhbGxiYWNrIHdoZW4gc3BlZWNoIHN5bnRoZXNpcyBpcyB1bmF2YWlsYWJsZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIGlmICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiAnc3BlZWNoU3ludGhlc2lzJyBpbiB3aW5kb3cpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHdpbmRvdy5zcGVlY2hTeW50aGVzaXMuY2FuY2VsKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gSWdub3JlXG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgcmVnaXN0ZXJXb3JkSWNvblRleHR1cmVzIH0gZnJvbSAnLi4vYXJ0L3dvcmRJY29ucyc7XG5pbXBvcnQgeyBXb3Jrc2hvcEF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8vc291bmRNYW5hZ2VyJztcbmltcG9ydCB7IGJ1aWxkUm91bmRXb3JkcywgR0FURV9NRVRBLCBHQVRFX09SREVSLCBHRUFSU19QRVJfUk9VTkQgfSBmcm9tICcuLi9kYXRhL3dvcmRzJztcbmltcG9ydCB0eXBlIHsgQ2FydFBoYXNlLCBHYW1lU2NyZWVuLCBHYW1lU3RhdGVTbmFwc2hvdCwgR2F0ZUlkLCBWb3dlbFRlYW0sIFdvcmRJdGVtIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgTGF5b3V0TWV0cmljcyB7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICBpc0NvbXBhY3Q6IGJvb2xlYW47XG4gIGNhcm91c2VsWDogbnVtYmVyO1xuICBjYXJvdXNlbFk6IG51bWJlcjtcbiAgY2Fyb3VzZWxSYWRpdXM6IG51bWJlcjtcbiAgbWFnbmV0WDogbnVtYmVyO1xuICBtYWduZXRZOiBudW1iZXI7XG4gIG1hZ25ldFNjYWxlOiBudW1iZXI7XG4gIHRyYWNrU3RhcnRYOiBudW1iZXI7XG4gIGp1bmN0aW9uWDogbnVtYmVyO1xuICB0cmFja1k6IG51bWJlcjtcbiAgZ2F0ZVg6IG51bWJlcjtcbiAgZ2F0ZVlzOiBSZWNvcmQ8R2F0ZUlkLCBudW1iZXI+O1xuICBnYXRlU2NhbGU6IG51bWJlcjtcbiAgY2FydFNjYWxlOiBudW1iZXI7XG4gIGRvY2tZOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ1NwYXJrIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbHlpbmdHZWFyIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHN0YXJ0WDogbnVtYmVyO1xuICBzdGFydFk6IG51bWJlcjtcbiAgY3RybFg6IG51bWJlcjtcbiAgY3RybFk6IG51bWJlcjtcbiAgdGFyZ2V0WDogbnVtYmVyO1xuICB0YXJnZXRZOiBudW1iZXI7XG4gIHQ6IG51bWJlcjtcbiAgc2xvdEluZGV4OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NlbmVDYWxsYmFja3Mge1xuICBvblJlYWR5OiAoKSA9PiB2b2lkO1xuICBvblJvdW5kQ29tcGxldGU6IChzdGF0czogeyByb3VuZDogbnVtYmVyOyBzY29yZTogbnVtYmVyOyBnZWFyczogbnVtYmVyOyB0YXJnZXQ6IG51bWJlcjsgYWNjdXJhY3k6IG51bWJlciB9KSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2VhcndvcmtzU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogV29ya3Nob3BBdWRpbztcbiAgcHJpdmF0ZSBjYWxsYmFja3MhOiBTY2VuZUNhbGxiYWNrcztcblxuICAvLyBHYW1lIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgcm91bmQgPSAxO1xuICBwcml2YXRlIGdlYXJzTG9ja2VkID0gMDtcbiAgcHJpdmF0ZSB0b3RhbEF0dGVtcHRzID0gMDtcbiAgcHJpdmF0ZSBjb3JyZWN0QXR0ZW1wdHMgPSAwO1xuICBwcml2YXRlIHNlbGVjdGVkR2F0ZTogR2F0ZUlkID0gJ2FyJztcbiAgcHJpdmF0ZSBwaGFzZTogQ2FydFBoYXNlID0gJ2lkbGUnO1xuICBwcml2YXRlIHdvcmREZWNrOiBXb3JkSXRlbVtdID0gW107XG4gIHByaXZhdGUgY3VycmVudFdvcmRJbmRleCA9IDA7XG4gIHByaXZhdGUgYWN0aXZlV29yZDogV29yZEl0ZW0gfCBudWxsID0gbnVsbDtcblxuICAvLyBDb252ZXlvciAmIG1vdGlvbiBzdGF0ZVxuICBwcml2YXRlIGNhcnRQcm9ncmVzcyA9IDA7IC8vIDAuLjEgb24gbWFpbiB0cmFjaywgdGhlbiAwLi4xIG9uIGJyYW5jaFxuICBwcml2YXRlIGJyYW5jaFByb2dyZXNzID0gMDtcbiAgcHJpdmF0ZSBwaGFzZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBjb252ZXlvck9mZnNldCA9IDA7XG4gIHByaXZhdGUgZGl2ZXJ0ZXJBbmdsZSA9IDA7XG4gIHByaXZhdGUgdGFyZ2V0RGl2ZXJ0ZXJBbmdsZSA9IDA7XG4gIHByaXZhdGUgY2Fyb3VzZWxBbmdsZSA9IDA7XG4gIHByaXZhdGUgY2Fyb3VzZWxTcGVlZCA9IDAuMjI7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgYXJjVGltZXIgPSAwO1xuICBwcml2YXRlIGFyY0FjdGl2ZSA9IDA7XG4gIHByaXZhdGUgYXJjVGFyZ2V0WCA9IDA7XG4gIHByaXZhdGUgYXJjVGFyZ2V0WSA9IDA7XG4gIHByaXZhdGUgYXJjQ29sb3IgPSAweDVjZWVmZjtcbiAgcHJpdmF0ZSBmbGFzaEFscGhhID0gMDtcbiAgcHJpdmF0ZSBib3VuY2VGcm9tR2F0ZTogR2F0ZUlkID0gJ2FyJztcbiAgcHJpdmF0ZSBib3VuY2VUID0gMDtcbiAgcHJpdmF0ZSB0aWNrQWNjdW0gPSAwO1xuICBwcml2YXRlIGlzUGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgZ2FtZXBhZENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBpc1RvdWNoRGV2aWNlID0gZmFsc2U7XG5cbiAgLy8gTGF5b3V0XG4gIHByaXZhdGUgTCE6IExheW91dE1ldHJpY3M7XG5cbiAgLy8gRGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0cmFja0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhcmNHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3BhcmtHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZmxhc2hSZWN0ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcblxuICAvLyBDYXJvdXNlbFxuICBwcml2YXRlIGNhcm91c2VsQmFzZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjYXJvdXNlbFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjYXJvdXNlbEdsb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIGxvY2tlZEdlYXJTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIGNhcm91c2VsTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmbHlpbmdHZWFyczogRmx5aW5nR2VhcltdID0gW107XG5cbiAgLy8gQm9zc3kgUiBNYWduZXRcbiAgcHJpdmF0ZSBtYWduZXRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG1hZ25ldFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBtYWduZXRSQmFkZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIFNvcnRpbmcgR2F0ZXNcbiAgcHJpdmF0ZSBnYXRlQ29udGFpbmVyczogUmVjb3JkPEdhdGVJZCwgUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcj4gPSB7fSBhcyBSZWNvcmQ8XG4gICAgR2F0ZUlkLFxuICAgIFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXJcbiAgPjtcbiAgcHJpdmF0ZSBnYXRlRnJhbWVzOiBSZWNvcmQ8R2F0ZUlkLCBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U+ID0ge30gYXMgUmVjb3JkPEdhdGVJZCwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlPjtcbiAgcHJpdmF0ZSBnYXRlUGxhdGVCZzogUmVjb3JkPEdhdGVJZCwgUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzPiA9IHt9IGFzIFJlY29yZDxHYXRlSWQsIFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcz47XG4gIHByaXZhdGUgZ2F0ZUxhYmVsczogUmVjb3JkPEdhdGVJZCwgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ+ID0ge30gYXMgUmVjb3JkPEdhdGVJZCwgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ+O1xuICBwcml2YXRlIGdhdGVLZXlCYWRnZXM6IFJlY29yZDxHYXRlSWQsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PiA9IHt9IGFzIFJlY29yZDxHYXRlSWQsIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0PjtcblxuICAvLyBXb3JkIENhcnRcbiAgcHJpdmF0ZSBjYXJ0Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBjYXJ0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNhcnRJY29uITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNhcnRXb3JkVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNhcnRIaW50VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNhcnRTcGVha2VyUmluZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBIVURcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZFJvdW5kVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZEdlYXJzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFN0YXR1c0Jhbm5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkU3RhdHVzQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaHVkU3RhdHVzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGhlYXJCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gQm90dG9tIEdhdGUgRG9ja1xuICBwcml2YXRlIGRvY2tDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGRvY2tCdXR0b25zOiBSZWNvcmQ8R2F0ZUlkLCB7IGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjsgYmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljczsgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0IH0+ID1cbiAgICB7fSBhcyBSZWNvcmQ8R2F0ZUlkLCB7IGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjsgYmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljczsgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0IH0+O1xuXG4gIC8vIGVyL2lyL3VyIFRpbGUtTG9jayBNb2RhbCAoaW4tY2FudmFzKVxuICBwcml2YXRlIHRpbGVMb2NrQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0aWxlTG9ja0JhY2tkcm9wITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB0aWxlTG9ja1BhbmVsQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGlsZUxvY2tJY29uITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRpbGVMb2NrV29yZFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aWxlTG9ja1Byb21wdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aWxlTG9ja0J1dHRvbnM6IEFycmF5PHsgdm93ZWw6ICdlcicgfCAnaXInIHwgJ3VyJzsgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIH0+ID0gW107XG5cbiAgLy8gUGFydGljbGVzXG4gIHByaXZhdGUgc3BhcmtzOiBGbG9hdGluZ1NwYXJrW10gPSBbXTtcblxuICAvLyBSZXNpemUgbGlzdGVuZXIgcmVmIGZvciBjbGVhbiB0ZWFyZG93blxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHZWFyd29ya3NTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogeyBhdWRpbz86IFdvcmtzaG9wQXVkaW87IGNhbGxiYWNrcz86IFNjZW5lQ2FsbGJhY2tzIH0pOiB2b2lkIHtcbiAgICBpZiAoZGF0YT8uYXVkaW8pIHRoaXMuYXVkaW8gPSBkYXRhLmF1ZGlvO1xuICAgIGlmIChkYXRhPy5jYWxsYmFja3MpIHRoaXMuY2FsbGJhY2tzID0gZGF0YS5jYWxsYmFja3M7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMucm91bmQgPSAxO1xuICAgIHRoaXMuZ2VhcnNMb2NrZWQgPSAwO1xuICAgIHRoaXMudG90YWxBdHRlbXB0cyA9IDA7XG4gICAgdGhpcy5jb3JyZWN0QXR0ZW1wdHMgPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWRHYXRlID0gJ2FyJztcbiAgICB0aGlzLnBoYXNlID0gJ2lkbGUnO1xuICAgIHRoaXMuYWN0aXZlV29yZCA9IG51bGw7XG4gICAgdGhpcy5jYXJ0UHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuYnJhbmNoUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLmZseWluZ0dlYXJzID0gW107XG4gICAgdGhpcy5sb2NrZWRHZWFyU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmlzVG91Y2hEZXZpY2UgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgICh3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgfHwgJ29udG91Y2hzdGFydCcgaW4gd2luZG93KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd29ya2JlbmNoJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy93b3JrYmVuY2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdib3NzeV9yX21hZ25ldCcsICdhc3NldHMvc3ByaXRlcy9ib3NzeV9yX21hZ25ldC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dvcmRfY2FydCcsICdhc3NldHMvc3ByaXRlcy93b3JkX2NhcnQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnb2xkZW5fZ2VhcicsICdhc3NldHMvc3ByaXRlcy9nb2xkZW5fZ2Vhci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nhcm91c2VsX2h1YicsICdhc3NldHMvc3ByaXRlcy9jYXJvdXNlbF9odWIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdicmFzc19nYXRlJywgJ2Fzc2V0cy9zcHJpdGVzL2JyYXNzX2dhdGUucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHJlZ2lzdGVyV29yZEljb25UZXh0dXJlcyh0aGlzKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICB0aGlzLkwgPSB0aGlzLmNvbXB1dGVMYXlvdXQodywgaCk7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kIHdvcmtiZW5jaFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKHcgLyAyLCBoIC8gMiwgJ3dvcmtiZW5jaCcpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gMi4gQ29udmV5b3IgJiBicmFuY2ggdHJhY2tzIGdyYXBoaWNzIGxheWVyXG4gICAgdGhpcy50cmFja0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyAzLiBDbG9ja3dvcmsgQ2Fyb3VzZWwgKGxlZnQpXG4gICAgdGhpcy5jcmVhdGVDYXJvdXNlbCgpO1xuXG4gICAgLy8gNC4gU29ydGluZyBHYXRlcyAocmlnaHQpXG4gICAgdGhpcy5jcmVhdGVHYXRlcygpO1xuXG4gICAgLy8gNS4gV29yZCBDYXJ0ICh0cmF2ZWxzIGFsb25nIHRyYWNrKVxuICAgIHRoaXMuY3JlYXRlV29yZENhcnQoKTtcblxuICAgIC8vIDYuIEJvc3N5IFIgTWFnbmV0IChob3ZlcnMgYWJvdmUgdHJhY2sgZW50cmFuY2UpXG4gICAgdGhpcy5jcmVhdGVCb3NzeVJNYWduZXQoKTtcblxuICAgIC8vIDcuIE1hZ25ldGljIEFyY3MgJiBTcGFya2xlcyBWRlggbGF5ZXJzXG4gICAgdGhpcy5hcmNHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE2KTtcbiAgICB0aGlzLnNwYXJrR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNyk7XG4gICAgdGhpcy5mbGFzaFJlY3QgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIsIHcsIGgsIDB4ZmZlNDg0LCAwKVxuICAgICAgLnNldERlcHRoKDE4KVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwKTtcblxuICAgIC8vIDguIEhVRCAmIEJvdHRvbSBHYXRlIERvY2tcbiAgICB0aGlzLmNyZWF0ZUh1ZCgpO1xuICAgIHRoaXMuY3JlYXRlR2F0ZURvY2soKTtcblxuICAgIC8vIDkuIGVyL2lyL3VyIEJvc3N5IFIgVGlsZS1Mb2NrIE1vZGFsXG4gICAgdGhpcy5jcmVhdGVUaWxlTG9ja01vZGFsKCk7XG5cbiAgICAvLyAxMC4gSW5wdXQgYmluZGluZ3NcbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcblxuICAgIC8vIDExLiBBcHBseSByZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lLmlzQWN0aXZlKCkpIHJldHVybjtcbiAgICAgIHRoaXMuTCA9IHRoaXMuY29tcHV0ZUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbGxiYWNrcz8ub25SZWFkeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogTGF5b3V0TWV0cmljcyB7XG4gICAgY29uc3QgaXNDb21wYWN0ID0gdyA8IDkwMCB8fCBoIDwgNTAwO1xuICAgIGNvbnN0IGNhcm91c2VsUmFkaXVzID0gTWF0aC5taW4odyAqIDAuMDk4LCBoICogMC4yMik7XG4gICAgY29uc3QgY2Fyb3VzZWxYID0gTWF0aC5tYXgoY2Fyb3VzZWxSYWRpdXMgKyAyNCwgdyAqIDAuMTM1KTtcbiAgICBjb25zdCBjYXJvdXNlbFkgPSBoICogMC41MTtcblxuICAgIGNvbnN0IHRyYWNrU3RhcnRYID0gTWF0aC5tYXgoY2Fyb3VzZWxYICsgY2Fyb3VzZWxSYWRpdXMgKyAzOCwgdyAqIDAuMjk1KTtcbiAgICBjb25zdCBqdW5jdGlvblggPSB3ICogMC41ODU7XG4gICAgY29uc3QgZ2F0ZVggPSB3ICogMC44NTU7XG4gICAgY29uc3QgdHJhY2tZID0gaCAqIDAuNTM7XG5cbiAgICBjb25zdCBnYXRlU3BhblkgPSBNYXRoLm1pbihoICogMC4yNjUsIDE5NSk7XG4gICAgY29uc3QgZ2F0ZVlzOiBSZWNvcmQ8R2F0ZUlkLCBudW1iZXI+ID0ge1xuICAgICAgYXI6IE1hdGgubWF4KDg4LCB0cmFja1kgLSBnYXRlU3BhblkpLFxuICAgICAgb3I6IHRyYWNrWSxcbiAgICAgIGVyX2lyX3VyOiBNYXRoLm1pbihoIC0gNzQsIHRyYWNrWSArIGdhdGVTcGFuWSksXG4gICAgfTtcblxuICAgIGNvbnN0IG1hZ25ldFggPSB0cmFja1N0YXJ0WCArIChqdW5jdGlvblggLSB0cmFja1N0YXJ0WCkgKiAwLjMyO1xuICAgIGNvbnN0IG1hZ25ldFkgPSBNYXRoLm1heCg5MiwgdHJhY2tZIC0gTWF0aC5taW4oaCAqIDAuMjcsIDE3NSkpO1xuICAgIGNvbnN0IG1hZ25ldFNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4odyAvIDEyODAsIGggLyA3MjApICogMC41MiwgMC4zLCAwLjU2KTtcbiAgICBjb25zdCBnYXRlU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbih3IC8gMTI4MCwgaCAvIDcyMCkgKiAwLjYyLCAwLjM2LCAwLjY2KTtcbiAgICBjb25zdCBjYXJ0U2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbih3IC8gMTI4MCwgaCAvIDcyMCkgKiAwLjU4LCAwLjM0LCAwLjYyKTtcblxuICAgIHJldHVybiB7XG4gICAgICB3LFxuICAgICAgaCxcbiAgICAgIGlzQ29tcGFjdCxcbiAgICAgIGNhcm91c2VsWCxcbiAgICAgIGNhcm91c2VsWSxcbiAgICAgIGNhcm91c2VsUmFkaXVzLFxuICAgICAgbWFnbmV0WCxcbiAgICAgIG1hZ25ldFksXG4gICAgICBtYWduZXRTY2FsZSxcbiAgICAgIHRyYWNrU3RhcnRYLFxuICAgICAganVuY3Rpb25YLFxuICAgICAgdHJhY2tZLFxuICAgICAgZ2F0ZVgsXG4gICAgICBnYXRlWXMsXG4gICAgICBnYXRlU2NhbGUsXG4gICAgICBjYXJ0U2NhbGUsXG4gICAgICBkb2NrWTogaCAtIChpc0NvbXBhY3QgPyAzNCA6IDQyKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVDYXJvdXNlbCgpOiB2b2lkIHtcbiAgICB0aGlzLmNhcm91c2VsQmFzZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5jYXJvdXNlbEdsb3cgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgODAsIDB4ZmZkNTVjLCAwLjA4KS5zZXREZXB0aCgzKTtcbiAgICB0aGlzLmNhcm91c2VsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Nhcm91c2VsX2h1YicpLnNldERlcHRoKDYpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBHRUFSU19QRVJfUk9VTkQ7IGkrKykge1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdnb2xkZW5fZ2VhcicpLnNldERlcHRoKDcpLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5sb2NrZWRHZWFyU3ByaXRlcy5wdXNoKGcpO1xuICAgIH1cblxuICAgIHRoaXMuY2Fyb3VzZWxMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQ0FST1VTRUwgMC84Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhIE9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZThhOCcsXG4gICAgICAgIHN0cm9rZTogJyMzYzFlMDcnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoOCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUdhdGVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZ2F0ZUlkIG9mIEdBVEVfT1JERVIpIHtcbiAgICAgIGNvbnN0IG1ldGEgPSBHQVRFX01FVEFbZ2F0ZUlkXTtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg3KTtcblxuICAgICAgY29uc3QgZnJhbWUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYnJhc3NfZ2F0ZScpLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3QgcGxhdGVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIG1ldGEubGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhIE9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGdhdGVJZCA9PT0gJ2VyX2lyX3VyJyA/ICcyMnB4JyA6ICczMHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY4ZTYnLFxuICAgICAgICAgIHN0cm9rZTogJyMzYjFlMDgnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBrZXlCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIG1ldGEua2V5TGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhIE9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyMzYjFlMDgnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyNmZmUzOGEnLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoW2ZyYW1lLCBwbGF0ZUJnLCBsYWJlbCwga2V5QmFkZ2VdKTtcbiAgICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC05NSwgLTY1LCAxOTAsIDEzMCksIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyk7XG4gICAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMuc2VsZWN0R2F0ZShnYXRlSWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5nYXRlQ29udGFpbmVyc1tnYXRlSWRdID0gY29udGFpbmVyO1xuICAgICAgdGhpcy5nYXRlRnJhbWVzW2dhdGVJZF0gPSBmcmFtZTtcbiAgICAgIHRoaXMuZ2F0ZVBsYXRlQmdbZ2F0ZUlkXSA9IHBsYXRlQmc7XG4gICAgICB0aGlzLmdhdGVMYWJlbHNbZ2F0ZUlkXSA9IGxhYmVsO1xuICAgICAgdGhpcy5nYXRlS2V5QmFkZ2VzW2dhdGVJZF0gPSBrZXlCYWRnZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVdvcmRDYXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuY2FydENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMSkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmNhcnRTcGVha2VyUmluZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5jYXJ0U3BlYWtlclJpbmcubGluZVN0eWxlKDUsIDB4ZmZlMDY2LCAwLjk1KTtcbiAgICB0aGlzLmNhcnRTcGVha2VyUmluZy5zdHJva2VDaXJjbGUoMCwgMCwgODIpO1xuXG4gICAgdGhpcy5jYXJ0U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3dvcmRfY2FydCcpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuY2FydEljb24gPSB0aGlzLmFkZC5pbWFnZSgtNTgsIDAsICdpY29uX2NhcicpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuY2FydFdvcmRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDI0LCAtOCwgJ2MgXyBfJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhIE9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzhweCcsXG4gICAgICAgIGNvbG9yOiAnIzNiMWYwOScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuY2FydEhpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDI0LCAyMiwgJ3RhcCB0byBoZWFyJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhIFJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjN2E0ZDIyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmNhcnRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMuY2FydFNwZWFrZXJSaW5nLFxuICAgICAgdGhpcy5jYXJ0U3ByaXRlLFxuICAgICAgdGhpcy5jYXJ0SWNvbixcbiAgICAgIHRoaXMuY2FydFdvcmRUZXh0LFxuICAgICAgdGhpcy5jYXJ0SGludFRleHQsXG4gICAgXSk7XG5cbiAgICB0aGlzLmNhcnRDb250YWluZXIuc2V0SW50ZXJhY3RpdmUobmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtMTEwLCAtNTYsIDIyMCwgMTEyKSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICB0aGlzLmNhcnRDb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5yZXBsYXlXb3JkKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUJvc3N5Uk1hZ25ldCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hZ25ldENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMyk7XG4gICAgdGhpcy5tYWduZXRTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYm9zc3lfcl9tYWduZXQnKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMubWFnbmV0UkJhZGdlID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDIyKTtcbiAgICBjb25zdCBjb2luQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvaW5CZy5maWxsU3R5bGUoMHhmZmQ1NGYsIDEpO1xuICAgIGNvaW5CZy5saW5lU3R5bGUoNCwgMHg0YjI2MDksIDEpO1xuICAgIGNvaW5CZy5maWxsQ2lyY2xlKDAsIDAsIDI0KTtcbiAgICBjb2luQmcuc3Ryb2tlQ2lyY2xlKDAsIDAsIDI0KTtcbiAgICBjb25zdCByVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxLCAnUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YSBPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI4cHgnLFxuICAgICAgICBjb2xvcjogJyM4ZjFjMTQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm1hZ25ldFJCYWRnZS5hZGQoW2NvaW5CZywgclRleHRdKTtcblxuICAgIHRoaXMubWFnbmV0Q29udGFpbmVyLmFkZChbdGhpcy5tYWduZXRTcHJpdGUsIHRoaXMubWFnbmV0UkJhZGdlXSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMCk7XG5cbiAgICBjb25zdCBwaWxsU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGEgT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICBjb2xvcjogJyNmZmY2ZGMnLFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzRjMjkxMScsXG4gICAgICBwYWRkaW5nOiB7IHg6IDEyLCB5OiA2IH0sXG4gICAgfTtcblxuICAgIHRoaXMuaHVkUm91bmRUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUk9VTkQgMScsIHBpbGxTdHlsZSkuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5odWRHZWFyc1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIGBHRUFSUyAwLyR7R0VBUlNfUEVSX1JPVU5EfWAsIHBpbGxTdHlsZSkuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5odWRTY29yZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTQ09SRSAwJywgcGlsbFN0eWxlKS5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIC8vIEhlYXIgV29yZCBidXR0b24gKHRvcCByaWdodClcbiAgICB0aGlzLmhlYXJCdG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgaGVhckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBoZWFyQmcuZmlsbFN0eWxlKDB4ZjJiNDMyLCAxKTtcbiAgICBoZWFyQmcubGluZVN0eWxlKDMsIDB4NGIyNjA5LCAxKTtcbiAgICBoZWFyQmcuZmlsbFJvdW5kZWRSZWN0KC02NCwgLTIyLCAxMjgsIDQ0LCAxMik7XG4gICAgaGVhckJnLnN0cm9rZVJvdW5kZWRSZWN0KC02NCwgLTIyLCAxMjgsIDQ0LCAxMik7XG4gICAgY29uc3QgaGVhclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1x1RDgzRFx1REQwQSBIZWFyIFdvcmQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGEgT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjM2MxZTA2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5oZWFyQnRuQ29udGFpbmVyLmFkZChbaGVhckJnLCBoZWFyVGV4dF0pO1xuICAgIHRoaXMuaGVhckJ0bkNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC02NCwgLTIyLCAxMjgsIDQ0KSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICB0aGlzLmhlYXJCdG5Db250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMucmVwbGF5V29yZCgpO1xuICAgIH0pO1xuXG4gICAgLy8gTXV0ZSBidXR0b24gKHRvcCByaWdodCBjb3JuZXIpXG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IG11dGVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbXV0ZUJnLmZpbGxTdHlsZSgweDViMzMxNiwgMSk7XG4gICAgbXV0ZUJnLmxpbmVTdHlsZSgzLCAweGQ0OWI0NCwgMSk7XG4gICAgbXV0ZUJnLmZpbGxSb3VuZGVkUmVjdCgtMjQsIC0yMiwgNDgsIDQ0LCAxMik7XG4gICAgbXV0ZUJnLnN0cm9rZVJvdW5kZWRSZWN0KC0yNCwgLTIyLCA0OCwgNDQsIDEyKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIHRoaXMuYXVkaW8/LmlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzQ1x1REZCNScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYSBSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjZkYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5hZGQoW211dGVCZywgdGhpcy5tdXRlQnRuVGV4dF0pO1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC0yNCwgLTIyLCA0OCwgNDQpLCBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMpO1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNDXHVERkI1Jyk7XG4gICAgfSk7XG5cbiAgICAvLyBGbG9hdGluZyBmZWVkYmFjayBiYW5uZXIgKGNlbnRlciB0b3ApXG4gICAgdGhpcy5odWRTdGF0dXNCYW5uZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5odWRTdGF0dXNCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5odWRTdGF0dXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGEgT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmOWU2JyxcbiAgICAgICAgc3Ryb2tlOiAnIzNhMWQwOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5odWRTdGF0dXNCYW5uZXIuYWRkKFt0aGlzLmh1ZFN0YXR1c0JnLCB0aGlzLmh1ZFN0YXR1c1RleHRdKTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmh1ZFJvdW5kVGV4dCxcbiAgICAgIHRoaXMuaHVkR2VhcnNUZXh0LFxuICAgICAgdGhpcy5odWRTY29yZVRleHQsXG4gICAgICB0aGlzLmhlYXJCdG5Db250YWluZXIsXG4gICAgICB0aGlzLm11dGVCdG5Db250YWluZXIsXG4gICAgICB0aGlzLmh1ZFN0YXR1c0Jhbm5lcixcbiAgICBdKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUdhdGVEb2NrKCk6IHZvaWQge1xuICAgIHRoaXMuZG9ja0NvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMCk7XG5cbiAgICBmb3IgKGNvbnN0IGdhdGVJZCBvZiBHQVRFX09SREVSKSB7XG4gICAgICBjb25zdCBtZXRhID0gR0FURV9NRVRBW2dhdGVJZF07XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCB0ZXh0U3RyID0gdGhpcy5pc1RvdWNoRGV2aWNlID8gbWV0YS5sYWJlbCA6IGBbJHttZXRhLmtleUxhYmVsfV0gJHttZXRhLmxhYmVsfWA7XG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIHRleHRTdHIsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhIE9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY4ZTYnLFxuICAgICAgICAgIHN0cm9rZTogJyMzYjFlMDgnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtiZywgbGFiZWxdKTtcbiAgICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC02NiwgLTI0LCAxMzIsIDQ4KSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgdGhpcy5zZWxlY3RHYXRlKGdhdGVJZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmRvY2tCdXR0b25zW2dhdGVJZF0gPSB7IGNvbnRhaW5lciwgYmcsIGxhYmVsIH07XG4gICAgICB0aGlzLmRvY2tDb250YWluZXIuYWRkKGNvbnRhaW5lcik7XG4gICAgfVxuXG4gICAgdGhpcy5kb2NrQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlVGlsZUxvY2tNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLnRpbGVMb2NrQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDI1KS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMudGlsZUxvY2tCYWNrZHJvcCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDcyMCwgMHgxYTBkMDUsIDAuNTYpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSgpO1xuXG4gICAgdGhpcy50aWxlTG9ja1BhbmVsQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudGlsZUxvY2tJY29uID0gdGhpcy5hZGQuaW1hZ2UoLTEyNSwgLTQ0LCAnaWNvbl9iaXJkJykuc2V0T3JpZ2luKDAuNSkuc2V0U2NhbGUoMC44Nik7XG4gICAgdGhpcy50aWxlTG9ja1dvcmRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDMyLCAtNTIsICdiIFsgX18gXSBkJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhIE9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNDJweCcsXG4gICAgICAgIGNvbG9yOiAnIzRhMjQwOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudGlsZUxvY2tQcm9tcHRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDMyLCAtMTIsICdQaWNrIHRoZSBleGFjdCBCb3NzeSBSIHNwZWxsaW5nIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYSBSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnIzdhNDgxZScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy50aWxlTG9ja0NvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy50aWxlTG9ja0JhY2tkcm9wLFxuICAgICAgdGhpcy50aWxlTG9ja1BhbmVsQmcsXG4gICAgICB0aGlzLnRpbGVMb2NrSWNvbixcbiAgICAgIHRoaXMudGlsZUxvY2tXb3JkVGV4dCxcbiAgICAgIHRoaXMudGlsZUxvY2tQcm9tcHRUZXh0LFxuICAgIF0pO1xuXG4gICAgY29uc3Qgc3ViVm93ZWxzOiBBcnJheTx7IHZvd2VsOiAnZXInIHwgJ2lyJyB8ICd1cic7IGtleTogc3RyaW5nOyB4OiBudW1iZXI7IGNvbG9yOiBudW1iZXIgfT4gPSBbXG4gICAgICB7IHZvd2VsOiAnZXInLCBrZXk6ICcxJywgeDogLTEyOCwgY29sb3I6IDB4OWI1OWI2IH0sXG4gICAgICB7IHZvd2VsOiAnaXInLCBrZXk6ICcyJywgeDogMCwgY29sb3I6IDB4MmU4NmMxIH0sXG4gICAgICB7IHZvd2VsOiAndXInLCBrZXk6ICczJywgeDogMTI4LCBjb2xvcjogMHhkOTZiMjcgfSxcbiAgICBdO1xuXG4gICAgdGhpcy50aWxlTG9ja0J1dHRvbnMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2Ygc3ViVm93ZWxzKSB7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLmFkZC5jb250YWluZXIoaXRlbS54LCA1NCk7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBiZy5maWxsU3R5bGUoaXRlbS5jb2xvciwgMSk7XG4gICAgICBiZy5saW5lU3R5bGUoNCwgMHg0YjI2MDksIDEpO1xuICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC01MiwgLTMwLCAxMDQsIDYwLCAxNCk7XG4gICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtNTIsIC0zMCwgMTA0LCA2MCwgMTQpO1xuICAgICAgLy8gSW5uZXIgaGlnaGxpZ2h0XG4gICAgICBiZy5saW5lU3R5bGUoMiwgMHhmZmU4YTMsIDAuNTUpO1xuICAgICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLTQ4LCAtMjYsIDk2LCA1MiwgMTEpO1xuXG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtMiwgaXRlbS52b3dlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGEgT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzMycHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjllYScsXG4gICAgICAgICAgc3Ryb2tlOiAnIzNiMWUwOCcsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IGtleUhpbnQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgzNiwgLTE4LCB0aGlzLmlzVG91Y2hEZXZpY2UgPyAnJyA6IGl0ZW0ua2V5LCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YSBPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZlOGEzJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBidG4uYWRkKFtiZywgdHh0LCBrZXlIaW50XSk7XG4gICAgICBidG4uc2V0SW50ZXJhY3RpdmUobmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtNTIsIC0zMCwgMTA0LCA2MCksIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyk7XG4gICAgICBidG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3RpbGVfbG9jaycpIHtcbiAgICAgICAgICB0aGlzLnBpY2tTdWJWb3dlbChpdGVtLnZvd2VsKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMudGlsZUxvY2tCdXR0b25zLnB1c2goeyB2b3dlbDogaXRlbS52b3dlbCwgY29udGFpbmVyOiBidG4gfSk7XG4gICAgICB0aGlzLnRpbGVMb2NrQ29udGFpbmVyLmFkZChidG4pO1xuICAgIH1cblxuICAgIHRoaXMudGlsZUxvY2tDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoIWtiKSByZXR1cm47XG5cbiAgICBrYi5vbigna2V5ZG93bi1PTkUnLCAoKSA9PiB0aGlzLmhhbmRsZU51bWJlcktleSgwKSk7XG4gICAga2Iub24oJ2tleWRvd24tVFdPJywgKCkgPT4gdGhpcy5oYW5kbGVOdW1iZXJLZXkoMSkpO1xuICAgIGtiLm9uKCdrZXlkb3duLVRIUkVFJywgKCkgPT4gdGhpcy5oYW5kbGVOdW1iZXJLZXkoMikpO1xuXG4gICAga2Iub24oJ2tleWRvd24tTEVGVCcsICgpID0+IHRoaXMuaGFuZGxlTnVtYmVyS2V5KDApKTtcbiAgICBrYi5vbigna2V5ZG93bi1ET1dOJywgKCkgPT4gdGhpcy5oYW5kbGVOdW1iZXJLZXkoMSkpO1xuICAgIGtiLm9uKCdrZXlkb3duLVJJR0hUJywgKCkgPT4gdGhpcy5oYW5kbGVOdW1iZXJLZXkoMikpO1xuXG4gICAga2Iub24oJ2tleWRvd24tVVAnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlID09PSAndGlsZV9sb2NrJykgcmV0dXJuO1xuICAgICAgY29uc3QgaWR4ID0gR0FURV9PUkRFUi5pbmRleE9mKHRoaXMuc2VsZWN0ZWRHYXRlKTtcbiAgICAgIHRoaXMuc2VsZWN0R2F0ZShHQVRFX09SREVSWyhpZHggKyBHQVRFX09SREVSLmxlbmd0aCAtIDEpICUgR0FURV9PUkRFUi5sZW5ndGhdKTtcbiAgICB9KTtcblxuICAgIGtiLm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5yZXBsYXlXb3JkKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZU51bWJlcktleShpZHg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd0aWxlX2xvY2snKSB7XG4gICAgICBjb25zdCBzdWI6IEFycmF5PCdlcicgfCAnaXInIHwgJ3VyJz4gPSBbJ2VyJywgJ2lyJywgJ3VyJ107XG4gICAgICB0aGlzLnBpY2tTdWJWb3dlbChzdWJbaWR4XSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2VsZWN0R2F0ZShHQVRFX09SREVSW2lkeF0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3LCBoLCBpc0NvbXBhY3QgfSA9IHRoaXMuTDtcblxuICAgIC8vIEJhY2tncm91bmQgY292ZXJcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIEZsYXNoIG92ZXJsYXlcbiAgICB0aGlzLmZsYXNoUmVjdC5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNpemUodywgaCk7XG5cbiAgICAvLyBDYXJvdXNlbFxuICAgIGNvbnN0IGNTY2FsZSA9ICh0aGlzLkwuY2Fyb3VzZWxSYWRpdXMgKiAyLjM1KSAvIDUxMjtcbiAgICB0aGlzLmNhcm91c2VsU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuTC5jYXJvdXNlbFgsIHRoaXMuTC5jYXJvdXNlbFkpLnNldFNjYWxlKGNTY2FsZSk7XG4gICAgdGhpcy5jYXJvdXNlbEdsb3cuc2V0UG9zaXRpb24odGhpcy5MLmNhcm91c2VsWCwgdGhpcy5MLmNhcm91c2VsWSkuc2V0UmFkaXVzKHRoaXMuTC5jYXJvdXNlbFJhZGl1cyAqIDEuMTgpO1xuICAgIHRoaXMuY2Fyb3VzZWxMYWJlbFxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMuTC5jYXJvdXNlbFgsIHRoaXMuTC5jYXJvdXNlbFkgKyB0aGlzLkwuY2Fyb3VzZWxSYWRpdXMgKyAoaXNDb21wYWN0ID8gMjIgOiAyOCkpXG4gICAgICAuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzE0cHgnIDogJzE4cHgnKTtcblxuICAgIHRoaXMuZHJhd0Nhcm91c2VsQmFzZSgpO1xuICAgIHRoaXMudXBkYXRlTG9ja2VkR2VhclBvc2l0aW9ucygpO1xuXG4gICAgLy8gQm9zc3kgUiBNYWduZXRcbiAgICB0aGlzLm1hZ25ldENvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLkwubWFnbmV0WCwgdGhpcy5MLm1hZ25ldFkpLnNldFNjYWxlKHRoaXMuTC5tYWduZXRTY2FsZSk7XG5cbiAgICAvLyBHYXRlc1xuICAgIGZvciAoY29uc3QgZ2F0ZUlkIG9mIEdBVEVfT1JERVIpIHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuZ2F0ZUNvbnRhaW5lcnNbZ2F0ZUlkXTtcbiAgICAgIGNvbnN0IGd5ID0gdGhpcy5MLmdhdGVZc1tnYXRlSWRdO1xuICAgICAgY29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMuTC5nYXRlWCwgZ3kpLnNldFNjYWxlKHRoaXMuTC5nYXRlU2NhbGUpO1xuICAgICAgdGhpcy5nYXRlS2V5QmFkZ2VzW2dhdGVJZF0uc2V0UG9zaXRpb24oLTcyLCAtNDgpLnNldFZpc2libGUoIXRoaXMuaXNUb3VjaERldmljZSk7XG4gICAgICB0aGlzLmRyYXdHYXRlUGxhdGUoZ2F0ZUlkKTtcbiAgICB9XG5cbiAgICAvLyBDYXJ0IHNjYWxlXG4gICAgdGhpcy5jYXJ0Q29udGFpbmVyLnNldFNjYWxlKHRoaXMuTC5jYXJ0U2NhbGUpO1xuICAgIHRoaXMuY2FydEljb24uc2V0UG9zaXRpb24oLTc2LCAwKS5zZXRTY2FsZSgwLjkyKTtcbiAgICB0aGlzLmNhcnRXb3JkVGV4dC5zZXRQb3NpdGlvbigzNCwgLTgpO1xuICAgIHRoaXMuY2FydEhpbnRUZXh0LnNldFBvc2l0aW9uKDM0LCAyMik7XG5cbiAgICAvLyBIVUQgbGF5b3V0IChzYWZlIG1hcmdpbnMgY2xlYXIgb2YgdG9wLWxlZnQgaG9zdCBQbGF5IG1lbnUpXG4gICAgY29uc3QgaHVkWSA9IGlzQ29tcGFjdCA/IDI0IDogMzA7XG4gICAgY29uc3QgbGVmdFN0YXJ0ID0gTWF0aC5tYXgoNjgsIHcgKiAwLjA1NSk7XG4gICAgY29uc3QgZm9udFNpemUgPSBpc0NvbXBhY3QgPyAnMTRweCcgOiAnMTdweCc7XG4gICAgdGhpcy5odWRSb3VuZFRleHQuc2V0Rm9udFNpemUoZm9udFNpemUpLnNldFBvc2l0aW9uKGxlZnRTdGFydCwgaHVkWSk7XG4gICAgdGhpcy5odWRHZWFyc1RleHQuc2V0Rm9udFNpemUoZm9udFNpemUpLnNldFBvc2l0aW9uKHRoaXMuaHVkUm91bmRUZXh0LnggKyB0aGlzLmh1ZFJvdW5kVGV4dC53aWR0aCArIDEwLCBodWRZKTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dC5zZXRGb250U2l6ZShmb250U2l6ZSkuc2V0UG9zaXRpb24odGhpcy5odWRHZWFyc1RleHQueCArIHRoaXMuaHVkR2VhcnNUZXh0LndpZHRoICsgMTAsIGh1ZFkpO1xuXG4gICAgY29uc3QgbXV0ZVggPSB3IC0gMzQ7XG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyLnNldFBvc2l0aW9uKG11dGVYLCBodWRZKS5zZXRTY2FsZShpc0NvbXBhY3QgPyAwLjg1IDogMSk7XG4gICAgdGhpcy5oZWFyQnRuQ29udGFpbmVyLnNldFBvc2l0aW9uKG11dGVYIC0gKGlzQ29tcGFjdCA/IDg2IDogMTAyKSwgaHVkWSkuc2V0U2NhbGUoaXNDb21wYWN0ID8gMC44NSA6IDEpO1xuXG4gICAgdGhpcy5odWRTdGF0dXNCYW5uZXIuc2V0UG9zaXRpb24odyAqIDAuNTIsIGlzQ29tcGFjdCA/IDU4IDogNzQpO1xuXG4gICAgLy8gQm90dG9tIERvY2sgbGF5b3V0XG4gICAgY29uc3QgZG9ja0NlbnRlclggPSB0aGlzLkwudHJhY2tTdGFydFggKyAodGhpcy5MLmp1bmN0aW9uWCAtIHRoaXMuTC50cmFja1N0YXJ0WCkgKiAwLjYyO1xuICAgIGNvbnN0IGJ0blNwYWNpbmcgPSBpc0NvbXBhY3QgPyAxMTYgOiAxNDQ7XG4gICAgdGhpcy5kb2NrQ29udGFpbmVyLnNldFBvc2l0aW9uKGRvY2tDZW50ZXJYLCB0aGlzLkwuZG9ja1kpO1xuICAgIEdBVEVfT1JERVIuZm9yRWFjaCgoZ2F0ZUlkLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMuZG9ja0J1dHRvbnNbZ2F0ZUlkXTtcbiAgICAgIGJ0bi5jb250YWluZXIuc2V0UG9zaXRpb24oKGlkeCAtIDEpICogYnRuU3BhY2luZywgMCkuc2V0U2NhbGUoaXNDb21wYWN0ID8gMC44NCA6IDEpO1xuICAgIH0pO1xuICAgIHRoaXMucmVkcmF3RG9ja0J1dHRvbnMoKTtcblxuICAgIC8vIFRpbGUgTG9jayBNb2RhbFxuICAgIHRoaXMudGlsZUxvY2tDb250YWluZXIuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKTtcbiAgICB0aGlzLnRpbGVMb2NrQmFja2Ryb3Auc2V0U2l6ZSh3LCBoKTtcbiAgICBjb25zdCBtb2RhbFNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4odyAvIDYyMCwgaCAvIDM4MCksIDAuNzIsIDEuMDUpO1xuICAgIHRoaXMudGlsZUxvY2tQYW5lbEJnLmNsZWFyKCk7XG4gICAgdGhpcy50aWxlTG9ja1BhbmVsQmcuZmlsbFN0eWxlKDB4ZmZmNGQ5LCAxKTtcbiAgICB0aGlzLnRpbGVMb2NrUGFuZWxCZy5saW5lU3R5bGUoNSwgMHg5YzZhMjQsIDEpO1xuICAgIHRoaXMudGlsZUxvY2tQYW5lbEJnLmZpbGxSb3VuZGVkUmVjdCgtMjE1LCAtMTA4LCA0MzAsIDIxNiwgMjIpO1xuICAgIHRoaXMudGlsZUxvY2tQYW5lbEJnLnN0cm9rZVJvdW5kZWRSZWN0KC0yMTUsIC0xMDgsIDQzMCwgMjE2LCAyMik7XG4gICAgdGhpcy50aWxlTG9ja1BhbmVsQmcubGluZVN0eWxlKDIsIDB4NGIyNjA5LCAwLjkpO1xuICAgIHRoaXMudGlsZUxvY2tQYW5lbEJnLnN0cm9rZVJvdW5kZWRSZWN0KC0yMjAsIC0xMTMsIDQ0MCwgMjI2LCAyNSk7XG4gICAgLy8gQXBwbHkgcmVzcG9uc2l2ZSBzY2FsZSB0byBtb2RhbCBjaGlsZHJlbiBleGNlcHQgYmFja2Ryb3BcbiAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIHRoaXMudGlsZUxvY2tDb250YWluZXIubGlzdCkge1xuICAgICAgaWYgKGNoaWxkICE9PSB0aGlzLnRpbGVMb2NrQmFja2Ryb3AgJiYgJ3NldFNjYWxlJyBpbiBjaGlsZCkge1xuICAgICAgICBpZiAoY2hpbGQgPT09IHRoaXMudGlsZUxvY2tJY29uKSB7XG4gICAgICAgICAgKGNoaWxkIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSkuc2V0U2NhbGUoMC44NiAqIG1vZGFsU2NhbGUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIChjaGlsZCBhcyBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHwgUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzIHwgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQpLnNldFNjYWxlKG1vZGFsU2NhbGUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3VHJhY2tzKCk7XG4gICAgdGhpcy51cGRhdGVDYXJ0VHJhbnNmb3JtKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDYXJvdXNlbEJhc2UoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuY2Fyb3VzZWxCYXNlR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCB7IGNhcm91c2VsWDogY3gsIGNhcm91c2VsWTogY3ksIGNhcm91c2VsUmFkaXVzOiByIH0gPSB0aGlzLkw7XG5cbiAgICAvLyBEYXJrIGJyYXNzIHR1cm50YWJsZSBzaGFkb3cgKyByaW1cbiAgICBnLmZpbGxTdHlsZSgweDNhMjAwZCwgMC41NSk7XG4gICAgZy5maWxsQ2lyY2xlKGN4ICsgNSwgY3kgKyA3LCByICogMS4xNSk7XG5cbiAgICBnLmZpbGxTdHlsZSgweDZlNDIxYiwgMSk7XG4gICAgZy5saW5lU3R5bGUoNCwgMHhkNDliNDQsIDEpO1xuICAgIGcuZmlsbENpcmNsZShjeCwgY3ksIHIgKiAxLjEyKTtcbiAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIHIgKiAxLjEyKTtcblxuICAgIC8vIFJlY2Vzc2VkIGdlYXIgc29ja2V0cyBhcm91bmQgdGhlIHBlcmltZXRlclxuICAgIGNvbnN0IHNvY2tldE9yYml0ID0gciAqIDAuOTY7XG4gICAgY29uc3Qgc29ja2V0UiA9IE1hdGgubWF4KDExLCByICogMC4xNyk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBHRUFSU19QRVJfUk9VTkQ7IGkrKykge1xuICAgICAgY29uc3QgYSA9IC1NYXRoLlBJIC8gMiArIChpICogTWF0aC5QSSAqIDIpIC8gR0VBUlNfUEVSX1JPVU5EO1xuICAgICAgY29uc3Qgc3ggPSBjeCArIE1hdGguY29zKGEpICogc29ja2V0T3JiaXQ7XG4gICAgICBjb25zdCBzeSA9IGN5ICsgTWF0aC5zaW4oYSkgKiBzb2NrZXRPcmJpdDtcbiAgICAgIGNvbnN0IGZpbGxlZCA9IGkgPCB0aGlzLmdlYXJzTG9ja2VkO1xuICAgICAgZy5maWxsU3R5bGUoZmlsbGVkID8gMHhmZmQ5NjYgOiAweDNiMjEwZSwgZmlsbGVkID8gMC4zNSA6IDAuODUpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgZmlsbGVkID8gMHhmZmU1OGYgOiAweGEzNzEzMCwgMC45KTtcbiAgICAgIGcuZmlsbENpcmNsZShzeCwgc3ksIHNvY2tldFIpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoc3gsIHN5LCBzb2NrZXRSKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEdlYXJTb2NrZXRQb3Moc2xvdEluZGV4OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHsgY2Fyb3VzZWxYOiBjeCwgY2Fyb3VzZWxZOiBjeSwgY2Fyb3VzZWxSYWRpdXM6IHIgfSA9IHRoaXMuTDtcbiAgICBjb25zdCBzb2NrZXRPcmJpdCA9IHIgKiAwLjk2O1xuICAgIGNvbnN0IGEgPSAtTWF0aC5QSSAvIDIgKyAoc2xvdEluZGV4ICogTWF0aC5QSSAqIDIpIC8gR0VBUlNfUEVSX1JPVU5EO1xuICAgIHJldHVybiB7XG4gICAgICB4OiBjeCArIE1hdGguY29zKGEpICogc29ja2V0T3JiaXQsXG4gICAgICB5OiBjeSArIE1hdGguc2luKGEpICogc29ja2V0T3JiaXQsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTG9ja2VkR2VhclBvc2l0aW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBnZWFyU2NhbGUgPSBNYXRoLm1heCgwLjExLCAodGhpcy5MLmNhcm91c2VsUmFkaXVzICogMC4zNikgLyAyNTYpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgR0VBUlNfUEVSX1JPVU5EOyBpKyspIHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMubG9ja2VkR2VhclNwcml0ZXNbaV07XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLmdldEdlYXJTb2NrZXRQb3MoaSk7XG4gICAgICBzcHJpdGUuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KS5zZXRTY2FsZShnZWFyU2NhbGUpO1xuICAgICAgc3ByaXRlLnNldFZpc2libGUoaSA8IHRoaXMuZ2VhcnNMb2NrZWQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dhdGVQbGF0ZShnYXRlSWQ6IEdhdGVJZCk6IHZvaWQge1xuICAgIGNvbnN0IG1ldGEgPSBHQVRFX01FVEFbZ2F0ZUlkXTtcbiAgICBjb25zdCBzZWxlY3RlZCA9IHRoaXMuc2VsZWN0ZWRHYXRlID09PSBnYXRlSWQ7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2F0ZVBsYXRlQmdbZ2F0ZUlkXTtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCB3ID0gZ2F0ZUlkID09PSAnZXJfaXJfdXInID8gMTQ4IDogMTEyO1xuICAgIGNvbnN0IGggPSA0ODtcblxuICAgIC8vIEdsb3cgaGFsbyBpZiBzZWxlY3RlZFxuICAgIGlmIChzZWxlY3RlZCkge1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmU1N2EsIDAuMzIpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyIC0gOCwgLWggLyAyIC0gOCwgdyArIDE2LCBoICsgMTYsIDE2KTtcbiAgICB9XG5cbiAgICBnLmZpbGxTdHlsZShtZXRhLmNvbG9yLCAxKTtcbiAgICBnLmxpbmVTdHlsZSg0LCBzZWxlY3RlZCA/IDB4ZmZmMGE2IDogMHg0YjI2MDksIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMik7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTIpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdEb2NrQnV0dG9ucygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGdhdGVJZCBvZiBHQVRFX09SREVSKSB7XG4gICAgICBjb25zdCBtZXRhID0gR0FURV9NRVRBW2dhdGVJZF07XG4gICAgICBjb25zdCBzZWxlY3RlZCA9IHRoaXMuc2VsZWN0ZWRHYXRlID09PSBnYXRlSWQ7XG4gICAgICBjb25zdCB7IGJnIH0gPSB0aGlzLmRvY2tCdXR0b25zW2dhdGVJZF07XG4gICAgICBiZy5jbGVhcigpO1xuICAgICAgaWYgKHNlbGVjdGVkKSB7XG4gICAgICAgIGJnLmZpbGxTdHlsZSgweGZmZTM4MCwgMC4zOCk7XG4gICAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtNjgsIC0yNiwgMTM2LCA1MiwgMTYpO1xuICAgICAgfVxuICAgICAgYmcuZmlsbFN0eWxlKHNlbGVjdGVkID8gbWV0YS5jb2xvciA6IG1ldGEuZGFya0NvbG9yLCAxKTtcbiAgICAgIGJnLmxpbmVTdHlsZSgzLjUsIHNlbGVjdGVkID8gMHhmZmYwYTYgOiAweDNiMWUwOCwgMSk7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoLTYyLCAtMjEsIDEyNCwgNDIsIDEzKTtcbiAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC02MiwgLTIxLCAxMjQsIDQyLCAxMyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHJhY2tzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnRyYWNrR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHsgdHJhY2tTdGFydFgsIGp1bmN0aW9uWCwgdHJhY2tZLCBnYXRlWCwgZ2F0ZVlzIH0gPSB0aGlzLkw7XG4gICAgY29uc3QgdHJhY2tIYWxmSCA9IE1hdGgubWF4KDIyLCBNYXRoLm1pbigzNCwgdGhpcy5MLmggKiAwLjA0OCkpO1xuXG4gICAgLy8gMS4gTWFpbiBob3Jpem9udGFsIGNvbnZleW9yIGJlZFxuICAgIGcuZmlsbFN0eWxlKDB4NGIyYTEyLCAwLjkyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh0cmFja1N0YXJ0WCAtIDI0LCB0cmFja1kgLSB0cmFja0hhbGZIIC0gNiwganVuY3Rpb25YIC0gdHJhY2tTdGFydFggKyAzNiwgKHRyYWNrSGFsZkggKyA2KSAqIDIsIDEyKTtcblxuICAgIC8vIEFuaW1hdGVkIGJyYXNzIHJvbGxlcnMgb24gbWFpbiBjb252ZXlvclxuICAgIGNvbnN0IHJvbGxlclNwYWNpbmcgPSAyNjtcbiAgICBjb25zdCBvZmZzZXQgPSB0aGlzLmNvbnZleW9yT2Zmc2V0ICUgcm9sbGVyU3BhY2luZztcbiAgICBnLmxpbmVTdHlsZSg0LCAweGM3OTIzYywgMC44NSk7XG4gICAgZm9yIChsZXQgcnggPSB0cmFja1N0YXJ0WCAtIDEwICsgb2Zmc2V0OyByeCA8IGp1bmN0aW9uWCAtIDY7IHJ4ICs9IHJvbGxlclNwYWNpbmcpIHtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhyeCwgdHJhY2tZIC0gdHJhY2tIYWxmSCArIDQpO1xuICAgICAgZy5saW5lVG8ocngsIHRyYWNrWSArIHRyYWNrSGFsZkggLSA0KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIEJyYXNzIHRvcCAmIGJvdHRvbSByYWlsc1xuICAgIGcubGluZVN0eWxlKDUsIDB4ZDhhMzQ2LCAxKTtcbiAgICBnLnN0cm9rZUxpbmVTaGFwZShuZXcgUGhhc2VyLkdlb20uTGluZSh0cmFja1N0YXJ0WCAtIDIwLCB0cmFja1kgLSB0cmFja0hhbGZILCBqdW5jdGlvblgsIHRyYWNrWSAtIHRyYWNrSGFsZkgpKTtcbiAgICBnLnN0cm9rZUxpbmVTaGFwZShuZXcgUGhhc2VyLkdlb20uTGluZSh0cmFja1N0YXJ0WCAtIDIwLCB0cmFja1kgKyB0cmFja0hhbGZILCBqdW5jdGlvblgsIHRyYWNrWSArIHRyYWNrSGFsZkgpKTtcblxuICAgIC8vIDIuIFRocmVlIGJyYW5jaGluZyB0cmFja3MgdG8gdGhlIGdhdGVzXG4gICAgZm9yIChjb25zdCBnYXRlSWQgb2YgR0FURV9PUkRFUikge1xuICAgICAgY29uc3QgZ3kgPSBnYXRlWXNbZ2F0ZUlkXTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuc2VsZWN0ZWRHYXRlID09PSBnYXRlSWQ7XG4gICAgICBjb25zdCBtZXRhID0gR0FURV9NRVRBW2dhdGVJZF07XG5cbiAgICAgIC8vIFdvb2RlbiB0cmFjayBiYWNraW5nXG4gICAgICBnLmxpbmVTdHlsZSh0cmFja0hhbGZIICogMS41NSwgYWN0aXZlID8gMHg1YzM2MTYgOiAweDNmMjMwZiwgYWN0aXZlID8gMC45NSA6IDAuNzIpO1xuICAgICAgdGhpcy5zdHJva2VCcmFuY2hDdXJ2ZShnLCBqdW5jdGlvblgsIHRyYWNrWSwgZ2F0ZVggLSAyNiwgZ3kpO1xuXG4gICAgICAvLyBBY3RpdmUgZ2xvd2luZyBlbmVyZ3kgY2hhbm5lbFxuICAgICAgaWYgKGFjdGl2ZSkge1xuICAgICAgICBnLmxpbmVTdHlsZSg4LCBtZXRhLmNvbG9yLCAwLjU1KTtcbiAgICAgICAgdGhpcy5zdHJva2VCcmFuY2hDdXJ2ZShnLCBqdW5jdGlvblgsIHRyYWNrWSwgZ2F0ZVggLSAyNiwgZ3kpO1xuICAgICAgfVxuXG4gICAgICAvLyBUd2luIGJyYXNzIHJhaWxzXG4gICAgICBnLmxpbmVTdHlsZSg0LCBhY3RpdmUgPyAweGZmZTA3ZCA6IDB4YWE3YjMyLCBhY3RpdmUgPyAxIDogMC44KTtcbiAgICAgIHRoaXMuc3Ryb2tlQnJhbmNoQ3VydmUoZywganVuY3Rpb25YLCB0cmFja1kgLSAxMiwgZ2F0ZVggLSAyNiwgZ3kgLSAxMik7XG4gICAgICB0aGlzLnN0cm9rZUJyYW5jaEN1cnZlKGcsIGp1bmN0aW9uWCwgdHJhY2tZICsgMTIsIGdhdGVYIC0gMjYsIGd5ICsgMTIpO1xuICAgIH1cblxuICAgIC8vIDMuIEJyYXNzIGRpdmVydGVyIHR1cm50YWJsZSBodWIgYXQganVuY3Rpb25cbiAgICBjb25zdCBodWJSID0gdHJhY2tIYWxmSCAqIDAuOTI7XG4gICAgZy5maWxsU3R5bGUoMHg3YzRhMWQsIDEpO1xuICAgIGcubGluZVN0eWxlKDQsIDB4ZjJjMjViLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoanVuY3Rpb25YLCB0cmFja1ksIGh1YlIpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGp1bmN0aW9uWCwgdHJhY2tZLCBodWJSKTtcblxuICAgIC8vIERpdmVydGVyIHBvaW50ZXIgYXJyb3cgYXJtXG4gICAgY29uc3QgYXJtTGVuID0gaHViUiAqIDEuNTU7XG4gICAgY29uc3QgYXggPSBqdW5jdGlvblggKyBNYXRoLmNvcyh0aGlzLmRpdmVydGVyQW5nbGUpICogYXJtTGVuO1xuICAgIGNvbnN0IGF5ID0gdHJhY2tZICsgTWF0aC5zaW4odGhpcy5kaXZlcnRlckFuZ2xlKSAqIGFybUxlbjtcbiAgICBnLmxpbmVTdHlsZSgxMCwgMHgzZDIwMGEsIDEpO1xuICAgIGcuc3Ryb2tlTGluZVNoYXBlKG5ldyBQaGFzZXIuR2VvbS5MaW5lKGp1bmN0aW9uWCwgdHJhY2tZLCBheCwgYXkpKTtcbiAgICBnLmxpbmVTdHlsZSg2LCAweGZmZDk2NiwgMSk7XG4gICAgZy5zdHJva2VMaW5lU2hhcGUobmV3IFBoYXNlci5HZW9tLkxpbmUoanVuY3Rpb25YLCB0cmFja1ksIGF4LCBheSkpO1xuXG4gICAgLy8gQ2VudGVyIHJpdmV0XG4gICAgZy5maWxsU3R5bGUoMHhmZmU2OTksIDEpO1xuICAgIGcuZmlsbENpcmNsZShqdW5jdGlvblgsIHRyYWNrWSwgOCk7XG4gIH1cblxuICBwcml2YXRlIHN0cm9rZUJyYW5jaEN1cnZlKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB4MDogbnVtYmVyLFxuICAgIHkwOiBudW1iZXIsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gKHgwICsgeDEpICogMC41O1xuICAgIGNvbnN0IHN0ZXBzID0gMTQ7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIHN0ZXBzO1xuICAgICAgY29uc3QgcHQgPSB0aGlzLmV2YWxCcmFuY2hQb2ludCh4MCwgeTAsIGN4LCB5MCwgY3gsIHkxLCB4MSwgeTEsIHQpO1xuICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHB0LngsIHB0LnkpO1xuICAgICAgZWxzZSBnLmxpbmVUbyhwdC54LCBwdC55KTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIGV2YWxCcmFuY2hQb2ludChcbiAgICB4MDogbnVtYmVyLFxuICAgIHkwOiBudW1iZXIsXG4gICAgYzF4OiBudW1iZXIsXG4gICAgYzF5OiBudW1iZXIsXG4gICAgYzJ4OiBudW1iZXIsXG4gICAgYzJ5OiBudW1iZXIsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHQ6IG51bWJlclxuICApOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHUgPSAxIC0gdDtcbiAgICBjb25zdCB0dCA9IHQgKiB0O1xuICAgIGNvbnN0IHV1ID0gdSAqIHU7XG4gICAgY29uc3QgdXV1ID0gdXUgKiB1O1xuICAgIGNvbnN0IHR0dCA9IHR0ICogdDtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdXV1ICogeDAgKyAzICogdXUgKiB0ICogYzF4ICsgMyAqIHUgKiB0dCAqIGMyeCArIHR0dCAqIHgxLFxuICAgICAgeTogdXV1ICogeTAgKyAzICogdXUgKiB0ICogYzF5ICsgMyAqIHUgKiB0dCAqIGMyeSArIHR0dCAqIHkxLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGdldEJyYW5jaFBvc2l0aW9uKGdhdGVJZDogR2F0ZUlkLCB0OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHsganVuY3Rpb25YLCB0cmFja1ksIGdhdGVYLCBnYXRlWXMgfSA9IHRoaXMuTDtcbiAgICBjb25zdCBneSA9IGdhdGVZc1tnYXRlSWRdO1xuICAgIGNvbnN0IGVuZFggPSBnYXRlWCAtIDEyO1xuICAgIGNvbnN0IGN4ID0gKGp1bmN0aW9uWCArIGVuZFgpICogMC41O1xuICAgIHJldHVybiB0aGlzLmV2YWxCcmFuY2hQb2ludChqdW5jdGlvblgsIHRyYWNrWSwgY3gsIHRyYWNrWSwgY3gsIGd5LCBlbmRYLCBneSwgdCk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBQVUJMSUMgQ09OVFJPTFMgJiBHQU1FIEZMT1cgPT09PT09PT09PT09PT09PT09PT1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5yb3VuZCA9IDE7XG4gICAgdGhpcy5zdGFydFJvdW5kKDEpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV4dFJvdW5kKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5yb3VuZCArPSAxO1xuICAgIHRoaXMuc3RhcnRSb3VuZCh0aGlzLnJvdW5kKTtcbiAgfVxuXG4gIHB1YmxpYyByZXN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMucm91bmQgPSAxO1xuICAgIHRoaXMuc3RhcnRSb3VuZCgxKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRSb3VuZChyb3VuZE51bTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5nZWFyc0xvY2tlZCA9IDA7XG4gICAgdGhpcy50b3RhbEF0dGVtcHRzID0gMDtcbiAgICB0aGlzLmNvcnJlY3RBdHRlbXB0cyA9IDA7XG4gICAgdGhpcy53b3JkRGVjayA9IGJ1aWxkUm91bmRXb3Jkcyhyb3VuZE51bSk7XG4gICAgdGhpcy5jdXJyZW50V29yZEluZGV4ID0gMDtcbiAgICB0aGlzLmNhcm91c2VsU3BlZWQgPSAwLjI4O1xuICAgIHRoaXMudGlsZUxvY2tDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5jbGVhckZseWluZ0dlYXJzKCk7XG4gICAgdGhpcy51cGRhdGVMb2NrZWRHZWFyUG9zaXRpb25zKCk7XG4gICAgdGhpcy5kcmF3Q2Fyb3VzZWxCYXNlKCk7XG4gICAgdGhpcy51cGRhdGVIdWRUZXh0KCk7XG4gICAgdGhpcy5zZWxlY3RHYXRlKCdhcicsIHRydWUpO1xuICAgIHRoaXMuc3Bhd25OZXh0Q2FydCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckZseWluZ0dlYXJzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZmcgb2YgdGhpcy5mbHlpbmdHZWFycykge1xuICAgICAgZmcuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5mbHlpbmdHZWFycyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bk5leHRDYXJ0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmdlYXJzTG9ja2VkID49IEdFQVJTX1BFUl9ST1VORCkge1xuICAgICAgdGhpcy5maW5pc2hSb3VuZCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuYWN0aXZlV29yZCA9IHRoaXMud29yZERlY2tbdGhpcy5jdXJyZW50V29yZEluZGV4ICUgdGhpcy53b3JkRGVjay5sZW5ndGhdO1xuICAgIHRoaXMuY3VycmVudFdvcmRJbmRleCArPSAxO1xuICAgIHRoaXMucGhhc2UgPSAnY29udmV5b3InO1xuICAgIHRoaXMuY2FydFByb2dyZXNzID0gMDtcbiAgICB0aGlzLmJyYW5jaFByb2dyZXNzID0gMDtcbiAgICB0aGlzLnBoYXNlVGltZXIgPSAwO1xuXG4gICAgdGhpcy5jYXJ0SWNvbi5zZXRUZXh0dXJlKGBpY29uXyR7dGhpcy5hY3RpdmVXb3JkLmlkfWApO1xuICAgIHRoaXMuY2FydFdvcmRUZXh0LnNldFRleHQoYCR7dGhpcy5hY3RpdmVXb3JkLnByZWZpeH0gXyBfICR7dGhpcy5hY3RpdmVXb3JkLnN1ZmZpeH1gLnRyaW0oKSk7XG4gICAgdGhpcy5jYXJ0V29yZFRleHQuc2V0Q29sb3IoJyMzYjFmMDknKTtcbiAgICB0aGlzLmNhcnRIaW50VGV4dC5zZXRUZXh0KHRoaXMuYWN0aXZlV29yZC5oaW50KTtcbiAgICB0aGlzLmNhcnRDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKS5zZXRBbHBoYSgxKS5zZXRSb3RhdGlvbigwKTtcblxuICAgIHRoaXMudXBkYXRlQ2FydFRyYW5zZm9ybSgpO1xuXG4gICAgLy8gQm9zc3kgUiBNYWduZXQgemFwcyB0aGUgbmV3IGNhcnQhXG4gICAgdGhpcy50cmlnZ2VyTWFnbmV0aWNBcmModGhpcy5jYXJ0Q29udGFpbmVyLngsIHRoaXMuY2FydENvbnRhaW5lci55LCAweDVjZWVmZiwgMC41Mik7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnemFwJywgeyB2b2x1bWU6IDAuNTUsIGppdHRlcjogMC4wOCB9KTtcbiAgICB0aGlzLmF1ZGlvPy5zcGVha1dvcmQodGhpcy5hY3RpdmVXb3JkLndvcmQpO1xuICAgIHRoaXMucHVsc2VTcGVha2VyUmluZygpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdEdhdGUoZ2F0ZTogR2F0ZUlkLCBzaWxlbnQgPSBmYWxzZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAndGlsZV9sb2NrJykgcmV0dXJuO1xuICAgIGNvbnN0IGNoYW5nZWQgPSB0aGlzLnNlbGVjdGVkR2F0ZSAhPT0gZ2F0ZTtcbiAgICB0aGlzLnNlbGVjdGVkR2F0ZSA9IGdhdGU7XG5cbiAgICBjb25zdCBneSA9IHRoaXMuTC5nYXRlWXNbZ2F0ZV07XG4gICAgdGhpcy50YXJnZXREaXZlcnRlckFuZ2xlID0gTWF0aC5hdGFuMihneSAtIHRoaXMuTC50cmFja1ksIHRoaXMuTC5nYXRlWCAtIHRoaXMuTC5qdW5jdGlvblgpO1xuXG4gICAgaWYgKGNoYW5nZWQgJiYgIXNpbGVudCkge1xuICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnc3dpdGNoJywgeyB2b2x1bWU6IDAuNzUsIGppdHRlcjogMC4wNiB9KTtcbiAgICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiBuYXZpZ2F0b3IudmlicmF0ZSkge1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZSgxMik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBnSWQgb2YgR0FURV9PUkRFUikge1xuICAgICAgdGhpcy5kcmF3R2F0ZVBsYXRlKGdJZCk7XG4gICAgfVxuICAgIHRoaXMucmVkcmF3RG9ja0J1dHRvbnMoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXBsYXlXb3JkKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVXb3JkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvPy5zcGVha1dvcmQodGhpcy5hY3RpdmVXb3JkLndvcmQpO1xuICAgIHRoaXMucHVsc2VTcGVha2VyUmluZygpO1xuICAgIHRoaXMudHJpZ2dlck1hZ25ldGljQXJjKHRoaXMuY2FydENvbnRhaW5lci54LCB0aGlzLmNhcnRDb250YWluZXIueSwgMHhmZmUwNjYsIDAuMzIpO1xuICB9XG5cbiAgcHJpdmF0ZSBwdWxzZVNwZWFrZXJSaW5nKCk6IHZvaWQge1xuICAgIHRoaXMuY2FydFNwZWFrZXJSaW5nLnNldFNjYWxlKDAuNjUpLnNldEFscGhhKDAuOTUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmNhcnRTcGVha2VyUmluZyxcbiAgICAgIHNjYWxlOiAxLjMyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogNDIwLFxuICAgICAgZWFzZTogJ0N1YmljLk91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9wZW5UaWxlTG9ja01vZGFsKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVXb3JkKSByZXR1cm47XG4gICAgdGhpcy5waGFzZSA9ICd0aWxlX2xvY2snO1xuICAgIHRoaXMudGlsZUxvY2tJY29uLnNldFRleHR1cmUoYGljb25fJHt0aGlzLmFjdGl2ZVdvcmQuaWR9YCk7XG4gICAgdGhpcy50aWxlTG9ja1dvcmRUZXh0LnNldFRleHQoYCR7dGhpcy5hY3RpdmVXb3JkLnByZWZpeH0gWyBfXyBdICR7dGhpcy5hY3RpdmVXb3JkLnN1ZmZpeH1gLnRyaW0oKSk7XG4gICAgdGhpcy50aWxlTG9ja1Byb21wdFRleHQuc2V0VGV4dCgnV2hpY2ggQm9zc3kgUiBzcGVsbGluZyBtYWtlcyB0aGlzIHdvcmQ/Jyk7XG4gICAgdGhpcy50aWxlTG9ja0NvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ3phcCcsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgIHRoaXMuYXVkaW8/LnNwZWFrV29yZCh0aGlzLmFjdGl2ZVdvcmQud29yZCk7XG4gIH1cblxuICBwdWJsaWMgcGlja1N1YlZvd2VsKHZvd2VsOiAnZXInIHwgJ2lyJyB8ICd1cicpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3RpbGVfbG9jaycgfHwgIXRoaXMuYWN0aXZlV29yZCkgcmV0dXJuO1xuICAgIHRoaXMudG90YWxBdHRlbXB0cyArPSAxO1xuXG4gICAgaWYgKHZvd2VsID09PSB0aGlzLmFjdGl2ZVdvcmQudm93ZWwpIHtcbiAgICAgIHRoaXMuY29ycmVjdEF0dGVtcHRzICs9IDE7XG4gICAgICB0aGlzLnRpbGVMb2NrQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5jb21wbGV0ZUNvcnJlY3RNYXRjaCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBHZW50bGUgcGxheWZ1bCBmaXp6IHdpZ2dsZSBvbiB3cm9uZyBlci9pci91ciBzdWItdGlsZVxuICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnZml6eicsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgICAgdGhpcy50aWxlTG9ja1Byb21wdFRleHQuc2V0VGV4dChgTm90IFwiJHt2b3dlbH1cIiBcdTIwMTQgbGlzdGVuIHRvIFwiJHt0aGlzLmFjdGl2ZVdvcmQuaGludH1cIiBhbmQgdHJ5IGFnYWluIWApO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy50aWxlTG9ja0NvbnRhaW5lcixcbiAgICAgICAgeDogdGhpcy5MLncgLyAyICsgMTAsXG4gICAgICAgIGR1cmF0aW9uOiA1NSxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgcmVwZWF0OiAzLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0aGlzLnRpbGVMb2NrQ29udGFpbmVyLnNldFgodGhpcy5MLncgLyAyKSxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5hdWRpbz8uc3BlYWtXb3JkKHRoaXMuYWN0aXZlV29yZC53b3JkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUdhdGVBcnJpdmFsKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hY3RpdmVXb3JkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zZWxlY3RlZEdhdGUgPT09IHRoaXMuYWN0aXZlV29yZC5nYXRlKSB7XG4gICAgICBpZiAodGhpcy5hY3RpdmVXb3JkLmdhdGUgPT09ICdlcl9pcl91cicpIHtcbiAgICAgICAgLy8gUmlnaHQgZ2F0ZSEgTm93IGxvY2sgZXhhY3QgZXIvaXIvdXIgc3BlbGxpbmcgdGlsZVxuICAgICAgICB0aGlzLm9wZW5UaWxlTG9ja01vZGFsKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnRvdGFsQXR0ZW1wdHMgKz0gMTtcbiAgICAgICAgdGhpcy5jb3JyZWN0QXR0ZW1wdHMgKz0gMTtcbiAgICAgICAgdGhpcy5jb21wbGV0ZUNvcnJlY3RNYXRjaCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBXcm9uZyBnYXRlIC0+IHBsYXlmdWwgZml6eiArIGJvdW5jZSBiYWNrIVxuICAgICAgdGhpcy50b3RhbEF0dGVtcHRzICs9IDE7XG4gICAgICB0aGlzLnBoYXNlID0gJ2JvdW5jaW5nJztcbiAgICAgIHRoaXMuYm91bmNlRnJvbUdhdGUgPSB0aGlzLnNlbGVjdGVkR2F0ZTtcbiAgICAgIHRoaXMuYm91bmNlVCA9IDA7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdmaXp6JywgeyB2b2x1bWU6IDAuNzggfSk7XG4gICAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMuY2FydENvbnRhaW5lci54LCB0aGlzLmNhcnRDb250YWluZXIueSwgMTQsIDB4ZmY4YzQyKTtcbiAgICAgIHRoaXMuc2hvd1N0YXR1c0Jhbm5lcignT29wcyEgTGlzdGVuIGNsb3NlbHkgYW5kIHN3aXRjaCB0aGUgZ2F0ZSEnLCAweGI4M2MyNCk7XG4gICAgICB0aGlzLmF1ZGlvPy5zcGVha1dvcmQodGhpcy5hY3RpdmVXb3JkLndvcmQpO1xuICAgICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgIT09ICd1bmRlZmluZWQnICYmIG5hdmlnYXRvci52aWJyYXRlKSB7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlKFsxOCwgMzAsIDE4XSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZUNvcnJlY3RNYXRjaCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlV29yZCkgcmV0dXJuO1xuICAgIHRoaXMucGhhc2UgPSAnY2VsZWJyYXRpbmcnO1xuICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG4gICAgdGhpcy5zY29yZSArPSAxMDA7XG5cbiAgICAvLyBTaG93IGNvbXBsZXRlZCB3b3JkIGluIHdhcm0gZ29sZCFcbiAgICB0aGlzLmNhcnRXb3JkVGV4dC5zZXRUZXh0KHRoaXMuYWN0aXZlV29yZC53b3JkKTtcbiAgICB0aGlzLmNhcnRXb3JkVGV4dC5zZXRDb2xvcignI2I4NWQwMCcpO1xuXG4gICAgLy8gV2FybSBnb2xkZW4gZmxhc2gsIGNoaW1lLCBtYWduZXRpYyBhcmMsIGFuZCBzcGFya2xlc1xuICAgIHRoaXMuZmxhc2hBbHBoYSA9IDAuNDI7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnY2hpbWUnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICB0aGlzLnRyaWdnZXJNYWduZXRpY0FyYyh0aGlzLmNhcnRDb250YWluZXIueCwgdGhpcy5jYXJ0Q29udGFpbmVyLnksIDB4ZmZkZjY2LCAwLjU4KTtcbiAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMuY2FydENvbnRhaW5lci54LCB0aGlzLmNhcnRDb250YWluZXIueSwgMjYsIDB4ZmZkOTUyKTtcbiAgICB0aGlzLnNob3dTdGF0dXNCYW5uZXIoYEdvbGRlbiBHZWFyISBcIiR7dGhpcy5hY3RpdmVXb3JkLndvcmQudG9VcHBlckNhc2UoKX1cIiAoJHt0aGlzLmFjdGl2ZVdvcmQudm93ZWx9KWAsIDB4MmY3YTM4KTtcblxuICAgIC8vIExhdW5jaCBhIEdvbGRlbiBHZWFyIGZyb20gdGhlIGdhdGUgdG8gdGhlIG5leHQgb3BlbiBjYXJvdXNlbCBzb2NrZXQhXG4gICAgY29uc3Qgc2xvdElkeCA9IHRoaXMuZ2VhcnNMb2NrZWQ7XG4gICAgaWYgKHNsb3RJZHggPCBHRUFSU19QRVJfUk9VTkQpIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ2V0R2VhclNvY2tldFBvcyhzbG90SWR4KTtcbiAgICAgIGNvbnN0IGdlYXJTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UodGhpcy5jYXJ0Q29udGFpbmVyLngsIHRoaXMuY2FydENvbnRhaW5lci55LCAnZ29sZGVuX2dlYXInKVxuICAgICAgICAuc2V0RGVwdGgoMTkpXG4gICAgICAgIC5zZXRTY2FsZSgwLjI0KTtcbiAgICAgIHRoaXMuZmx5aW5nR2VhcnMucHVzaCh7XG4gICAgICAgIHNwcml0ZTogZ2VhclNwcml0ZSxcbiAgICAgICAgc3RhcnRYOiB0aGlzLmNhcnRDb250YWluZXIueCxcbiAgICAgICAgc3RhcnRZOiB0aGlzLmNhcnRDb250YWluZXIueSxcbiAgICAgICAgY3RybFg6ICh0aGlzLmNhcnRDb250YWluZXIueCArIHRhcmdldC54KSAqIDAuNSxcbiAgICAgICAgY3RybFk6IE1hdGgubWluKHRoaXMuY2FydENvbnRhaW5lci55LCB0YXJnZXQueSkgLSAxMTAsXG4gICAgICAgIHRhcmdldFg6IHRhcmdldC54LFxuICAgICAgICB0YXJnZXRZOiB0YXJnZXQueSxcbiAgICAgICAgdDogMCxcbiAgICAgICAgc2xvdEluZGV4OiBzbG90SWR4LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVIdWRUZXh0KCk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFJvdW5kKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAncm91bmRfY29tcGxldGUnO1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmNhcnRDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5jYXJvdXNlbFNwZWVkID0gMi40O1xuICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2ZhbmZhcmUnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMuTC5jYXJvdXNlbFgsIHRoaXMuTC5jYXJvdXNlbFksIDQ0LCAweGZmZTA2Nik7XG5cbiAgICBjb25zdCBhY2N1cmFjeSA9XG4gICAgICB0aGlzLnRvdGFsQXR0ZW1wdHMgPiAwID8gTWF0aC5yb3VuZCgodGhpcy5jb3JyZWN0QXR0ZW1wdHMgLyB0aGlzLnRvdGFsQXR0ZW1wdHMpICogMTAwKSA6IDEwMDtcbiAgICB0aGlzLmNhbGxiYWNrcz8ub25Sb3VuZENvbXBsZXRlKHtcbiAgICAgIHJvdW5kOiB0aGlzLnJvdW5kLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBnZWFyczogdGhpcy5nZWFyc0xvY2tlZCxcbiAgICAgIHRhcmdldDogR0VBUlNfUEVSX1JPVU5ELFxuICAgICAgYWNjdXJhY3ksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dTdGF0dXNCYW5uZXIobXNnOiBzdHJpbmcsIGJnQ29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaHVkU3RhdHVzVGV4dC5zZXRUZXh0KG1zZyk7XG4gICAgY29uc3QgcGFkWCA9IDE4O1xuICAgIGNvbnN0IGJ3ID0gTWF0aC5tYXgoMjIwLCB0aGlzLmh1ZFN0YXR1c1RleHQud2lkdGggKyBwYWRYICogMik7XG4gICAgY29uc3QgYmggPSAzODtcbiAgICB0aGlzLmh1ZFN0YXR1c0JnLmNsZWFyKCk7XG4gICAgdGhpcy5odWRTdGF0dXNCZy5maWxsU3R5bGUoYmdDb2xvciwgMC45NCk7XG4gICAgdGhpcy5odWRTdGF0dXNCZy5saW5lU3R5bGUoMywgMHhmZmUyOGEsIDEpO1xuICAgIHRoaXMuaHVkU3RhdHVzQmcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTIpO1xuICAgIHRoaXMuaHVkU3RhdHVzQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxMik7XG5cbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5odWRTdGF0dXNCYW5uZXIpO1xuICAgIHRoaXMuaHVkU3RhdHVzQmFubmVyLnNldEFscGhhKDEpLnNldFNjYWxlKDAuODgpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmh1ZFN0YXR1c0Jhbm5lcixcbiAgICAgIHNjYWxlOiAxLFxuICAgICAgZHVyYXRpb246IDE2MCxcbiAgICAgIGVhc2U6ICdCYWNrLk91dCcsXG4gICAgfSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuaHVkU3RhdHVzQmFubmVyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkZWxheTogMTQ1MCxcbiAgICAgIGR1cmF0aW9uOiAzODAsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUh1ZFRleHQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRSb3VuZFRleHQuc2V0VGV4dChgUk9VTkQgJHt0aGlzLnJvdW5kfWApO1xuICAgIHRoaXMuaHVkR2VhcnNUZXh0LnNldFRleHQoYEdFQVJTICR7dGhpcy5nZWFyc0xvY2tlZH0vJHtHRUFSU19QRVJfUk9VTkR9YCk7XG4gICAgdGhpcy5odWRTY29yZVRleHQuc2V0VGV4dChgU0NPUkUgJHt0aGlzLnNjb3JlfWApO1xuICAgIHRoaXMuY2Fyb3VzZWxMYWJlbC5zZXRUZXh0KFxuICAgICAgdGhpcy5nZWFyc0xvY2tlZCA+PSBHRUFSU19QRVJfUk9VTkQgPyAnUE9XRVJFRCEnIDogYENBUk9VU0VMICR7dGhpcy5nZWFyc0xvY2tlZH0vJHtHRUFSU19QRVJfUk9VTkR9YFxuICAgICk7XG5cbiAgICAvLyBLZWVwIEhVRCBwaWxscyBjbGVhbmx5IHNwYWNlZCB3aGVuIG51bWJlcnMgd2lkZW5cbiAgICBjb25zdCBsZWZ0U3RhcnQgPSBNYXRoLm1heCg2OCwgdGhpcy5MLncgKiAwLjA1NSk7XG4gICAgdGhpcy5odWRSb3VuZFRleHQuc2V0WChsZWZ0U3RhcnQpO1xuICAgIHRoaXMuaHVkR2VhcnNUZXh0LnNldFgodGhpcy5odWRSb3VuZFRleHQueCArIHRoaXMuaHVkUm91bmRUZXh0LndpZHRoICsgMTApO1xuICAgIHRoaXMuaHVkU2NvcmVUZXh0LnNldFgodGhpcy5odWRHZWFyc1RleHQueCArIHRoaXMuaHVkR2VhcnNUZXh0LndpZHRoICsgMTApO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyTWFnbmV0aWNBcmModHg6IG51bWJlciwgdHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgZHVyYXRpb246IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYXJjVGFyZ2V0WCA9IHR4O1xuICAgIHRoaXMuYXJjVGFyZ2V0WSA9IHR5O1xuICAgIHRoaXMuYXJjQ29sb3IgPSBjb2xvcjtcbiAgICB0aGlzLmFyY0FjdGl2ZSA9IGR1cmF0aW9uO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlciwgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYSA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDY1ICsgTWF0aC5yYW5kb20oKSAqIDE3MDtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYSkgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhKSAqIHNwZCAtIDIwLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuNCxcbiAgICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiA0LjUsXG4gICAgICAgIGNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gVVBEQVRFICYgREVURVJNSU5JU1RJQyBTSU0gPT09PT09PT09PT09PT09PT09PT1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnBvbGxHYW1lcGFkKGR0KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICBsZXQgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgc2Vjb25kcyk7XG4gICAgd2hpbGUgKHJlbWFpbmluZyA+IDApIHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcCwgcmVtYWluaW5nKTtcbiAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocGF1c2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc1BhdXNlZCA9IHBhdXNlZDtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gLT0gZHQ7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmICghcGFkcykgcmV0dXJuO1xuICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgIGlmICghcGFkKSBjb250aW51ZTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1sxNF0/LnByZXNzZWQgfHwgcGFkLmF4ZXNbMF0gPCAtMC41KSB7XG4gICAgICAgIHRoaXMuaGFuZGxlTnVtYmVyS2V5KDApO1xuICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjI7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChwYWQuYnV0dG9uc1sxM10/LnByZXNzZWQgfHwgcGFkLmF4ZXNbMV0gPiAwLjUpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVOdW1iZXJLZXkoMSk7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4yMjtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZCB8fCBwYWQuYXhlc1swXSA+IDAuNSkge1xuICAgICAgICB0aGlzLmhhbmRsZU51bWJlcktleSgyKTtcbiAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjIyO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbM10/LnByZXNzZWQpIHtcbiAgICAgICAgdGhpcy5yZXBsYXlXb3JkKCk7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zNTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIC8vIDEuIENhcm91c2VsIGNvbnRpbnVvdXMgc3BpbiAoc2NhbGVzIHNtb290aGx5IHdpdGggZ2VhcnMgbG9ja2VkKVxuICAgIGNvbnN0IHRhcmdldFNwZWVkID1cbiAgICAgIHRoaXMucGhhc2UgPT09ICdyb3VuZF9jb21wbGV0ZScgPyAyLjQgOiAwLjIyICsgKHRoaXMuZ2VhcnNMb2NrZWQgLyBHRUFSU19QRVJfUk9VTkQpICogMS40NTtcbiAgICB0aGlzLmNhcm91c2VsU3BlZWQgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5jYXJvdXNlbFNwZWVkLCB0YXJnZXRTcGVlZCwgTWF0aC5taW4oMSwgZHQgKiAzKSk7XG4gICAgdGhpcy5jYXJvdXNlbEFuZ2xlICs9IHRoaXMuY2Fyb3VzZWxTcGVlZCAqIGR0O1xuICAgIHRoaXMuY2Fyb3VzZWxTcHJpdGUuc2V0Um90YXRpb24odGhpcy5jYXJvdXNlbEFuZ2xlKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZ2VhcnNMb2NrZWQ7IGkrKykge1xuICAgICAgdGhpcy5sb2NrZWRHZWFyU3ByaXRlc1tpXS5zZXRSb3RhdGlvbigtdGhpcy5jYXJvdXNlbEFuZ2xlICogMS42KTtcbiAgICB9XG4gICAgdGhpcy5jYXJvdXNlbEdsb3cuc2V0QWxwaGEoMC4wOCArICh0aGlzLmdlYXJzTG9ja2VkIC8gR0VBUlNfUEVSX1JPVU5EKSAqIDAuMjIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAzLjUpICogMC4wMyk7XG5cbiAgICAvLyAyLiBCb3NzeSBSIE1hZ25ldCBwbGF5ZnVsIGhvdmVyICYgcGVyaW9kaWMgYW1iaWVudCBzcGFya3NcbiAgICBjb25zdCBib2JZID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi44KSAqIDY7XG4gICAgY29uc3QgdGlsdCA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuNykgKiAwLjA2O1xuICAgIHRoaXMubWFnbmV0Q29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMuTC5tYWduZXRYLCB0aGlzLkwubWFnbmV0WSArIGJvYlkpLnNldFJvdGF0aW9uKHRpbHQpO1xuICAgIHRoaXMuYXJjVGltZXIgKz0gZHQ7XG4gICAgaWYgKHRoaXMuYXJjVGltZXIgPiAyLjYgJiYgdGhpcy5hcmNBY3RpdmUgPD0gMCkge1xuICAgICAgdGhpcy5hcmNUaW1lciA9IDA7XG4gICAgICBjb25zdCB0eCA9IHRoaXMuY2FydENvbnRhaW5lci52aXNpYmxlID8gdGhpcy5jYXJ0Q29udGFpbmVyLnggOiB0aGlzLkwudHJhY2tTdGFydFggKyA3MDtcbiAgICAgIGNvbnN0IHR5ID0gdGhpcy5jYXJ0Q29udGFpbmVyLnZpc2libGUgPyB0aGlzLmNhcnRDb250YWluZXIueSA6IHRoaXMuTC50cmFja1k7XG4gICAgICB0aGlzLnRyaWdnZXJNYWduZXRpY0FyYyh0eCwgdHksIDB4NWNlZWZmLCAwLjI0KTtcbiAgICB9XG5cbiAgICAvLyAzLiBTbW9vdGggZGl2ZXJ0ZXIgYXJtIHJvdGF0aW9uXG4gICAgdGhpcy5kaXZlcnRlckFuZ2xlID0gUGhhc2VyLk1hdGguQW5nbGUuUm90YXRlVG8odGhpcy5kaXZlcnRlckFuZ2xlLCB0aGlzLnRhcmdldERpdmVydGVyQW5nbGUsIGR0ICogMTEpO1xuXG4gICAgLy8gNC4gQ29udmV5b3Igcm9sbGVyIG1vdGlvbiAmIGFjdGl2ZSBjYXJ0IG1vdmVtZW50XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnY29udmV5b3InKSB7XG4gICAgICAgIGNvbnN0IGNvbnZleW9yU3BlZWQgPSAwLjE2NTsgLy8gfjYgc2Vjb25kcyBhY3Jvc3MgbWFpbiB0cmFjayBcdTIwMTQgZnJpZW5kbHkgRzItRzMgcmVhZGluZyBwYWNlXG4gICAgICAgIHRoaXMuY2FydFByb2dyZXNzICs9IGNvbnZleW9yU3BlZWQgKiBkdDtcbiAgICAgICAgdGhpcy5jb252ZXlvck9mZnNldCArPSA1MiAqIGR0O1xuICAgICAgICB0aGlzLnRpY2tBY2N1bSArPSBkdDtcbiAgICAgICAgaWYgKHRoaXMudGlja0FjY3VtID49IDAuNDIpIHtcbiAgICAgICAgICB0aGlzLnRpY2tBY2N1bSA9IDA7XG4gICAgICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgndGljaycsIHsgdm9sdW1lOiAwLjE0LCBqaXR0ZXI6IDAuMDQgfSk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuY2FydFByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICB0aGlzLmNhcnRQcm9ncmVzcyA9IDE7XG4gICAgICAgICAgdGhpcy5waGFzZSA9ICdicmFuY2hpbmcnO1xuICAgICAgICAgIHRoaXMuYnJhbmNoUHJvZ3Jlc3MgPSAwO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMudXBkYXRlQ2FydFRyYW5zZm9ybSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnYnJhbmNoaW5nJykge1xuICAgICAgICB0aGlzLmJyYW5jaFByb2dyZXNzICs9IDAuNjIgKiBkdDtcbiAgICAgICAgdGhpcy5jb252ZXlvck9mZnNldCArPSA1MiAqIGR0O1xuICAgICAgICBpZiAodGhpcy5icmFuY2hQcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgICAgdGhpcy5icmFuY2hQcm9ncmVzcyA9IDE7XG4gICAgICAgICAgdGhpcy51cGRhdGVDYXJ0VHJhbnNmb3JtKCk7XG4gICAgICAgICAgdGhpcy5oYW5kbGVHYXRlQXJyaXZhbCgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMudXBkYXRlQ2FydFRyYW5zZm9ybSgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdib3VuY2luZycpIHtcbiAgICAgICAgdGhpcy5ib3VuY2VUICs9IGR0ICogMS41NTtcbiAgICAgICAgaWYgKHRoaXMuYm91bmNlVCA+PSAxKSB7XG4gICAgICAgICAgLy8gUmV0dXJuIGNhcnQgdG8gZWFybHkgbWFpbiBjb252ZXlvciBmb3IgYW5vdGhlciByZWxheGVkIHRyeSFcbiAgICAgICAgICB0aGlzLnBoYXNlID0gJ2NvbnZleW9yJztcbiAgICAgICAgICB0aGlzLmNhcnRQcm9ncmVzcyA9IDAuMjI7XG4gICAgICAgICAgdGhpcy5icmFuY2hQcm9ncmVzcyA9IDA7XG4gICAgICAgICAgdGhpcy5jYXJ0Q29udGFpbmVyLnNldFJvdGF0aW9uKDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IGVhc2VkID0gMSAtIE1hdGgucG93KDEgLSB0aGlzLmJvdW5jZVQsIDIpO1xuICAgICAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0QnJhbmNoUG9zaXRpb24odGhpcy5ib3VuY2VGcm9tR2F0ZSwgMSAtIGVhc2VkKTtcbiAgICAgICAgICBjb25zdCB3b2JibGUgPSBNYXRoLnNpbih0aGlzLmJvdW5jZVQgKiBNYXRoLlBJICogNSkgKiAwLjE0ICogKDEgLSB0aGlzLmJvdW5jZVQpO1xuICAgICAgICAgIHRoaXMuY2FydENvbnRhaW5lci5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpLnNldFJvdGF0aW9uKHdvYmJsZSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2NlbGVicmF0aW5nJykge1xuICAgICAgICB0aGlzLnBoYXNlVGltZXIgKz0gZHQ7XG4gICAgICAgIHRoaXMuY2FydENvbnRhaW5lci5zZXRBbHBoYShNYXRoLm1heCgwLCAxIC0gdGhpcy5waGFzZVRpbWVyICogMS4zKSk7XG4gICAgICAgIGlmICh0aGlzLnBoYXNlVGltZXIgPj0gMC45Mikge1xuICAgICAgICAgIHRoaXMuc3Bhd25OZXh0Q2FydCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEdlbnRsZSBpZGxlIHdvcmtzaG9wIGFuaW1hdGlvbiBvbiB0aXRsZS92aWN0b3J5IHNjcmVlbnNcbiAgICAgIHRoaXMuY29udmV5b3JPZmZzZXQgKz0gMjIgKiBkdDtcbiAgICB9XG5cbiAgICAvLyA1LiBVcGRhdGUgZmx5aW5nIGdvbGRlbiBnZWFyc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmZseWluZ0dlYXJzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBmZyA9IHRoaXMuZmx5aW5nR2VhcnNbaV07XG4gICAgICBmZy50ICs9IGR0ICogMS40NTtcbiAgICAgIGlmIChmZy50ID49IDEpIHtcbiAgICAgICAgZmcuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5mbHlpbmdHZWFycy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIHRoaXMuZ2VhcnNMb2NrZWQgPSBNYXRoLm1pbihHRUFSU19QRVJfUk9VTkQsIE1hdGgubWF4KHRoaXMuZ2VhcnNMb2NrZWQsIGZnLnNsb3RJbmRleCArIDEpKTtcbiAgICAgICAgdGhpcy51cGRhdGVMb2NrZWRHZWFyUG9zaXRpb25zKCk7XG4gICAgICAgIHRoaXMuZHJhd0Nhcm91c2VsQmFzZSgpO1xuICAgICAgICB0aGlzLnVwZGF0ZUh1ZFRleHQoKTtcbiAgICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRHZWFyU29ja2V0UG9zKGZnLnNsb3RJbmRleCk7XG4gICAgICAgIHRoaXMuc3Bhd25TcGFya3MocG9zLngsIHBvcy55LCAxOCwgMHhmZmUwNjYpO1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdnZWFyTG9jaycsIHsgdm9sdW1lOiAwLjggfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCB1ID0gMSAtIGZnLnQ7XG4gICAgICAgIGNvbnN0IHggPSB1ICogdSAqIGZnLnN0YXJ0WCArIDIgKiB1ICogZmcudCAqIGZnLmN0cmxYICsgZmcudCAqIGZnLnQgKiBmZy50YXJnZXRYO1xuICAgICAgICBjb25zdCB5ID0gdSAqIHUgKiBmZy5zdGFydFkgKyAyICogdSAqIGZnLnQgKiBmZy5jdHJsWSArIGZnLnQgKiBmZy50ICogZmcudGFyZ2V0WTtcbiAgICAgICAgZmcuc3ByaXRlLnNldFBvc2l0aW9uKHgsIHkpLnNldFJvdGF0aW9uKGZnLnQgKiBNYXRoLlBJICogNCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gUmVkcmF3IGFuaW1hdGVkIHRyYWNrc1xuICAgIHRoaXMuZHJhd1RyYWNrcygpO1xuXG4gICAgLy8gNy4gRHJhdyBhbmltYXRlZCBtYWduZXRpYyBhcmNzXG4gICAgdGhpcy5hcmNHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5hcmNBY3RpdmUgPiAwKSB7XG4gICAgICB0aGlzLmFyY0FjdGl2ZSAtPSBkdDtcbiAgICAgIHRoaXMuZHJhd01hZ25ldGljQXJjcygpO1xuICAgIH1cblxuICAgIC8vIDguIFVwZGF0ZSBzcGFya2xlc1xuICAgIHRoaXMuc3BhcmtHZnguY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMubGlmZSArPSBkdDtcbiAgICAgIGlmIChzLmxpZmUgPj0gcy5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgcy55ICs9IHMudnkgKiBkdDtcbiAgICAgIHMudnkgKz0gMTIwICogZHQ7XG4gICAgICBjb25zdCBhbHBoYSA9IDEgLSBzLmxpZmUgLyBzLm1heExpZmU7XG4gICAgICB0aGlzLnNwYXJrR2Z4LmZpbGxTdHlsZShzLmNvbG9yLCBhbHBoYSk7XG4gICAgICB0aGlzLnNwYXJrR2Z4LmZpbGxDaXJjbGUocy54LCBzLnksIHMuc2l6ZSAqIGFscGhhKTtcbiAgICB9XG5cbiAgICAvLyA5LiBGYWRlIHdhcm0gZ29sZGVuIG1hdGNoIGZsYXNoXG4gICAgaWYgKHRoaXMuZmxhc2hBbHBoYSA+IDApIHtcbiAgICAgIHRoaXMuZmxhc2hBbHBoYSA9IE1hdGgubWF4KDAsIHRoaXMuZmxhc2hBbHBoYSAtIGR0ICogMS40KTtcbiAgICAgIHRoaXMuZmxhc2hSZWN0LnNldEFscGhhKHRoaXMuZmxhc2hBbHBoYSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYXJ0VHJhbnNmb3JtKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jYXJ0Q29udGFpbmVyLnZpc2libGUpIHJldHVybjtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2NvbnZleW9yJykge1xuICAgICAgY29uc3QgeCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLkwudHJhY2tTdGFydFgsIHRoaXMuTC5qdW5jdGlvblgsIHRoaXMuY2FydFByb2dyZXNzKTtcbiAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDE0KSAqIDEuNjtcbiAgICAgIHRoaXMuY2FydENvbnRhaW5lci5zZXRQb3NpdGlvbih4LCB0aGlzLkwudHJhY2tZICsgYm9iKS5zZXRSb3RhdGlvbigwKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdicmFuY2hpbmcnIHx8IHRoaXMucGhhc2UgPT09ICd0aWxlX2xvY2snIHx8IHRoaXMucGhhc2UgPT09ICdjZWxlYnJhdGluZycpIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0QnJhbmNoUG9zaXRpb24odGhpcy5zZWxlY3RlZEdhdGUsIHRoaXMuYnJhbmNoUHJvZ3Jlc3MpO1xuICAgICAgdGhpcy5jYXJ0Q29udGFpbmVyLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSkuc2V0Um90YXRpb24oMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TWFnbmV0aWNBcmNzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmFyY0dmeDtcbiAgICBjb25zdCBwb2xlT2Zmc2V0ID0gMzQgKiB0aGlzLkwubWFnbmV0U2NhbGU7XG4gICAgY29uc3QgcG9sZVkgPSB0aGlzLm1hZ25ldENvbnRhaW5lci55ICsgNTYgKiB0aGlzLkwubWFnbmV0U2NhbGU7XG4gICAgY29uc3QgcG9sZXMgPSBbXG4gICAgICB7IHg6IHRoaXMubWFnbmV0Q29udGFpbmVyLnggLSBwb2xlT2Zmc2V0LCB5OiBwb2xlWSB9LFxuICAgICAgeyB4OiB0aGlzLm1hZ25ldENvbnRhaW5lci54ICsgcG9sZU9mZnNldCwgeTogcG9sZVkgfSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCBwb2xlIG9mIHBvbGVzKSB7XG4gICAgICBjb25zdCBzZWdtZW50cyA9IDY7XG4gICAgICAvLyBPdXRlciBzb2Z0IGdsb3dcbiAgICAgIGcubGluZVN0eWxlKDYsIHRoaXMuYXJjQ29sb3IsIDAuMzUpO1xuICAgICAgdGhpcy5zdHJva2VKYWdnZWRBcmMoZywgcG9sZS54LCBwb2xlLnksIHRoaXMuYXJjVGFyZ2V0WCwgdGhpcy5hcmNUYXJnZXRZLCBzZWdtZW50cywgMTYpO1xuICAgICAgLy8gSW5uZXIgYnJpZ2h0IGNvcmVcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHhmZmZmZmYsIDAuOTIpO1xuICAgICAgdGhpcy5zdHJva2VKYWdnZWRBcmMoZywgcG9sZS54LCBwb2xlLnksIHRoaXMuYXJjVGFyZ2V0WCwgdGhpcy5hcmNUYXJnZXRZLCBzZWdtZW50cywgMTIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Ryb2tlSmFnZ2VkQXJjKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB4MDogbnVtYmVyLFxuICAgIHkwOiBudW1iZXIsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHNlZ21lbnRzOiBudW1iZXIsXG4gICAgaml0dGVyOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyh4MCwgeTApO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgc2VnbWVudHM7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyBzZWdtZW50cztcbiAgICAgIGNvbnN0IG14ID0gUGhhc2VyLk1hdGguTGluZWFyKHgwLCB4MSwgdCkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBqaXR0ZXIgKiAyO1xuICAgICAgY29uc3QgbXkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoeTAsIHkxLCB0KSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIGppdHRlciAqIDI7XG4gICAgICBnLmxpbmVUbyhteCwgbXkpO1xuICAgIH1cbiAgICBnLmxpbmVUbyh4MSwgeTEpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gU1RBVEUgU05BUFNIT1QgPT09PT09PT09PT09PT09PT09PT1cblxuICBwdWJsaWMgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgYWNjdXJhY3kgPVxuICAgICAgdGhpcy50b3RhbEF0dGVtcHRzID4gMCA/IE1hdGgucm91bmQoKHRoaXMuY29ycmVjdEF0dGVtcHRzIC8gdGhpcy50b3RhbEF0dGVtcHRzKSAqIDEwMCkgOiAxMDA7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgcm91bmQ6IHRoaXMucm91bmQsXG4gICAgICBnZWFyc0xvY2tlZDogdGhpcy5nZWFyc0xvY2tlZCxcbiAgICAgIGdlYXJzVGFyZ2V0OiBHRUFSU19QRVJfUk9VTkQsXG4gICAgICBzZWxlY3RlZEdhdGU6IHRoaXMuc2VsZWN0ZWRHYXRlLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBhY3RpdmVXb3JkOiB0aGlzLmFjdGl2ZVdvcmQ/LndvcmQgPz8gbnVsbCxcbiAgICAgIGFjdGl2ZVZvd2VsOiB0aGlzLmFjdGl2ZVdvcmQ/LnZvd2VsID8/IG51bGwsXG4gICAgICBhY3RpdmVHYXRlOiB0aGlzLmFjdGl2ZVdvcmQ/LmdhdGUgPz8gbnVsbCxcbiAgICAgIGFjY3VyYWN5LFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5jYXJ0Q29udGFpbmVyPy54ID8/IHRoaXMuTD8udHJhY2tTdGFydFggPz8gMCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5jYXJ0Q29udGFpbmVyPy55ID8/IHRoaXMuTD8udHJhY2tZID8/IDApLFxuICAgICAgICBzZWxlY3RlZEdhdGU6IHRoaXMuc2VsZWN0ZWRHYXRlLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG4vKipcbiAqIEdlbmVyYXRlcyBjcmlzcCwgY2hhcm1pbmcgc3Rvcnlib29rIDk2eDk2IGljb24gdGV4dHVyZXMgZm9yIGVhY2ggd29yZCBpbiB0aGUgd29yZCBiYW5rXG4gKiBzbyBldmVyeSB3b3JkIGNhcnQgZGlzcGxheXMgYW4gdW5taXN0YWthYmxlIHZpc3VhbCBjdWUgYWxvbmdzaWRlIHRoZSBpbmNvbXBsZXRlIHdvcmQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlcldvcmRJY29uVGV4dHVyZXMoc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICBjb25zdCBpZHMgPSBbXG4gICAgJ2NhcicsICdzdGFyJywgJ3NoYXJrJywgJ2Zhcm0nLCAncGFyaycsICdiYXJuJyxcbiAgICAnZm9yaycsICdjb3JuJywgJ2hvcm4nLCAnc3Rvcm0nLFxuICAgICdmZXJuJywgJ2hlcmQnLCAnZ2VybScsXG4gICAgJ2JpcmQnLCAnZ2lybCcsICdzaGlydCcsXG4gICAgJ3N1cmYnLCAndHVybicsXG4gIF07XG5cbiAgZm9yIChjb25zdCBpZCBvZiBpZHMpIHtcbiAgICBjb25zdCBrZXkgPSBgaWNvbl8ke2lkfWA7XG4gICAgaWYgKHNjZW5lLnRleHR1cmVzLmV4aXN0cyhrZXkpKSBjb250aW51ZTtcbiAgICBjb25zdCB0ZXggPSBzY2VuZS50ZXh0dXJlcy5jcmVhdGVDYW52YXMoa2V5LCA5NiwgOTYpO1xuICAgIGlmICghdGV4KSBjb250aW51ZTtcbiAgICBjb25zdCBjdHggPSB0ZXguZ2V0Q29udGV4dCgpO1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgOTYsIDk2KTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuXG4gICAgLy8gU29mdCBjaXJjdWxhciBjcmVhbSBtZWRhbGxpb24gYmFja2Ryb3AgZm9yIGNyaXNwIGljb24gY29udHJhc3RcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmY5ZWInO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjYzQ5NTUzJztcbiAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyg0OCwgNDgsIDQzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBkcmF3SWNvbihjdHgsIGlkKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICAgIHRleC5yZWZyZXNoKCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd0ljb24oY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgY29uc3QgaW5rID0gJyMzYjIxMGUnO1xuXG4gIHN3aXRjaCAoaWQpIHtcbiAgICBjYXNlICdjYXInOiB7XG4gICAgICAvLyBDdXRlIHJlZCB0b3kgY2FyXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNkOTNkMzInO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KDE2LCA0NCwgNjQsIDIyLCA4KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDI2LCA0NCk7XG4gICAgICBjdHgubGluZVRvKDM0LCAyNyk7XG4gICAgICBjdHgubGluZVRvKDYyLCAyNyk7XG4gICAgICBjdHgubGluZVRvKDcwLCA0NCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gV2luZG93XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNiOWU4ZmYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygzMSwgNDIpO1xuICAgICAgY3R4LmxpbmVUbygzNywgMzEpO1xuICAgICAgY3R4LmxpbmVUbyg1OSwgMzEpO1xuICAgICAgY3R4LmxpbmVUbyg2NSwgNDIpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFdoZWVsc1xuICAgICAgZm9yIChjb25zdCB3eCBvZiBbMzAsIDY2XSkge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMzMzI4MjInO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMod3gsIDY2LCA5LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjVjNzU4JztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHd4LCA2NiwgNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc3Rhcic6IHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmY2IzZCc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTA7IGkrKykge1xuICAgICAgICBjb25zdCByID0gaSAlIDIgPT09IDAgPyAzMiA6IDE0O1xuICAgICAgICBjb25zdCBhID0gLU1hdGguUEkgLyAyICsgKGkgKiBNYXRoLlBJKSAvIDU7XG4gICAgICAgIGNvbnN0IHggPSA0OCArIE1hdGguY29zKGEpICogcjtcbiAgICAgICAgY29uc3QgeSA9IDUwICsgTWF0aC5zaW4oYSkgKiByO1xuICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgICAgfVxuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFNwYXJrbGUgZXllc1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGluaztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoNDIsIDQ3LCAyLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5hcmMoNTQsIDQ3LCAyLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdzaGFyayc6IHtcbiAgICAgIC8vIFdhdGVyIHdhdmVcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzQ4YjFkOSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDQ4LCA3MiwgMjYsIE1hdGguUEksIDApO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIC8vIFNoYXJrIGJvZHkgKyBkb3JzYWwgZmluXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM2ZjhlYTYnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDE4LCA1Nik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyg0MiwgMzQsIDc4LCA1Mik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyg1NCwgNzIsIDE4LCA1Nik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gRG9yc2FsIGZpblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg0MiwgNDQpO1xuICAgICAgY3R4LmxpbmVUbyg1MCwgMjIpO1xuICAgICAgY3R4LmxpbmVUbyg1OCwgNDMpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFRhaWxcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMjIsIDU1KTtcbiAgICAgIGN0eC5saW5lVG8oMTMsIDQxKTtcbiAgICAgIGN0eC5saW5lVG8oMTUsIDY1KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBFeWVcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpbms7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDY0LCA1MSwgMi42LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnZmFybSc6XG4gICAgY2FzZSAnYmFybic6IHtcbiAgICAgIC8vIEdyZWVuIGhpbGxcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzZkYjM0YSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSg0OCwgNzQsIDM0LCAxMiwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIC8vIFJlZCBiYXJuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNjYzM5MmMnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDI0LCA2OCk7XG4gICAgICBjdHgubGluZVRvKDI0LCA0NCk7XG4gICAgICBjdHgubGluZVRvKDM0LCAyOCk7XG4gICAgICBjdHgubGluZVRvKDQ4LCAyMik7XG4gICAgICBjdHgubGluZVRvKDYyLCAyOCk7XG4gICAgICBjdHgubGluZVRvKDcyLCA0NCk7XG4gICAgICBjdHgubGluZVRvKDcyLCA2OCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gV2hpdGUgWCBkb29yXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmOGVjZDQnO1xuICAgICAgY3R4LmZpbGxSZWN0KDM4LCA0NiwgMjAsIDIyKTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KDM4LCA0NiwgMjAsIDIyKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMzgsIDQ2KTtcbiAgICAgIGN0eC5saW5lVG8oNTgsIDY4KTtcbiAgICAgIGN0eC5tb3ZlVG8oNTgsIDQ2KTtcbiAgICAgIGN0eC5saW5lVG8oMzgsIDY4KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGlmIChpZCA9PT0gJ2Zhcm0nKSB7XG4gICAgICAgIC8vIEdvbGRlbiBzdW5cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZjZjQwJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDczLCAyNSwgOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdwYXJrJzoge1xuICAgICAgLy8gR3Jhc3MgKyB0cmVlICsgd29vZGVuIGJlbmNoXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM3M2JkNTEnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoNDgsIDcyLCAzNCwgMTAsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICAvLyBUcnVua1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjOGI1NzJhJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmZpbGxSZWN0KDI4LCA0NiwgMTAsIDI0KTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KDI4LCA0NiwgMTAsIDI0KTtcbiAgICAgIC8vIENhbm9weVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNDc5YzQzJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMzMsIDM2LCAxNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFBhcmsgYmVuY2hcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2MyN2IzOCc7XG4gICAgICBjdHguZmlsbFJlY3QoNDgsIDU2LCAyNiwgNyk7XG4gICAgICBjdHguc3Ryb2tlUmVjdCg0OCwgNTYsIDI2LCA3KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNTIsIDYzKTtcbiAgICAgIGN0eC5saW5lVG8oNTIsIDcyKTtcbiAgICAgIGN0eC5tb3ZlVG8oNzAsIDYzKTtcbiAgICAgIGN0eC5saW5lVG8oNzAsIDcyKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2ZvcmsnOiB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNjN2QzZGInO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICAvLyBIYW5kbGVcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5yb3VuZFJlY3QoNDMsIDQ2LCAxMCwgMzIsIDUpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIE5lY2tcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5yb3VuZFJlY3QoMzMsIDM2LCAzMCwgMTQsIDYpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIDQgdGluZXNcbiAgICAgIGZvciAoY29uc3QgdHggb2YgWzM1LCA0MywgNTEsIDU5XSkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8odHgsIDM4KTtcbiAgICAgICAgY3R4LmxpbmVUbyh0eCwgMTgpO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2RkZTdlZCc7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2Nvcm4nOiB7XG4gICAgICAvLyBDb2JcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y2YzkzYic7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDQ4LCA0NCwgMTQsIDI0LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gS2VybmVsIGdyaWRcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjYzQ4ZDE4JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxLjY7XG4gICAgICBmb3IgKGxldCB5ID0gMzA7IHkgPD0gNTg7IHkgKz0gNykge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oMzYsIHkpO1xuICAgICAgICBjdHgubGluZVRvKDYwLCB5KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgLy8gR3JlZW4gaHVza3NcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzVhYjA0Nic7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNDgsIDc0KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDIyLCA2NCwgMjgsIDM4KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDM4LCA1OCwgNDgsIDY2KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDU4LCA1OCwgNjgsIDM4KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDc0LCA2NCwgNDgsIDc0KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdob3JuJzoge1xuICAgICAgLy8gQnJhc3MgYnVnbGUgaG9yblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjJiODM4JztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygyMiwgNTQpO1xuICAgICAgY3R4LmxpbmVUbyg1OCwgNDApO1xuICAgICAgY3R4LmxpbmVUbyg3MiwgMjQpO1xuICAgICAgY3R4LmxpbmVUbyg3OCwgNTQpO1xuICAgICAgY3R4LmxpbmVUbyg1OCwgNTApO1xuICAgICAgY3R4LmxpbmVUbygyNCwgNjIpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIExvb3BcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoNDYsIDU2LCAxMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc3Rvcm0nOiB7XG4gICAgICAvLyBTdG9ybSBjbG91ZFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNmM3YzkxJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygzNiwgNDAsIDE0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguYXJjKDUyLCAzNCwgMTcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5hcmMoNjQsIDQyLCAxMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIExpZ2h0bmluZyBib2x0XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmQ1M2QnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg1MCwgNDYpO1xuICAgICAgY3R4LmxpbmVUbyg0MCwgNjIpO1xuICAgICAgY3R4LmxpbmVUbyg0OSwgNjIpO1xuICAgICAgY3R4LmxpbmVUbyg0MywgNzgpO1xuICAgICAgY3R4LmxpbmVUbyg2MCwgNTcpO1xuICAgICAgY3R4LmxpbmVUbyg1MSwgNTcpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2Zlcm4nOiB7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJkN2EzNic7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNDgsIDc2KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDQ2LCA0OCwgNTIsIDIwKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzUzYjU0Yyc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHkgPSA2NiAtIGkgKiAxMDtcbiAgICAgICAgY29uc3Qgc3BhbiA9IDIwIC0gaSAqIDIuNTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguZWxsaXBzZSg0OCAtIHNwYW4gKiAwLjY1LCB5LCBzcGFuICogMC42LCA1LCAtMC4zNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmVsbGlwc2UoNDggKyBzcGFuICogMC42NSwgeSAtIDIsIHNwYW4gKiAwLjYsIDUsIDAuMzUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnaGVyZCc6IHtcbiAgICAgIC8vIFR3byBjdXRlIHNwb3R0ZWQgY293cyBzaWRlLWJ5LXNpZGVcbiAgICAgIGNvbnN0IGRyYXdDb3cgPSAoY3g6IG51bWJlciwgY3k6IG51bWJlciwgczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICAgICAgY3R4LnNjYWxlKHMsIHMpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5yb3VuZFJlY3QoLTE4LCAtMTAsIDMyLCAyMCwgOCk7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgLy8gU3BvdHNcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNDAzNDJlJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKC02LCAtMiwgNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguYXJjKDYsIDMsIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgLy8gSGVhZFxuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoMTYsIC02LCA5LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgLy8gUGluayBzbm91dFxuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmN2IyYmUnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5lbGxpcHNlKDE5LCAtMiwgNSwgNCwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfTtcbiAgICAgIGRyYXdDb3coMzUsIDM4LCAwLjc4KTtcbiAgICAgIGRyYXdDb3coNTUsIDYyLCAwLjg1KTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2dlcm0nOiB7XG4gICAgICAvLyBDdXRlIGxpbWUtZ3JlZW4gY2FydG9vbiBnZXJtXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM3ZWQ5NTcnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gKGkgKiBNYXRoLlBJKSAvIDQ7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyg0OCArIE1hdGguY29zKGEpICogMTgsIDQ4ICsgTWF0aC5zaW4oYSkgKiAxOCk7XG4gICAgICAgIGN0eC5saW5lVG8oNDggKyBNYXRoLmNvcyhhKSAqIDI5LCA0OCArIE1hdGguc2luKGEpICogMjkpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyg0OCArIE1hdGguY29zKGEpICogMzAsIDQ4ICsgTWF0aC5zaW4oYSkgKiAzMCwgNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDQ4LCA0OCwgMjAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBHb29meSBleWVzXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyg0MSwgNDUsIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5hcmMoNTUsIDQ1LCA1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGluaztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoNDIsIDQ1LCAyLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5hcmMoNTYsIDQ1LCAyLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdiaXJkJzoge1xuICAgICAgLy8gQ2hlZXJmdWwgYmx1ZWJpcmRcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzNlYTZlOCc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDQ2LCA1MiwgMjAsIDE2LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gV2luZ1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMjU3OWI4JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDQyLCA1NCwgMTIsIDgsIC0wLjI1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gSGVhZFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjM2VhNmU4JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoNjAsIDM4LCAxMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEJlYWtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmOWMyNCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDcwLCAzNSk7XG4gICAgICBjdHgubGluZVRvKDgyLCA0MCk7XG4gICAgICBjdHgubGluZVRvKDcwLCA0NCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gRXllXG4gICAgICBjdHguZmlsbFN0eWxlID0gaW5rO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyg2MywgMzYsIDIuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2dpcmwnOiB7XG4gICAgICAvLyBTbWlsaW5nIGdpcmwgcG9ydHJhaXRcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzZiM2UyNic7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIC8vIFBpZ3RhaWxzXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDI0LCA0MiwgMTEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5hcmMoNzIsIDQyLCAxMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEZhY2VcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZDViNCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDQ4LCA1MCwgMjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBIYWlyIGJhbmdzXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM2YjNlMjYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyg0OCwgNDQsIDIyLCBNYXRoLlBJLCAwKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBFeWVzICsgc21pbGVcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBpbms7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDQwLCA1MCwgMi42LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguYXJjKDU2LCA1MCwgMi42LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyg0OCwgNTQsIDcsIDAuMTUgKiBNYXRoLlBJLCAwLjg1ICogTWF0aC5QSSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdzaGlydCc6IHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzQ4YTg5OSc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMzQsIDI0KTtcbiAgICAgIGN0eC5saW5lVG8oMTgsIDM2KTtcbiAgICAgIGN0eC5saW5lVG8oMjYsIDQ4KTtcbiAgICAgIGN0eC5saW5lVG8oMzIsIDQ0KTtcbiAgICAgIGN0eC5saW5lVG8oMzIsIDc0KTtcbiAgICAgIGN0eC5saW5lVG8oNjQsIDc0KTtcbiAgICAgIGN0eC5saW5lVG8oNjQsIDQ0KTtcbiAgICAgIGN0eC5saW5lVG8oNzAsIDQ4KTtcbiAgICAgIGN0eC5saW5lVG8oNzgsIDM2KTtcbiAgICAgIGN0eC5saW5lVG8oNjIsIDI0KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDQ4LCAzNCwgMzQsIDI0KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBDb2xsYXIgc3RyaXBlXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmUwN2QnO1xuICAgICAgY3R4LmZpbGxSZWN0KDM0LCA1MiwgMjgsIDcpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc3VyZic6IHtcbiAgICAgIC8vIE9jZWFuIHdhdmVcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzMzYThkOCc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTYsIDY4KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDM2LCA0NCwgNTYsIDU2KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDcwLCA2MiwgODAsIDUyKTtcbiAgICAgIGN0eC5saW5lVG8oODAsIDc0KTtcbiAgICAgIGN0eC5saW5lVG8oMTYsIDc0KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBTdXJmYm9hcmRcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKDQ4LCA0NCk7XG4gICAgICBjdHgucm90YXRlKC0wLjQ1KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmNmI0YSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgwLCAwLCAxMSwgMjYsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmUwNjYnO1xuICAgICAgY3R4LmZpbGxSZWN0KC0zLCAtMjQsIDYsIDQ4KTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICd0dXJuJzoge1xuICAgICAgLy8gQ3VydmVkIGdvbGRlbiB0dXJuYXJvdW5kIGFycm93XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDQ4LCA0OCwgMjIsIC1NYXRoLlBJICogMC43NSwgTWF0aC5QSSAqIDAuODUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZjlmMmUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDg7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDQ4LCA0OCwgMjIsIC1NYXRoLlBJICogMC43NSwgTWF0aC5QSSAqIDAuODUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gQXJyb3doZWFkXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZjlmMmUnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDIyLCAzNCk7XG4gICAgICBjdHgubGluZVRvKDM5LCAyMCk7XG4gICAgICBjdHgubGluZVRvKDQxLCA0MSk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBHYXRlSWQsIFZvd2VsVGVhbSwgV29yZEl0ZW0gfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBHQVRFX09SREVSOiBHYXRlSWRbXSA9IFsnYXInLCAnb3InLCAnZXJfaXJfdXInXTtcblxuZXhwb3J0IGNvbnN0IEdBVEVfTUVUQTogUmVjb3JkPFxuICBHYXRlSWQsXG4gIHsgbGFiZWw6IHN0cmluZzsgc2hvcnRMYWJlbDogc3RyaW5nOyBjb2xvcjogbnVtYmVyOyBkYXJrQ29sb3I6IG51bWJlcjsgYWNjZW50SGV4OiBzdHJpbmc7IGtleUxhYmVsOiBzdHJpbmcgfVxuPiA9IHtcbiAgYXI6IHtcbiAgICBsYWJlbDogJ2FyJyxcbiAgICBzaG9ydExhYmVsOiAnYXInLFxuICAgIGNvbG9yOiAweGU3OTYyNCxcbiAgICBkYXJrQ29sb3I6IDB4OGY0ZTA4LFxuICAgIGFjY2VudEhleDogJyNmZmI4NGQnLFxuICAgIGtleUxhYmVsOiAnMScsXG4gIH0sXG4gIG9yOiB7XG4gICAgbGFiZWw6ICdvcicsXG4gICAgc2hvcnRMYWJlbDogJ29yJyxcbiAgICBjb2xvcjogMHgyYThkOGUsXG4gICAgZGFya0NvbG9yOiAweDEyNGQ0ZixcbiAgICBhY2NlbnRIZXg6ICcjNWJlMGRmJyxcbiAgICBrZXlMYWJlbDogJzInLFxuICB9LFxuICBlcl9pcl91cjoge1xuICAgIGxhYmVsOiAnZXIgLyBpciAvIHVyJyxcbiAgICBzaG9ydExhYmVsOiAnZXJcdTAwQjdpclx1MDBCN3VyJyxcbiAgICBjb2xvcjogMHg4YjRkYTgsXG4gICAgZGFya0NvbG9yOiAweDRjMjE2MyxcbiAgICBhY2NlbnRIZXg6ICcjZDM4ZWY3JyxcbiAgICBrZXlMYWJlbDogJzMnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFdPUkRfQkFOSzogV29yZEl0ZW1bXSA9IFtcbiAgLy8gJ2FyJyB3b3Jkc1xuICB7IGlkOiAnY2FyJywgd29yZDogJ2NhcicsIHByZWZpeDogJ2MnLCBzdWZmaXg6ICcnLCB2b3dlbDogJ2FyJywgZ2F0ZTogJ2FyJywgaGludDogJ3pvb21zIG9uIHJvYWRzJyB9LFxuICB7IGlkOiAnc3RhcicsIHdvcmQ6ICdzdGFyJywgcHJlZml4OiAnc3QnLCBzdWZmaXg6ICcnLCB2b3dlbDogJ2FyJywgZ2F0ZTogJ2FyJywgaGludDogJ3NoaW5lcyBpbiB0aGUgc2t5JyB9LFxuICB7IGlkOiAnc2hhcmsnLCB3b3JkOiAnc2hhcmsnLCBwcmVmaXg6ICdzaCcsIHN1ZmZpeDogJ2snLCB2b3dlbDogJ2FyJywgZ2F0ZTogJ2FyJywgaGludDogJ29jZWFuIHN3aW1tZXInIH0sXG4gIHsgaWQ6ICdmYXJtJywgd29yZDogJ2Zhcm0nLCBwcmVmaXg6ICdmJywgc3VmZml4OiAnbScsIHZvd2VsOiAnYXInLCBnYXRlOiAnYXInLCBoaW50OiAnYmFybiBhbmQgY3JvcHMnIH0sXG4gIHsgaWQ6ICdwYXJrJywgd29yZDogJ3BhcmsnLCBwcmVmaXg6ICdwJywgc3VmZml4OiAnaycsIHZvd2VsOiAnYXInLCBnYXRlOiAnYXInLCBoaW50OiAndHJlZXMgYW5kIGJlbmNoJyB9LFxuICB7IGlkOiAnYmFybicsIHdvcmQ6ICdiYXJuJywgcHJlZml4OiAnYicsIHN1ZmZpeDogJ24nLCB2b3dlbDogJ2FyJywgZ2F0ZTogJ2FyJywgaGludDogJ3JlZCBoYXkgaG91c2UnIH0sXG5cbiAgLy8gJ29yJyB3b3Jkc1xuICB7IGlkOiAnZm9yaycsIHdvcmQ6ICdmb3JrJywgcHJlZml4OiAnZicsIHN1ZmZpeDogJ2snLCB2b3dlbDogJ29yJywgZ2F0ZTogJ29yJywgaGludDogJ2Rpbm5lciB1dGVuc2lsJyB9LFxuICB7IGlkOiAnY29ybicsIHdvcmQ6ICdjb3JuJywgcHJlZml4OiAnYycsIHN1ZmZpeDogJ24nLCB2b3dlbDogJ29yJywgZ2F0ZTogJ29yJywgaGludDogJ3llbGxvdyBjb2InIH0sXG4gIHsgaWQ6ICdob3JuJywgd29yZDogJ2hvcm4nLCBwcmVmaXg6ICdoJywgc3VmZml4OiAnbicsIHZvd2VsOiAnb3InLCBnYXRlOiAnb3InLCBoaW50OiAnbXVzaWNhbCBicmFzcycgfSxcbiAgeyBpZDogJ3N0b3JtJywgd29yZDogJ3N0b3JtJywgcHJlZml4OiAnc3QnLCBzdWZmaXg6ICdtJywgdm93ZWw6ICdvcicsIGdhdGU6ICdvcicsIGhpbnQ6ICdyYWluIGFuZCBsaWdodG5pbmcnIH0sXG5cbiAgLy8gJ2VyJyB3b3Jkc1xuICB7IGlkOiAnZmVybicsIHdvcmQ6ICdmZXJuJywgcHJlZml4OiAnZicsIHN1ZmZpeDogJ24nLCB2b3dlbDogJ2VyJywgZ2F0ZTogJ2VyX2lyX3VyJywgaGludDogJ2dyZWVuIGxlYWZ5IHBsYW50JyB9LFxuICB7IGlkOiAnaGVyZCcsIHdvcmQ6ICdoZXJkJywgcHJlZml4OiAnaCcsIHN1ZmZpeDogJ2QnLCB2b3dlbDogJ2VyJywgZ2F0ZTogJ2VyX2lyX3VyJywgaGludDogJ2dyb3VwIG9mIGNvd3MnIH0sXG4gIHsgaWQ6ICdnZXJtJywgd29yZDogJ2dlcm0nLCBwcmVmaXg6ICdnJywgc3VmZml4OiAnbScsIHZvd2VsOiAnZXInLCBnYXRlOiAnZXJfaXJfdXInLCBoaW50OiAndGlueSB3aWdnbHkgYnVnJyB9LFxuXG4gIC8vICdpcicgd29yZHNcbiAgeyBpZDogJ2JpcmQnLCB3b3JkOiAnYmlyZCcsIHByZWZpeDogJ2InLCBzdWZmaXg6ICdkJywgdm93ZWw6ICdpcicsIGdhdGU6ICdlcl9pcl91cicsIGhpbnQ6ICdjaGlycHMgYW5kIGZsaWVzJyB9LFxuICB7IGlkOiAnZ2lybCcsIHdvcmQ6ICdnaXJsJywgcHJlZml4OiAnZycsIHN1ZmZpeDogJ2wnLCB2b3dlbDogJ2lyJywgZ2F0ZTogJ2VyX2lyX3VyJywgaGludDogJ3NtaWxpbmcga2lkJyB9LFxuICB7IGlkOiAnc2hpcnQnLCB3b3JkOiAnc2hpcnQnLCBwcmVmaXg6ICdzaCcsIHN1ZmZpeDogJ3QnLCB2b3dlbDogJ2lyJywgZ2F0ZTogJ2VyX2lyX3VyJywgaGludDogJ2NvenkgdG9wIHRvIHdlYXInIH0sXG5cbiAgLy8gJ3VyJyB3b3Jkc1xuICB7IGlkOiAnc3VyZicsIHdvcmQ6ICdzdXJmJywgcHJlZml4OiAncycsIHN1ZmZpeDogJ2YnLCB2b3dlbDogJ3VyJywgZ2F0ZTogJ2VyX2lyX3VyJywgaGludDogJ3JpZGUgb2NlYW4gd2F2ZXMnIH0sXG4gIHsgaWQ6ICd0dXJuJywgd29yZDogJ3R1cm4nLCBwcmVmaXg6ICd0Jywgc3VmZml4OiAnbicsIHZvd2VsOiAndXInLCBnYXRlOiAnZXJfaXJfdXInLCBoaW50OiAnc3BpbiBhcm91bmQnIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgR0VBUlNfUEVSX1JPVU5EID0gODtcblxuZnVuY3Rpb24gc2h1ZmZsZTxUPihhcnI6IFRbXSwgc2VlZDogbnVtYmVyKTogVFtdIHtcbiAgY29uc3Qgb3V0ID0gWy4uLmFycl07XG4gIGxldCBzID0gc2VlZCB8IDA7XG4gIGNvbnN0IG5leHRSYW5kID0gKCkgPT4ge1xuICAgIHMgPSAocyAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSB8IDA7XG4gICAgcmV0dXJuICgocyA+Pj4gMCkgJSAxMDAwMCkgLyAxMDAwMDtcbiAgfTtcbiAgZm9yIChsZXQgaSA9IG91dC5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3IobmV4dFJhbmQoKSAqIChpICsgMSkpO1xuICAgIGNvbnN0IHRtcCA9IG91dFtpXTtcbiAgICBvdXRbaV0gPSBvdXRbal07XG4gICAgb3V0W2pdID0gdG1wO1xuICB9XG4gIHJldHVybiBvdXQ7XG59XG5cbi8qKlxuICogQnVpbGRzIGEgYmFsYW5jZWQgOC13b3JkIGRlY2sgY292ZXJpbmcgYXIsIG9yLCBlciwgaXIsIGFuZCB1ciBldmVyeSByb3VuZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkUm91bmRXb3Jkcyhyb3VuZE51bWJlcjogbnVtYmVyKTogV29yZEl0ZW1bXSB7XG4gIGNvbnN0IGJ5Vm93ZWwgPSAodjogVm93ZWxUZWFtKSA9PlxuICAgIHNodWZmbGUoXG4gICAgICBXT1JEX0JBTksuZmlsdGVyKCh3KSA9PiB3LnZvd2VsID09PSB2KSxcbiAgICAgIHJvdW5kTnVtYmVyICogNzkxOSArIHYuY2hhckNvZGVBdCgwKSAqIDEzMVxuICAgICk7XG5cbiAgY29uc3QgYXJzID0gYnlWb3dlbCgnYXInKTtcbiAgY29uc3Qgb3JzID0gYnlWb3dlbCgnb3InKTtcbiAgY29uc3QgZXJzID0gYnlWb3dlbCgnZXInKTtcbiAgY29uc3QgaXJzID0gYnlWb3dlbCgnaXInKTtcbiAgY29uc3QgdXJzID0gYnlWb3dlbCgndXInKTtcblxuICBjb25zdCBkZWNrOiBXb3JkSXRlbVtdID0gW1xuICAgIGFyc1swXSxcbiAgICBvcnNbMF0sXG4gICAgaXJzWzBdLFxuICAgIGFyc1sxXSxcbiAgICBlcnNbMF0sXG4gICAgb3JzWzFdLFxuICAgIHVyc1swXSxcbiAgICBhcnNbMl0gPz8gb3JzWzJdID8/IGlyc1sxXSxcbiAgXTtcblxuICAvLyBLZWVwIHRoZSB2ZXJ5IGZpcnN0IHdvcmQgZnJpZW5kbHkgYW5kIGNsZWFyIChlLmcuLCBjYXIgLyBzdGFyIC8gZm9yayksIHNodWZmbGUgdGhlIHJlc3RcbiAgY29uc3QgZmlyc3QgPSBkZWNrWzBdO1xuICBjb25zdCByZXN0ID0gc2h1ZmZsZShkZWNrLnNsaWNlKDEpLCByb3VuZE51bWJlciAqIDM1NzEgKyA0Mik7XG4gIHJldHVybiBbZmlyc3QsIC4uLnJlc3RdO1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJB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
