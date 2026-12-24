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

  // ../tmp/pf-build-phaser-shim-PpMCZK/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-PpMCZK/phaser-global-shim.cjs"(exports, module) {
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

  // src/data/scenes.ts
  var SENSE_META = {
    sight: {
      label: "Sight",
      color: "#C77D1A",
      bgSoft: "#FFF3DA",
      border: "#E5A84B",
      colorInt: 15050827,
      shortVerb: "looks"
    },
    sound: {
      label: "Sound",
      color: "#2B6CA3",
      bgSoft: "#E3F1FC",
      border: "#5BA0D8",
      colorInt: 6004952,
      shortVerb: "sounds"
    },
    smell: {
      label: "Smell",
      color: "#7B46B8",
      bgSoft: "#F1E8FC",
      border: "#A777E3",
      colorInt: 10975203,
      shortVerb: "smells"
    },
    taste: {
      label: "Taste",
      color: "#C94436",
      bgSoft: "#FCE8E6",
      border: "#E87366",
      colorInt: 15233894,
      shortVerb: "tastes"
    },
    touch: {
      label: "Touch",
      color: "#1E8275",
      bgSoft: "#E1F5F2",
      border: "#49B3A5",
      colorInt: 4830117,
      shortVerb: "feels"
    }
  };
  var SCENE_LEVELS = [
    {
      id: "cozy_soup",
      title: "The Cozy Soup Kitchen",
      subtitle: "Paint a warm kitchen lunch with vivid sensory words",
      bgColorKey: "bg_soup_color",
      bgSketchKey: "bg_soup_sketch",
      bgColorPath: "assets/backgrounds/scene_soup.png",
      bgSketchPath: "assets/backgrounds/scene_soup_sketch.png",
      propColorKey: "prop_soup_color",
      propSketchKey: "prop_soup_sketch",
      propColorPath: "assets/sprites/prop_soup_bowl.png",
      propSketchPath: "assets/sprites/prop_soup_bowl_sketch.png",
      propPlacement: { x: 0.51, y: 0.56, heightRatio: 0.44 },
      accentHex: "#D97B29",
      segments: [
        { type: "text", text: "The bowl of soup looked " },
        { type: "slot", slotId: "soup_sight" },
        { type: "text", text: " on the sunlit table. It made a " },
        { type: "slot", slotId: "soup_sound" },
        { type: "text", text: " as it warmed, and the air smelled of " },
        { type: "slot", slotId: "soup_smell" },
        { type: "text", text: ". One spoonful tasted like " },
        { type: "slot", slotId: "soup_taste" },
        { type: "text", text: ", while the bowl felt " },
        { type: "slot", slotId: "soup_touch" },
        { type: "text", text: " in my hands." }
      ],
      slots: [
        {
          id: "soup_sight",
          sense: "sight",
          vagueWord: "nice",
          targetChipId: "chip_soup_sight",
          bloomX: 0.64,
          bloomY: 0.28,
          bloomRadius: 0.34,
          nudgeHint: "This slot describes how the soup LOOKS \u2014 try a Sight detail!"
        },
        {
          id: "soup_sound",
          sense: "sound",
          vagueWord: "loud noise",
          targetChipId: "chip_soup_sound",
          bloomX: 0.34,
          bloomY: 0.54,
          bloomRadius: 0.3,
          nudgeHint: "Listen closely! This slot describes what you HEAR \u2014 try a Sound detail."
        },
        {
          id: "soup_smell",
          sense: "smell",
          vagueWord: "good stuff",
          targetChipId: "chip_soup_smell",
          bloomX: 0.52,
          bloomY: 0.38,
          bloomRadius: 0.32,
          nudgeHint: "Take a sniff! This slot describes the aroma \u2014 try a Smell detail."
        },
        {
          id: "soup_taste",
          sense: "taste",
          vagueWord: "yummy food",
          targetChipId: "chip_soup_taste",
          bloomX: 0.51,
          bloomY: 0.62,
          bloomRadius: 0.3,
          nudgeHint: "Imagine a spoonful! This slot describes flavor \u2014 try a Taste detail."
        },
        {
          id: "soup_touch",
          sense: "touch",
          vagueWord: "hot",
          targetChipId: "chip_soup_touch",
          bloomX: 0.72,
          bloomY: 0.7,
          bloomRadius: 0.34,
          nudgeHint: "How does the bowl feel in your hands? Try a Touch detail!"
        }
      ],
      chips: [
        { id: "chip_soup_smell", label: "savory roasted garlic", sense: "smell" },
        { id: "chip_soup_sight", label: "glowing golden-orange", sense: "sight" },
        { id: "chip_soup_touch", label: "toasty warm ceramic", sense: "touch" },
        { id: "chip_soup_sound", label: "gentle bubbling simmer", sense: "sound" },
        { id: "chip_soup_taste", label: "rich, velvety tomato", sense: "taste" },
        {
          id: "chip_soup_decoy",
          label: "super awesome",
          sense: "taste",
          isDecoy: true,
          decoyHint: '"Super awesome" tells instead of showing! Choose a concrete sensory detail.'
        }
      ]
    },
    {
      id: "starlight_campfire",
      title: "Starlight Campfire",
      subtitle: "Bring a twilight forest camp to life with glowing details",
      bgColorKey: "bg_campfire_color",
      bgSketchKey: "bg_campfire_sketch",
      bgColorPath: "assets/backgrounds/scene_campfire.png",
      bgSketchPath: "assets/backgrounds/scene_campfire_sketch.png",
      propColorKey: "prop_campfire_color",
      propSketchKey: "prop_campfire_sketch",
      propColorPath: "assets/sprites/prop_campfire.png",
      propSketchPath: "assets/sprites/prop_campfire_sketch.png",
      propPlacement: { x: 0.5, y: 0.73, heightRatio: 0.44 },
      accentHex: "#D46A28",
      segments: [
        { type: "text", text: "Under the starry sky, the campfire sent up " },
        { type: "slot", slotId: "camp_sight" },
        { type: "text", text: ". Dry pine logs made " },
        { type: "slot", slotId: "camp_sound" },
        { type: "text", text: ", and the breeze smelled of " },
        { type: "slot", slotId: "camp_smell" },
        { type: "text", text: ". Our roasted marshmallows tasted like " },
        { type: "slot", slotId: "camp_taste" },
        { type: "text", text: ", while the fire felt like " },
        { type: "slot", slotId: "camp_touch" },
        { type: "text", text: " on our cheeks." }
      ],
      slots: [
        {
          id: "camp_sight",
          sense: "sight",
          vagueWord: "bright light",
          targetChipId: "chip_camp_sight",
          bloomX: 0.5,
          bloomY: 0.3,
          bloomRadius: 0.36,
          nudgeHint: "Look at the flames against the night sky \u2014 pick a Sight detail!"
        },
        {
          id: "camp_sound",
          sense: "sound",
          vagueWord: "noisy sounds",
          targetChipId: "chip_camp_sound",
          bloomX: 0.32,
          bloomY: 0.68,
          bloomRadius: 0.3,
          nudgeHint: "What do dry pine logs sound like in a fire? Try a Sound detail!"
        },
        {
          id: "camp_smell",
          sense: "smell",
          vagueWord: "strong smoke",
          targetChipId: "chip_camp_smell",
          bloomX: 0.52,
          bloomY: 0.48,
          bloomRadius: 0.32,
          nudgeHint: "Breathe in the forest air \u2014 this slot needs a Smell detail!"
        },
        {
          id: "camp_taste",
          sense: "taste",
          vagueWord: "sweet treats",
          targetChipId: "chip_camp_taste",
          bloomX: 0.62,
          bloomY: 0.72,
          bloomRadius: 0.28,
          nudgeHint: "Yum! This slot describes the marshmallow flavor \u2014 pick a Taste detail."
        },
        {
          id: "camp_touch",
          sense: "touch",
          vagueWord: "warm air",
          targetChipId: "chip_camp_touch",
          bloomX: 0.28,
          bloomY: 0.46,
          bloomRadius: 0.34,
          nudgeHint: "Feel the fire on your cheeks! This slot needs a Touch detail."
        }
      ],
      chips: [
        { id: "chip_camp_sound", label: "snapping, crackling pops", sense: "sound" },
        { id: "chip_camp_taste", label: "gooey toasted caramel", sense: "taste" },
        { id: "chip_camp_sight", label: "dancing amber sparks", sense: "sight" },
        { id: "chip_camp_touch", label: "cozy glowing heat", sense: "touch" },
        { id: "chip_camp_smell", label: "smoky cedar wood", sense: "smell" },
        {
          id: "chip_camp_decoy",
          label: "really neat",
          sense: "sight",
          isDecoy: true,
          decoyHint: '"Really neat" is vague and tells instead of showing! Pick a vivid sensory phrase.'
        }
      ]
    },
    {
      id: "rainy_bakery",
      title: "Rainy-Day Bakery",
      subtitle: "Fill a cozy corner shop with warm bakery sensations",
      bgColorKey: "bg_bakery_color",
      bgSketchKey: "bg_bakery_sketch",
      bgColorPath: "assets/backgrounds/scene_bakery.png",
      bgSketchPath: "assets/backgrounds/scene_bakery_sketch.png",
      propColorKey: "prop_bakery_color",
      propSketchKey: "prop_bakery_sketch",
      propColorPath: "assets/sprites/prop_bakery_tray.png",
      propSketchPath: "assets/sprites/prop_bakery_tray_sketch.png",
      propPlacement: { x: 0.5, y: 0.73, heightRatio: 0.44 },
      accentHex: "#B86A35",
      segments: [
        { type: "text", text: "On the wooden counter, rows of pastries looked " },
        { type: "slot", slotId: "bake_sight" },
        { type: "text", text: ". Raindrops tapped a " },
        { type: "slot", slotId: "bake_sound" },
        { type: "text", text: " against the window, and the room smelled of " },
        { type: "slot", slotId: "bake_smell" },
        { type: "text", text: ". One bite of a berry scone tasted like " },
        { type: "slot", slotId: "bake_taste" },
        { type: "text", text: ", and its crust felt like " },
        { type: "slot", slotId: "bake_touch" },
        { type: "text", text: "." }
      ],
      slots: [
        {
          id: "bake_sight",
          sense: "sight",
          vagueWord: "pretty",
          targetChipId: "chip_bake_sight",
          bloomX: 0.5,
          bloomY: 0.34,
          bloomRadius: 0.34,
          nudgeHint: "How do the pastries look under the warm lamps? Pick a Sight detail!"
        },
        {
          id: "bake_sound",
          sense: "sound",
          vagueWord: "quiet beat",
          targetChipId: "chip_bake_sound",
          bloomX: 0.5,
          bloomY: 0.48,
          bloomRadius: 0.32,
          nudgeHint: "Listen to the raindrops on the glass \u2014 this slot needs a Sound detail!"
        },
        {
          id: "bake_smell",
          sense: "smell",
          vagueWord: "sweet things",
          targetChipId: "chip_bake_smell",
          bloomX: 0.3,
          bloomY: 0.44,
          bloomRadius: 0.32,
          nudgeHint: "What cozy bakery scent fills the air? Try a Smell detail!"
        },
        {
          id: "bake_taste",
          sense: "taste",
          vagueWord: "good fruit",
          targetChipId: "chip_bake_taste",
          bloomX: 0.52,
          bloomY: 0.74,
          bloomRadius: 0.28,
          nudgeHint: "Picture taking a bite of the berry scone \u2014 pick a Taste detail!"
        },
        {
          id: "bake_touch",
          sense: "touch",
          vagueWord: "soft bread",
          targetChipId: "chip_bake_touch",
          bloomX: 0.72,
          bloomY: 0.68,
          bloomRadius: 0.32,
          nudgeHint: "How does the warm scone feel in your fingers? Try a Touch detail!"
        }
      ],
      chips: [
        { id: "chip_bake_touch", label: "flaky, pillowy crumb", sense: "touch" },
        { id: "chip_bake_smell", label: "warm cinnamon and vanilla", sense: "smell" },
        { id: "chip_bake_sound", label: "gentle pattering rhythm", sense: "sound" },
        { id: "chip_bake_sight", label: "sugar-dusted golden-brown", sense: "sight" },
        { id: "chip_bake_taste", label: "tart, juicy wild berry", sense: "taste" },
        {
          id: "chip_bake_decoy",
          label: "very great",
          sense: "smell",
          isDecoy: true,
          decoyHint: '"Very great" tells instead of showing! Pick a detail readers can picture.'
        }
      ]
    },
    {
      id: "secret_garden",
      title: "Sunlit Secret Garden",
      subtitle: "Awaken a dew-sparkling garden after a spring shower",
      bgColorKey: "bg_garden_color",
      bgSketchKey: "bg_garden_sketch",
      bgColorPath: "assets/backgrounds/scene_garden.png",
      bgSketchPath: "assets/backgrounds/scene_garden_sketch.png",
      propColorKey: "prop_garden_color",
      propSketchKey: "prop_garden_sketch",
      propColorPath: "assets/sprites/prop_garden_birds.png",
      propSketchPath: "assets/sprites/prop_garden_birds_sketch.png",
      propPlacement: { x: 0.58, y: 0.38, heightRatio: 0.3 },
      accentHex: "#3A8E5C",
      segments: [
        { type: "text", text: "After the shower, the flowerbeds showed " },
        { type: "slot", slotId: "gard_sight" },
        { type: "text", text: ". Songbirds filled the archway with " },
        { type: "slot", slotId: "gard_sound" },
        { type: "text", text: ", and the breeze smelled of " },
        { type: "slot", slotId: "gard_smell" },
        { type: "text", text: ". Ripe strawberries burst with " },
        { type: "slot", slotId: "gard_taste" },
        { type: "text", text: ", while the path felt like " },
        { type: "slot", slotId: "gard_touch" },
        { type: "text", text: " beneath my shoes." }
      ],
      slots: [
        {
          id: "gard_sight",
          sense: "sight",
          vagueWord: "nice colors",
          targetChipId: "chip_gard_sight",
          bloomX: 0.24,
          bloomY: 0.7,
          bloomRadius: 0.34,
          nudgeHint: "Look at the blooming flowerbeds \u2014 this slot needs a Sight detail!"
        },
        {
          id: "gard_sound",
          sense: "sound",
          vagueWord: "happy noise",
          targetChipId: "chip_gard_sound",
          bloomX: 0.58,
          bloomY: 0.36,
          bloomRadius: 0.32,
          nudgeHint: "Listen to the songbirds on the archway \u2014 pick a Sound detail!"
        },
        {
          id: "gard_smell",
          sense: "smell",
          vagueWord: "fresh air",
          targetChipId: "chip_gard_smell",
          bloomX: 0.76,
          bloomY: 0.52,
          bloomRadius: 0.32,
          nudgeHint: "What fragrant scents rise after spring rain? Try a Smell detail!"
        },
        {
          id: "gard_taste",
          sense: "taste",
          vagueWord: "great flavor",
          targetChipId: "chip_gard_taste",
          bloomX: 0.34,
          bloomY: 0.82,
          bloomRadius: 0.28,
          nudgeHint: "Imagine tasting a ripe red strawberry \u2014 pick a Taste detail!"
        },
        {
          id: "gard_touch",
          sense: "touch",
          vagueWord: "wet ground",
          targetChipId: "chip_gard_touch",
          bloomX: 0.52,
          bloomY: 0.76,
          bloomRadius: 0.34,
          nudgeHint: "How does the mossy stone path feel? Pick a Touch detail!"
        }
      ],
      chips: [
        { id: "chip_gard_smell", label: "sweet jasmine and damp earth", sense: "smell" },
        { id: "chip_gard_taste", label: "sun-warmed sugary juice", sense: "taste" },
        { id: "chip_gard_touch", label: "cool, velvety damp moss", sense: "touch" },
        { id: "chip_gard_sight", label: "vivid petals sparkling with dew", sense: "sight" },
        { id: "chip_gard_sound", label: "cheerful morning chirping", sense: "sound" },
        {
          id: "chip_gard_decoy",
          label: "extra nice",
          sense: "touch",
          isDecoy: true,
          decoyHint: '"Extra nice" is vague and tells instead of showing! Choose a concrete sensory detail.'
        }
      ]
    }
  ];

  // src/scenes/WatercolorScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var REVEAL_W = 1024;
  var REVEAL_H = 512;
  var WatercolorScene = class extends import_phaser.default.Scene {
    currentLevel = SCENE_LEVELS[0];
    unlockedSenses = /* @__PURE__ */ new Set();
    fullBloomActive = false;
    isTitlePreview = true;
    elapsed = 0;
    // Layout frame of the visible painting window in canvas coordinates
    frameRect = { x: 0, y: 0, w: 800, h: 400 };
    imgBounds = { x: 0, y: 0, w: 800, h: 400 };
    // Display objects
    paperBackdrop;
    bgSketch;
    bgColorReveal;
    propSketch;
    propColor;
    vfxGfx;
    // Dynamic reveal CanvasTexture + offscreen mask canvas
    revealTex;
    maskCanvas;
    maskCtx;
    bloomBlobs = [];
    needsRevealRedraw = false;
    // Live sensory VFX state
    particles = [];
    soundRipples = [];
    soundPulseTimer = 0;
    tasteSparkleTimer = 0;
    sightMoteTimer = 0;
    confettiTimer = 0;
    // Callbacks
    onReadyCallback;
    resizeHandler;
    windowResizeHandler;
    constructor() {
      super({ key: "WatercolorScene" });
    }
    setOnReady(cb) {
      this.onReadyCallback = cb;
    }
    preload() {
      for (const lvl of SCENE_LEVELS) {
        if (!this.textures.exists(lvl.bgColorKey)) {
          this.load.image(lvl.bgColorKey, lvl.bgColorPath);
        }
        if (!this.textures.exists(lvl.bgSketchKey)) {
          this.load.image(lvl.bgSketchKey, lvl.bgSketchPath);
        }
        if (!this.textures.exists(lvl.propColorKey)) {
          this.load.image(lvl.propColorKey, lvl.propColorPath);
        }
        if (!this.textures.exists(lvl.propSketchKey)) {
          this.load.image(lvl.propSketchKey, lvl.propSketchPath);
        }
      }
    }
    create() {
      this.elapsed = 0;
      this.particles = [];
      this.soundRipples = [];
      this.bloomBlobs = [];
      this.unlockedSenses.clear();
      this.fullBloomActive = false;
      this.paperBackdrop = this.add.rectangle(0, 0, this.scale.width, this.scale.height, 15722197).setOrigin(0, 0).setDepth(0);
      this.maskCanvas = document.createElement("canvas");
      this.maskCanvas.width = REVEAL_W;
      this.maskCanvas.height = REVEAL_H;
      this.maskCtx = this.maskCanvas.getContext("2d");
      if (this.textures.exists("watercolor_reveal")) {
        this.revealTex = this.textures.get("watercolor_reveal");
      } else {
        this.revealTex = this.textures.createCanvas("watercolor_reveal", REVEAL_W, REVEAL_H);
      }
      this.bgSketch = this.add.image(0, 0, this.currentLevel.bgSketchKey).setDepth(1);
      this.bgColorReveal = this.add.image(0, 0, "watercolor_reveal").setDepth(2);
      this.propSketch = this.add.image(0, 0, this.currentLevel.propSketchKey).setDepth(3);
      this.propColor = this.add.image(0, 0, this.currentLevel.propColorKey).setDepth(4).setAlpha(0);
      this.vfxGfx = this.add.graphics().setDepth(6);
      this.loadSceneLevel(SCENE_LEVELS[0], true);
      this.resizeHandler = () => this.syncLayout();
      this.windowResizeHandler = () => this.syncLayout();
      this.scale.on("resize", this.resizeHandler);
      window.addEventListener("resize", this.windowResizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) this.scale.off("resize", this.resizeHandler);
        if (this.windowResizeHandler) window.removeEventListener("resize", this.windowResizeHandler);
      });
      this.syncLayout();
      this.onReadyCallback?.();
    }
    loadSceneLevel(level, titlePreview = false) {
      this.currentLevel = level;
      this.isTitlePreview = titlePreview;
      this.unlockedSenses.clear();
      this.fullBloomActive = false;
      this.bloomBlobs = [];
      this.particles = [];
      this.soundRipples = [];
      this.bgSketch.setTexture(level.bgSketchKey);
      this.propSketch.setTexture(level.propSketchKey);
      this.propColor.setTexture(level.propColorKey);
      this.maskCtx.clearRect(0, 0, REVEAL_W, REVEAL_H);
      this.revealTex.clear();
      if (titlePreview) {
        this.propColor.setAlpha(0.85);
        this.bloomBlobs.push({
          nx: 0.5,
          ny: 0.52,
          targetRadius: 0.44,
          currentRadius: 0.06,
          sense: "sight",
          seed: 1.2,
          done: false
        });
        this.unlockedSenses.add("sight");
        this.unlockedSenses.add("smell");
        this.needsRevealRedraw = true;
      } else {
        this.propColor.setAlpha(0);
        this.revealTex.refresh();
      }
      this.syncLayout();
    }
    triggerSenseBloom(sense, nx, ny, radius) {
      this.unlockedSenses.add(sense);
      this.bloomBlobs.push({
        nx,
        ny,
        targetRadius: radius,
        currentRadius: 0.02,
        sense,
        seed: this.bloomBlobs.length * 1.9 + 0.7,
        done: false
      });
      this.needsRevealRedraw = true;
      const targetAlpha = Math.min(1, 0.25 + this.unlockedSenses.size * 0.19);
      this.tweens.add({
        targets: this.propColor,
        alpha: targetAlpha,
        duration: 520,
        ease: "Sine.easeOut"
      });
      const baseScale = this.propSketch.scaleX;
      this.tweens.add({
        targets: [this.propSketch, this.propColor],
        scaleX: baseScale * 1.07,
        scaleY: baseScale * 1.07,
        duration: 180,
        yoyo: true,
        ease: "Back.easeOut"
      });
      const px = this.imgBounds.x + nx * this.imgBounds.w;
      const py = this.imgBounds.y + ny * this.imgBounds.h;
      const color = SENSE_META[sense].colorInt;
      for (let i = 0; i < 16; i++) {
        const ang = Math.PI * 2 * i / 16 + (Math.random() - 0.5) * 0.35;
        const spd = 28 + Math.random() * 72;
        this.particles.push({
          x: px,
          y: py,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 12,
          size: 3.5 + Math.random() * 5.5,
          alpha: 0.9,
          maxAlpha: 0.9,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.55,
          color,
          kind: sense === "taste" ? "sparkle" : "mote",
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 3
        });
      }
      if (sense === "sound") {
        this.soundRipples.push({ nx, ny, age: 0, maxAge: 1.5, color });
      }
    }
    triggerFullBloom() {
      this.fullBloomActive = true;
      this.bloomBlobs.push({
        nx: 0.5,
        ny: 0.5,
        targetRadius: 0.92,
        currentRadius: 0.1,
        sense: "sight",
        seed: 4.2,
        done: false
      });
      this.needsRevealRedraw = true;
      this.tweens.add({
        targets: this.propColor,
        alpha: 1,
        duration: 600,
        ease: "Sine.easeOut"
      });
      const palette = [15050827, 6004952, 10975203, 15233894, 4830117, 16774084];
      for (let i = 0; i < 36; i++) {
        this.particles.push({
          x: this.frameRect.x + Math.random() * this.frameRect.w,
          y: this.frameRect.y + this.frameRect.h * (0.1 + Math.random() * 0.4),
          vx: (Math.random() - 0.5) * 75,
          vy: -40 - Math.random() * 55,
          size: 5 + Math.random() * 5,
          alpha: 0.95,
          maxAlpha: 0.95,
          life: 0,
          maxLife: 1.6 + Math.random() * 1.1,
          color: palette[i % palette.length],
          kind: "confetti",
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 5
        });
      }
    }
    triggerInkSplash() {
      const cx = this.frameRect.x + this.frameRect.w * (0.35 + Math.random() * 0.3);
      const cy = this.frameRect.y + this.frameRect.h * (0.55 + Math.random() * 0.25);
      for (let i = 0; i < 12; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 25 + Math.random() * 65;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 3 + Math.random() * 5,
          alpha: 0.72,
          maxAlpha: 0.72,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.3,
          color: 6114108,
          kind: "splash",
          rot: 0,
          vRot: 0
        });
      }
    }
    syncLayout() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (!this.paperBackdrop) return;
      this.paperBackdrop.setSize(w, h);
      if (this.isTitlePreview) {
        this.frameRect = { x: 0, y: 0, w, h };
      } else {
        const el = document.getElementById("canvas-window");
        const rect = el?.getBoundingClientRect();
        if (rect && rect.width > 40 && rect.height > 40) {
          this.frameRect = {
            x: rect.left,
            y: rect.top,
            w: rect.width,
            h: rect.height
          };
        } else {
          this.frameRect = { x: 12, y: 58, w: Math.max(200, w - 24), h: Math.max(160, h * 0.48) };
        }
      }
      const srcAspect = 2;
      const dstAspect = this.frameRect.w / Math.max(1, this.frameRect.h);
      let drawW;
      let drawH;
      if (dstAspect > srcAspect) {
        drawW = this.frameRect.w;
        drawH = drawW / srcAspect;
      } else {
        drawH = this.frameRect.h;
        drawW = drawH * srcAspect;
      }
      const cx = this.frameRect.x + this.frameRect.w * 0.5;
      const cy = this.frameRect.y + this.frameRect.h * 0.5;
      this.imgBounds = {
        x: cx - drawW * 0.5,
        y: cy - drawH * 0.5,
        w: drawW,
        h: drawH
      };
      this.bgSketch.setPosition(cx, cy).setDisplaySize(drawW, drawH);
      this.bgColorReveal.setPosition(cx, cy).setDisplaySize(drawW, drawH);
      const cropLeft = Math.max(0, (this.frameRect.x - this.imgBounds.x) / drawW);
      const cropRight = Math.max(0, (this.imgBounds.x + drawW - (this.frameRect.x + this.frameRect.w)) / drawW);
      const cropTop = Math.max(0, (this.frameRect.y - this.imgBounds.y) / drawH);
      const cropBottom = Math.max(0, (this.imgBounds.y + drawH - (this.frameRect.y + this.frameRect.h)) / drawH);
      const bgSrcW = 2048;
      const bgSrcH = 1024;
      this.bgSketch.setCrop(
        cropLeft * bgSrcW,
        cropTop * bgSrcH,
        (1 - cropLeft - cropRight) * bgSrcW,
        (1 - cropTop - cropBottom) * bgSrcH
      );
      this.bgColorReveal.setCrop(
        cropLeft * REVEAL_W,
        cropTop * REVEAL_H,
        (1 - cropLeft - cropRight) * REVEAL_W,
        (1 - cropTop - cropBottom) * REVEAL_H
      );
      const p = this.currentLevel.propPlacement;
      const propX = this.frameRect.x + p.x * this.frameRect.w;
      const propY = this.frameRect.y + p.y * this.frameRect.h;
      const propSize = Math.min(this.frameRect.w * 0.42, this.frameRect.h * p.heightRatio);
      const propScale = propSize / 512;
      this.propSketch.setPosition(propX, propY).setScale(propScale);
      this.propColor.setPosition(propX, propY).setScale(propScale);
    }
    stepSimulation(dt) {
      const clampedDt = Math.min(dt, 0.05);
      this.elapsed += clampedDt;
      let anyExpanding = false;
      for (const blob of this.bloomBlobs) {
        if (!blob.done) {
          const speed = this.fullBloomActive ? 0.65 : 0.42;
          blob.currentRadius += (blob.targetRadius - blob.currentRadius) * Math.min(1, clampedDt * 4.5) + speed * clampedDt * 0.18;
          if (blob.currentRadius >= blob.targetRadius - 4e-3) {
            blob.currentRadius = blob.targetRadius;
            blob.done = true;
          }
          anyExpanding = true;
        }
      }
      if (anyExpanding || this.needsRevealRedraw) {
        this.redrawWatercolorReveal();
        this.needsRevealRedraw = false;
      }
      if (this.propColor && this.unlockedSenses.size > 0) {
        const bob = Math.sin(this.elapsed * 2.2) * 1.6;
        const p = this.currentLevel.propPlacement;
        const baseY = this.frameRect.y + p.y * this.frameRect.h;
        this.propSketch.y = baseY + bob;
        this.propColor.y = baseY + bob;
      }
      if (this.unlockedSenses.has("sight")) {
        this.sightMoteTimer += clampedDt;
        if (this.sightMoteTimer > 0.35 && this.particles.length < 90) {
          this.sightMoteTimer = 0;
          this.particles.push({
            x: this.frameRect.x + Math.random() * this.frameRect.w,
            y: this.frameRect.y + Math.random() * this.frameRect.h * 0.85,
            vx: (Math.random() - 0.5) * 14,
            vy: -10 - Math.random() * 14,
            size: 2.5 + Math.random() * 3.5,
            alpha: 0,
            maxAlpha: 0.65,
            life: 0,
            maxLife: 2.4 + Math.random() * 1.4,
            color: 16770204,
            kind: "mote",
            rot: 0,
            vRot: 0
          });
        }
      }
      if (this.unlockedSenses.has("sound")) {
        this.soundPulseTimer += clampedDt;
        if (this.soundPulseTimer > 1.35) {
          this.soundPulseTimer = 0;
          const soundSlot = this.currentLevel.slots.find((s) => s.sense === "sound");
          this.soundRipples.push({
            nx: soundSlot ? soundSlot.bloomX : 0.45,
            ny: soundSlot ? soundSlot.bloomY : 0.55,
            age: 0,
            maxAge: 1.6,
            color: SENSE_META.sound.colorInt
          });
        }
      }
      if (this.unlockedSenses.has("taste")) {
        this.tasteSparkleTimer += clampedDt;
        if (this.tasteSparkleTimer > 0.28 && this.particles.length < 95) {
          this.tasteSparkleTimer = 0;
          const p = this.currentLevel.propPlacement;
          const cx = this.frameRect.x + p.x * this.frameRect.w;
          const cy = this.frameRect.y + p.y * this.frameRect.h;
          this.particles.push({
            x: cx + (Math.random() - 0.5) * this.frameRect.w * 0.22,
            y: cy + (Math.random() - 0.5) * this.frameRect.h * 0.22,
            vx: (Math.random() - 0.5) * 18,
            vy: -18 - Math.random() * 20,
            size: 4 + Math.random() * 4,
            alpha: 0,
            maxAlpha: 0.9,
            life: 0,
            maxLife: 1.1 + Math.random() * 0.6,
            color: Math.random() > 0.45 ? 15891811 : 16766315,
            kind: "sparkle",
            rot: Math.random() * Math.PI,
            vRot: 1.8
          });
        }
      }
      if (this.fullBloomActive) {
        this.confettiTimer += clampedDt;
        if (this.confettiTimer > 0.22 && this.particles.length < 110) {
          this.confettiTimer = 0;
          const palette = [15050827, 6004952, 10975203, 15233894, 4830117];
          this.particles.push({
            x: this.frameRect.x + Math.random() * this.frameRect.w,
            y: this.frameRect.y - 6,
            vx: (Math.random() - 0.5) * 26,
            vy: 24 + Math.random() * 28,
            size: 4 + Math.random() * 4,
            alpha: 0.85,
            maxAlpha: 0.85,
            life: 0,
            maxLife: 3,
            color: palette[Math.floor(Math.random() * palette.length)],
            kind: "confetti",
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 3
          });
        }
      }
      for (let i = this.soundRipples.length - 1; i >= 0; i--) {
        this.soundRipples[i].age += clampedDt;
        if (this.soundRipples[i].age >= this.soundRipples[i].maxAge) {
          this.soundRipples.splice(i, 1);
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.life += clampedDt;
        if (pt.life >= pt.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        pt.x += pt.vx * clampedDt;
        pt.y += pt.vy * clampedDt;
        if (pt.kind === "confetti") {
          pt.vy += 28 * clampedDt;
          pt.vx += Math.sin(this.elapsed * 3 + i) * 14 * clampedDt;
        } else if (pt.kind === "splash") {
          pt.vx *= 0.94;
          pt.vy *= 0.94;
        }
        pt.rot += pt.vRot * clampedDt;
        const t = pt.life / pt.maxLife;
        pt.alpha = t < 0.2 ? t / 0.2 * pt.maxAlpha : (1 - (t - 0.2) / 0.8) * pt.maxAlpha;
      }
      this.drawSensoryVfx();
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
    redrawWatercolorReveal() {
      const srcTex = this.textures.get(this.currentLevel.bgColorKey);
      const srcImg = srcTex?.getSourceImage();
      if (!srcImg) return;
      const mctx = this.maskCtx;
      mctx.clearRect(0, 0, REVEAL_W, REVEAL_H);
      for (const blob of this.bloomBlobs) {
        const cx = blob.nx * REVEAL_W;
        const cy = blob.ny * REVEAL_H;
        const r = Math.max(8, blob.currentRadius * REVEAL_W);
        const lobes = [
          { ox: 0, oy: 0, s: 1 },
          { ox: Math.cos(blob.seed) * r * 0.22, oy: Math.sin(blob.seed) * r * 0.18, s: 0.78 },
          { ox: Math.cos(blob.seed + 2.1) * r * 0.24, oy: Math.sin(blob.seed + 2.1) * r * 0.2, s: 0.72 },
          { ox: Math.cos(blob.seed + 4.2) * r * 0.2, oy: Math.sin(blob.seed + 4.2) * r * 0.22, s: 0.75 }
        ];
        for (const l of lobes) {
          const lx = cx + l.ox;
          const ly = cy + l.oy;
          const lr = r * l.s;
          const grad = mctx.createRadialGradient(lx, ly, lr * 0.15, lx, ly, lr);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.68, "rgba(255,255,255,0.92)");
          grad.addColorStop(0.88, "rgba(255,255,255,0.45)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          mctx.fillStyle = grad;
          mctx.beginPath();
          mctx.arc(lx, ly, lr, 0, Math.PI * 2);
          mctx.fill();
        }
      }
      const ctx = this.revealTex.getContext();
      ctx.save();
      ctx.clearRect(0, 0, REVEAL_W, REVEAL_H);
      ctx.drawImage(this.maskCanvas, 0, 0);
      ctx.globalCompositeOperation = "source-in";
      ctx.drawImage(srcImg, 0, 0, REVEAL_W, REVEAL_H);
      ctx.restore();
      this.revealTex.refresh();
    }
    drawSensoryVfx() {
      const g = this.vfxGfx;
      g.clear();
      const fx = this.frameRect.x;
      const fy = this.frameRect.y;
      const fw = this.frameRect.w;
      const fh = this.frameRect.h;
      if (this.unlockedSenses.has("sight")) {
        const sway = Math.sin(this.elapsed * 0.9) * 14;
        g.fillStyle(16770723, 0.11 + Math.sin(this.elapsed * 1.4) * 0.03);
        g.beginPath();
        g.moveTo(fx + fw * 0.62, fy);
        g.lineTo(fx + fw * 0.86, fy);
        g.lineTo(fx + fw * 0.56 + sway, fy + fh);
        g.lineTo(fx + fw * 0.34 + sway, fy + fh);
        g.closePath();
        g.fillPath();
      }
      if (this.unlockedSenses.has("touch")) {
        const p = this.currentLevel.propPlacement;
        const cx = fx + p.x * fw;
        const cy = fy + p.y * fh;
        const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 2.4);
        const baseR = Math.min(fw, fh) * 0.24;
        g.lineStyle(3, SENSE_META.touch.colorInt, 0.22 + pulse * 0.16);
        g.strokeCircle(cx, cy, baseR + pulse * 10);
        g.lineStyle(2, 15906918, 0.18 + (1 - pulse) * 0.14);
        g.strokeCircle(cx, cy, baseR * 0.78 + (1 - pulse) * 8);
      }
      if (this.unlockedSenses.has("smell")) {
        const p = this.currentLevel.propPlacement;
        const baseX = fx + p.x * fw;
        const baseY = fy + (p.y - 0.08) * fh;
        for (let r = 0; r < 3; r++) {
          const offset = (r - 1) * Math.min(fw * 0.06, 26);
          const phase = this.elapsed * 1.8 + r * 2.1;
          g.lineStyle(3.2, r === 1 ? 14268671 : 16777215, 0.42);
          g.beginPath();
          const segs = 12;
          const height = Math.min(fh * 0.36, 110);
          for (let s = 0; s <= segs; s++) {
            const frac = s / segs;
            const sx = baseX + offset + Math.sin(frac * 5.2 - phase) * (8 + frac * 10);
            const sy = baseY - frac * height;
            if (s === 0) g.moveTo(sx, sy);
            else g.lineTo(sx, sy);
          }
          g.strokePath();
        }
      }
      for (const rip of this.soundRipples) {
        const t = rip.age / rip.maxAge;
        const rx = fx + rip.nx * fw;
        const ry = fy + rip.ny * fh;
        const rad = 14 + t * Math.min(fw, fh) * 0.28;
        const alpha = (1 - t) * 0.65;
        g.lineStyle(3 * (1 - t * 0.5), rip.color, alpha);
        g.strokeCircle(rx, ry, rad);
        if (t > 0.15) {
          g.lineStyle(2, 16777215, alpha * 0.7);
          g.strokeCircle(rx, ry, rad * 0.72);
        }
      }
      for (const pt of this.particles) {
        if (pt.x < fx || pt.x > fx + fw || pt.y < fy || pt.y > fy + fh) continue;
        if (pt.kind === "sparkle") {
          g.fillStyle(pt.color, pt.alpha);
          const s = pt.size;
          g.beginPath();
          g.moveTo(pt.x, pt.y - s);
          g.lineTo(pt.x + s * 0.32, pt.y - s * 0.32);
          g.lineTo(pt.x + s, pt.y);
          g.lineTo(pt.x + s * 0.32, pt.y + s * 0.32);
          g.lineTo(pt.x, pt.y + s);
          g.lineTo(pt.x - s * 0.32, pt.y + s * 0.32);
          g.lineTo(pt.x - s, pt.y);
          g.lineTo(pt.x - s * 0.32, pt.y - s * 0.32);
          g.closePath();
          g.fillPath();
        } else if (pt.kind === "confetti") {
          g.fillStyle(pt.color, pt.alpha);
          g.fillEllipse(pt.x, pt.y, pt.size * 1.4, pt.size * 0.75);
        } else {
          g.fillStyle(pt.color, pt.alpha);
          g.fillCircle(pt.x, pt.y, pt.size);
        }
      }
    }
  };

  // src/ui/StudioUI.ts
  var SENSE_ICONS = {
    sight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>',
    smell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 19c0-3 2-3 2-6s-2-3-2-6"/><path d="M14 19c0-3 2-3 2-6s-2-3-2-6"/></svg>',
    taste: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 7.2H22l-6 4.4 2.3 7.2L12 16.5l-6.3 4.3 2.3-7.2-6-4.4h7.6z"/></svg>',
    touch: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-4 0v4"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10V5a2 2 0 0 0-4 0v9"/><path d="M6 14a6 6 0 0 0 12 0v-3"/></svg>'
  };
  var ALL_SENSES = ["sight", "sound", "smell", "taste", "touch"];
  var StudioUI = class {
    callbacks;
    currentLevel = SCENE_LEVELS[0];
    filledSlots = /* @__PURE__ */ new Map();
    selectedChipId = null;
    // Drag state
    draggingChip = null;
    dragPointerId = null;
    dragStartX = 0;
    dragStartY = 0;
    dragMoved = false;
    hoveredSlotEl = null;
    // DOM refs
    titleOverlay = document.getElementById("title-overlay");
    titleSenses = document.getElementById("title-senses");
    startBtn = document.getElementById("start-btn");
    studioUi = document.getElementById("studio-ui");
    victoryOverlay = document.getElementById("victory-overlay");
    hudSceneStep = document.getElementById("hud-scene-step");
    hudSceneTitle = document.getElementById("hud-scene-title");
    hudSenses = document.getElementById("hud-senses");
    hudScore = document.getElementById("hud-score");
    muteBtn = document.getElementById("mute-btn");
    muteIconOn = document.getElementById("mute-icon-on");
    muteIconOff = document.getElementById("mute-icon-off");
    draftParagraph = document.getElementById("draft-paragraph");
    draftHelper = document.getElementById("draft-helper");
    wordPalette = document.getElementById("word-palette");
    hintToast = document.getElementById("hint-toast");
    celebrationBar = document.getElementById("celebration-bar");
    celebrationTitle = document.getElementById("celebration-title");
    celebrationSub = document.getElementById("celebration-sub");
    nextSceneBtn = document.getElementById("next-scene-btn");
    replayBtn = document.getElementById("replay-btn");
    vicScore = document.getElementById("vic-score");
    vicScenes = document.getElementById("vic-scenes");
    vicBest = document.getElementById("vic-best");
    dragGhost = document.getElementById("drag-ghost");
    hintTimer = null;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.renderTitleSenses();
      this.updateHelperCopy();
      this.bindGlobalEvents();
    }
    setReady() {
      this.startBtn.disabled = false;
      this.startBtn.textContent = "Start Painting";
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.studioUi.classList.add("hidden");
      this.victoryOverlay.classList.add("hidden");
    }
    showStudio() {
      this.titleOverlay.classList.add("hidden");
      this.victoryOverlay.classList.add("hidden");
      this.studioUi.classList.remove("hidden");
    }
    showVictory(score, completedCount, totalCount, bestScore) {
      this.celebrationBar.classList.remove("visible");
      this.vicScore.textContent = String(score);
      this.vicScenes.textContent = `${completedCount}/${totalCount}`;
      this.vicBest.textContent = String(bestScore);
      this.victoryOverlay.classList.remove("hidden");
    }
    setScore(score) {
      this.hudScore.textContent = `\u2605 ${score}`;
    }
    setMuted(muted) {
      this.muteIconOn.style.display = muted ? "none" : "block";
      this.muteIconOff.style.display = muted ? "block" : "none";
      this.muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
    }
    renderScene(level, index, total) {
      this.currentLevel = level;
      this.filledSlots.clear();
      this.selectedChipId = null;
      this.draggingChip = null;
      this.hideDragGhost();
      this.celebrationBar.classList.remove("visible");
      this.hideHint();
      this.hudSceneStep.textContent = `Scene ${index + 1}/${total}`;
      this.hudSceneTitle.textContent = level.title;
      this.hudSenses.innerHTML = "";
      for (const sense of ALL_SENSES) {
        const meta = SENSE_META[sense];
        const pip = document.createElement("span");
        pip.className = "hud-sense-pip";
        pip.dataset.sense = sense;
        pip.style.setProperty("--sense-color", meta.color);
        pip.style.setProperty("--sense-bg", meta.bgSoft);
        pip.style.setProperty("--sense-border", meta.border);
        pip.innerHTML = `<span style="display:inline-flex;width:13px;height:13px">${SENSE_ICONS[sense]}</span><span class="pip-label">${meta.label}</span>`;
        this.hudSenses.appendChild(pip);
      }
      this.draftParagraph.innerHTML = "";
      for (const seg of level.segments) {
        if (seg.type === "text" && seg.text) {
          this.draftParagraph.appendChild(document.createTextNode(seg.text));
        } else if (seg.type === "slot" && seg.slotId) {
          const slot = level.slots.find((s) => s.id === seg.slotId);
          if (!slot) continue;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "word-slot";
          btn.dataset.slotId = slot.id;
          btn.dataset.sense = slot.sense;
          btn.textContent = slot.vagueWord;
          btn.setAttribute("aria-label", `Replace vague word ${slot.vagueWord}`);
          btn.addEventListener("click", () => this.handleSlotClick(slot.id));
          this.draftParagraph.appendChild(btn);
        }
      }
      this.wordPalette.innerHTML = "";
      for (const chip of level.chips) {
        const meta = SENSE_META[chip.sense];
        const el = document.createElement("div");
        el.className = "word-chip";
        el.role = "listitem";
        el.tabIndex = 0;
        el.dataset.chipId = chip.id;
        el.style.setProperty("--sense-color", meta.color);
        el.style.setProperty("--sense-bg", meta.bgSoft);
        el.style.setProperty("--sense-border", meta.border);
        el.innerHTML = `
        <span class="chip-badge">${SENSE_ICONS[chip.sense]}<span>${meta.label}</span></span>
        <span class="chip-text">${chip.label}</span>
      `;
        el.addEventListener("pointerdown", (e) => this.handleChipPointerDown(e, chip, el));
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.toggleSelectChip(chip.id);
          }
        });
        this.wordPalette.appendChild(el);
      }
      this.callbacks.onSelectionChange(null, null);
    }
    markSlotFilled(slotId, chip) {
      this.filledSlots.set(slotId, chip);
      const meta = SENSE_META[chip.sense];
      const slotEl = this.draftParagraph.querySelector(`[data-slot-id="${slotId}"]`);
      if (slotEl) {
        slotEl.classList.remove("ready-target", "drop-hover", "wobble");
        slotEl.classList.add("filled");
        slotEl.style.setProperty("--sense-color", meta.color);
        slotEl.style.setProperty("--sense-bg", meta.bgSoft);
        slotEl.style.setProperty("--sense-border", meta.border);
        slotEl.textContent = chip.label;
      }
      const chipEl = this.wordPalette.querySelector(`[data-chip-id="${chip.id}"]`);
      if (chipEl) {
        chipEl.classList.remove("selected", "dragging-source");
        chipEl.classList.add("used");
      }
      const pip = this.hudSenses.querySelector(`[data-sense="${chip.sense}"]`);
      if (pip) {
        pip.classList.add("unlocked");
      }
      if (this.selectedChipId === chip.id) {
        this.selectedChipId = null;
      }
      this.refreshSlotReadyPulse();
      this.callbacks.onSelectionChange(this.selectedChipId, null);
    }
    showMismatchFeedback(chipId, slotId, hintText) {
      const slotEl = this.draftParagraph.querySelector(`[data-slot-id="${slotId}"]`);
      if (slotEl) {
        slotEl.classList.remove("wobble");
        void slotEl.offsetWidth;
        slotEl.classList.add("wobble");
        window.setTimeout(() => slotEl.classList.remove("wobble"), 460);
      }
      const chipEl = this.wordPalette.querySelector(`[data-chip-id="${chipId}"]`);
      if (chipEl) {
        chipEl.classList.remove("bounce-back");
        void chipEl.offsetWidth;
        chipEl.classList.add("bounce-back");
        window.setTimeout(() => chipEl.classList.remove("bounce-back"), 480);
      }
      this.showHint(hintText);
    }
    showCelebration(isLastScene) {
      this.hideHint();
      this.celebrationTitle.textContent = isLastScene ? "Final Masterpiece Complete!" : "Watercolor Masterpiece!";
      this.celebrationSub.textContent = "Every sense is glowing across your painting.";
      this.nextSceneBtn.textContent = isLastScene ? "View Gallery \u2192" : "Next Scene \u2192";
      this.celebrationBar.classList.add("visible");
    }
    showHint(message) {
      this.hintToast.textContent = message;
      this.hintToast.classList.add("visible");
      if (this.hintTimer !== null) {
        window.clearTimeout(this.hintTimer);
      }
      this.hintTimer = window.setTimeout(() => {
        this.hideHint();
      }, 3800);
    }
    hideHint() {
      this.hintToast.classList.remove("visible");
      if (this.hintTimer !== null) {
        window.clearTimeout(this.hintTimer);
        this.hintTimer = null;
      }
    }
    renderTitleSenses() {
      this.titleSenses.innerHTML = "";
      for (const sense of ALL_SENSES) {
        const meta = SENSE_META[sense];
        const pill = document.createElement("span");
        pill.className = "sense-tag-pill";
        pill.style.color = meta.color;
        pill.style.background = meta.bgSoft;
        pill.style.borderColor = meta.border;
        pill.innerHTML = `<span style="display:inline-flex;width:13px;height:13px">${SENSE_ICONS[sense]}</span><span>${meta.label}</span>`;
        this.titleSenses.appendChild(pill);
      }
    }
    updateHelperCopy() {
      const coarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.draftHelper.textContent = coarse ? "Drag or tap a sensory phrase into a glowing blank" : "Drag or click a sensory phrase to upgrade each glowing blank";
    }
    bindGlobalEvents() {
      this.startBtn.addEventListener("click", () => this.callbacks.onStartGame());
      this.nextSceneBtn.addEventListener("click", () => this.callbacks.onNextScene());
      this.replayBtn.addEventListener("click", () => this.callbacks.onReplayAll());
      this.muteBtn.addEventListener("click", () => this.callbacks.onToggleMute());
      window.addEventListener("pointermove", (e) => this.handlePointerMove(e));
      window.addEventListener("pointerup", (e) => this.handlePointerUp(e));
      window.addEventListener("pointercancel", (e) => this.handlePointerUp(e));
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          this.callbacks.onToggleMute();
        } else if (e.key === "Escape" && this.selectedChipId) {
          this.selectedChipId = null;
          this.refreshChipSelectionClasses();
          this.refreshSlotReadyPulse();
          this.callbacks.onSelectionChange(null, null);
        }
      });
    }
    handleChipPointerDown(e, chip, el) {
      if (el.classList.contains("used")) return;
      e.preventDefault();
      this.callbacks.onPickupChip();
      this.draggingChip = chip;
      this.dragPointerId = e.pointerId;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragMoved = false;
    }
    handlePointerMove(e) {
      if (!this.draggingChip || e.pointerId !== this.dragPointerId) return;
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      if (!this.dragMoved && Math.hypot(dx, dy) > 8) {
        this.dragMoved = true;
        this.showDragGhost(this.draggingChip, e.clientX, e.clientY);
        const srcEl = this.wordPalette.querySelector(`[data-chip-id="${this.draggingChip.id}"]`);
        srcEl?.classList.add("dragging-source");
        this.refreshSlotReadyPulse(true);
        this.callbacks.onSelectionChange(this.selectedChipId, this.draggingChip.id);
      }
      if (this.dragMoved) {
        this.moveDragGhost(e.clientX, e.clientY);
        this.updateHoveredSlot(e.clientX, e.clientY);
      }
    }
    handlePointerUp(e) {
      if (!this.draggingChip || e.pointerId !== this.dragPointerId) return;
      const chip = this.draggingChip;
      const wasDrag = this.dragMoved;
      this.draggingChip = null;
      this.dragPointerId = null;
      this.dragMoved = false;
      const srcEl = this.wordPalette.querySelector(`[data-chip-id="${chip.id}"]`);
      srcEl?.classList.remove("dragging-source");
      this.hideDragGhost();
      const targetSlotId = this.hoveredSlotEl?.dataset.slotId ?? null;
      this.clearHoveredSlot();
      if (wasDrag) {
        if (targetSlotId && !this.filledSlots.has(targetSlotId)) {
          this.attemptPlace(chip.id, targetSlotId);
        }
        this.refreshSlotReadyPulse();
        this.callbacks.onSelectionChange(this.selectedChipId, null);
      } else {
        this.toggleSelectChip(chip.id);
      }
    }
    toggleSelectChip(chipId) {
      const chipEl = this.wordPalette.querySelector(`[data-chip-id="${chipId}"]`);
      if (!chipEl || chipEl.classList.contains("used")) return;
      this.selectedChipId = this.selectedChipId === chipId ? null : chipId;
      this.refreshChipSelectionClasses();
      this.refreshSlotReadyPulse();
      this.callbacks.onSelectionChange(this.selectedChipId, null);
    }
    handleSlotClick(slotId) {
      if (this.filledSlots.has(slotId)) return;
      if (!this.selectedChipId) {
        this.showHint("Pick a sensory phrase below, then drag or tap it into this blank!");
        return;
      }
      this.attemptPlace(this.selectedChipId, slotId);
    }
    attemptPlace(chipId, slotId) {
      const res = this.callbacks.onAttemptPlace(chipId, slotId);
      if (!res.ok) {
        this.selectedChipId = null;
        this.refreshChipSelectionClasses();
        this.refreshSlotReadyPulse();
        if (res.reason) {
          this.showMismatchFeedback(chipId, slotId, res.reason);
        }
      }
    }
    showDragGhost(chip, x, y) {
      const meta = SENSE_META[chip.sense];
      this.dragGhost.style.setProperty("--sense-color", meta.color);
      this.dragGhost.style.setProperty("--sense-bg", meta.bgSoft);
      this.dragGhost.style.setProperty("--sense-border", meta.border);
      this.dragGhost.innerHTML = `
      <span class="chip-badge">${SENSE_ICONS[chip.sense]}<span>${meta.label}</span></span>
      <span class="chip-text">${chip.label}</span>
    `;
      this.dragGhost.classList.add("active");
      this.moveDragGhost(x, y);
    }
    moveDragGhost(x, y) {
      this.dragGhost.style.transform = `translate(${Math.round(x - 65)}px, ${Math.round(y - 26)}px) rotate(-2deg)`;
    }
    hideDragGhost() {
      this.dragGhost.classList.remove("active");
      this.dragGhost.style.transform = "translate(-9999px, -9999px)";
    }
    updateHoveredSlot(clientX, clientY) {
      let found = null;
      const slots = this.draftParagraph.querySelectorAll(".word-slot:not(.filled)");
      for (const el of slots) {
        const r = el.getBoundingClientRect();
        if (clientX >= r.left - 14 && clientX <= r.right + 14 && clientY >= r.top - 14 && clientY <= r.bottom + 14) {
          found = el;
          break;
        }
      }
      if (found !== this.hoveredSlotEl) {
        this.clearHoveredSlot();
        this.hoveredSlotEl = found;
        this.hoveredSlotEl?.classList.add("drop-hover");
      }
    }
    clearHoveredSlot() {
      this.hoveredSlotEl?.classList.remove("drop-hover");
      this.hoveredSlotEl = null;
    }
    refreshChipSelectionClasses() {
      const chips = this.wordPalette.querySelectorAll(".word-chip");
      for (const el of chips) {
        el.classList.toggle("selected", el.dataset.chipId === this.selectedChipId);
      }
    }
    refreshSlotReadyPulse(forceActive = false) {
      const active = forceActive || this.selectedChipId !== null;
      const slots = this.draftParagraph.querySelectorAll(".word-slot:not(.filled)");
      for (const el of slots) {
        el.classList.toggle("ready-target", active);
      }
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    completedScenes: [],
    bestScore: 0,
    currentSceneIndex: 0
  };
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.65,
      muteStorageKey: "sensory_brushstrokes_muted"
    });
    let audioLoading = false;
    let audioReady = false;
    let audioUnlocked = false;
    const ensureAudioStarted = async () => {
      if (!audioUnlocked) {
        audioUnlocked = true;
        audio.unlock();
      }
      if (!audioLoading) {
        audioLoading = true;
        await audio.load({
          bgm: "assets/audio/bgm_studio.mp3",
          pickup: "assets/audio/sfx_pickup.wav",
          bloom: "assets/audio/sfx_bloom.wav",
          wobble: "assets/audio/sfx_wobble.wav",
          complete: "assets/audio/sfx_complete.wav",
          click: "assets/audio/sfx_click.wav"
        });
        audioReady = true;
      }
      if (audioReady) {
        audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
      }
    };
    const safePlaySfx = (key, opts) => {
      if (!audioReady) return;
      audio.playSfx(key, opts);
    };
    const rawSave = await loadState("sensory_brushstrokes_save", DEFAULT_SAVE);
    const save = {
      schemaVersion: 1,
      completedScenes: Array.isArray(rawSave?.completedScenes) ? rawSave.completedScenes.filter((s) => typeof s === "string") : [],
      bestScore: Number.isFinite(rawSave?.bestScore) ? Number(rawSave.bestScore) : 0,
      currentSceneIndex: Number.isFinite(rawSave?.currentSceneIndex) && Number(rawSave.currentSceneIndex) >= 0 && Number(rawSave.currentSceneIndex) < SCENE_LEVELS.length ? Number(rawSave.currentSceneIndex) : 0
    };
    let screen = "title";
    let sceneIndex = 0;
    let score = 0;
    let streak = 0;
    let filledSlots = /* @__PURE__ */ new Set();
    let completedThisRun = /* @__PURE__ */ new Set();
    let selectedChipId = null;
    let draggingChipId = null;
    let paused = false;
    const wcScene = new WatercolorScene();
    const buildSnapshot = () => {
      const level = SCENE_LEVELS[sceneIndex] ?? SCENE_LEVELS[0];
      return {
        screen,
        score,
        lives: 5,
        streak,
        sceneIndex,
        sceneId: level.id,
        sceneTitle: level.title,
        filledCount: filledSlots.size,
        totalSlots: level.slots.length,
        completedScenes: completedThisRun.size,
        totalScenes: SCENE_LEVELS.length,
        muted: audio.isMuted(),
        player: {
          selectedChipId,
          draggingChipId
        }
      };
    };
    const syncHandleState = () => {
      if (window.game) {
        window.game.state = buildSnapshot();
      }
    };
    const persistProgress = () => {
      save.bestScore = Math.max(save.bestScore, score);
      save.currentSceneIndex = sceneIndex;
      saveState("sensory_brushstrokes_save", save).catch(() => {
      });
    };
    const startLevel = (index) => {
      sceneIndex = Math.max(0, Math.min(SCENE_LEVELS.length - 1, index));
      const level = SCENE_LEVELS[sceneIndex];
      filledSlots.clear();
      screen = "playing";
      ui.showStudio();
      ui.renderScene(level, sceneIndex, SCENE_LEVELS.length);
      ui.setScore(score);
      wcScene.loadSceneLevel(level, false);
      requestAnimationFrame(() => wcScene.syncLayout());
      syncHandleState();
    };
    const attemptPlace = (chipId, slotId) => {
      if (screen !== "playing") return { ok: false };
      const level = SCENE_LEVELS[sceneIndex];
      const slot = level.slots.find((s) => s.id === slotId);
      const chip = level.chips.find((c) => c.id === chipId);
      if (!slot || !chip || filledSlots.has(slotId)) {
        return { ok: false };
      }
      if (chip.id === slot.targetChipId) {
        filledSlots.add(slotId);
        streak += 1;
        score += 100 + Math.min(streak - 1, 4) * 20;
        ui.setScore(score);
        ui.markSlotFilled(slotId, chip);
        wcScene.triggerSenseBloom(slot.sense, slot.bloomX, slot.bloomY, slot.bloomRadius);
        safePlaySfx("bloom", { volume: 0.72, jitter: 0.05 });
        if (navigator.vibrate) {
          try {
            navigator.vibrate(15);
          } catch {
          }
        }
        if (filledSlots.size >= level.slots.length) {
          screen = "celebration";
          score += 150;
          ui.setScore(score);
          completedThisRun.add(level.id);
          if (!save.completedScenes.includes(level.id)) {
            save.completedScenes.push(level.id);
          }
          persistProgress();
          wcScene.triggerFullBloom();
          safePlaySfx("complete", { volume: 0.8 });
          ui.showCelebration(sceneIndex >= SCENE_LEVELS.length - 1);
        }
        syncHandleState();
        return { ok: true };
      }
      streak = 0;
      safePlaySfx("wobble", { volume: 0.6 });
      wcScene.triggerInkSplash();
      let reason;
      if (chip.isDecoy) {
        reason = chip.decoyHint ?? "That word tells instead of showing! Pick a vivid sensory detail.";
      } else {
        const chipSense = SENSE_META[chip.sense].label;
        reason = `That's a ${chipSense} detail! ${slot.nudgeHint}`;
      }
      syncHandleState();
      return { ok: false, reason };
    };
    const ui = new StudioUI({
      onStartGame: () => {
        ensureAudioStarted().catch(() => {
        });
        safePlaySfx("click", { volume: 0.6 });
        score = 0;
        streak = 0;
        completedThisRun.clear();
        startLevel(0);
      },
      onAttemptPlace: (chipId, slotId) => {
        ensureAudioStarted().catch(() => {
        });
        return attemptPlace(chipId, slotId);
      },
      onPickupChip: () => {
        ensureAudioStarted().catch(() => {
        });
        safePlaySfx("pickup", { volume: 0.55, jitter: 0.08 });
      },
      onNextScene: () => {
        safePlaySfx("click", { volume: 0.6 });
        if (sceneIndex + 1 < SCENE_LEVELS.length) {
          startLevel(sceneIndex + 1);
        } else {
          screen = "gameover";
          persistProgress();
          ui.showVictory(score, completedThisRun.size, SCENE_LEVELS.length, save.bestScore);
          syncHandleState();
        }
      },
      onReplayAll: () => {
        audio.playSfx("click", { volume: 0.6 });
        score = 0;
        streak = 0;
        completedThisRun.clear();
        startLevel(0);
      },
      onToggleMute: () => {
        const muted = audio.toggleMute();
        ui.setMuted(muted);
        syncHandleState();
      },
      onSelectionChange: (sel, drag) => {
        selectedChipId = sel;
        draggingChipId = drag;
        syncHandleState();
      }
    });
    ui.setMuted(audio.isMuted());
    wcScene.setOnReady(() => {
      ui.setReady();
      syncHandleState();
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "phaser-host",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#efe6d5",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: "100%",
        height: "100%"
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [wcScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    registerAutoSave(
      () => ({
        sensory_brushstrokes_save: {
          ...save,
          bestScore: Math.max(save.bestScore, score),
          currentSceneIndex: sceneIndex
        }
      }),
      { intervalMs: 12e3 }
    );
    window.game = {
      state: buildSnapshot(),
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          wcScene.stepSimulation(dt);
        }
        syncHandleState();
      },
      pause() {
        paused = true;
        game.scene.pause("WatercolorScene");
      },
      resume() {
        paused = false;
        game.scene.resume("WatercolorScene");
      },
      startGame() {
        score = 0;
        streak = 0;
        completedThisRun.clear();
        startLevel(0);
      },
      nextScene() {
        if (sceneIndex + 1 < SCENE_LEVELS.length) {
          startLevel(sceneIndex + 1);
        } else {
          screen = "gameover";
          persistProgress();
          ui.showVictory(score, completedThisRun.size, SCENE_LEVELS.length, save.bestScore);
          syncHandleState();
        }
      },
      selectScene(index) {
        startLevel(index);
      },
      placeChip(chipId, slotId) {
        const res = attemptPlace(chipId, slotId);
        if (!res.ok && res.reason) {
          ui.showMismatchFeedback(chipId, slotId, res.reason);
        }
        return res.ok;
      },
      toggleMute() {
        const muted = audio.toggleMute();
        ui.setMuted(muted);
        syncHandleState();
        return muted;
      }
    };
    void paused;
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVBwTUNaSy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9zY2VuZXMudHMiLCAiLi4vc3JjL3NjZW5lcy9XYXRlcmNvbG9yU2NlbmUudHMiLCAiLi4vc3JjL3VpL1N0dWRpb1VJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU0NFTkVfTEVWRUxTLCBTRU5TRV9NRVRBIH0gZnJvbSAnLi9kYXRhL3NjZW5lcyc7XG5pbXBvcnQgeyBXYXRlcmNvbG9yU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9XYXRlcmNvbG9yU2NlbmUnO1xuaW1wb3J0IHsgU3R1ZGlvVUkgfSBmcm9tICcuL3VpL1N0dWRpb1VJJztcbmltcG9ydCB0eXBlIHsgR2FtZVNjcmVlbiwgR2FtZVN0YXRlU25hcHNob3QsIFNhdmVQcm9ncmVzcyB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVQcm9ncmVzcyA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgY29tcGxldGVkU2NlbmVzOiBbXSxcbiAgYmVzdFNjb3JlOiAwLFxuICBjdXJyZW50U2NlbmVJbmRleDogMCxcbn07XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGJ1bmRsZWQgT0ZMIGZvbnRzIGJlZm9yZSByZW5kZXJpbmdcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBmb250IGxvYWQgZXJyb3JzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIC8vIEF1ZGlvIHNldHVwICh1bmxvY2tlZCBvbiBmaXJzdCB1c2VyIGdlc3R1cmUpXG4gIGNvbnN0IGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgIGJnbVZvbHVtZTogMC4yOCxcbiAgICBzZnhWb2x1bWU6IDAuNjUsXG4gICAgbXV0ZVN0b3JhZ2VLZXk6ICdzZW5zb3J5X2JydXNoc3Ryb2tlc19tdXRlZCcsXG4gIH0pO1xuXG4gIGxldCBhdWRpb0xvYWRpbmcgPSBmYWxzZTtcbiAgbGV0IGF1ZGlvUmVhZHkgPSBmYWxzZTtcbiAgbGV0IGF1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgY29uc3QgZW5zdXJlQXVkaW9TdGFydGVkID0gYXN5bmMgKCk6IFByb21pc2U8dm9pZD4gPT4ge1xuICAgIGlmICghYXVkaW9VbmxvY2tlZCkge1xuICAgICAgYXVkaW9VbmxvY2tlZCA9IHRydWU7XG4gICAgICBhdWRpby51bmxvY2soKTtcbiAgICB9XG4gICAgaWYgKCFhdWRpb0xvYWRpbmcpIHtcbiAgICAgIGF1ZGlvTG9hZGluZyA9IHRydWU7XG4gICAgICBhd2FpdCBhdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9zdHVkaW8ubXAzJyxcbiAgICAgICAgcGlja3VwOiAnYXNzZXRzL2F1ZGlvL3NmeF9waWNrdXAud2F2JyxcbiAgICAgICAgYmxvb206ICdhc3NldHMvYXVkaW8vc2Z4X2Jsb29tLndhdicsXG4gICAgICAgIHdvYmJsZTogJ2Fzc2V0cy9hdWRpby9zZnhfd29iYmxlLndhdicsXG4gICAgICAgIGNvbXBsZXRlOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb21wbGV0ZS53YXYnLFxuICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIH0pO1xuICAgICAgYXVkaW9SZWFkeSA9IHRydWU7XG4gICAgfVxuICAgIGlmIChhdWRpb1JlYWR5KSB7XG4gICAgICBhdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IHNhZmVQbGF5U2Z4ID0gKGtleTogc3RyaW5nLCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCA9PiB7XG4gICAgaWYgKCFhdWRpb1JlYWR5KSByZXR1cm47XG4gICAgYXVkaW8ucGxheVNmeChrZXksIG9wdHMpO1xuICB9O1xuXG4gIC8vIExvYWQgcGVyc2lzdGVudCBwcm9ncmVzcyBzYWZlbHlcbiAgY29uc3QgcmF3U2F2ZSA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVQcm9ncmVzcz4+KCdzZW5zb3J5X2JydXNoc3Ryb2tlc19zYXZlJywgREVGQVVMVF9TQVZFKTtcbiAgY29uc3Qgc2F2ZTogU2F2ZVByb2dyZXNzID0ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgY29tcGxldGVkU2NlbmVzOiBBcnJheS5pc0FycmF5KHJhd1NhdmU/LmNvbXBsZXRlZFNjZW5lcylcbiAgICAgID8gcmF3U2F2ZS5jb21wbGV0ZWRTY2VuZXMuZmlsdGVyKChzKTogcyBpcyBzdHJpbmcgPT4gdHlwZW9mIHMgPT09ICdzdHJpbmcnKVxuICAgICAgOiBbXSxcbiAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXdTYXZlPy5iZXN0U2NvcmUpID8gTnVtYmVyKHJhd1NhdmUuYmVzdFNjb3JlKSA6IDAsXG4gICAgY3VycmVudFNjZW5lSW5kZXg6XG4gICAgICBOdW1iZXIuaXNGaW5pdGUocmF3U2F2ZT8uY3VycmVudFNjZW5lSW5kZXgpICYmXG4gICAgICBOdW1iZXIocmF3U2F2ZS5jdXJyZW50U2NlbmVJbmRleCkgPj0gMCAmJlxuICAgICAgTnVtYmVyKHJhd1NhdmUuY3VycmVudFNjZW5lSW5kZXgpIDwgU0NFTkVfTEVWRUxTLmxlbmd0aFxuICAgICAgICA/IE51bWJlcihyYXdTYXZlLmN1cnJlbnRTY2VuZUluZGV4KVxuICAgICAgICA6IDAsXG4gIH07XG5cbiAgLy8gUnVudGltZSBzdGF0ZVxuICBsZXQgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgbGV0IHNjZW5lSW5kZXggPSAwO1xuICBsZXQgc2NvcmUgPSAwO1xuICBsZXQgc3RyZWFrID0gMDtcbiAgbGV0IGZpbGxlZFNsb3RzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGxldCBjb21wbGV0ZWRUaGlzUnVuID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGxldCBzZWxlY3RlZENoaXBJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkcmFnZ2luZ0NoaXBJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBwYXVzZWQgPSBmYWxzZTtcblxuICBjb25zdCB3Y1NjZW5lID0gbmV3IFdhdGVyY29sb3JTY2VuZSgpO1xuXG4gIGNvbnN0IGJ1aWxkU25hcHNob3QgPSAoKTogR2FtZVN0YXRlU25hcHNob3QgPT4ge1xuICAgIGNvbnN0IGxldmVsID0gU0NFTkVfTEVWRUxTW3NjZW5lSW5kZXhdID8/IFNDRU5FX0xFVkVMU1swXTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuLFxuICAgICAgc2NvcmUsXG4gICAgICBsaXZlczogNSxcbiAgICAgIHN0cmVhayxcbiAgICAgIHNjZW5lSW5kZXgsXG4gICAgICBzY2VuZUlkOiBsZXZlbC5pZCxcbiAgICAgIHNjZW5lVGl0bGU6IGxldmVsLnRpdGxlLFxuICAgICAgZmlsbGVkQ291bnQ6IGZpbGxlZFNsb3RzLnNpemUsXG4gICAgICB0b3RhbFNsb3RzOiBsZXZlbC5zbG90cy5sZW5ndGgsXG4gICAgICBjb21wbGV0ZWRTY2VuZXM6IGNvbXBsZXRlZFRoaXNSdW4uc2l6ZSxcbiAgICAgIHRvdGFsU2NlbmVzOiBTQ0VORV9MRVZFTFMubGVuZ3RoLFxuICAgICAgbXV0ZWQ6IGF1ZGlvLmlzTXV0ZWQoKSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBzZWxlY3RlZENoaXBJZCxcbiAgICAgICAgZHJhZ2dpbmdDaGlwSWQsXG4gICAgICB9LFxuICAgIH07XG4gIH07XG5cbiAgY29uc3Qgc3luY0hhbmRsZVN0YXRlID0gKCk6IHZvaWQgPT4ge1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSBidWlsZFNuYXBzaG90KCk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IHBlcnNpc3RQcm9ncmVzcyA9ICgpOiB2b2lkID0+IHtcbiAgICBzYXZlLmJlc3RTY29yZSA9IE1hdGgubWF4KHNhdmUuYmVzdFNjb3JlLCBzY29yZSk7XG4gICAgc2F2ZS5jdXJyZW50U2NlbmVJbmRleCA9IHNjZW5lSW5kZXg7XG4gICAgc2F2ZVN0YXRlKCdzZW5zb3J5X2JydXNoc3Ryb2tlc19zYXZlJywgc2F2ZSkuY2F0Y2goKCkgPT4ge30pO1xuICB9O1xuXG4gIGNvbnN0IHN0YXJ0TGV2ZWwgPSAoaW5kZXg6IG51bWJlcik6IHZvaWQgPT4ge1xuICAgIHNjZW5lSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihTQ0VORV9MRVZFTFMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICBjb25zdCBsZXZlbCA9IFNDRU5FX0xFVkVMU1tzY2VuZUluZGV4XTtcbiAgICBmaWxsZWRTbG90cy5jbGVhcigpO1xuICAgIHNjcmVlbiA9ICdwbGF5aW5nJztcblxuICAgIHVpLnNob3dTdHVkaW8oKTtcbiAgICB1aS5yZW5kZXJTY2VuZShsZXZlbCwgc2NlbmVJbmRleCwgU0NFTkVfTEVWRUxTLmxlbmd0aCk7XG4gICAgdWkuc2V0U2NvcmUoc2NvcmUpO1xuXG4gICAgLy8gRGVmZXIgbGF5b3V0IHN5bmMgb25lIGZyYW1lIHNvIERPTSByZWN0IG9mICNjYW52YXMtd2luZG93IGlzIGZpbmFsaXplZFxuICAgIHdjU2NlbmUubG9hZFNjZW5lTGV2ZWwobGV2ZWwsIGZhbHNlKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4gd2NTY2VuZS5zeW5jTGF5b3V0KCkpO1xuICAgIHN5bmNIYW5kbGVTdGF0ZSgpO1xuICB9O1xuXG4gIGNvbnN0IGF0dGVtcHRQbGFjZSA9IChjaGlwSWQ6IHN0cmluZywgc2xvdElkOiBzdHJpbmcpOiB7IG9rOiBib29sZWFuOyByZWFzb24/OiBzdHJpbmcgfSA9PiB7XG4gICAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4geyBvazogZmFsc2UgfTtcbiAgICBjb25zdCBsZXZlbCA9IFNDRU5FX0xFVkVMU1tzY2VuZUluZGV4XTtcbiAgICBjb25zdCBzbG90ID0gbGV2ZWwuc2xvdHMuZmluZCgocykgPT4gcy5pZCA9PT0gc2xvdElkKTtcbiAgICBjb25zdCBjaGlwID0gbGV2ZWwuY2hpcHMuZmluZCgoYykgPT4gYy5pZCA9PT0gY2hpcElkKTtcbiAgICBpZiAoIXNsb3QgfHwgIWNoaXAgfHwgZmlsbGVkU2xvdHMuaGFzKHNsb3RJZCkpIHtcbiAgICAgIHJldHVybiB7IG9rOiBmYWxzZSB9O1xuICAgIH1cblxuICAgIGlmIChjaGlwLmlkID09PSBzbG90LnRhcmdldENoaXBJZCkge1xuICAgICAgZmlsbGVkU2xvdHMuYWRkKHNsb3RJZCk7XG4gICAgICBzdHJlYWsgKz0gMTtcbiAgICAgIHNjb3JlICs9IDEwMCArIE1hdGgubWluKHN0cmVhayAtIDEsIDQpICogMjA7XG4gICAgICB1aS5zZXRTY29yZShzY29yZSk7XG4gICAgICB1aS5tYXJrU2xvdEZpbGxlZChzbG90SWQsIGNoaXApO1xuICAgICAgd2NTY2VuZS50cmlnZ2VyU2Vuc2VCbG9vbShzbG90LnNlbnNlLCBzbG90LmJsb29tWCwgc2xvdC5ibG9vbVksIHNsb3QuYmxvb21SYWRpdXMpO1xuICAgICAgc2FmZVBsYXlTZngoJ2Jsb29tJywgeyB2b2x1bWU6IDAuNzIsIGppdHRlcjogMC4wNSB9KTtcblxuICAgICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoMTUpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAvLyBJZ25vcmUgdW5zdXBwb3J0ZWQgdmlicmF0ZVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIHNjZW5lIGNvbXBsZXRpb25cbiAgICAgIGlmIChmaWxsZWRTbG90cy5zaXplID49IGxldmVsLnNsb3RzLmxlbmd0aCkge1xuICAgICAgICBzY3JlZW4gPSAnY2VsZWJyYXRpb24nO1xuICAgICAgICBzY29yZSArPSAxNTA7XG4gICAgICAgIHVpLnNldFNjb3JlKHNjb3JlKTtcbiAgICAgICAgY29tcGxldGVkVGhpc1J1bi5hZGQobGV2ZWwuaWQpO1xuICAgICAgICBpZiAoIXNhdmUuY29tcGxldGVkU2NlbmVzLmluY2x1ZGVzKGxldmVsLmlkKSkge1xuICAgICAgICAgIHNhdmUuY29tcGxldGVkU2NlbmVzLnB1c2gobGV2ZWwuaWQpO1xuICAgICAgICB9XG4gICAgICAgIHBlcnNpc3RQcm9ncmVzcygpO1xuXG4gICAgICAgIHdjU2NlbmUudHJpZ2dlckZ1bGxCbG9vbSgpO1xuICAgICAgICBzYWZlUGxheVNmeCgnY29tcGxldGUnLCB7IHZvbHVtZTogMC44IH0pO1xuICAgICAgICB1aS5zaG93Q2VsZWJyYXRpb24oc2NlbmVJbmRleCA+PSBTQ0VORV9MRVZFTFMubGVuZ3RoIC0gMSk7XG4gICAgICB9XG5cbiAgICAgIHN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgICAgcmV0dXJuIHsgb2s6IHRydWUgfTtcbiAgICB9XG5cbiAgICAvLyBNaXNtYXRjaDogZ2VudGxlIHdvYmJsZSArIGluayBzcGxhc2ggKyBlZHVjYXRpb25hbCBoaW50XG4gICAgc3RyZWFrID0gMDtcbiAgICBzYWZlUGxheVNmeCgnd29iYmxlJywgeyB2b2x1bWU6IDAuNiB9KTtcbiAgICB3Y1NjZW5lLnRyaWdnZXJJbmtTcGxhc2goKTtcbiAgICBsZXQgcmVhc29uOiBzdHJpbmc7XG4gICAgaWYgKGNoaXAuaXNEZWNveSkge1xuICAgICAgcmVhc29uID0gY2hpcC5kZWNveUhpbnQgPz8gJ1RoYXQgd29yZCB0ZWxscyBpbnN0ZWFkIG9mIHNob3dpbmchIFBpY2sgYSB2aXZpZCBzZW5zb3J5IGRldGFpbC4nO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBjaGlwU2Vuc2UgPSBTRU5TRV9NRVRBW2NoaXAuc2Vuc2VdLmxhYmVsO1xuICAgICAgcmVhc29uID0gYFRoYXQncyBhICR7Y2hpcFNlbnNlfSBkZXRhaWwhICR7c2xvdC5udWRnZUhpbnR9YDtcbiAgICB9XG4gICAgc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgcmV0dXJuIHsgb2s6IGZhbHNlLCByZWFzb24gfTtcbiAgfTtcblxuICBjb25zdCB1aSA9IG5ldyBTdHVkaW9VSSh7XG4gICAgb25TdGFydEdhbWU6ICgpID0+IHtcbiAgICAgIGVuc3VyZUF1ZGlvU3RhcnRlZCgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIHNhZmVQbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjYgfSk7XG4gICAgICBzY29yZSA9IDA7XG4gICAgICBzdHJlYWsgPSAwO1xuICAgICAgY29tcGxldGVkVGhpc1J1bi5jbGVhcigpO1xuICAgICAgc3RhcnRMZXZlbCgwKTtcbiAgICB9LFxuICAgIG9uQXR0ZW1wdFBsYWNlOiAoY2hpcElkLCBzbG90SWQpID0+IHtcbiAgICAgIGVuc3VyZUF1ZGlvU3RhcnRlZCgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIHJldHVybiBhdHRlbXB0UGxhY2UoY2hpcElkLCBzbG90SWQpO1xuICAgIH0sXG4gICAgb25QaWNrdXBDaGlwOiAoKSA9PiB7XG4gICAgICBlbnN1cmVBdWRpb1N0YXJ0ZWQoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICBzYWZlUGxheVNmeCgncGlja3VwJywgeyB2b2x1bWU6IDAuNTUsIGppdHRlcjogMC4wOCB9KTtcbiAgICB9LFxuICAgIG9uTmV4dFNjZW5lOiAoKSA9PiB7XG4gICAgICBzYWZlUGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC42IH0pO1xuICAgICAgaWYgKHNjZW5lSW5kZXggKyAxIDwgU0NFTkVfTEVWRUxTLmxlbmd0aCkge1xuICAgICAgICBzdGFydExldmVsKHNjZW5lSW5kZXggKyAxKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgIHBlcnNpc3RQcm9ncmVzcygpO1xuICAgICAgICB1aS5zaG93VmljdG9yeShzY29yZSwgY29tcGxldGVkVGhpc1J1bi5zaXplLCBTQ0VORV9MRVZFTFMubGVuZ3RoLCBzYXZlLmJlc3RTY29yZSk7XG4gICAgICAgIHN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgICAgfVxuICAgIH0sXG4gICAgb25SZXBsYXlBbGw6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNiB9KTtcbiAgICAgIHNjb3JlID0gMDtcbiAgICAgIHN0cmVhayA9IDA7XG4gICAgICBjb21wbGV0ZWRUaGlzUnVuLmNsZWFyKCk7XG4gICAgICBzdGFydExldmVsKDApO1xuICAgIH0sXG4gICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHVpLnNldE11dGVkKG11dGVkKTtcbiAgICAgIHN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgIH0sXG4gICAgb25TZWxlY3Rpb25DaGFuZ2U6IChzZWwsIGRyYWcpID0+IHtcbiAgICAgIHNlbGVjdGVkQ2hpcElkID0gc2VsO1xuICAgICAgZHJhZ2dpbmdDaGlwSWQgPSBkcmFnO1xuICAgICAgc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgdWkuc2V0TXV0ZWQoYXVkaW8uaXNNdXRlZCgpKTtcblxuICB3Y1NjZW5lLnNldE9uUmVhZHkoKCkgPT4ge1xuICAgIHVpLnNldFJlYWR5KCk7XG4gICAgc3luY0hhbmRsZVN0YXRlKCk7XG4gIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ3BoYXNlci1ob3N0JyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2VmZTZkNScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogJzEwMCUnLFxuICAgICAgaGVpZ2h0OiAnMTAwJScsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbd2NTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gUGVyaW9kaWMgJiB0YWItY2xvc2UgYXV0b3NhdmVcbiAgcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAoKSA9PiAoe1xuICAgICAgc2Vuc29yeV9icnVzaHN0cm9rZXNfc2F2ZToge1xuICAgICAgICAuLi5zYXZlLFxuICAgICAgICBiZXN0U2NvcmU6IE1hdGgubWF4KHNhdmUuYmVzdFNjb3JlLCBzY29yZSksXG4gICAgICAgIGN1cnJlbnRTY2VuZUluZGV4OiBzY2VuZUluZGV4LFxuICAgICAgfSxcbiAgICB9KSxcbiAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgKTtcblxuICAvLyBFeHBvc2UgdHlwZWQgd2luZG93LmdhbWUgaGFuZGxlIGZvciBkZXRlcm1pbmlzdGljIHRlc3RpbmcgJiBkZWJ1Z2dpbmdcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgc3RhdGU6IGJ1aWxkU25hcHNob3QoKSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICB3Y1NjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICAgIHN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBwYXVzZWQgPSB0cnVlO1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnV2F0ZXJjb2xvclNjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBwYXVzZWQgPSBmYWxzZTtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdXYXRlcmNvbG9yU2NlbmUnKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHNjb3JlID0gMDtcbiAgICAgIHN0cmVhayA9IDA7XG4gICAgICBjb21wbGV0ZWRUaGlzUnVuLmNsZWFyKCk7XG4gICAgICBzdGFydExldmVsKDApO1xuICAgIH0sXG4gICAgbmV4dFNjZW5lKCkge1xuICAgICAgaWYgKHNjZW5lSW5kZXggKyAxIDwgU0NFTkVfTEVWRUxTLmxlbmd0aCkge1xuICAgICAgICBzdGFydExldmVsKHNjZW5lSW5kZXggKyAxKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgIHBlcnNpc3RQcm9ncmVzcygpO1xuICAgICAgICB1aS5zaG93VmljdG9yeShzY29yZSwgY29tcGxldGVkVGhpc1J1bi5zaXplLCBTQ0VORV9MRVZFTFMubGVuZ3RoLCBzYXZlLmJlc3RTY29yZSk7XG4gICAgICAgIHN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgICAgfVxuICAgIH0sXG4gICAgc2VsZWN0U2NlbmUoaW5kZXg6IG51bWJlcikge1xuICAgICAgc3RhcnRMZXZlbChpbmRleCk7XG4gICAgfSxcbiAgICBwbGFjZUNoaXAoY2hpcElkOiBzdHJpbmcsIHNsb3RJZDogc3RyaW5nKSB7XG4gICAgICBjb25zdCByZXMgPSBhdHRlbXB0UGxhY2UoY2hpcElkLCBzbG90SWQpO1xuICAgICAgaWYgKCFyZXMub2sgJiYgcmVzLnJlYXNvbikge1xuICAgICAgICB1aS5zaG93TWlzbWF0Y2hGZWVkYmFjayhjaGlwSWQsIHNsb3RJZCwgcmVzLnJlYXNvbik7XG4gICAgICB9XG4gICAgICByZXR1cm4gcmVzLm9rO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdWkuc2V0TXV0ZWQobXV0ZWQpO1xuICAgICAgc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgfTtcblxuICAvLyBQcmV2ZW50IHVudXNlZCBsaW50IHdhcm5pbmcgb24gcGF1c2VkXG4gIHZvaWQgcGF1c2VkO1xufVxuXG5ib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB0eXBlIHsgU2NlbmVMZXZlbERhdGEsIFNlbnNlVHlwZSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNFTlNFX01FVEE6IFJlY29yZDxcbiAgU2Vuc2VUeXBlLFxuICB7XG4gICAgbGFiZWw6IHN0cmluZztcbiAgICBjb2xvcjogc3RyaW5nO1xuICAgIGJnU29mdDogc3RyaW5nO1xuICAgIGJvcmRlcjogc3RyaW5nO1xuICAgIGNvbG9ySW50OiBudW1iZXI7XG4gICAgc2hvcnRWZXJiOiBzdHJpbmc7XG4gIH1cbj4gPSB7XG4gIHNpZ2h0OiB7XG4gICAgbGFiZWw6ICdTaWdodCcsXG4gICAgY29sb3I6ICcjQzc3RDFBJyxcbiAgICBiZ1NvZnQ6ICcjRkZGM0RBJyxcbiAgICBib3JkZXI6ICcjRTVBODRCJyxcbiAgICBjb2xvckludDogMHhlNWE4NGIsXG4gICAgc2hvcnRWZXJiOiAnbG9va3MnLFxuICB9LFxuICBzb3VuZDoge1xuICAgIGxhYmVsOiAnU291bmQnLFxuICAgIGNvbG9yOiAnIzJCNkNBMycsXG4gICAgYmdTb2Z0OiAnI0UzRjFGQycsXG4gICAgYm9yZGVyOiAnIzVCQTBEOCcsXG4gICAgY29sb3JJbnQ6IDB4NWJhMGQ4LFxuICAgIHNob3J0VmVyYjogJ3NvdW5kcycsXG4gIH0sXG4gIHNtZWxsOiB7XG4gICAgbGFiZWw6ICdTbWVsbCcsXG4gICAgY29sb3I6ICcjN0I0NkI4JyxcbiAgICBiZ1NvZnQ6ICcjRjFFOEZDJyxcbiAgICBib3JkZXI6ICcjQTc3N0UzJyxcbiAgICBjb2xvckludDogMHhhNzc3ZTMsXG4gICAgc2hvcnRWZXJiOiAnc21lbGxzJyxcbiAgfSxcbiAgdGFzdGU6IHtcbiAgICBsYWJlbDogJ1Rhc3RlJyxcbiAgICBjb2xvcjogJyNDOTQ0MzYnLFxuICAgIGJnU29mdDogJyNGQ0U4RTYnLFxuICAgIGJvcmRlcjogJyNFODczNjYnLFxuICAgIGNvbG9ySW50OiAweGU4NzM2NixcbiAgICBzaG9ydFZlcmI6ICd0YXN0ZXMnLFxuICB9LFxuICB0b3VjaDoge1xuICAgIGxhYmVsOiAnVG91Y2gnLFxuICAgIGNvbG9yOiAnIzFFODI3NScsXG4gICAgYmdTb2Z0OiAnI0UxRjVGMicsXG4gICAgYm9yZGVyOiAnIzQ5QjNBNScsXG4gICAgY29sb3JJbnQ6IDB4NDliM2E1LFxuICAgIHNob3J0VmVyYjogJ2ZlZWxzJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBTQ0VORV9MRVZFTFM6IFNjZW5lTGV2ZWxEYXRhW10gPSBbXG4gIHtcbiAgICBpZDogJ2Nvenlfc291cCcsXG4gICAgdGl0bGU6ICdUaGUgQ296eSBTb3VwIEtpdGNoZW4nLFxuICAgIHN1YnRpdGxlOiAnUGFpbnQgYSB3YXJtIGtpdGNoZW4gbHVuY2ggd2l0aCB2aXZpZCBzZW5zb3J5IHdvcmRzJyxcbiAgICBiZ0NvbG9yS2V5OiAnYmdfc291cF9jb2xvcicsXG4gICAgYmdTa2V0Y2hLZXk6ICdiZ19zb3VwX3NrZXRjaCcsXG4gICAgYmdDb2xvclBhdGg6ICdhc3NldHMvYmFja2dyb3VuZHMvc2NlbmVfc291cC5wbmcnLFxuICAgIGJnU2tldGNoUGF0aDogJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zY2VuZV9zb3VwX3NrZXRjaC5wbmcnLFxuICAgIHByb3BDb2xvcktleTogJ3Byb3Bfc291cF9jb2xvcicsXG4gICAgcHJvcFNrZXRjaEtleTogJ3Byb3Bfc291cF9za2V0Y2gnLFxuICAgIHByb3BDb2xvclBhdGg6ICdhc3NldHMvc3ByaXRlcy9wcm9wX3NvdXBfYm93bC5wbmcnLFxuICAgIHByb3BTa2V0Y2hQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvcHJvcF9zb3VwX2Jvd2xfc2tldGNoLnBuZycsXG4gICAgcHJvcFBsYWNlbWVudDogeyB4OiAwLjUxLCB5OiAwLjU2LCBoZWlnaHRSYXRpbzogMC40NCB9LFxuICAgIGFjY2VudEhleDogJyNEOTdCMjknLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJ1RoZSBib3dsIG9mIHNvdXAgbG9va2VkICcgfSxcbiAgICAgIHsgdHlwZTogJ3Nsb3QnLCBzbG90SWQ6ICdzb3VwX3NpZ2h0JyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcgb24gdGhlIHN1bmxpdCB0YWJsZS4gSXQgbWFkZSBhICcgfSxcbiAgICAgIHsgdHlwZTogJ3Nsb3QnLCBzbG90SWQ6ICdzb3VwX3NvdW5kJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcgYXMgaXQgd2FybWVkLCBhbmQgdGhlIGFpciBzbWVsbGVkIG9mICcgfSxcbiAgICAgIHsgdHlwZTogJ3Nsb3QnLCBzbG90SWQ6ICdzb3VwX3NtZWxsJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcuIE9uZSBzcG9vbmZ1bCB0YXN0ZWQgbGlrZSAnIH0sXG4gICAgICB7IHR5cGU6ICdzbG90Jywgc2xvdElkOiAnc291cF90YXN0ZScgfSxcbiAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnLCB3aGlsZSB0aGUgYm93bCBmZWx0ICcgfSxcbiAgICAgIHsgdHlwZTogJ3Nsb3QnLCBzbG90SWQ6ICdzb3VwX3RvdWNoJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcgaW4gbXkgaGFuZHMuJyB9LFxuICAgIF0sXG4gICAgc2xvdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzb3VwX3NpZ2h0JyxcbiAgICAgICAgc2Vuc2U6ICdzaWdodCcsXG4gICAgICAgIHZhZ3VlV29yZDogJ25pY2UnLFxuICAgICAgICB0YXJnZXRDaGlwSWQ6ICdjaGlwX3NvdXBfc2lnaHQnLFxuICAgICAgICBibG9vbVg6IDAuNjQsXG4gICAgICAgIGJsb29tWTogMC4yOCxcbiAgICAgICAgYmxvb21SYWRpdXM6IDAuMzQsXG4gICAgICAgIG51ZGdlSGludDogJ1RoaXMgc2xvdCBkZXNjcmliZXMgaG93IHRoZSBzb3VwIExPT0tTIFx1MjAxNCB0cnkgYSBTaWdodCBkZXRhaWwhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc291cF9zb3VuZCcsXG4gICAgICAgIHNlbnNlOiAnc291bmQnLFxuICAgICAgICB2YWd1ZVdvcmQ6ICdsb3VkIG5vaXNlJyxcbiAgICAgICAgdGFyZ2V0Q2hpcElkOiAnY2hpcF9zb3VwX3NvdW5kJyxcbiAgICAgICAgYmxvb21YOiAwLjM0LFxuICAgICAgICBibG9vbVk6IDAuNTQsXG4gICAgICAgIGJsb29tUmFkaXVzOiAwLjMwLFxuICAgICAgICBudWRnZUhpbnQ6ICdMaXN0ZW4gY2xvc2VseSEgVGhpcyBzbG90IGRlc2NyaWJlcyB3aGF0IHlvdSBIRUFSIFx1MjAxNCB0cnkgYSBTb3VuZCBkZXRhaWwuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc291cF9zbWVsbCcsXG4gICAgICAgIHNlbnNlOiAnc21lbGwnLFxuICAgICAgICB2YWd1ZVdvcmQ6ICdnb29kIHN0dWZmJyxcbiAgICAgICAgdGFyZ2V0Q2hpcElkOiAnY2hpcF9zb3VwX3NtZWxsJyxcbiAgICAgICAgYmxvb21YOiAwLjUyLFxuICAgICAgICBibG9vbVk6IDAuMzgsXG4gICAgICAgIGJsb29tUmFkaXVzOiAwLjMyLFxuICAgICAgICBudWRnZUhpbnQ6ICdUYWtlIGEgc25pZmYhIFRoaXMgc2xvdCBkZXNjcmliZXMgdGhlIGFyb21hIFx1MjAxNCB0cnkgYSBTbWVsbCBkZXRhaWwuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc291cF90YXN0ZScsXG4gICAgICAgIHNlbnNlOiAndGFzdGUnLFxuICAgICAgICB2YWd1ZVdvcmQ6ICd5dW1teSBmb29kJyxcbiAgICAgICAgdGFyZ2V0Q2hpcElkOiAnY2hpcF9zb3VwX3Rhc3RlJyxcbiAgICAgICAgYmxvb21YOiAwLjUxLFxuICAgICAgICBibG9vbVk6IDAuNjIsXG4gICAgICAgIGJsb29tUmFkaXVzOiAwLjMwLFxuICAgICAgICBudWRnZUhpbnQ6ICdJbWFnaW5lIGEgc3Bvb25mdWwhIFRoaXMgc2xvdCBkZXNjcmliZXMgZmxhdm9yIFx1MjAxNCB0cnkgYSBUYXN0ZSBkZXRhaWwuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc291cF90b3VjaCcsXG4gICAgICAgIHNlbnNlOiAndG91Y2gnLFxuICAgICAgICB2YWd1ZVdvcmQ6ICdob3QnLFxuICAgICAgICB0YXJnZXRDaGlwSWQ6ICdjaGlwX3NvdXBfdG91Y2gnLFxuICAgICAgICBibG9vbVg6IDAuNzIsXG4gICAgICAgIGJsb29tWTogMC43MCxcbiAgICAgICAgYmxvb21SYWRpdXM6IDAuMzQsXG4gICAgICAgIG51ZGdlSGludDogJ0hvdyBkb2VzIHRoZSBib3dsIGZlZWwgaW4geW91ciBoYW5kcz8gVHJ5IGEgVG91Y2ggZGV0YWlsIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY2hpcHM6IFtcbiAgICAgIHsgaWQ6ICdjaGlwX3NvdXBfc21lbGwnLCBsYWJlbDogJ3Nhdm9yeSByb2FzdGVkIGdhcmxpYycsIHNlbnNlOiAnc21lbGwnIH0sXG4gICAgICB7IGlkOiAnY2hpcF9zb3VwX3NpZ2h0JywgbGFiZWw6ICdnbG93aW5nIGdvbGRlbi1vcmFuZ2UnLCBzZW5zZTogJ3NpZ2h0JyB9LFxuICAgICAgeyBpZDogJ2NoaXBfc291cF90b3VjaCcsIGxhYmVsOiAndG9hc3R5IHdhcm0gY2VyYW1pYycsIHNlbnNlOiAndG91Y2gnIH0sXG4gICAgICB7IGlkOiAnY2hpcF9zb3VwX3NvdW5kJywgbGFiZWw6ICdnZW50bGUgYnViYmxpbmcgc2ltbWVyJywgc2Vuc2U6ICdzb3VuZCcgfSxcbiAgICAgIHsgaWQ6ICdjaGlwX3NvdXBfdGFzdGUnLCBsYWJlbDogJ3JpY2gsIHZlbHZldHkgdG9tYXRvJywgc2Vuc2U6ICd0YXN0ZScgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjaGlwX3NvdXBfZGVjb3knLFxuICAgICAgICBsYWJlbDogJ3N1cGVyIGF3ZXNvbWUnLFxuICAgICAgICBzZW5zZTogJ3Rhc3RlJyxcbiAgICAgICAgaXNEZWNveTogdHJ1ZSxcbiAgICAgICAgZGVjb3lIaW50OiAnXCJTdXBlciBhd2Vzb21lXCIgdGVsbHMgaW5zdGVhZCBvZiBzaG93aW5nISBDaG9vc2UgYSBjb25jcmV0ZSBzZW5zb3J5IGRldGFpbC4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdGFybGlnaHRfY2FtcGZpcmUnLFxuICAgIHRpdGxlOiAnU3RhcmxpZ2h0IENhbXBmaXJlJyxcbiAgICBzdWJ0aXRsZTogJ0JyaW5nIGEgdHdpbGlnaHQgZm9yZXN0IGNhbXAgdG8gbGlmZSB3aXRoIGdsb3dpbmcgZGV0YWlscycsXG4gICAgYmdDb2xvcktleTogJ2JnX2NhbXBmaXJlX2NvbG9yJyxcbiAgICBiZ1NrZXRjaEtleTogJ2JnX2NhbXBmaXJlX3NrZXRjaCcsXG4gICAgYmdDb2xvclBhdGg6ICdhc3NldHMvYmFja2dyb3VuZHMvc2NlbmVfY2FtcGZpcmUucG5nJyxcbiAgICBiZ1NrZXRjaFBhdGg6ICdhc3NldHMvYmFja2dyb3VuZHMvc2NlbmVfY2FtcGZpcmVfc2tldGNoLnBuZycsXG4gICAgcHJvcENvbG9yS2V5OiAncHJvcF9jYW1wZmlyZV9jb2xvcicsXG4gICAgcHJvcFNrZXRjaEtleTogJ3Byb3BfY2FtcGZpcmVfc2tldGNoJyxcbiAgICBwcm9wQ29sb3JQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvcHJvcF9jYW1wZmlyZS5wbmcnLFxuICAgIHByb3BTa2V0Y2hQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvcHJvcF9jYW1wZmlyZV9za2V0Y2gucG5nJyxcbiAgICBwcm9wUGxhY2VtZW50OiB7IHg6IDAuNSwgeTogMC43MywgaGVpZ2h0UmF0aW86IDAuNDQgfSxcbiAgICBhY2NlbnRIZXg6ICcjRDQ2QTI4JyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICdVbmRlciB0aGUgc3RhcnJ5IHNreSwgdGhlIGNhbXBmaXJlIHNlbnQgdXAgJyB9LFxuICAgICAgeyB0eXBlOiAnc2xvdCcsIHNsb3RJZDogJ2NhbXBfc2lnaHQnIH0sXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJy4gRHJ5IHBpbmUgbG9ncyBtYWRlICcgfSxcbiAgICAgIHsgdHlwZTogJ3Nsb3QnLCBzbG90SWQ6ICdjYW1wX3NvdW5kJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcsIGFuZCB0aGUgYnJlZXplIHNtZWxsZWQgb2YgJyB9LFxuICAgICAgeyB0eXBlOiAnc2xvdCcsIHNsb3RJZDogJ2NhbXBfc21lbGwnIH0sXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJy4gT3VyIHJvYXN0ZWQgbWFyc2htYWxsb3dzIHRhc3RlZCBsaWtlICcgfSxcbiAgICAgIHsgdHlwZTogJ3Nsb3QnLCBzbG90SWQ6ICdjYW1wX3Rhc3RlJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcsIHdoaWxlIHRoZSBmaXJlIGZlbHQgbGlrZSAnIH0sXG4gICAgICB7IHR5cGU6ICdzbG90Jywgc2xvdElkOiAnY2FtcF90b3VjaCcgfSxcbiAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnIG9uIG91ciBjaGVla3MuJyB9LFxuICAgIF0sXG4gICAgc2xvdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjYW1wX3NpZ2h0JyxcbiAgICAgICAgc2Vuc2U6ICdzaWdodCcsXG4gICAgICAgIHZhZ3VlV29yZDogJ2JyaWdodCBsaWdodCcsXG4gICAgICAgIHRhcmdldENoaXBJZDogJ2NoaXBfY2FtcF9zaWdodCcsXG4gICAgICAgIGJsb29tWDogMC41LFxuICAgICAgICBibG9vbVk6IDAuMzAsXG4gICAgICAgIGJsb29tUmFkaXVzOiAwLjM2LFxuICAgICAgICBudWRnZUhpbnQ6ICdMb29rIGF0IHRoZSBmbGFtZXMgYWdhaW5zdCB0aGUgbmlnaHQgc2t5IFx1MjAxNCBwaWNrIGEgU2lnaHQgZGV0YWlsIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NhbXBfc291bmQnLFxuICAgICAgICBzZW5zZTogJ3NvdW5kJyxcbiAgICAgICAgdmFndWVXb3JkOiAnbm9pc3kgc291bmRzJyxcbiAgICAgICAgdGFyZ2V0Q2hpcElkOiAnY2hpcF9jYW1wX3NvdW5kJyxcbiAgICAgICAgYmxvb21YOiAwLjMyLFxuICAgICAgICBibG9vbVk6IDAuNjgsXG4gICAgICAgIGJsb29tUmFkaXVzOiAwLjMwLFxuICAgICAgICBudWRnZUhpbnQ6ICdXaGF0IGRvIGRyeSBwaW5lIGxvZ3Mgc291bmQgbGlrZSBpbiBhIGZpcmU/IFRyeSBhIFNvdW5kIGRldGFpbCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjYW1wX3NtZWxsJyxcbiAgICAgICAgc2Vuc2U6ICdzbWVsbCcsXG4gICAgICAgIHZhZ3VlV29yZDogJ3N0cm9uZyBzbW9rZScsXG4gICAgICAgIHRhcmdldENoaXBJZDogJ2NoaXBfY2FtcF9zbWVsbCcsXG4gICAgICAgIGJsb29tWDogMC41MixcbiAgICAgICAgYmxvb21ZOiAwLjQ4LFxuICAgICAgICBibG9vbVJhZGl1czogMC4zMixcbiAgICAgICAgbnVkZ2VIaW50OiAnQnJlYXRoZSBpbiB0aGUgZm9yZXN0IGFpciBcdTIwMTQgdGhpcyBzbG90IG5lZWRzIGEgU21lbGwgZGV0YWlsIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NhbXBfdGFzdGUnLFxuICAgICAgICBzZW5zZTogJ3Rhc3RlJyxcbiAgICAgICAgdmFndWVXb3JkOiAnc3dlZXQgdHJlYXRzJyxcbiAgICAgICAgdGFyZ2V0Q2hpcElkOiAnY2hpcF9jYW1wX3Rhc3RlJyxcbiAgICAgICAgYmxvb21YOiAwLjYyLFxuICAgICAgICBibG9vbVk6IDAuNzIsXG4gICAgICAgIGJsb29tUmFkaXVzOiAwLjI4LFxuICAgICAgICBudWRnZUhpbnQ6ICdZdW0hIFRoaXMgc2xvdCBkZXNjcmliZXMgdGhlIG1hcnNobWFsbG93IGZsYXZvciBcdTIwMTQgcGljayBhIFRhc3RlIGRldGFpbC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjYW1wX3RvdWNoJyxcbiAgICAgICAgc2Vuc2U6ICd0b3VjaCcsXG4gICAgICAgIHZhZ3VlV29yZDogJ3dhcm0gYWlyJyxcbiAgICAgICAgdGFyZ2V0Q2hpcElkOiAnY2hpcF9jYW1wX3RvdWNoJyxcbiAgICAgICAgYmxvb21YOiAwLjI4LFxuICAgICAgICBibG9vbVk6IDAuNDYsXG4gICAgICAgIGJsb29tUmFkaXVzOiAwLjM0LFxuICAgICAgICBudWRnZUhpbnQ6ICdGZWVsIHRoZSBmaXJlIG9uIHlvdXIgY2hlZWtzISBUaGlzIHNsb3QgbmVlZHMgYSBUb3VjaCBkZXRhaWwuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjaGlwczogW1xuICAgICAgeyBpZDogJ2NoaXBfY2FtcF9zb3VuZCcsIGxhYmVsOiAnc25hcHBpbmcsIGNyYWNrbGluZyBwb3BzJywgc2Vuc2U6ICdzb3VuZCcgfSxcbiAgICAgIHsgaWQ6ICdjaGlwX2NhbXBfdGFzdGUnLCBsYWJlbDogJ2dvb2V5IHRvYXN0ZWQgY2FyYW1lbCcsIHNlbnNlOiAndGFzdGUnIH0sXG4gICAgICB7IGlkOiAnY2hpcF9jYW1wX3NpZ2h0JywgbGFiZWw6ICdkYW5jaW5nIGFtYmVyIHNwYXJrcycsIHNlbnNlOiAnc2lnaHQnIH0sXG4gICAgICB7IGlkOiAnY2hpcF9jYW1wX3RvdWNoJywgbGFiZWw6ICdjb3p5IGdsb3dpbmcgaGVhdCcsIHNlbnNlOiAndG91Y2gnIH0sXG4gICAgICB7IGlkOiAnY2hpcF9jYW1wX3NtZWxsJywgbGFiZWw6ICdzbW9reSBjZWRhciB3b29kJywgc2Vuc2U6ICdzbWVsbCcgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjaGlwX2NhbXBfZGVjb3knLFxuICAgICAgICBsYWJlbDogJ3JlYWxseSBuZWF0JyxcbiAgICAgICAgc2Vuc2U6ICdzaWdodCcsXG4gICAgICAgIGlzRGVjb3k6IHRydWUsXG4gICAgICAgIGRlY295SGludDogJ1wiUmVhbGx5IG5lYXRcIiBpcyB2YWd1ZSBhbmQgdGVsbHMgaW5zdGVhZCBvZiBzaG93aW5nISBQaWNrIGEgdml2aWQgc2Vuc29yeSBwaHJhc2UuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAncmFpbnlfYmFrZXJ5JyxcbiAgICB0aXRsZTogJ1JhaW55LURheSBCYWtlcnknLFxuICAgIHN1YnRpdGxlOiAnRmlsbCBhIGNvenkgY29ybmVyIHNob3Agd2l0aCB3YXJtIGJha2VyeSBzZW5zYXRpb25zJyxcbiAgICBiZ0NvbG9yS2V5OiAnYmdfYmFrZXJ5X2NvbG9yJyxcbiAgICBiZ1NrZXRjaEtleTogJ2JnX2Jha2VyeV9za2V0Y2gnLFxuICAgIGJnQ29sb3JQYXRoOiAnYXNzZXRzL2JhY2tncm91bmRzL3NjZW5lX2Jha2VyeS5wbmcnLFxuICAgIGJnU2tldGNoUGF0aDogJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zY2VuZV9iYWtlcnlfc2tldGNoLnBuZycsXG4gICAgcHJvcENvbG9yS2V5OiAncHJvcF9iYWtlcnlfY29sb3InLFxuICAgIHByb3BTa2V0Y2hLZXk6ICdwcm9wX2Jha2VyeV9za2V0Y2gnLFxuICAgIHByb3BDb2xvclBhdGg6ICdhc3NldHMvc3ByaXRlcy9wcm9wX2Jha2VyeV90cmF5LnBuZycsXG4gICAgcHJvcFNrZXRjaFBhdGg6ICdhc3NldHMvc3ByaXRlcy9wcm9wX2Jha2VyeV90cmF5X3NrZXRjaC5wbmcnLFxuICAgIHByb3BQbGFjZW1lbnQ6IHsgeDogMC41LCB5OiAwLjczLCBoZWlnaHRSYXRpbzogMC40NCB9LFxuICAgIGFjY2VudEhleDogJyNCODZBMzUnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJ09uIHRoZSB3b29kZW4gY291bnRlciwgcm93cyBvZiBwYXN0cmllcyBsb29rZWQgJyB9LFxuICAgICAgeyB0eXBlOiAnc2xvdCcsIHNsb3RJZDogJ2Jha2Vfc2lnaHQnIH0sXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJy4gUmFpbmRyb3BzIHRhcHBlZCBhICcgfSxcbiAgICAgIHsgdHlwZTogJ3Nsb3QnLCBzbG90SWQ6ICdiYWtlX3NvdW5kJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcgYWdhaW5zdCB0aGUgd2luZG93LCBhbmQgdGhlIHJvb20gc21lbGxlZCBvZiAnIH0sXG4gICAgICB7IHR5cGU6ICdzbG90Jywgc2xvdElkOiAnYmFrZV9zbWVsbCcgfSxcbiAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnLiBPbmUgYml0ZSBvZiBhIGJlcnJ5IHNjb25lIHRhc3RlZCBsaWtlICcgfSxcbiAgICAgIHsgdHlwZTogJ3Nsb3QnLCBzbG90SWQ6ICdiYWtlX3Rhc3RlJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcsIGFuZCBpdHMgY3J1c3QgZmVsdCBsaWtlICcgfSxcbiAgICAgIHsgdHlwZTogJ3Nsb3QnLCBzbG90SWQ6ICdiYWtlX3RvdWNoJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcuJyB9LFxuICAgIF0sXG4gICAgc2xvdHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiYWtlX3NpZ2h0JyxcbiAgICAgICAgc2Vuc2U6ICdzaWdodCcsXG4gICAgICAgIHZhZ3VlV29yZDogJ3ByZXR0eScsXG4gICAgICAgIHRhcmdldENoaXBJZDogJ2NoaXBfYmFrZV9zaWdodCcsXG4gICAgICAgIGJsb29tWDogMC41LFxuICAgICAgICBibG9vbVk6IDAuMzQsXG4gICAgICAgIGJsb29tUmFkaXVzOiAwLjM0LFxuICAgICAgICBudWRnZUhpbnQ6ICdIb3cgZG8gdGhlIHBhc3RyaWVzIGxvb2sgdW5kZXIgdGhlIHdhcm0gbGFtcHM/IFBpY2sgYSBTaWdodCBkZXRhaWwhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYmFrZV9zb3VuZCcsXG4gICAgICAgIHNlbnNlOiAnc291bmQnLFxuICAgICAgICB2YWd1ZVdvcmQ6ICdxdWlldCBiZWF0JyxcbiAgICAgICAgdGFyZ2V0Q2hpcElkOiAnY2hpcF9iYWtlX3NvdW5kJyxcbiAgICAgICAgYmxvb21YOiAwLjUsXG4gICAgICAgIGJsb29tWTogMC40OCxcbiAgICAgICAgYmxvb21SYWRpdXM6IDAuMzIsXG4gICAgICAgIG51ZGdlSGludDogJ0xpc3RlbiB0byB0aGUgcmFpbmRyb3BzIG9uIHRoZSBnbGFzcyBcdTIwMTQgdGhpcyBzbG90IG5lZWRzIGEgU291bmQgZGV0YWlsIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Jha2Vfc21lbGwnLFxuICAgICAgICBzZW5zZTogJ3NtZWxsJyxcbiAgICAgICAgdmFndWVXb3JkOiAnc3dlZXQgdGhpbmdzJyxcbiAgICAgICAgdGFyZ2V0Q2hpcElkOiAnY2hpcF9iYWtlX3NtZWxsJyxcbiAgICAgICAgYmxvb21YOiAwLjMsXG4gICAgICAgIGJsb29tWTogMC40NCxcbiAgICAgICAgYmxvb21SYWRpdXM6IDAuMzIsXG4gICAgICAgIG51ZGdlSGludDogJ1doYXQgY296eSBiYWtlcnkgc2NlbnQgZmlsbHMgdGhlIGFpcj8gVHJ5IGEgU21lbGwgZGV0YWlsIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Jha2VfdGFzdGUnLFxuICAgICAgICBzZW5zZTogJ3Rhc3RlJyxcbiAgICAgICAgdmFndWVXb3JkOiAnZ29vZCBmcnVpdCcsXG4gICAgICAgIHRhcmdldENoaXBJZDogJ2NoaXBfYmFrZV90YXN0ZScsXG4gICAgICAgIGJsb29tWDogMC41MixcbiAgICAgICAgYmxvb21ZOiAwLjc0LFxuICAgICAgICBibG9vbVJhZGl1czogMC4yOCxcbiAgICAgICAgbnVkZ2VIaW50OiAnUGljdHVyZSB0YWtpbmcgYSBiaXRlIG9mIHRoZSBiZXJyeSBzY29uZSBcdTIwMTQgcGljayBhIFRhc3RlIGRldGFpbCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdiYWtlX3RvdWNoJyxcbiAgICAgICAgc2Vuc2U6ICd0b3VjaCcsXG4gICAgICAgIHZhZ3VlV29yZDogJ3NvZnQgYnJlYWQnLFxuICAgICAgICB0YXJnZXRDaGlwSWQ6ICdjaGlwX2Jha2VfdG91Y2gnLFxuICAgICAgICBibG9vbVg6IDAuNzIsXG4gICAgICAgIGJsb29tWTogMC42OCxcbiAgICAgICAgYmxvb21SYWRpdXM6IDAuMzIsXG4gICAgICAgIG51ZGdlSGludDogJ0hvdyBkb2VzIHRoZSB3YXJtIHNjb25lIGZlZWwgaW4geW91ciBmaW5nZXJzPyBUcnkgYSBUb3VjaCBkZXRhaWwhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjaGlwczogW1xuICAgICAgeyBpZDogJ2NoaXBfYmFrZV90b3VjaCcsIGxhYmVsOiAnZmxha3ksIHBpbGxvd3kgY3J1bWInLCBzZW5zZTogJ3RvdWNoJyB9LFxuICAgICAgeyBpZDogJ2NoaXBfYmFrZV9zbWVsbCcsIGxhYmVsOiAnd2FybSBjaW5uYW1vbiBhbmQgdmFuaWxsYScsIHNlbnNlOiAnc21lbGwnIH0sXG4gICAgICB7IGlkOiAnY2hpcF9iYWtlX3NvdW5kJywgbGFiZWw6ICdnZW50bGUgcGF0dGVyaW5nIHJoeXRobScsIHNlbnNlOiAnc291bmQnIH0sXG4gICAgICB7IGlkOiAnY2hpcF9iYWtlX3NpZ2h0JywgbGFiZWw6ICdzdWdhci1kdXN0ZWQgZ29sZGVuLWJyb3duJywgc2Vuc2U6ICdzaWdodCcgfSxcbiAgICAgIHsgaWQ6ICdjaGlwX2Jha2VfdGFzdGUnLCBsYWJlbDogJ3RhcnQsIGp1aWN5IHdpbGQgYmVycnknLCBzZW5zZTogJ3Rhc3RlJyB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NoaXBfYmFrZV9kZWNveScsXG4gICAgICAgIGxhYmVsOiAndmVyeSBncmVhdCcsXG4gICAgICAgIHNlbnNlOiAnc21lbGwnLFxuICAgICAgICBpc0RlY295OiB0cnVlLFxuICAgICAgICBkZWNveUhpbnQ6ICdcIlZlcnkgZ3JlYXRcIiB0ZWxscyBpbnN0ZWFkIG9mIHNob3dpbmchIFBpY2sgYSBkZXRhaWwgcmVhZGVycyBjYW4gcGljdHVyZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzZWNyZXRfZ2FyZGVuJyxcbiAgICB0aXRsZTogJ1N1bmxpdCBTZWNyZXQgR2FyZGVuJyxcbiAgICBzdWJ0aXRsZTogJ0F3YWtlbiBhIGRldy1zcGFya2xpbmcgZ2FyZGVuIGFmdGVyIGEgc3ByaW5nIHNob3dlcicsXG4gICAgYmdDb2xvcktleTogJ2JnX2dhcmRlbl9jb2xvcicsXG4gICAgYmdTa2V0Y2hLZXk6ICdiZ19nYXJkZW5fc2tldGNoJyxcbiAgICBiZ0NvbG9yUGF0aDogJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zY2VuZV9nYXJkZW4ucG5nJyxcbiAgICBiZ1NrZXRjaFBhdGg6ICdhc3NldHMvYmFja2dyb3VuZHMvc2NlbmVfZ2FyZGVuX3NrZXRjaC5wbmcnLFxuICAgIHByb3BDb2xvcktleTogJ3Byb3BfZ2FyZGVuX2NvbG9yJyxcbiAgICBwcm9wU2tldGNoS2V5OiAncHJvcF9nYXJkZW5fc2tldGNoJyxcbiAgICBwcm9wQ29sb3JQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvcHJvcF9nYXJkZW5fYmlyZHMucG5nJyxcbiAgICBwcm9wU2tldGNoUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3Byb3BfZ2FyZGVuX2JpcmRzX3NrZXRjaC5wbmcnLFxuICAgIHByb3BQbGFjZW1lbnQ6IHsgeDogMC41OCwgeTogMC4zOCwgaGVpZ2h0UmF0aW86IDAuMzAgfSxcbiAgICBhY2NlbnRIZXg6ICcjM0E4RTVDJyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICdBZnRlciB0aGUgc2hvd2VyLCB0aGUgZmxvd2VyYmVkcyBzaG93ZWQgJyB9LFxuICAgICAgeyB0eXBlOiAnc2xvdCcsIHNsb3RJZDogJ2dhcmRfc2lnaHQnIH0sXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJy4gU29uZ2JpcmRzIGZpbGxlZCB0aGUgYXJjaHdheSB3aXRoICcgfSxcbiAgICAgIHsgdHlwZTogJ3Nsb3QnLCBzbG90SWQ6ICdnYXJkX3NvdW5kJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcsIGFuZCB0aGUgYnJlZXplIHNtZWxsZWQgb2YgJyB9LFxuICAgICAgeyB0eXBlOiAnc2xvdCcsIHNsb3RJZDogJ2dhcmRfc21lbGwnIH0sXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJy4gUmlwZSBzdHJhd2JlcnJpZXMgYnVyc3Qgd2l0aCAnIH0sXG4gICAgICB7IHR5cGU6ICdzbG90Jywgc2xvdElkOiAnZ2FyZF90YXN0ZScgfSxcbiAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnLCB3aGlsZSB0aGUgcGF0aCBmZWx0IGxpa2UgJyB9LFxuICAgICAgeyB0eXBlOiAnc2xvdCcsIHNsb3RJZDogJ2dhcmRfdG91Y2gnIH0sXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJyBiZW5lYXRoIG15IHNob2VzLicgfSxcbiAgICBdLFxuICAgIHNsb3RzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ2FyZF9zaWdodCcsXG4gICAgICAgIHNlbnNlOiAnc2lnaHQnLFxuICAgICAgICB2YWd1ZVdvcmQ6ICduaWNlIGNvbG9ycycsXG4gICAgICAgIHRhcmdldENoaXBJZDogJ2NoaXBfZ2FyZF9zaWdodCcsXG4gICAgICAgIGJsb29tWDogMC4yNCxcbiAgICAgICAgYmxvb21ZOiAwLjcwLFxuICAgICAgICBibG9vbVJhZGl1czogMC4zNCxcbiAgICAgICAgbnVkZ2VIaW50OiAnTG9vayBhdCB0aGUgYmxvb21pbmcgZmxvd2VyYmVkcyBcdTIwMTQgdGhpcyBzbG90IG5lZWRzIGEgU2lnaHQgZGV0YWlsIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2dhcmRfc291bmQnLFxuICAgICAgICBzZW5zZTogJ3NvdW5kJyxcbiAgICAgICAgdmFndWVXb3JkOiAnaGFwcHkgbm9pc2UnLFxuICAgICAgICB0YXJnZXRDaGlwSWQ6ICdjaGlwX2dhcmRfc291bmQnLFxuICAgICAgICBibG9vbVg6IDAuNTgsXG4gICAgICAgIGJsb29tWTogMC4zNixcbiAgICAgICAgYmxvb21SYWRpdXM6IDAuMzIsXG4gICAgICAgIG51ZGdlSGludDogJ0xpc3RlbiB0byB0aGUgc29uZ2JpcmRzIG9uIHRoZSBhcmNod2F5IFx1MjAxNCBwaWNrIGEgU291bmQgZGV0YWlsIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2dhcmRfc21lbGwnLFxuICAgICAgICBzZW5zZTogJ3NtZWxsJyxcbiAgICAgICAgdmFndWVXb3JkOiAnZnJlc2ggYWlyJyxcbiAgICAgICAgdGFyZ2V0Q2hpcElkOiAnY2hpcF9nYXJkX3NtZWxsJyxcbiAgICAgICAgYmxvb21YOiAwLjc2LFxuICAgICAgICBibG9vbVk6IDAuNTIsXG4gICAgICAgIGJsb29tUmFkaXVzOiAwLjMyLFxuICAgICAgICBudWRnZUhpbnQ6ICdXaGF0IGZyYWdyYW50IHNjZW50cyByaXNlIGFmdGVyIHNwcmluZyByYWluPyBUcnkgYSBTbWVsbCBkZXRhaWwhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ2FyZF90YXN0ZScsXG4gICAgICAgIHNlbnNlOiAndGFzdGUnLFxuICAgICAgICB2YWd1ZVdvcmQ6ICdncmVhdCBmbGF2b3InLFxuICAgICAgICB0YXJnZXRDaGlwSWQ6ICdjaGlwX2dhcmRfdGFzdGUnLFxuICAgICAgICBibG9vbVg6IDAuMzQsXG4gICAgICAgIGJsb29tWTogMC44MixcbiAgICAgICAgYmxvb21SYWRpdXM6IDAuMjgsXG4gICAgICAgIG51ZGdlSGludDogJ0ltYWdpbmUgdGFzdGluZyBhIHJpcGUgcmVkIHN0cmF3YmVycnkgXHUyMDE0IHBpY2sgYSBUYXN0ZSBkZXRhaWwhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZ2FyZF90b3VjaCcsXG4gICAgICAgIHNlbnNlOiAndG91Y2gnLFxuICAgICAgICB2YWd1ZVdvcmQ6ICd3ZXQgZ3JvdW5kJyxcbiAgICAgICAgdGFyZ2V0Q2hpcElkOiAnY2hpcF9nYXJkX3RvdWNoJyxcbiAgICAgICAgYmxvb21YOiAwLjUyLFxuICAgICAgICBibG9vbVk6IDAuNzYsXG4gICAgICAgIGJsb29tUmFkaXVzOiAwLjM0LFxuICAgICAgICBudWRnZUhpbnQ6ICdIb3cgZG9lcyB0aGUgbW9zc3kgc3RvbmUgcGF0aCBmZWVsPyBQaWNrIGEgVG91Y2ggZGV0YWlsIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY2hpcHM6IFtcbiAgICAgIHsgaWQ6ICdjaGlwX2dhcmRfc21lbGwnLCBsYWJlbDogJ3N3ZWV0IGphc21pbmUgYW5kIGRhbXAgZWFydGgnLCBzZW5zZTogJ3NtZWxsJyB9LFxuICAgICAgeyBpZDogJ2NoaXBfZ2FyZF90YXN0ZScsIGxhYmVsOiAnc3VuLXdhcm1lZCBzdWdhcnkganVpY2UnLCBzZW5zZTogJ3Rhc3RlJyB9LFxuICAgICAgeyBpZDogJ2NoaXBfZ2FyZF90b3VjaCcsIGxhYmVsOiAnY29vbCwgdmVsdmV0eSBkYW1wIG1vc3MnLCBzZW5zZTogJ3RvdWNoJyB9LFxuICAgICAgeyBpZDogJ2NoaXBfZ2FyZF9zaWdodCcsIGxhYmVsOiAndml2aWQgcGV0YWxzIHNwYXJrbGluZyB3aXRoIGRldycsIHNlbnNlOiAnc2lnaHQnIH0sXG4gICAgICB7IGlkOiAnY2hpcF9nYXJkX3NvdW5kJywgbGFiZWw6ICdjaGVlcmZ1bCBtb3JuaW5nIGNoaXJwaW5nJywgc2Vuc2U6ICdzb3VuZCcgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjaGlwX2dhcmRfZGVjb3knLFxuICAgICAgICBsYWJlbDogJ2V4dHJhIG5pY2UnLFxuICAgICAgICBzZW5zZTogJ3RvdWNoJyxcbiAgICAgICAgaXNEZWNveTogdHJ1ZSxcbiAgICAgICAgZGVjb3lIaW50OiAnXCJFeHRyYSBuaWNlXCIgaXMgdmFndWUgYW5kIHRlbGxzIGluc3RlYWQgb2Ygc2hvd2luZyEgQ2hvb3NlIGEgY29uY3JldGUgc2Vuc29yeSBkZXRhaWwuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU0NFTkVfTEVWRUxTLCBTRU5TRV9NRVRBIH0gZnJvbSAnLi4vZGF0YS9zY2VuZXMnO1xuaW1wb3J0IHR5cGUgeyBTY2VuZUxldmVsRGF0YSwgU2Vuc2VUeXBlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQmxvb21CbG9iIHtcbiAgbng6IG51bWJlcjtcbiAgbnk6IG51bWJlcjtcbiAgdGFyZ2V0UmFkaXVzOiBudW1iZXI7XG4gIGN1cnJlbnRSYWRpdXM6IG51bWJlcjtcbiAgc2Vuc2U6IFNlbnNlVHlwZTtcbiAgc2VlZDogbnVtYmVyO1xuICBkb25lOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIG1heEFscGhhOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBraW5kOiAnbW90ZScgfCAnc3BhcmtsZScgfCAnY29uZmV0dGknIHwgJ3NwbGFzaCc7XG4gIHJvdDogbnVtYmVyO1xuICB2Um90OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTb3VuZFJpcHBsZSB7XG4gIG54OiBudW1iZXI7XG4gIG55OiBudW1iZXI7XG4gIGFnZTogbnVtYmVyO1xuICBtYXhBZ2U6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuY29uc3QgUkVWRUFMX1cgPSAxMDI0O1xuY29uc3QgUkVWRUFMX0ggPSA1MTI7XG5cbmV4cG9ydCBjbGFzcyBXYXRlcmNvbG9yU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGN1cnJlbnRMZXZlbDogU2NlbmVMZXZlbERhdGEgPSBTQ0VORV9MRVZFTFNbMF07XG4gIHByaXZhdGUgdW5sb2NrZWRTZW5zZXMgPSBuZXcgU2V0PFNlbnNlVHlwZT4oKTtcbiAgcHJpdmF0ZSBmdWxsQmxvb21BY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc1RpdGxlUHJldmlldyA9IHRydWU7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG5cbiAgLy8gTGF5b3V0IGZyYW1lIG9mIHRoZSB2aXNpYmxlIHBhaW50aW5nIHdpbmRvdyBpbiBjYW52YXMgY29vcmRpbmF0ZXNcbiAgcHJpdmF0ZSBmcmFtZVJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDgwMCwgaDogNDAwIH07XG4gIHByaXZhdGUgaW1nQm91bmRzID0geyB4OiAwLCB5OiAwLCB3OiA4MDAsIGg6IDQwMCB9O1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIHBhcGVyQmFja2Ryb3AhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGJnU2tldGNoITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJnQ29sb3JSZXZlYWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcHJvcFNrZXRjaCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwcm9wQ29sb3IhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdmZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIC8vIER5bmFtaWMgcmV2ZWFsIENhbnZhc1RleHR1cmUgKyBvZmZzY3JlZW4gbWFzayBjYW52YXNcbiAgcHJpdmF0ZSByZXZlYWxUZXghOiBQaGFzZXIuVGV4dHVyZXMuQ2FudmFzVGV4dHVyZTtcbiAgcHJpdmF0ZSBtYXNrQ2FudmFzITogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgbWFza0N0eCE6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBibG9vbUJsb2JzOiBCbG9vbUJsb2JbXSA9IFtdO1xuICBwcml2YXRlIG5lZWRzUmV2ZWFsUmVkcmF3ID0gZmFsc2U7XG5cbiAgLy8gTGl2ZSBzZW5zb3J5IFZGWCBzdGF0ZVxuICBwcml2YXRlIHBhcnRpY2xlczogRmxvYXRpbmdQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgc291bmRSaXBwbGVzOiBTb3VuZFJpcHBsZVtdID0gW107XG4gIHByaXZhdGUgc291bmRQdWxzZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSB0YXN0ZVNwYXJrbGVUaW1lciA9IDA7XG4gIHByaXZhdGUgc2lnaHRNb3RlVGltZXIgPSAwO1xuICBwcml2YXRlIGNvbmZldHRpVGltZXIgPSAwO1xuXG4gIC8vIENhbGxiYWNrc1xuICBwcml2YXRlIG9uUmVhZHlDYWxsYmFjaz86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgd2luZG93UmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdXYXRlcmNvbG9yU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHNldE9uUmVhZHkoY2I6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLm9uUmVhZHlDYWxsYmFjayA9IGNiO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBsdmwgb2YgU0NFTkVfTEVWRUxTKSB7XG4gICAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKGx2bC5iZ0NvbG9yS2V5KSkge1xuICAgICAgICB0aGlzLmxvYWQuaW1hZ2UobHZsLmJnQ29sb3JLZXksIGx2bC5iZ0NvbG9yUGF0aCk7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKGx2bC5iZ1NrZXRjaEtleSkpIHtcbiAgICAgICAgdGhpcy5sb2FkLmltYWdlKGx2bC5iZ1NrZXRjaEtleSwgbHZsLmJnU2tldGNoUGF0aCk7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKGx2bC5wcm9wQ29sb3JLZXkpKSB7XG4gICAgICAgIHRoaXMubG9hZC5pbWFnZShsdmwucHJvcENvbG9yS2V5LCBsdmwucHJvcENvbG9yUGF0aCk7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKGx2bC5wcm9wU2tldGNoS2V5KSkge1xuICAgICAgICB0aGlzLmxvYWQuaW1hZ2UobHZsLnByb3BTa2V0Y2hLZXksIGx2bC5wcm9wU2tldGNoUGF0aCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5zb3VuZFJpcHBsZXMgPSBbXTtcbiAgICB0aGlzLmJsb29tQmxvYnMgPSBbXTtcbiAgICB0aGlzLnVubG9ja2VkU2Vuc2VzLmNsZWFyKCk7XG4gICAgdGhpcy5mdWxsQmxvb21BY3RpdmUgPSBmYWxzZTtcblxuICAgIC8vIFdhcm0gcGFwZXIgYmFja2Ryb3AgYmVoaW5kIGV2ZXJ5dGhpbmdcbiAgICB0aGlzLnBhcGVyQmFja2Ryb3AgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCB0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCwgMHhlZmU2ZDUpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBPZmZzY3JlZW4gbWFzayBjYW52YXMgZm9yIG9yZ2FuaWMgd2F0ZXJjb2xvciBibG9vbSByZXZlYWxcbiAgICB0aGlzLm1hc2tDYW52YXMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdjYW52YXMnKTtcbiAgICB0aGlzLm1hc2tDYW52YXMud2lkdGggPSBSRVZFQUxfVztcbiAgICB0aGlzLm1hc2tDYW52YXMuaGVpZ2h0ID0gUkVWRUFMX0g7XG4gICAgdGhpcy5tYXNrQ3R4ID0gdGhpcy5tYXNrQ2FudmFzLmdldENvbnRleHQoJzJkJykhO1xuXG4gICAgaWYgKHRoaXMudGV4dHVyZXMuZXhpc3RzKCd3YXRlcmNvbG9yX3JldmVhbCcpKSB7XG4gICAgICB0aGlzLnJldmVhbFRleCA9IHRoaXMudGV4dHVyZXMuZ2V0KCd3YXRlcmNvbG9yX3JldmVhbCcpIGFzIFBoYXNlci5UZXh0dXJlcy5DYW52YXNUZXh0dXJlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJldmVhbFRleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCd3YXRlcmNvbG9yX3JldmVhbCcsIFJFVkVBTF9XLCBSRVZFQUxfSCkhO1xuICAgIH1cblxuICAgIC8vIFNjZW5lIGxheWVyc1xuICAgIHRoaXMuYmdTa2V0Y2ggPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCB0aGlzLmN1cnJlbnRMZXZlbC5iZ1NrZXRjaEtleSkuc2V0RGVwdGgoMSk7XG4gICAgdGhpcy5iZ0NvbG9yUmV2ZWFsID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3dhdGVyY29sb3JfcmV2ZWFsJykuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5wcm9wU2tldGNoID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgdGhpcy5jdXJyZW50TGV2ZWwucHJvcFNrZXRjaEtleSkuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5wcm9wQ29sb3IgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCB0aGlzLmN1cnJlbnRMZXZlbC5wcm9wQ29sb3JLZXkpLnNldERlcHRoKDQpLnNldEFscGhhKDApO1xuXG4gICAgLy8gVkZYIG92ZXJsYXkgZ3JhcGhpY3MgKHN0ZWFtIHJpYmJvbnMsIHNvdW5kIHJpcHBsZXMsIGdvbGRlbiByYXlzLCBzcGFya2xlcywgaW5rIHNwbGFzaGVzKVxuICAgIHRoaXMudmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcblxuICAgIC8vIFRpdGxlIHByZXZpZXc6IGdlbnRseSBibG9vbSBhIHdhcm0gcHJldmlldyBvZiBTY2VuZSAxXG4gICAgdGhpcy5sb2FkU2NlbmVMZXZlbChTQ0VORV9MRVZFTFNbMF0sIHRydWUpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy5zeW5jTGF5b3V0KCk7XG4gICAgdGhpcy53aW5kb3dSZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy5zeW5jTGF5b3V0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy53aW5kb3dSZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICBpZiAodGhpcy53aW5kb3dSZXNpemVIYW5kbGVyKSB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy53aW5kb3dSZXNpemVIYW5kbGVyKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3luY0xheW91dCgpO1xuICAgIHRoaXMub25SZWFkeUNhbGxiYWNrPy4oKTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkU2NlbmVMZXZlbChsZXZlbDogU2NlbmVMZXZlbERhdGEsIHRpdGxlUHJldmlldyA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50TGV2ZWwgPSBsZXZlbDtcbiAgICB0aGlzLmlzVGl0bGVQcmV2aWV3ID0gdGl0bGVQcmV2aWV3O1xuICAgIHRoaXMudW5sb2NrZWRTZW5zZXMuY2xlYXIoKTtcbiAgICB0aGlzLmZ1bGxCbG9vbUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYmxvb21CbG9icyA9IFtdO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5zb3VuZFJpcHBsZXMgPSBbXTtcblxuICAgIHRoaXMuYmdTa2V0Y2guc2V0VGV4dHVyZShsZXZlbC5iZ1NrZXRjaEtleSk7XG4gICAgdGhpcy5wcm9wU2tldGNoLnNldFRleHR1cmUobGV2ZWwucHJvcFNrZXRjaEtleSk7XG4gICAgdGhpcy5wcm9wQ29sb3Iuc2V0VGV4dHVyZShsZXZlbC5wcm9wQ29sb3JLZXkpO1xuXG4gICAgdGhpcy5tYXNrQ3R4LmNsZWFyUmVjdCgwLCAwLCBSRVZFQUxfVywgUkVWRUFMX0gpO1xuICAgIHRoaXMucmV2ZWFsVGV4LmNsZWFyKCk7XG5cbiAgICBpZiAodGl0bGVQcmV2aWV3KSB7XG4gICAgICAvLyBTb2Z0IGludml0aW5nIHByZXZpZXcgYmxvb20gaW4gdGhlIGNlbnRlciBmb3IgdGhlIHRpdGxlIHNjcmVlblxuICAgICAgdGhpcy5wcm9wQ29sb3Iuc2V0QWxwaGEoMC44NSk7XG4gICAgICB0aGlzLmJsb29tQmxvYnMucHVzaCh7XG4gICAgICAgIG54OiAwLjUsXG4gICAgICAgIG55OiAwLjUyLFxuICAgICAgICB0YXJnZXRSYWRpdXM6IDAuNDQsXG4gICAgICAgIGN1cnJlbnRSYWRpdXM6IDAuMDYsXG4gICAgICAgIHNlbnNlOiAnc2lnaHQnLFxuICAgICAgICBzZWVkOiAxLjIsXG4gICAgICAgIGRvbmU6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgICB0aGlzLnVubG9ja2VkU2Vuc2VzLmFkZCgnc2lnaHQnKTtcbiAgICAgIHRoaXMudW5sb2NrZWRTZW5zZXMuYWRkKCdzbWVsbCcpO1xuICAgICAgdGhpcy5uZWVkc1JldmVhbFJlZHJhdyA9IHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucHJvcENvbG9yLnNldEFscGhhKDApO1xuICAgICAgdGhpcy5yZXZlYWxUZXgucmVmcmVzaCgpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0xheW91dCgpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJTZW5zZUJsb29tKHNlbnNlOiBTZW5zZVR5cGUsIG54OiBudW1iZXIsIG55OiBudW1iZXIsIHJhZGl1czogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tlZFNlbnNlcy5hZGQoc2Vuc2UpO1xuICAgIHRoaXMuYmxvb21CbG9icy5wdXNoKHtcbiAgICAgIG54LFxuICAgICAgbnksXG4gICAgICB0YXJnZXRSYWRpdXM6IHJhZGl1cyxcbiAgICAgIGN1cnJlbnRSYWRpdXM6IDAuMDIsXG4gICAgICBzZW5zZSxcbiAgICAgIHNlZWQ6IHRoaXMuYmxvb21CbG9icy5sZW5ndGggKiAxLjkgKyAwLjcsXG4gICAgICBkb25lOiBmYWxzZSxcbiAgICB9KTtcbiAgICB0aGlzLm5lZWRzUmV2ZWFsUmVkcmF3ID0gdHJ1ZTtcblxuICAgIC8vIFJldmVhbCBmb2NhbCBwcm9wIGNvbG9yIHByb2dyZXNzaXZlbHkgJiBwb3AgaXRcbiAgICBjb25zdCB0YXJnZXRBbHBoYSA9IE1hdGgubWluKDEsIDAuMjUgKyB0aGlzLnVubG9ja2VkU2Vuc2VzLnNpemUgKiAwLjE5KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5wcm9wQ29sb3IsXG4gICAgICBhbHBoYTogdGFyZ2V0QWxwaGEsXG4gICAgICBkdXJhdGlvbjogNTIwLFxuICAgICAgZWFzZTogJ1NpbmUuZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICBjb25zdCBiYXNlU2NhbGUgPSB0aGlzLnByb3BTa2V0Y2guc2NhbGVYO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBbdGhpcy5wcm9wU2tldGNoLCB0aGlzLnByb3BDb2xvcl0sXG4gICAgICBzY2FsZVg6IGJhc2VTY2FsZSAqIDEuMDcsXG4gICAgICBzY2FsZVk6IGJhc2VTY2FsZSAqIDEuMDcsXG4gICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgLy8gQnVyc3Qgc2Vuc29yeSBwYXJ0aWNsZXMgcmlnaHQgYXQgdGhlIGJsb29tIGNlbnRlclxuICAgIGNvbnN0IHB4ID0gdGhpcy5pbWdCb3VuZHMueCArIG54ICogdGhpcy5pbWdCb3VuZHMudztcbiAgICBjb25zdCBweSA9IHRoaXMuaW1nQm91bmRzLnkgKyBueSAqIHRoaXMuaW1nQm91bmRzLmg7XG4gICAgY29uc3QgY29sb3IgPSBTRU5TRV9NRVRBW3NlbnNlXS5jb2xvckludDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gMTYgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjM1O1xuICAgICAgY29uc3Qgc3BkID0gMjggKyBNYXRoLnJhbmRvbSgpICogNzI7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogcHgsXG4gICAgICAgIHk6IHB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgLSAxMixcbiAgICAgICAgc2l6ZTogMy41ICsgTWF0aC5yYW5kb20oKSAqIDUuNSxcbiAgICAgICAgYWxwaGE6IDAuOSxcbiAgICAgICAgbWF4QWxwaGE6IDAuOSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC43NSArIE1hdGgucmFuZG9tKCkgKiAwLjU1LFxuICAgICAgICBjb2xvcixcbiAgICAgICAga2luZDogc2Vuc2UgPT09ICd0YXN0ZScgPyAnc3BhcmtsZScgOiAnbW90ZScsXG4gICAgICAgIHJvdDogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB2Um90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgaWYgKHNlbnNlID09PSAnc291bmQnKSB7XG4gICAgICB0aGlzLnNvdW5kUmlwcGxlcy5wdXNoKHsgbngsIG55LCBhZ2U6IDAsIG1heEFnZTogMS41LCBjb2xvciB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckZ1bGxCbG9vbSgpOiB2b2lkIHtcbiAgICB0aGlzLmZ1bGxCbG9vbUFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5ibG9vbUJsb2JzLnB1c2goe1xuICAgICAgbng6IDAuNSxcbiAgICAgIG55OiAwLjUsXG4gICAgICB0YXJnZXRSYWRpdXM6IDAuOTIsXG4gICAgICBjdXJyZW50UmFkaXVzOiAwLjEsXG4gICAgICBzZW5zZTogJ3NpZ2h0JyxcbiAgICAgIHNlZWQ6IDQuMixcbiAgICAgIGRvbmU6IGZhbHNlLFxuICAgIH0pO1xuICAgIHRoaXMubmVlZHNSZXZlYWxSZWRyYXcgPSB0cnVlO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMucHJvcENvbG9yLFxuICAgICAgYWxwaGE6IDEsXG4gICAgICBkdXJhdGlvbjogNjAwLFxuICAgICAgZWFzZTogJ1NpbmUuZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICAvLyBDZWxlYnJhdGlvbiBjb25mZXR0aSBidXJzdCBhY3Jvc3MgdGhlIHBhaW50aW5nXG4gICAgY29uc3QgcGFsZXR0ZSA9IFsweGU1YTg0YiwgMHg1YmEwZDgsIDB4YTc3N2UzLCAweGU4NzM2NiwgMHg0OWIzYTUsIDB4ZmZmM2M0XTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM2OyBpKyspIHtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiB0aGlzLmZyYW1lUmVjdC54ICsgTWF0aC5yYW5kb20oKSAqIHRoaXMuZnJhbWVSZWN0LncsXG4gICAgICAgIHk6IHRoaXMuZnJhbWVSZWN0LnkgKyB0aGlzLmZyYW1lUmVjdC5oICogKDAuMSArIE1hdGgucmFuZG9tKCkgKiAwLjQpLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNzUsXG4gICAgICAgIHZ5OiAtNDAgLSBNYXRoLnJhbmRvbSgpICogNTUsXG4gICAgICAgIHNpemU6IDUgKyBNYXRoLnJhbmRvbSgpICogNSxcbiAgICAgICAgYWxwaGE6IDAuOTUsXG4gICAgICAgIG1heEFscGhhOiAwLjk1LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAxLjYgKyBNYXRoLnJhbmRvbSgpICogMS4xLFxuICAgICAgICBjb2xvcjogcGFsZXR0ZVtpICUgcGFsZXR0ZS5sZW5ndGhdLFxuICAgICAgICBraW5kOiAnY29uZmV0dGknLFxuICAgICAgICByb3Q6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgdlJvdDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VySW5rU3BsYXNoKCk6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gdGhpcy5mcmFtZVJlY3QueCArIHRoaXMuZnJhbWVSZWN0LncgKiAoMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjMpO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5mcmFtZVJlY3QueSArIHRoaXMuZnJhbWVSZWN0LmggKiAoMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjI1KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDI1ICsgTWF0aC5yYW5kb20oKSAqIDY1O1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IGN4LFxuICAgICAgICB5OiBjeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBzaXplOiAzICsgTWF0aC5yYW5kb20oKSAqIDUsXG4gICAgICAgIGFscGhhOiAwLjcyLFxuICAgICAgICBtYXhBbHBoYTogMC43MixcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjMsXG4gICAgICAgIGNvbG9yOiAweDVkNGIzYyxcbiAgICAgICAga2luZDogJ3NwbGFzaCcsXG4gICAgICAgIHJvdDogMCxcbiAgICAgICAgdlJvdDogMCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzeW5jTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBpZiAoIXRoaXMucGFwZXJCYWNrZHJvcCkgcmV0dXJuO1xuXG4gICAgdGhpcy5wYXBlckJhY2tkcm9wLnNldFNpemUodywgaCk7XG5cbiAgICBpZiAodGhpcy5pc1RpdGxlUHJldmlldykge1xuICAgICAgdGhpcy5mcmFtZVJlY3QgPSB7IHg6IDAsIHk6IDAsIHcsIGggfTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FudmFzLXdpbmRvdycpO1xuICAgICAgY29uc3QgcmVjdCA9IGVsPy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGlmIChyZWN0ICYmIHJlY3Qud2lkdGggPiA0MCAmJiByZWN0LmhlaWdodCA+IDQwKSB7XG4gICAgICAgIHRoaXMuZnJhbWVSZWN0ID0ge1xuICAgICAgICAgIHg6IHJlY3QubGVmdCxcbiAgICAgICAgICB5OiByZWN0LnRvcCxcbiAgICAgICAgICB3OiByZWN0LndpZHRoLFxuICAgICAgICAgIGg6IHJlY3QuaGVpZ2h0LFxuICAgICAgICB9O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5mcmFtZVJlY3QgPSB7IHg6IDEyLCB5OiA1OCwgdzogTWF0aC5tYXgoMjAwLCB3IC0gMjQpLCBoOiBNYXRoLm1heCgxNjAsIGggKiAwLjQ4KSB9O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENvdmVyLWZpdCB0aGUgMjoxIHBhaW50aW5nIGluc2lkZSBmcmFtZVJlY3Qgc28gdGhlcmUgYXJlIG5ldmVyIGVtcHR5IGJhcnNcbiAgICBjb25zdCBzcmNBc3BlY3QgPSAyLjA7XG4gICAgY29uc3QgZHN0QXNwZWN0ID0gdGhpcy5mcmFtZVJlY3QudyAvIE1hdGgubWF4KDEsIHRoaXMuZnJhbWVSZWN0LmgpO1xuICAgIGxldCBkcmF3VzogbnVtYmVyO1xuICAgIGxldCBkcmF3SDogbnVtYmVyO1xuICAgIGlmIChkc3RBc3BlY3QgPiBzcmNBc3BlY3QpIHtcbiAgICAgIGRyYXdXID0gdGhpcy5mcmFtZVJlY3QudztcbiAgICAgIGRyYXdIID0gZHJhd1cgLyBzcmNBc3BlY3Q7XG4gICAgfSBlbHNlIHtcbiAgICAgIGRyYXdIID0gdGhpcy5mcmFtZVJlY3QuaDtcbiAgICAgIGRyYXdXID0gZHJhd0ggKiBzcmNBc3BlY3Q7XG4gICAgfVxuXG4gICAgY29uc3QgY3ggPSB0aGlzLmZyYW1lUmVjdC54ICsgdGhpcy5mcmFtZVJlY3QudyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMuZnJhbWVSZWN0LnkgKyB0aGlzLmZyYW1lUmVjdC5oICogMC41O1xuXG4gICAgdGhpcy5pbWdCb3VuZHMgPSB7XG4gICAgICB4OiBjeCAtIGRyYXdXICogMC41LFxuICAgICAgeTogY3kgLSBkcmF3SCAqIDAuNSxcbiAgICAgIHc6IGRyYXdXLFxuICAgICAgaDogZHJhd0gsXG4gICAgfTtcblxuICAgIHRoaXMuYmdTa2V0Y2guc2V0UG9zaXRpb24oY3gsIGN5KS5zZXREaXNwbGF5U2l6ZShkcmF3VywgZHJhd0gpO1xuICAgIHRoaXMuYmdDb2xvclJldmVhbC5zZXRQb3NpdGlvbihjeCwgY3kpLnNldERpc3BsYXlTaXplKGRyYXdXLCBkcmF3SCk7XG5cbiAgICAvLyBDcm9wIGltYWdlcyBjbGVhbmx5IHRvIGZyYW1lUmVjdCBzbyB0aGV5IG5ldmVyIGJsZWVkIHVuZGVyIHRoZSB3cml0aW5nIGRlc2tcbiAgICBjb25zdCBjcm9wTGVmdCA9IE1hdGgubWF4KDAsICh0aGlzLmZyYW1lUmVjdC54IC0gdGhpcy5pbWdCb3VuZHMueCkgLyBkcmF3Vyk7XG4gICAgY29uc3QgY3JvcFJpZ2h0ID0gTWF0aC5tYXgoMCwgKHRoaXMuaW1nQm91bmRzLnggKyBkcmF3VyAtICh0aGlzLmZyYW1lUmVjdC54ICsgdGhpcy5mcmFtZVJlY3QudykpIC8gZHJhd1cpO1xuICAgIGNvbnN0IGNyb3BUb3AgPSBNYXRoLm1heCgwLCAodGhpcy5mcmFtZVJlY3QueSAtIHRoaXMuaW1nQm91bmRzLnkpIC8gZHJhd0gpO1xuICAgIGNvbnN0IGNyb3BCb3R0b20gPSBNYXRoLm1heCgwLCAodGhpcy5pbWdCb3VuZHMueSArIGRyYXdIIC0gKHRoaXMuZnJhbWVSZWN0LnkgKyB0aGlzLmZyYW1lUmVjdC5oKSkgLyBkcmF3SCk7XG5cbiAgICBjb25zdCBiZ1NyY1cgPSAyMDQ4O1xuICAgIGNvbnN0IGJnU3JjSCA9IDEwMjQ7XG4gICAgdGhpcy5iZ1NrZXRjaC5zZXRDcm9wKFxuICAgICAgY3JvcExlZnQgKiBiZ1NyY1csXG4gICAgICBjcm9wVG9wICogYmdTcmNILFxuICAgICAgKDEgLSBjcm9wTGVmdCAtIGNyb3BSaWdodCkgKiBiZ1NyY1csXG4gICAgICAoMSAtIGNyb3BUb3AgLSBjcm9wQm90dG9tKSAqIGJnU3JjSFxuICAgICk7XG4gICAgdGhpcy5iZ0NvbG9yUmV2ZWFsLnNldENyb3AoXG4gICAgICBjcm9wTGVmdCAqIFJFVkVBTF9XLFxuICAgICAgY3JvcFRvcCAqIFJFVkVBTF9ILFxuICAgICAgKDEgLSBjcm9wTGVmdCAtIGNyb3BSaWdodCkgKiBSRVZFQUxfVyxcbiAgICAgICgxIC0gY3JvcFRvcCAtIGNyb3BCb3R0b20pICogUkVWRUFMX0hcbiAgICApO1xuXG4gICAgLy8gUG9zaXRpb24gZm9jYWwgcHJvcCByZWxhdGl2ZSB0byB2aXNpYmxlIGZyYW1lUmVjdCBzbyBpdCBpcyBhbHdheXMgY2VudGVyZWQgbmljZWx5XG4gICAgY29uc3QgcCA9IHRoaXMuY3VycmVudExldmVsLnByb3BQbGFjZW1lbnQ7XG4gICAgY29uc3QgcHJvcFggPSB0aGlzLmZyYW1lUmVjdC54ICsgcC54ICogdGhpcy5mcmFtZVJlY3QudztcbiAgICBjb25zdCBwcm9wWSA9IHRoaXMuZnJhbWVSZWN0LnkgKyBwLnkgKiB0aGlzLmZyYW1lUmVjdC5oO1xuICAgIGNvbnN0IHByb3BTaXplID0gTWF0aC5taW4odGhpcy5mcmFtZVJlY3QudyAqIDAuNDIsIHRoaXMuZnJhbWVSZWN0LmggKiBwLmhlaWdodFJhdGlvKTtcbiAgICBjb25zdCBwcm9wU2NhbGUgPSBwcm9wU2l6ZSAvIDUxMjtcblxuICAgIHRoaXMucHJvcFNrZXRjaC5zZXRQb3NpdGlvbihwcm9wWCwgcHJvcFkpLnNldFNjYWxlKHByb3BTY2FsZSk7XG4gICAgdGhpcy5wcm9wQ29sb3Iuc2V0UG9zaXRpb24ocHJvcFgsIHByb3BZKS5zZXRTY2FsZShwcm9wU2NhbGUpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4wNSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGNsYW1wZWREdDtcblxuICAgIC8vIDEuIEV4cGFuZCBhY3RpdmUgd2F0ZXJjb2xvciBibG9vbSBibG9ic1xuICAgIGxldCBhbnlFeHBhbmRpbmcgPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IGJsb2Igb2YgdGhpcy5ibG9vbUJsb2JzKSB7XG4gICAgICBpZiAoIWJsb2IuZG9uZSkge1xuICAgICAgICBjb25zdCBzcGVlZCA9IHRoaXMuZnVsbEJsb29tQWN0aXZlID8gMC42NSA6IDAuNDI7XG4gICAgICAgIGJsb2IuY3VycmVudFJhZGl1cyArPSAoYmxvYi50YXJnZXRSYWRpdXMgLSBibG9iLmN1cnJlbnRSYWRpdXMpICogTWF0aC5taW4oMSwgY2xhbXBlZER0ICogNC41KSArIHNwZWVkICogY2xhbXBlZER0ICogMC4xODtcbiAgICAgICAgaWYgKGJsb2IuY3VycmVudFJhZGl1cyA+PSBibG9iLnRhcmdldFJhZGl1cyAtIDAuMDA0KSB7XG4gICAgICAgICAgYmxvYi5jdXJyZW50UmFkaXVzID0gYmxvYi50YXJnZXRSYWRpdXM7XG4gICAgICAgICAgYmxvYi5kb25lID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICBhbnlFeHBhbmRpbmcgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChhbnlFeHBhbmRpbmcgfHwgdGhpcy5uZWVkc1JldmVhbFJlZHJhdykge1xuICAgICAgdGhpcy5yZWRyYXdXYXRlcmNvbG9yUmV2ZWFsKCk7XG4gICAgICB0aGlzLm5lZWRzUmV2ZWFsUmVkcmF3ID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gMi4gU3VidGxlIGxpdmluZyBicmVhdGggb24gdGhlIGZvY2FsIHByb3Agb25jZSBjb2xvciBzdGFydHMgYmxvb21pbmdcbiAgICBpZiAodGhpcy5wcm9wQ29sb3IgJiYgdGhpcy51bmxvY2tlZFNlbnNlcy5zaXplID4gMCkge1xuICAgICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi4yKSAqIDEuNjtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRMZXZlbC5wcm9wUGxhY2VtZW50O1xuICAgICAgY29uc3QgYmFzZVkgPSB0aGlzLmZyYW1lUmVjdC55ICsgcC55ICogdGhpcy5mcmFtZVJlY3QuaDtcbiAgICAgIHRoaXMucHJvcFNrZXRjaC55ID0gYmFzZVkgKyBib2I7XG4gICAgICB0aGlzLnByb3BDb2xvci55ID0gYmFzZVkgKyBib2I7XG4gICAgfVxuXG4gICAgLy8gMy4gRW1pdCBjb250aW51b3VzIHNlbnNvcnkgVkZYIGZvciB1bmxvY2tlZCBzZW5zZXNcbiAgICBpZiAodGhpcy51bmxvY2tlZFNlbnNlcy5oYXMoJ3NpZ2h0JykpIHtcbiAgICAgIHRoaXMuc2lnaHRNb3RlVGltZXIgKz0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMuc2lnaHRNb3RlVGltZXIgPiAwLjM1ICYmIHRoaXMucGFydGljbGVzLmxlbmd0aCA8IDkwKSB7XG4gICAgICAgIHRoaXMuc2lnaHRNb3RlVGltZXIgPSAwO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiB0aGlzLmZyYW1lUmVjdC54ICsgTWF0aC5yYW5kb20oKSAqIHRoaXMuZnJhbWVSZWN0LncsXG4gICAgICAgICAgeTogdGhpcy5mcmFtZVJlY3QueSArIE1hdGgucmFuZG9tKCkgKiB0aGlzLmZyYW1lUmVjdC5oICogMC44NSxcbiAgICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICAgICAgdnk6IC0xMCAtIE1hdGgucmFuZG9tKCkgKiAxNCxcbiAgICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMy41LFxuICAgICAgICAgIGFscGhhOiAwLFxuICAgICAgICAgIG1heEFscGhhOiAwLjY1LFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMi40ICsgTWF0aC5yYW5kb20oKSAqIDEuNCxcbiAgICAgICAgICBjb2xvcjogMHhmZmU0OWMsXG4gICAgICAgICAga2luZDogJ21vdGUnLFxuICAgICAgICAgIHJvdDogMCxcbiAgICAgICAgICB2Um90OiAwLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy51bmxvY2tlZFNlbnNlcy5oYXMoJ3NvdW5kJykpIHtcbiAgICAgIHRoaXMuc291bmRQdWxzZVRpbWVyICs9IGNsYW1wZWREdDtcbiAgICAgIGlmICh0aGlzLnNvdW5kUHVsc2VUaW1lciA+IDEuMzUpIHtcbiAgICAgICAgdGhpcy5zb3VuZFB1bHNlVGltZXIgPSAwO1xuICAgICAgICBjb25zdCBzb3VuZFNsb3QgPSB0aGlzLmN1cnJlbnRMZXZlbC5zbG90cy5maW5kKChzKSA9PiBzLnNlbnNlID09PSAnc291bmQnKTtcbiAgICAgICAgdGhpcy5zb3VuZFJpcHBsZXMucHVzaCh7XG4gICAgICAgICAgbng6IHNvdW5kU2xvdCA/IHNvdW5kU2xvdC5ibG9vbVggOiAwLjQ1LFxuICAgICAgICAgIG55OiBzb3VuZFNsb3QgPyBzb3VuZFNsb3QuYmxvb21ZIDogMC41NSxcbiAgICAgICAgICBhZ2U6IDAsXG4gICAgICAgICAgbWF4QWdlOiAxLjYsXG4gICAgICAgICAgY29sb3I6IFNFTlNFX01FVEEuc291bmQuY29sb3JJbnQsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnVubG9ja2VkU2Vuc2VzLmhhcygndGFzdGUnKSkge1xuICAgICAgdGhpcy50YXN0ZVNwYXJrbGVUaW1lciArPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy50YXN0ZVNwYXJrbGVUaW1lciA+IDAuMjggJiYgdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIDwgOTUpIHtcbiAgICAgICAgdGhpcy50YXN0ZVNwYXJrbGVUaW1lciA9IDA7XG4gICAgICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRMZXZlbC5wcm9wUGxhY2VtZW50O1xuICAgICAgICBjb25zdCBjeCA9IHRoaXMuZnJhbWVSZWN0LnggKyBwLnggKiB0aGlzLmZyYW1lUmVjdC53O1xuICAgICAgICBjb25zdCBjeSA9IHRoaXMuZnJhbWVSZWN0LnkgKyBwLnkgKiB0aGlzLmZyYW1lUmVjdC5oO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHRoaXMuZnJhbWVSZWN0LncgKiAwLjIyLFxuICAgICAgICAgIHk6IGN5ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogdGhpcy5mcmFtZVJlY3QuaCAqIDAuMjIsXG4gICAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE4LFxuICAgICAgICAgIHZ5OiAtMTggLSBNYXRoLnJhbmRvbSgpICogMjAsXG4gICAgICAgICAgc2l6ZTogNCArIE1hdGgucmFuZG9tKCkgKiA0LFxuICAgICAgICAgIGFscGhhOiAwLFxuICAgICAgICAgIG1heEFscGhhOiAwLjksXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAxLjEgKyBNYXRoLnJhbmRvbSgpICogMC42LFxuICAgICAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpID4gMC40NSA/IDB4ZjI3ZDYzIDogMHhmZmQ1NmIsXG4gICAgICAgICAga2luZDogJ3NwYXJrbGUnLFxuICAgICAgICAgIHJvdDogTWF0aC5yYW5kb20oKSAqIE1hdGguUEksXG4gICAgICAgICAgdlJvdDogMS44LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5mdWxsQmxvb21BY3RpdmUpIHtcbiAgICAgIHRoaXMuY29uZmV0dGlUaW1lciArPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy5jb25mZXR0aVRpbWVyID4gMC4yMiAmJiB0aGlzLnBhcnRpY2xlcy5sZW5ndGggPCAxMTApIHtcbiAgICAgICAgdGhpcy5jb25mZXR0aVRpbWVyID0gMDtcbiAgICAgICAgY29uc3QgcGFsZXR0ZSA9IFsweGU1YTg0YiwgMHg1YmEwZDgsIDB4YTc3N2UzLCAweGU4NzM2NiwgMHg0OWIzYTVdO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiB0aGlzLmZyYW1lUmVjdC54ICsgTWF0aC5yYW5kb20oKSAqIHRoaXMuZnJhbWVSZWN0LncsXG4gICAgICAgICAgeTogdGhpcy5mcmFtZVJlY3QueSAtIDYsXG4gICAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI2LFxuICAgICAgICAgIHZ5OiAyNCArIE1hdGgucmFuZG9tKCkgKiAyOCxcbiAgICAgICAgICBzaXplOiA0ICsgTWF0aC5yYW5kb20oKSAqIDQsXG4gICAgICAgICAgYWxwaGE6IDAuODUsXG4gICAgICAgICAgbWF4QWxwaGE6IDAuODUsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAzLjAsXG4gICAgICAgICAgY29sb3I6IHBhbGV0dGVbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcGFsZXR0ZS5sZW5ndGgpXSxcbiAgICAgICAgICBraW5kOiAnY29uZmV0dGknLFxuICAgICAgICAgIHJvdDogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICAgIHZSb3Q6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDMsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFVwZGF0ZSByaXBwbGVzICYgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc291bmRSaXBwbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICB0aGlzLnNvdW5kUmlwcGxlc1tpXS5hZ2UgKz0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMuc291bmRSaXBwbGVzW2ldLmFnZSA+PSB0aGlzLnNvdW5kUmlwcGxlc1tpXS5tYXhBZ2UpIHtcbiAgICAgICAgdGhpcy5zb3VuZFJpcHBsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcHQgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHB0LmxpZmUgKz0gY2xhbXBlZER0O1xuICAgICAgaWYgKHB0LmxpZmUgPj0gcHQubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcHQueCArPSBwdC52eCAqIGNsYW1wZWREdDtcbiAgICAgIHB0LnkgKz0gcHQudnkgKiBjbGFtcGVkRHQ7XG4gICAgICBpZiAocHQua2luZCA9PT0gJ2NvbmZldHRpJykge1xuICAgICAgICBwdC52eSArPSAyOCAqIGNsYW1wZWREdDtcbiAgICAgICAgcHQudnggKz0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMyArIGkpICogMTQgKiBjbGFtcGVkRHQ7XG4gICAgICB9IGVsc2UgaWYgKHB0LmtpbmQgPT09ICdzcGxhc2gnKSB7XG4gICAgICAgIHB0LnZ4ICo9IDAuOTQ7XG4gICAgICAgIHB0LnZ5ICo9IDAuOTQ7XG4gICAgICB9XG4gICAgICBwdC5yb3QgKz0gcHQudlJvdCAqIGNsYW1wZWREdDtcbiAgICAgIGNvbnN0IHQgPSBwdC5saWZlIC8gcHQubWF4TGlmZTtcbiAgICAgIHB0LmFscGhhID0gdCA8IDAuMiA/ICh0IC8gMC4yKSAqIHB0Lm1heEFscGhhIDogKDEgLSAodCAtIDAuMikgLyAwLjgpICogcHQubWF4QWxwaGE7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3U2Vuc29yeVZmeCgpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkZWx0YSAvIDEwMDApO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdXYXRlcmNvbG9yUmV2ZWFsKCk6IHZvaWQge1xuICAgIGNvbnN0IHNyY1RleCA9IHRoaXMudGV4dHVyZXMuZ2V0KHRoaXMuY3VycmVudExldmVsLmJnQ29sb3JLZXkpO1xuICAgIGNvbnN0IHNyY0ltZyA9IHNyY1RleD8uZ2V0U291cmNlSW1hZ2UoKSBhcyBIVE1MSW1hZ2VFbGVtZW50IHwgSFRNTENhbnZhc0VsZW1lbnQgfCB1bmRlZmluZWQ7XG4gICAgaWYgKCFzcmNJbWcpIHJldHVybjtcblxuICAgIC8vIDEuIFBhaW50IHNvZnQgbXVsdGktbG9iZWQgd2F0ZXJjb2xvciBtYXNrXG4gICAgY29uc3QgbWN0eCA9IHRoaXMubWFza0N0eDtcbiAgICBtY3R4LmNsZWFyUmVjdCgwLCAwLCBSRVZFQUxfVywgUkVWRUFMX0gpO1xuXG4gICAgZm9yIChjb25zdCBibG9iIG9mIHRoaXMuYmxvb21CbG9icykge1xuICAgICAgY29uc3QgY3ggPSBibG9iLm54ICogUkVWRUFMX1c7XG4gICAgICBjb25zdCBjeSA9IGJsb2IubnkgKiBSRVZFQUxfSDtcbiAgICAgIGNvbnN0IHIgPSBNYXRoLm1heCg4LCBibG9iLmN1cnJlbnRSYWRpdXMgKiBSRVZFQUxfVyk7XG5cbiAgICAgIC8vIENvcmUgc29mdCB3YXRlcmNvbG9yIHdhc2ggKyA0IG9yZ2FuaWMgcGlnbWVudCBsb2Jlc1xuICAgICAgY29uc3QgbG9iZXMgPSBbXG4gICAgICAgIHsgb3g6IDAsIG95OiAwLCBzOiAxLjAgfSxcbiAgICAgICAgeyBveDogTWF0aC5jb3MoYmxvYi5zZWVkKSAqIHIgKiAwLjIyLCBveTogTWF0aC5zaW4oYmxvYi5zZWVkKSAqIHIgKiAwLjE4LCBzOiAwLjc4IH0sXG4gICAgICAgIHsgb3g6IE1hdGguY29zKGJsb2Iuc2VlZCArIDIuMSkgKiByICogMC4yNCwgb3k6IE1hdGguc2luKGJsb2Iuc2VlZCArIDIuMSkgKiByICogMC4yLCBzOiAwLjcyIH0sXG4gICAgICAgIHsgb3g6IE1hdGguY29zKGJsb2Iuc2VlZCArIDQuMikgKiByICogMC4yLCBveTogTWF0aC5zaW4oYmxvYi5zZWVkICsgNC4yKSAqIHIgKiAwLjIyLCBzOiAwLjc1IH0sXG4gICAgICBdO1xuXG4gICAgICBmb3IgKGNvbnN0IGwgb2YgbG9iZXMpIHtcbiAgICAgICAgY29uc3QgbHggPSBjeCArIGwub3g7XG4gICAgICAgIGNvbnN0IGx5ID0gY3kgKyBsLm95O1xuICAgICAgICBjb25zdCBsciA9IHIgKiBsLnM7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBtY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGx4LCBseSwgbHIgKiAwLjE1LCBseCwgbHksIGxyKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LDI1NSwyNTUsMSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC42OCwgJ3JnYmEoMjU1LDI1NSwyNTUsMC45MiknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC44OCwgJ3JnYmEoMjU1LDI1NSwyNTUsMC40NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LDI1NSwyNTUsMCknKTtcbiAgICAgICAgbWN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBtY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBtY3R4LmFyYyhseCwgbHksIGxyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIG1jdHguZmlsbCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIENvbXBvc2l0ZSBmdWxsLWNvbG9yIHBhaW50aW5nIHRocm91Z2ggdGhlIHdhdGVyY29sb3IgbWFza1xuICAgIGNvbnN0IGN0eCA9IHRoaXMucmV2ZWFsVGV4LmdldENvbnRleHQoKTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgUkVWRUFMX1csIFJFVkVBTF9IKTtcbiAgICBjdHguZHJhd0ltYWdlKHRoaXMubWFza0NhbnZhcywgMCwgMCk7XG4gICAgY3R4Lmdsb2JhbENvbXBvc2l0ZU9wZXJhdGlvbiA9ICdzb3VyY2UtaW4nO1xuICAgIGN0eC5kcmF3SW1hZ2Uoc3JjSW1nLCAwLCAwLCBSRVZFQUxfVywgUkVWRUFMX0gpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgdGhpcy5yZXZlYWxUZXgucmVmcmVzaCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2Vuc29yeVZmeCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy52ZnhHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgZnggPSB0aGlzLmZyYW1lUmVjdC54O1xuICAgIGNvbnN0IGZ5ID0gdGhpcy5mcmFtZVJlY3QueTtcbiAgICBjb25zdCBmdyA9IHRoaXMuZnJhbWVSZWN0Lnc7XG4gICAgY29uc3QgZmggPSB0aGlzLmZyYW1lUmVjdC5oO1xuXG4gICAgLy8gMS4gU0lHSFQ6IFNvZnQgd2FybSBzdW5saXQgd2F0ZXJjb2xvciByYXlzXG4gICAgaWYgKHRoaXMudW5sb2NrZWRTZW5zZXMuaGFzKCdzaWdodCcpKSB7XG4gICAgICBjb25zdCBzd2F5ID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC45KSAqIDE0O1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmU2YTMsIDAuMTEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjQpICogMC4wMyk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oZnggKyBmdyAqIDAuNjIsIGZ5KTtcbiAgICAgIGcubGluZVRvKGZ4ICsgZncgKiAwLjg2LCBmeSk7XG4gICAgICBnLmxpbmVUbyhmeCArIGZ3ICogMC41NiArIHN3YXksIGZ5ICsgZmgpO1xuICAgICAgZy5saW5lVG8oZnggKyBmdyAqIDAuMzQgKyBzd2F5LCBmeSArIGZoKTtcbiAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICBnLmZpbGxQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gMi4gVE9VQ0g6IENvenkgd2FybSB0YWN0aWxlIHNoaW1tZXIgYXVyYSBhcm91bmQgdGhlIGZvY2FsIHByb3BcbiAgICBpZiAodGhpcy51bmxvY2tlZFNlbnNlcy5oYXMoJ3RvdWNoJykpIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmN1cnJlbnRMZXZlbC5wcm9wUGxhY2VtZW50O1xuICAgICAgY29uc3QgY3ggPSBmeCArIHAueCAqIGZ3O1xuICAgICAgY29uc3QgY3kgPSBmeSArIHAueSAqIGZoO1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjQpO1xuICAgICAgY29uc3QgYmFzZVIgPSBNYXRoLm1pbihmdywgZmgpICogMC4yNDtcbiAgICAgIGcubGluZVN0eWxlKDMsIFNFTlNFX01FVEEudG91Y2guY29sb3JJbnQsIDAuMjIgKyBwdWxzZSAqIDAuMTYpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5LCBiYXNlUiArIHB1bHNlICogMTApO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhmMmI4NjYsIDAuMTggKyAoMSAtIHB1bHNlKSAqIDAuMTQpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoY3gsIGN5LCBiYXNlUiAqIDAuNzggKyAoMSAtIHB1bHNlKSAqIDgpO1xuICAgIH1cblxuICAgIC8vIDMuIFNNRUxMOiBDdXJsaW5nIHRyYW5zbHVjZW50IGFyb21hdGljIHN0ZWFtIHJpYmJvbnMgcmlzaW5nIHNtb290aGx5XG4gICAgaWYgKHRoaXMudW5sb2NrZWRTZW5zZXMuaGFzKCdzbWVsbCcpKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5jdXJyZW50TGV2ZWwucHJvcFBsYWNlbWVudDtcbiAgICAgIGNvbnN0IGJhc2VYID0gZnggKyBwLnggKiBmdztcbiAgICAgIGNvbnN0IGJhc2VZID0gZnkgKyAocC55IC0gMC4wOCkgKiBmaDtcbiAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgMzsgcisrKSB7XG4gICAgICAgIGNvbnN0IG9mZnNldCA9IChyIC0gMSkgKiBNYXRoLm1pbihmdyAqIDAuMDYsIDI2KTtcbiAgICAgICAgY29uc3QgcGhhc2UgPSB0aGlzLmVsYXBzZWQgKiAxLjggKyByICogMi4xO1xuICAgICAgICBnLmxpbmVTdHlsZSgzLjIsIHIgPT09IDEgPyAweGQ5YjhmZiA6IDB4ZmZmZmZmLCAwLjQyKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgY29uc3Qgc2VncyA9IDEyO1xuICAgICAgICBjb25zdCBoZWlnaHQgPSBNYXRoLm1pbihmaCAqIDAuMzYsIDExMCk7XG4gICAgICAgIGZvciAobGV0IHMgPSAwOyBzIDw9IHNlZ3M7IHMrKykge1xuICAgICAgICAgIGNvbnN0IGZyYWMgPSBzIC8gc2VncztcbiAgICAgICAgICBjb25zdCBzeCA9IGJhc2VYICsgb2Zmc2V0ICsgTWF0aC5zaW4oZnJhYyAqIDUuMiAtIHBoYXNlKSAqICg4ICsgZnJhYyAqIDEwKTtcbiAgICAgICAgICBjb25zdCBzeSA9IGJhc2VZIC0gZnJhYyAqIGhlaWdodDtcbiAgICAgICAgICBpZiAocyA9PT0gMCkgZy5tb3ZlVG8oc3gsIHN5KTtcbiAgICAgICAgICBlbHNlIGcubGluZVRvKHN4LCBzeSk7XG4gICAgICAgIH1cbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gU09VTkQ6IEV4cGFuZGluZyB3YXRlcmNvbG9yIHNvdW5kLXdhdmUgcmlwcGxlc1xuICAgIGZvciAoY29uc3QgcmlwIG9mIHRoaXMuc291bmRSaXBwbGVzKSB7XG4gICAgICBjb25zdCB0ID0gcmlwLmFnZSAvIHJpcC5tYXhBZ2U7XG4gICAgICBjb25zdCByeCA9IGZ4ICsgcmlwLm54ICogZnc7XG4gICAgICBjb25zdCByeSA9IGZ5ICsgcmlwLm55ICogZmg7XG4gICAgICBjb25zdCByYWQgPSAxNCArIHQgKiBNYXRoLm1pbihmdywgZmgpICogMC4yODtcbiAgICAgIGNvbnN0IGFscGhhID0gKDEgLSB0KSAqIDAuNjU7XG4gICAgICBnLmxpbmVTdHlsZSgzICogKDEgLSB0ICogMC41KSwgcmlwLmNvbG9yLCBhbHBoYSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShyeCwgcnksIHJhZCk7XG4gICAgICBpZiAodCA+IDAuMTUpIHtcbiAgICAgICAgZy5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIGFscGhhICogMC43KTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUocngsIHJ5LCByYWQgKiAwLjcyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBQYXJ0aWNsZXMgKG1vdGVzLCBmbGF2b3Igc3BhcmtsZXMsIGluayBzcGxhc2hlcywgY2VsZWJyYXRpb24gY29uZmV0dGkpXG4gICAgZm9yIChjb25zdCBwdCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgLy8gQ2xpcCB0byBmcmFtZVJlY3RcbiAgICAgIGlmIChwdC54IDwgZnggfHwgcHQueCA+IGZ4ICsgZncgfHwgcHQueSA8IGZ5IHx8IHB0LnkgPiBmeSArIGZoKSBjb250aW51ZTtcbiAgICAgIGlmIChwdC5raW5kID09PSAnc3BhcmtsZScpIHtcbiAgICAgICAgZy5maWxsU3R5bGUocHQuY29sb3IsIHB0LmFscGhhKTtcbiAgICAgICAgY29uc3QgcyA9IHB0LnNpemU7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHB0LngsIHB0LnkgLSBzKTtcbiAgICAgICAgZy5saW5lVG8ocHQueCArIHMgKiAwLjMyLCBwdC55IC0gcyAqIDAuMzIpO1xuICAgICAgICBnLmxpbmVUbyhwdC54ICsgcywgcHQueSk7XG4gICAgICAgIGcubGluZVRvKHB0LnggKyBzICogMC4zMiwgcHQueSArIHMgKiAwLjMyKTtcbiAgICAgICAgZy5saW5lVG8ocHQueCwgcHQueSArIHMpO1xuICAgICAgICBnLmxpbmVUbyhwdC54IC0gcyAqIDAuMzIsIHB0LnkgKyBzICogMC4zMik7XG4gICAgICAgIGcubGluZVRvKHB0LnggLSBzLCBwdC55KTtcbiAgICAgICAgZy5saW5lVG8ocHQueCAtIHMgKiAwLjMyLCBwdC55IC0gcyAqIDAuMzIpO1xuICAgICAgICBnLmNsb3NlUGF0aCgpO1xuICAgICAgICBnLmZpbGxQYXRoKCk7XG4gICAgICB9IGVsc2UgaWYgKHB0LmtpbmQgPT09ICdjb25mZXR0aScpIHtcbiAgICAgICAgZy5maWxsU3R5bGUocHQuY29sb3IsIHB0LmFscGhhKTtcbiAgICAgICAgZy5maWxsRWxsaXBzZShwdC54LCBwdC55LCBwdC5zaXplICogMS40LCBwdC5zaXplICogMC43NSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnLmZpbGxTdHlsZShwdC5jb2xvciwgcHQuYWxwaGEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocHQueCwgcHQueSwgcHQuc2l6ZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgU0NFTkVfTEVWRUxTLCBTRU5TRV9NRVRBIH0gZnJvbSAnLi4vZGF0YS9zY2VuZXMnO1xuaW1wb3J0IHR5cGUgeyBTY2VuZUxldmVsRGF0YSwgU2Vuc2VUeXBlLCBXb3JkQ2hpcCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBTdHVkaW9VSUNhbGxiYWNrcyB7XG4gIG9uU3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvbkF0dGVtcHRQbGFjZTogKGNoaXBJZDogc3RyaW5nLCBzbG90SWQ6IHN0cmluZykgPT4ge1xuICAgIG9rOiBib29sZWFuO1xuICAgIHJlYXNvbj86IHN0cmluZztcbiAgfTtcbiAgb25QaWNrdXBDaGlwOiAoKSA9PiB2b2lkO1xuICBvbk5leHRTY2VuZTogKCkgPT4gdm9pZDtcbiAgb25SZXBsYXlBbGw6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3Rpb25DaGFuZ2U6IChzZWxlY3RlZENoaXBJZDogc3RyaW5nIHwgbnVsbCwgZHJhZ2dpbmdDaGlwSWQ6IHN0cmluZyB8IG51bGwpID0+IHZvaWQ7XG59XG5cbmNvbnN0IFNFTlNFX0lDT05TOiBSZWNvcmQ8U2Vuc2VUeXBlLCBzdHJpbmc+ID0ge1xuICBzaWdodDpcbiAgICAnPHN2ZyB2aWV3Qm94PVwiMCAwIDI0IDI0XCIgZmlsbD1cIm5vbmVcIiBzdHJva2U9XCJjdXJyZW50Q29sb3JcIiBzdHJva2Utd2lkdGg9XCIyLjJcIiBzdHJva2UtbGluZWNhcD1cInJvdW5kXCIgc3Ryb2tlLWxpbmVqb2luPVwicm91bmRcIj48cGF0aCBkPVwiTTEgMTJzNC03IDExLTcgMTEgNyAxMSA3LTQgNy0xMSA3UzEgMTIgMSAxMnpcIi8+PGNpcmNsZSBjeD1cIjEyXCIgY3k9XCIxMlwiIHI9XCIzXCIvPjwvc3ZnPicsXG4gIHNvdW5kOlxuICAgICc8c3ZnIHZpZXdCb3g9XCIwIDAgMjQgMjRcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cImN1cnJlbnRDb2xvclwiIHN0cm9rZS13aWR0aD1cIjIuMlwiIHN0cm9rZS1saW5lY2FwPVwicm91bmRcIiBzdHJva2UtbGluZWpvaW49XCJyb3VuZFwiPjxwb2x5Z29uIHBvaW50cz1cIjExIDUgNiA5IDIgOSAyIDE1IDYgMTUgMTEgMTkgMTEgNVwiLz48cGF0aCBkPVwiTTE1LjUgOC41YTUgNSAwIDAgMSAwIDdcIi8+PC9zdmc+JyxcbiAgc21lbGw6XG4gICAgJzxzdmcgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMi4yXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCI+PHBhdGggZD1cIk04IDE5YzAtMyAyLTMgMi02cy0yLTMtMi02XCIvPjxwYXRoIGQ9XCJNMTQgMTljMC0zIDItMyAyLTZzLTItMy0yLTZcIi8+PC9zdmc+JyxcbiAgdGFzdGU6XG4gICAgJzxzdmcgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMi4yXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCI+PHBhdGggZD1cIk0xMiAybDIuNCA3LjJIMjJsLTYgNC40IDIuMyA3LjJMMTIgMTYuNWwtNi4zIDQuMyAyLjMtNy4yLTYtNC40aDcuNnpcIi8+PC9zdmc+JyxcbiAgdG91Y2g6XG4gICAgJzxzdmcgdmlld0JveD1cIjAgMCAyNCAyNFwiIGZpbGw9XCJub25lXCIgc3Ryb2tlPVwiY3VycmVudENvbG9yXCIgc3Ryb2tlLXdpZHRoPVwiMi4yXCIgc3Ryb2tlLWxpbmVjYXA9XCJyb3VuZFwiIHN0cm9rZS1saW5lam9pbj1cInJvdW5kXCI+PHBhdGggZD1cIk0xOCAxMVY2YTIgMiAwIDAgMC00IDB2NFwiLz48cGF0aCBkPVwiTTE0IDEwVjRhMiAyIDAgMCAwLTQgMHY2XCIvPjxwYXRoIGQ9XCJNMTAgMTBWNWEyIDIgMCAwIDAtNCAwdjlcIi8+PHBhdGggZD1cIk02IDE0YTYgNiAwIDAgMCAxMiAwdi0zXCIvPjwvc3ZnPicsXG59O1xuXG5jb25zdCBBTExfU0VOU0VTOiBTZW5zZVR5cGVbXSA9IFsnc2lnaHQnLCAnc291bmQnLCAnc21lbGwnLCAndGFzdGUnLCAndG91Y2gnXTtcblxuZXhwb3J0IGNsYXNzIFN0dWRpb1VJIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFN0dWRpb1VJQ2FsbGJhY2tzO1xuICBwcml2YXRlIGN1cnJlbnRMZXZlbDogU2NlbmVMZXZlbERhdGEgPSBTQ0VORV9MRVZFTFNbMF07XG4gIHByaXZhdGUgZmlsbGVkU2xvdHMgPSBuZXcgTWFwPHN0cmluZywgV29yZENoaXA+KCk7XG4gIHByaXZhdGUgc2VsZWN0ZWRDaGlwSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERyYWcgc3RhdGVcbiAgcHJpdmF0ZSBkcmFnZ2luZ0NoaXA6IFdvcmRDaGlwIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1BvaW50ZXJJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG4gIHByaXZhdGUgZHJhZ01vdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgaG92ZXJlZFNsb3RFbDogSFRNTEVsZW1lbnQgfCBudWxsID0gbnVsbDtcblxuICAvLyBET00gcmVmc1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIHRpdGxlU2Vuc2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXNlbnNlcycpITtcbiAgcHJpdmF0ZSBzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFydC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBzdHVkaW9VaSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdHVkaW8tdWknKSE7XG4gIHByaXZhdGUgdmljdG9yeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1vdmVybGF5JykhO1xuICBwcml2YXRlIGh1ZFNjZW5lU3RlcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NlbmUtc3RlcCcpITtcbiAgcHJpdmF0ZSBodWRTY2VuZVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY2VuZS10aXRsZScpITtcbiAgcHJpdmF0ZSBodWRTZW5zZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNlbnNlcycpITtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgbXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRlLWJ0bicpITtcbiAgcHJpdmF0ZSBtdXRlSWNvbk9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211dGUtaWNvbi1vbicpITtcbiAgcHJpdmF0ZSBtdXRlSWNvbk9mZiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtdXRlLWljb24tb2ZmJykhO1xuICBwcml2YXRlIGRyYWZ0UGFyYWdyYXBoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RyYWZ0LXBhcmFncmFwaCcpITtcbiAgcHJpdmF0ZSBkcmFmdEhlbHBlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkcmFmdC1oZWxwZXInKSE7XG4gIHByaXZhdGUgd29yZFBhbGV0dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd29yZC1wYWxldHRlJykhO1xuICBwcml2YXRlIGhpbnRUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaW50LXRvYXN0JykhO1xuICBwcml2YXRlIGNlbGVicmF0aW9uQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NlbGVicmF0aW9uLWJhcicpITtcbiAgcHJpdmF0ZSBjZWxlYnJhdGlvblRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NlbGVicmF0aW9uLXRpdGxlJykhO1xuICBwcml2YXRlIGNlbGVicmF0aW9uU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NlbGVicmF0aW9uLXN1YicpITtcbiAgcHJpdmF0ZSBuZXh0U2NlbmVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbmV4dC1zY2VuZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSByZXBsYXlCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwbGF5LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHZpY1Njb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpYy1zY29yZScpITtcbiAgcHJpdmF0ZSB2aWNTY2VuZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljLXNjZW5lcycpITtcbiAgcHJpdmF0ZSB2aWNCZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpYy1iZXN0JykhO1xuICBwcml2YXRlIGRyYWdHaG9zdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkcmFnLWdob3N0JykhO1xuXG4gIHByaXZhdGUgaGludFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IFN0dWRpb1VJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5yZW5kZXJUaXRsZVNlbnNlcygpO1xuICAgIHRoaXMudXBkYXRlSGVscGVyQ29weSgpO1xuICAgIHRoaXMuYmluZEdsb2JhbEV2ZW50cygpO1xuICB9XG5cbiAgcHVibGljIHNldFJlYWR5KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXJ0QnRuLnRleHRDb250ZW50ID0gJ1N0YXJ0IFBhaW50aW5nJztcbiAgfVxuXG4gIHB1YmxpYyBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdHVkaW9VaS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnZpY3RvcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dTdHVkaW8oKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy52aWN0b3J5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN0dWRpb1VpLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNob3dWaWN0b3J5KHNjb3JlOiBudW1iZXIsIGNvbXBsZXRlZENvdW50OiBudW1iZXIsIHRvdGFsQ291bnQ6IG51bWJlciwgYmVzdFNjb3JlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNlbGVicmF0aW9uQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB0aGlzLnZpY1Njb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNjb3JlKTtcbiAgICB0aGlzLnZpY1NjZW5lcy50ZXh0Q29udGVudCA9IGAke2NvbXBsZXRlZENvdW50fS8ke3RvdGFsQ291bnR9YDtcbiAgICB0aGlzLnZpY0Jlc3QudGV4dENvbnRlbnQgPSBTdHJpbmcoYmVzdFNjb3JlKTtcbiAgICB0aGlzLnZpY3RvcnlPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHNldFNjb3JlKHNjb3JlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYFx1MjYwNSAke3Njb3JlfWA7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVJY29uT24uc3R5bGUuZGlzcGxheSA9IG11dGVkID8gJ25vbmUnIDogJ2Jsb2NrJztcbiAgICB0aGlzLm11dGVJY29uT2ZmLnN0eWxlLmRpc3BsYXkgPSBtdXRlZCA/ICdibG9jaycgOiAnbm9uZSc7XG4gICAgdGhpcy5tdXRlQnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgbXV0ZWQgPyAndHJ1ZScgOiAnZmFsc2UnKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJTY2VuZShsZXZlbDogU2NlbmVMZXZlbERhdGEsIGluZGV4OiBudW1iZXIsIHRvdGFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRMZXZlbCA9IGxldmVsO1xuICAgIHRoaXMuZmlsbGVkU2xvdHMuY2xlYXIoKTtcbiAgICB0aGlzLnNlbGVjdGVkQ2hpcElkID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnaW5nQ2hpcCA9IG51bGw7XG4gICAgdGhpcy5oaWRlRHJhZ0dob3N0KCk7XG4gICAgdGhpcy5jZWxlYnJhdGlvbkJhci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5oaWRlSGludCgpO1xuXG4gICAgdGhpcy5odWRTY2VuZVN0ZXAudGV4dENvbnRlbnQgPSBgU2NlbmUgJHtpbmRleCArIDF9LyR7dG90YWx9YDtcbiAgICB0aGlzLmh1ZFNjZW5lVGl0bGUudGV4dENvbnRlbnQgPSBsZXZlbC50aXRsZTtcblxuICAgIC8vIFJlbmRlciA1IEhVRCBzZW5zZSBwaXBzXG4gICAgdGhpcy5odWRTZW5zZXMuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBzZW5zZSBvZiBBTExfU0VOU0VTKSB7XG4gICAgICBjb25zdCBtZXRhID0gU0VOU0VfTUVUQVtzZW5zZV07XG4gICAgICBjb25zdCBwaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBwaXAuY2xhc3NOYW1lID0gJ2h1ZC1zZW5zZS1waXAnO1xuICAgICAgcGlwLmRhdGFzZXQuc2Vuc2UgPSBzZW5zZTtcbiAgICAgIHBpcC5zdHlsZS5zZXRQcm9wZXJ0eSgnLS1zZW5zZS1jb2xvcicsIG1ldGEuY29sb3IpO1xuICAgICAgcGlwLnN0eWxlLnNldFByb3BlcnR5KCctLXNlbnNlLWJnJywgbWV0YS5iZ1NvZnQpO1xuICAgICAgcGlwLnN0eWxlLnNldFByb3BlcnR5KCctLXNlbnNlLWJvcmRlcicsIG1ldGEuYm9yZGVyKTtcbiAgICAgIHBpcC5pbm5lckhUTUwgPSBgPHNwYW4gc3R5bGU9XCJkaXNwbGF5OmlubGluZS1mbGV4O3dpZHRoOjEzcHg7aGVpZ2h0OjEzcHhcIj4ke1NFTlNFX0lDT05TW3NlbnNlXX08L3NwYW4+PHNwYW4gY2xhc3M9XCJwaXAtbGFiZWxcIj4ke21ldGEubGFiZWx9PC9zcGFuPmA7XG4gICAgICB0aGlzLmh1ZFNlbnNlcy5hcHBlbmRDaGlsZChwaXApO1xuICAgIH1cblxuICAgIC8vIFJlbmRlciBkcmFmdCBwYXJhZ3JhcGggd2l0aCBoaWdobGlnaHRlZCB2YWd1ZSBzbG90c1xuICAgIHRoaXMuZHJhZnRQYXJhZ3JhcGguaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBzZWcgb2YgbGV2ZWwuc2VnbWVudHMpIHtcbiAgICAgIGlmIChzZWcudHlwZSA9PT0gJ3RleHQnICYmIHNlZy50ZXh0KSB7XG4gICAgICAgIHRoaXMuZHJhZnRQYXJhZ3JhcGguYXBwZW5kQ2hpbGQoZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUoc2VnLnRleHQpKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VnLnR5cGUgPT09ICdzbG90JyAmJiBzZWcuc2xvdElkKSB7XG4gICAgICAgIGNvbnN0IHNsb3QgPSBsZXZlbC5zbG90cy5maW5kKChzKSA9PiBzLmlkID09PSBzZWcuc2xvdElkKTtcbiAgICAgICAgaWYgKCFzbG90KSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnd29yZC1zbG90JztcbiAgICAgICAgYnRuLmRhdGFzZXQuc2xvdElkID0gc2xvdC5pZDtcbiAgICAgICAgYnRuLmRhdGFzZXQuc2Vuc2UgPSBzbG90LnNlbnNlO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBzbG90LnZhZ3VlV29yZDtcbiAgICAgICAgYnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1sYWJlbCcsIGBSZXBsYWNlIHZhZ3VlIHdvcmQgJHtzbG90LnZhZ3VlV29yZH1gKTtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5oYW5kbGVTbG90Q2xpY2soc2xvdC5pZCkpO1xuICAgICAgICB0aGlzLmRyYWZ0UGFyYWdyYXBoLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIHNlbnNvcnkgd29yZCBwYWxldHRlIGNoaXBzXG4gICAgdGhpcy53b3JkUGFsZXR0ZS5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGNoaXAgb2YgbGV2ZWwuY2hpcHMpIHtcbiAgICAgIGNvbnN0IG1ldGEgPSBTRU5TRV9NRVRBW2NoaXAuc2Vuc2VdO1xuICAgICAgY29uc3QgZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGVsLmNsYXNzTmFtZSA9ICd3b3JkLWNoaXAnO1xuICAgICAgZWwucm9sZSA9ICdsaXN0aXRlbSc7XG4gICAgICBlbC50YWJJbmRleCA9IDA7XG4gICAgICBlbC5kYXRhc2V0LmNoaXBJZCA9IGNoaXAuaWQ7XG4gICAgICBlbC5zdHlsZS5zZXRQcm9wZXJ0eSgnLS1zZW5zZS1jb2xvcicsIG1ldGEuY29sb3IpO1xuICAgICAgZWwuc3R5bGUuc2V0UHJvcGVydHkoJy0tc2Vuc2UtYmcnLCBtZXRhLmJnU29mdCk7XG4gICAgICBlbC5zdHlsZS5zZXRQcm9wZXJ0eSgnLS1zZW5zZS1ib3JkZXInLCBtZXRhLmJvcmRlcik7XG4gICAgICBlbC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2hpcC1iYWRnZVwiPiR7U0VOU0VfSUNPTlNbY2hpcC5zZW5zZV19PHNwYW4+JHttZXRhLmxhYmVsfTwvc3Bhbj48L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2hpcC10ZXh0XCI+JHtjaGlwLmxhYmVsfTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB0aGlzLmhhbmRsZUNoaXBQb2ludGVyRG93bihlLCBjaGlwLCBlbCkpO1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMudG9nZ2xlU2VsZWN0Q2hpcChjaGlwLmlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLndvcmRQYWxldHRlLmFwcGVuZENoaWxkKGVsKTtcbiAgICB9XG5cbiAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdGlvbkNoYW5nZShudWxsLCBudWxsKTtcbiAgfVxuXG4gIHB1YmxpYyBtYXJrU2xvdEZpbGxlZChzbG90SWQ6IHN0cmluZywgY2hpcDogV29yZENoaXApOiB2b2lkIHtcbiAgICB0aGlzLmZpbGxlZFNsb3RzLnNldChzbG90SWQsIGNoaXApO1xuICAgIGNvbnN0IG1ldGEgPSBTRU5TRV9NRVRBW2NoaXAuc2Vuc2VdO1xuXG4gICAgY29uc3Qgc2xvdEVsID0gdGhpcy5kcmFmdFBhcmFncmFwaC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihgW2RhdGEtc2xvdC1pZD1cIiR7c2xvdElkfVwiXWApO1xuICAgIGlmIChzbG90RWwpIHtcbiAgICAgIHNsb3RFbC5jbGFzc0xpc3QucmVtb3ZlKCdyZWFkeS10YXJnZXQnLCAnZHJvcC1ob3ZlcicsICd3b2JibGUnKTtcbiAgICAgIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCdmaWxsZWQnKTtcbiAgICAgIHNsb3RFbC5zdHlsZS5zZXRQcm9wZXJ0eSgnLS1zZW5zZS1jb2xvcicsIG1ldGEuY29sb3IpO1xuICAgICAgc2xvdEVsLnN0eWxlLnNldFByb3BlcnR5KCctLXNlbnNlLWJnJywgbWV0YS5iZ1NvZnQpO1xuICAgICAgc2xvdEVsLnN0eWxlLnNldFByb3BlcnR5KCctLXNlbnNlLWJvcmRlcicsIG1ldGEuYm9yZGVyKTtcbiAgICAgIHNsb3RFbC50ZXh0Q29udGVudCA9IGNoaXAubGFiZWw7XG4gICAgfVxuXG4gICAgY29uc3QgY2hpcEVsID0gdGhpcy53b3JkUGFsZXR0ZS5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihgW2RhdGEtY2hpcC1pZD1cIiR7Y2hpcC5pZH1cIl1gKTtcbiAgICBpZiAoY2hpcEVsKSB7XG4gICAgICBjaGlwRWwuY2xhc3NMaXN0LnJlbW92ZSgnc2VsZWN0ZWQnLCAnZHJhZ2dpbmctc291cmNlJyk7XG4gICAgICBjaGlwRWwuY2xhc3NMaXN0LmFkZCgndXNlZCcpO1xuICAgIH1cblxuICAgIGNvbnN0IHBpcCA9IHRoaXMuaHVkU2Vuc2VzLnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KGBbZGF0YS1zZW5zZT1cIiR7Y2hpcC5zZW5zZX1cIl1gKTtcbiAgICBpZiAocGlwKSB7XG4gICAgICBwaXAuY2xhc3NMaXN0LmFkZCgndW5sb2NrZWQnKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zZWxlY3RlZENoaXBJZCA9PT0gY2hpcC5pZCkge1xuICAgICAgdGhpcy5zZWxlY3RlZENoaXBJZCA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMucmVmcmVzaFNsb3RSZWFkeVB1bHNlKCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TZWxlY3Rpb25DaGFuZ2UodGhpcy5zZWxlY3RlZENoaXBJZCwgbnVsbCk7XG4gIH1cblxuICBwdWJsaWMgc2hvd01pc21hdGNoRmVlZGJhY2soY2hpcElkOiBzdHJpbmcsIHNsb3RJZDogc3RyaW5nLCBoaW50VGV4dDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3Qgc2xvdEVsID0gdGhpcy5kcmFmdFBhcmFncmFwaC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihgW2RhdGEtc2xvdC1pZD1cIiR7c2xvdElkfVwiXWApO1xuICAgIGlmIChzbG90RWwpIHtcbiAgICAgIHNsb3RFbC5jbGFzc0xpc3QucmVtb3ZlKCd3b2JibGUnKTtcbiAgICAgIHZvaWQgc2xvdEVsLm9mZnNldFdpZHRoO1xuICAgICAgc2xvdEVsLmNsYXNzTGlzdC5hZGQoJ3dvYmJsZScpO1xuICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4gc2xvdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ3dvYmJsZScpLCA0NjApO1xuICAgIH1cblxuICAgIGNvbnN0IGNoaXBFbCA9IHRoaXMud29yZFBhbGV0dGUucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oYFtkYXRhLWNoaXAtaWQ9XCIke2NoaXBJZH1cIl1gKTtcbiAgICBpZiAoY2hpcEVsKSB7XG4gICAgICBjaGlwRWwuY2xhc3NMaXN0LnJlbW92ZSgnYm91bmNlLWJhY2snKTtcbiAgICAgIHZvaWQgY2hpcEVsLm9mZnNldFdpZHRoO1xuICAgICAgY2hpcEVsLmNsYXNzTGlzdC5hZGQoJ2JvdW5jZS1iYWNrJyk7XG4gICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiBjaGlwRWwuY2xhc3NMaXN0LnJlbW92ZSgnYm91bmNlLWJhY2snKSwgNDgwKTtcbiAgICB9XG5cbiAgICB0aGlzLnNob3dIaW50KGhpbnRUZXh0KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93Q2VsZWJyYXRpb24oaXNMYXN0U2NlbmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmhpZGVIaW50KCk7XG4gICAgdGhpcy5jZWxlYnJhdGlvblRpdGxlLnRleHRDb250ZW50ID0gaXNMYXN0U2NlbmVcbiAgICAgID8gJ0ZpbmFsIE1hc3RlcnBpZWNlIENvbXBsZXRlISdcbiAgICAgIDogJ1dhdGVyY29sb3IgTWFzdGVycGllY2UhJztcbiAgICB0aGlzLmNlbGVicmF0aW9uU3ViLnRleHRDb250ZW50ID0gJ0V2ZXJ5IHNlbnNlIGlzIGdsb3dpbmcgYWNyb3NzIHlvdXIgcGFpbnRpbmcuJztcbiAgICB0aGlzLm5leHRTY2VuZUJ0bi50ZXh0Q29udGVudCA9IGlzTGFzdFNjZW5lID8gJ1ZpZXcgR2FsbGVyeSBcdTIxOTInIDogJ05leHQgU2NlbmUgXHUyMTkyJztcbiAgICB0aGlzLmNlbGVicmF0aW9uQmFyLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93SGludChtZXNzYWdlOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmhpbnRUb2FzdC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5oaW50VG9hc3QuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIGlmICh0aGlzLmhpbnRUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmhpbnRUaW1lcik7XG4gICAgfVxuICAgIHRoaXMuaGludFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5oaWRlSGludCgpO1xuICAgIH0sIDM4MDApO1xuICB9XG5cbiAgcHVibGljIGhpZGVIaW50KCk6IHZvaWQge1xuICAgIHRoaXMuaGludFRvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICBpZiAodGhpcy5oaW50VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5oaW50VGltZXIpO1xuICAgICAgdGhpcy5oaW50VGltZXIgPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVGl0bGVTZW5zZXMoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZVNlbnNlcy5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHNlbnNlIG9mIEFMTF9TRU5TRVMpIHtcbiAgICAgIGNvbnN0IG1ldGEgPSBTRU5TRV9NRVRBW3NlbnNlXTtcbiAgICAgIGNvbnN0IHBpbGwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBwaWxsLmNsYXNzTmFtZSA9ICdzZW5zZS10YWctcGlsbCc7XG4gICAgICBwaWxsLnN0eWxlLmNvbG9yID0gbWV0YS5jb2xvcjtcbiAgICAgIHBpbGwuc3R5bGUuYmFja2dyb3VuZCA9IG1ldGEuYmdTb2Z0O1xuICAgICAgcGlsbC5zdHlsZS5ib3JkZXJDb2xvciA9IG1ldGEuYm9yZGVyO1xuICAgICAgcGlsbC5pbm5lckhUTUwgPSBgPHNwYW4gc3R5bGU9XCJkaXNwbGF5OmlubGluZS1mbGV4O3dpZHRoOjEzcHg7aGVpZ2h0OjEzcHhcIj4ke1NFTlNFX0lDT05TW3NlbnNlXX08L3NwYW4+PHNwYW4+JHttZXRhLmxhYmVsfTwvc3Bhbj5gO1xuICAgICAgdGhpcy50aXRsZVNlbnNlcy5hcHBlbmRDaGlsZChwaWxsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhlbHBlckNvcHkoKTogdm9pZCB7XG4gICAgY29uc3QgY29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIHRoaXMuZHJhZnRIZWxwZXIudGV4dENvbnRlbnQgPSBjb2Fyc2VcbiAgICAgID8gJ0RyYWcgb3IgdGFwIGEgc2Vuc29yeSBwaHJhc2UgaW50byBhIGdsb3dpbmcgYmxhbmsnXG4gICAgICA6ICdEcmFnIG9yIGNsaWNrIGEgc2Vuc29yeSBwaHJhc2UgdG8gdXBncmFkZSBlYWNoIGdsb3dpbmcgYmxhbmsnO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kR2xvYmFsRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0R2FtZSgpKTtcbiAgICB0aGlzLm5leHRTY2VuZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uTmV4dFNjZW5lKCkpO1xuICAgIHRoaXMucmVwbGF5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25SZXBsYXlBbGwoKSk7XG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCkpO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHRoaXMuaGFuZGxlUG9pbnRlck1vdmUoZSkpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCAoZSkgPT4gdGhpcy5oYW5kbGVQb2ludGVyVXAoZSkpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgKGUpID0+IHRoaXMuaGFuZGxlUG9pbnRlclVwKGUpKTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRXNjYXBlJyAmJiB0aGlzLnNlbGVjdGVkQ2hpcElkKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRDaGlwSWQgPSBudWxsO1xuICAgICAgICB0aGlzLnJlZnJlc2hDaGlwU2VsZWN0aW9uQ2xhc3NlcygpO1xuICAgICAgICB0aGlzLnJlZnJlc2hTbG90UmVhZHlQdWxzZSgpO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdGlvbkNoYW5nZShudWxsLCBudWxsKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ2hpcFBvaW50ZXJEb3duKGU6IFBvaW50ZXJFdmVudCwgY2hpcDogV29yZENoaXAsIGVsOiBIVE1MRWxlbWVudCk6IHZvaWQge1xuICAgIGlmIChlbC5jbGFzc0xpc3QuY29udGFpbnMoJ3VzZWQnKSkgcmV0dXJuO1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblBpY2t1cENoaXAoKTtcblxuICAgIHRoaXMuZHJhZ2dpbmdDaGlwID0gY2hpcDtcbiAgICB0aGlzLmRyYWdQb2ludGVySWQgPSBlLnBvaW50ZXJJZDtcbiAgICB0aGlzLmRyYWdTdGFydFggPSBlLmNsaWVudFg7XG4gICAgdGhpcy5kcmFnU3RhcnRZID0gZS5jbGllbnRZO1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJNb3ZlKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnZ2luZ0NoaXAgfHwgZS5wb2ludGVySWQgIT09IHRoaXMuZHJhZ1BvaW50ZXJJZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgZHggPSBlLmNsaWVudFggLSB0aGlzLmRyYWdTdGFydFg7XG4gICAgY29uc3QgZHkgPSBlLmNsaWVudFkgLSB0aGlzLmRyYWdTdGFydFk7XG4gICAgaWYgKCF0aGlzLmRyYWdNb3ZlZCAmJiBNYXRoLmh5cG90KGR4LCBkeSkgPiA4KSB7XG4gICAgICB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICB0aGlzLnNob3dEcmFnR2hvc3QodGhpcy5kcmFnZ2luZ0NoaXAsIGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIGNvbnN0IHNyY0VsID0gdGhpcy53b3JkUGFsZXR0ZS5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihgW2RhdGEtY2hpcC1pZD1cIiR7dGhpcy5kcmFnZ2luZ0NoaXAuaWR9XCJdYCk7XG4gICAgICBzcmNFbD8uY2xhc3NMaXN0LmFkZCgnZHJhZ2dpbmctc291cmNlJyk7XG4gICAgICB0aGlzLnJlZnJlc2hTbG90UmVhZHlQdWxzZSh0cnVlKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0aW9uQ2hhbmdlKHRoaXMuc2VsZWN0ZWRDaGlwSWQsIHRoaXMuZHJhZ2dpbmdDaGlwLmlkKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5kcmFnTW92ZWQpIHtcbiAgICAgIHRoaXMubW92ZURyYWdHaG9zdChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICB0aGlzLnVwZGF0ZUhvdmVyZWRTbG90KGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJVcChlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZHJhZ2dpbmdDaGlwIHx8IGUucG9pbnRlcklkICE9PSB0aGlzLmRyYWdQb2ludGVySWQpIHJldHVybjtcblxuICAgIGNvbnN0IGNoaXAgPSB0aGlzLmRyYWdnaW5nQ2hpcDtcbiAgICBjb25zdCB3YXNEcmFnID0gdGhpcy5kcmFnTW92ZWQ7XG4gICAgdGhpcy5kcmFnZ2luZ0NoaXAgPSBudWxsO1xuICAgIHRoaXMuZHJhZ1BvaW50ZXJJZCA9IG51bGw7XG4gICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcblxuICAgIGNvbnN0IHNyY0VsID0gdGhpcy53b3JkUGFsZXR0ZS5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihgW2RhdGEtY2hpcC1pZD1cIiR7Y2hpcC5pZH1cIl1gKTtcbiAgICBzcmNFbD8uY2xhc3NMaXN0LnJlbW92ZSgnZHJhZ2dpbmctc291cmNlJyk7XG4gICAgdGhpcy5oaWRlRHJhZ0dob3N0KCk7XG5cbiAgICBjb25zdCB0YXJnZXRTbG90SWQgPSB0aGlzLmhvdmVyZWRTbG90RWw/LmRhdGFzZXQuc2xvdElkID8/IG51bGw7XG4gICAgdGhpcy5jbGVhckhvdmVyZWRTbG90KCk7XG5cbiAgICBpZiAod2FzRHJhZykge1xuICAgICAgaWYgKHRhcmdldFNsb3RJZCAmJiAhdGhpcy5maWxsZWRTbG90cy5oYXModGFyZ2V0U2xvdElkKSkge1xuICAgICAgICB0aGlzLmF0dGVtcHRQbGFjZShjaGlwLmlkLCB0YXJnZXRTbG90SWQpO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWZyZXNoU2xvdFJlYWR5UHVsc2UoKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0aW9uQ2hhbmdlKHRoaXMuc2VsZWN0ZWRDaGlwSWQsIG51bGwpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBUYXAvY2xpY2sgZmFsbGJhY2s6IHRvZ2dsZSBjaGlwIHNlbGVjdGlvblxuICAgICAgdGhpcy50b2dnbGVTZWxlY3RDaGlwKGNoaXAuaWQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlU2VsZWN0Q2hpcChjaGlwSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGNoaXBFbCA9IHRoaXMud29yZFBhbGV0dGUucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oYFtkYXRhLWNoaXAtaWQ9XCIke2NoaXBJZH1cIl1gKTtcbiAgICBpZiAoIWNoaXBFbCB8fCBjaGlwRWwuY2xhc3NMaXN0LmNvbnRhaW5zKCd1c2VkJykpIHJldHVybjtcblxuICAgIHRoaXMuc2VsZWN0ZWRDaGlwSWQgPSB0aGlzLnNlbGVjdGVkQ2hpcElkID09PSBjaGlwSWQgPyBudWxsIDogY2hpcElkO1xuICAgIHRoaXMucmVmcmVzaENoaXBTZWxlY3Rpb25DbGFzc2VzKCk7XG4gICAgdGhpcy5yZWZyZXNoU2xvdFJlYWR5UHVsc2UoKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdGlvbkNoYW5nZSh0aGlzLnNlbGVjdGVkQ2hpcElkLCBudWxsKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2xvdENsaWNrKHNsb3RJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZmlsbGVkU2xvdHMuaGFzKHNsb3RJZCkpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2VsZWN0ZWRDaGlwSWQpIHtcbiAgICAgIHRoaXMuc2hvd0hpbnQoJ1BpY2sgYSBzZW5zb3J5IHBocmFzZSBiZWxvdywgdGhlbiBkcmFnIG9yIHRhcCBpdCBpbnRvIHRoaXMgYmxhbmshJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuYXR0ZW1wdFBsYWNlKHRoaXMuc2VsZWN0ZWRDaGlwSWQsIHNsb3RJZCk7XG4gIH1cblxuICBwcml2YXRlIGF0dGVtcHRQbGFjZShjaGlwSWQ6IHN0cmluZywgc2xvdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCByZXMgPSB0aGlzLmNhbGxiYWNrcy5vbkF0dGVtcHRQbGFjZShjaGlwSWQsIHNsb3RJZCk7XG4gICAgaWYgKCFyZXMub2spIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDaGlwSWQgPSBudWxsO1xuICAgICAgdGhpcy5yZWZyZXNoQ2hpcFNlbGVjdGlvbkNsYXNzZXMoKTtcbiAgICAgIHRoaXMucmVmcmVzaFNsb3RSZWFkeVB1bHNlKCk7XG4gICAgICBpZiAocmVzLnJlYXNvbikge1xuICAgICAgICB0aGlzLnNob3dNaXNtYXRjaEZlZWRiYWNrKGNoaXBJZCwgc2xvdElkLCByZXMucmVhc29uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dEcmFnR2hvc3QoY2hpcDogV29yZENoaXAsIHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbWV0YSA9IFNFTlNFX01FVEFbY2hpcC5zZW5zZV07XG4gICAgdGhpcy5kcmFnR2hvc3Quc3R5bGUuc2V0UHJvcGVydHkoJy0tc2Vuc2UtY29sb3InLCBtZXRhLmNvbG9yKTtcbiAgICB0aGlzLmRyYWdHaG9zdC5zdHlsZS5zZXRQcm9wZXJ0eSgnLS1zZW5zZS1iZycsIG1ldGEuYmdTb2Z0KTtcbiAgICB0aGlzLmRyYWdHaG9zdC5zdHlsZS5zZXRQcm9wZXJ0eSgnLS1zZW5zZS1ib3JkZXInLCBtZXRhLmJvcmRlcik7XG4gICAgdGhpcy5kcmFnR2hvc3QuaW5uZXJIVE1MID0gYFxuICAgICAgPHNwYW4gY2xhc3M9XCJjaGlwLWJhZGdlXCI+JHtTRU5TRV9JQ09OU1tjaGlwLnNlbnNlXX08c3Bhbj4ke21ldGEubGFiZWx9PC9zcGFuPjwvc3Bhbj5cbiAgICAgIDxzcGFuIGNsYXNzPVwiY2hpcC10ZXh0XCI+JHtjaGlwLmxhYmVsfTwvc3Bhbj5cbiAgICBgO1xuICAgIHRoaXMuZHJhZ0dob3N0LmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgIHRoaXMubW92ZURyYWdHaG9zdCh4LCB5KTtcbiAgfVxuXG4gIHByaXZhdGUgbW92ZURyYWdHaG9zdCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZHJhZ0dob3N0LnN0eWxlLnRyYW5zZm9ybSA9IGB0cmFuc2xhdGUoJHtNYXRoLnJvdW5kKHggLSA2NSl9cHgsICR7TWF0aC5yb3VuZCh5IC0gMjYpfXB4KSByb3RhdGUoLTJkZWcpYDtcbiAgfVxuXG4gIHByaXZhdGUgaGlkZURyYWdHaG9zdCgpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWdHaG9zdC5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbiAgICB0aGlzLmRyYWdHaG9zdC5zdHlsZS50cmFuc2Zvcm0gPSAndHJhbnNsYXRlKC05OTk5cHgsIC05OTk5cHgpJztcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSG92ZXJlZFNsb3QoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgZm91bmQ6IEhUTUxFbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gICAgY29uc3Qgc2xvdHMgPSB0aGlzLmRyYWZ0UGFyYWdyYXBoLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcud29yZC1zbG90Om5vdCguZmlsbGVkKScpO1xuICAgIGZvciAoY29uc3QgZWwgb2Ygc2xvdHMpIHtcbiAgICAgIGNvbnN0IHIgPSBlbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIC8vIEdlbmVyb3VzIDE0cHggZHJvcCBtYXJnaW4gZm9yIGZvcmdpdmluZyBraWQtZnJpZW5kbHkgZHJhZy1hbmQtZHJvcFxuICAgICAgaWYgKFxuICAgICAgICBjbGllbnRYID49IHIubGVmdCAtIDE0ICYmXG4gICAgICAgIGNsaWVudFggPD0gci5yaWdodCArIDE0ICYmXG4gICAgICAgIGNsaWVudFkgPj0gci50b3AgLSAxNCAmJlxuICAgICAgICBjbGllbnRZIDw9IHIuYm90dG9tICsgMTRcbiAgICAgICkge1xuICAgICAgICBmb3VuZCA9IGVsO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGZvdW5kICE9PSB0aGlzLmhvdmVyZWRTbG90RWwpIHtcbiAgICAgIHRoaXMuY2xlYXJIb3ZlcmVkU2xvdCgpO1xuICAgICAgdGhpcy5ob3ZlcmVkU2xvdEVsID0gZm91bmQ7XG4gICAgICB0aGlzLmhvdmVyZWRTbG90RWw/LmNsYXNzTGlzdC5hZGQoJ2Ryb3AtaG92ZXInKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsZWFySG92ZXJlZFNsb3QoKTogdm9pZCB7XG4gICAgdGhpcy5ob3ZlcmVkU2xvdEVsPy5jbGFzc0xpc3QucmVtb3ZlKCdkcm9wLWhvdmVyJyk7XG4gICAgdGhpcy5ob3ZlcmVkU2xvdEVsID0gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaENoaXBTZWxlY3Rpb25DbGFzc2VzKCk6IHZvaWQge1xuICAgIGNvbnN0IGNoaXBzID0gdGhpcy53b3JkUGFsZXR0ZS5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLndvcmQtY2hpcCcpO1xuICAgIGZvciAoY29uc3QgZWwgb2YgY2hpcHMpIHtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgZWwuZGF0YXNldC5jaGlwSWQgPT09IHRoaXMuc2VsZWN0ZWRDaGlwSWQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFNsb3RSZWFkeVB1bHNlKGZvcmNlQWN0aXZlID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmUgPSBmb3JjZUFjdGl2ZSB8fCB0aGlzLnNlbGVjdGVkQ2hpcElkICE9PSBudWxsO1xuICAgIGNvbnN0IHNsb3RzID0gdGhpcy5kcmFmdFBhcmFncmFwaC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLndvcmQtc2xvdDpub3QoLmZpbGxlZCknKTtcbiAgICBmb3IgKGNvbnN0IGVsIG9mIHNsb3RzKSB7XG4gICAgICBlbC5jbGFzc0xpc3QudG9nZ2xlKCdyZWFkeS10YXJnZXQnLCBhY3RpdmUpO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDSixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsaUJBQW9CLEtBQWEsY0FBb0I7QUFDNUQsUUFBSTtBQUNGLFlBQU0sTUFBTSxXQUFXLGNBQWMsUUFBUSxHQUFHO0FBQ2hELFVBQUksUUFBUSxRQUFRLFFBQVEsT0FBVyxRQUFPO0FBQzlDLGFBQU8sS0FBSyxNQUFNLEdBQUc7QUFBQSxJQUN2QixRQUFRO0FBQ04sYUFBTztBQUFBLElBQ1Q7QUFBQSxFQUNGO0FBRUEsV0FBUyxrQkFBa0IsS0FBYSxPQUFzQjtBQUM1RCxRQUFJO0FBQ0YsVUFBSSxVQUFVLFFBQVc7QUFDdkIsbUJBQVcsY0FBYyxXQUFXLEdBQUc7QUFDdkM7QUFBQSxNQUNGO0FBQ0EsWUFBTSxhQUFhLEtBQUssVUFBVSxLQUFLO0FBQ3ZDLFVBQUksZUFBZSxRQUFXO0FBQzVCLG1CQUFXLGNBQWMsUUFBUSxLQUFLLFVBQVU7QUFBQSxNQUNsRDtBQUFBLElBQ0YsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxjQUE2QjtBQUMzRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixjQUFNLFFBQVEsTUFBTTtBQUFBLFVBQWdCO0FBQUEsVUFBUyxNQUMzQyxRQUFRLElBQU8sS0FBSyxZQUFZO0FBQUEsUUFDbEM7QUFDQSxlQUFPLFVBQVUsUUFBUSxVQUFVLFNBQVksZUFBZTtBQUFBLE1BQ2hFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLFdBQU8saUJBQWlCLEtBQUssWUFBWTtBQUFBLEVBQzNDO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxPQUFzQjtBQUNwRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixlQUFPLE1BQU0sZ0JBQWdCLFNBQVMsTUFBTSxRQUFRLElBQUksS0FBSyxLQUFLLENBQUM7QUFBQSxNQUNyRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxzQkFBa0IsS0FBSyxLQUFLO0FBQzVCLFdBQU87QUFBQSxFQUNUO0FBb0JBLFdBQVMsNkJBQ1AsTUFDQSxTQUNNO0FBQ04sUUFBSSxTQUFTLFVBQWEsU0FBUyxLQUFNO0FBQ3pDLFFBQUksUUFBUSxLQUFLO0FBQ2Ysd0JBQWtCLFFBQVEsS0FBSyxJQUFJO0FBQUEsSUFDckMsV0FBVyxPQUFPLFNBQVMsWUFBWSxDQUFDLE1BQU0sUUFBUSxJQUFJLEdBQUc7QUFDM0QsaUJBQVcsQ0FBQyxHQUFHLENBQUMsS0FBSyxPQUFPLFFBQVEsSUFBK0IsR0FBRztBQUNwRSxZQUFJLE1BQU0sT0FBVyxtQkFBa0IsR0FBRyxDQUFDO0FBQUEsTUFDN0M7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLGlCQUFlLHNCQUNiLE1BQ0EsU0FDZTtBQUNmLFFBQUksU0FBUyxVQUFhLFNBQVMsS0FBTTtBQUN6QyxRQUFJLFFBQVEsS0FBSztBQUNmLFlBQU0sVUFBVSxRQUFRLEtBQUssSUFBSTtBQUFBLElBQ25DLFdBQVcsT0FBTyxTQUFTLFlBQVksQ0FBQyxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQzNELFlBQU0sUUFBUTtBQUFBLFFBQ1osT0FBTyxRQUFRLElBQStCLEVBQzNDLE9BQU8sQ0FBQyxDQUFDLEVBQUUsQ0FBQyxNQUFNLE1BQU0sTUFBUyxFQUNqQyxJQUFJLENBQUMsQ0FBQyxHQUFHLENBQUMsTUFBTSxVQUFVLEdBQUcsQ0FBQyxDQUFDO0FBQUEsTUFDcEM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQU9PLFdBQVMsaUJBQ2QsVUFDQSxVQUEyQixDQUFDLEdBQ2hCO0FBQ1osVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsY0FBYyxDQUFDLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUN6RCxhQUFPLFFBQVEsV0FBVyxPQUFPLFdBQVc7QUFDMUMsY0FBTSxPQUFPLE1BQU0sU0FBUyxNQUFNO0FBQ2xDLFlBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGdCQUFNLHNCQUFzQixNQUFNLE9BQU87QUFDekMsaUJBQU87QUFBQSxRQUNUO0FBSUEscUNBQTZCLE1BQU0sT0FBTztBQUMxQyxlQUFPO0FBQUEsTUFDVCxHQUFHLE9BQU87QUFBQSxJQUNaO0FBRUEsUUFBSSxXQUFXO0FBQ2YsVUFBTSxNQUFNLE9BQU8sV0FBbUI7QUFDcEMsVUFBSSxTQUFVO0FBQ2QsVUFBSTtBQUNGLGNBQU0sT0FBTyxNQUFNLFNBQVMsTUFBTTtBQUNsQyxjQUFNLHNCQUFzQixNQUFNLE9BQU87QUFBQSxNQUMzQyxTQUFTLE9BQU87QUFDZCxnQkFBUSxNQUFNLHdCQUF3QixLQUFLO0FBQUEsTUFDN0M7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sZUFBZSxFQUFDLFFBQVEsTUFBTSxPQUFNO0FBQzFDLFVBQU0sTUFBTyxXQUFxQztBQUNsRCxVQUFNLE1BQU8sV0FBaUM7QUFDOUMsU0FBSztBQUFBLE1BQ0g7QUFBQSxNQUNBLE1BQU07QUFDSixZQUFJLEtBQUssb0JBQW9CLFNBQVUsTUFBSyxJQUFJLGtCQUFrQjtBQUFBLE1BQ3BFO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFDQSxTQUFLLGlCQUFpQixZQUFZLE1BQU0sS0FBSyxJQUFJLFVBQVUsR0FBRyxZQUFZO0FBRTFFLFVBQU0sY0FBYyxRQUFRLGNBQWM7QUFDMUMsUUFBSSxRQUErQztBQUNuRCxRQUFJLE9BQU8sU0FBUyxXQUFXLEtBQUssY0FBYyxHQUFHO0FBQ25ELFlBQU0sWUFBWSxLQUFLLElBQUksS0FBTSxXQUFXO0FBQzVDLGNBQVEsWUFBWSxNQUFNLEtBQUssSUFBSSxVQUFVLEdBQUcsU0FBUztBQUFBLElBQzNEO0FBRUEsV0FBTyxNQUFNO0FBQ1gsaUJBQVc7QUFDWCxZQUFNLE1BQU07QUFDWixVQUFJLFVBQVUsS0FBTSxlQUFjLEtBQUs7QUFBQSxJQUN6QztBQUFBLEVBQ0Y7OztBQ3ZNQSxXQUFTLFFBQVEsR0FBbUI7QUFDbEMsV0FBTyxPQUFPLFNBQVMsQ0FBQyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLENBQUMsQ0FBQyxJQUFJO0FBQUEsRUFDNUQ7QUFFQSxpQkFBZSxjQUFjLEtBQXNDO0FBQ2pFLFVBQU0sTUFBTSxNQUFNLFVBQTBCLEtBQUssSUFBSTtBQUNyRCxXQUFPLE9BQU8sUUFBUSxZQUFZLE1BQU07QUFBQSxFQUMxQztBQUVBLFdBQVMsZUFBZSxLQUFhLE9BQXNCO0FBQ3pELFNBQUssVUFBVSxLQUFLLEtBQUs7QUFBQSxFQUMzQjtBQUdPLFdBQVMsWUFBWSxVQUF3QixDQUFDLEdBQWlCO0FBQ3BFLFFBQUksWUFBWSxRQUFRLFFBQVEsYUFBYSxHQUFHO0FBQ2hELFFBQUksWUFBWSxRQUFRLFFBQVEsYUFBYSxHQUFHO0FBQ2hELFFBQUksUUFBUSxRQUFRLFFBQVEsU0FBUyxLQUFLO0FBQzFDLFVBQU0saUJBQWlCLFFBQVE7QUFDL0IsVUFBTSxxQkFBcUIsS0FBSyxJQUFJLEdBQUcsUUFBUSxzQkFBc0IsRUFBRTtBQUN2RSxVQUFNLE1BQU0sUUFBUSxRQUFRLE1BQU0sWUFBWSxJQUFJO0FBRWxELFFBQUksTUFBMkI7QUFDL0IsUUFBSSxhQUE4QjtBQUNsQyxRQUFJLFVBQTJCO0FBQy9CLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxXQUFXO0FBQ2YsUUFBSSxvQkFBb0I7QUFFeEIsVUFBTSxXQUFXLG9CQUFJLElBQXlCO0FBQzlDLFVBQU0sVUFBVSxvQkFBSSxJQUF5QjtBQUM3QyxVQUFNLGVBQWUsb0JBQUksSUFBMkI7QUFDcEQsVUFBTSxpQkFBaUIsb0JBQUksSUFBWTtBQUN2QyxVQUFNLGlCQUFpQixvQkFBSSxJQUF5QztBQUNwRSxVQUFNLFlBQVksb0JBQUksSUFBb0I7QUFFMUMsUUFBSSxhQUlPO0FBQ1gsUUFBSSxhQUF5RDtBQUM3RCxRQUFJLGdCQUErQjtBQUNuQyxRQUFJLGdCQUFnQjtBQUVwQixRQUFJLGdCQUFnQjtBQUNsQixXQUFLLGNBQWMsY0FBYyxFQUFFLEtBQUssQ0FBQyxVQUFVO0FBQ2pELFlBQUksQ0FBQyxZQUFZLENBQUMscUJBQXFCLFVBQVUsTUFBTTtBQUNyRCxrQkFBUTtBQUNSLG9CQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFFQSxhQUFTLFlBQWtCO0FBQ3pCLFVBQUksV0FBWSxZQUFXLEtBQUssUUFBUSxRQUFRLElBQUk7QUFDcEQsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQ2xDLFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUFBLElBQ3BDO0FBRUEsYUFBUyxnQkFBcUM7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFDckIsVUFBSSxJQUFLLFFBQU87QUFDaEIsWUFBTSxPQUNKLFFBQVEsa0JBQ1AsTUFBTTtBQUNMLGNBQU0sV0FDSixXQUFXLGdCQUNWLFdBQ0U7QUFDTCxZQUFJLENBQUMsU0FBVSxPQUFNLElBQUksTUFBTSwwQkFBMEI7QUFDekQsZUFBTyxJQUFJLFNBQVM7QUFBQSxNQUN0QjtBQUNGLFVBQUk7QUFDRixjQUFNLEtBQUs7QUFDWCxxQkFBYSxJQUFJLFdBQVc7QUFDNUIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGtCQUFVLElBQUksV0FBVztBQUN6QixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLG1CQUFXLFFBQVEsSUFBSSxXQUFXO0FBQ2xDLGtCQUFVO0FBQ1YsZUFBTztBQUFBLE1BQ1QsUUFBUTtBQUNOLGNBQU07QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxXQUFXLEtBQWdEO0FBQ3hFLFVBQUk7QUFFRixjQUFNLE1BQU0sTUFBTSxNQUFNLE9BQU8sR0FBRyxDQUFDO0FBQ25DLFlBQUksQ0FBQyxJQUFJLEdBQUksUUFBTztBQUNwQixlQUFPLE1BQU0sSUFBSSxZQUFZO0FBQUEsTUFDL0IsUUFBUTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLGNBQWMsVUFBK0M7QUFDMUUsVUFBSSxTQUFVLFFBQU87QUFDckIsWUFBTSxTQUFTLFFBQVEsSUFBSSxRQUFRO0FBQ25DLFVBQUksT0FBUSxRQUFPO0FBQ25CLFlBQU0sV0FBVyxlQUFlLElBQUksUUFBUTtBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUVyQixZQUFNLFFBQVEsWUFBWTtBQUN4QixZQUFJO0FBQ0YsZ0JBQU0sY0FBYyxhQUFhLElBQUksUUFBUTtBQUM3QyxjQUFJLGFBQWE7QUFDZixrQkFBTTtBQUNOLGdCQUFJLFNBQVUsUUFBTztBQUNyQixrQkFBTSxZQUFZLFFBQVEsSUFBSSxRQUFRO0FBQ3RDLGdCQUFJLFVBQVcsUUFBTztBQUFBLFVBQ3hCO0FBQ0EsZ0JBQU0sV0FBVyxjQUFjO0FBQy9CLGNBQUksQ0FBQyxTQUFVLFFBQU87QUFDdEIsY0FBSSxRQUFRLFNBQVMsSUFBSSxRQUFRO0FBQ2pDLGNBQUksQ0FBQyxPQUFPO0FBQ1YsZ0JBQUksZUFBZSxJQUFJLFFBQVEsRUFBRyxRQUFPO0FBQ3pDLGtCQUFNLFVBQVUsTUFBTSxXQUFXLFFBQVE7QUFDekMsZ0JBQUksQ0FBQyxXQUFXLFNBQVUsUUFBTztBQUNqQyxvQkFBUTtBQUFBLFVBQ1Y7QUFFQSxnQkFBTSxNQUFNLE1BQU0sU0FBUyxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUN6RCxjQUFJLFNBQVUsUUFBTztBQUNyQixtQkFBUyxPQUFPLFFBQVE7QUFDeEIsa0JBQVEsSUFBSSxVQUFVLEdBQUc7QUFDekIsaUJBQU87QUFBQSxRQUNULFFBQVE7QUFDTixtQkFBUyxPQUFPLFFBQVE7QUFDeEIsaUJBQU87QUFBQSxRQUNULFVBQUU7QUFDQSx5QkFBZSxPQUFPLFFBQVE7QUFBQSxRQUNoQztBQUFBLE1BQ0YsR0FBRztBQUNILHFCQUFlLElBQUksVUFBVSxJQUFJO0FBQ2pDLGFBQU87QUFBQSxJQUNUO0FBRUEsYUFBUyxRQUFRLFNBQVMsR0FBUztBQUNqQztBQUNBLG1CQUFhO0FBQ2Isc0JBQWdCO0FBQ2hCLFVBQUksQ0FBQyxXQUFZO0FBQ2pCLFlBQU0sU0FBUztBQUNmLG1CQUFhO0FBQ2IsVUFBSTtBQUNGLFlBQUksU0FBUyxLQUFLLE9BQU8sT0FBTyxLQUFLLEtBQUsseUJBQXlCO0FBQ2pFLGdCQUFNLElBQUksSUFBSTtBQUNkLGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsQ0FBQztBQUMxQyxpQkFBTyxLQUFLLEtBQUssaUJBQWlCLE9BQU8sS0FBSyxLQUFLLE9BQU8sQ0FBQztBQUMzRCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLEdBQUcsSUFBSSxTQUFTLEdBQUk7QUFDN0QsaUJBQU8sT0FBTyxLQUFLLElBQUksU0FBUyxHQUFJO0FBQUEsUUFDdEMsT0FBTztBQUNMLGlCQUFPLE9BQU8sS0FBSztBQUFBLFFBQ3JCO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFFQSxhQUFTLFlBQVksS0FBYSxNQUFzQixLQUFtQjtBQUN6RSxzQkFBZ0I7QUFDaEIsV0FBSyxjQUFjLEdBQUcsRUFBRSxLQUFLLENBQUMsV0FBVztBQUN2QyxZQUFJLFFBQVEsaUJBQWlCLGtCQUFrQixLQUFLO0FBQ2xELDBCQUFnQjtBQUFBLFFBQ2xCO0FBQ0EsWUFBSSxZQUFZLFFBQVEsaUJBQWlCLENBQUMsVUFBVSxDQUFDLE9BQU8sQ0FBQyxTQUFTO0FBQ3BFO0FBQUEsUUFDRjtBQUNBLFlBQUksSUFBSSxVQUFVLGFBQWE7QUFDN0IsdUJBQWEsRUFBQyxLQUFLLEtBQUk7QUFDdkI7QUFBQSxRQUNGO0FBQ0EsY0FBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGNBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsY0FBTSxZQUFZLFFBQVEsS0FBSyxVQUFVLENBQUM7QUFDMUMsZUFBTyxTQUFTO0FBQ2hCLGVBQU8sT0FBTyxLQUFLLFFBQVE7QUFDM0IsZUFBTyxRQUFRLElBQUk7QUFDbkIsYUFBSyxRQUFRLE9BQU87QUFDcEIsY0FBTSxTQUFTLEtBQUssSUFBSSxHQUFHLEtBQUssVUFBVSxDQUFDO0FBQzNDLFlBQUksU0FBUyxLQUFLLEtBQUssS0FBSyx5QkFBeUI7QUFDbkQsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsZUFBSyxLQUFLLGlCQUFpQixHQUFHLENBQUM7QUFDL0IsZUFBSyxLQUFLLHdCQUF3QixXQUFXLElBQUksU0FBUyxHQUFJO0FBQUEsUUFDaEUsT0FBTztBQUNMLGVBQUssS0FBSyxRQUFRO0FBQUEsUUFDcEI7QUFDQSxlQUFPLFVBQVUsTUFBTTtBQUNyQixjQUFJLFlBQVksV0FBVyxRQUFRO0FBQ2pDLHlCQUFhO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLE1BQU07QUFDYixxQkFBYSxFQUFDLEtBQUssUUFBUSxLQUFJO0FBQUEsTUFDakMsQ0FBQztBQUFBLElBQ0g7QUFFQSxhQUFTLFFBQVEsVUFBa0IsT0FBdUIsQ0FBQyxHQUFTO0FBQ2xFLFVBQUksU0FBVTtBQUNkLFVBQUksWUFBWSxRQUFRLFlBQVksa0JBQWtCLFNBQVU7QUFDaEUsY0FBUSxLQUFLLFVBQVUsQ0FBQztBQUN4QixZQUFNLE1BQU0sRUFBRTtBQUNkLFlBQU0sV0FBVyxjQUFjO0FBQy9CLFVBQUksQ0FBQyxZQUFZLFNBQVMsVUFBVSxhQUFhO0FBQy9DLHFCQUFhLEVBQUMsS0FBSyxVQUFVLEtBQUk7QUFDakM7QUFBQSxNQUNGO0FBQ0Esa0JBQVksVUFBVSxNQUFNLEdBQUc7QUFBQSxJQUNqQztBQUVBLG1CQUFlLFNBQXdCO0FBQ3JDLFVBQUksU0FBVTtBQUNkLFlBQU0sV0FBVyxjQUFjO0FBQy9CLFVBQUksQ0FBQyxTQUFVO0FBQ2YsVUFBSSxTQUFTLFVBQVUsYUFBYTtBQUNsQyxZQUFJO0FBQ0YsZ0JBQU0sU0FBUyxPQUFPO0FBQUEsUUFDeEIsUUFBUTtBQUNOO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLFNBQVMsVUFBVSxXQUFXO0FBQ2hDLGNBQU0sTUFBTTtBQUNaLFlBQUksY0FBYyxDQUFDLFVBQVU7QUFDM0IsZ0JBQU0sRUFBQyxLQUFLLEtBQUksSUFBSTtBQUNwQix1QkFBYTtBQUNiLHNCQUFZLEtBQUssTUFBTSxhQUFhO0FBQUEsUUFDdEM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUVBLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUNsQyxVQUFNLE1BQU8sV0FBaUM7QUFDOUMsUUFBSSxLQUFLLGtCQUFrQjtBQUN6QixZQUFNLFlBQVksTUFBTTtBQUN0QixhQUFLLE9BQU87QUFBQSxNQUNkO0FBQ0EsVUFBSSxpQkFBaUIsZUFBZSxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUNyRSxVQUFJLGlCQUFpQixXQUFXLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQUEsSUFDbkU7QUFFQSxXQUFPO0FBQUEsTUFDTCxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQTtBQUFBLE1BQ0EsTUFBTSxLQUFLLFFBQVE7QUFDakIsWUFBSSxTQUFVLFFBQU8sRUFBQyxRQUFRLENBQUMsR0FBRyxRQUFRLE9BQU8sS0FBSyxNQUFNLEVBQUM7QUFDN0QsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFFBQVE7QUFBQSxVQUNaLE9BQU8sUUFBUSxNQUFNLEVBQUUsSUFBSSxDQUFDLENBQUMsS0FBSyxHQUFHLE1BQU07QUFDekMsMkJBQWUsSUFBSSxHQUFHO0FBQ3RCLGtCQUFNLFFBQVEsWUFBWTtBQUN4QixvQkFBTSxRQUFRLE1BQU0sV0FBVyxHQUFHO0FBQ2xDLGtCQUFJLENBQUMsU0FBUyxVQUFVO0FBQ3RCLHVCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsY0FDRjtBQUNBLGtCQUFJLEtBQUs7QUFDUCxvQkFBSTtBQUNGLHdCQUFNLE1BQU0sTUFBTSxJQUFJLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3BELHNCQUFJLFVBQVU7QUFDWiwyQkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGtCQUNGO0FBQ0EsMEJBQVEsSUFBSSxLQUFLLEdBQUc7QUFDcEIseUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxnQkFDRixRQUFRO0FBQ04seUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxnQkFDRjtBQUFBLGNBQ0Y7QUFDQSx1QkFBUyxJQUFJLEtBQUssS0FBSztBQUN2QixxQkFBTyxLQUFLLEdBQUc7QUFBQSxZQUNqQixHQUFHO0FBQ0gsa0JBQU0sVUFBVSxLQUFLLFFBQVEsTUFBTTtBQUNqQyxrQkFBSSxhQUFhLElBQUksR0FBRyxNQUFNLFNBQVM7QUFDckMsNkJBQWEsT0FBTyxHQUFHO0FBQUEsY0FDekI7QUFBQSxZQUNGLENBQUM7QUFDRCx5QkFBYSxJQUFJLEtBQUssT0FBTztBQUM3QixtQkFBTztBQUFBLFVBQ1QsQ0FBQztBQUFBLFFBQ0g7QUFDQSxlQUFPLEVBQUMsUUFBUSxPQUFNO0FBQUEsTUFDeEI7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0EsUUFBUSxVQUFVLE9BQU8sQ0FBQyxHQUFHO0FBQzNCLFlBQUksWUFBWSxNQUFPO0FBQ3ZCLGNBQU0sV0FBVyxjQUFjO0FBQy9CLFlBQUksQ0FBQyxZQUFZLFNBQVMsVUFBVSxlQUFlLENBQUMsUUFBUztBQUM3RCxjQUFNLFNBQVMsS0FBSyxZQUFZO0FBQ2hDLGNBQU0sSUFBSSxJQUFJO0FBQ2QsY0FBTSxPQUFPLFVBQVUsSUFBSSxRQUFRO0FBQ25DLFlBQUksU0FBUyxLQUFLLFNBQVMsVUFBYSxJQUFJLE9BQU8sT0FBUTtBQUMzRCxrQkFBVSxJQUFJLFVBQVUsQ0FBQztBQUV6QixhQUFLLGNBQWMsUUFBUSxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQzVDLGNBQUksWUFBWSxTQUFTLENBQUMsVUFBVSxDQUFDLE9BQU8sQ0FBQyxRQUFTO0FBQ3RELGdCQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsZ0JBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsaUJBQU8sU0FBUztBQUNoQixnQkFBTSxXQUFXLEtBQUssUUFBUTtBQUM5QixnQkFBTSxTQUFTLEtBQUssVUFBVTtBQUM5QixjQUFJLE9BQU8sY0FBYztBQUN2QixtQkFBTyxhQUFhLFFBQ2xCLFNBQVMsSUFDTCxLQUFLLElBQUksTUFBTSxZQUFZLEtBQUssT0FBTyxJQUFJLElBQUksS0FBSyxNQUFNLElBQzFEO0FBQUEsVUFDUjtBQUNBLGVBQUssS0FBSyxRQUFRLFFBQVEsS0FBSyxVQUFVLENBQUM7QUFDMUMsaUJBQU8sUUFBUSxJQUFJO0FBQ25CLGVBQUssUUFBUSxPQUFPO0FBQ3BCLGlCQUFPLE1BQU07QUFBQSxRQUNmLENBQUM7QUFBQSxNQUNIO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFDYiw0QkFBb0I7QUFDcEIsZ0JBQVEsUUFBUSxJQUFJO0FBQ3BCLGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUFBLE1BQzFEO0FBQUEsTUFDQSxhQUFhO0FBQ1gsNEJBQW9CO0FBQ3BCLGdCQUFRLENBQUM7QUFDVCxrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFDeEQsZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUFBLE1BQ2YsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxVQUFVO0FBQ1IsbUJBQVc7QUFDWCxnQkFBUTtBQUNSLGNBQU0sTUFBTTtBQUNaLGNBQU0sVUFBVTtBQUNoQixjQUFNO0FBQ04scUJBQWE7QUFDYixrQkFBVTtBQUNWLGtCQUFVO0FBQ1YsYUFBSyxTQUFTLFFBQVEsRUFBRSxNQUFNLE1BQU07QUFBQSxRQUFDLENBQUM7QUFBQSxNQUN4QztBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUMxYk8sTUFBTSxhQVVUO0FBQUEsSUFDRixPQUFPO0FBQUEsTUFDTCxPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxRQUFRO0FBQUEsTUFDUixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsSUFDYjtBQUFBLElBQ0EsT0FBTztBQUFBLE1BQ0wsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLElBQ2I7QUFBQSxJQUNBLE9BQU87QUFBQSxNQUNMLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxJQUNiO0FBQUEsSUFDQSxPQUFPO0FBQUEsTUFDTCxPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxRQUFRO0FBQUEsTUFDUixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsSUFDYjtBQUFBLElBQ0EsT0FBTztBQUFBLE1BQ0wsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLElBQ2I7QUFBQSxFQUNGO0FBRU8sTUFBTSxlQUFpQztBQUFBLElBQzVDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsTUFDZCxjQUFjO0FBQUEsTUFDZCxlQUFlO0FBQUEsTUFDZixlQUFlO0FBQUEsTUFDZixnQkFBZ0I7QUFBQSxNQUNoQixlQUFlLEVBQUUsR0FBRyxNQUFNLEdBQUcsTUFBTSxhQUFhLEtBQUs7QUFBQSxNQUNyRCxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsUUFDUixFQUFFLE1BQU0sUUFBUSxNQUFNLDJCQUEyQjtBQUFBLFFBQ2pELEVBQUUsTUFBTSxRQUFRLFFBQVEsYUFBYTtBQUFBLFFBQ3JDLEVBQUUsTUFBTSxRQUFRLE1BQU0sbUNBQW1DO0FBQUEsUUFDekQsRUFBRSxNQUFNLFFBQVEsUUFBUSxhQUFhO0FBQUEsUUFDckMsRUFBRSxNQUFNLFFBQVEsTUFBTSx5Q0FBeUM7QUFBQSxRQUMvRCxFQUFFLE1BQU0sUUFBUSxRQUFRLGFBQWE7QUFBQSxRQUNyQyxFQUFFLE1BQU0sUUFBUSxNQUFNLDhCQUE4QjtBQUFBLFFBQ3BELEVBQUUsTUFBTSxRQUFRLFFBQVEsYUFBYTtBQUFBLFFBQ3JDLEVBQUUsTUFBTSxRQUFRLE1BQU0seUJBQXlCO0FBQUEsUUFDL0MsRUFBRSxNQUFNLFFBQVEsUUFBUSxhQUFhO0FBQUEsUUFDckMsRUFBRSxNQUFNLFFBQVEsTUFBTSxnQkFBZ0I7QUFBQSxNQUN4QztBQUFBLE1BQ0EsT0FBTztBQUFBLFFBQ0w7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLFdBQVc7QUFBQSxVQUNYLGNBQWM7QUFBQSxVQUNkLFFBQVE7QUFBQSxVQUNSLFFBQVE7QUFBQSxVQUNSLGFBQWE7QUFBQSxVQUNiLFdBQVc7QUFBQSxRQUNiO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsV0FBVztBQUFBLFVBQ1gsY0FBYztBQUFBLFVBQ2QsUUFBUTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFVBQ1IsYUFBYTtBQUFBLFVBQ2IsV0FBVztBQUFBLFFBQ2I7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxXQUFXO0FBQUEsVUFDWCxjQUFjO0FBQUEsVUFDZCxRQUFRO0FBQUEsVUFDUixRQUFRO0FBQUEsVUFDUixhQUFhO0FBQUEsVUFDYixXQUFXO0FBQUEsUUFDYjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLFdBQVc7QUFBQSxVQUNYLGNBQWM7QUFBQSxVQUNkLFFBQVE7QUFBQSxVQUNSLFFBQVE7QUFBQSxVQUNSLGFBQWE7QUFBQSxVQUNiLFdBQVc7QUFBQSxRQUNiO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsV0FBVztBQUFBLFVBQ1gsY0FBYztBQUFBLFVBQ2QsUUFBUTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFVBQ1IsYUFBYTtBQUFBLFVBQ2IsV0FBVztBQUFBLFFBQ2I7QUFBQSxNQUNGO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxFQUFFLElBQUksbUJBQW1CLE9BQU8seUJBQXlCLE9BQU8sUUFBUTtBQUFBLFFBQ3hFLEVBQUUsSUFBSSxtQkFBbUIsT0FBTyx5QkFBeUIsT0FBTyxRQUFRO0FBQUEsUUFDeEUsRUFBRSxJQUFJLG1CQUFtQixPQUFPLHVCQUF1QixPQUFPLFFBQVE7QUFBQSxRQUN0RSxFQUFFLElBQUksbUJBQW1CLE9BQU8sMEJBQTBCLE9BQU8sUUFBUTtBQUFBLFFBQ3pFLEVBQUUsSUFBSSxtQkFBbUIsT0FBTyx3QkFBd0IsT0FBTyxRQUFRO0FBQUEsUUFDdkU7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFNBQVM7QUFBQSxVQUNULFdBQVc7QUFBQSxRQUNiO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsTUFDZCxjQUFjO0FBQUEsTUFDZCxlQUFlO0FBQUEsTUFDZixlQUFlO0FBQUEsTUFDZixnQkFBZ0I7QUFBQSxNQUNoQixlQUFlLEVBQUUsR0FBRyxLQUFLLEdBQUcsTUFBTSxhQUFhLEtBQUs7QUFBQSxNQUNwRCxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsUUFDUixFQUFFLE1BQU0sUUFBUSxNQUFNLDhDQUE4QztBQUFBLFFBQ3BFLEVBQUUsTUFBTSxRQUFRLFFBQVEsYUFBYTtBQUFBLFFBQ3JDLEVBQUUsTUFBTSxRQUFRLE1BQU0sd0JBQXdCO0FBQUEsUUFDOUMsRUFBRSxNQUFNLFFBQVEsUUFBUSxhQUFhO0FBQUEsUUFDckMsRUFBRSxNQUFNLFFBQVEsTUFBTSwrQkFBK0I7QUFBQSxRQUNyRCxFQUFFLE1BQU0sUUFBUSxRQUFRLGFBQWE7QUFBQSxRQUNyQyxFQUFFLE1BQU0sUUFBUSxNQUFNLDBDQUEwQztBQUFBLFFBQ2hFLEVBQUUsTUFBTSxRQUFRLFFBQVEsYUFBYTtBQUFBLFFBQ3JDLEVBQUUsTUFBTSxRQUFRLE1BQU0sOEJBQThCO0FBQUEsUUFDcEQsRUFBRSxNQUFNLFFBQVEsUUFBUSxhQUFhO0FBQUEsUUFDckMsRUFBRSxNQUFNLFFBQVEsTUFBTSxrQkFBa0I7QUFBQSxNQUMxQztBQUFBLE1BQ0EsT0FBTztBQUFBLFFBQ0w7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLFdBQVc7QUFBQSxVQUNYLGNBQWM7QUFBQSxVQUNkLFFBQVE7QUFBQSxVQUNSLFFBQVE7QUFBQSxVQUNSLGFBQWE7QUFBQSxVQUNiLFdBQVc7QUFBQSxRQUNiO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsV0FBVztBQUFBLFVBQ1gsY0FBYztBQUFBLFVBQ2QsUUFBUTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFVBQ1IsYUFBYTtBQUFBLFVBQ2IsV0FBVztBQUFBLFFBQ2I7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxXQUFXO0FBQUEsVUFDWCxjQUFjO0FBQUEsVUFDZCxRQUFRO0FBQUEsVUFDUixRQUFRO0FBQUEsVUFDUixhQUFhO0FBQUEsVUFDYixXQUFXO0FBQUEsUUFDYjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLFdBQVc7QUFBQSxVQUNYLGNBQWM7QUFBQSxVQUNkLFFBQVE7QUFBQSxVQUNSLFFBQVE7QUFBQSxVQUNSLGFBQWE7QUFBQSxVQUNiLFdBQVc7QUFBQSxRQUNiO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsV0FBVztBQUFBLFVBQ1gsY0FBYztBQUFBLFVBQ2QsUUFBUTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFVBQ1IsYUFBYTtBQUFBLFVBQ2IsV0FBVztBQUFBLFFBQ2I7QUFBQSxNQUNGO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxFQUFFLElBQUksbUJBQW1CLE9BQU8sNEJBQTRCLE9BQU8sUUFBUTtBQUFBLFFBQzNFLEVBQUUsSUFBSSxtQkFBbUIsT0FBTyx5QkFBeUIsT0FBTyxRQUFRO0FBQUEsUUFDeEUsRUFBRSxJQUFJLG1CQUFtQixPQUFPLHdCQUF3QixPQUFPLFFBQVE7QUFBQSxRQUN2RSxFQUFFLElBQUksbUJBQW1CLE9BQU8scUJBQXFCLE9BQU8sUUFBUTtBQUFBLFFBQ3BFLEVBQUUsSUFBSSxtQkFBbUIsT0FBTyxvQkFBb0IsT0FBTyxRQUFRO0FBQUEsUUFDbkU7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxVQUNQLFNBQVM7QUFBQSxVQUNULFdBQVc7QUFBQSxRQUNiO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixhQUFhO0FBQUEsTUFDYixjQUFjO0FBQUEsTUFDZCxjQUFjO0FBQUEsTUFDZCxlQUFlO0FBQUEsTUFDZixlQUFlO0FBQUEsTUFDZixnQkFBZ0I7QUFBQSxNQUNoQixlQUFlLEVBQUUsR0FBRyxLQUFLLEdBQUcsTUFBTSxhQUFhLEtBQUs7QUFBQSxNQUNwRCxXQUFXO0FBQUEsTUFDWCxVQUFVO0FBQUEsUUFDUixFQUFFLE1BQU0sUUFBUSxNQUFNLGtEQUFrRDtBQUFBLFFBQ3hFLEVBQUUsTUFBTSxRQUFRLFFBQVEsYUFBYTtBQUFBLFFBQ3JDLEVBQUUsTUFBTSxRQUFRLE1BQU0sd0JBQXdCO0FBQUEsUUFDOUMsRUFBRSxNQUFNLFFBQVEsUUFBUSxhQUFhO0FBQUEsUUFDckMsRUFBRSxNQUFNLFFBQVEsTUFBTSxnREFBZ0Q7QUFBQSxRQUN0RSxFQUFFLE1BQU0sUUFBUSxRQUFRLGFBQWE7QUFBQSxRQUNyQyxFQUFFLE1BQU0sUUFBUSxNQUFNLDJDQUEyQztBQUFBLFFBQ2pFLEVBQUUsTUFBTSxRQUFRLFFBQVEsYUFBYTtBQUFBLFFBQ3JDLEVBQUUsTUFBTSxRQUFRLE1BQU0sNkJBQTZCO0FBQUEsUUFDbkQsRUFBRSxNQUFNLFFBQVEsUUFBUSxhQUFhO0FBQUEsUUFDckMsRUFBRSxNQUFNLFFBQVEsTUFBTSxJQUFJO0FBQUEsTUFDNUI7QUFBQSxNQUNBLE9BQU87QUFBQSxRQUNMO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxXQUFXO0FBQUEsVUFDWCxjQUFjO0FBQUEsVUFDZCxRQUFRO0FBQUEsVUFDUixRQUFRO0FBQUEsVUFDUixhQUFhO0FBQUEsVUFDYixXQUFXO0FBQUEsUUFDYjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLFdBQVc7QUFBQSxVQUNYLGNBQWM7QUFBQSxVQUNkLFFBQVE7QUFBQSxVQUNSLFFBQVE7QUFBQSxVQUNSLGFBQWE7QUFBQSxVQUNiLFdBQVc7QUFBQSxRQUNiO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsV0FBVztBQUFBLFVBQ1gsY0FBYztBQUFBLFVBQ2QsUUFBUTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFVBQ1IsYUFBYTtBQUFBLFVBQ2IsV0FBVztBQUFBLFFBQ2I7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxXQUFXO0FBQUEsVUFDWCxjQUFjO0FBQUEsVUFDZCxRQUFRO0FBQUEsVUFDUixRQUFRO0FBQUEsVUFDUixhQUFhO0FBQUEsVUFDYixXQUFXO0FBQUEsUUFDYjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLFdBQVc7QUFBQSxVQUNYLGNBQWM7QUFBQSxVQUNkLFFBQVE7QUFBQSxVQUNSLFFBQVE7QUFBQSxVQUNSLGFBQWE7QUFBQSxVQUNiLFdBQVc7QUFBQSxRQUNiO0FBQUEsTUFDRjtBQUFBLE1BQ0EsT0FBTztBQUFBLFFBQ0wsRUFBRSxJQUFJLG1CQUFtQixPQUFPLHdCQUF3QixPQUFPLFFBQVE7QUFBQSxRQUN2RSxFQUFFLElBQUksbUJBQW1CLE9BQU8sNkJBQTZCLE9BQU8sUUFBUTtBQUFBLFFBQzVFLEVBQUUsSUFBSSxtQkFBbUIsT0FBTywyQkFBMkIsT0FBTyxRQUFRO0FBQUEsUUFDMUUsRUFBRSxJQUFJLG1CQUFtQixPQUFPLDZCQUE2QixPQUFPLFFBQVE7QUFBQSxRQUM1RSxFQUFFLElBQUksbUJBQW1CLE9BQU8sMEJBQTBCLE9BQU8sUUFBUTtBQUFBLFFBQ3pFO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxTQUFTO0FBQUEsVUFDVCxXQUFXO0FBQUEsUUFDYjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLE1BQ2IsY0FBYztBQUFBLE1BQ2QsY0FBYztBQUFBLE1BQ2QsZUFBZTtBQUFBLE1BQ2YsZUFBZTtBQUFBLE1BQ2YsZ0JBQWdCO0FBQUEsTUFDaEIsZUFBZSxFQUFFLEdBQUcsTUFBTSxHQUFHLE1BQU0sYUFBYSxJQUFLO0FBQUEsTUFDckQsV0FBVztBQUFBLE1BQ1gsVUFBVTtBQUFBLFFBQ1IsRUFBRSxNQUFNLFFBQVEsTUFBTSwyQ0FBMkM7QUFBQSxRQUNqRSxFQUFFLE1BQU0sUUFBUSxRQUFRLGFBQWE7QUFBQSxRQUNyQyxFQUFFLE1BQU0sUUFBUSxNQUFNLHVDQUF1QztBQUFBLFFBQzdELEVBQUUsTUFBTSxRQUFRLFFBQVEsYUFBYTtBQUFBLFFBQ3JDLEVBQUUsTUFBTSxRQUFRLE1BQU0sK0JBQStCO0FBQUEsUUFDckQsRUFBRSxNQUFNLFFBQVEsUUFBUSxhQUFhO0FBQUEsUUFDckMsRUFBRSxNQUFNLFFBQVEsTUFBTSxrQ0FBa0M7QUFBQSxRQUN4RCxFQUFFLE1BQU0sUUFBUSxRQUFRLGFBQWE7QUFBQSxRQUNyQyxFQUFFLE1BQU0sUUFBUSxNQUFNLDhCQUE4QjtBQUFBLFFBQ3BELEVBQUUsTUFBTSxRQUFRLFFBQVEsYUFBYTtBQUFBLFFBQ3JDLEVBQUUsTUFBTSxRQUFRLE1BQU0scUJBQXFCO0FBQUEsTUFDN0M7QUFBQSxNQUNBLE9BQU87QUFBQSxRQUNMO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxXQUFXO0FBQUEsVUFDWCxjQUFjO0FBQUEsVUFDZCxRQUFRO0FBQUEsVUFDUixRQUFRO0FBQUEsVUFDUixhQUFhO0FBQUEsVUFDYixXQUFXO0FBQUEsUUFDYjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLFdBQVc7QUFBQSxVQUNYLGNBQWM7QUFBQSxVQUNkLFFBQVE7QUFBQSxVQUNSLFFBQVE7QUFBQSxVQUNSLGFBQWE7QUFBQSxVQUNiLFdBQVc7QUFBQSxRQUNiO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osT0FBTztBQUFBLFVBQ1AsV0FBVztBQUFBLFVBQ1gsY0FBYztBQUFBLFVBQ2QsUUFBUTtBQUFBLFVBQ1IsUUFBUTtBQUFBLFVBQ1IsYUFBYTtBQUFBLFVBQ2IsV0FBVztBQUFBLFFBQ2I7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxXQUFXO0FBQUEsVUFDWCxjQUFjO0FBQUEsVUFDZCxRQUFRO0FBQUEsVUFDUixRQUFRO0FBQUEsVUFDUixhQUFhO0FBQUEsVUFDYixXQUFXO0FBQUEsUUFDYjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE9BQU87QUFBQSxVQUNQLFdBQVc7QUFBQSxVQUNYLGNBQWM7QUFBQSxVQUNkLFFBQVE7QUFBQSxVQUNSLFFBQVE7QUFBQSxVQUNSLGFBQWE7QUFBQSxVQUNiLFdBQVc7QUFBQSxRQUNiO0FBQUEsTUFDRjtBQUFBLE1BQ0EsT0FBTztBQUFBLFFBQ0wsRUFBRSxJQUFJLG1CQUFtQixPQUFPLGdDQUFnQyxPQUFPLFFBQVE7QUFBQSxRQUMvRSxFQUFFLElBQUksbUJBQW1CLE9BQU8sMkJBQTJCLE9BQU8sUUFBUTtBQUFBLFFBQzFFLEVBQUUsSUFBSSxtQkFBbUIsT0FBTywyQkFBMkIsT0FBTyxRQUFRO0FBQUEsUUFDMUUsRUFBRSxJQUFJLG1CQUFtQixPQUFPLG1DQUFtQyxPQUFPLFFBQVE7QUFBQSxRQUNsRixFQUFFLElBQUksbUJBQW1CLE9BQU8sNkJBQTZCLE9BQU8sUUFBUTtBQUFBLFFBQzVFO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxTQUFTO0FBQUEsVUFDVCxXQUFXO0FBQUEsUUFDYjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDaGJBLHNCQUFtQjtBQXNDbkIsTUFBTSxXQUFXO0FBQ2pCLE1BQU0sV0FBVztBQUVWLE1BQU0sa0JBQU4sY0FBOEIsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDeEMsZUFBK0IsYUFBYSxDQUFDO0FBQUEsSUFDN0MsaUJBQWlCLG9CQUFJLElBQWU7QUFBQSxJQUNwQyxrQkFBa0I7QUFBQSxJQUNsQixpQkFBaUI7QUFBQSxJQUNqQixVQUFVO0FBQUE7QUFBQSxJQUdWLFlBQVksRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxJQUN6QyxZQUFZLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUE7QUFBQSxJQUd6QztBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLGFBQTBCLENBQUM7QUFBQSxJQUMzQixvQkFBb0I7QUFBQTtBQUFBLElBR3BCLFlBQWdDLENBQUM7QUFBQSxJQUNqQyxlQUE4QixDQUFDO0FBQUEsSUFDL0Isa0JBQWtCO0FBQUEsSUFDbEIsb0JBQW9CO0FBQUEsSUFDcEIsaUJBQWlCO0FBQUEsSUFDakIsZ0JBQWdCO0FBQUE7QUFBQSxJQUdoQjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFUixjQUFjO0FBQ1osWUFBTSxFQUFFLEtBQUssa0JBQWtCLENBQUM7QUFBQSxJQUNsQztBQUFBLElBRU8sV0FBVyxJQUFzQjtBQUN0QyxXQUFLLGtCQUFrQjtBQUFBLElBQ3pCO0FBQUEsSUFFTyxVQUFnQjtBQUNyQixpQkFBVyxPQUFPLGNBQWM7QUFDOUIsWUFBSSxDQUFDLEtBQUssU0FBUyxPQUFPLElBQUksVUFBVSxHQUFHO0FBQ3pDLGVBQUssS0FBSyxNQUFNLElBQUksWUFBWSxJQUFJLFdBQVc7QUFBQSxRQUNqRDtBQUNBLFlBQUksQ0FBQyxLQUFLLFNBQVMsT0FBTyxJQUFJLFdBQVcsR0FBRztBQUMxQyxlQUFLLEtBQUssTUFBTSxJQUFJLGFBQWEsSUFBSSxZQUFZO0FBQUEsUUFDbkQ7QUFDQSxZQUFJLENBQUMsS0FBSyxTQUFTLE9BQU8sSUFBSSxZQUFZLEdBQUc7QUFDM0MsZUFBSyxLQUFLLE1BQU0sSUFBSSxjQUFjLElBQUksYUFBYTtBQUFBLFFBQ3JEO0FBQ0EsWUFBSSxDQUFDLEtBQUssU0FBUyxPQUFPLElBQUksYUFBYSxHQUFHO0FBQzVDLGVBQUssS0FBSyxNQUFNLElBQUksZUFBZSxJQUFJLGNBQWM7QUFBQSxRQUN2RDtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxTQUFlO0FBQ3BCLFdBQUssVUFBVTtBQUNmLFdBQUssWUFBWSxDQUFDO0FBQ2xCLFdBQUssZUFBZSxDQUFDO0FBQ3JCLFdBQUssYUFBYSxDQUFDO0FBQ25CLFdBQUssZUFBZSxNQUFNO0FBQzFCLFdBQUssa0JBQWtCO0FBR3ZCLFdBQUssZ0JBQWdCLEtBQUssSUFDdkIsVUFBVSxHQUFHLEdBQUcsS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLFFBQVEsUUFBUSxFQUM3RCxVQUFVLEdBQUcsQ0FBQyxFQUNkLFNBQVMsQ0FBQztBQUdiLFdBQUssYUFBYSxTQUFTLGNBQWMsUUFBUTtBQUNqRCxXQUFLLFdBQVcsUUFBUTtBQUN4QixXQUFLLFdBQVcsU0FBUztBQUN6QixXQUFLLFVBQVUsS0FBSyxXQUFXLFdBQVcsSUFBSTtBQUU5QyxVQUFJLEtBQUssU0FBUyxPQUFPLG1CQUFtQixHQUFHO0FBQzdDLGFBQUssWUFBWSxLQUFLLFNBQVMsSUFBSSxtQkFBbUI7QUFBQSxNQUN4RCxPQUFPO0FBQ0wsYUFBSyxZQUFZLEtBQUssU0FBUyxhQUFhLHFCQUFxQixVQUFVLFFBQVE7QUFBQSxNQUNyRjtBQUdBLFdBQUssV0FBVyxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsS0FBSyxhQUFhLFdBQVcsRUFBRSxTQUFTLENBQUM7QUFDOUUsV0FBSyxnQkFBZ0IsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLG1CQUFtQixFQUFFLFNBQVMsQ0FBQztBQUN6RSxXQUFLLGFBQWEsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLEtBQUssYUFBYSxhQUFhLEVBQUUsU0FBUyxDQUFDO0FBQ2xGLFdBQUssWUFBWSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsS0FBSyxhQUFhLFlBQVksRUFBRSxTQUFTLENBQUMsRUFBRSxTQUFTLENBQUM7QUFHNUYsV0FBSyxTQUFTLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxDQUFDO0FBRzVDLFdBQUssZUFBZSxhQUFhLENBQUMsR0FBRyxJQUFJO0FBRXpDLFdBQUssZ0JBQWdCLE1BQU0sS0FBSyxXQUFXO0FBQzNDLFdBQUssc0JBQXNCLE1BQU0sS0FBSyxXQUFXO0FBQ2pELFdBQUssTUFBTSxHQUFHLFVBQVUsS0FBSyxhQUFhO0FBQzFDLGFBQU8saUJBQWlCLFVBQVUsS0FBSyxtQkFBbUI7QUFFMUQsV0FBSyxPQUFPLEtBQUssWUFBWSxNQUFNO0FBQ2pDLFlBQUksS0FBSyxjQUFlLE1BQUssTUFBTSxJQUFJLFVBQVUsS0FBSyxhQUFhO0FBQ25FLFlBQUksS0FBSyxvQkFBcUIsUUFBTyxvQkFBb0IsVUFBVSxLQUFLLG1CQUFtQjtBQUFBLE1BQzdGLENBQUM7QUFFRCxXQUFLLFdBQVc7QUFDaEIsV0FBSyxrQkFBa0I7QUFBQSxJQUN6QjtBQUFBLElBRU8sZUFBZSxPQUF1QixlQUFlLE9BQWE7QUFDdkUsV0FBSyxlQUFlO0FBQ3BCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssZUFBZSxNQUFNO0FBQzFCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssYUFBYSxDQUFDO0FBQ25CLFdBQUssWUFBWSxDQUFDO0FBQ2xCLFdBQUssZUFBZSxDQUFDO0FBRXJCLFdBQUssU0FBUyxXQUFXLE1BQU0sV0FBVztBQUMxQyxXQUFLLFdBQVcsV0FBVyxNQUFNLGFBQWE7QUFDOUMsV0FBSyxVQUFVLFdBQVcsTUFBTSxZQUFZO0FBRTVDLFdBQUssUUFBUSxVQUFVLEdBQUcsR0FBRyxVQUFVLFFBQVE7QUFDL0MsV0FBSyxVQUFVLE1BQU07QUFFckIsVUFBSSxjQUFjO0FBRWhCLGFBQUssVUFBVSxTQUFTLElBQUk7QUFDNUIsYUFBSyxXQUFXLEtBQUs7QUFBQSxVQUNuQixJQUFJO0FBQUEsVUFDSixJQUFJO0FBQUEsVUFDSixjQUFjO0FBQUEsVUFDZCxlQUFlO0FBQUEsVUFDZixPQUFPO0FBQUEsVUFDUCxNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsUUFDUixDQUFDO0FBQ0QsYUFBSyxlQUFlLElBQUksT0FBTztBQUMvQixhQUFLLGVBQWUsSUFBSSxPQUFPO0FBQy9CLGFBQUssb0JBQW9CO0FBQUEsTUFDM0IsT0FBTztBQUNMLGFBQUssVUFBVSxTQUFTLENBQUM7QUFDekIsYUFBSyxVQUFVLFFBQVE7QUFBQSxNQUN6QjtBQUVBLFdBQUssV0FBVztBQUFBLElBQ2xCO0FBQUEsSUFFTyxrQkFBa0IsT0FBa0IsSUFBWSxJQUFZLFFBQXNCO0FBQ3ZGLFdBQUssZUFBZSxJQUFJLEtBQUs7QUFDN0IsV0FBSyxXQUFXLEtBQUs7QUFBQSxRQUNuQjtBQUFBLFFBQ0E7QUFBQSxRQUNBLGNBQWM7QUFBQSxRQUNkLGVBQWU7QUFBQSxRQUNmO0FBQUEsUUFDQSxNQUFNLEtBQUssV0FBVyxTQUFTLE1BQU07QUFBQSxRQUNyQyxNQUFNO0FBQUEsTUFDUixDQUFDO0FBQ0QsV0FBSyxvQkFBb0I7QUFHekIsWUFBTSxjQUFjLEtBQUssSUFBSSxHQUFHLE9BQU8sS0FBSyxlQUFlLE9BQU8sSUFBSTtBQUN0RSxXQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2QsU0FBUyxLQUFLO0FBQUEsUUFDZCxPQUFPO0FBQUEsUUFDUCxVQUFVO0FBQUEsUUFDVixNQUFNO0FBQUEsTUFDUixDQUFDO0FBRUQsWUFBTSxZQUFZLEtBQUssV0FBVztBQUNsQyxXQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2QsU0FBUyxDQUFDLEtBQUssWUFBWSxLQUFLLFNBQVM7QUFBQSxRQUN6QyxRQUFRLFlBQVk7QUFBQSxRQUNwQixRQUFRLFlBQVk7QUFBQSxRQUNwQixVQUFVO0FBQUEsUUFDVixNQUFNO0FBQUEsUUFDTixNQUFNO0FBQUEsTUFDUixDQUFDO0FBR0QsWUFBTSxLQUFLLEtBQUssVUFBVSxJQUFJLEtBQUssS0FBSyxVQUFVO0FBQ2xELFlBQU0sS0FBSyxLQUFLLFVBQVUsSUFBSSxLQUFLLEtBQUssVUFBVTtBQUNsRCxZQUFNLFFBQVEsV0FBVyxLQUFLLEVBQUU7QUFDaEMsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsY0FBTSxNQUFPLEtBQUssS0FBSyxJQUFJLElBQUssTUFBTSxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQzdELGNBQU0sTUFBTSxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQ2pDLGFBQUssVUFBVSxLQUFLO0FBQUEsVUFDbEIsR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFVBQ0gsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQUEsVUFDcEIsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJLE1BQU07QUFBQSxVQUMxQixNQUFNLE1BQU0sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUM1QixPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsVUFDTixTQUFTLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUNoQztBQUFBLFVBQ0EsTUFBTSxVQUFVLFVBQVUsWUFBWTtBQUFBLFVBQ3RDLEtBQUssS0FBSyxPQUFPLElBQUksS0FBSyxLQUFLO0FBQUEsVUFDL0IsT0FBTyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsUUFDaEMsQ0FBQztBQUFBLE1BQ0g7QUFFQSxVQUFJLFVBQVUsU0FBUztBQUNyQixhQUFLLGFBQWEsS0FBSyxFQUFFLElBQUksSUFBSSxLQUFLLEdBQUcsUUFBUSxLQUFLLE1BQU0sQ0FBQztBQUFBLE1BQy9EO0FBQUEsSUFDRjtBQUFBLElBRU8sbUJBQXlCO0FBQzlCLFdBQUssa0JBQWtCO0FBQ3ZCLFdBQUssV0FBVyxLQUFLO0FBQUEsUUFDbkIsSUFBSTtBQUFBLFFBQ0osSUFBSTtBQUFBLFFBQ0osY0FBYztBQUFBLFFBQ2QsZUFBZTtBQUFBLFFBQ2YsT0FBTztBQUFBLFFBQ1AsTUFBTTtBQUFBLFFBQ04sTUFBTTtBQUFBLE1BQ1IsQ0FBQztBQUNELFdBQUssb0JBQW9CO0FBRXpCLFdBQUssT0FBTyxJQUFJO0FBQUEsUUFDZCxTQUFTLEtBQUs7QUFBQSxRQUNkLE9BQU87QUFBQSxRQUNQLFVBQVU7QUFBQSxRQUNWLE1BQU07QUFBQSxNQUNSLENBQUM7QUFHRCxZQUFNLFVBQVUsQ0FBQyxVQUFVLFNBQVUsVUFBVSxVQUFVLFNBQVUsUUFBUTtBQUMzRSxlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixhQUFLLFVBQVUsS0FBSztBQUFBLFVBQ2xCLEdBQUcsS0FBSyxVQUFVLElBQUksS0FBSyxPQUFPLElBQUksS0FBSyxVQUFVO0FBQUEsVUFDckQsR0FBRyxLQUFLLFVBQVUsSUFBSSxLQUFLLFVBQVUsS0FBSyxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDaEUsS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsVUFDNUIsSUFBSSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDMUIsTUFBTSxJQUFJLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDMUIsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFVBQ04sU0FBUyxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDL0IsT0FBTyxRQUFRLElBQUksUUFBUSxNQUFNO0FBQUEsVUFDakMsTUFBTTtBQUFBLFVBQ04sS0FBSyxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFBQSxVQUMvQixPQUFPLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxRQUNoQyxDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVPLG1CQUF5QjtBQUM5QixZQUFNLEtBQUssS0FBSyxVQUFVLElBQUksS0FBSyxVQUFVLEtBQUssT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUN6RSxZQUFNLEtBQUssS0FBSyxVQUFVLElBQUksS0FBSyxVQUFVLEtBQUssT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUN6RSxlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixjQUFNLE1BQU0sS0FBSyxPQUFPLElBQUksS0FBSyxLQUFLO0FBQ3RDLGNBQU0sTUFBTSxLQUFLLEtBQUssT0FBTyxJQUFJO0FBQ2pDLGFBQUssVUFBVSxLQUFLO0FBQUEsVUFDbEIsR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFVBQ0gsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQUEsVUFDcEIsSUFBSSxLQUFLLElBQUksR0FBRyxJQUFJO0FBQUEsVUFDcEIsTUFBTSxJQUFJLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDMUIsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFVBQ04sU0FBUyxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQUEsVUFDaEMsT0FBTztBQUFBLFVBQ1AsTUFBTTtBQUFBLFVBQ04sS0FBSztBQUFBLFVBQ0wsTUFBTTtBQUFBLFFBQ1IsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFTyxhQUFtQjtBQUN4QixZQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsVUFBSSxDQUFDLEtBQUssY0FBZTtBQUV6QixXQUFLLGNBQWMsUUFBUSxHQUFHLENBQUM7QUFFL0IsVUFBSSxLQUFLLGdCQUFnQjtBQUN2QixhQUFLLFlBQVksRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQ3RDLE9BQU87QUFDTCxjQUFNLEtBQUssU0FBUyxlQUFlLGVBQWU7QUFDbEQsY0FBTSxPQUFPLElBQUksc0JBQXNCO0FBQ3ZDLFlBQUksUUFBUSxLQUFLLFFBQVEsTUFBTSxLQUFLLFNBQVMsSUFBSTtBQUMvQyxlQUFLLFlBQVk7QUFBQSxZQUNmLEdBQUcsS0FBSztBQUFBLFlBQ1IsR0FBRyxLQUFLO0FBQUEsWUFDUixHQUFHLEtBQUs7QUFBQSxZQUNSLEdBQUcsS0FBSztBQUFBLFVBQ1Y7QUFBQSxRQUNGLE9BQU87QUFDTCxlQUFLLFlBQVksRUFBRSxHQUFHLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSyxJQUFJLEtBQUssSUFBSSxFQUFFLEdBQUcsR0FBRyxLQUFLLElBQUksS0FBSyxJQUFJLElBQUksRUFBRTtBQUFBLFFBQ3hGO0FBQUEsTUFDRjtBQUdBLFlBQU0sWUFBWTtBQUNsQixZQUFNLFlBQVksS0FBSyxVQUFVLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxVQUFVLENBQUM7QUFDakUsVUFBSTtBQUNKLFVBQUk7QUFDSixVQUFJLFlBQVksV0FBVztBQUN6QixnQkFBUSxLQUFLLFVBQVU7QUFDdkIsZ0JBQVEsUUFBUTtBQUFBLE1BQ2xCLE9BQU87QUFDTCxnQkFBUSxLQUFLLFVBQVU7QUFDdkIsZ0JBQVEsUUFBUTtBQUFBLE1BQ2xCO0FBRUEsWUFBTSxLQUFLLEtBQUssVUFBVSxJQUFJLEtBQUssVUFBVSxJQUFJO0FBQ2pELFlBQU0sS0FBSyxLQUFLLFVBQVUsSUFBSSxLQUFLLFVBQVUsSUFBSTtBQUVqRCxXQUFLLFlBQVk7QUFBQSxRQUNmLEdBQUcsS0FBSyxRQUFRO0FBQUEsUUFDaEIsR0FBRyxLQUFLLFFBQVE7QUFBQSxRQUNoQixHQUFHO0FBQUEsUUFDSCxHQUFHO0FBQUEsTUFDTDtBQUVBLFdBQUssU0FBUyxZQUFZLElBQUksRUFBRSxFQUFFLGVBQWUsT0FBTyxLQUFLO0FBQzdELFdBQUssY0FBYyxZQUFZLElBQUksRUFBRSxFQUFFLGVBQWUsT0FBTyxLQUFLO0FBR2xFLFlBQU0sV0FBVyxLQUFLLElBQUksSUFBSSxLQUFLLFVBQVUsSUFBSSxLQUFLLFVBQVUsS0FBSyxLQUFLO0FBQzFFLFlBQU0sWUFBWSxLQUFLLElBQUksSUFBSSxLQUFLLFVBQVUsSUFBSSxTQUFTLEtBQUssVUFBVSxJQUFJLEtBQUssVUFBVSxNQUFNLEtBQUs7QUFDeEcsWUFBTSxVQUFVLEtBQUssSUFBSSxJQUFJLEtBQUssVUFBVSxJQUFJLEtBQUssVUFBVSxLQUFLLEtBQUs7QUFDekUsWUFBTSxhQUFhLEtBQUssSUFBSSxJQUFJLEtBQUssVUFBVSxJQUFJLFNBQVMsS0FBSyxVQUFVLElBQUksS0FBSyxVQUFVLE1BQU0sS0FBSztBQUV6RyxZQUFNLFNBQVM7QUFDZixZQUFNLFNBQVM7QUFDZixXQUFLLFNBQVM7QUFBQSxRQUNaLFdBQVc7QUFBQSxRQUNYLFVBQVU7QUFBQSxTQUNULElBQUksV0FBVyxhQUFhO0FBQUEsU0FDNUIsSUFBSSxVQUFVLGNBQWM7QUFBQSxNQUMvQjtBQUNBLFdBQUssY0FBYztBQUFBLFFBQ2pCLFdBQVc7QUFBQSxRQUNYLFVBQVU7QUFBQSxTQUNULElBQUksV0FBVyxhQUFhO0FBQUEsU0FDNUIsSUFBSSxVQUFVLGNBQWM7QUFBQSxNQUMvQjtBQUdBLFlBQU0sSUFBSSxLQUFLLGFBQWE7QUFDNUIsWUFBTSxRQUFRLEtBQUssVUFBVSxJQUFJLEVBQUUsSUFBSSxLQUFLLFVBQVU7QUFDdEQsWUFBTSxRQUFRLEtBQUssVUFBVSxJQUFJLEVBQUUsSUFBSSxLQUFLLFVBQVU7QUFDdEQsWUFBTSxXQUFXLEtBQUssSUFBSSxLQUFLLFVBQVUsSUFBSSxNQUFNLEtBQUssVUFBVSxJQUFJLEVBQUUsV0FBVztBQUNuRixZQUFNLFlBQVksV0FBVztBQUU3QixXQUFLLFdBQVcsWUFBWSxPQUFPLEtBQUssRUFBRSxTQUFTLFNBQVM7QUFDNUQsV0FBSyxVQUFVLFlBQVksT0FBTyxLQUFLLEVBQUUsU0FBUyxTQUFTO0FBQUEsSUFDN0Q7QUFBQSxJQUVPLGVBQWUsSUFBa0I7QUFDdEMsWUFBTSxZQUFZLEtBQUssSUFBSSxJQUFJLElBQUk7QUFDbkMsV0FBSyxXQUFXO0FBR2hCLFVBQUksZUFBZTtBQUNuQixpQkFBVyxRQUFRLEtBQUssWUFBWTtBQUNsQyxZQUFJLENBQUMsS0FBSyxNQUFNO0FBQ2QsZ0JBQU0sUUFBUSxLQUFLLGtCQUFrQixPQUFPO0FBQzVDLGVBQUssa0JBQWtCLEtBQUssZUFBZSxLQUFLLGlCQUFpQixLQUFLLElBQUksR0FBRyxZQUFZLEdBQUcsSUFBSSxRQUFRLFlBQVk7QUFDcEgsY0FBSSxLQUFLLGlCQUFpQixLQUFLLGVBQWUsTUFBTztBQUNuRCxpQkFBSyxnQkFBZ0IsS0FBSztBQUMxQixpQkFBSyxPQUFPO0FBQUEsVUFDZDtBQUNBLHlCQUFlO0FBQUEsUUFDakI7QUFBQSxNQUNGO0FBRUEsVUFBSSxnQkFBZ0IsS0FBSyxtQkFBbUI7QUFDMUMsYUFBSyx1QkFBdUI7QUFDNUIsYUFBSyxvQkFBb0I7QUFBQSxNQUMzQjtBQUdBLFVBQUksS0FBSyxhQUFhLEtBQUssZUFBZSxPQUFPLEdBQUc7QUFDbEQsY0FBTSxNQUFNLEtBQUssSUFBSSxLQUFLLFVBQVUsR0FBRyxJQUFJO0FBQzNDLGNBQU0sSUFBSSxLQUFLLGFBQWE7QUFDNUIsY0FBTSxRQUFRLEtBQUssVUFBVSxJQUFJLEVBQUUsSUFBSSxLQUFLLFVBQVU7QUFDdEQsYUFBSyxXQUFXLElBQUksUUFBUTtBQUM1QixhQUFLLFVBQVUsSUFBSSxRQUFRO0FBQUEsTUFDN0I7QUFHQSxVQUFJLEtBQUssZUFBZSxJQUFJLE9BQU8sR0FBRztBQUNwQyxhQUFLLGtCQUFrQjtBQUN2QixZQUFJLEtBQUssaUJBQWlCLFFBQVEsS0FBSyxVQUFVLFNBQVMsSUFBSTtBQUM1RCxlQUFLLGlCQUFpQjtBQUN0QixlQUFLLFVBQVUsS0FBSztBQUFBLFlBQ2xCLEdBQUcsS0FBSyxVQUFVLElBQUksS0FBSyxPQUFPLElBQUksS0FBSyxVQUFVO0FBQUEsWUFDckQsR0FBRyxLQUFLLFVBQVUsSUFBSSxLQUFLLE9BQU8sSUFBSSxLQUFLLFVBQVUsSUFBSTtBQUFBLFlBQ3pELEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLFlBQzVCLElBQUksTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFlBQzFCLE1BQU0sTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFlBQzVCLE9BQU87QUFBQSxZQUNQLFVBQVU7QUFBQSxZQUNWLE1BQU07QUFBQSxZQUNOLFNBQVMsTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFlBQy9CLE9BQU87QUFBQSxZQUNQLE1BQU07QUFBQSxZQUNOLEtBQUs7QUFBQSxZQUNMLE1BQU07QUFBQSxVQUNSLENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRjtBQUVBLFVBQUksS0FBSyxlQUFlLElBQUksT0FBTyxHQUFHO0FBQ3BDLGFBQUssbUJBQW1CO0FBQ3hCLFlBQUksS0FBSyxrQkFBa0IsTUFBTTtBQUMvQixlQUFLLGtCQUFrQjtBQUN2QixnQkFBTSxZQUFZLEtBQUssYUFBYSxNQUFNLEtBQUssQ0FBQyxNQUFNLEVBQUUsVUFBVSxPQUFPO0FBQ3pFLGVBQUssYUFBYSxLQUFLO0FBQUEsWUFDckIsSUFBSSxZQUFZLFVBQVUsU0FBUztBQUFBLFlBQ25DLElBQUksWUFBWSxVQUFVLFNBQVM7QUFBQSxZQUNuQyxLQUFLO0FBQUEsWUFDTCxRQUFRO0FBQUEsWUFDUixPQUFPLFdBQVcsTUFBTTtBQUFBLFVBQzFCLENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRjtBQUVBLFVBQUksS0FBSyxlQUFlLElBQUksT0FBTyxHQUFHO0FBQ3BDLGFBQUsscUJBQXFCO0FBQzFCLFlBQUksS0FBSyxvQkFBb0IsUUFBUSxLQUFLLFVBQVUsU0FBUyxJQUFJO0FBQy9ELGVBQUssb0JBQW9CO0FBQ3pCLGdCQUFNLElBQUksS0FBSyxhQUFhO0FBQzVCLGdCQUFNLEtBQUssS0FBSyxVQUFVLElBQUksRUFBRSxJQUFJLEtBQUssVUFBVTtBQUNuRCxnQkFBTSxLQUFLLEtBQUssVUFBVSxJQUFJLEVBQUUsSUFBSSxLQUFLLFVBQVU7QUFDbkQsZUFBSyxVQUFVLEtBQUs7QUFBQSxZQUNsQixHQUFHLE1BQU0sS0FBSyxPQUFPLElBQUksT0FBTyxLQUFLLFVBQVUsSUFBSTtBQUFBLFlBQ25ELEdBQUcsTUFBTSxLQUFLLE9BQU8sSUFBSSxPQUFPLEtBQUssVUFBVSxJQUFJO0FBQUEsWUFDbkQsS0FBSyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsWUFDNUIsSUFBSSxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsWUFDMUIsTUFBTSxJQUFJLEtBQUssT0FBTyxJQUFJO0FBQUEsWUFDMUIsT0FBTztBQUFBLFlBQ1AsVUFBVTtBQUFBLFlBQ1YsTUFBTTtBQUFBLFlBQ04sU0FBUyxNQUFNLEtBQUssT0FBTyxJQUFJO0FBQUEsWUFDL0IsT0FBTyxLQUFLLE9BQU8sSUFBSSxPQUFPLFdBQVc7QUFBQSxZQUN6QyxNQUFNO0FBQUEsWUFDTixLQUFLLEtBQUssT0FBTyxJQUFJLEtBQUs7QUFBQSxZQUMxQixNQUFNO0FBQUEsVUFDUixDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0Y7QUFFQSxVQUFJLEtBQUssaUJBQWlCO0FBQ3hCLGFBQUssaUJBQWlCO0FBQ3RCLFlBQUksS0FBSyxnQkFBZ0IsUUFBUSxLQUFLLFVBQVUsU0FBUyxLQUFLO0FBQzVELGVBQUssZ0JBQWdCO0FBQ3JCLGdCQUFNLFVBQVUsQ0FBQyxVQUFVLFNBQVUsVUFBVSxVQUFVLE9BQVE7QUFDakUsZUFBSyxVQUFVLEtBQUs7QUFBQSxZQUNsQixHQUFHLEtBQUssVUFBVSxJQUFJLEtBQUssT0FBTyxJQUFJLEtBQUssVUFBVTtBQUFBLFlBQ3JELEdBQUcsS0FBSyxVQUFVLElBQUk7QUFBQSxZQUN0QixLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxZQUM1QixJQUFJLEtBQUssS0FBSyxPQUFPLElBQUk7QUFBQSxZQUN6QixNQUFNLElBQUksS0FBSyxPQUFPLElBQUk7QUFBQSxZQUMxQixPQUFPO0FBQUEsWUFDUCxVQUFVO0FBQUEsWUFDVixNQUFNO0FBQUEsWUFDTixTQUFTO0FBQUEsWUFDVCxPQUFPLFFBQVEsS0FBSyxNQUFNLEtBQUssT0FBTyxJQUFJLFFBQVEsTUFBTSxDQUFDO0FBQUEsWUFDekQsTUFBTTtBQUFBLFlBQ04sS0FBSyxLQUFLLE9BQU8sSUFBSSxLQUFLLEtBQUs7QUFBQSxZQUMvQixPQUFPLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxVQUNoQyxDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0Y7QUFHQSxlQUFTLElBQUksS0FBSyxhQUFhLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUN0RCxhQUFLLGFBQWEsQ0FBQyxFQUFFLE9BQU87QUFDNUIsWUFBSSxLQUFLLGFBQWEsQ0FBQyxFQUFFLE9BQU8sS0FBSyxhQUFhLENBQUMsRUFBRSxRQUFRO0FBQzNELGVBQUssYUFBYSxPQUFPLEdBQUcsQ0FBQztBQUFBLFFBQy9CO0FBQUEsTUFDRjtBQUVBLGVBQVMsSUFBSSxLQUFLLFVBQVUsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ25ELGNBQU0sS0FBSyxLQUFLLFVBQVUsQ0FBQztBQUMzQixXQUFHLFFBQVE7QUFDWCxZQUFJLEdBQUcsUUFBUSxHQUFHLFNBQVM7QUFDekIsZUFBSyxVQUFVLE9BQU8sR0FBRyxDQUFDO0FBQzFCO0FBQUEsUUFDRjtBQUNBLFdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDaEIsV0FBRyxLQUFLLEdBQUcsS0FBSztBQUNoQixZQUFJLEdBQUcsU0FBUyxZQUFZO0FBQzFCLGFBQUcsTUFBTSxLQUFLO0FBQ2QsYUFBRyxNQUFNLEtBQUssSUFBSSxLQUFLLFVBQVUsSUFBSSxDQUFDLElBQUksS0FBSztBQUFBLFFBQ2pELFdBQVcsR0FBRyxTQUFTLFVBQVU7QUFDL0IsYUFBRyxNQUFNO0FBQ1QsYUFBRyxNQUFNO0FBQUEsUUFDWDtBQUNBLFdBQUcsT0FBTyxHQUFHLE9BQU87QUFDcEIsY0FBTSxJQUFJLEdBQUcsT0FBTyxHQUFHO0FBQ3ZCLFdBQUcsUUFBUSxJQUFJLE1BQU8sSUFBSSxNQUFPLEdBQUcsWUFBWSxLQUFLLElBQUksT0FBTyxPQUFPLEdBQUc7QUFBQSxNQUM1RTtBQUVBLFdBQUssZUFBZTtBQUFBLElBQ3RCO0FBQUEsSUFFTyxPQUFPLE9BQWUsT0FBcUI7QUFDaEQsV0FBSyxlQUFlLFFBQVEsR0FBSTtBQUFBLElBQ2xDO0FBQUEsSUFFUSx5QkFBK0I7QUFDckMsWUFBTSxTQUFTLEtBQUssU0FBUyxJQUFJLEtBQUssYUFBYSxVQUFVO0FBQzdELFlBQU0sU0FBUyxRQUFRLGVBQWU7QUFDdEMsVUFBSSxDQUFDLE9BQVE7QUFHYixZQUFNLE9BQU8sS0FBSztBQUNsQixXQUFLLFVBQVUsR0FBRyxHQUFHLFVBQVUsUUFBUTtBQUV2QyxpQkFBVyxRQUFRLEtBQUssWUFBWTtBQUNsQyxjQUFNLEtBQUssS0FBSyxLQUFLO0FBQ3JCLGNBQU0sS0FBSyxLQUFLLEtBQUs7QUFDckIsY0FBTSxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssZ0JBQWdCLFFBQVE7QUFHbkQsY0FBTSxRQUFRO0FBQUEsVUFDWixFQUFFLElBQUksR0FBRyxJQUFJLEdBQUcsR0FBRyxFQUFJO0FBQUEsVUFDdkIsRUFBRSxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUksSUFBSSxJQUFJLE1BQU0sSUFBSSxLQUFLLElBQUksS0FBSyxJQUFJLElBQUksSUFBSSxNQUFNLEdBQUcsS0FBSztBQUFBLFVBQ2xGLEVBQUUsSUFBSSxLQUFLLElBQUksS0FBSyxPQUFPLEdBQUcsSUFBSSxJQUFJLE1BQU0sSUFBSSxLQUFLLElBQUksS0FBSyxPQUFPLEdBQUcsSUFBSSxJQUFJLEtBQUssR0FBRyxLQUFLO0FBQUEsVUFDN0YsRUFBRSxJQUFJLEtBQUssSUFBSSxLQUFLLE9BQU8sR0FBRyxJQUFJLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSSxLQUFLLE9BQU8sR0FBRyxJQUFJLElBQUksTUFBTSxHQUFHLEtBQUs7QUFBQSxRQUMvRjtBQUVBLG1CQUFXLEtBQUssT0FBTztBQUNyQixnQkFBTSxLQUFLLEtBQUssRUFBRTtBQUNsQixnQkFBTSxLQUFLLEtBQUssRUFBRTtBQUNsQixnQkFBTSxLQUFLLElBQUksRUFBRTtBQUNqQixnQkFBTSxPQUFPLEtBQUsscUJBQXFCLElBQUksSUFBSSxLQUFLLE1BQU0sSUFBSSxJQUFJLEVBQUU7QUFDcEUsZUFBSyxhQUFhLEdBQUcscUJBQXFCO0FBQzFDLGVBQUssYUFBYSxNQUFNLHdCQUF3QjtBQUNoRCxlQUFLLGFBQWEsTUFBTSx3QkFBd0I7QUFDaEQsZUFBSyxhQUFhLEdBQUcscUJBQXFCO0FBQzFDLGVBQUssWUFBWTtBQUNqQixlQUFLLFVBQVU7QUFDZixlQUFLLElBQUksSUFBSSxJQUFJLElBQUksR0FBRyxLQUFLLEtBQUssQ0FBQztBQUNuQyxlQUFLLEtBQUs7QUFBQSxRQUNaO0FBQUEsTUFDRjtBQUdBLFlBQU0sTUFBTSxLQUFLLFVBQVUsV0FBVztBQUN0QyxVQUFJLEtBQUs7QUFDVCxVQUFJLFVBQVUsR0FBRyxHQUFHLFVBQVUsUUFBUTtBQUN0QyxVQUFJLFVBQVUsS0FBSyxZQUFZLEdBQUcsQ0FBQztBQUNuQyxVQUFJLDJCQUEyQjtBQUMvQixVQUFJLFVBQVUsUUFBUSxHQUFHLEdBQUcsVUFBVSxRQUFRO0FBQzlDLFVBQUksUUFBUTtBQUNaLFdBQUssVUFBVSxRQUFRO0FBQUEsSUFDekI7QUFBQSxJQUVRLGlCQUF1QjtBQUM3QixZQUFNLElBQUksS0FBSztBQUNmLFFBQUUsTUFBTTtBQUVSLFlBQU0sS0FBSyxLQUFLLFVBQVU7QUFDMUIsWUFBTSxLQUFLLEtBQUssVUFBVTtBQUMxQixZQUFNLEtBQUssS0FBSyxVQUFVO0FBQzFCLFlBQU0sS0FBSyxLQUFLLFVBQVU7QUFHMUIsVUFBSSxLQUFLLGVBQWUsSUFBSSxPQUFPLEdBQUc7QUFDcEMsY0FBTSxPQUFPLEtBQUssSUFBSSxLQUFLLFVBQVUsR0FBRyxJQUFJO0FBQzVDLFVBQUUsVUFBVSxVQUFVLE9BQU8sS0FBSyxJQUFJLEtBQUssVUFBVSxHQUFHLElBQUksSUFBSTtBQUNoRSxVQUFFLFVBQVU7QUFDWixVQUFFLE9BQU8sS0FBSyxLQUFLLE1BQU0sRUFBRTtBQUMzQixVQUFFLE9BQU8sS0FBSyxLQUFLLE1BQU0sRUFBRTtBQUMzQixVQUFFLE9BQU8sS0FBSyxLQUFLLE9BQU8sTUFBTSxLQUFLLEVBQUU7QUFDdkMsVUFBRSxPQUFPLEtBQUssS0FBSyxPQUFPLE1BQU0sS0FBSyxFQUFFO0FBQ3ZDLFVBQUUsVUFBVTtBQUNaLFVBQUUsU0FBUztBQUFBLE1BQ2I7QUFHQSxVQUFJLEtBQUssZUFBZSxJQUFJLE9BQU8sR0FBRztBQUNwQyxjQUFNLElBQUksS0FBSyxhQUFhO0FBQzVCLGNBQU0sS0FBSyxLQUFLLEVBQUUsSUFBSTtBQUN0QixjQUFNLEtBQUssS0FBSyxFQUFFLElBQUk7QUFDdEIsY0FBTSxRQUFRLE1BQU0sTUFBTSxLQUFLLElBQUksS0FBSyxVQUFVLEdBQUc7QUFDckQsY0FBTSxRQUFRLEtBQUssSUFBSSxJQUFJLEVBQUUsSUFBSTtBQUNqQyxVQUFFLFVBQVUsR0FBRyxXQUFXLE1BQU0sVUFBVSxPQUFPLFFBQVEsSUFBSTtBQUM3RCxVQUFFLGFBQWEsSUFBSSxJQUFJLFFBQVEsUUFBUSxFQUFFO0FBQ3pDLFVBQUUsVUFBVSxHQUFHLFVBQVUsUUFBUSxJQUFJLFNBQVMsSUFBSTtBQUNsRCxVQUFFLGFBQWEsSUFBSSxJQUFJLFFBQVEsUUFBUSxJQUFJLFNBQVMsQ0FBQztBQUFBLE1BQ3ZEO0FBR0EsVUFBSSxLQUFLLGVBQWUsSUFBSSxPQUFPLEdBQUc7QUFDcEMsY0FBTSxJQUFJLEtBQUssYUFBYTtBQUM1QixjQUFNLFFBQVEsS0FBSyxFQUFFLElBQUk7QUFDekIsY0FBTSxRQUFRLE1BQU0sRUFBRSxJQUFJLFFBQVE7QUFDbEMsaUJBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGdCQUFNLFVBQVUsSUFBSSxLQUFLLEtBQUssSUFBSSxLQUFLLE1BQU0sRUFBRTtBQUMvQyxnQkFBTSxRQUFRLEtBQUssVUFBVSxNQUFNLElBQUk7QUFDdkMsWUFBRSxVQUFVLEtBQUssTUFBTSxJQUFJLFdBQVcsVUFBVSxJQUFJO0FBQ3BELFlBQUUsVUFBVTtBQUNaLGdCQUFNLE9BQU87QUFDYixnQkFBTSxTQUFTLEtBQUssSUFBSSxLQUFLLE1BQU0sR0FBRztBQUN0QyxtQkFBUyxJQUFJLEdBQUcsS0FBSyxNQUFNLEtBQUs7QUFDOUIsa0JBQU0sT0FBTyxJQUFJO0FBQ2pCLGtCQUFNLEtBQUssUUFBUSxTQUFTLEtBQUssSUFBSSxPQUFPLE1BQU0sS0FBSyxLQUFLLElBQUksT0FBTztBQUN2RSxrQkFBTSxLQUFLLFFBQVEsT0FBTztBQUMxQixnQkFBSSxNQUFNLEVBQUcsR0FBRSxPQUFPLElBQUksRUFBRTtBQUFBLGdCQUN2QixHQUFFLE9BQU8sSUFBSSxFQUFFO0FBQUEsVUFDdEI7QUFDQSxZQUFFLFdBQVc7QUFBQSxRQUNmO0FBQUEsTUFDRjtBQUdBLGlCQUFXLE9BQU8sS0FBSyxjQUFjO0FBQ25DLGNBQU0sSUFBSSxJQUFJLE1BQU0sSUFBSTtBQUN4QixjQUFNLEtBQUssS0FBSyxJQUFJLEtBQUs7QUFDekIsY0FBTSxLQUFLLEtBQUssSUFBSSxLQUFLO0FBQ3pCLGNBQU0sTUFBTSxLQUFLLElBQUksS0FBSyxJQUFJLElBQUksRUFBRSxJQUFJO0FBQ3hDLGNBQU0sU0FBUyxJQUFJLEtBQUs7QUFDeEIsVUFBRSxVQUFVLEtBQUssSUFBSSxJQUFJLE1BQU0sSUFBSSxPQUFPLEtBQUs7QUFDL0MsVUFBRSxhQUFhLElBQUksSUFBSSxHQUFHO0FBQzFCLFlBQUksSUFBSSxNQUFNO0FBQ1osWUFBRSxVQUFVLEdBQUcsVUFBVSxRQUFRLEdBQUc7QUFDcEMsWUFBRSxhQUFhLElBQUksSUFBSSxNQUFNLElBQUk7QUFBQSxRQUNuQztBQUFBLE1BQ0Y7QUFHQSxpQkFBVyxNQUFNLEtBQUssV0FBVztBQUUvQixZQUFJLEdBQUcsSUFBSSxNQUFNLEdBQUcsSUFBSSxLQUFLLE1BQU0sR0FBRyxJQUFJLE1BQU0sR0FBRyxJQUFJLEtBQUssR0FBSTtBQUNoRSxZQUFJLEdBQUcsU0FBUyxXQUFXO0FBQ3pCLFlBQUUsVUFBVSxHQUFHLE9BQU8sR0FBRyxLQUFLO0FBQzlCLGdCQUFNLElBQUksR0FBRztBQUNiLFlBQUUsVUFBVTtBQUNaLFlBQUUsT0FBTyxHQUFHLEdBQUcsR0FBRyxJQUFJLENBQUM7QUFDdkIsWUFBRSxPQUFPLEdBQUcsSUFBSSxJQUFJLE1BQU0sR0FBRyxJQUFJLElBQUksSUFBSTtBQUN6QyxZQUFFLE9BQU8sR0FBRyxJQUFJLEdBQUcsR0FBRyxDQUFDO0FBQ3ZCLFlBQUUsT0FBTyxHQUFHLElBQUksSUFBSSxNQUFNLEdBQUcsSUFBSSxJQUFJLElBQUk7QUFDekMsWUFBRSxPQUFPLEdBQUcsR0FBRyxHQUFHLElBQUksQ0FBQztBQUN2QixZQUFFLE9BQU8sR0FBRyxJQUFJLElBQUksTUFBTSxHQUFHLElBQUksSUFBSSxJQUFJO0FBQ3pDLFlBQUUsT0FBTyxHQUFHLElBQUksR0FBRyxHQUFHLENBQUM7QUFDdkIsWUFBRSxPQUFPLEdBQUcsSUFBSSxJQUFJLE1BQU0sR0FBRyxJQUFJLElBQUksSUFBSTtBQUN6QyxZQUFFLFVBQVU7QUFDWixZQUFFLFNBQVM7QUFBQSxRQUNiLFdBQVcsR0FBRyxTQUFTLFlBQVk7QUFDakMsWUFBRSxVQUFVLEdBQUcsT0FBTyxHQUFHLEtBQUs7QUFDOUIsWUFBRSxZQUFZLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxPQUFPLEtBQUssR0FBRyxPQUFPLElBQUk7QUFBQSxRQUN6RCxPQUFPO0FBQ0wsWUFBRSxVQUFVLEdBQUcsT0FBTyxHQUFHLEtBQUs7QUFDOUIsWUFBRSxXQUFXLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxJQUFJO0FBQUEsUUFDbEM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQ25yQkEsTUFBTSxjQUF5QztBQUFBLElBQzdDLE9BQ0U7QUFBQSxJQUNGLE9BQ0U7QUFBQSxJQUNGLE9BQ0U7QUFBQSxJQUNGLE9BQ0U7QUFBQSxJQUNGLE9BQ0U7QUFBQSxFQUNKO0FBRUEsTUFBTSxhQUEwQixDQUFDLFNBQVMsU0FBUyxTQUFTLFNBQVMsT0FBTztBQUVyRSxNQUFNLFdBQU4sTUFBZTtBQUFBLElBQ1o7QUFBQSxJQUNBLGVBQStCLGFBQWEsQ0FBQztBQUFBLElBQzdDLGNBQWMsb0JBQUksSUFBc0I7QUFBQSxJQUN4QyxpQkFBZ0M7QUFBQTtBQUFBLElBR2hDLGVBQWdDO0FBQUEsSUFDaEMsZ0JBQStCO0FBQUEsSUFDL0IsYUFBYTtBQUFBLElBQ2IsYUFBYTtBQUFBLElBQ2IsWUFBWTtBQUFBLElBQ1osZ0JBQW9DO0FBQUE7QUFBQSxJQUdwQyxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDdEQsY0FBYyxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3BELFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFBQSxJQUM5QyxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsaUJBQWlCLFNBQVMsZUFBZSxpQkFBaUI7QUFBQSxJQUMxRCxlQUFlLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUN2RCxnQkFBZ0IsU0FBUyxlQUFlLGlCQUFpQjtBQUFBLElBQ3pELFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNoRCxXQUFXLFNBQVMsZUFBZSxXQUFXO0FBQUEsSUFDOUMsVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUFBLElBQzVDLGFBQWEsU0FBUyxlQUFlLGNBQWM7QUFBQSxJQUNuRCxjQUFjLFNBQVMsZUFBZSxlQUFlO0FBQUEsSUFDckQsaUJBQWlCLFNBQVMsZUFBZSxpQkFBaUI7QUFBQSxJQUMxRCxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQUEsSUFDcEQsY0FBYyxTQUFTLGVBQWUsY0FBYztBQUFBLElBQ3BELFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNoRCxpQkFBaUIsU0FBUyxlQUFlLGlCQUFpQjtBQUFBLElBQzFELG1CQUFtQixTQUFTLGVBQWUsbUJBQW1CO0FBQUEsSUFDOUQsaUJBQWlCLFNBQVMsZUFBZSxpQkFBaUI7QUFBQSxJQUMxRCxlQUFlLFNBQVMsZUFBZSxnQkFBZ0I7QUFBQSxJQUN2RCxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQUEsSUFDaEQsV0FBVyxTQUFTLGVBQWUsV0FBVztBQUFBLElBQzlDLFlBQVksU0FBUyxlQUFlLFlBQVk7QUFBQSxJQUNoRCxVQUFVLFNBQVMsZUFBZSxVQUFVO0FBQUEsSUFDNUMsWUFBWSxTQUFTLGVBQWUsWUFBWTtBQUFBLElBRWhELFlBQTJCO0FBQUEsSUFFbkMsWUFBWSxXQUE4QjtBQUN4QyxXQUFLLFlBQVk7QUFDakIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxpQkFBaUI7QUFBQSxJQUN4QjtBQUFBLElBRU8sV0FBaUI7QUFDdEIsV0FBSyxTQUFTLFdBQVc7QUFDekIsV0FBSyxTQUFTLGNBQWM7QUFBQSxJQUM5QjtBQUFBLElBRU8sWUFBa0I7QUFDdkIsV0FBSyxhQUFhLFVBQVUsT0FBTyxRQUFRO0FBQzNDLFdBQUssU0FBUyxVQUFVLElBQUksUUFBUTtBQUNwQyxXQUFLLGVBQWUsVUFBVSxJQUFJLFFBQVE7QUFBQSxJQUM1QztBQUFBLElBRU8sYUFBbUI7QUFDeEIsV0FBSyxhQUFhLFVBQVUsSUFBSSxRQUFRO0FBQ3hDLFdBQUssZUFBZSxVQUFVLElBQUksUUFBUTtBQUMxQyxXQUFLLFNBQVMsVUFBVSxPQUFPLFFBQVE7QUFBQSxJQUN6QztBQUFBLElBRU8sWUFBWSxPQUFlLGdCQUF3QixZQUFvQixXQUF5QjtBQUNyRyxXQUFLLGVBQWUsVUFBVSxPQUFPLFNBQVM7QUFDOUMsV0FBSyxTQUFTLGNBQWMsT0FBTyxLQUFLO0FBQ3hDLFdBQUssVUFBVSxjQUFjLEdBQUcsY0FBYyxJQUFJLFVBQVU7QUFDNUQsV0FBSyxRQUFRLGNBQWMsT0FBTyxTQUFTO0FBQzNDLFdBQUssZUFBZSxVQUFVLE9BQU8sUUFBUTtBQUFBLElBQy9DO0FBQUEsSUFFTyxTQUFTLE9BQXFCO0FBQ25DLFdBQUssU0FBUyxjQUFjLFVBQUssS0FBSztBQUFBLElBQ3hDO0FBQUEsSUFFTyxTQUFTLE9BQXNCO0FBQ3BDLFdBQUssV0FBVyxNQUFNLFVBQVUsUUFBUSxTQUFTO0FBQ2pELFdBQUssWUFBWSxNQUFNLFVBQVUsUUFBUSxVQUFVO0FBQ25ELFdBQUssUUFBUSxhQUFhLGdCQUFnQixRQUFRLFNBQVMsT0FBTztBQUFBLElBQ3BFO0FBQUEsSUFFTyxZQUFZLE9BQXVCLE9BQWUsT0FBcUI7QUFDNUUsV0FBSyxlQUFlO0FBQ3BCLFdBQUssWUFBWSxNQUFNO0FBQ3ZCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssZUFBZTtBQUNwQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxlQUFlLFVBQVUsT0FBTyxTQUFTO0FBQzlDLFdBQUssU0FBUztBQUVkLFdBQUssYUFBYSxjQUFjLFNBQVMsUUFBUSxDQUFDLElBQUksS0FBSztBQUMzRCxXQUFLLGNBQWMsY0FBYyxNQUFNO0FBR3ZDLFdBQUssVUFBVSxZQUFZO0FBQzNCLGlCQUFXLFNBQVMsWUFBWTtBQUM5QixjQUFNLE9BQU8sV0FBVyxLQUFLO0FBQzdCLGNBQU0sTUFBTSxTQUFTLGNBQWMsTUFBTTtBQUN6QyxZQUFJLFlBQVk7QUFDaEIsWUFBSSxRQUFRLFFBQVE7QUFDcEIsWUFBSSxNQUFNLFlBQVksaUJBQWlCLEtBQUssS0FBSztBQUNqRCxZQUFJLE1BQU0sWUFBWSxjQUFjLEtBQUssTUFBTTtBQUMvQyxZQUFJLE1BQU0sWUFBWSxrQkFBa0IsS0FBSyxNQUFNO0FBQ25ELFlBQUksWUFBWSw0REFBNEQsWUFBWSxLQUFLLENBQUMsa0NBQWtDLEtBQUssS0FBSztBQUMxSSxhQUFLLFVBQVUsWUFBWSxHQUFHO0FBQUEsTUFDaEM7QUFHQSxXQUFLLGVBQWUsWUFBWTtBQUNoQyxpQkFBVyxPQUFPLE1BQU0sVUFBVTtBQUNoQyxZQUFJLElBQUksU0FBUyxVQUFVLElBQUksTUFBTTtBQUNuQyxlQUFLLGVBQWUsWUFBWSxTQUFTLGVBQWUsSUFBSSxJQUFJLENBQUM7QUFBQSxRQUNuRSxXQUFXLElBQUksU0FBUyxVQUFVLElBQUksUUFBUTtBQUM1QyxnQkFBTSxPQUFPLE1BQU0sTUFBTSxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sSUFBSSxNQUFNO0FBQ3hELGNBQUksQ0FBQyxLQUFNO0FBQ1gsZ0JBQU0sTUFBTSxTQUFTLGNBQWMsUUFBUTtBQUMzQyxjQUFJLE9BQU87QUFDWCxjQUFJLFlBQVk7QUFDaEIsY0FBSSxRQUFRLFNBQVMsS0FBSztBQUMxQixjQUFJLFFBQVEsUUFBUSxLQUFLO0FBQ3pCLGNBQUksY0FBYyxLQUFLO0FBQ3ZCLGNBQUksYUFBYSxjQUFjLHNCQUFzQixLQUFLLFNBQVMsRUFBRTtBQUNyRSxjQUFJLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxnQkFBZ0IsS0FBSyxFQUFFLENBQUM7QUFDakUsZUFBSyxlQUFlLFlBQVksR0FBRztBQUFBLFFBQ3JDO0FBQUEsTUFDRjtBQUdBLFdBQUssWUFBWSxZQUFZO0FBQzdCLGlCQUFXLFFBQVEsTUFBTSxPQUFPO0FBQzlCLGNBQU0sT0FBTyxXQUFXLEtBQUssS0FBSztBQUNsQyxjQUFNLEtBQUssU0FBUyxjQUFjLEtBQUs7QUFDdkMsV0FBRyxZQUFZO0FBQ2YsV0FBRyxPQUFPO0FBQ1YsV0FBRyxXQUFXO0FBQ2QsV0FBRyxRQUFRLFNBQVMsS0FBSztBQUN6QixXQUFHLE1BQU0sWUFBWSxpQkFBaUIsS0FBSyxLQUFLO0FBQ2hELFdBQUcsTUFBTSxZQUFZLGNBQWMsS0FBSyxNQUFNO0FBQzlDLFdBQUcsTUFBTSxZQUFZLGtCQUFrQixLQUFLLE1BQU07QUFDbEQsV0FBRyxZQUFZO0FBQUEsbUNBQ2MsWUFBWSxLQUFLLEtBQUssQ0FBQyxTQUFTLEtBQUssS0FBSztBQUFBLGtDQUMzQyxLQUFLLEtBQUs7QUFBQTtBQUV0QyxXQUFHLGlCQUFpQixlQUFlLENBQUMsTUFBTSxLQUFLLHNCQUFzQixHQUFHLE1BQU0sRUFBRSxDQUFDO0FBQ2pGLFdBQUcsaUJBQWlCLFdBQVcsQ0FBQyxNQUFNO0FBQ3BDLGNBQUksRUFBRSxRQUFRLFdBQVcsRUFBRSxRQUFRLEtBQUs7QUFDdEMsY0FBRSxlQUFlO0FBQ2pCLGlCQUFLLGlCQUFpQixLQUFLLEVBQUU7QUFBQSxVQUMvQjtBQUFBLFFBQ0YsQ0FBQztBQUNELGFBQUssWUFBWSxZQUFZLEVBQUU7QUFBQSxNQUNqQztBQUVBLFdBQUssVUFBVSxrQkFBa0IsTUFBTSxJQUFJO0FBQUEsSUFDN0M7QUFBQSxJQUVPLGVBQWUsUUFBZ0IsTUFBc0I7QUFDMUQsV0FBSyxZQUFZLElBQUksUUFBUSxJQUFJO0FBQ2pDLFlBQU0sT0FBTyxXQUFXLEtBQUssS0FBSztBQUVsQyxZQUFNLFNBQVMsS0FBSyxlQUFlLGNBQTJCLGtCQUFrQixNQUFNLElBQUk7QUFDMUYsVUFBSSxRQUFRO0FBQ1YsZUFBTyxVQUFVLE9BQU8sZ0JBQWdCLGNBQWMsUUFBUTtBQUM5RCxlQUFPLFVBQVUsSUFBSSxRQUFRO0FBQzdCLGVBQU8sTUFBTSxZQUFZLGlCQUFpQixLQUFLLEtBQUs7QUFDcEQsZUFBTyxNQUFNLFlBQVksY0FBYyxLQUFLLE1BQU07QUFDbEQsZUFBTyxNQUFNLFlBQVksa0JBQWtCLEtBQUssTUFBTTtBQUN0RCxlQUFPLGNBQWMsS0FBSztBQUFBLE1BQzVCO0FBRUEsWUFBTSxTQUFTLEtBQUssWUFBWSxjQUEyQixrQkFBa0IsS0FBSyxFQUFFLElBQUk7QUFDeEYsVUFBSSxRQUFRO0FBQ1YsZUFBTyxVQUFVLE9BQU8sWUFBWSxpQkFBaUI7QUFDckQsZUFBTyxVQUFVLElBQUksTUFBTTtBQUFBLE1BQzdCO0FBRUEsWUFBTSxNQUFNLEtBQUssVUFBVSxjQUEyQixnQkFBZ0IsS0FBSyxLQUFLLElBQUk7QUFDcEYsVUFBSSxLQUFLO0FBQ1AsWUFBSSxVQUFVLElBQUksVUFBVTtBQUFBLE1BQzlCO0FBRUEsVUFBSSxLQUFLLG1CQUFtQixLQUFLLElBQUk7QUFDbkMsYUFBSyxpQkFBaUI7QUFBQSxNQUN4QjtBQUNBLFdBQUssc0JBQXNCO0FBQzNCLFdBQUssVUFBVSxrQkFBa0IsS0FBSyxnQkFBZ0IsSUFBSTtBQUFBLElBQzVEO0FBQUEsSUFFTyxxQkFBcUIsUUFBZ0IsUUFBZ0IsVUFBd0I7QUFDbEYsWUFBTSxTQUFTLEtBQUssZUFBZSxjQUEyQixrQkFBa0IsTUFBTSxJQUFJO0FBQzFGLFVBQUksUUFBUTtBQUNWLGVBQU8sVUFBVSxPQUFPLFFBQVE7QUFDaEMsYUFBSyxPQUFPO0FBQ1osZUFBTyxVQUFVLElBQUksUUFBUTtBQUM3QixlQUFPLFdBQVcsTUFBTSxPQUFPLFVBQVUsT0FBTyxRQUFRLEdBQUcsR0FBRztBQUFBLE1BQ2hFO0FBRUEsWUFBTSxTQUFTLEtBQUssWUFBWSxjQUEyQixrQkFBa0IsTUFBTSxJQUFJO0FBQ3ZGLFVBQUksUUFBUTtBQUNWLGVBQU8sVUFBVSxPQUFPLGFBQWE7QUFDckMsYUFBSyxPQUFPO0FBQ1osZUFBTyxVQUFVLElBQUksYUFBYTtBQUNsQyxlQUFPLFdBQVcsTUFBTSxPQUFPLFVBQVUsT0FBTyxhQUFhLEdBQUcsR0FBRztBQUFBLE1BQ3JFO0FBRUEsV0FBSyxTQUFTLFFBQVE7QUFBQSxJQUN4QjtBQUFBLElBRU8sZ0JBQWdCLGFBQTRCO0FBQ2pELFdBQUssU0FBUztBQUNkLFdBQUssaUJBQWlCLGNBQWMsY0FDaEMsZ0NBQ0E7QUFDSixXQUFLLGVBQWUsY0FBYztBQUNsQyxXQUFLLGFBQWEsY0FBYyxjQUFjLHdCQUFtQjtBQUNqRSxXQUFLLGVBQWUsVUFBVSxJQUFJLFNBQVM7QUFBQSxJQUM3QztBQUFBLElBRU8sU0FBUyxTQUF1QjtBQUNyQyxXQUFLLFVBQVUsY0FBYztBQUM3QixXQUFLLFVBQVUsVUFBVSxJQUFJLFNBQVM7QUFDdEMsVUFBSSxLQUFLLGNBQWMsTUFBTTtBQUMzQixlQUFPLGFBQWEsS0FBSyxTQUFTO0FBQUEsTUFDcEM7QUFDQSxXQUFLLFlBQVksT0FBTyxXQUFXLE1BQU07QUFDdkMsYUFBSyxTQUFTO0FBQUEsTUFDaEIsR0FBRyxJQUFJO0FBQUEsSUFDVDtBQUFBLElBRU8sV0FBaUI7QUFDdEIsV0FBSyxVQUFVLFVBQVUsT0FBTyxTQUFTO0FBQ3pDLFVBQUksS0FBSyxjQUFjLE1BQU07QUFDM0IsZUFBTyxhQUFhLEtBQUssU0FBUztBQUNsQyxhQUFLLFlBQVk7QUFBQSxNQUNuQjtBQUFBLElBQ0Y7QUFBQSxJQUVRLG9CQUEwQjtBQUNoQyxXQUFLLFlBQVksWUFBWTtBQUM3QixpQkFBVyxTQUFTLFlBQVk7QUFDOUIsY0FBTSxPQUFPLFdBQVcsS0FBSztBQUM3QixjQUFNLE9BQU8sU0FBUyxjQUFjLE1BQU07QUFDMUMsYUFBSyxZQUFZO0FBQ2pCLGFBQUssTUFBTSxRQUFRLEtBQUs7QUFDeEIsYUFBSyxNQUFNLGFBQWEsS0FBSztBQUM3QixhQUFLLE1BQU0sY0FBYyxLQUFLO0FBQzlCLGFBQUssWUFBWSw0REFBNEQsWUFBWSxLQUFLLENBQUMsZ0JBQWdCLEtBQUssS0FBSztBQUN6SCxhQUFLLFlBQVksWUFBWSxJQUFJO0FBQUEsTUFDbkM7QUFBQSxJQUNGO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsWUFBTSxTQUFTLE9BQU8sYUFBYSxtQkFBbUIsRUFBRTtBQUN4RCxXQUFLLFlBQVksY0FBYyxTQUMzQixzREFDQTtBQUFBLElBQ047QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixXQUFLLFNBQVMsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLFVBQVUsWUFBWSxDQUFDO0FBQzFFLFdBQUssYUFBYSxpQkFBaUIsU0FBUyxNQUFNLEtBQUssVUFBVSxZQUFZLENBQUM7QUFDOUUsV0FBSyxVQUFVLGlCQUFpQixTQUFTLE1BQU0sS0FBSyxVQUFVLFlBQVksQ0FBQztBQUMzRSxXQUFLLFFBQVEsaUJBQWlCLFNBQVMsTUFBTSxLQUFLLFVBQVUsYUFBYSxDQUFDO0FBRTFFLGFBQU8saUJBQWlCLGVBQWUsQ0FBQyxNQUFNLEtBQUssa0JBQWtCLENBQUMsQ0FBQztBQUN2RSxhQUFPLGlCQUFpQixhQUFhLENBQUMsTUFBTSxLQUFLLGdCQUFnQixDQUFDLENBQUM7QUFDbkUsYUFBTyxpQkFBaUIsaUJBQWlCLENBQUMsTUFBTSxLQUFLLGdCQUFnQixDQUFDLENBQUM7QUFFdkUsYUFBTyxpQkFBaUIsV0FBVyxDQUFDLE1BQU07QUFDeEMsWUFBSSxFQUFFLFFBQVEsT0FBTyxFQUFFLFFBQVEsS0FBSztBQUNsQyxlQUFLLFVBQVUsYUFBYTtBQUFBLFFBQzlCLFdBQVcsRUFBRSxRQUFRLFlBQVksS0FBSyxnQkFBZ0I7QUFDcEQsZUFBSyxpQkFBaUI7QUFDdEIsZUFBSyw0QkFBNEI7QUFDakMsZUFBSyxzQkFBc0I7QUFDM0IsZUFBSyxVQUFVLGtCQUFrQixNQUFNLElBQUk7QUFBQSxRQUM3QztBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLHNCQUFzQixHQUFpQixNQUFnQixJQUF1QjtBQUNwRixVQUFJLEdBQUcsVUFBVSxTQUFTLE1BQU0sRUFBRztBQUNuQyxRQUFFLGVBQWU7QUFDakIsV0FBSyxVQUFVLGFBQWE7QUFFNUIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssZ0JBQWdCLEVBQUU7QUFDdkIsV0FBSyxhQUFhLEVBQUU7QUFDcEIsV0FBSyxhQUFhLEVBQUU7QUFDcEIsV0FBSyxZQUFZO0FBQUEsSUFDbkI7QUFBQSxJQUVRLGtCQUFrQixHQUF1QjtBQUMvQyxVQUFJLENBQUMsS0FBSyxnQkFBZ0IsRUFBRSxjQUFjLEtBQUssY0FBZTtBQUU5RCxZQUFNLEtBQUssRUFBRSxVQUFVLEtBQUs7QUFDNUIsWUFBTSxLQUFLLEVBQUUsVUFBVSxLQUFLO0FBQzVCLFVBQUksQ0FBQyxLQUFLLGFBQWEsS0FBSyxNQUFNLElBQUksRUFBRSxJQUFJLEdBQUc7QUFDN0MsYUFBSyxZQUFZO0FBQ2pCLGFBQUssY0FBYyxLQUFLLGNBQWMsRUFBRSxTQUFTLEVBQUUsT0FBTztBQUMxRCxjQUFNLFFBQVEsS0FBSyxZQUFZLGNBQTJCLGtCQUFrQixLQUFLLGFBQWEsRUFBRSxJQUFJO0FBQ3BHLGVBQU8sVUFBVSxJQUFJLGlCQUFpQjtBQUN0QyxhQUFLLHNCQUFzQixJQUFJO0FBQy9CLGFBQUssVUFBVSxrQkFBa0IsS0FBSyxnQkFBZ0IsS0FBSyxhQUFhLEVBQUU7QUFBQSxNQUM1RTtBQUVBLFVBQUksS0FBSyxXQUFXO0FBQ2xCLGFBQUssY0FBYyxFQUFFLFNBQVMsRUFBRSxPQUFPO0FBQ3ZDLGFBQUssa0JBQWtCLEVBQUUsU0FBUyxFQUFFLE9BQU87QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFBQSxJQUVRLGdCQUFnQixHQUF1QjtBQUM3QyxVQUFJLENBQUMsS0FBSyxnQkFBZ0IsRUFBRSxjQUFjLEtBQUssY0FBZTtBQUU5RCxZQUFNLE9BQU8sS0FBSztBQUNsQixZQUFNLFVBQVUsS0FBSztBQUNyQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxZQUFZO0FBRWpCLFlBQU0sUUFBUSxLQUFLLFlBQVksY0FBMkIsa0JBQWtCLEtBQUssRUFBRSxJQUFJO0FBQ3ZGLGFBQU8sVUFBVSxPQUFPLGlCQUFpQjtBQUN6QyxXQUFLLGNBQWM7QUFFbkIsWUFBTSxlQUFlLEtBQUssZUFBZSxRQUFRLFVBQVU7QUFDM0QsV0FBSyxpQkFBaUI7QUFFdEIsVUFBSSxTQUFTO0FBQ1gsWUFBSSxnQkFBZ0IsQ0FBQyxLQUFLLFlBQVksSUFBSSxZQUFZLEdBQUc7QUFDdkQsZUFBSyxhQUFhLEtBQUssSUFBSSxZQUFZO0FBQUEsUUFDekM7QUFDQSxhQUFLLHNCQUFzQjtBQUMzQixhQUFLLFVBQVUsa0JBQWtCLEtBQUssZ0JBQWdCLElBQUk7QUFBQSxNQUM1RCxPQUFPO0FBRUwsYUFBSyxpQkFBaUIsS0FBSyxFQUFFO0FBQUEsTUFDL0I7QUFBQSxJQUNGO0FBQUEsSUFFUSxpQkFBaUIsUUFBc0I7QUFDN0MsWUFBTSxTQUFTLEtBQUssWUFBWSxjQUEyQixrQkFBa0IsTUFBTSxJQUFJO0FBQ3ZGLFVBQUksQ0FBQyxVQUFVLE9BQU8sVUFBVSxTQUFTLE1BQU0sRUFBRztBQUVsRCxXQUFLLGlCQUFpQixLQUFLLG1CQUFtQixTQUFTLE9BQU87QUFDOUQsV0FBSyw0QkFBNEI7QUFDakMsV0FBSyxzQkFBc0I7QUFDM0IsV0FBSyxVQUFVLGtCQUFrQixLQUFLLGdCQUFnQixJQUFJO0FBQUEsSUFDNUQ7QUFBQSxJQUVRLGdCQUFnQixRQUFzQjtBQUM1QyxVQUFJLEtBQUssWUFBWSxJQUFJLE1BQU0sRUFBRztBQUNsQyxVQUFJLENBQUMsS0FBSyxnQkFBZ0I7QUFDeEIsYUFBSyxTQUFTLG1FQUFtRTtBQUNqRjtBQUFBLE1BQ0Y7QUFDQSxXQUFLLGFBQWEsS0FBSyxnQkFBZ0IsTUFBTTtBQUFBLElBQy9DO0FBQUEsSUFFUSxhQUFhLFFBQWdCLFFBQXNCO0FBQ3pELFlBQU0sTUFBTSxLQUFLLFVBQVUsZUFBZSxRQUFRLE1BQU07QUFDeEQsVUFBSSxDQUFDLElBQUksSUFBSTtBQUNYLGFBQUssaUJBQWlCO0FBQ3RCLGFBQUssNEJBQTRCO0FBQ2pDLGFBQUssc0JBQXNCO0FBQzNCLFlBQUksSUFBSSxRQUFRO0FBQ2QsZUFBSyxxQkFBcUIsUUFBUSxRQUFRLElBQUksTUFBTTtBQUFBLFFBQ3REO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGNBQWMsTUFBZ0IsR0FBVyxHQUFpQjtBQUNoRSxZQUFNLE9BQU8sV0FBVyxLQUFLLEtBQUs7QUFDbEMsV0FBSyxVQUFVLE1BQU0sWUFBWSxpQkFBaUIsS0FBSyxLQUFLO0FBQzVELFdBQUssVUFBVSxNQUFNLFlBQVksY0FBYyxLQUFLLE1BQU07QUFDMUQsV0FBSyxVQUFVLE1BQU0sWUFBWSxrQkFBa0IsS0FBSyxNQUFNO0FBQzlELFdBQUssVUFBVSxZQUFZO0FBQUEsaUNBQ0UsWUFBWSxLQUFLLEtBQUssQ0FBQyxTQUFTLEtBQUssS0FBSztBQUFBLGdDQUMzQyxLQUFLLEtBQUs7QUFBQTtBQUV0QyxXQUFLLFVBQVUsVUFBVSxJQUFJLFFBQVE7QUFDckMsV0FBSyxjQUFjLEdBQUcsQ0FBQztBQUFBLElBQ3pCO0FBQUEsSUFFUSxjQUFjLEdBQVcsR0FBaUI7QUFDaEQsV0FBSyxVQUFVLE1BQU0sWUFBWSxhQUFhLEtBQUssTUFBTSxJQUFJLEVBQUUsQ0FBQyxPQUFPLEtBQUssTUFBTSxJQUFJLEVBQUUsQ0FBQztBQUFBLElBQzNGO0FBQUEsSUFFUSxnQkFBc0I7QUFDNUIsV0FBSyxVQUFVLFVBQVUsT0FBTyxRQUFRO0FBQ3hDLFdBQUssVUFBVSxNQUFNLFlBQVk7QUFBQSxJQUNuQztBQUFBLElBRVEsa0JBQWtCLFNBQWlCLFNBQXVCO0FBQ2hFLFVBQUksUUFBNEI7QUFDaEMsWUFBTSxRQUFRLEtBQUssZUFBZSxpQkFBOEIseUJBQXlCO0FBQ3pGLGlCQUFXLE1BQU0sT0FBTztBQUN0QixjQUFNLElBQUksR0FBRyxzQkFBc0I7QUFFbkMsWUFDRSxXQUFXLEVBQUUsT0FBTyxNQUNwQixXQUFXLEVBQUUsUUFBUSxNQUNyQixXQUFXLEVBQUUsTUFBTSxNQUNuQixXQUFXLEVBQUUsU0FBUyxJQUN0QjtBQUNBLGtCQUFRO0FBQ1I7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLFVBQUksVUFBVSxLQUFLLGVBQWU7QUFDaEMsYUFBSyxpQkFBaUI7QUFDdEIsYUFBSyxnQkFBZ0I7QUFDckIsYUFBSyxlQUFlLFVBQVUsSUFBSSxZQUFZO0FBQUEsTUFDaEQ7QUFBQSxJQUNGO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsV0FBSyxlQUFlLFVBQVUsT0FBTyxZQUFZO0FBQ2pELFdBQUssZ0JBQWdCO0FBQUEsSUFDdkI7QUFBQSxJQUVRLDhCQUFvQztBQUMxQyxZQUFNLFFBQVEsS0FBSyxZQUFZLGlCQUE4QixZQUFZO0FBQ3pFLGlCQUFXLE1BQU0sT0FBTztBQUN0QixXQUFHLFVBQVUsT0FBTyxZQUFZLEdBQUcsUUFBUSxXQUFXLEtBQUssY0FBYztBQUFBLE1BQzNFO0FBQUEsSUFDRjtBQUFBLElBRVEsc0JBQXNCLGNBQWMsT0FBYTtBQUN2RCxZQUFNLFNBQVMsZUFBZSxLQUFLLG1CQUFtQjtBQUN0RCxZQUFNLFFBQVEsS0FBSyxlQUFlLGlCQUE4Qix5QkFBeUI7QUFDekYsaUJBQVcsTUFBTSxPQUFPO0FBQ3RCLFdBQUcsVUFBVSxPQUFPLGdCQUFnQixNQUFNO0FBQUEsTUFDNUM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FMOWNBLE1BQU0sZUFBNkI7QUFBQSxJQUNqQyxlQUFlO0FBQUEsSUFDZixpQkFBaUIsQ0FBQztBQUFBLElBQ2xCLFdBQVc7QUFBQSxJQUNYLG1CQUFtQjtBQUFBLEVBQ3JCO0FBRUEsaUJBQWUsT0FBc0I7QUFFbkMsUUFBSSxTQUFTLE9BQU8sT0FBTztBQUN6QixVQUFJO0FBQ0YsY0FBTSxTQUFTLE1BQU07QUFBQSxNQUN2QixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFHQSxVQUFNLFFBQVEsWUFBWTtBQUFBLE1BQ3hCLFdBQVc7QUFBQSxNQUNYLFdBQVc7QUFBQSxNQUNYLGdCQUFnQjtBQUFBLElBQ2xCLENBQUM7QUFFRCxRQUFJLGVBQWU7QUFDbkIsUUFBSSxhQUFhO0FBQ2pCLFFBQUksZ0JBQWdCO0FBQ3BCLFVBQU0scUJBQXFCLFlBQTJCO0FBQ3BELFVBQUksQ0FBQyxlQUFlO0FBQ2xCLHdCQUFnQjtBQUNoQixjQUFNLE9BQU87QUFBQSxNQUNmO0FBQ0EsVUFBSSxDQUFDLGNBQWM7QUFDakIsdUJBQWU7QUFDZixjQUFNLE1BQU0sS0FBSztBQUFBLFVBQ2YsS0FBSztBQUFBLFVBQ0wsUUFBUTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFVBQ1IsVUFBVTtBQUFBLFVBQ1YsT0FBTztBQUFBLFFBQ1QsQ0FBQztBQUNELHFCQUFhO0FBQUEsTUFDZjtBQUNBLFVBQUksWUFBWTtBQUNkLGNBQU0sUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLE1BQ2hFO0FBQUEsSUFDRjtBQUVBLFVBQU0sY0FBYyxDQUFDLEtBQWEsU0FBc0Q7QUFDdEYsVUFBSSxDQUFDLFdBQVk7QUFDakIsWUFBTSxRQUFRLEtBQUssSUFBSTtBQUFBLElBQ3pCO0FBR0EsVUFBTSxVQUFVLE1BQU0sVUFBaUMsNkJBQTZCLFlBQVk7QUFDaEcsVUFBTSxPQUFxQjtBQUFBLE1BQ3pCLGVBQWU7QUFBQSxNQUNmLGlCQUFpQixNQUFNLFFBQVEsU0FBUyxlQUFlLElBQ25ELFFBQVEsZ0JBQWdCLE9BQU8sQ0FBQyxNQUFtQixPQUFPLE1BQU0sUUFBUSxJQUN4RSxDQUFDO0FBQUEsTUFDTCxXQUFXLE9BQU8sU0FBUyxTQUFTLFNBQVMsSUFBSSxPQUFPLFFBQVEsU0FBUyxJQUFJO0FBQUEsTUFDN0UsbUJBQ0UsT0FBTyxTQUFTLFNBQVMsaUJBQWlCLEtBQzFDLE9BQU8sUUFBUSxpQkFBaUIsS0FBSyxLQUNyQyxPQUFPLFFBQVEsaUJBQWlCLElBQUksYUFBYSxTQUM3QyxPQUFPLFFBQVEsaUJBQWlCLElBQ2hDO0FBQUEsSUFDUjtBQUdBLFFBQUksU0FBcUI7QUFDekIsUUFBSSxhQUFhO0FBQ2pCLFFBQUksUUFBUTtBQUNaLFFBQUksU0FBUztBQUNiLFFBQUksY0FBYyxvQkFBSSxJQUFZO0FBQ2xDLFFBQUksbUJBQW1CLG9CQUFJLElBQVk7QUFDdkMsUUFBSSxpQkFBZ0M7QUFDcEMsUUFBSSxpQkFBZ0M7QUFDcEMsUUFBSSxTQUFTO0FBRWIsVUFBTSxVQUFVLElBQUksZ0JBQWdCO0FBRXBDLFVBQU0sZ0JBQWdCLE1BQXlCO0FBQzdDLFlBQU0sUUFBUSxhQUFhLFVBQVUsS0FBSyxhQUFhLENBQUM7QUFDeEQsYUFBTztBQUFBLFFBQ0w7QUFBQSxRQUNBO0FBQUEsUUFDQSxPQUFPO0FBQUEsUUFDUDtBQUFBLFFBQ0E7QUFBQSxRQUNBLFNBQVMsTUFBTTtBQUFBLFFBQ2YsWUFBWSxNQUFNO0FBQUEsUUFDbEIsYUFBYSxZQUFZO0FBQUEsUUFDekIsWUFBWSxNQUFNLE1BQU07QUFBQSxRQUN4QixpQkFBaUIsaUJBQWlCO0FBQUEsUUFDbEMsYUFBYSxhQUFhO0FBQUEsUUFDMUIsT0FBTyxNQUFNLFFBQVE7QUFBQSxRQUNyQixRQUFRO0FBQUEsVUFDTjtBQUFBLFVBQ0E7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxVQUFNLGtCQUFrQixNQUFZO0FBQ2xDLFVBQUksT0FBTyxNQUFNO0FBQ2YsZUFBTyxLQUFLLFFBQVEsY0FBYztBQUFBLE1BQ3BDO0FBQUEsSUFDRjtBQUVBLFVBQU0sa0JBQWtCLE1BQVk7QUFDbEMsV0FBSyxZQUFZLEtBQUssSUFBSSxLQUFLLFdBQVcsS0FBSztBQUMvQyxXQUFLLG9CQUFvQjtBQUN6QixnQkFBVSw2QkFBNkIsSUFBSSxFQUFFLE1BQU0sTUFBTTtBQUFBLE1BQUMsQ0FBQztBQUFBLElBQzdEO0FBRUEsVUFBTSxhQUFhLENBQUMsVUFBd0I7QUFDMUMsbUJBQWEsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLGFBQWEsU0FBUyxHQUFHLEtBQUssQ0FBQztBQUNqRSxZQUFNLFFBQVEsYUFBYSxVQUFVO0FBQ3JDLGtCQUFZLE1BQU07QUFDbEIsZUFBUztBQUVULFNBQUcsV0FBVztBQUNkLFNBQUcsWUFBWSxPQUFPLFlBQVksYUFBYSxNQUFNO0FBQ3JELFNBQUcsU0FBUyxLQUFLO0FBR2pCLGNBQVEsZUFBZSxPQUFPLEtBQUs7QUFDbkMsNEJBQXNCLE1BQU0sUUFBUSxXQUFXLENBQUM7QUFDaEQsc0JBQWdCO0FBQUEsSUFDbEI7QUFFQSxVQUFNLGVBQWUsQ0FBQyxRQUFnQixXQUFxRDtBQUN6RixVQUFJLFdBQVcsVUFBVyxRQUFPLEVBQUUsSUFBSSxNQUFNO0FBQzdDLFlBQU0sUUFBUSxhQUFhLFVBQVU7QUFDckMsWUFBTSxPQUFPLE1BQU0sTUFBTSxLQUFLLENBQUMsTUFBTSxFQUFFLE9BQU8sTUFBTTtBQUNwRCxZQUFNLE9BQU8sTUFBTSxNQUFNLEtBQUssQ0FBQyxNQUFNLEVBQUUsT0FBTyxNQUFNO0FBQ3BELFVBQUksQ0FBQyxRQUFRLENBQUMsUUFBUSxZQUFZLElBQUksTUFBTSxHQUFHO0FBQzdDLGVBQU8sRUFBRSxJQUFJLE1BQU07QUFBQSxNQUNyQjtBQUVBLFVBQUksS0FBSyxPQUFPLEtBQUssY0FBYztBQUNqQyxvQkFBWSxJQUFJLE1BQU07QUFDdEIsa0JBQVU7QUFDVixpQkFBUyxNQUFNLEtBQUssSUFBSSxTQUFTLEdBQUcsQ0FBQyxJQUFJO0FBQ3pDLFdBQUcsU0FBUyxLQUFLO0FBQ2pCLFdBQUcsZUFBZSxRQUFRLElBQUk7QUFDOUIsZ0JBQVEsa0JBQWtCLEtBQUssT0FBTyxLQUFLLFFBQVEsS0FBSyxRQUFRLEtBQUssV0FBVztBQUNoRixvQkFBWSxTQUFTLEVBQUUsUUFBUSxNQUFNLFFBQVEsS0FBSyxDQUFDO0FBRW5ELFlBQUksVUFBVSxTQUFTO0FBQ3JCLGNBQUk7QUFDRixzQkFBVSxRQUFRLEVBQUU7QUFBQSxVQUN0QixRQUFRO0FBQUEsVUFFUjtBQUFBLFFBQ0Y7QUFHQSxZQUFJLFlBQVksUUFBUSxNQUFNLE1BQU0sUUFBUTtBQUMxQyxtQkFBUztBQUNULG1CQUFTO0FBQ1QsYUFBRyxTQUFTLEtBQUs7QUFDakIsMkJBQWlCLElBQUksTUFBTSxFQUFFO0FBQzdCLGNBQUksQ0FBQyxLQUFLLGdCQUFnQixTQUFTLE1BQU0sRUFBRSxHQUFHO0FBQzVDLGlCQUFLLGdCQUFnQixLQUFLLE1BQU0sRUFBRTtBQUFBLFVBQ3BDO0FBQ0EsMEJBQWdCO0FBRWhCLGtCQUFRLGlCQUFpQjtBQUN6QixzQkFBWSxZQUFZLEVBQUUsUUFBUSxJQUFJLENBQUM7QUFDdkMsYUFBRyxnQkFBZ0IsY0FBYyxhQUFhLFNBQVMsQ0FBQztBQUFBLFFBQzFEO0FBRUEsd0JBQWdCO0FBQ2hCLGVBQU8sRUFBRSxJQUFJLEtBQUs7QUFBQSxNQUNwQjtBQUdBLGVBQVM7QUFDVCxrQkFBWSxVQUFVLEVBQUUsUUFBUSxJQUFJLENBQUM7QUFDckMsY0FBUSxpQkFBaUI7QUFDekIsVUFBSTtBQUNKLFVBQUksS0FBSyxTQUFTO0FBQ2hCLGlCQUFTLEtBQUssYUFBYTtBQUFBLE1BQzdCLE9BQU87QUFDTCxjQUFNLFlBQVksV0FBVyxLQUFLLEtBQUssRUFBRTtBQUN6QyxpQkFBUyxZQUFZLFNBQVMsWUFBWSxLQUFLLFNBQVM7QUFBQSxNQUMxRDtBQUNBLHNCQUFnQjtBQUNoQixhQUFPLEVBQUUsSUFBSSxPQUFPLE9BQU87QUFBQSxJQUM3QjtBQUVBLFVBQU0sS0FBSyxJQUFJLFNBQVM7QUFBQSxNQUN0QixhQUFhLE1BQU07QUFDakIsMkJBQW1CLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQ25DLG9CQUFZLFNBQVMsRUFBRSxRQUFRLElBQUksQ0FBQztBQUNwQyxnQkFBUTtBQUNSLGlCQUFTO0FBQ1QseUJBQWlCLE1BQU07QUFDdkIsbUJBQVcsQ0FBQztBQUFBLE1BQ2Q7QUFBQSxNQUNBLGdCQUFnQixDQUFDLFFBQVEsV0FBVztBQUNsQywyQkFBbUIsRUFBRSxNQUFNLE1BQU07QUFBQSxRQUFDLENBQUM7QUFDbkMsZUFBTyxhQUFhLFFBQVEsTUFBTTtBQUFBLE1BQ3BDO0FBQUEsTUFDQSxjQUFjLE1BQU07QUFDbEIsMkJBQW1CLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQ25DLG9CQUFZLFVBQVUsRUFBRSxRQUFRLE1BQU0sUUFBUSxLQUFLLENBQUM7QUFBQSxNQUN0RDtBQUFBLE1BQ0EsYUFBYSxNQUFNO0FBQ2pCLG9CQUFZLFNBQVMsRUFBRSxRQUFRLElBQUksQ0FBQztBQUNwQyxZQUFJLGFBQWEsSUFBSSxhQUFhLFFBQVE7QUFDeEMscUJBQVcsYUFBYSxDQUFDO0FBQUEsUUFDM0IsT0FBTztBQUNMLG1CQUFTO0FBQ1QsMEJBQWdCO0FBQ2hCLGFBQUcsWUFBWSxPQUFPLGlCQUFpQixNQUFNLGFBQWEsUUFBUSxLQUFLLFNBQVM7QUFDaEYsMEJBQWdCO0FBQUEsUUFDbEI7QUFBQSxNQUNGO0FBQUEsTUFDQSxhQUFhLE1BQU07QUFDakIsY0FBTSxRQUFRLFNBQVMsRUFBRSxRQUFRLElBQUksQ0FBQztBQUN0QyxnQkFBUTtBQUNSLGlCQUFTO0FBQ1QseUJBQWlCLE1BQU07QUFDdkIsbUJBQVcsQ0FBQztBQUFBLE1BQ2Q7QUFBQSxNQUNBLGNBQWMsTUFBTTtBQUNsQixjQUFNLFFBQVEsTUFBTSxXQUFXO0FBQy9CLFdBQUcsU0FBUyxLQUFLO0FBQ2pCLHdCQUFnQjtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxtQkFBbUIsQ0FBQyxLQUFLLFNBQVM7QUFDaEMseUJBQWlCO0FBQ2pCLHlCQUFpQjtBQUNqQix3QkFBZ0I7QUFBQSxNQUNsQjtBQUFBLElBQ0YsQ0FBQztBQUVELE9BQUcsU0FBUyxNQUFNLFFBQVEsQ0FBQztBQUUzQixZQUFRLFdBQVcsTUFBTTtBQUN2QixTQUFHLFNBQVM7QUFDWixzQkFBZ0I7QUFBQSxJQUNsQixDQUFDO0FBRUQsVUFBTSxPQUFPLElBQUksZUFBQUMsUUFBTyxLQUFLO0FBQUEsTUFDM0IsTUFBTSxlQUFBQSxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixPQUFPLE9BQU87QUFBQSxNQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2YsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsTUFDVjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsT0FBTztBQUFBLElBQ2pCLENBQUM7QUFHRCxTQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxZQUFFLGVBQWU7QUFBQSxRQUNuQixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0YsQ0FBQztBQUdEO0FBQUEsTUFDRSxPQUFPO0FBQUEsUUFDTCwyQkFBMkI7QUFBQSxVQUN6QixHQUFHO0FBQUEsVUFDSCxXQUFXLEtBQUssSUFBSSxLQUFLLFdBQVcsS0FBSztBQUFBLFVBQ3pDLG1CQUFtQjtBQUFBLFFBQ3JCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsRUFBRSxZQUFZLEtBQU07QUFBQSxJQUN0QjtBQUdBLFdBQU8sT0FBTztBQUFBLE1BQ1osT0FBTyxjQUFjO0FBQUEsTUFDckIsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixrQkFBUSxlQUFlLEVBQUU7QUFBQSxRQUMzQjtBQUNBLHdCQUFnQjtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxRQUFRO0FBQ04saUJBQVM7QUFDVCxhQUFLLE1BQU0sTUFBTSxpQkFBaUI7QUFBQSxNQUNwQztBQUFBLE1BQ0EsU0FBUztBQUNQLGlCQUFTO0FBQ1QsYUFBSyxNQUFNLE9BQU8saUJBQWlCO0FBQUEsTUFDckM7QUFBQSxNQUNBLFlBQVk7QUFDVixnQkFBUTtBQUNSLGlCQUFTO0FBQ1QseUJBQWlCLE1BQU07QUFDdkIsbUJBQVcsQ0FBQztBQUFBLE1BQ2Q7QUFBQSxNQUNBLFlBQVk7QUFDVixZQUFJLGFBQWEsSUFBSSxhQUFhLFFBQVE7QUFDeEMscUJBQVcsYUFBYSxDQUFDO0FBQUEsUUFDM0IsT0FBTztBQUNMLG1CQUFTO0FBQ1QsMEJBQWdCO0FBQ2hCLGFBQUcsWUFBWSxPQUFPLGlCQUFpQixNQUFNLGFBQWEsUUFBUSxLQUFLLFNBQVM7QUFDaEYsMEJBQWdCO0FBQUEsUUFDbEI7QUFBQSxNQUNGO0FBQUEsTUFDQSxZQUFZLE9BQWU7QUFDekIsbUJBQVcsS0FBSztBQUFBLE1BQ2xCO0FBQUEsTUFDQSxVQUFVLFFBQWdCLFFBQWdCO0FBQ3hDLGNBQU0sTUFBTSxhQUFhLFFBQVEsTUFBTTtBQUN2QyxZQUFJLENBQUMsSUFBSSxNQUFNLElBQUksUUFBUTtBQUN6QixhQUFHLHFCQUFxQixRQUFRLFFBQVEsSUFBSSxNQUFNO0FBQUEsUUFDcEQ7QUFDQSxlQUFPLElBQUk7QUFBQSxNQUNiO0FBQUEsTUFDQSxhQUFhO0FBQ1gsY0FBTSxRQUFRLE1BQU0sV0FBVztBQUMvQixXQUFHLFNBQVMsS0FBSztBQUNqQix3QkFBZ0I7QUFDaEIsZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBR0EsU0FBSztBQUFBLEVBQ1A7QUFFQSxPQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
