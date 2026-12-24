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

  // ../tmp/pf-build-phaser-shim-ArACqm/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ArACqm/phaser-global-shim.cjs"(exports, module) {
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
    bgm: "assets/audio/bgm_clockwork.mp3",
    lever: "assets/audio/sfx_lever_click.wav",
    gear: "assets/audio/sfx_gear_whir.wav",
    correct: "assets/audio/sfx_correct.wav",
    static: "assets/audio/sfx_static.wav",
    shard: "assets/audio/sfx_shard.wav",
    glitch: "assets/audio/sfx_glitch.wav",
    stabilize: "assets/audio/sfx_stabilize.wav",
    upgrade: "assets/audio/sfx_upgrade.wav",
    storm: "assets/audio/sfx_storm.wav"
  };
  var SoundBank = class {
    audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: "clockwork_tense_tuner_mute",
      defaultSfxMinGapMs: 45
    });
    loaded = false;
    bgmStarted = false;
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playLever(rate = 1) {
      this.audio.playSfx("lever", { volume: 0.7, rate, jitter: 0.05 });
    }
    playGear() {
      this.audio.playSfx("gear", { volume: 0.48, jitter: 0.08 });
    }
    playCorrect(combo = 1) {
      const rate = Math.min(1.28, 1 + (combo - 1) * 0.05);
      this.audio.playSfx("correct", { volume: 0.8, rate });
    }
    playStatic() {
      this.audio.playSfx("static", { volume: 0.65, jitter: 0.1 });
    }
    playShard() {
      this.audio.playSfx("shard", { volume: 0.6, jitter: 0.08 });
    }
    playGlitch() {
      this.audio.playSfx("glitch", { volume: 0.55, jitter: 0.1 });
    }
    playStabilize() {
      this.audio.playSfx("stabilize", { volume: 0.7, jitter: 0.06 });
    }
    playUpgrade() {
      this.audio.playSfx("upgrade", { volume: 0.8 });
    }
    playStorm() {
      this.audio.playSfx("storm", { volume: 0.6 });
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/verbs.ts
  var VERB_BANK = [
    // POND + OTTER (Regular & Irregular)
    {
      id: "swim",
      baseVerb: "swim",
      isIrregular: true,
      scene: "pond",
      character: "otter",
      motion: "swim",
      forms: { past: "swam", present: "swims", future: "will swim", distractor: "swimmed" },
      templates: {
        past: { cue: "Yesterday", before: "Yesterday, the otter ", after: " across the pond." },
        present: { cue: "Right now", before: "Right now, the otter ", after: " across the pond." },
        future: { cue: "Tomorrow", before: "Tomorrow, the otter ", after: " across the pond." }
      }
    },
    {
      id: "jump",
      baseVerb: "jump",
      isIrregular: false,
      scene: "pond",
      character: "otter",
      motion: "jump",
      forms: { past: "jumped", present: "jumps", future: "will jump", distractor: "jumping" },
      templates: {
        past: { cue: "Last morning", before: "Last morning, the otter ", after: " over the lily pads." },
        present: { cue: "Right now", before: "Right now, the otter ", after: " over the lily pads." },
        future: { cue: "Soon", before: "Soon, the otter ", after: " over the lily pads." }
      }
    },
    {
      id: "catch",
      baseVerb: "catch",
      isIrregular: true,
      scene: "pond",
      character: "otter",
      motion: "swim",
      forms: { past: "caught", present: "catches", future: "will catch", distractor: "catched" },
      templates: {
        past: { cue: "Yesterday", before: "Yesterday, the otter ", after: " a shiny brass gear." },
        present: { cue: "Today", before: "Today, the otter ", after: " a shiny brass gear." },
        future: { cue: "Tomorrow", before: "Tomorrow, the otter ", after: " a shiny brass gear." }
      }
    },
    {
      id: "splash",
      baseVerb: "splash",
      isIrregular: false,
      scene: "pond",
      character: "otter",
      motion: "jump",
      forms: { past: "splashed", present: "splashes", future: "will splash", distractor: "splashing" },
      templates: {
        past: { cue: "Earlier", before: "Earlier, the otter ", after: " beside the windmill." },
        present: { cue: "Right now", before: "Right now, the otter ", after: " beside the windmill." },
        future: { cue: "Later today", before: "Later today, the otter ", after: " beside the windmill." }
      }
    },
    {
      id: "find",
      baseVerb: "find",
      isIrregular: true,
      scene: "pond",
      character: "otter",
      motion: "swim",
      forms: { past: "found", present: "finds", future: "will find", distractor: "finded" },
      templates: {
        past: { cue: "Last week", before: "Last week, the otter ", after: " a glowing crystal." },
        present: { cue: "Right now", before: "Right now, the otter ", after: " a glowing crystal." },
        future: { cue: "Tomorrow", before: "Tomorrow, the otter ", after: " a glowing crystal." }
      }
    },
    // SKYSHIP + OWL
    {
      id: "fly",
      baseVerb: "fly",
      isIrregular: true,
      scene: "skyship",
      character: "owl",
      motion: "fly",
      forms: { past: "flew", present: "flies", future: "will fly", distractor: "flied" },
      templates: {
        past: { cue: "Yesterday", before: "Yesterday, the owl ", after: " above the clock tower." },
        present: { cue: "Right now", before: "Right now, the owl ", after: " above the clock tower." },
        future: { cue: "Tomorrow", before: "Tomorrow, the owl ", after: " above the clock tower." }
      }
    },
    {
      id: "glide",
      baseVerb: "glide",
      isIrregular: false,
      scene: "skyship",
      character: "owl",
      motion: "fly",
      forms: { past: "glided", present: "glides", future: "will glide", distractor: "gliding" },
      templates: {
        past: { cue: "Last night", before: "Last night, the owl ", after: " past the hot-air balloons." },
        present: { cue: "Right now", before: "Right now, the owl ", after: " past the hot-air balloons." },
        future: { cue: "Next week", before: "Next week, the owl ", after: " past the hot-air balloons." }
      }
    },
    {
      id: "bring",
      baseVerb: "bring",
      isIrregular: true,
      scene: "skyship",
      character: "owl",
      motion: "fly",
      forms: { past: "brought", present: "brings", future: "will bring", distractor: "bringed" },
      templates: {
        past: { cue: "Yesterday", before: "Yesterday, the owl ", after: " the brass airmail pouch." },
        present: { cue: "Today", before: "Today, the owl ", after: " the brass airmail pouch." },
        future: { cue: "Tomorrow", before: "Tomorrow, the owl ", after: " the brass airmail pouch." }
      }
    },
    {
      id: "soar",
      baseVerb: "soar",
      isIrregular: false,
      scene: "skyship",
      character: "owl",
      motion: "fly",
      forms: { past: "soared", present: "soars", future: "will soar", distractor: "soaring" },
      templates: {
        past: { cue: "Earlier", before: "Earlier, the owl ", after: " through the sunlit clouds." },
        present: { cue: "Right now", before: "Right now, the owl ", after: " through the sunlit clouds." },
        future: { cue: "Soon", before: "Soon, the owl ", after: " through the sunlit clouds." }
      }
    },
    {
      id: "see",
      baseVerb: "see",
      isIrregular: true,
      scene: "skyship",
      character: "owl",
      motion: "fly",
      forms: { past: "saw", present: "sees", future: "will see", distractor: "seed" },
      templates: {
        past: { cue: "Yesterday", before: "Yesterday, the owl ", after: " two gleaming airships." },
        present: { cue: "Right now", before: "Right now, the owl ", after: " two gleaming airships." },
        future: { cue: "Tomorrow", before: "Tomorrow, the owl ", after: " two gleaming airships." }
      }
    },
    // LIBRARY + FOX
    {
      id: "write",
      baseVerb: "write",
      isIrregular: true,
      scene: "library",
      character: "fox",
      motion: "write",
      forms: { past: "wrote", present: "writes", future: "will write", distractor: "writed" },
      templates: {
        past: { cue: "Yesterday", before: "Yesterday, the fox ", after: " in the star journal." },
        present: { cue: "Right now", before: "Right now, the fox ", after: " in the star journal." },
        future: { cue: "Tomorrow", before: "Tomorrow, the fox ", after: " in the star journal." }
      }
    },
    {
      id: "build",
      baseVerb: "build",
      isIrregular: true,
      scene: "library",
      character: "fox",
      motion: "write",
      forms: { past: "built", present: "builds", future: "will build", distractor: "builded" },
      templates: {
        past: { cue: "Last week", before: "Last week, the fox ", after: " a tiny brass compass." },
        present: { cue: "Right now", before: "Right now, the fox ", after: " a tiny brass compass." },
        future: { cue: "Next week", before: "Next week, the fox ", after: " a tiny brass compass." }
      }
    },
    {
      id: "draw",
      baseVerb: "draw",
      isIrregular: true,
      scene: "library",
      character: "fox",
      motion: "write",
      forms: { past: "drew", present: "draws", future: "will draw", distractor: "drawed" },
      templates: {
        past: { cue: "Yesterday", before: "Yesterday, the fox ", after: " a clockwork blueprint." },
        present: { cue: "Today", before: "Today, the fox ", after: " a clockwork blueprint." },
        future: { cue: "Tomorrow", before: "Tomorrow, the fox ", after: " a clockwork blueprint." }
      }
    },
    {
      id: "invent",
      baseVerb: "invent",
      isIrregular: false,
      scene: "library",
      character: "fox",
      motion: "dance",
      forms: { past: "invented", present: "invents", future: "will invent", distractor: "inventing" },
      templates: {
        past: { cue: "Last month", before: "Last month, the fox ", after: " a musical pocket watch." },
        present: { cue: "Right now", before: "Right now, the fox ", after: " a musical pocket watch." },
        future: { cue: "Soon", before: "Soon, the fox ", after: " a musical pocket watch." }
      }
    },
    {
      id: "make",
      baseVerb: "make",
      isIrregular: true,
      scene: "library",
      character: "fox",
      motion: "write",
      forms: { past: "made", present: "makes", future: "will make", distractor: "maked" },
      templates: {
        past: { cue: "Earlier", before: "Earlier, the fox ", after: " a glowing lantern." },
        present: { cue: "Right now", before: "Right now, the fox ", after: " a glowing lantern." },
        future: { cue: "Tomorrow", before: "Tomorrow, the fox ", after: " a glowing lantern." }
      }
    },
    // MEADOW + CAT
    {
      id: "run",
      baseVerb: "run",
      isIrregular: true,
      scene: "meadow",
      character: "cat",
      motion: "run",
      forms: { past: "ran", present: "runs", future: "will run", distractor: "runned" },
      templates: {
        past: { cue: "Yesterday", before: "Yesterday, the cat ", after: " down the meadow trail." },
        present: { cue: "Right now", before: "Right now, the cat ", after: " down the meadow trail." },
        future: { cue: "Tomorrow", before: "Tomorrow, the cat ", after: " down the meadow trail." }
      }
    },
    {
      id: "dance",
      baseVerb: "dance",
      isIrregular: false,
      scene: "meadow",
      character: "cat",
      motion: "dance",
      forms: { past: "danced", present: "dances", future: "will dance", distractor: "dancing" },
      templates: {
        past: { cue: "Last evening", before: "Last evening, the cat ", after: " among the wildflowers." },
        present: { cue: "Right now", before: "Right now, the cat ", after: " among the wildflowers." },
        future: { cue: "Tomorrow", before: "Tomorrow, the cat ", after: " among the wildflowers." }
      }
    },
    {
      id: "sing",
      baseVerb: "sing",
      isIrregular: true,
      scene: "meadow",
      character: "cat",
      motion: "dance",
      forms: { past: "sang", present: "sings", future: "will sing", distractor: "singed" },
      templates: {
        past: { cue: "Yesterday", before: "Yesterday, the cat ", after: " a cheerful travel song." },
        present: { cue: "Today", before: "Today, the cat ", after: " a cheerful travel song." },
        future: { cue: "Soon", before: "Soon, the cat ", after: " a cheerful travel song." }
      }
    },
    {
      id: "chase",
      baseVerb: "chase",
      isIrregular: false,
      scene: "meadow",
      character: "cat",
      motion: "run",
      forms: { past: "chased", present: "chases", future: "will chase", distractor: "chasing" },
      templates: {
        past: { cue: "Earlier", before: "Earlier, the cat ", after: " a spinning paper kite." },
        present: { cue: "Right now", before: "Right now, the cat ", after: " a spinning paper kite." },
        future: { cue: "Later today", before: "Later today, the cat ", after: " a spinning paper kite." }
      }
    },
    {
      id: "ride",
      baseVerb: "ride",
      isIrregular: true,
      scene: "meadow",
      character: "cat",
      motion: "run",
      forms: { past: "rode", present: "rides", future: "will ride", distractor: "rided" },
      templates: {
        past: { cue: "Last week", before: "Last week, the cat ", after: " a brass velocipede." },
        present: { cue: "Right now", before: "Right now, the cat ", after: " a brass velocipede." },
        future: { cue: "Next week", before: "Next week, the cat ", after: " a brass velocipede." }
      }
    }
  ];

  // src/engine/GameController.ts
  var UPGRADE_COSTS = {
    gears: [15, 30, 50],
    magnet: [20, 40, 65],
    repair: 25
  };
  var ERAS = ["past", "present", "future"];
  var GLITCH_CHARS = "\xA4\xA7\xA5\xA2#%*?&@~\u2206\u03A9";
  function eraToLever(era) {
    if (era === "past") return 0;
    if (era === "present") return 0.5;
    return 1;
  }
  function leverToEra(value) {
    if (value < 0.33) return "past";
    if (value > 0.67) return "future";
    return "present";
  }
  function eraLabel(era) {
    if (era === "past") return "YESTERDAY";
    if (era === "present") return "RIGHT NOW";
    return "TOMORROW";
  }
  function scrambleWord(word) {
    let out = "";
    for (let i = 0; i < word.length; i++) {
      const ch = word[i];
      if (ch === " ") {
        out += " ";
      } else {
        out += GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
      }
    }
    return out;
  }
  var GameController = class extends eventemitter3_default {
    constructor(sound) {
      super();
      this.sound = sound;
      void this.hydrateSave();
    }
    sound;
    screen = "title";
    score = 0;
    bestScore = 0;
    shards = 0;
    combo = 0;
    bestStreak = 0;
    lives = 3;
    maxLives = 3;
    epoch = 1;
    roundInEpoch = 1;
    roundsPerEpoch = 6;
    totalSolved = 0;
    leverValue = 0.5;
    leverTarget = 0.5;
    leverDragging = false;
    selectedEra = "present";
    staticActive = false;
    graceRemaining = 0;
    graceMax = 4.5;
    staticMistakeCount = 0;
    upgrades = {
      stabilizingGears: 0,
      temporalMagnet: 0
    };
    round = null;
    banner = null;
    bannerTimer = 0;
    nextRoundTimer = 0;
    glitchScrambleTimer = 0;
    stormTime = 0;
    paused = false;
    deck = [];
    lastPromptId = "";
    async hydrateSave() {
      try {
        const saved = await loadState("clockwork_tense_tuner_save", {});
        if (saved && typeof saved.bestScore === "number") {
          this.bestScore = Math.max(this.bestScore, saved.bestScore);
          this.emitState();
        }
      } catch {
      }
    }
    persistBestScore() {
      void saveState("clockwork_tense_tuner_save", { bestScore: this.bestScore });
    }
    getMultiplier() {
      return Math.min(5, 1 + Math.floor(this.combo / 2));
    }
    getGraceDuration() {
      return 4.5 + this.upgrades.stabilizingGears * 1.5;
    }
    getState() {
      return {
        screen: this.screen,
        score: this.score,
        bestScore: this.bestScore,
        shards: this.shards,
        combo: this.combo,
        multiplier: this.getMultiplier(),
        bestStreak: this.bestStreak,
        lives: this.lives,
        maxLives: this.maxLives,
        epoch: this.epoch,
        roundInEpoch: this.roundInEpoch,
        roundsPerEpoch: this.roundsPerEpoch,
        totalSolved: this.totalSolved,
        leverValue: this.leverValue,
        selectedEra: this.selectedEra,
        staticActive: this.staticActive,
        graceRemaining: this.graceRemaining,
        graceMax: this.graceMax,
        stormActive: Boolean(this.round?.stormActive && !this.round?.resolved),
        upgrades: { ...this.upgrades },
        round: this.round ? {
          ...this.round,
          cards: this.round.cards.map((c) => ({ ...c }))
        } : null,
        banner: this.banner ? { ...this.banner } : null,
        player: {
          era: this.selectedEra,
          leverValue: this.leverValue,
          combo: this.combo
        }
      };
    }
    emitState() {
      this.emit("state", this.getState());
    }
    pause() {
      this.paused = true;
    }
    resume() {
      this.paused = false;
    }
    startGame() {
      this.sound.unlockAndStartBgm();
      this.sound.playGear();
      this.screen = "playing";
      this.score = 0;
      this.shards = 0;
      this.combo = 0;
      this.bestStreak = 0;
      this.lives = this.maxLives;
      this.epoch = 1;
      this.roundInEpoch = 1;
      this.totalSolved = 0;
      this.upgrades = { stabilizingGears: 0, temporalMagnet: 0 };
      this.staticActive = false;
      this.graceRemaining = 0;
      this.graceMax = this.getGraceDuration();
      this.nextRoundTimer = 0;
      this.leverValue = 0.5;
      this.leverTarget = 0.5;
      this.selectedEra = "present";
      this.deck = [];
      this.banner = { text: "Match the era lever & verb tense!", tone: "info" };
      this.bannerTimer = 3;
      this.spawnRound();
      this.emitState();
    }
    drawPrompt() {
      if (this.deck.length === 0) {
        this.deck = [...VERB_BANK];
        for (let i = this.deck.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
        }
        if (this.deck.length > 1 && this.deck[0].id === this.lastPromptId) {
          [this.deck[0], this.deck[1]] = [this.deck[1], this.deck[0]];
        }
      }
      const next = this.deck.shift();
      this.lastPromptId = next.id;
      return next;
    }
    spawnRound() {
      const prompt = this.drawPrompt();
      let targetEra;
      if (this.totalSolved === 0) {
        targetEra = Math.random() < 0.5 ? "past" : "future";
      } else {
        targetEra = ERAS[Math.floor(Math.random() * ERAS.length)];
      }
      const rawCards = [
        { text: prompt.forms.past, era: "past" },
        { text: prompt.forms.present, era: "present" },
        { text: prompt.forms.future, era: "future" },
        { text: prompt.forms.distractor, era: "distractor" }
      ];
      for (let i = rawCards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [rawCards[i], rawCards[j]] = [rawCards[j], rawCards[i]];
      }
      const shouldGlitch = this.totalSolved >= 2 && (this.totalSolved % 2 === 0 || this.epoch >= 2);
      const glitchCount = shouldGlitch ? this.epoch >= 2 && Math.random() < 0.45 ? 2 : 1 : 0;
      const glitchIndices = /* @__PURE__ */ new Set();
      while (glitchIndices.size < glitchCount) {
        glitchIndices.add(Math.floor(Math.random() * rawCards.length));
      }
      const cards = rawCards.map((rc, idx) => {
        const glitched = glitchIndices.has(idx);
        return {
          id: `card_${this.totalSolved}_${idx}`,
          text: rc.text,
          era: rc.era,
          glitched,
          scrambledText: glitched ? scrambleWord(rc.text) : rc.text,
          isCorrect: rc.era === targetEra
        };
      });
      const stormActive = this.totalSolved >= 3 && this.totalSolved % 4 === 3;
      this.round = {
        prompt,
        targetEra,
        cards,
        stormActive,
        resolved: false,
        slottedText: null,
        slottedStatus: "empty"
      };
      this.staticActive = false;
      this.graceRemaining = 0;
      this.staticMistakeCount = 0;
      this.stormTime = 0;
      if (stormActive) {
        this.sound.playStorm();
        this.banner = { text: "Temporal Storm! Hold the timeline lever steady!", tone: "storm" };
        this.bannerTimer = 3.5;
        this.emit("stormPulse");
      } else if (glitchCount > 0) {
        this.sound.playGlitch();
        this.banner = { text: "Glitchy Paradox! Tap scrambled cards to stabilize!", tone: "info" };
        this.bannerTimer = 3;
      }
    }
    setLeverDragging(dragging) {
      this.leverDragging = dragging;
      if (!dragging) {
        const era = leverToEra(this.leverValue);
        this.leverTarget = eraToLever(era);
        this.updateSelectedEra(era);
      }
    }
    setLeverValue(value, fromUser = true) {
      if (this.screen !== "playing") return;
      if (fromUser) this.sound.unlockAndStartBgm();
      const clamped = Math.max(0, Math.min(1, value));
      this.leverValue = clamped;
      this.leverTarget = clamped;
      const era = leverToEra(clamped);
      this.updateSelectedEra(era, fromUser);
      this.emitState();
    }
    setEra(era, fromUser = true) {
      if (this.screen !== "playing") return;
      if (fromUser) this.sound.unlockAndStartBgm();
      this.leverTarget = eraToLever(era);
      this.leverValue = this.leverTarget;
      this.updateSelectedEra(era, fromUser);
      this.emitState();
    }
    stepEra(delta) {
      const idx = ERAS.indexOf(this.selectedEra);
      const nextIdx = Math.max(0, Math.min(ERAS.length - 1, idx + delta));
      if (nextIdx !== idx) {
        this.setEra(ERAS[nextIdx], true);
      }
    }
    updateSelectedEra(era, playClick = false) {
      const changed = era !== this.selectedEra;
      this.selectedEra = era;
      if (changed && playClick) {
        const rate = era === "past" ? 0.88 : era === "present" ? 1 : 1.15;
        this.sound.playLever(rate);
      }
      if (this.staticActive && this.round && era === this.round.targetEra && this.round.slottedStatus === "bad") {
        this.banner = { text: `Era aligned to ${eraLabel(era)}! Now slot the matching verb!`, tone: "info" };
        this.bannerTimer = 2.2;
      }
    }
    selectCard(cardId) {
      if (this.screen !== "playing" || !this.round || this.round.resolved) return;
      this.sound.unlockAndStartBgm();
      const card = this.round.cards.find((c) => c.id === cardId);
      if (!card) return;
      if (card.glitched) {
        card.glitched = false;
        card.scrambledText = card.text;
        this.shards += 2;
        this.sound.playStabilize();
        this.sound.playShard();
        this.banner = { text: "Paradox stabilized! +2 Time Shards", tone: "good" };
        this.bannerTimer = 2;
        this.emit("stabilize", card.id);
        this.emitState();
        return;
      }
      const eraMatches = this.selectedEra === this.round.targetEra;
      const verbMatches = card.era === this.round.targetEra;
      if (eraMatches && verbMatches) {
        this.round.resolved = true;
        this.round.slottedText = card.text;
        this.round.slottedStatus = "ok";
        this.staticActive = false;
        this.graceRemaining = 0;
        this.combo += 1;
        if (this.combo > this.bestStreak) this.bestStreak = this.combo;
        const mult = this.getMultiplier();
        const basePoints = this.round.prompt.isIrregular ? 120 : 100;
        const stormBonus = this.round.stormActive ? 50 : 0;
        this.score += (basePoints + stormBonus) * mult;
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          this.persistBestScore();
        }
        const shardsEarned = 4 + mult * 2 + (this.round.stormActive ? 4 : 0);
        this.shards += shardsEarned;
        this.totalSolved += 1;
        this.sound.playCorrect(this.combo);
        this.sound.playShard();
        const epochComplete = this.roundInEpoch >= this.roundsPerEpoch;
        if (epochComplete) {
          this.shards += 10;
          this.banner = {
            text: `Epoch ${this.epoch} Restored! +${shardsEarned + 10} Shards`,
            tone: "good"
          };
        } else {
          this.banner = {
            text: `Timeline Restored! +${shardsEarned} Shards (x${mult})`,
            tone: "good"
          };
        }
        this.bannerTimer = 1.6;
        this.nextRoundTimer = 1.35;
        this.emit("correct", { shardsEarned, combo: this.combo, era: this.round.targetEra });
        this.emitState();
        return;
      }
      this.round.slottedText = card.text;
      this.round.slottedStatus = "bad";
      this.sound.playStatic();
      let reason = "";
      if (!eraMatches && !verbMatches) {
        reason = `Temporal Static! Slide lever to ${eraLabel(this.round.targetEra)} & pick ${this.round.targetEra.toUpperCase()} tense!`;
      } else if (!eraMatches) {
        reason = `Era Mismatch! Slide lever to ${eraLabel(this.round.targetEra)}!`;
      } else {
        reason = `Tense Mismatch! "${this.round.prompt.templates[this.round.targetEra].cue}" needs ${this.round.targetEra.toUpperCase()} tense!`;
      }
      this.banner = { text: reason, tone: "warn" };
      this.bannerTimer = 3;
      if (!this.staticActive) {
        this.staticActive = true;
        this.graceMax = this.getGraceDuration();
        this.graceRemaining = this.graceMax;
        this.staticMistakeCount = 1;
      } else {
        this.staticMistakeCount += 1;
        this.graceRemaining = Math.max(0.25, this.graceRemaining - 1.5);
      }
      this.emit("mismatch", { reason });
      this.emitState();
    }
    triggerStaticPenalty() {
      this.staticActive = false;
      this.graceRemaining = 0;
      this.combo = 0;
      this.lives = Math.max(0, this.lives - 1);
      if (this.round) {
        this.round.slottedText = null;
        this.round.slottedStatus = "empty";
      }
      this.sound.playStatic();
      if (this.lives <= 0) {
        this.screen = "gameover";
        this.banner = null;
        this.persistBestScore();
      } else {
        this.banner = {
          text: `Static Overload! Stability -1 (${this.lives} left)`,
          tone: "warn"
        };
        this.bannerTimer = 2.6;
      }
      this.emitState();
    }
    buyUpgrade(kind) {
      if (this.screen !== "playing") return false;
      this.sound.unlockAndStartBgm();
      if (kind === "gears") {
        const lv = this.upgrades.stabilizingGears;
        if (lv >= UPGRADE_COSTS.gears.length) return false;
        const cost = UPGRADE_COSTS.gears[lv];
        if (this.shards < cost) return false;
        this.shards -= cost;
        this.upgrades.stabilizingGears += 1;
        this.graceMax = this.getGraceDuration();
        this.sound.playUpgrade();
        this.banner = { text: `Stabilizing Gears Lv.${this.upgrades.stabilizingGears} installed!`, tone: "good" };
        this.bannerTimer = 2.4;
        this.emit("upgrade", "gears");
        this.emitState();
        return true;
      }
      if (kind === "magnet") {
        const lv = this.upgrades.temporalMagnet;
        if (lv >= UPGRADE_COSTS.magnet.length) return false;
        const cost = UPGRADE_COSTS.magnet[lv];
        if (this.shards < cost) return false;
        this.shards -= cost;
        this.upgrades.temporalMagnet += 1;
        this.sound.playUpgrade();
        this.banner = { text: `Temporal Magnet Lv.${this.upgrades.temporalMagnet} online!`, tone: "good" };
        this.bannerTimer = 2.4;
        this.emit("upgrade", "magnet");
        this.emitState();
        return true;
      }
      if (kind === "repair") {
        if (this.lives >= this.maxLives) return false;
        if (this.shards < UPGRADE_COSTS.repair) return false;
        this.shards -= UPGRADE_COSTS.repair;
        this.lives = Math.min(this.maxLives, this.lives + 1);
        this.sound.playUpgrade();
        this.banner = { text: "Chronometer Stability Restored! +1 Heart", tone: "good" };
        this.bannerTimer = 2.4;
        this.emit("upgrade", "repair");
        this.emitState();
        return true;
      }
      return false;
    }
    canAffordAnyUpgrade() {
      const gLv = this.upgrades.stabilizingGears;
      const mLv = this.upgrades.temporalMagnet;
      if (gLv < UPGRADE_COSTS.gears.length && this.shards >= UPGRADE_COSTS.gears[gLv]) return true;
      if (mLv < UPGRADE_COSTS.magnet.length && this.shards >= UPGRADE_COSTS.magnet[mLv]) return true;
      if (this.lives < this.maxLives && this.shards >= UPGRADE_COSTS.repair) return true;
      return false;
    }
    step(dt) {
      if (this.paused || dt <= 0) return;
      const clampedDt = Math.min(dt, 0.1);
      let dirty = false;
      if (!this.leverDragging && Math.abs(this.leverValue - this.leverTarget) > 2e-3) {
        this.leverValue += (this.leverTarget - this.leverValue) * Math.min(1, clampedDt * 14);
        dirty = true;
      }
      if (this.screen !== "playing") {
        if (dirty) this.emitState();
        return;
      }
      if (this.banner && this.bannerTimer > 0) {
        this.bannerTimer -= clampedDt;
        if (this.bannerTimer <= 0) {
          this.banner = null;
          dirty = true;
        }
      }
      if (this.nextRoundTimer > 0) {
        this.nextRoundTimer -= clampedDt;
        if (this.nextRoundTimer <= 0) {
          this.nextRoundTimer = 0;
          if (this.roundInEpoch >= this.roundsPerEpoch) {
            this.epoch += 1;
            this.roundInEpoch = 1;
          } else {
            this.roundInEpoch += 1;
          }
          this.spawnRound();
          dirty = true;
        }
      }
      if (this.round && !this.round.resolved && this.round.cards.some((c) => c.glitched)) {
        this.glitchScrambleTimer += clampedDt;
        if (this.glitchScrambleTimer >= 0.14) {
          this.glitchScrambleTimer = 0;
          for (const card of this.round.cards) {
            if (card.glitched) {
              card.scrambledText = scrambleWord(card.text);
            }
          }
          dirty = true;
        }
      }
      if (this.round && this.round.stormActive && !this.round.resolved && !this.leverDragging) {
        this.stormTime += clampedDt;
        const damp = Math.max(0.25, 1 - this.upgrades.stabilizingGears * 0.25);
        const drift = Math.sin(this.stormTime * 2.4) * 0.22 * damp * clampedDt;
        this.leverValue = Math.max(0, Math.min(1, this.leverValue + drift));
        this.leverTarget = this.leverValue;
        const era = leverToEra(this.leverValue);
        if (era !== this.selectedEra) {
          this.selectedEra = era;
        }
        dirty = true;
      }
      if (this.staticActive && this.round && !this.round.resolved) {
        this.graceRemaining -= clampedDt;
        if (this.graceRemaining <= 0) {
          this.triggerStaticPenalty();
          return;
        }
        dirty = true;
      }
      if (dirty) {
        this.emitState();
      }
    }
  };

  // src/scenes/ConsoleScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var ConsoleScene = class extends import_phaser.default.Scene {
    controller;
    workshopBg;
    gearGraphics;
    vignetteContainer;
    vignetteMaskGfx;
    vignetteBg;
    characterSprite;
    eraOverlayGfx;
    fxGfx;
    vignetteRect = { x: 160, y: 80, width: 800, height: 280 };
    currentSceneKey = "pond";
    currentCharKey = "otter";
    currentMotion = "swim";
    elapsed = 0;
    gearAngle = 0;
    celebrationTimer = 0;
    staticFlashTimer = 0;
    motes = [];
    shardBursts = [];
    resizeHandler;
    stateHandler;
    correctHandler;
    mismatchHandler;
    constructor() {
      super("ConsoleScene");
    }
    setController(controller) {
      this.controller = controller;
    }
    preload() {
      this.load.image("bg_workshop", "assets/bg_workshop.png");
      this.load.image("vignette_pond", "assets/vignette_pond.png");
      this.load.image("vignette_skyship", "assets/vignette_skyship.png");
      this.load.image("vignette_library", "assets/vignette_library.png");
      this.load.image("vignette_meadow", "assets/vignette_meadow.png");
      this.load.image("sprite_otter", "assets/sprite_otter.png");
      this.load.image("sprite_owl", "assets/sprite_owl.png");
      this.load.image("sprite_fox", "assets/sprite_fox.png");
      this.load.image("sprite_cat", "assets/sprite_cat.png");
      this.load.image("sprite_shard", "assets/sprite_shard.png");
    }
    create() {
      this.elapsed = 0;
      this.gearAngle = 0;
      this.celebrationTimer = 0;
      this.staticFlashTimer = 0;
      this.shardBursts = [];
      this.workshopBg = this.add.image(0, 0, "bg_workshop").setOrigin(0.5);
      this.gearGraphics = this.add.graphics();
      this.vignetteContainer = this.add.container(0, 0);
      this.vignetteBg = this.add.image(0, 0, "vignette_pond").setOrigin(0.5);
      this.characterSprite = this.add.image(0, 0, "sprite_otter").setOrigin(0.5, 0.5);
      this.eraOverlayGfx = this.add.graphics();
      this.fxGfx = this.add.graphics();
      this.vignetteContainer.add([
        this.vignetteBg,
        this.characterSprite,
        this.eraOverlayGfx,
        this.fxGfx
      ]);
      this.vignetteMaskGfx = this.add.graphics();
      this.vignetteMaskGfx.setVisible(false);
      const mask = this.vignetteMaskGfx.createGeometryMask();
      this.vignetteContainer.setMask(mask);
      this.motes = [];
      for (let i = 0; i < 28; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 0.06,
          vy: -0.02 - Math.random() * 0.04,
          size: 2 + Math.random() * 3.5,
          alpha: 0.35 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2
        });
      }
      if (this.controller) {
        this.stateHandler = (snap) => this.syncFromState(snap);
        this.correctHandler = () => {
          this.celebrationTimer = 1.2;
          this.spawnShardBurst();
        };
        this.mismatchHandler = () => {
          this.staticFlashTimer = 0.55;
        };
        this.controller.on("state", this.stateHandler);
        this.controller.on("correct", this.correctHandler);
        this.controller.on("mismatch", this.mismatchHandler);
        this.syncFromState(this.controller.getState());
      }
      this.resizeHandler = () => this.layoutAll();
      this.scale.on("resize", this.resizeHandler);
      this.layoutAll();
      this.events.once("shutdown", () => {
        if (this.resizeHandler) this.scale.off("resize", this.resizeHandler);
        if (this.controller) {
          if (this.stateHandler) this.controller.off("state", this.stateHandler);
          if (this.correctHandler) this.controller.off("correct", this.correctHandler);
          if (this.mismatchHandler) this.controller.off("mismatch", this.mismatchHandler);
        }
      });
    }
    updateVignetteRect(x, y, width, height) {
      if (width < 40 || height < 40) return;
      this.vignetteRect = { x, y, width, height };
      this.layoutVignette();
    }
    layoutAll() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (this.workshopBg) {
        this.workshopBg.setPosition(w / 2, h / 2);
        const scaleX = w / this.workshopBg.width;
        const scaleY = h / this.workshopBg.height;
        this.workshopBg.setScale(Math.max(scaleX, scaleY));
      }
      const vp = document.getElementById("vignette-viewport");
      if (vp) {
        const rect = vp.getBoundingClientRect();
        if (rect.width >= 60 && rect.height >= 60) {
          this.vignetteRect = {
            x: rect.left,
            y: rect.top,
            width: rect.width,
            height: rect.height
          };
        } else {
          this.vignetteRect = {
            x: w * 0.14,
            y: h * 0.14,
            width: w * 0.72,
            height: h * 0.42
          };
        }
      }
      this.layoutVignette();
    }
    layoutVignette() {
      if (!this.vignetteContainer || !this.vignetteBg || !this.vignetteMaskGfx) return;
      const { x, y, width, height } = this.vignetteRect;
      const cx = x + width / 2;
      const cy = y + height / 2;
      this.vignetteContainer.setPosition(cx, cy);
      const bgTexW = this.vignetteBg.width || 2048;
      const bgTexH = this.vignetteBg.height || 1024;
      const bgScale = Math.max(width / bgTexW, height / bgTexH) * 1.04;
      this.vignetteBg.setScale(bgScale);
      const charTexH = this.characterSprite.height || 320;
      const targetCharH = Math.min(height * 0.56, 175);
      this.characterSprite.setScale(targetCharH / charTexH);
      this.vignetteMaskGfx.clear();
      this.vignetteMaskGfx.fillStyle(16777215, 1);
      this.vignetteMaskGfx.fillRoundedRect(x, y, width, height, 14);
    }
    syncFromState(snap) {
      if (!this.vignetteBg || !this.characterSprite) return;
      if (snap.round) {
        const { scene, character, motion } = snap.round.prompt;
        if (scene !== this.currentSceneKey) {
          this.currentSceneKey = scene;
          this.vignetteBg.setTexture(`vignette_${scene}`);
          this.layoutVignette();
        }
        if (character !== this.currentCharKey) {
          this.currentCharKey = character;
          this.characterSprite.setTexture(`sprite_${character}`);
          this.layoutVignette();
        }
        this.currentMotion = motion;
      }
    }
    spawnShardBurst() {
      const { x, y, width, height } = this.vignetteRect;
      const cx = x + width / 2;
      const cy = y + height / 2;
      for (let i = 0; i < 8; i++) {
        const angle = Math.PI * 2 * i / 8 + (Math.random() - 0.5) * 0.35;
        const speed = 120 + Math.random() * 140;
        const sp = this.add.image(cx, cy, "sprite_shard").setScale(0.14).setDepth(30);
        this.shardBursts.push({
          sprite: sp,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.3
        });
      }
    }
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.elapsed += dt;
      if (this.controller) {
        this.controller.step(dt);
      }
      const snap = this.controller?.getState();
      const lever = snap ? snap.leverValue : 0.5;
      const staticActive = snap ? snap.staticActive : false;
      const stormActive = snap ? snap.stormActive : false;
      const gearsLv = snap ? snap.upgrades.stabilizingGears : 0;
      const combo = snap ? snap.combo : 0;
      if (this.celebrationTimer > 0) this.celebrationTimer = Math.max(0, this.celebrationTimer - dt);
      if (this.staticFlashTimer > 0) this.staticFlashTimer = Math.max(0, this.staticFlashTimer - dt);
      const gearSpeed = (0.45 + combo * 0.12 + gearsLv * 0.25 + (stormActive ? 1.2 : 0)) * (lever < 0.33 ? -1 : 1);
      this.gearAngle += dt * gearSpeed;
      this.drawConsoleGears(gearsLv);
      this.animateCharacter(lever, staticActive, stormActive);
      this.drawEraFilterAndFX(dt, lever, staticActive, stormActive);
      for (let i = this.shardBursts.length - 1; i >= 0; i--) {
        const b = this.shardBursts[i];
        b.life += dt;
        b.sprite.x += b.vx * dt;
        b.sprite.y += b.vy * dt;
        b.vy += 260 * dt;
        b.sprite.rotation += dt * 5;
        const t = b.life / b.maxLife;
        b.sprite.setAlpha(Math.max(0, 1 - t));
        b.sprite.setScale(0.14 * (1 - t * 0.45));
        if (b.life >= b.maxLife) {
          b.sprite.destroy();
          this.shardBursts.splice(i, 1);
        }
      }
    }
    drawConsoleGears(gearsLv) {
      const g = this.gearGraphics;
      g.clear();
      const w = this.scale.width;
      const h = this.scale.height;
      const drawGear = (cx, cy, r, teeth, angle, color, alpha) => {
        g.lineStyle(3, 3875081, alpha);
        g.fillStyle(color, alpha);
        const pts = [];
        for (let i = 0; i < teeth * 2; i++) {
          const a = angle + i * Math.PI / teeth;
          const rad = i % 2 === 0 ? r + 9 : r - 2;
          pts.push({ x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad });
        }
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
        g.closePath();
        g.fillPath();
        g.strokePath();
        g.fillStyle(2758150, alpha);
        g.fillCircle(cx, cy, r * 0.34);
        g.lineStyle(2, 15979140, alpha * 0.7);
        g.strokeCircle(cx, cy, r * 0.65);
      };
      drawGear(54, h * 0.32, 46, 12, this.gearAngle, 10184226, 0.55);
      drawGear(110, h * 0.44, 30, 8, -this.gearAngle * 1.45, 13210171, 0.5);
      drawGear(w - 54, h * 0.32, 46, 12, -this.gearAngle, 10184226, 0.55);
      drawGear(w - 110, h * 0.44, 30, 8, this.gearAngle * 1.45, 13210171, 0.5);
      if (gearsLv >= 1) {
        drawGear(70, h * 0.68, 34, 10, this.gearAngle * 1.2, 15251796, 0.72);
      }
      if (gearsLv >= 2) {
        drawGear(w - 70, h * 0.68, 34, 10, -this.gearAngle * 1.2, 15251796, 0.72);
      }
      if (gearsLv >= 3) {
        drawGear(w * 0.5, 44, 28, 10, this.gearAngle * 1.6, 3727605, 0.55);
      }
    }
    animateCharacter(lever, staticActive, stormActive) {
      const sp = this.characterSprite;
      const { width, height } = this.vignetteRect;
      const t = this.elapsed;
      const eraShiftX = (lever - 0.5) * width * 0.14;
      let ox = eraShiftX;
      let oy = height * 0.14;
      let rot = 0;
      switch (this.currentMotion) {
        case "swim":
          ox += Math.sin(t * 1.3) * width * 0.16;
          oy += Math.sin(t * 3.4) * 10 + height * 0.04;
          rot = Math.cos(t * 3.4) * 0.08;
          break;
        case "fly":
          ox += Math.sin(t * 1.1) * width * 0.2;
          oy = -height * 0.08 + Math.sin(t * 2.8) * 16;
          rot = Math.cos(t * 1.1) * 0.07;
          break;
        case "run":
          ox += Math.sin(t * 1.8) * width * 0.18;
          oy += -Math.abs(Math.sin(t * 7.5)) * 12 + height * 0.06;
          rot = Math.sin(t * 7.5) * 0.05;
          break;
        case "jump":
          ox += Math.sin(t * 1.4) * width * 0.14;
          oy += -Math.abs(Math.sin(t * 3.8)) * 28 + height * 0.08;
          rot = -Math.sin(t * 3.8) * 0.1;
          break;
        case "write":
          ox += Math.sin(t * 0.9) * width * 0.05;
          oy += Math.sin(t * 4.2) * 4 + height * 0.06;
          rot = Math.sin(t * 5.2) * 0.04;
          break;
        case "dance":
          ox += Math.sin(t * 2.2) * width * 0.1;
          oy += -Math.abs(Math.sin(t * 5.2)) * 14 + height * 0.06;
          rot = Math.sin(t * 5.2) * 0.1;
          break;
      }
      if (this.celebrationTimer > 0) {
        oy -= Math.abs(Math.sin(this.celebrationTimer * 12)) * 26;
        rot += Math.sin(this.celebrationTimer * 16) * 0.12;
      }
      if (staticActive || this.staticFlashTimer > 0) {
        ox += (Math.random() - 0.5) * 10;
        oy += (Math.random() - 0.5) * 6;
      } else if (stormActive) {
        ox += Math.sin(t * 14) * 4;
      }
      sp.setPosition(ox, oy);
      sp.setRotation(rot);
      if (lever < 0.35) {
        this.vignetteBg.setTint(15255958);
        sp.setTint(15915439);
      } else if (lever > 0.65) {
        this.vignetteBg.setTint(10217727);
        sp.setTint(13104639);
      } else {
        this.vignetteBg.clearTint();
        sp.clearTint();
      }
    }
    drawEraFilterAndFX(dt, lever, staticActive, stormActive) {
      const g = this.eraOverlayGfx;
      const fx = this.fxGfx;
      g.clear();
      fx.clear();
      const w = this.vignetteRect.width;
      const h = this.vignetteRect.height;
      const hw = w / 2;
      const hh = h / 2;
      const pastWeight = Math.max(0, (0.5 - lever) * 2);
      const futureWeight = Math.max(0, (lever - 0.5) * 2);
      if (pastWeight > 0.02) {
        g.fillStyle(8014614, 0.32 * pastWeight);
        g.fillRect(-hw, -hh, w, h);
        g.lineStyle(1, 15979140, 0.22 * pastWeight);
        for (let sy = -hh + 14; sy < hh; sy += 18) {
          g.lineBetween(-hw, sy, hw, sy);
        }
      }
      if (futureWeight > 0.02) {
        g.fillStyle(805486, 0.28 * futureWeight);
        g.fillRect(-hw, -hh, w, h);
        g.lineStyle(1.5, 3727605, 0.35 * futureWeight);
        const r1 = Math.min(w, h) * 0.38;
        g.strokeCircle(0, 0, r1);
        g.strokeCircle(0, 0, r1 * 0.72);
        for (let i = 0; i < 12; i++) {
          const a = this.elapsed * 0.7 + i * Math.PI / 6;
          g.lineBetween(
            Math.cos(a) * (r1 * 0.92),
            Math.sin(a) * (r1 * 0.92),
            Math.cos(a) * (r1 * 1.04),
            Math.sin(a) * (r1 * 1.04)
          );
        }
      }
      const moteColor = pastWeight > 0.35 ? 16175243 : futureWeight > 0.35 ? 6222591 : 16775106;
      for (const m of this.motes) {
        m.x = (m.x + m.vx * dt + 1) % 1;
        m.y = (m.y + m.vy * dt + 1) % 1;
        const px = -hw + m.x * w;
        const py = -hh + m.y * h;
        const pulse = 0.65 + 0.35 * Math.sin(this.elapsed * 3 + m.phase);
        fx.fillStyle(moteColor, m.alpha * pulse);
        fx.fillCircle(px, py, m.size);
      }
      if (stormActive) {
        fx.lineStyle(2, 3727605, 0.45);
        for (let i = 0; i < 5; i++) {
          const y0 = -hh + (i * 53 + this.elapsed * 90) % h;
          fx.lineBetween(-hw, y0, hw, y0 - 18);
        }
        if (Math.sin(this.elapsed * 19) > 0.85) {
          fx.fillStyle(14742270, 0.16);
          fx.fillRect(-hw, -hh, w, h);
        }
      }
      if (staticActive || this.staticFlashTimer > 0) {
        const intensity = staticActive ? 0.48 : this.staticFlashTimer;
        fx.fillStyle(3018853, 0.2 * intensity);
        fx.fillRect(-hw, -hh, w, h);
        for (let i = 0; i < 16; i++) {
          const ry = -hh + Math.random() * h;
          const rh = 2 + Math.random() * 6;
          const col = i % 3 === 0 ? 16007006 : i % 3 === 1 ? 14239471 : 16707722;
          fx.fillStyle(col, 0.45 * intensity);
          fx.fillRect(-hw, ry, w, rh);
        }
      }
      if (this.celebrationTimer > 0) {
        const p = 1 - this.celebrationTimer / 1.2;
        fx.lineStyle(4, 16638023, (1 - p) * 0.85);
        fx.strokeCircle(0, 0, 30 + p * Math.max(w, h) * 0.45);
      }
    }
  };

  // src/ui/ConsoleUI.ts
  var ConsoleUI = class {
    constructor(controller, sound, onLayoutSync) {
      this.controller = controller;
      this.sound = sound;
      this.onLayoutSync = onLayoutSync;
      this.updateDeviceHint();
      this.bindEvents();
      this.controller.on("state", (snap) => this.render(snap));
      this.render(this.controller.getState());
    }
    controller;
    sound;
    hudBar = document.getElementById("hud-bar");
    consoleMain = document.getElementById("console-main");
    titleOverlay = document.getElementById("title-overlay");
    gameoverOverlay = document.getElementById("gameover-overlay");
    upgradeDrawer = document.getElementById("upgrade-drawer");
    upgradeList = document.getElementById("upgrade-list");
    hudScore = document.getElementById("hud-score");
    hudCombo = document.getElementById("hud-combo");
    hudComboPill = document.getElementById("hud-combo-pill");
    hudShards = document.getElementById("hud-shards");
    hudHearts = document.getElementById("hud-hearts");
    hudEpoch = document.getElementById("hud-epoch");
    eraBadge = document.getElementById("era-badge");
    statusBanner = document.getElementById("status-banner");
    graceBarWrap = document.getElementById("grace-bar-wrap");
    graceBarFill = document.getElementById("grace-bar-fill");
    captionBar = document.getElementById("caption-bar");
    captionBefore = document.getElementById("caption-before");
    verbSlot = document.getElementById("verb-slot");
    captionAfter = document.getElementById("caption-after");
    verbCardsContainer = document.getElementById("verb-cards");
    timelineConsole = document.getElementById("timeline-console");
    leverTrack = document.getElementById("lever-track");
    leverKnob = document.getElementById("lever-knob");
    eraTabs = Array.from(document.querySelectorAll(".era-tab"));
    controlsHint = document.getElementById("controls-hint");
    btnStart = document.getElementById("btn-start");
    btnRestart = document.getElementById("btn-restart");
    btnUpgrades = document.getElementById("btn-upgrades");
    btnCloseUpgrades = document.getElementById("btn-close-upgrades");
    btnMute = document.getElementById("btn-mute");
    goScore = document.getElementById("go-score");
    goBest = document.getElementById("go-best");
    goStreak = document.getElementById("go-streak");
    renderedRoundKey = "";
    draggingLeverPointerId = null;
    onLayoutSync;
    updateDeviceHint() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.controlsHint.textContent = isCoarse ? "Slide the brass lever to match the era, then tap or drag the matching verb card!" : "Slide the brass lever (or \u2190/\u2192 keys) to match the era, then click or drag the matching verb card!";
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.controller.startGame();
        requestAnimationFrame(() => this.onLayoutSync());
      });
      this.btnRestart.addEventListener("click", () => {
        this.controller.startGame();
        requestAnimationFrame(() => this.onLayoutSync());
      });
      this.btnUpgrades.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playLever(1.05);
        this.upgradeDrawer.classList.toggle("hidden");
        this.renderUpgrades(this.controller.getState());
      });
      this.btnCloseUpgrades.addEventListener("click", () => {
        this.sound.playLever(0.92);
        this.upgradeDrawer.classList.add("hidden");
      });
      this.btnMute.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        const muted = this.sound.toggleMute();
        this.btnMute.textContent = muted ? "Muted" : "SFX On";
      });
      for (const tab of this.eraTabs) {
        tab.addEventListener("click", () => {
          const era = tab.dataset.era;
          if (era) this.controller.setEra(era, true);
        });
      }
      const updateLeverFromClientX = (clientX) => {
        const rect = this.leverTrack.getBoundingClientRect();
        const pad = 18;
        const usable = Math.max(1, rect.width - pad * 2);
        const ratio = (clientX - (rect.left + pad)) / usable;
        this.controller.setLeverValue(ratio, true);
      };
      this.leverTrack.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        this.draggingLeverPointerId = e.pointerId;
        this.leverTrack.setPointerCapture(e.pointerId);
        this.controller.setLeverDragging(true);
        updateLeverFromClientX(e.clientX);
      });
      this.leverTrack.addEventListener("pointermove", (e) => {
        if (this.draggingLeverPointerId !== e.pointerId) return;
        e.preventDefault();
        updateLeverFromClientX(e.clientX);
      });
      const endLeverDrag = (e) => {
        if (this.draggingLeverPointerId !== e.pointerId) return;
        this.draggingLeverPointerId = null;
        this.controller.setLeverDragging(false);
      };
      this.leverTrack.addEventListener("pointerup", endLeverDrag);
      this.leverTrack.addEventListener("pointercancel", endLeverDrag);
      window.addEventListener("keydown", (e) => {
        const snap = this.controller.getState();
        if (snap.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.controller.startGame();
          requestAnimationFrame(() => this.onLayoutSync());
          return;
        }
        if (snap.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.controller.startGame();
          return;
        }
        if (snap.screen !== "playing") return;
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
          e.preventDefault();
          this.controller.stepEra(-1);
        } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
          e.preventDefault();
          this.controller.stepEra(1);
        } else if (e.key === "1") {
          this.controller.setEra("past", true);
        } else if (e.key === "2") {
          this.controller.setEra("present", true);
        } else if (e.key === "3") {
          this.controller.setEra("future", true);
        } else if (e.key === "Escape") {
          this.upgradeDrawer.classList.add("hidden");
        }
      });
      window.addEventListener("resize", () => {
        requestAnimationFrame(() => this.onLayoutSync());
      });
    }
    render(snap) {
      const isTitle = snap.screen === "title";
      const isPlaying = snap.screen === "playing";
      const isGameOver = snap.screen === "gameover";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.gameoverOverlay.classList.toggle("hidden", !isGameOver);
      this.hudBar.classList.toggle("hidden", isTitle);
      this.consoleMain.classList.toggle("hidden", isTitle);
      if (isGameOver) {
        this.upgradeDrawer.classList.add("hidden");
        this.goScore.textContent = String(snap.score);
        this.goBest.textContent = String(snap.bestScore);
        this.goStreak.textContent = String(snap.bestStreak);
      }
      if (!isPlaying && !isGameOver) return;
      if (isPlaying) {
        requestAnimationFrame(() => this.onLayoutSync());
      }
      this.hudScore.textContent = String(snap.score);
      this.hudCombo.textContent = `x${snap.multiplier}`;
      this.hudComboPill.classList.toggle("hot", snap.multiplier >= 3);
      this.hudShards.textContent = String(snap.shards);
      this.hudEpoch.textContent = `${snap.epoch} \xB7 ${snap.roundInEpoch}/${snap.roundsPerEpoch}`;
      if (this.hudHearts.childElementCount !== snap.maxLives) {
        this.hudHearts.innerHTML = "";
        for (let i = 0; i < snap.maxLives; i++) {
          const pip = document.createElement("span");
          pip.className = "heart-pip";
          this.hudHearts.appendChild(pip);
        }
      }
      Array.from(this.hudHearts.children).forEach((el, idx) => {
        el.classList.toggle("lost", idx >= snap.lives);
      });
      this.btnUpgrades.classList.toggle("pulse-ready", this.controller.canAffordAnyUpgrade());
      const eraClass = `era-${snap.selectedEra}`;
      this.eraBadge.className = eraClass;
      this.eraBadge.textContent = `${eraLabel(snap.selectedEra)} \xB7 ${snap.selectedEra.toUpperCase()}`;
      this.leverKnob.style.left = `${(snap.leverValue * 100).toFixed(1)}%`;
      this.leverKnob.className = eraClass;
      this.leverTrack.setAttribute(
        "aria-valuenow",
        snap.selectedEra === "past" ? "0" : snap.selectedEra === "present" ? "1" : "2"
      );
      for (const tab of this.eraTabs) {
        tab.classList.toggle("active", tab.dataset.era === snap.selectedEra);
      }
      this.timelineConsole.classList.toggle("storm-shake", snap.stormActive);
      if (snap.banner) {
        this.statusBanner.classList.remove("hidden", "tone-good", "tone-warn", "tone-storm");
        if (snap.banner.tone === "good") this.statusBanner.classList.add("tone-good");
        else if (snap.banner.tone === "warn") this.statusBanner.classList.add("tone-warn");
        else if (snap.banner.tone === "storm") this.statusBanner.classList.add("tone-storm");
        this.statusBanner.textContent = snap.banner.text;
      } else {
        this.statusBanner.classList.add("hidden");
      }
      if (snap.staticActive && snap.graceMax > 0) {
        this.graceBarWrap.classList.remove("hidden");
        const pct = Math.max(0, Math.min(100, snap.graceRemaining / snap.graceMax * 100));
        this.graceBarFill.style.width = `${pct.toFixed(1)}%`;
      } else {
        this.graceBarWrap.classList.add("hidden");
      }
      if (snap.round) {
        const tpl = snap.round.prompt.templates[snap.round.targetEra];
        const magnetLv = snap.upgrades.temporalMagnet;
        const cueHighlighted = magnetLv >= 3;
        const beforeText = tpl.before;
        const cue = tpl.cue;
        const cueIdx = beforeText.indexOf(cue);
        if (cueIdx >= 0) {
          const pre = beforeText.slice(0, cueIdx);
          const post = beforeText.slice(cueIdx + cue.length);
          this.captionBefore.innerHTML = `${pre}<span class="era-cue-word${cueHighlighted ? " magnet-cue" : ""}">${cue}</span>${post}`;
        } else {
          this.captionBefore.textContent = beforeText;
        }
        this.captionAfter.textContent = tpl.after;
        this.verbSlot.textContent = snap.round.slottedText ?? "___";
        this.verbSlot.classList.toggle("filled-ok", snap.round.slottedStatus === "ok");
        this.verbSlot.classList.toggle("filled-bad", snap.round.slottedStatus === "bad");
        this.captionBar.classList.toggle("static-active", snap.staticActive);
        this.captionBar.classList.toggle("success-flash", snap.round.resolved);
        const roundKey = `${snap.epoch}_${snap.roundInEpoch}_${snap.totalSolved}_${snap.round.prompt.id}`;
        if (roundKey !== this.renderedRoundKey) {
          this.renderedRoundKey = roundKey;
          this.buildVerbCards(snap);
        } else {
          this.updateVerbCards(snap);
        }
      }
      if (!this.upgradeDrawer.classList.contains("hidden")) {
        this.renderUpgrades(snap);
      }
    }
    buildVerbCards(snap) {
      if (!snap.round) return;
      this.verbCardsContainer.innerHTML = "";
      for (const card of snap.round.cards) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "verb-card";
        btn.dataset.cardId = card.id;
        const labelSpan = document.createElement("span");
        labelSpan.className = "verb-card-label";
        labelSpan.textContent = card.glitched ? card.scrambledText : card.text;
        const tagSpan = document.createElement("span");
        tagSpan.className = "verb-card-tag";
        tagSpan.textContent = card.glitched ? "TAP TO STABILIZE" : "";
        btn.appendChild(labelSpan);
        btn.appendChild(tagSpan);
        this.attachCardDragAndTap(btn, card.id);
        this.verbCardsContainer.appendChild(btn);
      }
      this.updateVerbCards(snap);
    }
    updateVerbCards(snap) {
      if (!snap.round) return;
      const magnetLv = snap.upgrades.temporalMagnet;
      const eraAligned = snap.selectedEra === snap.round.targetEra;
      for (const card of snap.round.cards) {
        const el = this.verbCardsContainer.querySelector(`[data-card-id="${card.id}"]`);
        if (!el) continue;
        const labelSpan = el.querySelector(".verb-card-label");
        const tagSpan = el.querySelector(".verb-card-tag");
        if (labelSpan) {
          labelSpan.textContent = card.glitched ? card.scrambledText : card.text;
        }
        if (tagSpan) {
          tagSpan.textContent = card.glitched ? "TAP TO STABILIZE" : "";
        }
        el.classList.toggle("glitched", card.glitched);
        el.classList.remove("magnet-pull-1", "magnet-pull-2", "magnet-pull-3");
        if (!card.glitched && card.isCorrect && magnetLv > 0 && eraAligned && !snap.round.resolved) {
          el.classList.add(`magnet-pull-${magnetLv}`);
        }
      }
    }
    attachCardDragAndTap(el, cardId) {
      let startX = 0;
      let startY = 0;
      let dragged = false;
      let pointerId = null;
      el.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        pointerId = e.pointerId;
        startX = e.clientX;
        startY = e.clientY;
        dragged = false;
        el.setPointerCapture(e.pointerId);
      });
      el.addEventListener("pointermove", (e) => {
        if (pointerId !== e.pointerId) return;
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (!dragged && Math.hypot(dx, dy) > 10) {
          dragged = true;
          el.classList.add("dragging");
        }
        if (dragged) {
          el.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`;
          const slotRect = this.verbSlot.getBoundingClientRect();
          const pad = 42;
          const over = e.clientX >= slotRect.left - pad && e.clientX <= slotRect.right + pad && e.clientY >= slotRect.top - pad && e.clientY <= slotRect.bottom + pad;
          this.verbSlot.classList.toggle("drop-hover", over);
        }
      });
      const finish = (e) => {
        if (pointerId !== e.pointerId) return;
        pointerId = null;
        el.classList.remove("dragging");
        el.style.transform = "";
        this.verbSlot.classList.remove("drop-hover");
        if (!dragged) {
          this.controller.selectCard(cardId);
        } else {
          const capRect = this.captionBar.getBoundingClientRect();
          const overCaption = e.clientX >= capRect.left - 24 && e.clientX <= capRect.right + 24 && e.clientY >= capRect.top - 36 && e.clientY <= capRect.bottom + 36;
          if (overCaption) {
            this.controller.selectCard(cardId);
          }
        }
      };
      el.addEventListener("pointerup", finish);
      el.addEventListener("pointercancel", finish);
    }
    renderUpgrades(snap) {
      const gLv = snap.upgrades.stabilizingGears;
      const mLv = snap.upgrades.temporalMagnet;
      const gMax = UPGRADE_COSTS.gears.length;
      const mMax = UPGRADE_COSTS.magnet.length;
      const gCost = gLv < gMax ? UPGRADE_COSTS.gears[gLv] : null;
      const mCost = mLv < mMax ? UPGRADE_COSTS.magnet[mLv] : null;
      const rCost = UPGRADE_COSTS.repair;
      this.upgradeList.innerHTML = `
      <div class="upgrade-item">
        <div class="upgrade-info">
          <p class="upgrade-title">Stabilizing Gears (Lv.${gLv}/${gMax})</p>
          <p class="upgrade-desc">Adds +1.5s grace window before static overload &amp; steadies temporal storms.</p>
        </div>
        <button class="brass-btn upgrade-buy" data-buy="gears" ${gCost === null || snap.shards < gCost ? "disabled" : ""}>
          ${gCost === null ? "MAX" : `${gCost} Shards`}
        </button>
      </div>
      <div class="upgrade-item">
        <div class="upgrade-info">
          <p class="upgrade-title">Temporal Magnet (Lv.${mLv}/${mMax})</p>
          <p class="upgrade-desc">Pulls the matching verb card toward the caption slot once the era lever is aligned.</p>
        </div>
        <button class="brass-btn upgrade-buy" data-buy="magnet" ${mCost === null || snap.shards < mCost ? "disabled" : ""}>
          ${mCost === null ? "MAX" : `${mCost} Shards`}
        </button>
      </div>
      <div class="upgrade-item">
        <div class="upgrade-info">
          <p class="upgrade-title">Chronometer Repair</p>
          <p class="upgrade-desc">Restores +1 Stability Heart (${snap.lives}/${snap.maxLives}).</p>
        </div>
        <button class="brass-btn upgrade-buy" data-buy="repair" ${snap.lives >= snap.maxLives || snap.shards < rCost ? "disabled" : ""}>
          ${snap.lives >= snap.maxLives ? "FULL" : `${rCost} Shards`}
        </button>
      </div>
    `;
      this.upgradeList.querySelectorAll("[data-buy]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const kind = btn.dataset.buy;
          this.controller.buyUpgrade(kind);
        });
      });
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sound = new SoundBank();
    void sound.preload();
    const controller = new GameController(sound);
    const scene = new ConsoleScene();
    scene.setController(controller);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1b1008",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        antialias: true
      },
      scene: [scene]
    });
    const syncVignetteLayout = () => {
      const vp = document.getElementById("vignette-viewport");
      if (!vp) return;
      const rect = vp.getBoundingClientRect();
      if (rect.width >= 40 && rect.height >= 40) {
        scene.updateVignetteRect(rect.left, rect.top, rect.width, rect.height);
      }
    };
    new ConsoleUI(controller, sound, syncVignetteLayout);
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      controller.pause();
    });
    game.canvas?.addEventListener("webglcontextrestored", () => {
      controller.resume();
      syncVignetteLayout();
    });
    window.game = {
      get state() {
        return controller.getState();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          controller.step(dt);
        }
      },
      pause() {
        controller.pause();
      },
      resume() {
        controller.resume();
      },
      startGame() {
        controller.startGame();
        requestAnimationFrame(syncVignetteLayout);
      },
      setEra(era) {
        controller.setEra(era, true);
      },
      selectCard(cardId) {
        controller.selectCard(cardId);
      },
      buyUpgrade(kind) {
        return controller.buyUpgrade(kind);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUFyQUNxbS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEvdmVyYnMudHMiLCAiLi4vc3JjL2VuZ2luZS9HYW1lQ29udHJvbGxlci50cyIsICIuLi9zcmMvc2NlbmVzL0NvbnNvbGVTY2VuZS50cyIsICIuLi9zcmMvdWkvQ29uc29sZVVJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTb3VuZEJhbmsgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IEdhbWVDb250cm9sbGVyIH0gZnJvbSAnLi9lbmdpbmUvR2FtZUNvbnRyb2xsZXInO1xuaW1wb3J0IHsgQ29uc29sZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQ29uc29sZVNjZW5lJztcbmltcG9ydCB7IENvbnNvbGVVSSB9IGZyb20gJy4vdWkvQ29uc29sZVVJJztcbmltcG9ydCB0eXBlIHsgRXJhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250cyBjaGVjayByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3Qgc291bmQgPSBuZXcgU291bmRCYW5rKCk7XG4gIHZvaWQgc291bmQucHJlbG9hZCgpO1xuXG4gIGNvbnN0IGNvbnRyb2xsZXIgPSBuZXcgR2FtZUNvbnRyb2xsZXIoc291bmQpO1xuICBjb25zdCBzY2VuZSA9IG5ldyBDb25zb2xlU2NlbmUoKTtcbiAgc2NlbmUuc2V0Q29udHJvbGxlcihjb250cm9sbGVyKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWIxMDA4JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICBjb25zdCBzeW5jVmlnbmV0dGVMYXlvdXQgPSAoKSA9PiB7XG4gICAgY29uc3QgdnAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmlnbmV0dGUtdmlld3BvcnQnKTtcbiAgICBpZiAoIXZwKSByZXR1cm47XG4gICAgY29uc3QgcmVjdCA9IHZwLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGlmIChyZWN0LndpZHRoID49IDQwICYmIHJlY3QuaGVpZ2h0ID49IDQwKSB7XG4gICAgICBzY2VuZS51cGRhdGVWaWduZXR0ZVJlY3QocmVjdC5sZWZ0LCByZWN0LnRvcCwgcmVjdC53aWR0aCwgcmVjdC5oZWlnaHQpO1xuICAgIH1cbiAgfTtcblxuICBuZXcgQ29uc29sZVVJKGNvbnRyb2xsZXIsIHNvdW5kLCBzeW5jVmlnbmV0dGVMYXlvdXQpO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIGNvbnRyb2xsZXIucGF1c2UoKTtcbiAgfSk7XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICBjb250cm9sbGVyLnJlc3VtZSgpO1xuICAgIHN5bmNWaWduZXR0ZUxheW91dCgpO1xuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBkZWJ1Zy90ZXN0IGhhbmRsZSBvbiB3aW5kb3cuZ2FtZVxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gY29udHJvbGxlci5nZXRTdGF0ZSgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvICgxIC8gNjApKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBjb250cm9sbGVyLnN0ZXAoZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBjb250cm9sbGVyLnBhdXNlKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBjb250cm9sbGVyLnJlc3VtZSgpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgY29udHJvbGxlci5zdGFydEdhbWUoKTtcbiAgICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShzeW5jVmlnbmV0dGVMYXlvdXQpO1xuICAgIH0sXG4gICAgc2V0RXJhKGVyYTogRXJhKSB7XG4gICAgICBjb250cm9sbGVyLnNldEVyYShlcmEsIHRydWUpO1xuICAgIH0sXG4gICAgc2VsZWN0Q2FyZChjYXJkSWQ6IHN0cmluZykge1xuICAgICAgY29udHJvbGxlci5zZWxlY3RDYXJkKGNhcmRJZCk7XG4gICAgfSxcbiAgICBidXlVcGdyYWRlKGtpbmQ6ICdnZWFycycgfCAnbWFnbmV0JyB8ICdyZXBhaXInKSB7XG4gICAgICByZXR1cm4gY29udHJvbGxlci5idXlVcGdyYWRlKGtpbmQpO1xuICAgIH0sXG4gIH07XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbyB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fY2xvY2t3b3JrLm1wMycsXG4gIGxldmVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9sZXZlcl9jbGljay53YXYnLFxuICBnZWFyOiAnYXNzZXRzL2F1ZGlvL3NmeF9nZWFyX3doaXIud2F2JyxcbiAgY29ycmVjdDogJ2Fzc2V0cy9hdWRpby9zZnhfY29ycmVjdC53YXYnLFxuICBzdGF0aWM6ICdhc3NldHMvYXVkaW8vc2Z4X3N0YXRpYy53YXYnLFxuICBzaGFyZDogJ2Fzc2V0cy9hdWRpby9zZnhfc2hhcmQud2F2JyxcbiAgZ2xpdGNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9nbGl0Y2gud2F2JyxcbiAgc3RhYmlsaXplOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFiaWxpemUud2F2JyxcbiAgdXBncmFkZTogJ2Fzc2V0cy9hdWRpby9zZnhfdXBncmFkZS53YXYnLFxuICBzdG9ybTogJ2Fzc2V0cy9hdWRpby9zZnhfc3Rvcm0ud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBTb3VuZEJhbmsge1xuICBwcml2YXRlIGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgbXV0ZVN0b3JhZ2VLZXk6ICdjbG9ja3dvcmtfdGVuc2VfdHVuZXJfbXV0ZScsXG4gICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgfSk7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoVFJBQ0tTKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBsb2FkIGVycm9ycyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheUxldmVyKHJhdGUgPSAxLjApOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2xldmVyJywgeyB2b2x1bWU6IDAuNywgcmF0ZSwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcGxheUdlYXIoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdnZWFyJywgeyB2b2x1bWU6IDAuNDgsIGppdHRlcjogMC4wOCB9KTtcbiAgfVxuXG4gIHBsYXlDb3JyZWN0KGNvbWJvID0gMSk6IHZvaWQge1xuICAgIGNvbnN0IHJhdGUgPSBNYXRoLm1pbigxLjI4LCAxICsgKGNvbWJvIC0gMSkgKiAwLjA1KTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NvcnJlY3QnLCB7IHZvbHVtZTogMC44LCByYXRlIH0pO1xuICB9XG5cbiAgcGxheVN0YXRpYygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3N0YXRpYycsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMSB9KTtcbiAgfVxuXG4gIHBsYXlTaGFyZCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NoYXJkJywgeyB2b2x1bWU6IDAuNiwgaml0dGVyOiAwLjA4IH0pO1xuICB9XG5cbiAgcGxheUdsaXRjaCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2dsaXRjaCcsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMSB9KTtcbiAgfVxuXG4gIHBsYXlTdGFiaWxpemUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzdGFiaWxpemUnLCB7IHZvbHVtZTogMC43LCBqaXR0ZXI6IDAuMDYgfSk7XG4gIH1cblxuICBwbGF5VXBncmFkZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VwZ3JhZGUnLCB7IHZvbHVtZTogMC44IH0pO1xuICB9XG5cbiAgcGxheVN0b3JtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc3Rvcm0nLCB7IHZvbHVtZTogMC42IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHR5cGUgeyBWZXJiUHJvbXB0IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVkVSQl9CQU5LOiBWZXJiUHJvbXB0W10gPSBbXG4gIC8vIFBPTkQgKyBPVFRFUiAoUmVndWxhciAmIElycmVndWxhcilcbiAge1xuICAgIGlkOiAnc3dpbScsXG4gICAgYmFzZVZlcmI6ICdzd2ltJyxcbiAgICBpc0lycmVndWxhcjogdHJ1ZSxcbiAgICBzY2VuZTogJ3BvbmQnLFxuICAgIGNoYXJhY3RlcjogJ290dGVyJyxcbiAgICBtb3Rpb246ICdzd2ltJyxcbiAgICBmb3JtczogeyBwYXN0OiAnc3dhbScsIHByZXNlbnQ6ICdzd2ltcycsIGZ1dHVyZTogJ3dpbGwgc3dpbScsIGRpc3RyYWN0b3I6ICdzd2ltbWVkJyB9LFxuICAgIHRlbXBsYXRlczoge1xuICAgICAgcGFzdDogeyBjdWU6ICdZZXN0ZXJkYXknLCBiZWZvcmU6ICdZZXN0ZXJkYXksIHRoZSBvdHRlciAnLCBhZnRlcjogJyBhY3Jvc3MgdGhlIHBvbmQuJyB9LFxuICAgICAgcHJlc2VudDogeyBjdWU6ICdSaWdodCBub3cnLCBiZWZvcmU6ICdSaWdodCBub3csIHRoZSBvdHRlciAnLCBhZnRlcjogJyBhY3Jvc3MgdGhlIHBvbmQuJyB9LFxuICAgICAgZnV0dXJlOiB7IGN1ZTogJ1RvbW9ycm93JywgYmVmb3JlOiAnVG9tb3Jyb3csIHRoZSBvdHRlciAnLCBhZnRlcjogJyBhY3Jvc3MgdGhlIHBvbmQuJyB9LFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2p1bXAnLFxuICAgIGJhc2VWZXJiOiAnanVtcCcsXG4gICAgaXNJcnJlZ3VsYXI6IGZhbHNlLFxuICAgIHNjZW5lOiAncG9uZCcsXG4gICAgY2hhcmFjdGVyOiAnb3R0ZXInLFxuICAgIG1vdGlvbjogJ2p1bXAnLFxuICAgIGZvcm1zOiB7IHBhc3Q6ICdqdW1wZWQnLCBwcmVzZW50OiAnanVtcHMnLCBmdXR1cmU6ICd3aWxsIGp1bXAnLCBkaXN0cmFjdG9yOiAnanVtcGluZycgfSxcbiAgICB0ZW1wbGF0ZXM6IHtcbiAgICAgIHBhc3Q6IHsgY3VlOiAnTGFzdCBtb3JuaW5nJywgYmVmb3JlOiAnTGFzdCBtb3JuaW5nLCB0aGUgb3R0ZXIgJywgYWZ0ZXI6ICcgb3ZlciB0aGUgbGlseSBwYWRzLicgfSxcbiAgICAgIHByZXNlbnQ6IHsgY3VlOiAnUmlnaHQgbm93JywgYmVmb3JlOiAnUmlnaHQgbm93LCB0aGUgb3R0ZXIgJywgYWZ0ZXI6ICcgb3ZlciB0aGUgbGlseSBwYWRzLicgfSxcbiAgICAgIGZ1dHVyZTogeyBjdWU6ICdTb29uJywgYmVmb3JlOiAnU29vbiwgdGhlIG90dGVyICcsIGFmdGVyOiAnIG92ZXIgdGhlIGxpbHkgcGFkcy4nIH0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2F0Y2gnLFxuICAgIGJhc2VWZXJiOiAnY2F0Y2gnLFxuICAgIGlzSXJyZWd1bGFyOiB0cnVlLFxuICAgIHNjZW5lOiAncG9uZCcsXG4gICAgY2hhcmFjdGVyOiAnb3R0ZXInLFxuICAgIG1vdGlvbjogJ3N3aW0nLFxuICAgIGZvcm1zOiB7IHBhc3Q6ICdjYXVnaHQnLCBwcmVzZW50OiAnY2F0Y2hlcycsIGZ1dHVyZTogJ3dpbGwgY2F0Y2gnLCBkaXN0cmFjdG9yOiAnY2F0Y2hlZCcgfSxcbiAgICB0ZW1wbGF0ZXM6IHtcbiAgICAgIHBhc3Q6IHsgY3VlOiAnWWVzdGVyZGF5JywgYmVmb3JlOiAnWWVzdGVyZGF5LCB0aGUgb3R0ZXIgJywgYWZ0ZXI6ICcgYSBzaGlueSBicmFzcyBnZWFyLicgfSxcbiAgICAgIHByZXNlbnQ6IHsgY3VlOiAnVG9kYXknLCBiZWZvcmU6ICdUb2RheSwgdGhlIG90dGVyICcsIGFmdGVyOiAnIGEgc2hpbnkgYnJhc3MgZ2Vhci4nIH0sXG4gICAgICBmdXR1cmU6IHsgY3VlOiAnVG9tb3Jyb3cnLCBiZWZvcmU6ICdUb21vcnJvdywgdGhlIG90dGVyICcsIGFmdGVyOiAnIGEgc2hpbnkgYnJhc3MgZ2Vhci4nIH0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3BsYXNoJyxcbiAgICBiYXNlVmVyYjogJ3NwbGFzaCcsXG4gICAgaXNJcnJlZ3VsYXI6IGZhbHNlLFxuICAgIHNjZW5lOiAncG9uZCcsXG4gICAgY2hhcmFjdGVyOiAnb3R0ZXInLFxuICAgIG1vdGlvbjogJ2p1bXAnLFxuICAgIGZvcm1zOiB7IHBhc3Q6ICdzcGxhc2hlZCcsIHByZXNlbnQ6ICdzcGxhc2hlcycsIGZ1dHVyZTogJ3dpbGwgc3BsYXNoJywgZGlzdHJhY3RvcjogJ3NwbGFzaGluZycgfSxcbiAgICB0ZW1wbGF0ZXM6IHtcbiAgICAgIHBhc3Q6IHsgY3VlOiAnRWFybGllcicsIGJlZm9yZTogJ0VhcmxpZXIsIHRoZSBvdHRlciAnLCBhZnRlcjogJyBiZXNpZGUgdGhlIHdpbmRtaWxsLicgfSxcbiAgICAgIHByZXNlbnQ6IHsgY3VlOiAnUmlnaHQgbm93JywgYmVmb3JlOiAnUmlnaHQgbm93LCB0aGUgb3R0ZXIgJywgYWZ0ZXI6ICcgYmVzaWRlIHRoZSB3aW5kbWlsbC4nIH0sXG4gICAgICBmdXR1cmU6IHsgY3VlOiAnTGF0ZXIgdG9kYXknLCBiZWZvcmU6ICdMYXRlciB0b2RheSwgdGhlIG90dGVyICcsIGFmdGVyOiAnIGJlc2lkZSB0aGUgd2luZG1pbGwuJyB9LFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZpbmQnLFxuICAgIGJhc2VWZXJiOiAnZmluZCcsXG4gICAgaXNJcnJlZ3VsYXI6IHRydWUsXG4gICAgc2NlbmU6ICdwb25kJyxcbiAgICBjaGFyYWN0ZXI6ICdvdHRlcicsXG4gICAgbW90aW9uOiAnc3dpbScsXG4gICAgZm9ybXM6IHsgcGFzdDogJ2ZvdW5kJywgcHJlc2VudDogJ2ZpbmRzJywgZnV0dXJlOiAnd2lsbCBmaW5kJywgZGlzdHJhY3RvcjogJ2ZpbmRlZCcgfSxcbiAgICB0ZW1wbGF0ZXM6IHtcbiAgICAgIHBhc3Q6IHsgY3VlOiAnTGFzdCB3ZWVrJywgYmVmb3JlOiAnTGFzdCB3ZWVrLCB0aGUgb3R0ZXIgJywgYWZ0ZXI6ICcgYSBnbG93aW5nIGNyeXN0YWwuJyB9LFxuICAgICAgcHJlc2VudDogeyBjdWU6ICdSaWdodCBub3cnLCBiZWZvcmU6ICdSaWdodCBub3csIHRoZSBvdHRlciAnLCBhZnRlcjogJyBhIGdsb3dpbmcgY3J5c3RhbC4nIH0sXG4gICAgICBmdXR1cmU6IHsgY3VlOiAnVG9tb3Jyb3cnLCBiZWZvcmU6ICdUb21vcnJvdywgdGhlIG90dGVyICcsIGFmdGVyOiAnIGEgZ2xvd2luZyBjcnlzdGFsLicgfSxcbiAgICB9LFxuICB9LFxuXG4gIC8vIFNLWVNISVAgKyBPV0xcbiAge1xuICAgIGlkOiAnZmx5JyxcbiAgICBiYXNlVmVyYjogJ2ZseScsXG4gICAgaXNJcnJlZ3VsYXI6IHRydWUsXG4gICAgc2NlbmU6ICdza3lzaGlwJyxcbiAgICBjaGFyYWN0ZXI6ICdvd2wnLFxuICAgIG1vdGlvbjogJ2ZseScsXG4gICAgZm9ybXM6IHsgcGFzdDogJ2ZsZXcnLCBwcmVzZW50OiAnZmxpZXMnLCBmdXR1cmU6ICd3aWxsIGZseScsIGRpc3RyYWN0b3I6ICdmbGllZCcgfSxcbiAgICB0ZW1wbGF0ZXM6IHtcbiAgICAgIHBhc3Q6IHsgY3VlOiAnWWVzdGVyZGF5JywgYmVmb3JlOiAnWWVzdGVyZGF5LCB0aGUgb3dsICcsIGFmdGVyOiAnIGFib3ZlIHRoZSBjbG9jayB0b3dlci4nIH0sXG4gICAgICBwcmVzZW50OiB7IGN1ZTogJ1JpZ2h0IG5vdycsIGJlZm9yZTogJ1JpZ2h0IG5vdywgdGhlIG93bCAnLCBhZnRlcjogJyBhYm92ZSB0aGUgY2xvY2sgdG93ZXIuJyB9LFxuICAgICAgZnV0dXJlOiB7IGN1ZTogJ1RvbW9ycm93JywgYmVmb3JlOiAnVG9tb3Jyb3csIHRoZSBvd2wgJywgYWZ0ZXI6ICcgYWJvdmUgdGhlIGNsb2NrIHRvd2VyLicgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdnbGlkZScsXG4gICAgYmFzZVZlcmI6ICdnbGlkZScsXG4gICAgaXNJcnJlZ3VsYXI6IGZhbHNlLFxuICAgIHNjZW5lOiAnc2t5c2hpcCcsXG4gICAgY2hhcmFjdGVyOiAnb3dsJyxcbiAgICBtb3Rpb246ICdmbHknLFxuICAgIGZvcm1zOiB7IHBhc3Q6ICdnbGlkZWQnLCBwcmVzZW50OiAnZ2xpZGVzJywgZnV0dXJlOiAnd2lsbCBnbGlkZScsIGRpc3RyYWN0b3I6ICdnbGlkaW5nJyB9LFxuICAgIHRlbXBsYXRlczoge1xuICAgICAgcGFzdDogeyBjdWU6ICdMYXN0IG5pZ2h0JywgYmVmb3JlOiAnTGFzdCBuaWdodCwgdGhlIG93bCAnLCBhZnRlcjogJyBwYXN0IHRoZSBob3QtYWlyIGJhbGxvb25zLicgfSxcbiAgICAgIHByZXNlbnQ6IHsgY3VlOiAnUmlnaHQgbm93JywgYmVmb3JlOiAnUmlnaHQgbm93LCB0aGUgb3dsICcsIGFmdGVyOiAnIHBhc3QgdGhlIGhvdC1haXIgYmFsbG9vbnMuJyB9LFxuICAgICAgZnV0dXJlOiB7IGN1ZTogJ05leHQgd2VlaycsIGJlZm9yZTogJ05leHQgd2VlaywgdGhlIG93bCAnLCBhZnRlcjogJyBwYXN0IHRoZSBob3QtYWlyIGJhbGxvb25zLicgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdicmluZycsXG4gICAgYmFzZVZlcmI6ICdicmluZycsXG4gICAgaXNJcnJlZ3VsYXI6IHRydWUsXG4gICAgc2NlbmU6ICdza3lzaGlwJyxcbiAgICBjaGFyYWN0ZXI6ICdvd2wnLFxuICAgIG1vdGlvbjogJ2ZseScsXG4gICAgZm9ybXM6IHsgcGFzdDogJ2Jyb3VnaHQnLCBwcmVzZW50OiAnYnJpbmdzJywgZnV0dXJlOiAnd2lsbCBicmluZycsIGRpc3RyYWN0b3I6ICdicmluZ2VkJyB9LFxuICAgIHRlbXBsYXRlczoge1xuICAgICAgcGFzdDogeyBjdWU6ICdZZXN0ZXJkYXknLCBiZWZvcmU6ICdZZXN0ZXJkYXksIHRoZSBvd2wgJywgYWZ0ZXI6ICcgdGhlIGJyYXNzIGFpcm1haWwgcG91Y2guJyB9LFxuICAgICAgcHJlc2VudDogeyBjdWU6ICdUb2RheScsIGJlZm9yZTogJ1RvZGF5LCB0aGUgb3dsICcsIGFmdGVyOiAnIHRoZSBicmFzcyBhaXJtYWlsIHBvdWNoLicgfSxcbiAgICAgIGZ1dHVyZTogeyBjdWU6ICdUb21vcnJvdycsIGJlZm9yZTogJ1RvbW9ycm93LCB0aGUgb3dsICcsIGFmdGVyOiAnIHRoZSBicmFzcyBhaXJtYWlsIHBvdWNoLicgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzb2FyJyxcbiAgICBiYXNlVmVyYjogJ3NvYXInLFxuICAgIGlzSXJyZWd1bGFyOiBmYWxzZSxcbiAgICBzY2VuZTogJ3NreXNoaXAnLFxuICAgIGNoYXJhY3RlcjogJ293bCcsXG4gICAgbW90aW9uOiAnZmx5JyxcbiAgICBmb3JtczogeyBwYXN0OiAnc29hcmVkJywgcHJlc2VudDogJ3NvYXJzJywgZnV0dXJlOiAnd2lsbCBzb2FyJywgZGlzdHJhY3RvcjogJ3NvYXJpbmcnIH0sXG4gICAgdGVtcGxhdGVzOiB7XG4gICAgICBwYXN0OiB7IGN1ZTogJ0VhcmxpZXInLCBiZWZvcmU6ICdFYXJsaWVyLCB0aGUgb3dsICcsIGFmdGVyOiAnIHRocm91Z2ggdGhlIHN1bmxpdCBjbG91ZHMuJyB9LFxuICAgICAgcHJlc2VudDogeyBjdWU6ICdSaWdodCBub3cnLCBiZWZvcmU6ICdSaWdodCBub3csIHRoZSBvd2wgJywgYWZ0ZXI6ICcgdGhyb3VnaCB0aGUgc3VubGl0IGNsb3Vkcy4nIH0sXG4gICAgICBmdXR1cmU6IHsgY3VlOiAnU29vbicsIGJlZm9yZTogJ1Nvb24sIHRoZSBvd2wgJywgYWZ0ZXI6ICcgdGhyb3VnaCB0aGUgc3VubGl0IGNsb3Vkcy4nIH0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2VlJyxcbiAgICBiYXNlVmVyYjogJ3NlZScsXG4gICAgaXNJcnJlZ3VsYXI6IHRydWUsXG4gICAgc2NlbmU6ICdza3lzaGlwJyxcbiAgICBjaGFyYWN0ZXI6ICdvd2wnLFxuICAgIG1vdGlvbjogJ2ZseScsXG4gICAgZm9ybXM6IHsgcGFzdDogJ3NhdycsIHByZXNlbnQ6ICdzZWVzJywgZnV0dXJlOiAnd2lsbCBzZWUnLCBkaXN0cmFjdG9yOiAnc2VlZCcgfSxcbiAgICB0ZW1wbGF0ZXM6IHtcbiAgICAgIHBhc3Q6IHsgY3VlOiAnWWVzdGVyZGF5JywgYmVmb3JlOiAnWWVzdGVyZGF5LCB0aGUgb3dsICcsIGFmdGVyOiAnIHR3byBnbGVhbWluZyBhaXJzaGlwcy4nIH0sXG4gICAgICBwcmVzZW50OiB7IGN1ZTogJ1JpZ2h0IG5vdycsIGJlZm9yZTogJ1JpZ2h0IG5vdywgdGhlIG93bCAnLCBhZnRlcjogJyB0d28gZ2xlYW1pbmcgYWlyc2hpcHMuJyB9LFxuICAgICAgZnV0dXJlOiB7IGN1ZTogJ1RvbW9ycm93JywgYmVmb3JlOiAnVG9tb3Jyb3csIHRoZSBvd2wgJywgYWZ0ZXI6ICcgdHdvIGdsZWFtaW5nIGFpcnNoaXBzLicgfSxcbiAgICB9LFxuICB9LFxuXG4gIC8vIExJQlJBUlkgKyBGT1hcbiAge1xuICAgIGlkOiAnd3JpdGUnLFxuICAgIGJhc2VWZXJiOiAnd3JpdGUnLFxuICAgIGlzSXJyZWd1bGFyOiB0cnVlLFxuICAgIHNjZW5lOiAnbGlicmFyeScsXG4gICAgY2hhcmFjdGVyOiAnZm94JyxcbiAgICBtb3Rpb246ICd3cml0ZScsXG4gICAgZm9ybXM6IHsgcGFzdDogJ3dyb3RlJywgcHJlc2VudDogJ3dyaXRlcycsIGZ1dHVyZTogJ3dpbGwgd3JpdGUnLCBkaXN0cmFjdG9yOiAnd3JpdGVkJyB9LFxuICAgIHRlbXBsYXRlczoge1xuICAgICAgcGFzdDogeyBjdWU6ICdZZXN0ZXJkYXknLCBiZWZvcmU6ICdZZXN0ZXJkYXksIHRoZSBmb3ggJywgYWZ0ZXI6ICcgaW4gdGhlIHN0YXIgam91cm5hbC4nIH0sXG4gICAgICBwcmVzZW50OiB7IGN1ZTogJ1JpZ2h0IG5vdycsIGJlZm9yZTogJ1JpZ2h0IG5vdywgdGhlIGZveCAnLCBhZnRlcjogJyBpbiB0aGUgc3RhciBqb3VybmFsLicgfSxcbiAgICAgIGZ1dHVyZTogeyBjdWU6ICdUb21vcnJvdycsIGJlZm9yZTogJ1RvbW9ycm93LCB0aGUgZm94ICcsIGFmdGVyOiAnIGluIHRoZSBzdGFyIGpvdXJuYWwuJyB9LFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2J1aWxkJyxcbiAgICBiYXNlVmVyYjogJ2J1aWxkJyxcbiAgICBpc0lycmVndWxhcjogdHJ1ZSxcbiAgICBzY2VuZTogJ2xpYnJhcnknLFxuICAgIGNoYXJhY3RlcjogJ2ZveCcsXG4gICAgbW90aW9uOiAnd3JpdGUnLFxuICAgIGZvcm1zOiB7IHBhc3Q6ICdidWlsdCcsIHByZXNlbnQ6ICdidWlsZHMnLCBmdXR1cmU6ICd3aWxsIGJ1aWxkJywgZGlzdHJhY3RvcjogJ2J1aWxkZWQnIH0sXG4gICAgdGVtcGxhdGVzOiB7XG4gICAgICBwYXN0OiB7IGN1ZTogJ0xhc3Qgd2VlaycsIGJlZm9yZTogJ0xhc3Qgd2VlaywgdGhlIGZveCAnLCBhZnRlcjogJyBhIHRpbnkgYnJhc3MgY29tcGFzcy4nIH0sXG4gICAgICBwcmVzZW50OiB7IGN1ZTogJ1JpZ2h0IG5vdycsIGJlZm9yZTogJ1JpZ2h0IG5vdywgdGhlIGZveCAnLCBhZnRlcjogJyBhIHRpbnkgYnJhc3MgY29tcGFzcy4nIH0sXG4gICAgICBmdXR1cmU6IHsgY3VlOiAnTmV4dCB3ZWVrJywgYmVmb3JlOiAnTmV4dCB3ZWVrLCB0aGUgZm94ICcsIGFmdGVyOiAnIGEgdGlueSBicmFzcyBjb21wYXNzLicgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdkcmF3JyxcbiAgICBiYXNlVmVyYjogJ2RyYXcnLFxuICAgIGlzSXJyZWd1bGFyOiB0cnVlLFxuICAgIHNjZW5lOiAnbGlicmFyeScsXG4gICAgY2hhcmFjdGVyOiAnZm94JyxcbiAgICBtb3Rpb246ICd3cml0ZScsXG4gICAgZm9ybXM6IHsgcGFzdDogJ2RyZXcnLCBwcmVzZW50OiAnZHJhd3MnLCBmdXR1cmU6ICd3aWxsIGRyYXcnLCBkaXN0cmFjdG9yOiAnZHJhd2VkJyB9LFxuICAgIHRlbXBsYXRlczoge1xuICAgICAgcGFzdDogeyBjdWU6ICdZZXN0ZXJkYXknLCBiZWZvcmU6ICdZZXN0ZXJkYXksIHRoZSBmb3ggJywgYWZ0ZXI6ICcgYSBjbG9ja3dvcmsgYmx1ZXByaW50LicgfSxcbiAgICAgIHByZXNlbnQ6IHsgY3VlOiAnVG9kYXknLCBiZWZvcmU6ICdUb2RheSwgdGhlIGZveCAnLCBhZnRlcjogJyBhIGNsb2Nrd29yayBibHVlcHJpbnQuJyB9LFxuICAgICAgZnV0dXJlOiB7IGN1ZTogJ1RvbW9ycm93JywgYmVmb3JlOiAnVG9tb3Jyb3csIHRoZSBmb3ggJywgYWZ0ZXI6ICcgYSBjbG9ja3dvcmsgYmx1ZXByaW50LicgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdpbnZlbnQnLFxuICAgIGJhc2VWZXJiOiAnaW52ZW50JyxcbiAgICBpc0lycmVndWxhcjogZmFsc2UsXG4gICAgc2NlbmU6ICdsaWJyYXJ5JyxcbiAgICBjaGFyYWN0ZXI6ICdmb3gnLFxuICAgIG1vdGlvbjogJ2RhbmNlJyxcbiAgICBmb3JtczogeyBwYXN0OiAnaW52ZW50ZWQnLCBwcmVzZW50OiAnaW52ZW50cycsIGZ1dHVyZTogJ3dpbGwgaW52ZW50JywgZGlzdHJhY3RvcjogJ2ludmVudGluZycgfSxcbiAgICB0ZW1wbGF0ZXM6IHtcbiAgICAgIHBhc3Q6IHsgY3VlOiAnTGFzdCBtb250aCcsIGJlZm9yZTogJ0xhc3QgbW9udGgsIHRoZSBmb3ggJywgYWZ0ZXI6ICcgYSBtdXNpY2FsIHBvY2tldCB3YXRjaC4nIH0sXG4gICAgICBwcmVzZW50OiB7IGN1ZTogJ1JpZ2h0IG5vdycsIGJlZm9yZTogJ1JpZ2h0IG5vdywgdGhlIGZveCAnLCBhZnRlcjogJyBhIG11c2ljYWwgcG9ja2V0IHdhdGNoLicgfSxcbiAgICAgIGZ1dHVyZTogeyBjdWU6ICdTb29uJywgYmVmb3JlOiAnU29vbiwgdGhlIGZveCAnLCBhZnRlcjogJyBhIG11c2ljYWwgcG9ja2V0IHdhdGNoLicgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYWtlJyxcbiAgICBiYXNlVmVyYjogJ21ha2UnLFxuICAgIGlzSXJyZWd1bGFyOiB0cnVlLFxuICAgIHNjZW5lOiAnbGlicmFyeScsXG4gICAgY2hhcmFjdGVyOiAnZm94JyxcbiAgICBtb3Rpb246ICd3cml0ZScsXG4gICAgZm9ybXM6IHsgcGFzdDogJ21hZGUnLCBwcmVzZW50OiAnbWFrZXMnLCBmdXR1cmU6ICd3aWxsIG1ha2UnLCBkaXN0cmFjdG9yOiAnbWFrZWQnIH0sXG4gICAgdGVtcGxhdGVzOiB7XG4gICAgICBwYXN0OiB7IGN1ZTogJ0VhcmxpZXInLCBiZWZvcmU6ICdFYXJsaWVyLCB0aGUgZm94ICcsIGFmdGVyOiAnIGEgZ2xvd2luZyBsYW50ZXJuLicgfSxcbiAgICAgIHByZXNlbnQ6IHsgY3VlOiAnUmlnaHQgbm93JywgYmVmb3JlOiAnUmlnaHQgbm93LCB0aGUgZm94ICcsIGFmdGVyOiAnIGEgZ2xvd2luZyBsYW50ZXJuLicgfSxcbiAgICAgIGZ1dHVyZTogeyBjdWU6ICdUb21vcnJvdycsIGJlZm9yZTogJ1RvbW9ycm93LCB0aGUgZm94ICcsIGFmdGVyOiAnIGEgZ2xvd2luZyBsYW50ZXJuLicgfSxcbiAgICB9LFxuICB9LFxuXG4gIC8vIE1FQURPVyArIENBVFxuICB7XG4gICAgaWQ6ICdydW4nLFxuICAgIGJhc2VWZXJiOiAncnVuJyxcbiAgICBpc0lycmVndWxhcjogdHJ1ZSxcbiAgICBzY2VuZTogJ21lYWRvdycsXG4gICAgY2hhcmFjdGVyOiAnY2F0JyxcbiAgICBtb3Rpb246ICdydW4nLFxuICAgIGZvcm1zOiB7IHBhc3Q6ICdyYW4nLCBwcmVzZW50OiAncnVucycsIGZ1dHVyZTogJ3dpbGwgcnVuJywgZGlzdHJhY3RvcjogJ3J1bm5lZCcgfSxcbiAgICB0ZW1wbGF0ZXM6IHtcbiAgICAgIHBhc3Q6IHsgY3VlOiAnWWVzdGVyZGF5JywgYmVmb3JlOiAnWWVzdGVyZGF5LCB0aGUgY2F0ICcsIGFmdGVyOiAnIGRvd24gdGhlIG1lYWRvdyB0cmFpbC4nIH0sXG4gICAgICBwcmVzZW50OiB7IGN1ZTogJ1JpZ2h0IG5vdycsIGJlZm9yZTogJ1JpZ2h0IG5vdywgdGhlIGNhdCAnLCBhZnRlcjogJyBkb3duIHRoZSBtZWFkb3cgdHJhaWwuJyB9LFxuICAgICAgZnV0dXJlOiB7IGN1ZTogJ1RvbW9ycm93JywgYmVmb3JlOiAnVG9tb3Jyb3csIHRoZSBjYXQgJywgYWZ0ZXI6ICcgZG93biB0aGUgbWVhZG93IHRyYWlsLicgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdkYW5jZScsXG4gICAgYmFzZVZlcmI6ICdkYW5jZScsXG4gICAgaXNJcnJlZ3VsYXI6IGZhbHNlLFxuICAgIHNjZW5lOiAnbWVhZG93JyxcbiAgICBjaGFyYWN0ZXI6ICdjYXQnLFxuICAgIG1vdGlvbjogJ2RhbmNlJyxcbiAgICBmb3JtczogeyBwYXN0OiAnZGFuY2VkJywgcHJlc2VudDogJ2RhbmNlcycsIGZ1dHVyZTogJ3dpbGwgZGFuY2UnLCBkaXN0cmFjdG9yOiAnZGFuY2luZycgfSxcbiAgICB0ZW1wbGF0ZXM6IHtcbiAgICAgIHBhc3Q6IHsgY3VlOiAnTGFzdCBldmVuaW5nJywgYmVmb3JlOiAnTGFzdCBldmVuaW5nLCB0aGUgY2F0ICcsIGFmdGVyOiAnIGFtb25nIHRoZSB3aWxkZmxvd2Vycy4nIH0sXG4gICAgICBwcmVzZW50OiB7IGN1ZTogJ1JpZ2h0IG5vdycsIGJlZm9yZTogJ1JpZ2h0IG5vdywgdGhlIGNhdCAnLCBhZnRlcjogJyBhbW9uZyB0aGUgd2lsZGZsb3dlcnMuJyB9LFxuICAgICAgZnV0dXJlOiB7IGN1ZTogJ1RvbW9ycm93JywgYmVmb3JlOiAnVG9tb3Jyb3csIHRoZSBjYXQgJywgYWZ0ZXI6ICcgYW1vbmcgdGhlIHdpbGRmbG93ZXJzLicgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzaW5nJyxcbiAgICBiYXNlVmVyYjogJ3NpbmcnLFxuICAgIGlzSXJyZWd1bGFyOiB0cnVlLFxuICAgIHNjZW5lOiAnbWVhZG93JyxcbiAgICBjaGFyYWN0ZXI6ICdjYXQnLFxuICAgIG1vdGlvbjogJ2RhbmNlJyxcbiAgICBmb3JtczogeyBwYXN0OiAnc2FuZycsIHByZXNlbnQ6ICdzaW5ncycsIGZ1dHVyZTogJ3dpbGwgc2luZycsIGRpc3RyYWN0b3I6ICdzaW5nZWQnIH0sXG4gICAgdGVtcGxhdGVzOiB7XG4gICAgICBwYXN0OiB7IGN1ZTogJ1llc3RlcmRheScsIGJlZm9yZTogJ1llc3RlcmRheSwgdGhlIGNhdCAnLCBhZnRlcjogJyBhIGNoZWVyZnVsIHRyYXZlbCBzb25nLicgfSxcbiAgICAgIHByZXNlbnQ6IHsgY3VlOiAnVG9kYXknLCBiZWZvcmU6ICdUb2RheSwgdGhlIGNhdCAnLCBhZnRlcjogJyBhIGNoZWVyZnVsIHRyYXZlbCBzb25nLicgfSxcbiAgICAgIGZ1dHVyZTogeyBjdWU6ICdTb29uJywgYmVmb3JlOiAnU29vbiwgdGhlIGNhdCAnLCBhZnRlcjogJyBhIGNoZWVyZnVsIHRyYXZlbCBzb25nLicgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjaGFzZScsXG4gICAgYmFzZVZlcmI6ICdjaGFzZScsXG4gICAgaXNJcnJlZ3VsYXI6IGZhbHNlLFxuICAgIHNjZW5lOiAnbWVhZG93JyxcbiAgICBjaGFyYWN0ZXI6ICdjYXQnLFxuICAgIG1vdGlvbjogJ3J1bicsXG4gICAgZm9ybXM6IHsgcGFzdDogJ2NoYXNlZCcsIHByZXNlbnQ6ICdjaGFzZXMnLCBmdXR1cmU6ICd3aWxsIGNoYXNlJywgZGlzdHJhY3RvcjogJ2NoYXNpbmcnIH0sXG4gICAgdGVtcGxhdGVzOiB7XG4gICAgICBwYXN0OiB7IGN1ZTogJ0VhcmxpZXInLCBiZWZvcmU6ICdFYXJsaWVyLCB0aGUgY2F0ICcsIGFmdGVyOiAnIGEgc3Bpbm5pbmcgcGFwZXIga2l0ZS4nIH0sXG4gICAgICBwcmVzZW50OiB7IGN1ZTogJ1JpZ2h0IG5vdycsIGJlZm9yZTogJ1JpZ2h0IG5vdywgdGhlIGNhdCAnLCBhZnRlcjogJyBhIHNwaW5uaW5nIHBhcGVyIGtpdGUuJyB9LFxuICAgICAgZnV0dXJlOiB7IGN1ZTogJ0xhdGVyIHRvZGF5JywgYmVmb3JlOiAnTGF0ZXIgdG9kYXksIHRoZSBjYXQgJywgYWZ0ZXI6ICcgYSBzcGlubmluZyBwYXBlciBraXRlLicgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdyaWRlJyxcbiAgICBiYXNlVmVyYjogJ3JpZGUnLFxuICAgIGlzSXJyZWd1bGFyOiB0cnVlLFxuICAgIHNjZW5lOiAnbWVhZG93JyxcbiAgICBjaGFyYWN0ZXI6ICdjYXQnLFxuICAgIG1vdGlvbjogJ3J1bicsXG4gICAgZm9ybXM6IHsgcGFzdDogJ3JvZGUnLCBwcmVzZW50OiAncmlkZXMnLCBmdXR1cmU6ICd3aWxsIHJpZGUnLCBkaXN0cmFjdG9yOiAncmlkZWQnIH0sXG4gICAgdGVtcGxhdGVzOiB7XG4gICAgICBwYXN0OiB7IGN1ZTogJ0xhc3Qgd2VlaycsIGJlZm9yZTogJ0xhc3Qgd2VlaywgdGhlIGNhdCAnLCBhZnRlcjogJyBhIGJyYXNzIHZlbG9jaXBlZGUuJyB9LFxuICAgICAgcHJlc2VudDogeyBjdWU6ICdSaWdodCBub3cnLCBiZWZvcmU6ICdSaWdodCBub3csIHRoZSBjYXQgJywgYWZ0ZXI6ICcgYSBicmFzcyB2ZWxvY2lwZWRlLicgfSxcbiAgICAgIGZ1dHVyZTogeyBjdWU6ICdOZXh0IHdlZWsnLCBiZWZvcmU6ICdOZXh0IHdlZWssIHRoZSBjYXQgJywgYWZ0ZXI6ICcgYSBicmFzcyB2ZWxvY2lwZWRlLicgfSxcbiAgICB9LFxuICB9LFxuXTtcbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFZFUkJfQkFOSyB9IGZyb20gJy4uL2RhdGEvdmVyYnMnO1xuaW1wb3J0IHR5cGUge1xuICBBY3RpdmVSb3VuZCxcbiAgQmFubmVyTWVzc2FnZSxcbiAgRXJhLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgVXBncmFkZUxldmVscyxcbiAgVmVyYkNhcmRNb2RlbCxcbiAgVmVyYlByb21wdCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHR5cGUgeyBTb3VuZEJhbmsgfSBmcm9tICcuLi9hdWRpbyc7XG5cbmV4cG9ydCBjb25zdCBVUEdSQURFX0NPU1RTID0ge1xuICBnZWFyczogWzE1LCAzMCwgNTBdLFxuICBtYWduZXQ6IFsyMCwgNDAsIDY1XSxcbiAgcmVwYWlyOiAyNSxcbn07XG5cbmNvbnN0IEVSQVM6IEVyYVtdID0gWydwYXN0JywgJ3ByZXNlbnQnLCAnZnV0dXJlJ107XG5jb25zdCBHTElUQ0hfQ0hBUlMgPSAnXHUwMEE0XHUwMEE3XHUwMEE1XHUwMEEyIyUqPyZAflx1MjIwNlx1MDNBOSc7XG5cbmV4cG9ydCBmdW5jdGlvbiBlcmFUb0xldmVyKGVyYTogRXJhKTogbnVtYmVyIHtcbiAgaWYgKGVyYSA9PT0gJ3Bhc3QnKSByZXR1cm4gMDtcbiAgaWYgKGVyYSA9PT0gJ3ByZXNlbnQnKSByZXR1cm4gMC41O1xuICByZXR1cm4gMTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGxldmVyVG9FcmEodmFsdWU6IG51bWJlcik6IEVyYSB7XG4gIGlmICh2YWx1ZSA8IDAuMzMpIHJldHVybiAncGFzdCc7XG4gIGlmICh2YWx1ZSA+IDAuNjcpIHJldHVybiAnZnV0dXJlJztcbiAgcmV0dXJuICdwcmVzZW50Jztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGVyYUxhYmVsKGVyYTogRXJhKTogc3RyaW5nIHtcbiAgaWYgKGVyYSA9PT0gJ3Bhc3QnKSByZXR1cm4gJ1lFU1RFUkRBWSc7XG4gIGlmIChlcmEgPT09ICdwcmVzZW50JykgcmV0dXJuICdSSUdIVCBOT1cnO1xuICByZXR1cm4gJ1RPTU9SUk9XJztcbn1cblxuZnVuY3Rpb24gc2NyYW1ibGVXb3JkKHdvcmQ6IHN0cmluZyk6IHN0cmluZyB7XG4gIGxldCBvdXQgPSAnJztcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCB3b3JkLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgY2ggPSB3b3JkW2ldO1xuICAgIGlmIChjaCA9PT0gJyAnKSB7XG4gICAgICBvdXQgKz0gJyAnO1xuICAgIH0gZWxzZSB7XG4gICAgICBvdXQgKz0gR0xJVENIX0NIQVJTW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIEdMSVRDSF9DSEFSUy5sZW5ndGgpXTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIG91dDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBDb250cm9sbGVyRXZlbnRzIHtcbiAgc3RhdGU6IChzbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QpID0+IHZvaWQ7XG4gIGNvcnJlY3Q6IChpbmZvOiB7IHNoYXJkc0Vhcm5lZDogbnVtYmVyOyBjb21ibzogbnVtYmVyOyBlcmE6IEVyYSB9KSA9PiB2b2lkO1xuICBtaXNtYXRjaDogKGluZm86IHsgcmVhc29uOiBzdHJpbmcgfSkgPT4gdm9pZDtcbiAgc3RhYmlsaXplOiAoY2FyZElkOiBzdHJpbmcpID0+IHZvaWQ7XG4gIHVwZ3JhZGU6IChraW5kOiBzdHJpbmcpID0+IHZvaWQ7XG4gIHN0b3JtUHVsc2U6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lQ29udHJvbGxlciBleHRlbmRzIEV2ZW50RW1pdHRlcjxDb250cm9sbGVyRXZlbnRzPiB7XG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgYmVzdFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzaGFyZHMgPSAwO1xuICBwcml2YXRlIGNvbWJvID0gMDtcbiAgcHJpdmF0ZSBiZXN0U3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWF4TGl2ZXMgPSAzO1xuICBwcml2YXRlIGVwb2NoID0gMTtcbiAgcHJpdmF0ZSByb3VuZEluRXBvY2ggPSAxO1xuICBwcml2YXRlIHJlYWRvbmx5IHJvdW5kc1BlckVwb2NoID0gNjtcbiAgcHJpdmF0ZSB0b3RhbFNvbHZlZCA9IDA7XG5cbiAgcHJpdmF0ZSBsZXZlclZhbHVlID0gMC41O1xuICBwcml2YXRlIGxldmVyVGFyZ2V0ID0gMC41O1xuICBwcml2YXRlIGxldmVyRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzZWxlY3RlZEVyYTogRXJhID0gJ3ByZXNlbnQnO1xuXG4gIHByaXZhdGUgc3RhdGljQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgZ3JhY2VSZW1haW5pbmcgPSAwO1xuICBwcml2YXRlIGdyYWNlTWF4ID0gNC41O1xuICBwcml2YXRlIHN0YXRpY01pc3Rha2VDb3VudCA9IDA7XG5cbiAgcHJpdmF0ZSB1cGdyYWRlczogVXBncmFkZUxldmVscyA9IHtcbiAgICBzdGFiaWxpemluZ0dlYXJzOiAwLFxuICAgIHRlbXBvcmFsTWFnbmV0OiAwLFxuICB9O1xuXG4gIHByaXZhdGUgcm91bmQ6IEFjdGl2ZVJvdW5kIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmFubmVyOiBCYW5uZXJNZXNzYWdlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmFubmVyVGltZXIgPSAwO1xuICBwcml2YXRlIG5leHRSb3VuZFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBnbGl0Y2hTY3JhbWJsZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzdG9ybVRpbWUgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgZGVjazogVmVyYlByb21wdFtdID0gW107XG4gIHByaXZhdGUgbGFzdFByb21wdElkID0gJyc7XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSBzb3VuZDogU291bmRCYW5rKSB7XG4gICAgc3VwZXIoKTtcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZVNhdmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPHsgYmVzdFNjb3JlPzogbnVtYmVyIH0+KCdjbG9ja3dvcmtfdGVuc2VfdHVuZXJfc2F2ZScsIHt9KTtcbiAgICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQuYmVzdFNjb3JlID09PSAnbnVtYmVyJykge1xuICAgICAgICB0aGlzLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuYmVzdFNjb3JlLCBzYXZlZC5iZXN0U2NvcmUpO1xuICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIHN0b3JhZ2UgZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0QmVzdFNjb3JlKCk6IHZvaWQge1xuICAgIHZvaWQgc2F2ZVN0YXRlKCdjbG9ja3dvcmtfdGVuc2VfdHVuZXJfc2F2ZScsIHsgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSB9KTtcbiAgfVxuXG4gIGdldE11bHRpcGxpZXIoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gTWF0aC5taW4oNSwgMSArIE1hdGguZmxvb3IodGhpcy5jb21ibyAvIDIpKTtcbiAgfVxuXG4gIGdldEdyYWNlRHVyYXRpb24oKTogbnVtYmVyIHtcbiAgICByZXR1cm4gNC41ICsgdGhpcy51cGdyYWRlcy5zdGFiaWxpemluZ0dlYXJzICogMS41O1xuICB9XG5cbiAgZ2V0U3RhdGUoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBiZXN0U2NvcmU6IHRoaXMuYmVzdFNjb3JlLFxuICAgICAgc2hhcmRzOiB0aGlzLnNoYXJkcyxcbiAgICAgIGNvbWJvOiB0aGlzLmNvbWJvLFxuICAgICAgbXVsdGlwbGllcjogdGhpcy5nZXRNdWx0aXBsaWVyKCksXG4gICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIG1heExpdmVzOiB0aGlzLm1heExpdmVzLFxuICAgICAgZXBvY2g6IHRoaXMuZXBvY2gsXG4gICAgICByb3VuZEluRXBvY2g6IHRoaXMucm91bmRJbkVwb2NoLFxuICAgICAgcm91bmRzUGVyRXBvY2g6IHRoaXMucm91bmRzUGVyRXBvY2gsXG4gICAgICB0b3RhbFNvbHZlZDogdGhpcy50b3RhbFNvbHZlZCxcbiAgICAgIGxldmVyVmFsdWU6IHRoaXMubGV2ZXJWYWx1ZSxcbiAgICAgIHNlbGVjdGVkRXJhOiB0aGlzLnNlbGVjdGVkRXJhLFxuICAgICAgc3RhdGljQWN0aXZlOiB0aGlzLnN0YXRpY0FjdGl2ZSxcbiAgICAgIGdyYWNlUmVtYWluaW5nOiB0aGlzLmdyYWNlUmVtYWluaW5nLFxuICAgICAgZ3JhY2VNYXg6IHRoaXMuZ3JhY2VNYXgsXG4gICAgICBzdG9ybUFjdGl2ZTogQm9vbGVhbih0aGlzLnJvdW5kPy5zdG9ybUFjdGl2ZSAmJiAhdGhpcy5yb3VuZD8ucmVzb2x2ZWQpLFxuICAgICAgdXBncmFkZXM6IHsgLi4udGhpcy51cGdyYWRlcyB9LFxuICAgICAgcm91bmQ6IHRoaXMucm91bmRcbiAgICAgICAgPyB7XG4gICAgICAgICAgICAuLi50aGlzLnJvdW5kLFxuICAgICAgICAgICAgY2FyZHM6IHRoaXMucm91bmQuY2FyZHMubWFwKChjKSA9PiAoeyAuLi5jIH0pKSxcbiAgICAgICAgICB9XG4gICAgICAgIDogbnVsbCxcbiAgICAgIGJhbm5lcjogdGhpcy5iYW5uZXIgPyB7IC4uLnRoaXMuYmFubmVyIH0gOiBudWxsLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGVyYTogdGhpcy5zZWxlY3RlZEVyYSxcbiAgICAgICAgbGV2ZXJWYWx1ZTogdGhpcy5sZXZlclZhbHVlLFxuICAgICAgICBjb21ibzogdGhpcy5jb21ibyxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIGVtaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVtaXQoJ3N0YXRlJywgdGhpcy5nZXRTdGF0ZSgpKTtcbiAgfVxuXG4gIHBhdXNlKCk6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgfVxuXG4gIHJlc3VtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICB9XG5cbiAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlHZWFyKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zaGFyZHMgPSAwO1xuICAgIHRoaXMuY29tYm8gPSAwO1xuICAgIHRoaXMuYmVzdFN0cmVhayA9IDA7XG4gICAgdGhpcy5saXZlcyA9IHRoaXMubWF4TGl2ZXM7XG4gICAgdGhpcy5lcG9jaCA9IDE7XG4gICAgdGhpcy5yb3VuZEluRXBvY2ggPSAxO1xuICAgIHRoaXMudG90YWxTb2x2ZWQgPSAwO1xuICAgIHRoaXMudXBncmFkZXMgPSB7IHN0YWJpbGl6aW5nR2VhcnM6IDAsIHRlbXBvcmFsTWFnbmV0OiAwIH07XG4gICAgdGhpcy5zdGF0aWNBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmdyYWNlUmVtYWluaW5nID0gMDtcbiAgICB0aGlzLmdyYWNlTWF4ID0gdGhpcy5nZXRHcmFjZUR1cmF0aW9uKCk7XG4gICAgdGhpcy5uZXh0Um91bmRUaW1lciA9IDA7XG4gICAgdGhpcy5sZXZlclZhbHVlID0gMC41O1xuICAgIHRoaXMubGV2ZXJUYXJnZXQgPSAwLjU7XG4gICAgdGhpcy5zZWxlY3RlZEVyYSA9ICdwcmVzZW50JztcbiAgICB0aGlzLmRlY2sgPSBbXTtcbiAgICB0aGlzLmJhbm5lciA9IHsgdGV4dDogJ01hdGNoIHRoZSBlcmEgbGV2ZXIgJiB2ZXJiIHRlbnNlIScsIHRvbmU6ICdpbmZvJyB9O1xuICAgIHRoaXMuYmFubmVyVGltZXIgPSAzLjA7XG4gICAgdGhpcy5zcGF3blJvdW5kKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Byb21wdCgpOiBWZXJiUHJvbXB0IHtcbiAgICBpZiAodGhpcy5kZWNrLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5kZWNrID0gWy4uLlZFUkJfQkFOS107XG4gICAgICAvLyBGaXNoZXItWWF0ZXMgc2h1ZmZsZVxuICAgICAgZm9yIChsZXQgaSA9IHRoaXMuZGVjay5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICAgICAgW3RoaXMuZGVja1tpXSwgdGhpcy5kZWNrW2pdXSA9IFt0aGlzLmRlY2tbal0sIHRoaXMuZGVja1tpXV07XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5kZWNrLmxlbmd0aCA+IDEgJiYgdGhpcy5kZWNrWzBdLmlkID09PSB0aGlzLmxhc3RQcm9tcHRJZCkge1xuICAgICAgICBbdGhpcy5kZWNrWzBdLCB0aGlzLmRlY2tbMV1dID0gW3RoaXMuZGVja1sxXSwgdGhpcy5kZWNrWzBdXTtcbiAgICAgIH1cbiAgICB9XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuZGVjay5zaGlmdCgpITtcbiAgICB0aGlzLmxhc3RQcm9tcHRJZCA9IG5leHQuaWQ7XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUm91bmQoKTogdm9pZCB7XG4gICAgY29uc3QgcHJvbXB0ID0gdGhpcy5kcmF3UHJvbXB0KCk7XG4gICAgLy8gUGljayBhIHRhcmdldCBlcmE7IGVuY291cmFnZSBtb3ZpbmcgdGhlIGxldmVyIG9uIGVhcmx5IHJvdW5kc1xuICAgIGxldCB0YXJnZXRFcmE6IEVyYTtcbiAgICBpZiAodGhpcy50b3RhbFNvbHZlZCA9PT0gMCkge1xuICAgICAgdGFyZ2V0RXJhID0gTWF0aC5yYW5kb20oKSA8IDAuNSA/ICdwYXN0JyA6ICdmdXR1cmUnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0YXJnZXRFcmEgPSBFUkFTW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIEVSQVMubGVuZ3RoKV07XG4gICAgfVxuXG4gICAgY29uc3QgcmF3Q2FyZHM6IEFycmF5PHsgdGV4dDogc3RyaW5nOyBlcmE6IEVyYSB8ICdkaXN0cmFjdG9yJyB9PiA9IFtcbiAgICAgIHsgdGV4dDogcHJvbXB0LmZvcm1zLnBhc3QsIGVyYTogJ3Bhc3QnIH0sXG4gICAgICB7IHRleHQ6IHByb21wdC5mb3Jtcy5wcmVzZW50LCBlcmE6ICdwcmVzZW50JyB9LFxuICAgICAgeyB0ZXh0OiBwcm9tcHQuZm9ybXMuZnV0dXJlLCBlcmE6ICdmdXR1cmUnIH0sXG4gICAgICB7IHRleHQ6IHByb21wdC5mb3Jtcy5kaXN0cmFjdG9yLCBlcmE6ICdkaXN0cmFjdG9yJyB9LFxuICAgIF07XG4gICAgLy8gU2h1ZmZsZSBjYXJkc1xuICAgIGZvciAobGV0IGkgPSByYXdDYXJkcy5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgICBbcmF3Q2FyZHNbaV0sIHJhd0NhcmRzW2pdXSA9IFtyYXdDYXJkc1tqXSwgcmF3Q2FyZHNbaV1dO1xuICAgIH1cblxuICAgIC8vIEdsaXRjaHkgcGFyYWRveCBjYXJkcyBhcHBlYXIgcGVyaW9kaWNhbGx5IHN0YXJ0aW5nIHJvdW5kIDMgKHRvdGFsU29sdmVkID49IDIpXG4gICAgY29uc3Qgc2hvdWxkR2xpdGNoID0gdGhpcy50b3RhbFNvbHZlZCA+PSAyICYmICh0aGlzLnRvdGFsU29sdmVkICUgMiA9PT0gMCB8fCB0aGlzLmVwb2NoID49IDIpO1xuICAgIGNvbnN0IGdsaXRjaENvdW50ID0gc2hvdWxkR2xpdGNoID8gKHRoaXMuZXBvY2ggPj0gMiAmJiBNYXRoLnJhbmRvbSgpIDwgMC40NSA/IDIgOiAxKSA6IDA7XG4gICAgY29uc3QgZ2xpdGNoSW5kaWNlcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICAgIHdoaWxlIChnbGl0Y2hJbmRpY2VzLnNpemUgPCBnbGl0Y2hDb3VudCkge1xuICAgICAgZ2xpdGNoSW5kaWNlcy5hZGQoTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcmF3Q2FyZHMubGVuZ3RoKSk7XG4gICAgfVxuXG4gICAgY29uc3QgY2FyZHM6IFZlcmJDYXJkTW9kZWxbXSA9IHJhd0NhcmRzLm1hcCgocmMsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgZ2xpdGNoZWQgPSBnbGl0Y2hJbmRpY2VzLmhhcyhpZHgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgaWQ6IGBjYXJkXyR7dGhpcy50b3RhbFNvbHZlZH1fJHtpZHh9YCxcbiAgICAgICAgdGV4dDogcmMudGV4dCxcbiAgICAgICAgZXJhOiByYy5lcmEsXG4gICAgICAgIGdsaXRjaGVkLFxuICAgICAgICBzY3JhbWJsZWRUZXh0OiBnbGl0Y2hlZCA/IHNjcmFtYmxlV29yZChyYy50ZXh0KSA6IHJjLnRleHQsXG4gICAgICAgIGlzQ29ycmVjdDogcmMuZXJhID09PSB0YXJnZXRFcmEsXG4gICAgICB9O1xuICAgIH0pO1xuXG4gICAgLy8gVGVtcG9yYWwgU3Rvcm0gcm9sbHMgaW4gZXZlcnkgNHRoIHJvdW5kIChzdGFydGluZyBhdCB0b3RhbFNvbHZlZCA9PT0gMylcbiAgICBjb25zdCBzdG9ybUFjdGl2ZSA9IHRoaXMudG90YWxTb2x2ZWQgPj0gMyAmJiB0aGlzLnRvdGFsU29sdmVkICUgNCA9PT0gMztcblxuICAgIHRoaXMucm91bmQgPSB7XG4gICAgICBwcm9tcHQsXG4gICAgICB0YXJnZXRFcmEsXG4gICAgICBjYXJkcyxcbiAgICAgIHN0b3JtQWN0aXZlLFxuICAgICAgcmVzb2x2ZWQ6IGZhbHNlLFxuICAgICAgc2xvdHRlZFRleHQ6IG51bGwsXG4gICAgICBzbG90dGVkU3RhdHVzOiAnZW1wdHknLFxuICAgIH07XG5cbiAgICB0aGlzLnN0YXRpY0FjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZ3JhY2VSZW1haW5pbmcgPSAwO1xuICAgIHRoaXMuc3RhdGljTWlzdGFrZUNvdW50ID0gMDtcbiAgICB0aGlzLnN0b3JtVGltZSA9IDA7XG5cbiAgICBpZiAoc3Rvcm1BY3RpdmUpIHtcbiAgICAgIHRoaXMuc291bmQucGxheVN0b3JtKCk7XG4gICAgICB0aGlzLmJhbm5lciA9IHsgdGV4dDogJ1RlbXBvcmFsIFN0b3JtISBIb2xkIHRoZSB0aW1lbGluZSBsZXZlciBzdGVhZHkhJywgdG9uZTogJ3N0b3JtJyB9O1xuICAgICAgdGhpcy5iYW5uZXJUaW1lciA9IDMuNTtcbiAgICAgIHRoaXMuZW1pdCgnc3Rvcm1QdWxzZScpO1xuICAgIH0gZWxzZSBpZiAoZ2xpdGNoQ291bnQgPiAwKSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlHbGl0Y2goKTtcbiAgICAgIHRoaXMuYmFubmVyID0geyB0ZXh0OiAnR2xpdGNoeSBQYXJhZG94ISBUYXAgc2NyYW1ibGVkIGNhcmRzIHRvIHN0YWJpbGl6ZSEnLCB0b25lOiAnaW5mbycgfTtcbiAgICAgIHRoaXMuYmFubmVyVGltZXIgPSAzLjA7XG4gICAgfVxuICB9XG5cbiAgc2V0TGV2ZXJEcmFnZ2luZyhkcmFnZ2luZzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubGV2ZXJEcmFnZ2luZyA9IGRyYWdnaW5nO1xuICAgIGlmICghZHJhZ2dpbmcpIHtcbiAgICAgIC8vIFNuYXAgY2xlYW5seSB0byBuZWFyZXN0IGVyYSBkZXRlbnRcbiAgICAgIGNvbnN0IGVyYSA9IGxldmVyVG9FcmEodGhpcy5sZXZlclZhbHVlKTtcbiAgICAgIHRoaXMubGV2ZXJUYXJnZXQgPSBlcmFUb0xldmVyKGVyYSk7XG4gICAgICB0aGlzLnVwZGF0ZVNlbGVjdGVkRXJhKGVyYSk7XG4gICAgfVxuICB9XG5cbiAgc2V0TGV2ZXJWYWx1ZSh2YWx1ZTogbnVtYmVyLCBmcm9tVXNlciA9IHRydWUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGlmIChmcm9tVXNlcikgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCB2YWx1ZSkpO1xuICAgIHRoaXMubGV2ZXJWYWx1ZSA9IGNsYW1wZWQ7XG4gICAgdGhpcy5sZXZlclRhcmdldCA9IGNsYW1wZWQ7XG4gICAgY29uc3QgZXJhID0gbGV2ZXJUb0VyYShjbGFtcGVkKTtcbiAgICB0aGlzLnVwZGF0ZVNlbGVjdGVkRXJhKGVyYSwgZnJvbVVzZXIpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBzZXRFcmEoZXJhOiBFcmEsIGZyb21Vc2VyID0gdHJ1ZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKGZyb21Vc2VyKSB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5sZXZlclRhcmdldCA9IGVyYVRvTGV2ZXIoZXJhKTtcbiAgICB0aGlzLmxldmVyVmFsdWUgPSB0aGlzLmxldmVyVGFyZ2V0O1xuICAgIHRoaXMudXBkYXRlU2VsZWN0ZWRFcmEoZXJhLCBmcm9tVXNlcik7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHN0ZXBFcmEoZGVsdGE6IC0xIHwgMSk6IHZvaWQge1xuICAgIGNvbnN0IGlkeCA9IEVSQVMuaW5kZXhPZih0aGlzLnNlbGVjdGVkRXJhKTtcbiAgICBjb25zdCBuZXh0SWR4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oRVJBUy5sZW5ndGggLSAxLCBpZHggKyBkZWx0YSkpO1xuICAgIGlmIChuZXh0SWR4ICE9PSBpZHgpIHtcbiAgICAgIHRoaXMuc2V0RXJhKEVSQVNbbmV4dElkeF0sIHRydWUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU2VsZWN0ZWRFcmEoZXJhOiBFcmEsIHBsYXlDbGljayA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgY2hhbmdlZCA9IGVyYSAhPT0gdGhpcy5zZWxlY3RlZEVyYTtcbiAgICB0aGlzLnNlbGVjdGVkRXJhID0gZXJhO1xuICAgIGlmIChjaGFuZ2VkICYmIHBsYXlDbGljaykge1xuICAgICAgY29uc3QgcmF0ZSA9IGVyYSA9PT0gJ3Bhc3QnID8gMC44OCA6IGVyYSA9PT0gJ3ByZXNlbnQnID8gMS4wIDogMS4xNTtcbiAgICAgIHRoaXMuc291bmQucGxheUxldmVyKHJhdGUpO1xuICAgIH1cbiAgICAvLyBJZiB0aGUgcGxheWVyIHdhcyBpbiBzdGF0aWMgc29sZWx5IGJlY2F1c2Ugb2YgYW4gZXJhIG1pc21hdGNoIGFuZCBqdXN0IGFsaWduZWQgaXQsIGdpdmUgZW5jb3VyYWdpbmcgZmVlZGJhY2tcbiAgICBpZiAodGhpcy5zdGF0aWNBY3RpdmUgJiYgdGhpcy5yb3VuZCAmJiBlcmEgPT09IHRoaXMucm91bmQudGFyZ2V0RXJhICYmIHRoaXMucm91bmQuc2xvdHRlZFN0YXR1cyA9PT0gJ2JhZCcpIHtcbiAgICAgIHRoaXMuYmFubmVyID0geyB0ZXh0OiBgRXJhIGFsaWduZWQgdG8gJHtlcmFMYWJlbChlcmEpfSEgTm93IHNsb3QgdGhlIG1hdGNoaW5nIHZlcmIhYCwgdG9uZTogJ2luZm8nIH07XG4gICAgICB0aGlzLmJhbm5lclRpbWVyID0gMi4yO1xuICAgIH1cbiAgfVxuXG4gIHNlbGVjdENhcmQoY2FyZElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5yb3VuZCB8fCB0aGlzLnJvdW5kLnJlc29sdmVkKSByZXR1cm47XG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgY29uc3QgY2FyZCA9IHRoaXMucm91bmQuY2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gY2FyZElkKTtcbiAgICBpZiAoIWNhcmQpIHJldHVybjtcblxuICAgIC8vIDEuIElmIGdsaXRjaGVkLCBzdGFiaWxpemUgaXQgZmlyc3QhXG4gICAgaWYgKGNhcmQuZ2xpdGNoZWQpIHtcbiAgICAgIGNhcmQuZ2xpdGNoZWQgPSBmYWxzZTtcbiAgICAgIGNhcmQuc2NyYW1ibGVkVGV4dCA9IGNhcmQudGV4dDtcbiAgICAgIHRoaXMuc2hhcmRzICs9IDI7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlTdGFiaWxpemUoKTtcbiAgICAgIHRoaXMuc291bmQucGxheVNoYXJkKCk7XG4gICAgICB0aGlzLmJhbm5lciA9IHsgdGV4dDogJ1BhcmFkb3ggc3RhYmlsaXplZCEgKzIgVGltZSBTaGFyZHMnLCB0b25lOiAnZ29vZCcgfTtcbiAgICAgIHRoaXMuYmFubmVyVGltZXIgPSAyLjA7XG4gICAgICB0aGlzLmVtaXQoJ3N0YWJpbGl6ZScsIGNhcmQuaWQpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBlcmFNYXRjaGVzID0gdGhpcy5zZWxlY3RlZEVyYSA9PT0gdGhpcy5yb3VuZC50YXJnZXRFcmE7XG4gICAgY29uc3QgdmVyYk1hdGNoZXMgPSBjYXJkLmVyYSA9PT0gdGhpcy5yb3VuZC50YXJnZXRFcmE7XG5cbiAgICBpZiAoZXJhTWF0Y2hlcyAmJiB2ZXJiTWF0Y2hlcykge1xuICAgICAgLy8gU1VDQ0VTUyFcbiAgICAgIHRoaXMucm91bmQucmVzb2x2ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5yb3VuZC5zbG90dGVkVGV4dCA9IGNhcmQudGV4dDtcbiAgICAgIHRoaXMucm91bmQuc2xvdHRlZFN0YXR1cyA9ICdvayc7XG4gICAgICB0aGlzLnN0YXRpY0FjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5ncmFjZVJlbWFpbmluZyA9IDA7XG5cbiAgICAgIHRoaXMuY29tYm8gKz0gMTtcbiAgICAgIGlmICh0aGlzLmNvbWJvID4gdGhpcy5iZXN0U3RyZWFrKSB0aGlzLmJlc3RTdHJlYWsgPSB0aGlzLmNvbWJvO1xuICAgICAgY29uc3QgbXVsdCA9IHRoaXMuZ2V0TXVsdGlwbGllcigpO1xuICAgICAgY29uc3QgYmFzZVBvaW50cyA9IHRoaXMucm91bmQucHJvbXB0LmlzSXJyZWd1bGFyID8gMTIwIDogMTAwO1xuICAgICAgY29uc3Qgc3Rvcm1Cb251cyA9IHRoaXMucm91bmQuc3Rvcm1BY3RpdmUgPyA1MCA6IDA7XG4gICAgICB0aGlzLnNjb3JlICs9IChiYXNlUG9pbnRzICsgc3Rvcm1Cb251cykgKiBtdWx0O1xuICAgICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgICB0aGlzLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICAgIHRoaXMucGVyc2lzdEJlc3RTY29yZSgpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBzaGFyZHNFYXJuZWQgPSA0ICsgbXVsdCAqIDIgKyAodGhpcy5yb3VuZC5zdG9ybUFjdGl2ZSA/IDQgOiAwKTtcbiAgICAgIHRoaXMuc2hhcmRzICs9IHNoYXJkc0Vhcm5lZDtcbiAgICAgIHRoaXMudG90YWxTb2x2ZWQgKz0gMTtcblxuICAgICAgdGhpcy5zb3VuZC5wbGF5Q29ycmVjdCh0aGlzLmNvbWJvKTtcbiAgICAgIHRoaXMuc291bmQucGxheVNoYXJkKCk7XG5cbiAgICAgIGNvbnN0IGVwb2NoQ29tcGxldGUgPSB0aGlzLnJvdW5kSW5FcG9jaCA+PSB0aGlzLnJvdW5kc1BlckVwb2NoO1xuICAgICAgaWYgKGVwb2NoQ29tcGxldGUpIHtcbiAgICAgICAgdGhpcy5zaGFyZHMgKz0gMTA7XG4gICAgICAgIHRoaXMuYmFubmVyID0ge1xuICAgICAgICAgIHRleHQ6IGBFcG9jaCAke3RoaXMuZXBvY2h9IFJlc3RvcmVkISArJHtzaGFyZHNFYXJuZWQgKyAxMH0gU2hhcmRzYCxcbiAgICAgICAgICB0b25lOiAnZ29vZCcsXG4gICAgICAgIH07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmJhbm5lciA9IHtcbiAgICAgICAgICB0ZXh0OiBgVGltZWxpbmUgUmVzdG9yZWQhICske3NoYXJkc0Vhcm5lZH0gU2hhcmRzICh4JHttdWx0fSlgLFxuICAgICAgICAgIHRvbmU6ICdnb29kJyxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYmFubmVyVGltZXIgPSAxLjY7XG4gICAgICB0aGlzLm5leHRSb3VuZFRpbWVyID0gMS4zNTtcblxuICAgICAgdGhpcy5lbWl0KCdjb3JyZWN0JywgeyBzaGFyZHNFYXJuZWQsIGNvbWJvOiB0aGlzLmNvbWJvLCBlcmE6IHRoaXMucm91bmQudGFyZ2V0RXJhIH0pO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBNSVNNQVRDSCAtPiBUcmlnZ2VyIFRlbXBvcmFsIFN0YXRpYyFcbiAgICB0aGlzLnJvdW5kLnNsb3R0ZWRUZXh0ID0gY2FyZC50ZXh0O1xuICAgIHRoaXMucm91bmQuc2xvdHRlZFN0YXR1cyA9ICdiYWQnO1xuICAgIHRoaXMuc291bmQucGxheVN0YXRpYygpO1xuXG4gICAgbGV0IHJlYXNvbiA9ICcnO1xuICAgIGlmICghZXJhTWF0Y2hlcyAmJiAhdmVyYk1hdGNoZXMpIHtcbiAgICAgIHJlYXNvbiA9IGBUZW1wb3JhbCBTdGF0aWMhIFNsaWRlIGxldmVyIHRvICR7ZXJhTGFiZWwodGhpcy5yb3VuZC50YXJnZXRFcmEpfSAmIHBpY2sgJHt0aGlzLnJvdW5kLnRhcmdldEVyYS50b1VwcGVyQ2FzZSgpfSB0ZW5zZSFgO1xuICAgIH0gZWxzZSBpZiAoIWVyYU1hdGNoZXMpIHtcbiAgICAgIHJlYXNvbiA9IGBFcmEgTWlzbWF0Y2ghIFNsaWRlIGxldmVyIHRvICR7ZXJhTGFiZWwodGhpcy5yb3VuZC50YXJnZXRFcmEpfSFgO1xuICAgIH0gZWxzZSB7XG4gICAgICByZWFzb24gPSBgVGVuc2UgTWlzbWF0Y2ghIFwiJHt0aGlzLnJvdW5kLnByb21wdC50ZW1wbGF0ZXNbdGhpcy5yb3VuZC50YXJnZXRFcmFdLmN1ZX1cIiBuZWVkcyAke3RoaXMucm91bmQudGFyZ2V0RXJhLnRvVXBwZXJDYXNlKCl9IHRlbnNlIWA7XG4gICAgfVxuXG4gICAgdGhpcy5iYW5uZXIgPSB7IHRleHQ6IHJlYXNvbiwgdG9uZTogJ3dhcm4nIH07XG4gICAgdGhpcy5iYW5uZXJUaW1lciA9IDMuMDtcblxuICAgIGlmICghdGhpcy5zdGF0aWNBY3RpdmUpIHtcbiAgICAgIHRoaXMuc3RhdGljQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMuZ3JhY2VNYXggPSB0aGlzLmdldEdyYWNlRHVyYXRpb24oKTtcbiAgICAgIHRoaXMuZ3JhY2VSZW1haW5pbmcgPSB0aGlzLmdyYWNlTWF4O1xuICAgICAgdGhpcy5zdGF0aWNNaXN0YWtlQ291bnQgPSAxO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXRpY01pc3Rha2VDb3VudCArPSAxO1xuICAgICAgLy8gU2Vjb25kIG1pc3Rha2UgZHVyaW5nIHN0YXRpYyB0cmltcyBleHRyYSBncmFjZSB0aW1lXG4gICAgICB0aGlzLmdyYWNlUmVtYWluaW5nID0gTWF0aC5tYXgoMC4yNSwgdGhpcy5ncmFjZVJlbWFpbmluZyAtIDEuNSk7XG4gICAgfVxuXG4gICAgdGhpcy5lbWl0KCdtaXNtYXRjaCcsIHsgcmVhc29uIH0pO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJTdGF0aWNQZW5hbHR5KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGljQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5ncmFjZVJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5jb21ibyA9IDA7XG4gICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICBpZiAodGhpcy5yb3VuZCkge1xuICAgICAgdGhpcy5yb3VuZC5zbG90dGVkVGV4dCA9IG51bGw7XG4gICAgICB0aGlzLnJvdW5kLnNsb3R0ZWRTdGF0dXMgPSAnZW1wdHknO1xuICAgIH1cbiAgICB0aGlzLnNvdW5kLnBsYXlTdGF0aWMoKTtcblxuICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuYmFubmVyID0gbnVsbDtcbiAgICAgIHRoaXMucGVyc2lzdEJlc3RTY29yZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJhbm5lciA9IHtcbiAgICAgICAgdGV4dDogYFN0YXRpYyBPdmVybG9hZCEgU3RhYmlsaXR5IC0xICgke3RoaXMubGl2ZXN9IGxlZnQpYCxcbiAgICAgICAgdG9uZTogJ3dhcm4nLFxuICAgICAgfTtcbiAgICAgIHRoaXMuYmFubmVyVGltZXIgPSAyLjY7XG4gICAgfVxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBidXlVcGdyYWRlKGtpbmQ6ICdnZWFycycgfCAnbWFnbmV0JyB8ICdyZXBhaXInKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICBpZiAoa2luZCA9PT0gJ2dlYXJzJykge1xuICAgICAgY29uc3QgbHYgPSB0aGlzLnVwZ3JhZGVzLnN0YWJpbGl6aW5nR2VhcnM7XG4gICAgICBpZiAobHYgPj0gVVBHUkFERV9DT1NUUy5nZWFycy5sZW5ndGgpIHJldHVybiBmYWxzZTtcbiAgICAgIGNvbnN0IGNvc3QgPSBVUEdSQURFX0NPU1RTLmdlYXJzW2x2XTtcbiAgICAgIGlmICh0aGlzLnNoYXJkcyA8IGNvc3QpIHJldHVybiBmYWxzZTtcbiAgICAgIHRoaXMuc2hhcmRzIC09IGNvc3Q7XG4gICAgICB0aGlzLnVwZ3JhZGVzLnN0YWJpbGl6aW5nR2VhcnMgKz0gMTtcbiAgICAgIHRoaXMuZ3JhY2VNYXggPSB0aGlzLmdldEdyYWNlRHVyYXRpb24oKTtcbiAgICAgIHRoaXMuc291bmQucGxheVVwZ3JhZGUoKTtcbiAgICAgIHRoaXMuYmFubmVyID0geyB0ZXh0OiBgU3RhYmlsaXppbmcgR2VhcnMgTHYuJHt0aGlzLnVwZ3JhZGVzLnN0YWJpbGl6aW5nR2VhcnN9IGluc3RhbGxlZCFgLCB0b25lOiAnZ29vZCcgfTtcbiAgICAgIHRoaXMuYmFubmVyVGltZXIgPSAyLjQ7XG4gICAgICB0aGlzLmVtaXQoJ3VwZ3JhZGUnLCAnZ2VhcnMnKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAoa2luZCA9PT0gJ21hZ25ldCcpIHtcbiAgICAgIGNvbnN0IGx2ID0gdGhpcy51cGdyYWRlcy50ZW1wb3JhbE1hZ25ldDtcbiAgICAgIGlmIChsdiA+PSBVUEdSQURFX0NPU1RTLm1hZ25ldC5sZW5ndGgpIHJldHVybiBmYWxzZTtcbiAgICAgIGNvbnN0IGNvc3QgPSBVUEdSQURFX0NPU1RTLm1hZ25ldFtsdl07XG4gICAgICBpZiAodGhpcy5zaGFyZHMgPCBjb3N0KSByZXR1cm4gZmFsc2U7XG4gICAgICB0aGlzLnNoYXJkcyAtPSBjb3N0O1xuICAgICAgdGhpcy51cGdyYWRlcy50ZW1wb3JhbE1hZ25ldCArPSAxO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VXBncmFkZSgpO1xuICAgICAgdGhpcy5iYW5uZXIgPSB7IHRleHQ6IGBUZW1wb3JhbCBNYWduZXQgTHYuJHt0aGlzLnVwZ3JhZGVzLnRlbXBvcmFsTWFnbmV0fSBvbmxpbmUhYCwgdG9uZTogJ2dvb2QnIH07XG4gICAgICB0aGlzLmJhbm5lclRpbWVyID0gMi40O1xuICAgICAgdGhpcy5lbWl0KCd1cGdyYWRlJywgJ21hZ25ldCcpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGlmIChraW5kID09PSAncmVwYWlyJykge1xuICAgICAgaWYgKHRoaXMubGl2ZXMgPj0gdGhpcy5tYXhMaXZlcykgcmV0dXJuIGZhbHNlO1xuICAgICAgaWYgKHRoaXMuc2hhcmRzIDwgVVBHUkFERV9DT1NUUy5yZXBhaXIpIHJldHVybiBmYWxzZTtcbiAgICAgIHRoaXMuc2hhcmRzIC09IFVQR1JBREVfQ09TVFMucmVwYWlyO1xuICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWluKHRoaXMubWF4TGl2ZXMsIHRoaXMubGl2ZXMgKyAxKTtcbiAgICAgIHRoaXMuc291bmQucGxheVVwZ3JhZGUoKTtcbiAgICAgIHRoaXMuYmFubmVyID0geyB0ZXh0OiAnQ2hyb25vbWV0ZXIgU3RhYmlsaXR5IFJlc3RvcmVkISArMSBIZWFydCcsIHRvbmU6ICdnb29kJyB9O1xuICAgICAgdGhpcy5iYW5uZXJUaW1lciA9IDIuNDtcbiAgICAgIHRoaXMuZW1pdCgndXBncmFkZScsICdyZXBhaXInKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBjYW5BZmZvcmRBbnlVcGdyYWRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGdMdiA9IHRoaXMudXBncmFkZXMuc3RhYmlsaXppbmdHZWFycztcbiAgICBjb25zdCBtTHYgPSB0aGlzLnVwZ3JhZGVzLnRlbXBvcmFsTWFnbmV0O1xuICAgIGlmIChnTHYgPCBVUEdSQURFX0NPU1RTLmdlYXJzLmxlbmd0aCAmJiB0aGlzLnNoYXJkcyA+PSBVUEdSQURFX0NPU1RTLmdlYXJzW2dMdl0pIHJldHVybiB0cnVlO1xuICAgIGlmIChtTHYgPCBVUEdSQURFX0NPU1RTLm1hZ25ldC5sZW5ndGggJiYgdGhpcy5zaGFyZHMgPj0gVVBHUkFERV9DT1NUUy5tYWduZXRbbUx2XSkgcmV0dXJuIHRydWU7XG4gICAgaWYgKHRoaXMubGl2ZXMgPCB0aGlzLm1heExpdmVzICYmIHRoaXMuc2hhcmRzID49IFVQR1JBREVfQ09TVFMucmVwYWlyKSByZXR1cm4gdHJ1ZTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQgfHwgZHQgPD0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKGR0LCAwLjEpO1xuICAgIGxldCBkaXJ0eSA9IGZhbHNlO1xuXG4gICAgLy8gU21vb3RobHkgc25hcCBsZXZlciB0b3dhcmQgdGFyZ2V0IHdoZW4gbm90IGRyYWdnaW5nXG4gICAgaWYgKCF0aGlzLmxldmVyRHJhZ2dpbmcgJiYgTWF0aC5hYnModGhpcy5sZXZlclZhbHVlIC0gdGhpcy5sZXZlclRhcmdldCkgPiAwLjAwMikge1xuICAgICAgdGhpcy5sZXZlclZhbHVlICs9ICh0aGlzLmxldmVyVGFyZ2V0IC0gdGhpcy5sZXZlclZhbHVlKSAqIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDE0KTtcbiAgICAgIGRpcnR5ID0gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKGRpcnR5KSB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEJhbm5lciBkZWNheVxuICAgIGlmICh0aGlzLmJhbm5lciAmJiB0aGlzLmJhbm5lclRpbWVyID4gMCkge1xuICAgICAgdGhpcy5iYW5uZXJUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy5iYW5uZXJUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuYmFubmVyID0gbnVsbDtcbiAgICAgICAgZGlydHkgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBlbmRpbmcgdHJhbnNpdGlvbiB0byBuZXh0IHJvdW5kXG4gICAgaWYgKHRoaXMubmV4dFJvdW5kVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLm5leHRSb3VuZFRpbWVyIC09IGNsYW1wZWREdDtcbiAgICAgIGlmICh0aGlzLm5leHRSb3VuZFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5uZXh0Um91bmRUaW1lciA9IDA7XG4gICAgICAgIGlmICh0aGlzLnJvdW5kSW5FcG9jaCA+PSB0aGlzLnJvdW5kc1BlckVwb2NoKSB7XG4gICAgICAgICAgdGhpcy5lcG9jaCArPSAxO1xuICAgICAgICAgIHRoaXMucm91bmRJbkVwb2NoID0gMTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnJvdW5kSW5FcG9jaCArPSAxO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3Bhd25Sb3VuZCgpO1xuICAgICAgICBkaXJ0eSA9IHRydWU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gR2xpdGNoeSBwYXJhZG94IGxldHRlciBzY3JhbWJsZSByZWZyZXNoXG4gICAgaWYgKHRoaXMucm91bmQgJiYgIXRoaXMucm91bmQucmVzb2x2ZWQgJiYgdGhpcy5yb3VuZC5jYXJkcy5zb21lKChjKSA9PiBjLmdsaXRjaGVkKSkge1xuICAgICAgdGhpcy5nbGl0Y2hTY3JhbWJsZVRpbWVyICs9IGNsYW1wZWREdDtcbiAgICAgIGlmICh0aGlzLmdsaXRjaFNjcmFtYmxlVGltZXIgPj0gMC4xNCkge1xuICAgICAgICB0aGlzLmdsaXRjaFNjcmFtYmxlVGltZXIgPSAwO1xuICAgICAgICBmb3IgKGNvbnN0IGNhcmQgb2YgdGhpcy5yb3VuZC5jYXJkcykge1xuICAgICAgICAgIGlmIChjYXJkLmdsaXRjaGVkKSB7XG4gICAgICAgICAgICBjYXJkLnNjcmFtYmxlZFRleHQgPSBzY3JhbWJsZVdvcmQoY2FyZC50ZXh0KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgZGlydHkgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFRlbXBvcmFsIFN0b3JtIGVycmF0aWMgbGV2ZXIgZHJpZnRcbiAgICBpZiAodGhpcy5yb3VuZCAmJiB0aGlzLnJvdW5kLnN0b3JtQWN0aXZlICYmICF0aGlzLnJvdW5kLnJlc29sdmVkICYmICF0aGlzLmxldmVyRHJhZ2dpbmcpIHtcbiAgICAgIHRoaXMuc3Rvcm1UaW1lICs9IGNsYW1wZWREdDtcbiAgICAgIGNvbnN0IGRhbXAgPSBNYXRoLm1heCgwLjI1LCAxIC0gdGhpcy51cGdyYWRlcy5zdGFiaWxpemluZ0dlYXJzICogMC4yNSk7XG4gICAgICBjb25zdCBkcmlmdCA9IE1hdGguc2luKHRoaXMuc3Rvcm1UaW1lICogMi40KSAqIDAuMjIgKiBkYW1wICogY2xhbXBlZER0O1xuICAgICAgdGhpcy5sZXZlclZhbHVlID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdGhpcy5sZXZlclZhbHVlICsgZHJpZnQpKTtcbiAgICAgIHRoaXMubGV2ZXJUYXJnZXQgPSB0aGlzLmxldmVyVmFsdWU7XG4gICAgICBjb25zdCBlcmEgPSBsZXZlclRvRXJhKHRoaXMubGV2ZXJWYWx1ZSk7XG4gICAgICBpZiAoZXJhICE9PSB0aGlzLnNlbGVjdGVkRXJhKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRFcmEgPSBlcmE7XG4gICAgICB9XG4gICAgICBkaXJ0eSA9IHRydWU7XG4gICAgfVxuXG4gICAgLy8gVGVtcG9yYWwgU3RhdGljIGdyYWNlIHdpbmRvdyBjb3VudGRvd25cbiAgICBpZiAodGhpcy5zdGF0aWNBY3RpdmUgJiYgdGhpcy5yb3VuZCAmJiAhdGhpcy5yb3VuZC5yZXNvbHZlZCkge1xuICAgICAgdGhpcy5ncmFjZVJlbWFpbmluZyAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy5ncmFjZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclN0YXRpY1BlbmFsdHkoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgZGlydHkgPSB0cnVlO1xuICAgIH1cblxuICAgIGlmIChkaXJ0eSkge1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7IEdhbWVDb250cm9sbGVyIH0gZnJvbSAnLi4vZW5naW5lL0dhbWVDb250cm9sbGVyJztcbmltcG9ydCB0eXBlIHsgQ2hhcmFjdGVySWQsIENoYXJhY3Rlck1vdGlvbiwgR2FtZVN0YXRlU25hcHNob3QsIFZpZ25ldHRlU2NlbmVJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIE1vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU2hhcmRCdXJzdCB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIENvbnNvbGVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgY29udHJvbGxlciE6IEdhbWVDb250cm9sbGVyO1xuICBwcml2YXRlIHdvcmtzaG9wQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2VhckdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHZpZ25ldHRlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB2aWduZXR0ZU1hc2tHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdmlnbmV0dGVCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjaGFyYWN0ZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZXJhT3ZlcmxheUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIHZpZ25ldHRlUmVjdCA9IHsgeDogMTYwLCB5OiA4MCwgd2lkdGg6IDgwMCwgaGVpZ2h0OiAyODAgfTtcbiAgcHJpdmF0ZSBjdXJyZW50U2NlbmVLZXk6IFZpZ25ldHRlU2NlbmVJZCA9ICdwb25kJztcbiAgcHJpdmF0ZSBjdXJyZW50Q2hhcktleTogQ2hhcmFjdGVySWQgPSAnb3R0ZXInO1xuICBwcml2YXRlIGN1cnJlbnRNb3Rpb246IENoYXJhY3Rlck1vdGlvbiA9ICdzd2ltJztcblxuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIGdlYXJBbmdsZSA9IDA7XG4gIHByaXZhdGUgY2VsZWJyYXRpb25UaW1lciA9IDA7XG4gIHByaXZhdGUgc3RhdGljRmxhc2hUaW1lciA9IDA7XG4gIHByaXZhdGUgbW90ZXM6IE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIHNoYXJkQnVyc3RzOiBTaGFyZEJ1cnN0W10gPSBbXTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgc3RhdGVIYW5kbGVyPzogKHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90KSA9PiB2b2lkO1xuICBwcml2YXRlIGNvcnJlY3RIYW5kbGVyPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBtaXNtYXRjaEhhbmRsZXI/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdDb25zb2xlU2NlbmUnKTtcbiAgfVxuXG4gIHNldENvbnRyb2xsZXIoY29udHJvbGxlcjogR2FtZUNvbnRyb2xsZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNvbnRyb2xsZXIgPSBjb250cm9sbGVyO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JnX3dvcmtzaG9wJywgJ2Fzc2V0cy9iZ193b3Jrc2hvcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZpZ25ldHRlX3BvbmQnLCAnYXNzZXRzL3ZpZ25ldHRlX3BvbmQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd2aWduZXR0ZV9za3lzaGlwJywgJ2Fzc2V0cy92aWduZXR0ZV9za3lzaGlwLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmlnbmV0dGVfbGlicmFyeScsICdhc3NldHMvdmlnbmV0dGVfbGlicmFyeS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZpZ25ldHRlX21lYWRvdycsICdhc3NldHMvdmlnbmV0dGVfbWVhZG93LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3ByaXRlX290dGVyJywgJ2Fzc2V0cy9zcHJpdGVfb3R0ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcHJpdGVfb3dsJywgJ2Fzc2V0cy9zcHJpdGVfb3dsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3ByaXRlX2ZveCcsICdhc3NldHMvc3ByaXRlX2ZveC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Nwcml0ZV9jYXQnLCAnYXNzZXRzL3Nwcml0ZV9jYXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcHJpdGVfc2hhcmQnLCAnYXNzZXRzL3Nwcml0ZV9zaGFyZC5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMuZ2VhckFuZ2xlID0gMDtcbiAgICB0aGlzLmNlbGVicmF0aW9uVGltZXIgPSAwO1xuICAgIHRoaXMuc3RhdGljRmxhc2hUaW1lciA9IDA7XG4gICAgdGhpcy5zaGFyZEJ1cnN0cyA9IFtdO1xuXG4gICAgLy8gMS4gQ296eSBTdGVhbXB1bmsgV29ya3Nob3AgQmFja2Ryb3BcbiAgICB0aGlzLndvcmtzaG9wQmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmdfd29ya3Nob3AnKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIDIuIERlY29yYXRpdmUgU3Bpbm5pbmcgQ29uc29sZSBHZWFycyAoYmVoaW5kIHZpZ25ldHRlIGZyYW1lKVxuICAgIHRoaXMuZ2VhckdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIDMuIFZpZ25ldHRlIENvbnRhaW5lciArIEdlb21ldHJ5IE1hc2tcbiAgICB0aGlzLnZpZ25ldHRlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMudmlnbmV0dGVCZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd2aWduZXR0ZV9wb25kJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5jaGFyYWN0ZXJTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3ByaXRlX290dGVyJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmVyYU92ZXJsYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy52aWduZXR0ZUNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy52aWduZXR0ZUJnLFxuICAgICAgdGhpcy5jaGFyYWN0ZXJTcHJpdGUsXG4gICAgICB0aGlzLmVyYU92ZXJsYXlHZngsXG4gICAgICB0aGlzLmZ4R2Z4LFxuICAgIF0pO1xuXG4gICAgdGhpcy52aWduZXR0ZU1hc2tHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudmlnbmV0dGVNYXNrR2Z4LnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNvbnN0IG1hc2sgPSB0aGlzLnZpZ25ldHRlTWFza0dmeC5jcmVhdGVHZW9tZXRyeU1hc2soKTtcbiAgICB0aGlzLnZpZ25ldHRlQ29udGFpbmVyLnNldE1hc2sobWFzayk7XG5cbiAgICAvLyBTZWVkIGFtYmllbnQgZXJhIG1vdGVzXG4gICAgdGhpcy5tb3RlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjg7IGkrKykge1xuICAgICAgdGhpcy5tb3Rlcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMDYsXG4gICAgICAgIHZ5OiAtMC4wMiAtIE1hdGgucmFuZG9tKCkgKiAwLjA0LFxuICAgICAgICBzaXplOiAyICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgICAgYWxwaGE6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC41NSxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEJpbmQgY29udHJvbGxlciBldmVudHNcbiAgICBpZiAodGhpcy5jb250cm9sbGVyKSB7XG4gICAgICB0aGlzLnN0YXRlSGFuZGxlciA9IChzbmFwKSA9PiB0aGlzLnN5bmNGcm9tU3RhdGUoc25hcCk7XG4gICAgICB0aGlzLmNvcnJlY3RIYW5kbGVyID0gKCkgPT4ge1xuICAgICAgICB0aGlzLmNlbGVicmF0aW9uVGltZXIgPSAxLjI7XG4gICAgICAgIHRoaXMuc3Bhd25TaGFyZEJ1cnN0KCk7XG4gICAgICB9O1xuICAgICAgdGhpcy5taXNtYXRjaEhhbmRsZXIgPSAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhdGljRmxhc2hUaW1lciA9IDAuNTU7XG4gICAgICB9O1xuICAgICAgdGhpcy5jb250cm9sbGVyLm9uKCdzdGF0ZScsIHRoaXMuc3RhdGVIYW5kbGVyKTtcbiAgICAgIHRoaXMuY29udHJvbGxlci5vbignY29ycmVjdCcsIHRoaXMuY29ycmVjdEhhbmRsZXIpO1xuICAgICAgdGhpcy5jb250cm9sbGVyLm9uKCdtaXNtYXRjaCcsIHRoaXMubWlzbWF0Y2hIYW5kbGVyKTtcbiAgICAgIHRoaXMuc3luY0Zyb21TdGF0ZSh0aGlzLmNvbnRyb2xsZXIuZ2V0U3RhdGUoKSk7XG4gICAgfVxuXG4gICAgLy8gUmVzcG9uc2l2ZSBsYXlvdXRcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB0aGlzLmxheW91dEFsbCgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5sYXlvdXRBbGwoKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICBpZiAodGhpcy5jb250cm9sbGVyKSB7XG4gICAgICAgIGlmICh0aGlzLnN0YXRlSGFuZGxlcikgdGhpcy5jb250cm9sbGVyLm9mZignc3RhdGUnLCB0aGlzLnN0YXRlSGFuZGxlcik7XG4gICAgICAgIGlmICh0aGlzLmNvcnJlY3RIYW5kbGVyKSB0aGlzLmNvbnRyb2xsZXIub2ZmKCdjb3JyZWN0JywgdGhpcy5jb3JyZWN0SGFuZGxlcik7XG4gICAgICAgIGlmICh0aGlzLm1pc21hdGNoSGFuZGxlcikgdGhpcy5jb250cm9sbGVyLm9mZignbWlzbWF0Y2gnLCB0aGlzLm1pc21hdGNoSGFuZGxlcik7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICB1cGRhdGVWaWduZXR0ZVJlY3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHdpZHRoIDwgNDAgfHwgaGVpZ2h0IDwgNDApIHJldHVybjtcbiAgICB0aGlzLnZpZ25ldHRlUmVjdCA9IHsgeCwgeSwgd2lkdGgsIGhlaWdodCB9O1xuICAgIHRoaXMubGF5b3V0VmlnbmV0dGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0QWxsKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGlmICh0aGlzLndvcmtzaG9wQmcpIHtcbiAgICAgIHRoaXMud29ya3Nob3BCZy5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpO1xuICAgICAgY29uc3Qgc2NhbGVYID0gdyAvIHRoaXMud29ya3Nob3BCZy53aWR0aDtcbiAgICAgIGNvbnN0IHNjYWxlWSA9IGggLyB0aGlzLndvcmtzaG9wQmcuaGVpZ2h0O1xuICAgICAgdGhpcy53b3Jrc2hvcEJnLnNldFNjYWxlKE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKSk7XG4gICAgfVxuXG4gICAgLy8gTWVhc3VyZSBET00gdmlnbmV0dGUgdmlld3BvcnQgaWYgdmlzaWJsZSwgZWxzZSBkZWZhdWx0IGNlbnRlcmVkIGZyYW1lXG4gICAgY29uc3QgdnAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmlnbmV0dGUtdmlld3BvcnQnKTtcbiAgICBpZiAodnApIHtcbiAgICAgIGNvbnN0IHJlY3QgPSB2cC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGlmIChyZWN0LndpZHRoID49IDYwICYmIHJlY3QuaGVpZ2h0ID49IDYwKSB7XG4gICAgICAgIHRoaXMudmlnbmV0dGVSZWN0ID0ge1xuICAgICAgICAgIHg6IHJlY3QubGVmdCxcbiAgICAgICAgICB5OiByZWN0LnRvcCxcbiAgICAgICAgICB3aWR0aDogcmVjdC53aWR0aCxcbiAgICAgICAgICBoZWlnaHQ6IHJlY3QuaGVpZ2h0LFxuICAgICAgICB9O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy52aWduZXR0ZVJlY3QgPSB7XG4gICAgICAgICAgeDogdyAqIDAuMTQsXG4gICAgICAgICAgeTogaCAqIDAuMTQsXG4gICAgICAgICAgd2lkdGg6IHcgKiAwLjcyLFxuICAgICAgICAgIGhlaWdodDogaCAqIDAuNDIsXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXRWaWduZXR0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRWaWduZXR0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudmlnbmV0dGVDb250YWluZXIgfHwgIXRoaXMudmlnbmV0dGVCZyB8fCAhdGhpcy52aWduZXR0ZU1hc2tHZngpIHJldHVybjtcbiAgICBjb25zdCB7IHgsIHksIHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMudmlnbmV0dGVSZWN0O1xuICAgIGNvbnN0IGN4ID0geCArIHdpZHRoIC8gMjtcbiAgICBjb25zdCBjeSA9IHkgKyBoZWlnaHQgLyAyO1xuXG4gICAgdGhpcy52aWduZXR0ZUNvbnRhaW5lci5zZXRQb3NpdGlvbihjeCwgY3kpO1xuXG4gICAgLy8gQ292ZXItZml0IHZpZ25ldHRlIGJhY2tncm91bmQgaW5zaWRlIHRoZSBicmFzcyBmcmFtZVxuICAgIGNvbnN0IGJnVGV4VyA9IHRoaXMudmlnbmV0dGVCZy53aWR0aCB8fCAyMDQ4O1xuICAgIGNvbnN0IGJnVGV4SCA9IHRoaXMudmlnbmV0dGVCZy5oZWlnaHQgfHwgMTAyNDtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgod2lkdGggLyBiZ1RleFcsIGhlaWdodCAvIGJnVGV4SCkgKiAxLjA0O1xuICAgIHRoaXMudmlnbmV0dGVCZy5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFNjYWxlIGNoYXJhY3RlciByZWxhdGl2ZSB0byB2aWduZXR0ZSBoZWlnaHRcbiAgICBjb25zdCBjaGFyVGV4SCA9IHRoaXMuY2hhcmFjdGVyU3ByaXRlLmhlaWdodCB8fCAzMjA7XG4gICAgY29uc3QgdGFyZ2V0Q2hhckggPSBNYXRoLm1pbihoZWlnaHQgKiAwLjU2LCAxNzUpO1xuICAgIHRoaXMuY2hhcmFjdGVyU3ByaXRlLnNldFNjYWxlKHRhcmdldENoYXJIIC8gY2hhclRleEgpO1xuXG4gICAgLy8gVXBkYXRlIG1hc2tcbiAgICB0aGlzLnZpZ25ldHRlTWFza0dmeC5jbGVhcigpO1xuICAgIHRoaXMudmlnbmV0dGVNYXNrR2Z4LmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgdGhpcy52aWduZXR0ZU1hc2tHZnguZmlsbFJvdW5kZWRSZWN0KHgsIHksIHdpZHRoLCBoZWlnaHQsIDE0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0Zyb21TdGF0ZShzbmFwOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGlmICghdGhpcy52aWduZXR0ZUJnIHx8ICF0aGlzLmNoYXJhY3RlclNwcml0ZSkgcmV0dXJuO1xuICAgIGlmIChzbmFwLnJvdW5kKSB7XG4gICAgICBjb25zdCB7IHNjZW5lLCBjaGFyYWN0ZXIsIG1vdGlvbiB9ID0gc25hcC5yb3VuZC5wcm9tcHQ7XG4gICAgICBpZiAoc2NlbmUgIT09IHRoaXMuY3VycmVudFNjZW5lS2V5KSB7XG4gICAgICAgIHRoaXMuY3VycmVudFNjZW5lS2V5ID0gc2NlbmU7XG4gICAgICAgIHRoaXMudmlnbmV0dGVCZy5zZXRUZXh0dXJlKGB2aWduZXR0ZV8ke3NjZW5lfWApO1xuICAgICAgICB0aGlzLmxheW91dFZpZ25ldHRlKCk7XG4gICAgICB9XG4gICAgICBpZiAoY2hhcmFjdGVyICE9PSB0aGlzLmN1cnJlbnRDaGFyS2V5KSB7XG4gICAgICAgIHRoaXMuY3VycmVudENoYXJLZXkgPSBjaGFyYWN0ZXI7XG4gICAgICAgIHRoaXMuY2hhcmFjdGVyU3ByaXRlLnNldFRleHR1cmUoYHNwcml0ZV8ke2NoYXJhY3Rlcn1gKTtcbiAgICAgICAgdGhpcy5sYXlvdXRWaWduZXR0ZSgpO1xuICAgICAgfVxuICAgICAgdGhpcy5jdXJyZW50TW90aW9uID0gbW90aW9uO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TaGFyZEJ1cnN0KCk6IHZvaWQge1xuICAgIGNvbnN0IHsgeCwgeSwgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy52aWduZXR0ZVJlY3Q7XG4gICAgY29uc3QgY3ggPSB4ICsgd2lkdGggLyAyO1xuICAgIGNvbnN0IGN5ID0geSArIGhlaWdodCAvIDI7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyA4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4zNTtcbiAgICAgIGNvbnN0IHNwZWVkID0gMTIwICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuaW1hZ2UoY3gsIGN5LCAnc3ByaXRlX3NoYXJkJykuc2V0U2NhbGUoMC4xNCkuc2V0RGVwdGgoMzApO1xuICAgICAgdGhpcy5zaGFyZEJ1cnN0cy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBzcCxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSA2MCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC43NSArIE1hdGgucmFuZG9tKCkgKiAwLjMsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBvdmVycmlkZSB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YU1zIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgaWYgKHRoaXMuY29udHJvbGxlcikge1xuICAgICAgdGhpcy5jb250cm9sbGVyLnN0ZXAoZHQpO1xuICAgIH1cblxuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmNvbnRyb2xsZXI/LmdldFN0YXRlKCk7XG4gICAgY29uc3QgbGV2ZXIgPSBzbmFwID8gc25hcC5sZXZlclZhbHVlIDogMC41O1xuICAgIGNvbnN0IHN0YXRpY0FjdGl2ZSA9IHNuYXAgPyBzbmFwLnN0YXRpY0FjdGl2ZSA6IGZhbHNlO1xuICAgIGNvbnN0IHN0b3JtQWN0aXZlID0gc25hcCA/IHNuYXAuc3Rvcm1BY3RpdmUgOiBmYWxzZTtcbiAgICBjb25zdCBnZWFyc0x2ID0gc25hcCA/IHNuYXAudXBncmFkZXMuc3RhYmlsaXppbmdHZWFycyA6IDA7XG4gICAgY29uc3QgY29tYm8gPSBzbmFwID8gc25hcC5jb21ibyA6IDA7XG5cbiAgICBpZiAodGhpcy5jZWxlYnJhdGlvblRpbWVyID4gMCkgdGhpcy5jZWxlYnJhdGlvblRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5jZWxlYnJhdGlvblRpbWVyIC0gZHQpO1xuICAgIGlmICh0aGlzLnN0YXRpY0ZsYXNoVGltZXIgPiAwKSB0aGlzLnN0YXRpY0ZsYXNoVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRpY0ZsYXNoVGltZXIgLSBkdCk7XG5cbiAgICAvLyBTcGluIGdlYXJzIGZhc3RlciB3aXRoIGNvbWJvICYgc3RhYmlsaXppbmcgZ2VhcnNcbiAgICBjb25zdCBnZWFyU3BlZWQgPSAoMC40NSArIGNvbWJvICogMC4xMiArIGdlYXJzTHYgKiAwLjI1ICsgKHN0b3JtQWN0aXZlID8gMS4yIDogMCkpICogKGxldmVyIDwgMC4zMyA/IC0xIDogMSk7XG4gICAgdGhpcy5nZWFyQW5nbGUgKz0gZHQgKiBnZWFyU3BlZWQ7XG4gICAgdGhpcy5kcmF3Q29uc29sZUdlYXJzKGdlYXJzTHYpO1xuXG4gICAgLy8gQW5pbWF0ZSBjaGFyYWN0ZXIgaW5zaWRlIHZpZ25ldHRlXG4gICAgdGhpcy5hbmltYXRlQ2hhcmFjdGVyKGxldmVyLCBzdGF0aWNBY3RpdmUsIHN0b3JtQWN0aXZlKTtcblxuICAgIC8vIERyYXcgc21vb3RoIGVyYSB2aXN1YWwgZmlsdGVyICYgcGFydGljbGVzXG4gICAgdGhpcy5kcmF3RXJhRmlsdGVyQW5kRlgoZHQsIGxldmVyLCBzdGF0aWNBY3RpdmUsIHN0b3JtQWN0aXZlKTtcblxuICAgIC8vIFVwZGF0ZSBmbHlpbmcgc2hhcmQgYnVyc3RzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2hhcmRCdXJzdHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLnNoYXJkQnVyc3RzW2ldO1xuICAgICAgYi5saWZlICs9IGR0O1xuICAgICAgYi5zcHJpdGUueCArPSBiLnZ4ICogZHQ7XG4gICAgICBiLnNwcml0ZS55ICs9IGIudnkgKiBkdDtcbiAgICAgIGIudnkgKz0gMjYwICogZHQ7XG4gICAgICBiLnNwcml0ZS5yb3RhdGlvbiArPSBkdCAqIDU7XG4gICAgICBjb25zdCB0ID0gYi5saWZlIC8gYi5tYXhMaWZlO1xuICAgICAgYi5zcHJpdGUuc2V0QWxwaGEoTWF0aC5tYXgoMCwgMSAtIHQpKTtcbiAgICAgIGIuc3ByaXRlLnNldFNjYWxlKDAuMTQgKiAoMSAtIHQgKiAwLjQ1KSk7XG4gICAgICBpZiAoYi5saWZlID49IGIubWF4TGlmZSkge1xuICAgICAgICBiLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuc2hhcmRCdXJzdHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvbnNvbGVHZWFycyhnZWFyc0x2OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5nZWFyR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGNvbnN0IGRyYXdHZWFyID0gKGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIHI6IG51bWJlciwgdGVldGg6IG51bWJlciwgYW5nbGU6IG51bWJlciwgY29sb3I6IG51bWJlciwgYWxwaGE6IG51bWJlcikgPT4ge1xuICAgICAgZy5saW5lU3R5bGUoMywgMHgzYjIxMDksIGFscGhhKTtcbiAgICAgIGcuZmlsbFN0eWxlKGNvbG9yLCBhbHBoYSk7XG4gICAgICBjb25zdCBwdHM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVtdID0gW107XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRlZXRoICogMjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSBhbmdsZSArIChpICogTWF0aC5QSSkgLyB0ZWV0aDtcbiAgICAgICAgY29uc3QgcmFkID0gaSAlIDIgPT09IDAgPyByICsgOSA6IHIgLSAyO1xuICAgICAgICBwdHMucHVzaCh7IHg6IGN4ICsgTWF0aC5jb3MoYSkgKiByYWQsIHk6IGN5ICsgTWF0aC5zaW4oYSkgKiByYWQgfSk7XG4gICAgICB9XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSBnLmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgIGcuZmlsbFBhdGgoKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICBnLmZpbGxTdHlsZSgweDJhMTYwNiwgYWxwaGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgciAqIDAuMzQpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhmM2QyODQsIGFscGhhICogMC43KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgciAqIDAuNjUpO1xuICAgIH07XG5cbiAgICAvLyBDb3JuZXIgZ2VhcnMgZnJhbWluZyB0aGUgd29ya3Nob3BcbiAgICBkcmF3R2Vhcig1NCwgaCAqIDAuMzIsIDQ2LCAxMiwgdGhpcy5nZWFyQW5nbGUsIDB4OWI2NjIyLCAwLjU1KTtcbiAgICBkcmF3R2VhcigxMTAsIGggKiAwLjQ0LCAzMCwgOCwgLXRoaXMuZ2VhckFuZ2xlICogMS40NSwgMHhjOTkyM2IsIDAuNSk7XG4gICAgZHJhd0dlYXIodyAtIDU0LCBoICogMC4zMiwgNDYsIDEyLCAtdGhpcy5nZWFyQW5nbGUsIDB4OWI2NjIyLCAwLjU1KTtcbiAgICBkcmF3R2Vhcih3IC0gMTEwLCBoICogMC40NCwgMzAsIDgsIHRoaXMuZ2VhckFuZ2xlICogMS40NSwgMHhjOTkyM2IsIDAuNSk7XG5cbiAgICAvLyBFeHRyYSBnbGVhbWluZyBzdGFiaWxpemluZyBnZWFycyBhcHBlYXIgYXMgcGxheWVyIHVwZ3JhZGVzIHRoZW0hXG4gICAgaWYgKGdlYXJzTHYgPj0gMSkge1xuICAgICAgZHJhd0dlYXIoNzAsIGggKiAwLjY4LCAzNCwgMTAsIHRoaXMuZ2VhckFuZ2xlICogMS4yLCAweGU4Yjk1NCwgMC43Mik7XG4gICAgfVxuICAgIGlmIChnZWFyc0x2ID49IDIpIHtcbiAgICAgIGRyYXdHZWFyKHcgLSA3MCwgaCAqIDAuNjgsIDM0LCAxMCwgLXRoaXMuZ2VhckFuZ2xlICogMS4yLCAweGU4Yjk1NCwgMC43Mik7XG4gICAgfVxuICAgIGlmIChnZWFyc0x2ID49IDMpIHtcbiAgICAgIGRyYXdHZWFyKHcgKiAwLjUsIDQ0LCAyOCwgMTAsIHRoaXMuZ2VhckFuZ2xlICogMS42LCAweDM4ZTBmNSwgMC41NSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhbmltYXRlQ2hhcmFjdGVyKGxldmVyOiBudW1iZXIsIHN0YXRpY0FjdGl2ZTogYm9vbGVhbiwgc3Rvcm1BY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBzcCA9IHRoaXMuY2hhcmFjdGVyU3ByaXRlO1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy52aWduZXR0ZVJlY3Q7XG4gICAgY29uc3QgdCA9IHRoaXMuZWxhcHNlZDtcblxuICAgIC8vIFNsaWdodCBwYXJhbGxheCBzaGlmdCBiYXNlZCBvbiBlcmEgbGV2ZXJcbiAgICBjb25zdCBlcmFTaGlmdFggPSAobGV2ZXIgLSAwLjUpICogd2lkdGggKiAwLjE0O1xuICAgIGxldCBveCA9IGVyYVNoaWZ0WDtcbiAgICBsZXQgb3kgPSBoZWlnaHQgKiAwLjE0O1xuICAgIGxldCByb3QgPSAwO1xuXG4gICAgc3dpdGNoICh0aGlzLmN1cnJlbnRNb3Rpb24pIHtcbiAgICAgIGNhc2UgJ3N3aW0nOlxuICAgICAgICBveCArPSBNYXRoLnNpbih0ICogMS4zKSAqIHdpZHRoICogMC4xNjtcbiAgICAgICAgb3kgKz0gTWF0aC5zaW4odCAqIDMuNCkgKiAxMCArIGhlaWdodCAqIDAuMDQ7XG4gICAgICAgIHJvdCA9IE1hdGguY29zKHQgKiAzLjQpICogMC4wODtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdmbHknOlxuICAgICAgICBveCArPSBNYXRoLnNpbih0ICogMS4xKSAqIHdpZHRoICogMC4yO1xuICAgICAgICBveSA9IC1oZWlnaHQgKiAwLjA4ICsgTWF0aC5zaW4odCAqIDIuOCkgKiAxNjtcbiAgICAgICAgcm90ID0gTWF0aC5jb3ModCAqIDEuMSkgKiAwLjA3O1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3J1bic6XG4gICAgICAgIG94ICs9IE1hdGguc2luKHQgKiAxLjgpICogd2lkdGggKiAwLjE4O1xuICAgICAgICBveSArPSAtTWF0aC5hYnMoTWF0aC5zaW4odCAqIDcuNSkpICogMTIgKyBoZWlnaHQgKiAwLjA2O1xuICAgICAgICByb3QgPSBNYXRoLnNpbih0ICogNy41KSAqIDAuMDU7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnanVtcCc6XG4gICAgICAgIG94ICs9IE1hdGguc2luKHQgKiAxLjQpICogd2lkdGggKiAwLjE0O1xuICAgICAgICBveSArPSAtTWF0aC5hYnMoTWF0aC5zaW4odCAqIDMuOCkpICogMjggKyBoZWlnaHQgKiAwLjA4O1xuICAgICAgICByb3QgPSAtTWF0aC5zaW4odCAqIDMuOCkgKiAwLjE7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnd3JpdGUnOlxuICAgICAgICBveCArPSBNYXRoLnNpbih0ICogMC45KSAqIHdpZHRoICogMC4wNTtcbiAgICAgICAgb3kgKz0gTWF0aC5zaW4odCAqIDQuMikgKiA0ICsgaGVpZ2h0ICogMC4wNjtcbiAgICAgICAgcm90ID0gTWF0aC5zaW4odCAqIDUuMikgKiAwLjA0O1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2RhbmNlJzpcbiAgICAgICAgb3ggKz0gTWF0aC5zaW4odCAqIDIuMikgKiB3aWR0aCAqIDAuMTtcbiAgICAgICAgb3kgKz0gLU1hdGguYWJzKE1hdGguc2luKHQgKiA1LjIpKSAqIDE0ICsgaGVpZ2h0ICogMC4wNjtcbiAgICAgICAgcm90ID0gTWF0aC5zaW4odCAqIDUuMikgKiAwLjE7XG4gICAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIC8vIENlbGVicmF0b3J5IGhvcCFcbiAgICBpZiAodGhpcy5jZWxlYnJhdGlvblRpbWVyID4gMCkge1xuICAgICAgb3kgLT0gTWF0aC5hYnMoTWF0aC5zaW4odGhpcy5jZWxlYnJhdGlvblRpbWVyICogMTIpKSAqIDI2O1xuICAgICAgcm90ICs9IE1hdGguc2luKHRoaXMuY2VsZWJyYXRpb25UaW1lciAqIDE2KSAqIDAuMTI7XG4gICAgfVxuXG4gICAgLy8gVGVtcG9yYWwgc3RhdGljIG9yIHN0b3JtIGppdHRlclxuICAgIGlmIChzdGF0aWNBY3RpdmUgfHwgdGhpcy5zdGF0aWNGbGFzaFRpbWVyID4gMCkge1xuICAgICAgb3ggKz0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTA7XG4gICAgICBveSArPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA2O1xuICAgIH0gZWxzZSBpZiAoc3Rvcm1BY3RpdmUpIHtcbiAgICAgIG94ICs9IE1hdGguc2luKHQgKiAxNCkgKiA0O1xuICAgIH1cblxuICAgIHNwLnNldFBvc2l0aW9uKG94LCBveSk7XG4gICAgc3Auc2V0Um90YXRpb24ocm90KTtcblxuICAgIC8vIFN1YnRsZSBlcmEgdGludCBvbiBjaGFyYWN0ZXIgKyBiYWNrZ3JvdW5kXG4gICAgaWYgKGxldmVyIDwgMC4zNSkge1xuICAgICAgLy8gWWVzdGVyZGF5OiB3YXJtIHNlcGlhIGFyY2hpdmFsIHRvbmVcbiAgICAgIHRoaXMudmlnbmV0dGVCZy5zZXRUaW50KDB4ZThjOTk2KTtcbiAgICAgIHNwLnNldFRpbnQoMHhmMmQ5YWYpO1xuICAgIH0gZWxzZSBpZiAobGV2ZXIgPiAwLjY1KSB7XG4gICAgICAvLyBUb21vcnJvdzogY29vbCBpcmlkZXNjZW50IGN5YW4tY2xvY2t3b3JrIHRpbnRcbiAgICAgIHRoaXMudmlnbmV0dGVCZy5zZXRUaW50KDB4OWJlOGZmKTtcbiAgICAgIHNwLnNldFRpbnQoMHhjN2Y1ZmYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBSaWdodCBOb3c6IHZpdmlkIHN0b3J5Ym9vayBjb2xvcnNcbiAgICAgIHRoaXMudmlnbmV0dGVCZy5jbGVhclRpbnQoKTtcbiAgICAgIHNwLmNsZWFyVGludCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0VyYUZpbHRlckFuZEZYKGR0OiBudW1iZXIsIGxldmVyOiBudW1iZXIsIHN0YXRpY0FjdGl2ZTogYm9vbGVhbiwgc3Rvcm1BY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5lcmFPdmVybGF5R2Z4O1xuICAgIGNvbnN0IGZ4ID0gdGhpcy5meEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgZnguY2xlYXIoKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnZpZ25ldHRlUmVjdC53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy52aWduZXR0ZVJlY3QuaGVpZ2h0O1xuICAgIGNvbnN0IGh3ID0gdyAvIDI7XG4gICAgY29uc3QgaGggPSBoIC8gMjtcblxuICAgIC8vIDEuIEVyYSBDb2xvciBXYXNoICYgU3R5bGl6ZWQgUHJvcHNcbiAgICBjb25zdCBwYXN0V2VpZ2h0ID0gTWF0aC5tYXgoMCwgKDAuNSAtIGxldmVyKSAqIDIpOyAgICAvLyAxIGF0IGxldmVyPTAsIDAgYXQgMC41K1xuICAgIGNvbnN0IGZ1dHVyZVdlaWdodCA9IE1hdGgubWF4KDAsIChsZXZlciAtIDAuNSkgKiAyKTsgIC8vIDEgYXQgbGV2ZXI9MSwgMCBhdCAwLjUtXG5cbiAgICBpZiAocGFzdFdlaWdodCA+IDAuMDIpIHtcbiAgICAgIC8vIFdhcm0gc2VwaWEvcGFyY2htZW50IHdhc2ggKyBhcmNoaXZhbCBzY2FuIGxpbmVzICsgYW50aXF1ZSBmcmFtZSBjb3JuZXIgYXJjc1xuICAgICAgZy5maWxsU3R5bGUoMHg3YTRiMTYsIDAuMzIgKiBwYXN0V2VpZ2h0KTtcbiAgICAgIGcuZmlsbFJlY3QoLWh3LCAtaGgsIHcsIGgpO1xuICAgICAgZy5saW5lU3R5bGUoMSwgMHhmM2QyODQsIDAuMjIgKiBwYXN0V2VpZ2h0KTtcbiAgICAgIGZvciAobGV0IHN5ID0gLWhoICsgMTQ7IHN5IDwgaGg7IHN5ICs9IDE4KSB7XG4gICAgICAgIGcubGluZUJldHdlZW4oLWh3LCBzeSwgaHcsIHN5KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoZnV0dXJlV2VpZ2h0ID4gMC4wMikge1xuICAgICAgLy8gQ29vbCBjeWFuL2lyaWRlc2NlbnQgY2xvY2t3b3JrIHdhc2ggKyBjb25jZW50cmljIGhvbG9ncmFwaGljIGNsb2Nrd29yayByaW5nc1xuICAgICAgZy5maWxsU3R5bGUoMHgwYzRhNmUsIDAuMjggKiBmdXR1cmVXZWlnaHQpO1xuICAgICAgZy5maWxsUmVjdCgtaHcsIC1oaCwgdywgaCk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4MzhlMGY1LCAwLjM1ICogZnV0dXJlV2VpZ2h0KTtcbiAgICAgIGNvbnN0IHIxID0gTWF0aC5taW4odywgaCkgKiAwLjM4O1xuICAgICAgZy5zdHJva2VDaXJjbGUoMCwgMCwgcjEpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoMCwgMCwgcjEgKiAwLjcyKTtcbiAgICAgIC8vIFJvdGF0aW5nIGN5YW4gY2xvY2t3b3JrIHRpY2tzXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IHRoaXMuZWxhcHNlZCAqIDAuNyArIChpICogTWF0aC5QSSkgLyA2O1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKFxuICAgICAgICAgIE1hdGguY29zKGEpICogKHIxICogMC45MiksXG4gICAgICAgICAgTWF0aC5zaW4oYSkgKiAocjEgKiAwLjkyKSxcbiAgICAgICAgICBNYXRoLmNvcyhhKSAqIChyMSAqIDEuMDQpLFxuICAgICAgICAgIE1hdGguc2luKGEpICogKHIxICogMS4wNClcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBBbWJpZW50IEVyYSBNb3RlcyAoZHVzdCBpbiBQYXN0LCBzdW5saXQgcG9sbGVuIGluIFByZXNlbnQsIGN5YW4gc3BhcmtzIGluIEZ1dHVyZSlcbiAgICBjb25zdCBtb3RlQ29sb3IgPSBwYXN0V2VpZ2h0ID4gMC4zNSA/IDB4ZjZkMDhiIDogZnV0dXJlV2VpZ2h0ID4gMC4zNSA/IDB4NWVmMmZmIDogMHhmZmY3YzI7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0ueCA9IChtLnggKyBtLnZ4ICogZHQgKyAxKSAlIDE7XG4gICAgICBtLnkgPSAobS55ICsgbS52eSAqIGR0ICsgMSkgJSAxO1xuICAgICAgY29uc3QgcHggPSAtaHcgKyBtLnggKiB3O1xuICAgICAgY29uc3QgcHkgPSAtaGggKyBtLnkgKiBoO1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMgKyBtLnBoYXNlKTtcbiAgICAgIGZ4LmZpbGxTdHlsZShtb3RlQ29sb3IsIG0uYWxwaGEgKiBwdWxzZSk7XG4gICAgICBmeC5maWxsQ2lyY2xlKHB4LCBweSwgbS5zaXplKTtcbiAgICB9XG5cbiAgICAvLyAzLiBUZW1wb3JhbCBTdG9ybSBndXN0cyAmIGFyY3NcbiAgICBpZiAoc3Rvcm1BY3RpdmUpIHtcbiAgICAgIGZ4LmxpbmVTdHlsZSgyLCAweDM4ZTBmNSwgMC40NSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgICAgICBjb25zdCB5MCA9IC1oaCArICgoaSAqIDUzICsgdGhpcy5lbGFwc2VkICogOTApICUgaCk7XG4gICAgICAgIGZ4LmxpbmVCZXR3ZWVuKC1odywgeTAsIGh3LCB5MCAtIDE4KTtcbiAgICAgIH1cbiAgICAgIGlmIChNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxOSkgPiAwLjg1KSB7XG4gICAgICAgIGZ4LmZpbGxTdHlsZSgweGUwZjJmZSwgMC4xNik7XG4gICAgICAgIGZ4LmZpbGxSZWN0KC1odywgLWhoLCB3LCBoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBUZW1wb3JhbCBTdGF0aWMgY3JhY2tsaW5nIG92ZXJsYXlcbiAgICBpZiAoc3RhdGljQWN0aXZlIHx8IHRoaXMuc3RhdGljRmxhc2hUaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IGludGVuc2l0eSA9IHN0YXRpY0FjdGl2ZSA/IDAuNDggOiB0aGlzLnN0YXRpY0ZsYXNoVGltZXI7XG4gICAgICBmeC5maWxsU3R5bGUoMHgyZTEwNjUsIDAuMiAqIGludGVuc2l0eSk7XG4gICAgICBmeC5maWxsUmVjdCgtaHcsIC1oaCwgdywgaCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgICAgY29uc3QgcnkgPSAtaGggKyBNYXRoLnJhbmRvbSgpICogaDtcbiAgICAgICAgY29uc3QgcmggPSAyICsgTWF0aC5yYW5kb20oKSAqIDY7XG4gICAgICAgIGNvbnN0IGNvbCA9IGkgJSAzID09PSAwID8gMHhmNDNmNWUgOiBpICUgMyA9PT0gMSA/IDB4ZDk0NmVmIDogMHhmZWYwOGE7XG4gICAgICAgIGZ4LmZpbGxTdHlsZShjb2wsIDAuNDUgKiBpbnRlbnNpdHkpO1xuICAgICAgICBmeC5maWxsUmVjdCgtaHcsIHJ5LCB3LCByaCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gQ2VsZWJyYXRvcnkgZ29sZGVuIGF1cmEgcmluZ1xuICAgIGlmICh0aGlzLmNlbGVicmF0aW9uVGltZXIgPiAwKSB7XG4gICAgICBjb25zdCBwID0gMSAtIHRoaXMuY2VsZWJyYXRpb25UaW1lciAvIDEuMjtcbiAgICAgIGZ4LmxpbmVTdHlsZSg0LCAweGZkZTA0NywgKDEgLSBwKSAqIDAuODUpO1xuICAgICAgZnguc3Ryb2tlQ2lyY2xlKDAsIDAsIDMwICsgcCAqIE1hdGgubWF4KHcsIGgpICogMC40NSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgZXJhTGFiZWwsIFVQR1JBREVfQ09TVFMsIHR5cGUgR2FtZUNvbnRyb2xsZXIgfSBmcm9tICcuLi9lbmdpbmUvR2FtZUNvbnRyb2xsZXInO1xuaW1wb3J0IHR5cGUgeyBTb3VuZEJhbmsgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IEVyYSwgR2FtZVN0YXRlU25hcHNob3QgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBDb25zb2xlVUkge1xuICBwcml2YXRlIGh1ZEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYmFyJykhO1xuICBwcml2YXRlIGNvbnNvbGVNYWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnNvbGUtbWFpbicpITtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBnYW1lb3Zlck92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB1cGdyYWRlRHJhd2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGUtZHJhd2VyJykhO1xuICBwcml2YXRlIHVwZ3JhZGVMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGUtbGlzdCcpITtcblxuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBodWRDb21ibyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY29tYm8nKSE7XG4gIHByaXZhdGUgaHVkQ29tYm9QaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jb21iby1waWxsJykhO1xuICBwcml2YXRlIGh1ZFNoYXJkcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2hhcmRzJykhO1xuICBwcml2YXRlIGh1ZEhlYXJ0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaGVhcnRzJykhO1xuICBwcml2YXRlIGh1ZEVwb2NoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1lcG9jaCcpITtcblxuICBwcml2YXRlIGVyYUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VyYS1iYWRnZScpITtcbiAgcHJpdmF0ZSBzdGF0dXNCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdHVzLWJhbm5lcicpITtcbiAgcHJpdmF0ZSBncmFjZUJhcldyYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3JhY2UtYmFyLXdyYXAnKSE7XG4gIHByaXZhdGUgZ3JhY2VCYXJGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dyYWNlLWJhci1maWxsJykhO1xuXG4gIHByaXZhdGUgY2FwdGlvbkJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXB0aW9uLWJhcicpITtcbiAgcHJpdmF0ZSBjYXB0aW9uQmVmb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NhcHRpb24tYmVmb3JlJykhO1xuICBwcml2YXRlIHZlcmJTbG90ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZlcmItc2xvdCcpITtcbiAgcHJpdmF0ZSBjYXB0aW9uQWZ0ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FwdGlvbi1hZnRlcicpITtcbiAgcHJpdmF0ZSB2ZXJiQ2FyZHNDb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmVyYi1jYXJkcycpITtcblxuICBwcml2YXRlIHRpbWVsaW5lQ29uc29sZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aW1lbGluZS1jb25zb2xlJykhO1xuICBwcml2YXRlIGxldmVyVHJhY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGV2ZXItdHJhY2snKSE7XG4gIHByaXZhdGUgbGV2ZXJLbm9iID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xldmVyLWtub2InKSE7XG4gIHByaXZhdGUgZXJhVGFicyA9IEFycmF5LmZyb20oZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5lcmEtdGFiJykpO1xuICBwcml2YXRlIGNvbnRyb2xzSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9scy1oaW50JykhO1xuXG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhO1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSE7XG4gIHByaXZhdGUgYnRuVXBncmFkZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXVwZ3JhZGVzJykhO1xuICBwcml2YXRlIGJ0bkNsb3NlVXBncmFkZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLXVwZ3JhZGVzJykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSE7XG5cbiAgcHJpdmF0ZSBnb1Njb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXNjb3JlJykhO1xuICBwcml2YXRlIGdvQmVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1iZXN0JykhO1xuICBwcml2YXRlIGdvU3RyZWFrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXN0cmVhaycpITtcblxuICBwcml2YXRlIHJlbmRlcmVkUm91bmRLZXkgPSAnJztcbiAgcHJpdmF0ZSBkcmFnZ2luZ0xldmVyUG9pbnRlcklkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBvbkxheW91dFN5bmM6ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgcHJpdmF0ZSBjb250cm9sbGVyOiBHYW1lQ29udHJvbGxlcixcbiAgICBwcml2YXRlIHNvdW5kOiBTb3VuZEJhbmssXG4gICAgb25MYXlvdXRTeW5jOiAoKSA9PiB2b2lkXG4gICkge1xuICAgIHRoaXMub25MYXlvdXRTeW5jID0gb25MYXlvdXRTeW5jO1xuICAgIHRoaXMudXBkYXRlRGV2aWNlSGludCgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuY29udHJvbGxlci5vbignc3RhdGUnLCAoc25hcCkgPT4gdGhpcy5yZW5kZXIoc25hcCkpO1xuICAgIHRoaXMucmVuZGVyKHRoaXMuY29udHJvbGxlci5nZXRTdGF0ZSgpKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRGV2aWNlSGludCgpOiB2b2lkIHtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICB0aGlzLmNvbnRyb2xzSGludC50ZXh0Q29udGVudCA9IGlzQ29hcnNlXG4gICAgICA/ICdTbGlkZSB0aGUgYnJhc3MgbGV2ZXIgdG8gbWF0Y2ggdGhlIGVyYSwgdGhlbiB0YXAgb3IgZHJhZyB0aGUgbWF0Y2hpbmcgdmVyYiBjYXJkISdcbiAgICAgIDogJ1NsaWRlIHRoZSBicmFzcyBsZXZlciAob3IgXHUyMTkwL1x1MjE5MiBrZXlzKSB0byBtYXRjaCB0aGUgZXJhLCB0aGVuIGNsaWNrIG9yIGRyYWcgdGhlIG1hdGNoaW5nIHZlcmIgY2FyZCEnO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIC8vIFN0YXJ0ICYgUmVzdGFydCBDVEFzXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY29udHJvbGxlci5zdGFydEdhbWUoKTtcbiAgICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLm9uTGF5b3V0U3luYygpKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNvbnRyb2xsZXIuc3RhcnRHYW1lKCk7XG4gICAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gdGhpcy5vbkxheW91dFN5bmMoKSk7XG4gICAgfSk7XG5cbiAgICAvLyBVcGdyYWRlcyBkcmF3ZXJcbiAgICB0aGlzLmJ0blVwZ3JhZGVzLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5TGV2ZXIoMS4wNSk7XG4gICAgICB0aGlzLnVwZ3JhZGVEcmF3ZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlbmRlclVwZ3JhZGVzKHRoaXMuY29udHJvbGxlci5nZXRTdGF0ZSgpKTtcbiAgICB9KTtcbiAgICB0aGlzLmJ0bkNsb3NlVXBncmFkZXMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlMZXZlcigwLjkyKTtcbiAgICAgIHRoaXMudXBncmFkZURyYXdlci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIC8vIE11dGUgdG9nZ2xlXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdTRlggT24nO1xuICAgIH0pO1xuXG4gICAgLy8gRXJhIHRhYnMgY2xpY2tcbiAgICBmb3IgKGNvbnN0IHRhYiBvZiB0aGlzLmVyYVRhYnMpIHtcbiAgICAgIHRhYi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgZXJhID0gdGFiLmRhdGFzZXQuZXJhIGFzIEVyYSB8IHVuZGVmaW5lZDtcbiAgICAgICAgaWYgKGVyYSkgdGhpcy5jb250cm9sbGVyLnNldEVyYShlcmEsIHRydWUpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gVGltZWxpbmUgTGV2ZXIgU2xpZGVyIERyYWdcbiAgICBjb25zdCB1cGRhdGVMZXZlckZyb21DbGllbnRYID0gKGNsaWVudFg6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMubGV2ZXJUcmFjay5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IHBhZCA9IDE4O1xuICAgICAgY29uc3QgdXNhYmxlID0gTWF0aC5tYXgoMSwgcmVjdC53aWR0aCAtIHBhZCAqIDIpO1xuICAgICAgY29uc3QgcmF0aW8gPSAoY2xpZW50WCAtIChyZWN0LmxlZnQgKyBwYWQpKSAvIHVzYWJsZTtcbiAgICAgIHRoaXMuY29udHJvbGxlci5zZXRMZXZlclZhbHVlKHJhdGlvLCB0cnVlKTtcbiAgICB9O1xuXG4gICAgdGhpcy5sZXZlclRyYWNrLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuZHJhZ2dpbmdMZXZlclBvaW50ZXJJZCA9IGUucG9pbnRlcklkO1xuICAgICAgdGhpcy5sZXZlclRyYWNrLnNldFBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICAgIHRoaXMuY29udHJvbGxlci5zZXRMZXZlckRyYWdnaW5nKHRydWUpO1xuICAgICAgdXBkYXRlTGV2ZXJGcm9tQ2xpZW50WChlLmNsaWVudFgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sZXZlclRyYWNrLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nTGV2ZXJQb2ludGVySWQgIT09IGUucG9pbnRlcklkKSByZXR1cm47XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB1cGRhdGVMZXZlckZyb21DbGllbnRYKGUuY2xpZW50WCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBlbmRMZXZlckRyYWcgPSAoZTogUG9pbnRlckV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5kcmFnZ2luZ0xldmVyUG9pbnRlcklkICE9PSBlLnBvaW50ZXJJZCkgcmV0dXJuO1xuICAgICAgdGhpcy5kcmFnZ2luZ0xldmVyUG9pbnRlcklkID0gbnVsbDtcbiAgICAgIHRoaXMuY29udHJvbGxlci5zZXRMZXZlckRyYWdnaW5nKGZhbHNlKTtcbiAgICB9O1xuICAgIHRoaXMubGV2ZXJUcmFjay5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmRMZXZlckRyYWcpO1xuICAgIHRoaXMubGV2ZXJUcmFjay5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kTGV2ZXJEcmFnKTtcblxuICAgIC8vIEtleWJvYXJkIGNvbnRyb2xzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgY29uc3Qgc25hcCA9IHRoaXMuY29udHJvbGxlci5nZXRTdGF0ZSgpO1xuICAgICAgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuY29udHJvbGxlci5zdGFydEdhbWUoKTtcbiAgICAgICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHRoaXMub25MYXlvdXRTeW5jKCkpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdnYW1lb3ZlcicgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5jb250cm9sbGVyLnN0YXJ0R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBpZiAoZS5rZXkgPT09ICdBcnJvd0xlZnQnIHx8IGUua2V5ID09PSAnYScgfHwgZS5rZXkgPT09ICdBJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuY29udHJvbGxlci5zdGVwRXJhKC0xKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmtleSA9PT0gJ2QnIHx8IGUua2V5ID09PSAnRCcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmNvbnRyb2xsZXIuc3RlcEVyYSgxKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcxJykge1xuICAgICAgICB0aGlzLmNvbnRyb2xsZXIuc2V0RXJhKCdwYXN0JywgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMicpIHtcbiAgICAgICAgdGhpcy5jb250cm9sbGVyLnNldEVyYSgncHJlc2VudCcsIHRydWUpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJzMnKSB7XG4gICAgICAgIHRoaXMuY29udHJvbGxlci5zZXRFcmEoJ2Z1dHVyZScsIHRydWUpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgdGhpcy51cGdyYWRlRHJhd2VyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHtcbiAgICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLm9uTGF5b3V0U3luYygpKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgLy8gU2NyZWVuIHZpc2liaWxpdHlcbiAgICBjb25zdCBpc1RpdGxlID0gc25hcC5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICBjb25zdCBpc0dhbWVPdmVyID0gc25hcC5zY3JlZW4gPT09ICdnYW1lb3Zlcic7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzR2FtZU92ZXIpO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuICAgIHRoaXMuY29uc29sZU1haW4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG5cbiAgICBpZiAoaXNHYW1lT3Zlcikge1xuICAgICAgdGhpcy51cGdyYWRlRHJhd2VyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5nb1Njb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuc2NvcmUpO1xuICAgICAgdGhpcy5nb0Jlc3QudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5iZXN0U2NvcmUpO1xuICAgICAgdGhpcy5nb1N0cmVhay50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLmJlc3RTdHJlYWspO1xuICAgIH1cblxuICAgIGlmICghaXNQbGF5aW5nICYmICFpc0dhbWVPdmVyKSByZXR1cm47XG5cbiAgICAvLyBTeW5jIFBoYXNlciB2aWduZXR0ZSB2aWV3cG9ydCBhZnRlciBzaG93aW5nIGNvbnNvbGVcbiAgICBpZiAoaXNQbGF5aW5nKSB7XG4gICAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gdGhpcy5vbkxheW91dFN5bmMoKSk7XG4gICAgfVxuXG4gICAgLy8gSFVEIFN0YXRzXG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnNjb3JlKTtcbiAgICB0aGlzLmh1ZENvbWJvLnRleHRDb250ZW50ID0gYHgke3NuYXAubXVsdGlwbGllcn1gO1xuICAgIHRoaXMuaHVkQ29tYm9QaWxsLmNsYXNzTGlzdC50b2dnbGUoJ2hvdCcsIHNuYXAubXVsdGlwbGllciA+PSAzKTtcbiAgICB0aGlzLmh1ZFNoYXJkcy50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnNoYXJkcyk7XG4gICAgdGhpcy5odWRFcG9jaC50ZXh0Q29udGVudCA9IGAke3NuYXAuZXBvY2h9IFx1MDBCNyAke3NuYXAucm91bmRJbkVwb2NofS8ke3NuYXAucm91bmRzUGVyRXBvY2h9YDtcblxuICAgIC8vIFN0YWJpbGl0eSBoZWFydHNcbiAgICBpZiAodGhpcy5odWRIZWFydHMuY2hpbGRFbGVtZW50Q291bnQgIT09IHNuYXAubWF4TGl2ZXMpIHtcbiAgICAgIHRoaXMuaHVkSGVhcnRzLmlubmVySFRNTCA9ICcnO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzbmFwLm1heExpdmVzOyBpKyspIHtcbiAgICAgICAgY29uc3QgcGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBwaXAuY2xhc3NOYW1lID0gJ2hlYXJ0LXBpcCc7XG4gICAgICAgIHRoaXMuaHVkSGVhcnRzLmFwcGVuZENoaWxkKHBpcCk7XG4gICAgICB9XG4gICAgfVxuICAgIEFycmF5LmZyb20odGhpcy5odWRIZWFydHMuY2hpbGRyZW4pLmZvckVhY2goKGVsLCBpZHgpID0+IHtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ2xvc3QnLCBpZHggPj0gc25hcC5saXZlcyk7XG4gICAgfSk7XG5cbiAgICAvLyBVcGdyYWRlIGFmZm9yZGFiaWxpdHkgZ2xvd1xuICAgIHRoaXMuYnRuVXBncmFkZXMuY2xhc3NMaXN0LnRvZ2dsZSgncHVsc2UtcmVhZHknLCB0aGlzLmNvbnRyb2xsZXIuY2FuQWZmb3JkQW55VXBncmFkZSgpKTtcblxuICAgIC8vIEVyYSBCYWRnZSAmIExldmVyIFZpc3VhbHNcbiAgICBjb25zdCBlcmFDbGFzcyA9IGBlcmEtJHtzbmFwLnNlbGVjdGVkRXJhfWA7XG4gICAgdGhpcy5lcmFCYWRnZS5jbGFzc05hbWUgPSBlcmFDbGFzcztcbiAgICB0aGlzLmVyYUJhZGdlLnRleHRDb250ZW50ID0gYCR7ZXJhTGFiZWwoc25hcC5zZWxlY3RlZEVyYSl9IFx1MDBCNyAke3NuYXAuc2VsZWN0ZWRFcmEudG9VcHBlckNhc2UoKX1gO1xuXG4gICAgdGhpcy5sZXZlcktub2Iuc3R5bGUubGVmdCA9IGAkeyhzbmFwLmxldmVyVmFsdWUgKiAxMDApLnRvRml4ZWQoMSl9JWA7XG4gICAgdGhpcy5sZXZlcktub2IuY2xhc3NOYW1lID0gZXJhQ2xhc3M7XG4gICAgdGhpcy5sZXZlclRyYWNrLnNldEF0dHJpYnV0ZShcbiAgICAgICdhcmlhLXZhbHVlbm93JyxcbiAgICAgIHNuYXAuc2VsZWN0ZWRFcmEgPT09ICdwYXN0JyA/ICcwJyA6IHNuYXAuc2VsZWN0ZWRFcmEgPT09ICdwcmVzZW50JyA/ICcxJyA6ICcyJ1xuICAgICk7XG5cbiAgICBmb3IgKGNvbnN0IHRhYiBvZiB0aGlzLmVyYVRhYnMpIHtcbiAgICAgIHRhYi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB0YWIuZGF0YXNldC5lcmEgPT09IHNuYXAuc2VsZWN0ZWRFcmEpO1xuICAgIH1cblxuICAgIC8vIFN0b3JtIHNoYWtlIG9uIHRpbWVsaW5lIGNvbnNvbGVcbiAgICB0aGlzLnRpbWVsaW5lQ29uc29sZS5jbGFzc0xpc3QudG9nZ2xlKCdzdG9ybS1zaGFrZScsIHNuYXAuc3Rvcm1BY3RpdmUpO1xuXG4gICAgLy8gU3RhdHVzIEJhbm5lclxuICAgIGlmIChzbmFwLmJhbm5lcikge1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ3RvbmUtZ29vZCcsICd0b25lLXdhcm4nLCAndG9uZS1zdG9ybScpO1xuICAgICAgaWYgKHNuYXAuYmFubmVyLnRvbmUgPT09ICdnb29kJykgdGhpcy5zdGF0dXNCYW5uZXIuY2xhc3NMaXN0LmFkZCgndG9uZS1nb29kJyk7XG4gICAgICBlbHNlIGlmIChzbmFwLmJhbm5lci50b25lID09PSAnd2FybicpIHRoaXMuc3RhdHVzQmFubmVyLmNsYXNzTGlzdC5hZGQoJ3RvbmUtd2FybicpO1xuICAgICAgZWxzZSBpZiAoc25hcC5iYW5uZXIudG9uZSA9PT0gJ3N0b3JtJykgdGhpcy5zdGF0dXNCYW5uZXIuY2xhc3NMaXN0LmFkZCgndG9uZS1zdG9ybScpO1xuICAgICAgdGhpcy5zdGF0dXNCYW5uZXIudGV4dENvbnRlbnQgPSBzbmFwLmJhbm5lci50ZXh0O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBHcmFjZSBCYXIgZHVyaW5nIFRlbXBvcmFsIFN0YXRpY1xuICAgIGlmIChzbmFwLnN0YXRpY0FjdGl2ZSAmJiBzbmFwLmdyYWNlTWF4ID4gMCkge1xuICAgICAgdGhpcy5ncmFjZUJhcldyYXAuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICBjb25zdCBwY3QgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIChzbmFwLmdyYWNlUmVtYWluaW5nIC8gc25hcC5ncmFjZU1heCkgKiAxMDApKTtcbiAgICAgIHRoaXMuZ3JhY2VCYXJGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0LnRvRml4ZWQoMSl9JWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZ3JhY2VCYXJXcmFwLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIENhcHRpb24gQmFyICYgVmVyYiBDYXJkc1xuICAgIGlmIChzbmFwLnJvdW5kKSB7XG4gICAgICBjb25zdCB0cGwgPSBzbmFwLnJvdW5kLnByb21wdC50ZW1wbGF0ZXNbc25hcC5yb3VuZC50YXJnZXRFcmFdO1xuICAgICAgY29uc3QgbWFnbmV0THYgPSBzbmFwLnVwZ3JhZGVzLnRlbXBvcmFsTWFnbmV0O1xuICAgICAgY29uc3QgY3VlSGlnaGxpZ2h0ZWQgPSBtYWduZXRMdiA+PSAzO1xuXG4gICAgICAvLyBIaWdobGlnaHQgdGhlIGVyYSBjdWUgd29yZCBpbnNpZGUgYGJlZm9yZWBcbiAgICAgIGNvbnN0IGJlZm9yZVRleHQgPSB0cGwuYmVmb3JlO1xuICAgICAgY29uc3QgY3VlID0gdHBsLmN1ZTtcbiAgICAgIGNvbnN0IGN1ZUlkeCA9IGJlZm9yZVRleHQuaW5kZXhPZihjdWUpO1xuICAgICAgaWYgKGN1ZUlkeCA+PSAwKSB7XG4gICAgICAgIGNvbnN0IHByZSA9IGJlZm9yZVRleHQuc2xpY2UoMCwgY3VlSWR4KTtcbiAgICAgICAgY29uc3QgcG9zdCA9IGJlZm9yZVRleHQuc2xpY2UoY3VlSWR4ICsgY3VlLmxlbmd0aCk7XG4gICAgICAgIHRoaXMuY2FwdGlvbkJlZm9yZS5pbm5lckhUTUwgPSBgJHtwcmV9PHNwYW4gY2xhc3M9XCJlcmEtY3VlLXdvcmQke2N1ZUhpZ2hsaWdodGVkID8gJyBtYWduZXQtY3VlJyA6ICcnfVwiPiR7Y3VlfTwvc3Bhbj4ke3Bvc3R9YDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2FwdGlvbkJlZm9yZS50ZXh0Q29udGVudCA9IGJlZm9yZVRleHQ7XG4gICAgICB9XG4gICAgICB0aGlzLmNhcHRpb25BZnRlci50ZXh0Q29udGVudCA9IHRwbC5hZnRlcjtcblxuICAgICAgdGhpcy52ZXJiU2xvdC50ZXh0Q29udGVudCA9IHNuYXAucm91bmQuc2xvdHRlZFRleHQgPz8gJ19fXyc7XG4gICAgICB0aGlzLnZlcmJTbG90LmNsYXNzTGlzdC50b2dnbGUoJ2ZpbGxlZC1vaycsIHNuYXAucm91bmQuc2xvdHRlZFN0YXR1cyA9PT0gJ29rJyk7XG4gICAgICB0aGlzLnZlcmJTbG90LmNsYXNzTGlzdC50b2dnbGUoJ2ZpbGxlZC1iYWQnLCBzbmFwLnJvdW5kLnNsb3R0ZWRTdGF0dXMgPT09ICdiYWQnKTtcblxuICAgICAgdGhpcy5jYXB0aW9uQmFyLmNsYXNzTGlzdC50b2dnbGUoJ3N0YXRpYy1hY3RpdmUnLCBzbmFwLnN0YXRpY0FjdGl2ZSk7XG4gICAgICB0aGlzLmNhcHRpb25CYXIuY2xhc3NMaXN0LnRvZ2dsZSgnc3VjY2Vzcy1mbGFzaCcsIHNuYXAucm91bmQucmVzb2x2ZWQpO1xuXG4gICAgICBjb25zdCByb3VuZEtleSA9IGAke3NuYXAuZXBvY2h9XyR7c25hcC5yb3VuZEluRXBvY2h9XyR7c25hcC50b3RhbFNvbHZlZH1fJHtzbmFwLnJvdW5kLnByb21wdC5pZH1gO1xuICAgICAgaWYgKHJvdW5kS2V5ICE9PSB0aGlzLnJlbmRlcmVkUm91bmRLZXkpIHtcbiAgICAgICAgdGhpcy5yZW5kZXJlZFJvdW5kS2V5ID0gcm91bmRLZXk7XG4gICAgICAgIHRoaXMuYnVpbGRWZXJiQ2FyZHMoc25hcCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnVwZGF0ZVZlcmJDYXJkcyhzbmFwKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIXRoaXMudXBncmFkZURyYXdlci5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICB0aGlzLnJlbmRlclVwZ3JhZGVzKHNuYXApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRWZXJiQ2FyZHMoc25hcDogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBpZiAoIXNuYXAucm91bmQpIHJldHVybjtcbiAgICB0aGlzLnZlcmJDYXJkc0NvbnRhaW5lci5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgY2FyZCBvZiBzbmFwLnJvdW5kLmNhcmRzKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3ZlcmItY2FyZCc7XG4gICAgICBidG4uZGF0YXNldC5jYXJkSWQgPSBjYXJkLmlkO1xuXG4gICAgICBjb25zdCBsYWJlbFNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBsYWJlbFNwYW4uY2xhc3NOYW1lID0gJ3ZlcmItY2FyZC1sYWJlbCc7XG4gICAgICBsYWJlbFNwYW4udGV4dENvbnRlbnQgPSBjYXJkLmdsaXRjaGVkID8gY2FyZC5zY3JhbWJsZWRUZXh0IDogY2FyZC50ZXh0O1xuXG4gICAgICBjb25zdCB0YWdTcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgdGFnU3Bhbi5jbGFzc05hbWUgPSAndmVyYi1jYXJkLXRhZyc7XG4gICAgICB0YWdTcGFuLnRleHRDb250ZW50ID0gY2FyZC5nbGl0Y2hlZCA/ICdUQVAgVE8gU1RBQklMSVpFJyA6ICcnO1xuXG4gICAgICBidG4uYXBwZW5kQ2hpbGQobGFiZWxTcGFuKTtcbiAgICAgIGJ0bi5hcHBlbmRDaGlsZCh0YWdTcGFuKTtcblxuICAgICAgdGhpcy5hdHRhY2hDYXJkRHJhZ0FuZFRhcChidG4sIGNhcmQuaWQpO1xuICAgICAgdGhpcy52ZXJiQ2FyZHNDb250YWluZXIuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVZlcmJDYXJkcyhzbmFwKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVmVyYkNhcmRzKHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgaWYgKCFzbmFwLnJvdW5kKSByZXR1cm47XG4gICAgY29uc3QgbWFnbmV0THYgPSBzbmFwLnVwZ3JhZGVzLnRlbXBvcmFsTWFnbmV0O1xuICAgIGNvbnN0IGVyYUFsaWduZWQgPSBzbmFwLnNlbGVjdGVkRXJhID09PSBzbmFwLnJvdW5kLnRhcmdldEVyYTtcblxuICAgIGZvciAoY29uc3QgY2FyZCBvZiBzbmFwLnJvdW5kLmNhcmRzKSB7XG4gICAgICBjb25zdCBlbCA9IHRoaXMudmVyYkNhcmRzQ29udGFpbmVyLnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KGBbZGF0YS1jYXJkLWlkPVwiJHtjYXJkLmlkfVwiXWApO1xuICAgICAgaWYgKCFlbCkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGxhYmVsU3BhbiA9IGVsLnF1ZXJ5U2VsZWN0b3IoJy52ZXJiLWNhcmQtbGFiZWwnKTtcbiAgICAgIGNvbnN0IHRhZ1NwYW4gPSBlbC5xdWVyeVNlbGVjdG9yKCcudmVyYi1jYXJkLXRhZycpO1xuICAgICAgaWYgKGxhYmVsU3Bhbikge1xuICAgICAgICBsYWJlbFNwYW4udGV4dENvbnRlbnQgPSBjYXJkLmdsaXRjaGVkID8gY2FyZC5zY3JhbWJsZWRUZXh0IDogY2FyZC50ZXh0O1xuICAgICAgfVxuICAgICAgaWYgKHRhZ1NwYW4pIHtcbiAgICAgICAgdGFnU3Bhbi50ZXh0Q29udGVudCA9IGNhcmQuZ2xpdGNoZWQgPyAnVEFQIFRPIFNUQUJJTElaRScgOiAnJztcbiAgICAgIH1cblxuICAgICAgZWwuY2xhc3NMaXN0LnRvZ2dsZSgnZ2xpdGNoZWQnLCBjYXJkLmdsaXRjaGVkKTtcblxuICAgICAgLy8gVGVtcG9yYWwgTWFnbmV0IHB1bGxzIHRoZSBjb3JyZWN0IGNhcmQgY2xvc2VyIHRvIHRoZSBjYXB0aW9uIHNsb3Qgd2hlbiBlcmEgaXMgYWxpZ25lZCFcbiAgICAgIGVsLmNsYXNzTGlzdC5yZW1vdmUoJ21hZ25ldC1wdWxsLTEnLCAnbWFnbmV0LXB1bGwtMicsICdtYWduZXQtcHVsbC0zJyk7XG4gICAgICBpZiAoIWNhcmQuZ2xpdGNoZWQgJiYgY2FyZC5pc0NvcnJlY3QgJiYgbWFnbmV0THYgPiAwICYmIGVyYUFsaWduZWQgJiYgIXNuYXAucm91bmQucmVzb2x2ZWQpIHtcbiAgICAgICAgZWwuY2xhc3NMaXN0LmFkZChgbWFnbmV0LXB1bGwtJHttYWduZXRMdn1gKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGF0dGFjaENhcmREcmFnQW5kVGFwKGVsOiBIVE1MRWxlbWVudCwgY2FyZElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBsZXQgc3RhcnRYID0gMDtcbiAgICBsZXQgc3RhcnRZID0gMDtcbiAgICBsZXQgZHJhZ2dlZCA9IGZhbHNlO1xuICAgIGxldCBwb2ludGVySWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gICAgZWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUuYnV0dG9uICE9PSAwICYmIGUucG9pbnRlclR5cGUgPT09ICdtb3VzZScpIHJldHVybjtcbiAgICAgIHBvaW50ZXJJZCA9IGUucG9pbnRlcklkO1xuICAgICAgc3RhcnRYID0gZS5jbGllbnRYO1xuICAgICAgc3RhcnRZID0gZS5jbGllbnRZO1xuICAgICAgZHJhZ2dlZCA9IGZhbHNlO1xuICAgICAgZWwuc2V0UG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpO1xuICAgIH0pO1xuXG4gICAgZWwuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKHBvaW50ZXJJZCAhPT0gZS5wb2ludGVySWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGR4ID0gZS5jbGllbnRYIC0gc3RhcnRYO1xuICAgICAgY29uc3QgZHkgPSBlLmNsaWVudFkgLSBzdGFydFk7XG4gICAgICBpZiAoIWRyYWdnZWQgJiYgTWF0aC5oeXBvdChkeCwgZHkpID4gMTApIHtcbiAgICAgICAgZHJhZ2dlZCA9IHRydWU7XG4gICAgICAgIGVsLmNsYXNzTGlzdC5hZGQoJ2RyYWdnaW5nJyk7XG4gICAgICB9XG4gICAgICBpZiAoZHJhZ2dlZCkge1xuICAgICAgICBlbC5zdHlsZS50cmFuc2Zvcm0gPSBgdHJhbnNsYXRlKCR7ZHh9cHgsICR7ZHl9cHgpIHNjYWxlKDEuMDYpYDtcbiAgICAgICAgY29uc3Qgc2xvdFJlY3QgPSB0aGlzLnZlcmJTbG90LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgICBjb25zdCBwYWQgPSA0MjtcbiAgICAgICAgY29uc3Qgb3ZlciA9XG4gICAgICAgICAgZS5jbGllbnRYID49IHNsb3RSZWN0LmxlZnQgLSBwYWQgJiZcbiAgICAgICAgICBlLmNsaWVudFggPD0gc2xvdFJlY3QucmlnaHQgKyBwYWQgJiZcbiAgICAgICAgICBlLmNsaWVudFkgPj0gc2xvdFJlY3QudG9wIC0gcGFkICYmXG4gICAgICAgICAgZS5jbGllbnRZIDw9IHNsb3RSZWN0LmJvdHRvbSArIHBhZDtcbiAgICAgICAgdGhpcy52ZXJiU2xvdC5jbGFzc0xpc3QudG9nZ2xlKCdkcm9wLWhvdmVyJywgb3Zlcik7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBjb25zdCBmaW5pc2ggPSAoZTogUG9pbnRlckV2ZW50KSA9PiB7XG4gICAgICBpZiAocG9pbnRlcklkICE9PSBlLnBvaW50ZXJJZCkgcmV0dXJuO1xuICAgICAgcG9pbnRlcklkID0gbnVsbDtcbiAgICAgIGVsLmNsYXNzTGlzdC5yZW1vdmUoJ2RyYWdnaW5nJyk7XG4gICAgICBlbC5zdHlsZS50cmFuc2Zvcm0gPSAnJztcbiAgICAgIHRoaXMudmVyYlNsb3QuY2xhc3NMaXN0LnJlbW92ZSgnZHJvcC1ob3ZlcicpO1xuXG4gICAgICBpZiAoIWRyYWdnZWQpIHtcbiAgICAgICAgLy8gRGlyZWN0IHRhcC9jbGljayBzbG90cyB0aGUgY2FyZCAob3Igc3RhYmlsaXplcyBpZiBnbGl0Y2hlZClcbiAgICAgICAgdGhpcy5jb250cm9sbGVyLnNlbGVjdENhcmQoY2FyZElkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENoZWNrIGRyb3Agb24gY2FwdGlvbiBiYXIgLyBzbG90XG4gICAgICAgIGNvbnN0IGNhcFJlY3QgPSB0aGlzLmNhcHRpb25CYXIuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgIGNvbnN0IG92ZXJDYXB0aW9uID1cbiAgICAgICAgICBlLmNsaWVudFggPj0gY2FwUmVjdC5sZWZ0IC0gMjQgJiZcbiAgICAgICAgICBlLmNsaWVudFggPD0gY2FwUmVjdC5yaWdodCArIDI0ICYmXG4gICAgICAgICAgZS5jbGllbnRZID49IGNhcFJlY3QudG9wIC0gMzYgJiZcbiAgICAgICAgICBlLmNsaWVudFkgPD0gY2FwUmVjdC5ib3R0b20gKyAzNjtcbiAgICAgICAgaWYgKG92ZXJDYXB0aW9uKSB7XG4gICAgICAgICAgdGhpcy5jb250cm9sbGVyLnNlbGVjdENhcmQoY2FyZElkKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH07XG5cbiAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBmaW5pc2gpO1xuICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBmaW5pc2gpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJVcGdyYWRlcyhzbmFwOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGdMdiA9IHNuYXAudXBncmFkZXMuc3RhYmlsaXppbmdHZWFycztcbiAgICBjb25zdCBtTHYgPSBzbmFwLnVwZ3JhZGVzLnRlbXBvcmFsTWFnbmV0O1xuICAgIGNvbnN0IGdNYXggPSBVUEdSQURFX0NPU1RTLmdlYXJzLmxlbmd0aDtcbiAgICBjb25zdCBtTWF4ID0gVVBHUkFERV9DT1NUUy5tYWduZXQubGVuZ3RoO1xuXG4gICAgY29uc3QgZ0Nvc3QgPSBnTHYgPCBnTWF4ID8gVVBHUkFERV9DT1NUUy5nZWFyc1tnTHZdIDogbnVsbDtcbiAgICBjb25zdCBtQ29zdCA9IG1MdiA8IG1NYXggPyBVUEdSQURFX0NPU1RTLm1hZ25ldFttTHZdIDogbnVsbDtcbiAgICBjb25zdCByQ29zdCA9IFVQR1JBREVfQ09TVFMucmVwYWlyO1xuXG4gICAgdGhpcy51cGdyYWRlTGlzdC5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwidXBncmFkZS1pdGVtXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWluZm9cIj5cbiAgICAgICAgICA8cCBjbGFzcz1cInVwZ3JhZGUtdGl0bGVcIj5TdGFiaWxpemluZyBHZWFycyAoTHYuJHtnTHZ9LyR7Z01heH0pPC9wPlxuICAgICAgICAgIDxwIGNsYXNzPVwidXBncmFkZS1kZXNjXCI+QWRkcyArMS41cyBncmFjZSB3aW5kb3cgYmVmb3JlIHN0YXRpYyBvdmVybG9hZCAmYW1wOyBzdGVhZGllcyB0ZW1wb3JhbCBzdG9ybXMuPC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJyYXNzLWJ0biB1cGdyYWRlLWJ1eVwiIGRhdGEtYnV5PVwiZ2VhcnNcIiAke2dDb3N0ID09PSBudWxsIHx8IHNuYXAuc2hhcmRzIDwgZ0Nvc3QgPyAnZGlzYWJsZWQnIDogJyd9PlxuICAgICAgICAgICR7Z0Nvc3QgPT09IG51bGwgPyAnTUFYJyA6IGAke2dDb3N0fSBTaGFyZHNgfVxuICAgICAgICA8L2J1dHRvbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtaXRlbVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidXBncmFkZS1pbmZvXCI+XG4gICAgICAgICAgPHAgY2xhc3M9XCJ1cGdyYWRlLXRpdGxlXCI+VGVtcG9yYWwgTWFnbmV0IChMdi4ke21Mdn0vJHttTWF4fSk8L3A+XG4gICAgICAgICAgPHAgY2xhc3M9XCJ1cGdyYWRlLWRlc2NcIj5QdWxscyB0aGUgbWF0Y2hpbmcgdmVyYiBjYXJkIHRvd2FyZCB0aGUgY2FwdGlvbiBzbG90IG9uY2UgdGhlIGVyYSBsZXZlciBpcyBhbGlnbmVkLjwvcD5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxidXR0b24gY2xhc3M9XCJicmFzcy1idG4gdXBncmFkZS1idXlcIiBkYXRhLWJ1eT1cIm1hZ25ldFwiICR7bUNvc3QgPT09IG51bGwgfHwgc25hcC5zaGFyZHMgPCBtQ29zdCA/ICdkaXNhYmxlZCcgOiAnJ30+XG4gICAgICAgICAgJHttQ29zdCA9PT0gbnVsbCA/ICdNQVgnIDogYCR7bUNvc3R9IFNoYXJkc2B9XG4gICAgICAgIDwvYnV0dG9uPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwidXBncmFkZS1pdGVtXCI+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWluZm9cIj5cbiAgICAgICAgICA8cCBjbGFzcz1cInVwZ3JhZGUtdGl0bGVcIj5DaHJvbm9tZXRlciBSZXBhaXI8L3A+XG4gICAgICAgICAgPHAgY2xhc3M9XCJ1cGdyYWRlLWRlc2NcIj5SZXN0b3JlcyArMSBTdGFiaWxpdHkgSGVhcnQgKCR7c25hcC5saXZlc30vJHtzbmFwLm1heExpdmVzfSkuPC9wPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cImJyYXNzLWJ0biB1cGdyYWRlLWJ1eVwiIGRhdGEtYnV5PVwicmVwYWlyXCIgJHtzbmFwLmxpdmVzID49IHNuYXAubWF4TGl2ZXMgfHwgc25hcC5zaGFyZHMgPCByQ29zdCA/ICdkaXNhYmxlZCcgOiAnJ30+XG4gICAgICAgICAgJHtzbmFwLmxpdmVzID49IHNuYXAubWF4TGl2ZXMgPyAnRlVMTCcgOiBgJHtyQ29zdH0gU2hhcmRzYH1cbiAgICAgICAgPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy51cGdyYWRlTGlzdC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtYnV5XScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCBraW5kID0gYnRuLmRhdGFzZXQuYnV5IGFzICdnZWFycycgfCAnbWFnbmV0JyB8ICdyZXBhaXInO1xuICAgICAgICB0aGlzLmNvbnRyb2xsZXIuYnV5VXBncmFkZShraW5kKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FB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QUFDVixlQUFPLFdBQVcsU0FBUztBQUFBLE1BQzdCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssV0FBVyxJQUFJLEdBQUcsQ0FBQztBQUN2RCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIscUJBQVcsS0FBSyxFQUFFO0FBQUEsUUFDcEI7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sbUJBQVcsTUFBTTtBQUFBLE1BQ25CO0FBQUEsTUFDQSxTQUFTO0FBQ1AsbUJBQVcsT0FBTztBQUFBLE1BQ3BCO0FBQUEsTUFDQSxZQUFZO0FBQ1YsbUJBQVcsVUFBVTtBQUNyQiw4QkFBc0Isa0JBQWtCO0FBQUEsTUFDMUM7QUFBQSxNQUNBLE9BQU8sS0FBVTtBQUNmLG1CQUFXLE9BQU8sS0FBSyxJQUFJO0FBQUEsTUFDN0I7QUFBQSxNQUNBLFdBQVcsUUFBZ0I7QUFDekIsbUJBQVcsV0FBVyxNQUFNO0FBQUEsTUFDOUI7QUFBQSxNQUNBLFdBQVcsTUFBcUM7QUFDOUMsZUFBTyxXQUFXLFdBQVcsSUFBSTtBQUFBLE1BQ25DO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
