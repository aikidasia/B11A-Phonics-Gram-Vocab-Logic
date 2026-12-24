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
    bgmVolume: 0.36,
    sfxVolume: 0.72,
    muteStorageKey: "rdr_muted_v1",
    defaultSfxMinGapMs: 40
  });
  var loaded = false;
  var bgmStarted = false;
  async function initAudioAssets() {
    if (loaded) return;
    loaded = true;
    await audio.load({
      bgm: "assets/audio/bgm_newsroom.mp3",
      page_flip: "assets/audio/page_flip.wav",
      stamp: "assets/audio/stamp.wav",
      chime: "assets/audio/chime.wav",
      ink_splash: "assets/audio/ink_splash.wav",
      tick: "assets/audio/tick.wav",
      zoom: "assets/audio/zoom.wav",
      shift_complete: "assets/audio/shift_complete.wav"
    });
  }
  function unlockAndStartBgm() {
    audio.unlock();
    void initAudioAssets().then(() => {
      if (!bgmStarted) {
        bgmStarted = true;
        audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 500 });
      }
    });
  }
  function playSfx(key, opts) {
    audio.playSfx(key, opts);
  }
  function toggleMute() {
    audio.toggleMute();
    return audio.isMuted();
  }
  function isAudioMuted() {
    return audio.isMuted();
  }

  // src/data/encyclopedia.ts
  var ENCYCLOPEDIA_PAGES = [
    {
      pageNumber: 14,
      sectionId: "oceans",
      sectionTitle: "Oceans & Deep-Sea Trenches",
      subheading: "Life Beneath the Sunlit Waves",
      tabColor: "#1d6b7a",
      accentLight: "#e3f2f5",
      illustrationSrc: "assets/illustrations/giant_squid.jpg",
      illustrationAlt: "Illustrated plate of a Giant Squid in deep ocean water",
      bodyParagraphs: [
        "Earth\u2019s oceans are layered by sunlight and pressure. Far below the waves, across the flat **abyssal plain**, sunlight disappears completely and temperatures hover near freezing.",
        "Many deep-sea hunters rely on **bioluminescence** to lure prey or signal mates in total darkness, while giant cephalopods patrol the cold trenches."
      ],
      caption: {
        id: "cap_giant_squid",
        figureCode: "Fig. 1.2",
        text: "A Giant Squid\u2019s eye can grow as wide as a dinner plate (10 inches across) to gather faint light in the deep ocean."
      },
      sidebarTitle: "Did You Know?",
      sidebarItems: [
        {
          id: "sb_mariana_depth",
          title: "Mariana Trench",
          text: "At nearly 36,000 feet deep, Mount Everest would fit inside with over a mile of water to spare."
        },
        {
          id: "sb_squid_hearts",
          title: "Three Hearts",
          text: "Squids pump blue, copper-rich blood through their bodies using three separate hearts."
        }
      ],
      diagram: {
        id: "diag_ocean_zones",
        title: "Ocean Depth Zones",
        svgType: "ocean_zones",
        hotspots: [
          { id: "diag_sunlight", label: "Sunlight Zone", value: "0\u2013200 m", xPct: 70, yPct: 16 },
          { id: "diag_twilight", label: "Twilight Zone", value: "200\u20131,000 m", xPct: 70, yPct: 39 },
          { id: "diag_midnight", label: "Midnight Zone", value: "1,000\u20134,000 m", xPct: 70, yPct: 63 },
          { id: "diag_trench", label: "Hadal Trench", value: "6,000\u201311,000 m", xPct: 70, yPct: 86 }
        ]
      }
    },
    {
      pageNumber: 28,
      sectionId: "volcanoes",
      sectionTitle: "Volcanoes & Tectonics",
      subheading: "Inside Earth\u2019s Restless Crust",
      tabColor: "#b84a2c",
      accentLight: "#fbeae4",
      illustrationSrc: "assets/illustrations/magma_volcano.jpg",
      illustrationAlt: "Illustrated plate of an erupting stratovolcano at twilight",
      bodyParagraphs: [
        "Volcanoes form where shifting **tectonic plates** pull apart or collide, letting superheated **magma** rise from deep underground chambers.",
        "As pressure builds inside a stratovolcano, trapped gases drive explosive eruptions of ash, pumice, and glowing rivers of lava."
      ],
      caption: {
        id: "cap_volcano",
        figureCode: "Fig. 2.4",
        text: "Ash plumes from a major stratovolcano eruption can shoot 12 miles high into the stratosphere within minutes."
      },
      sidebarTitle: "Did You Know?",
      sidebarItems: [
        {
          id: "sb_ring_of_fire",
          title: "Ring of Fire",
          text: "Over 75% of Earth\u2019s active volcanoes sit along the horseshoe-shaped rim of the Pacific Ocean."
        },
        {
          id: "sb_lava_temp",
          title: "Molten Heat",
          text: "Fresh basalt lava glows bright orange at temperatures reaching up to 2,200\xB0F."
        }
      ],
      diagram: {
        id: "diag_volcano_cross",
        title: "Stratovolcano Cross-Section",
        svgType: "volcano_cross",
        hotspots: [
          { id: "diag_crater", label: "Summit Crater", value: "Top Opening", xPct: 50, yPct: 18 },
          { id: "diag_side_vent", label: "Side Vent", value: "Branch Channel", xPct: 77, yPct: 47 },
          { id: "diag_conduit", label: "Main Vent", value: "Central Pipe", xPct: 26, yPct: 54 },
          { id: "diag_chamber", label: "Magma Chamber", value: "Molten Pool", xPct: 50, yPct: 84 }
        ]
      }
    },
    {
      pageNumber: 42,
      sectionId: "rainforest",
      sectionTitle: "Rainforest Canopy",
      subheading: "Sky-High Jungle Habitats",
      tabColor: "#2c6e49",
      accentLight: "#e4f4eb",
      illustrationSrc: "assets/illustrations/poison_dart_frog.jpg",
      illustrationAlt: "Illustrated plate of a blue poison dart frog on a bromeliad leaf",
      bodyParagraphs: [
        "A tropical rainforest is stacked like a green skyscraper. High on sunlit branches, each **epiphyte** collects rainwater in cup-shaped leaves without ever touching soil.",
        "While insects rely on leafy **camouflage** to vanish against bark, brightly colored frogs advertise their defenses in plain sight."
      ],
      caption: {
        id: "cap_dart_frog",
        figureCode: "Fig. 3.1",
        text: "Blue poison dart frogs carry their tadpoles up into water-filled bromeliad leaf pools high in the trees."
      },
      sidebarTitle: "Did You Know?",
      sidebarItems: [
        {
          id: "sb_rainforest_species",
          title: "Wildlife Haven",
          text: "Rainforests cover only 6% of Earth\u2019s land yet shelter more than half of all land animal species."
        },
        {
          id: "sb_rainfall",
          title: "Daily Downpour",
          text: "Many tropical rainforests receive over 100 inches of rainfall every single year."
        }
      ],
      diagram: {
        id: "diag_rainforest_layers",
        title: "Rainforest Canopy Layers",
        svgType: "rainforest_layers",
        hotspots: [
          { id: "diag_emergent", label: "Emergent Layer", value: "Up to 200 ft", xPct: 72, yPct: 16 },
          { id: "diag_canopy", label: "Canopy Layer", value: "60\u2013130 ft", xPct: 72, yPct: 40 },
          { id: "diag_understory", label: "Understory", value: "10\u201360 ft", xPct: 72, yPct: 65 },
          { id: "diag_forest_floor", label: "Forest Floor", value: "0\u201310 ft", xPct: 72, yPct: 87 }
        ]
      }
    },
    {
      pageNumber: 56,
      sectionId: "space",
      sectionTitle: "Space & Planets",
      subheading: "Ringed Giants of the Outer System",
      tabColor: "#3b4b8c",
      accentLight: "#e7ebf8",
      illustrationSrc: "assets/illustrations/saturn_rings.jpg",
      illustrationAlt: "Illustrated plate of Saturn with its icy rings and moons",
      bodyParagraphs: [
        "Beyond the rocky inner worlds, each colossal **gas giant** follows a wide **orbit** around the Sun, wrapped in swirling bands of hydrogen and helium clouds.",
        "Saturn stands out for its dazzling ring system\u2014thousands of narrow ringlets gliding smoothly around the planet\u2019s equator."
      ],
      caption: {
        id: "cap_saturn",
        figureCode: "Fig. 4.3",
        text: "Saturn\u2019s shimmering rings are made mostly of billions of chunks of water ice and rocky dust, from pebble-sized to house-sized."
      },
      sidebarTitle: "Did You Know?",
      sidebarItems: [
        {
          id: "sb_saturn_float",
          title: "Lighter Than Water",
          text: "Saturn is the only planet in our solar system less dense than liquid water."
        },
        {
          id: "sb_titan",
          title: "Methane Lakes",
          text: "Saturn\u2019s largest moon, Titan, hides rivers and lakes of liquid methane beneath a thick orange haze."
        }
      ],
      diagram: {
        id: "diag_solar_orbits",
        title: "Saturn Quick-Facts Diagram",
        svgType: "solar_orbits",
        hotspots: [
          { id: "diag_ring_span", label: "Ring Width", value: "175,000 miles", xPct: 50, yPct: 18 },
          { id: "diag_saturn_moons", label: "Confirmed Moons", value: "146 Moons", xPct: 78, yPct: 46 },
          { id: "diag_saturn_day", label: "Saturn Day", value: "10.7 Hours", xPct: 24, yPct: 52 },
          { id: "diag_saturn_year", label: "Saturn Year", value: "29.5 Earth Years", xPct: 52, yPct: 84 }
        ]
      }
    }
  ];
  var GLOSSARY_ENTRIES = [
    {
      id: "gloss_abyssal",
      term: "Abyssal Plain",
      pronunciation: "uh-BISS-ul playn",
      definition: "A vast, flat stretch of muddy seafloor found between 3,000 and 6,000 meters deep.",
      pageRef: 14
    },
    {
      id: "gloss_bioluminescence",
      term: "Bioluminescence",
      pronunciation: "by-oh-loo-muh-NESS-ents",
      definition: "Natural light produced and emitted by living organisms, such as deep-sea fish and fireflies.",
      pageRef: 14
    },
    {
      id: "gloss_camouflage",
      term: "Camouflage",
      pronunciation: "KAM-uh-flahzh",
      definition: "Colors or patterns that help an animal blend into its surroundings to hide from predators or prey.",
      pageRef: 42
    },
    {
      id: "gloss_epiphyte",
      term: "Epiphyte",
      pronunciation: "EP-uh-fyt",
      definition: "A plant that grows harmlessly on another plant, taking moisture and nutrients from the air and rain.",
      pageRef: 42
    },
    {
      id: "gloss_gas_giant",
      term: "Gas Giant",
      pronunciation: "gas JY-unt",
      definition: "A massive outer planet composed mainly of hydrogen and helium gases rather than solid rock.",
      pageRef: 56
    },
    {
      id: "gloss_magma",
      term: "Magma",
      pronunciation: "MAG-muh",
      definition: "Molten, superheated rock stored beneath Earth\u2019s crust before it erupts to the surface as lava.",
      pageRef: 28
    },
    {
      id: "gloss_orbit",
      term: "Orbit",
      pronunciation: "OR-bit",
      definition: "The curved, repeating path a planet, moon, or spacecraft follows around a larger body in space.",
      pageRef: 56
    },
    {
      id: "gloss_tectonic",
      term: "Tectonic Plates",
      pronunciation: "tek-TON-ik playts",
      definition: "Giant interlocking slabs of Earth\u2019s rocky crust that slowly drift and collide over the mantle.",
      pageRef: 28
    }
  ];
  var INDEX_ENTRIES = [
    { id: "idx_ash_plumes", topic: "Ash plumes, stratovolcano", pageNumber: 28, sectionId: "volcanoes" },
    { id: "idx_bromeliad", topic: "Bromeliad leaf pools", pageNumber: 42, sectionId: "rainforest" },
    { id: "idx_canopy_layers", topic: "Canopy layers, rainforest", pageNumber: 42, sectionId: "rainforest" },
    { id: "idx_trenches", topic: "Deep-Sea Trenches", pageNumber: 14, sectionId: "oceans" },
    { id: "idx_giant_squid", topic: "Giant Squid, eye size", pageNumber: 14, sectionId: "oceans" },
    { id: "idx_lava_temp", topic: "Lava temperatures", pageNumber: 28, sectionId: "volcanoes" },
    { id: "idx_mariana", topic: "Mariana Trench depth", pageNumber: 14, sectionId: "oceans" },
    { id: "idx_dart_frog", topic: "Poison dart frog", pageNumber: 42, sectionId: "rainforest" },
    { id: "idx_ring_of_fire", topic: "Ring of Fire", pageNumber: 28, sectionId: "volcanoes" },
    { id: "idx_saturn_rings", topic: "Saturn\u2019s Rings", pageNumber: 56, sectionId: "space" },
    { id: "idx_titan", topic: "Titan (moon of Saturn)", pageNumber: 56, sectionId: "space" },
    { id: "idx_volcano_vents", topic: "Volcano vents & craters", pageNumber: 28, sectionId: "volcanoes" }
  ];
  var FACT_QUERIES = [
    {
      id: "q_biolum",
      reporterName: "Maya \u2022 Science Desk",
      prompt: 'Quick! What does the bold term "bioluminescence" mean?',
      targetFeature: "glossary",
      targetAnswerId: "gloss_bioluminescence",
      fastToolLabel: "Glossary",
      marginTip: "Bold vocabulary word? Jump straight to the Glossary tab (\u{1F4D6}) instead of reading the whole chapter!",
      timeLimit: 28,
      pointsBase: 200
    },
    {
      id: "q_trenches_page",
      reporterName: "Leo \u2022 Copy Editor",
      prompt: "Page check! Which page in this encyclopedia covers Deep-Sea Trenches?",
      targetFeature: "index",
      targetAnswerId: "idx_trenches",
      fastToolLabel: "Index",
      marginTip: "Need an exact page number fast? Open the alphabetical Index tab (\u{1F50E}) and cite the matching entry!",
      timeLimit: 26,
      pointsBase: 200
    },
    {
      id: "q_midnight_depth",
      reporterName: "Priya \u2022 Graphics Desk",
      prompt: "Check the Ocean Depth Zones diagram: what is the labeled depth of the Midnight Zone?",
      targetFeature: "diagram",
      targetAnswerId: "diag_midnight",
      fastToolLabel: "Diagram (Oceans)",
      marginTip: 'Jump to the Oceans tab (\u{1F30A}) and click "Midnight Zone" on the diagram (or zoom in for a closer look!).',
      timeLimit: 28,
      pointsBase: 250
    },
    {
      id: "q_squid_eye",
      reporterName: "Devon \u2022 Photo Desk",
      prompt: "Verify the photo caption: how wide can a Giant Squid\u2019s eye grow?",
      targetFeature: "caption",
      targetAnswerId: "cap_giant_squid",
      fastToolLabel: "Caption (Oceans)",
      marginTip: "Photo details always live right under the picture! Open Oceans (\u{1F30A}) and click the Fig. 1.2 caption.",
      timeLimit: 26,
      pointsBase: 220
    },
    {
      id: "q_magma_def",
      reporterName: "Sam \u2022 Breaking News",
      prompt: 'Before we go to print\u2014what is the exact definition of "magma"?',
      targetFeature: "glossary",
      targetAnswerId: "gloss_magma",
      fastToolLabel: "Glossary",
      marginTip: 'Definition query! Click the Glossary tab (\u{1F4D6}) and find "Magma" alphabetically.',
      timeLimit: 24,
      pointsBase: 200
    },
    {
      id: "q_ring_of_fire",
      reporterName: "Elena \u2022 Fact Desk",
      prompt: 'Check the "Did You Know?" sidebar on Volcanoes: what percentage of active volcanoes sit in the Ring of Fire?',
      targetFeature: "sidebar",
      targetAnswerId: "sb_ring_of_fire",
      fastToolLabel: "Sidebar (Volcanoes)",
      marginTip: 'Look for the tinted "Did You Know?" sidebar box on the Volcanoes page (\u{1F30B})!',
      timeLimit: 26,
      pointsBase: 230
    },
    {
      id: "q_crater_part",
      reporterName: "Priya \u2022 Graphics Desk",
      prompt: 'In the Stratovolcano diagram, which labeled part is the "Top Opening"?',
      targetFeature: "diagram",
      targetAnswerId: "diag_crater",
      fastToolLabel: "Diagram (Volcanoes)",
      marginTip: "Head to Volcanoes (\u{1F30B}) and inspect the cross-section diagram labels!",
      timeLimit: 25,
      pointsBase: 250
    },
    {
      id: "q_dart_frog_cap",
      reporterName: "Devon \u2022 Photo Desk",
      prompt: "Photo caption check: where do blue poison dart frogs carry their tadpoles?",
      targetFeature: "caption",
      targetAnswerId: "cap_dart_frog",
      fastToolLabel: "Caption (Rainforest)",
      marginTip: "Flip straight to Rainforest (\u{1F438}) and click the photo caption under the frog illustration.",
      timeLimit: 25,
      pointsBase: 220
    },
    {
      id: "q_emergent_height",
      reporterName: "Maya \u2022 Science Desk",
      prompt: "Check the Rainforest Canopy Layers diagram: how tall does the Emergent Layer reach?",
      targetFeature: "diagram",
      targetAnswerId: "diag_emergent",
      fastToolLabel: "Diagram (Rainforest)",
      marginTip: "Open Rainforest (\u{1F438}) and click the top labeled band of the Canopy Layers diagram!",
      timeLimit: 25,
      pointsBase: 250
    },
    {
      id: "q_saturn_index",
      reporterName: "Leo \u2022 Copy Editor",
      prompt: "Deadline in seconds! Use the Index to cite which page covers Saturn\u2019s Rings.",
      targetFeature: "index",
      targetAnswerId: "idx_saturn_rings",
      fastToolLabel: "Index",
      marginTip: 'Jump to the Index tab (\u{1F50E}), scan down to "S", and cite Saturn\u2019s Rings!',
      timeLimit: 24,
      pointsBase: 210
    },
    {
      id: "q_saturn_float",
      reporterName: "Elena \u2022 Fact Desk",
      prompt: "Verify this sidebar trivia: which planet is less dense than liquid water?",
      targetFeature: "sidebar",
      targetAnswerId: "sb_saturn_float",
      fastToolLabel: "Sidebar (Space)",
      marginTip: 'Open Space (\u{1FA90}) and check the "Did You Know?" sidebar for the density fact!',
      timeLimit: 25,
      pointsBase: 230
    },
    {
      id: "q_saturn_day",
      reporterName: "Sam \u2022 Breaking News",
      prompt: "Last check! According to the Saturn diagram, how long is one Saturn Day?",
      targetFeature: "diagram",
      targetAnswerId: "diag_saturn_day",
      fastToolLabel: "Diagram (Space)",
      marginTip: 'Open Space (\u{1FA90}) and click the "Saturn Day" pin on the quick-facts diagram!',
      timeLimit: 24,
      pointsBase: 260
    }
  ];
  var SHIFT_QUERY_COUNT = 8;
  function getPageByNumber(pageNumber) {
    return ENCYCLOPEDIA_PAGES.find((p) => p.pageNumber === pageNumber) ?? ENCYCLOPEDIA_PAGES[0];
  }

  // src/diagrams.ts
  function renderSvgArtwork(type) {
    switch (type) {
      case "ocean_zones":
        return `
        <svg viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="oc1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#64c8df"/>
              <stop offset="100%" stop-color="#2c92b0"/>
            </linearGradient>
            <linearGradient id="oc2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#247391"/>
              <stop offset="100%" stop-color="#174c6b"/>
            </linearGradient>
            <linearGradient id="oc3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#123854"/>
              <stop offset="100%" stop-color="#0a2033"/>
            </linearGradient>
            <linearGradient id="oc4" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#071624"/>
              <stop offset="100%" stop-color="#030a12"/>
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="400" height="58" fill="url(#oc1)"/>
          <rect x="0" y="58" width="400" height="58" fill="url(#oc2)"/>
          <rect x="0" y="116" width="400" height="62" fill="url(#oc3)"/>
          <rect x="0" y="178" width="400" height="62" fill="url(#oc4)"/>
          <!-- Sun rays -->
          <polygon points="35,0 70,0 110,58 10,58" fill="rgba(255,250,210,0.22)"/>
          <!-- Seafloor & trench silhouette -->
          <path d="M0,178 L75,178 L115,232 L185,232 L215,178 L400,178 L400,240 L0,240 Z" fill="#2c241d" opacity="0.65"/>
          <!-- Dashed depth dividers -->
          <line x1="0" y1="58" x2="400" y2="58" stroke="#ffffff" stroke-dasharray="5 5" stroke-opacity="0.4"/>
          <line x1="0" y1="116" x2="400" y2="116" stroke="#ffffff" stroke-dasharray="5 5" stroke-opacity="0.35"/>
          <line x1="0" y1="178" x2="400" y2="178" stroke="#ffffff" stroke-dasharray="5 5" stroke-opacity="0.3"/>
          <!-- Tiny marine silhouettes -->
          <ellipse cx="62" cy="30" rx="14" ry="6" fill="#e9f8fc" opacity="0.85"/>
          <polygon points="46,30 37,24 37,36" fill="#e9f8fc" opacity="0.85"/>
          <circle cx="88" cy="88" r="10" fill="#8bd3e6" opacity="0.7"/>
          <path d="M80,96 Q84,108 82,112 M88,98 Q90,108 89,113 M95,96 Q98,107 96,111" stroke="#8bd3e6" stroke-width="2" fill="none" opacity="0.7"/>
          <circle cx="90" cy="148" r="3" fill="#ffd966"/>
          <ellipse cx="74" cy="150" rx="12" ry="7" fill="#4f8fa8" opacity="0.85"/>
          <path d="M135,205 L165,205" stroke="#62b6cb" stroke-width="2" stroke-dasharray="3 3"/>
        </svg>`;
      case "volcano_cross":
        return `
        <svg viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true">
          <rect x="0" y="0" width="400" height="240" fill="#f2e4ce"/>
          <!-- Sky & Ash cloud -->
          <rect x="0" y="0" width="400" height="165" fill="#d9e5ec"/>
          <circle cx="200" cy="24" r="24" fill="#7d7772" opacity="0.78"/>
          <circle cx="176" cy="28" r="18" fill="#8f8983" opacity="0.72"/>
          <circle cx="226" cy="26" r="19" fill="#6f6a66" opacity="0.75"/>
          <!-- Ground strata -->
          <rect x="0" y="165" width="400" height="35" fill="#9c7e5e"/>
          <rect x="0" y="200" width="400" height="40" fill="#6b523b"/>
          <!-- Volcano cone -->
          <polygon points="55,165 178,42 222,42 345,165" fill="#7a5c47" stroke="#4a3527" stroke-width="2"/>
          <polygon points="95,165 184,56 216,56 305,165" fill="#634836" opacity="0.55"/>
          <!-- Magma Chamber & Conduits -->
          <ellipse cx="200" cy="202" rx="68" ry="26" fill="#e85d22" stroke="#9e2a10" stroke-width="2"/>
          <path d="M188,195 L192,42 L208,42 L212,195 Z" fill="#f47b20"/>
          <!-- Side vent -->
          <path d="M206,122 L278,108 L282,116 L208,134 Z" fill="#f47b20"/>
          <!-- Crater glow -->
          <ellipse cx="200" cy="43" rx="18" ry="6" fill="#ffbe3b" stroke="#c0392b" stroke-width="2"/>
        </svg>`;
      case "rainforest_layers":
        return `
        <svg viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true">
          <rect x="0" y="0" width="400" height="60" fill="#d8eff7"/>
          <rect x="0" y="60" width="400" height="60" fill="#b7dfb8"/>
          <rect x="0" y="120" width="400" height="62" fill="#7cb885"/>
          <rect x="0" y="182" width="400" height="58" fill="#46734d"/>
          <rect x="0" y="218" width="400" height="22" fill="#4a3828"/>
          <!-- Emergent giant tree -->
          <rect x="92" y="34" width="16" height="186" fill="#5c4028"/>
          <ellipse cx="100" cy="34" rx="54" ry="22" fill="#2d7a47"/>
          <ellipse cx="75" cy="38" rx="30" ry="15" fill="#3a9458"/>
          <!-- Canopy layer trees -->
          <rect x="42" y="88" width="12" height="132" fill="#66472c"/>
          <rect x="150" y="92" width="13" height="128" fill="#66472c"/>
          <ellipse cx="52" cy="88" rx="44" ry="22" fill="#256b3d"/>
          <ellipse cx="154" cy="92" rx="48" ry="24" fill="#2c7a47"/>
          <!-- Understory shrubs -->
          <ellipse cx="64" cy="155" rx="34" ry="18" fill="#1e5932"/>
          <ellipse cx="136" cy="158" rx="38" ry="19" fill="#23663a"/>
          <!-- Dashed level lines -->
          <line x1="0" y1="60" x2="400" y2="60" stroke="#1b3a24" stroke-dasharray="4 4" stroke-opacity="0.35"/>
          <line x1="0" y1="120" x2="400" y2="120" stroke="#1b3a24" stroke-dasharray="4 4" stroke-opacity="0.35"/>
          <line x1="0" y1="182" x2="400" y2="182" stroke="#1b3a24" stroke-dasharray="4 4" stroke-opacity="0.35"/>
        </svg>`;
      case "solar_orbits":
        return `
        <svg viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true">
          <rect x="0" y="0" width="400" height="240" fill="#131c36"/>
          <!-- Stars -->
          <circle cx="38" cy="30" r="1.6" fill="#fff7d6"/>
          <circle cx="95" cy="54" r="1.2" fill="#fff"/>
          <circle cx="330" cy="36" r="1.8" fill="#ffe9a8"/>
          <circle cx="362" cy="175" r="1.5" fill="#fff"/>
          <circle cx="52" cy="195" r="1.4" fill="#d9e7ff"/>
          <circle cx="290" cy="205" r="1.2" fill="#fff"/>
          <!-- Orbit ellipse -->
          <ellipse cx="200" cy="122" rx="172" ry="72" fill="none" stroke="#6d83bd" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.55"/>
          <!-- Back ring -->
          <ellipse cx="200" cy="122" rx="112" ry="30" transform="rotate(-14 200 122)" fill="none" stroke="#d8b56c" stroke-width="14" opacity="0.85"/>
          <ellipse cx="200" cy="122" rx="98" ry="25" transform="rotate(-14 200 122)" fill="none" stroke="#f5dca0" stroke-width="4" opacity="0.9"/>
          <!-- Planet body -->
          <circle cx="200" cy="122" r="46" fill="#dfb672" stroke="#9e763a" stroke-width="2"/>
          <path d="M156,112 Q200,122 244,112" stroke="#c2954e" stroke-width="5" fill="none" opacity="0.7"/>
          <path d="M157,132 Q200,142 243,132" stroke="#b38440" stroke-width="4" fill="none" opacity="0.65"/>
          <!-- Titan moon -->
          <circle cx="322" cy="94" r="11" fill="#e8a448" stroke="#f7d38d" stroke-width="1.5"/>
        </svg>`;
    }
  }
  function buildDiagramHtml(page) {
    const pins = page.diagram.hotspots.map(
      (h) => `
      <button
        type="button"
        class="diagram-pin"
        data-fact-id="${h.id}"
        style="left:${h.xPct}%; top:${h.yPct}%;"
      >
        <span class="pin-label">${h.label}</span>
        <span class="pin-value">${h.value}</span>
      </button>`
    ).join("");
    return `
    <div class="diagram-viewport">
      ${renderSvgArtwork(page.diagram.svgType)}
      ${pins}
    </div>
  `;
  }

  // src/fxCanvas.ts
  var DeskFxCanvas = class {
    canvas;
    ctx;
    width = 1280;
    height = 720;
    dpr = 1;
    blots = [];
    particles = [];
    dust = [];
    urgentAlpha = 0;
    clockTime = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not initialize 2D FX canvas context");
      }
      this.ctx = ctx;
      this.resize();
      this.initDust();
    }
    initDust() {
      this.dust = [];
      for (let i = 0; i < 24; i++) {
        this.dust.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 1.2 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 10,
          vy: -4 - Math.random() * 8,
          alpha: 0.14 + Math.random() * 0.24
        });
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    clearBlots() {
      this.blots = [];
    }
    setUrgentPulse(intensity) {
      this.urgentAlpha = Math.max(0, Math.min(1, intensity));
    }
    /** Splash a dynamic ink blot onto one of the viewport corners/edges */
    addInkSplatter(stressRatio) {
      const cornerIdx = this.blots.length % 4;
      const marginX = Math.min(110, this.width * 0.12);
      const marginY = Math.min(95, this.height * 0.14);
      let x = marginX;
      let y = marginY;
      if (cornerIdx === 0) {
        x = 24 + Math.random() * marginX;
        y = 24 + Math.random() * marginY;
      } else if (cornerIdx === 1) {
        x = this.width - (24 + Math.random() * marginX);
        y = 24 + Math.random() * marginY;
      } else if (cornerIdx === 2) {
        x = 24 + Math.random() * marginX;
        y = this.height - (24 + Math.random() * marginY);
      } else {
        x = this.width - (24 + Math.random() * marginX);
        y = this.height - (24 + Math.random() * marginY);
      }
      const baseR = 26 + stressRatio * 28 + Math.random() * 14;
      const lobes = [];
      for (let i = 0; i < 12; i++) {
        lobes.push(0.68 + Math.random() * 0.62);
      }
      const droplets = [];
      for (let i = 0; i < 10; i++) {
        const ang = Math.random() * Math.PI * 2;
        const dist = baseR * (1.1 + Math.random() * 1.15);
        droplets.push({
          dx: Math.cos(ang) * dist,
          dy: Math.sin(ang) * dist,
          r: 2.5 + Math.random() * 6.5
        });
      }
      this.blots.push({
        x,
        y,
        baseR,
        seed: Math.random() * 100,
        age: 0,
        droplets,
        lobes
      });
      for (let i = 0; i < 16; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 65 + Math.random() * 170;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 3 + Math.random() * 5,
          color: i % 3 === 0 ? "#1b2038" : "#121216",
          life: 0,
          maxLife: 0.45 + Math.random() * 0.25,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 8
        });
      }
    }
    /** Celebratory editorial stamp burst on verified fact */
    spawnVerifiedBurst(clientX, clientY) {
      const cx = clientX ?? this.width * 0.5;
      const cy = clientY ?? this.height * 0.52;
      const colors = ["#1f7a4c", "#e0a73b", "#2b9348", "#f6d57a", "#1d6b7a"];
      for (let i = 0; i < 24; i++) {
        const ang = Math.PI * 2 * i / 24 + (Math.random() - 0.5) * 0.25;
        const spd = 85 + Math.random() * 190;
        this.particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 40,
          size: 4 + Math.random() * 5,
          color: colors[i % colors.length],
          life: 0,
          maxLife: 0.55 + Math.random() * 0.3,
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 10
        });
      }
    }
    update(dt) {
      this.clockTime += dt;
      for (const d of this.dust) {
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.y < -10) {
          d.y = this.height + 10;
          d.x = Math.random() * this.width;
        }
        if (d.x < -10) d.x = this.width + 10;
        if (d.x > this.width + 10) d.x = -10;
      }
      for (const b of this.blots) {
        b.age = Math.min(1, b.age + dt * 4.2);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        p.rot += p.vrot * dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
        }
      }
    }
    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      for (const d of this.dust) {
        ctx.fillStyle = `rgba(255, 240, 200, ${d.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (this.urgentAlpha > 0.01) {
        const pulse = 0.5 + 0.5 * Math.sin(this.clockTime * 10.5);
        const edgeAlpha = this.urgentAlpha * (0.18 + pulse * 0.24);
        const grad = ctx.createRadialGradient(
          this.width * 0.5,
          this.height * 0.5,
          Math.min(this.width, this.height) * 0.34,
          this.width * 0.5,
          this.height * 0.5,
          Math.max(this.width, this.height) * 0.72
        );
        grad.addColorStop(0, "rgba(200, 30, 20, 0)");
        grad.addColorStop(1, `rgba(205, 34, 24, ${edgeAlpha.toFixed(3)})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.width, this.height);
      }
      for (const b of this.blots) {
        const scale = 0.35 + 0.65 * Math.min(1, b.age);
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.scale(scale, scale);
        ctx.fillStyle = "rgba(18, 22, 34, 0.86)";
        ctx.beginPath();
        const count = b.lobes.length;
        for (let i = 0; i <= count; i++) {
          const idx = i % count;
          const ang = Math.PI * 2 * i / count;
          const r = b.baseR * b.lobes[idx];
          const px = Math.cos(ang) * r;
          const py = Math.sin(ang) * r;
          if (i === 0) {
            ctx.moveTo(px, py);
          } else {
            const prevAng = Math.PI * 2 * (i - 0.5) / count;
            const midR = b.baseR * 0.85;
            ctx.quadraticCurveTo(
              Math.cos(prevAng) * midR,
              Math.sin(prevAng) * midR,
              px,
              py
            );
          }
        }
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(120, 145, 200, 0.16)";
        ctx.beginPath();
        ctx.ellipse(-b.baseR * 0.22, -b.baseR * 0.24, b.baseR * 0.26, b.baseR * 0.14, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(18, 22, 34, 0.82)";
        for (const drop of b.droplets) {
          ctx.beginPath();
          ctx.arc(drop.dx, drop.dy, drop.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      for (const p of this.particles) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size * 0.72);
        ctx.restore();
      }
    }
  };

  // src/main.ts
  var fxCanvasEl = document.getElementById("fx-canvas");
  var hudBar = document.getElementById("hud-bar");
  var queryBanner = document.getElementById("query-banner");
  var deskStage = document.getElementById("desk-stage");
  var titleOverlay = document.getElementById("title-overlay");
  var gameoverOverlay = document.getElementById("gameover-overlay");
  var hudScore = document.getElementById("hud-score");
  var hudProgress = document.getElementById("hud-progress");
  var hudTimer = document.getElementById("hud-timer");
  var deadlineBox = document.getElementById("deadline-box");
  var deadlineFill = document.getElementById("deadline-fill");
  var hudStressPct = document.getElementById("hud-stress-pct");
  var stressFill = document.getElementById("stress-fill");
  var btnMute = document.getElementById("btn-mute");
  var queryReporter = document.getElementById("query-reporter");
  var queryPrompt = document.getElementById("query-prompt");
  var queryHintChip = document.getElementById("query-hint-chip");
  var stickyClueText = document.getElementById("sticky-clue-text");
  var pageLeft = document.getElementById("page-left");
  var pageRight = document.getElementById("page-right");
  var stampOverlay = document.getElementById("stamp-overlay");
  var stampBadge = document.getElementById("stamp-badge");
  var diagramModal = document.getElementById("diagram-modal");
  var modalDiagramTitle = document.getElementById("modal-diagram-title");
  var modalDiagramBody = document.getElementById("modal-diagram-body");
  var btnCloseModal = document.getElementById("btn-close-modal");
  var btnStart = document.getElementById("btn-start");
  var btnPlayAgain = document.getElementById("btn-play-again");
  var titleBestScore = document.getElementById("title-best-score");
  var gameoverStamp = document.getElementById("gameover-stamp");
  var gameoverTitle = document.getElementById("gameover-title");
  var gameoverSubtitle = document.getElementById("gameover-subtitle");
  var finalScoreEl = document.getElementById("final-score");
  var finalAccuracyEl = document.getElementById("final-accuracy");
  var finalVerifiedEl = document.getElementById("final-verified");
  var finalBestEl = document.getElementById("final-best");
  var bookTabs = Array.from(document.querySelectorAll(".book-tab"));
  var fx = new DeskFxCanvas(fxCanvasEl);
  var screen = "title";
  var paused = false;
  var score = 0;
  var highScore = 0;
  var stress = 0;
  var MAX_STRESS = 100;
  var currentView = "toc";
  var currentPageNum = 14;
  var shiftQueries = [];
  var queryIndex = 0;
  var timeLeft = 28;
  var tickAccum = 0;
  var correctCount = 0;
  var wrongCount = 0;
  var stampTimer = 0;
  var nextQueryDelay = 0;
  function activeQuery() {
    if (screen !== "playing") return null;
    return shiftQueries[queryIndex] ?? null;
  }
  function buildShiftQueue() {
    const intro = FACT_QUERIES.slice(0, 2);
    const rest = FACT_QUERIES.slice(2);
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }
    return [...intro, ...rest.slice(0, SHIFT_QUERY_COUNT - intro.length)];
  }
  function formatProseWithBoldTerms(text) {
    return text.replace(
      /\*\*([^*]+)\*\*/g,
      '<button type="button" class="bold-term-link" data-jump-glossary="true" title="Open Glossary">$1</button>'
    );
  }
  function showStamp(text, isWrong, duration = 0.85) {
    stampBadge.textContent = text;
    stampBadge.classList.toggle("wrong", isWrong);
    stampOverlay.classList.remove("hidden");
    stampTimer = duration;
  }
  function updateMuteIcon() {
    btnMute.textContent = isAudioMuted() ? "\u{1F507}" : "\u{1F50A}";
  }
  function updateHud() {
    const q = activeQuery();
    hudScore.textContent = String(score);
    const displayIdx = Math.min(queryIndex + 1, Math.max(1, shiftQueries.length));
    hudProgress.textContent = `${displayIdx} / ${Math.max(1, shiftQueries.length)}`;
    const maxT = q ? q.timeLimit : 28;
    const clampedTime = Math.max(0, timeLeft);
    hudTimer.textContent = `${clampedTime.toFixed(1)}s`;
    const pct = Math.max(0, Math.min(100, clampedTime / maxT * 100));
    deadlineFill.style.width = `${pct}%`;
    const isUrgent = screen === "playing" && clampedTime <= 7 && nextQueryDelay <= 0;
    deadlineBox.classList.toggle("urgent", isUrgent);
    fx.setUrgentPulse(isUrgent ? Math.min(1, (7.5 - clampedTime) / 6.5) : 0);
    const stressPct = Math.round(stress / MAX_STRESS * 100);
    hudStressPct.textContent = `${stressPct}%`;
    stressFill.style.width = `${stressPct}%`;
    if (q) {
      queryReporter.textContent = q.reporterName;
      queryPrompt.textContent = q.prompt;
      queryHintChip.textContent = q.fastToolLabel;
      stickyClueText.textContent = q.marginTip;
    }
  }
  function syncActiveTabs() {
    for (const tab of bookTabs) {
      const nav = tab.dataset.nav ?? "";
      const isActive = currentView === "toc" && nav === "toc" || currentView === "glossary" && nav === "glossary" || currentView === "index" && nav === "index" || currentView === "page" && nav === `page:${currentPageNum}`;
      tab.classList.toggle("active", isActive);
    }
  }
  function renderBookSpread() {
    syncActiveTabs();
    if (currentView === "toc") {
      renderTocSpread();
    } else if (currentView === "glossary") {
      renderGlossarySpread();
    } else if (currentView === "index") {
      renderIndexSpread();
    } else {
      renderSectionPageSpread(getPageByNumber(currentPageNum));
    }
  }
  function renderTocSpread() {
    const cards = ENCYCLOPEDIA_PAGES.map(
      (p) => `
      <button type="button" class="toc-card" data-nav-jump="page:${p.pageNumber}" style="border-left-color:${p.tabColor};">
        <div>
          <div class="toc-card-title">${p.sectionTitle}</div>
          <div class="toc-card-sub">${p.subheading}</div>
        </div>
        <span class="toc-page-badge">p. ${p.pageNumber}</span>
      </button>
    `
    ).join("");
    pageLeft.innerHTML = `
    <div class="page-running-head">
      <span>TABLE OF CONTENTS</span>
      <span class="mono">p. i</span>
    </div>
    <h2 class="page-heading">Chapters &amp; Headings</h2>
    <p class="page-subheading">Jump straight to any section by topic</p>
    ${cards}
  `;
    pageRight.innerHTML = `
    <div class="page-running-head">
      <span>QUICK REFERENCE TOOLS</span>
      <span class="mono">p. ii</span>
    </div>
    <h2 class="page-heading">Fastest Tools on the Desk</h2>
    <p class="prose-block">Top fact-checkers never read an encyclopedia from cover to cover under deadline. Pick the right text feature for each reporter wire:</p>
    <button type="button" class="toc-card" data-nav-jump="glossary" style="border-left-color:#8a5a19;">
      <div>
        <div class="toc-card-title">\u{1F4D6} Bold-Term Glossary</div>
        <div class="toc-card-sub">Alphabetical definitions of key vocabulary</div>
      </div>
      <span class="toc-page-badge">p. 70</span>
    </button>
    <button type="button" class="toc-card" data-nav-jump="index" style="border-left-color:#593b75;">
      <div>
        <div class="toc-card-title">\u{1F50E} Alphabetical Index</div>
        <div class="toc-card-sub">Exact page-number lookup for any topic</div>
      </div>
      <span class="toc-page-badge">p. 74</span>
    </button>
  `;
  }
  function renderSectionPageSpread(page) {
    const proseHtml = page.bodyParagraphs.map((p) => `<p class="prose-block">${formatProseWithBoldTerms(p)}</p>`).join("");
    pageLeft.innerHTML = `
    <div class="page-running-head" style="border-bottom-color:${page.tabColor};">
      <span style="color:${page.tabColor};">${page.sectionTitle}</span>
      <span class="mono">p. ${page.pageNumber}</span>
    </div>
    <h2 class="page-heading">${page.sectionTitle}</h2>
    <p class="page-subheading">${page.subheading}</p>
    ${proseHtml}
    <div class="photo-plate">
      <img src="${page.illustrationSrc}" alt="${page.illustrationAlt}" />
      <button type="button" class="caption-btn" data-fact-id="${page.caption.id}">
        <span class="caption-tag">CAPTION \u2022 ${page.caption.figureCode}</span>
        ${page.caption.text}
      </button>
    </div>
  `;
    const sidebarItemsHtml = page.sidebarItems.map(
      (item) => `
      <button type="button" class="sidebar-item-btn" data-fact-id="${item.id}">
        <strong>${item.title}:</strong> ${item.text}
      </button>
    `
    ).join("");
    pageRight.innerHTML = `
    <div class="page-running-head" style="border-bottom-color:${page.tabColor};">
      <span>DIAGRAMS &amp; SIDEBARS</span>
      <span class="mono">p. ${page.pageNumber + 1}</span>
    </div>
    <div class="diagram-card">
      <div class="diagram-top">
        <h3 class="diagram-title">\u{1F52C} ${page.diagram.title}</h3>
        <button type="button" class="zoom-btn" data-zoom-page="${page.pageNumber}">\u{1F50D} Zoom Diagram</button>
      </div>
      ${buildDiagramHtml(page)}
    </div>
    <div class="sidebar-box" style="background:${page.accentLight}; border-color:${page.tabColor};">
      <div class="sidebar-header">
        <span>\u2728 ${page.sidebarTitle} (Sidebar)</span>
        <span>Click fact to cite</span>
      </div>
      ${sidebarItemsHtml}
    </div>
  `;
  }
  function renderGlossarySpread() {
    const leftEntries = GLOSSARY_ENTRIES.slice(0, 4);
    const rightEntries = GLOSSARY_ENTRIES.slice(4);
    const renderCard = (g) => `
    <button type="button" class="glossary-card" data-fact-id="${g.id}">
      <div class="glossary-term-row">
        <span class="glossary-term">${g.term}</span>
        <span class="glossary-pron">${g.pronunciation} \u2022 p. ${g.pageRef}</span>
      </div>
      <div class="glossary-def">${g.definition}</div>
    </button>
  `;
    pageLeft.innerHTML = `
    <div class="page-running-head" style="border-bottom-color:#8a5a19;">
      <span style="color:#8a5a19;">GLOSSARY (A \u2013 E)</span>
      <span class="mono">p. 70</span>
    </div>
    <h2 class="page-heading">Glossary of Bold Terms</h2>
    <p class="page-subheading">Click a definition to cite it for the copy desk</p>
    ${leftEntries.map(renderCard).join("")}
  `;
    pageRight.innerHTML = `
    <div class="page-running-head" style="border-bottom-color:#8a5a19;">
      <span style="color:#8a5a19;">GLOSSARY (G \u2013 T)</span>
      <span class="mono">p. 71</span>
    </div>
    <h2 class="page-heading">Key Terms (Continued)</h2>
    <p class="page-subheading">Alphabetical reference</p>
    ${rightEntries.map(renderCard).join("")}
  `;
  }
  function renderIndexSpread() {
    const leftEntries = INDEX_ENTRIES.slice(0, 6);
    const rightEntries = INDEX_ENTRIES.slice(6);
    const q = activeQuery();
    const isIndexQuery = q?.targetFeature === "index";
    const renderRow = (entry) => `
    <div class="index-row">
      <button
        type="button"
        class="index-topic-btn"
        ${isIndexQuery ? `data-fact-id="${entry.id}"` : `data-nav-jump="page:${entry.pageNumber}"`}
      >
        <span>${entry.topic}</span>
        <span class="index-page-num">p. ${entry.pageNumber}</span>
      </button>
      <button type="button" class="index-jump-btn" data-nav-jump="page:${entry.pageNumber}" title="Flip to page ${entry.pageNumber}">Go \u2192</button>
    </div>
  `;
    pageLeft.innerHTML = `
    <div class="page-running-head" style="border-bottom-color:#593b75;">
      <span style="color:#593b75;">INDEX (A \u2013 M)</span>
      <span class="mono">p. 74</span>
    </div>
    <h2 class="page-heading">Alphabetical Index</h2>
    <p class="page-subheading">${isIndexQuery ? "Click a topic to cite its page number!" : "Click any topic to jump straight to that page"}</p>
    ${leftEntries.map(renderRow).join("")}
  `;
    pageRight.innerHTML = `
    <div class="page-running-head" style="border-bottom-color:#593b75;">
      <span style="color:#593b75;">INDEX (P \u2013 V)</span>
      <span class="mono">p. 75</span>
    </div>
    <h2 class="page-heading">Index (Continued)</h2>
    <p class="page-subheading">Quick page-number lookup</p>
    ${rightEntries.map(renderRow).join("")}
  `;
  }
  function openDiagramModal(pageNumber) {
    const page = getPageByNumber(pageNumber);
    modalDiagramTitle.textContent = `${page.diagram.title} (p. ${page.pageNumber + 1})`;
    modalDiagramBody.innerHTML = buildDiagramHtml(page);
    diagramModal.classList.remove("hidden");
    playSfx("zoom");
  }
  function closeDiagramModal() {
    diagramModal.classList.add("hidden");
  }
  function navigateTo(target, silent = false) {
    closeDiagramModal();
    if (target === "toc") {
      currentView = "toc";
    } else if (target === "glossary") {
      currentView = "glossary";
    } else if (target === "index") {
      currentView = "index";
    } else if (target.startsWith("page:")) {
      const num = Number(target.split(":")[1]);
      if (Number.isFinite(num)) {
        currentView = "page";
        currentPageNum = num;
      }
    }
    if (!silent) {
      playSfx("page_flip", { jitter: 0.08 });
    }
    renderBookSpread();
  }
  function advanceOrFinishShift() {
    queryIndex += 1;
    if (queryIndex >= shiftQueries.length) {
      finishShift(false);
      return;
    }
    const next = shiftQueries[queryIndex];
    timeLeft = next.timeLimit;
    tickAccum = 0;
    updateHud();
    if (currentView === "index") {
      renderIndexSpread();
    }
  }
  function submitFact(answerId, clientX, clientY) {
    const q = activeQuery();
    if (!q || nextQueryDelay > 0) return false;
    if (answerId === q.targetAnswerId) {
      correctCount += 1;
      const speedRatio = Math.max(0, Math.min(1, timeLeft / q.timeLimit));
      const speedBonus = Math.round(speedRatio * 150);
      const earned = q.pointsBase + speedBonus;
      score += earned;
      stress = Math.max(0, stress - 6);
      closeDiagramModal();
      playSfx("stamp");
      playSfx("chime");
      fx.spawnVerifiedBurst(clientX, clientY);
      showStamp(`VERIFIED! +${earned}`, false, 0.9);
      nextQueryDelay = 0.95;
      updateHud();
      return true;
    }
    wrongCount += 1;
    score = Math.max(0, score - 40);
    stress = Math.min(MAX_STRESS, stress + 25);
    playSfx("ink_splash", { jitter: 0.08 });
    fx.addInkSplatter(stress / MAX_STRESS);
    showStamp("WRONG FACT! -40", true, 0.75);
    updateHud();
    if (stress >= MAX_STRESS) {
      finishShift(true);
    }
    return false;
  }
  function handleMissedDeadline() {
    wrongCount += 1;
    score = Math.max(0, score - 60);
    stress = Math.min(MAX_STRESS, stress + 34);
    closeDiagramModal();
    playSfx("ink_splash");
    fx.addInkSplatter(stress / MAX_STRESS);
    showStamp("DEADLINE MISSED!", true, 0.95);
    updateHud();
    if (stress >= MAX_STRESS) {
      finishShift(true);
    } else {
      nextQueryDelay = 1;
    }
  }
  function finishShift(burnedOut) {
    screen = "gameover";
    closeDiagramModal();
    fx.setUrgentPulse(0);
    if (score > highScore) {
      highScore = score;
      void saveState("high_score", highScore);
    }
    const totalAttempts = correctCount + wrongCount;
    const accuracy = totalAttempts > 0 ? Math.round(correctCount / totalAttempts * 100) : 100;
    gameoverStamp.textContent = burnedOut ? "INK OVERLOAD!" : "PRESS READY!";
    gameoverStamp.classList.toggle("stressed", burnedOut);
    gameoverTitle.textContent = burnedOut ? "Press Deadline Blown!" : "Shift Complete!";
    gameoverSubtitle.textContent = burnedOut ? "Too many ink splatters hit the desk\u2014jump straight to the fastest text feature next shift!" : "Crisp fact-checking! The morning edition went to print right on time.";
    finalScoreEl.textContent = String(score);
    finalAccuracyEl.textContent = `${accuracy}%`;
    finalVerifiedEl.textContent = `${correctCount} / ${shiftQueries.length}`;
    finalBestEl.textContent = String(highScore);
    if (!burnedOut) {
      playSfx("shift_complete");
      fx.spawnVerifiedBurst();
    }
    gameoverOverlay.classList.remove("hidden");
    updateBestBadge();
  }
  function updateBestBadge() {
    if (highScore > 0) {
      titleBestScore.classList.remove("hidden");
      const span = titleBestScore.querySelector("span");
      if (span) span.textContent = String(highScore);
    }
  }
  function startShift() {
    unlockAndStartBgm();
    screen = "playing";
    paused = false;
    score = 0;
    stress = 0;
    correctCount = 0;
    wrongCount = 0;
    queryIndex = 0;
    nextQueryDelay = 0;
    stampTimer = 0;
    tickAccum = 0;
    shiftQueries = buildShiftQueue();
    timeLeft = shiftQueries[0].timeLimit;
    fx.clearBlots();
    fx.setUrgentPulse(0);
    closeDiagramModal();
    stampOverlay.classList.add("hidden");
    titleOverlay.classList.add("hidden");
    gameoverOverlay.classList.add("hidden");
    hudBar.classList.remove("hidden");
    queryBanner.classList.remove("hidden");
    deskStage.classList.remove("hidden");
    navigateTo("toc", true);
    playSfx("page_flip");
    updateHud();
  }
  function stepSimulation(dt) {
    const clampedDt = Math.min(0.1, Math.max(0, dt));
    fx.update(clampedDt);
    if (stampTimer > 0) {
      stampTimer -= clampedDt;
      if (stampTimer <= 0) {
        stampOverlay.classList.add("hidden");
      }
    }
    if (screen === "playing" && !paused) {
      if (nextQueryDelay > 0) {
        nextQueryDelay -= clampedDt;
        if (nextQueryDelay <= 0) {
          nextQueryDelay = 0;
          advanceOrFinishShift();
        }
      } else {
        timeLeft -= clampedDt;
        if (timeLeft <= 7 && timeLeft > 0) {
          const tickInterval = timeLeft <= 3 ? 0.35 : 0.65;
          tickAccum += clampedDt;
          if (tickAccum >= tickInterval) {
            tickAccum -= tickInterval;
            playSfx("tick", { volume: timeLeft <= 3 ? 0.9 : 0.6 });
          }
        }
        if (timeLeft <= 0) {
          timeLeft = 0;
          handleMissedDeadline();
        }
        updateHud();
      }
    }
    fx.render();
  }
  function handleInteractiveClick(e) {
    const target = e.target;
    if (!target) return;
    const zoomBtn = target.closest("[data-zoom-page]");
    if (zoomBtn) {
      openDiagramModal(Number(zoomBtn.dataset.zoomPage));
      return;
    }
    const boldJump = target.closest("[data-jump-glossary]");
    if (boldJump) {
      navigateTo("glossary");
      return;
    }
    const navJump = target.closest("[data-nav-jump]");
    if (navJump && navJump.dataset.navJump) {
      navigateTo(navJump.dataset.navJump);
      return;
    }
    const factBtn = target.closest("[data-fact-id]");
    if (factBtn && factBtn.dataset.factId) {
      submitFact(factBtn.dataset.factId, e.clientX, e.clientY);
    }
  }
  document.getElementById("book-spread")?.addEventListener("click", handleInteractiveClick);
  modalDiagramBody.addEventListener("click", handleInteractiveClick);
  for (const tab of bookTabs) {
    tab.addEventListener("click", () => {
      const nav = tab.dataset.nav;
      if (nav) navigateTo(nav);
    });
  }
  btnStart.addEventListener("click", startShift);
  btnPlayAgain.addEventListener("click", startShift);
  btnCloseModal.addEventListener("click", closeDiagramModal);
  diagramModal.addEventListener("click", (e) => {
    if (e.target === diagramModal) closeDiagramModal();
  });
  btnMute.addEventListener("click", () => {
    toggleMute();
    updateMuteIcon();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !diagramModal.classList.contains("hidden")) {
      closeDiagramModal();
      return;
    }
    if (screen !== "playing") {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        startShift();
      }
      return;
    }
    const k = e.key.toLowerCase();
    if (k === "t") navigateTo("toc");
    else if (k === "1") navigateTo("page:14");
    else if (k === "2") navigateTo("page:28");
    else if (k === "3") navigateTo("page:42");
    else if (k === "4") navigateTo("page:56");
    else if (k === "g") navigateTo("glossary");
    else if (k === "i") navigateTo("index");
  });
  window.addEventListener("resize", () => {
    fx.resize();
  });
  var gameHandle = {
    get state() {
      return {
        screen,
        score,
        highScore,
        lives: Math.max(0, Math.ceil((MAX_STRESS - stress) / 25)),
        stress,
        maxStress: MAX_STRESS,
        timeLeft: Number(timeLeft.toFixed(2)),
        queryIndex,
        totalQueries: shiftQueries.length,
        correctCount,
        wrongCount,
        currentView,
        currentPage: currentPageNum,
        activeQueryId: activeQuery()?.id ?? null,
        player: { x: currentPageNum, y: stress }
      };
    },
    sim(seconds) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        stepSimulation(dt);
      }
    },
    pause() {
      paused = true;
    },
    resume() {
      paused = false;
    },
    startShift,
    navigate(target) {
      navigateTo(target, true);
    },
    submitFact(answerId) {
      return submitFact(answerId);
    }
  };
  window.game = gameHandle;
  var lastFrameMs = performance.now();
  function loop(nowMs) {
    const dt = (nowMs - lastFrameMs) / 1e3;
    lastFrameMs = nowMs;
    stepSimulation(dt);
    requestAnimationFrame(loop);
  }
  void loadState("high_score", 0).then((saved) => {
    if (Number.isFinite(saved) && saved > 0) {
      highScore = saved;
      updateBestBadge();
    }
  });
  void initAudioAssets();
  updateMuteIcon();
  requestAnimationFrame(loop);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS9lbmN5Y2xvcGVkaWEudHMiLCAiLi4vc3JjL2RpYWdyYW1zLnRzIiwgIi4uL3NyYy9meENhbnZhcy50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICBiZ21Wb2x1bWU6IDAuMzYsXG4gIHNmeFZvbHVtZTogMC43MixcbiAgbXV0ZVN0b3JhZ2VLZXk6ICdyZHJfbXV0ZWRfdjEnLFxuICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxufSk7XG5cbmxldCBsb2FkZWQgPSBmYWxzZTtcbmxldCBiZ21TdGFydGVkID0gZmFsc2U7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBpbml0QXVkaW9Bc3NldHMoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChsb2FkZWQpIHJldHVybjtcbiAgbG9hZGVkID0gdHJ1ZTtcbiAgYXdhaXQgYXVkaW8ubG9hZCh7XG4gICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9uZXdzcm9vbS5tcDMnLFxuICAgIHBhZ2VfZmxpcDogJ2Fzc2V0cy9hdWRpby9wYWdlX2ZsaXAud2F2JyxcbiAgICBzdGFtcDogJ2Fzc2V0cy9hdWRpby9zdGFtcC53YXYnLFxuICAgIGNoaW1lOiAnYXNzZXRzL2F1ZGlvL2NoaW1lLndhdicsXG4gICAgaW5rX3NwbGFzaDogJ2Fzc2V0cy9hdWRpby9pbmtfc3BsYXNoLndhdicsXG4gICAgdGljazogJ2Fzc2V0cy9hdWRpby90aWNrLndhdicsXG4gICAgem9vbTogJ2Fzc2V0cy9hdWRpby96b29tLndhdicsXG4gICAgc2hpZnRfY29tcGxldGU6ICdhc3NldHMvYXVkaW8vc2hpZnRfY29tcGxldGUud2F2JyxcbiAgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIHZvaWQgaW5pdEF1ZGlvQXNzZXRzKCkudGhlbigoKSA9PiB7XG4gICAgaWYgKCFiZ21TdGFydGVkKSB7XG4gICAgICBiZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIGF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDUwMCB9KTtcbiAgICB9XG4gIH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGxheVNmeChcbiAga2V5OiAncGFnZV9mbGlwJyB8ICdzdGFtcCcgfCAnY2hpbWUnIHwgJ2lua19zcGxhc2gnIHwgJ3RpY2snIHwgJ3pvb20nIHwgJ3NoaWZ0X2NvbXBsZXRlJyxcbiAgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfVxuKTogdm9pZCB7XG4gIGF1ZGlvLnBsYXlTZngoa2V5LCBvcHRzKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gIGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgcmV0dXJuIGF1ZGlvLmlzTXV0ZWQoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzQXVkaW9NdXRlZCgpOiBib29sZWFuIHtcbiAgcmV0dXJuIGF1ZGlvLmlzTXV0ZWQoKTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7XG4gIEVuY3ljbG9wZWRpYVBhZ2UsXG4gIEZhY3RRdWVyeSxcbiAgR2xvc3NhcnlFbnRyeSxcbiAgSW5kZXhFbnRyeSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgRU5DWUNMT1BFRElBX1BBR0VTOiBFbmN5Y2xvcGVkaWFQYWdlW10gPSBbXG4gIHtcbiAgICBwYWdlTnVtYmVyOiAxNCxcbiAgICBzZWN0aW9uSWQ6ICdvY2VhbnMnLFxuICAgIHNlY3Rpb25UaXRsZTogJ09jZWFucyAmIERlZXAtU2VhIFRyZW5jaGVzJyxcbiAgICBzdWJoZWFkaW5nOiAnTGlmZSBCZW5lYXRoIHRoZSBTdW5saXQgV2F2ZXMnLFxuICAgIHRhYkNvbG9yOiAnIzFkNmI3YScsXG4gICAgYWNjZW50TGlnaHQ6ICcjZTNmMmY1JyxcbiAgICBpbGx1c3RyYXRpb25TcmM6ICdhc3NldHMvaWxsdXN0cmF0aW9ucy9naWFudF9zcXVpZC5qcGcnLFxuICAgIGlsbHVzdHJhdGlvbkFsdDogJ0lsbHVzdHJhdGVkIHBsYXRlIG9mIGEgR2lhbnQgU3F1aWQgaW4gZGVlcCBvY2VhbiB3YXRlcicsXG4gICAgYm9keVBhcmFncmFwaHM6IFtcbiAgICAgICdFYXJ0aFx1MjAxOXMgb2NlYW5zIGFyZSBsYXllcmVkIGJ5IHN1bmxpZ2h0IGFuZCBwcmVzc3VyZS4gRmFyIGJlbG93IHRoZSB3YXZlcywgYWNyb3NzIHRoZSBmbGF0ICoqYWJ5c3NhbCBwbGFpbioqLCBzdW5saWdodCBkaXNhcHBlYXJzIGNvbXBsZXRlbHkgYW5kIHRlbXBlcmF0dXJlcyBob3ZlciBuZWFyIGZyZWV6aW5nLicsXG4gICAgICAnTWFueSBkZWVwLXNlYSBodW50ZXJzIHJlbHkgb24gKipiaW9sdW1pbmVzY2VuY2UqKiB0byBsdXJlIHByZXkgb3Igc2lnbmFsIG1hdGVzIGluIHRvdGFsIGRhcmtuZXNzLCB3aGlsZSBnaWFudCBjZXBoYWxvcG9kcyBwYXRyb2wgdGhlIGNvbGQgdHJlbmNoZXMuJyxcbiAgICBdLFxuICAgIGNhcHRpb246IHtcbiAgICAgIGlkOiAnY2FwX2dpYW50X3NxdWlkJyxcbiAgICAgIGZpZ3VyZUNvZGU6ICdGaWcuIDEuMicsXG4gICAgICB0ZXh0OiAnQSBHaWFudCBTcXVpZFx1MjAxOXMgZXllIGNhbiBncm93IGFzIHdpZGUgYXMgYSBkaW5uZXIgcGxhdGUgKDEwIGluY2hlcyBhY3Jvc3MpIHRvIGdhdGhlciBmYWludCBsaWdodCBpbiB0aGUgZGVlcCBvY2Vhbi4nLFxuICAgIH0sXG4gICAgc2lkZWJhclRpdGxlOiAnRGlkIFlvdSBLbm93PycsXG4gICAgc2lkZWJhckl0ZW1zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2JfbWFyaWFuYV9kZXB0aCcsXG4gICAgICAgIHRpdGxlOiAnTWFyaWFuYSBUcmVuY2gnLFxuICAgICAgICB0ZXh0OiAnQXQgbmVhcmx5IDM2LDAwMCBmZWV0IGRlZXAsIE1vdW50IEV2ZXJlc3Qgd291bGQgZml0IGluc2lkZSB3aXRoIG92ZXIgYSBtaWxlIG9mIHdhdGVyIHRvIHNwYXJlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NiX3NxdWlkX2hlYXJ0cycsXG4gICAgICAgIHRpdGxlOiAnVGhyZWUgSGVhcnRzJyxcbiAgICAgICAgdGV4dDogJ1NxdWlkcyBwdW1wIGJsdWUsIGNvcHBlci1yaWNoIGJsb29kIHRocm91Z2ggdGhlaXIgYm9kaWVzIHVzaW5nIHRocmVlIHNlcGFyYXRlIGhlYXJ0cy4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGRpYWdyYW06IHtcbiAgICAgIGlkOiAnZGlhZ19vY2Vhbl96b25lcycsXG4gICAgICB0aXRsZTogJ09jZWFuIERlcHRoIFpvbmVzJyxcbiAgICAgIHN2Z1R5cGU6ICdvY2Vhbl96b25lcycsXG4gICAgICBob3RzcG90czogW1xuICAgICAgICB7IGlkOiAnZGlhZ19zdW5saWdodCcsIGxhYmVsOiAnU3VubGlnaHQgWm9uZScsIHZhbHVlOiAnMFx1MjAxMzIwMCBtJywgeFBjdDogNzAsIHlQY3Q6IDE2IH0sXG4gICAgICAgIHsgaWQ6ICdkaWFnX3R3aWxpZ2h0JywgbGFiZWw6ICdUd2lsaWdodCBab25lJywgdmFsdWU6ICcyMDBcdTIwMTMxLDAwMCBtJywgeFBjdDogNzAsIHlQY3Q6IDM5IH0sXG4gICAgICAgIHsgaWQ6ICdkaWFnX21pZG5pZ2h0JywgbGFiZWw6ICdNaWRuaWdodCBab25lJywgdmFsdWU6ICcxLDAwMFx1MjAxMzQsMDAwIG0nLCB4UGN0OiA3MCwgeVBjdDogNjMgfSxcbiAgICAgICAgeyBpZDogJ2RpYWdfdHJlbmNoJywgbGFiZWw6ICdIYWRhbCBUcmVuY2gnLCB2YWx1ZTogJzYsMDAwXHUyMDEzMTEsMDAwIG0nLCB4UGN0OiA3MCwgeVBjdDogODYgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIHBhZ2VOdW1iZXI6IDI4LFxuICAgIHNlY3Rpb25JZDogJ3ZvbGNhbm9lcycsXG4gICAgc2VjdGlvblRpdGxlOiAnVm9sY2Fub2VzICYgVGVjdG9uaWNzJyxcbiAgICBzdWJoZWFkaW5nOiAnSW5zaWRlIEVhcnRoXHUyMDE5cyBSZXN0bGVzcyBDcnVzdCcsXG4gICAgdGFiQ29sb3I6ICcjYjg0YTJjJyxcbiAgICBhY2NlbnRMaWdodDogJyNmYmVhZTQnLFxuICAgIGlsbHVzdHJhdGlvblNyYzogJ2Fzc2V0cy9pbGx1c3RyYXRpb25zL21hZ21hX3ZvbGNhbm8uanBnJyxcbiAgICBpbGx1c3RyYXRpb25BbHQ6ICdJbGx1c3RyYXRlZCBwbGF0ZSBvZiBhbiBlcnVwdGluZyBzdHJhdG92b2xjYW5vIGF0IHR3aWxpZ2h0JyxcbiAgICBib2R5UGFyYWdyYXBoczogW1xuICAgICAgJ1ZvbGNhbm9lcyBmb3JtIHdoZXJlIHNoaWZ0aW5nICoqdGVjdG9uaWMgcGxhdGVzKiogcHVsbCBhcGFydCBvciBjb2xsaWRlLCBsZXR0aW5nIHN1cGVyaGVhdGVkICoqbWFnbWEqKiByaXNlIGZyb20gZGVlcCB1bmRlcmdyb3VuZCBjaGFtYmVycy4nLFxuICAgICAgJ0FzIHByZXNzdXJlIGJ1aWxkcyBpbnNpZGUgYSBzdHJhdG92b2xjYW5vLCB0cmFwcGVkIGdhc2VzIGRyaXZlIGV4cGxvc2l2ZSBlcnVwdGlvbnMgb2YgYXNoLCBwdW1pY2UsIGFuZCBnbG93aW5nIHJpdmVycyBvZiBsYXZhLicsXG4gICAgXSxcbiAgICBjYXB0aW9uOiB7XG4gICAgICBpZDogJ2NhcF92b2xjYW5vJyxcbiAgICAgIGZpZ3VyZUNvZGU6ICdGaWcuIDIuNCcsXG4gICAgICB0ZXh0OiAnQXNoIHBsdW1lcyBmcm9tIGEgbWFqb3Igc3RyYXRvdm9sY2FubyBlcnVwdGlvbiBjYW4gc2hvb3QgMTIgbWlsZXMgaGlnaCBpbnRvIHRoZSBzdHJhdG9zcGhlcmUgd2l0aGluIG1pbnV0ZXMuJyxcbiAgICB9LFxuICAgIHNpZGViYXJUaXRsZTogJ0RpZCBZb3UgS25vdz8nLFxuICAgIHNpZGViYXJJdGVtczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3NiX3Jpbmdfb2ZfZmlyZScsXG4gICAgICAgIHRpdGxlOiAnUmluZyBvZiBGaXJlJyxcbiAgICAgICAgdGV4dDogJ092ZXIgNzUlIG9mIEVhcnRoXHUyMDE5cyBhY3RpdmUgdm9sY2Fub2VzIHNpdCBhbG9uZyB0aGUgaG9yc2VzaG9lLXNoYXBlZCByaW0gb2YgdGhlIFBhY2lmaWMgT2NlYW4uJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2JfbGF2YV90ZW1wJyxcbiAgICAgICAgdGl0bGU6ICdNb2x0ZW4gSGVhdCcsXG4gICAgICAgIHRleHQ6ICdGcmVzaCBiYXNhbHQgbGF2YSBnbG93cyBicmlnaHQgb3JhbmdlIGF0IHRlbXBlcmF0dXJlcyByZWFjaGluZyB1cCB0byAyLDIwMFx1MDBCMEYuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBkaWFncmFtOiB7XG4gICAgICBpZDogJ2RpYWdfdm9sY2Fub19jcm9zcycsXG4gICAgICB0aXRsZTogJ1N0cmF0b3ZvbGNhbm8gQ3Jvc3MtU2VjdGlvbicsXG4gICAgICBzdmdUeXBlOiAndm9sY2Fub19jcm9zcycsXG4gICAgICBob3RzcG90czogW1xuICAgICAgICB7IGlkOiAnZGlhZ19jcmF0ZXInLCBsYWJlbDogJ1N1bW1pdCBDcmF0ZXInLCB2YWx1ZTogJ1RvcCBPcGVuaW5nJywgeFBjdDogNTAsIHlQY3Q6IDE4IH0sXG4gICAgICAgIHsgaWQ6ICdkaWFnX3NpZGVfdmVudCcsIGxhYmVsOiAnU2lkZSBWZW50JywgdmFsdWU6ICdCcmFuY2ggQ2hhbm5lbCcsIHhQY3Q6IDc3LCB5UGN0OiA0NyB9LFxuICAgICAgICB7IGlkOiAnZGlhZ19jb25kdWl0JywgbGFiZWw6ICdNYWluIFZlbnQnLCB2YWx1ZTogJ0NlbnRyYWwgUGlwZScsIHhQY3Q6IDI2LCB5UGN0OiA1NCB9LFxuICAgICAgICB7IGlkOiAnZGlhZ19jaGFtYmVyJywgbGFiZWw6ICdNYWdtYSBDaGFtYmVyJywgdmFsdWU6ICdNb2x0ZW4gUG9vbCcsIHhQY3Q6IDUwLCB5UGN0OiA4NCB9LFxuICAgICAgXSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgcGFnZU51bWJlcjogNDIsXG4gICAgc2VjdGlvbklkOiAncmFpbmZvcmVzdCcsXG4gICAgc2VjdGlvblRpdGxlOiAnUmFpbmZvcmVzdCBDYW5vcHknLFxuICAgIHN1YmhlYWRpbmc6ICdTa3ktSGlnaCBKdW5nbGUgSGFiaXRhdHMnLFxuICAgIHRhYkNvbG9yOiAnIzJjNmU0OScsXG4gICAgYWNjZW50TGlnaHQ6ICcjZTRmNGViJyxcbiAgICBpbGx1c3RyYXRpb25TcmM6ICdhc3NldHMvaWxsdXN0cmF0aW9ucy9wb2lzb25fZGFydF9mcm9nLmpwZycsXG4gICAgaWxsdXN0cmF0aW9uQWx0OiAnSWxsdXN0cmF0ZWQgcGxhdGUgb2YgYSBibHVlIHBvaXNvbiBkYXJ0IGZyb2cgb24gYSBicm9tZWxpYWQgbGVhZicsXG4gICAgYm9keVBhcmFncmFwaHM6IFtcbiAgICAgICdBIHRyb3BpY2FsIHJhaW5mb3Jlc3QgaXMgc3RhY2tlZCBsaWtlIGEgZ3JlZW4gc2t5c2NyYXBlci4gSGlnaCBvbiBzdW5saXQgYnJhbmNoZXMsIGVhY2ggKiplcGlwaHl0ZSoqIGNvbGxlY3RzIHJhaW53YXRlciBpbiBjdXAtc2hhcGVkIGxlYXZlcyB3aXRob3V0IGV2ZXIgdG91Y2hpbmcgc29pbC4nLFxuICAgICAgJ1doaWxlIGluc2VjdHMgcmVseSBvbiBsZWFmeSAqKmNhbW91ZmxhZ2UqKiB0byB2YW5pc2ggYWdhaW5zdCBiYXJrLCBicmlnaHRseSBjb2xvcmVkIGZyb2dzIGFkdmVydGlzZSB0aGVpciBkZWZlbnNlcyBpbiBwbGFpbiBzaWdodC4nLFxuICAgIF0sXG4gICAgY2FwdGlvbjoge1xuICAgICAgaWQ6ICdjYXBfZGFydF9mcm9nJyxcbiAgICAgIGZpZ3VyZUNvZGU6ICdGaWcuIDMuMScsXG4gICAgICB0ZXh0OiAnQmx1ZSBwb2lzb24gZGFydCBmcm9ncyBjYXJyeSB0aGVpciB0YWRwb2xlcyB1cCBpbnRvIHdhdGVyLWZpbGxlZCBicm9tZWxpYWQgbGVhZiBwb29scyBoaWdoIGluIHRoZSB0cmVlcy4nLFxuICAgIH0sXG4gICAgc2lkZWJhclRpdGxlOiAnRGlkIFlvdSBLbm93PycsXG4gICAgc2lkZWJhckl0ZW1zOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2JfcmFpbmZvcmVzdF9zcGVjaWVzJyxcbiAgICAgICAgdGl0bGU6ICdXaWxkbGlmZSBIYXZlbicsXG4gICAgICAgIHRleHQ6ICdSYWluZm9yZXN0cyBjb3ZlciBvbmx5IDYlIG9mIEVhcnRoXHUyMDE5cyBsYW5kIHlldCBzaGVsdGVyIG1vcmUgdGhhbiBoYWxmIG9mIGFsbCBsYW5kIGFuaW1hbCBzcGVjaWVzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NiX3JhaW5mYWxsJyxcbiAgICAgICAgdGl0bGU6ICdEYWlseSBEb3ducG91cicsXG4gICAgICAgIHRleHQ6ICdNYW55IHRyb3BpY2FsIHJhaW5mb3Jlc3RzIHJlY2VpdmUgb3ZlciAxMDAgaW5jaGVzIG9mIHJhaW5mYWxsIGV2ZXJ5IHNpbmdsZSB5ZWFyLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZGlhZ3JhbToge1xuICAgICAgaWQ6ICdkaWFnX3JhaW5mb3Jlc3RfbGF5ZXJzJyxcbiAgICAgIHRpdGxlOiAnUmFpbmZvcmVzdCBDYW5vcHkgTGF5ZXJzJyxcbiAgICAgIHN2Z1R5cGU6ICdyYWluZm9yZXN0X2xheWVycycsXG4gICAgICBob3RzcG90czogW1xuICAgICAgICB7IGlkOiAnZGlhZ19lbWVyZ2VudCcsIGxhYmVsOiAnRW1lcmdlbnQgTGF5ZXInLCB2YWx1ZTogJ1VwIHRvIDIwMCBmdCcsIHhQY3Q6IDcyLCB5UGN0OiAxNiB9LFxuICAgICAgICB7IGlkOiAnZGlhZ19jYW5vcHknLCBsYWJlbDogJ0Nhbm9weSBMYXllcicsIHZhbHVlOiAnNjBcdTIwMTMxMzAgZnQnLCB4UGN0OiA3MiwgeVBjdDogNDAgfSxcbiAgICAgICAgeyBpZDogJ2RpYWdfdW5kZXJzdG9yeScsIGxhYmVsOiAnVW5kZXJzdG9yeScsIHZhbHVlOiAnMTBcdTIwMTM2MCBmdCcsIHhQY3Q6IDcyLCB5UGN0OiA2NSB9LFxuICAgICAgICB7IGlkOiAnZGlhZ19mb3Jlc3RfZmxvb3InLCBsYWJlbDogJ0ZvcmVzdCBGbG9vcicsIHZhbHVlOiAnMFx1MjAxMzEwIGZ0JywgeFBjdDogNzIsIHlQY3Q6IDg3IH0sXG4gICAgICBdLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBwYWdlTnVtYmVyOiA1NixcbiAgICBzZWN0aW9uSWQ6ICdzcGFjZScsXG4gICAgc2VjdGlvblRpdGxlOiAnU3BhY2UgJiBQbGFuZXRzJyxcbiAgICBzdWJoZWFkaW5nOiAnUmluZ2VkIEdpYW50cyBvZiB0aGUgT3V0ZXIgU3lzdGVtJyxcbiAgICB0YWJDb2xvcjogJyMzYjRiOGMnLFxuICAgIGFjY2VudExpZ2h0OiAnI2U3ZWJmOCcsXG4gICAgaWxsdXN0cmF0aW9uU3JjOiAnYXNzZXRzL2lsbHVzdHJhdGlvbnMvc2F0dXJuX3JpbmdzLmpwZycsXG4gICAgaWxsdXN0cmF0aW9uQWx0OiAnSWxsdXN0cmF0ZWQgcGxhdGUgb2YgU2F0dXJuIHdpdGggaXRzIGljeSByaW5ncyBhbmQgbW9vbnMnLFxuICAgIGJvZHlQYXJhZ3JhcGhzOiBbXG4gICAgICAnQmV5b25kIHRoZSByb2NreSBpbm5lciB3b3JsZHMsIGVhY2ggY29sb3NzYWwgKipnYXMgZ2lhbnQqKiBmb2xsb3dzIGEgd2lkZSAqKm9yYml0KiogYXJvdW5kIHRoZSBTdW4sIHdyYXBwZWQgaW4gc3dpcmxpbmcgYmFuZHMgb2YgaHlkcm9nZW4gYW5kIGhlbGl1bSBjbG91ZHMuJyxcbiAgICAgICdTYXR1cm4gc3RhbmRzIG91dCBmb3IgaXRzIGRhenpsaW5nIHJpbmcgc3lzdGVtXHUyMDE0dGhvdXNhbmRzIG9mIG5hcnJvdyByaW5nbGV0cyBnbGlkaW5nIHNtb290aGx5IGFyb3VuZCB0aGUgcGxhbmV0XHUyMDE5cyBlcXVhdG9yLicsXG4gICAgXSxcbiAgICBjYXB0aW9uOiB7XG4gICAgICBpZDogJ2NhcF9zYXR1cm4nLFxuICAgICAgZmlndXJlQ29kZTogJ0ZpZy4gNC4zJyxcbiAgICAgIHRleHQ6ICdTYXR1cm5cdTIwMTlzIHNoaW1tZXJpbmcgcmluZ3MgYXJlIG1hZGUgbW9zdGx5IG9mIGJpbGxpb25zIG9mIGNodW5rcyBvZiB3YXRlciBpY2UgYW5kIHJvY2t5IGR1c3QsIGZyb20gcGViYmxlLXNpemVkIHRvIGhvdXNlLXNpemVkLicsXG4gICAgfSxcbiAgICBzaWRlYmFyVGl0bGU6ICdEaWQgWW91IEtub3c/JyxcbiAgICBzaWRlYmFySXRlbXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzYl9zYXR1cm5fZmxvYXQnLFxuICAgICAgICB0aXRsZTogJ0xpZ2h0ZXIgVGhhbiBXYXRlcicsXG4gICAgICAgIHRleHQ6ICdTYXR1cm4gaXMgdGhlIG9ubHkgcGxhbmV0IGluIG91ciBzb2xhciBzeXN0ZW0gbGVzcyBkZW5zZSB0aGFuIGxpcXVpZCB3YXRlci4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzYl90aXRhbicsXG4gICAgICAgIHRpdGxlOiAnTWV0aGFuZSBMYWtlcycsXG4gICAgICAgIHRleHQ6ICdTYXR1cm5cdTIwMTlzIGxhcmdlc3QgbW9vbiwgVGl0YW4sIGhpZGVzIHJpdmVycyBhbmQgbGFrZXMgb2YgbGlxdWlkIG1ldGhhbmUgYmVuZWF0aCBhIHRoaWNrIG9yYW5nZSBoYXplLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgZGlhZ3JhbToge1xuICAgICAgaWQ6ICdkaWFnX3NvbGFyX29yYml0cycsXG4gICAgICB0aXRsZTogJ1NhdHVybiBRdWljay1GYWN0cyBEaWFncmFtJyxcbiAgICAgIHN2Z1R5cGU6ICdzb2xhcl9vcmJpdHMnLFxuICAgICAgaG90c3BvdHM6IFtcbiAgICAgICAgeyBpZDogJ2RpYWdfcmluZ19zcGFuJywgbGFiZWw6ICdSaW5nIFdpZHRoJywgdmFsdWU6ICcxNzUsMDAwIG1pbGVzJywgeFBjdDogNTAsIHlQY3Q6IDE4IH0sXG4gICAgICAgIHsgaWQ6ICdkaWFnX3NhdHVybl9tb29ucycsIGxhYmVsOiAnQ29uZmlybWVkIE1vb25zJywgdmFsdWU6ICcxNDYgTW9vbnMnLCB4UGN0OiA3OCwgeVBjdDogNDYgfSxcbiAgICAgICAgeyBpZDogJ2RpYWdfc2F0dXJuX2RheScsIGxhYmVsOiAnU2F0dXJuIERheScsIHZhbHVlOiAnMTAuNyBIb3VycycsIHhQY3Q6IDI0LCB5UGN0OiA1MiB9LFxuICAgICAgICB7IGlkOiAnZGlhZ19zYXR1cm5feWVhcicsIGxhYmVsOiAnU2F0dXJuIFllYXInLCB2YWx1ZTogJzI5LjUgRWFydGggWWVhcnMnLCB4UGN0OiA1MiwgeVBjdDogODQgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBHTE9TU0FSWV9FTlRSSUVTOiBHbG9zc2FyeUVudHJ5W10gPSBbXG4gIHtcbiAgICBpZDogJ2dsb3NzX2FieXNzYWwnLFxuICAgIHRlcm06ICdBYnlzc2FsIFBsYWluJyxcbiAgICBwcm9udW5jaWF0aW9uOiAndWgtQklTUy11bCBwbGF5bicsXG4gICAgZGVmaW5pdGlvbjogJ0EgdmFzdCwgZmxhdCBzdHJldGNoIG9mIG11ZGR5IHNlYWZsb29yIGZvdW5kIGJldHdlZW4gMywwMDAgYW5kIDYsMDAwIG1ldGVycyBkZWVwLicsXG4gICAgcGFnZVJlZjogMTQsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dsb3NzX2Jpb2x1bWluZXNjZW5jZScsXG4gICAgdGVybTogJ0Jpb2x1bWluZXNjZW5jZScsXG4gICAgcHJvbnVuY2lhdGlvbjogJ2J5LW9oLWxvby1tdWgtTkVTUy1lbnRzJyxcbiAgICBkZWZpbml0aW9uOiAnTmF0dXJhbCBsaWdodCBwcm9kdWNlZCBhbmQgZW1pdHRlZCBieSBsaXZpbmcgb3JnYW5pc21zLCBzdWNoIGFzIGRlZXAtc2VhIGZpc2ggYW5kIGZpcmVmbGllcy4nLFxuICAgIHBhZ2VSZWY6IDE0LFxuICB9LFxuICB7XG4gICAgaWQ6ICdnbG9zc19jYW1vdWZsYWdlJyxcbiAgICB0ZXJtOiAnQ2Ftb3VmbGFnZScsXG4gICAgcHJvbnVuY2lhdGlvbjogJ0tBTS11aC1mbGFoemgnLFxuICAgIGRlZmluaXRpb246ICdDb2xvcnMgb3IgcGF0dGVybnMgdGhhdCBoZWxwIGFuIGFuaW1hbCBibGVuZCBpbnRvIGl0cyBzdXJyb3VuZGluZ3MgdG8gaGlkZSBmcm9tIHByZWRhdG9ycyBvciBwcmV5LicsXG4gICAgcGFnZVJlZjogNDIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dsb3NzX2VwaXBoeXRlJyxcbiAgICB0ZXJtOiAnRXBpcGh5dGUnLFxuICAgIHByb251bmNpYXRpb246ICdFUC11aC1meXQnLFxuICAgIGRlZmluaXRpb246ICdBIHBsYW50IHRoYXQgZ3Jvd3MgaGFybWxlc3NseSBvbiBhbm90aGVyIHBsYW50LCB0YWtpbmcgbW9pc3R1cmUgYW5kIG51dHJpZW50cyBmcm9tIHRoZSBhaXIgYW5kIHJhaW4uJyxcbiAgICBwYWdlUmVmOiA0MixcbiAgfSxcbiAge1xuICAgIGlkOiAnZ2xvc3NfZ2FzX2dpYW50JyxcbiAgICB0ZXJtOiAnR2FzIEdpYW50JyxcbiAgICBwcm9udW5jaWF0aW9uOiAnZ2FzIEpZLXVudCcsXG4gICAgZGVmaW5pdGlvbjogJ0EgbWFzc2l2ZSBvdXRlciBwbGFuZXQgY29tcG9zZWQgbWFpbmx5IG9mIGh5ZHJvZ2VuIGFuZCBoZWxpdW0gZ2FzZXMgcmF0aGVyIHRoYW4gc29saWQgcm9jay4nLFxuICAgIHBhZ2VSZWY6IDU2LFxuICB9LFxuICB7XG4gICAgaWQ6ICdnbG9zc19tYWdtYScsXG4gICAgdGVybTogJ01hZ21hJyxcbiAgICBwcm9udW5jaWF0aW9uOiAnTUFHLW11aCcsXG4gICAgZGVmaW5pdGlvbjogJ01vbHRlbiwgc3VwZXJoZWF0ZWQgcm9jayBzdG9yZWQgYmVuZWF0aCBFYXJ0aFx1MjAxOXMgY3J1c3QgYmVmb3JlIGl0IGVydXB0cyB0byB0aGUgc3VyZmFjZSBhcyBsYXZhLicsXG4gICAgcGFnZVJlZjogMjgsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dsb3NzX29yYml0JyxcbiAgICB0ZXJtOiAnT3JiaXQnLFxuICAgIHByb251bmNpYXRpb246ICdPUi1iaXQnLFxuICAgIGRlZmluaXRpb246ICdUaGUgY3VydmVkLCByZXBlYXRpbmcgcGF0aCBhIHBsYW5ldCwgbW9vbiwgb3Igc3BhY2VjcmFmdCBmb2xsb3dzIGFyb3VuZCBhIGxhcmdlciBib2R5IGluIHNwYWNlLicsXG4gICAgcGFnZVJlZjogNTYsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dsb3NzX3RlY3RvbmljJyxcbiAgICB0ZXJtOiAnVGVjdG9uaWMgUGxhdGVzJyxcbiAgICBwcm9udW5jaWF0aW9uOiAndGVrLVRPTi1payBwbGF5dHMnLFxuICAgIGRlZmluaXRpb246ICdHaWFudCBpbnRlcmxvY2tpbmcgc2xhYnMgb2YgRWFydGhcdTIwMTlzIHJvY2t5IGNydXN0IHRoYXQgc2xvd2x5IGRyaWZ0IGFuZCBjb2xsaWRlIG92ZXIgdGhlIG1hbnRsZS4nLFxuICAgIHBhZ2VSZWY6IDI4LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IElOREVYX0VOVFJJRVM6IEluZGV4RW50cnlbXSA9IFtcbiAgeyBpZDogJ2lkeF9hc2hfcGx1bWVzJywgdG9waWM6ICdBc2ggcGx1bWVzLCBzdHJhdG92b2xjYW5vJywgcGFnZU51bWJlcjogMjgsIHNlY3Rpb25JZDogJ3ZvbGNhbm9lcycgfSxcbiAgeyBpZDogJ2lkeF9icm9tZWxpYWQnLCB0b3BpYzogJ0Jyb21lbGlhZCBsZWFmIHBvb2xzJywgcGFnZU51bWJlcjogNDIsIHNlY3Rpb25JZDogJ3JhaW5mb3Jlc3QnIH0sXG4gIHsgaWQ6ICdpZHhfY2Fub3B5X2xheWVycycsIHRvcGljOiAnQ2Fub3B5IGxheWVycywgcmFpbmZvcmVzdCcsIHBhZ2VOdW1iZXI6IDQyLCBzZWN0aW9uSWQ6ICdyYWluZm9yZXN0JyB9LFxuICB7IGlkOiAnaWR4X3RyZW5jaGVzJywgdG9waWM6ICdEZWVwLVNlYSBUcmVuY2hlcycsIHBhZ2VOdW1iZXI6IDE0LCBzZWN0aW9uSWQ6ICdvY2VhbnMnIH0sXG4gIHsgaWQ6ICdpZHhfZ2lhbnRfc3F1aWQnLCB0b3BpYzogJ0dpYW50IFNxdWlkLCBleWUgc2l6ZScsIHBhZ2VOdW1iZXI6IDE0LCBzZWN0aW9uSWQ6ICdvY2VhbnMnIH0sXG4gIHsgaWQ6ICdpZHhfbGF2YV90ZW1wJywgdG9waWM6ICdMYXZhIHRlbXBlcmF0dXJlcycsIHBhZ2VOdW1iZXI6IDI4LCBzZWN0aW9uSWQ6ICd2b2xjYW5vZXMnIH0sXG4gIHsgaWQ6ICdpZHhfbWFyaWFuYScsIHRvcGljOiAnTWFyaWFuYSBUcmVuY2ggZGVwdGgnLCBwYWdlTnVtYmVyOiAxNCwgc2VjdGlvbklkOiAnb2NlYW5zJyB9LFxuICB7IGlkOiAnaWR4X2RhcnRfZnJvZycsIHRvcGljOiAnUG9pc29uIGRhcnQgZnJvZycsIHBhZ2VOdW1iZXI6IDQyLCBzZWN0aW9uSWQ6ICdyYWluZm9yZXN0JyB9LFxuICB7IGlkOiAnaWR4X3Jpbmdfb2ZfZmlyZScsIHRvcGljOiAnUmluZyBvZiBGaXJlJywgcGFnZU51bWJlcjogMjgsIHNlY3Rpb25JZDogJ3ZvbGNhbm9lcycgfSxcbiAgeyBpZDogJ2lkeF9zYXR1cm5fcmluZ3MnLCB0b3BpYzogJ1NhdHVyblx1MjAxOXMgUmluZ3MnLCBwYWdlTnVtYmVyOiA1Niwgc2VjdGlvbklkOiAnc3BhY2UnIH0sXG4gIHsgaWQ6ICdpZHhfdGl0YW4nLCB0b3BpYzogJ1RpdGFuIChtb29uIG9mIFNhdHVybiknLCBwYWdlTnVtYmVyOiA1Niwgc2VjdGlvbklkOiAnc3BhY2UnIH0sXG4gIHsgaWQ6ICdpZHhfdm9sY2Fub192ZW50cycsIHRvcGljOiAnVm9sY2FubyB2ZW50cyAmIGNyYXRlcnMnLCBwYWdlTnVtYmVyOiAyOCwgc2VjdGlvbklkOiAndm9sY2Fub2VzJyB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEZBQ1RfUVVFUklFUzogRmFjdFF1ZXJ5W10gPSBbXG4gIHtcbiAgICBpZDogJ3FfYmlvbHVtJyxcbiAgICByZXBvcnRlck5hbWU6ICdNYXlhIFx1MjAyMiBTY2llbmNlIERlc2snLFxuICAgIHByb21wdDogJ1F1aWNrISBXaGF0IGRvZXMgdGhlIGJvbGQgdGVybSBcImJpb2x1bWluZXNjZW5jZVwiIG1lYW4/JyxcbiAgICB0YXJnZXRGZWF0dXJlOiAnZ2xvc3NhcnknLFxuICAgIHRhcmdldEFuc3dlcklkOiAnZ2xvc3NfYmlvbHVtaW5lc2NlbmNlJyxcbiAgICBmYXN0VG9vbExhYmVsOiAnR2xvc3NhcnknLFxuICAgIG1hcmdpblRpcDogJ0JvbGQgdm9jYWJ1bGFyeSB3b3JkPyBKdW1wIHN0cmFpZ2h0IHRvIHRoZSBHbG9zc2FyeSB0YWIgKFx1RDgzRFx1RENENikgaW5zdGVhZCBvZiByZWFkaW5nIHRoZSB3aG9sZSBjaGFwdGVyIScsXG4gICAgdGltZUxpbWl0OiAyOCxcbiAgICBwb2ludHNCYXNlOiAyMDAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3FfdHJlbmNoZXNfcGFnZScsXG4gICAgcmVwb3J0ZXJOYW1lOiAnTGVvIFx1MjAyMiBDb3B5IEVkaXRvcicsXG4gICAgcHJvbXB0OiAnUGFnZSBjaGVjayEgV2hpY2ggcGFnZSBpbiB0aGlzIGVuY3ljbG9wZWRpYSBjb3ZlcnMgRGVlcC1TZWEgVHJlbmNoZXM/JyxcbiAgICB0YXJnZXRGZWF0dXJlOiAnaW5kZXgnLFxuICAgIHRhcmdldEFuc3dlcklkOiAnaWR4X3RyZW5jaGVzJyxcbiAgICBmYXN0VG9vbExhYmVsOiAnSW5kZXgnLFxuICAgIG1hcmdpblRpcDogJ05lZWQgYW4gZXhhY3QgcGFnZSBudW1iZXIgZmFzdD8gT3BlbiB0aGUgYWxwaGFiZXRpY2FsIEluZGV4IHRhYiAoXHVEODNEXHVERDBFKSBhbmQgY2l0ZSB0aGUgbWF0Y2hpbmcgZW50cnkhJyxcbiAgICB0aW1lTGltaXQ6IDI2LFxuICAgIHBvaW50c0Jhc2U6IDIwMCxcbiAgfSxcbiAge1xuICAgIGlkOiAncV9taWRuaWdodF9kZXB0aCcsXG4gICAgcmVwb3J0ZXJOYW1lOiAnUHJpeWEgXHUyMDIyIEdyYXBoaWNzIERlc2snLFxuICAgIHByb21wdDogJ0NoZWNrIHRoZSBPY2VhbiBEZXB0aCBab25lcyBkaWFncmFtOiB3aGF0IGlzIHRoZSBsYWJlbGVkIGRlcHRoIG9mIHRoZSBNaWRuaWdodCBab25lPycsXG4gICAgdGFyZ2V0RmVhdHVyZTogJ2RpYWdyYW0nLFxuICAgIHRhcmdldEFuc3dlcklkOiAnZGlhZ19taWRuaWdodCcsXG4gICAgZmFzdFRvb2xMYWJlbDogJ0RpYWdyYW0gKE9jZWFucyknLFxuICAgIG1hcmdpblRpcDogJ0p1bXAgdG8gdGhlIE9jZWFucyB0YWIgKFx1RDgzQ1x1REYwQSkgYW5kIGNsaWNrIFwiTWlkbmlnaHQgWm9uZVwiIG9uIHRoZSBkaWFncmFtIChvciB6b29tIGluIGZvciBhIGNsb3NlciBsb29rISkuJyxcbiAgICB0aW1lTGltaXQ6IDI4LFxuICAgIHBvaW50c0Jhc2U6IDI1MCxcbiAgfSxcbiAge1xuICAgIGlkOiAncV9zcXVpZF9leWUnLFxuICAgIHJlcG9ydGVyTmFtZTogJ0Rldm9uIFx1MjAyMiBQaG90byBEZXNrJyxcbiAgICBwcm9tcHQ6ICdWZXJpZnkgdGhlIHBob3RvIGNhcHRpb246IGhvdyB3aWRlIGNhbiBhIEdpYW50IFNxdWlkXHUyMDE5cyBleWUgZ3Jvdz8nLFxuICAgIHRhcmdldEZlYXR1cmU6ICdjYXB0aW9uJyxcbiAgICB0YXJnZXRBbnN3ZXJJZDogJ2NhcF9naWFudF9zcXVpZCcsXG4gICAgZmFzdFRvb2xMYWJlbDogJ0NhcHRpb24gKE9jZWFucyknLFxuICAgIG1hcmdpblRpcDogJ1Bob3RvIGRldGFpbHMgYWx3YXlzIGxpdmUgcmlnaHQgdW5kZXIgdGhlIHBpY3R1cmUhIE9wZW4gT2NlYW5zIChcdUQ4M0NcdURGMEEpIGFuZCBjbGljayB0aGUgRmlnLiAxLjIgY2FwdGlvbi4nLFxuICAgIHRpbWVMaW1pdDogMjYsXG4gICAgcG9pbnRzQmFzZTogMjIwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdxX21hZ21hX2RlZicsXG4gICAgcmVwb3J0ZXJOYW1lOiAnU2FtIFx1MjAyMiBCcmVha2luZyBOZXdzJyxcbiAgICBwcm9tcHQ6ICdCZWZvcmUgd2UgZ28gdG8gcHJpbnRcdTIwMTR3aGF0IGlzIHRoZSBleGFjdCBkZWZpbml0aW9uIG9mIFwibWFnbWFcIj8nLFxuICAgIHRhcmdldEZlYXR1cmU6ICdnbG9zc2FyeScsXG4gICAgdGFyZ2V0QW5zd2VySWQ6ICdnbG9zc19tYWdtYScsXG4gICAgZmFzdFRvb2xMYWJlbDogJ0dsb3NzYXJ5JyxcbiAgICBtYXJnaW5UaXA6ICdEZWZpbml0aW9uIHF1ZXJ5ISBDbGljayB0aGUgR2xvc3NhcnkgdGFiIChcdUQ4M0RcdURDRDYpIGFuZCBmaW5kIFwiTWFnbWFcIiBhbHBoYWJldGljYWxseS4nLFxuICAgIHRpbWVMaW1pdDogMjQsXG4gICAgcG9pbnRzQmFzZTogMjAwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdxX3Jpbmdfb2ZfZmlyZScsXG4gICAgcmVwb3J0ZXJOYW1lOiAnRWxlbmEgXHUyMDIyIEZhY3QgRGVzaycsXG4gICAgcHJvbXB0OiAnQ2hlY2sgdGhlIFwiRGlkIFlvdSBLbm93P1wiIHNpZGViYXIgb24gVm9sY2Fub2VzOiB3aGF0IHBlcmNlbnRhZ2Ugb2YgYWN0aXZlIHZvbGNhbm9lcyBzaXQgaW4gdGhlIFJpbmcgb2YgRmlyZT8nLFxuICAgIHRhcmdldEZlYXR1cmU6ICdzaWRlYmFyJyxcbiAgICB0YXJnZXRBbnN3ZXJJZDogJ3NiX3Jpbmdfb2ZfZmlyZScsXG4gICAgZmFzdFRvb2xMYWJlbDogJ1NpZGViYXIgKFZvbGNhbm9lcyknLFxuICAgIG1hcmdpblRpcDogJ0xvb2sgZm9yIHRoZSB0aW50ZWQgXCJEaWQgWW91IEtub3c/XCIgc2lkZWJhciBib3ggb24gdGhlIFZvbGNhbm9lcyBwYWdlIChcdUQ4M0NcdURGMEIpIScsXG4gICAgdGltZUxpbWl0OiAyNixcbiAgICBwb2ludHNCYXNlOiAyMzAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3FfY3JhdGVyX3BhcnQnLFxuICAgIHJlcG9ydGVyTmFtZTogJ1ByaXlhIFx1MjAyMiBHcmFwaGljcyBEZXNrJyxcbiAgICBwcm9tcHQ6ICdJbiB0aGUgU3RyYXRvdm9sY2FubyBkaWFncmFtLCB3aGljaCBsYWJlbGVkIHBhcnQgaXMgdGhlIFwiVG9wIE9wZW5pbmdcIj8nLFxuICAgIHRhcmdldEZlYXR1cmU6ICdkaWFncmFtJyxcbiAgICB0YXJnZXRBbnN3ZXJJZDogJ2RpYWdfY3JhdGVyJyxcbiAgICBmYXN0VG9vbExhYmVsOiAnRGlhZ3JhbSAoVm9sY2Fub2VzKScsXG4gICAgbWFyZ2luVGlwOiAnSGVhZCB0byBWb2xjYW5vZXMgKFx1RDgzQ1x1REYwQikgYW5kIGluc3BlY3QgdGhlIGNyb3NzLXNlY3Rpb24gZGlhZ3JhbSBsYWJlbHMhJyxcbiAgICB0aW1lTGltaXQ6IDI1LFxuICAgIHBvaW50c0Jhc2U6IDI1MCxcbiAgfSxcbiAge1xuICAgIGlkOiAncV9kYXJ0X2Zyb2dfY2FwJyxcbiAgICByZXBvcnRlck5hbWU6ICdEZXZvbiBcdTIwMjIgUGhvdG8gRGVzaycsXG4gICAgcHJvbXB0OiAnUGhvdG8gY2FwdGlvbiBjaGVjazogd2hlcmUgZG8gYmx1ZSBwb2lzb24gZGFydCBmcm9ncyBjYXJyeSB0aGVpciB0YWRwb2xlcz8nLFxuICAgIHRhcmdldEZlYXR1cmU6ICdjYXB0aW9uJyxcbiAgICB0YXJnZXRBbnN3ZXJJZDogJ2NhcF9kYXJ0X2Zyb2cnLFxuICAgIGZhc3RUb29sTGFiZWw6ICdDYXB0aW9uIChSYWluZm9yZXN0KScsXG4gICAgbWFyZ2luVGlwOiAnRmxpcCBzdHJhaWdodCB0byBSYWluZm9yZXN0IChcdUQ4M0RcdURDMzgpIGFuZCBjbGljayB0aGUgcGhvdG8gY2FwdGlvbiB1bmRlciB0aGUgZnJvZyBpbGx1c3RyYXRpb24uJyxcbiAgICB0aW1lTGltaXQ6IDI1LFxuICAgIHBvaW50c0Jhc2U6IDIyMCxcbiAgfSxcbiAge1xuICAgIGlkOiAncV9lbWVyZ2VudF9oZWlnaHQnLFxuICAgIHJlcG9ydGVyTmFtZTogJ01heWEgXHUyMDIyIFNjaWVuY2UgRGVzaycsXG4gICAgcHJvbXB0OiAnQ2hlY2sgdGhlIFJhaW5mb3Jlc3QgQ2Fub3B5IExheWVycyBkaWFncmFtOiBob3cgdGFsbCBkb2VzIHRoZSBFbWVyZ2VudCBMYXllciByZWFjaD8nLFxuICAgIHRhcmdldEZlYXR1cmU6ICdkaWFncmFtJyxcbiAgICB0YXJnZXRBbnN3ZXJJZDogJ2RpYWdfZW1lcmdlbnQnLFxuICAgIGZhc3RUb29sTGFiZWw6ICdEaWFncmFtIChSYWluZm9yZXN0KScsXG4gICAgbWFyZ2luVGlwOiAnT3BlbiBSYWluZm9yZXN0IChcdUQ4M0RcdURDMzgpIGFuZCBjbGljayB0aGUgdG9wIGxhYmVsZWQgYmFuZCBvZiB0aGUgQ2Fub3B5IExheWVycyBkaWFncmFtIScsXG4gICAgdGltZUxpbWl0OiAyNSxcbiAgICBwb2ludHNCYXNlOiAyNTAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Ffc2F0dXJuX2luZGV4JyxcbiAgICByZXBvcnRlck5hbWU6ICdMZW8gXHUyMDIyIENvcHkgRWRpdG9yJyxcbiAgICBwcm9tcHQ6ICdEZWFkbGluZSBpbiBzZWNvbmRzISBVc2UgdGhlIEluZGV4IHRvIGNpdGUgd2hpY2ggcGFnZSBjb3ZlcnMgU2F0dXJuXHUyMDE5cyBSaW5ncy4nLFxuICAgIHRhcmdldEZlYXR1cmU6ICdpbmRleCcsXG4gICAgdGFyZ2V0QW5zd2VySWQ6ICdpZHhfc2F0dXJuX3JpbmdzJyxcbiAgICBmYXN0VG9vbExhYmVsOiAnSW5kZXgnLFxuICAgIG1hcmdpblRpcDogJ0p1bXAgdG8gdGhlIEluZGV4IHRhYiAoXHVEODNEXHVERDBFKSwgc2NhbiBkb3duIHRvIFwiU1wiLCBhbmQgY2l0ZSBTYXR1cm5cdTIwMTlzIFJpbmdzIScsXG4gICAgdGltZUxpbWl0OiAyNCxcbiAgICBwb2ludHNCYXNlOiAyMTAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Ffc2F0dXJuX2Zsb2F0JyxcbiAgICByZXBvcnRlck5hbWU6ICdFbGVuYSBcdTIwMjIgRmFjdCBEZXNrJyxcbiAgICBwcm9tcHQ6ICdWZXJpZnkgdGhpcyBzaWRlYmFyIHRyaXZpYTogd2hpY2ggcGxhbmV0IGlzIGxlc3MgZGVuc2UgdGhhbiBsaXF1aWQgd2F0ZXI/JyxcbiAgICB0YXJnZXRGZWF0dXJlOiAnc2lkZWJhcicsXG4gICAgdGFyZ2V0QW5zd2VySWQ6ICdzYl9zYXR1cm5fZmxvYXQnLFxuICAgIGZhc3RUb29sTGFiZWw6ICdTaWRlYmFyIChTcGFjZSknLFxuICAgIG1hcmdpblRpcDogJ09wZW4gU3BhY2UgKFx1RDgzRVx1REU5MCkgYW5kIGNoZWNrIHRoZSBcIkRpZCBZb3UgS25vdz9cIiBzaWRlYmFyIGZvciB0aGUgZGVuc2l0eSBmYWN0IScsXG4gICAgdGltZUxpbWl0OiAyNSxcbiAgICBwb2ludHNCYXNlOiAyMzAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Ffc2F0dXJuX2RheScsXG4gICAgcmVwb3J0ZXJOYW1lOiAnU2FtIFx1MjAyMiBCcmVha2luZyBOZXdzJyxcbiAgICBwcm9tcHQ6ICdMYXN0IGNoZWNrISBBY2NvcmRpbmcgdG8gdGhlIFNhdHVybiBkaWFncmFtLCBob3cgbG9uZyBpcyBvbmUgU2F0dXJuIERheT8nLFxuICAgIHRhcmdldEZlYXR1cmU6ICdkaWFncmFtJyxcbiAgICB0YXJnZXRBbnN3ZXJJZDogJ2RpYWdfc2F0dXJuX2RheScsXG4gICAgZmFzdFRvb2xMYWJlbDogJ0RpYWdyYW0gKFNwYWNlKScsXG4gICAgbWFyZ2luVGlwOiAnT3BlbiBTcGFjZSAoXHVEODNFXHVERTkwKSBhbmQgY2xpY2sgdGhlIFwiU2F0dXJuIERheVwiIHBpbiBvbiB0aGUgcXVpY2stZmFjdHMgZGlhZ3JhbSEnLFxuICAgIHRpbWVMaW1pdDogMjQsXG4gICAgcG9pbnRzQmFzZTogMjYwLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNISUZUX1FVRVJZX0NPVU5UID0gODtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldFBhZ2VCeU51bWJlcihwYWdlTnVtYmVyOiBudW1iZXIpOiBFbmN5Y2xvcGVkaWFQYWdlIHtcbiAgcmV0dXJuIChcbiAgICBFTkNZQ0xPUEVESUFfUEFHRVMuZmluZCgocCkgPT4gcC5wYWdlTnVtYmVyID09PSBwYWdlTnVtYmVyKSA/P1xuICAgIEVOQ1lDTE9QRURJQV9QQUdFU1swXVxuICApO1xufVxuIiwgImltcG9ydCB0eXBlIHsgRGlhZ3JhbVR5cGUsIEVuY3ljbG9wZWRpYVBhZ2UgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gcmVuZGVyU3ZnQXJ0d29yayh0eXBlOiBEaWFncmFtVHlwZSk6IHN0cmluZyB7XG4gIHN3aXRjaCAodHlwZSkge1xuICAgIGNhc2UgJ29jZWFuX3pvbmVzJzpcbiAgICAgIHJldHVybiBgXG4gICAgICAgIDxzdmcgdmlld0JveD1cIjAgMCA0MDAgMjQwXCIgcHJlc2VydmVBc3BlY3RSYXRpbz1cIm5vbmVcIiBhcmlhLWhpZGRlbj1cInRydWVcIj5cbiAgICAgICAgICA8ZGVmcz5cbiAgICAgICAgICAgIDxsaW5lYXJHcmFkaWVudCBpZD1cIm9jMVwiIHgxPVwiMFwiIHkxPVwiMFwiIHgyPVwiMFwiIHkyPVwiMVwiPlxuICAgICAgICAgICAgICA8c3RvcCBvZmZzZXQ9XCIwJVwiIHN0b3AtY29sb3I9XCIjNjRjOGRmXCIvPlxuICAgICAgICAgICAgICA8c3RvcCBvZmZzZXQ9XCIxMDAlXCIgc3RvcC1jb2xvcj1cIiMyYzkyYjBcIi8+XG4gICAgICAgICAgICA8L2xpbmVhckdyYWRpZW50PlxuICAgICAgICAgICAgPGxpbmVhckdyYWRpZW50IGlkPVwib2MyXCIgeDE9XCIwXCIgeTE9XCIwXCIgeDI9XCIwXCIgeTI9XCIxXCI+XG4gICAgICAgICAgICAgIDxzdG9wIG9mZnNldD1cIjAlXCIgc3RvcC1jb2xvcj1cIiMyNDczOTFcIi8+XG4gICAgICAgICAgICAgIDxzdG9wIG9mZnNldD1cIjEwMCVcIiBzdG9wLWNvbG9yPVwiIzE3NGM2YlwiLz5cbiAgICAgICAgICAgIDwvbGluZWFyR3JhZGllbnQ+XG4gICAgICAgICAgICA8bGluZWFyR3JhZGllbnQgaWQ9XCJvYzNcIiB4MT1cIjBcIiB5MT1cIjBcIiB4Mj1cIjBcIiB5Mj1cIjFcIj5cbiAgICAgICAgICAgICAgPHN0b3Agb2Zmc2V0PVwiMCVcIiBzdG9wLWNvbG9yPVwiIzEyMzg1NFwiLz5cbiAgICAgICAgICAgICAgPHN0b3Agb2Zmc2V0PVwiMTAwJVwiIHN0b3AtY29sb3I9XCIjMGEyMDMzXCIvPlxuICAgICAgICAgICAgPC9saW5lYXJHcmFkaWVudD5cbiAgICAgICAgICAgIDxsaW5lYXJHcmFkaWVudCBpZD1cIm9jNFwiIHgxPVwiMFwiIHkxPVwiMFwiIHgyPVwiMFwiIHkyPVwiMVwiPlxuICAgICAgICAgICAgICA8c3RvcCBvZmZzZXQ9XCIwJVwiIHN0b3AtY29sb3I9XCIjMDcxNjI0XCIvPlxuICAgICAgICAgICAgICA8c3RvcCBvZmZzZXQ9XCIxMDAlXCIgc3RvcC1jb2xvcj1cIiMwMzBhMTJcIi8+XG4gICAgICAgICAgICA8L2xpbmVhckdyYWRpZW50PlxuICAgICAgICAgIDwvZGVmcz5cbiAgICAgICAgICA8cmVjdCB4PVwiMFwiIHk9XCIwXCIgd2lkdGg9XCI0MDBcIiBoZWlnaHQ9XCI1OFwiIGZpbGw9XCJ1cmwoI29jMSlcIi8+XG4gICAgICAgICAgPHJlY3QgeD1cIjBcIiB5PVwiNThcIiB3aWR0aD1cIjQwMFwiIGhlaWdodD1cIjU4XCIgZmlsbD1cInVybCgjb2MyKVwiLz5cbiAgICAgICAgICA8cmVjdCB4PVwiMFwiIHk9XCIxMTZcIiB3aWR0aD1cIjQwMFwiIGhlaWdodD1cIjYyXCIgZmlsbD1cInVybCgjb2MzKVwiLz5cbiAgICAgICAgICA8cmVjdCB4PVwiMFwiIHk9XCIxNzhcIiB3aWR0aD1cIjQwMFwiIGhlaWdodD1cIjYyXCIgZmlsbD1cInVybCgjb2M0KVwiLz5cbiAgICAgICAgICA8IS0tIFN1biByYXlzIC0tPlxuICAgICAgICAgIDxwb2x5Z29uIHBvaW50cz1cIjM1LDAgNzAsMCAxMTAsNTggMTAsNThcIiBmaWxsPVwicmdiYSgyNTUsMjUwLDIxMCwwLjIyKVwiLz5cbiAgICAgICAgICA8IS0tIFNlYWZsb29yICYgdHJlbmNoIHNpbGhvdWV0dGUgLS0+XG4gICAgICAgICAgPHBhdGggZD1cIk0wLDE3OCBMNzUsMTc4IEwxMTUsMjMyIEwxODUsMjMyIEwyMTUsMTc4IEw0MDAsMTc4IEw0MDAsMjQwIEwwLDI0MCBaXCIgZmlsbD1cIiMyYzI0MWRcIiBvcGFjaXR5PVwiMC42NVwiLz5cbiAgICAgICAgICA8IS0tIERhc2hlZCBkZXB0aCBkaXZpZGVycyAtLT5cbiAgICAgICAgICA8bGluZSB4MT1cIjBcIiB5MT1cIjU4XCIgeDI9XCI0MDBcIiB5Mj1cIjU4XCIgc3Ryb2tlPVwiI2ZmZmZmZlwiIHN0cm9rZS1kYXNoYXJyYXk9XCI1IDVcIiBzdHJva2Utb3BhY2l0eT1cIjAuNFwiLz5cbiAgICAgICAgICA8bGluZSB4MT1cIjBcIiB5MT1cIjExNlwiIHgyPVwiNDAwXCIgeTI9XCIxMTZcIiBzdHJva2U9XCIjZmZmZmZmXCIgc3Ryb2tlLWRhc2hhcnJheT1cIjUgNVwiIHN0cm9rZS1vcGFjaXR5PVwiMC4zNVwiLz5cbiAgICAgICAgICA8bGluZSB4MT1cIjBcIiB5MT1cIjE3OFwiIHgyPVwiNDAwXCIgeTI9XCIxNzhcIiBzdHJva2U9XCIjZmZmZmZmXCIgc3Ryb2tlLWRhc2hhcnJheT1cIjUgNVwiIHN0cm9rZS1vcGFjaXR5PVwiMC4zXCIvPlxuICAgICAgICAgIDwhLS0gVGlueSBtYXJpbmUgc2lsaG91ZXR0ZXMgLS0+XG4gICAgICAgICAgPGVsbGlwc2UgY3g9XCI2MlwiIGN5PVwiMzBcIiByeD1cIjE0XCIgcnk9XCI2XCIgZmlsbD1cIiNlOWY4ZmNcIiBvcGFjaXR5PVwiMC44NVwiLz5cbiAgICAgICAgICA8cG9seWdvbiBwb2ludHM9XCI0NiwzMCAzNywyNCAzNywzNlwiIGZpbGw9XCIjZTlmOGZjXCIgb3BhY2l0eT1cIjAuODVcIi8+XG4gICAgICAgICAgPGNpcmNsZSBjeD1cIjg4XCIgY3k9XCI4OFwiIHI9XCIxMFwiIGZpbGw9XCIjOGJkM2U2XCIgb3BhY2l0eT1cIjAuN1wiLz5cbiAgICAgICAgICA8cGF0aCBkPVwiTTgwLDk2IFE4NCwxMDggODIsMTEyIE04OCw5OCBROTAsMTA4IDg5LDExMyBNOTUsOTYgUTk4LDEwNyA5NiwxMTFcIiBzdHJva2U9XCIjOGJkM2U2XCIgc3Ryb2tlLXdpZHRoPVwiMlwiIGZpbGw9XCJub25lXCIgb3BhY2l0eT1cIjAuN1wiLz5cbiAgICAgICAgICA8Y2lyY2xlIGN4PVwiOTBcIiBjeT1cIjE0OFwiIHI9XCIzXCIgZmlsbD1cIiNmZmQ5NjZcIi8+XG4gICAgICAgICAgPGVsbGlwc2UgY3g9XCI3NFwiIGN5PVwiMTUwXCIgcng9XCIxMlwiIHJ5PVwiN1wiIGZpbGw9XCIjNGY4ZmE4XCIgb3BhY2l0eT1cIjAuODVcIi8+XG4gICAgICAgICAgPHBhdGggZD1cIk0xMzUsMjA1IEwxNjUsMjA1XCIgc3Ryb2tlPVwiIzYyYjZjYlwiIHN0cm9rZS13aWR0aD1cIjJcIiBzdHJva2UtZGFzaGFycmF5PVwiMyAzXCIvPlxuICAgICAgICA8L3N2Zz5gO1xuXG4gICAgY2FzZSAndm9sY2Fub19jcm9zcyc6XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8c3ZnIHZpZXdCb3g9XCIwIDAgNDAwIDI0MFwiIHByZXNlcnZlQXNwZWN0UmF0aW89XCJub25lXCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+XG4gICAgICAgICAgPHJlY3QgeD1cIjBcIiB5PVwiMFwiIHdpZHRoPVwiNDAwXCIgaGVpZ2h0PVwiMjQwXCIgZmlsbD1cIiNmMmU0Y2VcIi8+XG4gICAgICAgICAgPCEtLSBTa3kgJiBBc2ggY2xvdWQgLS0+XG4gICAgICAgICAgPHJlY3QgeD1cIjBcIiB5PVwiMFwiIHdpZHRoPVwiNDAwXCIgaGVpZ2h0PVwiMTY1XCIgZmlsbD1cIiNkOWU1ZWNcIi8+XG4gICAgICAgICAgPGNpcmNsZSBjeD1cIjIwMFwiIGN5PVwiMjRcIiByPVwiMjRcIiBmaWxsPVwiIzdkNzc3MlwiIG9wYWNpdHk9XCIwLjc4XCIvPlxuICAgICAgICAgIDxjaXJjbGUgY3g9XCIxNzZcIiBjeT1cIjI4XCIgcj1cIjE4XCIgZmlsbD1cIiM4Zjg5ODNcIiBvcGFjaXR5PVwiMC43MlwiLz5cbiAgICAgICAgICA8Y2lyY2xlIGN4PVwiMjI2XCIgY3k9XCIyNlwiIHI9XCIxOVwiIGZpbGw9XCIjNmY2YTY2XCIgb3BhY2l0eT1cIjAuNzVcIi8+XG4gICAgICAgICAgPCEtLSBHcm91bmQgc3RyYXRhIC0tPlxuICAgICAgICAgIDxyZWN0IHg9XCIwXCIgeT1cIjE2NVwiIHdpZHRoPVwiNDAwXCIgaGVpZ2h0PVwiMzVcIiBmaWxsPVwiIzljN2U1ZVwiLz5cbiAgICAgICAgICA8cmVjdCB4PVwiMFwiIHk9XCIyMDBcIiB3aWR0aD1cIjQwMFwiIGhlaWdodD1cIjQwXCIgZmlsbD1cIiM2YjUyM2JcIi8+XG4gICAgICAgICAgPCEtLSBWb2xjYW5vIGNvbmUgLS0+XG4gICAgICAgICAgPHBvbHlnb24gcG9pbnRzPVwiNTUsMTY1IDE3OCw0MiAyMjIsNDIgMzQ1LDE2NVwiIGZpbGw9XCIjN2E1YzQ3XCIgc3Ryb2tlPVwiIzRhMzUyN1wiIHN0cm9rZS13aWR0aD1cIjJcIi8+XG4gICAgICAgICAgPHBvbHlnb24gcG9pbnRzPVwiOTUsMTY1IDE4NCw1NiAyMTYsNTYgMzA1LDE2NVwiIGZpbGw9XCIjNjM0ODM2XCIgb3BhY2l0eT1cIjAuNTVcIi8+XG4gICAgICAgICAgPCEtLSBNYWdtYSBDaGFtYmVyICYgQ29uZHVpdHMgLS0+XG4gICAgICAgICAgPGVsbGlwc2UgY3g9XCIyMDBcIiBjeT1cIjIwMlwiIHJ4PVwiNjhcIiByeT1cIjI2XCIgZmlsbD1cIiNlODVkMjJcIiBzdHJva2U9XCIjOWUyYTEwXCIgc3Ryb2tlLXdpZHRoPVwiMlwiLz5cbiAgICAgICAgICA8cGF0aCBkPVwiTTE4OCwxOTUgTDE5Miw0MiBMMjA4LDQyIEwyMTIsMTk1IFpcIiBmaWxsPVwiI2Y0N2IyMFwiLz5cbiAgICAgICAgICA8IS0tIFNpZGUgdmVudCAtLT5cbiAgICAgICAgICA8cGF0aCBkPVwiTTIwNiwxMjIgTDI3OCwxMDggTDI4MiwxMTYgTDIwOCwxMzQgWlwiIGZpbGw9XCIjZjQ3YjIwXCIvPlxuICAgICAgICAgIDwhLS0gQ3JhdGVyIGdsb3cgLS0+XG4gICAgICAgICAgPGVsbGlwc2UgY3g9XCIyMDBcIiBjeT1cIjQzXCIgcng9XCIxOFwiIHJ5PVwiNlwiIGZpbGw9XCIjZmZiZTNiXCIgc3Ryb2tlPVwiI2MwMzkyYlwiIHN0cm9rZS13aWR0aD1cIjJcIi8+XG4gICAgICAgIDwvc3ZnPmA7XG5cbiAgICBjYXNlICdyYWluZm9yZXN0X2xheWVycyc6XG4gICAgICByZXR1cm4gYFxuICAgICAgICA8c3ZnIHZpZXdCb3g9XCIwIDAgNDAwIDI0MFwiIHByZXNlcnZlQXNwZWN0UmF0aW89XCJub25lXCIgYXJpYS1oaWRkZW49XCJ0cnVlXCI+XG4gICAgICAgICAgPHJlY3QgeD1cIjBcIiB5PVwiMFwiIHdpZHRoPVwiNDAwXCIgaGVpZ2h0PVwiNjBcIiBmaWxsPVwiI2Q4ZWZmN1wiLz5cbiAgICAgICAgICA8cmVjdCB4PVwiMFwiIHk9XCI2MFwiIHdpZHRoPVwiNDAwXCIgaGVpZ2h0PVwiNjBcIiBmaWxsPVwiI2I3ZGZiOFwiLz5cbiAgICAgICAgICA8cmVjdCB4PVwiMFwiIHk9XCIxMjBcIiB3aWR0aD1cIjQwMFwiIGhlaWdodD1cIjYyXCIgZmlsbD1cIiM3Y2I4ODVcIi8+XG4gICAgICAgICAgPHJlY3QgeD1cIjBcIiB5PVwiMTgyXCIgd2lkdGg9XCI0MDBcIiBoZWlnaHQ9XCI1OFwiIGZpbGw9XCIjNDY3MzRkXCIvPlxuICAgICAgICAgIDxyZWN0IHg9XCIwXCIgeT1cIjIxOFwiIHdpZHRoPVwiNDAwXCIgaGVpZ2h0PVwiMjJcIiBmaWxsPVwiIzRhMzgyOFwiLz5cbiAgICAgICAgICA8IS0tIEVtZXJnZW50IGdpYW50IHRyZWUgLS0+XG4gICAgICAgICAgPHJlY3QgeD1cIjkyXCIgeT1cIjM0XCIgd2lkdGg9XCIxNlwiIGhlaWdodD1cIjE4NlwiIGZpbGw9XCIjNWM0MDI4XCIvPlxuICAgICAgICAgIDxlbGxpcHNlIGN4PVwiMTAwXCIgY3k9XCIzNFwiIHJ4PVwiNTRcIiByeT1cIjIyXCIgZmlsbD1cIiMyZDdhNDdcIi8+XG4gICAgICAgICAgPGVsbGlwc2UgY3g9XCI3NVwiIGN5PVwiMzhcIiByeD1cIjMwXCIgcnk9XCIxNVwiIGZpbGw9XCIjM2E5NDU4XCIvPlxuICAgICAgICAgIDwhLS0gQ2Fub3B5IGxheWVyIHRyZWVzIC0tPlxuICAgICAgICAgIDxyZWN0IHg9XCI0MlwiIHk9XCI4OFwiIHdpZHRoPVwiMTJcIiBoZWlnaHQ9XCIxMzJcIiBmaWxsPVwiIzY2NDcyY1wiLz5cbiAgICAgICAgICA8cmVjdCB4PVwiMTUwXCIgeT1cIjkyXCIgd2lkdGg9XCIxM1wiIGhlaWdodD1cIjEyOFwiIGZpbGw9XCIjNjY0NzJjXCIvPlxuICAgICAgICAgIDxlbGxpcHNlIGN4PVwiNTJcIiBjeT1cIjg4XCIgcng9XCI0NFwiIHJ5PVwiMjJcIiBmaWxsPVwiIzI1NmIzZFwiLz5cbiAgICAgICAgICA8ZWxsaXBzZSBjeD1cIjE1NFwiIGN5PVwiOTJcIiByeD1cIjQ4XCIgcnk9XCIyNFwiIGZpbGw9XCIjMmM3YTQ3XCIvPlxuICAgICAgICAgIDwhLS0gVW5kZXJzdG9yeSBzaHJ1YnMgLS0+XG4gICAgICAgICAgPGVsbGlwc2UgY3g9XCI2NFwiIGN5PVwiMTU1XCIgcng9XCIzNFwiIHJ5PVwiMThcIiBmaWxsPVwiIzFlNTkzMlwiLz5cbiAgICAgICAgICA8ZWxsaXBzZSBjeD1cIjEzNlwiIGN5PVwiMTU4XCIgcng9XCIzOFwiIHJ5PVwiMTlcIiBmaWxsPVwiIzIzNjYzYVwiLz5cbiAgICAgICAgICA8IS0tIERhc2hlZCBsZXZlbCBsaW5lcyAtLT5cbiAgICAgICAgICA8bGluZSB4MT1cIjBcIiB5MT1cIjYwXCIgeDI9XCI0MDBcIiB5Mj1cIjYwXCIgc3Ryb2tlPVwiIzFiM2EyNFwiIHN0cm9rZS1kYXNoYXJyYXk9XCI0IDRcIiBzdHJva2Utb3BhY2l0eT1cIjAuMzVcIi8+XG4gICAgICAgICAgPGxpbmUgeDE9XCIwXCIgeTE9XCIxMjBcIiB4Mj1cIjQwMFwiIHkyPVwiMTIwXCIgc3Ryb2tlPVwiIzFiM2EyNFwiIHN0cm9rZS1kYXNoYXJyYXk9XCI0IDRcIiBzdHJva2Utb3BhY2l0eT1cIjAuMzVcIi8+XG4gICAgICAgICAgPGxpbmUgeDE9XCIwXCIgeTE9XCIxODJcIiB4Mj1cIjQwMFwiIHkyPVwiMTgyXCIgc3Ryb2tlPVwiIzFiM2EyNFwiIHN0cm9rZS1kYXNoYXJyYXk9XCI0IDRcIiBzdHJva2Utb3BhY2l0eT1cIjAuMzVcIi8+XG4gICAgICAgIDwvc3ZnPmA7XG5cbiAgICBjYXNlICdzb2xhcl9vcmJpdHMnOlxuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPHN2ZyB2aWV3Qm94PVwiMCAwIDQwMCAyNDBcIiBwcmVzZXJ2ZUFzcGVjdFJhdGlvPVwibm9uZVwiIGFyaWEtaGlkZGVuPVwidHJ1ZVwiPlxuICAgICAgICAgIDxyZWN0IHg9XCIwXCIgeT1cIjBcIiB3aWR0aD1cIjQwMFwiIGhlaWdodD1cIjI0MFwiIGZpbGw9XCIjMTMxYzM2XCIvPlxuICAgICAgICAgIDwhLS0gU3RhcnMgLS0+XG4gICAgICAgICAgPGNpcmNsZSBjeD1cIjM4XCIgY3k9XCIzMFwiIHI9XCIxLjZcIiBmaWxsPVwiI2ZmZjdkNlwiLz5cbiAgICAgICAgICA8Y2lyY2xlIGN4PVwiOTVcIiBjeT1cIjU0XCIgcj1cIjEuMlwiIGZpbGw9XCIjZmZmXCIvPlxuICAgICAgICAgIDxjaXJjbGUgY3g9XCIzMzBcIiBjeT1cIjM2XCIgcj1cIjEuOFwiIGZpbGw9XCIjZmZlOWE4XCIvPlxuICAgICAgICAgIDxjaXJjbGUgY3g9XCIzNjJcIiBjeT1cIjE3NVwiIHI9XCIxLjVcIiBmaWxsPVwiI2ZmZlwiLz5cbiAgICAgICAgICA8Y2lyY2xlIGN4PVwiNTJcIiBjeT1cIjE5NVwiIHI9XCIxLjRcIiBmaWxsPVwiI2Q5ZTdmZlwiLz5cbiAgICAgICAgICA8Y2lyY2xlIGN4PVwiMjkwXCIgY3k9XCIyMDVcIiByPVwiMS4yXCIgZmlsbD1cIiNmZmZcIi8+XG4gICAgICAgICAgPCEtLSBPcmJpdCBlbGxpcHNlIC0tPlxuICAgICAgICAgIDxlbGxpcHNlIGN4PVwiMjAwXCIgY3k9XCIxMjJcIiByeD1cIjE3MlwiIHJ5PVwiNzJcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiM2ZDgzYmRcIiBzdHJva2Utd2lkdGg9XCIxLjVcIiBzdHJva2UtZGFzaGFycmF5PVwiNSA1XCIgb3BhY2l0eT1cIjAuNTVcIi8+XG4gICAgICAgICAgPCEtLSBCYWNrIHJpbmcgLS0+XG4gICAgICAgICAgPGVsbGlwc2UgY3g9XCIyMDBcIiBjeT1cIjEyMlwiIHJ4PVwiMTEyXCIgcnk9XCIzMFwiIHRyYW5zZm9ybT1cInJvdGF0ZSgtMTQgMjAwIDEyMilcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNkOGI1NmNcIiBzdHJva2Utd2lkdGg9XCIxNFwiIG9wYWNpdHk9XCIwLjg1XCIvPlxuICAgICAgICAgIDxlbGxpcHNlIGN4PVwiMjAwXCIgY3k9XCIxMjJcIiByeD1cIjk4XCIgcnk9XCIyNVwiIHRyYW5zZm9ybT1cInJvdGF0ZSgtMTQgMjAwIDEyMilcIiBmaWxsPVwibm9uZVwiIHN0cm9rZT1cIiNmNWRjYTBcIiBzdHJva2Utd2lkdGg9XCI0XCIgb3BhY2l0eT1cIjAuOVwiLz5cbiAgICAgICAgICA8IS0tIFBsYW5ldCBib2R5IC0tPlxuICAgICAgICAgIDxjaXJjbGUgY3g9XCIyMDBcIiBjeT1cIjEyMlwiIHI9XCI0NlwiIGZpbGw9XCIjZGZiNjcyXCIgc3Ryb2tlPVwiIzllNzYzYVwiIHN0cm9rZS13aWR0aD1cIjJcIi8+XG4gICAgICAgICAgPHBhdGggZD1cIk0xNTYsMTEyIFEyMDAsMTIyIDI0NCwxMTJcIiBzdHJva2U9XCIjYzI5NTRlXCIgc3Ryb2tlLXdpZHRoPVwiNVwiIGZpbGw9XCJub25lXCIgb3BhY2l0eT1cIjAuN1wiLz5cbiAgICAgICAgICA8cGF0aCBkPVwiTTE1NywxMzIgUTIwMCwxNDIgMjQzLDEzMlwiIHN0cm9rZT1cIiNiMzg0NDBcIiBzdHJva2Utd2lkdGg9XCI0XCIgZmlsbD1cIm5vbmVcIiBvcGFjaXR5PVwiMC42NVwiLz5cbiAgICAgICAgICA8IS0tIFRpdGFuIG1vb24gLS0+XG4gICAgICAgICAgPGNpcmNsZSBjeD1cIjMyMlwiIGN5PVwiOTRcIiByPVwiMTFcIiBmaWxsPVwiI2U4YTQ0OFwiIHN0cm9rZT1cIiNmN2QzOGRcIiBzdHJva2Utd2lkdGg9XCIxLjVcIi8+XG4gICAgICAgIDwvc3ZnPmA7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkRGlhZ3JhbUh0bWwocGFnZTogRW5jeWNsb3BlZGlhUGFnZSk6IHN0cmluZyB7XG4gIGNvbnN0IHBpbnMgPSBwYWdlLmRpYWdyYW0uaG90c3BvdHNcbiAgICAubWFwKFxuICAgICAgKGgpID0+IGBcbiAgICAgIDxidXR0b25cbiAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgIGNsYXNzPVwiZGlhZ3JhbS1waW5cIlxuICAgICAgICBkYXRhLWZhY3QtaWQ9XCIke2guaWR9XCJcbiAgICAgICAgc3R5bGU9XCJsZWZ0OiR7aC54UGN0fSU7IHRvcDoke2gueVBjdH0lO1wiXG4gICAgICA+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwicGluLWxhYmVsXCI+JHtoLmxhYmVsfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJwaW4tdmFsdWVcIj4ke2gudmFsdWV9PC9zcGFuPlxuICAgICAgPC9idXR0b24+YFxuICAgIClcbiAgICAuam9pbignJyk7XG5cbiAgcmV0dXJuIGBcbiAgICA8ZGl2IGNsYXNzPVwiZGlhZ3JhbS12aWV3cG9ydFwiPlxuICAgICAgJHtyZW5kZXJTdmdBcnR3b3JrKHBhZ2UuZGlhZ3JhbS5zdmdUeXBlKX1cbiAgICAgICR7cGluc31cbiAgICA8L2Rpdj5cbiAgYDtcbn1cbiIsICJpbnRlcmZhY2UgSW5rQmxvdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBiYXNlUjogbnVtYmVyO1xuICBzZWVkOiBudW1iZXI7XG4gIGFnZTogbnVtYmVyO1xuICBkcm9wbGV0czogeyBkeDogbnVtYmVyOyBkeTogbnVtYmVyOyByOiBudW1iZXIgfVtdO1xuICBsb2JlczogbnVtYmVyW107XG59XG5cbmludGVyZmFjZSBQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICByb3Q6IG51bWJlcjtcbiAgdnJvdDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRHVzdE1vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgRGVza0Z4Q2FudmFzIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTI4MDtcbiAgcHJpdmF0ZSBoZWlnaHQgPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcbiAgcHJpdmF0ZSBibG90czogSW5rQmxvdFtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgZHVzdDogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIHVyZ2VudEFscGhhID0gMDtcbiAgcHJpdmF0ZSBjbG9ja1RpbWUgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLmNhbnZhcyA9IGNhbnZhcztcbiAgICBjb25zdCBjdHggPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgaW5pdGlhbGl6ZSAyRCBGWCBjYW52YXMgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmN0eCA9IGN0eDtcbiAgICB0aGlzLnJlc2l6ZSgpO1xuICAgIHRoaXMuaW5pdER1c3QoKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdER1c3QoKTogdm9pZCB7XG4gICAgdGhpcy5kdXN0ID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICB0aGlzLmR1c3QucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiB0aGlzLndpZHRoLFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogdGhpcy5oZWlnaHQsXG4gICAgICAgIHI6IDEuMiArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgdnk6IC00IC0gTWF0aC5yYW5kb20oKSAqIDgsXG4gICAgICAgIGFscGhhOiAwLjE0ICsgTWF0aC5yYW5kb20oKSAqIDAuMjQsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgdGhpcy5oZWlnaHQgPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMud2lkdGggKiB0aGlzLmRwcikpO1xuICAgIHRoaXMuY2FudmFzLmhlaWdodCA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IodGhpcy5oZWlnaHQgKiB0aGlzLmRwcikpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybSh0aGlzLmRwciwgMCwgMCwgdGhpcy5kcHIsIDAsIDApO1xuICB9XG5cbiAgY2xlYXJCbG90cygpOiB2b2lkIHtcbiAgICB0aGlzLmJsb3RzID0gW107XG4gIH1cblxuICBzZXRVcmdlbnRQdWxzZShpbnRlbnNpdHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudXJnZW50QWxwaGEgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBpbnRlbnNpdHkpKTtcbiAgfVxuXG4gIC8qKiBTcGxhc2ggYSBkeW5hbWljIGluayBibG90IG9udG8gb25lIG9mIHRoZSB2aWV3cG9ydCBjb3JuZXJzL2VkZ2VzICovXG4gIGFkZElua1NwbGF0dGVyKHN0cmVzc1JhdGlvOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb3JuZXJJZHggPSB0aGlzLmJsb3RzLmxlbmd0aCAlIDQ7XG4gICAgY29uc3QgbWFyZ2luWCA9IE1hdGgubWluKDExMCwgdGhpcy53aWR0aCAqIDAuMTIpO1xuICAgIGNvbnN0IG1hcmdpblkgPSBNYXRoLm1pbig5NSwgdGhpcy5oZWlnaHQgKiAwLjE0KTtcblxuICAgIGxldCB4ID0gbWFyZ2luWDtcbiAgICBsZXQgeSA9IG1hcmdpblk7XG4gICAgaWYgKGNvcm5lcklkeCA9PT0gMCkge1xuICAgICAgeCA9IDI0ICsgTWF0aC5yYW5kb20oKSAqIG1hcmdpblg7XG4gICAgICB5ID0gMjQgKyBNYXRoLnJhbmRvbSgpICogbWFyZ2luWTtcbiAgICB9IGVsc2UgaWYgKGNvcm5lcklkeCA9PT0gMSkge1xuICAgICAgeCA9IHRoaXMud2lkdGggLSAoMjQgKyBNYXRoLnJhbmRvbSgpICogbWFyZ2luWCk7XG4gICAgICB5ID0gMjQgKyBNYXRoLnJhbmRvbSgpICogbWFyZ2luWTtcbiAgICB9IGVsc2UgaWYgKGNvcm5lcklkeCA9PT0gMikge1xuICAgICAgeCA9IDI0ICsgTWF0aC5yYW5kb20oKSAqIG1hcmdpblg7XG4gICAgICB5ID0gdGhpcy5oZWlnaHQgLSAoMjQgKyBNYXRoLnJhbmRvbSgpICogbWFyZ2luWSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHggPSB0aGlzLndpZHRoIC0gKDI0ICsgTWF0aC5yYW5kb20oKSAqIG1hcmdpblgpO1xuICAgICAgeSA9IHRoaXMuaGVpZ2h0IC0gKDI0ICsgTWF0aC5yYW5kb20oKSAqIG1hcmdpblkpO1xuICAgIH1cblxuICAgIGNvbnN0IGJhc2VSID0gMjYgKyBzdHJlc3NSYXRpbyAqIDI4ICsgTWF0aC5yYW5kb20oKSAqIDE0O1xuICAgIGNvbnN0IGxvYmVzOiBudW1iZXJbXSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgbG9iZXMucHVzaCgwLjY4ICsgTWF0aC5yYW5kb20oKSAqIDAuNjIpO1xuICAgIH1cblxuICAgIGNvbnN0IGRyb3BsZXRzOiB7IGR4OiBudW1iZXI7IGR5OiBudW1iZXI7IHI6IG51bWJlciB9W10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IGRpc3QgPSBiYXNlUiAqICgxLjEgKyBNYXRoLnJhbmRvbSgpICogMS4xNSk7XG4gICAgICBkcm9wbGV0cy5wdXNoKHtcbiAgICAgICAgZHg6IE1hdGguY29zKGFuZykgKiBkaXN0LFxuICAgICAgICBkeTogTWF0aC5zaW4oYW5nKSAqIGRpc3QsXG4gICAgICAgIHI6IDIuNSArIE1hdGgucmFuZG9tKCkgKiA2LjUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmJsb3RzLnB1c2goe1xuICAgICAgeCxcbiAgICAgIHksXG4gICAgICBiYXNlUixcbiAgICAgIHNlZWQ6IE1hdGgucmFuZG9tKCkgKiAxMDAsXG4gICAgICBhZ2U6IDAsXG4gICAgICBkcm9wbGV0cyxcbiAgICAgIGxvYmVzLFxuICAgIH0pO1xuXG4gICAgLy8gRGFyayBpbmsgYnVyc3QgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSA2NSArIE1hdGgucmFuZG9tKCkgKiAxNzA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBzaXplOiAzICsgTWF0aC5yYW5kb20oKSAqIDUsXG4gICAgICAgIGNvbG9yOiBpICUgMyA9PT0gMCA/ICcjMWIyMDM4JyA6ICcjMTIxMjE2JyxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgICByb3Q6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJLFxuICAgICAgICB2cm90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgLyoqIENlbGVicmF0b3J5IGVkaXRvcmlhbCBzdGFtcCBidXJzdCBvbiB2ZXJpZmllZCBmYWN0ICovXG4gIHNwYXduVmVyaWZpZWRCdXJzdChjbGllbnRYPzogbnVtYmVyLCBjbGllbnRZPzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSBjbGllbnRYID8/IHRoaXMud2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSBjbGllbnRZID8/IHRoaXMuaGVpZ2h0ICogMC41MjtcbiAgICBjb25zdCBjb2xvcnMgPSBbJyMxZjdhNGMnLCAnI2UwYTczYicsICcjMmI5MzQ4JywgJyNmNmQ1N2EnLCAnIzFkNmI3YSddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyAyNCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMjU7XG4gICAgICBjb25zdCBzcGQgPSA4NSArIE1hdGgucmFuZG9tKCkgKiAxOTA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogY3gsXG4gICAgICAgIHk6IGN5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgLSA0MCxcbiAgICAgICAgc2l6ZTogNCArIE1hdGgucmFuZG9tKCkgKiA1LFxuICAgICAgICBjb2xvcjogY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjMsXG4gICAgICAgIHJvdDogTWF0aC5yYW5kb20oKSAqIE1hdGguUEksXG4gICAgICAgIHZyb3Q6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNsb2NrVGltZSArPSBkdDtcblxuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmR1c3QpIHtcbiAgICAgIGQueCArPSBkLnZ4ICogZHQ7XG4gICAgICBkLnkgKz0gZC52eSAqIGR0O1xuICAgICAgaWYgKGQueSA8IC0xMCkge1xuICAgICAgICBkLnkgPSB0aGlzLmhlaWdodCArIDEwO1xuICAgICAgICBkLnggPSBNYXRoLnJhbmRvbSgpICogdGhpcy53aWR0aDtcbiAgICAgIH1cbiAgICAgIGlmIChkLnggPCAtMTApIGQueCA9IHRoaXMud2lkdGggKyAxMDtcbiAgICAgIGlmIChkLnggPiB0aGlzLndpZHRoICsgMTApIGQueCA9IC0xMDtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ibG90cykge1xuICAgICAgYi5hZ2UgPSBNYXRoLm1pbigxLCBiLmFnZSArIGR0ICogNC4yKTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC52eSArPSAyNjAgKiBkdDtcbiAgICAgIHAucm90ICs9IHAudnJvdCAqIGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJlbmRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIDEuIFN1YnRsZSB3YXJtIGxhbXAgZHVzdCBtb3Rlc1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmR1c3QpIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDI0MCwgMjAwLCAke2QuYWxwaGEudG9GaXhlZCgzKX0pYDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoZC54LCBkLnksIGQuciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyAyLiBVcmdlbnQgcmVkIGRlYWRsaW5lIHZpZ25ldHRlIGZsYXNoXG4gICAgaWYgKHRoaXMudXJnZW50QWxwaGEgPiAwLjAxKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuY2xvY2tUaW1lICogMTAuNSk7XG4gICAgICBjb25zdCBlZGdlQWxwaGEgPSB0aGlzLnVyZ2VudEFscGhhICogKDAuMTggKyBwdWxzZSAqIDAuMjQpO1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudChcbiAgICAgICAgdGhpcy53aWR0aCAqIDAuNSxcbiAgICAgICAgdGhpcy5oZWlnaHQgKiAwLjUsXG4gICAgICAgIE1hdGgubWluKHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KSAqIDAuMzQsXG4gICAgICAgIHRoaXMud2lkdGggKiAwLjUsXG4gICAgICAgIHRoaXMuaGVpZ2h0ICogMC41LFxuICAgICAgICBNYXRoLm1heCh0aGlzLndpZHRoLCB0aGlzLmhlaWdodCkgKiAwLjcyXG4gICAgICApO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjAwLCAzMCwgMjAsIDApJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCBgcmdiYSgyMDUsIDM0LCAyNCwgJHtlZGdlQWxwaGEudG9GaXhlZCgzKX0pYCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLndpZHRoLCB0aGlzLmhlaWdodCk7XG4gICAgfVxuXG4gICAgLy8gMy4gQWNjdW11bGF0ZWQgY29ybmVyIGluayBzcGxhdHRlcnNcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ibG90cykge1xuICAgICAgY29uc3Qgc2NhbGUgPSAwLjM1ICsgMC42NSAqIE1hdGgubWluKDEsIGIuYWdlKTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKGIueCwgYi55KTtcbiAgICAgIGN0eC5zY2FsZShzY2FsZSwgc2NhbGUpO1xuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTgsIDIyLCAzNCwgMC44NiknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY29uc3QgY291bnQgPSBiLmxvYmVzLmxlbmd0aDtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IGNvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3QgaWR4ID0gaSAlIGNvdW50O1xuICAgICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50O1xuICAgICAgICBjb25zdCByID0gYi5iYXNlUiAqIGIubG9iZXNbaWR4XTtcbiAgICAgICAgY29uc3QgcHggPSBNYXRoLmNvcyhhbmcpICogcjtcbiAgICAgICAgY29uc3QgcHkgPSBNYXRoLnNpbihhbmcpICogcjtcbiAgICAgICAgaWYgKGkgPT09IDApIHtcbiAgICAgICAgICBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgcHJldkFuZyA9IChNYXRoLlBJICogMiAqIChpIC0gMC41KSkgLyBjb3VudDtcbiAgICAgICAgICBjb25zdCBtaWRSID0gYi5iYXNlUiAqIDAuODU7XG4gICAgICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oXG4gICAgICAgICAgICBNYXRoLmNvcyhwcmV2QW5nKSAqIG1pZFIsXG4gICAgICAgICAgICBNYXRoLnNpbihwcmV2QW5nKSAqIG1pZFIsXG4gICAgICAgICAgICBweCxcbiAgICAgICAgICAgIHB5XG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gR2xvc3N5IGhpZ2hsaWdodCBpbnNpZGUgd2V0IGlua1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDEyMCwgMTQ1LCAyMDAsIDAuMTYpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKC1iLmJhc2VSICogMC4yMiwgLWIuYmFzZVIgKiAwLjI0LCBiLmJhc2VSICogMC4yNiwgYi5iYXNlUiAqIDAuMTQsIC0wLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIC8vIFN1cnJvdW5kaW5nIGRyb3BsZXRzXG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMTgsIDIyLCAzNCwgMC44MiknO1xuICAgICAgZm9yIChjb25zdCBkcm9wIG9mIGIuZHJvcGxldHMpIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKGRyb3AuZHgsIGRyb3AuZHksIGRyb3AuciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuXG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDQuIEFjdGl2ZSBwYXJ0aWNsZXMgKHN0YW1wIGNvbmZldHRpICYgaW5rIGJ1cnN0cylcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShwLngsIHAueSk7XG4gICAgICBjdHgucm90YXRlKHAucm90KTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguZmlsbFJlY3QoLXAuc2l6ZSAqIDAuNSwgLXAuc2l6ZSAqIDAuNSwgcC5zaXplLCBwLnNpemUgKiAwLjcyKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIGluaXRBdWRpb0Fzc2V0cyxcbiAgaXNBdWRpb011dGVkLFxuICBwbGF5U2Z4LFxuICB0b2dnbGVNdXRlLFxuICB1bmxvY2tBbmRTdGFydEJnbSxcbn0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQge1xuICBFTkNZQ0xPUEVESUFfUEFHRVMsXG4gIEZBQ1RfUVVFUklFUyxcbiAgR0xPU1NBUllfRU5UUklFUyxcbiAgSU5ERVhfRU5UUklFUyxcbiAgU0hJRlRfUVVFUllfQ09VTlQsXG4gIGdldFBhZ2VCeU51bWJlcixcbn0gZnJvbSAnLi9kYXRhL2VuY3ljbG9wZWRpYSc7XG5pbXBvcnQgeyBidWlsZERpYWdyYW1IdG1sIH0gZnJvbSAnLi9kaWFncmFtcyc7XG5pbXBvcnQgeyBEZXNrRnhDYW52YXMgfSBmcm9tICcuL2Z4Q2FudmFzJztcbmltcG9ydCB0eXBlIHtcbiAgQm9va1ZpZXcsXG4gIEVuY3ljbG9wZWRpYVBhZ2UsXG4gIEZhY3RRdWVyeSxcbiAgR2FtZUhhbmRsZSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFNjcmVlblN0YXRlLFxufSBmcm9tICcuL3R5cGVzJztcblxuLy8gRE9NIHJlZmVyZW5jZXNcbmNvbnN0IGZ4Q2FudmFzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZngtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5jb25zdCBodWRCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJhcicpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgcXVlcnlCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncXVlcnktYmFubmVyJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBkZXNrU3RhZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVzay1zdGFnZScpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGdhbWVvdmVyT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG5cbmNvbnN0IGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgaHVkUHJvZ3Jlc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXByb2dyZXNzJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBodWRUaW1lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGltZXInKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGRlYWRsaW5lQm94ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYWRsaW5lLWJveCcpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgZGVhZGxpbmVGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlYWRsaW5lLWZpbGwnKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGh1ZFN0cmVzc1BjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RyZXNzLXBjdCcpIGFzIEhUTUxFbGVtZW50O1xuY29uc3Qgc3RyZXNzRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdHJlc3MtZmlsbCcpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG5jb25zdCBxdWVyeVJlcG9ydGVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3F1ZXJ5LXJlcG9ydGVyJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBxdWVyeVByb21wdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdxdWVyeS1wcm9tcHQnKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IHF1ZXJ5SGludENoaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncXVlcnktaGludC1jaGlwJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBzdGlja3lDbHVlVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGlja3ktY2x1ZS10ZXh0JykgYXMgSFRNTEVsZW1lbnQ7XG5cbmNvbnN0IHBhZ2VMZWZ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhZ2UtbGVmdCcpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgcGFnZVJpZ2h0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhZ2UtcmlnaHQnKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IHN0YW1wT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGFtcC1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBzdGFtcEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YW1wLWJhZGdlJykgYXMgSFRNTEVsZW1lbnQ7XG5cbmNvbnN0IGRpYWdyYW1Nb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaWFncmFtLW1vZGFsJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBtb2RhbERpYWdyYW1UaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1kaWFncmFtLXRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBtb2RhbERpYWdyYW1Cb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWRpYWdyYW0tYm9keScpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgYnRuQ2xvc2VNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtbW9kYWwnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuY29uc3QgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5jb25zdCBidG5QbGF5QWdhaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXktYWdhaW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IHRpdGxlQmVzdFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3Qtc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcblxuY29uc3QgZ2FtZW92ZXJTdGFtcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1zdGFtcCcpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgZ2FtZW92ZXJUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci10aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgZ2FtZW92ZXJTdWJ0aXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1zdWJ0aXRsZScpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgZmluYWxTY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbmFsLXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBmaW5hbEFjY3VyYWN5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmluYWwtYWNjdXJhY3knKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGZpbmFsVmVyaWZpZWRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmaW5hbC12ZXJpZmllZCcpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgZmluYWxCZXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmluYWwtYmVzdCcpIGFzIEhUTUxFbGVtZW50O1xuXG5jb25zdCBib29rVGFicyA9IEFycmF5LmZyb20oZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5ib29rLXRhYicpKTtcblxuLy8gQ29yZSBzdGF0ZVxuY29uc3QgZnggPSBuZXcgRGVza0Z4Q2FudmFzKGZ4Q2FudmFzRWwpO1xuXG5sZXQgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG5sZXQgcGF1c2VkID0gZmFsc2U7XG5sZXQgc2NvcmUgPSAwO1xubGV0IGhpZ2hTY29yZSA9IDA7XG5sZXQgc3RyZXNzID0gMDtcbmNvbnN0IE1BWF9TVFJFU1MgPSAxMDA7XG5sZXQgY3VycmVudFZpZXc6IEJvb2tWaWV3ID0gJ3RvYyc7XG5sZXQgY3VycmVudFBhZ2VOdW0gPSAxNDtcblxubGV0IHNoaWZ0UXVlcmllczogRmFjdFF1ZXJ5W10gPSBbXTtcbmxldCBxdWVyeUluZGV4ID0gMDtcbmxldCB0aW1lTGVmdCA9IDI4O1xubGV0IHRpY2tBY2N1bSA9IDA7XG5sZXQgY29ycmVjdENvdW50ID0gMDtcbmxldCB3cm9uZ0NvdW50ID0gMDtcbmxldCBzdGFtcFRpbWVyID0gMDtcbmxldCBuZXh0UXVlcnlEZWxheSA9IDA7XG5cbmZ1bmN0aW9uIGFjdGl2ZVF1ZXJ5KCk6IEZhY3RRdWVyeSB8IG51bGwge1xuICBpZiAoc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBudWxsO1xuICByZXR1cm4gc2hpZnRRdWVyaWVzW3F1ZXJ5SW5kZXhdID8/IG51bGw7XG59XG5cbmZ1bmN0aW9uIGJ1aWxkU2hpZnRRdWV1ZSgpOiBGYWN0UXVlcnlbXSB7XG4gIC8vIEFsd2F5cyBzdGFydCB3aXRoIHRoZSB0d28gc2lnbmF0dXJlIGludHJvIHF1ZXJpZXMgKEdsb3NzYXJ5ICYgSW5kZXgpLFxuICAvLyB0aGVuIHNodWZmbGUgdGhlIHJlbWFpbmluZyBxdWVyaWVzIHNvIGVhY2ggc2hpZnQgZmVlbHMgZnJlc2ggd2hpbGUgaGl0dGluZyBldmVyeSBmZWF0dXJlLlxuICBjb25zdCBpbnRybyA9IEZBQ1RfUVVFUklFUy5zbGljZSgwLCAyKTtcbiAgY29uc3QgcmVzdCA9IEZBQ1RfUVVFUklFUy5zbGljZSgyKTtcbiAgZm9yIChsZXQgaSA9IHJlc3QubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICBbcmVzdFtpXSwgcmVzdFtqXV0gPSBbcmVzdFtqXSwgcmVzdFtpXV07XG4gIH1cbiAgcmV0dXJuIFsuLi5pbnRybywgLi4ucmVzdC5zbGljZSgwLCBTSElGVF9RVUVSWV9DT1VOVCAtIGludHJvLmxlbmd0aCldO1xufVxuXG5mdW5jdGlvbiBmb3JtYXRQcm9zZVdpdGhCb2xkVGVybXModGV4dDogc3RyaW5nKTogc3RyaW5nIHtcbiAgcmV0dXJuIHRleHQucmVwbGFjZShcbiAgICAvXFwqXFwqKFteKl0rKVxcKlxcKi9nLFxuICAgICc8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImJvbGQtdGVybS1saW5rXCIgZGF0YS1qdW1wLWdsb3NzYXJ5PVwidHJ1ZVwiIHRpdGxlPVwiT3BlbiBHbG9zc2FyeVwiPiQxPC9idXR0b24+J1xuICApO1xufVxuXG5mdW5jdGlvbiBzaG93U3RhbXAodGV4dDogc3RyaW5nLCBpc1dyb25nOiBib29sZWFuLCBkdXJhdGlvbiA9IDAuODUpOiB2b2lkIHtcbiAgc3RhbXBCYWRnZS50ZXh0Q29udGVudCA9IHRleHQ7XG4gIHN0YW1wQmFkZ2UuY2xhc3NMaXN0LnRvZ2dsZSgnd3JvbmcnLCBpc1dyb25nKTtcbiAgc3RhbXBPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICBzdGFtcFRpbWVyID0gZHVyYXRpb247XG59XG5cbmZ1bmN0aW9uIHVwZGF0ZU11dGVJY29uKCk6IHZvaWQge1xuICBidG5NdXRlLnRleHRDb250ZW50ID0gaXNBdWRpb011dGVkKCkgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xufVxuXG5mdW5jdGlvbiB1cGRhdGVIdWQoKTogdm9pZCB7XG4gIGNvbnN0IHEgPSBhY3RpdmVRdWVyeSgpO1xuICBodWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzY29yZSk7XG4gIGNvbnN0IGRpc3BsYXlJZHggPSBNYXRoLm1pbihxdWVyeUluZGV4ICsgMSwgTWF0aC5tYXgoMSwgc2hpZnRRdWVyaWVzLmxlbmd0aCkpO1xuICBodWRQcm9ncmVzcy50ZXh0Q29udGVudCA9IGAke2Rpc3BsYXlJZHh9IC8gJHtNYXRoLm1heCgxLCBzaGlmdFF1ZXJpZXMubGVuZ3RoKX1gO1xuXG4gIGNvbnN0IG1heFQgPSBxID8gcS50aW1lTGltaXQgOiAyODtcbiAgY29uc3QgY2xhbXBlZFRpbWUgPSBNYXRoLm1heCgwLCB0aW1lTGVmdCk7XG4gIGh1ZFRpbWVyLnRleHRDb250ZW50ID0gYCR7Y2xhbXBlZFRpbWUudG9GaXhlZCgxKX1zYDtcbiAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoY2xhbXBlZFRpbWUgLyBtYXhUKSAqIDEwMCkpO1xuICBkZWFkbGluZUZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG5cbiAgY29uc3QgaXNVcmdlbnQgPSBzY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBjbGFtcGVkVGltZSA8PSA3LjAgJiYgbmV4dFF1ZXJ5RGVsYXkgPD0gMDtcbiAgZGVhZGxpbmVCb3guY2xhc3NMaXN0LnRvZ2dsZSgndXJnZW50JywgaXNVcmdlbnQpO1xuICBmeC5zZXRVcmdlbnRQdWxzZShpc1VyZ2VudCA/IE1hdGgubWluKDEsICg3LjUgLSBjbGFtcGVkVGltZSkgLyA2LjUpIDogMCk7XG5cbiAgY29uc3Qgc3RyZXNzUGN0ID0gTWF0aC5yb3VuZCgoc3RyZXNzIC8gTUFYX1NUUkVTUykgKiAxMDApO1xuICBodWRTdHJlc3NQY3QudGV4dENvbnRlbnQgPSBgJHtzdHJlc3NQY3R9JWA7XG4gIHN0cmVzc0ZpbGwuc3R5bGUud2lkdGggPSBgJHtzdHJlc3NQY3R9JWA7XG5cbiAgaWYgKHEpIHtcbiAgICBxdWVyeVJlcG9ydGVyLnRleHRDb250ZW50ID0gcS5yZXBvcnRlck5hbWU7XG4gICAgcXVlcnlQcm9tcHQudGV4dENvbnRlbnQgPSBxLnByb21wdDtcbiAgICBxdWVyeUhpbnRDaGlwLnRleHRDb250ZW50ID0gcS5mYXN0VG9vbExhYmVsO1xuICAgIHN0aWNreUNsdWVUZXh0LnRleHRDb250ZW50ID0gcS5tYXJnaW5UaXA7XG4gIH1cbn1cblxuZnVuY3Rpb24gc3luY0FjdGl2ZVRhYnMoKTogdm9pZCB7XG4gIGZvciAoY29uc3QgdGFiIG9mIGJvb2tUYWJzKSB7XG4gICAgY29uc3QgbmF2ID0gdGFiLmRhdGFzZXQubmF2ID8/ICcnO1xuICAgIGNvbnN0IGlzQWN0aXZlID1cbiAgICAgIChjdXJyZW50VmlldyA9PT0gJ3RvYycgJiYgbmF2ID09PSAndG9jJykgfHxcbiAgICAgIChjdXJyZW50VmlldyA9PT0gJ2dsb3NzYXJ5JyAmJiBuYXYgPT09ICdnbG9zc2FyeScpIHx8XG4gICAgICAoY3VycmVudFZpZXcgPT09ICdpbmRleCcgJiYgbmF2ID09PSAnaW5kZXgnKSB8fFxuICAgICAgKGN1cnJlbnRWaWV3ID09PSAncGFnZScgJiYgbmF2ID09PSBgcGFnZToke2N1cnJlbnRQYWdlTnVtfWApO1xuICAgIHRhYi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBpc0FjdGl2ZSk7XG4gIH1cbn1cblxuZnVuY3Rpb24gcmVuZGVyQm9va1NwcmVhZCgpOiB2b2lkIHtcbiAgc3luY0FjdGl2ZVRhYnMoKTtcbiAgaWYgKGN1cnJlbnRWaWV3ID09PSAndG9jJykge1xuICAgIHJlbmRlclRvY1NwcmVhZCgpO1xuICB9IGVsc2UgaWYgKGN1cnJlbnRWaWV3ID09PSAnZ2xvc3NhcnknKSB7XG4gICAgcmVuZGVyR2xvc3NhcnlTcHJlYWQoKTtcbiAgfSBlbHNlIGlmIChjdXJyZW50VmlldyA9PT0gJ2luZGV4Jykge1xuICAgIHJlbmRlckluZGV4U3ByZWFkKCk7XG4gIH0gZWxzZSB7XG4gICAgcmVuZGVyU2VjdGlvblBhZ2VTcHJlYWQoZ2V0UGFnZUJ5TnVtYmVyKGN1cnJlbnRQYWdlTnVtKSk7XG4gIH1cbn1cblxuZnVuY3Rpb24gcmVuZGVyVG9jU3ByZWFkKCk6IHZvaWQge1xuICBjb25zdCBjYXJkcyA9IEVOQ1lDTE9QRURJQV9QQUdFUy5tYXAoXG4gICAgKHApID0+IGBcbiAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwidG9jLWNhcmRcIiBkYXRhLW5hdi1qdW1wPVwicGFnZToke3AucGFnZU51bWJlcn1cIiBzdHlsZT1cImJvcmRlci1sZWZ0LWNvbG9yOiR7cC50YWJDb2xvcn07XCI+XG4gICAgICAgIDxkaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRvYy1jYXJkLXRpdGxlXCI+JHtwLnNlY3Rpb25UaXRsZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidG9jLWNhcmQtc3ViXCI+JHtwLnN1YmhlYWRpbmd9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8c3BhbiBjbGFzcz1cInRvYy1wYWdlLWJhZGdlXCI+cC4gJHtwLnBhZ2VOdW1iZXJ9PC9zcGFuPlxuICAgICAgPC9idXR0b24+XG4gICAgYFxuICApLmpvaW4oJycpO1xuXG4gIHBhZ2VMZWZ0LmlubmVySFRNTCA9IGBcbiAgICA8ZGl2IGNsYXNzPVwicGFnZS1ydW5uaW5nLWhlYWRcIj5cbiAgICAgIDxzcGFuPlRBQkxFIE9GIENPTlRFTlRTPC9zcGFuPlxuICAgICAgPHNwYW4gY2xhc3M9XCJtb25vXCI+cC4gaTwvc3Bhbj5cbiAgICA8L2Rpdj5cbiAgICA8aDIgY2xhc3M9XCJwYWdlLWhlYWRpbmdcIj5DaGFwdGVycyAmYW1wOyBIZWFkaW5nczwvaDI+XG4gICAgPHAgY2xhc3M9XCJwYWdlLXN1YmhlYWRpbmdcIj5KdW1wIHN0cmFpZ2h0IHRvIGFueSBzZWN0aW9uIGJ5IHRvcGljPC9wPlxuICAgICR7Y2FyZHN9XG4gIGA7XG5cbiAgcGFnZVJpZ2h0LmlubmVySFRNTCA9IGBcbiAgICA8ZGl2IGNsYXNzPVwicGFnZS1ydW5uaW5nLWhlYWRcIj5cbiAgICAgIDxzcGFuPlFVSUNLIFJFRkVSRU5DRSBUT09MUzwvc3Bhbj5cbiAgICAgIDxzcGFuIGNsYXNzPVwibW9ub1wiPnAuIGlpPC9zcGFuPlxuICAgIDwvZGl2PlxuICAgIDxoMiBjbGFzcz1cInBhZ2UtaGVhZGluZ1wiPkZhc3Rlc3QgVG9vbHMgb24gdGhlIERlc2s8L2gyPlxuICAgIDxwIGNsYXNzPVwicHJvc2UtYmxvY2tcIj5Ub3AgZmFjdC1jaGVja2VycyBuZXZlciByZWFkIGFuIGVuY3ljbG9wZWRpYSBmcm9tIGNvdmVyIHRvIGNvdmVyIHVuZGVyIGRlYWRsaW5lLiBQaWNrIHRoZSByaWdodCB0ZXh0IGZlYXR1cmUgZm9yIGVhY2ggcmVwb3J0ZXIgd2lyZTo8L3A+XG4gICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJ0b2MtY2FyZFwiIGRhdGEtbmF2LWp1bXA9XCJnbG9zc2FyeVwiIHN0eWxlPVwiYm9yZGVyLWxlZnQtY29sb3I6IzhhNWExOTtcIj5cbiAgICAgIDxkaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0b2MtY2FyZC10aXRsZVwiPlx1RDgzRFx1RENENiBCb2xkLVRlcm0gR2xvc3Nhcnk8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRvYy1jYXJkLXN1YlwiPkFscGhhYmV0aWNhbCBkZWZpbml0aW9ucyBvZiBrZXkgdm9jYWJ1bGFyeTwvZGl2PlxuICAgICAgPC9kaXY+XG4gICAgICA8c3BhbiBjbGFzcz1cInRvYy1wYWdlLWJhZGdlXCI+cC4gNzA8L3NwYW4+XG4gICAgPC9idXR0b24+XG4gICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJ0b2MtY2FyZFwiIGRhdGEtbmF2LWp1bXA9XCJpbmRleFwiIHN0eWxlPVwiYm9yZGVyLWxlZnQtY29sb3I6IzU5M2I3NTtcIj5cbiAgICAgIDxkaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ0b2MtY2FyZC10aXRsZVwiPlx1RDgzRFx1REQwRSBBbHBoYWJldGljYWwgSW5kZXg8L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInRvYy1jYXJkLXN1YlwiPkV4YWN0IHBhZ2UtbnVtYmVyIGxvb2t1cCBmb3IgYW55IHRvcGljPC9kaXY+XG4gICAgICA8L2Rpdj5cbiAgICAgIDxzcGFuIGNsYXNzPVwidG9jLXBhZ2UtYmFkZ2VcIj5wLiA3NDwvc3Bhbj5cbiAgICA8L2J1dHRvbj5cbiAgYDtcbn1cblxuZnVuY3Rpb24gcmVuZGVyU2VjdGlvblBhZ2VTcHJlYWQocGFnZTogRW5jeWNsb3BlZGlhUGFnZSk6IHZvaWQge1xuICBjb25zdCBwcm9zZUh0bWwgPSBwYWdlLmJvZHlQYXJhZ3JhcGhzXG4gICAgLm1hcCgocCkgPT4gYDxwIGNsYXNzPVwicHJvc2UtYmxvY2tcIj4ke2Zvcm1hdFByb3NlV2l0aEJvbGRUZXJtcyhwKX08L3A+YClcbiAgICAuam9pbignJyk7XG5cbiAgcGFnZUxlZnQuaW5uZXJIVE1MID0gYFxuICAgIDxkaXYgY2xhc3M9XCJwYWdlLXJ1bm5pbmctaGVhZFwiIHN0eWxlPVwiYm9yZGVyLWJvdHRvbS1jb2xvcjoke3BhZ2UudGFiQ29sb3J9O1wiPlxuICAgICAgPHNwYW4gc3R5bGU9XCJjb2xvcjoke3BhZ2UudGFiQ29sb3J9O1wiPiR7cGFnZS5zZWN0aW9uVGl0bGV9PC9zcGFuPlxuICAgICAgPHNwYW4gY2xhc3M9XCJtb25vXCI+cC4gJHtwYWdlLnBhZ2VOdW1iZXJ9PC9zcGFuPlxuICAgIDwvZGl2PlxuICAgIDxoMiBjbGFzcz1cInBhZ2UtaGVhZGluZ1wiPiR7cGFnZS5zZWN0aW9uVGl0bGV9PC9oMj5cbiAgICA8cCBjbGFzcz1cInBhZ2Utc3ViaGVhZGluZ1wiPiR7cGFnZS5zdWJoZWFkaW5nfTwvcD5cbiAgICAke3Byb3NlSHRtbH1cbiAgICA8ZGl2IGNsYXNzPVwicGhvdG8tcGxhdGVcIj5cbiAgICAgIDxpbWcgc3JjPVwiJHtwYWdlLmlsbHVzdHJhdGlvblNyY31cIiBhbHQ9XCIke3BhZ2UuaWxsdXN0cmF0aW9uQWx0fVwiIC8+XG4gICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImNhcHRpb24tYnRuXCIgZGF0YS1mYWN0LWlkPVwiJHtwYWdlLmNhcHRpb24uaWR9XCI+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiY2FwdGlvbi10YWdcIj5DQVBUSU9OIFx1MjAyMiAke3BhZ2UuY2FwdGlvbi5maWd1cmVDb2RlfTwvc3Bhbj5cbiAgICAgICAgJHtwYWdlLmNhcHRpb24udGV4dH1cbiAgICAgIDwvYnV0dG9uPlxuICAgIDwvZGl2PlxuICBgO1xuXG4gIGNvbnN0IHNpZGViYXJJdGVtc0h0bWwgPSBwYWdlLnNpZGViYXJJdGVtc1xuICAgIC5tYXAoXG4gICAgICAoaXRlbSkgPT4gYFxuICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzaWRlYmFyLWl0ZW0tYnRuXCIgZGF0YS1mYWN0LWlkPVwiJHtpdGVtLmlkfVwiPlxuICAgICAgICA8c3Ryb25nPiR7aXRlbS50aXRsZX06PC9zdHJvbmc+ICR7aXRlbS50ZXh0fVxuICAgICAgPC9idXR0b24+XG4gICAgYFxuICAgIClcbiAgICAuam9pbignJyk7XG5cbiAgcGFnZVJpZ2h0LmlubmVySFRNTCA9IGBcbiAgICA8ZGl2IGNsYXNzPVwicGFnZS1ydW5uaW5nLWhlYWRcIiBzdHlsZT1cImJvcmRlci1ib3R0b20tY29sb3I6JHtwYWdlLnRhYkNvbG9yfTtcIj5cbiAgICAgIDxzcGFuPkRJQUdSQU1TICZhbXA7IFNJREVCQVJTPC9zcGFuPlxuICAgICAgPHNwYW4gY2xhc3M9XCJtb25vXCI+cC4gJHtwYWdlLnBhZ2VOdW1iZXIgKyAxfTwvc3Bhbj5cbiAgICA8L2Rpdj5cbiAgICA8ZGl2IGNsYXNzPVwiZGlhZ3JhbS1jYXJkXCI+XG4gICAgICA8ZGl2IGNsYXNzPVwiZGlhZ3JhbS10b3BcIj5cbiAgICAgICAgPGgzIGNsYXNzPVwiZGlhZ3JhbS10aXRsZVwiPlx1RDgzRFx1REQyQyAke3BhZ2UuZGlhZ3JhbS50aXRsZX08L2gzPlxuICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInpvb20tYnRuXCIgZGF0YS16b29tLXBhZ2U9XCIke3BhZ2UucGFnZU51bWJlcn1cIj5cdUQ4M0RcdUREMEQgWm9vbSBEaWFncmFtPC9idXR0b24+XG4gICAgICA8L2Rpdj5cbiAgICAgICR7YnVpbGREaWFncmFtSHRtbChwYWdlKX1cbiAgICA8L2Rpdj5cbiAgICA8ZGl2IGNsYXNzPVwic2lkZWJhci1ib3hcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtwYWdlLmFjY2VudExpZ2h0fTsgYm9yZGVyLWNvbG9yOiR7cGFnZS50YWJDb2xvcn07XCI+XG4gICAgICA8ZGl2IGNsYXNzPVwic2lkZWJhci1oZWFkZXJcIj5cbiAgICAgICAgPHNwYW4+XHUyNzI4ICR7cGFnZS5zaWRlYmFyVGl0bGV9IChTaWRlYmFyKTwvc3Bhbj5cbiAgICAgICAgPHNwYW4+Q2xpY2sgZmFjdCB0byBjaXRlPC9zcGFuPlxuICAgICAgPC9kaXY+XG4gICAgICAke3NpZGViYXJJdGVtc0h0bWx9XG4gICAgPC9kaXY+XG4gIGA7XG59XG5cbmZ1bmN0aW9uIHJlbmRlckdsb3NzYXJ5U3ByZWFkKCk6IHZvaWQge1xuICBjb25zdCBsZWZ0RW50cmllcyA9IEdMT1NTQVJZX0VOVFJJRVMuc2xpY2UoMCwgNCk7XG4gIGNvbnN0IHJpZ2h0RW50cmllcyA9IEdMT1NTQVJZX0VOVFJJRVMuc2xpY2UoNCk7XG5cbiAgY29uc3QgcmVuZGVyQ2FyZCA9IChnOiAodHlwZW9mIEdMT1NTQVJZX0VOVFJJRVMpW251bWJlcl0pID0+IGBcbiAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImdsb3NzYXJ5LWNhcmRcIiBkYXRhLWZhY3QtaWQ9XCIke2cuaWR9XCI+XG4gICAgICA8ZGl2IGNsYXNzPVwiZ2xvc3NhcnktdGVybS1yb3dcIj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJnbG9zc2FyeS10ZXJtXCI+JHtnLnRlcm19PC9zcGFuPlxuICAgICAgICA8c3BhbiBjbGFzcz1cImdsb3NzYXJ5LXByb25cIj4ke2cucHJvbnVuY2lhdGlvbn0gXHUyMDIyIHAuICR7Zy5wYWdlUmVmfTwvc3Bhbj5cbiAgICAgIDwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cImdsb3NzYXJ5LWRlZlwiPiR7Zy5kZWZpbml0aW9ufTwvZGl2PlxuICAgIDwvYnV0dG9uPlxuICBgO1xuXG4gIHBhZ2VMZWZ0LmlubmVySFRNTCA9IGBcbiAgICA8ZGl2IGNsYXNzPVwicGFnZS1ydW5uaW5nLWhlYWRcIiBzdHlsZT1cImJvcmRlci1ib3R0b20tY29sb3I6IzhhNWExOTtcIj5cbiAgICAgIDxzcGFuIHN0eWxlPVwiY29sb3I6IzhhNWExOTtcIj5HTE9TU0FSWSAoQSBcdTIwMTMgRSk8L3NwYW4+XG4gICAgICA8c3BhbiBjbGFzcz1cIm1vbm9cIj5wLiA3MDwvc3Bhbj5cbiAgICA8L2Rpdj5cbiAgICA8aDIgY2xhc3M9XCJwYWdlLWhlYWRpbmdcIj5HbG9zc2FyeSBvZiBCb2xkIFRlcm1zPC9oMj5cbiAgICA8cCBjbGFzcz1cInBhZ2Utc3ViaGVhZGluZ1wiPkNsaWNrIGEgZGVmaW5pdGlvbiB0byBjaXRlIGl0IGZvciB0aGUgY29weSBkZXNrPC9wPlxuICAgICR7bGVmdEVudHJpZXMubWFwKHJlbmRlckNhcmQpLmpvaW4oJycpfVxuICBgO1xuXG4gIHBhZ2VSaWdodC5pbm5lckhUTUwgPSBgXG4gICAgPGRpdiBjbGFzcz1cInBhZ2UtcnVubmluZy1oZWFkXCIgc3R5bGU9XCJib3JkZXItYm90dG9tLWNvbG9yOiM4YTVhMTk7XCI+XG4gICAgICA8c3BhbiBzdHlsZT1cImNvbG9yOiM4YTVhMTk7XCI+R0xPU1NBUlkgKEcgXHUyMDEzIFQpPC9zcGFuPlxuICAgICAgPHNwYW4gY2xhc3M9XCJtb25vXCI+cC4gNzE8L3NwYW4+XG4gICAgPC9kaXY+XG4gICAgPGgyIGNsYXNzPVwicGFnZS1oZWFkaW5nXCI+S2V5IFRlcm1zIChDb250aW51ZWQpPC9oMj5cbiAgICA8cCBjbGFzcz1cInBhZ2Utc3ViaGVhZGluZ1wiPkFscGhhYmV0aWNhbCByZWZlcmVuY2U8L3A+XG4gICAgJHtyaWdodEVudHJpZXMubWFwKHJlbmRlckNhcmQpLmpvaW4oJycpfVxuICBgO1xufVxuXG5mdW5jdGlvbiByZW5kZXJJbmRleFNwcmVhZCgpOiB2b2lkIHtcbiAgY29uc3QgbGVmdEVudHJpZXMgPSBJTkRFWF9FTlRSSUVTLnNsaWNlKDAsIDYpO1xuICBjb25zdCByaWdodEVudHJpZXMgPSBJTkRFWF9FTlRSSUVTLnNsaWNlKDYpO1xuICBjb25zdCBxID0gYWN0aXZlUXVlcnkoKTtcbiAgY29uc3QgaXNJbmRleFF1ZXJ5ID0gcT8udGFyZ2V0RmVhdHVyZSA9PT0gJ2luZGV4JztcblxuICBjb25zdCByZW5kZXJSb3cgPSAoZW50cnk6ICh0eXBlb2YgSU5ERVhfRU5UUklFUylbbnVtYmVyXSkgPT4gYFxuICAgIDxkaXYgY2xhc3M9XCJpbmRleC1yb3dcIj5cbiAgICAgIDxidXR0b25cbiAgICAgICAgdHlwZT1cImJ1dHRvblwiXG4gICAgICAgIGNsYXNzPVwiaW5kZXgtdG9waWMtYnRuXCJcbiAgICAgICAgJHtpc0luZGV4UXVlcnkgPyBgZGF0YS1mYWN0LWlkPVwiJHtlbnRyeS5pZH1cImAgOiBgZGF0YS1uYXYtanVtcD1cInBhZ2U6JHtlbnRyeS5wYWdlTnVtYmVyfVwiYH1cbiAgICAgID5cbiAgICAgICAgPHNwYW4+JHtlbnRyeS50b3BpY308L3NwYW4+XG4gICAgICAgIDxzcGFuIGNsYXNzPVwiaW5kZXgtcGFnZS1udW1cIj5wLiAke2VudHJ5LnBhZ2VOdW1iZXJ9PC9zcGFuPlxuICAgICAgPC9idXR0b24+XG4gICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImluZGV4LWp1bXAtYnRuXCIgZGF0YS1uYXYtanVtcD1cInBhZ2U6JHtlbnRyeS5wYWdlTnVtYmVyfVwiIHRpdGxlPVwiRmxpcCB0byBwYWdlICR7ZW50cnkucGFnZU51bWJlcn1cIj5HbyBcdTIxOTI8L2J1dHRvbj5cbiAgICA8L2Rpdj5cbiAgYDtcblxuICBwYWdlTGVmdC5pbm5lckhUTUwgPSBgXG4gICAgPGRpdiBjbGFzcz1cInBhZ2UtcnVubmluZy1oZWFkXCIgc3R5bGU9XCJib3JkZXItYm90dG9tLWNvbG9yOiM1OTNiNzU7XCI+XG4gICAgICA8c3BhbiBzdHlsZT1cImNvbG9yOiM1OTNiNzU7XCI+SU5ERVggKEEgXHUyMDEzIE0pPC9zcGFuPlxuICAgICAgPHNwYW4gY2xhc3M9XCJtb25vXCI+cC4gNzQ8L3NwYW4+XG4gICAgPC9kaXY+XG4gICAgPGgyIGNsYXNzPVwicGFnZS1oZWFkaW5nXCI+QWxwaGFiZXRpY2FsIEluZGV4PC9oMj5cbiAgICA8cCBjbGFzcz1cInBhZ2Utc3ViaGVhZGluZ1wiPiR7aXNJbmRleFF1ZXJ5ID8gJ0NsaWNrIGEgdG9waWMgdG8gY2l0ZSBpdHMgcGFnZSBudW1iZXIhJyA6ICdDbGljayBhbnkgdG9waWMgdG8ganVtcCBzdHJhaWdodCB0byB0aGF0IHBhZ2UnfTwvcD5cbiAgICAke2xlZnRFbnRyaWVzLm1hcChyZW5kZXJSb3cpLmpvaW4oJycpfVxuICBgO1xuXG4gIHBhZ2VSaWdodC5pbm5lckhUTUwgPSBgXG4gICAgPGRpdiBjbGFzcz1cInBhZ2UtcnVubmluZy1oZWFkXCIgc3R5bGU9XCJib3JkZXItYm90dG9tLWNvbG9yOiM1OTNiNzU7XCI+XG4gICAgICA8c3BhbiBzdHlsZT1cImNvbG9yOiM1OTNiNzU7XCI+SU5ERVggKFAgXHUyMDEzIFYpPC9zcGFuPlxuICAgICAgPHNwYW4gY2xhc3M9XCJtb25vXCI+cC4gNzU8L3NwYW4+XG4gICAgPC9kaXY+XG4gICAgPGgyIGNsYXNzPVwicGFnZS1oZWFkaW5nXCI+SW5kZXggKENvbnRpbnVlZCk8L2gyPlxuICAgIDxwIGNsYXNzPVwicGFnZS1zdWJoZWFkaW5nXCI+UXVpY2sgcGFnZS1udW1iZXIgbG9va3VwPC9wPlxuICAgICR7cmlnaHRFbnRyaWVzLm1hcChyZW5kZXJSb3cpLmpvaW4oJycpfVxuICBgO1xufVxuXG5mdW5jdGlvbiBvcGVuRGlhZ3JhbU1vZGFsKHBhZ2VOdW1iZXI6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCBwYWdlID0gZ2V0UGFnZUJ5TnVtYmVyKHBhZ2VOdW1iZXIpO1xuICBtb2RhbERpYWdyYW1UaXRsZS50ZXh0Q29udGVudCA9IGAke3BhZ2UuZGlhZ3JhbS50aXRsZX0gKHAuICR7cGFnZS5wYWdlTnVtYmVyICsgMX0pYDtcbiAgbW9kYWxEaWFncmFtQm9keS5pbm5lckhUTUwgPSBidWlsZERpYWdyYW1IdG1sKHBhZ2UpO1xuICBkaWFncmFtTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIHBsYXlTZngoJ3pvb20nKTtcbn1cblxuZnVuY3Rpb24gY2xvc2VEaWFncmFtTW9kYWwoKTogdm9pZCB7XG4gIGRpYWdyYW1Nb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbn1cblxuZnVuY3Rpb24gbmF2aWdhdGVUbyh0YXJnZXQ6IHN0cmluZywgc2lsZW50ID0gZmFsc2UpOiB2b2lkIHtcbiAgY2xvc2VEaWFncmFtTW9kYWwoKTtcbiAgaWYgKHRhcmdldCA9PT0gJ3RvYycpIHtcbiAgICBjdXJyZW50VmlldyA9ICd0b2MnO1xuICB9IGVsc2UgaWYgKHRhcmdldCA9PT0gJ2dsb3NzYXJ5Jykge1xuICAgIGN1cnJlbnRWaWV3ID0gJ2dsb3NzYXJ5JztcbiAgfSBlbHNlIGlmICh0YXJnZXQgPT09ICdpbmRleCcpIHtcbiAgICBjdXJyZW50VmlldyA9ICdpbmRleCc7XG4gIH0gZWxzZSBpZiAodGFyZ2V0LnN0YXJ0c1dpdGgoJ3BhZ2U6JykpIHtcbiAgICBjb25zdCBudW0gPSBOdW1iZXIodGFyZ2V0LnNwbGl0KCc6JylbMV0pO1xuICAgIGlmIChOdW1iZXIuaXNGaW5pdGUobnVtKSkge1xuICAgICAgY3VycmVudFZpZXcgPSAncGFnZSc7XG4gICAgICBjdXJyZW50UGFnZU51bSA9IG51bTtcbiAgICB9XG4gIH1cbiAgaWYgKCFzaWxlbnQpIHtcbiAgICBwbGF5U2Z4KCdwYWdlX2ZsaXAnLCB7IGppdHRlcjogMC4wOCB9KTtcbiAgfVxuICByZW5kZXJCb29rU3ByZWFkKCk7XG59XG5cbmZ1bmN0aW9uIGFkdmFuY2VPckZpbmlzaFNoaWZ0KCk6IHZvaWQge1xuICBxdWVyeUluZGV4ICs9IDE7XG4gIGlmIChxdWVyeUluZGV4ID49IHNoaWZ0UXVlcmllcy5sZW5ndGgpIHtcbiAgICBmaW5pc2hTaGlmdChmYWxzZSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGNvbnN0IG5leHQgPSBzaGlmdFF1ZXJpZXNbcXVlcnlJbmRleF07XG4gIHRpbWVMZWZ0ID0gbmV4dC50aW1lTGltaXQ7XG4gIHRpY2tBY2N1bSA9IDA7XG4gIHVwZGF0ZUh1ZCgpO1xuICBpZiAoY3VycmVudFZpZXcgPT09ICdpbmRleCcpIHtcbiAgICByZW5kZXJJbmRleFNwcmVhZCgpO1xuICB9XG59XG5cbmZ1bmN0aW9uIHN1Ym1pdEZhY3QoYW5zd2VySWQ6IHN0cmluZywgY2xpZW50WD86IG51bWJlciwgY2xpZW50WT86IG51bWJlcik6IGJvb2xlYW4ge1xuICBjb25zdCBxID0gYWN0aXZlUXVlcnkoKTtcbiAgaWYgKCFxIHx8IG5leHRRdWVyeURlbGF5ID4gMCkgcmV0dXJuIGZhbHNlO1xuXG4gIGlmIChhbnN3ZXJJZCA9PT0gcS50YXJnZXRBbnN3ZXJJZCkge1xuICAgIC8vIFZlcmlmaWVkIGNvcnJlY3QgZmFjdCFcbiAgICBjb3JyZWN0Q291bnQgKz0gMTtcbiAgICBjb25zdCBzcGVlZFJhdGlvID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMSwgdGltZUxlZnQgLyBxLnRpbWVMaW1pdCkpO1xuICAgIGNvbnN0IHNwZWVkQm9udXMgPSBNYXRoLnJvdW5kKHNwZWVkUmF0aW8gKiAxNTApO1xuICAgIGNvbnN0IGVhcm5lZCA9IHEucG9pbnRzQmFzZSArIHNwZWVkQm9udXM7XG4gICAgc2NvcmUgKz0gZWFybmVkO1xuICAgIHN0cmVzcyA9IE1hdGgubWF4KDAsIHN0cmVzcyAtIDYpO1xuXG4gICAgY2xvc2VEaWFncmFtTW9kYWwoKTtcbiAgICBwbGF5U2Z4KCdzdGFtcCcpO1xuICAgIHBsYXlTZngoJ2NoaW1lJyk7XG4gICAgZnguc3Bhd25WZXJpZmllZEJ1cnN0KGNsaWVudFgsIGNsaWVudFkpO1xuICAgIHNob3dTdGFtcChgVkVSSUZJRUQhICske2Vhcm5lZH1gLCBmYWxzZSwgMC45KTtcbiAgICBuZXh0UXVlcnlEZWxheSA9IDAuOTU7XG4gICAgdXBkYXRlSHVkKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICAvLyBXcm9uZyBmYWN0IGNsaWNrZWQgLT4gcmVwb3J0ZXIgc3RyZXNzICsgaW5rIHNwbGF0dGVyIVxuICB3cm9uZ0NvdW50ICs9IDE7XG4gIHNjb3JlID0gTWF0aC5tYXgoMCwgc2NvcmUgLSA0MCk7XG4gIHN0cmVzcyA9IE1hdGgubWluKE1BWF9TVFJFU1MsIHN0cmVzcyArIDI1KTtcbiAgcGxheVNmeCgnaW5rX3NwbGFzaCcsIHsgaml0dGVyOiAwLjA4IH0pO1xuICBmeC5hZGRJbmtTcGxhdHRlcihzdHJlc3MgLyBNQVhfU1RSRVNTKTtcbiAgc2hvd1N0YW1wKCdXUk9ORyBGQUNUISAtNDAnLCB0cnVlLCAwLjc1KTtcbiAgdXBkYXRlSHVkKCk7XG5cbiAgaWYgKHN0cmVzcyA+PSBNQVhfU1RSRVNTKSB7XG4gICAgZmluaXNoU2hpZnQodHJ1ZSk7XG4gIH1cbiAgcmV0dXJuIGZhbHNlO1xufVxuXG5mdW5jdGlvbiBoYW5kbGVNaXNzZWREZWFkbGluZSgpOiB2b2lkIHtcbiAgd3JvbmdDb3VudCArPSAxO1xuICBzY29yZSA9IE1hdGgubWF4KDAsIHNjb3JlIC0gNjApO1xuICBzdHJlc3MgPSBNYXRoLm1pbihNQVhfU1RSRVNTLCBzdHJlc3MgKyAzNCk7XG4gIGNsb3NlRGlhZ3JhbU1vZGFsKCk7XG4gIHBsYXlTZngoJ2lua19zcGxhc2gnKTtcbiAgZnguYWRkSW5rU3BsYXR0ZXIoc3RyZXNzIC8gTUFYX1NUUkVTUyk7XG4gIHNob3dTdGFtcCgnREVBRExJTkUgTUlTU0VEIScsIHRydWUsIDAuOTUpO1xuICB1cGRhdGVIdWQoKTtcblxuICBpZiAoc3RyZXNzID49IE1BWF9TVFJFU1MpIHtcbiAgICBmaW5pc2hTaGlmdCh0cnVlKTtcbiAgfSBlbHNlIHtcbiAgICBuZXh0UXVlcnlEZWxheSA9IDEuMDtcbiAgfVxufVxuXG5mdW5jdGlvbiBmaW5pc2hTaGlmdChidXJuZWRPdXQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgY2xvc2VEaWFncmFtTW9kYWwoKTtcbiAgZnguc2V0VXJnZW50UHVsc2UoMCk7XG5cbiAgaWYgKHNjb3JlID4gaGlnaFNjb3JlKSB7XG4gICAgaGlnaFNjb3JlID0gc2NvcmU7XG4gICAgdm9pZCBzYXZlU3RhdGUoJ2hpZ2hfc2NvcmUnLCBoaWdoU2NvcmUpO1xuICB9XG5cbiAgY29uc3QgdG90YWxBdHRlbXB0cyA9IGNvcnJlY3RDb3VudCArIHdyb25nQ291bnQ7XG4gIGNvbnN0IGFjY3VyYWN5ID0gdG90YWxBdHRlbXB0cyA+IDAgPyBNYXRoLnJvdW5kKChjb3JyZWN0Q291bnQgLyB0b3RhbEF0dGVtcHRzKSAqIDEwMCkgOiAxMDA7XG5cbiAgZ2FtZW92ZXJTdGFtcC50ZXh0Q29udGVudCA9IGJ1cm5lZE91dCA/ICdJTksgT1ZFUkxPQUQhJyA6ICdQUkVTUyBSRUFEWSEnO1xuICBnYW1lb3ZlclN0YW1wLmNsYXNzTGlzdC50b2dnbGUoJ3N0cmVzc2VkJywgYnVybmVkT3V0KTtcbiAgZ2FtZW92ZXJUaXRsZS50ZXh0Q29udGVudCA9IGJ1cm5lZE91dCA/ICdQcmVzcyBEZWFkbGluZSBCbG93biEnIDogJ1NoaWZ0IENvbXBsZXRlISc7XG4gIGdhbWVvdmVyU3VidGl0bGUudGV4dENvbnRlbnQgPSBidXJuZWRPdXRcbiAgICA/ICdUb28gbWFueSBpbmsgc3BsYXR0ZXJzIGhpdCB0aGUgZGVza1x1MjAxNGp1bXAgc3RyYWlnaHQgdG8gdGhlIGZhc3Rlc3QgdGV4dCBmZWF0dXJlIG5leHQgc2hpZnQhJ1xuICAgIDogJ0NyaXNwIGZhY3QtY2hlY2tpbmchIFRoZSBtb3JuaW5nIGVkaXRpb24gd2VudCB0byBwcmludCByaWdodCBvbiB0aW1lLic7XG5cbiAgZmluYWxTY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHNjb3JlKTtcbiAgZmluYWxBY2N1cmFjeUVsLnRleHRDb250ZW50ID0gYCR7YWNjdXJhY3l9JWA7XG4gIGZpbmFsVmVyaWZpZWRFbC50ZXh0Q29udGVudCA9IGAke2NvcnJlY3RDb3VudH0gLyAke3NoaWZ0UXVlcmllcy5sZW5ndGh9YDtcbiAgZmluYWxCZXN0RWwudGV4dENvbnRlbnQgPSBTdHJpbmcoaGlnaFNjb3JlKTtcblxuICBpZiAoIWJ1cm5lZE91dCkge1xuICAgIHBsYXlTZngoJ3NoaWZ0X2NvbXBsZXRlJyk7XG4gICAgZnguc3Bhd25WZXJpZmllZEJ1cnN0KCk7XG4gIH1cblxuICBnYW1lb3Zlck92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIHVwZGF0ZUJlc3RCYWRnZSgpO1xufVxuXG5mdW5jdGlvbiB1cGRhdGVCZXN0QmFkZ2UoKTogdm9pZCB7XG4gIGlmIChoaWdoU2NvcmUgPiAwKSB7XG4gICAgdGl0bGVCZXN0U2NvcmUuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgY29uc3Qgc3BhbiA9IHRpdGxlQmVzdFNjb3JlLnF1ZXJ5U2VsZWN0b3IoJ3NwYW4nKTtcbiAgICBpZiAoc3Bhbikgc3Bhbi50ZXh0Q29udGVudCA9IFN0cmluZyhoaWdoU2NvcmUpO1xuICB9XG59XG5cbmZ1bmN0aW9uIHN0YXJ0U2hpZnQoKTogdm9pZCB7XG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gIHNjcmVlbiA9ICdwbGF5aW5nJztcbiAgcGF1c2VkID0gZmFsc2U7XG4gIHNjb3JlID0gMDtcbiAgc3RyZXNzID0gMDtcbiAgY29ycmVjdENvdW50ID0gMDtcbiAgd3JvbmdDb3VudCA9IDA7XG4gIHF1ZXJ5SW5kZXggPSAwO1xuICBuZXh0UXVlcnlEZWxheSA9IDA7XG4gIHN0YW1wVGltZXIgPSAwO1xuICB0aWNrQWNjdW0gPSAwO1xuICBzaGlmdFF1ZXJpZXMgPSBidWlsZFNoaWZ0UXVldWUoKTtcbiAgdGltZUxlZnQgPSBzaGlmdFF1ZXJpZXNbMF0udGltZUxpbWl0O1xuXG4gIGZ4LmNsZWFyQmxvdHMoKTtcbiAgZnguc2V0VXJnZW50UHVsc2UoMCk7XG4gIGNsb3NlRGlhZ3JhbU1vZGFsKCk7XG4gIHN0YW1wT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgdGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICBnYW1lb3Zlck92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIGh1ZEJhci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgcXVlcnlCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIGRlc2tTdGFnZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICBuYXZpZ2F0ZVRvKCd0b2MnLCB0cnVlKTtcbiAgcGxheVNmeCgncGFnZV9mbGlwJyk7XG4gIHVwZGF0ZUh1ZCgpO1xufVxuXG5mdW5jdGlvbiBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKDAuMSwgTWF0aC5tYXgoMCwgZHQpKTtcbiAgZngudXBkYXRlKGNsYW1wZWREdCk7XG5cbiAgaWYgKHN0YW1wVGltZXIgPiAwKSB7XG4gICAgc3RhbXBUaW1lciAtPSBjbGFtcGVkRHQ7XG4gICAgaWYgKHN0YW1wVGltZXIgPD0gMCkge1xuICAgICAgc3RhbXBPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIGlmIChzY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhcGF1c2VkKSB7XG4gICAgaWYgKG5leHRRdWVyeURlbGF5ID4gMCkge1xuICAgICAgbmV4dFF1ZXJ5RGVsYXkgLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKG5leHRRdWVyeURlbGF5IDw9IDApIHtcbiAgICAgICAgbmV4dFF1ZXJ5RGVsYXkgPSAwO1xuICAgICAgICBhZHZhbmNlT3JGaW5pc2hTaGlmdCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aW1lTGVmdCAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGltZUxlZnQgPD0gNy4wICYmIHRpbWVMZWZ0ID4gMCkge1xuICAgICAgICBjb25zdCB0aWNrSW50ZXJ2YWwgPSB0aW1lTGVmdCA8PSAzLjAgPyAwLjM1IDogMC42NTtcbiAgICAgICAgdGlja0FjY3VtICs9IGNsYW1wZWREdDtcbiAgICAgICAgaWYgKHRpY2tBY2N1bSA+PSB0aWNrSW50ZXJ2YWwpIHtcbiAgICAgICAgICB0aWNrQWNjdW0gLT0gdGlja0ludGVydmFsO1xuICAgICAgICAgIHBsYXlTZngoJ3RpY2snLCB7IHZvbHVtZTogdGltZUxlZnQgPD0gMy4wID8gMC45IDogMC42IH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAodGltZUxlZnQgPD0gMCkge1xuICAgICAgICB0aW1lTGVmdCA9IDA7XG4gICAgICAgIGhhbmRsZU1pc3NlZERlYWRsaW5lKCk7XG4gICAgICB9XG4gICAgICB1cGRhdGVIdWQoKTtcbiAgICB9XG4gIH1cblxuICBmeC5yZW5kZXIoKTtcbn1cblxuLy8gRXZlbnQgZGVsZWdhdGlvbiBmb3IgYm9vayBzcHJlYWQgJiBtb2RhbCBjbGlja3NcbmZ1bmN0aW9uIGhhbmRsZUludGVyYWN0aXZlQ2xpY2soZTogTW91c2VFdmVudCk6IHZvaWQge1xuICBjb25zdCB0YXJnZXQgPSBlLnRhcmdldCBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gIGlmICghdGFyZ2V0KSByZXR1cm47XG5cbiAgY29uc3Qgem9vbUJ0biA9IHRhcmdldC5jbG9zZXN0PEhUTUxFbGVtZW50PignW2RhdGEtem9vbS1wYWdlXScpO1xuICBpZiAoem9vbUJ0bikge1xuICAgIG9wZW5EaWFncmFtTW9kYWwoTnVtYmVyKHpvb21CdG4uZGF0YXNldC56b29tUGFnZSkpO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGNvbnN0IGJvbGRKdW1wID0gdGFyZ2V0LmNsb3Nlc3Q8SFRNTEVsZW1lbnQ+KCdbZGF0YS1qdW1wLWdsb3NzYXJ5XScpO1xuICBpZiAoYm9sZEp1bXApIHtcbiAgICBuYXZpZ2F0ZVRvKCdnbG9zc2FyeScpO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGNvbnN0IG5hdkp1bXAgPSB0YXJnZXQuY2xvc2VzdDxIVE1MRWxlbWVudD4oJ1tkYXRhLW5hdi1qdW1wXScpO1xuICBpZiAobmF2SnVtcCAmJiBuYXZKdW1wLmRhdGFzZXQubmF2SnVtcCkge1xuICAgIG5hdmlnYXRlVG8obmF2SnVtcC5kYXRhc2V0Lm5hdkp1bXApO1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGNvbnN0IGZhY3RCdG4gPSB0YXJnZXQuY2xvc2VzdDxIVE1MRWxlbWVudD4oJ1tkYXRhLWZhY3QtaWRdJyk7XG4gIGlmIChmYWN0QnRuICYmIGZhY3RCdG4uZGF0YXNldC5mYWN0SWQpIHtcbiAgICBzdWJtaXRGYWN0KGZhY3RCdG4uZGF0YXNldC5mYWN0SWQsIGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgfVxufVxuXG5kb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm9vay1zcHJlYWQnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBoYW5kbGVJbnRlcmFjdGl2ZUNsaWNrKTtcbm1vZGFsRGlhZ3JhbUJvZHkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBoYW5kbGVJbnRlcmFjdGl2ZUNsaWNrKTtcblxuZm9yIChjb25zdCB0YWIgb2YgYm9va1RhYnMpIHtcbiAgdGFiLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGNvbnN0IG5hdiA9IHRhYi5kYXRhc2V0Lm5hdjtcbiAgICBpZiAobmF2KSBuYXZpZ2F0ZVRvKG5hdik7XG4gIH0pO1xufVxuXG5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHN0YXJ0U2hpZnQpO1xuYnRuUGxheUFnYWluLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgc3RhcnRTaGlmdCk7XG5idG5DbG9zZU1vZGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgY2xvc2VEaWFncmFtTW9kYWwpO1xuZGlhZ3JhbU1vZGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgaWYgKGUudGFyZ2V0ID09PSBkaWFncmFtTW9kYWwpIGNsb3NlRGlhZ3JhbU1vZGFsKCk7XG59KTtcblxuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgdG9nZ2xlTXV0ZSgpO1xuICB1cGRhdGVNdXRlSWNvbigpO1xufSk7XG5cbi8vIEtleWJvYXJkIHNob3J0Y3V0cyBmb3Igc25hcHB5IGRlc2t0b3AgcGxheVxud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnICYmICFkaWFncmFtTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgIGNsb3NlRGlhZ3JhbU1vZGFsKCk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmIChzY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzdGFydFNoaWZ0KCk7XG4gICAgfVxuICAgIHJldHVybjtcbiAgfVxuICBjb25zdCBrID0gZS5rZXkudG9Mb3dlckNhc2UoKTtcbiAgaWYgKGsgPT09ICd0JykgbmF2aWdhdGVUbygndG9jJyk7XG4gIGVsc2UgaWYgKGsgPT09ICcxJykgbmF2aWdhdGVUbygncGFnZToxNCcpO1xuICBlbHNlIGlmIChrID09PSAnMicpIG5hdmlnYXRlVG8oJ3BhZ2U6MjgnKTtcbiAgZWxzZSBpZiAoayA9PT0gJzMnKSBuYXZpZ2F0ZVRvKCdwYWdlOjQyJyk7XG4gIGVsc2UgaWYgKGsgPT09ICc0JykgbmF2aWdhdGVUbygncGFnZTo1NicpO1xuICBlbHNlIGlmIChrID09PSAnZycpIG5hdmlnYXRlVG8oJ2dsb3NzYXJ5Jyk7XG4gIGVsc2UgaWYgKGsgPT09ICdpJykgbmF2aWdhdGVUbygnaW5kZXgnKTtcbn0pO1xuXG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgKCkgPT4ge1xuICBmeC5yZXNpemUoKTtcbn0pO1xuXG4vLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nIGFuZCBpbnNwZWN0aW9uXG5jb25zdCBnYW1lSGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICBnZXQgc3RhdGUoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW4sXG4gICAgICBzY29yZSxcbiAgICAgIGhpZ2hTY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLm1heCgwLCBNYXRoLmNlaWwoKE1BWF9TVFJFU1MgLSBzdHJlc3MpIC8gMjUpKSxcbiAgICAgIHN0cmVzcyxcbiAgICAgIG1heFN0cmVzczogTUFYX1NUUkVTUyxcbiAgICAgIHRpbWVMZWZ0OiBOdW1iZXIodGltZUxlZnQudG9GaXhlZCgyKSksXG4gICAgICBxdWVyeUluZGV4LFxuICAgICAgdG90YWxRdWVyaWVzOiBzaGlmdFF1ZXJpZXMubGVuZ3RoLFxuICAgICAgY29ycmVjdENvdW50LFxuICAgICAgd3JvbmdDb3VudCxcbiAgICAgIGN1cnJlbnRWaWV3LFxuICAgICAgY3VycmVudFBhZ2U6IGN1cnJlbnRQYWdlTnVtLFxuICAgICAgYWN0aXZlUXVlcnlJZDogYWN0aXZlUXVlcnkoKT8uaWQgPz8gbnVsbCxcbiAgICAgIHBsYXllcjogeyB4OiBjdXJyZW50UGFnZU51bSwgeTogc3RyZXNzIH0sXG4gICAgfTtcbiAgfSxcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjA1KSk7XG4gICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICBzdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgfVxuICB9LFxuICBwYXVzZSgpOiB2b2lkIHtcbiAgICBwYXVzZWQgPSB0cnVlO1xuICB9LFxuICByZXN1bWUoKTogdm9pZCB7XG4gICAgcGF1c2VkID0gZmFsc2U7XG4gIH0sXG4gIHN0YXJ0U2hpZnQsXG4gIG5hdmlnYXRlKHRhcmdldDogc3RyaW5nKTogdm9pZCB7XG4gICAgbmF2aWdhdGVUbyh0YXJnZXQsIHRydWUpO1xuICB9LFxuICBzdWJtaXRGYWN0KGFuc3dlcklkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICByZXR1cm4gc3VibWl0RmFjdChhbnN3ZXJJZCk7XG4gIH0sXG59O1xuXG53aW5kb3cuZ2FtZSA9IGdhbWVIYW5kbGU7XG5cbi8vIEFuaW1hdGlvbiBsb29wXG5sZXQgbGFzdEZyYW1lTXMgPSBwZXJmb3JtYW5jZS5ub3coKTtcbmZ1bmN0aW9uIGxvb3Aobm93TXM6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCBkdCA9IChub3dNcyAtIGxhc3RGcmFtZU1zKSAvIDEwMDA7XG4gIGxhc3RGcmFtZU1zID0gbm93TXM7XG4gIHN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGxvb3ApO1xufVxuXG4vLyBCb290XG52b2lkIGxvYWRTdGF0ZTxudW1iZXI+KCdoaWdoX3Njb3JlJywgMCkudGhlbigoc2F2ZWQpID0+IHtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShzYXZlZCkgJiYgc2F2ZWQgPiAwKSB7XG4gICAgaGlnaFNjb3JlID0gc2F2ZWQ7XG4gICAgdXBkYXRlQmVzdEJhZGdlKCk7XG4gIH1cbn0pO1xudm9pZCBpbml0QXVkaW9Bc3NldHMoKTtcbnVwZGF0ZU11dGVJY29uKCk7XG5yZXF1ZXN0QW5pbWF0aW9uRnJhbWUobG9vcCk7XG4iXSwKICAibWFwcGluZ3MiOiAiOztBQTREQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEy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R0QsTUFBTSxhQUF5QjtBQUFBLElBQzdCLElBQUksUUFBMkI7QUFDN0IsYUFBTztBQUFBLFFBQ0w7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsT0FBTyxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sYUFBYSxVQUFVLEVBQUUsQ0FBQztBQUFBLFFBQ3hEO0FBQUEsUUFDQSxXQUFXO0FBQUEsUUFDWCxVQUFVLE9BQU8sU0FBUyxRQUFRLENBQUMsQ0FBQztBQUFBLFFBQ3BDO0FBQUEsUUFDQSxjQUFjLGFBQWE7QUFBQSxRQUMzQjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxhQUFhO0FBQUEsUUFDYixlQUFlLFlBQVksR0FBRyxNQUFNO0FBQUEsUUFDcEMsUUFBUSxFQUFFLEdBQUcsZ0JBQWdCLEdBQUcsT0FBTztBQUFBLE1BQ3pDO0FBQUEsSUFDRjtBQUFBLElBQ0EsSUFBSSxTQUF1QjtBQUN6QixZQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsSUFBSSxDQUFDO0FBQ25ELFlBQU0sS0FBSyxVQUFVO0FBQ3JCLGVBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLHVCQUFlLEVBQUU7QUFBQSxNQUNuQjtBQUFBLElBQ0Y7QUFBQSxJQUNBLFFBQWM7QUFDWixlQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0EsU0FBZTtBQUNiLGVBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLElBQ0EsU0FBUyxRQUFzQjtBQUM3QixpQkFBVyxRQUFRLElBQUk7QUFBQSxJQUN6QjtBQUFBLElBQ0EsV0FBVyxVQUEyQjtBQUNwQyxhQUFPLFdBQVcsUUFBUTtBQUFBLElBQzVCO0FBQUEsRUFDRjtBQUVBLFNBQU8sT0FBTztBQUdkLE1BQUksY0FBYyxZQUFZLElBQUk7QUFDbEMsV0FBUyxLQUFLLE9BQXFCO0FBQ2pDLFVBQU0sTUFBTSxRQUFRLGVBQWU7QUFDbkMsa0JBQWM7QUFDZCxtQkFBZSxFQUFFO0FBQ2pCLDBCQUFzQixJQUFJO0FBQUEsRUFDNUI7QUFHQSxPQUFLLFVBQWtCLGNBQWMsQ0FBQyxFQUFFLEtBQUssQ0FBQyxVQUFVO0FBQ3RELFFBQUksT0FBTyxTQUFTLEtBQUssS0FBSyxRQUFRLEdBQUc7QUFDdkMsa0JBQVk7QUFDWixzQkFBZ0I7QUFBQSxJQUNsQjtBQUFBLEVBQ0YsQ0FBQztBQUNELE9BQUssZ0JBQWdCO0FBQ3JCLGlCQUFlO0FBQ2Ysd0JBQXNCLElBQUk7IiwKICAibmFtZXMiOiBbImxvYWRlZCJdCn0K
