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

  // ../tmp/pf-build-phaser-shim-xjQBz0/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-xjQBz0/phaser-global-shim.cjs"(exports, module) {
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

  // src/data/levels.ts
  var BLUEPRINT_LEVELS = [
    {
      id: 1,
      code: "BP-01",
      gradeTag: "Grade 2\u20133",
      title: "Busy Honeybees",
      passage: "Every honeybee in a hive has an important job that helps the colony survive. The queen bee stays inside and lays thousands of eggs to keep the hive growing. Worker bees fly from flower to flower gathering sweet nectar to turn into honey. Meanwhile, guard bees wait at the entrance to chase away hungry intruders.",
      requiredPillars: 3,
      hintRoof: "Look for the roof beam that explains how ALL the bees in the hive work together, not just one bee or all insects.",
      hintPillars: "Choose the 3 details straight from the passage about jobs inside the hive (queen, workers, and guards).",
      roofs: [
        {
          id: "r1_broad",
          text: "Insects are the most important animals on Earth.",
          kind: "broad",
          feedback: "Too broad! This passage is only about honeybees in a hive, not every insect on Earth."
        },
        {
          id: "r1_correct",
          text: "Honeybees each do special jobs to keep their hive alive.",
          kind: "correct",
          feedback: "Solid Main Idea! Every sentence explains a special hive job."
        },
        {
          id: "r1_narrow",
          text: "Guard bees wait at the hive entrance to chase away intruders.",
          kind: "narrow",
          feedback: "Too narrow! That is just one detail about guard bees, not the whole passage."
        }
      ],
      pillars: [
        {
          id: "p1_1",
          text: "The queen bee lays eggs so the colony keeps growing.",
          shortLabel: "Queen lays eggs",
          isSupporting: true,
          feedback: "Strong support! Shows the queen bee\u2019s vital hive job."
        },
        {
          id: "p1_2",
          text: "Honey tastes delicious on warm buttered toast.",
          shortLabel: "Tasty on toast",
          isSupporting: false,
          feedback: "Weak trivia! That is a fun opinion about eating honey, not a job bees do in the hive."
        },
        {
          id: "p1_3",
          text: "Worker bees collect flower nectar to make honey.",
          shortLabel: "Workers gather nectar",
          isSupporting: true,
          feedback: "Strong support! Explains the worker bees\u2019 job."
        },
        {
          id: "p1_4",
          text: "Guard bees protect the hive entrance from intruders.",
          shortLabel: "Guards protect hive",
          isSupporting: true,
          feedback: "Strong support! Explains the guard bees\u2019 job."
        },
        {
          id: "p1_5",
          text: "Bumblebees have fuzzy black-and-yellow stripes.",
          shortLabel: "Fuzzy bumblebees",
          isSupporting: false,
          feedback: "Off-topic trivia! The passage is about honeybee jobs, not what bumblebees look like."
        }
      ]
    },
    {
      id: 2,
      code: "BP-02",
      gradeTag: "Grade 3",
      title: "The Water Cycle",
      passage: "Water on Earth is always moving in a giant loop between the ground and the sky. Warm sunlight heats rivers and oceans, turning liquid water into invisible vapor that rises into the air. High in the cool sky, that vapor gathers into tiny droplets and forms clouds. When the droplets grow too heavy, they fall back to Earth as rain or snow.",
      requiredPillars: 3,
      hintRoof: "Pick the roof beam that covers the entire loop of water moving up and back down\u2014not all weather or just one step.",
      hintPillars: "Pick the 3 pillars describing the three steps in the passage: rising vapor, forming clouds, and falling rain or snow.",
      roofs: [
        {
          id: "r2_narrow",
          text: "Warm sunlight turns ocean water into invisible vapor.",
          kind: "narrow",
          feedback: "Too narrow! That only describes evaporation, leaving out clouds and rain."
        },
        {
          id: "r2_broad",
          text: "Weather affects every living thing on our planet.",
          kind: "broad",
          feedback: "Too broad! The passage focuses specifically on how water moves in a cycle, not all weather."
        },
        {
          id: "r2_correct",
          text: "Water moves in a continuous cycle between Earth and the sky.",
          kind: "correct",
          feedback: "Solid Main Idea! It covers every stage of the water cycle."
        }
      ],
      pillars: [
        {
          id: "p2_1",
          text: "Sunlight warms water so it evaporates into rising vapor.",
          shortLabel: "Sun evaporates water",
          isSupporting: true,
          feedback: "Strong support! Step 1 of the water cycle."
        },
        {
          id: "p2_2",
          text: "The Pacific Ocean is the deepest ocean on Earth.",
          shortLabel: "Deep Pacific Ocean",
          isSupporting: false,
          feedback: "Off-topic trivia! Ocean depth does not explain how the water cycle works."
        },
        {
          id: "p2_3",
          text: "Cooled water vapor condenses into floating clouds.",
          shortLabel: "Vapor forms clouds",
          isSupporting: true,
          feedback: "Strong support! Step 2 of the water cycle."
        },
        {
          id: "p2_4",
          text: "Kids love splashing in puddles with bright rain boots.",
          shortLabel: "Splashing in puddles",
          isSupporting: false,
          feedback: "Weak trivia! That is an unrelated detail that cannot support the science roof."
        },
        {
          id: "p2_5",
          text: "Heavy cloud droplets fall back down as rain or snow.",
          shortLabel: "Rain & snow fall",
          isSupporting: true,
          feedback: "Strong support! Step 3 of the water cycle."
        }
      ]
    },
    {
      id: 3,
      code: "BP-03",
      gradeTag: "Grade 3\u20134",
      title: "Monarch Migration",
      passage: "Every autumn, millions of monarch butterflies embark on an amazing journey to escape freezing winters. Flying up to 3,000 miles south, they ride warm air currents across North America. Along the way, they stop at blooming wildflowers and milkweed plants for energy. At last, they reach cool mountain forests in Mexico where they cluster together on fir trees until spring.",
      requiredPillars: 3,
      hintRoof: "The whole passage is about monarch butterflies traveling south for winter\u2014avoid beams about all animals or just one tree.",
      hintPillars: "Choose the 3 facts directly explaining their flight south, fuel stops, and winter forest shelter.",
      roofs: [
        {
          id: "r3_correct",
          text: "Monarch butterflies make a long seasonal journey to survive winter.",
          kind: "correct",
          feedback: "Solid Main Idea! Covers the journey, fuel, and winter shelter."
        },
        {
          id: "r3_narrow",
          text: "Monarchs cluster together on mountain fir trees in Mexico.",
          kind: "narrow",
          feedback: "Too narrow! That only mentions the final stop, not the whole migration."
        },
        {
          id: "r3_broad",
          text: "Many animals travel from place to place during the year.",
          kind: "broad",
          feedback: "Too broad! This passage is specifically about monarch butterflies, not all animals."
        }
      ],
      pillars: [
        {
          id: "p3_1",
          text: "Butterflies have tiny colorful scales covering their wings.",
          shortLabel: "Colorful wing scales",
          isSupporting: false,
          feedback: "Weak trivia! Wing scales are interesting, but they are not part of this migration passage."
        },
        {
          id: "p3_2",
          text: "Monarchs fly thousands of miles south before winter freezes.",
          shortLabel: "3,000-mile flight",
          isSupporting: true,
          feedback: "Strong support! Directly describes the long migration."
        },
        {
          id: "p3_3",
          text: "Wildflowers and milkweed give them fuel along the route.",
          shortLabel: "Milkweed fuel stops",
          isSupporting: true,
          feedback: "Strong support! Explains how they power their journey."
        },
        {
          id: "p3_4",
          text: "Many songbirds also fly south when autumn arrives.",
          shortLabel: "Songbirds fly south",
          isSupporting: false,
          feedback: "Off-topic trivia! This temple is engineered for monarchs, not songbirds."
        },
        {
          id: "p3_5",
          text: "They huddle on Mexican mountain fir trees until spring.",
          shortLabel: "Mountain fir shelter",
          isSupporting: true,
          feedback: "Strong support! Shows where they safely wait out winter."
        }
      ]
    },
    {
      id: 4,
      code: "BP-04",
      gradeTag: "Grade 4",
      title: "Roman Aqueducts",
      passage: "Ancient Roman engineers built remarkable stone aqueducts to bring fresh mountain water into crowded cities. Using carefully measured downhill slopes, gravity pulled water smoothly for dozens of miles without pumps. Whenever the path met a deep valley, builders raised tall stone arches to carry the channel straight across. Once inside the city, clay and lead pipes delivered clean water to public fountains, bathhouses, and homes, helping cities stay healthy.",
      requiredPillars: 4,
      hintRoof: "Focus on the roof that explains WHY and HOW Roman aqueducts brought water to cities\u2014not all Roman buildings or just stone arches.",
      hintPillars: "Select all 4 engineering details from the passage: gravity slopes, valley arches, city pipes, and healthy cities.",
      roofs: [
        {
          id: "r4_broad",
          text: "The Roman Empire built many famous structures across Europe.",
          kind: "broad",
          feedback: "Too broad! The passage is only about aqueducts, not all Roman buildings."
        },
        {
          id: "r4_narrow",
          text: "Tall stone arches helped water channels cross deep valleys.",
          kind: "narrow",
          feedback: "Too narrow! Arches were just one part of how aqueducts worked."
        },
        {
          id: "r4_correct",
          text: "Roman aqueducts were engineered to bring fresh water into cities.",
          kind: "correct",
          feedback: "Solid Main Idea! Connects the engineering design to city water."
        }
      ],
      pillars: [
        {
          id: "p4_1",
          text: "Gentle downhill slopes used gravity to move water for miles.",
          shortLabel: "Gravity-fed slopes",
          isSupporting: true,
          feedback: "Strong support! Explains how water moved without pumps."
        },
        {
          id: "p4_2",
          text: "Tall stone arches carried water channels across deep valleys.",
          shortLabel: "Stone valley arches",
          isSupporting: true,
          feedback: "Strong support! Explains how engineers crossed valleys."
        },
        {
          id: "p4_3",
          text: "Roman gladiators competed inside the giant Colosseum.",
          shortLabel: "Colosseum gladiators",
          isSupporting: false,
          feedback: "Off-topic trivia! Gladiators have nothing to do with water aqueducts."
        },
        {
          id: "p4_4",
          text: "Clay and lead pipes fed public fountains, baths, and homes.",
          shortLabel: "City pipes & baths",
          isSupporting: true,
          feedback: "Strong support! Shows how water reached citizens."
        },
        {
          id: "p4_5",
          text: "Ancient Roman coins often showed portraits of emperors.",
          shortLabel: "Roman emperor coins",
          isSupporting: false,
          feedback: "Weak trivia! Coins are a neat history fact, not support for aqueduct engineering."
        },
        {
          id: "p4_6",
          text: "Steady clean water kept crowded Roman cities healthier.",
          shortLabel: "Healthier cities",
          isSupporting: true,
          feedback: "Strong support! Shows the big impact of clean water."
        }
      ]
    },
    {
      id: 5,
      code: "BP-05",
      gradeTag: "Grade 4\u20135",
      title: "Deep-Sea Hydrothermal Vents",
      passage: "Miles beneath the ocean waves, where sunlight never reaches, volcanic cracks called hydrothermal vents power astonishing ecosystems. Superheated water packed with minerals gushes out of chimney-like vents on the seafloor. Instead of using sunlight like plants, special bacteria turn those hot minerals into chemical food energy. Giant red tube worms, pale crabs, and blind shrimp crowd around the vents to feast on the bacteria and thrive in total darkness.",
      requiredPillars: 4,
      hintRoof: "Look for the roof beam explaining how hydrothermal vents power life in the pitch-black deep ocean.",
      hintPillars: "Pick the 4 facts that build the deep-sea vent food web: hot mineral water, bacteria making food, vent animals, and life without sunlight.",
      roofs: [
        {
          id: "r5_narrow",
          text: "Giant red tube worms live clustered around hot seafloor chimneys.",
          kind: "narrow",
          feedback: "Too narrow! Tube worms are just one creature mentioned in the passage."
        },
        {
          id: "r5_correct",
          text: "Hydrothermal vents power unique ocean-floor ecosystems without sunlight.",
          kind: "correct",
          feedback: "Solid Main Idea! Captures the vents, darkness, and thriving life."
        },
        {
          id: "r5_broad",
          text: "The ocean floor is full of mysterious underwater landscapes.",
          kind: "broad",
          feedback: "Too broad! This passage is specifically about hydrothermal vent ecosystems."
        }
      ],
      pillars: [
        {
          id: "p5_1",
          text: "Superheated, mineral-rich water erupts from seafloor vents.",
          shortLabel: "Hot mineral water",
          isSupporting: true,
          feedback: "Strong support! Explains the energy source from the vents."
        },
        {
          id: "p5_2",
          text: "Blue whales are the largest mammals living in the sea.",
          shortLabel: "Giant blue whales",
          isSupporting: false,
          feedback: "Off-topic trivia! Blue whales live near the surface, not in vent ecosystems."
        },
        {
          id: "p5_3",
          text: "Special bacteria turn vent chemicals into food energy.",
          shortLabel: "Bacteria make food",
          isSupporting: true,
          feedback: "Strong support! Shows how food is made without sunlight."
        },
        {
          id: "p5_4",
          text: "Tube worms, crabs, and shrimp feed on the vent bacteria.",
          shortLabel: "Vent animal food web",
          isSupporting: true,
          feedback: "Strong support! Shows how animals depend on the bacteria."
        },
        {
          id: "p5_5",
          text: "This deep-sea community thrives miles below any sunlight.",
          shortLabel: "Thrives without sun",
          isSupporting: true,
          feedback: "Strong support! Explains what makes the ecosystem unique."
        },
        {
          id: "p5_6",
          text: "Research submarines use thick metal hulls to dive deep.",
          shortLabel: "Thick sub hulls",
          isSupporting: false,
          feedback: "Weak trivia! Submarines are not mentioned and do not support the passage\u2019s main idea."
        }
      ]
    },
    {
      id: 6,
      code: "BP-06",
      gradeTag: "Grade 5",
      title: "Beaver Ecosystem Engineers",
      passage: "Beavers are nature\u2019s master engineers because their dams transform rushing streams into rich wetland habitats. By weaving branches, logs, and mud across a creek, beavers slow fast water and create calm ponds. Those ponds trap muddy silt and filter pollutants, leaving downstream water cleaner. The newly formed wetlands shelter frogs, fish, and nesting waterfowl, while stored pond water keeps nearby meadows green even during dry droughts.",
      requiredPillars: 4,
      hintRoof: "Choose the roof that explains how beaver dams reshape streams into healthy wetlands\u2014not all forest mammals or just beaver teeth.",
      hintPillars: "Choose all 4 ecological effects of beaver dams from the passage: slowing streams, filtering water, sheltering wildlife, and storing drought water.",
      roofs: [
        {
          id: "r6_broad",
          text: "Forest mammals build many different kinds of shelters.",
          kind: "broad",
          feedback: "Too broad! The passage is specifically about how beaver dams transform wetlands."
        },
        {
          id: "r6_correct",
          text: "Beavers transform streams into healthy wetlands by building dams.",
          kind: "correct",
          feedback: "Master Architect! That roof covers every single supporting pillar."
        },
        {
          id: "r6_narrow",
          text: "Beavers weave logs, branches, and mud across rushing creeks.",
          kind: "narrow",
          feedback: "Too narrow! That only describes dam building, missing the wetland benefits."
        }
      ],
      pillars: [
        {
          id: "p6_1",
          text: "Branch-and-mud dams slow fast streams into calm ponds.",
          shortLabel: "Dams create ponds",
          isSupporting: true,
          feedback: "Strong support! Explains how the wetland begins."
        },
        {
          id: "p6_2",
          text: "A beaver\u2019s flat tail makes a loud slap on the water.",
          shortLabel: "Loud tail slap",
          isSupporting: false,
          feedback: "Weak trivia! Tail slapping is a neat beaver fact, but it is not about wetland engineering."
        },
        {
          id: "p6_3",
          text: "Beaver ponds trap silt and naturally filter downstream water.",
          shortLabel: "Filters dirty water",
          isSupporting: true,
          feedback: "Strong support! Shows how dams improve water quality."
        },
        {
          id: "p6_4",
          text: "Calm wetlands shelter frogs, fish, and nesting waterfowl.",
          shortLabel: "Shelters wildlife",
          isSupporting: true,
          feedback: "Strong support! Shows the new habitat for animals."
        },
        {
          id: "p6_5",
          text: "Raccoons often search for food near riverbanks at night.",
          shortLabel: "Nocturnal raccoons",
          isSupporting: false,
          feedback: "Off-topic trivia! Raccoons do not support the main idea about beaver dams."
        },
        {
          id: "p6_6",
          text: "Stored pond water keeps nearby meadows green in droughts.",
          shortLabel: "Drought water reserve",
          isSupporting: true,
          feedback: "Strong support! Explains how stored water helps the land."
        }
      ]
    }
  ];

  // src/game/GameController.ts
  var SAVE_KEY = "idea_temple_architect_v1";
  var GameController = class extends eventemitter3_default {
    screen = "title";
    levelIndex = 0;
    score = 0;
    selectedRoofId = null;
    placedPillarIds = [];
    testPhase = "idle";
    failCountOnLevel = 0;
    completedLevels = /* @__PURE__ */ new Set();
    lastFailure = null;
    audio;
    audioLoaded = false;
    testTimer = 0;
    paused = false;
    constructor() {
      super();
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.65,
        muteStorageKey: "idea_temple_muted",
        defaultSfxMinGapMs: 35
      });
      this.resetLevelSlots();
      void this.hydrateProgress();
    }
    async hydrateProgress() {
      try {
        const saved = await loadState(SAVE_KEY, {
          completedLevels: [],
          highScore: 0
        });
        if (Array.isArray(saved.completedLevels)) {
          for (const id of saved.completedLevels) {
            this.completedLevels.add(id);
          }
        }
        this.emitSnapshot();
      } catch {
      }
    }
    persistProgress() {
      void saveState(SAVE_KEY, {
        completedLevels: Array.from(this.completedLevels),
        highScore: this.score
      });
    }
    unlockAndStartAudio() {
      this.audio.unlock();
      if (!this.audioLoaded) {
        this.audioLoaded = true;
        void this.audio.load({
          bgm: "assets/audio/bgm_blueprint.mp3",
          click: "assets/audio/sfx_click.wav",
          place: "assets/audio/sfx_place.wav",
          remove: "assets/audio/sfx_remove.wav",
          hum: "assets/audio/sfx_test_hum.wav",
          crumble: "assets/audio/sfx_crumble.wav",
          fail: "assets/audio/sfx_fail_buzz.wav",
          fanfare: "assets/audio/sfx_success_fanfare.wav"
        }).then(() => {
          this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
        });
      } else {
        this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 300 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      this.audio.toggleMute();
      this.emitSnapshot();
      return this.audio.isMuted();
    }
    getCurrentLevel() {
      return BLUEPRINT_LEVELS[this.levelIndex] ?? BLUEPRINT_LEVELS[0];
    }
    getSelectedRoof() {
      if (!this.selectedRoofId) return null;
      return this.getCurrentLevel().roofs.find((r) => r.id === this.selectedRoofId) ?? null;
    }
    getPlacedPillar(slotIndex) {
      const id = this.placedPillarIds[slotIndex];
      if (!id) return null;
      return this.getCurrentLevel().pillars.find((p) => p.id === id) ?? null;
    }
    getLastFailure() {
      return this.lastFailure;
    }
    getSnapshot() {
      const level = this.getCurrentLevel();
      return {
        screen: this.screen,
        levelIndex: this.levelIndex,
        totalLevels: BLUEPRINT_LEVELS.length,
        score: this.score,
        lives: 3,
        selectedRoofId: this.selectedRoofId,
        placedPillarIds: [...this.placedPillarIds],
        testPhase: this.testPhase,
        failCountOnLevel: this.failCountOnLevel,
        completedLevels: Array.from(this.completedLevels),
        muted: this.audio.isMuted(),
        player: {
          x: 640,
          y: 360,
          level: level.id,
          blueprintCode: level.code
        }
      };
    }
    resetLevelSlots() {
      const level = this.getCurrentLevel();
      this.selectedRoofId = null;
      this.placedPillarIds = Array.from({ length: level.requiredPillars }, () => null);
      this.testPhase = "idle";
      this.testTimer = 0;
      this.lastFailure = null;
    }
    startGame() {
      this.unlockAndStartAudio();
      this.audio.playSfx("click", { volume: 0.65 });
      this.screen = "playing";
      this.levelIndex = 0;
      this.score = 0;
      this.failCountOnLevel = 0;
      this.resetLevelSlots();
      this.emit("levelLoaded", this.getCurrentLevel());
      this.emitSnapshot();
    }
    restartGame() {
      this.startGame();
    }
    goToLevel(index) {
      if (index < 0 || index >= BLUEPRINT_LEVELS.length) return;
      this.audio.playSfx("click", { volume: 0.6 });
      this.screen = "playing";
      this.levelIndex = index;
      this.failCountOnLevel = 0;
      this.resetLevelSlots();
      this.emit("levelLoaded", this.getCurrentLevel());
      this.emitSnapshot();
    }
    nextLevel() {
      this.audio.playSfx("click", { volume: 0.65 });
      if (this.levelIndex + 1 < BLUEPRINT_LEVELS.length) {
        this.levelIndex += 1;
        this.failCountOnLevel = 0;
        this.resetLevelSlots();
        this.emit("levelLoaded", this.getCurrentLevel());
        this.emitSnapshot();
      } else {
        this.screen = "victory";
        this.audio.playSfx("fanfare", { volume: 0.85 });
        this.emitSnapshot();
      }
    }
    clearTemple() {
      if (this.testPhase === "testing") return;
      this.audio.playSfx("remove", { volume: 0.55 });
      this.resetLevelSlots();
      this.emitSnapshot();
    }
    selectRoof(roofId) {
      if (this.screen !== "playing" || this.testPhase === "testing" || this.testPhase === "passed") {
        return;
      }
      const level = this.getCurrentLevel();
      const exists = level.roofs.some((r) => r.id === roofId);
      if (!exists) return;
      if (this.selectedRoofId === roofId) {
        this.selectedRoofId = null;
        this.audio.playSfx("remove", { volume: 0.5 });
      } else {
        this.selectedRoofId = roofId;
        this.audio.playSfx("place", { volume: 0.72 });
      }
      if (this.testPhase === "failed") {
        this.testPhase = "idle";
        this.lastFailure = null;
      }
      this.emitSnapshot();
    }
    placePillar(pillarId, preferredSlot) {
      if (this.screen !== "playing" || this.testPhase === "testing" || this.testPhase === "passed") {
        return;
      }
      const level = this.getCurrentLevel();
      const exists = level.pillars.some((p) => p.id === pillarId);
      if (!exists) return;
      const existingIndex = this.placedPillarIds.indexOf(pillarId);
      if (existingIndex !== -1 && preferredSlot === void 0) {
        this.placedPillarIds[existingIndex] = null;
        this.audio.playSfx("remove", { volume: 0.55 });
        if (this.testPhase === "failed") {
          this.testPhase = "idle";
          this.lastFailure = null;
        }
        this.emitSnapshot();
        return;
      }
      if (existingIndex !== -1 && preferredSlot !== void 0) {
        if (preferredSlot >= 0 && preferredSlot < this.placedPillarIds.length) {
          const displaced = this.placedPillarIds[preferredSlot];
          this.placedPillarIds[preferredSlot] = pillarId;
          this.placedPillarIds[existingIndex] = displaced;
          this.audio.playSfx("place", { volume: 0.68 });
        }
      } else {
        let targetSlot = preferredSlot;
        if (targetSlot === void 0 || targetSlot < 0 || targetSlot >= this.placedPillarIds.length) {
          targetSlot = this.placedPillarIds.indexOf(null);
        }
        if (targetSlot === -1) {
          targetSlot = this.placedPillarIds.length - 1;
        }
        this.placedPillarIds[targetSlot] = pillarId;
        this.audio.playSfx("place", { volume: 0.72 });
      }
      if (this.testPhase === "failed") {
        this.testPhase = "idle";
        this.lastFailure = null;
      }
      this.emitSnapshot();
    }
    removePillar(slotIndex) {
      if (this.screen !== "playing" || this.testPhase === "testing" || this.testPhase === "passed") {
        return;
      }
      if (slotIndex < 0 || slotIndex >= this.placedPillarIds.length) return;
      if (this.placedPillarIds[slotIndex] === null) return;
      this.placedPillarIds[slotIndex] = null;
      this.audio.playSfx("remove", { volume: 0.55 });
      if (this.testPhase === "failed") {
        this.testPhase = "idle";
        this.lastFailure = null;
      }
      this.emitSnapshot();
    }
    runLoadTest() {
      if (this.screen !== "playing" || this.testPhase === "testing" || this.testPhase === "passed") {
        return;
      }
      this.unlockAndStartAudio();
      this.testPhase = "testing";
      this.testTimer = 0.85;
      this.lastFailure = null;
      this.audio.playSfx("hum", { volume: 0.65 });
      this.emit("testStarted");
      this.emitSnapshot();
    }
    step(dtSeconds) {
      if (this.paused) return;
      if (this.testPhase === "testing") {
        this.testTimer -= dtSeconds;
        if (this.testTimer <= 0) {
          this.resolveLoadTest();
        }
      }
    }
    resolveLoadTest() {
      const level = this.getCurrentLevel();
      const roof = this.getSelectedRoof();
      const pillarIssues = [];
      let missingPillars = 0;
      this.placedPillarIds.forEach((pid, idx) => {
        if (!pid) {
          missingPillars += 1;
          return;
        }
        const p = level.pillars.find((item) => item.id === pid);
        if (p && !p.isSupporting) {
          pillarIssues.push({
            slotIndex: idx,
            pillarId: pid,
            message: p.feedback
          });
        }
      });
      let roofIssue;
      if (!roof) {
        roofIssue = {
          kind: "missing",
          message: "No roof beam placed! Choose the Main-Idea roof beam first."
        };
      } else if (roof.kind !== "correct") {
        roofIssue = {
          kind: roof.kind,
          message: roof.feedback
        };
      }
      if (!roofIssue && pillarIssues.length === 0 && missingPillars === 0) {
        this.testPhase = "passed";
        const firstTryBonus = this.failCountOnLevel === 0 ? 50 : 0;
        const earned = 100 + firstTryBonus;
        if (!this.completedLevels.has(level.id)) {
          this.score += earned;
          this.completedLevels.add(level.id);
          this.persistProgress();
        }
        this.audio.playSfx("fanfare", { volume: 0.85 });
        this.emit("testPassed", level, earned);
        this.emitSnapshot();
        return;
      }
      this.testPhase = "failed";
      this.failCountOnLevel += 1;
      const reasons = [];
      if (roofIssue) reasons.push(roofIssue.message);
      if (pillarIssues.length > 0) reasons.push(pillarIssues[0].message);
      if (missingPillars > 0) {
        reasons.push(
          `Place ${missingPillars} more supporting ${missingPillars === 1 ? "pillar" : "pillars"} so the foundation can carry the roof.`
        );
      }
      this.lastFailure = {
        roofIssue,
        pillarIssues,
        missingPillars,
        summary: reasons.join(" ")
      };
      if (pillarIssues.length > 0) {
        this.audio.playSfx("crumble", { volume: 0.8 });
      }
      this.audio.playSfx("fail", { volume: 0.65 });
      this.emit("testFailed", this.lastFailure);
      this.emitSnapshot();
    }
    requestHint() {
      const level = this.getCurrentLevel();
      this.audio.playSfx("click", { volume: 0.55 });
      const roof = this.getSelectedRoof();
      let hintText = level.hintRoof;
      if (roof && roof.kind === "correct") {
        hintText = level.hintPillars;
      } else if (this.failCountOnLevel >= 2) {
        hintText = `${level.hintRoof} Then: ${level.hintPillars}`;
      }
      this.emit("hintRequested", hintText);
    }
    setPaused(p) {
      this.paused = p;
    }
    emitSnapshot() {
      this.emit("stateChanged", this.getSnapshot());
    }
  };

  // src/game/TempleScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var TempleScene = class extends import_phaser.default.Scene {
    controller;
    onReadyCallback;
    bgTile;
    blueprintGfx;
    stressGfx;
    particleGfx;
    goldFlashRect;
    foundationSprite;
    roofContainer;
    roofSprite;
    roofLabelBg;
    roofLabelText;
    sealSprite;
    pillarSprites = [];
    pillarTags = [];
    slotHitZones = [];
    slotLayouts = [];
    stageRect = { x: 0, y: 0, w: 800, h: 600, cx: 400, cy: 300 };
    roofBasePos = { x: 400, y: 200, w: 420, h: 110 };
    animTime = 0;
    goldFlashAlpha = 0;
    roofTiltTarget = 0;
    roofTiltCurrent = 0;
    roofScaleXTarget = 1;
    roofScaleXCurrent = 1;
    roofDropOffset = 0;
    hoverDragType = "none";
    hoverSlotIndex = -1;
    dustParticles = [];
    boundStateChange;
    boundTestStarted;
    boundTestFailed;
    boundTestPassed;
    constructor() {
      super({ key: "TempleScene" });
    }
    bindController(controller, onReady) {
      this.controller = controller;
      this.onReadyCallback = onReady;
    }
    preload() {
      this.load.image("blueprint_bg", "assets/backgrounds/blueprint_bg.png");
      this.load.image("temple_roof", "assets/sprites/temple_roof.png");
      this.load.image("temple_foundation", "assets/sprites/temple_foundation.png");
      this.load.image("gold_seal", "assets/sprites/gold_seal.png");
      this.load.spritesheet("temple_pillar", "assets/sprites/temple_pillar_states_2x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.animTime = 0;
      this.goldFlashAlpha = 0;
      this.roofTiltTarget = 0;
      this.roofTiltCurrent = 0;
      this.roofScaleXTarget = 1;
      this.roofScaleXCurrent = 1;
      this.roofDropOffset = 0;
      this.dustParticles = [];
      this.pillarSprites = [];
      this.pillarTags = [];
      this.slotHitZones = [];
      const { width, height } = this.scale;
      this.bgTile = this.add.tileSprite(0, 0, width, height, "blueprint_bg").setOrigin(0, 0);
      this.bgTile.setTileScale(0.65, 0.65);
      this.blueprintGfx = this.add.graphics();
      this.foundationSprite = this.add.image(0, 0, "temple_foundation").setOrigin(0.5, 0);
      this.roofContainer = this.add.container(0, 0);
      this.roofSprite = this.add.image(0, 0, "temple_roof").setOrigin(0.5, 1);
      this.roofLabelBg = this.add.graphics();
      this.roofLabelText = this.add.text(0, -40, "", {
        fontFamily: "VarelaBody, sans-serif",
        fontSize: "14px",
        color: "#ffffff",
        align: "center",
        wordWrap: { width: 320, useAdvancedWrap: true },
        stroke: "#07172d",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.roofContainer.add([this.roofSprite, this.roofLabelBg, this.roofLabelText]);
      this.stressGfx = this.add.graphics();
      this.particleGfx = this.add.graphics();
      this.sealSprite = this.add.image(0, 0, "gold_seal").setOrigin(0.5, 0.5).setAlpha(0).setScale(1.8);
      this.goldFlashRect = this.add.rectangle(0, 0, width, height, 16498468, 0).setOrigin(0, 0).setDepth(50);
      this.boundStateChange = () => this.syncFromController();
      this.boundTestStarted = () => this.onTestStarted();
      this.boundTestFailed = (detail) => this.onTestFailed(detail);
      this.boundTestPassed = () => this.onTestPassed();
      this.controller.on("stateChanged", this.boundStateChange);
      this.controller.on("testStarted", this.boundTestStarted);
      this.controller.on("testFailed", this.boundTestFailed);
      this.controller.on("testPassed", this.boundTestPassed);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", this.handleShutdown, this);
      this.computeLayout(width, height);
      this.syncFromController();
      this.onReadyCallback?.();
    }
    handleShutdown() {
      this.scale.off("resize", this.handleResize, this);
      if (this.boundStateChange) this.controller.off("stateChanged", this.boundStateChange);
      if (this.boundTestStarted) this.controller.off("testStarted", this.boundTestStarted);
      if (this.boundTestFailed) this.controller.off("testFailed", this.boundTestFailed);
      if (this.boundTestPassed) this.controller.off("testPassed", this.boundTestPassed);
    }
    handleResize(gameSize) {
      this.computeLayout(gameSize.width, gameSize.height);
      this.syncFromController();
    }
    computeLayout(viewW, viewH) {
      this.bgTile.setSize(viewW, viewH);
      this.goldFlashRect.setSize(viewW, viewH);
      const snap = this.controller.getSnapshot();
      const isTitleOrVictory = snap.screen !== "playing";
      const isCompact = viewW <= 900 || viewH <= 500;
      const leftMargin = isTitleOrVictory ? 24 : Math.min(468, Math.max(isCompact ? 286 : 322, viewW * (isCompact ? 0.42 : 0.385)));
      const topMargin = isTitleOrVictory ? 24 : isCompact ? 58 : 138;
      const bottomMargin = isTitleOrVictory ? 24 : isCompact ? 62 : 90;
      const stageX = leftMargin;
      const stageY = topMargin;
      const stageW = Math.max(240, viewW - leftMargin - 16);
      const stageH = Math.max(180, viewH - topMargin - bottomMargin);
      this.stageRect = {
        x: stageX,
        y: stageY,
        w: stageW,
        h: stageH,
        cx: stageX + stageW * 0.5,
        cy: stageY + stageH * 0.5
      };
      const level = this.controller.getCurrentLevel();
      const numSlots = isTitleOrVictory ? 4 : level.requiredPillars;
      const templeWidth = Math.min(stageW * 0.84, stageH * 1.18, 560);
      const foundationScale = templeWidth / 504;
      const foundationVisH = 97 * foundationScale;
      const pillarH = Math.min(stageH * 0.4, templeWidth * 0.38, 200);
      const roofScale = templeWidth * 1.02 / 504;
      const roofVisH = 185 * roofScale;
      const totalTempleH = roofVisH + pillarH + foundationVisH;
      const templeTopY = this.stageRect.cy - totalTempleH * 0.5;
      const roofBottomY = templeTopY + roofVisH;
      const foundationTopY = roofBottomY + pillarH;
      this.foundationSprite.setScale(foundationScale);
      this.foundationSprite.setPosition(this.stageRect.cx, foundationTopY - 26 * foundationScale);
      this.roofBasePos = {
        x: this.stageRect.cx,
        y: roofBottomY,
        w: templeWidth * 1.04,
        h: roofVisH
      };
      this.roofSprite.setScale(roofScale);
      const labelW = Math.max(180, templeWidth * 0.78);
      this.roofLabelText.setWordWrapWidth(labelW, true);
      this.roofLabelText.setFontSize(isCompact ? "11.5px" : "13.5px");
      this.roofLabelText.setPosition(0, -34 * roofScale - 6);
      const spanW = templeWidth * 0.78;
      const slotSpacing = numSlots > 1 ? spanW / (numSlots - 1) : 0;
      const startX = this.stageRect.cx - spanW * 0.5;
      const slotW = Math.min(slotSpacing * 0.72, 118);
      this.slotLayouts = [];
      for (let i = 0; i < numSlots; i++) {
        this.slotLayouts.push({
          x: startX + i * slotSpacing,
          baseY: foundationTopY,
          topY: roofBottomY,
          width: slotW,
          height: pillarH
        });
      }
      this.sealSprite.setPosition(
        this.stageRect.cx + templeWidth * 0.37,
        templeTopY + roofVisH * 0.36
      );
    }
    setDragHighlight(type, clientX = 0, clientY = 0) {
      this.hoverDragType = type;
      if (type === "pillar") {
        const pt = this.clientToCanvas(clientX, clientY);
        this.hoverSlotIndex = this.findNearestSlot(pt.x, pt.y, 130);
      } else {
        this.hoverSlotIndex = -1;
      }
    }
    hitTestDrop(type, clientX, clientY) {
      const pt = this.clientToCanvas(clientX, clientY);
      if (pt.x < this.stageRect.x - 20 || pt.x > this.stageRect.x + this.stageRect.w + 20 || pt.y < this.stageRect.y - 20 || pt.y > this.stageRect.y + this.stageRect.h + 20) {
        return { hit: false };
      }
      if (type === "roof") {
        return { hit: true };
      }
      const nearest = this.findNearestSlot(pt.x, pt.y, 260);
      return { hit: true, slotIndex: nearest >= 0 ? nearest : void 0 };
    }
    clientToCanvas(clientX, clientY) {
      const rect = this.game.canvas.getBoundingClientRect();
      return {
        x: (clientX - rect.left) / Math.max(1, rect.width) * this.scale.width,
        y: (clientY - rect.top) / Math.max(1, rect.height) * this.scale.height
      };
    }
    findNearestSlot(x, y, maxDist) {
      let bestIdx = -1;
      let bestD = maxDist;
      for (let i = 0; i < this.slotLayouts.length; i++) {
        const s = this.slotLayouts[i];
        const cy = (s.baseY + s.topY) * 0.5;
        const d = Math.hypot(x - s.x, (y - cy) * 0.7);
        if (d < bestD) {
          bestD = d;
          bestIdx = i;
        }
      }
      return bestIdx;
    }
    clearPillarObjects() {
      for (const sp of this.pillarSprites) sp?.destroy();
      for (const tag of this.pillarTags) tag?.destroy();
      for (const z of this.slotHitZones) z.destroy();
      this.pillarSprites = [];
      this.pillarTags = [];
      this.slotHitZones = [];
    }
    syncFromController() {
      const snap = this.controller.getSnapshot();
      this.computeLayout(this.scale.width, this.scale.height);
      this.clearPillarObjects();
      const isShowcase = snap.screen !== "playing";
      const level = this.controller.getCurrentLevel();
      const selectedRoof = this.controller.getSelectedRoof();
      const failure = this.controller.getLastFailure();
      if (snap.testPhase === "idle" || isShowcase) {
        this.roofTiltTarget = 0;
        this.roofScaleXTarget = 1;
        this.roofDropOffset = 0;
        this.sealSprite.setAlpha(0);
      }
      if (isShowcase || selectedRoof) {
        this.roofContainer.setVisible(true);
        this.roofSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        if (snap.testPhase === "passed") {
          this.roofSprite.setTint(16639626);
        } else if (snap.testPhase === "failed" && failure?.roofIssue) {
          this.roofSprite.setTint(16557477);
        }
        if (isShowcase) {
          this.roofLabelBg.clear();
          this.roofLabelText.setVisible(false);
        } else if (selectedRoof) {
          this.roofLabelText.setVisible(true);
          this.roofLabelText.setText(selectedRoof.text);
          const bounds = this.roofLabelText.getBounds();
          const padX = 12;
          const padY = 5;
          const boxW = Math.min(this.roofBasePos.w * 0.88, bounds.width + padX * 2);
          const boxH = bounds.height + padY * 2;
          const labelY = this.roofLabelText.y;
          this.roofLabelBg.clear();
          this.roofLabelBg.fillStyle(
            snap.testPhase === "passed" ? 7883014 : snap.testPhase === "failed" && failure?.roofIssue ? 8330525 : 597306,
            0.92
          );
          this.roofLabelBg.lineStyle(
            1.5,
            snap.testPhase === "passed" ? 16498468 : snap.testPhase === "failed" && failure?.roofIssue ? 16281969 : 6809849,
            0.95
          );
          this.roofLabelBg.fillRoundedRect(-boxW * 0.5, labelY - boxH * 0.5, boxW, boxH, 6);
          this.roofLabelBg.strokeRoundedRect(-boxW * 0.5, labelY - boxH * 0.5, boxW, boxH, 6);
        }
      } else {
        this.roofContainer.setVisible(false);
      }
      this.foundationSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      if (snap.testPhase === "passed") {
        this.foundationSprite.setTint(16639626);
      }
      const badSlots = new Set(failure?.pillarIssues.map((p) => p.slotIndex) ?? []);
      for (let i = 0; i < this.slotLayouts.length; i++) {
        const slot = this.slotLayouts[i];
        const pillar = isShowcase ? null : this.controller.getPlacedPillar(i);
        if (isShowcase || pillar) {
          const isCracked = !isShowcase && snap.testPhase === "failed" && badSlots.has(i);
          const pillarScale = slot.height / 319;
          const sprite = this.add.sprite(slot.x, slot.baseY + 4 * pillarScale, "temple_pillar", isCracked ? 1 : 0).setOrigin(0.5, 1).setScale(pillarScale);
          if (snap.testPhase === "passed") {
            sprite.setTint(16639626);
          } else if (isCracked) {
            sprite.setTint(16557477);
          }
          this.pillarSprites.push(sprite);
          if (!isShowcase && pillar) {
            const tagY = (slot.baseY + slot.topY) * 0.52;
            const container = this.add.container(slot.x, tagY);
            const tagText = this.add.text(0, 0, pillar.shortLabel, {
              fontFamily: "VarelaBody, sans-serif",
              fontSize: this.scale.width <= 900 ? "10.5px" : "12px",
              color: isCracked ? "#fecaca" : snap.testPhase === "passed" ? "#fef3c7" : "#eef7ff",
              align: "center",
              wordWrap: { width: Math.max(76, slot.width * 0.98) }
            }).setOrigin(0.5, 0.5);
            const tb = tagText.getBounds();
            const bg = this.add.graphics();
            const bw = Math.max(66, tb.width + 14);
            const bh = tb.height + 10;
            bg.fillStyle(
              isCracked ? 8330525 : snap.testPhase === "passed" ? 7883014 : 597306,
              0.92
            );
            bg.lineStyle(
              1.5,
              isCracked ? 16281969 : snap.testPhase === "passed" ? 16498468 : 6220500,
              0.95
            );
            bg.fillRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 6);
            bg.strokeRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 6);
            container.add([bg, tagText]);
            this.pillarTags.push(container);
          } else {
            this.pillarTags.push(null);
          }
        } else {
          this.pillarSprites.push(null);
          this.pillarTags.push(null);
        }
        if (!isShowcase) {
          const zone = this.add.zone(slot.x, (slot.baseY + slot.topY) * 0.5, Math.max(64, slot.width), slot.height).setInteractive({ useHandCursor: true });
          zone.on("pointerdown", () => {
            this.controller.removePillar(i);
          });
          this.slotHitZones.push(zone);
        }
      }
      this.blueprintGfx.setDepth(5);
      this.foundationSprite.setDepth(10);
      for (const sp of this.pillarSprites) sp?.setDepth(12);
      this.roofContainer.setDepth(15);
      this.stressGfx.setDepth(20);
      for (const tag of this.pillarTags) tag?.setDepth(24);
      this.particleGfx.setDepth(28);
      this.sealSprite.setDepth(32);
      this.goldFlashRect.setDepth(40);
      if (isShowcase && level) {
        this.roofTiltTarget = 0;
        this.roofScaleXTarget = 1;
      }
    }
    onTestStarted() {
      this.roofTiltTarget = 0;
      this.roofScaleXTarget = 1;
      this.roofDropOffset = 6;
      this.syncFromController();
    }
    onTestFailed(detail) {
      let tiltDir = 1;
      if (detail.roofIssue?.kind === "broad") {
        this.roofScaleXTarget = 1.18;
        tiltDir = -1;
      } else if (detail.roofIssue?.kind === "narrow") {
        this.roofScaleXTarget = 0.68;
        tiltDir = 1;
      } else if (detail.pillarIssues.length > 0) {
        const firstBad = detail.pillarIssues[0].slotIndex;
        tiltDir = firstBad < this.slotLayouts.length / 2 ? -1 : 1;
      }
      this.roofTiltTarget = import_phaser.default.Math.DegToRad(10.5 * tiltDir);
      this.roofDropOffset = 10;
      this.cameras.main.shake(260, 6e-3);
      for (const issue of detail.pillarIssues) {
        const slot = this.slotLayouts[issue.slotIndex];
        if (slot) {
          this.spawnDustBurst(slot.x, (slot.baseY + slot.topY) * 0.5, 28, 16557477, 14873599);
        }
      }
      if (detail.roofIssue) {
        this.spawnDustBurst(this.roofBasePos.x, this.roofBasePos.y - 24, 18, 16281969, 16708338);
      }
    }
    onTestPassed() {
      this.roofTiltTarget = 0;
      this.roofScaleXTarget = 1;
      this.roofDropOffset = 0;
      this.goldFlashAlpha = 0.55;
      this.sealSprite.setAlpha(1).setScale(1.65).setAngle(-18);
      const sealTargetScale = this.scale.width <= 900 ? 0.34 : 0.44;
      this.tweens.add({
        targets: this.sealSprite,
        scale: sealTargetScale,
        angle: -8,
        duration: 420,
        ease: "Back.easeOut"
      });
      this.spawnDustBurst(this.roofBasePos.x, this.roofBasePos.y - 45, 36, 16498468, 16708551, -60);
      for (const slot of this.slotLayouts) {
        this.spawnDustBurst(slot.x, slot.topY + 12, 12, 16639626, 6809849, -40);
      }
    }
    spawnDustBurst(cx, cy, count, colorA, colorB, upBias = 0) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 35 + Math.random() * 140;
        const maxLife = 0.55 + Math.random() * 0.55;
        this.dustParticles.push({
          x: cx + (Math.random() - 0.5) * 48,
          y: cy + (Math.random() - 0.5) * 56,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed + upBias,
          size: 2.5 + Math.random() * 4.5,
          alpha: 1,
          life: maxLife,
          maxLife,
          color: i % 2 === 0 ? colorA : colorB,
          gravity: upBias < 0 ? 110 : 280
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.controller.step(dt);
      this.animTime += dt;
      const lerp = Math.min(1, dt * 8.5);
      this.roofTiltCurrent = import_phaser.default.Math.Linear(this.roofTiltCurrent, this.roofTiltTarget, lerp);
      this.roofScaleXCurrent = import_phaser.default.Math.Linear(
        this.roofScaleXCurrent,
        this.roofScaleXTarget,
        lerp
      );
      const snap = this.controller.getSnapshot();
      const testingJitter = snap.testPhase === "testing" ? Math.sin(this.animTime * 48) * 1.8 : 0;
      this.roofContainer.setPosition(
        this.roofBasePos.x + testingJitter,
        this.roofBasePos.y + this.roofDropOffset * (snap.testPhase === "testing" ? 0.5 : 1)
      );
      this.roofContainer.setRotation(this.roofTiltCurrent);
      this.roofSprite.setScale(
        this.roofBasePos.w / 504 * this.roofScaleXCurrent,
        this.roofBasePos.w / 504
      );
      if (this.goldFlashAlpha > 0) {
        this.goldFlashAlpha = Math.max(0, this.goldFlashAlpha - dt * 0.95);
        this.goldFlashRect.setAlpha(this.goldFlashAlpha);
      }
      this.drawBlueprintGuides(snap);
      this.drawStressLines(snap);
      this.updateAndDrawParticles(dt);
    }
    drawBlueprintGuides(snap) {
      const g = this.blueprintGfx;
      g.clear();
      const { x, y, w, h } = this.stageRect;
      g.lineStyle(1, 8246268, 0.24);
      g.strokeRect(x + 6, y + 6, w - 12, h - 12);
      g.lineStyle(1, 8246268, 0.3);
      const step = 28;
      for (let tx = x + 20; tx < x + w - 20; tx += step) {
        const tall = (tx - x) % (step * 4) < step ? 8 : 4;
        g.lineBetween(tx, y + 6, tx, y + 6 + tall);
        g.lineBetween(tx, y + h - 6, tx, y + h - 6 - tall);
      }
      if (snap.screen !== "playing") return;
      const roofHover = this.hoverDragType === "roof";
      if (!snap.selectedRoofId || roofHover) {
        const rw = this.roofBasePos.w * 0.94;
        const rh = this.roofBasePos.h * 0.72;
        const rx = this.roofBasePos.x;
        const ry = this.roofBasePos.y;
        const pulse = 0.55 + 0.35 * Math.sin(this.animTime * 4);
        g.lineStyle(roofHover ? 3 : 2, roofHover ? 6809849 : 8246268, roofHover ? 0.95 : pulse);
        g.fillStyle(798034, roofHover ? 0.42 : 0.22);
        g.beginPath();
        g.moveTo(rx - rw * 0.5, ry);
        g.lineTo(rx, ry - rh);
        g.lineTo(rx + rw * 0.5, ry);
        g.closePath();
        g.fillPath();
        g.strokePath();
      }
      for (let i = 0; i < this.slotLayouts.length; i++) {
        const slot = this.slotLayouts[i];
        const occupied = snap.placedPillarIds[i] !== null;
        const isHovered = this.hoverDragType === "pillar" && this.hoverSlotIndex === i;
        if (!occupied || isHovered) {
          const sw = Math.min(slot.width * 0.58, 62);
          const pulse = 0.45 + 0.3 * Math.sin(this.animTime * 3.5 + i);
          g.lineStyle(isHovered ? 3 : 1.8, isHovered ? 6220500 : 8246268, isHovered ? 0.95 : pulse);
          g.fillStyle(731725, isHovered ? 0.45 : 0.18);
          g.fillRoundedRect(slot.x - sw * 0.5, slot.topY + 4, sw, slot.height - 8, 5);
          g.strokeRoundedRect(slot.x - sw * 0.5, slot.topY + 4, sw, slot.height - 8, 5);
          g.lineStyle(1, 8246268, 0.3);
          g.lineBetween(slot.x, slot.topY + 12, slot.x, slot.baseY - 12);
        }
      }
    }
    drawStressLines(snap) {
      const g = this.stressGfx;
      g.clear();
      const isShowcase = snap.screen !== "playing";
      const hasRoof = isShowcase || snap.selectedRoofId !== null;
      if (!hasRoof && snap.testPhase === "idle") return;
      const failure = this.controller.getLastFailure();
      const badSlots = new Set(failure?.pillarIssues.map((p) => p.slotIndex) ?? []);
      let lineColor = 3718648;
      let glowColor = 6809849;
      let baseAlpha = 0.55;
      let flowSpeed = 1.4;
      if (snap.testPhase === "testing") {
        lineColor = 3718648;
        glowColor = 10875900;
        baseAlpha = 0.92;
        flowSpeed = 4.6;
      } else if (snap.testPhase === "failed") {
        lineColor = 15680580;
        glowColor = 16557477;
        baseAlpha = 0.92;
        flowSpeed = 3.2;
      } else if (snap.testPhase === "passed") {
        lineColor = 16498468;
        glowColor = 16707722;
        baseAlpha = 0.95;
        flowSpeed = 2.8;
      } else if (isShowcase) {
        lineColor = 3718648;
        glowColor = 16639626;
        baseAlpha = 0.55;
        flowSpeed = 1.5;
      }
      const apexX = this.roofBasePos.x;
      const apexY = this.roofBasePos.y - this.roofBasePos.h * 0.72;
      const beamY = this.roofBasePos.y - 6;
      if (snap.testPhase === "testing" || snap.testPhase === "failed") {
        const arrowY = apexY - 28 + Math.sin(this.animTime * 10) * 4;
        for (const offsetX of [-56, 0, 56]) {
          const ax = apexX + offsetX;
          g.lineStyle(3, glowColor, 0.9);
          g.lineBetween(ax, arrowY - 18, ax, arrowY + 4);
          g.lineBetween(ax - 7, arrowY - 4, ax, arrowY + 5);
          g.lineBetween(ax + 7, arrowY - 4, ax, arrowY + 5);
        }
      }
      for (let i = 0; i < this.slotLayouts.length; i++) {
        const slot = this.slotLayouts[i];
        const occupied = isShowcase || snap.placedPillarIds[i] !== null;
        const isBad = snap.testPhase === "failed" && (!occupied || badSlots.has(i));
        const cMain = isBad ? 15680580 : lineColor;
        const cGlow = isBad ? 16557477 : glowColor;
        g.lineStyle(5, cGlow, baseAlpha * 0.28);
        g.lineBetween(apexX, apexY, slot.x, beamY);
        g.lineStyle(2, cMain, baseAlpha);
        g.lineBetween(apexX, apexY, slot.x, beamY);
        const t1 = (this.animTime * flowSpeed + i * 0.21) % 1;
        const px1 = import_phaser.default.Math.Linear(apexX, slot.x, t1);
        const py1 = import_phaser.default.Math.Linear(apexY, beamY, t1);
        g.fillStyle(cGlow, 0.95);
        g.fillCircle(px1, py1, snap.testPhase === "testing" ? 4.5 : 3.2);
        if (occupied) {
          if (isBad) {
            g.lineStyle(2.5, 15680580, 0.95);
            g.beginPath();
            g.moveTo(slot.x, slot.topY);
            const steps = 6;
            for (let s = 1; s <= steps; s++) {
              const frac = s / steps;
              const jag = s === steps ? 0 : s % 2 === 0 ? -9 : 9;
              g.lineTo(slot.x + jag, import_phaser.default.Math.Linear(slot.topY, slot.baseY, frac));
            }
            g.strokePath();
          } else {
            g.lineStyle(5, cGlow, baseAlpha * 0.25);
            g.lineBetween(slot.x, slot.topY + 4, slot.x, slot.baseY);
            g.lineStyle(2, cMain, baseAlpha);
            g.lineBetween(slot.x, slot.topY + 4, slot.x, slot.baseY);
            const t2 = (this.animTime * flowSpeed + i * 0.21 + 0.5) % 1;
            const py2 = import_phaser.default.Math.Linear(slot.topY + 6, slot.baseY, t2);
            g.fillStyle(cGlow, 0.95);
            g.fillCircle(slot.x, py2, snap.testPhase === "testing" ? 4.5 : 3.2);
          }
        }
      }
      if (this.slotLayouts.length >= 2) {
        const leftX = this.slotLayouts[0].x;
        const rightX = this.slotLayouts[this.slotLayouts.length - 1].x;
        g.lineStyle(4, glowColor, baseAlpha * 0.26);
        g.lineBetween(leftX, beamY, rightX, beamY);
        g.lineStyle(1.8, lineColor, baseAlpha);
        g.lineBetween(leftX, beamY, rightX, beamY);
      }
    }
    updateAndDrawParticles(dt) {
      const g = this.particleGfx;
      g.clear();
      for (let i = this.dustParticles.length - 1; i >= 0; i--) {
        const p = this.dustParticles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.dustParticles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha = Math.max(0, p.life / p.maxLife);
        g.fillStyle(p.color, p.alpha);
        g.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }
    }
  };

  // src/ui/BlueprintUI.ts
  var BlueprintUI = class {
    constructor(controller, getScene) {
      this.controller = controller;
      this.getScene = getScene;
      this.bindStaticEvents();
      this.bindControllerEvents();
      this.renderLevelDots(this.controller.getSnapshot());
      this.renderCurrentLevel();
      this.renderState(this.controller.getSnapshot());
    }
    controller;
    getScene;
    hudBar = document.getElementById("hud-bar");
    workspace = document.getElementById("workspace");
    titleScreen = document.getElementById("title-screen");
    victoryScreen = document.getElementById("victory-screen");
    bpCodeEl = document.getElementById("hud-bp-code");
    bpTitleEl = document.getElementById("hud-bp-title");
    levelDotsEl = document.getElementById("hud-level-dots");
    scoreEl = document.getElementById("hud-score");
    btnHint = document.getElementById("btn-hint");
    btnMute = document.getElementById("btn-mute");
    muteIcon = document.getElementById("mute-icon");
    muteLabel = document.getElementById("mute-label");
    passageGradeEl = document.getElementById("passage-grade");
    passageTextEl = document.getElementById("passage-text");
    roofListEl = document.getElementById("roof-list");
    pillarListEl = document.getElementById("pillar-list");
    pillarCounterEl = document.getElementById("pillar-counter");
    hintBanner = document.getElementById("hint-banner");
    hintTextEl = document.getElementById("hint-text");
    btnCloseHint = document.getElementById("btn-close-hint");
    feedbackBanner = document.getElementById("feedback-banner");
    feedbackTag = document.getElementById("feedback-tag");
    feedbackText = document.getElementById("feedback-text");
    btnClear = document.getElementById("btn-clear");
    btnLoadTest = document.getElementById("btn-load-test");
    btnNextLevel = document.getElementById("btn-next-level");
    btnStart = document.getElementById("btn-start");
    btnPlayAgain = document.getElementById("btn-play-again");
    dossierPanel = document.getElementById("dossier-panel");
    victoryScoreEl = document.getElementById("victory-score");
    victoryCountEl = document.getElementById("victory-count");
    dragGhost = document.getElementById("drag-ghost");
    dragState = null;
    enableStartButton() {
      this.btnStart.disabled = false;
    }
    setMobileTab(tab) {
      this.dossierPanel.dataset.mobileTab = tab;
      this.dossierPanel.querySelectorAll("[data-tab-btn]").forEach((btn) => {
        const isActive = btn.dataset.tabBtn === tab;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
      });
    }
    bindStaticEvents() {
      this.dossierPanel.querySelectorAll("[data-tab-btn]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const tab = btn.dataset.tabBtn;
          if (tab) this.setMobileTab(tab);
        });
      });
      this.btnStart.addEventListener("click", () => {
        this.controller.startGame();
      });
      this.btnPlayAgain.addEventListener("click", () => {
        this.controller.restartGame();
      });
      this.btnClear.addEventListener("click", () => {
        this.hideFeedback();
        this.controller.clearTemple();
      });
      this.btnLoadTest.addEventListener("click", () => {
        this.controller.runLoadTest();
      });
      this.btnNextLevel.addEventListener("click", () => {
        this.hideFeedback();
        this.hintBanner.classList.add("hidden");
        this.controller.nextLevel();
      });
      this.btnHint.addEventListener("click", () => {
        this.controller.requestHint();
      });
      this.btnCloseHint.addEventListener("click", () => {
        this.hintBanner.classList.add("hidden");
      });
      this.btnMute.addEventListener("click", () => {
        this.controller.toggleMute();
      });
      window.addEventListener("pointermove", (e) => this.handlePointerMove(e));
      window.addEventListener("pointerup", (e) => this.handlePointerUp(e));
      window.addEventListener("pointercancel", () => this.cancelDrag());
      window.addEventListener("keydown", (e) => {
        const snap = this.controller.getSnapshot();
        if (snap.screen === "title" && !this.btnStart.disabled && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.controller.startGame();
        } else if (snap.screen === "playing" && e.key === "Enter") {
          if (snap.testPhase === "passed") {
            this.controller.nextLevel();
          } else if (snap.testPhase === "idle" || snap.testPhase === "failed") {
            this.controller.runLoadTest();
          }
        }
      });
    }
    bindControllerEvents() {
      this.controller.on("levelLoaded", () => {
        this.hideFeedback();
        this.hintBanner.classList.add("hidden");
        this.setMobileTab("passage");
        this.renderCurrentLevel();
      });
      this.controller.on("stateChanged", (snap) => {
        this.renderState(snap);
      });
      this.controller.on("testStarted", () => {
        this.showFeedback("info", "STRUCTURAL LOAD TEST", "Applying weight across roof truss and supporting columns\u2026");
      });
      this.controller.on("testFailed", (detail) => {
        this.showFeedback("error", "STRUCTURE UNSTABLE!", detail.summary);
      });
      this.controller.on("testPassed", (level, bonusScore) => {
        this.hintBanner.classList.add("hidden");
        this.showFeedback(
          "success",
          "BLUEPRINT APPROVED!",
          `Solid engineering on "${level.title}"! Main Idea roof and all ${level.requiredPillars} supporting detail pillars held firm (+${bonusScore} pts).`
        );
      });
      this.controller.on("hintRequested", (hintText) => {
        this.hintTextEl.textContent = hintText;
        this.hintBanner.classList.remove("hidden");
      });
    }
    renderLevelDots(snap) {
      this.levelDotsEl.innerHTML = "";
      BLUEPRINT_LEVELS.forEach((lvl, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "level-dot";
        if (idx === snap.levelIndex) btn.classList.add("active");
        if (snap.completedLevels.includes(lvl.id)) btn.classList.add("done");
        btn.textContent = snap.completedLevels.includes(lvl.id) ? `${idx + 1}\u2713` : `${idx + 1}`;
        btn.title = `${lvl.code}: ${lvl.title}`;
        btn.addEventListener("click", () => {
          this.controller.goToLevel(idx);
        });
        this.levelDotsEl.appendChild(btn);
      });
    }
    renderCurrentLevel() {
      const level = this.controller.getCurrentLevel();
      this.bpCodeEl.textContent = level.code;
      this.bpTitleEl.textContent = level.title;
      this.passageGradeEl.textContent = level.gradeTag;
      this.passageTextEl.textContent = level.passage;
      this.roofListEl.innerHTML = "";
      level.roofs.forEach((roof) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "choice-card roof-card";
        card.dataset.roofId = roof.id;
        card.innerHTML = `
        <span class="card-glyph">\u25B2</span>
        <span class="card-text"></span>
        <span class="card-status">ROOF</span>
      `;
        card.querySelector(".card-text").textContent = roof.text;
        card.addEventListener("pointerdown", (e) => {
          if (e.button !== 0 && e.pointerType === "mouse") return;
          this.startCardDrag(e, "roof", roof.id, roof.text);
        });
        this.roofListEl.appendChild(card);
      });
      this.pillarListEl.innerHTML = "";
      level.pillars.forEach((pillar) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "choice-card pillar-card";
        card.dataset.pillarId = pillar.id;
        card.innerHTML = `
        <span class="card-glyph">\u2551</span>
        <span class="card-text"></span>
        <span class="card-status">PLACED</span>
      `;
        card.querySelector(".card-text").textContent = pillar.text;
        card.addEventListener("pointerdown", (e) => {
          if (e.button !== 0 && e.pointerType === "mouse") return;
          this.startCardDrag(e, "pillar", pillar.id, pillar.shortLabel);
        });
        this.pillarListEl.appendChild(card);
      });
    }
    startCardDrag(e, type, id, label) {
      const snap = this.controller.getSnapshot();
      if (snap.screen !== "playing" || snap.testPhase === "testing" || snap.testPhase === "passed") {
        return;
      }
      this.controller.unlockAndStartAudio();
      this.dragState = {
        active: true,
        moved: false,
        type,
        id,
        label,
        startX: e.clientX,
        startY: e.clientY
      };
    }
    handlePointerMove(e) {
      if (!this.dragState || !this.dragState.active) return;
      const dist = Math.hypot(e.clientX - this.dragState.startX, e.clientY - this.dragState.startY);
      if (!this.dragState.moved && dist > 10) {
        this.dragState.moved = true;
        this.dragGhost.textContent = `${this.dragState.type === "roof" ? "\u25B2" : "\u2551"} ${this.dragState.label}`;
        this.dragGhost.classList.remove("hidden");
      }
      if (this.dragState.moved) {
        this.dragGhost.style.left = `${e.clientX}px`;
        this.dragGhost.style.top = `${e.clientY}px`;
        this.getScene()?.setDragHighlight(this.dragState.type, e.clientX, e.clientY);
      }
    }
    handlePointerUp(e) {
      if (!this.dragState || !this.dragState.active) return;
      const state = this.dragState;
      this.cancelDrag();
      if (!state.moved) {
        if (state.type === "roof") {
          this.controller.selectRoof(state.id);
        } else {
          this.controller.placePillar(state.id);
        }
        return;
      }
      const hit = this.getScene()?.hitTestDrop(state.type, e.clientX, e.clientY);
      if (hit?.hit) {
        if (state.type === "roof") {
          this.controller.selectRoof(state.id);
        } else {
          this.controller.placePillar(state.id, hit.slotIndex);
        }
      }
    }
    cancelDrag() {
      this.dragState = null;
      this.dragGhost.classList.add("hidden");
      this.getScene()?.setDragHighlight("none");
    }
    renderState(snap) {
      const isPlaying = snap.screen === "playing";
      this.titleScreen.classList.toggle("hidden", snap.screen !== "title");
      this.victoryScreen.classList.toggle("hidden", snap.screen !== "victory");
      this.hudBar.classList.toggle("hidden", !isPlaying);
      this.workspace.classList.toggle("hidden", !isPlaying);
      this.scoreEl.textContent = `Score: ${snap.score}`;
      this.victoryScoreEl.textContent = String(snap.score);
      this.victoryCountEl.textContent = `${snap.completedLevels.length} / ${snap.totalLevels}`;
      this.btnMute.setAttribute("aria-pressed", String(snap.muted));
      this.muteIcon.textContent = snap.muted ? "\u2715" : "\u266A";
      this.muteLabel.textContent = snap.muted ? "Muted" : "Sound";
      this.btnHint.classList.toggle(
        "pulse-hint",
        isPlaying && snap.failCountOnLevel >= 2 && snap.testPhase !== "passed"
      );
      this.renderLevelDots(snap);
      const level = this.controller.getCurrentLevel();
      const placedCount = snap.placedPillarIds.filter(Boolean).length;
      this.pillarCounterEl.textContent = `${placedCount} / ${level.requiredPillars}`;
      const failure = this.controller.getLastFailure();
      const badPillarIds = new Set(failure?.pillarIssues.map((p) => p.pillarId) ?? []);
      this.roofListEl.querySelectorAll(".roof-card").forEach((card) => {
        const id = card.dataset.roofId ?? "";
        const isSelected = snap.selectedRoofId === id;
        const isBad = isSelected && snap.testPhase === "failed" && Boolean(failure?.roofIssue);
        const isGold = isSelected && snap.testPhase === "passed";
        card.classList.toggle("placed", isSelected && !isBad && !isGold);
        card.classList.toggle("error-flag", isBad);
        card.classList.toggle("gold-flag", isGold);
        const status = card.querySelector(".card-status");
        status.textContent = isGold ? "SOLID" : isBad ? "UNSTABLE" : "ROOF";
      });
      this.pillarListEl.querySelectorAll(".pillar-card").forEach((card) => {
        const id = card.dataset.pillarId ?? "";
        const slotIdx = snap.placedPillarIds.indexOf(id);
        const isPlaced = slotIdx !== -1;
        const isBad = isPlaced && snap.testPhase === "failed" && badPillarIds.has(id);
        const isGold = isPlaced && snap.testPhase === "passed";
        card.classList.toggle("placed", isPlaced && !isBad && !isGold);
        card.classList.toggle("error-flag", isBad);
        card.classList.toggle("gold-flag", isGold);
        const status = card.querySelector(".card-status");
        status.textContent = isGold ? "SOLID" : isBad ? "CRUMBLED" : `SLOT ${slotIdx + 1}`;
      });
      const testing = snap.testPhase === "testing";
      const passed = snap.testPhase === "passed";
      this.btnClear.disabled = testing || passed;
      this.btnLoadTest.classList.toggle("hidden", passed);
      this.btnLoadTest.disabled = testing;
      this.btnLoadTest.textContent = testing ? "Testing Load\u2026" : "Run Load Test";
      this.btnNextLevel.classList.toggle("hidden", !passed);
      this.btnNextLevel.textContent = snap.levelIndex + 1 < snap.totalLevels ? "Next Blueprint \u2192" : "Finish Exhibition \u2192";
    }
    showFeedback(kind, tag, text) {
      this.feedbackBanner.classList.remove("hidden", "error", "success");
      if (kind === "error") this.feedbackBanner.classList.add("error");
      if (kind === "success") this.feedbackBanner.classList.add("success");
      this.feedbackTag.textContent = tag;
      this.feedbackText.textContent = text;
    }
    hideFeedback() {
      this.feedbackBanner.classList.add("hidden");
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
      if (submitter._renderOptions) {
        submitter._renderOptions.wrapFrame = !hwRepeat;
      }
      if (hwRepeat && this.uvMatrix) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const controller = new GameController();
    const templeScene = new TempleScene();
    let activeScene = null;
    const ui = new BlueprintUI(controller, () => activeScene);
    templeScene.bindController(controller, () => {
      activeScene = templeScene;
      ui.enableStartButton();
    });
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "phaser-container",
      backgroundColor: "#08182e",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: (game) => {
          enableTileSpriteHardwareRepeat(game);
          game.canvas.addEventListener("webglcontextlost", (ev) => {
            ev.preventDefault();
          });
        }
      },
      scene: [templeScene]
    });
    const gameHandle = {
      get state() {
        return controller.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          controller.step(dt);
        }
      },
      pause() {
        controller.setPaused(true);
        phaserGame.scene.pause("TempleScene");
      },
      resume() {
        controller.setPaused(false);
        phaserGame.scene.resume("TempleScene");
      },
      selectRoof(roofId) {
        controller.selectRoof(roofId);
      },
      placePillar(pillarId, slotIndex) {
        controller.placePillar(pillarId, slotIndex);
      },
      removePillar(slotIndex) {
        controller.removePillar(slotIndex);
      },
      runLoadTest() {
        controller.runLoadTest();
      },
      nextLevel() {
        controller.nextLevel();
      },
      goToLevel(index) {
        controller.goToLevel(index);
      },
      restartGame() {
        controller.restartGame();
      }
    };
    window.game = gameHandle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXhqUUJ6MC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9sZXZlbHMudHMiLCAiLi4vc3JjL2dhbWUvR2FtZUNvbnRyb2xsZXIudHMiLCAiLi4vc3JjL2dhbWUvVGVtcGxlU2NlbmUudHMiLCAiLi4vc3JjL3VpL0JsdWVwcmludFVJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHYW1lQ29udHJvbGxlciB9IGZyb20gJy4vZ2FtZS9HYW1lQ29udHJvbGxlcic7XG5pbXBvcnQgeyBUZW1wbGVTY2VuZSB9IGZyb20gJy4vZ2FtZS9UZW1wbGVTY2VuZSc7XG5pbXBvcnQgeyBCbHVlcHJpbnRVSSB9IGZyb20gJy4vdWkvQmx1ZXByaW50VUknO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAoazogc3RyaW5nKSA9PiB1bmtub3duIH0gfSlcbiAgICA/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHsgX3JlbmRlck9wdGlvbnM/OiB7IHdyYXBGcmFtZT86IGJvb2xlYW4gfSB9XG4gICAgfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHtcbiAgICAgICAgX2h3UmVwZWF0UGF0Y2hlZD86IGJvb2xlYW47XG4gICAgICAgIHJ1bj86IChjdHg6IHVua25vd24sIGdvOiB1bmtub3duLCBlbDogdW5rbm93bikgPT4gdm9pZDtcbiAgICAgICAgZnJhbWU/OiB7XG4gICAgICAgICAgdTA6IG51bWJlcjtcbiAgICAgICAgICB2MDogbnVtYmVyO1xuICAgICAgICAgIHUxOiBudW1iZXI7XG4gICAgICAgICAgdjE6IG51bWJlcjtcbiAgICAgICAgICBzb3VyY2U/OiB7IGdsVGV4dHVyZT86IHsgd3JhcFM6IG51bWJlcjsgd3JhcFQ6IG51bWJlciB9IH07XG4gICAgICAgIH07XG4gICAgICAgIHV2TWF0cml4PzogeyBxdWFkOiBudW1iZXJbXSB9O1xuICAgICAgfVxuICAgIHwgdW5kZWZpbmVkO1xuXG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkIHx8ICF0ZXh0dXJlci5ydW4pIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uIChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGY/LnUwID09PSAwICYmXG4gICAgICBmPy52MCA9PT0gMSAmJlxuICAgICAgZj8udTEgPT09IDEgJiZcbiAgICAgIGY/LnYxID09PSAwO1xuICAgIGlmIChzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMpIHtcbiAgICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgfVxuICAgIGlmIChod1JlcGVhdCAmJiB0aGlzLnV2TWF0cml4KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgY29uc3QgY29udHJvbGxlciA9IG5ldyBHYW1lQ29udHJvbGxlcigpO1xuICBjb25zdCB0ZW1wbGVTY2VuZSA9IG5ldyBUZW1wbGVTY2VuZSgpO1xuICBsZXQgYWN0aXZlU2NlbmU6IFRlbXBsZVNjZW5lIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3QgdWkgPSBuZXcgQmx1ZXByaW50VUkoY29udHJvbGxlciwgKCkgPT4gYWN0aXZlU2NlbmUpO1xuXG4gIHRlbXBsZVNjZW5lLmJpbmRDb250cm9sbGVyKGNvbnRyb2xsZXIsICgpID0+IHtcbiAgICBhY3RpdmVTY2VuZSA9IHRlbXBsZVNjZW5lO1xuICAgIHVpLmVuYWJsZVN0YXJ0QnV0dG9uKCk7XG4gIH0pO1xuXG4gIGNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ3BoYXNlci1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMwODE4MmUnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IChnYW1lKSA9PiB7XG4gICAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lKTtcbiAgICAgICAgZ2FtZS5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChldikgPT4ge1xuICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIH0pO1xuICAgICAgfSxcbiAgICB9LFxuICAgIHNjZW5lOiBbdGVtcGxlU2NlbmVdLFxuICB9KTtcblxuICAvLyBFeHBvc2UgdHlwZWQgd2luZG93LmdhbWUgaGFuZGxlIGZvciBkZXRlcm1pbmlzdGljIHRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIGNvbnN0IGdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGNvbnRyb2xsZXIuZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgY29udHJvbGxlci5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgY29udHJvbGxlci5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICBwaGFzZXJHYW1lLnNjZW5lLnBhdXNlKCdUZW1wbGVTY2VuZScpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgY29udHJvbGxlci5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgcGhhc2VyR2FtZS5zY2VuZS5yZXN1bWUoJ1RlbXBsZVNjZW5lJyk7XG4gICAgfSxcbiAgICBzZWxlY3RSb29mKHJvb2ZJZDogc3RyaW5nKSB7XG4gICAgICBjb250cm9sbGVyLnNlbGVjdFJvb2Yocm9vZklkKTtcbiAgICB9LFxuICAgIHBsYWNlUGlsbGFyKHBpbGxhcklkOiBzdHJpbmcsIHNsb3RJbmRleD86IG51bWJlcikge1xuICAgICAgY29udHJvbGxlci5wbGFjZVBpbGxhcihwaWxsYXJJZCwgc2xvdEluZGV4KTtcbiAgICB9LFxuICAgIHJlbW92ZVBpbGxhcihzbG90SW5kZXg6IG51bWJlcikge1xuICAgICAgY29udHJvbGxlci5yZW1vdmVQaWxsYXIoc2xvdEluZGV4KTtcbiAgICB9LFxuICAgIHJ1bkxvYWRUZXN0KCkge1xuICAgICAgY29udHJvbGxlci5ydW5Mb2FkVGVzdCgpO1xuICAgIH0sXG4gICAgbmV4dExldmVsKCkge1xuICAgICAgY29udHJvbGxlci5uZXh0TGV2ZWwoKTtcbiAgICB9LFxuICAgIGdvVG9MZXZlbChpbmRleDogbnVtYmVyKSB7XG4gICAgICBjb250cm9sbGVyLmdvVG9MZXZlbChpbmRleCk7XG4gICAgfSxcbiAgICByZXN0YXJ0R2FtZSgpIHtcbiAgICAgIGNvbnRyb2xsZXIucmVzdGFydEdhbWUoKTtcbiAgICB9LFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gZ2FtZUhhbmRsZTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB0eXBlIHsgQmx1ZXByaW50TGV2ZWwgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBCTFVFUFJJTlRfTEVWRUxTOiBCbHVlcHJpbnRMZXZlbFtdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgY29kZTogJ0JQLTAxJyxcbiAgICBncmFkZVRhZzogJ0dyYWRlIDJcdTIwMTMzJyxcbiAgICB0aXRsZTogJ0J1c3kgSG9uZXliZWVzJyxcbiAgICBwYXNzYWdlOlxuICAgICAgJ0V2ZXJ5IGhvbmV5YmVlIGluIGEgaGl2ZSBoYXMgYW4gaW1wb3J0YW50IGpvYiB0aGF0IGhlbHBzIHRoZSBjb2xvbnkgc3Vydml2ZS4gVGhlIHF1ZWVuIGJlZSBzdGF5cyBpbnNpZGUgYW5kIGxheXMgdGhvdXNhbmRzIG9mIGVnZ3MgdG8ga2VlcCB0aGUgaGl2ZSBncm93aW5nLiBXb3JrZXIgYmVlcyBmbHkgZnJvbSBmbG93ZXIgdG8gZmxvd2VyIGdhdGhlcmluZyBzd2VldCBuZWN0YXIgdG8gdHVybiBpbnRvIGhvbmV5LiBNZWFud2hpbGUsIGd1YXJkIGJlZXMgd2FpdCBhdCB0aGUgZW50cmFuY2UgdG8gY2hhc2UgYXdheSBodW5ncnkgaW50cnVkZXJzLicsXG4gICAgcmVxdWlyZWRQaWxsYXJzOiAzLFxuICAgIGhpbnRSb29mOlxuICAgICAgJ0xvb2sgZm9yIHRoZSByb29mIGJlYW0gdGhhdCBleHBsYWlucyBob3cgQUxMIHRoZSBiZWVzIGluIHRoZSBoaXZlIHdvcmsgdG9nZXRoZXIsIG5vdCBqdXN0IG9uZSBiZWUgb3IgYWxsIGluc2VjdHMuJyxcbiAgICBoaW50UGlsbGFyczpcbiAgICAgICdDaG9vc2UgdGhlIDMgZGV0YWlscyBzdHJhaWdodCBmcm9tIHRoZSBwYXNzYWdlIGFib3V0IGpvYnMgaW5zaWRlIHRoZSBoaXZlIChxdWVlbiwgd29ya2VycywgYW5kIGd1YXJkcykuJyxcbiAgICByb29mczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3IxX2Jyb2FkJyxcbiAgICAgICAgdGV4dDogJ0luc2VjdHMgYXJlIHRoZSBtb3N0IGltcG9ydGFudCBhbmltYWxzIG9uIEVhcnRoLicsXG4gICAgICAgIGtpbmQ6ICdicm9hZCcsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdUb28gYnJvYWQhIFRoaXMgcGFzc2FnZSBpcyBvbmx5IGFib3V0IGhvbmV5YmVlcyBpbiBhIGhpdmUsIG5vdCBldmVyeSBpbnNlY3Qgb24gRWFydGguJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncjFfY29ycmVjdCcsXG4gICAgICAgIHRleHQ6ICdIb25leWJlZXMgZWFjaCBkbyBzcGVjaWFsIGpvYnMgdG8ga2VlcCB0aGVpciBoaXZlIGFsaXZlLicsXG4gICAgICAgIGtpbmQ6ICdjb3JyZWN0JyxcbiAgICAgICAgZmVlZGJhY2s6ICdTb2xpZCBNYWluIElkZWEhIEV2ZXJ5IHNlbnRlbmNlIGV4cGxhaW5zIGEgc3BlY2lhbCBoaXZlIGpvYi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyMV9uYXJyb3cnLFxuICAgICAgICB0ZXh0OiAnR3VhcmQgYmVlcyB3YWl0IGF0IHRoZSBoaXZlIGVudHJhbmNlIHRvIGNoYXNlIGF3YXkgaW50cnVkZXJzLicsXG4gICAgICAgIGtpbmQ6ICduYXJyb3cnLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnVG9vIG5hcnJvdyEgVGhhdCBpcyBqdXN0IG9uZSBkZXRhaWwgYWJvdXQgZ3VhcmQgYmVlcywgbm90IHRoZSB3aG9sZSBwYXNzYWdlLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcGlsbGFyczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3AxXzEnLFxuICAgICAgICB0ZXh0OiAnVGhlIHF1ZWVuIGJlZSBsYXlzIGVnZ3Mgc28gdGhlIGNvbG9ueSBrZWVwcyBncm93aW5nLicsXG4gICAgICAgIHNob3J0TGFiZWw6ICdRdWVlbiBsYXlzIGVnZ3MnLFxuICAgICAgICBpc1N1cHBvcnRpbmc6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnU3Ryb25nIHN1cHBvcnQhIFNob3dzIHRoZSBxdWVlbiBiZWVcdTIwMTlzIHZpdGFsIGhpdmUgam9iLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3AxXzInLFxuICAgICAgICB0ZXh0OiAnSG9uZXkgdGFzdGVzIGRlbGljaW91cyBvbiB3YXJtIGJ1dHRlcmVkIHRvYXN0LicsXG4gICAgICAgIHNob3J0TGFiZWw6ICdUYXN0eSBvbiB0b2FzdCcsXG4gICAgICAgIGlzU3VwcG9ydGluZzogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdXZWFrIHRyaXZpYSEgVGhhdCBpcyBhIGZ1biBvcGluaW9uIGFib3V0IGVhdGluZyBob25leSwgbm90IGEgam9iIGJlZXMgZG8gaW4gdGhlIGhpdmUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDFfMycsXG4gICAgICAgIHRleHQ6ICdXb3JrZXIgYmVlcyBjb2xsZWN0IGZsb3dlciBuZWN0YXIgdG8gbWFrZSBob25leS4nLFxuICAgICAgICBzaG9ydExhYmVsOiAnV29ya2VycyBnYXRoZXIgbmVjdGFyJyxcbiAgICAgICAgaXNTdXBwb3J0aW5nOiB0cnVlLFxuICAgICAgICBmZWVkYmFjazogJ1N0cm9uZyBzdXBwb3J0ISBFeHBsYWlucyB0aGUgd29ya2VyIGJlZXNcdTIwMTkgam9iLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3AxXzQnLFxuICAgICAgICB0ZXh0OiAnR3VhcmQgYmVlcyBwcm90ZWN0IHRoZSBoaXZlIGVudHJhbmNlIGZyb20gaW50cnVkZXJzLicsXG4gICAgICAgIHNob3J0TGFiZWw6ICdHdWFyZHMgcHJvdGVjdCBoaXZlJyxcbiAgICAgICAgaXNTdXBwb3J0aW5nOiB0cnVlLFxuICAgICAgICBmZWVkYmFjazogJ1N0cm9uZyBzdXBwb3J0ISBFeHBsYWlucyB0aGUgZ3VhcmQgYmVlc1x1MjAxOSBqb2IuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDFfNScsXG4gICAgICAgIHRleHQ6ICdCdW1ibGViZWVzIGhhdmUgZnV6enkgYmxhY2stYW5kLXllbGxvdyBzdHJpcGVzLicsXG4gICAgICAgIHNob3J0TGFiZWw6ICdGdXp6eSBidW1ibGViZWVzJyxcbiAgICAgICAgaXNTdXBwb3J0aW5nOiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ09mZi10b3BpYyB0cml2aWEhIFRoZSBwYXNzYWdlIGlzIGFib3V0IGhvbmV5YmVlIGpvYnMsIG5vdCB3aGF0IGJ1bWJsZWJlZXMgbG9vayBsaWtlLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBjb2RlOiAnQlAtMDInLFxuICAgIGdyYWRlVGFnOiAnR3JhZGUgMycsXG4gICAgdGl0bGU6ICdUaGUgV2F0ZXIgQ3ljbGUnLFxuICAgIHBhc3NhZ2U6XG4gICAgICAnV2F0ZXIgb24gRWFydGggaXMgYWx3YXlzIG1vdmluZyBpbiBhIGdpYW50IGxvb3AgYmV0d2VlbiB0aGUgZ3JvdW5kIGFuZCB0aGUgc2t5LiBXYXJtIHN1bmxpZ2h0IGhlYXRzIHJpdmVycyBhbmQgb2NlYW5zLCB0dXJuaW5nIGxpcXVpZCB3YXRlciBpbnRvIGludmlzaWJsZSB2YXBvciB0aGF0IHJpc2VzIGludG8gdGhlIGFpci4gSGlnaCBpbiB0aGUgY29vbCBza3ksIHRoYXQgdmFwb3IgZ2F0aGVycyBpbnRvIHRpbnkgZHJvcGxldHMgYW5kIGZvcm1zIGNsb3Vkcy4gV2hlbiB0aGUgZHJvcGxldHMgZ3JvdyB0b28gaGVhdnksIHRoZXkgZmFsbCBiYWNrIHRvIEVhcnRoIGFzIHJhaW4gb3Igc25vdy4nLFxuICAgIHJlcXVpcmVkUGlsbGFyczogMyxcbiAgICBoaW50Um9vZjpcbiAgICAgICdQaWNrIHRoZSByb29mIGJlYW0gdGhhdCBjb3ZlcnMgdGhlIGVudGlyZSBsb29wIG9mIHdhdGVyIG1vdmluZyB1cCBhbmQgYmFjayBkb3duXHUyMDE0bm90IGFsbCB3ZWF0aGVyIG9yIGp1c3Qgb25lIHN0ZXAuJyxcbiAgICBoaW50UGlsbGFyczpcbiAgICAgICdQaWNrIHRoZSAzIHBpbGxhcnMgZGVzY3JpYmluZyB0aGUgdGhyZWUgc3RlcHMgaW4gdGhlIHBhc3NhZ2U6IHJpc2luZyB2YXBvciwgZm9ybWluZyBjbG91ZHMsIGFuZCBmYWxsaW5nIHJhaW4gb3Igc25vdy4nLFxuICAgIHJvb2ZzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncjJfbmFycm93JyxcbiAgICAgICAgdGV4dDogJ1dhcm0gc3VubGlnaHQgdHVybnMgb2NlYW4gd2F0ZXIgaW50byBpbnZpc2libGUgdmFwb3IuJyxcbiAgICAgICAga2luZDogJ25hcnJvdycsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdUb28gbmFycm93ISBUaGF0IG9ubHkgZGVzY3JpYmVzIGV2YXBvcmF0aW9uLCBsZWF2aW5nIG91dCBjbG91ZHMgYW5kIHJhaW4uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncjJfYnJvYWQnLFxuICAgICAgICB0ZXh0OiAnV2VhdGhlciBhZmZlY3RzIGV2ZXJ5IGxpdmluZyB0aGluZyBvbiBvdXIgcGxhbmV0LicsXG4gICAgICAgIGtpbmQ6ICdicm9hZCcsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdUb28gYnJvYWQhIFRoZSBwYXNzYWdlIGZvY3VzZXMgc3BlY2lmaWNhbGx5IG9uIGhvdyB3YXRlciBtb3ZlcyBpbiBhIGN5Y2xlLCBub3QgYWxsIHdlYXRoZXIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncjJfY29ycmVjdCcsXG4gICAgICAgIHRleHQ6ICdXYXRlciBtb3ZlcyBpbiBhIGNvbnRpbnVvdXMgY3ljbGUgYmV0d2VlbiBFYXJ0aCBhbmQgdGhlIHNreS4nLFxuICAgICAgICBraW5kOiAnY29ycmVjdCcsXG4gICAgICAgIGZlZWRiYWNrOiAnU29saWQgTWFpbiBJZGVhISBJdCBjb3ZlcnMgZXZlcnkgc3RhZ2Ugb2YgdGhlIHdhdGVyIGN5Y2xlLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcGlsbGFyczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3AyXzEnLFxuICAgICAgICB0ZXh0OiAnU3VubGlnaHQgd2FybXMgd2F0ZXIgc28gaXQgZXZhcG9yYXRlcyBpbnRvIHJpc2luZyB2YXBvci4nLFxuICAgICAgICBzaG9ydExhYmVsOiAnU3VuIGV2YXBvcmF0ZXMgd2F0ZXInLFxuICAgICAgICBpc1N1cHBvcnRpbmc6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnU3Ryb25nIHN1cHBvcnQhIFN0ZXAgMSBvZiB0aGUgd2F0ZXIgY3ljbGUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDJfMicsXG4gICAgICAgIHRleHQ6ICdUaGUgUGFjaWZpYyBPY2VhbiBpcyB0aGUgZGVlcGVzdCBvY2VhbiBvbiBFYXJ0aC4nLFxuICAgICAgICBzaG9ydExhYmVsOiAnRGVlcCBQYWNpZmljIE9jZWFuJyxcbiAgICAgICAgaXNTdXBwb3J0aW5nOiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ09mZi10b3BpYyB0cml2aWEhIE9jZWFuIGRlcHRoIGRvZXMgbm90IGV4cGxhaW4gaG93IHRoZSB3YXRlciBjeWNsZSB3b3Jrcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwMl8zJyxcbiAgICAgICAgdGV4dDogJ0Nvb2xlZCB3YXRlciB2YXBvciBjb25kZW5zZXMgaW50byBmbG9hdGluZyBjbG91ZHMuJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ1ZhcG9yIGZvcm1zIGNsb3VkcycsXG4gICAgICAgIGlzU3VwcG9ydGluZzogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdTdHJvbmcgc3VwcG9ydCEgU3RlcCAyIG9mIHRoZSB3YXRlciBjeWNsZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwMl80JyxcbiAgICAgICAgdGV4dDogJ0tpZHMgbG92ZSBzcGxhc2hpbmcgaW4gcHVkZGxlcyB3aXRoIGJyaWdodCByYWluIGJvb3RzLicsXG4gICAgICAgIHNob3J0TGFiZWw6ICdTcGxhc2hpbmcgaW4gcHVkZGxlcycsXG4gICAgICAgIGlzU3VwcG9ydGluZzogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdXZWFrIHRyaXZpYSEgVGhhdCBpcyBhbiB1bnJlbGF0ZWQgZGV0YWlsIHRoYXQgY2Fubm90IHN1cHBvcnQgdGhlIHNjaWVuY2Ugcm9vZi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwMl81JyxcbiAgICAgICAgdGV4dDogJ0hlYXZ5IGNsb3VkIGRyb3BsZXRzIGZhbGwgYmFjayBkb3duIGFzIHJhaW4gb3Igc25vdy4nLFxuICAgICAgICBzaG9ydExhYmVsOiAnUmFpbiAmIHNub3cgZmFsbCcsXG4gICAgICAgIGlzU3VwcG9ydGluZzogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdTdHJvbmcgc3VwcG9ydCEgU3RlcCAzIG9mIHRoZSB3YXRlciBjeWNsZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgY29kZTogJ0JQLTAzJyxcbiAgICBncmFkZVRhZzogJ0dyYWRlIDNcdTIwMTM0JyxcbiAgICB0aXRsZTogJ01vbmFyY2ggTWlncmF0aW9uJyxcbiAgICBwYXNzYWdlOlxuICAgICAgJ0V2ZXJ5IGF1dHVtbiwgbWlsbGlvbnMgb2YgbW9uYXJjaCBidXR0ZXJmbGllcyBlbWJhcmsgb24gYW4gYW1hemluZyBqb3VybmV5IHRvIGVzY2FwZSBmcmVlemluZyB3aW50ZXJzLiBGbHlpbmcgdXAgdG8gMywwMDAgbWlsZXMgc291dGgsIHRoZXkgcmlkZSB3YXJtIGFpciBjdXJyZW50cyBhY3Jvc3MgTm9ydGggQW1lcmljYS4gQWxvbmcgdGhlIHdheSwgdGhleSBzdG9wIGF0IGJsb29taW5nIHdpbGRmbG93ZXJzIGFuZCBtaWxrd2VlZCBwbGFudHMgZm9yIGVuZXJneS4gQXQgbGFzdCwgdGhleSByZWFjaCBjb29sIG1vdW50YWluIGZvcmVzdHMgaW4gTWV4aWNvIHdoZXJlIHRoZXkgY2x1c3RlciB0b2dldGhlciBvbiBmaXIgdHJlZXMgdW50aWwgc3ByaW5nLicsXG4gICAgcmVxdWlyZWRQaWxsYXJzOiAzLFxuICAgIGhpbnRSb29mOlxuICAgICAgJ1RoZSB3aG9sZSBwYXNzYWdlIGlzIGFib3V0IG1vbmFyY2ggYnV0dGVyZmxpZXMgdHJhdmVsaW5nIHNvdXRoIGZvciB3aW50ZXJcdTIwMTRhdm9pZCBiZWFtcyBhYm91dCBhbGwgYW5pbWFscyBvciBqdXN0IG9uZSB0cmVlLicsXG4gICAgaGludFBpbGxhcnM6XG4gICAgICAnQ2hvb3NlIHRoZSAzIGZhY3RzIGRpcmVjdGx5IGV4cGxhaW5pbmcgdGhlaXIgZmxpZ2h0IHNvdXRoLCBmdWVsIHN0b3BzLCBhbmQgd2ludGVyIGZvcmVzdCBzaGVsdGVyLicsXG4gICAgcm9vZnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyM19jb3JyZWN0JyxcbiAgICAgICAgdGV4dDogJ01vbmFyY2ggYnV0dGVyZmxpZXMgbWFrZSBhIGxvbmcgc2Vhc29uYWwgam91cm5leSB0byBzdXJ2aXZlIHdpbnRlci4nLFxuICAgICAgICBraW5kOiAnY29ycmVjdCcsXG4gICAgICAgIGZlZWRiYWNrOiAnU29saWQgTWFpbiBJZGVhISBDb3ZlcnMgdGhlIGpvdXJuZXksIGZ1ZWwsIGFuZCB3aW50ZXIgc2hlbHRlci4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyM19uYXJyb3cnLFxuICAgICAgICB0ZXh0OiAnTW9uYXJjaHMgY2x1c3RlciB0b2dldGhlciBvbiBtb3VudGFpbiBmaXIgdHJlZXMgaW4gTWV4aWNvLicsXG4gICAgICAgIGtpbmQ6ICduYXJyb3cnLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnVG9vIG5hcnJvdyEgVGhhdCBvbmx5IG1lbnRpb25zIHRoZSBmaW5hbCBzdG9wLCBub3QgdGhlIHdob2xlIG1pZ3JhdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyM19icm9hZCcsXG4gICAgICAgIHRleHQ6ICdNYW55IGFuaW1hbHMgdHJhdmVsIGZyb20gcGxhY2UgdG8gcGxhY2UgZHVyaW5nIHRoZSB5ZWFyLicsXG4gICAgICAgIGtpbmQ6ICdicm9hZCcsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdUb28gYnJvYWQhIFRoaXMgcGFzc2FnZSBpcyBzcGVjaWZpY2FsbHkgYWJvdXQgbW9uYXJjaCBidXR0ZXJmbGllcywgbm90IGFsbCBhbmltYWxzLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcGlsbGFyczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3AzXzEnLFxuICAgICAgICB0ZXh0OiAnQnV0dGVyZmxpZXMgaGF2ZSB0aW55IGNvbG9yZnVsIHNjYWxlcyBjb3ZlcmluZyB0aGVpciB3aW5ncy4nLFxuICAgICAgICBzaG9ydExhYmVsOiAnQ29sb3JmdWwgd2luZyBzY2FsZXMnLFxuICAgICAgICBpc1N1cHBvcnRpbmc6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnV2VhayB0cml2aWEhIFdpbmcgc2NhbGVzIGFyZSBpbnRlcmVzdGluZywgYnV0IHRoZXkgYXJlIG5vdCBwYXJ0IG9mIHRoaXMgbWlncmF0aW9uIHBhc3NhZ2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDNfMicsXG4gICAgICAgIHRleHQ6ICdNb25hcmNocyBmbHkgdGhvdXNhbmRzIG9mIG1pbGVzIHNvdXRoIGJlZm9yZSB3aW50ZXIgZnJlZXplcy4nLFxuICAgICAgICBzaG9ydExhYmVsOiAnMywwMDAtbWlsZSBmbGlnaHQnLFxuICAgICAgICBpc1N1cHBvcnRpbmc6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnU3Ryb25nIHN1cHBvcnQhIERpcmVjdGx5IGRlc2NyaWJlcyB0aGUgbG9uZyBtaWdyYXRpb24uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDNfMycsXG4gICAgICAgIHRleHQ6ICdXaWxkZmxvd2VycyBhbmQgbWlsa3dlZWQgZ2l2ZSB0aGVtIGZ1ZWwgYWxvbmcgdGhlIHJvdXRlLicsXG4gICAgICAgIHNob3J0TGFiZWw6ICdNaWxrd2VlZCBmdWVsIHN0b3BzJyxcbiAgICAgICAgaXNTdXBwb3J0aW5nOiB0cnVlLFxuICAgICAgICBmZWVkYmFjazogJ1N0cm9uZyBzdXBwb3J0ISBFeHBsYWlucyBob3cgdGhleSBwb3dlciB0aGVpciBqb3VybmV5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3AzXzQnLFxuICAgICAgICB0ZXh0OiAnTWFueSBzb25nYmlyZHMgYWxzbyBmbHkgc291dGggd2hlbiBhdXR1bW4gYXJyaXZlcy4nLFxuICAgICAgICBzaG9ydExhYmVsOiAnU29uZ2JpcmRzIGZseSBzb3V0aCcsXG4gICAgICAgIGlzU3VwcG9ydGluZzogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdPZmYtdG9waWMgdHJpdmlhISBUaGlzIHRlbXBsZSBpcyBlbmdpbmVlcmVkIGZvciBtb25hcmNocywgbm90IHNvbmdiaXJkcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwM181JyxcbiAgICAgICAgdGV4dDogJ1RoZXkgaHVkZGxlIG9uIE1leGljYW4gbW91bnRhaW4gZmlyIHRyZWVzIHVudGlsIHNwcmluZy4nLFxuICAgICAgICBzaG9ydExhYmVsOiAnTW91bnRhaW4gZmlyIHNoZWx0ZXInLFxuICAgICAgICBpc1N1cHBvcnRpbmc6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnU3Ryb25nIHN1cHBvcnQhIFNob3dzIHdoZXJlIHRoZXkgc2FmZWx5IHdhaXQgb3V0IHdpbnRlci4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgY29kZTogJ0JQLTA0JyxcbiAgICBncmFkZVRhZzogJ0dyYWRlIDQnLFxuICAgIHRpdGxlOiAnUm9tYW4gQXF1ZWR1Y3RzJyxcbiAgICBwYXNzYWdlOlxuICAgICAgJ0FuY2llbnQgUm9tYW4gZW5naW5lZXJzIGJ1aWx0IHJlbWFya2FibGUgc3RvbmUgYXF1ZWR1Y3RzIHRvIGJyaW5nIGZyZXNoIG1vdW50YWluIHdhdGVyIGludG8gY3Jvd2RlZCBjaXRpZXMuIFVzaW5nIGNhcmVmdWxseSBtZWFzdXJlZCBkb3duaGlsbCBzbG9wZXMsIGdyYXZpdHkgcHVsbGVkIHdhdGVyIHNtb290aGx5IGZvciBkb3plbnMgb2YgbWlsZXMgd2l0aG91dCBwdW1wcy4gV2hlbmV2ZXIgdGhlIHBhdGggbWV0IGEgZGVlcCB2YWxsZXksIGJ1aWxkZXJzIHJhaXNlZCB0YWxsIHN0b25lIGFyY2hlcyB0byBjYXJyeSB0aGUgY2hhbm5lbCBzdHJhaWdodCBhY3Jvc3MuIE9uY2UgaW5zaWRlIHRoZSBjaXR5LCBjbGF5IGFuZCBsZWFkIHBpcGVzIGRlbGl2ZXJlZCBjbGVhbiB3YXRlciB0byBwdWJsaWMgZm91bnRhaW5zLCBiYXRoaG91c2VzLCBhbmQgaG9tZXMsIGhlbHBpbmcgY2l0aWVzIHN0YXkgaGVhbHRoeS4nLFxuICAgIHJlcXVpcmVkUGlsbGFyczogNCxcbiAgICBoaW50Um9vZjpcbiAgICAgICdGb2N1cyBvbiB0aGUgcm9vZiB0aGF0IGV4cGxhaW5zIFdIWSBhbmQgSE9XIFJvbWFuIGFxdWVkdWN0cyBicm91Z2h0IHdhdGVyIHRvIGNpdGllc1x1MjAxNG5vdCBhbGwgUm9tYW4gYnVpbGRpbmdzIG9yIGp1c3Qgc3RvbmUgYXJjaGVzLicsXG4gICAgaGludFBpbGxhcnM6XG4gICAgICAnU2VsZWN0IGFsbCA0IGVuZ2luZWVyaW5nIGRldGFpbHMgZnJvbSB0aGUgcGFzc2FnZTogZ3Jhdml0eSBzbG9wZXMsIHZhbGxleSBhcmNoZXMsIGNpdHkgcGlwZXMsIGFuZCBoZWFsdGh5IGNpdGllcy4nLFxuICAgIHJvb2ZzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncjRfYnJvYWQnLFxuICAgICAgICB0ZXh0OiAnVGhlIFJvbWFuIEVtcGlyZSBidWlsdCBtYW55IGZhbW91cyBzdHJ1Y3R1cmVzIGFjcm9zcyBFdXJvcGUuJyxcbiAgICAgICAga2luZDogJ2Jyb2FkJyxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ1RvbyBicm9hZCEgVGhlIHBhc3NhZ2UgaXMgb25seSBhYm91dCBhcXVlZHVjdHMsIG5vdCBhbGwgUm9tYW4gYnVpbGRpbmdzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3I0X25hcnJvdycsXG4gICAgICAgIHRleHQ6ICdUYWxsIHN0b25lIGFyY2hlcyBoZWxwZWQgd2F0ZXIgY2hhbm5lbHMgY3Jvc3MgZGVlcCB2YWxsZXlzLicsXG4gICAgICAgIGtpbmQ6ICduYXJyb3cnLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnVG9vIG5hcnJvdyEgQXJjaGVzIHdlcmUganVzdCBvbmUgcGFydCBvZiBob3cgYXF1ZWR1Y3RzIHdvcmtlZC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyNF9jb3JyZWN0JyxcbiAgICAgICAgdGV4dDogJ1JvbWFuIGFxdWVkdWN0cyB3ZXJlIGVuZ2luZWVyZWQgdG8gYnJpbmcgZnJlc2ggd2F0ZXIgaW50byBjaXRpZXMuJyxcbiAgICAgICAga2luZDogJ2NvcnJlY3QnLFxuICAgICAgICBmZWVkYmFjazogJ1NvbGlkIE1haW4gSWRlYSEgQ29ubmVjdHMgdGhlIGVuZ2luZWVyaW5nIGRlc2lnbiB0byBjaXR5IHdhdGVyLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcGlsbGFyczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3A0XzEnLFxuICAgICAgICB0ZXh0OiAnR2VudGxlIGRvd25oaWxsIHNsb3BlcyB1c2VkIGdyYXZpdHkgdG8gbW92ZSB3YXRlciBmb3IgbWlsZXMuJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ0dyYXZpdHktZmVkIHNsb3BlcycsXG4gICAgICAgIGlzU3VwcG9ydGluZzogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdTdHJvbmcgc3VwcG9ydCEgRXhwbGFpbnMgaG93IHdhdGVyIG1vdmVkIHdpdGhvdXQgcHVtcHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDRfMicsXG4gICAgICAgIHRleHQ6ICdUYWxsIHN0b25lIGFyY2hlcyBjYXJyaWVkIHdhdGVyIGNoYW5uZWxzIGFjcm9zcyBkZWVwIHZhbGxleXMuJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ1N0b25lIHZhbGxleSBhcmNoZXMnLFxuICAgICAgICBpc1N1cHBvcnRpbmc6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnU3Ryb25nIHN1cHBvcnQhIEV4cGxhaW5zIGhvdyBlbmdpbmVlcnMgY3Jvc3NlZCB2YWxsZXlzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3A0XzMnLFxuICAgICAgICB0ZXh0OiAnUm9tYW4gZ2xhZGlhdG9ycyBjb21wZXRlZCBpbnNpZGUgdGhlIGdpYW50IENvbG9zc2V1bS4nLFxuICAgICAgICBzaG9ydExhYmVsOiAnQ29sb3NzZXVtIGdsYWRpYXRvcnMnLFxuICAgICAgICBpc1N1cHBvcnRpbmc6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnT2ZmLXRvcGljIHRyaXZpYSEgR2xhZGlhdG9ycyBoYXZlIG5vdGhpbmcgdG8gZG8gd2l0aCB3YXRlciBhcXVlZHVjdHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDRfNCcsXG4gICAgICAgIHRleHQ6ICdDbGF5IGFuZCBsZWFkIHBpcGVzIGZlZCBwdWJsaWMgZm91bnRhaW5zLCBiYXRocywgYW5kIGhvbWVzLicsXG4gICAgICAgIHNob3J0TGFiZWw6ICdDaXR5IHBpcGVzICYgYmF0aHMnLFxuICAgICAgICBpc1N1cHBvcnRpbmc6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnU3Ryb25nIHN1cHBvcnQhIFNob3dzIGhvdyB3YXRlciByZWFjaGVkIGNpdGl6ZW5zLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3A0XzUnLFxuICAgICAgICB0ZXh0OiAnQW5jaWVudCBSb21hbiBjb2lucyBvZnRlbiBzaG93ZWQgcG9ydHJhaXRzIG9mIGVtcGVyb3JzLicsXG4gICAgICAgIHNob3J0TGFiZWw6ICdSb21hbiBlbXBlcm9yIGNvaW5zJyxcbiAgICAgICAgaXNTdXBwb3J0aW5nOiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ1dlYWsgdHJpdmlhISBDb2lucyBhcmUgYSBuZWF0IGhpc3RvcnkgZmFjdCwgbm90IHN1cHBvcnQgZm9yIGFxdWVkdWN0IGVuZ2luZWVyaW5nLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3A0XzYnLFxuICAgICAgICB0ZXh0OiAnU3RlYWR5IGNsZWFuIHdhdGVyIGtlcHQgY3Jvd2RlZCBSb21hbiBjaXRpZXMgaGVhbHRoaWVyLicsXG4gICAgICAgIHNob3J0TGFiZWw6ICdIZWFsdGhpZXIgY2l0aWVzJyxcbiAgICAgICAgaXNTdXBwb3J0aW5nOiB0cnVlLFxuICAgICAgICBmZWVkYmFjazogJ1N0cm9uZyBzdXBwb3J0ISBTaG93cyB0aGUgYmlnIGltcGFjdCBvZiBjbGVhbiB3YXRlci4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgY29kZTogJ0JQLTA1JyxcbiAgICBncmFkZVRhZzogJ0dyYWRlIDRcdTIwMTM1JyxcbiAgICB0aXRsZTogJ0RlZXAtU2VhIEh5ZHJvdGhlcm1hbCBWZW50cycsXG4gICAgcGFzc2FnZTpcbiAgICAgICdNaWxlcyBiZW5lYXRoIHRoZSBvY2VhbiB3YXZlcywgd2hlcmUgc3VubGlnaHQgbmV2ZXIgcmVhY2hlcywgdm9sY2FuaWMgY3JhY2tzIGNhbGxlZCBoeWRyb3RoZXJtYWwgdmVudHMgcG93ZXIgYXN0b25pc2hpbmcgZWNvc3lzdGVtcy4gU3VwZXJoZWF0ZWQgd2F0ZXIgcGFja2VkIHdpdGggbWluZXJhbHMgZ3VzaGVzIG91dCBvZiBjaGltbmV5LWxpa2UgdmVudHMgb24gdGhlIHNlYWZsb29yLiBJbnN0ZWFkIG9mIHVzaW5nIHN1bmxpZ2h0IGxpa2UgcGxhbnRzLCBzcGVjaWFsIGJhY3RlcmlhIHR1cm4gdGhvc2UgaG90IG1pbmVyYWxzIGludG8gY2hlbWljYWwgZm9vZCBlbmVyZ3kuIEdpYW50IHJlZCB0dWJlIHdvcm1zLCBwYWxlIGNyYWJzLCBhbmQgYmxpbmQgc2hyaW1wIGNyb3dkIGFyb3VuZCB0aGUgdmVudHMgdG8gZmVhc3Qgb24gdGhlIGJhY3RlcmlhIGFuZCB0aHJpdmUgaW4gdG90YWwgZGFya25lc3MuJyxcbiAgICByZXF1aXJlZFBpbGxhcnM6IDQsXG4gICAgaGludFJvb2Y6XG4gICAgICAnTG9vayBmb3IgdGhlIHJvb2YgYmVhbSBleHBsYWluaW5nIGhvdyBoeWRyb3RoZXJtYWwgdmVudHMgcG93ZXIgbGlmZSBpbiB0aGUgcGl0Y2gtYmxhY2sgZGVlcCBvY2Vhbi4nLFxuICAgIGhpbnRQaWxsYXJzOlxuICAgICAgJ1BpY2sgdGhlIDQgZmFjdHMgdGhhdCBidWlsZCB0aGUgZGVlcC1zZWEgdmVudCBmb29kIHdlYjogaG90IG1pbmVyYWwgd2F0ZXIsIGJhY3RlcmlhIG1ha2luZyBmb29kLCB2ZW50IGFuaW1hbHMsIGFuZCBsaWZlIHdpdGhvdXQgc3VubGlnaHQuJyxcbiAgICByb29mczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3I1X25hcnJvdycsXG4gICAgICAgIHRleHQ6ICdHaWFudCByZWQgdHViZSB3b3JtcyBsaXZlIGNsdXN0ZXJlZCBhcm91bmQgaG90IHNlYWZsb29yIGNoaW1uZXlzLicsXG4gICAgICAgIGtpbmQ6ICduYXJyb3cnLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnVG9vIG5hcnJvdyEgVHViZSB3b3JtcyBhcmUganVzdCBvbmUgY3JlYXR1cmUgbWVudGlvbmVkIGluIHRoZSBwYXNzYWdlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3I1X2NvcnJlY3QnLFxuICAgICAgICB0ZXh0OiAnSHlkcm90aGVybWFsIHZlbnRzIHBvd2VyIHVuaXF1ZSBvY2Vhbi1mbG9vciBlY29zeXN0ZW1zIHdpdGhvdXQgc3VubGlnaHQuJyxcbiAgICAgICAga2luZDogJ2NvcnJlY3QnLFxuICAgICAgICBmZWVkYmFjazogJ1NvbGlkIE1haW4gSWRlYSEgQ2FwdHVyZXMgdGhlIHZlbnRzLCBkYXJrbmVzcywgYW5kIHRocml2aW5nIGxpZmUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncjVfYnJvYWQnLFxuICAgICAgICB0ZXh0OiAnVGhlIG9jZWFuIGZsb29yIGlzIGZ1bGwgb2YgbXlzdGVyaW91cyB1bmRlcndhdGVyIGxhbmRzY2FwZXMuJyxcbiAgICAgICAga2luZDogJ2Jyb2FkJyxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ1RvbyBicm9hZCEgVGhpcyBwYXNzYWdlIGlzIHNwZWNpZmljYWxseSBhYm91dCBoeWRyb3RoZXJtYWwgdmVudCBlY29zeXN0ZW1zLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgcGlsbGFyczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3A1XzEnLFxuICAgICAgICB0ZXh0OiAnU3VwZXJoZWF0ZWQsIG1pbmVyYWwtcmljaCB3YXRlciBlcnVwdHMgZnJvbSBzZWFmbG9vciB2ZW50cy4nLFxuICAgICAgICBzaG9ydExhYmVsOiAnSG90IG1pbmVyYWwgd2F0ZXInLFxuICAgICAgICBpc1N1cHBvcnRpbmc6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnU3Ryb25nIHN1cHBvcnQhIEV4cGxhaW5zIHRoZSBlbmVyZ3kgc291cmNlIGZyb20gdGhlIHZlbnRzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3A1XzInLFxuICAgICAgICB0ZXh0OiAnQmx1ZSB3aGFsZXMgYXJlIHRoZSBsYXJnZXN0IG1hbW1hbHMgbGl2aW5nIGluIHRoZSBzZWEuJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ0dpYW50IGJsdWUgd2hhbGVzJyxcbiAgICAgICAgaXNTdXBwb3J0aW5nOiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ09mZi10b3BpYyB0cml2aWEhIEJsdWUgd2hhbGVzIGxpdmUgbmVhciB0aGUgc3VyZmFjZSwgbm90IGluIHZlbnQgZWNvc3lzdGVtcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwNV8zJyxcbiAgICAgICAgdGV4dDogJ1NwZWNpYWwgYmFjdGVyaWEgdHVybiB2ZW50IGNoZW1pY2FscyBpbnRvIGZvb2QgZW5lcmd5LicsXG4gICAgICAgIHNob3J0TGFiZWw6ICdCYWN0ZXJpYSBtYWtlIGZvb2QnLFxuICAgICAgICBpc1N1cHBvcnRpbmc6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnU3Ryb25nIHN1cHBvcnQhIFNob3dzIGhvdyBmb29kIGlzIG1hZGUgd2l0aG91dCBzdW5saWdodC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwNV80JyxcbiAgICAgICAgdGV4dDogJ1R1YmUgd29ybXMsIGNyYWJzLCBhbmQgc2hyaW1wIGZlZWQgb24gdGhlIHZlbnQgYmFjdGVyaWEuJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ1ZlbnQgYW5pbWFsIGZvb2Qgd2ViJyxcbiAgICAgICAgaXNTdXBwb3J0aW5nOiB0cnVlLFxuICAgICAgICBmZWVkYmFjazogJ1N0cm9uZyBzdXBwb3J0ISBTaG93cyBob3cgYW5pbWFscyBkZXBlbmQgb24gdGhlIGJhY3RlcmlhLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3A1XzUnLFxuICAgICAgICB0ZXh0OiAnVGhpcyBkZWVwLXNlYSBjb21tdW5pdHkgdGhyaXZlcyBtaWxlcyBiZWxvdyBhbnkgc3VubGlnaHQuJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ1Rocml2ZXMgd2l0aG91dCBzdW4nLFxuICAgICAgICBpc1N1cHBvcnRpbmc6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnU3Ryb25nIHN1cHBvcnQhIEV4cGxhaW5zIHdoYXQgbWFrZXMgdGhlIGVjb3N5c3RlbSB1bmlxdWUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDVfNicsXG4gICAgICAgIHRleHQ6ICdSZXNlYXJjaCBzdWJtYXJpbmVzIHVzZSB0aGljayBtZXRhbCBodWxscyB0byBkaXZlIGRlZXAuJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ1RoaWNrIHN1YiBodWxscycsXG4gICAgICAgIGlzU3VwcG9ydGluZzogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdXZWFrIHRyaXZpYSEgU3VibWFyaW5lcyBhcmUgbm90IG1lbnRpb25lZCBhbmQgZG8gbm90IHN1cHBvcnQgdGhlIHBhc3NhZ2VcdTIwMTlzIG1haW4gaWRlYS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgY29kZTogJ0JQLTA2JyxcbiAgICBncmFkZVRhZzogJ0dyYWRlIDUnLFxuICAgIHRpdGxlOiAnQmVhdmVyIEVjb3N5c3RlbSBFbmdpbmVlcnMnLFxuICAgIHBhc3NhZ2U6XG4gICAgICAnQmVhdmVycyBhcmUgbmF0dXJlXHUyMDE5cyBtYXN0ZXIgZW5naW5lZXJzIGJlY2F1c2UgdGhlaXIgZGFtcyB0cmFuc2Zvcm0gcnVzaGluZyBzdHJlYW1zIGludG8gcmljaCB3ZXRsYW5kIGhhYml0YXRzLiBCeSB3ZWF2aW5nIGJyYW5jaGVzLCBsb2dzLCBhbmQgbXVkIGFjcm9zcyBhIGNyZWVrLCBiZWF2ZXJzIHNsb3cgZmFzdCB3YXRlciBhbmQgY3JlYXRlIGNhbG0gcG9uZHMuIFRob3NlIHBvbmRzIHRyYXAgbXVkZHkgc2lsdCBhbmQgZmlsdGVyIHBvbGx1dGFudHMsIGxlYXZpbmcgZG93bnN0cmVhbSB3YXRlciBjbGVhbmVyLiBUaGUgbmV3bHkgZm9ybWVkIHdldGxhbmRzIHNoZWx0ZXIgZnJvZ3MsIGZpc2gsIGFuZCBuZXN0aW5nIHdhdGVyZm93bCwgd2hpbGUgc3RvcmVkIHBvbmQgd2F0ZXIga2VlcHMgbmVhcmJ5IG1lYWRvd3MgZ3JlZW4gZXZlbiBkdXJpbmcgZHJ5IGRyb3VnaHRzLicsXG4gICAgcmVxdWlyZWRQaWxsYXJzOiA0LFxuICAgIGhpbnRSb29mOlxuICAgICAgJ0Nob29zZSB0aGUgcm9vZiB0aGF0IGV4cGxhaW5zIGhvdyBiZWF2ZXIgZGFtcyByZXNoYXBlIHN0cmVhbXMgaW50byBoZWFsdGh5IHdldGxhbmRzXHUyMDE0bm90IGFsbCBmb3Jlc3QgbWFtbWFscyBvciBqdXN0IGJlYXZlciB0ZWV0aC4nLFxuICAgIGhpbnRQaWxsYXJzOlxuICAgICAgJ0Nob29zZSBhbGwgNCBlY29sb2dpY2FsIGVmZmVjdHMgb2YgYmVhdmVyIGRhbXMgZnJvbSB0aGUgcGFzc2FnZTogc2xvd2luZyBzdHJlYW1zLCBmaWx0ZXJpbmcgd2F0ZXIsIHNoZWx0ZXJpbmcgd2lsZGxpZmUsIGFuZCBzdG9yaW5nIGRyb3VnaHQgd2F0ZXIuJyxcbiAgICByb29mczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3I2X2Jyb2FkJyxcbiAgICAgICAgdGV4dDogJ0ZvcmVzdCBtYW1tYWxzIGJ1aWxkIG1hbnkgZGlmZmVyZW50IGtpbmRzIG9mIHNoZWx0ZXJzLicsXG4gICAgICAgIGtpbmQ6ICdicm9hZCcsXG4gICAgICAgIGZlZWRiYWNrOlxuICAgICAgICAgICdUb28gYnJvYWQhIFRoZSBwYXNzYWdlIGlzIHNwZWNpZmljYWxseSBhYm91dCBob3cgYmVhdmVyIGRhbXMgdHJhbnNmb3JtIHdldGxhbmRzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3I2X2NvcnJlY3QnLFxuICAgICAgICB0ZXh0OiAnQmVhdmVycyB0cmFuc2Zvcm0gc3RyZWFtcyBpbnRvIGhlYWx0aHkgd2V0bGFuZHMgYnkgYnVpbGRpbmcgZGFtcy4nLFxuICAgICAgICBraW5kOiAnY29ycmVjdCcsXG4gICAgICAgIGZlZWRiYWNrOiAnTWFzdGVyIEFyY2hpdGVjdCEgVGhhdCByb29mIGNvdmVycyBldmVyeSBzaW5nbGUgc3VwcG9ydGluZyBwaWxsYXIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncjZfbmFycm93JyxcbiAgICAgICAgdGV4dDogJ0JlYXZlcnMgd2VhdmUgbG9ncywgYnJhbmNoZXMsIGFuZCBtdWQgYWNyb3NzIHJ1c2hpbmcgY3JlZWtzLicsXG4gICAgICAgIGtpbmQ6ICduYXJyb3cnLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnVG9vIG5hcnJvdyEgVGhhdCBvbmx5IGRlc2NyaWJlcyBkYW0gYnVpbGRpbmcsIG1pc3NpbmcgdGhlIHdldGxhbmQgYmVuZWZpdHMuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBwaWxsYXJzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAncDZfMScsXG4gICAgICAgIHRleHQ6ICdCcmFuY2gtYW5kLW11ZCBkYW1zIHNsb3cgZmFzdCBzdHJlYW1zIGludG8gY2FsbSBwb25kcy4nLFxuICAgICAgICBzaG9ydExhYmVsOiAnRGFtcyBjcmVhdGUgcG9uZHMnLFxuICAgICAgICBpc1N1cHBvcnRpbmc6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnU3Ryb25nIHN1cHBvcnQhIEV4cGxhaW5zIGhvdyB0aGUgd2V0bGFuZCBiZWdpbnMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDZfMicsXG4gICAgICAgIHRleHQ6ICdBIGJlYXZlclx1MjAxOXMgZmxhdCB0YWlsIG1ha2VzIGEgbG91ZCBzbGFwIG9uIHRoZSB3YXRlci4nLFxuICAgICAgICBzaG9ydExhYmVsOiAnTG91ZCB0YWlsIHNsYXAnLFxuICAgICAgICBpc1N1cHBvcnRpbmc6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazpcbiAgICAgICAgICAnV2VhayB0cml2aWEhIFRhaWwgc2xhcHBpbmcgaXMgYSBuZWF0IGJlYXZlciBmYWN0LCBidXQgaXQgaXMgbm90IGFib3V0IHdldGxhbmQgZW5naW5lZXJpbmcuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDZfMycsXG4gICAgICAgIHRleHQ6ICdCZWF2ZXIgcG9uZHMgdHJhcCBzaWx0IGFuZCBuYXR1cmFsbHkgZmlsdGVyIGRvd25zdHJlYW0gd2F0ZXIuJyxcbiAgICAgICAgc2hvcnRMYWJlbDogJ0ZpbHRlcnMgZGlydHkgd2F0ZXInLFxuICAgICAgICBpc1N1cHBvcnRpbmc6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnU3Ryb25nIHN1cHBvcnQhIFNob3dzIGhvdyBkYW1zIGltcHJvdmUgd2F0ZXIgcXVhbGl0eS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwNl80JyxcbiAgICAgICAgdGV4dDogJ0NhbG0gd2V0bGFuZHMgc2hlbHRlciBmcm9ncywgZmlzaCwgYW5kIG5lc3Rpbmcgd2F0ZXJmb3dsLicsXG4gICAgICAgIHNob3J0TGFiZWw6ICdTaGVsdGVycyB3aWxkbGlmZScsXG4gICAgICAgIGlzU3VwcG9ydGluZzogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdTdHJvbmcgc3VwcG9ydCEgU2hvd3MgdGhlIG5ldyBoYWJpdGF0IGZvciBhbmltYWxzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3A2XzUnLFxuICAgICAgICB0ZXh0OiAnUmFjY29vbnMgb2Z0ZW4gc2VhcmNoIGZvciBmb29kIG5lYXIgcml2ZXJiYW5rcyBhdCBuaWdodC4nLFxuICAgICAgICBzaG9ydExhYmVsOiAnTm9jdHVybmFsIHJhY2Nvb25zJyxcbiAgICAgICAgaXNTdXBwb3J0aW5nOiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6XG4gICAgICAgICAgJ09mZi10b3BpYyB0cml2aWEhIFJhY2Nvb25zIGRvIG5vdCBzdXBwb3J0IHRoZSBtYWluIGlkZWEgYWJvdXQgYmVhdmVyIGRhbXMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDZfNicsXG4gICAgICAgIHRleHQ6ICdTdG9yZWQgcG9uZCB3YXRlciBrZWVwcyBuZWFyYnkgbWVhZG93cyBncmVlbiBpbiBkcm91Z2h0cy4nLFxuICAgICAgICBzaG9ydExhYmVsOiAnRHJvdWdodCB3YXRlciByZXNlcnZlJyxcbiAgICAgICAgaXNTdXBwb3J0aW5nOiB0cnVlLFxuICAgICAgICBmZWVkYmFjazogJ1N0cm9uZyBzdXBwb3J0ISBFeHBsYWlucyBob3cgc3RvcmVkIHdhdGVyIGhlbHBzIHRoZSBsYW5kLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBCTFVFUFJJTlRfTEVWRUxTIH0gZnJvbSAnLi4vZGF0YS9sZXZlbHMnO1xuaW1wb3J0IHR5cGUge1xuICBCbHVlcHJpbnRMZXZlbCxcbiAgRmFpbHVyZURldGFpbCxcbiAgR2FtZVNuYXBzaG90LFxuICBQaWxsYXJPcHRpb24sXG4gIFJvb2ZPcHRpb24sXG4gIFNjcmVlbk1vZGUsXG4gIFRlc3RQaGFzZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVFdmVudHMge1xuICBzdGF0ZUNoYW5nZWQ6IChzbmFwc2hvdDogR2FtZVNuYXBzaG90KSA9PiB2b2lkO1xuICBsZXZlbExvYWRlZDogKGxldmVsOiBCbHVlcHJpbnRMZXZlbCkgPT4gdm9pZDtcbiAgdGVzdFN0YXJ0ZWQ6ICgpID0+IHZvaWQ7XG4gIHRlc3RGYWlsZWQ6IChkZXRhaWw6IEZhaWx1cmVEZXRhaWwpID0+IHZvaWQ7XG4gIHRlc3RQYXNzZWQ6IChsZXZlbDogQmx1ZXByaW50TGV2ZWwsIGJvbnVzU2NvcmU6IG51bWJlcikgPT4gdm9pZDtcbiAgaGludFJlcXVlc3RlZDogKGhpbnRUZXh0OiBzdHJpbmcpID0+IHZvaWQ7XG59XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2lkZWFfdGVtcGxlX2FyY2hpdGVjdF92MSc7XG5cbmludGVyZmFjZSBTYXZlZFByb2dyZXNzIHtcbiAgY29tcGxldGVkTGV2ZWxzOiBudW1iZXJbXTtcbiAgaGlnaFNjb3JlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lQ29udHJvbGxlciBleHRlbmRzIEV2ZW50RW1pdHRlcjxHYW1lRXZlbnRzPiB7XG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc2VsZWN0ZWRSb29mSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBsYWNlZFBpbGxhcklkczogQXJyYXk8c3RyaW5nIHwgbnVsbD4gPSBbXTtcbiAgcHJpdmF0ZSB0ZXN0UGhhc2U6IFRlc3RQaGFzZSA9ICdpZGxlJztcbiAgcHJpdmF0ZSBmYWlsQ291bnRPbkxldmVsID0gMDtcbiAgcHJpdmF0ZSBjb21wbGV0ZWRMZXZlbHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgcHJpdmF0ZSBsYXN0RmFpbHVyZTogRmFpbHVyZURldGFpbCB8IG51bGwgPSBudWxsO1xuXG4gIHB1YmxpYyByZWFkb25seSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGF1ZGlvTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdGVzdFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcigpO1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMjgsXG4gICAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2lkZWFfdGVtcGxlX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzUsXG4gICAgfSk7XG4gICAgdGhpcy5yZXNldExldmVsU2xvdHMoKTtcbiAgICB2b2lkIHRoaXMuaHlkcmF0ZVByb2dyZXNzKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVQcm9ncmVzcygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8U2F2ZWRQcm9ncmVzcz4oU0FWRV9LRVksIHtcbiAgICAgICAgY29tcGxldGVkTGV2ZWxzOiBbXSxcbiAgICAgICAgaGlnaFNjb3JlOiAwLFxuICAgICAgfSk7XG4gICAgICBpZiAoQXJyYXkuaXNBcnJheShzYXZlZC5jb21wbGV0ZWRMZXZlbHMpKSB7XG4gICAgICAgIGZvciAoY29uc3QgaWQgb2Ygc2F2ZWQuY29tcGxldGVkTGV2ZWxzKSB7XG4gICAgICAgICAgdGhpcy5jb21wbGV0ZWRMZXZlbHMuYWRkKGlkKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBzdG9yYWdlIGVycm9ycyBzYWZlbHlcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RQcm9ncmVzcygpOiB2b2lkIHtcbiAgICB2b2lkIHNhdmVTdGF0ZTxTYXZlZFByb2dyZXNzPihTQVZFX0tFWSwge1xuICAgICAgY29tcGxldGVkTGV2ZWxzOiBBcnJheS5mcm9tKHRoaXMuY29tcGxldGVkTGV2ZWxzKSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5zY29yZSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEF1ZGlvKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmF1ZGlvTG9hZGVkKSB7XG4gICAgICB0aGlzLmF1ZGlvTG9hZGVkID0gdHJ1ZTtcbiAgICAgIHZvaWQgdGhpcy5hdWRpb1xuICAgICAgICAubG9hZCh7XG4gICAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9ibHVlcHJpbnQubXAzJyxcbiAgICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgICAgICBwbGFjZTogJ2Fzc2V0cy9hdWRpby9zZnhfcGxhY2Uud2F2JyxcbiAgICAgICAgICByZW1vdmU6ICdhc3NldHMvYXVkaW8vc2Z4X3JlbW92ZS53YXYnLFxuICAgICAgICAgIGh1bTogJ2Fzc2V0cy9hdWRpby9zZnhfdGVzdF9odW0ud2F2JyxcbiAgICAgICAgICBjcnVtYmxlOiAnYXNzZXRzL2F1ZGlvL3NmeF9jcnVtYmxlLndhdicsXG4gICAgICAgICAgZmFpbDogJ2Fzc2V0cy9hdWRpby9zZnhfZmFpbF9idXp6LndhdicsXG4gICAgICAgICAgZmFuZmFyZTogJ2Fzc2V0cy9hdWRpby9zZnhfc3VjY2Vzc19mYW5mYXJlLndhdicsXG4gICAgICAgIH0pXG4gICAgICAgIC50aGVuKCgpID0+IHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI4LCBmYWRlTXM6IDYwMCB9KTtcbiAgICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjgsIGZhZGVNczogMzAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0Q3VycmVudExldmVsKCk6IEJsdWVwcmludExldmVsIHtcbiAgICByZXR1cm4gQkxVRVBSSU5UX0xFVkVMU1t0aGlzLmxldmVsSW5kZXhdID8/IEJMVUVQUklOVF9MRVZFTFNbMF07XG4gIH1cblxuICBwdWJsaWMgZ2V0U2VsZWN0ZWRSb29mKCk6IFJvb2ZPcHRpb24gfCBudWxsIHtcbiAgICBpZiAoIXRoaXMuc2VsZWN0ZWRSb29mSWQpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB0aGlzLmdldEN1cnJlbnRMZXZlbCgpLnJvb2ZzLmZpbmQoKHIpID0+IHIuaWQgPT09IHRoaXMuc2VsZWN0ZWRSb29mSWQpID8/IG51bGw7XG4gIH1cblxuICBwdWJsaWMgZ2V0UGxhY2VkUGlsbGFyKHNsb3RJbmRleDogbnVtYmVyKTogUGlsbGFyT3B0aW9uIHwgbnVsbCB7XG4gICAgY29uc3QgaWQgPSB0aGlzLnBsYWNlZFBpbGxhcklkc1tzbG90SW5kZXhdO1xuICAgIGlmICghaWQpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB0aGlzLmdldEN1cnJlbnRMZXZlbCgpLnBpbGxhcnMuZmluZCgocCkgPT4gcC5pZCA9PT0gaWQpID8/IG51bGw7XG4gIH1cblxuICBwdWJsaWMgZ2V0TGFzdEZhaWx1cmUoKTogRmFpbHVyZURldGFpbCB8IG51bGwge1xuICAgIHJldHVybiB0aGlzLmxhc3RGYWlsdXJlO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTbmFwc2hvdCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgbGV2ZWxJbmRleDogdGhpcy5sZXZlbEluZGV4LFxuICAgICAgdG90YWxMZXZlbHM6IEJMVUVQUklOVF9MRVZFTFMubGVuZ3RoLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHNlbGVjdGVkUm9vZklkOiB0aGlzLnNlbGVjdGVkUm9vZklkLFxuICAgICAgcGxhY2VkUGlsbGFySWRzOiBbLi4udGhpcy5wbGFjZWRQaWxsYXJJZHNdLFxuICAgICAgdGVzdFBoYXNlOiB0aGlzLnRlc3RQaGFzZSxcbiAgICAgIGZhaWxDb3VudE9uTGV2ZWw6IHRoaXMuZmFpbENvdW50T25MZXZlbCxcbiAgICAgIGNvbXBsZXRlZExldmVsczogQXJyYXkuZnJvbSh0aGlzLmNvbXBsZXRlZExldmVscyksXG4gICAgICBtdXRlZDogdGhpcy5hdWRpby5pc011dGVkKCksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogNjQwLFxuICAgICAgICB5OiAzNjAsXG4gICAgICAgIGxldmVsOiBsZXZlbC5pZCxcbiAgICAgICAgYmx1ZXByaW50Q29kZTogbGV2ZWwuY29kZSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRMZXZlbFNsb3RzKCk6IHZvaWQge1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICB0aGlzLnNlbGVjdGVkUm9vZklkID0gbnVsbDtcbiAgICB0aGlzLnBsYWNlZFBpbGxhcklkcyA9IEFycmF5LmZyb20oeyBsZW5ndGg6IGxldmVsLnJlcXVpcmVkUGlsbGFycyB9LCAoKSA9PiBudWxsKTtcbiAgICB0aGlzLnRlc3RQaGFzZSA9ICdpZGxlJztcbiAgICB0aGlzLnRlc3RUaW1lciA9IDA7XG4gICAgdGhpcy5sYXN0RmFpbHVyZSA9IG51bGw7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrQW5kU3RhcnRBdWRpbygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmxldmVsSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuZmFpbENvdW50T25MZXZlbCA9IDA7XG4gICAgdGhpcy5yZXNldExldmVsU2xvdHMoKTtcbiAgICB0aGlzLmVtaXQoJ2xldmVsTG9hZGVkJywgdGhpcy5nZXRDdXJyZW50TGV2ZWwoKSk7XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICB9XG5cbiAgcHVibGljIGdvVG9MZXZlbChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGluZGV4IDwgMCB8fCBpbmRleCA+PSBCTFVFUFJJTlRfTEVWRUxTLmxlbmd0aCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC42IH0pO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IGluZGV4O1xuICAgIHRoaXMuZmFpbENvdW50T25MZXZlbCA9IDA7XG4gICAgdGhpcy5yZXNldExldmVsU2xvdHMoKTtcbiAgICB0aGlzLmVtaXQoJ2xldmVsTG9hZGVkJywgdGhpcy5nZXRDdXJyZW50TGV2ZWwoKSk7XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgfVxuXG4gIHB1YmxpYyBuZXh0TGV2ZWwoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgIGlmICh0aGlzLmxldmVsSW5kZXggKyAxIDwgQkxVRVBSSU5UX0xFVkVMUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMubGV2ZWxJbmRleCArPSAxO1xuICAgICAgdGhpcy5mYWlsQ291bnRPbkxldmVsID0gMDtcbiAgICAgIHRoaXMucmVzZXRMZXZlbFNsb3RzKCk7XG4gICAgICB0aGlzLmVtaXQoJ2xldmVsTG9hZGVkJywgdGhpcy5nZXRDdXJyZW50TGV2ZWwoKSk7XG4gICAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZmFuZmFyZScsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY2xlYXJUZW1wbGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudGVzdFBoYXNlID09PSAndGVzdGluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3JlbW92ZScsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgIHRoaXMucmVzZXRMZXZlbFNsb3RzKCk7XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RSb29mKHJvb2ZJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy50ZXN0UGhhc2UgPT09ICd0ZXN0aW5nJyB8fCB0aGlzLnRlc3RQaGFzZSA9PT0gJ3Bhc3NlZCcpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IGV4aXN0cyA9IGxldmVsLnJvb2ZzLnNvbWUoKHIpID0+IHIuaWQgPT09IHJvb2ZJZCk7XG4gICAgaWYgKCFleGlzdHMpIHJldHVybjtcblxuICAgIGlmICh0aGlzLnNlbGVjdGVkUm9vZklkID09PSByb29mSWQpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRSb29mSWQgPSBudWxsO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdyZW1vdmUnLCB7IHZvbHVtZTogMC41IH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNlbGVjdGVkUm9vZklkID0gcm9vZklkO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwbGFjZScsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICAgIH1cbiAgICBpZiAodGhpcy50ZXN0UGhhc2UgPT09ICdmYWlsZWQnKSB7XG4gICAgICB0aGlzLnRlc3RQaGFzZSA9ICdpZGxlJztcbiAgICAgIHRoaXMubGFzdEZhaWx1cmUgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLmVtaXRTbmFwc2hvdCgpO1xuICB9XG5cbiAgcHVibGljIHBsYWNlUGlsbGFyKHBpbGxhcklkOiBzdHJpbmcsIHByZWZlcnJlZFNsb3Q/OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnRlc3RQaGFzZSA9PT0gJ3Rlc3RpbmcnIHx8IHRoaXMudGVzdFBoYXNlID09PSAncGFzc2VkJykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgZXhpc3RzID0gbGV2ZWwucGlsbGFycy5zb21lKChwKSA9PiBwLmlkID09PSBwaWxsYXJJZCk7XG4gICAgaWYgKCFleGlzdHMpIHJldHVybjtcblxuICAgIGNvbnN0IGV4aXN0aW5nSW5kZXggPSB0aGlzLnBsYWNlZFBpbGxhcklkcy5pbmRleE9mKHBpbGxhcklkKTtcblxuICAgIC8vIENsaWNraW5nIGFuIGFscmVhZHkgcGxhY2VkIHBpbGxhciB3aXRob3V0IGEgc3BlY2lmaWMgdGFyZ2V0IHNsb3QgcmVtb3ZlcyBpdFxuICAgIGlmIChleGlzdGluZ0luZGV4ICE9PSAtMSAmJiBwcmVmZXJyZWRTbG90ID09PSB1bmRlZmluZWQpIHtcbiAgICAgIHRoaXMucGxhY2VkUGlsbGFySWRzW2V4aXN0aW5nSW5kZXhdID0gbnVsbDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncmVtb3ZlJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgICBpZiAodGhpcy50ZXN0UGhhc2UgPT09ICdmYWlsZWQnKSB7XG4gICAgICAgIHRoaXMudGVzdFBoYXNlID0gJ2lkbGUnO1xuICAgICAgICB0aGlzLmxhc3RGYWlsdXJlID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gSWYgZHJhZ2dpbmcgYW4gYWxyZWFkeSBwbGFjZWQgcGlsbGFyIHRvIGEgc3BlY2lmaWMgc2xvdCwgbW92ZS9zd2FwIGl0XG4gICAgaWYgKGV4aXN0aW5nSW5kZXggIT09IC0xICYmIHByZWZlcnJlZFNsb3QgIT09IHVuZGVmaW5lZCkge1xuICAgICAgaWYgKHByZWZlcnJlZFNsb3QgPj0gMCAmJiBwcmVmZXJyZWRTbG90IDwgdGhpcy5wbGFjZWRQaWxsYXJJZHMubGVuZ3RoKSB7XG4gICAgICAgIGNvbnN0IGRpc3BsYWNlZCA9IHRoaXMucGxhY2VkUGlsbGFySWRzW3ByZWZlcnJlZFNsb3RdO1xuICAgICAgICB0aGlzLnBsYWNlZFBpbGxhcklkc1twcmVmZXJyZWRTbG90XSA9IHBpbGxhcklkO1xuICAgICAgICB0aGlzLnBsYWNlZFBpbGxhcklkc1tleGlzdGluZ0luZGV4XSA9IGRpc3BsYWNlZDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwbGFjZScsIHsgdm9sdW1lOiAwLjY4IH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBGaW5kIHRhcmdldCBzbG90XG4gICAgICBsZXQgdGFyZ2V0U2xvdCA9IHByZWZlcnJlZFNsb3Q7XG4gICAgICBpZiAodGFyZ2V0U2xvdCA9PT0gdW5kZWZpbmVkIHx8IHRhcmdldFNsb3QgPCAwIHx8IHRhcmdldFNsb3QgPj0gdGhpcy5wbGFjZWRQaWxsYXJJZHMubGVuZ3RoKSB7XG4gICAgICAgIHRhcmdldFNsb3QgPSB0aGlzLnBsYWNlZFBpbGxhcklkcy5pbmRleE9mKG51bGwpO1xuICAgICAgfVxuICAgICAgaWYgKHRhcmdldFNsb3QgPT09IC0xKSB7XG4gICAgICAgIC8vIEFsbCBzbG90cyBmdWxsIFx1MjAxNCByZXBsYWNlIGxhc3Qgc2xvdFxuICAgICAgICB0YXJnZXRTbG90ID0gdGhpcy5wbGFjZWRQaWxsYXJJZHMubGVuZ3RoIC0gMTtcbiAgICAgIH1cbiAgICAgIHRoaXMucGxhY2VkUGlsbGFySWRzW3RhcmdldFNsb3RdID0gcGlsbGFySWQ7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BsYWNlJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMudGVzdFBoYXNlID09PSAnZmFpbGVkJykge1xuICAgICAgdGhpcy50ZXN0UGhhc2UgPSAnaWRsZSc7XG4gICAgICB0aGlzLmxhc3RGYWlsdXJlID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgfVxuXG4gIHB1YmxpYyByZW1vdmVQaWxsYXIoc2xvdEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnRlc3RQaGFzZSA9PT0gJ3Rlc3RpbmcnIHx8IHRoaXMudGVzdFBoYXNlID09PSAncGFzc2VkJykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc2xvdEluZGV4IDwgMCB8fCBzbG90SW5kZXggPj0gdGhpcy5wbGFjZWRQaWxsYXJJZHMubGVuZ3RoKSByZXR1cm47XG4gICAgaWYgKHRoaXMucGxhY2VkUGlsbGFySWRzW3Nsb3RJbmRleF0gPT09IG51bGwpIHJldHVybjtcblxuICAgIHRoaXMucGxhY2VkUGlsbGFySWRzW3Nsb3RJbmRleF0gPSBudWxsO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncmVtb3ZlJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgaWYgKHRoaXMudGVzdFBoYXNlID09PSAnZmFpbGVkJykge1xuICAgICAgdGhpcy50ZXN0UGhhc2UgPSAnaWRsZSc7XG4gICAgICB0aGlzLmxhc3RGYWlsdXJlID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgfVxuXG4gIHB1YmxpYyBydW5Mb2FkVGVzdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnRlc3RQaGFzZSA9PT0gJ3Rlc3RpbmcnIHx8IHRoaXMudGVzdFBoYXNlID09PSAncGFzc2VkJykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QXVkaW8oKTtcbiAgICB0aGlzLnRlc3RQaGFzZSA9ICd0ZXN0aW5nJztcbiAgICB0aGlzLnRlc3RUaW1lciA9IDAuODU7XG4gICAgdGhpcy5sYXN0RmFpbHVyZSA9IG51bGw7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdodW0nLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICB0aGlzLmVtaXQoJ3Rlc3RTdGFydGVkJyk7XG4gICAgdGhpcy5lbWl0U25hcHNob3QoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0U2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgaWYgKHRoaXMudGVzdFBoYXNlID09PSAndGVzdGluZycpIHtcbiAgICAgIHRoaXMudGVzdFRpbWVyIC09IGR0U2Vjb25kcztcbiAgICAgIGlmICh0aGlzLnRlc3RUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMucmVzb2x2ZUxvYWRUZXN0KCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXNvbHZlTG9hZFRlc3QoKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IHJvb2YgPSB0aGlzLmdldFNlbGVjdGVkUm9vZigpO1xuICAgIGNvbnN0IHBpbGxhcklzc3VlczogRmFpbHVyZURldGFpbFsncGlsbGFySXNzdWVzJ10gPSBbXTtcbiAgICBsZXQgbWlzc2luZ1BpbGxhcnMgPSAwO1xuXG4gICAgdGhpcy5wbGFjZWRQaWxsYXJJZHMuZm9yRWFjaCgocGlkLCBpZHgpID0+IHtcbiAgICAgIGlmICghcGlkKSB7XG4gICAgICAgIG1pc3NpbmdQaWxsYXJzICs9IDE7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHAgPSBsZXZlbC5waWxsYXJzLmZpbmQoKGl0ZW0pID0+IGl0ZW0uaWQgPT09IHBpZCk7XG4gICAgICBpZiAocCAmJiAhcC5pc1N1cHBvcnRpbmcpIHtcbiAgICAgICAgcGlsbGFySXNzdWVzLnB1c2goe1xuICAgICAgICAgIHNsb3RJbmRleDogaWR4LFxuICAgICAgICAgIHBpbGxhcklkOiBwaWQsXG4gICAgICAgICAgbWVzc2FnZTogcC5mZWVkYmFjayxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBsZXQgcm9vZklzc3VlOiBGYWlsdXJlRGV0YWlsWydyb29mSXNzdWUnXTtcbiAgICBpZiAoIXJvb2YpIHtcbiAgICAgIHJvb2ZJc3N1ZSA9IHtcbiAgICAgICAga2luZDogJ21pc3NpbmcnLFxuICAgICAgICBtZXNzYWdlOiAnTm8gcm9vZiBiZWFtIHBsYWNlZCEgQ2hvb3NlIHRoZSBNYWluLUlkZWEgcm9vZiBiZWFtIGZpcnN0LicsXG4gICAgICB9O1xuICAgIH0gZWxzZSBpZiAocm9vZi5raW5kICE9PSAnY29ycmVjdCcpIHtcbiAgICAgIHJvb2ZJc3N1ZSA9IHtcbiAgICAgICAga2luZDogcm9vZi5raW5kLFxuICAgICAgICBtZXNzYWdlOiByb29mLmZlZWRiYWNrLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBpZiAoIXJvb2ZJc3N1ZSAmJiBwaWxsYXJJc3N1ZXMubGVuZ3RoID09PSAwICYmIG1pc3NpbmdQaWxsYXJzID09PSAwKSB7XG4gICAgICAvLyBQQVNTIVxuICAgICAgdGhpcy50ZXN0UGhhc2UgPSAncGFzc2VkJztcbiAgICAgIGNvbnN0IGZpcnN0VHJ5Qm9udXMgPSB0aGlzLmZhaWxDb3VudE9uTGV2ZWwgPT09IDAgPyA1MCA6IDA7XG4gICAgICBjb25zdCBlYXJuZWQgPSAxMDAgKyBmaXJzdFRyeUJvbnVzO1xuICAgICAgaWYgKCF0aGlzLmNvbXBsZXRlZExldmVscy5oYXMobGV2ZWwuaWQpKSB7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gZWFybmVkO1xuICAgICAgICB0aGlzLmNvbXBsZXRlZExldmVscy5hZGQobGV2ZWwuaWQpO1xuICAgICAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuICAgICAgfVxuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdmYW5mYXJlJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgICB0aGlzLmVtaXQoJ3Rlc3RQYXNzZWQnLCBsZXZlbCwgZWFybmVkKTtcbiAgICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRkFJTCFcbiAgICB0aGlzLnRlc3RQaGFzZSA9ICdmYWlsZWQnO1xuICAgIHRoaXMuZmFpbENvdW50T25MZXZlbCArPSAxO1xuXG4gICAgY29uc3QgcmVhc29uczogc3RyaW5nW10gPSBbXTtcbiAgICBpZiAocm9vZklzc3VlKSByZWFzb25zLnB1c2gocm9vZklzc3VlLm1lc3NhZ2UpO1xuICAgIGlmIChwaWxsYXJJc3N1ZXMubGVuZ3RoID4gMCkgcmVhc29ucy5wdXNoKHBpbGxhcklzc3Vlc1swXS5tZXNzYWdlKTtcbiAgICBpZiAobWlzc2luZ1BpbGxhcnMgPiAwKSB7XG4gICAgICByZWFzb25zLnB1c2goXG4gICAgICAgIGBQbGFjZSAke21pc3NpbmdQaWxsYXJzfSBtb3JlIHN1cHBvcnRpbmcgJHttaXNzaW5nUGlsbGFycyA9PT0gMSA/ICdwaWxsYXInIDogJ3BpbGxhcnMnfSBzbyB0aGUgZm91bmRhdGlvbiBjYW4gY2FycnkgdGhlIHJvb2YuYFxuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLmxhc3RGYWlsdXJlID0ge1xuICAgICAgcm9vZklzc3VlLFxuICAgICAgcGlsbGFySXNzdWVzLFxuICAgICAgbWlzc2luZ1BpbGxhcnMsXG4gICAgICBzdW1tYXJ5OiByZWFzb25zLmpvaW4oJyAnKSxcbiAgICB9O1xuXG4gICAgaWYgKHBpbGxhcklzc3Vlcy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NydW1ibGUnLCB7IHZvbHVtZTogMC44IH0pO1xuICAgIH1cbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2ZhaWwnLCB7IHZvbHVtZTogMC42NSB9KTtcblxuICAgIHRoaXMuZW1pdCgndGVzdEZhaWxlZCcsIHRoaXMubGFzdEZhaWx1cmUpO1xuICAgIHRoaXMuZW1pdFNuYXBzaG90KCk7XG4gIH1cblxuICBwdWJsaWMgcmVxdWVzdEhpbnQoKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41NSB9KTtcbiAgICBjb25zdCByb29mID0gdGhpcy5nZXRTZWxlY3RlZFJvb2YoKTtcbiAgICBsZXQgaGludFRleHQgPSBsZXZlbC5oaW50Um9vZjtcbiAgICBpZiAocm9vZiAmJiByb29mLmtpbmQgPT09ICdjb3JyZWN0Jykge1xuICAgICAgaGludFRleHQgPSBsZXZlbC5oaW50UGlsbGFycztcbiAgICB9IGVsc2UgaWYgKHRoaXMuZmFpbENvdW50T25MZXZlbCA+PSAyKSB7XG4gICAgICBoaW50VGV4dCA9IGAke2xldmVsLmhpbnRSb29mfSBUaGVuOiAke2xldmVsLmhpbnRQaWxsYXJzfWA7XG4gICAgfVxuICAgIHRoaXMuZW1pdCgnaGludFJlcXVlc3RlZCcsIGhpbnRUZXh0KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFNuYXBzaG90KCk6IHZvaWQge1xuICAgIHRoaXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgR2FtZUNvbnRyb2xsZXIgfSBmcm9tICcuL0dhbWVDb250cm9sbGVyJztcbmltcG9ydCB0eXBlIHsgRmFpbHVyZURldGFpbCwgR2FtZVNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU2xvdExheW91dCB7XG4gIHg6IG51bWJlcjtcbiAgYmFzZVk6IG51bWJlcjtcbiAgdG9wWTogbnVtYmVyO1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIER1c3RQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBncmF2aXR5OiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgY29udHJvbGxlciE6IEdhbWVDb250cm9sbGVyO1xuICBwcml2YXRlIG9uUmVhZHlDYWxsYmFjaz86ICgpID0+IHZvaWQ7XG5cbiAgcHJpdmF0ZSBiZ1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBibHVlcHJpbnRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3RyZXNzR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBhcnRpY2xlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdvbGRGbGFzaFJlY3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuXG4gIHByaXZhdGUgZm91bmRhdGlvblNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByb29mQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByb29mU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJvb2ZMYWJlbEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJvb2ZMYWJlbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzZWFsU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgcGlsbGFyU3ByaXRlczogQXJyYXk8UGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZSB8IG51bGw+ID0gW107XG4gIHByaXZhdGUgcGlsbGFyVGFnczogQXJyYXk8UGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB8IG51bGw+ID0gW107XG4gIHByaXZhdGUgc2xvdEhpdFpvbmVzOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZVtdID0gW107XG5cbiAgcHJpdmF0ZSBzbG90TGF5b3V0czogU2xvdExheW91dFtdID0gW107XG4gIHByaXZhdGUgc3RhZ2VSZWN0ID0geyB4OiAwLCB5OiAwLCB3OiA4MDAsIGg6IDYwMCwgY3g6IDQwMCwgY3k6IDMwMCB9O1xuICBwcml2YXRlIHJvb2ZCYXNlUG9zID0geyB4OiA0MDAsIHk6IDIwMCwgdzogNDIwLCBoOiAxMTAgfTtcblxuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBnb2xkRmxhc2hBbHBoYSA9IDA7XG4gIHByaXZhdGUgcm9vZlRpbHRUYXJnZXQgPSAwO1xuICBwcml2YXRlIHJvb2ZUaWx0Q3VycmVudCA9IDA7XG4gIHByaXZhdGUgcm9vZlNjYWxlWFRhcmdldCA9IDE7XG4gIHByaXZhdGUgcm9vZlNjYWxlWEN1cnJlbnQgPSAxO1xuICBwcml2YXRlIHJvb2ZEcm9wT2Zmc2V0ID0gMDtcbiAgcHJpdmF0ZSBob3ZlckRyYWdUeXBlOiAnbm9uZScgfCAncm9vZicgfCAncGlsbGFyJyA9ICdub25lJztcbiAgcHJpdmF0ZSBob3ZlclNsb3RJbmRleCA9IC0xO1xuICBwcml2YXRlIGR1c3RQYXJ0aWNsZXM6IER1c3RQYXJ0aWNsZVtdID0gW107XG5cbiAgcHJpdmF0ZSBib3VuZFN0YXRlQ2hhbmdlPzogKHNuYXA6IEdhbWVTbmFwc2hvdCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBib3VuZFRlc3RTdGFydGVkPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBib3VuZFRlc3RGYWlsZWQ/OiAoZGV0YWlsOiBGYWlsdXJlRGV0YWlsKSA9PiB2b2lkO1xuICBwcml2YXRlIGJvdW5kVGVzdFBhc3NlZD86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUZW1wbGVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgYmluZENvbnRyb2xsZXIoY29udHJvbGxlcjogR2FtZUNvbnRyb2xsZXIsIG9uUmVhZHk/OiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5jb250cm9sbGVyID0gY29udHJvbGxlcjtcbiAgICB0aGlzLm9uUmVhZHlDYWxsYmFjayA9IG9uUmVhZHk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JsdWVwcmludF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvYmx1ZXByaW50X2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGVtcGxlX3Jvb2YnLCAnYXNzZXRzL3Nwcml0ZXMvdGVtcGxlX3Jvb2YucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0ZW1wbGVfZm91bmRhdGlvbicsICdhc3NldHMvc3ByaXRlcy90ZW1wbGVfZm91bmRhdGlvbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dvbGRfc2VhbCcsICdhc3NldHMvc3ByaXRlcy9nb2xkX3NlYWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCd0ZW1wbGVfcGlsbGFyJywgJ2Fzc2V0cy9zcHJpdGVzL3RlbXBsZV9waWxsYXJfc3RhdGVzXzJ4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmFuaW1UaW1lID0gMDtcbiAgICB0aGlzLmdvbGRGbGFzaEFscGhhID0gMDtcbiAgICB0aGlzLnJvb2ZUaWx0VGFyZ2V0ID0gMDtcbiAgICB0aGlzLnJvb2ZUaWx0Q3VycmVudCA9IDA7XG4gICAgdGhpcy5yb29mU2NhbGVYVGFyZ2V0ID0gMTtcbiAgICB0aGlzLnJvb2ZTY2FsZVhDdXJyZW50ID0gMTtcbiAgICB0aGlzLnJvb2ZEcm9wT2Zmc2V0ID0gMDtcbiAgICB0aGlzLmR1c3RQYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLnBpbGxhclNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLnBpbGxhclRhZ3MgPSBbXTtcbiAgICB0aGlzLnNsb3RIaXRab25lcyA9IFtdO1xuXG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuXG4gICAgLy8gU2VhbWxlc3MgUHJ1c3NpYW4tbmF2eSBhcmNoaXRlY3R1cmFsIGJsdWVwcmludCBUaWxlU3ByaXRlXG4gICAgdGhpcy5iZ1RpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHdpZHRoLCBoZWlnaHQsICdibHVlcHJpbnRfYmcnKS5zZXRPcmlnaW4oMCwgMCk7XG4gICAgdGhpcy5iZ1RpbGUuc2V0VGlsZVNjYWxlKDAuNjUsIDAuNjUpO1xuXG4gICAgdGhpcy5ibHVlcHJpbnRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZm91bmRhdGlvblNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0ZW1wbGVfZm91bmRhdGlvbicpLnNldE9yaWdpbigwLjUsIDAuMCk7XG5cbiAgICAvLyBSb29mIGNvbnRhaW5lciAoaG9sZHMgcGVkaW1lbnQgc3ByaXRlICsgY3Jpc3AgYmx1ZXByaW50IHRleHQgYmFubmVyKVxuICAgIHRoaXMucm9vZkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnJvb2ZTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndGVtcGxlX3Jvb2YnKS5zZXRPcmlnaW4oMC41LCAxLjApO1xuICAgIHRoaXMucm9vZkxhYmVsQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucm9vZkxhYmVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFCb2R5LCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogMzIwLCB1c2VBZHZhbmNlZFdyYXA6IHRydWUgfSxcbiAgICAgICAgc3Ryb2tlOiAnIzA3MTcyZCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnJvb2ZDb250YWluZXIuYWRkKFt0aGlzLnJvb2ZTcHJpdGUsIHRoaXMucm9vZkxhYmVsQmcsIHRoaXMucm9vZkxhYmVsVGV4dF0pO1xuXG4gICAgLy8gU3RyZXNzIGxpbmVzICYgcGFydGljbGVzIGxheWVyZWQgYWJvdmUgYXJjaGl0ZWN0dXJlXG4gICAgdGhpcy5zdHJlc3NHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucGFydGljbGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gR29sZCBhcHByb3ZhbCBzZWFsIHN0YW1wXG4gICAgdGhpcy5zZWFsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2dvbGRfc2VhbCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0QWxwaGEoMCkuc2V0U2NhbGUoMS44KTtcblxuICAgIC8vIEZ1bGwtc2NyZWVuIGdvbGQgY2VsZWJyYXRpb24gZmxhc2ggb3ZlcmxheVxuICAgIHRoaXMuZ29sZEZsYXNoUmVjdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIHdpZHRoLCBoZWlnaHQsIDB4ZmJiZjI0LCAwKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDUwKTtcblxuICAgIC8vIFN1YnNjcmliZSB0byBjb250cm9sbGVyIGV2ZW50c1xuICAgIHRoaXMuYm91bmRTdGF0ZUNoYW5nZSA9ICgpID0+IHRoaXMuc3luY0Zyb21Db250cm9sbGVyKCk7XG4gICAgdGhpcy5ib3VuZFRlc3RTdGFydGVkID0gKCkgPT4gdGhpcy5vblRlc3RTdGFydGVkKCk7XG4gICAgdGhpcy5ib3VuZFRlc3RGYWlsZWQgPSAoZGV0YWlsKSA9PiB0aGlzLm9uVGVzdEZhaWxlZChkZXRhaWwpO1xuICAgIHRoaXMuYm91bmRUZXN0UGFzc2VkID0gKCkgPT4gdGhpcy5vblRlc3RQYXNzZWQoKTtcblxuICAgIHRoaXMuY29udHJvbGxlci5vbignc3RhdGVDaGFuZ2VkJywgdGhpcy5ib3VuZFN0YXRlQ2hhbmdlKTtcbiAgICB0aGlzLmNvbnRyb2xsZXIub24oJ3Rlc3RTdGFydGVkJywgdGhpcy5ib3VuZFRlc3RTdGFydGVkKTtcbiAgICB0aGlzLmNvbnRyb2xsZXIub24oJ3Rlc3RGYWlsZWQnLCB0aGlzLmJvdW5kVGVzdEZhaWxlZCk7XG4gICAgdGhpcy5jb250cm9sbGVyLm9uKCd0ZXN0UGFzc2VkJywgdGhpcy5ib3VuZFRlc3RQYXNzZWQpO1xuXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgdGhpcy5oYW5kbGVTaHV0ZG93biwgdGhpcyk7XG5cbiAgICB0aGlzLmNvbXB1dGVMYXlvdXQod2lkdGgsIGhlaWdodCk7XG4gICAgdGhpcy5zeW5jRnJvbUNvbnRyb2xsZXIoKTtcblxuICAgIHRoaXMub25SZWFkeUNhbGxiYWNrPy4oKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2h1dGRvd24oKTogdm9pZCB7XG4gICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICBpZiAodGhpcy5ib3VuZFN0YXRlQ2hhbmdlKSB0aGlzLmNvbnRyb2xsZXIub2ZmKCdzdGF0ZUNoYW5nZWQnLCB0aGlzLmJvdW5kU3RhdGVDaGFuZ2UpO1xuICAgIGlmICh0aGlzLmJvdW5kVGVzdFN0YXJ0ZWQpIHRoaXMuY29udHJvbGxlci5vZmYoJ3Rlc3RTdGFydGVkJywgdGhpcy5ib3VuZFRlc3RTdGFydGVkKTtcbiAgICBpZiAodGhpcy5ib3VuZFRlc3RGYWlsZWQpIHRoaXMuY29udHJvbGxlci5vZmYoJ3Rlc3RGYWlsZWQnLCB0aGlzLmJvdW5kVGVzdEZhaWxlZCk7XG4gICAgaWYgKHRoaXMuYm91bmRUZXN0UGFzc2VkKSB0aGlzLmNvbnRyb2xsZXIub2ZmKCd0ZXN0UGFzc2VkJywgdGhpcy5ib3VuZFRlc3RQYXNzZWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICB0aGlzLmNvbXB1dGVMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgdGhpcy5zeW5jRnJvbUNvbnRyb2xsZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCh2aWV3VzogbnVtYmVyLCB2aWV3SDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5iZ1RpbGUuc2V0U2l6ZSh2aWV3Vywgdmlld0gpO1xuICAgIHRoaXMuZ29sZEZsYXNoUmVjdC5zZXRTaXplKHZpZXdXLCB2aWV3SCk7XG5cbiAgICBjb25zdCBzbmFwID0gdGhpcy5jb250cm9sbGVyLmdldFNuYXBzaG90KCk7XG4gICAgY29uc3QgaXNUaXRsZU9yVmljdG9yeSA9IHNuYXAuc2NyZWVuICE9PSAncGxheWluZyc7XG5cbiAgICAvLyBSZXNlcnZlIGxlZnQgc3BhY2UgZm9yIHRoZSBkb3NzaWVyIHBhbmVsIGR1cmluZyBnYW1lcGxheSwgcGx1cyB0b3AvYm90dG9tIGNsZWFyYW5jZSBmb3IgYmFubmVycyAmIGFjdGlvbiBiYXJcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB2aWV3VyA8PSA5MDAgfHwgdmlld0ggPD0gNTAwO1xuICAgIGNvbnN0IGxlZnRNYXJnaW4gPSBpc1RpdGxlT3JWaWN0b3J5XG4gICAgICA/IDI0XG4gICAgICA6IE1hdGgubWluKDQ2OCwgTWF0aC5tYXgoaXNDb21wYWN0ID8gMjg2IDogMzIyLCB2aWV3VyAqIChpc0NvbXBhY3QgPyAwLjQyIDogMC4zODUpKSk7XG4gICAgY29uc3QgdG9wTWFyZ2luID0gaXNUaXRsZU9yVmljdG9yeSA/IDI0IDogaXNDb21wYWN0ID8gNTggOiAxMzg7XG4gICAgY29uc3QgYm90dG9tTWFyZ2luID0gaXNUaXRsZU9yVmljdG9yeSA/IDI0IDogaXNDb21wYWN0ID8gNjIgOiA5MDtcblxuICAgIGNvbnN0IHN0YWdlWCA9IGxlZnRNYXJnaW47XG4gICAgY29uc3Qgc3RhZ2VZID0gdG9wTWFyZ2luO1xuICAgIGNvbnN0IHN0YWdlVyA9IE1hdGgubWF4KDI0MCwgdmlld1cgLSBsZWZ0TWFyZ2luIC0gMTYpO1xuICAgIGNvbnN0IHN0YWdlSCA9IE1hdGgubWF4KDE4MCwgdmlld0ggLSB0b3BNYXJnaW4gLSBib3R0b21NYXJnaW4pO1xuXG4gICAgdGhpcy5zdGFnZVJlY3QgPSB7XG4gICAgICB4OiBzdGFnZVgsXG4gICAgICB5OiBzdGFnZVksXG4gICAgICB3OiBzdGFnZVcsXG4gICAgICBoOiBzdGFnZUgsXG4gICAgICBjeDogc3RhZ2VYICsgc3RhZ2VXICogMC41LFxuICAgICAgY3k6IHN0YWdlWSArIHN0YWdlSCAqIDAuNSxcbiAgICB9O1xuXG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmNvbnRyb2xsZXIuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgbnVtU2xvdHMgPSBpc1RpdGxlT3JWaWN0b3J5ID8gNCA6IGxldmVsLnJlcXVpcmVkUGlsbGFycztcblxuICAgIC8vIEZpdCBjbGFzc2ljYWwgdGVtcGxlIGNsZWFubHkgaW5zaWRlIHN0YWdlUmVjdCB3aXRoIGJyZWF0aGluZyByb29tXG4gICAgY29uc3QgdGVtcGxlV2lkdGggPSBNYXRoLm1pbihzdGFnZVcgKiAwLjg0LCBzdGFnZUggKiAxLjE4LCA1NjApO1xuICAgIGNvbnN0IGZvdW5kYXRpb25TY2FsZSA9IHRlbXBsZVdpZHRoIC8gNTA0O1xuICAgIGNvbnN0IGZvdW5kYXRpb25WaXNIID0gOTcgKiBmb3VuZGF0aW9uU2NhbGU7XG5cbiAgICBjb25zdCBwaWxsYXJIID0gTWF0aC5taW4oc3RhZ2VIICogMC40LCB0ZW1wbGVXaWR0aCAqIDAuMzgsIDIwMCk7XG4gICAgY29uc3Qgcm9vZlNjYWxlID0gKHRlbXBsZVdpZHRoICogMS4wMikgLyA1MDQ7XG4gICAgY29uc3Qgcm9vZlZpc0ggPSAxODUgKiByb29mU2NhbGU7XG5cbiAgICBjb25zdCB0b3RhbFRlbXBsZUggPSByb29mVmlzSCArIHBpbGxhckggKyBmb3VuZGF0aW9uVmlzSDtcbiAgICBjb25zdCB0ZW1wbGVUb3BZID0gdGhpcy5zdGFnZVJlY3QuY3kgLSB0b3RhbFRlbXBsZUggKiAwLjU7XG5cbiAgICBjb25zdCByb29mQm90dG9tWSA9IHRlbXBsZVRvcFkgKyByb29mVmlzSDtcbiAgICBjb25zdCBmb3VuZGF0aW9uVG9wWSA9IHJvb2ZCb3R0b21ZICsgcGlsbGFySDtcblxuICAgIC8vIEZvdW5kYXRpb24gc3ByaXRlIGhhcyB0b3Agc3RlcCBhdCB5MCA9IDI2IGluc2lkZSAxMjhweCB0ZXh0dXJlXG4gICAgdGhpcy5mb3VuZGF0aW9uU3ByaXRlLnNldFNjYWxlKGZvdW5kYXRpb25TY2FsZSk7XG4gICAgdGhpcy5mb3VuZGF0aW9uU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuc3RhZ2VSZWN0LmN4LCBmb3VuZGF0aW9uVG9wWSAtIDI2ICogZm91bmRhdGlvblNjYWxlKTtcblxuICAgIC8vIFJvb2YgYmFzZSBwb3NpdGlvbiAoYm90dG9tLWNlbnRlciBvZiBwZWRpbWVudCByZXN0cyBhdCByb29mQm90dG9tWSlcbiAgICB0aGlzLnJvb2ZCYXNlUG9zID0ge1xuICAgICAgeDogdGhpcy5zdGFnZVJlY3QuY3gsXG4gICAgICB5OiByb29mQm90dG9tWSxcbiAgICAgIHc6IHRlbXBsZVdpZHRoICogMS4wNCxcbiAgICAgIGg6IHJvb2ZWaXNILFxuICAgIH07XG4gICAgdGhpcy5yb29mU3ByaXRlLnNldFNjYWxlKHJvb2ZTY2FsZSk7XG5cbiAgICAvLyBVcGRhdGUgcm9vZiBsYWJlbCB3cmFwIHdpZHRoXG4gICAgY29uc3QgbGFiZWxXID0gTWF0aC5tYXgoMTgwLCB0ZW1wbGVXaWR0aCAqIDAuNzgpO1xuICAgIHRoaXMucm9vZkxhYmVsVGV4dC5zZXRXb3JkV3JhcFdpZHRoKGxhYmVsVywgdHJ1ZSk7XG4gICAgdGhpcy5yb29mTGFiZWxUZXh0LnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxMS41cHgnIDogJzEzLjVweCcpO1xuICAgIHRoaXMucm9vZkxhYmVsVGV4dC5zZXRQb3NpdGlvbigwLCAtMzQgKiByb29mU2NhbGUgLSA2KTtcblxuICAgIC8vIENvbXB1dGUgZXZlbmx5IHNwYWNlZCBwaWxsYXIgc2xvdHMgYWNyb3NzIDgyJSBvZiBmb3VuZGF0aW9uIHRvcCBzdGVwXG4gICAgY29uc3Qgc3BhblcgPSB0ZW1wbGVXaWR0aCAqIDAuNzg7XG4gICAgY29uc3Qgc2xvdFNwYWNpbmcgPSBudW1TbG90cyA+IDEgPyBzcGFuVyAvIChudW1TbG90cyAtIDEpIDogMDtcbiAgICBjb25zdCBzdGFydFggPSB0aGlzLnN0YWdlUmVjdC5jeCAtIHNwYW5XICogMC41O1xuICAgIGNvbnN0IHNsb3RXID0gTWF0aC5taW4oc2xvdFNwYWNpbmcgKiAwLjcyLCAxMTgpO1xuXG4gICAgdGhpcy5zbG90TGF5b3V0cyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbnVtU2xvdHM7IGkrKykge1xuICAgICAgdGhpcy5zbG90TGF5b3V0cy5wdXNoKHtcbiAgICAgICAgeDogc3RhcnRYICsgaSAqIHNsb3RTcGFjaW5nLFxuICAgICAgICBiYXNlWTogZm91bmRhdGlvblRvcFksXG4gICAgICAgIHRvcFk6IHJvb2ZCb3R0b21ZLFxuICAgICAgICB3aWR0aDogc2xvdFcsXG4gICAgICAgIGhlaWdodDogcGlsbGFySCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFNlYWwgcG9zaXRpb24gKHVwcGVyLXJpZ2h0IGNvcm5lciBvZiB0ZW1wbGUgcGVkaW1lbnQpXG4gICAgdGhpcy5zZWFsU3ByaXRlLnNldFBvc2l0aW9uKFxuICAgICAgdGhpcy5zdGFnZVJlY3QuY3ggKyB0ZW1wbGVXaWR0aCAqIDAuMzcsXG4gICAgICB0ZW1wbGVUb3BZICsgcm9vZlZpc0ggKiAwLjM2XG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXREcmFnSGlnaGxpZ2h0KHR5cGU6ICdub25lJyB8ICdyb29mJyB8ICdwaWxsYXInLCBjbGllbnRYID0gMCwgY2xpZW50WSA9IDApOiB2b2lkIHtcbiAgICB0aGlzLmhvdmVyRHJhZ1R5cGUgPSB0eXBlO1xuICAgIGlmICh0eXBlID09PSAncGlsbGFyJykge1xuICAgICAgY29uc3QgcHQgPSB0aGlzLmNsaWVudFRvQ2FudmFzKGNsaWVudFgsIGNsaWVudFkpO1xuICAgICAgdGhpcy5ob3ZlclNsb3RJbmRleCA9IHRoaXMuZmluZE5lYXJlc3RTbG90KHB0LngsIHB0LnksIDEzMCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaG92ZXJTbG90SW5kZXggPSAtMTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaGl0VGVzdERyb3AoXG4gICAgdHlwZTogJ3Jvb2YnIHwgJ3BpbGxhcicsXG4gICAgY2xpZW50WDogbnVtYmVyLFxuICAgIGNsaWVudFk6IG51bWJlclxuICApOiB7IGhpdDogYm9vbGVhbjsgc2xvdEluZGV4PzogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHB0ID0gdGhpcy5jbGllbnRUb0NhbnZhcyhjbGllbnRYLCBjbGllbnRZKTtcbiAgICAvLyBBbnl3aGVyZSBpbnNpZGUgdGhlIHJpZ2h0IGJsdWVwcmludCBzdGFnZSBjb3VudHMgYXMgYSB2YWxpZCBkcm9wIVxuICAgIGlmIChcbiAgICAgIHB0LnggPCB0aGlzLnN0YWdlUmVjdC54IC0gMjAgfHxcbiAgICAgIHB0LnggPiB0aGlzLnN0YWdlUmVjdC54ICsgdGhpcy5zdGFnZVJlY3QudyArIDIwIHx8XG4gICAgICBwdC55IDwgdGhpcy5zdGFnZVJlY3QueSAtIDIwIHx8XG4gICAgICBwdC55ID4gdGhpcy5zdGFnZVJlY3QueSArIHRoaXMuc3RhZ2VSZWN0LmggKyAyMFxuICAgICkge1xuICAgICAgcmV0dXJuIHsgaGl0OiBmYWxzZSB9O1xuICAgIH1cbiAgICBpZiAodHlwZSA9PT0gJ3Jvb2YnKSB7XG4gICAgICByZXR1cm4geyBoaXQ6IHRydWUgfTtcbiAgICB9XG4gICAgY29uc3QgbmVhcmVzdCA9IHRoaXMuZmluZE5lYXJlc3RTbG90KHB0LngsIHB0LnksIDI2MCk7XG4gICAgcmV0dXJuIHsgaGl0OiB0cnVlLCBzbG90SW5kZXg6IG5lYXJlc3QgPj0gMCA/IG5lYXJlc3QgOiB1bmRlZmluZWQgfTtcbiAgfVxuXG4gIHByaXZhdGUgY2xpZW50VG9DYW52YXMoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmdhbWUuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHJldHVybiB7XG4gICAgICB4OiAoKGNsaWVudFggLSByZWN0LmxlZnQpIC8gTWF0aC5tYXgoMSwgcmVjdC53aWR0aCkpICogdGhpcy5zY2FsZS53aWR0aCxcbiAgICAgIHk6ICgoY2xpZW50WSAtIHJlY3QudG9wKSAvIE1hdGgubWF4KDEsIHJlY3QuaGVpZ2h0KSkgKiB0aGlzLnNjYWxlLmhlaWdodCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTmVhcmVzdFNsb3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1heERpc3Q6IG51bWJlcik6IG51bWJlciB7XG4gICAgbGV0IGJlc3RJZHggPSAtMTtcbiAgICBsZXQgYmVzdEQgPSBtYXhEaXN0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zbG90TGF5b3V0cy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc2xvdExheW91dHNbaV07XG4gICAgICBjb25zdCBjeSA9IChzLmJhc2VZICsgcy50b3BZKSAqIDAuNTtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHggLSBzLngsICh5IC0gY3kpICogMC43KTtcbiAgICAgIGlmIChkIDwgYmVzdEQpIHtcbiAgICAgICAgYmVzdEQgPSBkO1xuICAgICAgICBiZXN0SWR4ID0gaTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3RJZHg7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyUGlsbGFyT2JqZWN0cygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMucGlsbGFyU3ByaXRlcykgc3A/LmRlc3Ryb3koKTtcbiAgICBmb3IgKGNvbnN0IHRhZyBvZiB0aGlzLnBpbGxhclRhZ3MpIHRhZz8uZGVzdHJveSgpO1xuICAgIGZvciAoY29uc3QgeiBvZiB0aGlzLnNsb3RIaXRab25lcykgei5kZXN0cm95KCk7XG4gICAgdGhpcy5waWxsYXJTcHJpdGVzID0gW107XG4gICAgdGhpcy5waWxsYXJUYWdzID0gW107XG4gICAgdGhpcy5zbG90SGl0Wm9uZXMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0Zyb21Db250cm9sbGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmNvbnRyb2xsZXIuZ2V0U25hcHNob3QoKTtcbiAgICB0aGlzLmNvbXB1dGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuY2xlYXJQaWxsYXJPYmplY3RzKCk7XG5cbiAgICBjb25zdCBpc1Nob3djYXNlID0gc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJztcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuY29udHJvbGxlci5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBzZWxlY3RlZFJvb2YgPSB0aGlzLmNvbnRyb2xsZXIuZ2V0U2VsZWN0ZWRSb29mKCk7XG4gICAgY29uc3QgZmFpbHVyZSA9IHRoaXMuY29udHJvbGxlci5nZXRMYXN0RmFpbHVyZSgpO1xuXG4gICAgLy8gUmVzZXQgdGlsdCAmIHNjYWxlIHdoZW4gaWRsZS9zaG93Y2FzZVxuICAgIGlmIChzbmFwLnRlc3RQaGFzZSA9PT0gJ2lkbGUnIHx8IGlzU2hvd2Nhc2UpIHtcbiAgICAgIHRoaXMucm9vZlRpbHRUYXJnZXQgPSAwO1xuICAgICAgdGhpcy5yb29mU2NhbGVYVGFyZ2V0ID0gMTtcbiAgICAgIHRoaXMucm9vZkRyb3BPZmZzZXQgPSAwO1xuICAgICAgdGhpcy5zZWFsU3ByaXRlLnNldEFscGhhKDApO1xuICAgIH1cblxuICAgIC8vIFJvb2YgdmlzaWJpbGl0eSAmIHRpbnRcbiAgICBpZiAoaXNTaG93Y2FzZSB8fCBzZWxlY3RlZFJvb2YpIHtcbiAgICAgIHRoaXMucm9vZkNvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5yb29mU3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuXG4gICAgICBpZiAoc25hcC50ZXN0UGhhc2UgPT09ICdwYXNzZWQnKSB7XG4gICAgICAgIHRoaXMucm9vZlNwcml0ZS5zZXRUaW50KDB4ZmRlNjhhKTtcbiAgICAgIH0gZWxzZSBpZiAoc25hcC50ZXN0UGhhc2UgPT09ICdmYWlsZWQnICYmIGZhaWx1cmU/LnJvb2ZJc3N1ZSkge1xuICAgICAgICB0aGlzLnJvb2ZTcHJpdGUuc2V0VGludCgweGZjYTVhNSk7XG4gICAgICB9XG5cbiAgICAgIGlmIChpc1Nob3djYXNlKSB7XG4gICAgICAgIHRoaXMucm9vZkxhYmVsQmcuY2xlYXIoKTtcbiAgICAgICAgdGhpcy5yb29mTGFiZWxUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfSBlbHNlIGlmIChzZWxlY3RlZFJvb2YpIHtcbiAgICAgICAgdGhpcy5yb29mTGFiZWxUZXh0LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIHRoaXMucm9vZkxhYmVsVGV4dC5zZXRUZXh0KHNlbGVjdGVkUm9vZi50ZXh0KTtcbiAgICAgICAgY29uc3QgYm91bmRzID0gdGhpcy5yb29mTGFiZWxUZXh0LmdldEJvdW5kcygpO1xuICAgICAgICBjb25zdCBwYWRYID0gMTI7XG4gICAgICAgIGNvbnN0IHBhZFkgPSA1O1xuICAgICAgICBjb25zdCBib3hXID0gTWF0aC5taW4odGhpcy5yb29mQmFzZVBvcy53ICogMC44OCwgYm91bmRzLndpZHRoICsgcGFkWCAqIDIpO1xuICAgICAgICBjb25zdCBib3hIID0gYm91bmRzLmhlaWdodCArIHBhZFkgKiAyO1xuICAgICAgICBjb25zdCBsYWJlbFkgPSB0aGlzLnJvb2ZMYWJlbFRleHQueTtcbiAgICAgICAgdGhpcy5yb29mTGFiZWxCZy5jbGVhcigpO1xuICAgICAgICB0aGlzLnJvb2ZMYWJlbEJnLmZpbGxTdHlsZShcbiAgICAgICAgICBzbmFwLnRlc3RQaGFzZSA9PT0gJ3Bhc3NlZCdcbiAgICAgICAgICAgID8gMHg3ODQ5MDZcbiAgICAgICAgICAgIDogc25hcC50ZXN0UGhhc2UgPT09ICdmYWlsZWQnICYmIGZhaWx1cmU/LnJvb2ZJc3N1ZVxuICAgICAgICAgICAgICA/IDB4N2YxZDFkXG4gICAgICAgICAgICAgIDogMHgwOTFkM2EsXG4gICAgICAgICAgMC45MlxuICAgICAgICApO1xuICAgICAgICB0aGlzLnJvb2ZMYWJlbEJnLmxpbmVTdHlsZShcbiAgICAgICAgICAxLjUsXG4gICAgICAgICAgc25hcC50ZXN0UGhhc2UgPT09ICdwYXNzZWQnXG4gICAgICAgICAgICA/IDB4ZmJiZjI0XG4gICAgICAgICAgICA6IHNuYXAudGVzdFBoYXNlID09PSAnZmFpbGVkJyAmJiBmYWlsdXJlPy5yb29mSXNzdWVcbiAgICAgICAgICAgICAgPyAweGY4NzE3MVxuICAgICAgICAgICAgICA6IDB4NjdlOGY5LFxuICAgICAgICAgIDAuOTVcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5yb29mTGFiZWxCZy5maWxsUm91bmRlZFJlY3QoLWJveFcgKiAwLjUsIGxhYmVsWSAtIGJveEggKiAwLjUsIGJveFcsIGJveEgsIDYpO1xuICAgICAgICB0aGlzLnJvb2ZMYWJlbEJnLnN0cm9rZVJvdW5kZWRSZWN0KC1ib3hXICogMC41LCBsYWJlbFkgLSBib3hIICogMC41LCBib3hXLCBib3hILCA2KTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yb29mQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIEZvdW5kYXRpb24gdGludFxuICAgIHRoaXMuZm91bmRhdGlvblNwcml0ZS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICBpZiAoc25hcC50ZXN0UGhhc2UgPT09ICdwYXNzZWQnKSB7XG4gICAgICB0aGlzLmZvdW5kYXRpb25TcHJpdGUuc2V0VGludCgweGZkZTY4YSk7XG4gICAgfVxuXG4gICAgLy8gQnVpbGQgcGlsbGFycyAmIGNsaWNrYWJsZSByZW1vdmUgem9uZXNcbiAgICBjb25zdCBiYWRTbG90cyA9IG5ldyBTZXQ8bnVtYmVyPihmYWlsdXJlPy5waWxsYXJJc3N1ZXMubWFwKChwKSA9PiBwLnNsb3RJbmRleCkgPz8gW10pO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNsb3RMYXlvdXRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90TGF5b3V0c1tpXTtcbiAgICAgIGNvbnN0IHBpbGxhciA9IGlzU2hvd2Nhc2UgPyBudWxsIDogdGhpcy5jb250cm9sbGVyLmdldFBsYWNlZFBpbGxhcihpKTtcblxuICAgICAgaWYgKGlzU2hvd2Nhc2UgfHwgcGlsbGFyKSB7XG4gICAgICAgIGNvbnN0IGlzQ3JhY2tlZCA9ICFpc1Nob3djYXNlICYmIHNuYXAudGVzdFBoYXNlID09PSAnZmFpbGVkJyAmJiBiYWRTbG90cy5oYXMoaSk7XG4gICAgICAgIC8vIENvbHVtbiBib2R5IGluIDUxMng1MTIgZnJhbWUgaGFzIGhlaWdodCAzMTlweCAoYm90dG9tIGF0IHk9NTA4KVxuICAgICAgICBjb25zdCBwaWxsYXJTY2FsZSA9IHNsb3QuaGVpZ2h0IC8gMzE5O1xuICAgICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAgIC5zcHJpdGUoc2xvdC54LCBzbG90LmJhc2VZICsgNCAqIHBpbGxhclNjYWxlLCAndGVtcGxlX3BpbGxhcicsIGlzQ3JhY2tlZCA/IDEgOiAwKVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41LCAxLjApXG4gICAgICAgICAgLnNldFNjYWxlKHBpbGxhclNjYWxlKTtcblxuICAgICAgICBpZiAoc25hcC50ZXN0UGhhc2UgPT09ICdwYXNzZWQnKSB7XG4gICAgICAgICAgc3ByaXRlLnNldFRpbnQoMHhmZGU2OGEpO1xuICAgICAgICB9IGVsc2UgaWYgKGlzQ3JhY2tlZCkge1xuICAgICAgICAgIHNwcml0ZS5zZXRUaW50KDB4ZmNhNWE1KTtcbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMucGlsbGFyU3ByaXRlcy5wdXNoKHNwcml0ZSk7XG5cbiAgICAgICAgLy8gU2hvcnQgYXJjaGl0ZWN0dXJhbCBjYWxsb3V0IHRhZyBvdmVyIHBpbGxhciBzaGFmdFxuICAgICAgICBpZiAoIWlzU2hvd2Nhc2UgJiYgcGlsbGFyKSB7XG4gICAgICAgICAgY29uc3QgdGFnWSA9IChzbG90LmJhc2VZICsgc2xvdC50b3BZKSAqIDAuNTI7XG4gICAgICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHNsb3QueCwgdGFnWSk7XG4gICAgICAgICAgY29uc3QgdGFnVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgICAgICAudGV4dCgwLCAwLCBwaWxsYXIuc2hvcnRMYWJlbCwge1xuICAgICAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhQm9keSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICAgIGZvbnRTaXplOiB0aGlzLnNjYWxlLndpZHRoIDw9IDkwMCA/ICcxMC41cHgnIDogJzEycHgnLFxuICAgICAgICAgICAgICBjb2xvcjogaXNDcmFja2VkID8gJyNmZWNhY2EnIDogc25hcC50ZXN0UGhhc2UgPT09ICdwYXNzZWQnID8gJyNmZWYzYzcnIDogJyNlZWY3ZmYnLFxuICAgICAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBNYXRoLm1heCg3Niwgc2xvdC53aWR0aCAqIDAuOTgpIH0sXG4gICAgICAgICAgICB9KVxuICAgICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgICAgICBjb25zdCB0YiA9IHRhZ1RleHQuZ2V0Qm91bmRzKCk7XG4gICAgICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgICAgIGNvbnN0IGJ3ID0gTWF0aC5tYXgoNjYsIHRiLndpZHRoICsgMTQpO1xuICAgICAgICAgIGNvbnN0IGJoID0gdGIuaGVpZ2h0ICsgMTA7XG4gICAgICAgICAgYmcuZmlsbFN0eWxlKFxuICAgICAgICAgICAgaXNDcmFja2VkID8gMHg3ZjFkMWQgOiBzbmFwLnRlc3RQaGFzZSA9PT0gJ3Bhc3NlZCcgPyAweDc4NDkwNiA6IDB4MDkxZDNhLFxuICAgICAgICAgICAgMC45MlxuICAgICAgICAgICk7XG4gICAgICAgICAgYmcubGluZVN0eWxlKFxuICAgICAgICAgICAgMS41LFxuICAgICAgICAgICAgaXNDcmFja2VkID8gMHhmODcxNzEgOiBzbmFwLnRlc3RQaGFzZSA9PT0gJ3Bhc3NlZCcgPyAweGZiYmYyNCA6IDB4NWVlYWQ0LFxuICAgICAgICAgICAgMC45NVxuICAgICAgICAgICk7XG4gICAgICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC1idyAqIDAuNSwgLWJoICogMC41LCBidywgYmgsIDYpO1xuICAgICAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAqIDAuNSwgLWJoICogMC41LCBidywgYmgsIDYpO1xuICAgICAgICAgIGNvbnRhaW5lci5hZGQoW2JnLCB0YWdUZXh0XSk7XG4gICAgICAgICAgdGhpcy5waWxsYXJUYWdzLnB1c2goY29udGFpbmVyKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnBpbGxhclRhZ3MucHVzaChudWxsKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5waWxsYXJTcHJpdGVzLnB1c2gobnVsbCk7XG4gICAgICAgIHRoaXMucGlsbGFyVGFncy5wdXNoKG51bGwpO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGlja2FibGUgem9uZSBvbiBwaWxsYXIgc2xvdCB0byByZW1vdmUgYSBwbGFjZWQgcGlsbGFyXG4gICAgICBpZiAoIWlzU2hvd2Nhc2UpIHtcbiAgICAgICAgY29uc3Qgem9uZSA9IHRoaXMuYWRkXG4gICAgICAgICAgLnpvbmUoc2xvdC54LCAoc2xvdC5iYXNlWSArIHNsb3QudG9wWSkgKiAwLjUsIE1hdGgubWF4KDY0LCBzbG90LndpZHRoKSwgc2xvdC5oZWlnaHQpXG4gICAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgICAgem9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5jb250cm9sbGVyLnJlbW92ZVBpbGxhcihpKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuc2xvdEhpdFpvbmVzLnB1c2goem9uZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRW5zdXJlIHByb3BlciBaLW9yZGVyXG4gICAgdGhpcy5ibHVlcHJpbnRHZnguc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5mb3VuZGF0aW9uU3ByaXRlLnNldERlcHRoKDEwKTtcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMucGlsbGFyU3ByaXRlcykgc3A/LnNldERlcHRoKDEyKTtcbiAgICB0aGlzLnJvb2ZDb250YWluZXIuc2V0RGVwdGgoMTUpO1xuICAgIHRoaXMuc3RyZXNzR2Z4LnNldERlcHRoKDIwKTtcbiAgICBmb3IgKGNvbnN0IHRhZyBvZiB0aGlzLnBpbGxhclRhZ3MpIHRhZz8uc2V0RGVwdGgoMjQpO1xuICAgIHRoaXMucGFydGljbGVHZnguc2V0RGVwdGgoMjgpO1xuICAgIHRoaXMuc2VhbFNwcml0ZS5zZXREZXB0aCgzMik7XG4gICAgdGhpcy5nb2xkRmxhc2hSZWN0LnNldERlcHRoKDQwKTtcblxuICAgIC8vIFNob3djYXNlIHN1YnRsZSBhbmltYXRpb24gb24gdGl0bGVcbiAgICBpZiAoaXNTaG93Y2FzZSAmJiBsZXZlbCkge1xuICAgICAgdGhpcy5yb29mVGlsdFRhcmdldCA9IDA7XG4gICAgICB0aGlzLnJvb2ZTY2FsZVhUYXJnZXQgPSAxO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25UZXN0U3RhcnRlZCgpOiB2b2lkIHtcbiAgICB0aGlzLnJvb2ZUaWx0VGFyZ2V0ID0gMDtcbiAgICB0aGlzLnJvb2ZTY2FsZVhUYXJnZXQgPSAxO1xuICAgIHRoaXMucm9vZkRyb3BPZmZzZXQgPSA2O1xuICAgIHRoaXMuc3luY0Zyb21Db250cm9sbGVyKCk7XG4gIH1cblxuICBwcml2YXRlIG9uVGVzdEZhaWxlZChkZXRhaWw6IEZhaWx1cmVEZXRhaWwpOiB2b2lkIHtcbiAgICAvLyBUaWx0IHNpZGV3YXlzIGRlcGVuZGluZyBvbiB3aGVyZSB0aGUgaW1iYWxhbmNlIGlzXG4gICAgbGV0IHRpbHREaXIgPSAxO1xuICAgIGlmIChkZXRhaWwucm9vZklzc3VlPy5raW5kID09PSAnYnJvYWQnKSB7XG4gICAgICB0aGlzLnJvb2ZTY2FsZVhUYXJnZXQgPSAxLjE4O1xuICAgICAgdGlsdERpciA9IC0xO1xuICAgIH0gZWxzZSBpZiAoZGV0YWlsLnJvb2ZJc3N1ZT8ua2luZCA9PT0gJ25hcnJvdycpIHtcbiAgICAgIHRoaXMucm9vZlNjYWxlWFRhcmdldCA9IDAuNjg7XG4gICAgICB0aWx0RGlyID0gMTtcbiAgICB9IGVsc2UgaWYgKGRldGFpbC5waWxsYXJJc3N1ZXMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgZmlyc3RCYWQgPSBkZXRhaWwucGlsbGFySXNzdWVzWzBdLnNsb3RJbmRleDtcbiAgICAgIHRpbHREaXIgPSBmaXJzdEJhZCA8IHRoaXMuc2xvdExheW91dHMubGVuZ3RoIC8gMiA/IC0xIDogMTtcbiAgICB9XG5cbiAgICB0aGlzLnJvb2ZUaWx0VGFyZ2V0ID0gUGhhc2VyLk1hdGguRGVnVG9SYWQoMTAuNSAqIHRpbHREaXIpO1xuICAgIHRoaXMucm9vZkRyb3BPZmZzZXQgPSAxMDtcblxuICAgIC8vIEdlbnRsZSBjYW1lcmEgc2hha2VcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyNjAsIDAuMDA2KTtcblxuICAgIC8vIFNwYXduIGNydW1ibGluZyBjaGFsay9ibHVlcHJpbnQgZHVzdCBvbiB3ZWFrIHRyaXZpYSBwaWxsYXJzIVxuICAgIGZvciAoY29uc3QgaXNzdWUgb2YgZGV0YWlsLnBpbGxhcklzc3Vlcykge1xuICAgICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdExheW91dHNbaXNzdWUuc2xvdEluZGV4XTtcbiAgICAgIGlmIChzbG90KSB7XG4gICAgICAgIHRoaXMuc3Bhd25EdXN0QnVyc3Qoc2xvdC54LCAoc2xvdC5iYXNlWSArIHNsb3QudG9wWSkgKiAwLjUsIDI4LCAweGZjYTVhNSwgMHhlMmYzZmYpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoZGV0YWlsLnJvb2ZJc3N1ZSkge1xuICAgICAgdGhpcy5zcGF3bkR1c3RCdXJzdCh0aGlzLnJvb2ZCYXNlUG9zLngsIHRoaXMucm9vZkJhc2VQb3MueSAtIDI0LCAxOCwgMHhmODcxNzEsIDB4ZmVmMmYyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uVGVzdFBhc3NlZCgpOiB2b2lkIHtcbiAgICB0aGlzLnJvb2ZUaWx0VGFyZ2V0ID0gMDtcbiAgICB0aGlzLnJvb2ZTY2FsZVhUYXJnZXQgPSAxO1xuICAgIHRoaXMucm9vZkRyb3BPZmZzZXQgPSAwO1xuICAgIHRoaXMuZ29sZEZsYXNoQWxwaGEgPSAwLjU1O1xuXG4gICAgLy8gQW5pbWF0ZSBHb2xkIEFyY2hpdGVjdCdzIFNlYWwgc3RhbXBpbmcgb250byBibHVlcHJpbnRcbiAgICB0aGlzLnNlYWxTcHJpdGUuc2V0QWxwaGEoMSkuc2V0U2NhbGUoMS42NSkuc2V0QW5nbGUoLTE4KTtcbiAgICBjb25zdCBzZWFsVGFyZ2V0U2NhbGUgPSB0aGlzLnNjYWxlLndpZHRoIDw9IDkwMCA/IDAuMzQgOiAwLjQ0O1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnNlYWxTcHJpdGUsXG4gICAgICBzY2FsZTogc2VhbFRhcmdldFNjYWxlLFxuICAgICAgYW5nbGU6IC04LFxuICAgICAgZHVyYXRpb246IDQyMCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgLy8gR29sZGVuIGNlbGVicmF0b3J5IHNwYXJrcyBhY3Jvc3MgdGhlIHRlbXBsZVxuICAgIHRoaXMuc3Bhd25EdXN0QnVyc3QodGhpcy5yb29mQmFzZVBvcy54LCB0aGlzLnJvb2ZCYXNlUG9zLnkgLSA0NSwgMzYsIDB4ZmJiZjI0LCAweGZlZjNjNywgLTYwKTtcbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgdGhpcy5zbG90TGF5b3V0cykge1xuICAgICAgdGhpcy5zcGF3bkR1c3RCdXJzdChzbG90LngsIHNsb3QudG9wWSArIDEyLCAxMiwgMHhmZGU2OGEsIDB4NjdlOGY5LCAtNDApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25EdXN0QnVyc3QoXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIGNvdW50OiBudW1iZXIsXG4gICAgY29sb3JBOiBudW1iZXIsXG4gICAgY29sb3JCOiBudW1iZXIsXG4gICAgdXBCaWFzID0gMFxuICApOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BlZWQgPSAzNSArIE1hdGgucmFuZG9tKCkgKiAxNDA7XG4gICAgICBjb25zdCBtYXhMaWZlID0gMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjU1O1xuICAgICAgdGhpcy5kdXN0UGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQ4LFxuICAgICAgICB5OiBjeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDU2LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCArIHVwQmlhcyxcbiAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDQuNSxcbiAgICAgICAgYWxwaGE6IDEsXG4gICAgICAgIGxpZmU6IG1heExpZmUsXG4gICAgICAgIG1heExpZmUsXG4gICAgICAgIGNvbG9yOiBpICUgMiA9PT0gMCA/IGNvbG9yQSA6IGNvbG9yQixcbiAgICAgICAgZ3Jhdml0eTogdXBCaWFzIDwgMCA/IDExMCA6IDI4MCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmNvbnRyb2xsZXIuc3RlcChkdCk7XG4gICAgdGhpcy5hbmltVGltZSArPSBkdDtcblxuICAgIC8vIFNtb290aCByb29mIHRpbHQgJiBzY2FsZSBhbmltYXRpb25cbiAgICBjb25zdCBsZXJwID0gTWF0aC5taW4oMSwgZHQgKiA4LjUpO1xuICAgIHRoaXMucm9vZlRpbHRDdXJyZW50ID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMucm9vZlRpbHRDdXJyZW50LCB0aGlzLnJvb2ZUaWx0VGFyZ2V0LCBsZXJwKTtcbiAgICB0aGlzLnJvb2ZTY2FsZVhDdXJyZW50ID0gUGhhc2VyLk1hdGguTGluZWFyKFxuICAgICAgdGhpcy5yb29mU2NhbGVYQ3VycmVudCxcbiAgICAgIHRoaXMucm9vZlNjYWxlWFRhcmdldCxcbiAgICAgIGxlcnBcbiAgICApO1xuXG4gICAgY29uc3Qgc25hcCA9IHRoaXMuY29udHJvbGxlci5nZXRTbmFwc2hvdCgpO1xuICAgIGNvbnN0IHRlc3RpbmdKaXR0ZXIgPVxuICAgICAgc25hcC50ZXN0UGhhc2UgPT09ICd0ZXN0aW5nJyA/IE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA0OCkgKiAxLjggOiAwO1xuXG4gICAgdGhpcy5yb29mQ29udGFpbmVyLnNldFBvc2l0aW9uKFxuICAgICAgdGhpcy5yb29mQmFzZVBvcy54ICsgdGVzdGluZ0ppdHRlcixcbiAgICAgIHRoaXMucm9vZkJhc2VQb3MueSArIHRoaXMucm9vZkRyb3BPZmZzZXQgKiAoc25hcC50ZXN0UGhhc2UgPT09ICd0ZXN0aW5nJyA/IDAuNSA6IDEpXG4gICAgKTtcbiAgICB0aGlzLnJvb2ZDb250YWluZXIuc2V0Um90YXRpb24odGhpcy5yb29mVGlsdEN1cnJlbnQpO1xuICAgIHRoaXMucm9vZlNwcml0ZS5zZXRTY2FsZShcbiAgICAgICh0aGlzLnJvb2ZCYXNlUG9zLncgLyA1MDQpICogdGhpcy5yb29mU2NhbGVYQ3VycmVudCxcbiAgICAgIHRoaXMucm9vZkJhc2VQb3MudyAvIDUwNFxuICAgICk7XG5cbiAgICAvLyBHb2xkIGZsYXNoIGZhZGVcbiAgICBpZiAodGhpcy5nb2xkRmxhc2hBbHBoYSA+IDApIHtcbiAgICAgIHRoaXMuZ29sZEZsYXNoQWxwaGEgPSBNYXRoLm1heCgwLCB0aGlzLmdvbGRGbGFzaEFscGhhIC0gZHQgKiAwLjk1KTtcbiAgICAgIHRoaXMuZ29sZEZsYXNoUmVjdC5zZXRBbHBoYSh0aGlzLmdvbGRGbGFzaEFscGhhKTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdCbHVlcHJpbnRHdWlkZXMoc25hcCk7XG4gICAgdGhpcy5kcmF3U3RyZXNzTGluZXMoc25hcCk7XG4gICAgdGhpcy51cGRhdGVBbmREcmF3UGFydGljbGVzKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JsdWVwcmludEd1aWRlcyhzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5ibHVlcHJpbnRHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgeyB4LCB5LCB3LCBoIH0gPSB0aGlzLnN0YWdlUmVjdDtcblxuICAgIC8vIENyaXNwIGFyY2hpdGVjdHVyYWwgZHJhZnRpbmcgZnJhbWUgJiBjb3JuZXIgcmVnaXN0cmF0aW9uIG1hcmtzXG4gICAgZy5saW5lU3R5bGUoMSwgMHg3ZGQzZmMsIDAuMjQpO1xuICAgIGcuc3Ryb2tlUmVjdCh4ICsgNiwgeSArIDYsIHcgLSAxMiwgaCAtIDEyKTtcblxuICAgIC8vIERyYWZ0aW5nIHJ1bGVyIHRpY2sgbWFya3MgYWxvbmcgdG9wICYgYm90dG9tIGVkZ2VcbiAgICBnLmxpbmVTdHlsZSgxLCAweDdkZDNmYywgMC4zKTtcbiAgICBjb25zdCBzdGVwID0gMjg7XG4gICAgZm9yIChsZXQgdHggPSB4ICsgMjA7IHR4IDwgeCArIHcgLSAyMDsgdHggKz0gc3RlcCkge1xuICAgICAgY29uc3QgdGFsbCA9ICgodHggLSB4KSAlIChzdGVwICogNCkpIDwgc3RlcCA/IDggOiA0O1xuICAgICAgZy5saW5lQmV0d2Vlbih0eCwgeSArIDYsIHR4LCB5ICsgNiArIHRhbGwpO1xuICAgICAgZy5saW5lQmV0d2Vlbih0eCwgeSArIGggLSA2LCB0eCwgeSArIGggLSA2IC0gdGFsbCk7XG4gICAgfVxuXG4gICAgaWYgKHNuYXAuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIC8vIEVtcHR5IHJvb2YgYmx1ZXByaW50IHNsb3Qgb3V0bGluZSB3aGVuIG5vIHJvb2YgaXMgcGxhY2VkIChvciB3aGlsZSBkcmFnZ2luZyByb29mKVxuICAgIGNvbnN0IHJvb2ZIb3ZlciA9IHRoaXMuaG92ZXJEcmFnVHlwZSA9PT0gJ3Jvb2YnO1xuICAgIGlmICghc25hcC5zZWxlY3RlZFJvb2ZJZCB8fCByb29mSG92ZXIpIHtcbiAgICAgIGNvbnN0IHJ3ID0gdGhpcy5yb29mQmFzZVBvcy53ICogMC45NDtcbiAgICAgIGNvbnN0IHJoID0gdGhpcy5yb29mQmFzZVBvcy5oICogMC43MjtcbiAgICAgIGNvbnN0IHJ4ID0gdGhpcy5yb29mQmFzZVBvcy54O1xuICAgICAgY29uc3QgcnkgPSB0aGlzLnJvb2ZCYXNlUG9zLnk7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNTUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDQpO1xuICAgICAgZy5saW5lU3R5bGUocm9vZkhvdmVyID8gMyA6IDIsIHJvb2ZIb3ZlciA/IDB4NjdlOGY5IDogMHg3ZGQzZmMsIHJvb2ZIb3ZlciA/IDAuOTUgOiBwdWxzZSk7XG4gICAgICBnLmZpbGxTdHlsZSgweDBjMmQ1Miwgcm9vZkhvdmVyID8gMC40MiA6IDAuMjIpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHJ4IC0gcncgKiAwLjUsIHJ5KTtcbiAgICAgIGcubGluZVRvKHJ4LCByeSAtIHJoKTtcbiAgICAgIGcubGluZVRvKHJ4ICsgcncgKiAwLjUsIHJ5KTtcbiAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICBnLmZpbGxQYXRoKCk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBQaWxsYXIgZm91bmRhdGlvbiBzbG90IG91dGxpbmVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNsb3RMYXlvdXRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90TGF5b3V0c1tpXTtcbiAgICAgIGNvbnN0IG9jY3VwaWVkID0gc25hcC5wbGFjZWRQaWxsYXJJZHNbaV0gIT09IG51bGw7XG4gICAgICBjb25zdCBpc0hvdmVyZWQgPSB0aGlzLmhvdmVyRHJhZ1R5cGUgPT09ICdwaWxsYXInICYmIHRoaXMuaG92ZXJTbG90SW5kZXggPT09IGk7XG5cbiAgICAgIGlmICghb2NjdXBpZWQgfHwgaXNIb3ZlcmVkKSB7XG4gICAgICAgIGNvbnN0IHN3ID0gTWF0aC5taW4oc2xvdC53aWR0aCAqIDAuNTgsIDYyKTtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjQ1ICsgMC4zICogTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDMuNSArIGkpO1xuICAgICAgICBnLmxpbmVTdHlsZShpc0hvdmVyZWQgPyAzIDogMS44LCBpc0hvdmVyZWQgPyAweDVlZWFkNCA6IDB4N2RkM2ZjLCBpc0hvdmVyZWQgPyAwLjk1IDogcHVsc2UpO1xuICAgICAgICBnLmZpbGxTdHlsZSgweDBiMmE0ZCwgaXNIb3ZlcmVkID8gMC40NSA6IDAuMTgpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChzbG90LnggLSBzdyAqIDAuNSwgc2xvdC50b3BZICsgNCwgc3csIHNsb3QuaGVpZ2h0IC0gOCwgNSk7XG4gICAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3Qoc2xvdC54IC0gc3cgKiAwLjUsIHNsb3QudG9wWSArIDQsIHN3LCBzbG90LmhlaWdodCAtIDgsIDUpO1xuXG4gICAgICAgIC8vIENlbnRlciBheGlzIGNyb3NzaGFpciBsaW5lXG4gICAgICAgIGcubGluZVN0eWxlKDEsIDB4N2RkM2ZjLCAwLjMpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKHNsb3QueCwgc2xvdC50b3BZICsgMTIsIHNsb3QueCwgc2xvdC5iYXNlWSAtIDEyKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdHJlc3NMaW5lcyhzbmFwOiBHYW1lU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5zdHJlc3NHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgaXNTaG93Y2FzZSA9IHNuYXAuc2NyZWVuICE9PSAncGxheWluZyc7XG4gICAgY29uc3QgaGFzUm9vZiA9IGlzU2hvd2Nhc2UgfHwgc25hcC5zZWxlY3RlZFJvb2ZJZCAhPT0gbnVsbDtcbiAgICBpZiAoIWhhc1Jvb2YgJiYgc25hcC50ZXN0UGhhc2UgPT09ICdpZGxlJykgcmV0dXJuO1xuXG4gICAgY29uc3QgZmFpbHVyZSA9IHRoaXMuY29udHJvbGxlci5nZXRMYXN0RmFpbHVyZSgpO1xuICAgIGNvbnN0IGJhZFNsb3RzID0gbmV3IFNldDxudW1iZXI+KGZhaWx1cmU/LnBpbGxhcklzc3Vlcy5tYXAoKHApID0+IHAuc2xvdEluZGV4KSA/PyBbXSk7XG5cbiAgICAvLyBQaWNrIHN0cmVzcyBsaW5lIGNvbG9yIGJ5IHN0YXRlXG4gICAgbGV0IGxpbmVDb2xvciA9IDB4MzhiZGY4OyAvLyBCbHVlcHJpbnQgY3lhblxuICAgIGxldCBnbG93Q29sb3IgPSAweDY3ZThmOTtcbiAgICBsZXQgYmFzZUFscGhhID0gMC41NTtcbiAgICBsZXQgZmxvd1NwZWVkID0gMS40O1xuXG4gICAgaWYgKHNuYXAudGVzdFBoYXNlID09PSAndGVzdGluZycpIHtcbiAgICAgIGxpbmVDb2xvciA9IDB4MzhiZGY4O1xuICAgICAgZ2xvd0NvbG9yID0gMHhhNWYzZmM7XG4gICAgICBiYXNlQWxwaGEgPSAwLjkyO1xuICAgICAgZmxvd1NwZWVkID0gNC42O1xuICAgIH0gZWxzZSBpZiAoc25hcC50ZXN0UGhhc2UgPT09ICdmYWlsZWQnKSB7XG4gICAgICBsaW5lQ29sb3IgPSAweGVmNDQ0NDtcbiAgICAgIGdsb3dDb2xvciA9IDB4ZmNhNWE1O1xuICAgICAgYmFzZUFscGhhID0gMC45MjtcbiAgICAgIGZsb3dTcGVlZCA9IDMuMjtcbiAgICB9IGVsc2UgaWYgKHNuYXAudGVzdFBoYXNlID09PSAncGFzc2VkJykge1xuICAgICAgbGluZUNvbG9yID0gMHhmYmJmMjQ7XG4gICAgICBnbG93Q29sb3IgPSAweGZlZjA4YTtcbiAgICAgIGJhc2VBbHBoYSA9IDAuOTU7XG4gICAgICBmbG93U3BlZWQgPSAyLjg7XG4gICAgfSBlbHNlIGlmIChpc1Nob3djYXNlKSB7XG4gICAgICBsaW5lQ29sb3IgPSAweDM4YmRmODtcbiAgICAgIGdsb3dDb2xvciA9IDB4ZmRlNjhhO1xuICAgICAgYmFzZUFscGhhID0gMC41NTtcbiAgICAgIGZsb3dTcGVlZCA9IDEuNTtcbiAgICB9XG5cbiAgICBjb25zdCBhcGV4WCA9IHRoaXMucm9vZkJhc2VQb3MueDtcbiAgICBjb25zdCBhcGV4WSA9IHRoaXMucm9vZkJhc2VQb3MueSAtIHRoaXMucm9vZkJhc2VQb3MuaCAqIDAuNzI7XG4gICAgY29uc3QgYmVhbVkgPSB0aGlzLnJvb2ZCYXNlUG9zLnkgLSA2O1xuXG4gICAgLy8gRG93bndhcmQgbG9hZCBmb3JjZSBhcnJvd3MgYWJvdmUgcm9vZiBhcGV4IGR1cmluZyBsb2FkIHRlc3RcbiAgICBpZiAoc25hcC50ZXN0UGhhc2UgPT09ICd0ZXN0aW5nJyB8fCBzbmFwLnRlc3RQaGFzZSA9PT0gJ2ZhaWxlZCcpIHtcbiAgICAgIGNvbnN0IGFycm93WSA9IGFwZXhZIC0gMjggKyBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMTApICogNDtcbiAgICAgIGZvciAoY29uc3Qgb2Zmc2V0WCBvZiBbLTU2LCAwLCA1Nl0pIHtcbiAgICAgICAgY29uc3QgYXggPSBhcGV4WCArIG9mZnNldFg7XG4gICAgICAgIGcubGluZVN0eWxlKDMsIGdsb3dDb2xvciwgMC45KTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihheCwgYXJyb3dZIC0gMTgsIGF4LCBhcnJvd1kgKyA0KTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihheCAtIDcsIGFycm93WSAtIDQsIGF4LCBhcnJvd1kgKyA1KTtcbiAgICAgICAgZy5saW5lQmV0d2VlbihheCArIDcsIGFycm93WSAtIDQsIGF4LCBhcnJvd1kgKyA1KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUcnVzcyBsb2FkLWRpc3RyaWJ1dGlvbiBsaW5lcyBmcm9tIHJvb2YgYXBleCBkb3duIHRvIGVhY2ggcGlsbGFyIGNhcGl0YWwgJiB0aHJvdWdoIGNvbHVtbiBzaGFmdHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc2xvdExheW91dHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RMYXlvdXRzW2ldO1xuICAgICAgY29uc3Qgb2NjdXBpZWQgPSBpc1Nob3djYXNlIHx8IHNuYXAucGxhY2VkUGlsbGFySWRzW2ldICE9PSBudWxsO1xuICAgICAgY29uc3QgaXNCYWQgPSBzbmFwLnRlc3RQaGFzZSA9PT0gJ2ZhaWxlZCcgJiYgKCFvY2N1cGllZCB8fCBiYWRTbG90cy5oYXMoaSkpO1xuICAgICAgY29uc3QgY01haW4gPSBpc0JhZCA/IDB4ZWY0NDQ0IDogbGluZUNvbG9yO1xuICAgICAgY29uc3QgY0dsb3cgPSBpc0JhZCA/IDB4ZmNhNWE1IDogZ2xvd0NvbG9yO1xuXG4gICAgICAvLyBPdXRlciBnbG93ICsgaW5uZXIgY3Jpc3AgbGluZSBhbG9uZyByb29mIHRydXNzXG4gICAgICBnLmxpbmVTdHlsZSg1LCBjR2xvdywgYmFzZUFscGhhICogMC4yOCk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGFwZXhYLCBhcGV4WSwgc2xvdC54LCBiZWFtWSk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCBjTWFpbiwgYmFzZUFscGhhKTtcbiAgICAgIGcubGluZUJldHdlZW4oYXBleFgsIGFwZXhZLCBzbG90LngsIGJlYW1ZKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgZW5lcmd5IHB1bHNlIHRyYXZlbGluZyBkb3duIHJvb2YgdHJ1c3NcbiAgICAgIGNvbnN0IHQxID0gKHRoaXMuYW5pbVRpbWUgKiBmbG93U3BlZWQgKyBpICogMC4yMSkgJSAxO1xuICAgICAgY29uc3QgcHgxID0gUGhhc2VyLk1hdGguTGluZWFyKGFwZXhYLCBzbG90LngsIHQxKTtcbiAgICAgIGNvbnN0IHB5MSA9IFBoYXNlci5NYXRoLkxpbmVhcihhcGV4WSwgYmVhbVksIHQxKTtcbiAgICAgIGcuZmlsbFN0eWxlKGNHbG93LCAwLjk1KTtcbiAgICAgIGcuZmlsbENpcmNsZShweDEsIHB5MSwgc25hcC50ZXN0UGhhc2UgPT09ICd0ZXN0aW5nJyA/IDQuNSA6IDMuMik7XG5cbiAgICAgIC8vIFZlcnRpY2FsIGxvYWQgcGF0aCB0aHJvdWdoIG9jY3VwaWVkIHBpbGxhciBkb3duIHRvIGZvdW5kYXRpb25cbiAgICAgIGlmIChvY2N1cGllZCkge1xuICAgICAgICBpZiAoaXNCYWQpIHtcbiAgICAgICAgICAvLyBKYWdnZWQgY3JpbXNvbiBmcmFjdHVyZSBsaW5lIG9uIGNydW1ibGluZyB3ZWFrIHRyaXZpYSBwaWxsYXJcbiAgICAgICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZWY0NDQ0LCAwLjk1KTtcbiAgICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGcubW92ZVRvKHNsb3QueCwgc2xvdC50b3BZKTtcbiAgICAgICAgICBjb25zdCBzdGVwcyA9IDY7XG4gICAgICAgICAgZm9yIChsZXQgcyA9IDE7IHMgPD0gc3RlcHM7IHMrKykge1xuICAgICAgICAgICAgY29uc3QgZnJhYyA9IHMgLyBzdGVwcztcbiAgICAgICAgICAgIGNvbnN0IGphZyA9IHMgPT09IHN0ZXBzID8gMCA6IChzICUgMiA9PT0gMCA/IC05IDogOSk7XG4gICAgICAgICAgICBnLmxpbmVUbyhzbG90LnggKyBqYWcsIFBoYXNlci5NYXRoLkxpbmVhcihzbG90LnRvcFksIHNsb3QuYmFzZVksIGZyYWMpKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgZy5saW5lU3R5bGUoNSwgY0dsb3csIGJhc2VBbHBoYSAqIDAuMjUpO1xuICAgICAgICAgIGcubGluZUJldHdlZW4oc2xvdC54LCBzbG90LnRvcFkgKyA0LCBzbG90LngsIHNsb3QuYmFzZVkpO1xuICAgICAgICAgIGcubGluZVN0eWxlKDIsIGNNYWluLCBiYXNlQWxwaGEpO1xuICAgICAgICAgIGcubGluZUJldHdlZW4oc2xvdC54LCBzbG90LnRvcFkgKyA0LCBzbG90LngsIHNsb3QuYmFzZVkpO1xuXG4gICAgICAgICAgY29uc3QgdDIgPSAodGhpcy5hbmltVGltZSAqIGZsb3dTcGVlZCArIGkgKiAwLjIxICsgMC41KSAlIDE7XG4gICAgICAgICAgY29uc3QgcHkyID0gUGhhc2VyLk1hdGguTGluZWFyKHNsb3QudG9wWSArIDYsIHNsb3QuYmFzZVksIHQyKTtcbiAgICAgICAgICBnLmZpbGxTdHlsZShjR2xvdywgMC45NSk7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKHNsb3QueCwgcHkyLCBzbmFwLnRlc3RQaGFzZSA9PT0gJ3Rlc3RpbmcnID8gNC41IDogMy4yKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEhvcml6b250YWwgZW50YWJsYXR1cmUgZGlzdHJpYnV0aW9uIGJlYW0gbGluZVxuICAgIGlmICh0aGlzLnNsb3RMYXlvdXRzLmxlbmd0aCA+PSAyKSB7XG4gICAgICBjb25zdCBsZWZ0WCA9IHRoaXMuc2xvdExheW91dHNbMF0ueDtcbiAgICAgIGNvbnN0IHJpZ2h0WCA9IHRoaXMuc2xvdExheW91dHNbdGhpcy5zbG90TGF5b3V0cy5sZW5ndGggLSAxXS54O1xuICAgICAgZy5saW5lU3R5bGUoNCwgZ2xvd0NvbG9yLCBiYXNlQWxwaGEgKiAwLjI2KTtcbiAgICAgIGcubGluZUJldHdlZW4obGVmdFgsIGJlYW1ZLCByaWdodFgsIGJlYW1ZKTtcbiAgICAgIGcubGluZVN0eWxlKDEuOCwgbGluZUNvbG9yLCBiYXNlQWxwaGEpO1xuICAgICAgZy5saW5lQmV0d2VlbihsZWZ0WCwgYmVhbVksIHJpZ2h0WCwgYmVhbVkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQW5kRHJhd1BhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucGFydGljbGVHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZHVzdFBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuZHVzdFBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLmR1c3RQYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAudnkgKz0gcC5ncmF2aXR5ICogZHQ7XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAuYWxwaGEgPSBNYXRoLm1heCgwLCBwLmxpZmUgLyBwLm1heExpZmUpO1xuXG4gICAgICBnLmZpbGxTdHlsZShwLmNvbG9yLCBwLmFscGhhKTtcbiAgICAgIGcuZmlsbFJlY3QocC54IC0gcC5zaXplICogMC41LCBwLnkgLSBwLnNpemUgKiAwLjUsIHAuc2l6ZSwgcC5zaXplKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBCTFVFUFJJTlRfTEVWRUxTIH0gZnJvbSAnLi4vZGF0YS9sZXZlbHMnO1xuaW1wb3J0IHR5cGUgeyBHYW1lQ29udHJvbGxlciB9IGZyb20gJy4uL2dhbWUvR2FtZUNvbnRyb2xsZXInO1xuaW1wb3J0IHR5cGUgeyBUZW1wbGVTY2VuZSB9IGZyb20gJy4uL2dhbWUvVGVtcGxlU2NlbmUnO1xuaW1wb3J0IHR5cGUgeyBGYWlsdXJlRGV0YWlsLCBHYW1lU25hcHNob3QgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBCbHVlcHJpbnRVSSB7XG4gIHByaXZhdGUgcmVhZG9ubHkgaHVkQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iYXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSB3b3Jrc3BhY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd29ya3NwYWNlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgdGl0bGVTY3JlZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NyZWVuJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgdmljdG9yeVNjcmVlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXNjcmVlbicpIGFzIEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgYnBDb2RlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJwLWNvZGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBicFRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJwLXRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgbGV2ZWxEb3RzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxldmVsLWRvdHMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBzY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bkhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhpbnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgbXV0ZUljb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1pY29uJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgbXV0ZUxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211dGUtbGFiZWwnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWRvbmx5IHBhc3NhZ2VHcmFkZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Bhc3NhZ2UtZ3JhZGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBwYXNzYWdlVGV4dEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Bhc3NhZ2UtdGV4dCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHJvb2ZMaXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncm9vZi1saXN0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgcGlsbGFyTGlzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BpbGxhci1saXN0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgcGlsbGFyQ291bnRlckVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BpbGxhci1jb3VudGVyJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBoaW50QmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hpbnQtYmFubmVyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgaGludFRleHRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaW50LXRleHQnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5DbG9zZUhpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLWhpbnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWRvbmx5IGZlZWRiYWNrQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLWJhbm5lcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGZlZWRiYWNrVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLXRhZycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGZlZWRiYWNrVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay10ZXh0JykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBidG5DbGVhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xlYXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBidG5Mb2FkVGVzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbG9hZC10ZXN0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuTmV4dExldmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWxldmVsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuUGxheUFnYWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBkb3NzaWVyUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9zc2llci1wYW5lbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHZpY3RvcnlTY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSB2aWN0b3J5Q291bnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LWNvdW50JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgZHJhZ0dob3N0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyYWctZ2hvc3QnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGRyYWdTdGF0ZToge1xuICAgIGFjdGl2ZTogYm9vbGVhbjtcbiAgICBtb3ZlZDogYm9vbGVhbjtcbiAgICB0eXBlOiAncm9vZicgfCAncGlsbGFyJztcbiAgICBpZDogc3RyaW5nO1xuICAgIGxhYmVsOiBzdHJpbmc7XG4gICAgc3RhcnRYOiBudW1iZXI7XG4gICAgc3RhcnRZOiBudW1iZXI7XG4gIH0gfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihcbiAgICBwcml2YXRlIHJlYWRvbmx5IGNvbnRyb2xsZXI6IEdhbWVDb250cm9sbGVyLFxuICAgIHByaXZhdGUgcmVhZG9ubHkgZ2V0U2NlbmU6ICgpID0+IFRlbXBsZVNjZW5lIHwgbnVsbFxuICApIHtcbiAgICB0aGlzLmJpbmRTdGF0aWNFdmVudHMoKTtcbiAgICB0aGlzLmJpbmRDb250cm9sbGVyRXZlbnRzKCk7XG4gICAgdGhpcy5yZW5kZXJMZXZlbERvdHModGhpcy5jb250cm9sbGVyLmdldFNuYXBzaG90KCkpO1xuICAgIHRoaXMucmVuZGVyQ3VycmVudExldmVsKCk7XG4gICAgdGhpcy5yZW5kZXJTdGF0ZSh0aGlzLmNvbnRyb2xsZXIuZ2V0U25hcHNob3QoKSk7XG4gIH1cblxuICBwdWJsaWMgZW5hYmxlU3RhcnRCdXR0b24oKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRNb2JpbGVUYWIodGFiOiAncGFzc2FnZScgfCAncm9vZicgfCAncGlsbGFycycpOiB2b2lkIHtcbiAgICB0aGlzLmRvc3NpZXJQYW5lbC5kYXRhc2V0Lm1vYmlsZVRhYiA9IHRhYjtcbiAgICB0aGlzLmRvc3NpZXJQYW5lbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtdGFiLWJ0bl0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGNvbnN0IGlzQWN0aXZlID0gYnRuLmRhdGFzZXQudGFiQnRuID09PSB0YWI7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgaXNBY3RpdmUpO1xuICAgICAgYnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1zZWxlY3RlZCcsIFN0cmluZyhpc0FjdGl2ZSkpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kU3RhdGljRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuZG9zc2llclBhbmVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdbZGF0YS10YWItYnRuXScpLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBjb25zdCB0YWIgPSBidG4uZGF0YXNldC50YWJCdG4gYXMgJ3Bhc3NhZ2UnIHwgJ3Jvb2YnIHwgJ3BpbGxhcnMnO1xuICAgICAgICBpZiAodGFiKSB0aGlzLnNldE1vYmlsZVRhYih0YWIpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb250cm9sbGVyLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QbGF5QWdhaW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNvbnRyb2xsZXIucmVzdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2xlYXIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVGZWVkYmFjaygpO1xuICAgICAgdGhpcy5jb250cm9sbGVyLmNsZWFyVGVtcGxlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkxvYWRUZXN0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb250cm9sbGVyLnJ1bkxvYWRUZXN0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk5leHRMZXZlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGlkZUZlZWRiYWNrKCk7XG4gICAgICB0aGlzLmhpbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmNvbnRyb2xsZXIubmV4dExldmVsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkhpbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNvbnRyb2xsZXIucmVxdWVzdEhpbnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2xvc2VIaW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5oaW50QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb250cm9sbGVyLnRvZ2dsZU11dGUoKTtcbiAgICB9KTtcblxuICAgIC8vIEdsb2JhbCBwb2ludGVyIG1vdmUvdXAgZm9yIHNtb290aCBjbGljay1PUi1kcmFnIGNhcmQgcGxhY2VtZW50XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHRoaXMuaGFuZGxlUG9pbnRlck1vdmUoZSkpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCAoZSkgPT4gdGhpcy5oYW5kbGVQb2ludGVyVXAoZSkpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgKCkgPT4gdGhpcy5jYW5jZWxEcmFnKCkpO1xuXG4gICAgLy8gS2V5Ym9hcmQgYWNjZXNzaWJpbGl0eSAoRW50ZXIvU3BhY2Ugb24gdGl0bGUsIEVudGVyIHRvIHJ1biBsb2FkIHRlc3QpXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgY29uc3Qgc25hcCA9IHRoaXMuY29udHJvbGxlci5nZXRTbmFwc2hvdCgpO1xuICAgICAgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnICYmICF0aGlzLmJ0blN0YXJ0LmRpc2FibGVkICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuY29udHJvbGxlci5zdGFydEdhbWUoKTtcbiAgICAgIH0gZWxzZSBpZiAoc25hcC5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgICBpZiAoc25hcC50ZXN0UGhhc2UgPT09ICdwYXNzZWQnKSB7XG4gICAgICAgICAgdGhpcy5jb250cm9sbGVyLm5leHRMZXZlbCgpO1xuICAgICAgICB9IGVsc2UgaWYgKHNuYXAudGVzdFBoYXNlID09PSAnaWRsZScgfHwgc25hcC50ZXN0UGhhc2UgPT09ICdmYWlsZWQnKSB7XG4gICAgICAgICAgdGhpcy5jb250cm9sbGVyLnJ1bkxvYWRUZXN0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZENvbnRyb2xsZXJFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5jb250cm9sbGVyLm9uKCdsZXZlbExvYWRlZCcsICgpID0+IHtcbiAgICAgIHRoaXMuaGlkZUZlZWRiYWNrKCk7XG4gICAgICB0aGlzLmhpbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNldE1vYmlsZVRhYigncGFzc2FnZScpO1xuICAgICAgdGhpcy5yZW5kZXJDdXJyZW50TGV2ZWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY29udHJvbGxlci5vbignc3RhdGVDaGFuZ2VkJywgKHNuYXApID0+IHtcbiAgICAgIHRoaXMucmVuZGVyU3RhdGUoc25hcCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvbnRyb2xsZXIub24oJ3Rlc3RTdGFydGVkJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2soJ2luZm8nLCAnU1RSVUNUVVJBTCBMT0FEIFRFU1QnLCAnQXBwbHlpbmcgd2VpZ2h0IGFjcm9zcyByb29mIHRydXNzIGFuZCBzdXBwb3J0aW5nIGNvbHVtbnNcdTIwMjYnKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY29udHJvbGxlci5vbigndGVzdEZhaWxlZCcsIChkZXRhaWw6IEZhaWx1cmVEZXRhaWwpID0+IHtcbiAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdlcnJvcicsICdTVFJVQ1RVUkUgVU5TVEFCTEUhJywgZGV0YWlsLnN1bW1hcnkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jb250cm9sbGVyLm9uKCd0ZXN0UGFzc2VkJywgKGxldmVsLCBib251c1Njb3JlKSA9PiB7XG4gICAgICB0aGlzLmhpbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNob3dGZWVkYmFjayhcbiAgICAgICAgJ3N1Y2Nlc3MnLFxuICAgICAgICAnQkxVRVBSSU5UIEFQUFJPVkVEIScsXG4gICAgICAgIGBTb2xpZCBlbmdpbmVlcmluZyBvbiBcIiR7bGV2ZWwudGl0bGV9XCIhIE1haW4gSWRlYSByb29mIGFuZCBhbGwgJHtsZXZlbC5yZXF1aXJlZFBpbGxhcnN9IHN1cHBvcnRpbmcgZGV0YWlsIHBpbGxhcnMgaGVsZCBmaXJtICgrJHtib251c1Njb3JlfSBwdHMpLmBcbiAgICAgICk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvbnRyb2xsZXIub24oJ2hpbnRSZXF1ZXN0ZWQnLCAoaGludFRleHQpID0+IHtcbiAgICAgIHRoaXMuaGludFRleHRFbC50ZXh0Q29udGVudCA9IGhpbnRUZXh0O1xuICAgICAgdGhpcy5oaW50QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJMZXZlbERvdHMoc25hcDogR2FtZVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbERvdHNFbC5pbm5lckhUTUwgPSAnJztcbiAgICBCTFVFUFJJTlRfTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2xldmVsLWRvdCc7XG4gICAgICBpZiAoaWR4ID09PSBzbmFwLmxldmVsSW5kZXgpIGJ0bi5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICAgIGlmIChzbmFwLmNvbXBsZXRlZExldmVscy5pbmNsdWRlcyhsdmwuaWQpKSBidG4uY2xhc3NMaXN0LmFkZCgnZG9uZScpO1xuICAgICAgYnRuLnRleHRDb250ZW50ID0gc25hcC5jb21wbGV0ZWRMZXZlbHMuaW5jbHVkZXMobHZsLmlkKSA/IGAke2lkeCArIDF9XHUyNzEzYCA6IGAke2lkeCArIDF9YDtcbiAgICAgIGJ0bi50aXRsZSA9IGAke2x2bC5jb2RlfTogJHtsdmwudGl0bGV9YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jb250cm9sbGVyLmdvVG9MZXZlbChpZHgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmxldmVsRG90c0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckN1cnJlbnRMZXZlbCgpOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuY29udHJvbGxlci5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICB0aGlzLmJwQ29kZUVsLnRleHRDb250ZW50ID0gbGV2ZWwuY29kZTtcbiAgICB0aGlzLmJwVGl0bGVFbC50ZXh0Q29udGVudCA9IGxldmVsLnRpdGxlO1xuICAgIHRoaXMucGFzc2FnZUdyYWRlRWwudGV4dENvbnRlbnQgPSBsZXZlbC5ncmFkZVRhZztcbiAgICB0aGlzLnBhc3NhZ2VUZXh0RWwudGV4dENvbnRlbnQgPSBsZXZlbC5wYXNzYWdlO1xuXG4gICAgLy8gUm9vZiBiZWFtIGNhcmRzXG4gICAgdGhpcy5yb29mTGlzdEVsLmlubmVySFRNTCA9ICcnO1xuICAgIGxldmVsLnJvb2ZzLmZvckVhY2goKHJvb2YpID0+IHtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNhcmQudHlwZSA9ICdidXR0b24nO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnY2hvaWNlLWNhcmQgcm9vZi1jYXJkJztcbiAgICAgIGNhcmQuZGF0YXNldC5yb29mSWQgPSByb29mLmlkO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC1nbHlwaFwiPlx1MjVCMjwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJjYXJkLXRleHRcIj48L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC1zdGF0dXNcIj5ST09GPC9zcGFuPlxuICAgICAgYDtcbiAgICAgIChjYXJkLnF1ZXJ5U2VsZWN0b3IoJy5jYXJkLXRleHQnKSBhcyBIVE1MRWxlbWVudCkudGV4dENvbnRlbnQgPSByb29mLnRleHQ7XG4gICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgICAgaWYgKGUuYnV0dG9uICE9PSAwICYmIGUucG9pbnRlclR5cGUgPT09ICdtb3VzZScpIHJldHVybjtcbiAgICAgICAgdGhpcy5zdGFydENhcmREcmFnKGUsICdyb29mJywgcm9vZi5pZCwgcm9vZi50ZXh0KTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5yb29mTGlzdEVsLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH0pO1xuXG4gICAgLy8gUGlsbGFyIGNhcmRzXG4gICAgdGhpcy5waWxsYXJMaXN0RWwuaW5uZXJIVE1MID0gJyc7XG4gICAgbGV2ZWwucGlsbGFycy5mb3JFYWNoKChwaWxsYXIpID0+IHtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNhcmQudHlwZSA9ICdidXR0b24nO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnY2hvaWNlLWNhcmQgcGlsbGFyLWNhcmQnO1xuICAgICAgY2FyZC5kYXRhc2V0LnBpbGxhcklkID0gcGlsbGFyLmlkO1xuICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC1nbHlwaFwiPlx1MjU1MTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJjYXJkLXRleHRcIj48L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2FyZC1zdGF0dXNcIj5QTEFDRUQ8L3NwYW4+XG4gICAgICBgO1xuICAgICAgKGNhcmQucXVlcnlTZWxlY3RvcignLmNhcmQtdGV4dCcpIGFzIEhUTUxFbGVtZW50KS50ZXh0Q29udGVudCA9IHBpbGxhci50ZXh0O1xuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICAgIGlmIChlLmJ1dHRvbiAhPT0gMCAmJiBlLnBvaW50ZXJUeXBlID09PSAnbW91c2UnKSByZXR1cm47XG4gICAgICAgIHRoaXMuc3RhcnRDYXJkRHJhZyhlLCAncGlsbGFyJywgcGlsbGFyLmlkLCBwaWxsYXIuc2hvcnRMYWJlbCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMucGlsbGFyTGlzdEVsLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydENhcmREcmFnKFxuICAgIGU6IFBvaW50ZXJFdmVudCxcbiAgICB0eXBlOiAncm9vZicgfCAncGlsbGFyJyxcbiAgICBpZDogc3RyaW5nLFxuICAgIGxhYmVsOiBzdHJpbmdcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuY29udHJvbGxlci5nZXRTbmFwc2hvdCgpO1xuICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHNuYXAudGVzdFBoYXNlID09PSAndGVzdGluZycgfHwgc25hcC50ZXN0UGhhc2UgPT09ICdwYXNzZWQnKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuY29udHJvbGxlci51bmxvY2tBbmRTdGFydEF1ZGlvKCk7XG4gICAgdGhpcy5kcmFnU3RhdGUgPSB7XG4gICAgICBhY3RpdmU6IHRydWUsXG4gICAgICBtb3ZlZDogZmFsc2UsXG4gICAgICB0eXBlLFxuICAgICAgaWQsXG4gICAgICBsYWJlbCxcbiAgICAgIHN0YXJ0WDogZS5jbGllbnRYLFxuICAgICAgc3RhcnRZOiBlLmNsaWVudFksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlck1vdmUoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdTdGF0ZSB8fCAhdGhpcy5kcmFnU3RhdGUuYWN0aXZlKSByZXR1cm47XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZS5jbGllbnRYIC0gdGhpcy5kcmFnU3RhdGUuc3RhcnRYLCBlLmNsaWVudFkgLSB0aGlzLmRyYWdTdGF0ZS5zdGFydFkpO1xuICAgIGlmICghdGhpcy5kcmFnU3RhdGUubW92ZWQgJiYgZGlzdCA+IDEwKSB7XG4gICAgICB0aGlzLmRyYWdTdGF0ZS5tb3ZlZCA9IHRydWU7XG4gICAgICB0aGlzLmRyYWdHaG9zdC50ZXh0Q29udGVudCA9IGAke3RoaXMuZHJhZ1N0YXRlLnR5cGUgPT09ICdyb29mJyA/ICdcdTI1QjInIDogJ1x1MjU1MSd9ICR7dGhpcy5kcmFnU3RhdGUubGFiZWx9YDtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH1cbiAgICBpZiAodGhpcy5kcmFnU3RhdGUubW92ZWQpIHtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LnN0eWxlLmxlZnQgPSBgJHtlLmNsaWVudFh9cHhgO1xuICAgICAgdGhpcy5kcmFnR2hvc3Quc3R5bGUudG9wID0gYCR7ZS5jbGllbnRZfXB4YDtcbiAgICAgIHRoaXMuZ2V0U2NlbmUoKT8uc2V0RHJhZ0hpZ2hsaWdodCh0aGlzLmRyYWdTdGF0ZS50eXBlLCBlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyVXAoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdTdGF0ZSB8fCAhdGhpcy5kcmFnU3RhdGUuYWN0aXZlKSByZXR1cm47XG4gICAgY29uc3Qgc3RhdGUgPSB0aGlzLmRyYWdTdGF0ZTtcbiAgICB0aGlzLmNhbmNlbERyYWcoKTtcblxuICAgIGlmICghc3RhdGUubW92ZWQpIHtcbiAgICAgIC8vIENsZWFuIHRhcC9jbGljayAtPiB0b2dnbGUgcGxhY2VtZW50IGRpcmVjdGx5XG4gICAgICBpZiAoc3RhdGUudHlwZSA9PT0gJ3Jvb2YnKSB7XG4gICAgICAgIHRoaXMuY29udHJvbGxlci5zZWxlY3RSb29mKHN0YXRlLmlkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY29udHJvbGxlci5wbGFjZVBpbGxhcihzdGF0ZS5pZCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRHJhZyBkcm9wIG9udG8gdGVtcGxlIGNhbnZhc1xuICAgIGNvbnN0IGhpdCA9IHRoaXMuZ2V0U2NlbmUoKT8uaGl0VGVzdERyb3Aoc3RhdGUudHlwZSwgZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIGlmIChoaXQ/LmhpdCkge1xuICAgICAgaWYgKHN0YXRlLnR5cGUgPT09ICdyb29mJykge1xuICAgICAgICB0aGlzLmNvbnRyb2xsZXIuc2VsZWN0Um9vZihzdGF0ZS5pZCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNvbnRyb2xsZXIucGxhY2VQaWxsYXIoc3RhdGUuaWQsIGhpdC5zbG90SW5kZXgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2FuY2VsRHJhZygpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWdTdGF0ZSA9IG51bGw7XG4gICAgdGhpcy5kcmFnR2hvc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5nZXRTY2VuZSgpPy5zZXREcmFnSGlnaGxpZ2h0KCdub25lJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN0YXRlKHNuYXA6IEdhbWVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGlzUGxheWluZyA9IHNuYXAuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgdGhpcy50aXRsZVNjcmVlbi5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwLnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy52aWN0b3J5U2NyZWVuLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAuc2NyZWVuICE9PSAndmljdG9yeScpO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuICAgIHRoaXMud29ya3NwYWNlLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BsYXlpbmcpO1xuXG4gICAgdGhpcy5zY29yZUVsLnRleHRDb250ZW50ID0gYFNjb3JlOiAke3NuYXAuc2NvcmV9YDtcbiAgICB0aGlzLnZpY3RvcnlTY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuc2NvcmUpO1xuICAgIHRoaXMudmljdG9yeUNvdW50RWwudGV4dENvbnRlbnQgPSBgJHtzbmFwLmNvbXBsZXRlZExldmVscy5sZW5ndGh9IC8gJHtzbmFwLnRvdGFsTGV2ZWxzfWA7XG5cbiAgICAvLyBBdWRpbyBtdXRlIFVJXG4gICAgdGhpcy5idG5NdXRlLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgU3RyaW5nKHNuYXAubXV0ZWQpKTtcbiAgICB0aGlzLm11dGVJY29uLnRleHRDb250ZW50ID0gc25hcC5tdXRlZCA/ICdcdTI3MTUnIDogJ1x1MjY2QSc7XG4gICAgdGhpcy5tdXRlTGFiZWwudGV4dENvbnRlbnQgPSBzbmFwLm11dGVkID8gJ011dGVkJyA6ICdTb3VuZCc7XG5cbiAgICAvLyBQdWxzZSBIaW50IGJ1dHRvbiBhZnRlciAyIGZhaWxlZCBhdHRlbXB0cyBvbiB0aGUgY3VycmVudCBibHVlcHJpbnRcbiAgICB0aGlzLmJ0bkhpbnQuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICdwdWxzZS1oaW50JyxcbiAgICAgIGlzUGxheWluZyAmJiBzbmFwLmZhaWxDb3VudE9uTGV2ZWwgPj0gMiAmJiBzbmFwLnRlc3RQaGFzZSAhPT0gJ3Bhc3NlZCdcbiAgICApO1xuXG4gICAgdGhpcy5yZW5kZXJMZXZlbERvdHMoc25hcCk7XG5cbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuY29udHJvbGxlci5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBjb25zdCBwbGFjZWRDb3VudCA9IHNuYXAucGxhY2VkUGlsbGFySWRzLmZpbHRlcihCb29sZWFuKS5sZW5ndGg7XG4gICAgdGhpcy5waWxsYXJDb3VudGVyRWwudGV4dENvbnRlbnQgPSBgJHtwbGFjZWRDb3VudH0gLyAke2xldmVsLnJlcXVpcmVkUGlsbGFyc31gO1xuXG4gICAgY29uc3QgZmFpbHVyZSA9IHRoaXMuY29udHJvbGxlci5nZXRMYXN0RmFpbHVyZSgpO1xuICAgIGNvbnN0IGJhZFBpbGxhcklkcyA9IG5ldyBTZXQoZmFpbHVyZT8ucGlsbGFySXNzdWVzLm1hcCgocCkgPT4gcC5waWxsYXJJZCkgPz8gW10pO1xuXG4gICAgLy8gVXBkYXRlIHJvb2YgY2FyZHNcbiAgICB0aGlzLnJvb2ZMaXN0RWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5yb29mLWNhcmQnKS5mb3JFYWNoKChjYXJkKSA9PiB7XG4gICAgICBjb25zdCBpZCA9IGNhcmQuZGF0YXNldC5yb29mSWQgPz8gJyc7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gc25hcC5zZWxlY3RlZFJvb2ZJZCA9PT0gaWQ7XG4gICAgICBjb25zdCBpc0JhZCA9IGlzU2VsZWN0ZWQgJiYgc25hcC50ZXN0UGhhc2UgPT09ICdmYWlsZWQnICYmIEJvb2xlYW4oZmFpbHVyZT8ucm9vZklzc3VlKTtcbiAgICAgIGNvbnN0IGlzR29sZCA9IGlzU2VsZWN0ZWQgJiYgc25hcC50ZXN0UGhhc2UgPT09ICdwYXNzZWQnO1xuICAgICAgY2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdwbGFjZWQnLCBpc1NlbGVjdGVkICYmICFpc0JhZCAmJiAhaXNHb2xkKTtcbiAgICAgIGNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnZXJyb3ItZmxhZycsIGlzQmFkKTtcbiAgICAgIGNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnZ29sZC1mbGFnJywgaXNHb2xkKTtcbiAgICAgIGNvbnN0IHN0YXR1cyA9IGNhcmQucXVlcnlTZWxlY3RvcignLmNhcmQtc3RhdHVzJykgYXMgSFRNTEVsZW1lbnQ7XG4gICAgICBzdGF0dXMudGV4dENvbnRlbnQgPSBpc0dvbGQgPyAnU09MSUQnIDogaXNCYWQgPyAnVU5TVEFCTEUnIDogJ1JPT0YnO1xuICAgIH0pO1xuXG4gICAgLy8gVXBkYXRlIHBpbGxhciBjYXJkc1xuICAgIHRoaXMucGlsbGFyTGlzdEVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcucGlsbGFyLWNhcmQnKS5mb3JFYWNoKChjYXJkKSA9PiB7XG4gICAgICBjb25zdCBpZCA9IGNhcmQuZGF0YXNldC5waWxsYXJJZCA/PyAnJztcbiAgICAgIGNvbnN0IHNsb3RJZHggPSBzbmFwLnBsYWNlZFBpbGxhcklkcy5pbmRleE9mKGlkKTtcbiAgICAgIGNvbnN0IGlzUGxhY2VkID0gc2xvdElkeCAhPT0gLTE7XG4gICAgICBjb25zdCBpc0JhZCA9IGlzUGxhY2VkICYmIHNuYXAudGVzdFBoYXNlID09PSAnZmFpbGVkJyAmJiBiYWRQaWxsYXJJZHMuaGFzKGlkKTtcbiAgICAgIGNvbnN0IGlzR29sZCA9IGlzUGxhY2VkICYmIHNuYXAudGVzdFBoYXNlID09PSAncGFzc2VkJztcbiAgICAgIGNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgncGxhY2VkJywgaXNQbGFjZWQgJiYgIWlzQmFkICYmICFpc0dvbGQpO1xuICAgICAgY2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdlcnJvci1mbGFnJywgaXNCYWQpO1xuICAgICAgY2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdnb2xkLWZsYWcnLCBpc0dvbGQpO1xuICAgICAgY29uc3Qgc3RhdHVzID0gY2FyZC5xdWVyeVNlbGVjdG9yKCcuY2FyZC1zdGF0dXMnKSBhcyBIVE1MRWxlbWVudDtcbiAgICAgIHN0YXR1cy50ZXh0Q29udGVudCA9IGlzR29sZFxuICAgICAgICA/ICdTT0xJRCdcbiAgICAgICAgOiBpc0JhZFxuICAgICAgICAgID8gJ0NSVU1CTEVEJ1xuICAgICAgICAgIDogYFNMT1QgJHtzbG90SWR4ICsgMX1gO1xuICAgIH0pO1xuXG4gICAgLy8gQWN0aW9uIGJhciBidXR0b25zXG4gICAgY29uc3QgdGVzdGluZyA9IHNuYXAudGVzdFBoYXNlID09PSAndGVzdGluZyc7XG4gICAgY29uc3QgcGFzc2VkID0gc25hcC50ZXN0UGhhc2UgPT09ICdwYXNzZWQnO1xuICAgIHRoaXMuYnRuQ2xlYXIuZGlzYWJsZWQgPSB0ZXN0aW5nIHx8IHBhc3NlZDtcbiAgICB0aGlzLmJ0bkxvYWRUZXN0LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBhc3NlZCk7XG4gICAgdGhpcy5idG5Mb2FkVGVzdC5kaXNhYmxlZCA9IHRlc3Rpbmc7XG4gICAgdGhpcy5idG5Mb2FkVGVzdC50ZXh0Q29udGVudCA9IHRlc3RpbmcgPyAnVGVzdGluZyBMb2FkXHUyMDI2JyA6ICdSdW4gTG9hZCBUZXN0JztcbiAgICB0aGlzLmJ0bk5leHRMZXZlbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhcGFzc2VkKTtcbiAgICB0aGlzLmJ0bk5leHRMZXZlbC50ZXh0Q29udGVudCA9XG4gICAgICBzbmFwLmxldmVsSW5kZXggKyAxIDwgc25hcC50b3RhbExldmVscyA/ICdOZXh0IEJsdWVwcmludCBcdTIxOTInIDogJ0ZpbmlzaCBFeGhpYml0aW9uIFx1MjE5Mic7XG4gIH1cblxuICBwcml2YXRlIHNob3dGZWVkYmFjayhraW5kOiAnaW5mbycgfCAnZXJyb3InIHwgJ3N1Y2Nlc3MnLCB0YWc6IHN0cmluZywgdGV4dDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nLCAnZXJyb3InLCAnc3VjY2VzcycpO1xuICAgIGlmIChraW5kID09PSAnZXJyb3InKSB0aGlzLmZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2Vycm9yJyk7XG4gICAgaWYgKGtpbmQgPT09ICdzdWNjZXNzJykgdGhpcy5mZWVkYmFja0Jhbm5lci5jbGFzc0xpc3QuYWRkKCdzdWNjZXNzJyk7XG4gICAgdGhpcy5mZWVkYmFja1RhZy50ZXh0Q29udGVudCA9IHRhZztcbiAgICB0aGlzLmZlZWRiYWNrVGV4dC50ZXh0Q29udGVudCA9IHRleHQ7XG4gIH1cblxuICBwcml2YXRlIGhpZGVGZWVkYmFjaygpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxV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O0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQ0U7QUFBQSxRQUNKO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFDRTtBQUFBLFFBQ0o7QUFBQSxNQUNGO0FBQUEsTUFDQSxTQUFTO0FBQUEsUUFDUDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sWUFBWTtBQUFBLFVBQ1osY0FBYztBQUFBLFVBQ2QsVUFDRTtBQUFBLFFBQ0o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsVUFDWixjQUFjO0FBQUEsVUFDZCxVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFlBQVk7QUFBQSxVQUNaLGNBQWM7QUFBQSxVQUNkLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sWUFBWTtBQUFBLFVBQ1osY0FBYztBQUFBLFVBQ2QsVUFDRTtBQUFBLFFBQ0o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsVUFDWixjQUFjO0FBQUEsVUFDZCxVQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLE1BQ1YsT0FBTztBQUFBLE1BQ1AsU0FDRTtBQUFBLE1BQ0YsaUJBQWlCO0FBQUEsTUFDakIsVUFDRTtBQUFBLE1BQ0YsYUFDRTtBQUFBLE1BQ0YsT0FBTztBQUFBLFFBQ0w7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQ0U7QUFBQSxRQUNKO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFDRTtBQUFBLFFBQ0o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFNBQVM7QUFBQSxRQUNQO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsVUFDWixjQUFjO0FBQUEsVUFDZCxVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFlBQVk7QUFBQSxVQUNaLGNBQWM7QUFBQSxVQUNkLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sWUFBWTtBQUFBLFVBQ1osY0FBYztBQUFBLFVBQ2QsVUFDRTtBQUFBLFFBQ0o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsVUFDWixjQUFjO0FBQUEsVUFDZCxVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFlBQVk7QUFBQSxVQUNaLGNBQWM7QUFBQSxVQUNkLFVBQ0U7QUFBQSxRQUNKO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sWUFBWTtBQUFBLFVBQ1osY0FBYztBQUFBLFVBQ2QsVUFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLE9BQU87QUFBQSxNQUNQLFNBQ0U7QUFBQSxNQUNGLGlCQUFpQjtBQUFBLE1BQ2pCLFVBQ0U7QUFBQSxNQUNGLGFBQ0U7QUFBQSxNQUNGLE9BQU87QUFBQSxRQUNMO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixVQUNFO0FBQUEsUUFDSjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sVUFDRTtBQUFBLFFBQ0o7QUFBQSxNQUNGO0FBQUEsTUFDQSxTQUFTO0FBQUEsUUFDUDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sWUFBWTtBQUFBLFVBQ1osY0FBYztBQUFBLFVBQ2QsVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsVUFDWixjQUFjO0FBQUEsVUFDZCxVQUNFO0FBQUEsUUFDSjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFlBQVk7QUFBQSxVQUNaLGNBQWM7QUFBQSxVQUNkLFVBQVU7QUFBQSxRQUNaO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sWUFBWTtBQUFBLFVBQ1osY0FBYztBQUFBLFVBQ2QsVUFBVTtBQUFBLFFBQ1o7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixZQUFZO0FBQUEsVUFDWixjQUFjO0FBQUEsVUFDZCxVQUFVO0FBQUEsUUFDWjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFlBQVk7QUFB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
