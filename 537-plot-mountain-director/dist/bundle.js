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

  // ../tmp/pf-build-phaser-shim-V7eDXO/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-V7eDXO/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/StudioAudio.ts
  var StudioAudio = class {
    mgr;
    bgmLoaded = false;
    bgmStarted = false;
    unlocked = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "plot_mountain_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      try {
        const res = await this.mgr.load({
          studio_bgm: "assets/audio/studio_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("studio_bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      if (!this.unlocked) {
        this.unlocked = true;
        this.mgr.unlock();
      }
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("studio_bgm", { loop: true, volume: 0.32, fadeMs: 900 });
      }
    }
    setBgmDuck(ducked) {
      this.mgr.setBgmVolume(ducked ? 0.1 : 0.32);
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    toggleMute() {
      this.unlockAndStartBgm();
      return this.mgr.toggleMute();
    }
    getCtxAndBus() {
      if (this.mgr.isMuted()) return null;
      if (!this.unlocked) {
        this.unlockAndStartBgm();
      }
      const ctx = this.mgr.context;
      const bus = this.mgr.sfxGain;
      if (!ctx || !bus) return null;
      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => {
        });
      }
      return { ctx, bus };
    }
    /** Crisp vintage paper lift & soft wooden tap when picking up a card */
    playCardPickup() {
      const ab = this.getCtxAndBus();
      if (!ab) return;
      const { ctx, bus } = ab;
      const now = ctx.currentTime;
      this.playNoiseBurst(ctx, bus, now, 0.065, 1900, 1.4, 0.16);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(510, now + 0.05);
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.06);
      osc.connect(g).connect(bus);
      osc.start(now);
      osc.stop(now + 0.065);
    }
    /** Flipping sketchpad paper page transition sound */
    playPageFlip() {
      const ab = this.getCtxAndBus();
      if (!ab) return;
      const { ctx, bus } = ab;
      const now = ctx.currentTime;
      const dur = 0.28;
      const bufSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        const env = Math.sin(i / bufSize * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(2600, now + 0.14);
      filter.frequency.exponentialRampToValueAtTime(1100, now + dur);
      filter.Q.value = 1.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(1e-3, now);
      g.gain.linearRampToValueAtTime(0.26, now + 0.09);
      g.gain.exponentialRampToValueAtTime(1e-3, now + dur);
      src.connect(filter).connect(g).connect(bus);
      src.start(now);
    }
    /**
     * Ascending orchestral string + harp chord swell when placing a card correctly.
     * Pitch and harmonic richness climb with `placedCount` (1..5).
     */
    playCardSnap(stationIndex, placedCount) {
      const ab = this.getCtxAndBus();
      if (!ab) return;
      const { ctx, bus } = ab;
      const now = ctx.currentTime;
      this.playNoiseBurst(ctx, bus, now, 0.04, 2400, 1.8, 0.12);
      const chords = [
        [261.63, 329.63, 392, 493.88],
        // 1: Cmaj7 (warm base)
        [293.66, 369.99, 440, 554.37],
        // 2: Dmaj7 (rising)
        [329.63, 415.3, 493.88, 659.25],
        // 3: Emaj (soaring)
        [392, 493.88, 587.33, 739.99],
        // 4: Gmaj7 (bright anticipation)
        [523.25, 659.25, 783.99, 1046.5]
        // 5: High Cmaj (triumphant completion!)
      ];
      const idx = Math.max(0, Math.min(chords.length - 1, placedCount - 1));
      const notes = chords[idx];
      notes.forEach((freq, i) => {
        const t = now + i * 0.055;
        this.playHarpPluck(ctx, bus, freq, t, 0.16, 0.55);
      });
      const swellDur = placedCount >= 5 ? 1.15 : 0.75;
      const shift = stationIndex === 2 ? 1 : 1;
      notes.slice(0, 3).forEach((freq) => {
        this.playStringVoice(ctx, bus, freq * shift, now + 0.03, swellDur, 0.085);
      });
    }
    /** Gentle ink-blot splatter + soft studio buzzer for misplaced cards */
    playInkBlotError() {
      const ab = this.getCtxAndBus();
      if (!ab) return;
      const { ctx, bus } = ab;
      const now = ctx.currentTime;
      this.playNoiseBurst(ctx, bus, now, 0.09, 680, 2.2, 0.22);
      const pop = ctx.createOscillator();
      const popGain = ctx.createGain();
      pop.type = "sine";
      pop.frequency.setValueAtTime(260, now);
      pop.frequency.exponentialRampToValueAtTime(95, now + 0.11);
      popGain.gain.setValueAtTime(0.16, now);
      popGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.12);
      pop.connect(popGain).connect(bus);
      pop.start(now);
      pop.stop(now + 0.13);
      [220, 196].forEach((freq, idx) => {
        const t = now + 0.04 + idx * 0.11;
        const osc = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(freq, t);
        flt.type = "lowpass";
        flt.frequency.value = 520;
        g.gain.setValueAtTime(1e-3, t);
        g.gain.linearRampToValueAtTime(0.09, t + 0.02);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.16);
        osc.connect(flt).connect(g).connect(bus);
        osc.start(t);
        osc.stop(t + 0.17);
      });
    }
    /** Warm celesta chime when Mentor Director offers a clue */
    playMentorChime() {
      const ab = this.getCtxAndBus();
      if (!ab) return;
      const { ctx, bus } = ab;
      const now = ctx.currentTime;
      this.playHarpPluck(ctx, bus, 587.33, now, 0.14, 0.45);
      this.playHarpPluck(ctx, bus, 880, now + 0.09, 0.15, 0.55);
    }
    /** Joyful glissando when unlocking Director's Cut */
    playDirectorsCutFanfare() {
      const ab = this.getCtxAndBus();
      if (!ab) return;
      const { ctx, bus } = ab;
      const now = ctx.currentTime;
      const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1318.5];
      scale.forEach((f, i) => {
        this.playHarpPluck(ctx, bus, f, now + i * 0.055, 0.13, 0.7);
      });
      this.playStringVoice(ctx, bus, 523.25, now + 0.15, 1.3, 0.09);
      this.playStringVoice(ctx, bus, 659.25, now + 0.15, 1.3, 0.08);
      this.playStringVoice(ctx, bus, 783.99, now + 0.15, 1.3, 0.08);
    }
    /**
     * Dynamic orchestral tension arc during Animated Mini-Film playback!
     * Beat 0 (Exposition): gentle warm C major pizzicato & soft pad
     * Beat 1 (Rising Action): climbing D minor -> G7 strings with rhythmic pulse
     * Beat 2 (Climax): dramatic soaring high strings, tremolo shimmer & timpani boom
     * Beat 3 (Falling Action): gentle descending Fmaj7 strings & harp sigh
     * Beat 4 (Resolution): lush warm C major resolution cadence
     */
    playFilmBeatScore(beatIndex, isDirectorsCut) {
      const ab = this.getCtxAndBus();
      if (!ab) return;
      const { ctx, bus } = ab;
      const now = ctx.currentTime;
      if (beatIndex === 0) {
        const notes = [261.63, 329.63, 392];
        notes.forEach((f) => this.playStringVoice(ctx, bus, f, now, 2.4, 0.075));
        [523.25, 659.25, 587.33, 523.25].forEach((f, i) => {
          this.playHarpPluck(ctx, bus, f, now + 0.2 + i * 0.45, 0.11, 0.6);
        });
      } else if (beatIndex === 1) {
        const notes = [293.66, 349.23, 440, 523.25];
        notes.forEach((f) => this.playStringVoice(ctx, bus, f, now, 2.5, 0.085));
        [440, 493.88, 523.25, 587.33, 659.25].forEach((f, i) => {
          this.playHarpPluck(ctx, bus, f, now + 0.15 + i * 0.34, 0.12, 0.55);
        });
      } else if (beatIndex === 2) {
        this.playTimpaniBoom(ctx, bus, now, 98, 0.24);
        this.playTimpaniBoom(ctx, bus, now + 0.55, 130.81, 0.2);
        const peakNotes = isDirectorsCut ? [392, 493.88, 587.33, 783.99, 987.77] : [349.23, 440, 523.25, 659.25, 880];
        peakNotes.forEach((f) => this.playStringVoice(ctx, bus, f, now, 2.8, 0.095));
        [783.99, 880, 987.77, 1046.5, 1174.66].forEach((f, i) => {
          this.playHarpPluck(ctx, bus, f, now + 0.1 + i * 0.18, 0.14, 0.8);
        });
      } else if (beatIndex === 3) {
        const notes = [349.23, 440, 523.25];
        notes.forEach((f) => this.playStringVoice(ctx, bus, f, now, 2.4, 0.075));
        [783.99, 659.25, 587.33, 523.25].forEach((f, i) => {
          this.playHarpPluck(ctx, bus, f, now + 0.2 + i * 0.42, 0.11, 0.65);
        });
      } else {
        const notes = isDirectorsCut ? [261.63, 329.63, 392, 493.88, 587.33] : [261.63, 329.63, 392, 523.25];
        notes.forEach((f) => this.playStringVoice(ctx, bus, f, now, 2.8, 0.09));
        const arp = isDirectorsCut ? [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.5] : [523.25, 659.25, 783.99, 1046.5];
        arp.forEach((f, i) => {
          this.playHarpPluck(ctx, bus, f, now + 0.12 + i * 0.22, 0.13, 0.9);
        });
      }
    }
    playHarpPluck(ctx, bus, freq, startTime, peakGain, duration) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, startTime);
      g.gain.setValueAtTime(1e-3, startTime);
      g.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
      g.gain.exponentialRampToValueAtTime(8e-4, startTime + duration);
      osc.connect(g).connect(bus);
      osc.start(startTime);
      osc.stop(startTime + duration + 0.02);
    }
    playStringVoice(ctx, bus, freq, startTime, duration, peakGain) {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc1.type = "sawtooth";
      osc2.type = "sawtooth";
      osc1.frequency.setValueAtTime(freq, startTime);
      osc2.frequency.setValueAtTime(freq * 1.004, startTime);
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(750, startTime);
      flt.frequency.linearRampToValueAtTime(1650, startTime + duration * 0.45);
      flt.frequency.linearRampToValueAtTime(900, startTime + duration);
      g.gain.setValueAtTime(1e-3, startTime);
      g.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.45, duration * 0.32));
      g.gain.setValueAtTime(peakGain * 0.88, startTime + duration * 0.72);
      g.gain.exponentialRampToValueAtTime(8e-4, startTime + duration);
      osc1.connect(flt);
      osc2.connect(flt);
      flt.connect(g).connect(bus);
      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration + 0.03);
      osc2.stop(startTime + duration + 0.03);
    }
    playTimpaniBoom(ctx, bus, startTime, freq, peakGain) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * 1.35, startTime);
      osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.09);
      g.gain.setValueAtTime(1e-3, startTime);
      g.gain.linearRampToValueAtTime(peakGain, startTime + 0.02);
      g.gain.exponentialRampToValueAtTime(1e-3, startTime + 0.55);
      osc.connect(g).connect(bus);
      osc.start(startTime);
      osc.stop(startTime + 0.58);
    }
    playNoiseBurst(ctx, bus, startTime, duration, centerFreq, q, peakGain) {
      const bufSize = Math.max(64, Math.floor(ctx.sampleRate * duration));
      const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = centerFreq;
      filter.Q.value = q;
      const g = ctx.createGain();
      g.gain.setValueAtTime(peakGain, startTime);
      g.gain.exponentialRampToValueAtTime(1e-3, startTime + duration);
      src.connect(filter).connect(g).connect(bus);
      src.start(startTime);
    }
  };

  // src/scenes/StoryboardScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/stories.ts
  var STATIONS = [
    {
      index: 0,
      id: "exposition",
      label: "Exposition",
      shortLabel: "1. Exposition",
      elevationLabel: "BASE \xB7 INTRO",
      tensionPct: 15,
      nx: 0.11,
      ny: 0.77
    },
    {
      index: 1,
      id: "rising",
      label: "Rising Action",
      shortLabel: "2. Rising Action",
      elevationLabel: "SLOPE \xB7 BUILD",
      tensionPct: 55,
      nx: 0.305,
      ny: 0.44
    },
    {
      index: 2,
      id: "climax",
      label: "Climax",
      shortLabel: "3. Climax",
      elevationLabel: "PEAK \xB7 TURNING POINT",
      tensionPct: 100,
      nx: 0.5,
      ny: 0.17
    },
    {
      index: 3,
      id: "falling",
      label: "Falling Action",
      shortLabel: "4. Falling Action",
      elevationLabel: "DESCENT \xB7 EASE",
      tensionPct: 48,
      nx: 0.695,
      ny: 0.44
    },
    {
      index: 4,
      id: "resolution",
      label: "Resolution",
      shortLabel: "5. Resolution",
      elevationLabel: "END \xB7 HARMONY",
      tensionPct: 20,
      nx: 0.89,
      ny: 0.77
    }
  ];
  var STORIES = [
    {
      id: "clockwork_owl",
      shortName: "1. Clockwork Owl",
      title: "The Clockwork Owl's First Flight",
      subtitle: "An attic tinker\u2019s brass owl braves the midnight gale",
      accentColor: 14257195,
      beats: [
        {
          id: "owl_1",
          stationIndex: 0,
          title: "The Winding Workshop",
          shortCaption: "Pip wakes on the desk, gazing at the moon.",
          filmCaption: "In a quiet lantern-lit attic, tiny brass owl Pip winds awake and dreams of the crescent moon.",
          imageKey: "card_owl_1",
          imagePath: "assets/cards/owl_1.jpg",
          clue: "Every story opens calmly! Look for the quiet workshop where we first meet Pip and his dream.",
          wrongHint: "That scene introduces Pip and his cozy attic setting \u2014 it belongs at the low Exposition base!",
          celEffect: "sparkles"
        },
        {
          id: "owl_2",
          stationIndex: 1,
          title: "The Rooftop Leap",
          shortCaption: "Pip flutters out as storm clouds gather.",
          filmCaption: "With whirring gears, Pip leaps from the attic sill into the breezy night as dark wind clouds roll in.",
          imageKey: "card_owl_2",
          imagePath: "assets/cards/owl_2.jpg",
          clue: "Tension starts climbing when Pip leaves the windowsill and faces the gathering night wind.",
          wrongHint: "Pip is just setting out into the gathering clouds \u2014 that builds the Rising Action!",
          celEffect: "wind"
        },
        {
          id: "owl_3",
          stationIndex: 2,
          title: "The Clocktower Gale",
          shortCaption: "A fierce tempest pushes Pip past the bells!",
          filmCaption: "A roaring gale hurls Pip toward the giant bronze clocktower bells \u2014 he spreads his brass wings and rides the updraft!",
          imageKey: "card_owl_3",
          imagePath: "assets/cards/owl_3.jpg",
          clue: "The highest peak is the biggest danger! Find the swirling gale beside the giant clocktower bells.",
          wrongHint: "The roaring tempest at the clocktower is the story\u2019s peak Climax!",
          celEffect: "wind"
        },
        {
          id: "owl_4",
          stationIndex: 3,
          title: "Gliding Past Lanterns",
          shortCaption: "Pip spirals calmly down through glowing lamps.",
          filmCaption: "Past the storm, Pip glides gently down past warm amber lanterns and drifting leaves.",
          imageKey: "card_owl_4",
          imagePath: "assets/cards/owl_4.jpg",
          clue: "After surviving the gale, the danger eases as Pip glides gently down past warm village lanterns.",
          wrongHint: "Gliding softly past the warm lanterns eases the tension \u2014 place it on Falling Action!",
          celEffect: "sparkles"
        },
        {
          id: "owl_5",
          stationIndex: 4,
          title: "Moon Weathervane",
          shortCaption: "Pip perches proudly and chimes to the stars.",
          filmCaption: "Pip lands atop the golden moon weathervane, chiming a proud brass song to the starry dawn.",
          imageKey: "card_owl_5",
          imagePath: "assets/cards/owl_5.jpg",
          clue: "The Resolution brings peaceful triumph \u2014 look for Pip perched happily atop the golden weathervane.",
          wrongHint: "Pip perching proudly on the weathervane wraps up the tale \u2014 that\u2019s the Resolution!",
          celEffect: "starlight"
        }
      ],
      directorsCut: {
        id: "owl_dc",
        stationIndex: 4,
        replacesStationIndex: 4,
        title: "The Starlight Flock",
        shortCaption: "Origami swallows join Pip in a sky dance!",
        filmCaption: "DIRECTOR'S CUT: Pip's midnight chime awakens three glowing paper swallows who spiral with him in a starlight dance!",
        imageKey: "card_owl_dc",
        imagePath: "assets/cards/owl_dc.jpg",
        clue: "Bonus ending!",
        wrongHint: "Bonus ending!",
        celEffect: "starlight",
        isDirectorsCut: true,
        unlockBlurb: "Swaps the Resolution: Pip\u2019s chime wakes glowing paper swallows for a magical midnight sky dance!"
      }
    },
    {
      id: "stray_star",
      shortName: "2. Stray Star",
      title: "The Lighthouse Keeper's Stray Star",
      subtitle: "A fallen spark helps save a ship in the tempest",
      accentColor: 3894924,
      beats: [
        {
          id: "star_1",
          stationIndex: 0,
          title: "The Quiet Lantern",
          shortCaption: "Barnaby polishes his lamp by the foggy cove.",
          filmCaption: "At twilight, old keeper Barnaby polishes his brass lighthouse lens overlooking the quiet coastal cove.",
          imageKey: "card_star_1",
          imagePath: "assets/cards/star_1.jpg",
          clue: "Start at the beginning: look for Barnaby calmly tending his lighthouse before the adventure begins.",
          wrongHint: "Polishing the lantern introduces Barnaby and his lighthouse \u2014 that\u2019s the Exposition!",
          celEffect: "sparkles"
        },
        {
          id: "star_2",
          stationIndex: 1,
          title: "A Fallen Spark",
          shortCaption: "A tiny star splashes into a foggy tidepool.",
          filmCaption: "A tiny golden star tumbles into a rocky tidepool, shivering as thick fog creeps across the reef.",
          imageKey: "card_star_2",
          imagePath: "assets/cards/star_2.jpg",
          clue: "What sparks the problem? Find the shivering golden star splashing down as fog hides the rocks.",
          wrongHint: "Discovering the shivering star in the creeping fog kicks off the Rising Action!",
          celEffect: "starlight"
        },
        {
          id: "star_3",
          stationIndex: 2,
          title: "Beacon in the Tempest",
          shortCaption: "Barnaby lifts the star to warn a doomed ship!",
          filmCaption: "As a schooner drifts toward jagged cliffs, Barnaby lifts the star into the prism \u2014 blasting a dazzling beam through the storm!",
          imageKey: "card_star_3",
          imagePath: "assets/cards/star_3.jpg",
          clue: "Peak tension! Look for the storm-tossed schooner and Barnaby lifting the star into the lighthouse beam.",
          wrongHint: "Saving the ship in the raging storm is the most intense moment \u2014 it belongs at the Climax peak!",
          celEffect: "waves"
        },
        {
          id: "star_4",
          stationIndex: 3,
          title: "Safe Harbor Passage",
          shortCaption: "The schooner steers calmly into the cove.",
          filmCaption: "Following the warm golden beam, the wooden schooner glides smoothly into the calm sheltered harbor.",
          imageKey: "card_star_4",
          imagePath: "assets/cards/star_4.jpg",
          clue: "Right after the rescue, watch the waves settle as the schooner sails safely into harbor.",
          wrongHint: "The ship gliding safely into the calm cove is the Falling Action after the storm!",
          celEffect: "waves"
        },
        {
          id: "star_5",
          stationIndex: 4,
          title: "Return to the Sky",
          shortCaption: "Barnaby waves as the star leaps home.",
          filmCaption: "Under clearing skies, Barnaby waves fondly as the little star leaps joyfully back among the constellations.",
          imageKey: "card_star_5",
          imagePath: "assets/cards/star_5.jpg",
          clue: "How does the tale conclude? Find the heartfelt farewell as the star returns to the night sky.",
          wrongHint: "Waving goodbye as the star returns home brings peaceful closure \u2014 place it at Resolution!",
          celEffect: "starlight"
        }
      ],
      directorsCut: {
        id: "star_dc",
        stationIndex: 2,
        replacesStationIndex: 2,
        title: "The Singing Star-Whale",
        shortCaption: "A glowing whale parts the storm waves!",
        filmCaption: "DIRECTOR'S CUT: Barnaby's starlight beam awakens a gentle bioluminescent whale who parts the tempest and escorts the ship past the reef!",
        imageKey: "card_star_dc",
        imagePath: "assets/cards/star_dc.jpg",
        clue: "Bonus climax!",
        wrongHint: "Bonus climax!",
        celEffect: "waves",
        isDirectorsCut: true,
        unlockBlurb: "Swaps the Climax: A glowing sea whale rises in the starlight to guide the schooner safely around the reef!"
      }
    },
    {
      id: "runaway_souffle",
      shortName: "3. Runaway Souffl\xE9",
      title: "The Baker's Runaway Souffl\xE9",
      subtitle: "A magical village pastry bounces out the bakery door",
      accentColor: 12077618,
      beats: [
        {
          id: "chef_1",
          stationIndex: 0,
          title: "The Secret Batter",
          shortCaption: "Colette whisks golden batter in her bakery.",
          filmCaption: "In a sunlit cobblestone bakery, young chef Colette happily whisks her extra-fluffy golden souffl\xE9 batter.",
          imageKey: "card_chef_1",
          imagePath: "assets/cards/chef_1.jpg",
          clue: "Begin in the cozy bakery where Colette is peacefully whisking her secret batter.",
          wrongHint: "Whisking batter in the calm bakery sets up the character and setting \u2014 that\u2019s Exposition!",
          celEffect: "flour"
        },
        {
          id: "chef_2",
          stationIndex: 1,
          title: "The Oven Pop",
          shortCaption: "The giant souffl\xE9 pops the latch and hops out!",
          filmCaption: "POOF! The souffl\xE9 puffs so tall it pops open the brick oven door and bounces straight toward the street!",
          imageKey: "card_chef_2",
          imagePath: "assets/cards/chef_2.jpg",
          clue: "Trouble starts rising (literally!) when the giant souffl\xE9 pops the oven door and escapes.",
          wrongHint: "The souffl\xE9 popping out of the oven starts the chase \u2014 place it on Rising Action!",
          celEffect: "flour"
        },
        {
          id: "chef_3",
          stationIndex: 2,
          title: "Market Square Leap",
          shortCaption: "Colette dives off an awning to save it!",
          filmCaption: "As the runaway souffl\xE9 vaults over fruit carts and the fountain, Colette leaps boldly off an awning with her silver platter!",
          imageKey: "card_chef_3",
          imagePath: "assets/cards/chef_3.jpg",
          clue: "Find the wildest, highest-energy leap in the busy market square \u2014 that\u2019s the Climax!",
          wrongHint: "Leaping off the awning mid-chase is the biggest action peak \u2014 that belongs at the Climax!",
          celEffect: "wind"
        },
        {
          id: "chef_4",
          stationIndex: 3,
          title: "The Sugar-Cloud Catch",
          shortCaption: "Colette catches the wobbly souffl\xE9 intact.",
          filmCaption: "In a soft flurry of powdered sugar, Colette catches the wobbly golden souffl\xE9 safely on her platter!",
          imageKey: "card_chef_4",
          imagePath: "assets/cards/chef_4.jpg",
          clue: "Right after the big leap, look for the sigh of relief when Colette safely catches the souffl\xE9.",
          wrongHint: "Catching the souffl\xE9 in a cloud of sugar calms the chase \u2014 that\u2019s Falling Action!",
          celEffect: "flour"
        },
        {
          id: "chef_5",
          stationIndex: 4,
          title: "Village Caf\xE9 Feast",
          shortCaption: "Neighbors share warm slices in the sun.",
          filmCaption: "The whole village gathers around the caf\xE9 tables, sharing warm slices of the fluffiest souffl\xE9 ever baked!",
          imageKey: "card_chef_5",
          imagePath: "assets/cards/chef_5.jpg",
          clue: "Every tasty tale ends with a celebration \u2014 find the villagers enjoying the feast together!",
          wrongHint: "Sharing slices at the caf\xE9 tables wraps up the story warmly \u2014 that\u2019s the Resolution!",
          celEffect: "sparkles"
        }
      ],
      directorsCut: {
        id: "chef_dc",
        stationIndex: 4,
        replacesStationIndex: 4,
        title: "The Floating Tea Party",
        shortCaption: "The airy souffl\xE9 lifts a rooftop picnic!",
        filmCaption: "DIRECTOR'S CUT: The souffl\xE9 is so delightfully airy it floats above the rooftops, carrying Colette and friends for a lantern-lit sky picnic!",
        imageKey: "card_chef_dc",
        imagePath: "assets/cards/chef_dc.jpg",
        clue: "Bonus ending!",
        wrongHint: "Bonus ending!",
        celEffect: "sparkles",
        isDirectorsCut: true,
        unlockBlurb: "Swaps the Resolution: The ultra-airy souffl\xE9 floats above the village rooftops for a whimsical sky tea party!"
      }
    }
  ];

  // src/scenes/StoryboardScene.ts
  var StoryboardScene = class extends import_phaser.default.Scene {
    bus = new eventemitter3_default();
    audio;
    saveData;
    onSaveDirty;
    screen = "title";
    storyIndex = 0;
    score = 0;
    mistakes = 0;
    directorsCutActive = false;
    selectedCardId = null;
    hoveredStation = null;
    clueTargetStation = null;
    ready = false;
    layout;
    bgImage;
    mountainGfx;
    trayGfx;
    pageFlipGfx;
    stations = [];
    cards = [];
    // Cinema mini-film display objects
    cinemaContainer;
    cinemaBackdrop;
    cinemaFrameGfx;
    cinemaArt;
    cinemaMaskGfx;
    cinemaMask;
    cinemaParticles;
    cinemaBeats = [];
    cinemaBeatIndex = 0;
    cinemaBeatTimer = 0;
    cinemaBeatDuration = 3.6;
    cinemaKenBurnsTween = null;
    cinemaActive = false;
    // Ambient & VFX
    ambientTimer = 0;
    prevGamepadButtons = [];
    prevGamepadAxisX = 0;
    gamepadFocusStation = 0;
    // Resize listener ref for clean teardown
    boundOnResize;
    constructor() {
      super({ key: "StoryboardScene" });
    }
    configure(audio, saveData, onSaveDirty) {
      this.audio = audio;
      this.saveData = saveData;
      this.onSaveDirty = onSaveDirty;
      this.score = saveData.totalScore || 0;
      this.storyIndex = Math.max(
        0,
        Math.min(STORIES.length - 1, saveData.lastStoryIndex || 0)
      );
    }
    preload() {
      this.load.image("sketchpad_bg", "assets/backgrounds/sketchpad_bg.png");
      this.load.image("mentor_director", "assets/sprites/mentor_director.png");
      for (const story of STORIES) {
        for (const beat of story.beats) {
          this.load.image(beat.imageKey, beat.imagePath);
        }
        this.load.image(story.directorsCut.imageKey, story.directorsCut.imagePath);
      }
    }
    create() {
      this.ready = false;
      this.selectedCardId = null;
      this.hoveredStation = null;
      this.cinemaActive = false;
      this.createProceduralTextures();
      this.layout = this.computeLayout(this.scale.width, this.scale.height);
      this.bgImage = this.add.image(
        this.layout.w / 2,
        this.layout.h / 2,
        "sketchpad_bg"
      );
      this.bgImage.setDepth(0);
      this.fitBackground();
      this.mountainGfx = this.add.graphics().setDepth(5);
      this.trayGfx = this.add.graphics().setDepth(8);
      this.buildCinemaLayer();
      this.pageFlipGfx = this.add.graphics().setDepth(300);
      this.loadStory(this.storyIndex, false);
      this.screen = "title";
      this.input.on(
        "dragstart",
        (_pointer, obj) => {
          const card = this.findCardByContainer(obj);
          if (!card || this.screen !== "playing") return;
          this.audio.unlockAndStartBgm();
          card.dragging = true;
          card.container.setDepth(120);
          this.tweens.killTweensOf(card.container);
          this.tweens.add({
            targets: card.container,
            scaleX: 1.06,
            scaleY: 1.06,
            angle: import_phaser.default.Math.Between(-2, 2),
            duration: 120,
            ease: "Quad.easeOut"
          });
          this.audio.playCardPickup();
        }
      );
      this.input.on(
        "drag",
        (_pointer, obj, dragX, dragY) => {
          const card = this.findCardByContainer(obj);
          if (!card || !card.dragging || this.screen !== "playing") return;
          if (Math.hypot(dragX - card.downX, dragY - card.downY) > 10) {
            card.dragMoved = true;
          }
          card.container.setPosition(dragX, dragY);
          const nearest = this.findNearestEmptyStation(dragX, dragY);
          if (nearest !== this.hoveredStation) {
            this.hoveredStation = nearest;
            this.redrawStations();
          }
        }
      );
      this.input.on(
        "dragend",
        (_pointer, obj) => {
          const card = this.findCardByContainer(obj);
          if (!card || !card.dragging) return;
          card.dragging = false;
          const dropStation = this.hoveredStation;
          this.hoveredStation = null;
          this.redrawStations();
          if (!card.dragMoved) {
            this.returnCardToHome(card, true);
            this.toggleSelectCard(card);
            return;
          }
          if (dropStation !== null) {
            this.attemptPlacement(card, dropStation);
          } else {
            this.returnCardToHome(card, false);
          }
        }
      );
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.screen === "title") {
          if (ev.code === "Enter" || ev.code === "Space") {
            this.enterGameplayFromTitle();
          }
          return;
        }
        if (this.screen === "cinema") {
          if (ev.code === "Space" || ev.code === "ArrowRight" || ev.code === "Enter") {
            this.advanceCinemaBeat();
          } else if (ev.code === "Escape") {
            this.skipCinema();
          }
          return;
        }
        if (this.screen !== "playing") return;
        if (ev.key >= "1" && ev.key <= "5") {
          const idx = parseInt(ev.key, 10) - 1;
          const unplaced = this.cards.filter((c) => c.placedStation === null);
          if (unplaced[idx]) {
            this.toggleSelectCard(unplaced[idx]);
          }
        } else if (ev.code === "KeyH") {
          this.triggerClue();
        } else if (ev.code === "KeyM") {
          this.bus.emit("toggle-mute-request");
        } else if (ev.code === "Escape") {
          this.clearSelection();
        }
      });
      this.boundOnResize = (gameSize) => {
        this.handleResize(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundOnResize);
      this.events.once("shutdown", () => {
        if (this.boundOnResize) {
          this.scale.off("resize", this.boundOnResize);
        }
      });
      this.ready = true;
      this.bus.emit("scene-ready");
      this.emitState();
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
      this.pollGamepad();
    }
    /** Deterministic step function used both by update() and window.game.sim(seconds) */
    stepSimulation(dt) {
      if (!this.ready) return;
      this.ambientTimer += dt;
      let needsStationRedraw = false;
      for (const s of this.stations) {
        const targetPulse = this.hoveredStation === s.index || this.clueTargetStation === s.index ? 1 : 0;
        if (Math.abs(s.highlightPulse - targetPulse) > 0.01) {
          s.highlightPulse = import_phaser.default.Math.Linear(s.highlightPulse, targetPulse, Math.min(1, dt * 10));
          needsStationRedraw = true;
        }
      }
      if (needsStationRedraw) {
        this.redrawStations();
      }
      if (this.screen === "cinema" && this.cinemaActive) {
        this.cinemaBeatTimer += dt;
        if (this.cinemaBeatTimer >= this.cinemaBeatDuration) {
          this.advanceCinemaBeat();
        }
      }
    }
    getState() {
      const story = this.getCurrentStory();
      const placedCount = this.stations.filter((s) => s.card !== null).length;
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        storyIndex: this.storyIndex,
        storyId: story.id,
        placedCount,
        mistakes: this.mistakes,
        directorsCutActive: this.directorsCutActive,
        directorsCutUnlocked: this.isDirectorsCutUnlocked(story.id),
        cinemaBeatIndex: this.cinemaBeatIndex,
        player: {
          selectedCardId: this.selectedCardId,
          completedStories: this.saveData.completedStoryIds.length
        }
      };
    }
    getCurrentStory() {
      return STORIES[this.storyIndex];
    }
    getSaveData() {
      return this.saveData;
    }
    isDirectorsCutUnlocked(storyId) {
      return this.saveData.unlockedDirectorsCuts.includes(storyId);
    }
    enterGameplayFromTitle() {
      if (this.screen !== "title") return;
      this.audio.unlockAndStartBgm();
      this.screen = "playing";
      this.playPageFlipTransition();
      this.emitState();
    }
    startStory(index) {
      const clamped = Math.max(0, Math.min(STORIES.length - 1, index));
      this.audio.unlockAndStartBgm();
      if (this.screen === "cinema") {
        this.stopCinemaVisuals();
      }
      this.storyIndex = clamped;
      this.saveData.lastStoryIndex = clamped;
      this.onSaveDirty(this.saveData);
      this.screen = "playing";
      this.playPageFlipTransition(() => {
        this.loadStory(clamped, false);
        this.emitState();
      });
    }
    toggleDirectorsCut() {
      const story = this.getCurrentStory();
      if (!this.isDirectorsCutUnlocked(story.id)) return false;
      this.directorsCutActive = !this.directorsCutActive;
      this.audio.playCardPickup();
      const allPlaced = this.stations.every((s) => s.card !== null);
      if (allPlaced) {
        this.swapDirectorsCutOnMountain(this.directorsCutActive);
      } else {
        this.loadStory(this.storyIndex, this.directorsCutActive);
      }
      this.emitState();
      return this.directorsCutActive;
    }
    triggerClue() {
      if (this.screen !== "playing") return "";
      this.audio.unlockAndStartBgm();
      this.audio.playMentorChime();
      const emptyStation = this.stations.find((s) => s.card === null);
      if (!emptyStation) {
        const msg2 = "All five beats are in place \u2014 ready to roll the film!";
        this.bus.emit("mentor-clue", msg2, null);
        return msg2;
      }
      const story = this.getCurrentStory();
      const beat = this.getActiveBeatForStation(story, emptyStation.index);
      const stationMeta = STATIONS[emptyStation.index];
      this.clueTargetStation = emptyStation.index;
      this.redrawStations();
      const msg = `For ${stationMeta.label}: ${beat.clue}`;
      this.bus.emit("mentor-clue", msg, emptyStation.index);
      return msg;
    }
    highlightClueCard() {
      if (this.clueTargetStation === null || this.screen !== "playing") return;
      const card = this.cards.find(
        (c) => c.placedStation === null && c.beat.stationIndex === this.clueTargetStation
      );
      if (!card) return;
      this.selectCard(card);
      this.tweens.add({
        targets: card.container,
        y: card.homeY - 14,
        duration: 180,
        yoyo: true,
        repeat: 1,
        ease: "Sine.easeInOut"
      });
    }
    clearClueHighlight() {
      this.clueTargetStation = null;
      this.redrawStations();
    }
    placeCardAtStation(cardId, stationIndex) {
      if (this.screen !== "playing") return false;
      const card = this.cards.find((c) => c.beat.id === cardId && c.placedStation === null);
      if (!card) return false;
      return this.attemptPlacement(card, stationIndex);
    }
    startMiniFilm(useDirectorsCut) {
      const story = this.getCurrentStory();
      if (typeof useDirectorsCut === "boolean") {
        this.directorsCutActive = useDirectorsCut && this.isDirectorsCutUnlocked(story.id);
      }
      this.clearSelection();
      this.clearClueHighlight();
      this.screen = "cinema";
      this.cinemaActive = true;
      this.cinemaBeatIndex = 0;
      this.cinemaBeatTimer = 0;
      this.cinemaBeats = story.beats.map(
        (b, idx) => this.directorsCutActive && idx === story.directorsCut.replacesStationIndex ? story.directorsCut : b
      );
      if (this.directorsCutActive && !this.saveData.watchedDirectorsCuts.includes(story.id)) {
        this.saveData.watchedDirectorsCuts.push(story.id);
        this.score += 150;
        this.saveData.totalScore = this.score;
        this.onSaveDirty(this.saveData);
      }
      this.audio.setBgmDuck(true);
      this.cinemaContainer.setVisible(true);
      this.layoutCinema();
      this.showCinemaBeat(0);
      this.emitState();
    }
    advanceCinemaBeat() {
      if (this.screen !== "cinema" || !this.cinemaActive) return;
      const next = this.cinemaBeatIndex + 1;
      if (next >= this.cinemaBeats.length) {
        this.finishCinema();
      } else {
        this.cinemaBeatIndex = next;
        this.cinemaBeatTimer = 0;
        this.showCinemaBeat(next);
        this.emitState();
      }
    }
    skipCinema() {
      if (this.screen !== "cinema") return;
      this.finishCinema();
    }
    // ---------- Internal Scene Construction ----------
    createProceduralTextures() {
      if (!this.textures.exists("fx_ink_blot")) {
        const g = this.add.graphics();
        g.fillStyle(2759446, 1);
        g.fillCircle(16, 16, 11);
        g.fillCircle(9, 10, 5);
        g.fillCircle(23, 12, 4);
        g.fillCircle(14, 24, 5);
        g.fillCircle(24, 22, 3);
        g.generateTexture("fx_ink_blot", 32, 32);
        g.destroy();
      }
      if (!this.textures.exists("fx_sparkle")) {
        const g = this.add.graphics();
        g.fillStyle(16173658, 1);
        g.beginPath();
        g.moveTo(12, 0);
        g.lineTo(15, 9);
        g.lineTo(24, 12);
        g.lineTo(15, 15);
        g.lineTo(12, 24);
        g.lineTo(9, 15);
        g.lineTo(0, 12);
        g.lineTo(9, 9);
        g.closePath();
        g.fillPath();
        g.generateTexture("fx_sparkle", 24, 24);
        g.destroy();
      }
      if (!this.textures.exists("fx_puff")) {
        const g = this.add.graphics();
        g.fillStyle(16775660, 0.9);
        g.fillCircle(12, 12, 10);
        g.generateTexture("fx_puff", 24, 24);
        g.destroy();
      }
    }
    computeLayout(w, h) {
      const compact = h < 460;
      const topPad = compact ? 48 : Math.max(58, Math.min(72, h * 0.1));
      const trayHeight = compact ? Math.max(96, Math.min(114, h * 0.28)) : Math.max(130, Math.min(182, h * 0.27));
      const trayTop = h - trayHeight;
      const stageTop = topPad + (compact ? 4 : 8);
      const stageBottom = trayTop - (compact ? 6 : 12);
      const stageH = Math.max(120, stageBottom - stageTop);
      const sideMargin = Math.max(18, Math.min(34, w * 0.028));
      const availW = w - sideMargin * 2;
      const cardGap = Math.max(8, Math.min(16, availW * 0.014));
      const cardW = Math.min((availW - cardGap * 4) / 5, trayHeight * 1.24, 196);
      const cardH = Math.min(trayHeight - (compact ? 14 : 22), cardW * 0.86);
      const slotW = Math.min(cardW * 0.96, (availW - 24) / 5.15);
      const slotH = Math.min(cardH * 0.96, stageH * 0.44);
      const minCenterY = stageTop + slotH * 0.5 + (compact ? 16 : 22);
      const maxCenterY = stageBottom - slotH * 0.5 - 6;
      const stationPts = STATIONS.map((st) => {
        const x = sideMargin + slotW * 0.5 + st.index * ((availW - slotW) / 4);
        const rawY = stageTop + st.ny * stageH;
        const y = import_phaser.default.Math.Clamp(rawY, minCenterY, maxCenterY);
        return { x, y };
      });
      const totalCardsW = cardW * 5 + cardGap * 4;
      const trayStartX = (w - totalCardsW) / 2 + cardW / 2;
      const trayCenterY = trayTop + trayHeight / 2 + (compact ? 2 : 3);
      const trayPts = Array.from({ length: 5 }, (_, i) => ({
        x: trayStartX + i * (cardW + cardGap),
        y: trayCenterY
      }));
      return {
        w,
        h,
        topPad,
        trayTop,
        trayHeight,
        stageTop,
        stageBottom,
        cardW,
        cardH,
        slotW,
        slotH,
        stationPts,
        trayPts
      };
    }
    fitBackground() {
      const tex = this.textures.get("sketchpad_bg");
      const src = tex.getSourceImage();
      const tw = src?.width || 2048;
      const th = src?.height || 1024;
      const scale = Math.max(this.layout.w / tw, this.layout.h / th);
      this.bgImage.setPosition(this.layout.w / 2, this.layout.h / 2).setScale(scale);
    }
    loadStory(index, useDirectorsCut) {
      this.storyIndex = index;
      const story = STORIES[index];
      this.directorsCutActive = useDirectorsCut && this.isDirectorsCutUnlocked(story.id);
      this.mistakes = 0;
      this.selectedCardId = null;
      this.hoveredStation = null;
      this.clueTargetStation = null;
      for (const s of this.stations) s.container.destroy();
      for (const c of this.cards) c.container.destroy();
      this.stations = [];
      this.cards = [];
      this.drawMountainAndTray();
      this.buildStations();
      this.buildScrambledCards(story);
    }
    getActiveBeatForStation(story, stationIdx) {
      if (this.directorsCutActive && stationIdx === story.directorsCut.replacesStationIndex) {
        return story.directorsCut;
      }
      return story.beats[stationIdx];
    }
    drawMountainAndTray() {
      const { w, h, trayTop, trayHeight, stationPts } = this.layout;
      const g = this.mountainGfx;
      g.clear();
      const curvePoints = stationPts.map((p) => new import_phaser.default.Math.Vector2(p.x, p.y));
      const spline = new import_phaser.default.Curves.Spline(curvePoints);
      const sampled = spline.getPoints(64);
      const peakY = stationPts[2].y;
      const baseY = stationPts[0].y;
      g.lineStyle(1, 9203023, 0.22);
      for (let i = 0; i <= 3; i++) {
        const ly = import_phaser.default.Math.Linear(peakY, baseY, i / 3);
        g.beginPath();
        g.moveTo(26, ly);
        g.lineTo(w - 26, ly);
        g.strokePath();
      }
      g.fillStyle(14264411, 0.14);
      g.beginPath();
      g.moveTo(sampled[0].x, trayTop - 4);
      for (const pt of sampled) {
        g.lineTo(pt.x, pt.y);
      }
      g.lineTo(sampled[sampled.length - 1].x, trayTop - 4);
      g.closePath();
      g.fillPath();
      g.lineStyle(4, 4928807, 0.55);
      g.beginPath();
      g.moveTo(sampled[0].x, sampled[0].y);
      for (let i = 1; i < sampled.length; i++) {
        g.lineTo(sampled[i].x, sampled[i].y);
      }
      g.strokePath();
      const placedCount = this.stations.filter((s) => s.card !== null).length;
      if (placedCount > 0) {
        const progressFrac = Math.min(1, placedCount / 5);
        const maxIdx = Math.max(1, Math.floor(progressFrac * (sampled.length - 1)));
        g.lineStyle(6, 14851372, 0.92);
        g.beginPath();
        g.moveTo(sampled[0].x, sampled[0].y);
        for (let i = 1; i <= maxIdx; i++) {
          g.lineTo(sampled[i].x, sampled[i].y);
        }
        g.strokePath();
      }
      const tg = this.trayGfx;
      tg.clear();
      tg.fillStyle(2891286, 0.12);
      tg.fillRoundedRect(10, trayTop - 4, w - 20, trayHeight + 6, 14);
      tg.fillStyle(15984328, 0.9);
      tg.fillRoundedRect(12, trayTop, w - 24, trayHeight - 4, 12);
      tg.lineStyle(2.5, 3876636, 0.85);
      tg.strokeRoundedRect(12, trayTop, w - 24, trayHeight - 4, 12);
    }
    buildStations() {
      const { slotW, slotH, stationPts, h } = this.layout;
      const compact = h < 460;
      for (let i = 0; i < STATIONS.length; i++) {
        const meta = STATIONS[i];
        const pt = stationPts[i];
        const container = this.add.container(pt.x, pt.y).setDepth(20);
        const bg = this.add.graphics();
        const labelText = this.add.text(0, -slotH / 2 - (compact ? 11 : 14), meta.shortLabel.toUpperCase(), {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? "10.5px" : "12px",
          fontStyle: "bold",
          color: meta.index === 2 ? "#a53a24" : "#3a261b",
          backgroundColor: "rgba(248,240,220,0.92)",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5, 0.5);
        const subText = this.add.text(0, 4, `${meta.elevationLabel}
Tap or Drop Here`, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? "10px" : "11.5px",
          color: "#6b513e",
          align: "center"
        }).setOrigin(0.5, 0.5);
        const checkBadge = this.add.text(slotW / 2 - 8, -slotH / 2 + 8, "\u2713", {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "15px",
          fontStyle: "bold",
          color: "#fffaf0",
          backgroundColor: "#3f7a56",
          padding: { x: 5, y: 1 }
        }).setOrigin(0.5, 0.5).setVisible(false);
        container.add([bg, labelText, subText, checkBadge]);
        container.setSize(slotW, slotH);
        container.setInteractive({ useHandCursor: true });
        const slot = {
          index: i,
          container,
          bg,
          labelText,
          subText,
          checkBadge,
          x: pt.x,
          y: pt.y,
          card: null,
          highlightPulse: 0
        };
        container.on("pointerdown", () => {
          if (this.screen !== "playing") return;
          if (slot.card !== null) return;
          if (this.selectedCardId) {
            this.placeCardAtStation(this.selectedCardId, slot.index);
          }
        });
        this.stations.push(slot);
      }
      this.redrawStations();
    }
    redrawStations() {
      const { slotW, slotH } = this.layout;
      for (const s of this.stations) {
        const g = s.bg;
        g.clear();
        const isPeak = s.index === 2;
        const isHovered = this.hoveredStation === s.index;
        const isClue = this.clueTargetStation === s.index;
        const isFilled = s.card !== null;
        g.fillStyle(2891286, 0.14);
        g.fillRoundedRect(-slotW / 2 + 3, -slotH / 2 + 4, slotW, slotH, 10);
        const fillColor = isFilled ? 16512227 : isHovered || isClue ? 16774095 : 16248020;
        g.fillStyle(fillColor, isFilled ? 0.96 : 0.86);
        g.fillRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH, 10);
        const borderColor = isFilled ? 4160086 : isHovered ? 14257195 : isClue ? 12077618 : isPeak ? 12077618 : 7032635;
        const borderW = isHovered || isClue || isPeak ? 3 : 2;
        g.lineStyle(borderW, borderColor, 0.95);
        g.strokeRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH, 10);
        if ((isHovered || isClue) && !isFilled) {
          g.lineStyle(5, 15909198, 0.45);
          g.strokeRoundedRect(
            -slotW / 2 - 4,
            -slotH / 2 - 4,
            slotW + 8,
            slotH + 8,
            13
          );
        }
        s.subText.setVisible(!isFilled);
        s.checkBadge.setVisible(isFilled);
      }
    }
    buildScrambledCards(story) {
      const { cardW, cardH, trayPts, h } = this.layout;
      const compact = h < 460;
      const order = [2, 4, 0, 3, 1];
      const shift = this.storyIndex % 5;
      const scrambled = order.map((v) => (v + shift) % 5);
      scrambled.forEach((stationIdx, homeIndex) => {
        const beat = this.getActiveBeatForStation(story, stationIdx);
        const pt = trayPts[homeIndex];
        const container = this.add.container(pt.x, pt.y).setDepth(40 + homeIndex);
        const bg = this.add.graphics();
        const pad = compact ? 5 : 7;
        const imgW = cardW - pad * 2;
        const imgH = Math.min(cardH * (compact ? 0.5 : 0.58), imgW * 0.72);
        const imgY = -cardH / 2 + pad + imgH / 2;
        const art = this.add.image(0, imgY, beat.imageKey);
        art.setDisplaySize(imgW, imgH);
        const titleY = imgY + imgH / 2 + (compact ? 17 : 13);
        const titleText = this.add.text(0, titleY, beat.title, {
          fontFamily: '"Spectral", serif',
          fontSize: compact ? "10.5px" : "13px",
          fontStyle: "bold",
          color: "#2c1e16",
          align: "center",
          wordWrap: { width: cardW - 10 }
        }).setOrigin(0.5, 0.5);
        const captionText = this.add.text(0, titleY + (compact ? 14 : 18), beat.shortCaption, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? "9px" : "10.5px",
          color: "#5c4333",
          align: "center",
          wordWrap: { width: cardW - 12 }
        }).setOrigin(0.5, 0.5).setVisible(!compact || cardH >= 96);
        const badgeText = this.add.text(-cardW / 2 + 12, -cardH / 2 + 11, beat.isDirectorsCut ? "\u2605" : "", {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "14px",
          color: "#fffaf0",
          backgroundColor: "#d98c2b",
          padding: { x: 4, y: 1 }
        }).setOrigin(0.5, 0.5).setVisible(Boolean(beat.isDirectorsCut));
        container.add([bg, art, titleText, captionText, badgeText]);
        container.setSize(cardW, cardH);
        container.setInteractive({ draggable: true, useHandCursor: true });
        const item = {
          beat,
          container,
          bg,
          art,
          titleText,
          captionText,
          badgeText,
          homeIndex,
          homeX: pt.x,
          homeY: pt.y,
          placedStation: null,
          dragging: false,
          dragMoved: false,
          downX: pt.x,
          downY: pt.y
        };
        container.on("pointerdown", (pointer) => {
          if (this.screen !== "playing" || item.placedStation !== null) return;
          this.audio.unlockAndStartBgm();
          item.dragMoved = false;
          item.downX = pointer.x;
          item.downY = pointer.y;
        });
        this.drawCardFrame(item, false);
        this.cards.push(item);
      });
    }
    drawCardFrame(item, selected) {
      const { cardW, cardH } = this.layout;
      const g = item.bg;
      g.clear();
      g.fillStyle(2365200, selected ? 0.34 : 0.2);
      g.fillRoundedRect(-cardW / 2 + 3, -cardH / 2 + 5, cardW, cardH, 9);
      const fill = item.beat.isDirectorsCut ? 16774356 : 16644330;
      g.fillStyle(fill, 1);
      g.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 9);
      const borderCol = selected ? 14257195 : item.beat.isDirectorsCut ? 14257195 : item.placedStation !== null ? 4160086 : 2891286;
      g.lineStyle(selected ? 3.5 : 2, borderCol, 1);
      g.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 9);
      if (selected) {
        g.lineStyle(4, 16173415, 0.55);
        g.strokeRoundedRect(-cardW / 2 - 4, -cardH / 2 - 4, cardW + 8, cardH + 8, 12);
      }
    }
    toggleSelectCard(card) {
      if (card.placedStation !== null) return;
      if (this.selectedCardId === card.beat.id) {
        this.clearSelection();
      } else {
        this.selectCard(card);
      }
    }
    selectCard(card) {
      this.clearSelection();
      this.selectedCardId = card.beat.id;
      this.drawCardFrame(card, true);
      card.container.setDepth(95);
      this.tweens.add({
        targets: card.container,
        y: card.homeY - 10,
        scaleX: 1.04,
        scaleY: 1.04,
        duration: 140,
        ease: "Back.easeOut"
      });
      this.bus.emit("card-selected", card.beat);
      this.emitState();
    }
    clearSelection() {
      if (!this.selectedCardId) return;
      const prev = this.cards.find((c) => c.beat.id === this.selectedCardId);
      this.selectedCardId = null;
      if (prev && prev.placedStation === null) {
        this.drawCardFrame(prev, false);
        this.returnCardToHome(prev, true);
      }
      this.bus.emit("card-selected", null);
      this.emitState();
    }
    attemptPlacement(card, stationIndex) {
      const slot = this.stations[stationIndex];
      if (!slot || slot.card !== null) {
        this.returnCardToHome(card, false);
        return false;
      }
      if (card.beat.stationIndex === stationIndex) {
        card.placedStation = stationIndex;
        slot.card = card;
        this.selectedCardId = null;
        this.bus.emit("card-selected", null);
        if (this.clueTargetStation === stationIndex) {
          this.clueTargetStation = null;
        }
        card.container.disableInteractive();
        card.container.setDepth(30 + stationIndex);
        const scaleX = this.layout.slotW / this.layout.cardW;
        const scaleY = this.layout.slotH / this.layout.cardH;
        const fitScale = Math.min(scaleX, scaleY);
        this.drawCardFrame(card, false);
        this.tweens.killTweensOf(card.container);
        this.tweens.add({
          targets: card.container,
          x: slot.x,
          y: slot.y,
          scaleX: fitScale,
          scaleY: fitScale,
          angle: 0,
          duration: 240,
          ease: "Back.easeOut"
        });
        const placedCount = this.stations.filter((s) => s.card !== null).length;
        this.score += 100 + stationIndex * 20;
        this.saveData.totalScore = this.score;
        this.audio.playCardSnap(stationIndex, placedCount);
        this.spawnGoldenSparkles(slot.x, slot.y);
        this.drawMountainAndTray();
        this.redrawStations();
        this.emitState();
        if (placedCount === 5) {
          const story = this.getCurrentStory();
          if (!this.saveData.completedStoryIds.includes(story.id)) {
            this.saveData.completedStoryIds.push(story.id);
          }
          if (!this.saveData.unlockedDirectorsCuts.includes(story.id)) {
            this.saveData.unlockedDirectorsCuts.push(story.id);
          }
          this.onSaveDirty(this.saveData);
          this.time.delayedCall(700, () => {
            if (this.screen === "playing") {
              this.startMiniFilm(this.directorsCutActive);
            }
          });
        }
        return true;
      } else {
        this.mistakes += 1;
        this.audio.playInkBlotError();
        this.spawnInkBlotSplatter(slot.x, slot.y);
        const targetLabel = STATIONS[stationIndex].label;
        this.bus.emit(
          "continuity-break",
          `Continuity Break at ${targetLabel}! ${card.beat.wrongHint}`
        );
        this.tweens.killTweensOf(card.container);
        this.tweens.add({
          targets: card.container,
          x: slot.x + 8,
          duration: 55,
          yoyo: true,
          repeat: 2,
          onComplete: () => {
            this.clearSelection();
            this.returnCardToHome(card, false);
          }
        });
        this.emitState();
        return false;
      }
    }
    returnCardToHome(card, fast) {
      card.container.setDepth(40 + card.homeIndex);
      this.tweens.killTweensOf(card.container);
      this.tweens.add({
        targets: card.container,
        x: card.homeX,
        y: card.homeY,
        scaleX: 1,
        scaleY: 1,
        angle: 0,
        duration: fast ? 140 : 220,
        ease: "Quad.easeOut"
      });
    }
    findNearestEmptyStation(x, y) {
      const maxDist = Math.max(this.layout.slotW * 0.78, 86);
      let bestIdx = null;
      let bestDist = maxDist;
      for (const s of this.stations) {
        if (s.card !== null) continue;
        const d = import_phaser.default.Math.Distance.Between(x, y, s.x, s.y);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = s.index;
        }
      }
      return bestIdx;
    }
    findCardByContainer(obj) {
      return this.cards.find((c) => c.container === obj);
    }
    spawnGoldenSparkles(x, y) {
      const emitter = this.add.particles(x, y, "fx_sparkle", {
        speed: { min: 45, max: 145 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.75, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: 620,
        quantity: 14,
        tint: [16173658, 15177772, 16774614],
        emitting: false
      });
      emitter.setDepth(150);
      emitter.explode(14);
      this.time.delayedCall(700, () => emitter.destroy());
    }
    spawnInkBlotSplatter(x, y) {
      const emitter = this.add.particles(x, y, "fx_ink_blot", {
        speed: { min: 35, max: 125 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.9, end: 0.15 },
        alpha: { start: 0.9, end: 0 },
        lifespan: 540,
        quantity: 12,
        tint: [2759446, 4991008, 3877438],
        emitting: false
      });
      emitter.setDepth(150);
      emitter.explode(12);
      this.time.delayedCall(620, () => emitter.destroy());
    }
    playPageFlipTransition(onMidpoint) {
      this.audio.playPageFlip();
      const { w, h } = this.layout;
      const progress = { t: 0 };
      let swapped = false;
      this.tweens.add({
        targets: progress,
        t: 1,
        duration: 460,
        ease: "Cubic.easeInOut",
        onUpdate: () => {
          const g = this.pageFlipGfx;
          g.clear();
          const x = w * (1 - progress.t);
          const foldW = Math.sin(progress.t * Math.PI) * Math.min(110, w * 0.16);
          if (progress.t >= 0.48 && !swapped) {
            swapped = true;
            onMidpoint?.();
          }
          g.fillStyle(2365200, 0.25 * Math.sin(progress.t * Math.PI));
          g.fillRect(x - foldW * 0.7, 0, foldW * 0.7, h);
          g.fillStyle(16181968, 0.96);
          g.fillRect(x, 0, foldW, h);
          g.lineStyle(2, 6046515, 0.5);
          g.lineBetween(x, 0, x, h);
        },
        onComplete: () => {
          this.pageFlipGfx.clear();
        }
      });
    }
    swapDirectorsCutOnMountain(enableDc) {
      const story = this.getCurrentStory();
      const idx = story.directorsCut.replacesStationIndex;
      const slot = this.stations[idx];
      if (!slot || !slot.card) return;
      const newBeat = enableDc ? story.directorsCut : story.beats[idx];
      const card = slot.card;
      card.beat = newBeat;
      card.art.setTexture(newBeat.imageKey);
      const pad = this.layout.h < 460 ? 5 : 7;
      const imgW = this.layout.cardW - pad * 2;
      const imgH = Math.min(this.layout.cardH * 0.58, imgW * 0.72);
      card.art.setDisplaySize(imgW, imgH);
      card.titleText.setText(newBeat.title);
      card.captionText.setText(newBeat.shortCaption);
      card.badgeText.setText(enableDc ? "\u2605" : "").setVisible(enableDc);
      this.drawCardFrame(card, false);
      this.spawnGoldenSparkles(slot.x, slot.y);
    }
    // ---------- Animated Mini-Film Cinema ----------
    buildCinemaLayer() {
      this.cinemaContainer = this.add.container(0, 0).setDepth(200).setVisible(false);
      this.cinemaBackdrop = this.add.rectangle(0, 0, this.layout.w, this.layout.h, 1576972, 0.92).setOrigin(0, 0);
      this.cinemaFrameGfx = this.add.graphics();
      this.cinemaArt = this.add.image(this.layout.w / 2, this.layout.h / 2, "card_owl_1");
      this.cinemaMaskGfx = this.add.graphics().setVisible(false);
      this.cinemaMask = this.cinemaMaskGfx.createGeometryMask();
      this.cinemaArt.setMask(this.cinemaMask);
      this.cinemaParticles = this.add.particles(0, 0, "fx_sparkle", {
        x: { min: 0, max: this.layout.w },
        y: { min: 0, max: this.layout.h },
        speedY: { min: -28, max: -8 },
        speedX: { min: -16, max: 16 },
        scale: { start: 0.55, end: 0 },
        alpha: { start: 0.85, end: 0 },
        lifespan: 1800,
        frequency: 110,
        emitting: false
      });
      this.cinemaContainer.add([
        this.cinemaBackdrop,
        this.cinemaFrameGfx,
        this.cinemaArt,
        this.cinemaParticles
      ]);
    }
    layoutCinema() {
      const { w, h } = this.layout;
      this.cinemaBackdrop.setSize(w, h);
      const compact = h < 450;
      const topReserve = compact ? 54 : 74;
      const bottomReserve = compact ? 92 : 126;
      const availH = Math.max(150, h - topReserve - bottomReserve);
      const availW = Math.min(w - 40, availH * (4 / 3));
      const frameW = availW;
      const frameH = frameW * (3 / 4);
      const cx = w / 2;
      const cy = topReserve + availH / 2;
      this.cinemaMaskGfx.clear();
      this.cinemaMaskGfx.fillStyle(16777215, 1);
      this.cinemaMaskGfx.fillRoundedRect(
        cx - frameW / 2,
        cy - frameH / 2,
        frameW,
        frameH,
        8
      );
      const fg = this.cinemaFrameGfx;
      fg.clear();
      fg.fillStyle(2628372, 1);
      fg.fillRoundedRect(
        cx - frameW / 2 - 14,
        cy - frameH / 2 - 14,
        frameW + 28,
        frameH + 28,
        12
      );
      fg.lineStyle(3, 15184452, 0.9);
      fg.strokeRoundedRect(
        cx - frameW / 2 - 14,
        cy - frameH / 2 - 14,
        frameW + 28,
        frameH + 28,
        12
      );
      fg.fillStyle(16314588, 0.55);
      const holes = 6;
      for (let i = 0; i < holes; i++) {
        const hy = cy - frameH / 2 + 14 + i / (holes - 1) * (frameH - 28);
        fg.fillRoundedRect(cx - frameW / 2 - 10, hy - 4, 6, 8, 2);
        fg.fillRoundedRect(cx + frameW / 2 + 4, hy - 4, 6, 8, 2);
      }
      this.cinemaArt.setPosition(cx, cy);
      this.cinemaArt.setData("frameW", frameW);
      this.cinemaArt.setData("frameH", frameH);
      this.cinemaArt.setData("cx", cx);
      this.cinemaArt.setData("cy", cy);
    }
    showCinemaBeat(beatIdx) {
      const beat = this.cinemaBeats[beatIdx];
      if (!beat) return;
      this.cinemaArt.setTexture(beat.imageKey);
      const frameW = this.cinemaArt.getData("frameW") || 560;
      const frameH = this.cinemaArt.getData("frameH") || 420;
      const cx = this.cinemaArt.getData("cx") || this.layout.w / 2;
      const cy = this.cinemaArt.getData("cy") || this.layout.h / 2;
      const tex = this.textures.get(beat.imageKey);
      const src = tex.getSourceImage();
      const tw = src?.width || 592;
      const th = src?.height || 448;
      const baseScale = Math.max(frameW / tw, frameH / th);
      if (this.cinemaKenBurnsTween) {
        this.cinemaKenBurnsTween.stop();
      }
      const panDir = beatIdx % 2 === 0 ? 1 : -1;
      const startScale = beatIdx === 2 ? baseScale * 1.02 : baseScale * 1.04;
      const endScale = beatIdx === 2 ? baseScale * 1.15 : baseScale * 1.11;
      this.cinemaArt.setPosition(cx - panDir * 10, cy + 4).setScale(startScale).setAlpha(0.15);
      this.tweens.add({
        targets: this.cinemaArt,
        alpha: 1,
        duration: 320,
        ease: "Quad.easeOut"
      });
      this.cinemaKenBurnsTween = this.tweens.add({
        targets: this.cinemaArt,
        scaleX: endScale,
        scaleY: endScale,
        x: cx + panDir * 10,
        y: cy - 4,
        duration: this.cinemaBeatDuration * 1e3,
        ease: "Sine.easeInOut"
      });
      this.configureCinemaParticles(beat.celEffect, cx, cy, frameW, frameH);
      this.audio.playFilmBeatScore(beatIdx, Boolean(beat.isDirectorsCut));
      this.bus.emit("cinema-beat", {
        beatIndex: beatIdx,
        beat,
        station: STATIONS[beatIdx],
        story: this.getCurrentStory()
      });
    }
    configureCinemaParticles(effect, cx, cy, frameW, frameH) {
      this.cinemaParticles.stop();
      this.cinemaParticles.setPosition(cx, cy);
      this.cinemaParticles.setConfig({
        x: { min: -frameW / 2, max: frameW / 2 },
        y: { min: -frameH / 2, max: frameH / 2 },
        speedY: { min: -28, max: -8 },
        speedX: { min: -16, max: 16 },
        scale: { start: 0.55, end: 0 },
        alpha: { start: 0.85, end: 0 },
        lifespan: 1800,
        frequency: 110
      });
      if (effect === "flour") {
        this.cinemaParticles.setTexture("fx_puff");
        this.cinemaParticles.setParticleTint(16775920);
      } else if (effect === "waves") {
        this.cinemaParticles.setTexture("fx_puff");
        this.cinemaParticles.setParticleTint(11067647);
      } else if (effect === "wind") {
        this.cinemaParticles.setTexture("fx_sparkle");
        this.cinemaParticles.setParticleTint(16770208);
      } else {
        this.cinemaParticles.setTexture("fx_sparkle");
        this.cinemaParticles.setParticleTint(16173658);
      }
      this.cinemaParticles.start();
    }
    finishCinema() {
      this.stopCinemaVisuals();
      this.screen = "complete";
      this.audio.setBgmDuck(false);
      this.audio.playDirectorsCutFanfare();
      this.emitState();
      this.bus.emit("story-complete", {
        story: this.getCurrentStory(),
        mistakes: this.mistakes,
        score: this.score,
        directorsCutActive: this.directorsCutActive
      });
    }
    stopCinemaVisuals() {
      this.cinemaActive = false;
      if (this.cinemaKenBurnsTween) {
        this.cinemaKenBurnsTween.stop();
        this.cinemaKenBurnsTween = null;
      }
      this.cinemaParticles.stop();
      this.cinemaContainer.setVisible(false);
    }
    // ---------- Responsive Resize ----------
    handleResize(w, h) {
      if (!this.ready || w <= 0 || h <= 0) return;
      this.layout = this.computeLayout(w, h);
      this.fitBackground();
      this.drawMountainAndTray();
      const { slotW, slotH, cardW, cardH, stationPts, trayPts } = this.layout;
      const compact = h < 460;
      for (let i = 0; i < this.stations.length; i++) {
        const s = this.stations[i];
        const pt = stationPts[i];
        s.x = pt.x;
        s.y = pt.y;
        s.container.setPosition(pt.x, pt.y);
        s.container.setSize(slotW, slotH);
        s.labelText.setPosition(0, -slotH / 2 - (compact ? 11 : 14));
        s.checkBadge.setPosition(slotW / 2 - 8, -slotH / 2 + 8);
      }
      this.redrawStations();
      const fitScale = Math.min(slotW / cardW, slotH / cardH);
      const pad = compact ? 5 : 7;
      const imgW = cardW - pad * 2;
      const imgH = Math.min(cardH * (compact ? 0.5 : 0.58), imgW * 0.72);
      const imgY = -cardH / 2 + pad + imgH / 2;
      const titleY = imgY + imgH / 2 + (compact ? 17 : 13);
      for (const c of this.cards) {
        const home = trayPts[c.homeIndex];
        c.homeX = home.x;
        c.homeY = home.y;
        c.container.setSize(cardW, cardH);
        c.art.setPosition(0, imgY).setDisplaySize(imgW, imgH);
        c.titleText.setPosition(0, titleY).setWordWrapWidth(cardW - 10);
        c.captionText.setPosition(0, titleY + (compact ? 14 : 18)).setWordWrapWidth(cardW - 12).setVisible(!compact || cardH >= 96);
        c.badgeText.setPosition(-cardW / 2 + 12, -cardH / 2 + 11);
        if (c.placedStation !== null) {
          const s = this.stations[c.placedStation];
          c.container.setPosition(s.x, s.y).setScale(fitScale);
        } else {
          c.container.setPosition(c.homeX, c.homeY).setScale(1);
        }
        this.drawCardFrame(c, this.selectedCardId === c.beat.id);
      }
      if (this.cinemaActive) {
        this.layoutCinema();
      }
    }
    // ---------- Hardware Gamepad Support ----------
    pollGamepad() {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (!pad) return;
      const btnA = Boolean(pad.buttons[0]?.pressed);
      const btnY = Boolean(pad.buttons[3]?.pressed);
      const lb = Boolean(pad.buttons[4]?.pressed);
      const rb = Boolean(pad.buttons[5]?.pressed);
      const axisX = pad.axes[0] || 0;
      const justPressed = (idx, val) => {
        const prev = this.prevGamepadButtons[idx] || false;
        this.prevGamepadButtons[idx] = val;
        return val && !prev;
      };
      if (justPressed(0, btnA)) {
        if (this.screen === "title") {
          this.enterGameplayFromTitle();
        } else if (this.screen === "cinema") {
          this.advanceCinemaBeat();
        } else if (this.screen === "playing") {
          if (!this.selectedCardId) {
            const first = this.cards.find((c) => c.placedStation === null);
            if (first) this.selectCard(first);
          } else {
            this.placeCardAtStation(this.selectedCardId, this.gamepadFocusStation);
          }
        }
      }
      if (justPressed(3, btnY) && this.screen === "playing") {
        this.triggerClue();
      }
      if ((justPressed(4, lb) || axisX < -0.6 && this.prevGamepadAxisX >= -0.6) && this.screen === "playing") {
        this.gamepadFocusStation = (this.gamepadFocusStation + 4) % 5;
        this.hoveredStation = this.gamepadFocusStation;
        this.redrawStations();
      }
      if ((justPressed(5, rb) || axisX > 0.6 && this.prevGamepadAxisX <= 0.6) && this.screen === "playing") {
        this.gamepadFocusStation = (this.gamepadFocusStation + 1) % 5;
        this.hoveredStation = this.gamepadFocusStation;
        this.redrawStations();
      }
      this.prevGamepadAxisX = axisX;
    }
    emitState() {
      this.bus.emit("state-changed", this.getState());
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    scene;
    audio;
    titleOverlay;
    btnStart;
    coverControlsNote;
    hudTop;
    storyTabsEl;
    storyTitleEl;
    storySubEl;
    tensionFillPath;
    tensionCountEl;
    btnDcToggle;
    btnMentor;
    btnMute;
    muteIcon;
    hintPill;
    mentorBubble;
    mentorText;
    btnMentorSpot;
    btnMentorClose;
    continuityToast;
    cinemaOverlay;
    cinemaStationLabel;
    cinemaDcPill;
    cinemaBeatTitle;
    cinemaCaption;
    cinemaDots;
    btnCinemaNext;
    btnCinemaSkip;
    completeOverlay;
    completeKicker;
    completeTitle;
    completeStats;
    dcThumb;
    dcTitle;
    dcDesc;
    btnSwapDc;
    btnReplayFilm;
    btnNextStory;
    toastTimer = null;
    lastPlacedCount = 0;
    sceneReady = false;
    constructor(scene, audio) {
      this.scene = scene;
      this.audio = audio;
      this.titleOverlay = document.getElementById("title-overlay");
      this.btnStart = document.getElementById("btn-start");
      this.coverControlsNote = document.getElementById("cover-controls-note");
      this.hudTop = document.getElementById("hud-top");
      this.storyTabsEl = document.getElementById("story-tabs");
      this.storyTitleEl = document.getElementById("hud-story-title");
      this.storySubEl = document.getElementById("hud-story-sub");
      this.tensionFillPath = document.getElementById("tension-fill-path");
      this.tensionCountEl = document.getElementById("hud-tension-count");
      this.btnDcToggle = document.getElementById("btn-dc-toggle");
      this.btnMentor = document.getElementById("btn-mentor");
      this.btnMute = document.getElementById("btn-mute");
      this.muteIcon = document.getElementById("mute-icon");
      this.hintPill = document.getElementById("hint-pill");
      this.mentorBubble = document.getElementById("mentor-bubble");
      this.mentorText = document.getElementById("mentor-text");
      this.btnMentorSpot = document.getElementById("btn-mentor-spot");
      this.btnMentorClose = document.getElementById("btn-mentor-close");
      this.continuityToast = document.getElementById("continuity-toast");
      this.cinemaOverlay = document.getElementById("cinema-overlay");
      this.cinemaStationLabel = document.getElementById("cinema-station-label");
      this.cinemaDcPill = document.getElementById("cinema-dc-pill");
      this.cinemaBeatTitle = document.getElementById("cinema-beat-title");
      this.cinemaCaption = document.getElementById("cinema-caption");
      this.cinemaDots = document.getElementById("cinema-dots");
      this.btnCinemaNext = document.getElementById("btn-cinema-next");
      this.btnCinemaSkip = document.getElementById("btn-cinema-skip");
      this.completeOverlay = document.getElementById("complete-overlay");
      this.completeKicker = document.getElementById("complete-kicker");
      this.completeTitle = document.getElementById("complete-title");
      this.completeStats = document.getElementById("complete-stats");
      this.dcThumb = document.getElementById("dc-thumb");
      this.dcTitle = document.getElementById("dc-title");
      this.dcDesc = document.getElementById("dc-desc");
      this.btnSwapDc = document.getElementById("btn-swap-dc");
      this.btnReplayFilm = document.getElementById("btn-replay-film");
      this.btnNextStory = document.getElementById("btn-next-story");
      this.btnStart.disabled = true;
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        this.coverControlsNote.textContent = "Drag or tap scene cards to plot all 3 original tales";
        this.storySubEl.textContent = "Drag or tap cards onto the mountain";
      }
      this.bindDomEvents();
      this.bindSceneEvents();
      this.syncMuteIcon();
    }
    bindDomEvents() {
      this.btnStart.addEventListener("click", () => {
        if (!this.sceneReady) return;
        this.scene.enterGameplayFromTitle();
      });
      this.btnMentor.addEventListener("click", () => {
        this.scene.triggerClue();
      });
      this.btnMentorSpot.addEventListener("click", () => {
        this.scene.highlightClueCard();
        this.mentorBubble.classList.add("hidden");
      });
      this.btnMentorClose.addEventListener("click", () => {
        this.mentorBubble.classList.add("hidden");
        this.scene.clearClueHighlight();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.syncMuteIcon();
      });
      this.btnDcToggle.addEventListener("click", () => {
        this.scene.toggleDirectorsCut();
      });
      this.btnCinemaNext.addEventListener("click", () => {
        this.scene.advanceCinemaBeat();
      });
      this.btnCinemaSkip.addEventListener("click", () => {
        this.scene.skipCinema();
      });
      this.btnSwapDc.addEventListener("click", () => {
        this.completeOverlay.classList.add("hidden");
        this.scene.startMiniFilm(true);
      });
      this.btnReplayFilm.addEventListener("click", () => {
        this.completeOverlay.classList.add("hidden");
        this.scene.startMiniFilm(false);
      });
      this.btnNextStory.addEventListener("click", () => {
        this.completeOverlay.classList.add("hidden");
        const nextIdx = (this.scene.getState().storyIndex + 1) % STORIES.length;
        this.scene.startStory(nextIdx);
      });
    }
    bindSceneEvents() {
      this.scene.bus.on("scene-ready", () => {
        this.sceneReady = true;
        this.btnStart.disabled = false;
        this.renderStoryTabs(this.scene.getState());
      });
      this.scene.bus.on("state-changed", (state) => {
        this.syncUI(state);
      });
      this.scene.bus.on("card-selected", (beat) => {
        if (beat) {
          this.hintPill.textContent = `Selected "${beat.title}" \u2014 tap a mountain station to place it`;
          this.hintPill.classList.remove("hidden");
        } else {
          this.hintPill.classList.add("hidden");
        }
      });
      this.scene.bus.on("mentor-clue", (msg) => {
        this.mentorText.textContent = msg;
        this.mentorBubble.classList.remove("hidden");
      });
      this.scene.bus.on("continuity-break", (msg) => {
        this.showToast(msg);
      });
      this.scene.bus.on(
        "cinema-beat",
        (payload) => {
          this.renderCinemaBeat(payload.beatIndex, payload.beat, payload.station);
        }
      );
      this.scene.bus.on(
        "story-complete",
        (payload) => {
          this.renderCompleteModal(
            payload.story,
            payload.mistakes,
            payload.directorsCutActive
          );
        }
      );
      this.scene.bus.on("toggle-mute-request", () => {
        this.audio.toggleMute();
        this.syncMuteIcon();
      });
    }
    syncUI(state) {
      const story = STORIES[state.storyIndex];
      this.titleOverlay.classList.toggle("hidden", state.screen !== "title");
      this.hudTop.classList.toggle("hidden", state.screen !== "playing");
      this.cinemaOverlay.classList.toggle("hidden", state.screen !== "cinema");
      this.completeOverlay.classList.toggle("hidden", state.screen !== "complete");
      if (state.screen !== "playing") {
        this.mentorBubble.classList.add("hidden");
        this.hintPill.classList.add("hidden");
        this.hideToast();
      } else if (state.placedCount > this.lastPlacedCount) {
        this.hideToast();
      }
      this.lastPlacedCount = state.placedCount;
      this.storyTitleEl.textContent = story.title;
      this.tensionCountEl.textContent = `${state.placedCount}/5`;
      if (this.tensionFillPath) {
        const dashOffset = 80 * (1 - state.placedCount / 5);
        this.tensionFillPath.setAttribute("stroke-dashoffset", String(dashOffset));
      }
      for (let i = 0; i < 5; i++) {
        const dot = document.getElementById(`t-dot-${i}`);
        if (dot) {
          dot.setAttribute(
            "fill",
            i < state.placedCount ? i === 2 ? "#b84a32" : "#d98c2b" : "#c8b391"
          );
        }
      }
      this.btnDcToggle.classList.toggle("hidden", !state.directorsCutUnlocked);
      this.btnDcToggle.textContent = state.directorsCutActive ? "\u2605 Director's Cut: ON" : "\u2605 Director's Cut";
      this.renderStoryTabs(state);
    }
    renderStoryTabs(state) {
      const save = this.scene.getSaveData();
      this.storyTabsEl.innerHTML = "";
      STORIES.forEach((story, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `story-tab${idx === state.storyIndex ? " active" : ""}`;
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", String(idx === state.storyIndex));
        const done = save.completedStoryIds.includes(story.id);
        const label = document.createElement("span");
        label.textContent = story.shortName;
        btn.appendChild(label);
        if (done) {
          const star = document.createElement("span");
          star.className = "badge-star";
          star.textContent = "\u2605";
          star.title = "Completed \xB7 Director's Cut Unlocked";
          btn.appendChild(star);
        }
        btn.addEventListener("click", () => {
          if (idx !== state.storyIndex) {
            this.scene.startStory(idx);
          }
        });
        this.storyTabsEl.appendChild(btn);
      });
    }
    renderCinemaBeat(beatIndex, beat, station) {
      this.cinemaStationLabel.textContent = `${station.shortLabel.toUpperCase()} \xB7 TENSION ${station.tensionPct}%`;
      this.cinemaDcPill.classList.toggle("hidden", !beat.isDirectorsCut);
      this.cinemaBeatTitle.textContent = beat.title;
      this.cinemaCaption.textContent = beat.filmCaption;
      this.btnCinemaNext.textContent = beatIndex === 4 ? "Finish Film \u25B8" : "Next Beat \u25B8";
      this.cinemaDots.innerHTML = "";
      STATIONS.forEach((st, idx) => {
        const el = document.createElement("span");
        el.className = `cinema-dot${idx === beatIndex ? " active" : idx < beatIndex ? " done" : ""}`;
        el.textContent = `${idx + 1}. ${st.label}`;
        this.cinemaDots.appendChild(el);
      });
    }
    renderCompleteModal(story, mistakes, directorsCutActive) {
      this.completeKicker.textContent = directorsCutActive ? "Director's Cut Premiere Complete!" : "That's a Wrap!";
      this.completeTitle.textContent = story.title;
      this.completeStats.textContent = mistakes === 0 ? "Flawless continuity! All 5 plot elevations nailed on the first take." : `All 5 story beats plotted cleanly with ${mistakes} continuity ${mistakes === 1 ? "fix" : "fixes"}.`;
      this.dcThumb.src = story.directorsCut.imagePath;
      this.dcTitle.textContent = `\u2605 Director's Cut: ${story.directorsCut.title}`;
      this.dcDesc.textContent = story.directorsCut.unlockBlurb;
      this.btnSwapDc.textContent = directorsCutActive ? "\u2605 Replay Director's Cut" : "\u2605 Watch Director's Cut";
    }
    showToast(msg) {
      this.continuityToast.innerHTML = `<strong>Ink Blot!</strong> ${msg}`;
      this.continuityToast.classList.remove("hidden");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.hideToast();
      }, 3400);
    }
    hideToast() {
      this.continuityToast.classList.add("hidden");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
        this.toastTimer = null;
      }
    }
    syncMuteIcon() {
      const muted = this.audio.isMuted();
      this.muteIcon.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      this.btnMute.setAttribute("aria-label", muted ? "Unmute audio" : "Mute audio");
    }
  };

  // src/main.ts
  var SAVE_KEY = "plot_mountain_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    completedStoryIds: [],
    unlockedDirectorsCuts: [],
    watchedDirectorsCuts: [],
    totalScore: 0,
    lastStoryIndex: 0
  };
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") return { ...DEFAULT_SAVE };
    const r = raw;
    return {
      schemaVersion: 1,
      completedStoryIds: Array.isArray(r.completedStoryIds) ? r.completedStoryIds.filter((s) => typeof s === "string") : [],
      unlockedDirectorsCuts: Array.isArray(r.unlockedDirectorsCuts) ? r.unlockedDirectorsCuts.filter((s) => typeof s === "string") : [],
      watchedDirectorsCuts: Array.isArray(r.watchedDirectorsCuts) ? r.watchedDirectorsCuts.filter((s) => typeof s === "string") : [],
      totalScore: Number.isFinite(r.totalScore) ? Number(r.totalScore) : 0,
      lastStoryIndex: Number.isFinite(r.lastStoryIndex) ? Math.max(0, Math.min(2, Number(r.lastStoryIndex))) : 0
    };
  }
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
    let currentSave = hydrateSave(loaded);
    const audio = new StudioAudio();
    void audio.preload();
    const scene = new StoryboardScene();
    scene.configure(audio, currentSave, (updated) => {
      currentSave = updated;
      void saveState(SAVE_KEY, currentSave);
    });
    registerAutoSave(() => ({ [SAVE_KEY]: currentSave }), {
      intervalMs: 12e3,
      key: SAVE_KEY
    });
    const hud = new HudController(scene, audio);
    void hud;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#f4e8cd",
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
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        return scene.getState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        game.scene.pause("StoryboardScene");
      },
      resume() {
        game.scene.resume("StoryboardScene");
      },
      startStory(index) {
        scene.startStory(index);
      },
      placeCardAtStation(cardId, stationIndex) {
        return scene.placeCardAtStation(cardId, stationIndex);
      },
      triggerClue() {
        return scene.triggerClue();
      },
      toggleDirectorsCut() {
        return scene.toggleDirectorsCut();
      },
      startMiniFilm(useDirectorsCut) {
        scene.startMiniFilm(useDirectorsCut);
      },
      skipCinema() {
        scene.skipCinema();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVY3ZURYTy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL1N0dWRpb0F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvU3Rvcnlib2FyZFNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEvc3Rvcmllcy50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgbG9hZFN0YXRlLFxuICByZWdpc3RlckF1dG9TYXZlLFxuICBzYXZlU3RhdGUsXG59IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU3R1ZGlvQXVkaW8gfSBmcm9tICcuL2F1ZGlvL1N0dWRpb0F1ZGlvJztcbmltcG9ydCB7IFN0b3J5Ym9hcmRTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1N0b3J5Ym9hcmRTY2VuZSc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcbmltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3Bsb3RfbW91bnRhaW5fc2F2ZV92MSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGNvbXBsZXRlZFN0b3J5SWRzOiBbXSxcbiAgdW5sb2NrZWREaXJlY3RvcnNDdXRzOiBbXSxcbiAgd2F0Y2hlZERpcmVjdG9yc0N1dHM6IFtdLFxuICB0b3RhbFNjb3JlOiAwLFxuICBsYXN0U3RvcnlJbmRleDogMCxcbn07XG5cbmZ1bmN0aW9uIGh5ZHJhdGVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICBjb25zdCByID0gcmF3IGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgY29tcGxldGVkU3RvcnlJZHM6IEFycmF5LmlzQXJyYXkoci5jb21wbGV0ZWRTdG9yeUlkcylcbiAgICAgID8gci5jb21wbGV0ZWRTdG9yeUlkcy5maWx0ZXIoKHMpOiBzIGlzIHN0cmluZyA9PiB0eXBlb2YgcyA9PT0gJ3N0cmluZycpXG4gICAgICA6IFtdLFxuICAgIHVubG9ja2VkRGlyZWN0b3JzQ3V0czogQXJyYXkuaXNBcnJheShyLnVubG9ja2VkRGlyZWN0b3JzQ3V0cylcbiAgICAgID8gci51bmxvY2tlZERpcmVjdG9yc0N1dHMuZmlsdGVyKChzKTogcyBpcyBzdHJpbmcgPT4gdHlwZW9mIHMgPT09ICdzdHJpbmcnKVxuICAgICAgOiBbXSxcbiAgICB3YXRjaGVkRGlyZWN0b3JzQ3V0czogQXJyYXkuaXNBcnJheShyLndhdGNoZWREaXJlY3RvcnNDdXRzKVxuICAgICAgPyByLndhdGNoZWREaXJlY3RvcnNDdXRzLmZpbHRlcigocyk6IHMgaXMgc3RyaW5nID0+IHR5cGVvZiBzID09PSAnc3RyaW5nJylcbiAgICAgIDogW10sXG4gICAgdG90YWxTY29yZTogTnVtYmVyLmlzRmluaXRlKHIudG90YWxTY29yZSkgPyBOdW1iZXIoci50b3RhbFNjb3JlKSA6IDAsXG4gICAgbGFzdFN0b3J5SW5kZXg6IE51bWJlci5pc0Zpbml0ZShyLmxhc3RTdG9yeUluZGV4KVxuICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLm1pbigyLCBOdW1iZXIoci5sYXN0U3RvcnlJbmRleCkpKVxuICAgICAgOiAwLFxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIEVuc3VyZSBvZmZsaW5lIGN1cmF0ZWQgZm9udHMgYXJlIGxvYWRlZCBiZWZvcmUgUGhhc2VyIHJlbmRlcnMgQ2FudmFzIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBncmFjZWZ1bGx5IGlmIGZvbnQgbG9hZGluZyBmYWlsc1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGxvYWRlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YT4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gIGxldCBjdXJyZW50U2F2ZSA9IGh5ZHJhdGVTYXZlKGxvYWRlZCk7XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgU3R1ZGlvQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgU3Rvcnlib2FyZFNjZW5lKCk7XG4gIHNjZW5lLmNvbmZpZ3VyZShhdWRpbywgY3VycmVudFNhdmUsICh1cGRhdGVkKSA9PiB7XG4gICAgY3VycmVudFNhdmUgPSB1cGRhdGVkO1xuICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCBjdXJyZW50U2F2ZSk7XG4gIH0pO1xuXG4gIC8vIFJlZ2lzdGVyIHNlYW1sZXNzIHRhYi1jbG9zZSAmIHBlcmlvZGljIGF1dG8tc2F2ZVxuICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IGN1cnJlbnRTYXZlIH0pLCB7XG4gICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gICAga2V5OiBTQVZFX0tFWSxcbiAgfSk7XG5cbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoc2NlbmUsIGF1ZGlvKTtcbiAgdm9pZCBodWQ7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2Y0ZThjZCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gR3JhY2VmdWwgV2ViR0wgY29udGV4dCBsb3NzIGhhbmRsaW5nXG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGRlYnVnICYgcGxheXRlc3QgaGFuZGxlXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBzY2VuZS5nZXRTdGF0ZSgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYW1lLnNjZW5lLnBhdXNlKCdTdG9yeWJvYXJkU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdTdG9yeWJvYXJkU2NlbmUnKTtcbiAgICB9LFxuICAgIHN0YXJ0U3RvcnkoaW5kZXg6IG51bWJlcikge1xuICAgICAgc2NlbmUuc3RhcnRTdG9yeShpbmRleCk7XG4gICAgfSxcbiAgICBwbGFjZUNhcmRBdFN0YXRpb24oY2FyZElkOiBzdHJpbmcsIHN0YXRpb25JbmRleDogbnVtYmVyKSB7XG4gICAgICByZXR1cm4gc2NlbmUucGxhY2VDYXJkQXRTdGF0aW9uKGNhcmRJZCwgc3RhdGlvbkluZGV4KTtcbiAgICB9LFxuICAgIHRyaWdnZXJDbHVlKCkge1xuICAgICAgcmV0dXJuIHNjZW5lLnRyaWdnZXJDbHVlKCk7XG4gICAgfSxcbiAgICB0b2dnbGVEaXJlY3RvcnNDdXQoKSB7XG4gICAgICByZXR1cm4gc2NlbmUudG9nZ2xlRGlyZWN0b3JzQ3V0KCk7XG4gICAgfSxcbiAgICBzdGFydE1pbmlGaWxtKHVzZURpcmVjdG9yc0N1dD86IGJvb2xlYW4pIHtcbiAgICAgIHNjZW5lLnN0YXJ0TWluaUZpbG0odXNlRGlyZWN0b3JzQ3V0KTtcbiAgICB9LFxuICAgIHNraXBDaW5lbWEoKSB7XG4gICAgICBzY2VuZS5za2lwQ2luZW1hKCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbi8qKlxuICogU3R1ZGlvQXVkaW8gbWFuYWdlcyB0aGUgd2FybSBzdHVkaW8gQkdNIHRyYWNrIHZpYSBAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvXG4gKiBhbmQgc3ludGhlc2l6ZXMgZHluYW1pYyBXZWIgQXVkaW8gQVBJIHNvdW5kIGVmZmVjdHMgJiByaXNpbmcgb3JjaGVzdHJhbFxuICogc3RyaW5nL2hhcnAgc3dlbGxzIG9uIHRoZSBzaGFyZWQgYXVkaW8uY29udGV4dC5cbiAqL1xuZXhwb3J0IGNsYXNzIFN0dWRpb0F1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncGxvdF9tb3VudGFpbl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgICBzdHVkaW9fYmdtOiAnYXNzZXRzL2F1ZGlvL3N0dWRpb19iZ20ubXAzJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdzdHVkaW9fYmdtJyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnc3R1ZGlvX2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMyLCBmYWRlTXM6IDkwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0QmdtRHVjayhkdWNrZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm1nci5zZXRCZ21Wb2x1bWUoZHVja2VkID8gMC4xIDogMC4zMik7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHJldHVybiB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEN0eEFuZEJ1cygpOiB7IGN0eDogQXVkaW9Db250ZXh0OyBidXM6IEdhaW5Ob2RlIH0gfCBudWxsIHtcbiAgICBpZiAodGhpcy5tZ3IuaXNNdXRlZCgpKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tZ3IuY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLm1nci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB2b2lkIGN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIHJldHVybiB7IGN0eCwgYnVzIH07XG4gIH1cblxuICAvKiogQ3Jpc3AgdmludGFnZSBwYXBlciBsaWZ0ICYgc29mdCB3b29kZW4gdGFwIHdoZW4gcGlja2luZyB1cCBhIGNhcmQgKi9cbiAgcHVibGljIHBsYXlDYXJkUGlja3VwKCk6IHZvaWQge1xuICAgIGNvbnN0IGFiID0gdGhpcy5nZXRDdHhBbmRCdXMoKTtcbiAgICBpZiAoIWFiKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGJ1cyB9ID0gYWI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gU2hvcnQgZmlsdGVyZWQgcGFwZXIgcnVzdGxlXG4gICAgdGhpcy5wbGF5Tm9pc2VCdXJzdChjdHgsIGJ1cywgbm93LCAwLjA2NSwgMTkwMCwgMS40LCAwLjE2KTtcblxuICAgIC8vIFN1YnRsZSB3YXJtIHdvb2QgdGFwXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgzMjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDUxMCwgbm93ICsgMC4wNSk7XG4gICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDksIG5vdyk7XG4gICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDYpO1xuICAgIG9zYy5jb25uZWN0KGcpLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA2NSk7XG4gIH1cblxuICAvKiogRmxpcHBpbmcgc2tldGNocGFkIHBhcGVyIHBhZ2UgdHJhbnNpdGlvbiBzb3VuZCAqL1xuICBwdWJsaWMgcGxheVBhZ2VGbGlwKCk6IHZvaWQge1xuICAgIGNvbnN0IGFiID0gdGhpcy5nZXRDdHhBbmRCdXMoKTtcbiAgICBpZiAoIWFiKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGJ1cyB9ID0gYWI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gU3dlZXBpbmcgZmlsdGVyZWQgbm9pc2UgcmVzZW1ibGluZyB0dXJuaW5nIHRoaWNrIHNrZXRjaGJvb2sgcGFwZXJcbiAgICBjb25zdCBkdXIgPSAwLjI4O1xuICAgIGNvbnN0IGJ1ZlNpemUgPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogZHVyKTtcbiAgICBjb25zdCBidWYgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZlNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmU2l6ZTsgaSsrKSB7XG4gICAgICBjb25zdCBlbnYgPSBNYXRoLnNpbigoaSAvIGJ1ZlNpemUpICogTWF0aC5QSSk7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBlbnY7XG4gICAgfVxuICAgIGNvbnN0IHNyYyA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBzcmMuYnVmZmVyID0gYnVmO1xuXG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDkwMCwgbm93KTtcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMjYwMCwgbm93ICsgMC4xNCk7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDExMDAsIG5vdyArIGR1cik7XG4gICAgZmlsdGVyLlEudmFsdWUgPSAxLjI7XG5cbiAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZy5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMjYsIG5vdyArIDAuMDkpO1xuICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBkdXIpO1xuXG4gICAgc3JjLmNvbm5lY3QoZmlsdGVyKS5jb25uZWN0KGcpLmNvbm5lY3QoYnVzKTtcbiAgICBzcmMuc3RhcnQobm93KTtcbiAgfVxuXG4gIC8qKlxuICAgKiBBc2NlbmRpbmcgb3JjaGVzdHJhbCBzdHJpbmcgKyBoYXJwIGNob3JkIHN3ZWxsIHdoZW4gcGxhY2luZyBhIGNhcmQgY29ycmVjdGx5LlxuICAgKiBQaXRjaCBhbmQgaGFybW9uaWMgcmljaG5lc3MgY2xpbWIgd2l0aCBgcGxhY2VkQ291bnRgICgxLi41KS5cbiAgICovXG4gIHB1YmxpYyBwbGF5Q2FyZFNuYXAoc3RhdGlvbkluZGV4OiBudW1iZXIsIHBsYWNlZENvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBhYiA9IHRoaXMuZ2V0Q3R4QW5kQnVzKCk7XG4gICAgaWYgKCFhYikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBidXMgfSA9IGFiO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIFRhY3RpbGUgcGFwZXIgc25hcFxuICAgIHRoaXMucGxheU5vaXNlQnVyc3QoY3R4LCBidXMsIG5vdywgMC4wNCwgMjQwMCwgMS44LCAwLjEyKTtcblxuICAgIC8vIFJpc2luZyBtdXNpY2FsIHByb2dyZXNzaW9uIGtleWVkIHRvIHByb2dyZXNzICgxLi41KVxuICAgIGNvbnN0IGNob3JkczogbnVtYmVyW11bXSA9IFtcbiAgICAgIFsyNjEuNjMsIDMyOS42MywgMzkyLjAsIDQ5My44OF0sIC8vIDE6IENtYWo3ICh3YXJtIGJhc2UpXG4gICAgICBbMjkzLjY2LCAzNjkuOTksIDQ0MC4wLCA1NTQuMzddLCAvLyAyOiBEbWFqNyAocmlzaW5nKVxuICAgICAgWzMyOS42MywgNDE1LjMsIDQ5My44OCwgNjU5LjI1XSwgLy8gMzogRW1haiAoc29hcmluZylcbiAgICAgIFszOTIuMCwgNDkzLjg4LCA1ODcuMzMsIDczOS45OV0sIC8vIDQ6IEdtYWo3IChicmlnaHQgYW50aWNpcGF0aW9uKVxuICAgICAgWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV0sIC8vIDU6IEhpZ2ggQ21haiAodHJpdW1waGFudCBjb21wbGV0aW9uISlcbiAgICBdO1xuICAgIGNvbnN0IGlkeCA9IE1hdGgubWF4KDAsIE1hdGgubWluKGNob3Jkcy5sZW5ndGggLSAxLCBwbGFjZWRDb3VudCAtIDEpKTtcbiAgICBjb25zdCBub3RlcyA9IGNob3Jkc1tpZHhdO1xuXG4gICAgLy8gSGFycCBhcnBlZ2dpbyBwbHVja1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wNTU7XG4gICAgICB0aGlzLnBsYXlIYXJwUGx1Y2soY3R4LCBidXMsIGZyZXEsIHQsIDAuMTYsIDAuNTUpO1xuICAgIH0pO1xuXG4gICAgLy8gV2FybSBib3dlZCBzdHJpbmcgc3dlbGxcbiAgICBjb25zdCBzd2VsbER1ciA9IHBsYWNlZENvdW50ID49IDUgPyAxLjE1IDogMC43NTtcbiAgICBjb25zdCBzaGlmdCA9IHN0YXRpb25JbmRleCA9PT0gMiA/IDEuMCA6IDEuMDtcbiAgICBub3Rlcy5zbGljZSgwLCAzKS5mb3JFYWNoKChmcmVxKSA9PiB7XG4gICAgICB0aGlzLnBsYXlTdHJpbmdWb2ljZShjdHgsIGJ1cywgZnJlcSAqIHNoaWZ0LCBub3cgKyAwLjAzLCBzd2VsbER1ciwgMC4wODUpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqIEdlbnRsZSBpbmstYmxvdCBzcGxhdHRlciArIHNvZnQgc3R1ZGlvIGJ1enplciBmb3IgbWlzcGxhY2VkIGNhcmRzICovXG4gIHB1YmxpYyBwbGF5SW5rQmxvdEVycm9yKCk6IHZvaWQge1xuICAgIGNvbnN0IGFiID0gdGhpcy5nZXRDdHhBbmRCdXMoKTtcbiAgICBpZiAoIWFiKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGJ1cyB9ID0gYWI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gV2V0IGluay1zcGxhdCBwb3AgKGxvdy1taWQgZmlsdGVyZWQgbm9pc2UgKyBkZXNjZW5kaW5nIGJ1YmJsZSBwaXRjaClcbiAgICB0aGlzLnBsYXlOb2lzZUJ1cnN0KGN0eCwgYnVzLCBub3csIDAuMDksIDY4MCwgMi4yLCAwLjIyKTtcblxuICAgIGNvbnN0IHBvcCA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgcG9wR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgcG9wLnR5cGUgPSAnc2luZSc7XG4gICAgcG9wLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyNjAsIG5vdyk7XG4gICAgcG9wLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDk1LCBub3cgKyAwLjExKTtcbiAgICBwb3BHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgbm93KTtcbiAgICBwb3BHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xMik7XG4gICAgcG9wLmNvbm5lY3QocG9wR2FpbikuY29ubmVjdChidXMpO1xuICAgIHBvcC5zdGFydChub3cpO1xuICAgIHBvcC5zdG9wKG5vdyArIDAuMTMpO1xuXG4gICAgLy8gU29mdCwgZnJpZW5kbHkgbXV0ZWQgYnV6emVyICh3YXJtIGRvd253YXJkIHR3by1ub3RlIHNpZ2gpXG4gICAgWzIyMCwgMTk2XS5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyAwLjA0ICsgaWR4ICogMC4xMTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBmbHQgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBmbHQudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgIGZsdC5mcmVxdWVuY3kudmFsdWUgPSA1MjA7XG4gICAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZy5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMDksIHQgKyAwLjAyKTtcbiAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4xNik7XG4gICAgICBvc2MuY29ubmVjdChmbHQpLmNvbm5lY3QoZykuY29ubmVjdChidXMpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMTcpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqIFdhcm0gY2VsZXN0YSBjaGltZSB3aGVuIE1lbnRvciBEaXJlY3RvciBvZmZlcnMgYSBjbHVlICovXG4gIHB1YmxpYyBwbGF5TWVudG9yQ2hpbWUoKTogdm9pZCB7XG4gICAgY29uc3QgYWIgPSB0aGlzLmdldEN0eEFuZEJ1cygpO1xuICAgIGlmICghYWIpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgYnVzIH0gPSBhYjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgdGhpcy5wbGF5SGFycFBsdWNrKGN0eCwgYnVzLCA1ODcuMzMsIG5vdywgMC4xNCwgMC40NSk7XG4gICAgdGhpcy5wbGF5SGFycFBsdWNrKGN0eCwgYnVzLCA4ODAuMCwgbm93ICsgMC4wOSwgMC4xNSwgMC41NSk7XG4gIH1cblxuICAvKiogSm95ZnVsIGdsaXNzYW5kbyB3aGVuIHVubG9ja2luZyBEaXJlY3RvcidzIEN1dCAqL1xuICBwdWJsaWMgcGxheURpcmVjdG9yc0N1dEZhbmZhcmUoKTogdm9pZCB7XG4gICAgY29uc3QgYWIgPSB0aGlzLmdldEN0eEFuZEJ1cygpO1xuICAgIGlmICghYWIpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgYnVzIH0gPSBhYjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgc2NhbGUgPSBbNTIzLjI1LCA1ODcuMzMsIDY1OS4yNSwgNzgzLjk5LCA4ODAuMCwgMTA0Ni41LCAxMzE4LjVdO1xuICAgIHNjYWxlLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgIHRoaXMucGxheUhhcnBQbHVjayhjdHgsIGJ1cywgZiwgbm93ICsgaSAqIDAuMDU1LCAwLjEzLCAwLjcpO1xuICAgIH0pO1xuICAgIHRoaXMucGxheVN0cmluZ1ZvaWNlKGN0eCwgYnVzLCA1MjMuMjUsIG5vdyArIDAuMTUsIDEuMywgMC4wOSk7XG4gICAgdGhpcy5wbGF5U3RyaW5nVm9pY2UoY3R4LCBidXMsIDY1OS4yNSwgbm93ICsgMC4xNSwgMS4zLCAwLjA4KTtcbiAgICB0aGlzLnBsYXlTdHJpbmdWb2ljZShjdHgsIGJ1cywgNzgzLjk5LCBub3cgKyAwLjE1LCAxLjMsIDAuMDgpO1xuICB9XG5cbiAgLyoqXG4gICAqIER5bmFtaWMgb3JjaGVzdHJhbCB0ZW5zaW9uIGFyYyBkdXJpbmcgQW5pbWF0ZWQgTWluaS1GaWxtIHBsYXliYWNrIVxuICAgKiBCZWF0IDAgKEV4cG9zaXRpb24pOiBnZW50bGUgd2FybSBDIG1ham9yIHBpenppY2F0byAmIHNvZnQgcGFkXG4gICAqIEJlYXQgMSAoUmlzaW5nIEFjdGlvbik6IGNsaW1iaW5nIEQgbWlub3IgLT4gRzcgc3RyaW5ncyB3aXRoIHJoeXRobWljIHB1bHNlXG4gICAqIEJlYXQgMiAoQ2xpbWF4KTogZHJhbWF0aWMgc29hcmluZyBoaWdoIHN0cmluZ3MsIHRyZW1vbG8gc2hpbW1lciAmIHRpbXBhbmkgYm9vbVxuICAgKiBCZWF0IDMgKEZhbGxpbmcgQWN0aW9uKTogZ2VudGxlIGRlc2NlbmRpbmcgRm1hajcgc3RyaW5ncyAmIGhhcnAgc2lnaFxuICAgKiBCZWF0IDQgKFJlc29sdXRpb24pOiBsdXNoIHdhcm0gQyBtYWpvciByZXNvbHV0aW9uIGNhZGVuY2VcbiAgICovXG4gIHB1YmxpYyBwbGF5RmlsbUJlYXRTY29yZShiZWF0SW5kZXg6IG51bWJlciwgaXNEaXJlY3RvcnNDdXQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBhYiA9IHRoaXMuZ2V0Q3R4QW5kQnVzKCk7XG4gICAgaWYgKCFhYikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBidXMgfSA9IGFiO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGlmIChiZWF0SW5kZXggPT09IDApIHtcbiAgICAgIC8vIEV4cG9zaXRpb246IGdlbnRsZSBzdG9yeWJvb2sgb3BlbmluZ1xuICAgICAgY29uc3Qgbm90ZXMgPSBbMjYxLjYzLCAzMjkuNjMsIDM5Mi4wXTtcbiAgICAgIG5vdGVzLmZvckVhY2goKGYpID0+IHRoaXMucGxheVN0cmluZ1ZvaWNlKGN0eCwgYnVzLCBmLCBub3csIDIuNCwgMC4wNzUpKTtcbiAgICAgIFs1MjMuMjUsIDY1OS4yNSwgNTg3LjMzLCA1MjMuMjVdLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgICAgdGhpcy5wbGF5SGFycFBsdWNrKGN0eCwgYnVzLCBmLCBub3cgKyAwLjIgKyBpICogMC40NSwgMC4xMSwgMC42KTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoYmVhdEluZGV4ID09PSAxKSB7XG4gICAgICAvLyBSaXNpbmcgQWN0aW9uOiBhc2NlbmRpbmcgaGFybW9uaWMgdGVuc2lvblxuICAgICAgY29uc3Qgbm90ZXMgPSBbMjkzLjY2LCAzNDkuMjMsIDQ0MC4wLCA1MjMuMjVdO1xuICAgICAgbm90ZXMuZm9yRWFjaCgoZikgPT4gdGhpcy5wbGF5U3RyaW5nVm9pY2UoY3R4LCBidXMsIGYsIG5vdywgMi41LCAwLjA4NSkpO1xuICAgICAgWzQ0MCwgNDkzLjg4LCA1MjMuMjUsIDU4Ny4zMywgNjU5LjI1XS5mb3JFYWNoKChmLCBpKSA9PiB7XG4gICAgICAgIHRoaXMucGxheUhhcnBQbHVjayhjdHgsIGJ1cywgZiwgbm93ICsgMC4xNSArIGkgKiAwLjM0LCAwLjEyLCAwLjU1KTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoYmVhdEluZGV4ID09PSAyKSB7XG4gICAgICAvLyBDbGltYXg6IGRyYW1hdGljIHBlYWsgd2l0aCB0aW1wYW5pIHJvbGwgKyBzb2FyaW5nIGhpZ2ggc3RyaW5ncyFcbiAgICAgIHRoaXMucGxheVRpbXBhbmlCb29tKGN0eCwgYnVzLCBub3csIDk4LjAsIDAuMjQpO1xuICAgICAgdGhpcy5wbGF5VGltcGFuaUJvb20oY3R4LCBidXMsIG5vdyArIDAuNTUsIDEzMC44MSwgMC4yKTtcbiAgICAgIGNvbnN0IHBlYWtOb3RlcyA9IGlzRGlyZWN0b3JzQ3V0XG4gICAgICAgID8gWzM5Mi4wLCA0OTMuODgsIDU4Ny4zMywgNzgzLjk5LCA5ODcuNzddIC8vIE1hZ2ljYWwgR21hajkgc2hpbW1lclxuICAgICAgICA6IFszNDkuMjMsIDQ0MC4wLCA1MjMuMjUsIDY1OS4yNSwgODgwLjBdOyAvLyBEcmFtYXRpYyBzb2FyaW5nIEZtYWo3L0FcbiAgICAgIHBlYWtOb3Rlcy5mb3JFYWNoKChmKSA9PiB0aGlzLnBsYXlTdHJpbmdWb2ljZShjdHgsIGJ1cywgZiwgbm93LCAyLjgsIDAuMDk1KSk7XG4gICAgICBbNzgzLjk5LCA4ODAuMCwgOTg3Ljc3LCAxMDQ2LjUsIDExNzQuNjZdLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgICAgdGhpcy5wbGF5SGFycFBsdWNrKGN0eCwgYnVzLCBmLCBub3cgKyAwLjEgKyBpICogMC4xOCwgMC4xNCwgMC44KTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoYmVhdEluZGV4ID09PSAzKSB7XG4gICAgICAvLyBGYWxsaW5nIEFjdGlvbjogZ3JhY2VmdWwgZGVzY2VudFxuICAgICAgY29uc3Qgbm90ZXMgPSBbMzQ5LjIzLCA0NDAuMCwgNTIzLjI1XTtcbiAgICAgIG5vdGVzLmZvckVhY2goKGYpID0+IHRoaXMucGxheVN0cmluZ1ZvaWNlKGN0eCwgYnVzLCBmLCBub3csIDIuNCwgMC4wNzUpKTtcbiAgICAgIFs3ODMuOTksIDY1OS4yNSwgNTg3LjMzLCA1MjMuMjVdLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgICAgdGhpcy5wbGF5SGFycFBsdWNrKGN0eCwgYnVzLCBmLCBub3cgKyAwLjIgKyBpICogMC40MiwgMC4xMSwgMC42NSk7XG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUmVzb2x1dGlvbjogd2FybSBmdWxsIGNhZGVuY2UgKGV4dHJhIHNwYXJrbGUgZm9yIERpcmVjdG9yJ3MgQ3V0ISlcbiAgICAgIGNvbnN0IG5vdGVzID0gaXNEaXJlY3RvcnNDdXRcbiAgICAgICAgPyBbMjYxLjYzLCAzMjkuNjMsIDM5Mi4wLCA0OTMuODgsIDU4Ny4zM11cbiAgICAgICAgOiBbMjYxLjYzLCAzMjkuNjMsIDM5Mi4wLCA1MjMuMjVdO1xuICAgICAgbm90ZXMuZm9yRWFjaCgoZikgPT4gdGhpcy5wbGF5U3RyaW5nVm9pY2UoY3R4LCBidXMsIGYsIG5vdywgMi44LCAwLjA5KSk7XG4gICAgICBjb25zdCBhcnAgPSBpc0RpcmVjdG9yc0N1dFxuICAgICAgICA/IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCA5ODcuNzcsIDExNzQuNjYsIDEzMTguNV1cbiAgICAgICAgOiBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICAgIGFycC5mb3JFYWNoKChmLCBpKSA9PiB7XG4gICAgICAgIHRoaXMucGxheUhhcnBQbHVjayhjdHgsIGJ1cywgZiwgbm93ICsgMC4xMiArIGkgKiAwLjIyLCAwLjEzLCAwLjkpO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwbGF5SGFycFBsdWNrKFxuICAgIGN0eDogQXVkaW9Db250ZXh0LFxuICAgIGJ1czogR2Fpbk5vZGUsXG4gICAgZnJlcTogbnVtYmVyLFxuICAgIHN0YXJ0VGltZTogbnVtYmVyLFxuICAgIHBlYWtHYWluOiBudW1iZXIsXG4gICAgZHVyYXRpb246IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBzdGFydFRpbWUpO1xuICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnRUaW1lKTtcbiAgICBnLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUocGVha0dhaW4sIHN0YXJ0VGltZSArIDAuMDE1KTtcbiAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDgsIHN0YXJ0VGltZSArIGR1cmF0aW9uKTtcbiAgICBvc2MuY29ubmVjdChnKS5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KHN0YXJ0VGltZSk7XG4gICAgb3NjLnN0b3Aoc3RhcnRUaW1lICsgZHVyYXRpb24gKyAwLjAyKTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheVN0cmluZ1ZvaWNlKFxuICAgIGN0eDogQXVkaW9Db250ZXh0LFxuICAgIGJ1czogR2Fpbk5vZGUsXG4gICAgZnJlcTogbnVtYmVyLFxuICAgIHN0YXJ0VGltZTogbnVtYmVyLFxuICAgIGR1cmF0aW9uOiBudW1iZXIsXG4gICAgcGVha0dhaW46IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgb3NjMSA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3Qgb3NjMiA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZmx0ID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuXG4gICAgb3NjMS50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MyLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgIG9zYzEuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHN0YXJ0VGltZSk7XG4gICAgb3NjMi5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSAqIDEuMDA0LCBzdGFydFRpbWUpOyAvLyBHZW50bGUgY2hvcnVzIGRldHVuZVxuXG4gICAgZmx0LnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmx0LmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg3NTAsIHN0YXJ0VGltZSk7XG4gICAgZmx0LmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgxNjUwLCBzdGFydFRpbWUgKyBkdXJhdGlvbiAqIDAuNDUpO1xuICAgIGZsdC5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoOTAwLCBzdGFydFRpbWUgKyBkdXJhdGlvbik7XG5cbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHN0YXJ0VGltZSk7XG4gICAgZy5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHBlYWtHYWluLCBzdGFydFRpbWUgKyBNYXRoLm1pbigwLjQ1LCBkdXJhdGlvbiAqIDAuMzIpKTtcbiAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUocGVha0dhaW4gKiAwLjg4LCBzdGFydFRpbWUgKyBkdXJhdGlvbiAqIDAuNzIpO1xuICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgc3RhcnRUaW1lICsgZHVyYXRpb24pO1xuXG4gICAgb3NjMS5jb25uZWN0KGZsdCk7XG4gICAgb3NjMi5jb25uZWN0KGZsdCk7XG4gICAgZmx0LmNvbm5lY3QoZykuY29ubmVjdChidXMpO1xuXG4gICAgb3NjMS5zdGFydChzdGFydFRpbWUpO1xuICAgIG9zYzIuc3RhcnQoc3RhcnRUaW1lKTtcbiAgICBvc2MxLnN0b3Aoc3RhcnRUaW1lICsgZHVyYXRpb24gKyAwLjAzKTtcbiAgICBvc2MyLnN0b3Aoc3RhcnRUaW1lICsgZHVyYXRpb24gKyAwLjAzKTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheVRpbXBhbmlCb29tKFxuICAgIGN0eDogQXVkaW9Db250ZXh0LFxuICAgIGJ1czogR2Fpbk5vZGUsXG4gICAgc3RhcnRUaW1lOiBudW1iZXIsXG4gICAgZnJlcTogbnVtYmVyLFxuICAgIHBlYWtHYWluOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxICogMS4zNSwgc3RhcnRUaW1lKTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoZnJlcSwgc3RhcnRUaW1lICsgMC4wOSk7XG4gICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydFRpbWUpO1xuICAgIGcuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShwZWFrR2Fpbiwgc3RhcnRUaW1lICsgMC4wMik7XG4gICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHN0YXJ0VGltZSArIDAuNTUpO1xuICAgIG9zYy5jb25uZWN0KGcpLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQoc3RhcnRUaW1lKTtcbiAgICBvc2Muc3RvcChzdGFydFRpbWUgKyAwLjU4KTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheU5vaXNlQnVyc3QoXG4gICAgY3R4OiBBdWRpb0NvbnRleHQsXG4gICAgYnVzOiBHYWluTm9kZSxcbiAgICBzdGFydFRpbWU6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIGNlbnRlckZyZXE6IG51bWJlcixcbiAgICBxOiBudW1iZXIsXG4gICAgcGVha0dhaW46IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYnVmU2l6ZSA9IE1hdGgubWF4KDY0LCBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogZHVyYXRpb24pKTtcbiAgICBjb25zdCBidWYgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZlNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmU2l6ZTsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiAoMSAtIGkgLyBidWZTaXplKTtcbiAgICB9XG4gICAgY29uc3Qgc3JjID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIHNyYy5idWZmZXIgPSBidWY7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kudmFsdWUgPSBjZW50ZXJGcmVxO1xuICAgIGZpbHRlci5RLnZhbHVlID0gcTtcblxuICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZShwZWFrR2Fpbiwgc3RhcnRUaW1lKTtcbiAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnRUaW1lICsgZHVyYXRpb24pO1xuXG4gICAgc3JjLmNvbm5lY3QoZmlsdGVyKS5jb25uZWN0KGcpLmNvbm5lY3QoYnVzKTtcbiAgICBzcmMuc3RhcnQoc3RhcnRUaW1lKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBTVEFUSU9OUywgU1RPUklFUyB9IGZyb20gJy4uL2RhdGEvc3Rvcmllcyc7XG5pbXBvcnQgeyBTdHVkaW9BdWRpbyB9IGZyb20gJy4uL2F1ZGlvL1N0dWRpb0F1ZGlvJztcbmltcG9ydCB7XG4gIENlbEVmZmVjdFR5cGUsXG4gIEdhbWVIYW5kbGVTdGF0ZSxcbiAgR2FtZVNjcmVlbixcbiAgU2F2ZURhdGEsXG4gIFN0b3J5QmVhdCxcbiAgU3RvcnlEYXRhLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBTdGFnZUxheW91dCB7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICB0b3BQYWQ6IG51bWJlcjtcbiAgdHJheVRvcDogbnVtYmVyO1xuICB0cmF5SGVpZ2h0OiBudW1iZXI7XG4gIHN0YWdlVG9wOiBudW1iZXI7XG4gIHN0YWdlQm90dG9tOiBudW1iZXI7XG4gIGNhcmRXOiBudW1iZXI7XG4gIGNhcmRIOiBudW1iZXI7XG4gIHNsb3RXOiBudW1iZXI7XG4gIHNsb3RIOiBudW1iZXI7XG4gIHN0YXRpb25QdHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT47XG4gIHRyYXlQdHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT47XG59XG5cbmludGVyZmFjZSBDYXJkSXRlbSB7XG4gIGJlYXQ6IFN0b3J5QmVhdDtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBhcnQ6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdGl0bGVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgY2FwdGlvblRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBiYWRnZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBob21lSW5kZXg6IG51bWJlcjtcbiAgaG9tZVg6IG51bWJlcjtcbiAgaG9tZVk6IG51bWJlcjtcbiAgcGxhY2VkU3RhdGlvbjogbnVtYmVyIHwgbnVsbDtcbiAgZHJhZ2dpbmc6IGJvb2xlYW47XG4gIGRyYWdNb3ZlZDogYm9vbGVhbjtcbiAgZG93blg6IG51bWJlcjtcbiAgZG93blk6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFN0YXRpb25TbG90IHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsYWJlbFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdWJUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgY2hlY2tCYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBjYXJkOiBDYXJkSXRlbSB8IG51bGw7XG4gIGhpZ2hsaWdodFB1bHNlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBTdG9yeWJvYXJkU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgcmVhZG9ubHkgYnVzID0gbmV3IEV2ZW50RW1pdHRlcigpO1xuICBwcml2YXRlIGF1ZGlvITogU3R1ZGlvQXVkaW87XG4gIHByaXZhdGUgc2F2ZURhdGEhOiBTYXZlRGF0YTtcbiAgcHJpdmF0ZSBvblNhdmVEaXJ0eSE6IChkYXRhOiBTYXZlRGF0YSkgPT4gdm9pZDtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgc3RvcnlJbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIG1pc3Rha2VzID0gMDtcbiAgcHJpdmF0ZSBkaXJlY3RvcnNDdXRBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzZWxlY3RlZENhcmRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaG92ZXJlZFN0YXRpb246IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNsdWVUYXJnZXRTdGF0aW9uOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByZWFkeSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgbGF5b3V0ITogU3RhZ2VMYXlvdXQ7XG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBtb3VudGFpbkdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmF5R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBhZ2VGbGlwR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YXRpb25zOiBTdGF0aW9uU2xvdFtdID0gW107XG4gIHByaXZhdGUgY2FyZHM6IENhcmRJdGVtW10gPSBbXTtcblxuICAvLyBDaW5lbWEgbWluaS1maWxtIGRpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGNpbmVtYUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY2luZW1hQmFja2Ryb3AhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGNpbmVtYUZyYW1lR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNpbmVtYUFydCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjaW5lbWFNYXNrR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNpbmVtYU1hc2shOiBQaGFzZXIuRGlzcGxheS5NYXNrcy5HZW9tZXRyeU1hc2s7XG4gIHByaXZhdGUgY2luZW1hUGFydGljbGVzITogUGhhc2VyLkdhbWVPYmplY3RzLlBhcnRpY2xlcy5QYXJ0aWNsZUVtaXR0ZXI7XG4gIHByaXZhdGUgY2luZW1hQmVhdHM6IFN0b3J5QmVhdFtdID0gW107XG4gIHByaXZhdGUgY2luZW1hQmVhdEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBjaW5lbWFCZWF0VGltZXIgPSAwO1xuICBwcml2YXRlIHJlYWRvbmx5IGNpbmVtYUJlYXREdXJhdGlvbiA9IDMuNjtcbiAgcHJpdmF0ZSBjaW5lbWFLZW5CdXJuc1R3ZWVuOiBQaGFzZXIuVHdlZW5zLlR3ZWVuIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY2luZW1hQWN0aXZlID0gZmFsc2U7XG5cbiAgLy8gQW1iaWVudCAmIFZGWFxuICBwcml2YXRlIGFtYmllbnRUaW1lciA9IDA7XG4gIHByaXZhdGUgcHJldkdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZEF4aXNYID0gMDtcbiAgcHJpdmF0ZSBnYW1lcGFkRm9jdXNTdGF0aW9uID0gMDtcblxuICAvLyBSZXNpemUgbGlzdGVuZXIgcmVmIGZvciBjbGVhbiB0ZWFyZG93blxuICBwcml2YXRlIGJvdW5kT25SZXNpemU/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdTdG9yeWJvYXJkU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGNvbmZpZ3VyZShcbiAgICBhdWRpbzogU3R1ZGlvQXVkaW8sXG4gICAgc2F2ZURhdGE6IFNhdmVEYXRhLFxuICAgIG9uU2F2ZURpcnR5OiAoZGF0YTogU2F2ZURhdGEpID0+IHZvaWQsXG4gICk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLnNhdmVEYXRhID0gc2F2ZURhdGE7XG4gICAgdGhpcy5vblNhdmVEaXJ0eSA9IG9uU2F2ZURpcnR5O1xuICAgIHRoaXMuc2NvcmUgPSBzYXZlRGF0YS50b3RhbFNjb3JlIHx8IDA7XG4gICAgdGhpcy5zdG9yeUluZGV4ID0gTWF0aC5tYXgoXG4gICAgICAwLFxuICAgICAgTWF0aC5taW4oU1RPUklFUy5sZW5ndGggLSAxLCBzYXZlRGF0YS5sYXN0U3RvcnlJbmRleCB8fCAwKSxcbiAgICApO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdza2V0Y2hwYWRfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NrZXRjaHBhZF9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21lbnRvcl9kaXJlY3RvcicsICdhc3NldHMvc3ByaXRlcy9tZW50b3JfZGlyZWN0b3IucG5nJyk7XG5cbiAgICBmb3IgKGNvbnN0IHN0b3J5IG9mIFNUT1JJRVMpIHtcbiAgICAgIGZvciAoY29uc3QgYmVhdCBvZiBzdG9yeS5iZWF0cykge1xuICAgICAgICB0aGlzLmxvYWQuaW1hZ2UoYmVhdC5pbWFnZUtleSwgYmVhdC5pbWFnZVBhdGgpO1xuICAgICAgfVxuICAgICAgdGhpcy5sb2FkLmltYWdlKHN0b3J5LmRpcmVjdG9yc0N1dC5pbWFnZUtleSwgc3RvcnkuZGlyZWN0b3JzQ3V0LmltYWdlUGF0aCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGZsYWdzXG4gICAgdGhpcy5yZWFkeSA9IGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZFN0YXRpb24gPSBudWxsO1xuICAgIHRoaXMuY2luZW1hQWN0aXZlID0gZmFsc2U7XG5cbiAgICB0aGlzLmNyZWF0ZVByb2NlZHVyYWxUZXh0dXJlcygpO1xuXG4gICAgdGhpcy5sYXlvdXQgPSB0aGlzLmNvbXB1dGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgLy8gQmFja2dyb3VuZCBza2V0Y2hwYWQgcGFwZXJcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZShcbiAgICAgIHRoaXMubGF5b3V0LncgLyAyLFxuICAgICAgdGhpcy5sYXlvdXQuaCAvIDIsXG4gICAgICAnc2tldGNocGFkX2JnJyxcbiAgICApO1xuICAgIHRoaXMuYmdJbWFnZS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmZpdEJhY2tncm91bmQoKTtcblxuICAgIC8vIE1vdW50YWluICYgVHJheSBncmFwaGljcyBsYXllcnNcbiAgICB0aGlzLm1vdW50YWluR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLnRyYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuXG4gICAgLy8gQ2luZW1hIHN0YWdlIChoaWRkZW4gdW50aWwgbWluaS1maWxtIHBsYXlzKVxuICAgIHRoaXMuYnVpbGRDaW5lbWFMYXllcigpO1xuXG4gICAgLy8gUGFnZSBmbGlwIG92ZXJsYXkgZ3JhcGhpY1xuICAgIHRoaXMucGFnZUZsaXBHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMwMCk7XG5cbiAgICAvLyBCdWlsZCBpbml0aWFsIHN0b3J5IGJlaGluZCB0aXRsZSBzY3JlZW4gc28gdGhlIGxpdmUgd29ybGQgaXMgdmlzaWJsZSFcbiAgICB0aGlzLmxvYWRTdG9yeSh0aGlzLnN0b3J5SW5kZXgsIGZhbHNlKTtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG5cbiAgICAvLyBHbG9iYWwgZHJhZyBoYW5kbGVyc1xuICAgIHRoaXMuaW5wdXQub24oXG4gICAgICAnZHJhZ3N0YXJ0JyxcbiAgICAgIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIG9iajogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QpID0+IHtcbiAgICAgICAgY29uc3QgY2FyZCA9IHRoaXMuZmluZENhcmRCeUNvbnRhaW5lcihvYmopO1xuICAgICAgICBpZiAoIWNhcmQgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNhcmQuZHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgICBjYXJkLmNvbnRhaW5lci5zZXREZXB0aCgxMjApO1xuICAgICAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YoY2FyZC5jb250YWluZXIpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGNhcmQuY29udGFpbmVyLFxuICAgICAgICAgIHNjYWxlWDogMS4wNixcbiAgICAgICAgICBzY2FsZVk6IDEuMDYsXG4gICAgICAgICAgYW5nbGU6IFBoYXNlci5NYXRoLkJldHdlZW4oLTIsIDIpLFxuICAgICAgICAgIGR1cmF0aW9uOiAxMjAsXG4gICAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDYXJkUGlja3VwKCk7XG4gICAgICB9LFxuICAgICk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKFxuICAgICAgJ2RyYWcnLFxuICAgICAgKFxuICAgICAgICBfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsXG4gICAgICAgIG9iajogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QsXG4gICAgICAgIGRyYWdYOiBudW1iZXIsXG4gICAgICAgIGRyYWdZOiBudW1iZXIsXG4gICAgICApID0+IHtcbiAgICAgICAgY29uc3QgY2FyZCA9IHRoaXMuZmluZENhcmRCeUNvbnRhaW5lcihvYmopO1xuICAgICAgICBpZiAoIWNhcmQgfHwgIWNhcmQuZHJhZ2dpbmcgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICBpZiAoTWF0aC5oeXBvdChkcmFnWCAtIGNhcmQuZG93blgsIGRyYWdZIC0gY2FyZC5kb3duWSkgPiAxMCkge1xuICAgICAgICAgIGNhcmQuZHJhZ01vdmVkID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICBjYXJkLmNvbnRhaW5lci5zZXRQb3NpdGlvbihkcmFnWCwgZHJhZ1kpO1xuICAgICAgICBjb25zdCBuZWFyZXN0ID0gdGhpcy5maW5kTmVhcmVzdEVtcHR5U3RhdGlvbihkcmFnWCwgZHJhZ1kpO1xuICAgICAgICBpZiAobmVhcmVzdCAhPT0gdGhpcy5ob3ZlcmVkU3RhdGlvbikge1xuICAgICAgICAgIHRoaXMuaG92ZXJlZFN0YXRpb24gPSBuZWFyZXN0O1xuICAgICAgICAgIHRoaXMucmVkcmF3U3RhdGlvbnMoKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICApO1xuXG4gICAgdGhpcy5pbnB1dC5vbihcbiAgICAgICdkcmFnZW5kJyxcbiAgICAgIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIG9iajogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QpID0+IHtcbiAgICAgICAgY29uc3QgY2FyZCA9IHRoaXMuZmluZENhcmRCeUNvbnRhaW5lcihvYmopO1xuICAgICAgICBpZiAoIWNhcmQgfHwgIWNhcmQuZHJhZ2dpbmcpIHJldHVybjtcbiAgICAgICAgY2FyZC5kcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgICBjb25zdCBkcm9wU3RhdGlvbiA9IHRoaXMuaG92ZXJlZFN0YXRpb247XG4gICAgICAgIHRoaXMuaG92ZXJlZFN0YXRpb24gPSBudWxsO1xuICAgICAgICB0aGlzLnJlZHJhd1N0YXRpb25zKCk7XG5cbiAgICAgICAgaWYgKCFjYXJkLmRyYWdNb3ZlZCkge1xuICAgICAgICAgIC8vIFRyZWF0IGFzIGEgY2xpY2stdG8tc2VsZWN0IVxuICAgICAgICAgIHRoaXMucmV0dXJuQ2FyZFRvSG9tZShjYXJkLCB0cnVlKTtcbiAgICAgICAgICB0aGlzLnRvZ2dsZVNlbGVjdENhcmQoY2FyZCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGRyb3BTdGF0aW9uICE9PSBudWxsKSB7XG4gICAgICAgICAgdGhpcy5hdHRlbXB0UGxhY2VtZW50KGNhcmQsIGRyb3BTdGF0aW9uKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnJldHVybkNhcmRUb0hvbWUoY2FyZCwgZmFsc2UpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChldi5jb2RlID09PSAnRW50ZXInIHx8IGV2LmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgICB0aGlzLmVudGVyR2FtZXBsYXlGcm9tVGl0bGUoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdjaW5lbWEnKSB7XG4gICAgICAgIGlmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdBcnJvd1JpZ2h0JyB8fCBldi5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgdGhpcy5hZHZhbmNlQ2luZW1hQmVhdCgpO1xuICAgICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgICAgdGhpcy5za2lwQ2luZW1hKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgaWYgKGV2LmtleSA+PSAnMScgJiYgZXYua2V5IDw9ICc1Jykge1xuICAgICAgICBjb25zdCBpZHggPSBwYXJzZUludChldi5rZXksIDEwKSAtIDE7XG4gICAgICAgIGNvbnN0IHVucGxhY2VkID0gdGhpcy5jYXJkcy5maWx0ZXIoKGMpID0+IGMucGxhY2VkU3RhdGlvbiA9PT0gbnVsbCk7XG4gICAgICAgIGlmICh1bnBsYWNlZFtpZHhdKSB7XG4gICAgICAgICAgdGhpcy50b2dnbGVTZWxlY3RDYXJkKHVucGxhY2VkW2lkeF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlIJykge1xuICAgICAgICB0aGlzLnRyaWdnZXJDbHVlKCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgICB0aGlzLmJ1cy5lbWl0KCd0b2dnbGUtbXV0ZS1yZXF1ZXN0Jyk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIHRoaXMuY2xlYXJTZWxlY3Rpb24oKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFJlc3BvbnNpdmUgcmVzaXplXG4gICAgdGhpcy5ib3VuZE9uUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZVJlc2l6ZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuYm91bmRPblJlc2l6ZSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJvdW5kT25SZXNpemUpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuYm91bmRPblJlc2l6ZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlYWR5ID0gdHJ1ZTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdzY2VuZS1yZWFkeScpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgdGhpcy5wb2xsR2FtZXBhZCgpO1xuICB9XG5cbiAgLyoqIERldGVybWluaXN0aWMgc3RlcCBmdW5jdGlvbiB1c2VkIGJvdGggYnkgdXBkYXRlKCkgYW5kIHdpbmRvdy5nYW1lLnNpbShzZWNvbmRzKSAqL1xuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5yZWFkeSkgcmV0dXJuO1xuXG4gICAgdGhpcy5hbWJpZW50VGltZXIgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgcHVsc2Ugb24gaG92ZXJlZCBvciBjbHVlLWhpZ2hsaWdodGVkIHN0YXRpb25cbiAgICBsZXQgbmVlZHNTdGF0aW9uUmVkcmF3ID0gZmFsc2U7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3RhdGlvbnMpIHtcbiAgICAgIGNvbnN0IHRhcmdldFB1bHNlID1cbiAgICAgICAgdGhpcy5ob3ZlcmVkU3RhdGlvbiA9PT0gcy5pbmRleCB8fCB0aGlzLmNsdWVUYXJnZXRTdGF0aW9uID09PSBzLmluZGV4XG4gICAgICAgICAgPyAxXG4gICAgICAgICAgOiAwO1xuICAgICAgaWYgKE1hdGguYWJzKHMuaGlnaGxpZ2h0UHVsc2UgLSB0YXJnZXRQdWxzZSkgPiAwLjAxKSB7XG4gICAgICAgIHMuaGlnaGxpZ2h0UHVsc2UgPSBQaGFzZXIuTWF0aC5MaW5lYXIocy5oaWdobGlnaHRQdWxzZSwgdGFyZ2V0UHVsc2UsIE1hdGgubWluKDEsIGR0ICogMTApKTtcbiAgICAgICAgbmVlZHNTdGF0aW9uUmVkcmF3ID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKG5lZWRzU3RhdGlvblJlZHJhdykge1xuICAgICAgdGhpcy5yZWRyYXdTdGF0aW9ucygpO1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgYW5pbWF0ZWQgbWluaS1maWxtIHRpbWVyXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAnY2luZW1hJyAmJiB0aGlzLmNpbmVtYUFjdGl2ZSkge1xuICAgICAgdGhpcy5jaW5lbWFCZWF0VGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5jaW5lbWFCZWF0VGltZXIgPj0gdGhpcy5jaW5lbWFCZWF0RHVyYXRpb24pIHtcbiAgICAgICAgdGhpcy5hZHZhbmNlQ2luZW1hQmVhdCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZSgpOiBHYW1lSGFuZGxlU3RhdGUge1xuICAgIGNvbnN0IHN0b3J5ID0gdGhpcy5nZXRDdXJyZW50U3RvcnkoKTtcbiAgICBjb25zdCBwbGFjZWRDb3VudCA9IHRoaXMuc3RhdGlvbnMuZmlsdGVyKChzKSA9PiBzLmNhcmQgIT09IG51bGwpLmxlbmd0aDtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBzdG9yeUluZGV4OiB0aGlzLnN0b3J5SW5kZXgsXG4gICAgICBzdG9yeUlkOiBzdG9yeS5pZCxcbiAgICAgIHBsYWNlZENvdW50LFxuICAgICAgbWlzdGFrZXM6IHRoaXMubWlzdGFrZXMsXG4gICAgICBkaXJlY3RvcnNDdXRBY3RpdmU6IHRoaXMuZGlyZWN0b3JzQ3V0QWN0aXZlLFxuICAgICAgZGlyZWN0b3JzQ3V0VW5sb2NrZWQ6IHRoaXMuaXNEaXJlY3RvcnNDdXRVbmxvY2tlZChzdG9yeS5pZCksXG4gICAgICBjaW5lbWFCZWF0SW5kZXg6IHRoaXMuY2luZW1hQmVhdEluZGV4LFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHNlbGVjdGVkQ2FyZElkOiB0aGlzLnNlbGVjdGVkQ2FyZElkLFxuICAgICAgICBjb21wbGV0ZWRTdG9yaWVzOiB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZFN0b3J5SWRzLmxlbmd0aCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRDdXJyZW50U3RvcnkoKTogU3RvcnlEYXRhIHtcbiAgICByZXR1cm4gU1RPUklFU1t0aGlzLnN0b3J5SW5kZXhdO1xuICB9XG5cbiAgcHVibGljIGdldFNhdmVEYXRhKCk6IFNhdmVEYXRhIHtcbiAgICByZXR1cm4gdGhpcy5zYXZlRGF0YTtcbiAgfVxuXG4gIHB1YmxpYyBpc0RpcmVjdG9yc0N1dFVubG9ja2VkKHN0b3J5SWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnNhdmVEYXRhLnVubG9ja2VkRGlyZWN0b3JzQ3V0cy5pbmNsdWRlcyhzdG9yeUlkKTtcbiAgfVxuXG4gIHB1YmxpYyBlbnRlckdhbWVwbGF5RnJvbVRpdGxlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBsYXlQYWdlRmxpcFRyYW5zaXRpb24oKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0U3RvcnkoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihTVE9SSUVTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2NpbmVtYScpIHtcbiAgICAgIHRoaXMuc3RvcENpbmVtYVZpc3VhbHMoKTtcbiAgICB9XG4gICAgdGhpcy5zdG9yeUluZGV4ID0gY2xhbXBlZDtcbiAgICB0aGlzLnNhdmVEYXRhLmxhc3RTdG9yeUluZGV4ID0gY2xhbXBlZDtcbiAgICB0aGlzLm9uU2F2ZURpcnR5KHRoaXMuc2F2ZURhdGEpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGxheVBhZ2VGbGlwVHJhbnNpdGlvbigoKSA9PiB7XG4gICAgICB0aGlzLmxvYWRTdG9yeShjbGFtcGVkLCBmYWxzZSk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZURpcmVjdG9yc0N1dCgpOiBib29sZWFuIHtcbiAgICBjb25zdCBzdG9yeSA9IHRoaXMuZ2V0Q3VycmVudFN0b3J5KCk7XG4gICAgaWYgKCF0aGlzLmlzRGlyZWN0b3JzQ3V0VW5sb2NrZWQoc3RvcnkuaWQpKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5kaXJlY3RvcnNDdXRBY3RpdmUgPSAhdGhpcy5kaXJlY3RvcnNDdXRBY3RpdmU7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2FyZFBpY2t1cCgpO1xuICAgIC8vIElmIGFsbCA1IHN0YXRpb25zIGFyZSBwbGFjZWQsIHN3YXAgdGhlIGJvbnVzIHBhbmVsIHJpZ2h0IG9uIHRoZSBtb3VudGFpbiFcbiAgICBjb25zdCBhbGxQbGFjZWQgPSB0aGlzLnN0YXRpb25zLmV2ZXJ5KChzKSA9PiBzLmNhcmQgIT09IG51bGwpO1xuICAgIGlmIChhbGxQbGFjZWQpIHtcbiAgICAgIHRoaXMuc3dhcERpcmVjdG9yc0N1dE9uTW91bnRhaW4odGhpcy5kaXJlY3RvcnNDdXRBY3RpdmUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxvYWRTdG9yeSh0aGlzLnN0b3J5SW5kZXgsIHRoaXMuZGlyZWN0b3JzQ3V0QWN0aXZlKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdGhpcy5kaXJlY3RvcnNDdXRBY3RpdmU7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckNsdWUoKTogc3RyaW5nIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuICcnO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlNZW50b3JDaGltZSgpO1xuXG4gICAgLy8gRmluZCB0aGUgZmlyc3QgZW1wdHkgc3RhdGlvbiBpbiBuYXJyYXRpdmUgb3JkZXIgKDAgLT4gNClcbiAgICBjb25zdCBlbXB0eVN0YXRpb24gPSB0aGlzLnN0YXRpb25zLmZpbmQoKHMpID0+IHMuY2FyZCA9PT0gbnVsbCk7XG4gICAgaWYgKCFlbXB0eVN0YXRpb24pIHtcbiAgICAgIGNvbnN0IG1zZyA9ICdBbGwgZml2ZSBiZWF0cyBhcmUgaW4gcGxhY2UgXHUyMDE0IHJlYWR5IHRvIHJvbGwgdGhlIGZpbG0hJztcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ21lbnRvci1jbHVlJywgbXNnLCBudWxsKTtcbiAgICAgIHJldHVybiBtc2c7XG4gICAgfVxuXG4gICAgY29uc3Qgc3RvcnkgPSB0aGlzLmdldEN1cnJlbnRTdG9yeSgpO1xuICAgIGNvbnN0IGJlYXQgPSB0aGlzLmdldEFjdGl2ZUJlYXRGb3JTdGF0aW9uKHN0b3J5LCBlbXB0eVN0YXRpb24uaW5kZXgpO1xuICAgIGNvbnN0IHN0YXRpb25NZXRhID0gU1RBVElPTlNbZW1wdHlTdGF0aW9uLmluZGV4XTtcbiAgICB0aGlzLmNsdWVUYXJnZXRTdGF0aW9uID0gZW1wdHlTdGF0aW9uLmluZGV4O1xuICAgIHRoaXMucmVkcmF3U3RhdGlvbnMoKTtcblxuICAgIGNvbnN0IG1zZyA9IGBGb3IgJHtzdGF0aW9uTWV0YS5sYWJlbH06ICR7YmVhdC5jbHVlfWA7XG4gICAgdGhpcy5idXMuZW1pdCgnbWVudG9yLWNsdWUnLCBtc2csIGVtcHR5U3RhdGlvbi5pbmRleCk7XG4gICAgcmV0dXJuIG1zZztcbiAgfVxuXG4gIHB1YmxpYyBoaWdobGlnaHRDbHVlQ2FyZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jbHVlVGFyZ2V0U3RhdGlvbiA9PT0gbnVsbCB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgY2FyZCA9IHRoaXMuY2FyZHMuZmluZChcbiAgICAgIChjKSA9PiBjLnBsYWNlZFN0YXRpb24gPT09IG51bGwgJiYgYy5iZWF0LnN0YXRpb25JbmRleCA9PT0gdGhpcy5jbHVlVGFyZ2V0U3RhdGlvbixcbiAgICApO1xuICAgIGlmICghY2FyZCkgcmV0dXJuO1xuICAgIHRoaXMuc2VsZWN0Q2FyZChjYXJkKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogY2FyZC5jb250YWluZXIsXG4gICAgICB5OiBjYXJkLmhvbWVZIC0gMTQsXG4gICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIHJlcGVhdDogMSxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbk91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY2xlYXJDbHVlSGlnaGxpZ2h0KCk6IHZvaWQge1xuICAgIHRoaXMuY2x1ZVRhcmdldFN0YXRpb24gPSBudWxsO1xuICAgIHRoaXMucmVkcmF3U3RhdGlvbnMoKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGFjZUNhcmRBdFN0YXRpb24oY2FyZElkOiBzdHJpbmcsIHN0YXRpb25JbmRleDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjYXJkID0gdGhpcy5jYXJkcy5maW5kKChjKSA9PiBjLmJlYXQuaWQgPT09IGNhcmRJZCAmJiBjLnBsYWNlZFN0YXRpb24gPT09IG51bGwpO1xuICAgIGlmICghY2FyZCkgcmV0dXJuIGZhbHNlO1xuICAgIHJldHVybiB0aGlzLmF0dGVtcHRQbGFjZW1lbnQoY2FyZCwgc3RhdGlvbkluZGV4KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE1pbmlGaWxtKHVzZURpcmVjdG9yc0N1dD86IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBzdG9yeSA9IHRoaXMuZ2V0Q3VycmVudFN0b3J5KCk7XG4gICAgaWYgKHR5cGVvZiB1c2VEaXJlY3RvcnNDdXQgPT09ICdib29sZWFuJykge1xuICAgICAgdGhpcy5kaXJlY3RvcnNDdXRBY3RpdmUgPVxuICAgICAgICB1c2VEaXJlY3RvcnNDdXQgJiYgdGhpcy5pc0RpcmVjdG9yc0N1dFVubG9ja2VkKHN0b3J5LmlkKTtcbiAgICB9XG5cbiAgICB0aGlzLmNsZWFyU2VsZWN0aW9uKCk7XG4gICAgdGhpcy5jbGVhckNsdWVIaWdobGlnaHQoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdjaW5lbWEnO1xuICAgIHRoaXMuY2luZW1hQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLmNpbmVtYUJlYXRJbmRleCA9IDA7XG4gICAgdGhpcy5jaW5lbWFCZWF0VGltZXIgPSAwO1xuXG4gICAgLy8gQnVpbGQgb3JkZXJlZCA1LWJlYXQgc2VxdWVuY2UgKHdpdGggRGlyZWN0b3IncyBDdXQgc3dhcCBpZiBhY3RpdmUpXG4gICAgdGhpcy5jaW5lbWFCZWF0cyA9IHN0b3J5LmJlYXRzLm1hcCgoYiwgaWR4KSA9PlxuICAgICAgdGhpcy5kaXJlY3RvcnNDdXRBY3RpdmUgJiYgaWR4ID09PSBzdG9yeS5kaXJlY3RvcnNDdXQucmVwbGFjZXNTdGF0aW9uSW5kZXhcbiAgICAgICAgPyBzdG9yeS5kaXJlY3RvcnNDdXRcbiAgICAgICAgOiBiLFxuICAgICk7XG5cbiAgICBpZiAodGhpcy5kaXJlY3RvcnNDdXRBY3RpdmUgJiYgIXRoaXMuc2F2ZURhdGEud2F0Y2hlZERpcmVjdG9yc0N1dHMuaW5jbHVkZXMoc3RvcnkuaWQpKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLndhdGNoZWREaXJlY3RvcnNDdXRzLnB1c2goc3RvcnkuaWQpO1xuICAgICAgdGhpcy5zY29yZSArPSAxNTA7XG4gICAgICB0aGlzLnNhdmVEYXRhLnRvdGFsU2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgdGhpcy5vblNhdmVEaXJ0eSh0aGlzLnNhdmVEYXRhKTtcbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvLnNldEJnbUR1Y2sodHJ1ZSk7XG4gICAgdGhpcy5jaW5lbWFDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLmxheW91dENpbmVtYSgpO1xuICAgIHRoaXMuc2hvd0NpbmVtYUJlYXQoMCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBhZHZhbmNlQ2luZW1hQmVhdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdjaW5lbWEnIHx8ICF0aGlzLmNpbmVtYUFjdGl2ZSkgcmV0dXJuO1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLmNpbmVtYUJlYXRJbmRleCArIDE7XG4gICAgaWYgKG5leHQgPj0gdGhpcy5jaW5lbWFCZWF0cy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuZmluaXNoQ2luZW1hKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2luZW1hQmVhdEluZGV4ID0gbmV4dDtcbiAgICAgIHRoaXMuY2luZW1hQmVhdFRpbWVyID0gMDtcbiAgICAgIHRoaXMuc2hvd0NpbmVtYUJlYXQobmV4dCk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBza2lwQ2luZW1hKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ2NpbmVtYScpIHJldHVybjtcbiAgICB0aGlzLmZpbmlzaENpbmVtYSgpO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBJbnRlcm5hbCBTY2VuZSBDb25zdHJ1Y3Rpb24gLS0tLS0tLS0tLVxuXG4gIHByaXZhdGUgY3JlYXRlUHJvY2VkdXJhbFRleHR1cmVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2Z4X2lua19ibG90JykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgZy5maWxsU3R5bGUoMHgyYTFiMTYsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKDE2LCAxNiwgMTEpO1xuICAgICAgZy5maWxsQ2lyY2xlKDksIDEwLCA1KTtcbiAgICAgIGcuZmlsbENpcmNsZSgyMywgMTIsIDQpO1xuICAgICAgZy5maWxsQ2lyY2xlKDE0LCAyNCwgNSk7XG4gICAgICBnLmZpbGxDaXJjbGUoMjQsIDIyLCAzKTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdmeF9pbmtfYmxvdCcsIDMyLCAzMik7XG4gICAgICBnLmRlc3Ryb3koKTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdmeF9zcGFya2xlJykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmNmNhNWEsIDEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKDEyLCAwKTtcbiAgICAgIGcubGluZVRvKDE1LCA5KTtcbiAgICAgIGcubGluZVRvKDI0LCAxMik7XG4gICAgICBnLmxpbmVUbygxNSwgMTUpO1xuICAgICAgZy5saW5lVG8oMTIsIDI0KTtcbiAgICAgIGcubGluZVRvKDksIDE1KTtcbiAgICAgIGcubGluZVRvKDAsIDEyKTtcbiAgICAgIGcubGluZVRvKDksIDkpO1xuICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgIGcuZmlsbFBhdGgoKTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdmeF9zcGFya2xlJywgMjQsIDI0KTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2Z4X3B1ZmYnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZjllYywgMC45KTtcbiAgICAgIGcuZmlsbENpcmNsZSgxMiwgMTIsIDEwKTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdmeF9wdWZmJywgMjQsIDI0KTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IFN0YWdlTGF5b3V0IHtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ2MDtcbiAgICBjb25zdCB0b3BQYWQgPSBjb21wYWN0ID8gNDggOiBNYXRoLm1heCg1OCwgTWF0aC5taW4oNzIsIGggKiAwLjEpKTtcbiAgICBjb25zdCB0cmF5SGVpZ2h0ID0gY29tcGFjdFxuICAgICAgPyBNYXRoLm1heCg5NiwgTWF0aC5taW4oMTE0LCBoICogMC4yOCkpXG4gICAgICA6IE1hdGgubWF4KDEzMCwgTWF0aC5taW4oMTgyLCBoICogMC4yNykpO1xuICAgIGNvbnN0IHRyYXlUb3AgPSBoIC0gdHJheUhlaWdodDtcbiAgICBjb25zdCBzdGFnZVRvcCA9IHRvcFBhZCArIChjb21wYWN0ID8gNCA6IDgpO1xuICAgIGNvbnN0IHN0YWdlQm90dG9tID0gdHJheVRvcCAtIChjb21wYWN0ID8gNiA6IDEyKTtcbiAgICBjb25zdCBzdGFnZUggPSBNYXRoLm1heCgxMjAsIHN0YWdlQm90dG9tIC0gc3RhZ2VUb3ApO1xuXG4gICAgY29uc3Qgc2lkZU1hcmdpbiA9IE1hdGgubWF4KDE4LCBNYXRoLm1pbigzNCwgdyAqIDAuMDI4KSk7XG4gICAgY29uc3QgYXZhaWxXID0gdyAtIHNpZGVNYXJnaW4gKiAyO1xuICAgIGNvbnN0IGNhcmRHYXAgPSBNYXRoLm1heCg4LCBNYXRoLm1pbigxNiwgYXZhaWxXICogMC4wMTQpKTtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKChhdmFpbFcgLSBjYXJkR2FwICogNCkgLyA1LCB0cmF5SGVpZ2h0ICogMS4yNCwgMTk2KTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKHRyYXlIZWlnaHQgLSAoY29tcGFjdCA/IDE0IDogMjIpLCBjYXJkVyAqIDAuODYpO1xuXG4gICAgY29uc3Qgc2xvdFcgPSBNYXRoLm1pbihjYXJkVyAqIDAuOTYsIChhdmFpbFcgLSAyNCkgLyA1LjE1KTtcbiAgICBjb25zdCBzbG90SCA9IE1hdGgubWluKGNhcmRIICogMC45Niwgc3RhZ2VIICogMC40NCk7XG5cbiAgICAvLyBDb21wdXRlIHN0YXRpb24gY2VudGVycyBzYWZlbHkgY2xhbXBlZCBpbnNpZGUgc3RhZ2VUb3AuLnN0YWdlQm90dG9tXG4gICAgY29uc3QgbWluQ2VudGVyWSA9IHN0YWdlVG9wICsgc2xvdEggKiAwLjUgKyAoY29tcGFjdCA/IDE2IDogMjIpO1xuICAgIGNvbnN0IG1heENlbnRlclkgPSBzdGFnZUJvdHRvbSAtIHNsb3RIICogMC41IC0gNjtcblxuICAgIGNvbnN0IHN0YXRpb25QdHMgPSBTVEFUSU9OUy5tYXAoKHN0KSA9PiB7XG4gICAgICBjb25zdCB4ID0gc2lkZU1hcmdpbiArIHNsb3RXICogMC41ICsgc3QuaW5kZXggKiAoKGF2YWlsVyAtIHNsb3RXKSAvIDQpO1xuICAgICAgY29uc3QgcmF3WSA9IHN0YWdlVG9wICsgc3QubnkgKiBzdGFnZUg7XG4gICAgICBjb25zdCB5ID0gUGhhc2VyLk1hdGguQ2xhbXAocmF3WSwgbWluQ2VudGVyWSwgbWF4Q2VudGVyWSk7XG4gICAgICByZXR1cm4geyB4LCB5IH07XG4gICAgfSk7XG5cbiAgICBjb25zdCB0b3RhbENhcmRzVyA9IGNhcmRXICogNSArIGNhcmRHYXAgKiA0O1xuICAgIGNvbnN0IHRyYXlTdGFydFggPSAodyAtIHRvdGFsQ2FyZHNXKSAvIDIgKyBjYXJkVyAvIDI7XG4gICAgY29uc3QgdHJheUNlbnRlclkgPSB0cmF5VG9wICsgdHJheUhlaWdodCAvIDIgKyAoY29tcGFjdCA/IDIgOiAzKTtcbiAgICBjb25zdCB0cmF5UHRzID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogNSB9LCAoXywgaSkgPT4gKHtcbiAgICAgIHg6IHRyYXlTdGFydFggKyBpICogKGNhcmRXICsgY2FyZEdhcCksXG4gICAgICB5OiB0cmF5Q2VudGVyWSxcbiAgICB9KSk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgdyxcbiAgICAgIGgsXG4gICAgICB0b3BQYWQsXG4gICAgICB0cmF5VG9wLFxuICAgICAgdHJheUhlaWdodCxcbiAgICAgIHN0YWdlVG9wLFxuICAgICAgc3RhZ2VCb3R0b20sXG4gICAgICBjYXJkVyxcbiAgICAgIGNhcmRILFxuICAgICAgc2xvdFcsXG4gICAgICBzbG90SCxcbiAgICAgIHN0YXRpb25QdHMsXG4gICAgICB0cmF5UHRzLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGZpdEJhY2tncm91bmQoKTogdm9pZCB7XG4gICAgY29uc3QgdGV4ID0gdGhpcy50ZXh0dXJlcy5nZXQoJ3NrZXRjaHBhZF9iZycpO1xuICAgIGNvbnN0IHNyYyA9IHRleC5nZXRTb3VyY2VJbWFnZSgpIGFzIEhUTUxJbWFnZUVsZW1lbnQgfCB1bmRlZmluZWQ7XG4gICAgY29uc3QgdHcgPSBzcmM/LndpZHRoIHx8IDIwNDg7XG4gICAgY29uc3QgdGggPSBzcmM/LmhlaWdodCB8fCAxMDI0O1xuICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodGhpcy5sYXlvdXQudyAvIHR3LCB0aGlzLmxheW91dC5oIC8gdGgpO1xuICAgIHRoaXMuYmdJbWFnZVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMubGF5b3V0LncgLyAyLCB0aGlzLmxheW91dC5oIC8gMilcbiAgICAgIC5zZXRTY2FsZShzY2FsZSk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRTdG9yeShpbmRleDogbnVtYmVyLCB1c2VEaXJlY3RvcnNDdXQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnN0b3J5SW5kZXggPSBpbmRleDtcbiAgICBjb25zdCBzdG9yeSA9IFNUT1JJRVNbaW5kZXhdO1xuICAgIHRoaXMuZGlyZWN0b3JzQ3V0QWN0aXZlID1cbiAgICAgIHVzZURpcmVjdG9yc0N1dCAmJiB0aGlzLmlzRGlyZWN0b3JzQ3V0VW5sb2NrZWQoc3RvcnkuaWQpO1xuICAgIHRoaXMubWlzdGFrZXMgPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZFN0YXRpb24gPSBudWxsO1xuICAgIHRoaXMuY2x1ZVRhcmdldFN0YXRpb24gPSBudWxsO1xuXG4gICAgLy8gQ2xlYXIgb2xkIHN0YXRpb25zICYgY2FyZHNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGF0aW9ucykgcy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhcmRzKSBjLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgdGhpcy5zdGF0aW9ucyA9IFtdO1xuICAgIHRoaXMuY2FyZHMgPSBbXTtcblxuICAgIHRoaXMuZHJhd01vdW50YWluQW5kVHJheSgpO1xuICAgIHRoaXMuYnVpbGRTdGF0aW9ucygpO1xuICAgIHRoaXMuYnVpbGRTY3JhbWJsZWRDYXJkcyhzdG9yeSk7XG4gIH1cblxuICBwcml2YXRlIGdldEFjdGl2ZUJlYXRGb3JTdGF0aW9uKHN0b3J5OiBTdG9yeURhdGEsIHN0YXRpb25JZHg6IG51bWJlcik6IFN0b3J5QmVhdCB7XG4gICAgaWYgKFxuICAgICAgdGhpcy5kaXJlY3RvcnNDdXRBY3RpdmUgJiZcbiAgICAgIHN0YXRpb25JZHggPT09IHN0b3J5LmRpcmVjdG9yc0N1dC5yZXBsYWNlc1N0YXRpb25JbmRleFxuICAgICkge1xuICAgICAgcmV0dXJuIHN0b3J5LmRpcmVjdG9yc0N1dDtcbiAgICB9XG4gICAgcmV0dXJuIHN0b3J5LmJlYXRzW3N0YXRpb25JZHhdO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3TW91bnRhaW5BbmRUcmF5KCk6IHZvaWQge1xuICAgIGNvbnN0IHsgdywgaCwgdHJheVRvcCwgdHJheUhlaWdodCwgc3RhdGlvblB0cyB9ID0gdGhpcy5sYXlvdXQ7XG5cbiAgICAvLyAxLiBNb3VudGFpbiBjdXJ2ZSwgd2FybSBlbGV2YXRpb24gbWFya2VycywgYW5kIGRhc2hlZCBkcmFmdGluZyBjb250b3Vyc1xuICAgIGNvbnN0IGcgPSB0aGlzLm1vdW50YWluR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGN1cnZlUG9pbnRzID0gc3RhdGlvblB0cy5tYXAoKHApID0+IG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKHAueCwgcC55KSk7XG4gICAgY29uc3Qgc3BsaW5lID0gbmV3IFBoYXNlci5DdXJ2ZXMuU3BsaW5lKGN1cnZlUG9pbnRzKTtcbiAgICBjb25zdCBzYW1wbGVkID0gc3BsaW5lLmdldFBvaW50cyg2NCk7XG5cbiAgICAvLyBTdWJ0bGUgd2FybSBlbGV2YXRpb24gZ3VpZGUgYmFuZHNcbiAgICBjb25zdCBwZWFrWSA9IHN0YXRpb25QdHNbMl0ueTtcbiAgICBjb25zdCBiYXNlWSA9IHN0YXRpb25QdHNbMF0ueTtcbiAgICBnLmxpbmVTdHlsZSgxLCAweDhjNmQ0ZiwgMC4yMik7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMzsgaSsrKSB7XG4gICAgICBjb25zdCBseSA9IFBoYXNlci5NYXRoLkxpbmVhcihwZWFrWSwgYmFzZVksIGkgLyAzKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbygyNiwgbHkpO1xuICAgICAgZy5saW5lVG8odyAtIDI2LCBseSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBTb2Z0IHRyYW5zbHVjZW50IG1vdW50YWluIHNpbGhvdWV0dGUgZmlsbCB1bmRlciB0aGUgY3VydmVcbiAgICBnLmZpbGxTdHlsZSgweGQ5YTg1YiwgMC4xNCk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhzYW1wbGVkWzBdLngsIHRyYXlUb3AgLSA0KTtcbiAgICBmb3IgKGNvbnN0IHB0IG9mIHNhbXBsZWQpIHtcbiAgICAgIGcubGluZVRvKHB0LngsIHB0LnkpO1xuICAgIH1cbiAgICBnLmxpbmVUbyhzYW1wbGVkW3NhbXBsZWQubGVuZ3RoIC0gMV0ueCwgdHJheVRvcCAtIDQpO1xuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuXG4gICAgLy8gQmFzZSBzZXBpYSBpbmsgc3Rvcnlib2FyZCBhcmNcbiAgICBnLmxpbmVTdHlsZSg0LCAweDRiMzUyNywgMC41NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhzYW1wbGVkWzBdLngsIHNhbXBsZWRbMF0ueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBzYW1wbGVkLmxlbmd0aDsgaSsrKSB7XG4gICAgICBnLmxpbmVUbyhzYW1wbGVkW2ldLngsIHNhbXBsZWRbaV0ueSk7XG4gICAgfVxuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gSGlnaGxpZ2h0ZWQgZ29sZGVuIGluayBhcmMgY29ubmVjdGluZyBwbGFjZWQgc3RhdGlvbnNcbiAgICBjb25zdCBwbGFjZWRDb3VudCA9IHRoaXMuc3RhdGlvbnMuZmlsdGVyKChzKSA9PiBzLmNhcmQgIT09IG51bGwpLmxlbmd0aDtcbiAgICBpZiAocGxhY2VkQ291bnQgPiAwKSB7XG4gICAgICBjb25zdCBwcm9ncmVzc0ZyYWMgPSBNYXRoLm1pbigxLCBwbGFjZWRDb3VudCAvIDUpO1xuICAgICAgY29uc3QgbWF4SWR4ID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihwcm9ncmVzc0ZyYWMgKiAoc2FtcGxlZC5sZW5ndGggLSAxKSkpO1xuICAgICAgZy5saW5lU3R5bGUoNiwgMHhlMjlkMmMsIDAuOTIpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHNhbXBsZWRbMF0ueCwgc2FtcGxlZFswXS55KTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IG1heElkeDsgaSsrKSB7XG4gICAgICAgIGcubGluZVRvKHNhbXBsZWRbaV0ueCwgc2FtcGxlZFtpXS55KTtcbiAgICAgIH1cbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIDIuIEJvdHRvbSBTdG9yeWJvYXJkIFRyYXkgYmFja2Ryb3BcbiAgICBjb25zdCB0ZyA9IHRoaXMudHJheUdmeDtcbiAgICB0Zy5jbGVhcigpO1xuICAgIHRnLmZpbGxTdHlsZSgweDJjMWUxNiwgMC4xMik7XG4gICAgdGcuZmlsbFJvdW5kZWRSZWN0KDEwLCB0cmF5VG9wIC0gNCwgdyAtIDIwLCB0cmF5SGVpZ2h0ICsgNiwgMTQpO1xuICAgIHRnLmZpbGxTdHlsZSgweGYzZTZjOCwgMC45KTtcbiAgICB0Zy5maWxsUm91bmRlZFJlY3QoMTIsIHRyYXlUb3AsIHcgLSAyNCwgdHJheUhlaWdodCAtIDQsIDEyKTtcbiAgICB0Zy5saW5lU3R5bGUoMi41LCAweDNiMjcxYywgMC44NSk7XG4gICAgdGcuc3Ryb2tlUm91bmRlZFJlY3QoMTIsIHRyYXlUb3AsIHcgLSAyNCwgdHJheUhlaWdodCAtIDQsIDEyKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTdGF0aW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCB7IHNsb3RXLCBzbG90SCwgc3RhdGlvblB0cywgaCB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0NjA7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IFNUQVRJT05TLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBtZXRhID0gU1RBVElPTlNbaV07XG4gICAgICBjb25zdCBwdCA9IHN0YXRpb25QdHNbaV07XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIocHQueCwgcHQueSkuc2V0RGVwdGgoMjApO1xuXG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBsYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtc2xvdEggLyAyIC0gKGNvbXBhY3QgPyAxMSA6IDE0KSwgbWV0YS5zaG9ydExhYmVsLnRvVXBwZXJDYXNlKCksIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTAuNXB4JyA6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogbWV0YS5pbmRleCA9PT0gMiA/ICcjYTUzYTI0JyA6ICcjM2EyNjFiJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDI0OCwyNDAsMjIwLDAuOTIpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IHN1YlRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCA0LCBgJHttZXRhLmVsZXZhdGlvbkxhYmVsfVxcblRhcCBvciBEcm9wIEhlcmVgLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEwcHgnIDogJzExLjVweCcsXG4gICAgICAgICAgY29sb3I6ICcjNmI1MTNlJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb25zdCBjaGVja0JhZGdlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoc2xvdFcgLyAyIC0gOCwgLXNsb3RIIC8gMiArIDgsICdcdTI3MTMnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmYWYwJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjM2Y3YTU2JyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDEgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtiZywgbGFiZWxUZXh0LCBzdWJUZXh0LCBjaGVja0JhZGdlXSk7XG4gICAgICBjb250YWluZXIuc2V0U2l6ZShzbG90Vywgc2xvdEgpO1xuICAgICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgY29uc3Qgc2xvdDogU3RhdGlvblNsb3QgPSB7XG4gICAgICAgIGluZGV4OiBpLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIGJnLFxuICAgICAgICBsYWJlbFRleHQsXG4gICAgICAgIHN1YlRleHQsXG4gICAgICAgIGNoZWNrQmFkZ2UsXG4gICAgICAgIHg6IHB0LngsXG4gICAgICAgIHk6IHB0LnksXG4gICAgICAgIGNhcmQ6IG51bGwsXG4gICAgICAgIGhpZ2hsaWdodFB1bHNlOiAwLFxuICAgICAgfTtcblxuICAgICAgY29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgaWYgKHNsb3QuY2FyZCAhPT0gbnVsbCkgcmV0dXJuO1xuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZENhcmRJZCkge1xuICAgICAgICAgIHRoaXMucGxhY2VDYXJkQXRTdGF0aW9uKHRoaXMuc2VsZWN0ZWRDYXJkSWQsIHNsb3QuaW5kZXgpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5zdGF0aW9ucy5wdXNoKHNsb3QpO1xuICAgIH1cblxuICAgIHRoaXMucmVkcmF3U3RhdGlvbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3U3RhdGlvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgeyBzbG90Vywgc2xvdEggfSA9IHRoaXMubGF5b3V0O1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0YXRpb25zKSB7XG4gICAgICBjb25zdCBnID0gcy5iZztcbiAgICAgIGcuY2xlYXIoKTtcblxuICAgICAgY29uc3QgaXNQZWFrID0gcy5pbmRleCA9PT0gMjtcbiAgICAgIGNvbnN0IGlzSG92ZXJlZCA9IHRoaXMuaG92ZXJlZFN0YXRpb24gPT09IHMuaW5kZXg7XG4gICAgICBjb25zdCBpc0NsdWUgPSB0aGlzLmNsdWVUYXJnZXRTdGF0aW9uID09PSBzLmluZGV4O1xuICAgICAgY29uc3QgaXNGaWxsZWQgPSBzLmNhcmQgIT09IG51bGw7XG5cbiAgICAgIC8vIFNvZnQgd2FybSBzaGFkb3dcbiAgICAgIGcuZmlsbFN0eWxlKDB4MmMxZTE2LCAwLjE0KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1zbG90VyAvIDIgKyAzLCAtc2xvdEggLyAyICsgNCwgc2xvdFcsIHNsb3RILCAxMCk7XG5cbiAgICAgIC8vIFN0YXRpb24gcGFwZXIgcGxhdGVcbiAgICAgIGNvbnN0IGZpbGxDb2xvciA9IGlzRmlsbGVkXG4gICAgICAgID8gMHhmYmY0ZTNcbiAgICAgICAgOiBpc0hvdmVyZWQgfHwgaXNDbHVlXG4gICAgICAgICAgPyAweGZmZjNjZlxuICAgICAgICAgIDogMHhmN2VjZDQ7XG4gICAgICBnLmZpbGxTdHlsZShmaWxsQ29sb3IsIGlzRmlsbGVkID8gMC45NiA6IDAuODYpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoLXNsb3RXIC8gMiwgLXNsb3RIIC8gMiwgc2xvdFcsIHNsb3RILCAxMCk7XG5cbiAgICAgIC8vIEJvcmRlclxuICAgICAgY29uc3QgYm9yZGVyQ29sb3IgPSBpc0ZpbGxlZFxuICAgICAgICA/IDB4M2Y3YTU2XG4gICAgICAgIDogaXNIb3ZlcmVkXG4gICAgICAgICAgPyAweGQ5OGMyYlxuICAgICAgICAgIDogaXNDbHVlXG4gICAgICAgICAgICA/IDB4Yjg0YTMyXG4gICAgICAgICAgICA6IGlzUGVha1xuICAgICAgICAgICAgICA/IDB4Yjg0YTMyXG4gICAgICAgICAgICAgIDogMHg2YjRmM2I7XG4gICAgICBjb25zdCBib3JkZXJXID0gaXNIb3ZlcmVkIHx8IGlzQ2x1ZSB8fCBpc1BlYWsgPyAzIDogMjtcbiAgICAgIGcubGluZVN0eWxlKGJvcmRlclcsIGJvcmRlckNvbG9yLCAwLjk1KTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLXNsb3RXIC8gMiwgLXNsb3RIIC8gMiwgc2xvdFcsIHNsb3RILCAxMCk7XG5cbiAgICAgIC8vIFN1YnRsZSBnb2xkZW4gaGFsbyB3aGVuIGhvdmVyZWQgb3IgY2x1ZSB0YXJnZXRcbiAgICAgIGlmICgoaXNIb3ZlcmVkIHx8IGlzQ2x1ZSkgJiYgIWlzRmlsbGVkKSB7XG4gICAgICAgIGcubGluZVN0eWxlKDUsIDB4ZjJjMTRlLCAwLjQ1KTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgICAgICAtc2xvdFcgLyAyIC0gNCxcbiAgICAgICAgICAtc2xvdEggLyAyIC0gNCxcbiAgICAgICAgICBzbG90VyArIDgsXG4gICAgICAgICAgc2xvdEggKyA4LFxuICAgICAgICAgIDEzLFxuICAgICAgICApO1xuICAgICAgfVxuXG4gICAgICBzLnN1YlRleHQuc2V0VmlzaWJsZSghaXNGaWxsZWQpO1xuICAgICAgcy5jaGVja0JhZGdlLnNldFZpc2libGUoaXNGaWxsZWQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTY3JhbWJsZWRDYXJkcyhzdG9yeTogU3RvcnlEYXRhKTogdm9pZCB7XG4gICAgY29uc3QgeyBjYXJkVywgY2FyZEgsIHRyYXlQdHMsIGggfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDYwO1xuXG4gICAgLy8gRGV0ZXJtaW5pc3RpYyBub24tdHJpdmlhbCBzY3JhbWJsZSBzbyBjYXJkcyBhcmUgbmV2ZXIgYWxyZWFkeSBpbiAwLDEsMiwzLDQgb3JkZXJcbiAgICBjb25zdCBvcmRlciA9IFsyLCA0LCAwLCAzLCAxXTtcbiAgICAvLyBSb3RhdGUgc2NyYW1ibGUgc2xpZ2h0bHkgcGVyIHN0b3J5IHNvIGVhY2ggc3RvcnkgZmVlbHMgZnJlc2hcbiAgICBjb25zdCBzaGlmdCA9IHRoaXMuc3RvcnlJbmRleCAlIDU7XG4gICAgY29uc3Qgc2NyYW1ibGVkID0gb3JkZXIubWFwKCh2KSA9PiAodiArIHNoaWZ0KSAlIDUpO1xuXG4gICAgc2NyYW1ibGVkLmZvckVhY2goKHN0YXRpb25JZHgsIGhvbWVJbmRleCkgPT4ge1xuICAgICAgY29uc3QgYmVhdCA9IHRoaXMuZ2V0QWN0aXZlQmVhdEZvclN0YXRpb24oc3RvcnksIHN0YXRpb25JZHgpO1xuICAgICAgY29uc3QgcHQgPSB0cmF5UHRzW2hvbWVJbmRleF07XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIocHQueCwgcHQueSkuc2V0RGVwdGgoNDAgKyBob21lSW5kZXgpO1xuXG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAgIC8vIEZyYW1lZCA0OjMgbWluaS1pbGx1c3RyYXRpb24gYXQgdG9wIG9mIGNhcmRcbiAgICAgIGNvbnN0IHBhZCA9IGNvbXBhY3QgPyA1IDogNztcbiAgICAgIGNvbnN0IGltZ1cgPSBjYXJkVyAtIHBhZCAqIDI7XG4gICAgICBjb25zdCBpbWdIID0gTWF0aC5taW4oY2FyZEggKiAoY29tcGFjdCA/IDAuNSA6IDAuNTgpLCBpbWdXICogMC43Mik7XG4gICAgICBjb25zdCBpbWdZID0gLWNhcmRIIC8gMiArIHBhZCArIGltZ0ggLyAyO1xuXG4gICAgICBjb25zdCBhcnQgPSB0aGlzLmFkZC5pbWFnZSgwLCBpbWdZLCBiZWF0LmltYWdlS2V5KTtcbiAgICAgIGFydC5zZXREaXNwbGF5U2l6ZShpbWdXLCBpbWdIKTtcblxuICAgICAgY29uc3QgdGl0bGVZID0gaW1nWSArIGltZ0ggLyAyICsgKGNvbXBhY3QgPyAxNyA6IDEzKTtcbiAgICAgIGNvbnN0IHRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIHRpdGxlWSwgYmVhdC50aXRsZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwZWN0cmFsXCIsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMC41cHgnIDogJzEzcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzJjMWUxNicsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBjYXJkVyAtIDEwIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb25zdCBjYXB0aW9uVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIHRpdGxlWSArIChjb21wYWN0ID8gMTQgOiAxOCksIGJlYXQuc2hvcnRDYXB0aW9uLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzlweCcgOiAnMTAuNXB4JyxcbiAgICAgICAgICBjb2xvcjogJyM1YzQzMzMnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogY2FyZFcgLSAxMiB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0VmlzaWJsZSghY29tcGFjdCB8fCBjYXJkSCA+PSA5Nik7XG5cbiAgICAgIGNvbnN0IGJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KC1jYXJkVyAvIDIgKyAxMiwgLWNhcmRIIC8gMiArIDExLCBiZWF0LmlzRGlyZWN0b3JzQ3V0ID8gJ1x1MjYwNScgOiAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmFmMCcsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2Q5OGMyYicsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAxIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXRWaXNpYmxlKEJvb2xlYW4oYmVhdC5pc0RpcmVjdG9yc0N1dCkpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtiZywgYXJ0LCB0aXRsZVRleHQsIGNhcHRpb25UZXh0LCBiYWRnZVRleHRdKTtcbiAgICAgIGNvbnRhaW5lci5zZXRTaXplKGNhcmRXLCBjYXJkSCk7XG4gICAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyBkcmFnZ2FibGU6IHRydWUsIHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIGNvbnN0IGl0ZW06IENhcmRJdGVtID0ge1xuICAgICAgICBiZWF0LFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIGJnLFxuICAgICAgICBhcnQsXG4gICAgICAgIHRpdGxlVGV4dCxcbiAgICAgICAgY2FwdGlvblRleHQsXG4gICAgICAgIGJhZGdlVGV4dCxcbiAgICAgICAgaG9tZUluZGV4LFxuICAgICAgICBob21lWDogcHQueCxcbiAgICAgICAgaG9tZVk6IHB0LnksXG4gICAgICAgIHBsYWNlZFN0YXRpb246IG51bGwsXG4gICAgICAgIGRyYWdnaW5nOiBmYWxzZSxcbiAgICAgICAgZHJhZ01vdmVkOiBmYWxzZSxcbiAgICAgICAgZG93blg6IHB0LngsXG4gICAgICAgIGRvd25ZOiBwdC55LFxuICAgICAgfTtcblxuICAgICAgY29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBpdGVtLnBsYWNlZFN0YXRpb24gIT09IG51bGwpIHJldHVybjtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBpdGVtLmRyYWdNb3ZlZCA9IGZhbHNlO1xuICAgICAgICBpdGVtLmRvd25YID0gcG9pbnRlci54O1xuICAgICAgICBpdGVtLmRvd25ZID0gcG9pbnRlci55O1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuZHJhd0NhcmRGcmFtZShpdGVtLCBmYWxzZSk7XG4gICAgICB0aGlzLmNhcmRzLnB1c2goaXRlbSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDYXJkRnJhbWUoaXRlbTogQ2FyZEl0ZW0sIHNlbGVjdGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgeyBjYXJkVywgY2FyZEggfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGcgPSBpdGVtLmJnO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIERyb3Agc2hhZG93XG4gICAgZy5maWxsU3R5bGUoMHgyNDE3MTAsIHNlbGVjdGVkID8gMC4zNCA6IDAuMik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLWNhcmRXIC8gMiArIDMsIC1jYXJkSCAvIDIgKyA1LCBjYXJkVywgY2FyZEgsIDkpO1xuXG4gICAgLy8gQ2FyZHN0b2NrIGNyZWFtIGJhY2tncm91bmRcbiAgICBjb25zdCBmaWxsID0gaXRlbS5iZWF0LmlzRGlyZWN0b3JzQ3V0ID8gMHhmZmY0ZDQgOiAweGZkZjhlYTtcbiAgICBnLmZpbGxTdHlsZShmaWxsLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDkpO1xuXG4gICAgLy8gT3V0ZXIgaW5rIGJvcmRlclxuICAgIGNvbnN0IGJvcmRlckNvbCA9IHNlbGVjdGVkXG4gICAgICA/IDB4ZDk4YzJiXG4gICAgICA6IGl0ZW0uYmVhdC5pc0RpcmVjdG9yc0N1dFxuICAgICAgICA/IDB4ZDk4YzJiXG4gICAgICAgIDogaXRlbS5wbGFjZWRTdGF0aW9uICE9PSBudWxsXG4gICAgICAgICAgPyAweDNmN2E1NlxuICAgICAgICAgIDogMHgyYzFlMTY7XG4gICAgZy5saW5lU3R5bGUoc2VsZWN0ZWQgPyAzLjUgOiAyLCBib3JkZXJDb2wsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLWNhcmRXIC8gMiwgLWNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCA5KTtcblxuICAgIGlmIChzZWxlY3RlZCkge1xuICAgICAgZy5saW5lU3R5bGUoNCwgMHhmNmM5NjcsIDAuNTUpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtY2FyZFcgLyAyIC0gNCwgLWNhcmRIIC8gMiAtIDQsIGNhcmRXICsgOCwgY2FyZEggKyA4LCAxMik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVTZWxlY3RDYXJkKGNhcmQ6IENhcmRJdGVtKTogdm9pZCB7XG4gICAgaWYgKGNhcmQucGxhY2VkU3RhdGlvbiAhPT0gbnVsbCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNlbGVjdGVkQ2FyZElkID09PSBjYXJkLmJlYXQuaWQpIHtcbiAgICAgIHRoaXMuY2xlYXJTZWxlY3Rpb24oKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZWxlY3RDYXJkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0Q2FyZChjYXJkOiBDYXJkSXRlbSk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJTZWxlY3Rpb24oKTtcbiAgICB0aGlzLnNlbGVjdGVkQ2FyZElkID0gY2FyZC5iZWF0LmlkO1xuICAgIHRoaXMuZHJhd0NhcmRGcmFtZShjYXJkLCB0cnVlKTtcbiAgICBjYXJkLmNvbnRhaW5lci5zZXREZXB0aCg5NSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGNhcmQuY29udGFpbmVyLFxuICAgICAgeTogY2FyZC5ob21lWSAtIDEwLFxuICAgICAgc2NhbGVYOiAxLjA0LFxuICAgICAgc2NhbGVZOiAxLjA0LFxuICAgICAgZHVyYXRpb246IDE0MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuICAgIHRoaXMuYnVzLmVtaXQoJ2NhcmQtc2VsZWN0ZWQnLCBjYXJkLmJlYXQpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyU2VsZWN0aW9uKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zZWxlY3RlZENhcmRJZCkgcmV0dXJuO1xuICAgIGNvbnN0IHByZXYgPSB0aGlzLmNhcmRzLmZpbmQoKGMpID0+IGMuYmVhdC5pZCA9PT0gdGhpcy5zZWxlY3RlZENhcmRJZCk7XG4gICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IG51bGw7XG4gICAgaWYgKHByZXYgJiYgcHJldi5wbGFjZWRTdGF0aW9uID09PSBudWxsKSB7XG4gICAgICB0aGlzLmRyYXdDYXJkRnJhbWUocHJldiwgZmFsc2UpO1xuICAgICAgdGhpcy5yZXR1cm5DYXJkVG9Ib21lKHByZXYsIHRydWUpO1xuICAgIH1cbiAgICB0aGlzLmJ1cy5lbWl0KCdjYXJkLXNlbGVjdGVkJywgbnVsbCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXR0ZW1wdFBsYWNlbWVudChjYXJkOiBDYXJkSXRlbSwgc3RhdGlvbkluZGV4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5zdGF0aW9uc1tzdGF0aW9uSW5kZXhdO1xuICAgIGlmICghc2xvdCB8fCBzbG90LmNhcmQgIT09IG51bGwpIHtcbiAgICAgIHRoaXMucmV0dXJuQ2FyZFRvSG9tZShjYXJkLCBmYWxzZSk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgaWYgKGNhcmQuYmVhdC5zdGF0aW9uSW5kZXggPT09IHN0YXRpb25JbmRleCkge1xuICAgICAgLy8gQ09SUkVDVCBQTEFDRU1FTlQhXG4gICAgICBjYXJkLnBsYWNlZFN0YXRpb24gPSBzdGF0aW9uSW5kZXg7XG4gICAgICBzbG90LmNhcmQgPSBjYXJkO1xuICAgICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IG51bGw7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdjYXJkLXNlbGVjdGVkJywgbnVsbCk7XG4gICAgICBpZiAodGhpcy5jbHVlVGFyZ2V0U3RhdGlvbiA9PT0gc3RhdGlvbkluZGV4KSB7XG4gICAgICAgIHRoaXMuY2x1ZVRhcmdldFN0YXRpb24gPSBudWxsO1xuICAgICAgfVxuXG4gICAgICBjYXJkLmNvbnRhaW5lci5kaXNhYmxlSW50ZXJhY3RpdmUoKTtcbiAgICAgIGNhcmQuY29udGFpbmVyLnNldERlcHRoKDMwICsgc3RhdGlvbkluZGV4KTtcblxuICAgICAgY29uc3Qgc2NhbGVYID0gdGhpcy5sYXlvdXQuc2xvdFcgLyB0aGlzLmxheW91dC5jYXJkVztcbiAgICAgIGNvbnN0IHNjYWxlWSA9IHRoaXMubGF5b3V0LnNsb3RIIC8gdGhpcy5sYXlvdXQuY2FyZEg7XG4gICAgICBjb25zdCBmaXRTY2FsZSA9IE1hdGgubWluKHNjYWxlWCwgc2NhbGVZKTtcblxuICAgICAgdGhpcy5kcmF3Q2FyZEZyYW1lKGNhcmQsIGZhbHNlKTtcbiAgICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZihjYXJkLmNvbnRhaW5lcik7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBjYXJkLmNvbnRhaW5lcixcbiAgICAgICAgeDogc2xvdC54LFxuICAgICAgICB5OiBzbG90LnksXG4gICAgICAgIHNjYWxlWDogZml0U2NhbGUsXG4gICAgICAgIHNjYWxlWTogZml0U2NhbGUsXG4gICAgICAgIGFuZ2xlOiAwLFxuICAgICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuXG4gICAgICBjb25zdCBwbGFjZWRDb3VudCA9IHRoaXMuc3RhdGlvbnMuZmlsdGVyKChzKSA9PiBzLmNhcmQgIT09IG51bGwpLmxlbmd0aDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTAwICsgc3RhdGlvbkluZGV4ICogMjA7XG4gICAgICB0aGlzLnNhdmVEYXRhLnRvdGFsU2NvcmUgPSB0aGlzLnNjb3JlO1xuXG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDYXJkU25hcChzdGF0aW9uSW5kZXgsIHBsYWNlZENvdW50KTtcbiAgICAgIHRoaXMuc3Bhd25Hb2xkZW5TcGFya2xlcyhzbG90LngsIHNsb3QueSk7XG4gICAgICB0aGlzLmRyYXdNb3VudGFpbkFuZFRyYXkoKTtcbiAgICAgIHRoaXMucmVkcmF3U3RhdGlvbnMoKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG5cbiAgICAgIGlmIChwbGFjZWRDb3VudCA9PT0gNSkge1xuICAgICAgICAvLyBTdG9yeSBjb21wbGV0ZWQhIFVubG9jayBEaXJlY3RvcidzIEN1dCBhbmQgcm9sbCB0aGUgYW5pbWF0ZWQgbWluaS1maWxtIVxuICAgICAgICBjb25zdCBzdG9yeSA9IHRoaXMuZ2V0Q3VycmVudFN0b3J5KCk7XG4gICAgICAgIGlmICghdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRTdG9yeUlkcy5pbmNsdWRlcyhzdG9yeS5pZCkpIHtcbiAgICAgICAgICB0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZFN0b3J5SWRzLnB1c2goc3RvcnkuaWQpO1xuICAgICAgICB9XG4gICAgICAgIGlmICghdGhpcy5zYXZlRGF0YS51bmxvY2tlZERpcmVjdG9yc0N1dHMuaW5jbHVkZXMoc3RvcnkuaWQpKSB7XG4gICAgICAgICAgdGhpcy5zYXZlRGF0YS51bmxvY2tlZERpcmVjdG9yc0N1dHMucHVzaChzdG9yeS5pZCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5vblNhdmVEaXJ0eSh0aGlzLnNhdmVEYXRhKTtcblxuICAgICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNzAwLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICAgIHRoaXMuc3RhcnRNaW5pRmlsbSh0aGlzLmRpcmVjdG9yc0N1dEFjdGl2ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBXUk9ORyBTVEFUSU9OIFx1MjAxNCBDb250aW51aXR5IEJyZWFrIVxuICAgICAgdGhpcy5taXN0YWtlcyArPSAxO1xuICAgICAgdGhpcy5hdWRpby5wbGF5SW5rQmxvdEVycm9yKCk7XG4gICAgICB0aGlzLnNwYXduSW5rQmxvdFNwbGF0dGVyKHNsb3QueCwgc2xvdC55KTtcblxuICAgICAgY29uc3QgdGFyZ2V0TGFiZWwgPSBTVEFUSU9OU1tzdGF0aW9uSW5kZXhdLmxhYmVsO1xuICAgICAgdGhpcy5idXMuZW1pdChcbiAgICAgICAgJ2NvbnRpbnVpdHktYnJlYWsnLFxuICAgICAgICBgQ29udGludWl0eSBCcmVhayBhdCAke3RhcmdldExhYmVsfSEgJHtjYXJkLmJlYXQud3JvbmdIaW50fWAsXG4gICAgICApO1xuXG4gICAgICAvLyBHZW50bGUgc2hha2UgYmVmb3JlIHJldHVybmluZyB0byB0cmF5XG4gICAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YoY2FyZC5jb250YWluZXIpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogY2FyZC5jb250YWluZXIsXG4gICAgICAgIHg6IHNsb3QueCArIDgsXG4gICAgICAgIGR1cmF0aW9uOiA1NSxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgcmVwZWF0OiAyLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5jbGVhclNlbGVjdGlvbigpO1xuICAgICAgICAgIHRoaXMucmV0dXJuQ2FyZFRvSG9tZShjYXJkLCBmYWxzZSk7XG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXR1cm5DYXJkVG9Ib21lKGNhcmQ6IENhcmRJdGVtLCBmYXN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgY2FyZC5jb250YWluZXIuc2V0RGVwdGgoNDAgKyBjYXJkLmhvbWVJbmRleCk7XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKGNhcmQuY29udGFpbmVyKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogY2FyZC5jb250YWluZXIsXG4gICAgICB4OiBjYXJkLmhvbWVYLFxuICAgICAgeTogY2FyZC5ob21lWSxcbiAgICAgIHNjYWxlWDogMSxcbiAgICAgIHNjYWxlWTogMSxcbiAgICAgIGFuZ2xlOiAwLFxuICAgICAgZHVyYXRpb246IGZhc3QgPyAxNDAgOiAyMjAsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZE5lYXJlc3RFbXB0eVN0YXRpb24oeDogbnVtYmVyLCB5OiBudW1iZXIpOiBudW1iZXIgfCBudWxsIHtcbiAgICBjb25zdCBtYXhEaXN0ID0gTWF0aC5tYXgodGhpcy5sYXlvdXQuc2xvdFcgKiAwLjc4LCA4Nik7XG4gICAgbGV0IGJlc3RJZHg6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IG1heERpc3Q7XG5cbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGF0aW9ucykge1xuICAgICAgaWYgKHMuY2FyZCAhPT0gbnVsbCkgY29udGludWU7XG4gICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih4LCB5LCBzLngsIHMueSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdElkeCA9IHMuaW5kZXg7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0SWR4O1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kQ2FyZEJ5Q29udGFpbmVyKFxuICAgIG9iajogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QsXG4gICk6IENhcmRJdGVtIHwgdW5kZWZpbmVkIHtcbiAgICByZXR1cm4gdGhpcy5jYXJkcy5maW5kKChjKSA9PiBjLmNvbnRhaW5lciA9PT0gb2JqKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Hb2xkZW5TcGFya2xlcyh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGVtaXR0ZXIgPSB0aGlzLmFkZC5wYXJ0aWNsZXMoeCwgeSwgJ2Z4X3NwYXJrbGUnLCB7XG4gICAgICBzcGVlZDogeyBtaW46IDQ1LCBtYXg6IDE0NSB9LFxuICAgICAgYW5nbGU6IHsgbWluOiAwLCBtYXg6IDM2MCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuNzUsIGVuZDogMCB9LFxuICAgICAgYWxwaGE6IHsgc3RhcnQ6IDEsIGVuZDogMCB9LFxuICAgICAgbGlmZXNwYW46IDYyMCxcbiAgICAgIHF1YW50aXR5OiAxNCxcbiAgICAgIHRpbnQ6IFsweGY2Y2E1YSwgMHhlNzk4MmMsIDB4ZmZmNWQ2XSxcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICB9KTtcbiAgICBlbWl0dGVyLnNldERlcHRoKDE1MCk7XG4gICAgZW1pdHRlci5leHBsb2RlKDE0KTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNzAwLCAoKSA9PiBlbWl0dGVyLmRlc3Ryb3koKSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduSW5rQmxvdFNwbGF0dGVyKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcyh4LCB5LCAnZnhfaW5rX2Jsb3QnLCB7XG4gICAgICBzcGVlZDogeyBtaW46IDM1LCBtYXg6IDEyNSB9LFxuICAgICAgYW5nbGU6IHsgbWluOiAwLCBtYXg6IDM2MCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuOSwgZW5kOiAwLjE1IH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMC45LCBlbmQ6IDAgfSxcbiAgICAgIGxpZmVzcGFuOiA1NDAsXG4gICAgICBxdWFudGl0eTogMTIsXG4gICAgICB0aW50OiBbMHgyYTFiMTYsIDB4NGMyODIwLCAweDNiMmEzZV0sXG4gICAgICBlbWl0dGluZzogZmFsc2UsXG4gICAgfSk7XG4gICAgZW1pdHRlci5zZXREZXB0aCgxNTApO1xuICAgIGVtaXR0ZXIuZXhwbG9kZSgxMik7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDYyMCwgKCkgPT4gZW1pdHRlci5kZXN0cm95KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5UGFnZUZsaXBUcmFuc2l0aW9uKG9uTWlkcG9pbnQ/OiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5UGFnZUZsaXAoKTtcbiAgICBjb25zdCB7IHcsIGggfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHByb2dyZXNzID0geyB0OiAwIH07XG4gICAgbGV0IHN3YXBwZWQgPSBmYWxzZTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBwcm9ncmVzcyxcbiAgICAgIHQ6IDEsXG4gICAgICBkdXJhdGlvbjogNDYwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbk91dCcsXG4gICAgICBvblVwZGF0ZTogKCkgPT4ge1xuICAgICAgICBjb25zdCBnID0gdGhpcy5wYWdlRmxpcEdmeDtcbiAgICAgICAgZy5jbGVhcigpO1xuICAgICAgICBjb25zdCB4ID0gdyAqICgxIC0gcHJvZ3Jlc3MudCk7XG4gICAgICAgIGNvbnN0IGZvbGRXID0gTWF0aC5zaW4ocHJvZ3Jlc3MudCAqIE1hdGguUEkpICogTWF0aC5taW4oMTEwLCB3ICogMC4xNik7XG5cbiAgICAgICAgaWYgKHByb2dyZXNzLnQgPj0gMC40OCAmJiAhc3dhcHBlZCkge1xuICAgICAgICAgIHN3YXBwZWQgPSB0cnVlO1xuICAgICAgICAgIG9uTWlkcG9pbnQ/LigpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVHJhaWxpbmcgc2hhZG93XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4MjQxNzEwLCAwLjI1ICogTWF0aC5zaW4ocHJvZ3Jlc3MudCAqIE1hdGguUEkpKTtcbiAgICAgICAgZy5maWxsUmVjdCh4IC0gZm9sZFcgKiAwLjcsIDAsIGZvbGRXICogMC43LCBoKTtcblxuICAgICAgICAvLyBDdXJsZWQgcGFyY2htZW50IHBhZ2Ugc3BpbmVcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmNmVhZDAsIDAuOTYpO1xuICAgICAgICBnLmZpbGxSZWN0KHgsIDAsIGZvbGRXLCBoKTtcbiAgICAgICAgZy5saW5lU3R5bGUoMiwgMHg1YzQzMzMsIDAuNSk7XG4gICAgICAgIGcubGluZUJldHdlZW4oeCwgMCwgeCwgaCk7XG4gICAgICB9LFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhZ2VGbGlwR2Z4LmNsZWFyKCk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzd2FwRGlyZWN0b3JzQ3V0T25Nb3VudGFpbihlbmFibGVEYzogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHN0b3J5ID0gdGhpcy5nZXRDdXJyZW50U3RvcnkoKTtcbiAgICBjb25zdCBpZHggPSBzdG9yeS5kaXJlY3RvcnNDdXQucmVwbGFjZXNTdGF0aW9uSW5kZXg7XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuc3RhdGlvbnNbaWR4XTtcbiAgICBpZiAoIXNsb3QgfHwgIXNsb3QuY2FyZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgbmV3QmVhdCA9IGVuYWJsZURjID8gc3RvcnkuZGlyZWN0b3JzQ3V0IDogc3RvcnkuYmVhdHNbaWR4XTtcbiAgICBjb25zdCBjYXJkID0gc2xvdC5jYXJkO1xuICAgIGNhcmQuYmVhdCA9IG5ld0JlYXQ7XG4gICAgY2FyZC5hcnQuc2V0VGV4dHVyZShuZXdCZWF0LmltYWdlS2V5KTtcbiAgICBjb25zdCBwYWQgPSB0aGlzLmxheW91dC5oIDwgNDYwID8gNSA6IDc7XG4gICAgY29uc3QgaW1nVyA9IHRoaXMubGF5b3V0LmNhcmRXIC0gcGFkICogMjtcbiAgICBjb25zdCBpbWdIID0gTWF0aC5taW4odGhpcy5sYXlvdXQuY2FyZEggKiAwLjU4LCBpbWdXICogMC43Mik7XG4gICAgY2FyZC5hcnQuc2V0RGlzcGxheVNpemUoaW1nVywgaW1nSCk7XG4gICAgY2FyZC50aXRsZVRleHQuc2V0VGV4dChuZXdCZWF0LnRpdGxlKTtcbiAgICBjYXJkLmNhcHRpb25UZXh0LnNldFRleHQobmV3QmVhdC5zaG9ydENhcHRpb24pO1xuICAgIGNhcmQuYmFkZ2VUZXh0LnNldFRleHQoZW5hYmxlRGMgPyAnXHUyNjA1JyA6ICcnKS5zZXRWaXNpYmxlKGVuYWJsZURjKTtcbiAgICB0aGlzLmRyYXdDYXJkRnJhbWUoY2FyZCwgZmFsc2UpO1xuICAgIHRoaXMuc3Bhd25Hb2xkZW5TcGFya2xlcyhzbG90LngsIHNsb3QueSk7XG4gIH1cblxuICAvLyAtLS0tLS0tLS0tIEFuaW1hdGVkIE1pbmktRmlsbSBDaW5lbWEgLS0tLS0tLS0tLVxuXG4gIHByaXZhdGUgYnVpbGRDaW5lbWFMYXllcigpOiB2b2lkIHtcbiAgICB0aGlzLmNpbmVtYUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMDApLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5jaW5lbWFCYWNrZHJvcCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIHRoaXMubGF5b3V0LncsIHRoaXMubGF5b3V0LmgsIDB4MTgxMDBjLCAwLjkyKVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcblxuICAgIHRoaXMuY2luZW1hRnJhbWVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuY2luZW1hQXJ0ID0gdGhpcy5hZGQuaW1hZ2UodGhpcy5sYXlvdXQudyAvIDIsIHRoaXMubGF5b3V0LmggLyAyLCAnY2FyZF9vd2xfMScpO1xuXG4gICAgdGhpcy5jaW5lbWFNYXNrR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmNpbmVtYU1hc2sgPSB0aGlzLmNpbmVtYU1hc2tHZnguY3JlYXRlR2VvbWV0cnlNYXNrKCk7XG4gICAgdGhpcy5jaW5lbWFBcnQuc2V0TWFzayh0aGlzLmNpbmVtYU1hc2spO1xuXG4gICAgdGhpcy5jaW5lbWFQYXJ0aWNsZXMgPSB0aGlzLmFkZC5wYXJ0aWNsZXMoMCwgMCwgJ2Z4X3NwYXJrbGUnLCB7XG4gICAgICB4OiB7IG1pbjogMCwgbWF4OiB0aGlzLmxheW91dC53IH0sXG4gICAgICB5OiB7IG1pbjogMCwgbWF4OiB0aGlzLmxheW91dC5oIH0sXG4gICAgICBzcGVlZFk6IHsgbWluOiAtMjgsIG1heDogLTggfSxcbiAgICAgIHNwZWVkWDogeyBtaW46IC0xNiwgbWF4OiAxNiB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuNTUsIGVuZDogMCB9LFxuICAgICAgYWxwaGE6IHsgc3RhcnQ6IDAuODUsIGVuZDogMCB9LFxuICAgICAgbGlmZXNwYW46IDE4MDAsXG4gICAgICBmcmVxdWVuY3k6IDExMCxcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICB9KTtcblxuICAgIHRoaXMuY2luZW1hQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmNpbmVtYUJhY2tkcm9wLFxuICAgICAgdGhpcy5jaW5lbWFGcmFtZUdmeCxcbiAgICAgIHRoaXMuY2luZW1hQXJ0LFxuICAgICAgdGhpcy5jaW5lbWFQYXJ0aWNsZXMsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dENpbmVtYSgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHcsIGggfSA9IHRoaXMubGF5b3V0O1xuICAgIHRoaXMuY2luZW1hQmFja2Ryb3Auc2V0U2l6ZSh3LCBoKTtcblxuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDUwO1xuICAgIGNvbnN0IHRvcFJlc2VydmUgPSBjb21wYWN0ID8gNTQgOiA3NDtcbiAgICBjb25zdCBib3R0b21SZXNlcnZlID0gY29tcGFjdCA/IDkyIDogMTI2O1xuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDE1MCwgaCAtIHRvcFJlc2VydmUgLSBib3R0b21SZXNlcnZlKTtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1pbih3IC0gNDAsIGF2YWlsSCAqICg0IC8gMykpO1xuICAgIGNvbnN0IGZyYW1lVyA9IGF2YWlsVztcbiAgICBjb25zdCBmcmFtZUggPSBmcmFtZVcgKiAoMyAvIDQpO1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSB0b3BSZXNlcnZlICsgYXZhaWxIIC8gMjtcblxuICAgIC8vIE1hc2sgZ2VvbWV0cnkgZm9yIGNyaXNwIGNlbC1hbmltYXRpb24gZnJhbWUgY3JvcFxuICAgIHRoaXMuY2luZW1hTWFza0dmeC5jbGVhcigpO1xuICAgIHRoaXMuY2luZW1hTWFza0dmeC5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgIHRoaXMuY2luZW1hTWFza0dmeC5maWxsUm91bmRlZFJlY3QoXG4gICAgICBjeCAtIGZyYW1lVyAvIDIsXG4gICAgICBjeSAtIGZyYW1lSCAvIDIsXG4gICAgICBmcmFtZVcsXG4gICAgICBmcmFtZUgsXG4gICAgICA4LFxuICAgICk7XG5cbiAgICAvLyBWaW50YWdlIGZpbG0tc3RyaXAgYmV6ZWwgd2l0aCBzcHJvY2tldCBob2xlc1xuICAgIGNvbnN0IGZnID0gdGhpcy5jaW5lbWFGcmFtZUdmeDtcbiAgICBmZy5jbGVhcigpO1xuICAgIGZnLmZpbGxTdHlsZSgweDI4MWIxNCwgMSk7XG4gICAgZmcuZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgY3ggLSBmcmFtZVcgLyAyIC0gMTQsXG4gICAgICBjeSAtIGZyYW1lSCAvIDIgLSAxNCxcbiAgICAgIGZyYW1lVyArIDI4LFxuICAgICAgZnJhbWVIICsgMjgsXG4gICAgICAxMixcbiAgICApO1xuICAgIGZnLmxpbmVTdHlsZSgzLCAweGU3YjI0NCwgMC45KTtcbiAgICBmZy5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIGN4IC0gZnJhbWVXIC8gMiAtIDE0LFxuICAgICAgY3kgLSBmcmFtZUggLyAyIC0gMTQsXG4gICAgICBmcmFtZVcgKyAyOCxcbiAgICAgIGZyYW1lSCArIDI4LFxuICAgICAgMTIsXG4gICAgKTtcblxuICAgIC8vIEZpbG0gc3Byb2NrZXQgaG9sZXMgYWxvbmcgbGVmdCAmIHJpZ2h0IGVkZ2VzXG4gICAgZmcuZmlsbFN0eWxlKDB4ZjhmMGRjLCAwLjU1KTtcbiAgICBjb25zdCBob2xlcyA9IDY7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBob2xlczsgaSsrKSB7XG4gICAgICBjb25zdCBoeSA9XG4gICAgICAgIGN5IC0gZnJhbWVIIC8gMiArIDE0ICsgKGkgLyAoaG9sZXMgLSAxKSkgKiAoZnJhbWVIIC0gMjgpO1xuICAgICAgZmcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gZnJhbWVXIC8gMiAtIDEwLCBoeSAtIDQsIDYsIDgsIDIpO1xuICAgICAgZmcuZmlsbFJvdW5kZWRSZWN0KGN4ICsgZnJhbWVXIC8gMiArIDQsIGh5IC0gNCwgNiwgOCwgMik7XG4gICAgfVxuXG4gICAgdGhpcy5jaW5lbWFBcnQuc2V0UG9zaXRpb24oY3gsIGN5KTtcbiAgICB0aGlzLmNpbmVtYUFydC5zZXREYXRhKCdmcmFtZVcnLCBmcmFtZVcpO1xuICAgIHRoaXMuY2luZW1hQXJ0LnNldERhdGEoJ2ZyYW1lSCcsIGZyYW1lSCk7XG4gICAgdGhpcy5jaW5lbWFBcnQuc2V0RGF0YSgnY3gnLCBjeCk7XG4gICAgdGhpcy5jaW5lbWFBcnQuc2V0RGF0YSgnY3knLCBjeSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dDaW5lbWFCZWF0KGJlYXRJZHg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJlYXQgPSB0aGlzLmNpbmVtYUJlYXRzW2JlYXRJZHhdO1xuICAgIGlmICghYmVhdCkgcmV0dXJuO1xuXG4gICAgdGhpcy5jaW5lbWFBcnQuc2V0VGV4dHVyZShiZWF0LmltYWdlS2V5KTtcbiAgICBjb25zdCBmcmFtZVcgPSAodGhpcy5jaW5lbWFBcnQuZ2V0RGF0YSgnZnJhbWVXJykgYXMgbnVtYmVyKSB8fCA1NjA7XG4gICAgY29uc3QgZnJhbWVIID0gKHRoaXMuY2luZW1hQXJ0LmdldERhdGEoJ2ZyYW1lSCcpIGFzIG51bWJlcikgfHwgNDIwO1xuICAgIGNvbnN0IGN4ID0gKHRoaXMuY2luZW1hQXJ0LmdldERhdGEoJ2N4JykgYXMgbnVtYmVyKSB8fCB0aGlzLmxheW91dC53IC8gMjtcbiAgICBjb25zdCBjeSA9ICh0aGlzLmNpbmVtYUFydC5nZXREYXRhKCdjeScpIGFzIG51bWJlcikgfHwgdGhpcy5sYXlvdXQuaCAvIDI7XG5cbiAgICAvLyBGaXQgYXJ0IHNsaWdodGx5IG92ZXJzaXplZCAoMS4wOHgpIHNvIEtlbiBCdXJucyBwYW4vem9vbSBuZXZlciByZXZlYWxzIGdhcHNcbiAgICBjb25zdCB0ZXggPSB0aGlzLnRleHR1cmVzLmdldChiZWF0LmltYWdlS2V5KTtcbiAgICBjb25zdCBzcmMgPSB0ZXguZ2V0U291cmNlSW1hZ2UoKSBhcyBIVE1MSW1hZ2VFbGVtZW50IHwgdW5kZWZpbmVkO1xuICAgIGNvbnN0IHR3ID0gc3JjPy53aWR0aCB8fCA1OTI7XG4gICAgY29uc3QgdGggPSBzcmM/LmhlaWdodCB8fCA0NDg7XG4gICAgY29uc3QgYmFzZVNjYWxlID0gTWF0aC5tYXgoZnJhbWVXIC8gdHcsIGZyYW1lSCAvIHRoKTtcblxuICAgIGlmICh0aGlzLmNpbmVtYUtlbkJ1cm5zVHdlZW4pIHtcbiAgICAgIHRoaXMuY2luZW1hS2VuQnVybnNUd2Vlbi5zdG9wKCk7XG4gICAgfVxuXG4gICAgY29uc3QgcGFuRGlyID0gYmVhdElkeCAlIDIgPT09IDAgPyAxIDogLTE7XG4gICAgY29uc3Qgc3RhcnRTY2FsZSA9IGJlYXRJZHggPT09IDIgPyBiYXNlU2NhbGUgKiAxLjAyIDogYmFzZVNjYWxlICogMS4wNDtcbiAgICBjb25zdCBlbmRTY2FsZSA9IGJlYXRJZHggPT09IDIgPyBiYXNlU2NhbGUgKiAxLjE1IDogYmFzZVNjYWxlICogMS4xMTtcblxuICAgIHRoaXMuY2luZW1hQXJ0XG4gICAgICAuc2V0UG9zaXRpb24oY3ggLSBwYW5EaXIgKiAxMCwgY3kgKyA0KVxuICAgICAgLnNldFNjYWxlKHN0YXJ0U2NhbGUpXG4gICAgICAuc2V0QWxwaGEoMC4xNSk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5jaW5lbWFBcnQsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIGR1cmF0aW9uOiAzMjAsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIHRoaXMuY2luZW1hS2VuQnVybnNUd2VlbiA9IHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmNpbmVtYUFydCxcbiAgICAgIHNjYWxlWDogZW5kU2NhbGUsXG4gICAgICBzY2FsZVk6IGVuZFNjYWxlLFxuICAgICAgeDogY3ggKyBwYW5EaXIgKiAxMCxcbiAgICAgIHk6IGN5IC0gNCxcbiAgICAgIGR1cmF0aW9uOiB0aGlzLmNpbmVtYUJlYXREdXJhdGlvbiAqIDEwMDAsXG4gICAgICBlYXNlOiAnU2luZS5lYXNlSW5PdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5jb25maWd1cmVDaW5lbWFQYXJ0aWNsZXMoYmVhdC5jZWxFZmZlY3QsIGN4LCBjeSwgZnJhbWVXLCBmcmFtZUgpO1xuICAgIHRoaXMuYXVkaW8ucGxheUZpbG1CZWF0U2NvcmUoYmVhdElkeCwgQm9vbGVhbihiZWF0LmlzRGlyZWN0b3JzQ3V0KSk7XG4gICAgdGhpcy5idXMuZW1pdCgnY2luZW1hLWJlYXQnLCB7XG4gICAgICBiZWF0SW5kZXg6IGJlYXRJZHgsXG4gICAgICBiZWF0LFxuICAgICAgc3RhdGlvbjogU1RBVElPTlNbYmVhdElkeF0sXG4gICAgICBzdG9yeTogdGhpcy5nZXRDdXJyZW50U3RvcnkoKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY29uZmlndXJlQ2luZW1hUGFydGljbGVzKFxuICAgIGVmZmVjdDogQ2VsRWZmZWN0VHlwZSxcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgZnJhbWVXOiBudW1iZXIsXG4gICAgZnJhbWVIOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIHRoaXMuY2luZW1hUGFydGljbGVzLnN0b3AoKTtcbiAgICB0aGlzLmNpbmVtYVBhcnRpY2xlcy5zZXRQb3NpdGlvbihjeCwgY3kpO1xuICAgIHRoaXMuY2luZW1hUGFydGljbGVzLnNldENvbmZpZyh7XG4gICAgICB4OiB7IG1pbjogLWZyYW1lVyAvIDIsIG1heDogZnJhbWVXIC8gMiB9LFxuICAgICAgeTogeyBtaW46IC1mcmFtZUggLyAyLCBtYXg6IGZyYW1lSCAvIDIgfSxcbiAgICAgIHNwZWVkWTogeyBtaW46IC0yOCwgbWF4OiAtOCB9LFxuICAgICAgc3BlZWRYOiB7IG1pbjogLTE2LCBtYXg6IDE2IH0sXG4gICAgICBzY2FsZTogeyBzdGFydDogMC41NSwgZW5kOiAwIH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMC44NSwgZW5kOiAwIH0sXG4gICAgICBsaWZlc3BhbjogMTgwMCxcbiAgICAgIGZyZXF1ZW5jeTogMTEwLFxuICAgIH0pO1xuXG4gICAgaWYgKGVmZmVjdCA9PT0gJ2Zsb3VyJykge1xuICAgICAgdGhpcy5jaW5lbWFQYXJ0aWNsZXMuc2V0VGV4dHVyZSgnZnhfcHVmZicpO1xuICAgICAgdGhpcy5jaW5lbWFQYXJ0aWNsZXMuc2V0UGFydGljbGVUaW50KDB4ZmZmYWYwKTtcbiAgICB9IGVsc2UgaWYgKGVmZmVjdCA9PT0gJ3dhdmVzJykge1xuICAgICAgdGhpcy5jaW5lbWFQYXJ0aWNsZXMuc2V0VGV4dHVyZSgnZnhfcHVmZicpO1xuICAgICAgdGhpcy5jaW5lbWFQYXJ0aWNsZXMuc2V0UGFydGljbGVUaW50KDB4YThlMGZmKTtcbiAgICB9IGVsc2UgaWYgKGVmZmVjdCA9PT0gJ3dpbmQnKSB7XG4gICAgICB0aGlzLmNpbmVtYVBhcnRpY2xlcy5zZXRUZXh0dXJlKCdmeF9zcGFya2xlJyk7XG4gICAgICB0aGlzLmNpbmVtYVBhcnRpY2xlcy5zZXRQYXJ0aWNsZVRpbnQoMHhmZmU0YTApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNpbmVtYVBhcnRpY2xlcy5zZXRUZXh0dXJlKCdmeF9zcGFya2xlJyk7XG4gICAgICB0aGlzLmNpbmVtYVBhcnRpY2xlcy5zZXRQYXJ0aWNsZVRpbnQoMHhmNmNhNWEpO1xuICAgIH1cbiAgICB0aGlzLmNpbmVtYVBhcnRpY2xlcy5zdGFydCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hDaW5lbWEoKTogdm9pZCB7XG4gICAgdGhpcy5zdG9wQ2luZW1hVmlzdWFscygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ2NvbXBsZXRlJztcbiAgICB0aGlzLmF1ZGlvLnNldEJnbUR1Y2soZmFsc2UpO1xuICAgIHRoaXMuYXVkaW8ucGxheURpcmVjdG9yc0N1dEZhbmZhcmUoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHRoaXMuYnVzLmVtaXQoJ3N0b3J5LWNvbXBsZXRlJywge1xuICAgICAgc3Rvcnk6IHRoaXMuZ2V0Q3VycmVudFN0b3J5KCksXG4gICAgICBtaXN0YWtlczogdGhpcy5taXN0YWtlcyxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgZGlyZWN0b3JzQ3V0QWN0aXZlOiB0aGlzLmRpcmVjdG9yc0N1dEFjdGl2ZSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RvcENpbmVtYVZpc3VhbHMoKTogdm9pZCB7XG4gICAgdGhpcy5jaW5lbWFBY3RpdmUgPSBmYWxzZTtcbiAgICBpZiAodGhpcy5jaW5lbWFLZW5CdXJuc1R3ZWVuKSB7XG4gICAgICB0aGlzLmNpbmVtYUtlbkJ1cm5zVHdlZW4uc3RvcCgpO1xuICAgICAgdGhpcy5jaW5lbWFLZW5CdXJuc1R3ZWVuID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5jaW5lbWFQYXJ0aWNsZXMuc3RvcCgpO1xuICAgIHRoaXMuY2luZW1hQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBSZXNwb25zaXZlIFJlc2l6ZSAtLS0tLS0tLS0tXG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucmVhZHkgfHwgdyA8PSAwIHx8IGggPD0gMCkgcmV0dXJuO1xuICAgIHRoaXMubGF5b3V0ID0gdGhpcy5jb21wdXRlTGF5b3V0KHcsIGgpO1xuICAgIHRoaXMuZml0QmFja2dyb3VuZCgpO1xuICAgIHRoaXMuZHJhd01vdW50YWluQW5kVHJheSgpO1xuXG4gICAgLy8gUmVwb3NpdGlvbiBzdGF0aW9uc1xuICAgIGNvbnN0IHsgc2xvdFcsIHNsb3RILCBjYXJkVywgY2FyZEgsIHN0YXRpb25QdHMsIHRyYXlQdHMgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDYwO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnN0YXRpb25zLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zdGF0aW9uc1tpXTtcbiAgICAgIGNvbnN0IHB0ID0gc3RhdGlvblB0c1tpXTtcbiAgICAgIHMueCA9IHB0Lng7XG4gICAgICBzLnkgPSBwdC55O1xuICAgICAgcy5jb250YWluZXIuc2V0UG9zaXRpb24ocHQueCwgcHQueSk7XG4gICAgICBzLmNvbnRhaW5lci5zZXRTaXplKHNsb3RXLCBzbG90SCk7XG4gICAgICBzLmxhYmVsVGV4dC5zZXRQb3NpdGlvbigwLCAtc2xvdEggLyAyIC0gKGNvbXBhY3QgPyAxMSA6IDE0KSk7XG4gICAgICBzLmNoZWNrQmFkZ2Uuc2V0UG9zaXRpb24oc2xvdFcgLyAyIC0gOCwgLXNsb3RIIC8gMiArIDgpO1xuICAgIH1cbiAgICB0aGlzLnJlZHJhd1N0YXRpb25zKCk7XG5cbiAgICAvLyBSZXBvc2l0aW9uIGNhcmRzXG4gICAgY29uc3QgZml0U2NhbGUgPSBNYXRoLm1pbihzbG90VyAvIGNhcmRXLCBzbG90SCAvIGNhcmRIKTtcbiAgICBjb25zdCBwYWQgPSBjb21wYWN0ID8gNSA6IDc7XG4gICAgY29uc3QgaW1nVyA9IGNhcmRXIC0gcGFkICogMjtcbiAgICBjb25zdCBpbWdIID0gTWF0aC5taW4oY2FyZEggKiAoY29tcGFjdCA/IDAuNSA6IDAuNTgpLCBpbWdXICogMC43Mik7XG4gICAgY29uc3QgaW1nWSA9IC1jYXJkSCAvIDIgKyBwYWQgKyBpbWdIIC8gMjtcbiAgICBjb25zdCB0aXRsZVkgPSBpbWdZICsgaW1nSCAvIDIgKyAoY29tcGFjdCA/IDE3IDogMTMpO1xuXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2FyZHMpIHtcbiAgICAgIGNvbnN0IGhvbWUgPSB0cmF5UHRzW2MuaG9tZUluZGV4XTtcbiAgICAgIGMuaG9tZVggPSBob21lLng7XG4gICAgICBjLmhvbWVZID0gaG9tZS55O1xuICAgICAgYy5jb250YWluZXIuc2V0U2l6ZShjYXJkVywgY2FyZEgpO1xuICAgICAgYy5hcnQuc2V0UG9zaXRpb24oMCwgaW1nWSkuc2V0RGlzcGxheVNpemUoaW1nVywgaW1nSCk7XG4gICAgICBjLnRpdGxlVGV4dC5zZXRQb3NpdGlvbigwLCB0aXRsZVkpLnNldFdvcmRXcmFwV2lkdGgoY2FyZFcgLSAxMCk7XG4gICAgICBjLmNhcHRpb25UZXh0XG4gICAgICAgIC5zZXRQb3NpdGlvbigwLCB0aXRsZVkgKyAoY29tcGFjdCA/IDE0IDogMTgpKVxuICAgICAgICAuc2V0V29yZFdyYXBXaWR0aChjYXJkVyAtIDEyKVxuICAgICAgICAuc2V0VmlzaWJsZSghY29tcGFjdCB8fCBjYXJkSCA+PSA5Nik7XG4gICAgICBjLmJhZGdlVGV4dC5zZXRQb3NpdGlvbigtY2FyZFcgLyAyICsgMTIsIC1jYXJkSCAvIDIgKyAxMSk7XG5cbiAgICAgIGlmIChjLnBsYWNlZFN0YXRpb24gIT09IG51bGwpIHtcbiAgICAgICAgY29uc3QgcyA9IHRoaXMuc3RhdGlvbnNbYy5wbGFjZWRTdGF0aW9uXTtcbiAgICAgICAgYy5jb250YWluZXIuc2V0UG9zaXRpb24ocy54LCBzLnkpLnNldFNjYWxlKGZpdFNjYWxlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGMuY29udGFpbmVyLnNldFBvc2l0aW9uKGMuaG9tZVgsIGMuaG9tZVkpLnNldFNjYWxlKDEpO1xuICAgICAgfVxuICAgICAgdGhpcy5kcmF3Q2FyZEZyYW1lKGMsIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPT09IGMuYmVhdC5pZCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuY2luZW1hQWN0aXZlKSB7XG4gICAgICB0aGlzLmxheW91dENpbmVtYSgpO1xuICAgIH1cbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gSGFyZHdhcmUgR2FtZXBhZCBTdXBwb3J0IC0tLS0tLS0tLS1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgYnRuQSA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IGJ0blkgPSBCb29sZWFuKHBhZC5idXR0b25zWzNdPy5wcmVzc2VkKTtcbiAgICBjb25zdCBsYiA9IEJvb2xlYW4ocGFkLmJ1dHRvbnNbNF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IHJiID0gQm9vbGVhbihwYWQuYnV0dG9uc1s1XT8ucHJlc3NlZCk7XG4gICAgY29uc3QgYXhpc1ggPSBwYWQuYXhlc1swXSB8fCAwO1xuXG4gICAgY29uc3QganVzdFByZXNzZWQgPSAoaWR4OiBudW1iZXIsIHZhbDogYm9vbGVhbikgPT4ge1xuICAgICAgY29uc3QgcHJldiA9IHRoaXMucHJldkdhbWVwYWRCdXR0b25zW2lkeF0gfHwgZmFsc2U7XG4gICAgICB0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1tpZHhdID0gdmFsO1xuICAgICAgcmV0dXJuIHZhbCAmJiAhcHJldjtcbiAgICB9O1xuXG4gICAgaWYgKGp1c3RQcmVzc2VkKDAsIGJ0bkEpKSB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5lbnRlckdhbWVwbGF5RnJvbVRpdGxlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnY2luZW1hJykge1xuICAgICAgICB0aGlzLmFkdmFuY2VDaW5lbWFCZWF0KCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgaWYgKCF0aGlzLnNlbGVjdGVkQ2FyZElkKSB7XG4gICAgICAgICAgY29uc3QgZmlyc3QgPSB0aGlzLmNhcmRzLmZpbmQoKGMpID0+IGMucGxhY2VkU3RhdGlvbiA9PT0gbnVsbCk7XG4gICAgICAgICAgaWYgKGZpcnN0KSB0aGlzLnNlbGVjdENhcmQoZmlyc3QpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMucGxhY2VDYXJkQXRTdGF0aW9uKHRoaXMuc2VsZWN0ZWRDYXJkSWQsIHRoaXMuZ2FtZXBhZEZvY3VzU3RhdGlvbik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoanVzdFByZXNzZWQoMywgYnRuWSkgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy50cmlnZ2VyQ2x1ZSgpO1xuICAgIH1cblxuICAgIGlmICgoanVzdFByZXNzZWQoNCwgbGIpIHx8IChheGlzWCA8IC0wLjYgJiYgdGhpcy5wcmV2R2FtZXBhZEF4aXNYID49IC0wLjYpKSAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmdhbWVwYWRGb2N1c1N0YXRpb24gPSAodGhpcy5nYW1lcGFkRm9jdXNTdGF0aW9uICsgNCkgJSA1O1xuICAgICAgdGhpcy5ob3ZlcmVkU3RhdGlvbiA9IHRoaXMuZ2FtZXBhZEZvY3VzU3RhdGlvbjtcbiAgICAgIHRoaXMucmVkcmF3U3RhdGlvbnMoKTtcbiAgICB9XG4gICAgaWYgKChqdXN0UHJlc3NlZCg1LCByYikgfHwgKGF4aXNYID4gMC42ICYmIHRoaXMucHJldkdhbWVwYWRBeGlzWCA8PSAwLjYpKSAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmdhbWVwYWRGb2N1c1N0YXRpb24gPSAodGhpcy5nYW1lcGFkRm9jdXNTdGF0aW9uICsgMSkgJSA1O1xuICAgICAgdGhpcy5ob3ZlcmVkU3RhdGlvbiA9IHRoaXMuZ2FtZXBhZEZvY3VzU3RhdGlvbjtcbiAgICAgIHRoaXMucmVkcmF3U3RhdGlvbnMoKTtcbiAgICB9XG4gICAgdGhpcy5wcmV2R2FtZXBhZEF4aXNYID0gYXhpc1g7XG4gIH1cblxuICBwcml2YXRlIGVtaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmJ1cy5lbWl0KCdzdGF0ZS1jaGFuZ2VkJywgdGhpcy5nZXRTdGF0ZSgpKTtcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB7IFN0YXRpb25NZXRhLCBTdG9yeURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTVEFUSU9OUzogU3RhdGlvbk1ldGFbXSA9IFtcbiAge1xuICAgIGluZGV4OiAwLFxuICAgIGlkOiAnZXhwb3NpdGlvbicsXG4gICAgbGFiZWw6ICdFeHBvc2l0aW9uJyxcbiAgICBzaG9ydExhYmVsOiAnMS4gRXhwb3NpdGlvbicsXG4gICAgZWxldmF0aW9uTGFiZWw6ICdCQVNFIFx1MDBCNyBJTlRSTycsXG4gICAgdGVuc2lvblBjdDogMTUsXG4gICAgbng6IDAuMTEsXG4gICAgbnk6IDAuNzcsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMSxcbiAgICBpZDogJ3Jpc2luZycsXG4gICAgbGFiZWw6ICdSaXNpbmcgQWN0aW9uJyxcbiAgICBzaG9ydExhYmVsOiAnMi4gUmlzaW5nIEFjdGlvbicsXG4gICAgZWxldmF0aW9uTGFiZWw6ICdTTE9QRSBcdTAwQjcgQlVJTEQnLFxuICAgIHRlbnNpb25QY3Q6IDU1LFxuICAgIG54OiAwLjMwNSxcbiAgICBueTogMC40NCxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAyLFxuICAgIGlkOiAnY2xpbWF4JyxcbiAgICBsYWJlbDogJ0NsaW1heCcsXG4gICAgc2hvcnRMYWJlbDogJzMuIENsaW1heCcsXG4gICAgZWxldmF0aW9uTGFiZWw6ICdQRUFLIFx1MDBCNyBUVVJOSU5HIFBPSU5UJyxcbiAgICB0ZW5zaW9uUGN0OiAxMDAsXG4gICAgbng6IDAuNSxcbiAgICBueTogMC4xNyxcbiAgfSxcbiAge1xuICAgIGluZGV4OiAzLFxuICAgIGlkOiAnZmFsbGluZycsXG4gICAgbGFiZWw6ICdGYWxsaW5nIEFjdGlvbicsXG4gICAgc2hvcnRMYWJlbDogJzQuIEZhbGxpbmcgQWN0aW9uJyxcbiAgICBlbGV2YXRpb25MYWJlbDogJ0RFU0NFTlQgXHUwMEI3IEVBU0UnLFxuICAgIHRlbnNpb25QY3Q6IDQ4LFxuICAgIG54OiAwLjY5NSxcbiAgICBueTogMC40NCxcbiAgfSxcbiAge1xuICAgIGluZGV4OiA0LFxuICAgIGlkOiAncmVzb2x1dGlvbicsXG4gICAgbGFiZWw6ICdSZXNvbHV0aW9uJyxcbiAgICBzaG9ydExhYmVsOiAnNS4gUmVzb2x1dGlvbicsXG4gICAgZWxldmF0aW9uTGFiZWw6ICdFTkQgXHUwMEI3IEhBUk1PTlknLFxuICAgIHRlbnNpb25QY3Q6IDIwLFxuICAgIG54OiAwLjg5LFxuICAgIG55OiAwLjc3LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNUT1JJRVM6IFN0b3J5RGF0YVtdID0gW1xuICB7XG4gICAgaWQ6ICdjbG9ja3dvcmtfb3dsJyxcbiAgICBzaG9ydE5hbWU6ICcxLiBDbG9ja3dvcmsgT3dsJyxcbiAgICB0aXRsZTogXCJUaGUgQ2xvY2t3b3JrIE93bCdzIEZpcnN0IEZsaWdodFwiLFxuICAgIHN1YnRpdGxlOiAnQW4gYXR0aWMgdGlua2VyXHUyMDE5cyBicmFzcyBvd2wgYnJhdmVzIHRoZSBtaWRuaWdodCBnYWxlJyxcbiAgICBhY2NlbnRDb2xvcjogMHhkOThjMmIsXG4gICAgYmVhdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvd2xfMScsXG4gICAgICAgIHN0YXRpb25JbmRleDogMCxcbiAgICAgICAgdGl0bGU6ICdUaGUgV2luZGluZyBXb3Jrc2hvcCcsXG4gICAgICAgIHNob3J0Q2FwdGlvbjogJ1BpcCB3YWtlcyBvbiB0aGUgZGVzaywgZ2F6aW5nIGF0IHRoZSBtb29uLicsXG4gICAgICAgIGZpbG1DYXB0aW9uOiAnSW4gYSBxdWlldCBsYW50ZXJuLWxpdCBhdHRpYywgdGlueSBicmFzcyBvd2wgUGlwIHdpbmRzIGF3YWtlIGFuZCBkcmVhbXMgb2YgdGhlIGNyZXNjZW50IG1vb24uJyxcbiAgICAgICAgaW1hZ2VLZXk6ICdjYXJkX293bF8xJyxcbiAgICAgICAgaW1hZ2VQYXRoOiAnYXNzZXRzL2NhcmRzL293bF8xLmpwZycsXG4gICAgICAgIGNsdWU6ICdFdmVyeSBzdG9yeSBvcGVucyBjYWxtbHkhIExvb2sgZm9yIHRoZSBxdWlldCB3b3Jrc2hvcCB3aGVyZSB3ZSBmaXJzdCBtZWV0IFBpcCBhbmQgaGlzIGRyZWFtLicsXG4gICAgICAgIHdyb25nSGludDogJ1RoYXQgc2NlbmUgaW50cm9kdWNlcyBQaXAgYW5kIGhpcyBjb3p5IGF0dGljIHNldHRpbmcgXHUyMDE0IGl0IGJlbG9uZ3MgYXQgdGhlIGxvdyBFeHBvc2l0aW9uIGJhc2UhJyxcbiAgICAgICAgY2VsRWZmZWN0OiAnc3BhcmtsZXMnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvd2xfMicsXG4gICAgICAgIHN0YXRpb25JbmRleDogMSxcbiAgICAgICAgdGl0bGU6ICdUaGUgUm9vZnRvcCBMZWFwJyxcbiAgICAgICAgc2hvcnRDYXB0aW9uOiAnUGlwIGZsdXR0ZXJzIG91dCBhcyBzdG9ybSBjbG91ZHMgZ2F0aGVyLicsXG4gICAgICAgIGZpbG1DYXB0aW9uOiAnV2l0aCB3aGlycmluZyBnZWFycywgUGlwIGxlYXBzIGZyb20gdGhlIGF0dGljIHNpbGwgaW50byB0aGUgYnJlZXp5IG5pZ2h0IGFzIGRhcmsgd2luZCBjbG91ZHMgcm9sbCBpbi4nLFxuICAgICAgICBpbWFnZUtleTogJ2NhcmRfb3dsXzInLFxuICAgICAgICBpbWFnZVBhdGg6ICdhc3NldHMvY2FyZHMvb3dsXzIuanBnJyxcbiAgICAgICAgY2x1ZTogJ1RlbnNpb24gc3RhcnRzIGNsaW1iaW5nIHdoZW4gUGlwIGxlYXZlcyB0aGUgd2luZG93c2lsbCBhbmQgZmFjZXMgdGhlIGdhdGhlcmluZyBuaWdodCB3aW5kLicsXG4gICAgICAgIHdyb25nSGludDogJ1BpcCBpcyBqdXN0IHNldHRpbmcgb3V0IGludG8gdGhlIGdhdGhlcmluZyBjbG91ZHMgXHUyMDE0IHRoYXQgYnVpbGRzIHRoZSBSaXNpbmcgQWN0aW9uIScsXG4gICAgICAgIGNlbEVmZmVjdDogJ3dpbmQnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvd2xfMycsXG4gICAgICAgIHN0YXRpb25JbmRleDogMixcbiAgICAgICAgdGl0bGU6ICdUaGUgQ2xvY2t0b3dlciBHYWxlJyxcbiAgICAgICAgc2hvcnRDYXB0aW9uOiAnQSBmaWVyY2UgdGVtcGVzdCBwdXNoZXMgUGlwIHBhc3QgdGhlIGJlbGxzIScsXG4gICAgICAgIGZpbG1DYXB0aW9uOiAnQSByb2FyaW5nIGdhbGUgaHVybHMgUGlwIHRvd2FyZCB0aGUgZ2lhbnQgYnJvbnplIGNsb2NrdG93ZXIgYmVsbHMgXHUyMDE0IGhlIHNwcmVhZHMgaGlzIGJyYXNzIHdpbmdzIGFuZCByaWRlcyB0aGUgdXBkcmFmdCEnLFxuICAgICAgICBpbWFnZUtleTogJ2NhcmRfb3dsXzMnLFxuICAgICAgICBpbWFnZVBhdGg6ICdhc3NldHMvY2FyZHMvb3dsXzMuanBnJyxcbiAgICAgICAgY2x1ZTogJ1RoZSBoaWdoZXN0IHBlYWsgaXMgdGhlIGJpZ2dlc3QgZGFuZ2VyISBGaW5kIHRoZSBzd2lybGluZyBnYWxlIGJlc2lkZSB0aGUgZ2lhbnQgY2xvY2t0b3dlciBiZWxscy4nLFxuICAgICAgICB3cm9uZ0hpbnQ6ICdUaGUgcm9hcmluZyB0ZW1wZXN0IGF0IHRoZSBjbG9ja3Rvd2VyIGlzIHRoZSBzdG9yeVx1MjAxOXMgcGVhayBDbGltYXghJyxcbiAgICAgICAgY2VsRWZmZWN0OiAnd2luZCcsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ293bF80JyxcbiAgICAgICAgc3RhdGlvbkluZGV4OiAzLFxuICAgICAgICB0aXRsZTogJ0dsaWRpbmcgUGFzdCBMYW50ZXJucycsXG4gICAgICAgIHNob3J0Q2FwdGlvbjogJ1BpcCBzcGlyYWxzIGNhbG1seSBkb3duIHRocm91Z2ggZ2xvd2luZyBsYW1wcy4nLFxuICAgICAgICBmaWxtQ2FwdGlvbjogJ1Bhc3QgdGhlIHN0b3JtLCBQaXAgZ2xpZGVzIGdlbnRseSBkb3duIHBhc3Qgd2FybSBhbWJlciBsYW50ZXJucyBhbmQgZHJpZnRpbmcgbGVhdmVzLicsXG4gICAgICAgIGltYWdlS2V5OiAnY2FyZF9vd2xfNCcsXG4gICAgICAgIGltYWdlUGF0aDogJ2Fzc2V0cy9jYXJkcy9vd2xfNC5qcGcnLFxuICAgICAgICBjbHVlOiAnQWZ0ZXIgc3Vydml2aW5nIHRoZSBnYWxlLCB0aGUgZGFuZ2VyIGVhc2VzIGFzIFBpcCBnbGlkZXMgZ2VudGx5IGRvd24gcGFzdCB3YXJtIHZpbGxhZ2UgbGFudGVybnMuJyxcbiAgICAgICAgd3JvbmdIaW50OiAnR2xpZGluZyBzb2Z0bHkgcGFzdCB0aGUgd2FybSBsYW50ZXJucyBlYXNlcyB0aGUgdGVuc2lvbiBcdTIwMTQgcGxhY2UgaXQgb24gRmFsbGluZyBBY3Rpb24hJyxcbiAgICAgICAgY2VsRWZmZWN0OiAnc3BhcmtsZXMnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdvd2xfNScsXG4gICAgICAgIHN0YXRpb25JbmRleDogNCxcbiAgICAgICAgdGl0bGU6ICdNb29uIFdlYXRoZXJ2YW5lJyxcbiAgICAgICAgc2hvcnRDYXB0aW9uOiAnUGlwIHBlcmNoZXMgcHJvdWRseSBhbmQgY2hpbWVzIHRvIHRoZSBzdGFycy4nLFxuICAgICAgICBmaWxtQ2FwdGlvbjogJ1BpcCBsYW5kcyBhdG9wIHRoZSBnb2xkZW4gbW9vbiB3ZWF0aGVydmFuZSwgY2hpbWluZyBhIHByb3VkIGJyYXNzIHNvbmcgdG8gdGhlIHN0YXJyeSBkYXduLicsXG4gICAgICAgIGltYWdlS2V5OiAnY2FyZF9vd2xfNScsXG4gICAgICAgIGltYWdlUGF0aDogJ2Fzc2V0cy9jYXJkcy9vd2xfNS5qcGcnLFxuICAgICAgICBjbHVlOiAnVGhlIFJlc29sdXRpb24gYnJpbmdzIHBlYWNlZnVsIHRyaXVtcGggXHUyMDE0IGxvb2sgZm9yIFBpcCBwZXJjaGVkIGhhcHBpbHkgYXRvcCB0aGUgZ29sZGVuIHdlYXRoZXJ2YW5lLicsXG4gICAgICAgIHdyb25nSGludDogJ1BpcCBwZXJjaGluZyBwcm91ZGx5IG9uIHRoZSB3ZWF0aGVydmFuZSB3cmFwcyB1cCB0aGUgdGFsZSBcdTIwMTQgdGhhdFx1MjAxOXMgdGhlIFJlc29sdXRpb24hJyxcbiAgICAgICAgY2VsRWZmZWN0OiAnc3RhcmxpZ2h0JyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBkaXJlY3RvcnNDdXQ6IHtcbiAgICAgIGlkOiAnb3dsX2RjJyxcbiAgICAgIHN0YXRpb25JbmRleDogNCxcbiAgICAgIHJlcGxhY2VzU3RhdGlvbkluZGV4OiA0LFxuICAgICAgdGl0bGU6ICdUaGUgU3RhcmxpZ2h0IEZsb2NrJyxcbiAgICAgIHNob3J0Q2FwdGlvbjogJ09yaWdhbWkgc3dhbGxvd3Mgam9pbiBQaXAgaW4gYSBza3kgZGFuY2UhJyxcbiAgICAgIGZpbG1DYXB0aW9uOiBcIkRJUkVDVE9SJ1MgQ1VUOiBQaXAncyBtaWRuaWdodCBjaGltZSBhd2FrZW5zIHRocmVlIGdsb3dpbmcgcGFwZXIgc3dhbGxvd3Mgd2hvIHNwaXJhbCB3aXRoIGhpbSBpbiBhIHN0YXJsaWdodCBkYW5jZSFcIixcbiAgICAgIGltYWdlS2V5OiAnY2FyZF9vd2xfZGMnLFxuICAgICAgaW1hZ2VQYXRoOiAnYXNzZXRzL2NhcmRzL293bF9kYy5qcGcnLFxuICAgICAgY2x1ZTogJ0JvbnVzIGVuZGluZyEnLFxuICAgICAgd3JvbmdIaW50OiAnQm9udXMgZW5kaW5nIScsXG4gICAgICBjZWxFZmZlY3Q6ICdzdGFybGlnaHQnLFxuICAgICAgaXNEaXJlY3RvcnNDdXQ6IHRydWUsXG4gICAgICB1bmxvY2tCbHVyYjogJ1N3YXBzIHRoZSBSZXNvbHV0aW9uOiBQaXBcdTIwMTlzIGNoaW1lIHdha2VzIGdsb3dpbmcgcGFwZXIgc3dhbGxvd3MgZm9yIGEgbWFnaWNhbCBtaWRuaWdodCBza3kgZGFuY2UhJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdHJheV9zdGFyJyxcbiAgICBzaG9ydE5hbWU6ICcyLiBTdHJheSBTdGFyJyxcbiAgICB0aXRsZTogXCJUaGUgTGlnaHRob3VzZSBLZWVwZXIncyBTdHJheSBTdGFyXCIsXG4gICAgc3VidGl0bGU6ICdBIGZhbGxlbiBzcGFyayBoZWxwcyBzYXZlIGEgc2hpcCBpbiB0aGUgdGVtcGVzdCcsXG4gICAgYWNjZW50Q29sb3I6IDB4M2I2ZThjLFxuICAgIGJlYXRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3Rhcl8xJyxcbiAgICAgICAgc3RhdGlvbkluZGV4OiAwLFxuICAgICAgICB0aXRsZTogJ1RoZSBRdWlldCBMYW50ZXJuJyxcbiAgICAgICAgc2hvcnRDYXB0aW9uOiAnQmFybmFieSBwb2xpc2hlcyBoaXMgbGFtcCBieSB0aGUgZm9nZ3kgY292ZS4nLFxuICAgICAgICBmaWxtQ2FwdGlvbjogJ0F0IHR3aWxpZ2h0LCBvbGQga2VlcGVyIEJhcm5hYnkgcG9saXNoZXMgaGlzIGJyYXNzIGxpZ2h0aG91c2UgbGVucyBvdmVybG9va2luZyB0aGUgcXVpZXQgY29hc3RhbCBjb3ZlLicsXG4gICAgICAgIGltYWdlS2V5OiAnY2FyZF9zdGFyXzEnLFxuICAgICAgICBpbWFnZVBhdGg6ICdhc3NldHMvY2FyZHMvc3Rhcl8xLmpwZycsXG4gICAgICAgIGNsdWU6ICdTdGFydCBhdCB0aGUgYmVnaW5uaW5nOiBsb29rIGZvciBCYXJuYWJ5IGNhbG1seSB0ZW5kaW5nIGhpcyBsaWdodGhvdXNlIGJlZm9yZSB0aGUgYWR2ZW50dXJlIGJlZ2lucy4nLFxuICAgICAgICB3cm9uZ0hpbnQ6ICdQb2xpc2hpbmcgdGhlIGxhbnRlcm4gaW50cm9kdWNlcyBCYXJuYWJ5IGFuZCBoaXMgbGlnaHRob3VzZSBcdTIwMTQgdGhhdFx1MjAxOXMgdGhlIEV4cG9zaXRpb24hJyxcbiAgICAgICAgY2VsRWZmZWN0OiAnc3BhcmtsZXMnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdGFyXzInLFxuICAgICAgICBzdGF0aW9uSW5kZXg6IDEsXG4gICAgICAgIHRpdGxlOiAnQSBGYWxsZW4gU3BhcmsnLFxuICAgICAgICBzaG9ydENhcHRpb246ICdBIHRpbnkgc3RhciBzcGxhc2hlcyBpbnRvIGEgZm9nZ3kgdGlkZXBvb2wuJyxcbiAgICAgICAgZmlsbUNhcHRpb246ICdBIHRpbnkgZ29sZGVuIHN0YXIgdHVtYmxlcyBpbnRvIGEgcm9ja3kgdGlkZXBvb2wsIHNoaXZlcmluZyBhcyB0aGljayBmb2cgY3JlZXBzIGFjcm9zcyB0aGUgcmVlZi4nLFxuICAgICAgICBpbWFnZUtleTogJ2NhcmRfc3Rhcl8yJyxcbiAgICAgICAgaW1hZ2VQYXRoOiAnYXNzZXRzL2NhcmRzL3N0YXJfMi5qcGcnLFxuICAgICAgICBjbHVlOiAnV2hhdCBzcGFya3MgdGhlIHByb2JsZW0/IEZpbmQgdGhlIHNoaXZlcmluZyBnb2xkZW4gc3RhciBzcGxhc2hpbmcgZG93biBhcyBmb2cgaGlkZXMgdGhlIHJvY2tzLicsXG4gICAgICAgIHdyb25nSGludDogJ0Rpc2NvdmVyaW5nIHRoZSBzaGl2ZXJpbmcgc3RhciBpbiB0aGUgY3JlZXBpbmcgZm9nIGtpY2tzIG9mZiB0aGUgUmlzaW5nIEFjdGlvbiEnLFxuICAgICAgICBjZWxFZmZlY3Q6ICdzdGFybGlnaHQnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzdGFyXzMnLFxuICAgICAgICBzdGF0aW9uSW5kZXg6IDIsXG4gICAgICAgIHRpdGxlOiAnQmVhY29uIGluIHRoZSBUZW1wZXN0JyxcbiAgICAgICAgc2hvcnRDYXB0aW9uOiAnQmFybmFieSBsaWZ0cyB0aGUgc3RhciB0byB3YXJuIGEgZG9vbWVkIHNoaXAhJyxcbiAgICAgICAgZmlsbUNhcHRpb246ICdBcyBhIHNjaG9vbmVyIGRyaWZ0cyB0b3dhcmQgamFnZ2VkIGNsaWZmcywgQmFybmFieSBsaWZ0cyB0aGUgc3RhciBpbnRvIHRoZSBwcmlzbSBcdTIwMTQgYmxhc3RpbmcgYSBkYXp6bGluZyBiZWFtIHRocm91Z2ggdGhlIHN0b3JtIScsXG4gICAgICAgIGltYWdlS2V5OiAnY2FyZF9zdGFyXzMnLFxuICAgICAgICBpbWFnZVBhdGg6ICdhc3NldHMvY2FyZHMvc3Rhcl8zLmpwZycsXG4gICAgICAgIGNsdWU6ICdQZWFrIHRlbnNpb24hIExvb2sgZm9yIHRoZSBzdG9ybS10b3NzZWQgc2Nob29uZXIgYW5kIEJhcm5hYnkgbGlmdGluZyB0aGUgc3RhciBpbnRvIHRoZSBsaWdodGhvdXNlIGJlYW0uJyxcbiAgICAgICAgd3JvbmdIaW50OiAnU2F2aW5nIHRoZSBzaGlwIGluIHRoZSByYWdpbmcgc3Rvcm0gaXMgdGhlIG1vc3QgaW50ZW5zZSBtb21lbnQgXHUyMDE0IGl0IGJlbG9uZ3MgYXQgdGhlIENsaW1heCBwZWFrIScsXG4gICAgICAgIGNlbEVmZmVjdDogJ3dhdmVzJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3Rhcl80JyxcbiAgICAgICAgc3RhdGlvbkluZGV4OiAzLFxuICAgICAgICB0aXRsZTogJ1NhZmUgSGFyYm9yIFBhc3NhZ2UnLFxuICAgICAgICBzaG9ydENhcHRpb246ICdUaGUgc2Nob29uZXIgc3RlZXJzIGNhbG1seSBpbnRvIHRoZSBjb3ZlLicsXG4gICAgICAgIGZpbG1DYXB0aW9uOiAnRm9sbG93aW5nIHRoZSB3YXJtIGdvbGRlbiBiZWFtLCB0aGUgd29vZGVuIHNjaG9vbmVyIGdsaWRlcyBzbW9vdGhseSBpbnRvIHRoZSBjYWxtIHNoZWx0ZXJlZCBoYXJib3IuJyxcbiAgICAgICAgaW1hZ2VLZXk6ICdjYXJkX3N0YXJfNCcsXG4gICAgICAgIGltYWdlUGF0aDogJ2Fzc2V0cy9jYXJkcy9zdGFyXzQuanBnJyxcbiAgICAgICAgY2x1ZTogJ1JpZ2h0IGFmdGVyIHRoZSByZXNjdWUsIHdhdGNoIHRoZSB3YXZlcyBzZXR0bGUgYXMgdGhlIHNjaG9vbmVyIHNhaWxzIHNhZmVseSBpbnRvIGhhcmJvci4nLFxuICAgICAgICB3cm9uZ0hpbnQ6ICdUaGUgc2hpcCBnbGlkaW5nIHNhZmVseSBpbnRvIHRoZSBjYWxtIGNvdmUgaXMgdGhlIEZhbGxpbmcgQWN0aW9uIGFmdGVyIHRoZSBzdG9ybSEnLFxuICAgICAgICBjZWxFZmZlY3Q6ICd3YXZlcycsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3N0YXJfNScsXG4gICAgICAgIHN0YXRpb25JbmRleDogNCxcbiAgICAgICAgdGl0bGU6ICdSZXR1cm4gdG8gdGhlIFNreScsXG4gICAgICAgIHNob3J0Q2FwdGlvbjogJ0Jhcm5hYnkgd2F2ZXMgYXMgdGhlIHN0YXIgbGVhcHMgaG9tZS4nLFxuICAgICAgICBmaWxtQ2FwdGlvbjogJ1VuZGVyIGNsZWFyaW5nIHNraWVzLCBCYXJuYWJ5IHdhdmVzIGZvbmRseSBhcyB0aGUgbGl0dGxlIHN0YXIgbGVhcHMgam95ZnVsbHkgYmFjayBhbW9uZyB0aGUgY29uc3RlbGxhdGlvbnMuJyxcbiAgICAgICAgaW1hZ2VLZXk6ICdjYXJkX3N0YXJfNScsXG4gICAgICAgIGltYWdlUGF0aDogJ2Fzc2V0cy9jYXJkcy9zdGFyXzUuanBnJyxcbiAgICAgICAgY2x1ZTogJ0hvdyBkb2VzIHRoZSB0YWxlIGNvbmNsdWRlPyBGaW5kIHRoZSBoZWFydGZlbHQgZmFyZXdlbGwgYXMgdGhlIHN0YXIgcmV0dXJucyB0byB0aGUgbmlnaHQgc2t5LicsXG4gICAgICAgIHdyb25nSGludDogJ1dhdmluZyBnb29kYnllIGFzIHRoZSBzdGFyIHJldHVybnMgaG9tZSBicmluZ3MgcGVhY2VmdWwgY2xvc3VyZSBcdTIwMTQgcGxhY2UgaXQgYXQgUmVzb2x1dGlvbiEnLFxuICAgICAgICBjZWxFZmZlY3Q6ICdzdGFybGlnaHQnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGRpcmVjdG9yc0N1dDoge1xuICAgICAgaWQ6ICdzdGFyX2RjJyxcbiAgICAgIHN0YXRpb25JbmRleDogMixcbiAgICAgIHJlcGxhY2VzU3RhdGlvbkluZGV4OiAyLFxuICAgICAgdGl0bGU6ICdUaGUgU2luZ2luZyBTdGFyLVdoYWxlJyxcbiAgICAgIHNob3J0Q2FwdGlvbjogJ0EgZ2xvd2luZyB3aGFsZSBwYXJ0cyB0aGUgc3Rvcm0gd2F2ZXMhJyxcbiAgICAgIGZpbG1DYXB0aW9uOiBcIkRJUkVDVE9SJ1MgQ1VUOiBCYXJuYWJ5J3Mgc3RhcmxpZ2h0IGJlYW0gYXdha2VucyBhIGdlbnRsZSBiaW9sdW1pbmVzY2VudCB3aGFsZSB3aG8gcGFydHMgdGhlIHRlbXBlc3QgYW5kIGVzY29ydHMgdGhlIHNoaXAgcGFzdCB0aGUgcmVlZiFcIixcbiAgICAgIGltYWdlS2V5OiAnY2FyZF9zdGFyX2RjJyxcbiAgICAgIGltYWdlUGF0aDogJ2Fzc2V0cy9jYXJkcy9zdGFyX2RjLmpwZycsXG4gICAgICBjbHVlOiAnQm9udXMgY2xpbWF4IScsXG4gICAgICB3cm9uZ0hpbnQ6ICdCb251cyBjbGltYXghJyxcbiAgICAgIGNlbEVmZmVjdDogJ3dhdmVzJyxcbiAgICAgIGlzRGlyZWN0b3JzQ3V0OiB0cnVlLFxuICAgICAgdW5sb2NrQmx1cmI6ICdTd2FwcyB0aGUgQ2xpbWF4OiBBIGdsb3dpbmcgc2VhIHdoYWxlIHJpc2VzIGluIHRoZSBzdGFybGlnaHQgdG8gZ3VpZGUgdGhlIHNjaG9vbmVyIHNhZmVseSBhcm91bmQgdGhlIHJlZWYhJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdydW5hd2F5X3NvdWZmbGUnLFxuICAgIHNob3J0TmFtZTogJzMuIFJ1bmF3YXkgU291ZmZsXHUwMEU5JyxcbiAgICB0aXRsZTogXCJUaGUgQmFrZXIncyBSdW5hd2F5IFNvdWZmbFx1MDBFOVwiLFxuICAgIHN1YnRpdGxlOiAnQSBtYWdpY2FsIHZpbGxhZ2UgcGFzdHJ5IGJvdW5jZXMgb3V0IHRoZSBiYWtlcnkgZG9vcicsXG4gICAgYWNjZW50Q29sb3I6IDB4Yjg0YTMyLFxuICAgIGJlYXRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnY2hlZl8xJyxcbiAgICAgICAgc3RhdGlvbkluZGV4OiAwLFxuICAgICAgICB0aXRsZTogJ1RoZSBTZWNyZXQgQmF0dGVyJyxcbiAgICAgICAgc2hvcnRDYXB0aW9uOiAnQ29sZXR0ZSB3aGlza3MgZ29sZGVuIGJhdHRlciBpbiBoZXIgYmFrZXJ5LicsXG4gICAgICAgIGZpbG1DYXB0aW9uOiAnSW4gYSBzdW5saXQgY29iYmxlc3RvbmUgYmFrZXJ5LCB5b3VuZyBjaGVmIENvbGV0dGUgaGFwcGlseSB3aGlza3MgaGVyIGV4dHJhLWZsdWZmeSBnb2xkZW4gc291ZmZsXHUwMEU5IGJhdHRlci4nLFxuICAgICAgICBpbWFnZUtleTogJ2NhcmRfY2hlZl8xJyxcbiAgICAgICAgaW1hZ2VQYXRoOiAnYXNzZXRzL2NhcmRzL2NoZWZfMS5qcGcnLFxuICAgICAgICBjbHVlOiAnQmVnaW4gaW4gdGhlIGNvenkgYmFrZXJ5IHdoZXJlIENvbGV0dGUgaXMgcGVhY2VmdWxseSB3aGlza2luZyBoZXIgc2VjcmV0IGJhdHRlci4nLFxuICAgICAgICB3cm9uZ0hpbnQ6ICdXaGlza2luZyBiYXR0ZXIgaW4gdGhlIGNhbG0gYmFrZXJ5IHNldHMgdXAgdGhlIGNoYXJhY3RlciBhbmQgc2V0dGluZyBcdTIwMTQgdGhhdFx1MjAxOXMgRXhwb3NpdGlvbiEnLFxuICAgICAgICBjZWxFZmZlY3Q6ICdmbG91cicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NoZWZfMicsXG4gICAgICAgIHN0YXRpb25JbmRleDogMSxcbiAgICAgICAgdGl0bGU6ICdUaGUgT3ZlbiBQb3AnLFxuICAgICAgICBzaG9ydENhcHRpb246ICdUaGUgZ2lhbnQgc291ZmZsXHUwMEU5IHBvcHMgdGhlIGxhdGNoIGFuZCBob3BzIG91dCEnLFxuICAgICAgICBmaWxtQ2FwdGlvbjogJ1BPT0YhIFRoZSBzb3VmZmxcdTAwRTkgcHVmZnMgc28gdGFsbCBpdCBwb3BzIG9wZW4gdGhlIGJyaWNrIG92ZW4gZG9vciBhbmQgYm91bmNlcyBzdHJhaWdodCB0b3dhcmQgdGhlIHN0cmVldCEnLFxuICAgICAgICBpbWFnZUtleTogJ2NhcmRfY2hlZl8yJyxcbiAgICAgICAgaW1hZ2VQYXRoOiAnYXNzZXRzL2NhcmRzL2NoZWZfMi5qcGcnLFxuICAgICAgICBjbHVlOiAnVHJvdWJsZSBzdGFydHMgcmlzaW5nIChsaXRlcmFsbHkhKSB3aGVuIHRoZSBnaWFudCBzb3VmZmxcdTAwRTkgcG9wcyB0aGUgb3ZlbiBkb29yIGFuZCBlc2NhcGVzLicsXG4gICAgICAgIHdyb25nSGludDogJ1RoZSBzb3VmZmxcdTAwRTkgcG9wcGluZyBvdXQgb2YgdGhlIG92ZW4gc3RhcnRzIHRoZSBjaGFzZSBcdTIwMTQgcGxhY2UgaXQgb24gUmlzaW5nIEFjdGlvbiEnLFxuICAgICAgICBjZWxFZmZlY3Q6ICdmbG91cicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NoZWZfMycsXG4gICAgICAgIHN0YXRpb25JbmRleDogMixcbiAgICAgICAgdGl0bGU6ICdNYXJrZXQgU3F1YXJlIExlYXAnLFxuICAgICAgICBzaG9ydENhcHRpb246ICdDb2xldHRlIGRpdmVzIG9mZiBhbiBhd25pbmcgdG8gc2F2ZSBpdCEnLFxuICAgICAgICBmaWxtQ2FwdGlvbjogJ0FzIHRoZSBydW5hd2F5IHNvdWZmbFx1MDBFOSB2YXVsdHMgb3ZlciBmcnVpdCBjYXJ0cyBhbmQgdGhlIGZvdW50YWluLCBDb2xldHRlIGxlYXBzIGJvbGRseSBvZmYgYW4gYXduaW5nIHdpdGggaGVyIHNpbHZlciBwbGF0dGVyIScsXG4gICAgICAgIGltYWdlS2V5OiAnY2FyZF9jaGVmXzMnLFxuICAgICAgICBpbWFnZVBhdGg6ICdhc3NldHMvY2FyZHMvY2hlZl8zLmpwZycsXG4gICAgICAgIGNsdWU6ICdGaW5kIHRoZSB3aWxkZXN0LCBoaWdoZXN0LWVuZXJneSBsZWFwIGluIHRoZSBidXN5IG1hcmtldCBzcXVhcmUgXHUyMDE0IHRoYXRcdTIwMTlzIHRoZSBDbGltYXghJyxcbiAgICAgICAgd3JvbmdIaW50OiAnTGVhcGluZyBvZmYgdGhlIGF3bmluZyBtaWQtY2hhc2UgaXMgdGhlIGJpZ2dlc3QgYWN0aW9uIHBlYWsgXHUyMDE0IHRoYXQgYmVsb25ncyBhdCB0aGUgQ2xpbWF4IScsXG4gICAgICAgIGNlbEVmZmVjdDogJ3dpbmQnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjaGVmXzQnLFxuICAgICAgICBzdGF0aW9uSW5kZXg6IDMsXG4gICAgICAgIHRpdGxlOiAnVGhlIFN1Z2FyLUNsb3VkIENhdGNoJyxcbiAgICAgICAgc2hvcnRDYXB0aW9uOiAnQ29sZXR0ZSBjYXRjaGVzIHRoZSB3b2JibHkgc291ZmZsXHUwMEU5IGludGFjdC4nLFxuICAgICAgICBmaWxtQ2FwdGlvbjogJ0luIGEgc29mdCBmbHVycnkgb2YgcG93ZGVyZWQgc3VnYXIsIENvbGV0dGUgY2F0Y2hlcyB0aGUgd29iYmx5IGdvbGRlbiBzb3VmZmxcdTAwRTkgc2FmZWx5IG9uIGhlciBwbGF0dGVyIScsXG4gICAgICAgIGltYWdlS2V5OiAnY2FyZF9jaGVmXzQnLFxuICAgICAgICBpbWFnZVBhdGg6ICdhc3NldHMvY2FyZHMvY2hlZl80LmpwZycsXG4gICAgICAgIGNsdWU6ICdSaWdodCBhZnRlciB0aGUgYmlnIGxlYXAsIGxvb2sgZm9yIHRoZSBzaWdoIG9mIHJlbGllZiB3aGVuIENvbGV0dGUgc2FmZWx5IGNhdGNoZXMgdGhlIHNvdWZmbFx1MDBFOS4nLFxuICAgICAgICB3cm9uZ0hpbnQ6ICdDYXRjaGluZyB0aGUgc291ZmZsXHUwMEU5IGluIGEgY2xvdWQgb2Ygc3VnYXIgY2FsbXMgdGhlIGNoYXNlIFx1MjAxNCB0aGF0XHUyMDE5cyBGYWxsaW5nIEFjdGlvbiEnLFxuICAgICAgICBjZWxFZmZlY3Q6ICdmbG91cicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NoZWZfNScsXG4gICAgICAgIHN0YXRpb25JbmRleDogNCxcbiAgICAgICAgdGl0bGU6ICdWaWxsYWdlIENhZlx1MDBFOSBGZWFzdCcsXG4gICAgICAgIHNob3J0Q2FwdGlvbjogJ05laWdoYm9ycyBzaGFyZSB3YXJtIHNsaWNlcyBpbiB0aGUgc3VuLicsXG4gICAgICAgIGZpbG1DYXB0aW9uOiAnVGhlIHdob2xlIHZpbGxhZ2UgZ2F0aGVycyBhcm91bmQgdGhlIGNhZlx1MDBFOSB0YWJsZXMsIHNoYXJpbmcgd2FybSBzbGljZXMgb2YgdGhlIGZsdWZmaWVzdCBzb3VmZmxcdTAwRTkgZXZlciBiYWtlZCEnLFxuICAgICAgICBpbWFnZUtleTogJ2NhcmRfY2hlZl81JyxcbiAgICAgICAgaW1hZ2VQYXRoOiAnYXNzZXRzL2NhcmRzL2NoZWZfNS5qcGcnLFxuICAgICAgICBjbHVlOiAnRXZlcnkgdGFzdHkgdGFsZSBlbmRzIHdpdGggYSBjZWxlYnJhdGlvbiBcdTIwMTQgZmluZCB0aGUgdmlsbGFnZXJzIGVuam95aW5nIHRoZSBmZWFzdCB0b2dldGhlciEnLFxuICAgICAgICB3cm9uZ0hpbnQ6ICdTaGFyaW5nIHNsaWNlcyBhdCB0aGUgY2FmXHUwMEU5IHRhYmxlcyB3cmFwcyB1cCB0aGUgc3Rvcnkgd2FybWx5IFx1MjAxNCB0aGF0XHUyMDE5cyB0aGUgUmVzb2x1dGlvbiEnLFxuICAgICAgICBjZWxFZmZlY3Q6ICdzcGFya2xlcycsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZGlyZWN0b3JzQ3V0OiB7XG4gICAgICBpZDogJ2NoZWZfZGMnLFxuICAgICAgc3RhdGlvbkluZGV4OiA0LFxuICAgICAgcmVwbGFjZXNTdGF0aW9uSW5kZXg6IDQsXG4gICAgICB0aXRsZTogJ1RoZSBGbG9hdGluZyBUZWEgUGFydHknLFxuICAgICAgc2hvcnRDYXB0aW9uOiAnVGhlIGFpcnkgc291ZmZsXHUwMEU5IGxpZnRzIGEgcm9vZnRvcCBwaWNuaWMhJyxcbiAgICAgIGZpbG1DYXB0aW9uOiBcIkRJUkVDVE9SJ1MgQ1VUOiBUaGUgc291ZmZsXHUwMEU5IGlzIHNvIGRlbGlnaHRmdWxseSBhaXJ5IGl0IGZsb2F0cyBhYm92ZSB0aGUgcm9vZnRvcHMsIGNhcnJ5aW5nIENvbGV0dGUgYW5kIGZyaWVuZHMgZm9yIGEgbGFudGVybi1saXQgc2t5IHBpY25pYyFcIixcbiAgICAgIGltYWdlS2V5OiAnY2FyZF9jaGVmX2RjJyxcbiAgICAgIGltYWdlUGF0aDogJ2Fzc2V0cy9jYXJkcy9jaGVmX2RjLmpwZycsXG4gICAgICBjbHVlOiAnQm9udXMgZW5kaW5nIScsXG4gICAgICB3cm9uZ0hpbnQ6ICdCb251cyBlbmRpbmchJyxcbiAgICAgIGNlbEVmZmVjdDogJ3NwYXJrbGVzJyxcbiAgICAgIGlzRGlyZWN0b3JzQ3V0OiB0cnVlLFxuICAgICAgdW5sb2NrQmx1cmI6ICdTd2FwcyB0aGUgUmVzb2x1dGlvbjogVGhlIHVsdHJhLWFpcnkgc291ZmZsXHUwMEU5IGZsb2F0cyBhYm92ZSB0aGUgdmlsbGFnZSByb29mdG9wcyBmb3IgYSB3aGltc2ljYWwgc2t5IHRlYSBwYXJ0eSEnLFxuICAgIH0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IFNUQVRJT05TLCBTVE9SSUVTIH0gZnJvbSAnLi4vZGF0YS9zdG9yaWVzJztcbmltcG9ydCB7IFN0dWRpb0F1ZGlvIH0gZnJvbSAnLi4vYXVkaW8vU3R1ZGlvQXVkaW8nO1xuaW1wb3J0IHsgU3Rvcnlib2FyZFNjZW5lIH0gZnJvbSAnLi4vc2NlbmVzL1N0b3J5Ym9hcmRTY2VuZSc7XG5pbXBvcnQgeyBHYW1lSGFuZGxlU3RhdGUsIFN0YXRpb25NZXRhLCBTdG9yeUJlYXQsIFN0b3J5RGF0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHNjZW5lOiBTdG9yeWJvYXJkU2NlbmU7XG4gIHByaXZhdGUgYXVkaW86IFN0dWRpb0F1ZGlvO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgY292ZXJDb250cm9sc05vdGU6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkVG9wOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdG9yeVRhYnNFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RvcnlUaXRsZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdG9yeVN1YkVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0ZW5zaW9uRmlsbFBhdGg6IFNWR1BhdGhFbGVtZW50IHwgbnVsbDtcbiAgcHJpdmF0ZSB0ZW5zaW9uQ291bnRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuRGNUb2dnbGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk1lbnRvcjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUljb246IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgaGludFBpbGw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1lbnRvckJ1YmJsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWVudG9yVGV4dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTWVudG9yU3BvdDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTWVudG9yQ2xvc2U6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNvbnRpbnVpdHlUb2FzdDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjaW5lbWFPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjaW5lbWFTdGF0aW9uTGFiZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNpbmVtYURjUGlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2luZW1hQmVhdFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjaW5lbWFDYXB0aW9uOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjaW5lbWFEb3RzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DaW5lbWFOZXh0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DaW5lbWFTa2lwOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNvbXBsZXRlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29tcGxldGVLaWNrZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbXBsZXRlVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbXBsZXRlU3RhdHM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRjVGh1bWI6IEhUTUxJbWFnZUVsZW1lbnQ7XG4gIHByaXZhdGUgZGNUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGNEZXNjOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Td2FwRGM6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlcGxheUZpbG06IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHRTdG9yeTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0UGxhY2VkQ291bnQgPSAwO1xuICBwcml2YXRlIHNjZW5lUmVhZHkgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogU3Rvcnlib2FyZFNjZW5lLCBhdWRpbzogU3R1ZGlvQXVkaW8pIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLmJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuY292ZXJDb250cm9sc05vdGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY292ZXItY29udHJvbHMtbm90ZScpITtcblxuICAgIHRoaXMuaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gICAgdGhpcy5zdG9yeVRhYnNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdG9yeS10YWJzJykhO1xuICAgIHRoaXMuc3RvcnlUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdG9yeS10aXRsZScpITtcbiAgICB0aGlzLnN0b3J5U3ViRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0b3J5LXN1YicpITtcbiAgICB0aGlzLnRlbnNpb25GaWxsUGF0aCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZW5zaW9uLWZpbGwtcGF0aCcpIGFzIFNWR1BhdGhFbGVtZW50IHwgbnVsbDtcbiAgICB0aGlzLnRlbnNpb25Db3VudEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10ZW5zaW9uLWNvdW50JykhO1xuICAgIHRoaXMuYnRuRGNUb2dnbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRjLXRvZ2dsZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuTWVudG9yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tZW50b3InKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm11dGVJY29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211dGUtaWNvbicpITtcblxuICAgIHRoaXMuaGludFBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGludC1waWxsJykhO1xuICAgIHRoaXMubWVudG9yQnViYmxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21lbnRvci1idWJibGUnKSE7XG4gICAgdGhpcy5tZW50b3JUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21lbnRvci10ZXh0JykhO1xuICAgIHRoaXMuYnRuTWVudG9yU3BvdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbWVudG9yLXNwb3QnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk1lbnRvckNsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tZW50b3ItY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmNvbnRpbnVpdHlUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250aW51aXR5LXRvYXN0JykhO1xuXG4gICAgdGhpcy5jaW5lbWFPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NpbmVtYS1vdmVybGF5JykhO1xuICAgIHRoaXMuY2luZW1hU3RhdGlvbkxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NpbmVtYS1zdGF0aW9uLWxhYmVsJykhO1xuICAgIHRoaXMuY2luZW1hRGNQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NpbmVtYS1kYy1waWxsJykhO1xuICAgIHRoaXMuY2luZW1hQmVhdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NpbmVtYS1iZWF0LXRpdGxlJykhO1xuICAgIHRoaXMuY2luZW1hQ2FwdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaW5lbWEtY2FwdGlvbicpITtcbiAgICB0aGlzLmNpbmVtYURvdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2luZW1hLWRvdHMnKSE7XG4gICAgdGhpcy5idG5DaW5lbWFOZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jaW5lbWEtbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuQ2luZW1hU2tpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2luZW1hLXNraXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuY29tcGxldGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5jb21wbGV0ZUtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1raWNrZXInKSE7XG4gICAgdGhpcy5jb21wbGV0ZVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLXRpdGxlJykhO1xuICAgIHRoaXMuY29tcGxldGVTdGF0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1zdGF0cycpITtcbiAgICB0aGlzLmRjVGh1bWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGMtdGh1bWInKSBhcyBIVE1MSW1hZ2VFbGVtZW50O1xuICAgIHRoaXMuZGNUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkYy10aXRsZScpITtcbiAgICB0aGlzLmRjRGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkYy1kZXNjJykhO1xuICAgIHRoaXMuYnRuU3dhcERjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zd2FwLWRjJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5SZXBsYXlGaWxtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXktZmlsbScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuTmV4dFN0b3J5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LXN0b3J5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICAvLyBHYXRlIHN0YXJ0IGJ1dHRvbiB1bnRpbCBzY2VuZSBjcmVhdGUoKSBjb21wbGV0ZXNcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gdHJ1ZTtcblxuICAgIC8vIERldmljZS1hd2FyZSBjb250cm9sIGNvcHlcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBpZiAoaXNDb2Fyc2UpIHtcbiAgICAgIHRoaXMuY292ZXJDb250cm9sc05vdGUudGV4dENvbnRlbnQgPSAnRHJhZyBvciB0YXAgc2NlbmUgY2FyZHMgdG8gcGxvdCBhbGwgMyBvcmlnaW5hbCB0YWxlcyc7XG4gICAgICB0aGlzLnN0b3J5U3ViRWwudGV4dENvbnRlbnQgPSAnRHJhZyBvciB0YXAgY2FyZHMgb250byB0aGUgbW91bnRhaW4nO1xuICAgIH1cblxuICAgIHRoaXMuYmluZERvbUV2ZW50cygpO1xuICAgIHRoaXMuYmluZFNjZW5lRXZlbnRzKCk7XG4gICAgdGhpcy5zeW5jTXV0ZUljb24oKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZERvbUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lUmVhZHkpIHJldHVybjtcbiAgICAgIHRoaXMuc2NlbmUuZW50ZXJHYW1lcGxheUZyb21UaXRsZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NZW50b3IuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnRyaWdnZXJDbHVlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk1lbnRvclNwb3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLmhpZ2hsaWdodENsdWVDYXJkKCk7XG4gICAgICB0aGlzLm1lbnRvckJ1YmJsZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTWVudG9yQ2xvc2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLm1lbnRvckJ1YmJsZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2NlbmUuY2xlYXJDbHVlSGlnaGxpZ2h0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc3luY011dGVJY29uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkRjVG9nZ2xlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS50b2dnbGVEaXJlY3RvcnNDdXQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2luZW1hTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuYWR2YW5jZUNpbmVtYUJlYXQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2luZW1hU2tpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc2tpcENpbmVtYSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Td2FwRGMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNvbXBsZXRlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnRNaW5pRmlsbSh0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVwbGF5RmlsbS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29tcGxldGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydE1pbmlGaWxtKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTmV4dFN0b3J5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb21wbGV0ZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBjb25zdCBuZXh0SWR4ID0gKHRoaXMuc2NlbmUuZ2V0U3RhdGUoKS5zdG9yeUluZGV4ICsgMSkgJSBTVE9SSUVTLmxlbmd0aDtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnRTdG9yeShuZXh0SWR4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFNjZW5lRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCdzY2VuZS1yZWFkeScsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmVSZWFkeSA9IHRydWU7XG4gICAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB0aGlzLnJlbmRlclN0b3J5VGFicyh0aGlzLnNjZW5lLmdldFN0YXRlKCkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5idXMub24oJ3N0YXRlLWNoYW5nZWQnLCAoc3RhdGU6IEdhbWVIYW5kbGVTdGF0ZSkgPT4ge1xuICAgICAgdGhpcy5zeW5jVUkoc3RhdGUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5idXMub24oJ2NhcmQtc2VsZWN0ZWQnLCAoYmVhdDogU3RvcnlCZWF0IHwgbnVsbCkgPT4ge1xuICAgICAgaWYgKGJlYXQpIHtcbiAgICAgICAgdGhpcy5oaW50UGlsbC50ZXh0Q29udGVudCA9IGBTZWxlY3RlZCBcIiR7YmVhdC50aXRsZX1cIiBcdTIwMTQgdGFwIGEgbW91bnRhaW4gc3RhdGlvbiB0byBwbGFjZSBpdGA7XG4gICAgICAgIHRoaXMuaGludFBpbGwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmhpbnRQaWxsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5idXMub24oJ21lbnRvci1jbHVlJywgKG1zZzogc3RyaW5nKSA9PiB7XG4gICAgICB0aGlzLm1lbnRvclRleHQudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgICB0aGlzLm1lbnRvckJ1YmJsZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCdjb250aW51aXR5LWJyZWFrJywgKG1zZzogc3RyaW5nKSA9PiB7XG4gICAgICB0aGlzLnNob3dUb2FzdChtc2cpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5idXMub24oXG4gICAgICAnY2luZW1hLWJlYXQnLFxuICAgICAgKHBheWxvYWQ6IHtcbiAgICAgICAgYmVhdEluZGV4OiBudW1iZXI7XG4gICAgICAgIGJlYXQ6IFN0b3J5QmVhdDtcbiAgICAgICAgc3RhdGlvbjogU3RhdGlvbk1ldGE7XG4gICAgICAgIHN0b3J5OiBTdG9yeURhdGE7XG4gICAgICB9KSA9PiB7XG4gICAgICAgIHRoaXMucmVuZGVyQ2luZW1hQmVhdChwYXlsb2FkLmJlYXRJbmRleCwgcGF5bG9hZC5iZWF0LCBwYXlsb2FkLnN0YXRpb24pO1xuICAgICAgfSxcbiAgICApO1xuXG4gICAgdGhpcy5zY2VuZS5idXMub24oXG4gICAgICAnc3RvcnktY29tcGxldGUnLFxuICAgICAgKHBheWxvYWQ6IHtcbiAgICAgICAgc3Rvcnk6IFN0b3J5RGF0YTtcbiAgICAgICAgbWlzdGFrZXM6IG51bWJlcjtcbiAgICAgICAgc2NvcmU6IG51bWJlcjtcbiAgICAgICAgZGlyZWN0b3JzQ3V0QWN0aXZlOiBib29sZWFuO1xuICAgICAgfSkgPT4ge1xuICAgICAgICB0aGlzLnJlbmRlckNvbXBsZXRlTW9kYWwoXG4gICAgICAgICAgcGF5bG9hZC5zdG9yeSxcbiAgICAgICAgICBwYXlsb2FkLm1pc3Rha2VzLFxuICAgICAgICAgIHBheWxvYWQuZGlyZWN0b3JzQ3V0QWN0aXZlLFxuICAgICAgICApO1xuICAgICAgfSxcbiAgICApO1xuXG4gICAgdGhpcy5zY2VuZS5idXMub24oJ3RvZ2dsZS1tdXRlLXJlcXVlc3QnLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc3luY011dGVJY29uKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNVSShzdGF0ZTogR2FtZUhhbmRsZVN0YXRlKTogdm9pZCB7XG4gICAgY29uc3Qgc3RvcnkgPSBTVE9SSUVTW3N0YXRlLnN0b3J5SW5kZXhdO1xuXG4gICAgLy8gVGl0bGUgb3ZlcmxheSB2aXNpYmlsaXR5XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RhdGUuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyk7XG4gICAgdGhpcy5jaW5lbWFPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHN0YXRlLnNjcmVlbiAhPT0gJ2NpbmVtYScpO1xuICAgIHRoaXMuY29tcGxldGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHN0YXRlLnNjcmVlbiAhPT0gJ2NvbXBsZXRlJyk7XG5cbiAgICBpZiAoc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMubWVudG9yQnViYmxlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5oaW50UGlsbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuaGlkZVRvYXN0KCk7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5wbGFjZWRDb3VudCA+IHRoaXMubGFzdFBsYWNlZENvdW50KSB7XG4gICAgICB0aGlzLmhpZGVUb2FzdCgpO1xuICAgIH1cbiAgICB0aGlzLmxhc3RQbGFjZWRDb3VudCA9IHN0YXRlLnBsYWNlZENvdW50O1xuXG4gICAgLy8gVG9wIEhVRCBpbmZvXG4gICAgdGhpcy5zdG9yeVRpdGxlRWwudGV4dENvbnRlbnQgPSBzdG9yeS50aXRsZTtcbiAgICB0aGlzLnRlbnNpb25Db3VudEVsLnRleHRDb250ZW50ID0gYCR7c3RhdGUucGxhY2VkQ291bnR9LzVgO1xuXG4gICAgLy8gVGVuc2lvbiBTVkcgY3VydmUgcHJvZ3Jlc3NcbiAgICBpZiAodGhpcy50ZW5zaW9uRmlsbFBhdGgpIHtcbiAgICAgIGNvbnN0IGRhc2hPZmZzZXQgPSA4MCAqICgxIC0gc3RhdGUucGxhY2VkQ291bnQgLyA1KTtcbiAgICAgIHRoaXMudGVuc2lvbkZpbGxQYXRoLnNldEF0dHJpYnV0ZSgnc3Ryb2tlLWRhc2hvZmZzZXQnLCBTdHJpbmcoZGFzaE9mZnNldCkpO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgICAgY29uc3QgZG90ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoYHQtZG90LSR7aX1gKTtcbiAgICAgIGlmIChkb3QpIHtcbiAgICAgICAgZG90LnNldEF0dHJpYnV0ZShcbiAgICAgICAgICAnZmlsbCcsXG4gICAgICAgICAgaSA8IHN0YXRlLnBsYWNlZENvdW50ID8gKGkgPT09IDIgPyAnI2I4NGEzMicgOiAnI2Q5OGMyYicpIDogJyNjOGIzOTEnLFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERpcmVjdG9yJ3MgQ3V0IHRvZ2dsZSBidXR0b24gaW4gSFVEIHdoZW4gdW5sb2NrZWRcbiAgICB0aGlzLmJ0bkRjVG9nZ2xlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzdGF0ZS5kaXJlY3RvcnNDdXRVbmxvY2tlZCk7XG4gICAgdGhpcy5idG5EY1RvZ2dsZS50ZXh0Q29udGVudCA9IHN0YXRlLmRpcmVjdG9yc0N1dEFjdGl2ZVxuICAgICAgPyBcIlx1MjYwNSBEaXJlY3RvcidzIEN1dDogT05cIlxuICAgICAgOiBcIlx1MjYwNSBEaXJlY3RvcidzIEN1dFwiO1xuXG4gICAgdGhpcy5yZW5kZXJTdG9yeVRhYnMoc3RhdGUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdG9yeVRhYnMoc3RhdGU6IEdhbWVIYW5kbGVTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHNhdmUgPSB0aGlzLnNjZW5lLmdldFNhdmVEYXRhKCk7XG4gICAgdGhpcy5zdG9yeVRhYnNFbC5pbm5lckhUTUwgPSAnJztcblxuICAgIFNUT1JJRVMuZm9yRWFjaCgoc3RvcnksIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBzdG9yeS10YWIke2lkeCA9PT0gc3RhdGUuc3RvcnlJbmRleCA/ICcgYWN0aXZlJyA6ICcnfWA7XG4gICAgICBidG4uc2V0QXR0cmlidXRlKCdyb2xlJywgJ3RhYicpO1xuICAgICAgYnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1zZWxlY3RlZCcsIFN0cmluZyhpZHggPT09IHN0YXRlLnN0b3J5SW5kZXgpKTtcblxuICAgICAgY29uc3QgZG9uZSA9IHNhdmUuY29tcGxldGVkU3RvcnlJZHMuaW5jbHVkZXMoc3RvcnkuaWQpO1xuICAgICAgY29uc3QgbGFiZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBsYWJlbC50ZXh0Q29udGVudCA9IHN0b3J5LnNob3J0TmFtZTtcbiAgICAgIGJ0bi5hcHBlbmRDaGlsZChsYWJlbCk7XG5cbiAgICAgIGlmIChkb25lKSB7XG4gICAgICAgIGNvbnN0IHN0YXIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIHN0YXIuY2xhc3NOYW1lID0gJ2JhZGdlLXN0YXInO1xuICAgICAgICBzdGFyLnRleHRDb250ZW50ID0gJ1x1MjYwNSc7XG4gICAgICAgIHN0YXIudGl0bGUgPSBcIkNvbXBsZXRlZCBcdTAwQjcgRGlyZWN0b3IncyBDdXQgVW5sb2NrZWRcIjtcbiAgICAgICAgYnRuLmFwcGVuZENoaWxkKHN0YXIpO1xuICAgICAgfVxuXG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmIChpZHggIT09IHN0YXRlLnN0b3J5SW5kZXgpIHtcbiAgICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0U3RvcnkoaWR4KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLnN0b3J5VGFic0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNpbmVtYUJlYXQoXG4gICAgYmVhdEluZGV4OiBudW1iZXIsXG4gICAgYmVhdDogU3RvcnlCZWF0LFxuICAgIHN0YXRpb246IFN0YXRpb25NZXRhLFxuICApOiB2b2lkIHtcbiAgICB0aGlzLmNpbmVtYVN0YXRpb25MYWJlbC50ZXh0Q29udGVudCA9IGAke3N0YXRpb24uc2hvcnRMYWJlbC50b1VwcGVyQ2FzZSgpfSBcdTAwQjcgVEVOU0lPTiAke3N0YXRpb24udGVuc2lvblBjdH0lYDtcbiAgICB0aGlzLmNpbmVtYURjUGlsbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhYmVhdC5pc0RpcmVjdG9yc0N1dCk7XG4gICAgdGhpcy5jaW5lbWFCZWF0VGl0bGUudGV4dENvbnRlbnQgPSBiZWF0LnRpdGxlO1xuICAgIHRoaXMuY2luZW1hQ2FwdGlvbi50ZXh0Q29udGVudCA9IGJlYXQuZmlsbUNhcHRpb247XG4gICAgdGhpcy5idG5DaW5lbWFOZXh0LnRleHRDb250ZW50ID1cbiAgICAgIGJlYXRJbmRleCA9PT0gNCA/ICdGaW5pc2ggRmlsbSBcdTI1QjgnIDogJ05leHQgQmVhdCBcdTI1QjgnO1xuXG4gICAgdGhpcy5jaW5lbWFEb3RzLmlubmVySFRNTCA9ICcnO1xuICAgIFNUQVRJT05TLmZvckVhY2goKHN0LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgZWwuY2xhc3NOYW1lID0gYGNpbmVtYS1kb3Qke2lkeCA9PT0gYmVhdEluZGV4ID8gJyBhY3RpdmUnIDogaWR4IDwgYmVhdEluZGV4ID8gJyBkb25lJyA6ICcnfWA7XG4gICAgICBlbC50ZXh0Q29udGVudCA9IGAke2lkeCArIDF9LiAke3N0LmxhYmVsfWA7XG4gICAgICB0aGlzLmNpbmVtYURvdHMuYXBwZW5kQ2hpbGQoZWwpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDb21wbGV0ZU1vZGFsKFxuICAgIHN0b3J5OiBTdG9yeURhdGEsXG4gICAgbWlzdGFrZXM6IG51bWJlcixcbiAgICBkaXJlY3RvcnNDdXRBY3RpdmU6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIHRoaXMuY29tcGxldGVLaWNrZXIudGV4dENvbnRlbnQgPSBkaXJlY3RvcnNDdXRBY3RpdmVcbiAgICAgID8gXCJEaXJlY3RvcidzIEN1dCBQcmVtaWVyZSBDb21wbGV0ZSFcIlxuICAgICAgOiBcIlRoYXQncyBhIFdyYXAhXCI7XG4gICAgdGhpcy5jb21wbGV0ZVRpdGxlLnRleHRDb250ZW50ID0gc3RvcnkudGl0bGU7XG4gICAgdGhpcy5jb21wbGV0ZVN0YXRzLnRleHRDb250ZW50ID1cbiAgICAgIG1pc3Rha2VzID09PSAwXG4gICAgICAgID8gJ0ZsYXdsZXNzIGNvbnRpbnVpdHkhIEFsbCA1IHBsb3QgZWxldmF0aW9ucyBuYWlsZWQgb24gdGhlIGZpcnN0IHRha2UuJ1xuICAgICAgICA6IGBBbGwgNSBzdG9yeSBiZWF0cyBwbG90dGVkIGNsZWFubHkgd2l0aCAke21pc3Rha2VzfSBjb250aW51aXR5ICR7bWlzdGFrZXMgPT09IDEgPyAnZml4JyA6ICdmaXhlcyd9LmA7XG5cbiAgICB0aGlzLmRjVGh1bWIuc3JjID0gc3RvcnkuZGlyZWN0b3JzQ3V0LmltYWdlUGF0aDtcbiAgICB0aGlzLmRjVGl0bGUudGV4dENvbnRlbnQgPSBgXHUyNjA1IERpcmVjdG9yJ3MgQ3V0OiAke3N0b3J5LmRpcmVjdG9yc0N1dC50aXRsZX1gO1xuICAgIHRoaXMuZGNEZXNjLnRleHRDb250ZW50ID0gc3RvcnkuZGlyZWN0b3JzQ3V0LnVubG9ja0JsdXJiO1xuXG4gICAgdGhpcy5idG5Td2FwRGMudGV4dENvbnRlbnQgPSBkaXJlY3RvcnNDdXRBY3RpdmVcbiAgICAgID8gXCJcdTI2MDUgUmVwbGF5IERpcmVjdG9yJ3MgQ3V0XCJcbiAgICAgIDogXCJcdTI2MDUgV2F0Y2ggRGlyZWN0b3IncyBDdXRcIjtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1zZzogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5jb250aW51aXR5VG9hc3QuaW5uZXJIVE1MID0gYDxzdHJvbmc+SW5rIEJsb3QhPC9zdHJvbmc+ICR7bXNnfWA7XG4gICAgdGhpcy5jb250aW51aXR5VG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVUb2FzdCgpO1xuICAgIH0sIDM0MDApO1xuICB9XG5cbiAgcHJpdmF0ZSBoaWRlVG9hc3QoKTogdm9pZCB7XG4gICAgdGhpcy5jb250aW51aXR5VG9hc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgICAgdGhpcy50b2FzdFRpbWVyID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNNdXRlSWNvbigpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMubXV0ZUljb24udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gICAgdGhpcy5idG5NdXRlLnNldEF0dHJpYnV0ZSgnYXJpYS1sYWJlbCcsIG11dGVkID8gJ1VubXV0ZSBhdWRpbycgOiAnTXV0ZSBhdWRpbycpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFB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b0IsQ0FBQyxNQUFNO0FBQ3ZELFFBQUUsZUFBZTtBQUFBLElBQ25CLENBQUM7QUFHRCxXQUFPLE9BQU87QUFBQSxNQUNaLElBQUksUUFBUTtBQUNWLGVBQU8sTUFBTSxTQUFTO0FBQUEsTUFDeEI7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsZ0JBQU0sZUFBZSxFQUFFO0FBQUEsUUFDekI7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sYUFBSyxNQUFNLE1BQU0saUJBQWlCO0FBQUEsTUFDcEM7QUFBQSxNQUNBLFNBQVM7QUFDUCxhQUFLLE1BQU0sT0FBTyxpQkFBaUI7QUFBQSxNQUNyQztBQUFBLE1BQ0EsV0FBVyxPQUFlO0FBQ3hCLGNBQU0sV0FBVyxLQUFLO0FBQUEsTUFDeEI7QUFBQSxNQUNBLG1CQUFtQixRQUFnQixjQUFzQjtBQUN2RCxlQUFPLE1BQU0sbUJBQW1CLFFBQVEsWUFBWTtBQUFBLE1BQ3REO0FBQUEsTUFDQSxjQUFjO0FBQ1osZUFBTyxNQUFNLFlBQVk7QUFBQSxNQUMzQjtBQUFBLE1BQ0EscUJBQXFCO0FBQ25CLGVBQU8sTUFBTSxtQkFBbUI7QUFBQSxNQUNsQztBQUFBLE1BQ0EsY0FBYyxpQkFBMkI7QUFDdkMsY0FBTSxjQUFjLGVBQWU7QUFBQSxNQUNyQztBQUFBLE1BQ0EsYUFBYTtBQUNYLGNBQU0sV0FBVztBQUFBLE1BQ25CO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAibXNnIiwgIlBoYXNlciJdCn0K
