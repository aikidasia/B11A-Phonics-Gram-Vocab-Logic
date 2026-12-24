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

  // ../tmp/pf-build-phaser-shim-oy84O2/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-oy84O2/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/rounds.ts
  var ROUNDS = [
    {
      id: 1,
      title: "Names & Days",
      subtitle: "Crown names of people, pets, cities, and days of the week!",
      scrollSpeed: 108,
      spawnSpacing: 430,
      words: [
        {
          raw: "sarah",
          capitalized: "Sarah",
          shouldCapitalize: true,
          category: "Proper Noun",
          reason: "'Sarah' is a person's name, so it earns a capital letter!"
        },
        {
          raw: "my dog",
          capitalized: "my dog",
          shouldCapitalize: false,
          category: "Common Noun",
          reason: "'my dog' is a common noun, not a specific pet's name!"
        },
        {
          raw: "tuesday",
          capitalized: "Tuesday",
          shouldCapitalize: true,
          category: "Day / Month",
          reason: "Days of the week like 'Tuesday' always start with a capital!"
        },
        {
          raw: "a book",
          capitalized: "a book",
          shouldCapitalize: false,
          category: "Common Noun",
          reason: "'a book' is a general thing, not a specific book title!"
        },
        {
          raw: "max",
          capitalized: "Max",
          shouldCapitalize: true,
          category: "Proper Noun",
          reason: "'Max' is a specific name, so it needs a royal capital!"
        },
        {
          raw: "the city",
          capitalized: "the city",
          shouldCapitalize: false,
          category: "Common Noun",
          reason: "'the city' is a common noun, not a specific city's name!"
        },
        {
          raw: "friday",
          capitalized: "Friday",
          shouldCapitalize: true,
          category: "Day / Month",
          reason: "Days of the week like 'Friday' are always capitalized!"
        },
        {
          raw: "mr. oak",
          capitalized: "Mr. Oak",
          shouldCapitalize: true,
          category: "Proper Noun",
          reason: "Titles like 'Mr.' and names like 'Oak' both get capitals!"
        },
        {
          raw: "apples",
          capitalized: "apples",
          shouldCapitalize: false,
          category: "Common Noun",
          reason: "'apples' is a common noun for a fruit, so it stays lowercase!"
        },
        {
          raw: "london",
          capitalized: "London",
          shouldCapitalize: true,
          category: "Proper Noun",
          reason: "Specific city names like 'London' always get a capital letter!"
        }
      ]
    },
    {
      id: 2,
      title: "Holidays & Months",
      subtitle: "Stamp months, holidays, and places \u2014 let seasons & common nouns pass!",
      scrollSpeed: 122,
      spawnSpacing: 415,
      words: [
        {
          raw: "december",
          capitalized: "December",
          shouldCapitalize: true,
          category: "Day / Month",
          reason: "Months of the year like 'December' always get a capital!"
        },
        {
          raw: "winter",
          capitalized: "winter",
          shouldCapitalize: false,
          category: "Common Noun",
          reason: "Seasons like 'winter' stay lowercase, unlike months!"
        },
        {
          raw: "thanksgiving",
          capitalized: "Thanksgiving",
          shouldCapitalize: true,
          category: "Holiday",
          reason: "Holidays like 'Thanksgiving' always start with a capital!"
        },
        {
          raw: "birthday",
          capitalized: "birthday",
          shouldCapitalize: false,
          category: "Common Noun",
          reason: "'birthday' is an everyday event, not an official holiday!"
        },
        {
          raw: "paris",
          capitalized: "Paris",
          shouldCapitalize: true,
          category: "Proper Noun",
          reason: "'Paris' is the name of a specific city, so it gets a capital!"
        },
        {
          raw: "the library",
          capitalized: "the library",
          shouldCapitalize: false,
          category: "Common Noun",
          reason: "'the library' is a general place, not a specific named building!"
        },
        {
          raw: "new year's day",
          capitalized: "New Year's Day",
          shouldCapitalize: true,
          category: "Holiday",
          reason: "Holiday names like 'New Year's Day' earn capital letters!"
        },
        {
          raw: "april",
          capitalized: "April",
          shouldCapitalize: true,
          category: "Day / Month",
          reason: "Months like 'April' always begin with a capital letter!"
        },
        {
          raw: "happy",
          capitalized: "happy",
          shouldCapitalize: false,
          category: "Common Noun",
          reason: "'happy' is a describing word, so it stays lowercase!"
        },
        {
          raw: "halloween",
          capitalized: "Halloween",
          shouldCapitalize: true,
          category: "Holiday",
          reason: "Holidays like 'Halloween' are proper nouns and get capitals!"
        }
      ]
    },
    {
      id: 3,
      title: "Titles & Landmarks",
      subtitle: "Crown classic book titles and famous geographic landmarks!",
      scrollSpeed: 132,
      spawnSpacing: 430,
      words: [
        {
          raw: "grand canyon",
          capitalized: "Grand Canyon",
          shouldCapitalize: true,
          category: "Geographic Name",
          reason: "Specific landmarks like 'Grand Canyon' earn capital letters!"
        },
        {
          raw: "the mountain",
          capitalized: "the mountain",
          shouldCapitalize: false,
          category: "Common Noun",
          reason: "'the mountain' is a common noun, not a specific named peak!"
        },
        {
          raw: "treasure island",
          capitalized: "Treasure Island",
          shouldCapitalize: true,
          category: "Book Title",
          reason: "Book titles like 'Treasure Island' capitalize important words!"
        },
        {
          raw: "a river",
          capitalized: "a river",
          shouldCapitalize: false,
          category: "Common Noun",
          reason: "'a river' is a common noun, not a specific river's name!"
        },
        {
          raw: "mount everest",
          capitalized: "Mount Everest",
          shouldCapitalize: true,
          category: "Geographic Name",
          reason: "Named mountains like 'Mount Everest' always get capitals!"
        },
        {
          raw: "the velveteen rabbit",
          capitalized: "The Velveteen Rabbit",
          shouldCapitalize: true,
          category: "Book Title",
          reason: "Story titles like 'The Velveteen Rabbit' earn capital letters!"
        },
        {
          raw: "the ocean",
          capitalized: "the ocean",
          shouldCapitalize: false,
          category: "Common Noun",
          reason: "'the ocean' stays lowercase unless you name which ocean!"
        },
        {
          raw: "nile river",
          capitalized: "Nile River",
          shouldCapitalize: true,
          category: "Geographic Name",
          reason: "Named rivers like 'Nile River' are proper geographic names!"
        },
        {
          raw: "charlotte's web",
          capitalized: "Charlotte's Web",
          shouldCapitalize: true,
          category: "Book Title",
          reason: "Book titles like 'Charlotte's Web' always get capital letters!"
        },
        {
          raw: "pacific ocean",
          capitalized: "Pacific Ocean",
          shouldCapitalize: true,
          category: "Geographic Name",
          reason: "Specific oceans like 'Pacific Ocean' are capitalized!"
        }
      ]
    },
    {
      id: 4,
      title: "Grand Proclamation",
      subtitle: "Master all capitalization rules in the final royal decree!",
      scrollSpeed: 144,
      spawnSpacing: 420,
      words: [
        {
          raw: "dr. chen",
          capitalized: "Dr. Chen",
          shouldCapitalize: true,
          category: "Proper Noun",
          reason: "Titles like 'Dr.' and names like 'Chen' earn capital letters!"
        },
        {
          raw: "my teacher",
          capitalized: "my teacher",
          shouldCapitalize: false,
          category: "Common Noun",
          reason: "'my teacher' is a common noun, not a person's specific name!"
        },
        {
          raw: "valentine's day",
          capitalized: "Valentine's Day",
          shouldCapitalize: true,
          category: "Holiday",
          reason: "Holidays like 'Valentine's Day' always get capital letters!"
        },
        {
          raw: "the jungle book",
          capitalized: "The Jungle Book",
          shouldCapitalize: true,
          category: "Book Title",
          reason: "Book titles like 'The Jungle Book' capitalize main words!"
        },
        {
          raw: "summer",
          capitalized: "summer",
          shouldCapitalize: false,
          category: "Common Noun",
          reason: "Seasons like 'summer' stay lowercase!"
        },
        {
          raw: "amazon river",
          capitalized: "Amazon River",
          shouldCapitalize: true,
          category: "Geographic Name",
          reason: "'Amazon River' is a specific geographic name, so capitalize it!"
        },
        {
          raw: "wednesday",
          capitalized: "Wednesday",
          shouldCapitalize: true,
          category: "Day / Month",
          reason: "Days of the week like 'Wednesday' always start with a capital!"
        },
        {
          raw: "the castle",
          capitalized: "the castle",
          shouldCapitalize: false,
          category: "Common Noun",
          reason: "'the castle' is a common noun, not a specific named landmark!"
        },
        {
          raw: "statue of liberty",
          capitalized: "Statue of Liberty",
          shouldCapitalize: true,
          category: "Geographic Name",
          reason: "Famous landmarks like 'Statue of Liberty' get capital letters!"
        },
        {
          raw: "black beauty",
          capitalized: "Black Beauty",
          shouldCapitalize: true,
          category: "Book Title",
          reason: "Book titles like 'Black Beauty' always earn capital letters!"
        },
        {
          raw: "a puppy",
          capitalized: "a puppy",
          shouldCapitalize: false,
          category: "Common Noun",
          reason: "'a puppy' is a common noun, not a pet's specific name!"
        },
        {
          raw: "october",
          capitalized: "October",
          shouldCapitalize: true,
          category: "Day / Month",
          reason: "Months of the year like 'October' always start with a capital!"
        }
      ]
    }
  ];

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
    sfxVolume: 0.78,
    muteStorageKey: "royal_herald_stamp_muted",
    defaultSfxMinGapMs: 40
  });
  var loaded = false;
  var loadingPromise = null;
  var bgmStarted = false;
  var TRACKS = {
    bgm: "assets/audio/royal_scriptorium_bgm.mp3",
    stamp_correct: "assets/audio/stamp_correct.wav",
    jester_bell: "assets/audio/jester_bell.wav",
    missed_chime: "assets/audio/missed_chime.wav",
    streak_halo: "assets/audio/streak_halo.wav",
    round_fanfare: "assets/audio/round_fanfare.wav",
    page_click: "assets/audio/page_click.wav"
  };
  function unlockAndStartAudio() {
    audio.unlock();
    if (!loadingPromise) {
      loadingPromise = audio.load(TRACKS).then(() => {
        loaded = true;
        if (!bgmStarted) {
          bgmStarted = true;
          audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        }
      }).catch(() => {
      });
    } else if (loaded && !bgmStarted) {
      bgmStarted = true;
      audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
    }
  }
  function playSfx(key, opts) {
    if (!loaded) return;
    audio.playSfx(key, opts);
  }
  function toggleMute() {
    audio.toggleMute();
    return audio.isMuted();
  }
  function isMuted() {
    return audio.isMuted();
  }

  // src/scenes/GameScene.ts
  var STREAK_HALO_THRESHOLD = 3;
  var GameScene = class extends import_phaser.default.Scene {
    gameEvents = new eventemitter3_default();
    // Screen & run state
    screenMode = "title";
    score = 0;
    streak = 0;
    bestStreak = 0;
    roundIndex = 0;
    resolvedCount = 0;
    correctCount = 0;
    totalAttemptedInRun = 0;
    totalCorrectInRun = 0;
    paused = false;
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    scrollY = 374;
    scrollH = 300;
    gateX = 435;
    gateHalfW = 135;
    speedScale = 1;
    // Display objects
    deskBg;
    parchmentScroll;
    scrollShadowTop;
    gateGraphics;
    haloGraphics;
    goldenStamp;
    royalScribe;
    sparkleEmitter;
    // Word queue & active cards
    cards = [];
    nextCardId = 1;
    pendingPrompts = [];
    spawnTimerPx = 0;
    roundEndDelay = -1;
    // Visual timers
    elapsedTime = 0;
    stampBusy = false;
    stampRestX = 435;
    stampRestY = 250;
    haloPulse = 0;
    prevGamepadStamp = false;
    prevGamepadStart = false;
    constructor() {
      super("GameScene");
    }
    preload() {
      this.load.image("scriptorium_desk", "assets/backgrounds/scriptorium_desk.png");
      this.load.image("parchment_tile", "assets/backgrounds/parchment_tile.png");
      this.load.image("golden_stamp", "assets/sprites/golden_stamp.png");
      this.load.image("crown_seal", "assets/sprites/crown_seal.png");
      this.load.image("jester_bell", "assets/sprites/jester_bell.png");
      this.load.image("royal_scribe", "assets/sprites/royal_scribe.png");
    }
    create() {
      this.screenMode = "title";
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.roundIndex = 0;
      this.resolvedCount = 0;
      this.correctCount = 0;
      this.totalAttemptedInRun = 0;
      this.totalCorrectInRun = 0;
      this.paused = false;
      this.cards = [];
      this.pendingPrompts = [];
      this.roundEndDelay = -1;
      this.stampBusy = false;
      this.elapsedTime = 0;
      if (!this.textures.exists("gold_spark")) {
        const g = this.add.graphics();
        g.fillStyle(16770688, 1);
        g.fillCircle(8, 8, 6);
        g.fillStyle(16777215, 1);
        g.fillCircle(8, 8, 2.5);
        g.generateTexture("gold_spark", 16, 16);
        g.destroy();
      }
      this.deskBg = this.add.image(0, 0, "scriptorium_desk").setOrigin(0.5, 0.5).setDepth(0);
      this.scrollShadowTop = this.add.graphics().setDepth(1);
      this.parchmentScroll = this.add.tileSprite(0, 0, 1280, 300, "parchment_tile").setOrigin(0.5, 0.5).setDepth(2);
      this.haloGraphics = this.add.graphics().setDepth(3);
      this.gateGraphics = this.add.graphics().setDepth(4);
      this.royalScribe = this.add.image(0, 0, "royal_scribe").setOrigin(0.5, 1).setDepth(14);
      this.goldenStamp = this.add.image(0, 0, "golden_stamp").setOrigin(0.5, 0.85).setDepth(20);
      this.sparkleEmitter = this.add.particles(0, 0, "gold_spark", {
        lifespan: { min: 380, max: 760 },
        speed: { min: 70, max: 210 },
        scale: { start: 1, end: 0 },
        alpha: { start: 1, end: 0 },
        gravityY: 160,
        emitting: false
      });
      this.sparkleEmitter.setDepth(25);
      this.input.keyboard?.on("keydown-SPACE", this.onStampKey, this);
      this.input.keyboard?.on("keydown-ENTER", this.onStampKey, this);
      this.layoutScene(this.scale.width, this.scale.height);
      this.scale.on("resize", this.onResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.onResize, this);
        this.input.keyboard?.off("keydown-SPACE", this.onStampKey, this);
        this.input.keyboard?.off("keydown-ENTER", this.onStampKey, this);
      });
      this.gameEvents.emit("ready");
    }
    onResize(gameSize) {
      this.layoutScene(gameSize.width, gameSize.height);
    }
    layoutScene(width, height) {
      this.viewW = Math.max(320, width);
      this.viewH = Math.max(240, height);
      this.speedScale = import_phaser.default.Math.Clamp(this.viewW / 1280, 0.68, 1.15);
      const deskScale = Math.max(this.viewW / 2048, this.viewH / 1024);
      this.deskBg.setPosition(this.viewW * 0.5, this.viewH * 0.5).setScale(deskScale);
      const compact = this.viewH < 460;
      this.scrollY = compact ? this.viewH * 0.51 : this.viewH * 0.52;
      this.scrollH = import_phaser.default.Math.Clamp(
        this.viewH * (compact ? 0.48 : 0.44),
        152,
        320
      );
      const tileScale = this.scrollH / 1024;
      this.parchmentScroll.setPosition(this.viewW * 0.5, this.scrollY).setSize(this.viewW, this.scrollH).setTileScale(tileScale, tileScale);
      this.scrollShadowTop.clear();
      this.scrollShadowTop.fillStyle(722178, 0.42);
      this.scrollShadowTop.fillRect(0, this.scrollY - this.scrollH * 0.5 - 8, this.viewW, 12);
      this.scrollShadowTop.fillRect(0, this.scrollY + this.scrollH * 0.5 - 2, this.viewW, 14);
      this.gateX = this.viewW * 0.34;
      this.gateHalfW = import_phaser.default.Math.Clamp(this.viewW * 0.125, 86, 152);
      const stampScale = import_phaser.default.Math.Clamp(this.scrollH / 620, 0.24, 0.44);
      this.goldenStamp.setScale(stampScale);
      this.stampRestX = this.gateX;
      this.stampRestY = this.scrollY - this.scrollH * 0.36;
      if (!this.stampBusy) {
        this.goldenStamp.setPosition(this.stampRestX, this.stampRestY);
      }
      const scribeTargetH = compact ? Math.min(110, this.viewH * 0.28) : Math.min(176, this.viewH * 0.25);
      const scribeScale = scribeTargetH / 512;
      this.royalScribe.setScale(scribeScale).setPosition(Math.max(58, this.viewW * 0.085), this.viewH + 4).setVisible(this.viewW >= 540);
      for (const card of this.cards) {
        card.container.y = this.scrollY;
      }
      this.drawGateAndHalo();
    }
    drawGateAndHalo() {
      const g = this.gateGraphics;
      g.clear();
      const innerTop = this.scrollY - this.scrollH * 0.36;
      const innerH = this.scrollH * 0.72;
      const left = this.gateX - this.gateHalfW;
      const w = this.gateHalfW * 2;
      const wordInGate = this.getGateCandidateCard() !== null;
      const haloActive = this.streak >= STREAK_HALO_THRESHOLD;
      const fillAlpha = wordInGate ? 0.22 : 0.1;
      g.fillStyle(haloActive ? 16766287 : 14263611, fillAlpha);
      g.fillRoundedRect(left, innerTop, w, innerH, 14);
      g.lineStyle(wordInGate ? 4 : 3, haloActive ? 16770168 : 13210158, wordInGate ? 0.96 : 0.78);
      g.strokeRoundedRect(left, innerTop, w, innerH, 14);
      g.lineStyle(1.5, 7019556, 0.65);
      g.strokeRoundedRect(left + 5, innerTop + 5, w - 10, innerH - 10, 10);
      const corners = [
        [left, innerTop],
        [left + w, innerTop],
        [left, innerTop + innerH],
        [left + w, innerTop + innerH]
      ];
      g.fillStyle(16109419, 0.95);
      for (const [cx, cy] of corners) {
        g.fillCircle(cx, cy, 5);
      }
      const h = this.haloGraphics;
      h.clear();
      if (haloActive && this.screenMode === "playing") {
        const pulse = 0.5 + 0.5 * Math.sin(this.elapsedTime * 5.2);
        const radius = this.gateHalfW * (1.08 + pulse * 0.1 + this.haloPulse * 0.18);
        h.lineStyle(6, 16769126, 0.28 + pulse * 0.2);
        h.strokeCircle(this.gateX, this.scrollY, radius);
        h.lineStyle(2.5, 16774064, 0.55 + pulse * 0.25);
        h.strokeCircle(this.gateX, this.scrollY, radius * 0.88);
      }
    }
    onStampKey() {
      if (this.screenMode === "playing" && !this.paused) {
        this.stampGate();
      }
    }
    startNewGame() {
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.totalAttemptedInRun = 0;
      this.totalCorrectInRun = 0;
      this.startRound(0);
    }
    startNextRound() {
      const nextIdx = this.roundIndex + 1;
      if (nextIdx < ROUNDS.length) {
        this.startRound(nextIdx);
      } else {
        this.startNewGame();
      }
    }
    startRound(index) {
      this.clearCards();
      this.roundIndex = index;
      const cfg = ROUNDS[index];
      this.resolvedCount = 0;
      this.correctCount = 0;
      this.pendingPrompts = [...cfg.words];
      this.spawnTimerPx = 0;
      this.roundEndDelay = -1;
      this.screenMode = "playing";
      this.paused = false;
      if (this.pendingPrompts.length > 0) {
        const first = this.pendingPrompts.shift();
        this.spawnWordCard(first, Math.max(this.gateX + this.gateHalfW + 170, this.viewW * 0.78));
      }
      this.gameEvents.emit("screenChange", "playing");
      this.emitHud();
    }
    clearCards() {
      for (const card of this.cards) {
        card.container.destroy();
      }
      this.cards = [];
    }
    emitHud() {
      const cfg = ROUNDS[this.roundIndex] ?? ROUNDS[0];
      this.gameEvents.emit("hudUpdate", {
        roundIndex: this.roundIndex,
        totalRounds: ROUNDS.length,
        roundTitle: cfg.title,
        resolvedCount: this.resolvedCount,
        totalWords: cfg.words.length,
        score: this.score,
        streak: this.streak,
        haloActive: this.streak >= STREAK_HALO_THRESHOLD
      });
    }
    spawnWordCard(prompt, startX) {
      const compact = this.viewH < 460;
      const fontSize = compact ? 22 : 29;
      const container = this.add.container(startX ?? this.viewW + 130, this.scrollY).setDepth(8);
      const label = this.add.text(0, -2, prompt.raw, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: `${fontSize}px`,
        fontStyle: "bold",
        color: "#2b190d"
      }).setOrigin(0.5, 0.5);
      const tagText = this.add.text(0, compact ? 24 : 30, "", {
        fontFamily: "MedievalSharp, Georgia, serif",
        fontSize: compact ? "12px" : "14px",
        color: "#6b1a23"
      }).setOrigin(0.5, 0.5).setAlpha(0);
      const padX = compact ? 28 : 38;
      const cardW = Math.max(compact ? 148 : 185, Math.ceil(label.width + padX * 2));
      const cardH = compact ? 74 : 96;
      const plate = this.add.graphics();
      this.drawCardPlate(plate, cardW, cardH, "idle");
      container.add([plate, label, tagText]);
      container.setSize(cardW, cardH);
      container.setInteractive({ useHandCursor: true });
      const card = {
        id: this.nextCardId++,
        prompt,
        container,
        plate,
        label,
        tagText,
        width: cardW,
        height: cardH,
        resolved: false,
        stampedCorrectly: false
      };
      container.on("pointerdown", () => {
        if (this.screenMode === "playing" && !this.paused && !card.resolved) {
          this.stampCard(card);
        }
      });
      this.cards.push(card);
    }
    drawCardPlate(g, w, h, state) {
      g.clear();
      const x = -w / 2;
      const y = -h / 2;
      let fillColor = 16643554;
      let borderColor = 12093749;
      let borderWidth = 2.5;
      if (state === "crowned") {
        fillColor = 16775388;
        borderColor = 15119410;
        borderWidth = 3.5;
      } else if (state === "jester") {
        fillColor = 16574172;
        borderColor = 11019572;
        borderWidth = 3;
      } else if (state === "passed_ok") {
        fillColor = 15595244;
        borderColor = 2980429;
        borderWidth = 2.5;
      } else if (state === "missed") {
        fillColor = 15331063;
        borderColor = 3892116;
        borderWidth = 2.5;
      }
      g.fillStyle(2955787, 0.16);
      g.fillRoundedRect(x + 3, y + 4, w, h, 12);
      g.fillStyle(fillColor, 0.96);
      g.fillRoundedRect(x, y, w, h, 12);
      g.lineStyle(borderWidth, borderColor, 1);
      g.strokeRoundedRect(x, y, w, h, 12);
      g.lineStyle(1, borderColor, 0.35);
      g.strokeRoundedRect(x + 4, y + 4, w - 8, h - 8, 9);
    }
    getGateCandidateCard() {
      let best = null;
      let bestDist = Infinity;
      for (const card of this.cards) {
        if (card.resolved) continue;
        const dist = Math.abs(card.container.x - this.gateX);
        const maxReach = this.gateHalfW + card.width * 0.45;
        if (dist <= maxReach && dist < bestDist) {
          best = card;
          bestDist = dist;
        }
      }
      return best;
    }
    stampGate() {
      if (this.screenMode !== "playing" || this.paused) return false;
      let target = this.getGateCandidateCard();
      if (!target) {
        let bestDist = Infinity;
        for (const card of this.cards) {
          if (card.resolved) continue;
          if (card.container.x < 0 || card.container.x > this.viewW) continue;
          const dist = Math.abs(card.container.x - this.gateX);
          if (dist < bestDist) {
            bestDist = dist;
            target = card;
          }
        }
      }
      if (target) {
        this.stampCard(target);
        return true;
      }
      this.animateStampSlam(this.gateX, this.scrollY - 6);
      playSfx("page_click", { volume: 0.45 });
      return false;
    }
    animateStampSlam(targetX, targetY) {
      this.stampBusy = true;
      this.tweens.killTweensOf(this.goldenStamp);
      const baseScale = this.goldenStamp.scaleX;
      this.tweens.chain({
        targets: this.goldenStamp,
        tweens: [
          {
            x: targetX,
            y: targetY + 14,
            scaleX: baseScale * 1.12,
            scaleY: baseScale * 0.88,
            duration: 85,
            ease: "Cubic.easeIn"
          },
          {
            y: targetY - 12,
            scaleX: baseScale * 0.96,
            scaleY: baseScale * 1.05,
            duration: 95,
            ease: "Back.easeOut"
          },
          {
            x: this.stampRestX,
            y: this.stampRestY,
            scaleX: baseScale,
            scaleY: baseScale,
            duration: 180,
            ease: "Quad.easeOut",
            onComplete: () => {
              this.stampBusy = false;
            }
          }
        ]
      });
    }
    stampCard(card) {
      if (card.resolved) return;
      card.resolved = true;
      this.resolvedCount++;
      this.totalAttemptedInRun++;
      this.animateStampSlam(card.container.x, card.container.y);
      if (card.prompt.shouldCapitalize) {
        card.stampedCorrectly = true;
        this.correctCount++;
        this.totalCorrectInRun++;
        this.streak++;
        if (this.streak > this.bestStreak) {
          this.bestStreak = this.streak;
        }
        const streakBonus = Math.min(this.streak - 1, 5) * 25;
        const pts = 100 + streakBonus;
        this.score += pts;
        card.label.setText(card.prompt.capitalized);
        card.label.setColor("#6e1320");
        card.tagText.setText(card.prompt.category).setColor("#8c5d12").setAlpha(1);
        this.drawCardPlate(card.plate, card.width, card.height, "crowned");
        const crownScale = this.viewH < 460 ? 0.16 : 0.21;
        const crown = this.add.image(0, -card.height * 0.52, "crown_seal").setOrigin(0.5, 0.5).setScale(0.01);
        card.container.add(crown);
        card.badgeSprite = crown;
        this.tweens.add({
          targets: crown,
          scaleX: crownScale,
          scaleY: crownScale,
          duration: 240,
          ease: "Back.easeOut"
        });
        this.tweens.add({
          targets: card.container,
          scaleX: 1.07,
          scaleY: 1.07,
          duration: 110,
          yoyo: true,
          ease: "Quad.easeOut"
        });
        this.sparkleEmitter.explode(this.streak >= STREAK_HALO_THRESHOLD ? 20 : 12, card.container.x, card.container.y - 10);
        this.spawnFloatingText(
          card.container.x,
          card.container.y - card.height * 0.65,
          streakBonus > 0 ? `+${pts} Royal Streak!` : `+${pts}`,
          "#ffe47a"
        );
        playSfx("stamp_correct", { jitter: 0.04 });
        if (this.streak >= STREAK_HALO_THRESHOLD && this.streak % 3 === 0) {
          this.haloPulse = 1;
          playSfx("streak_halo", { volume: 0.72 });
          this.bounceScribe();
        }
        navigator.vibrate?.(15);
      } else {
        this.streak = 0;
        this.drawCardPlate(card.plate, card.width, card.height, "jester");
        card.label.setColor("#7d1d29");
        card.tagText.setText("Stays Lowercase").setColor("#8a202d").setAlpha(1);
        const bellScale = this.viewH < 460 ? 0.17 : 0.22;
        const bell = this.add.image(card.width * 0.42, -card.height * 0.44, "jester_bell").setOrigin(0.5, 0.5).setScale(bellScale);
        card.container.add(bell);
        card.badgeSprite = bell;
        this.tweens.add({
          targets: bell,
          angle: { from: -22, to: 22 },
          duration: 90,
          repeat: 4,
          yoyo: true,
          ease: "Sine.easeInOut",
          onComplete: () => bell.setAngle(0)
        });
        this.tweens.add({
          targets: card.container,
          angle: { from: -3, to: 3 },
          duration: 75,
          repeat: 3,
          yoyo: true,
          onComplete: () => card.container.setAngle(0)
        });
        playSfx("jester_bell", { volume: 0.85 });
        this.gameEvents.emit("tooltip", {
          kind: "jester",
          text: card.prompt.reason
        });
      }
      this.emitHud();
      this.checkRoundCompletion();
    }
    resolvePassedCard(card) {
      if (card.resolved) return;
      card.resolved = true;
      this.resolvedCount++;
      this.totalAttemptedInRun++;
      if (!card.prompt.shouldCapitalize) {
        this.correctCount++;
        this.totalCorrectInRun++;
        this.streak++;
        if (this.streak > this.bestStreak) {
          this.bestStreak = this.streak;
        }
        const pts = 50;
        this.score += pts;
        this.drawCardPlate(card.plate, card.width, card.height, "passed_ok");
        card.tagText.setText("Lowercase \u2713").setColor("#1e663d").setAlpha(1);
        this.spawnFloatingText(card.container.x, card.container.y - card.height * 0.55, `+${pts}`, "#a8f0c0");
        playSfx("page_click", { volume: 0.65, rate: 1.15 });
        if (this.streak >= STREAK_HALO_THRESHOLD && this.streak % 3 === 0) {
          this.haloPulse = 1;
          playSfx("streak_halo", { volume: 0.65 });
          this.bounceScribe();
        }
      } else {
        this.streak = 0;
        this.drawCardPlate(card.plate, card.width, card.height, "missed");
        card.label.setText(card.prompt.capitalized).setColor("#234775");
        card.tagText.setText("Needed Capital").setColor("#2c558a").setAlpha(1);
        playSfx("missed_chime", { volume: 0.72 });
        this.gameEvents.emit("tooltip", {
          kind: "missed",
          text: card.prompt.reason
        });
      }
      this.emitHud();
      this.checkRoundCompletion();
    }
    bounceScribe() {
      if (!this.royalScribe.visible) return;
      const baseY = this.viewH + 4;
      this.tweens.killTweensOf(this.royalScribe);
      this.royalScribe.y = baseY;
      this.tweens.add({
        targets: this.royalScribe,
        y: baseY - 14,
        duration: 140,
        yoyo: true,
        ease: "Quad.easeOut"
      });
    }
    spawnFloatingText(x, y, text, color) {
      const txt = this.add.text(x, y, text, {
        fontFamily: "MedievalSharp, Georgia, serif",
        fontSize: this.viewH < 460 ? "18px" : "22px",
        color,
        stroke: "#261208",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(24);
      this.tweens.add({
        targets: txt,
        y: y - 42,
        alpha: 0,
        duration: 820,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    checkRoundCompletion() {
      const cfg = ROUNDS[this.roundIndex];
      if (this.resolvedCount >= cfg.words.length && this.roundEndDelay < 0) {
        this.roundEndDelay = 1.1;
      }
    }
    finishRound() {
      const cfg = ROUNDS[this.roundIndex];
      const isFinal = this.roundIndex >= ROUNDS.length - 1;
      const accuracy = cfg.words.length > 0 ? Math.round(this.correctCount / cfg.words.length * 100) : 100;
      this.screenMode = isFinal ? "gameover" : "round_summary";
      playSfx("round_fanfare", { volume: 0.85 });
      this.gameEvents.emit("roundComplete", {
        roundIndex: this.roundIndex,
        totalRounds: ROUNDS.length,
        roundTitle: cfg.title,
        score: this.score,
        accuracy,
        bestStreak: this.bestStreak,
        correctCount: this.correctCount,
        totalCount: cfg.words.length,
        isFinal
      });
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      let stampPressed = false;
      let startPressed = false;
      for (const pad of pads) {
        if (!pad) continue;
        if (pad.buttons[0]?.pressed || pad.buttons[2]?.pressed) stampPressed = true;
        if (pad.buttons[9]?.pressed) startPressed = true;
      }
      if (stampPressed && !this.prevGamepadStamp) {
        if (this.screenMode === "playing" && !this.paused) {
          this.stampGate();
        }
      }
      if (startPressed && !this.prevGamepadStart) {
        if (this.screenMode === "title" || this.screenMode === "gameover") {
          this.startNewGame();
        } else if (this.screenMode === "round_summary") {
          this.startNextRound();
        }
      }
      this.prevGamepadStamp = stampPressed;
      this.prevGamepadStart = startPressed;
    }
    update(_time, delta) {
      this.pollGamepad();
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsedTime += dt;
      if (this.haloPulse > 0) {
        this.haloPulse = Math.max(0, this.haloPulse - dt * 1.8);
      }
      if (!this.stampBusy) {
        this.goldenStamp.x = this.stampRestX;
        this.goldenStamp.y = this.stampRestY + Math.sin(this.elapsedTime * 3.1) * 5;
      }
      if (this.screenMode !== "playing") {
        this.parchmentScroll.tilePositionX += 24 * dt;
        this.drawGateAndHalo();
        return;
      }
      const cfg = ROUNDS[this.roundIndex];
      const scrollPxPerSec = cfg.scrollSpeed * this.speedScale;
      const dx = scrollPxPerSec * dt;
      this.parchmentScroll.tilePositionX += dx / this.parchmentScroll.tileScaleX;
      if (this.pendingPrompts.length > 0) {
        this.spawnTimerPx += dx;
        const neededSpacing = cfg.spawnSpacing * this.speedScale;
        if (this.spawnTimerPx >= neededSpacing) {
          this.spawnTimerPx -= neededSpacing;
          const nextPrompt = this.pendingPrompts.shift();
          this.spawnWordCard(nextPrompt);
        }
      }
      const passThresholdX = this.gateX - this.gateHalfW - 18;
      for (let i = this.cards.length - 1; i >= 0; i--) {
        const card = this.cards[i];
        card.container.x -= dx;
        if (!card.resolved && card.container.x + card.width * 0.35 < passThresholdX) {
          this.resolvePassedCard(card);
        }
        if (card.container.x < -card.width - 80) {
          card.container.destroy();
          this.cards.splice(i, 1);
        }
      }
      this.drawGateAndHalo();
      if (this.roundEndDelay >= 0) {
        this.roundEndDelay -= dt;
        if (this.roundEndDelay <= 0) {
          this.roundEndDelay = -1;
          this.finishRound();
        }
      }
    }
    getActiveWordCount() {
      return this.cards.length;
    }
    getGatePosition() {
      return { x: this.gateX, y: this.scrollY };
    }
  };

  // src/ui.ts
  var GameUI = class {
    events = new eventemitter3_default();
    hudTop;
    hudBottom;
    titleOverlay;
    summaryOverlay;
    roundLabelEl;
    roundTitleEl;
    progressTextEl;
    progressFillEl;
    scoreEl;
    streakEl;
    streakPlateEl;
    muteBtn;
    muteIconEl;
    tooltipBanner;
    tooltipIcon;
    tooltipText;
    tooltipTimer = null;
    stampBtn;
    stampKeyHint;
    titleControlHint;
    titleBestScore;
    startBtn;
    summaryHeading;
    summarySubheading;
    statScore;
    statAccuracy;
    statStreak;
    summaryMessage;
    summaryActionBtn;
    currentSummaryIsFinal = false;
    constructor() {
      this.hudTop = document.getElementById("hud-top");
      this.hudBottom = document.getElementById("hud-bottom");
      this.titleOverlay = document.getElementById("title-overlay");
      this.summaryOverlay = document.getElementById("summary-overlay");
      this.roundLabelEl = document.getElementById("hud-round-label");
      this.roundTitleEl = document.getElementById("hud-round-title");
      this.progressTextEl = document.getElementById("hud-progress-text");
      this.progressFillEl = document.getElementById("hud-progress-fill");
      this.scoreEl = document.getElementById("hud-score");
      this.streakEl = document.getElementById("hud-streak");
      this.streakPlateEl = document.getElementById("streak-plate");
      this.muteBtn = document.getElementById("mute-btn");
      this.muteIconEl = document.getElementById("mute-icon");
      this.tooltipBanner = document.getElementById("tooltip-banner");
      this.tooltipIcon = document.getElementById("tooltip-icon");
      this.tooltipText = document.getElementById("tooltip-text");
      this.stampBtn = document.getElementById("stamp-cta-btn");
      this.stampKeyHint = document.getElementById("stamp-key-hint");
      this.titleControlHint = document.getElementById("title-control-hint");
      this.titleBestScore = document.getElementById("title-best-score");
      this.startBtn = document.getElementById("start-btn");
      this.summaryHeading = document.getElementById("summary-heading");
      this.summarySubheading = document.getElementById("summary-subheading");
      this.statScore = document.getElementById("stat-score");
      this.statAccuracy = document.getElementById("stat-accuracy");
      this.statStreak = document.getElementById("stat-streak");
      this.summaryMessage = document.getElementById("summary-message");
      this.summaryActionBtn = document.getElementById("summary-action-btn");
      this.applyDeviceCopy();
      this.bindEvents();
    }
    applyDeviceCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      if (isCoarse) {
        this.stampKeyHint.style.display = "none";
        this.titleControlHint.textContent = "Tap any word on the scroll \u2014 or tap Stamp Royal Seal at the golden gate!";
      } else {
        this.stampKeyHint.style.display = "inline-block";
        this.titleControlHint.textContent = "Click any word on the scroll \u2014 or press Space / Enter at the golden gate!";
      }
    }
    bindEvents() {
      this.startBtn.addEventListener("click", () => {
        this.events.emit("startGame");
      });
      this.summaryActionBtn.addEventListener("click", () => {
        if (this.currentSummaryIsFinal) {
          this.events.emit("playAgain");
        } else {
          this.events.emit("nextRound");
        }
      });
      this.stampBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        this.flashStampButton();
        this.events.emit("stampGate");
      });
      this.muteBtn.addEventListener("click", () => {
        this.events.emit("toggleMute");
      });
    }
    setReady(ready) {
      this.startBtn.disabled = !ready;
    }
    setBestScore(save) {
      if (save.bestScore > 0) {
        this.titleBestScore.textContent = `Royal Record: ${save.bestScore} pts  \u2022  Best Streak: ${save.bestStreak}`;
      } else {
        this.titleBestScore.textContent = "";
      }
    }
    setMuted(muted) {
      this.muteIconEl.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      this.muteBtn.setAttribute("aria-label", muted ? "Unmute Sound" : "Mute Sound");
    }
    setScreen(mode) {
      this.titleOverlay.classList.toggle("visible", mode === "title");
      this.summaryOverlay.classList.toggle(
        "visible",
        mode === "round_summary" || mode === "gameover"
      );
      const inGame = mode === "playing";
      this.hudTop.classList.toggle("visible", inGame);
      this.hudBottom.classList.toggle("visible", inGame);
      if (!inGame) {
        this.hideTooltip();
      }
    }
    updateHud(snapshot) {
      this.roundLabelEl.textContent = `Round ${snapshot.roundIndex + 1} of ${snapshot.totalRounds}`;
      this.roundTitleEl.textContent = snapshot.roundTitle;
      this.progressTextEl.textContent = `${snapshot.resolvedCount} / ${snapshot.totalWords}`;
      const pct = snapshot.totalWords > 0 ? Math.min(100, snapshot.resolvedCount / snapshot.totalWords * 100) : 0;
      this.progressFillEl.style.width = `${pct.toFixed(1)}%`;
      this.scoreEl.textContent = String(snapshot.score);
      this.streakEl.textContent = String(snapshot.streak);
      this.streakPlateEl.classList.toggle("halo-active", snapshot.haloActive);
    }
    showTooltip(ev) {
      if (this.tooltipTimer !== null) {
        window.clearTimeout(this.tooltipTimer);
        this.tooltipTimer = null;
      }
      this.tooltipBanner.classList.remove("kind-jester", "kind-missed");
      this.tooltipBanner.classList.add(ev.kind === "jester" ? "kind-jester" : "kind-missed");
      this.tooltipIcon.src = ev.kind === "jester" ? "assets/sprites/jester_bell.png" : "assets/sprites/crown_seal.png";
      this.tooltipText.textContent = ev.text;
      this.tooltipBanner.classList.add("show");
      this.tooltipTimer = window.setTimeout(() => {
        this.hideTooltip();
      }, 4400);
    }
    hideTooltip() {
      if (this.tooltipTimer !== null) {
        window.clearTimeout(this.tooltipTimer);
        this.tooltipTimer = null;
      }
      this.tooltipBanner.classList.remove("show");
    }
    flashStampButton() {
      this.stampBtn.classList.add("pressed");
      window.setTimeout(() => this.stampBtn.classList.remove("pressed"), 120);
    }
    showSummary(data) {
      this.currentSummaryIsFinal = data.isFinal;
      this.summaryHeading.textContent = data.isFinal ? "Grand Royal Decree Sealed!" : `Round ${data.roundIndex + 1} Complete!`;
      this.summarySubheading.textContent = `Proclamation: ${data.roundTitle}`;
      this.statScore.textContent = String(data.score);
      this.statAccuracy.textContent = `${data.accuracy}%`;
      this.statStreak.textContent = String(data.bestStreak);
      if (data.accuracy >= 90) {
        this.summaryMessage.textContent = "Splendid work, Royal Scribe! Every proper noun gleams in gold leaf!";
      } else if (data.accuracy >= 70) {
        this.summaryMessage.textContent = "Well done! Your royal seal is growing sharper with every scroll!";
      } else {
        this.summaryMessage.textContent = "Good practice! Remember: crown specific names, titles, days, and landmarks.";
      }
      this.summaryActionBtn.textContent = data.isFinal ? "Play Again" : "Next Proclamation";
      this.setScreen(data.isFinal ? "gameover" : "round_summary");
    }
  };

  // src/main.ts
  var SAVE_KEY = "royal_herald_stamp_save_v1";
  var DEFAULT_SAVE = { bestScore: 0, bestStreak: 0 };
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
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => void 0);
    }
    const ui = new GameUI();
    ui.setReady(false);
    ui.setMuted(isMuted());
    let persisted = await loadState(SAVE_KEY, DEFAULT_SAVE);
    ui.setBestScore(persisted);
    const scene = new GameScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
      backgroundColor: "#23140c",
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: "100%",
        height: "100%"
      },
      callbacks: {
        postBoot: (g) => {
          enableTileSpriteHardwareRepeat(g);
          const canvas = g.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        }
      },
      scene: [scene]
    });
    const onFirstGesture = () => {
      unlockAndStartAudio();
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
    };
    window.addEventListener("pointerdown", onFirstGesture, { passive: true });
    window.addEventListener("keydown", onFirstGesture, { passive: true });
    scene.gameEvents.on("ready", () => {
      ui.setReady(true);
      ui.setScreen("title");
    });
    scene.gameEvents.on("screenChange", (mode) => {
      ui.setScreen(mode);
    });
    scene.gameEvents.on("hudUpdate", (snapshot) => {
      ui.updateHud(snapshot);
    });
    scene.gameEvents.on("tooltip", (ev) => {
      ui.showTooltip(ev);
    });
    scene.gameEvents.on("roundComplete", (data) => {
      ui.showSummary(data);
      if (data.score > persisted.bestScore || data.bestStreak > persisted.bestStreak) {
        persisted = {
          bestScore: Math.max(persisted.bestScore, data.score),
          bestStreak: Math.max(persisted.bestStreak, data.bestStreak)
        };
        ui.setBestScore(persisted);
        void saveState(SAVE_KEY, persisted);
      }
    });
    ui.events.on("startGame", () => {
      unlockAndStartAudio();
      playSfx("page_click");
      scene.startNewGame();
    });
    ui.events.on("nextRound", () => {
      unlockAndStartAudio();
      playSfx("page_click");
      scene.startNextRound();
    });
    ui.events.on("playAgain", () => {
      unlockAndStartAudio();
      playSfx("page_click");
      scene.startNewGame();
    });
    ui.events.on("stampGate", () => {
      unlockAndStartAudio();
      scene.stampGate();
    });
    ui.events.on("toggleMute", () => {
      unlockAndStartAudio();
      const muted = toggleMute();
      ui.setMuted(muted);
    });
    window.game = {
      get state() {
        const cfg = ROUNDS[scene.roundIndex] ?? ROUNDS[0];
        const gate = scene.getGatePosition();
        return {
          screen: scene.screenMode,
          score: scene.score,
          lives: 3,
          streak: scene.streak,
          bestStreak: scene.bestStreak,
          roundIndex: scene.roundIndex,
          roundTitle: cfg.title,
          resolvedCount: scene.resolvedCount,
          totalWords: cfg.words.length,
          activeWordCount: scene.getActiveWordCount(),
          player: {
            x: Math.round(gate.x),
            y: Math.round(gate.y),
            haloActive: scene.streak >= 3
          }
        };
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
        scene.paused = true;
      },
      resume() {
        scene.paused = false;
      },
      stampGate() {
        return scene.stampGate();
      },
      startGame() {
        scene.startNewGame();
      }
    };
    void game;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW95ODRPMi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEvcm91bmRzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5pbXBvcnQgeyBHYW1lVUkgfSBmcm9tICcuL3VpJztcbmltcG9ydCB7IGlzTXV0ZWQsIHBsYXlTZngsIHRvZ2dsZU11dGUsIHVubG9ja0FuZFN0YXJ0QXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFJPVU5EUyB9IGZyb20gJy4vZGF0YS9yb3VuZHMnO1xuaW1wb3J0IHR5cGUgeyBQZXJzaXN0ZWRTYXZlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3JveWFsX2hlcmFsZF9zdGFtcF9zYXZlX3YxJztcbmNvbnN0IERFRkFVTFRfU0FWRTogUGVyc2lzdGVkU2F2ZSA9IHsgYmVzdFNjb3JlOiAwLCBiZXN0U3RyZWFrOiAwIH07XG5cbi8qKlxuICogRW5hYmxlcyBjb250aW51b3VzIGhhcmR3YXJlLXJlcGVhdGVkIFVWcyBvbiBmdWxsLWZyYW1lIFJFUEVBVCB0ZXh0dXJlcyBmb3JcbiAqIFBoYXNlciA0IFRpbGVTcHJpdGVzIHdoZW4gdHJpbGluZWFyIG1pcG1hcHBpbmcgaXMgYWN0aXZlLCBhdm9pZGluZyAxLTJweFxuICogdGlsZSBib3JkZXIgc2VhbXMuXG4gKi9cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChrOiBzdHJpbmcpID0+IGFueSB9IH0pXG4gICAgPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBjdXJhdGVkIG9mZmxpbmUgc3Rvcnlib29rIGZvbnRzIGJlZm9yZSByZW5kZXJpbmcgQ2FudmFzIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5LmNhdGNoKCgpID0+IHVuZGVmaW5lZCk7XG4gIH1cblxuICBjb25zdCB1aSA9IG5ldyBHYW1lVUkoKTtcbiAgdWkuc2V0UmVhZHkoZmFsc2UpO1xuICB1aS5zZXRNdXRlZChpc011dGVkKCkpO1xuXG4gIGxldCBwZXJzaXN0ZWQ6IFBlcnNpc3RlZFNhdmUgPSBhd2FpdCBsb2FkU3RhdGU8UGVyc2lzdGVkU2F2ZT4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gIHVpLnNldEJlc3RTY29yZShwZXJzaXN0ZWQpO1xuXG4gIGNvbnN0IHNjZW5lID0gbmV3IEdhbWVTY2VuZSgpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGggfHwgMTI4MCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjAsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzIzMTQwYycsXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiAnMTAwJScsXG4gICAgICBoZWlnaHQ6ICcxMDAlJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IChnKSA9PiB7XG4gICAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnKTtcbiAgICAgICAgY29uc3QgY2FudmFzID0gZy5jYW52YXM7XG4gICAgICAgIGlmIChjYW52YXMpIHtcbiAgICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSxcbiAgICBzY2VuZTogW3NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gVW5sb2NrIGF1ZGlvIG9uIGZpcnN0IHBvaW50ZXIgb3Iga2V5IGludGVyYWN0aW9uXG4gIGNvbnN0IG9uRmlyc3RHZXN0dXJlID0gKCkgPT4ge1xuICAgIHVubG9ja0FuZFN0YXJ0QXVkaW8oKTtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkZpcnN0R2VzdHVyZSk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkZpcnN0R2VzdHVyZSk7XG4gIH07XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uRmlyc3RHZXN0dXJlLCB7IHBhc3NpdmU6IHRydWUgfSk7XG4gIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25GaXJzdEdlc3R1cmUsIHsgcGFzc2l2ZTogdHJ1ZSB9KTtcblxuICAvLyBXaXJlIHNjZW5lIC0+IFVJXG4gIHNjZW5lLmdhbWVFdmVudHMub24oJ3JlYWR5JywgKCkgPT4ge1xuICAgIHVpLnNldFJlYWR5KHRydWUpO1xuICAgIHVpLnNldFNjcmVlbigndGl0bGUnKTtcbiAgfSk7XG5cbiAgc2NlbmUuZ2FtZUV2ZW50cy5vbignc2NyZWVuQ2hhbmdlJywgKG1vZGUpID0+IHtcbiAgICB1aS5zZXRTY3JlZW4obW9kZSk7XG4gIH0pO1xuXG4gIHNjZW5lLmdhbWVFdmVudHMub24oJ2h1ZFVwZGF0ZScsIChzbmFwc2hvdCkgPT4ge1xuICAgIHVpLnVwZGF0ZUh1ZChzbmFwc2hvdCk7XG4gIH0pO1xuXG4gIHNjZW5lLmdhbWVFdmVudHMub24oJ3Rvb2x0aXAnLCAoZXYpID0+IHtcbiAgICB1aS5zaG93VG9vbHRpcChldik7XG4gIH0pO1xuXG4gIHNjZW5lLmdhbWVFdmVudHMub24oJ3JvdW5kQ29tcGxldGUnLCAoZGF0YSkgPT4ge1xuICAgIHVpLnNob3dTdW1tYXJ5KGRhdGEpO1xuICAgIGlmIChkYXRhLnNjb3JlID4gcGVyc2lzdGVkLmJlc3RTY29yZSB8fCBkYXRhLmJlc3RTdHJlYWsgPiBwZXJzaXN0ZWQuYmVzdFN0cmVhaykge1xuICAgICAgcGVyc2lzdGVkID0ge1xuICAgICAgICBiZXN0U2NvcmU6IE1hdGgubWF4KHBlcnNpc3RlZC5iZXN0U2NvcmUsIGRhdGEuc2NvcmUpLFxuICAgICAgICBiZXN0U3RyZWFrOiBNYXRoLm1heChwZXJzaXN0ZWQuYmVzdFN0cmVhaywgZGF0YS5iZXN0U3RyZWFrKSxcbiAgICAgIH07XG4gICAgICB1aS5zZXRCZXN0U2NvcmUocGVyc2lzdGVkKTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCBwZXJzaXN0ZWQpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gV2lyZSBVSSAtPiBzY2VuZVxuICB1aS5ldmVudHMub24oJ3N0YXJ0R2FtZScsICgpID0+IHtcbiAgICB1bmxvY2tBbmRTdGFydEF1ZGlvKCk7XG4gICAgcGxheVNmeCgncGFnZV9jbGljaycpO1xuICAgIHNjZW5lLnN0YXJ0TmV3R2FtZSgpO1xuICB9KTtcblxuICB1aS5ldmVudHMub24oJ25leHRSb3VuZCcsICgpID0+IHtcbiAgICB1bmxvY2tBbmRTdGFydEF1ZGlvKCk7XG4gICAgcGxheVNmeCgncGFnZV9jbGljaycpO1xuICAgIHNjZW5lLnN0YXJ0TmV4dFJvdW5kKCk7XG4gIH0pO1xuXG4gIHVpLmV2ZW50cy5vbigncGxheUFnYWluJywgKCkgPT4ge1xuICAgIHVubG9ja0FuZFN0YXJ0QXVkaW8oKTtcbiAgICBwbGF5U2Z4KCdwYWdlX2NsaWNrJyk7XG4gICAgc2NlbmUuc3RhcnROZXdHYW1lKCk7XG4gIH0pO1xuXG4gIHVpLmV2ZW50cy5vbignc3RhbXBHYXRlJywgKCkgPT4ge1xuICAgIHVubG9ja0FuZFN0YXJ0QXVkaW8oKTtcbiAgICBzY2VuZS5zdGFtcEdhdGUoKTtcbiAgfSk7XG5cbiAgdWkuZXZlbnRzLm9uKCd0b2dnbGVNdXRlJywgKCkgPT4ge1xuICAgIHVubG9ja0FuZFN0YXJ0QXVkaW8oKTtcbiAgICBjb25zdCBtdXRlZCA9IHRvZ2dsZU11dGUoKTtcbiAgICB1aS5zZXRNdXRlZChtdXRlZCk7XG4gIH0pO1xuXG4gIC8vIFJlZ2lzdGVyIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgZGVidWcvcGxheXRlc3QgaGFuZGxlXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IGNmZyA9IFJPVU5EU1tzY2VuZS5yb3VuZEluZGV4XSA/PyBST1VORFNbMF07XG4gICAgICBjb25zdCBnYXRlID0gc2NlbmUuZ2V0R2F0ZVBvc2l0aW9uKCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46IHNjZW5lLnNjcmVlbk1vZGUsXG4gICAgICAgIHNjb3JlOiBzY2VuZS5zY29yZSxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIHN0cmVhazogc2NlbmUuc3RyZWFrLFxuICAgICAgICBiZXN0U3RyZWFrOiBzY2VuZS5iZXN0U3RyZWFrLFxuICAgICAgICByb3VuZEluZGV4OiBzY2VuZS5yb3VuZEluZGV4LFxuICAgICAgICByb3VuZFRpdGxlOiBjZmcudGl0bGUsXG4gICAgICAgIHJlc29sdmVkQ291bnQ6IHNjZW5lLnJlc29sdmVkQ291bnQsXG4gICAgICAgIHRvdGFsV29yZHM6IGNmZy53b3Jkcy5sZW5ndGgsXG4gICAgICAgIGFjdGl2ZVdvcmRDb3VudDogc2NlbmUuZ2V0QWN0aXZlV29yZENvdW50KCksXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIHg6IE1hdGgucm91bmQoZ2F0ZS54KSxcbiAgICAgICAgICB5OiBNYXRoLnJvdW5kKGdhdGUueSksXG4gICAgICAgICAgaGFsb0FjdGl2ZTogc2NlbmUuc3RyZWFrID49IDMsXG4gICAgICAgIH0sXG4gICAgICB9O1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICAgIHdoaWxlIChyZW1haW5pbmcgPiAwKSB7XG4gICAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcCwgcmVtYWluaW5nKTtcbiAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICByZW1haW5pbmcgLT0gZHQ7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHNjZW5lLnBhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzY2VuZS5wYXVzZWQgPSBmYWxzZTtcbiAgICB9LFxuICAgIHN0YW1wR2F0ZSgpIHtcbiAgICAgIHJldHVybiBzY2VuZS5zdGFtcEdhdGUoKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHNjZW5lLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0sXG4gIH07XG5cbiAgdm9pZCBnYW1lO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgUk9VTkRTIH0gZnJvbSAnLi4vZGF0YS9yb3VuZHMnO1xuaW1wb3J0IHsgcGxheVNmeCB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgSHVkU25hcHNob3QsIFJvdW5kU3VtbWFyeURhdGEsIFNjcmVlbk1vZGUsIFRvb2x0aXBFdmVudCwgV29yZFByb21wdCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFdvcmRDYXJkIHtcbiAgaWQ6IG51bWJlcjtcbiAgcHJvbXB0OiBXb3JkUHJvbXB0O1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHBsYXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdGFnVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGJhZGdlU3ByaXRlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgcmVzb2x2ZWQ6IGJvb2xlYW47XG4gIHN0YW1wZWRDb3JyZWN0bHk6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NlbmVFdmVudHMge1xuICByZWFkeTogW107XG4gIGh1ZFVwZGF0ZTogW0h1ZFNuYXBzaG90XTtcbiAgdG9vbHRpcDogW1Rvb2x0aXBFdmVudF07XG4gIHJvdW5kQ29tcGxldGU6IFtSb3VuZFN1bW1hcnlEYXRhXTtcbiAgc2NyZWVuQ2hhbmdlOiBbU2NyZWVuTW9kZV07XG59XG5cbmNvbnN0IFNUUkVBS19IQUxPX1RIUkVTSE9MRCA9IDM7XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICByZWFkb25seSBnYW1lRXZlbnRzID0gbmV3IEV2ZW50RW1pdHRlcjxTY2VuZUV2ZW50cz4oKTtcblxuICAvLyBTY3JlZW4gJiBydW4gc3RhdGVcbiAgc2NyZWVuTW9kZTogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gIHNjb3JlID0gMDtcbiAgc3RyZWFrID0gMDtcbiAgYmVzdFN0cmVhayA9IDA7XG4gIHJvdW5kSW5kZXggPSAwO1xuICByZXNvbHZlZENvdW50ID0gMDtcbiAgY29ycmVjdENvdW50ID0gMDtcbiAgdG90YWxBdHRlbXB0ZWRJblJ1biA9IDA7XG4gIHRvdGFsQ29ycmVjdEluUnVuID0gMDtcbiAgcGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gTGF5b3V0IG1ldHJpY3NcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgc2Nyb2xsWSA9IDM3NDtcbiAgcHJpdmF0ZSBzY3JvbGxIID0gMzAwO1xuICBwcml2YXRlIGdhdGVYID0gNDM1O1xuICBwcml2YXRlIGdhdGVIYWxmVyA9IDEzNTtcbiAgcHJpdmF0ZSBzcGVlZFNjYWxlID0gMTtcblxuICAvLyBEaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBkZXNrQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGFyY2htZW50U2Nyb2xsITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgc2Nyb2xsU2hhZG93VG9wITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdhdGVHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoYWxvR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ29sZGVuU3RhbXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcm95YWxTY3JpYmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3BhcmtsZUVtaXR0ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuUGFydGljbGVzLlBhcnRpY2xlRW1pdHRlcjtcblxuICAvLyBXb3JkIHF1ZXVlICYgYWN0aXZlIGNhcmRzXG4gIHByaXZhdGUgY2FyZHM6IFdvcmRDYXJkW10gPSBbXTtcbiAgcHJpdmF0ZSBuZXh0Q2FyZElkID0gMTtcbiAgcHJpdmF0ZSBwZW5kaW5nUHJvbXB0czogV29yZFByb21wdFtdID0gW107XG4gIHByaXZhdGUgc3Bhd25UaW1lclB4ID0gMDtcbiAgcHJpdmF0ZSByb3VuZEVuZERlbGF5ID0gLTE7XG5cbiAgLy8gVmlzdWFsIHRpbWVyc1xuICBwcml2YXRlIGVsYXBzZWRUaW1lID0gMDtcbiAgcHJpdmF0ZSBzdGFtcEJ1c3kgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzdGFtcFJlc3RYID0gNDM1O1xuICBwcml2YXRlIHN0YW1wUmVzdFkgPSAyNTA7XG4gIHByaXZhdGUgaGFsb1B1bHNlID0gMDtcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZFN0YW1wID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkdhbWVwYWRTdGFydCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdHYW1lU2NlbmUnKTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzY3JpcHRvcml1bV9kZXNrJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zY3JpcHRvcml1bV9kZXNrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGFyY2htZW50X3RpbGUnLCAnYXNzZXRzL2JhY2tncm91bmRzL3BhcmNobWVudF90aWxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ29sZGVuX3N0YW1wJywgJ2Fzc2V0cy9zcHJpdGVzL2dvbGRlbl9zdGFtcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nyb3duX3NlYWwnLCAnYXNzZXRzL3Nwcml0ZXMvY3Jvd25fc2VhbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2plc3Rlcl9iZWxsJywgJ2Fzc2V0cy9zcHJpdGVzL2plc3Rlcl9iZWxsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncm95YWxfc2NyaWJlJywgJ2Fzc2V0cy9zcHJpdGVzL3JveWFsX3NjcmliZS5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGZsYWdzIHNhZmVseSBmb3IgUGhhc2VyIHNpbmdsZXRvbiBzY2VuZSByZXVzZVxuICAgIHRoaXMuc2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYmVzdFN0cmVhayA9IDA7XG4gICAgdGhpcy5yb3VuZEluZGV4ID0gMDtcbiAgICB0aGlzLnJlc29sdmVkQ291bnQgPSAwO1xuICAgIHRoaXMuY29ycmVjdENvdW50ID0gMDtcbiAgICB0aGlzLnRvdGFsQXR0ZW1wdGVkSW5SdW4gPSAwO1xuICAgIHRoaXMudG90YWxDb3JyZWN0SW5SdW4gPSAwO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5jYXJkcyA9IFtdO1xuICAgIHRoaXMucGVuZGluZ1Byb21wdHMgPSBbXTtcbiAgICB0aGlzLnJvdW5kRW5kRGVsYXkgPSAtMTtcbiAgICB0aGlzLnN0YW1wQnVzeSA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgPSAwO1xuXG4gICAgLy8gQ3JlYXRlIHRpbnkgcHJvY2VkdXJhbCBnb2xkIHNwYXJrbGUgdGV4dHVyZSBvbmNlXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnZ29sZF9zcGFyaycpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZlNjgwLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSg4LCA4LCA2KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSg4LCA4LCAyLjUpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ2dvbGRfc3BhcmsnLCAxNiwgMTYpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBEZXNrXG4gICAgdGhpcy5kZXNrQmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc2NyaXB0b3JpdW1fZGVzaycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyAyLiBEcm9wIHNoYWRvdyBiZWhpbmQgcGFyY2htZW50IHNjcm9sbFxuICAgIHRoaXMuc2Nyb2xsU2hhZG93VG9wID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcblxuICAgIC8vIDMuIFNlYW1sZXNzIEhvcml6b250YWxseSBSb2xsaW5nIFBhcmNobWVudCBTY3JvbGxcbiAgICB0aGlzLnBhcmNobWVudFNjcm9sbCA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCAxMjgwLCAzMDAsICdwYXJjaG1lbnRfdGlsZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDIpO1xuXG4gICAgLy8gNC4gR29sZGVuIFN0cmVhayBIYWxvICsgQ2VudHJhbCBHaWxkZWQgU3RhbXAgR2F0ZVxuICAgIHRoaXMuaGFsb0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcbiAgICB0aGlzLmdhdGVHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyA1LiBSb3lhbCBTY3JpYmUgUG9ydHJhaXQgKGxvd2VyLWxlZnQgY29ybmVyKVxuICAgIHRoaXMucm95YWxTY3JpYmUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdyb3lhbF9zY3JpYmUnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0RGVwdGgoMTQpO1xuXG4gICAgLy8gNi4gR2lsZGVkIENhcGl0YWxpemF0aW9uIFN0YW1wIChob3ZlcnMgb3ZlciBnYXRlLCBzbGFtcyBvbiB3b3JkIGNhcmRzKVxuICAgIHRoaXMuZ29sZGVuU3RhbXAgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdnb2xkZW5fc3RhbXAnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuODUpXG4gICAgICAuc2V0RGVwdGgoMjApO1xuXG4gICAgLy8gNy4gR29sZC1sZWFmIHNwYXJrbGUgcGFydGljbGUgZW1pdHRlclxuICAgIHRoaXMuc3BhcmtsZUVtaXR0ZXIgPSB0aGlzLmFkZC5wYXJ0aWNsZXMoMCwgMCwgJ2dvbGRfc3BhcmsnLCB7XG4gICAgICBsaWZlc3BhbjogeyBtaW46IDM4MCwgbWF4OiA3NjAgfSxcbiAgICAgIHNwZWVkOiB7IG1pbjogNzAsIG1heDogMjEwIH0sXG4gICAgICBzY2FsZTogeyBzdGFydDogMS4wLCBlbmQ6IDAgfSxcbiAgICAgIGFscGhhOiB7IHN0YXJ0OiAxLCBlbmQ6IDAgfSxcbiAgICAgIGdyYXZpdHlZOiAxNjAsXG4gICAgICBlbWl0dGluZzogZmFsc2UsXG4gICAgfSk7XG4gICAgdGhpcy5zcGFya2xlRW1pdHRlci5zZXREZXB0aCgyNSk7XG5cbiAgICAvLyBLZXlib2FyZCBDb250cm9sc1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgdGhpcy5vblN0YW1wS2V5LCB0aGlzKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsIHRoaXMub25TdGFtcEtleSwgdGhpcyk7XG5cbiAgICAvLyBSZXNwb25zaXZlIExheW91dFxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemUsIHRoaXMpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZSwgdGhpcyk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vZmYoJ2tleWRvd24tU1BBQ0UnLCB0aGlzLm9uU3RhbXBLZXksIHRoaXMpO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub2ZmKCdrZXlkb3duLUVOVEVSJywgdGhpcy5vblN0YW1wS2V5LCB0aGlzKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZ2FtZUV2ZW50cy5lbWl0KCdyZWFkeScpO1xuICB9XG5cbiAgcHJpdmF0ZSBvblJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0U2NlbmUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IE1hdGgubWF4KDMyMCwgd2lkdGgpO1xuICAgIHRoaXMudmlld0ggPSBNYXRoLm1heCgyNDAsIGhlaWdodCk7XG4gICAgdGhpcy5zcGVlZFNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy52aWV3VyAvIDEyODAsIDAuNjgsIDEuMTUpO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBkZXNrIGNsZWFubHlcbiAgICBjb25zdCBkZXNrU2NhbGUgPSBNYXRoLm1heCh0aGlzLnZpZXdXIC8gMjA0OCwgdGhpcy52aWV3SCAvIDEwMjQpO1xuICAgIHRoaXMuZGVza0JnLnNldFBvc2l0aW9uKHRoaXMudmlld1cgKiAwLjUsIHRoaXMudmlld0ggKiAwLjUpLnNldFNjYWxlKGRlc2tTY2FsZSk7XG5cbiAgICAvLyBQYXJjaG1lbnQgc2Nyb2xsIGhvcml6b250YWwgYmFuZFxuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnZpZXdIIDwgNDYwO1xuICAgIHRoaXMuc2Nyb2xsWSA9IGNvbXBhY3QgPyB0aGlzLnZpZXdIICogMC41MSA6IHRoaXMudmlld0ggKiAwLjUyO1xuICAgIHRoaXMuc2Nyb2xsSCA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgdGhpcy52aWV3SCAqIChjb21wYWN0ID8gMC40OCA6IDAuNDQpLFxuICAgICAgMTUyLFxuICAgICAgMzIwXG4gICAgKTtcblxuICAgIGNvbnN0IHRpbGVTY2FsZSA9IHRoaXMuc2Nyb2xsSCAvIDEwMjQ7XG4gICAgdGhpcy5wYXJjaG1lbnRTY3JvbGxcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogMC41LCB0aGlzLnNjcm9sbFkpXG4gICAgICAuc2V0U2l6ZSh0aGlzLnZpZXdXLCB0aGlzLnNjcm9sbEgpXG4gICAgICAuc2V0VGlsZVNjYWxlKHRpbGVTY2FsZSwgdGlsZVNjYWxlKTtcblxuICAgIC8vIFN1YnRsZSBkZXNrIGRyb3Agc2hhZG93IGJlbmVhdGggdGhlIHNjcm9sbFxuICAgIHRoaXMuc2Nyb2xsU2hhZG93VG9wLmNsZWFyKCk7XG4gICAgdGhpcy5zY3JvbGxTaGFkb3dUb3AuZmlsbFN0eWxlKDB4MGIwNTAyLCAwLjQyKTtcbiAgICB0aGlzLnNjcm9sbFNoYWRvd1RvcC5maWxsUmVjdCgwLCB0aGlzLnNjcm9sbFkgLSB0aGlzLnNjcm9sbEggKiAwLjUgLSA4LCB0aGlzLnZpZXdXLCAxMik7XG4gICAgdGhpcy5zY3JvbGxTaGFkb3dUb3AuZmlsbFJlY3QoMCwgdGhpcy5zY3JvbGxZICsgdGhpcy5zY3JvbGxIICogMC41IC0gMiwgdGhpcy52aWV3VywgMTQpO1xuXG4gICAgLy8gQ2VudHJhbCBnaWxkZWQgc3RhbXAgZ2F0ZSAob2Zmc2V0IHNsaWdodGx5IGxlZnQgc28gd29yZHMgaGF2ZSBsb25nIHJlYWRpbmcgcnVud2F5IGZyb20gcmlnaHQpXG4gICAgdGhpcy5nYXRlWCA9IHRoaXMudmlld1cgKiAwLjM0O1xuICAgIHRoaXMuZ2F0ZUhhbGZXID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy52aWV3VyAqIDAuMTI1LCA4NiwgMTUyKTtcblxuICAgIC8vIEdvbGRlbiBzdGFtcCByZXN0aW5nIHBvc2l0aW9uIHBvaXNlZCByaWdodCBhYm92ZSB0aGUgZ2F0ZVxuICAgIGNvbnN0IHN0YW1wU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnNjcm9sbEggLyA2MjAsIDAuMjQsIDAuNDQpO1xuICAgIHRoaXMuZ29sZGVuU3RhbXAuc2V0U2NhbGUoc3RhbXBTY2FsZSk7XG4gICAgdGhpcy5zdGFtcFJlc3RYID0gdGhpcy5nYXRlWDtcbiAgICB0aGlzLnN0YW1wUmVzdFkgPSB0aGlzLnNjcm9sbFkgLSB0aGlzLnNjcm9sbEggKiAwLjM2O1xuICAgIGlmICghdGhpcy5zdGFtcEJ1c3kpIHtcbiAgICAgIHRoaXMuZ29sZGVuU3RhbXAuc2V0UG9zaXRpb24odGhpcy5zdGFtcFJlc3RYLCB0aGlzLnN0YW1wUmVzdFkpO1xuICAgIH1cblxuICAgIC8vIFJveWFsIHNjcmliZSBwb3J0cmFpdCBpbiBsb3dlci1sZWZ0IGNvcm5lciAoY2xlYXIgb2YgY2VudGVyIHN0YW1wIGJ1dHRvbilcbiAgICBjb25zdCBzY3JpYmVUYXJnZXRIID0gY29tcGFjdCA/IE1hdGgubWluKDExMCwgdGhpcy52aWV3SCAqIDAuMjgpIDogTWF0aC5taW4oMTc2LCB0aGlzLnZpZXdIICogMC4yNSk7XG4gICAgY29uc3Qgc2NyaWJlU2NhbGUgPSBzY3JpYmVUYXJnZXRIIC8gNTEyO1xuICAgIHRoaXMucm95YWxTY3JpYmVcbiAgICAgIC5zZXRTY2FsZShzY3JpYmVTY2FsZSlcbiAgICAgIC5zZXRQb3NpdGlvbihNYXRoLm1heCg1OCwgdGhpcy52aWV3VyAqIDAuMDg1KSwgdGhpcy52aWV3SCArIDQpXG4gICAgICAuc2V0VmlzaWJsZSh0aGlzLnZpZXdXID49IDU0MCk7XG5cbiAgICAvLyBSZXBvc2l0aW9uIGFjdGl2ZSBjYXJkcyB2ZXJ0aWNhbGx5IHRvIG1hdGNoIHNjcm9sbCBjZW50ZXJcbiAgICBmb3IgKGNvbnN0IGNhcmQgb2YgdGhpcy5jYXJkcykge1xuICAgICAgY2FyZC5jb250YWluZXIueSA9IHRoaXMuc2Nyb2xsWTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdHYXRlQW5kSGFsbygpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3R2F0ZUFuZEhhbG8oKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2F0ZUdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGlubmVyVG9wID0gdGhpcy5zY3JvbGxZIC0gdGhpcy5zY3JvbGxIICogMC4zNjtcbiAgICBjb25zdCBpbm5lckggPSB0aGlzLnNjcm9sbEggKiAwLjcyO1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLmdhdGVYIC0gdGhpcy5nYXRlSGFsZlc7XG4gICAgY29uc3QgdyA9IHRoaXMuZ2F0ZUhhbGZXICogMjtcblxuICAgIGNvbnN0IHdvcmRJbkdhdGUgPSB0aGlzLmdldEdhdGVDYW5kaWRhdGVDYXJkKCkgIT09IG51bGw7XG4gICAgY29uc3QgaGFsb0FjdGl2ZSA9IHRoaXMuc3RyZWFrID49IFNUUkVBS19IQUxPX1RIUkVTSE9MRDtcblxuICAgIC8vIFNvZnQgZ2lsZGVkIGhpZ2hsaWdodCBpbnNpZGUgdGhlIHN0YW1wIGdhdGVcbiAgICBjb25zdCBmaWxsQWxwaGEgPSB3b3JkSW5HYXRlID8gMC4yMiA6IDAuMTtcbiAgICBnLmZpbGxTdHlsZShoYWxvQWN0aXZlID8gMHhmZmQ1NGYgOiAweGQ5YTUzYiwgZmlsbEFscGhhKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChsZWZ0LCBpbm5lclRvcCwgdywgaW5uZXJILCAxNCk7XG5cbiAgICAvLyBPdXRlciAmIGlubmVyIG9ybmF0ZSBnb2xkLWxlYWYgZnJhbWVcbiAgICBnLmxpbmVTdHlsZSh3b3JkSW5HYXRlID8gNCA6IDMsIGhhbG9BY3RpdmUgPyAweGZmZTQ3OCA6IDB4Yzk5MjJlLCB3b3JkSW5HYXRlID8gMC45NiA6IDAuNzgpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QobGVmdCwgaW5uZXJUb3AsIHcsIGlubmVySCwgMTQpO1xuXG4gICAgZy5saW5lU3R5bGUoMS41LCAweDZiMWMyNCwgMC42NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChsZWZ0ICsgNSwgaW5uZXJUb3AgKyA1LCB3IC0gMTAsIGlubmVySCAtIDEwLCAxMCk7XG5cbiAgICAvLyBDb3JuZXIgZ29sZCBkaWFtb25kcyBvbiB0aGUgZ2F0ZVxuICAgIGNvbnN0IGNvcm5lcnMgPSBbXG4gICAgICBbbGVmdCwgaW5uZXJUb3BdLFxuICAgICAgW2xlZnQgKyB3LCBpbm5lclRvcF0sXG4gICAgICBbbGVmdCwgaW5uZXJUb3AgKyBpbm5lckhdLFxuICAgICAgW2xlZnQgKyB3LCBpbm5lclRvcCArIGlubmVySF0sXG4gICAgXTtcbiAgICBnLmZpbGxTdHlsZSgweGY1Y2Y2YiwgMC45NSk7XG4gICAgZm9yIChjb25zdCBbY3gsIGN5XSBvZiBjb3JuZXJzKSB7XG4gICAgICBnLmZpbGxDaXJjbGUoY3gsIGN5LCA1KTtcbiAgICB9XG5cbiAgICAvLyBHb2xkZW4gSGFsbyB2aXN1YWwgZWZmZWN0IHdoZW4gUm95YWwgU3RyZWFrID49IDNcbiAgICBjb25zdCBoID0gdGhpcy5oYWxvR3JhcGhpY3M7XG4gICAgaC5jbGVhcigpO1xuICAgIGlmIChoYWxvQWN0aXZlICYmIHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiA1LjIpO1xuICAgICAgY29uc3QgcmFkaXVzID0gdGhpcy5nYXRlSGFsZlcgKiAoMS4wOCArIHB1bHNlICogMC4xICsgdGhpcy5oYWxvUHVsc2UgKiAwLjE4KTtcbiAgICAgIGgubGluZVN0eWxlKDYsIDB4ZmZlMDY2LCAwLjI4ICsgcHVsc2UgKiAwLjIpO1xuICAgICAgaC5zdHJva2VDaXJjbGUodGhpcy5nYXRlWCwgdGhpcy5zY3JvbGxZLCByYWRpdXMpO1xuICAgICAgaC5saW5lU3R5bGUoMi41LCAweGZmZjNiMCwgMC41NSArIHB1bHNlICogMC4yNSk7XG4gICAgICBoLnN0cm9rZUNpcmNsZSh0aGlzLmdhdGVYLCB0aGlzLnNjcm9sbFksIHJhZGl1cyAqIDAuODgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25TdGFtcEtleSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICB0aGlzLnN0YW1wR2F0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLnRvdGFsQXR0ZW1wdGVkSW5SdW4gPSAwO1xuICAgIHRoaXMudG90YWxDb3JyZWN0SW5SdW4gPSAwO1xuICAgIHRoaXMuc3RhcnRSb3VuZCgwKTtcbiAgfVxuXG4gIHN0YXJ0TmV4dFJvdW5kKCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHRJZHggPSB0aGlzLnJvdW5kSW5kZXggKyAxO1xuICAgIGlmIChuZXh0SWR4IDwgUk9VTkRTLmxlbmd0aCkge1xuICAgICAgdGhpcy5zdGFydFJvdW5kKG5leHRJZHgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRSb3VuZChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhckNhcmRzKCk7XG4gICAgdGhpcy5yb3VuZEluZGV4ID0gaW5kZXg7XG4gICAgY29uc3QgY2ZnID0gUk9VTkRTW2luZGV4XTtcbiAgICB0aGlzLnJlc29sdmVkQ291bnQgPSAwO1xuICAgIHRoaXMuY29ycmVjdENvdW50ID0gMDtcbiAgICB0aGlzLnBlbmRpbmdQcm9tcHRzID0gWy4uLmNmZy53b3Jkc107XG4gICAgdGhpcy5zcGF3blRpbWVyUHggPSAwO1xuICAgIHRoaXMucm91bmRFbmREZWxheSA9IC0xO1xuICAgIHRoaXMuc2NyZWVuTW9kZSA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuXG4gICAgLy8gSW1tZWRpYXRlbHkgcGxhY2UgdGhlIGZpcnN0IHdvcmQgb24gdGhlIHZpc2libGUgcmlnaHQgcnVud2F5IHNvIHRoZXJlIGlzIHplcm8gZW1wdHkgd2FpdFxuICAgIGlmICh0aGlzLnBlbmRpbmdQcm9tcHRzLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IGZpcnN0ID0gdGhpcy5wZW5kaW5nUHJvbXB0cy5zaGlmdCgpITtcbiAgICAgIHRoaXMuc3Bhd25Xb3JkQ2FyZChmaXJzdCwgTWF0aC5tYXgodGhpcy5nYXRlWCArIHRoaXMuZ2F0ZUhhbGZXICsgMTcwLCB0aGlzLnZpZXdXICogMC43OCkpO1xuICAgIH1cblxuICAgIHRoaXMuZ2FtZUV2ZW50cy5lbWl0KCdzY3JlZW5DaGFuZ2UnLCAncGxheWluZycpO1xuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckNhcmRzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgY2FyZCBvZiB0aGlzLmNhcmRzKSB7XG4gICAgICBjYXJkLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuY2FyZHMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdEh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSBST1VORFNbdGhpcy5yb3VuZEluZGV4XSA/PyBST1VORFNbMF07XG4gICAgdGhpcy5nYW1lRXZlbnRzLmVtaXQoJ2h1ZFVwZGF0ZScsIHtcbiAgICAgIHJvdW5kSW5kZXg6IHRoaXMucm91bmRJbmRleCxcbiAgICAgIHRvdGFsUm91bmRzOiBST1VORFMubGVuZ3RoLFxuICAgICAgcm91bmRUaXRsZTogY2ZnLnRpdGxlLFxuICAgICAgcmVzb2x2ZWRDb3VudDogdGhpcy5yZXNvbHZlZENvdW50LFxuICAgICAgdG90YWxXb3JkczogY2ZnLndvcmRzLmxlbmd0aCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGhhbG9BY3RpdmU6IHRoaXMuc3RyZWFrID49IFNUUkVBS19IQUxPX1RIUkVTSE9MRCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Xb3JkQ2FyZChwcm9tcHQ6IFdvcmRQcm9tcHQsIHN0YXJ0WD86IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnZpZXdIIDwgNDYwO1xuICAgIGNvbnN0IGZvbnRTaXplID0gY29tcGFjdCA/IDIyIDogMjk7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGRcbiAgICAgIC5jb250YWluZXIoc3RhcnRYID8/IHRoaXMudmlld1cgKyAxMzAsIHRoaXMuc2Nyb2xsWSlcbiAgICAgIC5zZXREZXB0aCg4KTtcblxuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0yLCBwcm9tcHQucmF3LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogYCR7Zm9udFNpemV9cHhgLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMmIxOTBkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IHRhZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgY29tcGFjdCA/IDI0IDogMzAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdNZWRpZXZhbFNoYXJwLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyM2YjFhMjMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0QWxwaGEoMCk7XG5cbiAgICBjb25zdCBwYWRYID0gY29tcGFjdCA/IDI4IDogMzg7XG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1heChjb21wYWN0ID8gMTQ4IDogMTg1LCBNYXRoLmNlaWwobGFiZWwud2lkdGggKyBwYWRYICogMikpO1xuICAgIGNvbnN0IGNhcmRIID0gY29tcGFjdCA/IDc0IDogOTY7XG5cbiAgICBjb25zdCBwbGF0ZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kcmF3Q2FyZFBsYXRlKHBsYXRlLCBjYXJkVywgY2FyZEgsICdpZGxlJyk7XG5cbiAgICBjb250YWluZXIuYWRkKFtwbGF0ZSwgbGFiZWwsIHRhZ1RleHRdKTtcbiAgICBjb250YWluZXIuc2V0U2l6ZShjYXJkVywgY2FyZEgpO1xuICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBjb25zdCBjYXJkOiBXb3JkQ2FyZCA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRDYXJkSWQrKyxcbiAgICAgIHByb21wdCxcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIHBsYXRlLFxuICAgICAgbGFiZWwsXG4gICAgICB0YWdUZXh0LFxuICAgICAgd2lkdGg6IGNhcmRXLFxuICAgICAgaGVpZ2h0OiBjYXJkSCxcbiAgICAgIHJlc29sdmVkOiBmYWxzZSxcbiAgICAgIHN0YW1wZWRDb3JyZWN0bHk6IGZhbHNlLFxuICAgIH07XG5cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnBhdXNlZCAmJiAhY2FyZC5yZXNvbHZlZCkge1xuICAgICAgICB0aGlzLnN0YW1wQ2FyZChjYXJkKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuY2FyZHMucHVzaChjYXJkKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhcmRQbGF0ZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBzdGF0ZTogJ2lkbGUnIHwgJ2Nyb3duZWQnIHwgJ2plc3RlcicgfCAncGFzc2VkX29rJyB8ICdtaXNzZWQnXG4gICk6IHZvaWQge1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCB4ID0gLXcgLyAyO1xuICAgIGNvbnN0IHkgPSAtaCAvIDI7XG5cbiAgICBsZXQgZmlsbENvbG9yID0gMHhmZGY1ZTI7XG4gICAgbGV0IGJvcmRlckNvbG9yID0gMHhiODg5MzU7XG4gICAgbGV0IGJvcmRlcldpZHRoID0gMi41O1xuXG4gICAgaWYgKHN0YXRlID09PSAnY3Jvd25lZCcpIHtcbiAgICAgIGZpbGxDb2xvciA9IDB4ZmZmOGRjO1xuICAgICAgYm9yZGVyQ29sb3IgPSAweGU2YjQzMjtcbiAgICAgIGJvcmRlcldpZHRoID0gMy41O1xuICAgIH0gZWxzZSBpZiAoc3RhdGUgPT09ICdqZXN0ZXInKSB7XG4gICAgICBmaWxsQ29sb3IgPSAweGZjZTZkYztcbiAgICAgIGJvcmRlckNvbG9yID0gMHhhODI1MzQ7XG4gICAgICBib3JkZXJXaWR0aCA9IDM7XG4gICAgfSBlbHNlIGlmIChzdGF0ZSA9PT0gJ3Bhc3NlZF9vaycpIHtcbiAgICAgIGZpbGxDb2xvciA9IDB4ZWRmNmVjO1xuICAgICAgYm9yZGVyQ29sb3IgPSAweDJkN2E0ZDtcbiAgICAgIGJvcmRlcldpZHRoID0gMi41O1xuICAgIH0gZWxzZSBpZiAoc3RhdGUgPT09ICdtaXNzZWQnKSB7XG4gICAgICBmaWxsQ29sb3IgPSAweGU5ZWVmNztcbiAgICAgIGJvcmRlckNvbG9yID0gMHgzYjYzOTQ7XG4gICAgICBib3JkZXJXaWR0aCA9IDIuNTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgd2FybSBkcm9wIHNoYWRvd1xuICAgIGcuZmlsbFN0eWxlKDB4MmQxYTBiLCAwLjE2KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh4ICsgMywgeSArIDQsIHcsIGgsIDEyKTtcblxuICAgIC8vIElsbHVtaW5hdGVkIHBsYXF1ZSBmaWxsXG4gICAgZy5maWxsU3R5bGUoZmlsbENvbG9yLCAwLjk2KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCAxMik7XG5cbiAgICAvLyBHb2xkL3N0YXR1cyBmcmFtZVxuICAgIGcubGluZVN0eWxlKGJvcmRlcldpZHRoLCBib3JkZXJDb2xvciwgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCAxMik7XG5cbiAgICAvLyBTdWJ0bGUgaW5uZXIgcnVsZVxuICAgIGcubGluZVN0eWxlKDEsIGJvcmRlckNvbG9yLCAwLjM1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHggKyA0LCB5ICsgNCwgdyAtIDgsIGggLSA4LCA5KTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0R2F0ZUNhbmRpZGF0ZUNhcmQoKTogV29yZENhcmQgfCBudWxsIHtcbiAgICBsZXQgYmVzdDogV29yZENhcmQgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICBmb3IgKGNvbnN0IGNhcmQgb2YgdGhpcy5jYXJkcykge1xuICAgICAgaWYgKGNhcmQucmVzb2x2ZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguYWJzKGNhcmQuY29udGFpbmVyLnggLSB0aGlzLmdhdGVYKTtcbiAgICAgIGNvbnN0IG1heFJlYWNoID0gdGhpcy5nYXRlSGFsZlcgKyBjYXJkLndpZHRoICogMC40NTtcbiAgICAgIGlmIChkaXN0IDw9IG1heFJlYWNoICYmIGRpc3QgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0ID0gY2FyZDtcbiAgICAgICAgYmVzdERpc3QgPSBkaXN0O1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gYmVzdDtcbiAgfVxuXG4gIHN0YW1wR2F0ZSgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybiBmYWxzZTtcbiAgICAvLyBQcmVmZXIgYSBjYXJkIGluc2lkZSB0aGUgZ2F0ZTsgb3RoZXJ3aXNlIHN0YW1wIHRoZSBuZWFyZXN0IHZpc2libGUgdW5yZXNvbHZlZCBjYXJkIG9uIHRoZSBzY3JvbGxcbiAgICBsZXQgdGFyZ2V0ID0gdGhpcy5nZXRHYXRlQ2FuZGlkYXRlQ2FyZCgpO1xuICAgIGlmICghdGFyZ2V0KSB7XG4gICAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICAgIGZvciAoY29uc3QgY2FyZCBvZiB0aGlzLmNhcmRzKSB7XG4gICAgICAgIGlmIChjYXJkLnJlc29sdmVkKSBjb250aW51ZTtcbiAgICAgICAgaWYgKGNhcmQuY29udGFpbmVyLnggPCAwIHx8IGNhcmQuY29udGFpbmVyLnggPiB0aGlzLnZpZXdXKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguYWJzKGNhcmQuY29udGFpbmVyLnggLSB0aGlzLmdhdGVYKTtcbiAgICAgICAgaWYgKGRpc3QgPCBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gZGlzdDtcbiAgICAgICAgICB0YXJnZXQgPSBjYXJkO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0YXJnZXQpIHtcbiAgICAgIHRoaXMuc3RhbXBDYXJkKHRhcmdldCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gICAgLy8gRW1wdHkgc3RhbXAgc2xhbSBhdCBnYXRlIGZvciB0YWN0aWxlIGZlZWRiYWNrXG4gICAgdGhpcy5hbmltYXRlU3RhbXBTbGFtKHRoaXMuZ2F0ZVgsIHRoaXMuc2Nyb2xsWSAtIDYpO1xuICAgIHBsYXlTZngoJ3BhZ2VfY2xpY2snLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIGFuaW1hdGVTdGFtcFNsYW0odGFyZ2V0WDogbnVtYmVyLCB0YXJnZXRZOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YW1wQnVzeSA9IHRydWU7XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuZ29sZGVuU3RhbXApO1xuICAgIGNvbnN0IGJhc2VTY2FsZSA9IHRoaXMuZ29sZGVuU3RhbXAuc2NhbGVYO1xuXG4gICAgdGhpcy50d2VlbnMuY2hhaW4oe1xuICAgICAgdGFyZ2V0czogdGhpcy5nb2xkZW5TdGFtcCxcbiAgICAgIHR3ZWVuczogW1xuICAgICAgICB7XG4gICAgICAgICAgeDogdGFyZ2V0WCxcbiAgICAgICAgICB5OiB0YXJnZXRZICsgMTQsXG4gICAgICAgICAgc2NhbGVYOiBiYXNlU2NhbGUgKiAxLjEyLFxuICAgICAgICAgIHNjYWxlWTogYmFzZVNjYWxlICogMC44OCxcbiAgICAgICAgICBkdXJhdGlvbjogODUsXG4gICAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbicsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB5OiB0YXJnZXRZIC0gMTIsXG4gICAgICAgICAgc2NhbGVYOiBiYXNlU2NhbGUgKiAwLjk2LFxuICAgICAgICAgIHNjYWxlWTogYmFzZVNjYWxlICogMS4wNSxcbiAgICAgICAgICBkdXJhdGlvbjogOTUsXG4gICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICB4OiB0aGlzLnN0YW1wUmVzdFgsXG4gICAgICAgICAgeTogdGhpcy5zdGFtcFJlc3RZLFxuICAgICAgICAgIHNjYWxlWDogYmFzZVNjYWxlLFxuICAgICAgICAgIHNjYWxlWTogYmFzZVNjYWxlLFxuICAgICAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5zdGFtcEJ1c3kgPSBmYWxzZTtcbiAgICAgICAgICB9LFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhbXBDYXJkKGNhcmQ6IFdvcmRDYXJkKTogdm9pZCB7XG4gICAgaWYgKGNhcmQucmVzb2x2ZWQpIHJldHVybjtcbiAgICBjYXJkLnJlc29sdmVkID0gdHJ1ZTtcbiAgICB0aGlzLnJlc29sdmVkQ291bnQrKztcbiAgICB0aGlzLnRvdGFsQXR0ZW1wdGVkSW5SdW4rKztcblxuICAgIHRoaXMuYW5pbWF0ZVN0YW1wU2xhbShjYXJkLmNvbnRhaW5lci54LCBjYXJkLmNvbnRhaW5lci55KTtcblxuICAgIGlmIChjYXJkLnByb21wdC5zaG91bGRDYXBpdGFsaXplKSB7XG4gICAgICAvLyBDT1JSRUNUOiBDcm93biB3aXRoIGNhcGl0YWwgbGV0dGVycyFcbiAgICAgIGNhcmQuc3RhbXBlZENvcnJlY3RseSA9IHRydWU7XG4gICAgICB0aGlzLmNvcnJlY3RDb3VudCsrO1xuICAgICAgdGhpcy50b3RhbENvcnJlY3RJblJ1bisrO1xuICAgICAgdGhpcy5zdHJlYWsrKztcbiAgICAgIGlmICh0aGlzLnN0cmVhayA+IHRoaXMuYmVzdFN0cmVhaykge1xuICAgICAgICB0aGlzLmJlc3RTdHJlYWsgPSB0aGlzLnN0cmVhaztcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc3RyZWFrQm9udXMgPSBNYXRoLm1pbih0aGlzLnN0cmVhayAtIDEsIDUpICogMjU7XG4gICAgICBjb25zdCBwdHMgPSAxMDAgKyBzdHJlYWtCb251cztcbiAgICAgIHRoaXMuc2NvcmUgKz0gcHRzO1xuXG4gICAgICAvLyBUcmFuc2Zvcm0gdGV4dCBpbnRvIGNhcGl0YWxpemVkIHJveWFsIGdvbGQtYnVyZ3VuZHkgbGV0dGVyaW5nXG4gICAgICBjYXJkLmxhYmVsLnNldFRleHQoY2FyZC5wcm9tcHQuY2FwaXRhbGl6ZWQpO1xuICAgICAgY2FyZC5sYWJlbC5zZXRDb2xvcignIzZlMTMyMCcpO1xuICAgICAgY2FyZC50YWdUZXh0LnNldFRleHQoY2FyZC5wcm9tcHQuY2F0ZWdvcnkpLnNldENvbG9yKCcjOGM1ZDEyJykuc2V0QWxwaGEoMSk7XG4gICAgICB0aGlzLmRyYXdDYXJkUGxhdGUoY2FyZC5wbGF0ZSwgY2FyZC53aWR0aCwgY2FyZC5oZWlnaHQsICdjcm93bmVkJyk7XG5cbiAgICAgIC8vIFBvcCBnb2xkZW4gY3Jvd24gZW1ibGVtIG9udG8gdG9wIG9mIHRoZSBjYXJkXG4gICAgICBjb25zdCBjcm93blNjYWxlID0gdGhpcy52aWV3SCA8IDQ2MCA/IDAuMTYgOiAwLjIxO1xuICAgICAgY29uc3QgY3Jvd24gPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgLWNhcmQuaGVpZ2h0ICogMC41MiwgJ2Nyb3duX3NlYWwnKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0U2NhbGUoMC4wMSk7XG4gICAgICBjYXJkLmNvbnRhaW5lci5hZGQoY3Jvd24pO1xuICAgICAgY2FyZC5iYWRnZVNwcml0ZSA9IGNyb3duO1xuXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBjcm93bixcbiAgICAgICAgc2NhbGVYOiBjcm93blNjYWxlLFxuICAgICAgICBzY2FsZVk6IGNyb3duU2NhbGUsXG4gICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGNhcmQuY29udGFpbmVyLFxuICAgICAgICBzY2FsZVg6IDEuMDcsXG4gICAgICAgIHNjYWxlWTogMS4wNyxcbiAgICAgICAgZHVyYXRpb246IDExMCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICB9KTtcblxuICAgICAgLy8gU3BhcmtsZSBidXJzdCAmIGZsb2F0aW5nIHNjb3JlXG4gICAgICB0aGlzLnNwYXJrbGVFbWl0dGVyLmV4cGxvZGUodGhpcy5zdHJlYWsgPj0gU1RSRUFLX0hBTE9fVEhSRVNIT0xEID8gMjAgOiAxMiwgY2FyZC5jb250YWluZXIueCwgY2FyZC5jb250YWluZXIueSAtIDEwKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIGNhcmQuY29udGFpbmVyLngsXG4gICAgICAgIGNhcmQuY29udGFpbmVyLnkgLSBjYXJkLmhlaWdodCAqIDAuNjUsXG4gICAgICAgIHN0cmVha0JvbnVzID4gMCA/IGArJHtwdHN9IFJveWFsIFN0cmVhayFgIDogYCske3B0c31gLFxuICAgICAgICAnI2ZmZTQ3YSdcbiAgICAgICk7XG5cbiAgICAgIHBsYXlTZngoJ3N0YW1wX2NvcnJlY3QnLCB7IGppdHRlcjogMC4wNCB9KTtcbiAgICAgIGlmICh0aGlzLnN0cmVhayA+PSBTVFJFQUtfSEFMT19USFJFU0hPTEQgJiYgdGhpcy5zdHJlYWsgJSAzID09PSAwKSB7XG4gICAgICAgIHRoaXMuaGFsb1B1bHNlID0gMTtcbiAgICAgICAgcGxheVNmeCgnc3RyZWFrX2hhbG8nLCB7IHZvbHVtZTogMC43MiB9KTtcbiAgICAgICAgdGhpcy5ib3VuY2VTY3JpYmUoKTtcbiAgICAgIH1cbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTUpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBPVkVSLUNBUElUQUxJWkVEIENPTU1PTiBOT1VOOiBSaW5nIEplc3RlcidzIEJlbGwgKyBwYXBlciBjcmlua2xlICsgZ2VudGxlIHRvb2x0aXAhXG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICB0aGlzLmRyYXdDYXJkUGxhdGUoY2FyZC5wbGF0ZSwgY2FyZC53aWR0aCwgY2FyZC5oZWlnaHQsICdqZXN0ZXInKTtcbiAgICAgIGNhcmQubGFiZWwuc2V0Q29sb3IoJyM3ZDFkMjknKTtcbiAgICAgIGNhcmQudGFnVGV4dC5zZXRUZXh0KCdTdGF5cyBMb3dlcmNhc2UnKS5zZXRDb2xvcignIzhhMjAyZCcpLnNldEFscGhhKDEpO1xuXG4gICAgICBjb25zdCBiZWxsU2NhbGUgPSB0aGlzLnZpZXdIIDwgNDYwID8gMC4xNyA6IDAuMjI7XG4gICAgICBjb25zdCBiZWxsID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGNhcmQud2lkdGggKiAwLjQyLCAtY2FyZC5oZWlnaHQgKiAwLjQ0LCAnamVzdGVyX2JlbGwnKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0U2NhbGUoYmVsbFNjYWxlKTtcbiAgICAgIGNhcmQuY29udGFpbmVyLmFkZChiZWxsKTtcbiAgICAgIGNhcmQuYmFkZ2VTcHJpdGUgPSBiZWxsO1xuXG4gICAgICAvLyBQbGF5ZnVsIGplc3RlcidzIGJlbGwgc2hha2VcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGJlbGwsXG4gICAgICAgIGFuZ2xlOiB7IGZyb206IC0yMiwgdG86IDIyIH0sXG4gICAgICAgIGR1cmF0aW9uOiA5MCxcbiAgICAgICAgcmVwZWF0OiA0LFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICBlYXNlOiAnU2luZS5lYXNlSW5PdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBiZWxsLnNldEFuZ2xlKDApLFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGNhcmQuY29udGFpbmVyLFxuICAgICAgICBhbmdsZTogeyBmcm9tOiAtMywgdG86IDMgfSxcbiAgICAgICAgZHVyYXRpb246IDc1LFxuICAgICAgICByZXBlYXQ6IDMsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGNhcmQuY29udGFpbmVyLnNldEFuZ2xlKDApLFxuICAgICAgfSk7XG5cbiAgICAgIHBsYXlTZngoJ2plc3Rlcl9iZWxsJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgICB0aGlzLmdhbWVFdmVudHMuZW1pdCgndG9vbHRpcCcsIHtcbiAgICAgICAga2luZDogJ2plc3RlcicsXG4gICAgICAgIHRleHQ6IGNhcmQucHJvbXB0LnJlYXNvbixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIHRoaXMuY2hlY2tSb3VuZENvbXBsZXRpb24oKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzb2x2ZVBhc3NlZENhcmQoY2FyZDogV29yZENhcmQpOiB2b2lkIHtcbiAgICBpZiAoY2FyZC5yZXNvbHZlZCkgcmV0dXJuO1xuICAgIGNhcmQucmVzb2x2ZWQgPSB0cnVlO1xuICAgIHRoaXMucmVzb2x2ZWRDb3VudCsrO1xuICAgIHRoaXMudG90YWxBdHRlbXB0ZWRJblJ1bisrO1xuXG4gICAgaWYgKCFjYXJkLnByb21wdC5zaG91bGRDYXBpdGFsaXplKSB7XG4gICAgICAvLyBDb3JyZWN0bHkgbGV0IGNvbW1vbiBub3VuIHBhc3MgbG93ZXJjYXNlIVxuICAgICAgdGhpcy5jb3JyZWN0Q291bnQrKztcbiAgICAgIHRoaXMudG90YWxDb3JyZWN0SW5SdW4rKztcbiAgICAgIHRoaXMuc3RyZWFrKys7XG4gICAgICBpZiAodGhpcy5zdHJlYWsgPiB0aGlzLmJlc3RTdHJlYWspIHtcbiAgICAgICAgdGhpcy5iZXN0U3RyZWFrID0gdGhpcy5zdHJlYWs7XG4gICAgICB9XG4gICAgICBjb25zdCBwdHMgPSA1MDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gcHRzO1xuXG4gICAgICB0aGlzLmRyYXdDYXJkUGxhdGUoY2FyZC5wbGF0ZSwgY2FyZC53aWR0aCwgY2FyZC5oZWlnaHQsICdwYXNzZWRfb2snKTtcbiAgICAgIGNhcmQudGFnVGV4dC5zZXRUZXh0KCdMb3dlcmNhc2UgXHUyNzEzJykuc2V0Q29sb3IoJyMxZTY2M2QnKS5zZXRBbHBoYSgxKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoY2FyZC5jb250YWluZXIueCwgY2FyZC5jb250YWluZXIueSAtIGNhcmQuaGVpZ2h0ICogMC41NSwgYCske3B0c31gLCAnI2E4ZjBjMCcpO1xuICAgICAgcGxheVNmeCgncGFnZV9jbGljaycsIHsgdm9sdW1lOiAwLjY1LCByYXRlOiAxLjE1IH0pO1xuXG4gICAgICBpZiAodGhpcy5zdHJlYWsgPj0gU1RSRUFLX0hBTE9fVEhSRVNIT0xEICYmIHRoaXMuc3RyZWFrICUgMyA9PT0gMCkge1xuICAgICAgICB0aGlzLmhhbG9QdWxzZSA9IDE7XG4gICAgICAgIHBsYXlTZngoJ3N0cmVha19oYWxvJywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gICAgICAgIHRoaXMuYm91bmNlU2NyaWJlKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIE1pc3NlZCBhIHdvcmQgdGhhdCBuZWVkZWQgY2FwaXRhbGl6YXRpb24gXHUyMDE0IGdlbnRsZSBsZWFybmluZyBjdWVcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuZHJhd0NhcmRQbGF0ZShjYXJkLnBsYXRlLCBjYXJkLndpZHRoLCBjYXJkLmhlaWdodCwgJ21pc3NlZCcpO1xuICAgICAgY2FyZC5sYWJlbC5zZXRUZXh0KGNhcmQucHJvbXB0LmNhcGl0YWxpemVkKS5zZXRDb2xvcignIzIzNDc3NScpO1xuICAgICAgY2FyZC50YWdUZXh0LnNldFRleHQoJ05lZWRlZCBDYXBpdGFsJykuc2V0Q29sb3IoJyMyYzU1OGEnKS5zZXRBbHBoYSgxKTtcblxuICAgICAgcGxheVNmeCgnbWlzc2VkX2NoaW1lJywgeyB2b2x1bWU6IDAuNzIgfSk7XG4gICAgICB0aGlzLmdhbWVFdmVudHMuZW1pdCgndG9vbHRpcCcsIHtcbiAgICAgICAga2luZDogJ21pc3NlZCcsXG4gICAgICAgIHRleHQ6IGNhcmQucHJvbXB0LnJlYXNvbixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIHRoaXMuY2hlY2tSb3VuZENvbXBsZXRpb24oKTtcbiAgfVxuXG4gIHByaXZhdGUgYm91bmNlU2NyaWJlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5yb3lhbFNjcmliZS52aXNpYmxlKSByZXR1cm47XG4gICAgY29uc3QgYmFzZVkgPSB0aGlzLnZpZXdIICsgNDtcbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5yb3lhbFNjcmliZSk7XG4gICAgdGhpcy5yb3lhbFNjcmliZS55ID0gYmFzZVk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMucm95YWxTY3JpYmUsXG4gICAgICB5OiBiYXNlWSAtIDE0LFxuICAgICAgZHVyYXRpb246IDE0MCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdNZWRpZXZhbFNoYXJwLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiB0aGlzLnZpZXdIIDwgNDYwID8gJzE4cHgnIDogJzIycHgnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzI2MTIwOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDI0KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0eHQsXG4gICAgICB5OiB5IC0gNDIsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA4MjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0eHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja1JvdW5kQ29tcGxldGlvbigpOiB2b2lkIHtcbiAgICBjb25zdCBjZmcgPSBST1VORFNbdGhpcy5yb3VuZEluZGV4XTtcbiAgICBpZiAodGhpcy5yZXNvbHZlZENvdW50ID49IGNmZy53b3Jkcy5sZW5ndGggJiYgdGhpcy5yb3VuZEVuZERlbGF5IDwgMCkge1xuICAgICAgdGhpcy5yb3VuZEVuZERlbGF5ID0gMS4xOyAvLyBCcmllZiBjZWxlYnJhdG9yeSBnbGlkZSBiZWZvcmUgZGVjcmVlIHN1bW1hcnlcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFJvdW5kKCk6IHZvaWQge1xuICAgIGNvbnN0IGNmZyA9IFJPVU5EU1t0aGlzLnJvdW5kSW5kZXhdO1xuICAgIGNvbnN0IGlzRmluYWwgPSB0aGlzLnJvdW5kSW5kZXggPj0gUk9VTkRTLmxlbmd0aCAtIDE7XG4gICAgY29uc3QgYWNjdXJhY3kgPVxuICAgICAgY2ZnLndvcmRzLmxlbmd0aCA+IDAgPyBNYXRoLnJvdW5kKCh0aGlzLmNvcnJlY3RDb3VudCAvIGNmZy53b3Jkcy5sZW5ndGgpICogMTAwKSA6IDEwMDtcblxuICAgIHRoaXMuc2NyZWVuTW9kZSA9IGlzRmluYWwgPyAnZ2FtZW92ZXInIDogJ3JvdW5kX3N1bW1hcnknO1xuICAgIHBsYXlTZngoJ3JvdW5kX2ZhbmZhcmUnLCB7IHZvbHVtZTogMC44NSB9KTtcblxuICAgIHRoaXMuZ2FtZUV2ZW50cy5lbWl0KCdyb3VuZENvbXBsZXRlJywge1xuICAgICAgcm91bmRJbmRleDogdGhpcy5yb3VuZEluZGV4LFxuICAgICAgdG90YWxSb3VuZHM6IFJPVU5EUy5sZW5ndGgsXG4gICAgICByb3VuZFRpdGxlOiBjZmcudGl0bGUsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGFjY3VyYWN5LFxuICAgICAgYmVzdFN0cmVhazogdGhpcy5iZXN0U3RyZWFrLFxuICAgICAgY29ycmVjdENvdW50OiB0aGlzLmNvcnJlY3RDb3VudCxcbiAgICAgIHRvdGFsQ291bnQ6IGNmZy53b3Jkcy5sZW5ndGgsXG4gICAgICBpc0ZpbmFsLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBsZXQgc3RhbXBQcmVzc2VkID0gZmFsc2U7XG4gICAgbGV0IHN0YXJ0UHJlc3NlZCA9IGZhbHNlO1xuICAgIGZvciAoY29uc3QgcGFkIG9mIHBhZHMpIHtcbiAgICAgIGlmICghcGFkKSBjb250aW51ZTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCkgc3RhbXBQcmVzc2VkID0gdHJ1ZTtcbiAgICAgIGlmIChwYWQuYnV0dG9uc1s5XT8ucHJlc3NlZCkgc3RhcnRQcmVzc2VkID0gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAoc3RhbXBQcmVzc2VkICYmICF0aGlzLnByZXZHYW1lcGFkU3RhbXApIHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5zdGFtcEdhdGUoKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHN0YXJ0UHJlc3NlZCAmJiAhdGhpcy5wcmV2R2FtZXBhZFN0YXJ0KSB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5Nb2RlID09PSAndGl0bGUnIHx8IHRoaXMuc2NyZWVuTW9kZSA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICdyb3VuZF9zdW1tYXJ5Jykge1xuICAgICAgICB0aGlzLnN0YXJ0TmV4dFJvdW5kKCk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMucHJldkdhbWVwYWRTdGFtcCA9IHN0YW1wUHJlc3NlZDtcbiAgICB0aGlzLnByZXZHYW1lcGFkU3RhcnQgPSBzdGFydFByZXNzZWQ7XG4gIH1cblxuICBvdmVycmlkZSB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkVGltZSArPSBkdDtcbiAgICBpZiAodGhpcy5oYWxvUHVsc2UgPiAwKSB7XG4gICAgICB0aGlzLmhhbG9QdWxzZSA9IE1hdGgubWF4KDAsIHRoaXMuaGFsb1B1bHNlIC0gZHQgKiAxLjgpO1xuICAgIH1cblxuICAgIC8vIEdlbnRsZSBpZGxlIGJvYiBvZiB0aGUgZ29sZGVuIHN0YW1wIHdoZW4gaG92ZXJpbmdcbiAgICBpZiAoIXRoaXMuc3RhbXBCdXN5KSB7XG4gICAgICB0aGlzLmdvbGRlblN0YW1wLnggPSB0aGlzLnN0YW1wUmVzdFg7XG4gICAgICB0aGlzLmdvbGRlblN0YW1wLnkgPSB0aGlzLnN0YW1wUmVzdFkgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMy4xKSAqIDU7XG4gICAgfVxuXG4gICAgLy8gQW1iaWVudCBnZW50bGUgcGFyY2htZW50IHNjcm9sbCBvbiB0aXRsZSAvIHN1bW1hcnkgc2NyZWVuc1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5wYXJjaG1lbnRTY3JvbGwudGlsZVBvc2l0aW9uWCArPSAyNCAqIGR0O1xuICAgICAgdGhpcy5kcmF3R2F0ZUFuZEhhbG8oKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBjZmcgPSBST1VORFNbdGhpcy5yb3VuZEluZGV4XTtcbiAgICBjb25zdCBzY3JvbGxQeFBlclNlYyA9IGNmZy5zY3JvbGxTcGVlZCAqIHRoaXMuc3BlZWRTY2FsZTtcbiAgICBjb25zdCBkeCA9IHNjcm9sbFB4UGVyU2VjICogZHQ7XG5cbiAgICAvLyBSb2xsIHRoZSBzZWFtbGVzcyBwYXJjaG1lbnQgc2Nyb2xsIGZyb20gcmlnaHQgdG8gbGVmdFxuICAgIHRoaXMucGFyY2htZW50U2Nyb2xsLnRpbGVQb3NpdGlvblggKz0gZHggLyB0aGlzLnBhcmNobWVudFNjcm9sbC50aWxlU2NhbGVYO1xuXG4gICAgLy8gU3Bhd24gdXBjb21pbmcgd29yZHMgd2l0aCBjb25zaXN0ZW50IHNwYWNpbmdcbiAgICBpZiAodGhpcy5wZW5kaW5nUHJvbXB0cy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLnNwYXduVGltZXJQeCArPSBkeDtcbiAgICAgIGNvbnN0IG5lZWRlZFNwYWNpbmcgPSBjZmcuc3Bhd25TcGFjaW5nICogdGhpcy5zcGVlZFNjYWxlO1xuICAgICAgaWYgKHRoaXMuc3Bhd25UaW1lclB4ID49IG5lZWRlZFNwYWNpbmcpIHtcbiAgICAgICAgdGhpcy5zcGF3blRpbWVyUHggLT0gbmVlZGVkU3BhY2luZztcbiAgICAgICAgY29uc3QgbmV4dFByb21wdCA9IHRoaXMucGVuZGluZ1Byb21wdHMuc2hpZnQoKSE7XG4gICAgICAgIHRoaXMuc3Bhd25Xb3JkQ2FyZChuZXh0UHJvbXB0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBZHZhbmNlIGNhcmRzIGFsb25nIHRoZSBzY3JvbGxcbiAgICBjb25zdCBwYXNzVGhyZXNob2xkWCA9IHRoaXMuZ2F0ZVggLSB0aGlzLmdhdGVIYWxmVyAtIDE4O1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNhcmRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjYXJkID0gdGhpcy5jYXJkc1tpXTtcbiAgICAgIGNhcmQuY29udGFpbmVyLnggLT0gZHg7XG5cbiAgICAgIGlmICghY2FyZC5yZXNvbHZlZCAmJiBjYXJkLmNvbnRhaW5lci54ICsgY2FyZC53aWR0aCAqIDAuMzUgPCBwYXNzVGhyZXNob2xkWCkge1xuICAgICAgICB0aGlzLnJlc29sdmVQYXNzZWRDYXJkKGNhcmQpO1xuICAgICAgfVxuXG4gICAgICBpZiAoY2FyZC5jb250YWluZXIueCA8IC1jYXJkLndpZHRoIC0gODApIHtcbiAgICAgICAgY2FyZC5jb250YWluZXIuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLmNhcmRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZ2F0ZSBoaWdobGlnaHQgYW5kIGdvbGRlbiBoYWxvXG4gICAgdGhpcy5kcmF3R2F0ZUFuZEhhbG8oKTtcblxuICAgIC8vIEZpbmlzaCByb3VuZCBhZnRlciBzaG9ydCBjZWxlYnJhdG9yeSBnbGlkZVxuICAgIGlmICh0aGlzLnJvdW5kRW5kRGVsYXkgPj0gMCkge1xuICAgICAgdGhpcy5yb3VuZEVuZERlbGF5IC09IGR0O1xuICAgICAgaWYgKHRoaXMucm91bmRFbmREZWxheSA8PSAwKSB7XG4gICAgICAgIHRoaXMucm91bmRFbmREZWxheSA9IC0xO1xuICAgICAgICB0aGlzLmZpbmlzaFJvdW5kKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgZ2V0QWN0aXZlV29yZENvdW50KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuY2FyZHMubGVuZ3RoO1xuICB9XG5cbiAgZ2V0R2F0ZVBvc2l0aW9uKCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHsgeDogdGhpcy5nYXRlWCwgeTogdGhpcy5zY3JvbGxZIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgdHlwZSB7IFJvdW5kQ29uZmlnIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUk9VTkRTOiBSb3VuZENvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgdGl0bGU6ICdOYW1lcyAmIERheXMnLFxuICAgIHN1YnRpdGxlOiAnQ3Jvd24gbmFtZXMgb2YgcGVvcGxlLCBwZXRzLCBjaXRpZXMsIGFuZCBkYXlzIG9mIHRoZSB3ZWVrIScsXG4gICAgc2Nyb2xsU3BlZWQ6IDEwOCxcbiAgICBzcGF3blNwYWNpbmc6IDQzMCxcbiAgICB3b3JkczogW1xuICAgICAge1xuICAgICAgICByYXc6ICdzYXJhaCcsXG4gICAgICAgIGNhcGl0YWxpemVkOiAnU2FyYWgnLFxuICAgICAgICBzaG91bGRDYXBpdGFsaXplOiB0cnVlLFxuICAgICAgICBjYXRlZ29yeTogJ1Byb3BlciBOb3VuJyxcbiAgICAgICAgcmVhc29uOiBcIidTYXJhaCcgaXMgYSBwZXJzb24ncyBuYW1lLCBzbyBpdCBlYXJucyBhIGNhcGl0YWwgbGV0dGVyIVwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcmF3OiAnbXkgZG9nJyxcbiAgICAgICAgY2FwaXRhbGl6ZWQ6ICdteSBkb2cnLFxuICAgICAgICBzaG91bGRDYXBpdGFsaXplOiBmYWxzZSxcbiAgICAgICAgY2F0ZWdvcnk6ICdDb21tb24gTm91bicsXG4gICAgICAgIHJlYXNvbjogXCInbXkgZG9nJyBpcyBhIGNvbW1vbiBub3VuLCBub3QgYSBzcGVjaWZpYyBwZXQncyBuYW1lIVwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcmF3OiAndHVlc2RheScsXG4gICAgICAgIGNhcGl0YWxpemVkOiAnVHVlc2RheScsXG4gICAgICAgIHNob3VsZENhcGl0YWxpemU6IHRydWUsXG4gICAgICAgIGNhdGVnb3J5OiAnRGF5IC8gTW9udGgnLFxuICAgICAgICByZWFzb246IFwiRGF5cyBvZiB0aGUgd2VlayBsaWtlICdUdWVzZGF5JyBhbHdheXMgc3RhcnQgd2l0aCBhIGNhcGl0YWwhXCIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICByYXc6ICdhIGJvb2snLFxuICAgICAgICBjYXBpdGFsaXplZDogJ2EgYm9vaycsXG4gICAgICAgIHNob3VsZENhcGl0YWxpemU6IGZhbHNlLFxuICAgICAgICBjYXRlZ29yeTogJ0NvbW1vbiBOb3VuJyxcbiAgICAgICAgcmVhc29uOiBcIidhIGJvb2snIGlzIGEgZ2VuZXJhbCB0aGluZywgbm90IGEgc3BlY2lmaWMgYm9vayB0aXRsZSFcIixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHJhdzogJ21heCcsXG4gICAgICAgIGNhcGl0YWxpemVkOiAnTWF4JyxcbiAgICAgICAgc2hvdWxkQ2FwaXRhbGl6ZTogdHJ1ZSxcbiAgICAgICAgY2F0ZWdvcnk6ICdQcm9wZXIgTm91bicsXG4gICAgICAgIHJlYXNvbjogXCInTWF4JyBpcyBhIHNwZWNpZmljIG5hbWUsIHNvIGl0IG5lZWRzIGEgcm95YWwgY2FwaXRhbCFcIixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHJhdzogJ3RoZSBjaXR5JyxcbiAgICAgICAgY2FwaXRhbGl6ZWQ6ICd0aGUgY2l0eScsXG4gICAgICAgIHNob3VsZENhcGl0YWxpemU6IGZhbHNlLFxuICAgICAgICBjYXRlZ29yeTogJ0NvbW1vbiBOb3VuJyxcbiAgICAgICAgcmVhc29uOiBcIid0aGUgY2l0eScgaXMgYSBjb21tb24gbm91biwgbm90IGEgc3BlY2lmaWMgY2l0eSdzIG5hbWUhXCIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICByYXc6ICdmcmlkYXknLFxuICAgICAgICBjYXBpdGFsaXplZDogJ0ZyaWRheScsXG4gICAgICAgIHNob3VsZENhcGl0YWxpemU6IHRydWUsXG4gICAgICAgIGNhdGVnb3J5OiAnRGF5IC8gTW9udGgnLFxuICAgICAgICByZWFzb246IFwiRGF5cyBvZiB0aGUgd2VlayBsaWtlICdGcmlkYXknIGFyZSBhbHdheXMgY2FwaXRhbGl6ZWQhXCIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICByYXc6ICdtci4gb2FrJyxcbiAgICAgICAgY2FwaXRhbGl6ZWQ6ICdNci4gT2FrJyxcbiAgICAgICAgc2hvdWxkQ2FwaXRhbGl6ZTogdHJ1ZSxcbiAgICAgICAgY2F0ZWdvcnk6ICdQcm9wZXIgTm91bicsXG4gICAgICAgIHJlYXNvbjogXCJUaXRsZXMgbGlrZSAnTXIuJyBhbmQgbmFtZXMgbGlrZSAnT2FrJyBib3RoIGdldCBjYXBpdGFscyFcIixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHJhdzogJ2FwcGxlcycsXG4gICAgICAgIGNhcGl0YWxpemVkOiAnYXBwbGVzJyxcbiAgICAgICAgc2hvdWxkQ2FwaXRhbGl6ZTogZmFsc2UsXG4gICAgICAgIGNhdGVnb3J5OiAnQ29tbW9uIE5vdW4nLFxuICAgICAgICByZWFzb246IFwiJ2FwcGxlcycgaXMgYSBjb21tb24gbm91biBmb3IgYSBmcnVpdCwgc28gaXQgc3RheXMgbG93ZXJjYXNlIVwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcmF3OiAnbG9uZG9uJyxcbiAgICAgICAgY2FwaXRhbGl6ZWQ6ICdMb25kb24nLFxuICAgICAgICBzaG91bGRDYXBpdGFsaXplOiB0cnVlLFxuICAgICAgICBjYXRlZ29yeTogJ1Byb3BlciBOb3VuJyxcbiAgICAgICAgcmVhc29uOiBcIlNwZWNpZmljIGNpdHkgbmFtZXMgbGlrZSAnTG9uZG9uJyBhbHdheXMgZ2V0IGEgY2FwaXRhbCBsZXR0ZXIhXCIsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICB0aXRsZTogJ0hvbGlkYXlzICYgTW9udGhzJyxcbiAgICBzdWJ0aXRsZTogJ1N0YW1wIG1vbnRocywgaG9saWRheXMsIGFuZCBwbGFjZXMgXHUyMDE0IGxldCBzZWFzb25zICYgY29tbW9uIG5vdW5zIHBhc3MhJyxcbiAgICBzY3JvbGxTcGVlZDogMTIyLFxuICAgIHNwYXduU3BhY2luZzogNDE1LFxuICAgIHdvcmRzOiBbXG4gICAgICB7XG4gICAgICAgIHJhdzogJ2RlY2VtYmVyJyxcbiAgICAgICAgY2FwaXRhbGl6ZWQ6ICdEZWNlbWJlcicsXG4gICAgICAgIHNob3VsZENhcGl0YWxpemU6IHRydWUsXG4gICAgICAgIGNhdGVnb3J5OiAnRGF5IC8gTW9udGgnLFxuICAgICAgICByZWFzb246IFwiTW9udGhzIG9mIHRoZSB5ZWFyIGxpa2UgJ0RlY2VtYmVyJyBhbHdheXMgZ2V0IGEgY2FwaXRhbCFcIixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHJhdzogJ3dpbnRlcicsXG4gICAgICAgIGNhcGl0YWxpemVkOiAnd2ludGVyJyxcbiAgICAgICAgc2hvdWxkQ2FwaXRhbGl6ZTogZmFsc2UsXG4gICAgICAgIGNhdGVnb3J5OiAnQ29tbW9uIE5vdW4nLFxuICAgICAgICByZWFzb246IFwiU2Vhc29ucyBsaWtlICd3aW50ZXInIHN0YXkgbG93ZXJjYXNlLCB1bmxpa2UgbW9udGhzIVwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcmF3OiAndGhhbmtzZ2l2aW5nJyxcbiAgICAgICAgY2FwaXRhbGl6ZWQ6ICdUaGFua3NnaXZpbmcnLFxuICAgICAgICBzaG91bGRDYXBpdGFsaXplOiB0cnVlLFxuICAgICAgICBjYXRlZ29yeTogJ0hvbGlkYXknLFxuICAgICAgICByZWFzb246IFwiSG9saWRheXMgbGlrZSAnVGhhbmtzZ2l2aW5nJyBhbHdheXMgc3RhcnQgd2l0aCBhIGNhcGl0YWwhXCIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICByYXc6ICdiaXJ0aGRheScsXG4gICAgICAgIGNhcGl0YWxpemVkOiAnYmlydGhkYXknLFxuICAgICAgICBzaG91bGRDYXBpdGFsaXplOiBmYWxzZSxcbiAgICAgICAgY2F0ZWdvcnk6ICdDb21tb24gTm91bicsXG4gICAgICAgIHJlYXNvbjogXCInYmlydGhkYXknIGlzIGFuIGV2ZXJ5ZGF5IGV2ZW50LCBub3QgYW4gb2ZmaWNpYWwgaG9saWRheSFcIixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHJhdzogJ3BhcmlzJyxcbiAgICAgICAgY2FwaXRhbGl6ZWQ6ICdQYXJpcycsXG4gICAgICAgIHNob3VsZENhcGl0YWxpemU6IHRydWUsXG4gICAgICAgIGNhdGVnb3J5OiAnUHJvcGVyIE5vdW4nLFxuICAgICAgICByZWFzb246IFwiJ1BhcmlzJyBpcyB0aGUgbmFtZSBvZiBhIHNwZWNpZmljIGNpdHksIHNvIGl0IGdldHMgYSBjYXBpdGFsIVwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcmF3OiAndGhlIGxpYnJhcnknLFxuICAgICAgICBjYXBpdGFsaXplZDogJ3RoZSBsaWJyYXJ5JyxcbiAgICAgICAgc2hvdWxkQ2FwaXRhbGl6ZTogZmFsc2UsXG4gICAgICAgIGNhdGVnb3J5OiAnQ29tbW9uIE5vdW4nLFxuICAgICAgICByZWFzb246IFwiJ3RoZSBsaWJyYXJ5JyBpcyBhIGdlbmVyYWwgcGxhY2UsIG5vdCBhIHNwZWNpZmljIG5hbWVkIGJ1aWxkaW5nIVwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcmF3OiBcIm5ldyB5ZWFyJ3MgZGF5XCIsXG4gICAgICAgIGNhcGl0YWxpemVkOiBcIk5ldyBZZWFyJ3MgRGF5XCIsXG4gICAgICAgIHNob3VsZENhcGl0YWxpemU6IHRydWUsXG4gICAgICAgIGNhdGVnb3J5OiAnSG9saWRheScsXG4gICAgICAgIHJlYXNvbjogXCJIb2xpZGF5IG5hbWVzIGxpa2UgJ05ldyBZZWFyJ3MgRGF5JyBlYXJuIGNhcGl0YWwgbGV0dGVycyFcIixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHJhdzogJ2FwcmlsJyxcbiAgICAgICAgY2FwaXRhbGl6ZWQ6ICdBcHJpbCcsXG4gICAgICAgIHNob3VsZENhcGl0YWxpemU6IHRydWUsXG4gICAgICAgIGNhdGVnb3J5OiAnRGF5IC8gTW9udGgnLFxuICAgICAgICByZWFzb246IFwiTW9udGhzIGxpa2UgJ0FwcmlsJyBhbHdheXMgYmVnaW4gd2l0aCBhIGNhcGl0YWwgbGV0dGVyIVwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcmF3OiAnaGFwcHknLFxuICAgICAgICBjYXBpdGFsaXplZDogJ2hhcHB5JyxcbiAgICAgICAgc2hvdWxkQ2FwaXRhbGl6ZTogZmFsc2UsXG4gICAgICAgIGNhdGVnb3J5OiAnQ29tbW9uIE5vdW4nLFxuICAgICAgICByZWFzb246IFwiJ2hhcHB5JyBpcyBhIGRlc2NyaWJpbmcgd29yZCwgc28gaXQgc3RheXMgbG93ZXJjYXNlIVwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcmF3OiAnaGFsbG93ZWVuJyxcbiAgICAgICAgY2FwaXRhbGl6ZWQ6ICdIYWxsb3dlZW4nLFxuICAgICAgICBzaG91bGRDYXBpdGFsaXplOiB0cnVlLFxuICAgICAgICBjYXRlZ29yeTogJ0hvbGlkYXknLFxuICAgICAgICByZWFzb246IFwiSG9saWRheXMgbGlrZSAnSGFsbG93ZWVuJyBhcmUgcHJvcGVyIG5vdW5zIGFuZCBnZXQgY2FwaXRhbHMhXCIsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICB0aXRsZTogJ1RpdGxlcyAmIExhbmRtYXJrcycsXG4gICAgc3VidGl0bGU6ICdDcm93biBjbGFzc2ljIGJvb2sgdGl0bGVzIGFuZCBmYW1vdXMgZ2VvZ3JhcGhpYyBsYW5kbWFya3MhJyxcbiAgICBzY3JvbGxTcGVlZDogMTMyLFxuICAgIHNwYXduU3BhY2luZzogNDMwLFxuICAgIHdvcmRzOiBbXG4gICAgICB7XG4gICAgICAgIHJhdzogJ2dyYW5kIGNhbnlvbicsXG4gICAgICAgIGNhcGl0YWxpemVkOiAnR3JhbmQgQ2FueW9uJyxcbiAgICAgICAgc2hvdWxkQ2FwaXRhbGl6ZTogdHJ1ZSxcbiAgICAgICAgY2F0ZWdvcnk6ICdHZW9ncmFwaGljIE5hbWUnLFxuICAgICAgICByZWFzb246IFwiU3BlY2lmaWMgbGFuZG1hcmtzIGxpa2UgJ0dyYW5kIENhbnlvbicgZWFybiBjYXBpdGFsIGxldHRlcnMhXCIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICByYXc6ICd0aGUgbW91bnRhaW4nLFxuICAgICAgICBjYXBpdGFsaXplZDogJ3RoZSBtb3VudGFpbicsXG4gICAgICAgIHNob3VsZENhcGl0YWxpemU6IGZhbHNlLFxuICAgICAgICBjYXRlZ29yeTogJ0NvbW1vbiBOb3VuJyxcbiAgICAgICAgcmVhc29uOiBcIid0aGUgbW91bnRhaW4nIGlzIGEgY29tbW9uIG5vdW4sIG5vdCBhIHNwZWNpZmljIG5hbWVkIHBlYWshXCIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICByYXc6ICd0cmVhc3VyZSBpc2xhbmQnLFxuICAgICAgICBjYXBpdGFsaXplZDogJ1RyZWFzdXJlIElzbGFuZCcsXG4gICAgICAgIHNob3VsZENhcGl0YWxpemU6IHRydWUsXG4gICAgICAgIGNhdGVnb3J5OiAnQm9vayBUaXRsZScsXG4gICAgICAgIHJlYXNvbjogXCJCb29rIHRpdGxlcyBsaWtlICdUcmVhc3VyZSBJc2xhbmQnIGNhcGl0YWxpemUgaW1wb3J0YW50IHdvcmRzIVwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcmF3OiAnYSByaXZlcicsXG4gICAgICAgIGNhcGl0YWxpemVkOiAnYSByaXZlcicsXG4gICAgICAgIHNob3VsZENhcGl0YWxpemU6IGZhbHNlLFxuICAgICAgICBjYXRlZ29yeTogJ0NvbW1vbiBOb3VuJyxcbiAgICAgICAgcmVhc29uOiBcIidhIHJpdmVyJyBpcyBhIGNvbW1vbiBub3VuLCBub3QgYSBzcGVjaWZpYyByaXZlcidzIG5hbWUhXCIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICByYXc6ICdtb3VudCBldmVyZXN0JyxcbiAgICAgICAgY2FwaXRhbGl6ZWQ6ICdNb3VudCBFdmVyZXN0JyxcbiAgICAgICAgc2hvdWxkQ2FwaXRhbGl6ZTogdHJ1ZSxcbiAgICAgICAgY2F0ZWdvcnk6ICdHZW9ncmFwaGljIE5hbWUnLFxuICAgICAgICByZWFzb246IFwiTmFtZWQgbW91bnRhaW5zIGxpa2UgJ01vdW50IEV2ZXJlc3QnIGFsd2F5cyBnZXQgY2FwaXRhbHMhXCIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICByYXc6ICd0aGUgdmVsdmV0ZWVuIHJhYmJpdCcsXG4gICAgICAgIGNhcGl0YWxpemVkOiAnVGhlIFZlbHZldGVlbiBSYWJiaXQnLFxuICAgICAgICBzaG91bGRDYXBpdGFsaXplOiB0cnVlLFxuICAgICAgICBjYXRlZ29yeTogJ0Jvb2sgVGl0bGUnLFxuICAgICAgICByZWFzb246IFwiU3RvcnkgdGl0bGVzIGxpa2UgJ1RoZSBWZWx2ZXRlZW4gUmFiYml0JyBlYXJuIGNhcGl0YWwgbGV0dGVycyFcIixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHJhdzogJ3RoZSBvY2VhbicsXG4gICAgICAgIGNhcGl0YWxpemVkOiAndGhlIG9jZWFuJyxcbiAgICAgICAgc2hvdWxkQ2FwaXRhbGl6ZTogZmFsc2UsXG4gICAgICAgIGNhdGVnb3J5OiAnQ29tbW9uIE5vdW4nLFxuICAgICAgICByZWFzb246IFwiJ3RoZSBvY2Vhbicgc3RheXMgbG93ZXJjYXNlIHVubGVzcyB5b3UgbmFtZSB3aGljaCBvY2VhbiFcIixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHJhdzogJ25pbGUgcml2ZXInLFxuICAgICAgICBjYXBpdGFsaXplZDogJ05pbGUgUml2ZXInLFxuICAgICAgICBzaG91bGRDYXBpdGFsaXplOiB0cnVlLFxuICAgICAgICBjYXRlZ29yeTogJ0dlb2dyYXBoaWMgTmFtZScsXG4gICAgICAgIHJlYXNvbjogXCJOYW1lZCByaXZlcnMgbGlrZSAnTmlsZSBSaXZlcicgYXJlIHByb3BlciBnZW9ncmFwaGljIG5hbWVzIVwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcmF3OiBcImNoYXJsb3R0ZSdzIHdlYlwiLFxuICAgICAgICBjYXBpdGFsaXplZDogXCJDaGFybG90dGUncyBXZWJcIixcbiAgICAgICAgc2hvdWxkQ2FwaXRhbGl6ZTogdHJ1ZSxcbiAgICAgICAgY2F0ZWdvcnk6ICdCb29rIFRpdGxlJyxcbiAgICAgICAgcmVhc29uOiBcIkJvb2sgdGl0bGVzIGxpa2UgJ0NoYXJsb3R0ZSdzIFdlYicgYWx3YXlzIGdldCBjYXBpdGFsIGxldHRlcnMhXCIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICByYXc6ICdwYWNpZmljIG9jZWFuJyxcbiAgICAgICAgY2FwaXRhbGl6ZWQ6ICdQYWNpZmljIE9jZWFuJyxcbiAgICAgICAgc2hvdWxkQ2FwaXRhbGl6ZTogdHJ1ZSxcbiAgICAgICAgY2F0ZWdvcnk6ICdHZW9ncmFwaGljIE5hbWUnLFxuICAgICAgICByZWFzb246IFwiU3BlY2lmaWMgb2NlYW5zIGxpa2UgJ1BhY2lmaWMgT2NlYW4nIGFyZSBjYXBpdGFsaXplZCFcIixcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIHRpdGxlOiAnR3JhbmQgUHJvY2xhbWF0aW9uJyxcbiAgICBzdWJ0aXRsZTogJ01hc3RlciBhbGwgY2FwaXRhbGl6YXRpb24gcnVsZXMgaW4gdGhlIGZpbmFsIHJveWFsIGRlY3JlZSEnLFxuICAgIHNjcm9sbFNwZWVkOiAxNDQsXG4gICAgc3Bhd25TcGFjaW5nOiA0MjAsXG4gICAgd29yZHM6IFtcbiAgICAgIHtcbiAgICAgICAgcmF3OiAnZHIuIGNoZW4nLFxuICAgICAgICBjYXBpdGFsaXplZDogJ0RyLiBDaGVuJyxcbiAgICAgICAgc2hvdWxkQ2FwaXRhbGl6ZTogdHJ1ZSxcbiAgICAgICAgY2F0ZWdvcnk6ICdQcm9wZXIgTm91bicsXG4gICAgICAgIHJlYXNvbjogXCJUaXRsZXMgbGlrZSAnRHIuJyBhbmQgbmFtZXMgbGlrZSAnQ2hlbicgZWFybiBjYXBpdGFsIGxldHRlcnMhXCIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICByYXc6ICdteSB0ZWFjaGVyJyxcbiAgICAgICAgY2FwaXRhbGl6ZWQ6ICdteSB0ZWFjaGVyJyxcbiAgICAgICAgc2hvdWxkQ2FwaXRhbGl6ZTogZmFsc2UsXG4gICAgICAgIGNhdGVnb3J5OiAnQ29tbW9uIE5vdW4nLFxuICAgICAgICByZWFzb246IFwiJ215IHRlYWNoZXInIGlzIGEgY29tbW9uIG5vdW4sIG5vdCBhIHBlcnNvbidzIHNwZWNpZmljIG5hbWUhXCIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICByYXc6IFwidmFsZW50aW5lJ3MgZGF5XCIsXG4gICAgICAgIGNhcGl0YWxpemVkOiBcIlZhbGVudGluZSdzIERheVwiLFxuICAgICAgICBzaG91bGRDYXBpdGFsaXplOiB0cnVlLFxuICAgICAgICBjYXRlZ29yeTogJ0hvbGlkYXknLFxuICAgICAgICByZWFzb246IFwiSG9saWRheXMgbGlrZSAnVmFsZW50aW5lJ3MgRGF5JyBhbHdheXMgZ2V0IGNhcGl0YWwgbGV0dGVycyFcIixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHJhdzogJ3RoZSBqdW5nbGUgYm9vaycsXG4gICAgICAgIGNhcGl0YWxpemVkOiAnVGhlIEp1bmdsZSBCb29rJyxcbiAgICAgICAgc2hvdWxkQ2FwaXRhbGl6ZTogdHJ1ZSxcbiAgICAgICAgY2F0ZWdvcnk6ICdCb29rIFRpdGxlJyxcbiAgICAgICAgcmVhc29uOiBcIkJvb2sgdGl0bGVzIGxpa2UgJ1RoZSBKdW5nbGUgQm9vaycgY2FwaXRhbGl6ZSBtYWluIHdvcmRzIVwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcmF3OiAnc3VtbWVyJyxcbiAgICAgICAgY2FwaXRhbGl6ZWQ6ICdzdW1tZXInLFxuICAgICAgICBzaG91bGRDYXBpdGFsaXplOiBmYWxzZSxcbiAgICAgICAgY2F0ZWdvcnk6ICdDb21tb24gTm91bicsXG4gICAgICAgIHJlYXNvbjogXCJTZWFzb25zIGxpa2UgJ3N1bW1lcicgc3RheSBsb3dlcmNhc2UhXCIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICByYXc6ICdhbWF6b24gcml2ZXInLFxuICAgICAgICBjYXBpdGFsaXplZDogJ0FtYXpvbiBSaXZlcicsXG4gICAgICAgIHNob3VsZENhcGl0YWxpemU6IHRydWUsXG4gICAgICAgIGNhdGVnb3J5OiAnR2VvZ3JhcGhpYyBOYW1lJyxcbiAgICAgICAgcmVhc29uOiBcIidBbWF6b24gUml2ZXInIGlzIGEgc3BlY2lmaWMgZ2VvZ3JhcGhpYyBuYW1lLCBzbyBjYXBpdGFsaXplIGl0IVwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcmF3OiAnd2VkbmVzZGF5JyxcbiAgICAgICAgY2FwaXRhbGl6ZWQ6ICdXZWRuZXNkYXknLFxuICAgICAgICBzaG91bGRDYXBpdGFsaXplOiB0cnVlLFxuICAgICAgICBjYXRlZ29yeTogJ0RheSAvIE1vbnRoJyxcbiAgICAgICAgcmVhc29uOiBcIkRheXMgb2YgdGhlIHdlZWsgbGlrZSAnV2VkbmVzZGF5JyBhbHdheXMgc3RhcnQgd2l0aCBhIGNhcGl0YWwhXCIsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICByYXc6ICd0aGUgY2FzdGxlJyxcbiAgICAgICAgY2FwaXRhbGl6ZWQ6ICd0aGUgY2FzdGxlJyxcbiAgICAgICAgc2hvdWxkQ2FwaXRhbGl6ZTogZmFsc2UsXG4gICAgICAgIGNhdGVnb3J5OiAnQ29tbW9uIE5vdW4nLFxuICAgICAgICByZWFzb246IFwiJ3RoZSBjYXN0bGUnIGlzIGEgY29tbW9uIG5vdW4sIG5vdCBhIHNwZWNpZmljIG5hbWVkIGxhbmRtYXJrIVwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcmF3OiAnc3RhdHVlIG9mIGxpYmVydHknLFxuICAgICAgICBjYXBpdGFsaXplZDogJ1N0YXR1ZSBvZiBMaWJlcnR5JyxcbiAgICAgICAgc2hvdWxkQ2FwaXRhbGl6ZTogdHJ1ZSxcbiAgICAgICAgY2F0ZWdvcnk6ICdHZW9ncmFwaGljIE5hbWUnLFxuICAgICAgICByZWFzb246IFwiRmFtb3VzIGxhbmRtYXJrcyBsaWtlICdTdGF0dWUgb2YgTGliZXJ0eScgZ2V0IGNhcGl0YWwgbGV0dGVycyFcIixcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHJhdzogJ2JsYWNrIGJlYXV0eScsXG4gICAgICAgIGNhcGl0YWxpemVkOiAnQmxhY2sgQmVhdXR5JyxcbiAgICAgICAgc2hvdWxkQ2FwaXRhbGl6ZTogdHJ1ZSxcbiAgICAgICAgY2F0ZWdvcnk6ICdCb29rIFRpdGxlJyxcbiAgICAgICAgcmVhc29uOiBcIkJvb2sgdGl0bGVzIGxpa2UgJ0JsYWNrIEJlYXV0eScgYWx3YXlzIGVhcm4gY2FwaXRhbCBsZXR0ZXJzIVwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcmF3OiAnYSBwdXBweScsXG4gICAgICAgIGNhcGl0YWxpemVkOiAnYSBwdXBweScsXG4gICAgICAgIHNob3VsZENhcGl0YWxpemU6IGZhbHNlLFxuICAgICAgICBjYXRlZ29yeTogJ0NvbW1vbiBOb3VuJyxcbiAgICAgICAgcmVhc29uOiBcIidhIHB1cHB5JyBpcyBhIGNvbW1vbiBub3VuLCBub3QgYSBwZXQncyBzcGVjaWZpYyBuYW1lIVwiLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgcmF3OiAnb2N0b2JlcicsXG4gICAgICAgIGNhcGl0YWxpemVkOiAnT2N0b2JlcicsXG4gICAgICAgIHNob3VsZENhcGl0YWxpemU6IHRydWUsXG4gICAgICAgIGNhdGVnb3J5OiAnRGF5IC8gTW9udGgnLFxuICAgICAgICByZWFzb246IFwiTW9udGhzIG9mIHRoZSB5ZWFyIGxpa2UgJ09jdG9iZXInIGFsd2F5cyBzdGFydCB3aXRoIGEgY2FwaXRhbCFcIixcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICBiZ21Wb2x1bWU6IDAuMzQsXG4gIHNmeFZvbHVtZTogMC43OCxcbiAgbXV0ZVN0b3JhZ2VLZXk6ICdyb3lhbF9oZXJhbGRfc3RhbXBfbXV0ZWQnLFxuICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxufSk7XG5cbmxldCBsb2FkZWQgPSBmYWxzZTtcbmxldCBsb2FkaW5nUHJvbWlzZTogUHJvbWlzZTx2b2lkPiB8IG51bGwgPSBudWxsO1xubGV0IGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vcm95YWxfc2NyaXB0b3JpdW1fYmdtLm1wMycsXG4gIHN0YW1wX2NvcnJlY3Q6ICdhc3NldHMvYXVkaW8vc3RhbXBfY29ycmVjdC53YXYnLFxuICBqZXN0ZXJfYmVsbDogJ2Fzc2V0cy9hdWRpby9qZXN0ZXJfYmVsbC53YXYnLFxuICBtaXNzZWRfY2hpbWU6ICdhc3NldHMvYXVkaW8vbWlzc2VkX2NoaW1lLndhdicsXG4gIHN0cmVha19oYWxvOiAnYXNzZXRzL2F1ZGlvL3N0cmVha19oYWxvLndhdicsXG4gIHJvdW5kX2ZhbmZhcmU6ICdhc3NldHMvYXVkaW8vcm91bmRfZmFuZmFyZS53YXYnLFxuICBwYWdlX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3BhZ2VfY2xpY2sud2F2Jyxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiB1bmxvY2tBbmRTdGFydEF1ZGlvKCk6IHZvaWQge1xuICBhdWRpby51bmxvY2soKTtcbiAgaWYgKCFsb2FkaW5nUHJvbWlzZSkge1xuICAgIGxvYWRpbmdQcm9taXNlID0gYXVkaW9cbiAgICAgIC5sb2FkKFRSQUNLUylcbiAgICAgIC50aGVuKCgpID0+IHtcbiAgICAgICAgbG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgaWYgKCFiZ21TdGFydGVkKSB7XG4gICAgICAgICAgYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgICAgYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgICAgICB9XG4gICAgICB9KVxuICAgICAgLmNhdGNoKCgpID0+IHtcbiAgICAgICAgLy8gSWdub3JlIGF1ZGlvIGRlY29kZSBmYWlsdXJlcyBpbiByZXN0cmljdGVkIGVudmlyb25tZW50c1xuICAgICAgfSk7XG4gIH0gZWxzZSBpZiAobG9hZGVkICYmICFiZ21TdGFydGVkKSB7XG4gICAgYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNDAwIH0pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwbGF5U2Z4KFxuICBrZXk6ICdzdGFtcF9jb3JyZWN0JyB8ICdqZXN0ZXJfYmVsbCcgfCAnbWlzc2VkX2NoaW1lJyB8ICdzdHJlYWtfaGFsbycgfCAncm91bmRfZmFuZmFyZScgfCAncGFnZV9jbGljaycsXG4gIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH1cbik6IHZvaWQge1xuICBpZiAoIWxvYWRlZCkgcmV0dXJuO1xuICBhdWRpby5wbGF5U2Z4KGtleSwgb3B0cyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICBhdWRpby50b2dnbGVNdXRlKCk7XG4gIHJldHVybiBhdWRpby5pc011dGVkKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc011dGVkKCk6IGJvb2xlYW4ge1xuICByZXR1cm4gYXVkaW8uaXNNdXRlZCgpO1xufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5pbXBvcnQgdHlwZSB7IEh1ZFNuYXBzaG90LCBQZXJzaXN0ZWRTYXZlLCBSb3VuZFN1bW1hcnlEYXRhLCBTY3JlZW5Nb2RlLCBUb29sdGlwRXZlbnQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUV2ZW50cyB7XG4gIHN0YXJ0R2FtZTogW107XG4gIG5leHRSb3VuZDogW107XG4gIHBsYXlBZ2FpbjogW107XG4gIHN0YW1wR2F0ZTogW107XG4gIHRvZ2dsZU11dGU6IFtdO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVVJIHtcbiAgcmVhZG9ubHkgZXZlbnRzID0gbmV3IEV2ZW50RW1pdHRlcjxVSUV2ZW50cz4oKTtcblxuICBwcml2YXRlIGh1ZFRvcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQm90dG9tOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bW1hcnlPdmVybGF5OiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHJvdW5kTGFiZWxFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcm91bmRUaXRsZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwcm9ncmVzc1RleHRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcHJvZ3Jlc3NGaWxsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjb3JlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0cmVha0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdHJlYWtQbGF0ZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlSWNvbkVsOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHRvb2x0aXBCYW5uZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvb2x0aXBJY29uOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIHRvb2x0aXBUZXh0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b29sdGlwVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgc3RhbXBCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHN0YW1wS2V5SGludDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVDb250cm9sSGludDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVCZXN0U2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXJ0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHN1bW1hcnlIZWFkaW5nOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5U3ViaGVhZGluZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdFNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0QWNjdXJhY3k6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXRTdHJlYWs6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bW1hcnlNZXNzYWdlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5QWN0aW9uQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGN1cnJlbnRTdW1tYXJ5SXNGaW5hbCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gICAgdGhpcy5odWRCb3R0b20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJvdHRvbScpITtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1vdmVybGF5JykhO1xuXG4gICAgdGhpcy5yb3VuZExhYmVsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvdW5kLWxhYmVsJykhO1xuICAgIHRoaXMucm91bmRUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yb3VuZC10aXRsZScpITtcbiAgICB0aGlzLnByb2dyZXNzVGV4dEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wcm9ncmVzcy10ZXh0JykhO1xuICAgIHRoaXMucHJvZ3Jlc3NGaWxsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXByb2dyZXNzLWZpbGwnKSE7XG4gICAgdGhpcy5zY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgICB0aGlzLnN0cmVha0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zdHJlYWsnKSE7XG4gICAgdGhpcy5zdHJlYWtQbGF0ZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0cmVhay1wbGF0ZScpITtcbiAgICB0aGlzLm11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm11dGVJY29uRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1pY29uJykhO1xuXG4gICAgdGhpcy50b29sdGlwQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2x0aXAtYmFubmVyJykhO1xuICAgIHRoaXMudG9vbHRpcEljb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9vbHRpcC1pY29uJykgYXMgSFRNTEltYWdlRWxlbWVudDtcbiAgICB0aGlzLnRvb2x0aXBUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Rvb2x0aXAtdGV4dCcpITtcblxuICAgIHRoaXMuc3RhbXBCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhbXAtY3RhLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuc3RhbXBLZXlIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YW1wLWtleS1oaW50JykhO1xuICAgIHRoaXMudGl0bGVDb250cm9sSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1jb250cm9sLWhpbnQnKSE7XG4gICAgdGhpcy50aXRsZUJlc3RTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZXN0LXNjb3JlJykhO1xuICAgIHRoaXMuc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnN1bW1hcnlIZWFkaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktaGVhZGluZycpITtcbiAgICB0aGlzLnN1bW1hcnlTdWJoZWFkaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktc3ViaGVhZGluZycpITtcbiAgICB0aGlzLnN0YXRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXNjb3JlJykhO1xuICAgIHRoaXMuc3RhdEFjY3VyYWN5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtYWNjdXJhY3knKSE7XG4gICAgdGhpcy5zdGF0U3RyZWFrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc3RyZWFrJykhO1xuICAgIHRoaXMuc3VtbWFyeU1lc3NhZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1tZXNzYWdlJykhO1xuICAgIHRoaXMuc3VtbWFyeUFjdGlvbkJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWFjdGlvbi1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuYXBwbHlEZXZpY2VDb3B5KCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5RGV2aWNlQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA/PyBmYWxzZTtcbiAgICBpZiAoaXNDb2Fyc2UpIHtcbiAgICAgIHRoaXMuc3RhbXBLZXlIaW50LnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gICAgICB0aGlzLnRpdGxlQ29udHJvbEhpbnQudGV4dENvbnRlbnQgPVxuICAgICAgICAnVGFwIGFueSB3b3JkIG9uIHRoZSBzY3JvbGwgXHUyMDE0IG9yIHRhcCBTdGFtcCBSb3lhbCBTZWFsIGF0IHRoZSBnb2xkZW4gZ2F0ZSEnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YW1wS2V5SGludC5zdHlsZS5kaXNwbGF5ID0gJ2lubGluZS1ibG9jayc7XG4gICAgICB0aGlzLnRpdGxlQ29udHJvbEhpbnQudGV4dENvbnRlbnQgPVxuICAgICAgICAnQ2xpY2sgYW55IHdvcmQgb24gdGhlIHNjcm9sbCBcdTIwMTQgb3IgcHJlc3MgU3BhY2UgLyBFbnRlciBhdCB0aGUgZ29sZGVuIGdhdGUhJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3N0YXJ0R2FtZScpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zdW1tYXJ5QWN0aW9uQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuY3VycmVudFN1bW1hcnlJc0ZpbmFsKSB7XG4gICAgICAgIHRoaXMuZXZlbnRzLmVtaXQoJ3BsYXlBZ2FpbicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5ldmVudHMuZW1pdCgnbmV4dFJvdW5kJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnN0YW1wQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuZmxhc2hTdGFtcEJ1dHRvbigpO1xuICAgICAgdGhpcy5ldmVudHMuZW1pdCgnc3RhbXBHYXRlJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmV2ZW50cy5lbWl0KCd0b2dnbGVNdXRlJyk7XG4gICAgfSk7XG4gIH1cblxuICBzZXRSZWFkeShyZWFkeTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG4uZGlzYWJsZWQgPSAhcmVhZHk7XG4gIH1cblxuICBzZXRCZXN0U2NvcmUoc2F2ZTogUGVyc2lzdGVkU2F2ZSk6IHZvaWQge1xuICAgIGlmIChzYXZlLmJlc3RTY29yZSA+IDApIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0U2NvcmUudGV4dENvbnRlbnQgPSBgUm95YWwgUmVjb3JkOiAke3NhdmUuYmVzdFNjb3JlfSBwdHMgIFx1MjAyMiAgQmVzdCBTdHJlYWs6ICR7c2F2ZS5iZXN0U3RyZWFrfWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0U2NvcmUudGV4dENvbnRlbnQgPSAnJztcbiAgICB9XG4gIH1cblxuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZUljb25FbC50ZXh0Q29udGVudCA9IG11dGVkID8gJ1xcdXsxRjUwN30nIDogJ1xcdXsxRjUwQX0nO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCBtdXRlZCA/ICdVbm11dGUgU291bmQnIDogJ011dGUgU291bmQnKTtcbiAgfVxuXG4gIHNldFNjcmVlbihtb2RlOiBTY3JlZW5Nb2RlKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIG1vZGUgPT09ICd0aXRsZScpO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICd2aXNpYmxlJyxcbiAgICAgIG1vZGUgPT09ICdyb3VuZF9zdW1tYXJ5JyB8fCBtb2RlID09PSAnZ2FtZW92ZXInXG4gICAgKTtcbiAgICBjb25zdCBpbkdhbWUgPSBtb2RlID09PSAncGxheWluZyc7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIGluR2FtZSk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIGluR2FtZSk7XG4gICAgaWYgKCFpbkdhbWUpIHtcbiAgICAgIHRoaXMuaGlkZVRvb2x0aXAoKTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGVIdWQoc25hcHNob3Q6IEh1ZFNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy5yb3VuZExhYmVsRWwudGV4dENvbnRlbnQgPSBgUm91bmQgJHtzbmFwc2hvdC5yb3VuZEluZGV4ICsgMX0gb2YgJHtzbmFwc2hvdC50b3RhbFJvdW5kc31gO1xuICAgIHRoaXMucm91bmRUaXRsZUVsLnRleHRDb250ZW50ID0gc25hcHNob3Qucm91bmRUaXRsZTtcbiAgICB0aGlzLnByb2dyZXNzVGV4dEVsLnRleHRDb250ZW50ID0gYCR7c25hcHNob3QucmVzb2x2ZWRDb3VudH0gLyAke3NuYXBzaG90LnRvdGFsV29yZHN9YDtcbiAgICBjb25zdCBwY3QgPSBzbmFwc2hvdC50b3RhbFdvcmRzID4gMCA/IE1hdGgubWluKDEwMCwgKHNuYXBzaG90LnJlc29sdmVkQ291bnQgLyBzbmFwc2hvdC50b3RhbFdvcmRzKSAqIDEwMCkgOiAwO1xuICAgIHRoaXMucHJvZ3Jlc3NGaWxsRWwuc3R5bGUud2lkdGggPSBgJHtwY3QudG9GaXhlZCgxKX0lYDtcbiAgICB0aGlzLnNjb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcHNob3Quc2NvcmUpO1xuICAgIHRoaXMuc3RyZWFrRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcHNob3Quc3RyZWFrKTtcbiAgICB0aGlzLnN0cmVha1BsYXRlRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGFsby1hY3RpdmUnLCBzbmFwc2hvdC5oYWxvQWN0aXZlKTtcbiAgfVxuXG4gIHNob3dUb29sdGlwKGV2OiBUb29sdGlwRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50b29sdGlwVGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b29sdGlwVGltZXIpO1xuICAgICAgdGhpcy50b29sdGlwVGltZXIgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLnRvb2x0aXBCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgna2luZC1qZXN0ZXInLCAna2luZC1taXNzZWQnKTtcbiAgICB0aGlzLnRvb2x0aXBCYW5uZXIuY2xhc3NMaXN0LmFkZChldi5raW5kID09PSAnamVzdGVyJyA/ICdraW5kLWplc3RlcicgOiAna2luZC1taXNzZWQnKTtcbiAgICB0aGlzLnRvb2x0aXBJY29uLnNyYyA9XG4gICAgICBldi5raW5kID09PSAnamVzdGVyJyA/ICdhc3NldHMvc3ByaXRlcy9qZXN0ZXJfYmVsbC5wbmcnIDogJ2Fzc2V0cy9zcHJpdGVzL2Nyb3duX3NlYWwucG5nJztcbiAgICB0aGlzLnRvb2x0aXBUZXh0LnRleHRDb250ZW50ID0gZXYudGV4dDtcbiAgICB0aGlzLnRvb2x0aXBCYW5uZXIuY2xhc3NMaXN0LmFkZCgnc2hvdycpO1xuXG4gICAgdGhpcy50b29sdGlwVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVUb29sdGlwKCk7XG4gICAgfSwgNDQwMCk7XG4gIH1cblxuICBoaWRlVG9vbHRpcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50b29sdGlwVGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b29sdGlwVGltZXIpO1xuICAgICAgdGhpcy50b29sdGlwVGltZXIgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLnRvb2x0aXBCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICB9XG5cbiAgZmxhc2hTdGFtcEJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLnN0YW1wQnRuLmNsYXNzTGlzdC5hZGQoJ3ByZXNzZWQnKTtcbiAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB0aGlzLnN0YW1wQnRuLmNsYXNzTGlzdC5yZW1vdmUoJ3ByZXNzZWQnKSwgMTIwKTtcbiAgfVxuXG4gIHNob3dTdW1tYXJ5KGRhdGE6IFJvdW5kU3VtbWFyeURhdGEpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRTdW1tYXJ5SXNGaW5hbCA9IGRhdGEuaXNGaW5hbDtcbiAgICB0aGlzLnN1bW1hcnlIZWFkaW5nLnRleHRDb250ZW50ID0gZGF0YS5pc0ZpbmFsXG4gICAgICA/ICdHcmFuZCBSb3lhbCBEZWNyZWUgU2VhbGVkISdcbiAgICAgIDogYFJvdW5kICR7ZGF0YS5yb3VuZEluZGV4ICsgMX0gQ29tcGxldGUhYDtcbiAgICB0aGlzLnN1bW1hcnlTdWJoZWFkaW5nLnRleHRDb250ZW50ID0gYFByb2NsYW1hdGlvbjogJHtkYXRhLnJvdW5kVGl0bGV9YDtcbiAgICB0aGlzLnN0YXRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhkYXRhLnNjb3JlKTtcbiAgICB0aGlzLnN0YXRBY2N1cmFjeS50ZXh0Q29udGVudCA9IGAke2RhdGEuYWNjdXJhY3l9JWA7XG4gICAgdGhpcy5zdGF0U3RyZWFrLnRleHRDb250ZW50ID0gU3RyaW5nKGRhdGEuYmVzdFN0cmVhayk7XG5cbiAgICBpZiAoZGF0YS5hY2N1cmFjeSA+PSA5MCkge1xuICAgICAgdGhpcy5zdW1tYXJ5TWVzc2FnZS50ZXh0Q29udGVudCA9XG4gICAgICAgICdTcGxlbmRpZCB3b3JrLCBSb3lhbCBTY3JpYmUhIEV2ZXJ5IHByb3BlciBub3VuIGdsZWFtcyBpbiBnb2xkIGxlYWYhJztcbiAgICB9IGVsc2UgaWYgKGRhdGEuYWNjdXJhY3kgPj0gNzApIHtcbiAgICAgIHRoaXMuc3VtbWFyeU1lc3NhZ2UudGV4dENvbnRlbnQgPVxuICAgICAgICAnV2VsbCBkb25lISBZb3VyIHJveWFsIHNlYWwgaXMgZ3Jvd2luZyBzaGFycGVyIHdpdGggZXZlcnkgc2Nyb2xsISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3VtbWFyeU1lc3NhZ2UudGV4dENvbnRlbnQgPVxuICAgICAgICAnR29vZCBwcmFjdGljZSEgUmVtZW1iZXI6IGNyb3duIHNwZWNpZmljIG5hbWVzLCB0aXRsZXMsIGRheXMsIGFuZCBsYW5kbWFya3MuJztcbiAgICB9XG5cbiAgICB0aGlzLnN1bW1hcnlBY3Rpb25CdG4udGV4dENvbnRlbnQgPSBkYXRhLmlzRmluYWwgPyAnUGxheSBBZ2FpbicgOiAnTmV4dCBQcm9jbGFtYXRpb24nO1xuICAgIHRoaXMuc2V0U2NyZWVuKGRhdGEuaXNGaW5hbCA/ICdnYW1lb3ZlcicgOiAncm91bmRfc3VtbWFyeScpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtBQUFBLGlCQUMzRCxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUUsR0FBSSxTQUFRLFFBQVEsR0FBRyxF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QUNWLFFBQVE7QUFBQSxRQUNWO0FBQUEsUUFDQTtBQUFBLFVBQ0UsS0FBSztBQUFBLFVBQ0wsYUFBYTtBQUFBLFVBQ2Isa0JBQWtCO0FBQUEsVUFDbEIsVUFBVTtBQUFBLFVBQ1YsUUFBUTtBQUFBLFFBQ1Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxLQUFLO0FBQUEsVUFDTCxhQUFhO0FBQUEsVUFDYixrQkFBa0I7QUFBQSxVQUNsQixVQUFVO0FBQUEsVUFDVixRQUFRO0FBQUEsUUFDVjtBQUFBLFFBQ0E7QUFBQSxVQUNFLEtBQUs7QUFBQSxVQUNMLGFBQWE7QUFBQSxVQUNiLGtCQUFrQjtBQUFBLFVBQ2xCLFVBQVU7QUFBQSxVQUNWLFFBQVE7QUFBQSxRQUNWO0FBQUEsUUFDQTtBQUFBLFVBQ0UsS0FBSztBQUFBLFVBQ0wsYUFBYTtBQUFBLFVBQ2Isa0JBQWtCO0FBQUEsVUFDbEIsVUFBVTtBQUFBLFVBQ1YsUUFBUTtBQUFBLFFBQ1Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxLQUFLO0FBQUEsVUFDTCxhQUFhO0FBQUEsVUFDYixrQkFBa0I7QUFBQSxVQUNsQixVQUFVO0FBQUEsVUFDVixRQUFRO0FBQUEsUUFDVjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsYUFBYTtBQUFBLE1BQ2IsY0FBYztBQUFBLE1BQ2QsT0FBTztBQUFBLFFBQ0w7QUFBQSxVQUNFLEtBQUs7QUFBQSxVQUNMLGFBQWE7QUFBQSxVQUNiLGtCQUFrQjtBQUFBLFVBQ2xCLFVBQVU7QUFBQSxVQUNWLFFBQVE7QUFBQSxRQUNWO0FBQUEsUUFDQTtBQUFBLFVBQ0UsS0FBSztBQUFBLFVBQ0wsYUFBYTtBQUFBLFVBQ2Isa0JBQWtCO0FBQUEsVUFDbEIsVUFBVTtBQUFBLFVBQ1YsUUFBUTtBQUFBLFFBQ1Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxLQUFLO0FBQUEsVUFDTCxhQUFhO0FBQUEsVUFDYixrQkFBa0I7QUFBQSxVQUNsQixVQUFVO0FBQUEsVUFDVixRQUFRO0FBQUEsUUFDVjtBQUFBLFFBQ0E7QUFBQSxVQUNFLEtBQUs7QUFBQSxVQUNMLGFBQWE7QUFBQSxVQUNiLGtCQUFrQjtBQUFBLFVBQ2xCLFVBQVU7QUFBQSxVQUNWLFFBQVE7QUFBQSxRQUNWO0FBQUEsUUFDQTtBQUFBLFVBQ0UsS0FBSztBQUFBLFVBQ0wsYUFBYTtBQUFBLFVBQ2Isa0JBQWtCO0FBQUEsVUFDbEIsVUFBVTtBQUFBLFVBQ1YsUUFBUTtBQUFBLFFBQ1Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxLQUFLO0FBQUEsVUFDTCxhQUFhO0FBQUEsVUFDYixrQkFBa0I7QUFBQSxVQUNsQixVQUFVO0FBQUEsVUFDVixRQUFRO0FBQUEsUUFDVjtBQUFBLFFBQ0E7QUFBQSxVQUNFLEtBQUs7QUFBQSxVQUNMLGFBQWE7QUFBQSxVQUNiLGtCQUFrQjtBQUFBLFVBQ2xCLFVBQVU7QUFBQSxVQUNWLFFBQVE7QUFBQSxRQUNWO0FBQUEsUUFDQTtBQUFBLFVBQ0UsS0FBSztBQUFBLFVBQ0wsYUFBYTtBQUFBLFVBQ2Isa0JBQWtCO0FBQUEsVUFDbEIsVUFBVTtBQUFBLFVBQ1YsUUFBUTtBQUFBLFFBQ1Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxLQUFLO0FBQUEsVUFDTCxhQUFhO0FBQUEsVUFDYixrQkFBa0I7QUFBQSxVQUNsQixVQUFVO0FBQUEsVUFDVixRQUFRO0FBQUEsUUFDVjtBQUFBLFFBQ0E7QUFBQSxVQUNFLEtBQUs7QUFBQSxVQUNMLGFBQWE7QUFBQSxVQUNiLGtCQUFrQjtBQUFBLFVBQ2xCLFVBQVU7QUFBQSxVQUNWLFFBQVE7QUFBQSxRQUNWO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsTUFDZCxPQUFPO0FBQUEsUUFDTDtBQUFBLFVBQ0UsS0FBSztBQUFBLFVBQ0wsYUFBYTtBQUFBLFVBQ2Isa0JBQWtCO0FBQUEsVUFDbEIsVUFBVTtBQUFBLFVBQ1YsUUFBUTtBQUFBLFFBQ1Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxLQUFLO0FBQUEsVUFDTCxhQUFhO0FBQUEsVUFDYixrQkFBa0I7QUFBQSxVQUNsQixVQUFVO0FBQUEsVUFDVixRQUFRO0FBQUEsUUFDVjtBQUFBLFFBQ0E7QUFBQSxVQUNFLEtBQUs7QUFBQSxVQUNMLGFBQWE7QUFBQSxVQUNiLGtCQUFrQjtBQUFBLFVBQ2xCLFVBQVU7QUFBQSxVQUNWLFFBQVE7QUFBQSxRQUNWO0FBQUEsUUFDQTtBQUFBLFVBQ0UsS0FBSztBQUFBLFVBQ0wsYUFBYTtBQUFBLFVBQ2Isa0JBQWtCO0FBQUEsVUFDbEIsVUFBVTtBQUFBLFVBQ1YsUUFBUTtBQUFBLFFBQ1Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxLQUFLO0FBQUEsVUFDTCxhQUFhO0FBQUEsVUFDYixrQkFBa0I7QUFBQSxVQUNsQixVQUFVO0FBQUEsVUFDVixRQUFRO0FBQUEsUUFDVjtBQUFBLFFBQ0E7QUFBQSxVQUNFLEtBQUs7QUFBQSxVQUNMLGFBQWE7QUFBQSxVQUNiLGtCQUFrQjtBQUFBLFVBQ2xCLFVBQVU7QUFBQSxVQUNWLFFBQVE7QUFBQSxRQUNWO0FBQUEsUUFDQTtBQUFBLFVBQ0UsS0FBSztBQUFBLFVBQ0wsYUFBYTtBQUFBLFVBQ2Isa0JBQWtCO0FBQUEsVUFDbEIsVUFBVTtBQUFBLFVBQ1YsUUFBUTtBQUFBLFFBQ1Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxLQUFLO0FBQUEsVUFDTCxhQUFhO0FBQUEsVUFDYixrQkFBa0I7QUFBQSxVQUNsQixVQUFVO0FBQUEsVUFDVixRQUFRO0FBQUEsUUFDVjtBQUFBLFFBQ0E7QUFBQSxVQUNFLEtBQUs7QUFBQSxVQUNMLGFBQWE7QUFBQSxVQUNiLGtCQUFrQjtBQUFBLFVBQ2xCLFVBQVU7QUFBQSxVQUNWLFFBQVE7QUFBQSxRQUNWO0FBQUEsUUFDQTtBQUFBLFVBQ0UsS0FBSztBQUFBLFVBQ0wsYUFBYTtBQUFBLFVBQ2Isa0JBQWtCO0FBQUEsVUFDbEIsVUFBVTtBQUFBLFVBQ1YsUUFBUTtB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QUFDbkMsZUFBTztBQUFBLFVBQ0wsUUFBUSxNQUFNO0FBQUEsVUFDZCxPQUFPLE1BQU07QUFBQSxVQUNiLE9BQU87QUFBQSxVQUNQLFFBQVEsTUFBTTtBQUFBLFVBQ2QsWUFBWSxNQUFNO0FBQUEsVUFDbEIsWUFBWSxNQUFNO0FBQUEsVUFDbEIsWUFBWSxJQUFJO0FBQUEsVUFDaEIsZUFBZSxNQUFNO0FBQUEsVUFDckIsWUFBWSxJQUFJLE1BQU07QUFBQSxVQUN0QixpQkFBaUIsTUFBTSxtQkFBbUI7QUFBQSxVQUMxQyxRQUFRO0FBQUEsWUFDTixHQUFHLEtBQUssTUFBTSxLQUFLLENBQUM7QUFBQSxZQUNwQixHQUFHLEtBQUssTUFBTSxLQUFLLENBQUM7QUFBQSxZQUNwQixZQUFZLE1BQU0sVUFBVTtBQUFBLFVBQzlCO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxPQUFPLElBQUk7QUFDakIsWUFBSSxZQUFZLEtBQUssSUFBSSxHQUFHLE9BQU87QUFDbkMsZUFBTyxZQUFZLEdBQUc7QUFDcEIsZ0JBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxTQUFTO0FBQ25DLGdCQUFNLGVBQWUsRUFBRTtBQUN2Qix1QkFBYTtBQUFBLFFBQ2Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sY0FBTSxTQUFTO0FBQUEsTUFDakI7QUFBQSxNQUNBLFNBQVM7QUFDUCxjQUFNLFNBQVM7QUFBQSxNQUNqQjtBQUFBLE1BQ0EsWUFBWTtBQUNWLGVBQU8sTUFBTSxVQUFVO0FBQUEsTUFDekI7QUFBQSxNQUNBLFlBQVk7QUFDVixjQUFNLGFBQWE7QUFBQSxNQUNyQjtBQUFBLElBQ0Y7QUFFQSxTQUFLO0FBQUEsRUFDUDtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgImxvYWRlZCIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
