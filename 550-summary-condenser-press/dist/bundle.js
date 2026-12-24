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

  // ../tmp/pf-build-phaser-shim-8NhW1f/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-8NhW1f/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/PressWorkshopScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var PressWorkshopScene = class extends import_phaser.default.Scene {
    bus;
    bg;
    gearLeftBig;
    gearLeftSmall;
    gearRightBig;
    gearRightSmall;
    pressSprite;
    gearMode = "idle";
    gearSpeed = 0.28;
    pressBaseY = 0;
    resizeHandler;
    onGearStateBound;
    onLockInBound;
    onSmudgeBurstBound;
    constructor(bus) {
      super({ key: "PressWorkshopScene" });
      this.bus = bus;
    }
    init() {
      this.gearMode = "idle";
      this.gearSpeed = 0.28;
    }
    preload() {
      this.load.image("bg_workshop", "assets/backgrounds/press_workshop.png");
      this.load.image("steel_gear", "assets/sprites/steel_gear.png");
      this.load.image("hydraulic_press", "assets/sprites/hydraulic_press.png");
      this.load.image("ink_smudge", "assets/sprites/ink_smudge.png");
      this.load.image("ink_bottle", "assets/sprites/ink_bottle.png");
    }
    create() {
      this.ensureParticleTexture();
      this.bg = this.add.image(0, 0, "bg_workshop").setOrigin(0.5);
      this.gearLeftBig = this.add.image(0, 0, "steel_gear").setAlpha(0.88);
      this.gearLeftSmall = this.add.image(0, 0, "steel_gear").setAlpha(0.82);
      this.gearRightBig = this.add.image(0, 0, "steel_gear").setAlpha(0.88);
      this.gearRightSmall = this.add.image(0, 0, "steel_gear").setAlpha(0.82);
      this.pressSprite = this.add.image(0, 0, "hydraulic_press").setAlpha(0.9);
      this.layoutScene(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.onGearStateBound = (mode) => {
        this.gearMode = mode;
        if (mode === "bias") {
          this.gearLeftBig.setTint(15902092);
          this.gearRightBig.setTint(15902092);
        } else if (mode === "locked") {
          this.gearLeftBig.setTint(10281912);
          this.gearRightBig.setTint(10281912);
        } else {
          this.gearLeftBig.clearTint();
          this.gearRightBig.clearTint();
        }
      };
      this.onLockInBound = () => {
        this.playLockInEffect();
      };
      this.onSmudgeBurstBound = (normX, normY) => {
        this.spawnInkParticles(normX * this.scale.width, normY * this.scale.height);
      };
      this.bus.on("gear-state", this.onGearStateBound);
      this.bus.on("trigger-lock-in", this.onLockInBound);
      this.bus.on("smudge-burst", this.onSmudgeBurstBound);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) this.scale.off("resize", this.resizeHandler);
        if (this.onGearStateBound) this.bus.off("gear-state", this.onGearStateBound);
        if (this.onLockInBound) this.bus.off("trigger-lock-in", this.onLockInBound);
        if (this.onSmudgeBurstBound) this.bus.off("smudge-burst", this.onSmudgeBurstBound);
      });
      this.bus.emit("scene-ready");
    }
    ensureParticleTexture() {
      if (this.textures.exists("spark_dot")) return;
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(16777215, 1);
      g.fillCircle(8, 8, 7);
      g.generateTexture("spark_dot", 16, 16);
      g.destroy();
    }
    layoutScene(width, height) {
      if (!this.bg) return;
      const bgScale = Math.max(width / this.bg.width, height / this.bg.height);
      this.bg.setPosition(width * 0.5, height * 0.5).setScale(bgScale);
      const unit = Math.min(width, height);
      const bigScale = Math.max(0.28, unit * 0.42 / 512);
      const smallScale = bigScale * 0.58;
      this.gearLeftBig.setScale(bigScale).setPosition(width * 0.05, height * 0.78);
      this.gearLeftSmall.setScale(smallScale).setPosition(width * 0.14, height * 0.9);
      this.gearRightBig.setScale(bigScale).setPosition(width * 0.95, height * 0.78);
      this.gearRightSmall.setScale(smallScale).setPosition(width * 0.86, height * 0.9);
      const pressScale = Math.max(0.45, unit * 0.34 / 256);
      this.pressBaseY = height * 0.19;
      this.pressSprite.setScale(pressScale).setPosition(width * 0.5, this.pressBaseY);
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      let targetSpeed = 0.25;
      if (this.gearMode === "working") targetSpeed = 0.52;
      else if (this.gearMode === "bias") targetSpeed = -0.35;
      else if (this.gearMode === "locked") targetSpeed = 0;
      this.gearSpeed += (targetSpeed - this.gearSpeed) * Math.min(1, dt * 6);
      this.gearLeftBig.rotation += this.gearSpeed * dt;
      this.gearLeftSmall.rotation -= this.gearSpeed * 1.65 * dt;
      this.gearRightBig.rotation -= this.gearSpeed * dt;
      this.gearRightSmall.rotation += this.gearSpeed * 1.65 * dt;
    }
    playLockInEffect() {
      this.gearMode = "locked";
      this.gearLeftBig.setTint(10281912);
      this.gearRightBig.setTint(10281912);
      this.tweens.killTweensOf(this.pressSprite);
      this.tweens.add({
        targets: this.pressSprite,
        y: this.pressBaseY + 26,
        scaleY: this.pressSprite.scaleY * 0.92,
        duration: 210,
        ease: "Cubic.easeIn",
        yoyo: true,
        hold: 160
      });
      this.cameras.main.shake(180, 4e-3);
      const sparkPoints = [
        { x: this.gearLeftBig.x + 30, y: this.gearLeftBig.y - 20 },
        { x: this.gearRightBig.x - 30, y: this.gearRightBig.y - 20 },
        { x: this.scale.width * 0.5, y: this.scale.height * 0.35 }
      ];
      for (const pt of sparkPoints) {
        const emitter = this.add.particles(pt.x, pt.y, "spark_dot", {
          speed: { min: 90, max: 280 },
          angle: { min: 0, max: 360 },
          scale: { start: 0.75, end: 0 },
          alpha: { start: 1, end: 0 },
          tint: [14662251, 4572284, 16774084],
          lifespan: { min: 450, max: 850 },
          gravityY: 220,
          emitting: false
        });
        emitter.explode(18);
        this.time.delayedCall(950, () => emitter.destroy());
      }
    }
    spawnInkParticles(x, y) {
      const emitter = this.add.particles(x, y, "spark_dot", {
        speed: { min: 70, max: 240 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.65, end: 0 },
        alpha: { start: 0.95, end: 0 },
        tint: [2502983, 4946880, 14662251],
        lifespan: { min: 320, max: 620 },
        gravityY: 160,
        emitting: false
      });
      emitter.explode(16);
      this.time.delayedCall(700, () => emitter.destroy());
    }
  };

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

  // src/systems/audio.ts
  var PressAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.72,
        muteStorageKey: "summary_condenser_press_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load({
          bgm: "assets/audio/bgm_pressroom.mp3",
          toggle_in: "assets/audio/toggle_in.wav",
          toggle_out: "assets/audio/toggle_out.wav",
          gear_lock: "assets/audio/gear_lock.wav",
          hydraulic_press: "assets/audio/hydraulic_press.wav",
          chime_success: "assets/audio/chime_success.wav",
          ink_warning: "assets/audio/ink_warning.wav",
          smudge_flick: "assets/audio/smudge_flick.wav",
          out_of_ink: "assets/audio/out_of_ink.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.3, fadeMs: 450 });
      }
    }
    playSfx(key, opts) {
      this.manager.unlock();
      this.manager.playSfx(key, opts);
    }
    toggleMute() {
      const next = !this.manager.isMuted();
      this.manager.setMuted(next);
      return next;
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };

  // src/data/passages.ts
  var PASSAGE_LEVELS = [
    {
      id: "garden",
      editionNumber: 1,
      title: "The Sunnyside Community Garden",
      passage: "Maya and her neighbors wanted to turn the empty corner lot on Maple Street into a shared vegetable garden. However, the sun-baked soil was packed with weeds, broken bricks, and dry roots that made planting impossible. Maya wore her favorite yellow polka-dot rain boots to the hardware store, where blue watering cans cost nine dollars. To solve the problem, the neighbors organized two Saturday workdays to clear the debris, haul in rich compost, and build raised cedar beds. By late summer, the lot produced baskets of crisp tomatoes and squash for every family on the block.",
      targetMaxWords: 44,
      clauses: [
        {
          id: "g_c1",
          text: "Maya and her neighbors wanted to turn an empty corner lot into a vegetable garden.",
          category: "core",
          beat: "who_wanted",
          feedbackHint: "Key point: Who & Wanted."
        },
        {
          id: "g_op1",
          text: "It was totally unfair that nobody cleaned up the messy lot sooner.",
          category: "opinion",
          feedbackHint: 'Opinion detected ("totally unfair") \u2014 keep summaries factual!'
        },
        {
          id: "g_tr1",
          text: "Maya wore her favorite yellow polka-dot rain boots to the hardware store.",
          category: "trivia",
          feedbackHint: "Minor trivia \u2014 Maya\u2019s boots are not a main plot event."
        },
        {
          id: "g_c2",
          text: "The dry soil was full of weeds and bricks, making planting impossible.",
          category: "core",
          beat: "but",
          feedbackHint: "Key point: But (the main problem)."
        },
        {
          id: "g_tr2",
          text: "The hardware store sold blue watering cans for nine dollars each.",
          category: "trivia",
          feedbackHint: "Minor trivia \u2014 the price of watering cans wastes summary space."
        },
        {
          id: "g_c3",
          text: "They held workdays to clear the lot and add compost, harvesting vegetables for the block.",
          category: "core",
          beat: "so_then",
          feedbackHint: "Key point: So / Then (solution & ending)."
        },
        {
          id: "g_op2",
          text: "Growing homegrown tomatoes is honestly the best weekend hobby anyone can have.",
          category: "opinion",
          feedbackHint: 'Opinion detected ("honestly the best") \u2014 remove personal judgment!'
        }
      ]
    },
    {
      id: "atlas",
      editionNumber: 2,
      title: "The Missing Library Atlas",
      passage: "Devon needed to return his illustrated world atlas to the town library before the five o\u2019clock closing bell. When he packed his backpack after school, he realized the thick book was nowhere on his desk and had slipped behind his heavy oak bookshelf. Devon\u2019s bedroom had two green posters of dinosaurs taped near the window. Since he could not move the shelf alone, Devon asked his older sister Elena to help slide it forward so he could pull the atlas free. They biked quickly down the street and dropped the book into the return slot with two minutes to spare.",
      targetMaxWords: 44,
      clauses: [
        {
          id: "a_tr1",
          text: "Devon had two green dinosaur posters taped near his bedroom window.",
          category: "trivia",
          feedbackHint: "Minor trivia \u2014 bedroom posters do not affect the main story."
        },
        {
          id: "a_c1",
          text: "Devon needed to return his illustrated world atlas before the library closed.",
          category: "core",
          beat: "who_wanted",
          feedbackHint: "Key point: Who & Wanted."
        },
        {
          id: "a_op1",
          text: "Libraries should never close at five o\u2019clock because that rule is silly.",
          category: "opinion",
          feedbackHint: 'Opinion detected ("silly") \u2014 avoid judging the rules!'
        },
        {
          id: "a_c2",
          text: "The book had slipped behind his heavy bookshelf where he could not reach it.",
          category: "core",
          beat: "but",
          feedbackHint: "Key point: But (the obstacle)."
        },
        {
          id: "a_c3",
          text: "His sister helped move the shelf so he could retrieve the atlas and return it on time.",
          category: "core",
          beat: "so_then",
          feedbackHint: "Key point: So / Then (how it resolved)."
        },
        {
          id: "a_op2",
          text: "Elena is clearly the nicest older sister in the entire neighborhood.",
          category: "opinion",
          feedbackHint: 'Opinion detected ("clearly the nicest") \u2014 stick to facts!'
        },
        {
          id: "a_tr2",
          text: "The world atlas had a thick cover and sat on an oak bookshelf.",
          category: "trivia",
          feedbackHint: "Minor trivia \u2014 small description instead of a key event."
        }
      ]
    },
    {
      id: "solar_boat",
      editionNumber: 3,
      title: "The Solar-Powered Toy Boat",
      passage: "For the fifth-grade science fair, Priya built a miniature balsa-wood boat powered by a tiny solar panel. On the morning of the fair, however, thick gray storm clouds covered the sky and left the gymnasium skylight too dim to spin the motor. Priya had painted a small silver star on the boat\u2019s bow the night before. Thinking fast, Priya asked her teacher for a gooseneck desk lamp and angled the bright bulb directly over the solar cell. When the judges stopped by her table, the propeller whirred smoothly and pushed the boat across the water tray.",
      targetMaxWords: 46,
      clauses: [
        {
          id: "s_c1",
          text: "Priya built a miniature solar-powered boat to demonstrate at the science fair.",
          category: "core",
          beat: "who_wanted",
          feedbackHint: "Key point: Who & Wanted."
        },
        {
          id: "s_c2",
          text: "Thick gray clouds blocked the sunlight so the solar motor could not spin.",
          category: "core",
          beat: "but",
          feedbackHint: "Key point: But (the problem)."
        },
        {
          id: "s_op1",
          text: "Priya\u2019s clever invention deserved first place way more than any volcano project.",
          category: "opinion",
          feedbackHint: 'Opinion detected ("deserved first place") \u2014 no personal ratings!'
        },
        {
          id: "s_tr1",
          text: "Priya painted a tiny silver star on the front of the balsa-wood boat.",
          category: "trivia",
          feedbackHint: "Minor trivia \u2014 decoration detail, not a key turning point."
        },
        {
          id: "s_c3",
          text: "She aimed a bright desk lamp over the panel, powering the boat across the tray for judges.",
          category: "core",
          beat: "so_then",
          feedbackHint: "Key point: So / Then (solution & outcome)."
        },
        {
          id: "s_op2",
          text: "Rainy weather always ruins school science fairs and makes everyone miserable.",
          category: "opinion",
          feedbackHint: 'Opinion detected ("always ruins / miserable") \u2014 keep it objective!'
        }
      ]
    },
    {
      id: "bake_sale",
      editionNumber: 4,
      title: "The Fourth-Grade Bake Sale",
      passage: "Class 4B organized an after-school bake sale to raise money for six new playground soccer balls. Just ten minutes before dismissal, a sudden rainstorm poured down and forced the students to carry their tables indoors to the quiet gym. Two parents brought a red thermos of apple cider to share behind the booth. Worried that families would walk past the empty courtyard, the class taped bright arrow signs along the main hallway leading to the gym doors. Crowds followed the signs inside, bought every tray of muffins, and helped the class reach its full fundraising goal.",
      targetMaxWords: 46,
      clauses: [
        {
          id: "b_op1",
          text: "Blueberry muffins are obviously much tastier than oatmeal cookies at any bake sale.",
          category: "opinion",
          feedbackHint: 'Opinion detected ("obviously much tastier") \u2014 personal taste is not a fact!'
        },
        {
          id: "b_c1",
          text: "Class 4B held a bake sale to raise money for new playground soccer balls.",
          category: "core",
          beat: "who_wanted",
          feedbackHint: "Key point: Who & Wanted."
        },
        {
          id: "b_tr1",
          text: "Two parents brought a red thermos of apple cider behind the booth.",
          category: "trivia",
          feedbackHint: "Minor trivia \u2014 does not change how the bake sale succeeded."
        },
        {
          id: "b_c2",
          text: "A sudden rainstorm forced them to move their tables indoors away from the courtyard.",
          category: "core",
          beat: "but",
          feedbackHint: "Key point: But (the sudden problem)."
        },
        {
          id: "b_tr2",
          text: "The rain began falling ten minutes before the afternoon dismissal bell.",
          category: "trivia",
          feedbackHint: "Minor trivia \u2014 exact minute timing is less important than the big events."
        },
        {
          id: "b_c3",
          text: "Students posted hallway arrow signs to guide families to the gym and reached their goal.",
          category: "core",
          beat: "so_then",
          feedbackHint: "Key point: So / Then (solution & ending)."
        },
        {
          id: "b_op2",
          text: "Soccer is easily the most exciting recess game in elementary school.",
          category: "opinion",
          feedbackHint: 'Opinion detected ("most exciting") \u2014 stick to what happened!'
        }
      ]
    },
    {
      id: "puppy",
      editionNumber: 5,
      title: "The Stray Puppy Rescue",
      passage: "While walking home from soccer practice, Leo and his dad spotted a shivering brown puppy near the park benches and wanted to reunite it with its owner. Unfortunately, the puppy had no ID tag on its collar and kept ducking beneath a prickly holly bush whenever anyone stepped close. Across the street, a yellow mail truck stopped at three mailboxes. Leo gently set down a cup of water and a dog biscuit until the puppy stepped out, and then they drove it to the neighborhood veterinarian to scan its microchip. Within an hour, the vet phoned the relieved family to come pick up their pet.",
      targetMaxWords: 48,
      clauses: [
        {
          id: "p_c1",
          text: "Leo and his dad wanted to return a lost brown puppy they found at the park.",
          category: "core",
          beat: "who_wanted",
          feedbackHint: "Key point: Who & Wanted."
        },
        {
          id: "p_tr1",
          text: "A yellow mail truck stopped at three mailboxes across the street.",
          category: "trivia",
          feedbackHint: "Minor trivia \u2014 the mail truck is unrelated background detail."
        },
        {
          id: "p_c2",
          text: "The frightened puppy had no collar tag and kept hiding under a bush.",
          category: "core",
          beat: "but",
          feedbackHint: "Key point: But (the challenge)."
        },
        {
          id: "p_op1",
          text: "People who forget to put tags on their pets are terribly careless.",
          category: "opinion",
          feedbackHint: 'Opinion detected ("terribly careless") \u2014 do not blame or judge!'
        },
        {
          id: "p_c3",
          text: "They coaxed it out with water and had a vet scan its microchip to reunite it with its family.",
          category: "core",
          beat: "so_then",
          feedbackHint: "Key point: So / Then (how they solved it)."
        },
        {
          id: "p_op2",
          text: "Brown puppies are definitely the cutest animals anyone could ever adopt.",
          category: "opinion",
          feedbackHint: 'Opinion detected ("definitely the cutest") \u2014 leave out opinions!'
        },
        {
          id: "p_tr2",
          text: "The holly bush next to the park benches had prickly green leaves.",
          category: "trivia",
          feedbackHint: "Minor trivia \u2014 small plant detail that wastes space."
        }
      ]
    },
    {
      id: "birdhouse",
      editionNumber: 6,
      title: "The Cedar Birdhouse Project",
      passage: "The school nature club planned to build ten cedar birdhouses before migrating bluebirds returned in April. Halfway through Saturday\u2019s workshop, the students squeezed the last drop out of their wood glue bottles and had no way to hold the remaining roofs together. The workshop wall had a round brass clock that ticked softly above the supply cabinet. Mr. Alvarez, the shop teacher, showed the club how to fasten the wooden joints securely with small brass nails and lightweight hammers instead. By afternoon, all ten sturdy birdhouses were mounted along the schoolyard fence in time for nesting season.",
      targetMaxWords: 46,
      clauses: [
        {
          id: "n_tr1",
          text: "A round brass clock ticked softly above the workshop supply cabinet.",
          category: "trivia",
          feedbackHint: "Minor trivia \u2014 the wall clock does not affect the project."
        },
        {
          id: "n_c1",
          text: "The nature club wanted to build ten cedar birdhouses before bluebirds returned.",
          category: "core",
          beat: "who_wanted",
          feedbackHint: "Key point: Who & Wanted."
        },
        {
          id: "n_op1",
          text: "Woodworking with real hammers is way more fun than reading textbooks.",
          category: "opinion",
          feedbackHint: 'Opinion detected ("way more fun") \u2014 keep the summary neutral!'
        },
        {
          id: "n_c2",
          text: "They ran out of wood glue halfway through and could not attach the remaining roofs.",
          category: "core",
          beat: "but",
          feedbackHint: "Key point: But (the obstacle)."
        },
        {
          id: "n_tr2",
          text: "The club met on a Saturday morning inside the school workshop.",
          category: "trivia",
          feedbackHint: "Minor trivia \u2014 minor time/place detail instead of a main event."
        },
        {
          id: "n_c3",
          text: "The shop teacher taught them to use small brass nails, finishing all ten birdhouses in time.",
          category: "core",
          beat: "so_then",
          feedbackHint: "Key point: So / Then (solution & outcome)."
        },
        {
          id: "n_op2",
          text: "Mr. Alvarez is without a doubt the greatest teacher at the whole school.",
          category: "opinion",
          feedbackHint: 'Opinion detected ("greatest teacher") \u2014 report facts, not praise!'
        }
      ]
    }
  ];

  // src/systems/evaluator.ts
  function countWords(text) {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }
  function evaluateSummaryGauge(level, selectedIds) {
    const selectedClauses = selectedIds.map((id) => level.clauses.find((c) => c.id === id)).filter((c) => Boolean(c));
    const selectedCount = selectedClauses.length;
    const coreCount = selectedClauses.filter((c) => c.category === "core").length;
    const opinionCount = selectedClauses.filter((c) => c.category === "opinion").length;
    const triviaCount = selectedClauses.filter((c) => c.category === "trivia").length;
    const wordCount = selectedClauses.reduce((acc, c) => acc + countWords(c.text), 0);
    const completeness = Math.round(coreCount / 3 * 100);
    let conciseness = 100;
    conciseness -= triviaCount * 28;
    conciseness -= opinionCount * 36;
    if (wordCount > level.targetMaxWords) {
      conciseness -= Math.min(30, (wordCount - level.targetMaxWords) * 3);
    }
    conciseness = Math.max(10, Math.min(100, Math.round(conciseness)));
    const inGreenZone = selectedCount === 3 && coreCount === 3 && opinionCount === 0 && triviaCount === 0;
    let needleAngleDeg = 0;
    let beamTiltDeg = 0;
    if (inGreenZone) {
      needleAngleDeg = 0;
      beamTiltDeg = 0;
    } else if (opinionCount > 0) {
      needleAngleDeg = Math.min(54, 34 + opinionCount * 10 + triviaCount * 4);
      beamTiltDeg = 13;
    } else if (triviaCount > 0) {
      needleAngleDeg = Math.min(44, 24 + triviaCount * 10 - (3 - selectedCount) * 6);
      beamTiltDeg = 9;
    } else {
      const missing = 3 - coreCount;
      needleAngleDeg = -Math.min(54, missing * 18);
      beamTiltDeg = -Math.min(14, missing * 4.5);
    }
    let statusTone = "neutral";
    let statusLabel = "Ready to Condense";
    let hintText = "Toggle 3 key points (Who/Wanted, But, So/Then) into the slots.";
    if (inGreenZone) {
      statusTone = "green";
      statusLabel = "Objective & Complete!";
      hintText = "Precision balance achieved \u2014 locking heavy steel gears!";
    } else if (opinionCount > 0) {
      statusTone = "bias";
      statusLabel = "Bias Flagged \u2022 Ink Draining!";
      const firstOpinion = selectedClauses.find((c) => c.category === "opinion");
      hintText = firstOpinion ? firstOpinion.feedbackHint : "Remove personal opinion clauses to stop Editorial Ink drain!";
    } else if (triviaCount > 0) {
      statusTone = "amber";
      statusLabel = "Minor Trivia \u2022 Too Cluttered";
      const firstTrivia = selectedClauses.find((c) => c.category === "trivia");
      hintText = firstTrivia ? firstTrivia.feedbackHint : "Swap minor background details for a main story event.";
    } else if (selectedCount > 0) {
      statusTone = "amber";
      const remaining = 3 - coreCount;
      statusLabel = `Incomplete (${coreCount}/3 Key Points)`;
      hintText = remaining === 1 ? "Great start! Add 1 more core story event to reach the green zone." : `Good choice! Add ${remaining} more core story events (Who/Wanted, But, So/Then).`;
    }
    return {
      selectedCount,
      coreCount,
      opinionCount,
      triviaCount,
      wordCount,
      targetMaxWords: level.targetMaxWords,
      completeness,
      conciseness,
      needleAngleDeg,
      beamTiltDeg,
      inGreenZone,
      statusTone,
      statusLabel,
      hintText
    };
  }
  function formatOrderedSummary(level, selectedIds) {
    const beatOrder = {
      who_wanted: 0,
      but: 1,
      so_then: 2
    };
    const clauses = selectedIds.map((id) => level.clauses.find((c) => c.id === id)).filter((c) => Boolean(c));
    clauses.sort((a, b) => {
      const oa = a.beat ? beatOrder[a.beat] : 9;
      const ob = b.beat ? beatOrder[b.beat] : 9;
      return oa - ob;
    });
    return clauses.map((c) => c.text).join(" ");
  }

  // src/ui/DeskUI.ts
  var DeskUI = class {
    bus;
    audio;
    // Core game state
    screen = "title";
    levelIndex = 0;
    score = 0;
    ink = 100;
    inkRemainingSamples = [];
    selectedClauseIds = [];
    smudgesCleared = 0;
    smudges = [];
    nextSmudgeId = 1;
    smudgeSpawnTimer = 5.5;
    biasWarningCooldown = 0;
    lockModalTimer = -1;
    paused = false;
    // Smooth dial animation state
    currentNeedleDeg = -52;
    targetNeedleDeg = -52;
    currentBeamDeg = -12;
    targetBeamDeg = -12;
    lastEval;
    // DOM references
    titleScreen = document.getElementById("title-screen");
    startBtn = document.getElementById("start-btn");
    uiRoot = document.getElementById("ui-root");
    smudgeLayer = document.getElementById("smudge-layer");
    hudEdition = document.getElementById("hud-edition");
    hudScore = document.getElementById("hud-score");
    hudSmudges = document.getElementById("hud-smudges");
    inkMeterWrap = document.getElementById("ink-meter-wrap");
    inkBarFill = document.getElementById("ink-bar-fill");
    inkPct = document.getElementById("ink-pct");
    helpBtn = document.getElementById("help-btn");
    muteBtn = document.getElementById("mute-btn");
    passageEditionTag = document.getElementById("passage-edition-tag");
    passageTitle = document.getElementById("passage-title");
    passageBody = document.getElementById("passage-body");
    dialNeedle = document.getElementById("dial-needle");
    fulcrumBeam = document.getElementById("fulcrum-beam");
    gaugeStatusBadge = document.getElementById("gauge-status-badge");
    wordCountPill = document.getElementById("word-count-pill");
    gaugeHint = document.getElementById("gauge-hint");
    completenessPct = document.getElementById("completeness-pct");
    completenessFill = document.getElementById("completeness-fill");
    concisenessPct = document.getElementById("conciseness-pct");
    concisenessFill = document.getElementById("conciseness-fill");
    slotsCount = document.getElementById("slots-count");
    slotsRow = document.getElementById("slots-row");
    clausesGrid = document.getElementById("clauses-grid");
    lockModal = document.getElementById("lock-modal");
    lockModalTitle = document.getElementById("lock-modal-title");
    lockSummaryText = document.getElementById("lock-summary-text");
    lockBonus = document.getElementById("lock-bonus");
    lockWords = document.getElementById("lock-words");
    nextEditionBtn = document.getElementById("next-edition-btn");
    inkModal = document.getElementById("ink-modal");
    retryEditionBtn = document.getElementById("retry-edition-btn");
    helpModal = document.getElementById("help-modal");
    closeHelpBtn = document.getElementById("close-help-btn");
    victoryModal = document.getElementById("victory-modal");
    victoryRank = document.getElementById("victory-rank");
    vicScore = document.getElementById("vic-score");
    vicSmudges = document.getElementById("vic-smudges");
    vicInk = document.getElementById("vic-ink");
    playAgainBtn = document.getElementById("play-again-btn");
    gamepadPrevButtons = [];
    constructor(bus, audio) {
      this.bus = bus;
      this.audio = audio;
      this.lastEval = evaluateSummaryGauge(PASSAGE_LEVELS[0], []);
      this.bindEvents();
      this.updateMuteLabel();
    }
    setReady() {
      this.startBtn.disabled = false;
      this.startBtn.textContent = "Start Press";
    }
    bindEvents() {
      this.startBtn.addEventListener("click", () => this.startGame());
      this.nextEditionBtn.addEventListener("click", () => this.advanceEdition());
      this.retryEditionBtn.addEventListener("click", () => this.retryCurrentEdition());
      this.playAgainBtn.addEventListener("click", () => this.startGame());
      this.helpBtn.addEventListener("click", () => {
        this.audio.playSfx("toggle_in", { volume: 0.45 });
        this.helpModal.classList.remove("hidden");
        this.paused = true;
      });
      this.closeHelpBtn.addEventListener("click", () => {
        this.audio.playSfx("toggle_out", { volume: 0.45 });
        this.helpModal.classList.add("hidden");
        this.paused = false;
      });
      this.muteBtn.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteLabel();
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          this.audio.toggleMute();
          this.updateMuteLabel();
          return;
        }
        if (e.key === "Escape" && !this.helpModal.classList.contains("hidden")) {
          this.helpModal.classList.add("hidden");
          this.paused = false;
          return;
        }
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ") && !this.startBtn.disabled) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen === "locked" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.advanceEdition();
          return;
        }
        if (this.screen === "out_of_ink" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.retryCurrentEdition();
          return;
        }
        if (this.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (this.screen === "playing" && !this.paused) {
          const num = parseInt(e.key, 10);
          if (num >= 1 && num <= 7) {
            const level = this.currentLevel();
            const clause = level.clauses[num - 1];
            if (clause) this.toggleClause(clause.id);
          }
        }
      });
    }
    updateMuteLabel() {
      this.muteBtn.textContent = this.audio.isMuted() ? "SFX OFF" : "SFX ON";
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("gear_lock", { volume: 0.55 });
      this.screen = "playing";
      this.levelIndex = 0;
      this.score = 0;
      this.ink = 100;
      this.inkRemainingSamples = [];
      this.smudgesCleared = 0;
      this.paused = false;
      this.titleScreen.classList.add("hidden");
      this.victoryModal.classList.add("hidden");
      this.lockModal.classList.add("hidden");
      this.inkModal.classList.add("hidden");
      this.helpModal.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
      this.loadEdition(0);
    }
    currentLevel() {
      return PASSAGE_LEVELS[this.levelIndex] ?? PASSAGE_LEVELS[0];
    }
    loadEdition(index) {
      this.levelIndex = index;
      this.selectedClauseIds = [];
      this.ink = Math.min(100, Math.max(70, this.ink + 20));
      if (index === 0) this.ink = 100;
      this.screen = "playing";
      this.clearAllSmudges();
      this.smudgeSpawnTimer = 5;
      this.biasWarningCooldown = 0;
      const level = this.currentLevel();
      this.passageEditionTag.textContent = `Edition No. ${level.editionNumber}`;
      this.passageTitle.textContent = level.title;
      this.passageBody.textContent = level.passage;
      this.renderClauses();
      this.recomputeGauge(false);
      this.renderHud();
      this.bus.emit("gear-state", "working");
    }
    toggleClause(clauseId) {
      if (this.screen !== "playing" || this.paused) return;
      this.audio.unlockAndStartBgm();
      const idx = this.selectedClauseIds.indexOf(clauseId);
      if (idx >= 0) {
        this.selectedClauseIds.splice(idx, 1);
        this.audio.playSfx("toggle_out", { volume: 0.65, jitter: 0.04 });
      } else {
        if (this.selectedClauseIds.length >= 3) {
          const level = this.currentLevel();
          const nonCoreIdx = this.selectedClauseIds.findIndex((id) => {
            const c = level.clauses.find((item) => item.id === id);
            return c && c.category !== "core";
          });
          if (nonCoreIdx >= 0) {
            this.selectedClauseIds.splice(nonCoreIdx, 1);
          } else {
            this.selectedClauseIds.pop();
          }
        }
        this.selectedClauseIds.push(clauseId);
        const clause = this.currentLevel().clauses.find((c) => c.id === clauseId);
        if (clause?.category === "opinion") {
          this.audio.playSfx("ink_warning", { volume: 0.7 });
        } else {
          this.audio.playSfx("toggle_in", { volume: 0.7, jitter: 0.04 });
        }
      }
      this.renderClauses();
      this.recomputeGauge(true);
    }
    recomputeGauge(checkLockIn) {
      const level = this.currentLevel();
      const ev = evaluateSummaryGauge(level, this.selectedClauseIds);
      this.lastEval = ev;
      this.targetNeedleDeg = ev.needleAngleDeg;
      this.targetBeamDeg = ev.beamTiltDeg;
      this.gaugeStatusBadge.textContent = ev.statusLabel;
      this.gaugeStatusBadge.className = "";
      if (ev.statusTone === "green") this.gaugeStatusBadge.classList.add("green");
      else if (ev.statusTone === "amber") this.gaugeStatusBadge.classList.add("amber");
      else if (ev.statusTone === "bias") this.gaugeStatusBadge.classList.add("bias");
      this.wordCountPill.textContent = `${ev.wordCount} / ${ev.targetMaxWords} words`;
      this.gaugeHint.textContent = ev.hintText;
      this.completenessPct.textContent = `${ev.completeness}%`;
      this.completenessFill.style.width = `${ev.completeness}%`;
      this.completenessFill.style.background = ev.completeness === 100 ? "#37a365" : "#d69738";
      this.concisenessPct.textContent = `${ev.conciseness}%`;
      this.concisenessFill.style.width = `${ev.conciseness}%`;
      this.concisenessFill.style.background = ev.opinionCount > 0 ? "#c94435" : ev.conciseness >= 80 ? "#37a365" : "#d69738";
      this.renderSlots();
      if (ev.opinionCount > 0) {
        this.bus.emit("gear-state", "bias");
        this.inkMeterWrap.classList.add("draining");
      } else if (ev.inGreenZone) {
        this.bus.emit("gear-state", "locked");
        this.inkMeterWrap.classList.remove("draining");
      } else {
        this.bus.emit("gear-state", "working");
        this.inkMeterWrap.classList.remove("draining");
      }
      if (checkLockIn && ev.inGreenZone) {
        this.triggerEditionLockIn(ev);
      }
    }
    renderSlots() {
      const level = this.currentLevel();
      this.slotsCount.textContent = `${this.selectedClauseIds.length} / 3 SLOTS`;
      this.slotsRow.innerHTML = "";
      for (let i = 0; i < 3; i++) {
        const id = this.selectedClauseIds[i];
        const clause = id ? level.clauses.find((c) => c.id === id) : void 0;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "summary-slot";
        if (clause) {
          btn.classList.add("filled", clause.category);
          const badgeText = clause.category === "core" ? "OBJECTIVE" : clause.category === "opinion" ? "OPINION -INK" : "MINOR TRIVIA";
          btn.innerHTML = `
          <div class="slot-top">
            <span>SLOT ${i + 1}</span>
            <span class="slot-badge ${clause.category}">${badgeText} \xD7</span>
          </div>
          <div class="slot-text">${clause.text}</div>
        `;
          btn.addEventListener("click", () => this.toggleClause(clause.id));
        } else {
          btn.innerHTML = `
          <div class="slot-top"><span>SLOT ${i + 1}</span><span>EMPTY</span></div>
          <div class="slot-placeholder">Tap a clause below...</div>
        `;
        }
        this.slotsRow.appendChild(btn);
      }
    }
    renderClauses() {
      const level = this.currentLevel();
      this.clausesGrid.innerHTML = "";
      level.clauses.forEach((clause, idx) => {
        const isSelected = this.selectedClauseIds.includes(clause.id);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "clause-card";
        btn.dataset.clauseId = clause.id;
        if (isSelected) {
          btn.classList.add("selected", clause.category);
        }
        btn.innerHTML = `
        <span class="clause-num">${idx + 1}</span>
        <span class="clause-text">${clause.text}</span>
      `;
        btn.addEventListener("click", () => this.toggleClause(clause.id));
        this.clausesGrid.appendChild(btn);
      });
    }
    triggerEditionLockIn(ev) {
      this.screen = "locked";
      this.clearAllSmudges();
      this.bus.emit("trigger-lock-in");
      this.audio.playSfx("gear_lock", { volume: 0.85 });
      setTimeout(() => this.audio.playSfx("hydraulic_press", { volume: 0.72 }), 140);
      setTimeout(() => this.audio.playSfx("chime_success", { volume: 0.8 }), 420);
      const inkBonus = Math.round(this.ink);
      const editionBonus = 100 + inkBonus;
      this.score += editionBonus;
      this.inkRemainingSamples.push(Math.round(this.ink));
      this.renderHud();
      const level = this.currentLevel();
      this.lockModalTitle.textContent = `${level.title} \u2014 Condensed!`;
      this.lockSummaryText.textContent = formatOrderedSummary(level, this.selectedClauseIds);
      this.lockBonus.textContent = `+${editionBonus}`;
      this.lockWords.textContent = `${ev.wordCount}`;
      const isLast = this.levelIndex >= PASSAGE_LEVELS.length - 1;
      this.nextEditionBtn.textContent = isLast ? "Finish Shift" : "Next Edition";
      setTimeout(() => {
        if (this.screen === "locked") {
          this.lockModal.classList.remove("hidden");
        }
      }, 650);
    }
    advanceEdition() {
      this.audio.playSfx("toggle_in", { volume: 0.55 });
      this.lockModal.classList.add("hidden");
      if (this.levelIndex + 1 < PASSAGE_LEVELS.length) {
        this.loadEdition(this.levelIndex + 1);
      } else {
        this.showVictory();
      }
    }
    retryCurrentEdition() {
      this.audio.playSfx("gear_lock", { volume: 0.6 });
      this.inkModal.classList.add("hidden");
      this.ink = 100;
      this.loadEdition(this.levelIndex);
    }
    showVictory() {
      this.screen = "gameover";
      this.clearAllSmudges();
      this.audio.playSfx("chime_success", { volume: 0.9 });
      const avgInk = this.inkRemainingSamples.length > 0 ? Math.round(
        this.inkRemainingSamples.reduce((a, b) => a + b, 0) / this.inkRemainingSamples.length
      ) : Math.round(this.ink);
      let rank = "Junior Copy Editor";
      if (this.score >= 1150 && avgInk >= 80) rank = "Master Digest Editor!";
      else if (this.score >= 950) rank = "Senior Press Editor!";
      this.victoryRank.textContent = rank;
      this.vicScore.textContent = `${this.score}`;
      this.vicSmudges.textContent = `${this.smudgesCleared}`;
      this.vicInk.textContent = `${avgInk}%`;
      this.victoryModal.classList.remove("hidden");
    }
    renderHud() {
      this.hudEdition.textContent = `${this.levelIndex + 1} / ${PASSAGE_LEVELS.length}`;
      this.hudScore.textContent = `${this.score}`;
      this.hudSmudges.textContent = `${this.smudgesCleared}`;
      const clampedInk = Math.max(0, Math.min(100, Math.round(this.ink)));
      this.inkBarFill.style.width = `${clampedInk}%`;
      this.inkPct.textContent = `${clampedInk}%`;
      if (clampedInk <= 30) this.inkBarFill.classList.add("low");
      else this.inkBarFill.classList.remove("low");
    }
    // Floating Ink Smudge system
    spawnSmudge() {
      if (this.smudges.length >= 3) return;
      const fromLeft = Math.random() < 0.5;
      const x = fromLeft ? 10 : 90;
      const y = 24 + Math.random() * 54;
      const vx = (fromLeft ? 1 : -1) * (4.2 + Math.random() * 3.8);
      const vy = (Math.random() - 0.5) * 3.2;
      const el = document.createElement("div");
      el.className = "ink-smudge-node";
      el.title = "Click or flick away ink smudge!";
      el.innerHTML = `
      <img src="assets/sprites/ink_smudge.png" alt="Ink Smudge" draggable="false" />
      <span class="ink-smudge-tag">FLICK!</span>
    `;
      const entity = {
        id: this.nextSmudgeId++,
        x,
        y,
        vx,
        vy,
        rot: Math.random() * 360,
        vrot: (Math.random() - 0.5) * 35,
        el
      };
      const flickHandler = (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        this.flickSmudge(entity.id);
      };
      el.addEventListener("pointerdown", flickHandler);
      this.smudgeLayer.appendChild(el);
      this.smudges.push(entity);
      this.syncSmudgeElement(entity);
    }
    flickSmudge(id) {
      const idx = this.smudges.findIndex((s2) => s2.id === id);
      if (idx < 0) return;
      const s = this.smudges[idx];
      this.smudges.splice(idx, 1);
      this.audio.playSfx("smudge_flick", { volume: 0.72, jitter: 0.08 });
      this.bus.emit("smudge-burst", s.x / 100, s.y / 100);
      s.el.style.pointerEvents = "none";
      s.el.style.transform = `translate(-50%, -50%) translate(${s.vx >= 0 ? 110 : -110}px, -90px) rotate(${s.rot + 140}deg) scale(0.35)`;
      s.el.style.opacity = "0";
      setTimeout(() => s.el.remove(), 220);
      this.smudgesCleared += 1;
      this.score += 15;
      this.ink = Math.min(100, this.ink + 6);
      this.renderHud();
    }
    flickAllSmudges() {
      const ids = this.smudges.map((s) => s.id);
      ids.forEach((id) => this.flickSmudge(id));
      return ids.length;
    }
    clearAllSmudges() {
      for (const s of this.smudges) {
        s.el.remove();
      }
      this.smudges = [];
    }
    syncSmudgeElement(s) {
      s.el.style.left = `${s.x}%`;
      s.el.style.top = `${s.y}%`;
      s.el.style.transform = `translate(-50%, -50%) rotate(${s.rot.toFixed(1)}deg)`;
    }
    step(dt) {
      const lerp = Math.min(1, dt * 10);
      this.currentNeedleDeg += (this.targetNeedleDeg - this.currentNeedleDeg) * lerp;
      this.currentBeamDeg += (this.targetBeamDeg - this.currentBeamDeg) * lerp;
      this.dialNeedle.setAttribute("transform", `rotate(${this.currentNeedleDeg.toFixed(2)} 105 84)`);
      this.fulcrumBeam.setAttribute("transform", `rotate(${this.currentBeamDeg.toFixed(2)} 105 84)`);
      this.pollGamepad();
      if (this.screen === "locked" && this.lockModalTimer >= 0) {
        this.lockModalTimer -= dt;
        if (this.lockModalTimer <= 0) {
          this.lockModalTimer = -1;
          this.lockModal.classList.remove("hidden");
        }
        return;
      }
      if (this.screen !== "playing" || this.paused) return;
      if (this.lastEval.opinionCount > 0) {
        const drainRate = 6.5 * this.lastEval.opinionCount;
        this.ink = Math.max(0, this.ink - drainRate * dt);
        this.biasWarningCooldown -= dt;
        if (this.biasWarningCooldown <= 0) {
          this.biasWarningCooldown = 2.4;
          this.audio.playSfx("ink_warning", { volume: 0.38 });
        }
        this.renderHud();
        if (this.ink <= 0) {
          this.screen = "out_of_ink";
          this.clearAllSmudges();
          this.audio.playSfx("out_of_ink", { volume: 0.78 });
          this.inkMeterWrap.classList.remove("draining");
          this.inkModal.classList.remove("hidden");
          return;
        }
      }
      this.smudgeSpawnTimer -= dt;
      if (this.smudgeSpawnTimer <= 0) {
        this.spawnSmudge();
        this.smudgeSpawnTimer = 6.5 + Math.random() * 3;
      }
      for (let i = this.smudges.length - 1; i >= 0; i--) {
        const s = this.smudges[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.vrot * dt;
        if (s.y < 18 || s.y > 84) s.vy *= -1;
        if (s.x < -8 || s.x > 108) {
          s.el.remove();
          this.smudges.splice(i, 1);
        } else {
          this.syncSmudgeElement(s);
        }
      }
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.gamepadPrevButtons[idx];
      if (justPressed(0) || justPressed(9)) {
        if (this.screen === "title" && !this.startBtn.disabled) this.startGame();
        else if (this.screen === "locked") this.advanceEdition();
        else if (this.screen === "out_of_ink") this.retryCurrentEdition();
        else if (this.screen === "gameover") this.startGame();
      }
      if (this.screen === "playing" && justPressed(2)) {
        this.flickAllSmudges();
      }
      this.gamepadPrevButtons = pad.buttons.map((b) => Boolean(b?.pressed));
    }
    setPaused(p) {
      this.paused = p;
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: this.ink > 0 ? 1 : 0,
        ink: Math.round(this.ink),
        levelIndex: this.levelIndex,
        totalLevels: PASSAGE_LEVELS.length,
        selectedClauseIds: [...this.selectedClauseIds],
        smudgesCleared: this.smudgesCleared,
        activeSmudges: this.smudges.length,
        inGreenZone: this.lastEval.inGreenZone,
        player: { x: 0, y: 0 }
      };
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const bus = new eventemitter3_default();
    const audio = new PressAudio();
    void audio.preload();
    const deskUI = new DeskUI(bus, audio);
    const workshopScene = new PressWorkshopScene(bus);
    bus.once("scene-ready", () => {
      deskUI.setReady();
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#27221c",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        antialias: true
      },
      scene: [workshopScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
    let lastTs = performance.now();
    const tick = (ts) => {
      const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1e3));
      lastTs = ts;
      deskUI.step(dt);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    window.game = {
      get state() {
        return deskUI.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          deskUI.step(dt);
        }
      },
      pause() {
        deskUI.setPaused(true);
        game.scene.pause("PressWorkshopScene");
      },
      resume() {
        deskUI.setPaused(false);
        game.scene.resume("PressWorkshopScene");
      },
      startGame() {
        deskUI.startGame();
      },
      toggleClause(clauseId) {
        deskUI.toggleClause(clauseId);
      },
      flickAllSmudges() {
        return deskUI.flickAllSmudges();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLThOaFcxZi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9zY2VuZXMvUHJlc3NXb3Jrc2hvcFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9wYXNzYWdlcy50cyIsICIuLi9zcmMvc3lzdGVtcy9ldmFsdWF0b3IudHMiLCAiLi4vc3JjL3VpL0Rlc2tVSS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IFByZXNzV29ya3Nob3BTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1ByZXNzV29ya3Nob3BTY2VuZSc7XG5pbXBvcnQgeyBQcmVzc0F1ZGlvIH0gZnJvbSAnLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB7IERlc2tVSSB9IGZyb20gJy4vdWkvRGVza1VJJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIHdpdGggZmFsbGJhY2sgZm9udHMgaWYgYnJvd3NlciBibG9ja3MgZm9udCByZWFkaW5lc3NcbiAgICB9XG4gIH1cblxuICBjb25zdCBidXMgPSBuZXcgRXZlbnRFbWl0dGVyKCk7XG4gIGNvbnN0IGF1ZGlvID0gbmV3IFByZXNzQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3QgZGVza1VJID0gbmV3IERlc2tVSShidXMsIGF1ZGlvKTtcbiAgY29uc3Qgd29ya3Nob3BTY2VuZSA9IG5ldyBQcmVzc1dvcmtzaG9wU2NlbmUoYnVzKTtcblxuICBidXMub25jZSgnc2NlbmUtcmVhZHknLCAoKSA9PiB7XG4gICAgZGVza1VJLnNldFJlYWR5KCk7XG4gIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzI3MjIxYycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgfSxcbiAgICBzY2VuZTogW3dvcmtzaG9wU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICAvLyA2MCBIeiBVSSAmIHNpbXVsYXRpb24gbG9vcCBzeW5jZWQgdG8gckFGXG4gIGxldCBsYXN0VHMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgY29uc3QgdGljayA9ICh0czogbnVtYmVyKSA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAodHMgLSBsYXN0VHMpIC8gMTAwMCkpO1xuICAgIGxhc3RUcyA9IHRzO1xuICAgIGRlc2tVSS5zdGVwKGR0KTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH07XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcblxuICAvLyBFeHBvc2UgdHlwZWQgd2luZG93LmdhbWUgaGFuZGxlIGZvciBkZXRlcm1pbmlzdGljIHRlc3RpbmcgJiBkZWJ1Z2dpbmdcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGRlc2tVSS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBkZXNrVUkuc3RlcChkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGRlc2tVSS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICBnYW1lLnNjZW5lLnBhdXNlKCdQcmVzc1dvcmtzaG9wU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGRlc2tVSS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgZ2FtZS5zY2VuZS5yZXN1bWUoJ1ByZXNzV29ya3Nob3BTY2VuZScpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgZGVza1VJLnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgdG9nZ2xlQ2xhdXNlKGNsYXVzZUlkOiBzdHJpbmcpIHtcbiAgICAgIGRlc2tVSS50b2dnbGVDbGF1c2UoY2xhdXNlSWQpO1xuICAgIH0sXG4gICAgZmxpY2tBbGxTbXVkZ2VzKCkge1xuICAgICAgcmV0dXJuIGRlc2tVSS5mbGlja0FsbFNtdWRnZXMoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnZXZlbnRlbWl0dGVyMyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NlbmVFdmVudHMge1xuICAnc2NlbmUtcmVhZHknOiAoKSA9PiB2b2lkO1xuICAnZ2Vhci1zdGF0ZSc6IChtb2RlOiAnaWRsZScgfCAnd29ya2luZycgfCAnYmlhcycgfCAnbG9ja2VkJykgPT4gdm9pZDtcbiAgJ3RyaWdnZXItbG9jay1pbic6ICgpID0+IHZvaWQ7XG4gICdzbXVkZ2UtYnVyc3QnOiAobm9ybVg6IG51bWJlciwgbm9ybVk6IG51bWJlcikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIFByZXNzV29ya3Nob3BTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYnVzITogRXZlbnRFbWl0dGVyO1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdlYXJMZWZ0QmlnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdlYXJMZWZ0U21hbGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2VhclJpZ2h0QmlnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdlYXJSaWdodFNtYWxsITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHByZXNzU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdlYXJNb2RlOiAnaWRsZScgfCAnd29ya2luZycgfCAnYmlhcycgfCAnbG9ja2VkJyA9ICdpZGxlJztcbiAgcHJpdmF0ZSBnZWFyU3BlZWQgPSAwLjI4O1xuICBwcml2YXRlIHByZXNzQmFzZVkgPSAwO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgb25HZWFyU3RhdGVCb3VuZD86IChtb2RlOiAnaWRsZScgfCAnd29ya2luZycgfCAnYmlhcycgfCAnbG9ja2VkJykgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvbkxvY2tJbkJvdW5kPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblNtdWRnZUJ1cnN0Qm91bmQ/OiAobm9ybVg6IG51bWJlciwgbm9ybVk6IG51bWJlcikgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihidXM6IEV2ZW50RW1pdHRlcikge1xuICAgIHN1cGVyKHsga2V5OiAnUHJlc3NXb3Jrc2hvcFNjZW5lJyB9KTtcbiAgICB0aGlzLmJ1cyA9IGJ1cztcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuZ2Vhck1vZGUgPSAnaWRsZSc7XG4gICAgdGhpcy5nZWFyU3BlZWQgPSAwLjI4O1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ193b3Jrc2hvcCcsICdhc3NldHMvYmFja2dyb3VuZHMvcHJlc3Nfd29ya3Nob3AucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGVlbF9nZWFyJywgJ2Fzc2V0cy9zcHJpdGVzL3N0ZWVsX2dlYXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoeWRyYXVsaWNfcHJlc3MnLCAnYXNzZXRzL3Nwcml0ZXMvaHlkcmF1bGljX3ByZXNzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaW5rX3NtdWRnZScsICdhc3NldHMvc3ByaXRlcy9pbmtfc211ZGdlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaW5rX2JvdHRsZScsICdhc3NldHMvc3ByaXRlcy9pbmtfYm90dGxlLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVuc3VyZVBhcnRpY2xlVGV4dHVyZSgpO1xuXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZ193b3Jrc2hvcCcpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gSW50ZXJsb2NraW5nIGhlYXZ5IHN0ZWVsIGdlYXJzIG9uIHRoZSBsZWZ0IGFuZCByaWdodCBwcmVzc3Jvb20gZWRnZXNcbiAgICB0aGlzLmdlYXJMZWZ0QmlnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N0ZWVsX2dlYXInKS5zZXRBbHBoYSgwLjg4KTtcbiAgICB0aGlzLmdlYXJMZWZ0U21hbGwgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3RlZWxfZ2VhcicpLnNldEFscGhhKDAuODIpO1xuICAgIHRoaXMuZ2VhclJpZ2h0QmlnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N0ZWVsX2dlYXInKS5zZXRBbHBoYSgwLjg4KTtcbiAgICB0aGlzLmdlYXJSaWdodFNtYWxsID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N0ZWVsX2dlYXInKS5zZXRBbHBoYSgwLjgyKTtcblxuICAgIC8vIEh5ZHJhdWxpYyBib29rLWNvbmRlbnNlciBwcmVzcyBjZW50ZXJlZCBpbiB1cHBlciB3b3Jrc2hvcCBiYWNrZHJvcFxuICAgIHRoaXMucHJlc3NTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnaHlkcmF1bGljX3ByZXNzJykuc2V0QWxwaGEoMC45KTtcblxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMub25HZWFyU3RhdGVCb3VuZCA9IChtb2RlKSA9PiB7XG4gICAgICB0aGlzLmdlYXJNb2RlID0gbW9kZTtcbiAgICAgIGlmIChtb2RlID09PSAnYmlhcycpIHtcbiAgICAgICAgdGhpcy5nZWFyTGVmdEJpZy5zZXRUaW50KDB4ZjJhNThjKTtcbiAgICAgICAgdGhpcy5nZWFyUmlnaHRCaWcuc2V0VGludCgweGYyYTU4Yyk7XG4gICAgICB9IGVsc2UgaWYgKG1vZGUgPT09ICdsb2NrZWQnKSB7XG4gICAgICAgIHRoaXMuZ2VhckxlZnRCaWcuc2V0VGludCgweDljZTNiOCk7XG4gICAgICAgIHRoaXMuZ2VhclJpZ2h0QmlnLnNldFRpbnQoMHg5Y2UzYjgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5nZWFyTGVmdEJpZy5jbGVhclRpbnQoKTtcbiAgICAgICAgdGhpcy5nZWFyUmlnaHRCaWcuY2xlYXJUaW50KCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIHRoaXMub25Mb2NrSW5Cb3VuZCA9ICgpID0+IHtcbiAgICAgIHRoaXMucGxheUxvY2tJbkVmZmVjdCgpO1xuICAgIH07XG5cbiAgICB0aGlzLm9uU211ZGdlQnVyc3RCb3VuZCA9IChub3JtWDogbnVtYmVyLCBub3JtWTogbnVtYmVyKSA9PiB7XG4gICAgICB0aGlzLnNwYXduSW5rUGFydGljbGVzKG5vcm1YICogdGhpcy5zY2FsZS53aWR0aCwgbm9ybVkgKiB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgfTtcblxuICAgIHRoaXMuYnVzLm9uKCdnZWFyLXN0YXRlJywgdGhpcy5vbkdlYXJTdGF0ZUJvdW5kKTtcbiAgICB0aGlzLmJ1cy5vbigndHJpZ2dlci1sb2NrLWluJywgdGhpcy5vbkxvY2tJbkJvdW5kKTtcbiAgICB0aGlzLmJ1cy5vbignc211ZGdlLWJ1cnN0JywgdGhpcy5vblNtdWRnZUJ1cnN0Qm91bmQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIGlmICh0aGlzLm9uR2VhclN0YXRlQm91bmQpIHRoaXMuYnVzLm9mZignZ2Vhci1zdGF0ZScsIHRoaXMub25HZWFyU3RhdGVCb3VuZCk7XG4gICAgICBpZiAodGhpcy5vbkxvY2tJbkJvdW5kKSB0aGlzLmJ1cy5vZmYoJ3RyaWdnZXItbG9jay1pbicsIHRoaXMub25Mb2NrSW5Cb3VuZCk7XG4gICAgICBpZiAodGhpcy5vblNtdWRnZUJ1cnN0Qm91bmQpIHRoaXMuYnVzLm9mZignc211ZGdlLWJ1cnN0JywgdGhpcy5vblNtdWRnZUJ1cnN0Qm91bmQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXMuZW1pdCgnc2NlbmUtcmVhZHknKTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlUGFydGljbGVUZXh0dXJlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRleHR1cmVzLmV4aXN0cygnc3BhcmtfZG90JykpIHJldHVybjtcbiAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9KTtcbiAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKDgsIDgsIDcpO1xuICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdzcGFya19kb3QnLCAxNiwgMTYpO1xuICAgIGcuZGVzdHJveSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZykgcmV0dXJuO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBjbGVhbmx5IGFjcm9zcyBhbnkgYXNwZWN0IHJhdGlvXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHdpZHRoIC8gdGhpcy5iZy53aWR0aCwgaGVpZ2h0IC8gdGhpcy5iZy5oZWlnaHQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBTY2FsZSBnZWFycyBwcm9wb3J0aW9uYWxseSB0byB2aWV3cG9ydCBoZWlnaHRcbiAgICBjb25zdCB1bml0ID0gTWF0aC5taW4od2lkdGgsIGhlaWdodCk7XG4gICAgY29uc3QgYmlnU2NhbGUgPSBNYXRoLm1heCgwLjI4LCAodW5pdCAqIDAuNDIpIC8gNTEyKTtcbiAgICBjb25zdCBzbWFsbFNjYWxlID0gYmlnU2NhbGUgKiAwLjU4O1xuXG4gICAgdGhpcy5nZWFyTGVmdEJpZy5zZXRTY2FsZShiaWdTY2FsZSkuc2V0UG9zaXRpb24od2lkdGggKiAwLjA1LCBoZWlnaHQgKiAwLjc4KTtcbiAgICB0aGlzLmdlYXJMZWZ0U21hbGwuc2V0U2NhbGUoc21hbGxTY2FsZSkuc2V0UG9zaXRpb24od2lkdGggKiAwLjE0LCBoZWlnaHQgKiAwLjkwKTtcblxuICAgIHRoaXMuZ2VhclJpZ2h0QmlnLnNldFNjYWxlKGJpZ1NjYWxlKS5zZXRQb3NpdGlvbih3aWR0aCAqIDAuOTUsIGhlaWdodCAqIDAuNzgpO1xuICAgIHRoaXMuZ2VhclJpZ2h0U21hbGwuc2V0U2NhbGUoc21hbGxTY2FsZSkuc2V0UG9zaXRpb24od2lkdGggKiAwLjg2LCBoZWlnaHQgKiAwLjkwKTtcblxuICAgIGNvbnN0IHByZXNzU2NhbGUgPSBNYXRoLm1heCgwLjQ1LCAodW5pdCAqIDAuMzQpIC8gMjU2KTtcbiAgICB0aGlzLnByZXNzQmFzZVkgPSBoZWlnaHQgKiAwLjE5O1xuICAgIHRoaXMucHJlc3NTcHJpdGUuc2V0U2NhbGUocHJlc3NTY2FsZSkuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIHRoaXMucHJlc3NCYXNlWSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwO1xuXG4gICAgbGV0IHRhcmdldFNwZWVkID0gMC4yNTtcbiAgICBpZiAodGhpcy5nZWFyTW9kZSA9PT0gJ3dvcmtpbmcnKSB0YXJnZXRTcGVlZCA9IDAuNTI7XG4gICAgZWxzZSBpZiAodGhpcy5nZWFyTW9kZSA9PT0gJ2JpYXMnKSB0YXJnZXRTcGVlZCA9IC0wLjM1O1xuICAgIGVsc2UgaWYgKHRoaXMuZ2Vhck1vZGUgPT09ICdsb2NrZWQnKSB0YXJnZXRTcGVlZCA9IDA7XG5cbiAgICB0aGlzLmdlYXJTcGVlZCArPSAodGFyZ2V0U3BlZWQgLSB0aGlzLmdlYXJTcGVlZCkgKiBNYXRoLm1pbigxLCBkdCAqIDYpO1xuXG4gICAgdGhpcy5nZWFyTGVmdEJpZy5yb3RhdGlvbiArPSB0aGlzLmdlYXJTcGVlZCAqIGR0O1xuICAgIHRoaXMuZ2VhckxlZnRTbWFsbC5yb3RhdGlvbiAtPSB0aGlzLmdlYXJTcGVlZCAqIDEuNjUgKiBkdDtcbiAgICB0aGlzLmdlYXJSaWdodEJpZy5yb3RhdGlvbiAtPSB0aGlzLmdlYXJTcGVlZCAqIGR0O1xuICAgIHRoaXMuZ2VhclJpZ2h0U21hbGwucm90YXRpb24gKz0gdGhpcy5nZWFyU3BlZWQgKiAxLjY1ICogZHQ7XG4gIH1cblxuICBwcml2YXRlIHBsYXlMb2NrSW5FZmZlY3QoKTogdm9pZCB7XG4gICAgdGhpcy5nZWFyTW9kZSA9ICdsb2NrZWQnO1xuICAgIHRoaXMuZ2VhckxlZnRCaWcuc2V0VGludCgweDljZTNiOCk7XG4gICAgdGhpcy5nZWFyUmlnaHRCaWcuc2V0VGludCgweDljZTNiOCk7XG5cbiAgICAvLyBIeWRyYXVsaWMgcHJlc3MgY29tcHJlc3Npb24gYm91bmNlXG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMucHJlc3NTcHJpdGUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnByZXNzU3ByaXRlLFxuICAgICAgeTogdGhpcy5wcmVzc0Jhc2VZICsgMjYsXG4gICAgICBzY2FsZVk6IHRoaXMucHJlc3NTcHJpdGUuc2NhbGVZICogMC45MixcbiAgICAgIGR1cmF0aW9uOiAyMTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZUluJyxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBob2xkOiAxNjAsXG4gICAgfSk7XG5cbiAgICAvLyBTdWJ0bGUgbWVjaGFuaWNhbCBjYW1lcmEgdGh1bXBcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA0KTtcblxuICAgIC8vIENlbGVicmF0b3J5IGJyYXNzICYgZW1lcmFsZCBzcGFya3MgZnJvbSBnZWFycyBhbmQgcHJlc3NcbiAgICBjb25zdCBzcGFya1BvaW50cyA9IFtcbiAgICAgIHsgeDogdGhpcy5nZWFyTGVmdEJpZy54ICsgMzAsIHk6IHRoaXMuZ2VhckxlZnRCaWcueSAtIDIwIH0sXG4gICAgICB7IHg6IHRoaXMuZ2VhclJpZ2h0QmlnLnggLSAzMCwgeTogdGhpcy5nZWFyUmlnaHRCaWcueSAtIDIwIH0sXG4gICAgICB7IHg6IHRoaXMuc2NhbGUud2lkdGggKiAwLjUsIHk6IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC4zNSB9LFxuICAgIF07XG4gICAgZm9yIChjb25zdCBwdCBvZiBzcGFya1BvaW50cykge1xuICAgICAgY29uc3QgZW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcyhwdC54LCBwdC55LCAnc3BhcmtfZG90Jywge1xuICAgICAgICBzcGVlZDogeyBtaW46IDkwLCBtYXg6IDI4MCB9LFxuICAgICAgICBhbmdsZTogeyBtaW46IDAsIG1heDogMzYwIH0sXG4gICAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjc1LCBlbmQ6IDAgfSxcbiAgICAgICAgYWxwaGE6IHsgc3RhcnQ6IDEsIGVuZDogMCB9LFxuICAgICAgICB0aW50OiBbMHhkZmJhNmIsIDB4NDVjNDdjLCAweGZmZjNjNF0sXG4gICAgICAgIGxpZmVzcGFuOiB7IG1pbjogNDUwLCBtYXg6IDg1MCB9LFxuICAgICAgICBncmF2aXR5WTogMjIwLFxuICAgICAgICBlbWl0dGluZzogZmFsc2UsXG4gICAgICB9KTtcbiAgICAgIGVtaXR0ZXIuZXhwbG9kZSgxOCk7XG4gICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoOTUwLCAoKSA9PiBlbWl0dGVyLmRlc3Ryb3koKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bklua1BhcnRpY2xlcyh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGVtaXR0ZXIgPSB0aGlzLmFkZC5wYXJ0aWNsZXMoeCwgeSwgJ3NwYXJrX2RvdCcsIHtcbiAgICAgIHNwZWVkOiB7IG1pbjogNzAsIG1heDogMjQwIH0sXG4gICAgICBhbmdsZTogeyBtaW46IDAsIG1heDogMzYwIH0sXG4gICAgICBzY2FsZTogeyBzdGFydDogMC42NSwgZW5kOiAwIH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMC45NSwgZW5kOiAwIH0sXG4gICAgICB0aW50OiBbMHgyNjMxNDcsIDB4NGI3YmMwLCAweGRmYmE2Yl0sXG4gICAgICBsaWZlc3BhbjogeyBtaW46IDMyMCwgbWF4OiA2MjAgfSxcbiAgICAgIGdyYXZpdHlZOiAxNjAsXG4gICAgICBlbWl0dGluZzogZmFsc2UsXG4gICAgfSk7XG4gICAgZW1pdHRlci5leHBsb2RlKDE2KTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNzAwLCAoKSA9PiBlbWl0dGVyLmRlc3Ryb3koKSk7XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3RvZ2dsZV9pbidcbiAgfCAndG9nZ2xlX291dCdcbiAgfCAnZ2Vhcl9sb2NrJ1xuICB8ICdoeWRyYXVsaWNfcHJlc3MnXG4gIHwgJ2NoaW1lX3N1Y2Nlc3MnXG4gIHwgJ2lua193YXJuaW5nJ1xuICB8ICdzbXVkZ2VfZmxpY2snXG4gIHwgJ291dF9vZl9pbmsnO1xuXG5leHBvcnQgY2xhc3MgUHJlc3NBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzIsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3N1bW1hcnlfY29uZGVuc2VyX3ByZXNzX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9wcmVzc3Jvb20ubXAzJyxcbiAgICAgICAgdG9nZ2xlX2luOiAnYXNzZXRzL2F1ZGlvL3RvZ2dsZV9pbi53YXYnLFxuICAgICAgICB0b2dnbGVfb3V0OiAnYXNzZXRzL2F1ZGlvL3RvZ2dsZV9vdXQud2F2JyxcbiAgICAgICAgZ2Vhcl9sb2NrOiAnYXNzZXRzL2F1ZGlvL2dlYXJfbG9jay53YXYnLFxuICAgICAgICBoeWRyYXVsaWNfcHJlc3M6ICdhc3NldHMvYXVkaW8vaHlkcmF1bGljX3ByZXNzLndhdicsXG4gICAgICAgIGNoaW1lX3N1Y2Nlc3M6ICdhc3NldHMvYXVkaW8vY2hpbWVfc3VjY2Vzcy53YXYnLFxuICAgICAgICBpbmtfd2FybmluZzogJ2Fzc2V0cy9hdWRpby9pbmtfd2FybmluZy53YXYnLFxuICAgICAgICBzbXVkZ2VfZmxpY2s6ICdhc3NldHMvYXVkaW8vc211ZGdlX2ZsaWNrLndhdicsXG4gICAgICAgIG91dF9vZl9pbms6ICdhc3NldHMvYXVkaW8vb3V0X29mX2luay53YXYnLFxuICAgICAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgaWYgYXVkaW8gZGVjb2RlIGlzIGRlZmVycmVkIHVudGlsIHVzZXIgZ2VzdHVyZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzAsIGZhZGVNczogNDUwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KGtleTogU2Z4S2V5LCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlcjsgbWluR2FwTXM/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9ICF0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICAgIHRoaXMubWFuYWdlci5zZXRNdXRlZChuZXh0KTtcbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgUGFzc2FnZUxldmVsIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUEFTU0FHRV9MRVZFTFM6IFBhc3NhZ2VMZXZlbFtdID0gW1xuICB7XG4gICAgaWQ6ICdnYXJkZW4nLFxuICAgIGVkaXRpb25OdW1iZXI6IDEsXG4gICAgdGl0bGU6ICdUaGUgU3VubnlzaWRlIENvbW11bml0eSBHYXJkZW4nLFxuICAgIHBhc3NhZ2U6XG4gICAgICAnTWF5YSBhbmQgaGVyIG5laWdoYm9ycyB3YW50ZWQgdG8gdHVybiB0aGUgZW1wdHkgY29ybmVyIGxvdCBvbiBNYXBsZSBTdHJlZXQgaW50byBhIHNoYXJlZCB2ZWdldGFibGUgZ2FyZGVuLiBIb3dldmVyLCB0aGUgc3VuLWJha2VkIHNvaWwgd2FzIHBhY2tlZCB3aXRoIHdlZWRzLCBicm9rZW4gYnJpY2tzLCBhbmQgZHJ5IHJvb3RzIHRoYXQgbWFkZSBwbGFudGluZyBpbXBvc3NpYmxlLiBNYXlhIHdvcmUgaGVyIGZhdm9yaXRlIHllbGxvdyBwb2xrYS1kb3QgcmFpbiBib290cyB0byB0aGUgaGFyZHdhcmUgc3RvcmUsIHdoZXJlIGJsdWUgd2F0ZXJpbmcgY2FucyBjb3N0IG5pbmUgZG9sbGFycy4gVG8gc29sdmUgdGhlIHByb2JsZW0sIHRoZSBuZWlnaGJvcnMgb3JnYW5pemVkIHR3byBTYXR1cmRheSB3b3JrZGF5cyB0byBjbGVhciB0aGUgZGVicmlzLCBoYXVsIGluIHJpY2ggY29tcG9zdCwgYW5kIGJ1aWxkIHJhaXNlZCBjZWRhciBiZWRzLiBCeSBsYXRlIHN1bW1lciwgdGhlIGxvdCBwcm9kdWNlZCBiYXNrZXRzIG9mIGNyaXNwIHRvbWF0b2VzIGFuZCBzcXVhc2ggZm9yIGV2ZXJ5IGZhbWlseSBvbiB0aGUgYmxvY2suJyxcbiAgICB0YXJnZXRNYXhXb3JkczogNDQsXG4gICAgY2xhdXNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2dfYzEnLFxuICAgICAgICB0ZXh0OiAnTWF5YSBhbmQgaGVyIG5laWdoYm9ycyB3YW50ZWQgdG8gdHVybiBhbiBlbXB0eSBjb3JuZXIgbG90IGludG8gYSB2ZWdldGFibGUgZ2FyZGVuLicsXG4gICAgICAgIGNhdGVnb3J5OiAnY29yZScsXG4gICAgICAgIGJlYXQ6ICd3aG9fd2FudGVkJyxcbiAgICAgICAgZmVlZGJhY2tIaW50OiAnS2V5IHBvaW50OiBXaG8gJiBXYW50ZWQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ19vcDEnLFxuICAgICAgICB0ZXh0OiAnSXQgd2FzIHRvdGFsbHkgdW5mYWlyIHRoYXQgbm9ib2R5IGNsZWFuZWQgdXAgdGhlIG1lc3N5IGxvdCBzb29uZXIuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdvcGluaW9uJyxcbiAgICAgICAgZmVlZGJhY2tIaW50OiAnT3BpbmlvbiBkZXRlY3RlZCAoXCJ0b3RhbGx5IHVuZmFpclwiKSBcdTIwMTQga2VlcCBzdW1tYXJpZXMgZmFjdHVhbCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnX3RyMScsXG4gICAgICAgIHRleHQ6ICdNYXlhIHdvcmUgaGVyIGZhdm9yaXRlIHllbGxvdyBwb2xrYS1kb3QgcmFpbiBib290cyB0byB0aGUgaGFyZHdhcmUgc3RvcmUuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICd0cml2aWEnLFxuICAgICAgICBmZWVkYmFja0hpbnQ6ICdNaW5vciB0cml2aWEgXHUyMDE0IE1heWFcdTIwMTlzIGJvb3RzIGFyZSBub3QgYSBtYWluIHBsb3QgZXZlbnQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ19jMicsXG4gICAgICAgIHRleHQ6ICdUaGUgZHJ5IHNvaWwgd2FzIGZ1bGwgb2Ygd2VlZHMgYW5kIGJyaWNrcywgbWFraW5nIHBsYW50aW5nIGltcG9zc2libGUuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdjb3JlJyxcbiAgICAgICAgYmVhdDogJ2J1dCcsXG4gICAgICAgIGZlZWRiYWNrSGludDogJ0tleSBwb2ludDogQnV0ICh0aGUgbWFpbiBwcm9ibGVtKS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnX3RyMicsXG4gICAgICAgIHRleHQ6ICdUaGUgaGFyZHdhcmUgc3RvcmUgc29sZCBibHVlIHdhdGVyaW5nIGNhbnMgZm9yIG5pbmUgZG9sbGFycyBlYWNoLicsXG4gICAgICAgIGNhdGVnb3J5OiAndHJpdmlhJyxcbiAgICAgICAgZmVlZGJhY2tIaW50OiAnTWlub3IgdHJpdmlhIFx1MjAxNCB0aGUgcHJpY2Ugb2Ygd2F0ZXJpbmcgY2FucyB3YXN0ZXMgc3VtbWFyeSBzcGFjZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdnX2MzJyxcbiAgICAgICAgdGV4dDogJ1RoZXkgaGVsZCB3b3JrZGF5cyB0byBjbGVhciB0aGUgbG90IGFuZCBhZGQgY29tcG9zdCwgaGFydmVzdGluZyB2ZWdldGFibGVzIGZvciB0aGUgYmxvY2suJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdjb3JlJyxcbiAgICAgICAgYmVhdDogJ3NvX3RoZW4nLFxuICAgICAgICBmZWVkYmFja0hpbnQ6ICdLZXkgcG9pbnQ6IFNvIC8gVGhlbiAoc29sdXRpb24gJiBlbmRpbmcpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2dfb3AyJyxcbiAgICAgICAgdGV4dDogJ0dyb3dpbmcgaG9tZWdyb3duIHRvbWF0b2VzIGlzIGhvbmVzdGx5IHRoZSBiZXN0IHdlZWtlbmQgaG9iYnkgYW55b25lIGNhbiBoYXZlLicsXG4gICAgICAgIGNhdGVnb3J5OiAnb3BpbmlvbicsXG4gICAgICAgIGZlZWRiYWNrSGludDogJ09waW5pb24gZGV0ZWN0ZWQgKFwiaG9uZXN0bHkgdGhlIGJlc3RcIikgXHUyMDE0IHJlbW92ZSBwZXJzb25hbCBqdWRnbWVudCEnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhdGxhcycsXG4gICAgZWRpdGlvbk51bWJlcjogMixcbiAgICB0aXRsZTogJ1RoZSBNaXNzaW5nIExpYnJhcnkgQXRsYXMnLFxuICAgIHBhc3NhZ2U6XG4gICAgICAnRGV2b24gbmVlZGVkIHRvIHJldHVybiBoaXMgaWxsdXN0cmF0ZWQgd29ybGQgYXRsYXMgdG8gdGhlIHRvd24gbGlicmFyeSBiZWZvcmUgdGhlIGZpdmUgb1x1MjAxOWNsb2NrIGNsb3NpbmcgYmVsbC4gV2hlbiBoZSBwYWNrZWQgaGlzIGJhY2twYWNrIGFmdGVyIHNjaG9vbCwgaGUgcmVhbGl6ZWQgdGhlIHRoaWNrIGJvb2sgd2FzIG5vd2hlcmUgb24gaGlzIGRlc2sgYW5kIGhhZCBzbGlwcGVkIGJlaGluZCBoaXMgaGVhdnkgb2FrIGJvb2tzaGVsZi4gRGV2b25cdTIwMTlzIGJlZHJvb20gaGFkIHR3byBncmVlbiBwb3N0ZXJzIG9mIGRpbm9zYXVycyB0YXBlZCBuZWFyIHRoZSB3aW5kb3cuIFNpbmNlIGhlIGNvdWxkIG5vdCBtb3ZlIHRoZSBzaGVsZiBhbG9uZSwgRGV2b24gYXNrZWQgaGlzIG9sZGVyIHNpc3RlciBFbGVuYSB0byBoZWxwIHNsaWRlIGl0IGZvcndhcmQgc28gaGUgY291bGQgcHVsbCB0aGUgYXRsYXMgZnJlZS4gVGhleSBiaWtlZCBxdWlja2x5IGRvd24gdGhlIHN0cmVldCBhbmQgZHJvcHBlZCB0aGUgYm9vayBpbnRvIHRoZSByZXR1cm4gc2xvdCB3aXRoIHR3byBtaW51dGVzIHRvIHNwYXJlLicsXG4gICAgdGFyZ2V0TWF4V29yZHM6IDQ0LFxuICAgIGNsYXVzZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdhX3RyMScsXG4gICAgICAgIHRleHQ6ICdEZXZvbiBoYWQgdHdvIGdyZWVuIGRpbm9zYXVyIHBvc3RlcnMgdGFwZWQgbmVhciBoaXMgYmVkcm9vbSB3aW5kb3cuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICd0cml2aWEnLFxuICAgICAgICBmZWVkYmFja0hpbnQ6ICdNaW5vciB0cml2aWEgXHUyMDE0IGJlZHJvb20gcG9zdGVycyBkbyBub3QgYWZmZWN0IHRoZSBtYWluIHN0b3J5LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FfYzEnLFxuICAgICAgICB0ZXh0OiAnRGV2b24gbmVlZGVkIHRvIHJldHVybiBoaXMgaWxsdXN0cmF0ZWQgd29ybGQgYXRsYXMgYmVmb3JlIHRoZSBsaWJyYXJ5IGNsb3NlZC4nLFxuICAgICAgICBjYXRlZ29yeTogJ2NvcmUnLFxuICAgICAgICBiZWF0OiAnd2hvX3dhbnRlZCcsXG4gICAgICAgIGZlZWRiYWNrSGludDogJ0tleSBwb2ludDogV2hvICYgV2FudGVkLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Ffb3AxJyxcbiAgICAgICAgdGV4dDogJ0xpYnJhcmllcyBzaG91bGQgbmV2ZXIgY2xvc2UgYXQgZml2ZSBvXHUyMDE5Y2xvY2sgYmVjYXVzZSB0aGF0IHJ1bGUgaXMgc2lsbHkuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdvcGluaW9uJyxcbiAgICAgICAgZmVlZGJhY2tIaW50OiAnT3BpbmlvbiBkZXRlY3RlZCAoXCJzaWxseVwiKSBcdTIwMTQgYXZvaWQganVkZ2luZyB0aGUgcnVsZXMhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYV9jMicsXG4gICAgICAgIHRleHQ6ICdUaGUgYm9vayBoYWQgc2xpcHBlZCBiZWhpbmQgaGlzIGhlYXZ5IGJvb2tzaGVsZiB3aGVyZSBoZSBjb3VsZCBub3QgcmVhY2ggaXQuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdjb3JlJyxcbiAgICAgICAgYmVhdDogJ2J1dCcsXG4gICAgICAgIGZlZWRiYWNrSGludDogJ0tleSBwb2ludDogQnV0ICh0aGUgb2JzdGFjbGUpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FfYzMnLFxuICAgICAgICB0ZXh0OiAnSGlzIHNpc3RlciBoZWxwZWQgbW92ZSB0aGUgc2hlbGYgc28gaGUgY291bGQgcmV0cmlldmUgdGhlIGF0bGFzIGFuZCByZXR1cm4gaXQgb24gdGltZS4nLFxuICAgICAgICBjYXRlZ29yeTogJ2NvcmUnLFxuICAgICAgICBiZWF0OiAnc29fdGhlbicsXG4gICAgICAgIGZlZWRiYWNrSGludDogJ0tleSBwb2ludDogU28gLyBUaGVuIChob3cgaXQgcmVzb2x2ZWQpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Ffb3AyJyxcbiAgICAgICAgdGV4dDogJ0VsZW5hIGlzIGNsZWFybHkgdGhlIG5pY2VzdCBvbGRlciBzaXN0ZXIgaW4gdGhlIGVudGlyZSBuZWlnaGJvcmhvb2QuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdvcGluaW9uJyxcbiAgICAgICAgZmVlZGJhY2tIaW50OiAnT3BpbmlvbiBkZXRlY3RlZCAoXCJjbGVhcmx5IHRoZSBuaWNlc3RcIikgXHUyMDE0IHN0aWNrIHRvIGZhY3RzIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2FfdHIyJyxcbiAgICAgICAgdGV4dDogJ1RoZSB3b3JsZCBhdGxhcyBoYWQgYSB0aGljayBjb3ZlciBhbmQgc2F0IG9uIGFuIG9hayBib29rc2hlbGYuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICd0cml2aWEnLFxuICAgICAgICBmZWVkYmFja0hpbnQ6ICdNaW5vciB0cml2aWEgXHUyMDE0IHNtYWxsIGRlc2NyaXB0aW9uIGluc3RlYWQgb2YgYSBrZXkgZXZlbnQuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc29sYXJfYm9hdCcsXG4gICAgZWRpdGlvbk51bWJlcjogMyxcbiAgICB0aXRsZTogJ1RoZSBTb2xhci1Qb3dlcmVkIFRveSBCb2F0JyxcbiAgICBwYXNzYWdlOlxuICAgICAgJ0ZvciB0aGUgZmlmdGgtZ3JhZGUgc2NpZW5jZSBmYWlyLCBQcml5YSBidWlsdCBhIG1pbmlhdHVyZSBiYWxzYS13b29kIGJvYXQgcG93ZXJlZCBieSBhIHRpbnkgc29sYXIgcGFuZWwuIE9uIHRoZSBtb3JuaW5nIG9mIHRoZSBmYWlyLCBob3dldmVyLCB0aGljayBncmF5IHN0b3JtIGNsb3VkcyBjb3ZlcmVkIHRoZSBza3kgYW5kIGxlZnQgdGhlIGd5bW5hc2l1bSBza3lsaWdodCB0b28gZGltIHRvIHNwaW4gdGhlIG1vdG9yLiBQcml5YSBoYWQgcGFpbnRlZCBhIHNtYWxsIHNpbHZlciBzdGFyIG9uIHRoZSBib2F0XHUyMDE5cyBib3cgdGhlIG5pZ2h0IGJlZm9yZS4gVGhpbmtpbmcgZmFzdCwgUHJpeWEgYXNrZWQgaGVyIHRlYWNoZXIgZm9yIGEgZ29vc2VuZWNrIGRlc2sgbGFtcCBhbmQgYW5nbGVkIHRoZSBicmlnaHQgYnVsYiBkaXJlY3RseSBvdmVyIHRoZSBzb2xhciBjZWxsLiBXaGVuIHRoZSBqdWRnZXMgc3RvcHBlZCBieSBoZXIgdGFibGUsIHRoZSBwcm9wZWxsZXIgd2hpcnJlZCBzbW9vdGhseSBhbmQgcHVzaGVkIHRoZSBib2F0IGFjcm9zcyB0aGUgd2F0ZXIgdHJheS4nLFxuICAgIHRhcmdldE1heFdvcmRzOiA0NixcbiAgICBjbGF1c2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc19jMScsXG4gICAgICAgIHRleHQ6ICdQcml5YSBidWlsdCBhIG1pbmlhdHVyZSBzb2xhci1wb3dlcmVkIGJvYXQgdG8gZGVtb25zdHJhdGUgYXQgdGhlIHNjaWVuY2UgZmFpci4nLFxuICAgICAgICBjYXRlZ29yeTogJ2NvcmUnLFxuICAgICAgICBiZWF0OiAnd2hvX3dhbnRlZCcsXG4gICAgICAgIGZlZWRiYWNrSGludDogJ0tleSBwb2ludDogV2hvICYgV2FudGVkLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NfYzInLFxuICAgICAgICB0ZXh0OiAnVGhpY2sgZ3JheSBjbG91ZHMgYmxvY2tlZCB0aGUgc3VubGlnaHQgc28gdGhlIHNvbGFyIG1vdG9yIGNvdWxkIG5vdCBzcGluLicsXG4gICAgICAgIGNhdGVnb3J5OiAnY29yZScsXG4gICAgICAgIGJlYXQ6ICdidXQnLFxuICAgICAgICBmZWVkYmFja0hpbnQ6ICdLZXkgcG9pbnQ6IEJ1dCAodGhlIHByb2JsZW0pLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3Nfb3AxJyxcbiAgICAgICAgdGV4dDogJ1ByaXlhXHUyMDE5cyBjbGV2ZXIgaW52ZW50aW9uIGRlc2VydmVkIGZpcnN0IHBsYWNlIHdheSBtb3JlIHRoYW4gYW55IHZvbGNhbm8gcHJvamVjdC4nLFxuICAgICAgICBjYXRlZ29yeTogJ29waW5pb24nLFxuICAgICAgICBmZWVkYmFja0hpbnQ6ICdPcGluaW9uIGRldGVjdGVkIChcImRlc2VydmVkIGZpcnN0IHBsYWNlXCIpIFx1MjAxNCBubyBwZXJzb25hbCByYXRpbmdzIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NfdHIxJyxcbiAgICAgICAgdGV4dDogJ1ByaXlhIHBhaW50ZWQgYSB0aW55IHNpbHZlciBzdGFyIG9uIHRoZSBmcm9udCBvZiB0aGUgYmFsc2Etd29vZCBib2F0LicsXG4gICAgICAgIGNhdGVnb3J5OiAndHJpdmlhJyxcbiAgICAgICAgZmVlZGJhY2tIaW50OiAnTWlub3IgdHJpdmlhIFx1MjAxNCBkZWNvcmF0aW9uIGRldGFpbCwgbm90IGEga2V5IHR1cm5pbmcgcG9pbnQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc19jMycsXG4gICAgICAgIHRleHQ6ICdTaGUgYWltZWQgYSBicmlnaHQgZGVzayBsYW1wIG92ZXIgdGhlIHBhbmVsLCBwb3dlcmluZyB0aGUgYm9hdCBhY3Jvc3MgdGhlIHRyYXkgZm9yIGp1ZGdlcy4nLFxuICAgICAgICBjYXRlZ29yeTogJ2NvcmUnLFxuICAgICAgICBiZWF0OiAnc29fdGhlbicsXG4gICAgICAgIGZlZWRiYWNrSGludDogJ0tleSBwb2ludDogU28gLyBUaGVuIChzb2x1dGlvbiAmIG91dGNvbWUpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3Nfb3AyJyxcbiAgICAgICAgdGV4dDogJ1JhaW55IHdlYXRoZXIgYWx3YXlzIHJ1aW5zIHNjaG9vbCBzY2llbmNlIGZhaXJzIGFuZCBtYWtlcyBldmVyeW9uZSBtaXNlcmFibGUuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdvcGluaW9uJyxcbiAgICAgICAgZmVlZGJhY2tIaW50OiAnT3BpbmlvbiBkZXRlY3RlZCAoXCJhbHdheXMgcnVpbnMgLyBtaXNlcmFibGVcIikgXHUyMDE0IGtlZXAgaXQgb2JqZWN0aXZlIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Jha2Vfc2FsZScsXG4gICAgZWRpdGlvbk51bWJlcjogNCxcbiAgICB0aXRsZTogJ1RoZSBGb3VydGgtR3JhZGUgQmFrZSBTYWxlJyxcbiAgICBwYXNzYWdlOlxuICAgICAgJ0NsYXNzIDRCIG9yZ2FuaXplZCBhbiBhZnRlci1zY2hvb2wgYmFrZSBzYWxlIHRvIHJhaXNlIG1vbmV5IGZvciBzaXggbmV3IHBsYXlncm91bmQgc29jY2VyIGJhbGxzLiBKdXN0IHRlbiBtaW51dGVzIGJlZm9yZSBkaXNtaXNzYWwsIGEgc3VkZGVuIHJhaW5zdG9ybSBwb3VyZWQgZG93biBhbmQgZm9yY2VkIHRoZSBzdHVkZW50cyB0byBjYXJyeSB0aGVpciB0YWJsZXMgaW5kb29ycyB0byB0aGUgcXVpZXQgZ3ltLiBUd28gcGFyZW50cyBicm91Z2h0IGEgcmVkIHRoZXJtb3Mgb2YgYXBwbGUgY2lkZXIgdG8gc2hhcmUgYmVoaW5kIHRoZSBib290aC4gV29ycmllZCB0aGF0IGZhbWlsaWVzIHdvdWxkIHdhbGsgcGFzdCB0aGUgZW1wdHkgY291cnR5YXJkLCB0aGUgY2xhc3MgdGFwZWQgYnJpZ2h0IGFycm93IHNpZ25zIGFsb25nIHRoZSBtYWluIGhhbGx3YXkgbGVhZGluZyB0byB0aGUgZ3ltIGRvb3JzLiBDcm93ZHMgZm9sbG93ZWQgdGhlIHNpZ25zIGluc2lkZSwgYm91Z2h0IGV2ZXJ5IHRyYXkgb2YgbXVmZmlucywgYW5kIGhlbHBlZCB0aGUgY2xhc3MgcmVhY2ggaXRzIGZ1bGwgZnVuZHJhaXNpbmcgZ29hbC4nLFxuICAgIHRhcmdldE1heFdvcmRzOiA0NixcbiAgICBjbGF1c2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYl9vcDEnLFxuICAgICAgICB0ZXh0OiAnQmx1ZWJlcnJ5IG11ZmZpbnMgYXJlIG9idmlvdXNseSBtdWNoIHRhc3RpZXIgdGhhbiBvYXRtZWFsIGNvb2tpZXMgYXQgYW55IGJha2Ugc2FsZS4nLFxuICAgICAgICBjYXRlZ29yeTogJ29waW5pb24nLFxuICAgICAgICBmZWVkYmFja0hpbnQ6ICdPcGluaW9uIGRldGVjdGVkIChcIm9idmlvdXNseSBtdWNoIHRhc3RpZXJcIikgXHUyMDE0IHBlcnNvbmFsIHRhc3RlIGlzIG5vdCBhIGZhY3QhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYl9jMScsXG4gICAgICAgIHRleHQ6ICdDbGFzcyA0QiBoZWxkIGEgYmFrZSBzYWxlIHRvIHJhaXNlIG1vbmV5IGZvciBuZXcgcGxheWdyb3VuZCBzb2NjZXIgYmFsbHMuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdjb3JlJyxcbiAgICAgICAgYmVhdDogJ3dob193YW50ZWQnLFxuICAgICAgICBmZWVkYmFja0hpbnQ6ICdLZXkgcG9pbnQ6IFdobyAmIFdhbnRlZC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiX3RyMScsXG4gICAgICAgIHRleHQ6ICdUd28gcGFyZW50cyBicm91Z2h0IGEgcmVkIHRoZXJtb3Mgb2YgYXBwbGUgY2lkZXIgYmVoaW5kIHRoZSBib290aC4nLFxuICAgICAgICBjYXRlZ29yeTogJ3RyaXZpYScsXG4gICAgICAgIGZlZWRiYWNrSGludDogJ01pbm9yIHRyaXZpYSBcdTIwMTQgZG9lcyBub3QgY2hhbmdlIGhvdyB0aGUgYmFrZSBzYWxlIHN1Y2NlZWRlZC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiX2MyJyxcbiAgICAgICAgdGV4dDogJ0Egc3VkZGVuIHJhaW5zdG9ybSBmb3JjZWQgdGhlbSB0byBtb3ZlIHRoZWlyIHRhYmxlcyBpbmRvb3JzIGF3YXkgZnJvbSB0aGUgY291cnR5YXJkLicsXG4gICAgICAgIGNhdGVnb3J5OiAnY29yZScsXG4gICAgICAgIGJlYXQ6ICdidXQnLFxuICAgICAgICBmZWVkYmFja0hpbnQ6ICdLZXkgcG9pbnQ6IEJ1dCAodGhlIHN1ZGRlbiBwcm9ibGVtKS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiX3RyMicsXG4gICAgICAgIHRleHQ6ICdUaGUgcmFpbiBiZWdhbiBmYWxsaW5nIHRlbiBtaW51dGVzIGJlZm9yZSB0aGUgYWZ0ZXJub29uIGRpc21pc3NhbCBiZWxsLicsXG4gICAgICAgIGNhdGVnb3J5OiAndHJpdmlhJyxcbiAgICAgICAgZmVlZGJhY2tIaW50OiAnTWlub3IgdHJpdmlhIFx1MjAxNCBleGFjdCBtaW51dGUgdGltaW5nIGlzIGxlc3MgaW1wb3J0YW50IHRoYW4gdGhlIGJpZyBldmVudHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYl9jMycsXG4gICAgICAgIHRleHQ6ICdTdHVkZW50cyBwb3N0ZWQgaGFsbHdheSBhcnJvdyBzaWducyB0byBndWlkZSBmYW1pbGllcyB0byB0aGUgZ3ltIGFuZCByZWFjaGVkIHRoZWlyIGdvYWwuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdjb3JlJyxcbiAgICAgICAgYmVhdDogJ3NvX3RoZW4nLFxuICAgICAgICBmZWVkYmFja0hpbnQ6ICdLZXkgcG9pbnQ6IFNvIC8gVGhlbiAoc29sdXRpb24gJiBlbmRpbmcpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Jfb3AyJyxcbiAgICAgICAgdGV4dDogJ1NvY2NlciBpcyBlYXNpbHkgdGhlIG1vc3QgZXhjaXRpbmcgcmVjZXNzIGdhbWUgaW4gZWxlbWVudGFyeSBzY2hvb2wuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdvcGluaW9uJyxcbiAgICAgICAgZmVlZGJhY2tIaW50OiAnT3BpbmlvbiBkZXRlY3RlZCAoXCJtb3N0IGV4Y2l0aW5nXCIpIFx1MjAxNCBzdGljayB0byB3aGF0IGhhcHBlbmVkIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3B1cHB5JyxcbiAgICBlZGl0aW9uTnVtYmVyOiA1LFxuICAgIHRpdGxlOiAnVGhlIFN0cmF5IFB1cHB5IFJlc2N1ZScsXG4gICAgcGFzc2FnZTpcbiAgICAgICdXaGlsZSB3YWxraW5nIGhvbWUgZnJvbSBzb2NjZXIgcHJhY3RpY2UsIExlbyBhbmQgaGlzIGRhZCBzcG90dGVkIGEgc2hpdmVyaW5nIGJyb3duIHB1cHB5IG5lYXIgdGhlIHBhcmsgYmVuY2hlcyBhbmQgd2FudGVkIHRvIHJldW5pdGUgaXQgd2l0aCBpdHMgb3duZXIuIFVuZm9ydHVuYXRlbHksIHRoZSBwdXBweSBoYWQgbm8gSUQgdGFnIG9uIGl0cyBjb2xsYXIgYW5kIGtlcHQgZHVja2luZyBiZW5lYXRoIGEgcHJpY2tseSBob2xseSBidXNoIHdoZW5ldmVyIGFueW9uZSBzdGVwcGVkIGNsb3NlLiBBY3Jvc3MgdGhlIHN0cmVldCwgYSB5ZWxsb3cgbWFpbCB0cnVjayBzdG9wcGVkIGF0IHRocmVlIG1haWxib3hlcy4gTGVvIGdlbnRseSBzZXQgZG93biBhIGN1cCBvZiB3YXRlciBhbmQgYSBkb2cgYmlzY3VpdCB1bnRpbCB0aGUgcHVwcHkgc3RlcHBlZCBvdXQsIGFuZCB0aGVuIHRoZXkgZHJvdmUgaXQgdG8gdGhlIG5laWdoYm9yaG9vZCB2ZXRlcmluYXJpYW4gdG8gc2NhbiBpdHMgbWljcm9jaGlwLiBXaXRoaW4gYW4gaG91ciwgdGhlIHZldCBwaG9uZWQgdGhlIHJlbGlldmVkIGZhbWlseSB0byBjb21lIHBpY2sgdXAgdGhlaXIgcGV0LicsXG4gICAgdGFyZ2V0TWF4V29yZHM6IDQ4LFxuICAgIGNsYXVzZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwX2MxJyxcbiAgICAgICAgdGV4dDogJ0xlbyBhbmQgaGlzIGRhZCB3YW50ZWQgdG8gcmV0dXJuIGEgbG9zdCBicm93biBwdXBweSB0aGV5IGZvdW5kIGF0IHRoZSBwYXJrLicsXG4gICAgICAgIGNhdGVnb3J5OiAnY29yZScsXG4gICAgICAgIGJlYXQ6ICd3aG9fd2FudGVkJyxcbiAgICAgICAgZmVlZGJhY2tIaW50OiAnS2V5IHBvaW50OiBXaG8gJiBXYW50ZWQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncF90cjEnLFxuICAgICAgICB0ZXh0OiAnQSB5ZWxsb3cgbWFpbCB0cnVjayBzdG9wcGVkIGF0IHRocmVlIG1haWxib3hlcyBhY3Jvc3MgdGhlIHN0cmVldC4nLFxuICAgICAgICBjYXRlZ29yeTogJ3RyaXZpYScsXG4gICAgICAgIGZlZWRiYWNrSGludDogJ01pbm9yIHRyaXZpYSBcdTIwMTQgdGhlIG1haWwgdHJ1Y2sgaXMgdW5yZWxhdGVkIGJhY2tncm91bmQgZGV0YWlsLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3BfYzInLFxuICAgICAgICB0ZXh0OiAnVGhlIGZyaWdodGVuZWQgcHVwcHkgaGFkIG5vIGNvbGxhciB0YWcgYW5kIGtlcHQgaGlkaW5nIHVuZGVyIGEgYnVzaC4nLFxuICAgICAgICBjYXRlZ29yeTogJ2NvcmUnLFxuICAgICAgICBiZWF0OiAnYnV0JyxcbiAgICAgICAgZmVlZGJhY2tIaW50OiAnS2V5IHBvaW50OiBCdXQgKHRoZSBjaGFsbGVuZ2UpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3Bfb3AxJyxcbiAgICAgICAgdGV4dDogJ1Blb3BsZSB3aG8gZm9yZ2V0IHRvIHB1dCB0YWdzIG9uIHRoZWlyIHBldHMgYXJlIHRlcnJpYmx5IGNhcmVsZXNzLicsXG4gICAgICAgIGNhdGVnb3J5OiAnb3BpbmlvbicsXG4gICAgICAgIGZlZWRiYWNrSGludDogJ09waW5pb24gZGV0ZWN0ZWQgKFwidGVycmlibHkgY2FyZWxlc3NcIikgXHUyMDE0IGRvIG5vdCBibGFtZSBvciBqdWRnZSEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwX2MzJyxcbiAgICAgICAgdGV4dDogJ1RoZXkgY29heGVkIGl0IG91dCB3aXRoIHdhdGVyIGFuZCBoYWQgYSB2ZXQgc2NhbiBpdHMgbWljcm9jaGlwIHRvIHJldW5pdGUgaXQgd2l0aCBpdHMgZmFtaWx5LicsXG4gICAgICAgIGNhdGVnb3J5OiAnY29yZScsXG4gICAgICAgIGJlYXQ6ICdzb190aGVuJyxcbiAgICAgICAgZmVlZGJhY2tIaW50OiAnS2V5IHBvaW50OiBTbyAvIFRoZW4gKGhvdyB0aGV5IHNvbHZlZCBpdCkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncF9vcDInLFxuICAgICAgICB0ZXh0OiAnQnJvd24gcHVwcGllcyBhcmUgZGVmaW5pdGVseSB0aGUgY3V0ZXN0IGFuaW1hbHMgYW55b25lIGNvdWxkIGV2ZXIgYWRvcHQuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdvcGluaW9uJyxcbiAgICAgICAgZmVlZGJhY2tIaW50OiAnT3BpbmlvbiBkZXRlY3RlZCAoXCJkZWZpbml0ZWx5IHRoZSBjdXRlc3RcIikgXHUyMDE0IGxlYXZlIG91dCBvcGluaW9ucyEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwX3RyMicsXG4gICAgICAgIHRleHQ6ICdUaGUgaG9sbHkgYnVzaCBuZXh0IHRvIHRoZSBwYXJrIGJlbmNoZXMgaGFkIHByaWNrbHkgZ3JlZW4gbGVhdmVzLicsXG4gICAgICAgIGNhdGVnb3J5OiAndHJpdmlhJyxcbiAgICAgICAgZmVlZGJhY2tIaW50OiAnTWlub3IgdHJpdmlhIFx1MjAxNCBzbWFsbCBwbGFudCBkZXRhaWwgdGhhdCB3YXN0ZXMgc3BhY2UuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYmlyZGhvdXNlJyxcbiAgICBlZGl0aW9uTnVtYmVyOiA2LFxuICAgIHRpdGxlOiAnVGhlIENlZGFyIEJpcmRob3VzZSBQcm9qZWN0JyxcbiAgICBwYXNzYWdlOlxuICAgICAgJ1RoZSBzY2hvb2wgbmF0dXJlIGNsdWIgcGxhbm5lZCB0byBidWlsZCB0ZW4gY2VkYXIgYmlyZGhvdXNlcyBiZWZvcmUgbWlncmF0aW5nIGJsdWViaXJkcyByZXR1cm5lZCBpbiBBcHJpbC4gSGFsZndheSB0aHJvdWdoIFNhdHVyZGF5XHUyMDE5cyB3b3Jrc2hvcCwgdGhlIHN0dWRlbnRzIHNxdWVlemVkIHRoZSBsYXN0IGRyb3Agb3V0IG9mIHRoZWlyIHdvb2QgZ2x1ZSBib3R0bGVzIGFuZCBoYWQgbm8gd2F5IHRvIGhvbGQgdGhlIHJlbWFpbmluZyByb29mcyB0b2dldGhlci4gVGhlIHdvcmtzaG9wIHdhbGwgaGFkIGEgcm91bmQgYnJhc3MgY2xvY2sgdGhhdCB0aWNrZWQgc29mdGx5IGFib3ZlIHRoZSBzdXBwbHkgY2FiaW5ldC4gTXIuIEFsdmFyZXosIHRoZSBzaG9wIHRlYWNoZXIsIHNob3dlZCB0aGUgY2x1YiBob3cgdG8gZmFzdGVuIHRoZSB3b29kZW4gam9pbnRzIHNlY3VyZWx5IHdpdGggc21hbGwgYnJhc3MgbmFpbHMgYW5kIGxpZ2h0d2VpZ2h0IGhhbW1lcnMgaW5zdGVhZC4gQnkgYWZ0ZXJub29uLCBhbGwgdGVuIHN0dXJkeSBiaXJkaG91c2VzIHdlcmUgbW91bnRlZCBhbG9uZyB0aGUgc2Nob29seWFyZCBmZW5jZSBpbiB0aW1lIGZvciBuZXN0aW5nIHNlYXNvbi4nLFxuICAgIHRhcmdldE1heFdvcmRzOiA0NixcbiAgICBjbGF1c2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnbl90cjEnLFxuICAgICAgICB0ZXh0OiAnQSByb3VuZCBicmFzcyBjbG9jayB0aWNrZWQgc29mdGx5IGFib3ZlIHRoZSB3b3Jrc2hvcCBzdXBwbHkgY2FiaW5ldC4nLFxuICAgICAgICBjYXRlZ29yeTogJ3RyaXZpYScsXG4gICAgICAgIGZlZWRiYWNrSGludDogJ01pbm9yIHRyaXZpYSBcdTIwMTQgdGhlIHdhbGwgY2xvY2sgZG9lcyBub3QgYWZmZWN0IHRoZSBwcm9qZWN0LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ25fYzEnLFxuICAgICAgICB0ZXh0OiAnVGhlIG5hdHVyZSBjbHViIHdhbnRlZCB0byBidWlsZCB0ZW4gY2VkYXIgYmlyZGhvdXNlcyBiZWZvcmUgYmx1ZWJpcmRzIHJldHVybmVkLicsXG4gICAgICAgIGNhdGVnb3J5OiAnY29yZScsXG4gICAgICAgIGJlYXQ6ICd3aG9fd2FudGVkJyxcbiAgICAgICAgZmVlZGJhY2tIaW50OiAnS2V5IHBvaW50OiBXaG8gJiBXYW50ZWQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbl9vcDEnLFxuICAgICAgICB0ZXh0OiAnV29vZHdvcmtpbmcgd2l0aCByZWFsIGhhbW1lcnMgaXMgd2F5IG1vcmUgZnVuIHRoYW4gcmVhZGluZyB0ZXh0Ym9va3MuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdvcGluaW9uJyxcbiAgICAgICAgZmVlZGJhY2tIaW50OiAnT3BpbmlvbiBkZXRlY3RlZCAoXCJ3YXkgbW9yZSBmdW5cIikgXHUyMDE0IGtlZXAgdGhlIHN1bW1hcnkgbmV1dHJhbCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICduX2MyJyxcbiAgICAgICAgdGV4dDogJ1RoZXkgcmFuIG91dCBvZiB3b29kIGdsdWUgaGFsZndheSB0aHJvdWdoIGFuZCBjb3VsZCBub3QgYXR0YWNoIHRoZSByZW1haW5pbmcgcm9vZnMuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICdjb3JlJyxcbiAgICAgICAgYmVhdDogJ2J1dCcsXG4gICAgICAgIGZlZWRiYWNrSGludDogJ0tleSBwb2ludDogQnV0ICh0aGUgb2JzdGFjbGUpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ25fdHIyJyxcbiAgICAgICAgdGV4dDogJ1RoZSBjbHViIG1ldCBvbiBhIFNhdHVyZGF5IG1vcm5pbmcgaW5zaWRlIHRoZSBzY2hvb2wgd29ya3Nob3AuJyxcbiAgICAgICAgY2F0ZWdvcnk6ICd0cml2aWEnLFxuICAgICAgICBmZWVkYmFja0hpbnQ6ICdNaW5vciB0cml2aWEgXHUyMDE0IG1pbm9yIHRpbWUvcGxhY2UgZGV0YWlsIGluc3RlYWQgb2YgYSBtYWluIGV2ZW50LicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ25fYzMnLFxuICAgICAgICB0ZXh0OiAnVGhlIHNob3AgdGVhY2hlciB0YXVnaHQgdGhlbSB0byB1c2Ugc21hbGwgYnJhc3MgbmFpbHMsIGZpbmlzaGluZyBhbGwgdGVuIGJpcmRob3VzZXMgaW4gdGltZS4nLFxuICAgICAgICBjYXRlZ29yeTogJ2NvcmUnLFxuICAgICAgICBiZWF0OiAnc29fdGhlbicsXG4gICAgICAgIGZlZWRiYWNrSGludDogJ0tleSBwb2ludDogU28gLyBUaGVuIChzb2x1dGlvbiAmIG91dGNvbWUpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ25fb3AyJyxcbiAgICAgICAgdGV4dDogJ01yLiBBbHZhcmV6IGlzIHdpdGhvdXQgYSBkb3VidCB0aGUgZ3JlYXRlc3QgdGVhY2hlciBhdCB0aGUgd2hvbGUgc2Nob29sLicsXG4gICAgICAgIGNhdGVnb3J5OiAnb3BpbmlvbicsXG4gICAgICAgIGZlZWRiYWNrSGludDogJ09waW5pb24gZGV0ZWN0ZWQgKFwiZ3JlYXRlc3QgdGVhY2hlclwiKSBcdTIwMTQgcmVwb3J0IGZhY3RzLCBub3QgcHJhaXNlIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IENhbmRpZGF0ZUNsYXVzZSwgR2F1Z2VFdmFsdWF0aW9uLCBQYXNzYWdlTGV2ZWwgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBmdW5jdGlvbiBjb3VudFdvcmRzKHRleHQ6IHN0cmluZyk6IG51bWJlciB7XG4gIGNvbnN0IHRyaW1tZWQgPSB0ZXh0LnRyaW0oKTtcbiAgaWYgKCF0cmltbWVkKSByZXR1cm4gMDtcbiAgcmV0dXJuIHRyaW1tZWQuc3BsaXQoL1xccysvKS5sZW5ndGg7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZVN1bW1hcnlHYXVnZShcbiAgbGV2ZWw6IFBhc3NhZ2VMZXZlbCxcbiAgc2VsZWN0ZWRJZHM6IHN0cmluZ1tdXG4pOiBHYXVnZUV2YWx1YXRpb24ge1xuICBjb25zdCBzZWxlY3RlZENsYXVzZXM6IENhbmRpZGF0ZUNsYXVzZVtdID0gc2VsZWN0ZWRJZHNcbiAgICAubWFwKChpZCkgPT4gbGV2ZWwuY2xhdXNlcy5maW5kKChjKSA9PiBjLmlkID09PSBpZCkpXG4gICAgLmZpbHRlcigoYyk6IGMgaXMgQ2FuZGlkYXRlQ2xhdXNlID0+IEJvb2xlYW4oYykpO1xuXG4gIGNvbnN0IHNlbGVjdGVkQ291bnQgPSBzZWxlY3RlZENsYXVzZXMubGVuZ3RoO1xuICBjb25zdCBjb3JlQ291bnQgPSBzZWxlY3RlZENsYXVzZXMuZmlsdGVyKChjKSA9PiBjLmNhdGVnb3J5ID09PSAnY29yZScpLmxlbmd0aDtcbiAgY29uc3Qgb3BpbmlvbkNvdW50ID0gc2VsZWN0ZWRDbGF1c2VzLmZpbHRlcigoYykgPT4gYy5jYXRlZ29yeSA9PT0gJ29waW5pb24nKS5sZW5ndGg7XG4gIGNvbnN0IHRyaXZpYUNvdW50ID0gc2VsZWN0ZWRDbGF1c2VzLmZpbHRlcigoYykgPT4gYy5jYXRlZ29yeSA9PT0gJ3RyaXZpYScpLmxlbmd0aDtcblxuICBjb25zdCB3b3JkQ291bnQgPSBzZWxlY3RlZENsYXVzZXMucmVkdWNlKChhY2MsIGMpID0+IGFjYyArIGNvdW50V29yZHMoYy50ZXh0KSwgMCk7XG5cbiAgLy8gQ29tcGxldGVuZXNzOiBlYWNoIGNvcmUgb2JqZWN0aXZlIGJlYXQgaXMgfjMzLjMlXG4gIGNvbnN0IGNvbXBsZXRlbmVzcyA9IE1hdGgucm91bmQoKGNvcmVDb3VudCAvIDMpICogMTAwKTtcblxuICAvLyBDb25jaXNlbmVzczogc3RhcnRzIGF0IDEwMCUsIHBlbmFsaXplZCBieSB0cml2aWEsIG9waW5pb25zLCBvciBleGNlZWRpbmcgdGFyZ2V0IHdvcmRzXG4gIGxldCBjb25jaXNlbmVzcyA9IDEwMDtcbiAgY29uY2lzZW5lc3MgLT0gdHJpdmlhQ291bnQgKiAyODtcbiAgY29uY2lzZW5lc3MgLT0gb3BpbmlvbkNvdW50ICogMzY7XG4gIGlmICh3b3JkQ291bnQgPiBsZXZlbC50YXJnZXRNYXhXb3Jkcykge1xuICAgIGNvbmNpc2VuZXNzIC09IE1hdGgubWluKDMwLCAod29yZENvdW50IC0gbGV2ZWwudGFyZ2V0TWF4V29yZHMpICogMyk7XG4gIH1cbiAgY29uY2lzZW5lc3MgPSBNYXRoLm1heCgxMCwgTWF0aC5taW4oMTAwLCBNYXRoLnJvdW5kKGNvbmNpc2VuZXNzKSkpO1xuXG4gIGNvbnN0IGluR3JlZW5ab25lID1cbiAgICBzZWxlY3RlZENvdW50ID09PSAzICYmXG4gICAgY29yZUNvdW50ID09PSAzICYmXG4gICAgb3BpbmlvbkNvdW50ID09PSAwICYmXG4gICAgdHJpdmlhQ291bnQgPT09IDA7XG5cbiAgLy8gTmVlZGxlIGFuZ2xlICgtNTUgZGVnID0gZmFyIGxlZnQgSW5jb21wbGV0ZSwgMCBkZWcgPSBkZWFkIGNlbnRlciBHcmVlbiwgKzU1IGRlZyA9IGZhciByaWdodCBCaWFzZWQvV29yZHkpXG4gIGxldCBuZWVkbGVBbmdsZURlZyA9IDA7XG4gIGxldCBiZWFtVGlsdERlZyA9IDA7XG5cbiAgaWYgKGluR3JlZW5ab25lKSB7XG4gICAgbmVlZGxlQW5nbGVEZWcgPSAwO1xuICAgIGJlYW1UaWx0RGVnID0gMDtcbiAgfSBlbHNlIGlmIChvcGluaW9uQ291bnQgPiAwKSB7XG4gICAgLy8gQmlhc2VkIHB1c2hlcyBuZWVkbGUgc3Ryb25nbHkgaW50byByaWdodCByZWQvYW1iZXIgem9uZVxuICAgIG5lZWRsZUFuZ2xlRGVnID0gTWF0aC5taW4oNTQsIDM0ICsgb3BpbmlvbkNvdW50ICogMTAgKyB0cml2aWFDb3VudCAqIDQpO1xuICAgIGJlYW1UaWx0RGVnID0gMTM7XG4gIH0gZWxzZSBpZiAodHJpdmlhQ291bnQgPiAwKSB7XG4gICAgLy8gVHJpdmlhIHB1c2hlcyBuZWVkbGUgcmlnaHQgaW50byBhbWJlciBcIldhc3RlZCBTcGFjZVwiIHpvbmVcbiAgICBuZWVkbGVBbmdsZURlZyA9IE1hdGgubWluKDQ0LCAyNCArIHRyaXZpYUNvdW50ICogMTAgLSAoMyAtIHNlbGVjdGVkQ291bnQpICogNik7XG4gICAgYmVhbVRpbHREZWcgPSA5O1xuICB9IGVsc2Uge1xuICAgIC8vIE1pc3NpbmcgY29yZSBiZWF0cyAtPiBuZWVkbGUgc2l0cyBsZWZ0IGluIGFtYmVyIFwiSW5jb21wbGV0ZVwiIHpvbmVcbiAgICBjb25zdCBtaXNzaW5nID0gMyAtIGNvcmVDb3VudDsgLy8gMSwgMiwgb3IgM1xuICAgIG5lZWRsZUFuZ2xlRGVnID0gLU1hdGgubWluKDU0LCBtaXNzaW5nICogMTgpO1xuICAgIGJlYW1UaWx0RGVnID0gLU1hdGgubWluKDE0LCBtaXNzaW5nICogNC41KTtcbiAgfVxuXG4gIGxldCBzdGF0dXNUb25lOiBHYXVnZUV2YWx1YXRpb25bJ3N0YXR1c1RvbmUnXSA9ICduZXV0cmFsJztcbiAgbGV0IHN0YXR1c0xhYmVsID0gJ1JlYWR5IHRvIENvbmRlbnNlJztcbiAgbGV0IGhpbnRUZXh0ID0gJ1RvZ2dsZSAzIGtleSBwb2ludHMgKFdoby9XYW50ZWQsIEJ1dCwgU28vVGhlbikgaW50byB0aGUgc2xvdHMuJztcblxuICBpZiAoaW5HcmVlblpvbmUpIHtcbiAgICBzdGF0dXNUb25lID0gJ2dyZWVuJztcbiAgICBzdGF0dXNMYWJlbCA9ICdPYmplY3RpdmUgJiBDb21wbGV0ZSEnO1xuICAgIGhpbnRUZXh0ID0gJ1ByZWNpc2lvbiBiYWxhbmNlIGFjaGlldmVkIFx1MjAxNCBsb2NraW5nIGhlYXZ5IHN0ZWVsIGdlYXJzISc7XG4gIH0gZWxzZSBpZiAob3BpbmlvbkNvdW50ID4gMCkge1xuICAgIHN0YXR1c1RvbmUgPSAnYmlhcyc7XG4gICAgc3RhdHVzTGFiZWwgPSAnQmlhcyBGbGFnZ2VkIFx1MjAyMiBJbmsgRHJhaW5pbmchJztcbiAgICBjb25zdCBmaXJzdE9waW5pb24gPSBzZWxlY3RlZENsYXVzZXMuZmluZCgoYykgPT4gYy5jYXRlZ29yeSA9PT0gJ29waW5pb24nKTtcbiAgICBoaW50VGV4dCA9IGZpcnN0T3BpbmlvblxuICAgICAgPyBmaXJzdE9waW5pb24uZmVlZGJhY2tIaW50XG4gICAgICA6ICdSZW1vdmUgcGVyc29uYWwgb3BpbmlvbiBjbGF1c2VzIHRvIHN0b3AgRWRpdG9yaWFsIEluayBkcmFpbiEnO1xuICB9IGVsc2UgaWYgKHRyaXZpYUNvdW50ID4gMCkge1xuICAgIHN0YXR1c1RvbmUgPSAnYW1iZXInO1xuICAgIHN0YXR1c0xhYmVsID0gJ01pbm9yIFRyaXZpYSBcdTIwMjIgVG9vIENsdXR0ZXJlZCc7XG4gICAgY29uc3QgZmlyc3RUcml2aWEgPSBzZWxlY3RlZENsYXVzZXMuZmluZCgoYykgPT4gYy5jYXRlZ29yeSA9PT0gJ3RyaXZpYScpO1xuICAgIGhpbnRUZXh0ID0gZmlyc3RUcml2aWFcbiAgICAgID8gZmlyc3RUcml2aWEuZmVlZGJhY2tIaW50XG4gICAgICA6ICdTd2FwIG1pbm9yIGJhY2tncm91bmQgZGV0YWlscyBmb3IgYSBtYWluIHN0b3J5IGV2ZW50Lic7XG4gIH0gZWxzZSBpZiAoc2VsZWN0ZWRDb3VudCA+IDApIHtcbiAgICBzdGF0dXNUb25lID0gJ2FtYmVyJztcbiAgICBjb25zdCByZW1haW5pbmcgPSAzIC0gY29yZUNvdW50O1xuICAgIHN0YXR1c0xhYmVsID0gYEluY29tcGxldGUgKCR7Y29yZUNvdW50fS8zIEtleSBQb2ludHMpYDtcbiAgICBoaW50VGV4dCA9XG4gICAgICByZW1haW5pbmcgPT09IDFcbiAgICAgICAgPyAnR3JlYXQgc3RhcnQhIEFkZCAxIG1vcmUgY29yZSBzdG9yeSBldmVudCB0byByZWFjaCB0aGUgZ3JlZW4gem9uZS4nXG4gICAgICAgIDogYEdvb2QgY2hvaWNlISBBZGQgJHtyZW1haW5pbmd9IG1vcmUgY29yZSBzdG9yeSBldmVudHMgKFdoby9XYW50ZWQsIEJ1dCwgU28vVGhlbikuYDtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgc2VsZWN0ZWRDb3VudCxcbiAgICBjb3JlQ291bnQsXG4gICAgb3BpbmlvbkNvdW50LFxuICAgIHRyaXZpYUNvdW50LFxuICAgIHdvcmRDb3VudCxcbiAgICB0YXJnZXRNYXhXb3JkczogbGV2ZWwudGFyZ2V0TWF4V29yZHMsXG4gICAgY29tcGxldGVuZXNzLFxuICAgIGNvbmNpc2VuZXNzLFxuICAgIG5lZWRsZUFuZ2xlRGVnLFxuICAgIGJlYW1UaWx0RGVnLFxuICAgIGluR3JlZW5ab25lLFxuICAgIHN0YXR1c1RvbmUsXG4gICAgc3RhdHVzTGFiZWwsXG4gICAgaGludFRleHQsXG4gIH07XG59XG5cbi8qKiBPcmRlciB0aGUgMyBjb3JlIGNsYXVzZXMgbmF0dXJhbGx5OiB3aG9fd2FudGVkIC0+IGJ1dCAtPiBzb190aGVuICovXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0T3JkZXJlZFN1bW1hcnkobGV2ZWw6IFBhc3NhZ2VMZXZlbCwgc2VsZWN0ZWRJZHM6IHN0cmluZ1tdKTogc3RyaW5nIHtcbiAgY29uc3QgYmVhdE9yZGVyOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge1xuICAgIHdob193YW50ZWQ6IDAsXG4gICAgYnV0OiAxLFxuICAgIHNvX3RoZW46IDIsXG4gIH07XG4gIGNvbnN0IGNsYXVzZXMgPSBzZWxlY3RlZElkc1xuICAgIC5tYXAoKGlkKSA9PiBsZXZlbC5jbGF1c2VzLmZpbmQoKGMpID0+IGMuaWQgPT09IGlkKSlcbiAgICAuZmlsdGVyKChjKTogYyBpcyBDYW5kaWRhdGVDbGF1c2UgPT4gQm9vbGVhbihjKSk7XG5cbiAgY2xhdXNlcy5zb3J0KChhLCBiKSA9PiB7XG4gICAgY29uc3Qgb2EgPSBhLmJlYXQgPyBiZWF0T3JkZXJbYS5iZWF0XSA6IDk7XG4gICAgY29uc3Qgb2IgPSBiLmJlYXQgPyBiZWF0T3JkZXJbYi5iZWF0XSA6IDk7XG4gICAgcmV0dXJuIG9hIC0gb2I7XG4gIH0pO1xuXG4gIHJldHVybiBjbGF1c2VzLm1hcCgoYykgPT4gYy50ZXh0KS5qb2luKCcgJyk7XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IFBBU1NBR0VfTEVWRUxTIH0gZnJvbSAnLi4vZGF0YS9wYXNzYWdlcyc7XG5pbXBvcnQgeyBldmFsdWF0ZVN1bW1hcnlHYXVnZSwgZm9ybWF0T3JkZXJlZFN1bW1hcnkgfSBmcm9tICcuLi9zeXN0ZW1zL2V2YWx1YXRvcic7XG5pbXBvcnQgeyBQcmVzc0F1ZGlvIH0gZnJvbSAnLi4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQgeyBHYW1lU2NyZWVuLCBHYW1lU3RhdGVTbmFwc2hvdCwgR2F1Z2VFdmFsdWF0aW9uLCBQYXNzYWdlTGV2ZWwsIFNtdWRnZUVudGl0eSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIERlc2tVSSB7XG4gIHByaXZhdGUgYnVzOiBFdmVudEVtaXR0ZXI7XG4gIHByaXZhdGUgYXVkaW86IFByZXNzQXVkaW87XG5cbiAgLy8gQ29yZSBnYW1lIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgaW5rID0gMTAwO1xuICBwcml2YXRlIGlua1JlbWFpbmluZ1NhbXBsZXM6IG51bWJlcltdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWRDbGF1c2VJZHM6IHN0cmluZ1tdID0gW107XG4gIHByaXZhdGUgc211ZGdlc0NsZWFyZWQgPSAwO1xuICBwcml2YXRlIHNtdWRnZXM6IFNtdWRnZUVudGl0eVtdID0gW107XG4gIHByaXZhdGUgbmV4dFNtdWRnZUlkID0gMTtcbiAgcHJpdmF0ZSBzbXVkZ2VTcGF3blRpbWVyID0gNS41O1xuICBwcml2YXRlIGJpYXNXYXJuaW5nQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIGxvY2tNb2RhbFRpbWVyID0gLTE7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gU21vb3RoIGRpYWwgYW5pbWF0aW9uIHN0YXRlXG4gIHByaXZhdGUgY3VycmVudE5lZWRsZURlZyA9IC01MjtcbiAgcHJpdmF0ZSB0YXJnZXROZWVkbGVEZWcgPSAtNTI7XG4gIHByaXZhdGUgY3VycmVudEJlYW1EZWcgPSAtMTI7XG4gIHByaXZhdGUgdGFyZ2V0QmVhbURlZyA9IC0xMjtcbiAgcHJpdmF0ZSBsYXN0RXZhbDogR2F1Z2VFdmFsdWF0aW9uO1xuXG4gIC8vIERPTSByZWZlcmVuY2VzXG4gIHByaXZhdGUgdGl0bGVTY3JlZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtc2NyZWVuJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdWlSb290ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLXJvb3QnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBzbXVkZ2VMYXllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzbXVkZ2UtbGF5ZXInKSBhcyBIVE1MRGl2RWxlbWVudDtcblxuICBwcml2YXRlIGh1ZEVkaXRpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWVkaXRpb24nKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGh1ZFNtdWRnZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNtdWRnZXMnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgaW5rTWV0ZXJXcmFwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luay1tZXRlci13cmFwJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgaW5rQmFyRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbmstYmFyLWZpbGwnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBpbmtQY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5rLXBjdCcpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBoZWxwQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hlbHAtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcGFzc2FnZUVkaXRpb25UYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFzc2FnZS1lZGl0aW9uLXRhZycpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBwYXNzYWdlVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFzc2FnZS10aXRsZScpIGFzIEhUTUxIZWFkaW5nRWxlbWVudDtcbiAgcHJpdmF0ZSBwYXNzYWdlQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYXNzYWdlLWJvZHknKSBhcyBIVE1MRGl2RWxlbWVudDtcblxuICBwcml2YXRlIGRpYWxOZWVkbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlhbC1uZWVkbGUnKSBhcyB1bmtub3duIGFzIFNWR0dFbGVtZW50O1xuICBwcml2YXRlIGZ1bGNydW1CZWFtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z1bGNydW0tYmVhbScpIGFzIHVua25vd24gYXMgU1ZHR0VsZW1lbnQ7XG4gIHByaXZhdGUgZ2F1Z2VTdGF0dXNCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYXVnZS1zdGF0dXMtYmFkZ2UnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgd29yZENvdW50UGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3b3JkLWNvdW50LXBpbGwnKSBhcyBIVE1MU3BhbkVsZW1lbnQ7XG4gIHByaXZhdGUgZ2F1Z2VIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhdWdlLWhpbnQnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZW5lc3NQY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGxldGVuZXNzLXBjdCcpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZW5lc3NGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlbmVzcy1maWxsJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgY29uY2lzZW5lc3NQY3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uY2lzZW5lc3MtcGN0JykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGNvbmNpc2VuZXNzRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jaXNlbmVzcy1maWxsJykgYXMgSFRNTERpdkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzbG90c0NvdW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nsb3RzLWNvdW50JykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIHNsb3RzUm93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nsb3RzLXJvdycpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGNsYXVzZXNHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsYXVzZXMtZ3JpZCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuXG4gIHByaXZhdGUgbG9ja01vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xvY2stbW9kYWwnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBsb2NrTW9kYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2NrLW1vZGFsLXRpdGxlJykgYXMgSFRNTEhlYWRpbmdFbGVtZW50O1xuICBwcml2YXRlIGxvY2tTdW1tYXJ5VGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2NrLXN1bW1hcnktdGV4dCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIGxvY2tCb251cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2NrLWJvbnVzJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIGxvY2tXb3JkcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2NrLXdvcmRzJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIG5leHRFZGl0aW9uQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ25leHQtZWRpdGlvbi1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGlua01vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luay1tb2RhbCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBwcml2YXRlIHJldHJ5RWRpdGlvbkJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXRyeS1lZGl0aW9uLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaGVscE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hlbHAtbW9kYWwnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgcHJpdmF0ZSBjbG9zZUhlbHBCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xvc2UtaGVscC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHZpY3RvcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LW1vZGFsJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIHByaXZhdGUgdmljdG9yeVJhbmsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1yYW5rJykgYXMgSFRNTEhlYWRpbmdFbGVtZW50O1xuICBwcml2YXRlIHZpY1Njb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpYy1zY29yZScpIGFzIEhUTUxTcGFuRWxlbWVudDtcbiAgcHJpdmF0ZSB2aWNTbXVkZ2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpYy1zbXVkZ2VzJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIHZpY0luayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWMtaW5rJykgYXMgSFRNTFNwYW5FbGVtZW50O1xuICBwcml2YXRlIHBsYXlBZ2FpbkJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGF5LWFnYWluLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ2FtZXBhZFByZXZCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcihidXM6IEV2ZW50RW1pdHRlciwgYXVkaW86IFByZXNzQXVkaW8pIHtcbiAgICB0aGlzLmJ1cyA9IGJ1cztcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5sYXN0RXZhbCA9IGV2YWx1YXRlU3VtbWFyeUdhdWdlKFBBU1NBR0VfTEVWRUxTWzBdLCBbXSk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0QnRuLmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5zdGFydEJ0bi50ZXh0Q29udGVudCA9ICdTdGFydCBQcmVzcyc7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuICAgIHRoaXMubmV4dEVkaXRpb25CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFkdmFuY2VFZGl0aW9uKCkpO1xuICAgIHRoaXMucmV0cnlFZGl0aW9uQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5yZXRyeUN1cnJlbnRFZGl0aW9uKCkpO1xuICAgIHRoaXMucGxheUFnYWluQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydEdhbWUoKSk7XG5cbiAgICB0aGlzLmhlbHBCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RvZ2dsZV9pbicsIHsgdm9sdW1lOiAwLjQ1IH0pO1xuICAgICAgdGhpcy5oZWxwTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgfSk7XG4gICAgdGhpcy5jbG9zZUhlbHBCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RvZ2dsZV9vdXQnLCB7IHZvbHVtZTogMC40NSB9KTtcbiAgICAgIHRoaXMuaGVscE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScgJiYgIXRoaXMuaGVscE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgdGhpcy5oZWxwTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykgJiYgIXRoaXMuc3RhcnRCdG4uZGlzYWJsZWQpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdsb2NrZWQnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYWR2YW5jZUVkaXRpb24oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnb3V0X29mX2luaycgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5yZXRyeUN1cnJlbnRFZGl0aW9uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWQpIHtcbiAgICAgICAgY29uc3QgbnVtID0gcGFyc2VJbnQoZS5rZXksIDEwKTtcbiAgICAgICAgaWYgKG51bSA+PSAxICYmIG51bSA8PSA3KSB7XG4gICAgICAgICAgY29uc3QgbGV2ZWwgPSB0aGlzLmN1cnJlbnRMZXZlbCgpO1xuICAgICAgICAgIGNvbnN0IGNsYXVzZSA9IGxldmVsLmNsYXVzZXNbbnVtIC0gMV07XG4gICAgICAgICAgaWYgKGNsYXVzZSkgdGhpcy50b2dnbGVDbGF1c2UoY2xhdXNlLmlkKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZ2Vhcl9sb2NrJywgeyB2b2x1bWU6IDAuNTUgfSk7XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmxldmVsSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuaW5rID0gMTAwO1xuICAgIHRoaXMuaW5rUmVtYWluaW5nU2FtcGxlcyA9IFtdO1xuICAgIHRoaXMuc211ZGdlc0NsZWFyZWQgPSAwO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG5cbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudmljdG9yeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubG9ja01vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaW5rTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5oZWxwTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLmxvYWRFZGl0aW9uKDApO1xuICB9XG5cbiAgcHJpdmF0ZSBjdXJyZW50TGV2ZWwoKTogUGFzc2FnZUxldmVsIHtcbiAgICByZXR1cm4gUEFTU0FHRV9MRVZFTFNbdGhpcy5sZXZlbEluZGV4XSA/PyBQQVNTQUdFX0xFVkVMU1swXTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEVkaXRpb24oaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IGluZGV4O1xuICAgIHRoaXMuc2VsZWN0ZWRDbGF1c2VJZHMgPSBbXTtcbiAgICB0aGlzLmluayA9IE1hdGgubWluKDEwMCwgTWF0aC5tYXgoNzAsIHRoaXMuaW5rICsgMjApKTtcbiAgICBpZiAoaW5kZXggPT09IDApIHRoaXMuaW5rID0gMTAwO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuY2xlYXJBbGxTbXVkZ2VzKCk7XG4gICAgdGhpcy5zbXVkZ2VTcGF3blRpbWVyID0gNS4wO1xuICAgIHRoaXMuYmlhc1dhcm5pbmdDb29sZG93biA9IDA7XG5cbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuY3VycmVudExldmVsKCk7XG4gICAgdGhpcy5wYXNzYWdlRWRpdGlvblRhZy50ZXh0Q29udGVudCA9IGBFZGl0aW9uIE5vLiAke2xldmVsLmVkaXRpb25OdW1iZXJ9YDtcbiAgICB0aGlzLnBhc3NhZ2VUaXRsZS50ZXh0Q29udGVudCA9IGxldmVsLnRpdGxlO1xuICAgIHRoaXMucGFzc2FnZUJvZHkudGV4dENvbnRlbnQgPSBsZXZlbC5wYXNzYWdlO1xuXG4gICAgdGhpcy5yZW5kZXJDbGF1c2VzKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVHYXVnZShmYWxzZSk7XG4gICAgdGhpcy5yZW5kZXJIdWQoKTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdnZWFyLXN0YXRlJywgJ3dvcmtpbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVDbGF1c2UoY2xhdXNlSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgY29uc3QgaWR4ID0gdGhpcy5zZWxlY3RlZENsYXVzZUlkcy5pbmRleE9mKGNsYXVzZUlkKTtcbiAgICBpZiAoaWR4ID49IDApIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDbGF1c2VJZHMuc3BsaWNlKGlkeCwgMSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3RvZ2dsZV9vdXQnLCB7IHZvbHVtZTogMC42NSwgaml0dGVyOiAwLjA0IH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZENsYXVzZUlkcy5sZW5ndGggPj0gMykge1xuICAgICAgICAvLyBTd2FwIG91dCB0aGUgb2xkZXN0IG5vbi1jb3JlIHNsb3QsIG9yIHNsb3QgMyBpZiBhbGwgY29yZVxuICAgICAgICBjb25zdCBsZXZlbCA9IHRoaXMuY3VycmVudExldmVsKCk7XG4gICAgICAgIGNvbnN0IG5vbkNvcmVJZHggPSB0aGlzLnNlbGVjdGVkQ2xhdXNlSWRzLmZpbmRJbmRleCgoaWQpID0+IHtcbiAgICAgICAgICBjb25zdCBjID0gbGV2ZWwuY2xhdXNlcy5maW5kKChpdGVtKSA9PiBpdGVtLmlkID09PSBpZCk7XG4gICAgICAgICAgcmV0dXJuIGMgJiYgYy5jYXRlZ29yeSAhPT0gJ2NvcmUnO1xuICAgICAgICB9KTtcbiAgICAgICAgaWYgKG5vbkNvcmVJZHggPj0gMCkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRDbGF1c2VJZHMuc3BsaWNlKG5vbkNvcmVJZHgsIDEpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRDbGF1c2VJZHMucG9wKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuc2VsZWN0ZWRDbGF1c2VJZHMucHVzaChjbGF1c2VJZCk7XG5cbiAgICAgIGNvbnN0IGNsYXVzZSA9IHRoaXMuY3VycmVudExldmVsKCkuY2xhdXNlcy5maW5kKChjKSA9PiBjLmlkID09PSBjbGF1c2VJZCk7XG4gICAgICBpZiAoY2xhdXNlPy5jYXRlZ29yeSA9PT0gJ29waW5pb24nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaW5rX3dhcm5pbmcnLCB7IHZvbHVtZTogMC43IH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd0b2dnbGVfaW4nLCB7IHZvbHVtZTogMC43LCBqaXR0ZXI6IDAuMDQgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJDbGF1c2VzKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVHYXVnZSh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlR2F1Z2UoY2hlY2tMb2NrSW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuY3VycmVudExldmVsKCk7XG4gICAgY29uc3QgZXYgPSBldmFsdWF0ZVN1bW1hcnlHYXVnZShsZXZlbCwgdGhpcy5zZWxlY3RlZENsYXVzZUlkcyk7XG4gICAgdGhpcy5sYXN0RXZhbCA9IGV2O1xuXG4gICAgdGhpcy50YXJnZXROZWVkbGVEZWcgPSBldi5uZWVkbGVBbmdsZURlZztcbiAgICB0aGlzLnRhcmdldEJlYW1EZWcgPSBldi5iZWFtVGlsdERlZztcblxuICAgIHRoaXMuZ2F1Z2VTdGF0dXNCYWRnZS50ZXh0Q29udGVudCA9IGV2LnN0YXR1c0xhYmVsO1xuICAgIHRoaXMuZ2F1Z2VTdGF0dXNCYWRnZS5jbGFzc05hbWUgPSAnJztcbiAgICBpZiAoZXYuc3RhdHVzVG9uZSA9PT0gJ2dyZWVuJykgdGhpcy5nYXVnZVN0YXR1c0JhZGdlLmNsYXNzTGlzdC5hZGQoJ2dyZWVuJyk7XG4gICAgZWxzZSBpZiAoZXYuc3RhdHVzVG9uZSA9PT0gJ2FtYmVyJykgdGhpcy5nYXVnZVN0YXR1c0JhZGdlLmNsYXNzTGlzdC5hZGQoJ2FtYmVyJyk7XG4gICAgZWxzZSBpZiAoZXYuc3RhdHVzVG9uZSA9PT0gJ2JpYXMnKSB0aGlzLmdhdWdlU3RhdHVzQmFkZ2UuY2xhc3NMaXN0LmFkZCgnYmlhcycpO1xuXG4gICAgdGhpcy53b3JkQ291bnRQaWxsLnRleHRDb250ZW50ID0gYCR7ZXYud29yZENvdW50fSAvICR7ZXYudGFyZ2V0TWF4V29yZHN9IHdvcmRzYDtcbiAgICB0aGlzLmdhdWdlSGludC50ZXh0Q29udGVudCA9IGV2LmhpbnRUZXh0O1xuXG4gICAgdGhpcy5jb21wbGV0ZW5lc3NQY3QudGV4dENvbnRlbnQgPSBgJHtldi5jb21wbGV0ZW5lc3N9JWA7XG4gICAgdGhpcy5jb21wbGV0ZW5lc3NGaWxsLnN0eWxlLndpZHRoID0gYCR7ZXYuY29tcGxldGVuZXNzfSVgO1xuICAgIHRoaXMuY29tcGxldGVuZXNzRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID0gZXYuY29tcGxldGVuZXNzID09PSAxMDAgPyAnIzM3YTM2NScgOiAnI2Q2OTczOCc7XG5cbiAgICB0aGlzLmNvbmNpc2VuZXNzUGN0LnRleHRDb250ZW50ID0gYCR7ZXYuY29uY2lzZW5lc3N9JWA7XG4gICAgdGhpcy5jb25jaXNlbmVzc0ZpbGwuc3R5bGUud2lkdGggPSBgJHtldi5jb25jaXNlbmVzc30lYDtcbiAgICB0aGlzLmNvbmNpc2VuZXNzRmlsbC5zdHlsZS5iYWNrZ3JvdW5kID1cbiAgICAgIGV2Lm9waW5pb25Db3VudCA+IDAgPyAnI2M5NDQzNScgOiBldi5jb25jaXNlbmVzcyA+PSA4MCA/ICcjMzdhMzY1JyA6ICcjZDY5NzM4JztcblxuICAgIHRoaXMucmVuZGVyU2xvdHMoKTtcblxuICAgIGlmIChldi5vcGluaW9uQ291bnQgPiAwKSB7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdnZWFyLXN0YXRlJywgJ2JpYXMnKTtcbiAgICAgIHRoaXMuaW5rTWV0ZXJXcmFwLmNsYXNzTGlzdC5hZGQoJ2RyYWluaW5nJyk7XG4gICAgfSBlbHNlIGlmIChldi5pbkdyZWVuWm9uZSkge1xuICAgICAgdGhpcy5idXMuZW1pdCgnZ2Vhci1zdGF0ZScsICdsb2NrZWQnKTtcbiAgICAgIHRoaXMuaW5rTWV0ZXJXcmFwLmNsYXNzTGlzdC5yZW1vdmUoJ2RyYWluaW5nJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ2dlYXItc3RhdGUnLCAnd29ya2luZycpO1xuICAgICAgdGhpcy5pbmtNZXRlcldyYXAuY2xhc3NMaXN0LnJlbW92ZSgnZHJhaW5pbmcnKTtcbiAgICB9XG5cbiAgICBpZiAoY2hlY2tMb2NrSW4gJiYgZXYuaW5HcmVlblpvbmUpIHtcbiAgICAgIHRoaXMudHJpZ2dlckVkaXRpb25Mb2NrSW4oZXYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2xvdHMoKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmN1cnJlbnRMZXZlbCgpO1xuICAgIHRoaXMuc2xvdHNDb3VudC50ZXh0Q29udGVudCA9IGAke3RoaXMuc2VsZWN0ZWRDbGF1c2VJZHMubGVuZ3RofSAvIDMgU0xPVFNgO1xuICAgIHRoaXMuc2xvdHNSb3cuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgaWQgPSB0aGlzLnNlbGVjdGVkQ2xhdXNlSWRzW2ldO1xuICAgICAgY29uc3QgY2xhdXNlID0gaWQgPyBsZXZlbC5jbGF1c2VzLmZpbmQoKGMpID0+IGMuaWQgPT09IGlkKSA6IHVuZGVmaW5lZDtcblxuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdzdW1tYXJ5LXNsb3QnO1xuXG4gICAgICBpZiAoY2xhdXNlKSB7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdmaWxsZWQnLCBjbGF1c2UuY2F0ZWdvcnkpO1xuICAgICAgICBjb25zdCBiYWRnZVRleHQgPVxuICAgICAgICAgIGNsYXVzZS5jYXRlZ29yeSA9PT0gJ2NvcmUnXG4gICAgICAgICAgICA/ICdPQkpFQ1RJVkUnXG4gICAgICAgICAgICA6IGNsYXVzZS5jYXRlZ29yeSA9PT0gJ29waW5pb24nXG4gICAgICAgICAgICA/ICdPUElOSU9OIC1JTksnXG4gICAgICAgICAgICA6ICdNSU5PUiBUUklWSUEnO1xuXG4gICAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsb3QtdG9wXCI+XG4gICAgICAgICAgICA8c3Bhbj5TTE9UICR7aSArIDF9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbG90LWJhZGdlICR7Y2xhdXNlLmNhdGVnb3J5fVwiPiR7YmFkZ2VUZXh0fSBcdTAwRDc8L3NwYW4+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNsb3QtdGV4dFwiPiR7Y2xhdXNlLnRleHR9PC9kaXY+XG4gICAgICAgIGA7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMudG9nZ2xlQ2xhdXNlKGNsYXVzZS5pZCkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYnRuLmlubmVySFRNTCA9IGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xvdC10b3BcIj48c3Bhbj5TTE9UICR7aSArIDF9PC9zcGFuPjxzcGFuPkVNUFRZPC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbG90LXBsYWNlaG9sZGVyXCI+VGFwIGEgY2xhdXNlIGJlbG93Li4uPC9kaXY+XG4gICAgICAgIGA7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc2xvdHNSb3cuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckNsYXVzZXMoKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmN1cnJlbnRMZXZlbCgpO1xuICAgIHRoaXMuY2xhdXNlc0dyaWQuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBsZXZlbC5jbGF1c2VzLmZvckVhY2goKGNsYXVzZSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZENsYXVzZUlkcy5pbmNsdWRlcyhjbGF1c2UuaWQpO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjbGF1c2UtY2FyZCc7XG4gICAgICBidG4uZGF0YXNldC5jbGF1c2VJZCA9IGNsYXVzZS5pZDtcbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcsIGNsYXVzZS5jYXRlZ29yeSk7XG4gICAgICB9XG5cbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2xhdXNlLW51bVwiPiR7aWR4ICsgMX08L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2xhdXNlLXRleHRcIj4ke2NsYXVzZS50ZXh0fTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnRvZ2dsZUNsYXVzZShjbGF1c2UuaWQpKTtcbiAgICAgIHRoaXMuY2xhdXNlc0dyaWQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckVkaXRpb25Mb2NrSW4oZXY6IEdhdWdlRXZhbHVhdGlvbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2xvY2tlZCc7XG4gICAgdGhpcy5jbGVhckFsbFNtdWRnZXMoKTtcblxuICAgIC8vIEhlYXZ5IHN0ZWVsIGdlYXJzIGxvY2sgKyBoeWRyYXVsaWMgcHJlc3MgKyBjZWxlYnJhdG9yeSBjaGltZVxuICAgIHRoaXMuYnVzLmVtaXQoJ3RyaWdnZXItbG9jay1pbicpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZ2Vhcl9sb2NrJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgc2V0VGltZW91dCgoKSA9PiB0aGlzLmF1ZGlvLnBsYXlTZngoJ2h5ZHJhdWxpY19wcmVzcycsIHsgdm9sdW1lOiAwLjcyIH0pLCAxNDApO1xuICAgIHNldFRpbWVvdXQoKCkgPT4gdGhpcy5hdWRpby5wbGF5U2Z4KCdjaGltZV9zdWNjZXNzJywgeyB2b2x1bWU6IDAuOCB9KSwgNDIwKTtcblxuICAgIGNvbnN0IGlua0JvbnVzID0gTWF0aC5yb3VuZCh0aGlzLmluayk7XG4gICAgY29uc3QgZWRpdGlvbkJvbnVzID0gMTAwICsgaW5rQm9udXM7XG4gICAgdGhpcy5zY29yZSArPSBlZGl0aW9uQm9udXM7XG4gICAgdGhpcy5pbmtSZW1haW5pbmdTYW1wbGVzLnB1c2goTWF0aC5yb3VuZCh0aGlzLmluaykpO1xuICAgIHRoaXMucmVuZGVySHVkKCk7XG5cbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuY3VycmVudExldmVsKCk7XG4gICAgdGhpcy5sb2NrTW9kYWxUaXRsZS50ZXh0Q29udGVudCA9IGAke2xldmVsLnRpdGxlfSBcdTIwMTQgQ29uZGVuc2VkIWA7XG4gICAgdGhpcy5sb2NrU3VtbWFyeVRleHQudGV4dENvbnRlbnQgPSBmb3JtYXRPcmRlcmVkU3VtbWFyeShsZXZlbCwgdGhpcy5zZWxlY3RlZENsYXVzZUlkcyk7XG4gICAgdGhpcy5sb2NrQm9udXMudGV4dENvbnRlbnQgPSBgKyR7ZWRpdGlvbkJvbnVzfWA7XG4gICAgdGhpcy5sb2NrV29yZHMudGV4dENvbnRlbnQgPSBgJHtldi53b3JkQ291bnR9YDtcblxuICAgIGNvbnN0IGlzTGFzdCA9IHRoaXMubGV2ZWxJbmRleCA+PSBQQVNTQUdFX0xFVkVMUy5sZW5ndGggLSAxO1xuICAgIHRoaXMubmV4dEVkaXRpb25CdG4udGV4dENvbnRlbnQgPSBpc0xhc3QgPyAnRmluaXNoIFNoaWZ0JyA6ICdOZXh0IEVkaXRpb24nO1xuXG4gICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdsb2NrZWQnKSB7XG4gICAgICAgIHRoaXMubG9ja01vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfVxuICAgIH0sIDY1MCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VFZGl0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndG9nZ2xlX2luJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgdGhpcy5sb2NrTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG5cbiAgICBpZiAodGhpcy5sZXZlbEluZGV4ICsgMSA8IFBBU1NBR0VfTEVWRUxTLmxlbmd0aCkge1xuICAgICAgdGhpcy5sb2FkRWRpdGlvbih0aGlzLmxldmVsSW5kZXggKyAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaG93VmljdG9yeSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmV0cnlDdXJyZW50RWRpdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2dlYXJfbG9jaycsIHsgdm9sdW1lOiAwLjYgfSk7XG4gICAgdGhpcy5pbmtNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmluayA9IDEwMDtcbiAgICB0aGlzLmxvYWRFZGl0aW9uKHRoaXMubGV2ZWxJbmRleCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dWaWN0b3J5KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmNsZWFyQWxsU211ZGdlcygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2hpbWVfc3VjY2VzcycsIHsgdm9sdW1lOiAwLjkgfSk7XG5cbiAgICBjb25zdCBhdmdJbmsgPVxuICAgICAgdGhpcy5pbmtSZW1haW5pbmdTYW1wbGVzLmxlbmd0aCA+IDBcbiAgICAgICAgPyBNYXRoLnJvdW5kKFxuICAgICAgICAgICAgdGhpcy5pbmtSZW1haW5pbmdTYW1wbGVzLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApIC9cbiAgICAgICAgICAgICAgdGhpcy5pbmtSZW1haW5pbmdTYW1wbGVzLmxlbmd0aFxuICAgICAgICAgIClcbiAgICAgICAgOiBNYXRoLnJvdW5kKHRoaXMuaW5rKTtcblxuICAgIGxldCByYW5rID0gJ0p1bmlvciBDb3B5IEVkaXRvcic7XG4gICAgaWYgKHRoaXMuc2NvcmUgPj0gMTE1MCAmJiBhdmdJbmsgPj0gODApIHJhbmsgPSAnTWFzdGVyIERpZ2VzdCBFZGl0b3IhJztcbiAgICBlbHNlIGlmICh0aGlzLnNjb3JlID49IDk1MCkgcmFuayA9ICdTZW5pb3IgUHJlc3MgRWRpdG9yISc7XG5cbiAgICB0aGlzLnZpY3RvcnlSYW5rLnRleHRDb250ZW50ID0gcmFuaztcbiAgICB0aGlzLnZpY1Njb3JlLnRleHRDb250ZW50ID0gYCR7dGhpcy5zY29yZX1gO1xuICAgIHRoaXMudmljU211ZGdlcy50ZXh0Q29udGVudCA9IGAke3RoaXMuc211ZGdlc0NsZWFyZWR9YDtcbiAgICB0aGlzLnZpY0luay50ZXh0Q29udGVudCA9IGAke2F2Z0lua30lYDtcbiAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkRWRpdGlvbi50ZXh0Q29udGVudCA9IGAke3RoaXMubGV2ZWxJbmRleCArIDF9IC8gJHtQQVNTQUdFX0xFVkVMUy5sZW5ndGh9YDtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYCR7dGhpcy5zY29yZX1gO1xuICAgIHRoaXMuaHVkU211ZGdlcy50ZXh0Q29udGVudCA9IGAke3RoaXMuc211ZGdlc0NsZWFyZWR9YDtcblxuICAgIGNvbnN0IGNsYW1wZWRJbmsgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQodGhpcy5pbmspKSk7XG4gICAgdGhpcy5pbmtCYXJGaWxsLnN0eWxlLndpZHRoID0gYCR7Y2xhbXBlZElua30lYDtcbiAgICB0aGlzLmlua1BjdC50ZXh0Q29udGVudCA9IGAke2NsYW1wZWRJbmt9JWA7XG4gICAgaWYgKGNsYW1wZWRJbmsgPD0gMzApIHRoaXMuaW5rQmFyRmlsbC5jbGFzc0xpc3QuYWRkKCdsb3cnKTtcbiAgICBlbHNlIHRoaXMuaW5rQmFyRmlsbC5jbGFzc0xpc3QucmVtb3ZlKCdsb3cnKTtcbiAgfVxuXG4gIC8vIEZsb2F0aW5nIEluayBTbXVkZ2Ugc3lzdGVtXG4gIHByaXZhdGUgc3Bhd25TbXVkZ2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc211ZGdlcy5sZW5ndGggPj0gMykgcmV0dXJuO1xuICAgIGNvbnN0IGZyb21MZWZ0ID0gTWF0aC5yYW5kb20oKSA8IDAuNTtcbiAgICBjb25zdCB4ID0gZnJvbUxlZnQgPyAxMCA6IDkwO1xuICAgIGNvbnN0IHkgPSAyNCArIE1hdGgucmFuZG9tKCkgKiA1NDtcbiAgICBjb25zdCB2eCA9IChmcm9tTGVmdCA/IDEgOiAtMSkgKiAoNC4yICsgTWF0aC5yYW5kb20oKSAqIDMuOCk7XG4gICAgY29uc3QgdnkgPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzLjI7XG5cbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGVsLmNsYXNzTmFtZSA9ICdpbmstc211ZGdlLW5vZGUnO1xuICAgIGVsLnRpdGxlID0gJ0NsaWNrIG9yIGZsaWNrIGF3YXkgaW5rIHNtdWRnZSEnO1xuICAgIGVsLmlubmVySFRNTCA9IGBcbiAgICAgIDxpbWcgc3JjPVwiYXNzZXRzL3Nwcml0ZXMvaW5rX3NtdWRnZS5wbmdcIiBhbHQ9XCJJbmsgU211ZGdlXCIgZHJhZ2dhYmxlPVwiZmFsc2VcIiAvPlxuICAgICAgPHNwYW4gY2xhc3M9XCJpbmstc211ZGdlLXRhZ1wiPkZMSUNLITwvc3Bhbj5cbiAgICBgO1xuXG4gICAgY29uc3QgZW50aXR5OiBTbXVkZ2VFbnRpdHkgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0U211ZGdlSWQrKyxcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgdngsXG4gICAgICB2eSxcbiAgICAgIHJvdDogTWF0aC5yYW5kb20oKSAqIDM2MCxcbiAgICAgIHZyb3Q6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDM1LFxuICAgICAgZWwsXG4gICAgfTtcblxuICAgIGNvbnN0IGZsaWNrSGFuZGxlciA9IChldjogUG9pbnRlckV2ZW50KSA9PiB7XG4gICAgICBldi5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmZsaWNrU211ZGdlKGVudGl0eS5pZCk7XG4gICAgfTtcblxuICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgZmxpY2tIYW5kbGVyKTtcbiAgICB0aGlzLnNtdWRnZUxheWVyLmFwcGVuZENoaWxkKGVsKTtcbiAgICB0aGlzLnNtdWRnZXMucHVzaChlbnRpdHkpO1xuICAgIHRoaXMuc3luY1NtdWRnZUVsZW1lbnQoZW50aXR5KTtcbiAgfVxuXG4gIHByaXZhdGUgZmxpY2tTbXVkZ2UoaWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGlkeCA9IHRoaXMuc211ZGdlcy5maW5kSW5kZXgoKHMpID0+IHMuaWQgPT09IGlkKTtcbiAgICBpZiAoaWR4IDwgMCkgcmV0dXJuO1xuICAgIGNvbnN0IHMgPSB0aGlzLnNtdWRnZXNbaWR4XTtcbiAgICB0aGlzLnNtdWRnZXMuc3BsaWNlKGlkeCwgMSk7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NtdWRnZV9mbGljaycsIHsgdm9sdW1lOiAwLjcyLCBqaXR0ZXI6IDAuMDggfSk7XG4gICAgdGhpcy5idXMuZW1pdCgnc211ZGdlLWJ1cnN0Jywgcy54IC8gMTAwLCBzLnkgLyAxMDApO1xuXG4gICAgLy8gRmxpbmcgYW5pbWF0aW9uIG91dFxuICAgIHMuZWwuc3R5bGUucG9pbnRlckV2ZW50cyA9ICdub25lJztcbiAgICBzLmVsLnN0eWxlLnRyYW5zZm9ybSA9IGB0cmFuc2xhdGUoLTUwJSwgLTUwJSkgdHJhbnNsYXRlKCR7cy52eCA+PSAwID8gMTEwIDogLTExMH1weCwgLTkwcHgpIHJvdGF0ZSgke3Mucm90ICsgMTQwfWRlZykgc2NhbGUoMC4zNSlgO1xuICAgIHMuZWwuc3R5bGUub3BhY2l0eSA9ICcwJztcbiAgICBzZXRUaW1lb3V0KCgpID0+IHMuZWwucmVtb3ZlKCksIDIyMCk7XG5cbiAgICB0aGlzLnNtdWRnZXNDbGVhcmVkICs9IDE7XG4gICAgdGhpcy5zY29yZSArPSAxNTtcbiAgICB0aGlzLmluayA9IE1hdGgubWluKDEwMCwgdGhpcy5pbmsgKyA2KTtcbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICB9XG5cbiAgcHVibGljIGZsaWNrQWxsU211ZGdlcygpOiBudW1iZXIge1xuICAgIGNvbnN0IGlkcyA9IHRoaXMuc211ZGdlcy5tYXAoKHMpID0+IHMuaWQpO1xuICAgIGlkcy5mb3JFYWNoKChpZCkgPT4gdGhpcy5mbGlja1NtdWRnZShpZCkpO1xuICAgIHJldHVybiBpZHMubGVuZ3RoO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckFsbFNtdWRnZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc211ZGdlcykge1xuICAgICAgcy5lbC5yZW1vdmUoKTtcbiAgICB9XG4gICAgdGhpcy5zbXVkZ2VzID0gW107XG4gIH1cblxuICBwcml2YXRlIHN5bmNTbXVkZ2VFbGVtZW50KHM6IFNtdWRnZUVudGl0eSk6IHZvaWQge1xuICAgIHMuZWwuc3R5bGUubGVmdCA9IGAke3MueH0lYDtcbiAgICBzLmVsLnN0eWxlLnRvcCA9IGAke3MueX0lYDtcbiAgICBzLmVsLnN0eWxlLnRyYW5zZm9ybSA9IGB0cmFuc2xhdGUoLTUwJSwgLTUwJSkgcm90YXRlKCR7cy5yb3QudG9GaXhlZCgxKX1kZWcpYDtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBTbW9vdGggc3ByaW5nIGZvciBuZWVkbGUgYW5kIGJhbGFuY2UgZnVsY3J1bSBiZWFtXG4gICAgY29uc3QgbGVycCA9IE1hdGgubWluKDEsIGR0ICogMTApO1xuICAgIHRoaXMuY3VycmVudE5lZWRsZURlZyArPSAodGhpcy50YXJnZXROZWVkbGVEZWcgLSB0aGlzLmN1cnJlbnROZWVkbGVEZWcpICogbGVycDtcbiAgICB0aGlzLmN1cnJlbnRCZWFtRGVnICs9ICh0aGlzLnRhcmdldEJlYW1EZWcgLSB0aGlzLmN1cnJlbnRCZWFtRGVnKSAqIGxlcnA7XG5cbiAgICB0aGlzLmRpYWxOZWVkbGUuc2V0QXR0cmlidXRlKCd0cmFuc2Zvcm0nLCBgcm90YXRlKCR7dGhpcy5jdXJyZW50TmVlZGxlRGVnLnRvRml4ZWQoMil9IDEwNSA4NClgKTtcbiAgICB0aGlzLmZ1bGNydW1CZWFtLnNldEF0dHJpYnV0ZSgndHJhbnNmb3JtJywgYHJvdGF0ZSgke3RoaXMuY3VycmVudEJlYW1EZWcudG9GaXhlZCgyKX0gMTA1IDg0KWApO1xuXG4gICAgdGhpcy5wb2xsR2FtZXBhZCgpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAnbG9ja2VkJyAmJiB0aGlzLmxvY2tNb2RhbFRpbWVyID49IDApIHtcbiAgICAgIHRoaXMubG9ja01vZGFsVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5sb2NrTW9kYWxUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMubG9ja01vZGFsVGltZXIgPSAtMTtcbiAgICAgICAgdGhpcy5sb2NrTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcblxuICAgIC8vIE9waW5pb24gLyBCaWFzIGNsYXVzZSBkcmFpbnMgRWRpdG9yaWFsIElua1xuICAgIGlmICh0aGlzLmxhc3RFdmFsLm9waW5pb25Db3VudCA+IDApIHtcbiAgICAgIGNvbnN0IGRyYWluUmF0ZSA9IDYuNSAqIHRoaXMubGFzdEV2YWwub3BpbmlvbkNvdW50O1xuICAgICAgdGhpcy5pbmsgPSBNYXRoLm1heCgwLCB0aGlzLmluayAtIGRyYWluUmF0ZSAqIGR0KTtcbiAgICAgIHRoaXMuYmlhc1dhcm5pbmdDb29sZG93biAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmJpYXNXYXJuaW5nQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLmJpYXNXYXJuaW5nQ29vbGRvd24gPSAyLjQ7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaW5rX3dhcm5pbmcnLCB7IHZvbHVtZTogMC4zOCB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVySHVkKCk7XG5cbiAgICAgIGlmICh0aGlzLmluayA8PSAwKSB7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ291dF9vZl9pbmsnO1xuICAgICAgICB0aGlzLmNsZWFyQWxsU211ZGdlcygpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ291dF9vZl9pbmsnLCB7IHZvbHVtZTogMC43OCB9KTtcbiAgICAgICAgdGhpcy5pbmtNZXRlcldyYXAuY2xhc3NMaXN0LnJlbW92ZSgnZHJhaW5pbmcnKTtcbiAgICAgICAgdGhpcy5pbmtNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEZsb2F0aW5nIEluayBTbXVkZ2Ugc3Bhd25pbmcgJiBkcmlmdFxuICAgIHRoaXMuc211ZGdlU3Bhd25UaW1lciAtPSBkdDtcbiAgICBpZiAodGhpcy5zbXVkZ2VTcGF3blRpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMuc3Bhd25TbXVkZ2UoKTtcbiAgICAgIHRoaXMuc211ZGdlU3Bhd25UaW1lciA9IDYuNSArIE1hdGgucmFuZG9tKCkgKiAzLjA7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc211ZGdlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc211ZGdlc1tpXTtcbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgcy5yb3QgKz0gcy52cm90ICogZHQ7XG5cbiAgICAgIGlmIChzLnkgPCAxOCB8fCBzLnkgPiA4NCkgcy52eSAqPSAtMTtcbiAgICAgIGlmIChzLnggPCAtOCB8fCBzLnggPiAxMDgpIHtcbiAgICAgICAgcy5lbC5yZW1vdmUoKTtcbiAgICAgICAgdGhpcy5zbXVkZ2VzLnNwbGljZShpLCAxKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3luY1NtdWRnZUVsZW1lbnQocyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IGp1c3RQcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBwcmVzc2VkKGlkeCkgJiYgIXRoaXMuZ2FtZXBhZFByZXZCdXR0b25zW2lkeF07XG5cbiAgICBpZiAoanVzdFByZXNzZWQoMCkgfHwganVzdFByZXNzZWQoOSkpIHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAhdGhpcy5zdGFydEJ0bi5kaXNhYmxlZCkgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnbG9ja2VkJykgdGhpcy5hZHZhbmNlRWRpdGlvbigpO1xuICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdvdXRfb2ZfaW5rJykgdGhpcy5yZXRyeUN1cnJlbnRFZGl0aW9uKCk7XG4gICAgICBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYganVzdFByZXNzZWQoMikpIHtcbiAgICAgIC8vIFggYnV0dG9uIGZsaWNrcyBzbXVkZ2VzXG4gICAgICB0aGlzLmZsaWNrQWxsU211ZGdlcygpO1xuICAgIH1cblxuICAgIHRoaXMuZ2FtZXBhZFByZXZCdXR0b25zID0gcGFkLmJ1dHRvbnMubWFwKChiKSA9PiBCb29sZWFuKGI/LnByZXNzZWQpKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLmluayA+IDAgPyAxIDogMCxcbiAgICAgIGluazogTWF0aC5yb3VuZCh0aGlzLmluayksXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICB0b3RhbExldmVsczogUEFTU0FHRV9MRVZFTFMubGVuZ3RoLFxuICAgICAgc2VsZWN0ZWRDbGF1c2VJZHM6IFsuLi50aGlzLnNlbGVjdGVkQ2xhdXNlSWRzXSxcbiAgICAgIHNtdWRnZXNDbGVhcmVkOiB0aGlzLnNtdWRnZXNDbGVhcmVkLFxuICAgICAgYWN0aXZlU211ZGdlczogdGhpcy5zbXVkZ2VzLmxlbmd0aCxcbiAgICAgIGluR3JlZW5ab25lOiB0aGlzLmxhc3RFdmFsLmluR3JlZW5ab25lLFxuICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgICB9O1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtBQUFBLGlCQUMzRCxDQUFDLFFBQVEsUUFBUSxHQUFHLEVBQUUsR0FBSSxTQUFRLFFBQVEsR0FBRyxFQUFFLEtBQUssUUFBUTtBQUFBLFlBQ2hFLFNBQVEsUUFBUSxHQUFHLElBQUksQ0FBQyxRQUFRLFFBQVEsR0FBRyxHQUFHLFFBQVE7QUFFM0QsZUFBTztBQUFBLE1BQ1Q7QUFTQSxlQUFTLFdBQVcsU0FBUyxLQUFLO0FBQ2hDLFlBQUksRUFBRSxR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QSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osZUFBZTtBQUFBLE1BQ2YsT0FBTztBQUFBLE1BQ1AsU0FDRTtBQUFBLE1BQ0YsZ0JBQWdCO0FBQUEsTUFDaEIsU0FBUztBQUFBLFFBQ1A7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osZUFBZTtBQUFBLE1BQ2YsT0FBTztBQUFBLE1BQ1AsU0FDRTtBQUFBLE1BQ0YsZ0JBQWdCO0FBQUEsTUFDaEIsU0FBUztBQUFBLFFBQ1A7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osZUFBZTtBQUFBLE1BQ2YsT0FBTztBQUFBLE1BQ1AsU0FDRTtBQUFBLE1BQ0YsZ0JBQWdCO0FBQUEsTUFDaEIsU0FBUztBQUFBLFFBQ1A7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osZUFBZTtBQUFBLE1BQ2YsT0FBTztBQUFBLE1BQ1AsU0FDRTtBQUFBLE1BQ0YsZ0JBQWdCO0FBQUEsTUFDaEIsU0FBUztBQUFBLFFBQ1A7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osZUFBZTtBQUFBLE1BQ2YsT0FBTztBQUFBLE1BQ1AsU0FDRTtBQUFBLE1BQ0YsZ0JBQWdCO0FBQUEsTUFDaEIsU0FBUztBQUFBLFFBQ1A7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLGNBQWM7QUFBQSxRQUNoQjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLGNBQWM7QUFBQSxRQUNoQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDclVPLFdBQVMsV0FBVyxNQUFzQjtBQUMvQyxVQUFNLFVBQVUsS0FBSyxLQUFLO0FBQzFCLFFBQUksQ0FBQyxRQUFTLFFBQU87QUFDckIsV0FBTyxRQUFRLE1BQU0sS0FBSyxFQUFFO0FBQUEsRUFDOUI7QUFFTyxXQUFTLHFCQUNkLE9BQ0EsYUFDaUI7QUFDakIsVUFBTSxrQkFBcUMsWUFDeEMsSUFBSSxDQUFDLE9BQU8sTUFBTSxRQUFRLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxFQUFFLENBQUMsRUFDbEQsT0FBTyxDQUFDLE1BQTRCLFFBQVEsQ0FBQyxDQUFDO0FBRWpELFVBQU0sZ0JBQWdCLGdCQUFnQjtBQUN0QyxVQUFNLFlBQVksZ0JBQWdCLE9BQU8sQ0FBQyxNQUFNLEVBQUUsYUFBYSxNQUFNLEVBQUU7QUFDdkUsVUFBTSxlQUFlLGdCQUFnQixPQUFPLENBQUMsTUFBTSxFQUFFLGFBQWEsU0FBUyxFQUFFO0FBQzdFLFVBQU0sY0FBYyxnQkFBZ0IsT0FBTyxDQUFDLE1BQU0sRUFBRSxhQUFhLFFBQVEsRUFBRTtBQUUzRSxVQUFNLFlBQVksZ0JBQWdCLE9BQU8sQ0FBQyxLQUFLLE1BQU0sTUFBTSxXQUFXLEVBQUUsSUFBSSxHQUFHLENBQUM7QUFHaEYsVUFBTSxlQUFlLEtBQUssTUFBTyxZQUFZLElBQUssR0FBRztBQUdyRCxRQUFJLGNBQWM7QUFDbEIsbUJBQWUsY0FBYztBQUM3QixtQkFBZSxlQUFlO0FBQzlCLFFBQUksWUFBWSxNQUFNLGdCQUFnQjtBQUNwQyxxQkFBZSxLQUFLLElBQUksS0FBSyxZQUFZLE1BQU0sa0JBQWtCLENBQUM7QUFBQSxJQUNwRTtBQUNBLGtCQUFjLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxXQUFXLENBQUMsQ0FBQztBQUVqRSxVQUFNLGNBQ0osa0JBQWtCLEtBQ2xCLGNBQWMsS0FDZCxpQkFBaUIsS0FDakIsZ0JBQWdCO0FBR2xCLFFBQUksaUJBQWlCO0FBQ3JCLFFBQUksY0FBYztBQUVsQixRQUFJLGFBQWE7QUFDZix1QkFBaUI7QUFDakIsb0JBQWM7QUFBQSxJQUNoQixXQUFXLGVBQWUsR0FBRztBQUUzQix1QkFBaUIsS0FBSyxJQUFJLElBQUksS0FBSyxlQUFlLEtBQUssY0FBYyxDQUFDO0FBQ3RFLG9CQUFjO0FBQUEsSUFDaEIsV0FBVyxjQUFjLEdBQUc7QUFFMUIsdUJBQWlCLEtBQUssSUFBSSxJQUFJLEtBQUssY0FBYyxNQUFNLElBQUksaUJBQWlCLENBQUM7QUFDN0Usb0JBQWM7QUFBQSxJQUNoQixPQUFPO0FBRUwsWUFBTSxVQUFVLElBQUk7QUFDcEIsdUJBQWlCLENBQUMsS0FBSyxJQUFJLElBQUksVUFBVSxFQUFFO0FBQzNDLG9CQUFjLENBQUMsS0FBSyxJQUFJLElBQUksVUFBVSxHQUFHO0FBQUEsSUFDM0M7QUFFQSxRQUFJLGFBQTRDO0FBQ2hELFFBQUksY0FBYztBQUNsQixRQUFJLFdBQVc7QUFFZixRQUFJLGFBQWE7QUFDZixtQkFBYTtBQUNiLG9CQUFjO0FBQ2QsaUJBQVc7QUFBQSxJQUNiLFdBQVcsZUFBZSxHQUFHO0FBQzNCLG1CQUFhO0FBQ2Isb0JBQWM7QUFDZCxZQUFNLGVBQWUsZ0JBQWdCLEtBQUssQ0FBQyxNQUFNLEVBQUUsYUFBYSxTQUFTO0FBQ3pFLGlCQUFXLGVBQ1AsYUFBYSxlQUNiO0FBQUEsSUFDTixXQUFXLGNBQWMsR0FBRztBQUMxQixtQkFBYTtBQUNiLG9CQUFjO0FBQ2QsWUFBTSxjQUFjLGdCQUFnQixLQUFLLENBQUMsTUFBTSxFQUFFLGFBQWEsUUFBUTtBQUN2RSxpQkFBVyxjQUNQLFlBQVksZUFDWjtBQUFBLElBQ04sV0FBVyxnQkFBZ0IsR0FBRztBQUM1QixtQkFBYTtBQUNiLFlBQU0sWUFBWSxJQUFJO0FBQ3RCLG9CQUFjLGVBQWUsU0FBUztBQUN0QyxpQkFDRSxjQUFjLElBQ1Ysc0VBQ0Esb0JBQW9CLFNBQVM7QUFBQSxJQUNyQztBQUVBLFdBQU87QUFBQSxNQUNMO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0EsZ0JBQWdCLE1BQU07QUFBQSxNQUN0QjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUdPLFdBQVMscUJBQXFCLE9BQXFCLGFBQStCO0FBQ3ZGLFVBQU0sWUFBb0M7QUFBQSxNQUN4QyxZQUFZO0FBQUEsTUFDWixLQUFLO0FBQUEsTUFDTCxTQUFTO0FBQUEsSUFDWDtBQUNBLFVBQU0sVUFBVSxZQUNiLElBQUksQ0FBQyxPQUFPLE1BQU0sUUFBUSxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sRUFBRSxDQUFDLEVBQ2xELE9BQU8sQ0FBQyxNQUE0QixRQUFRLENBQUMsQ0FBQztBQUVqRCxZQUFRLEtBQUssQ0FBQyxHQUFHLE1BQU07QUFDckIsWUFBTSxLQUFLLEVBQUUsT0FBTyxVQUFVLEVBQUUsSUFBSSxJQUFJO0FBQ3hDLFlBQU0sS0FBSyxFQUFFLE9BQU8sVUFBVSxFQUFFLElBQUksSUFBSTtBQUN4QyxhQUFPLEtBQUs7QUFBQSxJQUNkLENBQUM7QUFFRCxXQUFPLFFBQVEsSUFBSSxDQUFDLE1BQU0sRUFBRSxJQUFJLEVBQUUsS0FBSyxHQUFHO0FBQUEsRUFDNUM7OztBQzdITyxNQUFNLFNBQU4sTUFBYTtBQUFBLElBQ1Y7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBLFNBQXFCO0FBQUEsSUFDckIsYUFBYTtBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsTUFBTTtBQUFBLElBQ04sc0JBQWdDLENBQUM7QUFBQSxJQUNqQyxvQkFBOEIsQ0FBQztBQUFBLElBQy9CLGlCQUFpQjtBQUFBLElBQ2pCLFVBQTBCLENBQUM7QUFBQSxJQUMzQixlQUFlO0FBQUEsSUFDZixtQkFBbUI7QUFBQSxJQUNuQixzQkFBc0I7QUFBQSxJQUN0QixpQkFBaUI7QUFBQSxJQUNqQixTQUFTO0FBQUE7QUFBQSxJQUdULG1CQUFtQjtBQUFBLElBQ25CLGtCQUFrQjtBQUFBLElBQ2xCLGlCQUFpQjtBQUFBLElBQ2pCLGdCQUFnQjtBQUFBLElBQ2hCO0FBQUE7QUFBQSxJQUdBLGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNwRCxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsU0FBUyxTQUFTLGVBQWUsU0FBUztBQUFBLElBQzFDLGNBQWMsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUVwRCxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxlQUFlLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUN2RCxhQUFhLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDbkQsU0FBUyxTQUFTLGVBQWUsU0FBUztBQUFBLElBQzFDLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFBQSxJQUM1QyxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFFNUMsb0JBQW9CLFNBQVMsZUFBZSxxQkFBcUI7QUFBQSxJQUNqRSxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDdEQsY0FBYyxTQUFTLGVBQWUsY0FBYztBQUFBLElBRXBELGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsbUJBQW1CLFNBQVMsZUFBZSxvQkFBb0I7QUFBQSxJQUMvRCxnQkFBZ0IsU0FBUyxlQUFlLGlCQUFpQjtBQUFBLElBQ3pELFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNoRCxrQkFBa0IsU0FBUyxlQUFlLGtCQUFrQjtBQUFBLElBQzVELG1CQUFtQixTQUFTLGVBQWUsbUJBQW1CO0FBQUEsSUFDOUQsaUJBQWlCLFNBQVMsZUFBZSxpQkFBaUI7QUFBQSxJQUMxRCxrQkFBa0IsU0FBUyxlQUFlLGtCQUFrQjtBQUFBLElBRTVELGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFBQSxJQUNsRCxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsY0FBYyxTQUFTLGVBQWUsY0FBYztBQUFBLElBRXBELFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNoRCxpQkFBaUIsU0FBUyxlQUFlLGtCQUFrQjtBQUFBLElBQzNELGtCQUFrQixTQUFTLGVBQWUsbUJBQW1CO0FBQUEsSUFDN0QsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBQ2hELFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNoRCxpQkFBaUIsU0FBUyxlQUFlLGtCQUFrQjtBQUFBLElBRTNELFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxrQkFBa0IsU0FBUyxlQUFlLG1CQUFtQjtBQUFBLElBRTdELFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNoRCxlQUFlLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUV2RCxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDdEQsY0FBYyxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3BELFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQUEsSUFDbEQsU0FBUyxTQUFTLGVBQWUsU0FBUztBQUFBLElBQzFDLGVBQWUsU0FBUyxlQUFlLGdCQUFnQjtBQUFBLElBRXZELHFCQUFnQyxDQUFDO0FBQUEsSUFFekMsWUFBWSxLQUFtQixPQUFtQjtBQUNoRCxXQUFLLE1BQU07QUFDWCxXQUFLLFFBQVE7QUFDYixXQUFLLFdBQVcscUJBQXFCLGVBQWUsQ0FBQyxHQUFHLENBQUMsQ0FBQztBQUMxRCxXQUFLLFdBQVc7QUFDaEIsV0FBSyxnQkFBZ0I7QUFBQSxJQUN2QjtBQUFBLElBRU8sV0FBaUI7QUFDdEIsV0FBSyxTQUFTLFdBQVc7QUFDekIsV0FBSyxTQUFTLGNBQWM7QUFBQSxJQUM5QjtBQUFBLElBRVEsYUFBbUI7QUFDekIsV0FBSyxTQUFTLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxVQUFVLENBQUM7QUFDOUQsV0FBSyxlQUFlLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxlQUFlLENBQUM7QUFDekUsV0FBSyxnQkFBZ0IsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLG9CQUFvQixDQUFDO0FBQy9FLFdBQUssYUFBYSxpQkFBaUIsU0FBUyxNQUFNLEtBQUssVUFBVSxDQUFDO0FBRWxFLFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQzNDLGFBQUssTUFBTSxRQUFRLGFBQWEsRUFBRSxRQUFRLEtBQUssQ0FBQztBQUNoRCxhQUFLLFVBQVUsVUFBVSxPQUFPLFFBQVE7QUFDeEMsYUFBSyxTQUFTO0FBQUEsTUFDaEIsQ0FBQztBQUNELFdBQUssYUFBYSxpQkFBaUIsU0FBUyxNQUFNO0FBQ2hELGFBQUssTUFBTSxRQUFRLGNBQWMsRUFBRSxRQUFRLEtBQUssQ0FBQztBQUNqRCxhQUFLLFVBQVUsVUFBVSxJQUFJLFFBQVE7QUFDckMsYUFBSyxTQUFTO0FBQUEsTUFDaEIsQ0FBQztBQUVELFdBQUssUUFBUSxpQkFBaUIsU0FBUyxNQUFNO0FBQzNDLGFBQUssTUFBTSxXQUFXO0FBQ3RCLGFBQUssZ0JBQWdCO0FBQUEsTUFDdkIsQ0FBQztBQUVELGFBQU8saUJBQWlCLFdBQVcsQ0FBQyxNQUFNO0FBQ3hDLFlBQUksRUFBRSxRQUFRLE9BQU8sRUFBRSxRQUFRLEtBQUs7QUFDbEMsZUFBSyxNQUFNLFdBQVc7QUFDdEIsZUFBSyxnQkFBZ0I7QUFDckI7QUFBQSxRQUNGO0FBQ0EsWUFBSSxFQUFFLFFBQVEsWUFBWSxDQUFDLEtBQUssVUFBVSxVQUFVLFNBQVMsUUFBUSxHQUFHO0FBQ3RFLGVBQUssVUFBVSxVQUFVLElBQUksUUFBUTtBQUNyQyxlQUFLLFNBQVM7QUFDZDtBQUFBLFFBQ0Y7QUFDQSxZQUFJLEtBQUssV0FBVyxZQUFZLEVBQUUsUUFBUSxXQUFXLEVBQUUsUUFBUSxRQUFRLENBQUMsS0FBSyxTQUFTLFVBQVU7QUFDOUYsWUFBRSxlQUFlO0FBQ2pCLGVBQUssVUFBVTtBQUNmO0FBQUEsUUFDRjtBQUNBLFlBQUksS0FBSyxXQUFXLGFBQWEsRUFBRSxRQUFRLFdBQVcsRUFBRSxRQUFRLE1BQU07QUFDcEUsWUFBRSxlQUFlO0FBQ2pCLGVBQUssZUFBZTtBQUNwQjtBQUFBLFFBQ0Y7QUFDQSxZQUFJLEtBQUssV0FBVyxpQkFBaUIsRUFBRSxRQUFRLFdBQVcsRUFBRSxRQUFRLE1BQU07QUFDeEUsWUFBRSxlQUFlO0FBQ2pCLGVBQUssb0JBQW9CO0FBQ3pCO0FBQUEsUUFDRjtBQUNBLFlBQUksS0FBSyxXQUFXLGVBQWUsRUFBRSxRQUFRLFdBQVcsRUFBRSxRQUFRLE1BQU07QUFDdEUsWUFBRSxlQUFlO0FBQ2pCLGVBQUssVUFBVTtBQUNmO0FBQUEsUUFDRjtBQUNBLFlBQUksS0FBSyxXQUFXLGFBQWEsQ0FBQyxLQUFLLFFBQVE7QUFDN0MsZ0JBQU0sTUFBTSxTQUFTLEVBQUUsS0FBSyxFQUFFO0FBQzlCLGNBQUksT0FBTyxLQUFLLE9BQU8sR0FBRztBQUN4QixrQkFBTSxRQUFRLEtBQUssYUFBYTtBQUNoQyxrQkFBTSxTQUFTLE1BQU0sUUFBUSxNQUFNLENBQUM7QUFDcEMsZ0JBQUksT0FBUSxNQUFLLGFBQWEsT0FBTyxFQUFFO0FBQUEsVUFDekM7QUFBQSxRQUNGO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsa0JBQXdCO0FBQzlCLFdBQUssUUFBUSxjQUFjLEtBQUssTUFBTSxRQUFRLElBQUksWUFBWTtBQUFBLElBQ2hFO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixXQUFLLE1BQU0sa0JBQWtCO0FBQzdCLFdBQUssTUFBTSxRQUFRLGFBQWEsRUFBRSxRQUFRLEtBQUssQ0FBQztBQUVoRCxXQUFLLFNBQVM7QUFDZCxXQUFLLGFBQWE7QUFDbEIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxNQUFNO0FBQ1gsV0FBSyxzQkFBc0IsQ0FBQztBQUM1QixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLFNBQVM7QUFFZCxXQUFLLFlBQVksVUFBVSxJQUFJLFFBQVE7QUFDdkMsV0FBSyxhQUFhLFVBQVUsSUFBSSxRQUFRO0FBQ3hDLFdBQUssVUFBVSxVQUFVLElBQUksUUFBUTtBQUNyQyxXQUFLLFNBQVMsVUFBVSxJQUFJLFFBQVE7QUFDcEMsV0FBSyxVQUFVLFVBQVUsSUFBSSxRQUFRO0FBQ3JDLFdBQUssT0FBTyxVQUFVLE9BQU8sUUFBUTtBQUVyQyxXQUFLLFlBQVksQ0FBQztBQUFBLElBQ3BCO0FBQUEsSUFFUSxlQUE2QjtBQUNuQyxhQUFPLGVBQWUsS0FBSyxVQUFVLEtBQUssZUFBZSxDQUFDO0FBQUEsSUFDNUQ7QUFBQSxJQUVRLFlBQVksT0FBcUI7QUFDdkMsV0FBSyxhQUFhO0FBQ2xCLFdBQUssb0JBQW9CLENBQUM7QUFDMUIsV0FBSyxNQUFNLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSSxJQUFJLEtBQUssTUFBTSxFQUFFLENBQUM7QUFDcEQsVUFBSSxVQUFVLEVBQUcsTUFBSyxNQUFNO0FBQzVCLFdBQUssU0FBUztBQUNkLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssc0JBQXNCO0FBRTNCLFlBQU0sUUFBUSxLQUFLLGFBQWE7QUFDaEMsV0FBSyxrQkFBa0IsY0FBYyxlQUFlLE1BQU0sYUFBYTtBQUN2RSxXQUFLLGFBQWEsY0FBYyxNQUFNO0FBQ3RDLFdBQUssWUFBWSxjQUFjLE1BQU07QUFFckMsV0FBSyxjQUFjO0FBQ25CLFdBQUssZUFBZSxLQUFLO0FBQ3pCLFdBQUssVUFBVTtBQUNmLFdBQUssSUFBSSxLQUFLLGNBQWMsU0FBUztBQUFBLElBQ3ZDO0FBQUEsSUFFTyxhQUFhLFVBQXdCO0FBQzFDLFVBQUksS0FBSyxXQUFXLGFBQWEsS0FBSyxPQUFRO0FBQzlDLFdBQUssTUFBTSxrQkFBa0I7QUFFN0IsWUFBTSxNQUFNLEtBQUssa0JBQWtCLFFBQVEsUUFBUTtBQUNuRCxVQUFJLE9BQU8sR0FBRztBQUNaLGFBQUssa0JBQWtCLE9BQU8sS0FBSyxDQUFDO0FBQ3BDLGFBQUssTUFBTSxRQUFRLGNBQWMsRUFBRSxRQUFRLE1BQU0sUUFBUSxLQUFLLENBQUM7QUFBQSxNQUNqRSxPQUFPO0FBQ0wsWUFBSSxLQUFLLGtCQUFrQixVQUFVLEdBQUc7QUFFdEMsZ0JBQU0sUUFBUSxLQUFLLGFBQWE7QUFDaEMsZ0JBQU0sYUFBYSxLQUFLLGtCQUFrQixVQUFVLENBQUMsT0FBTztBQUMxRCxrQkFBTSxJQUFJLE1BQU0sUUFBUSxLQUFLLENBQUMsU0FBUyxLQUFLLE9BQU8sRUFBRTtBQUNyRCxtQkFBTyxLQUFLLEVBQUUsYUFBYTtBQUFBLFVBQzdCLENBQUM7QUFDRCxjQUFJLGNBQWMsR0FBRztBQUNuQixpQkFBSyxrQkFBa0IsT0FBTyxZQUFZLENBQUM7QUFBQSxVQUM3QyxPQUFPO0FBQ0wsaUJBQUssa0JBQWtCLElBQUk7QUFBQSxVQUM3QjtBQUFBLFFBQ0Y7QUFDQSxhQUFLLGtCQUFrQixLQUFLLFFBQVE7QUFFcEMsY0FBTSxTQUFTLEtBQUssYUFBYSxFQUFFLFFBQVEsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLFFBQVE7QUFDeEUsWUFBSSxRQUFRLGFBQWEsV0FBVztBQUNsQyxlQUFLLE1BQU0sUUFBUSxlQUFlLEVBQUUsUUFBUSxJQUFJLENBQUM7QUFBQSxRQUNuRCxPQUFPO0FBQ0wsZUFBSyxNQUFNLFFBQVEsYUFBYSxFQUFFLFFBQVEsS0FBSyxRQUFRLEtBQUssQ0FBQztBQUFBLFFBQy9EO0FBQUEsTUFDRjtBQUVBLFdBQUssY0FBYztBQUNuQixXQUFLLGVBQWUsSUFBSTtBQUFBLElBQzFCO0FBQUEsSUFFUSxlQUFlLGFBQTRCO0FBQ2pELFlBQU0sUUFBUSxLQUFLLGFBQWE7QUFDaEMsWUFBTSxLQUFLLHFCQUFxQixPQUFPLEtBQUssaUJBQWlCO0FBQzdELFdBQUssV0FBVztBQUVoQixXQUFLLGtCQUFrQixHQUFHO0FBQzFCLFdBQUssZ0JBQWdCLEdBQUc7QUFFeEIsV0FBSyxpQkFBaUIsY0FBYyxHQUFHO0FBQ3ZDLFdBQUssaUJBQWlCLFlBQVk7QUFDbEMsVUFBSSxHQUFHLGVBQWUsUUFBUyxNQUFLLGlCQUFpQixVQUFVLElBQUksT0FBTztBQUFBLGVBQ2pFLEdBQUcsZUFBZSxRQUFTLE1BQUssaUJBQWlCLFVBQVUsSUFBSSxPQUFPO0FBQUEsZUFDdEUsR0FBRyxlQUFlLE9BQVEsTUFBSyxpQkFBaUIsVUFBVSxJQUFJLE1BQU07QUFFN0UsV0FBSyxjQUFjLGNBQWMsR0FBRyxHQUFHLFNBQVMsTUFBTSxHQUFHLGNBQWM7QUFDdkUsV0FBSyxVQUFVLGNBQWMsR0FBRztBQUVoQyxXQUFLLGdCQUFnQixjQUFjLEdBQUcsR0FBRyxZQUFZO0FBQ3JELFdBQUssaUJBQWlCLE1BQU0sUUFBUSxHQUFHLEdBQUcsWUFBWTtBQUN0RCxXQUFLLGlCQUFpQixNQUFNLGFBQWEsR0FBRyxpQkFBaUIsTUFBTSxZQUFZO0FBRS9FLFdBQUssZUFBZSxjQUFjLEdBQUcsR0FBRyxXQUFXO0FBQ25ELFdBQUssZ0JBQWdCLE1BQU0sUUFBUSxHQUFHLEdBQUcsV0FBVztBQUNwRCxXQUFLLGdCQUFnQixNQUFNLGFBQ3pCLEdBQUcsZUFBZSxJQUFJLFlBQVksR0FBRyxlQUFlLEtBQUssWUFBWTtBQUV2RSxXQUFLLFlBQVk7QUFFakIsVUFBSSxHQUFHLGVBQWUsR0FBRztBQUN2QixhQUFLLElBQUksS0FBSyxjQUFjLE1BQU07QUFDbEMsYUFBSyxhQUFhLFVBQVUsSUFBSSxVQUFVO0FBQUEsTUFDNUMsV0FBVyxHQUFHLGFBQWE7QUFDekIsYUFBSyxJQUFJLEtBQUssY0FBYyxRQUFRO0FBQ3BDLGFBQUssYUFBYSxVQUFVLE9BQU8sVUFBVTtBQUFBLE1BQy9DLE9BQU87QUFDTCxhQUFLLElBQUksS0FBSyxjQUFjLFNBQVM7QUFDckMsYUFBSyxhQUFhLFVBQVUsT0FBTyxVQUFVO0FBQUEsTUFDL0M7QUFFQSxVQUFJLGVBQWUsR0FBRyxhQUFhO0FBQ2pDLGFBQUsscUJBQXFCLEVBQUU7QUFBQSxNQUM5QjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFlBQU0sUUFBUSxLQUFLLGFBQWE7QUFDaEMsV0FBSyxXQUFXLGNBQWMsR0FBRyxLQUFLLGtCQUFrQixNQUFNO0FBQzlELFdBQUssU0FBUyxZQUFZO0FBRTFCLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sS0FBSyxLQUFLLGtCQUFrQixDQUFDO0FBQ25DLGNBQU0sU0FBUyxLQUFLLE1BQU0sUUFBUSxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sRUFBRSxJQUFJO0FBRTdELGNBQU0sTUFBTSxTQUFTLGNBQWMsUUFBUTtBQUMzQyxZQUFJLE9BQU87QUFDWCxZQUFJLFlBQVk7QUFFaEIsWUFBSSxRQUFRO0FBQ1YsY0FBSSxVQUFVLElBQUksVUFBVSxPQUFPLFFBQVE7QUFDM0MsZ0JBQU0sWUFDSixPQUFPLGFBQWEsU0FDaEIsY0FDQSxPQUFPLGFBQWEsWUFDcEIsaUJBQ0E7QUFFTixjQUFJLFlBQVk7QUFBQTtBQUFBLHlCQUVDLElBQUksQ0FBQztBQUFBLHNDQUNRLE9BQU8sUUFBUSxLQUFLLFNBQVM7QUFBQTtBQUFBLG1DQUVoQyxPQUFPLElBQUk7QUFBQTtBQUV0QyxjQUFJLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxhQUFhLE9BQU8sRUFBRSxDQUFDO0FBQUEsUUFDbEUsT0FBTztBQUNMLGNBQUksWUFBWTtBQUFBLDZDQUNxQixJQUFJLENBQUM7QUFBQTtBQUFBO0FBQUEsUUFHNUM7QUFFQSxhQUFLLFNBQVMsWUFBWSxHQUFHO0FBQUEsTUFDL0I7QUFBQSxJQUNGO0FBQUEsSUFFUSxnQkFBc0I7QUFDNUIsWUFBTSxRQUFRLEtBQUssYUFBYTtBQUNoQyxXQUFLLFlBQVksWUFBWTtBQUU3QixZQUFNLFFBQVEsUUFBUSxDQUFDLFFBQVEsUUFBUTtBQUNyQyxjQUFNLGFBQWEsS0FBSyxrQkFBa0IsU0FBUyxPQUFPLEVBQUU7QUFDNUQsY0FBTSxNQUFNLFNBQVMsY0FBYyxRQUFRO0FBQzNDLFlBQUksT0FBTztBQUNYLFlBQUksWUFBWTtBQUNoQixZQUFJLFFBQVEsV0FBVyxPQUFPO0FBQzlCLFlBQUksWUFBWTtBQUNkLGNBQUksVUFBVSxJQUFJLFlBQVksT0FBTyxRQUFRO0FBQUEsUUFDL0M7QUFFQSxZQUFJLFlBQVk7QUFBQSxtQ0FDYSxNQUFNLENBQUM7QUFBQSxvQ0FDTixPQUFPLElBQUk7QUFBQTtBQUV6QyxZQUFJLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxhQUFhLE9BQU8sRUFBRSxDQUFDO0FBQ2hFLGFBQUssWUFBWSxZQUFZLEdBQUc7QUFBQSxNQUNsQyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEscUJBQXFCLElBQTJCO0FBQ3RELFdBQUssU0FBUztBQUNkLFdBQUssZ0JBQWdCO0FBR3JCLFdBQUssSUFBSSxLQUFLLGlCQUFpQjtBQUMvQixXQUFLLE1BQU0sUUFBUSxhQUFhLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFDaEQsaUJBQVcsTUFBTSxLQUFLLE1BQU0sUUFBUSxtQkFBbUIsRUFBRSxRQUFRLEtBQUssQ0FBQyxHQUFHLEdBQUc7QUFDN0UsaUJBQVcsTUFBTSxLQUFLLE1BQU0sUUFBUSxpQkFBaUIsRUFBRSxRQUFRLElBQUksQ0FBQyxHQUFHLEdBQUc7QUFFMUUsWUFBTSxXQUFXLEtBQUssTUFBTSxLQUFLLEdBQUc7QUFDcEMsWUFBTSxlQUFlLE1BQU07QUFDM0IsV0FBSyxTQUFTO0FBQ2QsV0FBSyxvQkFBb0IsS0FBSyxLQUFLLE1BQU0sS0FBSyxHQUFHLENBQUM7QUFDbEQsV0FBSyxVQUFVO0FBRWYsWUFBTSxRQUFRLEtBQUssYUFBYTtBQUNoQyxXQUFLLGVBQWUsY0FBYyxHQUFHLE1BQU0sS0FBSztBQUNoRCxXQUFLLGdCQUFnQixjQUFjLHFCQUFxQixPQUFPLEtBQUssaUJBQWlCO0FBQ3JGLFdBQUssVUFBVSxjQUFjLElBQUksWUFBWTtBQUM3QyxXQUFLLFVBQVUsY0FBYyxHQUFHLEdBQUcsU0FBUztBQUU1QyxZQUFNLFNBQVMsS0FBSyxjQUFjLGVBQWUsU0FBUztBQUMxRCxXQUFLLGVBQWUsY0FBYyxTQUFTLGlCQUFpQjtBQUU1RCxpQkFBVyxNQUFNO0FBQ2YsWUFBSSxLQUFLLFdBQVcsVUFBVTtBQUM1QixlQUFLLFVBQVUsVUFBVSxPQUFPLFFBQVE7QUFBQSxRQUMxQztBQUFBLE1BQ0YsR0FBRyxHQUFHO0FBQUEsSUFDUjtBQUFBLElBRVEsaUJBQXVCO0FBQzdCLFdBQUssTUFBTSxRQUFRLGFBQWEsRUFBRSxRQUFRLEtBQUssQ0FBQztBQUNoRCxXQUFLLFVBQVUsVUFBVSxJQUFJLFFBQVE7QUFFckMsVUFBSSxLQUFLLGFBQWEsSUFBSSxlQUFlLFFBQVE7QUFDL0MsYUFBSyxZQUFZLEtBQUssYUFBYSxDQUFDO0FBQUEsTUFDdEMsT0FBTztBQUNMLGFBQUssWUFBWTtBQUFBLE1BQ25CO0FBQUEsSUFDRjtBQUFBLElBRVEsc0JBQTRCO0FBQ2xDLFdBQUssTUFBTSxRQUFRLGFBQWEsRUFBRSxRQUFRLElBQUksQ0FBQztBQUMvQyxXQUFLLFNBQVMsVUFBVSxJQUFJLFFBQVE7QUFDcEMsV0FBSyxNQUFNO0FBQ1gsV0FBSyxZQUFZLEtBQUssVUFBVTtBQUFBLElBQ2xDO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixXQUFLLFNBQVM7QUFDZCxXQUFLLGdCQUFnQjtBQUNyQixXQUFLLE1BQU0sUUFBUSxpQkFBaUIsRUFBRSxRQUFRLElBQUksQ0FBQztBQUVuRCxZQUFNLFNBQ0osS0FBSyxvQkFBb0IsU0FBUyxJQUM5QixLQUFLO0FBQUEsUUFDSCxLQUFLLG9CQUFvQixPQUFPLENBQUMsR0FBRyxNQUFNLElBQUksR0FBRyxDQUFDLElBQ2hELEtBQUssb0JBQW9CO0FBQUEsTUFDN0IsSUFDQSxLQUFLLE1BQU0sS0FBSyxHQUFHO0FBRXpCLFVBQUksT0FBTztBQUNYLFVBQUksS0FBSyxTQUFTLFFBQVEsVUFBVSxHQUFJLFFBQU87QUFBQSxlQUN0QyxLQUFLLFNBQVMsSUFBSyxRQUFPO0FBRW5DLFdBQUssWUFBWSxjQUFjO0FBQy9CLFdBQUssU0FBUyxjQUFjLEdBQUcsS0FBSyxLQUFLO0FBQ3pDLFdBQUssV0FBVyxjQUFjLEdBQUcsS0FBSyxjQUFjO0FBQ3BELFdBQUssT0FBTyxjQUFjLEdBQUcsTUFBTTtBQUNuQyxXQUFLLGFBQWEsVUFBVSxPQUFPLFFBQVE7QUFBQSxJQUM3QztBQUFBLElBRVEsWUFBa0I7QUFDeEIsV0FBSyxXQUFXLGNBQWMsR0FBRyxLQUFLLGFBQWEsQ0FBQyxNQUFNLGVBQWUsTUFBTTtBQUMvRSxXQUFLLFNBQVMsY0FBYyxHQUFHLEtBQUssS0FBSztBQUN6QyxXQUFLLFdBQVcsY0FBYyxHQUFHLEtBQUssY0FBYztBQUVwRCxZQUFNLGFBQWEsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFNLEtBQUssR0FBRyxDQUFDLENBQUM7QUFDbEUsV0FBSyxXQUFXLE1BQU0sUUFBUSxHQUFHLFVBQVU7QUFDM0MsV0FBSyxPQUFPLGNBQWMsR0FBRyxVQUFVO0FBQ3ZDLFVBQUksY0FBYyxHQUFJLE1BQUssV0FBVyxVQUFVLElBQUksS0FBSztBQUFBLFVBQ3BELE1BQUssV0FBVyxVQUFVLE9BQU8sS0FBSztBQUFBLElBQzdDO0FBQUE7QUFBQSxJQUdRLGNBQW9CO0FBQzFCLFVBQUksS0FBSyxRQUFRLFVBQVUsRUFBRztBQUM5QixZQUFNLFdBQVcsS0FBSyxPQUFPLElBQUk7QUFDakMsWUFBTSxJQUFJLFdBQVcsS0FBSztBQUMxQixZQUFNLElBQUksS0FBSyxLQUFLLE9BQU8sSUFBSTtBQUMvQixZQUFNLE1BQU0sV0FBVyxJQUFJLE9BQU8sTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUN4RCxZQUFNLE1BQU0sS0FBSyxPQUFPLElBQUksT0FBTztBQUVuQyxZQUFNLEtBQUssU0FBUyxjQUFjLEtBQUs7QUFDdkMsU0FBRyxZQUFZO0FBQ2YsU0FBRyxRQUFRO0FBQ1gsU0FBRyxZQUFZO0FBQUE7QUFBQTtBQUFBO0FBS2YsWUFBTSxTQUF1QjtBQUFBLFFBQzNCLElBQUksS0FBSztBQUFBLFFBQ1Q7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBLEtBQUssS0FBSyxPQUFPLElBQUk7QUFBQSxRQUNyQixPQUFPLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxRQUM5QjtBQUFBLE1BQ0Y7QUFFQSxZQUFNLGVBQWUsQ0FBQyxPQUFxQjtBQUN6QyxXQUFHLGdCQUFnQjtBQUNuQixXQUFHLGVBQWU7QUFDbEIsYUFBSyxZQUFZLE9BQU8sRUFBRTtBQUFBLE1BQzVCO0FBRUEsU0FBRyxpQkFBaUIsZUFBZSxZQUFZO0FBQy9DLFdBQUssWUFBWSxZQUFZLEVBQUU7QUFDL0IsV0FBSyxRQUFRLEtBQUssTUFBTTtBQUN4QixXQUFLLGtCQUFrQixNQUFNO0FBQUEsSUFDL0I7QUFBQSxJQUVRLFlBQVksSUFBa0I7QUFDcEMsWUFBTSxNQUFNLEtBQUssUUFBUSxVQUFVLENBQUNDLE9BQU1BLEdBQUUsT0FBTyxFQUFFO0FBQ3JELFVBQUksTUFBTSxFQUFHO0FBQ2IsWUFBTSxJQUFJLEtBQUssUUFBUSxHQUFHO0FBQzFCLFdBQUssUUFBUSxPQUFPLEtBQUssQ0FBQztBQUUxQixXQUFLLE1BQU0sUUFBUSxnQkFBZ0IsRUFBRSxRQUFRLE1BQU0sUUFBUSxLQUFLLENBQUM7QUFDakUsV0FBSyxJQUFJLEtBQUssZ0JBQWdCLEVBQUUsSUFBSSxLQUFLLEVBQUUsSUFBSSxHQUFHO0FBR2xELFFBQUUsR0FBRyxNQUFNLGdCQUFnQjtBQUMzQixRQUFFLEdBQUcsTUFBTSxZQUFZLG1DQUFtQyxFQUFFLE1BQU0sSUFBSSxNQUFNLElBQUkscUJBQXFCLEVBQUUsTUFBTSxHQUFHO0FBQ2hILFFBQUUsR0FBRyxNQUFNLFVBQVU7QUFDckIsaUJBQVcsTUFBTSxFQUFFLEdBQUcsT0FBTyxHQUFHLEdBQUc7QUFFbkMsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxNQUFNLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxDQUFDO0FBQ3JDLFdBQUssVUFBVTtBQUFBLElBQ2pCO0FBQUEsSUFFTyxrQkFBMEI7QUFDL0IsWUFBTSxNQUFNLEtBQUssUUFBUSxJQUFJLENBQUMsTUFBTSxFQUFFLEVBQUU7QUFDeEMsVUFBSSxRQUFRLENBQUMsT0FBTyxLQUFLLFlBQVksRUFBRSxDQUFDO0FBQ3hDLGFBQU8sSUFBSTtBQUFBLElBQ2I7QUFBQSxJQUVRLGtCQUF3QjtBQUM5QixpQkFBVyxLQUFLLEtBQUssU0FBUztBQUM1QixVQUFFLEdBQUcsT0FBTztBQUFBLE1BQ2Q7QUFDQSxXQUFLLFVBQVUsQ0FBQztBQUFBLElBQ2xCO0FBQUEsSUFFUSxrQkFBa0IsR0FBdUI7QUFDL0MsUUFBRSxHQUFHLE1BQU0sT0FBTyxHQUFHLEVBQUUsQ0FBQztBQUN4QixRQUFFLEdBQUcsTUFBTSxNQUFNLEdBQUcsRUFBRSxDQUFDO0FBQ3ZCLFFBQUUsR0FBRyxNQUFNLFlBQVksZ0NBQWdDLEVBQUUsSUFBSSxRQUFRLENBQUMsQ0FBQztBQUFBLElBQ3pFO0FBQUEsSUFFTyxLQUFLLElBQWtCO0FBRTVCLFlBQU0sT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLEVBQUU7QUFDaEMsV0FBSyxxQkFBcUIsS0FBSyxrQkFBa0IsS0FBSyxvQkFBb0I7QUFDMUUsV0FBSyxtQkFBbUIsS0FBSyxnQkFBZ0IsS0FBSyxrQkFBa0I7QUFFcEUsV0FBSyxXQUFXLGFBQWEsYUFBYSxVQUFVLEtBQUssaUJBQWlCLFFBQVEsQ0FBQyxDQUFDLFVBQVU7QUFDOUYsV0FBSyxZQUFZLGFBQWEsYUFBYSxVQUFVLEtBQUssZUFBZSxRQUFRLENBQUMsQ0FBQyxVQUFVO0FBRTdGLFdBQUssWUFBWTtBQUVqQixVQUFJLEtBQUssV0FBVyxZQUFZLEtBQUssa0JBQWtCLEdBQUc7QUFDeEQsYUFBSyxrQkFBa0I7QUFDdkIsWUFBSSxLQUFLLGtCQUFrQixHQUFHO0FBQzVCLGVBQUssaUJBQWlCO0FBQ3RCLGVBQUssVUFBVSxVQUFVLE9BQU8sUUFBUTtBQUFBLFFBQzFDO0FBQ0E7QUFBQSxNQUNGO0FBRUEsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLE9BQVE7QUFHOUMsVUFBSSxLQUFLLFNBQVMsZUFBZSxHQUFHO0FBQ2xDLGNBQU0sWUFBWSxNQUFNLEtBQUssU0FBUztBQUN0QyxhQUFLLE1BQU0sS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFlBQVksRUFBRTtBQUNoRCxhQUFLLHVCQUF1QjtBQUM1QixZQUFJLEtBQUssdUJBQXVCLEdBQUc7QUFDakMsZUFBSyxzQkFBc0I7QUFDM0IsZUFBSyxNQUFNLFFBQVEsZUFBZSxFQUFFLFFBQVEsS0FBSyxDQUFDO0FBQUEsUUFDcEQ7QUFDQSxhQUFLLFVBQVU7QUFFZixZQUFJLEtBQUssT0FBTyxHQUFHO0FBQ2pCLGVBQUssU0FBUztBQUNkLGVBQUssZ0JBQWdCO0FBQ3JCLGVBQUssTUFBTSxRQUFRLGNBQWMsRUFBRSxRQUFRLEtBQUssQ0FBQztBQUNqRCxlQUFLLGFBQWEsVUFBVSxPQUFPLFVBQVU7QUFDN0MsZUFBSyxTQUFTLFVBQVUsT0FBTyxRQUFRO0FBQ3ZDO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFHQSxXQUFLLG9CQUFvQjtBQUN6QixVQUFJLEtBQUssb0JBQW9CLEdBQUc7QUFDOUIsYUFBSyxZQUFZO0FBQ2pCLGFBQUssbUJBQW1CLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxNQUNoRDtBQUVBLGVBQVMsSUFBSSxLQUFLLFFBQVEsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ2pELGNBQU0sSUFBSSxLQUFLLFFBQVEsQ0FBQztBQUN4QixVQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2QsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFVBQUUsT0FBTyxFQUFFLE9BQU87QUFFbEIsWUFBSSxFQUFFLElBQUksTUFBTSxFQUFFLElBQUksR0FBSSxHQUFFLE1BQU07QUFDbEMsWUFBSSxFQUFFLElBQUksTUFBTSxFQUFFLElBQUksS0FBSztBQUN6QixZQUFFLEdBQUcsT0FBTztBQUNaLGVBQUssUUFBUSxPQUFPLEdBQUcsQ0FBQztBQUFBLFFBQzFCLE9BQU87QUFDTCxlQUFLLGtCQUFrQixDQUFDO0FBQUEsUUFDMUI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsY0FBb0I7QUFDMUIsWUFBTSxPQUFPLFVBQVUsY0FBYztBQUNyQyxVQUFJLENBQUMsS0FBTTtBQUNYLFlBQU0sTUFBTSxLQUFLLENBQUM7QUFDbEIsVUFBSSxDQUFDLElBQUs7QUFFVixZQUFNLFVBQVUsQ0FBQyxRQUFnQixRQUFRLElBQUksUUFBUSxHQUFHLEdBQUcsT0FBTztBQUNsRSxZQUFNLGNBQWMsQ0FBQyxRQUFnQixRQUFRLEdBQUcsS0FBSyxDQUFDLEtBQUssbUJBQW1CLEdBQUc7QUFFakYsVUFBSSxZQUFZLENBQUMsS0FBSyxZQUFZLENBQUMsR0FBRztBQUNwQyxZQUFJLEtBQUssV0FBVyxXQUFXLENBQUMsS0FBSyxTQUFTLFNBQVUsTUFBSyxVQUFVO0FBQUEsaUJBQzlELEtBQUssV0FBVyxTQUFVLE1BQUssZUFBZTtBQUFBLGlCQUM5QyxLQUFLLFdBQVcsYUFBYyxNQUFLLG9CQUFvQjtBQUFBLGlCQUN2RCxLQUFLLFdBQVcsV0FBWSxNQUFLLFVBQVU7QUFBQSxNQUN0RDtBQUNBLFVBQUksS0FBSyxXQUFXLGFBQWEsWUFBWSxDQUFDLEdBQUc7QUFFL0MsYUFBSyxnQkFBZ0I7QUFBQSxNQUN2QjtBQUVBLFdBQUsscUJBQXFCLElBQUksUUFBUSxJQUFJLENBQUMsTUFBTSxRQUFRLEdBQUcsT0FBTyxDQUFDO0FBQUEsSUFDdEU7QUFBQSxJQUVPLFVBQVUsR0FBa0I7QUFDakMsV0FBSyxTQUFTO0FBQUEsSUFDaEI7QUFBQSxJQUVPLGNBQWlDO0FBQ3RDLGFBQU87QUFBQSxRQUNMLFFBQVEsS0FBSztBQUFBLFFBQ2IsT0FBTyxLQUFLO0FBQUEsUUFDWixPQUFPLEtBQUssTUFBTSxJQUFJLElBQUk7QUFBQSxRQUMxQixLQUFLLEtBQUssTUFBTSxLQUFLLEdBQUc7QUFBQSxRQUN4QixZQUFZLEtBQUs7QUFBQSxRQUNqQixhQUFhLGVBQWU7QUFBQSxRQUM1QixtQkFBbUIsQ0FBQyxHQUFHLEtBQUssaUJBQWlCO0FBQUEsUUFDN0MsZ0JBQWdCLEtBQUs7QUFBQSxRQUNyQixlQUFlLEtBQUssUUFBUTtBQUFBLFFBQzVCLGFBQWEsS0FBSyxTQUFTO0FBQUEsUUFDM0IsUUFBUSxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUN2QjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QVJubkJBLGlCQUFlLFlBQTJCO0FBQ3hDLFFBQUksU0FBUyxTQUFTLFNBQVMsTUFBTSxPQUFPO0FBQzFDLFVBQUk7QUFDRixjQUFNLFNBQVMsTUFBTTtBQUFBLE1BQ3ZCLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLFVBQU0sTUFBTSxJQUFJLHNCQUFhO0FBQzdCLFVBQU0sUUFBUSxJQUFJLFdBQVc7QUFDN0IsU0FBSyxNQUFNLFFBQVE7QUFFbkIsVUFBTSxTQUFTLElBQUksT0FBTyxLQUFLLEtBQUs7QUFDcEMsVUFBTSxnQkFBZ0IsSUFBSSxtQkFBbUIsR0FBRztBQUVoRCxRQUFJLEtBQUssZUFBZSxNQUFNO0FBQzVCLGFBQU8sU0FBUztBQUFBLElBQ2xCLENBQUM7QUFFRCxVQUFNLE9BQU8sSUFBSSxlQUFBQyxRQUFPLEtBQUs7QUFBQSxNQUMzQixNQUFNLGVBQUFBLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLE9BQU8sT0FBTztBQUFBLE1BQ2QsUUFBUSxPQUFPO0FBQUEsTUFDZixpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLGNBQWM7QUFBQSxRQUNkLFdBQVc7QUFBQSxNQUNiO0FBQUEsTUFDQSxPQUFPLENBQUMsYUFBYTtBQUFBLElBQ3ZCLENBQUM7QUFHRCxTQUFLLFFBQVEsaUJBQWlCLG9CQUFvQixDQUFDLE9BQU87QUFDeEQsU0FBRyxlQUFlO0FBQUEsSUFDcEIsQ0FBQztBQUdELFFBQUksU0FBUyxZQUFZLElBQUk7QUFDN0IsVUFBTSxPQUFPLENBQUMsT0FBZTtBQUMzQixZQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sS0FBSyxJQUFJLElBQUksS0FBSyxVQUFVLEdBQUksQ0FBQztBQUMzRCxlQUFTO0FBQ1QsYUFBTyxLQUFLLEVBQUU7QUFDZCw0QkFBc0IsSUFBSTtBQUFBLElBQzVCO0FBQ0EsMEJBQXNCLElBQUk7QUFHMUIsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLE9BQU8sWUFBWTtBQUFBLE1BQzVCO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssVUFBVSxFQUFFLENBQUM7QUFDakQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGlCQUFPLEtBQUssRUFBRTtBQUFBLFFBQ2hCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGVBQU8sVUFBVSxJQUFJO0FBQ3JCLGFBQUssTUFBTSxNQUFNLG9CQUFvQjtBQUFBLE1BQ3ZDO0FBQUEsTUFDQSxTQUFTO0FBQ1AsZUFBTyxVQUFVLEtBQUs7QUFDdEIsYUFBSyxNQUFNLE9BQU8sb0JBQW9CO0FBQUEsTUFDeEM7QUFBQSxNQUNBLFlBQVk7QUFDVixlQUFPLFVBQVU7QUFBQSxNQUNuQjtBQUFBLE1BQ0EsYUFBYSxVQUFrQjtBQUM3QixlQUFPLGFBQWEsUUFBUTtBQUFBLE1BQzlCO0FBQUEsTUFDQSxrQkFBa0I7QUFDaEIsZUFBTyxPQUFPLGdCQUFnQjtBQUFBLE1BQ2hDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAicyIsICJQaGFzZXIiXQp9Cg==
