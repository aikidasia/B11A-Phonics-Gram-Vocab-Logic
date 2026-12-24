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

  // ../tmp/pf-build-phaser-shim-8LC8io/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-8LC8io/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/data/cues.ts
  var ACT_TITLES = {
    1: "Act I: Opening Rehearsal",
    2: "Act II: Spotlight Timing",
    3: "Act III: Split Quotations"
  };
  var DIALOGUE_CUES = [
    // =========================================================================
    // ACT 1: Basic Direct Dialogue (Speaker tag at start or end)
    // =========================================================================
    {
      id: "act1_cue1",
      act: 1,
      actTitle: ACT_TITLES[1],
      cueNumber: 1,
      speaker: "pip",
      speakerName: "Pip",
      spokenBubble: "Let's rehearse the opening!",
      completedLine: `Pip said, "Let's rehearse the opening!"`,
      directorTip: `Place a comma after the speaker tag, wrap the spoken words in quotes, and tap "let's" to capitalize it.`,
      parSeconds: 28,
      tokens: [
        { kind: "text", text: "Pip said" },
        {
          kind: "slot",
          id: "s1",
          expected: ",",
          role: "tag_comma",
          hint: 'Put a comma right after the speaker tag ("Pip said,") before the quote begins.',
          spaceAfter: true
        },
        {
          kind: "slot",
          id: "s2",
          expected: '"',
          role: "open_quote",
          hint: "Place an opening quotation mark (\u201C) right before the first spoken word."
        },
        {
          kind: "cap",
          id: "c1",
          lower: "let's",
          upper: "Let's",
          expectedUpper: true,
          hint: `Capitalize the first word inside a quotation ("Let's").`,
          spaceAfter: true
        },
        { kind: "text", text: "rehearse the opening" },
        {
          kind: "slot",
          id: "s3",
          expected: "!",
          role: "inside_exclamation",
          hint: "Pip is excited! Put an exclamation point (!) inside the closing quotation mark."
        },
        {
          kind: "slot",
          id: "s4",
          expected: '"',
          role: "close_quote",
          hint: "Close the spoken words with a quotation mark (\u201D) after the exclamation point."
        }
      ]
    },
    {
      id: "act1_cue2",
      act: 1,
      actTitle: ACT_TITLES[1],
      cueNumber: 2,
      speaker: "barnaby",
      speakerName: "Barnaby",
      spokenBubble: "Where is my lucky hat?",
      completedLine: '"Where is my lucky hat?" asked Barnaby.',
      directorTip: "Wrap Barnaby's question in quotation marks, with the question mark inside and a period at the end.",
      parSeconds: 26,
      tokens: [
        {
          kind: "slot",
          id: "s1",
          expected: '"',
          role: "open_quote",
          hint: "Start Barnaby's spoken words with an opening quotation mark (\u201C)."
        },
        { kind: "text", text: "Where is my lucky hat" },
        {
          kind: "slot",
          id: "s2",
          expected: "?",
          role: "inside_question",
          hint: "Barnaby is asking a question\u2014place a question mark (?) inside the closing quotes."
        },
        {
          kind: "slot",
          id: "s3",
          expected: '"',
          role: "close_quote",
          hint: "Close the quotation marks (\u201D) right after the question mark.",
          spaceAfter: true
        },
        { kind: "text", text: "asked Barnaby" },
        {
          kind: "slot",
          id: "s4",
          expected: ".",
          role: "end_period",
          hint: "Finish the whole sentence with a period (.) after the speaker tag."
        }
      ]
    },
    {
      id: "act1_cue3",
      act: 1,
      actTitle: ACT_TITLES[1],
      cueNumber: 3,
      speaker: "pip",
      speakerName: "Pip",
      spokenBubble: "It is right behind the curtain.",
      completedLine: '"It is right behind the curtain," replied Pip.',
      directorTip: "When a statement comes before the speaker tag, use a comma inside the closing quotes instead of a period!",
      parSeconds: 26,
      tokens: [
        {
          kind: "slot",
          id: "s1",
          expected: '"',
          role: "open_quote",
          hint: "Open the spoken dialogue with a quotation mark (\u201C)."
        },
        { kind: "text", text: "It is right behind the curtain" },
        {
          kind: "slot",
          id: "s2",
          expected: ",",
          role: "inside_comma",
          hint: 'Use a comma (,) inside the closing quotes before "replied Pip" \u2014 not a period!'
        },
        {
          kind: "slot",
          id: "s3",
          expected: '"',
          role: "close_quote",
          hint: "Place the closing quotation mark (\u201D) right after the comma.",
          spaceAfter: true
        },
        { kind: "text", text: "replied Pip" },
        {
          kind: "slot",
          id: "s4",
          expected: ".",
          role: "end_period",
          hint: 'End the sentence with a period (.) after "replied Pip".'
        }
      ]
    },
    // =========================================================================
    // ACT 2: Inside-the-Quote Punctuation & Varied End Marks
    // =========================================================================
    {
      id: "act2_cue4",
      act: 2,
      actTitle: ACT_TITLES[2],
      cueNumber: 4,
      speaker: "barnaby",
      speakerName: "Barnaby",
      spokenBubble: "The stage lights look bright tonight.",
      completedLine: 'Barnaby cheered, "The stage lights look bright tonight."',
      directorTip: "Remember: periods go INSIDE the closing quotation marks, and capitalize the start of the quote!",
      parSeconds: 26,
      tokens: [
        { kind: "text", text: "Barnaby cheered" },
        {
          kind: "slot",
          id: "s1",
          expected: ",",
          role: "tag_comma",
          hint: 'Add a comma (,) after "Barnaby cheered" to introduce the quote.',
          spaceAfter: true
        },
        {
          kind: "slot",
          id: "s2",
          expected: '"',
          role: "open_quote",
          hint: "Place an opening quotation mark (\u201C) before the spoken words."
        },
        {
          kind: "cap",
          id: "c1",
          lower: "the",
          upper: "The",
          expectedUpper: true,
          hint: `Capitalize "The" because it starts Barnaby's quoted sentence.`,
          spaceAfter: true
        },
        { kind: "text", text: "stage lights look bright tonight" },
        {
          kind: "slot",
          id: "s3",
          expected: ".",
          role: "inside_period",
          hint: "Put the period (.) INSIDE the closing quotation marks."
        },
        {
          kind: "slot",
          id: "s4",
          expected: '"',
          role: "close_quote",
          hint: "Close the quotation with a quotation mark (\u201D) after the period."
        }
      ]
    },
    {
      id: "act2_cue5",
      act: 2,
      actTitle: ACT_TITLES[2],
      cueNumber: 5,
      speaker: "pip",
      speakerName: "Pip",
      spokenBubble: "Watch out for that wobbly prop!",
      completedLine: '"Watch out for that wobbly prop!" warned Pip.',
      directorTip: "An urgent warning keeps its exclamation point inside the quotes, followed by a period at the very end.",
      parSeconds: 24,
      tokens: [
        {
          kind: "slot",
          id: "s1",
          expected: '"',
          role: "open_quote",
          hint: "Begin Pip's warning with an opening quotation mark (\u201C)."
        },
        { kind: "text", text: "Watch out for that wobbly prop" },
        {
          kind: "slot",
          id: "s2",
          expected: "!",
          role: "inside_exclamation",
          hint: "Use an exclamation point (!) inside the closing quotes for Pip's urgent warning."
        },
        {
          kind: "slot",
          id: "s3",
          expected: '"',
          role: "close_quote",
          hint: "Place the closing quotation mark (\u201D) right after the exclamation point.",
          spaceAfter: true
        },
        { kind: "text", text: "warned Pip" },
        {
          kind: "slot",
          id: "s4",
          expected: ".",
          role: "end_period",
          hint: 'Add a period (.) at the end of "warned Pip."'
        }
      ]
    },
    {
      id: "act2_cue6",
      act: 2,
      actTitle: ACT_TITLES[2],
      cueNumber: 6,
      speaker: "barnaby",
      speakerName: "Barnaby",
      spokenBubble: "Are the seats all filled?",
      completedLine: 'Barnaby wondered, "Are the seats all filled?"',
      directorTip: "Introduce the question with a comma after the speaker tag, and tuck the question mark inside the quotes.",
      parSeconds: 24,
      tokens: [
        { kind: "text", text: "Barnaby wondered" },
        {
          kind: "slot",
          id: "s1",
          expected: ",",
          role: "tag_comma",
          hint: 'Place a comma (,) right after "Barnaby wondered".',
          spaceAfter: true
        },
        {
          kind: "slot",
          id: "s2",
          expected: '"',
          role: "open_quote",
          hint: "Start Barnaby's question with an opening quotation mark (\u201C)."
        },
        { kind: "text", text: "Are the seats all filled" },
        {
          kind: "slot",
          id: "s3",
          expected: "?",
          role: "inside_question",
          hint: "Put the question mark (?) INSIDE the closing quotation marks."
        },
        {
          kind: "slot",
          id: "s4",
          expected: '"',
          role: "close_quote",
          hint: "Finish with a closing quotation mark (\u201D) after the question mark."
        }
      ]
    },
    // =========================================================================
    // ACT 3: Split Quotations (Grand Finale)
    // =========================================================================
    {
      id: "act3_cue7",
      act: 3,
      actTitle: ACT_TITLES[3],
      cueNumber: 7,
      speaker: "pip",
      speakerName: "Pip",
      spokenBubble: "If we hurry, we'll make the curtain!",
      completedLine: `"If we hurry," whispered Pip, "we'll make the curtain!"`,
      directorTip: `Split quotation! Because it's ONE sentence, put a comma after "whispered Pip" and keep "we'll" lowercase.`,
      parSeconds: 34,
      tokens: [
        {
          kind: "slot",
          id: "s1",
          expected: '"',
          role: "open_quote",
          hint: "Open the first part of Pip's line with a quotation mark (\u201C)."
        },
        { kind: "text", text: "If we hurry" },
        {
          kind: "slot",
          id: "s2",
          expected: ",",
          role: "inside_comma",
          hint: "Place a comma (,) inside the first closing quote before the speaker tag."
        },
        {
          kind: "slot",
          id: "s3",
          expected: '"',
          role: "close_quote",
          hint: 'Close the first half of the quote (\u201D) before "whispered Pip".',
          spaceAfter: true
        },
        { kind: "text", text: "whispered Pip" },
        {
          kind: "slot",
          id: "s4",
          expected: ",",
          role: "split_comma",
          hint: 'Use a comma (,) after "whispered Pip" because the same sentence continues!',
          spaceAfter: true
        },
        {
          kind: "slot",
          id: "s5",
          expected: '"',
          role: "open_quote",
          hint: "Re-open quotation marks (\u201C) for the second half of Pip's line."
        },
        { kind: "text", text: "we'll make the curtain" },
        {
          kind: "slot",
          id: "s6",
          expected: "!",
          role: "inside_exclamation",
          hint: "End Pip's excited line with an exclamation point (!) inside the quotes."
        },
        {
          kind: "slot",
          id: "s7",
          expected: '"',
          role: "close_quote",
          hint: "Close the final quotation mark (\u201D) after the exclamation point."
        }
      ]
    },
    {
      id: "act3_cue8",
      act: 3,
      actTitle: ACT_TITLES[3],
      cueNumber: 8,
      speaker: "barnaby",
      speakerName: "Barnaby",
      spokenBubble: "Take a deep breath. It's time for our bow!",
      completedLine: `"Take a deep breath," smiled Barnaby. "It's time for our bow!"`,
      directorTip: `Two separate sentences! Put a period after "smiled Barnaby" and capitalize "It's" to begin the new sentence.`,
      parSeconds: 36,
      tokens: [
        {
          kind: "slot",
          id: "s1",
          expected: '"',
          role: "open_quote",
          hint: "Start Barnaby's first sentence with an opening quotation mark (\u201C)."
        },
        { kind: "text", text: "Take a deep breath" },
        {
          kind: "slot",
          id: "s2",
          expected: ",",
          role: "inside_comma",
          hint: 'Place a comma (,) inside the closing quotes before "smiled Barnaby".'
        },
        {
          kind: "slot",
          id: "s3",
          expected: '"',
          role: "close_quote",
          hint: "Close the first quote (\u201D) right after the comma.",
          spaceAfter: true
        },
        { kind: "text", text: "smiled Barnaby" },
        {
          kind: "slot",
          id: "s4",
          expected: ".",
          role: "split_period",
          hint: 'The first sentence is finished\u2014put a period (.) after "smiled Barnaby" before the new sentence.',
          spaceAfter: true
        },
        {
          kind: "slot",
          id: "s5",
          expected: '"',
          role: "open_quote",
          hint: "Open quotation marks (\u201C) for Barnaby's second sentence."
        },
        {
          kind: "cap",
          id: "c1",
          lower: "it's",
          upper: "It's",
          expectedUpper: true,
          hint: `Capitalize "It's" because it starts a brand-new sentence after the period!`,
          spaceAfter: true
        },
        { kind: "text", text: "time for our bow" },
        {
          kind: "slot",
          id: "s6",
          expected: "!",
          role: "inside_exclamation",
          hint: "Add an exclamation point (!) inside the closing quotes for the grand finale!"
        },
        {
          kind: "slot",
          id: "s7",
          expected: '"',
          role: "close_quote",
          hint: "Close the final quotation mark (\u201D) after the exclamation point."
        }
      ]
    }
  ];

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
  var TheaterAudio = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.65,
        muteStorageKey: "curtain_call_quotes_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      try {
        const result = await this.manager.load({
          bgm: "assets/audio/bgm_theater.mp3"
        });
        this.bgmLoaded = result.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    toggleMute() {
      const next = !this.manager.isMuted();
      this.manager.setMuted(next);
      return next;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    getSfxNodes() {
      if (this.manager.isMuted()) return null;
      this.manager.unlock();
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || ctx.state === "closed") return null;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {
        });
      }
      return { ctx, out };
    }
    /** Warm wooden-block tap when picking up a punctuation tile. */
    playPickup() {
      const nodes = this.getSfxNodes();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.055);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.075);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.08);
    }
    /** Crisp brass typewriter snap when placing a punctuation tile into a slot. */
    playSnap() {
      const nodes = this.getSfxNodes();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.06);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.26, now + 5e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.07);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.075);
      const ping = ctx.createOscillator();
      const pingGain = ctx.createGain();
      ping.type = "triangle";
      ping.frequency.setValueAtTime(1180, now);
      pingGain.gain.setValueAtTime(1e-3, now);
      pingGain.gain.linearRampToValueAtTime(0.12, now + 4e-3);
      pingGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      ping.connect(pingGain);
      pingGain.connect(out);
      ping.start(now);
      ping.stop(now + 0.095);
    }
    /** Soft pluck when clearing a tile from a slot or toggling capitalization. */
    playSoftPop() {
      const nodes = this.getSfxNodes();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(460, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.07);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 6e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.08);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.085);
    }
    /** Clean UI button click. */
    playClick() {
      const nodes = this.getSfxNodes();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.045);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 5e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.055);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.06);
    }
    /** Gentle, warm two-note woodwind "hmm" when a slot needs adjustment. */
    playGentleHmm() {
      const nodes = this.getSfxNodes();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const notes = [
        { freq: 311.13, start: 0, dur: 0.14 },
        // Eb4
        { freq: 277.18, start: 0.14, dur: 0.22 }
        // Db4
      ];
      for (const n of notes) {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(n.freq, now + n.start);
        osc.frequency.linearRampToValueAtTime(n.freq * 0.96, now + n.start + n.dur);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(900, now + n.start);
        gain.gain.setValueAtTime(1e-3, now + n.start);
        gain.gain.linearRampToValueAtTime(0.22, now + n.start + 0.025);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + n.start + n.dur);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(now + n.start);
        osc.stop(now + n.start + n.dur + 0.02);
      }
    }
    /** Shimmering golden spotlight spark chime arpeggio on solving a cue! */
    playSparkChime() {
      const nodes = this.getSfxNodes();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const freqs = [523.25, 659.25, 783.99, 1046.5, 1174.66];
      freqs.forEach((f, idx) => {
        const t = now + idx * 0.065;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.2, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.36);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    }
    /** Expressive puppet voice syllables when performing a line smoothly! */
    playPuppetVoice(speaker, endingChar, syllableCount = 7) {
      const nodes = this.getSfxNodes();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const isBear = speaker === "barnaby";
      const baseFreq = isBear ? 195 : 370;
      const scale = [1, 1.122, 1.26, 1.335, 1.498];
      for (let i = 0; i < syllableCount; i++) {
        const t = now + 0.16 + i * 0.15;
        const isLast = i === syllableCount - 1;
        let ratio = scale[(i * 2 + (isBear ? 0 : 1)) % scale.length];
        if (isLast && endingChar === "?") ratio = 1.68;
        if (isLast && endingChar === "!") ratio = 1.5;
        const freq = baseFreq * ratio;
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = isBear ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq * 0.94, t);
        osc.frequency.exponentialRampToValueAtTime(
          isLast && endingChar === "?" ? freq * 1.22 : freq * 1.03,
          t + 0.1
        );
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(isBear ? 620 : 1280, t);
        filter.Q.setValueAtTime(1.8, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(isBear ? 0.28 : 0.22, t + 0.018);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.125);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.135);
      }
    }
    /** Warm theater applause & celebratory fanfare on Act or Show completion. */
    playApplause() {
      const nodes = this.getSfxNodes();
      if (!nodes) return;
      const { ctx, out } = nodes;
      const now = ctx.currentTime;
      const duration = 1.4;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        const env = Math.sin(i / sampleCount * Math.PI);
        const flutter = 0.65 + 0.35 * Math.sin(i * 38e-4) * Math.cos(i * 71e-4);
        data[i] = (Math.random() * 2 - 1) * env * flutter;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const bandpass = ctx.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.frequency.setValueAtTime(1350, now);
      bandpass.Q.setValueAtTime(0.9, now);
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(1e-3, now);
      noiseGain.gain.linearRampToValueAtTime(0.24, now + 0.25);
      noiseGain.gain.exponentialRampToValueAtTime(1e-3, now + duration);
      noise.connect(bandpass);
      bandpass.connect(noiseGain);
      noiseGain.connect(out);
      noise.start(now);
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + i * 0.05;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.14, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.85);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.9);
      });
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/scenes/StageScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var MOOD_FRAME = {
    idle: 0,
    talking: 1,
    happy: 2,
    confused: 3
  };
  var StageScene = class extends import_phaser.default.Scene {
    bg;
    spotlightGraphics;
    barnaby;
    pip;
    sparkEmitter;
    bubbleContainer;
    bubbleBg;
    bubbleSpeakerLabel;
    bubbleText;
    activeSpeaker = "pip";
    barnabyMood = "idle";
    pipMood = "idle";
    isSpeaking = false;
    speakTimer = 0;
    simTime = 0;
    spotlightPulse = 0;
    bubbleVisible = false;
    bubbleStr = "";
    bubbleGold = false;
    // Cached layout anchor positions
    stageCenterY = 260;
    barnabyBaseX = 320;
    pipBaseX = 960;
    puppetBaseY = 340;
    puppetScale = 0.5;
    stageHeightRatio = 0.56;
    onReadyCb;
    constructor(events) {
      super({ key: "StageScene" });
      this.onReadyCb = events?.onReady;
    }
    preload() {
      this.load.image("stage_bg", "assets/backgrounds/stage_bg.png");
      this.load.spritesheet("barnaby", "assets/sprites/barnaby_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("pip", "assets/sprites/pip_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.simTime = 0;
      this.isSpeaking = false;
      this.speakTimer = 0;
      this.spotlightPulse = 0;
      this.barnabyMood = "idle";
      this.pipMood = "idle";
      if (!this.textures.exists("gold_spark")) {
        const canvasTex = this.textures.createCanvas("gold_spark", 32, 32);
        if (canvasTex) {
          const ctx = canvasTex.getContext();
          const grad = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
          grad.addColorStop(0, "rgba(255, 252, 224, 1)");
          grad.addColorStop(0.35, "rgba(255, 214, 92, 0.95)");
          grad.addColorStop(0.7, "rgba(255, 168, 38, 0.35)");
          grad.addColorStop(1, "rgba(255, 140, 0, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 32, 32);
          ctx.fillStyle = "#fffbe6";
          ctx.beginPath();
          ctx.moveTo(16, 2);
          ctx.lineTo(19, 13);
          ctx.lineTo(30, 16);
          ctx.lineTo(19, 19);
          ctx.lineTo(16, 30);
          ctx.lineTo(13, 19);
          ctx.lineTo(2, 16);
          ctx.lineTo(13, 13);
          ctx.closePath();
          ctx.fill();
          canvasTex.refresh();
        }
      }
      this.bg = this.add.image(0, 0, "stage_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.spotlightGraphics = this.add.graphics().setDepth(2);
      this.spotlightGraphics.setBlendMode(import_phaser.default.BlendModes.ADD);
      this.barnaby = this.add.sprite(0, 0, "barnaby", 0).setOrigin(0.5, 0.88).setDepth(4);
      this.pip = this.add.sprite(0, 0, "pip", 0).setOrigin(0.5, 0.88).setFlipX(true).setDepth(4);
      this.sparkEmitter = this.add.particles(0, 0, "gold_spark", {
        speed: { min: 70, max: 240 },
        angle: { min: 200, max: 340 },
        scale: { start: 1, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: { min: 650, max: 1200 },
        gravityY: 160,
        rotate: { min: 0, max: 360 },
        blendMode: "ADD",
        emitting: false
      });
      this.sparkEmitter.setDepth(8);
      this.bubbleContainer = this.add.container(0, 0).setDepth(10).setVisible(false);
      this.bubbleBg = this.add.graphics();
      this.bubbleSpeakerLabel = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#8c2d19",
        fontStyle: "bold"
      }).setOrigin(0.5, 0);
      this.bubbleText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        color: "#2b1810",
        align: "center",
        wordWrap: { width: 320 }
      }).setOrigin(0.5, 0.5);
      this.bubbleContainer.add([this.bubbleBg, this.bubbleSpeakerLabel, this.bubbleText]);
      this.layout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.onReadyCb?.();
    }
    setStageHeightRatio(ratio) {
      this.stageHeightRatio = ratio;
      if (this.bg) {
        this.layout(this.scale.width, this.scale.height);
      }
    }
    layout(width, height) {
      if (!this.bg || !this.barnaby || !this.pip) return;
      const isCompactPhone = height < 460 || width < 640;
      const visibleStageH = height * this.stageHeightRatio;
      const bgScaleX = width / 2048;
      const bgScaleY = Math.max(visibleStageH * 1.14, height * 0.62) / 1024;
      const bgScale = Math.max(bgScaleX, bgScaleY);
      this.bg.setScale(bgScale);
      this.bg.setPosition(width * 0.5, visibleStageH * 0.52);
      this.stageCenterY = visibleStageH * 0.52;
      this.puppetBaseY = visibleStageH * (isCompactPhone ? 0.98 : 0.94);
      const spread = Math.min(width * 0.25, isCompactPhone ? 180 : 285);
      this.barnabyBaseX = width * 0.5 - spread;
      this.pipBaseX = width * 0.5 + spread;
      const targetPuppetHeight = import_phaser.default.Math.Clamp(visibleStageH * (isCompactPhone ? 0.72 : 0.66), 130, 290);
      this.puppetScale = targetPuppetHeight / 512;
      this.barnaby.setScale(this.puppetScale);
      this.pip.setScale(this.puppetScale);
      this.updatePuppetPositions();
      this.redrawSpotlights(width, visibleStageH);
      this.redrawSpeechBubble(width, visibleStageH);
    }
    setCuePresentation(speaker, spokenBubble, showBubble = true) {
      this.activeSpeaker = speaker;
      this.barnabyMood = "idle";
      this.pipMood = "idle";
      this.isSpeaking = false;
      this.bubbleStr = spokenBubble;
      this.bubbleGold = false;
      this.bubbleVisible = showBubble;
      if (this.barnaby && this.pip) {
        this.barnaby.setFrame(MOOD_FRAME.idle);
        this.pip.setFrame(MOOD_FRAME.idle);
        this.redrawSpotlights(this.scale.width, this.scale.height * this.stageHeightRatio);
        this.redrawSpeechBubble(this.scale.width, this.scale.height * this.stageHeightRatio);
      }
    }
    setMoods(barnaby, pip) {
      this.barnabyMood = barnaby;
      this.pipMood = pip;
      if (this.barnaby) this.barnaby.setFrame(MOOD_FRAME[barnaby]);
      if (this.pip) this.pip.setFrame(MOOD_FRAME[pip]);
    }
    getMoods() {
      return { barnaby: this.barnabyMood, pip: this.pipMood };
    }
    playSuccessPerformance(speaker, completedLine) {
      this.activeSpeaker = speaker;
      this.isSpeaking = true;
      this.speakTimer = 1.65;
      this.spotlightPulse = 1;
      this.bubbleStr = completedLine;
      this.bubbleGold = true;
      this.bubbleVisible = true;
      if (speaker === "barnaby") {
        this.barnabyMood = "talking";
        this.pipMood = "happy";
      } else {
        this.pipMood = "talking";
        this.barnabyMood = "happy";
      }
      if (this.barnaby && this.pip) {
        this.barnaby.setFrame(MOOD_FRAME[this.barnabyMood]);
        this.pip.setFrame(MOOD_FRAME[this.pipMood]);
        this.redrawSpeechBubble(this.scale.width, this.scale.height * this.stageHeightRatio);
        const sx = speaker === "barnaby" ? this.barnabyBaseX : this.pipBaseX;
        const sy = this.puppetBaseY - 310 * this.puppetScale;
        this.sparkEmitter.explode(24, sx, sy);
      }
    }
    playConfusedReaction(speaker) {
      this.isSpeaking = false;
      if (speaker === "barnaby") {
        this.barnabyMood = "confused";
        this.pipMood = "idle";
      } else {
        this.pipMood = "confused";
        this.barnabyMood = "idle";
      }
      if (this.barnaby) this.barnaby.setFrame(MOOD_FRAME[this.barnabyMood]);
      if (this.pip) this.pip.setFrame(MOOD_FRAME[this.pipMood]);
    }
    playCurtainCallCelebration() {
      this.isSpeaking = false;
      this.barnabyMood = "happy";
      this.pipMood = "happy";
      this.bubbleVisible = false;
      this.spotlightPulse = 1.2;
      if (this.barnaby && this.pip) {
        this.barnaby.setFrame(MOOD_FRAME.happy);
        this.pip.setFrame(MOOD_FRAME.happy);
        this.bubbleContainer.setVisible(false);
        const midX = this.scale.width * 0.5;
        const y = this.puppetBaseY - 110;
        this.sparkEmitter.explode(24, this.barnabyBaseX, y);
        this.sparkEmitter.explode(24, this.pipBaseX, y);
        this.sparkEmitter.explode(28, midX, y - 35);
      }
    }
    hideSpeechBubble() {
      this.bubbleVisible = false;
      if (this.bubbleContainer) {
        this.bubbleContainer.setVisible(false);
      }
    }
    /** Deterministic step helper used by both Phaser update and window.game.sim(). */
    step(dtSeconds) {
      if (!this.barnaby || !this.pip) return;
      this.simTime += dtSeconds;
      if (this.spotlightPulse > 0) {
        this.spotlightPulse = Math.max(0, this.spotlightPulse - dtSeconds * 0.85);
        this.redrawSpotlights(this.scale.width, this.scale.height * this.stageHeightRatio);
      }
      if (this.isSpeaking) {
        this.speakTimer -= dtSeconds;
        const mouthOpen = Math.floor(this.simTime * 8) % 2 === 0;
        const activeSprite = this.activeSpeaker === "barnaby" ? this.barnaby : this.pip;
        if (this.speakTimer > 0) {
          activeSprite.setFrame(mouthOpen ? MOOD_FRAME.talking : MOOD_FRAME.idle);
        } else {
          this.isSpeaking = false;
          this.barnabyMood = "happy";
          this.pipMood = "happy";
          this.barnaby.setFrame(MOOD_FRAME.happy);
          this.pip.setFrame(MOOD_FRAME.happy);
        }
      }
      this.updatePuppetPositions();
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.step(dt);
    }
    updatePuppetPositions() {
      const t = this.simTime;
      const bSpeak = this.isSpeaking && this.activeSpeaker === "barnaby";
      const pSpeak = this.isSpeaking && this.activeSpeaker === "pip";
      const bBob = bSpeak ? Math.abs(Math.sin(t * 11)) * -12 : this.barnabyMood === "happy" ? Math.abs(Math.sin(t * 7)) * -8 : Math.sin(t * 2.1) * 4;
      const pBob = pSpeak ? Math.abs(Math.sin(t * 11.5)) * -12 : this.pipMood === "happy" ? Math.abs(Math.sin(t * 7.2 + 0.6)) * -8 : Math.sin(t * 2.3 + 1.4) * 4;
      const bTilt = bSpeak ? Math.sin(t * 9) * 0.06 : this.barnabyMood === "confused" ? -0.07 : Math.sin(t * 1.4) * 0.02;
      const pTilt = pSpeak ? Math.sin(t * 9.5) * 0.06 : this.pipMood === "confused" ? 0.07 : Math.sin(t * 1.5 + 1.1) * 0.02;
      this.barnaby.setPosition(this.barnabyBaseX, this.puppetBaseY + bBob);
      this.barnaby.setRotation(bTilt);
      this.pip.setPosition(this.pipBaseX, this.puppetBaseY + pBob);
      this.pip.setRotation(pTilt);
    }
    redrawSpotlights(width, visibleStageH) {
      if (!this.spotlightGraphics) return;
      this.spotlightGraphics.clear();
      const activeX = this.activeSpeaker === "barnaby" ? this.barnabyBaseX : this.pipBaseX;
      const otherX = this.activeSpeaker === "barnaby" ? this.pipBaseX : this.barnabyBaseX;
      const topY = -20;
      const floorY = visibleStageH * 1.05;
      const coneHalfW = Math.min(width * 0.2, 220);
      const mainAlpha = 0.17 + this.spotlightPulse * 0.14;
      this.spotlightGraphics.fillStyle(16765545, mainAlpha);
      this.spotlightGraphics.beginPath();
      this.spotlightGraphics.moveTo(activeX - 24, topY);
      this.spotlightGraphics.lineTo(activeX + 24, topY);
      this.spotlightGraphics.lineTo(activeX + coneHalfW, floorY);
      this.spotlightGraphics.lineTo(activeX - coneHalfW, floorY);
      this.spotlightGraphics.closePath();
      this.spotlightGraphics.fillPath();
      this.spotlightGraphics.fillStyle(16773560, mainAlpha * 0.65);
      this.spotlightGraphics.beginPath();
      this.spotlightGraphics.moveTo(activeX - 10, topY);
      this.spotlightGraphics.lineTo(activeX + 10, topY);
      this.spotlightGraphics.lineTo(activeX + coneHalfW * 0.52, floorY);
      this.spotlightGraphics.lineTo(activeX - coneHalfW * 0.52, floorY);
      this.spotlightGraphics.closePath();
      this.spotlightGraphics.fillPath();
      this.spotlightGraphics.fillStyle(16767370, 0.06 + this.spotlightPulse * 0.08);
      this.spotlightGraphics.beginPath();
      this.spotlightGraphics.moveTo(otherX - 18, topY);
      this.spotlightGraphics.lineTo(otherX + 18, topY);
      this.spotlightGraphics.lineTo(otherX + coneHalfW * 0.72, floorY);
      this.spotlightGraphics.lineTo(otherX - coneHalfW * 0.72, floorY);
      this.spotlightGraphics.closePath();
      this.spotlightGraphics.fillPath();
    }
    redrawSpeechBubble(width, visibleStageH) {
      if (!this.bubbleContainer) return;
      if (!this.bubbleVisible || !this.bubbleStr) {
        this.bubbleContainer.setVisible(false);
        return;
      }
      const isCompact = visibleStageH < 240 || width < 640;
      const maxTextW = Math.min(width * 0.44, isCompact ? 260 : 340);
      this.bubbleSpeakerLabel.setFontSize(isCompact ? 11 : 13);
      this.bubbleSpeakerLabel.setText(
        this.activeSpeaker === "barnaby" ? "BARNABY SAYS" : "PIP SAYS"
      );
      this.bubbleText.setFontSize(isCompact ? 15 : 19);
      this.bubbleText.setWordWrapWidth(maxTextW, true);
      this.bubbleText.setText(this.bubbleStr);
      const padX = isCompact ? 16 : 22;
      const padY = isCompact ? 10 : 14;
      const labelH = this.bubbleSpeakerLabel.height + 4;
      const bw = Math.max(this.bubbleText.width + padX * 2, isCompact ? 150 : 200);
      const bh = labelH + this.bubbleText.height + padY * 2;
      this.bubbleBg.clear();
      this.bubbleBg.fillStyle(1706246, 0.35);
      this.bubbleBg.fillRoundedRect(-bw / 2 + 3, -bh / 2 + 4, bw, bh, 16);
      this.bubbleBg.fillStyle(this.bubbleGold ? 16774609 : 16643815, 0.96);
      this.bubbleBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 16);
      this.bubbleBg.lineStyle(this.bubbleGold ? 3 : 2, this.bubbleGold ? 15051061 : 10181170, 1);
      this.bubbleBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 16);
      const tailDir = this.activeSpeaker === "barnaby" ? -1 : 1;
      const tailX = tailDir * Math.min(bw * 0.28, 60);
      this.bubbleBg.fillStyle(this.bubbleGold ? 16774609 : 16643815, 0.96);
      this.bubbleBg.beginPath();
      this.bubbleBg.moveTo(tailX - 10, bh / 2 - 2);
      this.bubbleBg.lineTo(tailX + 10, bh / 2 - 2);
      this.bubbleBg.lineTo(tailX + tailDir * 14, bh / 2 + 12);
      this.bubbleBg.closePath();
      this.bubbleBg.fillPath();
      this.bubbleSpeakerLabel.setPosition(0, -bh / 2 + padY - 2);
      this.bubbleText.setPosition(0, -bh / 2 + padY + labelH + this.bubbleText.height / 2);
      const anchorX = import_phaser.default.Math.Clamp(
        width * 0.5 + (this.activeSpeaker === "barnaby" ? -width * 0.05 : width * 0.05),
        bw / 2 + 18,
        width - bw / 2 - 18
      );
      const anchorY = import_phaser.default.Math.Clamp(
        visibleStageH * (isCompact ? 0.36 : 0.33),
        bh / 2 + (isCompact ? 42 : 58),
        visibleStageH - bh / 2 - 26
      );
      this.bubbleContainer.setPosition(anchorX, anchorY);
      this.bubbleContainer.setVisible(true);
    }
  };

  // src/ui/TeleprompterUI.ts
  var TRAY_MARKS = [
    { mark: '"', display: "\u201C \u201D", label: "Quote" },
    { mark: ",", display: ",", label: "Comma" },
    { mark: ".", display: ".", label: "Period" },
    { mark: "?", display: "?", label: "Question" },
    { mark: "!", display: "!", label: "Exclaim" }
  ];
  var TeleprompterUI = class {
    audio;
    cb;
    root;
    hudEl;
    hudActLabel;
    hudCueLabel;
    hudStarsLabel;
    hudScoreLabel;
    muteBtn;
    titleOverlay;
    startBtn;
    deskEl;
    deskCueTag;
    deskTempoFill;
    deskTempoLabel;
    prompterLineEl;
    feedbackEl;
    trayEl;
    rehearseBtn;
    clearBtn;
    modalOverlay;
    modalTitle;
    modalSubtitle;
    modalStats;
    modalBtn;
    currentCue = null;
    slotValues = /* @__PURE__ */ new Map();
    slotLocked = /* @__PURE__ */ new Set();
    capStates = /* @__PURE__ */ new Map();
    selectedSlotId = null;
    attemptsOnCue = 0;
    cueElapsed = 0;
    isLockedPerforming = false;
    screen = "title";
    // Drag state
    dragMark = null;
    dragSourceSlotId = null;
    dragGhost = null;
    dragActive = false;
    dragStartX = 0;
    dragStartY = 0;
    keyHandler;
    constructor(audio, cb) {
      this.audio = audio;
      this.cb = cb;
      this.root = document.getElementById("ui-root");
      this.hudEl = document.getElementById("hud-bar");
      this.hudActLabel = document.getElementById("hud-act");
      this.hudCueLabel = document.getElementById("hud-cue");
      this.hudStarsLabel = document.getElementById("hud-stars");
      this.hudScoreLabel = document.getElementById("hud-score");
      this.muteBtn = document.getElementById("btn-mute");
      this.titleOverlay = document.getElementById("title-overlay");
      this.startBtn = document.getElementById("btn-start");
      this.deskEl = document.getElementById("teleprompter-desk");
      this.deskCueTag = document.getElementById("desk-cue-tag");
      this.deskTempoFill = document.getElementById("tempo-fill");
      this.deskTempoLabel = document.getElementById("tempo-label");
      this.prompterLineEl = document.getElementById("prompter-line");
      this.feedbackEl = document.getElementById("director-feedback");
      this.trayEl = document.getElementById("tile-tray");
      this.rehearseBtn = document.getElementById("btn-rehearse");
      this.clearBtn = document.getElementById("btn-clear");
      this.modalOverlay = document.getElementById("modal-overlay");
      this.modalTitle = document.getElementById("modal-title");
      this.modalSubtitle = document.getElementById("modal-subtitle");
      this.modalStats = document.getElementById("modal-stats");
      this.modalBtn = document.getElementById("btn-modal-action");
      this.bindStaticEvents();
      this.renderTray();
      this.keyHandler = (e) => this.handleKeyDown(e);
      window.addEventListener("keydown", this.keyHandler);
    }
    setReadyToStart() {
      this.startBtn.disabled = false;
    }
    bindStaticEvents() {
      this.startBtn.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.playClick();
        this.cb.onStartGame();
      });
      this.muteBtn.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.updateMuteButton(muted);
      });
      this.rehearseBtn.addEventListener("click", () => {
        if (this.isLockedPerforming || this.screen !== "playing") return;
        this.audio.unlockAndStartBgm();
        this.checkCueSubmission();
      });
      this.clearBtn.addEventListener("click", () => {
        if (this.isLockedPerforming || this.screen !== "playing" || !this.currentCue) return;
        this.audio.playSoftPop();
        for (const tok of this.currentCue.tokens) {
          if (tok.kind === "slot" && !this.slotLocked.has(tok.id)) {
            this.slotValues.delete(tok.id);
          }
        }
        this.selectFirstEmptySlot();
        this.renderPrompterLine();
        this.setFeedback(this.currentCue.directorTip, "neutral");
      });
      this.modalBtn.addEventListener("click", () => {
        this.audio.playClick();
        if (this.screen === "act_complete") {
          this.cb.onContinueAct();
        } else if (this.screen === "gameover") {
          this.cb.onRestartShow();
        }
      });
      window.addEventListener("pointermove", (e) => this.handlePointerMove(e));
      window.addEventListener("pointerup", (e) => this.handlePointerUp(e));
      window.addEventListener("pointercancel", () => this.cancelDrag());
    }
    updateMuteButton(muted) {
      this.muteBtn.textContent = muted ? "\u{1F507} Muted" : "\u{1F50A} Sound";
      this.muteBtn.setAttribute("aria-pressed", String(muted));
    }
    setScreen(screen) {
      this.screen = screen;
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.hudEl.classList.toggle("hidden", screen === "title");
      this.deskEl.classList.toggle("hidden", screen !== "playing");
      this.modalOverlay.classList.toggle(
        "hidden",
        screen !== "act_complete" && screen !== "gameover"
      );
    }
    updateHud(act, cueIndex, totalCues, stars, maxStars, score) {
      const roman = act === 1 ? "I" : act === 2 ? "II" : "III";
      this.hudActLabel.textContent = `Act ${roman}`;
      this.hudCueLabel.textContent = `Cue ${cueIndex + 1} / ${totalCues}`;
      this.hudStarsLabel.textContent = `\u2605 ${stars} / ${maxStars}`;
      this.hudScoreLabel.textContent = `${score} pts`;
    }
    loadCue(cue) {
      this.currentCue = cue;
      this.slotValues.clear();
      this.slotLocked.clear();
      this.capStates.clear();
      this.attemptsOnCue = 0;
      this.cueElapsed = 0;
      this.isLockedPerforming = false;
      for (const tok of cue.tokens) {
        if (tok.kind === "cap") {
          this.capStates.set(tok.id, !tok.expectedUpper);
        }
      }
      this.deskCueTag.textContent = `${cue.actTitle} \xB7 Cue ${cue.cueNumber}`;
      this.rehearseBtn.disabled = false;
      this.rehearseBtn.textContent = "Rehearse!";
      this.clearBtn.disabled = false;
      this.selectFirstEmptySlot();
      this.renderPrompterLine();
      this.setFeedback(cue.directorTip, "neutral");
      this.updateTempoBar();
    }
    tick(dtSeconds) {
      if (this.screen !== "playing" || !this.currentCue || this.isLockedPerforming) return;
      this.cueElapsed += dtSeconds;
      this.updateTempoBar();
    }
    updateTempoBar() {
      if (!this.currentCue) return;
      const pct = Math.max(0, 1 - this.cueElapsed / this.currentCue.parSeconds);
      this.deskTempoFill.style.width = `${Math.round(pct * 100)}%`;
      if (pct > 0.05) {
        this.deskTempoLabel.textContent = "Timing Bonus Ready";
        this.deskTempoFill.classList.remove("expired");
      } else {
        this.deskTempoLabel.textContent = "Take Your Time";
        this.deskTempoFill.classList.add("expired");
      }
    }
    showActCompleteModal(act, actStars, totalScore) {
      const roman = act === 1 ? "I" : act === 2 ? "II" : "III";
      const nextRoman = act === 1 ? "II" : "III";
      this.modalTitle.textContent = `Act ${roman} Complete!`;
      this.modalSubtitle.textContent = act === 1 ? "Bravo! Barnaby and Pip nailed their opening lines!" : "Splendid spotlight timing! Ready for split quotations in Act III?";
      this.modalStats.innerHTML = `
      <div class="stat-pill"><span>Act Stars</span><strong>\u2605 ${actStars} / 9</strong></div>
      <div class="stat-pill"><span>Total Score</span><strong>${totalScore} pts</strong></div>
    `;
      this.modalBtn.textContent = `Start Act ${nextRoman}`;
      this.setScreen("act_complete");
    }
    showCurtainCallModal(totalStars, maxStars, totalScore) {
      this.modalTitle.textContent = "Standing Ovation!";
      this.modalSubtitle.textContent = "Every quotation mark, comma, and end mark hit its mark. Barnaby & Pip take their final bow!";
      this.modalStats.innerHTML = `
      <div class="stat-pill"><span>Total Stars</span><strong>\u2605 ${totalStars} / ${maxStars}</strong></div>
      <div class="stat-pill"><span>Final Score</span><strong>${totalScore} pts</strong></div>
    `;
      this.modalBtn.textContent = "Encore! Play Again";
      this.setScreen("gameover");
    }
    getAttempts() {
      return this.attemptsOnCue;
    }
    /** Helper for automated verification & accessibility testing. */
    solveCurrentCue() {
      if (!this.currentCue || this.isLockedPerforming || this.screen !== "playing") return;
      for (const tok of this.currentCue.tokens) {
        if (tok.kind === "slot") {
          this.slotValues.set(tok.id, tok.expected);
        } else if (tok.kind === "cap") {
          this.capStates.set(tok.id, tok.expectedUpper);
        }
      }
      this.renderPrompterLine();
      this.checkCueSubmission();
    }
    renderTray() {
      this.trayEl.innerHTML = "";
      for (const item of TRAY_MARKS) {
        const tile = document.createElement("button");
        tile.type = "button";
        tile.className = "tray-tile";
        tile.dataset.mark = item.mark;
        tile.innerHTML = `<span class="tile-glyph">${item.display}</span><span class="tile-name">${item.label}</span>`;
        tile.addEventListener("pointerdown", (e) => {
          if (this.isLockedPerforming || this.screen !== "playing") return;
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.audio.playPickup();
          this.beginDrag(item.mark, null, e.clientX, e.clientY, item.display);
        });
        this.trayEl.appendChild(tile);
      }
    }
    beginDrag(mark, sourceSlotId, clientX, clientY, glyphText) {
      this.cancelDrag();
      this.dragMark = mark;
      this.dragSourceSlotId = sourceSlotId;
      this.dragActive = false;
      this.dragStartX = clientX;
      this.dragStartY = clientY;
      const ghost = document.createElement("div");
      ghost.className = "drag-ghost hidden";
      ghost.textContent = glyphText;
      ghost.style.left = `${clientX}px`;
      ghost.style.top = `${clientY}px`;
      document.body.appendChild(ghost);
      this.dragGhost = ghost;
    }
    handlePointerMove(e) {
      if (!this.dragMark || !this.dragGhost) return;
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      if (!this.dragActive && Math.hypot(dx, dy) > 8) {
        this.dragActive = true;
        this.dragGhost.classList.remove("hidden");
      }
      if (this.dragActive) {
        this.dragGhost.style.left = `${e.clientX}px`;
        this.dragGhost.style.top = `${e.clientY}px`;
        this.highlightDropTarget(e.clientX, e.clientY);
      }
    }
    handlePointerUp(e) {
      if (!this.dragMark) return;
      const mark = this.dragMark;
      const sourceSlotId = this.dragSourceSlotId;
      const wasDragging = this.dragActive;
      this.cancelDrag();
      if (wasDragging) {
        const targetSlotId = this.findSlotAtPoint(e.clientX, e.clientY);
        if (targetSlotId && !this.slotLocked.has(targetSlotId)) {
          if (sourceSlotId && sourceSlotId !== targetSlotId && !this.slotLocked.has(sourceSlotId)) {
            this.slotValues.delete(sourceSlotId);
          }
          this.placeMarkInSlot(targetSlotId, mark);
        } else if (sourceSlotId && !this.slotLocked.has(sourceSlotId)) {
          this.slotValues.delete(sourceSlotId);
          this.audio.playSoftPop();
          this.selectedSlotId = sourceSlotId;
          this.renderPrompterLine();
        }
      } else {
        if (!sourceSlotId) {
          const target = this.selectedSlotId && !this.slotLocked.has(this.selectedSlotId) ? this.selectedSlotId : this.getFirstEmptySlotId();
          if (target) {
            this.placeMarkInSlot(target, mark);
          }
        } else if (!this.slotLocked.has(sourceSlotId)) {
          this.slotValues.delete(sourceSlotId);
          this.audio.playSoftPop();
          this.selectedSlotId = sourceSlotId;
          this.renderPrompterLine();
        }
      }
    }
    cancelDrag() {
      this.dragMark = null;
      this.dragSourceSlotId = null;
      this.dragActive = false;
      if (this.dragGhost) {
        this.dragGhost.remove();
        this.dragGhost = null;
      }
      this.prompterLineEl.querySelectorAll(".drop-slot.drag-over").forEach((el) => el.classList.remove("drag-over"));
    }
    findSlotAtPoint(x, y) {
      const slots = this.prompterLineEl.querySelectorAll(".drop-slot");
      let bestId = null;
      let bestDist = 42;
      slots.forEach((slot) => {
        const rect = slot.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const inside = x >= rect.left - 10 && x <= rect.right + 10 && y >= rect.top - 10 && y <= rect.bottom + 10;
        const dist = Math.hypot(x - cx, y - cy);
        if (inside || dist < bestDist) {
          bestDist = inside ? 0 : dist;
          bestId = slot.dataset.slotId || null;
        }
      });
      return bestId;
    }
    highlightDropTarget(x, y) {
      const targetId = this.findSlotAtPoint(x, y);
      this.prompterLineEl.querySelectorAll(".drop-slot").forEach((slot) => {
        slot.classList.toggle("drag-over", slot.dataset.slotId === targetId);
      });
    }
    placeMarkInSlot(slotId, mark) {
      this.slotValues.set(slotId, mark);
      this.audio.playSnap();
      this.selectNextEmptySlotAfter(slotId);
      this.renderPrompterLine();
    }
    getFirstEmptySlotId() {
      if (!this.currentCue) return null;
      for (const tok of this.currentCue.tokens) {
        if (tok.kind === "slot" && !this.slotValues.has(tok.id)) {
          return tok.id;
        }
      }
      return null;
    }
    selectFirstEmptySlot() {
      this.selectedSlotId = this.getFirstEmptySlotId();
    }
    selectNextEmptySlotAfter(currentId) {
      if (!this.currentCue) return;
      const slots = this.currentCue.tokens.filter((t) => t.kind === "slot");
      const idx = slots.findIndex((s) => s.id === currentId);
      for (let i = idx + 1; i < slots.length; i++) {
        if (!this.slotValues.has(slots[i].id)) {
          this.selectedSlotId = slots[i].id;
          return;
        }
      }
      this.selectedSlotId = this.getFirstEmptySlotId();
    }
    formatDisplayMark(mark, role) {
      if (mark === '"') {
        return role === "open_quote" ? "\u201C" : "\u201D";
      }
      return mark;
    }
    renderPrompterLine(wrongSlotIds, wrongCapIds) {
      if (!this.currentCue) return;
      this.prompterLineEl.innerHTML = "";
      for (const tok of this.currentCue.tokens) {
        if (tok.kind === "text") {
          const span = document.createElement("span");
          span.className = "script-word";
          span.textContent = tok.text;
          this.prompterLineEl.appendChild(span);
        } else if (tok.kind === "cap") {
          const isUpper = this.capStates.get(tok.id) ?? false;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "cap-chip";
          if (isUpper) btn.classList.add("is-upper");
          if (wrongCapIds?.has(tok.id)) btn.classList.add("is-wrong");
          if (this.isLockedPerforming) btn.classList.add("is-correct");
          btn.dataset.capId = tok.id;
          btn.title = "Tap to toggle capitalization";
          btn.innerHTML = `<span class="cap-text">${isUpper ? tok.upper : tok.lower}</span><span class="cap-badge">Aa</span>`;
          btn.addEventListener("click", () => {
            if (this.isLockedPerforming || this.screen !== "playing") return;
            this.audio.unlockAndStartBgm();
            this.audio.playSoftPop();
            this.capStates.set(tok.id, !isUpper);
            this.renderPrompterLine();
          });
          if (tok.spaceAfter) {
            btn.style.marginRight = "10px";
          }
          this.prompterLineEl.appendChild(btn);
        } else if (tok.kind === "slot") {
          const val = this.slotValues.get(tok.id);
          const isLocked = this.slotLocked.has(tok.id);
          const isSelected = this.selectedSlotId === tok.id && !isLocked && !this.isLockedPerforming;
          const isWrong = wrongSlotIds?.has(tok.id) ?? false;
          const slotBtn = document.createElement("button");
          slotBtn.type = "button";
          slotBtn.className = "drop-slot";
          slotBtn.dataset.slotId = tok.id;
          slotBtn.setAttribute("aria-label", `Punctuation slot ${tok.id}`);
          if (val) slotBtn.classList.add("filled");
          if (isSelected) slotBtn.classList.add("selected");
          if (isLocked || this.isLockedPerforming) slotBtn.classList.add("locked");
          if (isWrong) slotBtn.classList.add("wrong");
          if (tok.spaceBefore) slotBtn.style.marginLeft = "10px";
          if (tok.spaceAfter) slotBtn.style.marginRight = "12px";
          slotBtn.textContent = val ? this.formatDisplayMark(val, tok.role) : "\xB7";
          slotBtn.addEventListener("pointerdown", (e) => {
            if (this.isLockedPerforming || isLocked || this.screen !== "playing") return;
            e.preventDefault();
            this.audio.unlockAndStartBgm();
            if (val) {
              this.audio.playPickup();
              this.beginDrag(val, tok.id, e.clientX, e.clientY, this.formatDisplayMark(val, tok.role));
            } else {
              this.audio.playClick();
              this.selectedSlotId = tok.id;
              this.renderPrompterLine();
            }
          });
          this.prompterLineEl.appendChild(slotBtn);
        }
      }
    }
    handleKeyDown(e) {
      if (this.screen !== "playing" || this.isLockedPerforming || !this.currentCue) return;
      if (e.key === "Enter") {
        e.preventDefault();
        this.checkCueSubmission();
        return;
      }
      if (e.key === "Backspace" && this.selectedSlotId && !this.slotLocked.has(this.selectedSlotId)) {
        e.preventDefault();
        this.slotValues.delete(this.selectedSlotId);
        this.audio.playSoftPop();
        this.renderPrompterLine();
        return;
      }
      const validMarks = ['"', ",", ".", "?", "!"];
      if (validMarks.includes(e.key)) {
        e.preventDefault();
        const target = this.selectedSlotId && !this.slotLocked.has(this.selectedSlotId) ? this.selectedSlotId : this.getFirstEmptySlotId();
        if (target) {
          this.placeMarkInSlot(target, e.key);
        }
      }
    }
    checkCueSubmission() {
      if (!this.currentCue) return;
      const slots = this.currentCue.tokens.filter((t) => t.kind === "slot");
      const caps = this.currentCue.tokens.filter((t) => t.kind === "cap");
      const emptySlots = slots.filter((s) => !this.slotValues.has(s.id));
      if (emptySlots.length > 0) {
        this.audio.playGentleHmm();
        this.selectedSlotId = emptySlots[0].id;
        const wrongSet = new Set(emptySlots.map((s) => s.id));
        this.renderPrompterLine(wrongSet);
        this.setFeedback(
          `Fill all glowing slots first (${emptySlots.length} left) before the puppets take their cue!`,
          "warn"
        );
        return;
      }
      this.attemptsOnCue += 1;
      const wrongSlots = [];
      const wrongCaps = [];
      for (const s of slots) {
        const placed = this.slotValues.get(s.id);
        if (placed === s.expected) {
          this.slotLocked.add(s.id);
        } else {
          wrongSlots.push(s);
        }
      }
      for (const c of caps) {
        const isUpper = this.capStates.get(c.id) ?? false;
        if (isUpper !== c.expectedUpper) {
          wrongCaps.push(c);
        }
      }
      if (wrongSlots.length === 0 && wrongCaps.length === 0) {
        this.isLockedPerforming = true;
        this.rehearseBtn.disabled = true;
        this.rehearseBtn.textContent = "On Stage!";
        this.clearBtn.disabled = true;
        this.selectedSlotId = null;
        const starsEarned = this.attemptsOnCue === 1 ? 3 : this.attemptsOnCue === 2 ? 2 : 1;
        const timeBonus = this.cueElapsed <= this.currentCue.parSeconds;
        this.renderPrompterLine();
        this.setFeedback(
          timeBonus ? `Bravo! Spot-On Timing! \u2605 ${starsEarned}/3 \u2014 Listen to ${this.currentCue.speakerName} perform!` : `Bravo! \u2605 ${starsEarned}/3 \u2014 Listen to ${this.currentCue.speakerName} perform!`,
          "success"
        );
        this.cb.onCueSolved(starsEarned, timeBonus, this.currentCue);
        return;
      }
      this.audio.playGentleHmm();
      const wrongSlotSet = new Set(wrongSlots.map((s) => s.id));
      const wrongCapSet = new Set(wrongCaps.map((c) => c.id));
      if (wrongSlots.length > 0) {
        this.selectedSlotId = wrongSlots[0].id;
      }
      this.renderPrompterLine(wrongSlotSet, wrongCapSet);
      const hintMsg = wrongSlots.length > 0 ? `Director's Note: ${wrongSlots[0].hint}` : `Director's Note: ${wrongCaps[0].hint}`;
      this.setFeedback(hintMsg, "warn");
      this.cb.onCueMistake(this.currentCue);
    }
    setFeedback(text, tone) {
      this.feedbackEl.textContent = text;
      this.feedbackEl.classList.remove("tone-neutral", "tone-warn", "tone-success");
      this.feedbackEl.classList.add(`tone-${tone}`);
    }
  };

  // src/main.ts
  var CurtainCallGame = class {
    audio;
    stageScene;
    ui;
    phaserGame;
    screen = "title";
    cueIndex = 0;
    score = 0;
    stars = 0;
    actStars = 0;
    streak = 0;
    performing = false;
    performCountdown = 0;
    paused = false;
    constructor() {
      this.audio = new TheaterAudio();
      this.stageScene = new StageScene({
        onReady: () => {
          this.stageScene.setStageHeightRatio(0.92);
          this.stageScene.setCuePresentation("pip", "", false);
          this.ui.setReadyToStart();
        }
      });
      this.ui = new TeleprompterUI(this.audio, {
        onStartGame: () => this.startShow(),
        onCueSolved: (starsEarned, timeBonus, cue) => this.handleCueSolved(starsEarned, timeBonus, cue),
        onCueMistake: (cue) => this.handleCueMistake(cue),
        onContinueAct: () => this.advanceAfterActModal(),
        onRestartShow: () => this.startShow(),
        onToggleMute: () => this.audio.toggleMute()
      });
      this.ui.updateMuteButton(this.audio.isMuted());
      this.ui.setScreen("title");
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "stage-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#1b0b0c",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [this.stageScene]
      });
      this.phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
      this.audio.preload();
      this.phaserGame.events.on(import_phaser2.default.Core.Events.POST_STEP, (_time, delta) => {
        if (this.paused) return;
        const dt = Math.min(delta / 1e3, 0.05);
        this.stepLogic(dt);
      });
      this.registerDebugHandle();
    }
    getCurrentCue() {
      return DIALOGUE_CUES[Math.min(this.cueIndex, DIALOGUE_CUES.length - 1)];
    }
    startShow() {
      this.cueIndex = 0;
      this.score = 0;
      this.stars = 0;
      this.actStars = 0;
      this.streak = 0;
      this.performing = false;
      this.performCountdown = 0;
      this.screen = "playing";
      this.stageScene.setStageHeightRatio(this.getPlayStageRatio());
      this.ui.setScreen("playing");
      this.loadCurrentCue();
    }
    getPlayStageRatio() {
      return window.innerHeight < 460 ? 0.44 : 0.52;
    }
    loadCurrentCue() {
      const cue = this.getCurrentCue();
      this.performing = false;
      this.performCountdown = 0;
      this.stageScene.setStageHeightRatio(this.getPlayStageRatio());
      this.stageScene.setCuePresentation(cue.speaker, cue.spokenBubble, true);
      this.ui.loadCue(cue);
      this.syncHud();
    }
    handleCueSolved(starsEarned, timeBonus, cue) {
      this.stars += starsEarned;
      this.actStars += starsEarned;
      this.streak += 1;
      const basePts = starsEarned * 150;
      const bonusPts = timeBonus ? 100 : 0;
      const streakPts = Math.min(this.streak - 1, 5) * 25;
      this.score += basePts + bonusPts + streakPts;
      this.performing = true;
      this.performCountdown = 2.05;
      this.audio.playSparkChime();
      const lastChar = cue.spokenBubble.trim().slice(-1);
      const words = cue.spokenBubble.split(/\s+/).length;
      this.audio.playPuppetVoice(cue.speaker, lastChar, Math.min(Math.max(words, 5), 9));
      this.stageScene.playSuccessPerformance(cue.speaker, cue.completedLine);
      this.syncHud();
    }
    handleCueMistake(cue) {
      this.streak = 0;
      this.stageScene.playConfusedReaction(cue.speaker);
    }
    stepLogic(dt) {
      this.ui.tick(dt);
      if (this.performing && this.performCountdown > 0) {
        this.performCountdown -= dt;
        if (this.performCountdown <= 0) {
          this.finishPerformanceAndAdvance();
        }
      }
    }
    finishPerformanceAndAdvance() {
      this.performing = false;
      const finishedCue = this.getCurrentCue();
      const nextIdx = this.cueIndex + 1;
      if (nextIdx >= DIALOGUE_CUES.length) {
        this.screen = "gameover";
        this.stageScene.setStageHeightRatio(0.88);
        this.stageScene.playCurtainCallCelebration();
        this.audio.playApplause();
        this.ui.showCurtainCallModal(this.stars, DIALOGUE_CUES.length * 3, this.score);
        return;
      }
      const nextCue = DIALOGUE_CUES[nextIdx];
      if (nextCue.act !== finishedCue.act) {
        this.cueIndex = nextIdx;
        this.screen = "act_complete";
        this.stageScene.setStageHeightRatio(0.88);
        this.stageScene.playCurtainCallCelebration();
        this.audio.playApplause();
        this.ui.showActCompleteModal(finishedCue.act, this.actStars, this.score);
        this.actStars = 0;
        return;
      }
      this.cueIndex = nextIdx;
      this.loadCurrentCue();
    }
    advanceAfterActModal() {
      this.screen = "playing";
      this.ui.setScreen("playing");
      this.loadCurrentCue();
    }
    syncHud() {
      const cue = this.getCurrentCue();
      this.ui.updateHud(
        cue.act,
        this.cueIndex,
        DIALOGUE_CUES.length,
        this.stars,
        DIALOGUE_CUES.length * 3,
        this.score
      );
    }
    getStateSnapshot() {
      const cue = this.getCurrentCue();
      const moods = this.stageScene.getMoods();
      return {
        screen: this.screen,
        score: this.score,
        stars: this.stars,
        maxStars: DIALOGUE_CUES.length * 3,
        act: cue.act,
        cueIndex: this.cueIndex,
        totalCues: DIALOGUE_CUES.length,
        attemptsOnCue: this.ui.getAttempts(),
        streak: this.streak,
        performing: this.performing,
        muted: this.audio.isMuted(),
        player: {
          activeSpeaker: cue.speaker,
          barnabyMood: moods.barnaby,
          pipMood: moods.pip
        }
      };
    }
    registerDebugHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stageScene.step(dt);
            self.stepLogic(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        solveCurrentCue() {
          self.ui.solveCurrentCue();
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
    new CurtainCallGame();
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLThMQzhpby9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9kYXRhL2N1ZXMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL1N0YWdlU2NlbmUudHMiLCAiLi4vc3JjL3VpL1RlbGVwcm9tcHRlclVJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IERJQUxPR1VFX0NVRVMgfSBmcm9tICcuL2RhdGEvY3Vlcyc7XG5pbXBvcnQgeyBUaGVhdGVyQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IFN0YWdlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9TdGFnZVNjZW5lJztcbmltcG9ydCB7IFRlbGVwcm9tcHRlclVJIH0gZnJvbSAnLi91aS9UZWxlcHJvbXB0ZXJVSSc7XG5pbXBvcnQgeyBEaWFsb2d1ZUN1ZSwgR2FtZVNjcmVlbiwgR2FtZVN0YXRlU25hcHNob3QgfSBmcm9tICcuL3R5cGVzJztcblxuY2xhc3MgQ3VydGFpbkNhbGxHYW1lIHtcbiAgcHJpdmF0ZSBhdWRpbzogVGhlYXRlckF1ZGlvO1xuICBwcml2YXRlIHN0YWdlU2NlbmU6IFN0YWdlU2NlbmU7XG4gIHByaXZhdGUgdWk6IFRlbGVwcm9tcHRlclVJO1xuICBwcml2YXRlIHBoYXNlckdhbWU6IFBoYXNlci5HYW1lO1xuXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBjdWVJbmRleCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHN0YXJzID0gMDtcbiAgcHJpdmF0ZSBhY3RTdGFycyA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBwZXJmb3JtaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgcGVyZm9ybUNvdW50ZG93biA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBUaGVhdGVyQXVkaW8oKTtcblxuICAgIHRoaXMuc3RhZ2VTY2VuZSA9IG5ldyBTdGFnZVNjZW5lKHtcbiAgICAgIG9uUmVhZHk6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zdGFnZVNjZW5lLnNldFN0YWdlSGVpZ2h0UmF0aW8oMC45Mik7XG4gICAgICAgIHRoaXMuc3RhZ2VTY2VuZS5zZXRDdWVQcmVzZW50YXRpb24oJ3BpcCcsICcnLCBmYWxzZSk7XG4gICAgICAgIHRoaXMudWkuc2V0UmVhZHlUb1N0YXJ0KCk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy51aSA9IG5ldyBUZWxlcHJvbXB0ZXJVSSh0aGlzLmF1ZGlvLCB7XG4gICAgICBvblN0YXJ0R2FtZTogKCkgPT4gdGhpcy5zdGFydFNob3coKSxcbiAgICAgIG9uQ3VlU29sdmVkOiAoc3RhcnNFYXJuZWQsIHRpbWVCb251cywgY3VlKSA9PlxuICAgICAgICB0aGlzLmhhbmRsZUN1ZVNvbHZlZChzdGFyc0Vhcm5lZCwgdGltZUJvbnVzLCBjdWUpLFxuICAgICAgb25DdWVNaXN0YWtlOiAoY3VlKSA9PiB0aGlzLmhhbmRsZUN1ZU1pc3Rha2UoY3VlKSxcbiAgICAgIG9uQ29udGludWVBY3Q6ICgpID0+IHRoaXMuYWR2YW5jZUFmdGVyQWN0TW9kYWwoKSxcbiAgICAgIG9uUmVzdGFydFNob3c6ICgpID0+IHRoaXMuc3RhcnRTaG93KCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpLFxuICAgIH0pO1xuXG4gICAgdGhpcy51aS51cGRhdGVNdXRlQnV0dG9uKHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcbiAgICB0aGlzLnVpLnNldFNjcmVlbigndGl0bGUnKTtcblxuICAgIHRoaXMucGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICAgIHBhcmVudDogJ3N0YWdlLWNvbnRhaW5lcicsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJyMxYjBiMGMnLFxuICAgICAgc2NhbGU6IHtcbiAgICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICAgIH0sXG4gICAgICByZW5kZXI6IHtcbiAgICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICB9LFxuICAgICAgc2NlbmU6IFt0aGlzLnN0YWdlU2NlbmVdLFxuICAgIH0pO1xuXG4gICAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gICAgdGhpcy5waGFzZXJHYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG5cbiAgICAvLyBMb2FkIEJHTSBhc3luY2hyb25vdXNseVxuICAgIHRoaXMuYXVkaW8ucHJlbG9hZCgpO1xuXG4gICAgLy8gVXBkYXRlIHRpbWVycyBzbW9vdGhseSB3aXRoIFBoYXNlcidzIHBvc3RzdGVwXG4gICAgdGhpcy5waGFzZXJHYW1lLmV2ZW50cy5vbihQaGFzZXIuQ29yZS5FdmVudHMuUE9TVF9TVEVQLCAoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgICB0aGlzLnN0ZXBMb2dpYyhkdCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlZ2lzdGVyRGVidWdIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3VycmVudEN1ZSgpOiBEaWFsb2d1ZUN1ZSB7XG4gICAgcmV0dXJuIERJQUxPR1VFX0NVRVNbTWF0aC5taW4odGhpcy5jdWVJbmRleCwgRElBTE9HVUVfQ1VFUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0U2hvdygpOiB2b2lkIHtcbiAgICB0aGlzLmN1ZUluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0YXJzID0gMDtcbiAgICB0aGlzLmFjdFN0YXJzID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5wZXJmb3JtaW5nID0gZmFsc2U7XG4gICAgdGhpcy5wZXJmb3JtQ291bnRkb3duID0gMDtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcblxuICAgIHRoaXMuc3RhZ2VTY2VuZS5zZXRTdGFnZUhlaWdodFJhdGlvKHRoaXMuZ2V0UGxheVN0YWdlUmF0aW8oKSk7XG4gICAgdGhpcy51aS5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICB0aGlzLmxvYWRDdXJyZW50Q3VlKCk7XG4gIH1cblxuICBwcml2YXRlIGdldFBsYXlTdGFnZVJhdGlvKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHdpbmRvdy5pbm5lckhlaWdodCA8IDQ2MCA/IDAuNDQgOiAwLjUyO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkQ3VycmVudEN1ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjdWUgPSB0aGlzLmdldEN1cnJlbnRDdWUoKTtcbiAgICB0aGlzLnBlcmZvcm1pbmcgPSBmYWxzZTtcbiAgICB0aGlzLnBlcmZvcm1Db3VudGRvd24gPSAwO1xuICAgIHRoaXMuc3RhZ2VTY2VuZS5zZXRTdGFnZUhlaWdodFJhdGlvKHRoaXMuZ2V0UGxheVN0YWdlUmF0aW8oKSk7XG4gICAgdGhpcy5zdGFnZVNjZW5lLnNldEN1ZVByZXNlbnRhdGlvbihjdWUuc3BlYWtlciwgY3VlLnNwb2tlbkJ1YmJsZSwgdHJ1ZSk7XG4gICAgdGhpcy51aS5sb2FkQ3VlKGN1ZSk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUN1ZVNvbHZlZChzdGFyc0Vhcm5lZDogbnVtYmVyLCB0aW1lQm9udXM6IGJvb2xlYW4sIGN1ZTogRGlhbG9ndWVDdWUpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJzICs9IHN0YXJzRWFybmVkO1xuICAgIHRoaXMuYWN0U3RhcnMgKz0gc3RhcnNFYXJuZWQ7XG4gICAgdGhpcy5zdHJlYWsgKz0gMTtcblxuICAgIGNvbnN0IGJhc2VQdHMgPSBzdGFyc0Vhcm5lZCAqIDE1MDtcbiAgICBjb25zdCBib251c1B0cyA9IHRpbWVCb251cyA/IDEwMCA6IDA7XG4gICAgY29uc3Qgc3RyZWFrUHRzID0gTWF0aC5taW4odGhpcy5zdHJlYWsgLSAxLCA1KSAqIDI1O1xuICAgIHRoaXMuc2NvcmUgKz0gYmFzZVB0cyArIGJvbnVzUHRzICsgc3RyZWFrUHRzO1xuXG4gICAgdGhpcy5wZXJmb3JtaW5nID0gdHJ1ZTtcbiAgICB0aGlzLnBlcmZvcm1Db3VudGRvd24gPSAyLjA1O1xuXG4gICAgLy8gQXVkaW8gY2VsZWJyYXRpb24gKyBleHByZXNzaXZlIHB1cHBldCB2b2ljZVxuICAgIHRoaXMuYXVkaW8ucGxheVNwYXJrQ2hpbWUoKTtcbiAgICBjb25zdCBsYXN0Q2hhciA9IGN1ZS5zcG9rZW5CdWJibGUudHJpbSgpLnNsaWNlKC0xKTtcbiAgICBjb25zdCB3b3JkcyA9IGN1ZS5zcG9rZW5CdWJibGUuc3BsaXQoL1xccysvKS5sZW5ndGg7XG4gICAgdGhpcy5hdWRpby5wbGF5UHVwcGV0Vm9pY2UoY3VlLnNwZWFrZXIsIGxhc3RDaGFyLCBNYXRoLm1pbihNYXRoLm1heCh3b3JkcywgNSksIDkpKTtcblxuICAgIC8vIFZpc3VhbCBzdGFnZSBwZXJmb3JtYW5jZSArIHNwb3RsaWdodCBzcGFya3NcbiAgICB0aGlzLnN0YWdlU2NlbmUucGxheVN1Y2Nlc3NQZXJmb3JtYW5jZShjdWUuc3BlYWtlciwgY3VlLmNvbXBsZXRlZExpbmUpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDdWVNaXN0YWtlKGN1ZTogRGlhbG9ndWVDdWUpOiB2b2lkIHtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5zdGFnZVNjZW5lLnBsYXlDb25mdXNlZFJlYWN0aW9uKGN1ZS5zcGVha2VyKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcExvZ2ljKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnVpLnRpY2soZHQpO1xuXG4gICAgaWYgKHRoaXMucGVyZm9ybWluZyAmJiB0aGlzLnBlcmZvcm1Db3VudGRvd24gPiAwKSB7XG4gICAgICB0aGlzLnBlcmZvcm1Db3VudGRvd24gLT0gZHQ7XG4gICAgICBpZiAodGhpcy5wZXJmb3JtQ291bnRkb3duIDw9IDApIHtcbiAgICAgICAgdGhpcy5maW5pc2hQZXJmb3JtYW5jZUFuZEFkdmFuY2UoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFBlcmZvcm1hbmNlQW5kQWR2YW5jZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBlcmZvcm1pbmcgPSBmYWxzZTtcbiAgICBjb25zdCBmaW5pc2hlZEN1ZSA9IHRoaXMuZ2V0Q3VycmVudEN1ZSgpO1xuICAgIGNvbnN0IG5leHRJZHggPSB0aGlzLmN1ZUluZGV4ICsgMTtcblxuICAgIGlmIChuZXh0SWR4ID49IERJQUxPR1VFX0NVRVMubGVuZ3RoKSB7XG4gICAgICAvLyBHcmFuZCBGaW5hbGU6IEN1cnRhaW4gQ2FsbCFcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuc3RhZ2VTY2VuZS5zZXRTdGFnZUhlaWdodFJhdGlvKDAuODgpO1xuICAgICAgdGhpcy5zdGFnZVNjZW5lLnBsYXlDdXJ0YWluQ2FsbENlbGVicmF0aW9uKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlBcHBsYXVzZSgpO1xuICAgICAgdGhpcy51aS5zaG93Q3VydGFpbkNhbGxNb2RhbCh0aGlzLnN0YXJzLCBESUFMT0dVRV9DVUVTLmxlbmd0aCAqIDMsIHRoaXMuc2NvcmUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IG5leHRDdWUgPSBESUFMT0dVRV9DVUVTW25leHRJZHhdO1xuICAgIGlmIChuZXh0Q3VlLmFjdCAhPT0gZmluaXNoZWRDdWUuYWN0KSB7XG4gICAgICAvLyBBY3QgSW50ZXJtaXNzaW9uIGNlbGVicmF0aW9uIVxuICAgICAgdGhpcy5jdWVJbmRleCA9IG5leHRJZHg7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdhY3RfY29tcGxldGUnO1xuICAgICAgdGhpcy5zdGFnZVNjZW5lLnNldFN0YWdlSGVpZ2h0UmF0aW8oMC44OCk7XG4gICAgICB0aGlzLnN0YWdlU2NlbmUucGxheUN1cnRhaW5DYWxsQ2VsZWJyYXRpb24oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUFwcGxhdXNlKCk7XG4gICAgICB0aGlzLnVpLnNob3dBY3RDb21wbGV0ZU1vZGFsKGZpbmlzaGVkQ3VlLmFjdCwgdGhpcy5hY3RTdGFycywgdGhpcy5zY29yZSk7XG4gICAgICB0aGlzLmFjdFN0YXJzID0gMDtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmN1ZUluZGV4ID0gbmV4dElkeDtcbiAgICB0aGlzLmxvYWRDdXJyZW50Q3VlKCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VBZnRlckFjdE1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudWkuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgdGhpcy5sb2FkQ3VycmVudEN1ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IGN1ZSA9IHRoaXMuZ2V0Q3VycmVudEN1ZSgpO1xuICAgIHRoaXMudWkudXBkYXRlSHVkKFxuICAgICAgY3VlLmFjdCxcbiAgICAgIHRoaXMuY3VlSW5kZXgsXG4gICAgICBESUFMT0dVRV9DVUVTLmxlbmd0aCxcbiAgICAgIHRoaXMuc3RhcnMsXG4gICAgICBESUFMT0dVRV9DVUVTLmxlbmd0aCAqIDMsXG4gICAgICB0aGlzLnNjb3JlXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgY3VlID0gdGhpcy5nZXRDdXJyZW50Q3VlKCk7XG4gICAgY29uc3QgbW9vZHMgPSB0aGlzLnN0YWdlU2NlbmUuZ2V0TW9vZHMoKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgc3RhcnM6IHRoaXMuc3RhcnMsXG4gICAgICBtYXhTdGFyczogRElBTE9HVUVfQ1VFUy5sZW5ndGggKiAzLFxuICAgICAgYWN0OiBjdWUuYWN0LFxuICAgICAgY3VlSW5kZXg6IHRoaXMuY3VlSW5kZXgsXG4gICAgICB0b3RhbEN1ZXM6IERJQUxPR1VFX0NVRVMubGVuZ3RoLFxuICAgICAgYXR0ZW1wdHNPbkN1ZTogdGhpcy51aS5nZXRBdHRlbXB0cygpLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIHBlcmZvcm1pbmc6IHRoaXMucGVyZm9ybWluZyxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBhY3RpdmVTcGVha2VyOiBjdWUuc3BlYWtlcixcbiAgICAgICAgYmFybmFieU1vb2Q6IG1vb2RzLmJhcm5hYnksXG4gICAgICAgIHBpcE1vb2Q6IG1vb2RzLnBpcCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJEZWJ1Z0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGFnZVNjZW5lLnN0ZXAoZHQpO1xuICAgICAgICAgIHNlbGYuc3RlcExvZ2ljKGR0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHNvbHZlQ3VycmVudEN1ZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi51aS5zb2x2ZUN1cnJlbnRDdWUoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIHdpdGggZmFsbGJhY2sgZm9udHMgaWYgZm9udCBsb2FkaW5nIGZhaWxzXG4gICAgfVxuICB9XG4gIG5ldyBDdXJ0YWluQ2FsbEdhbWUoKTtcbn1cblxuYm9vdCgpO1xuIiwgImltcG9ydCB7IERpYWxvZ3VlQ3VlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQUNUX1RJVExFUzogUmVjb3JkPDEgfCAyIHwgMywgc3RyaW5nPiA9IHtcbiAgMTogJ0FjdCBJOiBPcGVuaW5nIFJlaGVhcnNhbCcsXG4gIDI6ICdBY3QgSUk6IFNwb3RsaWdodCBUaW1pbmcnLFxuICAzOiAnQWN0IElJSTogU3BsaXQgUXVvdGF0aW9ucycsXG59O1xuXG5leHBvcnQgY29uc3QgRElBTE9HVUVfQ1VFUzogRGlhbG9ndWVDdWVbXSA9IFtcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBBQ1QgMTogQmFzaWMgRGlyZWN0IERpYWxvZ3VlIChTcGVha2VyIHRhZyBhdCBzdGFydCBvciBlbmQpXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnYWN0MV9jdWUxJyxcbiAgICBhY3Q6IDEsXG4gICAgYWN0VGl0bGU6IEFDVF9USVRMRVNbMV0sXG4gICAgY3VlTnVtYmVyOiAxLFxuICAgIHNwZWFrZXI6ICdwaXAnLFxuICAgIHNwZWFrZXJOYW1lOiAnUGlwJyxcbiAgICBzcG9rZW5CdWJibGU6IFwiTGV0J3MgcmVoZWFyc2UgdGhlIG9wZW5pbmchXCIsXG4gICAgY29tcGxldGVkTGluZTogJ1BpcCBzYWlkLCBcIkxldFxcJ3MgcmVoZWFyc2UgdGhlIG9wZW5pbmchXCInLFxuICAgIGRpcmVjdG9yVGlwOiAnUGxhY2UgYSBjb21tYSBhZnRlciB0aGUgc3BlYWtlciB0YWcsIHdyYXAgdGhlIHNwb2tlbiB3b3JkcyBpbiBxdW90ZXMsIGFuZCB0YXAgXCJsZXRcXCdzXCIgdG8gY2FwaXRhbGl6ZSBpdC4nLFxuICAgIHBhclNlY29uZHM6IDI4LFxuICAgIHRva2VuczogW1xuICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICdQaXAgc2FpZCcgfSxcbiAgICAgIHtcbiAgICAgICAga2luZDogJ3Nsb3QnLFxuICAgICAgICBpZDogJ3MxJyxcbiAgICAgICAgZXhwZWN0ZWQ6ICcsJyxcbiAgICAgICAgcm9sZTogJ3RhZ19jb21tYScsXG4gICAgICAgIGhpbnQ6ICdQdXQgYSBjb21tYSByaWdodCBhZnRlciB0aGUgc3BlYWtlciB0YWcgKFwiUGlwIHNhaWQsXCIpIGJlZm9yZSB0aGUgcXVvdGUgYmVnaW5zLicsXG4gICAgICAgIHNwYWNlQWZ0ZXI6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBraW5kOiAnc2xvdCcsXG4gICAgICAgIGlkOiAnczInLFxuICAgICAgICBleHBlY3RlZDogJ1wiJyxcbiAgICAgICAgcm9sZTogJ29wZW5fcXVvdGUnLFxuICAgICAgICBoaW50OiAnUGxhY2UgYW4gb3BlbmluZyBxdW90YXRpb24gbWFyayAoXHUyMDFDKSByaWdodCBiZWZvcmUgdGhlIGZpcnN0IHNwb2tlbiB3b3JkLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBraW5kOiAnY2FwJyxcbiAgICAgICAgaWQ6ICdjMScsXG4gICAgICAgIGxvd2VyOiBcImxldCdzXCIsXG4gICAgICAgIHVwcGVyOiBcIkxldCdzXCIsXG4gICAgICAgIGV4cGVjdGVkVXBwZXI6IHRydWUsXG4gICAgICAgIGhpbnQ6ICdDYXBpdGFsaXplIHRoZSBmaXJzdCB3b3JkIGluc2lkZSBhIHF1b3RhdGlvbiAoXCJMZXRcXCdzXCIpLicsXG4gICAgICAgIHNwYWNlQWZ0ZXI6IHRydWUsXG4gICAgICB9LFxuICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICdyZWhlYXJzZSB0aGUgb3BlbmluZycgfSxcbiAgICAgIHtcbiAgICAgICAga2luZDogJ3Nsb3QnLFxuICAgICAgICBpZDogJ3MzJyxcbiAgICAgICAgZXhwZWN0ZWQ6ICchJyxcbiAgICAgICAgcm9sZTogJ2luc2lkZV9leGNsYW1hdGlvbicsXG4gICAgICAgIGhpbnQ6ICdQaXAgaXMgZXhjaXRlZCEgUHV0IGFuIGV4Y2xhbWF0aW9uIHBvaW50ICghKSBpbnNpZGUgdGhlIGNsb3NpbmcgcXVvdGF0aW9uIG1hcmsuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGtpbmQ6ICdzbG90JyxcbiAgICAgICAgaWQ6ICdzNCcsXG4gICAgICAgIGV4cGVjdGVkOiAnXCInLFxuICAgICAgICByb2xlOiAnY2xvc2VfcXVvdGUnLFxuICAgICAgICBoaW50OiAnQ2xvc2UgdGhlIHNwb2tlbiB3b3JkcyB3aXRoIGEgcXVvdGF0aW9uIG1hcmsgKFx1MjAxRCkgYWZ0ZXIgdGhlIGV4Y2xhbWF0aW9uIHBvaW50LicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FjdDFfY3VlMicsXG4gICAgYWN0OiAxLFxuICAgIGFjdFRpdGxlOiBBQ1RfVElUTEVTWzFdLFxuICAgIGN1ZU51bWJlcjogMixcbiAgICBzcGVha2VyOiAnYmFybmFieScsXG4gICAgc3BlYWtlck5hbWU6ICdCYXJuYWJ5JyxcbiAgICBzcG9rZW5CdWJibGU6ICdXaGVyZSBpcyBteSBsdWNreSBoYXQ/JyxcbiAgICBjb21wbGV0ZWRMaW5lOiAnXCJXaGVyZSBpcyBteSBsdWNreSBoYXQ/XCIgYXNrZWQgQmFybmFieS4nLFxuICAgIGRpcmVjdG9yVGlwOiAnV3JhcCBCYXJuYWJ5XFwncyBxdWVzdGlvbiBpbiBxdW90YXRpb24gbWFya3MsIHdpdGggdGhlIHF1ZXN0aW9uIG1hcmsgaW5zaWRlIGFuZCBhIHBlcmlvZCBhdCB0aGUgZW5kLicsXG4gICAgcGFyU2Vjb25kczogMjYsXG4gICAgdG9rZW5zOiBbXG4gICAgICB7XG4gICAgICAgIGtpbmQ6ICdzbG90JyxcbiAgICAgICAgaWQ6ICdzMScsXG4gICAgICAgIGV4cGVjdGVkOiAnXCInLFxuICAgICAgICByb2xlOiAnb3Blbl9xdW90ZScsXG4gICAgICAgIGhpbnQ6ICdTdGFydCBCYXJuYWJ5XFwncyBzcG9rZW4gd29yZHMgd2l0aCBhbiBvcGVuaW5nIHF1b3RhdGlvbiBtYXJrIChcdTIwMUMpLicsXG4gICAgICB9LFxuICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICdXaGVyZSBpcyBteSBsdWNreSBoYXQnIH0sXG4gICAgICB7XG4gICAgICAgIGtpbmQ6ICdzbG90JyxcbiAgICAgICAgaWQ6ICdzMicsXG4gICAgICAgIGV4cGVjdGVkOiAnPycsXG4gICAgICAgIHJvbGU6ICdpbnNpZGVfcXVlc3Rpb24nLFxuICAgICAgICBoaW50OiAnQmFybmFieSBpcyBhc2tpbmcgYSBxdWVzdGlvblx1MjAxNHBsYWNlIGEgcXVlc3Rpb24gbWFyayAoPykgaW5zaWRlIHRoZSBjbG9zaW5nIHF1b3Rlcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAga2luZDogJ3Nsb3QnLFxuICAgICAgICBpZDogJ3MzJyxcbiAgICAgICAgZXhwZWN0ZWQ6ICdcIicsXG4gICAgICAgIHJvbGU6ICdjbG9zZV9xdW90ZScsXG4gICAgICAgIGhpbnQ6ICdDbG9zZSB0aGUgcXVvdGF0aW9uIG1hcmtzIChcdTIwMUQpIHJpZ2h0IGFmdGVyIHRoZSBxdWVzdGlvbiBtYXJrLicsXG4gICAgICAgIHNwYWNlQWZ0ZXI6IHRydWUsXG4gICAgICB9LFxuICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICdhc2tlZCBCYXJuYWJ5JyB9LFxuICAgICAge1xuICAgICAgICBraW5kOiAnc2xvdCcsXG4gICAgICAgIGlkOiAnczQnLFxuICAgICAgICBleHBlY3RlZDogJy4nLFxuICAgICAgICByb2xlOiAnZW5kX3BlcmlvZCcsXG4gICAgICAgIGhpbnQ6ICdGaW5pc2ggdGhlIHdob2xlIHNlbnRlbmNlIHdpdGggYSBwZXJpb2QgKC4pIGFmdGVyIHRoZSBzcGVha2VyIHRhZy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdhY3QxX2N1ZTMnLFxuICAgIGFjdDogMSxcbiAgICBhY3RUaXRsZTogQUNUX1RJVExFU1sxXSxcbiAgICBjdWVOdW1iZXI6IDMsXG4gICAgc3BlYWtlcjogJ3BpcCcsXG4gICAgc3BlYWtlck5hbWU6ICdQaXAnLFxuICAgIHNwb2tlbkJ1YmJsZTogJ0l0IGlzIHJpZ2h0IGJlaGluZCB0aGUgY3VydGFpbi4nLFxuICAgIGNvbXBsZXRlZExpbmU6ICdcIkl0IGlzIHJpZ2h0IGJlaGluZCB0aGUgY3VydGFpbixcIiByZXBsaWVkIFBpcC4nLFxuICAgIGRpcmVjdG9yVGlwOiAnV2hlbiBhIHN0YXRlbWVudCBjb21lcyBiZWZvcmUgdGhlIHNwZWFrZXIgdGFnLCB1c2UgYSBjb21tYSBpbnNpZGUgdGhlIGNsb3NpbmcgcXVvdGVzIGluc3RlYWQgb2YgYSBwZXJpb2QhJyxcbiAgICBwYXJTZWNvbmRzOiAyNixcbiAgICB0b2tlbnM6IFtcbiAgICAgIHtcbiAgICAgICAga2luZDogJ3Nsb3QnLFxuICAgICAgICBpZDogJ3MxJyxcbiAgICAgICAgZXhwZWN0ZWQ6ICdcIicsXG4gICAgICAgIHJvbGU6ICdvcGVuX3F1b3RlJyxcbiAgICAgICAgaGludDogJ09wZW4gdGhlIHNwb2tlbiBkaWFsb2d1ZSB3aXRoIGEgcXVvdGF0aW9uIG1hcmsgKFx1MjAxQykuJyxcbiAgICAgIH0sXG4gICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJ0l0IGlzIHJpZ2h0IGJlaGluZCB0aGUgY3VydGFpbicgfSxcbiAgICAgIHtcbiAgICAgICAga2luZDogJ3Nsb3QnLFxuICAgICAgICBpZDogJ3MyJyxcbiAgICAgICAgZXhwZWN0ZWQ6ICcsJyxcbiAgICAgICAgcm9sZTogJ2luc2lkZV9jb21tYScsXG4gICAgICAgIGhpbnQ6ICdVc2UgYSBjb21tYSAoLCkgaW5zaWRlIHRoZSBjbG9zaW5nIHF1b3RlcyBiZWZvcmUgXCJyZXBsaWVkIFBpcFwiIFx1MjAxNCBub3QgYSBwZXJpb2QhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGtpbmQ6ICdzbG90JyxcbiAgICAgICAgaWQ6ICdzMycsXG4gICAgICAgIGV4cGVjdGVkOiAnXCInLFxuICAgICAgICByb2xlOiAnY2xvc2VfcXVvdGUnLFxuICAgICAgICBoaW50OiAnUGxhY2UgdGhlIGNsb3NpbmcgcXVvdGF0aW9uIG1hcmsgKFx1MjAxRCkgcmlnaHQgYWZ0ZXIgdGhlIGNvbW1hLicsXG4gICAgICAgIHNwYWNlQWZ0ZXI6IHRydWUsXG4gICAgICB9LFxuICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICdyZXBsaWVkIFBpcCcgfSxcbiAgICAgIHtcbiAgICAgICAga2luZDogJ3Nsb3QnLFxuICAgICAgICBpZDogJ3M0JyxcbiAgICAgICAgZXhwZWN0ZWQ6ICcuJyxcbiAgICAgICAgcm9sZTogJ2VuZF9wZXJpb2QnLFxuICAgICAgICBoaW50OiAnRW5kIHRoZSBzZW50ZW5jZSB3aXRoIGEgcGVyaW9kICguKSBhZnRlciBcInJlcGxpZWQgUGlwXCIuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIEFDVCAyOiBJbnNpZGUtdGhlLVF1b3RlIFB1bmN0dWF0aW9uICYgVmFyaWVkIEVuZCBNYXJrc1xuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpZDogJ2FjdDJfY3VlNCcsXG4gICAgYWN0OiAyLFxuICAgIGFjdFRpdGxlOiBBQ1RfVElUTEVTWzJdLFxuICAgIGN1ZU51bWJlcjogNCxcbiAgICBzcGVha2VyOiAnYmFybmFieScsXG4gICAgc3BlYWtlck5hbWU6ICdCYXJuYWJ5JyxcbiAgICBzcG9rZW5CdWJibGU6ICdUaGUgc3RhZ2UgbGlnaHRzIGxvb2sgYnJpZ2h0IHRvbmlnaHQuJyxcbiAgICBjb21wbGV0ZWRMaW5lOiAnQmFybmFieSBjaGVlcmVkLCBcIlRoZSBzdGFnZSBsaWdodHMgbG9vayBicmlnaHQgdG9uaWdodC5cIicsXG4gICAgZGlyZWN0b3JUaXA6ICdSZW1lbWJlcjogcGVyaW9kcyBnbyBJTlNJREUgdGhlIGNsb3NpbmcgcXVvdGF0aW9uIG1hcmtzLCBhbmQgY2FwaXRhbGl6ZSB0aGUgc3RhcnQgb2YgdGhlIHF1b3RlIScsXG4gICAgcGFyU2Vjb25kczogMjYsXG4gICAgdG9rZW5zOiBbXG4gICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJ0Jhcm5hYnkgY2hlZXJlZCcgfSxcbiAgICAgIHtcbiAgICAgICAga2luZDogJ3Nsb3QnLFxuICAgICAgICBpZDogJ3MxJyxcbiAgICAgICAgZXhwZWN0ZWQ6ICcsJyxcbiAgICAgICAgcm9sZTogJ3RhZ19jb21tYScsXG4gICAgICAgIGhpbnQ6ICdBZGQgYSBjb21tYSAoLCkgYWZ0ZXIgXCJCYXJuYWJ5IGNoZWVyZWRcIiB0byBpbnRyb2R1Y2UgdGhlIHF1b3RlLicsXG4gICAgICAgIHNwYWNlQWZ0ZXI6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBraW5kOiAnc2xvdCcsXG4gICAgICAgIGlkOiAnczInLFxuICAgICAgICBleHBlY3RlZDogJ1wiJyxcbiAgICAgICAgcm9sZTogJ29wZW5fcXVvdGUnLFxuICAgICAgICBoaW50OiAnUGxhY2UgYW4gb3BlbmluZyBxdW90YXRpb24gbWFyayAoXHUyMDFDKSBiZWZvcmUgdGhlIHNwb2tlbiB3b3Jkcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAga2luZDogJ2NhcCcsXG4gICAgICAgIGlkOiAnYzEnLFxuICAgICAgICBsb3dlcjogJ3RoZScsXG4gICAgICAgIHVwcGVyOiAnVGhlJyxcbiAgICAgICAgZXhwZWN0ZWRVcHBlcjogdHJ1ZSxcbiAgICAgICAgaGludDogJ0NhcGl0YWxpemUgXCJUaGVcIiBiZWNhdXNlIGl0IHN0YXJ0cyBCYXJuYWJ5XFwncyBxdW90ZWQgc2VudGVuY2UuJyxcbiAgICAgICAgc3BhY2VBZnRlcjogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJ3N0YWdlIGxpZ2h0cyBsb29rIGJyaWdodCB0b25pZ2h0JyB9LFxuICAgICAge1xuICAgICAgICBraW5kOiAnc2xvdCcsXG4gICAgICAgIGlkOiAnczMnLFxuICAgICAgICBleHBlY3RlZDogJy4nLFxuICAgICAgICByb2xlOiAnaW5zaWRlX3BlcmlvZCcsXG4gICAgICAgIGhpbnQ6ICdQdXQgdGhlIHBlcmlvZCAoLikgSU5TSURFIHRoZSBjbG9zaW5nIHF1b3RhdGlvbiBtYXJrcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAga2luZDogJ3Nsb3QnLFxuICAgICAgICBpZDogJ3M0JyxcbiAgICAgICAgZXhwZWN0ZWQ6ICdcIicsXG4gICAgICAgIHJvbGU6ICdjbG9zZV9xdW90ZScsXG4gICAgICAgIGhpbnQ6ICdDbG9zZSB0aGUgcXVvdGF0aW9uIHdpdGggYSBxdW90YXRpb24gbWFyayAoXHUyMDFEKSBhZnRlciB0aGUgcGVyaW9kLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FjdDJfY3VlNScsXG4gICAgYWN0OiAyLFxuICAgIGFjdFRpdGxlOiBBQ1RfVElUTEVTWzJdLFxuICAgIGN1ZU51bWJlcjogNSxcbiAgICBzcGVha2VyOiAncGlwJyxcbiAgICBzcGVha2VyTmFtZTogJ1BpcCcsXG4gICAgc3Bva2VuQnViYmxlOiAnV2F0Y2ggb3V0IGZvciB0aGF0IHdvYmJseSBwcm9wIScsXG4gICAgY29tcGxldGVkTGluZTogJ1wiV2F0Y2ggb3V0IGZvciB0aGF0IHdvYmJseSBwcm9wIVwiIHdhcm5lZCBQaXAuJyxcbiAgICBkaXJlY3RvclRpcDogJ0FuIHVyZ2VudCB3YXJuaW5nIGtlZXBzIGl0cyBleGNsYW1hdGlvbiBwb2ludCBpbnNpZGUgdGhlIHF1b3RlcywgZm9sbG93ZWQgYnkgYSBwZXJpb2QgYXQgdGhlIHZlcnkgZW5kLicsXG4gICAgcGFyU2Vjb25kczogMjQsXG4gICAgdG9rZW5zOiBbXG4gICAgICB7XG4gICAgICAgIGtpbmQ6ICdzbG90JyxcbiAgICAgICAgaWQ6ICdzMScsXG4gICAgICAgIGV4cGVjdGVkOiAnXCInLFxuICAgICAgICByb2xlOiAnb3Blbl9xdW90ZScsXG4gICAgICAgIGhpbnQ6ICdCZWdpbiBQaXBcXCdzIHdhcm5pbmcgd2l0aCBhbiBvcGVuaW5nIHF1b3RhdGlvbiBtYXJrIChcdTIwMUMpLicsXG4gICAgICB9LFxuICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICdXYXRjaCBvdXQgZm9yIHRoYXQgd29iYmx5IHByb3AnIH0sXG4gICAgICB7XG4gICAgICAgIGtpbmQ6ICdzbG90JyxcbiAgICAgICAgaWQ6ICdzMicsXG4gICAgICAgIGV4cGVjdGVkOiAnIScsXG4gICAgICAgIHJvbGU6ICdpbnNpZGVfZXhjbGFtYXRpb24nLFxuICAgICAgICBoaW50OiAnVXNlIGFuIGV4Y2xhbWF0aW9uIHBvaW50ICghKSBpbnNpZGUgdGhlIGNsb3NpbmcgcXVvdGVzIGZvciBQaXBcXCdzIHVyZ2VudCB3YXJuaW5nLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBraW5kOiAnc2xvdCcsXG4gICAgICAgIGlkOiAnczMnLFxuICAgICAgICBleHBlY3RlZDogJ1wiJyxcbiAgICAgICAgcm9sZTogJ2Nsb3NlX3F1b3RlJyxcbiAgICAgICAgaGludDogJ1BsYWNlIHRoZSBjbG9zaW5nIHF1b3RhdGlvbiBtYXJrIChcdTIwMUQpIHJpZ2h0IGFmdGVyIHRoZSBleGNsYW1hdGlvbiBwb2ludC4nLFxuICAgICAgICBzcGFjZUFmdGVyOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnd2FybmVkIFBpcCcgfSxcbiAgICAgIHtcbiAgICAgICAga2luZDogJ3Nsb3QnLFxuICAgICAgICBpZDogJ3M0JyxcbiAgICAgICAgZXhwZWN0ZWQ6ICcuJyxcbiAgICAgICAgcm9sZTogJ2VuZF9wZXJpb2QnLFxuICAgICAgICBoaW50OiAnQWRkIGEgcGVyaW9kICguKSBhdCB0aGUgZW5kIG9mIFwid2FybmVkIFBpcC5cIicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FjdDJfY3VlNicsXG4gICAgYWN0OiAyLFxuICAgIGFjdFRpdGxlOiBBQ1RfVElUTEVTWzJdLFxuICAgIGN1ZU51bWJlcjogNixcbiAgICBzcGVha2VyOiAnYmFybmFieScsXG4gICAgc3BlYWtlck5hbWU6ICdCYXJuYWJ5JyxcbiAgICBzcG9rZW5CdWJibGU6ICdBcmUgdGhlIHNlYXRzIGFsbCBmaWxsZWQ/JyxcbiAgICBjb21wbGV0ZWRMaW5lOiAnQmFybmFieSB3b25kZXJlZCwgXCJBcmUgdGhlIHNlYXRzIGFsbCBmaWxsZWQ/XCInLFxuICAgIGRpcmVjdG9yVGlwOiAnSW50cm9kdWNlIHRoZSBxdWVzdGlvbiB3aXRoIGEgY29tbWEgYWZ0ZXIgdGhlIHNwZWFrZXIgdGFnLCBhbmQgdHVjayB0aGUgcXVlc3Rpb24gbWFyayBpbnNpZGUgdGhlIHF1b3Rlcy4nLFxuICAgIHBhclNlY29uZHM6IDI0LFxuICAgIHRva2VuczogW1xuICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICdCYXJuYWJ5IHdvbmRlcmVkJyB9LFxuICAgICAge1xuICAgICAgICBraW5kOiAnc2xvdCcsXG4gICAgICAgIGlkOiAnczEnLFxuICAgICAgICBleHBlY3RlZDogJywnLFxuICAgICAgICByb2xlOiAndGFnX2NvbW1hJyxcbiAgICAgICAgaGludDogJ1BsYWNlIGEgY29tbWEgKCwpIHJpZ2h0IGFmdGVyIFwiQmFybmFieSB3b25kZXJlZFwiLicsXG4gICAgICAgIHNwYWNlQWZ0ZXI6IHRydWUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBraW5kOiAnc2xvdCcsXG4gICAgICAgIGlkOiAnczInLFxuICAgICAgICBleHBlY3RlZDogJ1wiJyxcbiAgICAgICAgcm9sZTogJ29wZW5fcXVvdGUnLFxuICAgICAgICBoaW50OiAnU3RhcnQgQmFybmFieVxcJ3MgcXVlc3Rpb24gd2l0aCBhbiBvcGVuaW5nIHF1b3RhdGlvbiBtYXJrIChcdTIwMUMpLicsXG4gICAgICB9LFxuICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICdBcmUgdGhlIHNlYXRzIGFsbCBmaWxsZWQnIH0sXG4gICAgICB7XG4gICAgICAgIGtpbmQ6ICdzbG90JyxcbiAgICAgICAgaWQ6ICdzMycsXG4gICAgICAgIGV4cGVjdGVkOiAnPycsXG4gICAgICAgIHJvbGU6ICdpbnNpZGVfcXVlc3Rpb24nLFxuICAgICAgICBoaW50OiAnUHV0IHRoZSBxdWVzdGlvbiBtYXJrICg/KSBJTlNJREUgdGhlIGNsb3NpbmcgcXVvdGF0aW9uIG1hcmtzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBraW5kOiAnc2xvdCcsXG4gICAgICAgIGlkOiAnczQnLFxuICAgICAgICBleHBlY3RlZDogJ1wiJyxcbiAgICAgICAgcm9sZTogJ2Nsb3NlX3F1b3RlJyxcbiAgICAgICAgaGludDogJ0ZpbmlzaCB3aXRoIGEgY2xvc2luZyBxdW90YXRpb24gbWFyayAoXHUyMDFEKSBhZnRlciB0aGUgcXVlc3Rpb24gbWFyay4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gQUNUIDM6IFNwbGl0IFF1b3RhdGlvbnMgKEdyYW5kIEZpbmFsZSlcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6ICdhY3QzX2N1ZTcnLFxuICAgIGFjdDogMyxcbiAgICBhY3RUaXRsZTogQUNUX1RJVExFU1szXSxcbiAgICBjdWVOdW1iZXI6IDcsXG4gICAgc3BlYWtlcjogJ3BpcCcsXG4gICAgc3BlYWtlck5hbWU6ICdQaXAnLFxuICAgIHNwb2tlbkJ1YmJsZTogXCJJZiB3ZSBodXJyeSwgd2UnbGwgbWFrZSB0aGUgY3VydGFpbiFcIixcbiAgICBjb21wbGV0ZWRMaW5lOiAnXCJJZiB3ZSBodXJyeSxcIiB3aGlzcGVyZWQgUGlwLCBcIndlXFwnbGwgbWFrZSB0aGUgY3VydGFpbiFcIicsXG4gICAgZGlyZWN0b3JUaXA6ICdTcGxpdCBxdW90YXRpb24hIEJlY2F1c2UgaXRcXCdzIE9ORSBzZW50ZW5jZSwgcHV0IGEgY29tbWEgYWZ0ZXIgXCJ3aGlzcGVyZWQgUGlwXCIgYW5kIGtlZXAgXCJ3ZVxcJ2xsXCIgbG93ZXJjYXNlLicsXG4gICAgcGFyU2Vjb25kczogMzQsXG4gICAgdG9rZW5zOiBbXG4gICAgICB7XG4gICAgICAgIGtpbmQ6ICdzbG90JyxcbiAgICAgICAgaWQ6ICdzMScsXG4gICAgICAgIGV4cGVjdGVkOiAnXCInLFxuICAgICAgICByb2xlOiAnb3Blbl9xdW90ZScsXG4gICAgICAgIGhpbnQ6ICdPcGVuIHRoZSBmaXJzdCBwYXJ0IG9mIFBpcFxcJ3MgbGluZSB3aXRoIGEgcXVvdGF0aW9uIG1hcmsgKFx1MjAxQykuJyxcbiAgICAgIH0sXG4gICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJ0lmIHdlIGh1cnJ5JyB9LFxuICAgICAge1xuICAgICAgICBraW5kOiAnc2xvdCcsXG4gICAgICAgIGlkOiAnczInLFxuICAgICAgICBleHBlY3RlZDogJywnLFxuICAgICAgICByb2xlOiAnaW5zaWRlX2NvbW1hJyxcbiAgICAgICAgaGludDogJ1BsYWNlIGEgY29tbWEgKCwpIGluc2lkZSB0aGUgZmlyc3QgY2xvc2luZyBxdW90ZSBiZWZvcmUgdGhlIHNwZWFrZXIgdGFnLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBraW5kOiAnc2xvdCcsXG4gICAgICAgIGlkOiAnczMnLFxuICAgICAgICBleHBlY3RlZDogJ1wiJyxcbiAgICAgICAgcm9sZTogJ2Nsb3NlX3F1b3RlJyxcbiAgICAgICAgaGludDogJ0Nsb3NlIHRoZSBmaXJzdCBoYWxmIG9mIHRoZSBxdW90ZSAoXHUyMDFEKSBiZWZvcmUgXCJ3aGlzcGVyZWQgUGlwXCIuJyxcbiAgICAgICAgc3BhY2VBZnRlcjogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJ3doaXNwZXJlZCBQaXAnIH0sXG4gICAgICB7XG4gICAgICAgIGtpbmQ6ICdzbG90JyxcbiAgICAgICAgaWQ6ICdzNCcsXG4gICAgICAgIGV4cGVjdGVkOiAnLCcsXG4gICAgICAgIHJvbGU6ICdzcGxpdF9jb21tYScsXG4gICAgICAgIGhpbnQ6ICdVc2UgYSBjb21tYSAoLCkgYWZ0ZXIgXCJ3aGlzcGVyZWQgUGlwXCIgYmVjYXVzZSB0aGUgc2FtZSBzZW50ZW5jZSBjb250aW51ZXMhJyxcbiAgICAgICAgc3BhY2VBZnRlcjogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGtpbmQ6ICdzbG90JyxcbiAgICAgICAgaWQ6ICdzNScsXG4gICAgICAgIGV4cGVjdGVkOiAnXCInLFxuICAgICAgICByb2xlOiAnb3Blbl9xdW90ZScsXG4gICAgICAgIGhpbnQ6ICdSZS1vcGVuIHF1b3RhdGlvbiBtYXJrcyAoXHUyMDFDKSBmb3IgdGhlIHNlY29uZCBoYWxmIG9mIFBpcFxcJ3MgbGluZS4nLFxuICAgICAgfSxcbiAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiBcIndlJ2xsIG1ha2UgdGhlIGN1cnRhaW5cIiB9LFxuICAgICAge1xuICAgICAgICBraW5kOiAnc2xvdCcsXG4gICAgICAgIGlkOiAnczYnLFxuICAgICAgICBleHBlY3RlZDogJyEnLFxuICAgICAgICByb2xlOiAnaW5zaWRlX2V4Y2xhbWF0aW9uJyxcbiAgICAgICAgaGludDogJ0VuZCBQaXBcXCdzIGV4Y2l0ZWQgbGluZSB3aXRoIGFuIGV4Y2xhbWF0aW9uIHBvaW50ICghKSBpbnNpZGUgdGhlIHF1b3Rlcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAga2luZDogJ3Nsb3QnLFxuICAgICAgICBpZDogJ3M3JyxcbiAgICAgICAgZXhwZWN0ZWQ6ICdcIicsXG4gICAgICAgIHJvbGU6ICdjbG9zZV9xdW90ZScsXG4gICAgICAgIGhpbnQ6ICdDbG9zZSB0aGUgZmluYWwgcXVvdGF0aW9uIG1hcmsgKFx1MjAxRCkgYWZ0ZXIgdGhlIGV4Y2xhbWF0aW9uIHBvaW50LicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FjdDNfY3VlOCcsXG4gICAgYWN0OiAzLFxuICAgIGFjdFRpdGxlOiBBQ1RfVElUTEVTWzNdLFxuICAgIGN1ZU51bWJlcjogOCxcbiAgICBzcGVha2VyOiAnYmFybmFieScsXG4gICAgc3BlYWtlck5hbWU6ICdCYXJuYWJ5JyxcbiAgICBzcG9rZW5CdWJibGU6IFwiVGFrZSBhIGRlZXAgYnJlYXRoLiBJdCdzIHRpbWUgZm9yIG91ciBib3chXCIsXG4gICAgY29tcGxldGVkTGluZTogJ1wiVGFrZSBhIGRlZXAgYnJlYXRoLFwiIHNtaWxlZCBCYXJuYWJ5LiBcIkl0XFwncyB0aW1lIGZvciBvdXIgYm93IVwiJyxcbiAgICBkaXJlY3RvclRpcDogJ1R3byBzZXBhcmF0ZSBzZW50ZW5jZXMhIFB1dCBhIHBlcmlvZCBhZnRlciBcInNtaWxlZCBCYXJuYWJ5XCIgYW5kIGNhcGl0YWxpemUgXCJJdFxcJ3NcIiB0byBiZWdpbiB0aGUgbmV3IHNlbnRlbmNlLicsXG4gICAgcGFyU2Vjb25kczogMzYsXG4gICAgdG9rZW5zOiBbXG4gICAgICB7XG4gICAgICAgIGtpbmQ6ICdzbG90JyxcbiAgICAgICAgaWQ6ICdzMScsXG4gICAgICAgIGV4cGVjdGVkOiAnXCInLFxuICAgICAgICByb2xlOiAnb3Blbl9xdW90ZScsXG4gICAgICAgIGhpbnQ6ICdTdGFydCBCYXJuYWJ5XFwncyBmaXJzdCBzZW50ZW5jZSB3aXRoIGFuIG9wZW5pbmcgcXVvdGF0aW9uIG1hcmsgKFx1MjAxQykuJyxcbiAgICAgIH0sXG4gICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJ1Rha2UgYSBkZWVwIGJyZWF0aCcgfSxcbiAgICAgIHtcbiAgICAgICAga2luZDogJ3Nsb3QnLFxuICAgICAgICBpZDogJ3MyJyxcbiAgICAgICAgZXhwZWN0ZWQ6ICcsJyxcbiAgICAgICAgcm9sZTogJ2luc2lkZV9jb21tYScsXG4gICAgICAgIGhpbnQ6ICdQbGFjZSBhIGNvbW1hICgsKSBpbnNpZGUgdGhlIGNsb3NpbmcgcXVvdGVzIGJlZm9yZSBcInNtaWxlZCBCYXJuYWJ5XCIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGtpbmQ6ICdzbG90JyxcbiAgICAgICAgaWQ6ICdzMycsXG4gICAgICAgIGV4cGVjdGVkOiAnXCInLFxuICAgICAgICByb2xlOiAnY2xvc2VfcXVvdGUnLFxuICAgICAgICBoaW50OiAnQ2xvc2UgdGhlIGZpcnN0IHF1b3RlIChcdTIwMUQpIHJpZ2h0IGFmdGVyIHRoZSBjb21tYS4nLFxuICAgICAgICBzcGFjZUFmdGVyOiB0cnVlLFxuICAgICAgfSxcbiAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnc21pbGVkIEJhcm5hYnknIH0sXG4gICAgICB7XG4gICAgICAgIGtpbmQ6ICdzbG90JyxcbiAgICAgICAgaWQ6ICdzNCcsXG4gICAgICAgIGV4cGVjdGVkOiAnLicsXG4gICAgICAgIHJvbGU6ICdzcGxpdF9wZXJpb2QnLFxuICAgICAgICBoaW50OiAnVGhlIGZpcnN0IHNlbnRlbmNlIGlzIGZpbmlzaGVkXHUyMDE0cHV0IGEgcGVyaW9kICguKSBhZnRlciBcInNtaWxlZCBCYXJuYWJ5XCIgYmVmb3JlIHRoZSBuZXcgc2VudGVuY2UuJyxcbiAgICAgICAgc3BhY2VBZnRlcjogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGtpbmQ6ICdzbG90JyxcbiAgICAgICAgaWQ6ICdzNScsXG4gICAgICAgIGV4cGVjdGVkOiAnXCInLFxuICAgICAgICByb2xlOiAnb3Blbl9xdW90ZScsXG4gICAgICAgIGhpbnQ6ICdPcGVuIHF1b3RhdGlvbiBtYXJrcyAoXHUyMDFDKSBmb3IgQmFybmFieVxcJ3Mgc2Vjb25kIHNlbnRlbmNlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBraW5kOiAnY2FwJyxcbiAgICAgICAgaWQ6ICdjMScsXG4gICAgICAgIGxvd2VyOiBcIml0J3NcIixcbiAgICAgICAgdXBwZXI6IFwiSXQnc1wiLFxuICAgICAgICBleHBlY3RlZFVwcGVyOiB0cnVlLFxuICAgICAgICBoaW50OiAnQ2FwaXRhbGl6ZSBcIkl0XFwnc1wiIGJlY2F1c2UgaXQgc3RhcnRzIGEgYnJhbmQtbmV3IHNlbnRlbmNlIGFmdGVyIHRoZSBwZXJpb2QhJyxcbiAgICAgICAgc3BhY2VBZnRlcjogdHJ1ZSxcbiAgICAgIH0sXG4gICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJ3RpbWUgZm9yIG91ciBib3cnIH0sXG4gICAgICB7XG4gICAgICAgIGtpbmQ6ICdzbG90JyxcbiAgICAgICAgaWQ6ICdzNicsXG4gICAgICAgIGV4cGVjdGVkOiAnIScsXG4gICAgICAgIHJvbGU6ICdpbnNpZGVfZXhjbGFtYXRpb24nLFxuICAgICAgICBoaW50OiAnQWRkIGFuIGV4Y2xhbWF0aW9uIHBvaW50ICghKSBpbnNpZGUgdGhlIGNsb3NpbmcgcXVvdGVzIGZvciB0aGUgZ3JhbmQgZmluYWxlIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBraW5kOiAnc2xvdCcsXG4gICAgICAgIGlkOiAnczcnLFxuICAgICAgICBleHBlY3RlZDogJ1wiJyxcbiAgICAgICAgcm9sZTogJ2Nsb3NlX3F1b3RlJyxcbiAgICAgICAgaGludDogJ0Nsb3NlIHRoZSBmaW5hbCBxdW90YXRpb24gbWFyayAoXHUyMDFEKSBhZnRlciB0aGUgZXhjbGFtYXRpb24gcG9pbnQuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHsgU3BlYWtlcklkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBUaGVhdGVyQXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjMyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjdXJ0YWluX2NhbGxfcXVvdGVzX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fdGhlYXRlci5tcDMnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHJlc3VsdC5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9ICF0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICAgIHRoaXMubWFuYWdlci5zZXRNdXRlZChuZXh0KTtcbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwcml2YXRlIGdldFNmeE5vZGVzKCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm4gbnVsbDtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCBjdHguc3RhdGUgPT09ICdjbG9zZWQnKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIC8qKiBXYXJtIHdvb2Rlbi1ibG9jayB0YXAgd2hlbiBwaWNraW5nIHVwIGEgcHVuY3R1YXRpb24gdGlsZS4gKi9cbiAgcGxheVBpY2t1cCgpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0U2Z4Tm9kZXMoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgzNDAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDUyMCwgbm93ICsgMC4wNTUpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjIyLCBub3cgKyAwLjAwOCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDc1KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDgpO1xuICB9XG5cbiAgLyoqIENyaXNwIGJyYXNzIHR5cGV3cml0ZXIgc25hcCB3aGVuIHBsYWNpbmcgYSBwdW5jdHVhdGlvbiB0aWxlIGludG8gYSBzbG90LiAqL1xuICBwbGF5U25hcCgpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0U2Z4Tm9kZXMoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gV2FybSBjbGljayBib2R5XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDYyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMjQwLCBub3cgKyAwLjA2KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yNiwgbm93ICsgMC4wMDUpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA3KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDc1KTtcblxuICAgIC8vIFN1YnRsZSBicmFzcyBvdmVydG9uZSBwaW5nXG4gICAgY29uc3QgcGluZyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgcGluZ0dhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIHBpbmcudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgcGluZy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTE4MCwgbm93KTtcbiAgICBwaW5nR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIHBpbmdHYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMiwgbm93ICsgMC4wMDQpO1xuICAgIHBpbmdHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wOSk7XG5cbiAgICBwaW5nLmNvbm5lY3QocGluZ0dhaW4pO1xuICAgIHBpbmdHYWluLmNvbm5lY3Qob3V0KTtcbiAgICBwaW5nLnN0YXJ0KG5vdyk7XG4gICAgcGluZy5zdG9wKG5vdyArIDAuMDk1KTtcbiAgfVxuXG4gIC8qKiBTb2Z0IHBsdWNrIHdoZW4gY2xlYXJpbmcgYSB0aWxlIGZyb20gYSBzbG90IG9yIHRvZ2dsaW5nIGNhcGl0YWxpemF0aW9uLiAqL1xuICBwbGF5U29mdFBvcCgpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0U2Z4Tm9kZXMoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDQ2MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMzAwLCBub3cgKyAwLjA3KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xOCwgbm93ICsgMC4wMDYpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA4KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDg1KTtcbiAgfVxuXG4gIC8qKiBDbGVhbiBVSSBidXR0b24gY2xpY2suICovXG4gIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0U2Z4Tm9kZXMoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1MjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDY4MCwgbm93ICsgMC4wNDUpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE2LCBub3cgKyAwLjAwNSk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDU1KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDYpO1xuICB9XG5cbiAgLyoqIEdlbnRsZSwgd2FybSB0d28tbm90ZSB3b29kd2luZCBcImhtbVwiIHdoZW4gYSBzbG90IG5lZWRzIGFkanVzdG1lbnQuICovXG4gIHBsYXlHZW50bGVIbW0oKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLmdldFNmeE5vZGVzKCk7XG4gICAgaWYgKCFub2RlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IG5vZGVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG5vdGVzID0gW1xuICAgICAgeyBmcmVxOiAzMTEuMTMsIHN0YXJ0OiAwLCBkdXI6IDAuMTQgfSwgICAgIC8vIEViNFxuICAgICAgeyBmcmVxOiAyNzcuMTgsIHN0YXJ0OiAwLjE0LCBkdXI6IDAuMjIgfSwgIC8vIERiNFxuICAgIF07XG5cbiAgICBmb3IgKGNvbnN0IG4gb2Ygbm90ZXMpIHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcblxuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShuLmZyZXEsIG5vdyArIG4uc3RhcnQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShuLmZyZXEgKiAwLjk2LCBub3cgKyBuLnN0YXJ0ICsgbi5kdXIpO1xuXG4gICAgICBmaWx0ZXIudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoOTAwLCBub3cgKyBuLnN0YXJ0KTtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBuLnN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjIyLCBub3cgKyBuLnN0YXJ0ICsgMC4wMjUpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIG4uc3RhcnQgKyBuLmR1cik7XG5cbiAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyArIG4uc3RhcnQpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgbi5zdGFydCArIG4uZHVyICsgMC4wMik7XG4gICAgfVxuICB9XG5cbiAgLyoqIFNoaW1tZXJpbmcgZ29sZGVuIHNwb3RsaWdodCBzcGFyayBjaGltZSBhcnBlZ2dpbyBvbiBzb2x2aW5nIGEgY3VlISAqL1xuICBwbGF5U3BhcmtDaGltZSgpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0U2Z4Tm9kZXMoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gV2FybSBDIG1ham9yIDkgZ2xvY2tlbnNwaWVsIGFycGVnZ2lvXG4gICAgY29uc3QgZnJlcXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41LCAxMTc0LjY2XTtcbiAgICBmcmVxcy5mb3JFYWNoKChmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA2NTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCB0KTtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjIsIHQgKyAwLjAxKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4zNik7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zOCk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogRXhwcmVzc2l2ZSBwdXBwZXQgdm9pY2Ugc3lsbGFibGVzIHdoZW4gcGVyZm9ybWluZyBhIGxpbmUgc21vb3RobHkhICovXG4gIHBsYXlQdXBwZXRWb2ljZShzcGVha2VyOiBTcGVha2VySWQsIGVuZGluZ0NoYXI6IHN0cmluZywgc3lsbGFibGVDb3VudCA9IDcpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0U2Z4Tm9kZXMoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3QgaXNCZWFyID0gc3BlYWtlciA9PT0gJ2Jhcm5hYnknO1xuICAgIGNvbnN0IGJhc2VGcmVxID0gaXNCZWFyID8gMTk1IDogMzcwO1xuICAgIGNvbnN0IHNjYWxlID0gWzEsIDEuMTIyLCAxLjI2LCAxLjMzNSwgMS40OThdOyAvLyBXYXJtIG1ham9yIHBlbnRhdG9uaWMgcmF0aW9zXG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN5bGxhYmxlQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgdCA9IG5vdyArIDAuMTYgKyBpICogMC4xNTtcbiAgICAgIGNvbnN0IGlzTGFzdCA9IGkgPT09IHN5bGxhYmxlQ291bnQgLSAxO1xuICAgICAgbGV0IHJhdGlvID0gc2NhbGVbKGkgKiAyICsgKGlzQmVhciA/IDAgOiAxKSkgJSBzY2FsZS5sZW5ndGhdO1xuICAgICAgaWYgKGlzTGFzdCAmJiBlbmRpbmdDaGFyID09PSAnPycpIHJhdGlvID0gMS42ODtcbiAgICAgIGlmIChpc0xhc3QgJiYgZW5kaW5nQ2hhciA9PT0gJyEnKSByYXRpbyA9IDEuNTtcblxuICAgICAgY29uc3QgZnJlcSA9IGJhc2VGcmVxICogcmF0aW87XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG5cbiAgICAgIG9zYy50eXBlID0gaXNCZWFyID8gJ3RyaWFuZ2xlJyA6ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSAqIDAuOTQsIHQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKFxuICAgICAgICBpc0xhc3QgJiYgZW5kaW5nQ2hhciA9PT0gJz8nID8gZnJlcSAqIDEuMjIgOiBmcmVxICogMS4wMyxcbiAgICAgICAgdCArIDAuMVxuICAgICAgKTtcblxuICAgICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShpc0JlYXIgPyA2MjAgOiAxMjgwLCB0KTtcbiAgICAgIGZpbHRlci5RLnNldFZhbHVlQXRUaW1lKDEuOCwgdCk7XG5cbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoaXNCZWFyID8gMC4yOCA6IDAuMjIsIHQgKyAwLjAxOCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMTI1KTtcblxuICAgICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4xMzUpO1xuICAgIH1cbiAgfVxuXG4gIC8qKiBXYXJtIHRoZWF0ZXIgYXBwbGF1c2UgJiBjZWxlYnJhdG9yeSBmYW5mYXJlIG9uIEFjdCBvciBTaG93IGNvbXBsZXRpb24uICovXG4gIHBsYXlBcHBsYXVzZSgpOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMuZ2V0U2Z4Tm9kZXMoKTtcbiAgICBpZiAoIW5vZGVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gbm9kZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gMS4gRmlsdGVyZWQgbm9pc2UgY2xhcCBiZWQgKGdlbnRsZSBhdWRpZW5jZSBhcHBsYXVzZSlcbiAgICBjb25zdCBkdXJhdGlvbiA9IDEuNDtcbiAgICBjb25zdCBzYW1wbGVDb3VudCA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiBkdXJhdGlvbik7XG4gICAgY29uc3QgYnVmZmVyID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBzYW1wbGVDb3VudCwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzYW1wbGVDb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBlbnYgPSBNYXRoLnNpbigoaSAvIHNhbXBsZUNvdW50KSAqIE1hdGguUEkpO1xuICAgICAgY29uc3QgZmx1dHRlciA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4oaSAqIDAuMDAzOCkgKiBNYXRoLmNvcyhpICogMC4wMDcxKTtcbiAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGVudiAqIGZsdXR0ZXI7XG4gICAgfVxuXG4gICAgY29uc3Qgbm9pc2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgbm9pc2UuYnVmZmVyID0gYnVmZmVyO1xuXG4gICAgY29uc3QgYmFuZHBhc3MgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgYmFuZHBhc3MudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgYmFuZHBhc3MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDEzNTAsIG5vdyk7XG4gICAgYmFuZHBhc3MuUS5zZXRWYWx1ZUF0VGltZSgwLjksIG5vdyk7XG5cbiAgICBjb25zdCBub2lzZUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG5vaXNlR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIG5vaXNlR2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMjQsIG5vdyArIDAuMjUpO1xuICAgIG5vaXNlR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGR1cmF0aW9uKTtcblxuICAgIG5vaXNlLmNvbm5lY3QoYmFuZHBhc3MpO1xuICAgIGJhbmRwYXNzLmNvbm5lY3Qobm9pc2VHYWluKTtcbiAgICBub2lzZUdhaW4uY29ubmVjdChvdXQpO1xuICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG5cbiAgICAvLyAyLiBKb3lmdWwgYnJhc3MvY2hpbWUgdHJpYWQgY2hvcmRcbiAgICBjb25zdCBjaG9yZCA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuICAgIGNob3JkLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wNTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIHQgKyAwLjAzKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC44NSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuOSk7XG4gICAgfSk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBQdXBwZXRNb29kLCBTcGVha2VySWQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IE1PT0RfRlJBTUU6IFJlY29yZDxQdXBwZXRNb29kLCBudW1iZXI+ID0ge1xuICBpZGxlOiAwLFxuICB0YWxraW5nOiAxLFxuICBoYXBweTogMixcbiAgY29uZnVzZWQ6IDMsXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIFN0YWdlU2NlbmVFdmVudHMge1xuICBvblJlYWR5PzogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIFN0YWdlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNwb3RsaWdodEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJhcm5hYnkhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIHBpcCE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgc3BhcmtFbWl0dGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlBhcnRpY2xlcy5QYXJ0aWNsZUVtaXR0ZXI7XG4gIHByaXZhdGUgYnViYmxlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBidWJibGVCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBidWJibGVTcGVha2VyTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBidWJibGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBhY3RpdmVTcGVha2VyOiBTcGVha2VySWQgPSAncGlwJztcbiAgcHJpdmF0ZSBiYXJuYWJ5TW9vZDogUHVwcGV0TW9vZCA9ICdpZGxlJztcbiAgcHJpdmF0ZSBwaXBNb29kOiBQdXBwZXRNb29kID0gJ2lkbGUnO1xuICBwcml2YXRlIGlzU3BlYWtpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzcGVha1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBzcG90bGlnaHRQdWxzZSA9IDA7XG4gIHByaXZhdGUgYnViYmxlVmlzaWJsZSA9IGZhbHNlO1xuICBwcml2YXRlIGJ1YmJsZVN0ciA9ICcnO1xuICBwcml2YXRlIGJ1YmJsZUdvbGQgPSBmYWxzZTtcblxuICAvLyBDYWNoZWQgbGF5b3V0IGFuY2hvciBwb3NpdGlvbnNcbiAgcHJpdmF0ZSBzdGFnZUNlbnRlclkgPSAyNjA7XG4gIHByaXZhdGUgYmFybmFieUJhc2VYID0gMzIwO1xuICBwcml2YXRlIHBpcEJhc2VYID0gOTYwO1xuICBwcml2YXRlIHB1cHBldEJhc2VZID0gMzQwO1xuICBwcml2YXRlIHB1cHBldFNjYWxlID0gMC41O1xuICBwcml2YXRlIHN0YWdlSGVpZ2h0UmF0aW8gPSAwLjU2O1xuXG4gIHByaXZhdGUgb25SZWFkeUNiPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihldmVudHM/OiBTdGFnZVNjZW5lRXZlbnRzKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdTdGFnZVNjZW5lJyB9KTtcbiAgICB0aGlzLm9uUmVhZHlDYiA9IGV2ZW50cz8ub25SZWFkeTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGFnZV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvc3RhZ2VfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdiYXJuYWJ5JywgJ2Fzc2V0cy9zcHJpdGVzL2Jhcm5hYnlfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdwaXAnLCAnYXNzZXRzL3Nwcml0ZXMvcGlwX3NoZWV0XzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFJlc2V0IHBlci1ydW4gc3RhdGUgY2xlYW5seVxuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5pc1NwZWFraW5nID0gZmFsc2U7XG4gICAgdGhpcy5zcGVha1RpbWVyID0gMDtcbiAgICB0aGlzLnNwb3RsaWdodFB1bHNlID0gMDtcbiAgICB0aGlzLmJhcm5hYnlNb29kID0gJ2lkbGUnO1xuICAgIHRoaXMucGlwTW9vZCA9ICdpZGxlJztcblxuICAgIC8vIEdlbmVyYXRlIHNvZnQgZ29sZGVuIHN0YXIgc3BhcmsgdGV4dHVyZSBvbmNlIChwZXJzaXN0cyBhY3Jvc3MgcmVzdGFydHMpXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnZ29sZF9zcGFyaycpKSB7XG4gICAgICBjb25zdCBjYW52YXNUZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnZ29sZF9zcGFyaycsIDMyLCAzMik7XG4gICAgICBpZiAoY2FudmFzVGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IGNhbnZhc1RleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMTYsIDE2LCAxLCAxNiwgMTYsIDE1KTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNTIsIDIyNCwgMSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC4zNSwgJ3JnYmEoMjU1LCAyMTQsIDkyLCAwLjk1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjcsICdyZ2JhKDI1NSwgMTY4LCAzOCwgMC4zNSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAxNDAsIDAsIDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgMzIsIDMyKTtcbiAgICAgICAgLy8gQ3Jpc3AgNC1wb2ludCBzdGFyIGhpZ2hsaWdodFxuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZiZTYnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oMTYsIDIpO1xuICAgICAgICBjdHgubGluZVRvKDE5LCAxMyk7XG4gICAgICAgIGN0eC5saW5lVG8oMzAsIDE2KTtcbiAgICAgICAgY3R4LmxpbmVUbygxOSwgMTkpO1xuICAgICAgICBjdHgubGluZVRvKDE2LCAzMCk7XG4gICAgICAgIGN0eC5saW5lVG8oMTMsIDE5KTtcbiAgICAgICAgY3R4LmxpbmVUbygyLCAxNik7XG4gICAgICAgIGN0eC5saW5lVG8oMTMsIDEzKTtcbiAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjYW52YXNUZXgucmVmcmVzaCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEJhY2tncm91bmQgaW1hZ2VcbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N0YWdlX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIEdvbGRlbiBzcG90bGlnaHQgY29uZXMgKGFkZGl0aXZlIGJsZW5kKVxuICAgIHRoaXMuc3BvdGxpZ2h0R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMuc3BvdGxpZ2h0R3JhcGhpY3Muc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG5cbiAgICAvLyBCYXJuYWJ5IHRoZSBCZWFyIChzdGFnZSBsZWZ0LCBmYWNpbmcgcmlnaHQpXG4gICAgdGhpcy5iYXJuYWJ5ID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUoMCwgMCwgJ2Jhcm5hYnknLCAwKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuODgpXG4gICAgICAuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyBQaXAgdGhlIEZveCAoc3RhZ2UgcmlnaHQsIGZsaXBwZWQgdG8gZmFjZSBsZWZ0IHRvd2FyZCBCYXJuYWJ5KVxuICAgIHRoaXMucGlwID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUoMCwgMCwgJ3BpcCcsIDApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC44OClcbiAgICAgIC5zZXRGbGlwWCh0cnVlKVxuICAgICAgLnNldERlcHRoKDQpO1xuXG4gICAgLy8gU3BvdGxpZ2h0IHNwYXJrIHBhcnRpY2xlIGVtaXR0ZXJcbiAgICB0aGlzLnNwYXJrRW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcygwLCAwLCAnZ29sZF9zcGFyaycsIHtcbiAgICAgIHNwZWVkOiB7IG1pbjogNzAsIG1heDogMjQwIH0sXG4gICAgICBhbmdsZTogeyBtaW46IDIwMCwgbWF4OiAzNDAgfSxcbiAgICAgIHNjYWxlOiB7IHN0YXJ0OiAxLjAsIGVuZDogMCB9LFxuICAgICAgYWxwaGE6IHsgc3RhcnQ6IDEsIGVuZDogMCB9LFxuICAgICAgbGlmZXNwYW46IHsgbWluOiA2NTAsIG1heDogMTIwMCB9LFxuICAgICAgZ3Jhdml0eVk6IDE2MCxcbiAgICAgIHJvdGF0ZTogeyBtaW46IDAsIG1heDogMzYwIH0sXG4gICAgICBibGVuZE1vZGU6ICdBREQnLFxuICAgICAgZW1pdHRpbmc6IGZhbHNlLFxuICAgIH0pO1xuICAgIHRoaXMuc3BhcmtFbWl0dGVyLnNldERlcHRoKDgpO1xuXG4gICAgLy8gU3RhZ2UgbGl2ZSBzcGVlY2ggYnViYmxlIGNvbnRhaW5lclxuICAgIHRoaXMuYnViYmxlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmJ1YmJsZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmJ1YmJsZVNwZWFrZXJMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyM4YzJkMTknLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMCk7XG4gICAgdGhpcy5idWJibGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyMyYjE4MTAnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiAzMjAgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmJ1YmJsZUNvbnRhaW5lci5hZGQoW3RoaXMuYnViYmxlQmcsIHRoaXMuYnViYmxlU3BlYWtlckxhYmVsLCB0aGlzLmJ1YmJsZVRleHRdKTtcblxuICAgIC8vIEluaXRpYWwgbGF5b3V0ICYgcmVzaXplIGxpc3RlbmVyIChjbGVhbmVkIHVwIG9uIHNodXRkb3duKVxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5vblJlYWR5Q2I/LigpO1xuICB9XG5cbiAgcHVibGljIHNldFN0YWdlSGVpZ2h0UmF0aW8ocmF0aW86IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RhZ2VIZWlnaHRSYXRpbyA9IHJhdGlvO1xuICAgIGlmICh0aGlzLmJnKSB7XG4gICAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmcgfHwgIXRoaXMuYmFybmFieSB8fCAhdGhpcy5waXApIHJldHVybjtcblxuICAgIGNvbnN0IGlzQ29tcGFjdFBob25lID0gaGVpZ2h0IDwgNDYwIHx8IHdpZHRoIDwgNjQwO1xuICAgIC8vIFRvcCByZWdpb24gdmlzaWJsZSBhYm92ZSB0aGUgdGVsZXByb21wdGVyIGRlc2tcbiAgICBjb25zdCB2aXNpYmxlU3RhZ2VIID0gaGVpZ2h0ICogdGhpcy5zdGFnZUhlaWdodFJhdGlvO1xuXG4gICAgLy8gRml0IHN0YWdlIGJhY2tncm91bmQgbmljZWx5IGFjcm9zcyB0aGUgZnVsbCB2aWV3cG9ydCB3aGlsZSBmcmFtaW5nIHRoZSBzdGFnZSBsZWRnZSBjbGVhbmx5XG4gICAgY29uc3QgYmdTY2FsZVggPSB3aWR0aCAvIDIwNDg7XG4gICAgY29uc3QgYmdTY2FsZVkgPSBNYXRoLm1heCh2aXNpYmxlU3RhZ2VIICogMS4xNCwgaGVpZ2h0ICogMC42MikgLyAxMDI0O1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heChiZ1NjYWxlWCwgYmdTY2FsZVkpO1xuICAgIHRoaXMuYmcuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgdmlzaWJsZVN0YWdlSCAqIDAuNTIpO1xuXG4gICAgLy8gUG9zaXRpb24gcHVwcGV0cyByZXN0aW5nIGJlaGluZCB0aGUgd29vZGVuIHB1cHBldC1zdGFnZSBsZWRnZVxuICAgIHRoaXMuc3RhZ2VDZW50ZXJZID0gdmlzaWJsZVN0YWdlSCAqIDAuNTI7XG4gICAgdGhpcy5wdXBwZXRCYXNlWSA9IHZpc2libGVTdGFnZUggKiAoaXNDb21wYWN0UGhvbmUgPyAwLjk4IDogMC45NCk7XG5cbiAgICBjb25zdCBzcHJlYWQgPSBNYXRoLm1pbih3aWR0aCAqIDAuMjUsIGlzQ29tcGFjdFBob25lID8gMTgwIDogMjg1KTtcbiAgICB0aGlzLmJhcm5hYnlCYXNlWCA9IHdpZHRoICogMC41IC0gc3ByZWFkO1xuICAgIHRoaXMucGlwQmFzZVggPSB3aWR0aCAqIDAuNSArIHNwcmVhZDtcblxuICAgIC8vIFJlc3BvbnNpdmUgcHVwcGV0IHNjYWxlIChwcmVzZXJ2aW5nIDE6MSB1bmlmb3JtIHNjYWxlIGFjcm9zcyBmcmFtZXMpXG4gICAgY29uc3QgdGFyZ2V0UHVwcGV0SGVpZ2h0ID0gUGhhc2VyLk1hdGguQ2xhbXAodmlzaWJsZVN0YWdlSCAqIChpc0NvbXBhY3RQaG9uZSA/IDAuNzIgOiAwLjY2KSwgMTMwLCAyOTApO1xuICAgIHRoaXMucHVwcGV0U2NhbGUgPSB0YXJnZXRQdXBwZXRIZWlnaHQgLyA1MTI7XG5cbiAgICB0aGlzLmJhcm5hYnkuc2V0U2NhbGUodGhpcy5wdXBwZXRTY2FsZSk7XG4gICAgdGhpcy5waXAuc2V0U2NhbGUodGhpcy5wdXBwZXRTY2FsZSk7XG5cbiAgICB0aGlzLnVwZGF0ZVB1cHBldFBvc2l0aW9ucygpO1xuICAgIHRoaXMucmVkcmF3U3BvdGxpZ2h0cyh3aWR0aCwgdmlzaWJsZVN0YWdlSCk7XG4gICAgdGhpcy5yZWRyYXdTcGVlY2hCdWJibGUod2lkdGgsIHZpc2libGVTdGFnZUgpO1xuICB9XG5cbiAgcHVibGljIHNldEN1ZVByZXNlbnRhdGlvbihzcGVha2VyOiBTcGVha2VySWQsIHNwb2tlbkJ1YmJsZTogc3RyaW5nLCBzaG93QnViYmxlID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlU3BlYWtlciA9IHNwZWFrZXI7XG4gICAgdGhpcy5iYXJuYWJ5TW9vZCA9ICdpZGxlJztcbiAgICB0aGlzLnBpcE1vb2QgPSAnaWRsZSc7XG4gICAgdGhpcy5pc1NwZWFraW5nID0gZmFsc2U7XG4gICAgdGhpcy5idWJibGVTdHIgPSBzcG9rZW5CdWJibGU7XG4gICAgdGhpcy5idWJibGVHb2xkID0gZmFsc2U7XG4gICAgdGhpcy5idWJibGVWaXNpYmxlID0gc2hvd0J1YmJsZTtcblxuICAgIGlmICh0aGlzLmJhcm5hYnkgJiYgdGhpcy5waXApIHtcbiAgICAgIHRoaXMuYmFybmFieS5zZXRGcmFtZShNT09EX0ZSQU1FLmlkbGUpO1xuICAgICAgdGhpcy5waXAuc2V0RnJhbWUoTU9PRF9GUkFNRS5pZGxlKTtcbiAgICAgIHRoaXMucmVkcmF3U3BvdGxpZ2h0cyh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCAqIHRoaXMuc3RhZ2VIZWlnaHRSYXRpbyk7XG4gICAgICB0aGlzLnJlZHJhd1NwZWVjaEJ1YmJsZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCAqIHRoaXMuc3RhZ2VIZWlnaHRSYXRpbyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE1vb2RzKGJhcm5hYnk6IFB1cHBldE1vb2QsIHBpcDogUHVwcGV0TW9vZCk6IHZvaWQge1xuICAgIHRoaXMuYmFybmFieU1vb2QgPSBiYXJuYWJ5O1xuICAgIHRoaXMucGlwTW9vZCA9IHBpcDtcbiAgICBpZiAodGhpcy5iYXJuYWJ5KSB0aGlzLmJhcm5hYnkuc2V0RnJhbWUoTU9PRF9GUkFNRVtiYXJuYWJ5XSk7XG4gICAgaWYgKHRoaXMucGlwKSB0aGlzLnBpcC5zZXRGcmFtZShNT09EX0ZSQU1FW3BpcF0pO1xuICB9XG5cbiAgcHVibGljIGdldE1vb2RzKCk6IHsgYmFybmFieTogUHVwcGV0TW9vZDsgcGlwOiBQdXBwZXRNb29kIH0ge1xuICAgIHJldHVybiB7IGJhcm5hYnk6IHRoaXMuYmFybmFieU1vb2QsIHBpcDogdGhpcy5waXBNb29kIH07XG4gIH1cblxuICBwdWJsaWMgcGxheVN1Y2Nlc3NQZXJmb3JtYW5jZShzcGVha2VyOiBTcGVha2VySWQsIGNvbXBsZXRlZExpbmU6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlU3BlYWtlciA9IHNwZWFrZXI7XG4gICAgdGhpcy5pc1NwZWFraW5nID0gdHJ1ZTtcbiAgICB0aGlzLnNwZWFrVGltZXIgPSAxLjY1O1xuICAgIHRoaXMuc3BvdGxpZ2h0UHVsc2UgPSAxLjA7XG4gICAgdGhpcy5idWJibGVTdHIgPSBjb21wbGV0ZWRMaW5lO1xuICAgIHRoaXMuYnViYmxlR29sZCA9IHRydWU7XG4gICAgdGhpcy5idWJibGVWaXNpYmxlID0gdHJ1ZTtcblxuICAgIC8vIExpc3RlbmVyIGNoZWVycyBoYXBwaWx5IHdoaWxlIHNwZWFrZXIgcGVyZm9ybXMhXG4gICAgaWYgKHNwZWFrZXIgPT09ICdiYXJuYWJ5Jykge1xuICAgICAgdGhpcy5iYXJuYWJ5TW9vZCA9ICd0YWxraW5nJztcbiAgICAgIHRoaXMucGlwTW9vZCA9ICdoYXBweSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGlwTW9vZCA9ICd0YWxraW5nJztcbiAgICAgIHRoaXMuYmFybmFieU1vb2QgPSAnaGFwcHknO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmJhcm5hYnkgJiYgdGhpcy5waXApIHtcbiAgICAgIHRoaXMuYmFybmFieS5zZXRGcmFtZShNT09EX0ZSQU1FW3RoaXMuYmFybmFieU1vb2RdKTtcbiAgICAgIHRoaXMucGlwLnNldEZyYW1lKE1PT0RfRlJBTUVbdGhpcy5waXBNb29kXSk7XG4gICAgICB0aGlzLnJlZHJhd1NwZWVjaEJ1YmJsZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCAqIHRoaXMuc3RhZ2VIZWlnaHRSYXRpbyk7XG5cbiAgICAgIC8vIEJ1cnN0IGdvbGRlbiBzcG90bGlnaHQgc3BhcmtzIGZyYW1pbmcgYWJvdmUgdGhlIHNwZWFraW5nIHB1cHBldCFcbiAgICAgIGNvbnN0IHN4ID0gc3BlYWtlciA9PT0gJ2Jhcm5hYnknID8gdGhpcy5iYXJuYWJ5QmFzZVggOiB0aGlzLnBpcEJhc2VYO1xuICAgICAgY29uc3Qgc3kgPSB0aGlzLnB1cHBldEJhc2VZIC0gMzEwICogdGhpcy5wdXBwZXRTY2FsZTtcbiAgICAgIHRoaXMuc3BhcmtFbWl0dGVyLmV4cGxvZGUoMjQsIHN4LCBzeSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlDb25mdXNlZFJlYWN0aW9uKHNwZWFrZXI6IFNwZWFrZXJJZCk6IHZvaWQge1xuICAgIHRoaXMuaXNTcGVha2luZyA9IGZhbHNlO1xuICAgIGlmIChzcGVha2VyID09PSAnYmFybmFieScpIHtcbiAgICAgIHRoaXMuYmFybmFieU1vb2QgPSAnY29uZnVzZWQnO1xuICAgICAgdGhpcy5waXBNb29kID0gJ2lkbGUnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBpcE1vb2QgPSAnY29uZnVzZWQnO1xuICAgICAgdGhpcy5iYXJuYWJ5TW9vZCA9ICdpZGxlJztcbiAgICB9XG4gICAgaWYgKHRoaXMuYmFybmFieSkgdGhpcy5iYXJuYWJ5LnNldEZyYW1lKE1PT0RfRlJBTUVbdGhpcy5iYXJuYWJ5TW9vZF0pO1xuICAgIGlmICh0aGlzLnBpcCkgdGhpcy5waXAuc2V0RnJhbWUoTU9PRF9GUkFNRVt0aGlzLnBpcE1vb2RdKTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q3VydGFpbkNhbGxDZWxlYnJhdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLmlzU3BlYWtpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmJhcm5hYnlNb29kID0gJ2hhcHB5JztcbiAgICB0aGlzLnBpcE1vb2QgPSAnaGFwcHknO1xuICAgIHRoaXMuYnViYmxlVmlzaWJsZSA9IGZhbHNlO1xuICAgIHRoaXMuc3BvdGxpZ2h0UHVsc2UgPSAxLjI7XG5cbiAgICBpZiAodGhpcy5iYXJuYWJ5ICYmIHRoaXMucGlwKSB7XG4gICAgICB0aGlzLmJhcm5hYnkuc2V0RnJhbWUoTU9PRF9GUkFNRS5oYXBweSk7XG4gICAgICB0aGlzLnBpcC5zZXRGcmFtZShNT09EX0ZSQU1FLmhhcHB5KTtcbiAgICAgIHRoaXMuYnViYmxlQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCBtaWRYID0gdGhpcy5zY2FsZS53aWR0aCAqIDAuNTtcbiAgICAgIGNvbnN0IHkgPSB0aGlzLnB1cHBldEJhc2VZIC0gMTEwO1xuICAgICAgdGhpcy5zcGFya0VtaXR0ZXIuZXhwbG9kZSgyNCwgdGhpcy5iYXJuYWJ5QmFzZVgsIHkpO1xuICAgICAgdGhpcy5zcGFya0VtaXR0ZXIuZXhwbG9kZSgyNCwgdGhpcy5waXBCYXNlWCwgeSk7XG4gICAgICB0aGlzLnNwYXJrRW1pdHRlci5leHBsb2RlKDI4LCBtaWRYLCB5IC0gMzUpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBoaWRlU3BlZWNoQnViYmxlKCk6IHZvaWQge1xuICAgIHRoaXMuYnViYmxlVmlzaWJsZSA9IGZhbHNlO1xuICAgIGlmICh0aGlzLmJ1YmJsZUNvbnRhaW5lcikge1xuICAgICAgdGhpcy5idWJibGVDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgLyoqIERldGVybWluaXN0aWMgc3RlcCBoZWxwZXIgdXNlZCBieSBib3RoIFBoYXNlciB1cGRhdGUgYW5kIHdpbmRvdy5nYW1lLnNpbSgpLiAqL1xuICBwdWJsaWMgc3RlcChkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iYXJuYWJ5IHx8ICF0aGlzLnBpcCkgcmV0dXJuO1xuICAgIHRoaXMuc2ltVGltZSArPSBkdFNlY29uZHM7XG5cbiAgICBpZiAodGhpcy5zcG90bGlnaHRQdWxzZSA+IDApIHtcbiAgICAgIHRoaXMuc3BvdGxpZ2h0UHVsc2UgPSBNYXRoLm1heCgwLCB0aGlzLnNwb3RsaWdodFB1bHNlIC0gZHRTZWNvbmRzICogMC44NSk7XG4gICAgICB0aGlzLnJlZHJhd1Nwb3RsaWdodHModGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQgKiB0aGlzLnN0YWdlSGVpZ2h0UmF0aW8pO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmlzU3BlYWtpbmcpIHtcbiAgICAgIHRoaXMuc3BlYWtUaW1lciAtPSBkdFNlY29uZHM7XG4gICAgICBjb25zdCBtb3V0aE9wZW4gPSBNYXRoLmZsb29yKHRoaXMuc2ltVGltZSAqIDgpICUgMiA9PT0gMDtcbiAgICAgIGNvbnN0IGFjdGl2ZVNwcml0ZSA9IHRoaXMuYWN0aXZlU3BlYWtlciA9PT0gJ2Jhcm5hYnknID8gdGhpcy5iYXJuYWJ5IDogdGhpcy5waXA7XG4gICAgICBpZiAodGhpcy5zcGVha1RpbWVyID4gMCkge1xuICAgICAgICBhY3RpdmVTcHJpdGUuc2V0RnJhbWUobW91dGhPcGVuID8gTU9PRF9GUkFNRS50YWxraW5nIDogTU9PRF9GUkFNRS5pZGxlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaXNTcGVha2luZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLmJhcm5hYnlNb29kID0gJ2hhcHB5JztcbiAgICAgICAgdGhpcy5waXBNb29kID0gJ2hhcHB5JztcbiAgICAgICAgdGhpcy5iYXJuYWJ5LnNldEZyYW1lKE1PT0RfRlJBTUUuaGFwcHkpO1xuICAgICAgICB0aGlzLnBpcC5zZXRGcmFtZShNT09EX0ZSQU1FLmhhcHB5KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVB1cHBldFBvc2l0aW9ucygpO1xuICB9XG5cbiAgb3ZlcnJpZGUgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUHVwcGV0UG9zaXRpb25zKCk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSB0aGlzLnNpbVRpbWU7XG5cbiAgICAvLyBHZW50bGUgdGhlYXRyaWNhbCBoYW5kLXB1cHBldCBib2JiaW5nICsgZW5lcmdldGljIGJvdW5jZSB3aGVuIHRhbGtpbmcvaGFwcHlcbiAgICBjb25zdCBiU3BlYWsgPSB0aGlzLmlzU3BlYWtpbmcgJiYgdGhpcy5hY3RpdmVTcGVha2VyID09PSAnYmFybmFieSc7XG4gICAgY29uc3QgcFNwZWFrID0gdGhpcy5pc1NwZWFraW5nICYmIHRoaXMuYWN0aXZlU3BlYWtlciA9PT0gJ3BpcCc7XG5cbiAgICBjb25zdCBiQm9iID0gYlNwZWFrXG4gICAgICA/IE1hdGguYWJzKE1hdGguc2luKHQgKiAxMSkpICogLTEyXG4gICAgICA6IHRoaXMuYmFybmFieU1vb2QgPT09ICdoYXBweSdcbiAgICAgICAgPyBNYXRoLmFicyhNYXRoLnNpbih0ICogNykpICogLThcbiAgICAgICAgOiBNYXRoLnNpbih0ICogMi4xKSAqIDQ7XG4gICAgY29uc3QgcEJvYiA9IHBTcGVha1xuICAgICAgPyBNYXRoLmFicyhNYXRoLnNpbih0ICogMTEuNSkpICogLTEyXG4gICAgICA6IHRoaXMucGlwTW9vZCA9PT0gJ2hhcHB5J1xuICAgICAgICA/IE1hdGguYWJzKE1hdGguc2luKHQgKiA3LjIgKyAwLjYpKSAqIC04XG4gICAgICAgIDogTWF0aC5zaW4odCAqIDIuMyArIDEuNCkgKiA0O1xuXG4gICAgY29uc3QgYlRpbHQgPSBiU3BlYWtcbiAgICAgID8gTWF0aC5zaW4odCAqIDkpICogMC4wNlxuICAgICAgOiB0aGlzLmJhcm5hYnlNb29kID09PSAnY29uZnVzZWQnXG4gICAgICAgID8gLTAuMDdcbiAgICAgICAgOiBNYXRoLnNpbih0ICogMS40KSAqIDAuMDI7XG4gICAgY29uc3QgcFRpbHQgPSBwU3BlYWtcbiAgICAgID8gTWF0aC5zaW4odCAqIDkuNSkgKiAwLjA2XG4gICAgICA6IHRoaXMucGlwTW9vZCA9PT0gJ2NvbmZ1c2VkJ1xuICAgICAgICA/IDAuMDdcbiAgICAgICAgOiBNYXRoLnNpbih0ICogMS41ICsgMS4xKSAqIDAuMDI7XG5cbiAgICB0aGlzLmJhcm5hYnkuc2V0UG9zaXRpb24odGhpcy5iYXJuYWJ5QmFzZVgsIHRoaXMucHVwcGV0QmFzZVkgKyBiQm9iKTtcbiAgICB0aGlzLmJhcm5hYnkuc2V0Um90YXRpb24oYlRpbHQpO1xuXG4gICAgdGhpcy5waXAuc2V0UG9zaXRpb24odGhpcy5waXBCYXNlWCwgdGhpcy5wdXBwZXRCYXNlWSArIHBCb2IpO1xuICAgIHRoaXMucGlwLnNldFJvdGF0aW9uKHBUaWx0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3U3BvdGxpZ2h0cyh3aWR0aDogbnVtYmVyLCB2aXNpYmxlU3RhZ2VIOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3BvdGxpZ2h0R3JhcGhpY3MpIHJldHVybjtcbiAgICB0aGlzLnNwb3RsaWdodEdyYXBoaWNzLmNsZWFyKCk7XG5cbiAgICBjb25zdCBhY3RpdmVYID0gdGhpcy5hY3RpdmVTcGVha2VyID09PSAnYmFybmFieScgPyB0aGlzLmJhcm5hYnlCYXNlWCA6IHRoaXMucGlwQmFzZVg7XG4gICAgY29uc3Qgb3RoZXJYID0gdGhpcy5hY3RpdmVTcGVha2VyID09PSAnYmFybmFieScgPyB0aGlzLnBpcEJhc2VYIDogdGhpcy5iYXJuYWJ5QmFzZVg7XG4gICAgY29uc3QgdG9wWSA9IC0yMDtcbiAgICBjb25zdCBmbG9vclkgPSB2aXNpYmxlU3RhZ2VIICogMS4wNTtcbiAgICBjb25zdCBjb25lSGFsZlcgPSBNYXRoLm1pbih3aWR0aCAqIDAuMiwgMjIwKTtcblxuICAgIC8vIE1haW4gZ29sZGVuIHNwb3RsaWdodCBvbiBhY3RpdmUgc3BlYWtlclxuICAgIGNvbnN0IG1haW5BbHBoYSA9IDAuMTcgKyB0aGlzLnNwb3RsaWdodFB1bHNlICogMC4xNDtcbiAgICB0aGlzLnNwb3RsaWdodEdyYXBoaWNzLmZpbGxTdHlsZSgweGZmZDI2OSwgbWFpbkFscGhhKTtcbiAgICB0aGlzLnNwb3RsaWdodEdyYXBoaWNzLmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuc3BvdGxpZ2h0R3JhcGhpY3MubW92ZVRvKGFjdGl2ZVggLSAyNCwgdG9wWSk7XG4gICAgdGhpcy5zcG90bGlnaHRHcmFwaGljcy5saW5lVG8oYWN0aXZlWCArIDI0LCB0b3BZKTtcbiAgICB0aGlzLnNwb3RsaWdodEdyYXBoaWNzLmxpbmVUbyhhY3RpdmVYICsgY29uZUhhbGZXLCBmbG9vclkpO1xuICAgIHRoaXMuc3BvdGxpZ2h0R3JhcGhpY3MubGluZVRvKGFjdGl2ZVggLSBjb25lSGFsZlcsIGZsb29yWSk7XG4gICAgdGhpcy5zcG90bGlnaHRHcmFwaGljcy5jbG9zZVBhdGgoKTtcbiAgICB0aGlzLnNwb3RsaWdodEdyYXBoaWNzLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBJbm5lciBicmlnaHQgY29yZSBiZWFtXG4gICAgdGhpcy5zcG90bGlnaHRHcmFwaGljcy5maWxsU3R5bGUoMHhmZmYxYjgsIG1haW5BbHBoYSAqIDAuNjUpO1xuICAgIHRoaXMuc3BvdGxpZ2h0R3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5zcG90bGlnaHRHcmFwaGljcy5tb3ZlVG8oYWN0aXZlWCAtIDEwLCB0b3BZKTtcbiAgICB0aGlzLnNwb3RsaWdodEdyYXBoaWNzLmxpbmVUbyhhY3RpdmVYICsgMTAsIHRvcFkpO1xuICAgIHRoaXMuc3BvdGxpZ2h0R3JhcGhpY3MubGluZVRvKGFjdGl2ZVggKyBjb25lSGFsZlcgKiAwLjUyLCBmbG9vclkpO1xuICAgIHRoaXMuc3BvdGxpZ2h0R3JhcGhpY3MubGluZVRvKGFjdGl2ZVggLSBjb25lSGFsZlcgKiAwLjUyLCBmbG9vclkpO1xuICAgIHRoaXMuc3BvdGxpZ2h0R3JhcGhpY3MuY2xvc2VQYXRoKCk7XG4gICAgdGhpcy5zcG90bGlnaHRHcmFwaGljcy5maWxsUGF0aCgpO1xuXG4gICAgLy8gU29mdCBhbWJpZW50IGZpbGwgb24gbGlzdGVuaW5nIHB1cHBldFxuICAgIHRoaXMuc3BvdGxpZ2h0R3JhcGhpY3MuZmlsbFN0eWxlKDB4ZmZkOThhLCAwLjA2ICsgdGhpcy5zcG90bGlnaHRQdWxzZSAqIDAuMDgpO1xuICAgIHRoaXMuc3BvdGxpZ2h0R3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5zcG90bGlnaHRHcmFwaGljcy5tb3ZlVG8ob3RoZXJYIC0gMTgsIHRvcFkpO1xuICAgIHRoaXMuc3BvdGxpZ2h0R3JhcGhpY3MubGluZVRvKG90aGVyWCArIDE4LCB0b3BZKTtcbiAgICB0aGlzLnNwb3RsaWdodEdyYXBoaWNzLmxpbmVUbyhvdGhlclggKyBjb25lSGFsZlcgKiAwLjcyLCBmbG9vclkpO1xuICAgIHRoaXMuc3BvdGxpZ2h0R3JhcGhpY3MubGluZVRvKG90aGVyWCAtIGNvbmVIYWxmVyAqIDAuNzIsIGZsb29yWSk7XG4gICAgdGhpcy5zcG90bGlnaHRHcmFwaGljcy5jbG9zZVBhdGgoKTtcbiAgICB0aGlzLnNwb3RsaWdodEdyYXBoaWNzLmZpbGxQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd1NwZWVjaEJ1YmJsZSh3aWR0aDogbnVtYmVyLCB2aXNpYmxlU3RhZ2VIOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYnViYmxlQ29udGFpbmVyKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLmJ1YmJsZVZpc2libGUgfHwgIXRoaXMuYnViYmxlU3RyKSB7XG4gICAgICB0aGlzLmJ1YmJsZUNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBpc0NvbXBhY3QgPSB2aXNpYmxlU3RhZ2VIIDwgMjQwIHx8IHdpZHRoIDwgNjQwO1xuICAgIGNvbnN0IG1heFRleHRXID0gTWF0aC5taW4od2lkdGggKiAwLjQ0LCBpc0NvbXBhY3QgPyAyNjAgOiAzNDApO1xuXG4gICAgdGhpcy5idWJibGVTcGVha2VyTGFiZWwuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gMTEgOiAxMyk7XG4gICAgdGhpcy5idWJibGVTcGVha2VyTGFiZWwuc2V0VGV4dChcbiAgICAgIHRoaXMuYWN0aXZlU3BlYWtlciA9PT0gJ2Jhcm5hYnknID8gJ0JBUk5BQlkgU0FZUycgOiAnUElQIFNBWVMnXG4gICAgKTtcblxuICAgIHRoaXMuYnViYmxlVGV4dC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAxNSA6IDE5KTtcbiAgICB0aGlzLmJ1YmJsZVRleHQuc2V0V29yZFdyYXBXaWR0aChtYXhUZXh0VywgdHJ1ZSk7XG4gICAgdGhpcy5idWJibGVUZXh0LnNldFRleHQodGhpcy5idWJibGVTdHIpO1xuXG4gICAgY29uc3QgcGFkWCA9IGlzQ29tcGFjdCA/IDE2IDogMjI7XG4gICAgY29uc3QgcGFkWSA9IGlzQ29tcGFjdCA/IDEwIDogMTQ7XG4gICAgY29uc3QgbGFiZWxIID0gdGhpcy5idWJibGVTcGVha2VyTGFiZWwuaGVpZ2h0ICsgNDtcbiAgICBjb25zdCBidyA9IE1hdGgubWF4KHRoaXMuYnViYmxlVGV4dC53aWR0aCArIHBhZFggKiAyLCBpc0NvbXBhY3QgPyAxNTAgOiAyMDApO1xuICAgIGNvbnN0IGJoID0gbGFiZWxIICsgdGhpcy5idWJibGVUZXh0LmhlaWdodCArIHBhZFkgKiAyO1xuXG4gICAgdGhpcy5idWJibGVCZy5jbGVhcigpO1xuICAgIC8vIFNvZnQgd2FybSBkcm9wIHNoYWRvd1xuICAgIHRoaXMuYnViYmxlQmcuZmlsbFN0eWxlKDB4MWEwOTA2LCAwLjM1KTtcbiAgICB0aGlzLmJ1YmJsZUJnLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyICsgMywgLWJoIC8gMiArIDQsIGJ3LCBiaCwgMTYpO1xuXG4gICAgLy8gQ3JlYW0gcGFyY2htZW50IGZpbGwgKHdhcm1lciBnb2xkIHRpbnQgd2hlbiBzb2x2ZWQhKVxuICAgIHRoaXMuYnViYmxlQmcuZmlsbFN0eWxlKHRoaXMuYnViYmxlR29sZCA/IDB4ZmZmNWQxIDogMHhmZGY2ZTcsIDAuOTYpO1xuICAgIHRoaXMuYnViYmxlQmcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTYpO1xuXG4gICAgLy8gQm9yZGVyXG4gICAgdGhpcy5idWJibGVCZy5saW5lU3R5bGUodGhpcy5idWJibGVHb2xkID8gMyA6IDIsIHRoaXMuYnViYmxlR29sZCA/IDB4ZTVhOTM1IDogMHg5YjVhMzIsIDEpO1xuICAgIHRoaXMuYnViYmxlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxNik7XG5cbiAgICAvLyBQb2ludGVyIHRhaWwgdG93YXJkIHRoZSBhY3RpdmUgcHVwcGV0XG4gICAgY29uc3QgdGFpbERpciA9IHRoaXMuYWN0aXZlU3BlYWtlciA9PT0gJ2Jhcm5hYnknID8gLTEgOiAxO1xuICAgIGNvbnN0IHRhaWxYID0gdGFpbERpciAqIE1hdGgubWluKGJ3ICogMC4yOCwgNjApO1xuICAgIHRoaXMuYnViYmxlQmcuZmlsbFN0eWxlKHRoaXMuYnViYmxlR29sZCA/IDB4ZmZmNWQxIDogMHhmZGY2ZTcsIDAuOTYpO1xuICAgIHRoaXMuYnViYmxlQmcuYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5idWJibGVCZy5tb3ZlVG8odGFpbFggLSAxMCwgYmggLyAyIC0gMik7XG4gICAgdGhpcy5idWJibGVCZy5saW5lVG8odGFpbFggKyAxMCwgYmggLyAyIC0gMik7XG4gICAgdGhpcy5idWJibGVCZy5saW5lVG8odGFpbFggKyB0YWlsRGlyICogMTQsIGJoIC8gMiArIDEyKTtcbiAgICB0aGlzLmJ1YmJsZUJnLmNsb3NlUGF0aCgpO1xuICAgIHRoaXMuYnViYmxlQmcuZmlsbFBhdGgoKTtcblxuICAgIHRoaXMuYnViYmxlU3BlYWtlckxhYmVsLnNldFBvc2l0aW9uKDAsIC1iaCAvIDIgKyBwYWRZIC0gMik7XG4gICAgdGhpcy5idWJibGVUZXh0LnNldFBvc2l0aW9uKDAsIC1iaCAvIDIgKyBwYWRZICsgbGFiZWxIICsgdGhpcy5idWJibGVUZXh0LmhlaWdodCAvIDIpO1xuXG4gICAgLy8gUGxhY2UgYnViYmxlIGNlbnRlcmVkIGluIHRoZSB1cHBlci1taWRkbGUgc3RhZ2UgYmV0d2VlbiBwdXBwZXRzLCBzaGlmdGVkIHNsaWdodGx5IHRvd2FyZCBzcGVha2VyXG4gICAgY29uc3QgYW5jaG9yWCA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgd2lkdGggKiAwLjUgKyAodGhpcy5hY3RpdmVTcGVha2VyID09PSAnYmFybmFieScgPyAtd2lkdGggKiAwLjA1IDogd2lkdGggKiAwLjA1KSxcbiAgICAgIGJ3IC8gMiArIDE4LFxuICAgICAgd2lkdGggLSBidyAvIDIgLSAxOFxuICAgICk7XG4gICAgY29uc3QgYW5jaG9yWSA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgdmlzaWJsZVN0YWdlSCAqIChpc0NvbXBhY3QgPyAwLjM2IDogMC4zMyksXG4gICAgICBiaCAvIDIgKyAoaXNDb21wYWN0ID8gNDIgOiA1OCksXG4gICAgICB2aXNpYmxlU3RhZ2VIIC0gYmggLyAyIC0gMjZcbiAgICApO1xuXG4gICAgdGhpcy5idWJibGVDb250YWluZXIuc2V0UG9zaXRpb24oYW5jaG9yWCwgYW5jaG9yWSk7XG4gICAgdGhpcy5idWJibGVDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgfVxufVxuIiwgImltcG9ydCB7XG4gIENhcFRva2VuLFxuICBEaWFsb2d1ZUN1ZSxcbiAgR2FtZVNjcmVlbixcbiAgUHVuY3R1YXRpb25NYXJrLFxuICBTbG90VG9rZW4sXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFRoZWF0ZXJBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcblxuZXhwb3J0IGludGVyZmFjZSBUZWxlcHJvbXB0ZXJDYWxsYmFja3Mge1xuICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25DdWVTb2x2ZWQ6IChzdGFyc0Vhcm5lZDogbnVtYmVyLCB0aW1lQm9udXM6IGJvb2xlYW4sIGN1ZTogRGlhbG9ndWVDdWUpID0+IHZvaWQ7XG4gIG9uQ3VlTWlzdGFrZTogKGN1ZTogRGlhbG9ndWVDdWUpID0+IHZvaWQ7XG4gIG9uQ29udGludWVBY3Q6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydFNob3c6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbn1cblxuY29uc3QgVFJBWV9NQVJLUzogeyBtYXJrOiBQdW5jdHVhdGlvbk1hcms7IGRpc3BsYXk6IHN0cmluZzsgbGFiZWw6IHN0cmluZyB9W10gPSBbXG4gIHsgbWFyazogJ1wiJywgZGlzcGxheTogJ1x1MjAxQyBcdTIwMUQnLCBsYWJlbDogJ1F1b3RlJyB9LFxuICB7IG1hcms6ICcsJywgZGlzcGxheTogJywnLCBsYWJlbDogJ0NvbW1hJyB9LFxuICB7IG1hcms6ICcuJywgZGlzcGxheTogJy4nLCBsYWJlbDogJ1BlcmlvZCcgfSxcbiAgeyBtYXJrOiAnPycsIGRpc3BsYXk6ICc/JywgbGFiZWw6ICdRdWVzdGlvbicgfSxcbiAgeyBtYXJrOiAnIScsIGRpc3BsYXk6ICchJywgbGFiZWw6ICdFeGNsYWltJyB9LFxuXTtcblxuZXhwb3J0IGNsYXNzIFRlbGVwcm9tcHRlclVJIHtcbiAgcHJpdmF0ZSBhdWRpbzogVGhlYXRlckF1ZGlvO1xuICBwcml2YXRlIGNiOiBUZWxlcHJvbXB0ZXJDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSByb290OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQWN0TGFiZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEN1ZUxhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTdGFyc0xhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZUxhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhcnRCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZGVza0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZXNrQ3VlVGFnOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZXNrVGVtcG9GaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZXNrVGVtcG9MYWJlbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcHJvbXB0ZXJMaW5lRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRyYXlFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVoZWFyc2VCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNsZWFyQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIG1vZGFsT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxTdWJ0aXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxTdGF0czogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgY3VycmVudEN1ZTogRGlhbG9ndWVDdWUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzbG90VmFsdWVzID0gbmV3IE1hcDxzdHJpbmcsIFB1bmN0dWF0aW9uTWFyaz4oKTtcbiAgcHJpdmF0ZSBzbG90TG9ja2VkID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgY2FwU3RhdGVzID0gbmV3IE1hcDxzdHJpbmcsIGJvb2xlYW4+KCk7XG4gIHByaXZhdGUgc2VsZWN0ZWRTbG90SWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGF0dGVtcHRzT25DdWUgPSAwO1xuICBwcml2YXRlIGN1ZUVsYXBzZWQgPSAwO1xuICBwcml2YXRlIGlzTG9ja2VkUGVyZm9ybWluZyA9IGZhbHNlO1xuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG5cbiAgLy8gRHJhZyBzdGF0ZVxuICBwcml2YXRlIGRyYWdNYXJrOiBQdW5jdHVhdGlvbk1hcmsgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnU291cmNlU2xvdElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnR2hvc3Q6IEhUTUxFbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ0FjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdTdGFydFggPSAwO1xuICBwcml2YXRlIGRyYWdTdGFydFkgPSAwO1xuXG4gIHByaXZhdGUga2V5SGFuZGxlcjogKGU6IEtleWJvYXJkRXZlbnQpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoYXVkaW86IFRoZWF0ZXJBdWRpbywgY2I6IFRlbGVwcm9tcHRlckNhbGxiYWNrcykge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLmNiID0gY2I7XG5cbiAgICB0aGlzLnJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpITtcbiAgICB0aGlzLmh1ZEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1iYXInKSE7XG4gICAgdGhpcy5odWRBY3RMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYWN0JykhO1xuICAgIHRoaXMuaHVkQ3VlTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWN1ZScpITtcbiAgICB0aGlzLmh1ZFN0YXJzTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YXJzJykhO1xuICAgIHRoaXMuaHVkU2NvcmVMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gICAgdGhpcy5tdXRlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmRlc2tFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZWxlcHJvbXB0ZXItZGVzaycpITtcbiAgICB0aGlzLmRlc2tDdWVUYWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVzay1jdWUtdGFnJykhO1xuICAgIHRoaXMuZGVza1RlbXBvRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZW1wby1maWxsJykhO1xuICAgIHRoaXMuZGVza1RlbXBvTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVtcG8tbGFiZWwnKSE7XG4gICAgdGhpcy5wcm9tcHRlckxpbmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwcm9tcHRlci1saW5lJykhO1xuICAgIHRoaXMuZmVlZGJhY2tFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXJlY3Rvci1mZWVkYmFjaycpITtcbiAgICB0aGlzLnRyYXlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aWxlLXRyYXknKSE7XG4gICAgdGhpcy5yZWhlYXJzZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVoZWFyc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmNsZWFyQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGVhcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5tb2RhbE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtb3ZlcmxheScpITtcbiAgICB0aGlzLm1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGl0bGUnKSE7XG4gICAgdGhpcy5tb2RhbFN1YnRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXN1YnRpdGxlJykhO1xuICAgIHRoaXMubW9kYWxTdGF0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1zdGF0cycpITtcbiAgICB0aGlzLm1vZGFsQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tb2RhbC1hY3Rpb24nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuYmluZFN0YXRpY0V2ZW50cygpO1xuICAgIHRoaXMucmVuZGVyVHJheSgpO1xuXG4gICAgdGhpcy5rZXlIYW5kbGVyID0gKGU6IEtleWJvYXJkRXZlbnQpID0+IHRoaXMuaGFuZGxlS2V5RG93bihlKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMua2V5SGFuZGxlcik7XG4gIH1cblxuICBwdWJsaWMgc2V0UmVhZHlUb1N0YXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFN0YXRpY0V2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2Iub25TdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5jYi5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbihtdXRlZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJlaGVhcnNlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuaXNMb2NrZWRQZXJmb3JtaW5nIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuY2hlY2tDdWVTdWJtaXNzaW9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNsZWFyQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuaXNMb2NrZWRQZXJmb3JtaW5nIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgIXRoaXMuY3VycmVudEN1ZSkgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U29mdFBvcCgpO1xuICAgICAgZm9yIChjb25zdCB0b2sgb2YgdGhpcy5jdXJyZW50Q3VlLnRva2Vucykge1xuICAgICAgICBpZiAodG9rLmtpbmQgPT09ICdzbG90JyAmJiAhdGhpcy5zbG90TG9ja2VkLmhhcyh0b2suaWQpKSB7XG4gICAgICAgICAgdGhpcy5zbG90VmFsdWVzLmRlbGV0ZSh0b2suaWQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLnNlbGVjdEZpcnN0RW1wdHlTbG90KCk7XG4gICAgICB0aGlzLnJlbmRlclByb21wdGVyTGluZSgpO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayh0aGlzLmN1cnJlbnRDdWUuZGlyZWN0b3JUaXAsICduZXV0cmFsJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1vZGFsQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2FjdF9jb21wbGV0ZScpIHtcbiAgICAgICAgdGhpcy5jYi5vbkNvbnRpbnVlQWN0KCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIHRoaXMuY2Iub25SZXN0YXJ0U2hvdygpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gR2xvYmFsIHBvaW50ZXIgbW92ZS91cCBmb3Igc21vb3RoIGRyYWctYW5kLWRyb3AgYWNyb3NzIG1vdXNlICYgdG91Y2hcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4gdGhpcy5oYW5kbGVQb2ludGVyTW92ZShlKSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChlKSA9PiB0aGlzLmhhbmRsZVBvaW50ZXJVcChlKSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCAoKSA9PiB0aGlzLmNhbmNlbERyYWcoKSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlTXV0ZUJ1dHRvbihtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZUJ0bi50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNyBNdXRlZCcgOiAnXHVEODNEXHVERDBBIFNvdW5kJztcbiAgICB0aGlzLm11dGVCdG4uc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLCBTdHJpbmcobXV0ZWQpKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTY3JlZW4oc2NyZWVuOiBHYW1lU2NyZWVuKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSBzY3JlZW47XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmh1ZEVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5kZXNrRWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAncGxheWluZycpO1xuICAgIHRoaXMubW9kYWxPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoXG4gICAgICAnaGlkZGVuJyxcbiAgICAgIHNjcmVlbiAhPT0gJ2FjdF9jb21wbGV0ZScgJiYgc2NyZWVuICE9PSAnZ2FtZW92ZXInXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVIdWQoXG4gICAgYWN0OiBudW1iZXIsXG4gICAgY3VlSW5kZXg6IG51bWJlcixcbiAgICB0b3RhbEN1ZXM6IG51bWJlcixcbiAgICBzdGFyczogbnVtYmVyLFxuICAgIG1heFN0YXJzOiBudW1iZXIsXG4gICAgc2NvcmU6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCByb21hbiA9IGFjdCA9PT0gMSA/ICdJJyA6IGFjdCA9PT0gMiA/ICdJSScgOiAnSUlJJztcbiAgICB0aGlzLmh1ZEFjdExhYmVsLnRleHRDb250ZW50ID0gYEFjdCAke3JvbWFufWA7XG4gICAgdGhpcy5odWRDdWVMYWJlbC50ZXh0Q29udGVudCA9IGBDdWUgJHtjdWVJbmRleCArIDF9IC8gJHt0b3RhbEN1ZXN9YDtcbiAgICB0aGlzLmh1ZFN0YXJzTGFiZWwudGV4dENvbnRlbnQgPSBgXHUyNjA1ICR7c3RhcnN9IC8gJHttYXhTdGFyc31gO1xuICAgIHRoaXMuaHVkU2NvcmVMYWJlbC50ZXh0Q29udGVudCA9IGAke3Njb3JlfSBwdHNgO1xuICB9XG5cbiAgcHVibGljIGxvYWRDdWUoY3VlOiBEaWFsb2d1ZUN1ZSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudEN1ZSA9IGN1ZTtcbiAgICB0aGlzLnNsb3RWYWx1ZXMuY2xlYXIoKTtcbiAgICB0aGlzLnNsb3RMb2NrZWQuY2xlYXIoKTtcbiAgICB0aGlzLmNhcFN0YXRlcy5jbGVhcigpO1xuICAgIHRoaXMuYXR0ZW1wdHNPbkN1ZSA9IDA7XG4gICAgdGhpcy5jdWVFbGFwc2VkID0gMDtcbiAgICB0aGlzLmlzTG9ja2VkUGVyZm9ybWluZyA9IGZhbHNlO1xuXG4gICAgZm9yIChjb25zdCB0b2sgb2YgY3VlLnRva2Vucykge1xuICAgICAgaWYgKHRvay5raW5kID09PSAnY2FwJykge1xuICAgICAgICAvLyBTdGFydCB3aXRoIHRoZSBvcHBvc2l0ZSBvZiBleHBlY3RlZCBpZiBleHBlY3RlZFVwcGVyIGlzIHRydWUgKHNvIHBsYXllciB0YXBzIHRvIGNhcGl0YWxpemUpXG4gICAgICAgIHRoaXMuY2FwU3RhdGVzLnNldCh0b2suaWQsICF0b2suZXhwZWN0ZWRVcHBlcik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5kZXNrQ3VlVGFnLnRleHRDb250ZW50ID0gYCR7Y3VlLmFjdFRpdGxlfSBcdTAwQjcgQ3VlICR7Y3VlLmN1ZU51bWJlcn1gO1xuICAgIHRoaXMucmVoZWFyc2VCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLnJlaGVhcnNlQnRuLnRleHRDb250ZW50ID0gJ1JlaGVhcnNlISc7XG4gICAgdGhpcy5jbGVhckJ0bi5kaXNhYmxlZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5zZWxlY3RGaXJzdEVtcHR5U2xvdCgpO1xuICAgIHRoaXMucmVuZGVyUHJvbXB0ZXJMaW5lKCk7XG4gICAgdGhpcy5zZXRGZWVkYmFjayhjdWUuZGlyZWN0b3JUaXAsICduZXV0cmFsJyk7XG4gICAgdGhpcy51cGRhdGVUZW1wb0JhcigpO1xuICB9XG5cbiAgcHVibGljIHRpY2soZHRTZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5jdXJyZW50Q3VlIHx8IHRoaXMuaXNMb2NrZWRQZXJmb3JtaW5nKSByZXR1cm47XG4gICAgdGhpcy5jdWVFbGFwc2VkICs9IGR0U2Vjb25kcztcbiAgICB0aGlzLnVwZGF0ZVRlbXBvQmFyKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRlbXBvQmFyKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50Q3VlKSByZXR1cm47XG4gICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgMSAtIHRoaXMuY3VlRWxhcHNlZCAvIHRoaXMuY3VycmVudEN1ZS5wYXJTZWNvbmRzKTtcbiAgICB0aGlzLmRlc2tUZW1wb0ZpbGwuc3R5bGUud2lkdGggPSBgJHtNYXRoLnJvdW5kKHBjdCAqIDEwMCl9JWA7XG4gICAgaWYgKHBjdCA+IDAuMDUpIHtcbiAgICAgIHRoaXMuZGVza1RlbXBvTGFiZWwudGV4dENvbnRlbnQgPSAnVGltaW5nIEJvbnVzIFJlYWR5JztcbiAgICAgIHRoaXMuZGVza1RlbXBvRmlsbC5jbGFzc0xpc3QucmVtb3ZlKCdleHBpcmVkJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZGVza1RlbXBvTGFiZWwudGV4dENvbnRlbnQgPSAnVGFrZSBZb3VyIFRpbWUnO1xuICAgICAgdGhpcy5kZXNrVGVtcG9GaWxsLmNsYXNzTGlzdC5hZGQoJ2V4cGlyZWQnKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd0FjdENvbXBsZXRlTW9kYWwoYWN0OiBudW1iZXIsIGFjdFN0YXJzOiBudW1iZXIsIHRvdGFsU2NvcmU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJvbWFuID0gYWN0ID09PSAxID8gJ0knIDogYWN0ID09PSAyID8gJ0lJJyA6ICdJSUknO1xuICAgIGNvbnN0IG5leHRSb21hbiA9IGFjdCA9PT0gMSA/ICdJSScgOiAnSUlJJztcbiAgICB0aGlzLm1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSBgQWN0ICR7cm9tYW59IENvbXBsZXRlIWA7XG4gICAgdGhpcy5tb2RhbFN1YnRpdGxlLnRleHRDb250ZW50ID1cbiAgICAgIGFjdCA9PT0gMVxuICAgICAgICA/ICdCcmF2byEgQmFybmFieSBhbmQgUGlwIG5haWxlZCB0aGVpciBvcGVuaW5nIGxpbmVzISdcbiAgICAgICAgOiAnU3BsZW5kaWQgc3BvdGxpZ2h0IHRpbWluZyEgUmVhZHkgZm9yIHNwbGl0IHF1b3RhdGlvbnMgaW4gQWN0IElJST8nO1xuICAgIHRoaXMubW9kYWxTdGF0cy5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsXCI+PHNwYW4+QWN0IFN0YXJzPC9zcGFuPjxzdHJvbmc+XHUyNjA1ICR7YWN0U3RhcnN9IC8gOTwvc3Ryb25nPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbFwiPjxzcGFuPlRvdGFsIFNjb3JlPC9zcGFuPjxzdHJvbmc+JHt0b3RhbFNjb3JlfSBwdHM8L3N0cm9uZz48L2Rpdj5cbiAgICBgO1xuICAgIHRoaXMubW9kYWxCdG4udGV4dENvbnRlbnQgPSBgU3RhcnQgQWN0ICR7bmV4dFJvbWFufWA7XG4gICAgdGhpcy5zZXRTY3JlZW4oJ2FjdF9jb21wbGV0ZScpO1xuICB9XG5cbiAgcHVibGljIHNob3dDdXJ0YWluQ2FsbE1vZGFsKHRvdGFsU3RhcnM6IG51bWJlciwgbWF4U3RhcnM6IG51bWJlciwgdG90YWxTY29yZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gJ1N0YW5kaW5nIE92YXRpb24hJztcbiAgICB0aGlzLm1vZGFsU3VidGl0bGUudGV4dENvbnRlbnQgPVxuICAgICAgJ0V2ZXJ5IHF1b3RhdGlvbiBtYXJrLCBjb21tYSwgYW5kIGVuZCBtYXJrIGhpdCBpdHMgbWFyay4gQmFybmFieSAmIFBpcCB0YWtlIHRoZWlyIGZpbmFsIGJvdyEnO1xuICAgIHRoaXMubW9kYWxTdGF0cy5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsXCI+PHNwYW4+VG90YWwgU3RhcnM8L3NwYW4+PHN0cm9uZz5cdTI2MDUgJHt0b3RhbFN0YXJzfSAvICR7bWF4U3RhcnN9PC9zdHJvbmc+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsXCI+PHNwYW4+RmluYWwgU2NvcmU8L3NwYW4+PHN0cm9uZz4ke3RvdGFsU2NvcmV9IHB0czwvc3Ryb25nPjwvZGl2PlxuICAgIGA7XG4gICAgdGhpcy5tb2RhbEJ0bi50ZXh0Q29udGVudCA9ICdFbmNvcmUhIFBsYXkgQWdhaW4nO1xuICAgIHRoaXMuc2V0U2NyZWVuKCdnYW1lb3ZlcicpO1xuICB9XG5cbiAgcHVibGljIGdldEF0dGVtcHRzKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuYXR0ZW1wdHNPbkN1ZTtcbiAgfVxuXG4gIC8qKiBIZWxwZXIgZm9yIGF1dG9tYXRlZCB2ZXJpZmljYXRpb24gJiBhY2Nlc3NpYmlsaXR5IHRlc3RpbmcuICovXG4gIHB1YmxpYyBzb2x2ZUN1cnJlbnRDdWUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRDdWUgfHwgdGhpcy5pc0xvY2tlZFBlcmZvcm1pbmcgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGZvciAoY29uc3QgdG9rIG9mIHRoaXMuY3VycmVudEN1ZS50b2tlbnMpIHtcbiAgICAgIGlmICh0b2sua2luZCA9PT0gJ3Nsb3QnKSB7XG4gICAgICAgIHRoaXMuc2xvdFZhbHVlcy5zZXQodG9rLmlkLCB0b2suZXhwZWN0ZWQpO1xuICAgICAgfSBlbHNlIGlmICh0b2sua2luZCA9PT0gJ2NhcCcpIHtcbiAgICAgICAgdGhpcy5jYXBTdGF0ZXMuc2V0KHRvay5pZCwgdG9rLmV4cGVjdGVkVXBwZXIpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnJlbmRlclByb21wdGVyTGluZSgpO1xuICAgIHRoaXMuY2hlY2tDdWVTdWJtaXNzaW9uKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRyYXkoKTogdm9pZCB7XG4gICAgdGhpcy50cmF5RWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBpdGVtIG9mIFRSQVlfTUFSS1MpIHtcbiAgICAgIGNvbnN0IHRpbGUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIHRpbGUudHlwZSA9ICdidXR0b24nO1xuICAgICAgdGlsZS5jbGFzc05hbWUgPSAndHJheS10aWxlJztcbiAgICAgIHRpbGUuZGF0YXNldC5tYXJrID0gaXRlbS5tYXJrO1xuICAgICAgdGlsZS5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJ0aWxlLWdseXBoXCI+JHtpdGVtLmRpc3BsYXl9PC9zcGFuPjxzcGFuIGNsYXNzPVwidGlsZS1uYW1lXCI+JHtpdGVtLmxhYmVsfTwvc3Bhbj5gO1xuXG4gICAgICB0aWxlLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuaXNMb2NrZWRQZXJmb3JtaW5nIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVBpY2t1cCgpO1xuICAgICAgICB0aGlzLmJlZ2luRHJhZyhpdGVtLm1hcmssIG51bGwsIGUuY2xpZW50WCwgZS5jbGllbnRZLCBpdGVtLmRpc3BsYXkpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMudHJheUVsLmFwcGVuZENoaWxkKHRpbGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmVnaW5EcmFnKFxuICAgIG1hcms6IFB1bmN0dWF0aW9uTWFyayxcbiAgICBzb3VyY2VTbG90SWQ6IHN0cmluZyB8IG51bGwsXG4gICAgY2xpZW50WDogbnVtYmVyLFxuICAgIGNsaWVudFk6IG51bWJlcixcbiAgICBnbHlwaFRleHQ6IHN0cmluZ1xuICApOiB2b2lkIHtcbiAgICB0aGlzLmNhbmNlbERyYWcoKTtcbiAgICB0aGlzLmRyYWdNYXJrID0gbWFyaztcbiAgICB0aGlzLmRyYWdTb3VyY2VTbG90SWQgPSBzb3VyY2VTbG90SWQ7XG4gICAgdGhpcy5kcmFnQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnU3RhcnRYID0gY2xpZW50WDtcbiAgICB0aGlzLmRyYWdTdGFydFkgPSBjbGllbnRZO1xuXG4gICAgY29uc3QgZ2hvc3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBnaG9zdC5jbGFzc05hbWUgPSAnZHJhZy1naG9zdCBoaWRkZW4nO1xuICAgIGdob3N0LnRleHRDb250ZW50ID0gZ2x5cGhUZXh0O1xuICAgIGdob3N0LnN0eWxlLmxlZnQgPSBgJHtjbGllbnRYfXB4YDtcbiAgICBnaG9zdC5zdHlsZS50b3AgPSBgJHtjbGllbnRZfXB4YDtcbiAgICBkb2N1bWVudC5ib2R5LmFwcGVuZENoaWxkKGdob3N0KTtcbiAgICB0aGlzLmRyYWdHaG9zdCA9IGdob3N0O1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVyTW92ZShlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZHJhZ01hcmsgfHwgIXRoaXMuZHJhZ0dob3N0KSByZXR1cm47XG4gICAgY29uc3QgZHggPSBlLmNsaWVudFggLSB0aGlzLmRyYWdTdGFydFg7XG4gICAgY29uc3QgZHkgPSBlLmNsaWVudFkgLSB0aGlzLmRyYWdTdGFydFk7XG4gICAgaWYgKCF0aGlzLmRyYWdBY3RpdmUgJiYgTWF0aC5oeXBvdChkeCwgZHkpID4gOCkge1xuICAgICAgdGhpcy5kcmFnQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH1cbiAgICBpZiAodGhpcy5kcmFnQWN0aXZlKSB7XG4gICAgICB0aGlzLmRyYWdHaG9zdC5zdHlsZS5sZWZ0ID0gYCR7ZS5jbGllbnRYfXB4YDtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LnN0eWxlLnRvcCA9IGAke2UuY2xpZW50WX1weGA7XG4gICAgICB0aGlzLmhpZ2hsaWdodERyb3BUYXJnZXQoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlclVwKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnTWFyaykgcmV0dXJuO1xuICAgIGNvbnN0IG1hcmsgPSB0aGlzLmRyYWdNYXJrO1xuICAgIGNvbnN0IHNvdXJjZVNsb3RJZCA9IHRoaXMuZHJhZ1NvdXJjZVNsb3RJZDtcbiAgICBjb25zdCB3YXNEcmFnZ2luZyA9IHRoaXMuZHJhZ0FjdGl2ZTtcbiAgICB0aGlzLmNhbmNlbERyYWcoKTtcblxuICAgIGlmICh3YXNEcmFnZ2luZykge1xuICAgICAgY29uc3QgdGFyZ2V0U2xvdElkID0gdGhpcy5maW5kU2xvdEF0UG9pbnQoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgaWYgKHRhcmdldFNsb3RJZCAmJiAhdGhpcy5zbG90TG9ja2VkLmhhcyh0YXJnZXRTbG90SWQpKSB7XG4gICAgICAgIGlmIChzb3VyY2VTbG90SWQgJiYgc291cmNlU2xvdElkICE9PSB0YXJnZXRTbG90SWQgJiYgIXRoaXMuc2xvdExvY2tlZC5oYXMoc291cmNlU2xvdElkKSkge1xuICAgICAgICAgIHRoaXMuc2xvdFZhbHVlcy5kZWxldGUoc291cmNlU2xvdElkKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnBsYWNlTWFya0luU2xvdCh0YXJnZXRTbG90SWQsIG1hcmspO1xuICAgICAgfSBlbHNlIGlmIChzb3VyY2VTbG90SWQgJiYgIXRoaXMuc2xvdExvY2tlZC5oYXMoc291cmNlU2xvdElkKSkge1xuICAgICAgICAvLyBEcmFnZ2VkIG9mZiB0aGUgc2xvdCAtPiByZW1vdmUgaXRcbiAgICAgICAgdGhpcy5zbG90VmFsdWVzLmRlbGV0ZShzb3VyY2VTbG90SWQpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTb2Z0UG9wKCk7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRTbG90SWQgPSBzb3VyY2VTbG90SWQ7XG4gICAgICAgIHRoaXMucmVuZGVyUHJvbXB0ZXJMaW5lKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFRhcCAvIENsaWNrIGZhbGxiYWNrIVxuICAgICAgaWYgKCFzb3VyY2VTbG90SWQpIHtcbiAgICAgICAgLy8gQ2xpY2tlZCBhIHRyYXkgdGlsZSAtPiBwbGFjZSBpbnRvIHNlbGVjdGVkIHNsb3QgKG9yIGZpcnN0IGVtcHR5IHNsb3QpXG4gICAgICAgIGNvbnN0IHRhcmdldCA9XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZFNsb3RJZCAmJiAhdGhpcy5zbG90TG9ja2VkLmhhcyh0aGlzLnNlbGVjdGVkU2xvdElkKVxuICAgICAgICAgICAgPyB0aGlzLnNlbGVjdGVkU2xvdElkXG4gICAgICAgICAgICA6IHRoaXMuZ2V0Rmlyc3RFbXB0eVNsb3RJZCgpO1xuICAgICAgICBpZiAodGFyZ2V0KSB7XG4gICAgICAgICAgdGhpcy5wbGFjZU1hcmtJblNsb3QodGFyZ2V0LCBtYXJrKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICghdGhpcy5zbG90TG9ja2VkLmhhcyhzb3VyY2VTbG90SWQpKSB7XG4gICAgICAgIC8vIENsaWNrZWQgYW4gZXhpc3RpbmcgZmlsbGVkIHNsb3QgLT4gY2xlYXIgJiBzZWxlY3QgaXRcbiAgICAgICAgdGhpcy5zbG90VmFsdWVzLmRlbGV0ZShzb3VyY2VTbG90SWQpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTb2Z0UG9wKCk7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRTbG90SWQgPSBzb3VyY2VTbG90SWQ7XG4gICAgICAgIHRoaXMucmVuZGVyUHJvbXB0ZXJMaW5lKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjYW5jZWxEcmFnKCk6IHZvaWQge1xuICAgIHRoaXMuZHJhZ01hcmsgPSBudWxsO1xuICAgIHRoaXMuZHJhZ1NvdXJjZVNsb3RJZCA9IG51bGw7XG4gICAgdGhpcy5kcmFnQWN0aXZlID0gZmFsc2U7XG4gICAgaWYgKHRoaXMuZHJhZ0dob3N0KSB7XG4gICAgICB0aGlzLmRyYWdHaG9zdC5yZW1vdmUoKTtcbiAgICAgIHRoaXMuZHJhZ0dob3N0ID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5wcm9tcHRlckxpbmVFbFxuICAgICAgLnF1ZXJ5U2VsZWN0b3JBbGwoJy5kcm9wLXNsb3QuZHJhZy1vdmVyJylcbiAgICAgIC5mb3JFYWNoKChlbCkgPT4gZWwuY2xhc3NMaXN0LnJlbW92ZSgnZHJhZy1vdmVyJykpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kU2xvdEF0UG9pbnQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBzdHJpbmcgfCBudWxsIHtcbiAgICBjb25zdCBzbG90cyA9IHRoaXMucHJvbXB0ZXJMaW5lRWwucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5kcm9wLXNsb3QnKTtcbiAgICBsZXQgYmVzdElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSA0MjsgLy8gR2VuZXJvdXMgc25hcCByYWRpdXMgZm9yIHRvdWNoICYga2lkcyFcblxuICAgIHNsb3RzLmZvckVhY2goKHNsb3QpID0+IHtcbiAgICAgIGNvbnN0IHJlY3QgPSBzbG90LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3QgY3ggPSByZWN0LmxlZnQgKyByZWN0LndpZHRoIC8gMjtcbiAgICAgIGNvbnN0IGN5ID0gcmVjdC50b3AgKyByZWN0LmhlaWdodCAvIDI7XG4gICAgICBjb25zdCBpbnNpZGUgPSB4ID49IHJlY3QubGVmdCAtIDEwICYmIHggPD0gcmVjdC5yaWdodCArIDEwICYmIHkgPj0gcmVjdC50b3AgLSAxMCAmJiB5IDw9IHJlY3QuYm90dG9tICsgMTA7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdCh4IC0gY3gsIHkgLSBjeSk7XG4gICAgICBpZiAoaW5zaWRlIHx8IGRpc3QgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGluc2lkZSA/IDAgOiBkaXN0O1xuICAgICAgICBiZXN0SWQgPSBzbG90LmRhdGFzZXQuc2xvdElkIHx8IG51bGw7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICByZXR1cm4gYmVzdElkO1xuICB9XG5cbiAgcHJpdmF0ZSBoaWdobGlnaHREcm9wVGFyZ2V0KHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdGFyZ2V0SWQgPSB0aGlzLmZpbmRTbG90QXRQb2ludCh4LCB5KTtcbiAgICB0aGlzLnByb21wdGVyTGluZUVsLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcuZHJvcC1zbG90JykuZm9yRWFjaCgoc2xvdCkgPT4ge1xuICAgICAgc2xvdC5jbGFzc0xpc3QudG9nZ2xlKCdkcmFnLW92ZXInLCBzbG90LmRhdGFzZXQuc2xvdElkID09PSB0YXJnZXRJZCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBsYWNlTWFya0luU2xvdChzbG90SWQ6IHN0cmluZywgbWFyazogUHVuY3R1YXRpb25NYXJrKTogdm9pZCB7XG4gICAgdGhpcy5zbG90VmFsdWVzLnNldChzbG90SWQsIG1hcmspO1xuICAgIHRoaXMuYXVkaW8ucGxheVNuYXAoKTtcbiAgICB0aGlzLnNlbGVjdE5leHRFbXB0eVNsb3RBZnRlcihzbG90SWQpO1xuICAgIHRoaXMucmVuZGVyUHJvbXB0ZXJMaW5lKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEZpcnN0RW1wdHlTbG90SWQoKTogc3RyaW5nIHwgbnVsbCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRDdWUpIHJldHVybiBudWxsO1xuICAgIGZvciAoY29uc3QgdG9rIG9mIHRoaXMuY3VycmVudEN1ZS50b2tlbnMpIHtcbiAgICAgIGlmICh0b2sua2luZCA9PT0gJ3Nsb3QnICYmICF0aGlzLnNsb3RWYWx1ZXMuaGFzKHRvay5pZCkpIHtcbiAgICAgICAgcmV0dXJuIHRvay5pZDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdEZpcnN0RW1wdHlTbG90KCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRTbG90SWQgPSB0aGlzLmdldEZpcnN0RW1wdHlTbG90SWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0TmV4dEVtcHR5U2xvdEFmdGVyKGN1cnJlbnRJZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRDdWUpIHJldHVybjtcbiAgICBjb25zdCBzbG90cyA9IHRoaXMuY3VycmVudEN1ZS50b2tlbnMuZmlsdGVyKCh0KTogdCBpcyBTbG90VG9rZW4gPT4gdC5raW5kID09PSAnc2xvdCcpO1xuICAgIGNvbnN0IGlkeCA9IHNsb3RzLmZpbmRJbmRleCgocykgPT4gcy5pZCA9PT0gY3VycmVudElkKTtcbiAgICBmb3IgKGxldCBpID0gaWR4ICsgMTsgaSA8IHNsb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoIXRoaXMuc2xvdFZhbHVlcy5oYXMoc2xvdHNbaV0uaWQpKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRTbG90SWQgPSBzbG90c1tpXS5pZDtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnNlbGVjdGVkU2xvdElkID0gdGhpcy5nZXRGaXJzdEVtcHR5U2xvdElkKCk7XG4gIH1cblxuICBwcml2YXRlIGZvcm1hdERpc3BsYXlNYXJrKG1hcms6IFB1bmN0dWF0aW9uTWFyaywgcm9sZTogU2xvdFRva2VuWydyb2xlJ10pOiBzdHJpbmcge1xuICAgIGlmIChtYXJrID09PSAnXCInKSB7XG4gICAgICByZXR1cm4gcm9sZSA9PT0gJ29wZW5fcXVvdGUnID8gJ1x1MjAxQycgOiAnXHUyMDFEJztcbiAgICB9XG4gICAgcmV0dXJuIG1hcms7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclByb21wdGVyTGluZSh3cm9uZ1Nsb3RJZHM/OiBTZXQ8c3RyaW5nPiwgd3JvbmdDYXBJZHM/OiBTZXQ8c3RyaW5nPik6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50Q3VlKSByZXR1cm47XG4gICAgdGhpcy5wcm9tcHRlckxpbmVFbC5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgdG9rIG9mIHRoaXMuY3VycmVudEN1ZS50b2tlbnMpIHtcbiAgICAgIGlmICh0b2sua2luZCA9PT0gJ3RleHQnKSB7XG4gICAgICAgIGNvbnN0IHNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIHNwYW4uY2xhc3NOYW1lID0gJ3NjcmlwdC13b3JkJztcbiAgICAgICAgc3Bhbi50ZXh0Q29udGVudCA9IHRvay50ZXh0O1xuICAgICAgICB0aGlzLnByb21wdGVyTGluZUVsLmFwcGVuZENoaWxkKHNwYW4pO1xuICAgICAgfSBlbHNlIGlmICh0b2sua2luZCA9PT0gJ2NhcCcpIHtcbiAgICAgICAgY29uc3QgaXNVcHBlciA9IHRoaXMuY2FwU3RhdGVzLmdldCh0b2suaWQpID8/IGZhbHNlO1xuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjYXAtY2hpcCc7XG4gICAgICAgIGlmIChpc1VwcGVyKSBidG4uY2xhc3NMaXN0LmFkZCgnaXMtdXBwZXInKTtcbiAgICAgICAgaWYgKHdyb25nQ2FwSWRzPy5oYXModG9rLmlkKSkgYnRuLmNsYXNzTGlzdC5hZGQoJ2lzLXdyb25nJyk7XG4gICAgICAgIGlmICh0aGlzLmlzTG9ja2VkUGVyZm9ybWluZykgYnRuLmNsYXNzTGlzdC5hZGQoJ2lzLWNvcnJlY3QnKTtcbiAgICAgICAgYnRuLmRhdGFzZXQuY2FwSWQgPSB0b2suaWQ7XG4gICAgICAgIGJ0bi50aXRsZSA9ICdUYXAgdG8gdG9nZ2xlIGNhcGl0YWxpemF0aW9uJztcbiAgICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImNhcC10ZXh0XCI+JHtpc1VwcGVyID8gdG9rLnVwcGVyIDogdG9rLmxvd2VyfTwvc3Bhbj48c3BhbiBjbGFzcz1cImNhcC1iYWRnZVwiPkFhPC9zcGFuPmA7XG5cbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIGlmICh0aGlzLmlzTG9ja2VkUGVyZm9ybWluZyB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheVNvZnRQb3AoKTtcbiAgICAgICAgICB0aGlzLmNhcFN0YXRlcy5zZXQodG9rLmlkLCAhaXNVcHBlcik7XG4gICAgICAgICAgdGhpcy5yZW5kZXJQcm9tcHRlckxpbmUoKTtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKHRvay5zcGFjZUFmdGVyKSB7XG4gICAgICAgICAgYnRuLnN0eWxlLm1hcmdpblJpZ2h0ID0gJzEwcHgnO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucHJvbXB0ZXJMaW5lRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIH0gZWxzZSBpZiAodG9rLmtpbmQgPT09ICdzbG90Jykge1xuICAgICAgICBjb25zdCB2YWwgPSB0aGlzLnNsb3RWYWx1ZXMuZ2V0KHRvay5pZCk7XG4gICAgICAgIGNvbnN0IGlzTG9ja2VkID0gdGhpcy5zbG90TG9ja2VkLmhhcyh0b2suaWQpO1xuICAgICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZFNsb3RJZCA9PT0gdG9rLmlkICYmICFpc0xvY2tlZCAmJiAhdGhpcy5pc0xvY2tlZFBlcmZvcm1pbmc7XG4gICAgICAgIGNvbnN0IGlzV3JvbmcgPSB3cm9uZ1Nsb3RJZHM/Lmhhcyh0b2suaWQpID8/IGZhbHNlO1xuXG4gICAgICAgIGNvbnN0IHNsb3RCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgc2xvdEJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIHNsb3RCdG4uY2xhc3NOYW1lID0gJ2Ryb3Atc2xvdCc7XG4gICAgICAgIHNsb3RCdG4uZGF0YXNldC5zbG90SWQgPSB0b2suaWQ7XG4gICAgICAgIHNsb3RCdG4uc2V0QXR0cmlidXRlKCdhcmlhLWxhYmVsJywgYFB1bmN0dWF0aW9uIHNsb3QgJHt0b2suaWR9YCk7XG5cbiAgICAgICAgaWYgKHZhbCkgc2xvdEJ0bi5jbGFzc0xpc3QuYWRkKCdmaWxsZWQnKTtcbiAgICAgICAgaWYgKGlzU2VsZWN0ZWQpIHNsb3RCdG4uY2xhc3NMaXN0LmFkZCgnc2VsZWN0ZWQnKTtcbiAgICAgICAgaWYgKGlzTG9ja2VkIHx8IHRoaXMuaXNMb2NrZWRQZXJmb3JtaW5nKSBzbG90QnRuLmNsYXNzTGlzdC5hZGQoJ2xvY2tlZCcpO1xuICAgICAgICBpZiAoaXNXcm9uZykgc2xvdEJ0bi5jbGFzc0xpc3QuYWRkKCd3cm9uZycpO1xuICAgICAgICBpZiAodG9rLnNwYWNlQmVmb3JlKSBzbG90QnRuLnN0eWxlLm1hcmdpbkxlZnQgPSAnMTBweCc7XG4gICAgICAgIGlmICh0b2suc3BhY2VBZnRlcikgc2xvdEJ0bi5zdHlsZS5tYXJnaW5SaWdodCA9ICcxMnB4JztcblxuICAgICAgICBzbG90QnRuLnRleHRDb250ZW50ID0gdmFsID8gdGhpcy5mb3JtYXREaXNwbGF5TWFyayh2YWwsIHRvay5yb2xlKSA6ICdcdTAwQjcnO1xuXG4gICAgICAgIHNsb3RCdG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgICAgIGlmICh0aGlzLmlzTG9ja2VkUGVyZm9ybWluZyB8fCBpc0xvY2tlZCB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICBpZiAodmFsKSB7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlQaWNrdXAoKTtcbiAgICAgICAgICAgIHRoaXMuYmVnaW5EcmFnKHZhbCwgdG9rLmlkLCBlLmNsaWVudFgsIGUuY2xpZW50WSwgdGhpcy5mb3JtYXREaXNwbGF5TWFyayh2YWwsIHRvay5yb2xlKSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgICAgICB0aGlzLnNlbGVjdGVkU2xvdElkID0gdG9rLmlkO1xuICAgICAgICAgICAgdGhpcy5yZW5kZXJQcm9tcHRlckxpbmUoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHRoaXMucHJvbXB0ZXJMaW5lRWwuYXBwZW5kQ2hpbGQoc2xvdEJ0bik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVLZXlEb3duKGU6IEtleWJvYXJkRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzTG9ja2VkUGVyZm9ybWluZyB8fCAhdGhpcy5jdXJyZW50Q3VlKSByZXR1cm47XG4gICAgaWYgKGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmNoZWNrQ3VlU3VibWlzc2lvbigpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoZS5rZXkgPT09ICdCYWNrc3BhY2UnICYmIHRoaXMuc2VsZWN0ZWRTbG90SWQgJiYgIXRoaXMuc2xvdExvY2tlZC5oYXModGhpcy5zZWxlY3RlZFNsb3RJZCkpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuc2xvdFZhbHVlcy5kZWxldGUodGhpcy5zZWxlY3RlZFNsb3RJZCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTb2Z0UG9wKCk7XG4gICAgICB0aGlzLnJlbmRlclByb21wdGVyTGluZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCB2YWxpZE1hcmtzOiBQdW5jdHVhdGlvbk1hcmtbXSA9IFsnXCInLCAnLCcsICcuJywgJz8nLCAnISddO1xuICAgIGlmICh2YWxpZE1hcmtzLmluY2x1ZGVzKGUua2V5IGFzIFB1bmN0dWF0aW9uTWFyaykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGNvbnN0IHRhcmdldCA9XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRTbG90SWQgJiYgIXRoaXMuc2xvdExvY2tlZC5oYXModGhpcy5zZWxlY3RlZFNsb3RJZClcbiAgICAgICAgICA/IHRoaXMuc2VsZWN0ZWRTbG90SWRcbiAgICAgICAgICA6IHRoaXMuZ2V0Rmlyc3RFbXB0eVNsb3RJZCgpO1xuICAgICAgaWYgKHRhcmdldCkge1xuICAgICAgICB0aGlzLnBsYWNlTWFya0luU2xvdCh0YXJnZXQsIGUua2V5IGFzIFB1bmN0dWF0aW9uTWFyayk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0N1ZVN1Ym1pc3Npb24oKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRDdWUpIHJldHVybjtcblxuICAgIGNvbnN0IHNsb3RzID0gdGhpcy5jdXJyZW50Q3VlLnRva2Vucy5maWx0ZXIoKHQpOiB0IGlzIFNsb3RUb2tlbiA9PiB0LmtpbmQgPT09ICdzbG90Jyk7XG4gICAgY29uc3QgY2FwcyA9IHRoaXMuY3VycmVudEN1ZS50b2tlbnMuZmlsdGVyKCh0KTogdCBpcyBDYXBUb2tlbiA9PiB0LmtpbmQgPT09ICdjYXAnKTtcblxuICAgIC8vIDEuIENoZWNrIGlmIGFueSBzbG90IGlzIGVtcHR5XG4gICAgY29uc3QgZW1wdHlTbG90cyA9IHNsb3RzLmZpbHRlcigocykgPT4gIXRoaXMuc2xvdFZhbHVlcy5oYXMocy5pZCkpO1xuICAgIGlmIChlbXB0eVNsb3RzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUdlbnRsZUhtbSgpO1xuICAgICAgdGhpcy5zZWxlY3RlZFNsb3RJZCA9IGVtcHR5U2xvdHNbMF0uaWQ7XG4gICAgICBjb25zdCB3cm9uZ1NldCA9IG5ldyBTZXQoZW1wdHlTbG90cy5tYXAoKHMpID0+IHMuaWQpKTtcbiAgICAgIHRoaXMucmVuZGVyUHJvbXB0ZXJMaW5lKHdyb25nU2V0KTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgIGBGaWxsIGFsbCBnbG93aW5nIHNsb3RzIGZpcnN0ICgke2VtcHR5U2xvdHMubGVuZ3RofSBsZWZ0KSBiZWZvcmUgdGhlIHB1cHBldHMgdGFrZSB0aGVpciBjdWUhYCxcbiAgICAgICAgJ3dhcm4nXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDIuIFZhbGlkYXRlIGV2ZXJ5IHNsb3QgJiBjYXBpdGFsaXphdGlvbiBjaGlwXG4gICAgdGhpcy5hdHRlbXB0c09uQ3VlICs9IDE7XG4gICAgY29uc3Qgd3JvbmdTbG90czogU2xvdFRva2VuW10gPSBbXTtcbiAgICBjb25zdCB3cm9uZ0NhcHM6IENhcFRva2VuW10gPSBbXTtcblxuICAgIGZvciAoY29uc3QgcyBvZiBzbG90cykge1xuICAgICAgY29uc3QgcGxhY2VkID0gdGhpcy5zbG90VmFsdWVzLmdldChzLmlkKTtcbiAgICAgIGlmIChwbGFjZWQgPT09IHMuZXhwZWN0ZWQpIHtcbiAgICAgICAgdGhpcy5zbG90TG9ja2VkLmFkZChzLmlkKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHdyb25nU2xvdHMucHVzaChzKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGMgb2YgY2Fwcykge1xuICAgICAgY29uc3QgaXNVcHBlciA9IHRoaXMuY2FwU3RhdGVzLmdldChjLmlkKSA/PyBmYWxzZTtcbiAgICAgIGlmIChpc1VwcGVyICE9PSBjLmV4cGVjdGVkVXBwZXIpIHtcbiAgICAgICAgd3JvbmdDYXBzLnB1c2goYyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHdyb25nU2xvdHMubGVuZ3RoID09PSAwICYmIHdyb25nQ2Fwcy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFNVQ0NFU1MhXG4gICAgICB0aGlzLmlzTG9ja2VkUGVyZm9ybWluZyA9IHRydWU7XG4gICAgICB0aGlzLnJlaGVhcnNlQnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMucmVoZWFyc2VCdG4udGV4dENvbnRlbnQgPSAnT24gU3RhZ2UhJztcbiAgICAgIHRoaXMuY2xlYXJCdG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgdGhpcy5zZWxlY3RlZFNsb3RJZCA9IG51bGw7XG5cbiAgICAgIGNvbnN0IHN0YXJzRWFybmVkID0gdGhpcy5hdHRlbXB0c09uQ3VlID09PSAxID8gMyA6IHRoaXMuYXR0ZW1wdHNPbkN1ZSA9PT0gMiA/IDIgOiAxO1xuICAgICAgY29uc3QgdGltZUJvbnVzID0gdGhpcy5jdWVFbGFwc2VkIDw9IHRoaXMuY3VycmVudEN1ZS5wYXJTZWNvbmRzO1xuXG4gICAgICB0aGlzLnJlbmRlclByb21wdGVyTGluZSgpO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICAgdGltZUJvbnVzXG4gICAgICAgICAgPyBgQnJhdm8hIFNwb3QtT24gVGltaW5nISBcdTI2MDUgJHtzdGFyc0Vhcm5lZH0vMyBcdTIwMTQgTGlzdGVuIHRvICR7dGhpcy5jdXJyZW50Q3VlLnNwZWFrZXJOYW1lfSBwZXJmb3JtIWBcbiAgICAgICAgICA6IGBCcmF2byEgXHUyNjA1ICR7c3RhcnNFYXJuZWR9LzMgXHUyMDE0IExpc3RlbiB0byAke3RoaXMuY3VycmVudEN1ZS5zcGVha2VyTmFtZX0gcGVyZm9ybSFgLFxuICAgICAgICAnc3VjY2VzcydcbiAgICAgICk7XG5cbiAgICAgIHRoaXMuY2Iub25DdWVTb2x2ZWQoc3RhcnNFYXJuZWQsIHRpbWVCb251cywgdGhpcy5jdXJyZW50Q3VlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUsIHNwZWNpZmljIHRoZWF0ZXItZGlyZWN0b3IgaGludCFcbiAgICB0aGlzLmF1ZGlvLnBsYXlHZW50bGVIbW0oKTtcbiAgICBjb25zdCB3cm9uZ1Nsb3RTZXQgPSBuZXcgU2V0KHdyb25nU2xvdHMubWFwKChzKSA9PiBzLmlkKSk7XG4gICAgY29uc3Qgd3JvbmdDYXBTZXQgPSBuZXcgU2V0KHdyb25nQ2Fwcy5tYXAoKGMpID0+IGMuaWQpKTtcblxuICAgIGlmICh3cm9uZ1Nsb3RzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRTbG90SWQgPSB3cm9uZ1Nsb3RzWzBdLmlkO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyUHJvbXB0ZXJMaW5lKHdyb25nU2xvdFNldCwgd3JvbmdDYXBTZXQpO1xuXG4gICAgY29uc3QgaGludE1zZyA9XG4gICAgICB3cm9uZ1Nsb3RzLmxlbmd0aCA+IDBcbiAgICAgICAgPyBgRGlyZWN0b3IncyBOb3RlOiAke3dyb25nU2xvdHNbMF0uaGludH1gXG4gICAgICAgIDogYERpcmVjdG9yJ3MgTm90ZTogJHt3cm9uZ0NhcHNbMF0uaGludH1gO1xuXG4gICAgdGhpcy5zZXRGZWVkYmFjayhoaW50TXNnLCAnd2FybicpO1xuICAgIHRoaXMuY2Iub25DdWVNaXN0YWtlKHRoaXMuY3VycmVudEN1ZSk7XG4gIH1cblxuICBwcml2YXRlIHNldEZlZWRiYWNrKHRleHQ6IHN0cmluZywgdG9uZTogJ25ldXRyYWwnIHwgJ3dhcm4nIHwgJ3N1Y2Nlc3MnKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja0VsLnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLmZlZWRiYWNrRWwuY2xhc3NMaXN0LnJlbW92ZSgndG9uZS1uZXV0cmFsJywgJ3RvbmUtd2FybicsICd0b25lLXN1Y2Nlc3MnKTtcbiAgICB0aGlzLmZlZWRiYWNrRWwuY2xhc3NMaXN0LmFkZChgdG9uZS0ke3RvbmV9YCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDRVosTUFBTSxhQUF3QztBQUFBLElBQ25ELEdBQUc7QUFBQSxJQUNILEdBQUc7QUFBQSxJQUNILEdBQUc7QUFBQSxFQUNMO0FBRU8sTUFBTSxnQkFBK0I7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQUkxQztBQUFBLE1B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
