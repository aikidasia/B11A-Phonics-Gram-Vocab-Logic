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

  // src/audioManager.ts
  var StudioAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.24,
        sfxVolume: 0.72,
        muteStorageKey: "cut_to_perspective_muted",
        defaultSfxMinGapMs: 32
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/studio_bgm.mp3",
        typewriter: "assets/audio/typewriter.wav",
        cam_switch: "assets/audio/cam_switch.wav",
        clue_pop: "assets/audio/clue_pop.wav",
        stamp_win: "assets/audio/stamp_win.wav",
        wrong_soft: "assets/audio/wrong_soft.wav",
        hint_glow: "assets/audio/hint_glow.wav",
        clapper: "assets/audio/clapper.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 600 });
      }
    }
    playTypewriter() {
      this.audio.playSfx("typewriter", { volume: 0.24, rate: 0.95, jitter: 0.14, minGapMs: 48 });
    }
    playCamSwitch() {
      this.audio.playSfx("cam_switch", { volume: 0.65, rate: 1, jitter: 0.05 });
    }
    playCluePop() {
      this.audio.playSfx("clue_pop", { volume: 0.72, rate: 1.02, jitter: 0.08 });
    }
    playStampWin() {
      this.audio.playSfx("stamp_win", { volume: 0.85, rate: 1 });
    }
    playWrongSoft() {
      this.audio.playSfx("wrong_soft", { volume: 0.65, rate: 1 });
    }
    playHintGlow() {
      this.audio.playSfx("hint_glow", { volume: 0.65, rate: 1 });
    }
    playClapper() {
      this.audio.playSfx("clapper", { volume: 0.7, rate: 1 });
    }
    toggleMute() {
      this.audio.unlock();
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenesData.ts
  var POV_MODES = [
    {
      id: "first",
      camCode: "CAM 1",
      shortName: "First-Person",
      fullName: "First-Person POV",
      pronounTag: "I / We / My",
      cameraLabel: "EYE-LEVEL POV",
      lensSpec: "24mm EYE CAM",
      accentColor: "#38bdf8"
    },
    {
      id: "second",
      camCode: "CAM 2",
      shortName: "Second-Person",
      fullName: "Second-Person POV",
      pronounTag: "You / Your",
      cameraLabel: "DIRECT ADDRESS",
      lensSpec: "35mm STAGE CAM",
      accentColor: "#f472b6"
    },
    {
      id: "third_limited",
      camCode: "CAM 3",
      shortName: "3rd Limited",
      fullName: "Third-Person Limited",
      pronounTag: "He/She \u2022 1 Mind",
      cameraLabel: "SHOULDER CAM",
      lensSpec: "50mm OTS CAM",
      accentColor: "#fbbf24"
    },
    {
      id: "third_omniscient",
      camCode: "CAM 4",
      shortName: "3rd Omniscient",
      fullName: "Third-Person Omniscient",
      pronounTag: "They \u2022 All Minds",
      cameraLabel: "OVERHEAD DRONE",
      lensSpec: "14mm DRONE CAM",
      accentColor: "#34d399"
    }
  ];
  var POV_MAP = {
    first: POV_MODES[0],
    second: POV_MODES[1],
    third_limited: POV_MODES[2],
    third_omniscient: POV_MODES[3]
  };
  var SCENE_TAKES = [
    {
      id: "take_01",
      takeNumber: 1,
      title: "The Treehouse Map",
      locationSlug: "INT. OAK TREEHOUSE \u2014 DAY",
      correctPov: "first",
      segments: [
        { text: "I", clue: { id: "p1", kind: "pronoun", label: "I" } },
        { text: " unrolled the crinkled map across " },
        { text: "my", clue: { id: "p2", kind: "pronoun", label: "my" } },
        { text: " knees and clicked on the brass flashlight. " },
        { text: "I hoped this clue would finally lead us to the secret latch", clue: { id: "t1", kind: "thought", label: "I hoped..." } },
        { text: '. "Come look," ' },
        { text: "I", clue: { id: "p3", kind: "pronoun", label: "I" } },
        { text: " whispered, before " },
        { text: "we", clue: { id: "p4", kind: "pronoun", label: "we" } },
        { text: " lifted the loose floorboard together." }
      ],
      successNote: `Spot on! Pronouns like "I", "my", and "we" put the camera right inside the narrator's own eyes.`,
      hintTip: 'Look at who is telling the story\u2014do you spot "I", "my", or "we" outside the quotation marks?',
      wrongNotes: {
        first: "",
        second: `Check the pronouns! The narrator isn't talking to "you"\u2014they are telling their own story using "I" and "we".`,
        third_limited: 'Not quite! Third-person uses "he", "she", or "they". Here, the narrator says "I" and "my".',
        third_omniscient: 'Look closely at the pronouns\u2014the narrator is inside the scene saying "I" and "we", not floating above everyone.'
      }
    },
    {
      id: "take_02",
      takeNumber: 2,
      title: "Curtain Call",
      locationSlug: "INT. SCHOOL THEATER \u2014 NIGHT",
      correctPov: "second",
      segments: [
        { text: "You", clue: { id: "p1", kind: "pronoun", label: "You" } },
        { text: " step into the warm golden spotlight and look out at the quiet rows of seats. " },
        { text: "Your", clue: { id: "p2", kind: "pronoun", label: "Your" } },
        { text: " script trembles slightly in " },
        { text: "your", clue: { id: "p3", kind: "pronoun", label: "your" } },
        { text: " hands. " },
        { text: "You remind yourself to breathe and smile at the crowd", clue: { id: "t1", kind: "thought", label: "You remind yourself..." } },
        { text: " before speaking the very first line." }
      ],
      successNote: 'Brilliant cut! "You" and "your" pull the audience straight into the story\u2014classic Second-Person POV!',
      hintTip: 'Notice how the narrator speaks directly to the reader using "you" and "your".',
      wrongNotes: {
        first: `Check who is acting in the scene\u2014the narrator doesn't say "I". They are talking straight to "you"!`,
        second: "",
        third_limited: 'Look at the pronouns! Instead of "he" or "she", the narrator puts "you" in the spotlight.',
        third_omniscient: 'Almost! An omniscient narrator uses "he/she/they". Here the script speaks directly to "you".'
      }
    },
    {
      id: "take_03",
      takeNumber: 3,
      title: "The Missing Sketchbook",
      locationSlug: "INT. SCHOOL HALLWAY \u2014 MORNING",
      correctPov: "third_limited",
      segments: [
        { text: "Maya checked " },
        { text: "her", clue: { id: "p1", kind: "pronoun", label: "her" } },
        { text: " locker a third time. " },
        { text: "She worried her comic sketchbook was gone for good", clue: { id: "t1", kind: "thought", label: "Maya worried..." } },
        { text: ". Down the hall, Leo leaned against the wall with a blank face. " },
        { text: "Maya couldn't tell what he was thinking", clue: { id: "t2", kind: "thought", label: "Only Maya's view" } },
        { text: ", so " },
        { text: "she", clue: { id: "p2", kind: "pronoun", label: "she" } },
        { text: " hurried toward the art room alone." }
      ],
      successNote: `Clean shoulder cam! We use "she/her" and ONLY hear Maya's thoughts\u2014Leo's mind stays a mystery.`,
      hintTip: `Notice the third-person pronouns ("she/her"). Whose thoughts can we read\u2014just Maya's, or Leo's too?`,
      wrongNotes: {
        first: 'Check the pronouns! The narrator says "Maya" and "she", never "I" or "we".',
        second: 'Look at the pronouns\u2014there is no "you" here. We are watching Maya from outside.',
        third_limited: "",
        third_omniscient: "So close! We know Maya's worries, but we do NOT know what Leo is thinking\u2014so the camera is Limited to one mind."
      }
    },
    {
      id: "take_04",
      takeNumber: 4,
      title: "Science Fair Rivals",
      locationSlug: "INT. GYMNASIUM \u2014 AFTERNOON",
      correctPov: "third_omniscient",
      segments: [
        { text: "Sam adjusted " },
        { text: "his", clue: { id: "p1", kind: "pronoun", label: "his" } },
        { text: " volcano model, " },
        { text: "secretly wishing it wouldn't fizzle out in front of the judges", clue: { id: "t1", kind: "thought", label: "Sam's secret wish" } },
        { text: ". Two tables over, Priya smiled calmly, though " },
        { text: "she silently hoped her solar robot would finally spin", clue: { id: "t2", kind: "thought", label: "Priya's silent hope" } },
        { text: ". Neither of " },
        { text: "them", clue: { id: "p2", kind: "pronoun", label: "them" } },
        { text: " knew the judges were already impressed by both." }
      ],
      successNote: "Overhead drone locked! The narrator floats above the gym and knows BOTH Sam's and Priya's secret thoughts.",
      hintTip: "Count how many characters' secret thoughts the narrator reveals\u2014one mind or multiple minds?",
      wrongNotes: {
        first: 'Check the pronouns! The narrator uses "his", "she", and "them"\u2014never "I" or "we".',
        second: `There's no "you" in this excerpt\u2014the narrator is watching Sam and Priya from above.`,
        third_limited: "Look closely at the thought clues! The narrator knows Sam's secret wish AND Priya's silent hope\u2014that's ALL-knowing!",
        third_omniscient: ""
      }
    },
    {
      id: "take_05",
      takeNumber: 5,
      title: "Midnight Campfire",
      locationSlug: "EXT. PINEWOODS CAMP \u2014 NIGHT",
      correctPov: "first",
      segments: [
        { text: "Sparks drifted up into the dark pines as " },
        { text: "we", clue: { id: "p1", kind: "pronoun", label: "we" } },
        { text: " toasted marshmallows. When a twig snapped behind " },
        { text: "our", clue: { id: "p2", kind: "pronoun", label: "our" } },
        { text: " tent, " },
        { text: "I felt my heart thump like a snare drum", clue: { id: "t1", kind: "thought", label: "I felt my heart..." } },
        { text: ". Then a tiny raccoon waddled out, and " },
        { text: "I", clue: { id: "p3", kind: "pronoun", label: "I" } },
        { text: " burst out laughing." }
      ],
      successNote: `Great take! "We", "our", and "I" keep the lens right behind the storyteller's own eyes.`,
      hintTip: 'Spot the pronouns "we", "our", and "I"\u2014the narrator is right there at the campfire!',
      wrongNotes: {
        first: "",
        second: `The narrator isn't addressing "you"\u2014they are sharing what happened to "us" using "we" and "I".`,
        third_limited: 'Watch those pronouns! "We", "our", and "I" mean the narrator is a character inside the scene.',
        third_omniscient: 'Not quite! The narrator uses "I" and "we" and only shares their own racing heart.'
      }
    },
    {
      id: "take_06",
      takeNumber: 6,
      title: "The Mystery Door",
      locationSlug: "INT. MUSEUM BASEMENT \u2014 DAY",
      correctPov: "second",
      segments: [
        { text: "At the end of the corridor, " },
        { text: "you", clue: { id: "p1", kind: "pronoun", label: "you" } },
        { text: " discover two painted doors: one cobalt blue, one bright gold. " },
        { text: "You wonder which handle hides the brass compass", clue: { id: "t1", kind: "thought", label: "You wonder..." } },
        { text: ". Taking a steady step forward, " },
        { text: "you", clue: { id: "p2", kind: "pronoun", label: "you" } },
        { text: " reach out " },
        { text: "your", clue: { id: "p3", kind: "pronoun", label: "your" } },
        { text: " hand and turn the blue knob." }
      ],
      successNote: 'Direct address nailed! Choose-your-own-adventure scenes use "you" and "your" to make the reader the star.',
      hintTip: "Who is choosing between the blue and gold doors? Look for the repeated pronoun!",
      wrongNotes: {
        first: 'Check the pronouns\u2014there is no "I" or "we". The script is guiding "you"!',
        second: "",
        third_limited: 'Look at the pronouns again: instead of "he" or "she", the narrator talks directly to "you".',
        third_omniscient: 'Not an overhead drone\u2014this narrator speaks straight to "you" like a game host!'
      }
    },
    {
      id: "take_07",
      takeNumber: 7,
      title: "The Lost Puppy",
      locationSlug: "EXT. MAPLE PARK \u2014 EVENING",
      correctPov: "third_limited",
      segments: [
        { text: "Devon knelt beside the shivering terrier and checked " },
        { text: "his", clue: { id: "p1", kind: "pronoun", label: "his" } },
        { text: " collar. " },
        { text: "Devon wondered if the puppy had wandered far from home", clue: { id: "t1", kind: "thought", label: "Devon wondered..." } },
        { text: ". Across the path, a jogger slowed down and squinted, though " },
        { text: "Devon had no idea whether she recognized the dog", clue: { id: "t2", kind: "thought", label: "Jogger's mind hidden" } },
        { text: ". Gently, " },
        { text: "he", clue: { id: "p2", kind: "pronoun", label: "he" } },
        { text: " waved her over." }
      ],
      successNote: `Perfect shoulder cam! We stick close to Devon ("he/his") and only know his thoughts, not the jogger's.`,
      hintTip: `We see "he" and "his" (Third-Person). Can the narrator read the jogger's mind, or only Devon's?`,
      wrongNotes: {
        first: 'Look at the pronouns\u2014the narrator says "Devon" and "he", not "I".',
        second: 'No "you" here! The camera follows Devon from outside.',
        third_limited: "",
        third_omniscient: `Check the second thought clue: Devon has "no idea" what the jogger thinks. We only know ONE character's mind!`
      }
    },
    {
      id: "take_08",
      takeNumber: 8,
      title: "The Final Relay",
      locationSlug: "EXT. TRACK FIELD \u2014 DAY",
      correctPov: "third_omniscient",
      segments: [
        { text: "Tessa gripped the baton tightly; " },
        { text: "she doubted her legs had one more sprint left", clue: { id: "t1", kind: "thought", label: "Tessa's doubt" } },
        { text: ". Ahead at the handoff line, Marcus bounced on " },
        { text: "his", clue: { id: "p1", kind: "pronoun", label: "his" } },
        { text: " toes, " },
        { text: "secretly cheering for her with all his heart", clue: { id: "t2", kind: "thought", label: "Marcus's secret cheer" } },
        { text: ". Beside the bleachers, Coach Lin smiled because " },
        { text: "she knew they were about to beat their record", clue: { id: "t3", kind: "thought", label: "Coach Lin knew" } },
        { text: "." }
      ],
      successNote: "All-knowing drone shot! We hear Tessa's doubt, Marcus's secret cheer, AND Coach Lin's confidence all at once.",
      hintTip: "Count the minds we peek inside: Tessa, Marcus, and Coach Lin! That's a big clue.",
      wrongNotes: {
        first: 'The narrator uses "she", "his", and "they"\u2014not "I" or "we".',
        second: `There is no "you" addressing the reader here\u2014it's a third-person story.`,
        third_limited: "Count how many characters' inner thoughts we read! We peek inside Tessa, Marcus, AND Coach Lin\u2014more than one mind!",
        third_omniscient: ""
      }
    },
    {
      id: "take_09",
      takeNumber: 9,
      title: "The Attic Key",
      locationSlug: "INT. DUSTY ATTIC \u2014 RAINY DAY",
      correctPov: "third_limited",
      segments: [
        { text: "Nora slid the silver key into the trunk. " },
        { text: "She felt a shiver of excitement as the lock clicked open", clue: { id: "t1", kind: "thought", label: "Nora felt excitement" } },
        { text: ". Beside " },
        { text: "her", clue: { id: "p1", kind: "pronoun", label: "her" } },
        { text: ", her brother Eli raised an eyebrow and folded his arms. " },
        { text: "Nora guessed he was trying to act unimpressed", clue: { id: "t2", kind: "thought", label: "Only guessing Eli" } },
        { text: ", so " },
        { text: "she", clue: { id: "p2", kind: "pronoun", label: "she" } },
        { text: " lifted the lid with a grin." }
      ],
      successNote: "Sharp director's eye! Nora only *guesses* what Eli feels\u2014we only truly have access to Nora's mind.",
      hintTip: `Notice the word "guessed"\u2014does the narrator truly know Eli's thoughts, or only Nora's?`,
      wrongNotes: {
        first: 'The narrator uses "Nora", "she", and "her"\u2014never "I" or "my".',
        second: 'No "you" here\u2014this is Third-Person.',
        third_limited: "",
        third_omniscient: `Tricky one! Look closely: Nora only "guessed" what Eli felt. We never actually enter Eli's mind\u2014only Nora's!`
      }
    },
    {
      id: "take_10",
      takeNumber: 10,
      title: "The Surprise Party",
      locationSlug: "INT. LIVING ROOM \u2014 EVENING",
      correctPov: "third_omniscient",
      segments: [
        { text: "Walking up the porch steps, Jaden sighed; " },
        { text: "he was sure everyone had forgotten his birthday", clue: { id: "t1", kind: "thought", label: "Jaden's belief" } },
        { text: ". Inside behind the sofa, Elena covered " },
        { text: "her", clue: { id: "p1", kind: "pronoun", label: "her" } },
        { text: " mouth, " },
        { text: "thrilled to know the chocolate cake was glowing with candles", clue: { id: "t2", kind: "thought", label: "Elena's thrill" } },
        { text: ". Even the family dog thumped " },
        { text: "his", clue: { id: "p2", kind: "pronoun", label: "his" } },
        { text: " tail, " },
        { text: "eagerly hoping someone would drop a crumb", clue: { id: "t3", kind: "thought", label: "Dog's hope" } },
        { text: "." }
      ],
      successNote: "Masterpiece wrap! The omniscient drone reveals Jaden outside, Elena behind the sofa, AND even the dog's secret hopes!",
      hintTip: "We see inside Jaden's head outside AND Elena's head inside (plus the dog!). Which camera sees all minds?",
      wrongNotes: {
        first: 'Check the pronouns\u2014"he" and "her" tell us this is Third-Person, not "I/we".',
        second: `The narrator isn't talking to "you"\u2014we're watching Jaden and Elena.`,
        third_limited: "Look at the two sides of the door! The narrator knows Jaden's thoughts outside AND Elena's thoughts inside\u2014all-knowing!",
        third_omniscient: ""
      }
    }
  ];

  // src/monitorRenderer.ts
  var MonitorRenderer = class {
    canvas;
    ctx;
    images = {};
    loaded = false;
    activePov = "first";
    screenMode = "title";
    time = 0;
    switchFlash = 0;
    stampProgress = 0;
    stampActive = false;
    shakeTimer = 0;
    wrongFlash = 0;
    takeNumber = 1;
    particles = [];
    resizeObserver = null;
    width = 640;
    height = 360;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D context for studio monitor");
      }
      this.ctx = ctx;
      this.setupResize();
    }
    async loadAssets() {
      if (this.loaded) return;
      const manifest = {
        bg_first: "assets/backgrounds/pov_first_person.png",
        bg_second: "assets/backgrounds/pov_second_person.png",
        bg_third_limited: "assets/backgrounds/pov_third_limited.png",
        bg_third_omniscient: "assets/backgrounds/pov_third_omniscient.png",
        bg_studio: "assets/backgrounds/studio_backdrop.png",
        spr_hands: "assets/sprites/pov_hands.png",
        spr_front: "assets/sprites/actor_front.png",
        spr_shoulder: "assets/sprites/actor_shoulder.png",
        spr_topdown: "assets/sprites/actor_topdown.png"
      };
      await Promise.all(
        Object.entries(manifest).map(
          ([key, src]) => new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
              this.images[key] = img;
              resolve();
            };
            img.onerror = () => resolve();
            img.src = src;
          })
        )
      );
      this.loaded = true;
    }
    setupResize() {
      const updateSize = () => {
        const rect = this.canvas.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.width = Math.round(rect.width);
        this.height = Math.round(rect.height);
        const targetW = Math.round(this.width * dpr);
        const targetH = Math.round(this.height * dpr);
        if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
          this.canvas.width = targetW;
          this.canvas.height = targetH;
        }
        this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      updateSize();
      if (typeof ResizeObserver !== "undefined") {
        this.resizeObserver = new ResizeObserver(() => updateSize());
        this.resizeObserver.observe(this.canvas);
      }
      window.addEventListener("resize", updateSize);
    }
    setScreenMode(mode) {
      this.screenMode = mode;
    }
    setTakeNumber(num) {
      this.takeNumber = num;
    }
    setCamera(pov, withFlash = true) {
      if (this.activePov !== pov && withFlash) {
        this.switchFlash = 1;
      }
      this.activePov = pov;
    }
    triggerStamp() {
      this.stampActive = true;
      this.stampProgress = 0;
      this.shakeTimer = 0.28;
      const cx = this.width * 0.5;
      const cy = this.height * 0.5;
      const colors = ["#34d399", "#fbbf24", "#38bdf8", "#a7f3d0", "#ffffff"];
      for (let i = 0; i < 28; i++) {
        const angle = Math.PI * 2 * i / 28 + Math.random() * 0.25;
        const speed = 70 + Math.random() * 170;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          size: 3 + Math.random() * 5,
          color: colors[i % colors.length],
          life: 0,
          maxLife: 0.65 + Math.random() * 0.45
        });
      }
    }
    clearStamp() {
      this.stampActive = false;
      this.stampProgress = 0;
    }
    triggerWrongPulse() {
      this.wrongFlash = 1;
      this.shakeTimer = 0.18;
    }
    update(dt) {
      this.time += dt;
      if (this.switchFlash > 0) {
        this.switchFlash = Math.max(0, this.switchFlash - dt * 4.5);
      }
      if (this.wrongFlash > 0) {
        this.wrongFlash = Math.max(0, this.wrongFlash - dt * 2.4);
      }
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      }
      if (this.stampActive && this.stampProgress < 1) {
        this.stampProgress = Math.min(1, this.stampProgress + dt * 4.2);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      if (w < 10 || h < 10) return;
      ctx.save();
      ctx.clearRect(0, 0, w, h);
      if (this.shakeTimer > 0) {
        const mag = this.shakeTimer * 14;
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }
      const displayPov = this.screenMode === "title" ? POV_MODES[Math.floor(this.time / 3.5) % POV_MODES.length].id : this.activePov;
      this.drawPovFeed(ctx, w, h, displayPov);
      this.drawViewfinderOverlay(ctx, w, h, displayPov);
      if (this.switchFlash > 0) {
        ctx.fillStyle = `rgba(220, 245, 255, ${this.switchFlash * 0.45})`;
        ctx.fillRect(0, 0, w, h);
        const barY = (1 - this.switchFlash) * h;
        ctx.fillStyle = `rgba(56, 189, 248, ${this.switchFlash * 0.65})`;
        ctx.fillRect(0, barY - 6, w, 12);
      }
      if (this.wrongFlash > 0) {
        ctx.strokeStyle = `rgba(251, 113, 133, ${this.wrongFlash * 0.85})`;
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, w - 8, h - 8);
      }
      for (const p of this.particles) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (this.stampActive) {
        this.drawDirectorsCutStamp(ctx, w, h);
      }
      ctx.restore();
    }
    drawCoverImage(ctx, img, w, h, zoom = 1.04, panX = 0, panY = 0) {
      if (!img || !img.complete || img.naturalWidth === 0) {
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(0, 0, w, h);
        return;
      }
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const boxRatio = w / h;
      let drawW = w * zoom;
      let drawH = h * zoom;
      if (imgRatio > boxRatio) {
        drawH = h * zoom;
        drawW = drawH * imgRatio;
      } else {
        drawW = w * zoom;
        drawH = drawW / imgRatio;
      }
      const dx = (w - drawW) * 0.5 + panX;
      const dy = (h - drawH) * 0.5 + panY;
      ctx.drawImage(img, dx, dy, drawW, drawH);
    }
    drawPovFeed(ctx, w, h, pov) {
      const t = this.time;
      if (pov === "first") {
        const panX = Math.sin(t * 0.9) * 6;
        const panY = Math.cos(t * 1.3) * 4;
        this.drawCoverImage(ctx, this.images.bg_first, w, h, 1.07, panX, panY);
        const grad = ctx.createRadialGradient(w * 0.56, h * 0.45, 10, w * 0.56, h * 0.45, w * 0.32);
        grad.addColorStop(0, "rgba(254, 240, 138, 0.24)");
        grad.addColorStop(1, "rgba(254, 240, 138, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        const hands = this.images.spr_hands;
        if (hands && hands.complete) {
          const scale = Math.min(w / 520, h / 340) * 0.92;
          const dw = hands.naturalWidth * scale;
          const dh = hands.naturalHeight * scale;
          const hx = w * 0.5 - dw * 0.5 + Math.sin(t * 1.4) * 5;
          const hy = h - dh * 0.86 + Math.abs(Math.sin(t * 1.6)) * 6;
          ctx.drawImage(hands, hx, hy, dw, dh);
        }
        this.drawPovCalloutBadge(ctx, w * 0.5, h * 0.19, '"I / WE" \u2014 THROUGH MY OWN EYES', "#38bdf8");
      } else if (pov === "second") {
        const panX = Math.sin(t * 0.6) * 4;
        this.drawCoverImage(ctx, this.images.bg_second, w, h, 1.05, panX, 0);
        const actor = this.images.spr_front;
        if (actor && actor.complete) {
          const targetH = h * 0.78;
          const scale = targetH / actor.naturalHeight;
          const dw = actor.naturalWidth * scale;
          const dh = actor.naturalHeight * scale;
          const ax = w * 0.5 - dw * 0.5;
          const ay = h - dh * 0.94 + Math.sin(t * 2.2) * 3;
          ctx.drawImage(actor, ax, ay, dw, dh);
        }
        const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
        ctx.save();
        ctx.strokeStyle = `rgba(244, 114, 182, ${0.4 + pulse * 0.45})`;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.48, Math.min(w, h) * (0.24 + pulse * 0.03), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        this.drawPovCalloutBadge(ctx, w * 0.5, h * 0.19, '"YOU" \u2014 SPEAKING STRAIGHT TO YOU', "#f472b6");
      } else if (pov === "third_limited") {
        const panX = Math.sin(t * 0.5) * 4;
        this.drawCoverImage(ctx, this.images.bg_third_limited, w, h, 1.06, panX, 0);
        const sx = w * 0.68;
        const sy = h * 0.56;
        ctx.save();
        ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
        ctx.beginPath();
        ctx.arc(sx, sy - 26, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(sx - 16, sy - 11, 32, 46, 10);
        ctx.fill();
        this.drawThoughtBubble(ctx, sx + 22, sy - 44, "?", "#64748b", false, t);
        ctx.restore();
        const shoulder = this.images.spr_shoulder;
        if (shoulder && shoulder.complete) {
          const targetH = h * 0.8;
          const scale = targetH / shoulder.naturalHeight;
          const dw = shoulder.naturalWidth * scale;
          const dh = shoulder.naturalHeight * scale;
          const ax = w * 0.34 - dw * 0.5;
          const ay = h - dh * 0.92 + Math.sin(t * 1.8) * 2.5;
          ctx.drawImage(shoulder, ax, ay, dw, dh);
          this.drawThoughtBubble(ctx, w * 0.34 + dw * 0.45, ay + dh * 0.16, "\u{1F4AD}", "#fbbf24", true, t);
        }
        this.drawPovCalloutBadge(ctx, w * 0.5, h * 0.19, "SHOULDER CAM \u2014 ONLY ONE CHARACTER'S MIND", "#fbbf24");
      } else {
        const panX = Math.sin(t * 0.45) * 8;
        const panY = Math.cos(t * 0.45) * 5;
        this.drawCoverImage(ctx, this.images.bg_third_omniscient, w, h, 1.08, panX, panY);
        const topSpr = this.images.spr_topdown;
        const spots = [
          { x: 0.25, y: 0.46, rot: 0.2, icon: "\u{1F4AD}", color: "#34d399" },
          { x: 0.53, y: 0.62, rot: -0.35, icon: "\u{1F4A1}", color: "#fbbf24" },
          { x: 0.76, y: 0.42, rot: 2.8, icon: "\u2B50", color: "#38bdf8" }
        ];
        for (let i = 0; i < spots.length; i++) {
          const sp = spots[i];
          const px = w * sp.x;
          const py = h * sp.y;
          const pulse = 0.5 + 0.5 * Math.sin(t * 2.6 + i * 1.4);
          ctx.save();
          ctx.strokeStyle = sp.color;
          ctx.globalAlpha = 0.45 + pulse * 0.4;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(px, py, Math.min(w, h) * (0.095 + pulse * 0.025), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          if (topSpr && topSpr.complete) {
            const size = Math.min(w, h) * 0.19;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(sp.rot + Math.sin(t * 1.2 + i) * 0.08);
            ctx.drawImage(topSpr, -size * 0.5, -size * 0.5, size, size);
            ctx.restore();
          }
          this.drawThoughtBubble(ctx, px + 26, py - 24, sp.icon, sp.color, true, t + i);
        }
        this.drawPovCalloutBadge(ctx, w * 0.5, h * 0.19, "OVERHEAD DRONE \u2014 KNOWS EVERYONE'S THOUGHTS", "#34d399");
      }
    }
    drawThoughtBubble(ctx, x, y, symbol, color, glow, t) {
      const bob = Math.sin(t * 2.8) * 3;
      ctx.save();
      ctx.translate(x, y + bob);
      if (glow) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 12;
      }
      ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-15, 14, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#ffffff";
      ctx.font = 'bold 15px "Chakra Petch", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(symbol, 0, 1);
      ctx.restore();
    }
    drawPovCalloutBadge(ctx, cx, cy, text, accent) {
      ctx.save();
      const fontSize = Math.max(10, Math.min(12.5, this.width * 0.022));
      ctx.font = `bold ${fontSize}px "Chakra Petch", sans-serif`;
      const tw = ctx.measureText(text).width;
      const padX = 12;
      const bw = Math.min(this.width - 28, tw + padX * 2);
      const bh = fontSize + 12;
      ctx.fillStyle = "rgba(11, 17, 30, 0.82)";
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cx - bw * 0.5, cy - bh * 0.5, bw, bh, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f8fafc";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, cx, cy + 0.5, bw - 12);
      ctx.restore();
    }
    drawViewfinderOverlay(ctx, w, h, pov) {
      const meta = POV_MAP[pov];
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.68);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(2,6,23,0.52)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
      for (let y = 0; y < h; y += 4) {
        ctx.fillRect(0, y, w, 1);
      }
      const m = 12;
      const len = Math.min(22, w * 0.045);
      ctx.strokeStyle = "rgba(248, 250, 252, 0.65)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(m, m + len);
      ctx.lineTo(m, m);
      ctx.lineTo(m + len, m);
      ctx.moveTo(w - m - len, m);
      ctx.lineTo(w - m, m);
      ctx.lineTo(w - m, m + len);
      ctx.moveTo(m, h - m - len);
      ctx.lineTo(m, h - m);
      ctx.lineTo(m + len, h - m);
      ctx.moveTo(w - m - len, h - m);
      ctx.lineTo(w - m, h - m);
      ctx.lineTo(w - m, h - m - len);
      ctx.stroke();
      const blink = Math.floor(this.time * 2) % 2 === 0;
      ctx.fillStyle = "rgba(11, 17, 30, 0.78)";
      ctx.beginPath();
      ctx.roundRect(18, 16, 86, 22, 4);
      ctx.fill();
      ctx.fillStyle = this.stampActive ? "#34d399" : blink ? "#ef4444" : "#7f1d1d";
      ctx.beginPath();
      ctx.arc(30, 27, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.font = 'bold 11px "Space Mono", monospace';
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(this.stampActive ? "LOCKED" : "LIVE REC", 40, 27.5);
      ctx.fillStyle = "rgba(11, 17, 30, 0.78)";
      ctx.beginPath();
      ctx.roundRect(w - 134, 16, 116, 22, 4);
      ctx.fill();
      ctx.fillStyle = meta.accentColor;
      ctx.font = 'bold 11px "Space Mono", monospace';
      ctx.textAlign = "right";
      ctx.fillText(`${meta.camCode} ${meta.lensSpec.split(" ")[0]}`, w - 24, 27.5);
      const secs = Math.floor(this.time) % 60;
      const mins = Math.floor(this.time / 60) % 60;
      const frames = Math.floor(this.time * 24 % 24);
      const tc = `00:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}:${String(frames).padStart(2, "0")}`;
      ctx.fillStyle = "rgba(11, 17, 30, 0.76)";
      ctx.beginPath();
      ctx.roundRect(18, h - 36, 118, 20, 4);
      ctx.fill();
      ctx.fillStyle = "#cbd5e1";
      ctx.font = '11px "Space Mono", monospace';
      ctx.textAlign = "left";
      ctx.fillText(`TC ${tc}`, 25, h - 25.5);
      ctx.fillStyle = "rgba(11, 17, 30, 0.76)";
      ctx.beginPath();
      ctx.roundRect(w - 110, h - 36, 92, 20, 4);
      ctx.fill();
      ctx.fillStyle = "#fbbf24";
      ctx.textAlign = "right";
      ctx.fillText(`TAKE ${String(this.takeNumber).padStart(2, "0")}`, w - 24, h - 25.5);
    }
    drawDirectorsCutStamp(ctx, w, h) {
      const p = this.stampProgress;
      const scale = p < 1 ? 1 + (1 - p) * (1 - p) * 1.25 : 1;
      const alpha = Math.min(1, p * 2.5);
      ctx.save();
      ctx.translate(w * 0.5, h * 0.52);
      ctx.rotate(-0.11);
      ctx.scale(scale, scale);
      ctx.globalAlpha = alpha;
      const bw = Math.min(w * 0.74, 290);
      const bh = 74;
      ctx.fillStyle = "rgba(6, 78, 59, 0.9)";
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-bw * 0.5, -bh * 0.5, bw, bh, 10);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(167, 243, 208, 0.7)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-bw * 0.5 + 6, -bh * 0.5 + 6, bw - 12, bh - 12, 6);
      ctx.stroke();
      ctx.fillStyle = "#ecfdf5";
      ctx.font = `bold ${Math.max(18, Math.min(24, bw * 0.088))}px "Chakra Petch", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("DIRECTOR'S CUT", 0, -6);
      ctx.fillStyle = "#6ee7b7";
      ctx.font = 'bold 11px "Space Mono", monospace';
      ctx.fillText("\u2605 APPROVED PERSPECTIVE \u2605", 0, 17);
      ctx.restore();
    }
    dispose() {
      this.resizeObserver?.disconnect();
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    bestStars: 0,
    totalCompleted: 0
  };
  var CutToPerspectiveGame = class {
    audio = new StudioAudio();
    renderer;
    screen = "title";
    takeIndex = 0;
    activeCamera = "first";
    locked = false;
    score = 0;
    totalStars = 0;
    wrongAttemptsInTake = 0;
    hintUsedInTake = false;
    foundClueIds = /* @__PURE__ */ new Set();
    results = [];
    saveData = { ...DEFAULT_SAVE };
    // Typewriter reveal state
    typedChars = 0;
    totalScriptChars = 0;
    typingComplete = true;
    typeAccumulator = 0;
    // Loop & gamepad state
    paused = false;
    rafId = 0;
    lastTs = 0;
    prevGamepadButtons = [];
    // DOM references
    elApp = document.getElementById("app");
    elHudTake = document.getElementById("hud-take");
    elHudScore = document.getElementById("hud-score");
    elHudStars = document.getElementById("hud-stars");
    elBtnHint = document.getElementById("btn-hint");
    elBtnMute = document.getElementById("btn-mute");
    elMonitorCamLabel = document.getElementById("monitor-cam-label");
    elMonitorLensLabel = document.getElementById("monitor-lens-label");
    elClueCountLabel = document.getElementById("clue-count-label");
    elClueTagsRow = document.getElementById("clue-tags-row");
    elScriptCard = document.getElementById("script-card");
    elScriptTitle = document.getElementById("script-title");
    elScriptLocation = document.getElementById("script-location");
    elScriptBody = document.getElementById("script-body");
    elFeedbackBar = document.getElementById("feedback-bar");
    elCameraSwitcher = document.getElementById("camera-switcher");
    elBtnAction = document.getElementById("btn-action");
    elTitleOverlay = document.getElementById("title-overlay");
    elTitleBestRecord = document.getElementById("title-best-record");
    elBtnStart = document.getElementById("btn-start");
    elWrapOverlay = document.getElementById("wrap-overlay");
    elWrapRank = document.getElementById("wrap-rank");
    elWrapSubtitle = document.getElementById("wrap-subtitle");
    elWrapScore = document.getElementById("wrap-score");
    elWrapStars = document.getElementById("wrap-stars");
    elWrapAccuracy = document.getElementById("wrap-accuracy");
    elWrapMastery = document.getElementById("wrap-mastery");
    elBtnReplay = document.getElementById("btn-replay");
    camButtons = /* @__PURE__ */ new Map();
    constructor() {
      const canvas = document.getElementById("monitor-canvas");
      this.renderer = new MonitorRenderer(canvas);
      this.buildCameraButtons();
      this.bindEvents();
      this.exposeWindowHandle();
    }
    async boot() {
      await Promise.all([
        this.renderer.loadAssets(),
        this.audio.init(),
        this.hydrateSave(),
        document.fonts?.ready?.catch(() => void 0) ?? Promise.resolve()
      ]);
      this.updateMuteButton();
      this.loadTake(0, false);
      this.syncHud();
      registerAutoSave(() => ({ cut_to_perspective_save: this.saveData }), {
        intervalMs: 15e3
      });
      this.lastTs = performance.now();
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0, (now - this.lastTs) / 1e3));
        this.lastTs = now;
        if (!this.paused) {
          this.step(dt);
        }
        this.renderer.render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    async hydrateSave() {
      const raw = await loadState("cut_to_perspective_save", DEFAULT_SAVE);
      this.saveData = {
        schemaVersion: 1,
        bestScore: Number.isFinite(raw?.bestScore) ? Number(raw.bestScore) : 0,
        bestStars: Number.isFinite(raw?.bestStars) ? Number(raw.bestStars) : 0,
        totalCompleted: Number.isFinite(raw?.totalCompleted) ? Number(raw.totalCompleted) : 0
      };
      if (this.saveData.bestScore > 0) {
        this.elTitleBestRecord.textContent = `BEST CUT: ${this.saveData.bestScore} PTS \u2022 \u2605 ${this.saveData.bestStars}/${SCENE_TAKES.length * 3}`;
        this.elTitleBestRecord.style.display = "inline-block";
      }
    }
    buildCameraButtons() {
      this.elCameraSwitcher.innerHTML = "";
      for (const meta of POV_MODES) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cam-btn";
        btn.style.setProperty("--cam-accent", meta.accentColor);
        btn.dataset.pov = meta.id;
        btn.innerHTML = `
        <div class="cam-btn-top">
          <span class="cam-code">${meta.camCode}</span>
          <span class="cam-led"></span>
        </div>
        <div class="cam-name">${meta.shortName}</div>
        <div class="cam-sub">${meta.pronounTag}</div>
      `;
        btn.addEventListener("click", () => {
          this.audio.unlockAndStartBgm();
          this.selectCamera(meta.id);
        });
        this.elCameraSwitcher.appendChild(btn);
        this.camButtons.set(meta.id, btn);
      }
    }
    bindEvents() {
      this.elBtnStart.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.startGame();
      });
      this.elBtnReplay.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.startGame();
      });
      this.elBtnHint.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.activateHint();
      });
      this.elBtnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      this.elBtnAction.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        if (this.locked) {
          this.nextTake();
        } else {
          this.lockCut();
        }
      });
      this.elScriptCard.addEventListener("click", () => {
        if (!this.typingComplete) {
          this.finishTyping();
        }
      });
      window.addEventListener("keydown", (e) => {
        if (e.repeat) return;
        if (this.screen === "title") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.audio.unlockAndStartBgm();
            this.startGame();
          }
          return;
        }
        if (this.screen === "gameover") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.audio.unlockAndStartBgm();
            this.startGame();
          }
          return;
        }
        if (e.key === "1") this.selectCamera("first");
        else if (e.key === "2") this.selectCamera("second");
        else if (e.key === "3") this.selectCamera("third_limited");
        else if (e.key === "4") this.selectCamera("third_omniscient");
        else if (e.key === "h" || e.key === "H") this.activateHint();
        else if (e.key === "m" || e.key === "M") {
          this.audio.toggleMute();
          this.updateMuteButton();
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (this.locked) this.nextTake();
          else this.lockCut();
        }
      });
    }
    currentTake() {
      return SCENE_TAKES[Math.min(this.takeIndex, SCENE_TAKES.length - 1)];
    }
    getTakeClues(take) {
      return take.segments.filter((s) => s.clue).map((s) => s.clue);
    }
    startGame() {
      this.screen = "playing";
      this.takeIndex = 0;
      this.score = 0;
      this.totalStars = 0;
      this.results = [];
      this.elApp.classList.remove("overlay-active");
      this.elTitleOverlay.classList.add("hidden");
      this.elWrapOverlay.classList.add("hidden");
      this.renderer.setScreenMode("playing");
      this.audio.playClapper();
      this.loadTake(0, true);
      this.syncHud();
    }
    loadTake(index, withTypewriter) {
      this.takeIndex = index;
      this.locked = false;
      this.wrongAttemptsInTake = 0;
      this.hintUsedInTake = false;
      this.foundClueIds.clear();
      this.renderer.clearStamp();
      this.renderer.setTakeNumber(index + 1);
      const take = this.currentTake();
      const defaultStart = take.correctPov === "first" ? "third_limited" : "first";
      this.activeCamera = defaultStart;
      this.renderer.setCamera(this.activeCamera, false);
      this.elScriptTitle.textContent = `SCENE ${String(take.takeNumber).padStart(2, "0")} \u2014 ${take.title}`;
      this.elScriptLocation.textContent = take.locationSlug;
      this.elBtnHint.classList.remove("active");
      this.totalScriptChars = take.segments.reduce((acc, s) => acc + s.text.length, 0);
      if (withTypewriter) {
        this.typedChars = 0;
        this.typingComplete = false;
        this.typeAccumulator = 0;
      } else {
        this.typedChars = this.totalScriptChars;
        this.typingComplete = true;
      }
      this.renderScriptDom();
      this.renderClueLog();
      this.setFeedback(
        "\u{1F3AC} Tap pronoun & thought clues in the script, then switch to the matching POV camera!",
        "neutral"
      );
      this.elBtnAction.textContent = "LOCK DIRECTOR'S CUT";
      this.elBtnAction.classList.remove("next-mode");
      this.syncCameraButtons();
      this.syncHud();
    }
    finishTyping() {
      this.typedChars = this.totalScriptChars;
      this.typingComplete = true;
      this.renderScriptDom();
    }
    renderScriptDom() {
      const take = this.currentTake();
      this.elScriptBody.innerHTML = "";
      let remaining = this.typedChars;
      for (const seg of take.segments) {
        if (remaining <= 0) break;
        const visibleText = remaining >= seg.text.length ? seg.text : seg.text.slice(0, remaining);
        remaining -= seg.text.length;
        if (!seg.clue) {
          this.elScriptBody.appendChild(document.createTextNode(visibleText));
          continue;
        }
        const clue = seg.clue;
        const isFound = this.foundClueIds.has(clue.id);
        const tokens = visibleText.split(/(\s+)/);
        for (const tok of tokens) {
          if (!tok) continue;
          if (/^\s+$/.test(tok)) {
            this.elScriptBody.appendChild(document.createTextNode(tok));
            continue;
          }
          const span = document.createElement("span");
          span.textContent = tok;
          span.className = "script-clue";
          if (isFound) {
            span.classList.add(clue.kind === "pronoun" ? "found-pronoun" : "found-thought");
          } else if (this.hintUsedInTake) {
            span.classList.add("hint-glow");
          }
          span.addEventListener("click", (ev) => {
            ev.stopPropagation();
            this.audio.unlockAndStartBgm();
            if (!this.typingComplete) {
              this.finishTyping();
            }
            this.tagClue(clue);
          });
          this.elScriptBody.appendChild(span);
        }
      }
    }
    tagClue(clue) {
      if (this.foundClueIds.has(clue.id)) return;
      this.foundClueIds.add(clue.id);
      this.score += 25;
      this.audio.playCluePop();
      navigator.vibrate?.(12);
      this.renderScriptDom();
      this.renderClueLog();
      this.syncHud();
      if (!this.locked) {
        const kindLabel = clue.kind === "pronoun" ? "Pronoun clue" : "Thought-access clue";
        this.setFeedback(
          `\u2728 ${kindLabel} tagged: "${clue.label}" (+25 pts)! Now pick the matching POV camera.`,
          "neutral"
        );
      }
    }
    renderClueLog() {
      const take = this.currentTake();
      const allClues = this.getTakeClues(take);
      this.elClueCountLabel.textContent = `CLUE LOG (${this.foundClueIds.size} / ${allClues.length})`;
      this.elClueTagsRow.innerHTML = "";
      if (this.foundClueIds.size === 0) {
        const ph = document.createElement("span");
        ph.className = "clue-placeholder";
        ph.textContent = "Tap pronouns & thought clues in the script to tag them (+25 pts each).";
        this.elClueTagsRow.appendChild(ph);
        return;
      }
      for (const clue of allClues) {
        if (!this.foundClueIds.has(clue.id)) continue;
        const pill = document.createElement("span");
        pill.className = `clue-pill ${clue.kind}`;
        pill.textContent = clue.kind === "pronoun" ? `PRONOUN: ${clue.label}` : `THOUGHT: ${clue.label}`;
        this.elClueTagsRow.appendChild(pill);
      }
    }
    selectCamera(pov) {
      if (this.screen !== "playing" || this.locked) return;
      if (this.activeCamera !== pov) {
        this.activeCamera = pov;
        this.renderer.setCamera(pov, true);
        this.audio.playCamSwitch();
        navigator.vibrate?.(10);
      }
      this.syncCameraButtons();
    }
    activateHint() {
      if (this.screen !== "playing" || this.locked) return;
      this.hintUsedInTake = true;
      this.elBtnHint.classList.add("active");
      if (!this.typingComplete) {
        this.finishTyping();
      } else {
        this.renderScriptDom();
      }
      this.audio.playHintGlow();
      const take = this.currentTake();
      this.setFeedback(`\u{1F4A1} DIRECTOR'S HINT: ${take.hintTip}`, "hint");
    }
    lockCut() {
      if (this.screen !== "playing" || this.locked) return;
      if (!this.typingComplete) {
        this.finishTyping();
      }
      const take = this.currentTake();
      if (this.activeCamera === take.correctPov) {
        this.locked = true;
        const firstTry = this.wrongAttemptsInTake === 0;
        const stars = firstTry && !this.hintUsedInTake ? 3 : firstTry || !this.hintUsedInTake ? 2 : 1;
        const takeBonus = stars * 100;
        this.score += takeBonus;
        this.totalStars += stars;
        const totalClues = this.getTakeClues(take).length;
        this.results.push({
          takeId: take.id,
          pov: take.correctPov,
          stars,
          firstTry,
          cluesFound: this.foundClueIds.size,
          totalClues
        });
        this.renderer.triggerStamp();
        this.audio.playStampWin();
        navigator.vibrate?.(25);
        this.setFeedback(
          `\u2705 DIRECTOR'S CUT! (+${takeBonus} pts, ${"\u2605".repeat(stars)}) ${take.successNote}`,
          "success"
        );
        this.elBtnAction.textContent = this.takeIndex + 1 < SCENE_TAKES.length ? "NEXT TAKE \u2192" : "DIRECTOR'S WRAP \u2192";
        this.elBtnAction.classList.add("next-mode");
        this.syncCameraButtons();
        this.syncHud();
      } else {
        this.wrongAttemptsInTake++;
        this.renderer.triggerWrongPulse();
        this.audio.playWrongSoft();
        navigator.vibrate?.(18);
        const gentleNote = take.wrongNotes[this.activeCamera] || "Check the pronouns and whose thoughts the narrator can see, then try another camera!";
        this.setFeedback(`\u{1F3A5} RETAKE: ${gentleNote}`, "warning");
      }
    }
    nextTake() {
      if (this.screen !== "playing" || !this.locked) return;
      if (this.takeIndex + 1 < SCENE_TAKES.length) {
        this.audio.playClapper();
        this.loadTake(this.takeIndex + 1, true);
      } else {
        this.finishShoot();
      }
    }
    async finishShoot() {
      this.screen = "gameover";
      this.renderer.setScreenMode("gameover");
      this.audio.playStampWin();
      const maxStars = SCENE_TAKES.length * 3;
      const firstTryCount = this.results.filter((r) => r.firstTry).length;
      const accuracyPct = Math.round(firstTryCount / SCENE_TAKES.length * 100);
      let rank = "ASSISTANT DIRECTOR";
      let sub = "Nice shoot! Review the tricky Limited vs. Omniscient takes and go for 30 stars!";
      if (this.totalStars >= 26) {
        rank = "MASTER AUTEUR";
        sub = "Incredible camera instincts! Every narrative perspective locked with studio precision.";
      } else if (this.totalStars >= 20) {
        rank = "LEAD DIRECTOR";
        sub = "Strong eye for pronouns and thought clues! Your Director's Cut is ready for premiere.";
      }
      this.elWrapRank.textContent = rank;
      this.elWrapSubtitle.textContent = sub;
      this.elWrapScore.textContent = String(this.score);
      this.elWrapStars.textContent = `${this.totalStars}/${maxStars} \u2605`;
      this.elWrapAccuracy.textContent = `${accuracyPct}%`;
      this.elWrapMastery.innerHTML = "";
      for (const meta of POV_MODES) {
        const povResults = this.results.filter((r) => r.pov === meta.id);
        const earned = povResults.reduce((acc, r) => acc + r.stars, 0);
        const possible = povResults.length * 3;
        const item = document.createElement("div");
        item.className = "mastery-item";
        item.innerHTML = `
        <span style="color:${meta.accentColor};font-weight:700">${meta.shortName}</span>
        <span style="font-family:'Space Mono',monospace;color:#f8fafc">\u2605 ${earned}/${possible}</span>
      `;
        this.elWrapMastery.appendChild(item);
      }
      this.elApp.classList.add("overlay-active");
      this.elWrapOverlay.classList.remove("hidden");
      this.saveData = {
        schemaVersion: 1,
        bestScore: Math.max(this.saveData.bestScore, this.score),
        bestStars: Math.max(this.saveData.bestStars, this.totalStars),
        totalCompleted: this.saveData.totalCompleted + 1
      };
      await saveState("cut_to_perspective_save", this.saveData);
    }
    setFeedback(text, tone) {
      this.elFeedbackBar.textContent = text;
      this.elFeedbackBar.className = "feedback-bar";
      if (tone !== "neutral") {
        this.elFeedbackBar.classList.add(tone);
      }
    }
    syncCameraButtons() {
      const meta = POV_MAP[this.activeCamera];
      this.elMonitorCamLabel.textContent = `${meta.camCode} \u2022 ${meta.shortName.toUpperCase()} (${meta.cameraLabel})`;
      this.elMonitorCamLabel.style.color = meta.accentColor;
      this.elMonitorLensLabel.textContent = meta.lensSpec;
      for (const [pov, btn] of this.camButtons.entries()) {
        btn.classList.toggle("active", pov === this.activeCamera);
        btn.classList.toggle("locked-correct", this.locked && pov === this.activeCamera);
      }
    }
    syncHud() {
      this.elHudTake.textContent = `TAKE ${this.takeIndex + 1}/${SCENE_TAKES.length}`;
      this.elHudScore.textContent = `${this.score} PTS`;
      this.elHudStars.textContent = `\u2605 ${this.totalStars}`;
    }
    updateMuteButton() {
      const muted = this.audio.isMuted();
      this.elBtnMute.textContent = muted ? "AUDIO OFF" : "AUDIO ON";
      this.elBtnMute.style.color = muted ? "#94a3b8" : "#34d399";
      this.elBtnMute.style.borderColor = muted ? "rgba(148, 163, 184, 0.35)" : "rgba(52, 211, 153, 0.5)";
    }
    step(dt) {
      this.renderer.update(dt);
      if (this.screen === "playing" && !this.typingComplete) {
        this.typeAccumulator += dt * 92;
        const charsToAdd = Math.floor(this.typeAccumulator);
        if (charsToAdd > 0) {
          this.typeAccumulator -= charsToAdd;
          const prev = this.typedChars;
          this.typedChars = Math.min(this.totalScriptChars, this.typedChars + charsToAdd);
          if (this.typedChars >= this.totalScriptChars) {
            this.typingComplete = true;
          }
          if (Math.floor(this.typedChars / 4) > Math.floor(prev / 4)) {
            this.audio.playTypewriter();
          }
          this.renderScriptDom();
        }
      }
      this.pollGamepad();
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.prevGamepadButtons[idx];
      if (this.screen === "playing") {
        if (justPressed(14) || justPressed(4)) {
          const idx = POV_MODES.findIndex((m) => m.id === this.activeCamera);
          this.selectCamera(POV_MODES[(idx + 3) % 4].id);
        } else if (justPressed(15) || justPressed(5)) {
          const idx = POV_MODES.findIndex((m) => m.id === this.activeCamera);
          this.selectCamera(POV_MODES[(idx + 1) % 4].id);
        } else if (justPressed(0)) {
          if (this.locked) this.nextTake();
          else this.lockCut();
        } else if (justPressed(3)) {
          this.activateHint();
        }
      } else if (justPressed(0) || justPressed(9)) {
        this.audio.unlockAndStartBgm();
        this.startGame();
      }
      this.prevGamepadButtons = pad.buttons.map((b) => b.pressed);
    }
    getStateSnapshot() {
      const take = this.currentTake();
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        takeIndex: this.takeIndex,
        totalTakes: SCENE_TAKES.length,
        activeCamera: this.activeCamera,
        locked: this.locked,
        starsEarned: this.totalStars,
        cluesFound: this.foundClueIds.size,
        totalCluesInTake: this.getTakeClues(take).length,
        hintActive: this.hintUsedInTake,
        player: {
          camera: this.activeCamera,
          takeNumber: take.takeNumber
        }
      };
    }
    exposeWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.step(dt);
          }
          self.renderer.render();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
          self.lastTs = performance.now();
        },
        startGame() {
          self.startGame();
        },
        selectCamera(pov) {
          self.selectCamera(pov);
        },
        lockCut() {
          self.lockCut();
        },
        nextTake() {
          self.nextTake();
        },
        activateHint() {
          self.activateHint();
        }
      };
    }
    dispose() {
      cancelAnimationFrame(this.rafId);
      this.renderer.dispose();
      this.audio.dispose();
    }
  };
  var game = new CutToPerspectiveGame();
  void game.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpb01hbmFnZXIudHMiLCAiLi4vc3JjL3NjZW5lc0RhdGEudHMiLCAiLi4vc3JjL21vbml0b3JSZW5kZXJlci50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU3R1ZGlvQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMjQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2N1dF90b19wZXJzcGVjdGl2ZV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDMyLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9zdHVkaW9fYmdtLm1wMycsXG4gICAgICB0eXBld3JpdGVyOiAnYXNzZXRzL2F1ZGlvL3R5cGV3cml0ZXIud2F2JyxcbiAgICAgIGNhbV9zd2l0Y2g6ICdhc3NldHMvYXVkaW8vY2FtX3N3aXRjaC53YXYnLFxuICAgICAgY2x1ZV9wb3A6ICdhc3NldHMvYXVkaW8vY2x1ZV9wb3Aud2F2JyxcbiAgICAgIHN0YW1wX3dpbjogJ2Fzc2V0cy9hdWRpby9zdGFtcF93aW4ud2F2JyxcbiAgICAgIHdyb25nX3NvZnQ6ICdhc3NldHMvYXVkaW8vd3Jvbmdfc29mdC53YXYnLFxuICAgICAgaGludF9nbG93OiAnYXNzZXRzL2F1ZGlvL2hpbnRfZ2xvdy53YXYnLFxuICAgICAgY2xhcHBlcjogJ2Fzc2V0cy9hdWRpby9jbGFwcGVyLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheVR5cGV3cml0ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd0eXBld3JpdGVyJywgeyB2b2x1bWU6IDAuMjQsIHJhdGU6IDAuOTUsIGppdHRlcjogMC4xNCwgbWluR2FwTXM6IDQ4IH0pO1xuICB9XG5cbiAgcGxheUNhbVN3aXRjaCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NhbV9zd2l0Y2gnLCB7IHZvbHVtZTogMC42NSwgcmF0ZTogMS4wLCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwbGF5Q2x1ZVBvcCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsdWVfcG9wJywgeyB2b2x1bWU6IDAuNzIsIHJhdGU6IDEuMDIsIGppdHRlcjogMC4wOCB9KTtcbiAgfVxuXG4gIHBsYXlTdGFtcFdpbigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3N0YW1wX3dpbicsIHsgdm9sdW1lOiAwLjg1LCByYXRlOiAxLjAgfSk7XG4gIH1cblxuICBwbGF5V3JvbmdTb2Z0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnd3Jvbmdfc29mdCcsIHsgdm9sdW1lOiAwLjY1LCByYXRlOiAxLjAgfSk7XG4gIH1cblxuICBwbGF5SGludEdsb3coKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdoaW50X2dsb3cnLCB7IHZvbHVtZTogMC42NSwgcmF0ZTogMS4wIH0pO1xuICB9XG5cbiAgcGxheUNsYXBwZXIoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGFwcGVyJywgeyB2b2x1bWU6IDAuNywgcmF0ZTogMS4wIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgUG92TWV0YSwgUG92TW9kZSwgU2NlbmVUYWtlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBQT1ZfTU9ERVM6IFBvdk1ldGFbXSA9IFtcbiAge1xuICAgIGlkOiAnZmlyc3QnLFxuICAgIGNhbUNvZGU6ICdDQU0gMScsXG4gICAgc2hvcnROYW1lOiAnRmlyc3QtUGVyc29uJyxcbiAgICBmdWxsTmFtZTogJ0ZpcnN0LVBlcnNvbiBQT1YnLFxuICAgIHByb25vdW5UYWc6ICdJIC8gV2UgLyBNeScsXG4gICAgY2FtZXJhTGFiZWw6ICdFWUUtTEVWRUwgUE9WJyxcbiAgICBsZW5zU3BlYzogJzI0bW0gRVlFIENBTScsXG4gICAgYWNjZW50Q29sb3I6ICcjMzhiZGY4JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2Vjb25kJyxcbiAgICBjYW1Db2RlOiAnQ0FNIDInLFxuICAgIHNob3J0TmFtZTogJ1NlY29uZC1QZXJzb24nLFxuICAgIGZ1bGxOYW1lOiAnU2Vjb25kLVBlcnNvbiBQT1YnLFxuICAgIHByb25vdW5UYWc6ICdZb3UgLyBZb3VyJyxcbiAgICBjYW1lcmFMYWJlbDogJ0RJUkVDVCBBRERSRVNTJyxcbiAgICBsZW5zU3BlYzogJzM1bW0gU1RBR0UgQ0FNJyxcbiAgICBhY2NlbnRDb2xvcjogJyNmNDcyYjYnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0aGlyZF9saW1pdGVkJyxcbiAgICBjYW1Db2RlOiAnQ0FNIDMnLFxuICAgIHNob3J0TmFtZTogJzNyZCBMaW1pdGVkJyxcbiAgICBmdWxsTmFtZTogJ1RoaXJkLVBlcnNvbiBMaW1pdGVkJyxcbiAgICBwcm9ub3VuVGFnOiAnSGUvU2hlIFx1MjAyMiAxIE1pbmQnLFxuICAgIGNhbWVyYUxhYmVsOiAnU0hPVUxERVIgQ0FNJyxcbiAgICBsZW5zU3BlYzogJzUwbW0gT1RTIENBTScsXG4gICAgYWNjZW50Q29sb3I6ICcjZmJiZjI0JyxcbiAgfSxcbiAge1xuICAgIGlkOiAndGhpcmRfb21uaXNjaWVudCcsXG4gICAgY2FtQ29kZTogJ0NBTSA0JyxcbiAgICBzaG9ydE5hbWU6ICczcmQgT21uaXNjaWVudCcsXG4gICAgZnVsbE5hbWU6ICdUaGlyZC1QZXJzb24gT21uaXNjaWVudCcsXG4gICAgcHJvbm91blRhZzogJ1RoZXkgXHUyMDIyIEFsbCBNaW5kcycsXG4gICAgY2FtZXJhTGFiZWw6ICdPVkVSSEVBRCBEUk9ORScsXG4gICAgbGVuc1NwZWM6ICcxNG1tIERST05FIENBTScsXG4gICAgYWNjZW50Q29sb3I6ICcjMzRkMzk5JyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBQT1ZfTUFQOiBSZWNvcmQ8UG92TW9kZSwgUG92TWV0YT4gPSB7XG4gIGZpcnN0OiBQT1ZfTU9ERVNbMF0sXG4gIHNlY29uZDogUE9WX01PREVTWzFdLFxuICB0aGlyZF9saW1pdGVkOiBQT1ZfTU9ERVNbMl0sXG4gIHRoaXJkX29tbmlzY2llbnQ6IFBPVl9NT0RFU1szXSxcbn07XG5cbmV4cG9ydCBjb25zdCBTQ0VORV9UQUtFUzogU2NlbmVUYWtlW10gPSBbXG4gIHtcbiAgICBpZDogJ3Rha2VfMDEnLFxuICAgIHRha2VOdW1iZXI6IDEsXG4gICAgdGl0bGU6ICdUaGUgVHJlZWhvdXNlIE1hcCcsXG4gICAgbG9jYXRpb25TbHVnOiAnSU5ULiBPQUsgVFJFRUhPVVNFIFx1MjAxNCBEQVknLFxuICAgIGNvcnJlY3RQb3Y6ICdmaXJzdCcsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ0knLCBjbHVlOiB7IGlkOiAncDEnLCBraW5kOiAncHJvbm91bicsIGxhYmVsOiAnSScgfSB9LFxuICAgICAgeyB0ZXh0OiAnIHVucm9sbGVkIHRoZSBjcmlua2xlZCBtYXAgYWNyb3NzICcgfSxcbiAgICAgIHsgdGV4dDogJ215JywgY2x1ZTogeyBpZDogJ3AyJywga2luZDogJ3Byb25vdW4nLCBsYWJlbDogJ215JyB9IH0sXG4gICAgICB7IHRleHQ6ICcga25lZXMgYW5kIGNsaWNrZWQgb24gdGhlIGJyYXNzIGZsYXNobGlnaHQuICcgfSxcbiAgICAgIHsgdGV4dDogJ0kgaG9wZWQgdGhpcyBjbHVlIHdvdWxkIGZpbmFsbHkgbGVhZCB1cyB0byB0aGUgc2VjcmV0IGxhdGNoJywgY2x1ZTogeyBpZDogJ3QxJywga2luZDogJ3Rob3VnaHQnLCBsYWJlbDogJ0kgaG9wZWQuLi4nIH0gfSxcbiAgICAgIHsgdGV4dDogJy4gXCJDb21lIGxvb2ssXCIgJyB9LFxuICAgICAgeyB0ZXh0OiAnSScsIGNsdWU6IHsgaWQ6ICdwMycsIGtpbmQ6ICdwcm9ub3VuJywgbGFiZWw6ICdJJyB9IH0sXG4gICAgICB7IHRleHQ6ICcgd2hpc3BlcmVkLCBiZWZvcmUgJyB9LFxuICAgICAgeyB0ZXh0OiAnd2UnLCBjbHVlOiB7IGlkOiAncDQnLCBraW5kOiAncHJvbm91bicsIGxhYmVsOiAnd2UnIH0gfSxcbiAgICAgIHsgdGV4dDogJyBsaWZ0ZWQgdGhlIGxvb3NlIGZsb29yYm9hcmQgdG9nZXRoZXIuJyB9LFxuICAgIF0sXG4gICAgc3VjY2Vzc05vdGU6ICdTcG90IG9uISBQcm9ub3VucyBsaWtlIFwiSVwiLCBcIm15XCIsIGFuZCBcIndlXCIgcHV0IHRoZSBjYW1lcmEgcmlnaHQgaW5zaWRlIHRoZSBuYXJyYXRvclxcJ3Mgb3duIGV5ZXMuJyxcbiAgICBoaW50VGlwOiAnTG9vayBhdCB3aG8gaXMgdGVsbGluZyB0aGUgc3RvcnlcdTIwMTRkbyB5b3Ugc3BvdCBcIklcIiwgXCJteVwiLCBvciBcIndlXCIgb3V0c2lkZSB0aGUgcXVvdGF0aW9uIG1hcmtzPycsXG4gICAgd3JvbmdOb3Rlczoge1xuICAgICAgZmlyc3Q6ICcnLFxuICAgICAgc2Vjb25kOiAnQ2hlY2sgdGhlIHByb25vdW5zISBUaGUgbmFycmF0b3IgaXNuXFwndCB0YWxraW5nIHRvIFwieW91XCJcdTIwMTR0aGV5IGFyZSB0ZWxsaW5nIHRoZWlyIG93biBzdG9yeSB1c2luZyBcIklcIiBhbmQgXCJ3ZVwiLicsXG4gICAgICB0aGlyZF9saW1pdGVkOiAnTm90IHF1aXRlISBUaGlyZC1wZXJzb24gdXNlcyBcImhlXCIsIFwic2hlXCIsIG9yIFwidGhleVwiLiBIZXJlLCB0aGUgbmFycmF0b3Igc2F5cyBcIklcIiBhbmQgXCJteVwiLicsXG4gICAgICB0aGlyZF9vbW5pc2NpZW50OiAnTG9vayBjbG9zZWx5IGF0IHRoZSBwcm9ub3Vuc1x1MjAxNHRoZSBuYXJyYXRvciBpcyBpbnNpZGUgdGhlIHNjZW5lIHNheWluZyBcIklcIiBhbmQgXCJ3ZVwiLCBub3QgZmxvYXRpbmcgYWJvdmUgZXZlcnlvbmUuJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICd0YWtlXzAyJyxcbiAgICB0YWtlTnVtYmVyOiAyLFxuICAgIHRpdGxlOiAnQ3VydGFpbiBDYWxsJyxcbiAgICBsb2NhdGlvblNsdWc6ICdJTlQuIFNDSE9PTCBUSEVBVEVSIFx1MjAxNCBOSUdIVCcsXG4gICAgY29ycmVjdFBvdjogJ3NlY29uZCcsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ1lvdScsIGNsdWU6IHsgaWQ6ICdwMScsIGtpbmQ6ICdwcm9ub3VuJywgbGFiZWw6ICdZb3UnIH0gfSxcbiAgICAgIHsgdGV4dDogJyBzdGVwIGludG8gdGhlIHdhcm0gZ29sZGVuIHNwb3RsaWdodCBhbmQgbG9vayBvdXQgYXQgdGhlIHF1aWV0IHJvd3Mgb2Ygc2VhdHMuICcgfSxcbiAgICAgIHsgdGV4dDogJ1lvdXInLCBjbHVlOiB7IGlkOiAncDInLCBraW5kOiAncHJvbm91bicsIGxhYmVsOiAnWW91cicgfSB9LFxuICAgICAgeyB0ZXh0OiAnIHNjcmlwdCB0cmVtYmxlcyBzbGlnaHRseSBpbiAnIH0sXG4gICAgICB7IHRleHQ6ICd5b3VyJywgY2x1ZTogeyBpZDogJ3AzJywga2luZDogJ3Byb25vdW4nLCBsYWJlbDogJ3lvdXInIH0gfSxcbiAgICAgIHsgdGV4dDogJyBoYW5kcy4gJyB9LFxuICAgICAgeyB0ZXh0OiAnWW91IHJlbWluZCB5b3Vyc2VsZiB0byBicmVhdGhlIGFuZCBzbWlsZSBhdCB0aGUgY3Jvd2QnLCBjbHVlOiB7IGlkOiAndDEnLCBraW5kOiAndGhvdWdodCcsIGxhYmVsOiAnWW91IHJlbWluZCB5b3Vyc2VsZi4uLicgfSB9LFxuICAgICAgeyB0ZXh0OiAnIGJlZm9yZSBzcGVha2luZyB0aGUgdmVyeSBmaXJzdCBsaW5lLicgfSxcbiAgICBdLFxuICAgIHN1Y2Nlc3NOb3RlOiAnQnJpbGxpYW50IGN1dCEgXCJZb3VcIiBhbmQgXCJ5b3VyXCIgcHVsbCB0aGUgYXVkaWVuY2Ugc3RyYWlnaHQgaW50byB0aGUgc3RvcnlcdTIwMTRjbGFzc2ljIFNlY29uZC1QZXJzb24gUE9WIScsXG4gICAgaGludFRpcDogJ05vdGljZSBob3cgdGhlIG5hcnJhdG9yIHNwZWFrcyBkaXJlY3RseSB0byB0aGUgcmVhZGVyIHVzaW5nIFwieW91XCIgYW5kIFwieW91clwiLicsXG4gICAgd3JvbmdOb3Rlczoge1xuICAgICAgZmlyc3Q6ICdDaGVjayB3aG8gaXMgYWN0aW5nIGluIHRoZSBzY2VuZVx1MjAxNHRoZSBuYXJyYXRvciBkb2VzblxcJ3Qgc2F5IFwiSVwiLiBUaGV5IGFyZSB0YWxraW5nIHN0cmFpZ2h0IHRvIFwieW91XCIhJyxcbiAgICAgIHNlY29uZDogJycsXG4gICAgICB0aGlyZF9saW1pdGVkOiAnTG9vayBhdCB0aGUgcHJvbm91bnMhIEluc3RlYWQgb2YgXCJoZVwiIG9yIFwic2hlXCIsIHRoZSBuYXJyYXRvciBwdXRzIFwieW91XCIgaW4gdGhlIHNwb3RsaWdodC4nLFxuICAgICAgdGhpcmRfb21uaXNjaWVudDogJ0FsbW9zdCEgQW4gb21uaXNjaWVudCBuYXJyYXRvciB1c2VzIFwiaGUvc2hlL3RoZXlcIi4gSGVyZSB0aGUgc2NyaXB0IHNwZWFrcyBkaXJlY3RseSB0byBcInlvdVwiLicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAndGFrZV8wMycsXG4gICAgdGFrZU51bWJlcjogMyxcbiAgICB0aXRsZTogJ1RoZSBNaXNzaW5nIFNrZXRjaGJvb2snLFxuICAgIGxvY2F0aW9uU2x1ZzogJ0lOVC4gU0NIT09MIEhBTExXQVkgXHUyMDE0IE1PUk5JTkcnLFxuICAgIGNvcnJlY3RQb3Y6ICd0aGlyZF9saW1pdGVkJyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnTWF5YSBjaGVja2VkICcgfSxcbiAgICAgIHsgdGV4dDogJ2hlcicsIGNsdWU6IHsgaWQ6ICdwMScsIGtpbmQ6ICdwcm9ub3VuJywgbGFiZWw6ICdoZXInIH0gfSxcbiAgICAgIHsgdGV4dDogJyBsb2NrZXIgYSB0aGlyZCB0aW1lLiAnIH0sXG4gICAgICB7IHRleHQ6ICdTaGUgd29ycmllZCBoZXIgY29taWMgc2tldGNoYm9vayB3YXMgZ29uZSBmb3IgZ29vZCcsIGNsdWU6IHsgaWQ6ICd0MScsIGtpbmQ6ICd0aG91Z2h0JywgbGFiZWw6ICdNYXlhIHdvcnJpZWQuLi4nIH0gfSxcbiAgICAgIHsgdGV4dDogJy4gRG93biB0aGUgaGFsbCwgTGVvIGxlYW5lZCBhZ2FpbnN0IHRoZSB3YWxsIHdpdGggYSBibGFuayBmYWNlLiAnIH0sXG4gICAgICB7IHRleHQ6ICdNYXlhIGNvdWxkblxcJ3QgdGVsbCB3aGF0IGhlIHdhcyB0aGlua2luZycsIGNsdWU6IHsgaWQ6ICd0MicsIGtpbmQ6ICd0aG91Z2h0JywgbGFiZWw6ICdPbmx5IE1heWFcXCdzIHZpZXcnIH0gfSxcbiAgICAgIHsgdGV4dDogJywgc28gJyB9LFxuICAgICAgeyB0ZXh0OiAnc2hlJywgY2x1ZTogeyBpZDogJ3AyJywga2luZDogJ3Byb25vdW4nLCBsYWJlbDogJ3NoZScgfSB9LFxuICAgICAgeyB0ZXh0OiAnIGh1cnJpZWQgdG93YXJkIHRoZSBhcnQgcm9vbSBhbG9uZS4nIH0sXG4gICAgXSxcbiAgICBzdWNjZXNzTm90ZTogJ0NsZWFuIHNob3VsZGVyIGNhbSEgV2UgdXNlIFwic2hlL2hlclwiIGFuZCBPTkxZIGhlYXIgTWF5YVxcJ3MgdGhvdWdodHNcdTIwMTRMZW9cXCdzIG1pbmQgc3RheXMgYSBteXN0ZXJ5LicsXG4gICAgaGludFRpcDogJ05vdGljZSB0aGUgdGhpcmQtcGVyc29uIHByb25vdW5zIChcInNoZS9oZXJcIikuIFdob3NlIHRob3VnaHRzIGNhbiB3ZSByZWFkXHUyMDE0anVzdCBNYXlhXFwncywgb3IgTGVvXFwncyB0b28/JyxcbiAgICB3cm9uZ05vdGVzOiB7XG4gICAgICBmaXJzdDogJ0NoZWNrIHRoZSBwcm9ub3VucyEgVGhlIG5hcnJhdG9yIHNheXMgXCJNYXlhXCIgYW5kIFwic2hlXCIsIG5ldmVyIFwiSVwiIG9yIFwid2VcIi4nLFxuICAgICAgc2Vjb25kOiAnTG9vayBhdCB0aGUgcHJvbm91bnNcdTIwMTR0aGVyZSBpcyBubyBcInlvdVwiIGhlcmUuIFdlIGFyZSB3YXRjaGluZyBNYXlhIGZyb20gb3V0c2lkZS4nLFxuICAgICAgdGhpcmRfbGltaXRlZDogJycsXG4gICAgICB0aGlyZF9vbW5pc2NpZW50OiAnU28gY2xvc2UhIFdlIGtub3cgTWF5YVxcJ3Mgd29ycmllcywgYnV0IHdlIGRvIE5PVCBrbm93IHdoYXQgTGVvIGlzIHRoaW5raW5nXHUyMDE0c28gdGhlIGNhbWVyYSBpcyBMaW1pdGVkIHRvIG9uZSBtaW5kLicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAndGFrZV8wNCcsXG4gICAgdGFrZU51bWJlcjogNCxcbiAgICB0aXRsZTogJ1NjaWVuY2UgRmFpciBSaXZhbHMnLFxuICAgIGxvY2F0aW9uU2x1ZzogJ0lOVC4gR1lNTkFTSVVNIFx1MjAxNCBBRlRFUk5PT04nLFxuICAgIGNvcnJlY3RQb3Y6ICd0aGlyZF9vbW5pc2NpZW50JyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnU2FtIGFkanVzdGVkICcgfSxcbiAgICAgIHsgdGV4dDogJ2hpcycsIGNsdWU6IHsgaWQ6ICdwMScsIGtpbmQ6ICdwcm9ub3VuJywgbGFiZWw6ICdoaXMnIH0gfSxcbiAgICAgIHsgdGV4dDogJyB2b2xjYW5vIG1vZGVsLCAnIH0sXG4gICAgICB7IHRleHQ6ICdzZWNyZXRseSB3aXNoaW5nIGl0IHdvdWxkblxcJ3QgZml6emxlIG91dCBpbiBmcm9udCBvZiB0aGUganVkZ2VzJywgY2x1ZTogeyBpZDogJ3QxJywga2luZDogJ3Rob3VnaHQnLCBsYWJlbDogJ1NhbVxcJ3Mgc2VjcmV0IHdpc2gnIH0gfSxcbiAgICAgIHsgdGV4dDogJy4gVHdvIHRhYmxlcyBvdmVyLCBQcml5YSBzbWlsZWQgY2FsbWx5LCB0aG91Z2ggJyB9LFxuICAgICAgeyB0ZXh0OiAnc2hlIHNpbGVudGx5IGhvcGVkIGhlciBzb2xhciByb2JvdCB3b3VsZCBmaW5hbGx5IHNwaW4nLCBjbHVlOiB7IGlkOiAndDInLCBraW5kOiAndGhvdWdodCcsIGxhYmVsOiAnUHJpeWFcXCdzIHNpbGVudCBob3BlJyB9IH0sXG4gICAgICB7IHRleHQ6ICcuIE5laXRoZXIgb2YgJyB9LFxuICAgICAgeyB0ZXh0OiAndGhlbScsIGNsdWU6IHsgaWQ6ICdwMicsIGtpbmQ6ICdwcm9ub3VuJywgbGFiZWw6ICd0aGVtJyB9IH0sXG4gICAgICB7IHRleHQ6ICcga25ldyB0aGUganVkZ2VzIHdlcmUgYWxyZWFkeSBpbXByZXNzZWQgYnkgYm90aC4nIH0sXG4gICAgXSxcbiAgICBzdWNjZXNzTm90ZTogJ092ZXJoZWFkIGRyb25lIGxvY2tlZCEgVGhlIG5hcnJhdG9yIGZsb2F0cyBhYm92ZSB0aGUgZ3ltIGFuZCBrbm93cyBCT1RIIFNhbVxcJ3MgYW5kIFByaXlhXFwncyBzZWNyZXQgdGhvdWdodHMuJyxcbiAgICBoaW50VGlwOiAnQ291bnQgaG93IG1hbnkgY2hhcmFjdGVyc1xcJyBzZWNyZXQgdGhvdWdodHMgdGhlIG5hcnJhdG9yIHJldmVhbHNcdTIwMTRvbmUgbWluZCBvciBtdWx0aXBsZSBtaW5kcz8nLFxuICAgIHdyb25nTm90ZXM6IHtcbiAgICAgIGZpcnN0OiAnQ2hlY2sgdGhlIHByb25vdW5zISBUaGUgbmFycmF0b3IgdXNlcyBcImhpc1wiLCBcInNoZVwiLCBhbmQgXCJ0aGVtXCJcdTIwMTRuZXZlciBcIklcIiBvciBcIndlXCIuJyxcbiAgICAgIHNlY29uZDogJ1RoZXJlXFwncyBubyBcInlvdVwiIGluIHRoaXMgZXhjZXJwdFx1MjAxNHRoZSBuYXJyYXRvciBpcyB3YXRjaGluZyBTYW0gYW5kIFByaXlhIGZyb20gYWJvdmUuJyxcbiAgICAgIHRoaXJkX2xpbWl0ZWQ6ICdMb29rIGNsb3NlbHkgYXQgdGhlIHRob3VnaHQgY2x1ZXMhIFRoZSBuYXJyYXRvciBrbm93cyBTYW1cXCdzIHNlY3JldCB3aXNoIEFORCBQcml5YVxcJ3Mgc2lsZW50IGhvcGVcdTIwMTR0aGF0XFwncyBBTEwta25vd2luZyEnLFxuICAgICAgdGhpcmRfb21uaXNjaWVudDogJycsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAndGFrZV8wNScsXG4gICAgdGFrZU51bWJlcjogNSxcbiAgICB0aXRsZTogJ01pZG5pZ2h0IENhbXBmaXJlJyxcbiAgICBsb2NhdGlvblNsdWc6ICdFWFQuIFBJTkVXT09EUyBDQU1QIFx1MjAxNCBOSUdIVCcsXG4gICAgY29ycmVjdFBvdjogJ2ZpcnN0JyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnU3BhcmtzIGRyaWZ0ZWQgdXAgaW50byB0aGUgZGFyayBwaW5lcyBhcyAnIH0sXG4gICAgICB7IHRleHQ6ICd3ZScsIGNsdWU6IHsgaWQ6ICdwMScsIGtpbmQ6ICdwcm9ub3VuJywgbGFiZWw6ICd3ZScgfSB9LFxuICAgICAgeyB0ZXh0OiAnIHRvYXN0ZWQgbWFyc2htYWxsb3dzLiBXaGVuIGEgdHdpZyBzbmFwcGVkIGJlaGluZCAnIH0sXG4gICAgICB7IHRleHQ6ICdvdXInLCBjbHVlOiB7IGlkOiAncDInLCBraW5kOiAncHJvbm91bicsIGxhYmVsOiAnb3VyJyB9IH0sXG4gICAgICB7IHRleHQ6ICcgdGVudCwgJyB9LFxuICAgICAgeyB0ZXh0OiAnSSBmZWx0IG15IGhlYXJ0IHRodW1wIGxpa2UgYSBzbmFyZSBkcnVtJywgY2x1ZTogeyBpZDogJ3QxJywga2luZDogJ3Rob3VnaHQnLCBsYWJlbDogJ0kgZmVsdCBteSBoZWFydC4uLicgfSB9LFxuICAgICAgeyB0ZXh0OiAnLiBUaGVuIGEgdGlueSByYWNjb29uIHdhZGRsZWQgb3V0LCBhbmQgJyB9LFxuICAgICAgeyB0ZXh0OiAnSScsIGNsdWU6IHsgaWQ6ICdwMycsIGtpbmQ6ICdwcm9ub3VuJywgbGFiZWw6ICdJJyB9IH0sXG4gICAgICB7IHRleHQ6ICcgYnVyc3Qgb3V0IGxhdWdoaW5nLicgfSxcbiAgICBdLFxuICAgIHN1Y2Nlc3NOb3RlOiAnR3JlYXQgdGFrZSEgXCJXZVwiLCBcIm91clwiLCBhbmQgXCJJXCIga2VlcCB0aGUgbGVucyByaWdodCBiZWhpbmQgdGhlIHN0b3J5dGVsbGVyXFwncyBvd24gZXllcy4nLFxuICAgIGhpbnRUaXA6ICdTcG90IHRoZSBwcm9ub3VucyBcIndlXCIsIFwib3VyXCIsIGFuZCBcIklcIlx1MjAxNHRoZSBuYXJyYXRvciBpcyByaWdodCB0aGVyZSBhdCB0aGUgY2FtcGZpcmUhJyxcbiAgICB3cm9uZ05vdGVzOiB7XG4gICAgICBmaXJzdDogJycsXG4gICAgICBzZWNvbmQ6ICdUaGUgbmFycmF0b3IgaXNuXFwndCBhZGRyZXNzaW5nIFwieW91XCJcdTIwMTR0aGV5IGFyZSBzaGFyaW5nIHdoYXQgaGFwcGVuZWQgdG8gXCJ1c1wiIHVzaW5nIFwid2VcIiBhbmQgXCJJXCIuJyxcbiAgICAgIHRoaXJkX2xpbWl0ZWQ6ICdXYXRjaCB0aG9zZSBwcm9ub3VucyEgXCJXZVwiLCBcIm91clwiLCBhbmQgXCJJXCIgbWVhbiB0aGUgbmFycmF0b3IgaXMgYSBjaGFyYWN0ZXIgaW5zaWRlIHRoZSBzY2VuZS4nLFxuICAgICAgdGhpcmRfb21uaXNjaWVudDogJ05vdCBxdWl0ZSEgVGhlIG5hcnJhdG9yIHVzZXMgXCJJXCIgYW5kIFwid2VcIiBhbmQgb25seSBzaGFyZXMgdGhlaXIgb3duIHJhY2luZyBoZWFydC4nLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Rha2VfMDYnLFxuICAgIHRha2VOdW1iZXI6IDYsXG4gICAgdGl0bGU6ICdUaGUgTXlzdGVyeSBEb29yJyxcbiAgICBsb2NhdGlvblNsdWc6ICdJTlQuIE1VU0VVTSBCQVNFTUVOVCBcdTIwMTQgREFZJyxcbiAgICBjb3JyZWN0UG92OiAnc2Vjb25kJyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnQXQgdGhlIGVuZCBvZiB0aGUgY29ycmlkb3IsICcgfSxcbiAgICAgIHsgdGV4dDogJ3lvdScsIGNsdWU6IHsgaWQ6ICdwMScsIGtpbmQ6ICdwcm9ub3VuJywgbGFiZWw6ICd5b3UnIH0gfSxcbiAgICAgIHsgdGV4dDogJyBkaXNjb3ZlciB0d28gcGFpbnRlZCBkb29yczogb25lIGNvYmFsdCBibHVlLCBvbmUgYnJpZ2h0IGdvbGQuICcgfSxcbiAgICAgIHsgdGV4dDogJ1lvdSB3b25kZXIgd2hpY2ggaGFuZGxlIGhpZGVzIHRoZSBicmFzcyBjb21wYXNzJywgY2x1ZTogeyBpZDogJ3QxJywga2luZDogJ3Rob3VnaHQnLCBsYWJlbDogJ1lvdSB3b25kZXIuLi4nIH0gfSxcbiAgICAgIHsgdGV4dDogJy4gVGFraW5nIGEgc3RlYWR5IHN0ZXAgZm9yd2FyZCwgJyB9LFxuICAgICAgeyB0ZXh0OiAneW91JywgY2x1ZTogeyBpZDogJ3AyJywga2luZDogJ3Byb25vdW4nLCBsYWJlbDogJ3lvdScgfSB9LFxuICAgICAgeyB0ZXh0OiAnIHJlYWNoIG91dCAnIH0sXG4gICAgICB7IHRleHQ6ICd5b3VyJywgY2x1ZTogeyBpZDogJ3AzJywga2luZDogJ3Byb25vdW4nLCBsYWJlbDogJ3lvdXInIH0gfSxcbiAgICAgIHsgdGV4dDogJyBoYW5kIGFuZCB0dXJuIHRoZSBibHVlIGtub2IuJyB9LFxuICAgIF0sXG4gICAgc3VjY2Vzc05vdGU6ICdEaXJlY3QgYWRkcmVzcyBuYWlsZWQhIENob29zZS15b3VyLW93bi1hZHZlbnR1cmUgc2NlbmVzIHVzZSBcInlvdVwiIGFuZCBcInlvdXJcIiB0byBtYWtlIHRoZSByZWFkZXIgdGhlIHN0YXIuJyxcbiAgICBoaW50VGlwOiAnV2hvIGlzIGNob29zaW5nIGJldHdlZW4gdGhlIGJsdWUgYW5kIGdvbGQgZG9vcnM/IExvb2sgZm9yIHRoZSByZXBlYXRlZCBwcm9ub3VuIScsXG4gICAgd3JvbmdOb3Rlczoge1xuICAgICAgZmlyc3Q6ICdDaGVjayB0aGUgcHJvbm91bnNcdTIwMTR0aGVyZSBpcyBubyBcIklcIiBvciBcIndlXCIuIFRoZSBzY3JpcHQgaXMgZ3VpZGluZyBcInlvdVwiIScsXG4gICAgICBzZWNvbmQ6ICcnLFxuICAgICAgdGhpcmRfbGltaXRlZDogJ0xvb2sgYXQgdGhlIHByb25vdW5zIGFnYWluOiBpbnN0ZWFkIG9mIFwiaGVcIiBvciBcInNoZVwiLCB0aGUgbmFycmF0b3IgdGFsa3MgZGlyZWN0bHkgdG8gXCJ5b3VcIi4nLFxuICAgICAgdGhpcmRfb21uaXNjaWVudDogJ05vdCBhbiBvdmVyaGVhZCBkcm9uZVx1MjAxNHRoaXMgbmFycmF0b3Igc3BlYWtzIHN0cmFpZ2h0IHRvIFwieW91XCIgbGlrZSBhIGdhbWUgaG9zdCEnLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Rha2VfMDcnLFxuICAgIHRha2VOdW1iZXI6IDcsXG4gICAgdGl0bGU6ICdUaGUgTG9zdCBQdXBweScsXG4gICAgbG9jYXRpb25TbHVnOiAnRVhULiBNQVBMRSBQQVJLIFx1MjAxNCBFVkVOSU5HJyxcbiAgICBjb3JyZWN0UG92OiAndGhpcmRfbGltaXRlZCcsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdGV4dDogJ0Rldm9uIGtuZWx0IGJlc2lkZSB0aGUgc2hpdmVyaW5nIHRlcnJpZXIgYW5kIGNoZWNrZWQgJyB9LFxuICAgICAgeyB0ZXh0OiAnaGlzJywgY2x1ZTogeyBpZDogJ3AxJywga2luZDogJ3Byb25vdW4nLCBsYWJlbDogJ2hpcycgfSB9LFxuICAgICAgeyB0ZXh0OiAnIGNvbGxhci4gJyB9LFxuICAgICAgeyB0ZXh0OiAnRGV2b24gd29uZGVyZWQgaWYgdGhlIHB1cHB5IGhhZCB3YW5kZXJlZCBmYXIgZnJvbSBob21lJywgY2x1ZTogeyBpZDogJ3QxJywga2luZDogJ3Rob3VnaHQnLCBsYWJlbDogJ0Rldm9uIHdvbmRlcmVkLi4uJyB9IH0sXG4gICAgICB7IHRleHQ6ICcuIEFjcm9zcyB0aGUgcGF0aCwgYSBqb2dnZXIgc2xvd2VkIGRvd24gYW5kIHNxdWludGVkLCB0aG91Z2ggJyB9LFxuICAgICAgeyB0ZXh0OiAnRGV2b24gaGFkIG5vIGlkZWEgd2hldGhlciBzaGUgcmVjb2duaXplZCB0aGUgZG9nJywgY2x1ZTogeyBpZDogJ3QyJywga2luZDogJ3Rob3VnaHQnLCBsYWJlbDogJ0pvZ2dlclxcJ3MgbWluZCBoaWRkZW4nIH0gfSxcbiAgICAgIHsgdGV4dDogJy4gR2VudGx5LCAnIH0sXG4gICAgICB7IHRleHQ6ICdoZScsIGNsdWU6IHsgaWQ6ICdwMicsIGtpbmQ6ICdwcm9ub3VuJywgbGFiZWw6ICdoZScgfSB9LFxuICAgICAgeyB0ZXh0OiAnIHdhdmVkIGhlciBvdmVyLicgfSxcbiAgICBdLFxuICAgIHN1Y2Nlc3NOb3RlOiAnUGVyZmVjdCBzaG91bGRlciBjYW0hIFdlIHN0aWNrIGNsb3NlIHRvIERldm9uIChcImhlL2hpc1wiKSBhbmQgb25seSBrbm93IGhpcyB0aG91Z2h0cywgbm90IHRoZSBqb2dnZXJcXCdzLicsXG4gICAgaGludFRpcDogJ1dlIHNlZSBcImhlXCIgYW5kIFwiaGlzXCIgKFRoaXJkLVBlcnNvbikuIENhbiB0aGUgbmFycmF0b3IgcmVhZCB0aGUgam9nZ2VyXFwncyBtaW5kLCBvciBvbmx5IERldm9uXFwncz8nLFxuICAgIHdyb25nTm90ZXM6IHtcbiAgICAgIGZpcnN0OiAnTG9vayBhdCB0aGUgcHJvbm91bnNcdTIwMTR0aGUgbmFycmF0b3Igc2F5cyBcIkRldm9uXCIgYW5kIFwiaGVcIiwgbm90IFwiSVwiLicsXG4gICAgICBzZWNvbmQ6ICdObyBcInlvdVwiIGhlcmUhIFRoZSBjYW1lcmEgZm9sbG93cyBEZXZvbiBmcm9tIG91dHNpZGUuJyxcbiAgICAgIHRoaXJkX2xpbWl0ZWQ6ICcnLFxuICAgICAgdGhpcmRfb21uaXNjaWVudDogJ0NoZWNrIHRoZSBzZWNvbmQgdGhvdWdodCBjbHVlOiBEZXZvbiBoYXMgXCJubyBpZGVhXCIgd2hhdCB0aGUgam9nZ2VyIHRoaW5rcy4gV2Ugb25seSBrbm93IE9ORSBjaGFyYWN0ZXJcXCdzIG1pbmQhJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICd0YWtlXzA4JyxcbiAgICB0YWtlTnVtYmVyOiA4LFxuICAgIHRpdGxlOiAnVGhlIEZpbmFsIFJlbGF5JyxcbiAgICBsb2NhdGlvblNsdWc6ICdFWFQuIFRSQUNLIEZJRUxEIFx1MjAxNCBEQVknLFxuICAgIGNvcnJlY3RQb3Y6ICd0aGlyZF9vbW5pc2NpZW50JyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnVGVzc2EgZ3JpcHBlZCB0aGUgYmF0b24gdGlnaHRseTsgJyB9LFxuICAgICAgeyB0ZXh0OiAnc2hlIGRvdWJ0ZWQgaGVyIGxlZ3MgaGFkIG9uZSBtb3JlIHNwcmludCBsZWZ0JywgY2x1ZTogeyBpZDogJ3QxJywga2luZDogJ3Rob3VnaHQnLCBsYWJlbDogJ1Rlc3NhXFwncyBkb3VidCcgfSB9LFxuICAgICAgeyB0ZXh0OiAnLiBBaGVhZCBhdCB0aGUgaGFuZG9mZiBsaW5lLCBNYXJjdXMgYm91bmNlZCBvbiAnIH0sXG4gICAgICB7IHRleHQ6ICdoaXMnLCBjbHVlOiB7IGlkOiAncDEnLCBraW5kOiAncHJvbm91bicsIGxhYmVsOiAnaGlzJyB9IH0sXG4gICAgICB7IHRleHQ6ICcgdG9lcywgJyB9LFxuICAgICAgeyB0ZXh0OiAnc2VjcmV0bHkgY2hlZXJpbmcgZm9yIGhlciB3aXRoIGFsbCBoaXMgaGVhcnQnLCBjbHVlOiB7IGlkOiAndDInLCBraW5kOiAndGhvdWdodCcsIGxhYmVsOiAnTWFyY3VzXFwncyBzZWNyZXQgY2hlZXInIH0gfSxcbiAgICAgIHsgdGV4dDogJy4gQmVzaWRlIHRoZSBibGVhY2hlcnMsIENvYWNoIExpbiBzbWlsZWQgYmVjYXVzZSAnIH0sXG4gICAgICB7IHRleHQ6ICdzaGUga25ldyB0aGV5IHdlcmUgYWJvdXQgdG8gYmVhdCB0aGVpciByZWNvcmQnLCBjbHVlOiB7IGlkOiAndDMnLCBraW5kOiAndGhvdWdodCcsIGxhYmVsOiAnQ29hY2ggTGluIGtuZXcnIH0gfSxcbiAgICAgIHsgdGV4dDogJy4nIH0sXG4gICAgXSxcbiAgICBzdWNjZXNzTm90ZTogJ0FsbC1rbm93aW5nIGRyb25lIHNob3QhIFdlIGhlYXIgVGVzc2FcXCdzIGRvdWJ0LCBNYXJjdXNcXCdzIHNlY3JldCBjaGVlciwgQU5EIENvYWNoIExpblxcJ3MgY29uZmlkZW5jZSBhbGwgYXQgb25jZS4nLFxuICAgIGhpbnRUaXA6ICdDb3VudCB0aGUgbWluZHMgd2UgcGVlayBpbnNpZGU6IFRlc3NhLCBNYXJjdXMsIGFuZCBDb2FjaCBMaW4hIFRoYXRcXCdzIGEgYmlnIGNsdWUuJyxcbiAgICB3cm9uZ05vdGVzOiB7XG4gICAgICBmaXJzdDogJ1RoZSBuYXJyYXRvciB1c2VzIFwic2hlXCIsIFwiaGlzXCIsIGFuZCBcInRoZXlcIlx1MjAxNG5vdCBcIklcIiBvciBcIndlXCIuJyxcbiAgICAgIHNlY29uZDogJ1RoZXJlIGlzIG5vIFwieW91XCIgYWRkcmVzc2luZyB0aGUgcmVhZGVyIGhlcmVcdTIwMTRpdFxcJ3MgYSB0aGlyZC1wZXJzb24gc3RvcnkuJyxcbiAgICAgIHRoaXJkX2xpbWl0ZWQ6ICdDb3VudCBob3cgbWFueSBjaGFyYWN0ZXJzXFwnIGlubmVyIHRob3VnaHRzIHdlIHJlYWQhIFdlIHBlZWsgaW5zaWRlIFRlc3NhLCBNYXJjdXMsIEFORCBDb2FjaCBMaW5cdTIwMTRtb3JlIHRoYW4gb25lIG1pbmQhJyxcbiAgICAgIHRoaXJkX29tbmlzY2llbnQ6ICcnLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Rha2VfMDknLFxuICAgIHRha2VOdW1iZXI6IDksXG4gICAgdGl0bGU6ICdUaGUgQXR0aWMgS2V5JyxcbiAgICBsb2NhdGlvblNsdWc6ICdJTlQuIERVU1RZIEFUVElDIFx1MjAxNCBSQUlOWSBEQVknLFxuICAgIGNvcnJlY3RQb3Y6ICd0aGlyZF9saW1pdGVkJyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnTm9yYSBzbGlkIHRoZSBzaWx2ZXIga2V5IGludG8gdGhlIHRydW5rLiAnIH0sXG4gICAgICB7IHRleHQ6ICdTaGUgZmVsdCBhIHNoaXZlciBvZiBleGNpdGVtZW50IGFzIHRoZSBsb2NrIGNsaWNrZWQgb3BlbicsIGNsdWU6IHsgaWQ6ICd0MScsIGtpbmQ6ICd0aG91Z2h0JywgbGFiZWw6ICdOb3JhIGZlbHQgZXhjaXRlbWVudCcgfSB9LFxuICAgICAgeyB0ZXh0OiAnLiBCZXNpZGUgJyB9LFxuICAgICAgeyB0ZXh0OiAnaGVyJywgY2x1ZTogeyBpZDogJ3AxJywga2luZDogJ3Byb25vdW4nLCBsYWJlbDogJ2hlcicgfSB9LFxuICAgICAgeyB0ZXh0OiAnLCBoZXIgYnJvdGhlciBFbGkgcmFpc2VkIGFuIGV5ZWJyb3cgYW5kIGZvbGRlZCBoaXMgYXJtcy4gJyB9LFxuICAgICAgeyB0ZXh0OiAnTm9yYSBndWVzc2VkIGhlIHdhcyB0cnlpbmcgdG8gYWN0IHVuaW1wcmVzc2VkJywgY2x1ZTogeyBpZDogJ3QyJywga2luZDogJ3Rob3VnaHQnLCBsYWJlbDogJ09ubHkgZ3Vlc3NpbmcgRWxpJyB9IH0sXG4gICAgICB7IHRleHQ6ICcsIHNvICcgfSxcbiAgICAgIHsgdGV4dDogJ3NoZScsIGNsdWU6IHsgaWQ6ICdwMicsIGtpbmQ6ICdwcm9ub3VuJywgbGFiZWw6ICdzaGUnIH0gfSxcbiAgICAgIHsgdGV4dDogJyBsaWZ0ZWQgdGhlIGxpZCB3aXRoIGEgZ3Jpbi4nIH0sXG4gICAgXSxcbiAgICBzdWNjZXNzTm90ZTogJ1NoYXJwIGRpcmVjdG9yXFwncyBleWUhIE5vcmEgb25seSAqZ3Vlc3Nlcyogd2hhdCBFbGkgZmVlbHNcdTIwMTR3ZSBvbmx5IHRydWx5IGhhdmUgYWNjZXNzIHRvIE5vcmFcXCdzIG1pbmQuJyxcbiAgICBoaW50VGlwOiAnTm90aWNlIHRoZSB3b3JkIFwiZ3Vlc3NlZFwiXHUyMDE0ZG9lcyB0aGUgbmFycmF0b3IgdHJ1bHkga25vdyBFbGlcXCdzIHRob3VnaHRzLCBvciBvbmx5IE5vcmFcXCdzPycsXG4gICAgd3JvbmdOb3Rlczoge1xuICAgICAgZmlyc3Q6ICdUaGUgbmFycmF0b3IgdXNlcyBcIk5vcmFcIiwgXCJzaGVcIiwgYW5kIFwiaGVyXCJcdTIwMTRuZXZlciBcIklcIiBvciBcIm15XCIuJyxcbiAgICAgIHNlY29uZDogJ05vIFwieW91XCIgaGVyZVx1MjAxNHRoaXMgaXMgVGhpcmQtUGVyc29uLicsXG4gICAgICB0aGlyZF9saW1pdGVkOiAnJyxcbiAgICAgIHRoaXJkX29tbmlzY2llbnQ6ICdUcmlja3kgb25lISBMb29rIGNsb3NlbHk6IE5vcmEgb25seSBcImd1ZXNzZWRcIiB3aGF0IEVsaSBmZWx0LiBXZSBuZXZlciBhY3R1YWxseSBlbnRlciBFbGlcXCdzIG1pbmRcdTIwMTRvbmx5IE5vcmFcXCdzIScsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAndGFrZV8xMCcsXG4gICAgdGFrZU51bWJlcjogMTAsXG4gICAgdGl0bGU6ICdUaGUgU3VycHJpc2UgUGFydHknLFxuICAgIGxvY2F0aW9uU2x1ZzogJ0lOVC4gTElWSU5HIFJPT00gXHUyMDE0IEVWRU5JTkcnLFxuICAgIGNvcnJlY3RQb3Y6ICd0aGlyZF9vbW5pc2NpZW50JyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0ZXh0OiAnV2Fsa2luZyB1cCB0aGUgcG9yY2ggc3RlcHMsIEphZGVuIHNpZ2hlZDsgJyB9LFxuICAgICAgeyB0ZXh0OiAnaGUgd2FzIHN1cmUgZXZlcnlvbmUgaGFkIGZvcmdvdHRlbiBoaXMgYmlydGhkYXknLCBjbHVlOiB7IGlkOiAndDEnLCBraW5kOiAndGhvdWdodCcsIGxhYmVsOiAnSmFkZW5cXCdzIGJlbGllZicgfSB9LFxuICAgICAgeyB0ZXh0OiAnLiBJbnNpZGUgYmVoaW5kIHRoZSBzb2ZhLCBFbGVuYSBjb3ZlcmVkICcgfSxcbiAgICAgIHsgdGV4dDogJ2hlcicsIGNsdWU6IHsgaWQ6ICdwMScsIGtpbmQ6ICdwcm9ub3VuJywgbGFiZWw6ICdoZXInIH0gfSxcbiAgICAgIHsgdGV4dDogJyBtb3V0aCwgJyB9LFxuICAgICAgeyB0ZXh0OiAndGhyaWxsZWQgdG8ga25vdyB0aGUgY2hvY29sYXRlIGNha2Ugd2FzIGdsb3dpbmcgd2l0aCBjYW5kbGVzJywgY2x1ZTogeyBpZDogJ3QyJywga2luZDogJ3Rob3VnaHQnLCBsYWJlbDogJ0VsZW5hXFwncyB0aHJpbGwnIH0gfSxcbiAgICAgIHsgdGV4dDogJy4gRXZlbiB0aGUgZmFtaWx5IGRvZyB0aHVtcGVkICcgfSxcbiAgICAgIHsgdGV4dDogJ2hpcycsIGNsdWU6IHsgaWQ6ICdwMicsIGtpbmQ6ICdwcm9ub3VuJywgbGFiZWw6ICdoaXMnIH0gfSxcbiAgICAgIHsgdGV4dDogJyB0YWlsLCAnIH0sXG4gICAgICB7IHRleHQ6ICdlYWdlcmx5IGhvcGluZyBzb21lb25lIHdvdWxkIGRyb3AgYSBjcnVtYicsIGNsdWU6IHsgaWQ6ICd0MycsIGtpbmQ6ICd0aG91Z2h0JywgbGFiZWw6ICdEb2dcXCdzIGhvcGUnIH0gfSxcbiAgICAgIHsgdGV4dDogJy4nIH0sXG4gICAgXSxcbiAgICBzdWNjZXNzTm90ZTogJ01hc3RlcnBpZWNlIHdyYXAhIFRoZSBvbW5pc2NpZW50IGRyb25lIHJldmVhbHMgSmFkZW4gb3V0c2lkZSwgRWxlbmEgYmVoaW5kIHRoZSBzb2ZhLCBBTkQgZXZlbiB0aGUgZG9nXFwncyBzZWNyZXQgaG9wZXMhJyxcbiAgICBoaW50VGlwOiAnV2Ugc2VlIGluc2lkZSBKYWRlblxcJ3MgaGVhZCBvdXRzaWRlIEFORCBFbGVuYVxcJ3MgaGVhZCBpbnNpZGUgKHBsdXMgdGhlIGRvZyEpLiBXaGljaCBjYW1lcmEgc2VlcyBhbGwgbWluZHM/JyxcbiAgICB3cm9uZ05vdGVzOiB7XG4gICAgICBmaXJzdDogJ0NoZWNrIHRoZSBwcm9ub3Vuc1x1MjAxNFwiaGVcIiBhbmQgXCJoZXJcIiB0ZWxsIHVzIHRoaXMgaXMgVGhpcmQtUGVyc29uLCBub3QgXCJJL3dlXCIuJyxcbiAgICAgIHNlY29uZDogJ1RoZSBuYXJyYXRvciBpc25cXCd0IHRhbGtpbmcgdG8gXCJ5b3VcIlx1MjAxNHdlXFwncmUgd2F0Y2hpbmcgSmFkZW4gYW5kIEVsZW5hLicsXG4gICAgICB0aGlyZF9saW1pdGVkOiAnTG9vayBhdCB0aGUgdHdvIHNpZGVzIG9mIHRoZSBkb29yISBUaGUgbmFycmF0b3Iga25vd3MgSmFkZW5cXCdzIHRob3VnaHRzIG91dHNpZGUgQU5EIEVsZW5hXFwncyB0aG91Z2h0cyBpbnNpZGVcdTIwMTRhbGwta25vd2luZyEnLFxuICAgICAgdGhpcmRfb21uaXNjaWVudDogJycsXG4gICAgfSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgUE9WX01BUCwgUE9WX01PREVTIH0gZnJvbSAnLi9zY2VuZXNEYXRhJztcbmltcG9ydCB0eXBlIHsgUG92TW9kZSwgU2NyZWVuTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIE1vbml0b3JSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBpbWFnZXM6IFJlY29yZDxzdHJpbmcsIEhUTUxJbWFnZUVsZW1lbnQ+ID0ge307XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBhY3RpdmVQb3Y6IFBvdk1vZGUgPSAnZmlyc3QnO1xuICBwcml2YXRlIHNjcmVlbk1vZGU6IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHRpbWUgPSAwO1xuICBwcml2YXRlIHN3aXRjaEZsYXNoID0gMDtcbiAgcHJpdmF0ZSBzdGFtcFByb2dyZXNzID0gMDtcbiAgcHJpdmF0ZSBzdGFtcEFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHNoYWtlVGltZXIgPSAwO1xuICBwcml2YXRlIHdyb25nRmxhc2ggPSAwO1xuICBwcml2YXRlIHRha2VOdW1iZXIgPSAxO1xuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHJlc2l6ZU9ic2VydmVyOiBSZXNpemVPYnNlcnZlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdpZHRoID0gNjQwO1xuICBwcml2YXRlIGhlaWdodCA9IDM2MDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY29udGV4dCBmb3Igc3R1ZGlvIG1vbml0b3InKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjdHg7XG4gICAgdGhpcy5zZXR1cFJlc2l6ZSgpO1xuICB9XG5cbiAgYXN5bmMgbG9hZEFzc2V0cygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICBjb25zdCBtYW5pZmVzdDogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgICAgIGJnX2ZpcnN0OiAnYXNzZXRzL2JhY2tncm91bmRzL3Bvdl9maXJzdF9wZXJzb24ucG5nJyxcbiAgICAgIGJnX3NlY29uZDogJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9wb3Zfc2Vjb25kX3BlcnNvbi5wbmcnLFxuICAgICAgYmdfdGhpcmRfbGltaXRlZDogJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9wb3ZfdGhpcmRfbGltaXRlZC5wbmcnLFxuICAgICAgYmdfdGhpcmRfb21uaXNjaWVudDogJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9wb3ZfdGhpcmRfb21uaXNjaWVudC5wbmcnLFxuICAgICAgYmdfc3R1ZGlvOiAnYXNzZXRzL2JhY2tncm91bmRzL3N0dWRpb19iYWNrZHJvcC5wbmcnLFxuICAgICAgc3ByX2hhbmRzOiAnYXNzZXRzL3Nwcml0ZXMvcG92X2hhbmRzLnBuZycsXG4gICAgICBzcHJfZnJvbnQ6ICdhc3NldHMvc3ByaXRlcy9hY3Rvcl9mcm9udC5wbmcnLFxuICAgICAgc3ByX3Nob3VsZGVyOiAnYXNzZXRzL3Nwcml0ZXMvYWN0b3Jfc2hvdWxkZXIucG5nJyxcbiAgICAgIHNwcl90b3Bkb3duOiAnYXNzZXRzL3Nwcml0ZXMvYWN0b3JfdG9wZG93bi5wbmcnLFxuICAgIH07XG5cbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKG1hbmlmZXN0KS5tYXAoXG4gICAgICAgIChba2V5LCBzcmNdKSA9PlxuICAgICAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBpbWcgPSBuZXcgSW1hZ2UoKTtcbiAgICAgICAgICAgIGltZy5vbmxvYWQgPSAoKSA9PiB7XG4gICAgICAgICAgICAgIHRoaXMuaW1hZ2VzW2tleV0gPSBpbWc7XG4gICAgICAgICAgICAgIHJlc29sdmUoKTtcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICBpbWcub25lcnJvciA9ICgpID0+IHJlc29sdmUoKTtcbiAgICAgICAgICAgIGltZy5zcmMgPSBzcmM7XG4gICAgICAgICAgfSlcbiAgICAgIClcbiAgICApO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBSZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgdXBkYXRlU2l6ZSA9ICgpID0+IHtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGlmIChyZWN0LndpZHRoIDwgMTAgfHwgcmVjdC5oZWlnaHQgPCAxMCkgcmV0dXJuO1xuICAgICAgY29uc3QgZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG4gICAgICB0aGlzLndpZHRoID0gTWF0aC5yb3VuZChyZWN0LndpZHRoKTtcbiAgICAgIHRoaXMuaGVpZ2h0ID0gTWF0aC5yb3VuZChyZWN0LmhlaWdodCk7XG4gICAgICBjb25zdCB0YXJnZXRXID0gTWF0aC5yb3VuZCh0aGlzLndpZHRoICogZHByKTtcbiAgICAgIGNvbnN0IHRhcmdldEggPSBNYXRoLnJvdW5kKHRoaXMuaGVpZ2h0ICogZHByKTtcbiAgICAgIGlmICh0aGlzLmNhbnZhcy53aWR0aCAhPT0gdGFyZ2V0VyB8fCB0aGlzLmNhbnZhcy5oZWlnaHQgIT09IHRhcmdldEgpIHtcbiAgICAgICAgdGhpcy5jYW52YXMud2lkdGggPSB0YXJnZXRXO1xuICAgICAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSB0YXJnZXRIO1xuICAgICAgfVxuICAgICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgICB9O1xuXG4gICAgdXBkYXRlU2l6ZSgpO1xuICAgIGlmICh0eXBlb2YgUmVzaXplT2JzZXJ2ZXIgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICB0aGlzLnJlc2l6ZU9ic2VydmVyID0gbmV3IFJlc2l6ZU9ic2VydmVyKCgpID0+IHVwZGF0ZVNpemUoKSk7XG4gICAgICB0aGlzLnJlc2l6ZU9ic2VydmVyLm9ic2VydmUodGhpcy5jYW52YXMpO1xuICAgIH1cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdXBkYXRlU2l6ZSk7XG4gIH1cblxuICBzZXRTY3JlZW5Nb2RlKG1vZGU6IFNjcmVlbk1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSBtb2RlO1xuICB9XG5cbiAgc2V0VGFrZU51bWJlcihudW06IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGFrZU51bWJlciA9IG51bTtcbiAgfVxuXG4gIHNldENhbWVyYShwb3Y6IFBvdk1vZGUsIHdpdGhGbGFzaCA9IHRydWUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hY3RpdmVQb3YgIT09IHBvdiAmJiB3aXRoRmxhc2gpIHtcbiAgICAgIHRoaXMuc3dpdGNoRmxhc2ggPSAxLjA7XG4gICAgfVxuICAgIHRoaXMuYWN0aXZlUG92ID0gcG92O1xuICB9XG5cbiAgdHJpZ2dlclN0YW1wKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhbXBBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMuc3RhbXBQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5zaGFrZVRpbWVyID0gMC4yODtcbiAgICBjb25zdCBjeCA9IHRoaXMud2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSB0aGlzLmhlaWdodCAqIDAuNTtcbiAgICBjb25zdCBjb2xvcnMgPSBbJyMzNGQzOTknLCAnI2ZiYmYyNCcsICcjMzhiZGY4JywgJyNhN2YzZDAnLCAnI2ZmZmZmZiddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjg7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDI4ICsgTWF0aC5yYW5kb20oKSAqIDAuMjU7XG4gICAgICBjb25zdCBzcGVlZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDE3MDtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICB4OiBjeCxcbiAgICAgICAgeTogY3ksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkIC0gMzUsXG4gICAgICAgIHNpemU6IDMgKyBNYXRoLnJhbmRvbSgpICogNSxcbiAgICAgICAgY29sb3I6IGNvbG9yc1tpICUgY29sb3JzLmxlbmd0aF0sXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNjUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIGNsZWFyU3RhbXAoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFtcEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuc3RhbXBQcm9ncmVzcyA9IDA7XG4gIH1cblxuICB0cmlnZ2VyV3JvbmdQdWxzZSgpOiB2b2lkIHtcbiAgICB0aGlzLndyb25nRmxhc2ggPSAxLjA7XG4gICAgdGhpcy5zaGFrZVRpbWVyID0gMC4xODtcbiAgfVxuXG4gIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lICs9IGR0O1xuICAgIGlmICh0aGlzLnN3aXRjaEZsYXNoID4gMCkge1xuICAgICAgdGhpcy5zd2l0Y2hGbGFzaCA9IE1hdGgubWF4KDAsIHRoaXMuc3dpdGNoRmxhc2ggLSBkdCAqIDQuNSk7XG4gICAgfVxuICAgIGlmICh0aGlzLndyb25nRmxhc2ggPiAwKSB7XG4gICAgICB0aGlzLndyb25nRmxhc2ggPSBNYXRoLm1heCgwLCB0aGlzLndyb25nRmxhc2ggLSBkdCAqIDIuNCk7XG4gICAgfVxuICAgIGlmICh0aGlzLnNoYWtlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnNoYWtlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnNoYWtlVGltZXIgLSBkdCk7XG4gICAgfVxuICAgIGlmICh0aGlzLnN0YW1wQWN0aXZlICYmIHRoaXMuc3RhbXBQcm9ncmVzcyA8IDEpIHtcbiAgICAgIHRoaXMuc3RhbXBQcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMuc3RhbXBQcm9ncmVzcyArIGR0ICogNC4yKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnkgKz0gMjYwICogZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcbiAgICBpZiAodyA8IDEwIHx8IGggPCAxMCkgcmV0dXJuO1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIGNhbWVyYSBzaGFrZSBvbiBzdGFtcCBvciB3cm9uZyBwdWxzZVxuICAgIGlmICh0aGlzLnNoYWtlVGltZXIgPiAwKSB7XG4gICAgICBjb25zdCBtYWcgPSB0aGlzLnNoYWtlVGltZXIgKiAxNDtcbiAgICAgIGN0eC50cmFuc2xhdGUoKE1hdGgucmFuZG9tKCkgLSAwLjUpICogbWFnLCAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBtYWcpO1xuICAgIH1cblxuICAgIC8vIE9uIHRpdGxlIHNjcmVlbiwgZ2VudGx5IGN5Y2xlIHRocm91Z2ggYWxsIDQgY2FtZXJhIGZlZWRzIGV2ZXJ5IDMuNSBzZWNvbmRzXG4gICAgY29uc3QgZGlzcGxheVBvdjogUG92TW9kZSA9XG4gICAgICB0aGlzLnNjcmVlbk1vZGUgPT09ICd0aXRsZSdcbiAgICAgICAgPyBQT1ZfTU9ERVNbTWF0aC5mbG9vcih0aGlzLnRpbWUgLyAzLjUpICUgUE9WX01PREVTLmxlbmd0aF0uaWRcbiAgICAgICAgOiB0aGlzLmFjdGl2ZVBvdjtcblxuICAgIHRoaXMuZHJhd1BvdkZlZWQoY3R4LCB3LCBoLCBkaXNwbGF5UG92KTtcbiAgICB0aGlzLmRyYXdWaWV3ZmluZGVyT3ZlcmxheShjdHgsIHcsIGgsIGRpc3BsYXlQb3YpO1xuXG4gICAgLy8gQ2FtZXJhIHN3aXRjaCBzdGF0aWMvd2hpdGUgd2lwZVxuICAgIGlmICh0aGlzLnN3aXRjaEZsYXNoID4gMCkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDIyMCwgMjQ1LCAyNTUsICR7dGhpcy5zd2l0Y2hGbGFzaCAqIDAuNDV9KWA7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG4gICAgICAvLyBIb3Jpem9udGFsIHNjYW4gYmFyXG4gICAgICBjb25zdCBiYXJZID0gKDEgLSB0aGlzLnN3aXRjaEZsYXNoKSAqIGg7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoNTYsIDE4OSwgMjQ4LCAke3RoaXMuc3dpdGNoRmxhc2ggKiAwLjY1fSlgO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIGJhclkgLSA2LCB3LCAxMik7XG4gICAgfVxuXG4gICAgLy8gV3JvbmcgZ3Vlc3Mgc29mdCBhbWJlci1jb3JhbCBib3JkZXIgcHVsc2VcbiAgICBpZiAodGhpcy53cm9uZ0ZsYXNoID4gMCkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gYHJnYmEoMjUxLCAxMTMsIDEzMywgJHt0aGlzLndyb25nRmxhc2ggKiAwLjg1fSlgO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDg7XG4gICAgICBjdHguc3Ryb2tlUmVjdCg0LCA0LCB3IC0gOCwgaCAtIDgpO1xuICAgIH1cblxuICAgIC8vIENlbGVicmF0b3J5IHBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHAueCwgcC55LCBwLnNpemUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuICAgIGN0eC5nbG9iYWxBbHBoYSA9IDE7XG5cbiAgICAvLyBHcmVlbiBESVJFQ1RPUidTIENVVCBzdGFtcFxuICAgIGlmICh0aGlzLnN0YW1wQWN0aXZlKSB7XG4gICAgICB0aGlzLmRyYXdEaXJlY3RvcnNDdXRTdGFtcChjdHgsIHcsIGgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb3ZlckltYWdlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGltZzogSFRNTEltYWdlRWxlbWVudCB8IHVuZGVmaW5lZCxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIHpvb20gPSAxLjA0LFxuICAgIHBhblggPSAwLFxuICAgIHBhblkgPSAwXG4gICk6IHZvaWQge1xuICAgIGlmICghaW1nIHx8ICFpbWcuY29tcGxldGUgfHwgaW1nLm5hdHVyYWxXaWR0aCA9PT0gMCkge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMGYxNzJhJztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgaW1nUmF0aW8gPSBpbWcubmF0dXJhbFdpZHRoIC8gaW1nLm5hdHVyYWxIZWlnaHQ7XG4gICAgY29uc3QgYm94UmF0aW8gPSB3IC8gaDtcbiAgICBsZXQgZHJhd1cgPSB3ICogem9vbTtcbiAgICBsZXQgZHJhd0ggPSBoICogem9vbTtcbiAgICBpZiAoaW1nUmF0aW8gPiBib3hSYXRpbykge1xuICAgICAgZHJhd0ggPSBoICogem9vbTtcbiAgICAgIGRyYXdXID0gZHJhd0ggKiBpbWdSYXRpbztcbiAgICB9IGVsc2Uge1xuICAgICAgZHJhd1cgPSB3ICogem9vbTtcbiAgICAgIGRyYXdIID0gZHJhd1cgLyBpbWdSYXRpbztcbiAgICB9XG4gICAgY29uc3QgZHggPSAodyAtIGRyYXdXKSAqIDAuNSArIHBhblg7XG4gICAgY29uc3QgZHkgPSAoaCAtIGRyYXdIKSAqIDAuNSArIHBhblk7XG4gICAgY3R4LmRyYXdJbWFnZShpbWcsIGR4LCBkeSwgZHJhd1csIGRyYXdIKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BvdkZlZWQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHc6IG51bWJlciwgaDogbnVtYmVyLCBwb3Y6IFBvdk1vZGUpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy50aW1lO1xuXG4gICAgaWYgKHBvdiA9PT0gJ2ZpcnN0Jykge1xuICAgICAgLy8gR2VudGxlIGhhbmRoZWxkIGV5ZS1sZXZlbCBicmVhdGhpbmcgc3dheVxuICAgICAgY29uc3QgcGFuWCA9IE1hdGguc2luKHQgKiAwLjkpICogNjtcbiAgICAgIGNvbnN0IHBhblkgPSBNYXRoLmNvcyh0ICogMS4zKSAqIDQ7XG4gICAgICB0aGlzLmRyYXdDb3ZlckltYWdlKGN0eCwgdGhpcy5pbWFnZXMuYmdfZmlyc3QsIHcsIGgsIDEuMDcsIHBhblgsIHBhblkpO1xuXG4gICAgICAvLyBTdWJ0bGUgd2FybSBmbGFzaGxpZ2h0IGdsb3cgYmVhbSBpbiBjZW50ZXItcmlnaHRcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQodyAqIDAuNTYsIGggKiAwLjQ1LCAxMCwgdyAqIDAuNTYsIGggKiAwLjQ1LCB3ICogMC4zMik7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTQsIDI0MCwgMTM4LCAwLjI0KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU0LCAyNDAsIDEzOCwgMCknKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgICAvLyBGb3JlZ3JvdW5kIGV4cGxvcmVyIGhhbmRzIChib2JiaW5nIGdlbnRseSBhdCBib3R0b20pXG4gICAgICBjb25zdCBoYW5kcyA9IHRoaXMuaW1hZ2VzLnNwcl9oYW5kcztcbiAgICAgIGlmIChoYW5kcyAmJiBoYW5kcy5jb21wbGV0ZSkge1xuICAgICAgICBjb25zdCBzY2FsZSA9IE1hdGgubWluKHcgLyA1MjAsIGggLyAzNDApICogMC45MjtcbiAgICAgICAgY29uc3QgZHcgPSBoYW5kcy5uYXR1cmFsV2lkdGggKiBzY2FsZTtcbiAgICAgICAgY29uc3QgZGggPSBoYW5kcy5uYXR1cmFsSGVpZ2h0ICogc2NhbGU7XG4gICAgICAgIGNvbnN0IGh4ID0gdyAqIDAuNSAtIGR3ICogMC41ICsgTWF0aC5zaW4odCAqIDEuNCkgKiA1O1xuICAgICAgICBjb25zdCBoeSA9IGggLSBkaCAqIDAuODYgKyBNYXRoLmFicyhNYXRoLnNpbih0ICogMS42KSkgKiA2O1xuICAgICAgICBjdHguZHJhd0ltYWdlKGhhbmRzLCBoeCwgaHksIGR3LCBkaCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFN1YnRsZSBleWUtZnJhbWUgdmlnbmV0dGUgKyBsYWJlbCBwaWxsXG4gICAgICB0aGlzLmRyYXdQb3ZDYWxsb3V0QmFkZ2UoY3R4LCB3ICogMC41LCBoICogMC4xOSwgJ1wiSSAvIFdFXCIgXHUyMDE0IFRIUk9VR0ggTVkgT1dOIEVZRVMnLCAnIzM4YmRmOCcpO1xuICAgIH0gZWxzZSBpZiAocG92ID09PSAnc2Vjb25kJykge1xuICAgICAgY29uc3QgcGFuWCA9IE1hdGguc2luKHQgKiAwLjYpICogNDtcbiAgICAgIHRoaXMuZHJhd0NvdmVySW1hZ2UoY3R4LCB0aGlzLmltYWdlcy5iZ19zZWNvbmQsIHcsIGgsIDEuMDUsIHBhblgsIDApO1xuXG4gICAgICAvLyBGcmllbmRseSBhY3RvciBjZW50ZXItc3RhZ2UgbG9va2luZyBzdHJhaWdodCBhdCBjYW1lcmEgJiBwb2ludGluZyBhdCBZT1VcbiAgICAgIGNvbnN0IGFjdG9yID0gdGhpcy5pbWFnZXMuc3ByX2Zyb250O1xuICAgICAgaWYgKGFjdG9yICYmIGFjdG9yLmNvbXBsZXRlKSB7XG4gICAgICAgIGNvbnN0IHRhcmdldEggPSBoICogMC43ODtcbiAgICAgICAgY29uc3Qgc2NhbGUgPSB0YXJnZXRIIC8gYWN0b3IubmF0dXJhbEhlaWdodDtcbiAgICAgICAgY29uc3QgZHcgPSBhY3Rvci5uYXR1cmFsV2lkdGggKiBzY2FsZTtcbiAgICAgICAgY29uc3QgZGggPSBhY3Rvci5uYXR1cmFsSGVpZ2h0ICogc2NhbGU7XG4gICAgICAgIGNvbnN0IGF4ID0gdyAqIDAuNSAtIGR3ICogMC41O1xuICAgICAgICBjb25zdCBheSA9IGggLSBkaCAqIDAuOTQgKyBNYXRoLnNpbih0ICogMi4yKSAqIDM7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UoYWN0b3IsIGF4LCBheSwgZHcsIGRoKTtcbiAgICAgIH1cblxuICAgICAgLy8gUHVsc2luZyBmb3VydGgtd2FsbCBkaXJlY3QtYWRkcmVzcyBmb2N1cyByaW5nc1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0ICogMy4yKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBgcmdiYSgyNDQsIDExNCwgMTgyLCAkezAuNCArIHB1bHNlICogMC40NX0pYDtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICBjdHguc2V0TGluZURhc2goWzgsIDZdKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmModyAqIDAuNSwgaCAqIDAuNDgsIE1hdGgubWluKHcsIGgpICogKDAuMjQgKyBwdWxzZSAqIDAuMDMpLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICB0aGlzLmRyYXdQb3ZDYWxsb3V0QmFkZ2UoY3R4LCB3ICogMC41LCBoICogMC4xOSwgJ1wiWU9VXCIgXHUyMDE0IFNQRUFLSU5HIFNUUkFJR0hUIFRPIFlPVScsICcjZjQ3MmI2Jyk7XG4gICAgfSBlbHNlIGlmIChwb3YgPT09ICd0aGlyZF9saW1pdGVkJykge1xuICAgICAgY29uc3QgcGFuWCA9IE1hdGguc2luKHQgKiAwLjUpICogNDtcbiAgICAgIHRoaXMuZHJhd0NvdmVySW1hZ2UoY3R4LCB0aGlzLmltYWdlcy5iZ190aGlyZF9saW1pdGVkLCB3LCBoLCAxLjA2LCBwYW5YLCAwKTtcblxuICAgICAgLy8gRGlzdGFudCB1bnJlYWRhYmxlIHN0dWRlbnQgc2lsaG91ZXR0ZSB3aXRoIFwiP1wiIChoaWRkZW4gbWluZCEpXG4gICAgICBjb25zdCBzeCA9IHcgKiAwLjY4O1xuICAgICAgY29uc3Qgc3kgPSBoICogMC41NjtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTUsIDIzLCA0MiwgMC43MiknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhzeCwgc3kgLSAyNiwgMTMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgucm91bmRSZWN0KHN4IC0gMTYsIHN5IC0gMTEsIDMyLCA0NiwgMTApO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIC8vIFwiP1wiIGJ1YmJsZSBhYm92ZSBkaXN0YW50IGNoYXJhY3RlclxuICAgICAgdGhpcy5kcmF3VGhvdWdodEJ1YmJsZShjdHgsIHN4ICsgMjIsIHN5IC0gNDQsICc/JywgJyM2NDc0OGInLCBmYWxzZSwgdCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAvLyBGb3JlZ3JvdW5kIHNob3VsZGVyLWNhbSBjaGFyYWN0ZXIgaW4gd2FybSBzcG90bGlnaHRcbiAgICAgIGNvbnN0IHNob3VsZGVyID0gdGhpcy5pbWFnZXMuc3ByX3Nob3VsZGVyO1xuICAgICAgaWYgKHNob3VsZGVyICYmIHNob3VsZGVyLmNvbXBsZXRlKSB7XG4gICAgICAgIGNvbnN0IHRhcmdldEggPSBoICogMC44O1xuICAgICAgICBjb25zdCBzY2FsZSA9IHRhcmdldEggLyBzaG91bGRlci5uYXR1cmFsSGVpZ2h0O1xuICAgICAgICBjb25zdCBkdyA9IHNob3VsZGVyLm5hdHVyYWxXaWR0aCAqIHNjYWxlO1xuICAgICAgICBjb25zdCBkaCA9IHNob3VsZGVyLm5hdHVyYWxIZWlnaHQgKiBzY2FsZTtcbiAgICAgICAgY29uc3QgYXggPSB3ICogMC4zNCAtIGR3ICogMC41O1xuICAgICAgICBjb25zdCBheSA9IGggLSBkaCAqIDAuOTIgKyBNYXRoLnNpbih0ICogMS44KSAqIDIuNTtcbiAgICAgICAgY3R4LmRyYXdJbWFnZShzaG91bGRlciwgYXgsIGF5LCBkdywgZGgpO1xuXG4gICAgICAgIC8vIFNpbmdsZSBnbG93aW5nIGdvbGRlbiB0aG91Z2h0IGJ1YmJsZSBhYm92ZSBPTkxZIHRoaXMgY2hhcmFjdGVyXG4gICAgICAgIHRoaXMuZHJhd1Rob3VnaHRCdWJibGUoY3R4LCB3ICogMC4zNCArIGR3ICogMC40NSwgYXkgKyBkaCAqIDAuMTYsICdcdUQ4M0RcdURDQUQnLCAnI2ZiYmYyNCcsIHRydWUsIHQpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmRyYXdQb3ZDYWxsb3V0QmFkZ2UoY3R4LCB3ICogMC41LCBoICogMC4xOSwgJ1NIT1VMREVSIENBTSBcdTIwMTQgT05MWSBPTkUgQ0hBUkFDVEVSXFwnUyBNSU5EJywgJyNmYmJmMjQnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gVGhpcmQtUGVyc29uIE9tbmlzY2llbnQ6IE92ZXJoZWFkIGRyb25lIHNsb3cgY2lyY3VsYXIgZHJpZnRcbiAgICAgIGNvbnN0IHBhblggPSBNYXRoLnNpbih0ICogMC40NSkgKiA4O1xuICAgICAgY29uc3QgcGFuWSA9IE1hdGguY29zKHQgKiAwLjQ1KSAqIDU7XG4gICAgICB0aGlzLmRyYXdDb3ZlckltYWdlKGN0eCwgdGhpcy5pbWFnZXMuYmdfdGhpcmRfb21uaXNjaWVudCwgdywgaCwgMS4wOCwgcGFuWCwgcGFuWSk7XG5cbiAgICAgIGNvbnN0IHRvcFNwciA9IHRoaXMuaW1hZ2VzLnNwcl90b3Bkb3duO1xuICAgICAgY29uc3Qgc3BvdHMgPSBbXG4gICAgICAgIHsgeDogMC4yNSwgeTogMC40Niwgcm90OiAwLjIsIGljb246ICdcdUQ4M0RcdURDQUQnLCBjb2xvcjogJyMzNGQzOTknIH0sXG4gICAgICAgIHsgeDogMC41MywgeTogMC42Miwgcm90OiAtMC4zNSwgaWNvbjogJ1x1RDgzRFx1RENBMScsIGNvbG9yOiAnI2ZiYmYyNCcgfSxcbiAgICAgICAgeyB4OiAwLjc2LCB5OiAwLjQyLCByb3Q6IDIuOCwgaWNvbjogJ1x1MkI1MCcsIGNvbG9yOiAnIzM4YmRmOCcgfSxcbiAgICAgIF07XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNwb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHNwID0gc3BvdHNbaV07XG4gICAgICAgIGNvbnN0IHB4ID0gdyAqIHNwLng7XG4gICAgICAgIGNvbnN0IHB5ID0gaCAqIHNwLnk7XG5cbiAgICAgICAgLy8gR2xvd2luZyByYWRhciBhdXJhIHJpbmcgdW5kZXIgZWFjaCBjaGFyYWN0ZXJcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0ICogMi42ICsgaSAqIDEuNCk7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHNwLmNvbG9yO1xuICAgICAgICBjdHguZ2xvYmFsQWxwaGEgPSAwLjQ1ICsgcHVsc2UgKiAwLjQ7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhweCwgcHksIE1hdGgubWluKHcsIGgpICogKDAuMDk1ICsgcHVsc2UgKiAwLjAyNSksIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgICAgIGlmICh0b3BTcHIgJiYgdG9wU3ByLmNvbXBsZXRlKSB7XG4gICAgICAgICAgY29uc3Qgc2l6ZSA9IE1hdGgubWluKHcsIGgpICogMC4xOTtcbiAgICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICAgIGN0eC50cmFuc2xhdGUocHgsIHB5KTtcbiAgICAgICAgICBjdHgucm90YXRlKHNwLnJvdCArIE1hdGguc2luKHQgKiAxLjIgKyBpKSAqIDAuMDgpO1xuICAgICAgICAgIGN0eC5kcmF3SW1hZ2UodG9wU3ByLCAtc2l6ZSAqIDAuNSwgLXNpemUgKiAwLjUsIHNpemUsIHNpemUpO1xuICAgICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAgIH1cblxuICAgICAgICB0aGlzLmRyYXdUaG91Z2h0QnViYmxlKGN0eCwgcHggKyAyNiwgcHkgLSAyNCwgc3AuaWNvbiwgc3AuY29sb3IsIHRydWUsIHQgKyBpKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5kcmF3UG92Q2FsbG91dEJhZGdlKGN0eCwgdyAqIDAuNSwgaCAqIDAuMTksICdPVkVSSEVBRCBEUk9ORSBcdTIwMTQgS05PV1MgRVZFUllPTkVcXCdTIFRIT1VHSFRTJywgJyMzNGQzOTknKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdUaG91Z2h0QnViYmxlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgc3ltYm9sOiBzdHJpbmcsXG4gICAgY29sb3I6IHN0cmluZyxcbiAgICBnbG93OiBib29sZWFuLFxuICAgIHQ6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0ICogMi44KSAqIDM7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHgsIHkgKyBib2IpO1xuICAgIGlmIChnbG93KSB7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSBjb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTI7XG4gICAgfVxuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxNSwgMjMsIDQyLCAwLjg4KSc7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gY29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgMTcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIFNtYWxsIHRyYWlsaW5nIGRvdHNcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygtMTUsIDE0LCA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICBjdHguZm9udCA9ICdib2xkIDE1cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZic7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICBjdHguZmlsbFRleHQoc3ltYm9sLCAwLCAxKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UG92Q2FsbG91dEJhZGdlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICB0ZXh0OiBzdHJpbmcsXG4gICAgYWNjZW50OiBzdHJpbmdcbiAgKTogdm9pZCB7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjb25zdCBmb250U2l6ZSA9IE1hdGgubWF4KDEwLCBNYXRoLm1pbigxMi41LCB0aGlzLndpZHRoICogMC4wMjIpKTtcbiAgICBjdHguZm9udCA9IGBib2xkICR7Zm9udFNpemV9cHggXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZmA7XG4gICAgY29uc3QgdHcgPSBjdHgubWVhc3VyZVRleHQodGV4dCkud2lkdGg7XG4gICAgY29uc3QgcGFkWCA9IDEyO1xuICAgIGNvbnN0IGJ3ID0gTWF0aC5taW4odGhpcy53aWR0aCAtIDI4LCB0dyArIHBhZFggKiAyKTtcbiAgICBjb25zdCBiaCA9IGZvbnRTaXplICsgMTI7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTEsIDE3LCAzMCwgMC44MiknO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IGFjY2VudDtcbiAgICBjdHgubGluZVdpZHRoID0gMS41O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KGN4IC0gYncgKiAwLjUsIGN5IC0gYmggKiAwLjUsIGJ3LCBiaCwgNik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyNmOGZhZmMnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxUZXh0KHRleHQsIGN4LCBjeSArIDAuNSwgYncgLSAxMik7XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1ZpZXdmaW5kZXJPdmVybGF5KFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcG92OiBQb3ZNb2RlXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IG1ldGEgPSBQT1ZfTUFQW3Bvdl07XG5cbiAgICAvLyBTdWJ0bGUgZGFyayBlZGdlIHZpZ25ldHRlXG4gICAgY29uc3QgdmlnID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWluKHcsIGgpICogMC4zNCwgdyAqIDAuNSwgaCAqIDAuNSwgTWF0aC5tYXgodywgaCkgKiAwLjY4KTtcbiAgICB2aWcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDAsMCwwLDApJyk7XG4gICAgdmlnLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyLDYsMjMsMC41MiknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gdmlnO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIC8vIFN1YnRsZSBob3Jpem9udGFsIGJyb2FkY2FzdCBzY2FubGluZXNcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMCwgMCwgMCwgMC4wOCknO1xuICAgIGZvciAobGV0IHkgPSAwOyB5IDwgaDsgeSArPSA0KSB7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgeSwgdywgMSk7XG4gICAgfVxuXG4gICAgLy8gVmlld2ZpbmRlciBjb3JuZXIgYnJhY2tldHNcbiAgICBjb25zdCBtID0gMTI7XG4gICAgY29uc3QgbGVuID0gTWF0aC5taW4oMjIsIHcgKiAwLjA0NSk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ4LCAyNTAsIDI1MiwgMC42NSknO1xuICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAvLyBUb3AtbGVmdFxuICAgIGN0eC5tb3ZlVG8obSwgbSArIGxlbik7XG4gICAgY3R4LmxpbmVUbyhtLCBtKTtcbiAgICBjdHgubGluZVRvKG0gKyBsZW4sIG0pO1xuICAgIC8vIFRvcC1yaWdodFxuICAgIGN0eC5tb3ZlVG8odyAtIG0gLSBsZW4sIG0pO1xuICAgIGN0eC5saW5lVG8odyAtIG0sIG0pO1xuICAgIGN0eC5saW5lVG8odyAtIG0sIG0gKyBsZW4pO1xuICAgIC8vIEJvdHRvbS1sZWZ0XG4gICAgY3R4Lm1vdmVUbyhtLCBoIC0gbSAtIGxlbik7XG4gICAgY3R4LmxpbmVUbyhtLCBoIC0gbSk7XG4gICAgY3R4LmxpbmVUbyhtICsgbGVuLCBoIC0gbSk7XG4gICAgLy8gQm90dG9tLXJpZ2h0XG4gICAgY3R4Lm1vdmVUbyh3IC0gbSAtIGxlbiwgaCAtIG0pO1xuICAgIGN0eC5saW5lVG8odyAtIG0sIGggLSBtKTtcbiAgICBjdHgubGluZVRvKHcgLSBtLCBoIC0gbSAtIGxlbik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gVG9wLWxlZnQgUkVDIHRhbGx5IHBpbGxcbiAgICBjb25zdCBibGluayA9IE1hdGguZmxvb3IodGhpcy50aW1lICogMikgJSAyID09PSAwO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMSwgMTcsIDMwLCAwLjc4KSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QoMTgsIDE2LCA4NiwgMjIsIDQpO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gdGhpcy5zdGFtcEFjdGl2ZSA/ICcjMzRkMzk5JyA6IGJsaW5rID8gJyNlZjQ0NDQnIDogJyM3ZjFkMWQnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDMwLCAyNywgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y4ZmFmYyc7XG4gICAgY3R4LmZvbnQgPSAnYm9sZCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dCh0aGlzLnN0YW1wQWN0aXZlID8gJ0xPQ0tFRCcgOiAnTElWRSBSRUMnLCA0MCwgMjcuNSk7XG5cbiAgICAvLyBUb3AtcmlnaHQgQ2FtZXJhIExlbnMgc3BlYyBwaWxsXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDExLCAxNywgMzAsIDAuNzgpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdCh3IC0gMTM0LCAxNiwgMTE2LCAyMiwgNCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gbWV0YS5hY2NlbnRDb2xvcjtcbiAgICBjdHguZm9udCA9ICdib2xkIDExcHggXCJTcGFjZSBNb25vXCIsIG1vbm9zcGFjZSc7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdyaWdodCc7XG4gICAgY3R4LmZpbGxUZXh0KGAke21ldGEuY2FtQ29kZX0gJHttZXRhLmxlbnNTcGVjLnNwbGl0KCcgJylbMF19YCwgdyAtIDI0LCAyNy41KTtcblxuICAgIC8vIEJvdHRvbSB0aW1lY29kZSBiYXJcbiAgICBjb25zdCBzZWNzID0gTWF0aC5mbG9vcih0aGlzLnRpbWUpICUgNjA7XG4gICAgY29uc3QgbWlucyA9IE1hdGguZmxvb3IodGhpcy50aW1lIC8gNjApICUgNjA7XG4gICAgY29uc3QgZnJhbWVzID0gTWF0aC5mbG9vcigodGhpcy50aW1lICogMjQpICUgMjQpO1xuICAgIGNvbnN0IHRjID0gYDAwOiR7U3RyaW5nKG1pbnMpLnBhZFN0YXJ0KDIsICcwJyl9OiR7U3RyaW5nKHNlY3MpLnBhZFN0YXJ0KDIsICcwJyl9OiR7U3RyaW5nKGZyYW1lcykucGFkU3RhcnQoMiwgJzAnKX1gO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDExLCAxNywgMzAsIDAuNzYpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdCgxOCwgaCAtIDM2LCAxMTgsIDIwLCA0KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2NiZDVlMSc7XG4gICAgY3R4LmZvbnQgPSAnMTFweCBcIlNwYWNlIE1vbm9cIiwgbW9ub3NwYWNlJztcbiAgICBjdHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgIGN0eC5maWxsVGV4dChgVEMgJHt0Y31gLCAyNSwgaCAtIDI1LjUpO1xuXG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDExLCAxNywgMzAsIDAuNzYpJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdCh3IC0gMTEwLCBoIC0gMzYsIDkyLCAyMCwgNCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmYmJmMjQnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAncmlnaHQnO1xuICAgIGN0eC5maWxsVGV4dChgVEFLRSAke1N0cmluZyh0aGlzLnRha2VOdW1iZXIpLnBhZFN0YXJ0KDIsICcwJyl9YCwgdyAtIDI0LCBoIC0gMjUuNSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEaXJlY3RvcnNDdXRTdGFtcChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgdzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBFbGFzdGljIHNsYW0gc2NhbGUgZnJvbSAyLjIgLT4gMS4wXG4gICAgY29uc3QgcCA9IHRoaXMuc3RhbXBQcm9ncmVzcztcbiAgICBjb25zdCBzY2FsZSA9IHAgPCAxID8gMSArICgxIC0gcCkgKiAoMSAtIHApICogMS4yNSA6IDE7XG4gICAgY29uc3QgYWxwaGEgPSBNYXRoLm1pbigxLCBwICogMi41KTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZSh3ICogMC41LCBoICogMC41Mik7XG4gICAgY3R4LnJvdGF0ZSgtMC4xMSk7XG4gICAgY3R4LnNjYWxlKHNjYWxlLCBzY2FsZSk7XG4gICAgY3R4Lmdsb2JhbEFscGhhID0gYWxwaGE7XG5cbiAgICBjb25zdCBidyA9IE1hdGgubWluKHcgKiAwLjc0LCAyOTApO1xuICAgIGNvbnN0IGJoID0gNzQ7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoNiwgNzgsIDU5LCAwLjkpJztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM0ZDM5OSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5yb3VuZFJlY3QoLWJ3ICogMC41LCAtYmggKiAwLjUsIGJ3LCBiaCwgMTApO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMTY3LCAyNDMsIDIwOCwgMC43KSc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdCgtYncgKiAwLjUgKyA2LCAtYmggKiAwLjUgKyA2LCBidyAtIDEyLCBiaCAtIDEyLCA2KTtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICBjdHguZmlsbFN0eWxlID0gJyNlY2ZkZjUnO1xuICAgIGN0eC5mb250ID0gYGJvbGQgJHtNYXRoLm1heCgxOCwgTWF0aC5taW4oMjQsIGJ3ICogMC4wODgpKX1weCBcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmYDtcbiAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgIGN0eC5maWxsVGV4dChcIkRJUkVDVE9SJ1MgQ1VUXCIsIDAsIC02KTtcblxuICAgIGN0eC5maWxsU3R5bGUgPSAnIzZlZTdiNyc7XG4gICAgY3R4LmZvbnQgPSAnYm9sZCAxMXB4IFwiU3BhY2UgTW9ub1wiLCBtb25vc3BhY2UnO1xuICAgIGN0eC5maWxsVGV4dCgnXHUyNjA1IEFQUFJPVkVEIFBFUlNQRUNUSVZFIFx1MjYwNScsIDAsIDE3KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMucmVzaXplT2JzZXJ2ZXI/LmRpc2Nvbm5lY3QoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTdHVkaW9BdWRpbyB9IGZyb20gJy4vYXVkaW9NYW5hZ2VyJztcbmltcG9ydCB7IE1vbml0b3JSZW5kZXJlciB9IGZyb20gJy4vbW9uaXRvclJlbmRlcmVyJztcbmltcG9ydCB7IFBPVl9NQVAsIFBPVl9NT0RFUywgU0NFTkVfVEFLRVMgfSBmcm9tICcuL3NjZW5lc0RhdGEnO1xuaW1wb3J0IHR5cGUge1xuICBDbHVlSW5mbyxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFBvdk1vZGUsXG4gIFNhdmVEYXRhLFxuICBTY2VuZVRha2UsXG4gIFNjcmVlbk1vZGUsXG4gIFRha2VSZXN1bHQsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBiZXN0U2NvcmU6IDAsXG4gIGJlc3RTdGFyczogMCxcbiAgdG90YWxDb21wbGV0ZWQ6IDAsXG59O1xuXG5jbGFzcyBDdXRUb1BlcnNwZWN0aXZlR2FtZSB7XG4gIHByaXZhdGUgYXVkaW8gPSBuZXcgU3R1ZGlvQXVkaW8oKTtcbiAgcHJpdmF0ZSByZW5kZXJlcjogTW9uaXRvclJlbmRlcmVyO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSB0YWtlSW5kZXggPSAwO1xuICBwcml2YXRlIGFjdGl2ZUNhbWVyYTogUG92TW9kZSA9ICdmaXJzdCc7XG4gIHByaXZhdGUgbG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHRvdGFsU3RhcnMgPSAwO1xuICBwcml2YXRlIHdyb25nQXR0ZW1wdHNJblRha2UgPSAwO1xuICBwcml2YXRlIGhpbnRVc2VkSW5UYWtlID0gZmFsc2U7XG4gIHByaXZhdGUgZm91bmRDbHVlSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgcmVzdWx0czogVGFrZVJlc3VsdFtdID0gW107XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcblxuICAvLyBUeXBld3JpdGVyIHJldmVhbCBzdGF0ZVxuICBwcml2YXRlIHR5cGVkQ2hhcnMgPSAwO1xuICBwcml2YXRlIHRvdGFsU2NyaXB0Q2hhcnMgPSAwO1xuICBwcml2YXRlIHR5cGluZ0NvbXBsZXRlID0gdHJ1ZTtcbiAgcHJpdmF0ZSB0eXBlQWNjdW11bGF0b3IgPSAwO1xuXG4gIC8vIExvb3AgJiBnYW1lcGFkIHN0YXRlXG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGxhc3RUcyA9IDA7XG4gIHByaXZhdGUgcHJldkdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICAvLyBET00gcmVmZXJlbmNlc1xuICBwcml2YXRlIGVsQXBwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2FwcCcpITtcbiAgcHJpdmF0ZSBlbEh1ZFRha2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRha2UnKSE7XG4gIHByaXZhdGUgZWxIdWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgZWxIdWRTdGFycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RhcnMnKSE7XG4gIHByaXZhdGUgZWxCdG5IaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oaW50JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxNb25pdG9yQ2FtTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9uaXRvci1jYW0tbGFiZWwnKSE7XG4gIHByaXZhdGUgZWxNb25pdG9yTGVuc0xhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vbml0b3ItbGVucy1sYWJlbCcpITtcbiAgcHJpdmF0ZSBlbENsdWVDb3VudExhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsdWUtY291bnQtbGFiZWwnKSE7XG4gIHByaXZhdGUgZWxDbHVlVGFnc1JvdyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbHVlLXRhZ3Mtcm93JykhO1xuICBwcml2YXRlIGVsU2NyaXB0Q2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY3JpcHQtY2FyZCcpITtcbiAgcHJpdmF0ZSBlbFNjcmlwdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjcmlwdC10aXRsZScpITtcbiAgcHJpdmF0ZSBlbFNjcmlwdExvY2F0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjcmlwdC1sb2NhdGlvbicpITtcbiAgcHJpdmF0ZSBlbFNjcmlwdEJvZHkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NyaXB0LWJvZHknKSE7XG4gIHByaXZhdGUgZWxGZWVkYmFja0JhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay1iYXInKSE7XG4gIHByaXZhdGUgZWxDYW1lcmFTd2l0Y2hlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYW1lcmEtc3dpdGNoZXInKSE7XG4gIHByaXZhdGUgZWxCdG5BY3Rpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWFjdGlvbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsVGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZWxUaXRsZUJlc3RSZWNvcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdC1yZWNvcmQnKSE7XG4gIHByaXZhdGUgZWxCdG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFdyYXBPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dyYXAtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBlbFdyYXBSYW5rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dyYXAtcmFuaycpITtcbiAgcHJpdmF0ZSBlbFdyYXBTdWJ0aXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3cmFwLXN1YnRpdGxlJykhO1xuICBwcml2YXRlIGVsV3JhcFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dyYXAtc2NvcmUnKSE7XG4gIHByaXZhdGUgZWxXcmFwU3RhcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd3JhcC1zdGFycycpITtcbiAgcHJpdmF0ZSBlbFdyYXBBY2N1cmFjeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3cmFwLWFjY3VyYWN5JykhO1xuICBwcml2YXRlIGVsV3JhcE1hc3RlcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd3JhcC1tYXN0ZXJ5JykhO1xuICBwcml2YXRlIGVsQnRuUmVwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNhbUJ1dHRvbnMgPSBuZXcgTWFwPFBvdk1vZGUsIEhUTUxCdXR0b25FbGVtZW50PigpO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb25pdG9yLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgTW9uaXRvclJlbmRlcmVyKGNhbnZhcyk7XG4gICAgdGhpcy5idWlsZENhbWVyYUJ1dHRvbnMoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLmV4cG9zZVdpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgYXN5bmMgYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICB0aGlzLnJlbmRlcmVyLmxvYWRBc3NldHMoKSxcbiAgICAgIHRoaXMuYXVkaW8uaW5pdCgpLFxuICAgICAgdGhpcy5oeWRyYXRlU2F2ZSgpLFxuICAgICAgZG9jdW1lbnQuZm9udHM/LnJlYWR5Py5jYXRjaCgoKSA9PiB1bmRlZmluZWQpID8/IFByb21pc2UucmVzb2x2ZSgpLFxuICAgIF0pO1xuXG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgdGhpcy5sb2FkVGFrZSgwLCBmYWxzZSk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IGN1dF90b19wZXJzcGVjdGl2ZV9zYXZlOiB0aGlzLnNhdmVEYXRhIH0pLCB7XG4gICAgICBpbnRlcnZhbE1zOiAxNTAwMCxcbiAgICB9KTtcblxuICAgIHRoaXMubGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgY29uc3QgdGljayA9IChub3c6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLCAobm93IC0gdGhpcy5sYXN0VHMpIC8gMTAwMCkpO1xuICAgICAgdGhpcy5sYXN0VHMgPSBub3c7XG4gICAgICBpZiAoIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuc3RlcChkdCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcigpO1xuICAgICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgICB9O1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oJ2N1dF90b19wZXJzcGVjdGl2ZV9zYXZlJywgREVGQVVMVF9TQVZFKTtcbiAgICB0aGlzLnNhdmVEYXRhID0ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdz8uYmVzdFNjb3JlKSA/IE51bWJlcihyYXcuYmVzdFNjb3JlKSA6IDAsXG4gICAgICBiZXN0U3RhcnM6IE51bWJlci5pc0Zpbml0ZShyYXc/LmJlc3RTdGFycykgPyBOdW1iZXIocmF3LmJlc3RTdGFycykgOiAwLFxuICAgICAgdG90YWxDb21wbGV0ZWQ6IE51bWJlci5pc0Zpbml0ZShyYXc/LnRvdGFsQ29tcGxldGVkKSA/IE51bWJlcihyYXcudG90YWxDb21wbGV0ZWQpIDogMCxcbiAgICB9O1xuICAgIGlmICh0aGlzLnNhdmVEYXRhLmJlc3RTY29yZSA+IDApIHtcbiAgICAgIHRoaXMuZWxUaXRsZUJlc3RSZWNvcmQudGV4dENvbnRlbnQgPSBgQkVTVCBDVVQ6ICR7dGhpcy5zYXZlRGF0YS5iZXN0U2NvcmV9IFBUUyBcdTIwMjIgXHUyNjA1ICR7dGhpcy5zYXZlRGF0YS5iZXN0U3RhcnN9LyR7U0NFTkVfVEFLRVMubGVuZ3RoICogM31gO1xuICAgICAgdGhpcy5lbFRpdGxlQmVzdFJlY29yZC5zdHlsZS5kaXNwbGF5ID0gJ2lubGluZS1ibG9jayc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZENhbWVyYUJ1dHRvbnMoKTogdm9pZCB7XG4gICAgdGhpcy5lbENhbWVyYVN3aXRjaGVyLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgbWV0YSBvZiBQT1ZfTU9ERVMpIHtcbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAnY2FtLWJ0bic7XG4gICAgICBidG4uc3R5bGUuc2V0UHJvcGVydHkoJy0tY2FtLWFjY2VudCcsIG1ldGEuYWNjZW50Q29sb3IpO1xuICAgICAgYnRuLmRhdGFzZXQucG92ID0gbWV0YS5pZDtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJjYW0tYnRuLXRvcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2FtLWNvZGVcIj4ke21ldGEuY2FtQ29kZX08L3NwYW4+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJjYW0tbGVkXCI+PC9zcGFuPlxuICAgICAgICA8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNhbS1uYW1lXCI+JHttZXRhLnNob3J0TmFtZX08L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImNhbS1zdWJcIj4ke21ldGEucHJvbm91blRhZ308L2Rpdj5cbiAgICAgIGA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5zZWxlY3RDYW1lcmEobWV0YS5pZCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWxDYW1lcmFTd2l0Y2hlci5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgdGhpcy5jYW1CdXR0b25zLnNldChtZXRhLmlkLCBidG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmVsQnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuSGludC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYWN0aXZhdGVIaW50KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuQWN0aW9uLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMubG9ja2VkKSB7XG4gICAgICAgIHRoaXMubmV4dFRha2UoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubG9ja0N1dCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQ2xpY2tpbmcgdGhlIHNjcmlwdCBjYXJkIHdoaWxlIHR5cGluZyBpbW1lZGlhdGVseSByZXZlYWxzIHRoZSBmdWxsIGV4Y2VycHRcbiAgICB0aGlzLmVsU2NyaXB0Q2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy50eXBpbmdDb21wbGV0ZSkge1xuICAgICAgICB0aGlzLmZpbmlzaFR5cGluZygpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUucmVwZWF0KSByZXR1cm47XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKGUua2V5ID09PSAnMScpIHRoaXMuc2VsZWN0Q2FtZXJhKCdmaXJzdCcpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgdGhpcy5zZWxlY3RDYW1lcmEoJ3NlY29uZCcpO1xuICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICczJykgdGhpcy5zZWxlY3RDYW1lcmEoJ3RoaXJkX2xpbWl0ZWQnKTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnNCcpIHRoaXMuc2VsZWN0Q2FtZXJhKCd0aGlyZF9vbW5pc2NpZW50Jyk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJ2gnIHx8IGUua2V5ID09PSAnSCcpIHRoaXMuYWN0aXZhdGVIaW50KCk7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgaWYgKHRoaXMubG9ja2VkKSB0aGlzLm5leHRUYWtlKCk7XG4gICAgICAgIGVsc2UgdGhpcy5sb2NrQ3V0KCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGN1cnJlbnRUYWtlKCk6IFNjZW5lVGFrZSB7XG4gICAgcmV0dXJuIFNDRU5FX1RBS0VTW01hdGgubWluKHRoaXMudGFrZUluZGV4LCBTQ0VORV9UQUtFUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBwcml2YXRlIGdldFRha2VDbHVlcyh0YWtlOiBTY2VuZVRha2UpOiBDbHVlSW5mb1tdIHtcbiAgICByZXR1cm4gdGFrZS5zZWdtZW50cy5maWx0ZXIoKHMpID0+IHMuY2x1ZSkubWFwKChzKSA9PiBzLmNsdWUhKTtcbiAgfVxuXG4gIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRha2VJbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy50b3RhbFN0YXJzID0gMDtcbiAgICB0aGlzLnJlc3VsdHMgPSBbXTtcbiAgICB0aGlzLmVsQXBwLmNsYXNzTGlzdC5yZW1vdmUoJ292ZXJsYXktYWN0aXZlJyk7XG4gICAgdGhpcy5lbFRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmVsV3JhcE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRTY3JlZW5Nb2RlKCdwbGF5aW5nJyk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xhcHBlcigpO1xuICAgIHRoaXMubG9hZFRha2UoMCwgdHJ1ZSk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRUYWtlKGluZGV4OiBudW1iZXIsIHdpdGhUeXBld3JpdGVyOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy50YWtlSW5kZXggPSBpbmRleDtcbiAgICB0aGlzLmxvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMud3JvbmdBdHRlbXB0c0luVGFrZSA9IDA7XG4gICAgdGhpcy5oaW50VXNlZEluVGFrZSA9IGZhbHNlO1xuICAgIHRoaXMuZm91bmRDbHVlSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5yZW5kZXJlci5jbGVhclN0YW1wKCk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRUYWtlTnVtYmVyKGluZGV4ICsgMSk7XG5cbiAgICAvLyBQaWNrIGEgbmV1dHJhbCBzdGFydGluZyBjYW1lcmEgdGhhdCBkb2Vzbid0IGdpdmUgYXdheSB0aGUgYW5zd2VyIG9uIHRha2UgPiAwXG4gICAgY29uc3QgdGFrZSA9IHRoaXMuY3VycmVudFRha2UoKTtcbiAgICBjb25zdCBkZWZhdWx0U3RhcnQ6IFBvdk1vZGUgPVxuICAgICAgdGFrZS5jb3JyZWN0UG92ID09PSAnZmlyc3QnID8gJ3RoaXJkX2xpbWl0ZWQnIDogJ2ZpcnN0JztcbiAgICB0aGlzLmFjdGl2ZUNhbWVyYSA9IGRlZmF1bHRTdGFydDtcbiAgICB0aGlzLnJlbmRlcmVyLnNldENhbWVyYSh0aGlzLmFjdGl2ZUNhbWVyYSwgZmFsc2UpO1xuXG4gICAgdGhpcy5lbFNjcmlwdFRpdGxlLnRleHRDb250ZW50ID0gYFNDRU5FICR7U3RyaW5nKHRha2UudGFrZU51bWJlcikucGFkU3RhcnQoMiwgJzAnKX0gXHUyMDE0ICR7dGFrZS50aXRsZX1gO1xuICAgIHRoaXMuZWxTY3JpcHRMb2NhdGlvbi50ZXh0Q29udGVudCA9IHRha2UubG9jYXRpb25TbHVnO1xuICAgIHRoaXMuZWxCdG5IaW50LmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuXG4gICAgdGhpcy50b3RhbFNjcmlwdENoYXJzID0gdGFrZS5zZWdtZW50cy5yZWR1Y2UoKGFjYywgcykgPT4gYWNjICsgcy50ZXh0Lmxlbmd0aCwgMCk7XG4gICAgaWYgKHdpdGhUeXBld3JpdGVyKSB7XG4gICAgICB0aGlzLnR5cGVkQ2hhcnMgPSAwO1xuICAgICAgdGhpcy50eXBpbmdDb21wbGV0ZSA9IGZhbHNlO1xuICAgICAgdGhpcy50eXBlQWNjdW11bGF0b3IgPSAwO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR5cGVkQ2hhcnMgPSB0aGlzLnRvdGFsU2NyaXB0Q2hhcnM7XG4gICAgICB0aGlzLnR5cGluZ0NvbXBsZXRlID0gdHJ1ZTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlclNjcmlwdERvbSgpO1xuICAgIHRoaXMucmVuZGVyQ2x1ZUxvZygpO1xuICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAnXHVEODNDXHVERkFDIFRhcCBwcm9ub3VuICYgdGhvdWdodCBjbHVlcyBpbiB0aGUgc2NyaXB0LCB0aGVuIHN3aXRjaCB0byB0aGUgbWF0Y2hpbmcgUE9WIGNhbWVyYSEnLFxuICAgICAgJ25ldXRyYWwnXG4gICAgKTtcbiAgICB0aGlzLmVsQnRuQWN0aW9uLnRleHRDb250ZW50ID0gXCJMT0NLIERJUkVDVE9SJ1MgQ1VUXCI7XG4gICAgdGhpcy5lbEJ0bkFjdGlvbi5jbGFzc0xpc3QucmVtb3ZlKCduZXh0LW1vZGUnKTtcbiAgICB0aGlzLnN5bmNDYW1lcmFCdXR0b25zKCk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFR5cGluZygpOiB2b2lkIHtcbiAgICB0aGlzLnR5cGVkQ2hhcnMgPSB0aGlzLnRvdGFsU2NyaXB0Q2hhcnM7XG4gICAgdGhpcy50eXBpbmdDb21wbGV0ZSA9IHRydWU7XG4gICAgdGhpcy5yZW5kZXJTY3JpcHREb20oKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2NyaXB0RG9tKCk6IHZvaWQge1xuICAgIGNvbnN0IHRha2UgPSB0aGlzLmN1cnJlbnRUYWtlKCk7XG4gICAgdGhpcy5lbFNjcmlwdEJvZHkuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBsZXQgcmVtYWluaW5nID0gdGhpcy50eXBlZENoYXJzO1xuICAgIGZvciAoY29uc3Qgc2VnIG9mIHRha2Uuc2VnbWVudHMpIHtcbiAgICAgIGlmIChyZW1haW5pbmcgPD0gMCkgYnJlYWs7XG4gICAgICBjb25zdCB2aXNpYmxlVGV4dCA9XG4gICAgICAgIHJlbWFpbmluZyA+PSBzZWcudGV4dC5sZW5ndGggPyBzZWcudGV4dCA6IHNlZy50ZXh0LnNsaWNlKDAsIHJlbWFpbmluZyk7XG4gICAgICByZW1haW5pbmcgLT0gc2VnLnRleHQubGVuZ3RoO1xuXG4gICAgICBpZiAoIXNlZy5jbHVlKSB7XG4gICAgICAgIHRoaXMuZWxTY3JpcHRCb2R5LmFwcGVuZENoaWxkKGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKHZpc2libGVUZXh0KSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBjbHVlID0gc2VnLmNsdWU7XG4gICAgICBjb25zdCBpc0ZvdW5kID0gdGhpcy5mb3VuZENsdWVJZHMuaGFzKGNsdWUuaWQpO1xuICAgICAgY29uc3QgdG9rZW5zID0gdmlzaWJsZVRleHQuc3BsaXQoLyhcXHMrKS8pO1xuICAgICAgZm9yIChjb25zdCB0b2sgb2YgdG9rZW5zKSB7XG4gICAgICAgIGlmICghdG9rKSBjb250aW51ZTtcbiAgICAgICAgaWYgKC9eXFxzKyQvLnRlc3QodG9rKSkge1xuICAgICAgICAgIHRoaXMuZWxTY3JpcHRCb2R5LmFwcGVuZENoaWxkKGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKHRvaykpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IHNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIHNwYW4udGV4dENvbnRlbnQgPSB0b2s7XG4gICAgICAgIHNwYW4uY2xhc3NOYW1lID0gJ3NjcmlwdC1jbHVlJztcbiAgICAgICAgaWYgKGlzRm91bmQpIHtcbiAgICAgICAgICBzcGFuLmNsYXNzTGlzdC5hZGQoY2x1ZS5raW5kID09PSAncHJvbm91bicgPyAnZm91bmQtcHJvbm91bicgOiAnZm91bmQtdGhvdWdodCcpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuaGludFVzZWRJblRha2UpIHtcbiAgICAgICAgICBzcGFuLmNsYXNzTGlzdC5hZGQoJ2hpbnQtZ2xvdycpO1xuICAgICAgICB9XG4gICAgICAgIHNwYW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZXYpID0+IHtcbiAgICAgICAgICBldi5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgaWYgKCF0aGlzLnR5cGluZ0NvbXBsZXRlKSB7XG4gICAgICAgICAgICB0aGlzLmZpbmlzaFR5cGluZygpO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLnRhZ0NsdWUoY2x1ZSk7XG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLmVsU2NyaXB0Qm9keS5hcHBlbmRDaGlsZChzcGFuKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRhZ0NsdWUoY2x1ZTogQ2x1ZUluZm8pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5mb3VuZENsdWVJZHMuaGFzKGNsdWUuaWQpKSByZXR1cm47XG4gICAgdGhpcy5mb3VuZENsdWVJZHMuYWRkKGNsdWUuaWQpO1xuICAgIHRoaXMuc2NvcmUgKz0gMjU7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2x1ZVBvcCgpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTIpO1xuXG4gICAgdGhpcy5yZW5kZXJTY3JpcHREb20oKTtcbiAgICB0aGlzLnJlbmRlckNsdWVMb2coKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcblxuICAgIGlmICghdGhpcy5sb2NrZWQpIHtcbiAgICAgIGNvbnN0IGtpbmRMYWJlbCA9IGNsdWUua2luZCA9PT0gJ3Byb25vdW4nID8gJ1Byb25vdW4gY2x1ZScgOiAnVGhvdWdodC1hY2Nlc3MgY2x1ZSc7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgICBgXHUyNzI4ICR7a2luZExhYmVsfSB0YWdnZWQ6IFwiJHtjbHVlLmxhYmVsfVwiICgrMjUgcHRzKSEgTm93IHBpY2sgdGhlIG1hdGNoaW5nIFBPViBjYW1lcmEuYCxcbiAgICAgICAgJ25ldXRyYWwnXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ2x1ZUxvZygpOiB2b2lkIHtcbiAgICBjb25zdCB0YWtlID0gdGhpcy5jdXJyZW50VGFrZSgpO1xuICAgIGNvbnN0IGFsbENsdWVzID0gdGhpcy5nZXRUYWtlQ2x1ZXModGFrZSk7XG4gICAgdGhpcy5lbENsdWVDb3VudExhYmVsLnRleHRDb250ZW50ID0gYENMVUUgTE9HICgke3RoaXMuZm91bmRDbHVlSWRzLnNpemV9IC8gJHthbGxDbHVlcy5sZW5ndGh9KWA7XG5cbiAgICB0aGlzLmVsQ2x1ZVRhZ3NSb3cuaW5uZXJIVE1MID0gJyc7XG4gICAgaWYgKHRoaXMuZm91bmRDbHVlSWRzLnNpemUgPT09IDApIHtcbiAgICAgIGNvbnN0IHBoID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgcGguY2xhc3NOYW1lID0gJ2NsdWUtcGxhY2Vob2xkZXInO1xuICAgICAgcGgudGV4dENvbnRlbnQgPSAnVGFwIHByb25vdW5zICYgdGhvdWdodCBjbHVlcyBpbiB0aGUgc2NyaXB0IHRvIHRhZyB0aGVtICgrMjUgcHRzIGVhY2gpLic7XG4gICAgICB0aGlzLmVsQ2x1ZVRhZ3NSb3cuYXBwZW5kQ2hpbGQocGgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgY2x1ZSBvZiBhbGxDbHVlcykge1xuICAgICAgaWYgKCF0aGlzLmZvdW5kQ2x1ZUlkcy5oYXMoY2x1ZS5pZCkpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcGlsbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHBpbGwuY2xhc3NOYW1lID0gYGNsdWUtcGlsbCAke2NsdWUua2luZH1gO1xuICAgICAgcGlsbC50ZXh0Q29udGVudCA9XG4gICAgICAgIGNsdWUua2luZCA9PT0gJ3Byb25vdW4nID8gYFBST05PVU46ICR7Y2x1ZS5sYWJlbH1gIDogYFRIT1VHSFQ6ICR7Y2x1ZS5sYWJlbH1gO1xuICAgICAgdGhpcy5lbENsdWVUYWdzUm93LmFwcGVuZENoaWxkKHBpbGwpO1xuICAgIH1cbiAgfVxuXG4gIHNlbGVjdENhbWVyYShwb3Y6IFBvdk1vZGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmxvY2tlZCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmFjdGl2ZUNhbWVyYSAhPT0gcG92KSB7XG4gICAgICB0aGlzLmFjdGl2ZUNhbWVyYSA9IHBvdjtcbiAgICAgIHRoaXMucmVuZGVyZXIuc2V0Q2FtZXJhKHBvdiwgdHJ1ZSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDYW1Td2l0Y2goKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTApO1xuICAgIH1cbiAgICB0aGlzLnN5bmNDYW1lcmFCdXR0b25zKCk7XG4gIH1cblxuICBhY3RpdmF0ZUhpbnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5sb2NrZWQpIHJldHVybjtcbiAgICB0aGlzLmhpbnRVc2VkSW5UYWtlID0gdHJ1ZTtcbiAgICB0aGlzLmVsQnRuSGludC5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICBpZiAoIXRoaXMudHlwaW5nQ29tcGxldGUpIHtcbiAgICAgIHRoaXMuZmluaXNoVHlwaW5nKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmVuZGVyU2NyaXB0RG9tKCk7XG4gICAgfVxuICAgIHRoaXMuYXVkaW8ucGxheUhpbnRHbG93KCk7XG4gICAgY29uc3QgdGFrZSA9IHRoaXMuY3VycmVudFRha2UoKTtcbiAgICB0aGlzLnNldEZlZWRiYWNrKGBcdUQ4M0RcdURDQTEgRElSRUNUT1InUyBISU5UOiAke3Rha2UuaGludFRpcH1gLCAnaGludCcpO1xuICB9XG5cbiAgbG9ja0N1dCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmxvY2tlZCkgcmV0dXJuO1xuICAgIGlmICghdGhpcy50eXBpbmdDb21wbGV0ZSkge1xuICAgICAgdGhpcy5maW5pc2hUeXBpbmcoKTtcbiAgICB9XG5cbiAgICBjb25zdCB0YWtlID0gdGhpcy5jdXJyZW50VGFrZSgpO1xuICAgIGlmICh0aGlzLmFjdGl2ZUNhbWVyYSA9PT0gdGFrZS5jb3JyZWN0UG92KSB7XG4gICAgICB0aGlzLmxvY2tlZCA9IHRydWU7XG4gICAgICBjb25zdCBmaXJzdFRyeSA9IHRoaXMud3JvbmdBdHRlbXB0c0luVGFrZSA9PT0gMDtcbiAgICAgIGNvbnN0IHN0YXJzID1cbiAgICAgICAgZmlyc3RUcnkgJiYgIXRoaXMuaGludFVzZWRJblRha2UgPyAzIDogZmlyc3RUcnkgfHwgIXRoaXMuaGludFVzZWRJblRha2UgPyAyIDogMTtcbiAgICAgIGNvbnN0IHRha2VCb251cyA9IHN0YXJzICogMTAwO1xuICAgICAgdGhpcy5zY29yZSArPSB0YWtlQm9udXM7XG4gICAgICB0aGlzLnRvdGFsU3RhcnMgKz0gc3RhcnM7XG5cbiAgICAgIGNvbnN0IHRvdGFsQ2x1ZXMgPSB0aGlzLmdldFRha2VDbHVlcyh0YWtlKS5sZW5ndGg7XG4gICAgICB0aGlzLnJlc3VsdHMucHVzaCh7XG4gICAgICAgIHRha2VJZDogdGFrZS5pZCxcbiAgICAgICAgcG92OiB0YWtlLmNvcnJlY3RQb3YsXG4gICAgICAgIHN0YXJzLFxuICAgICAgICBmaXJzdFRyeSxcbiAgICAgICAgY2x1ZXNGb3VuZDogdGhpcy5mb3VuZENsdWVJZHMuc2l6ZSxcbiAgICAgICAgdG90YWxDbHVlcyxcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnJlbmRlcmVyLnRyaWdnZXJTdGFtcCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U3RhbXBXaW4oKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjUpO1xuXG4gICAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgICBgXHUyNzA1IERJUkVDVE9SJ1MgQ1VUISAoKyR7dGFrZUJvbnVzfSBwdHMsICR7J1x1MjYwNScucmVwZWF0KHN0YXJzKX0pICR7dGFrZS5zdWNjZXNzTm90ZX1gLFxuICAgICAgICAnc3VjY2VzcydcbiAgICAgICk7XG5cbiAgICAgIHRoaXMuZWxCdG5BY3Rpb24udGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLnRha2VJbmRleCArIDEgPCBTQ0VORV9UQUtFUy5sZW5ndGggPyAnTkVYVCBUQUtFIFx1MjE5MicgOiBcIkRJUkVDVE9SJ1MgV1JBUCBcdTIxOTJcIjtcbiAgICAgIHRoaXMuZWxCdG5BY3Rpb24uY2xhc3NMaXN0LmFkZCgnbmV4dC1tb2RlJyk7XG4gICAgICB0aGlzLnN5bmNDYW1lcmFCdXR0b25zKCk7XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy53cm9uZ0F0dGVtcHRzSW5UYWtlKys7XG4gICAgICB0aGlzLnJlbmRlcmVyLnRyaWdnZXJXcm9uZ1B1bHNlKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlXcm9uZ1NvZnQoKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTgpO1xuICAgICAgY29uc3QgZ2VudGxlTm90ZSA9XG4gICAgICAgIHRha2Uud3JvbmdOb3Rlc1t0aGlzLmFjdGl2ZUNhbWVyYV0gfHxcbiAgICAgICAgJ0NoZWNrIHRoZSBwcm9ub3VucyBhbmQgd2hvc2UgdGhvdWdodHMgdGhlIG5hcnJhdG9yIGNhbiBzZWUsIHRoZW4gdHJ5IGFub3RoZXIgY2FtZXJhISc7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKGBcdUQ4M0NcdURGQTUgUkVUQUtFOiAke2dlbnRsZU5vdGV9YCwgJ3dhcm5pbmcnKTtcbiAgICB9XG4gIH1cblxuICBuZXh0VGFrZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5sb2NrZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy50YWtlSW5kZXggKyAxIDwgU0NFTkVfVEFLRVMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlDbGFwcGVyKCk7XG4gICAgICB0aGlzLmxvYWRUYWtlKHRoaXMudGFrZUluZGV4ICsgMSwgdHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZmluaXNoU2hvb3QoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGZpbmlzaFNob290KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnJlbmRlcmVyLnNldFNjcmVlbk1vZGUoJ2dhbWVvdmVyJyk7XG4gICAgdGhpcy5hdWRpby5wbGF5U3RhbXBXaW4oKTtcblxuICAgIGNvbnN0IG1heFN0YXJzID0gU0NFTkVfVEFLRVMubGVuZ3RoICogMztcbiAgICBjb25zdCBmaXJzdFRyeUNvdW50ID0gdGhpcy5yZXN1bHRzLmZpbHRlcigocikgPT4gci5maXJzdFRyeSkubGVuZ3RoO1xuICAgIGNvbnN0IGFjY3VyYWN5UGN0ID0gTWF0aC5yb3VuZCgoZmlyc3RUcnlDb3VudCAvIFNDRU5FX1RBS0VTLmxlbmd0aCkgKiAxMDApO1xuXG4gICAgbGV0IHJhbmsgPSAnQVNTSVNUQU5UIERJUkVDVE9SJztcbiAgICBsZXQgc3ViID0gJ05pY2Ugc2hvb3QhIFJldmlldyB0aGUgdHJpY2t5IExpbWl0ZWQgdnMuIE9tbmlzY2llbnQgdGFrZXMgYW5kIGdvIGZvciAzMCBzdGFycyEnO1xuICAgIGlmICh0aGlzLnRvdGFsU3RhcnMgPj0gMjYpIHtcbiAgICAgIHJhbmsgPSAnTUFTVEVSIEFVVEVVUic7XG4gICAgICBzdWIgPSAnSW5jcmVkaWJsZSBjYW1lcmEgaW5zdGluY3RzISBFdmVyeSBuYXJyYXRpdmUgcGVyc3BlY3RpdmUgbG9ja2VkIHdpdGggc3R1ZGlvIHByZWNpc2lvbi4nO1xuICAgIH0gZWxzZSBpZiAodGhpcy50b3RhbFN0YXJzID49IDIwKSB7XG4gICAgICByYW5rID0gJ0xFQUQgRElSRUNUT1InO1xuICAgICAgc3ViID0gJ1N0cm9uZyBleWUgZm9yIHByb25vdW5zIGFuZCB0aG91Z2h0IGNsdWVzISBZb3VyIERpcmVjdG9yXFwncyBDdXQgaXMgcmVhZHkgZm9yIHByZW1pZXJlLic7XG4gICAgfVxuXG4gICAgdGhpcy5lbFdyYXBSYW5rLnRleHRDb250ZW50ID0gcmFuaztcbiAgICB0aGlzLmVsV3JhcFN1YnRpdGxlLnRleHRDb250ZW50ID0gc3ViO1xuICAgIHRoaXMuZWxXcmFwU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgdGhpcy5lbFdyYXBTdGFycy50ZXh0Q29udGVudCA9IGAke3RoaXMudG90YWxTdGFyc30vJHttYXhTdGFyc30gXHUyNjA1YDtcbiAgICB0aGlzLmVsV3JhcEFjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7YWNjdXJhY3lQY3R9JWA7XG5cbiAgICAvLyBQT1YgTWFzdGVyeSBicmVha2Rvd25cbiAgICB0aGlzLmVsV3JhcE1hc3RlcnkuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBtZXRhIG9mIFBPVl9NT0RFUykge1xuICAgICAgY29uc3QgcG92UmVzdWx0cyA9IHRoaXMucmVzdWx0cy5maWx0ZXIoKHIpID0+IHIucG92ID09PSBtZXRhLmlkKTtcbiAgICAgIGNvbnN0IGVhcm5lZCA9IHBvdlJlc3VsdHMucmVkdWNlKChhY2MsIHIpID0+IGFjYyArIHIuc3RhcnMsIDApO1xuICAgICAgY29uc3QgcG9zc2libGUgPSBwb3ZSZXN1bHRzLmxlbmd0aCAqIDM7XG4gICAgICBjb25zdCBpdGVtID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBpdGVtLmNsYXNzTmFtZSA9ICdtYXN0ZXJ5LWl0ZW0nO1xuICAgICAgaXRlbS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIHN0eWxlPVwiY29sb3I6JHttZXRhLmFjY2VudENvbG9yfTtmb250LXdlaWdodDo3MDBcIj4ke21ldGEuc2hvcnROYW1lfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LWZhbWlseTonU3BhY2UgTW9ubycsbW9ub3NwYWNlO2NvbG9yOiNmOGZhZmNcIj5cdTI2MDUgJHtlYXJuZWR9LyR7cG9zc2libGV9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIHRoaXMuZWxXcmFwTWFzdGVyeS5hcHBlbmRDaGlsZChpdGVtKTtcbiAgICB9XG5cbiAgICB0aGlzLmVsQXBwLmNsYXNzTGlzdC5hZGQoJ292ZXJsYXktYWN0aXZlJyk7XG4gICAgdGhpcy5lbFdyYXBPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgLy8gUGVyc2lzdCBiZXN0IHJlY29yZHNcbiAgICB0aGlzLnNhdmVEYXRhID0ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgYmVzdFN0YXJzOiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RTdGFycywgdGhpcy50b3RhbFN0YXJzKSxcbiAgICAgIHRvdGFsQ29tcGxldGVkOiB0aGlzLnNhdmVEYXRhLnRvdGFsQ29tcGxldGVkICsgMSxcbiAgICB9O1xuICAgIGF3YWl0IHNhdmVTdGF0ZSgnY3V0X3RvX3BlcnNwZWN0aXZlX3NhdmUnLCB0aGlzLnNhdmVEYXRhKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0RmVlZGJhY2sodGV4dDogc3RyaW5nLCB0b25lOiAnbmV1dHJhbCcgfCAnc3VjY2VzcycgfCAnd2FybmluZycgfCAnaGludCcpOiB2b2lkIHtcbiAgICB0aGlzLmVsRmVlZGJhY2tCYXIudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuZWxGZWVkYmFja0Jhci5jbGFzc05hbWUgPSAnZmVlZGJhY2stYmFyJztcbiAgICBpZiAodG9uZSAhPT0gJ25ldXRyYWwnKSB7XG4gICAgICB0aGlzLmVsRmVlZGJhY2tCYXIuY2xhc3NMaXN0LmFkZCh0b25lKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNDYW1lcmFCdXR0b25zKCk6IHZvaWQge1xuICAgIGNvbnN0IG1ldGEgPSBQT1ZfTUFQW3RoaXMuYWN0aXZlQ2FtZXJhXTtcbiAgICB0aGlzLmVsTW9uaXRvckNhbUxhYmVsLnRleHRDb250ZW50ID0gYCR7bWV0YS5jYW1Db2RlfSBcdTIwMjIgJHttZXRhLnNob3J0TmFtZS50b1VwcGVyQ2FzZSgpfSAoJHttZXRhLmNhbWVyYUxhYmVsfSlgO1xuICAgIHRoaXMuZWxNb25pdG9yQ2FtTGFiZWwuc3R5bGUuY29sb3IgPSBtZXRhLmFjY2VudENvbG9yO1xuICAgIHRoaXMuZWxNb25pdG9yTGVuc0xhYmVsLnRleHRDb250ZW50ID0gbWV0YS5sZW5zU3BlYztcblxuICAgIGZvciAoY29uc3QgW3BvdiwgYnRuXSBvZiB0aGlzLmNhbUJ1dHRvbnMuZW50cmllcygpKSB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgcG92ID09PSB0aGlzLmFjdGl2ZUNhbWVyYSk7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnbG9ja2VkLWNvcnJlY3QnLCB0aGlzLmxvY2tlZCAmJiBwb3YgPT09IHRoaXMuYWN0aXZlQ2FtZXJhKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5lbEh1ZFRha2UudGV4dENvbnRlbnQgPSBgVEFLRSAke3RoaXMudGFrZUluZGV4ICsgMX0vJHtTQ0VORV9UQUtFUy5sZW5ndGh9YDtcbiAgICB0aGlzLmVsSHVkU2NvcmUudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNjb3JlfSBQVFNgO1xuICAgIHRoaXMuZWxIdWRTdGFycy50ZXh0Q29udGVudCA9IGBcdTI2MDUgJHt0aGlzLnRvdGFsU3RhcnN9YDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICAgIHRoaXMuZWxCdG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnQVVESU8gT0ZGJyA6ICdBVURJTyBPTic7XG4gICAgdGhpcy5lbEJ0bk11dGUuc3R5bGUuY29sb3IgPSBtdXRlZCA/ICcjOTRhM2I4JyA6ICcjMzRkMzk5JztcbiAgICB0aGlzLmVsQnRuTXV0ZS5zdHlsZS5ib3JkZXJDb2xvciA9IG11dGVkXG4gICAgICA/ICdyZ2JhKDE0OCwgMTYzLCAxODQsIDAuMzUpJ1xuICAgICAgOiAncmdiYSg1MiwgMjExLCAxNTMsIDAuNSknO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlcmVyLnVwZGF0ZShkdCk7XG5cbiAgICAvLyBUeXBld3JpdGVyIHByb2dyZXNzaW9uXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMudHlwaW5nQ29tcGxldGUpIHtcbiAgICAgIHRoaXMudHlwZUFjY3VtdWxhdG9yICs9IGR0ICogOTI7XG4gICAgICBjb25zdCBjaGFyc1RvQWRkID0gTWF0aC5mbG9vcih0aGlzLnR5cGVBY2N1bXVsYXRvcik7XG4gICAgICBpZiAoY2hhcnNUb0FkZCA+IDApIHtcbiAgICAgICAgdGhpcy50eXBlQWNjdW11bGF0b3IgLT0gY2hhcnNUb0FkZDtcbiAgICAgICAgY29uc3QgcHJldiA9IHRoaXMudHlwZWRDaGFycztcbiAgICAgICAgdGhpcy50eXBlZENoYXJzID0gTWF0aC5taW4odGhpcy50b3RhbFNjcmlwdENoYXJzLCB0aGlzLnR5cGVkQ2hhcnMgKyBjaGFyc1RvQWRkKTtcbiAgICAgICAgaWYgKHRoaXMudHlwZWRDaGFycyA+PSB0aGlzLnRvdGFsU2NyaXB0Q2hhcnMpIHtcbiAgICAgICAgICB0aGlzLnR5cGluZ0NvbXBsZXRlID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoTWF0aC5mbG9vcih0aGlzLnR5cGVkQ2hhcnMgLyA0KSA+IE1hdGguZmxvb3IocHJldiAvIDQpKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5VHlwZXdyaXRlcigpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVuZGVyU2NyaXB0RG9tKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wb2xsR2FtZXBhZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IGp1c3RQcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBwcmVzc2VkKGlkeCkgJiYgIXRoaXMucHJldkdhbWVwYWRCdXR0b25zW2lkeF07XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDE0KSB8fCBqdXN0UHJlc3NlZCg0KSkge1xuICAgICAgICBjb25zdCBpZHggPSBQT1ZfTU9ERVMuZmluZEluZGV4KChtKSA9PiBtLmlkID09PSB0aGlzLmFjdGl2ZUNhbWVyYSk7XG4gICAgICAgIHRoaXMuc2VsZWN0Q2FtZXJhKFBPVl9NT0RFU1soaWR4ICsgMykgJSA0XS5pZCk7XG4gICAgICB9IGVsc2UgaWYgKGp1c3RQcmVzc2VkKDE1KSB8fCBqdXN0UHJlc3NlZCg1KSkge1xuICAgICAgICBjb25zdCBpZHggPSBQT1ZfTU9ERVMuZmluZEluZGV4KChtKSA9PiBtLmlkID09PSB0aGlzLmFjdGl2ZUNhbWVyYSk7XG4gICAgICAgIHRoaXMuc2VsZWN0Q2FtZXJhKFBPVl9NT0RFU1soaWR4ICsgMSkgJSA0XS5pZCk7XG4gICAgICB9IGVsc2UgaWYgKGp1c3RQcmVzc2VkKDApKSB7XG4gICAgICAgIGlmICh0aGlzLmxvY2tlZCkgdGhpcy5uZXh0VGFrZSgpO1xuICAgICAgICBlbHNlIHRoaXMubG9ja0N1dCgpO1xuICAgICAgfSBlbHNlIGlmIChqdXN0UHJlc3NlZCgzKSkge1xuICAgICAgICB0aGlzLmFjdGl2YXRlSGludCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoanVzdFByZXNzZWQoMCkgfHwganVzdFByZXNzZWQoOSkpIHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfVxuXG4gICAgdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IGIucHJlc3NlZCk7XG4gIH1cblxuICBwcml2YXRlIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHRha2UgPSB0aGlzLmN1cnJlbnRUYWtlKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgdGFrZUluZGV4OiB0aGlzLnRha2VJbmRleCxcbiAgICAgIHRvdGFsVGFrZXM6IFNDRU5FX1RBS0VTLmxlbmd0aCxcbiAgICAgIGFjdGl2ZUNhbWVyYTogdGhpcy5hY3RpdmVDYW1lcmEsXG4gICAgICBsb2NrZWQ6IHRoaXMubG9ja2VkLFxuICAgICAgc3RhcnNFYXJuZWQ6IHRoaXMudG90YWxTdGFycyxcbiAgICAgIGNsdWVzRm91bmQ6IHRoaXMuZm91bmRDbHVlSWRzLnNpemUsXG4gICAgICB0b3RhbENsdWVzSW5UYWtlOiB0aGlzLmdldFRha2VDbHVlcyh0YWtlKS5sZW5ndGgsXG4gICAgICBoaW50QWN0aXZlOiB0aGlzLmhpbnRVc2VkSW5UYWtlLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGNhbWVyYTogdGhpcy5hY3RpdmVDYW1lcmEsXG4gICAgICAgIHRha2VOdW1iZXI6IHRha2UudGFrZU51bWJlcixcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4gc2VsZi5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXAoZHQpO1xuICAgICAgICB9XG4gICAgICAgIHNlbGYucmVuZGVyZXIucmVuZGVyKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNlbGYucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNlbGYubGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lKCkge1xuICAgICAgICBzZWxmLnN0YXJ0R2FtZSgpO1xuICAgICAgfSxcbiAgICAgIHNlbGVjdENhbWVyYShwb3Y6IFBvdk1vZGUpIHtcbiAgICAgICAgc2VsZi5zZWxlY3RDYW1lcmEocG92KTtcbiAgICAgIH0sXG4gICAgICBsb2NrQ3V0KCkge1xuICAgICAgICBzZWxmLmxvY2tDdXQoKTtcbiAgICAgIH0sXG4gICAgICBuZXh0VGFrZSgpIHtcbiAgICAgICAgc2VsZi5uZXh0VGFrZSgpO1xuICAgICAgfSxcbiAgICAgIGFjdGl2YXRlSGludCgpIHtcbiAgICAgICAgc2VsZi5hY3RpdmF0ZUhpbnQoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gICAgdGhpcy5yZW5kZXJlci5kaXNwb3NlKCk7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cblxuY29uc3QgZ2FtZSA9IG5ldyBDdXRUb1BlcnNwZWN0aXZlR2FtZSgpO1xudm9pZCBnYW1lLmJvb3QoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdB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
