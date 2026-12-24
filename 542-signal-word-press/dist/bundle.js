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

  // ../tmp/pf-build-phaser-shim-5FPvDQ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-5FPvDQ/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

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
  var TRACKS = {
    bgm: "assets/audio/bgm_newsroom.mp3",
    highlight: "assets/audio/sfx_highlight.wav",
    pickup: "assets/audio/sfx_pickup.wav",
    snap: "assets/audio/sfx_snap.wav",
    bounce: "assets/audio/sfx_bounce.wav",
    stamp: "assets/audio/sfx_stamp.wav",
    coins: "assets/audio/sfx_coins.wav",
    tick: "assets/audio/sfx_tick.wav",
    breaking: "assets/audio/sfx_breaking.wav",
    gameover: "assets/audio/sfx_gameover.wav"
  };
  var SoundDesk = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.72,
        muteStorageKey: "signal_word_press_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load(TRACKS);
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 500 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    playHighlight() {
      this.audio.playSfx("highlight", { volume: 0.75, jitter: 0.08 });
    }
    playPickup() {
      this.audio.playSfx("pickup", { volume: 0.65, jitter: 0.06 });
    }
    playSnap() {
      this.audio.playSfx("snap", { volume: 0.8 });
    }
    playBounce() {
      this.audio.playSfx("bounce", { volume: 0.75 });
    }
    playStamp() {
      this.audio.playSfx("stamp", { volume: 0.92 });
    }
    playCoins() {
      this.audio.playSfx("coins", { volume: 0.82, jitter: 0.05 });
    }
    playTick(urgent = false) {
      this.audio.playSfx("tick", {
        volume: urgent ? 0.55 : 0.28,
        rate: urgent ? 1.25 : 1,
        minGapMs: 220
      });
    }
    playBreaking() {
      this.audio.playSfx("breaking", { volume: 0.75 });
    }
    playGameOver() {
      this.audio.playSfx("gameover", { volume: 0.8 });
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/DeskScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var DeskScene = class extends import_phaser.default.Scene {
    bus;
    deskBg;
    highlighterProp;
    stampSprite;
    particleTexKey = "editorial_spark";
    paused = false;
    onResizeBound;
    constructor() {
      super({ key: "DeskScene" });
    }
    setBus(bus) {
      this.bus = bus;
    }
    setPaused(paused) {
      this.paused = paused;
    }
    preload() {
      this.load.image("desk_bg", "assets/backgrounds/desk_bg.png");
      this.load.image("stamp_published", "assets/sprites/stamp_published.png");
      this.load.image("coin", "assets/sprites/coin.png");
      this.load.image("highlighter_pen", "assets/sprites/highlighter_pen.png");
    }
    create() {
      this.paused = false;
      if (!this.textures.exists(this.particleTexKey)) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 1);
        g.fillCircle(8, 8, 7);
        g.generateTexture(this.particleTexKey, 16, 16);
        g.destroy();
      }
      this.deskBg = this.add.image(0, 0, "desk_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.highlighterProp = this.add.image(0, 0, "highlighter_pen").setOrigin(0.5, 0.5).setDepth(5).setAngle(-14).setAlpha(0.95);
      this.stampSprite = this.add.image(0, 0, "stamp_published").setOrigin(0.5, 0.5).setDepth(100).setVisible(false).setAlpha(0);
      this.layoutScene(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      const onHighlight = () => this.wiggleHighlighter();
      const onSnap = (nx, ny, colorHex) => this.spawnSnapBurst(nx, ny, colorHex);
      const onCoins = (count, nx, ny) => this.spawnCoinArc(count, nx, ny);
      const onStamp = (isBreaking) => this.playStampSlam(isBreaking);
      if (this.bus) {
        this.bus.on("highlightPop", onHighlight);
        this.bus.on("snapBurst", onSnap);
        this.bus.on("coinFly", onCoins);
        this.bus.on("stampSlam", onStamp);
      }
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
          this.onResizeBound = void 0;
        }
        if (this.bus) {
          this.bus.off("highlightPop", onHighlight);
          this.bus.off("snapBurst", onSnap);
          this.bus.off("coinFly", onCoins);
          this.bus.off("stampSlam", onStamp);
        }
      });
    }
    update(_time, delta) {
      if (this.paused || !this.bus) return;
      const dt = Math.min(delta / 1e3, 0.1);
      this.bus.emit("deskStep", dt);
    }
    layoutScene(width, height) {
      const w = Math.max(width, 1);
      const h = Math.max(height, 1);
      if (this.deskBg) {
        this.deskBg.setPosition(w * 0.5, h * 0.5);
        const scaleX = w / this.deskBg.width;
        const scaleY = h / this.deskBg.height;
        const cover = Math.max(scaleX, scaleY);
        this.deskBg.setScale(cover);
      }
      if (this.highlighterProp) {
        const compact = h < 480 || w < 760;
        const propScale = compact ? 0.24 : 0.34;
        this.highlighterProp.setScale(propScale);
        this.highlighterProp.setPosition(
          compact ? w * 0.055 : w * 0.045,
          compact ? h * 0.91 : h * 0.92
        );
      }
      if (this.stampSprite && this.stampSprite.visible) {
        this.stampSprite.setPosition(w * 0.65, h * 0.52);
      }
    }
    wiggleHighlighter() {
      if (!this.highlighterProp) return;
      this.tweens.killTweensOf(this.highlighterProp);
      const baseY = this.scale.height < 480 ? this.scale.height * 0.91 : this.scale.height * 0.92;
      this.highlighterProp.y = baseY;
      this.highlighterProp.setAngle(-14);
      this.tweens.add({
        targets: this.highlighterProp,
        y: baseY - 12,
        angle: -4,
        duration: 110,
        yoyo: true,
        ease: "Quad.easeOut"
      });
    }
    spawnSnapBurst(normX, normY, colorHex) {
      const x = normX * this.scale.width;
      const y = normY * this.scale.height;
      const tint = import_phaser.default.Display.Color.HexStringToColor(colorHex).color;
      const emitter = this.add.particles(x, y, this.particleTexKey, {
        speed: { min: 70, max: 210 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.9, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: 460,
        quantity: 14,
        tint: [tint, 16773197, 16777215],
        emitting: false
      });
      emitter.setDepth(90);
      emitter.explode(14);
      this.time.delayedCall(600, () => emitter.destroy());
    }
    spawnCoinArc(count, fromNormX, fromNormY) {
      const startX = fromNormX * this.scale.width;
      const startY = fromNormY * this.scale.height;
      const targetX = this.scale.width - (this.scale.width < 760 ? 115 : 155);
      const targetY = this.scale.height < 480 ? 22 : 28;
      const coinScale = this.scale.height < 480 ? 0.14 : 0.18;
      const n = Math.min(Math.max(count, 2), 10);
      for (let i = 0; i < n; i++) {
        const coin = this.add.image(
          startX + import_phaser.default.Math.Between(-28, 28),
          startY + import_phaser.default.Math.Between(-18, 18),
          "coin"
        ).setScale(coinScale * 0.4).setDepth(110);
        const delay = i * 55;
        const midX = (coin.x + targetX) * 0.5 + import_phaser.default.Math.Between(-45, 45);
        const midY = Math.min(coin.y, targetY) - import_phaser.default.Math.Between(35, 80);
        this.tweens.add({
          targets: coin,
          scale: coinScale,
          duration: 160,
          delay,
          ease: "Back.easeOut"
        });
        this.tweens.add({
          targets: coin,
          x: { value: targetX, duration: 540, ease: "Quad.easeInOut" },
          y: { value: midY, duration: 240, ease: "Quad.easeOut", yoyo: false },
          angle: 360,
          delay: delay + 60,
          onComplete: () => {
            this.tweens.add({
              targets: coin,
              y: targetY,
              scale: coinScale * 0.5,
              alpha: 0.1,
              duration: 280,
              ease: "Quad.easeIn",
              onComplete: () => coin.destroy()
            });
          }
        });
      }
    }
    playStampSlam(isBreakingBonus) {
      const cx = this.scale.width * 0.64;
      const cy = this.scale.height * 0.54;
      const targetScale = Math.min(this.scale.width / 1280, this.scale.height / 720) * 0.88;
      const clampedScale = import_phaser.default.Math.Clamp(targetScale, 0.46, 0.95);
      this.tweens.killTweensOf(this.stampSprite);
      this.stampSprite.setPosition(cx, cy).setVisible(true).setAlpha(0.2).setAngle(-11).setScale(clampedScale * 2.35);
      this.tweens.add({
        targets: this.stampSprite,
        scale: clampedScale * 0.92,
        alpha: 1,
        duration: 140,
        ease: "Cubic.easeIn",
        onComplete: () => {
          this.cameras.main.shake(210, 9e-3);
          const burst = this.add.particles(cx, cy, this.particleTexKey, {
            speed: { min: 110, max: 320 },
            angle: { min: 0, max: 360 },
            scale: { start: 1.1, end: 0 },
            alpha: { start: 1, end: 0 },
            lifespan: 680,
            tint: isBreakingBonus ? [1409085, 16096779, 15680580, 16773197] : [1409085, 2278750, 16436245, 16777215],
            emitting: false
          });
          burst.setDepth(95);
          burst.explode(26);
          this.time.delayedCall(800, () => burst.destroy());
          this.tweens.add({
            targets: this.stampSprite,
            scale: clampedScale,
            duration: 140,
            ease: "Back.easeOut",
            onComplete: () => {
              this.tweens.add({
                targets: this.stampSprite,
                alpha: 0,
                duration: 380,
                delay: 820,
                ease: "Quad.easeIn",
                onComplete: () => {
                  this.stampSprite.setVisible(false);
                }
              });
            }
          });
        }
      });
      this.spawnCoinArc(isBreakingBonus ? 9 : 6, 0.64, 0.54);
    }
  };

  // src/data/passages.ts
  var STRUCTURES = {
    chronological: {
      id: "chronological",
      label: "Chronological",
      shortLabel: "Timeline",
      cue: "Order & Steps",
      accent: "#0e7490",
      accentLight: "#e0f2fe",
      pageSide: "left"
    },
    cause_effect: {
      id: "cause_effect",
      label: "Cause & Effect",
      shortLabel: "Cause \u2192 Effect",
      cue: "Why \u2192 Result",
      accent: "#c2410c",
      accentLight: "#ffedd5",
      pageSide: "left"
    },
    compare_contrast: {
      id: "compare_contrast",
      label: "Compare & Contrast",
      shortLabel: "Venn Diagram",
      cue: "Alike & Different",
      accent: "#6d28d9",
      accentLight: "#ede9fe",
      pageSide: "right"
    },
    problem_solution: {
      id: "problem_solution",
      label: "Problem & Solution",
      shortLabel: "Problem \u2192 Fix",
      cue: "Challenge \u2192 Fix",
      accent: "#15803d",
      accentLight: "#dcfce7",
      pageSide: "right"
    }
  };
  var STRUCTURE_ORDER = [
    "chronological",
    "cause_effect",
    "compare_contrast",
    "problem_solution"
  ];
  var PASSAGES = [
    // ===================== CHRONOLOGICAL =====================
    {
      id: "chr_butterfly",
      title: "From Egg to Wing",
      category: "LIFE SCIENCE",
      structure: "chronological",
      text: "First, a monarch butterfly lays tiny eggs on a milkweed leaf. Next, hungry caterpillars hatch and munch leaves for two weeks. Finally, each caterpillar forms a chrysalis and emerges as an adult butterfly.",
      signalPhrases: ["First", "Next", "Finally"],
      hint: 'Look at "First", "Next", and "Finally" \u2014 they tell events in time order (Chronological)!'
    },
    {
      id: "chr_water_cycle",
      title: "Journey of a Raindrop",
      category: "EARTH SCIENCE",
      structure: "chronological",
      text: "First, sunlight warms ocean water until it turns into invisible vapor. Then, the vapor rises and cools into fluffy clouds. After that, heavy droplets fall back to Earth as rain or snow.",
      signalPhrases: ["First", "Then", "After that"],
      hint: 'Words like "First", "Then", and "After that" show steps in a sequence (Chronological)!'
    },
    {
      id: "chr_rocket",
      title: "Countdown to Orbit",
      category: "SPACE",
      structure: "chronological",
      text: "Before liftoff, engineers check every fuel tank on the launchpad. Next, the main engines ignite and lift the rocket above the clouds. Finally, the capsule separates and enters Earth orbit.",
      signalPhrases: ["Before", "Next", "Finally"],
      hint: 'Notice "Before", "Next", and "Finally" \u2014 those signal a timeline of steps (Chronological)!'
    },
    {
      id: "chr_fossil",
      title: "How Fossils Form",
      category: "EARTH SCIENCE",
      structure: "chronological",
      text: "First, a dinosaur bone is buried quickly under layers of mud. Over millions of years, minerals slowly replace the bone tissue. Eventually, erosion uncovers the stone fossil for scientists to find.",
      signalPhrases: ["First", "Over millions of years", "Eventually"],
      hint: 'Time clues like "First" and "Eventually" belong on the Timeline (Chronological)!'
    },
    {
      id: "chr_bread",
      title: "Microbes in the Kitchen",
      category: "CHEMISTRY",
      structure: "chronological",
      text: "First, bakers mix warm water, flour, and tiny yeast cells into dough. Next, the yeast makes gas bubbles that puff up the loaf. After baking in a hot oven, the bread turns golden and airy.",
      signalPhrases: ["First", "Next", "After"],
      hint: '"First", "Next", and "After" walk through steps in order \u2014 try Chronological!'
    },
    {
      id: "chr_seed",
      title: "Sprout to Sunflower",
      category: "BOTANY",
      structure: "chronological",
      text: "In early spring, a sunflower seed absorbs rainwater underground. Soon after, a green stem pushes through the soil toward the sun. By late summer, a giant yellow bloom opens wide.",
      signalPhrases: ["In early spring", "Soon after", "By late summer"],
      hint: 'Time markers like "In early spring" and "Soon after" show a sequence (Chronological)!'
    },
    {
      id: "chr_eclipse",
      title: "Day Turns to Dusk",
      category: "SPACE",
      structure: "chronological",
      text: "First, the Moon begins sliding in front of the bright Sun. Then, the sky dims and stars peek out in the middle of the day. Minutes later, the Moon moves on and full sunlight returns.",
      signalPhrases: ["First", "Then", "Minutes later"],
      hint: 'Signal words "First", "Then", and "Minutes later" map out events on a Timeline!'
    },
    {
      id: "chr_recycling",
      title: "Second Life for Paper",
      category: "ENVIRONMENT",
      structure: "chronological",
      text: "First, trucks carry old newspapers to a recycling mill. Next, giant mixers mash the paper with water into soft pulp. Finally, rollers press and dry the pulp into fresh sheets.",
      signalPhrases: ["First", "Next", "Finally"],
      hint: '"First", "Next", and "Finally" put steps in order \u2014 snap it onto Chronological!'
    },
    // ===================== CAUSE & EFFECT =====================
    {
      id: "ce_volcano",
      title: "Pressure Below Ground",
      category: "EARTH SCIENCE",
      structure: "cause_effect",
      text: "Hot melted rock pushes upward beneath a volcano. Because gas bubbles expand rapidly inside the magma, pressure builds to a breaking point. As a result, lava and ash erupt into the sky.",
      signalPhrases: ["Because", "As a result"],
      hint: '"Because" and "As a result" explain why an eruption happens (Cause & Effect)!'
    },
    {
      id: "ce_ice_salt",
      title: "Why Salt Melts Ice",
      category: "CHEMISTRY",
      structure: "cause_effect",
      text: "Salt lowers the freezing point of water on winter roads. Therefore, ice crystals break apart even when the air is below freezing. Consequently, tires can grip the pavement more safely.",
      signalPhrases: ["Therefore", "Consequently"],
      hint: 'Signal words "Therefore" and "Consequently" point to an effect (Cause & Effect)!'
    },
    {
      id: "ce_bees",
      title: "Busy Pollinators",
      category: "LIFE SCIENCE",
      structure: "cause_effect",
      text: "Fuzzy hairs on a honeybee trap yellow pollen grains from flowers. Since bees visit hundreds of blooms each day, pollen spreads from plant to plant. This leads to new fruits and seeds growing.",
      signalPhrases: ["Since", "leads to"],
      hint: '"Since" and "leads to" connect a cause to what happens next (Cause & Effect)!'
    },
    {
      id: "ce_tides",
      title: "The Moon Pulls the Sea",
      category: "SPACE",
      structure: "cause_effect",
      text: "The Moon has gravity that tugs gently on Earth's oceans. As a result, ocean water bulges outward on the side facing the Moon. So beaches experience high and low tides every day.",
      signalPhrases: ["As a result", "So"],
      hint: 'Look for "As a result" and "So" \u2014 they link gravity to ocean tides (Cause & Effect)!'
    },
    {
      id: "ce_rust",
      title: "Why Bikes Turn Orange",
      category: "CHEMISTRY",
      structure: "cause_effect",
      text: "Iron metal reacts when it touches both water and oxygen in the air. Because of this chemical change, a flaky orange coating called rust forms. Therefore, leaving a bike in the rain weakens its chain.",
      signalPhrases: ["Because of", "Therefore"],
      hint: '"Because of" and "Therefore" show why rust forms (Cause & Effect)!'
    },
    {
      id: "ce_thunder",
      title: "Boom in the Clouds",
      category: "WEATHER",
      structure: "cause_effect",
      text: "A bolt of lightning heats the surrounding air hotter than the Sun's surface. As a result, the superheated air expands outward in a split second. That sudden shockwave causes the booming sound of thunder.",
      signalPhrases: ["As a result", "causes"],
      hint: '"As a result" and "causes" explain what creates thunder (Cause & Effect)!'
    },
    {
      id: "ce_cactus",
      title: "Built for Dry Heat",
      category: "BOTANY",
      structure: "cause_effect",
      text: "Desert rainstorms are rare and dry out quickly in the hot sun. Since a saguaro cactus has thick waxy skin, it traps water inside its stem. Consequently, the plant can survive months without rain.",
      signalPhrases: ["Since", "Consequently"],
      hint: '"Since" and "Consequently" show how waxy skin helps the cactus survive (Cause & Effect)!'
    },
    {
      id: "ce_friction",
      title: "Warm Hands on Cold Days",
      category: "PHYSICS",
      structure: "cause_effect",
      text: "When you rub your palms together fast, tiny ridges on your skin push against each other. This friction turns motion energy into heat. As a result, your chilly hands warm up right away.",
      signalPhrases: ["As a result"],
      hint: 'Notice "As a result" \u2014 rubbing creates friction, which warms your hands (Cause & Effect)!'
    },
    // ===================== COMPARE & CONTRAST =====================
    {
      id: "cc_frogs_toads",
      title: "Frogs vs. Toads",
      category: "LIFE SCIENCE",
      structure: "compare_contrast",
      text: "Both frogs and toads are amphibians that start life as tadpoles. However, frogs have smooth, wet skin and long jumping legs. Unlike frogs, toads have dry, bumpy skin and prefer short hops.",
      signalPhrases: ["Both", "However", "Unlike"],
      hint: '"Both", "However", and "Unlike" show how frogs and toads are alike and different (Compare & Contrast)!'
    },
    {
      id: "cc_planets",
      title: "Rocky vs. Gassy Worlds",
      category: "SPACE",
      structure: "compare_contrast",
      text: "Earth and Jupiter both orbit the Sun in our solar system. On the other hand, Earth has a solid rocky crust you could stand on. Whereas Jupiter is a giant swirling ball of gas with no solid ground.",
      signalPhrases: ["both", "On the other hand", "Whereas"],
      hint: 'Signal words like "both", "On the other hand", and "Whereas" belong in the Venn Diagram (Compare & Contrast)!'
    },
    {
      id: "cc_alligator",
      title: "Snout Clues in the Swamp",
      category: "LIFE SCIENCE",
      structure: "compare_contrast",
      text: "Alligators and crocodiles are similarly armored with tough scales and strong tails. However, an alligator has a wide U-shaped snout. In contrast, a crocodile has a narrower V-shaped snout.",
      signalPhrases: ["similarly", "However", "In contrast"],
      hint: '"similarly", "However", and "In contrast" compare two reptiles (Compare & Contrast)!'
    },
    {
      id: "cc_weather_climate",
      title: "Today vs. Every Year",
      category: "WEATHER",
      structure: "compare_contrast",
      text: "Weather and climate both describe temperature, wind, and rain. However, weather can change from sunny to stormy in one afternoon. Unlike weather, climate describes the average pattern over many decades.",
      signalPhrases: ["both", "However", "Unlike"],
      hint: '"both", "However", and "Unlike" compare two ideas \u2014 try Compare & Contrast!'
    },
    {
      id: "cc_sound_light",
      title: "Waves That Travel",
      category: "PHYSICS",
      structure: "compare_contrast",
      text: "Light and sound both travel outward as waves of energy. On the other hand, light zooms across empty space at incredible speed. Whereas sound needs air, water, or solid matter to carry its vibrations.",
      signalPhrases: ["both", "On the other hand", "Whereas"],
      hint: 'Words like "On the other hand" and "Whereas" contrast light and sound (Compare & Contrast)!'
    },
    {
      id: "cc_moth_butterfly",
      title: "Day Fliers & Night Fliers",
      category: "LIFE SCIENCE",
      structure: "compare_contrast",
      text: "Butterflies and moths similarly sip nectar through curled tongue tubes. However, most butterflies fly in daylight with bright wings. In contrast, many moths are active at night with feathery antennae.",
      signalPhrases: ["similarly", "However", "In contrast"],
      hint: '"similarly", "However", and "In contrast" belong on the Venn Diagram (Compare & Contrast)!'
    },
    {
      id: "cc_comet_asteroid",
      title: "Visitors from Deep Space",
      category: "SPACE",
      structure: "compare_contrast",
      text: "Both comets and asteroids are leftover pieces from the early solar system. Unlike rocky asteroids, comets are packed with frozen ice and dust. However, both can travel millions of miles around the Sun.",
      signalPhrases: ["Both", "Unlike", "However"],
      hint: '"Both", "Unlike", and "However" show similarities and differences (Compare & Contrast)!'
    },
    {
      id: "cc_deciduous",
      title: "Leaf Droppers & Evergreens",
      category: "BOTANY",
      structure: "compare_contrast",
      text: "Oak trees and pine trees similarly use green leaves to make food from sunlight. However, oaks shed their wide flat leaves every autumn. Whereas pines keep their waxy needles all winter long.",
      signalPhrases: ["similarly", "However", "Whereas"],
      hint: 'Look at "similarly", "However", and "Whereas" \u2014 they compare two trees (Compare & Contrast)!'
    },
    // ===================== PROBLEM & SOLUTION =====================
    {
      id: "ps_turtles",
      title: "Guiding Baby Sea Turtles",
      category: "ENVIRONMENT",
      structure: "problem_solution",
      text: "Bright beach streetlights create a serious problem for newly hatched sea turtles, pulling them away from the ocean. To solve this, coastal towns install low amber turtle-safe lamps. This simple fix helps hatchlings find the moonlight on the waves.",
      signalPhrases: ["problem", "To solve this", "fix"],
      hint: '"problem", "To solve this", and "fix" show a challenge and how people fix it (Problem & Solution)!'
    },
    {
      id: "ps_bridges",
      title: "Bridges in the Wind",
      category: "ENGINEERING",
      structure: "problem_solution",
      text: "Strong gusts can make tall suspension bridges sway dangerously, posing a major challenge for engineers. One clever solution is adding open wind slots along the roadway deck. To prevent shaking, air passes smoothly right through the gaps.",
      signalPhrases: ["challenge", "solution", "To prevent"],
      hint: 'Signal words "challenge", "solution", and "To prevent" point to Problem & Solution!'
    },
    {
      id: "ps_plastic",
      title: "Cleaning Up Rivers",
      category: "ENVIRONMENT",
      structure: "problem_solution",
      text: "Floating plastic trash is a growing problem that harms fish and seabirds. Engineers created a clever solution using solar-powered water wheels that scoop debris onto conveyor belts. This invention helps fix river pollution before it reaches the sea.",
      signalPhrases: ["problem", "solution", "fix"],
      hint: '"problem", "solution", and "fix" tell about an issue and a remedy (Problem & Solution)!'
    },
    {
      id: "ps_astronauts",
      title: "Staying Strong in Space",
      category: "SPACE",
      structure: "problem_solution",
      text: "Floating in low gravity creates a tough challenge because astronauts' muscles and bones grow weaker. To prevent this, space station crews exercise two hours every day on resistance machines. That daily routine solves the strength loss.",
      signalPhrases: ["challenge", "To prevent", "solves"],
      hint: 'Look at "challenge", "To prevent", and "solves" \u2014 snap onto Problem & Solution!'
    },
    {
      id: "ps_wildlife_bridge",
      title: "Safe Crossings for Deer",
      category: "ENGINEERING",
      structure: "problem_solution",
      text: "Busy highways cut through forests, creating a dangerous problem for migrating animals. Wildlife biologists designed a green solution: grassy overpasses built right over the road. Now bears and deer can cross safely to prevent accidents.",
      signalPhrases: ["problem", "solution", "to prevent"],
      hint: '"problem", "solution", and "to prevent" describe a fix for a real-world issue (Problem & Solution)!'
    },
    {
      id: "ps_solar_cooker",
      title: "Cooking with Sunshine",
      category: "ENGINEERING",
      structure: "problem_solution",
      text: "Gathering firewood every day is a hard challenge in sunny regions with few trees. A smart solution is using shiny foil-lined solar cookers that focus sunlight onto a pot. Families can solve fuel shortages using free solar energy.",
      signalPhrases: ["challenge", "solution", "solve"],
      hint: '"challenge", "solution", and "solve" match the Problem & Solution frame!'
    },
    {
      id: "ps_soil",
      title: "Holding Farm Soil in Place",
      category: "EARTH SCIENCE",
      structure: "problem_solution",
      text: "Heavy rainstorms can wash rich topsoil off sloped farm fields, a costly problem for growers. To fix this, farmers plow curved rows along the hillside and plant cover crops. The tangled roots act as a natural solution to prevent erosion.",
      signalPhrases: ["problem", "To fix this", "solution", "to prevent"],
      hint: '"problem", "To fix this", and "solution" belong in Problem & Solution!'
    },
    {
      id: "ps_noise",
      title: "Quiet Trains Ahead",
      category: "PHYSICS",
      structure: "problem_solution",
      text: "Early bullet trains made loud sonic booms when bursting out of tunnels, a noisy problem for nearby towns. Designers found a nature-inspired solution by shaping the train nose like a kingfisher's beak. This sleek redesign helped solve the tunnel boom.",
      signalPhrases: ["problem", "solution", "solve"],
      hint: '"problem", "solution", and "solve" show how engineers fixed a challenge (Problem & Solution)!'
    }
  ];

  // src/ui/WorkspaceController.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestCoins: 0,
    bestIssue: 1,
    totalPublished: 0
  };
  var SAVE_KEY = "signal_word_press_v1";
  function getRoundDuration(issue) {
    return Math.max(36, 76 - (issue - 1) * 7);
  }
  function shuffle(items) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }
  function tokenizePassage(snippet) {
    const text = snippet.text;
    const lower = text.toLowerCase();
    const spans = [];
    snippet.signalPhrases.forEach((phrase, idx) => {
      const pLower = phrase.toLowerCase();
      let searchFrom = 0;
      while (searchFrom < lower.length) {
        const pos = lower.indexOf(pLower, searchFrom);
        if (pos === -1) break;
        const before = pos === 0 ? " " : lower[pos - 1];
        const after = pos + pLower.length >= lower.length ? " " : lower[pos + pLower.length];
        const boundaryBefore = !/[a-z0-9]/i.test(before);
        const boundaryAfter = !/[a-z0-9]/i.test(after);
        if (boundaryBefore && boundaryAfter) {
          const overlaps = spans.some((s) => !(pos + pLower.length <= s.start || pos >= s.end));
          if (!overlaps) {
            spans.push({ start: pos, end: pos + pLower.length, phraseIndex: idx });
            break;
          }
        }
        searchFrom = pos + 1;
      }
    });
    spans.sort((a, b) => a.start - b.start);
    const segments = [];
    let cursor = 0;
    const pushPlainText = (chunk) => {
      const parts = chunk.split(/(\s+)/);
      for (const part of parts) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          segments.push({ text: part, phraseIndex: -1, isWord: false });
        } else {
          segments.push({ text: part, phraseIndex: -1, isWord: true });
        }
      }
    };
    for (const span of spans) {
      if (span.start > cursor) {
        pushPlainText(text.slice(cursor, span.start));
      }
      segments.push({
        text: text.slice(span.start, span.end),
        phraseIndex: span.phraseIndex,
        isWord: true
      });
      cursor = span.end;
    }
    if (cursor < text.length) {
      pushPlainText(text.slice(cursor));
    }
    return segments;
  }
  function getOrganizerSvg(id) {
    switch (id) {
      case "chronological":
        return `<svg class="org-svg" viewBox="0 0 180 42" aria-hidden="true">
        <line x1="20" y1="21" x2="160" y2="21" stroke="currentColor" stroke-width="2.5" stroke-dasharray="4 3" opacity="0.45"/>
        <circle cx="24" cy="21" r="11" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="2"/>
        <text x="24" y="25" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">1</text>
        <path d="M44 21 H68 M63 16 L69 21 L63 26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="90" cy="21" r="11" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="2"/>
        <text x="90" y="25" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">2</text>
        <path d="M110 21 H134 M129 16 L135 21 L129 26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="156" cy="21" r="11" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="2"/>
        <text x="156" y="25" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">3</text>
      </svg>`;
      case "cause_effect":
        return `<svg class="org-svg" viewBox="0 0 180 42" aria-hidden="true">
        <rect x="8" y="7" width="60" height="28" rx="6" fill="currentColor" opacity="0.14" stroke="currentColor" stroke-width="2"/>
        <text x="38" y="24" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">CAUSE</text>
        <path d="M74 21 H104 M98 15 L105 21 L98 27" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="112" y="7" width="60" height="28" rx="6" fill="currentColor" opacity="0.14" stroke="currentColor" stroke-width="2"/>
        <text x="142" y="24" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">EFFECT</text>
      </svg>`;
      case "compare_contrast":
        return `<svg class="org-svg" viewBox="0 0 180 42" aria-hidden="true">
        <circle cx="72" cy="21" r="17" fill="currentColor" opacity="0.14" stroke="currentColor" stroke-width="2"/>
        <circle cx="108" cy="21" r="17" fill="currentColor" opacity="0.14" stroke="currentColor" stroke-width="2"/>
        <text x="58" y="24" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor">A</text>
        <text x="90" y="24" text-anchor="middle" font-size="8.5" font-weight="700" fill="currentColor">BOTH</text>
        <text x="122" y="24" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor">B</text>
      </svg>`;
      case "problem_solution":
        return `<svg class="org-svg" viewBox="0 0 180 42" aria-hidden="true">
        <rect x="8" y="7" width="62" height="28" rx="6" fill="currentColor" opacity="0.14" stroke="currentColor" stroke-width="2" stroke-dasharray="4 2"/>
        <text x="39" y="24" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor">PROBLEM</text>
        <path d="M76 21 H102 M96 15 L103 21 L96 27" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="108" y="7" width="64" height="28" rx="6" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="2"/>
        <text x="140" y="24" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor">SOLUTION</text>
      </svg>`;
    }
  }
  var WorkspaceController = class {
    bus;
    sound;
    root;
    // Game state
    screen = "title";
    coins = 0;
    issue = 1;
    timeLeft = 76;
    roundDuration = 76;
    lastWholeSecond = 76;
    articlesPlacedTotal = 0;
    signalWordsFound = 0;
    breakingPublished = 0;
    streak = 0;
    publishingTimer = 0;
    hintTimer = 0;
    saveData = { ...DEFAULT_SAVE };
    usedIds = /* @__PURE__ */ new Set();
    // Round deck
    queue = [];
    activeIndex = 0;
    placedMap = {};
    // Drag / highlight state
    isSwipingHighlight = false;
    dragState = null;
    // DOM references
    titleOverlay;
    gameoverOverlay;
    hudBar;
    workspaceEl;
    hudIssueEl;
    hudTimerEl;
    hudTimerFillEl;
    hudCoinsEl;
    hudMuteBtn;
    titleBestEl;
    traySlotEl;
    queueCountEl;
    spreadIssueLabelEl;
    hintToastEl;
    vfxLayerEl;
    frameEls = /* @__PURE__ */ new Map();
    unsubscribeAutoSave;
    constructor(root, bus, sound) {
      this.root = root;
      this.bus = bus;
      this.sound = sound;
      this.buildDom();
      this.bindGlobalEvents();
      this.hydrateSave();
      this.bus.on("deskStep", (dt) => this.step(dt));
    }
    async hydrateSave() {
      const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
      this.saveData = {
        schemaVersion: 1,
        bestCoins: Number.isFinite(loaded?.bestCoins) ? Number(loaded.bestCoins) : 0,
        bestIssue: Number.isFinite(loaded?.bestIssue) ? Math.max(1, Number(loaded.bestIssue)) : 1,
        totalPublished: Number.isFinite(loaded?.totalPublished) ? Number(loaded.totalPublished) : 0
      };
      this.updateTitleBestBadge();
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          [SAVE_KEY]: this.buildSaveSnapshot()
        }),
        { intervalMs: 12e3 }
      );
    }
    buildSaveSnapshot() {
      return {
        schemaVersion: 1,
        bestCoins: Math.max(this.saveData.bestCoins, this.coins),
        bestIssue: Math.max(this.saveData.bestIssue, this.issue),
        totalPublished: this.saveData.totalPublished
      };
    }
    persistSave() {
      this.saveData = this.buildSaveSnapshot();
      void saveState(SAVE_KEY, this.saveData);
      this.updateTitleBestBadge();
    }
    updateTitleBestBadge() {
      if (!this.titleBestEl) return;
      if (this.saveData.bestCoins > 0) {
        this.titleBestEl.textContent = `BEST RECORD: ${this.saveData.bestCoins} COINS \u2022 ISSUE #${this.saveData.bestIssue}`;
        this.titleBestEl.hidden = false;
      } else {
        this.titleBestEl.hidden = true;
      }
    }
    buildDom() {
      const isTouch = window.matchMedia("(pointer: coarse)").matches;
      const step1Text = isTouch ? "Tap or swipe signal words" : "Click or drag across signal words";
      const step2Text = isTouch ? "Drag card (or tap frame) to snap" : "Drag card onto its matching frame";
      this.root.innerHTML = `
      <header class="hud-bar" id="hud-bar" hidden>
        <div class="hud-left">
          <div class="masthead-pill">
            <span class="masthead-dot"></span>
            <span class="masthead-title">SIGNAL WORD PRESS</span>
            <span class="masthead-issue" id="hud-issue">ISSUE #1</span>
          </div>
        </div>
        <div class="hud-center">
          <div class="deadline-box" id="deadline-box">
            <div class="deadline-row">
              <span class="deadline-label">PRESS DEADLINE</span>
              <span class="deadline-time" id="hud-timer">01:16</span>
            </div>
            <div class="deadline-track">
              <div class="deadline-fill" id="hud-timer-fill"></div>
            </div>
          </div>
        </div>
        <div class="hud-right">
          <div class="coin-pill" id="coin-pill" aria-label="Coins">
            <img src="assets/sprites/coin.png" alt="" class="coin-icon" />
            <span id="hud-coins">0</span>
          </div>
          <button class="mute-btn" id="hud-mute" type="button" aria-label="Toggle sound" title="Mute / Unmute (M)">\u{1F50A}</button>
        </div>
      </header>

      <main class="workspace" id="workspace" hidden>
        <section class="conveyor-column" aria-label="Incoming Articles Conveyor">
          <div class="conveyor-header">
            <span class="conveyor-title">INCOMING COPY TRAY</span>
            <span class="queue-badge" id="queue-count">4 LEFT</span>
          </div>
          <div class="conveyor-belt">
            <div class="belt-rollers"></div>
            <div class="tray-slot" id="tray-slot"></div>
            <div class="belt-rollers"></div>
          </div>
        </section>

        <section class="spread-column" aria-label="Double-Page Magazine Spread">
          <div class="magazine-spread">
            <div class="spread-topbar">
              <span class="spread-kicker">KIDS SCIENCE WEEKLY</span>
              <span class="spread-issue-label" id="spread-issue-label">DOUBLE-PAGE SPREAD \u2022 ISSUE #1</span>
              <span class="spread-pages">PAGES 12\u201313</span>
            </div>
            <div class="spread-grid" id="spread-grid"></div>
            <div class="spread-spine" aria-hidden="true"></div>
          </div>
          <div class="hint-toast" id="hint-toast" hidden role="status" aria-live="polite"></div>
        </section>
      </main>

      <section class="overlay title-overlay" id="title-overlay">
        <div class="editorial-card title-card">
          <div class="title-kicker">KIDS SCIENCE MAGAZINE DESK \u2022 GRADES 3\u20135</div>
          <h1 class="title-heading">SIGNAL WORD PRESS</h1>
          <p class="title-subtitle">
            Highlight the clue words in each science brief and snap it into the matching graphic organizer before the press deadline!
          </p>
          <div class="title-steps">
            <div class="step-chip"><span class="step-num">1</span><span>${step1Text}</span></div>
            <div class="step-chip"><span class="step-num">2</span><span>${step2Text}</span></div>
            <div class="step-chip breaking-chip"><span class="step-num">\u26A1</span><span>Late-Edition Briefs = 2\xD7 Coins!</span></div>
          </div>
          <div class="title-best" id="title-best" hidden></div>
          <button class="primary-cta" id="start-btn" type="button">START PRESS</button>
        </div>
      </section>

      <section class="overlay gameover-overlay" id="gameover-overlay" hidden>
        <div class="editorial-card summary-card">
          <div class="summary-kicker">DEADLINE REACHED \u2022 EDITION WRAPPED</div>
          <h2 class="summary-heading">PRESS RUN COMPLETE!</h2>
          <div class="summary-stats">
            <div class="stat-box">
              <span class="stat-label">TOTAL COINS</span>
              <span class="stat-val accent-gold" id="sum-coins">0</span>
            </div>
            <div class="stat-box">
              <span class="stat-label">ISSUES PUBLISHED</span>
              <span class="stat-val accent-green" id="sum-issues">0</span>
            </div>
            <div class="stat-box">
              <span class="stat-label">ARTICLES PLACED</span>
              <span class="stat-val" id="sum-articles">0</span>
            </div>
            <div class="stat-box">
              <span class="stat-label">SIGNALS FOUND</span>
              <span class="stat-val accent-yellow" id="sum-signals">0</span>
            </div>
          </div>
          <div class="summary-best" id="sum-best">BEST RECORD: 0 COINS</div>
          <button class="primary-cta" id="play-again-btn" type="button">PLAY AGAIN</button>
        </div>
      </section>

      <div class="vfx-layer" id="vfx-layer">
        <img id="published-stamp-img" src="assets/sprites/stamp_published.png" alt="PUBLISHED!" class="published-stamp-overlay" hidden />
      </div>
    `;
      this.titleOverlay = this.root.querySelector("#title-overlay");
      this.gameoverOverlay = this.root.querySelector("#gameover-overlay");
      this.hudBar = this.root.querySelector("#hud-bar");
      this.workspaceEl = this.root.querySelector("#workspace");
      this.hudIssueEl = this.root.querySelector("#hud-issue");
      this.hudTimerEl = this.root.querySelector("#hud-timer");
      this.hudTimerFillEl = this.root.querySelector("#hud-timer-fill");
      this.hudCoinsEl = this.root.querySelector("#hud-coins");
      this.hudMuteBtn = this.root.querySelector("#hud-mute");
      this.titleBestEl = this.root.querySelector("#title-best");
      this.traySlotEl = this.root.querySelector("#tray-slot");
      this.queueCountEl = this.root.querySelector("#queue-count");
      this.spreadIssueLabelEl = this.root.querySelector("#spread-issue-label");
      this.hintToastEl = this.root.querySelector("#hint-toast");
      this.vfxLayerEl = this.root.querySelector("#vfx-layer");
      const grid = this.root.querySelector("#spread-grid");
      for (const id of STRUCTURE_ORDER) {
        const meta = STRUCTURES[id];
        const frame = document.createElement("div");
        frame.className = `organizer-frame frame-${id}`;
        frame.dataset.structure = id;
        frame.style.setProperty("--accent", meta.accent);
        frame.style.setProperty("--accent-light", meta.accentLight);
        frame.innerHTML = `
        <div class="frame-header">
          <span class="frame-title">${meta.label}</span>
          <span class="frame-cue">${meta.cue}</span>
        </div>
        <div class="frame-body" data-frame-body="${id}">
          ${getOrganizerSvg(id)}
          <div class="frame-drop-hint">Drop ${meta.shortLabel} article here</div>
        </div>
      `;
        frame.addEventListener("click", () => {
          if (this.screen !== "playing" || this.dragState) return;
          const active = this.getActiveSnippet();
          if (!active || this.placedMap[id]) return;
          this.attemptPlace(id, frame);
        });
        grid.appendChild(frame);
        this.frameEls.set(id, frame);
      }
      const startBtn = this.root.querySelector("#start-btn");
      startBtn.addEventListener("click", () => this.startGame());
      const playAgainBtn = this.root.querySelector("#play-again-btn");
      playAgainBtn.addEventListener("click", () => this.startGame());
      this.hudMuteBtn.addEventListener("click", () => {
        const muted = this.sound.toggleMute();
        this.hudMuteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      });
    }
    bindGlobalEvents() {
      window.addEventListener("pointerup", () => {
        this.isSwipingHighlight = false;
      });
      window.addEventListener("pointermove", (e) => {
        if (this.dragState && e.pointerId === this.dragState.pointerId) {
          this.handleDragMove(e);
        }
      });
      window.addEventListener("pointerup", (e) => {
        if (this.dragState && e.pointerId === this.dragState.pointerId) {
          this.handleDragEnd(e);
        }
      });
      window.addEventListener("pointercancel", (e) => {
        if (this.dragState && e.pointerId === this.dragState.pointerId) {
          this.cancelDrag();
        }
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          const muted = this.sound.toggleMute();
          this.hudMuteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
          return;
        }
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen === "playing") {
          const idx = Number(e.key) - 1;
          if (idx >= 0 && idx < STRUCTURE_ORDER.length) {
            const targetId = STRUCTURE_ORDER[idx];
            const frame = this.frameEls.get(targetId);
            if (frame) this.attemptPlace(targetId, frame);
          }
        }
      });
    }
    startGame() {
      this.sound.unlockAndStartBgm();
      this.hudMuteBtn.textContent = this.sound.isMuted() ? "\u{1F507}" : "\u{1F50A}";
      this.coins = 0;
      this.issue = 1;
      this.articlesPlacedTotal = 0;
      this.signalWordsFound = 0;
      this.breakingPublished = 0;
      this.streak = 0;
      this.usedIds.clear();
      this.titleOverlay.hidden = true;
      this.gameoverOverlay.hidden = true;
      this.hudBar.hidden = false;
      this.workspaceEl.hidden = false;
      this.startIssue(1);
    }
    startIssue(issueNum) {
      this.issue = issueNum;
      this.screen = "playing";
      this.roundDuration = getRoundDuration(issueNum);
      this.timeLeft = this.roundDuration;
      this.lastWholeSecond = Math.ceil(this.timeLeft);
      this.placedMap = {};
      this.hideHint();
      const picked = [];
      const breakingSlotIndex = issueNum === 1 ? 2 : Math.floor(Math.random() * 4);
      const secondBreakingSlot = issueNum >= 3 ? (breakingSlotIndex + 2) % 4 : -1;
      const order = shuffle(STRUCTURE_ORDER);
      order.forEach((structureId, idx) => {
        let pool = PASSAGES.filter((p) => p.structure === structureId && !this.usedIds.has(p.id));
        if (pool.length === 0) {
          PASSAGES.filter((p) => p.structure === structureId).forEach((p) => this.usedIds.delete(p.id));
          pool = PASSAGES.filter((p) => p.structure === structureId);
        }
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        this.usedIds.add(chosen.id);
        picked.push({
          snippet: chosen,
          isBreaking: idx === breakingSlotIndex || idx === secondBreakingSlot,
          highlightedPhraseIndices: [],
          placed: false
        });
      });
      this.queue = picked;
      this.activeIndex = 0;
      this.resetFramesVisual();
      this.renderActiveCard();
      this.updateHud();
      if (this.queue[0]?.isBreaking) {
        this.sound.playBreaking();
      }
    }
    getActiveSnippet() {
      if (this.activeIndex < 0 || this.activeIndex >= this.queue.length) return null;
      const item = this.queue[this.activeIndex];
      return item && !item.placed ? item : null;
    }
    resetFramesVisual() {
      for (const id of STRUCTURE_ORDER) {
        const frame = this.frameEls.get(id);
        if (!frame) continue;
        const meta = STRUCTURES[id];
        frame.classList.remove("filled", "drop-hover", "wrong-flash");
        const body = frame.querySelector(`[data-frame-body="${id}"]`);
        if (body) {
          body.innerHTML = `
          ${getOrganizerSvg(id)}
          <div class="frame-drop-hint">Drop ${meta.shortLabel} article here</div>
        `;
        }
      }
    }
    renderActiveCard() {
      const active = this.getActiveSnippet();
      const remaining = this.queue.filter((q) => !q.placed).length;
      this.queueCountEl.textContent = `${remaining} LEFT`;
      if (!active) {
        this.traySlotEl.innerHTML = `
        <div class="tray-empty">
          <div class="tray-empty-icon">\u{1F4F0}</div>
          <div class="tray-empty-text">SPREAD READY FOR PRESS!</div>
        </div>
      `;
        return;
      }
      const { snippet, isBreaking, highlightedPhraseIndices } = active;
      const segments = tokenizePassage(snippet);
      const card = document.createElement("article");
      card.className = `snippet-card${isBreaking ? " is-breaking" : ""}`;
      card.dataset.snippetId = snippet.id;
      const headerBanner = isBreaking ? `<div class="breaking-ribbon">\u26A1 LATE EDITION \u2022 BREAKING NEWS \u2022 2\xD7 COINS</div>` : "";
      const tokensHtml = segments.map((seg, i) => {
        if (!seg.isWord) return seg.text;
        const isHit = seg.phraseIndex >= 0 && highlightedPhraseIndices.includes(seg.phraseIndex);
        return `<span class="word-token${isHit ? " is-highlighted" : ""}" data-seg="${i}" data-phrase="${seg.phraseIndex}">${seg.text}</span>`;
      }).join("");
      const hasSignal = highlightedPhraseIndices.length > 0;
      const promptText = hasSignal ? `\u2713 ${highlightedPhraseIndices.length}/${snippet.signalPhrases.length} signal highlighted \u2014 drag card to spread!` : "\u{1F58D} Tap or swipe signal words, then drag card \u2192";
      card.innerHTML = `
      ${headerBanner}
      <div class="card-drag-bar" data-drag-handle="true">
        <span class="card-cat">${snippet.category}</span>
        <span class="drag-pill">\u2630 DRAG TO SPREAD</span>
      </div>
      <h3 class="card-title" data-drag-handle="true">${snippet.title}</h3>
      <p class="card-passage" id="active-passage">${tokensHtml}</p>
      <div class="card-footer${hasSignal ? " ready" : ""}" id="card-footer" data-drag-handle="true">
        ${promptText}
      </div>
    `;
      const passageEl = card.querySelector("#active-passage");
      const handleTokenInteract = (target) => {
        if (!(target instanceof HTMLElement)) return;
        const token = target.closest(".word-token");
        if (!token) return;
        const phraseIdx = Number(token.dataset.phrase);
        if (phraseIdx >= 0) {
          this.highlightSignalPhrase(active, phraseIdx, token, card);
        } else if (!token.classList.contains("soft-miss")) {
          token.classList.add("soft-miss");
          window.setTimeout(() => token.classList.remove("soft-miss"), 420);
        }
      };
      passageEl.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        this.sound.unlockAndStartBgm();
        this.isSwipingHighlight = true;
        handleTokenInteract(e.target);
      });
      passageEl.addEventListener("pointermove", (e) => {
        if (!this.isSwipingHighlight) return;
        const el = document.elementFromPoint(e.clientX, e.clientY);
        handleTokenInteract(el);
      });
      card.addEventListener("pointerdown", (e) => {
        if (e.target?.closest("#active-passage")) return;
        if (this.screen !== "playing") return;
        e.preventDefault();
        this.sound.unlockAndStartBgm();
        this.startDrag(e, card);
      });
      this.traySlotEl.innerHTML = "";
      this.traySlotEl.appendChild(card);
      card.classList.add("card-enter");
      window.setTimeout(() => card.classList.remove("card-enter"), 260);
    }
    highlightSignalPhrase(active, phraseIdx, tokenEl, cardEl) {
      if (active.highlightedPhraseIndices.includes(phraseIdx)) return;
      active.highlightedPhraseIndices.push(phraseIdx);
      this.signalWordsFound++;
      const bonus = active.isBreaking ? 10 : 5;
      this.addCoins(bonus);
      this.sound.playHighlight();
      this.bus.emit("highlightPop");
      cardEl.querySelectorAll(`.word-token[data-phrase="${phraseIdx}"]`).forEach((el) => el.classList.add("is-highlighted"));
      const pop = document.createElement("span");
      pop.className = "signal-pop";
      pop.textContent = `+${bonus}`;
      tokenEl.appendChild(pop);
      window.setTimeout(() => pop.remove(), 650);
      const footer = cardEl.querySelector("#card-footer");
      if (footer) {
        footer.classList.add("ready");
        footer.textContent = `\u2713 ${active.highlightedPhraseIndices.length}/${active.snippet.signalPhrases.length} signal highlighted \u2014 drag card to spread!`;
      }
    }
    startDrag(e, cardEl) {
      this.sound.playPickup();
      const rect = cardEl.getBoundingClientRect();
      const ghost = cardEl.cloneNode(true);
      ghost.className = `${cardEl.className} drag-ghost`;
      ghost.style.width = `${rect.width}px`;
      ghost.style.left = `${rect.left}px`;
      ghost.style.top = `${rect.top}px`;
      document.body.appendChild(ghost);
      cardEl.classList.add("is-dragging-source");
      this.dragState = {
        pointerId: e.pointerId,
        cardEl,
        ghostEl: ghost,
        offsetX: e.clientX - rect.left,
        offsetY: e.clientY - rect.top,
        hoveredStructure: null
      };
    }
    handleDragMove(e) {
      if (!this.dragState) return;
      const { ghostEl, offsetX, offsetY } = this.dragState;
      ghostEl.style.left = `${e.clientX - offsetX}px`;
      ghostEl.style.top = `${e.clientY - offsetY}px`;
      let found = null;
      for (const [id, frame] of this.frameEls.entries()) {
        if (this.placedMap[id]) {
          frame.classList.remove("drop-hover");
          continue;
        }
        const r = frame.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        frame.classList.toggle("drop-hover", inside);
        if (inside) found = id;
      }
      this.dragState.hoveredStructure = found;
    }
    handleDragEnd(_e) {
      if (!this.dragState) return;
      const { cardEl, ghostEl, hoveredStructure } = this.dragState;
      this.dragState = null;
      for (const frame of this.frameEls.values()) {
        frame.classList.remove("drop-hover");
      }
      ghostEl.remove();
      cardEl.classList.remove("is-dragging-source");
      if (hoveredStructure) {
        const frame = this.frameEls.get(hoveredStructure);
        if (frame) {
          this.attemptPlace(hoveredStructure, frame);
        }
      }
    }
    cancelDrag() {
      if (!this.dragState) return;
      this.dragState.ghostEl.remove();
      this.dragState.cardEl.classList.remove("is-dragging-source");
      for (const frame of this.frameEls.values()) {
        frame.classList.remove("drop-hover");
      }
      this.dragState = null;
    }
    attemptPlace(targetStructure, frameEl) {
      if (this.screen !== "playing") return false;
      const active = this.getActiveSnippet();
      if (!active) return false;
      if (this.placedMap[targetStructure]) return false;
      const frame = frameEl ?? this.frameEls.get(targetStructure);
      if (active.snippet.structure === targetStructure) {
        active.placed = true;
        this.placedMap[targetStructure] = active;
        this.articlesPlacedTotal++;
        this.streak++;
        if (active.isBreaking) this.breakingPublished++;
        const baseCoins = active.isBreaking ? 50 : 25;
        const signalBonus = active.highlightedPhraseIndices.length > 0 ? active.isBreaking ? 20 : 10 : 0;
        const gained = baseCoins + signalBonus;
        this.addCoins(gained);
        this.sound.playSnap();
        this.hideHint();
        if (frame) {
          this.fillFrameWithArticle(frame, active, gained);
          const r = frame.getBoundingClientRect();
          const cx = r.left + r.width * 0.5;
          const cy = r.top + r.height * 0.5;
          const nx = cx / Math.max(window.innerWidth, 1);
          const ny = cy / Math.max(window.innerHeight, 1);
          this.bus.emit("snapBurst", nx, ny, STRUCTURES[targetStructure].accent);
          this.bus.emit("coinFly", active.isBreaking ? 6 : 3, nx, ny);
          this.spawnDomCoins(active.isBreaking ? 6 : 3, cx, cy);
        }
        this.activeIndex++;
        const allPlaced = Object.keys(this.placedMap).length >= STRUCTURE_ORDER.length;
        if (allPlaced) {
          this.triggerPublishSpread();
        } else {
          this.renderActiveCard();
          const next = this.getActiveSnippet();
          if (next?.isBreaking) {
            this.sound.playBreaking();
          }
        }
        this.updateHud();
        return true;
      } else {
        this.streak = 0;
        this.sound.playBounce();
        if (frame) {
          frame.classList.remove("wrong-flash");
          void frame.offsetWidth;
          frame.classList.add("wrong-flash");
          window.setTimeout(() => frame.classList.remove("wrong-flash"), 450);
        }
        const activeCard = this.traySlotEl.querySelector(".snippet-card");
        if (activeCard) {
          activeCard.classList.remove("bounce-back");
          void activeCard.offsetWidth;
          activeCard.classList.add("bounce-back");
          window.setTimeout(() => activeCard.classList.remove("bounce-back"), 480);
        }
        this.showHint(`\u{1F4A1} ${active.snippet.hint}`);
        return false;
      }
    }
    fillFrameWithArticle(frame, active, gainedCoins) {
      const id = active.snippet.structure;
      frame.classList.add("filled");
      const body = frame.querySelector(`[data-frame-body="${id}"]`);
      if (!body) return;
      const segments = tokenizePassage(active.snippet);
      const previewHtml = segments.map(
        (seg) => seg.phraseIndex >= 0 ? `<mark class="mini-mark">${seg.text}</mark>` : seg.text
      ).join("");
      body.innerHTML = `
      <div class="placed-article">
        <div class="placed-top">
          <span class="placed-title">${active.snippet.title}</span>
          <span class="placed-badge">${active.isBreaking ? "\u26A1 2\xD7 " : ""}+${gainedCoins}</span>
        </div>
        <p class="placed-copy">${previewHtml}</p>
      </div>
    `;
    }
    triggerPublishSpread() {
      this.screen = "publishing";
      this.publishingTimer = 1.65;
      this.saveData.totalPublished++;
      const hadBreaking = this.queue.some((q) => q.isBreaking);
      const spreadBonus = 40 + this.issue * 10;
      this.addCoins(spreadBonus);
      this.persistSave();
      this.renderActiveCard();
      this.sound.playStamp();
      window.setTimeout(() => this.sound.playCoins(), 160);
      this.bus.emit("stampSlam", hadBreaking);
      this.spawnDomStampSlam(hadBreaking);
    }
    spawnDomStampSlam(hadBreaking) {
      const spreadEl = this.root.querySelector(".magazine-spread");
      const rect = spreadEl?.getBoundingClientRect();
      const cx = rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.64;
      const cy = rect ? rect.top + rect.height * 0.52 : window.innerHeight * 0.54;
      const stamp = this.vfxLayerEl.querySelector("#published-stamp-img");
      if (stamp) {
        stamp.hidden = false;
        stamp.style.left = `${cx}px`;
        stamp.style.top = `${cy}px`;
        stamp.classList.remove("is-slamming");
        void stamp.offsetWidth;
        stamp.classList.add("is-slamming");
        window.setTimeout(() => {
          stamp.hidden = true;
          stamp.classList.remove("is-slamming");
        }, 1580);
      }
      window.setTimeout(() => {
        this.workspaceEl.classList.remove("desk-thump");
        void this.workspaceEl.offsetWidth;
        this.workspaceEl.classList.add("desk-thump");
        window.setTimeout(() => this.workspaceEl.classList.remove("desk-thump"), 300);
        this.spawnDomCoins(hadBreaking ? 10 : 7, cx, cy);
      }, 150);
    }
    spawnDomCoins(count, startX, startY) {
      const coinPill = this.root.querySelector("#coin-pill");
      const targetRect = coinPill?.getBoundingClientRect();
      const tx = targetRect ? targetRect.left + targetRect.width * 0.5 : window.innerWidth - 130;
      const ty = targetRect ? targetRect.top + targetRect.height * 0.5 : 28;
      for (let i = 0; i < count; i++) {
        const coin = document.createElement("img");
        coin.src = "assets/sprites/coin.png";
        coin.alt = "";
        coin.className = "flying-coin";
        const jitterX = (Math.random() - 0.5) * 64;
        const jitterY = (Math.random() - 0.5) * 44;
        const sx = startX + jitterX;
        const sy = startY + jitterY;
        coin.style.left = `${sx - 14}px`;
        coin.style.top = `${sy - 14}px`;
        this.vfxLayerEl.appendChild(coin);
        const dx = tx - sx;
        const dy = ty - sy;
        const delay = i * 50;
        if (typeof coin.animate === "function") {
          coin.animate(
            [
              { transform: "translate(0px, 0px) scale(0.5) rotate(0deg)", opacity: 0.9 },
              {
                transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 48}px) scale(1.1) rotate(180deg)`,
                opacity: 1,
                offset: 0.45
              },
              { transform: `translate(${dx}px, ${dy}px) scale(0.55) rotate(360deg)`, opacity: 0 }
            ],
            {
              duration: 620,
              delay,
              easing: "cubic-bezier(0.22, 0.8, 0.36, 1)",
              fill: "forwards"
            }
          );
        }
        window.setTimeout(() => coin.remove(), 700 + delay);
      }
    }
    showHint(message) {
      this.hintToastEl.textContent = message;
      this.hintToastEl.hidden = false;
      this.hintTimer = 4.6;
    }
    hideHint() {
      this.hintToastEl.hidden = true;
      this.hintTimer = 0;
    }
    addCoins(amount) {
      this.coins += amount;
      this.hudCoinsEl.textContent = String(this.coins);
      const pill = this.root.querySelector("#coin-pill");
      if (pill) {
        pill.classList.remove("coin-pop");
        void pill.offsetWidth;
        pill.classList.add("coin-pop");
      }
    }
    updateHud() {
      this.hudIssueEl.textContent = `ISSUE #${this.issue}`;
      this.spreadIssueLabelEl.textContent = `DOUBLE-PAGE SPREAD \u2022 ISSUE #${this.issue}`;
      this.hudCoinsEl.textContent = String(this.coins);
      const secs = Math.max(0, Math.ceil(this.timeLeft));
      const mm = Math.floor(secs / 60);
      const ss = secs % 60;
      this.hudTimerEl.textContent = `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
      const pct = Math.max(0, Math.min(100, this.timeLeft / this.roundDuration * 100));
      this.hudTimerFillEl.style.width = `${pct}%`;
      const box = this.root.querySelector("#deadline-box");
      if (box) {
        box.classList.toggle("is-warn", secs <= 20 && secs > 10);
        box.classList.toggle("is-urgent", secs <= 10);
      }
    }
    step(dt) {
      if (this.hintTimer > 0) {
        this.hintTimer -= dt;
        if (this.hintTimer <= 0) {
          this.hideHint();
        }
      }
      if (this.screen === "publishing") {
        this.publishingTimer -= dt;
        if (this.publishingTimer <= 0) {
          this.startIssue(this.issue + 1);
        }
        return;
      }
      if (this.screen !== "playing") return;
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      const whole = Math.ceil(this.timeLeft);
      if (whole < this.lastWholeSecond) {
        this.lastWholeSecond = whole;
        if (whole > 0 && whole <= 12) {
          this.sound.playTick(whole <= 6);
        } else if (whole > 12 && whole % 5 === 0) {
          this.sound.playTick(false);
        }
      }
      this.updateHud();
      if (this.timeLeft <= 0) {
        this.triggerGameOver();
      }
    }
    triggerGameOver() {
      this.cancelDrag();
      this.screen = "gameover";
      this.hideHint();
      this.persistSave();
      this.sound.playGameOver();
      const issuesPublished = Math.max(0, this.issue - 1);
      this.root.querySelector("#sum-coins").textContent = String(this.coins);
      this.root.querySelector("#sum-issues").textContent = String(issuesPublished);
      this.root.querySelector("#sum-articles").textContent = String(this.articlesPlacedTotal);
      this.root.querySelector("#sum-signals").textContent = String(this.signalWordsFound);
      this.root.querySelector("#sum-best").textContent = `BEST RECORD: ${this.saveData.bestCoins} COINS \u2022 ISSUE #${this.saveData.bestIssue}`;
      this.gameoverOverlay.hidden = false;
    }
    highlightCurrentSignals() {
      const active = this.getActiveSnippet();
      if (!active) return 0;
      const card = this.traySlotEl.querySelector(".snippet-card");
      if (!card) return 0;
      let count = 0;
      active.snippet.signalPhrases.forEach((_p, idx) => {
        const token = card.querySelector(`.word-token[data-phrase="${idx}"]`);
        if (token && !active.highlightedPhraseIndices.includes(idx)) {
          this.highlightSignalPhrase(active, idx, token, card);
          count++;
        }
      });
      return count;
    }
    getSnapshot() {
      const active = this.getActiveSnippet();
      return {
        screen: this.screen,
        score: this.coins,
        coins: this.coins,
        issue: this.issue,
        timeLeft: Math.round(this.timeLeft * 100) / 100,
        roundDuration: this.roundDuration,
        placedCount: Object.keys(this.placedMap).length,
        totalSlots: STRUCTURE_ORDER.length,
        articlesPlacedTotal: this.articlesPlacedTotal,
        signalWordsFound: this.signalWordsFound,
        breakingPublished: this.breakingPublished,
        streak: this.streak,
        bestCoins: Math.max(this.saveData.bestCoins, this.coins),
        bestIssue: Math.max(this.saveData.bestIssue, this.issue),
        muted: this.sound.isMuted(),
        activeSnippetId: active?.snippet.id ?? null,
        activeStructure: active?.snippet.structure ?? null,
        activeIsBreaking: active?.isBreaking ?? false,
        lives: 1,
        player: { x: 0, y: 0 }
      };
    }
    dispose() {
      this.unsubscribeAutoSave?.();
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const bus = new eventemitter3_default();
    const sound = new SoundDesk();
    void sound.preload();
    const deskScene = new DeskScene();
    deskScene.setBus(bus);
    const canvasHost = document.getElementById("phaser-root");
    if (!canvasHost) {
      throw new Error("Missing #phaser-root container");
    }
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: canvasHost,
      backgroundColor: "#3f5f63",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [deskScene]
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const uiRoot = document.getElementById("ui-root");
    if (!uiRoot) {
      throw new Error("Missing #ui-root container");
    }
    const controller = new WorkspaceController(uiRoot, bus, sound);
    window.game = {
      get state() {
        return controller.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(Math.abs(seconds) * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          controller.step(dt);
        }
      },
      pause() {
        deskScene.setPaused(true);
      },
      resume() {
        deskScene.setPaused(false);
      },
      start() {
        controller.startGame();
      },
      highlightCurrentSignals() {
        return controller.highlightCurrentSignals();
      },
      placeCurrentCard(structureId) {
        return controller.attemptPlace(structureId);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTVGUHZEUS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9EZXNrU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvcGFzc2FnZXMudHMiLCAiLi4vc3JjL3VpL1dvcmtzcGFjZUNvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBTb3VuZERlc2sgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IERlc2tTY2VuZSwgdHlwZSBEZXNrRXZlbnRzIH0gZnJvbSAnLi9zY2VuZXMvRGVza1NjZW5lJztcbmltcG9ydCB7IFdvcmtzcGFjZUNvbnRyb2xsZXIgfSBmcm9tICcuL3VpL1dvcmtzcGFjZUNvbnRyb2xsZXInO1xuaW1wb3J0IHR5cGUgeyBTdHJ1Y3R1cmVJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgcmVhZGluZXNzIHJlamVjdHNcbiAgICB9XG4gIH1cblxuICBjb25zdCBidXMgPSBuZXcgRXZlbnRFbWl0dGVyPERlc2tFdmVudHM+KCk7XG4gIGNvbnN0IHNvdW5kID0gbmV3IFNvdW5kRGVzaygpO1xuICB2b2lkIHNvdW5kLnByZWxvYWQoKTtcblxuICBjb25zdCBkZXNrU2NlbmUgPSBuZXcgRGVza1NjZW5lKCk7XG4gIGRlc2tTY2VuZS5zZXRCdXMoYnVzKTtcblxuICBjb25zdCBjYW52YXNIb3N0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoYXNlci1yb290Jyk7XG4gIGlmICghY2FudmFzSG9zdCkge1xuICAgIHRocm93IG5ldyBFcnJvcignTWlzc2luZyAjcGhhc2VyLXJvb3QgY29udGFpbmVyJyk7XG4gIH1cblxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6IGNhbnZhc0hvc3QsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzNmNWY2MycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtkZXNrU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgcGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgY29uc3QgdWlSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKTtcbiAgaWYgKCF1aVJvb3QpIHtcbiAgICB0aHJvdyBuZXcgRXJyb3IoJ01pc3NpbmcgI3VpLXJvb3QgY29udGFpbmVyJyk7XG4gIH1cblxuICBjb25zdCBjb250cm9sbGVyID0gbmV3IFdvcmtzcGFjZUNvbnRyb2xsZXIodWlSb290LCBidXMsIHNvdW5kKTtcblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gY29udHJvbGxlci5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoTWF0aC5hYnMoc2Vjb25kcykgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgY29udHJvbGxlci5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZGVza1NjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGRlc2tTY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnQoKSB7XG4gICAgICBjb250cm9sbGVyLnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgaGlnaGxpZ2h0Q3VycmVudFNpZ25hbHMoKSB7XG4gICAgICByZXR1cm4gY29udHJvbGxlci5oaWdobGlnaHRDdXJyZW50U2lnbmFscygpO1xuICAgIH0sXG4gICAgcGxhY2VDdXJyZW50Q2FyZChzdHJ1Y3R1cmVJZDogU3RydWN0dXJlSWQpIHtcbiAgICAgIHJldHVybiBjb250cm9sbGVyLmF0dGVtcHRQbGFjZShzdHJ1Y3R1cmVJZCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fbmV3c3Jvb20ubXAzJyxcbiAgaGlnaGxpZ2h0OiAnYXNzZXRzL2F1ZGlvL3NmeF9oaWdobGlnaHQud2F2JyxcbiAgcGlja3VwOiAnYXNzZXRzL2F1ZGlvL3NmeF9waWNrdXAud2F2JyxcbiAgc25hcDogJ2Fzc2V0cy9hdWRpby9zZnhfc25hcC53YXYnLFxuICBib3VuY2U6ICdhc3NldHMvYXVkaW8vc2Z4X2JvdW5jZS53YXYnLFxuICBzdGFtcDogJ2Fzc2V0cy9hdWRpby9zZnhfc3RhbXAud2F2JyxcbiAgY29pbnM6ICdhc3NldHMvYXVkaW8vc2Z4X2NvaW5zLndhdicsXG4gIHRpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3RpY2sud2F2JyxcbiAgYnJlYWtpbmc6ICdhc3NldHMvYXVkaW8vc2Z4X2JyZWFraW5nLndhdicsXG4gIGdhbWVvdmVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9nYW1lb3Zlci53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIFNvdW5kRGVzayB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zMixcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc2lnbmFsX3dvcmRfcHJlc3NfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZChUUkFDS1MpO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNTAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHBsYXlIaWdobGlnaHQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdoaWdobGlnaHQnLCB7IHZvbHVtZTogMC43NSwgaml0dGVyOiAwLjA4IH0pO1xuICB9XG5cbiAgcGxheVBpY2t1cCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BpY2t1cCcsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDYgfSk7XG4gIH1cblxuICBwbGF5U25hcCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NuYXAnLCB7IHZvbHVtZTogMC44IH0pO1xuICB9XG5cbiAgcGxheUJvdW5jZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2JvdW5jZScsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICB9XG5cbiAgcGxheVN0YW1wKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc3RhbXAnLCB7IHZvbHVtZTogMC45MiB9KTtcbiAgfVxuXG4gIHBsYXlDb2lucygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NvaW5zJywgeyB2b2x1bWU6IDAuODIsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHBsYXlUaWNrKHVyZ2VudCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd0aWNrJywge1xuICAgICAgdm9sdW1lOiB1cmdlbnQgPyAwLjU1IDogMC4yOCxcbiAgICAgIHJhdGU6IHVyZ2VudCA/IDEuMjUgOiAxLjAsXG4gICAgICBtaW5HYXBNczogMjIwLFxuICAgIH0pO1xuICB9XG5cbiAgcGxheUJyZWFraW5nKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnYnJlYWtpbmcnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgfVxuXG4gIHBsYXlHYW1lT3ZlcigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2dhbWVvdmVyJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgRGVza0V2ZW50cyB7XG4gIGhpZ2hsaWdodFBvcDogW107XG4gIHNuYXBCdXJzdDogW25vcm1YOiBudW1iZXIsIG5vcm1ZOiBudW1iZXIsIGNvbG9ySGV4OiBzdHJpbmddO1xuICBjb2luRmx5OiBbY291bnQ6IG51bWJlciwgZnJvbU5vcm1YOiBudW1iZXIsIGZyb21Ob3JtWTogbnVtYmVyXTtcbiAgc3RhbXBTbGFtOiBbaXNCcmVha2luZ0JvbnVzOiBib29sZWFuXTtcbiAgZGVza1N0ZXA6IFtkdFNlY29uZHM6IG51bWJlcl07XG59XG5cbmV4cG9ydCBjbGFzcyBEZXNrU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJ1cyE6IEV2ZW50RW1pdHRlcjxEZXNrRXZlbnRzPjtcbiAgcHJpdmF0ZSBkZXNrQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgaGlnaGxpZ2h0ZXJQcm9wITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YW1wU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBhcnRpY2xlVGV4S2V5ID0gJ2VkaXRvcmlhbF9zcGFyayc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86IChzaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnRGVza1NjZW5lJyB9KTtcbiAgfVxuXG4gIHNldEJ1cyhidXM6IEV2ZW50RW1pdHRlcjxEZXNrRXZlbnRzPik6IHZvaWQge1xuICAgIHRoaXMuYnVzID0gYnVzO1xuICB9XG5cbiAgc2V0UGF1c2VkKHBhdXNlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcGF1c2VkO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Rlc2tfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL2Rlc2tfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGFtcF9wdWJsaXNoZWQnLCAnYXNzZXRzL3Nwcml0ZXMvc3RhbXBfcHVibGlzaGVkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29pbicsICdhc3NldHMvc3ByaXRlcy9jb2luLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaGlnaGxpZ2h0ZXJfcGVuJywgJ2Fzc2V0cy9zcHJpdGVzL2hpZ2hsaWdodGVyX3Blbi5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cyh0aGlzLnBhcnRpY2xlVGV4S2V5KSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMubWFrZS5ncmFwaGljcyh7IHg6IDAsIHk6IDAgfSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUoOCwgOCwgNyk7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSh0aGlzLnBhcnRpY2xlVGV4S2V5LCAxNiwgMTYpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgdGhpcy5kZXNrQmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZGVza19iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBEZWNvcmF0aXZlIG5lb24teWVsbG93IGhpZ2hsaWdodGVyIHJlc3RpbmcgbmVhciB0aGUgYm90dG9tLWxlZnQgY3V0dGluZyBtYXQgY29ybmVyXG4gICAgdGhpcy5oaWdobGlnaHRlclByb3AgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdoaWdobGlnaHRlcl9wZW4nKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg1KVxuICAgICAgLnNldEFuZ2xlKC0xNClcbiAgICAgIC5zZXRBbHBoYSgwLjk1KTtcblxuICAgIC8vIENodW5reSBlbWVyYWxkIFBVQkxJU0hFRCEgc3RhbXAgKGhpZGRlbiB1bnRpbCBzcHJlYWQgY29tcGxldGVzKVxuICAgIHRoaXMuc3RhbXBTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdzdGFtcF9wdWJsaXNoZWQnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMDApXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSlcbiAgICAgIC5zZXRBbHBoYSgwKTtcblxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcblxuICAgIGNvbnN0IG9uSGlnaGxpZ2h0ID0gKCkgPT4gdGhpcy53aWdnbGVIaWdobGlnaHRlcigpO1xuICAgIGNvbnN0IG9uU25hcCA9IChueDogbnVtYmVyLCBueTogbnVtYmVyLCBjb2xvckhleDogc3RyaW5nKSA9PlxuICAgICAgdGhpcy5zcGF3blNuYXBCdXJzdChueCwgbnksIGNvbG9ySGV4KTtcbiAgICBjb25zdCBvbkNvaW5zID0gKGNvdW50OiBudW1iZXIsIG54OiBudW1iZXIsIG55OiBudW1iZXIpID0+XG4gICAgICB0aGlzLnNwYXduQ29pbkFyYyhjb3VudCwgbngsIG55KTtcbiAgICBjb25zdCBvblN0YW1wID0gKGlzQnJlYWtpbmc6IGJvb2xlYW4pID0+IHRoaXMucGxheVN0YW1wU2xhbShpc0JyZWFraW5nKTtcblxuICAgIGlmICh0aGlzLmJ1cykge1xuICAgICAgdGhpcy5idXMub24oJ2hpZ2hsaWdodFBvcCcsIG9uSGlnaGxpZ2h0KTtcbiAgICAgIHRoaXMuYnVzLm9uKCdzbmFwQnVyc3QnLCBvblNuYXApO1xuICAgICAgdGhpcy5idXMub24oJ2NvaW5GbHknLCBvbkNvaW5zKTtcbiAgICAgIHRoaXMuYnVzLm9uKCdzdGFtcFNsYW0nLCBvblN0YW1wKTtcbiAgICB9XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICAgIHRoaXMub25SZXNpemVCb3VuZCA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmJ1cykge1xuICAgICAgICB0aGlzLmJ1cy5vZmYoJ2hpZ2hsaWdodFBvcCcsIG9uSGlnaGxpZ2h0KTtcbiAgICAgICAgdGhpcy5idXMub2ZmKCdzbmFwQnVyc3QnLCBvblNuYXApO1xuICAgICAgICB0aGlzLmJ1cy5vZmYoJ2NvaW5GbHknLCBvbkNvaW5zKTtcbiAgICAgICAgdGhpcy5idXMub2ZmKCdzdGFtcFNsYW0nLCBvblN0YW1wKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkIHx8ICF0aGlzLmJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMuYnVzLmVtaXQoJ2Rlc2tTdGVwJywgZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCh3aWR0aCwgMSk7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KGhlaWdodCwgMSk7XG5cbiAgICBpZiAodGhpcy5kZXNrQmcpIHtcbiAgICAgIHRoaXMuZGVza0JnLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpO1xuICAgICAgY29uc3Qgc2NhbGVYID0gdyAvIHRoaXMuZGVza0JnLndpZHRoO1xuICAgICAgY29uc3Qgc2NhbGVZID0gaCAvIHRoaXMuZGVza0JnLmhlaWdodDtcbiAgICAgIGNvbnN0IGNvdmVyID0gTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpO1xuICAgICAgdGhpcy5kZXNrQmcuc2V0U2NhbGUoY292ZXIpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmhpZ2hsaWdodGVyUHJvcCkge1xuICAgICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDc2MDtcbiAgICAgIGNvbnN0IHByb3BTY2FsZSA9IGNvbXBhY3QgPyAwLjI0IDogMC4zNDtcbiAgICAgIHRoaXMuaGlnaGxpZ2h0ZXJQcm9wLnNldFNjYWxlKHByb3BTY2FsZSk7XG4gICAgICB0aGlzLmhpZ2hsaWdodGVyUHJvcC5zZXRQb3NpdGlvbihcbiAgICAgICAgY29tcGFjdCA/IHcgKiAwLjA1NSA6IHcgKiAwLjA0NSxcbiAgICAgICAgY29tcGFjdCA/IGggKiAwLjkxIDogaCAqIDAuOTJcbiAgICAgICk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhbXBTcHJpdGUgJiYgdGhpcy5zdGFtcFNwcml0ZS52aXNpYmxlKSB7XG4gICAgICB0aGlzLnN0YW1wU3ByaXRlLnNldFBvc2l0aW9uKHcgKiAwLjY1LCBoICogMC41Mik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB3aWdnbGVIaWdobGlnaHRlcigpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaGlnaGxpZ2h0ZXJQcm9wKSByZXR1cm47XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuaGlnaGxpZ2h0ZXJQcm9wKTtcbiAgICBjb25zdCBiYXNlWSA9IHRoaXMuc2NhbGUuaGVpZ2h0IDwgNDgwID8gdGhpcy5zY2FsZS5oZWlnaHQgKiAwLjkxIDogdGhpcy5zY2FsZS5oZWlnaHQgKiAwLjkyO1xuICAgIHRoaXMuaGlnaGxpZ2h0ZXJQcm9wLnkgPSBiYXNlWTtcbiAgICB0aGlzLmhpZ2hsaWdodGVyUHJvcC5zZXRBbmdsZSgtMTQpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmhpZ2hsaWdodGVyUHJvcCxcbiAgICAgIHk6IGJhc2VZIC0gMTIsXG4gICAgICBhbmdsZTogLTQsXG4gICAgICBkdXJhdGlvbjogMTEwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNuYXBCdXJzdChub3JtWDogbnVtYmVyLCBub3JtWTogbnVtYmVyLCBjb2xvckhleDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgeCA9IG5vcm1YICogdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCB5ID0gbm9ybVkgKiB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCB0aW50ID0gUGhhc2VyLkRpc3BsYXkuQ29sb3IuSGV4U3RyaW5nVG9Db2xvcihjb2xvckhleCkuY29sb3I7XG5cbiAgICBjb25zdCBlbWl0dGVyID0gdGhpcy5hZGQucGFydGljbGVzKHgsIHksIHRoaXMucGFydGljbGVUZXhLZXksIHtcbiAgICAgIHNwZWVkOiB7IG1pbjogNzAsIG1heDogMjEwIH0sXG4gICAgICBhbmdsZTogeyBtaW46IDAsIG1heDogMzYwIH0sXG4gICAgICBzY2FsZTogeyBzdGFydDogMC45LCBlbmQ6IDAgfSxcbiAgICAgIGFscGhhOiB7IHN0YXJ0OiAxLCBlbmQ6IDAgfSxcbiAgICAgIGxpZmVzcGFuOiA0NjAsXG4gICAgICBxdWFudGl0eTogMTQsXG4gICAgICB0aW50OiBbdGludCwgMHhmZmYwNGQsIDB4ZmZmZmZmXSxcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICB9KTtcbiAgICBlbWl0dGVyLnNldERlcHRoKDkwKTtcbiAgICBlbWl0dGVyLmV4cGxvZGUoMTQpO1xuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg2MDAsICgpID0+IGVtaXR0ZXIuZGVzdHJveSgpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Db2luQXJjKGNvdW50OiBudW1iZXIsIGZyb21Ob3JtWDogbnVtYmVyLCBmcm9tTm9ybVk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0WCA9IGZyb21Ob3JtWCAqIHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3Qgc3RhcnRZID0gZnJvbU5vcm1ZICogdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgdGFyZ2V0WCA9IHRoaXMuc2NhbGUud2lkdGggLSAodGhpcy5zY2FsZS53aWR0aCA8IDc2MCA/IDExNSA6IDE1NSk7XG4gICAgY29uc3QgdGFyZ2V0WSA9IHRoaXMuc2NhbGUuaGVpZ2h0IDwgNDgwID8gMjIgOiAyODtcbiAgICBjb25zdCBjb2luU2NhbGUgPSB0aGlzLnNjYWxlLmhlaWdodCA8IDQ4MCA/IDAuMTQgOiAwLjE4O1xuXG4gICAgY29uc3QgbiA9IE1hdGgubWluKE1hdGgubWF4KGNvdW50LCAyKSwgMTApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgICBjb25zdCBjb2luID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKFxuICAgICAgICAgIHN0YXJ0WCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTI4LCAyOCksXG4gICAgICAgICAgc3RhcnRZICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMTgsIDE4KSxcbiAgICAgICAgICAnY29pbidcbiAgICAgICAgKVxuICAgICAgICAuc2V0U2NhbGUoY29pblNjYWxlICogMC40KVxuICAgICAgICAuc2V0RGVwdGgoMTEwKTtcblxuICAgICAgY29uc3QgZGVsYXkgPSBpICogNTU7XG4gICAgICBjb25zdCBtaWRYID0gKGNvaW4ueCArIHRhcmdldFgpICogMC41ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtNDUsIDQ1KTtcbiAgICAgIGNvbnN0IG1pZFkgPSBNYXRoLm1pbihjb2luLnksIHRhcmdldFkpIC0gUGhhc2VyLk1hdGguQmV0d2VlbigzNSwgODApO1xuXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBjb2luLFxuICAgICAgICBzY2FsZTogY29pblNjYWxlLFxuICAgICAgICBkdXJhdGlvbjogMTYwLFxuICAgICAgICBkZWxheSxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcblxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogY29pbixcbiAgICAgICAgeDogeyB2YWx1ZTogdGFyZ2V0WCwgZHVyYXRpb246IDU0MCwgZWFzZTogJ1F1YWQuZWFzZUluT3V0JyB9LFxuICAgICAgICB5OiB7IHZhbHVlOiBtaWRZLCBkdXJhdGlvbjogMjQwLCBlYXNlOiAnUXVhZC5lYXNlT3V0JywgeW95bzogZmFsc2UgfSxcbiAgICAgICAgYW5nbGU6IDM2MCxcbiAgICAgICAgZGVsYXk6IGRlbGF5ICsgNjAsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgdGFyZ2V0czogY29pbixcbiAgICAgICAgICAgIHk6IHRhcmdldFksXG4gICAgICAgICAgICBzY2FsZTogY29pblNjYWxlICogMC41LFxuICAgICAgICAgICAgYWxwaGE6IDAuMSxcbiAgICAgICAgICAgIGR1cmF0aW9uOiAyODAsXG4gICAgICAgICAgICBlYXNlOiAnUXVhZC5lYXNlSW4nLFxuICAgICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gY29pbi5kZXN0cm95KCksXG4gICAgICAgICAgfSk7XG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBsYXlTdGFtcFNsYW0oaXNCcmVha2luZ0JvbnVzOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0aGlzLnNjYWxlLndpZHRoICogMC42NDtcbiAgICBjb25zdCBjeSA9IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC41NDtcbiAgICBjb25zdCB0YXJnZXRTY2FsZSA9IE1hdGgubWluKHRoaXMuc2NhbGUud2lkdGggLyAxMjgwLCB0aGlzLnNjYWxlLmhlaWdodCAvIDcyMCkgKiAwLjg4O1xuICAgIGNvbnN0IGNsYW1wZWRTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRhcmdldFNjYWxlLCAwLjQ2LCAwLjk1KTtcblxuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLnN0YW1wU3ByaXRlKTtcbiAgICB0aGlzLnN0YW1wU3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGN5KVxuICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgIC5zZXRBbHBoYSgwLjIpXG4gICAgICAuc2V0QW5nbGUoLTExKVxuICAgICAgLnNldFNjYWxlKGNsYW1wZWRTY2FsZSAqIDIuMzUpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuc3RhbXBTcHJpdGUsXG4gICAgICBzY2FsZTogY2xhbXBlZFNjYWxlICogMC45MixcbiAgICAgIGFscGhhOiAxLFxuICAgICAgZHVyYXRpb246IDE0MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW4nLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMTAsIDAuMDA5KTtcblxuICAgICAgICAvLyBJbmsgJiBjb25mZXR0aSBidXJzdCBvbiBpbXBhY3RcbiAgICAgICAgY29uc3QgYnVyc3QgPSB0aGlzLmFkZC5wYXJ0aWNsZXMoY3gsIGN5LCB0aGlzLnBhcnRpY2xlVGV4S2V5LCB7XG4gICAgICAgICAgc3BlZWQ6IHsgbWluOiAxMTAsIG1heDogMzIwIH0sXG4gICAgICAgICAgYW5nbGU6IHsgbWluOiAwLCBtYXg6IDM2MCB9LFxuICAgICAgICAgIHNjYWxlOiB7IHN0YXJ0OiAxLjEsIGVuZDogMCB9LFxuICAgICAgICAgIGFscGhhOiB7IHN0YXJ0OiAxLCBlbmQ6IDAgfSxcbiAgICAgICAgICBsaWZlc3BhbjogNjgwLFxuICAgICAgICAgIHRpbnQ6IGlzQnJlYWtpbmdCb251c1xuICAgICAgICAgICAgPyBbMHgxNTgwM2QsIDB4ZjU5ZTBiLCAweGVmNDQ0NCwgMHhmZmYwNGRdXG4gICAgICAgICAgICA6IFsweDE1ODAzZCwgMHgyMmM1NWUsIDB4ZmFjYzE1LCAweGZmZmZmZl0sXG4gICAgICAgICAgZW1pdHRpbmc6IGZhbHNlLFxuICAgICAgICB9KTtcbiAgICAgICAgYnVyc3Quc2V0RGVwdGgoOTUpO1xuICAgICAgICBidXJzdC5leHBsb2RlKDI2KTtcbiAgICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDgwMCwgKCkgPT4gYnVyc3QuZGVzdHJveSgpKTtcblxuICAgICAgICAvLyBTZXR0bGUgYm91bmNlXG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogdGhpcy5zdGFtcFNwcml0ZSxcbiAgICAgICAgICBzY2FsZTogY2xhbXBlZFNjYWxlLFxuICAgICAgICAgIGR1cmF0aW9uOiAxNDAsXG4gICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgICAgdGFyZ2V0czogdGhpcy5zdGFtcFNwcml0ZSxcbiAgICAgICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgICAgIGR1cmF0aW9uOiAzODAsXG4gICAgICAgICAgICAgIGRlbGF5OiA4MjAsXG4gICAgICAgICAgICAgIGVhc2U6ICdRdWFkLmVhc2VJbicsXG4gICAgICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICAgICAgICB0aGlzLnN0YW1wU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfSxcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgLy8gU2hvd2VyIG9mIGppbmdsaW5nIGdvbGRlbiBjb2lucyBpbnRvIHRoZSBIVURcbiAgICB0aGlzLnNwYXduQ29pbkFyYyhpc0JyZWFraW5nQm9udXMgPyA5IDogNiwgMC42NCwgMC41NCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFBhc3NhZ2VTbmlwcGV0LCBTdHJ1Y3R1cmVJZCwgU3RydWN0dXJlTWV0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNUUlVDVFVSRVM6IFJlY29yZDxTdHJ1Y3R1cmVJZCwgU3RydWN0dXJlTWV0YT4gPSB7XG4gIGNocm9ub2xvZ2ljYWw6IHtcbiAgICBpZDogJ2Nocm9ub2xvZ2ljYWwnLFxuICAgIGxhYmVsOiAnQ2hyb25vbG9naWNhbCcsXG4gICAgc2hvcnRMYWJlbDogJ1RpbWVsaW5lJyxcbiAgICBjdWU6ICdPcmRlciAmIFN0ZXBzJyxcbiAgICBhY2NlbnQ6ICcjMGU3NDkwJyxcbiAgICBhY2NlbnRMaWdodDogJyNlMGYyZmUnLFxuICAgIHBhZ2VTaWRlOiAnbGVmdCcsXG4gIH0sXG4gIGNhdXNlX2VmZmVjdDoge1xuICAgIGlkOiAnY2F1c2VfZWZmZWN0JyxcbiAgICBsYWJlbDogJ0NhdXNlICYgRWZmZWN0JyxcbiAgICBzaG9ydExhYmVsOiAnQ2F1c2UgXHUyMTkyIEVmZmVjdCcsXG4gICAgY3VlOiAnV2h5IFx1MjE5MiBSZXN1bHQnLFxuICAgIGFjY2VudDogJyNjMjQxMGMnLFxuICAgIGFjY2VudExpZ2h0OiAnI2ZmZWRkNScsXG4gICAgcGFnZVNpZGU6ICdsZWZ0JyxcbiAgfSxcbiAgY29tcGFyZV9jb250cmFzdDoge1xuICAgIGlkOiAnY29tcGFyZV9jb250cmFzdCcsXG4gICAgbGFiZWw6ICdDb21wYXJlICYgQ29udHJhc3QnLFxuICAgIHNob3J0TGFiZWw6ICdWZW5uIERpYWdyYW0nLFxuICAgIGN1ZTogJ0FsaWtlICYgRGlmZmVyZW50JyxcbiAgICBhY2NlbnQ6ICcjNmQyOGQ5JyxcbiAgICBhY2NlbnRMaWdodDogJyNlZGU5ZmUnLFxuICAgIHBhZ2VTaWRlOiAncmlnaHQnLFxuICB9LFxuICBwcm9ibGVtX3NvbHV0aW9uOiB7XG4gICAgaWQ6ICdwcm9ibGVtX3NvbHV0aW9uJyxcbiAgICBsYWJlbDogJ1Byb2JsZW0gJiBTb2x1dGlvbicsXG4gICAgc2hvcnRMYWJlbDogJ1Byb2JsZW0gXHUyMTkyIEZpeCcsXG4gICAgY3VlOiAnQ2hhbGxlbmdlIFx1MjE5MiBGaXgnLFxuICAgIGFjY2VudDogJyMxNTgwM2QnLFxuICAgIGFjY2VudExpZ2h0OiAnI2RjZmNlNycsXG4gICAgcGFnZVNpZGU6ICdyaWdodCcsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgU1RSVUNUVVJFX09SREVSOiBTdHJ1Y3R1cmVJZFtdID0gW1xuICAnY2hyb25vbG9naWNhbCcsXG4gICdjYXVzZV9lZmZlY3QnLFxuICAnY29tcGFyZV9jb250cmFzdCcsXG4gICdwcm9ibGVtX3NvbHV0aW9uJyxcbl07XG5cbmV4cG9ydCBjb25zdCBQQVNTQUdFUzogUGFzc2FnZVNuaXBwZXRbXSA9IFtcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09IENIUk9OT0xPR0lDQUwgPT09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ2Nocl9idXR0ZXJmbHknLFxuICAgIHRpdGxlOiAnRnJvbSBFZ2cgdG8gV2luZycsXG4gICAgY2F0ZWdvcnk6ICdMSUZFIFNDSUVOQ0UnLFxuICAgIHN0cnVjdHVyZTogJ2Nocm9ub2xvZ2ljYWwnLFxuICAgIHRleHQ6ICdGaXJzdCwgYSBtb25hcmNoIGJ1dHRlcmZseSBsYXlzIHRpbnkgZWdncyBvbiBhIG1pbGt3ZWVkIGxlYWYuIE5leHQsIGh1bmdyeSBjYXRlcnBpbGxhcnMgaGF0Y2ggYW5kIG11bmNoIGxlYXZlcyBmb3IgdHdvIHdlZWtzLiBGaW5hbGx5LCBlYWNoIGNhdGVycGlsbGFyIGZvcm1zIGEgY2hyeXNhbGlzIGFuZCBlbWVyZ2VzIGFzIGFuIGFkdWx0IGJ1dHRlcmZseS4nLFxuICAgIHNpZ25hbFBocmFzZXM6IFsnRmlyc3QnLCAnTmV4dCcsICdGaW5hbGx5J10sXG4gICAgaGludDogJ0xvb2sgYXQgXCJGaXJzdFwiLCBcIk5leHRcIiwgYW5kIFwiRmluYWxseVwiIFx1MjAxNCB0aGV5IHRlbGwgZXZlbnRzIGluIHRpbWUgb3JkZXIgKENocm9ub2xvZ2ljYWwpIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nocl93YXRlcl9jeWNsZScsXG4gICAgdGl0bGU6ICdKb3VybmV5IG9mIGEgUmFpbmRyb3AnLFxuICAgIGNhdGVnb3J5OiAnRUFSVEggU0NJRU5DRScsXG4gICAgc3RydWN0dXJlOiAnY2hyb25vbG9naWNhbCcsXG4gICAgdGV4dDogJ0ZpcnN0LCBzdW5saWdodCB3YXJtcyBvY2VhbiB3YXRlciB1bnRpbCBpdCB0dXJucyBpbnRvIGludmlzaWJsZSB2YXBvci4gVGhlbiwgdGhlIHZhcG9yIHJpc2VzIGFuZCBjb29scyBpbnRvIGZsdWZmeSBjbG91ZHMuIEFmdGVyIHRoYXQsIGhlYXZ5IGRyb3BsZXRzIGZhbGwgYmFjayB0byBFYXJ0aCBhcyByYWluIG9yIHNub3cuJyxcbiAgICBzaWduYWxQaHJhc2VzOiBbJ0ZpcnN0JywgJ1RoZW4nLCAnQWZ0ZXIgdGhhdCddLFxuICAgIGhpbnQ6ICdXb3JkcyBsaWtlIFwiRmlyc3RcIiwgXCJUaGVuXCIsIGFuZCBcIkFmdGVyIHRoYXRcIiBzaG93IHN0ZXBzIGluIGEgc2VxdWVuY2UgKENocm9ub2xvZ2ljYWwpIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nocl9yb2NrZXQnLFxuICAgIHRpdGxlOiAnQ291bnRkb3duIHRvIE9yYml0JyxcbiAgICBjYXRlZ29yeTogJ1NQQUNFJyxcbiAgICBzdHJ1Y3R1cmU6ICdjaHJvbm9sb2dpY2FsJyxcbiAgICB0ZXh0OiAnQmVmb3JlIGxpZnRvZmYsIGVuZ2luZWVycyBjaGVjayBldmVyeSBmdWVsIHRhbmsgb24gdGhlIGxhdW5jaHBhZC4gTmV4dCwgdGhlIG1haW4gZW5naW5lcyBpZ25pdGUgYW5kIGxpZnQgdGhlIHJvY2tldCBhYm92ZSB0aGUgY2xvdWRzLiBGaW5hbGx5LCB0aGUgY2Fwc3VsZSBzZXBhcmF0ZXMgYW5kIGVudGVycyBFYXJ0aCBvcmJpdC4nLFxuICAgIHNpZ25hbFBocmFzZXM6IFsnQmVmb3JlJywgJ05leHQnLCAnRmluYWxseSddLFxuICAgIGhpbnQ6ICdOb3RpY2UgXCJCZWZvcmVcIiwgXCJOZXh0XCIsIGFuZCBcIkZpbmFsbHlcIiBcdTIwMTQgdGhvc2Ugc2lnbmFsIGEgdGltZWxpbmUgb2Ygc3RlcHMgKENocm9ub2xvZ2ljYWwpIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nocl9mb3NzaWwnLFxuICAgIHRpdGxlOiAnSG93IEZvc3NpbHMgRm9ybScsXG4gICAgY2F0ZWdvcnk6ICdFQVJUSCBTQ0lFTkNFJyxcbiAgICBzdHJ1Y3R1cmU6ICdjaHJvbm9sb2dpY2FsJyxcbiAgICB0ZXh0OiAnRmlyc3QsIGEgZGlub3NhdXIgYm9uZSBpcyBidXJpZWQgcXVpY2tseSB1bmRlciBsYXllcnMgb2YgbXVkLiBPdmVyIG1pbGxpb25zIG9mIHllYXJzLCBtaW5lcmFscyBzbG93bHkgcmVwbGFjZSB0aGUgYm9uZSB0aXNzdWUuIEV2ZW50dWFsbHksIGVyb3Npb24gdW5jb3ZlcnMgdGhlIHN0b25lIGZvc3NpbCBmb3Igc2NpZW50aXN0cyB0byBmaW5kLicsXG4gICAgc2lnbmFsUGhyYXNlczogWydGaXJzdCcsICdPdmVyIG1pbGxpb25zIG9mIHllYXJzJywgJ0V2ZW50dWFsbHknXSxcbiAgICBoaW50OiAnVGltZSBjbHVlcyBsaWtlIFwiRmlyc3RcIiBhbmQgXCJFdmVudHVhbGx5XCIgYmVsb25nIG9uIHRoZSBUaW1lbGluZSAoQ2hyb25vbG9naWNhbCkhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2hyX2JyZWFkJyxcbiAgICB0aXRsZTogJ01pY3JvYmVzIGluIHRoZSBLaXRjaGVuJyxcbiAgICBjYXRlZ29yeTogJ0NIRU1JU1RSWScsXG4gICAgc3RydWN0dXJlOiAnY2hyb25vbG9naWNhbCcsXG4gICAgdGV4dDogJ0ZpcnN0LCBiYWtlcnMgbWl4IHdhcm0gd2F0ZXIsIGZsb3VyLCBhbmQgdGlueSB5ZWFzdCBjZWxscyBpbnRvIGRvdWdoLiBOZXh0LCB0aGUgeWVhc3QgbWFrZXMgZ2FzIGJ1YmJsZXMgdGhhdCBwdWZmIHVwIHRoZSBsb2FmLiBBZnRlciBiYWtpbmcgaW4gYSBob3Qgb3ZlbiwgdGhlIGJyZWFkIHR1cm5zIGdvbGRlbiBhbmQgYWlyeS4nLFxuICAgIHNpZ25hbFBocmFzZXM6IFsnRmlyc3QnLCAnTmV4dCcsICdBZnRlciddLFxuICAgIGhpbnQ6ICdcIkZpcnN0XCIsIFwiTmV4dFwiLCBhbmQgXCJBZnRlclwiIHdhbGsgdGhyb3VnaCBzdGVwcyBpbiBvcmRlciBcdTIwMTQgdHJ5IENocm9ub2xvZ2ljYWwhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2hyX3NlZWQnLFxuICAgIHRpdGxlOiAnU3Byb3V0IHRvIFN1bmZsb3dlcicsXG4gICAgY2F0ZWdvcnk6ICdCT1RBTlknLFxuICAgIHN0cnVjdHVyZTogJ2Nocm9ub2xvZ2ljYWwnLFxuICAgIHRleHQ6ICdJbiBlYXJseSBzcHJpbmcsIGEgc3VuZmxvd2VyIHNlZWQgYWJzb3JicyByYWlud2F0ZXIgdW5kZXJncm91bmQuIFNvb24gYWZ0ZXIsIGEgZ3JlZW4gc3RlbSBwdXNoZXMgdGhyb3VnaCB0aGUgc29pbCB0b3dhcmQgdGhlIHN1bi4gQnkgbGF0ZSBzdW1tZXIsIGEgZ2lhbnQgeWVsbG93IGJsb29tIG9wZW5zIHdpZGUuJyxcbiAgICBzaWduYWxQaHJhc2VzOiBbJ0luIGVhcmx5IHNwcmluZycsICdTb29uIGFmdGVyJywgJ0J5IGxhdGUgc3VtbWVyJ10sXG4gICAgaGludDogJ1RpbWUgbWFya2VycyBsaWtlIFwiSW4gZWFybHkgc3ByaW5nXCIgYW5kIFwiU29vbiBhZnRlclwiIHNob3cgYSBzZXF1ZW5jZSAoQ2hyb25vbG9naWNhbCkhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2hyX2VjbGlwc2UnLFxuICAgIHRpdGxlOiAnRGF5IFR1cm5zIHRvIER1c2snLFxuICAgIGNhdGVnb3J5OiAnU1BBQ0UnLFxuICAgIHN0cnVjdHVyZTogJ2Nocm9ub2xvZ2ljYWwnLFxuICAgIHRleHQ6ICdGaXJzdCwgdGhlIE1vb24gYmVnaW5zIHNsaWRpbmcgaW4gZnJvbnQgb2YgdGhlIGJyaWdodCBTdW4uIFRoZW4sIHRoZSBza3kgZGltcyBhbmQgc3RhcnMgcGVlayBvdXQgaW4gdGhlIG1pZGRsZSBvZiB0aGUgZGF5LiBNaW51dGVzIGxhdGVyLCB0aGUgTW9vbiBtb3ZlcyBvbiBhbmQgZnVsbCBzdW5saWdodCByZXR1cm5zLicsXG4gICAgc2lnbmFsUGhyYXNlczogWydGaXJzdCcsICdUaGVuJywgJ01pbnV0ZXMgbGF0ZXInXSxcbiAgICBoaW50OiAnU2lnbmFsIHdvcmRzIFwiRmlyc3RcIiwgXCJUaGVuXCIsIGFuZCBcIk1pbnV0ZXMgbGF0ZXJcIiBtYXAgb3V0IGV2ZW50cyBvbiBhIFRpbWVsaW5lIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nocl9yZWN5Y2xpbmcnLFxuICAgIHRpdGxlOiAnU2Vjb25kIExpZmUgZm9yIFBhcGVyJyxcbiAgICBjYXRlZ29yeTogJ0VOVklST05NRU5UJyxcbiAgICBzdHJ1Y3R1cmU6ICdjaHJvbm9sb2dpY2FsJyxcbiAgICB0ZXh0OiAnRmlyc3QsIHRydWNrcyBjYXJyeSBvbGQgbmV3c3BhcGVycyB0byBhIHJlY3ljbGluZyBtaWxsLiBOZXh0LCBnaWFudCBtaXhlcnMgbWFzaCB0aGUgcGFwZXIgd2l0aCB3YXRlciBpbnRvIHNvZnQgcHVscC4gRmluYWxseSwgcm9sbGVycyBwcmVzcyBhbmQgZHJ5IHRoZSBwdWxwIGludG8gZnJlc2ggc2hlZXRzLicsXG4gICAgc2lnbmFsUGhyYXNlczogWydGaXJzdCcsICdOZXh0JywgJ0ZpbmFsbHknXSxcbiAgICBoaW50OiAnXCJGaXJzdFwiLCBcIk5leHRcIiwgYW5kIFwiRmluYWxseVwiIHB1dCBzdGVwcyBpbiBvcmRlciBcdTIwMTQgc25hcCBpdCBvbnRvIENocm9ub2xvZ2ljYWwhJyxcbiAgfSxcblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT0gQ0FVU0UgJiBFRkZFQ1QgPT09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ2NlX3ZvbGNhbm8nLFxuICAgIHRpdGxlOiAnUHJlc3N1cmUgQmVsb3cgR3JvdW5kJyxcbiAgICBjYXRlZ29yeTogJ0VBUlRIIFNDSUVOQ0UnLFxuICAgIHN0cnVjdHVyZTogJ2NhdXNlX2VmZmVjdCcsXG4gICAgdGV4dDogJ0hvdCBtZWx0ZWQgcm9jayBwdXNoZXMgdXB3YXJkIGJlbmVhdGggYSB2b2xjYW5vLiBCZWNhdXNlIGdhcyBidWJibGVzIGV4cGFuZCByYXBpZGx5IGluc2lkZSB0aGUgbWFnbWEsIHByZXNzdXJlIGJ1aWxkcyB0byBhIGJyZWFraW5nIHBvaW50LiBBcyBhIHJlc3VsdCwgbGF2YSBhbmQgYXNoIGVydXB0IGludG8gdGhlIHNreS4nLFxuICAgIHNpZ25hbFBocmFzZXM6IFsnQmVjYXVzZScsICdBcyBhIHJlc3VsdCddLFxuICAgIGhpbnQ6ICdcIkJlY2F1c2VcIiBhbmQgXCJBcyBhIHJlc3VsdFwiIGV4cGxhaW4gd2h5IGFuIGVydXB0aW9uIGhhcHBlbnMgKENhdXNlICYgRWZmZWN0KSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjZV9pY2Vfc2FsdCcsXG4gICAgdGl0bGU6ICdXaHkgU2FsdCBNZWx0cyBJY2UnLFxuICAgIGNhdGVnb3J5OiAnQ0hFTUlTVFJZJyxcbiAgICBzdHJ1Y3R1cmU6ICdjYXVzZV9lZmZlY3QnLFxuICAgIHRleHQ6ICdTYWx0IGxvd2VycyB0aGUgZnJlZXppbmcgcG9pbnQgb2Ygd2F0ZXIgb24gd2ludGVyIHJvYWRzLiBUaGVyZWZvcmUsIGljZSBjcnlzdGFscyBicmVhayBhcGFydCBldmVuIHdoZW4gdGhlIGFpciBpcyBiZWxvdyBmcmVlemluZy4gQ29uc2VxdWVudGx5LCB0aXJlcyBjYW4gZ3JpcCB0aGUgcGF2ZW1lbnQgbW9yZSBzYWZlbHkuJyxcbiAgICBzaWduYWxQaHJhc2VzOiBbJ1RoZXJlZm9yZScsICdDb25zZXF1ZW50bHknXSxcbiAgICBoaW50OiAnU2lnbmFsIHdvcmRzIFwiVGhlcmVmb3JlXCIgYW5kIFwiQ29uc2VxdWVudGx5XCIgcG9pbnQgdG8gYW4gZWZmZWN0IChDYXVzZSAmIEVmZmVjdCkhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2VfYmVlcycsXG4gICAgdGl0bGU6ICdCdXN5IFBvbGxpbmF0b3JzJyxcbiAgICBjYXRlZ29yeTogJ0xJRkUgU0NJRU5DRScsXG4gICAgc3RydWN0dXJlOiAnY2F1c2VfZWZmZWN0JyxcbiAgICB0ZXh0OiAnRnV6enkgaGFpcnMgb24gYSBob25leWJlZSB0cmFwIHllbGxvdyBwb2xsZW4gZ3JhaW5zIGZyb20gZmxvd2Vycy4gU2luY2UgYmVlcyB2aXNpdCBodW5kcmVkcyBvZiBibG9vbXMgZWFjaCBkYXksIHBvbGxlbiBzcHJlYWRzIGZyb20gcGxhbnQgdG8gcGxhbnQuIFRoaXMgbGVhZHMgdG8gbmV3IGZydWl0cyBhbmQgc2VlZHMgZ3Jvd2luZy4nLFxuICAgIHNpZ25hbFBocmFzZXM6IFsnU2luY2UnLCAnbGVhZHMgdG8nXSxcbiAgICBoaW50OiAnXCJTaW5jZVwiIGFuZCBcImxlYWRzIHRvXCIgY29ubmVjdCBhIGNhdXNlIHRvIHdoYXQgaGFwcGVucyBuZXh0IChDYXVzZSAmIEVmZmVjdCkhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2VfdGlkZXMnLFxuICAgIHRpdGxlOiAnVGhlIE1vb24gUHVsbHMgdGhlIFNlYScsXG4gICAgY2F0ZWdvcnk6ICdTUEFDRScsXG4gICAgc3RydWN0dXJlOiAnY2F1c2VfZWZmZWN0JyxcbiAgICB0ZXh0OiAnVGhlIE1vb24gaGFzIGdyYXZpdHkgdGhhdCB0dWdzIGdlbnRseSBvbiBFYXJ0aFxcJ3Mgb2NlYW5zLiBBcyBhIHJlc3VsdCwgb2NlYW4gd2F0ZXIgYnVsZ2VzIG91dHdhcmQgb24gdGhlIHNpZGUgZmFjaW5nIHRoZSBNb29uLiBTbyBiZWFjaGVzIGV4cGVyaWVuY2UgaGlnaCBhbmQgbG93IHRpZGVzIGV2ZXJ5IGRheS4nLFxuICAgIHNpZ25hbFBocmFzZXM6IFsnQXMgYSByZXN1bHQnLCAnU28nXSxcbiAgICBoaW50OiAnTG9vayBmb3IgXCJBcyBhIHJlc3VsdFwiIGFuZCBcIlNvXCIgXHUyMDE0IHRoZXkgbGluayBncmF2aXR5IHRvIG9jZWFuIHRpZGVzIChDYXVzZSAmIEVmZmVjdCkhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2VfcnVzdCcsXG4gICAgdGl0bGU6ICdXaHkgQmlrZXMgVHVybiBPcmFuZ2UnLFxuICAgIGNhdGVnb3J5OiAnQ0hFTUlTVFJZJyxcbiAgICBzdHJ1Y3R1cmU6ICdjYXVzZV9lZmZlY3QnLFxuICAgIHRleHQ6ICdJcm9uIG1ldGFsIHJlYWN0cyB3aGVuIGl0IHRvdWNoZXMgYm90aCB3YXRlciBhbmQgb3h5Z2VuIGluIHRoZSBhaXIuIEJlY2F1c2Ugb2YgdGhpcyBjaGVtaWNhbCBjaGFuZ2UsIGEgZmxha3kgb3JhbmdlIGNvYXRpbmcgY2FsbGVkIHJ1c3QgZm9ybXMuIFRoZXJlZm9yZSwgbGVhdmluZyBhIGJpa2UgaW4gdGhlIHJhaW4gd2Vha2VucyBpdHMgY2hhaW4uJyxcbiAgICBzaWduYWxQaHJhc2VzOiBbJ0JlY2F1c2Ugb2YnLCAnVGhlcmVmb3JlJ10sXG4gICAgaGludDogJ1wiQmVjYXVzZSBvZlwiIGFuZCBcIlRoZXJlZm9yZVwiIHNob3cgd2h5IHJ1c3QgZm9ybXMgKENhdXNlICYgRWZmZWN0KSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjZV90aHVuZGVyJyxcbiAgICB0aXRsZTogJ0Jvb20gaW4gdGhlIENsb3VkcycsXG4gICAgY2F0ZWdvcnk6ICdXRUFUSEVSJyxcbiAgICBzdHJ1Y3R1cmU6ICdjYXVzZV9lZmZlY3QnLFxuICAgIHRleHQ6ICdBIGJvbHQgb2YgbGlnaHRuaW5nIGhlYXRzIHRoZSBzdXJyb3VuZGluZyBhaXIgaG90dGVyIHRoYW4gdGhlIFN1blxcJ3Mgc3VyZmFjZS4gQXMgYSByZXN1bHQsIHRoZSBzdXBlcmhlYXRlZCBhaXIgZXhwYW5kcyBvdXR3YXJkIGluIGEgc3BsaXQgc2Vjb25kLiBUaGF0IHN1ZGRlbiBzaG9ja3dhdmUgY2F1c2VzIHRoZSBib29taW5nIHNvdW5kIG9mIHRodW5kZXIuJyxcbiAgICBzaWduYWxQaHJhc2VzOiBbJ0FzIGEgcmVzdWx0JywgJ2NhdXNlcyddLFxuICAgIGhpbnQ6ICdcIkFzIGEgcmVzdWx0XCIgYW5kIFwiY2F1c2VzXCIgZXhwbGFpbiB3aGF0IGNyZWF0ZXMgdGh1bmRlciAoQ2F1c2UgJiBFZmZlY3QpIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NlX2NhY3R1cycsXG4gICAgdGl0bGU6ICdCdWlsdCBmb3IgRHJ5IEhlYXQnLFxuICAgIGNhdGVnb3J5OiAnQk9UQU5ZJyxcbiAgICBzdHJ1Y3R1cmU6ICdjYXVzZV9lZmZlY3QnLFxuICAgIHRleHQ6ICdEZXNlcnQgcmFpbnN0b3JtcyBhcmUgcmFyZSBhbmQgZHJ5IG91dCBxdWlja2x5IGluIHRoZSBob3Qgc3VuLiBTaW5jZSBhIHNhZ3Vhcm8gY2FjdHVzIGhhcyB0aGljayB3YXh5IHNraW4sIGl0IHRyYXBzIHdhdGVyIGluc2lkZSBpdHMgc3RlbS4gQ29uc2VxdWVudGx5LCB0aGUgcGxhbnQgY2FuIHN1cnZpdmUgbW9udGhzIHdpdGhvdXQgcmFpbi4nLFxuICAgIHNpZ25hbFBocmFzZXM6IFsnU2luY2UnLCAnQ29uc2VxdWVudGx5J10sXG4gICAgaGludDogJ1wiU2luY2VcIiBhbmQgXCJDb25zZXF1ZW50bHlcIiBzaG93IGhvdyB3YXh5IHNraW4gaGVscHMgdGhlIGNhY3R1cyBzdXJ2aXZlIChDYXVzZSAmIEVmZmVjdCkhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2VfZnJpY3Rpb24nLFxuICAgIHRpdGxlOiAnV2FybSBIYW5kcyBvbiBDb2xkIERheXMnLFxuICAgIGNhdGVnb3J5OiAnUEhZU0lDUycsXG4gICAgc3RydWN0dXJlOiAnY2F1c2VfZWZmZWN0JyxcbiAgICB0ZXh0OiAnV2hlbiB5b3UgcnViIHlvdXIgcGFsbXMgdG9nZXRoZXIgZmFzdCwgdGlueSByaWRnZXMgb24geW91ciBza2luIHB1c2ggYWdhaW5zdCBlYWNoIG90aGVyLiBUaGlzIGZyaWN0aW9uIHR1cm5zIG1vdGlvbiBlbmVyZ3kgaW50byBoZWF0LiBBcyBhIHJlc3VsdCwgeW91ciBjaGlsbHkgaGFuZHMgd2FybSB1cCByaWdodCBhd2F5LicsXG4gICAgc2lnbmFsUGhyYXNlczogWydBcyBhIHJlc3VsdCddLFxuICAgIGhpbnQ6ICdOb3RpY2UgXCJBcyBhIHJlc3VsdFwiIFx1MjAxNCBydWJiaW5nIGNyZWF0ZXMgZnJpY3Rpb24sIHdoaWNoIHdhcm1zIHlvdXIgaGFuZHMgKENhdXNlICYgRWZmZWN0KSEnLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PSBDT01QQVJFICYgQ09OVFJBU1QgPT09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ2NjX2Zyb2dzX3RvYWRzJyxcbiAgICB0aXRsZTogJ0Zyb2dzIHZzLiBUb2FkcycsXG4gICAgY2F0ZWdvcnk6ICdMSUZFIFNDSUVOQ0UnLFxuICAgIHN0cnVjdHVyZTogJ2NvbXBhcmVfY29udHJhc3QnLFxuICAgIHRleHQ6ICdCb3RoIGZyb2dzIGFuZCB0b2FkcyBhcmUgYW1waGliaWFucyB0aGF0IHN0YXJ0IGxpZmUgYXMgdGFkcG9sZXMuIEhvd2V2ZXIsIGZyb2dzIGhhdmUgc21vb3RoLCB3ZXQgc2tpbiBhbmQgbG9uZyBqdW1waW5nIGxlZ3MuIFVubGlrZSBmcm9ncywgdG9hZHMgaGF2ZSBkcnksIGJ1bXB5IHNraW4gYW5kIHByZWZlciBzaG9ydCBob3BzLicsXG4gICAgc2lnbmFsUGhyYXNlczogWydCb3RoJywgJ0hvd2V2ZXInLCAnVW5saWtlJ10sXG4gICAgaGludDogJ1wiQm90aFwiLCBcIkhvd2V2ZXJcIiwgYW5kIFwiVW5saWtlXCIgc2hvdyBob3cgZnJvZ3MgYW5kIHRvYWRzIGFyZSBhbGlrZSBhbmQgZGlmZmVyZW50IChDb21wYXJlICYgQ29udHJhc3QpIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NjX3BsYW5ldHMnLFxuICAgIHRpdGxlOiAnUm9ja3kgdnMuIEdhc3N5IFdvcmxkcycsXG4gICAgY2F0ZWdvcnk6ICdTUEFDRScsXG4gICAgc3RydWN0dXJlOiAnY29tcGFyZV9jb250cmFzdCcsXG4gICAgdGV4dDogJ0VhcnRoIGFuZCBKdXBpdGVyIGJvdGggb3JiaXQgdGhlIFN1biBpbiBvdXIgc29sYXIgc3lzdGVtLiBPbiB0aGUgb3RoZXIgaGFuZCwgRWFydGggaGFzIGEgc29saWQgcm9ja3kgY3J1c3QgeW91IGNvdWxkIHN0YW5kIG9uLiBXaGVyZWFzIEp1cGl0ZXIgaXMgYSBnaWFudCBzd2lybGluZyBiYWxsIG9mIGdhcyB3aXRoIG5vIHNvbGlkIGdyb3VuZC4nLFxuICAgIHNpZ25hbFBocmFzZXM6IFsnYm90aCcsICdPbiB0aGUgb3RoZXIgaGFuZCcsICdXaGVyZWFzJ10sXG4gICAgaGludDogJ1NpZ25hbCB3b3JkcyBsaWtlIFwiYm90aFwiLCBcIk9uIHRoZSBvdGhlciBoYW5kXCIsIGFuZCBcIldoZXJlYXNcIiBiZWxvbmcgaW4gdGhlIFZlbm4gRGlhZ3JhbSAoQ29tcGFyZSAmIENvbnRyYXN0KSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjY19hbGxpZ2F0b3InLFxuICAgIHRpdGxlOiAnU25vdXQgQ2x1ZXMgaW4gdGhlIFN3YW1wJyxcbiAgICBjYXRlZ29yeTogJ0xJRkUgU0NJRU5DRScsXG4gICAgc3RydWN0dXJlOiAnY29tcGFyZV9jb250cmFzdCcsXG4gICAgdGV4dDogJ0FsbGlnYXRvcnMgYW5kIGNyb2NvZGlsZXMgYXJlIHNpbWlsYXJseSBhcm1vcmVkIHdpdGggdG91Z2ggc2NhbGVzIGFuZCBzdHJvbmcgdGFpbHMuIEhvd2V2ZXIsIGFuIGFsbGlnYXRvciBoYXMgYSB3aWRlIFUtc2hhcGVkIHNub3V0LiBJbiBjb250cmFzdCwgYSBjcm9jb2RpbGUgaGFzIGEgbmFycm93ZXIgVi1zaGFwZWQgc25vdXQuJyxcbiAgICBzaWduYWxQaHJhc2VzOiBbJ3NpbWlsYXJseScsICdIb3dldmVyJywgJ0luIGNvbnRyYXN0J10sXG4gICAgaGludDogJ1wic2ltaWxhcmx5XCIsIFwiSG93ZXZlclwiLCBhbmQgXCJJbiBjb250cmFzdFwiIGNvbXBhcmUgdHdvIHJlcHRpbGVzIChDb21wYXJlICYgQ29udHJhc3QpIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NjX3dlYXRoZXJfY2xpbWF0ZScsXG4gICAgdGl0bGU6ICdUb2RheSB2cy4gRXZlcnkgWWVhcicsXG4gICAgY2F0ZWdvcnk6ICdXRUFUSEVSJyxcbiAgICBzdHJ1Y3R1cmU6ICdjb21wYXJlX2NvbnRyYXN0JyxcbiAgICB0ZXh0OiAnV2VhdGhlciBhbmQgY2xpbWF0ZSBib3RoIGRlc2NyaWJlIHRlbXBlcmF0dXJlLCB3aW5kLCBhbmQgcmFpbi4gSG93ZXZlciwgd2VhdGhlciBjYW4gY2hhbmdlIGZyb20gc3VubnkgdG8gc3Rvcm15IGluIG9uZSBhZnRlcm5vb24uIFVubGlrZSB3ZWF0aGVyLCBjbGltYXRlIGRlc2NyaWJlcyB0aGUgYXZlcmFnZSBwYXR0ZXJuIG92ZXIgbWFueSBkZWNhZGVzLicsXG4gICAgc2lnbmFsUGhyYXNlczogWydib3RoJywgJ0hvd2V2ZXInLCAnVW5saWtlJ10sXG4gICAgaGludDogJ1wiYm90aFwiLCBcIkhvd2V2ZXJcIiwgYW5kIFwiVW5saWtlXCIgY29tcGFyZSB0d28gaWRlYXMgXHUyMDE0IHRyeSBDb21wYXJlICYgQ29udHJhc3QhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2Nfc291bmRfbGlnaHQnLFxuICAgIHRpdGxlOiAnV2F2ZXMgVGhhdCBUcmF2ZWwnLFxuICAgIGNhdGVnb3J5OiAnUEhZU0lDUycsXG4gICAgc3RydWN0dXJlOiAnY29tcGFyZV9jb250cmFzdCcsXG4gICAgdGV4dDogJ0xpZ2h0IGFuZCBzb3VuZCBib3RoIHRyYXZlbCBvdXR3YXJkIGFzIHdhdmVzIG9mIGVuZXJneS4gT24gdGhlIG90aGVyIGhhbmQsIGxpZ2h0IHpvb21zIGFjcm9zcyBlbXB0eSBzcGFjZSBhdCBpbmNyZWRpYmxlIHNwZWVkLiBXaGVyZWFzIHNvdW5kIG5lZWRzIGFpciwgd2F0ZXIsIG9yIHNvbGlkIG1hdHRlciB0byBjYXJyeSBpdHMgdmlicmF0aW9ucy4nLFxuICAgIHNpZ25hbFBocmFzZXM6IFsnYm90aCcsICdPbiB0aGUgb3RoZXIgaGFuZCcsICdXaGVyZWFzJ10sXG4gICAgaGludDogJ1dvcmRzIGxpa2UgXCJPbiB0aGUgb3RoZXIgaGFuZFwiIGFuZCBcIldoZXJlYXNcIiBjb250cmFzdCBsaWdodCBhbmQgc291bmQgKENvbXBhcmUgJiBDb250cmFzdCkhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2NfbW90aF9idXR0ZXJmbHknLFxuICAgIHRpdGxlOiAnRGF5IEZsaWVycyAmIE5pZ2h0IEZsaWVycycsXG4gICAgY2F0ZWdvcnk6ICdMSUZFIFNDSUVOQ0UnLFxuICAgIHN0cnVjdHVyZTogJ2NvbXBhcmVfY29udHJhc3QnLFxuICAgIHRleHQ6ICdCdXR0ZXJmbGllcyBhbmQgbW90aHMgc2ltaWxhcmx5IHNpcCBuZWN0YXIgdGhyb3VnaCBjdXJsZWQgdG9uZ3VlIHR1YmVzLiBIb3dldmVyLCBtb3N0IGJ1dHRlcmZsaWVzIGZseSBpbiBkYXlsaWdodCB3aXRoIGJyaWdodCB3aW5ncy4gSW4gY29udHJhc3QsIG1hbnkgbW90aHMgYXJlIGFjdGl2ZSBhdCBuaWdodCB3aXRoIGZlYXRoZXJ5IGFudGVubmFlLicsXG4gICAgc2lnbmFsUGhyYXNlczogWydzaW1pbGFybHknLCAnSG93ZXZlcicsICdJbiBjb250cmFzdCddLFxuICAgIGhpbnQ6ICdcInNpbWlsYXJseVwiLCBcIkhvd2V2ZXJcIiwgYW5kIFwiSW4gY29udHJhc3RcIiBiZWxvbmcgb24gdGhlIFZlbm4gRGlhZ3JhbSAoQ29tcGFyZSAmIENvbnRyYXN0KSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjY19jb21ldF9hc3Rlcm9pZCcsXG4gICAgdGl0bGU6ICdWaXNpdG9ycyBmcm9tIERlZXAgU3BhY2UnLFxuICAgIGNhdGVnb3J5OiAnU1BBQ0UnLFxuICAgIHN0cnVjdHVyZTogJ2NvbXBhcmVfY29udHJhc3QnLFxuICAgIHRleHQ6ICdCb3RoIGNvbWV0cyBhbmQgYXN0ZXJvaWRzIGFyZSBsZWZ0b3ZlciBwaWVjZXMgZnJvbSB0aGUgZWFybHkgc29sYXIgc3lzdGVtLiBVbmxpa2Ugcm9ja3kgYXN0ZXJvaWRzLCBjb21ldHMgYXJlIHBhY2tlZCB3aXRoIGZyb3plbiBpY2UgYW5kIGR1c3QuIEhvd2V2ZXIsIGJvdGggY2FuIHRyYXZlbCBtaWxsaW9ucyBvZiBtaWxlcyBhcm91bmQgdGhlIFN1bi4nLFxuICAgIHNpZ25hbFBocmFzZXM6IFsnQm90aCcsICdVbmxpa2UnLCAnSG93ZXZlciddLFxuICAgIGhpbnQ6ICdcIkJvdGhcIiwgXCJVbmxpa2VcIiwgYW5kIFwiSG93ZXZlclwiIHNob3cgc2ltaWxhcml0aWVzIGFuZCBkaWZmZXJlbmNlcyAoQ29tcGFyZSAmIENvbnRyYXN0KSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjY19kZWNpZHVvdXMnLFxuICAgIHRpdGxlOiAnTGVhZiBEcm9wcGVycyAmIEV2ZXJncmVlbnMnLFxuICAgIGNhdGVnb3J5OiAnQk9UQU5ZJyxcbiAgICBzdHJ1Y3R1cmU6ICdjb21wYXJlX2NvbnRyYXN0JyxcbiAgICB0ZXh0OiAnT2FrIHRyZWVzIGFuZCBwaW5lIHRyZWVzIHNpbWlsYXJseSB1c2UgZ3JlZW4gbGVhdmVzIHRvIG1ha2UgZm9vZCBmcm9tIHN1bmxpZ2h0LiBIb3dldmVyLCBvYWtzIHNoZWQgdGhlaXIgd2lkZSBmbGF0IGxlYXZlcyBldmVyeSBhdXR1bW4uIFdoZXJlYXMgcGluZXMga2VlcCB0aGVpciB3YXh5IG5lZWRsZXMgYWxsIHdpbnRlciBsb25nLicsXG4gICAgc2lnbmFsUGhyYXNlczogWydzaW1pbGFybHknLCAnSG93ZXZlcicsICdXaGVyZWFzJ10sXG4gICAgaGludDogJ0xvb2sgYXQgXCJzaW1pbGFybHlcIiwgXCJIb3dldmVyXCIsIGFuZCBcIldoZXJlYXNcIiBcdTIwMTQgdGhleSBjb21wYXJlIHR3byB0cmVlcyAoQ29tcGFyZSAmIENvbnRyYXN0KSEnLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PSBQUk9CTEVNICYgU09MVVRJT04gPT09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ3BzX3R1cnRsZXMnLFxuICAgIHRpdGxlOiAnR3VpZGluZyBCYWJ5IFNlYSBUdXJ0bGVzJyxcbiAgICBjYXRlZ29yeTogJ0VOVklST05NRU5UJyxcbiAgICBzdHJ1Y3R1cmU6ICdwcm9ibGVtX3NvbHV0aW9uJyxcbiAgICB0ZXh0OiAnQnJpZ2h0IGJlYWNoIHN0cmVldGxpZ2h0cyBjcmVhdGUgYSBzZXJpb3VzIHByb2JsZW0gZm9yIG5ld2x5IGhhdGNoZWQgc2VhIHR1cnRsZXMsIHB1bGxpbmcgdGhlbSBhd2F5IGZyb20gdGhlIG9jZWFuLiBUbyBzb2x2ZSB0aGlzLCBjb2FzdGFsIHRvd25zIGluc3RhbGwgbG93IGFtYmVyIHR1cnRsZS1zYWZlIGxhbXBzLiBUaGlzIHNpbXBsZSBmaXggaGVscHMgaGF0Y2hsaW5ncyBmaW5kIHRoZSBtb29ubGlnaHQgb24gdGhlIHdhdmVzLicsXG4gICAgc2lnbmFsUGhyYXNlczogWydwcm9ibGVtJywgJ1RvIHNvbHZlIHRoaXMnLCAnZml4J10sXG4gICAgaGludDogJ1wicHJvYmxlbVwiLCBcIlRvIHNvbHZlIHRoaXNcIiwgYW5kIFwiZml4XCIgc2hvdyBhIGNoYWxsZW5nZSBhbmQgaG93IHBlb3BsZSBmaXggaXQgKFByb2JsZW0gJiBTb2x1dGlvbikhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncHNfYnJpZGdlcycsXG4gICAgdGl0bGU6ICdCcmlkZ2VzIGluIHRoZSBXaW5kJyxcbiAgICBjYXRlZ29yeTogJ0VOR0lORUVSSU5HJyxcbiAgICBzdHJ1Y3R1cmU6ICdwcm9ibGVtX3NvbHV0aW9uJyxcbiAgICB0ZXh0OiAnU3Ryb25nIGd1c3RzIGNhbiBtYWtlIHRhbGwgc3VzcGVuc2lvbiBicmlkZ2VzIHN3YXkgZGFuZ2Vyb3VzbHksIHBvc2luZyBhIG1ham9yIGNoYWxsZW5nZSBmb3IgZW5naW5lZXJzLiBPbmUgY2xldmVyIHNvbHV0aW9uIGlzIGFkZGluZyBvcGVuIHdpbmQgc2xvdHMgYWxvbmcgdGhlIHJvYWR3YXkgZGVjay4gVG8gcHJldmVudCBzaGFraW5nLCBhaXIgcGFzc2VzIHNtb290aGx5IHJpZ2h0IHRocm91Z2ggdGhlIGdhcHMuJyxcbiAgICBzaWduYWxQaHJhc2VzOiBbJ2NoYWxsZW5nZScsICdzb2x1dGlvbicsICdUbyBwcmV2ZW50J10sXG4gICAgaGludDogJ1NpZ25hbCB3b3JkcyBcImNoYWxsZW5nZVwiLCBcInNvbHV0aW9uXCIsIGFuZCBcIlRvIHByZXZlbnRcIiBwb2ludCB0byBQcm9ibGVtICYgU29sdXRpb24hJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncHNfcGxhc3RpYycsXG4gICAgdGl0bGU6ICdDbGVhbmluZyBVcCBSaXZlcnMnLFxuICAgIGNhdGVnb3J5OiAnRU5WSVJPTk1FTlQnLFxuICAgIHN0cnVjdHVyZTogJ3Byb2JsZW1fc29sdXRpb24nLFxuICAgIHRleHQ6ICdGbG9hdGluZyBwbGFzdGljIHRyYXNoIGlzIGEgZ3Jvd2luZyBwcm9ibGVtIHRoYXQgaGFybXMgZmlzaCBhbmQgc2VhYmlyZHMuIEVuZ2luZWVycyBjcmVhdGVkIGEgY2xldmVyIHNvbHV0aW9uIHVzaW5nIHNvbGFyLXBvd2VyZWQgd2F0ZXIgd2hlZWxzIHRoYXQgc2Nvb3AgZGVicmlzIG9udG8gY29udmV5b3IgYmVsdHMuIFRoaXMgaW52ZW50aW9uIGhlbHBzIGZpeCByaXZlciBwb2xsdXRpb24gYmVmb3JlIGl0IHJlYWNoZXMgdGhlIHNlYS4nLFxuICAgIHNpZ25hbFBocmFzZXM6IFsncHJvYmxlbScsICdzb2x1dGlvbicsICdmaXgnXSxcbiAgICBoaW50OiAnXCJwcm9ibGVtXCIsIFwic29sdXRpb25cIiwgYW5kIFwiZml4XCIgdGVsbCBhYm91dCBhbiBpc3N1ZSBhbmQgYSByZW1lZHkgKFByb2JsZW0gJiBTb2x1dGlvbikhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncHNfYXN0cm9uYXV0cycsXG4gICAgdGl0bGU6ICdTdGF5aW5nIFN0cm9uZyBpbiBTcGFjZScsXG4gICAgY2F0ZWdvcnk6ICdTUEFDRScsXG4gICAgc3RydWN0dXJlOiAncHJvYmxlbV9zb2x1dGlvbicsXG4gICAgdGV4dDogJ0Zsb2F0aW5nIGluIGxvdyBncmF2aXR5IGNyZWF0ZXMgYSB0b3VnaCBjaGFsbGVuZ2UgYmVjYXVzZSBhc3Ryb25hdXRzXFwnIG11c2NsZXMgYW5kIGJvbmVzIGdyb3cgd2Vha2VyLiBUbyBwcmV2ZW50IHRoaXMsIHNwYWNlIHN0YXRpb24gY3Jld3MgZXhlcmNpc2UgdHdvIGhvdXJzIGV2ZXJ5IGRheSBvbiByZXNpc3RhbmNlIG1hY2hpbmVzLiBUaGF0IGRhaWx5IHJvdXRpbmUgc29sdmVzIHRoZSBzdHJlbmd0aCBsb3NzLicsXG4gICAgc2lnbmFsUGhyYXNlczogWydjaGFsbGVuZ2UnLCAnVG8gcHJldmVudCcsICdzb2x2ZXMnXSxcbiAgICBoaW50OiAnTG9vayBhdCBcImNoYWxsZW5nZVwiLCBcIlRvIHByZXZlbnRcIiwgYW5kIFwic29sdmVzXCIgXHUyMDE0IHNuYXAgb250byBQcm9ibGVtICYgU29sdXRpb24hJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncHNfd2lsZGxpZmVfYnJpZGdlJyxcbiAgICB0aXRsZTogJ1NhZmUgQ3Jvc3NpbmdzIGZvciBEZWVyJyxcbiAgICBjYXRlZ29yeTogJ0VOR0lORUVSSU5HJyxcbiAgICBzdHJ1Y3R1cmU6ICdwcm9ibGVtX3NvbHV0aW9uJyxcbiAgICB0ZXh0OiAnQnVzeSBoaWdod2F5cyBjdXQgdGhyb3VnaCBmb3Jlc3RzLCBjcmVhdGluZyBhIGRhbmdlcm91cyBwcm9ibGVtIGZvciBtaWdyYXRpbmcgYW5pbWFscy4gV2lsZGxpZmUgYmlvbG9naXN0cyBkZXNpZ25lZCBhIGdyZWVuIHNvbHV0aW9uOiBncmFzc3kgb3ZlcnBhc3NlcyBidWlsdCByaWdodCBvdmVyIHRoZSByb2FkLiBOb3cgYmVhcnMgYW5kIGRlZXIgY2FuIGNyb3NzIHNhZmVseSB0byBwcmV2ZW50IGFjY2lkZW50cy4nLFxuICAgIHNpZ25hbFBocmFzZXM6IFsncHJvYmxlbScsICdzb2x1dGlvbicsICd0byBwcmV2ZW50J10sXG4gICAgaGludDogJ1wicHJvYmxlbVwiLCBcInNvbHV0aW9uXCIsIGFuZCBcInRvIHByZXZlbnRcIiBkZXNjcmliZSBhIGZpeCBmb3IgYSByZWFsLXdvcmxkIGlzc3VlIChQcm9ibGVtICYgU29sdXRpb24pIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BzX3NvbGFyX2Nvb2tlcicsXG4gICAgdGl0bGU6ICdDb29raW5nIHdpdGggU3Vuc2hpbmUnLFxuICAgIGNhdGVnb3J5OiAnRU5HSU5FRVJJTkcnLFxuICAgIHN0cnVjdHVyZTogJ3Byb2JsZW1fc29sdXRpb24nLFxuICAgIHRleHQ6ICdHYXRoZXJpbmcgZmlyZXdvb2QgZXZlcnkgZGF5IGlzIGEgaGFyZCBjaGFsbGVuZ2UgaW4gc3VubnkgcmVnaW9ucyB3aXRoIGZldyB0cmVlcy4gQSBzbWFydCBzb2x1dGlvbiBpcyB1c2luZyBzaGlueSBmb2lsLWxpbmVkIHNvbGFyIGNvb2tlcnMgdGhhdCBmb2N1cyBzdW5saWdodCBvbnRvIGEgcG90LiBGYW1pbGllcyBjYW4gc29sdmUgZnVlbCBzaG9ydGFnZXMgdXNpbmcgZnJlZSBzb2xhciBlbmVyZ3kuJyxcbiAgICBzaWduYWxQaHJhc2VzOiBbJ2NoYWxsZW5nZScsICdzb2x1dGlvbicsICdzb2x2ZSddLFxuICAgIGhpbnQ6ICdcImNoYWxsZW5nZVwiLCBcInNvbHV0aW9uXCIsIGFuZCBcInNvbHZlXCIgbWF0Y2ggdGhlIFByb2JsZW0gJiBTb2x1dGlvbiBmcmFtZSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwc19zb2lsJyxcbiAgICB0aXRsZTogJ0hvbGRpbmcgRmFybSBTb2lsIGluIFBsYWNlJyxcbiAgICBjYXRlZ29yeTogJ0VBUlRIIFNDSUVOQ0UnLFxuICAgIHN0cnVjdHVyZTogJ3Byb2JsZW1fc29sdXRpb24nLFxuICAgIHRleHQ6ICdIZWF2eSByYWluc3Rvcm1zIGNhbiB3YXNoIHJpY2ggdG9wc29pbCBvZmYgc2xvcGVkIGZhcm0gZmllbGRzLCBhIGNvc3RseSBwcm9ibGVtIGZvciBncm93ZXJzLiBUbyBmaXggdGhpcywgZmFybWVycyBwbG93IGN1cnZlZCByb3dzIGFsb25nIHRoZSBoaWxsc2lkZSBhbmQgcGxhbnQgY292ZXIgY3JvcHMuIFRoZSB0YW5nbGVkIHJvb3RzIGFjdCBhcyBhIG5hdHVyYWwgc29sdXRpb24gdG8gcHJldmVudCBlcm9zaW9uLicsXG4gICAgc2lnbmFsUGhyYXNlczogWydwcm9ibGVtJywgJ1RvIGZpeCB0aGlzJywgJ3NvbHV0aW9uJywgJ3RvIHByZXZlbnQnXSxcbiAgICBoaW50OiAnXCJwcm9ibGVtXCIsIFwiVG8gZml4IHRoaXNcIiwgYW5kIFwic29sdXRpb25cIiBiZWxvbmcgaW4gUHJvYmxlbSAmIFNvbHV0aW9uIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BzX25vaXNlJyxcbiAgICB0aXRsZTogJ1F1aWV0IFRyYWlucyBBaGVhZCcsXG4gICAgY2F0ZWdvcnk6ICdQSFlTSUNTJyxcbiAgICBzdHJ1Y3R1cmU6ICdwcm9ibGVtX3NvbHV0aW9uJyxcbiAgICB0ZXh0OiAnRWFybHkgYnVsbGV0IHRyYWlucyBtYWRlIGxvdWQgc29uaWMgYm9vbXMgd2hlbiBidXJzdGluZyBvdXQgb2YgdHVubmVscywgYSBub2lzeSBwcm9ibGVtIGZvciBuZWFyYnkgdG93bnMuIERlc2lnbmVycyBmb3VuZCBhIG5hdHVyZS1pbnNwaXJlZCBzb2x1dGlvbiBieSBzaGFwaW5nIHRoZSB0cmFpbiBub3NlIGxpa2UgYSBraW5nZmlzaGVyXFwncyBiZWFrLiBUaGlzIHNsZWVrIHJlZGVzaWduIGhlbHBlZCBzb2x2ZSB0aGUgdHVubmVsIGJvb20uJyxcbiAgICBzaWduYWxQaHJhc2VzOiBbJ3Byb2JsZW0nLCAnc29sdXRpb24nLCAnc29sdmUnXSxcbiAgICBoaW50OiAnXCJwcm9ibGVtXCIsIFwic29sdXRpb25cIiwgYW5kIFwic29sdmVcIiBzaG93IGhvdyBlbmdpbmVlcnMgZml4ZWQgYSBjaGFsbGVuZ2UgKFByb2JsZW0gJiBTb2x1dGlvbikhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRQYXNzYWdlc0J5U3RydWN0dXJlKHN0cnVjdHVyZTogU3RydWN0dXJlSWQpOiBQYXNzYWdlU25pcHBldFtdIHtcbiAgcmV0dXJuIFBBU1NBR0VTLmZpbHRlcigocCkgPT4gcC5zdHJ1Y3R1cmUgPT09IHN0cnVjdHVyZSk7XG59XG4iLCAiaW1wb3J0IHR5cGUgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFBBU1NBR0VTLCBTVFJVQ1RVUkVTLCBTVFJVQ1RVUkVfT1JERVIgfSBmcm9tICcuLi9kYXRhL3Bhc3NhZ2VzJztcbmltcG9ydCB0eXBlIHsgU291bmREZXNrIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBEZXNrRXZlbnRzIH0gZnJvbSAnLi4vc2NlbmVzL0Rlc2tTY2VuZSc7XG5pbXBvcnQgdHlwZSB7XG4gIEFjdGl2ZVNuaXBwZXQsXG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBQYXNzYWdlU25pcHBldCxcbiAgU2F2ZURhdGEsXG4gIFN0cnVjdHVyZUlkLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGJlc3RDb2luczogMCxcbiAgYmVzdElzc3VlOiAxLFxuICB0b3RhbFB1Ymxpc2hlZDogMCxcbn07XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3NpZ25hbF93b3JkX3ByZXNzX3YxJztcblxuaW50ZXJmYWNlIFRva2VuU2VnbWVudCB7XG4gIHRleHQ6IHN0cmluZztcbiAgcGhyYXNlSW5kZXg6IG51bWJlcjsgLy8gLTEgaWYgbm9ybWFsIHdvcmQsID49MCBpZiBwYXJ0IG9mIGEgc2lnbmFsIHBocmFzZVxuICBpc1dvcmQ6IGJvb2xlYW47XG59XG5cbmZ1bmN0aW9uIGdldFJvdW5kRHVyYXRpb24oaXNzdWU6IG51bWJlcik6IG51bWJlciB7XG4gIC8vIFByZXNzIGRlYWRsaW5lIHNwZWVkcyB1cCAoc2hvcnRlciBjbG9jaykgZWFjaCBpc3N1ZVxuICByZXR1cm4gTWF0aC5tYXgoMzYsIDc2IC0gKGlzc3VlIC0gMSkgKiA3KTtcbn1cblxuZnVuY3Rpb24gc2h1ZmZsZTxUPihpdGVtczogVFtdKTogVFtdIHtcbiAgY29uc3QgYXJyID0gWy4uLml0ZW1zXTtcbiAgZm9yIChsZXQgaSA9IGFyci5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgIFthcnJbaV0sIGFycltqXV0gPSBbYXJyW2pdLCBhcnJbaV1dO1xuICB9XG4gIHJldHVybiBhcnI7XG59XG5cbmZ1bmN0aW9uIHRva2VuaXplUGFzc2FnZShzbmlwcGV0OiBQYXNzYWdlU25pcHBldCk6IFRva2VuU2VnbWVudFtdIHtcbiAgY29uc3QgdGV4dCA9IHNuaXBwZXQudGV4dDtcbiAgY29uc3QgbG93ZXIgPSB0ZXh0LnRvTG93ZXJDYXNlKCk7XG4gIGNvbnN0IHNwYW5zOiBBcnJheTx7IHN0YXJ0OiBudW1iZXI7IGVuZDogbnVtYmVyOyBwaHJhc2VJbmRleDogbnVtYmVyIH0+ID0gW107XG5cbiAgc25pcHBldC5zaWduYWxQaHJhc2VzLmZvckVhY2goKHBocmFzZSwgaWR4KSA9PiB7XG4gICAgY29uc3QgcExvd2VyID0gcGhyYXNlLnRvTG93ZXJDYXNlKCk7XG4gICAgbGV0IHNlYXJjaEZyb20gPSAwO1xuICAgIHdoaWxlIChzZWFyY2hGcm9tIDwgbG93ZXIubGVuZ3RoKSB7XG4gICAgICBjb25zdCBwb3MgPSBsb3dlci5pbmRleE9mKHBMb3dlciwgc2VhcmNoRnJvbSk7XG4gICAgICBpZiAocG9zID09PSAtMSkgYnJlYWs7XG4gICAgICBjb25zdCBiZWZvcmUgPSBwb3MgPT09IDAgPyAnICcgOiBsb3dlcltwb3MgLSAxXTtcbiAgICAgIGNvbnN0IGFmdGVyID0gcG9zICsgcExvd2VyLmxlbmd0aCA+PSBsb3dlci5sZW5ndGggPyAnICcgOiBsb3dlcltwb3MgKyBwTG93ZXIubGVuZ3RoXTtcbiAgICAgIGNvbnN0IGJvdW5kYXJ5QmVmb3JlID0gIS9bYS16MC05XS9pLnRlc3QoYmVmb3JlKTtcbiAgICAgIGNvbnN0IGJvdW5kYXJ5QWZ0ZXIgPSAhL1thLXowLTldL2kudGVzdChhZnRlcik7XG4gICAgICBpZiAoYm91bmRhcnlCZWZvcmUgJiYgYm91bmRhcnlBZnRlcikge1xuICAgICAgICBjb25zdCBvdmVybGFwcyA9IHNwYW5zLnNvbWUoKHMpID0+ICEocG9zICsgcExvd2VyLmxlbmd0aCA8PSBzLnN0YXJ0IHx8IHBvcyA+PSBzLmVuZCkpO1xuICAgICAgICBpZiAoIW92ZXJsYXBzKSB7XG4gICAgICAgICAgc3BhbnMucHVzaCh7IHN0YXJ0OiBwb3MsIGVuZDogcG9zICsgcExvd2VyLmxlbmd0aCwgcGhyYXNlSW5kZXg6IGlkeCB9KTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgc2VhcmNoRnJvbSA9IHBvcyArIDE7XG4gICAgfVxuICB9KTtcblxuICBzcGFucy5zb3J0KChhLCBiKSA9PiBhLnN0YXJ0IC0gYi5zdGFydCk7XG5cbiAgY29uc3Qgc2VnbWVudHM6IFRva2VuU2VnbWVudFtdID0gW107XG4gIGxldCBjdXJzb3IgPSAwO1xuXG4gIGNvbnN0IHB1c2hQbGFpblRleHQgPSAoY2h1bms6IHN0cmluZykgPT4ge1xuICAgIGNvbnN0IHBhcnRzID0gY2h1bmsuc3BsaXQoLyhcXHMrKS8pO1xuICAgIGZvciAoY29uc3QgcGFydCBvZiBwYXJ0cykge1xuICAgICAgaWYgKCFwYXJ0KSBjb250aW51ZTtcbiAgICAgIGlmICgvXlxccyskLy50ZXN0KHBhcnQpKSB7XG4gICAgICAgIHNlZ21lbnRzLnB1c2goeyB0ZXh0OiBwYXJ0LCBwaHJhc2VJbmRleDogLTEsIGlzV29yZDogZmFsc2UgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWdtZW50cy5wdXNoKHsgdGV4dDogcGFydCwgcGhyYXNlSW5kZXg6IC0xLCBpc1dvcmQ6IHRydWUgfSk7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIGZvciAoY29uc3Qgc3BhbiBvZiBzcGFucykge1xuICAgIGlmIChzcGFuLnN0YXJ0ID4gY3Vyc29yKSB7XG4gICAgICBwdXNoUGxhaW5UZXh0KHRleHQuc2xpY2UoY3Vyc29yLCBzcGFuLnN0YXJ0KSk7XG4gICAgfVxuICAgIHNlZ21lbnRzLnB1c2goe1xuICAgICAgdGV4dDogdGV4dC5zbGljZShzcGFuLnN0YXJ0LCBzcGFuLmVuZCksXG4gICAgICBwaHJhc2VJbmRleDogc3Bhbi5waHJhc2VJbmRleCxcbiAgICAgIGlzV29yZDogdHJ1ZSxcbiAgICB9KTtcbiAgICBjdXJzb3IgPSBzcGFuLmVuZDtcbiAgfVxuXG4gIGlmIChjdXJzb3IgPCB0ZXh0Lmxlbmd0aCkge1xuICAgIHB1c2hQbGFpblRleHQodGV4dC5zbGljZShjdXJzb3IpKTtcbiAgfVxuXG4gIHJldHVybiBzZWdtZW50cztcbn1cblxuZnVuY3Rpb24gZ2V0T3JnYW5pemVyU3ZnKGlkOiBTdHJ1Y3R1cmVJZCk6IHN0cmluZyB7XG4gIHN3aXRjaCAoaWQpIHtcbiAgICBjYXNlICdjaHJvbm9sb2dpY2FsJzpcbiAgICAgIHJldHVybiBgPHN2ZyBjbGFzcz1cIm9yZy1zdmdcIiB2aWV3Qm94PVwiMCAwIDE4MCA0MlwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPlxuICAgICAgICA8bGluZSB4MT1cIjIwXCIgeTE9XCIyMVwiIHgyPVwiMTYwXCIgeTI9XCIyMVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjIuNVwiIHN0cm9rZS1kYXNoYXJyYXk9XCI0IDNcIiBvcGFjaXR5PVwiMC40NVwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjI0XCIgY3k9XCIyMVwiIHI9XCIxMVwiIGZpbGw9XCJjdXJyZW50Q29sb3JcIiBvcGFjaXR5PVwiMC4xNlwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjJcIi8+XG4gICAgICAgIDx0ZXh0IHg9XCIyNFwiIHk9XCIyNVwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZm9udC1zaXplPVwiMTFcIiBmb250LXdlaWdodD1cIjcwMFwiIGZpbGw9XCJjdXJyZW50Q29sb3JcIj4xPC90ZXh0PlxuICAgICAgICA8cGF0aCBkPVwiTTQ0IDIxIEg2OCBNNjMgMTYgTDY5IDIxIEw2MyAyNlwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMi4yXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCIvPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiOTBcIiBjeT1cIjIxXCIgcj1cIjExXCIgZmlsbD1cImN1cnJlbnRDb2xvclwiIG9wYWNpdHk9XCIwLjE2XCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMlwiLz5cbiAgICAgICAgPHRleHQgeD1cIjkwXCIgeT1cIjI1XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmb250LXNpemU9XCIxMVwiIGZvbnQtd2VpZ2h0PVwiNzAwXCIgZmlsbD1cImN1cnJlbnRDb2xvclwiPjI8L3RleHQ+XG4gICAgICAgIDxwYXRoIGQ9XCJNMTEwIDIxIEgxMzQgTTEyOSAxNiBMMTM1IDIxIEwxMjkgMjZcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjIuMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjE1NlwiIGN5PVwiMjFcIiByPVwiMTFcIiBmaWxsPVwiY3VycmVudENvbG9yXCIgb3BhY2l0eT1cIjAuMTZcIiBzdHJva2U9XCJjdXJyZW50Q29sb3JcIiBzdHJva2Utd2lkdGg9XCIyXCIvPlxuICAgICAgICA8dGV4dCB4PVwiMTU2XCIgeT1cIjI1XCIgdGV4dC1hbmNob3I9XCJtaWRkbGVcIiBmb250LXNpemU9XCIxMVwiIGZvbnQtd2VpZ2h0PVwiNzAwXCIgZmlsbD1cImN1cnJlbnRDb2xvclwiPjM8L3RleHQ+XG4gICAgICA8L3N2Zz5gO1xuICAgIGNhc2UgJ2NhdXNlX2VmZmVjdCc6XG4gICAgICByZXR1cm4gYDxzdmcgY2xhc3M9XCJvcmctc3ZnXCIgdmlld0JveD1cIjAgMCAxODAgNDJcIiBhcmlhLWhpZGRlbj1cInRydWVcIj5cbiAgICAgICAgPHJlY3QgeD1cIjhcIiB5PVwiN1wiIHdpZHRoPVwiNjBcIiBoZWlnaHQ9XCIyOFwiIHJ4PVwiNlwiIGZpbGw9XCJjdXJyZW50Q29sb3JcIiBvcGFjaXR5PVwiMC4xNFwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjJcIi8+XG4gICAgICAgIDx0ZXh0IHg9XCIzOFwiIHk9XCIyNFwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZm9udC1zaXplPVwiOS41XCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBmaWxsPVwiY3VycmVudENvbG9yXCI+Q0FVU0U8L3RleHQ+XG4gICAgICAgIDxwYXRoIGQ9XCJNNzQgMjEgSDEwNCBNOTggMTUgTDEwNSAyMSBMOTggMjdcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjIuNlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiLz5cbiAgICAgICAgPHJlY3QgeD1cIjExMlwiIHk9XCI3XCIgd2lkdGg9XCI2MFwiIGhlaWdodD1cIjI4XCIgcng9XCI2XCIgZmlsbD1cImN1cnJlbnRDb2xvclwiIG9wYWNpdHk9XCIwLjE0XCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMlwiLz5cbiAgICAgICAgPHRleHQgeD1cIjE0MlwiIHk9XCIyNFwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZm9udC1zaXplPVwiOS41XCIgZm9udC13ZWlnaHQ9XCI3MDBcIiBmaWxsPVwiY3VycmVudENvbG9yXCI+RUZGRUNUPC90ZXh0PlxuICAgICAgPC9zdmc+YDtcbiAgICBjYXNlICdjb21wYXJlX2NvbnRyYXN0JzpcbiAgICAgIHJldHVybiBgPHN2ZyBjbGFzcz1cIm9yZy1zdmdcIiB2aWV3Qm94PVwiMCAwIDE4MCA0MlwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPlxuICAgICAgICA8Y2lyY2xlIGN4PVwiNzJcIiBjeT1cIjIxXCIgcj1cIjE3XCIgZmlsbD1cImN1cnJlbnRDb2xvclwiIG9wYWNpdHk9XCIwLjE0XCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMlwiLz5cbiAgICAgICAgPGNpcmNsZSBjeD1cIjEwOFwiIGN5PVwiMjFcIiByPVwiMTdcIiBmaWxsPVwiY3VycmVudENvbG9yXCIgb3BhY2l0eT1cIjAuMTRcIiBzdHJva2U9XCJjdXJyZW50Q29sb3JcIiBzdHJva2Utd2lkdGg9XCIyXCIvPlxuICAgICAgICA8dGV4dCB4PVwiNThcIiB5PVwiMjRcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZvbnQtc2l6ZT1cIjlcIiBmb250LXdlaWdodD1cIjcwMFwiIGZpbGw9XCJjdXJyZW50Q29sb3JcIj5BPC90ZXh0PlxuICAgICAgICA8dGV4dCB4PVwiOTBcIiB5PVwiMjRcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZvbnQtc2l6ZT1cIjguNVwiIGZvbnQtd2VpZ2h0PVwiNzAwXCIgZmlsbD1cImN1cnJlbnRDb2xvclwiPkJPVEg8L3RleHQ+XG4gICAgICAgIDx0ZXh0IHg9XCIxMjJcIiB5PVwiMjRcIiB0ZXh0LWFuY2hvcj1cIm1pZGRsZVwiIGZvbnQtc2l6ZT1cIjlcIiBmb250LXdlaWdodD1cIjcwMFwiIGZpbGw9XCJjdXJyZW50Q29sb3JcIj5CPC90ZXh0PlxuICAgICAgPC9zdmc+YDtcbiAgICBjYXNlICdwcm9ibGVtX3NvbHV0aW9uJzpcbiAgICAgIHJldHVybiBgPHN2ZyBjbGFzcz1cIm9yZy1zdmdcIiB2aWV3Qm94PVwiMCAwIDE4MCA0MlwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPlxuICAgICAgICA8cmVjdCB4PVwiOFwiIHk9XCI3XCIgd2lkdGg9XCI2MlwiIGhlaWdodD1cIjI4XCIgcng9XCI2XCIgZmlsbD1cImN1cnJlbnRDb2xvclwiIG9wYWNpdHk9XCIwLjE0XCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMlwiIHN0cm9rZS1kYXNoYXJyYXk9XCI0IDJcIi8+XG4gICAgICAgIDx0ZXh0IHg9XCIzOVwiIHk9XCIyNFwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZm9udC1zaXplPVwiOVwiIGZvbnQtd2VpZ2h0PVwiNzAwXCIgZmlsbD1cImN1cnJlbnRDb2xvclwiPlBST0JMRU08L3RleHQ+XG4gICAgICAgIDxwYXRoIGQ9XCJNNzYgMjEgSDEwMiBNOTYgMTUgTDEwMyAyMSBMOTYgMjdcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjIuNFwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiLz5cbiAgICAgICAgPHJlY3QgeD1cIjEwOFwiIHk9XCI3XCIgd2lkdGg9XCI2NFwiIGhlaWdodD1cIjI4XCIgcng9XCI2XCIgZmlsbD1cImN1cnJlbnRDb2xvclwiIG9wYWNpdHk9XCIwLjE4XCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMlwiLz5cbiAgICAgICAgPHRleHQgeD1cIjE0MFwiIHk9XCIyNFwiIHRleHQtYW5jaG9yPVwibWlkZGxlXCIgZm9udC1zaXplPVwiOVwiIGZvbnQtd2VpZ2h0PVwiNzAwXCIgZmlsbD1cImN1cnJlbnRDb2xvclwiPlNPTFVUSU9OPC90ZXh0PlxuICAgICAgPC9zdmc+YDtcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgV29ya3NwYWNlQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYnVzOiBFdmVudEVtaXR0ZXI8RGVza0V2ZW50cz47XG4gIHByaXZhdGUgc291bmQ6IFNvdW5kRGVzaztcbiAgcHJpdmF0ZSByb290OiBIVE1MRWxlbWVudDtcblxuICAvLyBHYW1lIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBjb2lucyA9IDA7XG4gIHByaXZhdGUgaXNzdWUgPSAxO1xuICBwcml2YXRlIHRpbWVMZWZ0ID0gNzY7XG4gIHByaXZhdGUgcm91bmREdXJhdGlvbiA9IDc2O1xuICBwcml2YXRlIGxhc3RXaG9sZVNlY29uZCA9IDc2O1xuICBwcml2YXRlIGFydGljbGVzUGxhY2VkVG90YWwgPSAwO1xuICBwcml2YXRlIHNpZ25hbFdvcmRzRm91bmQgPSAwO1xuICBwcml2YXRlIGJyZWFraW5nUHVibGlzaGVkID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIHB1Ymxpc2hpbmdUaW1lciA9IDA7XG4gIHByaXZhdGUgaGludFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICBwcml2YXRlIHVzZWRJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcblxuICAvLyBSb3VuZCBkZWNrXG4gIHByaXZhdGUgcXVldWU6IEFjdGl2ZVNuaXBwZXRbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBwbGFjZWRNYXA6IFBhcnRpYWw8UmVjb3JkPFN0cnVjdHVyZUlkLCBBY3RpdmVTbmlwcGV0Pj4gPSB7fTtcblxuICAvLyBEcmFnIC8gaGlnaGxpZ2h0IHN0YXRlXG4gIHByaXZhdGUgaXNTd2lwaW5nSGlnaGxpZ2h0ID0gZmFsc2U7XG4gIHByaXZhdGUgZHJhZ1N0YXRlOiB7XG4gICAgcG9pbnRlcklkOiBudW1iZXI7XG4gICAgY2FyZEVsOiBIVE1MRWxlbWVudDtcbiAgICBnaG9zdEVsOiBIVE1MRWxlbWVudDtcbiAgICBvZmZzZXRYOiBudW1iZXI7XG4gICAgb2Zmc2V0WTogbnVtYmVyO1xuICAgIGhvdmVyZWRTdHJ1Y3R1cmU6IFN0cnVjdHVyZUlkIHwgbnVsbDtcbiAgfSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2FtZW92ZXJPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQmFyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgd29ya3NwYWNlRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRJc3N1ZUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkVGltZXJFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFRpbWVyRmlsbEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQ29pbnNFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZE11dGVCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZUJlc3RFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRyYXlTbG90RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBxdWV1ZUNvdW50RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzcHJlYWRJc3N1ZUxhYmVsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoaW50VG9hc3RFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZmeExheWVyRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmcmFtZUVscyA9IG5ldyBNYXA8U3RydWN0dXJlSWQsIEhUTUxFbGVtZW50PigpO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKHJvb3Q6IEhUTUxFbGVtZW50LCBidXM6IEV2ZW50RW1pdHRlcjxEZXNrRXZlbnRzPiwgc291bmQ6IFNvdW5kRGVzaykge1xuICAgIHRoaXMucm9vdCA9IHJvb3Q7XG4gICAgdGhpcy5idXMgPSBidXM7XG4gICAgdGhpcy5zb3VuZCA9IHNvdW5kO1xuXG4gICAgdGhpcy5idWlsZERvbSgpO1xuICAgIHRoaXMuYmluZEdsb2JhbEV2ZW50cygpO1xuICAgIHRoaXMuaHlkcmF0ZVNhdmUoKTtcblxuICAgIHRoaXMuYnVzLm9uKCdkZXNrU3RlcCcsIChkdCkgPT4gdGhpcy5zdGVwKGR0KSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gICAgdGhpcy5zYXZlRGF0YSA9IHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBiZXN0Q29pbnM6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQ/LmJlc3RDb2lucykgPyBOdW1iZXIobG9hZGVkLmJlc3RDb2lucykgOiAwLFxuICAgICAgYmVzdElzc3VlOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkPy5iZXN0SXNzdWUpID8gTWF0aC5tYXgoMSwgTnVtYmVyKGxvYWRlZC5iZXN0SXNzdWUpKSA6IDEsXG4gICAgICB0b3RhbFB1Ymxpc2hlZDogTnVtYmVyLmlzRmluaXRlKGxvYWRlZD8udG90YWxQdWJsaXNoZWQpID8gTnVtYmVyKGxvYWRlZC50b3RhbFB1Ymxpc2hlZCkgOiAwLFxuICAgIH07XG4gICAgdGhpcy51cGRhdGVUaXRsZUJlc3RCYWRnZSgpO1xuXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIFtTQVZFX0tFWV06IHRoaXMuYnVpbGRTYXZlU25hcHNob3QoKSxcbiAgICAgIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTYXZlU25hcHNob3QoKTogU2F2ZURhdGEge1xuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgYmVzdENvaW5zOiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RDb2lucywgdGhpcy5jb2lucyksXG4gICAgICBiZXN0SXNzdWU6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdElzc3VlLCB0aGlzLmlzc3VlKSxcbiAgICAgIHRvdGFsUHVibGlzaGVkOiB0aGlzLnNhdmVEYXRhLnRvdGFsUHVibGlzaGVkLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RTYXZlKCk6IHZvaWQge1xuICAgIHRoaXMuc2F2ZURhdGEgPSB0aGlzLmJ1aWxkU2F2ZVNuYXBzaG90KCk7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuc2F2ZURhdGEpO1xuICAgIHRoaXMudXBkYXRlVGl0bGVCZXN0QmFkZ2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVGl0bGVCZXN0QmFkZ2UoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRpdGxlQmVzdEVsKSByZXR1cm47XG4gICAgaWYgKHRoaXMuc2F2ZURhdGEuYmVzdENvaW5zID4gMCkge1xuICAgICAgdGhpcy50aXRsZUJlc3RFbC50ZXh0Q29udGVudCA9IGBCRVNUIFJFQ09SRDogJHt0aGlzLnNhdmVEYXRhLmJlc3RDb2luc30gQ09JTlMgXHUyMDIyIElTU1VFICMke3RoaXMuc2F2ZURhdGEuYmVzdElzc3VlfWA7XG4gICAgICB0aGlzLnRpdGxlQmVzdEVsLmhpZGRlbiA9IGZhbHNlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdEVsLmhpZGRlbiA9IHRydWU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZERvbSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBjb25zdCBzdGVwMVRleHQgPSBpc1RvdWNoID8gJ1RhcCBvciBzd2lwZSBzaWduYWwgd29yZHMnIDogJ0NsaWNrIG9yIGRyYWcgYWNyb3NzIHNpZ25hbCB3b3Jkcyc7XG4gICAgY29uc3Qgc3RlcDJUZXh0ID0gaXNUb3VjaCA/ICdEcmFnIGNhcmQgKG9yIHRhcCBmcmFtZSkgdG8gc25hcCcgOiAnRHJhZyBjYXJkIG9udG8gaXRzIG1hdGNoaW5nIGZyYW1lJztcblxuICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICA8aGVhZGVyIGNsYXNzPVwiaHVkLWJhclwiIGlkPVwiaHVkLWJhclwiIGhpZGRlbj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1sZWZ0XCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cIm1hc3RoZWFkLXBpbGxcIj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwibWFzdGhlYWQtZG90XCI+PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtYXN0aGVhZC10aXRsZVwiPlNJR05BTCBXT1JEIFBSRVNTPC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJtYXN0aGVhZC1pc3N1ZVwiIGlkPVwiaHVkLWlzc3VlXCI+SVNTVUUgIzE8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLWNlbnRlclwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJkZWFkbGluZS1ib3hcIiBpZD1cImRlYWRsaW5lLWJveFwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImRlYWRsaW5lLXJvd1wiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImRlYWRsaW5lLWxhYmVsXCI+UFJFU1MgREVBRExJTkU8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGVhZGxpbmUtdGltZVwiIGlkPVwiaHVkLXRpbWVyXCI+MDE6MTY8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJkZWFkbGluZS10cmFja1wiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGVhZGxpbmUtZmlsbFwiIGlkPVwiaHVkLXRpbWVyLWZpbGxcIj48L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1yaWdodFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb2luLXBpbGxcIiBpZD1cImNvaW4tcGlsbFwiIGFyaWEtbGFiZWw9XCJDb2luc1wiPlxuICAgICAgICAgICAgPGltZyBzcmM9XCJhc3NldHMvc3ByaXRlcy9jb2luLnBuZ1wiIGFsdD1cIlwiIGNsYXNzPVwiY29pbi1pY29uXCIgLz5cbiAgICAgICAgICAgIDxzcGFuIGlkPVwiaHVkLWNvaW5zXCI+MDwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwibXV0ZS1idG5cIiBpZD1cImh1ZC1tdXRlXCIgdHlwZT1cImJ1dHRvblwiIGFyaWEtbGFiZWw9XCJUb2dnbGUgc291bmRcIiB0aXRsZT1cIk11dGUgLyBVbm11dGUgKE0pXCI+XHVEODNEXHVERDBBPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9oZWFkZXI+XG5cbiAgICAgIDxtYWluIGNsYXNzPVwid29ya3NwYWNlXCIgaWQ9XCJ3b3Jrc3BhY2VcIiBoaWRkZW4+XG4gICAgICAgIDxzZWN0aW9uIGNsYXNzPVwiY29udmV5b3ItY29sdW1uXCIgYXJpYS1sYWJlbD1cIkluY29taW5nIEFydGljbGVzIENvbnZleW9yXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImNvbnZleW9yLWhlYWRlclwiPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjb252ZXlvci10aXRsZVwiPklOQ09NSU5HIENPUFkgVFJBWTwvc3Bhbj5cbiAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwicXVldWUtYmFkZ2VcIiBpZD1cInF1ZXVlLWNvdW50XCI+NCBMRUZUPC9zcGFuPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJjb252ZXlvci1iZWx0XCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiYmVsdC1yb2xsZXJzXCI+PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwidHJheS1zbG90XCIgaWQ9XCJ0cmF5LXNsb3RcIj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJiZWx0LXJvbGxlcnNcIj48L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9zZWN0aW9uPlxuXG4gICAgICAgIDxzZWN0aW9uIGNsYXNzPVwic3ByZWFkLWNvbHVtblwiIGFyaWEtbGFiZWw9XCJEb3VibGUtUGFnZSBNYWdhemluZSBTcHJlYWRcIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWFnYXppbmUtc3ByZWFkXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3ByZWFkLXRvcGJhclwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNwcmVhZC1raWNrZXJcIj5LSURTIFNDSUVOQ0UgV0VFS0xZPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNwcmVhZC1pc3N1ZS1sYWJlbFwiIGlkPVwic3ByZWFkLWlzc3VlLWxhYmVsXCI+RE9VQkxFLVBBR0UgU1BSRUFEIFx1MjAyMiBJU1NVRSAjMTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzcHJlYWQtcGFnZXNcIj5QQUdFUyAxMlx1MjAxMzEzPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3ByZWFkLWdyaWRcIiBpZD1cInNwcmVhZC1ncmlkXCI+PC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3ByZWFkLXNwaW5lXCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImhpbnQtdG9hc3RcIiBpZD1cImhpbnQtdG9hc3RcIiBoaWRkZW4gcm9sZT1cInN0YXR1c1wiIGFyaWEtbGl2ZT1cInBvbGl0ZVwiPjwvZGl2PlxuICAgICAgICA8L3NlY3Rpb24+XG4gICAgICA8L21haW4+XG5cbiAgICAgIDxzZWN0aW9uIGNsYXNzPVwib3ZlcmxheSB0aXRsZS1vdmVybGF5XCIgaWQ9XCJ0aXRsZS1vdmVybGF5XCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJlZGl0b3JpYWwtY2FyZCB0aXRsZS1jYXJkXCI+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWtpY2tlclwiPktJRFMgU0NJRU5DRSBNQUdBWklORSBERVNLIFx1MjAyMiBHUkFERVMgM1x1MjAxMzU8L2Rpdj5cbiAgICAgICAgICA8aDEgY2xhc3M9XCJ0aXRsZS1oZWFkaW5nXCI+U0lHTkFMIFdPUkQgUFJFU1M8L2gxPlxuICAgICAgICAgIDxwIGNsYXNzPVwidGl0bGUtc3VidGl0bGVcIj5cbiAgICAgICAgICAgIEhpZ2hsaWdodCB0aGUgY2x1ZSB3b3JkcyBpbiBlYWNoIHNjaWVuY2UgYnJpZWYgYW5kIHNuYXAgaXQgaW50byB0aGUgbWF0Y2hpbmcgZ3JhcGhpYyBvcmdhbml6ZXIgYmVmb3JlIHRoZSBwcmVzcyBkZWFkbGluZSFcbiAgICAgICAgICA8L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLXN0ZXBzXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RlcC1jaGlwXCI+PHNwYW4gY2xhc3M9XCJzdGVwLW51bVwiPjE8L3NwYW4+PHNwYW4+JHtzdGVwMVRleHR9PC9zcGFuPjwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0ZXAtY2hpcFwiPjxzcGFuIGNsYXNzPVwic3RlcC1udW1cIj4yPC9zcGFuPjxzcGFuPiR7c3RlcDJUZXh0fTwvc3Bhbj48L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGVwLWNoaXAgYnJlYWtpbmctY2hpcFwiPjxzcGFuIGNsYXNzPVwic3RlcC1udW1cIj5cdTI2QTE8L3NwYW4+PHNwYW4+TGF0ZS1FZGl0aW9uIEJyaWVmcyA9IDJcdTAwRDcgQ29pbnMhPC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0aXRsZS1iZXN0XCIgaWQ9XCJ0aXRsZS1iZXN0XCIgaGlkZGVuPjwvZGl2PlxuICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJwcmltYXJ5LWN0YVwiIGlkPVwic3RhcnQtYnRuXCIgdHlwZT1cImJ1dHRvblwiPlNUQVJUIFBSRVNTPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9zZWN0aW9uPlxuXG4gICAgICA8c2VjdGlvbiBjbGFzcz1cIm92ZXJsYXkgZ2FtZW92ZXItb3ZlcmxheVwiIGlkPVwiZ2FtZW92ZXItb3ZlcmxheVwiIGhpZGRlbj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImVkaXRvcmlhbC1jYXJkIHN1bW1hcnktY2FyZFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LWtpY2tlclwiPkRFQURMSU5FIFJFQUNIRUQgXHUyMDIyIEVESVRJT04gV1JBUFBFRDwvZGl2PlxuICAgICAgICAgIDxoMiBjbGFzcz1cInN1bW1hcnktaGVhZGluZ1wiPlBSRVNTIFJVTiBDT01QTEVURSE8L2gyPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LXN0YXRzXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1ib3hcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LWxhYmVsXCI+VE9UQUwgQ09JTlM8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC12YWwgYWNjZW50LWdvbGRcIiBpZD1cInN1bS1jb2luc1wiPjA8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJveFwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtbGFiZWxcIj5JU1NVRVMgUFVCTElTSEVEPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtdmFsIGFjY2VudC1ncmVlblwiIGlkPVwic3VtLWlzc3Vlc1wiPjA8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJveFwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtbGFiZWxcIj5BUlRJQ0xFUyBQTEFDRUQ8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC12YWxcIiBpZD1cInN1bS1hcnRpY2xlc1wiPjA8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJveFwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtbGFiZWxcIj5TSUdOQUxTIEZPVU5EPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInN0YXQtdmFsIGFjY2VudC15ZWxsb3dcIiBpZD1cInN1bS1zaWduYWxzXCI+MDwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzdW1tYXJ5LWJlc3RcIiBpZD1cInN1bS1iZXN0XCI+QkVTVCBSRUNPUkQ6IDAgQ09JTlM8L2Rpdj5cbiAgICAgICAgICA8YnV0dG9uIGNsYXNzPVwicHJpbWFyeS1jdGFcIiBpZD1cInBsYXktYWdhaW4tYnRuXCIgdHlwZT1cImJ1dHRvblwiPlBMQVkgQUdBSU48L2J1dHRvbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICA8L3NlY3Rpb24+XG5cbiAgICAgIDxkaXYgY2xhc3M9XCJ2ZngtbGF5ZXJcIiBpZD1cInZmeC1sYXllclwiPlxuICAgICAgICA8aW1nIGlkPVwicHVibGlzaGVkLXN0YW1wLWltZ1wiIHNyYz1cImFzc2V0cy9zcHJpdGVzL3N0YW1wX3B1Ymxpc2hlZC5wbmdcIiBhbHQ9XCJQVUJMSVNIRUQhXCIgY2xhc3M9XCJwdWJsaXNoZWQtc3RhbXAtb3ZlcmxheVwiIGhpZGRlbiAvPlxuICAgICAgPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyN0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5ID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNnYW1lb3Zlci1vdmVybGF5JykhO1xuICAgIHRoaXMuaHVkQmFyID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNodWQtYmFyJykhO1xuICAgIHRoaXMud29ya3NwYWNlRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3dvcmtzcGFjZScpITtcbiAgICB0aGlzLmh1ZElzc3VlRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2h1ZC1pc3N1ZScpITtcbiAgICB0aGlzLmh1ZFRpbWVyRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2h1ZC10aW1lcicpITtcbiAgICB0aGlzLmh1ZFRpbWVyRmlsbEVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNodWQtdGltZXItZmlsbCcpITtcbiAgICB0aGlzLmh1ZENvaW5zRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2h1ZC1jb2lucycpITtcbiAgICB0aGlzLmh1ZE11dGVCdG4gPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2h1ZC1tdXRlJykhO1xuICAgIHRoaXMudGl0bGVCZXN0RWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3RpdGxlLWJlc3QnKSE7XG4gICAgdGhpcy50cmF5U2xvdEVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyN0cmF5LXNsb3QnKSE7XG4gICAgdGhpcy5xdWV1ZUNvdW50RWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3F1ZXVlLWNvdW50JykhO1xuICAgIHRoaXMuc3ByZWFkSXNzdWVMYWJlbEVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNzcHJlYWQtaXNzdWUtbGFiZWwnKSE7XG4gICAgdGhpcy5oaW50VG9hc3RFbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjaGludC10b2FzdCcpITtcbiAgICB0aGlzLnZmeExheWVyRWwgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3ZmeC1sYXllcicpITtcblxuICAgIC8vIEJ1aWxkIHRoZSA0IGdyYXBoaWMgb3JnYW5pemVyIGZyYW1lc1xuICAgIGNvbnN0IGdyaWQgPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3NwcmVhZC1ncmlkJykhO1xuICAgIGZvciAoY29uc3QgaWQgb2YgU1RSVUNUVVJFX09SREVSKSB7XG4gICAgICBjb25zdCBtZXRhID0gU1RSVUNUVVJFU1tpZF07XG4gICAgICBjb25zdCBmcmFtZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgZnJhbWUuY2xhc3NOYW1lID0gYG9yZ2FuaXplci1mcmFtZSBmcmFtZS0ke2lkfWA7XG4gICAgICBmcmFtZS5kYXRhc2V0LnN0cnVjdHVyZSA9IGlkO1xuICAgICAgZnJhbWUuc3R5bGUuc2V0UHJvcGVydHkoJy0tYWNjZW50JywgbWV0YS5hY2NlbnQpO1xuICAgICAgZnJhbWUuc3R5bGUuc2V0UHJvcGVydHkoJy0tYWNjZW50LWxpZ2h0JywgbWV0YS5hY2NlbnRMaWdodCk7XG4gICAgICBmcmFtZS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJmcmFtZS1oZWFkZXJcIj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImZyYW1lLXRpdGxlXCI+JHttZXRhLmxhYmVsfTwvc3Bhbj5cbiAgICAgICAgICA8c3BhbiBjbGFzcz1cImZyYW1lLWN1ZVwiPiR7bWV0YS5jdWV9PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImZyYW1lLWJvZHlcIiBkYXRhLWZyYW1lLWJvZHk9XCIke2lkfVwiPlxuICAgICAgICAgICR7Z2V0T3JnYW5pemVyU3ZnKGlkKX1cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZnJhbWUtZHJvcC1oaW50XCI+RHJvcCAke21ldGEuc2hvcnRMYWJlbH0gYXJ0aWNsZSBoZXJlPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgYDtcbiAgICAgIC8vIFRhcC10by1wbGFjZSBjb252ZW5pZW5jZSAoZXNwZWNpYWxseSBoZWxwZnVsIG9uIG1vYmlsZSBwaG9uZXMhKVxuICAgICAgZnJhbWUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuZHJhZ1N0YXRlKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0QWN0aXZlU25pcHBldCgpO1xuICAgICAgICBpZiAoIWFjdGl2ZSB8fCB0aGlzLnBsYWNlZE1hcFtpZF0pIHJldHVybjtcbiAgICAgICAgdGhpcy5hdHRlbXB0UGxhY2UoaWQsIGZyYW1lKTtcbiAgICAgIH0pO1xuICAgICAgZ3JpZC5hcHBlbmRDaGlsZChmcmFtZSk7XG4gICAgICB0aGlzLmZyYW1lRWxzLnNldChpZCwgZnJhbWUpO1xuICAgIH1cblxuICAgIC8vIEJ1dHRvbnNcbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcblxuICAgIGNvbnN0IHBsYXlBZ2FpbkJ0biA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjcGxheS1hZ2Fpbi1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICBwbGF5QWdhaW5CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcblxuICAgIHRoaXMuaHVkTXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmh1ZE11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRHbG9iYWxFdmVudHMoKTogdm9pZCB7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuaXNTd2lwaW5nSGlnaGxpZ2h0ID0gZmFsc2U7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuZHJhZ1N0YXRlICYmIGUucG9pbnRlcklkID09PSB0aGlzLmRyYWdTdGF0ZS5wb2ludGVySWQpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVEcmFnTW92ZShlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuZHJhZ1N0YXRlICYmIGUucG9pbnRlcklkID09PSB0aGlzLmRyYWdTdGF0ZS5wb2ludGVySWQpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVEcmFnRW5kKGUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuZHJhZ1N0YXRlICYmIGUucG9pbnRlcklkID09PSB0aGlzLmRyYWdTdGF0ZS5wb2ludGVySWQpIHtcbiAgICAgICAgdGhpcy5jYW5jZWxEcmFnKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuaHVkTXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoZS5rZXkpIC0gMTtcbiAgICAgICAgaWYgKGlkeCA+PSAwICYmIGlkeCA8IFNUUlVDVFVSRV9PUkRFUi5sZW5ndGgpIHtcbiAgICAgICAgICBjb25zdCB0YXJnZXRJZCA9IFNUUlVDVFVSRV9PUkRFUltpZHhdO1xuICAgICAgICAgIGNvbnN0IGZyYW1lID0gdGhpcy5mcmFtZUVscy5nZXQodGFyZ2V0SWQpO1xuICAgICAgICAgIGlmIChmcmFtZSkgdGhpcy5hdHRlbXB0UGxhY2UodGFyZ2V0SWQsIGZyYW1lKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmh1ZE11dGVCdG4udGV4dENvbnRlbnQgPSB0aGlzLnNvdW5kLmlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG5cbiAgICB0aGlzLmNvaW5zID0gMDtcbiAgICB0aGlzLmlzc3VlID0gMTtcbiAgICB0aGlzLmFydGljbGVzUGxhY2VkVG90YWwgPSAwO1xuICAgIHRoaXMuc2lnbmFsV29yZHNGb3VuZCA9IDA7XG4gICAgdGhpcy5icmVha2luZ1B1Ymxpc2hlZCA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMudXNlZElkcy5jbGVhcigpO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuaGlkZGVuID0gdHJ1ZTtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5oaWRkZW4gPSB0cnVlO1xuICAgIHRoaXMuaHVkQmFyLmhpZGRlbiA9IGZhbHNlO1xuICAgIHRoaXMud29ya3NwYWNlRWwuaGlkZGVuID0gZmFsc2U7XG5cbiAgICB0aGlzLnN0YXJ0SXNzdWUoMSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0SXNzdWUoaXNzdWVOdW06IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaXNzdWUgPSBpc3N1ZU51bTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnJvdW5kRHVyYXRpb24gPSBnZXRSb3VuZER1cmF0aW9uKGlzc3VlTnVtKTtcbiAgICB0aGlzLnRpbWVMZWZ0ID0gdGhpcy5yb3VuZER1cmF0aW9uO1xuICAgIHRoaXMubGFzdFdob2xlU2Vjb25kID0gTWF0aC5jZWlsKHRoaXMudGltZUxlZnQpO1xuICAgIHRoaXMucGxhY2VkTWFwID0ge307XG4gICAgdGhpcy5oaWRlSGludCgpO1xuXG4gICAgLy8gUGljayAxIHBhc3NhZ2UgcGVyIHN0cnVjdHVyZSAoNCB0b3RhbCBmb3IgdGhlIGRvdWJsZS1wYWdlIHNwcmVhZClcbiAgICBjb25zdCBwaWNrZWQ6IEFjdGl2ZVNuaXBwZXRbXSA9IFtdO1xuICAgIGNvbnN0IGJyZWFraW5nU2xvdEluZGV4ID0gaXNzdWVOdW0gPT09IDEgPyAyIDogTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNCk7XG4gICAgY29uc3Qgc2Vjb25kQnJlYWtpbmdTbG90ID0gaXNzdWVOdW0gPj0gMyA/IChicmVha2luZ1Nsb3RJbmRleCArIDIpICUgNCA6IC0xO1xuXG4gICAgY29uc3Qgb3JkZXIgPSBzaHVmZmxlKFNUUlVDVFVSRV9PUkRFUik7XG4gICAgb3JkZXIuZm9yRWFjaCgoc3RydWN0dXJlSWQsIGlkeCkgPT4ge1xuICAgICAgbGV0IHBvb2wgPSBQQVNTQUdFUy5maWx0ZXIoKHApID0+IHAuc3RydWN0dXJlID09PSBzdHJ1Y3R1cmVJZCAmJiAhdGhpcy51c2VkSWRzLmhhcyhwLmlkKSk7XG4gICAgICBpZiAocG9vbC5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmVzZXQgdXNlZCBwb29sIGZvciB0aGlzIHN0cnVjdHVyZVxuICAgICAgICBQQVNTQUdFUy5maWx0ZXIoKHApID0+IHAuc3RydWN0dXJlID09PSBzdHJ1Y3R1cmVJZCkuZm9yRWFjaCgocCkgPT4gdGhpcy51c2VkSWRzLmRlbGV0ZShwLmlkKSk7XG4gICAgICAgIHBvb2wgPSBQQVNTQUdFUy5maWx0ZXIoKHApID0+IHAuc3RydWN0dXJlID09PSBzdHJ1Y3R1cmVJZCk7XG4gICAgICB9XG4gICAgICBjb25zdCBjaG9zZW4gPSBwb29sW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHBvb2wubGVuZ3RoKV07XG4gICAgICB0aGlzLnVzZWRJZHMuYWRkKGNob3Nlbi5pZCk7XG5cbiAgICAgIHBpY2tlZC5wdXNoKHtcbiAgICAgICAgc25pcHBldDogY2hvc2VuLFxuICAgICAgICBpc0JyZWFraW5nOiBpZHggPT09IGJyZWFraW5nU2xvdEluZGV4IHx8IGlkeCA9PT0gc2Vjb25kQnJlYWtpbmdTbG90LFxuICAgICAgICBoaWdobGlnaHRlZFBocmFzZUluZGljZXM6IFtdLFxuICAgICAgICBwbGFjZWQ6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnF1ZXVlID0gcGlja2VkO1xuICAgIHRoaXMuYWN0aXZlSW5kZXggPSAwO1xuXG4gICAgdGhpcy5yZXNldEZyYW1lc1Zpc3VhbCgpO1xuICAgIHRoaXMucmVuZGVyQWN0aXZlQ2FyZCgpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG5cbiAgICBpZiAodGhpcy5xdWV1ZVswXT8uaXNCcmVha2luZykge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5QnJlYWtpbmcoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEFjdGl2ZVNuaXBwZXQoKTogQWN0aXZlU25pcHBldCB8IG51bGwge1xuICAgIGlmICh0aGlzLmFjdGl2ZUluZGV4IDwgMCB8fCB0aGlzLmFjdGl2ZUluZGV4ID49IHRoaXMucXVldWUubGVuZ3RoKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBpdGVtID0gdGhpcy5xdWV1ZVt0aGlzLmFjdGl2ZUluZGV4XTtcbiAgICByZXR1cm4gaXRlbSAmJiAhaXRlbS5wbGFjZWQgPyBpdGVtIDogbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRGcmFtZXNWaXN1YWwoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBpZCBvZiBTVFJVQ1RVUkVfT1JERVIpIHtcbiAgICAgIGNvbnN0IGZyYW1lID0gdGhpcy5mcmFtZUVscy5nZXQoaWQpO1xuICAgICAgaWYgKCFmcmFtZSkgY29udGludWU7XG4gICAgICBjb25zdCBtZXRhID0gU1RSVUNUVVJFU1tpZF07XG4gICAgICBmcmFtZS5jbGFzc0xpc3QucmVtb3ZlKCdmaWxsZWQnLCAnZHJvcC1ob3ZlcicsICd3cm9uZy1mbGFzaCcpO1xuICAgICAgY29uc3QgYm9keSA9IGZyYW1lLnF1ZXJ5U2VsZWN0b3IoYFtkYXRhLWZyYW1lLWJvZHk9XCIke2lkfVwiXWApIGFzIEhUTUxFbGVtZW50O1xuICAgICAgaWYgKGJvZHkpIHtcbiAgICAgICAgYm9keS5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgJHtnZXRPcmdhbml6ZXJTdmcoaWQpfVxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJmcmFtZS1kcm9wLWhpbnRcIj5Ecm9wICR7bWV0YS5zaG9ydExhYmVsfSBhcnRpY2xlIGhlcmU8L2Rpdj5cbiAgICAgICAgYDtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFjdGl2ZUNhcmQoKTogdm9pZCB7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5nZXRBY3RpdmVTbmlwcGV0KCk7XG4gICAgY29uc3QgcmVtYWluaW5nID0gdGhpcy5xdWV1ZS5maWx0ZXIoKHEpID0+ICFxLnBsYWNlZCkubGVuZ3RoO1xuICAgIHRoaXMucXVldWVDb3VudEVsLnRleHRDb250ZW50ID0gYCR7cmVtYWluaW5nfSBMRUZUYDtcblxuICAgIGlmICghYWN0aXZlKSB7XG4gICAgICB0aGlzLnRyYXlTbG90RWwuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwidHJheS1lbXB0eVwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ0cmF5LWVtcHR5LWljb25cIj5cdUQ4M0RcdURDRjA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidHJheS1lbXB0eS10ZXh0XCI+U1BSRUFEIFJFQURZIEZPUiBQUkVTUyE8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHsgc25pcHBldCwgaXNCcmVha2luZywgaGlnaGxpZ2h0ZWRQaHJhc2VJbmRpY2VzIH0gPSBhY3RpdmU7XG4gICAgY29uc3Qgc2VnbWVudHMgPSB0b2tlbml6ZVBhc3NhZ2Uoc25pcHBldCk7XG5cbiAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYXJ0aWNsZScpO1xuICAgIGNhcmQuY2xhc3NOYW1lID0gYHNuaXBwZXQtY2FyZCR7aXNCcmVha2luZyA/ICcgaXMtYnJlYWtpbmcnIDogJyd9YDtcbiAgICBjYXJkLmRhdGFzZXQuc25pcHBldElkID0gc25pcHBldC5pZDtcblxuICAgIGNvbnN0IGhlYWRlckJhbm5lciA9IGlzQnJlYWtpbmdcbiAgICAgID8gYDxkaXYgY2xhc3M9XCJicmVha2luZy1yaWJib25cIj5cdTI2QTEgTEFURSBFRElUSU9OIFx1MjAyMiBCUkVBS0lORyBORVdTIFx1MjAyMiAyXHUwMEQ3IENPSU5TPC9kaXY+YFxuICAgICAgOiAnJztcblxuICAgIGNvbnN0IHRva2Vuc0h0bWwgPSBzZWdtZW50c1xuICAgICAgLm1hcCgoc2VnLCBpKSA9PiB7XG4gICAgICAgIGlmICghc2VnLmlzV29yZCkgcmV0dXJuIHNlZy50ZXh0O1xuICAgICAgICBjb25zdCBpc0hpdCA9IHNlZy5waHJhc2VJbmRleCA+PSAwICYmIGhpZ2hsaWdodGVkUGhyYXNlSW5kaWNlcy5pbmNsdWRlcyhzZWcucGhyYXNlSW5kZXgpO1xuICAgICAgICByZXR1cm4gYDxzcGFuIGNsYXNzPVwid29yZC10b2tlbiR7aXNIaXQgPyAnIGlzLWhpZ2hsaWdodGVkJyA6ICcnfVwiIGRhdGEtc2VnPVwiJHtpfVwiIGRhdGEtcGhyYXNlPVwiJHtzZWcucGhyYXNlSW5kZXh9XCI+JHtzZWcudGV4dH08L3NwYW4+YDtcbiAgICAgIH0pXG4gICAgICAuam9pbignJyk7XG5cbiAgICBjb25zdCBoYXNTaWduYWwgPSBoaWdobGlnaHRlZFBocmFzZUluZGljZXMubGVuZ3RoID4gMDtcbiAgICBjb25zdCBwcm9tcHRUZXh0ID0gaGFzU2lnbmFsXG4gICAgICA/IGBcdTI3MTMgJHtoaWdobGlnaHRlZFBocmFzZUluZGljZXMubGVuZ3RofS8ke3NuaXBwZXQuc2lnbmFsUGhyYXNlcy5sZW5ndGh9IHNpZ25hbCBoaWdobGlnaHRlZCBcdTIwMTQgZHJhZyBjYXJkIHRvIHNwcmVhZCFgXG4gICAgICA6ICdcdUQ4M0RcdUREOEQgVGFwIG9yIHN3aXBlIHNpZ25hbCB3b3JkcywgdGhlbiBkcmFnIGNhcmQgXHUyMTkyJztcblxuICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgJHtoZWFkZXJCYW5uZXJ9XG4gICAgICA8ZGl2IGNsYXNzPVwiY2FyZC1kcmFnLWJhclwiIGRhdGEtZHJhZy1oYW5kbGU9XCJ0cnVlXCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC1jYXRcIj4ke3NuaXBwZXQuY2F0ZWdvcnl9PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImRyYWctcGlsbFwiPlx1MjYzMCBEUkFHIFRPIFNQUkVBRDwvc3Bhbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGgzIGNsYXNzPVwiY2FyZC10aXRsZVwiIGRhdGEtZHJhZy1oYW5kbGU9XCJ0cnVlXCI+JHtzbmlwcGV0LnRpdGxlfTwvaDM+XG4gICAgICA8cCBjbGFzcz1cImNhcmQtcGFzc2FnZVwiIGlkPVwiYWN0aXZlLXBhc3NhZ2VcIj4ke3Rva2Vuc0h0bWx9PC9wPlxuICAgICAgPGRpdiBjbGFzcz1cImNhcmQtZm9vdGVyJHtoYXNTaWduYWwgPyAnIHJlYWR5JyA6ICcnfVwiIGlkPVwiY2FyZC1mb290ZXJcIiBkYXRhLWRyYWctaGFuZGxlPVwidHJ1ZVwiPlxuICAgICAgICAke3Byb21wdFRleHR9XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgLy8gV29yZCBoaWdobGlnaHRpbmcgbGlzdGVuZXJzIChjbGljay90YXAgT1IgZHJhZy1zd2lwZSBhY3Jvc3Mgd29yZHMpXG4gICAgY29uc3QgcGFzc2FnZUVsID0gY2FyZC5xdWVyeVNlbGVjdG9yKCcjYWN0aXZlLXBhc3NhZ2UnKSBhcyBIVE1MRWxlbWVudDtcbiAgICBjb25zdCBoYW5kbGVUb2tlbkludGVyYWN0ID0gKHRhcmdldDogRXZlbnRUYXJnZXQgfCBudWxsKSA9PiB7XG4gICAgICBpZiAoISh0YXJnZXQgaW5zdGFuY2VvZiBIVE1MRWxlbWVudCkpIHJldHVybjtcbiAgICAgIGNvbnN0IHRva2VuID0gdGFyZ2V0LmNsb3Nlc3QoJy53b3JkLXRva2VuJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKCF0b2tlbikgcmV0dXJuO1xuICAgICAgY29uc3QgcGhyYXNlSWR4ID0gTnVtYmVyKHRva2VuLmRhdGFzZXQucGhyYXNlKTtcbiAgICAgIGlmIChwaHJhc2VJZHggPj0gMCkge1xuICAgICAgICB0aGlzLmhpZ2hsaWdodFNpZ25hbFBocmFzZShhY3RpdmUsIHBocmFzZUlkeCwgdG9rZW4sIGNhcmQpO1xuICAgICAgfSBlbHNlIGlmICghdG9rZW4uY2xhc3NMaXN0LmNvbnRhaW5zKCdzb2Z0LW1pc3MnKSkge1xuICAgICAgICB0b2tlbi5jbGFzc0xpc3QuYWRkKCdzb2Z0LW1pc3MnKTtcbiAgICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4gdG9rZW4uY2xhc3NMaXN0LnJlbW92ZSgnc29mdC1taXNzJyksIDQyMCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIHBhc3NhZ2VFbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBlLnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5pc1N3aXBpbmdIaWdobGlnaHQgPSB0cnVlO1xuICAgICAgaGFuZGxlVG9rZW5JbnRlcmFjdChlLnRhcmdldCk7XG4gICAgfSk7XG5cbiAgICBwYXNzYWdlRWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzU3dpcGluZ0hpZ2hsaWdodCkgcmV0dXJuO1xuICAgICAgY29uc3QgZWwgPSBkb2N1bWVudC5lbGVtZW50RnJvbVBvaW50KGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIGhhbmRsZVRva2VuSW50ZXJhY3QoZWwpO1xuICAgIH0pO1xuXG4gICAgLy8gRHJhZy1hbmQtZHJvcCBsaXN0ZW5lcnMgb24gZHJhZyBiYXIsIHRpdGxlLCBmb290ZXIsIG9yIGNhcmQgYm9yZGVyXG4gICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoKGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50KT8uY2xvc2VzdCgnI2FjdGl2ZS1wYXNzYWdlJykpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnN0YXJ0RHJhZyhlLCBjYXJkKTtcbiAgICB9KTtcblxuICAgIHRoaXMudHJheVNsb3RFbC5pbm5lckhUTUwgPSAnJztcbiAgICB0aGlzLnRyYXlTbG90RWwuYXBwZW5kQ2hpbGQoY2FyZCk7XG5cbiAgICAvLyBTdWJ0bGUgc2xpZGUtaW4gYW5pbWF0aW9uIGZyb20gY29udmV5b3JcbiAgICBjYXJkLmNsYXNzTGlzdC5hZGQoJ2NhcmQtZW50ZXInKTtcbiAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiBjYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2NhcmQtZW50ZXInKSwgMjYwKTtcbiAgfVxuXG4gIHByaXZhdGUgaGlnaGxpZ2h0U2lnbmFsUGhyYXNlKFxuICAgIGFjdGl2ZTogQWN0aXZlU25pcHBldCxcbiAgICBwaHJhc2VJZHg6IG51bWJlcixcbiAgICB0b2tlbkVsOiBIVE1MRWxlbWVudCxcbiAgICBjYXJkRWw6IEhUTUxFbGVtZW50XG4gICk6IHZvaWQge1xuICAgIGlmIChhY3RpdmUuaGlnaGxpZ2h0ZWRQaHJhc2VJbmRpY2VzLmluY2x1ZGVzKHBocmFzZUlkeCkpIHJldHVybjtcblxuICAgIGFjdGl2ZS5oaWdobGlnaHRlZFBocmFzZUluZGljZXMucHVzaChwaHJhc2VJZHgpO1xuICAgIHRoaXMuc2lnbmFsV29yZHNGb3VuZCsrO1xuXG4gICAgY29uc3QgYm9udXMgPSBhY3RpdmUuaXNCcmVha2luZyA/IDEwIDogNTtcbiAgICB0aGlzLmFkZENvaW5zKGJvbnVzKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlIaWdobGlnaHQoKTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdoaWdobGlnaHRQb3AnKTtcblxuICAgIC8vIEhpZ2hsaWdodCBtYXRjaGluZyB0b2tlbihzKVxuICAgIGNhcmRFbFxuICAgICAgLnF1ZXJ5U2VsZWN0b3JBbGwoYC53b3JkLXRva2VuW2RhdGEtcGhyYXNlPVwiJHtwaHJhc2VJZHh9XCJdYClcbiAgICAgIC5mb3JFYWNoKChlbCkgPT4gZWwuY2xhc3NMaXN0LmFkZCgnaXMtaGlnaGxpZ2h0ZWQnKSk7XG5cbiAgICAvLyBUaW55IGZsb2F0aW5nICs1IHBvcFxuICAgIGNvbnN0IHBvcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICBwb3AuY2xhc3NOYW1lID0gJ3NpZ25hbC1wb3AnO1xuICAgIHBvcC50ZXh0Q29udGVudCA9IGArJHtib251c31gO1xuICAgIHRva2VuRWwuYXBwZW5kQ2hpbGQocG9wKTtcbiAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiBwb3AucmVtb3ZlKCksIDY1MCk7XG5cbiAgICBjb25zdCBmb290ZXIgPSBjYXJkRWwucXVlcnlTZWxlY3RvcignI2NhcmQtZm9vdGVyJyk7XG4gICAgaWYgKGZvb3Rlcikge1xuICAgICAgZm9vdGVyLmNsYXNzTGlzdC5hZGQoJ3JlYWR5Jyk7XG4gICAgICBmb290ZXIudGV4dENvbnRlbnQgPSBgXHUyNzEzICR7YWN0aXZlLmhpZ2hsaWdodGVkUGhyYXNlSW5kaWNlcy5sZW5ndGh9LyR7YWN0aXZlLnNuaXBwZXQuc2lnbmFsUGhyYXNlcy5sZW5ndGh9IHNpZ25hbCBoaWdobGlnaHRlZCBcdTIwMTQgZHJhZyBjYXJkIHRvIHNwcmVhZCFgO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnREcmFnKGU6IFBvaW50ZXJFdmVudCwgY2FyZEVsOiBIVE1MRWxlbWVudCk6IHZvaWQge1xuICAgIHRoaXMuc291bmQucGxheVBpY2t1cCgpO1xuICAgIGNvbnN0IHJlY3QgPSBjYXJkRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgZ2hvc3QgPSBjYXJkRWwuY2xvbmVOb2RlKHRydWUpIGFzIEhUTUxFbGVtZW50O1xuICAgIGdob3N0LmNsYXNzTmFtZSA9IGAke2NhcmRFbC5jbGFzc05hbWV9IGRyYWctZ2hvc3RgO1xuICAgIGdob3N0LnN0eWxlLndpZHRoID0gYCR7cmVjdC53aWR0aH1weGA7XG4gICAgZ2hvc3Quc3R5bGUubGVmdCA9IGAke3JlY3QubGVmdH1weGA7XG4gICAgZ2hvc3Quc3R5bGUudG9wID0gYCR7cmVjdC50b3B9cHhgO1xuICAgIGRvY3VtZW50LmJvZHkuYXBwZW5kQ2hpbGQoZ2hvc3QpO1xuXG4gICAgY2FyZEVsLmNsYXNzTGlzdC5hZGQoJ2lzLWRyYWdnaW5nLXNvdXJjZScpO1xuXG4gICAgdGhpcy5kcmFnU3RhdGUgPSB7XG4gICAgICBwb2ludGVySWQ6IGUucG9pbnRlcklkLFxuICAgICAgY2FyZEVsLFxuICAgICAgZ2hvc3RFbDogZ2hvc3QsXG4gICAgICBvZmZzZXRYOiBlLmNsaWVudFggLSByZWN0LmxlZnQsXG4gICAgICBvZmZzZXRZOiBlLmNsaWVudFkgLSByZWN0LnRvcCxcbiAgICAgIGhvdmVyZWRTdHJ1Y3R1cmU6IG51bGwsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlRHJhZ01vdmUoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdTdGF0ZSkgcmV0dXJuO1xuICAgIGNvbnN0IHsgZ2hvc3RFbCwgb2Zmc2V0WCwgb2Zmc2V0WSB9ID0gdGhpcy5kcmFnU3RhdGU7XG4gICAgZ2hvc3RFbC5zdHlsZS5sZWZ0ID0gYCR7ZS5jbGllbnRYIC0gb2Zmc2V0WH1weGA7XG4gICAgZ2hvc3RFbC5zdHlsZS50b3AgPSBgJHtlLmNsaWVudFkgLSBvZmZzZXRZfXB4YDtcblxuICAgIC8vIEhpdC10ZXN0IG9yZ2FuaXplciBmcmFtZXNcbiAgICBsZXQgZm91bmQ6IFN0cnVjdHVyZUlkIHwgbnVsbCA9IG51bGw7XG4gICAgZm9yIChjb25zdCBbaWQsIGZyYW1lXSBvZiB0aGlzLmZyYW1lRWxzLmVudHJpZXMoKSkge1xuICAgICAgaWYgKHRoaXMucGxhY2VkTWFwW2lkXSkge1xuICAgICAgICBmcmFtZS5jbGFzc0xpc3QucmVtb3ZlKCdkcm9wLWhvdmVyJyk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgciA9IGZyYW1lLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3QgaW5zaWRlID0gZS5jbGllbnRYID49IHIubGVmdCAmJiBlLmNsaWVudFggPD0gci5yaWdodCAmJiBlLmNsaWVudFkgPj0gci50b3AgJiYgZS5jbGllbnRZIDw9IHIuYm90dG9tO1xuICAgICAgZnJhbWUuY2xhc3NMaXN0LnRvZ2dsZSgnZHJvcC1ob3ZlcicsIGluc2lkZSk7XG4gICAgICBpZiAoaW5zaWRlKSBmb3VuZCA9IGlkO1xuICAgIH1cbiAgICB0aGlzLmRyYWdTdGF0ZS5ob3ZlcmVkU3RydWN0dXJlID0gZm91bmQ7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZURyYWdFbmQoX2U6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnU3RhdGUpIHJldHVybjtcbiAgICBjb25zdCB7IGNhcmRFbCwgZ2hvc3RFbCwgaG92ZXJlZFN0cnVjdHVyZSB9ID0gdGhpcy5kcmFnU3RhdGU7XG4gICAgdGhpcy5kcmFnU3RhdGUgPSBudWxsO1xuXG4gICAgZm9yIChjb25zdCBmcmFtZSBvZiB0aGlzLmZyYW1lRWxzLnZhbHVlcygpKSB7XG4gICAgICBmcmFtZS5jbGFzc0xpc3QucmVtb3ZlKCdkcm9wLWhvdmVyJyk7XG4gICAgfVxuICAgIGdob3N0RWwucmVtb3ZlKCk7XG4gICAgY2FyZEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2lzLWRyYWdnaW5nLXNvdXJjZScpO1xuXG4gICAgaWYgKGhvdmVyZWRTdHJ1Y3R1cmUpIHtcbiAgICAgIGNvbnN0IGZyYW1lID0gdGhpcy5mcmFtZUVscy5nZXQoaG92ZXJlZFN0cnVjdHVyZSk7XG4gICAgICBpZiAoZnJhbWUpIHtcbiAgICAgICAgdGhpcy5hdHRlbXB0UGxhY2UoaG92ZXJlZFN0cnVjdHVyZSwgZnJhbWUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2FuY2VsRHJhZygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZHJhZ1N0YXRlKSByZXR1cm47XG4gICAgdGhpcy5kcmFnU3RhdGUuZ2hvc3RFbC5yZW1vdmUoKTtcbiAgICB0aGlzLmRyYWdTdGF0ZS5jYXJkRWwuY2xhc3NMaXN0LnJlbW92ZSgnaXMtZHJhZ2dpbmctc291cmNlJyk7XG4gICAgZm9yIChjb25zdCBmcmFtZSBvZiB0aGlzLmZyYW1lRWxzLnZhbHVlcygpKSB7XG4gICAgICBmcmFtZS5jbGFzc0xpc3QucmVtb3ZlKCdkcm9wLWhvdmVyJyk7XG4gICAgfVxuICAgIHRoaXMuZHJhZ1N0YXRlID0gbnVsbDtcbiAgfVxuXG4gIGF0dGVtcHRQbGFjZSh0YXJnZXRTdHJ1Y3R1cmU6IFN0cnVjdHVyZUlkLCBmcmFtZUVsPzogSFRNTEVsZW1lbnQpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0QWN0aXZlU25pcHBldCgpO1xuICAgIGlmICghYWN0aXZlKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMucGxhY2VkTWFwW3RhcmdldFN0cnVjdHVyZV0pIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IGZyYW1lID0gZnJhbWVFbCA/PyB0aGlzLmZyYW1lRWxzLmdldCh0YXJnZXRTdHJ1Y3R1cmUpO1xuXG4gICAgaWYgKGFjdGl2ZS5zbmlwcGV0LnN0cnVjdHVyZSA9PT0gdGFyZ2V0U3RydWN0dXJlKSB7XG4gICAgICAvLyBDT1JSRUNUIEZSQU1FIVxuICAgICAgYWN0aXZlLnBsYWNlZCA9IHRydWU7XG4gICAgICB0aGlzLnBsYWNlZE1hcFt0YXJnZXRTdHJ1Y3R1cmVdID0gYWN0aXZlO1xuICAgICAgdGhpcy5hcnRpY2xlc1BsYWNlZFRvdGFsKys7XG4gICAgICB0aGlzLnN0cmVhaysrO1xuICAgICAgaWYgKGFjdGl2ZS5pc0JyZWFraW5nKSB0aGlzLmJyZWFraW5nUHVibGlzaGVkKys7XG5cbiAgICAgIC8vIEF1dG8tbWFyayBhbnkgbWlzc2VkIHNpZ25hbCBwaHJhc2VzIGZvciB2aXN1YWwgY2xhcml0eSBvbiB0aGUgcHVibGlzaGVkIHNwcmVhZFxuICAgICAgY29uc3QgYmFzZUNvaW5zID0gYWN0aXZlLmlzQnJlYWtpbmcgPyA1MCA6IDI1O1xuICAgICAgY29uc3Qgc2lnbmFsQm9udXMgPSBhY3RpdmUuaGlnaGxpZ2h0ZWRQaHJhc2VJbmRpY2VzLmxlbmd0aCA+IDAgPyAoYWN0aXZlLmlzQnJlYWtpbmcgPyAyMCA6IDEwKSA6IDA7XG4gICAgICBjb25zdCBnYWluZWQgPSBiYXNlQ29pbnMgKyBzaWduYWxCb251cztcbiAgICAgIHRoaXMuYWRkQ29pbnMoZ2FpbmVkKTtcblxuICAgICAgdGhpcy5zb3VuZC5wbGF5U25hcCgpO1xuICAgICAgdGhpcy5oaWRlSGludCgpO1xuXG4gICAgICBpZiAoZnJhbWUpIHtcbiAgICAgICAgdGhpcy5maWxsRnJhbWVXaXRoQXJ0aWNsZShmcmFtZSwgYWN0aXZlLCBnYWluZWQpO1xuICAgICAgICBjb25zdCByID0gZnJhbWUuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgIGNvbnN0IGN4ID0gci5sZWZ0ICsgci53aWR0aCAqIDAuNTtcbiAgICAgICAgY29uc3QgY3kgPSByLnRvcCArIHIuaGVpZ2h0ICogMC41O1xuICAgICAgICBjb25zdCBueCA9IGN4IC8gTWF0aC5tYXgod2luZG93LmlubmVyV2lkdGgsIDEpO1xuICAgICAgICBjb25zdCBueSA9IGN5IC8gTWF0aC5tYXgod2luZG93LmlubmVySGVpZ2h0LCAxKTtcbiAgICAgICAgdGhpcy5idXMuZW1pdCgnc25hcEJ1cnN0JywgbngsIG55LCBTVFJVQ1RVUkVTW3RhcmdldFN0cnVjdHVyZV0uYWNjZW50KTtcbiAgICAgICAgdGhpcy5idXMuZW1pdCgnY29pbkZseScsIGFjdGl2ZS5pc0JyZWFraW5nID8gNiA6IDMsIG54LCBueSk7XG4gICAgICAgIHRoaXMuc3Bhd25Eb21Db2lucyhhY3RpdmUuaXNCcmVha2luZyA/IDYgOiAzLCBjeCwgY3kpO1xuICAgICAgfVxuXG4gICAgICAvLyBBZHZhbmNlIHRvIG5leHQgc25pcHBldCBvciBwdWJsaXNoIHNwcmVhZFxuICAgICAgdGhpcy5hY3RpdmVJbmRleCsrO1xuICAgICAgY29uc3QgYWxsUGxhY2VkID0gT2JqZWN0LmtleXModGhpcy5wbGFjZWRNYXApLmxlbmd0aCA+PSBTVFJVQ1RVUkVfT1JERVIubGVuZ3RoO1xuICAgICAgaWYgKGFsbFBsYWNlZCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJQdWJsaXNoU3ByZWFkKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnJlbmRlckFjdGl2ZUNhcmQoKTtcbiAgICAgICAgY29uc3QgbmV4dCA9IHRoaXMuZ2V0QWN0aXZlU25pcHBldCgpO1xuICAgICAgICBpZiAobmV4dD8uaXNCcmVha2luZykge1xuICAgICAgICAgIHRoaXMuc291bmQucGxheUJyZWFraW5nKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gV1JPTkcgRlJBTUUgLT4gSW5zdGFudCBib3VuY2UtYmFjayArIGdlbnRsZSBjb3JyZWN0aW9uIGhpbnQhXG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlCb3VuY2UoKTtcblxuICAgICAgaWYgKGZyYW1lKSB7XG4gICAgICAgIGZyYW1lLmNsYXNzTGlzdC5yZW1vdmUoJ3dyb25nLWZsYXNoJyk7XG4gICAgICAgIHZvaWQgZnJhbWUub2Zmc2V0V2lkdGg7XG4gICAgICAgIGZyYW1lLmNsYXNzTGlzdC5hZGQoJ3dyb25nLWZsYXNoJyk7XG4gICAgICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IGZyYW1lLmNsYXNzTGlzdC5yZW1vdmUoJ3dyb25nLWZsYXNoJyksIDQ1MCk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGFjdGl2ZUNhcmQgPSB0aGlzLnRyYXlTbG90RWwucXVlcnlTZWxlY3RvcignLnNuaXBwZXQtY2FyZCcpO1xuICAgICAgaWYgKGFjdGl2ZUNhcmQpIHtcbiAgICAgICAgYWN0aXZlQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdib3VuY2UtYmFjaycpO1xuICAgICAgICB2b2lkIChhY3RpdmVDYXJkIGFzIEhUTUxFbGVtZW50KS5vZmZzZXRXaWR0aDtcbiAgICAgICAgYWN0aXZlQ2FyZC5jbGFzc0xpc3QuYWRkKCdib3VuY2UtYmFjaycpO1xuICAgICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiBhY3RpdmVDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2JvdW5jZS1iYWNrJyksIDQ4MCk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc2hvd0hpbnQoYFx1RDgzRFx1RENBMSAke2FjdGl2ZS5zbmlwcGV0LmhpbnR9YCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaWxsRnJhbWVXaXRoQXJ0aWNsZShmcmFtZTogSFRNTEVsZW1lbnQsIGFjdGl2ZTogQWN0aXZlU25pcHBldCwgZ2FpbmVkQ29pbnM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGlkID0gYWN0aXZlLnNuaXBwZXQuc3RydWN0dXJlO1xuICAgIGZyYW1lLmNsYXNzTGlzdC5hZGQoJ2ZpbGxlZCcpO1xuICAgIGNvbnN0IGJvZHkgPSBmcmFtZS5xdWVyeVNlbGVjdG9yKGBbZGF0YS1mcmFtZS1ib2R5PVwiJHtpZH1cIl1gKSBhcyBIVE1MRWxlbWVudDtcbiAgICBpZiAoIWJvZHkpIHJldHVybjtcblxuICAgIGNvbnN0IHNlZ21lbnRzID0gdG9rZW5pemVQYXNzYWdlKGFjdGl2ZS5zbmlwcGV0KTtcbiAgICBjb25zdCBwcmV2aWV3SHRtbCA9IHNlZ21lbnRzXG4gICAgICAubWFwKChzZWcpID0+XG4gICAgICAgIHNlZy5waHJhc2VJbmRleCA+PSAwID8gYDxtYXJrIGNsYXNzPVwibWluaS1tYXJrXCI+JHtzZWcudGV4dH08L21hcms+YCA6IHNlZy50ZXh0XG4gICAgICApXG4gICAgICAuam9pbignJyk7XG5cbiAgICBib2R5LmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJwbGFjZWQtYXJ0aWNsZVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwicGxhY2VkLXRvcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwicGxhY2VkLXRpdGxlXCI+JHthY3RpdmUuc25pcHBldC50aXRsZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJwbGFjZWQtYmFkZ2VcIj4ke2FjdGl2ZS5pc0JyZWFraW5nID8gJ1x1MjZBMSAyXHUwMEQ3ICcgOiAnJ30rJHtnYWluZWRDb2luc308L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8cCBjbGFzcz1cInBsYWNlZC1jb3B5XCI+JHtwcmV2aWV3SHRtbH08L3A+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyUHVibGlzaFNwcmVhZCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwdWJsaXNoaW5nJztcbiAgICB0aGlzLnB1Ymxpc2hpbmdUaW1lciA9IDEuNjU7XG4gICAgdGhpcy5zYXZlRGF0YS50b3RhbFB1Ymxpc2hlZCsrO1xuXG4gICAgY29uc3QgaGFkQnJlYWtpbmcgPSB0aGlzLnF1ZXVlLnNvbWUoKHEpID0+IHEuaXNCcmVha2luZyk7XG4gICAgY29uc3Qgc3ByZWFkQm9udXMgPSA0MCArIHRoaXMuaXNzdWUgKiAxMDtcbiAgICB0aGlzLmFkZENvaW5zKHNwcmVhZEJvbnVzKTtcbiAgICB0aGlzLnBlcnNpc3RTYXZlKCk7XG5cbiAgICB0aGlzLnJlbmRlckFjdGl2ZUNhcmQoKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlTdGFtcCgpO1xuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHRoaXMuc291bmQucGxheUNvaW5zKCksIDE2MCk7XG4gICAgdGhpcy5idXMuZW1pdCgnc3RhbXBTbGFtJywgaGFkQnJlYWtpbmcpO1xuICAgIHRoaXMuc3Bhd25Eb21TdGFtcFNsYW0oaGFkQnJlYWtpbmcpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkRvbVN0YW1wU2xhbShoYWRCcmVha2luZzogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHNwcmVhZEVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJy5tYWdhemluZS1zcHJlYWQnKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgY29uc3QgcmVjdCA9IHNwcmVhZEVsPy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCBjeCA9IHJlY3QgPyByZWN0LmxlZnQgKyByZWN0LndpZHRoICogMC41IDogd2luZG93LmlubmVyV2lkdGggKiAwLjY0O1xuICAgIGNvbnN0IGN5ID0gcmVjdCA/IHJlY3QudG9wICsgcmVjdC5oZWlnaHQgKiAwLjUyIDogd2luZG93LmlubmVySGVpZ2h0ICogMC41NDtcblxuICAgIGNvbnN0IHN0YW1wID0gdGhpcy52ZnhMYXllckVsLnF1ZXJ5U2VsZWN0b3IoJyNwdWJsaXNoZWQtc3RhbXAtaW1nJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgIGlmIChzdGFtcCkge1xuICAgICAgc3RhbXAuaGlkZGVuID0gZmFsc2U7XG4gICAgICBzdGFtcC5zdHlsZS5sZWZ0ID0gYCR7Y3h9cHhgO1xuICAgICAgc3RhbXAuc3R5bGUudG9wID0gYCR7Y3l9cHhgO1xuICAgICAgc3RhbXAuY2xhc3NMaXN0LnJlbW92ZSgnaXMtc2xhbW1pbmcnKTtcbiAgICAgIHZvaWQgc3RhbXAub2Zmc2V0V2lkdGg7XG4gICAgICBzdGFtcC5jbGFzc0xpc3QuYWRkKCdpcy1zbGFtbWluZycpO1xuICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICBzdGFtcC5oaWRkZW4gPSB0cnVlO1xuICAgICAgICBzdGFtcC5jbGFzc0xpc3QucmVtb3ZlKCdpcy1zbGFtbWluZycpO1xuICAgICAgfSwgMTU4MCk7XG4gICAgfVxuXG4gICAgLy8gRGVzayB0aHVtcCBzaGFrZSByaWdodCB3aGVuIHN0YW1wIGltcGFjdHMgKH4xNTBtcylcbiAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLndvcmtzcGFjZUVsLmNsYXNzTGlzdC5yZW1vdmUoJ2Rlc2stdGh1bXAnKTtcbiAgICAgIHZvaWQgdGhpcy53b3Jrc3BhY2VFbC5vZmZzZXRXaWR0aDtcbiAgICAgIHRoaXMud29ya3NwYWNlRWwuY2xhc3NMaXN0LmFkZCgnZGVzay10aHVtcCcpO1xuICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4gdGhpcy53b3Jrc3BhY2VFbC5jbGFzc0xpc3QucmVtb3ZlKCdkZXNrLXRodW1wJyksIDMwMCk7XG4gICAgICB0aGlzLnNwYXduRG9tQ29pbnMoaGFkQnJlYWtpbmcgPyAxMCA6IDcsIGN4LCBjeSk7XG4gICAgfSwgMTUwKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Eb21Db2lucyhjb3VudDogbnVtYmVyLCBzdGFydFg6IG51bWJlciwgc3RhcnRZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb2luUGlsbCA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjY29pbi1waWxsJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgIGNvbnN0IHRhcmdldFJlY3QgPSBjb2luUGlsbD8uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgdHggPSB0YXJnZXRSZWN0ID8gdGFyZ2V0UmVjdC5sZWZ0ICsgdGFyZ2V0UmVjdC53aWR0aCAqIDAuNSA6IHdpbmRvdy5pbm5lcldpZHRoIC0gMTMwO1xuICAgIGNvbnN0IHR5ID0gdGFyZ2V0UmVjdCA/IHRhcmdldFJlY3QudG9wICsgdGFyZ2V0UmVjdC5oZWlnaHQgKiAwLjUgOiAyODtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgY29pbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2ltZycpO1xuICAgICAgY29pbi5zcmMgPSAnYXNzZXRzL3Nwcml0ZXMvY29pbi5wbmcnO1xuICAgICAgY29pbi5hbHQgPSAnJztcbiAgICAgIGNvaW4uY2xhc3NOYW1lID0gJ2ZseWluZy1jb2luJztcbiAgICAgIGNvbnN0IGppdHRlclggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2NDtcbiAgICAgIGNvbnN0IGppdHRlclkgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0NDtcbiAgICAgIGNvbnN0IHN4ID0gc3RhcnRYICsgaml0dGVyWDtcbiAgICAgIGNvbnN0IHN5ID0gc3RhcnRZICsgaml0dGVyWTtcbiAgICAgIGNvaW4uc3R5bGUubGVmdCA9IGAke3N4IC0gMTR9cHhgO1xuICAgICAgY29pbi5zdHlsZS50b3AgPSBgJHtzeSAtIDE0fXB4YDtcbiAgICAgIHRoaXMudmZ4TGF5ZXJFbC5hcHBlbmRDaGlsZChjb2luKTtcblxuICAgICAgY29uc3QgZHggPSB0eCAtIHN4O1xuICAgICAgY29uc3QgZHkgPSB0eSAtIHN5O1xuICAgICAgY29uc3QgZGVsYXkgPSBpICogNTA7XG5cbiAgICAgIGlmICh0eXBlb2YgY29pbi5hbmltYXRlID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGNvaW4uYW5pbWF0ZShcbiAgICAgICAgICBbXG4gICAgICAgICAgICB7IHRyYW5zZm9ybTogJ3RyYW5zbGF0ZSgwcHgsIDBweCkgc2NhbGUoMC41KSByb3RhdGUoMGRlZyknLCBvcGFjaXR5OiAwLjkgfSxcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgdHJhbnNmb3JtOiBgdHJhbnNsYXRlKCR7ZHggKiAwLjQ1fXB4LCAke2R5ICogMC40NSAtIDQ4fXB4KSBzY2FsZSgxLjEpIHJvdGF0ZSgxODBkZWcpYCxcbiAgICAgICAgICAgICAgb3BhY2l0eTogMSxcbiAgICAgICAgICAgICAgb2Zmc2V0OiAwLjQ1LFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIHsgdHJhbnNmb3JtOiBgdHJhbnNsYXRlKCR7ZHh9cHgsICR7ZHl9cHgpIHNjYWxlKDAuNTUpIHJvdGF0ZSgzNjBkZWcpYCwgb3BhY2l0eTogMCB9LFxuICAgICAgICAgIF0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgZHVyYXRpb246IDYyMCxcbiAgICAgICAgICAgIGRlbGF5LFxuICAgICAgICAgICAgZWFzaW5nOiAnY3ViaWMtYmV6aWVyKDAuMjIsIDAuOCwgMC4zNiwgMSknLFxuICAgICAgICAgICAgZmlsbDogJ2ZvcndhcmRzJyxcbiAgICAgICAgICB9XG4gICAgICAgICk7XG4gICAgICB9XG4gICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiBjb2luLnJlbW92ZSgpLCA3MDAgKyBkZWxheSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93SGludChtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmhpbnRUb2FzdEVsLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLmhpbnRUb2FzdEVsLmhpZGRlbiA9IGZhbHNlO1xuICAgIHRoaXMuaGludFRpbWVyID0gNC42O1xuICB9XG5cbiAgcHJpdmF0ZSBoaWRlSGludCgpOiB2b2lkIHtcbiAgICB0aGlzLmhpbnRUb2FzdEVsLmhpZGRlbiA9IHRydWU7XG4gICAgdGhpcy5oaW50VGltZXIgPSAwO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRDb2lucyhhbW91bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY29pbnMgKz0gYW1vdW50O1xuICAgIHRoaXMuaHVkQ29pbnNFbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLmNvaW5zKTtcbiAgICBjb25zdCBwaWxsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNjb2luLXBpbGwnKTtcbiAgICBpZiAocGlsbCkge1xuICAgICAgcGlsbC5jbGFzc0xpc3QucmVtb3ZlKCdjb2luLXBvcCcpO1xuICAgICAgdm9pZCAocGlsbCBhcyBIVE1MRWxlbWVudCkub2Zmc2V0V2lkdGg7XG4gICAgICBwaWxsLmNsYXNzTGlzdC5hZGQoJ2NvaW4tcG9wJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRJc3N1ZUVsLnRleHRDb250ZW50ID0gYElTU1VFICMke3RoaXMuaXNzdWV9YDtcbiAgICB0aGlzLnNwcmVhZElzc3VlTGFiZWxFbC50ZXh0Q29udGVudCA9IGBET1VCTEUtUEFHRSBTUFJFQUQgXHUyMDIyIElTU1VFICMke3RoaXMuaXNzdWV9YDtcbiAgICB0aGlzLmh1ZENvaW5zRWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5jb2lucyk7XG5cbiAgICBjb25zdCBzZWNzID0gTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHRoaXMudGltZUxlZnQpKTtcbiAgICBjb25zdCBtbSA9IE1hdGguZmxvb3Ioc2VjcyAvIDYwKTtcbiAgICBjb25zdCBzcyA9IHNlY3MgJSA2MDtcbiAgICB0aGlzLmh1ZFRpbWVyRWwudGV4dENvbnRlbnQgPSBgJHtTdHJpbmcobW0pLnBhZFN0YXJ0KDIsICcwJyl9OiR7U3RyaW5nKHNzKS5wYWRTdGFydCgyLCAnMCcpfWA7XG5cbiAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsICh0aGlzLnRpbWVMZWZ0IC8gdGhpcy5yb3VuZER1cmF0aW9uKSAqIDEwMCkpO1xuICAgIHRoaXMuaHVkVGltZXJGaWxsRWwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG5cbiAgICBjb25zdCBib3ggPSB0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI2RlYWRsaW5lLWJveCcpO1xuICAgIGlmIChib3gpIHtcbiAgICAgIGJveC5jbGFzc0xpc3QudG9nZ2xlKCdpcy13YXJuJywgc2VjcyA8PSAyMCAmJiBzZWNzID4gMTApO1xuICAgICAgYm94LmNsYXNzTGlzdC50b2dnbGUoJ2lzLXVyZ2VudCcsIHNlY3MgPD0gMTApO1xuICAgIH1cbiAgfVxuXG4gIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmhpbnRUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuaGludFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuaGludFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5oaWRlSGludCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3B1Ymxpc2hpbmcnKSB7XG4gICAgICB0aGlzLnB1Ymxpc2hpbmdUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnB1Ymxpc2hpbmdUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3RhcnRJc3N1ZSh0aGlzLmlzc3VlICsgMSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIHRoaXMudGltZUxlZnQgPSBNYXRoLm1heCgwLCB0aGlzLnRpbWVMZWZ0IC0gZHQpO1xuICAgIGNvbnN0IHdob2xlID0gTWF0aC5jZWlsKHRoaXMudGltZUxlZnQpO1xuICAgIGlmICh3aG9sZSA8IHRoaXMubGFzdFdob2xlU2Vjb25kKSB7XG4gICAgICB0aGlzLmxhc3RXaG9sZVNlY29uZCA9IHdob2xlO1xuICAgICAgaWYgKHdob2xlID4gMCAmJiB3aG9sZSA8PSAxMikge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKHdob2xlIDw9IDYpO1xuICAgICAgfSBlbHNlIGlmICh3aG9sZSA+IDEyICYmIHdob2xlICUgNSA9PT0gMCkge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlUaWNrKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuXG4gICAgaWYgKHRoaXMudGltZUxlZnQgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYW1lT3ZlcigpOiB2b2lkIHtcbiAgICB0aGlzLmNhbmNlbERyYWcoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5oaWRlSGludCgpO1xuICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlHYW1lT3ZlcigpO1xuXG4gICAgY29uc3QgaXNzdWVzUHVibGlzaGVkID0gTWF0aC5tYXgoMCwgdGhpcy5pc3N1ZSAtIDEpO1xuICAgICh0aGlzLnJvb3QucXVlcnlTZWxlY3RvcignI3N1bS1jb2lucycpIGFzIEhUTUxFbGVtZW50KS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLmNvaW5zKTtcbiAgICAodGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNzdW0taXNzdWVzJykgYXMgSFRNTEVsZW1lbnQpLnRleHRDb250ZW50ID0gU3RyaW5nKGlzc3Vlc1B1Ymxpc2hlZCk7XG4gICAgKHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjc3VtLWFydGljbGVzJykgYXMgSFRNTEVsZW1lbnQpLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuYXJ0aWNsZXNQbGFjZWRUb3RhbCk7XG4gICAgKHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKCcjc3VtLXNpZ25hbHMnKSBhcyBIVE1MRWxlbWVudCkudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zaWduYWxXb3Jkc0ZvdW5kKTtcbiAgICAodGhpcy5yb290LnF1ZXJ5U2VsZWN0b3IoJyNzdW0tYmVzdCcpIGFzIEhUTUxFbGVtZW50KS50ZXh0Q29udGVudCA9XG4gICAgICBgQkVTVCBSRUNPUkQ6ICR7dGhpcy5zYXZlRGF0YS5iZXN0Q29pbnN9IENPSU5TIFx1MjAyMiBJU1NVRSAjJHt0aGlzLnNhdmVEYXRhLmJlc3RJc3N1ZX1gO1xuXG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuaGlkZGVuID0gZmFsc2U7XG4gIH1cblxuICBoaWdobGlnaHRDdXJyZW50U2lnbmFscygpOiBudW1iZXIge1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0QWN0aXZlU25pcHBldCgpO1xuICAgIGlmICghYWN0aXZlKSByZXR1cm4gMDtcbiAgICBjb25zdCBjYXJkID0gdGhpcy50cmF5U2xvdEVsLnF1ZXJ5U2VsZWN0b3IoJy5zbmlwcGV0LWNhcmQnKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgaWYgKCFjYXJkKSByZXR1cm4gMDtcbiAgICBsZXQgY291bnQgPSAwO1xuICAgIGFjdGl2ZS5zbmlwcGV0LnNpZ25hbFBocmFzZXMuZm9yRWFjaCgoX3AsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdG9rZW4gPSBjYXJkLnF1ZXJ5U2VsZWN0b3IoYC53b3JkLXRva2VuW2RhdGEtcGhyYXNlPVwiJHtpZHh9XCJdYCkgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgaWYgKHRva2VuICYmICFhY3RpdmUuaGlnaGxpZ2h0ZWRQaHJhc2VJbmRpY2VzLmluY2x1ZGVzKGlkeCkpIHtcbiAgICAgICAgdGhpcy5oaWdobGlnaHRTaWduYWxQaHJhc2UoYWN0aXZlLCBpZHgsIHRva2VuLCBjYXJkKTtcbiAgICAgICAgY291bnQrKztcbiAgICAgIH1cbiAgICB9KTtcbiAgICByZXR1cm4gY291bnQ7XG4gIH1cblxuICBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5nZXRBY3RpdmVTbmlwcGV0KCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5jb2lucyxcbiAgICAgIGNvaW5zOiB0aGlzLmNvaW5zLFxuICAgICAgaXNzdWU6IHRoaXMuaXNzdWUsXG4gICAgICB0aW1lTGVmdDogTWF0aC5yb3VuZCh0aGlzLnRpbWVMZWZ0ICogMTAwKSAvIDEwMCxcbiAgICAgIHJvdW5kRHVyYXRpb246IHRoaXMucm91bmREdXJhdGlvbixcbiAgICAgIHBsYWNlZENvdW50OiBPYmplY3Qua2V5cyh0aGlzLnBsYWNlZE1hcCkubGVuZ3RoLFxuICAgICAgdG90YWxTbG90czogU1RSVUNUVVJFX09SREVSLmxlbmd0aCxcbiAgICAgIGFydGljbGVzUGxhY2VkVG90YWw6IHRoaXMuYXJ0aWNsZXNQbGFjZWRUb3RhbCxcbiAgICAgIHNpZ25hbFdvcmRzRm91bmQ6IHRoaXMuc2lnbmFsV29yZHNGb3VuZCxcbiAgICAgIGJyZWFraW5nUHVibGlzaGVkOiB0aGlzLmJyZWFraW5nUHVibGlzaGVkLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGJlc3RDb2luczogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0Q29pbnMsIHRoaXMuY29pbnMpLFxuICAgICAgYmVzdElzc3VlOiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RJc3N1ZSwgdGhpcy5pc3N1ZSksXG4gICAgICBtdXRlZDogdGhpcy5zb3VuZC5pc011dGVkKCksXG4gICAgICBhY3RpdmVTbmlwcGV0SWQ6IGFjdGl2ZT8uc25pcHBldC5pZCA/PyBudWxsLFxuICAgICAgYWN0aXZlU3RydWN0dXJlOiBhY3RpdmU/LnNuaXBwZXQuc3RydWN0dXJlID8/IG51bGwsXG4gICAgICBhY3RpdmVJc0JyZWFraW5nOiBhY3RpdmU/LmlzQnJlYWtpbmcgPz8gZmFsc2UsXG4gICAgICBsaXZlczogMSxcbiAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG4gICAgfTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlPy4oKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEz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QUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFNBQVM7QUFBQSxJQUNuQixDQUFDO0FBR0QsZUFBVyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQzdELFFBQUUsZUFBZTtBQUFBLElBQ25CLENBQUM7QUFFRCxVQUFNLFNBQVMsU0FBUyxlQUFlLFNBQVM7QUFDaEQsUUFBSSxDQUFDLFFBQVE7QUFDWCxZQUFNLElBQUksTUFBTSw0QkFBNEI7QUFBQSxJQUM5QztBQUVBLFVBQU0sYUFBYSxJQUFJLG9CQUFvQixRQUFRLEtBQUssS0FBSztBQUU3RCxXQUFPLE9BQU87QUFBQSxNQUNaLElBQUksUUFBUTtBQUNWLGVBQU8sV0FBVyxZQUFZO0FBQUEsTUFDaEM7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxLQUFLLElBQUksT0FBTyxJQUFJLEVBQUUsQ0FBQztBQUMzRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIscUJBQVcsS0FBSyxFQUFFO0FBQUEsUUFDcEI7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sa0JBQVUsVUFBVSxJQUFJO0FBQUEsTUFDMUI7QUFBQSxNQUNBLFNBQVM7QUFDUCxrQkFBVSxVQUFVLEtBQUs7QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUNOLG1CQUFXLFVBQVU7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsMEJBQTBCO0FBQ3hCLGVBQU8sV0FBVyx3QkFBd0I7QUFBQSxNQUM1QztBQUFBLE1BQ0EsaUJBQWlCLGFBQTBCO0FBQ3pDLGVBQU8sV0FBVyxhQUFhLFdBQVc7QUFBQSxNQUM1QztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
