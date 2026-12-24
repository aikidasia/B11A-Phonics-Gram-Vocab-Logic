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

  // ../tmp/pf-build-phaser-shim-FixwKf/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-FixwKf/phaser-global-shim.cjs"(exports, module) {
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

  // src/data/idioms.ts
  var IDIOMS = [
    {
      id: "spill_the_beans",
      phrase: "Spill the beans",
      category: "Idiom",
      stampTitle: "Secret Keeper Seal",
      speaker: "Maya",
      storyLead: "Before Leo\u2019s surprise birthday party, Maya whispers to her brother:",
      dialogueBefore: "\u201CShh! Don\u2019t ",
      dialogueHighlight: "spill the beans",
      dialogueAfter: " about the cake before Leo walks through the door!\u201D",
      choices: [
        "Drop your dinner on the kitchen floor",
        "Accidentally give away a secret",
        "Plant a garden in the backyard",
        "Cook a giant pot of soup for friends"
      ],
      correctIndex: 1,
      owlRhyme: "When secrets slip out, though you promised to keep \u2019em, those tumbling beans mean you couldn\u2019t just zip \u2019em!",
      literalCaption: "A clumsy jar of bouncing beans!",
      figurativeCaption: "Keeping a birthday surprise secret!",
      accentColor: 15105570
    },
    {
      id: "break_a_leg",
      phrase: "Break a leg",
      category: "Idiom",
      stampTitle: "Stage Star Seal",
      speaker: "Coach Nora",
      storyLead: "Right before the school play curtain rises, Coach Nora grins and tells Sam:",
      dialogueBefore: "\u201CYou practiced all month\u2014go out there and ",
      dialogueHighlight: "break a leg",
      dialogueAfter: " tonight!\u201D",
      choices: [
        "Wish someone good luck on stage",
        "Take a sudden nap behind the curtains",
        "Trip over the wooden theater props",
        "Forget all the lines in the script"
      ],
      correctIndex: 0,
      owlRhyme: "No plaster or crutches are needed tonight\u2014in theater talk, this just wishes you bright!",
      literalCaption: "A dramatic cast under the spotlight!",
      figurativeCaption: "Cheering a performer on for good luck!",
      accentColor: 12597547
    },
    {
      id: "piece_of_cake",
      phrase: "Piece of cake",
      category: "Idiom",
      stampTitle: "Breezy Scholar Seal",
      speaker: "Devon",
      storyLead: "After studying fractions all week, Devon finishes the math quiz early and smiles:",
      dialogueBefore: "\u201CI was nervous at first, but that quiz was a ",
      dialogueHighlight: "piece of cake",
      dialogueAfter: "!\u201D",
      choices: [
        "A messy recipe that takes all afternoon",
        "A sweet snack eaten during recess",
        "Something that turns out very easy to do",
        "A puzzle that nobody in class can solve"
      ],
      correctIndex: 2,
      owlRhyme: "No frosting or fork is required to win\u2014when tasks feel this simple, you breeze right on in!",
      literalCaption: "A frosted slice sitting on a math desk!",
      figurativeCaption: "Breezing effortlessly through a quiz!",
      accentColor: 14254330
    },
    {
      id: "cat_out_of_bag",
      phrase: "Let the cat out of the bag",
      category: "Idiom",
      stampTitle: "Mystery Reveal Seal",
      speaker: "Tessa",
      storyLead: "Mom planned a weekend camping trip, until Tessa\u2019s little brother blurted it out:",
      dialogueBefore: "\u201COops! Milo just ",
      dialogueHighlight: "let the cat out of the bag",
      dialogueAfter: " about our surprise trip!\u201D",
      choices: [
        "Adopt a stray kitten from the shelter",
        "Pack too many sweaters for a vacation",
        "Hide your backpack under the sofa",
        "Reveal a secret or surprise too soon"
      ],
      correctIndex: 3,
      owlRhyme: "Once whiskers pop free from a tightly tied sack, a surprise that\u2019s been spoken can never go back!",
      literalCaption: "A mischievous tabby springing from a satchel!",
      figurativeCaption: "Blurting out a surprise before the big reveal!",
      accentColor: 1482885
    },
    {
      id: "under_the_weather",
      phrase: "Under the weather",
      category: "Idiom",
      stampTitle: "Cozy Remedy Seal",
      speaker: "Grandpa Eli",
      storyLead: "When Priya sneezes and wraps up in a blanket instead of going to soccer practice:",
      dialogueBefore: "\u201CRest up with warm soup\u2014you\u2019re feeling a bit ",
      dialogueHighlight: "under the weather",
      dialogueAfter: " today.\u201D",
      choices: [
        "Feeling slightly sick or unwell",
        "Forgetting to bring a raincoat outside",
        "Studying storm clouds for science class",
        "Running faster than everyone on the field"
      ],
      correctIndex: 0,
      owlRhyme: "No indoor raincloud is soaking your head\u2014it just means you\u2019re sniffly and need cozy bed!",
      literalCaption: "A personal indoor raincloud overhead!",
      figurativeCaption: "Resting with warm tea when feeling unwell!",
      accentColor: 2719929
    },
    {
      id: "hit_nail_on_head",
      phrase: "Hit the nail on the head",
      category: "Idiom",
      stampTitle: "Sharp Thinker Seal",
      speaker: "Ms. Rivera",
      storyLead: "When Owen explains the exact reason the class terrarium plants needed more sunlight:",
      dialogueBefore: "\u201CBrilliant observation, Owen\u2014you ",
      dialogueHighlight: "hit the nail on the head",
      dialogueAfter: "!\u201D",
      choices: [
        "Build a wooden birdhouse after school",
        "Say or guess something exactly right",
        "Make a loud noise in the workshop",
        "Change the subject during a discussion"
      ],
      correctIndex: 1,
      owlRhyme: "No hammer is swinging, no lumber to mend\u2014you guessed the exact truth from start to the end!",
      literalCaption: "A giant mallet bonking a gleaming nail!",
      figurativeCaption: "Nailing the exact answer with a bright idea!",
      accentColor: 13849600
    },
    {
      id: "actions_louder_words",
      phrase: "Actions speak louder than words",
      category: "Proverb",
      stampTitle: "True Helper Seal",
      speaker: "Coach Tariq",
      storyLead: "Two kids promise to clean the art room, but only Kai actually grabs a broom and helps:",
      dialogueBefore: "\u201CThank you, Kai! Remember, ",
      dialogueHighlight: "actions speak louder than words",
      dialogueAfter: ".\u201D",
      choices: [
        "Shouting across the playground helps you win",
        "Writing long speeches is better than helping",
        "What you do matters more than what you say",
        "Quiet people never share good ideas"
      ],
      correctIndex: 2,
      owlRhyme: "A megaphone booms with big promises tall, yet lending a hand shows the truest of all!",
      literalCaption: "A booming megaphone vs. a busy builder!",
      figurativeCaption: "Showing kindness by pitching in to help!",
      accentColor: 2600544
    },
    {
      id: "count_chickens",
      phrase: "Don\u2019t count your chickens before they hatch",
      category: "Proverb",
      stampTitle: "Patient Planner Seal",
      speaker: "Amina",
      storyLead: "Liam starts planning how to spend first-place prize money before the robotics match even begins:",
      dialogueBefore: "\u201CHold on, Liam\u2014",
      dialogueHighlight: "don\u2019t count your chickens before they hatch",
      dialogueAfter: "! Let\u2019s win the match first.\u201D",
      choices: [
        "Never visit a farm in the springtime",
        "Always count your math homework twice",
        "Keep your pets inside a wooden coop",
        "Don\u2019t celebrate results before they actually happen"
      ],
      correctIndex: 3,
      owlRhyme: "While eggs are still wobbling inside of the nest, wait for the outcome before you feel blessed!",
      literalCaption: "Tallying speckled eggs with daydream chicks!",
      figurativeCaption: "Staying focused until the goal is truly won!",
      accentColor: 15965202
    },
    {
      id: "penny_saved",
      phrase: "A penny saved is a penny earned",
      category: "Adage",
      stampTitle: "Wise Saver Seal",
      speaker: "Uncle Ben",
      storyLead: "Instead of buying a pricey trinket, Zoe slips her allowance into her telescope jar:",
      dialogueBefore: "\u201CSmart choice, Zoe\u2014",
      dialogueHighlight: "a penny saved is a penny earned",
      dialogueAfter: "!\u201D",
      choices: [
        "Keeping money is just as valuable as making it",
        "Old copper coins are worth more than paper bills",
        "You should spend allowance right away",
        "Finding coins on the sidewalk is pure luck"
      ],
      correctIndex: 0,
      owlRhyme: "Each coin that you tuck in your jar for a dream grows just like a treasure you earned as a team!",
      literalCaption: "A crowned piggy bank catching gleaming pennies!",
      figurativeCaption: "Saving allowance toward a dream telescope!",
      accentColor: 15221651
    },
    {
      id: "bite_the_bullet",
      phrase: "Bite the bullet",
      category: "Idiom",
      stampTitle: "Brave Heart Seal",
      speaker: "Jules",
      storyLead: "Jules has been putting off cleaning a messy closet all week, then finally rolls up both sleeves:",
      dialogueBefore: "\u201CAlright, time to ",
      dialogueHighlight: "bite the bullet",
      dialogueAfter: " and tackle this closet right now!\u201D",
      choices: [
        "Eat lunch as quickly as possible",
        "Be brave and face a tough task you avoided",
        "Ask someone else to finish your chores",
        "Hide your messy room behind a curtain"
      ],
      correctIndex: 1,
      owlRhyme: "Don\u2019t chomp on real metal\u2014just gather your grit, face the tough chore, and you\u2019ll conquer each bit!",
      literalCaption: "A nervous knight chomping a shiny brass capsule!",
      figurativeCaption: "Bravely diving into a big chore and winning!",
      accentColor: 9323693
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
    bgm: "assets/audio/bgm_workshop.mp3",
    dial_click: "assets/audio/dial_click.wav",
    ui_click: "assets/audio/ui_click.wav",
    calibrate_magic: "assets/audio/calibrate_magic.wav",
    stamp_thud: "assets/audio/stamp_thud.wav",
    owl_hoot: "assets/audio/owl_hoot.wav",
    wrong_buzz: "assets/audio/wrong_buzz.wav",
    streak_fanfare: "assets/audio/streak_fanfare.wav"
  };
  var LabAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "idiom_mirror_lab_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.manager.unlock();
      const muted = this.manager.toggleMute();
      if (!muted && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    playDialClick() {
      this.manager.playSfx("dial_click", { volume: 0.65, jitter: 0.08 });
    }
    playUiClick() {
      this.manager.playSfx("ui_click", { volume: 0.55, jitter: 0.05 });
    }
    playCalibrateMagic() {
      this.manager.playSfx("calibrate_magic", { volume: 0.85 });
    }
    playStampThud() {
      this.manager.playSfx("stamp_thud", { volume: 0.82 });
    }
    playOwlHoot() {
      this.manager.playSfx("owl_hoot", { volume: 0.75 });
    }
    playWrong() {
      this.manager.playSfx("wrong_buzz", { volume: 0.68 });
    }
    playStreakFanfare() {
      this.manager.playSfx("streak_fanfare", { volume: 0.88 });
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/scenes/MirrorScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/scenes/cartoonRenderer.ts
  var INK = 2824978;
  function drawStar(g, cx, cy, outerR, innerR, points, color, alpha = 1) {
    g.fillStyle(color, alpha);
    g.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = i * Math.PI / points - Math.PI / 2;
      const px = cx + Math.cos(angle) * r;
      const py = cy + Math.sin(angle) * r;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fillPath();
  }
  function drawCharacterHead(g, x, y, r, skin, hair, expression) {
    g.fillStyle(hair, 1);
    g.fillCircle(x, y - r * 0.14, r * 1.08);
    g.fillStyle(skin, 1);
    g.lineStyle(3, INK, 1);
    g.fillCircle(x, y, r);
    g.strokeCircle(x, y, r);
    g.fillStyle(hair, 1);
    g.fillEllipse(x, y - r * 0.78, r * 1.75, r * 0.68);
    g.fillStyle(15895426, 0.45);
    g.fillCircle(x - r * 0.52, y + r * 0.22, r * 0.18);
    g.fillCircle(x + r * 0.52, y + r * 0.22, r * 0.18);
    g.fillStyle(INK, 1);
    if (expression === "sleepy") {
      g.lineStyle(3, INK, 1);
      g.beginPath();
      g.moveTo(x - r * 0.42, y - r * 0.05);
      g.lineTo(x - r * 0.15, y - r * 0.05);
      g.moveTo(x + r * 0.15, y - r * 0.05);
      g.lineTo(x + r * 0.42, y - r * 0.05);
      g.strokePath();
    } else {
      const eyeR = expression === "surprised" ? r * 0.16 : r * 0.12;
      g.fillCircle(x - r * 0.32, y - r * 0.08, eyeR);
      g.fillCircle(x + r * 0.32, y - r * 0.08, eyeR);
      g.fillStyle(16777215, 1);
      g.fillCircle(x - r * 0.35, y - r * 0.12, eyeR * 0.42);
      g.fillCircle(x + r * 0.29, y - r * 0.12, eyeR * 0.42);
    }
    g.lineStyle(3, INK, 1);
    if (expression === "surprised") {
      g.fillStyle(10169388, 1);
      g.fillEllipse(x, y + r * 0.38, r * 0.34, r * 0.42);
      g.strokeEllipse(x, y + r * 0.38, r * 0.34, r * 0.42);
    } else if (expression === "happy" || expression === "proud") {
      g.beginPath();
      g.arc(x, y + r * 0.2, r * 0.32, 0.2, Math.PI - 0.2, false);
      g.strokePath();
    } else if (expression === "nervous") {
      g.beginPath();
      g.moveTo(x - r * 0.28, y + r * 0.36);
      g.lineTo(x - r * 0.1, y + r * 0.28);
      g.lineTo(x + r * 0.1, y + r * 0.38);
      g.lineTo(x + r * 0.28, y + r * 0.3);
      g.strokePath();
    } else {
      g.beginPath();
      g.arc(x, y + r * 0.42, r * 0.18, Math.PI + 0.3, -0.3, false);
      g.strokePath();
    }
  }
  var activeHalfW = 175;
  var activeHalfH = 160;
  function drawBackdrop(g, topColor, bottomColor, floorColor, floorY = 82, halfW = activeHalfW, halfH = activeHalfH) {
    g.fillGradientStyle(topColor, topColor, bottomColor, bottomColor, 1);
    g.fillRect(-halfW, -halfH, halfW * 2, halfH * 2);
    g.fillStyle(floorColor, 1);
    g.fillRect(-halfW, floorY, halfW * 2, Math.max(0, halfH - floorY));
    g.lineStyle(3, INK, 0.35);
    g.beginPath();
    g.moveTo(-halfW, floorY);
    g.lineTo(halfW, floorY);
    g.strokePath();
  }
  function drawIdiomCartoon(g, idiomId, mode, t, halfW = 175, halfH = 160) {
    activeHalfW = halfW;
    activeHalfH = halfH;
    g.clear();
    switch (idiomId) {
      case "spill_the_beans":
        if (mode === "literal") drawSpillBeansLiteral(g, t);
        else drawSpillBeansFigurative(g, t);
        break;
      case "break_a_leg":
        if (mode === "literal") drawBreakLegLiteral(g, t);
        else drawBreakLegFigurative(g, t);
        break;
      case "piece_of_cake":
        if (mode === "literal") drawPieceOfCakeLiteral(g, t);
        else drawPieceOfCakeFigurative(g, t);
        break;
      case "cat_out_of_bag":
        if (mode === "literal") drawCatOutOfBagLiteral(g, t);
        else drawCatOutOfBagFigurative(g, t);
        break;
      case "under_the_weather":
        if (mode === "literal") drawUnderWeatherLiteral(g, t);
        else drawUnderWeatherFigurative(g, t);
        break;
      case "hit_nail_on_head":
        if (mode === "literal") drawHitNailLiteral(g, t);
        else drawHitNailFigurative(g, t);
        break;
      case "actions_louder_words":
        if (mode === "literal") drawActionsLiteral(g, t);
        else drawActionsFigurative(g, t);
        break;
      case "count_chickens":
        if (mode === "literal") drawCountChickensLiteral(g, t);
        else drawCountChickensFigurative(g, t);
        break;
      case "penny_saved":
        if (mode === "literal") drawPennySavedLiteral(g, t);
        else drawPennySavedFigurative(g, t);
        break;
      case "bite_the_bullet":
        if (mode === "literal") drawBiteBulletLiteral(g, t);
        else drawBiteBulletFigurative(g, t);
        break;
      default:
        drawSpillBeansLiteral(g, t);
        break;
    }
  }
  function drawSpillBeansLiteral(g, t) {
    drawBackdrop(g, 16774102, 16243112, 14196580, 86);
    g.fillStyle(10378802, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(-170, 52, 340, 26, 6);
    g.strokeRoundedRect(-170, 52, 340, 26, 6);
    const bob = Math.sin(t * 5) * 4;
    g.fillStyle(3049131, 1);
    g.fillRoundedRect(-135, -18 + bob, 56, 72, 18);
    g.strokeRoundedRect(-135, -18 + bob, 56, 72, 18);
    drawCharacterHead(g, -107, -48 + bob, 28, 16172447, 4860957, "surprised");
    const wobble = Math.sin(t * 7) * 0.06;
    const jx = -24;
    const jy = 20 + Math.sin(t * 6) * 3;
    g.fillStyle(13168375, 0.85);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(jx - 38, jy - 34, 84, 62, 16);
    g.strokeRoundedRect(jx - 38, jy - 34, 84, 62, 16);
    g.fillStyle(10213350, 1);
    g.fillRoundedRect(jx + 36, jy - 26, 16, 46, 6);
    g.strokeRoundedRect(jx + 36, jy - 26, 16, 46, 6);
    g.fillStyle(16777215, 0.55);
    g.fillRoundedRect(jx - 26, jy - 24, 48, 10, 5);
    const beanColors = [14242639, 6076508, 15773006, 10181046, 15105570, 3066993];
    for (let i = 0; i < 12; i++) {
      const phase = (t * 2.4 + i * 0.27) % 1;
      const bx = 26 + phase * 125 + Math.sin(i * 2.1) * 14;
      const arc = Math.abs(Math.sin(phase * Math.PI * 2.3 + wobble)) * (58 - phase * 24);
      const by = 48 - arc + i % 3 * 12;
      g.fillStyle(beanColors[i % beanColors.length], 1);
      g.lineStyle(2.5, INK, 1);
      g.fillEllipse(bx, by, 18, 12);
      g.strokeEllipse(bx, by, 18, 12);
      g.fillStyle(16777215, 0.65);
      g.fillCircle(bx - 3, by - 2, 2.5);
    }
  }
  function drawSpillBeansFigurative(g, t) {
    drawBackdrop(g, 16771286, 16437985, 13935475, 88);
    g.lineStyle(3, INK, 0.7);
    g.beginPath();
    g.moveTo(-165, -105);
    g.lineTo(0, -82);
    g.lineTo(165, -105);
    g.strokePath();
    const pennantColors = [15158332, 15844367, 1752220, 10181046, 3447003];
    for (let i = 0; i < 5; i++) {
      const px = -120 + i * 60;
      const py = -96 + Math.abs(i - 2) * -4 + 8;
      g.fillStyle(pennantColors[i], 1);
      g.fillTriangle(px - 16, py, px + 16, py, px, py + 28);
    }
    g.fillStyle(3900150, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(-124, 8, 52, 78, 16);
    g.strokeRoundedRect(-124, 8, 52, 78, 16);
    drawCharacterHead(g, -98, -22, 24, 16172447, 4073251, "surprised");
    g.fillStyle(16775399, 1);
    g.fillRoundedRect(-28, 34, 62, 46, 8);
    g.strokeRoundedRect(-28, 34, 62, 46, 8);
    g.fillStyle(16748459, 1);
    g.fillRoundedRect(-30, 28, 66, 14, 6);
    for (let c = -1; c <= 1; c++) {
      g.fillStyle(5032432, 1);
      g.fillRect(c * 16 - 2, 10, 6, 18);
      const flicker = Math.sin(t * 14 + c) * 2;
      g.fillStyle(16760331, 1);
      g.fillCircle(c * 16 + 1, 5 + flicker * 0.4, 5);
    }
    const peek = Math.sin(t * 3.5) * 5;
    g.fillStyle(1096065, 1);
    g.fillRoundedRect(72 + peek, 6, 54, 80, 16);
    g.strokeRoundedRect(72 + peek, 6, 54, 80, 16);
    drawCharacterHead(g, 99 + peek, -24, 25, 13933162, 2036750, "happy");
    for (let i = 0; i < 8; i++) {
      const cx = -110 + i * 32;
      const cy = -55 + (t * 40 + i * 29) % 110;
      drawStar(g, cx, cy, 6, 3, 4, pennantColors[i % pennantColors.length], 0.9);
    }
  }
  function drawBreakLegLiteral(g, t) {
    drawBackdrop(g, 2824509, 4925532, 10249796, 78);
    g.fillStyle(16774064, 0.24);
    g.fillTriangle(0, -150, -110, 95, 110, 95);
    g.fillStyle(10753562, 1);
    g.fillRect(-185, -160, 42, 245);
    g.fillRect(143, -160, 42, 245);
    g.lineStyle(2, 6044193, 0.5);
    for (let x = -140; x <= 140; x += 45) {
      g.beginPath();
      g.moveTo(x, 78);
      g.lineTo(x * 1.25, 150);
      g.strokePath();
    }
    const hop = Math.abs(Math.sin(t * 4)) * 7;
    g.fillStyle(7101671, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(-30, -24 - hop, 60, 68, 16);
    g.strokeRoundedRect(-30, -24 - hop, 60, 68, 16);
    drawCharacterHead(g, 0, -56 - hop, 26, 16172447, 7093534, "proud");
    g.fillStyle(2962486, 1);
    g.fillRoundedRect(-22, 40 - hop, 16, 42, 6);
    g.strokeRoundedRect(-22, 40 - hop, 16, 42, 6);
    g.fillStyle(16316922, 1);
    g.fillRoundedRect(4, 34 - hop, 54, 24, 10);
    g.strokeRoundedRect(4, 34 - hop, 54, 24, 10);
    g.fillStyle(16316922, 1);
    g.fillRoundedRect(42, 18 - hop, 22, 38, 9);
    g.strokeRoundedRect(42, 18 - hop, 22, 38, 9);
    g.lineStyle(6, 13935475, 1);
    g.beginPath();
    g.moveTo(-46, -12 - hop);
    g.lineTo(-56, 82);
    g.strokePath();
    g.fillStyle(9262372, 1);
    g.fillRoundedRect(-62, -18 - hop, 32, 10, 4);
    drawStar(g, -68, -68 + Math.sin(t * 5) * 4, 9, 4, 4, 16765286, 0.9);
    drawStar(g, 74, -52 + Math.cos(t * 5) * 4, 8, 3.5, 4, 16765286, 0.9);
  }
  function drawBreakLegFigurative(g, t) {
    drawBackdrop(g, 2364984, 5649008, 11566418, 82);
    g.fillStyle(16765286, 0.28);
    g.fillCircle(95, 10, 110);
    const cheer = Math.sin(t * 6) * 5;
    g.fillStyle(47252, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(-115, 2 + cheer * 0.4, 52, 78, 16);
    g.strokeRoundedRect(-115, 2 + cheer * 0.4, 52, 78, 16);
    drawCharacterHead(g, -89, -28 + cheer * 0.4, 24, 13933162, 2956050, "happy");
    g.fillStyle(13933162, 1);
    g.fillCircle(-48, -10 - cheer, 11);
    g.strokeCircle(-48, -10 - cheer, 11);
    const stride = Math.sin(t * 4) * 4;
    g.fillStyle(14774357, 1);
    g.fillRoundedRect(38, -6 + stride, 56, 84, 16);
    g.strokeRoundedRect(38, -6 + stride, 56, 84, 16);
    drawCharacterHead(g, 66, -38 + stride, 25, 16172447, 3875604, "proud");
    for (let i = 0; i < 5; i++) {
      const sx = -20 + i * 32;
      const sy = -78 + Math.sin(t * 5 + i) * 10;
      drawStar(g, sx, sy, 10, 4.5, 5, 16765286, 0.95);
    }
  }
  function drawPieceOfCakeLiteral(g, t) {
    drawBackdrop(g, 14677759, 16770540, 13208155, 70);
    g.fillStyle(13933418, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(-155, 42, 310, 62, 10);
    g.strokeRoundedRect(-155, 42, 310, 62, 10);
    g.fillStyle(16777215, 1);
    g.fillRoundedRect(-125, 24, 140, 48, 4);
    g.strokeRoundedRect(-125, 24, 140, 48, 4);
    g.lineStyle(2, 7117778, 0.65);
    for (let y = 36; y <= 62; y += 10) {
      g.beginPath();
      g.moveTo(-115, y);
      g.lineTo(-65, y);
      g.strokePath();
    }
    const bounce = Math.abs(Math.sin(t * 3.5)) * 8;
    const cy = 20 - bounce;
    g.fillStyle(16769154, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(-45, cy - 48, 128, 72, 10);
    g.strokeRoundedRect(-45, cy - 48, 128, 72, 10);
    g.fillStyle(16735370, 1);
    g.fillRect(-43, cy - 16, 124, 12);
    g.fillStyle(16773365, 1);
    g.fillRoundedRect(-50, cy - 60, 138, 22, 10);
    g.strokeRoundedRect(-50, cy - 60, 138, 22, 10);
    g.fillStyle(15087942, 1);
    g.fillCircle(20, cy - 72, 14);
    g.strokeCircle(20, cy - 72, 14);
    g.fillStyle(16777215, 0.7);
    g.fillCircle(15, cy - 76, 4);
    g.fillStyle(16369487, 1);
    g.fillRoundedRect(95, 56, 44, 10, 3);
    g.strokeRoundedRect(95, 56, 44, 10, 3);
  }
  function drawPieceOfCakeFigurative(g, t) {
    drawBackdrop(g, 14939893, 16710368, 13935475, 80);
    const sway = Math.sin(t * 3) * 3;
    g.fillStyle(5155038, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(-115, 2 + sway, 62, 76, 18);
    g.strokeRoundedRect(-115, 2 + sway, 62, 76, 18);
    drawCharacterHead(g, -84, -30 + sway, 26, 13010498, 2233612, "happy");
    const lift = Math.sin(t * 4) * 5;
    g.fillStyle(16777215, 1);
    g.fillRoundedRect(8, -68 + lift, 118, 132, 10);
    g.strokeRoundedRect(8, -68 + lift, 118, 132, 10);
    g.lineStyle(5, 3066993, 1);
    for (let i = 0; i < 3; i++) {
      const y = -36 + i * 32 + lift;
      g.beginPath();
      g.moveTo(26, y);
      g.lineTo(36, y + 10);
      g.lineTo(56, y - 10);
      g.strokePath();
      g.lineStyle(3, 9807270, 0.7);
      g.beginPath();
      g.moveTo(68, y);
      g.lineTo(108, y);
      g.strokePath();
      g.lineStyle(5, 3066993, 1);
    }
    drawStar(g, 110, -82 + lift, 12, 5, 5, 16760331, 0.95);
    drawStar(g, -18, -76 - lift * 0.5, 9, 4, 5, 3066993, 0.9);
  }
  function drawCatOutOfBagLiteral(g, t) {
    drawBackdrop(g, 15268085, 16709095, 13608308, 86);
    g.fillStyle(12155478, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(-72, 4, 144, 86, 20);
    g.strokeRoundedRect(-72, 4, 144, 86, 20);
    g.fillStyle(9262372, 1);
    g.fillEllipse(0, 8, 130, 26);
    g.strokeEllipse(0, 8, 130, 26);
    const pop = Math.abs(Math.sin(t * 4.2)) * 28;
    const cy = -28 - pop;
    g.fillStyle(15965202, 1);
    g.fillTriangle(-32, cy - 16, -12, cy - 48, -2, cy - 18);
    g.strokeTriangle(-32, cy - 16, -12, cy - 48, -2, cy - 18);
    g.fillTriangle(32, cy - 16, 12, cy - 48, 2, cy - 18);
    g.strokeTriangle(32, cy - 16, 12, cy - 48, 2, cy - 18);
    g.fillRoundedRect(-30, cy - 8, 60, 56, 22);
    g.strokeRoundedRect(-30, cy - 8, 60, 56, 22);
    g.fillCircle(0, cy - 12, 30);
    g.strokeCircle(0, cy - 12, 30);
    g.fillStyle(3066993, 1);
    g.fillCircle(-11, cy - 16, 6);
    g.fillCircle(11, cy - 16, 6);
    g.fillStyle(INK, 1);
    g.fillCircle(-11, cy - 16, 3);
    g.fillCircle(11, cy - 16, 3);
    g.fillStyle(16748459, 1);
    g.fillTriangle(-5, cy - 6, 5, cy - 6, 0, cy);
    const yx = 96 + Math.sin(t * 5) * 14;
    const yy = -36 + Math.cos(t * 5) * 16;
    g.fillStyle(15158332, 1);
    g.fillCircle(yx, yy, 16);
    g.strokeCircle(yx, yy, 16);
  }
  function drawCatOutOfBagFigurative(g, t) {
    drawBackdrop(g, 16642793, 15260399, 13935475, 86);
    const bounce = Math.sin(t * 5) * 3;
    g.fillStyle(9323693, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(-120, 6 + bounce, 54, 78, 16);
    g.strokeRoundedRect(-120, 6 + bounce, 54, 78, 16);
    drawCharacterHead(g, -93, -24 + bounce, 24, 16172447, 6044193, "surprised");
    g.fillStyle(1752220, 1);
    g.fillRoundedRect(-26, 20, 58, 58, 8);
    g.strokeRoundedRect(-26, 20, 58, 58, 8);
    g.fillStyle(15844367, 1);
    g.fillRect(-3, 20, 12, 58);
    g.fillRect(-26, 43, 58, 12);
    g.fillStyle(15105570, 1);
    g.fillRoundedRect(66, 6 - bounce * 0.5, 54, 78, 16);
    g.strokeRoundedRect(66, 6 - bounce * 0.5, 54, 78, 16);
    drawCharacterHead(g, 93, -24 - bounce * 0.5, 24, 13933162, 2890514, "happy");
    g.fillStyle(16777215, 1);
    g.fillRoundedRect(-44, -92, 92, 42, 16);
    g.strokeRoundedRect(-44, -92, 92, 42, 16);
    drawStar(g, 0, -71, 11, 5, 5, 15965202, 1);
  }
  function drawUnderWeatherLiteral(g, t) {
    drawBackdrop(g, 14084856, 15397624, 9807270, 86);
    g.fillStyle(6139362, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(-28, 16, 56, 70, 16);
    g.strokeRoundedRect(-28, 16, 56, 70, 16);
    drawCharacterHead(g, 0, -14, 24, 16172447, 3875604, "sleepy");
    g.fillStyle(16044095, 1);
    g.beginPath();
    g.arc(0, -32, 54, Math.PI, 0, false);
    g.closePath();
    g.fillPath();
    g.strokePath();
    const drift = Math.sin(t * 2.5) * 8;
    g.fillStyle(8359053, 1);
    g.fillCircle(-32 + drift, -92, 24);
    g.fillCircle(0 + drift, -104, 30);
    g.fillCircle(34 + drift, -92, 24);
    g.fillRoundedRect(-46 + drift, -92, 92, 26, 12);
    g.fillStyle(3447003, 0.9);
    for (let i = 0; i < 6; i++) {
      const rx = -34 + i * 14 + drift * 0.5;
      const ry = -62 + (t * 110 + i * 24) % 92;
      g.fillEllipse(rx, ry, 6, 12);
    }
  }
  function drawUnderWeatherFigurative(g, t) {
    drawBackdrop(g, 16774114, 16640976, 12819319, 84);
    g.fillStyle(12597547, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(-125, 2, 250, 82, 18);
    g.strokeRoundedRect(-125, 2, 250, 82, 18);
    drawCharacterHead(g, -46, -12, 26, 13933162, 1970956, "sleepy");
    g.fillStyle(1752220, 1);
    g.fillRoundedRect(-86, 14, 155, 62, 18);
    g.strokeRoundedRect(-86, 14, 155, 62, 18);
    g.fillStyle(16377759, 1);
    g.fillRoundedRect(88, 30, 34, 34, 6);
    g.strokeRoundedRect(88, 30, 34, 34, 6);
    g.lineStyle(3, 16777215, 0.8);
    for (let s = 0; s < 2; s++) {
      const sy = 16 - (t * 28 + s * 16) % 28;
      g.beginPath();
      g.arc(100 + s * 10, sy, 6, 0.5, Math.PI - 0.5);
      g.strokePath();
    }
    const hy = -68 + Math.sin(t * 3.5) * 6;
    g.fillStyle(16739201, 0.9);
    g.fillCircle(-6, hy, 12);
    g.fillCircle(10, hy, 12);
    g.fillTriangle(-17, hy + 4, 21, hy + 4, 2, hy + 24);
  }
  function drawHitNailLiteral(g, t) {
    drawBackdrop(g, 16710119, 16377759, 12154638, 78);
    g.fillStyle(13868130, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(-145, 52, 290, 44, 8);
    g.strokeRoundedRect(-145, 52, 290, 44, 8);
    const hitPhase = Math.max(0, Math.sin(t * 5));
    const nailSink = hitPhase > 0.85 ? 10 : 0;
    g.fillStyle(9807270, 1);
    g.fillRect(-10, -18 + nailSink, 20, 72 - nailSink);
    g.strokeRect(-10, -18 + nailSink, 20, 72 - nailSink);
    g.fillStyle(12436423, 1);
    g.fillRoundedRect(-30, -30 + nailSink, 60, 14, 6);
    g.strokeRoundedRect(-30, -30 + nailSink, 60, 14, 6);
    const swing = Math.sin(t * 5) * 34;
    const mx = 22;
    const my = -68 + swing;
    g.fillStyle(9329195, 1);
    g.fillRoundedRect(mx - 48, my - 24, 72, 42, 10);
    g.strokeRoundedRect(mx - 48, my - 24, 72, 42, 10);
    g.fillStyle(13935475, 1);
    g.fillRoundedRect(mx + 20, my - 8, 72, 14, 6);
    g.strokeRoundedRect(mx + 20, my - 8, 72, 14, 6);
    if (hitPhase > 0.72) {
      drawStar(g, -46, -24, 13, 5, 5, 16760331, 1);
      drawStar(g, 46, -24, 13, 5, 5, 16734558, 1);
    }
  }
  function drawHitNailFigurative(g, t) {
    drawBackdrop(g, 15268085, 13759211, 12094296, 86);
    g.fillStyle(16777215, 1);
    g.lineStyle(4, 9262372, 1);
    g.fillRoundedRect(-120, -96, 175, 118, 8);
    g.strokeRoundedRect(-120, -96, 175, 118, 8);
    const pulse = 1 + Math.sin(t * 6) * 0.12;
    g.fillStyle(16774064, 0.45);
    g.fillCircle(-32, -40, 36 * pulse);
    g.fillStyle(16765286, 1);
    g.lineStyle(3, INK, 1);
    g.fillCircle(-32, -42, 22);
    g.strokeCircle(-32, -42, 22);
    g.fillStyle(9807270, 1);
    g.fillRoundedRect(-42, -20, 20, 12, 4);
    g.fillStyle(3066993, 1);
    g.fillRoundedRect(64, 4, 54, 80, 16);
    g.strokeRoundedRect(64, 4, 54, 80, 16);
    drawCharacterHead(g, 91, -28, 25, 16172447, 3875604, "proud");
    drawStar(g, 18, -76, 10, 4, 5, 16760331, 0.95);
    drawStar(g, -86, -72, 8, 3.5, 5, 1752220, 0.95);
  }
  function drawActionsLiteral(g, t) {
    drawBackdrop(g, 16710119, 15399665, 12819319, 84);
    g.fillStyle(15158332, 1);
    g.lineStyle(3, INK, 1);
    g.fillTriangle(-98, -2, -24, -44, -24, 38);
    g.strokeTriangle(-98, -2, -24, -44, -24, 38);
    drawCharacterHead(g, -118, -8, 18, 16172447, 3875604, "surprised");
    const ring = t * 28 % 24;
    g.lineStyle(3, 15158332, 1 - ring / 24);
    g.beginPath();
    g.arc(-16, -2, 16 + ring, -0.7, 0.7);
    g.strokePath();
    const lift = Math.abs(Math.sin(t * 3.5)) * 12;
    g.fillStyle(2600544, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(40, 12, 46, 72, 14);
    g.strokeRoundedRect(40, 12, 46, 72, 14);
    drawCharacterHead(g, 63, -18, 22, 13933162, 2364941, "happy");
    const blockCols = [15965202, 3447003, 10181046];
    for (let b = 0; b < 3; b++) {
      g.fillStyle(blockCols[b], 1);
      g.fillRoundedRect(98, 54 - b * 28 - (b === 2 ? lift : 0), 42, 26, 5);
      g.strokeRoundedRect(98, 54 - b * 28 - (b === 2 ? lift : 0), 42, 26, 5);
    }
  }
  function drawActionsFigurative(g, t) {
    drawBackdrop(g, 15268085, 16710119, 13212782, 86);
    const sweep = Math.sin(t * 5) * 10;
    g.fillStyle(1482885, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(-96, 8, 52, 76, 16);
    g.strokeRoundedRect(-96, 8, 52, 76, 16);
    drawCharacterHead(g, -70, -24, 24, 16172447, 4860957, "happy");
    g.lineStyle(5, 9262372, 1);
    g.beginPath();
    g.moveTo(-40, 8);
    g.lineTo(-10 + sweep, 78);
    g.strokePath();
    g.fillStyle(16044095, 1);
    g.fillTriangle(-24 + sweep, 82, 4 + sweep, 82, -10 + sweep, 62);
    g.fillStyle(2719929, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(54, 4, 54, 80, 16);
    g.strokeRoundedRect(54, 4, 54, 80, 16);
    drawCharacterHead(g, 81, -28, 24, 13010498, 1970956, "proud");
    drawStar(g, 14, -56, 11, 4.5, 5, 3066993, 0.95);
    drawStar(g, -18, -32, 8, 3.5, 4, 16760331, 0.9);
  }
  function drawCountChickensLiteral(g, t) {
    drawBackdrop(g, 16775388, 16640976, 8565606, 82);
    g.fillStyle(13935475, 1);
    g.lineStyle(3, INK, 1);
    g.fillEllipse(0, 62, 190, 56);
    g.strokeEllipse(0, 62, 190, 56);
    for (let i = -1; i <= 1; i++) {
      const wob = Math.sin(t * 5 + i * 1.4) * 4;
      const ex = i * 48 + wob;
      const ey = 34;
      g.fillStyle(16776693, 1);
      g.fillEllipse(ex, ey, 36, 48);
      g.strokeEllipse(ex, ey, 36, 48);
      g.fillStyle(13935475, 0.7);
      g.fillCircle(ex - 6, ey - 4, 3);
      g.fillCircle(ex + 7, ey + 6, 3.5);
    }
    const floatY = Math.sin(t * 3) * 5;
    g.fillStyle(16777215, 0.95);
    g.fillCircle(-12, -16 + floatY * 0.4, 7);
    g.fillCircle(6, -34 + floatY * 0.6, 10);
    g.fillEllipse(18, -82 + floatY, 150, 68);
    g.strokeEllipse(18, -82 + floatY, 150, 68);
    for (let c = 0; c < 2; c++) {
      const cx = -10 + c * 52;
      const cy = -82 + floatY;
      g.fillStyle(16765286, 1);
      g.fillCircle(cx, cy, 16);
      g.strokeCircle(cx, cy, 16);
      g.fillStyle(15965202, 1);
      g.fillTriangle(cx + 12, cy - 3, cx + 22, cy + 1, cx + 12, cy + 5);
      g.fillStyle(INK, 1);
      g.fillCircle(cx + 5, cy - 4, 2.5);
    }
  }
  function drawCountChickensFigurative(g, t) {
    drawBackdrop(g, 14084856, 15268085, 5813096, 74);
    g.lineStyle(4, 16777215, 1);
    g.strokeRect(66, -12, 74, 86);
    const kick = Math.sin(t * 4) * 8;
    g.fillStyle(15105570, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(-114, 0, 50, 74, 15);
    g.strokeRoundedRect(-114, 0, 50, 74, 15);
    drawCharacterHead(g, -89, -30, 23, 16172447, 3875604, "proud");
    const bx = -12 + t * 50 % 72;
    const by = 48 - Math.abs(Math.sin(t * 5)) * 34;
    g.fillStyle(16777215, 1);
    g.fillCircle(bx, by, 16);
    g.strokeCircle(bx, by, 16);
    g.fillStyle(INK, 1);
    g.fillCircle(bx, by, 5);
    drawStar(g, -40 + kick * 0.2, -62, 10, 4.5, 5, 16765286, 0.9);
  }
  function drawPennySavedLiteral(g, t) {
    drawBackdrop(g, 16773365, 16640976, 13212782, 86);
    const hop = Math.abs(Math.sin(t * 3.2)) * 5;
    g.fillStyle(16752309, 1);
    g.lineStyle(3, INK, 1);
    g.fillEllipse(0, 22 - hop, 142, 98);
    g.strokeEllipse(0, 22 - hop, 142, 98);
    g.fillStyle(16741783, 1);
    g.fillEllipse(-72, 22 - hop, 28, 36);
    g.strokeEllipse(-72, 22 - hop, 28, 36);
    g.fillStyle(16752309, 1);
    g.fillRoundedRect(-44, 58 - hop, 22, 28, 8);
    g.strokeRoundedRect(-44, 58 - hop, 22, 28, 8);
    g.fillRoundedRect(24, 58 - hop, 22, 28, 8);
    g.strokeRoundedRect(24, 58 - hop, 22, 28, 8);
    g.fillStyle(INK, 1);
    g.fillCircle(-36, 4 - hop, 5);
    g.fillRoundedRect(-16, -24 - hop, 32, 7, 3);
    g.fillStyle(16765286, 1);
    g.fillTriangle(-44, -22 - hop, -36, -42 - hop, -28, -22 - hop);
    g.fillTriangle(-32, -22 - hop, -22, -44 - hop, -14, -22 - hop);
    const p = t * 1.1 % 1;
    const cx = 84 - p * 84;
    const cy = -92 + Math.pow(p * 1.4 - 0.5, 2) * 110;
    g.fillStyle(14251782, 1);
    g.fillCircle(cx, cy, 15);
    g.strokeCircle(cx, cy, 15);
    g.fillStyle(16498468, 1);
    g.fillCircle(cx, cy, 9);
  }
  function drawPennySavedFigurative(g, t) {
    drawBackdrop(g, 1779259, 4282999, 7835049, 84);
    drawStar(g, -96, -86, 8, 3.5, 4, 16765286, 0.8 + Math.sin(t * 4) * 0.2);
    drawStar(g, 88, -78, 10, 4, 4, 16765286, 0.8 + Math.cos(t * 3) * 0.2);
    g.fillStyle(13168375, 0.85);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(-48, -26, 96, 110, 16);
    g.strokeRoundedRect(-48, -26, 96, 110, 16);
    g.fillStyle(13935475, 1);
    g.fillRoundedRect(-42, -40, 84, 16, 6);
    g.strokeRoundedRect(-42, -40, 84, 16, 6);
    for (let i = 0; i < 6; i++) {
      g.fillStyle(16498468, 1);
      g.fillEllipse(-14 + i % 2 * 28, 66 - Math.floor(i / 2) * 18, 28, 14);
      g.strokeEllipse(-14 + i % 2 * 28, 66 - Math.floor(i / 2) * 18, 28, 14);
    }
    g.lineStyle(8, 15320170, 1);
    g.beginPath();
    g.moveTo(74, 14);
    g.lineTo(132, -26);
    g.strokePath();
    g.lineStyle(4, 2824978, 1);
    g.beginPath();
    g.moveTo(96, 2);
    g.lineTo(84, 74);
    g.moveTo(96, 2);
    g.lineTo(114, 74);
    g.strokePath();
  }
  function drawBiteBulletLiteral(g, t) {
    drawBackdrop(g, 15591414, 13747433, 9795021, 86);
    const shake = Math.sin(t * 14) * 2.5;
    g.fillStyle(7901340, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(-42, 4, 84, 82, 18);
    g.strokeRoundedRect(-42, 4, 84, 82, 18);
    drawCharacterHead(g, 0 + shake, -32, 30, 16172447, 4860957, "nervous");
    g.fillStyle(15158332, 1);
    g.fillEllipse(0 + shake, -76, 36, 24);
    g.strokeEllipse(0 + shake, -76, 36, 24);
    const bob = Math.sin(t * 5) * 4;
    g.fillStyle(13934615, 1);
    g.fillRoundedRect(-28, -14 + bob, 68, 26, 13);
    g.strokeRoundedRect(-28, -14 + bob, 68, 26, 13);
    g.fillStyle(12436423, 1);
    g.fillRoundedRect(14, -14 + bob, 26, 26, 12);
    g.strokeRoundedRect(14, -14 + bob, 26, 26, 12);
    g.fillStyle(5032432, 1);
    g.fillCircle(42, -48 + t * 25 % 16, 6);
  }
  function drawBiteBulletFigurative(g, t) {
    drawBackdrop(g, 16710119, 15268085, 13212782, 86);
    const cheer = Math.sin(t * 4.5) * 4;
    g.fillStyle(9323693, 1);
    g.lineStyle(3, INK, 1);
    g.fillRoundedRect(-96, 4 - cheer * 0.4, 54, 80, 16);
    g.strokeRoundedRect(-96, 4 - cheer * 0.4, 54, 80, 16);
    drawCharacterHead(g, -69, -28 - cheer * 0.4, 25, 13933162, 2824978, "proud");
    g.fillStyle(3447003, 1);
    g.fillRoundedRect(24, 34, 86, 48, 8);
    g.strokeRoundedRect(24, 34, 86, 48, 8);
    g.fillStyle(3066993, 1);
    g.fillRoundedRect(34, -12, 66, 44, 8);
    g.strokeRoundedRect(34, -12, 66, 44, 8);
    drawStar(g, 66, -42 + cheer, 13, 5, 5, 16765286, 1);
    drawStar(g, 118, 6 - cheer, 9, 4, 4, 1752220, 0.95);
    drawStar(g, 12, -16 + cheer * 0.5, 8, 3.5, 4, 16765286, 0.9);
  }

  // src/scenes/MirrorScene.ts
  var MirrorScene = class extends import_phaser.default.Scene {
    bgImage;
    vignetteGfx;
    motesGfx;
    frameGfx;
    literalGfx;
    figurativeGfx;
    fxGfx;
    mirrorMaskGfx;
    owlSprite;
    stampSprite;
    motes = [];
    sparkles = [];
    currentIdiomId = "spill_the_beans";
    mirrorMode = "literal";
    morphProgress = 0;
    // 0 = literal, 1 = figurative
    elapsed = 0;
    shakeTimer = 0;
    owlVisible = false;
    owlTargetAlpha = 0;
    owlPopProgress = 0;
    stampVisible = false;
    stampIsGolden = false;
    stampScaleAnim = 0;
    mirrorRect = { x: 40, y: 90, width: 520, height: 500, isCompact: false };
    onReadyCallback;
    onLayoutCallback;
    boundResizeHandler;
    constructor() {
      super({ key: "MirrorScene" });
    }
    setCallbacks(onReady, onLayout) {
      this.onReadyCallback = onReady;
      this.onLayoutCallback = onLayout;
    }
    preload() {
      this.load.image("workshop_bg", "assets/backgrounds/workshop_bg.png");
      this.load.image("owl_guide", "assets/sprites/owl_guide.png");
      this.load.image("stamp_badge", "assets/sprites/stamp_badge.png");
      this.load.image("golden_stamp", "assets/sprites/golden_stamp.png");
    }
    create() {
      this.elapsed = 0;
      this.shakeTimer = 0;
      this.sparkles = [];
      this.motes = [];
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgImage = this.add.image(w * 0.5, h * 0.5, "workshop_bg").setDepth(0);
      this.vignetteGfx = this.add.graphics().setDepth(1);
      this.motesGfx = this.add.graphics().setDepth(2);
      this.mirrorMaskGfx = this.make.graphics({});
      const mask = this.mirrorMaskGfx.createGeometryMask();
      this.literalGfx = this.add.graphics().setDepth(4);
      this.literalGfx.setMask(mask);
      this.figurativeGfx = this.add.graphics().setDepth(5);
      this.figurativeGfx.setMask(mask);
      this.fxGfx = this.add.graphics().setDepth(6);
      this.fxGfx.setMask(mask);
      this.frameGfx = this.add.graphics().setDepth(8);
      this.stampSprite = this.add.image(0, 0, "stamp_badge").setDepth(9).setAlpha(0).setOrigin(0.5, 0.5);
      this.owlSprite = this.add.image(0, 0, "owl_guide").setDepth(10).setAlpha(0).setOrigin(0.5, 0.88);
      for (let i = 0; i < 28; i++) {
        this.motes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 14,
          vy: -6 - Math.random() * 14,
          radius: 1.5 + Math.random() * 2.5,
          alpha: 0.25 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
          color: Math.random() > 0.35 ? 16767114 : 7136728
        });
      }
      this.applyLayout(w, h);
      this.boundResizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResizeHandler);
      this.events.once("shutdown", () => {
        if (this.boundResizeHandler) {
          this.scale.off("resize", this.boundResizeHandler);
          this.boundResizeHandler = void 0;
        }
      });
      this.onReadyCallback?.();
    }
    getMirrorRect() {
      return this.mirrorRect;
    }
    setIdiom(idiomId, alreadySolved, isGolden = false) {
      this.currentIdiomId = idiomId;
      this.mirrorMode = alreadySolved ? "figurative" : "literal";
      this.morphProgress = alreadySolved ? 1 : 0;
      this.stampVisible = alreadySolved;
      this.stampIsGolden = isGolden;
      this.stampScaleAnim = alreadySolved ? 1 : 0;
      this.owlVisible = false;
      this.owlTargetAlpha = 0;
      this.owlPopProgress = 0;
      this.sparkles = [];
      this.syncStampTexture();
    }
    triggerMorph(isGoldenBonus) {
      this.mirrorMode = "morphing";
      this.morphProgress = 0;
      this.stampVisible = true;
      this.stampIsGolden = isGoldenBonus;
      this.stampScaleAnim = 0;
      this.syncStampTexture();
      this.spawnMorphSparkles(42, isGoldenBonus);
    }
    replayMorph() {
      this.mirrorMode = "morphing";
      this.morphProgress = 0;
      this.spawnMorphSparkles(30, this.stampIsGolden);
    }
    triggerWrongShake() {
      this.shakeTimer = 0.42;
      this.showOwl();
    }
    showOwl() {
      this.owlVisible = true;
      this.owlTargetAlpha = 1;
      this.owlPopProgress = 0.01;
    }
    hideOwl() {
      this.owlVisible = false;
      this.owlTargetAlpha = 0;
    }
    syncStampTexture() {
      if (!this.stampSprite) return;
      this.stampSprite.setTexture(this.stampIsGolden ? "golden_stamp" : "stamp_badge");
    }
    spawnMorphSparkles(count, golden) {
      const cx = this.mirrorRect.x + this.mirrorRect.width * 0.5;
      const cy = this.mirrorRect.y + this.mirrorRect.height * 0.5;
      const palette = golden ? [16765286, 16774064, 7136728, 16498468] : [7136728, 16765286, 16777215, 16752488];
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + Math.random() * 0.3;
        const speed = 50 + Math.random() * 190;
        this.sparkles.push({
          x: cx + (Math.random() - 0.5) * this.mirrorRect.width * 0.45,
          y: cy + (Math.random() - 0.5) * this.mirrorRect.height * 0.45,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 4 + Math.random() * 7,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.65,
          color: palette[i % palette.length]
        });
      }
    }
    applyLayout(w, h) {
      if (!this.bgImage) return;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      this.vignetteGfx.clear();
      this.vignetteGfx.fillStyle(1313542, 0.42);
      this.vignetteGfx.fillRect(0, 0, w, h);
      const isCompact = w < 900 || h < 480;
      const topSafe = isCompact ? 58 : 78;
      const bottomSafe = isCompact ? 16 : 26;
      const sideSafe = isCompact ? 16 : 28;
      const leftPaneWidth = Math.floor(w * (isCompact ? 0.45 : 0.47));
      const availW = Math.max(200, leftPaneWidth - sideSafe * 1.6);
      const availH = Math.max(180, h - topSafe - bottomSafe);
      const mirrorW = Math.min(availW, isCompact ? 420 : 560);
      const mirrorH = Math.min(availH, mirrorW * 1.02);
      const mx = Math.round(sideSafe + (availW - mirrorW) * 0.5);
      const my = Math.round(topSafe + (availH - mirrorH) * 0.5);
      this.mirrorRect = { x: mx, y: my, width: mirrorW, height: mirrorH, isCompact };
      this.drawMirrorFrame();
      this.onLayoutCallback?.(this.mirrorRect);
    }
    drawMirrorFrame() {
      const { x, y, width, height } = this.mirrorRect;
      const pad = Math.max(10, Math.round(Math.min(width, height) * 0.036));
      const innerX = x + pad;
      const innerY = y + pad;
      const innerW = width - pad * 2;
      const innerH = height - pad * 2;
      const radius = Math.max(16, Math.round(pad * 1.4));
      this.mirrorMaskGfx.clear();
      this.mirrorMaskGfx.fillStyle(16777215, 1);
      this.mirrorMaskGfx.fillRoundedRect(innerX, innerY, innerW, innerH, radius - 4);
      this.frameGfx.clear();
      this.frameGfx.lineStyle(10, 7136728, 0.14);
      this.frameGfx.strokeRoundedRect(x - 4, y - 4, width + 8, height + 8, radius + 6);
      this.frameGfx.lineStyle(pad * 1.35, 4925462, 1);
      this.frameGfx.strokeRoundedRect(
        x + pad * 0.5,
        y + pad * 0.5,
        width - pad,
        height - pad,
        radius
      );
      this.frameGfx.lineStyle(3.5, 14857050, 0.95);
      this.frameGfx.strokeRoundedRect(innerX - 2, innerY - 2, innerW + 4, innerH + 4, radius - 3);
      this.frameGfx.lineStyle(2, 2757641, 0.85);
      this.frameGfx.strokeRoundedRect(x, y, width, height, radius + 2);
      const corners = [
        [x + pad * 0.6, y + pad * 0.6],
        [x + width - pad * 0.6, y + pad * 0.6],
        [x + pad * 0.6, y + height - pad * 0.6],
        [x + width - pad * 0.6, y + height - pad * 0.6]
      ];
      for (const [cx, cy] of corners) {
        this.frameGfx.fillStyle(16108921, 1);
        this.frameGfx.fillCircle(cx, cy, Math.max(4, pad * 0.34));
        this.frameGfx.lineStyle(2, 6043156, 1);
        this.frameGfx.strokeCircle(cx, cy, Math.max(4, pad * 0.34));
      }
      this.frameGfx.fillStyle(16777215, 0.08);
      this.frameGfx.beginPath();
      this.frameGfx.moveTo(innerX + innerW * 0.08, innerY + 4);
      this.frameGfx.lineTo(innerX + innerW * 0.32, innerY + 4);
      this.frameGfx.lineTo(innerX + innerW * 0.06, innerY + innerH * 0.36);
      this.frameGfx.lineTo(innerX + 4, innerY + innerH * 0.18);
      this.frameGfx.closePath();
      this.frameGfx.fillPath();
      const stampSize = Math.max(58, Math.min(104, Math.round(width * 0.2)));
      this.stampSprite.setPosition(
        innerX + innerW - stampSize * 0.62,
        innerY + innerH - stampSize * 0.62
      );
      this.stampSprite.setData("baseScale", stampSize / 256);
      const owlH = Math.max(76, Math.min(132, Math.round(height * 0.27)));
      this.owlSprite.setPosition(x + width - pad * 1.45, y + pad * 3.1);
      this.owlSprite.setData("baseScale", owlH / 512);
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      const w = this.scale.width;
      const h = this.scale.height;
      this.motesGfx.clear();
      for (const m of this.motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        if (m.x < -10) m.x = w + 10;
        if (m.x > w + 10) m.x = -10;
        const twinkle = 0.6 + 0.4 * Math.sin(this.elapsed * 2.5 + m.phase);
        this.motesGfx.fillStyle(m.color, m.alpha * twinkle);
        this.motesGfx.fillCircle(m.x, m.y, m.radius);
      }
      let shakeOffsetX = 0;
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        shakeOffsetX = Math.sin(this.shakeTimer * 44) * 7 * (this.shakeTimer / 0.42);
      }
      if (this.mirrorMode === "morphing") {
        this.morphProgress = Math.min(1, this.morphProgress + dt * 1.35);
        if (this.morphProgress >= 1) {
          this.mirrorMode = "figurative";
        }
      }
      const { x, y, width, height } = this.mirrorRect;
      const pad = Math.max(10, Math.round(Math.min(width, height) * 0.036));
      const innerW = Math.max(120, width - pad * 2);
      const innerH = Math.max(120, height - pad * 2);
      const cx = x + width * 0.5 + shakeOffsetX;
      const cy = y + height * 0.5;
      const cartoonScale = Math.min(innerW / 370, innerH / 330);
      const halfW = innerW * 0.5 / cartoonScale;
      const halfH = innerH * 0.5 / cartoonScale;
      if (this.morphProgress < 0.99) {
        this.literalGfx.setVisible(true);
        this.literalGfx.setPosition(cx, cy);
        this.literalGfx.setScale(cartoonScale);
        this.literalGfx.setAlpha(1 - this.morphProgress);
        drawIdiomCartoon(this.literalGfx, this.currentIdiomId, "literal", this.elapsed, halfW, halfH);
      } else {
        this.literalGfx.setVisible(false);
      }
      if (this.morphProgress > 0.01) {
        this.figurativeGfx.setVisible(true);
        this.figurativeGfx.setPosition(cx, cy);
        this.figurativeGfx.setScale(cartoonScale);
        this.figurativeGfx.setAlpha(this.morphProgress);
        drawIdiomCartoon(
          this.figurativeGfx,
          this.currentIdiomId,
          "figurative",
          this.elapsed,
          halfW,
          halfH
        );
      } else {
        this.figurativeGfx.setVisible(false);
      }
      this.fxGfx.clear();
      if (this.mirrorMode === "morphing") {
        const glowAlpha = Math.sin(this.morphProgress * Math.PI) * 0.55;
        this.fxGfx.fillStyle(7136728, glowAlpha);
        this.fxGfx.fillCircle(cx, cy, Math.max(width, height) * (0.2 + this.morphProgress * 0.55));
        this.fxGfx.lineStyle(5, 16765286, glowAlpha * 1.4);
        this.fxGfx.strokeCircle(cx, cy, Math.max(width, height) * (0.1 + this.morphProgress * 0.52));
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const sp = this.sparkles[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          this.sparkles.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= 0.96;
        sp.vy *= 0.96;
        const a = 1 - sp.life / sp.maxLife;
        const r = sp.size * (0.6 + 0.4 * Math.sin(sp.life * 16));
        this.fxGfx.fillStyle(sp.color, a);
        this.fxGfx.fillTriangle(sp.x, sp.y - r, sp.x + r * 0.45, sp.y, sp.x, sp.y + r);
        this.fxGfx.fillTriangle(sp.x, sp.y - r, sp.x - r * 0.45, sp.y, sp.x, sp.y + r);
        this.fxGfx.fillTriangle(sp.x - r, sp.y, sp.x, sp.y - r * 0.45, sp.x + r, sp.y);
        this.fxGfx.fillTriangle(sp.x - r, sp.y, sp.x, sp.y + r * 0.45, sp.x + r, sp.y);
      }
      const baseStampScale = this.stampSprite.getData("baseScale") || 0.35;
      if (this.stampVisible && this.morphProgress > 0.65) {
        this.stampScaleAnim = Math.min(1, this.stampScaleAnim + dt * 3.8);
        const easeOutBack = 1 + 0.25 * Math.sin(this.stampScaleAnim * Math.PI);
        const scale = baseStampScale * (0.3 + 0.7 * this.stampScaleAnim) * easeOutBack;
        this.stampSprite.setAlpha(Math.min(1, this.stampScaleAnim * 1.4));
        this.stampSprite.setScale(scale);
        this.stampSprite.setRotation(-0.14 + Math.sin(this.elapsed * 2) * 0.03);
      } else {
        this.stampSprite.setAlpha(0);
      }
      const baseOwlScale = this.owlSprite.getData("baseScale") || 0.26;
      const currentAlpha = this.owlSprite.alpha;
      const nextAlpha = import_phaser.default.Math.Linear(currentAlpha, this.owlTargetAlpha, Math.min(1, dt * 8));
      this.owlSprite.setAlpha(nextAlpha);
      if (nextAlpha > 0.02) {
        this.owlPopProgress = Math.min(1, this.owlPopProgress + dt * 4.5);
        const bob = Math.sin(this.elapsed * 4.2) * 0.035;
        const bounce = 0.85 + 0.15 * Math.sin(this.owlPopProgress * Math.PI * 0.5);
        this.owlSprite.setScale(baseOwlScale * bounce);
        this.owlSprite.setRotation(bob);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
  };

  // src/ui/LabUI.ts
  var DIAL_ANGLES = [-60, -20, 20, 60];
  var CHOICE_LETTERS = ["A", "B", "C", "D"];
  var LabUI = class {
    cb;
    titleOverlay;
    startBtn;
    hudBar;
    splitStage;
    mirrorOverlay;
    mirrorBadge;
    mirrorCaption;
    replayBtn;
    owlScroll;
    owlScrollText;
    streakToast;
    hudProgress;
    hudStreakPips;
    hudStamps;
    hudGolden;
    museumBtn;
    muteBtn;
    cardCategory;
    cardPhrase;
    cardLead;
    cardDialogue;
    dialNeedle;
    dialChoiceBtns = [];
    dialPrevBtn;
    dialNextBtn;
    calibrateBtn;
    hintBtn;
    feedbackBanner;
    museumModal;
    museumGrid;
    museumGoldenShelf;
    museumCloseBtn;
    completeModal;
    completeSummary;
    completeMuseumBtn;
    completeReplayBtn;
    currentScreen = "title";
    currentSolved = false;
    toastTimeout = null;
    constructor(callbacks) {
      this.cb = callbacks;
      this.bindElements();
      this.bindEvents();
    }
    bindElements() {
      const q = (id) => {
        const el = document.getElementById(id);
        if (!el) throw new Error(`Missing UI element #${id}`);
        return el;
      };
      this.titleOverlay = q("title-overlay");
      this.startBtn = q("btn-start");
      this.hudBar = q("hud-bar");
      this.splitStage = q("split-stage");
      this.mirrorOverlay = q("mirror-overlay");
      this.mirrorBadge = q("mirror-mode-badge");
      this.mirrorCaption = q("mirror-caption");
      this.replayBtn = q("btn-replay-morph");
      this.owlScroll = q("owl-clue-scroll");
      this.owlScrollText = q("owl-clue-text");
      this.streakToast = q("streak-toast");
      this.hudProgress = q("hud-progress");
      this.hudStreakPips = q("hud-streak-pips");
      this.hudStamps = q("hud-stamps");
      this.hudGolden = q("hud-golden");
      this.museumBtn = q("btn-museum");
      this.muteBtn = q("btn-mute");
      this.cardCategory = q("card-category");
      this.cardPhrase = q("card-phrase");
      this.cardLead = q("card-lead");
      this.cardDialogue = q("card-dialogue");
      this.dialNeedle = document.getElementById("dial-needle-group");
      this.dialPrevBtn = q("btn-dial-prev");
      this.dialNextBtn = q("btn-dial-next");
      this.calibrateBtn = q("btn-calibrate");
      this.hintBtn = q("btn-hint");
      this.feedbackBanner = q("feedback-banner");
      this.dialChoiceBtns = [0, 1, 2, 3].map((i) => q(`dial-choice-${i}`));
      this.museumModal = q("museum-modal");
      this.museumGrid = q("museum-grid");
      this.museumGoldenShelf = q("museum-golden-shelf");
      this.museumCloseBtn = q("btn-museum-close");
      this.completeModal = q("complete-modal");
      this.completeSummary = q("complete-summary");
      this.completeMuseumBtn = q("btn-complete-museum");
      this.completeReplayBtn = q("btn-complete-replay");
    }
    bindEvents() {
      this.startBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.cb.onStart();
      });
      this.titleOverlay.addEventListener("click", () => {
        if (!this.startBtn.disabled && this.currentScreen === "title") {
          this.cb.onStart();
        }
      });
      this.dialChoiceBtns.forEach((btn, idx) => {
        btn.addEventListener("click", () => this.cb.onSelectDial(idx));
      });
      this.dialPrevBtn.addEventListener("click", () => this.cb.onStepDial(-1));
      this.dialNextBtn.addEventListener("click", () => this.cb.onStepDial(1));
      this.calibrateBtn.addEventListener("click", () => {
        if (this.currentSolved) {
          this.cb.onNextIdiom();
        } else {
          this.cb.onCalibrate();
        }
      });
      this.hintBtn.addEventListener("click", () => this.cb.onRequestHint());
      this.replayBtn.addEventListener("click", () => this.cb.onReplayMorph());
      this.museumBtn.addEventListener("click", () => this.cb.onOpenMuseum());
      this.museumCloseBtn.addEventListener("click", () => this.cb.onCloseMuseum());
      this.muteBtn.addEventListener("click", () => this.cb.onToggleMute());
      this.completeMuseumBtn.addEventListener("click", () => this.cb.onOpenMuseum());
      this.completeReplayBtn.addEventListener("click", () => this.cb.onRestartRun());
      window.addEventListener("keydown", (e) => {
        if (this.currentScreen === "title") {
          if ((e.key === "Enter" || e.key === " ") && !this.startBtn.disabled) {
            e.preventDefault();
            this.cb.onStart();
          }
          return;
        }
        if (this.currentScreen === "museum") {
          if (e.key === "Escape") {
            e.preventDefault();
            this.cb.onCloseMuseum();
          }
          return;
        }
        if (this.currentScreen !== "playing") return;
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          this.cb.onStepDial(-1);
        } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          this.cb.onStepDial(1);
        } else if (e.key >= "1" && e.key <= "4") {
          e.preventDefault();
          this.cb.onSelectDial(Number(e.key) - 1);
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (this.currentSolved) this.cb.onNextIdiom();
          else this.cb.onCalibrate();
        } else if (e.key.toLowerCase() === "h") {
          e.preventDefault();
          this.cb.onRequestHint();
        } else if (e.key.toLowerCase() === "m") {
          e.preventDefault();
          this.cb.onOpenMuseum();
        }
      });
    }
    setSceneReady() {
      this.startBtn.disabled = false;
      this.startBtn.textContent = "Enter the Lab";
    }
    syncMirrorOverlayLayout(rect) {
      this.mirrorOverlay.style.left = `${rect.x}px`;
      this.mirrorOverlay.style.top = `${rect.y}px`;
      this.mirrorOverlay.style.width = `${rect.width}px`;
      this.mirrorOverlay.style.height = `${rect.height}px`;
    }
    setScreen(screen) {
      this.currentScreen = screen;
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.hudBar.classList.toggle("hidden", screen === "title");
      this.splitStage.classList.toggle("hidden", screen === "title");
      this.museumModal.classList.toggle("hidden", screen !== "museum");
      this.completeModal.classList.toggle("hidden", screen !== "gameover");
    }
    setMuteState(muted) {
      this.muteBtn.textContent = muted ? "\u{1F507} Muted" : "\u{1F50A} Sound";
      this.muteBtn.setAttribute("aria-pressed", String(muted));
    }
    updateHud(currentIndex, total, streak, solvedCount, goldenStamps) {
      this.hudProgress.textContent = `Idiom ${currentIndex + 1} / ${total}`;
      this.hudStamps.textContent = `${solvedCount}/${total}`;
      this.hudGolden.textContent = `${goldenStamps}`;
      const streakProgress = streak % 3 === 0 && streak > 0 ? 3 : streak % 3;
      const pips = [0, 1, 2].map((i) => `<span class="streak-pip ${i < streakProgress ? "filled" : ""}">\u2605</span>`).join("");
      this.hudStreakPips.innerHTML = `<span class="hud-label">Streak ${streak}</span>${pips}`;
    }
    renderIdiom(entry, dialIndex, mirrorMode, solved, owlVisible, isLastIdiom) {
      this.currentSolved = solved;
      this.cardCategory.textContent = entry.category.toUpperCase();
      this.cardCategory.dataset.category = entry.category.toLowerCase();
      this.cardPhrase.textContent = `\u201C${entry.phrase}\u201D`;
      this.cardLead.textContent = entry.storyLead;
      this.cardDialogue.innerHTML = `${entry.dialogueBefore}<span class="idiom-highlight">${entry.dialogueHighlight}</span>${entry.dialogueAfter}`;
      this.dialChoiceBtns.forEach((btn, i) => {
        const labelSpan = btn.querySelector(".choice-text");
        const letterSpan = btn.querySelector(".choice-letter");
        if (letterSpan) letterSpan.textContent = CHOICE_LETTERS[i];
        if (labelSpan) labelSpan.textContent = entry.choices[i];
        btn.classList.toggle("selected", i === dialIndex);
        btn.classList.toggle("correct", solved && i === entry.correctIndex);
        btn.disabled = solved;
      });
      this.dialPrevBtn.disabled = solved;
      this.dialNextBtn.disabled = solved;
      const angle = DIAL_ANGLES[dialIndex] ?? 0;
      if (this.dialNeedle) {
        this.dialNeedle.setAttribute("transform", `rotate(${angle} 60 60)`);
      }
      const isFig = mirrorMode === "figurative" || mirrorMode === "morphing";
      this.mirrorBadge.textContent = isFig ? "FIGURATIVE REALITY" : "LITERAL CARTOON";
      this.mirrorBadge.classList.toggle("figurative", isFig);
      this.mirrorCaption.textContent = isFig ? entry.figurativeCaption : entry.literalCaption;
      this.replayBtn.classList.toggle("hidden", !solved);
      this.owlScroll.classList.toggle("hidden", !owlVisible);
      this.owlScrollText.textContent = entry.owlRhyme;
      if (solved) {
        this.calibrateBtn.textContent = isLastIdiom ? "Finish & Celebrate \u2605" : "Next Idiom \u2192";
        this.calibrateBtn.classList.add("is-next");
        this.hintBtn.disabled = true;
      } else {
        this.calibrateBtn.textContent = "Calibrate Mirror!";
        this.calibrateBtn.classList.remove("is-next");
        this.hintBtn.disabled = false;
      }
    }
    setFeedback(message, kind) {
      this.feedbackBanner.textContent = message;
      this.feedbackBanner.className = `feedback-banner ${kind}`;
      this.feedbackBanner.classList.toggle("hidden", !message);
    }
    showStreakToast(text) {
      this.streakToast.textContent = text;
      this.streakToast.classList.remove("hidden");
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.streakToast.classList.add("hidden");
      }, 2800);
    }
    renderMuseum(idioms, solvedIds, goldenStamps) {
      if (goldenStamps > 0) {
        const medals = Array.from({ length: goldenStamps }, (_, idx) => {
          return `<div class="golden-medal-chip"><img src="assets/sprites/golden_stamp.png" alt="Golden Streak Stamp" /><span>3-Streak Bonus #${idx + 1}</span></div>`;
        }).join("");
        this.museumGoldenShelf.innerHTML = `<div class="shelf-title">Golden Streak Medals (${goldenStamps})</div><div class="golden-medal-row">${medals}</div>`;
      } else {
        this.museumGoldenShelf.innerHTML = `<div class="shelf-title">Golden Streak Medals</div><div class="shelf-empty">Match 3 idioms in a row without using Owl Clues to earn a Golden Streak Medal!</div>`;
      }
      this.museumGrid.innerHTML = idioms.map((item, idx) => {
        const unlocked = solvedIds.has(item.id);
        if (!unlocked) {
          return `
            <div class="museum-card locked">
              <div class="museum-stamp-slot locked-slot">?</div>
              <div class="museum-card-body">
                <div class="museum-cat">${item.category} #${idx + 1}</div>
                <div class="museum-phrase">Uncharted Expression</div>
                <div class="museum-desc">Calibrate this idiom in the Mirror Lab to unlock its collector stamp.</div>
              </div>
            </div>
          `;
        }
        return `
          <div class="museum-card unlocked">
            <div class="museum-stamp-slot">
              <img src="assets/sprites/stamp_badge.png" alt="${item.stampTitle}" />
            </div>
            <div class="museum-card-body">
              <div class="museum-cat">${item.category} \xB7 ${item.stampTitle}</div>
              <div class="museum-phrase">\u201C${item.phrase}\u201D</div>
              <div class="museum-desc"><strong>Meaning:</strong> ${item.choices[item.correctIndex]}</div>
              <button class="btn-inspect-mini" data-inspect-index="${idx}">Inspect in Mirror</button>
            </div>
          </div>
        `;
      }).join("");
      this.museumGrid.querySelectorAll("[data-inspect-index]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.inspectIndex);
          this.cb.onInspectIdiom(idx);
        });
      });
    }
    renderComplete(score, solvedCount, total, goldenStamps) {
      this.completeSummary.innerHTML = `
      You calibrated <strong>${solvedCount} / ${total}</strong> expressions, earned
      <strong>${goldenStamps}</strong> Golden Streak Medal${goldenStamps === 1 ? "" : "s"},
      and scored <strong>${score}</strong> Translator Points!
    `;
    }
  };

  // src/main.ts
  var SAVE_KEY = "idiom_mirror_lab_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    solvedIds: [],
    currentIndex: 0,
    streak: 0,
    bestStreak: 0,
    goldenStamps: 0,
    score: 0,
    highScore: 0,
    totalCalibrations: 0
  };
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") return { ...DEFAULT_SAVE, solvedIds: [] };
    const r = raw;
    const validIds = new Set(IDIOMS.map((x) => x.id));
    const solvedIds = Array.isArray(r.solvedIds) ? r.solvedIds.filter((id) => typeof id === "string" && validIds.has(id)) : [];
    const currentIndex = typeof r.currentIndex === "number" && Number.isFinite(r.currentIndex) ? Math.max(0, Math.min(IDIOMS.length - 1, Math.floor(r.currentIndex))) : 0;
    return {
      schemaVersion: 1,
      solvedIds,
      currentIndex,
      streak: Number.isFinite(r.streak) ? Math.max(0, Number(r.streak)) : 0,
      bestStreak: Number.isFinite(r.bestStreak) ? Math.max(0, Number(r.bestStreak)) : 0,
      goldenStamps: Number.isFinite(r.goldenStamps) ? Math.max(0, Number(r.goldenStamps)) : 0,
      score: Number.isFinite(r.score) ? Math.max(0, Number(r.score)) : 0,
      highScore: Number.isFinite(r.highScore) ? Math.max(0, Number(r.highScore)) : 0,
      totalCalibrations: Number.isFinite(r.totalCalibrations) ? Math.max(0, Number(r.totalCalibrations)) : 0
    };
  }
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const audio = new LabAudio();
    void audio.init();
    let save = hydrateSave(await loadState(SAVE_KEY, DEFAULT_SAVE));
    const solvedSet = new Set(save.solvedIds);
    let screen = "title";
    let currentIndex = save.currentIndex;
    let dialIndex = 0;
    let mirrorMode = solvedSet.has(IDIOMS[currentIndex].id) ? "figurative" : "literal";
    let hintUsedOnCurrent = false;
    let owlVisible = false;
    let paused = false;
    const mirrorScene = new MirrorScene();
    const buildSnapshot = () => {
      const entry = IDIOMS[currentIndex] ?? IDIOMS[0];
      const dialAngles = [-60, -20, 20, 60];
      return {
        screen,
        score: save.score,
        highScore: save.highScore,
        lives: 3,
        currentIndex,
        currentIdiomId: entry.id,
        dialIndex,
        mirrorMode,
        streak: save.streak,
        goldenStamps: save.goldenStamps,
        solvedCount: solvedSet.size,
        totalIdioms: IDIOMS.length,
        hintUsedOnCurrent,
        owlVisible,
        player: {
          x: currentIndex,
          y: dialIndex,
          dialAngle: dialAngles[dialIndex] ?? 0
        }
      };
    };
    const persistSave = () => {
      save.solvedIds = Array.from(solvedSet);
      save.currentIndex = currentIndex;
      save.highScore = Math.max(save.highScore, save.score);
      save.bestStreak = Math.max(save.bestStreak, save.streak);
      void saveState(SAVE_KEY, save);
    };
    registerAutoSave(
      () => {
        save.solvedIds = Array.from(solvedSet);
        save.currentIndex = currentIndex;
        save.highScore = Math.max(save.highScore, save.score);
        return { [SAVE_KEY]: save };
      },
      { intervalMs: 12e3 }
    );
    const syncWindowHandle = () => {
      if (window.game) {
        window.game.state = buildSnapshot();
      }
    };
    const refreshView = () => {
      const entry = IDIOMS[currentIndex];
      const solved = solvedSet.has(entry.id);
      ui.updateHud(currentIndex, IDIOMS.length, save.streak, solvedSet.size, save.goldenStamps);
      ui.renderIdiom(
        entry,
        dialIndex,
        mirrorMode,
        solved,
        owlVisible,
        currentIndex === IDIOMS.length - 1
      );
      syncWindowHandle();
    };
    const loadIdiomAt = (index) => {
      currentIndex = (index + IDIOMS.length) % IDIOMS.length;
      const entry = IDIOMS[currentIndex];
      const solved = solvedSet.has(entry.id);
      dialIndex = solved ? entry.correctIndex : 0;
      mirrorMode = solved ? "figurative" : "literal";
      hintUsedOnCurrent = false;
      owlVisible = false;
      mirrorScene.setIdiom(entry.id, solved, false);
      ui.setFeedback(
        solved ? `Stamped! \u201C${entry.stampTitle}\u201D is already in your collection.` : "",
        solved ? "success" : "neutral"
      );
      refreshView();
    };
    const startGame = () => {
      audio.unlockAndStartBgm();
      audio.playUiClick();
      screen = "playing";
      ui.setScreen("playing");
      const firstUnsolved = IDIOMS.findIndex((x) => !solvedSet.has(x.id));
      loadIdiomAt(firstUnsolved >= 0 ? firstUnsolved : 0);
      syncWindowHandle();
    };
    const selectDial = (idx) => {
      if (screen !== "playing") return;
      const entry = IDIOMS[currentIndex];
      if (solvedSet.has(entry.id)) return;
      const clamped = Math.max(0, Math.min(3, idx));
      if (clamped !== dialIndex) {
        dialIndex = clamped;
        audio.unlockAndStartBgm();
        audio.playDialClick();
        if (navigator.vibrate) navigator.vibrate(10);
        refreshView();
      }
    };
    const stepDial = (delta) => {
      selectDial((dialIndex + delta + 4) % 4);
    };
    const calibrate = () => {
      if (screen !== "playing") return;
      audio.unlockAndStartBgm();
      const entry = IDIOMS[currentIndex];
      if (solvedSet.has(entry.id)) return;
      if (dialIndex === entry.correctIndex) {
        solvedSet.add(entry.id);
        mirrorMode = "morphing";
        owlVisible = false;
        mirrorScene.hideOwl();
        let earnedGolden = false;
        if (!hintUsedOnCurrent) {
          save.streak += 1;
          save.score += 100 + save.streak * 25;
          if (save.streak > 0 && save.streak % 3 === 0) {
            save.goldenStamps += 1;
            save.score += 150;
            earnedGolden = true;
          }
        } else {
          save.streak = 0;
          save.score += 75;
        }
        save.totalCalibrations += 1;
        mirrorScene.triggerMorph(earnedGolden);
        audio.playCalibrateMagic();
        window.setTimeout(() => audio.playStampThud(), 360);
        if (earnedGolden) {
          window.setTimeout(() => audio.playStreakFanfare(), 520);
          ui.showStreakToast(`\u2605 3-Streak Bonus! Golden Streak Medal Unlocked! \u2605`);
          ui.setFeedback(
            `Magnificent! \u201C${entry.stampTitle}\u201D + Golden Streak Medal unlocked!`,
            "success"
          );
        } else {
          ui.setFeedback(
            `Calibrated! Collector Stamp \u201C${entry.stampTitle}\u201D added to your Museum!`,
            "success"
          );
        }
        if (navigator.vibrate) navigator.vibrate([15, 30, 20]);
        persistSave();
        refreshView();
      } else {
        save.streak = 0;
        hintUsedOnCurrent = true;
        owlVisible = true;
        mirrorScene.triggerWrongShake();
        audio.playWrong();
        window.setTimeout(() => audio.playOwlHoot(), 220);
        ui.setFeedback("Not quite! Professor Hoot perched on the mirror with a rhyming clue.", "tryagain");
        persistSave();
        refreshView();
      }
    };
    const nextIdiom = () => {
      audio.playUiClick();
      if (solvedSet.size >= IDIOMS.length && currentIndex === IDIOMS.length - 1) {
        screen = "gameover";
        ui.renderComplete(save.score, solvedSet.size, IDIOMS.length, save.goldenStamps);
        ui.setScreen("gameover");
        audio.playStreakFanfare();
        syncWindowHandle();
        return;
      }
      loadIdiomAt(currentIndex + 1);
    };
    const requestHint = () => {
      if (screen !== "playing") return;
      audio.unlockAndStartBgm();
      if (!owlVisible) {
        hintUsedOnCurrent = true;
        save.streak = 0;
        owlVisible = true;
        mirrorScene.showOwl();
        audio.playOwlHoot();
        ui.setFeedback("Professor Hoot dropped a rhyming clue on the mirror!", "neutral");
        persistSave();
        refreshView();
      } else {
        audio.playOwlHoot();
      }
    };
    const replayMorph = () => {
      audio.playCalibrateMagic();
      mirrorMode = "morphing";
      mirrorScene.replayMorph();
      refreshView();
    };
    const openMuseum = () => {
      audio.unlockAndStartBgm();
      audio.playUiClick();
      screen = "museum";
      ui.renderMuseum(IDIOMS, solvedSet, save.goldenStamps);
      ui.setScreen("museum");
      syncWindowHandle();
    };
    const closeMuseum = () => {
      audio.playUiClick();
      screen = "playing";
      ui.setScreen("playing");
      syncWindowHandle();
    };
    const inspectIdiom = (idx) => {
      audio.playUiClick();
      screen = "playing";
      ui.setScreen("playing");
      loadIdiomAt(idx);
      mirrorScene.replayMorph();
      audio.playCalibrateMagic();
    };
    const restartRun = () => {
      audio.playUiClick();
      solvedSet.clear();
      save = {
        ...DEFAULT_SAVE,
        solvedIds: [],
        highScore: save.highScore,
        bestStreak: save.bestStreak
      };
      persistSave();
      screen = "playing";
      ui.setScreen("playing");
      loadIdiomAt(0);
    };
    const ui = new LabUI({
      onStart: startGame,
      onSelectDial: selectDial,
      onStepDial: stepDial,
      onCalibrate: calibrate,
      onNextIdiom: nextIdiom,
      onRequestHint: requestHint,
      onReplayMorph: replayMorph,
      onOpenMuseum: openMuseum,
      onCloseMuseum: closeMuseum,
      onInspectIdiom: inspectIdiom,
      onToggleMute: () => {
        const muted = audio.toggleMute();
        ui.setMuteState(muted);
      },
      onRestartRun: restartRun
    });
    ui.setMuteState(audio.isMuted());
    ui.setScreen("title");
    mirrorScene.setCallbacks(
      () => {
        ui.setSceneReady();
        loadIdiomAt(currentIndex);
      },
      (rect) => {
        ui.syncMirrorOverlayLayout(rect);
      }
    );
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1b110a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [mirrorScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    let prevPadButtons = [];
    const pollGamepad = () => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad) {
        const pressed = (i) => Boolean(pad.buttons[i]?.pressed) && !prevPadButtons[i];
        if (screen === "title" && (pressed(0) || pressed(9))) {
          startGame();
        } else if (screen === "playing") {
          if (pressed(14) || pressed(12)) stepDial(-1);
          if (pressed(15) || pressed(13)) stepDial(1);
          if (pressed(0)) {
            if (solvedSet.has(IDIOMS[currentIndex].id)) nextIdiom();
            else calibrate();
          }
          if (pressed(1)) requestHint();
          if (pressed(3)) openMuseum();
        } else if (screen === "museum" && pressed(1)) {
          closeMuseum();
        }
        prevPadButtons = pad.buttons.map((b) => b.pressed);
      }
      window.requestAnimationFrame(pollGamepad);
    };
    window.requestAnimationFrame(pollGamepad);
    window.game = {
      state: buildSnapshot(),
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          if (!paused) mirrorScene.stepSimulation(dt);
        }
        if (mirrorMode === "morphing") {
          mirrorMode = "figurative";
        }
        refreshView();
      },
      pause() {
        paused = true;
        game.scene.pause("MirrorScene");
      },
      resume() {
        paused = false;
        game.scene.resume("MirrorScene");
      },
      selectDial,
      calibrate,
      openMuseum,
      closeMuseum,
      startGame
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUZpeHdLZi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL2RhdGEvaWRpb21zLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvTWlycm9yU2NlbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9jYXJ0b29uUmVuZGVyZXIudHMiLCAiLi4vc3JjL3VpL0xhYlVJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBJRElPTVMgfSBmcm9tICcuL2RhdGEvaWRpb21zJztcbmltcG9ydCB7IExhYkF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBNaXJyb3JTY2VuZSB9IGZyb20gJy4vc2NlbmVzL01pcnJvclNjZW5lJztcbmltcG9ydCB7IExhYlVJIH0gZnJvbSAnLi91aS9MYWJVSSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTdGF0ZVNuYXBzaG90LCBNaXJyb3JNb2RlLCBTYXZlRGF0YSwgU2NyZWVuTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdpZGlvbV9taXJyb3JfbGFiX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgc29sdmVkSWRzOiBbXSxcbiAgY3VycmVudEluZGV4OiAwLFxuICBzdHJlYWs6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG4gIGdvbGRlblN0YW1wczogMCxcbiAgc2NvcmU6IDAsXG4gIGhpZ2hTY29yZTogMCxcbiAgdG90YWxDYWxpYnJhdGlvbnM6IDAsXG59O1xuXG5mdW5jdGlvbiBoeWRyYXRlU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIHNvbHZlZElkczogW10gfTtcbiAgY29uc3QgciA9IHJhdyBhcyBQYXJ0aWFsPFNhdmVEYXRhPjtcbiAgY29uc3QgdmFsaWRJZHMgPSBuZXcgU2V0KElESU9NUy5tYXAoKHgpID0+IHguaWQpKTtcbiAgY29uc3Qgc29sdmVkSWRzID0gQXJyYXkuaXNBcnJheShyLnNvbHZlZElkcylcbiAgICA/IHIuc29sdmVkSWRzLmZpbHRlcigoaWQpOiBpZCBpcyBzdHJpbmcgPT4gdHlwZW9mIGlkID09PSAnc3RyaW5nJyAmJiB2YWxpZElkcy5oYXMoaWQpKVxuICAgIDogW107XG4gIGNvbnN0IGN1cnJlbnRJbmRleCA9XG4gICAgdHlwZW9mIHIuY3VycmVudEluZGV4ID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUoci5jdXJyZW50SW5kZXgpXG4gICAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKElESU9NUy5sZW5ndGggLSAxLCBNYXRoLmZsb29yKHIuY3VycmVudEluZGV4KSkpXG4gICAgICA6IDA7XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBzb2x2ZWRJZHMsXG4gICAgY3VycmVudEluZGV4LFxuICAgIHN0cmVhazogTnVtYmVyLmlzRmluaXRlKHIuc3RyZWFrKSA/IE1hdGgubWF4KDAsIE51bWJlcihyLnN0cmVhaykpIDogMCxcbiAgICBiZXN0U3RyZWFrOiBOdW1iZXIuaXNGaW5pdGUoci5iZXN0U3RyZWFrKSA/IE1hdGgubWF4KDAsIE51bWJlcihyLmJlc3RTdHJlYWspKSA6IDAsXG4gICAgZ29sZGVuU3RhbXBzOiBOdW1iZXIuaXNGaW5pdGUoci5nb2xkZW5TdGFtcHMpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHIuZ29sZGVuU3RhbXBzKSkgOiAwLFxuICAgIHNjb3JlOiBOdW1iZXIuaXNGaW5pdGUoci5zY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIoci5zY29yZSkpIDogMCxcbiAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyLmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIoci5oaWdoU2NvcmUpKSA6IDAsXG4gICAgdG90YWxDYWxpYnJhdGlvbnM6IE51bWJlci5pc0Zpbml0ZShyLnRvdGFsQ2FsaWJyYXRpb25zKVxuICAgICAgPyBNYXRoLm1heCgwLCBOdW1iZXIoci50b3RhbENhbGlicmF0aW9ucykpXG4gICAgICA6IDAsXG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgYnVuZGxlZCBPRkwgZm9udHMgYmVmb3JlIHJlbmRlcmluZ1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgZm9udCBsb2FkIGVycm9ycyBpbiByZXN0cmljdGVkIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IExhYkF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8uaW5pdCgpO1xuXG4gIGxldCBzYXZlID0gaHlkcmF0ZVNhdmUoYXdhaXQgbG9hZFN0YXRlKFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpKTtcbiAgY29uc3Qgc29sdmVkU2V0ID0gbmV3IFNldDxzdHJpbmc+KHNhdmUuc29sdmVkSWRzKTtcblxuICBsZXQgc2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgbGV0IGN1cnJlbnRJbmRleCA9IHNhdmUuY3VycmVudEluZGV4O1xuICBsZXQgZGlhbEluZGV4ID0gMDtcbiAgbGV0IG1pcnJvck1vZGU6IE1pcnJvck1vZGUgPSBzb2x2ZWRTZXQuaGFzKElESU9NU1tjdXJyZW50SW5kZXhdLmlkKSA/ICdmaWd1cmF0aXZlJyA6ICdsaXRlcmFsJztcbiAgbGV0IGhpbnRVc2VkT25DdXJyZW50ID0gZmFsc2U7XG4gIGxldCBvd2xWaXNpYmxlID0gZmFsc2U7XG4gIGxldCBwYXVzZWQgPSBmYWxzZTtcblxuICBjb25zdCBtaXJyb3JTY2VuZSA9IG5ldyBNaXJyb3JTY2VuZSgpO1xuXG4gIGNvbnN0IGJ1aWxkU25hcHNob3QgPSAoKTogR2FtZVN0YXRlU25hcHNob3QgPT4ge1xuICAgIGNvbnN0IGVudHJ5ID0gSURJT01TW2N1cnJlbnRJbmRleF0gPz8gSURJT01TWzBdO1xuICAgIGNvbnN0IGRpYWxBbmdsZXMgPSBbLTYwLCAtMjAsIDIwLCA2MF07XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbixcbiAgICAgIHNjb3JlOiBzYXZlLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiBzYXZlLmhpZ2hTY29yZSxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgY3VycmVudEluZGV4LFxuICAgICAgY3VycmVudElkaW9tSWQ6IGVudHJ5LmlkLFxuICAgICAgZGlhbEluZGV4LFxuICAgICAgbWlycm9yTW9kZSxcbiAgICAgIHN0cmVhazogc2F2ZS5zdHJlYWssXG4gICAgICBnb2xkZW5TdGFtcHM6IHNhdmUuZ29sZGVuU3RhbXBzLFxuICAgICAgc29sdmVkQ291bnQ6IHNvbHZlZFNldC5zaXplLFxuICAgICAgdG90YWxJZGlvbXM6IElESU9NUy5sZW5ndGgsXG4gICAgICBoaW50VXNlZE9uQ3VycmVudCxcbiAgICAgIG93bFZpc2libGUsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogY3VycmVudEluZGV4LFxuICAgICAgICB5OiBkaWFsSW5kZXgsXG4gICAgICAgIGRpYWxBbmdsZTogZGlhbEFuZ2xlc1tkaWFsSW5kZXhdID8/IDAsXG4gICAgICB9LFxuICAgIH07XG4gIH07XG5cbiAgY29uc3QgcGVyc2lzdFNhdmUgPSAoKTogdm9pZCA9PiB7XG4gICAgc2F2ZS5zb2x2ZWRJZHMgPSBBcnJheS5mcm9tKHNvbHZlZFNldCk7XG4gICAgc2F2ZS5jdXJyZW50SW5kZXggPSBjdXJyZW50SW5kZXg7XG4gICAgc2F2ZS5oaWdoU2NvcmUgPSBNYXRoLm1heChzYXZlLmhpZ2hTY29yZSwgc2F2ZS5zY29yZSk7XG4gICAgc2F2ZS5iZXN0U3RyZWFrID0gTWF0aC5tYXgoc2F2ZS5iZXN0U3RyZWFrLCBzYXZlLnN0cmVhayk7XG4gICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHNhdmUpO1xuICB9O1xuXG4gIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgKCkgPT4ge1xuICAgICAgc2F2ZS5zb2x2ZWRJZHMgPSBBcnJheS5mcm9tKHNvbHZlZFNldCk7XG4gICAgICBzYXZlLmN1cnJlbnRJbmRleCA9IGN1cnJlbnRJbmRleDtcbiAgICAgIHNhdmUuaGlnaFNjb3JlID0gTWF0aC5tYXgoc2F2ZS5oaWdoU2NvcmUsIHNhdmUuc2NvcmUpO1xuICAgICAgcmV0dXJuIHsgW1NBVkVfS0VZXTogc2F2ZSB9O1xuICAgIH0sXG4gICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9LFxuICApO1xuXG4gIGNvbnN0IHN5bmNXaW5kb3dIYW5kbGUgPSAoKTogdm9pZCA9PiB7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IGJ1aWxkU25hcHNob3QoKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgcmVmcmVzaFZpZXcgPSAoKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZW50cnkgPSBJRElPTVNbY3VycmVudEluZGV4XTtcbiAgICBjb25zdCBzb2x2ZWQgPSBzb2x2ZWRTZXQuaGFzKGVudHJ5LmlkKTtcbiAgICB1aS51cGRhdGVIdWQoY3VycmVudEluZGV4LCBJRElPTVMubGVuZ3RoLCBzYXZlLnN0cmVhaywgc29sdmVkU2V0LnNpemUsIHNhdmUuZ29sZGVuU3RhbXBzKTtcbiAgICB1aS5yZW5kZXJJZGlvbShcbiAgICAgIGVudHJ5LFxuICAgICAgZGlhbEluZGV4LFxuICAgICAgbWlycm9yTW9kZSxcbiAgICAgIHNvbHZlZCxcbiAgICAgIG93bFZpc2libGUsXG4gICAgICBjdXJyZW50SW5kZXggPT09IElESU9NUy5sZW5ndGggLSAxLFxuICAgICk7XG4gICAgc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9O1xuXG4gIGNvbnN0IGxvYWRJZGlvbUF0ID0gKGluZGV4OiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICBjdXJyZW50SW5kZXggPSAoaW5kZXggKyBJRElPTVMubGVuZ3RoKSAlIElESU9NUy5sZW5ndGg7XG4gICAgY29uc3QgZW50cnkgPSBJRElPTVNbY3VycmVudEluZGV4XTtcbiAgICBjb25zdCBzb2x2ZWQgPSBzb2x2ZWRTZXQuaGFzKGVudHJ5LmlkKTtcbiAgICBkaWFsSW5kZXggPSBzb2x2ZWQgPyBlbnRyeS5jb3JyZWN0SW5kZXggOiAwO1xuICAgIG1pcnJvck1vZGUgPSBzb2x2ZWQgPyAnZmlndXJhdGl2ZScgOiAnbGl0ZXJhbCc7XG4gICAgaGludFVzZWRPbkN1cnJlbnQgPSBmYWxzZTtcbiAgICBvd2xWaXNpYmxlID0gZmFsc2U7XG4gICAgbWlycm9yU2NlbmUuc2V0SWRpb20oZW50cnkuaWQsIHNvbHZlZCwgZmFsc2UpO1xuICAgIHVpLnNldEZlZWRiYWNrKFxuICAgICAgc29sdmVkID8gYFN0YW1wZWQhIFx1MjAxQyR7ZW50cnkuc3RhbXBUaXRsZX1cdTIwMUQgaXMgYWxyZWFkeSBpbiB5b3VyIGNvbGxlY3Rpb24uYCA6ICcnLFxuICAgICAgc29sdmVkID8gJ3N1Y2Nlc3MnIDogJ25ldXRyYWwnLFxuICAgICk7XG4gICAgcmVmcmVzaFZpZXcoKTtcbiAgfTtcblxuICBjb25zdCBzdGFydEdhbWUgPSAoKTogdm9pZCA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBhdWRpby5wbGF5VWlDbGljaygpO1xuICAgIHNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB1aS5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICAvLyBKdW1wIHRvIGZpcnN0IHVuc29sdmVkIGlkaW9tIGlmIGFueVxuICAgIGNvbnN0IGZpcnN0VW5zb2x2ZWQgPSBJRElPTVMuZmluZEluZGV4KCh4KSA9PiAhc29sdmVkU2V0Lmhhcyh4LmlkKSk7XG4gICAgbG9hZElkaW9tQXQoZmlyc3RVbnNvbHZlZCA+PSAwID8gZmlyc3RVbnNvbHZlZCA6IDApO1xuICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfTtcblxuICBjb25zdCBzZWxlY3REaWFsID0gKGlkeDogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgZW50cnkgPSBJRElPTVNbY3VycmVudEluZGV4XTtcbiAgICBpZiAoc29sdmVkU2V0LmhhcyhlbnRyeS5pZCkpIHJldHVybjtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMywgaWR4KSk7XG4gICAgaWYgKGNsYW1wZWQgIT09IGRpYWxJbmRleCkge1xuICAgICAgZGlhbEluZGV4ID0gY2xhbXBlZDtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBhdWRpby5wbGF5RGlhbENsaWNrKCk7XG4gICAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIG5hdmlnYXRvci52aWJyYXRlKDEwKTtcbiAgICAgIHJlZnJlc2hWaWV3KCk7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IHN0ZXBEaWFsID0gKGRlbHRhOiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICBzZWxlY3REaWFsKChkaWFsSW5kZXggKyBkZWx0YSArIDQpICUgNCk7XG4gIH07XG5cbiAgY29uc3QgY2FsaWJyYXRlID0gKCk6IHZvaWQgPT4ge1xuICAgIGlmIChzY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3QgZW50cnkgPSBJRElPTVNbY3VycmVudEluZGV4XTtcbiAgICBpZiAoc29sdmVkU2V0LmhhcyhlbnRyeS5pZCkpIHJldHVybjtcblxuICAgIGlmIChkaWFsSW5kZXggPT09IGVudHJ5LmNvcnJlY3RJbmRleCkge1xuICAgICAgc29sdmVkU2V0LmFkZChlbnRyeS5pZCk7XG4gICAgICBtaXJyb3JNb2RlID0gJ21vcnBoaW5nJztcbiAgICAgIG93bFZpc2libGUgPSBmYWxzZTtcbiAgICAgIG1pcnJvclNjZW5lLmhpZGVPd2woKTtcblxuICAgICAgbGV0IGVhcm5lZEdvbGRlbiA9IGZhbHNlO1xuICAgICAgaWYgKCFoaW50VXNlZE9uQ3VycmVudCkge1xuICAgICAgICBzYXZlLnN0cmVhayArPSAxO1xuICAgICAgICBzYXZlLnNjb3JlICs9IDEwMCArIHNhdmUuc3RyZWFrICogMjU7XG4gICAgICAgIGlmIChzYXZlLnN0cmVhayA+IDAgJiYgc2F2ZS5zdHJlYWsgJSAzID09PSAwKSB7XG4gICAgICAgICAgc2F2ZS5nb2xkZW5TdGFtcHMgKz0gMTtcbiAgICAgICAgICBzYXZlLnNjb3JlICs9IDE1MDtcbiAgICAgICAgICBlYXJuZWRHb2xkZW4gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzYXZlLnN0cmVhayA9IDA7XG4gICAgICAgIHNhdmUuc2NvcmUgKz0gNzU7XG4gICAgICB9XG4gICAgICBzYXZlLnRvdGFsQ2FsaWJyYXRpb25zICs9IDE7XG5cbiAgICAgIG1pcnJvclNjZW5lLnRyaWdnZXJNb3JwaChlYXJuZWRHb2xkZW4pO1xuICAgICAgYXVkaW8ucGxheUNhbGlicmF0ZU1hZ2ljKCk7XG4gICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiBhdWRpby5wbGF5U3RhbXBUaHVkKCksIDM2MCk7XG5cbiAgICAgIGlmIChlYXJuZWRHb2xkZW4pIHtcbiAgICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4gYXVkaW8ucGxheVN0cmVha0ZhbmZhcmUoKSwgNTIwKTtcbiAgICAgICAgdWkuc2hvd1N0cmVha1RvYXN0KGBcdTI2MDUgMy1TdHJlYWsgQm9udXMhIEdvbGRlbiBTdHJlYWsgTWVkYWwgVW5sb2NrZWQhIFx1MjYwNWApO1xuICAgICAgICB1aS5zZXRGZWVkYmFjayhcbiAgICAgICAgICBgTWFnbmlmaWNlbnQhIFx1MjAxQyR7ZW50cnkuc3RhbXBUaXRsZX1cdTIwMUQgKyBHb2xkZW4gU3RyZWFrIE1lZGFsIHVubG9ja2VkIWAsXG4gICAgICAgICAgJ3N1Y2Nlc3MnLFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdWkuc2V0RmVlZGJhY2soXG4gICAgICAgICAgYENhbGlicmF0ZWQhIENvbGxlY3RvciBTdGFtcCBcdTIwMUMke2VudHJ5LnN0YW1wVGl0bGV9XHUyMDFEIGFkZGVkIHRvIHlvdXIgTXVzZXVtIWAsXG4gICAgICAgICAgJ3N1Y2Nlc3MnLFxuICAgICAgICApO1xuICAgICAgfVxuXG4gICAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIG5hdmlnYXRvci52aWJyYXRlKFsxNSwgMzAsIDIwXSk7XG4gICAgICBwZXJzaXN0U2F2ZSgpO1xuICAgICAgcmVmcmVzaFZpZXcoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gSW5jb3JyZWN0IHR1bmluZzogZnJpZW5kbHkgb3dsIHN3b29wcyBpbiB3aXRoIGEgcmh5bWluZyBjbHVlXG4gICAgICBzYXZlLnN0cmVhayA9IDA7XG4gICAgICBoaW50VXNlZE9uQ3VycmVudCA9IHRydWU7XG4gICAgICBvd2xWaXNpYmxlID0gdHJ1ZTtcbiAgICAgIG1pcnJvclNjZW5lLnRyaWdnZXJXcm9uZ1NoYWtlKCk7XG4gICAgICBhdWRpby5wbGF5V3JvbmcoKTtcbiAgICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IGF1ZGlvLnBsYXlPd2xIb290KCksIDIyMCk7XG4gICAgICB1aS5zZXRGZWVkYmFjaygnTm90IHF1aXRlISBQcm9mZXNzb3IgSG9vdCBwZXJjaGVkIG9uIHRoZSBtaXJyb3Igd2l0aCBhIHJoeW1pbmcgY2x1ZS4nLCAndHJ5YWdhaW4nKTtcbiAgICAgIHBlcnNpc3RTYXZlKCk7XG4gICAgICByZWZyZXNoVmlldygpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBuZXh0SWRpb20gPSAoKTogdm9pZCA9PiB7XG4gICAgYXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICBpZiAoc29sdmVkU2V0LnNpemUgPj0gSURJT01TLmxlbmd0aCAmJiBjdXJyZW50SW5kZXggPT09IElESU9NUy5sZW5ndGggLSAxKSB7XG4gICAgICBzY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdWkucmVuZGVyQ29tcGxldGUoc2F2ZS5zY29yZSwgc29sdmVkU2V0LnNpemUsIElESU9NUy5sZW5ndGgsIHNhdmUuZ29sZGVuU3RhbXBzKTtcbiAgICAgIHVpLnNldFNjcmVlbignZ2FtZW92ZXInKTtcbiAgICAgIGF1ZGlvLnBsYXlTdHJlYWtGYW5mYXJlKCk7XG4gICAgICBzeW5jV2luZG93SGFuZGxlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGxvYWRJZGlvbUF0KGN1cnJlbnRJbmRleCArIDEpO1xuICB9O1xuXG4gIGNvbnN0IHJlcXVlc3RIaW50ID0gKCk6IHZvaWQgPT4ge1xuICAgIGlmIChzY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKCFvd2xWaXNpYmxlKSB7XG4gICAgICBoaW50VXNlZE9uQ3VycmVudCA9IHRydWU7XG4gICAgICBzYXZlLnN0cmVhayA9IDA7XG4gICAgICBvd2xWaXNpYmxlID0gdHJ1ZTtcbiAgICAgIG1pcnJvclNjZW5lLnNob3dPd2woKTtcbiAgICAgIGF1ZGlvLnBsYXlPd2xIb290KCk7XG4gICAgICB1aS5zZXRGZWVkYmFjaygnUHJvZmVzc29yIEhvb3QgZHJvcHBlZCBhIHJoeW1pbmcgY2x1ZSBvbiB0aGUgbWlycm9yIScsICduZXV0cmFsJyk7XG4gICAgICBwZXJzaXN0U2F2ZSgpO1xuICAgICAgcmVmcmVzaFZpZXcoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYXVkaW8ucGxheU93bEhvb3QoKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgcmVwbGF5TW9ycGggPSAoKTogdm9pZCA9PiB7XG4gICAgYXVkaW8ucGxheUNhbGlicmF0ZU1hZ2ljKCk7XG4gICAgbWlycm9yTW9kZSA9ICdtb3JwaGluZyc7XG4gICAgbWlycm9yU2NlbmUucmVwbGF5TW9ycGgoKTtcbiAgICByZWZyZXNoVmlldygpO1xuICB9O1xuXG4gIGNvbnN0IG9wZW5NdXNldW0gPSAoKTogdm9pZCA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBhdWRpby5wbGF5VWlDbGljaygpO1xuICAgIHNjcmVlbiA9ICdtdXNldW0nO1xuICAgIHVpLnJlbmRlck11c2V1bShJRElPTVMsIHNvbHZlZFNldCwgc2F2ZS5nb2xkZW5TdGFtcHMpO1xuICAgIHVpLnNldFNjcmVlbignbXVzZXVtJyk7XG4gICAgc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9O1xuXG4gIGNvbnN0IGNsb3NlTXVzZXVtID0gKCk6IHZvaWQgPT4ge1xuICAgIGF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHVpLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIHN5bmNXaW5kb3dIYW5kbGUoKTtcbiAgfTtcblxuICBjb25zdCBpbnNwZWN0SWRpb20gPSAoaWR4OiBudW1iZXIpOiB2b2lkID0+IHtcbiAgICBhdWRpby5wbGF5VWlDbGljaygpO1xuICAgIHNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB1aS5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICBsb2FkSWRpb21BdChpZHgpO1xuICAgIG1pcnJvclNjZW5lLnJlcGxheU1vcnBoKCk7XG4gICAgYXVkaW8ucGxheUNhbGlicmF0ZU1hZ2ljKCk7XG4gIH07XG5cbiAgY29uc3QgcmVzdGFydFJ1biA9ICgpOiB2b2lkID0+IHtcbiAgICBhdWRpby5wbGF5VWlDbGljaygpO1xuICAgIHNvbHZlZFNldC5jbGVhcigpO1xuICAgIHNhdmUgPSB7XG4gICAgICAuLi5ERUZBVUxUX1NBVkUsXG4gICAgICBzb2x2ZWRJZHM6IFtdLFxuICAgICAgaGlnaFNjb3JlOiBzYXZlLmhpZ2hTY29yZSxcbiAgICAgIGJlc3RTdHJlYWs6IHNhdmUuYmVzdFN0cmVhayxcbiAgICB9O1xuICAgIHBlcnNpc3RTYXZlKCk7XG4gICAgc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHVpLnNldFNjcmVlbigncGxheWluZycpO1xuICAgIGxvYWRJZGlvbUF0KDApO1xuICB9O1xuXG4gIGNvbnN0IHVpID0gbmV3IExhYlVJKHtcbiAgICBvblN0YXJ0OiBzdGFydEdhbWUsXG4gICAgb25TZWxlY3REaWFsOiBzZWxlY3REaWFsLFxuICAgIG9uU3RlcERpYWw6IHN0ZXBEaWFsLFxuICAgIG9uQ2FsaWJyYXRlOiBjYWxpYnJhdGUsXG4gICAgb25OZXh0SWRpb206IG5leHRJZGlvbSxcbiAgICBvblJlcXVlc3RIaW50OiByZXF1ZXN0SGludCxcbiAgICBvblJlcGxheU1vcnBoOiByZXBsYXlNb3JwaCxcbiAgICBvbk9wZW5NdXNldW06IG9wZW5NdXNldW0sXG4gICAgb25DbG9zZU11c2V1bTogY2xvc2VNdXNldW0sXG4gICAgb25JbnNwZWN0SWRpb206IGluc3BlY3RJZGlvbSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdWkuc2V0TXV0ZVN0YXRlKG11dGVkKTtcbiAgICB9LFxuICAgIG9uUmVzdGFydFJ1bjogcmVzdGFydFJ1bixcbiAgfSk7XG5cbiAgdWkuc2V0TXV0ZVN0YXRlKGF1ZGlvLmlzTXV0ZWQoKSk7XG4gIHVpLnNldFNjcmVlbigndGl0bGUnKTtcblxuICBtaXJyb3JTY2VuZS5zZXRDYWxsYmFja3MoXG4gICAgKCkgPT4ge1xuICAgICAgdWkuc2V0U2NlbmVSZWFkeSgpO1xuICAgICAgbG9hZElkaW9tQXQoY3VycmVudEluZGV4KTtcbiAgICB9LFxuICAgIChyZWN0KSA9PiB7XG4gICAgICB1aS5zeW5jTWlycm9yT3ZlcmxheUxheW91dChyZWN0KTtcbiAgICB9LFxuICApO1xuXG4gIC8vIFBoYXNlciA0IGZ1bGwtdmlld3BvcnQgcmVzcG9uc2l2ZSBjYW52YXNcbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWIxMTBhJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbbWlycm9yU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBwb2xsaW5nIChELXBhZCAvIHN0aWNrIHRvIHNwaW4gZGlhbCwgQSB0byBjYWxpYnJhdGUvbmV4dCwgQiBmb3IgaGludCwgWSBmb3IgbXVzZXVtKVxuICBsZXQgcHJldlBhZEJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuICBjb25zdCBwb2xsR2FtZXBhZCA9ICgpOiB2b2lkID0+IHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzID8gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCkgOiBbXTtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmIChwYWQpIHtcbiAgICAgIGNvbnN0IHByZXNzZWQgPSAoaTogbnVtYmVyKTogYm9vbGVhbiA9PiBCb29sZWFuKHBhZC5idXR0b25zW2ldPy5wcmVzc2VkKSAmJiAhcHJldlBhZEJ1dHRvbnNbaV07XG4gICAgICBpZiAoc2NyZWVuID09PSAndGl0bGUnICYmIChwcmVzc2VkKDApIHx8IHByZXNzZWQoOSkpKSB7XG4gICAgICAgIHN0YXJ0R2FtZSgpO1xuICAgICAgfSBlbHNlIGlmIChzY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBpZiAocHJlc3NlZCgxNCkgfHwgcHJlc3NlZCgxMikpIHN0ZXBEaWFsKC0xKTtcbiAgICAgICAgaWYgKHByZXNzZWQoMTUpIHx8IHByZXNzZWQoMTMpKSBzdGVwRGlhbCgxKTtcbiAgICAgICAgaWYgKHByZXNzZWQoMCkpIHtcbiAgICAgICAgICBpZiAoc29sdmVkU2V0LmhhcyhJRElPTVNbY3VycmVudEluZGV4XS5pZCkpIG5leHRJZGlvbSgpO1xuICAgICAgICAgIGVsc2UgY2FsaWJyYXRlKCk7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHByZXNzZWQoMSkpIHJlcXVlc3RIaW50KCk7XG4gICAgICAgIGlmIChwcmVzc2VkKDMpKSBvcGVuTXVzZXVtKCk7XG4gICAgICB9IGVsc2UgaWYgKHNjcmVlbiA9PT0gJ211c2V1bScgJiYgcHJlc3NlZCgxKSkge1xuICAgICAgICBjbG9zZU11c2V1bSgpO1xuICAgICAgfVxuICAgICAgcHJldlBhZEJ1dHRvbnMgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IGIucHJlc3NlZCk7XG4gICAgfVxuICAgIHdpbmRvdy5yZXF1ZXN0QW5pbWF0aW9uRnJhbWUocG9sbEdhbWVwYWQpO1xuICB9O1xuICB3aW5kb3cucmVxdWVzdEFuaW1hdGlvbkZyYW1lKHBvbGxHYW1lcGFkKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIHN0YXRlOiBidWlsZFNuYXBzaG90KCksXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgaWYgKCFwYXVzZWQpIG1pcnJvclNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICAgIGlmIChtaXJyb3JNb2RlID09PSAnbW9ycGhpbmcnKSB7XG4gICAgICAgIG1pcnJvck1vZGUgPSAnZmlndXJhdGl2ZSc7XG4gICAgICB9XG4gICAgICByZWZyZXNoVmlldygpO1xuICAgIH0sXG4gICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICBwYXVzZWQgPSB0cnVlO1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnTWlycm9yU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgIHBhdXNlZCA9IGZhbHNlO1xuICAgICAgZ2FtZS5zY2VuZS5yZXN1bWUoJ01pcnJvclNjZW5lJyk7XG4gICAgfSxcbiAgICBzZWxlY3REaWFsLFxuICAgIGNhbGlicmF0ZSxcbiAgICBvcGVuTXVzZXVtLFxuICAgIGNsb3NlTXVzZXVtLFxuICAgIHN0YXJ0R2FtZSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IElkaW9tRW50cnkgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBJRElPTVM6IElkaW9tRW50cnlbXSA9IFtcbiAge1xuICAgIGlkOiAnc3BpbGxfdGhlX2JlYW5zJyxcbiAgICBwaHJhc2U6ICdTcGlsbCB0aGUgYmVhbnMnLFxuICAgIGNhdGVnb3J5OiAnSWRpb20nLFxuICAgIHN0YW1wVGl0bGU6ICdTZWNyZXQgS2VlcGVyIFNlYWwnLFxuICAgIHNwZWFrZXI6ICdNYXlhJyxcbiAgICBzdG9yeUxlYWQ6ICdCZWZvcmUgTGVvXHUyMDE5cyBzdXJwcmlzZSBiaXJ0aGRheSBwYXJ0eSwgTWF5YSB3aGlzcGVycyB0byBoZXIgYnJvdGhlcjonLFxuICAgIGRpYWxvZ3VlQmVmb3JlOiAnXHUyMDFDU2hoISBEb25cdTIwMTl0ICcsXG4gICAgZGlhbG9ndWVIaWdobGlnaHQ6ICdzcGlsbCB0aGUgYmVhbnMnLFxuICAgIGRpYWxvZ3VlQWZ0ZXI6ICcgYWJvdXQgdGhlIGNha2UgYmVmb3JlIExlbyB3YWxrcyB0aHJvdWdoIHRoZSBkb29yIVx1MjAxRCcsXG4gICAgY2hvaWNlczogW1xuICAgICAgJ0Ryb3AgeW91ciBkaW5uZXIgb24gdGhlIGtpdGNoZW4gZmxvb3InLFxuICAgICAgJ0FjY2lkZW50YWxseSBnaXZlIGF3YXkgYSBzZWNyZXQnLFxuICAgICAgJ1BsYW50IGEgZ2FyZGVuIGluIHRoZSBiYWNreWFyZCcsXG4gICAgICAnQ29vayBhIGdpYW50IHBvdCBvZiBzb3VwIGZvciBmcmllbmRzJyxcbiAgICBdLFxuICAgIGNvcnJlY3RJbmRleDogMSxcbiAgICBvd2xSaHltZTpcbiAgICAgICdXaGVuIHNlY3JldHMgc2xpcCBvdXQsIHRob3VnaCB5b3UgcHJvbWlzZWQgdG8ga2VlcCBcdTIwMTllbSwgdGhvc2UgdHVtYmxpbmcgYmVhbnMgbWVhbiB5b3UgY291bGRuXHUyMDE5dCBqdXN0IHppcCBcdTIwMTllbSEnLFxuICAgIGxpdGVyYWxDYXB0aW9uOiAnQSBjbHVtc3kgamFyIG9mIGJvdW5jaW5nIGJlYW5zIScsXG4gICAgZmlndXJhdGl2ZUNhcHRpb246ICdLZWVwaW5nIGEgYmlydGhkYXkgc3VycHJpc2Ugc2VjcmV0IScsXG4gICAgYWNjZW50Q29sb3I6IDB4ZTY3ZTIyLFxuICB9LFxuICB7XG4gICAgaWQ6ICdicmVha19hX2xlZycsXG4gICAgcGhyYXNlOiAnQnJlYWsgYSBsZWcnLFxuICAgIGNhdGVnb3J5OiAnSWRpb20nLFxuICAgIHN0YW1wVGl0bGU6ICdTdGFnZSBTdGFyIFNlYWwnLFxuICAgIHNwZWFrZXI6ICdDb2FjaCBOb3JhJyxcbiAgICBzdG9yeUxlYWQ6ICdSaWdodCBiZWZvcmUgdGhlIHNjaG9vbCBwbGF5IGN1cnRhaW4gcmlzZXMsIENvYWNoIE5vcmEgZ3JpbnMgYW5kIHRlbGxzIFNhbTonLFxuICAgIGRpYWxvZ3VlQmVmb3JlOiAnXHUyMDFDWW91IHByYWN0aWNlZCBhbGwgbW9udGhcdTIwMTRnbyBvdXQgdGhlcmUgYW5kICcsXG4gICAgZGlhbG9ndWVIaWdobGlnaHQ6ICdicmVhayBhIGxlZycsXG4gICAgZGlhbG9ndWVBZnRlcjogJyB0b25pZ2h0IVx1MjAxRCcsXG4gICAgY2hvaWNlczogW1xuICAgICAgJ1dpc2ggc29tZW9uZSBnb29kIGx1Y2sgb24gc3RhZ2UnLFxuICAgICAgJ1Rha2UgYSBzdWRkZW4gbmFwIGJlaGluZCB0aGUgY3VydGFpbnMnLFxuICAgICAgJ1RyaXAgb3ZlciB0aGUgd29vZGVuIHRoZWF0ZXIgcHJvcHMnLFxuICAgICAgJ0ZvcmdldCBhbGwgdGhlIGxpbmVzIGluIHRoZSBzY3JpcHQnLFxuICAgIF0sXG4gICAgY29ycmVjdEluZGV4OiAwLFxuICAgIG93bFJoeW1lOlxuICAgICAgJ05vIHBsYXN0ZXIgb3IgY3J1dGNoZXMgYXJlIG5lZWRlZCB0b25pZ2h0XHUyMDE0aW4gdGhlYXRlciB0YWxrLCB0aGlzIGp1c3Qgd2lzaGVzIHlvdSBicmlnaHQhJyxcbiAgICBsaXRlcmFsQ2FwdGlvbjogJ0EgZHJhbWF0aWMgY2FzdCB1bmRlciB0aGUgc3BvdGxpZ2h0IScsXG4gICAgZmlndXJhdGl2ZUNhcHRpb246ICdDaGVlcmluZyBhIHBlcmZvcm1lciBvbiBmb3IgZ29vZCBsdWNrIScsXG4gICAgYWNjZW50Q29sb3I6IDB4YzAzOTJiLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwaWVjZV9vZl9jYWtlJyxcbiAgICBwaHJhc2U6ICdQaWVjZSBvZiBjYWtlJyxcbiAgICBjYXRlZ29yeTogJ0lkaW9tJyxcbiAgICBzdGFtcFRpdGxlOiAnQnJlZXp5IFNjaG9sYXIgU2VhbCcsXG4gICAgc3BlYWtlcjogJ0Rldm9uJyxcbiAgICBzdG9yeUxlYWQ6ICdBZnRlciBzdHVkeWluZyBmcmFjdGlvbnMgYWxsIHdlZWssIERldm9uIGZpbmlzaGVzIHRoZSBtYXRoIHF1aXogZWFybHkgYW5kIHNtaWxlczonLFxuICAgIGRpYWxvZ3VlQmVmb3JlOiAnXHUyMDFDSSB3YXMgbmVydm91cyBhdCBmaXJzdCwgYnV0IHRoYXQgcXVpeiB3YXMgYSAnLFxuICAgIGRpYWxvZ3VlSGlnaGxpZ2h0OiAncGllY2Ugb2YgY2FrZScsXG4gICAgZGlhbG9ndWVBZnRlcjogJyFcdTIwMUQnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgICdBIG1lc3N5IHJlY2lwZSB0aGF0IHRha2VzIGFsbCBhZnRlcm5vb24nLFxuICAgICAgJ0Egc3dlZXQgc25hY2sgZWF0ZW4gZHVyaW5nIHJlY2VzcycsXG4gICAgICAnU29tZXRoaW5nIHRoYXQgdHVybnMgb3V0IHZlcnkgZWFzeSB0byBkbycsXG4gICAgICAnQSBwdXp6bGUgdGhhdCBub2JvZHkgaW4gY2xhc3MgY2FuIHNvbHZlJyxcbiAgICBdLFxuICAgIGNvcnJlY3RJbmRleDogMixcbiAgICBvd2xSaHltZTpcbiAgICAgICdObyBmcm9zdGluZyBvciBmb3JrIGlzIHJlcXVpcmVkIHRvIHdpblx1MjAxNHdoZW4gdGFza3MgZmVlbCB0aGlzIHNpbXBsZSwgeW91IGJyZWV6ZSByaWdodCBvbiBpbiEnLFxuICAgIGxpdGVyYWxDYXB0aW9uOiAnQSBmcm9zdGVkIHNsaWNlIHNpdHRpbmcgb24gYSBtYXRoIGRlc2shJyxcbiAgICBmaWd1cmF0aXZlQ2FwdGlvbjogJ0JyZWV6aW5nIGVmZm9ydGxlc3NseSB0aHJvdWdoIGEgcXVpeiEnLFxuICAgIGFjY2VudENvbG9yOiAweGQ5ODBmYSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2F0X291dF9vZl9iYWcnLFxuICAgIHBocmFzZTogJ0xldCB0aGUgY2F0IG91dCBvZiB0aGUgYmFnJyxcbiAgICBjYXRlZ29yeTogJ0lkaW9tJyxcbiAgICBzdGFtcFRpdGxlOiAnTXlzdGVyeSBSZXZlYWwgU2VhbCcsXG4gICAgc3BlYWtlcjogJ1Rlc3NhJyxcbiAgICBzdG9yeUxlYWQ6ICdNb20gcGxhbm5lZCBhIHdlZWtlbmQgY2FtcGluZyB0cmlwLCB1bnRpbCBUZXNzYVx1MjAxOXMgbGl0dGxlIGJyb3RoZXIgYmx1cnRlZCBpdCBvdXQ6JyxcbiAgICBkaWFsb2d1ZUJlZm9yZTogJ1x1MjAxQ09vcHMhIE1pbG8ganVzdCAnLFxuICAgIGRpYWxvZ3VlSGlnaGxpZ2h0OiAnbGV0IHRoZSBjYXQgb3V0IG9mIHRoZSBiYWcnLFxuICAgIGRpYWxvZ3VlQWZ0ZXI6ICcgYWJvdXQgb3VyIHN1cnByaXNlIHRyaXAhXHUyMDFEJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICAnQWRvcHQgYSBzdHJheSBraXR0ZW4gZnJvbSB0aGUgc2hlbHRlcicsXG4gICAgICAnUGFjayB0b28gbWFueSBzd2VhdGVycyBmb3IgYSB2YWNhdGlvbicsXG4gICAgICAnSGlkZSB5b3VyIGJhY2twYWNrIHVuZGVyIHRoZSBzb2ZhJyxcbiAgICAgICdSZXZlYWwgYSBzZWNyZXQgb3Igc3VycHJpc2UgdG9vIHNvb24nLFxuICAgIF0sXG4gICAgY29ycmVjdEluZGV4OiAzLFxuICAgIG93bFJoeW1lOlxuICAgICAgJ09uY2Ugd2hpc2tlcnMgcG9wIGZyZWUgZnJvbSBhIHRpZ2h0bHkgdGllZCBzYWNrLCBhIHN1cnByaXNlIHRoYXRcdTIwMTlzIGJlZW4gc3Bva2VuIGNhbiBuZXZlciBnbyBiYWNrIScsXG4gICAgbGl0ZXJhbENhcHRpb246ICdBIG1pc2NoaWV2b3VzIHRhYmJ5IHNwcmluZ2luZyBmcm9tIGEgc2F0Y2hlbCEnLFxuICAgIGZpZ3VyYXRpdmVDYXB0aW9uOiAnQmx1cnRpbmcgb3V0IGEgc3VycHJpc2UgYmVmb3JlIHRoZSBiaWcgcmV2ZWFsIScsXG4gICAgYWNjZW50Q29sb3I6IDB4MTZhMDg1LFxuICB9LFxuICB7XG4gICAgaWQ6ICd1bmRlcl90aGVfd2VhdGhlcicsXG4gICAgcGhyYXNlOiAnVW5kZXIgdGhlIHdlYXRoZXInLFxuICAgIGNhdGVnb3J5OiAnSWRpb20nLFxuICAgIHN0YW1wVGl0bGU6ICdDb3p5IFJlbWVkeSBTZWFsJyxcbiAgICBzcGVha2VyOiAnR3JhbmRwYSBFbGknLFxuICAgIHN0b3J5TGVhZDogJ1doZW4gUHJpeWEgc25lZXplcyBhbmQgd3JhcHMgdXAgaW4gYSBibGFua2V0IGluc3RlYWQgb2YgZ29pbmcgdG8gc29jY2VyIHByYWN0aWNlOicsXG4gICAgZGlhbG9ndWVCZWZvcmU6ICdcdTIwMUNSZXN0IHVwIHdpdGggd2FybSBzb3VwXHUyMDE0eW91XHUyMDE5cmUgZmVlbGluZyBhIGJpdCAnLFxuICAgIGRpYWxvZ3VlSGlnaGxpZ2h0OiAndW5kZXIgdGhlIHdlYXRoZXInLFxuICAgIGRpYWxvZ3VlQWZ0ZXI6ICcgdG9kYXkuXHUyMDFEJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICAnRmVlbGluZyBzbGlnaHRseSBzaWNrIG9yIHVud2VsbCcsXG4gICAgICAnRm9yZ2V0dGluZyB0byBicmluZyBhIHJhaW5jb2F0IG91dHNpZGUnLFxuICAgICAgJ1N0dWR5aW5nIHN0b3JtIGNsb3VkcyBmb3Igc2NpZW5jZSBjbGFzcycsXG4gICAgICAnUnVubmluZyBmYXN0ZXIgdGhhbiBldmVyeW9uZSBvbiB0aGUgZmllbGQnLFxuICAgIF0sXG4gICAgY29ycmVjdEluZGV4OiAwLFxuICAgIG93bFJoeW1lOlxuICAgICAgJ05vIGluZG9vciByYWluY2xvdWQgaXMgc29ha2luZyB5b3VyIGhlYWRcdTIwMTRpdCBqdXN0IG1lYW5zIHlvdVx1MjAxOXJlIHNuaWZmbHkgYW5kIG5lZWQgY296eSBiZWQhJyxcbiAgICBsaXRlcmFsQ2FwdGlvbjogJ0EgcGVyc29uYWwgaW5kb29yIHJhaW5jbG91ZCBvdmVyaGVhZCEnLFxuICAgIGZpZ3VyYXRpdmVDYXB0aW9uOiAnUmVzdGluZyB3aXRoIHdhcm0gdGVhIHdoZW4gZmVlbGluZyB1bndlbGwhJyxcbiAgICBhY2NlbnRDb2xvcjogMHgyOTgwYjksXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hpdF9uYWlsX29uX2hlYWQnLFxuICAgIHBocmFzZTogJ0hpdCB0aGUgbmFpbCBvbiB0aGUgaGVhZCcsXG4gICAgY2F0ZWdvcnk6ICdJZGlvbScsXG4gICAgc3RhbXBUaXRsZTogJ1NoYXJwIFRoaW5rZXIgU2VhbCcsXG4gICAgc3BlYWtlcjogJ01zLiBSaXZlcmEnLFxuICAgIHN0b3J5TGVhZDogJ1doZW4gT3dlbiBleHBsYWlucyB0aGUgZXhhY3QgcmVhc29uIHRoZSBjbGFzcyB0ZXJyYXJpdW0gcGxhbnRzIG5lZWRlZCBtb3JlIHN1bmxpZ2h0OicsXG4gICAgZGlhbG9ndWVCZWZvcmU6ICdcdTIwMUNCcmlsbGlhbnQgb2JzZXJ2YXRpb24sIE93ZW5cdTIwMTR5b3UgJyxcbiAgICBkaWFsb2d1ZUhpZ2hsaWdodDogJ2hpdCB0aGUgbmFpbCBvbiB0aGUgaGVhZCcsXG4gICAgZGlhbG9ndWVBZnRlcjogJyFcdTIwMUQnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgICdCdWlsZCBhIHdvb2RlbiBiaXJkaG91c2UgYWZ0ZXIgc2Nob29sJyxcbiAgICAgICdTYXkgb3IgZ3Vlc3Mgc29tZXRoaW5nIGV4YWN0bHkgcmlnaHQnLFxuICAgICAgJ01ha2UgYSBsb3VkIG5vaXNlIGluIHRoZSB3b3Jrc2hvcCcsXG4gICAgICAnQ2hhbmdlIHRoZSBzdWJqZWN0IGR1cmluZyBhIGRpc2N1c3Npb24nLFxuICAgIF0sXG4gICAgY29ycmVjdEluZGV4OiAxLFxuICAgIG93bFJoeW1lOlxuICAgICAgJ05vIGhhbW1lciBpcyBzd2luZ2luZywgbm8gbHVtYmVyIHRvIG1lbmRcdTIwMTR5b3UgZ3Vlc3NlZCB0aGUgZXhhY3QgdHJ1dGggZnJvbSBzdGFydCB0byB0aGUgZW5kIScsXG4gICAgbGl0ZXJhbENhcHRpb246ICdBIGdpYW50IG1hbGxldCBib25raW5nIGEgZ2xlYW1pbmcgbmFpbCEnLFxuICAgIGZpZ3VyYXRpdmVDYXB0aW9uOiAnTmFpbGluZyB0aGUgZXhhY3QgYW5zd2VyIHdpdGggYSBicmlnaHQgaWRlYSEnLFxuICAgIGFjY2VudENvbG9yOiAweGQzNTQwMCxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWN0aW9uc19sb3VkZXJfd29yZHMnLFxuICAgIHBocmFzZTogJ0FjdGlvbnMgc3BlYWsgbG91ZGVyIHRoYW4gd29yZHMnLFxuICAgIGNhdGVnb3J5OiAnUHJvdmVyYicsXG4gICAgc3RhbXBUaXRsZTogJ1RydWUgSGVscGVyIFNlYWwnLFxuICAgIHNwZWFrZXI6ICdDb2FjaCBUYXJpcScsXG4gICAgc3RvcnlMZWFkOiAnVHdvIGtpZHMgcHJvbWlzZSB0byBjbGVhbiB0aGUgYXJ0IHJvb20sIGJ1dCBvbmx5IEthaSBhY3R1YWxseSBncmFicyBhIGJyb29tIGFuZCBoZWxwczonLFxuICAgIGRpYWxvZ3VlQmVmb3JlOiAnXHUyMDFDVGhhbmsgeW91LCBLYWkhIFJlbWVtYmVyLCAnLFxuICAgIGRpYWxvZ3VlSGlnaGxpZ2h0OiAnYWN0aW9ucyBzcGVhayBsb3VkZXIgdGhhbiB3b3JkcycsXG4gICAgZGlhbG9ndWVBZnRlcjogJy5cdTIwMUQnLFxuICAgIGNob2ljZXM6IFtcbiAgICAgICdTaG91dGluZyBhY3Jvc3MgdGhlIHBsYXlncm91bmQgaGVscHMgeW91IHdpbicsXG4gICAgICAnV3JpdGluZyBsb25nIHNwZWVjaGVzIGlzIGJldHRlciB0aGFuIGhlbHBpbmcnLFxuICAgICAgJ1doYXQgeW91IGRvIG1hdHRlcnMgbW9yZSB0aGFuIHdoYXQgeW91IHNheScsXG4gICAgICAnUXVpZXQgcGVvcGxlIG5ldmVyIHNoYXJlIGdvb2QgaWRlYXMnLFxuICAgIF0sXG4gICAgY29ycmVjdEluZGV4OiAyLFxuICAgIG93bFJoeW1lOlxuICAgICAgJ0EgbWVnYXBob25lIGJvb21zIHdpdGggYmlnIHByb21pc2VzIHRhbGwsIHlldCBsZW5kaW5nIGEgaGFuZCBzaG93cyB0aGUgdHJ1ZXN0IG9mIGFsbCEnLFxuICAgIGxpdGVyYWxDYXB0aW9uOiAnQSBib29taW5nIG1lZ2FwaG9uZSB2cy4gYSBidXN5IGJ1aWxkZXIhJyxcbiAgICBmaWd1cmF0aXZlQ2FwdGlvbjogJ1Nob3dpbmcga2luZG5lc3MgYnkgcGl0Y2hpbmcgaW4gdG8gaGVscCEnLFxuICAgIGFjY2VudENvbG9yOiAweDI3YWU2MCxcbiAgfSxcbiAge1xuICAgIGlkOiAnY291bnRfY2hpY2tlbnMnLFxuICAgIHBocmFzZTogJ0Rvblx1MjAxOXQgY291bnQgeW91ciBjaGlja2VucyBiZWZvcmUgdGhleSBoYXRjaCcsXG4gICAgY2F0ZWdvcnk6ICdQcm92ZXJiJyxcbiAgICBzdGFtcFRpdGxlOiAnUGF0aWVudCBQbGFubmVyIFNlYWwnLFxuICAgIHNwZWFrZXI6ICdBbWluYScsXG4gICAgc3RvcnlMZWFkOiAnTGlhbSBzdGFydHMgcGxhbm5pbmcgaG93IHRvIHNwZW5kIGZpcnN0LXBsYWNlIHByaXplIG1vbmV5IGJlZm9yZSB0aGUgcm9ib3RpY3MgbWF0Y2ggZXZlbiBiZWdpbnM6JyxcbiAgICBkaWFsb2d1ZUJlZm9yZTogJ1x1MjAxQ0hvbGQgb24sIExpYW1cdTIwMTQnLFxuICAgIGRpYWxvZ3VlSGlnaGxpZ2h0OiAnZG9uXHUyMDE5dCBjb3VudCB5b3VyIGNoaWNrZW5zIGJlZm9yZSB0aGV5IGhhdGNoJyxcbiAgICBkaWFsb2d1ZUFmdGVyOiAnISBMZXRcdTIwMTlzIHdpbiB0aGUgbWF0Y2ggZmlyc3QuXHUyMDFEJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICAnTmV2ZXIgdmlzaXQgYSBmYXJtIGluIHRoZSBzcHJpbmd0aW1lJyxcbiAgICAgICdBbHdheXMgY291bnQgeW91ciBtYXRoIGhvbWV3b3JrIHR3aWNlJyxcbiAgICAgICdLZWVwIHlvdXIgcGV0cyBpbnNpZGUgYSB3b29kZW4gY29vcCcsXG4gICAgICAnRG9uXHUyMDE5dCBjZWxlYnJhdGUgcmVzdWx0cyBiZWZvcmUgdGhleSBhY3R1YWxseSBoYXBwZW4nLFxuICAgIF0sXG4gICAgY29ycmVjdEluZGV4OiAzLFxuICAgIG93bFJoeW1lOlxuICAgICAgJ1doaWxlIGVnZ3MgYXJlIHN0aWxsIHdvYmJsaW5nIGluc2lkZSBvZiB0aGUgbmVzdCwgd2FpdCBmb3IgdGhlIG91dGNvbWUgYmVmb3JlIHlvdSBmZWVsIGJsZXNzZWQhJyxcbiAgICBsaXRlcmFsQ2FwdGlvbjogJ1RhbGx5aW5nIHNwZWNrbGVkIGVnZ3Mgd2l0aCBkYXlkcmVhbSBjaGlja3MhJyxcbiAgICBmaWd1cmF0aXZlQ2FwdGlvbjogJ1N0YXlpbmcgZm9jdXNlZCB1bnRpbCB0aGUgZ29hbCBpcyB0cnVseSB3b24hJyxcbiAgICBhY2NlbnRDb2xvcjogMHhmMzljMTIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Blbm55X3NhdmVkJyxcbiAgICBwaHJhc2U6ICdBIHBlbm55IHNhdmVkIGlzIGEgcGVubnkgZWFybmVkJyxcbiAgICBjYXRlZ29yeTogJ0FkYWdlJyxcbiAgICBzdGFtcFRpdGxlOiAnV2lzZSBTYXZlciBTZWFsJyxcbiAgICBzcGVha2VyOiAnVW5jbGUgQmVuJyxcbiAgICBzdG9yeUxlYWQ6ICdJbnN0ZWFkIG9mIGJ1eWluZyBhIHByaWNleSB0cmlua2V0LCBab2Ugc2xpcHMgaGVyIGFsbG93YW5jZSBpbnRvIGhlciB0ZWxlc2NvcGUgamFyOicsXG4gICAgZGlhbG9ndWVCZWZvcmU6ICdcdTIwMUNTbWFydCBjaG9pY2UsIFpvZVx1MjAxNCcsXG4gICAgZGlhbG9ndWVIaWdobGlnaHQ6ICdhIHBlbm55IHNhdmVkIGlzIGEgcGVubnkgZWFybmVkJyxcbiAgICBkaWFsb2d1ZUFmdGVyOiAnIVx1MjAxRCcsXG4gICAgY2hvaWNlczogW1xuICAgICAgJ0tlZXBpbmcgbW9uZXkgaXMganVzdCBhcyB2YWx1YWJsZSBhcyBtYWtpbmcgaXQnLFxuICAgICAgJ09sZCBjb3BwZXIgY29pbnMgYXJlIHdvcnRoIG1vcmUgdGhhbiBwYXBlciBiaWxscycsXG4gICAgICAnWW91IHNob3VsZCBzcGVuZCBhbGxvd2FuY2UgcmlnaHQgYXdheScsXG4gICAgICAnRmluZGluZyBjb2lucyBvbiB0aGUgc2lkZXdhbGsgaXMgcHVyZSBsdWNrJyxcbiAgICBdLFxuICAgIGNvcnJlY3RJbmRleDogMCxcbiAgICBvd2xSaHltZTpcbiAgICAgICdFYWNoIGNvaW4gdGhhdCB5b3UgdHVjayBpbiB5b3VyIGphciBmb3IgYSBkcmVhbSBncm93cyBqdXN0IGxpa2UgYSB0cmVhc3VyZSB5b3UgZWFybmVkIGFzIGEgdGVhbSEnLFxuICAgIGxpdGVyYWxDYXB0aW9uOiAnQSBjcm93bmVkIHBpZ2d5IGJhbmsgY2F0Y2hpbmcgZ2xlYW1pbmcgcGVubmllcyEnLFxuICAgIGZpZ3VyYXRpdmVDYXB0aW9uOiAnU2F2aW5nIGFsbG93YW5jZSB0b3dhcmQgYSBkcmVhbSB0ZWxlc2NvcGUhJyxcbiAgICBhY2NlbnRDb2xvcjogMHhlODQzOTMsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JpdGVfdGhlX2J1bGxldCcsXG4gICAgcGhyYXNlOiAnQml0ZSB0aGUgYnVsbGV0JyxcbiAgICBjYXRlZ29yeTogJ0lkaW9tJyxcbiAgICBzdGFtcFRpdGxlOiAnQnJhdmUgSGVhcnQgU2VhbCcsXG4gICAgc3BlYWtlcjogJ0p1bGVzJyxcbiAgICBzdG9yeUxlYWQ6ICdKdWxlcyBoYXMgYmVlbiBwdXR0aW5nIG9mZiBjbGVhbmluZyBhIG1lc3N5IGNsb3NldCBhbGwgd2VlaywgdGhlbiBmaW5hbGx5IHJvbGxzIHVwIGJvdGggc2xlZXZlczonLFxuICAgIGRpYWxvZ3VlQmVmb3JlOiAnXHUyMDFDQWxyaWdodCwgdGltZSB0byAnLFxuICAgIGRpYWxvZ3VlSGlnaGxpZ2h0OiAnYml0ZSB0aGUgYnVsbGV0JyxcbiAgICBkaWFsb2d1ZUFmdGVyOiAnIGFuZCB0YWNrbGUgdGhpcyBjbG9zZXQgcmlnaHQgbm93IVx1MjAxRCcsXG4gICAgY2hvaWNlczogW1xuICAgICAgJ0VhdCBsdW5jaCBhcyBxdWlja2x5IGFzIHBvc3NpYmxlJyxcbiAgICAgICdCZSBicmF2ZSBhbmQgZmFjZSBhIHRvdWdoIHRhc2sgeW91IGF2b2lkZWQnLFxuICAgICAgJ0FzayBzb21lb25lIGVsc2UgdG8gZmluaXNoIHlvdXIgY2hvcmVzJyxcbiAgICAgICdIaWRlIHlvdXIgbWVzc3kgcm9vbSBiZWhpbmQgYSBjdXJ0YWluJyxcbiAgICBdLFxuICAgIGNvcnJlY3RJbmRleDogMSxcbiAgICBvd2xSaHltZTpcbiAgICAgICdEb25cdTIwMTl0IGNob21wIG9uIHJlYWwgbWV0YWxcdTIwMTRqdXN0IGdhdGhlciB5b3VyIGdyaXQsIGZhY2UgdGhlIHRvdWdoIGNob3JlLCBhbmQgeW91XHUyMDE5bGwgY29ucXVlciBlYWNoIGJpdCEnLFxuICAgIGxpdGVyYWxDYXB0aW9uOiAnQSBuZXJ2b3VzIGtuaWdodCBjaG9tcGluZyBhIHNoaW55IGJyYXNzIGNhcHN1bGUhJyxcbiAgICBmaWd1cmF0aXZlQ2FwdGlvbjogJ0JyYXZlbHkgZGl2aW5nIGludG8gYSBiaWcgY2hvcmUgYW5kIHdpbm5pbmchJyxcbiAgICBhY2NlbnRDb2xvcjogMHg4ZTQ0YWQsXG4gIH0sXG5dO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3dvcmtzaG9wLm1wMycsXG4gIGRpYWxfY2xpY2s6ICdhc3NldHMvYXVkaW8vZGlhbF9jbGljay53YXYnLFxuICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICBjYWxpYnJhdGVfbWFnaWM6ICdhc3NldHMvYXVkaW8vY2FsaWJyYXRlX21hZ2ljLndhdicsXG4gIHN0YW1wX3RodWQ6ICdhc3NldHMvYXVkaW8vc3RhbXBfdGh1ZC53YXYnLFxuICBvd2xfaG9vdDogJ2Fzc2V0cy9hdWRpby9vd2xfaG9vdC53YXYnLFxuICB3cm9uZ19idXp6OiAnYXNzZXRzL2F1ZGlvL3dyb25nX2J1enoud2F2JyxcbiAgc3RyZWFrX2ZhbmZhcmU6ICdhc3NldHMvYXVkaW8vc3RyZWFrX2ZhbmZhcmUud2F2Jyxcbn0gYXMgY29uc3Q7XG5cbmV4cG9ydCBjbGFzcyBMYWJBdWRpbyB7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2lkaW9tX21pcnJvcl9sYWJfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZChUUkFDS1MpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gTm9uLWZhdGFsIGluIGhlYWRsZXNzIGVudmlyb25tZW50cyB3aXRob3V0IGF1ZGlvIGNvZGVjc1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH1cbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcGxheURpYWxDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnZGlhbF9jbGljaycsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDggfSk7XG4gIH1cblxuICBwbGF5VWlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgndWlfY2xpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcGxheUNhbGlicmF0ZU1hZ2ljKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdjYWxpYnJhdGVfbWFnaWMnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHBsYXlTdGFtcFRodWQoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3N0YW1wX3RodWQnLCB7IHZvbHVtZTogMC44MiB9KTtcbiAgfVxuXG4gIHBsYXlPd2xIb290KCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdvd2xfaG9vdCcsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICB9XG5cbiAgcGxheVdyb25nKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCd3cm9uZ19idXp6JywgeyB2b2x1bWU6IDAuNjggfSk7XG4gIH1cblxuICBwbGF5U3RyZWFrRmFuZmFyZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnc3RyZWFrX2ZhbmZhcmUnLCB7IHZvbHVtZTogMC44OCB9KTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgTWlycm9yTW9kZSwgTWlycm9yUmVjdCB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IGRyYXdJZGlvbUNhcnRvb24gfSBmcm9tICcuL2NhcnRvb25SZW5kZXJlcic7XG5cbmludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIE1vcnBoU3BhcmtsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgTWlycm9yU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdmlnbmV0dGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbW90ZXNHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnJhbWVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGl0ZXJhbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmaWd1cmF0aXZlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1pcnJvck1hc2tHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgb3dsU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YW1wU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgbW90ZXM6IER1c3RNb3RlW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya2xlczogTW9ycGhTcGFya2xlW10gPSBbXTtcblxuICBwcml2YXRlIGN1cnJlbnRJZGlvbUlkID0gJ3NwaWxsX3RoZV9iZWFucyc7XG4gIHByaXZhdGUgbWlycm9yTW9kZTogTWlycm9yTW9kZSA9ICdsaXRlcmFsJztcbiAgcHJpdmF0ZSBtb3JwaFByb2dyZXNzID0gMDsgLy8gMCA9IGxpdGVyYWwsIDEgPSBmaWd1cmF0aXZlXG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgc2hha2VUaW1lciA9IDA7XG4gIHByaXZhdGUgb3dsVmlzaWJsZSA9IGZhbHNlO1xuICBwcml2YXRlIG93bFRhcmdldEFscGhhID0gMDtcbiAgcHJpdmF0ZSBvd2xQb3BQcm9ncmVzcyA9IDA7XG4gIHByaXZhdGUgc3RhbXBWaXNpYmxlID0gZmFsc2U7XG4gIHByaXZhdGUgc3RhbXBJc0dvbGRlbiA9IGZhbHNlO1xuICBwcml2YXRlIHN0YW1wU2NhbGVBbmltID0gMDtcblxuICBwcml2YXRlIG1pcnJvclJlY3Q6IE1pcnJvclJlY3QgPSB7IHg6IDQwLCB5OiA5MCwgd2lkdGg6IDUyMCwgaGVpZ2h0OiA1MDAsIGlzQ29tcGFjdDogZmFsc2UgfTtcbiAgcHJpdmF0ZSBvblJlYWR5Q2FsbGJhY2s/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uTGF5b3V0Q2FsbGJhY2s/OiAocmVjdDogTWlycm9yUmVjdCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBib3VuZFJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdNaXJyb3JTY2VuZScgfSk7XG4gIH1cblxuICBzZXRDYWxsYmFja3Mob25SZWFkeTogKCkgPT4gdm9pZCwgb25MYXlvdXQ6IChyZWN0OiBNaXJyb3JSZWN0KSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5vblJlYWR5Q2FsbGJhY2sgPSBvblJlYWR5O1xuICAgIHRoaXMub25MYXlvdXRDYWxsYmFjayA9IG9uTGF5b3V0O1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dvcmtzaG9wX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy93b3Jrc2hvcF9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ293bF9ndWlkZScsICdhc3NldHMvc3ByaXRlcy9vd2xfZ3VpZGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGFtcF9iYWRnZScsICdhc3NldHMvc3ByaXRlcy9zdGFtcF9iYWRnZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dvbGRlbl9zdGFtcCcsICdhc3NldHMvc3ByaXRlcy9nb2xkZW5fc3RhbXAucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBzdGF0ZSBjbGVhbmx5XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLnNoYWtlVGltZXIgPSAwO1xuICAgIHRoaXMuc3BhcmtsZXMgPSBbXTtcbiAgICB0aGlzLm1vdGVzID0gW107XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSh3ICogMC41LCBoICogMC41LCAnd29ya3Nob3BfYmcnKS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLnZpZ25ldHRlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcbiAgICB0aGlzLm1vdGVzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcblxuICAgIC8vIE1pcnJvciBpbnRlcmlvciBtYXNrICsgbGl0ZXJhbC9maWd1cmF0aXZlIGNhcnRvb24gbGF5ZXJzXG4gICAgdGhpcy5taXJyb3JNYXNrR2Z4ID0gdGhpcy5tYWtlLmdyYXBoaWNzKHt9KTtcbiAgICBjb25zdCBtYXNrID0gdGhpcy5taXJyb3JNYXNrR2Z4LmNyZWF0ZUdlb21ldHJ5TWFzaygpO1xuXG4gICAgdGhpcy5saXRlcmFsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLmxpdGVyYWxHZnguc2V0TWFzayhtYXNrKTtcblxuICAgIHRoaXMuZmlndXJhdGl2ZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5maWd1cmF0aXZlR2Z4LnNldE1hc2sobWFzayk7XG5cbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmZ4R2Z4LnNldE1hc2sobWFzayk7XG5cbiAgICAvLyBPcm5hdGUgd29vZGVuICYgYnJhc3MgZnJhbWUgZHJhd24gYWJvdmUgdGhlIGdsYXNzIGludGVyaW9yXG4gICAgdGhpcy5mcmFtZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyBDb2xsZWN0b3Igc3RhbXAgaW5zaWRlIHRoZSBib3R0b20tcmlnaHQgY29ybmVyIG9mIHRoZSBtaXJyb3IgZ2xhc3NcbiAgICB0aGlzLnN0YW1wU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnc3RhbXBfYmFkZ2UnKVxuICAgICAgLnNldERlcHRoKDkpXG4gICAgICAuc2V0QWxwaGEoMClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgLy8gRnJpZW5kbHkgT3dsIHBlcmNoZWQgb24gdGhlIHRvcC1yaWdodCBjb3JuZXIgb2YgdGhlIG1pcnJvciBmcmFtZVxuICAgIHRoaXMub3dsU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnb3dsX2d1aWRlJylcbiAgICAgIC5zZXREZXB0aCgxMClcbiAgICAgIC5zZXRBbHBoYSgwKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuODgpO1xuXG4gICAgLy8gU2VlZCBhbWJpZW50IHdvcmtzaG9wIGR1c3QgbW90ZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCkgKiB3LFxuICAgICAgICB5OiBNYXRoLnJhbmRvbSgpICogaCxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LFxuICAgICAgICB2eTogLTYgLSBNYXRoLnJhbmRvbSgpICogMTQsXG4gICAgICAgIHJhZGl1czogMS41ICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICAgICAgYWxwaGE6IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgY29sb3I6IE1hdGgucmFuZG9tKCkgPiAwLjM1ID8gMHhmZmQ4OGEgOiAweDZjZTVkOCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuYXBwbHlMYXlvdXQodywgaCk7XG5cbiAgICB0aGlzLmJvdW5kUmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5hcHBseUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuYm91bmRSZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYm91bmRSZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMuYm91bmRSZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5vblJlYWR5Q2FsbGJhY2s/LigpO1xuICB9XG5cbiAgcHVibGljIGdldE1pcnJvclJlY3QoKTogTWlycm9yUmVjdCB7XG4gICAgcmV0dXJuIHRoaXMubWlycm9yUmVjdDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRJZGlvbShpZGlvbUlkOiBzdHJpbmcsIGFscmVhZHlTb2x2ZWQ6IGJvb2xlYW4sIGlzR29sZGVuID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRJZGlvbUlkID0gaWRpb21JZDtcbiAgICB0aGlzLm1pcnJvck1vZGUgPSBhbHJlYWR5U29sdmVkID8gJ2ZpZ3VyYXRpdmUnIDogJ2xpdGVyYWwnO1xuICAgIHRoaXMubW9ycGhQcm9ncmVzcyA9IGFscmVhZHlTb2x2ZWQgPyAxIDogMDtcbiAgICB0aGlzLnN0YW1wVmlzaWJsZSA9IGFscmVhZHlTb2x2ZWQ7XG4gICAgdGhpcy5zdGFtcElzR29sZGVuID0gaXNHb2xkZW47XG4gICAgdGhpcy5zdGFtcFNjYWxlQW5pbSA9IGFscmVhZHlTb2x2ZWQgPyAxIDogMDtcbiAgICB0aGlzLm93bFZpc2libGUgPSBmYWxzZTtcbiAgICB0aGlzLm93bFRhcmdldEFscGhhID0gMDtcbiAgICB0aGlzLm93bFBvcFByb2dyZXNzID0gMDtcbiAgICB0aGlzLnNwYXJrbGVzID0gW107XG4gICAgdGhpcy5zeW5jU3RhbXBUZXh0dXJlKCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlck1vcnBoKGlzR29sZGVuQm9udXM6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm1pcnJvck1vZGUgPSAnbW9ycGhpbmcnO1xuICAgIHRoaXMubW9ycGhQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5zdGFtcFZpc2libGUgPSB0cnVlO1xuICAgIHRoaXMuc3RhbXBJc0dvbGRlbiA9IGlzR29sZGVuQm9udXM7XG4gICAgdGhpcy5zdGFtcFNjYWxlQW5pbSA9IDA7XG4gICAgdGhpcy5zeW5jU3RhbXBUZXh0dXJlKCk7XG4gICAgdGhpcy5zcGF3bk1vcnBoU3BhcmtsZXMoNDIsIGlzR29sZGVuQm9udXMpO1xuICB9XG5cbiAgcHVibGljIHJlcGxheU1vcnBoKCk6IHZvaWQge1xuICAgIHRoaXMubWlycm9yTW9kZSA9ICdtb3JwaGluZyc7XG4gICAgdGhpcy5tb3JwaFByb2dyZXNzID0gMDtcbiAgICB0aGlzLnNwYXduTW9ycGhTcGFya2xlcygzMCwgdGhpcy5zdGFtcElzR29sZGVuKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyV3JvbmdTaGFrZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNoYWtlVGltZXIgPSAwLjQyO1xuICAgIHRoaXMuc2hvd093bCgpO1xuICB9XG5cbiAgcHVibGljIHNob3dPd2woKTogdm9pZCB7XG4gICAgdGhpcy5vd2xWaXNpYmxlID0gdHJ1ZTtcbiAgICB0aGlzLm93bFRhcmdldEFscGhhID0gMTtcbiAgICB0aGlzLm93bFBvcFByb2dyZXNzID0gMC4wMTtcbiAgfVxuXG4gIHB1YmxpYyBoaWRlT3dsKCk6IHZvaWQge1xuICAgIHRoaXMub3dsVmlzaWJsZSA9IGZhbHNlO1xuICAgIHRoaXMub3dsVGFyZ2V0QWxwaGEgPSAwO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU3RhbXBUZXh0dXJlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zdGFtcFNwcml0ZSkgcmV0dXJuO1xuICAgIHRoaXMuc3RhbXBTcHJpdGUuc2V0VGV4dHVyZSh0aGlzLnN0YW1wSXNHb2xkZW4gPyAnZ29sZGVuX3N0YW1wJyA6ICdzdGFtcF9iYWRnZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bk1vcnBoU3BhcmtsZXMoY291bnQ6IG51bWJlciwgZ29sZGVuOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0aGlzLm1pcnJvclJlY3QueCArIHRoaXMubWlycm9yUmVjdC53aWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMubWlycm9yUmVjdC55ICsgdGhpcy5taXJyb3JSZWN0LmhlaWdodCAqIDAuNTtcbiAgICBjb25zdCBwYWxldHRlID0gZ29sZGVuXG4gICAgICA/IFsweGZmZDE2NiwgMHhmZmYzYjAsIDB4NmNlNWQ4LCAweGZiYmYyNF1cbiAgICAgIDogWzB4NmNlNWQ4LCAweGZmZDE2NiwgMHhmZmZmZmYsIDB4ZmY5ZjY4XTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgTWF0aC5yYW5kb20oKSAqIDAuMztcbiAgICAgIGNvbnN0IHNwZWVkID0gNTAgKyBNYXRoLnJhbmRvbSgpICogMTkwO1xuICAgICAgdGhpcy5zcGFya2xlcy5wdXNoKHtcbiAgICAgICAgeDogY3ggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiB0aGlzLm1pcnJvclJlY3Qud2lkdGggKiAwLjQ1LFxuICAgICAgICB5OiBjeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHRoaXMubWlycm9yUmVjdC5oZWlnaHQgKiAwLjQ1LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgc2l6ZTogNCArIE1hdGgucmFuZG9tKCkgKiA3LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjY1ICsgTWF0aC5yYW5kb20oKSAqIDAuNjUsXG4gICAgICAgIGNvbG9yOiBwYWxldHRlW2kgJSBwYWxldHRlLmxlbmd0aF0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnSW1hZ2UpIHJldHVybjtcblxuICAgIC8vIENvdmVyLWZpdCB3b3Jrc2hvcCBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gU3VidGxlIHdhcm0gdmlnbmV0dGUgc28gbWlycm9yICYgc3Rvcnlib29rIGNhcmQgcG9wXG4gICAgdGhpcy52aWduZXR0ZUdmeC5jbGVhcigpO1xuICAgIHRoaXMudmlnbmV0dGVHZnguZmlsbFN0eWxlKDB4MTQwYjA2LCAwLjQyKTtcbiAgICB0aGlzLnZpZ25ldHRlR2Z4LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgY29uc3QgaXNDb21wYWN0ID0gdyA8IDkwMCB8fCBoIDwgNDgwO1xuICAgIGNvbnN0IHRvcFNhZmUgPSBpc0NvbXBhY3QgPyA1OCA6IDc4O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBpc0NvbXBhY3QgPyAxNiA6IDI2O1xuICAgIGNvbnN0IHNpZGVTYWZlID0gaXNDb21wYWN0ID8gMTYgOiAyODtcbiAgICBjb25zdCBsZWZ0UGFuZVdpZHRoID0gTWF0aC5mbG9vcih3ICogKGlzQ29tcGFjdCA/IDAuNDUgOiAwLjQ3KSk7XG5cbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyMDAsIGxlZnRQYW5lV2lkdGggLSBzaWRlU2FmZSAqIDEuNik7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTgwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUpO1xuICAgIGNvbnN0IG1pcnJvclcgPSBNYXRoLm1pbihhdmFpbFcsIGlzQ29tcGFjdCA/IDQyMCA6IDU2MCk7XG4gICAgY29uc3QgbWlycm9ySCA9IE1hdGgubWluKGF2YWlsSCwgbWlycm9yVyAqIDEuMDIpO1xuXG4gICAgY29uc3QgbXggPSBNYXRoLnJvdW5kKHNpZGVTYWZlICsgKGF2YWlsVyAtIG1pcnJvclcpICogMC41KTtcbiAgICBjb25zdCBteSA9IE1hdGgucm91bmQodG9wU2FmZSArIChhdmFpbEggLSBtaXJyb3JIKSAqIDAuNSk7XG5cbiAgICB0aGlzLm1pcnJvclJlY3QgPSB7IHg6IG14LCB5OiBteSwgd2lkdGg6IG1pcnJvclcsIGhlaWdodDogbWlycm9ySCwgaXNDb21wYWN0IH07XG5cbiAgICB0aGlzLmRyYXdNaXJyb3JGcmFtZSgpO1xuICAgIHRoaXMub25MYXlvdXRDYWxsYmFjaz8uKHRoaXMubWlycm9yUmVjdCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNaXJyb3JGcmFtZSgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHgsIHksIHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMubWlycm9yUmVjdDtcbiAgICBjb25zdCBwYWQgPSBNYXRoLm1heCgxMCwgTWF0aC5yb3VuZChNYXRoLm1pbih3aWR0aCwgaGVpZ2h0KSAqIDAuMDM2KSk7XG4gICAgY29uc3QgaW5uZXJYID0geCArIHBhZDtcbiAgICBjb25zdCBpbm5lclkgPSB5ICsgcGFkO1xuICAgIGNvbnN0IGlubmVyVyA9IHdpZHRoIC0gcGFkICogMjtcbiAgICBjb25zdCBpbm5lckggPSBoZWlnaHQgLSBwYWQgKiAyO1xuICAgIGNvbnN0IHJhZGl1cyA9IE1hdGgubWF4KDE2LCBNYXRoLnJvdW5kKHBhZCAqIDEuNCkpO1xuXG4gICAgLy8gVXBkYXRlIG1hc2sgZ2VvbWV0cnlcbiAgICB0aGlzLm1pcnJvck1hc2tHZnguY2xlYXIoKTtcbiAgICB0aGlzLm1pcnJvck1hc2tHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICB0aGlzLm1pcnJvck1hc2tHZnguZmlsbFJvdW5kZWRSZWN0KGlubmVyWCwgaW5uZXJZLCBpbm5lclcsIGlubmVySCwgcmFkaXVzIC0gNCk7XG5cbiAgICAvLyBEcmF3IG9ybmF0ZSBjYXJ2ZWQgbWFob2dhbnkgJiBhbnRpcXVlIGJyYXNzIG1pcnJvciBmcmFtZVxuICAgIHRoaXMuZnJhbWVHZnguY2xlYXIoKTtcblxuICAgIC8vIFNvZnQgb3V0ZXIgbWFnaWNhbCBnbG93XG4gICAgdGhpcy5mcmFtZUdmeC5saW5lU3R5bGUoMTAsIDB4NmNlNWQ4LCAwLjE0KTtcbiAgICB0aGlzLmZyYW1lR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHggLSA0LCB5IC0gNCwgd2lkdGggKyA4LCBoZWlnaHQgKyA4LCByYWRpdXMgKyA2KTtcblxuICAgIC8vIE91dGVyIG1haG9nYW55IG1vbGRpbmdcbiAgICB0aGlzLmZyYW1lR2Z4LmxpbmVTdHlsZShwYWQgKiAxLjM1LCAweDRiMjgxNiwgMSk7XG4gICAgdGhpcy5mcmFtZUdmeC5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIHggKyBwYWQgKiAwLjUsXG4gICAgICB5ICsgcGFkICogMC41LFxuICAgICAgd2lkdGggLSBwYWQsXG4gICAgICBoZWlnaHQgLSBwYWQsXG4gICAgICByYWRpdXMsXG4gICAgKTtcblxuICAgIC8vIElubmVyIGFudGlxdWUgZ29sZCBmaWxpZ3JlZSByaW1cbiAgICB0aGlzLmZyYW1lR2Z4LmxpbmVTdHlsZSgzLjUsIDB4ZTJiMzVhLCAwLjk1KTtcbiAgICB0aGlzLmZyYW1lR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGlubmVyWCAtIDIsIGlubmVyWSAtIDIsIGlubmVyVyArIDQsIGlubmVySCArIDQsIHJhZGl1cyAtIDMpO1xuICAgIHRoaXMuZnJhbWVHZngubGluZVN0eWxlKDIsIDB4MmExNDA5LCAwLjg1KTtcbiAgICB0aGlzLmZyYW1lR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHgsIHksIHdpZHRoLCBoZWlnaHQsIHJhZGl1cyArIDIpO1xuXG4gICAgLy8gRGVjb3JhdGl2ZSBicmFzcyBjb3JuZXIgcml2ZXRzXG4gICAgY29uc3QgY29ybmVycyA9IFtcbiAgICAgIFt4ICsgcGFkICogMC42LCB5ICsgcGFkICogMC42XSxcbiAgICAgIFt4ICsgd2lkdGggLSBwYWQgKiAwLjYsIHkgKyBwYWQgKiAwLjZdLFxuICAgICAgW3ggKyBwYWQgKiAwLjYsIHkgKyBoZWlnaHQgLSBwYWQgKiAwLjZdLFxuICAgICAgW3ggKyB3aWR0aCAtIHBhZCAqIDAuNiwgeSArIGhlaWdodCAtIHBhZCAqIDAuNl0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtjeCwgY3ldIG9mIGNvcm5lcnMpIHtcbiAgICAgIHRoaXMuZnJhbWVHZnguZmlsbFN0eWxlKDB4ZjVjZDc5LCAxKTtcbiAgICAgIHRoaXMuZnJhbWVHZnguZmlsbENpcmNsZShjeCwgY3ksIE1hdGgubWF4KDQsIHBhZCAqIDAuMzQpKTtcbiAgICAgIHRoaXMuZnJhbWVHZngubGluZVN0eWxlKDIsIDB4NWMzNjE0LCAxKTtcbiAgICAgIHRoaXMuZnJhbWVHZnguc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgTWF0aC5tYXgoNCwgcGFkICogMC4zNCkpO1xuICAgIH1cblxuICAgIC8vIFN1YnRsZSBnbGFzcyBkaWFnb25hbCByZWZsZWN0aW9uIGhpZ2hsaWdodFxuICAgIHRoaXMuZnJhbWVHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjA4KTtcbiAgICB0aGlzLmZyYW1lR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuZnJhbWVHZngubW92ZVRvKGlubmVyWCArIGlubmVyVyAqIDAuMDgsIGlubmVyWSArIDQpO1xuICAgIHRoaXMuZnJhbWVHZngubGluZVRvKGlubmVyWCArIGlubmVyVyAqIDAuMzIsIGlubmVyWSArIDQpO1xuICAgIHRoaXMuZnJhbWVHZngubGluZVRvKGlubmVyWCArIGlubmVyVyAqIDAuMDYsIGlubmVyWSArIGlubmVySCAqIDAuMzYpO1xuICAgIHRoaXMuZnJhbWVHZngubGluZVRvKGlubmVyWCArIDQsIGlubmVyWSArIGlubmVySCAqIDAuMTgpO1xuICAgIHRoaXMuZnJhbWVHZnguY2xvc2VQYXRoKCk7XG4gICAgdGhpcy5mcmFtZUdmeC5maWxsUGF0aCgpO1xuXG4gICAgLy8gUG9zaXRpb24gc3RhbXAgYmFkZ2UgaW5zaWRlIGJvdHRvbS1yaWdodCBvZiBtaXJyb3JcbiAgICBjb25zdCBzdGFtcFNpemUgPSBNYXRoLm1heCg1OCwgTWF0aC5taW4oMTA0LCBNYXRoLnJvdW5kKHdpZHRoICogMC4yKSkpO1xuICAgIHRoaXMuc3RhbXBTcHJpdGUuc2V0UG9zaXRpb24oXG4gICAgICBpbm5lclggKyBpbm5lclcgLSBzdGFtcFNpemUgKiAwLjYyLFxuICAgICAgaW5uZXJZICsgaW5uZXJIIC0gc3RhbXBTaXplICogMC42MixcbiAgICApO1xuICAgIHRoaXMuc3RhbXBTcHJpdGUuc2V0RGF0YSgnYmFzZVNjYWxlJywgc3RhbXBTaXplIC8gMjU2KTtcblxuICAgIC8vIFBvc2l0aW9uIGZyaWVuZGx5IG93bCBwZXJjaGVkIG9uIHRvcC1yaWdodCBjb3JuZXIgb2YgdGhlIG1pcnJvciBmcmFtZSAoY2xlYXIgb2YgdG9wIEhVRClcbiAgICBjb25zdCBvd2xIID0gTWF0aC5tYXgoNzYsIE1hdGgubWluKDEzMiwgTWF0aC5yb3VuZChoZWlnaHQgKiAwLjI3KSkpO1xuICAgIHRoaXMub3dsU3ByaXRlLnNldFBvc2l0aW9uKHggKyB3aWR0aCAtIHBhZCAqIDEuNDUsIHkgKyBwYWQgKiAzLjEpO1xuICAgIHRoaXMub3dsU3ByaXRlLnNldERhdGEoJ2Jhc2VTY2FsZScsIG93bEggLyA1MTIpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBVcGRhdGUgYW1iaWVudCB3b3Jrc2hvcCBkdXN0IG1vdGVzXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIHRoaXMubW90ZXNHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgbS54ICs9IG0udnggKiBkdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogZHQ7XG4gICAgICBpZiAobS55IDwgLTEwKSB7XG4gICAgICAgIG0ueSA9IGggKyAxMDtcbiAgICAgICAgbS54ID0gTWF0aC5yYW5kb20oKSAqIHc7XG4gICAgICB9XG4gICAgICBpZiAobS54IDwgLTEwKSBtLnggPSB3ICsgMTA7XG4gICAgICBpZiAobS54ID4gdyArIDEwKSBtLnggPSAtMTA7XG4gICAgICBjb25zdCB0d2lua2xlID0gMC42ICsgMC40ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi41ICsgbS5waGFzZSk7XG4gICAgICB0aGlzLm1vdGVzR2Z4LmZpbGxTdHlsZShtLmNvbG9yLCBtLmFscGhhICogdHdpbmtsZSk7XG4gICAgICB0aGlzLm1vdGVzR2Z4LmZpbGxDaXJjbGUobS54LCBtLnksIG0ucmFkaXVzKTtcbiAgICB9XG5cbiAgICAvLyBXcm9uZy1ndWVzcyBnZW50bGUgbWlycm9yIHdvYmJsZVxuICAgIGxldCBzaGFrZU9mZnNldFggPSAwO1xuICAgIGlmICh0aGlzLnNoYWtlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnNoYWtlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLnNoYWtlVGltZXIgLSBkdCk7XG4gICAgICBzaGFrZU9mZnNldFggPSBNYXRoLnNpbih0aGlzLnNoYWtlVGltZXIgKiA0NCkgKiA3ICogKHRoaXMuc2hha2VUaW1lciAvIDAuNDIpO1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2UgbW9ycGggdHJhbnNpdGlvblxuICAgIGlmICh0aGlzLm1pcnJvck1vZGUgPT09ICdtb3JwaGluZycpIHtcbiAgICAgIHRoaXMubW9ycGhQcm9ncmVzcyA9IE1hdGgubWluKDEsIHRoaXMubW9ycGhQcm9ncmVzcyArIGR0ICogMS4zNSk7XG4gICAgICBpZiAodGhpcy5tb3JwaFByb2dyZXNzID49IDEpIHtcbiAgICAgICAgdGhpcy5taXJyb3JNb2RlID0gJ2ZpZ3VyYXRpdmUnO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uICYgc2NhbGUgY2FydG9vbiBncmFwaGljcyBzdHJpY3RseSBpbnNpZGUgdGhlIG1pcnJvciBpbm5lciBnbGFzc1xuICAgIGNvbnN0IHsgeCwgeSwgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5taXJyb3JSZWN0O1xuICAgIGNvbnN0IHBhZCA9IE1hdGgubWF4KDEwLCBNYXRoLnJvdW5kKE1hdGgubWluKHdpZHRoLCBoZWlnaHQpICogMC4wMzYpKTtcbiAgICBjb25zdCBpbm5lclcgPSBNYXRoLm1heCgxMjAsIHdpZHRoIC0gcGFkICogMik7XG4gICAgY29uc3QgaW5uZXJIID0gTWF0aC5tYXgoMTIwLCBoZWlnaHQgLSBwYWQgKiAyKTtcbiAgICBjb25zdCBjeCA9IHggKyB3aWR0aCAqIDAuNSArIHNoYWtlT2Zmc2V0WDtcbiAgICBjb25zdCBjeSA9IHkgKyBoZWlnaHQgKiAwLjU7XG4gICAgY29uc3QgY2FydG9vblNjYWxlID0gTWF0aC5taW4oaW5uZXJXIC8gMzcwLCBpbm5lckggLyAzMzApO1xuICAgIGNvbnN0IGhhbGZXID0gKGlubmVyVyAqIDAuNSkgLyBjYXJ0b29uU2NhbGU7XG4gICAgY29uc3QgaGFsZkggPSAoaW5uZXJIICogMC41KSAvIGNhcnRvb25TY2FsZTtcblxuICAgIC8vIERyYXcgTGl0ZXJhbCBDYXJ0b29uXG4gICAgaWYgKHRoaXMubW9ycGhQcm9ncmVzcyA8IDAuOTkpIHtcbiAgICAgIHRoaXMubGl0ZXJhbEdmeC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5saXRlcmFsR2Z4LnNldFBvc2l0aW9uKGN4LCBjeSk7XG4gICAgICB0aGlzLmxpdGVyYWxHZnguc2V0U2NhbGUoY2FydG9vblNjYWxlKTtcbiAgICAgIHRoaXMubGl0ZXJhbEdmeC5zZXRBbHBoYSgxIC0gdGhpcy5tb3JwaFByb2dyZXNzKTtcbiAgICAgIGRyYXdJZGlvbUNhcnRvb24odGhpcy5saXRlcmFsR2Z4LCB0aGlzLmN1cnJlbnRJZGlvbUlkLCAnbGl0ZXJhbCcsIHRoaXMuZWxhcHNlZCwgaGFsZlcsIGhhbGZIKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5saXRlcmFsR2Z4LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIERyYXcgRmlndXJhdGl2ZSBSZWFsLUxpZmUgU2NlbmVcbiAgICBpZiAodGhpcy5tb3JwaFByb2dyZXNzID4gMC4wMSkge1xuICAgICAgdGhpcy5maWd1cmF0aXZlR2Z4LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmZpZ3VyYXRpdmVHZnguc2V0UG9zaXRpb24oY3gsIGN5KTtcbiAgICAgIHRoaXMuZmlndXJhdGl2ZUdmeC5zZXRTY2FsZShjYXJ0b29uU2NhbGUpO1xuICAgICAgdGhpcy5maWd1cmF0aXZlR2Z4LnNldEFscGhhKHRoaXMubW9ycGhQcm9ncmVzcyk7XG4gICAgICBkcmF3SWRpb21DYXJ0b29uKFxuICAgICAgICB0aGlzLmZpZ3VyYXRpdmVHZngsXG4gICAgICAgIHRoaXMuY3VycmVudElkaW9tSWQsXG4gICAgICAgICdmaWd1cmF0aXZlJyxcbiAgICAgICAgdGhpcy5lbGFwc2VkLFxuICAgICAgICBoYWxmVyxcbiAgICAgICAgaGFsZkgsXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZpZ3VyYXRpdmVHZnguc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gUmVuZGVyIHN3aXJsaW5nIG1hZ2ljYWwgbW9ycGggcHJpc20gKyBzcGFya2xlc1xuICAgIHRoaXMuZnhHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5taXJyb3JNb2RlID09PSAnbW9ycGhpbmcnKSB7XG4gICAgICBjb25zdCBnbG93QWxwaGEgPSBNYXRoLnNpbih0aGlzLm1vcnBoUHJvZ3Jlc3MgKiBNYXRoLlBJKSAqIDAuNTU7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweDZjZTVkOCwgZ2xvd0FscGhhKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShjeCwgY3ksIE1hdGgubWF4KHdpZHRoLCBoZWlnaHQpICogKDAuMiArIHRoaXMubW9ycGhQcm9ncmVzcyAqIDAuNTUpKTtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDUsIDB4ZmZkMTY2LCBnbG93QWxwaGEgKiAxLjQpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VDaXJjbGUoY3gsIGN5LCBNYXRoLm1heCh3aWR0aCwgaGVpZ2h0KSAqICgwLjEgKyB0aGlzLm1vcnBoUHJvZ3Jlc3MgKiAwLjUyKSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5zcGFya2xlc1tpXTtcbiAgICAgIHNwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAoc3AubGlmZSA+PSBzcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3BhcmtsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHNwLnggKz0gc3AudnggKiBkdDtcbiAgICAgIHNwLnkgKz0gc3AudnkgKiBkdDtcbiAgICAgIHNwLnZ4ICo9IDAuOTY7XG4gICAgICBzcC52eSAqPSAwLjk2O1xuICAgICAgY29uc3QgYSA9IDEgLSBzcC5saWZlIC8gc3AubWF4TGlmZTtcbiAgICAgIGNvbnN0IHIgPSBzcC5zaXplICogKDAuNiArIDAuNCAqIE1hdGguc2luKHNwLmxpZmUgKiAxNikpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUoc3AuY29sb3IsIGEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsVHJpYW5nbGUoc3AueCwgc3AueSAtIHIsIHNwLnggKyByICogMC40NSwgc3AueSwgc3AueCwgc3AueSArIHIpO1xuICAgICAgdGhpcy5meEdmeC5maWxsVHJpYW5nbGUoc3AueCwgc3AueSAtIHIsIHNwLnggLSByICogMC40NSwgc3AueSwgc3AueCwgc3AueSArIHIpO1xuICAgICAgdGhpcy5meEdmeC5maWxsVHJpYW5nbGUoc3AueCAtIHIsIHNwLnksIHNwLngsIHNwLnkgLSByICogMC40NSwgc3AueCArIHIsIHNwLnkpO1xuICAgICAgdGhpcy5meEdmeC5maWxsVHJpYW5nbGUoc3AueCAtIHIsIHNwLnksIHNwLngsIHNwLnkgKyByICogMC40NSwgc3AueCArIHIsIHNwLnkpO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGUgQ29sbGVjdG9yIFN0YW1wIHNsYW1cbiAgICBjb25zdCBiYXNlU3RhbXBTY2FsZSA9ICh0aGlzLnN0YW1wU3ByaXRlLmdldERhdGEoJ2Jhc2VTY2FsZScpIGFzIG51bWJlcikgfHwgMC4zNTtcbiAgICBpZiAodGhpcy5zdGFtcFZpc2libGUgJiYgdGhpcy5tb3JwaFByb2dyZXNzID4gMC42NSkge1xuICAgICAgdGhpcy5zdGFtcFNjYWxlQW5pbSA9IE1hdGgubWluKDEsIHRoaXMuc3RhbXBTY2FsZUFuaW0gKyBkdCAqIDMuOCk7XG4gICAgICBjb25zdCBlYXNlT3V0QmFjayA9IDEgKyAwLjI1ICogTWF0aC5zaW4odGhpcy5zdGFtcFNjYWxlQW5pbSAqIE1hdGguUEkpO1xuICAgICAgY29uc3Qgc2NhbGUgPSBiYXNlU3RhbXBTY2FsZSAqICgwLjMgKyAwLjcgKiB0aGlzLnN0YW1wU2NhbGVBbmltKSAqIGVhc2VPdXRCYWNrO1xuICAgICAgdGhpcy5zdGFtcFNwcml0ZS5zZXRBbHBoYShNYXRoLm1pbigxLCB0aGlzLnN0YW1wU2NhbGVBbmltICogMS40KSk7XG4gICAgICB0aGlzLnN0YW1wU3ByaXRlLnNldFNjYWxlKHNjYWxlKTtcbiAgICAgIHRoaXMuc3RhbXBTcHJpdGUuc2V0Um90YXRpb24oLTAuMTQgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyKSAqIDAuMDMpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YW1wU3ByaXRlLnNldEFscGhhKDApO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGUgRnJpZW5kbHkgT3dsIHBlcmNoZWQgb24gbWlycm9yIGZyYW1lXG4gICAgY29uc3QgYmFzZU93bFNjYWxlID0gKHRoaXMub3dsU3ByaXRlLmdldERhdGEoJ2Jhc2VTY2FsZScpIGFzIG51bWJlcikgfHwgMC4yNjtcbiAgICBjb25zdCBjdXJyZW50QWxwaGEgPSB0aGlzLm93bFNwcml0ZS5hbHBoYTtcbiAgICBjb25zdCBuZXh0QWxwaGEgPSBQaGFzZXIuTWF0aC5MaW5lYXIoY3VycmVudEFscGhhLCB0aGlzLm93bFRhcmdldEFscGhhLCBNYXRoLm1pbigxLCBkdCAqIDgpKTtcbiAgICB0aGlzLm93bFNwcml0ZS5zZXRBbHBoYShuZXh0QWxwaGEpO1xuICAgIGlmIChuZXh0QWxwaGEgPiAwLjAyKSB7XG4gICAgICB0aGlzLm93bFBvcFByb2dyZXNzID0gTWF0aC5taW4oMSwgdGhpcy5vd2xQb3BQcm9ncmVzcyArIGR0ICogNC41KTtcbiAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDQuMikgKiAwLjAzNTtcbiAgICAgIGNvbnN0IGJvdW5jZSA9IDAuODUgKyAwLjE1ICogTWF0aC5zaW4odGhpcy5vd2xQb3BQcm9ncmVzcyAqIE1hdGguUEkgKiAwLjUpO1xuICAgICAgdGhpcy5vd2xTcHJpdGUuc2V0U2NhbGUoYmFzZU93bFNjYWxlICogYm91bmNlKTtcbiAgICAgIHRoaXMub3dsU3ByaXRlLnNldFJvdGF0aW9uKGJvYik7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmNvbnN0IElOSyA9IDB4MmIxYjEyO1xuXG5mdW5jdGlvbiBkcmF3U3RhcihcbiAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICBjeDogbnVtYmVyLFxuICBjeTogbnVtYmVyLFxuICBvdXRlclI6IG51bWJlcixcbiAgaW5uZXJSOiBudW1iZXIsXG4gIHBvaW50czogbnVtYmVyLFxuICBjb2xvcjogbnVtYmVyLFxuICBhbHBoYSA9IDEsXG4pOiB2b2lkIHtcbiAgZy5maWxsU3R5bGUoY29sb3IsIGFscGhhKTtcbiAgZy5iZWdpblBhdGgoKTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBwb2ludHMgKiAyOyBpKyspIHtcbiAgICBjb25zdCByID0gaSAlIDIgPT09IDAgPyBvdXRlclIgOiBpbm5lclI7XG4gICAgY29uc3QgYW5nbGUgPSAoaSAqIE1hdGguUEkpIC8gcG9pbnRzIC0gTWF0aC5QSSAvIDI7XG4gICAgY29uc3QgcHggPSBjeCArIE1hdGguY29zKGFuZ2xlKSAqIHI7XG4gICAgY29uc3QgcHkgPSBjeSArIE1hdGguc2luKGFuZ2xlKSAqIHI7XG4gICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHB4LCBweSk7XG4gICAgZWxzZSBnLmxpbmVUbyhweCwgcHkpO1xuICB9XG4gIGcuY2xvc2VQYXRoKCk7XG4gIGcuZmlsbFBhdGgoKTtcbn1cblxuZnVuY3Rpb24gZHJhd0NoYXJhY3RlckhlYWQoXG4gIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgeDogbnVtYmVyLFxuICB5OiBudW1iZXIsXG4gIHI6IG51bWJlcixcbiAgc2tpbjogbnVtYmVyLFxuICBoYWlyOiBudW1iZXIsXG4gIGV4cHJlc3Npb246ICdzdXJwcmlzZWQnIHwgJ2hhcHB5JyB8ICdzbGVlcHknIHwgJ3Byb3VkJyB8ICduZXJ2b3VzJyxcbik6IHZvaWQge1xuICAvLyBIYWlyIGJhY2tcbiAgZy5maWxsU3R5bGUoaGFpciwgMSk7XG4gIGcuZmlsbENpcmNsZSh4LCB5IC0gciAqIDAuMTQsIHIgKiAxLjA4KTtcbiAgLy8gRmFjZVxuICBnLmZpbGxTdHlsZShza2luLCAxKTtcbiAgZy5saW5lU3R5bGUoMywgSU5LLCAxKTtcbiAgZy5maWxsQ2lyY2xlKHgsIHksIHIpO1xuICBnLnN0cm9rZUNpcmNsZSh4LCB5LCByKTtcbiAgLy8gSGFpciBiYW5nc1xuICBnLmZpbGxTdHlsZShoYWlyLCAxKTtcbiAgZy5maWxsRWxsaXBzZSh4LCB5IC0gciAqIDAuNzgsIHIgKiAxLjc1LCByICogMC42OCk7XG4gIC8vIENoZWVrc1xuICBnLmZpbGxTdHlsZSgweGYyOGI4MiwgMC40NSk7XG4gIGcuZmlsbENpcmNsZSh4IC0gciAqIDAuNTIsIHkgKyByICogMC4yMiwgciAqIDAuMTgpO1xuICBnLmZpbGxDaXJjbGUoeCArIHIgKiAwLjUyLCB5ICsgciAqIDAuMjIsIHIgKiAwLjE4KTtcblxuICAvLyBFeWVzXG4gIGcuZmlsbFN0eWxlKElOSywgMSk7XG4gIGlmIChleHByZXNzaW9uID09PSAnc2xlZXB5Jykge1xuICAgIGcubGluZVN0eWxlKDMsIElOSywgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyh4IC0gciAqIDAuNDIsIHkgLSByICogMC4wNSk7XG4gICAgZy5saW5lVG8oeCAtIHIgKiAwLjE1LCB5IC0gciAqIDAuMDUpO1xuICAgIGcubW92ZVRvKHggKyByICogMC4xNSwgeSAtIHIgKiAwLjA1KTtcbiAgICBnLmxpbmVUbyh4ICsgciAqIDAuNDIsIHkgLSByICogMC4wNSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgZXllUiA9IGV4cHJlc3Npb24gPT09ICdzdXJwcmlzZWQnID8gciAqIDAuMTYgOiByICogMC4xMjtcbiAgICBnLmZpbGxDaXJjbGUoeCAtIHIgKiAwLjMyLCB5IC0gciAqIDAuMDgsIGV5ZVIpO1xuICAgIGcuZmlsbENpcmNsZSh4ICsgciAqIDAuMzIsIHkgLSByICogMC4wOCwgZXllUik7XG4gICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgIGcuZmlsbENpcmNsZSh4IC0gciAqIDAuMzUsIHkgLSByICogMC4xMiwgZXllUiAqIDAuNDIpO1xuICAgIGcuZmlsbENpcmNsZSh4ICsgciAqIDAuMjksIHkgLSByICogMC4xMiwgZXllUiAqIDAuNDIpO1xuICB9XG5cbiAgLy8gTW91dGhcbiAgZy5saW5lU3R5bGUoMywgSU5LLCAxKTtcbiAgaWYgKGV4cHJlc3Npb24gPT09ICdzdXJwcmlzZWQnKSB7XG4gICAgZy5maWxsU3R5bGUoMHg5YjJjMmMsIDEpO1xuICAgIGcuZmlsbEVsbGlwc2UoeCwgeSArIHIgKiAwLjM4LCByICogMC4zNCwgciAqIDAuNDIpO1xuICAgIGcuc3Ryb2tlRWxsaXBzZSh4LCB5ICsgciAqIDAuMzgsIHIgKiAwLjM0LCByICogMC40Mik7XG4gIH0gZWxzZSBpZiAoZXhwcmVzc2lvbiA9PT0gJ2hhcHB5JyB8fCBleHByZXNzaW9uID09PSAncHJvdWQnKSB7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmFyYyh4LCB5ICsgciAqIDAuMiwgciAqIDAuMzIsIDAuMiwgTWF0aC5QSSAtIDAuMiwgZmFsc2UpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9IGVsc2UgaWYgKGV4cHJlc3Npb24gPT09ICduZXJ2b3VzJykge1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oeCAtIHIgKiAwLjI4LCB5ICsgciAqIDAuMzYpO1xuICAgIGcubGluZVRvKHggLSByICogMC4xLCB5ICsgciAqIDAuMjgpO1xuICAgIGcubGluZVRvKHggKyByICogMC4xLCB5ICsgciAqIDAuMzgpO1xuICAgIGcubGluZVRvKHggKyByICogMC4yOCwgeSArIHIgKiAwLjMpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9IGVsc2Uge1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoeCwgeSArIHIgKiAwLjQyLCByICogMC4xOCwgTWF0aC5QSSArIDAuMywgLTAuMywgZmFsc2UpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG59XG5cbmxldCBhY3RpdmVIYWxmVyA9IDE3NTtcbmxldCBhY3RpdmVIYWxmSCA9IDE2MDtcblxuZnVuY3Rpb24gZHJhd0JhY2tkcm9wKFxuICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gIHRvcENvbG9yOiBudW1iZXIsXG4gIGJvdHRvbUNvbG9yOiBudW1iZXIsXG4gIGZsb29yQ29sb3I6IG51bWJlcixcbiAgZmxvb3JZID0gODIsXG4gIGhhbGZXID0gYWN0aXZlSGFsZlcsXG4gIGhhbGZIID0gYWN0aXZlSGFsZkgsXG4pOiB2b2lkIHtcbiAgZy5maWxsR3JhZGllbnRTdHlsZSh0b3BDb2xvciwgdG9wQ29sb3IsIGJvdHRvbUNvbG9yLCBib3R0b21Db2xvciwgMSk7XG4gIGcuZmlsbFJlY3QoLWhhbGZXLCAtaGFsZkgsIGhhbGZXICogMiwgaGFsZkggKiAyKTtcbiAgZy5maWxsU3R5bGUoZmxvb3JDb2xvciwgMSk7XG4gIGcuZmlsbFJlY3QoLWhhbGZXLCBmbG9vclksIGhhbGZXICogMiwgTWF0aC5tYXgoMCwgaGFsZkggLSBmbG9vclkpKTtcbiAgZy5saW5lU3R5bGUoMywgSU5LLCAwLjM1KTtcbiAgZy5iZWdpblBhdGgoKTtcbiAgZy5tb3ZlVG8oLWhhbGZXLCBmbG9vclkpO1xuICBnLmxpbmVUbyhoYWxmVywgZmxvb3JZKTtcbiAgZy5zdHJva2VQYXRoKCk7XG59XG5cbi8qKlxuICogRHJhd3MgYW4gYW5pbWF0ZWQgMkQgc3Rvcnlib29rIGNhcnRvb24gaW5zaWRlIGEgbm9ybWFsaXplZCBjYW52YXNcbiAqIGNlbnRlcmVkIGF0ICgwLDApLCBmaWxsaW5nIFstaGFsZlcuLmhhbGZXXSB4IFstaGFsZkguLmhhbGZIXS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGRyYXdJZGlvbUNhcnRvb24oXG4gIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgaWRpb21JZDogc3RyaW5nLFxuICBtb2RlOiAnbGl0ZXJhbCcgfCAnZmlndXJhdGl2ZScsXG4gIHQ6IG51bWJlcixcbiAgaGFsZlcgPSAxNzUsXG4gIGhhbGZIID0gMTYwLFxuKTogdm9pZCB7XG4gIGFjdGl2ZUhhbGZXID0gaGFsZlc7XG4gIGFjdGl2ZUhhbGZIID0gaGFsZkg7XG4gIGcuY2xlYXIoKTtcblxuICBzd2l0Y2ggKGlkaW9tSWQpIHtcbiAgICBjYXNlICdzcGlsbF90aGVfYmVhbnMnOlxuICAgICAgaWYgKG1vZGUgPT09ICdsaXRlcmFsJykgZHJhd1NwaWxsQmVhbnNMaXRlcmFsKGcsIHQpO1xuICAgICAgZWxzZSBkcmF3U3BpbGxCZWFuc0ZpZ3VyYXRpdmUoZywgdCk7XG4gICAgICBicmVhaztcbiAgICBjYXNlICdicmVha19hX2xlZyc6XG4gICAgICBpZiAobW9kZSA9PT0gJ2xpdGVyYWwnKSBkcmF3QnJlYWtMZWdMaXRlcmFsKGcsIHQpO1xuICAgICAgZWxzZSBkcmF3QnJlYWtMZWdGaWd1cmF0aXZlKGcsIHQpO1xuICAgICAgYnJlYWs7XG4gICAgY2FzZSAncGllY2Vfb2ZfY2FrZSc6XG4gICAgICBpZiAobW9kZSA9PT0gJ2xpdGVyYWwnKSBkcmF3UGllY2VPZkNha2VMaXRlcmFsKGcsIHQpO1xuICAgICAgZWxzZSBkcmF3UGllY2VPZkNha2VGaWd1cmF0aXZlKGcsIHQpO1xuICAgICAgYnJlYWs7XG4gICAgY2FzZSAnY2F0X291dF9vZl9iYWcnOlxuICAgICAgaWYgKG1vZGUgPT09ICdsaXRlcmFsJykgZHJhd0NhdE91dE9mQmFnTGl0ZXJhbChnLCB0KTtcbiAgICAgIGVsc2UgZHJhd0NhdE91dE9mQmFnRmlndXJhdGl2ZShnLCB0KTtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ3VuZGVyX3RoZV93ZWF0aGVyJzpcbiAgICAgIGlmIChtb2RlID09PSAnbGl0ZXJhbCcpIGRyYXdVbmRlcldlYXRoZXJMaXRlcmFsKGcsIHQpO1xuICAgICAgZWxzZSBkcmF3VW5kZXJXZWF0aGVyRmlndXJhdGl2ZShnLCB0KTtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ2hpdF9uYWlsX29uX2hlYWQnOlxuICAgICAgaWYgKG1vZGUgPT09ICdsaXRlcmFsJykgZHJhd0hpdE5haWxMaXRlcmFsKGcsIHQpO1xuICAgICAgZWxzZSBkcmF3SGl0TmFpbEZpZ3VyYXRpdmUoZywgdCk7XG4gICAgICBicmVhaztcbiAgICBjYXNlICdhY3Rpb25zX2xvdWRlcl93b3Jkcyc6XG4gICAgICBpZiAobW9kZSA9PT0gJ2xpdGVyYWwnKSBkcmF3QWN0aW9uc0xpdGVyYWwoZywgdCk7XG4gICAgICBlbHNlIGRyYXdBY3Rpb25zRmlndXJhdGl2ZShnLCB0KTtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ2NvdW50X2NoaWNrZW5zJzpcbiAgICAgIGlmIChtb2RlID09PSAnbGl0ZXJhbCcpIGRyYXdDb3VudENoaWNrZW5zTGl0ZXJhbChnLCB0KTtcbiAgICAgIGVsc2UgZHJhd0NvdW50Q2hpY2tlbnNGaWd1cmF0aXZlKGcsIHQpO1xuICAgICAgYnJlYWs7XG4gICAgY2FzZSAncGVubnlfc2F2ZWQnOlxuICAgICAgaWYgKG1vZGUgPT09ICdsaXRlcmFsJykgZHJhd1Blbm55U2F2ZWRMaXRlcmFsKGcsIHQpO1xuICAgICAgZWxzZSBkcmF3UGVubnlTYXZlZEZpZ3VyYXRpdmUoZywgdCk7XG4gICAgICBicmVhaztcbiAgICBjYXNlICdiaXRlX3RoZV9idWxsZXQnOlxuICAgICAgaWYgKG1vZGUgPT09ICdsaXRlcmFsJykgZHJhd0JpdGVCdWxsZXRMaXRlcmFsKGcsIHQpO1xuICAgICAgZWxzZSBkcmF3Qml0ZUJ1bGxldEZpZ3VyYXRpdmUoZywgdCk7XG4gICAgICBicmVhaztcbiAgICBkZWZhdWx0OlxuICAgICAgZHJhd1NwaWxsQmVhbnNMaXRlcmFsKGcsIHQpO1xuICAgICAgYnJlYWs7XG4gIH1cbn1cblxuLyogMS4gU1BJTEwgVEhFIEJFQU5TICovXG5mdW5jdGlvbiBkcmF3U3BpbGxCZWFuc0xpdGVyYWwoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLCB0OiBudW1iZXIpOiB2b2lkIHtcbiAgZHJhd0JhY2tkcm9wKGcsIDB4ZmZmM2Q2LCAweGY3ZDlhOCwgMHhkODlmNjQsIDg2KTtcbiAgLy8gVGFibGUgZWRnZVxuICBnLmZpbGxTdHlsZSgweDllNWUzMiwgMSk7XG4gIGcubGluZVN0eWxlKDMsIElOSywgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KC0xNzAsIDUyLCAzNDAsIDI2LCA2KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMTcwLCA1MiwgMzQwLCAyNiwgNik7XG5cbiAgLy8gU3VycHJpc2VkIGNoYXJhY3RlciBvbiBsZWZ0XG4gIGNvbnN0IGJvYiA9IE1hdGguc2luKHQgKiA1KSAqIDQ7XG4gIGcuZmlsbFN0eWxlKDB4MmU4NmFiLCAxKTtcbiAgZy5maWxsUm91bmRlZFJlY3QoLTEzNSwgLTE4ICsgYm9iLCA1NiwgNzIsIDE4KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMTM1LCAtMTggKyBib2IsIDU2LCA3MiwgMTgpO1xuICBkcmF3Q2hhcmFjdGVySGVhZChnLCAtMTA3LCAtNDggKyBib2IsIDI4LCAweGY2YzU5ZiwgMHg0YTJjMWQsICdzdXJwcmlzZWQnKTtcblxuICAvLyBUaXBwZWQgZ2lhbnQgZ2xhc3MgamFyXG4gIGNvbnN0IHdvYmJsZSA9IE1hdGguc2luKHQgKiA3KSAqIDAuMDY7XG4gIGNvbnN0IGp4ID0gLTI0O1xuICBjb25zdCBqeSA9IDIwICsgTWF0aC5zaW4odCAqIDYpICogMztcbiAgZy5maWxsU3R5bGUoMHhjOGVlZjcsIDAuODUpO1xuICBnLmxpbmVTdHlsZSgzLCBJTkssIDEpO1xuICBnLmZpbGxSb3VuZGVkUmVjdChqeCAtIDM4LCBqeSAtIDM0LCA4NCwgNjIsIDE2KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdChqeCAtIDM4LCBqeSAtIDM0LCA4NCwgNjIsIDE2KTtcbiAgLy8gSmFyIHJpbVxuICBnLmZpbGxTdHlsZSgweDliZDdlNiwgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KGp4ICsgMzYsIGp5IC0gMjYsIDE2LCA0NiwgNik7XG4gIGcuc3Ryb2tlUm91bmRlZFJlY3QoanggKyAzNiwgankgLSAyNiwgMTYsIDQ2LCA2KTtcbiAgLy8gR2xhc3MgaGlnaGxpZ2h0XG4gIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjU1KTtcbiAgZy5maWxsUm91bmRlZFJlY3QoanggLSAyNiwgankgLSAyNCwgNDgsIDEwLCA1KTtcblxuICAvLyBUdW1ibGluZyBib3VuY2luZyBjb2xvcmZ1bCBjYXJ0b29uIGJlYW5zXG4gIGNvbnN0IGJlYW5Db2xvcnMgPSBbMHhkOTUzNGYsIDB4NWNiODVjLCAweGYwYWQ0ZSwgMHg5YjU5YjYsIDB4ZTY3ZTIyLCAweDJlY2M3MV07XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgIGNvbnN0IHBoYXNlID0gKHQgKiAyLjQgKyBpICogMC4yNykgJSAxO1xuICAgIGNvbnN0IGJ4ID0gMjYgKyBwaGFzZSAqIDEyNSArIE1hdGguc2luKGkgKiAyLjEpICogMTQ7XG4gICAgY29uc3QgYXJjID0gTWF0aC5hYnMoTWF0aC5zaW4ocGhhc2UgKiBNYXRoLlBJICogMi4zICsgd29iYmxlKSkgKiAoNTggLSBwaGFzZSAqIDI0KTtcbiAgICBjb25zdCBieSA9IDQ4IC0gYXJjICsgKGkgJSAzKSAqIDEyO1xuICAgIGcuZmlsbFN0eWxlKGJlYW5Db2xvcnNbaSAlIGJlYW5Db2xvcnMubGVuZ3RoXSwgMSk7XG4gICAgZy5saW5lU3R5bGUoMi41LCBJTkssIDEpO1xuICAgIGcuZmlsbEVsbGlwc2UoYngsIGJ5LCAxOCwgMTIpO1xuICAgIGcuc3Ryb2tlRWxsaXBzZShieCwgYnksIDE4LCAxMik7XG4gICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuNjUpO1xuICAgIGcuZmlsbENpcmNsZShieCAtIDMsIGJ5IC0gMiwgMi41KTtcbiAgfVxufVxuXG5mdW5jdGlvbiBkcmF3U3BpbGxCZWFuc0ZpZ3VyYXRpdmUoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLCB0OiBudW1iZXIpOiB2b2lkIHtcbiAgZHJhd0JhY2tkcm9wKGcsIDB4ZmZlOGQ2LCAweGZhZDJlMSwgMHhkNGEzNzMsIDg4KTtcbiAgLy8gUGFydHkgYmFubmVyXG4gIGcubGluZVN0eWxlKDMsIElOSywgMC43KTtcbiAgZy5iZWdpblBhdGgoKTtcbiAgZy5tb3ZlVG8oLTE2NSwgLTEwNSk7XG4gIGcubGluZVRvKDAsIC04Mik7XG4gIGcubGluZVRvKDE2NSwgLTEwNSk7XG4gIGcuc3Ryb2tlUGF0aCgpO1xuICBjb25zdCBwZW5uYW50Q29sb3JzID0gWzB4ZTc0YzNjLCAweGYxYzQwZiwgMHgxYWJjOWMsIDB4OWI1OWI2LCAweDM0OThkYl07XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB7XG4gICAgY29uc3QgcHggPSAtMTIwICsgaSAqIDYwO1xuICAgIGNvbnN0IHB5ID0gLTk2ICsgTWF0aC5hYnMoaSAtIDIpICogLTQgKyA4O1xuICAgIGcuZmlsbFN0eWxlKHBlbm5hbnRDb2xvcnNbaV0sIDEpO1xuICAgIGcuZmlsbFRyaWFuZ2xlKHB4IC0gMTYsIHB5LCBweCArIDE2LCBweSwgcHgsIHB5ICsgMjgpO1xuICB9XG5cbiAgLy8gVHdvIHdoaXNwZXJpbmcgZnJpZW5kcyBvbiBsZWZ0XG4gIGcuZmlsbFN0eWxlKDB4M2I4MmY2LCAxKTtcbiAgZy5saW5lU3R5bGUoMywgSU5LLCAxKTtcbiAgZy5maWxsUm91bmRlZFJlY3QoLTEyNCwgOCwgNTIsIDc4LCAxNik7XG4gIGcuc3Ryb2tlUm91bmRlZFJlY3QoLTEyNCwgOCwgNTIsIDc4LCAxNik7XG4gIGRyYXdDaGFyYWN0ZXJIZWFkKGcsIC05OCwgLTIyLCAyNCwgMHhmNmM1OWYsIDB4M2UyNzIzLCAnc3VycHJpc2VkJyk7XG5cbiAgLy8gQmlydGhkYXkgY2FrZSBvbiB0YWJsZVxuICBnLmZpbGxTdHlsZSgweGZmZjhlNywgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KC0yOCwgMzQsIDYyLCA0NiwgOCk7XG4gIGcuc3Ryb2tlUm91bmRlZFJlY3QoLTI4LCAzNCwgNjIsIDQ2LCA4KTtcbiAgZy5maWxsU3R5bGUoMHhmZjhmYWIsIDEpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCgtMzAsIDI4LCA2NiwgMTQsIDYpO1xuICAvLyBDYW5kbGVzXG4gIGZvciAobGV0IGMgPSAtMTsgYyA8PSAxOyBjKyspIHtcbiAgICBnLmZpbGxTdHlsZSgweDRjYzlmMCwgMSk7XG4gICAgZy5maWxsUmVjdChjICogMTYgLSAyLCAxMCwgNiwgMTgpO1xuICAgIGNvbnN0IGZsaWNrZXIgPSBNYXRoLnNpbih0ICogMTQgKyBjKSAqIDI7XG4gICAgZy5maWxsU3R5bGUoMHhmZmJlMGIsIDEpO1xuICAgIGcuZmlsbENpcmNsZShjICogMTYgKyAxLCA1ICsgZmxpY2tlciAqIDAuNCwgNSk7XG4gIH1cblxuICAvLyBTdXJwcmlzZWQgYmlydGhkYXkgZnJpZW5kIHBlZWtpbmcgaW4gb24gcmlnaHRcbiAgY29uc3QgcGVlayA9IE1hdGguc2luKHQgKiAzLjUpICogNTtcbiAgZy5maWxsU3R5bGUoMHgxMGI5ODEsIDEpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCg3MiArIHBlZWssIDYsIDU0LCA4MCwgMTYpO1xuICBnLnN0cm9rZVJvdW5kZWRSZWN0KDcyICsgcGVlaywgNiwgNTQsIDgwLCAxNik7XG4gIGRyYXdDaGFyYWN0ZXJIZWFkKGcsIDk5ICsgcGVlaywgLTI0LCAyNSwgMHhkNDlhNmEsIDB4MWYxNDBlLCAnaGFwcHknKTtcblxuICAvLyBDb25mZXR0aSBzcGFya2xlc1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgIGNvbnN0IGN4ID0gLTExMCArIGkgKiAzMjtcbiAgICBjb25zdCBjeSA9IC01NSArICgodCAqIDQwICsgaSAqIDI5KSAlIDExMCk7XG4gICAgZHJhd1N0YXIoZywgY3gsIGN5LCA2LCAzLCA0LCBwZW5uYW50Q29sb3JzW2kgJSBwZW5uYW50Q29sb3JzLmxlbmd0aF0sIDAuOSk7XG4gIH1cbn1cblxuLyogMi4gQlJFQUsgQSBMRUcgKi9cbmZ1bmN0aW9uIGRyYXdCcmVha0xlZ0xpdGVyYWwoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLCB0OiBudW1iZXIpOiB2b2lkIHtcbiAgZHJhd0JhY2tkcm9wKGcsIDB4MmIxOTNkLCAweDRiMjg1YywgMHg5YzY2NDQsIDc4KTtcbiAgLy8gU3BvdGxpZ2h0IGNvbmVcbiAgZy5maWxsU3R5bGUoMHhmZmYzYjAsIDAuMjQpO1xuICBnLmZpbGxUcmlhbmdsZSgwLCAtMTUwLCAtMTEwLCA5NSwgMTEwLCA5NSk7XG4gIC8vIFJlZCB2ZWx2ZXQgY3VydGFpbnNcbiAgZy5maWxsU3R5bGUoMHhhNDE2MWEsIDEpO1xuICBnLmZpbGxSZWN0KC0xODUsIC0xNjAsIDQyLCAyNDUpO1xuICBnLmZpbGxSZWN0KDE0MywgLTE2MCwgNDIsIDI0NSk7XG4gIC8vIFN0YWdlIGJvYXJkc1xuICBnLmxpbmVTdHlsZSgyLCAweDVjM2EyMSwgMC41KTtcbiAgZm9yIChsZXQgeCA9IC0xNDA7IHggPD0gMTQwOyB4ICs9IDQ1KSB7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyh4LCA3OCk7XG4gICAgZy5saW5lVG8oeCAqIDEuMjUsIDE1MCk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH1cblxuICAvLyBEcmFtYXRpYyBhY3RvciBib3dpbmcgd2l0aCBvdmVyc2l6ZWQgd2hpdGUgcGxhc3RlciBjYXN0ICsgY3J1dGNoXG4gIGNvbnN0IGhvcCA9IE1hdGguYWJzKE1hdGguc2luKHQgKiA0KSkgKiA3O1xuICBnLmZpbGxTdHlsZSgweDZjNWNlNywgMSk7XG4gIGcubGluZVN0eWxlKDMsIElOSywgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KC0zMCwgLTI0IC0gaG9wLCA2MCwgNjgsIDE2KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMzAsIC0yNCAtIGhvcCwgNjAsIDY4LCAxNik7XG4gIGRyYXdDaGFyYWN0ZXJIZWFkKGcsIDAsIC01NiAtIGhvcCwgMjYsIDB4ZjZjNTlmLCAweDZjM2QxZSwgJ3Byb3VkJyk7XG5cbiAgLy8gU3RhbmRpbmcgbGVnXG4gIGcuZmlsbFN0eWxlKDB4MmQzNDM2LCAxKTtcbiAgZy5maWxsUm91bmRlZFJlY3QoLTIyLCA0MCAtIGhvcCwgMTYsIDQyLCA2KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMjIsIDQwIC0gaG9wLCAxNiwgNDIsIDYpO1xuXG4gIC8vIE92ZXJzaXplZCBjb21pY2FsIHdoaXRlIHBsYXN0ZXIgY2FzdCBzdGlja2luZyBvdXRcbiAgZy5maWxsU3R5bGUoMHhmOGY5ZmEsIDEpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCg0LCAzNCAtIGhvcCwgNTQsIDI0LCAxMCk7XG4gIGcuc3Ryb2tlUm91bmRlZFJlY3QoNCwgMzQgLSBob3AsIDU0LCAyNCwgMTApO1xuICBnLmZpbGxTdHlsZSgweGY4ZjlmYSwgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KDQyLCAxOCAtIGhvcCwgMjIsIDM4LCA5KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCg0MiwgMTggLSBob3AsIDIyLCAzOCwgOSk7XG5cbiAgLy8gV29vZGVuIGNydXRjaFxuICBnLmxpbmVTdHlsZSg2LCAweGQ0YTM3MywgMSk7XG4gIGcuYmVnaW5QYXRoKCk7XG4gIGcubW92ZVRvKC00NiwgLTEyIC0gaG9wKTtcbiAgZy5saW5lVG8oLTU2LCA4Mik7XG4gIGcuc3Ryb2tlUGF0aCgpO1xuICBnLmZpbGxTdHlsZSgweDhkNTUyNCwgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KC02MiwgLTE4IC0gaG9wLCAzMiwgMTAsIDQpO1xuXG4gIC8vIFNwYXJrbGUgc3RhcnMgYXJvdW5kIHNwb3RsaWdodFxuICBkcmF3U3RhcihnLCAtNjgsIC02OCArIE1hdGguc2luKHQgKiA1KSAqIDQsIDksIDQsIDQsIDB4ZmZkMTY2LCAwLjkpO1xuICBkcmF3U3RhcihnLCA3NCwgLTUyICsgTWF0aC5jb3ModCAqIDUpICogNCwgOCwgMy41LCA0LCAweGZmZDE2NiwgMC45KTtcbn1cblxuZnVuY3Rpb24gZHJhd0JyZWFrTGVnRmlndXJhdGl2ZShnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIHQ6IG51bWJlcik6IHZvaWQge1xuICBkcmF3QmFja2Ryb3AoZywgMHgyNDE2MzgsIDB4NTYzMjcwLCAweGIwN2Q1MiwgODIpO1xuICAvLyBXYXJtIGdvbGRlbiBzdGFnZSBnbG93IG9uIHJpZ2h0XG4gIGcuZmlsbFN0eWxlKDB4ZmZkMTY2LCAwLjI4KTtcbiAgZy5maWxsQ2lyY2xlKDk1LCAxMCwgMTEwKTtcblxuICAvLyBDaGVlcmluZyBmcmllbmQgZ2l2aW5nIHRodW1icy11cFxuICBjb25zdCBjaGVlciA9IE1hdGguc2luKHQgKiA2KSAqIDU7XG4gIGcuZmlsbFN0eWxlKDB4MDBiODk0LCAxKTtcbiAgZy5saW5lU3R5bGUoMywgSU5LLCAxKTtcbiAgZy5maWxsUm91bmRlZFJlY3QoLTExNSwgMiArIGNoZWVyICogMC40LCA1MiwgNzgsIDE2KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMTE1LCAyICsgY2hlZXIgKiAwLjQsIDUyLCA3OCwgMTYpO1xuICBkcmF3Q2hhcmFjdGVySGVhZChnLCAtODksIC0yOCArIGNoZWVyICogMC40LCAyNCwgMHhkNDlhNmEsIDB4MmQxYjEyLCAnaGFwcHknKTtcbiAgLy8gUmFpc2VkIHRodW1iXG4gIGcuZmlsbFN0eWxlKDB4ZDQ5YTZhLCAxKTtcbiAgZy5maWxsQ2lyY2xlKC00OCwgLTEwIC0gY2hlZXIsIDExKTtcbiAgZy5zdHJva2VDaXJjbGUoLTQ4LCAtMTAgLSBjaGVlciwgMTEpO1xuXG4gIC8vIENvbmZpZGVudCBwZXJmb3JtZXIgc3RlcHBpbmcgb250byBsaXQgc3RhZ2VcbiAgY29uc3Qgc3RyaWRlID0gTWF0aC5zaW4odCAqIDQpICogNDtcbiAgZy5maWxsU3R5bGUoMHhlMTcwNTUsIDEpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCgzOCwgLTYgKyBzdHJpZGUsIDU2LCA4NCwgMTYpO1xuICBnLnN0cm9rZVJvdW5kZWRSZWN0KDM4LCAtNiArIHN0cmlkZSwgNTYsIDg0LCAxNik7XG4gIGRyYXdDaGFyYWN0ZXJIZWFkKGcsIDY2LCAtMzggKyBzdHJpZGUsIDI1LCAweGY2YzU5ZiwgMHgzYjIzMTQsICdwcm91ZCcpO1xuXG4gIC8vIEZsb2F0aW5nIGFwcGxhdXNlIHN0YXJzXG4gIGZvciAobGV0IGkgPSAwOyBpIDwgNTsgaSsrKSB7XG4gICAgY29uc3Qgc3ggPSAtMjAgKyBpICogMzI7XG4gICAgY29uc3Qgc3kgPSAtNzggKyBNYXRoLnNpbih0ICogNSArIGkpICogMTA7XG4gICAgZHJhd1N0YXIoZywgc3gsIHN5LCAxMCwgNC41LCA1LCAweGZmZDE2NiwgMC45NSk7XG4gIH1cbn1cblxuLyogMy4gUElFQ0UgT0YgQ0FLRSAqL1xuZnVuY3Rpb24gZHJhd1BpZWNlT2ZDYWtlTGl0ZXJhbChnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIHQ6IG51bWJlcik6IHZvaWQge1xuICBkcmF3QmFja2Ryb3AoZywgMHhkZmY2ZmYsIDB4ZmZlNWVjLCAweGM5OGE1YiwgNzApO1xuICAvLyBDbGFzc3Jvb20gZGVzayBzdXJmYWNlXG4gIGcuZmlsbFN0eWxlKDB4ZDQ5YjZhLCAxKTtcbiAgZy5saW5lU3R5bGUoMywgSU5LLCAxKTtcbiAgZy5maWxsUm91bmRlZFJlY3QoLTE1NSwgNDIsIDMxMCwgNjIsIDEwKTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMTU1LCA0MiwgMzEwLCA2MiwgMTApO1xuXG4gIC8vIE9wZW4gbWF0aCBub3RlYm9vayB1bmRlciB0aGUgY2FrZVxuICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KC0xMjUsIDI0LCAxNDAsIDQ4LCA0KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMTI1LCAyNCwgMTQwLCA0OCwgNCk7XG4gIGcubGluZVN0eWxlKDIsIDB4NmM5YmQyLCAwLjY1KTtcbiAgZm9yIChsZXQgeSA9IDM2OyB5IDw9IDYyOyB5ICs9IDEwKSB7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbygtMTE1LCB5KTtcbiAgICBnLmxpbmVUbygtNjUsIHkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgLy8gR2lhbnQgZGVsaWNpb3VzIGZyb3N0ZWQgY2FrZSBzbGljZSBib3VuY2luZyBnZW50bHkgb24gdGhlIGRlc2tcbiAgY29uc3QgYm91bmNlID0gTWF0aC5hYnMoTWF0aC5zaW4odCAqIDMuNSkpICogODtcbiAgY29uc3QgY3kgPSAyMCAtIGJvdW5jZTtcbiAgLy8gU3BvbmdlIGxheWVyc1xuICBnLmZpbGxTdHlsZSgweGZmZTA4MiwgMSk7XG4gIGcubGluZVN0eWxlKDMsIElOSywgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KC00NSwgY3kgLSA0OCwgMTI4LCA3MiwgMTApO1xuICBnLnN0cm9rZVJvdW5kZWRSZWN0KC00NSwgY3kgLSA0OCwgMTI4LCA3MiwgMTApO1xuICAvLyBKYW0gc3RyaXBlXG4gIGcuZmlsbFN0eWxlKDB4ZmY1YzhhLCAxKTtcbiAgZy5maWxsUmVjdCgtNDMsIGN5IC0gMTYsIDEyNCwgMTIpO1xuICAvLyBDcmVhbXkgdG9wIGZyb3N0aW5nXG4gIGcuZmlsbFN0eWxlKDB4ZmZmMGY1LCAxKTtcbiAgZy5maWxsUm91bmRlZFJlY3QoLTUwLCBjeSAtIDYwLCAxMzgsIDIyLCAxMCk7XG4gIGcuc3Ryb2tlUm91bmRlZFJlY3QoLTUwLCBjeSAtIDYwLCAxMzgsIDIyLCAxMCk7XG4gIC8vIENoZXJyeSBvbiB0b3BcbiAgZy5maWxsU3R5bGUoMHhlNjM5NDYsIDEpO1xuICBnLmZpbGxDaXJjbGUoMjAsIGN5IC0gNzIsIDE0KTtcbiAgZy5zdHJva2VDaXJjbGUoMjAsIGN5IC0gNzIsIDE0KTtcbiAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuNyk7XG4gIGcuZmlsbENpcmNsZSgxNSwgY3kgLSA3NiwgNCk7XG5cbiAgLy8gUGVuY2lsIHJlc3Rpbmcgb24gcmlnaHRcbiAgZy5maWxsU3R5bGUoMHhmOWM3NGYsIDEpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCg5NSwgNTYsIDQ0LCAxMCwgMyk7XG4gIGcuc3Ryb2tlUm91bmRlZFJlY3QoOTUsIDU2LCA0NCwgMTAsIDMpO1xufVxuXG5mdW5jdGlvbiBkcmF3UGllY2VPZkNha2VGaWd1cmF0aXZlKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgdDogbnVtYmVyKTogdm9pZCB7XG4gIGRyYXdCYWNrZHJvcChnLCAweGUzZjZmNSwgMHhmZWZhZTAsIDB4ZDRhMzczLCA4MCk7XG4gIC8vIEhhcHB5IHJlbGF4ZWQgc3R1ZGVudCBhdCBkZXNrXG4gIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0ICogMykgKiAzO1xuICBnLmZpbGxTdHlsZSgweDRlYThkZSwgMSk7XG4gIGcubGluZVN0eWxlKDMsIElOSywgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KC0xMTUsIDIgKyBzd2F5LCA2MiwgNzYsIDE4KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMTE1LCAyICsgc3dheSwgNjIsIDc2LCAxOCk7XG4gIGRyYXdDaGFyYWN0ZXJIZWFkKGcsIC04NCwgLTMwICsgc3dheSwgMjYsIDB4YzY4NjQyLCAweDIyMTUwYywgJ2hhcHB5Jyk7XG5cbiAgLy8gRmxvYXRpbmcgQSsgcXVpeiBwYXBlciB3aXRoIGdsb3dpbmcgZ3JlZW4gY2hlY2ttYXJrc1xuICBjb25zdCBsaWZ0ID0gTWF0aC5zaW4odCAqIDQpICogNTtcbiAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCg4LCAtNjggKyBsaWZ0LCAxMTgsIDEzMiwgMTApO1xuICBnLnN0cm9rZVJvdW5kZWRSZWN0KDgsIC02OCArIGxpZnQsIDExOCwgMTMyLCAxMCk7XG5cbiAgLy8gQ2hlY2ttYXJrc1xuICBnLmxpbmVTdHlsZSg1LCAweDJlY2M3MSwgMSk7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgY29uc3QgeSA9IC0zNiArIGkgKiAzMiArIGxpZnQ7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbygyNiwgeSk7XG4gICAgZy5saW5lVG8oMzYsIHkgKyAxMCk7XG4gICAgZy5saW5lVG8oNTYsIHkgLSAxMCk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gICAgZy5saW5lU3R5bGUoMywgMHg5NWE1YTYsIDAuNyk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyg2OCwgeSk7XG4gICAgZy5saW5lVG8oMTA4LCB5KTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICBnLmxpbmVTdHlsZSg1LCAweDJlY2M3MSwgMSk7XG4gIH1cblxuICAvLyBDZWxlYnJhdG9yeSBzdGFyc1xuICBkcmF3U3RhcihnLCAxMTAsIC04MiArIGxpZnQsIDEyLCA1LCA1LCAweGZmYmUwYiwgMC45NSk7XG4gIGRyYXdTdGFyKGcsIC0xOCwgLTc2IC0gbGlmdCAqIDAuNSwgOSwgNCwgNSwgMHgyZWNjNzEsIDAuOSk7XG59XG5cbi8qIDQuIExFVCBUSEUgQ0FUIE9VVCBPRiBUSEUgQkFHICovXG5mdW5jdGlvbiBkcmF3Q2F0T3V0T2ZCYWdMaXRlcmFsKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgdDogbnVtYmVyKTogdm9pZCB7XG4gIGRyYXdCYWNrZHJvcChnLCAweGU4ZjhmNSwgMHhmZWY1ZTcsIDB4Y2ZhNTc0LCA4Nik7XG4gIC8vIENhbnZhcyBzYXRjaGVsIGJhZ1xuICBnLmZpbGxTdHlsZSgweGI5N2E1NiwgMSk7XG4gIGcubGluZVN0eWxlKDMsIElOSywgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KC03MiwgNCwgMTQ0LCA4NiwgMjApO1xuICBnLnN0cm9rZVJvdW5kZWRSZWN0KC03MiwgNCwgMTQ0LCA4NiwgMjApO1xuICAvLyBTYXRjaGVsIHJpbVxuICBnLmZpbGxTdHlsZSgweDhkNTUyNCwgMSk7XG4gIGcuZmlsbEVsbGlwc2UoMCwgOCwgMTMwLCAyNik7XG4gIGcuc3Ryb2tlRWxsaXBzZSgwLCA4LCAxMzAsIDI2KTtcblxuICAvLyBNaXNjaGlldm91cyBzdHJpcGVkIGNhdCBzcHJpbmdpbmcgdXB3YXJkIG91dCBvZiB0aGUgYmFnIVxuICBjb25zdCBwb3AgPSBNYXRoLmFicyhNYXRoLnNpbih0ICogNC4yKSkgKiAyODtcbiAgY29uc3QgY3kgPSAtMjggLSBwb3A7XG4gIC8vIENhdCBlYXJzXG4gIGcuZmlsbFN0eWxlKDB4ZjM5YzEyLCAxKTtcbiAgZy5maWxsVHJpYW5nbGUoLTMyLCBjeSAtIDE2LCAtMTIsIGN5IC0gNDgsIC0yLCBjeSAtIDE4KTtcbiAgZy5zdHJva2VUcmlhbmdsZSgtMzIsIGN5IC0gMTYsIC0xMiwgY3kgLSA0OCwgLTIsIGN5IC0gMTgpO1xuICBnLmZpbGxUcmlhbmdsZSgzMiwgY3kgLSAxNiwgMTIsIGN5IC0gNDgsIDIsIGN5IC0gMTgpO1xuICBnLnN0cm9rZVRyaWFuZ2xlKDMyLCBjeSAtIDE2LCAxMiwgY3kgLSA0OCwgMiwgY3kgLSAxOCk7XG4gIC8vIENhdCBoZWFkICsgdG9yc29cbiAgZy5maWxsUm91bmRlZFJlY3QoLTMwLCBjeSAtIDgsIDYwLCA1NiwgMjIpO1xuICBnLnN0cm9rZVJvdW5kZWRSZWN0KC0zMCwgY3kgLSA4LCA2MCwgNTYsIDIyKTtcbiAgZy5maWxsQ2lyY2xlKDAsIGN5IC0gMTIsIDMwKTtcbiAgZy5zdHJva2VDaXJjbGUoMCwgY3kgLSAxMiwgMzApO1xuICAvLyBFeWVzICYgY3V0ZSBub3NlXG4gIGcuZmlsbFN0eWxlKDB4MmVjYzcxLCAxKTtcbiAgZy5maWxsQ2lyY2xlKC0xMSwgY3kgLSAxNiwgNik7XG4gIGcuZmlsbENpcmNsZSgxMSwgY3kgLSAxNiwgNik7XG4gIGcuZmlsbFN0eWxlKElOSywgMSk7XG4gIGcuZmlsbENpcmNsZSgtMTEsIGN5IC0gMTYsIDMpO1xuICBnLmZpbGxDaXJjbGUoMTEsIGN5IC0gMTYsIDMpO1xuICBnLmZpbGxTdHlsZSgweGZmOGZhYiwgMSk7XG4gIGcuZmlsbFRyaWFuZ2xlKC01LCBjeSAtIDYsIDUsIGN5IC0gNiwgMCwgY3kpO1xuXG4gIC8vIEZseWluZyB5YXJuIGJhbGxcbiAgY29uc3QgeXggPSA5NiArIE1hdGguc2luKHQgKiA1KSAqIDE0O1xuICBjb25zdCB5eSA9IC0zNiArIE1hdGguY29zKHQgKiA1KSAqIDE2O1xuICBnLmZpbGxTdHlsZSgweGU3NGMzYywgMSk7XG4gIGcuZmlsbENpcmNsZSh5eCwgeXksIDE2KTtcbiAgZy5zdHJva2VDaXJjbGUoeXgsIHl5LCAxNik7XG59XG5cbmZ1bmN0aW9uIGRyYXdDYXRPdXRPZkJhZ0ZpZ3VyYXRpdmUoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLCB0OiBudW1iZXIpOiB2b2lkIHtcbiAgZHJhd0JhY2tkcm9wKGcsIDB4ZmRmMmU5LCAweGU4ZGFlZiwgMHhkNGEzNzMsIDg2KTtcbiAgLy8gS2lkIGJsdXJ0aW5nIG91dCBhIHN1cnByaXNlIHdoaWxlIGhvbGRpbmcgd3JhcHBlZCBnaWZ0IGJveFxuICBjb25zdCBib3VuY2UgPSBNYXRoLnNpbih0ICogNSkgKiAzO1xuICBnLmZpbGxTdHlsZSgweDhlNDRhZCwgMSk7XG4gIGcubGluZVN0eWxlKDMsIElOSywgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KC0xMjAsIDYgKyBib3VuY2UsIDU0LCA3OCwgMTYpO1xuICBnLnN0cm9rZVJvdW5kZWRSZWN0KC0xMjAsIDYgKyBib3VuY2UsIDU0LCA3OCwgMTYpO1xuICBkcmF3Q2hhcmFjdGVySGVhZChnLCAtOTMsIC0yNCArIGJvdW5jZSwgMjQsIDB4ZjZjNTlmLCAweDVjM2EyMSwgJ3N1cnByaXNlZCcpO1xuXG4gIC8vIFdyYXBwZWQgc3VycHJpc2UgZ2lmdCBib3ggaW4gY2VudGVyXG4gIGcuZmlsbFN0eWxlKDB4MWFiYzljLCAxKTtcbiAgZy5maWxsUm91bmRlZFJlY3QoLTI2LCAyMCwgNTgsIDU4LCA4KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMjYsIDIwLCA1OCwgNTgsIDgpO1xuICBnLmZpbGxTdHlsZSgweGYxYzQwZiwgMSk7XG4gIGcuZmlsbFJlY3QoLTMsIDIwLCAxMiwgNTgpO1xuICBnLmZpbGxSZWN0KC0yNiwgNDMsIDU4LCAxMik7XG5cbiAgLy8gU21pbGluZyBmcmllbmQgaGVhcmluZyB0aGUgc3VycHJpc2VcbiAgZy5maWxsU3R5bGUoMHhlNjdlMjIsIDEpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCg2NiwgNiAtIGJvdW5jZSAqIDAuNSwgNTQsIDc4LCAxNik7XG4gIGcuc3Ryb2tlUm91bmRlZFJlY3QoNjYsIDYgLSBib3VuY2UgKiAwLjUsIDU0LCA3OCwgMTYpO1xuICBkcmF3Q2hhcmFjdGVySGVhZChnLCA5MywgLTI0IC0gYm91bmNlICogMC41LCAyNCwgMHhkNDlhNmEsIDB4MmMxYjEyLCAnaGFwcHknKTtcblxuICAvLyBTcGVlY2ggYnVyc3QgYnViYmxlIHdpdGggZXhjbGFtYXRpb25cbiAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCgtNDQsIC05MiwgOTIsIDQyLCAxNik7XG4gIGcuc3Ryb2tlUm91bmRlZFJlY3QoLTQ0LCAtOTIsIDkyLCA0MiwgMTYpO1xuICBkcmF3U3RhcihnLCAwLCAtNzEsIDExLCA1LCA1LCAweGYzOWMxMiwgMSk7XG59XG5cbi8qIDUuIFVOREVSIFRIRSBXRUFUSEVSICovXG5mdW5jdGlvbiBkcmF3VW5kZXJXZWF0aGVyTGl0ZXJhbChnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIHQ6IG51bWJlcik6IHZvaWQge1xuICBkcmF3QmFja2Ryb3AoZywgMHhkNmVhZjgsIDB4ZWFmMmY4LCAweDk1YTVhNiwgODYpO1xuICAvLyBQZXJzb24gaG9sZGluZyBhIGJyaWdodCB5ZWxsb3cgdW1icmVsbGEgaW5kb29yc1xuICBnLmZpbGxTdHlsZSgweDVkYWRlMiwgMSk7XG4gIGcubGluZVN0eWxlKDMsIElOSywgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KC0yOCwgMTYsIDU2LCA3MCwgMTYpO1xuICBnLnN0cm9rZVJvdW5kZWRSZWN0KC0yOCwgMTYsIDU2LCA3MCwgMTYpO1xuICBkcmF3Q2hhcmFjdGVySGVhZChnLCAwLCAtMTQsIDI0LCAweGY2YzU5ZiwgMHgzYjIzMTQsICdzbGVlcHknKTtcblxuICAvLyBZZWxsb3cgdW1icmVsbGEgY2Fub3B5XG4gIGcuZmlsbFN0eWxlKDB4ZjRkMDNmLCAxKTtcbiAgZy5iZWdpblBhdGgoKTtcbiAgZy5hcmMoMCwgLTMyLCA1NCwgTWF0aC5QSSwgMCwgZmFsc2UpO1xuICBnLmNsb3NlUGF0aCgpO1xuICBnLmZpbGxQYXRoKCk7XG4gIGcuc3Ryb2tlUGF0aCgpO1xuXG4gIC8vIFBlcnNvbmFsIGZsb2F0aW5nIGdyYXkgcmFpbmNsb3VkIHJpZ2h0IG92ZXJoZWFkIVxuICBjb25zdCBkcmlmdCA9IE1hdGguc2luKHQgKiAyLjUpICogODtcbiAgZy5maWxsU3R5bGUoMHg3ZjhjOGQsIDEpO1xuICBnLmZpbGxDaXJjbGUoLTMyICsgZHJpZnQsIC05MiwgMjQpO1xuICBnLmZpbGxDaXJjbGUoMCArIGRyaWZ0LCAtMTA0LCAzMCk7XG4gIGcuZmlsbENpcmNsZSgzNCArIGRyaWZ0LCAtOTIsIDI0KTtcbiAgZy5maWxsUm91bmRlZFJlY3QoLTQ2ICsgZHJpZnQsIC05MiwgOTIsIDI2LCAxMik7XG5cbiAgLy8gRmFsbGluZyBjYXJ0b29uIHJhaW5kcm9wc1xuICBnLmZpbGxTdHlsZSgweDM0OThkYiwgMC45KTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICBjb25zdCByeCA9IC0zNCArIGkgKiAxNCArIGRyaWZ0ICogMC41O1xuICAgIGNvbnN0IHJ5ID0gLTYyICsgKCh0ICogMTEwICsgaSAqIDI0KSAlIDkyKTtcbiAgICBnLmZpbGxFbGxpcHNlKHJ4LCByeSwgNiwgMTIpO1xuICB9XG59XG5cbmZ1bmN0aW9uIGRyYXdVbmRlcldlYXRoZXJGaWd1cmF0aXZlKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgdDogbnVtYmVyKTogdm9pZCB7XG4gIGRyYXdCYWNrZHJvcChnLCAweGZmZjNlMiwgMHhmZGViZDAsIDB4YzM5Yjc3LCA4NCk7XG4gIC8vIENvenkgc29mYVxuICBnLmZpbGxTdHlsZSgweGMwMzkyYiwgMSk7XG4gIGcubGluZVN0eWxlKDMsIElOSywgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KC0xMjUsIDIsIDI1MCwgODIsIDE4KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMTI1LCAyLCAyNTAsIDgyLCAxOCk7XG5cbiAgLy8gU251Z2dsZWQga2lkIHR1Y2tlZCB1bmRlciB3YXJtIHRlYWwgcGF0Y2h3b3JrIHF1aWx0XG4gIGRyYXdDaGFyYWN0ZXJIZWFkKGcsIC00NiwgLTEyLCAyNiwgMHhkNDlhNmEsIDB4MWUxMzBjLCAnc2xlZXB5Jyk7XG4gIGcuZmlsbFN0eWxlKDB4MWFiYzljLCAxKTtcbiAgZy5maWxsUm91bmRlZFJlY3QoLTg2LCAxNCwgMTU1LCA2MiwgMTgpO1xuICBnLnN0cm9rZVJvdW5kZWRSZWN0KC04NiwgMTQsIDE1NSwgNjIsIDE4KTtcblxuICAvLyBXYXJtIHN0ZWFtaW5nIG11ZyBvZiB0ZWEgb24gc2lkZSB0YWJsZVxuICBnLmZpbGxTdHlsZSgweGY5ZTc5ZiwgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KDg4LCAzMCwgMzQsIDM0LCA2KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCg4OCwgMzAsIDM0LCAzNCwgNik7XG4gIGcubGluZVN0eWxlKDMsIDB4ZmZmZmZmLCAwLjgpO1xuICBmb3IgKGxldCBzID0gMDsgcyA8IDI7IHMrKykge1xuICAgIGNvbnN0IHN5ID0gMTYgLSAoKHQgKiAyOCArIHMgKiAxNikgJSAyOCk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmFyYygxMDAgKyBzICogMTAsIHN5LCA2LCAwLjUsIE1hdGguUEkgLSAwLjUpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgLy8gRmxvYXRpbmcgd2FybSBjYXJlIGhlYXJ0XG4gIGNvbnN0IGh5ID0gLTY4ICsgTWF0aC5zaW4odCAqIDMuNSkgKiA2O1xuICBnLmZpbGxTdHlsZSgweGZmNmI4MSwgMC45KTtcbiAgZy5maWxsQ2lyY2xlKC02LCBoeSwgMTIpO1xuICBnLmZpbGxDaXJjbGUoMTAsIGh5LCAxMik7XG4gIGcuZmlsbFRyaWFuZ2xlKC0xNywgaHkgKyA0LCAyMSwgaHkgKyA0LCAyLCBoeSArIDI0KTtcbn1cblxuLyogNi4gSElUIFRIRSBOQUlMIE9OIFRIRSBIRUFEICovXG5mdW5jdGlvbiBkcmF3SGl0TmFpbExpdGVyYWwoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLCB0OiBudW1iZXIpOiB2b2lkIHtcbiAgZHJhd0JhY2tkcm9wKGcsIDB4ZmVmOWU3LCAweGY5ZTc5ZiwgMHhiOTc3MGUsIDc4KTtcbiAgLy8gU3R1cmR5IHdvb2RlbiBwbGFua1xuICBnLmZpbGxTdHlsZSgweGQzOWM2MiwgMSk7XG4gIGcubGluZVN0eWxlKDMsIElOSywgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KC0xNDUsIDUyLCAyOTAsIDQ0LCA4KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMTQ1LCA1MiwgMjkwLCA0NCwgOCk7XG5cbiAgLy8gT3ZlcnNpemVkIHNoaW55IG5haWxcbiAgY29uc3QgaGl0UGhhc2UgPSBNYXRoLm1heCgwLCBNYXRoLnNpbih0ICogNSkpO1xuICBjb25zdCBuYWlsU2luayA9IGhpdFBoYXNlID4gMC44NSA/IDEwIDogMDtcbiAgZy5maWxsU3R5bGUoMHg5NWE1YTYsIDEpO1xuICBnLmZpbGxSZWN0KC0xMCwgLTE4ICsgbmFpbFNpbmssIDIwLCA3MiAtIG5haWxTaW5rKTtcbiAgZy5zdHJva2VSZWN0KC0xMCwgLTE4ICsgbmFpbFNpbmssIDIwLCA3MiAtIG5haWxTaW5rKTtcbiAgZy5maWxsU3R5bGUoMHhiZGMzYzcsIDEpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCgtMzAsIC0zMCArIG5haWxTaW5rLCA2MCwgMTQsIDYpO1xuICBnLnN0cm9rZVJvdW5kZWRSZWN0KC0zMCwgLTMwICsgbmFpbFNpbmssIDYwLCAxNCwgNik7XG5cbiAgLy8gU3dpbmdpbmcgY2FydG9vbiB3b29kZW4gbWFsbGV0XG4gIGNvbnN0IHN3aW5nID0gTWF0aC5zaW4odCAqIDUpICogMzQ7XG4gIGNvbnN0IG14ID0gMjI7XG4gIGNvbnN0IG15ID0gLTY4ICsgc3dpbmc7XG4gIGcuZmlsbFN0eWxlKDB4OGU1YTJiLCAxKTtcbiAgZy5maWxsUm91bmRlZFJlY3QobXggLSA0OCwgbXkgLSAyNCwgNzIsIDQyLCAxMCk7XG4gIGcuc3Ryb2tlUm91bmRlZFJlY3QobXggLSA0OCwgbXkgLSAyNCwgNzIsIDQyLCAxMCk7XG4gIGcuZmlsbFN0eWxlKDB4ZDRhMzczLCAxKTtcbiAgZy5maWxsUm91bmRlZFJlY3QobXggKyAyMCwgbXkgLSA4LCA3MiwgMTQsIDYpO1xuICBnLnN0cm9rZVJvdW5kZWRSZWN0KG14ICsgMjAsIG15IC0gOCwgNzIsIDE0LCA2KTtcblxuICAvLyBDb21pYyBpbXBhY3Qgc3RhcnMgd2hlbiBtYWxsZXQgc3RyaWtlcyFcbiAgaWYgKGhpdFBoYXNlID4gMC43Mikge1xuICAgIGRyYXdTdGFyKGcsIC00NiwgLTI0LCAxMywgNSwgNSwgMHhmZmJlMGIsIDEpO1xuICAgIGRyYXdTdGFyKGcsIDQ2LCAtMjQsIDEzLCA1LCA1LCAweGZmNTk1ZSwgMSk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd0hpdE5haWxGaWd1cmF0aXZlKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgdDogbnVtYmVyKTogdm9pZCB7XG4gIGRyYXdCYWNrZHJvcChnLCAweGU4ZjhmNSwgMHhkMWYyZWIsIDB4Yjg4YjU4LCA4Nik7XG4gIC8vIENsYXNzcm9vbSB3aGl0ZWJvYXJkXG4gIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgZy5saW5lU3R5bGUoNCwgMHg4ZDU1MjQsIDEpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCgtMTIwLCAtOTYsIDE3NSwgMTE4LCA4KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMTIwLCAtOTYsIDE3NSwgMTE4LCA4KTtcblxuICAvLyBHbG93aW5nIGxpZ2h0YnVsYiBldXJla2EhXG4gIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHQgKiA2KSAqIDAuMTI7XG4gIGcuZmlsbFN0eWxlKDB4ZmZmM2IwLCAwLjQ1KTtcbiAgZy5maWxsQ2lyY2xlKC0zMiwgLTQwLCAzNiAqIHB1bHNlKTtcbiAgZy5maWxsU3R5bGUoMHhmZmQxNjYsIDEpO1xuICBnLmxpbmVTdHlsZSgzLCBJTkssIDEpO1xuICBnLmZpbGxDaXJjbGUoLTMyLCAtNDIsIDIyKTtcbiAgZy5zdHJva2VDaXJjbGUoLTMyLCAtNDIsIDIyKTtcbiAgZy5maWxsU3R5bGUoMHg5NWE1YTYsIDEpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCgtNDIsIC0yMCwgMjAsIDEyLCA0KTtcblxuICAvLyBQcm91ZCBzdHVkZW50IHBvaW50aW5nIHRvIHRoZSBleGFjdCBhbnN3ZXJcbiAgZy5maWxsU3R5bGUoMHgyZWNjNzEsIDEpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCg2NCwgNCwgNTQsIDgwLCAxNik7XG4gIGcuc3Ryb2tlUm91bmRlZFJlY3QoNjQsIDQsIDU0LCA4MCwgMTYpO1xuICBkcmF3Q2hhcmFjdGVySGVhZChnLCA5MSwgLTI4LCAyNSwgMHhmNmM1OWYsIDB4M2IyMzE0LCAncHJvdWQnKTtcblxuICBkcmF3U3RhcihnLCAxOCwgLTc2LCAxMCwgNCwgNSwgMHhmZmJlMGIsIDAuOTUpO1xuICBkcmF3U3RhcihnLCAtODYsIC03MiwgOCwgMy41LCA1LCAweDFhYmM5YywgMC45NSk7XG59XG5cbi8qIDcuIEFDVElPTlMgU1BFQUsgTE9VREVSIFRIQU4gV09SRFMgKi9cbmZ1bmN0aW9uIGRyYXdBY3Rpb25zTGl0ZXJhbChnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIHQ6IG51bWJlcik6IHZvaWQge1xuICBkcmF3QmFja2Ryb3AoZywgMHhmZWY5ZTcsIDB4ZWFmYWYxLCAweGMzOWI3NywgODQpO1xuICAvLyBUaW55IHNob3V0ZXIgd2l0aCBhIGNvbG9zc2FsIHJlZCBtZWdhcGhvbmUgb24gbGVmdFxuICBnLmZpbGxTdHlsZSgweGU3NGMzYywgMSk7XG4gIGcubGluZVN0eWxlKDMsIElOSywgMSk7XG4gIGcuZmlsbFRyaWFuZ2xlKC05OCwgLTIsIC0yNCwgLTQ0LCAtMjQsIDM4KTtcbiAgZy5zdHJva2VUcmlhbmdsZSgtOTgsIC0yLCAtMjQsIC00NCwgLTI0LCAzOCk7XG4gIGRyYXdDaGFyYWN0ZXJIZWFkKGcsIC0xMTgsIC04LCAxOCwgMHhmNmM1OWYsIDB4M2IyMzE0LCAnc3VycHJpc2VkJyk7XG4gIC8vIFNvdW5kIHJpbmdzIHB1bHNpbmcgb3V0XG4gIGNvbnN0IHJpbmcgPSAodCAqIDI4KSAlIDI0O1xuICBnLmxpbmVTdHlsZSgzLCAweGU3NGMzYywgMSAtIHJpbmcgLyAyNCk7XG4gIGcuYmVnaW5QYXRoKCk7XG4gIGcuYXJjKC0xNiwgLTIsIDE2ICsgcmluZywgLTAuNywgMC43KTtcbiAgZy5zdHJva2VQYXRoKCk7XG5cbiAgLy8gUXVpZXQgaGVscGVyIHN0YWNraW5nIGEgdGFsbCBzdHVyZHkgd29vZGVuIHRvd2VyIG9uIHJpZ2h0XG4gIGNvbnN0IGxpZnQgPSBNYXRoLmFicyhNYXRoLnNpbih0ICogMy41KSkgKiAxMjtcbiAgZy5maWxsU3R5bGUoMHgyN2FlNjAsIDEpO1xuICBnLmxpbmVTdHlsZSgzLCBJTkssIDEpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCg0MCwgMTIsIDQ2LCA3MiwgMTQpO1xuICBnLnN0cm9rZVJvdW5kZWRSZWN0KDQwLCAxMiwgNDYsIDcyLCAxNCk7XG4gIGRyYXdDaGFyYWN0ZXJIZWFkKGcsIDYzLCAtMTgsIDIyLCAweGQ0OWE2YSwgMHgyNDE2MGQsICdoYXBweScpO1xuXG4gIC8vIFN0YWNrZWQgYmxvY2tzXG4gIGNvbnN0IGJsb2NrQ29scyA9IFsweGYzOWMxMiwgMHgzNDk4ZGIsIDB4OWI1OWI2XTtcbiAgZm9yIChsZXQgYiA9IDA7IGIgPCAzOyBiKyspIHtcbiAgICBnLmZpbGxTdHlsZShibG9ja0NvbHNbYl0sIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KDk4LCA1NCAtIGIgKiAyOCAtIChiID09PSAyID8gbGlmdCA6IDApLCA0MiwgMjYsIDUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoOTgsIDU0IC0gYiAqIDI4IC0gKGIgPT09IDIgPyBsaWZ0IDogMCksIDQyLCAyNiwgNSk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd0FjdGlvbnNGaWd1cmF0aXZlKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgdDogbnVtYmVyKTogdm9pZCB7XG4gIGRyYXdCYWNrZHJvcChnLCAweGU4ZjhmNSwgMHhmZWY5ZTcsIDB4Yzk5YzZlLCA4Nik7XG4gIC8vIFR3byBmcmllbmRzIGNsZWFuaW5nIHVwIGFydCByb29tIHRvZ2V0aGVyIHdpdGggYnJvb20gJiBzcGFya2xlc1xuICBjb25zdCBzd2VlcCA9IE1hdGguc2luKHQgKiA1KSAqIDEwO1xuICBnLmZpbGxTdHlsZSgweDE2YTA4NSwgMSk7XG4gIGcubGluZVN0eWxlKDMsIElOSywgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KC05NiwgOCwgNTIsIDc2LCAxNik7XG4gIGcuc3Ryb2tlUm91bmRlZFJlY3QoLTk2LCA4LCA1MiwgNzYsIDE2KTtcbiAgZHJhd0NoYXJhY3RlckhlYWQoZywgLTcwLCAtMjQsIDI0LCAweGY2YzU5ZiwgMHg0YTJjMWQsICdoYXBweScpO1xuXG4gIC8vIEJyb29tIHN3ZWVwaW5nXG4gIGcubGluZVN0eWxlKDUsIDB4OGQ1NTI0LCAxKTtcbiAgZy5iZWdpblBhdGgoKTtcbiAgZy5tb3ZlVG8oLTQwLCA4KTtcbiAgZy5saW5lVG8oLTEwICsgc3dlZXAsIDc4KTtcbiAgZy5zdHJva2VQYXRoKCk7XG4gIGcuZmlsbFN0eWxlKDB4ZjRkMDNmLCAxKTtcbiAgZy5maWxsVHJpYW5nbGUoLTI0ICsgc3dlZXAsIDgyLCA0ICsgc3dlZXAsIDgyLCAtMTAgKyBzd2VlcCwgNjIpO1xuXG4gIC8vIEdyYXRlZnVsIGNvYWNoIGNoZWVyaW5nXG4gIGcuZmlsbFN0eWxlKDB4Mjk4MGI5LCAxKTtcbiAgZy5saW5lU3R5bGUoMywgSU5LLCAxKTtcbiAgZy5maWxsUm91bmRlZFJlY3QoNTQsIDQsIDU0LCA4MCwgMTYpO1xuICBnLnN0cm9rZVJvdW5kZWRSZWN0KDU0LCA0LCA1NCwgODAsIDE2KTtcbiAgZHJhd0NoYXJhY3RlckhlYWQoZywgODEsIC0yOCwgMjQsIDB4YzY4NjQyLCAweDFlMTMwYywgJ3Byb3VkJyk7XG5cbiAgZHJhd1N0YXIoZywgMTQsIC01NiwgMTEsIDQuNSwgNSwgMHgyZWNjNzEsIDAuOTUpO1xuICBkcmF3U3RhcihnLCAtMTgsIC0zMiwgOCwgMy41LCA0LCAweGZmYmUwYiwgMC45KTtcbn1cblxuLyogOC4gRE9OJ1QgQ09VTlQgWU9VUiBDSElDS0VOUyBCRUZPUkUgVEhFWSBIQVRDSCAqL1xuZnVuY3Rpb24gZHJhd0NvdW50Q2hpY2tlbnNMaXRlcmFsKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgdDogbnVtYmVyKTogdm9pZCB7XG4gIGRyYXdCYWNrZHJvcChnLCAweGZmZjhkYywgMHhmZGViZDAsIDB4ODJiMzY2LCA4Mik7XG4gIC8vIENvenkgd292ZW4gc3RyYXcgbmVzdFxuICBnLmZpbGxTdHlsZSgweGQ0YTM3MywgMSk7XG4gIGcubGluZVN0eWxlKDMsIElOSywgMSk7XG4gIGcuZmlsbEVsbGlwc2UoMCwgNjIsIDE5MCwgNTYpO1xuICBnLnN0cm9rZUVsbGlwc2UoMCwgNjIsIDE5MCwgNTYpO1xuXG4gIC8vIDMgd29iYmxpbmcgc3BlY2tsZWQgdW5oYXRjaGVkIGVnZ3NcbiAgZm9yIChsZXQgaSA9IC0xOyBpIDw9IDE7IGkrKykge1xuICAgIGNvbnN0IHdvYiA9IE1hdGguc2luKHQgKiA1ICsgaSAqIDEuNCkgKiA0O1xuICAgIGNvbnN0IGV4ID0gaSAqIDQ4ICsgd29iO1xuICAgIGNvbnN0IGV5ID0gMzQ7XG4gICAgZy5maWxsU3R5bGUoMHhmZmZkZjUsIDEpO1xuICAgIGcuZmlsbEVsbGlwc2UoZXgsIGV5LCAzNiwgNDgpO1xuICAgIGcuc3Ryb2tlRWxsaXBzZShleCwgZXksIDM2LCA0OCk7XG4gICAgZy5maWxsU3R5bGUoMHhkNGEzNzMsIDAuNyk7XG4gICAgZy5maWxsQ2lyY2xlKGV4IC0gNiwgZXkgLSA0LCAzKTtcbiAgICBnLmZpbGxDaXJjbGUoZXggKyA3LCBleSArIDYsIDMuNSk7XG4gIH1cblxuICAvLyBEcmVhbXkgdGhvdWdodCBidWJibGUgYWJvdmUgd2l0aCBpbWFnaW5hcnkgeWVsbG93IGNoaWNrc1xuICBjb25zdCBmbG9hdFkgPSBNYXRoLnNpbih0ICogMykgKiA1O1xuICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45NSk7XG4gIGcuZmlsbENpcmNsZSgtMTIsIC0xNiArIGZsb2F0WSAqIDAuNCwgNyk7XG4gIGcuZmlsbENpcmNsZSg2LCAtMzQgKyBmbG9hdFkgKiAwLjYsIDEwKTtcbiAgZy5maWxsRWxsaXBzZSgxOCwgLTgyICsgZmxvYXRZLCAxNTAsIDY4KTtcbiAgZy5zdHJva2VFbGxpcHNlKDE4LCAtODIgKyBmbG9hdFksIDE1MCwgNjgpO1xuXG4gIC8vIFR3byBjdXRlIGxpdHRsZSB5ZWxsb3cgdGhvdWdodC1jaGlja3NcbiAgZm9yIChsZXQgYyA9IDA7IGMgPCAyOyBjKyspIHtcbiAgICBjb25zdCBjeCA9IC0xMCArIGMgKiA1MjtcbiAgICBjb25zdCBjeSA9IC04MiArIGZsb2F0WTtcbiAgICBnLmZpbGxTdHlsZSgweGZmZDE2NiwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgMTYpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgMTYpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZjM5YzEyLCAxKTtcbiAgICBnLmZpbGxUcmlhbmdsZShjeCArIDEyLCBjeSAtIDMsIGN4ICsgMjIsIGN5ICsgMSwgY3ggKyAxMiwgY3kgKyA1KTtcbiAgICBnLmZpbGxTdHlsZShJTkssIDEpO1xuICAgIGcuZmlsbENpcmNsZShjeCArIDUsIGN5IC0gNCwgMi41KTtcbiAgfVxufVxuXG5mdW5jdGlvbiBkcmF3Q291bnRDaGlja2Vuc0ZpZ3VyYXRpdmUoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLCB0OiBudW1iZXIpOiB2b2lkIHtcbiAgZHJhd0JhY2tkcm9wKGcsIDB4ZDZlYWY4LCAweGU4ZjhmNSwgMHg1OGIzNjgsIDc0KTtcbiAgLy8gU29jY2VyIGdvYWwgbmV0IG9uIHJpZ2h0XG4gIGcubGluZVN0eWxlKDQsIDB4ZmZmZmZmLCAxKTtcbiAgZy5zdHJva2VSZWN0KDY2LCAtMTIsIDc0LCA4Nik7XG4gIC8vIEZvY3VzZWQgcGxheWVyIGtpY2tpbmcgYmFsbCB0b3dhcmQgZ29hbFxuICBjb25zdCBraWNrID0gTWF0aC5zaW4odCAqIDQpICogODtcbiAgZy5maWxsU3R5bGUoMHhlNjdlMjIsIDEpO1xuICBnLmxpbmVTdHlsZSgzLCBJTkssIDEpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCgtMTE0LCAwLCA1MCwgNzQsIDE1KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMTE0LCAwLCA1MCwgNzQsIDE1KTtcbiAgZHJhd0NoYXJhY3RlckhlYWQoZywgLTg5LCAtMzAsIDIzLCAweGY2YzU5ZiwgMHgzYjIzMTQsICdwcm91ZCcpO1xuXG4gIC8vIFNvY2NlciBiYWxsIGJvdW5jaW5nIGluIG1pZC1haXIgYmVmb3JlIHRoZSBnb2FsXG4gIGNvbnN0IGJ4ID0gLTEyICsgKCh0ICogNTApICUgNzIpO1xuICBjb25zdCBieSA9IDQ4IC0gTWF0aC5hYnMoTWF0aC5zaW4odCAqIDUpKSAqIDM0O1xuICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gIGcuZmlsbENpcmNsZShieCwgYnksIDE2KTtcbiAgZy5zdHJva2VDaXJjbGUoYngsIGJ5LCAxNik7XG4gIGcuZmlsbFN0eWxlKElOSywgMSk7XG4gIGcuZmlsbENpcmNsZShieCwgYnksIDUpO1xuXG4gIC8vIEZvY3VzIHN0YXJzXG4gIGRyYXdTdGFyKGcsIC00MCArIGtpY2sgKiAwLjIsIC02MiwgMTAsIDQuNSwgNSwgMHhmZmQxNjYsIDAuOSk7XG59XG5cbi8qIDkuIEEgUEVOTlkgU0FWRUQgSVMgQSBQRU5OWSBFQVJORUQgKi9cbmZ1bmN0aW9uIGRyYXdQZW5ueVNhdmVkTGl0ZXJhbChnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIHQ6IG51bWJlcik6IHZvaWQge1xuICBkcmF3QmFja2Ryb3AoZywgMHhmZmYwZjUsIDB4ZmRlYmQwLCAweGM5OWM2ZSwgODYpO1xuICAvLyBDaGVlcmZ1bCBwaW5rIHBpZ2d5IGJhbmsgd2VhcmluZyBhIHRpbnkgZ29sZGVuIGNyb3duXG4gIGNvbnN0IGhvcCA9IE1hdGguYWJzKE1hdGguc2luKHQgKiAzLjIpKSAqIDU7XG4gIGcuZmlsbFN0eWxlKDB4ZmY5ZWI1LCAxKTtcbiAgZy5saW5lU3R5bGUoMywgSU5LLCAxKTtcbiAgZy5maWxsRWxsaXBzZSgwLCAyMiAtIGhvcCwgMTQyLCA5OCk7XG4gIGcuc3Ryb2tlRWxsaXBzZSgwLCAyMiAtIGhvcCwgMTQyLCA5OCk7XG4gIC8vIFNub3V0XG4gIGcuZmlsbFN0eWxlKDB4ZmY3NTk3LCAxKTtcbiAgZy5maWxsRWxsaXBzZSgtNzIsIDIyIC0gaG9wLCAyOCwgMzYpO1xuICBnLnN0cm9rZUVsbGlwc2UoLTcyLCAyMiAtIGhvcCwgMjgsIDM2KTtcbiAgLy8gTGVnc1xuICBnLmZpbGxTdHlsZSgweGZmOWViNSwgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KC00NCwgNTggLSBob3AsIDIyLCAyOCwgOCk7XG4gIGcuc3Ryb2tlUm91bmRlZFJlY3QoLTQ0LCA1OCAtIGhvcCwgMjIsIDI4LCA4KTtcbiAgZy5maWxsUm91bmRlZFJlY3QoMjQsIDU4IC0gaG9wLCAyMiwgMjgsIDgpO1xuICBnLnN0cm9rZVJvdW5kZWRSZWN0KDI0LCA1OCAtIGhvcCwgMjIsIDI4LCA4KTtcbiAgLy8gRXllXG4gIGcuZmlsbFN0eWxlKElOSywgMSk7XG4gIGcuZmlsbENpcmNsZSgtMzYsIDQgLSBob3AsIDUpO1xuICAvLyBDb2luIHNsb3RcbiAgZy5maWxsUm91bmRlZFJlY3QoLTE2LCAtMjQgLSBob3AsIDMyLCA3LCAzKTtcbiAgLy8gVGlueSBjcm93blxuICBnLmZpbGxTdHlsZSgweGZmZDE2NiwgMSk7XG4gIGcuZmlsbFRyaWFuZ2xlKC00NCwgLTIyIC0gaG9wLCAtMzYsIC00MiAtIGhvcCwgLTI4LCAtMjIgLSBob3ApO1xuICBnLmZpbGxUcmlhbmdsZSgtMzIsIC0yMiAtIGhvcCwgLTIyLCAtNDQgLSBob3AsIC0xNCwgLTIyIC0gaG9wKTtcblxuICAvLyBHbGVhbWluZyBjb3BwZXIgcGVubnkgYXJjaW5nIGNsZWFubHkgaW50byB0aGUgc2xvdCFcbiAgY29uc3QgcCA9ICh0ICogMS4xKSAlIDE7XG4gIGNvbnN0IGN4ID0gODQgLSBwICogODQ7XG4gIGNvbnN0IGN5ID0gLTkyICsgTWF0aC5wb3cocCAqIDEuNCAtIDAuNSwgMikgKiAxMTA7XG4gIGcuZmlsbFN0eWxlKDB4ZDk3NzA2LCAxKTtcbiAgZy5maWxsQ2lyY2xlKGN4LCBjeSwgMTUpO1xuICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIDE1KTtcbiAgZy5maWxsU3R5bGUoMHhmYmJmMjQsIDEpO1xuICBnLmZpbGxDaXJjbGUoY3gsIGN5LCA5KTtcbn1cblxuZnVuY3Rpb24gZHJhd1Blbm55U2F2ZWRGaWd1cmF0aXZlKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgdDogbnVtYmVyKTogdm9pZCB7XG4gIGRyYXdCYWNrZHJvcChnLCAweDFiMjYzYiwgMHg0MTVhNzcsIDB4Nzc4ZGE5LCA4NCk7XG4gIC8vIFR3aW5rbGluZyBzdGFycyBpbiBuaWdodCBza3kgKGRyZWFtaW5nIG9mIHRlbGVzY29wZSEpXG4gIGRyYXdTdGFyKGcsIC05NiwgLTg2LCA4LCAzLjUsIDQsIDB4ZmZkMTY2LCAwLjggKyBNYXRoLnNpbih0ICogNCkgKiAwLjIpO1xuICBkcmF3U3RhcihnLCA4OCwgLTc4LCAxMCwgNCwgNCwgMHhmZmQxNjYsIDAuOCArIE1hdGguY29zKHQgKiAzKSAqIDAuMik7XG5cbiAgLy8gR2xhc3Mgc2F2aW5ncyBqYXIgZmlsbGluZyB3aXRoIGdvbGRlbiBjb2luc1xuICBnLmZpbGxTdHlsZSgweGM4ZWVmNywgMC44NSk7XG4gIGcubGluZVN0eWxlKDMsIElOSywgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KC00OCwgLTI2LCA5NiwgMTEwLCAxNik7XG4gIGcuc3Ryb2tlUm91bmRlZFJlY3QoLTQ4LCAtMjYsIDk2LCAxMTAsIDE2KTtcbiAgZy5maWxsU3R5bGUoMHhkNGEzNzMsIDEpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCgtNDIsIC00MCwgODQsIDE2LCA2KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgtNDIsIC00MCwgODQsIDE2LCA2KTtcblxuICAvLyBDb2lucyBzdGFja2VkIGluc2lkZSBqYXJcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICBnLmZpbGxTdHlsZSgweGZiYmYyNCwgMSk7XG4gICAgZy5maWxsRWxsaXBzZSgtMTQgKyAoaSAlIDIpICogMjgsIDY2IC0gTWF0aC5mbG9vcihpIC8gMikgKiAxOCwgMjgsIDE0KTtcbiAgICBnLnN0cm9rZUVsbGlwc2UoLTE0ICsgKGkgJSAyKSAqIDI4LCA2NiAtIE1hdGguZmxvb3IoaSAvIDIpICogMTgsIDI4LCAxNCk7XG4gIH1cblxuICAvLyBUZWxlc2NvcGUgZHJlYW0gaWNvbiBnbG93aW5nIG9uIHJpZ2h0XG4gIGcubGluZVN0eWxlKDgsIDB4ZTljNDZhLCAxKTtcbiAgZy5iZWdpblBhdGgoKTtcbiAgZy5tb3ZlVG8oNzQsIDE0KTtcbiAgZy5saW5lVG8oMTMyLCAtMjYpO1xuICBnLnN0cm9rZVBhdGgoKTtcbiAgZy5saW5lU3R5bGUoNCwgMHgyYjFiMTIsIDEpO1xuICBnLmJlZ2luUGF0aCgpO1xuICBnLm1vdmVUbyg5NiwgMik7XG4gIGcubGluZVRvKDg0LCA3NCk7XG4gIGcubW92ZVRvKDk2LCAyKTtcbiAgZy5saW5lVG8oMTE0LCA3NCk7XG4gIGcuc3Ryb2tlUGF0aCgpO1xufVxuXG4vKiAxMC4gQklURSBUSEUgQlVMTEVUICovXG5mdW5jdGlvbiBkcmF3Qml0ZUJ1bGxldExpdGVyYWwoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLCB0OiBudW1iZXIpOiB2b2lkIHtcbiAgZHJhd0JhY2tkcm9wKGcsIDB4ZWRlN2Y2LCAweGQxYzRlOSwgMHg5NTc1Y2QsIDg2KTtcbiAgLy8gQ29taWNhbCBjYXJ0b29uIGtuaWdodCBoZWxtZXQgKyBuZXJ2b3VzIGZhY2UgY2hvbXBpbmcgYSBzaGlueSBicmFzcyBjYXBzdWxlXG4gIGNvbnN0IHNoYWtlID0gTWF0aC5zaW4odCAqIDE0KSAqIDIuNTtcbiAgZy5maWxsU3R5bGUoMHg3ODkwOWMsIDEpO1xuICBnLmxpbmVTdHlsZSgzLCBJTkssIDEpO1xuICBnLmZpbGxSb3VuZGVkUmVjdCgtNDIsIDQsIDg0LCA4MiwgMTgpO1xuICBnLnN0cm9rZVJvdW5kZWRSZWN0KC00MiwgNCwgODQsIDgyLCAxOCk7XG4gIGRyYXdDaGFyYWN0ZXJIZWFkKGcsIDAgKyBzaGFrZSwgLTMyLCAzMCwgMHhmNmM1OWYsIDB4NGEyYzFkLCAnbmVydm91cycpO1xuXG4gIC8vIEtuaWdodCBwbHVtZSBvbiB0b3BcbiAgZy5maWxsU3R5bGUoMHhlNzRjM2MsIDEpO1xuICBnLmZpbGxFbGxpcHNlKDAgKyBzaGFrZSwgLTc2LCAzNiwgMjQpO1xuICBnLnN0cm9rZUVsbGlwc2UoMCArIHNoYWtlLCAtNzYsIDM2LCAyNCk7XG5cbiAgLy8gT3ZlcnNpemVkIHNoaW55IGJyYXNzLWFuZC1zaWx2ZXIgY2FydG9vbiBjYXBzdWxlIGhlbGQgbmVhciBtb3V0aFxuICBjb25zdCBib2IgPSBNYXRoLnNpbih0ICogNSkgKiA0O1xuICBnLmZpbGxTdHlsZSgweGQ0YTAxNywgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KC0yOCwgLTE0ICsgYm9iLCA2OCwgMjYsIDEzKTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgtMjgsIC0xNCArIGJvYiwgNjgsIDI2LCAxMyk7XG4gIGcuZmlsbFN0eWxlKDB4YmRjM2M3LCAxKTtcbiAgZy5maWxsUm91bmRlZFJlY3QoMTQsIC0xNCArIGJvYiwgMjYsIDI2LCAxMik7XG4gIGcuc3Ryb2tlUm91bmRlZFJlY3QoMTQsIC0xNCArIGJvYiwgMjYsIDI2LCAxMik7XG5cbiAgLy8gQ2FydG9vbiBzd2VhdCBkcm9wXG4gIGcuZmlsbFN0eWxlKDB4NGNjOWYwLCAxKTtcbiAgZy5maWxsQ2lyY2xlKDQyLCAtNDggKyAoKHQgKiAyNSkgJSAxNiksIDYpO1xufVxuXG5mdW5jdGlvbiBkcmF3Qml0ZUJ1bGxldEZpZ3VyYXRpdmUoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLCB0OiBudW1iZXIpOiB2b2lkIHtcbiAgZHJhd0JhY2tkcm9wKGcsIDB4ZmVmOWU3LCAweGU4ZjhmNSwgMHhjOTljNmUsIDg2KTtcbiAgLy8gRGV0ZXJtaW5lZCBraWQgYnJhdmVseSBjb25xdWVyaW5nIGEgdGlkeSBzdGFjayBvZiBjaG9yZSBib3hlcyB3aXRoIHNwYXJrbGVzXG4gIGNvbnN0IGNoZWVyID0gTWF0aC5zaW4odCAqIDQuNSkgKiA0O1xuICBnLmZpbGxTdHlsZSgweDhlNDRhZCwgMSk7XG4gIGcubGluZVN0eWxlKDMsIElOSywgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KC05NiwgNCAtIGNoZWVyICogMC40LCA1NCwgODAsIDE2KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgtOTYsIDQgLSBjaGVlciAqIDAuNCwgNTQsIDgwLCAxNik7XG4gIGRyYXdDaGFyYWN0ZXJIZWFkKGcsIC02OSwgLTI4IC0gY2hlZXIgKiAwLjQsIDI1LCAweGQ0OWE2YSwgMHgyYjFiMTIsICdwcm91ZCcpO1xuXG4gIC8vIE5lYXRseSBzdGFja2VkIGNvbG9yZnVsIHN0b3JhZ2UgYmluc1xuICBnLmZpbGxTdHlsZSgweDM0OThkYiwgMSk7XG4gIGcuZmlsbFJvdW5kZWRSZWN0KDI0LCAzNCwgODYsIDQ4LCA4KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgyNCwgMzQsIDg2LCA0OCwgOCk7XG4gIGcuZmlsbFN0eWxlKDB4MmVjYzcxLCAxKTtcbiAgZy5maWxsUm91bmRlZFJlY3QoMzQsIC0xMiwgNjYsIDQ0LCA4KTtcbiAgZy5zdHJva2VSb3VuZGVkUmVjdCgzNCwgLTEyLCA2NiwgNDQsIDgpO1xuXG4gIC8vIFNwYXJrbGluZyBjbGVhbiBnbGVhbSBzdGFyc1xuICBkcmF3U3RhcihnLCA2NiwgLTQyICsgY2hlZXIsIDEzLCA1LCA1LCAweGZmZDE2NiwgMSk7XG4gIGRyYXdTdGFyKGcsIDExOCwgNiAtIGNoZWVyLCA5LCA0LCA0LCAweDFhYmM5YywgMC45NSk7XG4gIGRyYXdTdGFyKGcsIDEyLCAtMTYgKyBjaGVlciAqIDAuNSwgOCwgMy41LCA0LCAweGZmZDE2NiwgMC45KTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IElkaW9tRW50cnksIE1pcnJvck1vZGUsIE1pcnJvclJlY3QsIFNjcmVlbk1vZGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgTGFiVUlDYWxsYmFja3Mge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdERpYWw6IChpbmRleDogbnVtYmVyKSA9PiB2b2lkO1xuICBvblN0ZXBEaWFsOiAoZGVsdGE6IG51bWJlcikgPT4gdm9pZDtcbiAgb25DYWxpYnJhdGU6ICgpID0+IHZvaWQ7XG4gIG9uTmV4dElkaW9tOiAoKSA9PiB2b2lkO1xuICBvblJlcXVlc3RIaW50OiAoKSA9PiB2b2lkO1xuICBvblJlcGxheU1vcnBoOiAoKSA9PiB2b2lkO1xuICBvbk9wZW5NdXNldW06ICgpID0+IHZvaWQ7XG4gIG9uQ2xvc2VNdXNldW06ICgpID0+IHZvaWQ7XG4gIG9uSW5zcGVjdElkaW9tOiAoaW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnRSdW46ICgpID0+IHZvaWQ7XG59XG5cbmNvbnN0IERJQUxfQU5HTEVTID0gWy02MCwgLTIwLCAyMCwgNjBdO1xuY29uc3QgQ0hPSUNFX0xFVFRFUlMgPSBbJ0EnLCAnQicsICdDJywgJ0QnXTtcblxuZXhwb3J0IGNsYXNzIExhYlVJIHtcbiAgcHJpdmF0ZSByZWFkb25seSBjYjogTGFiVUlDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFydEJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGh1ZEJhciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNwbGl0U3RhZ2UhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtaXJyb3JPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWlycm9yQmFkZ2UhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtaXJyb3JDYXB0aW9uITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmVwbGF5QnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgb3dsU2Nyb2xsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgb3dsU2Nyb2xsVGV4dCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0cmVha1RvYXN0ITogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWRQcm9ncmVzcyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFN0cmVha1BpcHMhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTdGFtcHMhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRHb2xkZW4hOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXNldW1CdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjYXJkQ2F0ZWdvcnkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYXJkUGhyYXNlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2FyZExlYWQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjYXJkRGlhbG9ndWUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkaWFsTmVlZGxlITogU1ZHRWxlbWVudDtcbiAgcHJpdmF0ZSBkaWFsQ2hvaWNlQnRuczogSFRNTEJ1dHRvbkVsZW1lbnRbXSA9IFtdO1xuICBwcml2YXRlIGRpYWxQcmV2QnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZGlhbE5leHRCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBjYWxpYnJhdGVCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBoaW50QnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZmVlZGJhY2tCYW5uZXIhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIG11c2V1bU1vZGFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbXVzZXVtR3JpZCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG11c2V1bUdvbGRlblNoZWxmITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbXVzZXVtQ2xvc2VCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNvbXBsZXRlTW9kYWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZVN1bW1hcnkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZU11c2V1bUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNvbXBsZXRlUmVwbGF5QnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjdXJyZW50U2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBjdXJyZW50U29sdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgdG9hc3RUaW1lb3V0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IExhYlVJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYiA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmJpbmRFbGVtZW50cygpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRWxlbWVudHMoKTogdm9pZCB7XG4gICAgY29uc3QgcSA9IDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQ+KGlkOiBzdHJpbmcpOiBUID0+IHtcbiAgICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICAgICAgaWYgKCFlbCkgdGhyb3cgbmV3IEVycm9yKGBNaXNzaW5nIFVJIGVsZW1lbnQgIyR7aWR9YCk7XG4gICAgICByZXR1cm4gZWwgYXMgVDtcbiAgICB9O1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBxKCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgdGhpcy5zdGFydEJ0biA9IHEoJ2J0bi1zdGFydCcpO1xuICAgIHRoaXMuaHVkQmFyID0gcSgnaHVkLWJhcicpO1xuICAgIHRoaXMuc3BsaXRTdGFnZSA9IHEoJ3NwbGl0LXN0YWdlJyk7XG4gICAgdGhpcy5taXJyb3JPdmVybGF5ID0gcSgnbWlycm9yLW92ZXJsYXknKTtcbiAgICB0aGlzLm1pcnJvckJhZGdlID0gcSgnbWlycm9yLW1vZGUtYmFkZ2UnKTtcbiAgICB0aGlzLm1pcnJvckNhcHRpb24gPSBxKCdtaXJyb3ItY2FwdGlvbicpO1xuICAgIHRoaXMucmVwbGF5QnRuID0gcSgnYnRuLXJlcGxheS1tb3JwaCcpO1xuICAgIHRoaXMub3dsU2Nyb2xsID0gcSgnb3dsLWNsdWUtc2Nyb2xsJyk7XG4gICAgdGhpcy5vd2xTY3JvbGxUZXh0ID0gcSgnb3dsLWNsdWUtdGV4dCcpO1xuICAgIHRoaXMuc3RyZWFrVG9hc3QgPSBxKCdzdHJlYWstdG9hc3QnKTtcblxuICAgIHRoaXMuaHVkUHJvZ3Jlc3MgPSBxKCdodWQtcHJvZ3Jlc3MnKTtcbiAgICB0aGlzLmh1ZFN0cmVha1BpcHMgPSBxKCdodWQtc3RyZWFrLXBpcHMnKTtcbiAgICB0aGlzLmh1ZFN0YW1wcyA9IHEoJ2h1ZC1zdGFtcHMnKTtcbiAgICB0aGlzLmh1ZEdvbGRlbiA9IHEoJ2h1ZC1nb2xkZW4nKTtcbiAgICB0aGlzLm11c2V1bUJ0biA9IHEoJ2J0bi1tdXNldW0nKTtcbiAgICB0aGlzLm11dGVCdG4gPSBxKCdidG4tbXV0ZScpO1xuXG4gICAgdGhpcy5jYXJkQ2F0ZWdvcnkgPSBxKCdjYXJkLWNhdGVnb3J5Jyk7XG4gICAgdGhpcy5jYXJkUGhyYXNlID0gcSgnY2FyZC1waHJhc2UnKTtcbiAgICB0aGlzLmNhcmRMZWFkID0gcSgnY2FyZC1sZWFkJyk7XG4gICAgdGhpcy5jYXJkRGlhbG9ndWUgPSBxKCdjYXJkLWRpYWxvZ3VlJyk7XG4gICAgdGhpcy5kaWFsTmVlZGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RpYWwtbmVlZGxlLWdyb3VwJykgYXMgdW5rbm93biBhcyBTVkdFbGVtZW50O1xuICAgIHRoaXMuZGlhbFByZXZCdG4gPSBxKCdidG4tZGlhbC1wcmV2Jyk7XG4gICAgdGhpcy5kaWFsTmV4dEJ0biA9IHEoJ2J0bi1kaWFsLW5leHQnKTtcbiAgICB0aGlzLmNhbGlicmF0ZUJ0biA9IHEoJ2J0bi1jYWxpYnJhdGUnKTtcbiAgICB0aGlzLmhpbnRCdG4gPSBxKCdidG4taGludCcpO1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIgPSBxKCdmZWVkYmFjay1iYW5uZXInKTtcblxuICAgIHRoaXMuZGlhbENob2ljZUJ0bnMgPSBbMCwgMSwgMiwgM10ubWFwKChpKSA9PiBxPEhUTUxCdXR0b25FbGVtZW50PihgZGlhbC1jaG9pY2UtJHtpfWApKTtcblxuICAgIHRoaXMubXVzZXVtTW9kYWwgPSBxKCdtdXNldW0tbW9kYWwnKTtcbiAgICB0aGlzLm11c2V1bUdyaWQgPSBxKCdtdXNldW0tZ3JpZCcpO1xuICAgIHRoaXMubXVzZXVtR29sZGVuU2hlbGYgPSBxKCdtdXNldW0tZ29sZGVuLXNoZWxmJyk7XG4gICAgdGhpcy5tdXNldW1DbG9zZUJ0biA9IHEoJ2J0bi1tdXNldW0tY2xvc2UnKTtcblxuICAgIHRoaXMuY29tcGxldGVNb2RhbCA9IHEoJ2NvbXBsZXRlLW1vZGFsJyk7XG4gICAgdGhpcy5jb21wbGV0ZVN1bW1hcnkgPSBxKCdjb21wbGV0ZS1zdW1tYXJ5Jyk7XG4gICAgdGhpcy5jb21wbGV0ZU11c2V1bUJ0biA9IHEoJ2J0bi1jb21wbGV0ZS1tdXNldW0nKTtcbiAgICB0aGlzLmNvbXBsZXRlUmVwbGF5QnRuID0gcSgnYnRuLWNvbXBsZXRlLXJlcGxheScpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuY2Iub25TdGFydCgpO1xuICAgIH0pO1xuXG4gICAgLy8gQWxzbyBhbGxvdyB0YXBwaW5nIGFueXdoZXJlIG9uIHRoZSB0aXRsZSBvdmVybGF5IG9uY2UgcmVhZHlcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5zdGFydEJ0bi5kaXNhYmxlZCAmJiB0aGlzLmN1cnJlbnRTY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5jYi5vblN0YXJ0KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmRpYWxDaG9pY2VCdG5zLmZvckVhY2goKGJ0biwgaWR4KSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU2VsZWN0RGlhbChpZHgpKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZGlhbFByZXZCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RlcERpYWwoLTEpKTtcbiAgICB0aGlzLmRpYWxOZXh0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblN0ZXBEaWFsKDEpKTtcblxuICAgIHRoaXMuY2FsaWJyYXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuY3VycmVudFNvbHZlZCkge1xuICAgICAgICB0aGlzLmNiLm9uTmV4dElkaW9tKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNiLm9uQ2FsaWJyYXRlKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmhpbnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uUmVxdWVzdEhpbnQoKSk7XG4gICAgdGhpcy5yZXBsYXlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uUmVwbGF5TW9ycGgoKSk7XG4gICAgdGhpcy5tdXNldW1CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uT3Blbk11c2V1bSgpKTtcbiAgICB0aGlzLm11c2V1bUNsb3NlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkNsb3NlTXVzZXVtKCkpO1xuICAgIHRoaXMubXV0ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVNdXRlKCkpO1xuXG4gICAgdGhpcy5jb21wbGV0ZU11c2V1bUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25PcGVuTXVzZXVtKCkpO1xuICAgIHRoaXMuY29tcGxldGVSZXBsYXlCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uUmVzdGFydFJ1bigpKTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLmN1cnJlbnRTY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgaWYgKChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSAmJiAhdGhpcy5zdGFydEJ0bi5kaXNhYmxlZCkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmNiLm9uU3RhcnQoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5jdXJyZW50U2NyZWVuID09PSAnbXVzZXVtJykge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuY2Iub25DbG9zZU11c2V1bSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmN1cnJlbnRTY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBpZiAoZS5rZXkgPT09ICdBcnJvd0xlZnQnIHx8IGUua2V5ID09PSAnQXJyb3dVcCcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmNiLm9uU3RlcERpYWwoLTEpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnIHx8IGUua2V5ID09PSAnQXJyb3dEb3duJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuY2Iub25TdGVwRGlhbCgxKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPj0gJzEnICYmIGUua2V5IDw9ICc0Jykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuY2Iub25TZWxlY3REaWFsKE51bWJlcihlLmtleSkgLSAxKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmICh0aGlzLmN1cnJlbnRTb2x2ZWQpIHRoaXMuY2Iub25OZXh0SWRpb20oKTtcbiAgICAgICAgZWxzZSB0aGlzLmNiLm9uQ2FsaWJyYXRlKCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdoJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuY2Iub25SZXF1ZXN0SGludCgpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmNiLm9uT3Blbk11c2V1bSgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldFNjZW5lUmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydEJ0bi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RhcnRCdG4udGV4dENvbnRlbnQgPSAnRW50ZXIgdGhlIExhYic7XG4gIH1cblxuICBwdWJsaWMgc3luY01pcnJvck92ZXJsYXlMYXlvdXQocmVjdDogTWlycm9yUmVjdCk6IHZvaWQge1xuICAgIHRoaXMubWlycm9yT3ZlcmxheS5zdHlsZS5sZWZ0ID0gYCR7cmVjdC54fXB4YDtcbiAgICB0aGlzLm1pcnJvck92ZXJsYXkuc3R5bGUudG9wID0gYCR7cmVjdC55fXB4YDtcbiAgICB0aGlzLm1pcnJvck92ZXJsYXkuc3R5bGUud2lkdGggPSBgJHtyZWN0LndpZHRofXB4YDtcbiAgICB0aGlzLm1pcnJvck92ZXJsYXkuc3R5bGUuaGVpZ2h0ID0gYCR7cmVjdC5oZWlnaHR9cHhgO1xuICB9XG5cbiAgcHVibGljIHNldFNjcmVlbihzY3JlZW46IFNjcmVlbk1vZGUpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRTY3JlZW4gPSBzY3JlZW47XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gPT09ICd0aXRsZScpO1xuICAgIHRoaXMuc3BsaXRTdGFnZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gPT09ICd0aXRsZScpO1xuICAgIHRoaXMubXVzZXVtTW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAnbXVzZXVtJyk7XG4gICAgdGhpcy5jb21wbGV0ZU1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ2dhbWVvdmVyJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZVN0YXRlKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3IE11dGVkJyA6ICdcdUQ4M0RcdUREMEEgU291bmQnO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtcHJlc3NlZCcsIFN0cmluZyhtdXRlZCkpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZUh1ZChcbiAgICBjdXJyZW50SW5kZXg6IG51bWJlcixcbiAgICB0b3RhbDogbnVtYmVyLFxuICAgIHN0cmVhazogbnVtYmVyLFxuICAgIHNvbHZlZENvdW50OiBudW1iZXIsXG4gICAgZ29sZGVuU3RhbXBzOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIHRoaXMuaHVkUHJvZ3Jlc3MudGV4dENvbnRlbnQgPSBgSWRpb20gJHtjdXJyZW50SW5kZXggKyAxfSAvICR7dG90YWx9YDtcbiAgICB0aGlzLmh1ZFN0YW1wcy50ZXh0Q29udGVudCA9IGAke3NvbHZlZENvdW50fS8ke3RvdGFsfWA7XG4gICAgdGhpcy5odWRHb2xkZW4udGV4dENvbnRlbnQgPSBgJHtnb2xkZW5TdGFtcHN9YDtcblxuICAgIGNvbnN0IHN0cmVha1Byb2dyZXNzID0gc3RyZWFrICUgMyA9PT0gMCAmJiBzdHJlYWsgPiAwID8gMyA6IHN0cmVhayAlIDM7XG4gICAgY29uc3QgcGlwcyA9IFswLCAxLCAyXVxuICAgICAgLm1hcCgoaSkgPT4gYDxzcGFuIGNsYXNzPVwic3RyZWFrLXBpcCAke2kgPCBzdHJlYWtQcm9ncmVzcyA/ICdmaWxsZWQnIDogJyd9XCI+XHUyNjA1PC9zcGFuPmApXG4gICAgICAuam9pbignJyk7XG4gICAgdGhpcy5odWRTdHJlYWtQaXBzLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImh1ZC1sYWJlbFwiPlN0cmVhayAke3N0cmVha308L3NwYW4+JHtwaXBzfWA7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVySWRpb20oXG4gICAgZW50cnk6IElkaW9tRW50cnksXG4gICAgZGlhbEluZGV4OiBudW1iZXIsXG4gICAgbWlycm9yTW9kZTogTWlycm9yTW9kZSxcbiAgICBzb2x2ZWQ6IGJvb2xlYW4sXG4gICAgb3dsVmlzaWJsZTogYm9vbGVhbixcbiAgICBpc0xhc3RJZGlvbTogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50U29sdmVkID0gc29sdmVkO1xuICAgIHRoaXMuY2FyZENhdGVnb3J5LnRleHRDb250ZW50ID0gZW50cnkuY2F0ZWdvcnkudG9VcHBlckNhc2UoKTtcbiAgICB0aGlzLmNhcmRDYXRlZ29yeS5kYXRhc2V0LmNhdGVnb3J5ID0gZW50cnkuY2F0ZWdvcnkudG9Mb3dlckNhc2UoKTtcbiAgICB0aGlzLmNhcmRQaHJhc2UudGV4dENvbnRlbnQgPSBgXHUyMDFDJHtlbnRyeS5waHJhc2V9XHUyMDFEYDtcbiAgICB0aGlzLmNhcmRMZWFkLnRleHRDb250ZW50ID0gZW50cnkuc3RvcnlMZWFkO1xuXG4gICAgdGhpcy5jYXJkRGlhbG9ndWUuaW5uZXJIVE1MID0gYCR7ZW50cnkuZGlhbG9ndWVCZWZvcmV9PHNwYW4gY2xhc3M9XCJpZGlvbS1oaWdobGlnaHRcIj4ke2VudHJ5LmRpYWxvZ3VlSGlnaGxpZ2h0fTwvc3Bhbj4ke2VudHJ5LmRpYWxvZ3VlQWZ0ZXJ9YDtcblxuICAgIHRoaXMuZGlhbENob2ljZUJ0bnMuZm9yRWFjaCgoYnRuLCBpKSA9PiB7XG4gICAgICBjb25zdCBsYWJlbFNwYW4gPSBidG4ucXVlcnlTZWxlY3RvcignLmNob2ljZS10ZXh0Jyk7XG4gICAgICBjb25zdCBsZXR0ZXJTcGFuID0gYnRuLnF1ZXJ5U2VsZWN0b3IoJy5jaG9pY2UtbGV0dGVyJyk7XG4gICAgICBpZiAobGV0dGVyU3BhbikgbGV0dGVyU3Bhbi50ZXh0Q29udGVudCA9IENIT0lDRV9MRVRURVJTW2ldO1xuICAgICAgaWYgKGxhYmVsU3BhbikgbGFiZWxTcGFuLnRleHRDb250ZW50ID0gZW50cnkuY2hvaWNlc1tpXTtcblxuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgaSA9PT0gZGlhbEluZGV4KTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdjb3JyZWN0Jywgc29sdmVkICYmIGkgPT09IGVudHJ5LmNvcnJlY3RJbmRleCk7XG4gICAgICBidG4uZGlzYWJsZWQgPSBzb2x2ZWQ7XG4gICAgfSk7XG5cbiAgICB0aGlzLmRpYWxQcmV2QnRuLmRpc2FibGVkID0gc29sdmVkO1xuICAgIHRoaXMuZGlhbE5leHRCdG4uZGlzYWJsZWQgPSBzb2x2ZWQ7XG5cbiAgICBjb25zdCBhbmdsZSA9IERJQUxfQU5HTEVTW2RpYWxJbmRleF0gPz8gMDtcbiAgICBpZiAodGhpcy5kaWFsTmVlZGxlKSB7XG4gICAgICB0aGlzLmRpYWxOZWVkbGUuc2V0QXR0cmlidXRlKCd0cmFuc2Zvcm0nLCBgcm90YXRlKCR7YW5nbGV9IDYwIDYwKWApO1xuICAgIH1cblxuICAgIC8vIE1pcnJvciBuYW1lcGxhdGUgKyBjYXB0aW9uXG4gICAgY29uc3QgaXNGaWcgPSBtaXJyb3JNb2RlID09PSAnZmlndXJhdGl2ZScgfHwgbWlycm9yTW9kZSA9PT0gJ21vcnBoaW5nJztcbiAgICB0aGlzLm1pcnJvckJhZGdlLnRleHRDb250ZW50ID0gaXNGaWcgPyAnRklHVVJBVElWRSBSRUFMSVRZJyA6ICdMSVRFUkFMIENBUlRPT04nO1xuICAgIHRoaXMubWlycm9yQmFkZ2UuY2xhc3NMaXN0LnRvZ2dsZSgnZmlndXJhdGl2ZScsIGlzRmlnKTtcbiAgICB0aGlzLm1pcnJvckNhcHRpb24udGV4dENvbnRlbnQgPSBpc0ZpZyA/IGVudHJ5LmZpZ3VyYXRpdmVDYXB0aW9uIDogZW50cnkubGl0ZXJhbENhcHRpb247XG4gICAgdGhpcy5yZXBsYXlCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNvbHZlZCk7XG5cbiAgICAvLyBPd2wgcmh5bWluZyBjbHVlIHNjcm9sbFxuICAgIHRoaXMub3dsU2Nyb2xsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFvd2xWaXNpYmxlKTtcbiAgICB0aGlzLm93bFNjcm9sbFRleHQudGV4dENvbnRlbnQgPSBlbnRyeS5vd2xSaHltZTtcblxuICAgIC8vIEFjdGlvbiBidXR0b25zXG4gICAgaWYgKHNvbHZlZCkge1xuICAgICAgdGhpcy5jYWxpYnJhdGVCdG4udGV4dENvbnRlbnQgPSBpc0xhc3RJZGlvbSA/ICdGaW5pc2ggJiBDZWxlYnJhdGUgXHUyNjA1JyA6ICdOZXh0IElkaW9tIFx1MjE5Mic7XG4gICAgICB0aGlzLmNhbGlicmF0ZUJ0bi5jbGFzc0xpc3QuYWRkKCdpcy1uZXh0Jyk7XG4gICAgICB0aGlzLmhpbnRCdG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNhbGlicmF0ZUJ0bi50ZXh0Q29udGVudCA9ICdDYWxpYnJhdGUgTWlycm9yISc7XG4gICAgICB0aGlzLmNhbGlicmF0ZUJ0bi5jbGFzc0xpc3QucmVtb3ZlKCdpcy1uZXh0Jyk7XG4gICAgICB0aGlzLmhpbnRCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0RmVlZGJhY2sobWVzc2FnZTogc3RyaW5nLCBraW5kOiAnbmV1dHJhbCcgfCAnc3VjY2VzcycgfCAndHJ5YWdhaW4nKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lci50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lci5jbGFzc05hbWUgPSBgZmVlZGJhY2stYmFubmVyICR7a2luZH1gO1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIW1lc3NhZ2UpO1xuICB9XG5cbiAgcHVibGljIHNob3dTdHJlYWtUb2FzdCh0ZXh0OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnN0cmVha1RvYXN0LnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLnN0cmVha1RvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZW91dCAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZW91dCk7XG4gICAgfVxuICAgIHRoaXMudG9hc3RUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5zdHJlYWtUb2FzdC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9LCAyODAwKTtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXJNdXNldW0oaWRpb21zOiBJZGlvbUVudHJ5W10sIHNvbHZlZElkczogU2V0PHN0cmluZz4sIGdvbGRlblN0YW1wczogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gR29sZGVuIFN0cmVhayBNZWRhbHMgc2hlbGZcbiAgICBpZiAoZ29sZGVuU3RhbXBzID4gMCkge1xuICAgICAgY29uc3QgbWVkYWxzID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogZ29sZGVuU3RhbXBzIH0sIChfLCBpZHgpID0+IHtcbiAgICAgICAgcmV0dXJuIGA8ZGl2IGNsYXNzPVwiZ29sZGVuLW1lZGFsLWNoaXBcIj48aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL2dvbGRlbl9zdGFtcC5wbmdcIiBhbHQ9XCJHb2xkZW4gU3RyZWFrIFN0YW1wXCIgLz48c3Bhbj4zLVN0cmVhayBCb251cyAjJHtpZHggKyAxfTwvc3Bhbj48L2Rpdj5gO1xuICAgICAgfSkuam9pbignJyk7XG4gICAgICB0aGlzLm11c2V1bUdvbGRlblNoZWxmLmlubmVySFRNTCA9IGA8ZGl2IGNsYXNzPVwic2hlbGYtdGl0bGVcIj5Hb2xkZW4gU3RyZWFrIE1lZGFscyAoJHtnb2xkZW5TdGFtcHN9KTwvZGl2PjxkaXYgY2xhc3M9XCJnb2xkZW4tbWVkYWwtcm93XCI+JHttZWRhbHN9PC9kaXY+YDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tdXNldW1Hb2xkZW5TaGVsZi5pbm5lckhUTUwgPSBgPGRpdiBjbGFzcz1cInNoZWxmLXRpdGxlXCI+R29sZGVuIFN0cmVhayBNZWRhbHM8L2Rpdj48ZGl2IGNsYXNzPVwic2hlbGYtZW1wdHlcIj5NYXRjaCAzIGlkaW9tcyBpbiBhIHJvdyB3aXRob3V0IHVzaW5nIE93bCBDbHVlcyB0byBlYXJuIGEgR29sZGVuIFN0cmVhayBNZWRhbCE8L2Rpdj5gO1xuICAgIH1cblxuICAgIC8vIEFsbCAxMCBDb2xsZWN0b3IgU3RhbXAgcGxhcXVlc1xuICAgIHRoaXMubXVzZXVtR3JpZC5pbm5lckhUTUwgPSBpZGlvbXNcbiAgICAgIC5tYXAoKGl0ZW0sIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCB1bmxvY2tlZCA9IHNvbHZlZElkcy5oYXMoaXRlbS5pZCk7XG4gICAgICAgIGlmICghdW5sb2NrZWQpIHtcbiAgICAgICAgICByZXR1cm4gYFxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm11c2V1bS1jYXJkIGxvY2tlZFwiPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwibXVzZXVtLXN0YW1wLXNsb3QgbG9ja2VkLXNsb3RcIj4/PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtdXNldW0tY2FyZC1ib2R5XCI+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm11c2V1bS1jYXRcIj4ke2l0ZW0uY2F0ZWdvcnl9ICMke2lkeCArIDF9PC9kaXY+XG4gICAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm11c2V1bS1waHJhc2VcIj5VbmNoYXJ0ZWQgRXhwcmVzc2lvbjwvZGl2PlxuICAgICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtdXNldW0tZGVzY1wiPkNhbGlicmF0ZSB0aGlzIGlkaW9tIGluIHRoZSBNaXJyb3IgTGFiIHRvIHVubG9jayBpdHMgY29sbGVjdG9yIHN0YW1wLjwvZGl2PlxuICAgICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIGA7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibXVzZXVtLWNhcmQgdW5sb2NrZWRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtdXNldW0tc3RhbXAtc2xvdFwiPlxuICAgICAgICAgICAgICA8aW1nIHNyYz1cImFzc2V0cy9zcHJpdGVzL3N0YW1wX2JhZGdlLnBuZ1wiIGFsdD1cIiR7aXRlbS5zdGFtcFRpdGxlfVwiIC8+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtdXNldW0tY2FyZC1ib2R5XCI+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtdXNldW0tY2F0XCI+JHtpdGVtLmNhdGVnb3J5fSBcdTAwQjcgJHtpdGVtLnN0YW1wVGl0bGV9PC9kaXY+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtdXNldW0tcGhyYXNlXCI+XHUyMDFDJHtpdGVtLnBocmFzZX1cdTIwMUQ8L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm11c2V1bS1kZXNjXCI+PHN0cm9uZz5NZWFuaW5nOjwvc3Ryb25nPiAke2l0ZW0uY2hvaWNlc1tpdGVtLmNvcnJlY3RJbmRleF19PC9kaXY+XG4gICAgICAgICAgICAgIDxidXR0b24gY2xhc3M9XCJidG4taW5zcGVjdC1taW5pXCIgZGF0YS1pbnNwZWN0LWluZGV4PVwiJHtpZHh9XCI+SW5zcGVjdCBpbiBNaXJyb3I8L2J1dHRvbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcblxuICAgIHRoaXMubXVzZXVtR3JpZC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignW2RhdGEtaW5zcGVjdC1pbmRleF0nKS5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgaWR4ID0gTnVtYmVyKGJ0bi5kYXRhc2V0Lmluc3BlY3RJbmRleCk7XG4gICAgICAgIHRoaXMuY2Iub25JbnNwZWN0SWRpb20oaWR4KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHJlbmRlckNvbXBsZXRlKHNjb3JlOiBudW1iZXIsIHNvbHZlZENvdW50OiBudW1iZXIsIHRvdGFsOiBudW1iZXIsIGdvbGRlblN0YW1wczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jb21wbGV0ZVN1bW1hcnkuaW5uZXJIVE1MID0gYFxuICAgICAgWW91IGNhbGlicmF0ZWQgPHN0cm9uZz4ke3NvbHZlZENvdW50fSAvICR7dG90YWx9PC9zdHJvbmc+IGV4cHJlc3Npb25zLCBlYXJuZWRcbiAgICAgIDxzdHJvbmc+JHtnb2xkZW5TdGFtcHN9PC9zdHJvbmc+IEdvbGRlbiBTdHJlYWsgTWVkYWwke2dvbGRlblN0YW1wcyA9PT0gMSA/ICcnIDogJ3MnfSxcbiAgICAgIGFuZCBzY29yZWQgPHN0cm9uZz4ke3Njb3JlfTwvc3Ryb25nPiBUcmFuc2xhdG9yIFBvaW50cyFcbiAgICBgO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FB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
