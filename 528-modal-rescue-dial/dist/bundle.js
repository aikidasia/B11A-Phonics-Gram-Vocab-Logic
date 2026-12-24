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

  // ../tmp/pf-build-phaser-shim-twWIhi/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-twWIhi/phaser-global-shim.cjs"(exports, module) {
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
  var DispatchAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.65,
        muteStorageKey: "modal_rescue_dial_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async initAndUnlock() {
      this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load({
          bgm: "assets/audio/bgm_command.mp3",
          tick: "assets/audio/sfx_tick.wav",
          transmit: "assets/audio/sfx_transmit.wav",
          success: "assets/audio/sfx_success.wav",
          panic: "assets/audio/sfx_panic.wav",
          hazard: "assets/audio/sfx_hazard.wav",
          fanfare: "assets/audio/sfx_fanfare.wav"
        });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 400 });
      }
    }
    playTick(stepIndex) {
      const rate = 0.84 + stepIndex * 0.055;
      this.mgr.playSfx("tick", { volume: 0.45, rate, minGapMs: 28 });
    }
    playTransmit() {
      this.mgr.playSfx("transmit", { volume: 0.65, minGapMs: 60 });
    }
    playSuccess() {
      this.mgr.playSfx("success", { volume: 0.72, minGapMs: 80 });
    }
    playPanic() {
      this.mgr.playSfx("panic", { volume: 0.72, minGapMs: 120 });
    }
    playHazard() {
      this.mgr.playSfx("hazard", { volume: 0.75, minGapMs: 120 });
    }
    playFanfare() {
      this.mgr.playSfx("fanfare", { volume: 0.75, minGapMs: 200 });
    }
    toggleMute() {
      const next = !this.mgr.isMuted();
      this.mgr.setMuted(next);
      return next;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/data/modals.ts
  var MODALS = [
    {
      id: "might",
      index: 0,
      label: "MIGHT",
      shortTag: "Slight Chance",
      meaning: "MIGHT \u2014 Low possibility or uncertain chance (15\u201330%)",
      color: "#64b5f6",
      hex: 6600182
    },
    {
      id: "may",
      index: 1,
      label: "MAY",
      shortTag: "Permission",
      meaning: "MAY \u2014 Polite permission or official allowance",
      color: "#26c6da",
      hex: 2541274
    },
    {
      id: "could",
      index: 2,
      label: "COULD",
      shortTag: "Suggestion",
      meaning: "COULD \u2014 Helpful option or polite suggestion",
      color: "#00e5ff",
      hex: 58879
    },
    {
      id: "can",
      index: 3,
      label: "CAN",
      shortTag: "Ability",
      meaning: "CAN \u2014 Clear ability or open route right now",
      color: "#26e89b",
      hex: 2549915
    },
    {
      id: "should",
      index: 4,
      label: "SHOULD",
      shortTag: "Advice",
      meaning: "SHOULD \u2014 Strong safety advice or recommendation",
      color: "#d4e157",
      hex: 13951319
    },
    {
      id: "would",
      index: 5,
      label: "WOULD",
      shortTag: "Conditional",
      meaning: 'WOULD \u2014 Expected result in an "if" situation',
      color: "#ffca28",
      hex: 16763432
    },
    {
      id: "will",
      index: 6,
      label: "WILL",
      shortTag: "Certain Future",
      meaning: "WILL \u2014 Definite future event with high certainty",
      color: "#ff8a3d",
      hex: 16747069
    },
    {
      id: "must",
      index: 7,
      label: "MUST",
      shortTag: "Mandatory",
      meaning: "MUST \u2014 Absolute necessity or urgent safety command",
      color: "#ff3d57",
      hex: 16727383
    }
  ];
  var MODAL_BY_ID = Object.fromEntries(
    MODALS.map((m) => [m.id, m])
  );
  var DISTRICTS = {
    oak_bridge: { id: "oak_bridge", name: "OAK BRIDGE", nx: 0.375, ny: 0.495 },
    pine_park: { id: "pine_park", name: "PINE PARK", nx: 0.21, ny: 0.22 },
    harbor_pier: { id: "harbor_pier", name: "HARBOR PIER", nx: 0.2, ny: 0.8 },
    civic_shelter: { id: "civic_shelter", name: "CIVIC SHELTER", nx: 0.81, ny: 0.21 },
    market_square: { id: "market_square", name: "MARKET SQUARE", nx: 0.83, ny: 0.74 }
  };
  var SCENARIO_POOL = [
    // MIGHT (index 0) - slight chance / low possibility
    {
      id: "might_drizzle",
      district: "pine_park",
      category: "WEATHER",
      clueTag: "20% CHANCE",
      briefing: "Radar shows thin clouds west of Pine Park with only a 20% chance of light drizzle.",
      templateBefore: "Light showers ",
      templateAfter: " pass over Pine Park this afternoon.",
      targetModal: "might",
      hazardVisual: "rain",
      explanation: 'Use "might" for a small, uncertain chance like a 20% drizzle.'
    },
    {
      id: "might_fog",
      district: "harbor_pier",
      category: "WEATHER",
      clueTag: "LOW POSSIBILITY",
      briefing: "Cool sea air is drifting near Harbor Pier; a thin patch of mist is barely possible.",
      templateBefore: "A light mist ",
      templateAfter: " form along Harbor Pier near sunset.",
      targetModal: "might",
      hazardVisual: "fog",
      explanation: 'Use "might" when an event is only a slight possibility.'
    },
    // MAY (index 1) - polite permission
    {
      id: "may_shelter",
      district: "civic_shelter",
      category: "SHELTER",
      clueTag: "OFFICIAL PERMISSION",
      briefing: "Neighbors with leashed pets are asking if they are officially allowed inside Civic Shelter.",
      templateBefore: "Families with leashed pets ",
      templateAfter: " enter Civic Shelter now.",
      targetModal: "may",
      hazardVisual: "shelter",
      explanation: 'Use "may" to grant official or polite permission.'
    },
    {
      id: "may_park",
      district: "pine_park",
      category: "SAFETY",
      clueTag: "GRANT PERMISSION",
      briefing: "Park rangers cleared the north trail and are allowing hikers back onto the paved path.",
      templateBefore: "Visitors ",
      templateAfter: " now enter the north trail at Pine Park.",
      targetModal: "may",
      hazardVisual: "shelter",
      explanation: 'Use "may" when giving official permission to enter an area.'
    },
    // COULD (index 2) - polite suggestion / alternative option
    {
      id: "could_detour",
      district: "market_square",
      category: "TRAFFIC",
      clueTag: "HELPFUL OPTION",
      briefing: "Delivery vans are slowing Main Ave. Taking East Lane is one helpful optional route.",
      templateBefore: "Drivers ",
      templateAfter: " take East Lane to skip the Market Square slowdown.",
      targetModal: "could",
      hazardVisual: "traffic",
      explanation: 'Use "could" to offer a helpful option or polite suggestion.'
    },
    {
      id: "could_carpool",
      district: "civic_shelter",
      category: "TRAFFIC",
      clueTag: "SUGGESTION",
      briefing: "Parking is filling up near Civic Shelter. Sharing rides is a smart optional idea.",
      templateBefore: "Neighbors ",
      templateAfter: " carpool to save parking space at Civic Shelter.",
      targetModal: "could",
      hazardVisual: "traffic",
      explanation: 'Use "could" to suggest a possible option without making it a rule.'
    },
    // CAN (index 3) - present ability / open capacity
    {
      id: "can_bridge",
      district: "oak_bridge",
      category: "TRAFFIC",
      clueTag: "ABILITY / OPEN",
      briefing: "Engineers finished inspecting Oak Bridge. Both lanes are sturdy and able to carry buses.",
      templateBefore: "City buses ",
      templateAfter: " cross Oak Bridge safely again.",
      targetModal: "can",
      hazardVisual: "traffic",
      explanation: 'Use "can" to show present ability or that something is physically able to happen.'
    },
    {
      id: "can_charge",
      district: "civic_shelter",
      category: "UTILITY",
      clueTag: "CAPABILITY",
      briefing: "The backup solar bank at Civic Shelter is online and able to charge 200 phones at once.",
      templateBefore: "Residents ",
      templateAfter: " charge emergency radios at Civic Shelter right now.",
      targetModal: "can",
      hazardVisual: "shelter",
      explanation: 'Use "can" to state what people are able to do right now.'
    },
    // SHOULD (index 4) - strong advice / recommendation
    {
      id: "should_signs",
      district: "market_square",
      category: "WEATHER",
      clueTag: "STRONG ADVICE",
      briefing: "Gusty winds are picking up in Market Square. Securing patio umbrellas is strongly advised.",
      templateBefore: "Shopkeepers ",
      templateAfter: " tie down outdoor signs in Market Square.",
      targetModal: "should",
      hazardVisual: "wind",
      explanation: 'Use "should" to give strong safety advice or a wise recommendation.'
    },
    {
      id: "should_coats",
      district: "pine_park",
      category: "WEATHER",
      clueTag: "RECOMMENDATION",
      briefing: "Temperatures at Pine Park are dropping fast. Wearing a warm jacket is recommended.",
      templateBefore: "Evening walkers ",
      templateAfter: " bring a warm jacket to Pine Park.",
      targetModal: "should",
      hazardVisual: "wind",
      explanation: 'Use "should" when recommending a smart precaution.'
    },
    // WOULD (index 5) - conditional result ("if...")
    {
      id: "would_delay",
      district: "oak_bridge",
      category: "TRAFFIC",
      clueTag: "IF-CONDITION",
      briefing: "Traffic model check: if a stall happens on Oak Bridge, evening buses are expected to run late.",
      templateBefore: "If a lane closes, buses ",
      templateAfter: " be delayed by fifteen minutes.",
      targetModal: "would",
      hazardVisual: "traffic",
      explanation: 'Use "would" to describe an expected result in an "if" condition.'
    },
    {
      id: "would_help",
      district: "harbor_pier",
      category: "SAFETY",
      clueTag: "CONDITIONAL",
      briefing: "Harbor crew report: moving small boats inland now if the tide rises is expected to prevent damage.",
      templateBefore: "If the tide surges, extra ropes ",
      templateAfter: " keep Harbor Pier boats steady.",
      targetModal: "would",
      hazardVisual: "flood",
      explanation: 'Use "would" for a conditional outcome linked to an "if" clause.'
    },
    // WILL (index 6) - definite future event / 100% scheduled
    {
      id: "will_siren",
      district: "market_square",
      category: "UTILITY",
      clueTag: "CERTAIN FUTURE",
      briefing: "Scheduled bulletin: the storm front is 100% locked in and reaches Market Square at 6:00 PM.",
      templateBefore: "Heavy rain ",
      templateAfter: " arrive in Market Square at 6:00 PM sharp.",
      targetModal: "will",
      hazardVisual: "rain",
      explanation: 'Use "will" for a definite, certain future event.'
    },
    {
      id: "will_close",
      district: "harbor_pier",
      category: "SAFETY",
      clueTag: "DEFINITE SCHEDULE",
      briefing: "The Coast Guard confirmed the Harbor Pier gate locks automatically at high tide tonight.",
      templateBefore: "The Harbor Pier gate ",
      templateAfter: " close at 8:00 PM tonight.",
      targetModal: "will",
      hazardVisual: "flood",
      explanation: 'Use "will" for a confirmed, certain future action.'
    },
    // MUST (index 7) - absolute necessity / emergency command
    {
      id: "must_flood",
      district: "oak_bridge",
      category: "SAFETY",
      clueTag: "URGENT COMMAND",
      briefing: "FLASH FLOOD ALERT! Rising river water is rushing over Oak Bridge right now!",
      templateBefore: "All drivers ",
      templateAfter: " evacuate Oak Bridge immediately!",
      targetModal: "must",
      hazardVisual: "flood",
      explanation: 'Use "must" for an absolute necessity or life-safety emergency command.'
    },
    {
      id: "must_wire",
      district: "harbor_pier",
      category: "SAFETY",
      clueTag: "MANDATORY RULE",
      briefing: "EMERGENCY! High waves are crashing across the Harbor Pier seawall\u2014zero exceptions!",
      templateBefore: "All visitors ",
      templateAfter: " clear Harbor Pier right away!",
      targetModal: "must",
      hazardVisual: "flood",
      explanation: 'Use "must" when a safety action is mandatory with no exceptions.'
    }
  ];
  function buildShiftScenarios() {
    const byModal = /* @__PURE__ */ new Map();
    for (const s of SCENARIO_POOL) {
      const arr = byModal.get(s.targetModal) ?? [];
      arr.push(s);
      byModal.set(s.targetModal, arr);
    }
    const pickOne = (id, alt = false) => {
      const list = byModal.get(id);
      const idx = alt ? list.length > 1 ? 1 : 0 : Math.floor(Math.random() * list.length);
      return list[idx];
    };
    const chosen = [
      pickOne("might"),
      pickOne("can"),
      pickOne("should"),
      pickOne("may"),
      pickOne("must"),
      pickOne("could"),
      pickOne("will"),
      pickOne("would"),
      SCENARIO_POOL.find((s) => s.id === "should_coats") ?? pickOne("should", true),
      SCENARIO_POOL.find((s) => s.id === "must_wire") ?? pickOne("must", true)
    ];
    const seen = /* @__PURE__ */ new Set();
    const unique = [];
    for (const s of chosen) {
      if (!seen.has(s.id)) {
        seen.add(s.id);
        unique.push(s);
      } else {
        const fallback = SCENARIO_POOL.find((cand) => !seen.has(cand.id));
        if (fallback) {
          seen.add(fallback.id);
          unique.push(fallback);
        }
      }
    }
    return unique;
  }

  // src/scenes/TownScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var LANES = [
    // Main Ave Eastbound (y = 0.517)
    { x0: -0.05, y0: 0.517, x1: 1.05, y1: 0.517, angle: 0 },
    // Main Ave Westbound (y = 0.473)
    { x0: 1.05, y0: 0.473, x1: -0.05, y1: 0.473, angle: Math.PI },
    // East Ave Southbound (x = 0.650)
    { x0: 0.65, y0: -0.06, x1: 0.65, y1: 1.06, angle: Math.PI / 2 },
    // East Ave Northbound (x = 0.680)
    { x0: 0.68, y0: 1.06, x1: 0.68, y1: -0.06, angle: -Math.PI / 2 },
    // West Ave Southbound (x = 0.066)
    { x0: 0.066, y0: -0.06, x1: 0.066, y1: 0.48, angle: Math.PI / 2 }
  ];
  var TownScene = class extends import_phaser.default.Scene {
    mapImage;
    fxGraphics;
    weatherGraphics;
    agents = [];
    districtLabels = /* @__PURE__ */ new Map();
    rainDrops = [];
    // Map transform metrics in screen space
    mapX = 0;
    mapY = 0;
    mapW = 1280;
    mapH = 640;
    // Simulation state
    elapsed = 0;
    activeDistrict = "oak_bridge";
    activeHazard = "rain";
    panicLevel = 10;
    // 0..100
    safetyLevel = 100;
    // 0..100
    panicCascadeTimer = 0;
    hazardDamageTimer = 0;
    calmPulseTimer = 0;
    gridlockFactor = 0;
    // 0..1
    hazardSpread = 0;
    // 0..1
    radarAngle = 0;
    paused = false;
    onReadyCallback;
    constructor() {
      super({ key: "TownScene" });
    }
    init() {
      this.elapsed = 0;
      this.activeDistrict = "oak_bridge";
      this.activeHazard = "rain";
      this.panicLevel = 10;
      this.safetyLevel = 100;
      this.panicCascadeTimer = 0;
      this.hazardDamageTimer = 0;
      this.calmPulseTimer = 0;
      this.gridlockFactor = 0;
      this.hazardSpread = 0;
      this.agents = [];
      this.districtLabels.clear();
    }
    preload() {
      if (!this.textures.exists("town_map")) {
        this.load.image("town_map", "assets/backgrounds/town_map.png");
      }
      if (!this.textures.exists("truck_rescue")) {
        this.load.image("truck_rescue", "assets/sprites/truck_rescue.png");
      }
      if (!this.textures.exists("car_sedan")) {
        this.load.image("car_sedan", "assets/sprites/car_sedan.png");
      }
      if (!this.textures.exists("van_civic")) {
        this.load.image("van_civic", "assets/sprites/van_civic.png");
      }
    }
    create() {
      this.cameras.main.setBackgroundColor("#09131f");
      this.mapImage = this.add.image(0, 0, "town_map").setOrigin(0.5, 0.5).setDepth(0);
      const specs = [
        { key: "car_sedan", lane: 0, t: 0.14, speed: 0.055 },
        { key: "van_civic", lane: 0, t: 0.58, speed: 0.048 },
        { key: "truck_rescue", lane: 0, t: 0.34, speed: 0.064, rescue: true },
        { key: "car_sedan", lane: 1, t: 0.25, speed: 0.058 },
        { key: "car_sedan", lane: 1, t: 0.74, speed: 0.052 },
        { key: "van_civic", lane: 2, t: 0.22, speed: 0.062 },
        { key: "car_sedan", lane: 3, t: 0.65, speed: 0.056 },
        { key: "car_sedan", lane: 4, t: 0.42, speed: 0.065 }
      ];
      for (let i = 0; i < specs.length; i++) {
        const s = specs[i];
        const sprite = this.add.image(0, 0, s.key).setOrigin(0.5, 0.5).setDepth(5);
        this.agents.push({
          sprite,
          laneIndex: s.lane,
          t: s.t,
          baseSpeed: s.speed,
          isRescue: Boolean(s.rescue),
          jitterPhase: i * 1.37,
          baseScale: 0.2
        });
      }
      this.fxGraphics = this.add.graphics().setDepth(4);
      this.weatherGraphics = this.add.graphics().setDepth(8);
      for (const def of Object.values(DISTRICTS)) {
        const lbl = this.add.text(0, 0, def.name, {
          fontFamily: '"Space Mono", monospace',
          fontSize: "12px",
          fontStyle: "bold",
          color: "#d9f4ff",
          backgroundColor: "rgba(8, 18, 30, 0.78)",
          padding: { x: 6, y: 3 }
        }).setOrigin(0.5, 0.5).setDepth(9);
        this.districtLabels.set(def.id, lbl);
      }
      this.rainDrops = [];
      for (let i = 0; i < 48; i++) {
        this.rainDrops.push({
          nx: Math.random(),
          ny: Math.random(),
          speed: 0.42 + Math.random() * 0.35,
          len: 0.018 + Math.random() * 0.016
        });
      }
      this.layoutMap(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layoutMap(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.onReadyCallback?.();
    }
    layoutMap(viewW, viewH) {
      if (!this.mapImage) return;
      const texW = 2048;
      const texH = 1024;
      const coverScale = Math.max(viewW / texW, viewH / texH);
      this.mapW = texW * coverScale;
      this.mapH = texH * coverScale;
      this.mapX = viewW * 0.5;
      this.mapY = viewH * 0.5;
      this.mapImage.setPosition(this.mapX, this.mapY);
      this.mapImage.setDisplaySize(this.mapW, this.mapH);
      const vehicleScale = import_phaser.default.Math.Clamp(this.mapW / 2048 * 0.24, 0.11, 0.32);
      for (const a of this.agents) {
        a.baseScale = a.isRescue ? vehicleScale * 1.12 : vehicleScale;
        a.sprite.setScale(a.baseScale);
      }
      const labelFontSize = viewH < 460 ? "10px" : "12px";
      for (const def of Object.values(DISTRICTS)) {
        const lbl = this.districtLabels.get(def.id);
        if (!lbl) continue;
        const p = this.normToScreen(def.nx, def.ny);
        lbl.setFontSize(labelFontSize);
        lbl.setPosition(p.x, p.y - (viewH < 460 ? 18 : 26));
      }
    }
    normToScreen(nx, ny) {
      return {
        x: this.mapX - this.mapW * 0.5 + nx * this.mapW,
        y: this.mapY - this.mapH * 0.5 + ny * this.mapH
      };
    }
    setScenarioVisual(district, hazard) {
      this.activeDistrict = district;
      this.activeHazard = hazard;
      this.hazardSpread = Math.max(0.15, this.hazardSpread * 0.5);
    }
    syncMeters(panic, safety) {
      this.panicLevel = import_phaser.default.Math.Clamp(panic, 0, 100);
      this.safetyLevel = import_phaser.default.Math.Clamp(safety, 0, 100);
    }
    triggerExactMatch(district) {
      this.activeDistrict = district;
      this.calmPulseTimer = 1.6;
      this.gridlockFactor = Math.max(0, this.gridlockFactor - 0.45);
      this.hazardSpread = Math.max(0, this.hazardSpread - 0.45);
    }
    triggerPanicCascade(district, severity) {
      this.activeDistrict = district;
      this.panicCascadeTimer = 2;
      this.gridlockFactor = import_phaser.default.Math.Clamp(this.gridlockFactor + 0.35 + severity * 0.12, 0, 1);
      this.cameras.main.shake(260, 4e-3 + severity * 12e-4);
    }
    triggerHazardDamage(district, severity) {
      this.activeDistrict = district;
      this.hazardDamageTimer = 2;
      this.hazardSpread = import_phaser.default.Math.Clamp(this.hazardSpread + 0.38 + severity * 0.12, 0, 1);
      this.cameras.main.shake(220, 35e-4 + severity * 1e-3);
    }
    resetTownVisuals() {
      this.panicLevel = 10;
      this.safetyLevel = 100;
      this.panicCascadeTimer = 0;
      this.hazardDamageTimer = 0;
      this.calmPulseTimer = 0;
      this.gridlockFactor = 0;
      this.hazardSpread = 0;
      this.activeDistrict = "oak_bridge";
      this.activeHazard = "rain";
    }
    setPaused(p) {
      this.paused = p;
    }
    getFocusPoint() {
      const def = this.activeDistrict ? DISTRICTS[this.activeDistrict] : DISTRICTS.oak_bridge;
      return this.normToScreen(def.nx, def.ny);
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta, 50) / 1e3;
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      this.radarAngle = (this.radarAngle + dt * 0.85) % (Math.PI * 2);
      if (this.panicCascadeTimer > 0) this.panicCascadeTimer = Math.max(0, this.panicCascadeTimer - dt);
      if (this.hazardDamageTimer > 0) this.hazardDamageTimer = Math.max(0, this.hazardDamageTimer - dt);
      if (this.calmPulseTimer > 0) this.calmPulseTimer = Math.max(0, this.calmPulseTimer - dt);
      if (this.panicCascadeTimer <= 0 && this.panicLevel < 45) {
        this.gridlockFactor = Math.max(0, this.gridlockFactor - dt * 0.06);
      }
      this.updateVehicles(dt);
      this.drawTacticalFx();
      this.drawWeatherAndAlerts(dt);
    }
    updateVehicles(dt) {
      const effectiveGridlock = Math.max(this.gridlockFactor, Math.max(0, (this.panicLevel - 35) / 65));
      const isPanicking = this.panicCascadeTimer > 0 || this.panicLevel >= 65;
      for (const a of this.agents) {
        const lane = LANES[a.laneIndex];
        let speedMult = 1 - effectiveGridlock * 0.82;
        if (a.isRescue) {
          speedMult = this.calmPulseTimer > 0 ? 1.85 : Math.max(0.55, speedMult);
        }
        a.t += a.baseSpeed * speedMult * dt;
        if (a.t > 1) a.t -= 1;
        const nx = import_phaser.default.Math.Linear(lane.x0, lane.x1, a.t);
        const ny = import_phaser.default.Math.Linear(lane.y0, lane.y1, a.t);
        const pos = this.normToScreen(nx, ny);
        let jx = 0;
        let jy = 0;
        let warpX = 1;
        let warpY = 1;
        if (isPanicking && !a.isRescue) {
          const amp = this.panicCascadeTimer > 0 ? 3.5 : 1.5;
          jx = Math.sin(this.elapsed * 28 + a.jitterPhase) * amp;
          jy = Math.cos(this.elapsed * 33 + a.jitterPhase) * amp;
          const warp = Math.sin(this.elapsed * 20 + a.jitterPhase) * (this.panicCascadeTimer > 0 ? 0.16 : 0.06);
          warpX = 1 + warp;
          warpY = 1 - warp;
        }
        a.sprite.setPosition(pos.x + jx, pos.y + jy);
        a.sprite.setRotation(lane.angle);
        a.sprite.setScale(a.baseScale * warpX, a.baseScale * warpY);
        if (this.panicCascadeTimer > 0 && !a.isRescue) {
          const flash = Math.sin(this.elapsed * 24 + a.jitterPhase) > 0;
          if (flash) {
            a.sprite.setTint(16755251);
          } else {
            a.sprite.clearTint();
          }
        } else {
          a.sprite.clearTint();
        }
      }
    }
    drawTacticalFx() {
      const g = this.fxGraphics;
      g.clear();
      const center = this.normToScreen(0.5, 0.5);
      const sweepR = Math.min(this.mapW, this.mapH) * 0.48;
      g.lineStyle(1.5, 58879, 0.14);
      g.strokeCircle(center.x, center.y, sweepR * 0.55);
      g.strokeCircle(center.x, center.y, sweepR);
      g.lineStyle(2, 58879, 0.25);
      g.beginPath();
      g.moveTo(center.x, center.y);
      g.lineTo(
        center.x + Math.cos(this.radarAngle) * sweepR,
        center.y + Math.sin(this.radarAngle) * sweepR
      );
      g.strokePath();
      for (const def of Object.values(DISTRICTS)) {
        const p = this.normToScreen(def.nx, def.ny);
        const isActive = def.id === this.activeDistrict;
        const lbl = this.districtLabels.get(def.id);
        if (isActive) {
          const pulse = this.elapsed * 1.4 % 1;
          let ringColor = 58879;
          if (this.calmPulseTimer > 0) ringColor = 2549915;
          else if (this.panicCascadeTimer > 0) ringColor = 16763432;
          else if (this.hazardDamageTimer > 0) ringColor = 16727383;
          const maxR = this.hazardDamageTimer > 0 ? 74 : 54;
          g.lineStyle(3, ringColor, (1 - pulse) * 0.85);
          g.strokeCircle(p.x, p.y, 14 + pulse * maxR);
          g.fillStyle(ringColor, 0.16 + this.hazardSpread * 0.16);
          g.fillCircle(p.x, p.y, 24 + this.hazardSpread * 30);
          g.lineStyle(2, ringColor, 0.95);
          g.strokeCircle(p.x, p.y, 12);
          if (lbl) {
            lbl.setColor("#ffffff");
            lbl.setBackgroundColor(
              this.hazardDamageTimer > 0 ? "rgba(190, 24, 48, 0.92)" : this.panicCascadeTimer > 0 ? "rgba(180, 120, 12, 0.92)" : this.calmPulseTimer > 0 ? "rgba(12, 130, 88, 0.92)" : "rgba(8, 72, 104, 0.92)"
            );
          }
        } else {
          g.fillStyle(6600182, 0.45);
          g.fillCircle(p.x, p.y, 5);
          if (lbl) {
            lbl.setColor("#9ec4de");
            lbl.setBackgroundColor("rgba(8, 18, 30, 0.65)");
          }
        }
      }
    }
    drawWeatherAndAlerts(dt) {
      const wg = this.weatherGraphics;
      wg.clear();
      if (this.activeHazard === "rain" || this.activeHazard === "flood") {
        const intensity = this.activeHazard === "flood" ? 0.55 : 0.35;
        wg.lineStyle(1.5, 8186111, intensity);
        for (const drop of this.rainDrops) {
          drop.ny += drop.speed * dt;
          drop.nx -= drop.speed * 0.22 * dt;
          if (drop.ny > 1) {
            drop.ny -= 1;
            drop.nx = Math.random();
          }
          if (drop.nx < 0) drop.nx += 1;
          const p1 = this.normToScreen(drop.nx, drop.ny);
          const p2 = this.normToScreen(drop.nx - drop.len * 0.25, drop.ny + drop.len);
          wg.beginPath();
          wg.moveTo(p1.x, p1.y);
          wg.lineTo(p2.x, p2.y);
          wg.strokePath();
        }
      } else if (this.activeHazard === "wind") {
        wg.lineStyle(2, 14218239, 0.28);
        for (let i = 0; i < 14; i++) {
          const ny = (i * 0.07 + 0.08) % 0.92;
          const nx = (this.elapsed * 0.38 + i * 0.19) % 1.2 - 0.1;
          const p1 = this.normToScreen(nx, ny);
          const p2 = this.normToScreen(nx + 0.08, ny + Math.sin(this.elapsed * 4 + i) * 0.01);
          wg.beginPath();
          wg.moveTo(p1.x, p1.y);
          wg.lineTo(p2.x, p2.y);
          wg.strokePath();
        }
      } else if (this.activeHazard === "fog") {
        const focus = this.getFocusPoint();
        wg.fillStyle(11589870, 0.12 + Math.sin(this.elapsed * 1.5) * 0.04);
        wg.fillEllipse(focus.x, focus.y, 180, 95);
      }
      if (this.gridlockFactor > 0.25) {
        const blink = Math.sin(this.elapsed * 12) > 0 ? 0.55 : 0.2;
        const jamPt = this.normToScreen(0.52, 0.495);
        wg.fillStyle(16727383, blink * this.gridlockFactor);
        wg.fillEllipse(jamPt.x, jamPt.y, 110, 26);
      }
      const vw = this.scale.width;
      const vh = this.scale.height;
      if (this.panicCascadeTimer > 0) {
        const a = Math.abs(Math.sin(this.elapsed * 14)) * 0.28 * (this.panicCascadeTimer / 2);
        wg.lineStyle(16, 16763432, a);
        wg.strokeRect(8, 8, vw - 16, vh - 16);
      } else if (this.hazardDamageTimer > 0) {
        const a = Math.abs(Math.sin(this.elapsed * 12)) * 0.34 * (this.hazardDamageTimer / 2);
        wg.lineStyle(18, 16727383, a);
        wg.strokeRect(8, 8, vw - 16, vh - 16);
      }
    }
  };

  // src/ui/ConsoleUI.ts
  var ConsoleUI = class {
    hudTop = document.getElementById("hud-top");
    hudShift = document.getElementById("hud-shift");
    hudStreak = document.getElementById("hud-streak");
    hudScore = document.getElementById("hud-score");
    panicVal = document.getElementById("panic-val");
    panicFill = document.getElementById("panic-fill");
    panicBox = document.getElementById("panic-meter-box");
    safetyVal = document.getElementById("safety-val");
    safetyFill = document.getElementById("safety-fill");
    safetyBox = document.getElementById("safety-meter-box");
    btnMute = document.getElementById("btn-mute");
    toast = document.getElementById("feedback-toast");
    toastPill = document.getElementById("toast-pill");
    toastTitle = document.getElementById("toast-title");
    toastDetail = document.getElementById("toast-detail");
    consoleEl = document.getElementById("dispatch-console");
    districtChip = document.getElementById("briefing-district");
    categoryChip = document.getElementById("briefing-category");
    clueChip = document.getElementById("briefing-clue");
    briefingText = document.getElementById("briefing-text");
    previewSentence = document.getElementById("preview-sentence");
    controlHint = document.getElementById("control-hint");
    dialMeaning = document.getElementById("dial-meaning-readout");
    dialTrack = document.getElementById("dial-track-wrap");
    dialBarActive = document.getElementById("dial-bar-active");
    dialThumb = document.getElementById("dial-thumb");
    dialStopsEl = document.getElementById("dial-stops");
    btnTransmit = document.getElementById("btn-transmit");
    titleOverlay = document.getElementById("title-overlay");
    titleLegend = document.getElementById("title-legend");
    titleBest = document.getElementById("title-best");
    btnStart = document.getElementById("btn-start");
    summaryOverlay = document.getElementById("summary-overlay");
    summaryKicker = document.getElementById("summary-kicker");
    summaryGrade = document.getElementById("summary-grade");
    summaryHeading = document.getElementById("summary-heading");
    summarySubtitle = document.getElementById("summary-subtitle");
    sumScore = document.getElementById("sum-score");
    sumAccuracy = document.getElementById("sum-accuracy");
    sumOver = document.getElementById("sum-over");
    sumUnder = document.getElementById("sum-under");
    sumReview = document.getElementById("summary-review");
    btnRestart = document.getElementById("btn-restart");
    stopButtons = [];
    currentScenario = null;
    selectedIndex = 3;
    dragging = false;
    toastTimer = null;
    cb;
    constructor(callbacks) {
      this.cb = callbacks;
      this.buildDialStops();
      this.buildTitleLegend();
      this.updateControlHint();
      this.bindEvents();
    }
    buildDialStops() {
      this.dialStopsEl.innerHTML = "";
      this.stopButtons = [];
      for (const m of MODALS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dial-stop";
        btn.dataset.index = String(m.index);
        btn.innerHTML = `<span class="stop-word">${m.label}</span><span class="stop-tag">${m.shortTag}</span>`;
        btn.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          this.cb.onDialChange(m.index);
        });
        this.dialStopsEl.appendChild(btn);
        this.stopButtons.push(btn);
      }
    }
    buildTitleLegend() {
      this.titleLegend.innerHTML = "";
      for (const m of MODALS) {
        const span = document.createElement("span");
        span.className = "legend-pill";
        span.style.color = m.color;
        span.textContent = m.label;
        this.titleLegend.appendChild(span);
      }
    }
    updateControlHint() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.controlHint.textContent = isCoarse ? "Drag / Tap dial \u2022 TRANSMIT" : "Drag / \u25C4 \u25BA \u2022 SPACE";
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => this.cb.onStartShift());
      this.btnRestart.addEventListener("click", () => this.cb.onStartShift());
      this.btnTransmit.addEventListener("click", () => this.cb.onTransmit());
      this.btnMute.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.setMutedVisual(muted);
      });
      const indexFromClientX = (clientX) => {
        const rect = this.dialTrack.getBoundingClientRect();
        const pad = rect.width * 0.04;
        const ratio = Math.max(0, Math.min(1, (clientX - (rect.left + pad)) / Math.max(1, rect.width - pad * 2)));
        return Math.round(ratio * (MODALS.length - 1));
      };
      this.dialTrack.addEventListener("pointerdown", (e) => {
        this.dragging = true;
        this.dialTrack.setPointerCapture?.(e.pointerId);
        this.cb.onDialChange(indexFromClientX(e.clientX));
      });
      this.dialTrack.addEventListener("pointermove", (e) => {
        if (!this.dragging) return;
        this.cb.onDialChange(indexFromClientX(e.clientX));
      });
      const endDrag = () => {
        this.dragging = false;
      };
      this.dialTrack.addEventListener("pointerup", endDrag);
      this.dialTrack.addEventListener("pointercancel", endDrag);
      window.addEventListener("keydown", (e) => {
        if (!this.titleOverlay.classList.contains("hidden")) {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.cb.onStartShift();
          }
          return;
        }
        if (!this.summaryOverlay.classList.contains("hidden")) {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.cb.onStartShift();
          }
          return;
        }
        if (e.code === "ArrowLeft" || e.code === "KeyA") {
          e.preventDefault();
          this.cb.onDialChange(Math.max(0, this.selectedIndex - 1));
        } else if (e.code === "ArrowRight" || e.code === "KeyD") {
          e.preventDefault();
          this.cb.onDialChange(Math.min(MODALS.length - 1, this.selectedIndex + 1));
        } else if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          this.cb.onTransmit();
        }
      });
    }
    setMutedVisual(muted) {
      this.btnMute.textContent = muted ? "MUTED" : "SFX ON";
      this.btnMute.style.color = muted ? "#92b2cc" : "#00e5ff";
    }
    setBestScore(best) {
      this.titleBest.textContent = best > 0 ? `BEST SHIFT SCORE: ${best}` : "";
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.summaryOverlay.classList.add("hidden");
      this.hudTop.classList.add("hidden");
      this.consoleEl.classList.add("hidden");
      this.hideToast();
    }
    showPlaying() {
      this.titleOverlay.classList.add("hidden");
      this.summaryOverlay.classList.add("hidden");
      this.hudTop.classList.remove("hidden");
      this.consoleEl.classList.remove("hidden");
      this.btnTransmit.disabled = false;
    }
    setScenario(scenario) {
      this.currentScenario = scenario;
      const dist = DISTRICTS[scenario.district];
      this.districtChip.textContent = dist.name;
      this.categoryChip.textContent = scenario.category;
      this.clueChip.textContent = scenario.clueTag;
      this.briefingText.textContent = scenario.briefing;
      this.renderPreview();
    }
    setSelectedIndex(index) {
      this.selectedIndex = Math.max(0, Math.min(MODALS.length - 1, index));
      const modal = MODALS[this.selectedIndex];
      const pct = 6.25 + this.selectedIndex / (MODALS.length - 1) * 87.5;
      this.dialThumb.style.left = `${pct}%`;
      this.dialThumb.style.borderColor = modal.color;
      this.dialThumb.style.boxShadow = `0 0 16px ${modal.color}, inset 0 0 6px rgba(255,255,255,0.5)`;
      this.dialBarActive.style.width = `${Math.max(2, pct - 4)}%`;
      this.dialMeaning.textContent = modal.meaning;
      this.dialMeaning.style.color = modal.color;
      this.dialTrack.setAttribute("aria-valuenow", String(this.selectedIndex));
      for (let i = 0; i < this.stopButtons.length; i++) {
        const btn = this.stopButtons[i];
        const active = i === this.selectedIndex;
        btn.classList.toggle("active", active);
        btn.style.color = active ? MODALS[i].color : "";
      }
      this.renderPreview();
    }
    renderPreview() {
      if (!this.currentScenario) return;
      const modal = MODALS[this.selectedIndex];
      this.previewSentence.innerHTML = `${this.escapeHtml(this.currentScenario.templateBefore)}<span class="modal-slot" style="border-color:${modal.color};background:${modal.color}33;box-shadow:0 0 10px ${modal.color}55">${modal.label}</span>${this.escapeHtml(this.currentScenario.templateAfter)}`;
    }
    updateHud(stats, flashMeter) {
      const shownDispatch = Math.min(stats.currentIndex + 1, stats.totalDispatches);
      this.hudShift.textContent = `${shownDispatch} / ${stats.totalDispatches}`;
      this.hudStreak.textContent = `${stats.streak}`;
      this.hudScore.textContent = `${stats.score}`;
      this.panicVal.textContent = `${Math.round(stats.panic)}%`;
      this.panicFill.style.width = `${Math.max(0, Math.min(100, stats.panic))}%`;
      this.safetyVal.textContent = `${Math.round(stats.safety)}%`;
      this.safetyFill.style.width = `${Math.max(0, Math.min(100, stats.safety))}%`;
      if (flashMeter === "panic") {
        this.panicBox.classList.remove("alert-flash");
        void this.panicBox.offsetWidth;
        this.panicBox.classList.add("alert-flash");
      } else if (flashMeter === "safety") {
        this.safetyBox.classList.remove("alert-flash");
        void this.safetyBox.offsetWidth;
        this.safetyBox.classList.add("alert-flash");
      }
    }
    setTransmitEnabled(enabled) {
      this.btnTransmit.disabled = !enabled;
    }
    showFeedback(outcome, title, detail) {
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toast.classList.remove("exact", "over", "under");
      this.toast.classList.add(outcome, "show");
      this.toastPill.textContent = outcome === "exact" ? "EXACT MATCH" : outcome === "over" ? "PANIC CASCADE" : "HAZARD DAMAGE";
      this.toastTitle.textContent = title;
      this.toastDetail.textContent = detail;
      this.toastTimer = window.setTimeout(() => {
        this.toast.classList.remove("show");
        this.toastTimer = null;
      }, 2400);
    }
    hideToast() {
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
        this.toastTimer = null;
      }
      this.toast.classList.remove("show");
    }
    showSummary(stats, won, failReason) {
      this.hideToast();
      this.summaryOverlay.classList.remove("hidden");
      this.consoleEl.classList.add("hidden");
      const answered = Math.max(1, stats.records.length);
      const accuracy = Math.round(stats.exactCount / answered * 100);
      let grade = "C";
      if (!won) {
        grade = "F";
      } else if (accuracy >= 90 && stats.panic <= 35 && stats.safety >= 80) {
        grade = "S";
      } else if (accuracy >= 75) {
        grade = "A";
      } else if (accuracy >= 55) {
        grade = "B";
      }
      this.summaryKicker.textContent = won ? "SHIFT COMPLETE" : "SHIFT FAILED";
      this.summaryGrade.textContent = grade;
      this.summaryGrade.classList.toggle("fail", !won);
      this.summaryHeading.textContent = won ? "Town Safely Coordinated!" : "Dispatch Overwhelmed!";
      this.summarySubtitle.textContent = won ? `You calibrated ${stats.exactCount} of ${stats.totalDispatches} modal broadcasts with a best streak of ${stats.bestStreak}.` : failReason;
      this.sumScore.textContent = String(stats.score);
      this.sumAccuracy.textContent = `${accuracy}%`;
      this.sumOver.textContent = String(stats.overCount);
      this.sumUnder.textContent = String(stats.underCount);
      const missed = stats.records.filter((r) => r.outcome !== "exact");
      this.sumReview.innerHTML = "";
      if (missed.length === 0) {
        const div = document.createElement("div");
        div.className = "review-item";
        div.style.borderLeftColor = "#26e89b";
        div.textContent = "Flawless shift! Every single modal verb matched the briefing urgency.";
        this.sumReview.appendChild(div);
      } else {
        for (const rec of missed) {
          const div = document.createElement("div");
          div.className = "review-item";
          div.style.borderLeftColor = rec.outcome === "over" ? "#ffca28" : "#ff3d57";
          const chosenLbl = MODAL_BY_ID[rec.chosenModal].label;
          const targetLbl = MODAL_BY_ID[rec.scenario.targetModal].label;
          div.textContent = `Sent ${chosenLbl} instead of ${targetLbl}: ${rec.scenario.explanation}`;
          this.sumReview.appendChild(div);
        }
      }
    }
    escapeHtml(str) {
      return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
  };

  // src/main.ts
  var BEST_SCORE_KEY = "modal_rescue_dial_best_score";
  var ModalRescueGame = class {
    phaserGame;
    townScene;
    ui;
    audio;
    screen = "title";
    scenarios = [];
    selectedIndex = 3;
    // Starts at CAN in the middle
    locked = false;
    won = false;
    pendingAdvanceTimer = null;
    lastGamepadStickDir = 0;
    lastGamepadAction = false;
    stats = {
      score: 0,
      bestScore: 0,
      streak: 0,
      bestStreak: 0,
      panic: 10,
      safety: 100,
      currentIndex: 0,
      totalDispatches: 10,
      exactCount: 0,
      overCount: 0,
      underCount: 0,
      records: []
    };
    constructor() {
      this.audio = new DispatchAudio();
      this.townScene = new TownScene();
      this.ui = new ConsoleUI({
        onStartShift: () => this.startShift(),
        onDialChange: (idx) => this.setModalIndex(idx),
        onTransmit: () => this.transmit(),
        onToggleMute: () => this.audio.toggleMute()
      });
      this.ui.setMutedVisual(this.audio.isMuted());
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-root",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#09131f",
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        scene: [this.townScene]
      });
      this.phaserGame.canvas?.addEventListener("webglcontextlost", (ev) => {
        ev.preventDefault();
      });
      this.loadPersistentBest();
      this.exposeWindowHandle();
      this.startGamepadLoop();
    }
    async loadPersistentBest() {
      try {
        const saved = await loadState(BEST_SCORE_KEY, 0);
        if (Number.isFinite(saved) && saved > 0) {
          this.stats.bestScore = saved;
          this.ui.setBestScore(saved);
        }
      } catch {
      }
    }
    startShift() {
      void this.audio.initAndUnlock();
      if (this.pendingAdvanceTimer !== null) {
        window.clearTimeout(this.pendingAdvanceTimer);
        this.pendingAdvanceTimer = null;
      }
      this.scenarios = buildShiftScenarios();
      this.screen = "playing";
      this.locked = false;
      this.won = false;
      this.stats = {
        score: 0,
        bestScore: this.stats.bestScore,
        streak: 0,
        bestStreak: 0,
        panic: 10,
        safety: 100,
        currentIndex: 0,
        totalDispatches: this.scenarios.length,
        exactCount: 0,
        overCount: 0,
        underCount: 0,
        records: []
      };
      this.townScene.resetTownVisuals();
      this.ui.showPlaying();
      this.loadCurrentScenario();
      this.syncWindowState();
    }
    loadCurrentScenario() {
      const scenario = this.scenarios[this.stats.currentIndex];
      if (!scenario) return;
      this.locked = false;
      this.ui.setTransmitEnabled(true);
      this.ui.setScenario(scenario);
      this.ui.updateHud(this.stats);
      this.townScene.setScenarioVisual(scenario.district, scenario.hazardVisual);
      this.townScene.syncMeters(this.stats.panic, this.stats.safety);
      const targetIdx = MODAL_BY_ID[scenario.targetModal].index;
      this.selectedIndex = targetIdx <= 3 ? 5 : 2;
      this.ui.setSelectedIndex(this.selectedIndex);
      this.syncWindowState();
    }
    setModalIndex(index) {
      if (this.screen !== "playing" || this.locked) return;
      const clamped = Math.max(0, Math.min(MODALS.length - 1, Math.round(index)));
      if (clamped !== this.selectedIndex) {
        this.selectedIndex = clamped;
        this.ui.setSelectedIndex(clamped);
        this.audio.playTick(clamped);
        this.syncWindowState();
      }
    }
    transmit() {
      if (this.screen !== "playing" || this.locked) return;
      const scenario = this.scenarios[this.stats.currentIndex];
      if (!scenario) return;
      void this.audio.initAndUnlock();
      this.locked = true;
      this.ui.setTransmitEnabled(false);
      this.audio.playTransmit();
      const chosen = MODALS[this.selectedIndex];
      const target = MODAL_BY_ID[scenario.targetModal];
      const diff = chosen.index - target.index;
      let outcome;
      let flashMeter;
      if (diff === 0) {
        outcome = "exact";
        this.stats.exactCount += 1;
        this.stats.streak += 1;
        this.stats.bestStreak = Math.max(this.stats.bestStreak, this.stats.streak);
        const bonus = 100 + Math.min(5, this.stats.streak - 1) * 25;
        this.stats.score += bonus;
        this.stats.panic = Math.max(0, this.stats.panic - 8);
        this.stats.safety = Math.min(100, this.stats.safety + 5);
        this.townScene.triggerExactMatch(scenario.district);
        this.audio.playSuccess();
        this.ui.showFeedback("exact", `Exact Calibration (+${bonus} pts)`, scenario.explanation);
      } else if (diff > 0) {
        outcome = "over";
        this.stats.overCount += 1;
        this.stats.streak = 0;
        const panicGain = Math.min(36, 16 + diff * 5);
        this.stats.panic = Math.min(100, this.stats.panic + panicGain);
        flashMeter = "panic";
        this.townScene.triggerPanicCascade(scenario.district, diff);
        this.audio.playPanic();
        this.ui.showFeedback(
          "over",
          `Over-Reaction! "${chosen.label}" is too urgent (Needed "${target.label}") \u2022 Panic +${panicGain}%`,
          scenario.explanation
        );
      } else {
        outcome = "under";
        this.stats.underCount += 1;
        this.stats.streak = 0;
        const severity = Math.abs(diff);
        const safetyDrop = Math.min(36, 16 + severity * 5);
        this.stats.safety = Math.max(0, this.stats.safety - safetyDrop);
        flashMeter = "safety";
        this.townScene.triggerHazardDamage(scenario.district, severity);
        this.audio.playHazard();
        this.ui.showFeedback(
          "under",
          `Under-Reaction! "${chosen.label}" is too mild (Needed "${target.label}") \u2022 Safety -${safetyDrop}%`,
          scenario.explanation
        );
      }
      this.stats.records.push({
        scenario,
        chosenModal: chosen.id,
        outcome,
        diff
      });
      this.townScene.syncMeters(this.stats.panic, this.stats.safety);
      this.ui.updateHud(this.stats, flashMeter);
      this.syncWindowState();
      this.pendingAdvanceTimer = window.setTimeout(() => {
        this.pendingAdvanceTimer = null;
        this.advanceShift();
      }, 1150);
    }
    advanceShift() {
      if (this.stats.panic >= 100) {
        this.finishShift(false, "Town Panic hit 100%! Gridlock and siren chaos overwhelmed the roads.");
        return;
      }
      if (this.stats.safety <= 0) {
        this.finishShift(false, "Town Safety dropped to 0%! Unchecked hazards damaged the districts.");
        return;
      }
      this.stats.currentIndex += 1;
      if (this.stats.currentIndex >= this.stats.totalDispatches) {
        this.finishShift(true, "");
        return;
      }
      this.loadCurrentScenario();
    }
    finishShift(won, failReason) {
      this.screen = "gameover";
      this.won = won;
      this.locked = true;
      if (this.stats.score > this.stats.bestScore) {
        this.stats.bestScore = this.stats.score;
        this.ui.setBestScore(this.stats.bestScore);
        void saveState(BEST_SCORE_KEY, this.stats.bestScore);
      }
      if (won) {
        this.audio.playFanfare();
      } else {
        this.audio.playHazard();
      }
      this.ui.showSummary(this.stats, won, failReason);
      this.syncWindowState();
    }
    startGamepadLoop() {
      const poll = () => {
        const pads = navigator.getGamepads?.();
        if (pads) {
          for (const pad of pads) {
            if (!pad) continue;
            const axisX = pad.axes[0] ?? 0;
            const dLeft = pad.buttons[14]?.pressed;
            const dRight = pad.buttons[15]?.pressed;
            const dir = dLeft || axisX < -0.5 ? -1 : dRight || axisX > 0.5 ? 1 : 0;
            if (dir !== 0 && dir !== this.lastGamepadStickDir) {
              this.setModalIndex(this.selectedIndex + dir);
            }
            this.lastGamepadStickDir = dir;
            const actionPressed = Boolean(pad.buttons[0]?.pressed || pad.buttons[9]?.pressed);
            if (actionPressed && !this.lastGamepadAction) {
              if (this.screen === "playing") this.transmit();
              else this.startShift();
            }
            this.lastGamepadAction = actionPressed;
            break;
          }
        }
        requestAnimationFrame(poll);
      };
      requestAnimationFrame(poll);
    }
    buildStateSnapshot() {
      const scenario = this.scenarios[this.stats.currentIndex] ?? null;
      const focus = this.townScene?.scene?.isActive?.() ? this.townScene.getFocusPoint() : { x: 480, y: 260 };
      return {
        screen: this.screen,
        score: this.stats.score,
        bestScore: this.stats.bestScore,
        lives: Math.max(0, Math.ceil(this.stats.safety / 25)),
        panic: this.stats.panic,
        safety: this.stats.safety,
        streak: this.stats.streak,
        dispatchIndex: this.stats.currentIndex,
        totalDispatches: this.stats.totalDispatches,
        selectedModal: MODALS[this.selectedIndex].id,
        selectedIndex: this.selectedIndex,
        targetModal: scenario ? scenario.targetModal : null,
        activeDistrict: scenario ? scenario.district : null,
        won: this.won,
        player: { x: Math.round(focus.x), y: Math.round(focus.y) }
      };
    }
    syncWindowState() {
      if (window.game) {
        window.game.state = this.buildStateSnapshot();
      }
    }
    exposeWindowHandle() {
      window.game = {
        state: this.buildStateSnapshot(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.townScene.stepSimulation(dt);
          }
          this.syncWindowState();
        },
        pause: () => this.townScene.setPaused(true),
        resume: () => this.townScene.setPaused(false),
        startShift: () => this.startShift(),
        setModalIndex: (idx) => this.setModalIndex(idx),
        transmit: () => this.transmit()
      };
    }
  };
  document.fonts?.ready.finally(() => {
    new ModalRescueGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXR3V0loaS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEvbW9kYWxzLnRzIiwgIi4uL3NyYy9zY2VuZXMvVG93blNjZW5lLnRzIiwgIi4uL3NyYy91aS9Db25zb2xlVUkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IERpc3BhdGNoQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IE1PREFMUywgTU9EQUxfQllfSUQsIGJ1aWxkU2hpZnRTY2VuYXJpb3MgfSBmcm9tICcuL2RhdGEvbW9kYWxzJztcbmltcG9ydCB7IFRvd25TY2VuZSB9IGZyb20gJy4vc2NlbmVzL1Rvd25TY2VuZSc7XG5pbXBvcnQgeyBHYW1lU2NyZWVuLCBHYW1lU3RhdGVTbmFwc2hvdCwgT3V0Y29tZUtpbmQsIFNjZW5hcmlvLCBTaGlmdFN0YXRzIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBDb25zb2xlVUkgfSBmcm9tICcuL3VpL0NvbnNvbGVVSSc7XG5cbmNvbnN0IEJFU1RfU0NPUkVfS0VZID0gJ21vZGFsX3Jlc2N1ZV9kaWFsX2Jlc3Rfc2NvcmUnO1xuXG5jbGFzcyBNb2RhbFJlc2N1ZUdhbWUge1xuICBwcml2YXRlIHBoYXNlckdhbWU6IFBoYXNlci5HYW1lO1xuICBwcml2YXRlIHRvd25TY2VuZTogVG93blNjZW5lO1xuICBwcml2YXRlIHVpOiBDb25zb2xlVUk7XG4gIHByaXZhdGUgYXVkaW86IERpc3BhdGNoQXVkaW87XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHNjZW5hcmlvczogU2NlbmFyaW9bXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkSW5kZXggPSAzOyAvLyBTdGFydHMgYXQgQ0FOIGluIHRoZSBtaWRkbGVcbiAgcHJpdmF0ZSBsb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3b24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBwZW5kaW5nQWR2YW5jZVRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0R2FtZXBhZFN0aWNrRGlyID0gMDtcbiAgcHJpdmF0ZSBsYXN0R2FtZXBhZEFjdGlvbiA9IGZhbHNlO1xuXG4gIHByaXZhdGUgc3RhdHM6IFNoaWZ0U3RhdHMgPSB7XG4gICAgc2NvcmU6IDAsXG4gICAgYmVzdFNjb3JlOiAwLFxuICAgIHN0cmVhazogMCxcbiAgICBiZXN0U3RyZWFrOiAwLFxuICAgIHBhbmljOiAxMCxcbiAgICBzYWZldHk6IDEwMCxcbiAgICBjdXJyZW50SW5kZXg6IDAsXG4gICAgdG90YWxEaXNwYXRjaGVzOiAxMCxcbiAgICBleGFjdENvdW50OiAwLFxuICAgIG92ZXJDb3VudDogMCxcbiAgICB1bmRlckNvdW50OiAwLFxuICAgIHJlY29yZHM6IFtdLFxuICB9O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgRGlzcGF0Y2hBdWRpbygpO1xuICAgIHRoaXMudG93blNjZW5lID0gbmV3IFRvd25TY2VuZSgpO1xuXG4gICAgdGhpcy51aSA9IG5ldyBDb25zb2xlVUkoe1xuICAgICAgb25TdGFydFNoaWZ0OiAoKSA9PiB0aGlzLnN0YXJ0U2hpZnQoKSxcbiAgICAgIG9uRGlhbENoYW5nZTogKGlkeCkgPT4gdGhpcy5zZXRNb2RhbEluZGV4KGlkeCksXG4gICAgICBvblRyYW5zbWl0OiAoKSA9PiB0aGlzLnRyYW5zbWl0KCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpLFxuICAgIH0pO1xuICAgIHRoaXMudWkuc2V0TXV0ZWRWaXN1YWwodGhpcy5hdWRpby5pc011dGVkKCkpO1xuXG4gICAgdGhpcy5waGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzA5MTMxZicsXG4gICAgICByZW5kZXI6IHtcbiAgICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICB9LFxuICAgICAgc2NhbGU6IHtcbiAgICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW3RoaXMudG93blNjZW5lXSxcbiAgICB9KTtcblxuICAgIHRoaXMucGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYWRQZXJzaXN0ZW50QmVzdCgpO1xuICAgIHRoaXMuZXhwb3NlV2luZG93SGFuZGxlKCk7XG4gICAgdGhpcy5zdGFydEdhbWVwYWRMb29wKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGxvYWRQZXJzaXN0ZW50QmVzdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8bnVtYmVyPihCRVNUX1NDT1JFX0tFWSwgMCk7XG4gICAgICBpZiAoTnVtYmVyLmlzRmluaXRlKHNhdmVkKSAmJiBzYXZlZCA+IDApIHtcbiAgICAgICAgdGhpcy5zdGF0cy5iZXN0U2NvcmUgPSBzYXZlZDtcbiAgICAgICAgdGhpcy51aS5zZXRCZXN0U2NvcmUoc2F2ZWQpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gTm9uLWZhdGFsIGZhbGxiYWNrXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0YXJ0U2hpZnQoKTogdm9pZCB7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICBpZiAodGhpcy5wZW5kaW5nQWR2YW5jZVRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMucGVuZGluZ0FkdmFuY2VUaW1lcik7XG4gICAgICB0aGlzLnBlbmRpbmdBZHZhbmNlVGltZXIgPSBudWxsO1xuICAgIH1cblxuICAgIHRoaXMuc2NlbmFyaW9zID0gYnVpbGRTaGlmdFNjZW5hcmlvcygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubG9ja2VkID0gZmFsc2U7XG4gICAgdGhpcy53b24gPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRzID0ge1xuICAgICAgc2NvcmU6IDAsXG4gICAgICBiZXN0U2NvcmU6IHRoaXMuc3RhdHMuYmVzdFNjb3JlLFxuICAgICAgc3RyZWFrOiAwLFxuICAgICAgYmVzdFN0cmVhazogMCxcbiAgICAgIHBhbmljOiAxMCxcbiAgICAgIHNhZmV0eTogMTAwLFxuICAgICAgY3VycmVudEluZGV4OiAwLFxuICAgICAgdG90YWxEaXNwYXRjaGVzOiB0aGlzLnNjZW5hcmlvcy5sZW5ndGgsXG4gICAgICBleGFjdENvdW50OiAwLFxuICAgICAgb3ZlckNvdW50OiAwLFxuICAgICAgdW5kZXJDb3VudDogMCxcbiAgICAgIHJlY29yZHM6IFtdLFxuICAgIH07XG5cbiAgICB0aGlzLnRvd25TY2VuZS5yZXNldFRvd25WaXN1YWxzKCk7XG4gICAgdGhpcy51aS5zaG93UGxheWluZygpO1xuICAgIHRoaXMubG9hZEN1cnJlbnRTY2VuYXJpbygpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRDdXJyZW50U2NlbmFyaW8oKTogdm9pZCB7XG4gICAgY29uc3Qgc2NlbmFyaW8gPSB0aGlzLnNjZW5hcmlvc1t0aGlzLnN0YXRzLmN1cnJlbnRJbmRleF07XG4gICAgaWYgKCFzY2VuYXJpbykgcmV0dXJuO1xuXG4gICAgdGhpcy5sb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLnVpLnNldFRyYW5zbWl0RW5hYmxlZCh0cnVlKTtcbiAgICB0aGlzLnVpLnNldFNjZW5hcmlvKHNjZW5hcmlvKTtcbiAgICB0aGlzLnVpLnVwZGF0ZUh1ZCh0aGlzLnN0YXRzKTtcbiAgICB0aGlzLnRvd25TY2VuZS5zZXRTY2VuYXJpb1Zpc3VhbChzY2VuYXJpby5kaXN0cmljdCwgc2NlbmFyaW8uaGF6YXJkVmlzdWFsKTtcbiAgICB0aGlzLnRvd25TY2VuZS5zeW5jTWV0ZXJzKHRoaXMuc3RhdHMucGFuaWMsIHRoaXMuc3RhdHMuc2FmZXR5KTtcblxuICAgIC8vIFBvc2l0aW9uIHRoZSBkaWFsIHNsaWdodGx5IGF3YXkgZnJvbSB0aGUgYW5zd2VyIHNvIHBsYXllcnMgYWN0aXZlbHkgY2FsaWJyYXRlIGl0XG4gICAgY29uc3QgdGFyZ2V0SWR4ID0gTU9EQUxfQllfSURbc2NlbmFyaW8udGFyZ2V0TW9kYWxdLmluZGV4O1xuICAgIHRoaXMuc2VsZWN0ZWRJbmRleCA9IHRhcmdldElkeCA8PSAzID8gNSA6IDI7XG4gICAgdGhpcy51aS5zZXRTZWxlY3RlZEluZGV4KHRoaXMuc2VsZWN0ZWRJbmRleCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNb2RhbEluZGV4KGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihNT0RBTFMubGVuZ3RoIC0gMSwgTWF0aC5yb3VuZChpbmRleCkpKTtcbiAgICBpZiAoY2xhbXBlZCAhPT0gdGhpcy5zZWxlY3RlZEluZGV4KSB7XG4gICAgICB0aGlzLnNlbGVjdGVkSW5kZXggPSBjbGFtcGVkO1xuICAgICAgdGhpcy51aS5zZXRTZWxlY3RlZEluZGV4KGNsYW1wZWQpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5VGljayhjbGFtcGVkKTtcbiAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyYW5zbWl0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMubG9ja2VkKSByZXR1cm47XG4gICAgY29uc3Qgc2NlbmFyaW8gPSB0aGlzLnNjZW5hcmlvc1t0aGlzLnN0YXRzLmN1cnJlbnRJbmRleF07XG4gICAgaWYgKCFzY2VuYXJpbykgcmV0dXJuO1xuXG4gICAgdm9pZCB0aGlzLmF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICB0aGlzLmxvY2tlZCA9IHRydWU7XG4gICAgdGhpcy51aS5zZXRUcmFuc21pdEVuYWJsZWQoZmFsc2UpO1xuICAgIHRoaXMuYXVkaW8ucGxheVRyYW5zbWl0KCk7XG5cbiAgICBjb25zdCBjaG9zZW4gPSBNT0RBTFNbdGhpcy5zZWxlY3RlZEluZGV4XTtcbiAgICBjb25zdCB0YXJnZXQgPSBNT0RBTF9CWV9JRFtzY2VuYXJpby50YXJnZXRNb2RhbF07XG4gICAgY29uc3QgZGlmZiA9IGNob3Nlbi5pbmRleCAtIHRhcmdldC5pbmRleDtcblxuICAgIGxldCBvdXRjb21lOiBPdXRjb21lS2luZDtcbiAgICBsZXQgZmxhc2hNZXRlcjogJ3BhbmljJyB8ICdzYWZldHknIHwgdW5kZWZpbmVkO1xuXG4gICAgaWYgKGRpZmYgPT09IDApIHtcbiAgICAgIG91dGNvbWUgPSAnZXhhY3QnO1xuICAgICAgdGhpcy5zdGF0cy5leGFjdENvdW50ICs9IDE7XG4gICAgICB0aGlzLnN0YXRzLnN0cmVhayArPSAxO1xuICAgICAgdGhpcy5zdGF0cy5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5zdGF0cy5iZXN0U3RyZWFrLCB0aGlzLnN0YXRzLnN0cmVhayk7XG4gICAgICBjb25zdCBib251cyA9IDEwMCArIE1hdGgubWluKDUsIHRoaXMuc3RhdHMuc3RyZWFrIC0gMSkgKiAyNTtcbiAgICAgIHRoaXMuc3RhdHMuc2NvcmUgKz0gYm9udXM7XG4gICAgICB0aGlzLnN0YXRzLnBhbmljID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0cy5wYW5pYyAtIDgpO1xuICAgICAgdGhpcy5zdGF0cy5zYWZldHkgPSBNYXRoLm1pbigxMDAsIHRoaXMuc3RhdHMuc2FmZXR5ICsgNSk7XG5cbiAgICAgIHRoaXMudG93blNjZW5lLnRyaWdnZXJFeGFjdE1hdGNoKHNjZW5hcmlvLmRpc3RyaWN0KTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVN1Y2Nlc3MoKTtcbiAgICAgIHRoaXMudWkuc2hvd0ZlZWRiYWNrKCdleGFjdCcsIGBFeGFjdCBDYWxpYnJhdGlvbiAoKyR7Ym9udXN9IHB0cylgLCBzY2VuYXJpby5leHBsYW5hdGlvbik7XG4gICAgfSBlbHNlIGlmIChkaWZmID4gMCkge1xuICAgICAgb3V0Y29tZSA9ICdvdmVyJztcbiAgICAgIHRoaXMuc3RhdHMub3ZlckNvdW50ICs9IDE7XG4gICAgICB0aGlzLnN0YXRzLnN0cmVhayA9IDA7XG4gICAgICBjb25zdCBwYW5pY0dhaW4gPSBNYXRoLm1pbigzNiwgMTYgKyBkaWZmICogNSk7XG4gICAgICB0aGlzLnN0YXRzLnBhbmljID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YXRzLnBhbmljICsgcGFuaWNHYWluKTtcbiAgICAgIGZsYXNoTWV0ZXIgPSAncGFuaWMnO1xuXG4gICAgICB0aGlzLnRvd25TY2VuZS50cmlnZ2VyUGFuaWNDYXNjYWRlKHNjZW5hcmlvLmRpc3RyaWN0LCBkaWZmKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBhbmljKCk7XG4gICAgICB0aGlzLnVpLnNob3dGZWVkYmFjayhcbiAgICAgICAgJ292ZXInLFxuICAgICAgICBgT3Zlci1SZWFjdGlvbiEgXCIke2Nob3Nlbi5sYWJlbH1cIiBpcyB0b28gdXJnZW50IChOZWVkZWQgXCIke3RhcmdldC5sYWJlbH1cIikgXHUyMDIyIFBhbmljICske3BhbmljR2Fpbn0lYCxcbiAgICAgICAgc2NlbmFyaW8uZXhwbGFuYXRpb24sXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICBvdXRjb21lID0gJ3VuZGVyJztcbiAgICAgIHRoaXMuc3RhdHMudW5kZXJDb3VudCArPSAxO1xuICAgICAgdGhpcy5zdGF0cy5zdHJlYWsgPSAwO1xuICAgICAgY29uc3Qgc2V2ZXJpdHkgPSBNYXRoLmFicyhkaWZmKTtcbiAgICAgIGNvbnN0IHNhZmV0eURyb3AgPSBNYXRoLm1pbigzNiwgMTYgKyBzZXZlcml0eSAqIDUpO1xuICAgICAgdGhpcy5zdGF0cy5zYWZldHkgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRzLnNhZmV0eSAtIHNhZmV0eURyb3ApO1xuICAgICAgZmxhc2hNZXRlciA9ICdzYWZldHknO1xuXG4gICAgICB0aGlzLnRvd25TY2VuZS50cmlnZ2VySGF6YXJkRGFtYWdlKHNjZW5hcmlvLmRpc3RyaWN0LCBzZXZlcml0eSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlIYXphcmQoKTtcbiAgICAgIHRoaXMudWkuc2hvd0ZlZWRiYWNrKFxuICAgICAgICAndW5kZXInLFxuICAgICAgICBgVW5kZXItUmVhY3Rpb24hIFwiJHtjaG9zZW4ubGFiZWx9XCIgaXMgdG9vIG1pbGQgKE5lZWRlZCBcIiR7dGFyZ2V0LmxhYmVsfVwiKSBcdTIwMjIgU2FmZXR5IC0ke3NhZmV0eURyb3B9JWAsXG4gICAgICAgIHNjZW5hcmlvLmV4cGxhbmF0aW9uLFxuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLnN0YXRzLnJlY29yZHMucHVzaCh7XG4gICAgICBzY2VuYXJpbyxcbiAgICAgIGNob3Nlbk1vZGFsOiBjaG9zZW4uaWQsXG4gICAgICBvdXRjb21lLFxuICAgICAgZGlmZixcbiAgICB9KTtcblxuICAgIHRoaXMudG93blNjZW5lLnN5bmNNZXRlcnModGhpcy5zdGF0cy5wYW5pYywgdGhpcy5zdGF0cy5zYWZldHkpO1xuICAgIHRoaXMudWkudXBkYXRlSHVkKHRoaXMuc3RhdHMsIGZsYXNoTWV0ZXIpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG5cbiAgICAvLyBDaGVjayBmYWlsdXJlIG9yIG5leHQgZGlzcGF0Y2ggYWZ0ZXIgc2hvcnQgZHJhbWF0aWMgYmVhdFxuICAgIHRoaXMucGVuZGluZ0FkdmFuY2VUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMucGVuZGluZ0FkdmFuY2VUaW1lciA9IG51bGw7XG4gICAgICB0aGlzLmFkdmFuY2VTaGlmdCgpO1xuICAgIH0sIDExNTApO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlU2hpZnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdHMucGFuaWMgPj0gMTAwKSB7XG4gICAgICB0aGlzLmZpbmlzaFNoaWZ0KGZhbHNlLCAnVG93biBQYW5pYyBoaXQgMTAwJSEgR3JpZGxvY2sgYW5kIHNpcmVuIGNoYW9zIG92ZXJ3aGVsbWVkIHRoZSByb2Fkcy4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3RhdHMuc2FmZXR5IDw9IDApIHtcbiAgICAgIHRoaXMuZmluaXNoU2hpZnQoZmFsc2UsICdUb3duIFNhZmV0eSBkcm9wcGVkIHRvIDAlISBVbmNoZWNrZWQgaGF6YXJkcyBkYW1hZ2VkIHRoZSBkaXN0cmljdHMuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zdGF0cy5jdXJyZW50SW5kZXggKz0gMTtcbiAgICBpZiAodGhpcy5zdGF0cy5jdXJyZW50SW5kZXggPj0gdGhpcy5zdGF0cy50b3RhbERpc3BhdGNoZXMpIHtcbiAgICAgIHRoaXMuZmluaXNoU2hpZnQodHJ1ZSwgJycpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMubG9hZEN1cnJlbnRTY2VuYXJpbygpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hTaGlmdCh3b246IGJvb2xlYW4sIGZhaWxSZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLndvbiA9IHdvbjtcbiAgICB0aGlzLmxvY2tlZCA9IHRydWU7XG5cbiAgICBpZiAodGhpcy5zdGF0cy5zY29yZSA+IHRoaXMuc3RhdHMuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLnN0YXRzLmJlc3RTY29yZSA9IHRoaXMuc3RhdHMuc2NvcmU7XG4gICAgICB0aGlzLnVpLnNldEJlc3RTY29yZSh0aGlzLnN0YXRzLmJlc3RTY29yZSk7XG4gICAgICB2b2lkIHNhdmVTdGF0ZShCRVNUX1NDT1JFX0tFWSwgdGhpcy5zdGF0cy5iZXN0U2NvcmUpO1xuICAgIH1cblxuICAgIGlmICh3b24pIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUZhbmZhcmUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5SGF6YXJkKCk7XG4gICAgfVxuXG4gICAgdGhpcy51aS5zaG93U3VtbWFyeSh0aGlzLnN0YXRzLCB3b24sIGZhaWxSZWFzb24pO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0R2FtZXBhZExvb3AoKTogdm9pZCB7XG4gICAgY29uc3QgcG9sbCA9ICgpID0+IHtcbiAgICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgICAgaWYgKHBhZHMpIHtcbiAgICAgICAgZm9yIChjb25zdCBwYWQgb2YgcGFkcykge1xuICAgICAgICAgIGlmICghcGFkKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBheGlzWCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgICAgICAgY29uc3QgZExlZnQgPSBwYWQuYnV0dG9uc1sxNF0/LnByZXNzZWQ7XG4gICAgICAgICAgY29uc3QgZFJpZ2h0ID0gcGFkLmJ1dHRvbnNbMTVdPy5wcmVzc2VkO1xuICAgICAgICAgIGNvbnN0IGRpciA9IGRMZWZ0IHx8IGF4aXNYIDwgLTAuNSA/IC0xIDogZFJpZ2h0IHx8IGF4aXNYID4gMC41ID8gMSA6IDA7XG4gICAgICAgICAgaWYgKGRpciAhPT0gMCAmJiBkaXIgIT09IHRoaXMubGFzdEdhbWVwYWRTdGlja0Rpcikge1xuICAgICAgICAgICAgdGhpcy5zZXRNb2RhbEluZGV4KHRoaXMuc2VsZWN0ZWRJbmRleCArIGRpcik7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMubGFzdEdhbWVwYWRTdGlja0RpciA9IGRpcjtcblxuICAgICAgICAgIGNvbnN0IGFjdGlvblByZXNzZWQgPSBCb29sZWFuKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkIHx8IHBhZC5idXR0b25zWzldPy5wcmVzc2VkKTtcbiAgICAgICAgICBpZiAoYWN0aW9uUHJlc3NlZCAmJiAhdGhpcy5sYXN0R2FtZXBhZEFjdGlvbikge1xuICAgICAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMudHJhbnNtaXQoKTtcbiAgICAgICAgICAgIGVsc2UgdGhpcy5zdGFydFNoaWZ0KCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMubGFzdEdhbWVwYWRBY3Rpb24gPSBhY3Rpb25QcmVzc2VkO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUocG9sbCk7XG4gICAgfTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUocG9sbCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3Qgc2NlbmFyaW8gPSB0aGlzLnNjZW5hcmlvc1t0aGlzLnN0YXRzLmN1cnJlbnRJbmRleF0gPz8gbnVsbDtcbiAgICBjb25zdCBmb2N1cyA9IHRoaXMudG93blNjZW5lPy5zY2VuZT8uaXNBY3RpdmU/LigpXG4gICAgICA/IHRoaXMudG93blNjZW5lLmdldEZvY3VzUG9pbnQoKVxuICAgICAgOiB7IHg6IDQ4MCwgeTogMjYwIH07XG5cbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnN0YXRzLnNjb3JlLFxuICAgICAgYmVzdFNjb3JlOiB0aGlzLnN0YXRzLmJlc3RTY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNYXRoLmNlaWwodGhpcy5zdGF0cy5zYWZldHkgLyAyNSkpLFxuICAgICAgcGFuaWM6IHRoaXMuc3RhdHMucGFuaWMsXG4gICAgICBzYWZldHk6IHRoaXMuc3RhdHMuc2FmZXR5LFxuICAgICAgc3RyZWFrOiB0aGlzLnN0YXRzLnN0cmVhayxcbiAgICAgIGRpc3BhdGNoSW5kZXg6IHRoaXMuc3RhdHMuY3VycmVudEluZGV4LFxuICAgICAgdG90YWxEaXNwYXRjaGVzOiB0aGlzLnN0YXRzLnRvdGFsRGlzcGF0Y2hlcyxcbiAgICAgIHNlbGVjdGVkTW9kYWw6IE1PREFMU1t0aGlzLnNlbGVjdGVkSW5kZXhdLmlkLFxuICAgICAgc2VsZWN0ZWRJbmRleDogdGhpcy5zZWxlY3RlZEluZGV4LFxuICAgICAgdGFyZ2V0TW9kYWw6IHNjZW5hcmlvID8gc2NlbmFyaW8udGFyZ2V0TW9kYWwgOiBudWxsLFxuICAgICAgYWN0aXZlRGlzdHJpY3Q6IHNjZW5hcmlvID8gc2NlbmFyaW8uZGlzdHJpY3QgOiBudWxsLFxuICAgICAgd29uOiB0aGlzLndvbixcbiAgICAgIHBsYXllcjogeyB4OiBNYXRoLnJvdW5kKGZvY3VzLngpLCB5OiBNYXRoLnJvdW5kKGZvY3VzLnkpIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSB0aGlzLmJ1aWxkU3RhdGVTbmFwc2hvdCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHRoaXMuYnVpbGRTdGF0ZVNuYXBzaG90KCksXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy50b3duU2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHRoaXMudG93blNjZW5lLnNldFBhdXNlZCh0cnVlKSxcbiAgICAgIHJlc3VtZTogKCkgPT4gdGhpcy50b3duU2NlbmUuc2V0UGF1c2VkKGZhbHNlKSxcbiAgICAgIHN0YXJ0U2hpZnQ6ICgpID0+IHRoaXMuc3RhcnRTaGlmdCgpLFxuICAgICAgc2V0TW9kYWxJbmRleDogKGlkeDogbnVtYmVyKSA9PiB0aGlzLnNldE1vZGFsSW5kZXgoaWR4KSxcbiAgICAgIHRyYW5zbWl0OiAoKSA9PiB0aGlzLnRyYW5zbWl0KCksXG4gICAgfTtcbiAgfVxufVxuXG5kb2N1bWVudC5mb250cz8ucmVhZHkuZmluYWxseSgoKSA9PiB7XG4gIG5ldyBNb2RhbFJlc2N1ZUdhbWUoKTtcbn0pO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIERpc3BhdGNoQXVkaW8ge1xuICBwcml2YXRlIHJlYWRvbmx5IG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yOCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnbW9kYWxfcmVzY3VlX2RpYWxfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiAzNSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXRBbmRVbmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCkge1xuICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgYXdhaXQgdGhpcy5tZ3IubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fY29tbWFuZC5tcDMnLFxuICAgICAgICB0aWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF90aWNrLndhdicsXG4gICAgICAgIHRyYW5zbWl0OiAnYXNzZXRzL2F1ZGlvL3NmeF90cmFuc21pdC53YXYnLFxuICAgICAgICBzdWNjZXNzOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdWNjZXNzLndhdicsXG4gICAgICAgIHBhbmljOiAnYXNzZXRzL2F1ZGlvL3NmeF9wYW5pYy53YXYnLFxuICAgICAgICBoYXphcmQ6ICdhc3NldHMvYXVkaW8vc2Z4X2hhemFyZC53YXYnLFxuICAgICAgICBmYW5mYXJlOiAnYXNzZXRzL2F1ZGlvL3NmeF9mYW5mYXJlLndhdicsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA0MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheVRpY2soc3RlcEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBQaXRjaCBnZW50bHkgcmlzZXMgZnJvbSBsb3cgY2VydGFpbnR5IChtaWdodCkgdG8gaGlnaCB1cmdlbmN5IChtdXN0KVxuICAgIGNvbnN0IHJhdGUgPSAwLjg0ICsgc3RlcEluZGV4ICogMC4wNTU7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgndGljaycsIHsgdm9sdW1lOiAwLjQ1LCByYXRlLCBtaW5HYXBNczogMjggfSk7XG4gIH1cblxuICBwbGF5VHJhbnNtaXQoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgndHJhbnNtaXQnLCB7IHZvbHVtZTogMC42NSwgbWluR2FwTXM6IDYwIH0pO1xuICB9XG5cbiAgcGxheVN1Y2Nlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc3VjY2VzcycsIHsgdm9sdW1lOiAwLjcyLCBtaW5HYXBNczogODAgfSk7XG4gIH1cblxuICBwbGF5UGFuaWMoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgncGFuaWMnLCB7IHZvbHVtZTogMC43MiwgbWluR2FwTXM6IDEyMCB9KTtcbiAgfVxuXG4gIHBsYXlIYXphcmQoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnaGF6YXJkJywgeyB2b2x1bWU6IDAuNzUsIG1pbkdhcE1zOiAxMjAgfSk7XG4gIH1cblxuICBwbGF5RmFuZmFyZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdmYW5mYXJlJywgeyB2b2x1bWU6IDAuNzUsIG1pbkdhcE1zOiAyMDAgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5leHQgPSAhdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICAgIHRoaXMubWdyLnNldE11dGVkKG5leHQpO1xuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgRGlzdHJpY3REZWYsIERpc3RyaWN0SWQsIE1vZGFsRGVmLCBNb2RhbElkLCBTY2VuYXJpbyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IE1PREFMUzogcmVhZG9ubHkgTW9kYWxEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnbWlnaHQnLFxuICAgIGluZGV4OiAwLFxuICAgIGxhYmVsOiAnTUlHSFQnLFxuICAgIHNob3J0VGFnOiAnU2xpZ2h0IENoYW5jZScsXG4gICAgbWVhbmluZzogJ01JR0hUIFx1MjAxNCBMb3cgcG9zc2liaWxpdHkgb3IgdW5jZXJ0YWluIGNoYW5jZSAoMTVcdTIwMTMzMCUpJyxcbiAgICBjb2xvcjogJyM2NGI1ZjYnLFxuICAgIGhleDogMHg2NGI1ZjYsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21heScsXG4gICAgaW5kZXg6IDEsXG4gICAgbGFiZWw6ICdNQVknLFxuICAgIHNob3J0VGFnOiAnUGVybWlzc2lvbicsXG4gICAgbWVhbmluZzogJ01BWSBcdTIwMTQgUG9saXRlIHBlcm1pc3Npb24gb3Igb2ZmaWNpYWwgYWxsb3dhbmNlJyxcbiAgICBjb2xvcjogJyMyNmM2ZGEnLFxuICAgIGhleDogMHgyNmM2ZGEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvdWxkJyxcbiAgICBpbmRleDogMixcbiAgICBsYWJlbDogJ0NPVUxEJyxcbiAgICBzaG9ydFRhZzogJ1N1Z2dlc3Rpb24nLFxuICAgIG1lYW5pbmc6ICdDT1VMRCBcdTIwMTQgSGVscGZ1bCBvcHRpb24gb3IgcG9saXRlIHN1Z2dlc3Rpb24nLFxuICAgIGNvbG9yOiAnIzAwZTVmZicsXG4gICAgaGV4OiAweDAwZTVmZixcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FuJyxcbiAgICBpbmRleDogMyxcbiAgICBsYWJlbDogJ0NBTicsXG4gICAgc2hvcnRUYWc6ICdBYmlsaXR5JyxcbiAgICBtZWFuaW5nOiAnQ0FOIFx1MjAxNCBDbGVhciBhYmlsaXR5IG9yIG9wZW4gcm91dGUgcmlnaHQgbm93JyxcbiAgICBjb2xvcjogJyMyNmU4OWInLFxuICAgIGhleDogMHgyNmU4OWIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Nob3VsZCcsXG4gICAgaW5kZXg6IDQsXG4gICAgbGFiZWw6ICdTSE9VTEQnLFxuICAgIHNob3J0VGFnOiAnQWR2aWNlJyxcbiAgICBtZWFuaW5nOiAnU0hPVUxEIFx1MjAxNCBTdHJvbmcgc2FmZXR5IGFkdmljZSBvciByZWNvbW1lbmRhdGlvbicsXG4gICAgY29sb3I6ICcjZDRlMTU3JyxcbiAgICBoZXg6IDB4ZDRlMTU3LFxuICB9LFxuICB7XG4gICAgaWQ6ICd3b3VsZCcsXG4gICAgaW5kZXg6IDUsXG4gICAgbGFiZWw6ICdXT1VMRCcsXG4gICAgc2hvcnRUYWc6ICdDb25kaXRpb25hbCcsXG4gICAgbWVhbmluZzogJ1dPVUxEIFx1MjAxNCBFeHBlY3RlZCByZXN1bHQgaW4gYW4gXCJpZlwiIHNpdHVhdGlvbicsXG4gICAgY29sb3I6ICcjZmZjYTI4JyxcbiAgICBoZXg6IDB4ZmZjYTI4LFxuICB9LFxuICB7XG4gICAgaWQ6ICd3aWxsJyxcbiAgICBpbmRleDogNixcbiAgICBsYWJlbDogJ1dJTEwnLFxuICAgIHNob3J0VGFnOiAnQ2VydGFpbiBGdXR1cmUnLFxuICAgIG1lYW5pbmc6ICdXSUxMIFx1MjAxNCBEZWZpbml0ZSBmdXR1cmUgZXZlbnQgd2l0aCBoaWdoIGNlcnRhaW50eScsXG4gICAgY29sb3I6ICcjZmY4YTNkJyxcbiAgICBoZXg6IDB4ZmY4YTNkLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtdXN0JyxcbiAgICBpbmRleDogNyxcbiAgICBsYWJlbDogJ01VU1QnLFxuICAgIHNob3J0VGFnOiAnTWFuZGF0b3J5JyxcbiAgICBtZWFuaW5nOiAnTVVTVCBcdTIwMTQgQWJzb2x1dGUgbmVjZXNzaXR5IG9yIHVyZ2VudCBzYWZldHkgY29tbWFuZCcsXG4gICAgY29sb3I6ICcjZmYzZDU3JyxcbiAgICBoZXg6IDB4ZmYzZDU3LFxuICB9LFxuXSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IE1PREFMX0JZX0lEOiBSZWNvcmQ8TW9kYWxJZCwgTW9kYWxEZWY+ID0gT2JqZWN0LmZyb21FbnRyaWVzKFxuICBNT0RBTFMubWFwKChtKSA9PiBbbS5pZCwgbV0pLFxuKSBhcyBSZWNvcmQ8TW9kYWxJZCwgTW9kYWxEZWY+O1xuXG5leHBvcnQgY29uc3QgRElTVFJJQ1RTOiBSZWNvcmQ8RGlzdHJpY3RJZCwgRGlzdHJpY3REZWY+ID0ge1xuICBvYWtfYnJpZGdlOiB7IGlkOiAnb2FrX2JyaWRnZScsIG5hbWU6ICdPQUsgQlJJREdFJywgbng6IDAuMzc1LCBueTogMC40OTUgfSxcbiAgcGluZV9wYXJrOiB7IGlkOiAncGluZV9wYXJrJywgbmFtZTogJ1BJTkUgUEFSSycsIG54OiAwLjIxLCBueTogMC4yMiB9LFxuICBoYXJib3JfcGllcjogeyBpZDogJ2hhcmJvcl9waWVyJywgbmFtZTogJ0hBUkJPUiBQSUVSJywgbng6IDAuMjAsIG55OiAwLjgwIH0sXG4gIGNpdmljX3NoZWx0ZXI6IHsgaWQ6ICdjaXZpY19zaGVsdGVyJywgbmFtZTogJ0NJVklDIFNIRUxURVInLCBueDogMC44MSwgbnk6IDAuMjEgfSxcbiAgbWFya2V0X3NxdWFyZTogeyBpZDogJ21hcmtldF9zcXVhcmUnLCBuYW1lOiAnTUFSS0VUIFNRVUFSRScsIG54OiAwLjgzLCBueTogMC43NCB9LFxufTtcblxuLyoqXG4gKiAxNiBHcmFkZSA0LTUgY2l2aWMtY29tbWFuZCBzY2VuYXJpb3MgKDIgcGVyIG1vZGFsIHZlcmIpIHdpdGggdW5hbWJpZ3VvdXMgY2x1ZXMuXG4gKi9cbmV4cG9ydCBjb25zdCBTQ0VOQVJJT19QT09MOiByZWFkb25seSBTY2VuYXJpb1tdID0gW1xuICAvLyBNSUdIVCAoaW5kZXggMCkgLSBzbGlnaHQgY2hhbmNlIC8gbG93IHBvc3NpYmlsaXR5XG4gIHtcbiAgICBpZDogJ21pZ2h0X2RyaXp6bGUnLFxuICAgIGRpc3RyaWN0OiAncGluZV9wYXJrJyxcbiAgICBjYXRlZ29yeTogJ1dFQVRIRVInLFxuICAgIGNsdWVUYWc6ICcyMCUgQ0hBTkNFJyxcbiAgICBicmllZmluZzogJ1JhZGFyIHNob3dzIHRoaW4gY2xvdWRzIHdlc3Qgb2YgUGluZSBQYXJrIHdpdGggb25seSBhIDIwJSBjaGFuY2Ugb2YgbGlnaHQgZHJpenpsZS4nLFxuICAgIHRlbXBsYXRlQmVmb3JlOiAnTGlnaHQgc2hvd2VycyAnLFxuICAgIHRlbXBsYXRlQWZ0ZXI6ICcgcGFzcyBvdmVyIFBpbmUgUGFyayB0aGlzIGFmdGVybm9vbi4nLFxuICAgIHRhcmdldE1vZGFsOiAnbWlnaHQnLFxuICAgIGhhemFyZFZpc3VhbDogJ3JhaW4nLFxuICAgIGV4cGxhbmF0aW9uOiAnVXNlIFwibWlnaHRcIiBmb3IgYSBzbWFsbCwgdW5jZXJ0YWluIGNoYW5jZSBsaWtlIGEgMjAlIGRyaXp6bGUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWlnaHRfZm9nJyxcbiAgICBkaXN0cmljdDogJ2hhcmJvcl9waWVyJyxcbiAgICBjYXRlZ29yeTogJ1dFQVRIRVInLFxuICAgIGNsdWVUYWc6ICdMT1cgUE9TU0lCSUxJVFknLFxuICAgIGJyaWVmaW5nOiAnQ29vbCBzZWEgYWlyIGlzIGRyaWZ0aW5nIG5lYXIgSGFyYm9yIFBpZXI7IGEgdGhpbiBwYXRjaCBvZiBtaXN0IGlzIGJhcmVseSBwb3NzaWJsZS4nLFxuICAgIHRlbXBsYXRlQmVmb3JlOiAnQSBsaWdodCBtaXN0ICcsXG4gICAgdGVtcGxhdGVBZnRlcjogJyBmb3JtIGFsb25nIEhhcmJvciBQaWVyIG5lYXIgc3Vuc2V0LicsXG4gICAgdGFyZ2V0TW9kYWw6ICdtaWdodCcsXG4gICAgaGF6YXJkVmlzdWFsOiAnZm9nJyxcbiAgICBleHBsYW5hdGlvbjogJ1VzZSBcIm1pZ2h0XCIgd2hlbiBhbiBldmVudCBpcyBvbmx5IGEgc2xpZ2h0IHBvc3NpYmlsaXR5LicsXG4gIH0sXG5cbiAgLy8gTUFZIChpbmRleCAxKSAtIHBvbGl0ZSBwZXJtaXNzaW9uXG4gIHtcbiAgICBpZDogJ21heV9zaGVsdGVyJyxcbiAgICBkaXN0cmljdDogJ2NpdmljX3NoZWx0ZXInLFxuICAgIGNhdGVnb3J5OiAnU0hFTFRFUicsXG4gICAgY2x1ZVRhZzogJ09GRklDSUFMIFBFUk1JU1NJT04nLFxuICAgIGJyaWVmaW5nOiAnTmVpZ2hib3JzIHdpdGggbGVhc2hlZCBwZXRzIGFyZSBhc2tpbmcgaWYgdGhleSBhcmUgb2ZmaWNpYWxseSBhbGxvd2VkIGluc2lkZSBDaXZpYyBTaGVsdGVyLicsXG4gICAgdGVtcGxhdGVCZWZvcmU6ICdGYW1pbGllcyB3aXRoIGxlYXNoZWQgcGV0cyAnLFxuICAgIHRlbXBsYXRlQWZ0ZXI6ICcgZW50ZXIgQ2l2aWMgU2hlbHRlciBub3cuJyxcbiAgICB0YXJnZXRNb2RhbDogJ21heScsXG4gICAgaGF6YXJkVmlzdWFsOiAnc2hlbHRlcicsXG4gICAgZXhwbGFuYXRpb246ICdVc2UgXCJtYXlcIiB0byBncmFudCBvZmZpY2lhbCBvciBwb2xpdGUgcGVybWlzc2lvbi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtYXlfcGFyaycsXG4gICAgZGlzdHJpY3Q6ICdwaW5lX3BhcmsnLFxuICAgIGNhdGVnb3J5OiAnU0FGRVRZJyxcbiAgICBjbHVlVGFnOiAnR1JBTlQgUEVSTUlTU0lPTicsXG4gICAgYnJpZWZpbmc6ICdQYXJrIHJhbmdlcnMgY2xlYXJlZCB0aGUgbm9ydGggdHJhaWwgYW5kIGFyZSBhbGxvd2luZyBoaWtlcnMgYmFjayBvbnRvIHRoZSBwYXZlZCBwYXRoLicsXG4gICAgdGVtcGxhdGVCZWZvcmU6ICdWaXNpdG9ycyAnLFxuICAgIHRlbXBsYXRlQWZ0ZXI6ICcgbm93IGVudGVyIHRoZSBub3J0aCB0cmFpbCBhdCBQaW5lIFBhcmsuJyxcbiAgICB0YXJnZXRNb2RhbDogJ21heScsXG4gICAgaGF6YXJkVmlzdWFsOiAnc2hlbHRlcicsXG4gICAgZXhwbGFuYXRpb246ICdVc2UgXCJtYXlcIiB3aGVuIGdpdmluZyBvZmZpY2lhbCBwZXJtaXNzaW9uIHRvIGVudGVyIGFuIGFyZWEuJyxcbiAgfSxcblxuICAvLyBDT1VMRCAoaW5kZXggMikgLSBwb2xpdGUgc3VnZ2VzdGlvbiAvIGFsdGVybmF0aXZlIG9wdGlvblxuICB7XG4gICAgaWQ6ICdjb3VsZF9kZXRvdXInLFxuICAgIGRpc3RyaWN0OiAnbWFya2V0X3NxdWFyZScsXG4gICAgY2F0ZWdvcnk6ICdUUkFGRklDJyxcbiAgICBjbHVlVGFnOiAnSEVMUEZVTCBPUFRJT04nLFxuICAgIGJyaWVmaW5nOiAnRGVsaXZlcnkgdmFucyBhcmUgc2xvd2luZyBNYWluIEF2ZS4gVGFraW5nIEVhc3QgTGFuZSBpcyBvbmUgaGVscGZ1bCBvcHRpb25hbCByb3V0ZS4nLFxuICAgIHRlbXBsYXRlQmVmb3JlOiAnRHJpdmVycyAnLFxuICAgIHRlbXBsYXRlQWZ0ZXI6ICcgdGFrZSBFYXN0IExhbmUgdG8gc2tpcCB0aGUgTWFya2V0IFNxdWFyZSBzbG93ZG93bi4nLFxuICAgIHRhcmdldE1vZGFsOiAnY291bGQnLFxuICAgIGhhemFyZFZpc3VhbDogJ3RyYWZmaWMnLFxuICAgIGV4cGxhbmF0aW9uOiAnVXNlIFwiY291bGRcIiB0byBvZmZlciBhIGhlbHBmdWwgb3B0aW9uIG9yIHBvbGl0ZSBzdWdnZXN0aW9uLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvdWxkX2NhcnBvb2wnLFxuICAgIGRpc3RyaWN0OiAnY2l2aWNfc2hlbHRlcicsXG4gICAgY2F0ZWdvcnk6ICdUUkFGRklDJyxcbiAgICBjbHVlVGFnOiAnU1VHR0VTVElPTicsXG4gICAgYnJpZWZpbmc6ICdQYXJraW5nIGlzIGZpbGxpbmcgdXAgbmVhciBDaXZpYyBTaGVsdGVyLiBTaGFyaW5nIHJpZGVzIGlzIGEgc21hcnQgb3B0aW9uYWwgaWRlYS4nLFxuICAgIHRlbXBsYXRlQmVmb3JlOiAnTmVpZ2hib3JzICcsXG4gICAgdGVtcGxhdGVBZnRlcjogJyBjYXJwb29sIHRvIHNhdmUgcGFya2luZyBzcGFjZSBhdCBDaXZpYyBTaGVsdGVyLicsXG4gICAgdGFyZ2V0TW9kYWw6ICdjb3VsZCcsXG4gICAgaGF6YXJkVmlzdWFsOiAndHJhZmZpYycsXG4gICAgZXhwbGFuYXRpb246ICdVc2UgXCJjb3VsZFwiIHRvIHN1Z2dlc3QgYSBwb3NzaWJsZSBvcHRpb24gd2l0aG91dCBtYWtpbmcgaXQgYSBydWxlLicsXG4gIH0sXG5cbiAgLy8gQ0FOIChpbmRleCAzKSAtIHByZXNlbnQgYWJpbGl0eSAvIG9wZW4gY2FwYWNpdHlcbiAge1xuICAgIGlkOiAnY2FuX2JyaWRnZScsXG4gICAgZGlzdHJpY3Q6ICdvYWtfYnJpZGdlJyxcbiAgICBjYXRlZ29yeTogJ1RSQUZGSUMnLFxuICAgIGNsdWVUYWc6ICdBQklMSVRZIC8gT1BFTicsXG4gICAgYnJpZWZpbmc6ICdFbmdpbmVlcnMgZmluaXNoZWQgaW5zcGVjdGluZyBPYWsgQnJpZGdlLiBCb3RoIGxhbmVzIGFyZSBzdHVyZHkgYW5kIGFibGUgdG8gY2FycnkgYnVzZXMuJyxcbiAgICB0ZW1wbGF0ZUJlZm9yZTogJ0NpdHkgYnVzZXMgJyxcbiAgICB0ZW1wbGF0ZUFmdGVyOiAnIGNyb3NzIE9hayBCcmlkZ2Ugc2FmZWx5IGFnYWluLicsXG4gICAgdGFyZ2V0TW9kYWw6ICdjYW4nLFxuICAgIGhhemFyZFZpc3VhbDogJ3RyYWZmaWMnLFxuICAgIGV4cGxhbmF0aW9uOiAnVXNlIFwiY2FuXCIgdG8gc2hvdyBwcmVzZW50IGFiaWxpdHkgb3IgdGhhdCBzb21ldGhpbmcgaXMgcGh5c2ljYWxseSBhYmxlIHRvIGhhcHBlbi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYW5fY2hhcmdlJyxcbiAgICBkaXN0cmljdDogJ2NpdmljX3NoZWx0ZXInLFxuICAgIGNhdGVnb3J5OiAnVVRJTElUWScsXG4gICAgY2x1ZVRhZzogJ0NBUEFCSUxJVFknLFxuICAgIGJyaWVmaW5nOiAnVGhlIGJhY2t1cCBzb2xhciBiYW5rIGF0IENpdmljIFNoZWx0ZXIgaXMgb25saW5lIGFuZCBhYmxlIHRvIGNoYXJnZSAyMDAgcGhvbmVzIGF0IG9uY2UuJyxcbiAgICB0ZW1wbGF0ZUJlZm9yZTogJ1Jlc2lkZW50cyAnLFxuICAgIHRlbXBsYXRlQWZ0ZXI6ICcgY2hhcmdlIGVtZXJnZW5jeSByYWRpb3MgYXQgQ2l2aWMgU2hlbHRlciByaWdodCBub3cuJyxcbiAgICB0YXJnZXRNb2RhbDogJ2NhbicsXG4gICAgaGF6YXJkVmlzdWFsOiAnc2hlbHRlcicsXG4gICAgZXhwbGFuYXRpb246ICdVc2UgXCJjYW5cIiB0byBzdGF0ZSB3aGF0IHBlb3BsZSBhcmUgYWJsZSB0byBkbyByaWdodCBub3cuJyxcbiAgfSxcblxuICAvLyBTSE9VTEQgKGluZGV4IDQpIC0gc3Ryb25nIGFkdmljZSAvIHJlY29tbWVuZGF0aW9uXG4gIHtcbiAgICBpZDogJ3Nob3VsZF9zaWducycsXG4gICAgZGlzdHJpY3Q6ICdtYXJrZXRfc3F1YXJlJyxcbiAgICBjYXRlZ29yeTogJ1dFQVRIRVInLFxuICAgIGNsdWVUYWc6ICdTVFJPTkcgQURWSUNFJyxcbiAgICBicmllZmluZzogJ0d1c3R5IHdpbmRzIGFyZSBwaWNraW5nIHVwIGluIE1hcmtldCBTcXVhcmUuIFNlY3VyaW5nIHBhdGlvIHVtYnJlbGxhcyBpcyBzdHJvbmdseSBhZHZpc2VkLicsXG4gICAgdGVtcGxhdGVCZWZvcmU6ICdTaG9wa2VlcGVycyAnLFxuICAgIHRlbXBsYXRlQWZ0ZXI6ICcgdGllIGRvd24gb3V0ZG9vciBzaWducyBpbiBNYXJrZXQgU3F1YXJlLicsXG4gICAgdGFyZ2V0TW9kYWw6ICdzaG91bGQnLFxuICAgIGhhemFyZFZpc3VhbDogJ3dpbmQnLFxuICAgIGV4cGxhbmF0aW9uOiAnVXNlIFwic2hvdWxkXCIgdG8gZ2l2ZSBzdHJvbmcgc2FmZXR5IGFkdmljZSBvciBhIHdpc2UgcmVjb21tZW5kYXRpb24uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2hvdWxkX2NvYXRzJyxcbiAgICBkaXN0cmljdDogJ3BpbmVfcGFyaycsXG4gICAgY2F0ZWdvcnk6ICdXRUFUSEVSJyxcbiAgICBjbHVlVGFnOiAnUkVDT01NRU5EQVRJT04nLFxuICAgIGJyaWVmaW5nOiAnVGVtcGVyYXR1cmVzIGF0IFBpbmUgUGFyayBhcmUgZHJvcHBpbmcgZmFzdC4gV2VhcmluZyBhIHdhcm0gamFja2V0IGlzIHJlY29tbWVuZGVkLicsXG4gICAgdGVtcGxhdGVCZWZvcmU6ICdFdmVuaW5nIHdhbGtlcnMgJyxcbiAgICB0ZW1wbGF0ZUFmdGVyOiAnIGJyaW5nIGEgd2FybSBqYWNrZXQgdG8gUGluZSBQYXJrLicsXG4gICAgdGFyZ2V0TW9kYWw6ICdzaG91bGQnLFxuICAgIGhhemFyZFZpc3VhbDogJ3dpbmQnLFxuICAgIGV4cGxhbmF0aW9uOiAnVXNlIFwic2hvdWxkXCIgd2hlbiByZWNvbW1lbmRpbmcgYSBzbWFydCBwcmVjYXV0aW9uLicsXG4gIH0sXG5cbiAgLy8gV09VTEQgKGluZGV4IDUpIC0gY29uZGl0aW9uYWwgcmVzdWx0IChcImlmLi4uXCIpXG4gIHtcbiAgICBpZDogJ3dvdWxkX2RlbGF5JyxcbiAgICBkaXN0cmljdDogJ29ha19icmlkZ2UnLFxuICAgIGNhdGVnb3J5OiAnVFJBRkZJQycsXG4gICAgY2x1ZVRhZzogJ0lGLUNPTkRJVElPTicsXG4gICAgYnJpZWZpbmc6ICdUcmFmZmljIG1vZGVsIGNoZWNrOiBpZiBhIHN0YWxsIGhhcHBlbnMgb24gT2FrIEJyaWRnZSwgZXZlbmluZyBidXNlcyBhcmUgZXhwZWN0ZWQgdG8gcnVuIGxhdGUuJyxcbiAgICB0ZW1wbGF0ZUJlZm9yZTogJ0lmIGEgbGFuZSBjbG9zZXMsIGJ1c2VzICcsXG4gICAgdGVtcGxhdGVBZnRlcjogJyBiZSBkZWxheWVkIGJ5IGZpZnRlZW4gbWludXRlcy4nLFxuICAgIHRhcmdldE1vZGFsOiAnd291bGQnLFxuICAgIGhhemFyZFZpc3VhbDogJ3RyYWZmaWMnLFxuICAgIGV4cGxhbmF0aW9uOiAnVXNlIFwid291bGRcIiB0byBkZXNjcmliZSBhbiBleHBlY3RlZCByZXN1bHQgaW4gYW4gXCJpZlwiIGNvbmRpdGlvbi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICd3b3VsZF9oZWxwJyxcbiAgICBkaXN0cmljdDogJ2hhcmJvcl9waWVyJyxcbiAgICBjYXRlZ29yeTogJ1NBRkVUWScsXG4gICAgY2x1ZVRhZzogJ0NPTkRJVElPTkFMJyxcbiAgICBicmllZmluZzogJ0hhcmJvciBjcmV3IHJlcG9ydDogbW92aW5nIHNtYWxsIGJvYXRzIGlubGFuZCBub3cgaWYgdGhlIHRpZGUgcmlzZXMgaXMgZXhwZWN0ZWQgdG8gcHJldmVudCBkYW1hZ2UuJyxcbiAgICB0ZW1wbGF0ZUJlZm9yZTogJ0lmIHRoZSB0aWRlIHN1cmdlcywgZXh0cmEgcm9wZXMgJyxcbiAgICB0ZW1wbGF0ZUFmdGVyOiAnIGtlZXAgSGFyYm9yIFBpZXIgYm9hdHMgc3RlYWR5LicsXG4gICAgdGFyZ2V0TW9kYWw6ICd3b3VsZCcsXG4gICAgaGF6YXJkVmlzdWFsOiAnZmxvb2QnLFxuICAgIGV4cGxhbmF0aW9uOiAnVXNlIFwid291bGRcIiBmb3IgYSBjb25kaXRpb25hbCBvdXRjb21lIGxpbmtlZCB0byBhbiBcImlmXCIgY2xhdXNlLicsXG4gIH0sXG5cbiAgLy8gV0lMTCAoaW5kZXggNikgLSBkZWZpbml0ZSBmdXR1cmUgZXZlbnQgLyAxMDAlIHNjaGVkdWxlZFxuICB7XG4gICAgaWQ6ICd3aWxsX3NpcmVuJyxcbiAgICBkaXN0cmljdDogJ21hcmtldF9zcXVhcmUnLFxuICAgIGNhdGVnb3J5OiAnVVRJTElUWScsXG4gICAgY2x1ZVRhZzogJ0NFUlRBSU4gRlVUVVJFJyxcbiAgICBicmllZmluZzogJ1NjaGVkdWxlZCBidWxsZXRpbjogdGhlIHN0b3JtIGZyb250IGlzIDEwMCUgbG9ja2VkIGluIGFuZCByZWFjaGVzIE1hcmtldCBTcXVhcmUgYXQgNjowMCBQTS4nLFxuICAgIHRlbXBsYXRlQmVmb3JlOiAnSGVhdnkgcmFpbiAnLFxuICAgIHRlbXBsYXRlQWZ0ZXI6ICcgYXJyaXZlIGluIE1hcmtldCBTcXVhcmUgYXQgNjowMCBQTSBzaGFycC4nLFxuICAgIHRhcmdldE1vZGFsOiAnd2lsbCcsXG4gICAgaGF6YXJkVmlzdWFsOiAncmFpbicsXG4gICAgZXhwbGFuYXRpb246ICdVc2UgXCJ3aWxsXCIgZm9yIGEgZGVmaW5pdGUsIGNlcnRhaW4gZnV0dXJlIGV2ZW50LicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dpbGxfY2xvc2UnLFxuICAgIGRpc3RyaWN0OiAnaGFyYm9yX3BpZXInLFxuICAgIGNhdGVnb3J5OiAnU0FGRVRZJyxcbiAgICBjbHVlVGFnOiAnREVGSU5JVEUgU0NIRURVTEUnLFxuICAgIGJyaWVmaW5nOiAnVGhlIENvYXN0IEd1YXJkIGNvbmZpcm1lZCB0aGUgSGFyYm9yIFBpZXIgZ2F0ZSBsb2NrcyBhdXRvbWF0aWNhbGx5IGF0IGhpZ2ggdGlkZSB0b25pZ2h0LicsXG4gICAgdGVtcGxhdGVCZWZvcmU6ICdUaGUgSGFyYm9yIFBpZXIgZ2F0ZSAnLFxuICAgIHRlbXBsYXRlQWZ0ZXI6ICcgY2xvc2UgYXQgODowMCBQTSB0b25pZ2h0LicsXG4gICAgdGFyZ2V0TW9kYWw6ICd3aWxsJyxcbiAgICBoYXphcmRWaXN1YWw6ICdmbG9vZCcsXG4gICAgZXhwbGFuYXRpb246ICdVc2UgXCJ3aWxsXCIgZm9yIGEgY29uZmlybWVkLCBjZXJ0YWluIGZ1dHVyZSBhY3Rpb24uJyxcbiAgfSxcblxuICAvLyBNVVNUIChpbmRleCA3KSAtIGFic29sdXRlIG5lY2Vzc2l0eSAvIGVtZXJnZW5jeSBjb21tYW5kXG4gIHtcbiAgICBpZDogJ211c3RfZmxvb2QnLFxuICAgIGRpc3RyaWN0OiAnb2FrX2JyaWRnZScsXG4gICAgY2F0ZWdvcnk6ICdTQUZFVFknLFxuICAgIGNsdWVUYWc6ICdVUkdFTlQgQ09NTUFORCcsXG4gICAgYnJpZWZpbmc6ICdGTEFTSCBGTE9PRCBBTEVSVCEgUmlzaW5nIHJpdmVyIHdhdGVyIGlzIHJ1c2hpbmcgb3ZlciBPYWsgQnJpZGdlIHJpZ2h0IG5vdyEnLFxuICAgIHRlbXBsYXRlQmVmb3JlOiAnQWxsIGRyaXZlcnMgJyxcbiAgICB0ZW1wbGF0ZUFmdGVyOiAnIGV2YWN1YXRlIE9hayBCcmlkZ2UgaW1tZWRpYXRlbHkhJyxcbiAgICB0YXJnZXRNb2RhbDogJ211c3QnLFxuICAgIGhhemFyZFZpc3VhbDogJ2Zsb29kJyxcbiAgICBleHBsYW5hdGlvbjogJ1VzZSBcIm11c3RcIiBmb3IgYW4gYWJzb2x1dGUgbmVjZXNzaXR5IG9yIGxpZmUtc2FmZXR5IGVtZXJnZW5jeSBjb21tYW5kLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ211c3Rfd2lyZScsXG4gICAgZGlzdHJpY3Q6ICdoYXJib3JfcGllcicsXG4gICAgY2F0ZWdvcnk6ICdTQUZFVFknLFxuICAgIGNsdWVUYWc6ICdNQU5EQVRPUlkgUlVMRScsXG4gICAgYnJpZWZpbmc6ICdFTUVSR0VOQ1khIEhpZ2ggd2F2ZXMgYXJlIGNyYXNoaW5nIGFjcm9zcyB0aGUgSGFyYm9yIFBpZXIgc2Vhd2FsbFx1MjAxNHplcm8gZXhjZXB0aW9ucyEnLFxuICAgIHRlbXBsYXRlQmVmb3JlOiAnQWxsIHZpc2l0b3JzICcsXG4gICAgdGVtcGxhdGVBZnRlcjogJyBjbGVhciBIYXJib3IgUGllciByaWdodCBhd2F5IScsXG4gICAgdGFyZ2V0TW9kYWw6ICdtdXN0JyxcbiAgICBoYXphcmRWaXN1YWw6ICdmbG9vZCcsXG4gICAgZXhwbGFuYXRpb246ICdVc2UgXCJtdXN0XCIgd2hlbiBhIHNhZmV0eSBhY3Rpb24gaXMgbWFuZGF0b3J5IHdpdGggbm8gZXhjZXB0aW9ucy4nLFxuICB9LFxuXTtcblxuLyoqXG4gKiBCdWlsZHMgYSBiYWxhbmNlZCAxMC1kaXNwYXRjaCBzaGlmdCB0aGF0IGNvdmVycyBhbGwgOCBtb2RhbCB2ZXJic1xuICogaW4gYW4gZXNjYWxhdGluZyByaHl0aG0gKGNhbG0gbW9ybmluZyAtPiBhY3RpdmUgYWZ0ZXJub29uIC0+IHN0b3JtIHBlYWspLlxuICovXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRTaGlmdFNjZW5hcmlvcygpOiBTY2VuYXJpb1tdIHtcbiAgY29uc3QgYnlNb2RhbCA9IG5ldyBNYXA8TW9kYWxJZCwgU2NlbmFyaW9bXT4oKTtcbiAgZm9yIChjb25zdCBzIG9mIFNDRU5BUklPX1BPT0wpIHtcbiAgICBjb25zdCBhcnIgPSBieU1vZGFsLmdldChzLnRhcmdldE1vZGFsKSA/PyBbXTtcbiAgICBhcnIucHVzaChzKTtcbiAgICBieU1vZGFsLnNldChzLnRhcmdldE1vZGFsLCBhcnIpO1xuICB9XG5cbiAgLy8gUGljayAxIGZyb20gZWFjaCBvZiB0aGUgOCBtb2RhbHMgKyAyIGV4dHJhIGRyYW1hdGljIG9uZXMgKHNob3VsZC9tdXN0L21pZ2h0L3dpbGwpXG4gIGNvbnN0IHBpY2tPbmUgPSAoaWQ6IE1vZGFsSWQsIGFsdCA9IGZhbHNlKTogU2NlbmFyaW8gPT4ge1xuICAgIGNvbnN0IGxpc3QgPSBieU1vZGFsLmdldChpZCkhO1xuICAgIGNvbnN0IGlkeCA9IGFsdCA/IChsaXN0Lmxlbmd0aCA+IDEgPyAxIDogMCkgOiBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBsaXN0Lmxlbmd0aCk7XG4gICAgcmV0dXJuIGxpc3RbaWR4XTtcbiAgfTtcblxuICAvLyBTdGFydCB3aXRoIGEgY2xlYXIsIGFwcHJvYWNoYWJsZSBvcGVuZXIsIHRoZW4gbWl4IGFjcm9zcyB0aGUgc3BlY3RydW0sIGVuZGluZyB3aXRoIGhpZ2ggc3Rha2VzXG4gIGNvbnN0IGNob3NlbjogU2NlbmFyaW9bXSA9IFtcbiAgICBwaWNrT25lKCdtaWdodCcpLFxuICAgIHBpY2tPbmUoJ2NhbicpLFxuICAgIHBpY2tPbmUoJ3Nob3VsZCcpLFxuICAgIHBpY2tPbmUoJ21heScpLFxuICAgIHBpY2tPbmUoJ211c3QnKSxcbiAgICBwaWNrT25lKCdjb3VsZCcpLFxuICAgIHBpY2tPbmUoJ3dpbGwnKSxcbiAgICBwaWNrT25lKCd3b3VsZCcpLFxuICAgIFNDRU5BUklPX1BPT0wuZmluZCgocykgPT4gcy5pZCA9PT0gJ3Nob3VsZF9jb2F0cycpID8/IHBpY2tPbmUoJ3Nob3VsZCcsIHRydWUpLFxuICAgIFNDRU5BUklPX1BPT0wuZmluZCgocykgPT4gcy5pZCA9PT0gJ211c3Rfd2lyZScpID8/IHBpY2tPbmUoJ211c3QnLCB0cnVlKSxcbiAgXTtcblxuICAvLyBFbnN1cmUgbm8gZHVwbGljYXRlIHNjZW5hcmlvIElEc1xuICBjb25zdCBzZWVuID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHVuaXF1ZTogU2NlbmFyaW9bXSA9IFtdO1xuICBmb3IgKGNvbnN0IHMgb2YgY2hvc2VuKSB7XG4gICAgaWYgKCFzZWVuLmhhcyhzLmlkKSkge1xuICAgICAgc2Vlbi5hZGQocy5pZCk7XG4gICAgICB1bmlxdWUucHVzaChzKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZmFsbGJhY2sgPSBTQ0VOQVJJT19QT09MLmZpbmQoKGNhbmQpID0+ICFzZWVuLmhhcyhjYW5kLmlkKSk7XG4gICAgICBpZiAoZmFsbGJhY2spIHtcbiAgICAgICAgc2Vlbi5hZGQoZmFsbGJhY2suaWQpO1xuICAgICAgICB1bmlxdWUucHVzaChmYWxsYmFjayk7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIHJldHVybiB1bmlxdWU7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgRElTVFJJQ1RTIH0gZnJvbSAnLi4vZGF0YS9tb2RhbHMnO1xuaW1wb3J0IHsgRGlzdHJpY3RJZCwgSGF6YXJkVmlzdWFsIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgUm9hZExhbmUge1xuICB4MDogbnVtYmVyO1xuICB5MDogbnVtYmVyO1xuICB4MTogbnVtYmVyO1xuICB5MTogbnVtYmVyO1xuICBhbmdsZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgVHJhZmZpY0FnZW50IHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxhbmVJbmRleDogbnVtYmVyO1xuICB0OiBudW1iZXI7XG4gIGJhc2VTcGVlZDogbnVtYmVyO1xuICBpc1Jlc2N1ZTogYm9vbGVhbjtcbiAgaml0dGVyUGhhc2U6IG51bWJlcjtcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBSYWluRHJvcCB7XG4gIG54OiBudW1iZXI7XG4gIG55OiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG4gIGxlbjogbnVtYmVyO1xufVxuXG5jb25zdCBMQU5FUzogcmVhZG9ubHkgUm9hZExhbmVbXSA9IFtcbiAgLy8gTWFpbiBBdmUgRWFzdGJvdW5kICh5ID0gMC41MTcpXG4gIHsgeDA6IC0wLjA1LCB5MDogMC41MTcsIHgxOiAxLjA1LCB5MTogMC41MTcsIGFuZ2xlOiAwIH0sXG4gIC8vIE1haW4gQXZlIFdlc3Rib3VuZCAoeSA9IDAuNDczKVxuICB7IHgwOiAxLjA1LCB5MDogMC40NzMsIHgxOiAtMC4wNSwgeTE6IDAuNDczLCBhbmdsZTogTWF0aC5QSSB9LFxuICAvLyBFYXN0IEF2ZSBTb3V0aGJvdW5kICh4ID0gMC42NTApXG4gIHsgeDA6IDAuNjUwLCB5MDogLTAuMDYsIHgxOiAwLjY1MCwgeTE6IDEuMDYsIGFuZ2xlOiBNYXRoLlBJIC8gMiB9LFxuICAvLyBFYXN0IEF2ZSBOb3J0aGJvdW5kICh4ID0gMC42ODApXG4gIHsgeDA6IDAuNjgwLCB5MDogMS4wNiwgeDE6IDAuNjgwLCB5MTogLTAuMDYsIGFuZ2xlOiAtTWF0aC5QSSAvIDIgfSxcbiAgLy8gV2VzdCBBdmUgU291dGhib3VuZCAoeCA9IDAuMDY2KVxuICB7IHgwOiAwLjA2NiwgeTA6IC0wLjA2LCB4MTogMC4wNjYsIHkxOiAwLjQ4LCBhbmdsZTogTWF0aC5QSSAvIDIgfSxcbl07XG5cbmV4cG9ydCBjbGFzcyBUb3duU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIG1hcEltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGZ4R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2VhdGhlckdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGFnZW50czogVHJhZmZpY0FnZW50W10gPSBbXTtcbiAgcHJpdmF0ZSBkaXN0cmljdExhYmVscyA9IG5ldyBNYXA8RGlzdHJpY3RJZCwgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ+KCk7XG4gIHByaXZhdGUgcmFpbkRyb3BzOiBSYWluRHJvcFtdID0gW107XG5cbiAgLy8gTWFwIHRyYW5zZm9ybSBtZXRyaWNzIGluIHNjcmVlbiBzcGFjZVxuICBwcml2YXRlIG1hcFggPSAwO1xuICBwcml2YXRlIG1hcFkgPSAwO1xuICBwcml2YXRlIG1hcFcgPSAxMjgwO1xuICBwcml2YXRlIG1hcEggPSA2NDA7XG5cbiAgLy8gU2ltdWxhdGlvbiBzdGF0ZVxuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIGFjdGl2ZURpc3RyaWN0OiBEaXN0cmljdElkIHwgbnVsbCA9ICdvYWtfYnJpZGdlJztcbiAgcHJpdmF0ZSBhY3RpdmVIYXphcmQ6IEhhemFyZFZpc3VhbCA9ICdyYWluJztcbiAgcHJpdmF0ZSBwYW5pY0xldmVsID0gMTA7IC8vIDAuLjEwMFxuICBwcml2YXRlIHNhZmV0eUxldmVsID0gMTAwOyAvLyAwLi4xMDBcbiAgcHJpdmF0ZSBwYW5pY0Nhc2NhZGVUaW1lciA9IDA7XG4gIHByaXZhdGUgaGF6YXJkRGFtYWdlVGltZXIgPSAwO1xuICBwcml2YXRlIGNhbG1QdWxzZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBncmlkbG9ja0ZhY3RvciA9IDA7IC8vIDAuLjFcbiAgcHJpdmF0ZSBoYXphcmRTcHJlYWQgPSAwOyAvLyAwLi4xXG4gIHByaXZhdGUgcmFkYXJBbmdsZSA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHVibGljIG9uUmVhZHlDYWxsYmFjaz86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUb3duU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMuYWN0aXZlRGlzdHJpY3QgPSAnb2FrX2JyaWRnZSc7XG4gICAgdGhpcy5hY3RpdmVIYXphcmQgPSAncmFpbic7XG4gICAgdGhpcy5wYW5pY0xldmVsID0gMTA7XG4gICAgdGhpcy5zYWZldHlMZXZlbCA9IDEwMDtcbiAgICB0aGlzLnBhbmljQ2FzY2FkZVRpbWVyID0gMDtcbiAgICB0aGlzLmhhemFyZERhbWFnZVRpbWVyID0gMDtcbiAgICB0aGlzLmNhbG1QdWxzZVRpbWVyID0gMDtcbiAgICB0aGlzLmdyaWRsb2NrRmFjdG9yID0gMDtcbiAgICB0aGlzLmhhemFyZFNwcmVhZCA9IDA7XG4gICAgdGhpcy5hZ2VudHMgPSBbXTtcbiAgICB0aGlzLmRpc3RyaWN0TGFiZWxzLmNsZWFyKCk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3Rvd25fbWFwJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgndG93bl9tYXAnLCAnYXNzZXRzL2JhY2tncm91bmRzL3Rvd25fbWFwLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCd0cnVja19yZXNjdWUnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCd0cnVja19yZXNjdWUnLCAnYXNzZXRzL3Nwcml0ZXMvdHJ1Y2tfcmVzY3VlLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdjYXJfc2VkYW4nKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCdjYXJfc2VkYW4nLCAnYXNzZXRzL3Nwcml0ZXMvY2FyX3NlZGFuLnBuZycpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCd2YW5fY2l2aWMnKSkge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKCd2YW5fY2l2aWMnLCAnYXNzZXRzL3Nwcml0ZXMvdmFuX2NpdmljLnBuZycpO1xuICAgIH1cbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMwOTEzMWYnKTtcblxuICAgIHRoaXMubWFwSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndG93bl9tYXAnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gU3Bhd24gOCBhbWJpZW50IGNpdmljIHZlaGljbGVzIG9uIHJlYWwgbGFuZXNcbiAgICBjb25zdCBzcGVjczogQXJyYXk8eyBrZXk6IHN0cmluZzsgbGFuZTogbnVtYmVyOyB0OiBudW1iZXI7IHNwZWVkOiBudW1iZXI7IHJlc2N1ZT86IGJvb2xlYW4gfT4gPSBbXG4gICAgICB7IGtleTogJ2Nhcl9zZWRhbicsIGxhbmU6IDAsIHQ6IDAuMTQsIHNwZWVkOiAwLjA1NSB9LFxuICAgICAgeyBrZXk6ICd2YW5fY2l2aWMnLCBsYW5lOiAwLCB0OiAwLjU4LCBzcGVlZDogMC4wNDggfSxcbiAgICAgIHsga2V5OiAndHJ1Y2tfcmVzY3VlJywgbGFuZTogMCwgdDogMC4zNCwgc3BlZWQ6IDAuMDY0LCByZXNjdWU6IHRydWUgfSxcbiAgICAgIHsga2V5OiAnY2FyX3NlZGFuJywgbGFuZTogMSwgdDogMC4yNSwgc3BlZWQ6IDAuMDU4IH0sXG4gICAgICB7IGtleTogJ2Nhcl9zZWRhbicsIGxhbmU6IDEsIHQ6IDAuNzQsIHNwZWVkOiAwLjA1MiB9LFxuICAgICAgeyBrZXk6ICd2YW5fY2l2aWMnLCBsYW5lOiAyLCB0OiAwLjIyLCBzcGVlZDogMC4wNjIgfSxcbiAgICAgIHsga2V5OiAnY2FyX3NlZGFuJywgbGFuZTogMywgdDogMC42NSwgc3BlZWQ6IDAuMDU2IH0sXG4gICAgICB7IGtleTogJ2Nhcl9zZWRhbicsIGxhbmU6IDQsIHQ6IDAuNDIsIHNwZWVkOiAwLjA2NSB9LFxuICAgIF07XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNwZWNzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzID0gc3BlY3NbaV07XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBzLmtleSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCg1KTtcbiAgICAgIHRoaXMuYWdlbnRzLnB1c2goe1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIGxhbmVJbmRleDogcy5sYW5lLFxuICAgICAgICB0OiBzLnQsXG4gICAgICAgIGJhc2VTcGVlZDogcy5zcGVlZCxcbiAgICAgICAgaXNSZXNjdWU6IEJvb2xlYW4ocy5yZXNjdWUpLFxuICAgICAgICBqaXR0ZXJQaGFzZTogaSAqIDEuMzcsXG4gICAgICAgIGJhc2VTY2FsZTogMC4yLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gR3JhcGhpY3MgbGF5ZXJzIGZvciBiZWFjb25zLCBoYXphcmQgem9uZXMsIHJhZGFyIHN3ZWVwLCB3ZWF0aGVyXG4gICAgdGhpcy5meEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLndlYXRoZXJHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyBEaXN0cmljdCB0YWN0aWNhbCBsYWJlbHMgb24gbWFwXG4gICAgZm9yIChjb25zdCBkZWYgb2YgT2JqZWN0LnZhbHVlcyhESVNUUklDVFMpKSB7XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBkZWYubmFtZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2Q5ZjRmZicsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSg4LCAxOCwgMzAsIDAuNzgpJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDMgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDkpO1xuICAgICAgdGhpcy5kaXN0cmljdExhYmVscy5zZXQoZGVmLmlkLCBsYmwpO1xuICAgIH1cblxuICAgIC8vIFNlZWQgd2VhdGhlciBkcm9wc1xuICAgIHRoaXMucmFpbkRyb3BzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0ODsgaSsrKSB7XG4gICAgICB0aGlzLnJhaW5Ecm9wcy5wdXNoKHtcbiAgICAgICAgbng6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIG55OiBNYXRoLnJhbmRvbSgpLFxuICAgICAgICBzcGVlZDogMC40MiArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBsZW46IDAuMDE4ICsgTWF0aC5yYW5kb20oKSAqIDAuMDE2LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXRNYXAodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0TWFwKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB9KTtcblxuICAgIHRoaXMub25SZWFkeUNhbGxiYWNrPy4oKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0TWFwKHZpZXdXOiBudW1iZXIsIHZpZXdIOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubWFwSW1hZ2UpIHJldHVybjtcbiAgICBjb25zdCB0ZXhXID0gMjA0ODtcbiAgICBjb25zdCB0ZXhIID0gMTAyNDtcbiAgICBjb25zdCBjb3ZlclNjYWxlID0gTWF0aC5tYXgodmlld1cgLyB0ZXhXLCB2aWV3SCAvIHRleEgpO1xuICAgIHRoaXMubWFwVyA9IHRleFcgKiBjb3ZlclNjYWxlO1xuICAgIHRoaXMubWFwSCA9IHRleEggKiBjb3ZlclNjYWxlO1xuICAgIHRoaXMubWFwWCA9IHZpZXdXICogMC41O1xuICAgIHRoaXMubWFwWSA9IHZpZXdIICogMC41O1xuXG4gICAgdGhpcy5tYXBJbWFnZS5zZXRQb3NpdGlvbih0aGlzLm1hcFgsIHRoaXMubWFwWSk7XG4gICAgdGhpcy5tYXBJbWFnZS5zZXREaXNwbGF5U2l6ZSh0aGlzLm1hcFcsIHRoaXMubWFwSCk7XG5cbiAgICAvLyBTY2FsZSB2ZWhpY2xlcyBwcm9wb3J0aW9uYWxseSB0byByb2FkIGxhbmUgd2lkdGhcbiAgICBjb25zdCB2ZWhpY2xlU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCgodGhpcy5tYXBXIC8gMjA0OCkgKiAwLjI0LCAwLjExLCAwLjMyKTtcbiAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy5hZ2VudHMpIHtcbiAgICAgIGEuYmFzZVNjYWxlID0gYS5pc1Jlc2N1ZSA/IHZlaGljbGVTY2FsZSAqIDEuMTIgOiB2ZWhpY2xlU2NhbGU7XG4gICAgICBhLnNwcml0ZS5zZXRTY2FsZShhLmJhc2VTY2FsZSk7XG4gICAgfVxuXG4gICAgLy8gUmVwb3NpdGlvbiBkaXN0cmljdCBsYWJlbHNcbiAgICBjb25zdCBsYWJlbEZvbnRTaXplID0gdmlld0ggPCA0NjAgPyAnMTBweCcgOiAnMTJweCc7XG4gICAgZm9yIChjb25zdCBkZWYgb2YgT2JqZWN0LnZhbHVlcyhESVNUUklDVFMpKSB7XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmRpc3RyaWN0TGFiZWxzLmdldChkZWYuaWQpO1xuICAgICAgaWYgKCFsYmwpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcCA9IHRoaXMubm9ybVRvU2NyZWVuKGRlZi5ueCwgZGVmLm55KTtcbiAgICAgIGxibC5zZXRGb250U2l6ZShsYWJlbEZvbnRTaXplKTtcbiAgICAgIGxibC5zZXRQb3NpdGlvbihwLngsIHAueSAtICh2aWV3SCA8IDQ2MCA/IDE4IDogMjYpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG5vcm1Ub1NjcmVlbihueDogbnVtYmVyLCBueTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5tYXBYIC0gdGhpcy5tYXBXICogMC41ICsgbnggKiB0aGlzLm1hcFcsXG4gICAgICB5OiB0aGlzLm1hcFkgLSB0aGlzLm1hcEggKiAwLjUgKyBueSAqIHRoaXMubWFwSCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHNldFNjZW5hcmlvVmlzdWFsKGRpc3RyaWN0OiBEaXN0cmljdElkLCBoYXphcmQ6IEhhemFyZFZpc3VhbCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlRGlzdHJpY3QgPSBkaXN0cmljdDtcbiAgICB0aGlzLmFjdGl2ZUhhemFyZCA9IGhhemFyZDtcbiAgICB0aGlzLmhhemFyZFNwcmVhZCA9IE1hdGgubWF4KDAuMTUsIHRoaXMuaGF6YXJkU3ByZWFkICogMC41KTtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jTWV0ZXJzKHBhbmljOiBudW1iZXIsIHNhZmV0eTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wYW5pY0xldmVsID0gUGhhc2VyLk1hdGguQ2xhbXAocGFuaWMsIDAsIDEwMCk7XG4gICAgdGhpcy5zYWZldHlMZXZlbCA9IFBoYXNlci5NYXRoLkNsYW1wKHNhZmV0eSwgMCwgMTAwKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyRXhhY3RNYXRjaChkaXN0cmljdDogRGlzdHJpY3RJZCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlRGlzdHJpY3QgPSBkaXN0cmljdDtcbiAgICB0aGlzLmNhbG1QdWxzZVRpbWVyID0gMS42O1xuICAgIHRoaXMuZ3JpZGxvY2tGYWN0b3IgPSBNYXRoLm1heCgwLCB0aGlzLmdyaWRsb2NrRmFjdG9yIC0gMC40NSk7XG4gICAgdGhpcy5oYXphcmRTcHJlYWQgPSBNYXRoLm1heCgwLCB0aGlzLmhhemFyZFNwcmVhZCAtIDAuNDUpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJQYW5pY0Nhc2NhZGUoZGlzdHJpY3Q6IERpc3RyaWN0SWQsIHNldmVyaXR5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZURpc3RyaWN0ID0gZGlzdHJpY3Q7XG4gICAgdGhpcy5wYW5pY0Nhc2NhZGVUaW1lciA9IDIuMDtcbiAgICB0aGlzLmdyaWRsb2NrRmFjdG9yID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5ncmlkbG9ja0ZhY3RvciArIDAuMzUgKyBzZXZlcml0eSAqIDAuMTIsIDAsIDEpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDI2MCwgMC4wMDQgKyBzZXZlcml0eSAqIDAuMDAxMik7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckhhemFyZERhbWFnZShkaXN0cmljdDogRGlzdHJpY3RJZCwgc2V2ZXJpdHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlRGlzdHJpY3QgPSBkaXN0cmljdDtcbiAgICB0aGlzLmhhemFyZERhbWFnZVRpbWVyID0gMi4wO1xuICAgIHRoaXMuaGF6YXJkU3ByZWFkID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5oYXphcmRTcHJlYWQgKyAwLjM4ICsgc2V2ZXJpdHkgKiAwLjEyLCAwLCAxKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMjAsIDAuMDAzNSArIHNldmVyaXR5ICogMC4wMDEpO1xuICB9XG5cbiAgcHVibGljIHJlc2V0VG93blZpc3VhbHMoKTogdm9pZCB7XG4gICAgdGhpcy5wYW5pY0xldmVsID0gMTA7XG4gICAgdGhpcy5zYWZldHlMZXZlbCA9IDEwMDtcbiAgICB0aGlzLnBhbmljQ2FzY2FkZVRpbWVyID0gMDtcbiAgICB0aGlzLmhhemFyZERhbWFnZVRpbWVyID0gMDtcbiAgICB0aGlzLmNhbG1QdWxzZVRpbWVyID0gMDtcbiAgICB0aGlzLmdyaWRsb2NrRmFjdG9yID0gMDtcbiAgICB0aGlzLmhhemFyZFNwcmVhZCA9IDA7XG4gICAgdGhpcy5hY3RpdmVEaXN0cmljdCA9ICdvYWtfYnJpZGdlJztcbiAgICB0aGlzLmFjdGl2ZUhhemFyZCA9ICdyYWluJztcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRGb2N1c1BvaW50KCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgY29uc3QgZGVmID0gdGhpcy5hY3RpdmVEaXN0cmljdCA/IERJU1RSSUNUU1t0aGlzLmFjdGl2ZURpc3RyaWN0XSA6IERJU1RSSUNUUy5vYWtfYnJpZGdlO1xuICAgIHJldHVybiB0aGlzLm5vcm1Ub1NjcmVlbihkZWYubngsIGRlZi5ueSk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEsIDUwKSAvIDEwMDA7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcbiAgICB0aGlzLnJhZGFyQW5nbGUgPSAodGhpcy5yYWRhckFuZ2xlICsgZHQgKiAwLjg1KSAlIChNYXRoLlBJICogMik7XG5cbiAgICBpZiAodGhpcy5wYW5pY0Nhc2NhZGVUaW1lciA+IDApIHRoaXMucGFuaWNDYXNjYWRlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnBhbmljQ2FzY2FkZVRpbWVyIC0gZHQpO1xuICAgIGlmICh0aGlzLmhhemFyZERhbWFnZVRpbWVyID4gMCkgdGhpcy5oYXphcmREYW1hZ2VUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuaGF6YXJkRGFtYWdlVGltZXIgLSBkdCk7XG4gICAgaWYgKHRoaXMuY2FsbVB1bHNlVGltZXIgPiAwKSB0aGlzLmNhbG1QdWxzZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5jYWxtUHVsc2VUaW1lciAtIGR0KTtcblxuICAgIC8vIEdlbnRsZSBuYXR1cmFsIGRlY2F5IG9mIGdyaWRsb2NrIHdoZW4gcGFuaWMgaXMgbG93XG4gICAgaWYgKHRoaXMucGFuaWNDYXNjYWRlVGltZXIgPD0gMCAmJiB0aGlzLnBhbmljTGV2ZWwgPCA0NSkge1xuICAgICAgdGhpcy5ncmlkbG9ja0ZhY3RvciA9IE1hdGgubWF4KDAsIHRoaXMuZ3JpZGxvY2tGYWN0b3IgLSBkdCAqIDAuMDYpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlVmVoaWNsZXMoZHQpO1xuICAgIHRoaXMuZHJhd1RhY3RpY2FsRngoKTtcbiAgICB0aGlzLmRyYXdXZWF0aGVyQW5kQWxlcnRzKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVmVoaWNsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGVmZmVjdGl2ZUdyaWRsb2NrID0gTWF0aC5tYXgodGhpcy5ncmlkbG9ja0ZhY3RvciwgTWF0aC5tYXgoMCwgKHRoaXMucGFuaWNMZXZlbCAtIDM1KSAvIDY1KSk7XG4gICAgY29uc3QgaXNQYW5pY2tpbmcgPSB0aGlzLnBhbmljQ2FzY2FkZVRpbWVyID4gMCB8fCB0aGlzLnBhbmljTGV2ZWwgPj0gNjU7XG5cbiAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy5hZ2VudHMpIHtcbiAgICAgIGNvbnN0IGxhbmUgPSBMQU5FU1thLmxhbmVJbmRleF07XG4gICAgICAvLyBSZXNjdWUgdHJ1Y2sgc3BlZWRzIHVwIGR1cmluZyBjYWxtIGNvbmZpcm1hdGlvbjsgY2l2aWxpYW4gY2FycyBzbG93L2phbSBkdXJpbmcgZ3JpZGxvY2tcbiAgICAgIGxldCBzcGVlZE11bHQgPSAxIC0gZWZmZWN0aXZlR3JpZGxvY2sgKiAwLjgyO1xuICAgICAgaWYgKGEuaXNSZXNjdWUpIHtcbiAgICAgICAgc3BlZWRNdWx0ID0gdGhpcy5jYWxtUHVsc2VUaW1lciA+IDAgPyAxLjg1IDogTWF0aC5tYXgoMC41NSwgc3BlZWRNdWx0KTtcbiAgICAgIH1cblxuICAgICAgYS50ICs9IGEuYmFzZVNwZWVkICogc3BlZWRNdWx0ICogZHQ7XG4gICAgICBpZiAoYS50ID4gMSkgYS50IC09IDE7XG5cbiAgICAgIGNvbnN0IG54ID0gUGhhc2VyLk1hdGguTGluZWFyKGxhbmUueDAsIGxhbmUueDEsIGEudCk7XG4gICAgICBjb25zdCBueSA9IFBoYXNlci5NYXRoLkxpbmVhcihsYW5lLnkwLCBsYW5lLnkxLCBhLnQpO1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5ub3JtVG9TY3JlZW4obngsIG55KTtcblxuICAgICAgbGV0IGp4ID0gMDtcbiAgICAgIGxldCBqeSA9IDA7XG4gICAgICBsZXQgd2FycFggPSAxO1xuICAgICAgbGV0IHdhcnBZID0gMTtcblxuICAgICAgaWYgKGlzUGFuaWNraW5nICYmICFhLmlzUmVzY3VlKSB7XG4gICAgICAgIGNvbnN0IGFtcCA9IHRoaXMucGFuaWNDYXNjYWRlVGltZXIgPiAwID8gMy41IDogMS41O1xuICAgICAgICBqeCA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDI4ICsgYS5qaXR0ZXJQaGFzZSkgKiBhbXA7XG4gICAgICAgIGp5ID0gTWF0aC5jb3ModGhpcy5lbGFwc2VkICogMzMgKyBhLmppdHRlclBoYXNlKSAqIGFtcDtcbiAgICAgICAgY29uc3Qgd2FycCA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIwICsgYS5qaXR0ZXJQaGFzZSkgKiAodGhpcy5wYW5pY0Nhc2NhZGVUaW1lciA+IDAgPyAwLjE2IDogMC4wNik7XG4gICAgICAgIHdhcnBYID0gMSArIHdhcnA7XG4gICAgICAgIHdhcnBZID0gMSAtIHdhcnA7XG4gICAgICB9XG5cbiAgICAgIGEuc3ByaXRlLnNldFBvc2l0aW9uKHBvcy54ICsgangsIHBvcy55ICsgankpO1xuICAgICAgYS5zcHJpdGUuc2V0Um90YXRpb24obGFuZS5hbmdsZSk7XG4gICAgICBhLnNwcml0ZS5zZXRTY2FsZShhLmJhc2VTY2FsZSAqIHdhcnBYLCBhLmJhc2VTY2FsZSAqIHdhcnBZKTtcblxuICAgICAgaWYgKHRoaXMucGFuaWNDYXNjYWRlVGltZXIgPiAwICYmICFhLmlzUmVzY3VlKSB7XG4gICAgICAgIGNvbnN0IGZsYXNoID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMjQgKyBhLmppdHRlclBoYXNlKSA+IDA7XG4gICAgICAgIGlmIChmbGFzaCkge1xuICAgICAgICAgIGEuc3ByaXRlLnNldFRpbnQoMHhmZmFhMzMpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGEuc3ByaXRlLmNsZWFyVGludCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhLnNwcml0ZS5jbGVhclRpbnQoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdUYWN0aWNhbEZ4KCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gU3VidGxlIHJhZGFyIHN3ZWVwIGNlbnRlcmVkIG9uIE9hayBCcmlkZ2UgLyBjZW50ZXIgbWFwXG4gICAgY29uc3QgY2VudGVyID0gdGhpcy5ub3JtVG9TY3JlZW4oMC41LCAwLjUpO1xuICAgIGNvbnN0IHN3ZWVwUiA9IE1hdGgubWluKHRoaXMubWFwVywgdGhpcy5tYXBIKSAqIDAuNDg7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweDAwZTVmZiwgMC4xNCk7XG4gICAgZy5zdHJva2VDaXJjbGUoY2VudGVyLngsIGNlbnRlci55LCBzd2VlcFIgKiAwLjU1KTtcbiAgICBnLnN0cm9rZUNpcmNsZShjZW50ZXIueCwgY2VudGVyLnksIHN3ZWVwUik7XG4gICAgZy5saW5lU3R5bGUoMiwgMHgwMGU1ZmYsIDAuMjUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oY2VudGVyLngsIGNlbnRlci55KTtcbiAgICBnLmxpbmVUbyhcbiAgICAgIGNlbnRlci54ICsgTWF0aC5jb3ModGhpcy5yYWRhckFuZ2xlKSAqIHN3ZWVwUixcbiAgICAgIGNlbnRlci55ICsgTWF0aC5zaW4odGhpcy5yYWRhckFuZ2xlKSAqIHN3ZWVwUixcbiAgICApO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gRGlzdHJpY3QgcGlucyArIGFjdGl2ZSBzY2VuYXJpbyBiZWFjb25cbiAgICBmb3IgKGNvbnN0IGRlZiBvZiBPYmplY3QudmFsdWVzKERJU1RSSUNUUykpIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLm5vcm1Ub1NjcmVlbihkZWYubngsIGRlZi5ueSk7XG4gICAgICBjb25zdCBpc0FjdGl2ZSA9IGRlZi5pZCA9PT0gdGhpcy5hY3RpdmVEaXN0cmljdDtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuZGlzdHJpY3RMYWJlbHMuZ2V0KGRlZi5pZCk7XG5cbiAgICAgIGlmIChpc0FjdGl2ZSkge1xuICAgICAgICBjb25zdCBwdWxzZSA9ICh0aGlzLmVsYXBzZWQgKiAxLjQpICUgMTtcbiAgICAgICAgbGV0IHJpbmdDb2xvciA9IDB4MDBlNWZmO1xuICAgICAgICBpZiAodGhpcy5jYWxtUHVsc2VUaW1lciA+IDApIHJpbmdDb2xvciA9IDB4MjZlODliO1xuICAgICAgICBlbHNlIGlmICh0aGlzLnBhbmljQ2FzY2FkZVRpbWVyID4gMCkgcmluZ0NvbG9yID0gMHhmZmNhMjg7XG4gICAgICAgIGVsc2UgaWYgKHRoaXMuaGF6YXJkRGFtYWdlVGltZXIgPiAwKSByaW5nQ29sb3IgPSAweGZmM2Q1NztcblxuICAgICAgICAvLyBFeHBhbmRpbmcgdGFjdGljYWwgYWxlcnQgcmluZ1xuICAgICAgICBjb25zdCBtYXhSID0gdGhpcy5oYXphcmREYW1hZ2VUaW1lciA+IDAgPyA3NCA6IDU0O1xuICAgICAgICBnLmxpbmVTdHlsZSgzLCByaW5nQ29sb3IsICgxIC0gcHVsc2UpICogMC44NSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHAueCwgcC55LCAxNCArIHB1bHNlICogbWF4Uik7XG5cbiAgICAgICAgLy8gRmlsbGVkIHRyYW5zbHVjZW50IGhhemFyZC9mb2N1cyBhdXJhXG4gICAgICAgIGcuZmlsbFN0eWxlKHJpbmdDb2xvciwgMC4xNiArIHRoaXMuaGF6YXJkU3ByZWFkICogMC4xNik7XG4gICAgICAgIGcuZmlsbENpcmNsZShwLngsIHAueSwgMjQgKyB0aGlzLmhhemFyZFNwcmVhZCAqIDMwKTtcblxuICAgICAgICAvLyBJbm5lciByZXRpY2xlXG4gICAgICAgIGcubGluZVN0eWxlKDIsIHJpbmdDb2xvciwgMC45NSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHAueCwgcC55LCAxMik7XG5cbiAgICAgICAgaWYgKGxibCkge1xuICAgICAgICAgIGxibC5zZXRDb2xvcignI2ZmZmZmZicpO1xuICAgICAgICAgIGxibC5zZXRCYWNrZ3JvdW5kQ29sb3IoXG4gICAgICAgICAgICB0aGlzLmhhemFyZERhbWFnZVRpbWVyID4gMFxuICAgICAgICAgICAgICA/ICdyZ2JhKDE5MCwgMjQsIDQ4LCAwLjkyKSdcbiAgICAgICAgICAgICAgOiB0aGlzLnBhbmljQ2FzY2FkZVRpbWVyID4gMFxuICAgICAgICAgICAgICAgID8gJ3JnYmEoMTgwLCAxMjAsIDEyLCAwLjkyKSdcbiAgICAgICAgICAgICAgICA6IHRoaXMuY2FsbVB1bHNlVGltZXIgPiAwXG4gICAgICAgICAgICAgICAgICA/ICdyZ2JhKDEyLCAxMzAsIDg4LCAwLjkyKSdcbiAgICAgICAgICAgICAgICAgIDogJ3JnYmEoOCwgNzIsIDEwNCwgMC45MiknLFxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4NjRiNWY2LCAwLjQ1KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHAueCwgcC55LCA1KTtcbiAgICAgICAgaWYgKGxibCkge1xuICAgICAgICAgIGxibC5zZXRDb2xvcignIzllYzRkZScpO1xuICAgICAgICAgIGxibC5zZXRCYWNrZ3JvdW5kQ29sb3IoJ3JnYmEoOCwgMTgsIDMwLCAwLjY1KScpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V2VhdGhlckFuZEFsZXJ0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgd2cgPSB0aGlzLndlYXRoZXJHcmFwaGljcztcbiAgICB3Zy5jbGVhcigpO1xuXG4gICAgLy8gV2VhdGhlciBwYXJ0aWNsZXMgYmFzZWQgb24gYWN0aXZlIHNjZW5hcmlvXG4gICAgaWYgKHRoaXMuYWN0aXZlSGF6YXJkID09PSAncmFpbicgfHwgdGhpcy5hY3RpdmVIYXphcmQgPT09ICdmbG9vZCcpIHtcbiAgICAgIGNvbnN0IGludGVuc2l0eSA9IHRoaXMuYWN0aXZlSGF6YXJkID09PSAnZmxvb2QnID8gMC41NSA6IDAuMzU7XG4gICAgICB3Zy5saW5lU3R5bGUoMS41LCAweDdjZThmZiwgaW50ZW5zaXR5KTtcbiAgICAgIGZvciAoY29uc3QgZHJvcCBvZiB0aGlzLnJhaW5Ecm9wcykge1xuICAgICAgICBkcm9wLm55ICs9IGRyb3Auc3BlZWQgKiBkdDtcbiAgICAgICAgZHJvcC5ueCAtPSBkcm9wLnNwZWVkICogMC4yMiAqIGR0O1xuICAgICAgICBpZiAoZHJvcC5ueSA+IDEpIHtcbiAgICAgICAgICBkcm9wLm55IC09IDE7XG4gICAgICAgICAgZHJvcC5ueCA9IE1hdGgucmFuZG9tKCk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGRyb3AubnggPCAwKSBkcm9wLm54ICs9IDE7XG4gICAgICAgIGNvbnN0IHAxID0gdGhpcy5ub3JtVG9TY3JlZW4oZHJvcC5ueCwgZHJvcC5ueSk7XG4gICAgICAgIGNvbnN0IHAyID0gdGhpcy5ub3JtVG9TY3JlZW4oZHJvcC5ueCAtIGRyb3AubGVuICogMC4yNSwgZHJvcC5ueSArIGRyb3AubGVuKTtcbiAgICAgICAgd2cuYmVnaW5QYXRoKCk7XG4gICAgICAgIHdnLm1vdmVUbyhwMS54LCBwMS55KTtcbiAgICAgICAgd2cubGluZVRvKHAyLngsIHAyLnkpO1xuICAgICAgICB3Zy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZUhhemFyZCA9PT0gJ3dpbmQnKSB7XG4gICAgICB3Zy5saW5lU3R5bGUoMiwgMHhkOGYzZmYsIDAuMjgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IG55ID0gKGkgKiAwLjA3ICsgMC4wOCkgJSAwLjkyO1xuICAgICAgICBjb25zdCBueCA9ICgodGhpcy5lbGFwc2VkICogMC4zOCArIGkgKiAwLjE5KSAlIDEuMikgLSAwLjE7XG4gICAgICAgIGNvbnN0IHAxID0gdGhpcy5ub3JtVG9TY3JlZW4obngsIG55KTtcbiAgICAgICAgY29uc3QgcDIgPSB0aGlzLm5vcm1Ub1NjcmVlbihueCArIDAuMDgsIG55ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNCArIGkpICogMC4wMSk7XG4gICAgICAgIHdnLmJlZ2luUGF0aCgpO1xuICAgICAgICB3Zy5tb3ZlVG8ocDEueCwgcDEueSk7XG4gICAgICAgIHdnLmxpbmVUbyhwMi54LCBwMi55KTtcbiAgICAgICAgd2cuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5hY3RpdmVIYXphcmQgPT09ICdmb2cnKSB7XG4gICAgICBjb25zdCBmb2N1cyA9IHRoaXMuZ2V0Rm9jdXNQb2ludCgpO1xuICAgICAgd2cuZmlsbFN0eWxlKDB4YjBkOGVlLCAwLjEyICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS41KSAqIDAuMDQpO1xuICAgICAgd2cuZmlsbEVsbGlwc2UoZm9jdXMueCwgZm9jdXMueSwgMTgwLCA5NSk7XG4gICAgfVxuXG4gICAgLy8gVHJhZmZpYyBncmlkbG9jayByZWQgYnJha2UtbGlnaHQgZ2xvdyBvbiBNYWluIEF2ZSB3aGVuIHBhbmlja2luZ1xuICAgIGlmICh0aGlzLmdyaWRsb2NrRmFjdG9yID4gMC4yNSkge1xuICAgICAgY29uc3QgYmxpbmsgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxMikgPiAwID8gMC41NSA6IDAuMjtcbiAgICAgIGNvbnN0IGphbVB0ID0gdGhpcy5ub3JtVG9TY3JlZW4oMC41MiwgMC40OTUpO1xuICAgICAgd2cuZmlsbFN0eWxlKDB4ZmYzZDU3LCBibGluayAqIHRoaXMuZ3JpZGxvY2tGYWN0b3IpO1xuICAgICAgd2cuZmlsbEVsbGlwc2UoamFtUHQueCwgamFtUHQueSwgMTEwLCAyNik7XG4gICAgfVxuXG4gICAgLy8gRnVsbC1lZGdlIHNpcmVuIHN0cm9iZSB2aWduZXR0ZSBkdXJpbmcgUGFuaWMgQ2FzY2FkZSBvciBIYXphcmQgRGFtYWdlXG4gICAgY29uc3QgdncgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IHZoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgaWYgKHRoaXMucGFuaWNDYXNjYWRlVGltZXIgPiAwKSB7XG4gICAgICBjb25zdCBhID0gTWF0aC5hYnMoTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMTQpKSAqIDAuMjggKiAodGhpcy5wYW5pY0Nhc2NhZGVUaW1lciAvIDIpO1xuICAgICAgd2cubGluZVN0eWxlKDE2LCAweGZmY2EyOCwgYSk7XG4gICAgICB3Zy5zdHJva2VSZWN0KDgsIDgsIHZ3IC0gMTYsIHZoIC0gMTYpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5oYXphcmREYW1hZ2VUaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLmFicyhNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxMikpICogMC4zNCAqICh0aGlzLmhhemFyZERhbWFnZVRpbWVyIC8gMik7XG4gICAgICB3Zy5saW5lU3R5bGUoMTgsIDB4ZmYzZDU3LCBhKTtcbiAgICAgIHdnLnN0cm9rZVJlY3QoOCwgOCwgdncgLSAxNiwgdmggLSAxNik7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgRElTVFJJQ1RTLCBNT0RBTFMsIE1PREFMX0JZX0lEIH0gZnJvbSAnLi4vZGF0YS9tb2RhbHMnO1xuaW1wb3J0IHsgRGlzcGF0Y2hSZWNvcmQsIE91dGNvbWVLaW5kLCBTY2VuYXJpbywgU2hpZnRTdGF0cyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBDb25zb2xlQ2FsbGJhY2tzIHtcbiAgb25TdGFydFNoaWZ0OiAoKSA9PiB2b2lkO1xuICBvbkRpYWxDaGFuZ2U6IChpbmRleDogbnVtYmVyKSA9PiB2b2lkO1xuICBvblRyYW5zbWl0OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBDb25zb2xlVUkge1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZFNoaWZ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zaGlmdCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRTdHJlYWsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0cmVhaycpITtcbiAgcHJpdmF0ZSByZWFkb25seSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgcGFuaWNWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuaWMtdmFsJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHBhbmljRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYW5pYy1maWxsJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHBhbmljQm94ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhbmljLW1ldGVyLWJveCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzYWZldHlWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2FmZXR5LXZhbCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzYWZldHlGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NhZmV0eS1maWxsJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHNhZmV0eUJveCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzYWZldHktbWV0ZXItYm94JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJlYWRvbmx5IHRvYXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLXRvYXN0JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHRvYXN0UGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1waWxsJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHRvYXN0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtdGl0bGUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdG9hc3REZXRhaWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtZGV0YWlsJykhO1xuXG4gIHByaXZhdGUgcmVhZG9ubHkgY29uc29sZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rpc3BhdGNoLWNvbnNvbGUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgZGlzdHJpY3RDaGlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JyaWVmaW5nLWRpc3RyaWN0JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGNhdGVnb3J5Q2hpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdicmllZmluZy1jYXRlZ29yeScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBjbHVlQ2hpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdicmllZmluZy1jbHVlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGJyaWVmaW5nVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdicmllZmluZy10ZXh0JykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHByZXZpZXdTZW50ZW5jZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcmV2aWV3LXNlbnRlbmNlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGNvbnRyb2xIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyb2wtaGludCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBkaWFsTWVhbmluZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaWFsLW1lYW5pbmctcmVhZG91dCcpITtcbiAgcHJpdmF0ZSByZWFkb25seSBkaWFsVHJhY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlhbC10cmFjay13cmFwJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGRpYWxCYXJBY3RpdmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlhbC1iYXItYWN0aXZlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGRpYWxUaHVtYiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaWFsLXRodW1iJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IGRpYWxTdG9wc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RpYWwtc3RvcHMnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuVHJhbnNtaXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRyYW5zbWl0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZWFkb25seSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSByZWFkb25seSB0aXRsZUxlZ2VuZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1sZWdlbmQnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgdGl0bGVCZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3QnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSByZWFkb25seSBzdW1tYXJ5T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW92ZXJsYXknKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3VtbWFyeUtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWtpY2tlcicpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzdW1tYXJ5R3JhZGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1ncmFkZScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzdW1tYXJ5SGVhZGluZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWhlYWRpbmcnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3VtbWFyeVN1YnRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktc3VidGl0bGUnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3VtU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLXNjb3JlJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHN1bUFjY3VyYWN5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1hY2N1cmFjeScpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzdW1PdmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1vdmVyJykhO1xuICBwcml2YXRlIHJlYWRvbmx5IHN1bVVuZGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS11bmRlcicpITtcbiAgcHJpdmF0ZSByZWFkb25seSBzdW1SZXZpZXcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1yZXZpZXcnKSE7XG4gIHByaXZhdGUgcmVhZG9ubHkgYnRuUmVzdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc3RvcEJ1dHRvbnM6IEhUTUxCdXR0b25FbGVtZW50W10gPSBbXTtcbiAgcHJpdmF0ZSBjdXJyZW50U2NlbmFyaW86IFNjZW5hcmlvIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2VsZWN0ZWRJbmRleCA9IDM7XG4gIHByaXZhdGUgZHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByZWFkb25seSBjYjogQ29uc29sZUNhbGxiYWNrcztcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IENvbnNvbGVDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNiID0gY2FsbGJhY2tzO1xuICAgIHRoaXMuYnVpbGREaWFsU3RvcHMoKTtcbiAgICB0aGlzLmJ1aWxkVGl0bGVMZWdlbmQoKTtcbiAgICB0aGlzLnVwZGF0ZUNvbnRyb2xIaW50KCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRGlhbFN0b3BzKCk6IHZvaWQge1xuICAgIHRoaXMuZGlhbFN0b3BzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5zdG9wQnV0dG9ucyA9IFtdO1xuICAgIGZvciAoY29uc3QgbSBvZiBNT0RBTFMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnZGlhbC1zdG9wJztcbiAgICAgIGJ0bi5kYXRhc2V0LmluZGV4ID0gU3RyaW5nKG0uaW5kZXgpO1xuICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cInN0b3Atd29yZFwiPiR7bS5sYWJlbH08L3NwYW4+PHNwYW4gY2xhc3M9XCJzdG9wLXRhZ1wiPiR7bS5zaG9ydFRhZ308L3NwYW4+YDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMuY2Iub25EaWFsQ2hhbmdlKG0uaW5kZXgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmRpYWxTdG9wc0VsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLnN0b3BCdXR0b25zLnB1c2goYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGl0bGVMZWdlbmQoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZUxlZ2VuZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IG0gb2YgTU9EQUxTKSB7XG4gICAgICBjb25zdCBzcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgc3Bhbi5jbGFzc05hbWUgPSAnbGVnZW5kLXBpbGwnO1xuICAgICAgc3Bhbi5zdHlsZS5jb2xvciA9IG0uY29sb3I7XG4gICAgICBzcGFuLnRleHRDb250ZW50ID0gbS5sYWJlbDtcbiAgICAgIHRoaXMudGl0bGVMZWdlbmQuYXBwZW5kQ2hpbGQoc3Bhbik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDb250cm9sSGludCgpOiB2b2lkIHtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICB0aGlzLmNvbnRyb2xIaW50LnRleHRDb250ZW50ID0gaXNDb2Fyc2VcbiAgICAgID8gJ0RyYWcgLyBUYXAgZGlhbCBcdTIwMjIgVFJBTlNNSVQnXG4gICAgICA6ICdEcmFnIC8gXHUyNUM0IFx1MjVCQSBcdTIwMjIgU1BBQ0UnO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RhcnRTaGlmdCgpKTtcbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RhcnRTaGlmdCgpKTtcbiAgICB0aGlzLmJ0blRyYW5zbWl0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblRyYW5zbWl0KCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5jYi5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZWRWaXN1YWwobXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgLy8gUG9pbnRlciBkcmFnIGFjcm9zcyB0aGUgZW50aXJlIG51bWJlci1saW5lIGRpYWwgdHJhY2tcbiAgICBjb25zdCBpbmRleEZyb21DbGllbnRYID0gKGNsaWVudFg6IG51bWJlcik6IG51bWJlciA9PiB7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5kaWFsVHJhY2suZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCBwYWQgPSByZWN0LndpZHRoICogMC4wNDtcbiAgICAgIGNvbnN0IHJhdGlvID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgKGNsaWVudFggLSAocmVjdC5sZWZ0ICsgcGFkKSkgLyBNYXRoLm1heCgxLCByZWN0LndpZHRoIC0gcGFkICogMikpKTtcbiAgICAgIHJldHVybiBNYXRoLnJvdW5kKHJhdGlvICogKE1PREFMUy5sZW5ndGggLSAxKSk7XG4gICAgfTtcblxuICAgIHRoaXMuZGlhbFRyYWNrLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5kaWFsVHJhY2suc2V0UG9pbnRlckNhcHR1cmU/LihlLnBvaW50ZXJJZCk7XG4gICAgICB0aGlzLmNiLm9uRGlhbENoYW5nZShpbmRleEZyb21DbGllbnRYKGUuY2xpZW50WCkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5kaWFsVHJhY2suYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnaW5nKSByZXR1cm47XG4gICAgICB0aGlzLmNiLm9uRGlhbENoYW5nZShpbmRleEZyb21DbGllbnRYKGUuY2xpZW50WCkpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgZW5kRHJhZyA9ICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB9O1xuICAgIHRoaXMuZGlhbFRyYWNrLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIGVuZERyYWcpO1xuICAgIHRoaXMuZGlhbFRyYWNrLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBlbmREcmFnKTtcblxuICAgIC8vIEtleWJvYXJkIGNvbnRyb2xzOiBMZWZ0L1JpZ2h0IG9yIEEvRCB0byBzbGlkZSwgU3BhY2UvRW50ZXIgdG8gdHJhbnNtaXRcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHtcbiAgICAgICAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5jYi5vblN0YXJ0U2hpZnQoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmNiLm9uU3RhcnRTaGlmdCgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmNvZGUgPT09ICdBcnJvd0xlZnQnIHx8IGUuY29kZSA9PT0gJ0tleUEnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5jYi5vbkRpYWxDaGFuZ2UoTWF0aC5tYXgoMCwgdGhpcy5zZWxlY3RlZEluZGV4IC0gMSkpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmNvZGUgPT09ICdLZXlEJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuY2Iub25EaWFsQ2hhbmdlKE1hdGgubWluKE1PREFMUy5sZW5ndGggLSAxLCB0aGlzLnNlbGVjdGVkSW5kZXggKyAxKSk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJyB8fCBlLmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmNiLm9uVHJhbnNtaXQoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZFZpc3VhbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEVEJyA6ICdTRlggT04nO1xuICAgIHRoaXMuYnRuTXV0ZS5zdHlsZS5jb2xvciA9IG11dGVkID8gJyM5MmIyY2MnIDogJyMwMGU1ZmYnO1xuICB9XG5cbiAgcHVibGljIHNldEJlc3RTY29yZShiZXN0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlQmVzdC50ZXh0Q29udGVudCA9IGJlc3QgPiAwID8gYEJFU1QgU0hJRlQgU0NPUkU6ICR7YmVzdH1gIDogJyc7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jb25zb2xlRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5oaWRlVG9hc3QoKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93UGxheWluZygpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY29uc29sZUVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuYnRuVHJhbnNtaXQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTY2VuYXJpbyhzY2VuYXJpbzogU2NlbmFyaW8pOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRTY2VuYXJpbyA9IHNjZW5hcmlvO1xuICAgIGNvbnN0IGRpc3QgPSBESVNUUklDVFNbc2NlbmFyaW8uZGlzdHJpY3RdO1xuICAgIHRoaXMuZGlzdHJpY3RDaGlwLnRleHRDb250ZW50ID0gZGlzdC5uYW1lO1xuICAgIHRoaXMuY2F0ZWdvcnlDaGlwLnRleHRDb250ZW50ID0gc2NlbmFyaW8uY2F0ZWdvcnk7XG4gICAgdGhpcy5jbHVlQ2hpcC50ZXh0Q29udGVudCA9IHNjZW5hcmlvLmNsdWVUYWc7XG4gICAgdGhpcy5icmllZmluZ1RleHQudGV4dENvbnRlbnQgPSBzY2VuYXJpby5icmllZmluZztcbiAgICB0aGlzLnJlbmRlclByZXZpZXcoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTZWxlY3RlZEluZGV4KGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihNT0RBTFMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICBjb25zdCBtb2RhbCA9IE1PREFMU1t0aGlzLnNlbGVjdGVkSW5kZXhdO1xuICAgIGNvbnN0IHBjdCA9IDYuMjUgKyAodGhpcy5zZWxlY3RlZEluZGV4IC8gKE1PREFMUy5sZW5ndGggLSAxKSkgKiA4Ny41O1xuXG4gICAgdGhpcy5kaWFsVGh1bWIuc3R5bGUubGVmdCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLmRpYWxUaHVtYi5zdHlsZS5ib3JkZXJDb2xvciA9IG1vZGFsLmNvbG9yO1xuICAgIHRoaXMuZGlhbFRodW1iLnN0eWxlLmJveFNoYWRvdyA9IGAwIDAgMTZweCAke21vZGFsLmNvbG9yfSwgaW5zZXQgMCAwIDZweCByZ2JhKDI1NSwyNTUsMjU1LDAuNSlgO1xuICAgIHRoaXMuZGlhbEJhckFjdGl2ZS5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDIsIHBjdCAtIDQpfSVgO1xuICAgIHRoaXMuZGlhbE1lYW5pbmcudGV4dENvbnRlbnQgPSBtb2RhbC5tZWFuaW5nO1xuICAgIHRoaXMuZGlhbE1lYW5pbmcuc3R5bGUuY29sb3IgPSBtb2RhbC5jb2xvcjtcbiAgICB0aGlzLmRpYWxUcmFjay5zZXRBdHRyaWJ1dGUoJ2FyaWEtdmFsdWVub3cnLCBTdHJpbmcodGhpcy5zZWxlY3RlZEluZGV4KSk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc3RvcEJ1dHRvbnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMuc3RvcEJ1dHRvbnNbaV07XG4gICAgICBjb25zdCBhY3RpdmUgPSBpID09PSB0aGlzLnNlbGVjdGVkSW5kZXg7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYWN0aXZlKTtcbiAgICAgIGJ0bi5zdHlsZS5jb2xvciA9IGFjdGl2ZSA/IE1PREFMU1tpXS5jb2xvciA6ICcnO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyUHJldmlldygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJQcmV2aWV3KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50U2NlbmFyaW8pIHJldHVybjtcbiAgICBjb25zdCBtb2RhbCA9IE1PREFMU1t0aGlzLnNlbGVjdGVkSW5kZXhdO1xuICAgIHRoaXMucHJldmlld1NlbnRlbmNlLmlubmVySFRNTCA9XG4gICAgICBgJHt0aGlzLmVzY2FwZUh0bWwodGhpcy5jdXJyZW50U2NlbmFyaW8udGVtcGxhdGVCZWZvcmUpfWAgK1xuICAgICAgYDxzcGFuIGNsYXNzPVwibW9kYWwtc2xvdFwiIHN0eWxlPVwiYm9yZGVyLWNvbG9yOiR7bW9kYWwuY29sb3J9O2JhY2tncm91bmQ6JHttb2RhbC5jb2xvcn0zMztib3gtc2hhZG93OjAgMCAxMHB4ICR7bW9kYWwuY29sb3J9NTVcIj4ke21vZGFsLmxhYmVsfTwvc3Bhbj5gICtcbiAgICAgIGAke3RoaXMuZXNjYXBlSHRtbCh0aGlzLmN1cnJlbnRTY2VuYXJpby50ZW1wbGF0ZUFmdGVyKX1gO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUh1ZChzdGF0czogU2hpZnRTdGF0cywgZmxhc2hNZXRlcj86ICdwYW5pYycgfCAnc2FmZXR5Jyk6IHZvaWQge1xuICAgIGNvbnN0IHNob3duRGlzcGF0Y2ggPSBNYXRoLm1pbihzdGF0cy5jdXJyZW50SW5kZXggKyAxLCBzdGF0cy50b3RhbERpc3BhdGNoZXMpO1xuICAgIHRoaXMuaHVkU2hpZnQudGV4dENvbnRlbnQgPSBgJHtzaG93bkRpc3BhdGNofSAvICR7c3RhdHMudG90YWxEaXNwYXRjaGVzfWA7XG4gICAgdGhpcy5odWRTdHJlYWsudGV4dENvbnRlbnQgPSBgJHtzdGF0cy5zdHJlYWt9YDtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYCR7c3RhdHMuc2NvcmV9YDtcblxuICAgIHRoaXMucGFuaWNWYWwudGV4dENvbnRlbnQgPSBgJHtNYXRoLnJvdW5kKHN0YXRzLnBhbmljKX0lYDtcbiAgICB0aGlzLnBhbmljRmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgc3RhdHMucGFuaWMpKX0lYDtcblxuICAgIHRoaXMuc2FmZXR5VmFsLnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzdGF0cy5zYWZldHkpfSVgO1xuICAgIHRoaXMuc2FmZXR5RmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgc3RhdHMuc2FmZXR5KSl9JWA7XG5cbiAgICBpZiAoZmxhc2hNZXRlciA9PT0gJ3BhbmljJykge1xuICAgICAgdGhpcy5wYW5pY0JveC5jbGFzc0xpc3QucmVtb3ZlKCdhbGVydC1mbGFzaCcpO1xuICAgICAgdm9pZCB0aGlzLnBhbmljQm94Lm9mZnNldFdpZHRoO1xuICAgICAgdGhpcy5wYW5pY0JveC5jbGFzc0xpc3QuYWRkKCdhbGVydC1mbGFzaCcpO1xuICAgIH0gZWxzZSBpZiAoZmxhc2hNZXRlciA9PT0gJ3NhZmV0eScpIHtcbiAgICAgIHRoaXMuc2FmZXR5Qm94LmNsYXNzTGlzdC5yZW1vdmUoJ2FsZXJ0LWZsYXNoJyk7XG4gICAgICB2b2lkIHRoaXMuc2FmZXR5Qm94Lm9mZnNldFdpZHRoO1xuICAgICAgdGhpcy5zYWZldHlCb3guY2xhc3NMaXN0LmFkZCgnYWxlcnQtZmxhc2gnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0VHJhbnNtaXRFbmFibGVkKGVuYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0blRyYW5zbWl0LmRpc2FibGVkID0gIWVuYWJsZWQ7XG4gIH1cblxuICBwdWJsaWMgc2hvd0ZlZWRiYWNrKG91dGNvbWU6IE91dGNvbWVLaW5kLCB0aXRsZTogc3RyaW5nLCBkZXRhaWw6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdC5jbGFzc0xpc3QucmVtb3ZlKCdleGFjdCcsICdvdmVyJywgJ3VuZGVyJyk7XG4gICAgdGhpcy50b2FzdC5jbGFzc0xpc3QuYWRkKG91dGNvbWUsICdzaG93Jyk7XG4gICAgdGhpcy50b2FzdFBpbGwudGV4dENvbnRlbnQgPVxuICAgICAgb3V0Y29tZSA9PT0gJ2V4YWN0J1xuICAgICAgICA/ICdFWEFDVCBNQVRDSCdcbiAgICAgICAgOiBvdXRjb21lID09PSAnb3ZlcidcbiAgICAgICAgICA/ICdQQU5JQyBDQVNDQURFJ1xuICAgICAgICAgIDogJ0hBWkFSRCBEQU1BR0UnO1xuICAgIHRoaXMudG9hc3RUaXRsZS50ZXh0Q29udGVudCA9IHRpdGxlO1xuICAgIHRoaXMudG9hc3REZXRhaWwudGV4dENvbnRlbnQgPSBkZXRhaWw7XG5cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ3Nob3cnKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lciA9IG51bGw7XG4gICAgfSwgMjQwMCk7XG4gIH1cblxuICBwdWJsaWMgaGlkZVRvYXN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lciA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMudG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICB9XG5cbiAgcHVibGljIHNob3dTdW1tYXJ5KHN0YXRzOiBTaGlmdFN0YXRzLCB3b246IGJvb2xlYW4sIGZhaWxSZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuaGlkZVRvYXN0KCk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNvbnNvbGVFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IGFuc3dlcmVkID0gTWF0aC5tYXgoMSwgc3RhdHMucmVjb3Jkcy5sZW5ndGgpO1xuICAgIGNvbnN0IGFjY3VyYWN5ID0gTWF0aC5yb3VuZCgoc3RhdHMuZXhhY3RDb3VudCAvIGFuc3dlcmVkKSAqIDEwMCk7XG5cbiAgICBsZXQgZ3JhZGUgPSAnQyc7XG4gICAgaWYgKCF3b24pIHtcbiAgICAgIGdyYWRlID0gJ0YnO1xuICAgIH0gZWxzZSBpZiAoYWNjdXJhY3kgPj0gOTAgJiYgc3RhdHMucGFuaWMgPD0gMzUgJiYgc3RhdHMuc2FmZXR5ID49IDgwKSB7XG4gICAgICBncmFkZSA9ICdTJztcbiAgICB9IGVsc2UgaWYgKGFjY3VyYWN5ID49IDc1KSB7XG4gICAgICBncmFkZSA9ICdBJztcbiAgICB9IGVsc2UgaWYgKGFjY3VyYWN5ID49IDU1KSB7XG4gICAgICBncmFkZSA9ICdCJztcbiAgICB9XG5cbiAgICB0aGlzLnN1bW1hcnlLaWNrZXIudGV4dENvbnRlbnQgPSB3b24gPyAnU0hJRlQgQ09NUExFVEUnIDogJ1NISUZUIEZBSUxFRCc7XG4gICAgdGhpcy5zdW1tYXJ5R3JhZGUudGV4dENvbnRlbnQgPSBncmFkZTtcbiAgICB0aGlzLnN1bW1hcnlHcmFkZS5jbGFzc0xpc3QudG9nZ2xlKCdmYWlsJywgIXdvbik7XG4gICAgdGhpcy5zdW1tYXJ5SGVhZGluZy50ZXh0Q29udGVudCA9IHdvbiA/ICdUb3duIFNhZmVseSBDb29yZGluYXRlZCEnIDogJ0Rpc3BhdGNoIE92ZXJ3aGVsbWVkISc7XG4gICAgdGhpcy5zdW1tYXJ5U3VidGl0bGUudGV4dENvbnRlbnQgPSB3b25cbiAgICAgID8gYFlvdSBjYWxpYnJhdGVkICR7c3RhdHMuZXhhY3RDb3VudH0gb2YgJHtzdGF0cy50b3RhbERpc3BhdGNoZXN9IG1vZGFsIGJyb2FkY2FzdHMgd2l0aCBhIGJlc3Qgc3RyZWFrIG9mICR7c3RhdHMuYmVzdFN0cmVha30uYFxuICAgICAgOiBmYWlsUmVhc29uO1xuXG4gICAgdGhpcy5zdW1TY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0cy5zY29yZSk7XG4gICAgdGhpcy5zdW1BY2N1cmFjeS50ZXh0Q29udGVudCA9IGAke2FjY3VyYWN5fSVgO1xuICAgIHRoaXMuc3VtT3Zlci50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0cy5vdmVyQ291bnQpO1xuICAgIHRoaXMuc3VtVW5kZXIudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdHMudW5kZXJDb3VudCk7XG5cbiAgICAvLyBQb3B1bGF0ZSBtaXNzZWQtbW9kYWwgcmV2aWV3IGxpc3RcbiAgICBjb25zdCBtaXNzZWQ6IERpc3BhdGNoUmVjb3JkW10gPSBzdGF0cy5yZWNvcmRzLmZpbHRlcigocikgPT4gci5vdXRjb21lICE9PSAnZXhhY3QnKTtcbiAgICB0aGlzLnN1bVJldmlldy5pbm5lckhUTUwgPSAnJztcbiAgICBpZiAobWlzc2VkLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc3QgZGl2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkaXYuY2xhc3NOYW1lID0gJ3Jldmlldy1pdGVtJztcbiAgICAgIGRpdi5zdHlsZS5ib3JkZXJMZWZ0Q29sb3IgPSAnIzI2ZTg5Yic7XG4gICAgICBkaXYudGV4dENvbnRlbnQgPSAnRmxhd2xlc3Mgc2hpZnQhIEV2ZXJ5IHNpbmdsZSBtb2RhbCB2ZXJiIG1hdGNoZWQgdGhlIGJyaWVmaW5nIHVyZ2VuY3kuJztcbiAgICAgIHRoaXMuc3VtUmV2aWV3LmFwcGVuZENoaWxkKGRpdik7XG4gICAgfSBlbHNlIHtcbiAgICAgIGZvciAoY29uc3QgcmVjIG9mIG1pc3NlZCkge1xuICAgICAgICBjb25zdCBkaXYgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgZGl2LmNsYXNzTmFtZSA9ICdyZXZpZXctaXRlbSc7XG4gICAgICAgIGRpdi5zdHlsZS5ib3JkZXJMZWZ0Q29sb3IgPSByZWMub3V0Y29tZSA9PT0gJ292ZXInID8gJyNmZmNhMjgnIDogJyNmZjNkNTcnO1xuICAgICAgICBjb25zdCBjaG9zZW5MYmwgPSBNT0RBTF9CWV9JRFtyZWMuY2hvc2VuTW9kYWxdLmxhYmVsO1xuICAgICAgICBjb25zdCB0YXJnZXRMYmwgPSBNT0RBTF9CWV9JRFtyZWMuc2NlbmFyaW8udGFyZ2V0TW9kYWxdLmxhYmVsO1xuICAgICAgICBkaXYudGV4dENvbnRlbnQgPSBgU2VudCAke2Nob3NlbkxibH0gaW5zdGVhZCBvZiAke3RhcmdldExibH06ICR7cmVjLnNjZW5hcmlvLmV4cGxhbmF0aW9ufWA7XG4gICAgICAgIHRoaXMuc3VtUmV2aWV3LmFwcGVuZENoaWxkKGRpdik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlc2NhcGVIdG1sKHN0cjogc3RyaW5nKTogc3RyaW5nIHtcbiAgICByZXR1cm4gc3RyXG4gICAgICAucmVwbGFjZSgvJi9nLCAnJmFtcDsnKVxuICAgICAgLnJlcGxhY2UoLzwvZywgJyZsdDsnKVxuICAgICAgLnJlcGxhY2UoLz4vZywgJyZndDsnKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEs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
