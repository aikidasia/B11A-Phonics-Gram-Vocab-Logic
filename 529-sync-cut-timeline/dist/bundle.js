(() => {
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

  // src/reels.ts
  var REELS = [
    {
      id: 1,
      code: "REEL 01",
      documentaryTitle: "Arctic Wildlife",
      aspect: "progressive",
      timeFrame: "past",
      tenseLabel: "Past Progressive",
      storyboardPath: "assets/storyboards/reel_1.jpg",
      beforeBlank: "When the polar bear appeared, the crew",
      afterBlank: "the ice shelf.",
      actionLabel: "Filming ice shelf",
      referenceLabel: "Bear appeared",
      timeline: {
        actionStart: 0.12,
        actionEnd: 0.39,
        checkpointPos: 0.25,
        referencePos: 0.27
      },
      choices: [
        { id: "r1_a", auxiliary: "was", participle: "filming", label: "was filming", isCorrect: true, tenseTag: "Past Progressive" },
        { id: "r1_b", auxiliary: "had", participle: "filmed", label: "had filmed", isCorrect: false, tenseTag: "Past Perfect" },
        { id: "r1_c", auxiliary: "is", participle: "filming", label: "is filming", isCorrect: false, tenseTag: "Present Progressive" },
        { id: "r1_d", auxiliary: "will be", participle: "filming", label: "will be filming", isCorrect: false, tenseTag: "Future Progressive" }
      ],
      geometryHint: "Look at the stretched cyan ribbon \u2014 it was ongoing in the PAST right when the bear appeared (was + -ing).",
      successNote: "Past Progressive! The stretched ribbon shows an ongoing action in progress at a past moment."
    },
    {
      id: 2,
      code: "REEL 02",
      documentaryTitle: "Transcontinental Express",
      aspect: "perfect",
      timeFrame: "past",
      tenseLabel: "Past Perfect",
      storyboardPath: "assets/storyboards/reel_2.jpg",
      beforeBlank: "By the time the train arrived, the crew",
      afterBlank: "the gear.",
      actionLabel: "Packed the gear",
      referenceLabel: "Train arrived",
      timeline: {
        actionStart: 0.14,
        actionEnd: 0.24,
        checkpointPos: 0.2,
        referencePos: 0.36
      },
      choices: [
        { id: "r2_a", auxiliary: "was", participle: "packing", label: "was packing", isCorrect: false, tenseTag: "Past Progressive" },
        { id: "r2_b", auxiliary: "had", participle: "packed", label: "had packed", isCorrect: true, tenseTag: "Past Perfect" },
        { id: "r2_c", auxiliary: "has", participle: "packed", label: "has packed", isCorrect: false, tenseTag: "Present Perfect" },
        { id: "r2_d", auxiliary: "will have", participle: "packed", label: "will have packed", isCorrect: false, tenseTag: "Future Perfect" }
      ],
      geometryHint: "Look at the pinned amber checkpoint \u2014 packing finished BEFORE the past train arrived (had + past participle).",
      successNote: "Past Perfect! The pinned checkpoint shows an action completed before another past event."
    },
    {
      id: 3,
      code: "REEL 03",
      documentaryTitle: "Canyon Raptors",
      aspect: "progressive",
      timeFrame: "present",
      tenseLabel: "Present Progressive",
      storyboardPath: "assets/storyboards/reel_3.jpg",
      beforeBlank: "Look through the lens right now \u2014 the golden eagle",
      afterBlank: "over the ridge.",
      actionLabel: "Eagle soaring",
      referenceLabel: "NOW",
      referenceIsNow: true,
      timeline: {
        actionStart: 0.37,
        actionEnd: 0.63,
        checkpointPos: 0.5,
        referencePos: 0.5
      },
      choices: [
        { id: "r3_a", auxiliary: "has", participle: "soared", label: "has soared", isCorrect: false, tenseTag: "Present Perfect" },
        { id: "r3_b", auxiliary: "was", participle: "soaring", label: "was soaring", isCorrect: false, tenseTag: "Past Progressive" },
        { id: "r3_c", auxiliary: "is", participle: "soaring", label: "is soaring", isCorrect: true, tenseTag: "Present Progressive" },
        { id: "r3_d", auxiliary: "will be", participle: "soaring", label: "will be soaring", isCorrect: false, tenseTag: "Future Progressive" }
      ],
      geometryHint: "The stretched cyan ribbon runs right across NOW \u2014 it is happening at this exact moment (is + -ing).",
      successNote: "Present Progressive! The ongoing ribbon spans directly through NOW."
    },
    {
      id: 4,
      code: "REEL 04",
      documentaryTitle: "Coral Reef Expedition",
      aspect: "perfect",
      timeFrame: "present",
      tenseLabel: "Present Perfect",
      storyboardPath: "assets/storyboards/reel_4.jpg",
      beforeBlank: "Since last spring, the marine biologist",
      afterBlank: "this reef up to today.",
      actionLabel: "Studied the reef",
      referenceLabel: "NOW",
      referenceIsNow: true,
      timeline: {
        actionStart: 0.25,
        actionEnd: 0.36,
        checkpointPos: 0.32,
        referencePos: 0.5
      },
      choices: [
        { id: "r4_a", auxiliary: "is", participle: "studying", label: "is studying", isCorrect: false, tenseTag: "Present Progressive" },
        { id: "r4_b", auxiliary: "had", participle: "studied", label: "had studied", isCorrect: false, tenseTag: "Past Perfect" },
        { id: "r4_c", auxiliary: "will have", participle: "studied", label: "will have studied", isCorrect: false, tenseTag: "Future Perfect" },
        { id: "r4_d", auxiliary: "has", participle: "studied", label: "has studied", isCorrect: true, tenseTag: "Present Perfect" }
      ],
      geometryHint: "The pinned amber checkpoint connects a completed action leading right up to NOW (has + past participle).",
      successNote: "Present Perfect! Completed before and connected directly to NOW."
    },
    {
      id: 5,
      code: "REEL 05",
      documentaryTitle: "Deep Space Launch",
      aspect: "progressive",
      timeFrame: "future",
      tenseLabel: "Future Progressive",
      storyboardPath: "assets/storyboards/reel_5.jpg",
      beforeBlank: "At midnight tomorrow, the new satellite",
      afterBlank: "the Earth.",
      actionLabel: "Orbiting Earth",
      referenceLabel: "Tomorrow 12:00 AM",
      timeline: {
        actionStart: 0.62,
        actionEnd: 0.89,
        checkpointPos: 0.75,
        referencePos: 0.75
      },
      choices: [
        { id: "r5_a", auxiliary: "will be", participle: "orbiting", label: "will be orbiting", isCorrect: true, tenseTag: "Future Progressive" },
        { id: "r5_b", auxiliary: "will have", participle: "orbited", label: "will have orbited", isCorrect: false, tenseTag: "Future Perfect" },
        { id: "r5_c", auxiliary: "is", participle: "orbiting", label: "is orbiting", isCorrect: false, tenseTag: "Present Progressive" },
        { id: "r5_d", auxiliary: "was", participle: "orbiting", label: "was orbiting", isCorrect: false, tenseTag: "Past Progressive" }
      ],
      geometryHint: "The stretched cyan ribbon sits in the FUTURE spanning across midnight tomorrow (will be + -ing).",
      successNote: "Future Progressive! The ribbon shows an ongoing action in progress at a future time."
    },
    {
      id: 6,
      code: "REEL 06",
      documentaryTitle: "Solar Sail Voyage",
      aspect: "perfect",
      timeFrame: "future",
      tenseLabel: "Future Perfect",
      storyboardPath: "assets/storyboards/reel_6.jpg",
      beforeBlank: "By 5:00 PM tomorrow, the expedition boat",
      afterBlank: "the finish buoy.",
      actionLabel: "Crossed finish buoy",
      referenceLabel: "Tomorrow 5:00 PM",
      timeline: {
        actionStart: 0.62,
        actionEnd: 0.72,
        checkpointPos: 0.68,
        referencePos: 0.85
      },
      choices: [
        { id: "r6_a", auxiliary: "will be", participle: "crossing", label: "will be crossing", isCorrect: false, tenseTag: "Future Progressive" },
        { id: "r6_b", auxiliary: "had", participle: "crossed", label: "had crossed", isCorrect: false, tenseTag: "Past Perfect" },
        { id: "r6_c", auxiliary: "will have", participle: "crossed", label: "will have crossed", isCorrect: true, tenseTag: "Future Perfect" },
        { id: "r6_d", auxiliary: "has", participle: "crossed", label: "has crossed", isCorrect: false, tenseTag: "Present Perfect" }
      ],
      geometryHint: "The pinned amber checkpoint finishes BEFORE the future 5:00 PM deadline (will have + past participle).",
      successNote: "Future Perfect! Completed before a specific future deadline."
    },
    {
      id: 7,
      code: "REEL 07",
      documentaryTitle: "Storm Chasers",
      aspect: "progressive",
      timeFrame: "past",
      tenseLabel: "Past Progressive",
      storyboardPath: "assets/storyboards/reel_7.jpg",
      beforeBlank: "While the thunder rolled in, the scientists",
      afterBlank: "the wind speed.",
      actionLabel: "Tracking wind speed",
      referenceLabel: "Thunder rolled in",
      timeline: {
        actionStart: 0.14,
        actionEnd: 0.41,
        checkpointPos: 0.28,
        referencePos: 0.29
      },
      choices: [
        { id: "r7_a", auxiliary: "had", participle: "tracked", label: "had tracked", isCorrect: false, tenseTag: "Past Perfect" },
        { id: "r7_b", auxiliary: "were", participle: "tracking", label: "were tracking", isCorrect: true, tenseTag: "Past Progressive" },
        { id: "r7_c", auxiliary: "are", participle: "tracking", label: "are tracking", isCorrect: false, tenseTag: "Present Progressive" },
        { id: "r7_d", auxiliary: "will be", participle: "tracking", label: "will be tracking", isCorrect: false, tenseTag: "Future Progressive" }
      ],
      geometryHint: 'The stretched cyan ribbon overlaps a PAST storm with a plural subject ("scientists") \u2014 use were + -ing.',
      successNote: "Past Progressive! Ongoing plural action overlapping a past event."
    },
    {
      id: 8,
      code: "REEL 08",
      documentaryTitle: "Volcano Watch",
      aspect: "perfect",
      timeFrame: "past",
      tenseLabel: "Past Perfect",
      storyboardPath: "assets/storyboards/reel_8.jpg",
      beforeBlank: "Before the ash cloud rose, the team",
      afterBlank: "the weather drone.",
      actionLabel: "Launched drone",
      referenceLabel: "Ash cloud rose",
      timeline: {
        actionStart: 0.13,
        actionEnd: 0.23,
        checkpointPos: 0.19,
        referencePos: 0.37
      },
      choices: [
        { id: "r8_a", auxiliary: "was", participle: "launching", label: "was launching", isCorrect: false, tenseTag: "Past Progressive" },
        { id: "r8_b", auxiliary: "has", participle: "launched", label: "has launched", isCorrect: false, tenseTag: "Present Perfect" },
        { id: "r8_c", auxiliary: "will have", participle: "launched", label: "will have launched", isCorrect: false, tenseTag: "Future Perfect" },
        { id: "r8_d", auxiliary: "had", participle: "launched", label: "had launched", isCorrect: true, tenseTag: "Past Perfect" }
      ],
      geometryHint: "The pinned amber checkpoint finished BEFORE the past ash cloud rose (had + past participle).",
      successNote: "Past Perfect! Launch completed safely before the ash cloud rose."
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
    bgm: "assets/audio/suite_bgm.mp3",
    snap: "assets/audio/sfx_snap.wav",
    lock: "assets/audio/sfx_lock.wav",
    buzz: "assets/audio/sfx_buzz.wav",
    scrub: "assets/audio/sfx_scrub.wav",
    complete: "assets/audio/sfx_complete.wav"
  };
  var SuiteAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.72,
        muteStorageKey: "sync_cut_timeline_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load(TRACKS);
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
      }
    }
    playSnap() {
      this.mgr.unlock();
      this.mgr.playSfx("snap", { volume: 0.65, jitter: 0.05 });
    }
    playLock() {
      this.mgr.unlock();
      this.mgr.playSfx("lock", { volume: 0.8 });
    }
    playBuzz() {
      this.mgr.unlock();
      this.mgr.playSfx("buzz", { volume: 0.6 });
    }
    playScrub() {
      this.mgr.unlock();
      this.mgr.playSfx("scrub", { volume: 0.3, jitter: 0.08, minGapMs: 70 });
    }
    playComplete() {
      this.mgr.unlock();
      this.mgr.playSfx("complete", { volume: 0.85 });
    }
    toggleMute() {
      const next = this.mgr.toggleMute();
      if (!next && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return next;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/timelineCanvas.ts
  var TimelineCanvas = class {
    canvas;
    ctx;
    stageEl = null;
    width = 1280;
    height = 720;
    dpr = 1;
    bgImage = null;
    storyboardImages = /* @__PURE__ */ new Map();
    currentReel = null;
    locked = false;
    lockProgress = 0;
    // 0..1 animation
    wrongPulse = 0;
    // 0..1 decay
    elapsed = 0;
    isTitleMode = true;
    playhead = 0.22;
    // normalized 0..1
    targetPlayhead = null;
    draggingPlayhead = false;
    lastScrubTickBucket = -1;
    sparks = [];
    onScrubTick;
    constructor(canvas, stageEl, onScrubTick) {
      this.canvas = canvas;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not acquire 2D context for timeline canvas");
      }
      this.ctx = context;
      this.stageEl = stageEl;
      this.onScrubTick = onScrubTick;
      this.loadImage("assets/backgrounds/studio_desk.png").then((img) => {
        this.bgImage = img;
      });
      this.bindPointerEvents();
      this.resize();
    }
    preloadStoryboards(paths) {
      for (const path of paths) {
        if (this.storyboardImages.has(path)) continue;
        this.loadImage(path).then((img) => {
          if (img) this.storyboardImages.set(path, img);
        });
      }
    }
    loadImage(src) {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
    }
    setTitleMode(active) {
      this.isTitleMode = active;
    }
    setReel(reel) {
      this.currentReel = reel;
      this.locked = false;
      this.lockProgress = 0;
      this.wrongPulse = 0;
      this.targetPlayhead = null;
      this.sparks = [];
      this.playhead = reel.aspect === "progressive" ? Math.max(0.06, reel.timeline.actionStart - 0.04) : Math.max(0.06, reel.timeline.checkpointPos - 0.06);
    }
    triggerLockSuccess() {
      this.locked = true;
      this.lockProgress = 0;
      if (this.currentReel) {
        this.playhead = this.currentReel.aspect === "progressive" ? this.currentReel.timeline.actionStart : this.currentReel.timeline.checkpointPos;
        this.targetPlayhead = this.currentReel.aspect === "progressive" ? Math.min(0.95, this.currentReel.timeline.actionEnd + 0.04) : Math.min(0.95, this.currentReel.timeline.referencePos + 0.04);
      }
      this.spawnLockBurst();
    }
    triggerWrongPulse() {
      this.wrongPulse = 1;
    }
    getPlayhead() {
      return this.playhead;
    }
    getStageRect() {
      if (this.stageEl && !this.isTitleMode) {
        const r = this.stageEl.getBoundingClientRect();
        if (r.width > 120 && r.height > 80) {
          return { x: r.left, y: r.top, w: r.width, h: r.height };
        }
      }
      const padX = Math.max(24, this.width * 0.07);
      const h = Math.min(340, this.height * 0.48);
      const y = (this.height - h) * 0.52;
      return { x: padX, y, w: this.width - padX * 2, h };
    }
    getTrackBounds(stage) {
      const padX = Math.max(18, Math.min(44, stage.w * 0.04));
      const padY = Math.max(8, Math.min(18, stage.h * 0.05));
      return {
        left: stage.x + padX,
        right: stage.x + stage.w - padX,
        top: stage.y + padY,
        bottom: stage.y + stage.h - padY
      };
    }
    bindPointerEvents() {
      const updateFromClientX = (clientX) => {
        const stage = this.getStageRect();
        const b = this.getTrackBounds(stage);
        const trackW = Math.max(1, b.right - b.left);
        const norm = Math.max(0.02, Math.min(0.98, (clientX - b.left) / trackW));
        this.playhead = norm;
        this.targetPlayhead = null;
        const bucket = Math.floor(norm * 24);
        if (bucket !== this.lastScrubTickBucket) {
          this.lastScrubTickBucket = bucket;
          this.onScrubTick?.();
        }
      };
      this.canvas.addEventListener("pointerdown", (e) => {
        if (this.isTitleMode) return;
        const stage = this.getStageRect();
        if (e.clientY >= stage.y && e.clientY <= stage.y + stage.h && e.clientX >= stage.x && e.clientX <= stage.x + stage.w) {
          this.draggingPlayhead = true;
          this.canvas.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (!this.draggingPlayhead) return;
        updateFromClientX(e.clientX);
      });
      const endDrag = (e) => {
        if (!this.draggingPlayhead) return;
        this.draggingPlayhead = false;
        try {
          this.canvas.releasePointerCapture(e.pointerId);
        } catch {
        }
      };
      this.canvas.addEventListener("pointerup", endDrag);
      this.canvas.addEventListener("pointercancel", endDrag);
    }
    spawnLockBurst() {
      const stage = this.getStageRect();
      const b = this.getTrackBounds(stage);
      const trackW = b.right - b.left;
      const reel = this.currentReel;
      if (!reel) return;
      const cx = reel.aspect === "progressive" ? b.left + (reel.timeline.actionStart + reel.timeline.actionEnd) * 0.5 * trackW : b.left + reel.timeline.checkpointPos * trackW;
      const cy = b.top + (b.bottom - b.top) * 0.48;
      const palette = ["#34d399", "#6ee7b7", "#22d3ee", "#fef08a"];
      for (let i = 0; i < 34; i++) {
        const angle = Math.PI * 2 * i / 34 + (Math.random() - 0.5) * 0.25;
        const speed = 70 + Math.random() * 190;
        this.sparks.push({
          x: cx + (Math.random() - 0.5) * 36,
          y: cy + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 25,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.45,
          size: 2.5 + Math.random() * 3.5,
          color: palette[i % palette.length]
        });
      }
    }
    update(dt) {
      const clampedDt = Math.min(dt, 0.05);
      this.elapsed += clampedDt;
      if (this.isTitleMode) {
        this.playhead = 0.5 + Math.sin(this.elapsed * 0.55) * 0.34;
      } else if (this.locked) {
        this.lockProgress = Math.min(1, this.lockProgress + clampedDt * 2.4);
        if (this.targetPlayhead !== null) {
          const diff = this.targetPlayhead - this.playhead;
          this.playhead += diff * Math.min(1, clampedDt * 4.5);
          if (Math.abs(diff) < 4e-3) {
            this.playhead = this.targetPlayhead;
            this.targetPlayhead = null;
          }
        }
      }
      if (this.wrongPulse > 0) {
        this.wrongPulse = Math.max(0, this.wrongPulse - clampedDt * 2.2);
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += clampedDt;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * clampedDt;
        s.y += s.vy * clampedDt;
        s.vy += 220 * clampedDt;
        s.vx *= 0.96;
      }
    }
    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackdrop(ctx);
      const stage = this.getStageRect();
      this.drawTimelineSuite(ctx, stage);
      for (const s of this.sparks) {
        const alpha = 1 - s.life / s.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (0.4 + 0.6 * alpha), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    drawBackdrop(ctx) {
      ctx.fillStyle = "#0b101b";
      ctx.fillRect(0, 0, this.width, this.height);
      if (this.bgImage && this.bgImage.complete && this.bgImage.naturalWidth > 0) {
        const imgAspect = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
        const viewAspect = this.width / this.height;
        let drawW = this.width;
        let drawH = this.height;
        let drawX = 0;
        let drawY = 0;
        if (viewAspect > imgAspect) {
          drawH = this.width / imgAspect;
          drawY = (this.height - drawH) * 0.5;
        } else {
          drawW = this.height * imgAspect;
          drawX = (this.width - drawW) * 0.5;
        }
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.drawImage(this.bgImage, drawX, drawY, drawW, drawH);
        ctx.restore();
      }
      const grad = ctx.createRadialGradient(
        this.width * 0.5,
        this.height * 0.45,
        this.width * 0.1,
        this.width * 0.5,
        this.height * 0.5,
        this.width * 0.72
      );
      grad.addColorStop(0, "rgba(13, 21, 36, 0.35)");
      grad.addColorStop(1, "rgba(7, 10, 18, 0.88)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.045)";
      ctx.lineWidth = 1;
      const step = 40;
      for (let x = 0; x < this.width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, this.height);
        ctx.stroke();
      }
      for (let y = 0; y < this.height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(this.width, y + 0.5);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawTimelineSuite(ctx, stage) {
      const b = this.getTrackBounds(stage);
      const panelW = b.right - b.left;
      const panelH = b.bottom - b.top;
      if (panelW < 100 || panelH < 70) return;
      const compact = panelH < 210;
      ctx.save();
      this.roundRect(ctx, b.left, b.top, panelW, panelH, 14);
      ctx.fillStyle = "rgba(15, 23, 38, 0.86)";
      ctx.fill();
      if (this.locked) {
        ctx.strokeStyle = "rgba(52, 211, 153, 0.72)";
        ctx.lineWidth = 2;
      } else if (this.wrongPulse > 0.01) {
        ctx.strokeStyle = `rgba(251, 113, 133, ${0.35 + this.wrongPulse * 0.55})`;
        ctx.lineWidth = 2;
      } else {
        ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
        ctx.lineWidth = 1.25;
      }
      ctx.stroke();
      ctx.restore();
      const innerLeft = b.left + 14;
      const innerRight = b.right - 14;
      const trackW = innerRight - innerLeft;
      const rulerH = compact ? 26 : 34;
      const rulerY = b.top + 6;
      const tracksTop = rulerY + rulerH + 4;
      const tracksH = b.bottom - tracksTop - 10;
      const track1Y = tracksTop + tracksH * 0.06;
      const track1H = tracksH * 0.52;
      const track2Y = tracksTop + tracksH * 0.66;
      const track2H = tracksH * 0.28;
      const nowX = innerLeft + trackW * 0.5;
      ctx.save();
      ctx.fillStyle = "rgba(56, 189, 248, 0.03)";
      ctx.fillRect(innerLeft, tracksTop, trackW * 0.5, tracksH);
      ctx.fillStyle = "rgba(167, 139, 250, 0.035)";
      ctx.fillRect(nowX, tracksTop, trackW * 0.5, tracksH);
      ctx.restore();
      ctx.save();
      this.roundRect(ctx, innerLeft, track1Y, trackW, track1H, 8);
      ctx.fillStyle = "rgba(10, 15, 26, 0.72)";
      ctx.fill();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
      ctx.lineWidth = 1;
      ctx.stroke();
      this.roundRect(ctx, innerLeft, track2Y, trackW, track2H, 8);
      ctx.fillStyle = "rgba(10, 15, 26, 0.58)";
      ctx.fill();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.10)";
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.font = `700 ${compact ? 9 : 11}px "SpaceMono", monospace`;
      ctx.fillStyle = "rgba(148, 163, 184, 0.55)";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText("V1 \xB7 ACTION CLIP", innerLeft + 10, track1Y + 6);
      ctx.fillText("A1 \xB7 REFERENCE", innerLeft + 10, track2Y + 6);
      ctx.restore();
      this.drawTimecodeRuler(ctx, innerLeft, rulerY, trackW, rulerH, nowX, compact);
      ctx.save();
      ctx.strokeStyle = "rgba(248, 250, 252, 0.35)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(nowX, rulerY + rulerH);
      ctx.lineTo(nowX, b.bottom - 8);
      ctx.stroke();
      ctx.restore();
      const reel = this.currentReel;
      if (this.isTitleMode) {
        this.drawTitleAmbientTracks(ctx, innerLeft, trackW, track1Y, track1H, track2Y, track2H, compact);
      } else if (reel) {
        this.drawReelGeometry(ctx, reel, innerLeft, trackW, track1Y, track1H, track2Y, track2H, compact);
      }
      const phX = innerLeft + this.playhead * trackW;
      this.drawPlayhead(ctx, phX, rulerY + 2, b.bottom - 6, compact);
    }
    drawTimecodeRuler(ctx, left, y, w, h, nowX, compact) {
      ctx.save();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.24)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left, y + h);
      ctx.lineTo(left + w, y + h);
      ctx.stroke();
      const ticks = 40;
      for (let i = 0; i <= ticks; i++) {
        const tx = left + w * i / ticks;
        const major = i % 5 === 0;
        const tickH = major ? 9 : 4;
        ctx.strokeStyle = major ? "rgba(148, 163, 184, 0.45)" : "rgba(148, 163, 184, 0.2)";
        ctx.beginPath();
        ctx.moveTo(tx, y + h - tickH);
        ctx.lineTo(tx, y + h);
        ctx.stroke();
      }
      ctx.font = `700 ${compact ? 11 : 13}px "ChakraPetch", sans-serif`;
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(148, 163, 184, 0.85)";
      ctx.textAlign = "left";
      ctx.fillText("\u25C0  PAST", left + 8, y + h * 0.42);
      ctx.textAlign = "right";
      ctx.fillText("FUTURE  \u25B6", left + w - 8, y + h * 0.42);
      const pillW = compact ? 46 : 56;
      const pillH = compact ? 18 : 22;
      this.roundRect(ctx, nowX - pillW * 0.5, y + (h - pillH) * 0.35, pillW, pillH, 99);
      ctx.fillStyle = "#0f172a";
      ctx.fill();
      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center";
      ctx.font = `700 ${compact ? 10 : 12}px "SpaceMono", monospace`;
      ctx.fillText("NOW", nowX, y + (h - pillH) * 0.35 + pillH * 0.52);
      ctx.restore();
    }
    drawTitleAmbientTracks(ctx, left, w, t1Y, t1H, t2Y, t2H, compact) {
      const rx1 = left + w * 0.14;
      const rx2 = left + w * 0.42;
      const ry = t1Y + t1H * 0.28;
      const rh = t1H * 0.52;
      this.drawProgressiveRibbon(ctx, rx1, rx2, ry, rh, "ONGOING RIBBON", false, compact, null);
      const cx = left + w * 0.64;
      const refX = left + w * 0.83;
      this.drawPerfectCheckpoint(ctx, cx, refX, t1Y, t1H, t2Y + t2H * 0.5, "PINNED CHECKPOINT", false, compact, null);
    }
    drawReelGeometry(ctx, reel, left, w, t1Y, t1H, t2Y, t2H, compact) {
      const refX = left + reel.timeline.referencePos * w;
      const refCenterY = t2Y + t2H * 0.55;
      const sbImg = this.storyboardImages.get(reel.storyboardPath) || null;
      ctx.save();
      const refColor = reel.referenceIsNow ? "#f8fafc" : "#a78bfa";
      ctx.strokeStyle = reel.referenceIsNow ? "rgba(248,250,252,0.5)" : "rgba(167,139,250,0.55)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(refX, t1Y + 4);
      ctx.lineTo(refX, refCenterY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = refColor;
      ctx.shadowColor = refColor;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(refX, refCenterY - 8);
      ctx.lineTo(refX + 8, refCenterY);
      ctx.lineTo(refX, refCenterY + 8);
      ctx.lineTo(refX - 8, refCenterY);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.font = `700 ${compact ? 11 : 13}px "ChakraPetch", sans-serif`;
      const labelText = reel.referenceLabel.toUpperCase();
      const tw = ctx.measureText(labelText).width;
      const pillW = tw + 22;
      const pillH = compact ? 22 : 26;
      let pillX = refX - pillW * 0.5;
      pillX = Math.max(left + 8, Math.min(left + w - pillW - 8, pillX));
      const pillY = refCenterY - pillH * 0.5;
      const placeRight = refX + 14 + pillW < left + w - 6;
      const finalPillX = placeRight ? refX + 14 : refX - 14 - pillW;
      this.roundRect(ctx, finalPillX, pillY, pillW, pillH, 6);
      ctx.fillStyle = reel.referenceIsNow ? "rgba(30, 41, 59, 0.96)" : "rgba(46, 32, 84, 0.92)";
      ctx.fill();
      ctx.strokeStyle = refColor;
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(labelText, finalPillX + pillW * 0.5, pillY + pillH * 0.52);
      ctx.restore();
      if (reel.aspect === "progressive") {
        const rx1 = left + reel.timeline.actionStart * w;
        const rx2 = left + reel.timeline.actionEnd * w;
        const ry = t1Y + (compact ? 22 : 26);
        const rh = Math.max(38, t1H - (compact ? 30 : 38));
        this.drawProgressiveRibbon(ctx, rx1, rx2, ry, rh, reel.actionLabel, this.locked, compact, sbImg);
      } else {
        const cx = left + reel.timeline.checkpointPos * w;
        this.drawPerfectCheckpoint(ctx, cx, refX, t1Y, t1H, refCenterY, reel.actionLabel, this.locked, compact, sbImg);
      }
    }
    drawProgressiveRibbon(ctx, x1, x2, y, h, label, locked, compact, sbImg) {
      const rw = Math.max(90, x2 - x1);
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 3.2);
      const mainColor = locked ? "#34d399" : "#22d3ee";
      const fillStart = locked ? "rgba(16, 185, 129, 0.42)" : "rgba(6, 182, 212, 0.34)";
      const fillEnd = locked ? "rgba(52, 211, 153, 0.20)" : "rgba(56, 189, 248, 0.16)";
      ctx.save();
      ctx.shadowColor = mainColor;
      ctx.shadowBlur = locked ? 24 : 14 + pulse * 6;
      this.roundRect(ctx, x1, y, rw, h, 10);
      const grad = ctx.createLinearGradient(x1, y, x2, y);
      grad.addColorStop(0, fillEnd);
      grad.addColorStop(0.5, fillStart);
      grad.addColorStop(1, fillEnd);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = locked ? 2.6 : 2;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.save();
      this.roundRect(ctx, x1, y, rw, h, 10);
      ctx.clip();
      const sprocketGap = 18;
      const offset = this.elapsed * (locked ? 48 : 26) % sprocketGap;
      ctx.fillStyle = locked ? "rgba(167, 243, 208, 0.45)" : "rgba(165, 243, 252, 0.35)";
      for (let sx = x1 - sprocketGap + offset; sx < x2 + sprocketGap; sx += sprocketGap) {
        ctx.fillRect(sx, y + 3, 7, 3.5);
        ctx.fillRect(sx, y + h - 6.5, 7, 3.5);
      }
      ctx.strokeStyle = locked ? "rgba(110, 231, 183, 0.7)" : "rgba(103, 232, 249, 0.6)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let px = x1; px <= x2; px += 4) {
        const waveY = y + h * 0.5 + Math.sin((px - x1) * 0.045 - this.elapsed * 4.2) * (h * 0.14);
        if (px === x1) ctx.moveTo(px, waveY);
        else ctx.lineTo(px, waveY);
      }
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = mainColor;
      ctx.font = `700 ${compact ? 11 : 13}px "SpaceMono", monospace`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillText("\u25C0", x1 + 6, y + h * 0.5);
      ctx.textAlign = "right";
      ctx.fillText("\u25B6", x2 - 6, y + h * 0.5);
      const maxThumbH = Math.max(24, h - 22);
      const maxThumbW = Math.max(44, rw * 0.42);
      let thumbW = Math.round(maxThumbH * (16 / 9));
      let thumbH = maxThumbH;
      if (thumbW > maxThumbW) {
        thumbW = Math.round(maxThumbW);
        thumbH = Math.max(22, Math.round(thumbW * (9 / 16)));
      }
      const showThumb = sbImg && rw >= 140;
      if (showThumb && sbImg) {
        const tx = x1 + 20;
        const ty = y + (h - thumbH) * 0.5;
        this.drawStoryboardThumb(ctx, sbImg, tx, ty, thumbW, thumbH, mainColor);
        const textX = tx + thumbW + 10;
        const availW = x2 - textX - 18;
        if (availW > 42) {
          ctx.fillStyle = "#f8fafc";
          ctx.font = `700 ${compact ? 11 : 14}px "ChakraPetch", sans-serif`;
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(label, textX, y + h * (compact ? 0.38 : 0.37), availW);
          ctx.fillStyle = locked ? "#6ee7b7" : "#67e8f9";
          ctx.font = `700 ${compact ? 9 : 11}px "SpaceMono", monospace`;
          ctx.fillText(locked ? "SYNC LOCKED" : "ONGOING RIBBON", textX, y + h * (compact ? 0.7 : 0.66), availW);
        }
      } else {
        ctx.fillStyle = "#f8fafc";
        ctx.font = `700 ${compact ? 11 : 14}px "ChakraPetch", sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, (x1 + x2) * 0.5, y + h * 0.38, rw - 32);
        ctx.fillStyle = locked ? "#6ee7b7" : "#67e8f9";
        ctx.font = `700 ${compact ? 9 : 11}px "SpaceMono", monospace`;
        ctx.fillText(locked ? "SYNC LOCKED" : "ONGOING", (x1 + x2) * 0.5, y + h * 0.68, rw - 32);
      }
      ctx.restore();
    }
    drawPerfectCheckpoint(ctx, cx, refX, t1Y, t1H, refCenterY, label, locked, compact, sbImg) {
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 3.4);
      const mainColor = locked ? "#34d399" : "#fbbf24";
      const softColor = locked ? "rgba(52, 211, 153, 0.28)" : "rgba(251, 191, 36, 0.25)";
      const pinY = t1Y + t1H * 0.66;
      ctx.save();
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = locked ? 2.5 : 2;
      ctx.setLineDash(locked ? [] : [6, 5]);
      ctx.beginPath();
      ctx.moveTo(cx, pinY);
      const midX = (cx + refX) * 0.5;
      const arcY = Math.min(pinY, refCenterY) - (compact ? 12 : 18);
      ctx.quadraticCurveTo(midX, arcY, refX - 10, pinY + 8);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = mainColor;
      ctx.beginPath();
      ctx.moveTo(refX - 4, pinY + 8);
      ctx.lineTo(refX - 14, pinY + 3);
      ctx.lineTo(refX - 14, pinY + 13);
      ctx.closePath();
      ctx.fill();
      ctx.shadowColor = mainColor;
      ctx.shadowBlur = locked ? 22 : 12 + pulse * 8;
      ctx.fillStyle = softColor;
      ctx.beginPath();
      ctx.arc(cx, pinY, compact ? 14 : 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = mainColor;
      const r = compact ? 8 : 10;
      ctx.beginPath();
      ctx.moveTo(cx, pinY - r);
      ctx.lineTo(cx + r, pinY);
      ctx.lineTo(cx, pinY + r);
      ctx.lineTo(cx - r, pinY);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      const cardH = Math.max(36, Math.min(compact ? 42 : 66, t1H * 0.62));
      const thumbH = cardH - 10;
      const thumbW = Math.round(thumbH * (16 / 9));
      ctx.font = `700 ${compact ? 11 : 13}px "ChakraPetch", sans-serif`;
      const labelW = ctx.measureText(label).width;
      const subText = locked ? "SYNC LOCKED" : "COMPLETED PIN";
      ctx.font = `700 ${compact ? 9 : 10}px "SpaceMono", monospace`;
      const subW = ctx.measureText(subText).width;
      const textColW = Math.max(labelW, subW) + 14;
      const cardW = (sbImg ? thumbW + 14 : 10) + textColW + 8;
      const cardX = Math.max(24, cx - cardW * 0.36);
      const cardY = Math.max(t1Y + 4, pinY - cardH - (compact ? 10 : 14));
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, pinY - r);
      ctx.lineTo(cx, cardY + cardH);
      ctx.stroke();
      this.roundRect(ctx, cardX, cardY, cardW, cardH, 8);
      ctx.fillStyle = "rgba(15, 23, 42, 0.94)";
      ctx.fill();
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      let textX = cardX + 10;
      if (sbImg) {
        this.drawStoryboardThumb(ctx, sbImg, cardX + 5, cardY + 5, thumbW, thumbH, mainColor);
        textX = cardX + thumbW + 14;
      }
      ctx.fillStyle = "#f8fafc";
      ctx.font = `700 ${compact ? 11 : 13}px "ChakraPetch", sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(label, textX, cardY + cardH * 0.36);
      ctx.fillStyle = mainColor;
      ctx.font = `700 ${compact ? 9 : 10}px "SpaceMono", monospace`;
      ctx.fillText(subText, textX, cardY + cardH * 0.7);
      const badgeText = locked ? "LOCKED \u2713" : "BEFORE \u25B6";
      ctx.font = `700 ${compact ? 9 : 10}px "SpaceMono", monospace`;
      const bw = ctx.measureText(badgeText).width + 12;
      const bh = compact ? 16 : 19;
      const badgeY = pinY + (compact ? 14 : 18);
      this.roundRect(ctx, midX - bw * 0.5, badgeY - bh * 0.5, bw, bh, 99);
      ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
      ctx.fill();
      ctx.strokeStyle = mainColor;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.fillStyle = mainColor;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeText, midX, badgeY + 0.5);
      ctx.restore();
    }
    drawStoryboardThumb(ctx, img, x, y, w, h, borderColor) {
      ctx.save();
      this.roundRect(ctx, x, y, w, h, 5);
      ctx.clip();
      if (img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, x, y, w, h);
      } else {
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(x, y, w, h);
      }
      ctx.restore();
      ctx.save();
      this.roundRect(ctx, x, y, w, h, 5);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }
    drawPlayhead(ctx, x, topY, bottomY, compact) {
      const color = this.locked ? "#34d399" : "#f8fafc";
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(x, topY + 12);
      ctx.lineTo(x, bottomY);
      ctx.stroke();
      const hw = compact ? 7 : 9;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x - hw, topY);
      ctx.lineTo(x + hw, topY);
      ctx.lineTo(x + hw, topY + 7);
      ctx.lineTo(x, topY + 14);
      ctx.lineTo(x - hw, topY + 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    roundRect(ctx, x, y, w, h, r) {
      const rad = Math.min(r, w * 0.5, h * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    }
  };

  // src/main.ts
  var STORAGE_KEY = "sync_cut_timeline_v1";
  var SyncCutGame = class {
    audio = new SuiteAudio();
    canvas;
    screen = "title";
    reelIndex = 0;
    score = 0;
    bestScore = 0;
    streak = 0;
    bestStreak = 0;
    attemptsOnReel = 0;
    locked = false;
    selectedChoiceId = null;
    results = [];
    paused = false;
    autoAdvanceTimer = null;
    rafId = 0;
    lastFrameTime = 0;
    // Drag-and-drop state
    dragChoice = null;
    dragGhost = null;
    dragStartX = 0;
    dragStartY = 0;
    dragMoved = false;
    // DOM refs
    titleOverlay;
    hudRoot;
    summaryOverlay;
    reelBadgeEl;
    docTitleEl;
    scoreEl;
    streakEl;
    muteBtn;
    narrationBeforeEl;
    narrationAfterEl;
    dropSlotEl;
    feedbackBarEl;
    clipBinEl;
    nextBtn;
    controlHintEl;
    constructor() {
      const canvasEl = document.getElementById("timeline-canvas");
      const stageEl = document.getElementById("timeline-stage");
      this.canvas = new TimelineCanvas(canvasEl, stageEl, () => this.audio.playScrub());
      this.canvas.preloadStoryboards(REELS.map((r) => r.storyboardPath));
      this.titleOverlay = this.mustGet("title-overlay");
      this.hudRoot = this.mustGet("hud-root");
      this.summaryOverlay = this.mustGet("summary-overlay");
      this.reelBadgeEl = this.mustGet("reel-badge");
      this.docTitleEl = this.mustGet("doc-title");
      this.scoreEl = this.mustGet("hud-score");
      this.streakEl = this.mustGet("hud-streak");
      this.muteBtn = this.mustGet("mute-btn");
      this.narrationBeforeEl = this.mustGet("narration-before");
      this.narrationAfterEl = this.mustGet("narration-after");
      this.dropSlotEl = this.mustGet("verb-drop-slot");
      this.feedbackBarEl = this.mustGet("feedback-bar");
      this.clipBinEl = this.mustGet("clip-bin");
      this.nextBtn = this.mustGet("next-reel-btn");
      this.controlHintEl = this.mustGet("control-hint");
      this.bindUI();
      this.updateDeviceCopy();
      this.syncMuteButton();
      this.exposeWindowGame();
      void this.audio.init();
      void this.hydrateProgress();
      this.canvas.setTitleMode(true);
      this.lastFrameTime = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    mustGet(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing DOM element #${id}`);
      return el;
    }
    async hydrateProgress() {
      const saved = await loadState(STORAGE_KEY, { bestScore: 0, bestStreak: 0 });
      this.bestScore = Math.max(0, Number(saved.bestScore) || 0);
      this.bestStreak = Math.max(0, Number(saved.bestStreak) || 0);
    }
    persistProgress() {
      if (this.score > this.bestScore) this.bestScore = this.score;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;
      void saveState(STORAGE_KEY, {
        bestScore: this.bestScore,
        bestStreak: this.bestStreak
      });
    }
    updateDeviceCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.controlHintEl.textContent = isCoarse ? "Tap or drag a verb clip into the narration slot \xB7 Drag timeline to scrub" : "Click or drag a verb clip (or press 1\u20134) \xB7 Drag timeline to scrub";
    }
    bindUI() {
      const startBtn = this.mustGet("start-btn");
      const startHandler = () => {
        this.startGame();
      };
      startBtn.addEventListener("click", startHandler);
      const replayBtn = this.mustGet("replay-btn");
      replayBtn.addEventListener("click", () => this.startGame());
      this.muteBtn.addEventListener("click", () => {
        this.audio.toggleMute();
        this.syncMuteButton();
      });
      this.nextBtn.addEventListener("click", () => {
        this.advanceReel();
      });
      window.addEventListener("resize", () => {
        this.canvas.resize();
      });
      window.addEventListener("keydown", (e) => {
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
        if (this.screen !== "playing") return;
        if (this.locked && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.advanceReel();
          return;
        }
        if (!this.locked && ["1", "2", "3", "4"].includes(e.key)) {
          const idx = Number(e.key) - 1;
          this.selectChoiceByIndex(idx);
        }
      });
    }
    syncMuteButton() {
      const muted = this.audio.isMuted();
      this.muteBtn.textContent = muted ? "AUDIO OFF" : "AUDIO ON";
      this.muteBtn.classList.toggle("is-muted", muted);
      this.muteBtn.setAttribute("aria-pressed", String(muted));
    }
    startGame() {
      this.clearAutoAdvance();
      this.audio.unlockAndStartBgm();
      this.audio.playSnap();
      this.screen = "playing";
      this.reelIndex = 0;
      this.score = 0;
      this.streak = 0;
      this.results = [];
      this.titleOverlay.classList.add("is-hidden");
      this.summaryOverlay.classList.add("is-hidden");
      this.hudRoot.classList.remove("is-hidden");
      this.canvas.setTitleMode(false);
      this.canvas.resize();
      this.loadReel(0);
    }
    loadReel(index) {
      this.clearAutoAdvance();
      this.reelIndex = index;
      this.attemptsOnReel = 0;
      this.locked = false;
      this.selectedChoiceId = null;
      const reel = REELS[index];
      this.canvas.setReel(reel);
      this.reelBadgeEl.textContent = `REEL ${index + 1} / ${REELS.length}`;
      this.docTitleEl.textContent = reel.documentaryTitle;
      this.updateScoreHud();
      this.narrationBeforeEl.textContent = reel.beforeBlank;
      this.narrationAfterEl.textContent = reel.afterBlank;
      this.dropSlotEl.textContent = "DROP VERB CLIP";
      this.dropSlotEl.classList.remove("is-locked", "is-wrong", "is-hover");
      this.nextBtn.classList.add("is-hidden");
      this.setFeedback(
        "neutral",
        "Inspect the timeline geometry above, then snap the matching verb tense into the script."
      );
      this.renderClipBin(reel.choices);
    }
    renderClipBin(choices) {
      this.clipBinEl.innerHTML = "";
      choices.forEach((choice, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "verb-clip";
        btn.dataset.choiceId = choice.id;
        btn.dataset.choiceIndex = String(idx);
        btn.innerHTML = `
        <span class="clip-key">${idx + 1}</span>
        <span class="clip-parts">
          <span class="clip-aux">${choice.auxiliary}</span>
          <span class="clip-verb">${choice.participle}</span>
        </span>
      `;
        btn.addEventListener("pointerdown", (e) => {
          if (this.locked || btn.disabled) return;
          if (e.button !== 0 && e.pointerType === "mouse") return;
          e.preventDefault();
          this.beginDrag(choice, btn, e);
        });
        this.clipBinEl.appendChild(btn);
      });
    }
    beginDrag(choice, sourceBtn, startEvent) {
      this.audio.unlockAndStartBgm();
      this.dragChoice = choice;
      this.dragStartX = startEvent.clientX;
      this.dragStartY = startEvent.clientY;
      this.dragMoved = false;
      const onMove = (e) => {
        const dx = e.clientX - this.dragStartX;
        const dy = e.clientY - this.dragStartY;
        if (!this.dragMoved && Math.hypot(dx, dy) > 8) {
          this.dragMoved = true;
          this.audio.playSnap();
          sourceBtn.classList.add("is-dragging");
          this.createDragGhost(choice, e.clientX, e.clientY);
        }
        if (this.dragMoved && this.dragGhost) {
          this.dragGhost.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%) scale(1.04)`;
          const over = this.isOverDropTarget(e.clientX, e.clientY);
          this.dropSlotEl.classList.toggle("is-hover", over);
        }
      };
      const onUp = (e) => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        sourceBtn.classList.remove("is-dragging");
        this.dropSlotEl.classList.remove("is-hover");
        this.removeDragGhost();
        const activeChoice = this.dragChoice;
        this.dragChoice = null;
        if (!activeChoice || this.locked) return;
        if (!this.dragMoved || this.isOverDropTarget(e.clientX, e.clientY)) {
          this.evaluateChoice(activeChoice, sourceBtn);
        }
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    }
    createDragGhost(choice, x, y) {
      this.removeDragGhost();
      const ghost = document.createElement("div");
      ghost.className = "drag-ghost";
      ghost.textContent = choice.label;
      ghost.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(1.04)`;
      document.body.appendChild(ghost);
      this.dragGhost = ghost;
    }
    removeDragGhost() {
      if (this.dragGhost) {
        this.dragGhost.remove();
        this.dragGhost = null;
      }
    }
    isOverDropTarget(x, y) {
      const slotRect = this.dropSlotEl.getBoundingClientRect();
      const pad = 42;
      return x >= slotRect.left - pad && x <= slotRect.right + pad && y >= slotRect.top - pad && y <= slotRect.bottom + pad;
    }
    selectChoiceByIndex(index) {
      if (this.screen !== "playing" || this.locked) return;
      const reel = REELS[this.reelIndex];
      const choice = reel?.choices[index];
      if (!choice) return;
      const btn = this.clipBinEl.querySelector(`button[data-choice-index="${index}"]`);
      if (btn && !btn.disabled) {
        this.evaluateChoice(choice, btn);
      }
    }
    evaluateChoice(choice, btn) {
      if (this.locked) return;
      const reel = REELS[this.reelIndex];
      this.attemptsOnReel += 1;
      this.selectedChoiceId = choice.id;
      if (choice.isCorrect) {
        this.locked = true;
        const firstTry = this.attemptsOnReel === 1;
        this.streak = firstTry ? this.streak + 1 : 1;
        const points = Math.max(50, 100 - (this.attemptsOnReel - 1) * 20) + Math.min(this.streak - 1, 5) * 15;
        this.score += points;
        this.persistProgress();
        this.updateScoreHud();
        this.results.push({
          reelId: reel.id,
          tenseLabel: reel.tenseLabel,
          aspect: reel.aspect,
          attempts: this.attemptsOnReel,
          pointsEarned: points,
          firstTry
        });
        this.dropSlotEl.textContent = choice.label;
        this.dropSlotEl.classList.remove("is-wrong");
        this.dropSlotEl.classList.add("is-locked");
        btn.classList.add("is-correct");
        this.clipBinEl.querySelectorAll(".verb-clip").forEach((b) => {
          b.disabled = true;
        });
        this.audio.playLock();
        this.canvas.triggerLockSuccess();
        navigator.vibrate?.(18);
        this.setFeedback("success", `${reel.successNote} (+${points} pts)`);
        this.nextBtn.textContent = this.reelIndex === REELS.length - 1 ? "VIEW WRAP-UP \u25B6" : "NEXT REEL \u25B6";
        this.nextBtn.classList.remove("is-hidden");
        this.autoAdvanceTimer = window.setTimeout(() => {
          this.advanceReel();
        }, 2400);
      } else {
        this.streak = 0;
        this.updateScoreHud();
        this.audio.playBuzz();
        this.canvas.triggerWrongPulse();
        navigator.vibrate?.([12, 35, 12]);
        btn.classList.add("is-wrong-picked");
        btn.disabled = true;
        this.dropSlotEl.classList.remove("is-wrong");
        void this.dropSlotEl.offsetWidth;
        this.dropSlotEl.classList.add("is-wrong");
        this.setFeedback("hint", `Not quite ("${choice.label}" is ${choice.tenseTag}). ${reel.geometryHint}`);
      }
    }
    advanceReel() {
      this.clearAutoAdvance();
      if (this.screen !== "playing") return;
      if (this.reelIndex + 1 < REELS.length) {
        this.audio.playSnap();
        this.loadReel(this.reelIndex + 1);
      } else {
        this.showSummary();
      }
    }
    showSummary() {
      this.screen = "gameover";
      this.persistProgress();
      this.audio.playComplete();
      this.hudRoot.classList.add("is-hidden");
      this.summaryOverlay.classList.remove("is-hidden");
      const firstTryCount = this.results.filter((r) => r.firstTry).length;
      const accuracy = REELS.length > 0 ? Math.round(firstTryCount / REELS.length * 100) : 100;
      const progFirst = this.results.filter((r) => r.aspect === "progressive" && r.firstTry).length;
      const progTotal = REELS.filter((r) => r.aspect === "progressive").length;
      const perfFirst = this.results.filter((r) => r.aspect === "perfect" && r.firstTry).length;
      const perfTotal = REELS.filter((r) => r.aspect === "perfect").length;
      this.mustGet("sum-score").textContent = String(this.score);
      this.mustGet("sum-best").textContent = String(this.bestScore);
      this.mustGet("sum-accuracy").textContent = `${accuracy}%`;
      this.mustGet("sum-streak").textContent = String(this.bestStreak);
      this.mustGet("sum-prog").textContent = `${progFirst} / ${progTotal} first-try`;
      this.mustGet("sum-perf").textContent = `${perfFirst} / ${perfTotal} first-try`;
    }
    setFeedback(kind, text) {
      this.feedbackBarEl.textContent = text;
      this.feedbackBarEl.classList.remove("is-neutral", "is-hint", "is-success");
      this.feedbackBarEl.classList.add(`is-${kind}`);
    }
    updateScoreHud() {
      this.scoreEl.textContent = String(this.score);
      this.streakEl.textContent = `${this.streak}x`;
    }
    clearAutoAdvance() {
      if (this.autoAdvanceTimer !== null) {
        clearTimeout(this.autoAdvanceTimer);
        this.autoAdvanceTimer = null;
      }
    }
    loop = (now) => {
      const dt = Math.min((now - this.lastFrameTime) / 1e3, 0.05);
      this.lastFrameTime = now;
      if (!this.paused) {
        this.canvas.update(dt);
      }
      this.canvas.render();
      this.rafId = requestAnimationFrame(this.loop);
    };
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        bestScore: this.bestScore,
        streak: this.streak,
        bestStreak: this.bestStreak,
        lives: 3,
        reelIndex: this.reelIndex,
        totalReels: REELS.length,
        locked: this.locked,
        attemptsOnReel: this.attemptsOnReel,
        muted: this.audio.isMuted(),
        player: {
          playhead: Number(this.canvas.getPlayhead().toFixed(3)),
          selectedChoice: this.selectedChoiceId
        }
      };
    }
    exposeWindowGame() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.canvas.update(dt);
          }
          self.canvas.render();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startGame() {
          self.startGame();
        },
        selectChoice(index) {
          self.selectChoiceByIndex(index);
        },
        nextReel() {
          self.advanceReel();
        }
      };
    }
  };
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    new SyncCutGame();
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvcmVlbHMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3RpbWVsaW5lQ2FudmFzLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFJlZWxEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBSRUVMUzogUmVlbERhdGFbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIGNvZGU6ICdSRUVMIDAxJyxcbiAgICBkb2N1bWVudGFyeVRpdGxlOiAnQXJjdGljIFdpbGRsaWZlJyxcbiAgICBhc3BlY3Q6ICdwcm9ncmVzc2l2ZScsXG4gICAgdGltZUZyYW1lOiAncGFzdCcsXG4gICAgdGVuc2VMYWJlbDogJ1Bhc3QgUHJvZ3Jlc3NpdmUnLFxuICAgIHN0b3J5Ym9hcmRQYXRoOiAnYXNzZXRzL3N0b3J5Ym9hcmRzL3JlZWxfMS5qcGcnLFxuICAgIGJlZm9yZUJsYW5rOiAnV2hlbiB0aGUgcG9sYXIgYmVhciBhcHBlYXJlZCwgdGhlIGNyZXcnLFxuICAgIGFmdGVyQmxhbms6ICd0aGUgaWNlIHNoZWxmLicsXG4gICAgYWN0aW9uTGFiZWw6ICdGaWxtaW5nIGljZSBzaGVsZicsXG4gICAgcmVmZXJlbmNlTGFiZWw6ICdCZWFyIGFwcGVhcmVkJyxcbiAgICB0aW1lbGluZToge1xuICAgICAgYWN0aW9uU3RhcnQ6IDAuMTIsXG4gICAgICBhY3Rpb25FbmQ6IDAuMzksXG4gICAgICBjaGVja3BvaW50UG9zOiAwLjI1LFxuICAgICAgcmVmZXJlbmNlUG9zOiAwLjI3LFxuICAgIH0sXG4gICAgY2hvaWNlczogW1xuICAgICAgeyBpZDogJ3IxX2EnLCBhdXhpbGlhcnk6ICd3YXMnLCBwYXJ0aWNpcGxlOiAnZmlsbWluZycsIGxhYmVsOiAnd2FzIGZpbG1pbmcnLCBpc0NvcnJlY3Q6IHRydWUsIHRlbnNlVGFnOiAnUGFzdCBQcm9ncmVzc2l2ZScgfSxcbiAgICAgIHsgaWQ6ICdyMV9iJywgYXV4aWxpYXJ5OiAnaGFkJywgcGFydGljaXBsZTogJ2ZpbG1lZCcsIGxhYmVsOiAnaGFkIGZpbG1lZCcsIGlzQ29ycmVjdDogZmFsc2UsIHRlbnNlVGFnOiAnUGFzdCBQZXJmZWN0JyB9LFxuICAgICAgeyBpZDogJ3IxX2MnLCBhdXhpbGlhcnk6ICdpcycsIHBhcnRpY2lwbGU6ICdmaWxtaW5nJywgbGFiZWw6ICdpcyBmaWxtaW5nJywgaXNDb3JyZWN0OiBmYWxzZSwgdGVuc2VUYWc6ICdQcmVzZW50IFByb2dyZXNzaXZlJyB9LFxuICAgICAgeyBpZDogJ3IxX2QnLCBhdXhpbGlhcnk6ICd3aWxsIGJlJywgcGFydGljaXBsZTogJ2ZpbG1pbmcnLCBsYWJlbDogJ3dpbGwgYmUgZmlsbWluZycsIGlzQ29ycmVjdDogZmFsc2UsIHRlbnNlVGFnOiAnRnV0dXJlIFByb2dyZXNzaXZlJyB9LFxuICAgIF0sXG4gICAgZ2VvbWV0cnlIaW50OiAnTG9vayBhdCB0aGUgc3RyZXRjaGVkIGN5YW4gcmliYm9uIFx1MjAxNCBpdCB3YXMgb25nb2luZyBpbiB0aGUgUEFTVCByaWdodCB3aGVuIHRoZSBiZWFyIGFwcGVhcmVkICh3YXMgKyAtaW5nKS4nLFxuICAgIHN1Y2Nlc3NOb3RlOiAnUGFzdCBQcm9ncmVzc2l2ZSEgVGhlIHN0cmV0Y2hlZCByaWJib24gc2hvd3MgYW4gb25nb2luZyBhY3Rpb24gaW4gcHJvZ3Jlc3MgYXQgYSBwYXN0IG1vbWVudC4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgY29kZTogJ1JFRUwgMDInLFxuICAgIGRvY3VtZW50YXJ5VGl0bGU6ICdUcmFuc2NvbnRpbmVudGFsIEV4cHJlc3MnLFxuICAgIGFzcGVjdDogJ3BlcmZlY3QnLFxuICAgIHRpbWVGcmFtZTogJ3Bhc3QnLFxuICAgIHRlbnNlTGFiZWw6ICdQYXN0IFBlcmZlY3QnLFxuICAgIHN0b3J5Ym9hcmRQYXRoOiAnYXNzZXRzL3N0b3J5Ym9hcmRzL3JlZWxfMi5qcGcnLFxuICAgIGJlZm9yZUJsYW5rOiAnQnkgdGhlIHRpbWUgdGhlIHRyYWluIGFycml2ZWQsIHRoZSBjcmV3JyxcbiAgICBhZnRlckJsYW5rOiAndGhlIGdlYXIuJyxcbiAgICBhY3Rpb25MYWJlbDogJ1BhY2tlZCB0aGUgZ2VhcicsXG4gICAgcmVmZXJlbmNlTGFiZWw6ICdUcmFpbiBhcnJpdmVkJyxcbiAgICB0aW1lbGluZToge1xuICAgICAgYWN0aW9uU3RhcnQ6IDAuMTQsXG4gICAgICBhY3Rpb25FbmQ6IDAuMjQsXG4gICAgICBjaGVja3BvaW50UG9zOiAwLjIwLFxuICAgICAgcmVmZXJlbmNlUG9zOiAwLjM2LFxuICAgIH0sXG4gICAgY2hvaWNlczogW1xuICAgICAgeyBpZDogJ3IyX2EnLCBhdXhpbGlhcnk6ICd3YXMnLCBwYXJ0aWNpcGxlOiAncGFja2luZycsIGxhYmVsOiAnd2FzIHBhY2tpbmcnLCBpc0NvcnJlY3Q6IGZhbHNlLCB0ZW5zZVRhZzogJ1Bhc3QgUHJvZ3Jlc3NpdmUnIH0sXG4gICAgICB7IGlkOiAncjJfYicsIGF1eGlsaWFyeTogJ2hhZCcsIHBhcnRpY2lwbGU6ICdwYWNrZWQnLCBsYWJlbDogJ2hhZCBwYWNrZWQnLCBpc0NvcnJlY3Q6IHRydWUsIHRlbnNlVGFnOiAnUGFzdCBQZXJmZWN0JyB9LFxuICAgICAgeyBpZDogJ3IyX2MnLCBhdXhpbGlhcnk6ICdoYXMnLCBwYXJ0aWNpcGxlOiAncGFja2VkJywgbGFiZWw6ICdoYXMgcGFja2VkJywgaXNDb3JyZWN0OiBmYWxzZSwgdGVuc2VUYWc6ICdQcmVzZW50IFBlcmZlY3QnIH0sXG4gICAgICB7IGlkOiAncjJfZCcsIGF1eGlsaWFyeTogJ3dpbGwgaGF2ZScsIHBhcnRpY2lwbGU6ICdwYWNrZWQnLCBsYWJlbDogJ3dpbGwgaGF2ZSBwYWNrZWQnLCBpc0NvcnJlY3Q6IGZhbHNlLCB0ZW5zZVRhZzogJ0Z1dHVyZSBQZXJmZWN0JyB9LFxuICAgIF0sXG4gICAgZ2VvbWV0cnlIaW50OiAnTG9vayBhdCB0aGUgcGlubmVkIGFtYmVyIGNoZWNrcG9pbnQgXHUyMDE0IHBhY2tpbmcgZmluaXNoZWQgQkVGT1JFIHRoZSBwYXN0IHRyYWluIGFycml2ZWQgKGhhZCArIHBhc3QgcGFydGljaXBsZSkuJyxcbiAgICBzdWNjZXNzTm90ZTogJ1Bhc3QgUGVyZmVjdCEgVGhlIHBpbm5lZCBjaGVja3BvaW50IHNob3dzIGFuIGFjdGlvbiBjb21wbGV0ZWQgYmVmb3JlIGFub3RoZXIgcGFzdCBldmVudC4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgY29kZTogJ1JFRUwgMDMnLFxuICAgIGRvY3VtZW50YXJ5VGl0bGU6ICdDYW55b24gUmFwdG9ycycsXG4gICAgYXNwZWN0OiAncHJvZ3Jlc3NpdmUnLFxuICAgIHRpbWVGcmFtZTogJ3ByZXNlbnQnLFxuICAgIHRlbnNlTGFiZWw6ICdQcmVzZW50IFByb2dyZXNzaXZlJyxcbiAgICBzdG9yeWJvYXJkUGF0aDogJ2Fzc2V0cy9zdG9yeWJvYXJkcy9yZWVsXzMuanBnJyxcbiAgICBiZWZvcmVCbGFuazogJ0xvb2sgdGhyb3VnaCB0aGUgbGVucyByaWdodCBub3cgXHUyMDE0IHRoZSBnb2xkZW4gZWFnbGUnLFxuICAgIGFmdGVyQmxhbms6ICdvdmVyIHRoZSByaWRnZS4nLFxuICAgIGFjdGlvbkxhYmVsOiAnRWFnbGUgc29hcmluZycsXG4gICAgcmVmZXJlbmNlTGFiZWw6ICdOT1cnLFxuICAgIHJlZmVyZW5jZUlzTm93OiB0cnVlLFxuICAgIHRpbWVsaW5lOiB7XG4gICAgICBhY3Rpb25TdGFydDogMC4zNyxcbiAgICAgIGFjdGlvbkVuZDogMC42MyxcbiAgICAgIGNoZWNrcG9pbnRQb3M6IDAuNTAsXG4gICAgICByZWZlcmVuY2VQb3M6IDAuNTAsXG4gICAgfSxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IGlkOiAncjNfYScsIGF1eGlsaWFyeTogJ2hhcycsIHBhcnRpY2lwbGU6ICdzb2FyZWQnLCBsYWJlbDogJ2hhcyBzb2FyZWQnLCBpc0NvcnJlY3Q6IGZhbHNlLCB0ZW5zZVRhZzogJ1ByZXNlbnQgUGVyZmVjdCcgfSxcbiAgICAgIHsgaWQ6ICdyM19iJywgYXV4aWxpYXJ5OiAnd2FzJywgcGFydGljaXBsZTogJ3NvYXJpbmcnLCBsYWJlbDogJ3dhcyBzb2FyaW5nJywgaXNDb3JyZWN0OiBmYWxzZSwgdGVuc2VUYWc6ICdQYXN0IFByb2dyZXNzaXZlJyB9LFxuICAgICAgeyBpZDogJ3IzX2MnLCBhdXhpbGlhcnk6ICdpcycsIHBhcnRpY2lwbGU6ICdzb2FyaW5nJywgbGFiZWw6ICdpcyBzb2FyaW5nJywgaXNDb3JyZWN0OiB0cnVlLCB0ZW5zZVRhZzogJ1ByZXNlbnQgUHJvZ3Jlc3NpdmUnIH0sXG4gICAgICB7IGlkOiAncjNfZCcsIGF1eGlsaWFyeTogJ3dpbGwgYmUnLCBwYXJ0aWNpcGxlOiAnc29hcmluZycsIGxhYmVsOiAnd2lsbCBiZSBzb2FyaW5nJywgaXNDb3JyZWN0OiBmYWxzZSwgdGVuc2VUYWc6ICdGdXR1cmUgUHJvZ3Jlc3NpdmUnIH0sXG4gICAgXSxcbiAgICBnZW9tZXRyeUhpbnQ6ICdUaGUgc3RyZXRjaGVkIGN5YW4gcmliYm9uIHJ1bnMgcmlnaHQgYWNyb3NzIE5PVyBcdTIwMTQgaXQgaXMgaGFwcGVuaW5nIGF0IHRoaXMgZXhhY3QgbW9tZW50IChpcyArIC1pbmcpLicsXG4gICAgc3VjY2Vzc05vdGU6ICdQcmVzZW50IFByb2dyZXNzaXZlISBUaGUgb25nb2luZyByaWJib24gc3BhbnMgZGlyZWN0bHkgdGhyb3VnaCBOT1cuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIGNvZGU6ICdSRUVMIDA0JyxcbiAgICBkb2N1bWVudGFyeVRpdGxlOiAnQ29yYWwgUmVlZiBFeHBlZGl0aW9uJyxcbiAgICBhc3BlY3Q6ICdwZXJmZWN0JyxcbiAgICB0aW1lRnJhbWU6ICdwcmVzZW50JyxcbiAgICB0ZW5zZUxhYmVsOiAnUHJlc2VudCBQZXJmZWN0JyxcbiAgICBzdG9yeWJvYXJkUGF0aDogJ2Fzc2V0cy9zdG9yeWJvYXJkcy9yZWVsXzQuanBnJyxcbiAgICBiZWZvcmVCbGFuazogJ1NpbmNlIGxhc3Qgc3ByaW5nLCB0aGUgbWFyaW5lIGJpb2xvZ2lzdCcsXG4gICAgYWZ0ZXJCbGFuazogJ3RoaXMgcmVlZiB1cCB0byB0b2RheS4nLFxuICAgIGFjdGlvbkxhYmVsOiAnU3R1ZGllZCB0aGUgcmVlZicsXG4gICAgcmVmZXJlbmNlTGFiZWw6ICdOT1cnLFxuICAgIHJlZmVyZW5jZUlzTm93OiB0cnVlLFxuICAgIHRpbWVsaW5lOiB7XG4gICAgICBhY3Rpb25TdGFydDogMC4yNSxcbiAgICAgIGFjdGlvbkVuZDogMC4zNixcbiAgICAgIGNoZWNrcG9pbnRQb3M6IDAuMzIsXG4gICAgICByZWZlcmVuY2VQb3M6IDAuNTAsXG4gICAgfSxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IGlkOiAncjRfYScsIGF1eGlsaWFyeTogJ2lzJywgcGFydGljaXBsZTogJ3N0dWR5aW5nJywgbGFiZWw6ICdpcyBzdHVkeWluZycsIGlzQ29ycmVjdDogZmFsc2UsIHRlbnNlVGFnOiAnUHJlc2VudCBQcm9ncmVzc2l2ZScgfSxcbiAgICAgIHsgaWQ6ICdyNF9iJywgYXV4aWxpYXJ5OiAnaGFkJywgcGFydGljaXBsZTogJ3N0dWRpZWQnLCBsYWJlbDogJ2hhZCBzdHVkaWVkJywgaXNDb3JyZWN0OiBmYWxzZSwgdGVuc2VUYWc6ICdQYXN0IFBlcmZlY3QnIH0sXG4gICAgICB7IGlkOiAncjRfYycsIGF1eGlsaWFyeTogJ3dpbGwgaGF2ZScsIHBhcnRpY2lwbGU6ICdzdHVkaWVkJywgbGFiZWw6ICd3aWxsIGhhdmUgc3R1ZGllZCcsIGlzQ29ycmVjdDogZmFsc2UsIHRlbnNlVGFnOiAnRnV0dXJlIFBlcmZlY3QnIH0sXG4gICAgICB7IGlkOiAncjRfZCcsIGF1eGlsaWFyeTogJ2hhcycsIHBhcnRpY2lwbGU6ICdzdHVkaWVkJywgbGFiZWw6ICdoYXMgc3R1ZGllZCcsIGlzQ29ycmVjdDogdHJ1ZSwgdGVuc2VUYWc6ICdQcmVzZW50IFBlcmZlY3QnIH0sXG4gICAgXSxcbiAgICBnZW9tZXRyeUhpbnQ6ICdUaGUgcGlubmVkIGFtYmVyIGNoZWNrcG9pbnQgY29ubmVjdHMgYSBjb21wbGV0ZWQgYWN0aW9uIGxlYWRpbmcgcmlnaHQgdXAgdG8gTk9XIChoYXMgKyBwYXN0IHBhcnRpY2lwbGUpLicsXG4gICAgc3VjY2Vzc05vdGU6ICdQcmVzZW50IFBlcmZlY3QhIENvbXBsZXRlZCBiZWZvcmUgYW5kIGNvbm5lY3RlZCBkaXJlY3RseSB0byBOT1cuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIGNvZGU6ICdSRUVMIDA1JyxcbiAgICBkb2N1bWVudGFyeVRpdGxlOiAnRGVlcCBTcGFjZSBMYXVuY2gnLFxuICAgIGFzcGVjdDogJ3Byb2dyZXNzaXZlJyxcbiAgICB0aW1lRnJhbWU6ICdmdXR1cmUnLFxuICAgIHRlbnNlTGFiZWw6ICdGdXR1cmUgUHJvZ3Jlc3NpdmUnLFxuICAgIHN0b3J5Ym9hcmRQYXRoOiAnYXNzZXRzL3N0b3J5Ym9hcmRzL3JlZWxfNS5qcGcnLFxuICAgIGJlZm9yZUJsYW5rOiAnQXQgbWlkbmlnaHQgdG9tb3Jyb3csIHRoZSBuZXcgc2F0ZWxsaXRlJyxcbiAgICBhZnRlckJsYW5rOiAndGhlIEVhcnRoLicsXG4gICAgYWN0aW9uTGFiZWw6ICdPcmJpdGluZyBFYXJ0aCcsXG4gICAgcmVmZXJlbmNlTGFiZWw6ICdUb21vcnJvdyAxMjowMCBBTScsXG4gICAgdGltZWxpbmU6IHtcbiAgICAgIGFjdGlvblN0YXJ0OiAwLjYyLFxuICAgICAgYWN0aW9uRW5kOiAwLjg5LFxuICAgICAgY2hlY2twb2ludFBvczogMC43NSxcbiAgICAgIHJlZmVyZW5jZVBvczogMC43NSxcbiAgICB9LFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgaWQ6ICdyNV9hJywgYXV4aWxpYXJ5OiAnd2lsbCBiZScsIHBhcnRpY2lwbGU6ICdvcmJpdGluZycsIGxhYmVsOiAnd2lsbCBiZSBvcmJpdGluZycsIGlzQ29ycmVjdDogdHJ1ZSwgdGVuc2VUYWc6ICdGdXR1cmUgUHJvZ3Jlc3NpdmUnIH0sXG4gICAgICB7IGlkOiAncjVfYicsIGF1eGlsaWFyeTogJ3dpbGwgaGF2ZScsIHBhcnRpY2lwbGU6ICdvcmJpdGVkJywgbGFiZWw6ICd3aWxsIGhhdmUgb3JiaXRlZCcsIGlzQ29ycmVjdDogZmFsc2UsIHRlbnNlVGFnOiAnRnV0dXJlIFBlcmZlY3QnIH0sXG4gICAgICB7IGlkOiAncjVfYycsIGF1eGlsaWFyeTogJ2lzJywgcGFydGljaXBsZTogJ29yYml0aW5nJywgbGFiZWw6ICdpcyBvcmJpdGluZycsIGlzQ29ycmVjdDogZmFsc2UsIHRlbnNlVGFnOiAnUHJlc2VudCBQcm9ncmVzc2l2ZScgfSxcbiAgICAgIHsgaWQ6ICdyNV9kJywgYXV4aWxpYXJ5OiAnd2FzJywgcGFydGljaXBsZTogJ29yYml0aW5nJywgbGFiZWw6ICd3YXMgb3JiaXRpbmcnLCBpc0NvcnJlY3Q6IGZhbHNlLCB0ZW5zZVRhZzogJ1Bhc3QgUHJvZ3Jlc3NpdmUnIH0sXG4gICAgXSxcbiAgICBnZW9tZXRyeUhpbnQ6ICdUaGUgc3RyZXRjaGVkIGN5YW4gcmliYm9uIHNpdHMgaW4gdGhlIEZVVFVSRSBzcGFubmluZyBhY3Jvc3MgbWlkbmlnaHQgdG9tb3Jyb3cgKHdpbGwgYmUgKyAtaW5nKS4nLFxuICAgIHN1Y2Nlc3NOb3RlOiAnRnV0dXJlIFByb2dyZXNzaXZlISBUaGUgcmliYm9uIHNob3dzIGFuIG9uZ29pbmcgYWN0aW9uIGluIHByb2dyZXNzIGF0IGEgZnV0dXJlIHRpbWUuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIGNvZGU6ICdSRUVMIDA2JyxcbiAgICBkb2N1bWVudGFyeVRpdGxlOiAnU29sYXIgU2FpbCBWb3lhZ2UnLFxuICAgIGFzcGVjdDogJ3BlcmZlY3QnLFxuICAgIHRpbWVGcmFtZTogJ2Z1dHVyZScsXG4gICAgdGVuc2VMYWJlbDogJ0Z1dHVyZSBQZXJmZWN0JyxcbiAgICBzdG9yeWJvYXJkUGF0aDogJ2Fzc2V0cy9zdG9yeWJvYXJkcy9yZWVsXzYuanBnJyxcbiAgICBiZWZvcmVCbGFuazogJ0J5IDU6MDAgUE0gdG9tb3Jyb3csIHRoZSBleHBlZGl0aW9uIGJvYXQnLFxuICAgIGFmdGVyQmxhbms6ICd0aGUgZmluaXNoIGJ1b3kuJyxcbiAgICBhY3Rpb25MYWJlbDogJ0Nyb3NzZWQgZmluaXNoIGJ1b3knLFxuICAgIHJlZmVyZW5jZUxhYmVsOiAnVG9tb3Jyb3cgNTowMCBQTScsXG4gICAgdGltZWxpbmU6IHtcbiAgICAgIGFjdGlvblN0YXJ0OiAwLjYyLFxuICAgICAgYWN0aW9uRW5kOiAwLjcyLFxuICAgICAgY2hlY2twb2ludFBvczogMC42OCxcbiAgICAgIHJlZmVyZW5jZVBvczogMC44NSxcbiAgICB9LFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgaWQ6ICdyNl9hJywgYXV4aWxpYXJ5OiAnd2lsbCBiZScsIHBhcnRpY2lwbGU6ICdjcm9zc2luZycsIGxhYmVsOiAnd2lsbCBiZSBjcm9zc2luZycsIGlzQ29ycmVjdDogZmFsc2UsIHRlbnNlVGFnOiAnRnV0dXJlIFByb2dyZXNzaXZlJyB9LFxuICAgICAgeyBpZDogJ3I2X2InLCBhdXhpbGlhcnk6ICdoYWQnLCBwYXJ0aWNpcGxlOiAnY3Jvc3NlZCcsIGxhYmVsOiAnaGFkIGNyb3NzZWQnLCBpc0NvcnJlY3Q6IGZhbHNlLCB0ZW5zZVRhZzogJ1Bhc3QgUGVyZmVjdCcgfSxcbiAgICAgIHsgaWQ6ICdyNl9jJywgYXV4aWxpYXJ5OiAnd2lsbCBoYXZlJywgcGFydGljaXBsZTogJ2Nyb3NzZWQnLCBsYWJlbDogJ3dpbGwgaGF2ZSBjcm9zc2VkJywgaXNDb3JyZWN0OiB0cnVlLCB0ZW5zZVRhZzogJ0Z1dHVyZSBQZXJmZWN0JyB9LFxuICAgICAgeyBpZDogJ3I2X2QnLCBhdXhpbGlhcnk6ICdoYXMnLCBwYXJ0aWNpcGxlOiAnY3Jvc3NlZCcsIGxhYmVsOiAnaGFzIGNyb3NzZWQnLCBpc0NvcnJlY3Q6IGZhbHNlLCB0ZW5zZVRhZzogJ1ByZXNlbnQgUGVyZmVjdCcgfSxcbiAgICBdLFxuICAgIGdlb21ldHJ5SGludDogJ1RoZSBwaW5uZWQgYW1iZXIgY2hlY2twb2ludCBmaW5pc2hlcyBCRUZPUkUgdGhlIGZ1dHVyZSA1OjAwIFBNIGRlYWRsaW5lICh3aWxsIGhhdmUgKyBwYXN0IHBhcnRpY2lwbGUpLicsXG4gICAgc3VjY2Vzc05vdGU6ICdGdXR1cmUgUGVyZmVjdCEgQ29tcGxldGVkIGJlZm9yZSBhIHNwZWNpZmljIGZ1dHVyZSBkZWFkbGluZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDcsXG4gICAgY29kZTogJ1JFRUwgMDcnLFxuICAgIGRvY3VtZW50YXJ5VGl0bGU6ICdTdG9ybSBDaGFzZXJzJyxcbiAgICBhc3BlY3Q6ICdwcm9ncmVzc2l2ZScsXG4gICAgdGltZUZyYW1lOiAncGFzdCcsXG4gICAgdGVuc2VMYWJlbDogJ1Bhc3QgUHJvZ3Jlc3NpdmUnLFxuICAgIHN0b3J5Ym9hcmRQYXRoOiAnYXNzZXRzL3N0b3J5Ym9hcmRzL3JlZWxfNy5qcGcnLFxuICAgIGJlZm9yZUJsYW5rOiAnV2hpbGUgdGhlIHRodW5kZXIgcm9sbGVkIGluLCB0aGUgc2NpZW50aXN0cycsXG4gICAgYWZ0ZXJCbGFuazogJ3RoZSB3aW5kIHNwZWVkLicsXG4gICAgYWN0aW9uTGFiZWw6ICdUcmFja2luZyB3aW5kIHNwZWVkJyxcbiAgICByZWZlcmVuY2VMYWJlbDogJ1RodW5kZXIgcm9sbGVkIGluJyxcbiAgICB0aW1lbGluZToge1xuICAgICAgYWN0aW9uU3RhcnQ6IDAuMTQsXG4gICAgICBhY3Rpb25FbmQ6IDAuNDEsXG4gICAgICBjaGVja3BvaW50UG9zOiAwLjI4LFxuICAgICAgcmVmZXJlbmNlUG9zOiAwLjI5LFxuICAgIH0sXG4gICAgY2hvaWNlczogW1xuICAgICAgeyBpZDogJ3I3X2EnLCBhdXhpbGlhcnk6ICdoYWQnLCBwYXJ0aWNpcGxlOiAndHJhY2tlZCcsIGxhYmVsOiAnaGFkIHRyYWNrZWQnLCBpc0NvcnJlY3Q6IGZhbHNlLCB0ZW5zZVRhZzogJ1Bhc3QgUGVyZmVjdCcgfSxcbiAgICAgIHsgaWQ6ICdyN19iJywgYXV4aWxpYXJ5OiAnd2VyZScsIHBhcnRpY2lwbGU6ICd0cmFja2luZycsIGxhYmVsOiAnd2VyZSB0cmFja2luZycsIGlzQ29ycmVjdDogdHJ1ZSwgdGVuc2VUYWc6ICdQYXN0IFByb2dyZXNzaXZlJyB9LFxuICAgICAgeyBpZDogJ3I3X2MnLCBhdXhpbGlhcnk6ICdhcmUnLCBwYXJ0aWNpcGxlOiAndHJhY2tpbmcnLCBsYWJlbDogJ2FyZSB0cmFja2luZycsIGlzQ29ycmVjdDogZmFsc2UsIHRlbnNlVGFnOiAnUHJlc2VudCBQcm9ncmVzc2l2ZScgfSxcbiAgICAgIHsgaWQ6ICdyN19kJywgYXV4aWxpYXJ5OiAnd2lsbCBiZScsIHBhcnRpY2lwbGU6ICd0cmFja2luZycsIGxhYmVsOiAnd2lsbCBiZSB0cmFja2luZycsIGlzQ29ycmVjdDogZmFsc2UsIHRlbnNlVGFnOiAnRnV0dXJlIFByb2dyZXNzaXZlJyB9LFxuICAgIF0sXG4gICAgZ2VvbWV0cnlIaW50OiAnVGhlIHN0cmV0Y2hlZCBjeWFuIHJpYmJvbiBvdmVybGFwcyBhIFBBU1Qgc3Rvcm0gd2l0aCBhIHBsdXJhbCBzdWJqZWN0IChcInNjaWVudGlzdHNcIikgXHUyMDE0IHVzZSB3ZXJlICsgLWluZy4nLFxuICAgIHN1Y2Nlc3NOb3RlOiAnUGFzdCBQcm9ncmVzc2l2ZSEgT25nb2luZyBwbHVyYWwgYWN0aW9uIG92ZXJsYXBwaW5nIGEgcGFzdCBldmVudC4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDgsXG4gICAgY29kZTogJ1JFRUwgMDgnLFxuICAgIGRvY3VtZW50YXJ5VGl0bGU6ICdWb2xjYW5vIFdhdGNoJyxcbiAgICBhc3BlY3Q6ICdwZXJmZWN0JyxcbiAgICB0aW1lRnJhbWU6ICdwYXN0JyxcbiAgICB0ZW5zZUxhYmVsOiAnUGFzdCBQZXJmZWN0JyxcbiAgICBzdG9yeWJvYXJkUGF0aDogJ2Fzc2V0cy9zdG9yeWJvYXJkcy9yZWVsXzguanBnJyxcbiAgICBiZWZvcmVCbGFuazogJ0JlZm9yZSB0aGUgYXNoIGNsb3VkIHJvc2UsIHRoZSB0ZWFtJyxcbiAgICBhZnRlckJsYW5rOiAndGhlIHdlYXRoZXIgZHJvbmUuJyxcbiAgICBhY3Rpb25MYWJlbDogJ0xhdW5jaGVkIGRyb25lJyxcbiAgICByZWZlcmVuY2VMYWJlbDogJ0FzaCBjbG91ZCByb3NlJyxcbiAgICB0aW1lbGluZToge1xuICAgICAgYWN0aW9uU3RhcnQ6IDAuMTMsXG4gICAgICBhY3Rpb25FbmQ6IDAuMjMsXG4gICAgICBjaGVja3BvaW50UG9zOiAwLjE5LFxuICAgICAgcmVmZXJlbmNlUG9zOiAwLjM3LFxuICAgIH0sXG4gICAgY2hvaWNlczogW1xuICAgICAgeyBpZDogJ3I4X2EnLCBhdXhpbGlhcnk6ICd3YXMnLCBwYXJ0aWNpcGxlOiAnbGF1bmNoaW5nJywgbGFiZWw6ICd3YXMgbGF1bmNoaW5nJywgaXNDb3JyZWN0OiBmYWxzZSwgdGVuc2VUYWc6ICdQYXN0IFByb2dyZXNzaXZlJyB9LFxuICAgICAgeyBpZDogJ3I4X2InLCBhdXhpbGlhcnk6ICdoYXMnLCBwYXJ0aWNpcGxlOiAnbGF1bmNoZWQnLCBsYWJlbDogJ2hhcyBsYXVuY2hlZCcsIGlzQ29ycmVjdDogZmFsc2UsIHRlbnNlVGFnOiAnUHJlc2VudCBQZXJmZWN0JyB9LFxuICAgICAgeyBpZDogJ3I4X2MnLCBhdXhpbGlhcnk6ICd3aWxsIGhhdmUnLCBwYXJ0aWNpcGxlOiAnbGF1bmNoZWQnLCBsYWJlbDogJ3dpbGwgaGF2ZSBsYXVuY2hlZCcsIGlzQ29ycmVjdDogZmFsc2UsIHRlbnNlVGFnOiAnRnV0dXJlIFBlcmZlY3QnIH0sXG4gICAgICB7IGlkOiAncjhfZCcsIGF1eGlsaWFyeTogJ2hhZCcsIHBhcnRpY2lwbGU6ICdsYXVuY2hlZCcsIGxhYmVsOiAnaGFkIGxhdW5jaGVkJywgaXNDb3JyZWN0OiB0cnVlLCB0ZW5zZVRhZzogJ1Bhc3QgUGVyZmVjdCcgfSxcbiAgICBdLFxuICAgIGdlb21ldHJ5SGludDogJ1RoZSBwaW5uZWQgYW1iZXIgY2hlY2twb2ludCBmaW5pc2hlZCBCRUZPUkUgdGhlIHBhc3QgYXNoIGNsb3VkIHJvc2UgKGhhZCArIHBhc3QgcGFydGljaXBsZSkuJyxcbiAgICBzdWNjZXNzTm90ZTogJ1Bhc3QgUGVyZmVjdCEgTGF1bmNoIGNvbXBsZXRlZCBzYWZlbHkgYmVmb3JlIHRoZSBhc2ggY2xvdWQgcm9zZS4nLFxuICB9LFxuXTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL3N1aXRlX2JnbS5tcDMnLFxuICBzbmFwOiAnYXNzZXRzL2F1ZGlvL3NmeF9zbmFwLndhdicsXG4gIGxvY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2xvY2sud2F2JyxcbiAgYnV6ejogJ2Fzc2V0cy9hdWRpby9zZnhfYnV6ei53YXYnLFxuICBzY3J1YjogJ2Fzc2V0cy9hdWRpby9zZnhfc2NydWIud2F2JyxcbiAgY29tcGxldGU6ICdhc3NldHMvYXVkaW8vc2Z4X2NvbXBsZXRlLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgU3VpdGVBdWRpbyB7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjMyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzeW5jX2N1dF90aW1lbGluZV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tZ3IubG9hZChUUkFDS1MpO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zMiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheVNuYXAoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc25hcCcsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwbGF5TG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdsb2NrJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgfVxuXG4gIHBsYXlCdXp6KCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2J1enonLCB7IHZvbHVtZTogMC42IH0pO1xuICB9XG5cbiAgcGxheVNjcnViKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3NjcnViJywgeyB2b2x1bWU6IDAuMywgaml0dGVyOiAwLjA4LCBtaW5HYXBNczogNzAgfSk7XG4gIH1cblxuICBwbGF5Q29tcGxldGUoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnY29tcGxldGUnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW5leHQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgUmVlbERhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIFNwYXJrIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgVGltZWxpbmVSZWN0IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgVGltZWxpbmVDYW52YXMge1xuICBwcml2YXRlIHJlYWRvbmx5IGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgc3RhZ2VFbDogSFRNTEVsZW1lbnQgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcblxuICBwcml2YXRlIGJnSW1hZ2U6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzdG9yeWJvYXJkSW1hZ2VzID0gbmV3IE1hcDxzdHJpbmcsIEhUTUxJbWFnZUVsZW1lbnQ+KCk7XG5cbiAgcHJpdmF0ZSBjdXJyZW50UmVlbDogUmVlbERhdGEgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2NrUHJvZ3Jlc3MgPSAwOyAvLyAwLi4xIGFuaW1hdGlvblxuICBwcml2YXRlIHdyb25nUHVsc2UgPSAwOyAvLyAwLi4xIGRlY2F5XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgaXNUaXRsZU1vZGUgPSB0cnVlO1xuXG4gIHByaXZhdGUgcGxheWhlYWQgPSAwLjIyOyAvLyBub3JtYWxpemVkIDAuLjFcbiAgcHJpdmF0ZSB0YXJnZXRQbGF5aGVhZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ2dpbmdQbGF5aGVhZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RTY3J1YlRpY2tCdWNrZXQgPSAtMTtcblxuICBwcml2YXRlIHNwYXJrczogU3BhcmtbXSA9IFtdO1xuICBwcml2YXRlIG9uU2NydWJUaWNrPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LCBzdGFnZUVsOiBIVE1MRWxlbWVudCB8IG51bGwsIG9uU2NydWJUaWNrPzogKCkgPT4gdm9pZCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGNvbnRleHQgPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWNvbnRleHQpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGFjcXVpcmUgMkQgY29udGV4dCBmb3IgdGltZWxpbmUgY2FudmFzJyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY29udGV4dDtcbiAgICB0aGlzLnN0YWdlRWwgPSBzdGFnZUVsO1xuICAgIHRoaXMub25TY3J1YlRpY2sgPSBvblNjcnViVGljaztcblxuICAgIHRoaXMubG9hZEltYWdlKCdhc3NldHMvYmFja2dyb3VuZHMvc3R1ZGlvX2Rlc2sucG5nJykudGhlbigoaW1nKSA9PiB7XG4gICAgICB0aGlzLmJnSW1hZ2UgPSBpbWc7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJpbmRQb2ludGVyRXZlbnRzKCk7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHByZWxvYWRTdG9yeWJvYXJkcyhwYXRoczogc3RyaW5nW10pOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHBhdGggb2YgcGF0aHMpIHtcbiAgICAgIGlmICh0aGlzLnN0b3J5Ym9hcmRJbWFnZXMuaGFzKHBhdGgpKSBjb250aW51ZTtcbiAgICAgIHRoaXMubG9hZEltYWdlKHBhdGgpLnRoZW4oKGltZykgPT4ge1xuICAgICAgICBpZiAoaW1nKSB0aGlzLnN0b3J5Ym9hcmRJbWFnZXMuc2V0KHBhdGgsIGltZyk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxvYWRJbWFnZShzcmM6IHN0cmluZyk6IFByb21pc2U8SFRNTEltYWdlRWxlbWVudCB8IG51bGw+IHtcbiAgICByZXR1cm4gbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHtcbiAgICAgIGNvbnN0IGltZyA9IG5ldyBJbWFnZSgpO1xuICAgICAgaW1nLm9ubG9hZCA9ICgpID0+IHJlc29sdmUoaW1nKTtcbiAgICAgIGltZy5vbmVycm9yID0gKCkgPT4gcmVzb2x2ZShudWxsKTtcbiAgICAgIGltZy5zcmMgPSBzcmM7XG4gICAgfSk7XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgyNDAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3RoaXMud2lkdGh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcbiAgfVxuXG4gIHNldFRpdGxlTW9kZShhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmlzVGl0bGVNb2RlID0gYWN0aXZlO1xuICB9XG5cbiAgc2V0UmVlbChyZWVsOiBSZWVsRGF0YSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFJlZWwgPSByZWVsO1xuICAgIHRoaXMubG9ja2VkID0gZmFsc2U7XG4gICAgdGhpcy5sb2NrUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMud3JvbmdQdWxzZSA9IDA7XG4gICAgdGhpcy50YXJnZXRQbGF5aGVhZCA9IG51bGw7XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLnBsYXloZWFkID0gcmVlbC5hc3BlY3QgPT09ICdwcm9ncmVzc2l2ZSdcbiAgICAgID8gTWF0aC5tYXgoMC4wNiwgcmVlbC50aW1lbGluZS5hY3Rpb25TdGFydCAtIDAuMDQpXG4gICAgICA6IE1hdGgubWF4KDAuMDYsIHJlZWwudGltZWxpbmUuY2hlY2twb2ludFBvcyAtIDAuMDYpO1xuICB9XG5cbiAgdHJpZ2dlckxvY2tTdWNjZXNzKCk6IHZvaWQge1xuICAgIHRoaXMubG9ja2VkID0gdHJ1ZTtcbiAgICB0aGlzLmxvY2tQcm9ncmVzcyA9IDA7XG4gICAgaWYgKHRoaXMuY3VycmVudFJlZWwpIHtcbiAgICAgIHRoaXMucGxheWhlYWQgPSB0aGlzLmN1cnJlbnRSZWVsLmFzcGVjdCA9PT0gJ3Byb2dyZXNzaXZlJ1xuICAgICAgICA/IHRoaXMuY3VycmVudFJlZWwudGltZWxpbmUuYWN0aW9uU3RhcnRcbiAgICAgICAgOiB0aGlzLmN1cnJlbnRSZWVsLnRpbWVsaW5lLmNoZWNrcG9pbnRQb3M7XG4gICAgICB0aGlzLnRhcmdldFBsYXloZWFkID0gdGhpcy5jdXJyZW50UmVlbC5hc3BlY3QgPT09ICdwcm9ncmVzc2l2ZSdcbiAgICAgICAgPyBNYXRoLm1pbigwLjk1LCB0aGlzLmN1cnJlbnRSZWVsLnRpbWVsaW5lLmFjdGlvbkVuZCArIDAuMDQpXG4gICAgICAgIDogTWF0aC5taW4oMC45NSwgdGhpcy5jdXJyZW50UmVlbC50aW1lbGluZS5yZWZlcmVuY2VQb3MgKyAwLjA0KTtcbiAgICB9XG4gICAgdGhpcy5zcGF3bkxvY2tCdXJzdCgpO1xuICB9XG5cbiAgdHJpZ2dlcldyb25nUHVsc2UoKTogdm9pZCB7XG4gICAgdGhpcy53cm9uZ1B1bHNlID0gMS4wO1xuICB9XG5cbiAgZ2V0UGxheWhlYWQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5wbGF5aGVhZDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U3RhZ2VSZWN0KCk6IFRpbWVsaW5lUmVjdCB7XG4gICAgaWYgKHRoaXMuc3RhZ2VFbCAmJiAhdGhpcy5pc1RpdGxlTW9kZSkge1xuICAgICAgY29uc3QgciA9IHRoaXMuc3RhZ2VFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGlmIChyLndpZHRoID4gMTIwICYmIHIuaGVpZ2h0ID4gODApIHtcbiAgICAgICAgcmV0dXJuIHsgeDogci5sZWZ0LCB5OiByLnRvcCwgdzogci53aWR0aCwgaDogci5oZWlnaHQgfTtcbiAgICAgIH1cbiAgICB9XG4gICAgLy8gRmFsbGJhY2sgLyBUaXRsZSBtb2RlIGNlbnRlcmVkIHRpbWVsaW5lIHByZXZpZXcgcmVjdFxuICAgIGNvbnN0IHBhZFggPSBNYXRoLm1heCgyNCwgdGhpcy53aWR0aCAqIDAuMDcpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1pbigzNDAsIHRoaXMuaGVpZ2h0ICogMC40OCk7XG4gICAgY29uc3QgeSA9ICh0aGlzLmhlaWdodCAtIGgpICogMC41MjtcbiAgICByZXR1cm4geyB4OiBwYWRYLCB5LCB3OiB0aGlzLndpZHRoIC0gcGFkWCAqIDIsIGggfTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0VHJhY2tCb3VuZHMoc3RhZ2U6IFRpbWVsaW5lUmVjdCk6IHsgbGVmdDogbnVtYmVyOyByaWdodDogbnVtYmVyOyB0b3A6IG51bWJlcjsgYm90dG9tOiBudW1iZXIgfSB7XG4gICAgY29uc3QgcGFkWCA9IE1hdGgubWF4KDE4LCBNYXRoLm1pbig0NCwgc3RhZ2UudyAqIDAuMDQpKTtcbiAgICBjb25zdCBwYWRZID0gTWF0aC5tYXgoOCwgTWF0aC5taW4oMTgsIHN0YWdlLmggKiAwLjA1KSk7XG4gICAgcmV0dXJuIHtcbiAgICAgIGxlZnQ6IHN0YWdlLnggKyBwYWRYLFxuICAgICAgcmlnaHQ6IHN0YWdlLnggKyBzdGFnZS53IC0gcGFkWCxcbiAgICAgIHRvcDogc3RhZ2UueSArIHBhZFksXG4gICAgICBib3R0b206IHN0YWdlLnkgKyBzdGFnZS5oIC0gcGFkWSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kUG9pbnRlckV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCB1cGRhdGVGcm9tQ2xpZW50WCA9IChjbGllbnRYOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IHN0YWdlID0gdGhpcy5nZXRTdGFnZVJlY3QoKTtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmdldFRyYWNrQm91bmRzKHN0YWdlKTtcbiAgICAgIGNvbnN0IHRyYWNrVyA9IE1hdGgubWF4KDEsIGIucmlnaHQgLSBiLmxlZnQpO1xuICAgICAgY29uc3Qgbm9ybSA9IE1hdGgubWF4KDAuMDIsIE1hdGgubWluKDAuOTgsIChjbGllbnRYIC0gYi5sZWZ0KSAvIHRyYWNrVykpO1xuICAgICAgdGhpcy5wbGF5aGVhZCA9IG5vcm07XG4gICAgICB0aGlzLnRhcmdldFBsYXloZWFkID0gbnVsbDtcbiAgICAgIGNvbnN0IGJ1Y2tldCA9IE1hdGguZmxvb3Iobm9ybSAqIDI0KTtcbiAgICAgIGlmIChidWNrZXQgIT09IHRoaXMubGFzdFNjcnViVGlja0J1Y2tldCkge1xuICAgICAgICB0aGlzLmxhc3RTY3J1YlRpY2tCdWNrZXQgPSBidWNrZXQ7XG4gICAgICAgIHRoaXMub25TY3J1YlRpY2s/LigpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5pc1RpdGxlTW9kZSkgcmV0dXJuO1xuICAgICAgY29uc3Qgc3RhZ2UgPSB0aGlzLmdldFN0YWdlUmVjdCgpO1xuICAgICAgaWYgKGUuY2xpZW50WSA+PSBzdGFnZS55ICYmIGUuY2xpZW50WSA8PSBzdGFnZS55ICsgc3RhZ2UuaCAmJiBlLmNsaWVudFggPj0gc3RhZ2UueCAmJiBlLmNsaWVudFggPD0gc3RhZ2UueCArIHN0YWdlLncpIHtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ1BsYXloZWFkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5jYW52YXMuc2V0UG9pbnRlckNhcHR1cmUoZS5wb2ludGVySWQpO1xuICAgICAgICB1cGRhdGVGcm9tQ2xpZW50WChlLmNsaWVudFgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnaW5nUGxheWhlYWQpIHJldHVybjtcbiAgICAgIHVwZGF0ZUZyb21DbGllbnRYKGUuY2xpZW50WCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBlbmREcmFnID0gKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnaW5nUGxheWhlYWQpIHJldHVybjtcbiAgICAgIHRoaXMuZHJhZ2dpbmdQbGF5aGVhZCA9IGZhbHNlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5jYW52YXMucmVsZWFzZVBvaW50ZXJDYXB0dXJlKGUucG9pbnRlcklkKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBpZ25vcmUgaWYgYWxyZWFkeSByZWxlYXNlZFxuICAgICAgfVxuICAgIH07XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBlbmREcmFnKTtcbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZW5kRHJhZyk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduTG9ja0J1cnN0KCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5nZXRTdGFnZVJlY3QoKTtcbiAgICBjb25zdCBiID0gdGhpcy5nZXRUcmFja0JvdW5kcyhzdGFnZSk7XG4gICAgY29uc3QgdHJhY2tXID0gYi5yaWdodCAtIGIubGVmdDtcbiAgICBjb25zdCByZWVsID0gdGhpcy5jdXJyZW50UmVlbDtcbiAgICBpZiAoIXJlZWwpIHJldHVybjtcblxuICAgIGNvbnN0IGN4ID0gcmVlbC5hc3BlY3QgPT09ICdwcm9ncmVzc2l2ZSdcbiAgICAgID8gYi5sZWZ0ICsgKChyZWVsLnRpbWVsaW5lLmFjdGlvblN0YXJ0ICsgcmVlbC50aW1lbGluZS5hY3Rpb25FbmQpICogMC41KSAqIHRyYWNrV1xuICAgICAgOiBiLmxlZnQgKyByZWVsLnRpbWVsaW5lLmNoZWNrcG9pbnRQb3MgKiB0cmFja1c7XG4gICAgY29uc3QgY3kgPSBiLnRvcCArIChiLmJvdHRvbSAtIGIudG9wKSAqIDAuNDg7XG5cbiAgICBjb25zdCBwYWxldHRlID0gWycjMzRkMzk5JywgJyM2ZWU3YjcnLCAnIzIyZDNlZScsICcjZmVmMDhhJ107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzNDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gMzQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjI1O1xuICAgICAgY29uc3Qgc3BlZWQgPSA3MCArIE1hdGgucmFuZG9tKCkgKiAxOTA7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeDogY3ggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzNixcbiAgICAgICAgeTogY3kgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAyNSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICBzaXplOiAyLjUgKyBNYXRoLnJhbmRvbSgpICogMy41LFxuICAgICAgICBjb2xvcjogcGFsZXR0ZVtpICUgcGFsZXR0ZS5sZW5ndGhdLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkRHQgPSBNYXRoLm1pbihkdCwgMC4wNSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGNsYW1wZWREdDtcblxuICAgIGlmICh0aGlzLmlzVGl0bGVNb2RlKSB7XG4gICAgICB0aGlzLnBsYXloZWFkID0gMC41ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC41NSkgKiAwLjM0O1xuICAgIH0gZWxzZSBpZiAodGhpcy5sb2NrZWQpIHtcbiAgICAgIHRoaXMubG9ja1Byb2dyZXNzID0gTWF0aC5taW4oMSwgdGhpcy5sb2NrUHJvZ3Jlc3MgKyBjbGFtcGVkRHQgKiAyLjQpO1xuICAgICAgaWYgKHRoaXMudGFyZ2V0UGxheWhlYWQgIT09IG51bGwpIHtcbiAgICAgICAgY29uc3QgZGlmZiA9IHRoaXMudGFyZ2V0UGxheWhlYWQgLSB0aGlzLnBsYXloZWFkO1xuICAgICAgICB0aGlzLnBsYXloZWFkICs9IGRpZmYgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiA0LjUpO1xuICAgICAgICBpZiAoTWF0aC5hYnMoZGlmZikgPCAwLjAwNCkge1xuICAgICAgICAgIHRoaXMucGxheWhlYWQgPSB0aGlzLnRhcmdldFBsYXloZWFkO1xuICAgICAgICAgIHRoaXMudGFyZ2V0UGxheWhlYWQgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMud3JvbmdQdWxzZSA+IDApIHtcbiAgICAgIHRoaXMud3JvbmdQdWxzZSA9IE1hdGgubWF4KDAsIHRoaXMud3JvbmdQdWxzZSAtIGNsYW1wZWREdCAqIDIuMik7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHNwYXJrc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgcy5saWZlICs9IGNsYW1wZWREdDtcbiAgICAgIGlmIChzLmxpZmUgPj0gcy5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBzLnggKz0gcy52eCAqIGNsYW1wZWREdDtcbiAgICAgIHMueSArPSBzLnZ5ICogY2xhbXBlZER0O1xuICAgICAgcy52eSArPSAyMjAgKiBjbGFtcGVkRHQ7XG4gICAgICBzLnZ4ICo9IDAuOTY7XG4gICAgfVxuICB9XG5cbiAgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnNjYWxlKHRoaXMuZHByLCB0aGlzLmRwcik7XG5cbiAgICAvLyAxLiBEYXJrIHNsYXRlL2NoYXJjb2FsIHN0dWRpbyBiYWNrZHJvcFxuICAgIHRoaXMuZHJhd0JhY2tkcm9wKGN0eCk7XG5cbiAgICAvLyAyLiBUaW1lbGluZSBzdWl0ZSBwYW5lbFxuICAgIGNvbnN0IHN0YWdlID0gdGhpcy5nZXRTdGFnZVJlY3QoKTtcbiAgICB0aGlzLmRyYXdUaW1lbGluZVN1aXRlKGN0eCwgc3RhZ2UpO1xuXG4gICAgLy8gMy4gUGFydGljbGVzXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc3BhcmtzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IDEgLSBzLmxpZmUgLyBzLm1heExpZmU7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcy5jb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9IHMuY29sb3I7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDEwO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzLngsIHMueSwgcy5zaXplICogKDAuNCArIDAuNiAqIGFscGhhKSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tkcm9wKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMGIxMDFiJztcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgaWYgKHRoaXMuYmdJbWFnZSAmJiB0aGlzLmJnSW1hZ2UuY29tcGxldGUgJiYgdGhpcy5iZ0ltYWdlLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IGltZ0FzcGVjdCA9IHRoaXMuYmdJbWFnZS5uYXR1cmFsV2lkdGggLyB0aGlzLmJnSW1hZ2UubmF0dXJhbEhlaWdodDtcbiAgICAgIGNvbnN0IHZpZXdBc3BlY3QgPSB0aGlzLndpZHRoIC8gdGhpcy5oZWlnaHQ7XG4gICAgICBsZXQgZHJhd1cgPSB0aGlzLndpZHRoO1xuICAgICAgbGV0IGRyYXdIID0gdGhpcy5oZWlnaHQ7XG4gICAgICBsZXQgZHJhd1ggPSAwO1xuICAgICAgbGV0IGRyYXdZID0gMDtcbiAgICAgIGlmICh2aWV3QXNwZWN0ID4gaW1nQXNwZWN0KSB7XG4gICAgICAgIGRyYXdIID0gdGhpcy53aWR0aCAvIGltZ0FzcGVjdDtcbiAgICAgICAgZHJhd1kgPSAodGhpcy5oZWlnaHQgLSBkcmF3SCkgKiAwLjU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkcmF3VyA9IHRoaXMuaGVpZ2h0ICogaW1nQXNwZWN0O1xuICAgICAgICBkcmF3WCA9ICh0aGlzLndpZHRoIC0gZHJhd1cpICogMC41O1xuICAgICAgfVxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuMjg7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWFnZSwgZHJhd1gsIGRyYXdZLCBkcmF3VywgZHJhd0gpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgZGFyayB2aWduZXR0ZSBzbyB0aW1lbGluZSBiYXJzIHN0YXkgbHVtaW5vdXNcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgIHRoaXMuaGVpZ2h0ICogMC40NSxcbiAgICAgIHRoaXMud2lkdGggKiAwLjEsXG4gICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICB0aGlzLndpZHRoICogMC43MlxuICAgICk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMTMsIDIxLCAzNiwgMC4zNSknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg3LCAxMCwgMTgsIDAuODgpJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIFN1YnRsZSB0ZWNobmljYWwgZ3JpZFxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4wNDUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjb25zdCBzdGVwID0gNDA7XG4gICAgZm9yIChsZXQgeCA9IDA7IHggPCB0aGlzLndpZHRoOyB4ICs9IHN0ZXApIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oeCArIDAuNSwgMCk7XG4gICAgICBjdHgubGluZVRvKHggKyAwLjUsIHRoaXMuaGVpZ2h0KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgeSA9IDA7IHkgPCB0aGlzLmhlaWdodDsgeSArPSBzdGVwKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDAsIHkgKyAwLjUpO1xuICAgICAgY3R4LmxpbmVUbyh0aGlzLndpZHRoLCB5ICsgMC41KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RpbWVsaW5lU3VpdGUoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHN0YWdlOiBUaW1lbGluZVJlY3QpOiB2b2lkIHtcbiAgICBjb25zdCBiID0gdGhpcy5nZXRUcmFja0JvdW5kcyhzdGFnZSk7XG4gICAgY29uc3QgcGFuZWxXID0gYi5yaWdodCAtIGIubGVmdDtcbiAgICBjb25zdCBwYW5lbEggPSBiLmJvdHRvbSAtIGIudG9wO1xuICAgIGlmIChwYW5lbFcgPCAxMDAgfHwgcGFuZWxIIDwgNzApIHJldHVybjtcblxuICAgIGNvbnN0IGNvbXBhY3QgPSBwYW5lbEggPCAyMTA7XG5cbiAgICAvLyBPdXRlciByZWNlc3NlZCBlZGl0aW5nIG1vbml0b3IgY2FyZFxuICAgIGN0eC5zYXZlKCk7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBiLmxlZnQsIGIudG9wLCBwYW5lbFcsIHBhbmVsSCwgMTQpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNSwgMjMsIDM4LCAwLjg2KSc7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFN1YnRsZSBib3JkZXIgcHVsc2Ugb24gd3Jvbmcgb3IgbG9ja1xuICAgIGlmICh0aGlzLmxvY2tlZCkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjcyKSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICB9IGVsc2UgaWYgKHRoaXMud3JvbmdQdWxzZSA+IDAuMDEpIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGByZ2JhKDI1MSwgMTEzLCAxMzMsICR7MC4zNSArIHRoaXMud3JvbmdQdWxzZSAqIDAuNTV9KWA7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICB9IGVsc2Uge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4yMiknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuMjU7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgY29uc3QgaW5uZXJMZWZ0ID0gYi5sZWZ0ICsgMTQ7XG4gICAgY29uc3QgaW5uZXJSaWdodCA9IGIucmlnaHQgLSAxNDtcbiAgICBjb25zdCB0cmFja1cgPSBpbm5lclJpZ2h0IC0gaW5uZXJMZWZ0O1xuXG4gICAgLy8gVmVydGljYWwgbGF5b3V0IHpvbmVzXG4gICAgY29uc3QgcnVsZXJIID0gY29tcGFjdCA/IDI2IDogMzQ7XG4gICAgY29uc3QgcnVsZXJZID0gYi50b3AgKyA2O1xuICAgIGNvbnN0IHRyYWNrc1RvcCA9IHJ1bGVyWSArIHJ1bGVySCArIDQ7XG4gICAgY29uc3QgdHJhY2tzSCA9IGIuYm90dG9tIC0gdHJhY2tzVG9wIC0gMTA7XG5cbiAgICBjb25zdCB0cmFjazFZID0gdHJhY2tzVG9wICsgdHJhY2tzSCAqIDAuMDY7XG4gICAgY29uc3QgdHJhY2sxSCA9IHRyYWNrc0ggKiAwLjUyO1xuICAgIGNvbnN0IHRyYWNrMlkgPSB0cmFja3NUb3AgKyB0cmFja3NIICogMC42NjtcbiAgICBjb25zdCB0cmFjazJIID0gdHJhY2tzSCAqIDAuMjg7XG5cbiAgICAvLyBEcmF3IFBBU1QgLyBOT1cgLyBGVVRVUkUgc2hhZGVkIGJhbmRzXG4gICAgY29uc3Qgbm93WCA9IGlubmVyTGVmdCArIHRyYWNrVyAqIDAuNTtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMDMpJztcbiAgICBjdHguZmlsbFJlY3QoaW5uZXJMZWZ0LCB0cmFja3NUb3AsIHRyYWNrVyAqIDAuNSwgdHJhY2tzSCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE2NywgMTM5LCAyNTAsIDAuMDM1KSc7XG4gICAgY3R4LmZpbGxSZWN0KG5vd1gsIHRyYWNrc1RvcCwgdHJhY2tXICogMC41LCB0cmFja3NIKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gVHJhY2sgbGFuZSBiYWNrZ3JvdW5kc1xuICAgIGN0eC5zYXZlKCk7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCBpbm5lckxlZnQsIHRyYWNrMVksIHRyYWNrVywgdHJhY2sxSCwgOCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEwLCAxNSwgMjYsIDAuNzIpJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMTIpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIGlubmVyTGVmdCwgdHJhY2syWSwgdHJhY2tXLCB0cmFjazJILCA4KTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTAsIDE1LCAyNiwgMC41OCknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC4xMCknO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gU3VidGxlIHRyYWNrIGxhbmUgbGFiZWxzIChsZWZ0IHNpZGUpXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gOSA6IDExfXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNTUpJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAndG9wJztcbiAgICBjdHguZmlsbFRleHQoJ1YxIFx1MDBCNyBBQ1RJT04gQ0xJUCcsIGlubmVyTGVmdCArIDEwLCB0cmFjazFZICsgNik7XG4gICAgY3R4LmZpbGxUZXh0KCdBMSBcdTAwQjcgUkVGRVJFTkNFJywgaW5uZXJMZWZ0ICsgMTAsIHRyYWNrMlkgKyA2KTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gUnVsZXIgdGlja3MgJiBQQVNUIC8gTk9XIC8gRlVUVVJFIGhlYWRlcnNcbiAgICB0aGlzLmRyYXdUaW1lY29kZVJ1bGVyKGN0eCwgaW5uZXJMZWZ0LCBydWxlclksIHRyYWNrVywgcnVsZXJILCBub3dYLCBjb21wYWN0KTtcblxuICAgIC8vIFZlcnRpY2FsIE5PVyBhbmNob3IgbGluZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ4LCAyNTAsIDI1MiwgMC4zNSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjU7XG4gICAgY3R4LnNldExpbmVEYXNoKFs0LCA0XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8obm93WCwgcnVsZXJZICsgcnVsZXJIKTtcbiAgICBjdHgubGluZVRvKG5vd1gsIGIuYm90dG9tIC0gOCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBEcmF3IGFjdGl2ZSByZWVsIGdlb21ldHJ5IChvciBhbWJpZW50IGRlbW8gZ2VvbWV0cnkgb24gVGl0bGUgc2NyZWVuKVxuICAgIGNvbnN0IHJlZWwgPSB0aGlzLmN1cnJlbnRSZWVsO1xuICAgIGlmICh0aGlzLmlzVGl0bGVNb2RlKSB7XG4gICAgICB0aGlzLmRyYXdUaXRsZUFtYmllbnRUcmFja3MoY3R4LCBpbm5lckxlZnQsIHRyYWNrVywgdHJhY2sxWSwgdHJhY2sxSCwgdHJhY2syWSwgdHJhY2sySCwgY29tcGFjdCk7XG4gICAgfSBlbHNlIGlmIChyZWVsKSB7XG4gICAgICB0aGlzLmRyYXdSZWVsR2VvbWV0cnkoY3R4LCByZWVsLCBpbm5lckxlZnQsIHRyYWNrVywgdHJhY2sxWSwgdHJhY2sxSCwgdHJhY2syWSwgdHJhY2sySCwgY29tcGFjdCk7XG4gICAgfVxuXG4gICAgLy8gUGxheWhlYWQgc2NydWJiZXJcbiAgICBjb25zdCBwaFggPSBpbm5lckxlZnQgKyB0aGlzLnBsYXloZWFkICogdHJhY2tXO1xuICAgIHRoaXMuZHJhd1BsYXloZWFkKGN0eCwgcGhYLCBydWxlclkgKyAyLCBiLmJvdHRvbSAtIDYsIGNvbXBhY3QpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGltZWNvZGVSdWxlcihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBsZWZ0OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbm93WDogbnVtYmVyLFxuICAgIGNvbXBhY3Q6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICAvLyBCb3R0b20gcnVsZXIgbGluZVxuICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMjQpJztcbiAgICBjdHgubGluZVdpZHRoID0gMTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhsZWZ0LCB5ICsgaCk7XG4gICAgY3R4LmxpbmVUbyhsZWZ0ICsgdywgeSArIGgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFRpY2sgbWFya3NcbiAgICBjb25zdCB0aWNrcyA9IDQwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHRpY2tzOyBpKyspIHtcbiAgICAgIGNvbnN0IHR4ID0gbGVmdCArICh3ICogaSkgLyB0aWNrcztcbiAgICAgIGNvbnN0IG1ham9yID0gaSAlIDUgPT09IDA7XG4gICAgICBjb25zdCB0aWNrSCA9IG1ham9yID8gOSA6IDQ7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBtYWpvciA/ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuNDUpJyA6ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMiknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh0eCwgeSArIGggLSB0aWNrSCk7XG4gICAgICBjdHgubGluZVRvKHR4LCB5ICsgaCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgLy8gWm9uZSBsYWJlbHM6IFBBU1QsIE5PVywgRlVUVVJFXG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDExIDogMTN9cHggXCJDaGFrcmFQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTQ4LCAxNjMsIDE4NCwgMC44NSknO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxUZXh0KCdcdTI1QzAgIFBBU1QnLCBsZWZ0ICsgOCwgeSArIGggKiAwLjQyKTtcblxuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsVGV4dCgnRlVUVVJFICBcdTI1QjYnLCBsZWZ0ICsgdyAtIDgsIHkgKyBoICogMC40Mik7XG5cbiAgICAvLyBOT1cgcGlsbFxuICAgIGNvbnN0IHBpbGxXID0gY29tcGFjdCA/IDQ2IDogNTY7XG4gICAgY29uc3QgcGlsbEggPSBjb21wYWN0ID8gMTggOiAyMjtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIG5vd1ggLSBwaWxsVyAqIDAuNSwgeSArIChoIC0gcGlsbEgpICogMC4zNSwgcGlsbFcsIHBpbGxILCA5OSk7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjMGYxNzJhJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZTJlOGYwJztcbiAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y4ZmFmYyc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMCA6IDEyfXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxUZXh0KCdOT1cnLCBub3dYLCB5ICsgKGggLSBwaWxsSCkgKiAwLjM1ICsgcGlsbEggKiAwLjUyKTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUaXRsZUFtYmllbnRUcmFja3MoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgbGVmdDogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICB0MVk6IG51bWJlcixcbiAgICB0MUg6IG51bWJlcixcbiAgICB0Mlk6IG51bWJlcixcbiAgICB0Mkg6IG51bWJlcixcbiAgICBjb21wYWN0OiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIC8vIFNob3cgYSBnbG93aW5nIEN5YW4gUHJvZ3Jlc3NpdmUgcmliYm9uIG9uIHRoZSBsZWZ0IGFuZCBhIGdsb3dpbmcgQW1iZXIgUGVyZmVjdCBjaGVja3BvaW50IG9uIHRoZSByaWdodFxuICAgIGNvbnN0IHJ4MSA9IGxlZnQgKyB3ICogMC4xNDtcbiAgICBjb25zdCByeDIgPSBsZWZ0ICsgdyAqIDAuNDI7XG4gICAgY29uc3QgcnkgPSB0MVkgKyB0MUggKiAwLjI4O1xuICAgIGNvbnN0IHJoID0gdDFIICogMC41MjtcbiAgICB0aGlzLmRyYXdQcm9ncmVzc2l2ZVJpYmJvbihjdHgsIHJ4MSwgcngyLCByeSwgcmgsICdPTkdPSU5HIFJJQkJPTicsIGZhbHNlLCBjb21wYWN0LCBudWxsKTtcblxuICAgIGNvbnN0IGN4ID0gbGVmdCArIHcgKiAwLjY0O1xuICAgIGNvbnN0IHJlZlggPSBsZWZ0ICsgdyAqIDAuODM7XG4gICAgdGhpcy5kcmF3UGVyZmVjdENoZWNrcG9pbnQoY3R4LCBjeCwgcmVmWCwgdDFZLCB0MUgsIHQyWSArIHQySCAqIDAuNSwgJ1BJTk5FRCBDSEVDS1BPSU5UJywgZmFsc2UsIGNvbXBhY3QsIG51bGwpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmVlbEdlb21ldHJ5KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHJlZWw6IFJlZWxEYXRhLFxuICAgIGxlZnQ6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgdDFZOiBudW1iZXIsXG4gICAgdDFIOiBudW1iZXIsXG4gICAgdDJZOiBudW1iZXIsXG4gICAgdDJIOiBudW1iZXIsXG4gICAgY29tcGFjdDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCByZWZYID0gbGVmdCArIHJlZWwudGltZWxpbmUucmVmZXJlbmNlUG9zICogdztcbiAgICBjb25zdCByZWZDZW50ZXJZID0gdDJZICsgdDJIICogMC41NTtcbiAgICBjb25zdCBzYkltZyA9IHRoaXMuc3Rvcnlib2FyZEltYWdlcy5nZXQocmVlbC5zdG9yeWJvYXJkUGF0aCkgfHwgbnVsbDtcblxuICAgIC8vIERyYXcgUmVmZXJlbmNlIEV2ZW50IE1hcmtlciBvbiBUcmFjayAyICsgdmVydGljYWwgZ3VpZGUgbGluZVxuICAgIGN0eC5zYXZlKCk7XG4gICAgY29uc3QgcmVmQ29sb3IgPSByZWVsLnJlZmVyZW5jZUlzTm93ID8gJyNmOGZhZmMnIDogJyNhNzhiZmEnO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHJlZWwucmVmZXJlbmNlSXNOb3cgPyAncmdiYSgyNDgsMjUwLDI1MiwwLjUpJyA6ICdyZ2JhKDE2NywxMzksMjUwLDAuNTUpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5zZXRMaW5lRGFzaChbNCwgNF0pO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHJlZlgsIHQxWSArIDQpO1xuICAgIGN0eC5saW5lVG8ocmVmWCwgcmVmQ2VudGVyWSk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG5cbiAgICAvLyBSZWZlcmVuY2UgYW5jaG9yIGRpYW1vbmQgb24gVHJhY2sgMlxuICAgIGN0eC5maWxsU3R5bGUgPSByZWZDb2xvcjtcbiAgICBjdHguc2hhZG93Q29sb3IgPSByZWZDb2xvcjtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHJlZlgsIHJlZkNlbnRlclkgLSA4KTtcbiAgICBjdHgubGluZVRvKHJlZlggKyA4LCByZWZDZW50ZXJZKTtcbiAgICBjdHgubGluZVRvKHJlZlgsIHJlZkNlbnRlclkgKyA4KTtcbiAgICBjdHgubGluZVRvKHJlZlggLSA4LCByZWZDZW50ZXJZKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICAvLyBSZWZlcmVuY2UgbGFiZWwgcGlsbFxuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMSA6IDEzfXB4IFwiQ2hha3JhUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY29uc3QgbGFiZWxUZXh0ID0gcmVlbC5yZWZlcmVuY2VMYWJlbC50b1VwcGVyQ2FzZSgpO1xuICAgIGNvbnN0IHR3ID0gY3R4Lm1lYXN1cmVUZXh0KGxhYmVsVGV4dCkud2lkdGg7XG4gICAgY29uc3QgcGlsbFcgPSB0dyArIDIyO1xuICAgIGNvbnN0IHBpbGxIID0gY29tcGFjdCA/IDIyIDogMjY7XG4gICAgbGV0IHBpbGxYID0gcmVmWCAtIHBpbGxXICogMC41O1xuICAgIHBpbGxYID0gTWF0aC5tYXgobGVmdCArIDgsIE1hdGgubWluKGxlZnQgKyB3IC0gcGlsbFcgLSA4LCBwaWxsWCkpO1xuICAgIGNvbnN0IHBpbGxZID0gcmVmQ2VudGVyWSAtIHBpbGxIICogMC41O1xuXG4gICAgLy8gT2Zmc2V0IHBpbGwgc2xpZ2h0bHkgcmlnaHQgb3IgbGVmdCBvZiBkaWFtb25kIHNvIGRpYW1vbmQgc3RheXMgdmlzaWJsZVxuICAgIGNvbnN0IHBsYWNlUmlnaHQgPSByZWZYICsgMTQgKyBwaWxsVyA8IGxlZnQgKyB3IC0gNjtcbiAgICBjb25zdCBmaW5hbFBpbGxYID0gcGxhY2VSaWdodCA/IHJlZlggKyAxNCA6IHJlZlggLSAxNCAtIHBpbGxXO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgZmluYWxQaWxsWCwgcGlsbFksIHBpbGxXLCBwaWxsSCwgNik7XG4gICAgY3R4LmZpbGxTdHlsZSA9IHJlZWwucmVmZXJlbmNlSXNOb3cgPyAncmdiYSgzMCwgNDEsIDU5LCAwLjk2KScgOiAncmdiYSg0NiwgMzIsIDg0LCAwLjkyKSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSByZWZDb2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMS4yNTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyNmOGZhZmMnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGxhYmVsVGV4dCwgZmluYWxQaWxsWCArIHBpbGxXICogMC41LCBwaWxsWSArIHBpbGxIICogMC41Mik7XG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIERyYXcgVGFyZ2V0IEFjdGlvbiBvbiBUcmFjayAxXG4gICAgaWYgKHJlZWwuYXNwZWN0ID09PSAncHJvZ3Jlc3NpdmUnKSB7XG4gICAgICBjb25zdCByeDEgPSBsZWZ0ICsgcmVlbC50aW1lbGluZS5hY3Rpb25TdGFydCAqIHc7XG4gICAgICBjb25zdCByeDIgPSBsZWZ0ICsgcmVlbC50aW1lbGluZS5hY3Rpb25FbmQgKiB3O1xuICAgICAgY29uc3QgcnkgPSB0MVkgKyAoY29tcGFjdCA/IDIyIDogMjYpO1xuICAgICAgY29uc3QgcmggPSBNYXRoLm1heCgzOCwgdDFIIC0gKGNvbXBhY3QgPyAzMCA6IDM4KSk7XG4gICAgICB0aGlzLmRyYXdQcm9ncmVzc2l2ZVJpYmJvbihjdHgsIHJ4MSwgcngyLCByeSwgcmgsIHJlZWwuYWN0aW9uTGFiZWwsIHRoaXMubG9ja2VkLCBjb21wYWN0LCBzYkltZyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGN4ID0gbGVmdCArIHJlZWwudGltZWxpbmUuY2hlY2twb2ludFBvcyAqIHc7XG4gICAgICB0aGlzLmRyYXdQZXJmZWN0Q2hlY2twb2ludChjdHgsIGN4LCByZWZYLCB0MVksIHQxSCwgcmVmQ2VudGVyWSwgcmVlbC5hY3Rpb25MYWJlbCwgdGhpcy5sb2NrZWQsIGNvbXBhY3QsIHNiSW1nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdQcm9ncmVzc2l2ZVJpYmJvbihcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIGxvY2tlZDogYm9vbGVhbixcbiAgICBjb21wYWN0OiBib29sZWFuLFxuICAgIHNiSW1nOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBydyA9IE1hdGgubWF4KDkwLCB4MiAtIHgxKTtcbiAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuMik7XG4gICAgY29uc3QgbWFpbkNvbG9yID0gbG9ja2VkID8gJyMzNGQzOTknIDogJyMyMmQzZWUnO1xuICAgIGNvbnN0IGZpbGxTdGFydCA9IGxvY2tlZCA/ICdyZ2JhKDE2LCAxODUsIDEyOSwgMC40MiknIDogJ3JnYmEoNiwgMTgyLCAyMTIsIDAuMzQpJztcbiAgICBjb25zdCBmaWxsRW5kID0gbG9ja2VkID8gJ3JnYmEoNTIsIDIxMSwgMTUzLCAwLjIwKScgOiAncmdiYSg1NiwgMTg5LCAyNDgsIDAuMTYpJztcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gTHVtaW5vdXMgb3V0ZXIgZ2xvd1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IG1haW5Db2xvcjtcbiAgICBjdHguc2hhZG93Qmx1ciA9IGxvY2tlZCA/IDI0IDogMTQgKyBwdWxzZSAqIDY7XG4gICAgdGhpcy5yb3VuZFJlY3QoY3R4LCB4MSwgeSwgcncsIGgsIDEwKTtcbiAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KHgxLCB5LCB4MiwgeSk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgZmlsbEVuZCk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41LCBmaWxsU3RhcnQpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsIGZpbGxFbmQpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gbWFpbkNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSBsb2NrZWQgPyAyLjYgOiAyO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG5cbiAgICAvLyBDbGlwIGluc2lkZSByaWJib24gZm9yIHNwcm9ja2V0IGhvbGVzICYgYW5pbWF0ZWQgZmxvd2luZyB3YXZlXG4gICAgY3R4LnNhdmUoKTtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIHgxLCB5LCBydywgaCwgMTApO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICAvLyBGaWxtIHNwcm9ja2V0IHBlcmZvcmF0aW9ucyBhbG9uZyB0b3AgJiBib3R0b20gZWRnZVxuICAgIGNvbnN0IHNwcm9ja2V0R2FwID0gMTg7XG4gICAgY29uc3Qgb2Zmc2V0ID0gKHRoaXMuZWxhcHNlZCAqIChsb2NrZWQgPyA0OCA6IDI2KSkgJSBzcHJvY2tldEdhcDtcbiAgICBjdHguZmlsbFN0eWxlID0gbG9ja2VkID8gJ3JnYmEoMTY3LCAyNDMsIDIwOCwgMC40NSknIDogJ3JnYmEoMTY1LCAyNDMsIDI1MiwgMC4zNSknO1xuICAgIGZvciAobGV0IHN4ID0geDEgLSBzcHJvY2tldEdhcCArIG9mZnNldDsgc3ggPCB4MiArIHNwcm9ja2V0R2FwOyBzeCArPSBzcHJvY2tldEdhcCkge1xuICAgICAgY3R4LmZpbGxSZWN0KHN4LCB5ICsgMywgNywgMy41KTtcbiAgICAgIGN0eC5maWxsUmVjdChzeCwgeSArIGggLSA2LjUsIDcsIDMuNSk7XG4gICAgfVxuXG4gICAgLy8gRmxvd2luZyBzaW5lIHdhdmUgaW5kaWNhdGluZyBjb250aW51b3VzIG9uZ29pbmcgbW90aW9uXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gbG9ja2VkID8gJ3JnYmEoMTEwLCAyMzEsIDE4MywgMC43KScgOiAncmdiYSgxMDMsIDIzMiwgMjQ5LCAwLjYpJztcbiAgICBjdHgubGluZVdpZHRoID0gMS42O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBweCA9IHgxOyBweCA8PSB4MjsgcHggKz0gNCkge1xuICAgICAgY29uc3Qgd2F2ZVkgPSB5ICsgaCAqIDAuNSArIE1hdGguc2luKChweCAtIHgxKSAqIDAuMDQ1IC0gdGhpcy5lbGFwc2VkICogNC4yKSAqIChoICogMC4xNCk7XG4gICAgICBpZiAocHggPT09IHgxKSBjdHgubW92ZVRvKHB4LCB3YXZlWSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8ocHgsIHdhdmVZKTtcbiAgICB9XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBMZWZ0ICYgcmlnaHQgZHVyYXRpb24gY2hldnJvbnNcbiAgICBjdHguZmlsbFN0eWxlID0gbWFpbkNvbG9yO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMSA6IDEzfXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LmZpbGxUZXh0KCdcdTI1QzAnLCB4MSArIDYsIHkgKyBoICogMC41KTtcbiAgICBjdHgudGV4dEFsaWduID0gJ3JpZ2h0JztcbiAgICBjdHguZmlsbFRleHQoJ1x1MjVCNicsIHgyIC0gNiwgeSArIGggKiAwLjUpO1xuXG4gICAgLy8gRW1iZWRkZWQgc3Rvcnlib2FyZCBmcmFtZSB0aHVtYm5haWwgKyBjYXB0aW9uIGluc2lkZSByaWJib25cbiAgICBjb25zdCBtYXhUaHVtYkggPSBNYXRoLm1heCgyNCwgaCAtIDIyKTtcbiAgICBjb25zdCBtYXhUaHVtYlcgPSBNYXRoLm1heCg0NCwgcncgKiAwLjQyKTtcbiAgICBsZXQgdGh1bWJXID0gTWF0aC5yb3VuZChtYXhUaHVtYkggKiAoMTYgLyA5KSk7XG4gICAgbGV0IHRodW1iSCA9IG1heFRodW1iSDtcbiAgICBpZiAodGh1bWJXID4gbWF4VGh1bWJXKSB7XG4gICAgICB0aHVtYlcgPSBNYXRoLnJvdW5kKG1heFRodW1iVyk7XG4gICAgICB0aHVtYkggPSBNYXRoLm1heCgyMiwgTWF0aC5yb3VuZCh0aHVtYlcgKiAoOSAvIDE2KSkpO1xuICAgIH1cbiAgICBjb25zdCBzaG93VGh1bWIgPSBzYkltZyAmJiBydyA+PSAxNDA7XG5cbiAgICBpZiAoc2hvd1RodW1iICYmIHNiSW1nKSB7XG4gICAgICBjb25zdCB0eCA9IHgxICsgMjA7XG4gICAgICBjb25zdCB0eSA9IHkgKyAoaCAtIHRodW1iSCkgKiAwLjU7XG4gICAgICB0aGlzLmRyYXdTdG9yeWJvYXJkVGh1bWIoY3R4LCBzYkltZywgdHgsIHR5LCB0aHVtYlcsIHRodW1iSCwgbWFpbkNvbG9yKTtcblxuICAgICAgLy8gQWN0aW9uIGxhYmVsIHRvIHRoZSByaWdodCBvZiB0aHVtYm5haWxcbiAgICAgIGNvbnN0IHRleHRYID0gdHggKyB0aHVtYlcgKyAxMDtcbiAgICAgIGNvbnN0IGF2YWlsVyA9IHgyIC0gdGV4dFggLSAxODtcbiAgICAgIGlmIChhdmFpbFcgPiA0Mikge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmOGZhZmMnO1xuICAgICAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gMTEgOiAxNH1weCBcIkNoYWtyYVBldGNoXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICAgIGN0eC5maWxsVGV4dChsYWJlbCwgdGV4dFgsIHkgKyBoICogKGNvbXBhY3QgPyAwLjM4IDogMC4zNyksIGF2YWlsVyk7XG5cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGxvY2tlZCA/ICcjNmVlN2I3JyA6ICcjNjdlOGY5JztcbiAgICAgICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDkgOiAxMX1weCBcIlNwYWNlTW9ub1wiLCBtb25vc3BhY2VgO1xuICAgICAgICBjdHguZmlsbFRleHQobG9ja2VkID8gJ1NZTkMgTE9DS0VEJyA6ICdPTkdPSU5HIFJJQkJPTicsIHRleHRYLCB5ICsgaCAqIChjb21wYWN0ID8gMC43MCA6IDAuNjYpLCBhdmFpbFcpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBDZW50ZXJlZCBsYWJlbCB3aGVuIHJpYmJvbiBpcyBuYXJyb3dlclxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjhmYWZjJztcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMSA6IDE0fXB4IFwiQ2hha3JhUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFRleHQobGFiZWwsICh4MSArIHgyKSAqIDAuNSwgeSArIGggKiAwLjM4LCBydyAtIDMyKTtcblxuICAgICAgY3R4LmZpbGxTdHlsZSA9IGxvY2tlZCA/ICcjNmVlN2I3JyA6ICcjNjdlOGY5JztcbiAgICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyA5IDogMTF9cHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICAgIGN0eC5maWxsVGV4dChsb2NrZWQgPyAnU1lOQyBMT0NLRUQnIDogJ09OR09JTkcnLCAoeDEgKyB4MikgKiAwLjUsIHkgKyBoICogMC42OCwgcncgLSAzMik7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BlcmZlY3RDaGVja3BvaW50KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgcmVmWDogbnVtYmVyLFxuICAgIHQxWTogbnVtYmVyLFxuICAgIHQxSDogbnVtYmVyLFxuICAgIHJlZkNlbnRlclk6IG51bWJlcixcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIGxvY2tlZDogYm9vbGVhbixcbiAgICBjb21wYWN0OiBib29sZWFuLFxuICAgIHNiSW1nOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuNCk7XG4gICAgY29uc3QgbWFpbkNvbG9yID0gbG9ja2VkID8gJyMzNGQzOTknIDogJyNmYmJmMjQnO1xuICAgIGNvbnN0IHNvZnRDb2xvciA9IGxvY2tlZCA/ICdyZ2JhKDUyLCAyMTEsIDE1MywgMC4yOCknIDogJ3JnYmEoMjUxLCAxOTEsIDM2LCAwLjI1KSc7XG5cbiAgICBjb25zdCBwaW5ZID0gdDFZICsgdDFIICogMC42NjtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgLy8gR2xvd2luZyBjb21wbGV0aW9uIGFyYyBjb25uZWN0aW5nIGNoZWNrcG9pbnQgLT4gcmVmZXJlbmNlIGFuY2hvciAoXCJDT01QTEVURUQgQkVGT1JFXCIpXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gbWFpbkNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSBsb2NrZWQgPyAyLjUgOiAyO1xuICAgIGN0eC5zZXRMaW5lRGFzaChsb2NrZWQgPyBbXSA6IFs2LCA1XSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oY3gsIHBpblkpO1xuICAgIGNvbnN0IG1pZFggPSAoY3ggKyByZWZYKSAqIDAuNTtcbiAgICBjb25zdCBhcmNZID0gTWF0aC5taW4ocGluWSwgcmVmQ2VudGVyWSkgLSAoY29tcGFjdCA/IDEyIDogMTgpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKG1pZFgsIGFyY1ksIHJlZlggLSAxMCwgcGluWSArIDgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHguc2V0TGluZURhc2goW10pO1xuXG4gICAgLy8gQXJyb3doZWFkIHBvaW50aW5nIGludG8gcmVmZXJlbmNlIGxpbmVcbiAgICBjdHguZmlsbFN0eWxlID0gbWFpbkNvbG9yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHJlZlggLSA0LCBwaW5ZICsgOCk7XG4gICAgY3R4LmxpbmVUbyhyZWZYIC0gMTQsIHBpblkgKyAzKTtcbiAgICBjdHgubGluZVRvKHJlZlggLSAxNCwgcGluWSArIDEzKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIFBpbm5lZCBjaGVja3BvaW50IGRpYW1vbmQgYmVhY29uXG4gICAgY3R4LnNoYWRvd0NvbG9yID0gbWFpbkNvbG9yO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gbG9ja2VkID8gMjIgOiAxMiArIHB1bHNlICogODtcbiAgICBjdHguZmlsbFN0eWxlID0gc29mdENvbG9yO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4LCBwaW5ZLCBjb21wYWN0ID8gMTQgOiAxOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gbWFpbkNvbG9yO1xuICAgIGNvbnN0IHIgPSBjb21wYWN0ID8gOCA6IDEwO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKGN4LCBwaW5ZIC0gcik7XG4gICAgY3R4LmxpbmVUbyhjeCArIHIsIHBpblkpO1xuICAgIGN0eC5saW5lVG8oY3gsIHBpblkgKyByKTtcbiAgICBjdHgubGluZVRvKGN4IC0gciwgcGluWSk7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAwO1xuXG4gICAgLy8gU3Rvcnlib2FyZCBjYXJkIHBpbm5lZCBuZWF0bHkgYWJvdmUvYmVzaWRlIHRoZSBjaGVja3BvaW50XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1heCgzNiwgTWF0aC5taW4oY29tcGFjdCA/IDQyIDogNjYsIHQxSCAqIDAuNjIpKTtcbiAgICBjb25zdCB0aHVtYkggPSBjYXJkSCAtIDEwO1xuICAgIGNvbnN0IHRodW1iVyA9IE1hdGgucm91bmQodGh1bWJIICogKDE2IC8gOSkpO1xuXG4gICAgY3R4LmZvbnQgPSBgNzAwICR7Y29tcGFjdCA/IDExIDogMTN9cHggXCJDaGFrcmFQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjb25zdCBsYWJlbFcgPSBjdHgubWVhc3VyZVRleHQobGFiZWwpLndpZHRoO1xuICAgIGNvbnN0IHN1YlRleHQgPSBsb2NrZWQgPyAnU1lOQyBMT0NLRUQnIDogJ0NPTVBMRVRFRCBQSU4nO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyA5IDogMTB9cHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjb25zdCBzdWJXID0gY3R4Lm1lYXN1cmVUZXh0KHN1YlRleHQpLndpZHRoO1xuICAgIGNvbnN0IHRleHRDb2xXID0gTWF0aC5tYXgobGFiZWxXLCBzdWJXKSArIDE0O1xuICAgIGNvbnN0IGNhcmRXID0gKHNiSW1nID8gdGh1bWJXICsgMTQgOiAxMCkgKyB0ZXh0Q29sVyArIDg7XG5cbiAgICBjb25zdCBjYXJkWCA9IE1hdGgubWF4KDI0LCBjeCAtIGNhcmRXICogMC4zNik7XG4gICAgY29uc3QgY2FyZFkgPSBNYXRoLm1heCh0MVkgKyA0LCBwaW5ZIC0gY2FyZEggLSAoY29tcGFjdCA/IDEwIDogMTQpKTtcblxuICAgIC8vIFN0ZW0gY29ubmVjdGluZyBjYXJkIHRvIGNoZWNrcG9pbnQgZGlhbW9uZFxuICAgIGN0eC5zdHJva2VTdHlsZSA9IG1haW5Db2xvcjtcbiAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyhjeCwgcGluWSAtIHIpO1xuICAgIGN0eC5saW5lVG8oY3gsIGNhcmRZICsgY2FyZEgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgY2FyZFgsIGNhcmRZLCBjYXJkVywgY2FyZEgsIDgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNSwgMjMsIDQyLCAwLjk0KSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBtYWluQ29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuODtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBsZXQgdGV4dFggPSBjYXJkWCArIDEwO1xuICAgIGlmIChzYkltZykge1xuICAgICAgdGhpcy5kcmF3U3Rvcnlib2FyZFRodW1iKGN0eCwgc2JJbWcsIGNhcmRYICsgNSwgY2FyZFkgKyA1LCB0aHVtYlcsIHRodW1iSCwgbWFpbkNvbG9yKTtcbiAgICAgIHRleHRYID0gY2FyZFggKyB0aHVtYlcgKyAxNDtcbiAgICB9XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyNmOGZhZmMnO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyAxMSA6IDEzfXB4IFwiQ2hha3JhUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KGxhYmVsLCB0ZXh0WCwgY2FyZFkgKyBjYXJkSCAqIDAuMzYpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9IG1haW5Db2xvcjtcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb21wYWN0ID8gOSA6IDEwfXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxUZXh0KHN1YlRleHQsIHRleHRYLCBjYXJkWSArIGNhcmRIICogMC43MCk7XG5cbiAgICAvLyBcIkJFRk9SRVwiIG1pY3JvLWJhZGdlIGNsZWFybHkgdmlzaWJsZSBiZWxvdyB0aGUgYXJjIG1pZHBvaW50XG4gICAgY29uc3QgYmFkZ2VUZXh0ID0gbG9ja2VkID8gJ0xPQ0tFRCBcdTI3MTMnIDogJ0JFRk9SRSBcdTI1QjYnO1xuICAgIGN0eC5mb250ID0gYDcwMCAke2NvbXBhY3QgPyA5IDogMTB9cHggXCJTcGFjZU1vbm9cIiwgbW9ub3NwYWNlYDtcbiAgICBjb25zdCBidyA9IGN0eC5tZWFzdXJlVGV4dChiYWRnZVRleHQpLndpZHRoICsgMTI7XG4gICAgY29uc3QgYmggPSBjb21wYWN0ID8gMTYgOiAxOTtcbiAgICBjb25zdCBiYWRnZVkgPSBwaW5ZICsgKGNvbXBhY3QgPyAxNCA6IDE4KTtcbiAgICB0aGlzLnJvdW5kUmVjdChjdHgsIG1pZFggLSBidyAqIDAuNSwgYmFkZ2VZIC0gYmggKiAwLjUsIGJ3LCBiaCwgOTkpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNSwgMjMsIDQyLCAwLjk2KSc7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBtYWluQ29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuMTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IG1haW5Db2xvcjtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChiYWRnZVRleHQsIG1pZFgsIGJhZGdlWSArIDAuNSk7XG5cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3Rvcnlib2FyZFRodW1iKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGltZzogSFRNTEltYWdlRWxlbWVudCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgYm9yZGVyQ29sb3I6IHN0cmluZ1xuICApOiB2b2lkIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgeCwgeSwgdywgaCwgNSk7XG4gICAgY3R4LmNsaXAoKTtcbiAgICBpZiAoaW1nLmNvbXBsZXRlICYmIGltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjdHguZHJhd0ltYWdlKGltZywgeCwgeSwgdywgaCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzFlMjkzYic7XG4gICAgICBjdHguZmlsbFJlY3QoeCwgeSwgdywgaCk7XG4gICAgfVxuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIHRoaXMucm91bmRSZWN0KGN0eCwgeCwgeSwgdywgaCwgNSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gYm9yZGVyQ29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNDtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BsYXloZWFkKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB4OiBudW1iZXIsIHRvcFk6IG51bWJlciwgYm90dG9tWTogbnVtYmVyLCBjb21wYWN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY29sb3IgPSB0aGlzLmxvY2tlZCA/ICcjMzRkMzk5JyA6ICcjZjhmYWZjJztcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9IGNvbG9yO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gMTA7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCwgdG9wWSArIDEyKTtcbiAgICBjdHgubGluZVRvKHgsIGJvdHRvbVkpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFNjcnViYmVyIGhhbmRsZSBwZW50YWdvbiBhdCB0b3BcbiAgICBjb25zdCBodyA9IGNvbXBhY3QgPyA3IDogOTtcbiAgICBjdHguZmlsbFN0eWxlID0gY29sb3I7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCAtIGh3LCB0b3BZKTtcbiAgICBjdHgubGluZVRvKHggKyBodywgdG9wWSk7XG4gICAgY3R4LmxpbmVUbyh4ICsgaHcsIHRvcFkgKyA3KTtcbiAgICBjdHgubGluZVRvKHgsIHRvcFkgKyAxNCk7XG4gICAgY3R4LmxpbmVUbyh4IC0gaHcsIHRvcFkgKyA3KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByb3VuZFJlY3QoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHg6IG51bWJlciwgeTogbnVtYmVyLCB3OiBudW1iZXIsIGg6IG51bWJlciwgcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmFkID0gTWF0aC5taW4ociwgdyAqIDAuNSwgaCAqIDAuNSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeCArIHJhZCwgeSk7XG4gICAgY3R4LmFyY1RvKHggKyB3LCB5LCB4ICsgdywgeSArIGgsIHJhZCk7XG4gICAgY3R4LmFyY1RvKHggKyB3LCB5ICsgaCwgeCwgeSArIGgsIHJhZCk7XG4gICAgY3R4LmFyY1RvKHgsIHkgKyBoLCB4LCB5LCByYWQpO1xuICAgIGN0eC5hcmNUbyh4LCB5LCB4ICsgdywgeSwgcmFkKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgUkVFTFMgfSBmcm9tICcuL3JlZWxzJztcbmltcG9ydCB7IFN1aXRlQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFRpbWVsaW5lQ2FudmFzIH0gZnJvbSAnLi90aW1lbGluZUNhbnZhcyc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTY3JlZW4sIEdhbWVTdGF0ZVNuYXBzaG90LCBSZWVsUmVzdWx0LCBWZXJiQ2hvaWNlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBTYXZlZFByb2dyZXNzIHtcbiAgYmVzdFNjb3JlOiBudW1iZXI7XG4gIGJlc3RTdHJlYWs6IG51bWJlcjtcbn1cblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnc3luY19jdXRfdGltZWxpbmVfdjEnO1xuXG5jbGFzcyBTeW5jQ3V0R2FtZSB7XG4gIHByaXZhdGUgcmVhZG9ubHkgYXVkaW8gPSBuZXcgU3VpdGVBdWRpbygpO1xuICBwcml2YXRlIHJlYWRvbmx5IGNhbnZhczogVGltZWxpbmVDYW52YXM7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHJlZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGJlc3RTY29yZSA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBiZXN0U3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBhdHRlbXB0c09uUmVlbCA9IDA7XG4gIHByaXZhdGUgbG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc2VsZWN0ZWRDaG9pY2VJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcmVzdWx0czogUmVlbFJlc3VsdFtdID0gW107XG5cbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhdXRvQWR2YW5jZVRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdEZyYW1lVGltZSA9IDA7XG5cbiAgLy8gRHJhZy1hbmQtZHJvcCBzdGF0ZVxuICBwcml2YXRlIGRyYWdDaG9pY2U6IFZlcmJDaG9pY2UgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnR2hvc3Q6IEhUTUxEaXZFbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG4gIHByaXZhdGUgZHJhZ01vdmVkID0gZmFsc2U7XG5cbiAgLy8gRE9NIHJlZnNcbiAgcHJpdmF0ZSByZWFkb25seSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGh1ZFJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IHN1bW1hcnlPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSByZWVsQmFkZ2VFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgZG9jVGl0bGVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgc2NvcmVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZG9ubHkgc3RyZWFrRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IG11dGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IG5hcnJhdGlvbkJlZm9yZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBuYXJyYXRpb25BZnRlckVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBkcm9wU2xvdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBmZWVkYmFja0JhckVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZWFkb25seSBjbGlwQmluRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IG5leHRCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJlYWRvbmx5IGNvbnRyb2xIaW50RWw6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpbWVsaW5lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIGNvbnN0IHN0YWdlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGltZWxpbmUtc3RhZ2UnKTtcbiAgICB0aGlzLmNhbnZhcyA9IG5ldyBUaW1lbGluZUNhbnZhcyhjYW52YXNFbCwgc3RhZ2VFbCwgKCkgPT4gdGhpcy5hdWRpby5wbGF5U2NydWIoKSk7XG4gICAgdGhpcy5jYW52YXMucHJlbG9hZFN0b3J5Ym9hcmRzKFJFRUxTLm1hcCgocikgPT4gci5zdG9yeWJvYXJkUGF0aCkpO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLm11c3RHZXQoJ3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLmh1ZFJvb3QgPSB0aGlzLm11c3RHZXQoJ2h1ZC1yb290Jyk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheSA9IHRoaXMubXVzdEdldCgnc3VtbWFyeS1vdmVybGF5Jyk7XG4gICAgdGhpcy5yZWVsQmFkZ2VFbCA9IHRoaXMubXVzdEdldCgncmVlbC1iYWRnZScpO1xuICAgIHRoaXMuZG9jVGl0bGVFbCA9IHRoaXMubXVzdEdldCgnZG9jLXRpdGxlJyk7XG4gICAgdGhpcy5zY29yZUVsID0gdGhpcy5tdXN0R2V0KCdodWQtc2NvcmUnKTtcbiAgICB0aGlzLnN0cmVha0VsID0gdGhpcy5tdXN0R2V0KCdodWQtc3RyZWFrJyk7XG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5tdXN0R2V0KCdtdXRlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMubmFycmF0aW9uQmVmb3JlRWwgPSB0aGlzLm11c3RHZXQoJ25hcnJhdGlvbi1iZWZvcmUnKTtcbiAgICB0aGlzLm5hcnJhdGlvbkFmdGVyRWwgPSB0aGlzLm11c3RHZXQoJ25hcnJhdGlvbi1hZnRlcicpO1xuICAgIHRoaXMuZHJvcFNsb3RFbCA9IHRoaXMubXVzdEdldCgndmVyYi1kcm9wLXNsb3QnKTtcbiAgICB0aGlzLmZlZWRiYWNrQmFyRWwgPSB0aGlzLm11c3RHZXQoJ2ZlZWRiYWNrLWJhcicpO1xuICAgIHRoaXMuY2xpcEJpbkVsID0gdGhpcy5tdXN0R2V0KCdjbGlwLWJpbicpO1xuICAgIHRoaXMubmV4dEJ0biA9IHRoaXMubXVzdEdldCgnbmV4dC1yZWVsLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuY29udHJvbEhpbnRFbCA9IHRoaXMubXVzdEdldCgnY29udHJvbC1oaW50Jyk7XG5cbiAgICB0aGlzLmJpbmRVSSgpO1xuICAgIHRoaXMudXBkYXRlRGV2aWNlQ29weSgpO1xuICAgIHRoaXMuc3luY011dGVCdXR0b24oKTtcbiAgICB0aGlzLmV4cG9zZVdpbmRvd0dhbWUoKTtcblxuICAgIHZvaWQgdGhpcy5hdWRpby5pbml0KCk7XG4gICAgdm9pZCB0aGlzLmh5ZHJhdGVQcm9ncmVzcygpO1xuXG4gICAgdGhpcy5jYW52YXMuc2V0VGl0bGVNb2RlKHRydWUpO1xuICAgIHRoaXMubGFzdEZyYW1lVGltZSA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfVxuXG4gIHByaXZhdGUgbXVzdEdldChpZDogc3RyaW5nKTogSFRNTEVsZW1lbnQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICAgIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyBET00gZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gZWw7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVQcm9ncmVzcygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlZFByb2dyZXNzPihTVE9SQUdFX0tFWSwgeyBiZXN0U2NvcmU6IDAsIGJlc3RTdHJlYWs6IDAgfSk7XG4gICAgdGhpcy5iZXN0U2NvcmUgPSBNYXRoLm1heCgwLCBOdW1iZXIoc2F2ZWQuYmVzdFNjb3JlKSB8fCAwKTtcbiAgICB0aGlzLmJlc3RTdHJlYWsgPSBNYXRoLm1heCgwLCBOdW1iZXIoc2F2ZWQuYmVzdFN0cmVhaykgfHwgMCk7XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RQcm9ncmVzcygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuYmVzdFNjb3JlKSB0aGlzLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgaWYgKHRoaXMuc3RyZWFrID4gdGhpcy5iZXN0U3RyZWFrKSB0aGlzLmJlc3RTdHJlYWsgPSB0aGlzLnN0cmVhaztcbiAgICB2b2lkIHNhdmVTdGF0ZTxTYXZlZFByb2dyZXNzPihTVE9SQUdFX0tFWSwge1xuICAgICAgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlRGV2aWNlQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICB0aGlzLmNvbnRyb2xIaW50RWwudGV4dENvbnRlbnQgPSBpc0NvYXJzZVxuICAgICAgPyAnVGFwIG9yIGRyYWcgYSB2ZXJiIGNsaXAgaW50byB0aGUgbmFycmF0aW9uIHNsb3QgXHUwMEI3IERyYWcgdGltZWxpbmUgdG8gc2NydWInXG4gICAgICA6ICdDbGljayBvciBkcmFnIGEgdmVyYiBjbGlwIChvciBwcmVzcyAxXHUyMDEzNCkgXHUwMEI3IERyYWcgdGltZWxpbmUgdG8gc2NydWInO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kVUkoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSB0aGlzLm11c3RHZXQoJ3N0YXJ0LWJ0bicpO1xuICAgIGNvbnN0IHN0YXJ0SGFuZGxlciA9ICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfTtcbiAgICBzdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN0YXJ0SGFuZGxlcik7XG5cbiAgICBjb25zdCByZXBsYXlCdG4gPSB0aGlzLm11c3RHZXQoJ3JlcGxheS1idG4nKTtcbiAgICByZXBsYXlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jTXV0ZUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5uZXh0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hZHZhbmNlUmVlbCgpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHtcbiAgICAgIHRoaXMuY2FudmFzLnJlc2l6ZSgpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBpZiAodGhpcy5sb2NrZWQgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hZHZhbmNlUmVlbCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICghdGhpcy5sb2NrZWQgJiYgWycxJywgJzInLCAnMycsICc0J10uaW5jbHVkZXMoZS5rZXkpKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihlLmtleSkgLSAxO1xuICAgICAgICB0aGlzLnNlbGVjdENob2ljZUJ5SW5kZXgoaWR4KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY011dGVCdXR0b24oKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdBVURJTyBPRkYnIDogJ0FVRElPIE9OJztcbiAgICB0aGlzLm11dGVCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnaXMtbXV0ZWQnLCBtdXRlZCk7XG4gICAgdGhpcy5tdXRlQnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgU3RyaW5nKG11dGVkKSk7XG4gIH1cblxuICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhckF1dG9BZHZhbmNlKCk7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNuYXAoKTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucmVlbEluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5yZXN1bHRzID0gW107XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdpcy1oaWRkZW4nKTtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2lzLWhpZGRlbicpO1xuICAgIHRoaXMuaHVkUm9vdC5jbGFzc0xpc3QucmVtb3ZlKCdpcy1oaWRkZW4nKTtcblxuICAgIHRoaXMuY2FudmFzLnNldFRpdGxlTW9kZShmYWxzZSk7XG4gICAgdGhpcy5jYW52YXMucmVzaXplKCk7XG4gICAgdGhpcy5sb2FkUmVlbCgwKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZFJlZWwoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJBdXRvQWR2YW5jZSgpO1xuICAgIHRoaXMucmVlbEluZGV4ID0gaW5kZXg7XG4gICAgdGhpcy5hdHRlbXB0c09uUmVlbCA9IDA7XG4gICAgdGhpcy5sb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkQ2hvaWNlSWQgPSBudWxsO1xuXG4gICAgY29uc3QgcmVlbCA9IFJFRUxTW2luZGV4XTtcbiAgICB0aGlzLmNhbnZhcy5zZXRSZWVsKHJlZWwpO1xuXG4gICAgdGhpcy5yZWVsQmFkZ2VFbC50ZXh0Q29udGVudCA9IGBSRUVMICR7aW5kZXggKyAxfSAvICR7UkVFTFMubGVuZ3RofWA7XG4gICAgdGhpcy5kb2NUaXRsZUVsLnRleHRDb250ZW50ID0gcmVlbC5kb2N1bWVudGFyeVRpdGxlO1xuICAgIHRoaXMudXBkYXRlU2NvcmVIdWQoKTtcblxuICAgIHRoaXMubmFycmF0aW9uQmVmb3JlRWwudGV4dENvbnRlbnQgPSByZWVsLmJlZm9yZUJsYW5rO1xuICAgIHRoaXMubmFycmF0aW9uQWZ0ZXJFbC50ZXh0Q29udGVudCA9IHJlZWwuYWZ0ZXJCbGFuaztcblxuICAgIHRoaXMuZHJvcFNsb3RFbC50ZXh0Q29udGVudCA9ICdEUk9QIFZFUkIgQ0xJUCc7XG4gICAgdGhpcy5kcm9wU2xvdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2lzLWxvY2tlZCcsICdpcy13cm9uZycsICdpcy1ob3ZlcicpO1xuICAgIHRoaXMubmV4dEJ0bi5jbGFzc0xpc3QuYWRkKCdpcy1oaWRkZW4nKTtcblxuICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAnbmV1dHJhbCcsXG4gICAgICAnSW5zcGVjdCB0aGUgdGltZWxpbmUgZ2VvbWV0cnkgYWJvdmUsIHRoZW4gc25hcCB0aGUgbWF0Y2hpbmcgdmVyYiB0ZW5zZSBpbnRvIHRoZSBzY3JpcHQuJ1xuICAgICk7XG5cbiAgICB0aGlzLnJlbmRlckNsaXBCaW4ocmVlbC5jaG9pY2VzKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ2xpcEJpbihjaG9pY2VzOiBWZXJiQ2hvaWNlW10pOiB2b2lkIHtcbiAgICB0aGlzLmNsaXBCaW5FbC5pbm5lckhUTUwgPSAnJztcbiAgICBjaG9pY2VzLmZvckVhY2goKGNob2ljZSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3ZlcmItY2xpcCc7XG4gICAgICBidG4uZGF0YXNldC5jaG9pY2VJZCA9IGNob2ljZS5pZDtcbiAgICAgIGJ0bi5kYXRhc2V0LmNob2ljZUluZGV4ID0gU3RyaW5nKGlkeCk7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cImNsaXAta2V5XCI+JHtpZHggKyAxfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJjbGlwLXBhcnRzXCI+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJjbGlwLWF1eFwiPiR7Y2hvaWNlLmF1eGlsaWFyeX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJjbGlwLXZlcmJcIj4ke2Nob2ljZS5wYXJ0aWNpcGxlfTwvc3Bhbj5cbiAgICAgICAgPC9zcGFuPlxuICAgICAgYDtcblxuICAgICAgLy8gVW5pZmllZCBQb2ludGVyIERyYWcgKyBDbGljay10by1TbmFwXG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgICBpZiAodGhpcy5sb2NrZWQgfHwgYnRuLmRpc2FibGVkKSByZXR1cm47XG4gICAgICAgIGlmIChlLmJ1dHRvbiAhPT0gMCAmJiBlLnBvaW50ZXJUeXBlID09PSAnbW91c2UnKSByZXR1cm47XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5iZWdpbkRyYWcoY2hvaWNlLCBidG4sIGUpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuY2xpcEJpbkVsLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJlZ2luRHJhZyhjaG9pY2U6IFZlcmJDaG9pY2UsIHNvdXJjZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQsIHN0YXJ0RXZlbnQ6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmRyYWdDaG9pY2UgPSBjaG9pY2U7XG4gICAgdGhpcy5kcmFnU3RhcnRYID0gc3RhcnRFdmVudC5jbGllbnRYO1xuICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IHN0YXJ0RXZlbnQuY2xpZW50WTtcbiAgICB0aGlzLmRyYWdNb3ZlZCA9IGZhbHNlO1xuXG4gICAgY29uc3Qgb25Nb3ZlID0gKGU6IFBvaW50ZXJFdmVudCkgPT4ge1xuICAgICAgY29uc3QgZHggPSBlLmNsaWVudFggLSB0aGlzLmRyYWdTdGFydFg7XG4gICAgICBjb25zdCBkeSA9IGUuY2xpZW50WSAtIHRoaXMuZHJhZ1N0YXJ0WTtcbiAgICAgIGlmICghdGhpcy5kcmFnTW92ZWQgJiYgTWF0aC5oeXBvdChkeCwgZHkpID4gOCkge1xuICAgICAgICB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNuYXAoKTtcbiAgICAgICAgc291cmNlQnRuLmNsYXNzTGlzdC5hZGQoJ2lzLWRyYWdnaW5nJyk7XG4gICAgICAgIHRoaXMuY3JlYXRlRHJhZ0dob3N0KGNob2ljZSwgZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuZHJhZ01vdmVkICYmIHRoaXMuZHJhZ0dob3N0KSB7XG4gICAgICAgIHRoaXMuZHJhZ0dob3N0LnN0eWxlLnRyYW5zZm9ybSA9IGB0cmFuc2xhdGUoJHtlLmNsaWVudFh9cHgsICR7ZS5jbGllbnRZfXB4KSB0cmFuc2xhdGUoLTUwJSwgLTUwJSkgc2NhbGUoMS4wNClgO1xuICAgICAgICBjb25zdCBvdmVyID0gdGhpcy5pc092ZXJEcm9wVGFyZ2V0KGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgICAgdGhpcy5kcm9wU2xvdEVsLmNsYXNzTGlzdC50b2dnbGUoJ2lzLWhvdmVyJywgb3Zlcik7XG4gICAgICB9XG4gICAgfTtcblxuICAgIGNvbnN0IG9uVXAgPSAoZTogUG9pbnRlckV2ZW50KSA9PiB7XG4gICAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCBvbk1vdmUpO1xuICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIG9uVXApO1xuICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCBvblVwKTtcblxuICAgICAgc291cmNlQnRuLmNsYXNzTGlzdC5yZW1vdmUoJ2lzLWRyYWdnaW5nJyk7XG4gICAgICB0aGlzLmRyb3BTbG90RWwuY2xhc3NMaXN0LnJlbW92ZSgnaXMtaG92ZXInKTtcbiAgICAgIHRoaXMucmVtb3ZlRHJhZ0dob3N0KCk7XG5cbiAgICAgIGNvbnN0IGFjdGl2ZUNob2ljZSA9IHRoaXMuZHJhZ0Nob2ljZTtcbiAgICAgIHRoaXMuZHJhZ0Nob2ljZSA9IG51bGw7XG4gICAgICBpZiAoIWFjdGl2ZUNob2ljZSB8fCB0aGlzLmxvY2tlZCkgcmV0dXJuO1xuXG4gICAgICAvLyBDbGljay90YXAgKHNtYWxsIG1vdmVtZW50KSBzbmFwcyBkaXJlY3RseTsgZHJhZyBzbmFwcyBpZiBkcm9wcGVkIG9uIHNsb3Qgb3IgbmFycmF0aW9uIGJhclxuICAgICAgaWYgKCF0aGlzLmRyYWdNb3ZlZCB8fCB0aGlzLmlzT3ZlckRyb3BUYXJnZXQoZS5jbGllbnRYLCBlLmNsaWVudFkpKSB7XG4gICAgICAgIHRoaXMuZXZhbHVhdGVDaG9pY2UoYWN0aXZlQ2hvaWNlLCBzb3VyY2VCdG4pO1xuICAgICAgfVxuICAgIH07XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCBvbk1vdmUpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBvblVwKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIG9uVXApO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVEcmFnR2hvc3QoY2hvaWNlOiBWZXJiQ2hvaWNlLCB4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucmVtb3ZlRHJhZ0dob3N0KCk7XG4gICAgY29uc3QgZ2hvc3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBnaG9zdC5jbGFzc05hbWUgPSAnZHJhZy1naG9zdCc7XG4gICAgZ2hvc3QudGV4dENvbnRlbnQgPSBjaG9pY2UubGFiZWw7XG4gICAgZ2hvc3Quc3R5bGUudHJhbnNmb3JtID0gYHRyYW5zbGF0ZSgke3h9cHgsICR7eX1weCkgdHJhbnNsYXRlKC01MCUsIC01MCUpIHNjYWxlKDEuMDQpYDtcbiAgICBkb2N1bWVudC5ib2R5LmFwcGVuZENoaWxkKGdob3N0KTtcbiAgICB0aGlzLmRyYWdHaG9zdCA9IGdob3N0O1xuICB9XG5cbiAgcHJpdmF0ZSByZW1vdmVEcmFnR2hvc3QoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZHJhZ0dob3N0KSB7XG4gICAgICB0aGlzLmRyYWdHaG9zdC5yZW1vdmUoKTtcbiAgICAgIHRoaXMuZHJhZ0dob3N0ID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGlzT3ZlckRyb3BUYXJnZXQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBzbG90UmVjdCA9IHRoaXMuZHJvcFNsb3RFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICBjb25zdCBwYWQgPSA0MjtcbiAgICByZXR1cm4gKFxuICAgICAgeCA+PSBzbG90UmVjdC5sZWZ0IC0gcGFkICYmXG4gICAgICB4IDw9IHNsb3RSZWN0LnJpZ2h0ICsgcGFkICYmXG4gICAgICB5ID49IHNsb3RSZWN0LnRvcCAtIHBhZCAmJlxuICAgICAgeSA8PSBzbG90UmVjdC5ib3R0b20gKyBwYWRcbiAgICApO1xuICB9XG5cbiAgc2VsZWN0Q2hvaWNlQnlJbmRleChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5sb2NrZWQpIHJldHVybjtcbiAgICBjb25zdCByZWVsID0gUkVFTFNbdGhpcy5yZWVsSW5kZXhdO1xuICAgIGNvbnN0IGNob2ljZSA9IHJlZWw/LmNob2ljZXNbaW5kZXhdO1xuICAgIGlmICghY2hvaWNlKSByZXR1cm47XG4gICAgY29uc3QgYnRuID0gdGhpcy5jbGlwQmluRWwucXVlcnlTZWxlY3RvcjxIVE1MQnV0dG9uRWxlbWVudD4oYGJ1dHRvbltkYXRhLWNob2ljZS1pbmRleD1cIiR7aW5kZXh9XCJdYCk7XG4gICAgaWYgKGJ0biAmJiAhYnRuLmRpc2FibGVkKSB7XG4gICAgICB0aGlzLmV2YWx1YXRlQ2hvaWNlKGNob2ljZSwgYnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlQ2hvaWNlKGNob2ljZTogVmVyYkNob2ljZSwgYnRuOiBIVE1MQnV0dG9uRWxlbWVudCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHJlZWwgPSBSRUVMU1t0aGlzLnJlZWxJbmRleF07XG4gICAgdGhpcy5hdHRlbXB0c09uUmVlbCArPSAxO1xuICAgIHRoaXMuc2VsZWN0ZWRDaG9pY2VJZCA9IGNob2ljZS5pZDtcblxuICAgIGlmIChjaG9pY2UuaXNDb3JyZWN0KSB7XG4gICAgICB0aGlzLmxvY2tlZCA9IHRydWU7XG4gICAgICBjb25zdCBmaXJzdFRyeSA9IHRoaXMuYXR0ZW1wdHNPblJlZWwgPT09IDE7XG4gICAgICB0aGlzLnN0cmVhayA9IGZpcnN0VHJ5ID8gdGhpcy5zdHJlYWsgKyAxIDogMTtcbiAgICAgIGNvbnN0IHBvaW50cyA9IE1hdGgubWF4KDUwLCAxMDAgLSAodGhpcy5hdHRlbXB0c09uUmVlbCAtIDEpICogMjApICsgTWF0aC5taW4odGhpcy5zdHJlYWsgLSAxLCA1KSAqIDE1O1xuICAgICAgdGhpcy5zY29yZSArPSBwb2ludHM7XG4gICAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuICAgICAgdGhpcy51cGRhdGVTY29yZUh1ZCgpO1xuXG4gICAgICB0aGlzLnJlc3VsdHMucHVzaCh7XG4gICAgICAgIHJlZWxJZDogcmVlbC5pZCxcbiAgICAgICAgdGVuc2VMYWJlbDogcmVlbC50ZW5zZUxhYmVsLFxuICAgICAgICBhc3BlY3Q6IHJlZWwuYXNwZWN0LFxuICAgICAgICBhdHRlbXB0czogdGhpcy5hdHRlbXB0c09uUmVlbCxcbiAgICAgICAgcG9pbnRzRWFybmVkOiBwb2ludHMsXG4gICAgICAgIGZpcnN0VHJ5LFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuZHJvcFNsb3RFbC50ZXh0Q29udGVudCA9IGNob2ljZS5sYWJlbDtcbiAgICAgIHRoaXMuZHJvcFNsb3RFbC5jbGFzc0xpc3QucmVtb3ZlKCdpcy13cm9uZycpO1xuICAgICAgdGhpcy5kcm9wU2xvdEVsLmNsYXNzTGlzdC5hZGQoJ2lzLWxvY2tlZCcpO1xuXG4gICAgICBidG4uY2xhc3NMaXN0LmFkZCgnaXMtY29ycmVjdCcpO1xuICAgICAgdGhpcy5jbGlwQmluRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy52ZXJiLWNsaXAnKS5mb3JFYWNoKChiKSA9PiB7XG4gICAgICAgIGIuZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheUxvY2soKTtcbiAgICAgIHRoaXMuY2FudmFzLnRyaWdnZXJMb2NrU3VjY2VzcygpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxOCk7XG5cbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soJ3N1Y2Nlc3MnLCBgJHtyZWVsLnN1Y2Nlc3NOb3RlfSAoKyR7cG9pbnRzfSBwdHMpYCk7XG4gICAgICB0aGlzLm5leHRCdG4udGV4dENvbnRlbnQgPSB0aGlzLnJlZWxJbmRleCA9PT0gUkVFTFMubGVuZ3RoIC0gMSA/ICdWSUVXIFdSQVAtVVAgXHUyNUI2JyA6ICdORVhUIFJFRUwgXHUyNUI2JztcbiAgICAgIHRoaXMubmV4dEJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdpcy1oaWRkZW4nKTtcblxuICAgICAgLy8gQXV0by1hZHZhbmNlIGNsZWFubHkgYWZ0ZXIgMi40cyBzbyBmbG93IGZlZWxzIHNtb290aCwgb3IgY2xpY2sgTmV4dCBpbW1lZGlhdGVseVxuICAgICAgdGhpcy5hdXRvQWR2YW5jZVRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICB0aGlzLmFkdmFuY2VSZWVsKCk7XG4gICAgICB9LCAyNDAwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy51cGRhdGVTY29yZUh1ZCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QnV6eigpO1xuICAgICAgdGhpcy5jYW52YXMudHJpZ2dlcldyb25nUHVsc2UoKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oWzEyLCAzNSwgMTJdKTtcblxuICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2lzLXdyb25nLXBpY2tlZCcpO1xuICAgICAgYnRuLmRpc2FibGVkID0gdHJ1ZTtcblxuICAgICAgdGhpcy5kcm9wU2xvdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2lzLXdyb25nJyk7XG4gICAgICB2b2lkIHRoaXMuZHJvcFNsb3RFbC5vZmZzZXRXaWR0aDsgLy8gcmVzdGFydCBzaGFrZSBhbmltYXRpb25cbiAgICAgIHRoaXMuZHJvcFNsb3RFbC5jbGFzc0xpc3QuYWRkKCdpcy13cm9uZycpO1xuXG4gICAgICB0aGlzLnNldEZlZWRiYWNrKCdoaW50JywgYE5vdCBxdWl0ZSAoXCIke2Nob2ljZS5sYWJlbH1cIiBpcyAke2Nob2ljZS50ZW5zZVRhZ30pLiAke3JlZWwuZ2VvbWV0cnlIaW50fWApO1xuICAgIH1cbiAgfVxuXG4gIGFkdmFuY2VSZWVsKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJBdXRvQWR2YW5jZSgpO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMucmVlbEluZGV4ICsgMSA8IFJFRUxTLmxlbmd0aCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U25hcCgpO1xuICAgICAgdGhpcy5sb2FkUmVlbCh0aGlzLnJlZWxJbmRleCArIDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNob3dTdW1tYXJ5KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93U3VtbWFyeSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5wZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDb21wbGV0ZSgpO1xuXG4gICAgdGhpcy5odWRSb290LmNsYXNzTGlzdC5hZGQoJ2lzLWhpZGRlbicpO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaXMtaGlkZGVuJyk7XG5cbiAgICBjb25zdCBmaXJzdFRyeUNvdW50ID0gdGhpcy5yZXN1bHRzLmZpbHRlcigocikgPT4gci5maXJzdFRyeSkubGVuZ3RoO1xuICAgIGNvbnN0IGFjY3VyYWN5ID0gUkVFTFMubGVuZ3RoID4gMCA/IE1hdGgucm91bmQoKGZpcnN0VHJ5Q291bnQgLyBSRUVMUy5sZW5ndGgpICogMTAwKSA6IDEwMDtcbiAgICBjb25zdCBwcm9nRmlyc3QgPSB0aGlzLnJlc3VsdHMuZmlsdGVyKChyKSA9PiByLmFzcGVjdCA9PT0gJ3Byb2dyZXNzaXZlJyAmJiByLmZpcnN0VHJ5KS5sZW5ndGg7XG4gICAgY29uc3QgcHJvZ1RvdGFsID0gUkVFTFMuZmlsdGVyKChyKSA9PiByLmFzcGVjdCA9PT0gJ3Byb2dyZXNzaXZlJykubGVuZ3RoO1xuICAgIGNvbnN0IHBlcmZGaXJzdCA9IHRoaXMucmVzdWx0cy5maWx0ZXIoKHIpID0+IHIuYXNwZWN0ID09PSAncGVyZmVjdCcgJiYgci5maXJzdFRyeSkubGVuZ3RoO1xuICAgIGNvbnN0IHBlcmZUb3RhbCA9IFJFRUxTLmZpbHRlcigocikgPT4gci5hc3BlY3QgPT09ICdwZXJmZWN0JykubGVuZ3RoO1xuXG4gICAgdGhpcy5tdXN0R2V0KCdzdW0tc2NvcmUnKS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICB0aGlzLm11c3RHZXQoJ3N1bS1iZXN0JykudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5iZXN0U2NvcmUpO1xuICAgIHRoaXMubXVzdEdldCgnc3VtLWFjY3VyYWN5JykudGV4dENvbnRlbnQgPSBgJHthY2N1cmFjeX0lYDtcbiAgICB0aGlzLm11c3RHZXQoJ3N1bS1zdHJlYWsnKS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLmJlc3RTdHJlYWspO1xuICAgIHRoaXMubXVzdEdldCgnc3VtLXByb2cnKS50ZXh0Q29udGVudCA9IGAke3Byb2dGaXJzdH0gLyAke3Byb2dUb3RhbH0gZmlyc3QtdHJ5YDtcbiAgICB0aGlzLm11c3RHZXQoJ3N1bS1wZXJmJykudGV4dENvbnRlbnQgPSBgJHtwZXJmRmlyc3R9IC8gJHtwZXJmVG90YWx9IGZpcnN0LXRyeWA7XG4gIH1cblxuICBwcml2YXRlIHNldEZlZWRiYWNrKGtpbmQ6ICduZXV0cmFsJyB8ICdoaW50JyB8ICdzdWNjZXNzJywgdGV4dDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja0JhckVsLnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLmZlZWRiYWNrQmFyRWwuY2xhc3NMaXN0LnJlbW92ZSgnaXMtbmV1dHJhbCcsICdpcy1oaW50JywgJ2lzLXN1Y2Nlc3MnKTtcbiAgICB0aGlzLmZlZWRiYWNrQmFyRWwuY2xhc3NMaXN0LmFkZChgaXMtJHtraW5kfWApO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTY29yZUh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlRWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgdGhpcy5zdHJlYWtFbC50ZXh0Q29udGVudCA9IGAke3RoaXMuc3RyZWFrfXhgO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckF1dG9BZHZhbmNlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmF1dG9BZHZhbmNlVGltZXIgIT09IG51bGwpIHtcbiAgICAgIGNsZWFyVGltZW91dCh0aGlzLmF1dG9BZHZhbmNlVGltZXIpO1xuICAgICAgdGhpcy5hdXRvQWR2YW5jZVRpbWVyID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxvb3AgPSAobm93OiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKChub3cgLSB0aGlzLmxhc3RGcmFtZVRpbWUpIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5sYXN0RnJhbWVUaW1lID0gbm93O1xuXG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5jYW52YXMudXBkYXRlKGR0KTtcbiAgICB9XG4gICAgdGhpcy5jYW52YXMucmVuZGVyKCk7XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9O1xuXG4gIHByaXZhdGUgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgYmVzdFN0cmVhazogdGhpcy5iZXN0U3RyZWFrLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICByZWVsSW5kZXg6IHRoaXMucmVlbEluZGV4LFxuICAgICAgdG90YWxSZWVsczogUkVFTFMubGVuZ3RoLFxuICAgICAgbG9ja2VkOiB0aGlzLmxvY2tlZCxcbiAgICAgIGF0dGVtcHRzT25SZWVsOiB0aGlzLmF0dGVtcHRzT25SZWVsLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHBsYXloZWFkOiBOdW1iZXIodGhpcy5jYW52YXMuZ2V0UGxheWhlYWQoKS50b0ZpeGVkKDMpKSxcbiAgICAgICAgc2VsZWN0ZWRDaG9pY2U6IHRoaXMuc2VsZWN0ZWRDaG9pY2VJZCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlV2luZG93R2FtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5jYW52YXMudXBkYXRlKGR0KTtcbiAgICAgICAgfVxuICAgICAgICBzZWxmLmNhbnZhcy5yZW5kZXIoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKSB7XG4gICAgICAgIHNlbGYuc3RhcnRHYW1lKCk7XG4gICAgICB9LFxuICAgICAgc2VsZWN0Q2hvaWNlKGluZGV4OiBudW1iZXIpIHtcbiAgICAgICAgc2VsZi5zZWxlY3RDaG9pY2VCeUluZGV4KGluZGV4KTtcbiAgICAgIH0sXG4gICAgICBuZXh0UmVlbCgpIHtcbiAgICAgICAgc2VsZi5hZHZhbmNlUmVlbCgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIHByb2NlZWQgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzXG4gICAgfVxuICB9XG4gIG5ldyBTeW5jQ3V0R2FtZSgpO1xufVxuXG52b2lkIGJvb3QoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFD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USxtQkFBc0M7QUFDNUMsYUFBTztBQUFBLFFBQ0wsUUFBUSxLQUFLO0FBQUEsUUFDYixPQUFPLEtBQUs7QUFBQSxRQUNaLFdBQVcsS0FBSztBQUFBLFFBQ2hCLFFBQVEsS0FBSztBQUFBLFFBQ2IsWUFBWSxLQUFLO0FBQUEsUUFDakIsT0FBTztBQUFBLFFBQ1AsV0FBVyxLQUFLO0FBQUEsUUFDaEIsWUFBWSxNQUFNO0FBQUEsUUFDbEIsUUFBUSxLQUFLO0FBQUEsUUFDYixnQkFBZ0IsS0FBSztBQUFBLFFBQ3JCLE9BQU8sS0FBSyxNQUFNLFFBQVE7QUFBQSxRQUMxQixRQUFRO0FBQUEsVUFDTixVQUFVLE9BQU8sS0FBSyxPQUFPLFlBQVksRUFBRSxRQUFRLENBQUMsQ0FBQztBQUFBLFVBQ3JELGdCQUFnQixLQUFLO0FBQUEsUUFDdkI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsbUJBQXlCO0FBQy9CLFlBQU0sT0FBTztBQUNiLGFBQU8sT0FBTztBQUFBLFFBQ1osSUFBSSxRQUFRO0FBQ1YsaUJBQU8sS0FBSyxpQkFBaUI7QUFBQSxRQUMvQjtBQUFBLFFBQ0EsSUFBSSxTQUFpQjtBQUNuQixnQkFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxnQkFBTSxLQUFLLFVBQVU7QUFDckIsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGlCQUFLLE9BQU8sT0FBTyxFQUFFO0FBQUEsVUFDdkI7QUFDQSxlQUFLLE9BQU8sT0FBTztBQUFBLFFBQ3JCO0FBQUEsUUFDQSxRQUFRO0FBQ04sZUFBSyxTQUFTO0FBQUEsUUFDaEI7QUFBQSxRQUNBLFNBQVM7QUFDUCxlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsWUFBWTtBQUNWLGVBQUssVUFBVTtBQUFBLFFBQ2pCO0FBQUEsUUFDQSxhQUFhLE9BQWU7QUFDMUIsZUFBSyxvQkFBb0IsS0FBSztBQUFBLFFBQ2hDO0FBQUEsUUFDQSxXQUFXO0FBQ1QsZUFBSyxZQUFZO0FBQUEsUUFDbkI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxPQUFzQjtBQUNuQyxRQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxVQUFJO0FBQ0YsY0FBTSxTQUFTLE1BQU07QUFBQSxNQUN2QixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxRQUFJLFlBQVk7QUFBQSxFQUNsQjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFtdCn0K
