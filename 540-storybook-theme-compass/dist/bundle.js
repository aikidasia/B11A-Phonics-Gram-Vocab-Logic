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
  async function deleteState(key) {
    const storage = getPillowfort()?.storage;
    if (storage?.delete) {
      try {
        await callHostStorage(storage, () => storage.delete(key));
        return;
      } catch {
      }
    }
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
    }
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
    bgm: "assets/audio/study_bgm.mp3",
    pickup: "assets/audio/sfx_pickup.wav",
    brassClick: "assets/audio/sfx_brass_click.wav",
    correct: "assets/audio/sfx_correct.wav",
    wrong: "assets/audio/sfx_wrong.wav",
    fanfare: "assets/audio/sfx_fanfare.wav",
    ui: "assets/audio/sfx_ui.wav"
  };
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "storybook_compass_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load(TRACKS);
    }
    unlockAndStartBgm() {
      void this.audio.unlock().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 900 });
        }
      });
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    playPickup() {
      this.audio.playSfx("pickup", { volume: 0.65, jitter: 0.06 });
    }
    playBrassClick() {
      this.audio.playSfx("brassClick", { volume: 0.48, jitter: 0.05, minGapMs: 75 });
    }
    playCorrect() {
      this.audio.playSfx("correct", { volume: 0.78, jitter: 0.03 });
    }
    playWrong() {
      this.audio.playSfx("wrong", { volume: 0.68, jitter: 0.02 });
    }
    playFanfare() {
      this.audio.playSfx("fanfare", { volume: 0.85 });
    }
    playUiClick() {
      this.audio.playSfx("ui", { volume: 0.52, jitter: 0.04 });
    }
  };

  // src/fables.ts
  var RING_META = {
    topic: {
      label: "TOPIC",
      shortDesc: "1\u20132 word big idea",
      color: "#f2c16b",
      glowColor: "rgba(242, 193, 107, 0.55)",
      badgeBg: "#6e4519"
    },
    summary: {
      label: "SUMMARY",
      shortDesc: "Story-specific events",
      color: "#7ed4cc",
      glowColor: "rgba(110, 206, 198, 0.52)",
      badgeBg: "#1b5357"
    },
    theme: {
      label: "THEME",
      shortDesc: "Universal life lesson",
      color: "#ffe082",
      glowColor: "rgba(255, 215, 96, 0.62)",
      badgeBg: "#7a520e"
    }
  };
  var FABLES = [
    {
      id: "borrowed_lantern",
      numeral: "I",
      title: "The Borrowed Lantern",
      story: "When autumn fog rolled over the harbor, Mira noticed old Tomas struggling to mend his fishing nets in the dark. Though her own lantern had barely an hour of oil left, she hung it on his post so he could finish before the tide rose. Walking home by moonlight, Mira shivered in the chill, yet smiled at the warm glow still shining behind her.",
      trinket: {
        id: "lantern",
        name: "Storyteller's Lantern",
        subtitle: "Awarded for calibrating generosity",
        spritePath: "assets/sprites/trinket_lantern.png"
      },
      cards: [
        {
          id: "f1_c1",
          text: "Generosity",
          ring: "topic",
          hints: {
            summary: "A single big-idea word with no story plot belongs in the Topic ring.",
            theme: "One word names a subject, not a full life lesson \u2014 try the Topic ring!"
          }
        },
        {
          id: "f1_c2",
          text: "Mira hung her last lantern on Tomas's post so he could mend his nets.",
          ring: "summary",
          hints: {
            topic: "This full sentence tells what happened in the story rather than a 1\u20132 word Topic.",
            theme: "Notice it names Mira and Tomas \u2014 plot-specific events belong in Summary, not Theme."
          }
        },
        {
          id: "f1_c3",
          text: "True kindness often asks us to share something we need ourselves.",
          ring: "theme",
          hints: {
            topic: "This is a complete life lesson, much deeper than a 1\u20132 word Topic.",
            summary: "No character names here! A lesson anyone can apply belongs in the Theme ring."
          }
        }
      ]
    },
    {
      id: "clockwork_meadow",
      numeral: "II",
      title: "The Wren and the Beetle",
      story: "Every morning, a tiny wren watched a proud beetle boast about how fast he could roll pebbles down the hill. When a sudden rainstorm flooded the beetles\u2019 burrows, the wren spent all afternoon weaving dry twigs into a shelter for the whole colony. By sunset, the beetle quietly thanked the wren, realizing speed could not build a roof.",
      trinket: {
        id: "owl",
        name: "Clockwork Owl",
        subtitle: "Awarded for calibrating humility",
        spritePath: "assets/sprites/trinket_owl.png"
      },
      cards: [
        {
          id: "f2_c1",
          text: "Humility & Helpfulness",
          ring: "topic",
          hints: {
            summary: "Short big-idea phrases without plot details belong in the Topic ring.",
            theme: "This names the subject, not a complete life lesson \u2014 try the Topic ring."
          }
        },
        {
          id: "f2_c2",
          text: "The wren wove dry twigs into a shelter after rain flooded the burrows.",
          ring: "summary",
          hints: {
            topic: "This describes a specific event from the fable, not a short Topic.",
            theme: "It retells what the wren did in this specific story \u2014 place it in Summary."
          }
        },
        {
          id: "f2_c3",
          text: "The proud beetle boasted about rolling pebbles quickly down the hill.",
          ring: "summary",
          hints: {
            topic: "This is a plot detail about the beetle, not a 1\u20132 word Topic.",
            theme: "This focuses on the beetle\u2019s actions in the story rather than a universal lesson."
          }
        },
        {
          id: "f2_c4",
          text: "Quiet helpfulness matters more than loud boasting when trouble arrives.",
          ring: "theme",
          hints: {
            topic: "A full sentence sharing wisdom goes beyond a simple Topic.",
            summary: "It applies to anyone in real life, with no story characters \u2014 that is a Theme!"
          }
        }
      ]
    },
    {
      id: "crooked_cedar",
      numeral: "III",
      title: "The Crooked Cedar",
      story: "On a windy cliffside, a young cedar tree bent sideways each winter while the straight pines beside it grew tall and stiff. The pines teased the cedar for its twisted trunk, until a fierce gale swept in from the sea. The rigid pines snapped in the wind, while the flexible cedar bowed low and stood unbroken at dawn.",
      trinket: {
        id: "quill",
        name: "Curator\u2019s Brass Quill",
        subtitle: "Awarded for calibrating adaptability",
        spritePath: "assets/sprites/trinket_quill.png"
      },
      cards: [
        {
          id: "f3_c1",
          text: "Adaptability",
          ring: "topic",
          hints: {
            summary: "A single word naming the story\u2019s subject belongs in the inner Topic ring.",
            theme: "A Theme is a full lesson sentence; a single big-idea word is a Topic."
          }
        },
        {
          id: "f3_c2",
          text: "The twisted cedar bowed in the sea gale while the stiff pines snapped.",
          ring: "summary",
          hints: {
            topic: "This retells the climax of the fable rather than naming a 1\u20132 word Topic.",
            theme: "It specifically describes the cedar and the pines \u2014 that belongs in Summary."
          }
        },
        {
          id: "f3_c3",
          text: "Being willing to bend and adjust can make us stronger than refusing to change.",
          ring: "theme",
          hints: {
            topic: "This full statement expresses a life lesson, not just a 1\u20132 word Topic.",
            summary: "Notice no trees are mentioned! A universal truth belongs in the Theme ring."
          }
        },
        {
          id: "f3_c4",
          text: "The straight pines teased the young cedar on the windy cliffside.",
          ring: "summary",
          hints: {
            topic: "This is a scene from the story, not a short Topic label.",
            theme: "This tells what happened between the pines and cedar \u2014 place it in Summary."
          }
        }
      ]
    },
    {
      id: "half_painted_bridge",
      numeral: "IV",
      title: "The Half-Painted Bridge",
      story: "Devon hurried to finish painting the village footbridge before his friends left for the river. He skipped sanding the damp boards and slapped on a single thin coat of blue paint. By the next afternoon, the paint had peeled into ragged strips, and Devon spent twice as long scraping and repainting it properly.",
      trinket: {
        id: "hourglass",
        name: "Golden Sand Hourglass",
        subtitle: "Awarded for calibrating patience",
        spritePath: "assets/sprites/trinket_hourglass.png"
      },
      cards: [
        {
          id: "f4_c1",
          text: "Careful Craftsmanship",
          ring: "topic",
          hints: {
            summary: "A two-word subject with no plot events belongs in the Topic ring.",
            theme: "This names the subject area, not a complete life lesson \u2014 try Topic."
          }
        },
        {
          id: "f4_c2",
          text: "Devon skipped sanding the damp boards so he could reach the river faster.",
          ring: "summary",
          hints: {
            topic: "This tells a specific plot event about Devon, not a short Topic.",
            theme: "It mentions Devon and the river \u2014 plot details belong in Summary."
          }
        },
        {
          id: "f4_c3",
          text: "Devon learned he should never rush when painting the village footbridge.",
          ring: "summary",
          hints: {
            topic: "This sentence is specific to Devon\u2019s story, not a 1\u20132 word Topic.",
            theme: "Tricky! Even though it mentions a lesson, it still names Devon and the footbridge \u2014 Themes must be universal."
          }
        },
        {
          id: "f4_c4",
          text: "Taking shortcuts to save time often creates more work in the end.",
          ring: "theme",
          hints: {
            topic: "This full life lesson goes far beyond a 1\u20132 word Topic.",
            summary: "No Devon or bridge here \u2014 this lesson applies to everyone, making it a Theme!"
          }
        }
      ]
    },
    {
      id: "whispering_orchard",
      numeral: "V",
      title: "The Stone-Wall Plum Tree",
      story: "Two neighbors, Clara and Bram, argued over which side of the stone wall owned a wild plum tree. Neither would prune its branches or water its roots while the quarrel lasted, and the tree grew tangled and barren. The next spring, they agreed to share both the chores and the harvest, and the branches hung heavy with sweet purple fruit.",
      trinket: {
        id: "key",
        name: "Compass-Rose Key",
        subtitle: "Awarded for calibrating cooperation",
        spritePath: "assets/sprites/trinket_key.png"
      },
      cards: [
        {
          id: "f5_c1",
          text: "Cooperation",
          ring: "topic",
          hints: {
            summary: "One big-idea word belongs in the inner Topic ring.",
            theme: "A single word is a Topic \u2014 look for a full universal sentence for Theme."
          }
        },
        {
          id: "f5_c2",
          text: "Clara and Bram neglected the plum tree while arguing over the stone wall.",
          ring: "summary",
          hints: {
            topic: "This retells what Clara and Bram did, not a 1\u20132 word Topic.",
            theme: "Because it names Clara, Bram, and the plum tree, it belongs in Summary."
          }
        },
        {
          id: "f5_c3",
          text: "Clara and Bram harvested sweet plums once they shared the orchard chores.",
          ring: "summary",
          hints: {
            topic: "This describes the ending of the plot, not a short Topic.",
            theme: "It stays inside Clara and Bram\u2019s story \u2014 universal Themes reach beyond the characters."
          }
        },
        {
          id: "f5_c4",
          text: "Working together creates rewards that stubborn rivalry destroys.",
          ring: "theme",
          hints: {
            topic: "This complete statement teaches a life lesson, not just a Topic.",
            summary: "No neighbors or plum tree mentioned \u2014 this universal message is the Theme!"
          }
        }
      ]
    },
    {
      id: "stargazers_notebook",
      numeral: "VI",
      title: "The Stargazer's Notebook",
      story: "For three winters, young Eli sketched every shooting star he saw in a battered leather notebook, even when his older cousins laughed at his messy charts. One autumn evening, Eli noticed a faint comet returning right where his notes predicted. When the town astronomer confirmed his discovery, Eli\u2019s careful pages became the pride of the observatory.",
      trinket: {
        id: "astrolabe",
        name: "Pocket Astrolabe",
        subtitle: "Awarded for calibrating persistence",
        spritePath: "assets/sprites/trinket_astrolabe.png"
      },
      cards: [
        {
          id: "f6_c1",
          text: "Curiosity & Persistence",
          ring: "topic",
          hints: {
            summary: "This short subject label belongs in the inner Topic ring.",
            theme: "A Theme needs a full life lesson sentence; a brief subject belongs in Topic."
          }
        },
        {
          id: "f6_c2",
          text: "Eli sketched shooting stars for three winters even when his cousins laughed.",
          ring: "summary",
          hints: {
            topic: "This recounts an event about Eli, not a 1\u20132 word Topic.",
            theme: "It mentions Eli and his cousins \u2014 story-specific details go in Summary."
          }
        },
        {
          id: "f6_c3",
          text: "Eli used his charts to spot a returning comet for the town astronomer.",
          ring: "summary",
          hints: {
            topic: "This tells what happened at the end of the story, not a short Topic.",
            theme: "It describes Eli\u2019s specific discovery rather than a universal lesson for all readers."
          }
        },
        {
          id: "f6_c4",
          text: "Steady dedication to what you love can lead to remarkable discoveries.",
          ring: "theme",
          hints: {
            topic: "This full sentence shares a broad life lesson, not a 1\u20132 word Topic.",
            summary: "No Eli or comet here \u2014 a timeless truth anyone can learn belongs in Theme!"
          }
        }
      ]
    }
  ];
  function getFallbackHint(correctRing, attemptedRing) {
    if (correctRing === "topic") {
      return "A short 1\u20132 word big idea without story details belongs in the Topic ring.";
    }
    if (correctRing === "summary") {
      return attemptedRing === "theme" ? "This mentions specific characters or events from the fable \u2014 place it in Summary, not Theme." : "Plot events describing what the characters did belong in the Summary ring.";
    }
    return "This universal life lesson applies beyond the story\u2019s characters \u2014 place it in the Theme ring!";
  }

  // src/compassCanvas.ts
  var CompassCanvasRenderer = class {
    canvas;
    ctx;
    deskImg = null;
    compassImg = null;
    width = 1280;
    height = 720;
    dpr = 1;
    elapsed = 0;
    needleAngle = -Math.PI / 2;
    targetNeedleAngle = -Math.PI / 2;
    wobbleTime = 0;
    calibrationGlow = 0;
    hoveredRing = null;
    activeDragOrSelection = false;
    ringCounts = {
      topic: { placed: 0, total: 1 },
      summary: { placed: 0, total: 1 },
      theme: { placed: 0, total: 1 }
    };
    ringFlash = {
      topic: 0,
      summary: 0,
      theme: 0
    };
    ringErrorFlash = {
      topic: 0,
      summary: 0,
      theme: 0
    };
    metrics = {
      cx: 860,
      cy: 380,
      outerRadius: 230,
      topicMaxR: 84,
      summaryMaxR: 152,
      themeMaxR: 230
    };
    motes = [];
    sparkles = [];
    pulses = [];
    compassZoneEl = null;
    constructor(canvas, compassZoneEl) {
      this.canvas = canvas;
      this.compassZoneEl = compassZoneEl;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not acquire 2D canvas context");
      }
      this.ctx = ctx;
      this.initMotes();
      this.loadImages();
      this.resize();
    }
    initMotes() {
      this.motes = [];
      for (let i = 0; i < 34; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          vx: (Math.random() - 0.5) * 8e-3,
          vy: -4e-3 - Math.random() * 9e-3,
          r: 1.1 + Math.random() * 2.1,
          alpha: 0.14 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    loadImages() {
      const desk = new Image();
      desk.src = "assets/backgrounds/curator_desk.png";
      desk.onload = () => {
        this.deskImg = desk;
      };
      const compass = new Image();
      compass.src = "assets/sprites/brass_compass.png";
      compass.onload = () => {
        this.compassImg = compass;
      };
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.updateCompassMetrics();
    }
    updateCompassMetrics() {
      if (this.compassZoneEl) {
        const rect = this.compassZoneEl.getBoundingClientRect();
        if (rect.width > 80 && rect.height > 80) {
          const cx2 = rect.left + rect.width * 0.5;
          const cy2 = rect.top + rect.height * 0.5;
          const maxR = Math.min(rect.width, rect.height) * 0.465;
          const outerRadius2 = Math.max(96, Math.min(275, maxR));
          this.metrics = {
            cx: cx2,
            cy: cy2,
            outerRadius: outerRadius2,
            topicMaxR: outerRadius2 * 0.37,
            summaryMaxR: outerRadius2 * 0.675,
            themeMaxR: outerRadius2 * 1
          };
          return;
        }
      }
      const cx = this.width * 0.67;
      const cy = this.height * 0.52;
      const outerRadius = Math.max(100, Math.min(this.width * 0.24, this.height * 0.37, 260));
      this.metrics = {
        cx,
        cy,
        outerRadius,
        topicMaxR: outerRadius * 0.37,
        summaryMaxR: outerRadius * 0.675,
        themeMaxR: outerRadius * 1
      };
    }
    getMetrics() {
      return this.metrics;
    }
    hitTestRing(clientX, clientY) {
      const dx = clientX - this.metrics.cx;
      const dy = clientY - this.metrics.cy;
      const dist = Math.hypot(dx, dy);
      if (dist > this.metrics.themeMaxR * 1.06) return null;
      if (dist <= this.metrics.topicMaxR) return "topic";
      if (dist <= this.metrics.summaryMaxR) return "summary";
      return "theme";
    }
    setHoveredRing(ring, activeSelection) {
      this.hoveredRing = ring;
      this.activeDragOrSelection = activeSelection;
      if (ring === "topic") {
        this.targetNeedleAngle = -Math.PI * 0.5;
      } else if (ring === "summary") {
        this.targetNeedleAngle = -Math.PI * 0.12;
      } else if (ring === "theme") {
        this.targetNeedleAngle = Math.PI * 0.25;
      }
    }
    setRingCounts(counts) {
      this.ringCounts = counts;
    }
    triggerCorrectFeedback(ring, clientX, clientY) {
      this.ringFlash[ring] = 1;
      const { cx, cy, topicMaxR, summaryMaxR, themeMaxR } = this.metrics;
      const targetR = ring === "topic" ? topicMaxR * 0.65 : ring === "summary" ? (topicMaxR + summaryMaxR) * 0.5 : (summaryMaxR + themeMaxR) * 0.5;
      this.pulses.push({
        radius: targetR * 0.85,
        maxRadius: targetR * 1.32,
        alpha: 0.9,
        color: RING_META[ring].color,
        lineWidth: 5
      });
      const sx = clientX ?? cx;
      const sy = clientY ?? cy;
      for (let i = 0; i < 18; i++) {
        const ang = Math.PI * 2 * i / 18 + Math.random() * 0.25;
        const spd = 45 + Math.random() * 115;
        this.sparkles.push({
          x: sx,
          y: sy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
          size: 2.2 + Math.random() * 3.2,
          color: i % 2 === 0 ? "#ffe794" : RING_META[ring].color
        });
      }
    }
    triggerWrongFeedback(ring) {
      this.wobbleTime = 0.42;
      this.ringErrorFlash[ring] = 1;
    }
    triggerCalibrationPulse() {
      this.calibrationGlow = 1.6;
      const { cx, cy, outerRadius } = this.metrics;
      for (let i = 0; i < 3; i++) {
        this.pulses.push({
          radius: outerRadius * (0.18 + i * 0.22),
          maxRadius: outerRadius * (1.42 + i * 0.16),
          alpha: 0.95 - i * 0.15,
          color: "#ffdf78",
          lineWidth: 6 - i
        });
      }
      for (let i = 0; i < 42; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = outerRadius * (0.2 + Math.random() * 0.78);
        const spd = 30 + Math.random() * 120;
        this.sparkles.push({
          x: cx + Math.cos(ang) * dist,
          y: cy + Math.sin(ang) * dist,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          life: 0,
          maxLife: 0.85 + Math.random() * 0.55,
          size: 2.5 + Math.random() * 3.8,
          color: i % 3 === 0 ? "#fff4cc" : "#ffd25a"
        });
      }
    }
    step(dt) {
      const safeDt = Math.min(dt, 0.05);
      this.elapsed += safeDt;
      if (!this.hoveredRing) {
        this.targetNeedleAngle = -Math.PI / 2 + Math.sin(this.elapsed * 0.75) * 0.28;
      }
      let diff = this.targetNeedleAngle - this.needleAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.needleAngle += diff * Math.min(1, safeDt * 7.5);
      if (this.wobbleTime > 0) {
        this.wobbleTime = Math.max(0, this.wobbleTime - safeDt);
      }
      if (this.calibrationGlow > 0) {
        this.calibrationGlow = Math.max(0, this.calibrationGlow - safeDt * 0.95);
      }
      for (const r of ["topic", "summary", "theme"]) {
        if (this.ringFlash[r] > 0) {
          this.ringFlash[r] = Math.max(0, this.ringFlash[r] - safeDt * 1.8);
        }
        if (this.ringErrorFlash[r] > 0) {
          this.ringErrorFlash[r] = Math.max(0, this.ringErrorFlash[r] - safeDt * 2.2);
        }
      }
      for (const m of this.motes) {
        m.x += m.vx * safeDt;
        m.y += m.vy * safeDt;
        if (m.y < -0.02) {
          m.y = 1.02;
          m.x = Math.random();
        }
        if (m.x < -0.02) m.x = 1.02;
        if (m.x > 1.02) m.x = -0.02;
      }
      for (let i = this.pulses.length - 1; i >= 0; i--) {
        const p = this.pulses[i];
        p.radius += (p.maxRadius - p.radius) * Math.min(1, safeDt * 4.5) + 45 * safeDt;
        p.alpha -= safeDt * 1.15;
        if (p.alpha <= 0.01) {
          this.pulses.splice(i, 1);
        }
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.life += safeDt;
        s.x += s.vx * safeDt;
        s.y += s.vy * safeDt;
        s.vx *= 0.96;
        s.vy *= 0.96;
        if (s.life >= s.maxLife) {
          this.sparkles.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      this.drawBackdrop(ctx);
      this.drawMotes(ctx);
      this.drawCompass(ctx);
      this.drawPulsesAndSparkles(ctx);
      ctx.restore();
    }
    drawBackdrop(ctx) {
      if (this.deskImg && this.deskImg.complete && this.deskImg.naturalWidth > 0) {
        const imgRatio = this.deskImg.naturalWidth / this.deskImg.naturalHeight;
        const viewRatio = this.width / this.height;
        let dw = this.width;
        let dh = this.height;
        let dx = 0;
        let dy = 0;
        if (viewRatio > imgRatio) {
          dh = this.width / imgRatio;
          dy = (this.height - dh) * 0.5;
        } else {
          dw = this.height * imgRatio;
          dx = (this.width - dw) * 0.5;
        }
        ctx.drawImage(this.deskImg, dx, dy, dw, dh);
      } else {
        const grad = ctx.createRadialGradient(
          this.width * 0.45,
          this.height * 0.35,
          40,
          this.width * 0.5,
          this.height * 0.5,
          Math.max(this.width, this.height) * 0.78
        );
        grad.addColorStop(0, "#4a2e1b");
        grad.addColorStop(1, "#1d110a");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.width, this.height);
      }
      const vig = ctx.createRadialGradient(
        this.metrics.cx,
        this.metrics.cy,
        this.metrics.outerRadius * 0.25,
        this.width * 0.5,
        this.height * 0.5,
        Math.max(this.width, this.height) * 0.85
      );
      vig.addColorStop(0, "rgba(255, 214, 130, 0.08)");
      vig.addColorStop(0.6, "rgba(24, 13, 6, 0.12)");
      vig.addColorStop(1, "rgba(12, 6, 3, 0.45)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, this.width, this.height);
    }
    drawMotes(ctx) {
      for (const m of this.motes) {
        const twinkle = 0.55 + 0.45 * Math.sin(this.elapsed * 1.9 + m.phase);
        ctx.beginPath();
        ctx.arc(m.x * this.width, m.y * this.height, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 224, 146, ${(m.alpha * twinkle).toFixed(3)})`;
        ctx.fill();
      }
    }
    drawCompass(ctx) {
      const { cx, cy, outerRadius, topicMaxR, summaryMaxR, themeMaxR } = this.metrics;
      const wobbleOffset = this.wobbleTime > 0 ? Math.sin(this.wobbleTime * 48) * 7 * (this.wobbleTime / 0.42) : 0;
      ctx.save();
      ctx.translate(cx + wobbleOffset, cy);
      const glowStrength = 0.22 + Math.min(0.45, this.calibrationGlow * 0.32);
      const aura = ctx.createRadialGradient(0, 0, outerRadius * 0.5, 0, 0, outerRadius * 1.24);
      aura.addColorStop(0, `rgba(255, 210, 102, ${glowStrength.toFixed(3)})`);
      aura.addColorStop(0.7, `rgba(214, 152, 54, ${(glowStrength * 0.35).toFixed(3)})`);
      aura.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, outerRadius * 1.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.beginPath();
      ctx.arc(4, 10, outerRadius * 1.01, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(8, 4, 2, 0.52)";
      ctx.filter = "blur(10px)";
      ctx.fill();
      ctx.restore();
      if (this.compassImg && this.compassImg.complete && this.compassImg.naturalWidth > 0) {
        ctx.save();
        ctx.rotate(Math.sin(this.elapsed * 0.25) * 0.015);
        const size = outerRadius * 2.04;
        ctx.drawImage(this.compassImg, -size * 0.5, -size * 0.5, size, size);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, outerRadius, 0, Math.PI * 2);
        ctx.fillStyle = "#3a291a";
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#d8a64a";
        ctx.stroke();
      }
      this.drawRingBand(ctx, summaryMaxR, themeMaxR * 0.94, "theme");
      this.drawRingBand(ctx, topicMaxR, summaryMaxR, "summary");
      this.drawRingBand(ctx, 0, topicMaxR, "topic");
      for (const r of [topicMaxR, summaryMaxR, themeMaxR * 0.94]) {
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(246, 206, 122, 0.78)";
        ctx.lineWidth = Math.max(1.5, outerRadius * 0.01);
        ctx.stroke();
      }
      ctx.save();
      ctx.rotate(this.needleAngle);
      const nLen = topicMaxR * 0.78;
      const nWid = Math.max(4, outerRadius * 0.028);
      ctx.beginPath();
      ctx.moveTo(nLen, 0);
      ctx.lineTo(0, -nWid);
      ctx.lineTo(-nLen * 0.38, 0);
      ctx.lineTo(0, nWid);
      ctx.closePath();
      ctx.fillStyle = "rgba(255, 224, 130, 0.88)";
      ctx.fill();
      ctx.strokeStyle = "#4e300d";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(4, outerRadius * 0.03), 0, Math.PI * 2);
      ctx.fillStyle = "#fff0bc";
      ctx.fill();
      ctx.strokeStyle = "#5c3911";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
      this.drawRingLabelPlaque(ctx, "theme", 0, -(summaryMaxR + themeMaxR * 0.94) * 0.5);
      this.drawRingLabelPlaque(ctx, "summary", 0, -(topicMaxR + summaryMaxR) * 0.5);
      this.drawRingLabelPlaque(ctx, "topic", 0, topicMaxR * 0.42);
      this.drawRingProgressPips(ctx, "theme", (summaryMaxR + themeMaxR * 0.94) * 0.5);
      this.drawRingProgressPips(ctx, "summary", (topicMaxR + summaryMaxR) * 0.5);
      this.drawRingProgressPips(ctx, "topic", topicMaxR * 0.76);
      ctx.restore();
    }
    drawRingBand(ctx, innerR, outerR, ring) {
      const isHovered = this.hoveredRing === ring;
      const flash = this.ringFlash[ring];
      const errFlash = this.ringErrorFlash[ring];
      const counts = this.ringCounts[ring];
      const isComplete = counts.total > 0 && counts.placed >= counts.total;
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, outerR, 0, Math.PI * 2, false);
      if (innerR > 0) {
        ctx.arc(0, 0, innerR, 0, Math.PI * 2, true);
      }
      ctx.closePath();
      if (ring === "topic") {
        ctx.fillStyle = "rgba(42, 24, 10, 0.42)";
      } else if (ring === "summary") {
        ctx.fillStyle = "rgba(13, 46, 50, 0.42)";
      } else {
        ctx.fillStyle = "rgba(54, 34, 8, 0.36)";
      }
      ctx.fill();
      if (isHovered) {
        const pulse = 0.24 + 0.08 * Math.sin(this.elapsed * 8);
        ctx.fillStyle = ring === "summary" ? `rgba(116, 224, 214, ${(pulse + (this.activeDragOrSelection ? 0.14 : 0)).toFixed(3)})` : `rgba(255, 218, 112, ${(pulse + (this.activeDragOrSelection ? 0.14 : 0)).toFixed(3)})`;
        ctx.fill();
        ctx.strokeStyle = RING_META[ring].color;
        ctx.lineWidth = 3.2;
        ctx.stroke();
      } else if (this.activeDragOrSelection) {
        const invite = 0.06 + 0.04 * Math.sin(this.elapsed * 4.5);
        ctx.fillStyle = `rgba(255, 226, 150, ${invite.toFixed(3)})`;
        ctx.fill();
      }
      if (isComplete || this.calibrationGlow > 0) {
        const sheen = isComplete ? 0.14 : 0;
        const calib = Math.min(0.35, this.calibrationGlow * 0.22);
        ctx.fillStyle = `rgba(255, 218, 104, ${(sheen + calib).toFixed(3)})`;
        ctx.fill();
      }
      if (flash > 0) {
        ctx.fillStyle = `rgba(255, 236, 148, ${(flash * 0.48).toFixed(3)})`;
        ctx.fill();
      }
      if (errFlash > 0) {
        ctx.fillStyle = `rgba(232, 108, 84, ${(errFlash * 0.42).toFixed(3)})`;
        ctx.fill();
      }
      ctx.restore();
    }
    drawRingLabelPlaque(ctx, ring, x, y) {
      const meta = RING_META[ring];
      const scale = Math.max(0.68, Math.min(1.05, this.metrics.outerRadius / 225));
      const isHovered = this.hoveredRing === ring;
      const titleSize = Math.round(13.5 * scale);
      const subSize = Math.round(10.5 * scale);
      const showSub = this.metrics.outerRadius >= 155;
      ctx.save();
      ctx.translate(x, y);
      ctx.font = `700 ${titleSize}px "Spectral", Georgia, serif`;
      const titleW = ctx.measureText(meta.label).width;
      ctx.font = `400 ${subSize}px "Spectral", Georgia, serif`;
      const subW = showSub ? ctx.measureText(meta.shortDesc).width : 0;
      const padX = Math.round(10 * scale);
      const padY = Math.round(4 * scale);
      const boxW = Math.max(titleW, subW) + padX * 2;
      const boxH = showSub ? titleSize + subSize + padY * 2 + 2 : titleSize + padY * 2;
      const r = boxH * 0.45;
      ctx.beginPath();
      ctx.roundRect(-boxW * 0.5, -boxH * 0.5, boxW, boxH, r);
      ctx.fillStyle = isHovered ? "rgba(40, 24, 11, 0.95)" : "rgba(26, 16, 9, 0.88)";
      ctx.fill();
      ctx.lineWidth = isHovered ? 2 : 1.25;
      ctx.strokeStyle = isHovered ? "#ffe28a" : meta.color;
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isHovered ? "#fff6d6" : meta.color;
      ctx.font = `700 ${titleSize}px "Spectral", Georgia, serif`;
      ctx.fillText(meta.label, 0, showSub ? -subSize * 0.52 : 0.5);
      if (showSub) {
        ctx.fillStyle = "rgba(244, 232, 206, 0.92)";
        ctx.font = `400 ${subSize}px "Spectral", Georgia, serif`;
        ctx.fillText(meta.shortDesc, 0, titleSize * 0.54);
      }
      ctx.restore();
    }
    drawRingProgressPips(ctx, ring, radius) {
      const counts = this.ringCounts[ring];
      if (counts.total <= 0) return;
      const pipR = Math.max(3.6, this.metrics.outerRadius * 0.022);
      const spacingAng = Math.max(0.12, pipR * 3.1 / Math.max(radius, 30));
      const startAng = Math.PI * 0.5 - (counts.total - 1) * spacingAng * 0.5;
      for (let i = 0; i < counts.total; i++) {
        const ang = startAng + i * spacingAng;
        const px = Math.cos(ang) * radius;
        const py = Math.sin(ang) * radius;
        const filled = i < counts.placed;
        ctx.beginPath();
        ctx.arc(px, py, pipR, 0, Math.PI * 2);
        ctx.fillStyle = filled ? "#ffe082" : "rgba(22, 13, 7, 0.78)";
        ctx.fill();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = filled ? "#fff8dc" : RING_META[ring].color;
        ctx.stroke();
      }
    }
    drawPulsesAndSparkles(ctx) {
      const { cx, cy } = this.metrics;
      ctx.save();
      for (const p of this.pulses) {
        ctx.beginPath();
        ctx.arc(cx, cy, p.radius, 0, Math.PI * 2);
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        ctx.lineWidth = p.lineWidth;
        ctx.stroke();
      }
      for (const s of this.sparkles) {
        const t = s.life / s.maxLife;
        const alpha = Math.sin(Math.PI * (1 - t));
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * (1 - t * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  };

  // src/main.ts
  var SAVE_KEY = "save_slot_1";
  var HIGH_SCORE_KEY = "high_score";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    currentFableIndex: 0,
    completedFableIds: [],
    earnedTrinketIds: [],
    score: 0,
    perfectCalibrations: 0,
    totalAttempts: 0,
    correctPlacements: 0
  };
  var StorybookCompassGame = class {
    canvas;
    compassZone;
    renderer;
    sound;
    // DOM elements
    hudBar;
    workspace;
    titleOverlay;
    guideOverlay;
    completeOverlay;
    fableCompleteCard;
    dragGhost;
    hintRibbon;
    cardsList;
    sortedList;
    trinketShelf;
    hudFableNum;
    hudScore;
    fableKicker;
    fableTitle;
    fableBody;
    trayInstruction;
    rewardImg;
    rewardName;
    rewardSub;
    btnNextFable;
    btnStart;
    btnContinue;
    btnMute;
    btnHelp;
    btnCloseGuide;
    btnPlayAgain;
    finalScoreEl;
    finalAccuracyEl;
    showcaseGrid;
    // Game state
    screen = "title";
    paused = false;
    saveData = structuredClone(DEFAULT_SAVE);
    highScore = 0;
    currentFableIndex = 0;
    remainingCards = [];
    placedCards = [];
    cardMistakeIds = /* @__PURE__ */ new Set();
    fableComplete = false;
    selectedCardId = null;
    hoveredRing = null;
    // Drag state
    dragState = null;
    lastFrameTs = 0;
    rafId = 0;
    isTouchDevice = false;
    constructor() {
      this.canvas = this.requireEl("bg-canvas");
      this.compassZone = this.requireEl("compass-zone");
      this.hudBar = this.requireEl("hud-bar");
      this.workspace = this.requireEl("workspace");
      this.titleOverlay = this.requireEl("title-overlay");
      this.guideOverlay = this.requireEl("guide-overlay");
      this.completeOverlay = this.requireEl("complete-overlay");
      this.fableCompleteCard = this.requireEl("fable-complete-card");
      this.dragGhost = this.requireEl("drag-ghost");
      this.hintRibbon = this.requireEl("hint-ribbon");
      this.cardsList = this.requireEl("cards-list");
      this.sortedList = this.requireEl("sorted-list");
      this.trinketShelf = this.requireEl("trinket-shelf");
      this.hudFableNum = this.requireEl("hud-fable-num");
      this.hudScore = this.requireEl("hud-score");
      this.fableKicker = this.requireEl("fable-kicker");
      this.fableTitle = this.requireEl("fable-title");
      this.fableBody = this.requireEl("fable-body");
      this.trayInstruction = this.requireEl("tray-instruction");
      this.rewardImg = this.requireEl("reward-img");
      this.rewardName = this.requireEl("reward-name");
      this.rewardSub = this.requireEl("reward-sub");
      this.btnNextFable = this.requireEl("btn-next-fable");
      this.btnStart = this.requireEl("btn-start");
      this.btnContinue = this.requireEl("btn-continue");
      this.btnMute = this.requireEl("btn-mute");
      this.btnHelp = this.requireEl("btn-help");
      this.btnCloseGuide = this.requireEl("btn-close-guide");
      this.btnPlayAgain = this.requireEl("btn-play-again");
      this.finalScoreEl = this.requireEl("final-score");
      this.finalAccuracyEl = this.requireEl("final-accuracy");
      this.showcaseGrid = this.requireEl("showcase-grid");
      this.isTouchDevice = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      this.renderer = new CompassCanvasRenderer(this.canvas, this.compassZone);
      this.sound = new SoundController();
      this.buildTrinketShelf();
      this.bindEvents();
      this.registerWindowHandle();
      void this.initAsync();
      this.startLoop();
    }
    requireEl(id) {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing required DOM element #${id}`);
      return el;
    }
    async initAsync() {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      this.sound.preload().catch(() => {
      });
      this.updateMuteButton();
      await this.hydrateSave();
      registerAutoSave(
        () => ({
          [HIGH_SCORE_KEY]: Math.max(this.highScore, this.saveData.score),
          [SAVE_KEY]: this.buildSaveSnapshot()
        }),
        { intervalMs: 12e3 }
      );
    }
    async hydrateSave() {
      try {
        const [rawSave, savedHigh] = await Promise.all([
          loadState(SAVE_KEY, null),
          loadState(HIGH_SCORE_KEY, 0)
        ]);
        this.highScore = Number.isFinite(savedHigh) ? savedHigh : 0;
        if (rawSave && typeof rawSave === "object") {
          const idx = Number.isFinite(rawSave.currentFableIndex) ? Math.max(0, Math.min(FABLES.length - 1, Number(rawSave.currentFableIndex))) : 0;
          const completed = Array.isArray(rawSave.completedFableIds) ? rawSave.completedFableIds.filter((id) => typeof id === "string") : [];
          const trinkets = Array.isArray(rawSave.earnedTrinketIds) ? rawSave.earnedTrinketIds.filter((id) => typeof id === "string") : [];
          this.saveData = {
            ...structuredClone(DEFAULT_SAVE),
            currentFableIndex: idx,
            completedFableIds: completed,
            earnedTrinketIds: trinkets,
            score: Number.isFinite(rawSave.score) ? Number(rawSave.score) : 0,
            perfectCalibrations: Number.isFinite(rawSave.perfectCalibrations) ? Number(rawSave.perfectCalibrations) : 0,
            totalAttempts: Number.isFinite(rawSave.totalAttempts) ? Number(rawSave.totalAttempts) : 0,
            correctPlacements: Number.isFinite(rawSave.correctPlacements) ? Number(rawSave.correctPlacements) : 0
          };
          if (completed.length > 0 && completed.length < FABLES.length && this.screen === "title") {
            this.btnContinue.style.display = "inline-flex";
            this.btnStart.textContent = "New Study";
          }
          this.refreshTrinketShelf();
        }
      } catch {
        this.saveData = structuredClone(DEFAULT_SAVE);
      }
    }
    buildSaveSnapshot() {
      return {
        ...this.saveData,
        currentFableIndex: this.currentFableIndex
      };
    }
    persistProgress() {
      this.highScore = Math.max(this.highScore, this.saveData.score);
      void saveState(SAVE_KEY, this.buildSaveSnapshot());
      void saveState(HIGH_SCORE_KEY, this.highScore);
    }
    buildTrinketShelf() {
      const label = this.trinketShelf.querySelector(".shelf-label");
      this.trinketShelf.innerHTML = "";
      if (label) this.trinketShelf.appendChild(label);
      for (const fable of FABLES) {
        const slot = document.createElement("div");
        slot.className = "trinket-slot";
        slot.dataset.trinketId = fable.trinket.id;
        slot.title = `${fable.trinket.name} (${fable.title})`;
        const img = document.createElement("img");
        img.src = fable.trinket.spritePath;
        img.alt = fable.trinket.name;
        slot.appendChild(img);
        this.trinketShelf.appendChild(slot);
      }
    }
    refreshTrinketShelf(justEarnedId) {
      const slots = this.trinketShelf.querySelectorAll(".trinket-slot");
      slots.forEach((slot) => {
        const id = slot.dataset.trinketId ?? "";
        const earned = this.saveData.earnedTrinketIds.includes(id);
        slot.classList.toggle("earned", earned);
        slot.classList.remove("just-earned");
        if (justEarnedId && id === justEarnedId) {
          void slot.offsetWidth;
          slot.classList.add("just-earned");
        }
      });
    }
    bindEvents() {
      const onResize = () => {
        this.renderer.resize();
      };
      window.addEventListener("resize", onResize);
      this.btnStart.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.startNewGame();
      });
      this.btnContinue.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.continueSavedGame();
      });
      this.btnPlayAgain.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.startNewGame();
      });
      this.btnNextFable.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.nextFable();
      });
      this.btnMute.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.toggleMute();
        this.updateMuteButton();
      });
      this.btnHelp.addEventListener("click", () => {
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.guideOverlay.classList.remove("hidden");
      });
      this.btnCloseGuide.addEventListener("click", () => {
        this.sound.playUiClick();
        this.guideOverlay.classList.add("hidden");
      });
      window.addEventListener("pointermove", (e) => this.handlePointerMove(e));
      window.addEventListener("pointerup", (e) => this.handlePointerUp(e));
      window.addEventListener("pointercancel", (e) => this.handlePointerUp(e));
      this.compassZone.addEventListener("pointerdown", (e) => {
        if (this.screen !== "playing" || this.fableComplete) return;
        this.sound.unlockAndStartBgm();
        const ring = this.renderer.hitTestRing(e.clientX, e.clientY);
        if (!ring) return;
        if (this.selectedCardId) {
          this.attemptPlaceCard(this.selectedCardId, ring, e.clientX, e.clientY);
        } else {
          this.sound.playBrassClick();
          this.setHint(
            `<strong>${RING_META[ring].label}</strong> (${RING_META[ring].shortDesc}) \u2014 drag or tap a statement card first to place it here.`,
            "neutral"
          );
        }
      });
      this.compassZone.addEventListener("pointermove", (e) => {
        if (this.screen !== "playing" || this.fableComplete || this.dragState?.isDragging) return;
        const ring = this.renderer.hitTestRing(e.clientX, e.clientY);
        this.updateHoveredRing(ring, Boolean(this.selectedCardId));
      });
      this.compassZone.addEventListener("pointerleave", () => {
        if (!this.dragState?.isDragging) {
          this.updateHoveredRing(null, Boolean(this.selectedCardId));
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.sound.unlockAndStartBgm();
          this.sound.playUiClick();
          this.startNewGame();
          return;
        }
        if (!this.guideOverlay.classList.contains("hidden")) {
          if (e.key === "Escape" || e.key === "Enter") {
            this.guideOverlay.classList.add("hidden");
          }
          return;
        }
        if (this.screen !== "playing") return;
        if (this.fableComplete && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.sound.playUiClick();
          this.nextFable();
          return;
        }
        if (this.remainingCards.length === 0) return;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") {
          e.preventDefault();
          this.cycleSelection(1);
        } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
          e.preventDefault();
          this.cycleSelection(-1);
        } else if (e.key === "1" || e.key === "2" || e.key === "3") {
          const ringMap = { "1": "topic", "2": "summary", "3": "theme" };
          const cardId = this.selectedCardId ?? this.remainingCards[0]?.id;
          if (cardId) {
            this.attemptPlaceCard(cardId, ringMap[e.key]);
          }
        }
      });
    }
    cycleSelection(dir) {
      if (this.remainingCards.length === 0) return;
      const idx = this.remainingCards.findIndex((c) => c.id === this.selectedCardId);
      const nextIdx = idx === -1 ? 0 : (idx + dir + this.remainingCards.length) % this.remainingCards.length;
      this.selectCard(this.remainingCards[nextIdx].id);
    }
    updateMuteButton() {
      const muted = this.sound.isMuted();
      this.btnMute.textContent = muted ? "Muted" : "Sound On";
    }
    startNewGame() {
      this.saveData = structuredClone(DEFAULT_SAVE);
      void deleteState(SAVE_KEY);
      this.currentFableIndex = 0;
      this.enterPlayingScreen();
      this.loadFable(0);
    }
    continueSavedGame() {
      let targetIndex = this.saveData.currentFableIndex;
      if (this.saveData.completedFableIds.includes(FABLES[targetIndex]?.id ?? "")) {
        const nextUnfinished = FABLES.findIndex(
          (f) => !this.saveData.completedFableIds.includes(f.id)
        );
        targetIndex = nextUnfinished >= 0 ? nextUnfinished : 0;
      }
      this.currentFableIndex = targetIndex;
      this.enterPlayingScreen();
      this.loadFable(targetIndex);
    }
    enterPlayingScreen() {
      this.screen = "playing";
      this.titleOverlay.classList.add("hidden");
      this.completeOverlay.classList.add("hidden");
      this.guideOverlay.classList.add("hidden");
      this.hudBar.classList.add("visible");
      this.workspace.classList.add("visible");
      this.refreshTrinketShelf();
      requestAnimationFrame(() => this.renderer.updateCompassMetrics());
    }
    loadFable(index) {
      const fable = FABLES[index] ?? FABLES[0];
      this.currentFableIndex = index;
      this.fableComplete = false;
      this.selectedCardId = null;
      this.cardMistakeIds.clear();
      this.placedCards = [];
      this.remainingCards = this.shuffleCards(fable.cards);
      this.fableCompleteCard.classList.remove("open");
      this.hudFableNum.textContent = `${index + 1} / ${FABLES.length}`;
      this.hudScore.textContent = `${this.saveData.score}`;
      this.fableKicker.textContent = `Fable ${fable.numeral} of ${FABLES.length}`;
      this.fableTitle.textContent = fable.title;
      this.fableBody.textContent = fable.story;
      this.trayInstruction.textContent = this.isTouchDevice ? "Drag or tap a card, then tap a ring" : "Drag a card to a ring, or click to select";
      this.setHint(
        "Sort each card into <strong>Topic</strong> (inner), <strong>Summary</strong> (middle), or <strong>Theme</strong> (outer).",
        "neutral"
      );
      this.renderCards();
      this.syncRingCounts(fable);
      this.updateHoveredRing(null, false);
      this.syncWindowState();
      requestAnimationFrame(() => this.renderer.updateCompassMetrics());
    }
    shuffleCards(cards) {
      const copy = [...cards];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = (i * 7 + this.currentFableIndex * 3 + 1) % (i + 1);
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }
    syncRingCounts(fable) {
      const counts = {
        topic: { placed: 0, total: 0 },
        summary: { placed: 0, total: 0 },
        theme: { placed: 0, total: 0 }
      };
      for (const c of fable.cards) {
        counts[c.ring].total += 1;
      }
      for (const p of this.placedCards) {
        counts[p.ring].placed += 1;
      }
      this.renderer.setRingCounts(counts);
    }
    renderCards() {
      this.cardsList.innerHTML = "";
      for (const card of this.remainingCards) {
        const el = document.createElement("div");
        el.className = "statement-card";
        el.dataset.cardId = card.id;
        if (this.selectedCardId === card.id) {
          el.classList.add("selected");
        }
        const grip = document.createElement("div");
        grip.className = "card-grip";
        grip.setAttribute("aria-hidden", "true");
        for (let i = 0; i < 6; i++) {
          grip.appendChild(document.createElement("span"));
        }
        const text = document.createElement("div");
        text.className = "card-text";
        text.textContent = card.text;
        el.appendChild(grip);
        el.appendChild(text);
        el.addEventListener("pointerdown", (e) => this.handleCardPointerDown(e, card));
        this.cardsList.appendChild(el);
      }
      this.sortedList.innerHTML = "";
      for (const placed of this.placedCards) {
        const row = document.createElement("div");
        row.className = "sorted-item";
        const tag = document.createElement("span");
        tag.className = `ring-tag ${placed.ring}`;
        tag.textContent = RING_META[placed.ring].label;
        const txt = document.createElement("span");
        txt.textContent = placed.card.text;
        row.appendChild(tag);
        row.appendChild(txt);
        this.sortedList.appendChild(row);
      }
    }
    handleCardPointerDown(e, card) {
      if (this.screen !== "playing" || this.fableComplete) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;
      this.sound.unlockAndStartBgm();
      this.sound.playPickup();
      this.dragState = {
        cardId: card.id,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        isDragging: false
      };
    }
    handlePointerMove(e) {
      if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
      const dist = Math.hypot(e.clientX - this.dragState.startX, e.clientY - this.dragState.startY);
      if (!this.dragState.isDragging && dist > 7) {
        this.dragState.isDragging = true;
        const card = this.remainingCards.find((c) => c.id === this.dragState?.cardId);
        if (card) {
          this.dragGhost.textContent = card.text;
          this.dragGhost.style.display = "block";
          const srcEl = this.cardsList.querySelector(
            `[data-card-id="${card.id}"]`
          );
          srcEl?.classList.add("dragging-source");
        }
      }
      if (this.dragState.isDragging) {
        this.dragGhost.style.left = `${e.clientX}px`;
        this.dragGhost.style.top = `${e.clientY}px`;
        const ring = this.renderer.hitTestRing(e.clientX, e.clientY);
        this.updateHoveredRing(ring, true);
      }
    }
    handlePointerUp(e) {
      if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
      const state = this.dragState;
      this.dragState = null;
      this.dragGhost.style.display = "none";
      const srcEl = this.cardsList.querySelector(
        `[data-card-id="${state.cardId}"]`
      );
      srcEl?.classList.remove("dragging-source");
      if (state.isDragging) {
        const ring = this.renderer.hitTestRing(e.clientX, e.clientY);
        if (ring) {
          this.attemptPlaceCard(state.cardId, ring, e.clientX, e.clientY);
        } else {
          this.updateHoveredRing(null, Boolean(this.selectedCardId));
        }
      } else {
        if (this.selectedCardId === state.cardId) {
          this.selectedCardId = null;
          this.renderCards();
          this.updateHoveredRing(null, false);
        } else {
          this.selectCard(state.cardId);
        }
      }
    }
    selectCard(cardId) {
      this.selectedCardId = cardId;
      this.renderCards();
      this.updateHoveredRing(this.hoveredRing, true);
      this.setHint(
        "Card selected! Now tap <strong>Topic</strong>, <strong>Summary</strong>, or <strong>Theme</strong> on the brass compass.",
        "neutral"
      );
      this.syncWindowState();
    }
    updateHoveredRing(ring, activeSelection) {
      if (ring !== this.hoveredRing && ring !== null) {
        this.sound.playBrassClick();
      }
      this.hoveredRing = ring;
      this.renderer.setHoveredRing(ring, activeSelection);
    }
    attemptPlaceCard(cardId, ring, clientX, clientY) {
      const cardIdx = this.remainingCards.findIndex((c) => c.id === cardId);
      if (cardIdx === -1) return false;
      const card = this.remainingCards[cardIdx];
      const fable = FABLES[this.currentFableIndex];
      this.saveData.totalAttempts += 1;
      if (card.ring === ring) {
        this.remainingCards.splice(cardIdx, 1);
        this.placedCards.push({ card, ring, placedAt: performance.now() });
        this.selectedCardId = null;
        const hadMistake = this.cardMistakeIds.has(card.id);
        const pts = hadMistake ? 100 : 150;
        this.saveData.score += pts;
        this.saveData.correctPlacements += 1;
        this.hudScore.textContent = `${this.saveData.score}`;
        this.sound.playCorrect();
        this.renderer.triggerCorrectFeedback(ring, clientX, clientY);
        navigator.vibrate?.(15);
        this.setHint(
          `<strong>Well calibrated!</strong> Placed in the <strong>${RING_META[ring].label}</strong> ring (+${pts}).`,
          "success"
        );
        this.renderCards();
        this.syncRingCounts(fable);
        this.updateHoveredRing(null, false);
        if (this.remainingCards.length === 0) {
          this.completeCurrentFable();
        } else {
          this.persistProgress();
        }
        this.syncWindowState();
        return true;
      }
      this.cardMistakeIds.add(card.id);
      this.sound.playWrong();
      this.renderer.triggerWrongFeedback(ring);
      navigator.vibrate?.([12, 35, 12]);
      const hintText = card.hints[ring] ?? getFallbackHint(card.ring, ring);
      this.setHint(`<strong>Gentle nudge:</strong> ${hintText}`, "error");
      const cardEl = this.cardsList.querySelector(`[data-card-id="${card.id}"]`);
      if (cardEl) {
        cardEl.classList.remove("wobble");
        void cardEl.offsetWidth;
        cardEl.classList.add("wobble");
      }
      this.syncWindowState();
      return false;
    }
    completeCurrentFable() {
      const fable = FABLES[this.currentFableIndex];
      this.fableComplete = true;
      if (!this.saveData.completedFableIds.includes(fable.id)) {
        this.saveData.completedFableIds.push(fable.id);
      }
      const newlyEarned = !this.saveData.earnedTrinketIds.includes(fable.trinket.id);
      if (newlyEarned) {
        this.saveData.earnedTrinketIds.push(fable.trinket.id);
      }
      if (this.cardMistakeIds.size === 0) {
        this.saveData.perfectCalibrations += 1;
        this.saveData.score += 100;
        this.hudScore.textContent = `${this.saveData.score}`;
      }
      this.sound.playFanfare();
      this.renderer.triggerCalibrationPulse();
      this.refreshTrinketShelf(fable.trinket.id);
      this.persistProgress();
      this.rewardImg.src = fable.trinket.spritePath;
      this.rewardImg.alt = fable.trinket.name;
      this.rewardName.textContent = fable.trinket.name;
      this.rewardSub.textContent = `${fable.trinket.subtitle} \xB7 Added to your Study Shelf`;
      const isLast = this.currentFableIndex >= FABLES.length - 1;
      this.btnNextFable.textContent = isLast ? "View Full Collection \u2192" : "Next Fable \u2192";
      this.fableCompleteCard.classList.add("open");
      this.setHint(
        `<strong>${fable.title}</strong> calibrated! Earned the <strong>${fable.trinket.name}</strong>.`,
        "success"
      );
      this.syncWindowState();
    }
    nextFable() {
      if (this.currentFableIndex < FABLES.length - 1) {
        this.loadFable(this.currentFableIndex + 1);
      } else {
        this.showGrandCompletion();
      }
    }
    showGrandCompletion() {
      this.screen = "gameover";
      this.fableCompleteCard.classList.remove("open");
      this.finalScoreEl.textContent = `${this.saveData.score}`;
      const acc = this.saveData.totalAttempts > 0 ? Math.round(this.saveData.correctPlacements / this.saveData.totalAttempts * 100) : 100;
      this.finalAccuracyEl.textContent = `${acc}%`;
      this.showcaseGrid.innerHTML = "";
      for (const fable of FABLES) {
        const item = document.createElement("div");
        item.className = "showcase-item";
        const img = document.createElement("img");
        img.src = fable.trinket.spritePath;
        img.alt = fable.trinket.name;
        const name = document.createElement("span");
        name.textContent = fable.trinket.name;
        item.appendChild(img);
        item.appendChild(name);
        this.showcaseGrid.appendChild(item);
      }
      this.completeOverlay.classList.remove("hidden");
      this.syncWindowState();
    }
    setHint(html, tone) {
      this.hintRibbon.innerHTML = html;
      this.hintRibbon.classList.remove("hint-error", "hint-success");
      if (tone === "error") this.hintRibbon.classList.add("hint-error");
      if (tone === "success") this.hintRibbon.classList.add("hint-success");
    }
    startLoop() {
      const tick = (ts) => {
        if (!this.lastFrameTs) this.lastFrameTs = ts;
        const dt = Math.min(0.05, Math.max(1e-3, (ts - this.lastFrameTs) / 1e3));
        this.lastFrameTs = ts;
        if (!this.paused) {
          this.renderer.step(dt);
        }
        this.renderer.render();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        this.renderer.step(dt);
      }
      this.renderer.render();
      this.syncWindowState();
    }
    syncWindowState() {
      if (!window.game) return;
      const m = this.renderer.getMetrics();
      window.game.state = {
        screen: this.screen,
        score: this.saveData.score,
        lives: 3,
        fableIndex: this.currentFableIndex,
        fableId: FABLES[this.currentFableIndex]?.id ?? "",
        fableComplete: this.fableComplete,
        remainingCards: this.remainingCards.length,
        placedCount: this.placedCards.length,
        earnedTrinkets: [...this.saveData.earnedTrinketIds],
        selectedCardId: this.selectedCardId,
        muted: this.sound.isMuted(),
        player: { x: Math.round(m.cx), y: Math.round(m.cy) }
      };
    }
    registerWindowHandle() {
      const handle = {
        state: {
          screen: this.screen,
          score: this.saveData.score,
          lives: 3,
          fableIndex: 0,
          fableId: FABLES[0].id,
          fableComplete: false,
          remainingCards: FABLES[0].cards.length,
          placedCount: 0,
          earnedTrinkets: [],
          selectedCardId: null,
          muted: false,
          player: { x: 860, y: 380 }
        },
        sim: (seconds) => this.sim(seconds),
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startNewGame: () => this.startNewGame(),
        placeCard: (cardId, ring) => this.attemptPlaceCard(cardId, ring),
        nextFable: () => this.nextFable()
      };
      window.game = handle;
      this.syncWindowState();
    }
  };
  window.addEventListener("DOMContentLoaded", () => {
    new StorybookCompassGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZmFibGVzLnRzIiwgIi4uL3NyYy9jb21wYXNzQ2FudmFzLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUyA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL3N0dWR5X2JnbS5tcDMnLFxuICBwaWNrdXA6ICdhc3NldHMvYXVkaW8vc2Z4X3BpY2t1cC53YXYnLFxuICBicmFzc0NsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9icmFzc19jbGljay53YXYnLFxuICBjb3JyZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9jb3JyZWN0LndhdicsXG4gIHdyb25nOiAnYXNzZXRzL2F1ZGlvL3NmeF93cm9uZy53YXYnLFxuICBmYW5mYXJlOiAnYXNzZXRzL2F1ZGlvL3NmeF9mYW5mYXJlLndhdicsXG4gIHVpOiAnYXNzZXRzL2F1ZGlvL3NmeF91aS53YXYnLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNsYXNzIFNvdW5kQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc3Rvcnlib29rX2NvbXBhc3NfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoVFJBQ0tTKTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrKCkudGhlbigoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDkwMCB9KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UGlja3VwKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGlja3VwJywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wNiB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5QnJhc3NDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2JyYXNzQ2xpY2snLCB7IHZvbHVtZTogMC40OCwgaml0dGVyOiAwLjA1LCBtaW5HYXBNczogNzUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNvcnJlY3QoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjb3JyZWN0JywgeyB2b2x1bWU6IDAuNzgsIGppdHRlcjogMC4wMyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5V3JvbmcoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd3cm9uZycsIHsgdm9sdW1lOiAwLjY4LCBqaXR0ZXI6IDAuMDIgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUZhbmZhcmUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdmYW5mYXJlJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVVpQ2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd1aScsIHsgdm9sdW1lOiAwLjUyLCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEZhYmxlRGF0YSwgUmluZ1R5cGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFJJTkdfTUVUQTogUmVjb3JkPFxuICBSaW5nVHlwZSxcbiAge1xuICAgIGxhYmVsOiBzdHJpbmc7XG4gICAgc2hvcnREZXNjOiBzdHJpbmc7XG4gICAgY29sb3I6IHN0cmluZztcbiAgICBnbG93Q29sb3I6IHN0cmluZztcbiAgICBiYWRnZUJnOiBzdHJpbmc7XG4gIH1cbj4gPSB7XG4gIHRvcGljOiB7XG4gICAgbGFiZWw6ICdUT1BJQycsXG4gICAgc2hvcnREZXNjOiAnMVx1MjAxMzIgd29yZCBiaWcgaWRlYScsXG4gICAgY29sb3I6ICcjZjJjMTZiJyxcbiAgICBnbG93Q29sb3I6ICdyZ2JhKDI0MiwgMTkzLCAxMDcsIDAuNTUpJyxcbiAgICBiYWRnZUJnOiAnIzZlNDUxOScsXG4gIH0sXG4gIHN1bW1hcnk6IHtcbiAgICBsYWJlbDogJ1NVTU1BUlknLFxuICAgIHNob3J0RGVzYzogJ1N0b3J5LXNwZWNpZmljIGV2ZW50cycsXG4gICAgY29sb3I6ICcjN2VkNGNjJyxcbiAgICBnbG93Q29sb3I6ICdyZ2JhKDExMCwgMjA2LCAxOTgsIDAuNTIpJyxcbiAgICBiYWRnZUJnOiAnIzFiNTM1NycsXG4gIH0sXG4gIHRoZW1lOiB7XG4gICAgbGFiZWw6ICdUSEVNRScsXG4gICAgc2hvcnREZXNjOiAnVW5pdmVyc2FsIGxpZmUgbGVzc29uJyxcbiAgICBjb2xvcjogJyNmZmUwODInLFxuICAgIGdsb3dDb2xvcjogJ3JnYmEoMjU1LCAyMTUsIDk2LCAwLjYyKScsXG4gICAgYmFkZ2VCZzogJyM3YTUyMGUnLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEZBQkxFUzogRmFibGVEYXRhW10gPSBbXG4gIHtcbiAgICBpZDogJ2JvcnJvd2VkX2xhbnRlcm4nLFxuICAgIG51bWVyYWw6ICdJJyxcbiAgICB0aXRsZTogJ1RoZSBCb3Jyb3dlZCBMYW50ZXJuJyxcbiAgICBzdG9yeTpcbiAgICAgICdXaGVuIGF1dHVtbiBmb2cgcm9sbGVkIG92ZXIgdGhlIGhhcmJvciwgTWlyYSBub3RpY2VkIG9sZCBUb21hcyBzdHJ1Z2dsaW5nIHRvIG1lbmQgaGlzIGZpc2hpbmcgbmV0cyBpbiB0aGUgZGFyay4gVGhvdWdoIGhlciBvd24gbGFudGVybiBoYWQgYmFyZWx5IGFuIGhvdXIgb2Ygb2lsIGxlZnQsIHNoZSBodW5nIGl0IG9uIGhpcyBwb3N0IHNvIGhlIGNvdWxkIGZpbmlzaCBiZWZvcmUgdGhlIHRpZGUgcm9zZS4gV2Fsa2luZyBob21lIGJ5IG1vb25saWdodCwgTWlyYSBzaGl2ZXJlZCBpbiB0aGUgY2hpbGwsIHlldCBzbWlsZWQgYXQgdGhlIHdhcm0gZ2xvdyBzdGlsbCBzaGluaW5nIGJlaGluZCBoZXIuJyxcbiAgICB0cmlua2V0OiB7XG4gICAgICBpZDogJ2xhbnRlcm4nLFxuICAgICAgbmFtZTogXCJTdG9yeXRlbGxlcidzIExhbnRlcm5cIixcbiAgICAgIHN1YnRpdGxlOiAnQXdhcmRlZCBmb3IgY2FsaWJyYXRpbmcgZ2VuZXJvc2l0eScsXG4gICAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvdHJpbmtldF9sYW50ZXJuLnBuZycsXG4gICAgfSxcbiAgICBjYXJkczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2YxX2MxJyxcbiAgICAgICAgdGV4dDogJ0dlbmVyb3NpdHknLFxuICAgICAgICByaW5nOiAndG9waWMnLFxuICAgICAgICBoaW50czoge1xuICAgICAgICAgIHN1bW1hcnk6ICdBIHNpbmdsZSBiaWctaWRlYSB3b3JkIHdpdGggbm8gc3RvcnkgcGxvdCBiZWxvbmdzIGluIHRoZSBUb3BpYyByaW5nLicsXG4gICAgICAgICAgdGhlbWU6ICdPbmUgd29yZCBuYW1lcyBhIHN1YmplY3QsIG5vdCBhIGZ1bGwgbGlmZSBsZXNzb24gXHUyMDE0IHRyeSB0aGUgVG9waWMgcmluZyEnLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmMV9jMicsXG4gICAgICAgIHRleHQ6IFwiTWlyYSBodW5nIGhlciBsYXN0IGxhbnRlcm4gb24gVG9tYXMncyBwb3N0IHNvIGhlIGNvdWxkIG1lbmQgaGlzIG5ldHMuXCIsXG4gICAgICAgIHJpbmc6ICdzdW1tYXJ5JyxcbiAgICAgICAgaGludHM6IHtcbiAgICAgICAgICB0b3BpYzogJ1RoaXMgZnVsbCBzZW50ZW5jZSB0ZWxscyB3aGF0IGhhcHBlbmVkIGluIHRoZSBzdG9yeSByYXRoZXIgdGhhbiBhIDFcdTIwMTMyIHdvcmQgVG9waWMuJyxcbiAgICAgICAgICB0aGVtZTogJ05vdGljZSBpdCBuYW1lcyBNaXJhIGFuZCBUb21hcyBcdTIwMTQgcGxvdC1zcGVjaWZpYyBldmVudHMgYmVsb25nIGluIFN1bW1hcnksIG5vdCBUaGVtZS4nLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmMV9jMycsXG4gICAgICAgIHRleHQ6ICdUcnVlIGtpbmRuZXNzIG9mdGVuIGFza3MgdXMgdG8gc2hhcmUgc29tZXRoaW5nIHdlIG5lZWQgb3Vyc2VsdmVzLicsXG4gICAgICAgIHJpbmc6ICd0aGVtZScsXG4gICAgICAgIGhpbnRzOiB7XG4gICAgICAgICAgdG9waWM6ICdUaGlzIGlzIGEgY29tcGxldGUgbGlmZSBsZXNzb24sIG11Y2ggZGVlcGVyIHRoYW4gYSAxXHUyMDEzMiB3b3JkIFRvcGljLicsXG4gICAgICAgICAgc3VtbWFyeTogJ05vIGNoYXJhY3RlciBuYW1lcyBoZXJlISBBIGxlc3NvbiBhbnlvbmUgY2FuIGFwcGx5IGJlbG9uZ3MgaW4gdGhlIFRoZW1lIHJpbmcuJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2xvY2t3b3JrX21lYWRvdycsXG4gICAgbnVtZXJhbDogJ0lJJyxcbiAgICB0aXRsZTogJ1RoZSBXcmVuIGFuZCB0aGUgQmVldGxlJyxcbiAgICBzdG9yeTpcbiAgICAgICdFdmVyeSBtb3JuaW5nLCBhIHRpbnkgd3JlbiB3YXRjaGVkIGEgcHJvdWQgYmVldGxlIGJvYXN0IGFib3V0IGhvdyBmYXN0IGhlIGNvdWxkIHJvbGwgcGViYmxlcyBkb3duIHRoZSBoaWxsLiBXaGVuIGEgc3VkZGVuIHJhaW5zdG9ybSBmbG9vZGVkIHRoZSBiZWV0bGVzXHUyMDE5IGJ1cnJvd3MsIHRoZSB3cmVuIHNwZW50IGFsbCBhZnRlcm5vb24gd2VhdmluZyBkcnkgdHdpZ3MgaW50byBhIHNoZWx0ZXIgZm9yIHRoZSB3aG9sZSBjb2xvbnkuIEJ5IHN1bnNldCwgdGhlIGJlZXRsZSBxdWlldGx5IHRoYW5rZWQgdGhlIHdyZW4sIHJlYWxpemluZyBzcGVlZCBjb3VsZCBub3QgYnVpbGQgYSByb29mLicsXG4gICAgdHJpbmtldDoge1xuICAgICAgaWQ6ICdvd2wnLFxuICAgICAgbmFtZTogJ0Nsb2Nrd29yayBPd2wnLFxuICAgICAgc3VidGl0bGU6ICdBd2FyZGVkIGZvciBjYWxpYnJhdGluZyBodW1pbGl0eScsXG4gICAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvdHJpbmtldF9vd2wucG5nJyxcbiAgICB9LFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZjJfYzEnLFxuICAgICAgICB0ZXh0OiAnSHVtaWxpdHkgJiBIZWxwZnVsbmVzcycsXG4gICAgICAgIHJpbmc6ICd0b3BpYycsXG4gICAgICAgIGhpbnRzOiB7XG4gICAgICAgICAgc3VtbWFyeTogJ1Nob3J0IGJpZy1pZGVhIHBocmFzZXMgd2l0aG91dCBwbG90IGRldGFpbHMgYmVsb25nIGluIHRoZSBUb3BpYyByaW5nLicsXG4gICAgICAgICAgdGhlbWU6ICdUaGlzIG5hbWVzIHRoZSBzdWJqZWN0LCBub3QgYSBjb21wbGV0ZSBsaWZlIGxlc3NvbiBcdTIwMTQgdHJ5IHRoZSBUb3BpYyByaW5nLicsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2YyX2MyJyxcbiAgICAgICAgdGV4dDogJ1RoZSB3cmVuIHdvdmUgZHJ5IHR3aWdzIGludG8gYSBzaGVsdGVyIGFmdGVyIHJhaW4gZmxvb2RlZCB0aGUgYnVycm93cy4nLFxuICAgICAgICByaW5nOiAnc3VtbWFyeScsXG4gICAgICAgIGhpbnRzOiB7XG4gICAgICAgICAgdG9waWM6ICdUaGlzIGRlc2NyaWJlcyBhIHNwZWNpZmljIGV2ZW50IGZyb20gdGhlIGZhYmxlLCBub3QgYSBzaG9ydCBUb3BpYy4nLFxuICAgICAgICAgIHRoZW1lOiAnSXQgcmV0ZWxscyB3aGF0IHRoZSB3cmVuIGRpZCBpbiB0aGlzIHNwZWNpZmljIHN0b3J5IFx1MjAxNCBwbGFjZSBpdCBpbiBTdW1tYXJ5LicsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2YyX2MzJyxcbiAgICAgICAgdGV4dDogJ1RoZSBwcm91ZCBiZWV0bGUgYm9hc3RlZCBhYm91dCByb2xsaW5nIHBlYmJsZXMgcXVpY2tseSBkb3duIHRoZSBoaWxsLicsXG4gICAgICAgIHJpbmc6ICdzdW1tYXJ5JyxcbiAgICAgICAgaGludHM6IHtcbiAgICAgICAgICB0b3BpYzogJ1RoaXMgaXMgYSBwbG90IGRldGFpbCBhYm91dCB0aGUgYmVldGxlLCBub3QgYSAxXHUyMDEzMiB3b3JkIFRvcGljLicsXG4gICAgICAgICAgdGhlbWU6ICdUaGlzIGZvY3VzZXMgb24gdGhlIGJlZXRsZVx1MjAxOXMgYWN0aW9ucyBpbiB0aGUgc3RvcnkgcmF0aGVyIHRoYW4gYSB1bml2ZXJzYWwgbGVzc29uLicsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2YyX2M0JyxcbiAgICAgICAgdGV4dDogJ1F1aWV0IGhlbHBmdWxuZXNzIG1hdHRlcnMgbW9yZSB0aGFuIGxvdWQgYm9hc3Rpbmcgd2hlbiB0cm91YmxlIGFycml2ZXMuJyxcbiAgICAgICAgcmluZzogJ3RoZW1lJyxcbiAgICAgICAgaGludHM6IHtcbiAgICAgICAgICB0b3BpYzogJ0EgZnVsbCBzZW50ZW5jZSBzaGFyaW5nIHdpc2RvbSBnb2VzIGJleW9uZCBhIHNpbXBsZSBUb3BpYy4nLFxuICAgICAgICAgIHN1bW1hcnk6ICdJdCBhcHBsaWVzIHRvIGFueW9uZSBpbiByZWFsIGxpZmUsIHdpdGggbm8gc3RvcnkgY2hhcmFjdGVycyBcdTIwMTQgdGhhdCBpcyBhIFRoZW1lIScsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nyb29rZWRfY2VkYXInLFxuICAgIG51bWVyYWw6ICdJSUknLFxuICAgIHRpdGxlOiAnVGhlIENyb29rZWQgQ2VkYXInLFxuICAgIHN0b3J5OlxuICAgICAgJ09uIGEgd2luZHkgY2xpZmZzaWRlLCBhIHlvdW5nIGNlZGFyIHRyZWUgYmVudCBzaWRld2F5cyBlYWNoIHdpbnRlciB3aGlsZSB0aGUgc3RyYWlnaHQgcGluZXMgYmVzaWRlIGl0IGdyZXcgdGFsbCBhbmQgc3RpZmYuIFRoZSBwaW5lcyB0ZWFzZWQgdGhlIGNlZGFyIGZvciBpdHMgdHdpc3RlZCB0cnVuaywgdW50aWwgYSBmaWVyY2UgZ2FsZSBzd2VwdCBpbiBmcm9tIHRoZSBzZWEuIFRoZSByaWdpZCBwaW5lcyBzbmFwcGVkIGluIHRoZSB3aW5kLCB3aGlsZSB0aGUgZmxleGlibGUgY2VkYXIgYm93ZWQgbG93IGFuZCBzdG9vZCB1bmJyb2tlbiBhdCBkYXduLicsXG4gICAgdHJpbmtldDoge1xuICAgICAgaWQ6ICdxdWlsbCcsXG4gICAgICBuYW1lOiAnQ3VyYXRvclx1MjAxOXMgQnJhc3MgUXVpbGwnLFxuICAgICAgc3VidGl0bGU6ICdBd2FyZGVkIGZvciBjYWxpYnJhdGluZyBhZGFwdGFiaWxpdHknLFxuICAgICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3RyaW5rZXRfcXVpbGwucG5nJyxcbiAgICB9LFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZjNfYzEnLFxuICAgICAgICB0ZXh0OiAnQWRhcHRhYmlsaXR5JyxcbiAgICAgICAgcmluZzogJ3RvcGljJyxcbiAgICAgICAgaGludHM6IHtcbiAgICAgICAgICBzdW1tYXJ5OiAnQSBzaW5nbGUgd29yZCBuYW1pbmcgdGhlIHN0b3J5XHUyMDE5cyBzdWJqZWN0IGJlbG9uZ3MgaW4gdGhlIGlubmVyIFRvcGljIHJpbmcuJyxcbiAgICAgICAgICB0aGVtZTogJ0EgVGhlbWUgaXMgYSBmdWxsIGxlc3NvbiBzZW50ZW5jZTsgYSBzaW5nbGUgYmlnLWlkZWEgd29yZCBpcyBhIFRvcGljLicsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2YzX2MyJyxcbiAgICAgICAgdGV4dDogJ1RoZSB0d2lzdGVkIGNlZGFyIGJvd2VkIGluIHRoZSBzZWEgZ2FsZSB3aGlsZSB0aGUgc3RpZmYgcGluZXMgc25hcHBlZC4nLFxuICAgICAgICByaW5nOiAnc3VtbWFyeScsXG4gICAgICAgIGhpbnRzOiB7XG4gICAgICAgICAgdG9waWM6ICdUaGlzIHJldGVsbHMgdGhlIGNsaW1heCBvZiB0aGUgZmFibGUgcmF0aGVyIHRoYW4gbmFtaW5nIGEgMVx1MjAxMzIgd29yZCBUb3BpYy4nLFxuICAgICAgICAgIHRoZW1lOiAnSXQgc3BlY2lmaWNhbGx5IGRlc2NyaWJlcyB0aGUgY2VkYXIgYW5kIHRoZSBwaW5lcyBcdTIwMTQgdGhhdCBiZWxvbmdzIGluIFN1bW1hcnkuJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZjNfYzMnLFxuICAgICAgICB0ZXh0OiAnQmVpbmcgd2lsbGluZyB0byBiZW5kIGFuZCBhZGp1c3QgY2FuIG1ha2UgdXMgc3Ryb25nZXIgdGhhbiByZWZ1c2luZyB0byBjaGFuZ2UuJyxcbiAgICAgICAgcmluZzogJ3RoZW1lJyxcbiAgICAgICAgaGludHM6IHtcbiAgICAgICAgICB0b3BpYzogJ1RoaXMgZnVsbCBzdGF0ZW1lbnQgZXhwcmVzc2VzIGEgbGlmZSBsZXNzb24sIG5vdCBqdXN0IGEgMVx1MjAxMzIgd29yZCBUb3BpYy4nLFxuICAgICAgICAgIHN1bW1hcnk6ICdOb3RpY2Ugbm8gdHJlZXMgYXJlIG1lbnRpb25lZCEgQSB1bml2ZXJzYWwgdHJ1dGggYmVsb25ncyBpbiB0aGUgVGhlbWUgcmluZy4nLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmM19jNCcsXG4gICAgICAgIHRleHQ6ICdUaGUgc3RyYWlnaHQgcGluZXMgdGVhc2VkIHRoZSB5b3VuZyBjZWRhciBvbiB0aGUgd2luZHkgY2xpZmZzaWRlLicsXG4gICAgICAgIHJpbmc6ICdzdW1tYXJ5JyxcbiAgICAgICAgaGludHM6IHtcbiAgICAgICAgICB0b3BpYzogJ1RoaXMgaXMgYSBzY2VuZSBmcm9tIHRoZSBzdG9yeSwgbm90IGEgc2hvcnQgVG9waWMgbGFiZWwuJyxcbiAgICAgICAgICB0aGVtZTogJ1RoaXMgdGVsbHMgd2hhdCBoYXBwZW5lZCBiZXR3ZWVuIHRoZSBwaW5lcyBhbmQgY2VkYXIgXHUyMDE0IHBsYWNlIGl0IGluIFN1bW1hcnkuJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGFsZl9wYWludGVkX2JyaWRnZScsXG4gICAgbnVtZXJhbDogJ0lWJyxcbiAgICB0aXRsZTogJ1RoZSBIYWxmLVBhaW50ZWQgQnJpZGdlJyxcbiAgICBzdG9yeTpcbiAgICAgICdEZXZvbiBodXJyaWVkIHRvIGZpbmlzaCBwYWludGluZyB0aGUgdmlsbGFnZSBmb290YnJpZGdlIGJlZm9yZSBoaXMgZnJpZW5kcyBsZWZ0IGZvciB0aGUgcml2ZXIuIEhlIHNraXBwZWQgc2FuZGluZyB0aGUgZGFtcCBib2FyZHMgYW5kIHNsYXBwZWQgb24gYSBzaW5nbGUgdGhpbiBjb2F0IG9mIGJsdWUgcGFpbnQuIEJ5IHRoZSBuZXh0IGFmdGVybm9vbiwgdGhlIHBhaW50IGhhZCBwZWVsZWQgaW50byByYWdnZWQgc3RyaXBzLCBhbmQgRGV2b24gc3BlbnQgdHdpY2UgYXMgbG9uZyBzY3JhcGluZyBhbmQgcmVwYWludGluZyBpdCBwcm9wZXJseS4nLFxuICAgIHRyaW5rZXQ6IHtcbiAgICAgIGlkOiAnaG91cmdsYXNzJyxcbiAgICAgIG5hbWU6ICdHb2xkZW4gU2FuZCBIb3VyZ2xhc3MnLFxuICAgICAgc3VidGl0bGU6ICdBd2FyZGVkIGZvciBjYWxpYnJhdGluZyBwYXRpZW5jZScsXG4gICAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvdHJpbmtldF9ob3VyZ2xhc3MucG5nJyxcbiAgICB9LFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZjRfYzEnLFxuICAgICAgICB0ZXh0OiAnQ2FyZWZ1bCBDcmFmdHNtYW5zaGlwJyxcbiAgICAgICAgcmluZzogJ3RvcGljJyxcbiAgICAgICAgaGludHM6IHtcbiAgICAgICAgICBzdW1tYXJ5OiAnQSB0d28td29yZCBzdWJqZWN0IHdpdGggbm8gcGxvdCBldmVudHMgYmVsb25ncyBpbiB0aGUgVG9waWMgcmluZy4nLFxuICAgICAgICAgIHRoZW1lOiAnVGhpcyBuYW1lcyB0aGUgc3ViamVjdCBhcmVhLCBub3QgYSBjb21wbGV0ZSBsaWZlIGxlc3NvbiBcdTIwMTQgdHJ5IFRvcGljLicsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Y0X2MyJyxcbiAgICAgICAgdGV4dDogJ0Rldm9uIHNraXBwZWQgc2FuZGluZyB0aGUgZGFtcCBib2FyZHMgc28gaGUgY291bGQgcmVhY2ggdGhlIHJpdmVyIGZhc3Rlci4nLFxuICAgICAgICByaW5nOiAnc3VtbWFyeScsXG4gICAgICAgIGhpbnRzOiB7XG4gICAgICAgICAgdG9waWM6ICdUaGlzIHRlbGxzIGEgc3BlY2lmaWMgcGxvdCBldmVudCBhYm91dCBEZXZvbiwgbm90IGEgc2hvcnQgVG9waWMuJyxcbiAgICAgICAgICB0aGVtZTogJ0l0IG1lbnRpb25zIERldm9uIGFuZCB0aGUgcml2ZXIgXHUyMDE0IHBsb3QgZGV0YWlscyBiZWxvbmcgaW4gU3VtbWFyeS4nLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmNF9jMycsXG4gICAgICAgIHRleHQ6ICdEZXZvbiBsZWFybmVkIGhlIHNob3VsZCBuZXZlciBydXNoIHdoZW4gcGFpbnRpbmcgdGhlIHZpbGxhZ2UgZm9vdGJyaWRnZS4nLFxuICAgICAgICByaW5nOiAnc3VtbWFyeScsXG4gICAgICAgIGhpbnRzOiB7XG4gICAgICAgICAgdG9waWM6ICdUaGlzIHNlbnRlbmNlIGlzIHNwZWNpZmljIHRvIERldm9uXHUyMDE5cyBzdG9yeSwgbm90IGEgMVx1MjAxMzIgd29yZCBUb3BpYy4nLFxuICAgICAgICAgIHRoZW1lOiAnVHJpY2t5ISBFdmVuIHRob3VnaCBpdCBtZW50aW9ucyBhIGxlc3NvbiwgaXQgc3RpbGwgbmFtZXMgRGV2b24gYW5kIHRoZSBmb290YnJpZGdlIFx1MjAxNCBUaGVtZXMgbXVzdCBiZSB1bml2ZXJzYWwuJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZjRfYzQnLFxuICAgICAgICB0ZXh0OiAnVGFraW5nIHNob3J0Y3V0cyB0byBzYXZlIHRpbWUgb2Z0ZW4gY3JlYXRlcyBtb3JlIHdvcmsgaW4gdGhlIGVuZC4nLFxuICAgICAgICByaW5nOiAndGhlbWUnLFxuICAgICAgICBoaW50czoge1xuICAgICAgICAgIHRvcGljOiAnVGhpcyBmdWxsIGxpZmUgbGVzc29uIGdvZXMgZmFyIGJleW9uZCBhIDFcdTIwMTMyIHdvcmQgVG9waWMuJyxcbiAgICAgICAgICBzdW1tYXJ5OiAnTm8gRGV2b24gb3IgYnJpZGdlIGhlcmUgXHUyMDE0IHRoaXMgbGVzc29uIGFwcGxpZXMgdG8gZXZlcnlvbmUsIG1ha2luZyBpdCBhIFRoZW1lIScsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3doaXNwZXJpbmdfb3JjaGFyZCcsXG4gICAgbnVtZXJhbDogJ1YnLFxuICAgIHRpdGxlOiAnVGhlIFN0b25lLVdhbGwgUGx1bSBUcmVlJyxcbiAgICBzdG9yeTpcbiAgICAgICdUd28gbmVpZ2hib3JzLCBDbGFyYSBhbmQgQnJhbSwgYXJndWVkIG92ZXIgd2hpY2ggc2lkZSBvZiB0aGUgc3RvbmUgd2FsbCBvd25lZCBhIHdpbGQgcGx1bSB0cmVlLiBOZWl0aGVyIHdvdWxkIHBydW5lIGl0cyBicmFuY2hlcyBvciB3YXRlciBpdHMgcm9vdHMgd2hpbGUgdGhlIHF1YXJyZWwgbGFzdGVkLCBhbmQgdGhlIHRyZWUgZ3JldyB0YW5nbGVkIGFuZCBiYXJyZW4uIFRoZSBuZXh0IHNwcmluZywgdGhleSBhZ3JlZWQgdG8gc2hhcmUgYm90aCB0aGUgY2hvcmVzIGFuZCB0aGUgaGFydmVzdCwgYW5kIHRoZSBicmFuY2hlcyBodW5nIGhlYXZ5IHdpdGggc3dlZXQgcHVycGxlIGZydWl0LicsXG4gICAgdHJpbmtldDoge1xuICAgICAgaWQ6ICdrZXknLFxuICAgICAgbmFtZTogJ0NvbXBhc3MtUm9zZSBLZXknLFxuICAgICAgc3VidGl0bGU6ICdBd2FyZGVkIGZvciBjYWxpYnJhdGluZyBjb29wZXJhdGlvbicsXG4gICAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvdHJpbmtldF9rZXkucG5nJyxcbiAgICB9LFxuICAgIGNhcmRzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZjVfYzEnLFxuICAgICAgICB0ZXh0OiAnQ29vcGVyYXRpb24nLFxuICAgICAgICByaW5nOiAndG9waWMnLFxuICAgICAgICBoaW50czoge1xuICAgICAgICAgIHN1bW1hcnk6ICdPbmUgYmlnLWlkZWEgd29yZCBiZWxvbmdzIGluIHRoZSBpbm5lciBUb3BpYyByaW5nLicsXG4gICAgICAgICAgdGhlbWU6ICdBIHNpbmdsZSB3b3JkIGlzIGEgVG9waWMgXHUyMDE0IGxvb2sgZm9yIGEgZnVsbCB1bml2ZXJzYWwgc2VudGVuY2UgZm9yIFRoZW1lLicsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2Y1X2MyJyxcbiAgICAgICAgdGV4dDogJ0NsYXJhIGFuZCBCcmFtIG5lZ2xlY3RlZCB0aGUgcGx1bSB0cmVlIHdoaWxlIGFyZ3Vpbmcgb3ZlciB0aGUgc3RvbmUgd2FsbC4nLFxuICAgICAgICByaW5nOiAnc3VtbWFyeScsXG4gICAgICAgIGhpbnRzOiB7XG4gICAgICAgICAgdG9waWM6ICdUaGlzIHJldGVsbHMgd2hhdCBDbGFyYSBhbmQgQnJhbSBkaWQsIG5vdCBhIDFcdTIwMTMyIHdvcmQgVG9waWMuJyxcbiAgICAgICAgICB0aGVtZTogJ0JlY2F1c2UgaXQgbmFtZXMgQ2xhcmEsIEJyYW0sIGFuZCB0aGUgcGx1bSB0cmVlLCBpdCBiZWxvbmdzIGluIFN1bW1hcnkuJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZjVfYzMnLFxuICAgICAgICB0ZXh0OiAnQ2xhcmEgYW5kIEJyYW0gaGFydmVzdGVkIHN3ZWV0IHBsdW1zIG9uY2UgdGhleSBzaGFyZWQgdGhlIG9yY2hhcmQgY2hvcmVzLicsXG4gICAgICAgIHJpbmc6ICdzdW1tYXJ5JyxcbiAgICAgICAgaGludHM6IHtcbiAgICAgICAgICB0b3BpYzogJ1RoaXMgZGVzY3JpYmVzIHRoZSBlbmRpbmcgb2YgdGhlIHBsb3QsIG5vdCBhIHNob3J0IFRvcGljLicsXG4gICAgICAgICAgdGhlbWU6ICdJdCBzdGF5cyBpbnNpZGUgQ2xhcmEgYW5kIEJyYW1cdTIwMTlzIHN0b3J5IFx1MjAxNCB1bml2ZXJzYWwgVGhlbWVzIHJlYWNoIGJleW9uZCB0aGUgY2hhcmFjdGVycy4nLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmNV9jNCcsXG4gICAgICAgIHRleHQ6ICdXb3JraW5nIHRvZ2V0aGVyIGNyZWF0ZXMgcmV3YXJkcyB0aGF0IHN0dWJib3JuIHJpdmFscnkgZGVzdHJveXMuJyxcbiAgICAgICAgcmluZzogJ3RoZW1lJyxcbiAgICAgICAgaGludHM6IHtcbiAgICAgICAgICB0b3BpYzogJ1RoaXMgY29tcGxldGUgc3RhdGVtZW50IHRlYWNoZXMgYSBsaWZlIGxlc3Nvbiwgbm90IGp1c3QgYSBUb3BpYy4nLFxuICAgICAgICAgIHN1bW1hcnk6ICdObyBuZWlnaGJvcnMgb3IgcGx1bSB0cmVlIG1lbnRpb25lZCBcdTIwMTQgdGhpcyB1bml2ZXJzYWwgbWVzc2FnZSBpcyB0aGUgVGhlbWUhJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3RhcmdhemVyc19ub3RlYm9vaycsXG4gICAgbnVtZXJhbDogJ1ZJJyxcbiAgICB0aXRsZTogXCJUaGUgU3RhcmdhemVyJ3MgTm90ZWJvb2tcIixcbiAgICBzdG9yeTpcbiAgICAgICdGb3IgdGhyZWUgd2ludGVycywgeW91bmcgRWxpIHNrZXRjaGVkIGV2ZXJ5IHNob290aW5nIHN0YXIgaGUgc2F3IGluIGEgYmF0dGVyZWQgbGVhdGhlciBub3RlYm9vaywgZXZlbiB3aGVuIGhpcyBvbGRlciBjb3VzaW5zIGxhdWdoZWQgYXQgaGlzIG1lc3N5IGNoYXJ0cy4gT25lIGF1dHVtbiBldmVuaW5nLCBFbGkgbm90aWNlZCBhIGZhaW50IGNvbWV0IHJldHVybmluZyByaWdodCB3aGVyZSBoaXMgbm90ZXMgcHJlZGljdGVkLiBXaGVuIHRoZSB0b3duIGFzdHJvbm9tZXIgY29uZmlybWVkIGhpcyBkaXNjb3ZlcnksIEVsaVx1MjAxOXMgY2FyZWZ1bCBwYWdlcyBiZWNhbWUgdGhlIHByaWRlIG9mIHRoZSBvYnNlcnZhdG9yeS4nLFxuICAgIHRyaW5rZXQ6IHtcbiAgICAgIGlkOiAnYXN0cm9sYWJlJyxcbiAgICAgIG5hbWU6ICdQb2NrZXQgQXN0cm9sYWJlJyxcbiAgICAgIHN1YnRpdGxlOiAnQXdhcmRlZCBmb3IgY2FsaWJyYXRpbmcgcGVyc2lzdGVuY2UnLFxuICAgICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3RyaW5rZXRfYXN0cm9sYWJlLnBuZycsXG4gICAgfSxcbiAgICBjYXJkczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2Y2X2MxJyxcbiAgICAgICAgdGV4dDogJ0N1cmlvc2l0eSAmIFBlcnNpc3RlbmNlJyxcbiAgICAgICAgcmluZzogJ3RvcGljJyxcbiAgICAgICAgaGludHM6IHtcbiAgICAgICAgICBzdW1tYXJ5OiAnVGhpcyBzaG9ydCBzdWJqZWN0IGxhYmVsIGJlbG9uZ3MgaW4gdGhlIGlubmVyIFRvcGljIHJpbmcuJyxcbiAgICAgICAgICB0aGVtZTogJ0EgVGhlbWUgbmVlZHMgYSBmdWxsIGxpZmUgbGVzc29uIHNlbnRlbmNlOyBhIGJyaWVmIHN1YmplY3QgYmVsb25ncyBpbiBUb3BpYy4nLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmNl9jMicsXG4gICAgICAgIHRleHQ6ICdFbGkgc2tldGNoZWQgc2hvb3Rpbmcgc3RhcnMgZm9yIHRocmVlIHdpbnRlcnMgZXZlbiB3aGVuIGhpcyBjb3VzaW5zIGxhdWdoZWQuJyxcbiAgICAgICAgcmluZzogJ3N1bW1hcnknLFxuICAgICAgICBoaW50czoge1xuICAgICAgICAgIHRvcGljOiAnVGhpcyByZWNvdW50cyBhbiBldmVudCBhYm91dCBFbGksIG5vdCBhIDFcdTIwMTMyIHdvcmQgVG9waWMuJyxcbiAgICAgICAgICB0aGVtZTogJ0l0IG1lbnRpb25zIEVsaSBhbmQgaGlzIGNvdXNpbnMgXHUyMDE0IHN0b3J5LXNwZWNpZmljIGRldGFpbHMgZ28gaW4gU3VtbWFyeS4nLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdmNl9jMycsXG4gICAgICAgIHRleHQ6ICdFbGkgdXNlZCBoaXMgY2hhcnRzIHRvIHNwb3QgYSByZXR1cm5pbmcgY29tZXQgZm9yIHRoZSB0b3duIGFzdHJvbm9tZXIuJyxcbiAgICAgICAgcmluZzogJ3N1bW1hcnknLFxuICAgICAgICBoaW50czoge1xuICAgICAgICAgIHRvcGljOiAnVGhpcyB0ZWxscyB3aGF0IGhhcHBlbmVkIGF0IHRoZSBlbmQgb2YgdGhlIHN0b3J5LCBub3QgYSBzaG9ydCBUb3BpYy4nLFxuICAgICAgICAgIHRoZW1lOiAnSXQgZGVzY3JpYmVzIEVsaVx1MjAxOXMgc3BlY2lmaWMgZGlzY292ZXJ5IHJhdGhlciB0aGFuIGEgdW5pdmVyc2FsIGxlc3NvbiBmb3IgYWxsIHJlYWRlcnMuJyxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnZjZfYzQnLFxuICAgICAgICB0ZXh0OiAnU3RlYWR5IGRlZGljYXRpb24gdG8gd2hhdCB5b3UgbG92ZSBjYW4gbGVhZCB0byByZW1hcmthYmxlIGRpc2NvdmVyaWVzLicsXG4gICAgICAgIHJpbmc6ICd0aGVtZScsXG4gICAgICAgIGhpbnRzOiB7XG4gICAgICAgICAgdG9waWM6ICdUaGlzIGZ1bGwgc2VudGVuY2Ugc2hhcmVzIGEgYnJvYWQgbGlmZSBsZXNzb24sIG5vdCBhIDFcdTIwMTMyIHdvcmQgVG9waWMuJyxcbiAgICAgICAgICBzdW1tYXJ5OiAnTm8gRWxpIG9yIGNvbWV0IGhlcmUgXHUyMDE0IGEgdGltZWxlc3MgdHJ1dGggYW55b25lIGNhbiBsZWFybiBiZWxvbmdzIGluIFRoZW1lIScsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0RmFsbGJhY2tIaW50KGNvcnJlY3RSaW5nOiBSaW5nVHlwZSwgYXR0ZW1wdGVkUmluZzogUmluZ1R5cGUpOiBzdHJpbmcge1xuICBpZiAoY29ycmVjdFJpbmcgPT09ICd0b3BpYycpIHtcbiAgICByZXR1cm4gJ0Egc2hvcnQgMVx1MjAxMzIgd29yZCBiaWcgaWRlYSB3aXRob3V0IHN0b3J5IGRldGFpbHMgYmVsb25ncyBpbiB0aGUgVG9waWMgcmluZy4nO1xuICB9XG4gIGlmIChjb3JyZWN0UmluZyA9PT0gJ3N1bW1hcnknKSB7XG4gICAgcmV0dXJuIGF0dGVtcHRlZFJpbmcgPT09ICd0aGVtZSdcbiAgICAgID8gJ1RoaXMgbWVudGlvbnMgc3BlY2lmaWMgY2hhcmFjdGVycyBvciBldmVudHMgZnJvbSB0aGUgZmFibGUgXHUyMDE0IHBsYWNlIGl0IGluIFN1bW1hcnksIG5vdCBUaGVtZS4nXG4gICAgICA6ICdQbG90IGV2ZW50cyBkZXNjcmliaW5nIHdoYXQgdGhlIGNoYXJhY3RlcnMgZGlkIGJlbG9uZyBpbiB0aGUgU3VtbWFyeSByaW5nLic7XG4gIH1cbiAgcmV0dXJuICdUaGlzIHVuaXZlcnNhbCBsaWZlIGxlc3NvbiBhcHBsaWVzIGJleW9uZCB0aGUgc3RvcnlcdTIwMTlzIGNoYXJhY3RlcnMgXHUyMDE0IHBsYWNlIGl0IGluIHRoZSBUaGVtZSByaW5nISc7XG59XG4iLCAiaW1wb3J0IHsgUklOR19NRVRBIH0gZnJvbSAnLi9mYWJsZXMnO1xuaW1wb3J0IHR5cGUgeyBSaW5nVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgRHVzdE1vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3BhcmtsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xufVxuXG5pbnRlcmZhY2UgUHVsc2VXYXZlIHtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBsaW5lV2lkdGg6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBDb21wYXNzTWV0cmljcyB7XG4gIGN4OiBudW1iZXI7XG4gIGN5OiBudW1iZXI7XG4gIG91dGVyUmFkaXVzOiBudW1iZXI7XG4gIHRvcGljTWF4UjogbnVtYmVyO1xuICBzdW1tYXJ5TWF4UjogbnVtYmVyO1xuICB0aGVtZU1heFI6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIENvbXBhc3NDYW52YXNSZW5kZXJlciB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBkZXNrSW1nOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY29tcGFzc0ltZzogSFRNTEltYWdlRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcblxuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIG5lZWRsZUFuZ2xlID0gLU1hdGguUEkgLyAyO1xuICBwcml2YXRlIHRhcmdldE5lZWRsZUFuZ2xlID0gLU1hdGguUEkgLyAyO1xuICBwcml2YXRlIHdvYmJsZVRpbWUgPSAwO1xuICBwcml2YXRlIGNhbGlicmF0aW9uR2xvdyA9IDA7XG4gIHByaXZhdGUgaG92ZXJlZFJpbmc6IFJpbmdUeXBlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYWN0aXZlRHJhZ09yU2VsZWN0aW9uID0gZmFsc2U7XG4gIHByaXZhdGUgcmluZ0NvdW50czogUmVjb3JkPFJpbmdUeXBlLCB7IHBsYWNlZDogbnVtYmVyOyB0b3RhbDogbnVtYmVyIH0+ID0ge1xuICAgIHRvcGljOiB7IHBsYWNlZDogMCwgdG90YWw6IDEgfSxcbiAgICBzdW1tYXJ5OiB7IHBsYWNlZDogMCwgdG90YWw6IDEgfSxcbiAgICB0aGVtZTogeyBwbGFjZWQ6IDAsIHRvdGFsOiAxIH0sXG4gIH07XG4gIHByaXZhdGUgcmluZ0ZsYXNoOiBSZWNvcmQ8UmluZ1R5cGUsIG51bWJlcj4gPSB7XG4gICAgdG9waWM6IDAsXG4gICAgc3VtbWFyeTogMCxcbiAgICB0aGVtZTogMCxcbiAgfTtcbiAgcHJpdmF0ZSByaW5nRXJyb3JGbGFzaDogUmVjb3JkPFJpbmdUeXBlLCBudW1iZXI+ID0ge1xuICAgIHRvcGljOiAwLFxuICAgIHN1bW1hcnk6IDAsXG4gICAgdGhlbWU6IDAsXG4gIH07XG5cbiAgcHJpdmF0ZSBtZXRyaWNzOiBDb21wYXNzTWV0cmljcyA9IHtcbiAgICBjeDogODYwLFxuICAgIGN5OiAzODAsXG4gICAgb3V0ZXJSYWRpdXM6IDIzMCxcbiAgICB0b3BpY01heFI6IDg0LFxuICAgIHN1bW1hcnlNYXhSOiAxNTIsXG4gICAgdGhlbWVNYXhSOiAyMzAsXG4gIH07XG5cbiAgcHJpdmF0ZSBtb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrbGVzOiBTcGFya2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBwdWxzZXM6IFB1bHNlV2F2ZVtdID0gW107XG4gIHByaXZhdGUgY29tcGFzc1pvbmVFbDogSFRNTEVsZW1lbnQgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50LCBjb21wYXNzWm9uZUVsOiBIVE1MRWxlbWVudCB8IG51bGwpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICB0aGlzLmNvbXBhc3Nab25lRWwgPSBjb21wYXNzWm9uZUVsO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBhY3F1aXJlIDJEIGNhbnZhcyBjb250ZXh0Jyk7XG4gICAgfVxuICAgIHRoaXMuY3R4ID0gY3R4O1xuICAgIHRoaXMuaW5pdE1vdGVzKCk7XG4gICAgdGhpcy5sb2FkSW1hZ2VzKCk7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdE1vdGVzKCk6IHZvaWQge1xuICAgIHRoaXMubW90ZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM0OyBpKyspIHtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjAwOCxcbiAgICAgICAgdnk6IC0wLjAwNCAtIE1hdGgucmFuZG9tKCkgKiAwLjAwOSxcbiAgICAgICAgcjogMS4xICsgTWF0aC5yYW5kb20oKSAqIDIuMSxcbiAgICAgICAgYWxwaGE6IDAuMTQgKyBNYXRoLnJhbmRvbSgpICogMC4yOCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9hZEltYWdlcygpOiB2b2lkIHtcbiAgICBjb25zdCBkZXNrID0gbmV3IEltYWdlKCk7XG4gICAgZGVzay5zcmMgPSAnYXNzZXRzL2JhY2tncm91bmRzL2N1cmF0b3JfZGVzay5wbmcnO1xuICAgIGRlc2sub25sb2FkID0gKCkgPT4ge1xuICAgICAgdGhpcy5kZXNrSW1nID0gZGVzaztcbiAgICB9O1xuXG4gICAgY29uc3QgY29tcGFzcyA9IG5ldyBJbWFnZSgpO1xuICAgIGNvbXBhc3Muc3JjID0gJ2Fzc2V0cy9zcHJpdGVzL2JyYXNzX2NvbXBhc3MucG5nJztcbiAgICBjb21wYXNzLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMuY29tcGFzc0ltZyA9IGNvbXBhc3M7XG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgyNDAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLnJvdW5kKHRoaXMud2lkdGggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuaGVpZ2h0ID0gTWF0aC5yb3VuZCh0aGlzLmhlaWdodCAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS53aWR0aCA9IGAke3RoaXMud2lkdGh9cHhgO1xuICAgIHRoaXMuY2FudmFzLnN0eWxlLmhlaWdodCA9IGAke3RoaXMuaGVpZ2h0fXB4YDtcbiAgICB0aGlzLnVwZGF0ZUNvbXBhc3NNZXRyaWNzKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlQ29tcGFzc01ldHJpY3MoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY29tcGFzc1pvbmVFbCkge1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuY29tcGFzc1pvbmVFbC5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGlmIChyZWN0LndpZHRoID4gODAgJiYgcmVjdC5oZWlnaHQgPiA4MCkge1xuICAgICAgICBjb25zdCBjeCA9IHJlY3QubGVmdCArIHJlY3Qud2lkdGggKiAwLjU7XG4gICAgICAgIGNvbnN0IGN5ID0gcmVjdC50b3AgKyByZWN0LmhlaWdodCAqIDAuNTtcbiAgICAgICAgY29uc3QgbWF4UiA9IE1hdGgubWluKHJlY3Qud2lkdGgsIHJlY3QuaGVpZ2h0KSAqIDAuNDY1O1xuICAgICAgICBjb25zdCBvdXRlclJhZGl1cyA9IE1hdGgubWF4KDk2LCBNYXRoLm1pbigyNzUsIG1heFIpKTtcbiAgICAgICAgdGhpcy5tZXRyaWNzID0ge1xuICAgICAgICAgIGN4LFxuICAgICAgICAgIGN5LFxuICAgICAgICAgIG91dGVyUmFkaXVzLFxuICAgICAgICAgIHRvcGljTWF4Ujogb3V0ZXJSYWRpdXMgKiAwLjM3LFxuICAgICAgICAgIHN1bW1hcnlNYXhSOiBvdXRlclJhZGl1cyAqIDAuNjc1LFxuICAgICAgICAgIHRoZW1lTWF4Ujogb3V0ZXJSYWRpdXMgKiAxLjAsXG4gICAgICAgIH07XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBjeCA9IHRoaXMud2lkdGggKiAwLjY3O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5oZWlnaHQgKiAwLjUyO1xuICAgIGNvbnN0IG91dGVyUmFkaXVzID0gTWF0aC5tYXgoMTAwLCBNYXRoLm1pbih0aGlzLndpZHRoICogMC4yNCwgdGhpcy5oZWlnaHQgKiAwLjM3LCAyNjApKTtcbiAgICB0aGlzLm1ldHJpY3MgPSB7XG4gICAgICBjeCxcbiAgICAgIGN5LFxuICAgICAgb3V0ZXJSYWRpdXMsXG4gICAgICB0b3BpY01heFI6IG91dGVyUmFkaXVzICogMC4zNyxcbiAgICAgIHN1bW1hcnlNYXhSOiBvdXRlclJhZGl1cyAqIDAuNjc1LFxuICAgICAgdGhlbWVNYXhSOiBvdXRlclJhZGl1cyAqIDEuMCxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGdldE1ldHJpY3MoKTogQ29tcGFzc01ldHJpY3Mge1xuICAgIHJldHVybiB0aGlzLm1ldHJpY3M7XG4gIH1cblxuICBwdWJsaWMgaGl0VGVzdFJpbmcoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiBSaW5nVHlwZSB8IG51bGwge1xuICAgIGNvbnN0IGR4ID0gY2xpZW50WCAtIHRoaXMubWV0cmljcy5jeDtcbiAgICBjb25zdCBkeSA9IGNsaWVudFkgLSB0aGlzLm1ldHJpY3MuY3k7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAvLyBTbGlnaHQgZm9yZ2l2aW5nIG91dGVyIG1hcmdpbiAoMS4wNngpIGZvciBjb21mb3J0YWJsZSB0b3VjaCBkcm9wcyBvbiBUaGVtZSByaW5nXG4gICAgaWYgKGRpc3QgPiB0aGlzLm1ldHJpY3MudGhlbWVNYXhSICogMS4wNikgcmV0dXJuIG51bGw7XG4gICAgaWYgKGRpc3QgPD0gdGhpcy5tZXRyaWNzLnRvcGljTWF4UikgcmV0dXJuICd0b3BpYyc7XG4gICAgaWYgKGRpc3QgPD0gdGhpcy5tZXRyaWNzLnN1bW1hcnlNYXhSKSByZXR1cm4gJ3N1bW1hcnknO1xuICAgIHJldHVybiAndGhlbWUnO1xuICB9XG5cbiAgcHVibGljIHNldEhvdmVyZWRSaW5nKHJpbmc6IFJpbmdUeXBlIHwgbnVsbCwgYWN0aXZlU2VsZWN0aW9uOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5ob3ZlcmVkUmluZyA9IHJpbmc7XG4gICAgdGhpcy5hY3RpdmVEcmFnT3JTZWxlY3Rpb24gPSBhY3RpdmVTZWxlY3Rpb247XG4gICAgaWYgKHJpbmcgPT09ICd0b3BpYycpIHtcbiAgICAgIHRoaXMudGFyZ2V0TmVlZGxlQW5nbGUgPSAtTWF0aC5QSSAqIDAuNTtcbiAgICB9IGVsc2UgaWYgKHJpbmcgPT09ICdzdW1tYXJ5Jykge1xuICAgICAgdGhpcy50YXJnZXROZWVkbGVBbmdsZSA9IC1NYXRoLlBJICogMC4xMjtcbiAgICB9IGVsc2UgaWYgKHJpbmcgPT09ICd0aGVtZScpIHtcbiAgICAgIHRoaXMudGFyZ2V0TmVlZGxlQW5nbGUgPSBNYXRoLlBJICogMC4yNTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0UmluZ0NvdW50cyhjb3VudHM6IFJlY29yZDxSaW5nVHlwZSwgeyBwbGFjZWQ6IG51bWJlcjsgdG90YWw6IG51bWJlciB9Pik6IHZvaWQge1xuICAgIHRoaXMucmluZ0NvdW50cyA9IGNvdW50cztcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQ29ycmVjdEZlZWRiYWNrKHJpbmc6IFJpbmdUeXBlLCBjbGllbnRYPzogbnVtYmVyLCBjbGllbnRZPzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yaW5nRmxhc2hbcmluZ10gPSAxLjA7XG4gICAgY29uc3QgeyBjeCwgY3ksIHRvcGljTWF4Uiwgc3VtbWFyeU1heFIsIHRoZW1lTWF4UiB9ID0gdGhpcy5tZXRyaWNzO1xuICAgIGNvbnN0IHRhcmdldFIgPVxuICAgICAgcmluZyA9PT0gJ3RvcGljJ1xuICAgICAgICA/IHRvcGljTWF4UiAqIDAuNjVcbiAgICAgICAgOiByaW5nID09PSAnc3VtbWFyeSdcbiAgICAgICAgICA/ICh0b3BpY01heFIgKyBzdW1tYXJ5TWF4UikgKiAwLjVcbiAgICAgICAgICA6IChzdW1tYXJ5TWF4UiArIHRoZW1lTWF4UikgKiAwLjU7XG5cbiAgICB0aGlzLnB1bHNlcy5wdXNoKHtcbiAgICAgIHJhZGl1czogdGFyZ2V0UiAqIDAuODUsXG4gICAgICBtYXhSYWRpdXM6IHRhcmdldFIgKiAxLjMyLFxuICAgICAgYWxwaGE6IDAuOSxcbiAgICAgIGNvbG9yOiBSSU5HX01FVEFbcmluZ10uY29sb3IsXG4gICAgICBsaW5lV2lkdGg6IDUsXG4gICAgfSk7XG5cbiAgICBjb25zdCBzeCA9IGNsaWVudFggPz8gY3g7XG4gICAgY29uc3Qgc3kgPSBjbGllbnRZID8/IGN5O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTg7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyAxOCArIE1hdGgucmFuZG9tKCkgKiAwLjI1O1xuICAgICAgY29uc3Qgc3BkID0gNDUgKyBNYXRoLnJhbmRvbSgpICogMTE1O1xuICAgICAgdGhpcy5zcGFya2xlcy5wdXNoKHtcbiAgICAgICAgeDogc3gsXG4gICAgICAgIHk6IHN5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSxcbiAgICAgICAgc2l6ZTogMi4yICsgTWF0aC5yYW5kb20oKSAqIDMuMixcbiAgICAgICAgY29sb3I6IGkgJSAyID09PSAwID8gJyNmZmU3OTQnIDogUklOR19NRVRBW3JpbmddLmNvbG9yLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJXcm9uZ0ZlZWRiYWNrKHJpbmc6IFJpbmdUeXBlKTogdm9pZCB7XG4gICAgdGhpcy53b2JibGVUaW1lID0gMC40MjtcbiAgICB0aGlzLnJpbmdFcnJvckZsYXNoW3JpbmddID0gMS4wO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJDYWxpYnJhdGlvblB1bHNlKCk6IHZvaWQge1xuICAgIHRoaXMuY2FsaWJyYXRpb25HbG93ID0gMS42O1xuICAgIGNvbnN0IHsgY3gsIGN5LCBvdXRlclJhZGl1cyB9ID0gdGhpcy5tZXRyaWNzO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICB0aGlzLnB1bHNlcy5wdXNoKHtcbiAgICAgICAgcmFkaXVzOiBvdXRlclJhZGl1cyAqICgwLjE4ICsgaSAqIDAuMjIpLFxuICAgICAgICBtYXhSYWRpdXM6IG91dGVyUmFkaXVzICogKDEuNDIgKyBpICogMC4xNiksXG4gICAgICAgIGFscGhhOiAwLjk1IC0gaSAqIDAuMTUsXG4gICAgICAgIGNvbG9yOiAnI2ZmZGY3OCcsXG4gICAgICAgIGxpbmVXaWR0aDogNiAtIGksXG4gICAgICB9KTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBkaXN0ID0gb3V0ZXJSYWRpdXMgKiAoMC4yICsgTWF0aC5yYW5kb20oKSAqIDAuNzgpO1xuICAgICAgY29uc3Qgc3BkID0gMzAgKyBNYXRoLnJhbmRvbSgpICogMTIwO1xuICAgICAgdGhpcy5zcGFya2xlcy5wdXNoKHtcbiAgICAgICAgeDogY3ggKyBNYXRoLmNvcyhhbmcpICogZGlzdCxcbiAgICAgICAgeTogY3kgKyBNYXRoLnNpbihhbmcpICogZGlzdCxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gMjAsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuODUgKyBNYXRoLnJhbmRvbSgpICogMC41NSxcbiAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDMuOCxcbiAgICAgICAgY29sb3I6IGkgJSAzID09PSAwID8gJyNmZmY0Y2MnIDogJyNmZmQyNWEnLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVEdCA9IE1hdGgubWluKGR0LCAwLjA1KTtcbiAgICB0aGlzLmVsYXBzZWQgKz0gc2FmZUR0O1xuXG4gICAgLy8gR2VudGxlIGlkbGUgZHJpZnQgd2hlbiBubyByaW5nIGhvdmVyZWRcbiAgICBpZiAoIXRoaXMuaG92ZXJlZFJpbmcpIHtcbiAgICAgIHRoaXMudGFyZ2V0TmVlZGxlQW5nbGUgPSAtTWF0aC5QSSAvIDIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjc1KSAqIDAuMjg7XG4gICAgfVxuICAgIC8vIFNtb290aCBzaG9ydGVzdC1hbmdsZSBpbnRlcnBvbGF0aW9uXG4gICAgbGV0IGRpZmYgPSB0aGlzLnRhcmdldE5lZWRsZUFuZ2xlIC0gdGhpcy5uZWVkbGVBbmdsZTtcbiAgICB3aGlsZSAoZGlmZiA+IE1hdGguUEkpIGRpZmYgLT0gTWF0aC5QSSAqIDI7XG4gICAgd2hpbGUgKGRpZmYgPCAtTWF0aC5QSSkgZGlmZiArPSBNYXRoLlBJICogMjtcbiAgICB0aGlzLm5lZWRsZUFuZ2xlICs9IGRpZmYgKiBNYXRoLm1pbigxLCBzYWZlRHQgKiA3LjUpO1xuXG4gICAgaWYgKHRoaXMud29iYmxlVGltZSA+IDApIHtcbiAgICAgIHRoaXMud29iYmxlVGltZSA9IE1hdGgubWF4KDAsIHRoaXMud29iYmxlVGltZSAtIHNhZmVEdCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmNhbGlicmF0aW9uR2xvdyA+IDApIHtcbiAgICAgIHRoaXMuY2FsaWJyYXRpb25HbG93ID0gTWF0aC5tYXgoMCwgdGhpcy5jYWxpYnJhdGlvbkdsb3cgLSBzYWZlRHQgKiAwLjk1KTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHIgb2YgWyd0b3BpYycsICdzdW1tYXJ5JywgJ3RoZW1lJ10gYXMgUmluZ1R5cGVbXSkge1xuICAgICAgaWYgKHRoaXMucmluZ0ZsYXNoW3JdID4gMCkge1xuICAgICAgICB0aGlzLnJpbmdGbGFzaFtyXSA9IE1hdGgubWF4KDAsIHRoaXMucmluZ0ZsYXNoW3JdIC0gc2FmZUR0ICogMS44KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnJpbmdFcnJvckZsYXNoW3JdID4gMCkge1xuICAgICAgICB0aGlzLnJpbmdFcnJvckZsYXNoW3JdID0gTWF0aC5tYXgoMCwgdGhpcy5yaW5nRXJyb3JGbGFzaFtyXSAtIHNhZmVEdCAqIDIuMik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHVzdCBtb3Rlc1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLm1vdGVzKSB7XG4gICAgICBtLnggKz0gbS52eCAqIHNhZmVEdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogc2FmZUR0O1xuICAgICAgaWYgKG0ueSA8IC0wLjAyKSB7XG4gICAgICAgIG0ueSA9IDEuMDI7XG4gICAgICAgIG0ueCA9IE1hdGgucmFuZG9tKCk7XG4gICAgICB9XG4gICAgICBpZiAobS54IDwgLTAuMDIpIG0ueCA9IDEuMDI7XG4gICAgICBpZiAobS54ID4gMS4wMikgbS54ID0gLTAuMDI7XG4gICAgfVxuXG4gICAgLy8gUHVsc2VzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucHVsc2VzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wdWxzZXNbaV07XG4gICAgICBwLnJhZGl1cyArPSAocC5tYXhSYWRpdXMgLSBwLnJhZGl1cykgKiBNYXRoLm1pbigxLCBzYWZlRHQgKiA0LjUpICsgNDUgKiBzYWZlRHQ7XG4gICAgICBwLmFscGhhIC09IHNhZmVEdCAqIDEuMTU7XG4gICAgICBpZiAocC5hbHBoYSA8PSAwLjAxKSB7XG4gICAgICAgIHRoaXMucHVsc2VzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGFya2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya2xlc1tpXTtcbiAgICAgIHMubGlmZSArPSBzYWZlRHQ7XG4gICAgICBzLnggKz0gcy52eCAqIHNhZmVEdDtcbiAgICAgIHMueSArPSBzLnZ5ICogc2FmZUR0O1xuICAgICAgcy52eCAqPSAwLjk2O1xuICAgICAgcy52eSAqPSAwLjk2O1xuICAgICAgaWYgKHMubGlmZSA+PSBzLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5zcGFya2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zY2FsZSh0aGlzLmRwciwgdGhpcy5kcHIpO1xuXG4gICAgdGhpcy5kcmF3QmFja2Ryb3AoY3R4KTtcbiAgICB0aGlzLmRyYXdNb3RlcyhjdHgpO1xuICAgIHRoaXMuZHJhd0NvbXBhc3MoY3R4KTtcbiAgICB0aGlzLmRyYXdQdWxzZXNBbmRTcGFya2xlcyhjdHgpO1xuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JhY2tkcm9wKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZGVza0ltZyAmJiB0aGlzLmRlc2tJbWcuY29tcGxldGUgJiYgdGhpcy5kZXNrSW1nLm5hdHVyYWxXaWR0aCA+IDApIHtcbiAgICAgIGNvbnN0IGltZ1JhdGlvID0gdGhpcy5kZXNrSW1nLm5hdHVyYWxXaWR0aCAvIHRoaXMuZGVza0ltZy5uYXR1cmFsSGVpZ2h0O1xuICAgICAgY29uc3Qgdmlld1JhdGlvID0gdGhpcy53aWR0aCAvIHRoaXMuaGVpZ2h0O1xuICAgICAgbGV0IGR3ID0gdGhpcy53aWR0aDtcbiAgICAgIGxldCBkaCA9IHRoaXMuaGVpZ2h0O1xuICAgICAgbGV0IGR4ID0gMDtcbiAgICAgIGxldCBkeSA9IDA7XG4gICAgICBpZiAodmlld1JhdGlvID4gaW1nUmF0aW8pIHtcbiAgICAgICAgZGggPSB0aGlzLndpZHRoIC8gaW1nUmF0aW87XG4gICAgICAgIGR5ID0gKHRoaXMuaGVpZ2h0IC0gZGgpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHcgPSB0aGlzLmhlaWdodCAqIGltZ1JhdGlvO1xuICAgICAgICBkeCA9ICh0aGlzLndpZHRoIC0gZHcpICogMC41O1xuICAgICAgfVxuICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLmRlc2tJbWcsIGR4LCBkeSwgZHcsIGRoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgICAgdGhpcy53aWR0aCAqIDAuNDUsXG4gICAgICAgIHRoaXMuaGVpZ2h0ICogMC4zNSxcbiAgICAgICAgNDAsXG4gICAgICAgIHRoaXMud2lkdGggKiAwLjUsXG4gICAgICAgIHRoaXMuaGVpZ2h0ICogMC41LFxuICAgICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjc4XG4gICAgICApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJyM0YTJlMWInKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMWQxMTBhJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHdhcm0gY2FuZGxlbGlnaHQgYW1iaWVudCB2aWduZXR0ZVxuICAgIGNvbnN0IHZpZyA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgIHRoaXMubWV0cmljcy5jeCxcbiAgICAgIHRoaXMubWV0cmljcy5jeSxcbiAgICAgIHRoaXMubWV0cmljcy5vdXRlclJhZGl1cyAqIDAuMjUsXG4gICAgICB0aGlzLndpZHRoICogMC41LFxuICAgICAgdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjg1XG4gICAgKTtcbiAgICB2aWcuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjE0LCAxMzAsIDAuMDgpJyk7XG4gICAgdmlnLmFkZENvbG9yU3RvcCgwLjYsICdyZ2JhKDI0LCAxMywgNiwgMC4xMiknKTtcbiAgICB2aWcuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDEyLCA2LCAzLCAwLjQ1KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSB2aWc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd01vdGVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIGNvbnN0IHR3aW5rbGUgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuOSArIG0ucGhhc2UpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhtLnggKiB0aGlzLndpZHRoLCBtLnkgKiB0aGlzLmhlaWdodCwgbS5yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjU1LCAyMjQsIDE0NiwgJHsobS5hbHBoYSAqIHR3aW5rbGUpLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvbXBhc3MoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpOiB2b2lkIHtcbiAgICBjb25zdCB7IGN4LCBjeSwgb3V0ZXJSYWRpdXMsIHRvcGljTWF4Uiwgc3VtbWFyeU1heFIsIHRoZW1lTWF4UiB9ID0gdGhpcy5tZXRyaWNzO1xuICAgIGNvbnN0IHdvYmJsZU9mZnNldCA9XG4gICAgICB0aGlzLndvYmJsZVRpbWUgPiAwID8gTWF0aC5zaW4odGhpcy53b2JibGVUaW1lICogNDgpICogNyAqICh0aGlzLndvYmJsZVRpbWUgLyAwLjQyKSA6IDA7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoY3ggKyB3b2JibGVPZmZzZXQsIGN5KTtcblxuICAgIC8vIFdhcm0gYW1iaWVudCBhdXJhIGJlaGluZCBjb21wYXNzIChhbXBsaWZpZXMgb24gY2FsaWJyYXRpb24pXG4gICAgY29uc3QgZ2xvd1N0cmVuZ3RoID0gMC4yMiArIE1hdGgubWluKDAuNDUsIHRoaXMuY2FsaWJyYXRpb25HbG93ICogMC4zMik7XG4gICAgY29uc3QgYXVyYSA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgwLCAwLCBvdXRlclJhZGl1cyAqIDAuNSwgMCwgMCwgb3V0ZXJSYWRpdXMgKiAxLjI0KTtcbiAgICBhdXJhLmFkZENvbG9yU3RvcCgwLCBgcmdiYSgyNTUsIDIxMCwgMTAyLCAke2dsb3dTdHJlbmd0aC50b0ZpeGVkKDMpfSlgKTtcbiAgICBhdXJhLmFkZENvbG9yU3RvcCgwLjcsIGByZ2JhKDIxNCwgMTUyLCA1NCwgJHsoZ2xvd1N0cmVuZ3RoICogMC4zNSkudG9GaXhlZCgzKX0pYCk7XG4gICAgYXVyYS5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMCwgMCwgMCwgMCknKTtcbiAgICBjdHguZmlsbFN0eWxlID0gYXVyYTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBvdXRlclJhZGl1cyAqIDEuMjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuXG4gICAgLy8gU29mdCBncm91bmRlZCBkZXNrIHNoYWRvd1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoNCwgMTAsIG91dGVyUmFkaXVzICogMS4wMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg4LCA0LCAyLCAwLjUyKSc7XG4gICAgY3R4LmZpbHRlciA9ICdibHVyKDEwcHgpJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICAvLyBCYXNlIG9ybmF0ZSBicmFzcyBjb21wYXNzIHNwcml0ZVxuICAgIGlmICh0aGlzLmNvbXBhc3NJbWcgJiYgdGhpcy5jb21wYXNzSW1nLmNvbXBsZXRlICYmIHRoaXMuY29tcGFzc0ltZy5uYXR1cmFsV2lkdGggPiAwKSB7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgLy8gU3VidGxlIHNsb3cgbWVjaGFuaWNhbCBicmVhdGhpbmcgcm90YXRpb24gb24gb3V0ZXIgYmFzZVxuICAgICAgY3R4LnJvdGF0ZShNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjI1KSAqIDAuMDE1KTtcbiAgICAgIGNvbnN0IHNpemUgPSBvdXRlclJhZGl1cyAqIDIuMDQ7XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuY29tcGFzc0ltZywgLXNpemUgKiAwLjUsIC1zaXplICogMC41LCBzaXplLCBzaXplKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEZhbGxiYWNrIHJpbmdzIHdoaWxlIGltYWdlIGxvYWRzXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDAsIDAsIG91dGVyUmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMzYTI5MWEnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNkOGE2NGEnO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIENvbmNlbnRyaWMgaW50ZXJhY3RpdmUgcmluZyBiYW5kcyAoc3VidGxlIHRpbnRlZCBlbmFtZWwgKyBob3Zlci9mbGFzaCBoaWdobGlnaHRzKVxuICAgIHRoaXMuZHJhd1JpbmdCYW5kKGN0eCwgc3VtbWFyeU1heFIsIHRoZW1lTWF4UiAqIDAuOTQsICd0aGVtZScpO1xuICAgIHRoaXMuZHJhd1JpbmdCYW5kKGN0eCwgdG9waWNNYXhSLCBzdW1tYXJ5TWF4UiwgJ3N1bW1hcnknKTtcbiAgICB0aGlzLmRyYXdSaW5nQmFuZChjdHgsIDAsIHRvcGljTWF4UiwgJ3RvcGljJyk7XG5cbiAgICAvLyBDcmlzcCBicmFzcyBkaXZpZGVyIGNpcmNsZXMgYmV0d2VlbiB0aGUgMyBjb25jZW50cmljIHJpbmdzXG4gICAgZm9yIChjb25zdCByIG9mIFt0b3BpY01heFIsIHN1bW1hcnlNYXhSLCB0aGVtZU1heFIgKiAwLjk0XSkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygwLCAwLCByLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNDYsIDIwNiwgMTIyLCAwLjc4KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gTWF0aC5tYXgoMS41LCBvdXRlclJhZGl1cyAqIDAuMDEpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIC8vIFJvdGF0aW5nIHN1YnRsZSBicmFzcyBuZWVkbGUgYXQgdGhlIHZlcnkgY2VudGVyXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgucm90YXRlKHRoaXMubmVlZGxlQW5nbGUpO1xuICAgIGNvbnN0IG5MZW4gPSB0b3BpY01heFIgKiAwLjc4O1xuICAgIGNvbnN0IG5XaWQgPSBNYXRoLm1heCg0LCBvdXRlclJhZGl1cyAqIDAuMDI4KTtcbiAgICAvLyBOb3J0aCBnb2xkZW4gcG9pbnRlclxuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKG5MZW4sIDApO1xuICAgIGN0eC5saW5lVG8oMCwgLW5XaWQpO1xuICAgIGN0eC5saW5lVG8oLW5MZW4gKiAwLjM4LCAwKTtcbiAgICBjdHgubGluZVRvKDAsIG5XaWQpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyMjQsIDEzMCwgMC44OCknO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM0ZTMwMGQnO1xuICAgIGN0eC5saW5lV2lkdGggPSAxLjI7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIC8vIENlbnRlciBqZXdlbCBwaW5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYygwLCAwLCBNYXRoLm1heCg0LCBvdXRlclJhZGl1cyAqIDAuMDMpLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmMGJjJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNWMzOTExJztcbiAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICBjdHgucmVzdG9yZSgpO1xuXG4gICAgLy8gQ2xlYXIgaGlnaC1jb250cmFzdCByaW5nIHBsYXF1ZXMgc28gbGFiZWxzIGFyZSBhbHdheXMgaW1tZWRpYXRlbHkgcmVhZGFibGVcbiAgICB0aGlzLmRyYXdSaW5nTGFiZWxQbGFxdWUoY3R4LCAndGhlbWUnLCAwLCAtKHN1bW1hcnlNYXhSICsgdGhlbWVNYXhSICogMC45NCkgKiAwLjUpO1xuICAgIHRoaXMuZHJhd1JpbmdMYWJlbFBsYXF1ZShjdHgsICdzdW1tYXJ5JywgMCwgLSh0b3BpY01heFIgKyBzdW1tYXJ5TWF4UikgKiAwLjUpO1xuICAgIHRoaXMuZHJhd1JpbmdMYWJlbFBsYXF1ZShjdHgsICd0b3BpYycsIDAsIHRvcGljTWF4UiAqIDAuNDIpO1xuXG4gICAgLy8gU3VidGxlIGJvdHRvbS1hcmMgcmluZyBjb21wbGV0aW9uIHBpcHNcbiAgICB0aGlzLmRyYXdSaW5nUHJvZ3Jlc3NQaXBzKGN0eCwgJ3RoZW1lJywgKHN1bW1hcnlNYXhSICsgdGhlbWVNYXhSICogMC45NCkgKiAwLjUpO1xuICAgIHRoaXMuZHJhd1JpbmdQcm9ncmVzc1BpcHMoY3R4LCAnc3VtbWFyeScsICh0b3BpY01heFIgKyBzdW1tYXJ5TWF4UikgKiAwLjUpO1xuICAgIHRoaXMuZHJhd1JpbmdQcm9ncmVzc1BpcHMoY3R4LCAndG9waWMnLCB0b3BpY01heFIgKiAwLjc2KTtcblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSaW5nQmFuZChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICBpbm5lclI6IG51bWJlcixcbiAgICBvdXRlclI6IG51bWJlcixcbiAgICByaW5nOiBSaW5nVHlwZVxuICApOiB2b2lkIHtcbiAgICBjb25zdCBpc0hvdmVyZWQgPSB0aGlzLmhvdmVyZWRSaW5nID09PSByaW5nO1xuICAgIGNvbnN0IGZsYXNoID0gdGhpcy5yaW5nRmxhc2hbcmluZ107XG4gICAgY29uc3QgZXJyRmxhc2ggPSB0aGlzLnJpbmdFcnJvckZsYXNoW3JpbmddO1xuICAgIGNvbnN0IGNvdW50cyA9IHRoaXMucmluZ0NvdW50c1tyaW5nXTtcbiAgICBjb25zdCBpc0NvbXBsZXRlID0gY291bnRzLnRvdGFsID4gMCAmJiBjb3VudHMucGxhY2VkID49IGNvdW50cy50b3RhbDtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoMCwgMCwgb3V0ZXJSLCAwLCBNYXRoLlBJICogMiwgZmFsc2UpO1xuICAgIGlmIChpbm5lclIgPiAwKSB7XG4gICAgICBjdHguYXJjKDAsIDAsIGlubmVyUiwgMCwgTWF0aC5QSSAqIDIsIHRydWUpO1xuICAgIH1cbiAgICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgICAvLyBTdWJ0bGUgYmFzZSB0aW50IHRvIGRpZmZlcmVudGlhdGUgdGhlIDMgY29uY2VudHJpYyByaW5ncyBjbGVhbmx5XG4gICAgaWYgKHJpbmcgPT09ICd0b3BpYycpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg0MiwgMjQsIDEwLCAwLjQyKSc7XG4gICAgfSBlbHNlIGlmIChyaW5nID09PSAnc3VtbWFyeScpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxMywgNDYsIDUwLCAwLjQyKSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSg1NCwgMzQsIDgsIDAuMzYpJztcbiAgICB9XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIEhvdmVyIC8gRHJhZy1vdmVyIGhpZ2hsaWdodFxuICAgIGlmIChpc0hvdmVyZWQpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC4yNCArIDAuMDggKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA4KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPVxuICAgICAgICByaW5nID09PSAnc3VtbWFyeSdcbiAgICAgICAgICA/IGByZ2JhKDExNiwgMjI0LCAyMTQsICR7KHB1bHNlICsgKHRoaXMuYWN0aXZlRHJhZ09yU2VsZWN0aW9uID8gMC4xNCA6IDApKS50b0ZpeGVkKDMpfSlgXG4gICAgICAgICAgOiBgcmdiYSgyNTUsIDIxOCwgMTEyLCAkeyhwdWxzZSArICh0aGlzLmFjdGl2ZURyYWdPclNlbGVjdGlvbiA/IDAuMTQgOiAwKSkudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IFJJTkdfTUVUQVtyaW5nXS5jb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjI7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZURyYWdPclNlbGVjdGlvbikge1xuICAgICAgLy8gR2VudGxlIGludml0aW5nIHNoaW1tZXIgd2hlbiBhIGNhcmQgaXMgc2VsZWN0ZWQgb3IgZHJhZ2dlZFxuICAgICAgY29uc3QgaW52aXRlID0gMC4wNiArIDAuMDQgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA0LjUpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1NSwgMjI2LCAxNTAsICR7aW52aXRlLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIC8vIENhbGlicmF0ZWQgcmluZyBzdWJ0bGUgZ29sZGVuIHNoZWVuXG4gICAgaWYgKGlzQ29tcGxldGUgfHwgdGhpcy5jYWxpYnJhdGlvbkdsb3cgPiAwKSB7XG4gICAgICBjb25zdCBzaGVlbiA9IGlzQ29tcGxldGUgPyAwLjE0IDogMDtcbiAgICAgIGNvbnN0IGNhbGliID0gTWF0aC5taW4oMC4zNSwgdGhpcy5jYWxpYnJhdGlvbkdsb3cgKiAwLjIyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDIxOCwgMTA0LCAkeyhzaGVlbiArIGNhbGliKS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBDb3JyZWN0IGRyb3AgZmxhc2hcbiAgICBpZiAoZmxhc2ggPiAwKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gYHJnYmEoMjU1LCAyMzYsIDE0OCwgJHsoZmxhc2ggKiAwLjQ4KS50b0ZpeGVkKDMpfSlgO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgbWlzdGFrZSBjb3JhbC9hbWJlciBmbGFzaFxuICAgIGlmIChlcnJGbGFzaCA+IDApIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMzIsIDEwOCwgODQsICR7KGVyckZsYXNoICogMC40MikudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JpbmdMYWJlbFBsYXF1ZShcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICByaW5nOiBSaW5nVHlwZSxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IG1ldGEgPSBSSU5HX01FVEFbcmluZ107XG4gICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCgwLjY4LCBNYXRoLm1pbigxLjA1LCB0aGlzLm1ldHJpY3Mub3V0ZXJSYWRpdXMgLyAyMjUpKTtcbiAgICBjb25zdCBpc0hvdmVyZWQgPSB0aGlzLmhvdmVyZWRSaW5nID09PSByaW5nO1xuICAgIGNvbnN0IHRpdGxlU2l6ZSA9IE1hdGgucm91bmQoMTMuNSAqIHNjYWxlKTtcbiAgICBjb25zdCBzdWJTaXplID0gTWF0aC5yb3VuZCgxMC41ICogc2NhbGUpO1xuICAgIGNvbnN0IHNob3dTdWIgPSB0aGlzLm1ldHJpY3Mub3V0ZXJSYWRpdXMgPj0gMTU1O1xuXG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHgudHJhbnNsYXRlKHgsIHkpO1xuXG4gICAgY3R4LmZvbnQgPSBgNzAwICR7dGl0bGVTaXplfXB4IFwiU3BlY3RyYWxcIiwgR2VvcmdpYSwgc2VyaWZgO1xuICAgIGNvbnN0IHRpdGxlVyA9IGN0eC5tZWFzdXJlVGV4dChtZXRhLmxhYmVsKS53aWR0aDtcbiAgICBjdHguZm9udCA9IGA0MDAgJHtzdWJTaXplfXB4IFwiU3BlY3RyYWxcIiwgR2VvcmdpYSwgc2VyaWZgO1xuICAgIGNvbnN0IHN1YlcgPSBzaG93U3ViID8gY3R4Lm1lYXN1cmVUZXh0KG1ldGEuc2hvcnREZXNjKS53aWR0aCA6IDA7XG5cbiAgICBjb25zdCBwYWRYID0gTWF0aC5yb3VuZCgxMCAqIHNjYWxlKTtcbiAgICBjb25zdCBwYWRZID0gTWF0aC5yb3VuZCg0ICogc2NhbGUpO1xuICAgIGNvbnN0IGJveFcgPSBNYXRoLm1heCh0aXRsZVcsIHN1YlcpICsgcGFkWCAqIDI7XG4gICAgY29uc3QgYm94SCA9IHNob3dTdWIgPyB0aXRsZVNpemUgKyBzdWJTaXplICsgcGFkWSAqIDIgKyAyIDogdGl0bGVTaXplICsgcGFkWSAqIDI7XG5cbiAgICAvLyBEYXJrIHdhcm0gaW5rIHBsYXF1ZSB3aXRoIGJyYXNzIGJvcmRlclxuICAgIGNvbnN0IHIgPSBib3hIICogMC40NTtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LnJvdW5kUmVjdCgtYm94VyAqIDAuNSwgLWJveEggKiAwLjUsIGJveFcsIGJveEgsIHIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBpc0hvdmVyZWQgPyAncmdiYSg0MCwgMjQsIDExLCAwLjk1KScgOiAncmdiYSgyNiwgMTYsIDksIDAuODgpJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc0hvdmVyZWQgPyAyIDogMS4yNTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBpc0hvdmVyZWQgPyAnI2ZmZTI4YScgOiBtZXRhLmNvbG9yO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGlzSG92ZXJlZCA/ICcjZmZmNmQ2JyA6IG1ldGEuY29sb3I7XG4gICAgY3R4LmZvbnQgPSBgNzAwICR7dGl0bGVTaXplfXB4IFwiU3BlY3RyYWxcIiwgR2VvcmdpYSwgc2VyaWZgO1xuICAgIGN0eC5maWxsVGV4dChtZXRhLmxhYmVsLCAwLCBzaG93U3ViID8gLXN1YlNpemUgKiAwLjUyIDogMC41KTtcblxuICAgIGlmIChzaG93U3ViKSB7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjQ0LCAyMzIsIDIwNiwgMC45MiknO1xuICAgICAgY3R4LmZvbnQgPSBgNDAwICR7c3ViU2l6ZX1weCBcIlNwZWN0cmFsXCIsIEdlb3JnaWEsIHNlcmlmYDtcbiAgICAgIGN0eC5maWxsVGV4dChtZXRhLnNob3J0RGVzYywgMCwgdGl0bGVTaXplICogMC41NCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JpbmdQcm9ncmVzc1BpcHMoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHJpbmc6IFJpbmdUeXBlLCByYWRpdXM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvdW50cyA9IHRoaXMucmluZ0NvdW50c1tyaW5nXTtcbiAgICBpZiAoY291bnRzLnRvdGFsIDw9IDApIHJldHVybjtcblxuICAgIGNvbnN0IHBpcFIgPSBNYXRoLm1heCgzLjYsIHRoaXMubWV0cmljcy5vdXRlclJhZGl1cyAqIDAuMDIyKTtcbiAgICBjb25zdCBzcGFjaW5nQW5nID0gTWF0aC5tYXgoMC4xMiwgKHBpcFIgKiAzLjEpIC8gTWF0aC5tYXgocmFkaXVzLCAzMCkpO1xuICAgIGNvbnN0IHN0YXJ0QW5nID0gTWF0aC5QSSAqIDAuNSAtICgoY291bnRzLnRvdGFsIC0gMSkgKiBzcGFjaW5nQW5nKSAqIDAuNTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnRzLnRvdGFsOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IHN0YXJ0QW5nICsgaSAqIHNwYWNpbmdBbmc7XG4gICAgICBjb25zdCBweCA9IE1hdGguY29zKGFuZykgKiByYWRpdXM7XG4gICAgICBjb25zdCBweSA9IE1hdGguc2luKGFuZykgKiByYWRpdXM7XG4gICAgICBjb25zdCBmaWxsZWQgPSBpIDwgY291bnRzLnBsYWNlZDtcblxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhweCwgcHksIHBpcFIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBmaWxsZWQgPyAnI2ZmZTA4MicgOiAncmdiYSgyMiwgMTMsIDcsIDAuNzgpJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS40O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gZmlsbGVkID8gJyNmZmY4ZGMnIDogUklOR19NRVRBW3JpbmddLmNvbG9yO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1B1bHNlc0FuZFNwYXJrbGVzKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEKTogdm9pZCB7XG4gICAgY29uc3QgeyBjeCwgY3kgfSA9IHRoaXMubWV0cmljcztcbiAgICBjdHguc2F2ZSgpO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnB1bHNlcykge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhjeCwgY3ksIHAucmFkaXVzLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgcC5hbHBoYSkpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IHAubGluZVdpZHRoO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwYXJrbGVzKSB7XG4gICAgICBjb25zdCB0ID0gcy5saWZlIC8gcy5tYXhMaWZlO1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLnNpbihNYXRoLlBJICogKDEgLSB0KSk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBhbHBoYSkpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHMuY29sb3I7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKHMueCwgcy55LCBzLnNpemUgKiAoMSAtIHQgKiAwLjQ1KSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGRlbGV0ZVN0YXRlLCBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU291bmRDb250cm9sbGVyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBDb21wYXNzQ2FudmFzUmVuZGVyZXIgfSBmcm9tICcuL2NvbXBhc3NDYW52YXMnO1xuaW1wb3J0IHsgRkFCTEVTLCBSSU5HX01FVEEsIGdldEZhbGxiYWNrSGludCB9IGZyb20gJy4vZmFibGVzJztcbmltcG9ydCB0eXBlIHsgRmFibGVEYXRhLCBHYW1lSGFuZGxlLCBHYW1lU2NyZWVuLCBQbGFjZWRDYXJkUmVjb3JkLCBSaW5nVHlwZSwgU2F2ZURhdGEsIFN0YXRlbWVudENhcmQgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnc2F2ZV9zbG90XzEnO1xuY29uc3QgSElHSF9TQ09SRV9LRVkgPSAnaGlnaF9zY29yZSc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGN1cnJlbnRGYWJsZUluZGV4OiAwLFxuICBjb21wbGV0ZWRGYWJsZUlkczogW10sXG4gIGVhcm5lZFRyaW5rZXRJZHM6IFtdLFxuICBzY29yZTogMCxcbiAgcGVyZmVjdENhbGlicmF0aW9uczogMCxcbiAgdG90YWxBdHRlbXB0czogMCxcbiAgY29ycmVjdFBsYWNlbWVudHM6IDAsXG59O1xuXG5jbGFzcyBTdG9yeWJvb2tDb21wYXNzR2FtZSB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wYXNzWm9uZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVuZGVyZXI6IENvbXBhc3NDYW52YXNSZW5kZXJlcjtcbiAgcHJpdmF0ZSBzb3VuZDogU291bmRDb250cm9sbGVyO1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIGh1ZEJhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgd29ya3NwYWNlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGd1aWRlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29tcGxldGVPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmYWJsZUNvbXBsZXRlQ2FyZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZHJhZ0dob3N0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoaW50UmliYm9uOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYXJkc0xpc3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNvcnRlZExpc3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRyaW5rZXRTaGVsZjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkRmFibGVOdW06IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmYWJsZUtpY2tlcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmFibGVUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmFibGVCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0cmF5SW5zdHJ1Y3Rpb246IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJld2FyZEltZzogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSByZXdhcmROYW1lOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSByZXdhcmRTdWI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHRGYWJsZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNvbnRpbnVlOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5IZWxwOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DbG9zZUd1aWRlOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5QbGF5QWdhaW46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGZpbmFsU2NvcmVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmluYWxBY2N1cmFjeUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzaG93Y2FzZUdyaWQ6IEhUTUxFbGVtZW50O1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIGhpZ2hTY29yZSA9IDA7XG4gIHByaXZhdGUgY3VycmVudEZhYmxlSW5kZXggPSAwO1xuICBwcml2YXRlIHJlbWFpbmluZ0NhcmRzOiBTdGF0ZW1lbnRDYXJkW10gPSBbXTtcbiAgcHJpdmF0ZSBwbGFjZWRDYXJkczogUGxhY2VkQ2FyZFJlY29yZFtdID0gW107XG4gIHByaXZhdGUgY2FyZE1pc3Rha2VJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBmYWJsZUNvbXBsZXRlID0gZmFsc2U7XG4gIHByaXZhdGUgc2VsZWN0ZWRDYXJkSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGhvdmVyZWRSaW5nOiBSaW5nVHlwZSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERyYWcgc3RhdGVcbiAgcHJpdmF0ZSBkcmFnU3RhdGU6IHtcbiAgICBjYXJkSWQ6IHN0cmluZztcbiAgICBwb2ludGVySWQ6IG51bWJlcjtcbiAgICBzdGFydFg6IG51bWJlcjtcbiAgICBzdGFydFk6IG51bWJlcjtcbiAgICBpc0RyYWdnaW5nOiBib29sZWFuO1xuICB9IHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBsYXN0RnJhbWVUcyA9IDA7XG4gIHByaXZhdGUgcmFmSWQgPSAwO1xuICBwcml2YXRlIGlzVG91Y2hEZXZpY2UgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmNhbnZhcyA9IHRoaXMucmVxdWlyZUVsPEhUTUxDYW52YXNFbGVtZW50PignYmctY2FudmFzJyk7XG4gICAgdGhpcy5jb21wYXNzWm9uZSA9IHRoaXMucmVxdWlyZUVsPEhUTUxFbGVtZW50PignY29tcGFzcy16b25lJyk7XG4gICAgdGhpcy5odWRCYXIgPSB0aGlzLnJlcXVpcmVFbDxIVE1MRWxlbWVudD4oJ2h1ZC1iYXInKTtcbiAgICB0aGlzLndvcmtzcGFjZSA9IHRoaXMucmVxdWlyZUVsPEhUTUxFbGVtZW50Pignd29ya3NwYWNlJyk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLnJlcXVpcmVFbDxIVE1MRWxlbWVudD4oJ3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLmd1aWRlT3ZlcmxheSA9IHRoaXMucmVxdWlyZUVsPEhUTUxFbGVtZW50PignZ3VpZGUtb3ZlcmxheScpO1xuICAgIHRoaXMuY29tcGxldGVPdmVybGF5ID0gdGhpcy5yZXF1aXJlRWw8SFRNTEVsZW1lbnQ+KCdjb21wbGV0ZS1vdmVybGF5Jyk7XG4gICAgdGhpcy5mYWJsZUNvbXBsZXRlQ2FyZCA9IHRoaXMucmVxdWlyZUVsPEhUTUxFbGVtZW50PignZmFibGUtY29tcGxldGUtY2FyZCcpO1xuICAgIHRoaXMuZHJhZ0dob3N0ID0gdGhpcy5yZXF1aXJlRWw8SFRNTEVsZW1lbnQ+KCdkcmFnLWdob3N0Jyk7XG4gICAgdGhpcy5oaW50UmliYm9uID0gdGhpcy5yZXF1aXJlRWw8SFRNTEVsZW1lbnQ+KCdoaW50LXJpYmJvbicpO1xuICAgIHRoaXMuY2FyZHNMaXN0ID0gdGhpcy5yZXF1aXJlRWw8SFRNTEVsZW1lbnQ+KCdjYXJkcy1saXN0Jyk7XG4gICAgdGhpcy5zb3J0ZWRMaXN0ID0gdGhpcy5yZXF1aXJlRWw8SFRNTEVsZW1lbnQ+KCdzb3J0ZWQtbGlzdCcpO1xuICAgIHRoaXMudHJpbmtldFNoZWxmID0gdGhpcy5yZXF1aXJlRWw8SFRNTEVsZW1lbnQ+KCd0cmlua2V0LXNoZWxmJyk7XG4gICAgdGhpcy5odWRGYWJsZU51bSA9IHRoaXMucmVxdWlyZUVsPEhUTUxFbGVtZW50PignaHVkLWZhYmxlLW51bScpO1xuICAgIHRoaXMuaHVkU2NvcmUgPSB0aGlzLnJlcXVpcmVFbDxIVE1MRWxlbWVudD4oJ2h1ZC1zY29yZScpO1xuICAgIHRoaXMuZmFibGVLaWNrZXIgPSB0aGlzLnJlcXVpcmVFbDxIVE1MRWxlbWVudD4oJ2ZhYmxlLWtpY2tlcicpO1xuICAgIHRoaXMuZmFibGVUaXRsZSA9IHRoaXMucmVxdWlyZUVsPEhUTUxFbGVtZW50PignZmFibGUtdGl0bGUnKTtcbiAgICB0aGlzLmZhYmxlQm9keSA9IHRoaXMucmVxdWlyZUVsPEhUTUxFbGVtZW50PignZmFibGUtYm9keScpO1xuICAgIHRoaXMudHJheUluc3RydWN0aW9uID0gdGhpcy5yZXF1aXJlRWw8SFRNTEVsZW1lbnQ+KCd0cmF5LWluc3RydWN0aW9uJyk7XG4gICAgdGhpcy5yZXdhcmRJbWcgPSB0aGlzLnJlcXVpcmVFbDxIVE1MSW1hZ2VFbGVtZW50PigncmV3YXJkLWltZycpO1xuICAgIHRoaXMucmV3YXJkTmFtZSA9IHRoaXMucmVxdWlyZUVsPEhUTUxFbGVtZW50PigncmV3YXJkLW5hbWUnKTtcbiAgICB0aGlzLnJld2FyZFN1YiA9IHRoaXMucmVxdWlyZUVsPEhUTUxFbGVtZW50PigncmV3YXJkLXN1YicpO1xuICAgIHRoaXMuYnRuTmV4dEZhYmxlID0gdGhpcy5yZXF1aXJlRWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbmV4dC1mYWJsZScpO1xuICAgIHRoaXMuYnRuU3RhcnQgPSB0aGlzLnJlcXVpcmVFbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zdGFydCcpO1xuICAgIHRoaXMuYnRuQ29udGludWUgPSB0aGlzLnJlcXVpcmVFbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1jb250aW51ZScpO1xuICAgIHRoaXMuYnRuTXV0ZSA9IHRoaXMucmVxdWlyZUVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW11dGUnKTtcbiAgICB0aGlzLmJ0bkhlbHAgPSB0aGlzLnJlcXVpcmVFbDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1oZWxwJyk7XG4gICAgdGhpcy5idG5DbG9zZUd1aWRlID0gdGhpcy5yZXF1aXJlRWw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tY2xvc2UtZ3VpZGUnKTtcbiAgICB0aGlzLmJ0blBsYXlBZ2FpbiA9IHRoaXMucmVxdWlyZUVsPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXBsYXktYWdhaW4nKTtcbiAgICB0aGlzLmZpbmFsU2NvcmVFbCA9IHRoaXMucmVxdWlyZUVsPEhUTUxFbGVtZW50PignZmluYWwtc2NvcmUnKTtcbiAgICB0aGlzLmZpbmFsQWNjdXJhY3lFbCA9IHRoaXMucmVxdWlyZUVsPEhUTUxFbGVtZW50PignZmluYWwtYWNjdXJhY3knKTtcbiAgICB0aGlzLnNob3djYXNlR3JpZCA9IHRoaXMucmVxdWlyZUVsPEhUTUxFbGVtZW50Pignc2hvd2Nhc2UtZ3JpZCcpO1xuXG4gICAgdGhpcy5pc1RvdWNoRGV2aWNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzID8/IGZhbHNlO1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgQ29tcGFzc0NhbnZhc1JlbmRlcmVyKHRoaXMuY2FudmFzLCB0aGlzLmNvbXBhc3Nab25lKTtcbiAgICB0aGlzLnNvdW5kID0gbmV3IFNvdW5kQ29udHJvbGxlcigpO1xuXG4gICAgdGhpcy5idWlsZFRyaW5rZXRTaGVsZigpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgICB2b2lkIHRoaXMuaW5pdEFzeW5jKCk7XG4gICAgdGhpcy5zdGFydExvb3AoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVxdWlyZUVsPFQgZXh0ZW5kcyBIVE1MRWxlbWVudD4oaWQ6IHN0cmluZyk6IFQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICAgIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyByZXF1aXJlZCBET00gZWxlbWVudCAjJHtpZH1gKTtcbiAgICByZXR1cm4gZWwgYXMgVDtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaW5pdEFzeW5jKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH1cbiAgICB0aGlzLnNvdW5kLnByZWxvYWQoKS5jYXRjaCgoKSA9PiB7XG4gICAgICAvLyBBdWRpbyBkZWNvZGUgZmFpbHVyZXMgYXJlIG5vbi1mYXRhbFxuICAgIH0pO1xuXG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgYXdhaXQgdGhpcy5oeWRyYXRlU2F2ZSgpO1xuXG4gICAgcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIFtISUdIX1NDT1JFX0tFWV06IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNhdmVEYXRhLnNjb3JlKSxcbiAgICAgICAgW1NBVkVfS0VZXTogdGhpcy5idWlsZFNhdmVTbmFwc2hvdCgpLFxuICAgICAgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEyMDAwIH1cbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgW3Jhd1NhdmUsIHNhdmVkSGlnaF0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICAgIGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPiB8IG51bGw+KFNBVkVfS0VZLCBudWxsKSxcbiAgICAgICAgbG9hZFN0YXRlPG51bWJlcj4oSElHSF9TQ09SRV9LRVksIDApLFxuICAgICAgXSk7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IE51bWJlci5pc0Zpbml0ZShzYXZlZEhpZ2gpID8gc2F2ZWRIaWdoIDogMDtcblxuICAgICAgaWYgKHJhd1NhdmUgJiYgdHlwZW9mIHJhd1NhdmUgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IE51bWJlci5pc0Zpbml0ZShyYXdTYXZlLmN1cnJlbnRGYWJsZUluZGV4KVxuICAgICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oRkFCTEVTLmxlbmd0aCAtIDEsIE51bWJlcihyYXdTYXZlLmN1cnJlbnRGYWJsZUluZGV4KSkpXG4gICAgICAgICAgOiAwO1xuICAgICAgICBjb25zdCBjb21wbGV0ZWQgPSBBcnJheS5pc0FycmF5KHJhd1NhdmUuY29tcGxldGVkRmFibGVJZHMpXG4gICAgICAgICAgPyByYXdTYXZlLmNvbXBsZXRlZEZhYmxlSWRzLmZpbHRlcigoaWQpOiBpZCBpcyBzdHJpbmcgPT4gdHlwZW9mIGlkID09PSAnc3RyaW5nJylcbiAgICAgICAgICA6IFtdO1xuICAgICAgICBjb25zdCB0cmlua2V0cyA9IEFycmF5LmlzQXJyYXkocmF3U2F2ZS5lYXJuZWRUcmlua2V0SWRzKVxuICAgICAgICAgID8gcmF3U2F2ZS5lYXJuZWRUcmlua2V0SWRzLmZpbHRlcigoaWQpOiBpZCBpcyBzdHJpbmcgPT4gdHlwZW9mIGlkID09PSAnc3RyaW5nJylcbiAgICAgICAgICA6IFtdO1xuICAgICAgICB0aGlzLnNhdmVEYXRhID0ge1xuICAgICAgICAgIC4uLnN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpLFxuICAgICAgICAgIGN1cnJlbnRGYWJsZUluZGV4OiBpZHgsXG4gICAgICAgICAgY29tcGxldGVkRmFibGVJZHM6IGNvbXBsZXRlZCxcbiAgICAgICAgICBlYXJuZWRUcmlua2V0SWRzOiB0cmlua2V0cyxcbiAgICAgICAgICBzY29yZTogTnVtYmVyLmlzRmluaXRlKHJhd1NhdmUuc2NvcmUpID8gTnVtYmVyKHJhd1NhdmUuc2NvcmUpIDogMCxcbiAgICAgICAgICBwZXJmZWN0Q2FsaWJyYXRpb25zOiBOdW1iZXIuaXNGaW5pdGUocmF3U2F2ZS5wZXJmZWN0Q2FsaWJyYXRpb25zKVxuICAgICAgICAgICAgPyBOdW1iZXIocmF3U2F2ZS5wZXJmZWN0Q2FsaWJyYXRpb25zKVxuICAgICAgICAgICAgOiAwLFxuICAgICAgICAgIHRvdGFsQXR0ZW1wdHM6IE51bWJlci5pc0Zpbml0ZShyYXdTYXZlLnRvdGFsQXR0ZW1wdHMpID8gTnVtYmVyKHJhd1NhdmUudG90YWxBdHRlbXB0cykgOiAwLFxuICAgICAgICAgIGNvcnJlY3RQbGFjZW1lbnRzOiBOdW1iZXIuaXNGaW5pdGUocmF3U2F2ZS5jb3JyZWN0UGxhY2VtZW50cylcbiAgICAgICAgICAgID8gTnVtYmVyKHJhd1NhdmUuY29ycmVjdFBsYWNlbWVudHMpXG4gICAgICAgICAgICA6IDAsXG4gICAgICAgIH07XG5cbiAgICAgICAgaWYgKGNvbXBsZXRlZC5sZW5ndGggPiAwICYmIGNvbXBsZXRlZC5sZW5ndGggPCBGQUJMRVMubGVuZ3RoICYmIHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgdGhpcy5idG5Db250aW51ZS5zdHlsZS5kaXNwbGF5ID0gJ2lubGluZS1mbGV4JztcbiAgICAgICAgICB0aGlzLmJ0blN0YXJ0LnRleHRDb250ZW50ID0gJ05ldyBTdHVkeSc7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5yZWZyZXNoVHJpbmtldFNoZWxmKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLnNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNhdmVTbmFwc2hvdCgpOiBTYXZlRGF0YSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIC4uLnRoaXMuc2F2ZURhdGEsXG4gICAgICBjdXJyZW50RmFibGVJbmRleDogdGhpcy5jdXJyZW50RmFibGVJbmRleCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBwZXJzaXN0UHJvZ3Jlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zYXZlRGF0YS5zY29yZSk7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHRoaXMuYnVpbGRTYXZlU25hcHNob3QoKSk7XG4gICAgdm9pZCBzYXZlU3RhdGUoSElHSF9TQ09SRV9LRVksIHRoaXMuaGlnaFNjb3JlKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUcmlua2V0U2hlbGYoKTogdm9pZCB7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLnRyaW5rZXRTaGVsZi5xdWVyeVNlbGVjdG9yKCcuc2hlbGYtbGFiZWwnKTtcbiAgICB0aGlzLnRyaW5rZXRTaGVsZi5pbm5lckhUTUwgPSAnJztcbiAgICBpZiAobGFiZWwpIHRoaXMudHJpbmtldFNoZWxmLmFwcGVuZENoaWxkKGxhYmVsKTtcblxuICAgIGZvciAoY29uc3QgZmFibGUgb2YgRkFCTEVTKSB7XG4gICAgICBjb25zdCBzbG90ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBzbG90LmNsYXNzTmFtZSA9ICd0cmlua2V0LXNsb3QnO1xuICAgICAgc2xvdC5kYXRhc2V0LnRyaW5rZXRJZCA9IGZhYmxlLnRyaW5rZXQuaWQ7XG4gICAgICBzbG90LnRpdGxlID0gYCR7ZmFibGUudHJpbmtldC5uYW1lfSAoJHtmYWJsZS50aXRsZX0pYDtcblxuICAgICAgY29uc3QgaW1nID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnaW1nJyk7XG4gICAgICBpbWcuc3JjID0gZmFibGUudHJpbmtldC5zcHJpdGVQYXRoO1xuICAgICAgaW1nLmFsdCA9IGZhYmxlLnRyaW5rZXQubmFtZTtcbiAgICAgIHNsb3QuYXBwZW5kQ2hpbGQoaW1nKTtcblxuICAgICAgdGhpcy50cmlua2V0U2hlbGYuYXBwZW5kQ2hpbGQoc2xvdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoVHJpbmtldFNoZWxmKGp1c3RFYXJuZWRJZD86IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHNsb3RzID0gdGhpcy50cmlua2V0U2hlbGYucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy50cmlua2V0LXNsb3QnKTtcbiAgICBzbG90cy5mb3JFYWNoKChzbG90KSA9PiB7XG4gICAgICBjb25zdCBpZCA9IHNsb3QuZGF0YXNldC50cmlua2V0SWQgPz8gJyc7XG4gICAgICBjb25zdCBlYXJuZWQgPSB0aGlzLnNhdmVEYXRhLmVhcm5lZFRyaW5rZXRJZHMuaW5jbHVkZXMoaWQpO1xuICAgICAgc2xvdC5jbGFzc0xpc3QudG9nZ2xlKCdlYXJuZWQnLCBlYXJuZWQpO1xuICAgICAgc2xvdC5jbGFzc0xpc3QucmVtb3ZlKCdqdXN0LWVhcm5lZCcpO1xuICAgICAgaWYgKGp1c3RFYXJuZWRJZCAmJiBpZCA9PT0ganVzdEVhcm5lZElkKSB7XG4gICAgICAgIHZvaWQgc2xvdC5vZmZzZXRXaWR0aDtcbiAgICAgICAgc2xvdC5jbGFzc0xpc3QuYWRkKCdqdXN0LWVhcm5lZCcpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IG9uUmVzaXplID0gKCkgPT4ge1xuICAgICAgdGhpcy5yZW5kZXJlci5yZXNpemUoKTtcbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgICAvLyBUaXRsZSAmIE92ZXJsYXkgYnV0dG9uc1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Db250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuY29udGludWVTYXZlZEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUGxheUFnYWluLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5zdGFydE5ld0dhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTmV4dEZhYmxlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5uZXh0RmFibGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkhlbHAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICB0aGlzLmd1aWRlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ2xvc2VHdWlkZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc291bmQucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuZ3VpZGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgLy8gR2xvYmFsIHBvaW50ZXIgbW92ZSAmIHVwIGZvciBzbW9vdGggZHJhZy1hbmQtZHJvcFxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB0aGlzLmhhbmRsZVBvaW50ZXJNb3ZlKGUpKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgKGUpID0+IHRoaXMuaGFuZGxlUG9pbnRlclVwKGUpKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIChlKSA9PiB0aGlzLmhhbmRsZVBvaW50ZXJVcChlKSk7XG5cbiAgICAvLyBDbGlja2luZyBkaXJlY3RseSBvbiB0aGUgYnJhc3MgY29tcGFzcyByaW5nc1xuICAgIHRoaXMuY29tcGFzc1pvbmUuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5mYWJsZUNvbXBsZXRlKSByZXR1cm47XG4gICAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCByaW5nID0gdGhpcy5yZW5kZXJlci5oaXRUZXN0UmluZyhlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICBpZiAoIXJpbmcpIHJldHVybjtcblxuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRDYXJkSWQpIHtcbiAgICAgICAgdGhpcy5hdHRlbXB0UGxhY2VDYXJkKHRoaXMuc2VsZWN0ZWRDYXJkSWQsIHJpbmcsIGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc291bmQucGxheUJyYXNzQ2xpY2soKTtcbiAgICAgICAgdGhpcy5zZXRIaW50KFxuICAgICAgICAgIGA8c3Ryb25nPiR7UklOR19NRVRBW3JpbmddLmxhYmVsfTwvc3Ryb25nPiAoJHtSSU5HX01FVEFbcmluZ10uc2hvcnREZXNjfSkgXHUyMDE0IGRyYWcgb3IgdGFwIGEgc3RhdGVtZW50IGNhcmQgZmlyc3QgdG8gcGxhY2UgaXQgaGVyZS5gLFxuICAgICAgICAgICduZXV0cmFsJ1xuICAgICAgICApO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jb21wYXNzWm9uZS5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmZhYmxlQ29tcGxldGUgfHwgdGhpcy5kcmFnU3RhdGU/LmlzRHJhZ2dpbmcpIHJldHVybjtcbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLnJlbmRlcmVyLmhpdFRlc3RSaW5nKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIHRoaXMudXBkYXRlSG92ZXJlZFJpbmcocmluZywgQm9vbGVhbih0aGlzLnNlbGVjdGVkQ2FyZElkKSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvbXBhc3Nab25lLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJsZWF2ZScsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnU3RhdGU/LmlzRHJhZ2dpbmcpIHtcbiAgICAgICAgdGhpcy51cGRhdGVIb3ZlcmVkUmluZyhudWxsLCBCb29sZWFuKHRoaXMuc2VsZWN0ZWRDYXJkSWQpKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0cyBmb3IgYWNjZXNzaWJpbGl0eSAmIGRlc2t0b3Agc3BlZWRcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc3RhcnROZXdHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy5ndWlkZU92ZXJsYXkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnIHx8IGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgdGhpcy5ndWlkZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgaWYgKHRoaXMuZmFibGVDb21wbGV0ZSAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIHRoaXMubmV4dEZhYmxlKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMucmVtYWluaW5nQ2FyZHMubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICAgIGlmIChlLmtleSA9PT0gJ0Fycm93RG93bicgfHwgZS5rZXkgPT09ICdBcnJvd1JpZ2h0Jykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuY3ljbGVTZWxlY3Rpb24oMSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dVcCcgfHwgZS5rZXkgPT09ICdBcnJvd0xlZnQnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5jeWNsZVNlbGVjdGlvbigtMSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMScgfHwgZS5rZXkgPT09ICcyJyB8fCBlLmtleSA9PT0gJzMnKSB7XG4gICAgICAgIGNvbnN0IHJpbmdNYXA6IFJlY29yZDxzdHJpbmcsIFJpbmdUeXBlPiA9IHsgJzEnOiAndG9waWMnLCAnMic6ICdzdW1tYXJ5JywgJzMnOiAndGhlbWUnIH07XG4gICAgICAgIGNvbnN0IGNhcmRJZCA9IHRoaXMuc2VsZWN0ZWRDYXJkSWQgPz8gdGhpcy5yZW1haW5pbmdDYXJkc1swXT8uaWQ7XG4gICAgICAgIGlmIChjYXJkSWQpIHtcbiAgICAgICAgICB0aGlzLmF0dGVtcHRQbGFjZUNhcmQoY2FyZElkLCByaW5nTWFwW2Uua2V5XSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY3ljbGVTZWxlY3Rpb24oZGlyOiAxIHwgLTEpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5yZW1haW5pbmdDYXJkcy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICBjb25zdCBpZHggPSB0aGlzLnJlbWFpbmluZ0NhcmRzLmZpbmRJbmRleCgoYykgPT4gYy5pZCA9PT0gdGhpcy5zZWxlY3RlZENhcmRJZCk7XG4gICAgY29uc3QgbmV4dElkeCA9XG4gICAgICBpZHggPT09IC0xXG4gICAgICAgID8gMFxuICAgICAgICA6IChpZHggKyBkaXIgKyB0aGlzLnJlbWFpbmluZ0NhcmRzLmxlbmd0aCkgJSB0aGlzLnJlbWFpbmluZ0NhcmRzLmxlbmd0aDtcbiAgICB0aGlzLnNlbGVjdENhcmQodGhpcy5yZW1haW5pbmdDYXJkc1tuZXh0SWR4XS5pZCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVCdXR0b24oKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kLmlzTXV0ZWQoKTtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNdXRlZCcgOiAnU291bmQgT24nO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgdm9pZCBkZWxldGVTdGF0ZShTQVZFX0tFWSk7XG4gICAgdGhpcy5jdXJyZW50RmFibGVJbmRleCA9IDA7XG4gICAgdGhpcy5lbnRlclBsYXlpbmdTY3JlZW4oKTtcbiAgICB0aGlzLmxvYWRGYWJsZSgwKTtcbiAgfVxuXG4gIHByaXZhdGUgY29udGludWVTYXZlZEdhbWUoKTogdm9pZCB7XG4gICAgbGV0IHRhcmdldEluZGV4ID0gdGhpcy5zYXZlRGF0YS5jdXJyZW50RmFibGVJbmRleDtcbiAgICBpZiAodGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRGYWJsZUlkcy5pbmNsdWRlcyhGQUJMRVNbdGFyZ2V0SW5kZXhdPy5pZCA/PyAnJykpIHtcbiAgICAgIGNvbnN0IG5leHRVbmZpbmlzaGVkID0gRkFCTEVTLmZpbmRJbmRleChcbiAgICAgICAgKGYpID0+ICF0aGlzLnNhdmVEYXRhLmNvbXBsZXRlZEZhYmxlSWRzLmluY2x1ZGVzKGYuaWQpXG4gICAgICApO1xuICAgICAgdGFyZ2V0SW5kZXggPSBuZXh0VW5maW5pc2hlZCA+PSAwID8gbmV4dFVuZmluaXNoZWQgOiAwO1xuICAgIH1cbiAgICB0aGlzLmN1cnJlbnRGYWJsZUluZGV4ID0gdGFyZ2V0SW5kZXg7XG4gICAgdGhpcy5lbnRlclBsYXlpbmdTY3JlZW4oKTtcbiAgICB0aGlzLmxvYWRGYWJsZSh0YXJnZXRJbmRleCk7XG4gIH1cblxuICBwcml2YXRlIGVudGVyUGxheWluZ1NjcmVlbigpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNvbXBsZXRlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmd1aWRlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgdGhpcy53b3Jrc3BhY2UuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIHRoaXMucmVmcmVzaFRyaW5rZXRTaGVsZigpO1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSgoKSA9PiB0aGlzLnJlbmRlcmVyLnVwZGF0ZUNvbXBhc3NNZXRyaWNzKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkRmFibGUoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGZhYmxlID0gRkFCTEVTW2luZGV4XSA/PyBGQUJMRVNbMF07XG4gICAgdGhpcy5jdXJyZW50RmFibGVJbmRleCA9IGluZGV4O1xuICAgIHRoaXMuZmFibGVDb21wbGV0ZSA9IGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSBudWxsO1xuICAgIHRoaXMuY2FyZE1pc3Rha2VJZHMuY2xlYXIoKTtcbiAgICB0aGlzLnBsYWNlZENhcmRzID0gW107XG4gICAgdGhpcy5yZW1haW5pbmdDYXJkcyA9IHRoaXMuc2h1ZmZsZUNhcmRzKGZhYmxlLmNhcmRzKTtcbiAgICB0aGlzLmZhYmxlQ29tcGxldGVDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ29wZW4nKTtcblxuICAgIHRoaXMuaHVkRmFibGVOdW0udGV4dENvbnRlbnQgPSBgJHtpbmRleCArIDF9IC8gJHtGQUJMRVMubGVuZ3RofWA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IGAke3RoaXMuc2F2ZURhdGEuc2NvcmV9YDtcbiAgICB0aGlzLmZhYmxlS2lja2VyLnRleHRDb250ZW50ID0gYEZhYmxlICR7ZmFibGUubnVtZXJhbH0gb2YgJHtGQUJMRVMubGVuZ3RofWA7XG4gICAgdGhpcy5mYWJsZVRpdGxlLnRleHRDb250ZW50ID0gZmFibGUudGl0bGU7XG4gICAgdGhpcy5mYWJsZUJvZHkudGV4dENvbnRlbnQgPSBmYWJsZS5zdG9yeTtcbiAgICB0aGlzLnRyYXlJbnN0cnVjdGlvbi50ZXh0Q29udGVudCA9IHRoaXMuaXNUb3VjaERldmljZVxuICAgICAgPyAnRHJhZyBvciB0YXAgYSBjYXJkLCB0aGVuIHRhcCBhIHJpbmcnXG4gICAgICA6ICdEcmFnIGEgY2FyZCB0byBhIHJpbmcsIG9yIGNsaWNrIHRvIHNlbGVjdCc7XG5cbiAgICB0aGlzLnNldEhpbnQoXG4gICAgICAnU29ydCBlYWNoIGNhcmQgaW50byA8c3Ryb25nPlRvcGljPC9zdHJvbmc+IChpbm5lciksIDxzdHJvbmc+U3VtbWFyeTwvc3Ryb25nPiAobWlkZGxlKSwgb3IgPHN0cm9uZz5UaGVtZTwvc3Ryb25nPiAob3V0ZXIpLicsXG4gICAgICAnbmV1dHJhbCdcbiAgICApO1xuXG4gICAgdGhpcy5yZW5kZXJDYXJkcygpO1xuICAgIHRoaXMuc3luY1JpbmdDb3VudHMoZmFibGUpO1xuICAgIHRoaXMudXBkYXRlSG92ZXJlZFJpbmcobnVsbCwgZmFsc2UpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKCgpID0+IHRoaXMucmVuZGVyZXIudXBkYXRlQ29tcGFzc01ldHJpY3MoKSk7XG4gIH1cblxuICBwcml2YXRlIHNodWZmbGVDYXJkcyhjYXJkczogU3RhdGVtZW50Q2FyZFtdKTogU3RhdGVtZW50Q2FyZFtdIHtcbiAgICAvLyBEZXRlcm1pbmlzdGljLWZlZWxpbmcgaW50ZXJsZWF2ZWQgc2h1ZmZsZSBzbyBUb3BpYy9TdW1tYXJ5L1RoZW1lIGFyZW4ndCBpbiBmaXhlZCBvcmRlclxuICAgIGNvbnN0IGNvcHkgPSBbLi4uY2FyZHNdO1xuICAgIGZvciAobGV0IGkgPSBjb3B5Lmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGogPSAoaSAqIDcgKyB0aGlzLmN1cnJlbnRGYWJsZUluZGV4ICogMyArIDEpICUgKGkgKyAxKTtcbiAgICAgIFtjb3B5W2ldLCBjb3B5W2pdXSA9IFtjb3B5W2pdLCBjb3B5W2ldXTtcbiAgICB9XG4gICAgcmV0dXJuIGNvcHk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNSaW5nQ291bnRzKGZhYmxlOiBGYWJsZURhdGEpOiB2b2lkIHtcbiAgICBjb25zdCBjb3VudHM6IFJlY29yZDxSaW5nVHlwZSwgeyBwbGFjZWQ6IG51bWJlcjsgdG90YWw6IG51bWJlciB9PiA9IHtcbiAgICAgIHRvcGljOiB7IHBsYWNlZDogMCwgdG90YWw6IDAgfSxcbiAgICAgIHN1bW1hcnk6IHsgcGxhY2VkOiAwLCB0b3RhbDogMCB9LFxuICAgICAgdGhlbWU6IHsgcGxhY2VkOiAwLCB0b3RhbDogMCB9LFxuICAgIH07XG4gICAgZm9yIChjb25zdCBjIG9mIGZhYmxlLmNhcmRzKSB7XG4gICAgICBjb3VudHNbYy5yaW5nXS50b3RhbCArPSAxO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wbGFjZWRDYXJkcykge1xuICAgICAgY291bnRzW3AucmluZ10ucGxhY2VkICs9IDE7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyZXIuc2V0UmluZ0NvdW50cyhjb3VudHMpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDYXJkcygpOiB2b2lkIHtcbiAgICB0aGlzLmNhcmRzTGlzdC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGNhcmQgb2YgdGhpcy5yZW1haW5pbmdDYXJkcykge1xuICAgICAgY29uc3QgZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGVsLmNsYXNzTmFtZSA9ICdzdGF0ZW1lbnQtY2FyZCc7XG4gICAgICBlbC5kYXRhc2V0LmNhcmRJZCA9IGNhcmQuaWQ7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZENhcmRJZCA9PT0gY2FyZC5pZCkge1xuICAgICAgICBlbC5jbGFzc0xpc3QuYWRkKCdzZWxlY3RlZCcpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBncmlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBncmlwLmNsYXNzTmFtZSA9ICdjYXJkLWdyaXAnO1xuICAgICAgZ3JpcC5zZXRBdHRyaWJ1dGUoJ2FyaWEtaGlkZGVuJywgJ3RydWUnKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICAgIGdyaXAuYXBwZW5kQ2hpbGQoZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgdGV4dCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgdGV4dC5jbGFzc05hbWUgPSAnY2FyZC10ZXh0JztcbiAgICAgIHRleHQudGV4dENvbnRlbnQgPSBjYXJkLnRleHQ7XG5cbiAgICAgIGVsLmFwcGVuZENoaWxkKGdyaXApO1xuICAgICAgZWwuYXBwZW5kQ2hpbGQodGV4dCk7XG5cbiAgICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHRoaXMuaGFuZGxlQ2FyZFBvaW50ZXJEb3duKGUsIGNhcmQpKTtcbiAgICAgIHRoaXMuY2FyZHNMaXN0LmFwcGVuZENoaWxkKGVsKTtcbiAgICB9XG5cbiAgICAvLyBSZW5kZXIgcGxhY2VkIGNhcmRzIHN1bW1hcnkgYmVsb3dcbiAgICB0aGlzLnNvcnRlZExpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBwbGFjZWQgb2YgdGhpcy5wbGFjZWRDYXJkcykge1xuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gJ3NvcnRlZC1pdGVtJztcblxuICAgICAgY29uc3QgdGFnID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgdGFnLmNsYXNzTmFtZSA9IGByaW5nLXRhZyAke3BsYWNlZC5yaW5nfWA7XG4gICAgICB0YWcudGV4dENvbnRlbnQgPSBSSU5HX01FVEFbcGxhY2VkLnJpbmddLmxhYmVsO1xuXG4gICAgICBjb25zdCB0eHQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICB0eHQudGV4dENvbnRlbnQgPSBwbGFjZWQuY2FyZC50ZXh0O1xuXG4gICAgICByb3cuYXBwZW5kQ2hpbGQodGFnKTtcbiAgICAgIHJvdy5hcHBlbmRDaGlsZCh0eHQpO1xuICAgICAgdGhpcy5zb3J0ZWRMaXN0LmFwcGVuZENoaWxkKHJvdyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDYXJkUG9pbnRlckRvd24oZTogUG9pbnRlckV2ZW50LCBjYXJkOiBTdGF0ZW1lbnRDYXJkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5mYWJsZUNvbXBsZXRlKSByZXR1cm47XG4gICAgaWYgKGUuYnV0dG9uICE9PSAwICYmIGUucG9pbnRlclR5cGUgPT09ICdtb3VzZScpIHJldHVybjtcblxuICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlQaWNrdXAoKTtcblxuICAgIHRoaXMuZHJhZ1N0YXRlID0ge1xuICAgICAgY2FyZElkOiBjYXJkLmlkLFxuICAgICAgcG9pbnRlcklkOiBlLnBvaW50ZXJJZCxcbiAgICAgIHN0YXJ0WDogZS5jbGllbnRYLFxuICAgICAgc3RhcnRZOiBlLmNsaWVudFksXG4gICAgICBpc0RyYWdnaW5nOiBmYWxzZSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyTW92ZShlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZHJhZ1N0YXRlIHx8IGUucG9pbnRlcklkICE9PSB0aGlzLmRyYWdTdGF0ZS5wb2ludGVySWQpIHJldHVybjtcblxuICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGUuY2xpZW50WCAtIHRoaXMuZHJhZ1N0YXRlLnN0YXJ0WCwgZS5jbGllbnRZIC0gdGhpcy5kcmFnU3RhdGUuc3RhcnRZKTtcbiAgICBpZiAoIXRoaXMuZHJhZ1N0YXRlLmlzRHJhZ2dpbmcgJiYgZGlzdCA+IDcpIHtcbiAgICAgIHRoaXMuZHJhZ1N0YXRlLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgY29uc3QgY2FyZCA9IHRoaXMucmVtYWluaW5nQ2FyZHMuZmluZCgoYykgPT4gYy5pZCA9PT0gdGhpcy5kcmFnU3RhdGU/LmNhcmRJZCk7XG4gICAgICBpZiAoY2FyZCkge1xuICAgICAgICB0aGlzLmRyYWdHaG9zdC50ZXh0Q29udGVudCA9IGNhcmQudGV4dDtcbiAgICAgICAgdGhpcy5kcmFnR2hvc3Quc3R5bGUuZGlzcGxheSA9ICdibG9jayc7XG4gICAgICAgIGNvbnN0IHNyY0VsID0gdGhpcy5jYXJkc0xpc3QucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oXG4gICAgICAgICAgYFtkYXRhLWNhcmQtaWQ9XCIke2NhcmQuaWR9XCJdYFxuICAgICAgICApO1xuICAgICAgICBzcmNFbD8uY2xhc3NMaXN0LmFkZCgnZHJhZ2dpbmctc291cmNlJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZHJhZ1N0YXRlLmlzRHJhZ2dpbmcpIHtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LnN0eWxlLmxlZnQgPSBgJHtlLmNsaWVudFh9cHhgO1xuICAgICAgdGhpcy5kcmFnR2hvc3Quc3R5bGUudG9wID0gYCR7ZS5jbGllbnRZfXB4YDtcbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLnJlbmRlcmVyLmhpdFRlc3RSaW5nKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIHRoaXMudXBkYXRlSG92ZXJlZFJpbmcocmluZywgdHJ1ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyVXAoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdTdGF0ZSB8fCBlLnBvaW50ZXJJZCAhPT0gdGhpcy5kcmFnU3RhdGUucG9pbnRlcklkKSByZXR1cm47XG4gICAgY29uc3Qgc3RhdGUgPSB0aGlzLmRyYWdTdGF0ZTtcbiAgICB0aGlzLmRyYWdTdGF0ZSA9IG51bGw7XG5cbiAgICB0aGlzLmRyYWdHaG9zdC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgIGNvbnN0IHNyY0VsID0gdGhpcy5jYXJkc0xpc3QucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oXG4gICAgICBgW2RhdGEtY2FyZC1pZD1cIiR7c3RhdGUuY2FyZElkfVwiXWBcbiAgICApO1xuICAgIHNyY0VsPy5jbGFzc0xpc3QucmVtb3ZlKCdkcmFnZ2luZy1zb3VyY2UnKTtcblxuICAgIGlmIChzdGF0ZS5pc0RyYWdnaW5nKSB7XG4gICAgICBjb25zdCByaW5nID0gdGhpcy5yZW5kZXJlci5oaXRUZXN0UmluZyhlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICBpZiAocmluZykge1xuICAgICAgICB0aGlzLmF0dGVtcHRQbGFjZUNhcmQoc3RhdGUuY2FyZElkLCByaW5nLCBlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnVwZGF0ZUhvdmVyZWRSaW5nKG51bGwsIEJvb2xlYW4odGhpcy5zZWxlY3RlZENhcmRJZCkpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBUcmVhdCBhcyBhIGNyaXNwIHRhcC9jbGljayB0byBzZWxlY3RcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkQ2FyZElkID09PSBzdGF0ZS5jYXJkSWQpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZENhcmRJZCA9IG51bGw7XG4gICAgICAgIHRoaXMucmVuZGVyQ2FyZHMoKTtcbiAgICAgICAgdGhpcy51cGRhdGVIb3ZlcmVkUmluZyhudWxsLCBmYWxzZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNlbGVjdENhcmQoc3RhdGUuY2FyZElkKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdENhcmQoY2FyZElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkQ2FyZElkID0gY2FyZElkO1xuICAgIHRoaXMucmVuZGVyQ2FyZHMoKTtcbiAgICB0aGlzLnVwZGF0ZUhvdmVyZWRSaW5nKHRoaXMuaG92ZXJlZFJpbmcsIHRydWUpO1xuICAgIHRoaXMuc2V0SGludChcbiAgICAgICdDYXJkIHNlbGVjdGVkISBOb3cgdGFwIDxzdHJvbmc+VG9waWM8L3N0cm9uZz4sIDxzdHJvbmc+U3VtbWFyeTwvc3Ryb25nPiwgb3IgPHN0cm9uZz5UaGVtZTwvc3Ryb25nPiBvbiB0aGUgYnJhc3MgY29tcGFzcy4nLFxuICAgICAgJ25ldXRyYWwnXG4gICAgKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIb3ZlcmVkUmluZyhyaW5nOiBSaW5nVHlwZSB8IG51bGwsIGFjdGl2ZVNlbGVjdGlvbjogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmIChyaW5nICE9PSB0aGlzLmhvdmVyZWRSaW5nICYmIHJpbmcgIT09IG51bGwpIHtcbiAgICAgIHRoaXMuc291bmQucGxheUJyYXNzQ2xpY2soKTtcbiAgICB9XG4gICAgdGhpcy5ob3ZlcmVkUmluZyA9IHJpbmc7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRIb3ZlcmVkUmluZyhyaW5nLCBhY3RpdmVTZWxlY3Rpb24pO1xuICB9XG5cbiAgcHVibGljIGF0dGVtcHRQbGFjZUNhcmQoXG4gICAgY2FyZElkOiBzdHJpbmcsXG4gICAgcmluZzogUmluZ1R5cGUsXG4gICAgY2xpZW50WD86IG51bWJlcixcbiAgICBjbGllbnRZPzogbnVtYmVyXG4gICk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGNhcmRJZHggPSB0aGlzLnJlbWFpbmluZ0NhcmRzLmZpbmRJbmRleCgoYykgPT4gYy5pZCA9PT0gY2FyZElkKTtcbiAgICBpZiAoY2FyZElkeCA9PT0gLTEpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjYXJkID0gdGhpcy5yZW1haW5pbmdDYXJkc1tjYXJkSWR4XTtcbiAgICBjb25zdCBmYWJsZSA9IEZBQkxFU1t0aGlzLmN1cnJlbnRGYWJsZUluZGV4XTtcblxuICAgIHRoaXMuc2F2ZURhdGEudG90YWxBdHRlbXB0cyArPSAxO1xuXG4gICAgaWYgKGNhcmQucmluZyA9PT0gcmluZykge1xuICAgICAgLy8gQ29ycmVjdCBwbGFjZW1lbnQhXG4gICAgICB0aGlzLnJlbWFpbmluZ0NhcmRzLnNwbGljZShjYXJkSWR4LCAxKTtcbiAgICAgIHRoaXMucGxhY2VkQ2FyZHMucHVzaCh7IGNhcmQsIHJpbmcsIHBsYWNlZEF0OiBwZXJmb3JtYW5jZS5ub3coKSB9KTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDYXJkSWQgPSBudWxsO1xuXG4gICAgICBjb25zdCBoYWRNaXN0YWtlID0gdGhpcy5jYXJkTWlzdGFrZUlkcy5oYXMoY2FyZC5pZCk7XG4gICAgICBjb25zdCBwdHMgPSBoYWRNaXN0YWtlID8gMTAwIDogMTUwO1xuICAgICAgdGhpcy5zYXZlRGF0YS5zY29yZSArPSBwdHM7XG4gICAgICB0aGlzLnNhdmVEYXRhLmNvcnJlY3RQbGFjZW1lbnRzICs9IDE7XG4gICAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYCR7dGhpcy5zYXZlRGF0YS5zY29yZX1gO1xuXG4gICAgICB0aGlzLnNvdW5kLnBsYXlDb3JyZWN0KCk7XG4gICAgICB0aGlzLnJlbmRlcmVyLnRyaWdnZXJDb3JyZWN0RmVlZGJhY2socmluZywgY2xpZW50WCwgY2xpZW50WSk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE1KTtcblxuICAgICAgdGhpcy5zZXRIaW50KFxuICAgICAgICBgPHN0cm9uZz5XZWxsIGNhbGlicmF0ZWQhPC9zdHJvbmc+IFBsYWNlZCBpbiB0aGUgPHN0cm9uZz4ke1JJTkdfTUVUQVtyaW5nXS5sYWJlbH08L3N0cm9uZz4gcmluZyAoKyR7cHRzfSkuYCxcbiAgICAgICAgJ3N1Y2Nlc3MnXG4gICAgICApO1xuXG4gICAgICB0aGlzLnJlbmRlckNhcmRzKCk7XG4gICAgICB0aGlzLnN5bmNSaW5nQ291bnRzKGZhYmxlKTtcbiAgICAgIHRoaXMudXBkYXRlSG92ZXJlZFJpbmcobnVsbCwgZmFsc2UpO1xuXG4gICAgICBpZiAodGhpcy5yZW1haW5pbmdDYXJkcy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgdGhpcy5jb21wbGV0ZUN1cnJlbnRGYWJsZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5wZXJzaXN0UHJvZ3Jlc3MoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgbWlzdGFrZSBmZWVkYmFjayAmIHJlc2V0IHRvIHRyYXlcbiAgICB0aGlzLmNhcmRNaXN0YWtlSWRzLmFkZChjYXJkLmlkKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlXcm9uZygpO1xuICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlcldyb25nRmVlZGJhY2socmluZyk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LihbMTIsIDM1LCAxMl0pO1xuXG4gICAgY29uc3QgaGludFRleHQgPSBjYXJkLmhpbnRzW3JpbmddID8/IGdldEZhbGxiYWNrSGludChjYXJkLnJpbmcsIHJpbmcpO1xuICAgIHRoaXMuc2V0SGludChgPHN0cm9uZz5HZW50bGUgbnVkZ2U6PC9zdHJvbmc+ICR7aGludFRleHR9YCwgJ2Vycm9yJyk7XG5cbiAgICBjb25zdCBjYXJkRWwgPSB0aGlzLmNhcmRzTGlzdC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihgW2RhdGEtY2FyZC1pZD1cIiR7Y2FyZC5pZH1cIl1gKTtcbiAgICBpZiAoY2FyZEVsKSB7XG4gICAgICBjYXJkRWwuY2xhc3NMaXN0LnJlbW92ZSgnd29iYmxlJyk7XG4gICAgICB2b2lkIGNhcmRFbC5vZmZzZXRXaWR0aDtcbiAgICAgIGNhcmRFbC5jbGFzc0xpc3QuYWRkKCd3b2JibGUnKTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVDdXJyZW50RmFibGUoKTogdm9pZCB7XG4gICAgY29uc3QgZmFibGUgPSBGQUJMRVNbdGhpcy5jdXJyZW50RmFibGVJbmRleF07XG4gICAgdGhpcy5mYWJsZUNvbXBsZXRlID0gdHJ1ZTtcblxuICAgIGlmICghdGhpcy5zYXZlRGF0YS5jb21wbGV0ZWRGYWJsZUlkcy5pbmNsdWRlcyhmYWJsZS5pZCkpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuY29tcGxldGVkRmFibGVJZHMucHVzaChmYWJsZS5pZCk7XG4gICAgfVxuICAgIGNvbnN0IG5ld2x5RWFybmVkID0gIXRoaXMuc2F2ZURhdGEuZWFybmVkVHJpbmtldElkcy5pbmNsdWRlcyhmYWJsZS50cmlua2V0LmlkKTtcbiAgICBpZiAobmV3bHlFYXJuZWQpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuZWFybmVkVHJpbmtldElkcy5wdXNoKGZhYmxlLnRyaW5rZXQuaWQpO1xuICAgIH1cbiAgICBpZiAodGhpcy5jYXJkTWlzdGFrZUlkcy5zaXplID09PSAwKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLnBlcmZlY3RDYWxpYnJhdGlvbnMgKz0gMTtcbiAgICAgIHRoaXMuc2F2ZURhdGEuc2NvcmUgKz0gMTAwO1xuICAgICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IGAke3RoaXMuc2F2ZURhdGEuc2NvcmV9YDtcbiAgICB9XG5cbiAgICB0aGlzLnNvdW5kLnBsYXlGYW5mYXJlKCk7XG4gICAgdGhpcy5yZW5kZXJlci50cmlnZ2VyQ2FsaWJyYXRpb25QdWxzZSgpO1xuICAgIHRoaXMucmVmcmVzaFRyaW5rZXRTaGVsZihmYWJsZS50cmlua2V0LmlkKTtcbiAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuXG4gICAgdGhpcy5yZXdhcmRJbWcuc3JjID0gZmFibGUudHJpbmtldC5zcHJpdGVQYXRoO1xuICAgIHRoaXMucmV3YXJkSW1nLmFsdCA9IGZhYmxlLnRyaW5rZXQubmFtZTtcbiAgICB0aGlzLnJld2FyZE5hbWUudGV4dENvbnRlbnQgPSBmYWJsZS50cmlua2V0Lm5hbWU7XG4gICAgdGhpcy5yZXdhcmRTdWIudGV4dENvbnRlbnQgPSBgJHtmYWJsZS50cmlua2V0LnN1YnRpdGxlfSBcdTAwQjcgQWRkZWQgdG8geW91ciBTdHVkeSBTaGVsZmA7XG5cbiAgICBjb25zdCBpc0xhc3QgPSB0aGlzLmN1cnJlbnRGYWJsZUluZGV4ID49IEZBQkxFUy5sZW5ndGggLSAxO1xuICAgIHRoaXMuYnRuTmV4dEZhYmxlLnRleHRDb250ZW50ID0gaXNMYXN0ID8gJ1ZpZXcgRnVsbCBDb2xsZWN0aW9uIFx1MjE5MicgOiAnTmV4dCBGYWJsZSBcdTIxOTInO1xuICAgIHRoaXMuZmFibGVDb21wbGV0ZUNhcmQuY2xhc3NMaXN0LmFkZCgnb3BlbicpO1xuXG4gICAgdGhpcy5zZXRIaW50KFxuICAgICAgYDxzdHJvbmc+JHtmYWJsZS50aXRsZX08L3N0cm9uZz4gY2FsaWJyYXRlZCEgRWFybmVkIHRoZSA8c3Ryb25nPiR7ZmFibGUudHJpbmtldC5uYW1lfTwvc3Ryb25nPi5gLFxuICAgICAgJ3N1Y2Nlc3MnXG4gICAgKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIG5leHRGYWJsZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jdXJyZW50RmFibGVJbmRleCA8IEZBQkxFUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLmxvYWRGYWJsZSh0aGlzLmN1cnJlbnRGYWJsZUluZGV4ICsgMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2hvd0dyYW5kQ29tcGxldGlvbigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd0dyYW5kQ29tcGxldGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5mYWJsZUNvbXBsZXRlQ2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgdGhpcy5maW5hbFNjb3JlRWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLnNhdmVEYXRhLnNjb3JlfWA7XG4gICAgY29uc3QgYWNjID1cbiAgICAgIHRoaXMuc2F2ZURhdGEudG90YWxBdHRlbXB0cyA+IDBcbiAgICAgICAgPyBNYXRoLnJvdW5kKCh0aGlzLnNhdmVEYXRhLmNvcnJlY3RQbGFjZW1lbnRzIC8gdGhpcy5zYXZlRGF0YS50b3RhbEF0dGVtcHRzKSAqIDEwMClcbiAgICAgICAgOiAxMDA7XG4gICAgdGhpcy5maW5hbEFjY3VyYWN5RWwudGV4dENvbnRlbnQgPSBgJHthY2N9JWA7XG5cbiAgICB0aGlzLnNob3djYXNlR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGZhYmxlIG9mIEZBQkxFUykge1xuICAgICAgY29uc3QgaXRlbSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgaXRlbS5jbGFzc05hbWUgPSAnc2hvd2Nhc2UtaXRlbSc7XG4gICAgICBjb25zdCBpbWcgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdpbWcnKTtcbiAgICAgIGltZy5zcmMgPSBmYWJsZS50cmlua2V0LnNwcml0ZVBhdGg7XG4gICAgICBpbWcuYWx0ID0gZmFibGUudHJpbmtldC5uYW1lO1xuICAgICAgY29uc3QgbmFtZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIG5hbWUudGV4dENvbnRlbnQgPSBmYWJsZS50cmlua2V0Lm5hbWU7XG4gICAgICBpdGVtLmFwcGVuZENoaWxkKGltZyk7XG4gICAgICBpdGVtLmFwcGVuZENoaWxkKG5hbWUpO1xuICAgICAgdGhpcy5zaG93Y2FzZUdyaWQuYXBwZW5kQ2hpbGQoaXRlbSk7XG4gICAgfVxuXG4gICAgdGhpcy5jb21wbGV0ZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0SGludChodG1sOiBzdHJpbmcsIHRvbmU6ICduZXV0cmFsJyB8ICdlcnJvcicgfCAnc3VjY2VzcycpOiB2b2lkIHtcbiAgICB0aGlzLmhpbnRSaWJib24uaW5uZXJIVE1MID0gaHRtbDtcbiAgICB0aGlzLmhpbnRSaWJib24uY2xhc3NMaXN0LnJlbW92ZSgnaGludC1lcnJvcicsICdoaW50LXN1Y2Nlc3MnKTtcbiAgICBpZiAodG9uZSA9PT0gJ2Vycm9yJykgdGhpcy5oaW50UmliYm9uLmNsYXNzTGlzdC5hZGQoJ2hpbnQtZXJyb3InKTtcbiAgICBpZiAodG9uZSA9PT0gJ3N1Y2Nlc3MnKSB0aGlzLmhpbnRSaWJib24uY2xhc3NMaXN0LmFkZCgnaGludC1zdWNjZXNzJyk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TG9vcCgpOiB2b2lkIHtcbiAgICBjb25zdCB0aWNrID0gKHRzOiBudW1iZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5sYXN0RnJhbWVUcykgdGhpcy5sYXN0RnJhbWVUcyA9IHRzO1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLjAwMSwgKHRzIC0gdGhpcy5sYXN0RnJhbWVUcykgLyAxMDAwKSk7XG4gICAgICB0aGlzLmxhc3RGcmFtZVRzID0gdHM7XG5cbiAgICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5yZW5kZXJlci5zdGVwKGR0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKCk7XG4gICAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRpY2spO1xuICAgIH07XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfVxuXG4gIHB1YmxpYyBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgdGhpcy5yZW5kZXJlci5zdGVwKGR0KTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IG0gPSB0aGlzLnJlbmRlcmVyLmdldE1ldHJpY3MoKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zYXZlRGF0YS5zY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgZmFibGVJbmRleDogdGhpcy5jdXJyZW50RmFibGVJbmRleCxcbiAgICAgIGZhYmxlSWQ6IEZBQkxFU1t0aGlzLmN1cnJlbnRGYWJsZUluZGV4XT8uaWQgPz8gJycsXG4gICAgICBmYWJsZUNvbXBsZXRlOiB0aGlzLmZhYmxlQ29tcGxldGUsXG4gICAgICByZW1haW5pbmdDYXJkczogdGhpcy5yZW1haW5pbmdDYXJkcy5sZW5ndGgsXG4gICAgICBwbGFjZWRDb3VudDogdGhpcy5wbGFjZWRDYXJkcy5sZW5ndGgsXG4gICAgICBlYXJuZWRUcmlua2V0czogWy4uLnRoaXMuc2F2ZURhdGEuZWFybmVkVHJpbmtldElkc10sXG4gICAgICBzZWxlY3RlZENhcmRJZDogdGhpcy5zZWxlY3RlZENhcmRJZCxcbiAgICAgIG11dGVkOiB0aGlzLnNvdW5kLmlzTXV0ZWQoKSxcbiAgICAgIHBsYXllcjogeyB4OiBNYXRoLnJvdW5kKG0uY3gpLCB5OiBNYXRoLnJvdW5kKG0uY3kpIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IHRoaXMuc2F2ZURhdGEuc2NvcmUsXG4gICAgICAgIGxpdmVzOiAzLFxuICAgICAgICBmYWJsZUluZGV4OiAwLFxuICAgICAgICBmYWJsZUlkOiBGQUJMRVNbMF0uaWQsXG4gICAgICAgIGZhYmxlQ29tcGxldGU6IGZhbHNlLFxuICAgICAgICByZW1haW5pbmdDYXJkczogRkFCTEVTWzBdLmNhcmRzLmxlbmd0aCxcbiAgICAgICAgcGxhY2VkQ291bnQ6IDAsXG4gICAgICAgIGVhcm5lZFRyaW5rZXRzOiBbXSxcbiAgICAgICAgc2VsZWN0ZWRDYXJkSWQ6IG51bGwsXG4gICAgICAgIG11dGVkOiBmYWxzZSxcbiAgICAgICAgcGxheWVyOiB7IHg6IDg2MCwgeTogMzgwIH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB0aGlzLnNpbShzZWNvbmRzKSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydE5ld0dhbWU6ICgpID0+IHRoaXMuc3RhcnROZXdHYW1lKCksXG4gICAgICBwbGFjZUNhcmQ6IChjYXJkSWQ6IHN0cmluZywgcmluZzogUmluZ1R5cGUpID0+IHRoaXMuYXR0ZW1wdFBsYWNlQ2FyZChjYXJkSWQsIHJpbmcpLFxuICAgICAgbmV4dEZhYmxlOiAoKSA9PiB0aGlzLm5leHRGYWJsZSgpLFxuICAgIH07XG4gICAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxufVxuXG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsICgpID0+IHtcbiAgbmV3IFN0b3J5Ym9va0NvbXBhc3NHYW1lKCk7XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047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QU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLE9BQU87QUFBQSxZQUNMLFNBQVM7QUFBQSxZQUNULE9BQU87QUFBQSxVQUNUO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLE9BQU87QUFBQSxZQUNMLE9BQU87QUFBQSxZQUNQLE9BQU87QUFBQSxVQUNUO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLE9BQU87QUFBQSxZQUNMLE9BQU87QUFBQSxZQUNQLE9BQU87QUFBQSxVQUNUO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLElBQUk7QUFBQSxVQUNKLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLE9BQU87QUFBQSxZQUNMLE9BQU87QUFBQSxZQUNQLFNBQVM7QUFBQSxVQUNYO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osU0FBUztBQUFBLE1BQ1QsT0FBTztBQUFBLE1BQ1AsT0FDRTtBQUFBLE1BQ0YsU0FBUztBQUFBLFFBQ1AsSUFBSTtBQUFBLFFBQ0osTUFBTTtBQUFBLFFBQ04sVUFBVTtBQUFBLFFBQ1YsWUFBWTtBQUFBLE1BQ2Q7QUFBQSxNQUNBLE9BQU87QUFBQSxRQUNMO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixPQUFPO0FBQUEsWUFDTCxTQUFTO0FBQUEsWUFDVCxPQUFPO0FBQUEsVUFDVDtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixPQUFPO0FBQUEsWUFDTCxPQUFPO0FBQUEsWUFDUCxPQUFPO0FBQUEsVUFDVDtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixPQUFPO0FBQUEsWUFDTCxPQUFPO0FBQUEsWUFDUCxTQUFTO0FBQUEsVUFDWDtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxJQUFJO0FBQUEsVUFDSixNQUFNO0FBQUEsVUFDTixNQUFNO0FBQUEsVUFDTixPQUFPO0FBQUEsWUFDTCxPQUFPO0FBQUEsWUFDUCxPQUFPO0FBQUEsVUFDVDtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFNBQVM7QUFBQSxNQUNULE9BQU87QUFBQSxNQUNQLE9BQ0U7QUFBQSxNQUNGLFNBQVM7QUFBQSxRQUNQLElBQUk7QUFBQSxRQUNKLE1BQU07QUFBQSxRQUNOLFVBQVU7QUFBQSxRQUNWLFlBQVk7QUFBQSxNQUNkO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTDtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sT0FBTztBQUFBLFlBQ0wsU0FBUztBQUFBLFlBQ1QsT0FBTztBQUFBLFVBQ1Q7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sT0FBTztBQUFBLFlBQ0wsT0FBTztBQUFBLFlBQ1AsT0FBTztBQUFBLFVBQ1Q7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sT0FBTztBQUFBLFlBQ0wsT0FBTztBQUFBLFlBQ1AsT0FBTztBQUFBLFVBQ1Q7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsSUFBSTtBQUFBLFVBQ0osTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sT0FBTztBQUFBLFlBQ0wsT0FBTztBQUFBLFlBQ1AsU0FBUztBQUFBLFVBQ1g7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElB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QUFDOUIsVUFBSSxDQUFDLE9BQU8sS0FBTTtBQUNsQixZQUFNLElBQUksS0FBSyxTQUFTLFdBQVc7QUFDbkMsYUFBTyxLQUFLLFFBQVE7QUFBQSxRQUNsQixRQUFRLEtBQUs7QUFBQSxRQUNiLE9BQU8sS0FBSyxTQUFTO0FBQUEsUUFDckIsT0FBTztBQUFBLFFBQ1AsWUFBWSxLQUFLO0FBQUEsUUFDakIsU0FBUyxPQUFPLEtBQUssaUJBQWlCLEdBQUcsTUFBTTtBQUFBLFFBQy9DLGVBQWUsS0FBSztBQUFBLFFBQ3BCLGdCQUFnQixLQUFLLGVBQWU7QUFBQSxRQUNwQyxhQUFhLEtBQUssWUFBWTtBQUFBLFFBQzlCLGdCQUFnQixDQUFDLEdBQUcsS0FBSyxTQUFTLGdCQUFnQjtBQUFBLFFBQ2xELGdCQUFnQixLQUFLO0FBQUEsUUFDckIsT0FBTyxLQUFLLE1BQU0sUUFBUTtBQUFBLFFBQzFCLFFBQVEsRUFBRSxHQUFHLEtBQUssTUFBTSxFQUFFLEVBQUUsR0FBRyxHQUFHLEtBQUssTUFBTSxFQUFFLEVBQUUsRUFBRTtBQUFBLE1BQ3JEO0FBQUEsSUFDRjtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFlBQU0sU0FBcUI7QUFBQSxRQUN6QixPQUFPO0FBQUEsVUFDTCxRQUFRLEtBQUs7QUFBQSxVQUNiLE9BQU8sS0FBSyxTQUFTO0FBQUEsVUFDckIsT0FBTztBQUFBLFVBQ1AsWUFBWTtBQUFBLFVBQ1osU0FBUyxPQUFPLENBQUMsRUFBRTtBQUFBLFVBQ25CLGVBQWU7QUFBQSxVQUNmLGdCQUFnQixPQUFPLENBQUMsRUFBRSxNQUFNO0FBQUEsVUFDaEMsYUFBYTtBQUFBLFVBQ2IsZ0JBQWdCLENBQUM7QUFBQSxVQUNqQixnQkFBZ0I7QUFBQSxVQUNoQixPQUFPO0FBQUEsVUFDUCxRQUFRLEVBQUUsR0FBRyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQzNCO0FBQUEsUUFDQSxLQUFLLENBQUMsWUFBb0IsS0FBSyxJQUFJLE9BQU87QUFBQSxRQUMxQyxPQUFPLE1BQU07QUFDWCxlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsUUFBUSxNQUFNO0FBQ1osZUFBSyxTQUFTO0FBQUEsUUFDaEI7QUFBQSxRQUNBLGNBQWMsTUFBTSxLQUFLLGFBQWE7QUFBQSxRQUN0QyxXQUFXLENBQUMsUUFBZ0IsU0FBbUIsS0FBSyxpQkFBaUIsUUFBUSxJQUFJO0FBQUEsUUFDakYsV0FBVyxNQUFNLEtBQUssVUFBVTtBQUFBLE1BQ2xDO0FBQ0EsYUFBTyxPQUFPO0FBQ2QsV0FBSyxnQkFBZ0I7QUFBQSxJQUN2QjtBQUFBLEVBQ0Y7QUFFQSxTQUFPLGlCQUFpQixvQkFBb0IsTUFBTTtBQUNoRCxRQUFJLHFCQUFxQjtBQUFBLEVBQzNCLENBQUM7IiwKICAibmFtZXMiOiBbImN4IiwgImN5IiwgIm91dGVyUmFkaXVzIl0KfQo=
