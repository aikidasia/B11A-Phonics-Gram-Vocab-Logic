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

  // src/stories.ts
  var STORIES = [
    {
      id: "pancake_expedition",
      shortLabel: "1. Pancakes (4)",
      title: "The Sky-High Pancake Expedition",
      gradeTag: "Grade 2\u20133",
      panels: [
        {
          id: "p1_1",
          orderIndex: 0,
          image: "assets/panels/p1_1.jpg",
          caption: "Pip whisked flour, milk, and blueberries in a giant yellow mixing bowl.",
          actionPop: "WHISK!",
          orderHint: "Mixing the batter always happens right at the start of a recipe (Slot 1)!"
        },
        {
          id: "p1_2",
          orderIndex: 1,
          image: "assets/panels/p1_2.jpg",
          caption: "He poured golden batter onto the hot griddle until tiny bubbles popped.",
          actionPop: "SIZZLE!",
          orderHint: "Pip pours the batter right after whisking it (Slot 2)."
        },
        {
          id: "p1_3",
          orderIndex: 2,
          image: "assets/panels/p1_3.jpg",
          caption: "A cheeky squirrel peeked through the window and reached for a pancake!",
          actionPop: "YOINK?!",
          orderHint: "The squirrel sneaks in right after the pancakes are cooked (Slot 3)."
        },
        {
          id: "p1_4",
          orderIndex: 3,
          image: "assets/panels/p1_4.jpg",
          caption: "Pip shared a warm, syrupy stack with his new squirrel friend on the porch.",
          actionPop: "YUM!",
          orderHint: "Sharing the finished pancakes on the porch wraps up the story (Slot 4)!"
        }
      ],
      bridges: [
        {
          gapIndex: 0,
          options: [
            {
              word: "Next",
              isCorrect: true,
              feedback: 'Smooth weld! "Next" shows pouring the batter follows right after mixing.'
            },
            {
              word: "Finally",
              isCorrect: false,
              feedback: 'Time clash: "Finally" belongs at the very end of the story, not near the beginning!'
            },
            {
              word: "However",
              isCorrect: false,
              feedback: 'Logic clash: "However" introduces an opposite or surprise, but cooking follows mixing naturally.'
            },
            {
              word: "Meanwhile",
              isCorrect: false,
              feedback: 'Time clash: "Meanwhile" means happening at the same time\u2014Pip had to finish mixing first!'
            }
          ]
        },
        {
          gapIndex: 1,
          options: [
            {
              word: "Suddenly",
              isCorrect: true,
              feedback: 'Crisp weld! "Suddenly" signals the surprise arrival of the cheeky squirrel!'
            },
            {
              word: "First",
              isCorrect: false,
              feedback: 'Time clash: "First" starts a story\u2014we are already in the middle of cooking!'
            },
            {
              word: "Finally",
              isCorrect: false,
              feedback: 'Time clash: "Finally" is for the last event, but there is still one more panel after this.'
            },
            {
              word: "Consequently",
              isCorrect: false,
              feedback: 'Logic clash: "Consequently" means a direct result\u2014cooking batter did not force the squirrel to climb in!'
            }
          ]
        },
        {
          gapIndex: 2,
          options: [
            {
              word: "Finally",
              isCorrect: true,
              feedback: 'Golden weld! "Finally" brings the pancake adventure to a cozy ending.'
            },
            {
              word: "First",
              isCorrect: false,
              feedback: 'Time clash: "First" belongs at the opening step, not the final panel!'
            },
            {
              word: "Before",
              isCorrect: false,
              feedback: 'Time clash: "Before" points backward in time, but porch sharing happens last.'
            },
            {
              word: "Meanwhile",
              isCorrect: false,
              feedback: "Time clash: Pip invited the squirrel to the porch after catching him, not at the exact same moment."
            }
          ]
        }
      ],
      plotTwist: {
        title: "THE SYRUP VOLCANO!",
        introText: "Whoa! Slot 3 just changed: Pip bumped the syrup jug and flooded the counter! Re-weld the bridges so the story still makes sense!",
        replaceSlotIndex: 2,
        twistPanel: {
          id: "p1_twist",
          orderIndex: 2,
          image: "assets/panels/p1_twist.jpg",
          caption: "Pip bumped the syrup jug, sending a sticky amber wave across the counter!",
          actionPop: "SPLOSH!",
          orderHint: "The syrup volcano erupts right in Slot 3!"
        },
        updatedBridges: [
          {
            gapIndex: 1,
            options: [
              {
                word: "Suddenly",
                isCorrect: true,
                feedback: 'Spot on! "Suddenly" sets up the unexpected syrup spill!'
              },
              {
                word: "Finally",
                isCorrect: false,
                feedback: 'Time clash: "Finally" belongs at the ending, not during a mid-story mishap!'
              },
              {
                word: "First",
                isCorrect: false,
                feedback: 'Time clash: "First" only introduces the very first step.'
              },
              {
                word: "In summary",
                isCorrect: false,
                feedback: 'Logic clash: "In summary" recaps an ending, not a sudden kitchen splash!'
              }
            ]
          },
          {
            gapIndex: 2,
            options: [
              {
                word: "However",
                isCorrect: true,
                feedback: "Brilliant contrast! Even though the syrup spilled, Pip still saved the porch snack!"
              },
              {
                word: "First",
                isCorrect: false,
                feedback: 'Time clash: "First" cannot bridge into the last panel of the strip!'
              },
              {
                word: "Before",
                isCorrect: false,
                feedback: "Time clash: Sharing the stack happens after the mess, not before it."
              },
              {
                word: "Meanwhile",
                isCorrect: false,
                feedback: "Logic clash: Pip cannot spill syrup in the kitchen and eat peacefully on the porch at the exact same time!"
              }
            ]
          }
        ]
      }
    },
    {
      id: "clockwork_lemonade",
      shortLabel: "2. Lemonade (5)",
      title: "The Clockwork Lemonade Stand",
      gradeTag: "Grade 3\u20134",
      panels: [
        {
          id: "p2_1",
          orderIndex: 0,
          image: "assets/panels/p2_1.jpg",
          caption: "Maya sketched a blueprint and bolted brass gears onto her lemonade stand.",
          actionPop: "CLANK!",
          orderHint: "Building the lemonade stand from blueprints comes first (Slot 1)!"
        },
        {
          id: "p2_2",
          orderIndex: 1,
          image: "assets/panels/p2_2.jpg",
          caption: "She loaded fresh yellow lemons into the funnel and turned the big crank.",
          actionPop: "CRANK!",
          orderHint: "Maya loads lemons into the stand right after building it (Slot 2)."
        },
        {
          id: "p2_3",
          orderIndex: 2,
          image: "assets/panels/p2_3.jpg",
          caption: "A long line of thirsty neighbors gathered on the sidewalk with coins ready.",
          actionPop: "BUZZ!",
          orderHint: "Neighbors line up while Maya is cranking the lemonade machine (Slot 3)."
        },
        {
          id: "p2_4",
          orderIndex: 3,
          image: "assets/panels/p2_4.jpg",
          caption: "The over-wound spring snapped and sprayed fizzy lemonade high in the air!",
          actionPop: "WHOOSH!",
          orderHint: "The lemonade fountain erupts right before everyone catches it (Slot 4)."
        },
        {
          id: "p2_5",
          orderIndex: 4,
          image: "assets/panels/p2_5.jpg",
          caption: "Everyone laughed and held up cups to catch the sparkling lemonade shower.",
          actionPop: "SPLASH!",
          orderHint: "Catching the lemonade shower in cups is the joyful ending (Slot 5)!"
        }
      ],
      bridges: [
        {
          gapIndex: 0,
          options: [
            {
              word: "Afterward",
              isCorrect: true,
              feedback: 'Clean weld! "Afterward" shows Maya loads lemons once the stand is built.'
            },
            {
              word: "However",
              isCorrect: false,
              feedback: 'Logic clash: "However" signals a contrast, but loading lemons is the next planned step.'
            },
            {
              word: "Finally",
              isCorrect: false,
              feedback: 'Time clash: "Finally" belongs at the end\u2014there are three more panels to go!'
            },
            {
              word: "Consequently",
              isCorrect: false,
              feedback: 'Logic clash: Bolting gears lets her use the stand, but "Afterward" fits the step-by-step sequence.'
            }
          ]
        },
        {
          gapIndex: 1,
          options: [
            {
              word: "Meanwhile",
              isCorrect: true,
              feedback: 'Awesome weld! "Meanwhile" shows neighbors lining up while Maya cranks the machine!'
            },
            {
              word: "Finally",
              isCorrect: false,
              feedback: 'Time clash: "Finally" wraps up the story, not the middle!'
            },
            {
              word: "First",
              isCorrect: false,
              feedback: 'Time clash: "First" only starts the sequence at Slot 1.'
            },
            {
              word: "However",
              isCorrect: false,
              feedback: "Logic clash: Thirsty customers lining up is not a contradiction to making lemonade!"
            }
          ]
        },
        {
          gapIndex: 2,
          options: [
            {
              word: "Suddenly",
              isCorrect: true,
              feedback: 'Electric weld! "Suddenly" introduces the snapping spring surprise!'
            },
            {
              word: "First",
              isCorrect: false,
              feedback: 'Time clash: "First" cannot appear near the end of the track.'
            },
            {
              word: "Finally",
              isCorrect: false,
              feedback: "Time clash: There is still one more panel showing how everyone reacts!"
            },
            {
              word: "For example",
              isCorrect: false,
              feedback: 'Logic clash: "For example" lists an illustration, not a sudden mechanical snap!'
            }
          ]
        },
        {
          gapIndex: 3,
          options: [
            {
              word: "Consequently",
              isCorrect: true,
              feedback: 'Master weld! "Consequently" links cause (fountain) to effect (catching cups)!'
            },
            {
              word: "Before",
              isCorrect: false,
              feedback: "Time clash: Kids could not catch the lemonade shower before it sprayed!"
            },
            {
              word: "First",
              isCorrect: false,
              feedback: 'Time clash: "First" starts a story, not the final payoff.'
            },
            {
              word: "However",
              isCorrect: false,
              feedback: "Logic clash: Holding up cups is a direct result of the lemonade shower, not an opposite!"
            }
          ]
        }
      ],
      plotTwist: {
        title: "THE RAINCLOUD SABOTAGE!",
        introText: "Twist alert! Instead of a lemonade fountain, a surprise summer raincloud pours on Slot 4! Re-weld Bridges 3 and 4 to match!",
        replaceSlotIndex: 3,
        twistPanel: {
          id: "p2_twist",
          orderIndex: 3,
          image: "assets/panels/p2_twist.jpg",
          caption: "A surprise summer raincloud rolled overhead and poured cool raindrops onto the stand!",
          actionPop: "DRIP-DROP!",
          orderHint: "The surprise raincloud arrives in Slot 4!"
        },
        updatedBridges: [
          {
            gapIndex: 2,
            options: [
              {
                word: "However",
                isCorrect: true,
                feedback: "Sharp contrast! Customers lined up for a sunny treat\u2014HOWEVER, a raincloud rolled in!"
              },
              {
                word: "First",
                isCorrect: false,
                feedback: 'Time clash: "First" belongs at the beginning of the comic.'
              },
              {
                word: "Finally",
                isCorrect: false,
                feedback: "Time clash: There is still one more panel after the raincloud!"
              },
              {
                word: "Therefore",
                isCorrect: false,
                feedback: "Logic clash: Neighbors lining up did not cause a raincloud to appear!"
              }
            ]
          },
          {
            gapIndex: 3,
            options: [
              {
                word: "Even so",
                isCorrect: true,
                feedback: 'Superb weld! "Even so" shows everyone kept laughing and celebrating despite the rain!'
              },
              {
                word: "First",
                isCorrect: false,
                feedback: 'Time clash: "First" cannot introduce the last panel!'
              },
              {
                word: "Before",
                isCorrect: false,
                feedback: 'Time clash: "Before" points backward instead of wrapping up the scene.'
              },
              {
                word: "Because",
                isCorrect: false,
                feedback: 'Logic clash: Rain normally sends people inside\u2014you need a contrast word like "Even so"!'
              }
            ]
          }
        ]
      }
    },
    {
      id: "moonpie_rescue",
      shortLabel: "3. Moon-Pie (6)",
      title: "The Midnight Moon-Pie Rescue",
      gradeTag: "Grade 4\u20135",
      panels: [
        {
          id: "p3_1",
          orderIndex: 0,
          image: "assets/panels/p3_1.jpg",
          caption: "Barnaby packed the warm moon-pie into a brass lantern basket at sunset.",
          actionPop: "CLICK!",
          orderHint: "Packing the moon-pie in the bakery happens first (Slot 1)!"
        },
        {
          id: "p3_2",
          orderIndex: 1,
          image: "assets/panels/p3_2.jpg",
          caption: "He launched his glider off the bakery roof and soared above the sleepy town.",
          actionPop: "SOAR!",
          orderHint: "Barnaby takes off from the roof right after packing (Slot 2)."
        },
        {
          id: "p3_3",
          orderIndex: 2,
          image: "assets/panels/p3_3.jpg",
          caption: "Down below, the lighthouse keeper squinted into the thick harbor fog.",
          actionPop: "HMMM...",
          orderHint: "Meanwhile, the lighthouse keeper watches the foggy sky (Slot 3)."
        },
        {
          id: "p3_4",
          orderIndex: 3,
          image: "assets/panels/p3_4.jpg",
          caption: "A gust of salty sea wind rattled Barnaby\u2019s wings and blew him off course!",
          actionPop: "GUST!",
          orderHint: "The gust of wind hits mid-flight before Barnaby opens the lantern (Slot 4)."
        },
        {
          id: "p3_5",
          orderIndex: 4,
          image: "assets/panels/p3_5.jpg",
          caption: "Barnaby flipped open the lantern lid so the pie\u2019s golden glow cut the mist.",
          actionPop: "GLEAM!",
          orderHint: "Opening the glowing lantern solves the fog problem right before landing (Slot 5)."
        },
        {
          id: "p3_6",
          orderIndex: 5,
          image: "assets/panels/p3_6.jpg",
          caption: "Guided by the warm beam, he landed safely and shared the moon-pie by the sea.",
          actionPop: "HOORAY!",
          orderHint: "Landing safely and sharing the moon-pie is the grand finale (Slot 6)!"
        }
      ],
      bridges: [
        {
          gapIndex: 0,
          options: [
            {
              word: "Next",
              isCorrect: true,
              feedback: 'Smooth weld! "Next" connects packing the basket to launching the glider.'
            },
            {
              word: "However",
              isCorrect: false,
              feedback: "Logic clash: Launching the glider continues Barnaby\u2019s plan rather than opposing it."
            },
            {
              word: "Finally",
              isCorrect: false,
              feedback: 'Time clash: "Finally" belongs at the end of a 6-panel adventure!'
            },
            {
              word: "Consequently",
              isCorrect: false,
              feedback: "Logic clash: Packing a pie does not force a glider to launch\u2014use a time-order word!"
            }
          ]
        },
        {
          gapIndex: 1,
          options: [
            {
              word: "Meanwhile",
              isCorrect: true,
              feedback: 'Spot on! "Meanwhile" shifts to the lighthouse keeper watching at the same time!'
            },
            {
              word: "Finally",
              isCorrect: false,
              feedback: "Time clash: The rescue is only halfway started!"
            },
            {
              word: "First",
              isCorrect: false,
              feedback: 'Time clash: "First" only opens Panel 1.'
            },
            {
              word: "Therefore",
              isCorrect: false,
              feedback: "Logic clash: Barnaby soaring over town did not cause thick harbor fog!"
            }
          ]
        },
        {
          gapIndex: 2,
          options: [
            {
              word: "Suddenly",
              isCorrect: true,
              feedback: 'Dramatic weld! "Suddenly" signals the sharp gust of sea wind!'
            },
            {
              word: "Finally",
              isCorrect: false,
              feedback: "Time clash: Two more panels still follow the wind gust!"
            },
            {
              word: "First",
              isCorrect: false,
              feedback: 'Time clash: "First" cannot go in the middle of the flight.'
            },
            {
              word: "In conclusion",
              isCorrect: false,
              feedback: 'Logic clash: "In conclusion" wraps up a story, not a sudden mid-air storm!'
            }
          ]
        },
        {
          gapIndex: 3,
          options: [
            {
              word: "Therefore",
              isCorrect: true,
              feedback: "Smart logic weld! Because the wind blew him into fog, he opened the glowing lantern!"
            },
            {
              word: "First",
              isCorrect: false,
              feedback: 'Time clash: "First" only belongs at the start.'
            },
            {
              word: "Before",
              isCorrect: false,
              feedback: "Time clash: Barnaby opened the lantern after the wind gust, not before."
            },
            {
              word: "Finally",
              isCorrect: false,
              feedback: "Time clash: He still has to land and share the moon-pie in Slot 6!"
            }
          ]
        },
        {
          gapIndex: 4,
          options: [
            {
              word: "Finally",
              isCorrect: true,
              feedback: 'Golden finale weld! "Finally" lands the midnight moon-pie rescue!'
            },
            {
              word: "First",
              isCorrect: false,
              feedback: 'Time clash: "First" opens a story, never the last panel!'
            },
            {
              word: "Meanwhile",
              isCorrect: false,
              feedback: "Time clash: Sharing pie on the porch happens after cutting through the mist."
            },
            {
              word: "However",
              isCorrect: false,
              feedback: "Logic clash: Landing safely is the happy result of the light beam, not a contrast!"
            }
          ]
        }
      ],
      plotTwist: {
        title: "THE SLEEPY SEAGULL!",
        introText: "Wild twist! In Slot 4, a giant sleepy seagull perches right on Barnaby\u2019s wing! Re-weld Bridges 3 and 4 to guide them safely home!",
        replaceSlotIndex: 3,
        twistPanel: {
          id: "p3_twist",
          orderIndex: 3,
          image: "assets/panels/p3_twist.jpg",
          caption: "A giant sleepy seagull mistook the glider for a cloud and perched on the wing!",
          actionPop: "SQUAWK!",
          orderHint: "The sleepy seagull lands on the glider wing in Slot 4!"
        },
        updatedBridges: [
          {
            gapIndex: 2,
            options: [
              {
                word: "Suddenly",
                isCorrect: true,
                feedback: 'Crisp weld! "Suddenly" introduces the surprise seagull passenger!'
              },
              {
                word: "First",
                isCorrect: false,
                feedback: 'Time clash: "First" belongs at the very start of the strip.'
              },
              {
                word: "Finally",
                isCorrect: false,
                feedback: "Time clash: There are still two panels left after the seagull lands!"
              },
              {
                word: "In summary",
                isCorrect: false,
                feedback: 'Logic clash: "In summary" closes an essay, not a surprise mid-air visitor!'
              }
            ]
          },
          {
            gapIndex: 3,
            options: [
              {
                word: "Consequently",
                isCorrect: true,
                feedback: "Brilliant cause-and-effect weld! Because the seagull tilted them in the fog, Barnaby lit the lantern!"
              },
              {
                word: "First",
                isCorrect: false,
                feedback: 'Time clash: "First" cannot go between Slots 4 and 5!'
              },
              {
                word: "Before",
                isCorrect: false,
                feedback: "Time clash: Opening the lantern happens as a response after the seagull lands."
              },
              {
                word: "Finally",
                isCorrect: false,
                feedback: "Time clash: Slot 6 is still waiting for the finale!"
              }
            ]
          }
        ]
      }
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
  var StudioAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "comic_flow_track_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async unlockAndStart() {
      try {
        await this.mgr.unlock();
        if (!this.loaded) {
          this.loaded = true;
          await this.mgr.load({
            bgm: "assets/audio/bgm_studio.mp3",
            pickup: "assets/audio/sfx_pickup.wav",
            snap: "assets/audio/sfx_snap.wav",
            weld: "assets/audio/sfx_weld.wav",
            clash: "assets/audio/sfx_clash.wav",
            twist: "assets/audio/sfx_twist.wav",
            page_turn: "assets/audio/sfx_page_turn.wav",
            fanfare: "assets/audio/sfx_fanfare.wav",
            click: "assets/audio/sfx_click.wav"
          });
        }
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.mgr.playBgm("bgm", { loop: true, fadeMs: 600 });
        }
      } catch {
      }
    }
    play(key, opts) {
      if (!this.loaded) return;
      this.mgr.playSfx(key, {
        volume: opts?.volume ?? 0.8,
        jitter: opts?.jitter ?? 0.05
      });
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var studioAudio = new StudioAudio();

  // src/fxCanvas.ts
  var FxCanvas = class {
    canvas;
    ctx;
    width = 1;
    height = 1;
    particles = [];
    dust = [];
    time = 0;
    paused = false;
    rafId = 0;
    lastTs = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("2D context unavailable");
      this.ctx = ctx;
      this.resize();
      this.initDust();
      window.addEventListener("resize", this.resize);
      this.lastTs = performance.now();
      this.loop(this.lastTs);
    }
    resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    initDust() {
      this.dust = [];
      for (let i = 0; i < 24; i++) {
        this.dust.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: 1.5 + Math.random() * 2.5,
          vx: 6 + Math.random() * 10,
          vy: -3 + Math.random() * 6,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    setPaused(p) {
      this.paused = p;
    }
    burstWeld(x, y) {
      const colors = ["#1d9a8c", "#ffd166", "#f29f24", "#ffffff"];
      for (let i = 0; i < 20; i++) {
        const ang = Math.PI * 2 * i / 20 + (Math.random() - 0.5) * 0.25;
        const spd = 85 + Math.random() * 165;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          size: 5 + Math.random() * 5,
          color: colors[i % colors.length],
          alpha: 1,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 9,
          shape: i % 3 === 0 ? "star" : "spark"
        });
      }
    }
    burstClash(x, y) {
      const colors = ["#e85d4a", "#f29f24", "#b93a2b"];
      for (let i = 0; i < 14; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 130;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          size: 6 + Math.random() * 5,
          color: colors[i % colors.length],
          alpha: 1,
          life: 0,
          maxLife: 0.42 + Math.random() * 0.25,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 12,
          shape: "zigzag"
        });
      }
    }
    burstCelebration() {
      const colors = ["#1d9a8c", "#f29f24", "#e85d4a", "#ffd166", "#fdf6e6"];
      for (let i = 0; i < 56; i++) {
        const x = this.width * (0.15 + Math.random() * 0.7);
        const y = this.height * (0.15 + Math.random() * 0.25);
        const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
        const spd = 120 + Math.random() * 240;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          size: 6 + Math.random() * 6,
          color: colors[i % colors.length],
          alpha: 1,
          life: 0,
          maxLife: 1.1 + Math.random() * 0.7,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 10,
          shape: i % 4 === 0 ? "star" : "confetti"
        });
      }
    }
    step(dt) {
      const clampedDt = Math.min(dt, 0.05);
      this.time += clampedDt;
      for (const d of this.dust) {
        d.x += d.vx * clampedDt;
        d.y += (d.vy + Math.sin(this.time * 1.4 + d.phase) * 4) * clampedDt;
        if (d.x > this.width + 10) d.x = -10;
        if (d.y < -10) d.y = this.height + 10;
        if (d.y > this.height + 10) d.y = -10;
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += clampedDt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        p.vy += (p.shape === "confetti" ? 280 : 210) * clampedDt;
        p.vx *= 0.985;
        p.rotation += p.vRot * clampedDt;
        p.alpha = 1 - p.life / p.maxLife;
      }
      this.render();
    }
    render() {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      for (const d of this.dust) {
        const pulse = 0.22 + 0.16 * Math.sin(this.time * 2 + d.phase);
        ctx.fillStyle = `rgba(255, 241, 198, ${pulse.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = "#2b2118";
        ctx.lineWidth = 1.5;
        if (p.shape === "confetti") {
          ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
          ctx.strokeRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
        } else if (p.shape === "star") {
          this.drawStar(ctx, p.size);
          ctx.fill();
          ctx.stroke();
        } else if (p.shape === "zigzag") {
          ctx.beginPath();
          ctx.moveTo(-p.size, -p.size * 0.4);
          ctx.lineTo(-p.size * 0.2, p.size * 0.4);
          ctx.lineTo(p.size * 0.3, -p.size * 0.4);
          ctx.lineTo(p.size, p.size * 0.4);
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 3;
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    drawStar(ctx, r) {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : r * 0.42;
        const a = Math.PI * i / 4;
        const sx = Math.cos(a) * rad;
        const sy = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
    }
    loop = (ts) => {
      const dt = (ts - this.lastTs) / 1e3;
      this.lastTs = ts;
      if (!this.paused) {
        this.step(dt);
      }
      this.rafId = requestAnimationFrame(this.loop);
    };
    dispose() {
      cancelAnimationFrame(this.rafId);
      window.removeEventListener("resize", this.resize);
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    completedStories: [],
    completedTwists: [],
    lastStoryIndex: 0
  };
  var ComicFlowGame = class {
    fx;
    save = structuredClone(DEFAULT_SAVE);
    screen = "title";
    paused = false;
    storyIndex = 0;
    twistActive = false;
    score = 0;
    lives = 3;
    // Current story working state
    slots = [];
    tray = [];
    bridges = [];
    storySolvedOnce = false;
    twistSolvedOnce = false;
    // Selection & Drag state
    selectedPanelId = null;
    dragState = null;
    // Active transition picker bridge index
    activeBridgeIndex = null;
    // Playback state
    playbackStep = 0;
    playbackTimer = 0;
    playbackAuto = true;
    playbackRafLast = 0;
    gamepadScrollCooldown = 0;
    // DOM refs
    elStoryTabs;
    elStoryTitle;
    elTwistBadge;
    elFeedback;
    elPanelsCount;
    elBridgesCount;
    elScoreVal;
    elTrackViewport;
    elTrackRail;
    elTrackSlider;
    elTrayCards;
    elTrayTip;
    elDragGhost;
    elBtnPlayComic;
    elBtnTwist;
    elBtnMute;
    elBtnReset;
    elTitleOverlay;
    // Modals
    elPickerModal;
    elPickerTitle;
    elPickerContext;
    elPickerOptions;
    elPickerHint;
    elTheaterModal;
    elTheaterTitle;
    elTheaterRibbon;
    elTheaterImg;
    elTheaterPop;
    elTheaterCaption;
    elTheaterProgress;
    elTheaterActions;
    elTwistModal;
    elTwistModalTitle;
    elTwistModalImg;
    elTwistModalDesc;
    constructor() {
      const canvas = document.getElementById("fx-canvas");
      this.fx = new FxCanvas(canvas);
      this.bindDom();
      this.bindEvents();
      this.updatePointerCopy();
      this.exposeWindowHandle();
      void this.initSaveAndBoot();
      this.playbackRafLast = performance.now();
      requestAnimationFrame(this.tick);
    }
    bindDom() {
      this.elStoryTabs = document.getElementById("story-tabs");
      this.elStoryTitle = document.getElementById("story-title");
      this.elTwistBadge = document.getElementById("twist-badge");
      this.elFeedback = document.getElementById("feedback-banner");
      this.elPanelsCount = document.getElementById("panels-count");
      this.elBridgesCount = document.getElementById("bridges-count");
      this.elScoreVal = document.getElementById("score-val");
      this.elTrackViewport = document.getElementById("track-viewport");
      this.elTrackRail = document.getElementById("track-rail");
      this.elTrackSlider = document.getElementById("track-slider");
      this.elTrayCards = document.getElementById("tray-cards");
      this.elTrayTip = document.getElementById("tray-tip");
      this.elDragGhost = document.getElementById("drag-ghost");
      this.elBtnPlayComic = document.getElementById("btn-play-comic");
      this.elBtnTwist = document.getElementById("btn-twist");
      this.elBtnMute = document.getElementById("btn-mute");
      this.elBtnReset = document.getElementById("btn-reset");
      this.elTitleOverlay = document.getElementById("title-overlay");
      this.elPickerModal = document.getElementById("picker-modal");
      this.elPickerTitle = document.getElementById("picker-title");
      this.elPickerContext = document.getElementById("picker-context");
      this.elPickerOptions = document.getElementById("picker-options");
      this.elPickerHint = document.getElementById("picker-hint");
      this.elTheaterModal = document.getElementById("theater-modal");
      this.elTheaterTitle = document.getElementById("theater-title");
      this.elTheaterRibbon = document.getElementById("theater-ribbon");
      this.elTheaterImg = document.getElementById("theater-img");
      this.elTheaterPop = document.getElementById("theater-pop");
      this.elTheaterCaption = document.getElementById("theater-caption");
      this.elTheaterProgress = document.getElementById("theater-progress");
      this.elTheaterActions = document.getElementById("theater-actions");
      this.elTwistModal = document.getElementById("twist-modal");
      this.elTwistModalTitle = document.getElementById("twist-modal-title");
      this.elTwistModalImg = document.getElementById("twist-modal-img");
      this.elTwistModalDesc = document.getElementById("twist-modal-desc");
    }
    updatePointerCopy() {
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      if (isTouch) {
        this.elTrayTip.textContent = "Drag a panel to a slot, or tap a panel then tap a slot!";
      }
    }
    async initSaveAndBoot() {
      try {
        const loaded = await loadState("comic_flow_save", DEFAULT_SAVE);
        if (loaded && typeof loaded === "object") {
          this.save = {
            ...structuredClone(DEFAULT_SAVE),
            ...loaded,
            highScore: Number.isFinite(loaded.highScore) ? Number(loaded.highScore) : 0,
            completedStories: Array.isArray(loaded.completedStories) ? loaded.completedStories : [],
            completedTwists: Array.isArray(loaded.completedTwists) ? loaded.completedTwists : [],
            lastStoryIndex: Number.isFinite(loaded.lastStoryIndex) && Number(loaded.lastStoryIndex) >= 0 && Number(loaded.lastStoryIndex) < STORIES.length ? Number(loaded.lastStoryIndex) : 0
          };
        }
      } catch {
        this.save = structuredClone(DEFAULT_SAVE);
      }
      this.score = this.save.highScore;
      this.loadStory(this.save.lastStoryIndex, false);
      this.updateMuteLabel();
      registerAutoSave(
        () => ({
          comic_flow_save: {
            ...this.save,
            highScore: Math.max(this.save.highScore, this.score),
            lastStoryIndex: this.storyIndex
          }
        }),
        { intervalMs: 12e3 }
      );
    }
    persistSave() {
      this.save.highScore = Math.max(this.save.highScore, this.score);
      this.save.lastStoryIndex = this.storyIndex;
      void saveState("comic_flow_save", this.save);
    }
    currentStory() {
      return STORIES[this.storyIndex];
    }
    activePanels() {
      const story = this.currentStory();
      if (!this.twistActive) return story.panels;
      return story.panels.map(
        (p, idx) => idx === story.plotTwist.replaceSlotIndex ? story.plotTwist.twistPanel : p
      );
    }
    activeBridgeSpec(gapIndex) {
      const story = this.currentStory();
      if (this.twistActive) {
        const override = story.plotTwist.updatedBridges.find((b) => b.gapIndex === gapIndex);
        if (override) return override;
      }
      return story.bridges[gapIndex];
    }
    bindEvents() {
      const startBtn = document.getElementById("btn-start-game");
      startBtn.addEventListener("click", () => this.startGame());
      this.elTitleOverlay.addEventListener("click", (e) => {
        if (e.target === this.elTitleOverlay) {
          this.startGame();
        }
      });
      this.elBtnMute.addEventListener("click", () => {
        void studioAudio.unlockAndStart();
        studioAudio.toggleMute();
        this.updateMuteLabel();
        studioAudio.play("click");
      });
      this.elBtnReset.addEventListener("click", () => {
        void studioAudio.unlockAndStart();
        studioAudio.play("click");
        this.loadStory(this.storyIndex, false);
        this.setFeedback("Story reshuffled! Drag panels onto the numbered track in order.", "neutral");
      });
      this.elBtnPlayComic.addEventListener("click", () => {
        void studioAudio.unlockAndStart();
        this.openPlayback();
      });
      this.elBtnTwist.addEventListener("click", () => {
        void studioAudio.unlockAndStart();
        this.triggerTwist();
      });
      document.getElementById("btn-close-picker").addEventListener("click", () => {
        studioAudio.play("click");
        this.closePicker();
      });
      this.elPickerModal.addEventListener("click", (e) => {
        if (e.target === this.elPickerModal) this.closePicker();
      });
      document.getElementById("btn-close-theater").addEventListener("click", () => {
        studioAudio.play("click");
        this.closePlayback();
      });
      this.elTheaterModal.addEventListener("click", (e) => {
        if (e.target === this.elTheaterModal) this.closePlayback();
      });
      document.getElementById("btn-accept-twist").addEventListener("click", () => {
        studioAudio.play("click");
        this.elTwistModal.classList.remove("open");
        this.scrollSlotIntoView(this.currentStory().plotTwist.replaceSlotIndex);
      });
      this.elTrackSlider.addEventListener("input", () => {
        const maxScroll = Math.max(0, this.elTrackViewport.scrollWidth - this.elTrackViewport.clientWidth);
        const pct = Number(this.elTrackSlider.value) / 100;
        this.elTrackViewport.scrollLeft = maxScroll * pct;
      });
      this.elTrackViewport.addEventListener("scroll", () => {
        this.syncSliderFromScroll();
      });
      document.getElementById("btn-scroll-left").addEventListener("click", () => {
        studioAudio.play("click", { volume: 0.5 });
        this.elTrackViewport.scrollBy({ left: -260, behavior: "smooth" });
      });
      document.getElementById("btn-scroll-right").addEventListener("click", () => {
        studioAudio.play("click", { volume: 0.5 });
        this.elTrackViewport.scrollBy({ left: 260, behavior: "smooth" });
      });
      window.addEventListener("pointermove", this.onPointerMove);
      window.addEventListener("pointerup", this.onPointerUp);
      window.addEventListener("pointercancel", this.onPointerUp);
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (e.key === "Escape") {
          if (this.elPickerModal.classList.contains("open")) this.closePicker();
          else if (this.elTheaterModal.classList.contains("open")) this.closePlayback();
          else if (this.elTwistModal.classList.contains("open")) this.elTwistModal.classList.remove("open");
          return;
        }
        if (this.screen === "playing") {
          if (e.key === "ArrowLeft") {
            this.elTrackViewport.scrollBy({ left: -220, behavior: "smooth" });
          } else if (e.key === "ArrowRight") {
            this.elTrackViewport.scrollBy({ left: 220, behavior: "smooth" });
          }
        }
      });
      window.addEventListener("resize", () => this.syncSliderFromScroll());
    }
    startGame() {
      void studioAudio.unlockAndStart();
      studioAudio.play("click");
      this.screen = "playing";
      document.body.classList.remove("on-title");
      this.elTitleOverlay.classList.add("hidden");
      this.syncSliderFromScroll();
      this.updateWindowState();
    }
    updateMuteLabel() {
      this.elBtnMute.textContent = studioAudio.isMuted() ? "\u{1F507} Muted" : "\u{1F50A} Sound";
    }
    loadStory(index, withTwist) {
      this.storyIndex = Math.max(0, Math.min(STORIES.length - 1, index));
      this.twistActive = withTwist;
      this.selectedPanelId = null;
      this.activeBridgeIndex = null;
      this.closePicker();
      this.closePlayback();
      const story = this.currentStory();
      const panels = this.activePanels();
      this.slots = new Array(panels.length).fill(null);
      this.tray = this.derangePanels([...panels], this.storyIndex + 1);
      this.bridges = new Array(panels.length - 1).fill(null).map(() => ({
        selectedWord: null,
        welded: false,
        clashed: false
      }));
      this.storySolvedOnce = this.save.completedStories.includes(story.id);
      this.twistSolvedOnce = this.save.completedTwists.includes(story.id);
      this.renderAll();
      this.elTrackViewport.scrollLeft = 0;
      this.syncSliderFromScroll();
      this.setFeedback(
        `Story ${this.storyIndex + 1}: Place all ${panels.length} panels in chronological order, then weld the transition bridges!`,
        "neutral"
      );
      this.updateWindowState();
    }
    derangePanels(list, seed) {
      const arr = [...list];
      let s = seed * 9301 + 49297;
      const rand = () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
      };
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      if (arr.every((p, idx) => p.orderIndex === idx) && arr.length > 1) {
        [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
      }
      return arr;
    }
    renderAll() {
      this.renderStoryTabs();
      this.renderHeaderAndStats();
      this.renderTrack();
      this.renderTray();
      this.updateWindowState();
    }
    renderStoryTabs() {
      this.elStoryTabs.innerHTML = "";
      STORIES.forEach((story, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "story-tab";
        if (idx === this.storyIndex) btn.classList.add("active");
        const done = this.save.completedStories.includes(story.id);
        if (done) btn.classList.add("done");
        btn.innerHTML = `${story.shortLabel}${done ? ' <span class="check-pip">\u2713</span>' : ""}`;
        btn.addEventListener("click", () => {
          void studioAudio.unlockAndStart();
          studioAudio.play("click");
          this.loadStory(idx, false);
        });
        this.elStoryTabs.appendChild(btn);
      });
    }
    getPanelsCorrectCount() {
      return this.slots.reduce((acc, p, idx) => acc + (p && p.orderIndex === idx ? 1 : 0), 0);
    }
    getBridgesWeldedCount() {
      return this.bridges.reduce((acc, b) => acc + (b.welded ? 1 : 0), 0);
    }
    isCompletelySolved() {
      const total = this.slots.length;
      return this.getPanelsCorrectCount() === total && this.getBridgesWeldedCount() === total - 1;
    }
    renderHeaderAndStats() {
      const story = this.currentStory();
      this.elStoryTitle.textContent = story.title;
      this.elTwistBadge.style.display = this.twistActive ? "inline-flex" : "none";
      const correctPanels = this.getPanelsCorrectCount();
      const weldedBridges = this.getBridgesWeldedCount();
      const totalPanels = this.slots.length;
      const totalBridges = this.bridges.length;
      this.elPanelsCount.textContent = `${correctPanels}/${totalPanels}`;
      this.elBridgesCount.textContent = `${weldedBridges}/${totalBridges}`;
      this.elScoreVal.textContent = String(this.score);
      const solved = this.isCompletelySolved();
      this.elBtnPlayComic.disabled = !solved;
      this.elBtnPlayComic.classList.toggle("btn-pulse", solved);
      this.elBtnPlayComic.textContent = this.twistActive ? "\u25B6 Play Twisted Comic!" : "\u25B6 Play Comic!";
      const canOfferTwist = !this.twistActive && (solved || this.storySolvedOnce);
      this.elBtnTwist.style.display = canOfferTwist ? "inline-flex" : "none";
    }
    renderTrack() {
      const story = this.currentStory();
      this.elTrackRail.innerHTML = "";
      for (let i = 0; i < this.slots.length; i++) {
        const panel = this.slots[i];
        const slotEl = document.createElement("div");
        slotEl.className = "track-slot";
        slotEl.dataset.slotIndex = String(i);
        const isCorrect = panel !== null && panel.orderIndex === i;
        const isMisplaced = panel !== null && panel.orderIndex !== i;
        if (panel) slotEl.classList.add("filled");
        if (isCorrect) slotEl.classList.add("correct");
        if (isMisplaced) slotEl.classList.add("misplaced");
        if (this.twistActive && i === story.plotTwist.replaceSlotIndex) {
          slotEl.classList.add("twisted-slot");
        }
        const statusText = !panel ? "Drop Panel" : isCorrect ? this.twistActive && i === story.plotTwist.replaceSlotIndex ? "\u26A1 Twist!" : "\u2713 In Order" : "\u2717 Check Order";
        const badgeRow = document.createElement("div");
        badgeRow.className = "slot-badge-row";
        badgeRow.innerHTML = `<span class="slot-number">${i + 1}</span><span class="slot-status">${statusText}</span>`;
        slotEl.appendChild(badgeRow);
        if (panel) {
          const cardEl = this.createPanelCardElement(panel, "slot", i);
          slotEl.appendChild(cardEl);
        } else {
          const emptyEl = document.createElement("div");
          emptyEl.className = "slot-empty-placeholder";
          emptyEl.innerHTML = `<span style="font-size:22px; opacity:0.65;">\uFF0B</span><span>Slot ${i + 1}</span>`;
          slotEl.appendChild(emptyEl);
        }
        slotEl.addEventListener("click", () => {
          if (this.dragState?.moved) return;
          this.handleSlotTap(i);
        });
        this.elTrackRail.appendChild(slotEl);
        if (i < this.bridges.length) {
          const bridge = this.bridges[i];
          const leftOk = this.slots[i] !== null && this.slots[i].orderIndex === i;
          const rightOk = this.slots[i + 1] !== null && this.slots[i + 1].orderIndex === i + 1;
          const wrap = document.createElement("div");
          wrap.className = "bridge-wrap";
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "bridge-btn";
          btn.dataset.bridgeIndex = String(i);
          if (bridge.welded) btn.classList.add("welded");
          else if (bridge.clashed) btn.classList.add("clashed");
          else if (leftOk && rightOk) btn.classList.add("needs-weld");
          const wordLabel = bridge.welded ? `\u2605 ${bridge.selectedWord}` : bridge.selectedWord ? `\u26A0 ${bridge.selectedWord}` : "Pick Word";
          const subLabel = bridge.welded ? "Welded" : leftOk && rightOk ? "Tap to Weld" : `${i + 1} \u2192 ${i + 2}`;
          btn.innerHTML = `<span>${wordLabel}</span><span class="bridge-sub">${subLabel}</span>`;
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            void studioAudio.unlockAndStart();
            this.openBridgePicker(i);
          });
          wrap.appendChild(btn);
          this.elTrackRail.appendChild(wrap);
        }
      }
    }
    renderTray() {
      this.elTrayCards.innerHTML = "";
      if (this.tray.length === 0) {
        const msg = document.createElement("div");
        msg.className = "tray-empty-msg";
        msg.textContent = this.isCompletelySolved() ? '\u{1F389} All panels ordered & all transition bridges welded! Hit "Play Comic!" above!' : "All panels are on the track! Swap any out-of-order panels or tap glowing bridges to weld transition words.";
        this.elTrayCards.appendChild(msg);
        return;
      }
      for (const panel of this.tray) {
        const card = this.createPanelCardElement(panel, "tray", -1);
        this.elTrayCards.appendChild(card);
      }
    }
    createPanelCardElement(panel, sourceType, sourceSlotIndex) {
      const card = document.createElement("div");
      card.className = "comic-card";
      card.dataset.panelId = panel.id;
      if (this.selectedPanelId === panel.id) {
        card.classList.add("selected");
      }
      card.innerHTML = `
      <div class="panel-art-wrap">
        <img class="panel-art" src="${panel.image}" alt="${panel.caption}" draggable="false" />
        <span class="panel-pop-mini">${panel.actionPop}</span>
      </div>
      <div class="panel-caption">${panel.caption}</div>
    `;
      card.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        void studioAudio.unlockAndStart();
        this.startPotentialDrag(e, panel, sourceType, sourceSlotIndex, card);
      });
      card.addEventListener("click", (e) => {
        e.stopPropagation();
        if (this.dragState?.moved) return;
        if (sourceType === "tray") {
          this.handleTrayPanelTap(panel);
        } else {
          this.handleSlotTap(sourceSlotIndex);
        }
      });
      return card;
    }
    /* ==================== DRAG & DROP + TAP-TO-PLACE ==================== */
    startPotentialDrag(e, panel, sourceType, sourceSlotIndex, sourceEl) {
      if (this.twistActive && sourceType === "slot" && sourceSlotIndex === this.currentStory().plotTwist.replaceSlotIndex) {
        return;
      }
      this.dragState = {
        panel,
        sourceType,
        sourceSlotIndex,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        pointerId: e.pointerId,
        sourceEl
      };
    }
    onPointerMove = (e) => {
      if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
      const dx = e.clientX - this.dragState.startX;
      const dy = e.clientY - this.dragState.startY;
      if (!this.dragState.moved && Math.hypot(dx, dy) > 8) {
        this.dragState.moved = true;
        this.selectedPanelId = null;
        studioAudio.play("pickup");
        this.dragState.sourceEl?.classList.add("dragging-source");
        this.elDragGhost.innerHTML = `
        <div class="panel-art-wrap">
          <img class="panel-art" src="${this.dragState.panel.image}" alt="" />
          <span class="panel-pop-mini">${this.dragState.panel.actionPop}</span>
        </div>
        <div class="panel-caption">${this.dragState.panel.caption}</div>
      `;
        this.elDragGhost.style.display = "flex";
      }
      if (this.dragState.moved) {
        this.elDragGhost.style.left = `${e.clientX}px`;
        this.elDragGhost.style.top = `${e.clientY}px`;
        this.highlightDropTarget(e.clientX, e.clientY);
        const rect = this.elTrackViewport.getBoundingClientRect();
        if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
          if (e.clientX < rect.left + 64) {
            this.elTrackViewport.scrollLeft -= 10;
          } else if (e.clientX > rect.right - 64) {
            this.elTrackViewport.scrollLeft += 10;
          }
        }
      }
    };
    highlightDropTarget(x, y) {
      const slots = this.elTrackRail.querySelectorAll(".track-slot");
      slots.forEach((el) => {
        const r = el.getBoundingClientRect();
        const over = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
        el.classList.toggle("drop-hover", over);
      });
    }
    onPointerUp = (e) => {
      if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
      const ds = this.dragState;
      this.elDragGhost.style.display = "none";
      ds.sourceEl?.classList.remove("dragging-source");
      const slots = this.elTrackRail.querySelectorAll(".track-slot");
      let dropSlotIndex = -1;
      slots.forEach((el) => {
        el.classList.remove("drop-hover");
        const r = el.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
          dropSlotIndex = Number(el.dataset.slotIndex);
        }
      });
      if (ds.moved) {
        const trayRect = this.elTrayCards.getBoundingClientRect();
        const overTray = e.clientX >= trayRect.left && e.clientX <= trayRect.right && e.clientY >= trayRect.top && e.clientY <= trayRect.bottom;
        if (dropSlotIndex >= 0) {
          this.placePanelInSlot(ds.panel, ds.sourceType, ds.sourceSlotIndex, dropSlotIndex, e.clientX, e.clientY);
        } else if (overTray && ds.sourceType === "slot") {
          this.returnSlotToTray(ds.sourceSlotIndex);
        }
        setTimeout(() => {
          if (this.dragState === ds) this.dragState = null;
        }, 20);
      } else {
        this.dragState = null;
      }
    };
    handleTrayPanelTap(panel) {
      studioAudio.play("pickup", { volume: 0.6 });
      if (this.selectedPanelId === panel.id) {
        this.selectedPanelId = null;
      } else {
        this.selectedPanelId = panel.id;
        this.setFeedback("Now tap a numbered slot on the track to snap this panel in!", "neutral");
      }
      this.renderAll();
    }
    handleSlotTap(slotIndex) {
      const targetPanel = this.slots[slotIndex];
      if (this.selectedPanelId) {
        const fromTray = this.tray.find((p) => p.id === this.selectedPanelId);
        const fromSlotIdx = this.slots.findIndex((p) => p?.id === this.selectedPanelId);
        const slotEl = this.elTrackRail.querySelector(`.track-slot[data-slot-index="${slotIndex}"]`);
        const rect = slotEl?.getBoundingClientRect();
        const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
        const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
        if (fromTray) {
          this.selectedPanelId = null;
          this.placePanelInSlot(fromTray, "tray", -1, slotIndex, cx, cy);
          return;
        }
        if (fromSlotIdx >= 0 && fromSlotIdx !== slotIndex) {
          const srcPanel = this.slots[fromSlotIdx];
          this.selectedPanelId = null;
          this.placePanelInSlot(srcPanel, "slot", fromSlotIdx, slotIndex, cx, cy);
          return;
        }
        this.selectedPanelId = null;
        this.renderAll();
        return;
      }
      if (targetPanel) {
        if (this.twistActive && slotIndex === this.currentStory().plotTwist.replaceSlotIndex) {
          this.setFeedback("That Plot Twist panel is locked in! Re-weld the bridges next to it!", "neutral");
          return;
        }
        studioAudio.play("pickup", { volume: 0.6 });
        this.selectedPanelId = targetPanel.id;
        this.setFeedback("Tap another slot to swap panels!", "neutral");
        this.renderAll();
      }
    }
    placePanelInSlot(panel, sourceType, sourceSlotIndex, targetSlotIndex, fxX, fxY) {
      if (this.twistActive && targetSlotIndex === this.currentStory().plotTwist.replaceSlotIndex) {
        studioAudio.play("clash");
        this.setFeedback("The Plot Twist panel stays locked in its slot\u2014weld its neighboring bridges instead!", "clash");
        return;
      }
      const existing = this.slots[targetSlotIndex];
      if (sourceType === "tray") {
        this.tray = this.tray.filter((p) => p.id !== panel.id);
        if (existing) {
          this.tray.push(existing);
        }
        this.slots[targetSlotIndex] = panel;
      } else {
        if (sourceSlotIndex === targetSlotIndex) return;
        this.slots[targetSlotIndex] = panel;
        this.slots[sourceSlotIndex] = existing;
        this.invalidateAdjacentBridges(sourceSlotIndex);
      }
      this.invalidateAdjacentBridges(targetSlotIndex);
      if (panel.orderIndex === targetSlotIndex) {
        studioAudio.play("snap");
        this.score += 25;
        this.fx.burstWeld(fxX, fxY);
        this.setFeedback(`Nice snap! Panel ${targetSlotIndex + 1} is right on track!`, "good");
      } else {
        studioAudio.play("clash");
        this.fx.burstClash(fxX, fxY);
        this.setFeedback(`Order check: ${panel.orderHint}`, "clash");
      }
      this.renderAll();
      this.checkForStoryCompletion();
    }
    returnSlotToTray(slotIndex) {
      const panel = this.slots[slotIndex];
      if (!panel) return;
      this.slots[slotIndex] = null;
      this.tray.push(panel);
      this.invalidateAdjacentBridges(slotIndex);
      studioAudio.play("pickup", { volume: 0.65 });
      this.renderAll();
    }
    invalidateAdjacentBridges(slotIndex) {
      const checkBridge = (gapIdx) => {
        if (gapIdx < 0 || gapIdx >= this.bridges.length) return;
        const leftOk = this.slots[gapIdx]?.orderIndex === gapIdx;
        const rightOk = this.slots[gapIdx + 1]?.orderIndex === gapIdx + 1;
        if (!leftOk || !rightOk) {
          this.bridges[gapIdx].welded = false;
          this.bridges[gapIdx].clashed = false;
        }
      };
      checkBridge(slotIndex - 1);
      checkBridge(slotIndex);
    }
    /* ==================== TRANSITION WORD BRIDGES ==================== */
    openBridgePicker(gapIndex) {
      const leftPanel = this.slots[gapIndex];
      const rightPanel = this.slots[gapIndex + 1];
      if (!leftPanel || !rightPanel) {
        studioAudio.play("clash");
        this.setFeedback(
          `Place comic panels in both Slot ${gapIndex + 1} and Slot ${gapIndex + 2} before welding this bridge!`,
          "clash"
        );
        return;
      }
      if (leftPanel.orderIndex !== gapIndex || rightPanel.orderIndex !== gapIndex + 1) {
        studioAudio.play("clash");
        const hint = leftPanel.orderIndex !== gapIndex ? leftPanel.orderHint : rightPanel.orderHint;
        this.setFeedback(`Fix panel order first! ${hint}`, "clash");
        return;
      }
      studioAudio.play("click");
      this.activeBridgeIndex = gapIndex;
      const spec = this.activeBridgeSpec(gapIndex);
      this.elPickerTitle.textContent = `Bridge ${gapIndex + 1} \u2192 ${gapIndex + 2}: Choose Transition`;
      this.elPickerContext.innerHTML = `
      <div class="ctx-mini">
        <img src="${leftPanel.image}" alt="" />
        <span><strong>${gapIndex + 1}.</strong> ${leftPanel.caption}</span>
      </div>
      <div class="ctx-arrow">\u279C</div>
      <div class="ctx-mini">
        <img src="${rightPanel.image}" alt="" />
        <span><strong>${gapIndex + 2}.</strong> ${rightPanel.caption}</span>
      </div>
    `;
      this.elPickerHint.classList.remove("visible");
      this.elPickerHint.textContent = "";
      const shuffledOptions = this.shuffleOptions(spec.options, gapIndex + this.storyIndex * 7 + (this.twistActive ? 13 : 0));
      this.elPickerOptions.innerHTML = "";
      for (const opt of shuffledOptions) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "word-choice";
        btn.textContent = opt.word;
        if (this.bridges[gapIndex].welded && this.bridges[gapIndex].selectedWord === opt.word) {
          btn.classList.add("right");
        }
        btn.addEventListener("click", () => this.selectTransitionOption(gapIndex, opt, btn));
        this.elPickerOptions.appendChild(btn);
      }
      this.elPickerModal.classList.add("open");
    }
    shuffleOptions(options, seed) {
      const arr = [...options];
      let s = (seed + 3) * 48271;
      for (let i = arr.length - 1; i > 0; i--) {
        s = s * 48271 % 2147483647;
        const j = s % (i + 1);
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }
    selectTransitionOption(gapIndex, opt, btnEl) {
      const bridge = this.bridges[gapIndex];
      const rect = btnEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      if (opt.isCorrect) {
        const wasAlreadyWelded = bridge.welded;
        bridge.selectedWord = opt.word;
        bridge.welded = true;
        bridge.clashed = false;
        btnEl.classList.add("right");
        if (!wasAlreadyWelded) {
          this.score += this.twistActive ? 60 : 40;
        }
        studioAudio.play("weld");
        this.fx.burstWeld(cx, cy);
        this.setFeedback(opt.feedback, "good");
        setTimeout(() => {
          this.closePicker();
          this.renderAll();
          this.checkForStoryCompletion();
        }, 280);
      } else {
        bridge.selectedWord = opt.word;
        bridge.welded = false;
        bridge.clashed = true;
        btnEl.classList.remove("wrong");
        void btnEl.offsetWidth;
        btnEl.classList.add("wrong");
        studioAudio.play("clash");
        this.fx.burstClash(cx, cy);
        this.elPickerHint.textContent = `\u26A0 ${opt.feedback}`;
        this.elPickerHint.classList.add("visible");
        this.setFeedback(opt.feedback, "clash");
        this.renderTrack();
      }
    }
    closePicker() {
      this.activeBridgeIndex = null;
      this.elPickerModal.classList.remove("open");
    }
    checkForStoryCompletion() {
      if (!this.isCompletelySolved()) return;
      const story = this.currentStory();
      let newlyCompleted = false;
      if (this.twistActive) {
        if (!this.twistSolvedOnce) {
          this.twistSolvedOnce = true;
          this.score += 150;
          newlyCompleted = true;
          if (!this.save.completedTwists.includes(story.id)) {
            this.save.completedTwists.push(story.id);
          }
        }
        this.setFeedback('\u26A1 PLOT TWIST MASTERED! Hit "Play Twisted Comic!" to watch your remix!', "good");
      } else {
        if (!this.storySolvedOnce) {
          this.storySolvedOnce = true;
          this.score += 100;
          newlyCompleted = true;
          if (!this.save.completedStories.includes(story.id)) {
            this.save.completedStories.push(story.id);
          }
        }
        this.setFeedback('\u{1F389} Storyboard complete! Click "Play Comic!" to watch it animate, or try a Plot Twist!', "good");
      }
      if (newlyCompleted) {
        studioAudio.play("fanfare");
        this.fx.burstCelebration();
        this.persistSave();
      }
      this.renderAll();
    }
    /* ==================== ANIMATED COMIC PLAYBACK ==================== */
    openPlayback() {
      if (!this.isCompletelySolved()) return;
      this.screen = "playback";
      this.playbackStep = 0;
      this.playbackTimer = 0;
      this.playbackAuto = true;
      this.elTheaterModal.classList.add("open");
      this.renderPlaybackStep();
      studioAudio.play("page_turn");
      this.updateWindowState();
    }
    closePlayback() {
      this.elTheaterModal.classList.remove("open");
      if (this.screen === "playback") {
        this.screen = "playing";
        this.updateWindowState();
      }
    }
    renderPlaybackStep() {
      const story = this.currentStory();
      const panels = this.activePanels();
      const panel = panels[this.playbackStep];
      this.elTheaterTitle.textContent = this.twistActive ? `${story.title} \u2014 \u26A1 Plot Twist Edition!` : story.title;
      if (this.playbackStep === 0) {
        this.elTheaterRibbon.textContent = "\u2605 Opening Scene";
      } else {
        const bridgeWord = this.bridges[this.playbackStep - 1]?.selectedWord ?? "Next";
        this.elTheaterRibbon.textContent = `\u2726 ${bridgeWord} \u2726`;
      }
      this.elTheaterImg.style.animation = "none";
      this.elTheaterPop.style.animation = "none";
      void this.elTheaterImg.offsetWidth;
      this.elTheaterImg.src = panel.image;
      this.elTheaterImg.style.animation = "";
      this.elTheaterPop.textContent = panel.actionPop;
      this.elTheaterPop.style.animation = "";
      this.elTheaterCaption.textContent = panel.caption;
      this.elTheaterProgress.innerHTML = "";
      panels.forEach((_, idx) => {
        const dot = document.createElement("span");
        dot.className = "theater-dot";
        if (idx < this.playbackStep) dot.classList.add("done");
        else if (idx === this.playbackStep) dot.classList.add("active");
        this.elTheaterProgress.appendChild(dot);
      });
      const isLast = this.playbackStep === panels.length - 1;
      this.elTheaterActions.innerHTML = "";
      if (!isLast) {
        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.className = "btn-primary";
        nextBtn.textContent = "Next Panel \u2192";
        nextBtn.addEventListener("click", () => this.advancePlayback());
        this.elTheaterActions.appendChild(nextBtn);
      } else {
        const replayBtn = document.createElement("button");
        replayBtn.type = "button";
        replayBtn.className = "btn-primary btn-amber";
        replayBtn.textContent = "\u21BB Replay Comic";
        replayBtn.addEventListener("click", () => {
          this.playbackStep = 0;
          this.playbackTimer = 0;
          this.playbackAuto = true;
          studioAudio.play("page_turn");
          this.renderPlaybackStep();
        });
        this.elTheaterActions.appendChild(replayBtn);
        if (!this.twistActive) {
          const twistBtn = document.createElement("button");
          twistBtn.type = "button";
          twistBtn.className = "btn-primary btn-twist btn-pulse";
          twistBtn.textContent = "\u26A1 Draw Plot Twist!";
          twistBtn.addEventListener("click", () => {
            this.closePlayback();
            this.triggerTwist();
          });
          this.elTheaterActions.appendChild(twistBtn);
        }
        const nextStoryIdx = (this.storyIndex + 1) % STORIES.length;
        const nextStoryBtn = document.createElement("button");
        nextStoryBtn.type = "button";
        nextStoryBtn.className = "btn-primary";
        nextStoryBtn.textContent = this.storyIndex < STORIES.length - 1 ? "Next Story \u2192" : "Play Story 1 Again \u2192";
        nextStoryBtn.addEventListener("click", () => {
          studioAudio.play("click");
          this.closePlayback();
          this.loadStory(nextStoryIdx, false);
        });
        this.elTheaterActions.appendChild(nextStoryBtn);
      }
    }
    advancePlayback() {
      const panels = this.activePanels();
      if (this.playbackStep < panels.length - 1) {
        this.playbackStep++;
        this.playbackTimer = 0;
        studioAudio.play("page_turn");
        this.renderPlaybackStep();
        if (this.playbackStep === panels.length - 1) {
          this.playbackAuto = false;
          studioAudio.play("fanfare");
          this.fx.burstCelebration();
        }
      } else {
        this.playbackAuto = false;
      }
    }
    /* ==================== PLOT TWIST MECHANIC ==================== */
    triggerTwist() {
      const story = this.currentStory();
      const twist = story.plotTwist;
      this.twistActive = true;
      const panels = this.activePanels();
      this.slots = [...panels];
      this.tray = [];
      const affectedGaps = new Set(twist.updatedBridges.map((b) => b.gapIndex));
      this.bridges = this.bridges.map((b, idx) => {
        if (affectedGaps.has(idx)) {
          return { selectedWord: null, welded: false, clashed: false };
        }
        const correctOpt = story.bridges[idx].options.find((o) => o.isCorrect);
        return {
          selectedWord: b.welded ? b.selectedWord : correctOpt?.word ?? null,
          welded: true,
          clashed: false
        };
      });
      studioAudio.play("twist");
      this.elTwistModalTitle.textContent = twist.title;
      this.elTwistModalImg.src = twist.twistPanel.image;
      this.elTwistModalDesc.textContent = twist.introText;
      this.elTwistModal.classList.add("open");
      this.setFeedback(
        `\u26A1 PLOT TWIST: ${twist.title} Re-weld the glowing transition bridges around Slot ${twist.replaceSlotIndex + 1}!`,
        "clash"
      );
      this.renderAll();
    }
    /* ==================== HELPERS & LOOP ==================== */
    setFeedback(msg, tone) {
      this.elFeedback.textContent = msg;
      this.elFeedback.classList.remove("good", "clash");
      if (tone === "good") this.elFeedback.classList.add("good");
      if (tone === "clash") {
        void this.elFeedback.offsetWidth;
        this.elFeedback.classList.add("clash");
      }
    }
    syncSliderFromScroll() {
      const maxScroll = Math.max(0, this.elTrackViewport.scrollWidth - this.elTrackViewport.clientWidth);
      if (maxScroll <= 2) {
        this.elTrackSlider.value = "0";
        this.elTrackSlider.disabled = true;
      } else {
        this.elTrackSlider.disabled = false;
        const pct = Math.round(this.elTrackViewport.scrollLeft / maxScroll * 100);
        this.elTrackSlider.value = String(Math.max(0, Math.min(100, pct)));
      }
    }
    scrollSlotIntoView(slotIndex) {
      const slotEl = this.elTrackRail.querySelector(`.track-slot[data-slot-index="${slotIndex}"]`);
      slotEl?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
    stepSimulation(dt) {
      this.fx.step(dt);
      if (this.screen === "playback" && this.playbackAuto) {
        this.playbackTimer += dt;
        if (this.playbackTimer >= 2.6) {
          this.advancePlayback();
        }
      }
      if (this.screen === "playing" && navigator.getGamepads) {
        this.gamepadScrollCooldown = Math.max(0, this.gamepadScrollCooldown - dt);
        const pads = navigator.getGamepads();
        for (const pad of pads) {
          if (!pad) continue;
          const axisX = pad.axes[0] ?? 0;
          const left = axisX < -0.45 || pad.buttons[14]?.pressed;
          const right = axisX > 0.45 || pad.buttons[15]?.pressed;
          if ((left || right) && this.gamepadScrollCooldown <= 0) {
            this.elTrackViewport.scrollBy({ left: left ? -180 : 180, behavior: "smooth" });
            this.gamepadScrollCooldown = 0.25;
          }
        }
      }
    }
    tick = (ts) => {
      const dt = Math.min((ts - this.playbackRafLast) / 1e3, 0.05);
      this.playbackRafLast = ts;
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      requestAnimationFrame(this.tick);
    };
    buildDebugState() {
      const story = this.currentStory();
      return {
        screen: this.screen,
        score: this.score,
        lives: this.lives,
        storyIndex: this.storyIndex,
        storyId: story.id,
        storyTitle: story.title,
        twistActive: this.twistActive,
        panelsCorrect: this.getPanelsCorrectCount(),
        totalPanels: this.slots.length,
        bridgesWelded: this.getBridgesWeldedCount(),
        totalBridges: this.bridges.length,
        solved: this.isCompletelySolved(),
        player: { x: Math.round(this.elTrackViewport.scrollLeft), y: 0 }
      };
    }
    updateWindowState() {
      if (window.game) {
        window.game.state = this.buildDebugState();
      }
    }
    exposeWindowHandle() {
      window.game = {
        state: this.buildDebugState(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / 0.016));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
          this.updateWindowState();
        },
        pause: () => {
          this.paused = true;
          this.fx.setPaused(true);
        },
        resume: () => {
          this.paused = false;
          this.fx.setPaused(false);
        },
        selectStory: (index) => {
          this.loadStory(index, false);
        },
        solveCurrent: () => {
          const panels = this.activePanels();
          this.slots = [...panels];
          this.tray = [];
          this.bridges = this.bridges.map((_, idx) => {
            const spec = this.activeBridgeSpec(idx);
            const correct = spec.options.find((o) => o.isCorrect);
            return { selectedWord: correct.word, welded: true, clashed: false };
          });
          this.checkForStoryCompletion();
        },
        triggerTwist: () => {
          this.triggerTwist();
        },
        openPlayback: () => {
          this.openPlayback();
        }
      };
    }
  };
  document.addEventListener("DOMContentLoaded", () => {
    new ComicFlowGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc3Rvcmllcy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZnhDYW52YXMudHMiLCAiLi4vc3JjL21haW4udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgU3RvcnlEZWZpbml0aW9uIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTVE9SSUVTOiBTdG9yeURlZmluaXRpb25bXSA9IFtcbiAge1xuICAgIGlkOiAncGFuY2FrZV9leHBlZGl0aW9uJyxcbiAgICBzaG9ydExhYmVsOiAnMS4gUGFuY2FrZXMgKDQpJyxcbiAgICB0aXRsZTogJ1RoZSBTa3ktSGlnaCBQYW5jYWtlIEV4cGVkaXRpb24nLFxuICAgIGdyYWRlVGFnOiAnR3JhZGUgMlx1MjAxMzMnLFxuICAgIHBhbmVsczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3AxXzEnLFxuICAgICAgICBvcmRlckluZGV4OiAwLFxuICAgICAgICBpbWFnZTogJ2Fzc2V0cy9wYW5lbHMvcDFfMS5qcGcnLFxuICAgICAgICBjYXB0aW9uOiAnUGlwIHdoaXNrZWQgZmxvdXIsIG1pbGssIGFuZCBibHVlYmVycmllcyBpbiBhIGdpYW50IHllbGxvdyBtaXhpbmcgYm93bC4nLFxuICAgICAgICBhY3Rpb25Qb3A6ICdXSElTSyEnLFxuICAgICAgICBvcmRlckhpbnQ6ICdNaXhpbmcgdGhlIGJhdHRlciBhbHdheXMgaGFwcGVucyByaWdodCBhdCB0aGUgc3RhcnQgb2YgYSByZWNpcGUgKFNsb3QgMSkhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDFfMicsXG4gICAgICAgIG9yZGVySW5kZXg6IDEsXG4gICAgICAgIGltYWdlOiAnYXNzZXRzL3BhbmVscy9wMV8yLmpwZycsXG4gICAgICAgIGNhcHRpb246ICdIZSBwb3VyZWQgZ29sZGVuIGJhdHRlciBvbnRvIHRoZSBob3QgZ3JpZGRsZSB1bnRpbCB0aW55IGJ1YmJsZXMgcG9wcGVkLicsXG4gICAgICAgIGFjdGlvblBvcDogJ1NJWlpMRSEnLFxuICAgICAgICBvcmRlckhpbnQ6ICdQaXAgcG91cnMgdGhlIGJhdHRlciByaWdodCBhZnRlciB3aGlza2luZyBpdCAoU2xvdCAyKS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwMV8zJyxcbiAgICAgICAgb3JkZXJJbmRleDogMixcbiAgICAgICAgaW1hZ2U6ICdhc3NldHMvcGFuZWxzL3AxXzMuanBnJyxcbiAgICAgICAgY2FwdGlvbjogJ0EgY2hlZWt5IHNxdWlycmVsIHBlZWtlZCB0aHJvdWdoIHRoZSB3aW5kb3cgYW5kIHJlYWNoZWQgZm9yIGEgcGFuY2FrZSEnLFxuICAgICAgICBhY3Rpb25Qb3A6ICdZT0lOSz8hJyxcbiAgICAgICAgb3JkZXJIaW50OiAnVGhlIHNxdWlycmVsIHNuZWFrcyBpbiByaWdodCBhZnRlciB0aGUgcGFuY2FrZXMgYXJlIGNvb2tlZCAoU2xvdCAzKS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwMV80JyxcbiAgICAgICAgb3JkZXJJbmRleDogMyxcbiAgICAgICAgaW1hZ2U6ICdhc3NldHMvcGFuZWxzL3AxXzQuanBnJyxcbiAgICAgICAgY2FwdGlvbjogJ1BpcCBzaGFyZWQgYSB3YXJtLCBzeXJ1cHkgc3RhY2sgd2l0aCBoaXMgbmV3IHNxdWlycmVsIGZyaWVuZCBvbiB0aGUgcG9yY2guJyxcbiAgICAgICAgYWN0aW9uUG9wOiAnWVVNIScsXG4gICAgICAgIG9yZGVySGludDogJ1NoYXJpbmcgdGhlIGZpbmlzaGVkIHBhbmNha2VzIG9uIHRoZSBwb3JjaCB3cmFwcyB1cCB0aGUgc3RvcnkgKFNsb3QgNCkhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBicmlkZ2VzOiBbXG4gICAgICB7XG4gICAgICAgIGdhcEluZGV4OiAwLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgd29yZDogJ05leHQnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdTbW9vdGggd2VsZCEgXCJOZXh0XCIgc2hvd3MgcG91cmluZyB0aGUgYmF0dGVyIGZvbGxvd3MgcmlnaHQgYWZ0ZXIgbWl4aW5nLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnRmluYWxseScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdUaW1lIGNsYXNoOiBcIkZpbmFsbHlcIiBiZWxvbmdzIGF0IHRoZSB2ZXJ5IGVuZCBvZiB0aGUgc3RvcnksIG5vdCBuZWFyIHRoZSBiZWdpbm5pbmchJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdIb3dldmVyJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0xvZ2ljIGNsYXNoOiBcIkhvd2V2ZXJcIiBpbnRyb2R1Y2VzIGFuIG9wcG9zaXRlIG9yIHN1cnByaXNlLCBidXQgY29va2luZyBmb2xsb3dzIG1peGluZyBuYXR1cmFsbHkuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdNZWFud2hpbGUnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnVGltZSBjbGFzaDogXCJNZWFud2hpbGVcIiBtZWFucyBoYXBwZW5pbmcgYXQgdGhlIHNhbWUgdGltZVx1MjAxNFBpcCBoYWQgdG8gZmluaXNoIG1peGluZyBmaXJzdCEnLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBnYXBJbmRleDogMSxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdTdWRkZW5seScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0NyaXNwIHdlbGQhIFwiU3VkZGVubHlcIiBzaWduYWxzIHRoZSBzdXJwcmlzZSBhcnJpdmFsIG9mIHRoZSBjaGVla3kgc3F1aXJyZWwhJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdGaXJzdCcsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdUaW1lIGNsYXNoOiBcIkZpcnN0XCIgc3RhcnRzIGEgc3RvcnlcdTIwMTR3ZSBhcmUgYWxyZWFkeSBpbiB0aGUgbWlkZGxlIG9mIGNvb2tpbmchJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdGaW5hbGx5JyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1RpbWUgY2xhc2g6IFwiRmluYWxseVwiIGlzIGZvciB0aGUgbGFzdCBldmVudCwgYnV0IHRoZXJlIGlzIHN0aWxsIG9uZSBtb3JlIHBhbmVsIGFmdGVyIHRoaXMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdDb25zZXF1ZW50bHknLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnTG9naWMgY2xhc2g6IFwiQ29uc2VxdWVudGx5XCIgbWVhbnMgYSBkaXJlY3QgcmVzdWx0XHUyMDE0Y29va2luZyBiYXR0ZXIgZGlkIG5vdCBmb3JjZSB0aGUgc3F1aXJyZWwgdG8gY2xpbWIgaW4hJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZ2FwSW5kZXg6IDIsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnRmluYWxseScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0dvbGRlbiB3ZWxkISBcIkZpbmFsbHlcIiBicmluZ3MgdGhlIHBhbmNha2UgYWR2ZW50dXJlIHRvIGEgY296eSBlbmRpbmcuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdGaXJzdCcsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdUaW1lIGNsYXNoOiBcIkZpcnN0XCIgYmVsb25ncyBhdCB0aGUgb3BlbmluZyBzdGVwLCBub3QgdGhlIGZpbmFsIHBhbmVsIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnQmVmb3JlJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1RpbWUgY2xhc2g6IFwiQmVmb3JlXCIgcG9pbnRzIGJhY2t3YXJkIGluIHRpbWUsIGJ1dCBwb3JjaCBzaGFyaW5nIGhhcHBlbnMgbGFzdC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgd29yZDogJ01lYW53aGlsZScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdUaW1lIGNsYXNoOiBQaXAgaW52aXRlZCB0aGUgc3F1aXJyZWwgdG8gdGhlIHBvcmNoIGFmdGVyIGNhdGNoaW5nIGhpbSwgbm90IGF0IHRoZSBleGFjdCBzYW1lIG1vbWVudC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgcGxvdFR3aXN0OiB7XG4gICAgICB0aXRsZTogJ1RIRSBTWVJVUCBWT0xDQU5PIScsXG4gICAgICBpbnRyb1RleHQ6ICdXaG9hISBTbG90IDMganVzdCBjaGFuZ2VkOiBQaXAgYnVtcGVkIHRoZSBzeXJ1cCBqdWcgYW5kIGZsb29kZWQgdGhlIGNvdW50ZXIhIFJlLXdlbGQgdGhlIGJyaWRnZXMgc28gdGhlIHN0b3J5IHN0aWxsIG1ha2VzIHNlbnNlIScsXG4gICAgICByZXBsYWNlU2xvdEluZGV4OiAyLFxuICAgICAgdHdpc3RQYW5lbDoge1xuICAgICAgICBpZDogJ3AxX3R3aXN0JyxcbiAgICAgICAgb3JkZXJJbmRleDogMixcbiAgICAgICAgaW1hZ2U6ICdhc3NldHMvcGFuZWxzL3AxX3R3aXN0LmpwZycsXG4gICAgICAgIGNhcHRpb246ICdQaXAgYnVtcGVkIHRoZSBzeXJ1cCBqdWcsIHNlbmRpbmcgYSBzdGlja3kgYW1iZXIgd2F2ZSBhY3Jvc3MgdGhlIGNvdW50ZXIhJyxcbiAgICAgICAgYWN0aW9uUG9wOiAnU1BMT1NIIScsXG4gICAgICAgIG9yZGVySGludDogJ1RoZSBzeXJ1cCB2b2xjYW5vIGVydXB0cyByaWdodCBpbiBTbG90IDMhJyxcbiAgICAgIH0sXG4gICAgICB1cGRhdGVkQnJpZGdlczogW1xuICAgICAgICB7XG4gICAgICAgICAgZ2FwSW5kZXg6IDEsXG4gICAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB3b3JkOiAnU3VkZGVubHknLFxuICAgICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICAgIGZlZWRiYWNrOiAnU3BvdCBvbiEgXCJTdWRkZW5seVwiIHNldHMgdXAgdGhlIHVuZXhwZWN0ZWQgc3lydXAgc3BpbGwhJyxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHdvcmQ6ICdGaW5hbGx5JyxcbiAgICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgICAgZmVlZGJhY2s6ICdUaW1lIGNsYXNoOiBcIkZpbmFsbHlcIiBiZWxvbmdzIGF0IHRoZSBlbmRpbmcsIG5vdCBkdXJpbmcgYSBtaWQtc3RvcnkgbWlzaGFwIScsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB3b3JkOiAnRmlyc3QnLFxuICAgICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgICBmZWVkYmFjazogJ1RpbWUgY2xhc2g6IFwiRmlyc3RcIiBvbmx5IGludHJvZHVjZXMgdGhlIHZlcnkgZmlyc3Qgc3RlcC4nLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgd29yZDogJ0luIHN1bW1hcnknLFxuICAgICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgICBmZWVkYmFjazogJ0xvZ2ljIGNsYXNoOiBcIkluIHN1bW1hcnlcIiByZWNhcHMgYW4gZW5kaW5nLCBub3QgYSBzdWRkZW4ga2l0Y2hlbiBzcGxhc2ghJyxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgXSxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIGdhcEluZGV4OiAyLFxuICAgICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgd29yZDogJ0hvd2V2ZXInLFxuICAgICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICAgIGZlZWRiYWNrOiAnQnJpbGxpYW50IGNvbnRyYXN0ISBFdmVuIHRob3VnaCB0aGUgc3lydXAgc3BpbGxlZCwgUGlwIHN0aWxsIHNhdmVkIHRoZSBwb3JjaCBzbmFjayEnLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgd29yZDogJ0ZpcnN0JyxcbiAgICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgICAgZmVlZGJhY2s6ICdUaW1lIGNsYXNoOiBcIkZpcnN0XCIgY2Fubm90IGJyaWRnZSBpbnRvIHRoZSBsYXN0IHBhbmVsIG9mIHRoZSBzdHJpcCEnLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgd29yZDogJ0JlZm9yZScsXG4gICAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICAgIGZlZWRiYWNrOiAnVGltZSBjbGFzaDogU2hhcmluZyB0aGUgc3RhY2sgaGFwcGVucyBhZnRlciB0aGUgbWVzcywgbm90IGJlZm9yZSBpdC4nLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgd29yZDogJ01lYW53aGlsZScsXG4gICAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICAgIGZlZWRiYWNrOiAnTG9naWMgY2xhc2g6IFBpcCBjYW5ub3Qgc3BpbGwgc3lydXAgaW4gdGhlIGtpdGNoZW4gYW5kIGVhdCBwZWFjZWZ1bGx5IG9uIHRoZSBwb3JjaCBhdCB0aGUgZXhhY3Qgc2FtZSB0aW1lIScsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgIF0sXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH0sXG4gIH0sXG5cbiAge1xuICAgIGlkOiAnY2xvY2t3b3JrX2xlbW9uYWRlJyxcbiAgICBzaG9ydExhYmVsOiAnMi4gTGVtb25hZGUgKDUpJyxcbiAgICB0aXRsZTogJ1RoZSBDbG9ja3dvcmsgTGVtb25hZGUgU3RhbmQnLFxuICAgIGdyYWRlVGFnOiAnR3JhZGUgM1x1MjAxMzQnLFxuICAgIHBhbmVsczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3AyXzEnLFxuICAgICAgICBvcmRlckluZGV4OiAwLFxuICAgICAgICBpbWFnZTogJ2Fzc2V0cy9wYW5lbHMvcDJfMS5qcGcnLFxuICAgICAgICBjYXB0aW9uOiAnTWF5YSBza2V0Y2hlZCBhIGJsdWVwcmludCBhbmQgYm9sdGVkIGJyYXNzIGdlYXJzIG9udG8gaGVyIGxlbW9uYWRlIHN0YW5kLicsXG4gICAgICAgIGFjdGlvblBvcDogJ0NMQU5LIScsXG4gICAgICAgIG9yZGVySGludDogJ0J1aWxkaW5nIHRoZSBsZW1vbmFkZSBzdGFuZCBmcm9tIGJsdWVwcmludHMgY29tZXMgZmlyc3QgKFNsb3QgMSkhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDJfMicsXG4gICAgICAgIG9yZGVySW5kZXg6IDEsXG4gICAgICAgIGltYWdlOiAnYXNzZXRzL3BhbmVscy9wMl8yLmpwZycsXG4gICAgICAgIGNhcHRpb246ICdTaGUgbG9hZGVkIGZyZXNoIHllbGxvdyBsZW1vbnMgaW50byB0aGUgZnVubmVsIGFuZCB0dXJuZWQgdGhlIGJpZyBjcmFuay4nLFxuICAgICAgICBhY3Rpb25Qb3A6ICdDUkFOSyEnLFxuICAgICAgICBvcmRlckhpbnQ6ICdNYXlhIGxvYWRzIGxlbW9ucyBpbnRvIHRoZSBzdGFuZCByaWdodCBhZnRlciBidWlsZGluZyBpdCAoU2xvdCAyKS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwMl8zJyxcbiAgICAgICAgb3JkZXJJbmRleDogMixcbiAgICAgICAgaW1hZ2U6ICdhc3NldHMvcGFuZWxzL3AyXzMuanBnJyxcbiAgICAgICAgY2FwdGlvbjogJ0EgbG9uZyBsaW5lIG9mIHRoaXJzdHkgbmVpZ2hib3JzIGdhdGhlcmVkIG9uIHRoZSBzaWRld2FsayB3aXRoIGNvaW5zIHJlYWR5LicsXG4gICAgICAgIGFjdGlvblBvcDogJ0JVWlohJyxcbiAgICAgICAgb3JkZXJIaW50OiAnTmVpZ2hib3JzIGxpbmUgdXAgd2hpbGUgTWF5YSBpcyBjcmFua2luZyB0aGUgbGVtb25hZGUgbWFjaGluZSAoU2xvdCAzKS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwMl80JyxcbiAgICAgICAgb3JkZXJJbmRleDogMyxcbiAgICAgICAgaW1hZ2U6ICdhc3NldHMvcGFuZWxzL3AyXzQuanBnJyxcbiAgICAgICAgY2FwdGlvbjogJ1RoZSBvdmVyLXdvdW5kIHNwcmluZyBzbmFwcGVkIGFuZCBzcHJheWVkIGZpenp5IGxlbW9uYWRlIGhpZ2ggaW4gdGhlIGFpciEnLFxuICAgICAgICBhY3Rpb25Qb3A6ICdXSE9PU0ghJyxcbiAgICAgICAgb3JkZXJIaW50OiAnVGhlIGxlbW9uYWRlIGZvdW50YWluIGVydXB0cyByaWdodCBiZWZvcmUgZXZlcnlvbmUgY2F0Y2hlcyBpdCAoU2xvdCA0KS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwMl81JyxcbiAgICAgICAgb3JkZXJJbmRleDogNCxcbiAgICAgICAgaW1hZ2U6ICdhc3NldHMvcGFuZWxzL3AyXzUuanBnJyxcbiAgICAgICAgY2FwdGlvbjogJ0V2ZXJ5b25lIGxhdWdoZWQgYW5kIGhlbGQgdXAgY3VwcyB0byBjYXRjaCB0aGUgc3BhcmtsaW5nIGxlbW9uYWRlIHNob3dlci4nLFxuICAgICAgICBhY3Rpb25Qb3A6ICdTUExBU0ghJyxcbiAgICAgICAgb3JkZXJIaW50OiAnQ2F0Y2hpbmcgdGhlIGxlbW9uYWRlIHNob3dlciBpbiBjdXBzIGlzIHRoZSBqb3lmdWwgZW5kaW5nIChTbG90IDUpIScsXG4gICAgICB9LFxuICAgIF0sXG4gICAgYnJpZGdlczogW1xuICAgICAge1xuICAgICAgICBnYXBJbmRleDogMCxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdBZnRlcndhcmQnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdDbGVhbiB3ZWxkISBcIkFmdGVyd2FyZFwiIHNob3dzIE1heWEgbG9hZHMgbGVtb25zIG9uY2UgdGhlIHN0YW5kIGlzIGJ1aWx0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnSG93ZXZlcicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdMb2dpYyBjbGFzaDogXCJIb3dldmVyXCIgc2lnbmFscyBhIGNvbnRyYXN0LCBidXQgbG9hZGluZyBsZW1vbnMgaXMgdGhlIG5leHQgcGxhbm5lZCBzdGVwLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnRmluYWxseScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdUaW1lIGNsYXNoOiBcIkZpbmFsbHlcIiBiZWxvbmdzIGF0IHRoZSBlbmRcdTIwMTR0aGVyZSBhcmUgdGhyZWUgbW9yZSBwYW5lbHMgdG8gZ28hJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdDb25zZXF1ZW50bHknLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnTG9naWMgY2xhc2g6IEJvbHRpbmcgZ2VhcnMgbGV0cyBoZXIgdXNlIHRoZSBzdGFuZCwgYnV0IFwiQWZ0ZXJ3YXJkXCIgZml0cyB0aGUgc3RlcC1ieS1zdGVwIHNlcXVlbmNlLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGdhcEluZGV4OiAxLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgd29yZDogJ01lYW53aGlsZScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0F3ZXNvbWUgd2VsZCEgXCJNZWFud2hpbGVcIiBzaG93cyBuZWlnaGJvcnMgbGluaW5nIHVwIHdoaWxlIE1heWEgY3JhbmtzIHRoZSBtYWNoaW5lIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnRmluYWxseScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdUaW1lIGNsYXNoOiBcIkZpbmFsbHlcIiB3cmFwcyB1cCB0aGUgc3RvcnksIG5vdCB0aGUgbWlkZGxlIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnRmlyc3QnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnVGltZSBjbGFzaDogXCJGaXJzdFwiIG9ubHkgc3RhcnRzIHRoZSBzZXF1ZW5jZSBhdCBTbG90IDEuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdIb3dldmVyJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0xvZ2ljIGNsYXNoOiBUaGlyc3R5IGN1c3RvbWVycyBsaW5pbmcgdXAgaXMgbm90IGEgY29udHJhZGljdGlvbiB0byBtYWtpbmcgbGVtb25hZGUhJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZ2FwSW5kZXg6IDIsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnU3VkZGVubHknLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdFbGVjdHJpYyB3ZWxkISBcIlN1ZGRlbmx5XCIgaW50cm9kdWNlcyB0aGUgc25hcHBpbmcgc3ByaW5nIHN1cnByaXNlIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnRmlyc3QnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnVGltZSBjbGFzaDogXCJGaXJzdFwiIGNhbm5vdCBhcHBlYXIgbmVhciB0aGUgZW5kIG9mIHRoZSB0cmFjay4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgd29yZDogJ0ZpbmFsbHknLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnVGltZSBjbGFzaDogVGhlcmUgaXMgc3RpbGwgb25lIG1vcmUgcGFuZWwgc2hvd2luZyBob3cgZXZlcnlvbmUgcmVhY3RzIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnRm9yIGV4YW1wbGUnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnTG9naWMgY2xhc2g6IFwiRm9yIGV4YW1wbGVcIiBsaXN0cyBhbiBpbGx1c3RyYXRpb24sIG5vdCBhIHN1ZGRlbiBtZWNoYW5pY2FsIHNuYXAhJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZ2FwSW5kZXg6IDMsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnQ29uc2VxdWVudGx5JyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnTWFzdGVyIHdlbGQhIFwiQ29uc2VxdWVudGx5XCIgbGlua3MgY2F1c2UgKGZvdW50YWluKSB0byBlZmZlY3QgKGNhdGNoaW5nIGN1cHMpIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnQmVmb3JlJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1RpbWUgY2xhc2g6IEtpZHMgY291bGQgbm90IGNhdGNoIHRoZSBsZW1vbmFkZSBzaG93ZXIgYmVmb3JlIGl0IHNwcmF5ZWQhJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdGaXJzdCcsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdUaW1lIGNsYXNoOiBcIkZpcnN0XCIgc3RhcnRzIGEgc3RvcnksIG5vdCB0aGUgZmluYWwgcGF5b2ZmLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnSG93ZXZlcicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdMb2dpYyBjbGFzaDogSG9sZGluZyB1cCBjdXBzIGlzIGEgZGlyZWN0IHJlc3VsdCBvZiB0aGUgbGVtb25hZGUgc2hvd2VyLCBub3QgYW4gb3Bwb3NpdGUhJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHBsb3RUd2lzdDoge1xuICAgICAgdGl0bGU6ICdUSEUgUkFJTkNMT1VEIFNBQk9UQUdFIScsXG4gICAgICBpbnRyb1RleHQ6ICdUd2lzdCBhbGVydCEgSW5zdGVhZCBvZiBhIGxlbW9uYWRlIGZvdW50YWluLCBhIHN1cnByaXNlIHN1bW1lciByYWluY2xvdWQgcG91cnMgb24gU2xvdCA0ISBSZS13ZWxkIEJyaWRnZXMgMyBhbmQgNCB0byBtYXRjaCEnLFxuICAgICAgcmVwbGFjZVNsb3RJbmRleDogMyxcbiAgICAgIHR3aXN0UGFuZWw6IHtcbiAgICAgICAgaWQ6ICdwMl90d2lzdCcsXG4gICAgICAgIG9yZGVySW5kZXg6IDMsXG4gICAgICAgIGltYWdlOiAnYXNzZXRzL3BhbmVscy9wMl90d2lzdC5qcGcnLFxuICAgICAgICBjYXB0aW9uOiAnQSBzdXJwcmlzZSBzdW1tZXIgcmFpbmNsb3VkIHJvbGxlZCBvdmVyaGVhZCBhbmQgcG91cmVkIGNvb2wgcmFpbmRyb3BzIG9udG8gdGhlIHN0YW5kIScsXG4gICAgICAgIGFjdGlvblBvcDogJ0RSSVAtRFJPUCEnLFxuICAgICAgICBvcmRlckhpbnQ6ICdUaGUgc3VycHJpc2UgcmFpbmNsb3VkIGFycml2ZXMgaW4gU2xvdCA0IScsXG4gICAgICB9LFxuICAgICAgdXBkYXRlZEJyaWRnZXM6IFtcbiAgICAgICAge1xuICAgICAgICAgIGdhcEluZGV4OiAyLFxuICAgICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgd29yZDogJ0hvd2V2ZXInLFxuICAgICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICAgIGZlZWRiYWNrOiAnU2hhcnAgY29udHJhc3QhIEN1c3RvbWVycyBsaW5lZCB1cCBmb3IgYSBzdW5ueSB0cmVhdFx1MjAxNEhPV0VWRVIsIGEgcmFpbmNsb3VkIHJvbGxlZCBpbiEnLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgd29yZDogJ0ZpcnN0JyxcbiAgICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgICAgZmVlZGJhY2s6ICdUaW1lIGNsYXNoOiBcIkZpcnN0XCIgYmVsb25ncyBhdCB0aGUgYmVnaW5uaW5nIG9mIHRoZSBjb21pYy4nLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgd29yZDogJ0ZpbmFsbHknLFxuICAgICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgICBmZWVkYmFjazogJ1RpbWUgY2xhc2g6IFRoZXJlIGlzIHN0aWxsIG9uZSBtb3JlIHBhbmVsIGFmdGVyIHRoZSByYWluY2xvdWQhJyxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHdvcmQ6ICdUaGVyZWZvcmUnLFxuICAgICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgICBmZWVkYmFjazogJ0xvZ2ljIGNsYXNoOiBOZWlnaGJvcnMgbGluaW5nIHVwIGRpZCBub3QgY2F1c2UgYSByYWluY2xvdWQgdG8gYXBwZWFyIScsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgIF0sXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICBnYXBJbmRleDogMyxcbiAgICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHdvcmQ6ICdFdmVuIHNvJyxcbiAgICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgICBmZWVkYmFjazogJ1N1cGVyYiB3ZWxkISBcIkV2ZW4gc29cIiBzaG93cyBldmVyeW9uZSBrZXB0IGxhdWdoaW5nIGFuZCBjZWxlYnJhdGluZyBkZXNwaXRlIHRoZSByYWluIScsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB3b3JkOiAnRmlyc3QnLFxuICAgICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgICBmZWVkYmFjazogJ1RpbWUgY2xhc2g6IFwiRmlyc3RcIiBjYW5ub3QgaW50cm9kdWNlIHRoZSBsYXN0IHBhbmVsIScsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB3b3JkOiAnQmVmb3JlJyxcbiAgICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgICAgZmVlZGJhY2s6ICdUaW1lIGNsYXNoOiBcIkJlZm9yZVwiIHBvaW50cyBiYWNrd2FyZCBpbnN0ZWFkIG9mIHdyYXBwaW5nIHVwIHRoZSBzY2VuZS4nLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgd29yZDogJ0JlY2F1c2UnLFxuICAgICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgICBmZWVkYmFjazogJ0xvZ2ljIGNsYXNoOiBSYWluIG5vcm1hbGx5IHNlbmRzIHBlb3BsZSBpbnNpZGVcdTIwMTR5b3UgbmVlZCBhIGNvbnRyYXN0IHdvcmQgbGlrZSBcIkV2ZW4gc29cIiEnLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICBdLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9LFxuICB9LFxuXG4gIHtcbiAgICBpZDogJ21vb25waWVfcmVzY3VlJyxcbiAgICBzaG9ydExhYmVsOiAnMy4gTW9vbi1QaWUgKDYpJyxcbiAgICB0aXRsZTogJ1RoZSBNaWRuaWdodCBNb29uLVBpZSBSZXNjdWUnLFxuICAgIGdyYWRlVGFnOiAnR3JhZGUgNFx1MjAxMzUnLFxuICAgIHBhbmVsczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3AzXzEnLFxuICAgICAgICBvcmRlckluZGV4OiAwLFxuICAgICAgICBpbWFnZTogJ2Fzc2V0cy9wYW5lbHMvcDNfMS5qcGcnLFxuICAgICAgICBjYXB0aW9uOiAnQmFybmFieSBwYWNrZWQgdGhlIHdhcm0gbW9vbi1waWUgaW50byBhIGJyYXNzIGxhbnRlcm4gYmFza2V0IGF0IHN1bnNldC4nLFxuICAgICAgICBhY3Rpb25Qb3A6ICdDTElDSyEnLFxuICAgICAgICBvcmRlckhpbnQ6ICdQYWNraW5nIHRoZSBtb29uLXBpZSBpbiB0aGUgYmFrZXJ5IGhhcHBlbnMgZmlyc3QgKFNsb3QgMSkhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDNfMicsXG4gICAgICAgIG9yZGVySW5kZXg6IDEsXG4gICAgICAgIGltYWdlOiAnYXNzZXRzL3BhbmVscy9wM18yLmpwZycsXG4gICAgICAgIGNhcHRpb246ICdIZSBsYXVuY2hlZCBoaXMgZ2xpZGVyIG9mZiB0aGUgYmFrZXJ5IHJvb2YgYW5kIHNvYXJlZCBhYm92ZSB0aGUgc2xlZXB5IHRvd24uJyxcbiAgICAgICAgYWN0aW9uUG9wOiAnU09BUiEnLFxuICAgICAgICBvcmRlckhpbnQ6ICdCYXJuYWJ5IHRha2VzIG9mZiBmcm9tIHRoZSByb29mIHJpZ2h0IGFmdGVyIHBhY2tpbmcgKFNsb3QgMikuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDNfMycsXG4gICAgICAgIG9yZGVySW5kZXg6IDIsXG4gICAgICAgIGltYWdlOiAnYXNzZXRzL3BhbmVscy9wM18zLmpwZycsXG4gICAgICAgIGNhcHRpb246ICdEb3duIGJlbG93LCB0aGUgbGlnaHRob3VzZSBrZWVwZXIgc3F1aW50ZWQgaW50byB0aGUgdGhpY2sgaGFyYm9yIGZvZy4nLFxuICAgICAgICBhY3Rpb25Qb3A6ICdITU1NLi4uJyxcbiAgICAgICAgb3JkZXJIaW50OiAnTWVhbndoaWxlLCB0aGUgbGlnaHRob3VzZSBrZWVwZXIgd2F0Y2hlcyB0aGUgZm9nZ3kgc2t5IChTbG90IDMpLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3AzXzQnLFxuICAgICAgICBvcmRlckluZGV4OiAzLFxuICAgICAgICBpbWFnZTogJ2Fzc2V0cy9wYW5lbHMvcDNfNC5qcGcnLFxuICAgICAgICBjYXB0aW9uOiAnQSBndXN0IG9mIHNhbHR5IHNlYSB3aW5kIHJhdHRsZWQgQmFybmFieVx1MjAxOXMgd2luZ3MgYW5kIGJsZXcgaGltIG9mZiBjb3Vyc2UhJyxcbiAgICAgICAgYWN0aW9uUG9wOiAnR1VTVCEnLFxuICAgICAgICBvcmRlckhpbnQ6ICdUaGUgZ3VzdCBvZiB3aW5kIGhpdHMgbWlkLWZsaWdodCBiZWZvcmUgQmFybmFieSBvcGVucyB0aGUgbGFudGVybiAoU2xvdCA0KS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdwM181JyxcbiAgICAgICAgb3JkZXJJbmRleDogNCxcbiAgICAgICAgaW1hZ2U6ICdhc3NldHMvcGFuZWxzL3AzXzUuanBnJyxcbiAgICAgICAgY2FwdGlvbjogJ0Jhcm5hYnkgZmxpcHBlZCBvcGVuIHRoZSBsYW50ZXJuIGxpZCBzbyB0aGUgcGllXHUyMDE5cyBnb2xkZW4gZ2xvdyBjdXQgdGhlIG1pc3QuJyxcbiAgICAgICAgYWN0aW9uUG9wOiAnR0xFQU0hJyxcbiAgICAgICAgb3JkZXJIaW50OiAnT3BlbmluZyB0aGUgZ2xvd2luZyBsYW50ZXJuIHNvbHZlcyB0aGUgZm9nIHByb2JsZW0gcmlnaHQgYmVmb3JlIGxhbmRpbmcgKFNsb3QgNSkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncDNfNicsXG4gICAgICAgIG9yZGVySW5kZXg6IDUsXG4gICAgICAgIGltYWdlOiAnYXNzZXRzL3BhbmVscy9wM182LmpwZycsXG4gICAgICAgIGNhcHRpb246ICdHdWlkZWQgYnkgdGhlIHdhcm0gYmVhbSwgaGUgbGFuZGVkIHNhZmVseSBhbmQgc2hhcmVkIHRoZSBtb29uLXBpZSBieSB0aGUgc2VhLicsXG4gICAgICAgIGFjdGlvblBvcDogJ0hPT1JBWSEnLFxuICAgICAgICBvcmRlckhpbnQ6ICdMYW5kaW5nIHNhZmVseSBhbmQgc2hhcmluZyB0aGUgbW9vbi1waWUgaXMgdGhlIGdyYW5kIGZpbmFsZSAoU2xvdCA2KSEnLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGJyaWRnZXM6IFtcbiAgICAgIHtcbiAgICAgICAgZ2FwSW5kZXg6IDAsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnTmV4dCcsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1Ntb290aCB3ZWxkISBcIk5leHRcIiBjb25uZWN0cyBwYWNraW5nIHRoZSBiYXNrZXQgdG8gbGF1bmNoaW5nIHRoZSBnbGlkZXIuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdIb3dldmVyJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0xvZ2ljIGNsYXNoOiBMYXVuY2hpbmcgdGhlIGdsaWRlciBjb250aW51ZXMgQmFybmFieVx1MjAxOXMgcGxhbiByYXRoZXIgdGhhbiBvcHBvc2luZyBpdC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgd29yZDogJ0ZpbmFsbHknLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnVGltZSBjbGFzaDogXCJGaW5hbGx5XCIgYmVsb25ncyBhdCB0aGUgZW5kIG9mIGEgNi1wYW5lbCBhZHZlbnR1cmUhJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdDb25zZXF1ZW50bHknLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnTG9naWMgY2xhc2g6IFBhY2tpbmcgYSBwaWUgZG9lcyBub3QgZm9yY2UgYSBnbGlkZXIgdG8gbGF1bmNoXHUyMDE0dXNlIGEgdGltZS1vcmRlciB3b3JkIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGdhcEluZGV4OiAxLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgd29yZDogJ01lYW53aGlsZScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1Nwb3Qgb24hIFwiTWVhbndoaWxlXCIgc2hpZnRzIHRvIHRoZSBsaWdodGhvdXNlIGtlZXBlciB3YXRjaGluZyBhdCB0aGUgc2FtZSB0aW1lIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnRmluYWxseScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdUaW1lIGNsYXNoOiBUaGUgcmVzY3VlIGlzIG9ubHkgaGFsZndheSBzdGFydGVkIScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnRmlyc3QnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnVGltZSBjbGFzaDogXCJGaXJzdFwiIG9ubHkgb3BlbnMgUGFuZWwgMS4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgd29yZDogJ1RoZXJlZm9yZScsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdMb2dpYyBjbGFzaDogQmFybmFieSBzb2FyaW5nIG92ZXIgdG93biBkaWQgbm90IGNhdXNlIHRoaWNrIGhhcmJvciBmb2chJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgZ2FwSW5kZXg6IDIsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnU3VkZGVubHknLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdEcmFtYXRpYyB3ZWxkISBcIlN1ZGRlbmx5XCIgc2lnbmFscyB0aGUgc2hhcnAgZ3VzdCBvZiBzZWEgd2luZCEnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgd29yZDogJ0ZpbmFsbHknLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnVGltZSBjbGFzaDogVHdvIG1vcmUgcGFuZWxzIHN0aWxsIGZvbGxvdyB0aGUgd2luZCBndXN0IScsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnRmlyc3QnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnVGltZSBjbGFzaDogXCJGaXJzdFwiIGNhbm5vdCBnbyBpbiB0aGUgbWlkZGxlIG9mIHRoZSBmbGlnaHQuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdJbiBjb25jbHVzaW9uJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ0xvZ2ljIGNsYXNoOiBcIkluIGNvbmNsdXNpb25cIiB3cmFwcyB1cCBhIHN0b3J5LCBub3QgYSBzdWRkZW4gbWlkLWFpciBzdG9ybSEnLFxuICAgICAgICAgIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBnYXBJbmRleDogMyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdUaGVyZWZvcmUnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdTbWFydCBsb2dpYyB3ZWxkISBCZWNhdXNlIHRoZSB3aW5kIGJsZXcgaGltIGludG8gZm9nLCBoZSBvcGVuZWQgdGhlIGdsb3dpbmcgbGFudGVybiEnLFxuICAgICAgICAgIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAgd29yZDogJ0ZpcnN0JyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1RpbWUgY2xhc2g6IFwiRmlyc3RcIiBvbmx5IGJlbG9uZ3MgYXQgdGhlIHN0YXJ0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnQmVmb3JlJyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1RpbWUgY2xhc2g6IEJhcm5hYnkgb3BlbmVkIHRoZSBsYW50ZXJuIGFmdGVyIHRoZSB3aW5kIGd1c3QsIG5vdCBiZWZvcmUuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdGaW5hbGx5JyxcbiAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICBmZWVkYmFjazogJ1RpbWUgY2xhc2g6IEhlIHN0aWxsIGhhcyB0byBsYW5kIGFuZCBzaGFyZSB0aGUgbW9vbi1waWUgaW4gU2xvdCA2IScsXG4gICAgICAgICAgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGdhcEluZGV4OiA0LFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAge1xuICAgICAgICAgICAgd29yZDogJ0ZpbmFsbHknLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdHb2xkZW4gZmluYWxlIHdlbGQhIFwiRmluYWxseVwiIGxhbmRzIHRoZSBtaWRuaWdodCBtb29uLXBpZSByZXNjdWUhJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdGaXJzdCcsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdUaW1lIGNsYXNoOiBcIkZpcnN0XCIgb3BlbnMgYSBzdG9yeSwgbmV2ZXIgdGhlIGxhc3QgcGFuZWwhJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIHdvcmQ6ICdNZWFud2hpbGUnLFxuICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgIGZlZWRiYWNrOiAnVGltZSBjbGFzaDogU2hhcmluZyBwaWUgb24gdGhlIHBvcmNoIGhhcHBlbnMgYWZ0ZXIgY3V0dGluZyB0aHJvdWdoIHRoZSBtaXN0LicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICB3b3JkOiAnSG93ZXZlcicsXG4gICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgZmVlZGJhY2s6ICdMb2dpYyBjbGFzaDogTGFuZGluZyBzYWZlbHkgaXMgdGhlIGhhcHB5IHJlc3VsdCBvZiB0aGUgbGlnaHQgYmVhbSwgbm90IGEgY29udHJhc3QhJyxcbiAgICAgICAgICB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICAgIHBsb3RUd2lzdDoge1xuICAgICAgdGl0bGU6ICdUSEUgU0xFRVBZIFNFQUdVTEwhJyxcbiAgICAgIGludHJvVGV4dDogJ1dpbGQgdHdpc3QhIEluIFNsb3QgNCwgYSBnaWFudCBzbGVlcHkgc2VhZ3VsbCBwZXJjaGVzIHJpZ2h0IG9uIEJhcm5hYnlcdTIwMTlzIHdpbmchIFJlLXdlbGQgQnJpZGdlcyAzIGFuZCA0IHRvIGd1aWRlIHRoZW0gc2FmZWx5IGhvbWUhJyxcbiAgICAgIHJlcGxhY2VTbG90SW5kZXg6IDMsXG4gICAgICB0d2lzdFBhbmVsOiB7XG4gICAgICAgIGlkOiAncDNfdHdpc3QnLFxuICAgICAgICBvcmRlckluZGV4OiAzLFxuICAgICAgICBpbWFnZTogJ2Fzc2V0cy9wYW5lbHMvcDNfdHdpc3QuanBnJyxcbiAgICAgICAgY2FwdGlvbjogJ0EgZ2lhbnQgc2xlZXB5IHNlYWd1bGwgbWlzdG9vayB0aGUgZ2xpZGVyIGZvciBhIGNsb3VkIGFuZCBwZXJjaGVkIG9uIHRoZSB3aW5nIScsXG4gICAgICAgIGFjdGlvblBvcDogJ1NRVUFXSyEnLFxuICAgICAgICBvcmRlckhpbnQ6ICdUaGUgc2xlZXB5IHNlYWd1bGwgbGFuZHMgb24gdGhlIGdsaWRlciB3aW5nIGluIFNsb3QgNCEnLFxuICAgICAgfSxcbiAgICAgIHVwZGF0ZWRCcmlkZ2VzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBnYXBJbmRleDogMixcbiAgICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHdvcmQ6ICdTdWRkZW5seScsXG4gICAgICAgICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgICAgICAgZmVlZGJhY2s6ICdDcmlzcCB3ZWxkISBcIlN1ZGRlbmx5XCIgaW50cm9kdWNlcyB0aGUgc3VycHJpc2Ugc2VhZ3VsbCBwYXNzZW5nZXIhJyxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHdvcmQ6ICdGaXJzdCcsXG4gICAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICAgIGZlZWRiYWNrOiAnVGltZSBjbGFzaDogXCJGaXJzdFwiIGJlbG9uZ3MgYXQgdGhlIHZlcnkgc3RhcnQgb2YgdGhlIHN0cmlwLicsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB3b3JkOiAnRmluYWxseScsXG4gICAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICAgIGZlZWRiYWNrOiAnVGltZSBjbGFzaDogVGhlcmUgYXJlIHN0aWxsIHR3byBwYW5lbHMgbGVmdCBhZnRlciB0aGUgc2VhZ3VsbCBsYW5kcyEnLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgd29yZDogJ0luIHN1bW1hcnknLFxuICAgICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgICBmZWVkYmFjazogJ0xvZ2ljIGNsYXNoOiBcIkluIHN1bW1hcnlcIiBjbG9zZXMgYW4gZXNzYXksIG5vdCBhIHN1cnByaXNlIG1pZC1haXIgdmlzaXRvciEnLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICBdLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgZ2FwSW5kZXg6IDMsXG4gICAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB3b3JkOiAnQ29uc2VxdWVudGx5JyxcbiAgICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgICBmZWVkYmFjazogJ0JyaWxsaWFudCBjYXVzZS1hbmQtZWZmZWN0IHdlbGQhIEJlY2F1c2UgdGhlIHNlYWd1bGwgdGlsdGVkIHRoZW0gaW4gdGhlIGZvZywgQmFybmFieSBsaXQgdGhlIGxhbnRlcm4hJyxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHdvcmQ6ICdGaXJzdCcsXG4gICAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICAgIGZlZWRiYWNrOiAnVGltZSBjbGFzaDogXCJGaXJzdFwiIGNhbm5vdCBnbyBiZXR3ZWVuIFNsb3RzIDQgYW5kIDUhJyxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgICB7XG4gICAgICAgICAgICAgIHdvcmQ6ICdCZWZvcmUnLFxuICAgICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgICBmZWVkYmFjazogJ1RpbWUgY2xhc2g6IE9wZW5pbmcgdGhlIGxhbnRlcm4gaGFwcGVucyBhcyBhIHJlc3BvbnNlIGFmdGVyIHRoZSBzZWFndWxsIGxhbmRzLicsXG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAge1xuICAgICAgICAgICAgICB3b3JkOiAnRmluYWxseScsXG4gICAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICAgIGZlZWRiYWNrOiAnVGltZSBjbGFzaDogU2xvdCA2IGlzIHN0aWxsIHdhaXRpbmcgZm9yIHRoZSBmaW5hbGUhJyxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgXSxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgfSxcbl07XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgdHlwZSBTZnhLZXkgPVxuICB8ICdwaWNrdXAnXG4gIHwgJ3NuYXAnXG4gIHwgJ3dlbGQnXG4gIHwgJ2NsYXNoJ1xuICB8ICd0d2lzdCdcbiAgfCAncGFnZV90dXJuJ1xuICB8ICdmYW5mYXJlJ1xuICB8ICdjbGljayc7XG5cbmNsYXNzIFN0dWRpb0F1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2NvbWljX2Zsb3dfdHJhY2tfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHVubG9ja0FuZFN0YXJ0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLm1nci51bmxvY2soKTtcbiAgICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBhd2FpdCB0aGlzLm1nci5sb2FkKHtcbiAgICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3N0dWRpby5tcDMnLFxuICAgICAgICAgIHBpY2t1cDogJ2Fzc2V0cy9hdWRpby9zZnhfcGlja3VwLndhdicsXG4gICAgICAgICAgc25hcDogJ2Fzc2V0cy9hdWRpby9zZnhfc25hcC53YXYnLFxuICAgICAgICAgIHdlbGQ6ICdhc3NldHMvYXVkaW8vc2Z4X3dlbGQud2F2JyxcbiAgICAgICAgICBjbGFzaDogJ2Fzc2V0cy9hdWRpby9zZnhfY2xhc2gud2F2JyxcbiAgICAgICAgICB0d2lzdDogJ2Fzc2V0cy9hdWRpby9zZnhfdHdpc3Qud2F2JyxcbiAgICAgICAgICBwYWdlX3R1cm46ICdhc3NldHMvYXVkaW8vc2Z4X3BhZ2VfdHVybi53YXYnLFxuICAgICAgICAgIGZhbmZhcmU6ICdhc3NldHMvYXVkaW8vc2Z4X2ZhbmZhcmUud2F2JyxcbiAgICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIGZhZGVNczogNjAwIH0pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1dG9wbGF5IGVycm9ycyBiZWZvcmUgdXNlciBnZXN0dXJlXG4gICAgfVxuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGtleSwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC44LFxuICAgICAgaml0dGVyOiBvcHRzPy5qaXR0ZXIgPz8gMC4wNSxcbiAgICB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3Qgc3R1ZGlvQXVkaW8gPSBuZXcgU3R1ZGlvQXVkaW8oKTtcbiIsICJpbnRlcmZhY2UgUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBhbHBoYTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgcm90YXRpb246IG51bWJlcjtcbiAgdlJvdDogbnVtYmVyO1xuICBzaGFwZTogJ3NwYXJrJyB8ICdjb25mZXR0aScgfCAnc3RhcicgfCAnemlnemFnJztcbn1cblxuaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEZ4Q2FudmFzIHtcbiAgcHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJEO1xuICBwcml2YXRlIHdpZHRoID0gMTtcbiAgcHJpdmF0ZSBoZWlnaHQgPSAxO1xuICBwcml2YXRlIHBhcnRpY2xlczogUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGR1c3Q6IER1c3RNb3RlW10gPSBbXTtcbiAgcHJpdmF0ZSB0aW1lID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdFRzID0gMDtcblxuICBjb25zdHJ1Y3RvcihjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5jYW52YXMgPSBjYW52YXM7XG4gICAgY29uc3QgY3R4ID0gY2FudmFzLmdldENvbnRleHQoJzJkJyk7XG4gICAgaWYgKCFjdHgpIHRocm93IG5ldyBFcnJvcignMkQgY29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgdGhpcy5yZXNpemUoKTtcbiAgICB0aGlzLmluaXREdXN0KCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMucmVzaXplKTtcbiAgICB0aGlzLmxhc3RUcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMubG9vcCh0aGlzLmxhc3RUcyk7XG4gIH1cblxuICBwcml2YXRlIHJlc2l6ZSA9ICgpOiB2b2lkID0+IHtcbiAgICBjb25zdCBkcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgdGhpcy5oZWlnaHQgPSB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy5jYW52YXMud2lkdGggPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMud2lkdGggKiBkcHIpKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLm1heCgxLCBNYXRoLmZsb29yKHRoaXMuaGVpZ2h0ICogZHByKSk7XG4gICAgdGhpcy5jdHguc2V0VHJhbnNmb3JtKGRwciwgMCwgMCwgZHByLCAwLCAwKTtcbiAgfTtcblxuICBwcml2YXRlIGluaXREdXN0KCk6IHZvaWQge1xuICAgIHRoaXMuZHVzdCA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgdGhpcy5kdXN0LnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogdGhpcy53aWR0aCxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIHRoaXMuaGVpZ2h0LFxuICAgICAgICByOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICB2eDogNiArIE1hdGgucmFuZG9tKCkgKiAxMCxcbiAgICAgICAgdnk6IC0zICsgTWF0aC5yYW5kb20oKSAqIDYsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIGJ1cnN0V2VsZCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9ycyA9IFsnIzFkOWE4YycsICcjZmZkMTY2JywgJyNmMjlmMjQnLCAnI2ZmZmZmZiddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjA7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyAyMCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMjU7XG4gICAgICBjb25zdCBzcGQgPSA4NSArIE1hdGgucmFuZG9tKCkgKiAxNjU7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gMzUsXG4gICAgICAgIHNpemU6IDUgKyBNYXRoLnJhbmRvbSgpICogNSxcbiAgICAgICAgY29sb3I6IGNvbG9yc1tpICUgY29sb3JzLmxlbmd0aF0sXG4gICAgICAgIGFscGhhOiAxLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjU1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIHJvdGF0aW9uOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHZSb3Q6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDksXG4gICAgICAgIHNoYXBlOiBpICUgMyA9PT0gMCA/ICdzdGFyJyA6ICdzcGFyaycsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBidXJzdENsYXNoKHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29sb3JzID0gWycjZTg1ZDRhJywgJyNmMjlmMjQnLCAnI2I5M2EyYiddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gNzAgKyBNYXRoLnJhbmRvbSgpICogMTMwO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCAtIDIwLFxuICAgICAgICBzaXplOiA2ICsgTWF0aC5yYW5kb20oKSAqIDUsXG4gICAgICAgIGNvbG9yOiBjb2xvcnNbaSAlIGNvbG9ycy5sZW5ndGhdLFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40MiArIE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgICByb3RhdGlvbjogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB2Um90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMixcbiAgICAgICAgc2hhcGU6ICd6aWd6YWcnLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgYnVyc3RDZWxlYnJhdGlvbigpOiB2b2lkIHtcbiAgICBjb25zdCBjb2xvcnMgPSBbJyMxZDlhOGMnLCAnI2YyOWYyNCcsICcjZTg1ZDRhJywgJyNmZmQxNjYnLCAnI2ZkZjZlNiddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNTY7IGkrKykge1xuICAgICAgY29uc3QgeCA9IHRoaXMud2lkdGggKiAoMC4xNSArIE1hdGgucmFuZG9tKCkgKiAwLjcpO1xuICAgICAgY29uc3QgeSA9IHRoaXMuaGVpZ2h0ICogKDAuMTUgKyBNYXRoLnJhbmRvbSgpICogMC4yNSk7XG4gICAgICBjb25zdCBhbmcgPSAtTWF0aC5QSSAvIDIgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxLjk7XG4gICAgICBjb25zdCBzcGQgPSAxMjAgKyBNYXRoLnJhbmRvbSgpICogMjQwO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCxcbiAgICAgICAgc2l6ZTogNiArIE1hdGgucmFuZG9tKCkgKiA2LFxuICAgICAgICBjb2xvcjogY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXSxcbiAgICAgICAgYWxwaGE6IDEsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDEuMSArIE1hdGgucmFuZG9tKCkgKiAwLjcsXG4gICAgICAgIHJvdGF0aW9uOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIHZSb3Q6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDEwLFxuICAgICAgICBzaGFwZTogaSAlIDQgPT09IDAgPyAnc3RhcicgOiAnY29uZmV0dGknLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oZHQsIDAuMDUpO1xuICAgIHRoaXMudGltZSArPSBjbGFtcGVkRHQ7XG5cbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kdXN0KSB7XG4gICAgICBkLnggKz0gZC52eCAqIGNsYW1wZWREdDtcbiAgICAgIGQueSArPSAoZC52eSArIE1hdGguc2luKHRoaXMudGltZSAqIDEuNCArIGQucGhhc2UpICogNCkgKiBjbGFtcGVkRHQ7XG4gICAgICBpZiAoZC54ID4gdGhpcy53aWR0aCArIDEwKSBkLnggPSAtMTA7XG4gICAgICBpZiAoZC55IDwgLTEwKSBkLnkgPSB0aGlzLmhlaWdodCArIDEwO1xuICAgICAgaWYgKGQueSA+IHRoaXMuaGVpZ2h0ICsgMTApIGQueSA9IC0xMDtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBjbGFtcGVkRHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGNsYW1wZWREdDtcbiAgICAgIHAudnkgKz0gKHAuc2hhcGUgPT09ICdjb25mZXR0aScgPyAyODAgOiAyMTApICogY2xhbXBlZER0O1xuICAgICAgcC52eCAqPSAwLjk4NTtcbiAgICAgIHAucm90YXRpb24gKz0gcC52Um90ICogY2xhbXBlZER0O1xuICAgICAgcC5hbHBoYSA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuY3R4O1xuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdGhpcy53aWR0aCwgdGhpcy5oZWlnaHQpO1xuXG4gICAgLy8gU3VidGxlIHdhcm0gc3VubGl0IHN0dWRpbyBkdXN0IG1vdGVzXG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZHVzdCkge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjIyICsgMC4xNiAqIE1hdGguc2luKHRoaXMudGltZSAqIDIgKyBkLnBoYXNlKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyNTUsIDI0MSwgMTk4LCAke3B1bHNlLnRvRml4ZWQoMyl9KWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGQueCwgZC55LCBkLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIGNlbGVicmF0b3J5ICYgZWRpdG9yaWFsIEZYIHBhcnRpY2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBhcnRpY2xlcykge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IE1hdGgubWF4KDAsIHAuYWxwaGEpO1xuICAgICAgY3R4LnRyYW5zbGF0ZShwLngsIHAueSk7XG4gICAgICBjdHgucm90YXRlKHAucm90YXRpb24pO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHAuY29sb3I7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzJiMjExOCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS41O1xuXG4gICAgICBpZiAocC5zaGFwZSA9PT0gJ2NvbmZldHRpJykge1xuICAgICAgICBjdHguZmlsbFJlY3QoLXAuc2l6ZSAqIDAuNiwgLXAuc2l6ZSAqIDAuMzUsIHAuc2l6ZSAqIDEuMiwgcC5zaXplICogMC43KTtcbiAgICAgICAgY3R4LnN0cm9rZVJlY3QoLXAuc2l6ZSAqIDAuNiwgLXAuc2l6ZSAqIDAuMzUsIHAuc2l6ZSAqIDEuMiwgcC5zaXplICogMC43KTtcbiAgICAgIH0gZWxzZSBpZiAocC5zaGFwZSA9PT0gJ3N0YXInKSB7XG4gICAgICAgIHRoaXMuZHJhd1N0YXIoY3R4LCBwLnNpemUpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9IGVsc2UgaWYgKHAuc2hhcGUgPT09ICd6aWd6YWcnKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbygtcC5zaXplLCAtcC5zaXplICogMC40KTtcbiAgICAgICAgY3R4LmxpbmVUbygtcC5zaXplICogMC4yLCBwLnNpemUgKiAwLjQpO1xuICAgICAgICBjdHgubGluZVRvKHAuc2l6ZSAqIDAuMywgLXAuc2l6ZSAqIDAuNCk7XG4gICAgICAgIGN0eC5saW5lVG8ocC5zaXplLCBwLnNpemUgKiAwLjQpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBwLmNvbG9yO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDAsIDAsIHAuc2l6ZSAqIDAuNTUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGFyKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCByOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIGNvbnN0IHJhZCA9IGkgJSAyID09PSAwID8gciA6IHIgKiAwLjQyO1xuICAgICAgY29uc3QgYSA9IChNYXRoLlBJICogaSkgLyA0O1xuICAgICAgY29uc3Qgc3ggPSBNYXRoLmNvcyhhKSAqIHJhZDtcbiAgICAgIGNvbnN0IHN5ID0gTWF0aC5zaW4oYSkgKiByYWQ7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyhzeCwgc3kpO1xuICAgICAgZWxzZSBjdHgubGluZVRvKHN4LCBzeSk7XG4gICAgfVxuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9ICh0czogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSAodHMgLSB0aGlzLmxhc3RUcykgLyAxMDAwO1xuICAgIHRoaXMubGFzdFRzID0gdHM7XG4gICAgaWYgKCF0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5zdGVwKGR0KTtcbiAgICB9XG4gICAgdGhpcy5yYWZJZCA9IHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aGlzLmxvb3ApO1xuICB9O1xuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgY2FuY2VsQW5pbWF0aW9uRnJhbWUodGhpcy5yYWZJZCk7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMucmVzaXplKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTVE9SSUVTIH0gZnJvbSAnLi9zdG9yaWVzJztcbmltcG9ydCB7IHN0dWRpb0F1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBGeENhbnZhcyB9IGZyb20gJy4vZnhDYW52YXMnO1xuaW1wb3J0IHR5cGUge1xuICBCcmlkZ2VTcGVjLFxuICBDb21pY1BhbmVsLFxuICBHYW1lRGVidWdTdGF0ZSxcbiAgU2F2ZURhdGEsXG4gIFN0b3J5RGVmaW5pdGlvbixcbiAgVHJhbnNpdGlvbk9wdGlvbixcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgY29tcGxldGVkU3RvcmllczogW10sXG4gIGNvbXBsZXRlZFR3aXN0czogW10sXG4gIGxhc3RTdG9yeUluZGV4OiAwLFxufTtcblxuaW50ZXJmYWNlIEJyaWRnZVN0YXRlIHtcbiAgc2VsZWN0ZWRXb3JkOiBzdHJpbmcgfCBudWxsO1xuICB3ZWxkZWQ6IGJvb2xlYW47XG4gIGNsYXNoZWQ6IGJvb2xlYW47XG59XG5cbmNsYXNzIENvbWljRmxvd0dhbWUge1xuICBwcml2YXRlIGZ4OiBGeENhbnZhcztcbiAgcHJpdmF0ZSBzYXZlOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdwbGF5YmFjaycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIHN0b3J5SW5kZXggPSAwO1xuICBwcml2YXRlIHR3aXN0QWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcblxuICAvLyBDdXJyZW50IHN0b3J5IHdvcmtpbmcgc3RhdGVcbiAgcHJpdmF0ZSBzbG90czogKENvbWljUGFuZWwgfCBudWxsKVtdID0gW107XG4gIHByaXZhdGUgdHJheTogQ29taWNQYW5lbFtdID0gW107XG4gIHByaXZhdGUgYnJpZGdlczogQnJpZGdlU3RhdGVbXSA9IFtdO1xuICBwcml2YXRlIHN0b3J5U29sdmVkT25jZSA9IGZhbHNlO1xuICBwcml2YXRlIHR3aXN0U29sdmVkT25jZSA9IGZhbHNlO1xuXG4gIC8vIFNlbGVjdGlvbiAmIERyYWcgc3RhdGVcbiAgcHJpdmF0ZSBzZWxlY3RlZFBhbmVsSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdTdGF0ZToge1xuICAgIHBhbmVsOiBDb21pY1BhbmVsO1xuICAgIHNvdXJjZVR5cGU6ICd0cmF5JyB8ICdzbG90JztcbiAgICBzb3VyY2VTbG90SW5kZXg6IG51bWJlcjtcbiAgICBzdGFydFg6IG51bWJlcjtcbiAgICBzdGFydFk6IG51bWJlcjtcbiAgICBtb3ZlZDogYm9vbGVhbjtcbiAgICBwb2ludGVySWQ6IG51bWJlcjtcbiAgICBzb3VyY2VFbDogSFRNTEVsZW1lbnQgfCBudWxsO1xuICB9IHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gQWN0aXZlIHRyYW5zaXRpb24gcGlja2VyIGJyaWRnZSBpbmRleFxuICBwcml2YXRlIGFjdGl2ZUJyaWRnZUluZGV4OiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICAvLyBQbGF5YmFjayBzdGF0ZVxuICBwcml2YXRlIHBsYXliYWNrU3RlcCA9IDA7XG4gIHByaXZhdGUgcGxheWJhY2tUaW1lciA9IDA7XG4gIHByaXZhdGUgcGxheWJhY2tBdXRvID0gdHJ1ZTtcbiAgcHJpdmF0ZSBwbGF5YmFja1JhZkxhc3QgPSAwO1xuICBwcml2YXRlIGdhbWVwYWRTY3JvbGxDb29sZG93biA9IDA7XG5cbiAgLy8gRE9NIHJlZnNcbiAgcHJpdmF0ZSBlbFN0b3J5VGFicyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsU3RvcnlUaXRsZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVHdpc3RCYWRnZSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRmVlZGJhY2shOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFBhbmVsc0NvdW50ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCcmlkZ2VzQ291bnQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFNjb3JlVmFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUcmFja1ZpZXdwb3J0ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUcmFja1JhaWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRyYWNrU2xpZGVyITogSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRyYXlDYXJkcyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVHJheVRpcCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsRHJhZ0dob3N0ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5QbGF5Q29taWMhOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0blR3aXN0ITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5NdXRlITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5SZXNldCE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsVGl0bGVPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gTW9kYWxzXG4gIHByaXZhdGUgZWxQaWNrZXJNb2RhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUGlja2VyVGl0bGUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFBpY2tlckNvbnRleHQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFBpY2tlck9wdGlvbnMhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFBpY2tlckhpbnQhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVsVGhlYXRlck1vZGFsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUaGVhdGVyVGl0bGUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRoZWF0ZXJSaWJib24hOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRoZWF0ZXJJbWchOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGVsVGhlYXRlclBvcCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVGhlYXRlckNhcHRpb24hOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRoZWF0ZXJQcm9ncmVzcyE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVGhlYXRlckFjdGlvbnMhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGVsVHdpc3RNb2RhbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsVHdpc3RNb2RhbFRpdGxlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUd2lzdE1vZGFsSW1nITogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFR3aXN0TW9kYWxEZXNjITogSFRNTEVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z4LWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMuZnggPSBuZXcgRnhDYW52YXMoY2FudmFzKTtcbiAgICB0aGlzLmJpbmREb20oKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnVwZGF0ZVBvaW50ZXJDb3B5KCk7XG4gICAgdGhpcy5leHBvc2VXaW5kb3dIYW5kbGUoKTtcbiAgICB2b2lkIHRoaXMuaW5pdFNhdmVBbmRCb290KCk7XG4gICAgdGhpcy5wbGF5YmFja1JhZkxhc3QgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy50aWNrKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZERvbSgpOiB2b2lkIHtcbiAgICB0aGlzLmVsU3RvcnlUYWJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0b3J5LXRhYnMnKSE7XG4gICAgdGhpcy5lbFN0b3J5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RvcnktdGl0bGUnKSE7XG4gICAgdGhpcy5lbFR3aXN0QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHdpc3QtYmFkZ2UnKSE7XG4gICAgdGhpcy5lbEZlZWRiYWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLWJhbm5lcicpITtcbiAgICB0aGlzLmVsUGFuZWxzQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFuZWxzLWNvdW50JykhO1xuICAgIHRoaXMuZWxCcmlkZ2VzQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnJpZGdlcy1jb3VudCcpITtcbiAgICB0aGlzLmVsU2NvcmVWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcmUtdmFsJykhO1xuICAgIHRoaXMuZWxUcmFja1ZpZXdwb3J0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyYWNrLXZpZXdwb3J0JykhO1xuICAgIHRoaXMuZWxUcmFja1JhaWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJhY2stcmFpbCcpITtcbiAgICB0aGlzLmVsVHJhY2tTbGlkZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJhY2stc2xpZGVyJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgICB0aGlzLmVsVHJheUNhcmRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyYXktY2FyZHMnKSE7XG4gICAgdGhpcy5lbFRyYXlUaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJheS10aXAnKSE7XG4gICAgdGhpcy5lbERyYWdHaG9zdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkcmFnLWdob3N0JykhO1xuICAgIHRoaXMuZWxCdG5QbGF5Q29taWMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXktY29taWMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsQnRuVHdpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXR3aXN0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbEJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsQnRuUmVzZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbFRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuXG4gICAgdGhpcy5lbFBpY2tlck1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BpY2tlci1tb2RhbCcpITtcbiAgICB0aGlzLmVsUGlja2VyVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGlja2VyLXRpdGxlJykhO1xuICAgIHRoaXMuZWxQaWNrZXJDb250ZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BpY2tlci1jb250ZXh0JykhO1xuICAgIHRoaXMuZWxQaWNrZXJPcHRpb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BpY2tlci1vcHRpb25zJykhO1xuICAgIHRoaXMuZWxQaWNrZXJIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BpY2tlci1oaW50JykhO1xuXG4gICAgdGhpcy5lbFRoZWF0ZXJNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aGVhdGVyLW1vZGFsJykhO1xuICAgIHRoaXMuZWxUaGVhdGVyVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGhlYXRlci10aXRsZScpITtcbiAgICB0aGlzLmVsVGhlYXRlclJpYmJvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aGVhdGVyLXJpYmJvbicpITtcbiAgICB0aGlzLmVsVGhlYXRlckltZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aGVhdGVyLWltZycpIGFzIEhUTUxJbWFnZUVsZW1lbnQ7XG4gICAgdGhpcy5lbFRoZWF0ZXJQb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGhlYXRlci1wb3AnKSE7XG4gICAgdGhpcy5lbFRoZWF0ZXJDYXB0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RoZWF0ZXItY2FwdGlvbicpITtcbiAgICB0aGlzLmVsVGhlYXRlclByb2dyZXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RoZWF0ZXItcHJvZ3Jlc3MnKSE7XG4gICAgdGhpcy5lbFRoZWF0ZXJBY3Rpb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RoZWF0ZXItYWN0aW9ucycpITtcblxuICAgIHRoaXMuZWxUd2lzdE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3R3aXN0LW1vZGFsJykhO1xuICAgIHRoaXMuZWxUd2lzdE1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHdpc3QtbW9kYWwtdGl0bGUnKSE7XG4gICAgdGhpcy5lbFR3aXN0TW9kYWxJbWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHdpc3QtbW9kYWwtaW1nJykgYXMgSFRNTEltYWdlRWxlbWVudDtcbiAgICB0aGlzLmVsVHdpc3RNb2RhbERlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHdpc3QtbW9kYWwtZGVzYycpITtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUG9pbnRlckNvcHkoKTogdm9pZCB7XG4gICAgY29uc3QgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBpZiAoaXNUb3VjaCkge1xuICAgICAgdGhpcy5lbFRyYXlUaXAudGV4dENvbnRlbnQgPSAnRHJhZyBhIHBhbmVsIHRvIGEgc2xvdCwgb3IgdGFwIGEgcGFuZWwgdGhlbiB0YXAgYSBzbG90ISc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBpbml0U2F2ZUFuZEJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oJ2NvbWljX2Zsb3dfc2F2ZScsIERFRkFVTFRfU0FWRSk7XG4gICAgICBpZiAobG9hZGVkICYmIHR5cGVvZiBsb2FkZWQgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIHRoaXMuc2F2ZSA9IHtcbiAgICAgICAgICAuLi5zdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKSxcbiAgICAgICAgICAuLi5sb2FkZWQsXG4gICAgICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLmhpZ2hTY29yZSkgPyBOdW1iZXIobG9hZGVkLmhpZ2hTY29yZSkgOiAwLFxuICAgICAgICAgIGNvbXBsZXRlZFN0b3JpZXM6IEFycmF5LmlzQXJyYXkobG9hZGVkLmNvbXBsZXRlZFN0b3JpZXMpID8gbG9hZGVkLmNvbXBsZXRlZFN0b3JpZXMgOiBbXSxcbiAgICAgICAgICBjb21wbGV0ZWRUd2lzdHM6IEFycmF5LmlzQXJyYXkobG9hZGVkLmNvbXBsZXRlZFR3aXN0cykgPyBsb2FkZWQuY29tcGxldGVkVHdpc3RzIDogW10sXG4gICAgICAgICAgbGFzdFN0b3J5SW5kZXg6XG4gICAgICAgICAgICBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLmxhc3RTdG9yeUluZGV4KSAmJlxuICAgICAgICAgICAgTnVtYmVyKGxvYWRlZC5sYXN0U3RvcnlJbmRleCkgPj0gMCAmJlxuICAgICAgICAgICAgTnVtYmVyKGxvYWRlZC5sYXN0U3RvcnlJbmRleCkgPCBTVE9SSUVTLmxlbmd0aFxuICAgICAgICAgICAgICA/IE51bWJlcihsb2FkZWQubGFzdFN0b3J5SW5kZXgpXG4gICAgICAgICAgICAgIDogMCxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuc2F2ZSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIH1cblxuICAgIHRoaXMuc2NvcmUgPSB0aGlzLnNhdmUuaGlnaFNjb3JlO1xuICAgIHRoaXMubG9hZFN0b3J5KHRoaXMuc2F2ZS5sYXN0U3RvcnlJbmRleCwgZmFsc2UpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG5cbiAgICByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgY29taWNfZmxvd19zYXZlOiB7XG4gICAgICAgICAgLi4udGhpcy5zYXZlLFxuICAgICAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5zYXZlLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICAgICAgbGFzdFN0b3J5SW5kZXg6IHRoaXMuc3RvcnlJbmRleCxcbiAgICAgICAgfSxcbiAgICAgIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFNhdmUoKTogdm9pZCB7XG4gICAgdGhpcy5zYXZlLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuc2F2ZS5sYXN0U3RvcnlJbmRleCA9IHRoaXMuc3RvcnlJbmRleDtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnY29taWNfZmxvd19zYXZlJywgdGhpcy5zYXZlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudFN0b3J5KCk6IFN0b3J5RGVmaW5pdGlvbiB7XG4gICAgcmV0dXJuIFNUT1JJRVNbdGhpcy5zdG9yeUluZGV4XTtcbiAgfVxuXG4gIHByaXZhdGUgYWN0aXZlUGFuZWxzKCk6IENvbWljUGFuZWxbXSB7XG4gICAgY29uc3Qgc3RvcnkgPSB0aGlzLmN1cnJlbnRTdG9yeSgpO1xuICAgIGlmICghdGhpcy50d2lzdEFjdGl2ZSkgcmV0dXJuIHN0b3J5LnBhbmVscztcbiAgICByZXR1cm4gc3RvcnkucGFuZWxzLm1hcCgocCwgaWR4KSA9PlxuICAgICAgaWR4ID09PSBzdG9yeS5wbG90VHdpc3QucmVwbGFjZVNsb3RJbmRleCA/IHN0b3J5LnBsb3RUd2lzdC50d2lzdFBhbmVsIDogcFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGFjdGl2ZUJyaWRnZVNwZWMoZ2FwSW5kZXg6IG51bWJlcik6IEJyaWRnZVNwZWMge1xuICAgIGNvbnN0IHN0b3J5ID0gdGhpcy5jdXJyZW50U3RvcnkoKTtcbiAgICBpZiAodGhpcy50d2lzdEFjdGl2ZSkge1xuICAgICAgY29uc3Qgb3ZlcnJpZGUgPSBzdG9yeS5wbG90VHdpc3QudXBkYXRlZEJyaWRnZXMuZmluZCgoYikgPT4gYi5nYXBJbmRleCA9PT0gZ2FwSW5kZXgpO1xuICAgICAgaWYgKG92ZXJyaWRlKSByZXR1cm4gb3ZlcnJpZGU7XG4gICAgfVxuICAgIHJldHVybiBzdG9yeS5icmlkZ2VzW2dhcEluZGV4XTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpITtcbiAgICBzdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuXG4gICAgdGhpcy5lbFRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMuZWxUaXRsZU92ZXJsYXkpIHtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCBzdHVkaW9BdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgc3R1ZGlvQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICAgIHN0dWRpb0F1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHN0dWRpb0F1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICBzdHVkaW9BdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5sb2FkU3RvcnkodGhpcy5zdG9yeUluZGV4LCBmYWxzZSk7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKCdTdG9yeSByZXNodWZmbGVkISBEcmFnIHBhbmVscyBvbnRvIHRoZSBudW1iZXJlZCB0cmFjayBpbiBvcmRlci4nLCAnbmV1dHJhbCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0blBsYXlDb21pYy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgc3R1ZGlvQXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHRoaXMub3BlblBsYXliYWNrKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuVHdpc3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHN0dWRpb0F1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICB0aGlzLnRyaWdnZXJUd2lzdCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1waWNrZXInKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzdHVkaW9BdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZVBpY2tlcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbFBpY2tlck1vZGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5lbFBpY2tlck1vZGFsKSB0aGlzLmNsb3NlUGlja2VyKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLXRoZWF0ZXInKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzdHVkaW9BdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5jbG9zZVBsYXliYWNrKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsVGhlYXRlck1vZGFsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy5lbFRoZWF0ZXJNb2RhbCkgdGhpcy5jbG9zZVBsYXliYWNrKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWFjY2VwdC10d2lzdCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHN0dWRpb0F1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmVsVHdpc3RNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgICB0aGlzLnNjcm9sbFNsb3RJbnRvVmlldyh0aGlzLmN1cnJlbnRTdG9yeSgpLnBsb3RUd2lzdC5yZXBsYWNlU2xvdEluZGV4KTtcbiAgICB9KTtcblxuICAgIC8vIE51bWJlci1saW5lIHNsaWRlciAmIHNjcm9sbCBhcnJvd3NcbiAgICB0aGlzLmVsVHJhY2tTbGlkZXIuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICBjb25zdCBtYXhTY3JvbGwgPSBNYXRoLm1heCgwLCB0aGlzLmVsVHJhY2tWaWV3cG9ydC5zY3JvbGxXaWR0aCAtIHRoaXMuZWxUcmFja1ZpZXdwb3J0LmNsaWVudFdpZHRoKTtcbiAgICAgIGNvbnN0IHBjdCA9IE51bWJlcih0aGlzLmVsVHJhY2tTbGlkZXIudmFsdWUpIC8gMTAwO1xuICAgICAgdGhpcy5lbFRyYWNrVmlld3BvcnQuc2Nyb2xsTGVmdCA9IG1heFNjcm9sbCAqIHBjdDtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxUcmFja1ZpZXdwb3J0LmFkZEV2ZW50TGlzdGVuZXIoJ3Njcm9sbCcsICgpID0+IHtcbiAgICAgIHRoaXMuc3luY1NsaWRlckZyb21TY3JvbGwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2Nyb2xsLWxlZnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBzdHVkaW9BdWRpby5wbGF5KCdjbGljaycsIHsgdm9sdW1lOiAwLjUgfSk7XG4gICAgICB0aGlzLmVsVHJhY2tWaWV3cG9ydC5zY3JvbGxCeSh7IGxlZnQ6IC0yNjAsIGJlaGF2aW9yOiAnc21vb3RoJyB9KTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2Nyb2xsLXJpZ2h0JykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgc3R1ZGlvQXVkaW8ucGxheSgnY2xpY2snLCB7IHZvbHVtZTogMC41IH0pO1xuICAgICAgdGhpcy5lbFRyYWNrVmlld3BvcnQuc2Nyb2xsQnkoeyBsZWZ0OiAyNjAsIGJlaGF2aW9yOiAnc21vb3RoJyB9KTtcbiAgICB9KTtcblxuICAgIC8vIEdsb2JhbCBwb2ludGVyIGhhbmRsZXJzIGZvciBkcmFnLWFuZC1kcm9wXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgdGhpcy5vblBvaW50ZXJNb3ZlKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgdGhpcy5vblBvaW50ZXJVcCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCB0aGlzLm9uUG9pbnRlclVwKTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIGlmICh0aGlzLmVsUGlja2VyTW9kYWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdvcGVuJykpIHRoaXMuY2xvc2VQaWNrZXIoKTtcbiAgICAgICAgZWxzZSBpZiAodGhpcy5lbFRoZWF0ZXJNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ29wZW4nKSkgdGhpcy5jbG9zZVBsYXliYWNrKCk7XG4gICAgICAgIGVsc2UgaWYgKHRoaXMuZWxUd2lzdE1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnb3BlbicpKSB0aGlzLmVsVHdpc3RNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcpIHtcbiAgICAgICAgICB0aGlzLmVsVHJhY2tWaWV3cG9ydC5zY3JvbGxCeSh7IGxlZnQ6IC0yMjAsIGJlaGF2aW9yOiAnc21vb3RoJyB9KTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnKSB7XG4gICAgICAgICAgdGhpcy5lbFRyYWNrVmlld3BvcnQuc2Nyb2xsQnkoeyBsZWZ0OiAyMjAsIGJlaGF2aW9yOiAnc21vb3RoJyB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsICgpID0+IHRoaXMuc3luY1NsaWRlckZyb21TY3JvbGwoKSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB2b2lkIHN0dWRpb0F1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgc3R1ZGlvQXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICBkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC5yZW1vdmUoJ29uLXRpdGxlJyk7XG4gICAgdGhpcy5lbFRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN5bmNTbGlkZXJGcm9tU2Nyb2xsKCk7XG4gICAgdGhpcy51cGRhdGVXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgdGhpcy5lbEJ0bk11dGUudGV4dENvbnRlbnQgPSBzdHVkaW9BdWRpby5pc011dGVkKCkgPyAnXHVEODNEXHVERDA3IE11dGVkJyA6ICdcdUQ4M0RcdUREMEEgU291bmQnO1xuICB9XG5cbiAgcHVibGljIGxvYWRTdG9yeShpbmRleDogbnVtYmVyLCB3aXRoVHdpc3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnN0b3J5SW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihTVE9SSUVTLmxlbmd0aCAtIDEsIGluZGV4KSk7XG4gICAgdGhpcy50d2lzdEFjdGl2ZSA9IHdpdGhUd2lzdDtcbiAgICB0aGlzLnNlbGVjdGVkUGFuZWxJZCA9IG51bGw7XG4gICAgdGhpcy5hY3RpdmVCcmlkZ2VJbmRleCA9IG51bGw7XG4gICAgdGhpcy5jbG9zZVBpY2tlcigpO1xuICAgIHRoaXMuY2xvc2VQbGF5YmFjaygpO1xuXG4gICAgY29uc3Qgc3RvcnkgPSB0aGlzLmN1cnJlbnRTdG9yeSgpO1xuICAgIGNvbnN0IHBhbmVscyA9IHRoaXMuYWN0aXZlUGFuZWxzKCk7XG4gICAgdGhpcy5zbG90cyA9IG5ldyBBcnJheShwYW5lbHMubGVuZ3RoKS5maWxsKG51bGwpO1xuXG4gICAgLy8gRGV0ZXJtaW5pc3RpYyBkZXJhbmdlZCBzaHVmZmxlIHNvIHBhbmVscyBuZXZlciBzdGFydCBhbHJlYWR5IHNvbHZlZFxuICAgIHRoaXMudHJheSA9IHRoaXMuZGVyYW5nZVBhbmVscyhbLi4ucGFuZWxzXSwgdGhpcy5zdG9yeUluZGV4ICsgMSk7XG4gICAgdGhpcy5icmlkZ2VzID0gbmV3IEFycmF5KHBhbmVscy5sZW5ndGggLSAxKS5maWxsKG51bGwpLm1hcCgoKSA9PiAoe1xuICAgICAgc2VsZWN0ZWRXb3JkOiBudWxsLFxuICAgICAgd2VsZGVkOiBmYWxzZSxcbiAgICAgIGNsYXNoZWQ6IGZhbHNlLFxuICAgIH0pKTtcblxuICAgIHRoaXMuc3RvcnlTb2x2ZWRPbmNlID0gdGhpcy5zYXZlLmNvbXBsZXRlZFN0b3JpZXMuaW5jbHVkZXMoc3RvcnkuaWQpO1xuICAgIHRoaXMudHdpc3RTb2x2ZWRPbmNlID0gdGhpcy5zYXZlLmNvbXBsZXRlZFR3aXN0cy5pbmNsdWRlcyhzdG9yeS5pZCk7XG5cbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICAgIHRoaXMuZWxUcmFja1ZpZXdwb3J0LnNjcm9sbExlZnQgPSAwO1xuICAgIHRoaXMuc3luY1NsaWRlckZyb21TY3JvbGwoKTtcbiAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgYFN0b3J5ICR7dGhpcy5zdG9yeUluZGV4ICsgMX06IFBsYWNlIGFsbCAke3BhbmVscy5sZW5ndGh9IHBhbmVscyBpbiBjaHJvbm9sb2dpY2FsIG9yZGVyLCB0aGVuIHdlbGQgdGhlIHRyYW5zaXRpb24gYnJpZGdlcyFgLFxuICAgICAgJ25ldXRyYWwnXG4gICAgKTtcbiAgICB0aGlzLnVwZGF0ZVdpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGRlcmFuZ2VQYW5lbHMobGlzdDogQ29taWNQYW5lbFtdLCBzZWVkOiBudW1iZXIpOiBDb21pY1BhbmVsW10ge1xuICAgIGNvbnN0IGFyciA9IFsuLi5saXN0XTtcbiAgICBsZXQgcyA9IHNlZWQgKiA5MzAxICsgNDkyOTc7XG4gICAgY29uc3QgcmFuZCA9ICgpID0+IHtcbiAgICAgIHMgPSAocyAqIDkzMDEgKyA0OTI5NykgJSAyMzMyODA7XG4gICAgICByZXR1cm4gcyAvIDIzMzI4MDtcbiAgICB9O1xuICAgIGZvciAobGV0IGkgPSBhcnIubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgICAgY29uc3QgaiA9IE1hdGguZmxvb3IocmFuZCgpICogKGkgKyAxKSk7XG4gICAgICBbYXJyW2ldLCBhcnJbal1dID0gW2FycltqXSwgYXJyW2ldXTtcbiAgICB9XG4gICAgLy8gR3VhcmFudGVlIG5vdCBpbiBzb2x2ZWQgb3JkZXJcbiAgICBpZiAoYXJyLmV2ZXJ5KChwLCBpZHgpID0+IHAub3JkZXJJbmRleCA9PT0gaWR4KSAmJiBhcnIubGVuZ3RoID4gMSkge1xuICAgICAgW2FyclswXSwgYXJyW2Fyci5sZW5ndGggLSAxXV0gPSBbYXJyW2Fyci5sZW5ndGggLSAxXSwgYXJyWzBdXTtcbiAgICB9XG4gICAgcmV0dXJuIGFycjtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQWxsKCk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVyU3RvcnlUYWJzKCk7XG4gICAgdGhpcy5yZW5kZXJIZWFkZXJBbmRTdGF0cygpO1xuICAgIHRoaXMucmVuZGVyVHJhY2soKTtcbiAgICB0aGlzLnJlbmRlclRyYXkoKTtcbiAgICB0aGlzLnVwZGF0ZVdpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN0b3J5VGFicygpOiB2b2lkIHtcbiAgICB0aGlzLmVsU3RvcnlUYWJzLmlubmVySFRNTCA9ICcnO1xuICAgIFNUT1JJRVMuZm9yRWFjaCgoc3RvcnksIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdzdG9yeS10YWInO1xuICAgICAgaWYgKGlkeCA9PT0gdGhpcy5zdG9yeUluZGV4KSBidG4uY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICBjb25zdCBkb25lID0gdGhpcy5zYXZlLmNvbXBsZXRlZFN0b3JpZXMuaW5jbHVkZXMoc3RvcnkuaWQpO1xuICAgICAgaWYgKGRvbmUpIGJ0bi5jbGFzc0xpc3QuYWRkKCdkb25lJyk7XG5cbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgJHtzdG9yeS5zaG9ydExhYmVsfSR7ZG9uZSA/ICcgPHNwYW4gY2xhc3M9XCJjaGVjay1waXBcIj5cdTI3MTM8L3NwYW4+JyA6ICcnfWA7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHZvaWQgc3R1ZGlvQXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgICAgc3R1ZGlvQXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5sb2FkU3RvcnkoaWR4LCBmYWxzZSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWxTdG9yeVRhYnMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0UGFuZWxzQ29ycmVjdENvdW50KCk6IG51bWJlciB7XG4gICAgcmV0dXJuIHRoaXMuc2xvdHMucmVkdWNlKChhY2MsIHAsIGlkeCkgPT4gYWNjICsgKHAgJiYgcC5vcmRlckluZGV4ID09PSBpZHggPyAxIDogMCksIDApO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRCcmlkZ2VzV2VsZGVkQ291bnQoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5icmlkZ2VzLnJlZHVjZSgoYWNjLCBiKSA9PiBhY2MgKyAoYi53ZWxkZWQgPyAxIDogMCksIDApO1xuICB9XG5cbiAgcHJpdmF0ZSBpc0NvbXBsZXRlbHlTb2x2ZWQoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgdG90YWwgPSB0aGlzLnNsb3RzLmxlbmd0aDtcbiAgICByZXR1cm4gdGhpcy5nZXRQYW5lbHNDb3JyZWN0Q291bnQoKSA9PT0gdG90YWwgJiYgdGhpcy5nZXRCcmlkZ2VzV2VsZGVkQ291bnQoKSA9PT0gdG90YWwgLSAxO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIZWFkZXJBbmRTdGF0cygpOiB2b2lkIHtcbiAgICBjb25zdCBzdG9yeSA9IHRoaXMuY3VycmVudFN0b3J5KCk7XG4gICAgdGhpcy5lbFN0b3J5VGl0bGUudGV4dENvbnRlbnQgPSBzdG9yeS50aXRsZTtcbiAgICB0aGlzLmVsVHdpc3RCYWRnZS5zdHlsZS5kaXNwbGF5ID0gdGhpcy50d2lzdEFjdGl2ZSA/ICdpbmxpbmUtZmxleCcgOiAnbm9uZSc7XG5cbiAgICBjb25zdCBjb3JyZWN0UGFuZWxzID0gdGhpcy5nZXRQYW5lbHNDb3JyZWN0Q291bnQoKTtcbiAgICBjb25zdCB3ZWxkZWRCcmlkZ2VzID0gdGhpcy5nZXRCcmlkZ2VzV2VsZGVkQ291bnQoKTtcbiAgICBjb25zdCB0b3RhbFBhbmVscyA9IHRoaXMuc2xvdHMubGVuZ3RoO1xuICAgIGNvbnN0IHRvdGFsQnJpZGdlcyA9IHRoaXMuYnJpZGdlcy5sZW5ndGg7XG5cbiAgICB0aGlzLmVsUGFuZWxzQ291bnQudGV4dENvbnRlbnQgPSBgJHtjb3JyZWN0UGFuZWxzfS8ke3RvdGFsUGFuZWxzfWA7XG4gICAgdGhpcy5lbEJyaWRnZXNDb3VudC50ZXh0Q29udGVudCA9IGAke3dlbGRlZEJyaWRnZXN9LyR7dG90YWxCcmlkZ2VzfWA7XG4gICAgdGhpcy5lbFNjb3JlVmFsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuXG4gICAgY29uc3Qgc29sdmVkID0gdGhpcy5pc0NvbXBsZXRlbHlTb2x2ZWQoKTtcbiAgICB0aGlzLmVsQnRuUGxheUNvbWljLmRpc2FibGVkID0gIXNvbHZlZDtcbiAgICB0aGlzLmVsQnRuUGxheUNvbWljLmNsYXNzTGlzdC50b2dnbGUoJ2J0bi1wdWxzZScsIHNvbHZlZCk7XG4gICAgdGhpcy5lbEJ0blBsYXlDb21pYy50ZXh0Q29udGVudCA9IHRoaXMudHdpc3RBY3RpdmUgPyAnXHUyNUI2IFBsYXkgVHdpc3RlZCBDb21pYyEnIDogJ1x1MjVCNiBQbGF5IENvbWljISc7XG5cbiAgICAvLyBTaG93IFBsb3QgVHdpc3QgYnV0dG9uIG9uY2UgYmFzZSBzdG9yeSBpcyBzb2x2ZWQgKG9yIGlmIHByZXZpb3VzbHkgY29tcGxldGVkKSBhbmQgbm90IGN1cnJlbnRseSBpbiB0d2lzdCBtb2RlXG4gICAgY29uc3QgY2FuT2ZmZXJUd2lzdCA9ICF0aGlzLnR3aXN0QWN0aXZlICYmIChzb2x2ZWQgfHwgdGhpcy5zdG9yeVNvbHZlZE9uY2UpO1xuICAgIHRoaXMuZWxCdG5Ud2lzdC5zdHlsZS5kaXNwbGF5ID0gY2FuT2ZmZXJUd2lzdCA/ICdpbmxpbmUtZmxleCcgOiAnbm9uZSc7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRyYWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0b3J5ID0gdGhpcy5jdXJyZW50U3RvcnkoKTtcbiAgICB0aGlzLmVsVHJhY2tSYWlsLmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNsb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBwYW5lbCA9IHRoaXMuc2xvdHNbaV07XG4gICAgICBjb25zdCBzbG90RWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHNsb3RFbC5jbGFzc05hbWUgPSAndHJhY2stc2xvdCc7XG4gICAgICBzbG90RWwuZGF0YXNldC5zbG90SW5kZXggPSBTdHJpbmcoaSk7XG5cbiAgICAgIGNvbnN0IGlzQ29ycmVjdCA9IHBhbmVsICE9PSBudWxsICYmIHBhbmVsLm9yZGVySW5kZXggPT09IGk7XG4gICAgICBjb25zdCBpc01pc3BsYWNlZCA9IHBhbmVsICE9PSBudWxsICYmIHBhbmVsLm9yZGVySW5kZXggIT09IGk7XG4gICAgICBpZiAocGFuZWwpIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCdmaWxsZWQnKTtcbiAgICAgIGlmIChpc0NvcnJlY3QpIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCdjb3JyZWN0Jyk7XG4gICAgICBpZiAoaXNNaXNwbGFjZWQpIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCdtaXNwbGFjZWQnKTtcbiAgICAgIGlmICh0aGlzLnR3aXN0QWN0aXZlICYmIGkgPT09IHN0b3J5LnBsb3RUd2lzdC5yZXBsYWNlU2xvdEluZGV4KSB7XG4gICAgICAgIHNsb3RFbC5jbGFzc0xpc3QuYWRkKCd0d2lzdGVkLXNsb3QnKTtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc3RhdHVzVGV4dCA9ICFwYW5lbFxuICAgICAgICA/ICdEcm9wIFBhbmVsJ1xuICAgICAgICA6IGlzQ29ycmVjdFxuICAgICAgICAgID8gdGhpcy50d2lzdEFjdGl2ZSAmJiBpID09PSBzdG9yeS5wbG90VHdpc3QucmVwbGFjZVNsb3RJbmRleFxuICAgICAgICAgICAgPyAnXHUyNkExIFR3aXN0ISdcbiAgICAgICAgICAgIDogJ1x1MjcxMyBJbiBPcmRlcidcbiAgICAgICAgICA6ICdcdTI3MTcgQ2hlY2sgT3JkZXInO1xuXG4gICAgICBjb25zdCBiYWRnZVJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgYmFkZ2VSb3cuY2xhc3NOYW1lID0gJ3Nsb3QtYmFkZ2Utcm93JztcbiAgICAgIGJhZGdlUm93LmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cInNsb3QtbnVtYmVyXCI+JHtpICsgMX08L3NwYW4+PHNwYW4gY2xhc3M9XCJzbG90LXN0YXR1c1wiPiR7c3RhdHVzVGV4dH08L3NwYW4+YDtcbiAgICAgIHNsb3RFbC5hcHBlbmRDaGlsZChiYWRnZVJvdyk7XG5cbiAgICAgIGlmIChwYW5lbCkge1xuICAgICAgICBjb25zdCBjYXJkRWwgPSB0aGlzLmNyZWF0ZVBhbmVsQ2FyZEVsZW1lbnQocGFuZWwsICdzbG90JywgaSk7XG4gICAgICAgIHNsb3RFbC5hcHBlbmRDaGlsZChjYXJkRWwpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgZW1wdHlFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgICBlbXB0eUVsLmNsYXNzTmFtZSA9ICdzbG90LWVtcHR5LXBsYWNlaG9sZGVyJztcbiAgICAgICAgZW1wdHlFbC5pbm5lckhUTUwgPSBgPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MjJweDsgb3BhY2l0eTowLjY1O1wiPlx1RkYwQjwvc3Bhbj48c3Bhbj5TbG90ICR7aSArIDF9PC9zcGFuPmA7XG4gICAgICAgIHNsb3RFbC5hcHBlbmRDaGlsZChlbXB0eUVsKTtcbiAgICAgIH1cblxuICAgICAgc2xvdEVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5kcmFnU3RhdGU/Lm1vdmVkKSByZXR1cm47XG4gICAgICAgIHRoaXMuaGFuZGxlU2xvdFRhcChpKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmVsVHJhY2tSYWlsLmFwcGVuZENoaWxkKHNsb3RFbCk7XG5cbiAgICAgIC8vIFJlbmRlciB0cmFuc2l0aW9uIGJyaWRnZSBiZXR3ZWVuIHNsb3QgaSBhbmQgc2xvdCBpICsgMVxuICAgICAgaWYgKGkgPCB0aGlzLmJyaWRnZXMubGVuZ3RoKSB7XG4gICAgICAgIGNvbnN0IGJyaWRnZSA9IHRoaXMuYnJpZGdlc1tpXTtcbiAgICAgICAgY29uc3QgbGVmdE9rID0gdGhpcy5zbG90c1tpXSAhPT0gbnVsbCAmJiB0aGlzLnNsb3RzW2ldIS5vcmRlckluZGV4ID09PSBpO1xuICAgICAgICBjb25zdCByaWdodE9rID0gdGhpcy5zbG90c1tpICsgMV0gIT09IG51bGwgJiYgdGhpcy5zbG90c1tpICsgMV0hLm9yZGVySW5kZXggPT09IGkgKyAxO1xuXG4gICAgICAgIGNvbnN0IHdyYXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgd3JhcC5jbGFzc05hbWUgPSAnYnJpZGdlLXdyYXAnO1xuXG4gICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gJ2JyaWRnZS1idG4nO1xuICAgICAgICBidG4uZGF0YXNldC5icmlkZ2VJbmRleCA9IFN0cmluZyhpKTtcbiAgICAgICAgaWYgKGJyaWRnZS53ZWxkZWQpIGJ0bi5jbGFzc0xpc3QuYWRkKCd3ZWxkZWQnKTtcbiAgICAgICAgZWxzZSBpZiAoYnJpZGdlLmNsYXNoZWQpIGJ0bi5jbGFzc0xpc3QuYWRkKCdjbGFzaGVkJyk7XG4gICAgICAgIGVsc2UgaWYgKGxlZnRPayAmJiByaWdodE9rKSBidG4uY2xhc3NMaXN0LmFkZCgnbmVlZHMtd2VsZCcpO1xuXG4gICAgICAgIGNvbnN0IHdvcmRMYWJlbCA9IGJyaWRnZS53ZWxkZWRcbiAgICAgICAgICA/IGBcdTI2MDUgJHticmlkZ2Uuc2VsZWN0ZWRXb3JkfWBcbiAgICAgICAgICA6IGJyaWRnZS5zZWxlY3RlZFdvcmRcbiAgICAgICAgICAgID8gYFx1MjZBMCAke2JyaWRnZS5zZWxlY3RlZFdvcmR9YFxuICAgICAgICAgICAgOiAnUGljayBXb3JkJztcbiAgICAgICAgY29uc3Qgc3ViTGFiZWwgPSBicmlkZ2Uud2VsZGVkXG4gICAgICAgICAgPyAnV2VsZGVkJ1xuICAgICAgICAgIDogbGVmdE9rICYmIHJpZ2h0T2tcbiAgICAgICAgICAgID8gJ1RhcCB0byBXZWxkJ1xuICAgICAgICAgICAgOiBgJHtpICsgMX0gXHUyMTkyICR7aSArIDJ9YDtcblxuICAgICAgICBidG4uaW5uZXJIVE1MID0gYDxzcGFuPiR7d29yZExhYmVsfTwvc3Bhbj48c3BhbiBjbGFzcz1cImJyaWRnZS1zdWJcIj4ke3N1YkxhYmVsfTwvc3Bhbj5gO1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgICAgdm9pZCBzdHVkaW9BdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgICAgIHRoaXMub3BlbkJyaWRnZVBpY2tlcihpKTtcbiAgICAgICAgfSk7XG5cbiAgICAgICAgd3JhcC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgICB0aGlzLmVsVHJhY2tSYWlsLmFwcGVuZENoaWxkKHdyYXApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVHJheSgpOiB2b2lkIHtcbiAgICB0aGlzLmVsVHJheUNhcmRzLmlubmVySFRNTCA9ICcnO1xuICAgIGlmICh0aGlzLnRyYXkubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zdCBtc2cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIG1zZy5jbGFzc05hbWUgPSAndHJheS1lbXB0eS1tc2cnO1xuICAgICAgbXNnLnRleHRDb250ZW50ID0gdGhpcy5pc0NvbXBsZXRlbHlTb2x2ZWQoKVxuICAgICAgICA/ICdcdUQ4M0NcdURGODkgQWxsIHBhbmVscyBvcmRlcmVkICYgYWxsIHRyYW5zaXRpb24gYnJpZGdlcyB3ZWxkZWQhIEhpdCBcIlBsYXkgQ29taWMhXCIgYWJvdmUhJ1xuICAgICAgICA6ICdBbGwgcGFuZWxzIGFyZSBvbiB0aGUgdHJhY2shIFN3YXAgYW55IG91dC1vZi1vcmRlciBwYW5lbHMgb3IgdGFwIGdsb3dpbmcgYnJpZGdlcyB0byB3ZWxkIHRyYW5zaXRpb24gd29yZHMuJztcbiAgICAgIHRoaXMuZWxUcmF5Q2FyZHMuYXBwZW5kQ2hpbGQobXNnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHBhbmVsIG9mIHRoaXMudHJheSkge1xuICAgICAgY29uc3QgY2FyZCA9IHRoaXMuY3JlYXRlUGFuZWxDYXJkRWxlbWVudChwYW5lbCwgJ3RyYXknLCAtMSk7XG4gICAgICB0aGlzLmVsVHJheUNhcmRzLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGFuZWxDYXJkRWxlbWVudChcbiAgICBwYW5lbDogQ29taWNQYW5lbCxcbiAgICBzb3VyY2VUeXBlOiAndHJheScgfCAnc2xvdCcsXG4gICAgc291cmNlU2xvdEluZGV4OiBudW1iZXJcbiAgKTogSFRNTEVsZW1lbnQge1xuICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBjYXJkLmNsYXNzTmFtZSA9ICdjb21pYy1jYXJkJztcbiAgICBjYXJkLmRhdGFzZXQucGFuZWxJZCA9IHBhbmVsLmlkO1xuICAgIGlmICh0aGlzLnNlbGVjdGVkUGFuZWxJZCA9PT0gcGFuZWwuaWQpIHtcbiAgICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgnc2VsZWN0ZWQnKTtcbiAgICB9XG5cbiAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1hcnQtd3JhcFwiPlxuICAgICAgICA8aW1nIGNsYXNzPVwicGFuZWwtYXJ0XCIgc3JjPVwiJHtwYW5lbC5pbWFnZX1cIiBhbHQ9XCIke3BhbmVsLmNhcHRpb259XCIgZHJhZ2dhYmxlPVwiZmFsc2VcIiAvPlxuICAgICAgICA8c3BhbiBjbGFzcz1cInBhbmVsLXBvcC1taW5pXCI+JHtwYW5lbC5hY3Rpb25Qb3B9PC9zcGFuPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwicGFuZWwtY2FwdGlvblwiPiR7cGFuZWwuY2FwdGlvbn08L2Rpdj5cbiAgICBgO1xuXG4gICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5idXR0b24gIT09IDAgJiYgZS5wb2ludGVyVHlwZSA9PT0gJ21vdXNlJykgcmV0dXJuO1xuICAgICAgdm9pZCBzdHVkaW9BdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgdGhpcy5zdGFydFBvdGVudGlhbERyYWcoZSwgcGFuZWwsIHNvdXJjZVR5cGUsIHNvdXJjZVNsb3RJbmRleCwgY2FyZCk7XG4gICAgfSk7XG5cbiAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBpZiAodGhpcy5kcmFnU3RhdGU/Lm1vdmVkKSByZXR1cm47XG4gICAgICBpZiAoc291cmNlVHlwZSA9PT0gJ3RyYXknKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlVHJheVBhbmVsVGFwKHBhbmVsKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaGFuZGxlU2xvdFRhcChzb3VyY2VTbG90SW5kZXgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgcmV0dXJuIGNhcmQ7XG4gIH1cblxuICAvKiA9PT09PT09PT09PT09PT09PT09PSBEUkFHICYgRFJPUCArIFRBUC1UTy1QTEFDRSA9PT09PT09PT09PT09PT09PT09PSAqL1xuICBwcml2YXRlIHN0YXJ0UG90ZW50aWFsRHJhZyhcbiAgICBlOiBQb2ludGVyRXZlbnQsXG4gICAgcGFuZWw6IENvbWljUGFuZWwsXG4gICAgc291cmNlVHlwZTogJ3RyYXknIHwgJ3Nsb3QnLFxuICAgIHNvdXJjZVNsb3RJbmRleDogbnVtYmVyLFxuICAgIHNvdXJjZUVsOiBIVE1MRWxlbWVudFxuICApOiB2b2lkIHtcbiAgICAvLyBEbyBub3QgYWxsb3cgZHJhZ2dpbmcgdGhlIGxvY2tlZCBQbG90IFR3aXN0IHBhbmVsIG91dCBvZiBpdHMgc2xvdFxuICAgIGlmIChcbiAgICAgIHRoaXMudHdpc3RBY3RpdmUgJiZcbiAgICAgIHNvdXJjZVR5cGUgPT09ICdzbG90JyAmJlxuICAgICAgc291cmNlU2xvdEluZGV4ID09PSB0aGlzLmN1cnJlbnRTdG9yeSgpLnBsb3RUd2lzdC5yZXBsYWNlU2xvdEluZGV4XG4gICAgKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5kcmFnU3RhdGUgPSB7XG4gICAgICBwYW5lbCxcbiAgICAgIHNvdXJjZVR5cGUsXG4gICAgICBzb3VyY2VTbG90SW5kZXgsXG4gICAgICBzdGFydFg6IGUuY2xpZW50WCxcbiAgICAgIHN0YXJ0WTogZS5jbGllbnRZLFxuICAgICAgbW92ZWQ6IGZhbHNlLFxuICAgICAgcG9pbnRlcklkOiBlLnBvaW50ZXJJZCxcbiAgICAgIHNvdXJjZUVsLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlck1vdmUgPSAoZTogUG9pbnRlckV2ZW50KTogdm9pZCA9PiB7XG4gICAgaWYgKCF0aGlzLmRyYWdTdGF0ZSB8fCBlLnBvaW50ZXJJZCAhPT0gdGhpcy5kcmFnU3RhdGUucG9pbnRlcklkKSByZXR1cm47XG4gICAgY29uc3QgZHggPSBlLmNsaWVudFggLSB0aGlzLmRyYWdTdGF0ZS5zdGFydFg7XG4gICAgY29uc3QgZHkgPSBlLmNsaWVudFkgLSB0aGlzLmRyYWdTdGF0ZS5zdGFydFk7XG5cbiAgICBpZiAoIXRoaXMuZHJhZ1N0YXRlLm1vdmVkICYmIE1hdGguaHlwb3QoZHgsIGR5KSA+IDgpIHtcbiAgICAgIHRoaXMuZHJhZ1N0YXRlLm1vdmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRQYW5lbElkID0gbnVsbDtcbiAgICAgIHN0dWRpb0F1ZGlvLnBsYXkoJ3BpY2t1cCcpO1xuICAgICAgdGhpcy5kcmFnU3RhdGUuc291cmNlRWw/LmNsYXNzTGlzdC5hZGQoJ2RyYWdnaW5nLXNvdXJjZScpO1xuICAgICAgdGhpcy5lbERyYWdHaG9zdC5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1hcnQtd3JhcFwiPlxuICAgICAgICAgIDxpbWcgY2xhc3M9XCJwYW5lbC1hcnRcIiBzcmM9XCIke3RoaXMuZHJhZ1N0YXRlLnBhbmVsLmltYWdlfVwiIGFsdD1cIlwiIC8+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJwYW5lbC1wb3AtbWluaVwiPiR7dGhpcy5kcmFnU3RhdGUucGFuZWwuYWN0aW9uUG9wfTwvc3Bhbj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJwYW5lbC1jYXB0aW9uXCI+JHt0aGlzLmRyYWdTdGF0ZS5wYW5lbC5jYXB0aW9ufTwvZGl2PlxuICAgICAgYDtcbiAgICAgIHRoaXMuZWxEcmFnR2hvc3Quc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgICB9XG5cbiAgICBpZiAodGhpcy5kcmFnU3RhdGUubW92ZWQpIHtcbiAgICAgIHRoaXMuZWxEcmFnR2hvc3Quc3R5bGUubGVmdCA9IGAke2UuY2xpZW50WH1weGA7XG4gICAgICB0aGlzLmVsRHJhZ0dob3N0LnN0eWxlLnRvcCA9IGAke2UuY2xpZW50WX1weGA7XG4gICAgICB0aGlzLmhpZ2hsaWdodERyb3BUYXJnZXQoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuXG4gICAgICAvLyBBdXRvLXBhbiB0cmFjayB3aGVuIGRyYWdnaW5nIG5lYXIgbGVmdC9yaWdodCBlZGdlc1xuICAgICAgY29uc3QgcmVjdCA9IHRoaXMuZWxUcmFja1ZpZXdwb3J0LmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgaWYgKGUuY2xpZW50WSA+PSByZWN0LnRvcCAmJiBlLmNsaWVudFkgPD0gcmVjdC5ib3R0b20pIHtcbiAgICAgICAgaWYgKGUuY2xpZW50WCA8IHJlY3QubGVmdCArIDY0KSB7XG4gICAgICAgICAgdGhpcy5lbFRyYWNrVmlld3BvcnQuc2Nyb2xsTGVmdCAtPSAxMDtcbiAgICAgICAgfSBlbHNlIGlmIChlLmNsaWVudFggPiByZWN0LnJpZ2h0IC0gNjQpIHtcbiAgICAgICAgICB0aGlzLmVsVHJhY2tWaWV3cG9ydC5zY3JvbGxMZWZ0ICs9IDEwO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIHByaXZhdGUgaGlnaGxpZ2h0RHJvcFRhcmdldCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNsb3RzID0gdGhpcy5lbFRyYWNrUmFpbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLnRyYWNrLXNsb3QnKTtcbiAgICBzbG90cy5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgY29uc3QgciA9IGVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3Qgb3ZlciA9IHggPj0gci5sZWZ0ICYmIHggPD0gci5yaWdodCAmJiB5ID49IHIudG9wICYmIHkgPD0gci5ib3R0b207XG4gICAgICBlbC5jbGFzc0xpc3QudG9nZ2xlKCdkcm9wLWhvdmVyJywgb3Zlcik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlclVwID0gKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQgPT4ge1xuICAgIGlmICghdGhpcy5kcmFnU3RhdGUgfHwgZS5wb2ludGVySWQgIT09IHRoaXMuZHJhZ1N0YXRlLnBvaW50ZXJJZCkgcmV0dXJuO1xuICAgIGNvbnN0IGRzID0gdGhpcy5kcmFnU3RhdGU7XG4gICAgdGhpcy5lbERyYWdHaG9zdC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgIGRzLnNvdXJjZUVsPy5jbGFzc0xpc3QucmVtb3ZlKCdkcmFnZ2luZy1zb3VyY2UnKTtcblxuICAgIGNvbnN0IHNsb3RzID0gdGhpcy5lbFRyYWNrUmFpbC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLnRyYWNrLXNsb3QnKTtcbiAgICBsZXQgZHJvcFNsb3RJbmRleCA9IC0xO1xuICAgIHNsb3RzLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5jbGFzc0xpc3QucmVtb3ZlKCdkcm9wLWhvdmVyJyk7XG4gICAgICBjb25zdCByID0gZWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBpZiAoZS5jbGllbnRYID49IHIubGVmdCAmJiBlLmNsaWVudFggPD0gci5yaWdodCAmJiBlLmNsaWVudFkgPj0gci50b3AgJiYgZS5jbGllbnRZIDw9IHIuYm90dG9tKSB7XG4gICAgICAgIGRyb3BTbG90SW5kZXggPSBOdW1iZXIoZWwuZGF0YXNldC5zbG90SW5kZXgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgaWYgKGRzLm1vdmVkKSB7XG4gICAgICBjb25zdCB0cmF5UmVjdCA9IHRoaXMuZWxUcmF5Q2FyZHMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCBvdmVyVHJheSA9XG4gICAgICAgIGUuY2xpZW50WCA+PSB0cmF5UmVjdC5sZWZ0ICYmXG4gICAgICAgIGUuY2xpZW50WCA8PSB0cmF5UmVjdC5yaWdodCAmJlxuICAgICAgICBlLmNsaWVudFkgPj0gdHJheVJlY3QudG9wICYmXG4gICAgICAgIGUuY2xpZW50WSA8PSB0cmF5UmVjdC5ib3R0b207XG5cbiAgICAgIGlmIChkcm9wU2xvdEluZGV4ID49IDApIHtcbiAgICAgICAgdGhpcy5wbGFjZVBhbmVsSW5TbG90KGRzLnBhbmVsLCBkcy5zb3VyY2VUeXBlLCBkcy5zb3VyY2VTbG90SW5kZXgsIGRyb3BTbG90SW5kZXgsIGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIH0gZWxzZSBpZiAob3ZlclRyYXkgJiYgZHMuc291cmNlVHlwZSA9PT0gJ3Nsb3QnKSB7XG4gICAgICAgIHRoaXMucmV0dXJuU2xvdFRvVHJheShkcy5zb3VyY2VTbG90SW5kZXgpO1xuICAgICAgfVxuICAgICAgLy8gQ2xlYXIgZHJhZ1N0YXRlIHNsaWdodGx5IGxhdGVyIHNvIGNsaWNrIGhhbmRsZXJzIHNlZSBtb3ZlZD10cnVlXG4gICAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuZHJhZ1N0YXRlID09PSBkcykgdGhpcy5kcmFnU3RhdGUgPSBudWxsO1xuICAgICAgfSwgMjApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRyYWdTdGF0ZSA9IG51bGw7XG4gICAgfVxuICB9O1xuXG4gIHByaXZhdGUgaGFuZGxlVHJheVBhbmVsVGFwKHBhbmVsOiBDb21pY1BhbmVsKTogdm9pZCB7XG4gICAgc3R1ZGlvQXVkaW8ucGxheSgncGlja3VwJywgeyB2b2x1bWU6IDAuNiB9KTtcbiAgICBpZiAodGhpcy5zZWxlY3RlZFBhbmVsSWQgPT09IHBhbmVsLmlkKSB7XG4gICAgICB0aGlzLnNlbGVjdGVkUGFuZWxJZCA9IG51bGw7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRQYW5lbElkID0gcGFuZWwuaWQ7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKCdOb3cgdGFwIGEgbnVtYmVyZWQgc2xvdCBvbiB0aGUgdHJhY2sgdG8gc25hcCB0aGlzIHBhbmVsIGluIScsICduZXV0cmFsJyk7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVNsb3RUYXAoc2xvdEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXRQYW5lbCA9IHRoaXMuc2xvdHNbc2xvdEluZGV4XTtcblxuICAgIC8vIElmIGEgcGFuZWwgaXMgYWxyZWFkeSBzZWxlY3RlZCwgcGxhY2Uvc3dhcCBpdCBpbnRvIHRoaXMgc2xvdFxuICAgIGlmICh0aGlzLnNlbGVjdGVkUGFuZWxJZCkge1xuICAgICAgY29uc3QgZnJvbVRyYXkgPSB0aGlzLnRyYXkuZmluZCgocCkgPT4gcC5pZCA9PT0gdGhpcy5zZWxlY3RlZFBhbmVsSWQpO1xuICAgICAgY29uc3QgZnJvbVNsb3RJZHggPSB0aGlzLnNsb3RzLmZpbmRJbmRleCgocCkgPT4gcD8uaWQgPT09IHRoaXMuc2VsZWN0ZWRQYW5lbElkKTtcblxuICAgICAgY29uc3Qgc2xvdEVsID0gdGhpcy5lbFRyYWNrUmFpbC5xdWVyeVNlbGVjdG9yPEhUTUxFbGVtZW50PihgLnRyYWNrLXNsb3RbZGF0YS1zbG90LWluZGV4PVwiJHtzbG90SW5kZXh9XCJdYCk7XG4gICAgICBjb25zdCByZWN0ID0gc2xvdEVsPy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgIGNvbnN0IGN4ID0gcmVjdCA/IHJlY3QubGVmdCArIHJlY3Qud2lkdGggLyAyIDogd2luZG93LmlubmVyV2lkdGggLyAyO1xuICAgICAgY29uc3QgY3kgPSByZWN0ID8gcmVjdC50b3AgKyByZWN0LmhlaWdodCAvIDIgOiB3aW5kb3cuaW5uZXJIZWlnaHQgLyAyO1xuXG4gICAgICBpZiAoZnJvbVRyYXkpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFBhbmVsSWQgPSBudWxsO1xuICAgICAgICB0aGlzLnBsYWNlUGFuZWxJblNsb3QoZnJvbVRyYXksICd0cmF5JywgLTEsIHNsb3RJbmRleCwgY3gsIGN5KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGZyb21TbG90SWR4ID49IDAgJiYgZnJvbVNsb3RJZHggIT09IHNsb3RJbmRleCkge1xuICAgICAgICBjb25zdCBzcmNQYW5lbCA9IHRoaXMuc2xvdHNbZnJvbVNsb3RJZHhdITtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFBhbmVsSWQgPSBudWxsO1xuICAgICAgICB0aGlzLnBsYWNlUGFuZWxJblNsb3Qoc3JjUGFuZWwsICdzbG90JywgZnJvbVNsb3RJZHgsIHNsb3RJbmRleCwgY3gsIGN5KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5zZWxlY3RlZFBhbmVsSWQgPSBudWxsO1xuICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBPdGhlcndpc2Ugc2VsZWN0IHRoaXMgc2xvdCdzIHBhbmVsICh1bmxlc3MgbG9ja2VkIHR3aXN0IHNsb3QpXG4gICAgaWYgKHRhcmdldFBhbmVsKSB7XG4gICAgICBpZiAodGhpcy50d2lzdEFjdGl2ZSAmJiBzbG90SW5kZXggPT09IHRoaXMuY3VycmVudFN0b3J5KCkucGxvdFR3aXN0LnJlcGxhY2VTbG90SW5kZXgpIHtcbiAgICAgICAgdGhpcy5zZXRGZWVkYmFjaygnVGhhdCBQbG90IFR3aXN0IHBhbmVsIGlzIGxvY2tlZCBpbiEgUmUtd2VsZCB0aGUgYnJpZGdlcyBuZXh0IHRvIGl0IScsICduZXV0cmFsJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHN0dWRpb0F1ZGlvLnBsYXkoJ3BpY2t1cCcsIHsgdm9sdW1lOiAwLjYgfSk7XG4gICAgICB0aGlzLnNlbGVjdGVkUGFuZWxJZCA9IHRhcmdldFBhbmVsLmlkO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjaygnVGFwIGFub3RoZXIgc2xvdCB0byBzd2FwIHBhbmVscyEnLCAnbmV1dHJhbCcpO1xuICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBsYWNlUGFuZWxJblNsb3QoXG4gICAgcGFuZWw6IENvbWljUGFuZWwsXG4gICAgc291cmNlVHlwZTogJ3RyYXknIHwgJ3Nsb3QnLFxuICAgIHNvdXJjZVNsb3RJbmRleDogbnVtYmVyLFxuICAgIHRhcmdldFNsb3RJbmRleDogbnVtYmVyLFxuICAgIGZ4WDogbnVtYmVyLFxuICAgIGZ4WTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIC8vIFByb3RlY3QgbG9ja2VkIHR3aXN0IHNsb3QgZnJvbSBiZWluZyBvdmVyd3JpdHRlblxuICAgIGlmICh0aGlzLnR3aXN0QWN0aXZlICYmIHRhcmdldFNsb3RJbmRleCA9PT0gdGhpcy5jdXJyZW50U3RvcnkoKS5wbG90VHdpc3QucmVwbGFjZVNsb3RJbmRleCkge1xuICAgICAgc3R1ZGlvQXVkaW8ucGxheSgnY2xhc2gnKTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soJ1RoZSBQbG90IFR3aXN0IHBhbmVsIHN0YXlzIGxvY2tlZCBpbiBpdHMgc2xvdFx1MjAxNHdlbGQgaXRzIG5laWdoYm9yaW5nIGJyaWRnZXMgaW5zdGVhZCEnLCAnY2xhc2gnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBleGlzdGluZyA9IHRoaXMuc2xvdHNbdGFyZ2V0U2xvdEluZGV4XTtcblxuICAgIGlmIChzb3VyY2VUeXBlID09PSAndHJheScpIHtcbiAgICAgIHRoaXMudHJheSA9IHRoaXMudHJheS5maWx0ZXIoKHApID0+IHAuaWQgIT09IHBhbmVsLmlkKTtcbiAgICAgIGlmIChleGlzdGluZykge1xuICAgICAgICB0aGlzLnRyYXkucHVzaChleGlzdGluZyk7XG4gICAgICB9XG4gICAgICB0aGlzLnNsb3RzW3RhcmdldFNsb3RJbmRleF0gPSBwYW5lbDtcbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKHNvdXJjZVNsb3RJbmRleCA9PT0gdGFyZ2V0U2xvdEluZGV4KSByZXR1cm47XG4gICAgICB0aGlzLnNsb3RzW3RhcmdldFNsb3RJbmRleF0gPSBwYW5lbDtcbiAgICAgIHRoaXMuc2xvdHNbc291cmNlU2xvdEluZGV4XSA9IGV4aXN0aW5nO1xuICAgICAgdGhpcy5pbnZhbGlkYXRlQWRqYWNlbnRCcmlkZ2VzKHNvdXJjZVNsb3RJbmRleCk7XG4gICAgfVxuXG4gICAgdGhpcy5pbnZhbGlkYXRlQWRqYWNlbnRCcmlkZ2VzKHRhcmdldFNsb3RJbmRleCk7XG5cbiAgICAvLyBDaGVjayBjaHJvbm9sb2dpY2FsIG9yZGVyIGZlZWRiYWNrXG4gICAgaWYgKHBhbmVsLm9yZGVySW5kZXggPT09IHRhcmdldFNsb3RJbmRleCkge1xuICAgICAgc3R1ZGlvQXVkaW8ucGxheSgnc25hcCcpO1xuICAgICAgdGhpcy5zY29yZSArPSAyNTtcbiAgICAgIHRoaXMuZnguYnVyc3RXZWxkKGZ4WCwgZnhZKTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soYE5pY2Ugc25hcCEgUGFuZWwgJHt0YXJnZXRTbG90SW5kZXggKyAxfSBpcyByaWdodCBvbiB0cmFjayFgLCAnZ29vZCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdHVkaW9BdWRpby5wbGF5KCdjbGFzaCcpO1xuICAgICAgdGhpcy5meC5idXJzdENsYXNoKGZ4WCwgZnhZKTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soYE9yZGVyIGNoZWNrOiAke3BhbmVsLm9yZGVySGludH1gLCAnY2xhc2gnKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICAgIHRoaXMuY2hlY2tGb3JTdG9yeUNvbXBsZXRpb24oKTtcbiAgfVxuXG4gIHByaXZhdGUgcmV0dXJuU2xvdFRvVHJheShzbG90SW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5zbG90c1tzbG90SW5kZXhdO1xuICAgIGlmICghcGFuZWwpIHJldHVybjtcbiAgICB0aGlzLnNsb3RzW3Nsb3RJbmRleF0gPSBudWxsO1xuICAgIHRoaXMudHJheS5wdXNoKHBhbmVsKTtcbiAgICB0aGlzLmludmFsaWRhdGVBZGphY2VudEJyaWRnZXMoc2xvdEluZGV4KTtcbiAgICBzdHVkaW9BdWRpby5wbGF5KCdwaWNrdXAnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbnZhbGlkYXRlQWRqYWNlbnRCcmlkZ2VzKHNsb3RJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gSWYgYSBzbG90IGNoYW5nZXMgYW5kIGlzIG5vIGxvbmdlciBjb3JyZWN0LCB1bi13ZWxkIGFkamFjZW50IGJyaWRnZXNcbiAgICBjb25zdCBjaGVja0JyaWRnZSA9IChnYXBJZHg6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKGdhcElkeCA8IDAgfHwgZ2FwSWR4ID49IHRoaXMuYnJpZGdlcy5sZW5ndGgpIHJldHVybjtcbiAgICAgIGNvbnN0IGxlZnRPayA9IHRoaXMuc2xvdHNbZ2FwSWR4XT8ub3JkZXJJbmRleCA9PT0gZ2FwSWR4O1xuICAgICAgY29uc3QgcmlnaHRPayA9IHRoaXMuc2xvdHNbZ2FwSWR4ICsgMV0/Lm9yZGVySW5kZXggPT09IGdhcElkeCArIDE7XG4gICAgICBpZiAoIWxlZnRPayB8fCAhcmlnaHRPaykge1xuICAgICAgICB0aGlzLmJyaWRnZXNbZ2FwSWR4XS53ZWxkZWQgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5icmlkZ2VzW2dhcElkeF0uY2xhc2hlZCA9IGZhbHNlO1xuICAgICAgfVxuICAgIH07XG4gICAgY2hlY2tCcmlkZ2Uoc2xvdEluZGV4IC0gMSk7XG4gICAgY2hlY2tCcmlkZ2Uoc2xvdEluZGV4KTtcbiAgfVxuXG4gIC8qID09PT09PT09PT09PT09PT09PT09IFRSQU5TSVRJT04gV09SRCBCUklER0VTID09PT09PT09PT09PT09PT09PT09ICovXG4gIHByaXZhdGUgb3BlbkJyaWRnZVBpY2tlcihnYXBJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbGVmdFBhbmVsID0gdGhpcy5zbG90c1tnYXBJbmRleF07XG4gICAgY29uc3QgcmlnaHRQYW5lbCA9IHRoaXMuc2xvdHNbZ2FwSW5kZXggKyAxXTtcblxuICAgIGlmICghbGVmdFBhbmVsIHx8ICFyaWdodFBhbmVsKSB7XG4gICAgICBzdHVkaW9BdWRpby5wbGF5KCdjbGFzaCcpO1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgICAgYFBsYWNlIGNvbWljIHBhbmVscyBpbiBib3RoIFNsb3QgJHtnYXBJbmRleCArIDF9IGFuZCBTbG90ICR7Z2FwSW5kZXggKyAyfSBiZWZvcmUgd2VsZGluZyB0aGlzIGJyaWRnZSFgLFxuICAgICAgICAnY2xhc2gnXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChsZWZ0UGFuZWwub3JkZXJJbmRleCAhPT0gZ2FwSW5kZXggfHwgcmlnaHRQYW5lbC5vcmRlckluZGV4ICE9PSBnYXBJbmRleCArIDEpIHtcbiAgICAgIHN0dWRpb0F1ZGlvLnBsYXkoJ2NsYXNoJyk7XG4gICAgICBjb25zdCBoaW50ID0gbGVmdFBhbmVsLm9yZGVySW5kZXggIT09IGdhcEluZGV4ID8gbGVmdFBhbmVsLm9yZGVySGludCA6IHJpZ2h0UGFuZWwub3JkZXJIaW50O1xuICAgICAgdGhpcy5zZXRGZWVkYmFjayhgRml4IHBhbmVsIG9yZGVyIGZpcnN0ISAke2hpbnR9YCwgJ2NsYXNoJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgc3R1ZGlvQXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLmFjdGl2ZUJyaWRnZUluZGV4ID0gZ2FwSW5kZXg7XG4gICAgY29uc3Qgc3BlYyA9IHRoaXMuYWN0aXZlQnJpZGdlU3BlYyhnYXBJbmRleCk7XG5cbiAgICB0aGlzLmVsUGlja2VyVGl0bGUudGV4dENvbnRlbnQgPSBgQnJpZGdlICR7Z2FwSW5kZXggKyAxfSBcdTIxOTIgJHtnYXBJbmRleCArIDJ9OiBDaG9vc2UgVHJhbnNpdGlvbmA7XG4gICAgdGhpcy5lbFBpY2tlckNvbnRleHQuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cImN0eC1taW5pXCI+XG4gICAgICAgIDxpbWcgc3JjPVwiJHtsZWZ0UGFuZWwuaW1hZ2V9XCIgYWx0PVwiXCIgLz5cbiAgICAgICAgPHNwYW4+PHN0cm9uZz4ke2dhcEluZGV4ICsgMX0uPC9zdHJvbmc+ICR7bGVmdFBhbmVsLmNhcHRpb259PC9zcGFuPlxuICAgICAgPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY3R4LWFycm93XCI+XHUyNzlDPC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwiY3R4LW1pbmlcIj5cbiAgICAgICAgPGltZyBzcmM9XCIke3JpZ2h0UGFuZWwuaW1hZ2V9XCIgYWx0PVwiXCIgLz5cbiAgICAgICAgPHNwYW4+PHN0cm9uZz4ke2dhcEluZGV4ICsgMn0uPC9zdHJvbmc+ICR7cmlnaHRQYW5lbC5jYXB0aW9ufTwvc3Bhbj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLmVsUGlja2VySGludC5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgdGhpcy5lbFBpY2tlckhpbnQudGV4dENvbnRlbnQgPSAnJztcblxuICAgIC8vIERldGVybWluaXN0aWMgc2h1ZmZsZSBvZiBvcHRpb25zIHBlciBnYXAgc28gY29ycmVjdCB3b3JkIG1vdmVzIGFyb3VuZFxuICAgIGNvbnN0IHNodWZmbGVkT3B0aW9ucyA9IHRoaXMuc2h1ZmZsZU9wdGlvbnMoc3BlYy5vcHRpb25zLCBnYXBJbmRleCArIHRoaXMuc3RvcnlJbmRleCAqIDcgKyAodGhpcy50d2lzdEFjdGl2ZSA/IDEzIDogMCkpO1xuICAgIHRoaXMuZWxQaWNrZXJPcHRpb25zLmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChjb25zdCBvcHQgb2Ygc2h1ZmZsZWRPcHRpb25zKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3dvcmQtY2hvaWNlJztcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IG9wdC53b3JkO1xuICAgICAgaWYgKHRoaXMuYnJpZGdlc1tnYXBJbmRleF0ud2VsZGVkICYmIHRoaXMuYnJpZGdlc1tnYXBJbmRleF0uc2VsZWN0ZWRXb3JkID09PSBvcHQud29yZCkge1xuICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgncmlnaHQnKTtcbiAgICAgIH1cbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc2VsZWN0VHJhbnNpdGlvbk9wdGlvbihnYXBJbmRleCwgb3B0LCBidG4pKTtcbiAgICAgIHRoaXMuZWxQaWNrZXJPcHRpb25zLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgfVxuXG4gICAgdGhpcy5lbFBpY2tlck1vZGFsLmNsYXNzTGlzdC5hZGQoJ29wZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgc2h1ZmZsZU9wdGlvbnMob3B0aW9uczogVHJhbnNpdGlvbk9wdGlvbltdLCBzZWVkOiBudW1iZXIpOiBUcmFuc2l0aW9uT3B0aW9uW10ge1xuICAgIGNvbnN0IGFyciA9IFsuLi5vcHRpb25zXTtcbiAgICBsZXQgcyA9IChzZWVkICsgMykgKiA0ODI3MTtcbiAgICBmb3IgKGxldCBpID0gYXJyLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICAgIHMgPSAocyAqIDQ4MjcxKSAlIDIxNDc0ODM2NDc7XG4gICAgICBjb25zdCBqID0gcyAlIChpICsgMSk7XG4gICAgICBbYXJyW2ldLCBhcnJbal1dID0gW2FycltqXSwgYXJyW2ldXTtcbiAgICB9XG4gICAgcmV0dXJuIGFycjtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0VHJhbnNpdGlvbk9wdGlvbihcbiAgICBnYXBJbmRleDogbnVtYmVyLFxuICAgIG9wdDogVHJhbnNpdGlvbk9wdGlvbixcbiAgICBidG5FbDogSFRNTEJ1dHRvbkVsZW1lbnRcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYnJpZGdlID0gdGhpcy5icmlkZ2VzW2dhcEluZGV4XTtcbiAgICBjb25zdCByZWN0ID0gYnRuRWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgY3ggPSByZWN0LmxlZnQgKyByZWN0LndpZHRoIC8gMjtcbiAgICBjb25zdCBjeSA9IHJlY3QudG9wICsgcmVjdC5oZWlnaHQgLyAyO1xuXG4gICAgaWYgKG9wdC5pc0NvcnJlY3QpIHtcbiAgICAgIGNvbnN0IHdhc0FscmVhZHlXZWxkZWQgPSBicmlkZ2Uud2VsZGVkO1xuICAgICAgYnJpZGdlLnNlbGVjdGVkV29yZCA9IG9wdC53b3JkO1xuICAgICAgYnJpZGdlLndlbGRlZCA9IHRydWU7XG4gICAgICBicmlkZ2UuY2xhc2hlZCA9IGZhbHNlO1xuICAgICAgYnRuRWwuY2xhc3NMaXN0LmFkZCgncmlnaHQnKTtcblxuICAgICAgaWYgKCF3YXNBbHJlYWR5V2VsZGVkKSB7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gdGhpcy50d2lzdEFjdGl2ZSA/IDYwIDogNDA7XG4gICAgICB9XG5cbiAgICAgIHN0dWRpb0F1ZGlvLnBsYXkoJ3dlbGQnKTtcbiAgICAgIHRoaXMuZnguYnVyc3RXZWxkKGN4LCBjeSk7XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKG9wdC5mZWVkYmFjaywgJ2dvb2QnKTtcblxuICAgICAgc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIHRoaXMuY2xvc2VQaWNrZXIoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICAgICAgdGhpcy5jaGVja0ZvclN0b3J5Q29tcGxldGlvbigpO1xuICAgICAgfSwgMjgwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYnJpZGdlLnNlbGVjdGVkV29yZCA9IG9wdC53b3JkO1xuICAgICAgYnJpZGdlLndlbGRlZCA9IGZhbHNlO1xuICAgICAgYnJpZGdlLmNsYXNoZWQgPSB0cnVlO1xuICAgICAgYnRuRWwuY2xhc3NMaXN0LnJlbW92ZSgnd3JvbmcnKTtcbiAgICAgIHZvaWQgYnRuRWwub2Zmc2V0V2lkdGg7XG4gICAgICBidG5FbC5jbGFzc0xpc3QuYWRkKCd3cm9uZycpO1xuXG4gICAgICBzdHVkaW9BdWRpby5wbGF5KCdjbGFzaCcpO1xuICAgICAgdGhpcy5meC5idXJzdENsYXNoKGN4LCBjeSk7XG4gICAgICB0aGlzLmVsUGlja2VySGludC50ZXh0Q29udGVudCA9IGBcdTI2QTAgJHtvcHQuZmVlZGJhY2t9YDtcbiAgICAgIHRoaXMuZWxQaWNrZXJIaW50LmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2sob3B0LmZlZWRiYWNrLCAnY2xhc2gnKTtcbiAgICAgIHRoaXMucmVuZGVyVHJhY2soKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsb3NlUGlja2VyKCk6IHZvaWQge1xuICAgIHRoaXMuYWN0aXZlQnJpZGdlSW5kZXggPSBudWxsO1xuICAgIHRoaXMuZWxQaWNrZXJNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrRm9yU3RvcnlDb21wbGV0aW9uKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5pc0NvbXBsZXRlbHlTb2x2ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgc3RvcnkgPSB0aGlzLmN1cnJlbnRTdG9yeSgpO1xuICAgIGxldCBuZXdseUNvbXBsZXRlZCA9IGZhbHNlO1xuXG4gICAgaWYgKHRoaXMudHdpc3RBY3RpdmUpIHtcbiAgICAgIGlmICghdGhpcy50d2lzdFNvbHZlZE9uY2UpIHtcbiAgICAgICAgdGhpcy50d2lzdFNvbHZlZE9uY2UgPSB0cnVlO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDE1MDtcbiAgICAgICAgbmV3bHlDb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgICBpZiAoIXRoaXMuc2F2ZS5jb21wbGV0ZWRUd2lzdHMuaW5jbHVkZXMoc3RvcnkuaWQpKSB7XG4gICAgICAgICAgdGhpcy5zYXZlLmNvbXBsZXRlZFR3aXN0cy5wdXNoKHN0b3J5LmlkKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5zZXRGZWVkYmFjaygnXHUyNkExIFBMT1QgVFdJU1QgTUFTVEVSRUQhIEhpdCBcIlBsYXkgVHdpc3RlZCBDb21pYyFcIiB0byB3YXRjaCB5b3VyIHJlbWl4IScsICdnb29kJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICghdGhpcy5zdG9yeVNvbHZlZE9uY2UpIHtcbiAgICAgICAgdGhpcy5zdG9yeVNvbHZlZE9uY2UgPSB0cnVlO1xuICAgICAgICB0aGlzLnNjb3JlICs9IDEwMDtcbiAgICAgICAgbmV3bHlDb21wbGV0ZWQgPSB0cnVlO1xuICAgICAgICBpZiAoIXRoaXMuc2F2ZS5jb21wbGV0ZWRTdG9yaWVzLmluY2x1ZGVzKHN0b3J5LmlkKSkge1xuICAgICAgICAgIHRoaXMuc2F2ZS5jb21wbGV0ZWRTdG9yaWVzLnB1c2goc3RvcnkuaWQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLnNldEZlZWRiYWNrKCdcdUQ4M0NcdURGODkgU3Rvcnlib2FyZCBjb21wbGV0ZSEgQ2xpY2sgXCJQbGF5IENvbWljIVwiIHRvIHdhdGNoIGl0IGFuaW1hdGUsIG9yIHRyeSBhIFBsb3QgVHdpc3QhJywgJ2dvb2QnKTtcbiAgICB9XG5cbiAgICBpZiAobmV3bHlDb21wbGV0ZWQpIHtcbiAgICAgIHN0dWRpb0F1ZGlvLnBsYXkoJ2ZhbmZhcmUnKTtcbiAgICAgIHRoaXMuZnguYnVyc3RDZWxlYnJhdGlvbigpO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gIH1cblxuICAvKiA9PT09PT09PT09PT09PT09PT09PSBBTklNQVRFRCBDT01JQyBQTEFZQkFDSyA9PT09PT09PT09PT09PT09PT09PSAqL1xuICBwdWJsaWMgb3BlblBsYXliYWNrKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5pc0NvbXBsZXRlbHlTb2x2ZWQoKSkgcmV0dXJuO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXliYWNrJztcbiAgICB0aGlzLnBsYXliYWNrU3RlcCA9IDA7XG4gICAgdGhpcy5wbGF5YmFja1RpbWVyID0gMDtcbiAgICB0aGlzLnBsYXliYWNrQXV0byA9IHRydWU7XG4gICAgdGhpcy5lbFRoZWF0ZXJNb2RhbC5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG4gICAgdGhpcy5yZW5kZXJQbGF5YmFja1N0ZXAoKTtcbiAgICBzdHVkaW9BdWRpby5wbGF5KCdwYWdlX3R1cm4nKTtcbiAgICB0aGlzLnVwZGF0ZVdpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNsb3NlUGxheWJhY2soKTogdm9pZCB7XG4gICAgdGhpcy5lbFRoZWF0ZXJNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdvcGVuJyk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWJhY2snKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIHRoaXMudXBkYXRlV2luZG93U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBsYXliYWNrU3RlcCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdG9yeSA9IHRoaXMuY3VycmVudFN0b3J5KCk7XG4gICAgY29uc3QgcGFuZWxzID0gdGhpcy5hY3RpdmVQYW5lbHMoKTtcbiAgICBjb25zdCBwYW5lbCA9IHBhbmVsc1t0aGlzLnBsYXliYWNrU3RlcF07XG5cbiAgICB0aGlzLmVsVGhlYXRlclRpdGxlLnRleHRDb250ZW50ID0gdGhpcy50d2lzdEFjdGl2ZVxuICAgICAgPyBgJHtzdG9yeS50aXRsZX0gXHUyMDE0IFx1MjZBMSBQbG90IFR3aXN0IEVkaXRpb24hYFxuICAgICAgOiBzdG9yeS50aXRsZTtcblxuICAgIGlmICh0aGlzLnBsYXliYWNrU3RlcCA9PT0gMCkge1xuICAgICAgdGhpcy5lbFRoZWF0ZXJSaWJib24udGV4dENvbnRlbnQgPSAnXHUyNjA1IE9wZW5pbmcgU2NlbmUnO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBicmlkZ2VXb3JkID0gdGhpcy5icmlkZ2VzW3RoaXMucGxheWJhY2tTdGVwIC0gMV0/LnNlbGVjdGVkV29yZCA/PyAnTmV4dCc7XG4gICAgICB0aGlzLmVsVGhlYXRlclJpYmJvbi50ZXh0Q29udGVudCA9IGBcdTI3MjYgJHticmlkZ2VXb3JkfSBcdTI3MjZgO1xuICAgIH1cblxuICAgIC8vIFJlc3RhcnQgS2VuIEJ1cm5zICYgYWN0aW9uIHBvcCBhbmltYXRpb24gY2xlYW5seVxuICAgIHRoaXMuZWxUaGVhdGVySW1nLnN0eWxlLmFuaW1hdGlvbiA9ICdub25lJztcbiAgICB0aGlzLmVsVGhlYXRlclBvcC5zdHlsZS5hbmltYXRpb24gPSAnbm9uZSc7XG4gICAgdm9pZCB0aGlzLmVsVGhlYXRlckltZy5vZmZzZXRXaWR0aDtcbiAgICB0aGlzLmVsVGhlYXRlckltZy5zcmMgPSBwYW5lbC5pbWFnZTtcbiAgICB0aGlzLmVsVGhlYXRlckltZy5zdHlsZS5hbmltYXRpb24gPSAnJztcbiAgICB0aGlzLmVsVGhlYXRlclBvcC50ZXh0Q29udGVudCA9IHBhbmVsLmFjdGlvblBvcDtcbiAgICB0aGlzLmVsVGhlYXRlclBvcC5zdHlsZS5hbmltYXRpb24gPSAnJztcbiAgICB0aGlzLmVsVGhlYXRlckNhcHRpb24udGV4dENvbnRlbnQgPSBwYW5lbC5jYXB0aW9uO1xuXG4gICAgLy8gUHJvZ3Jlc3MgZG90c1xuICAgIHRoaXMuZWxUaGVhdGVyUHJvZ3Jlc3MuaW5uZXJIVE1MID0gJyc7XG4gICAgcGFuZWxzLmZvckVhY2goKF8sIGlkeCkgPT4ge1xuICAgICAgY29uc3QgZG90ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgZG90LmNsYXNzTmFtZSA9ICd0aGVhdGVyLWRvdCc7XG4gICAgICBpZiAoaWR4IDwgdGhpcy5wbGF5YmFja1N0ZXApIGRvdC5jbGFzc0xpc3QuYWRkKCdkb25lJyk7XG4gICAgICBlbHNlIGlmIChpZHggPT09IHRoaXMucGxheWJhY2tTdGVwKSBkb3QuY2xhc3NMaXN0LmFkZCgnYWN0aXZlJyk7XG4gICAgICB0aGlzLmVsVGhlYXRlclByb2dyZXNzLmFwcGVuZENoaWxkKGRvdCk7XG4gICAgfSk7XG5cbiAgICAvLyBBY3Rpb25zIGJhclxuICAgIGNvbnN0IGlzTGFzdCA9IHRoaXMucGxheWJhY2tTdGVwID09PSBwYW5lbHMubGVuZ3RoIC0gMTtcbiAgICB0aGlzLmVsVGhlYXRlckFjdGlvbnMuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBpZiAoIWlzTGFzdCkge1xuICAgICAgY29uc3QgbmV4dEJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgbmV4dEJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBuZXh0QnRuLmNsYXNzTmFtZSA9ICdidG4tcHJpbWFyeSc7XG4gICAgICBuZXh0QnRuLnRleHRDb250ZW50ID0gJ05leHQgUGFuZWwgXHUyMTkyJztcbiAgICAgIG5leHRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFkdmFuY2VQbGF5YmFjaygpKTtcbiAgICAgIHRoaXMuZWxUaGVhdGVyQWN0aW9ucy5hcHBlbmRDaGlsZChuZXh0QnRuKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcmVwbGF5QnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICByZXBsYXlCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgcmVwbGF5QnRuLmNsYXNzTmFtZSA9ICdidG4tcHJpbWFyeSBidG4tYW1iZXInO1xuICAgICAgcmVwbGF5QnRuLnRleHRDb250ZW50ID0gJ1x1MjFCQiBSZXBsYXkgQ29taWMnO1xuICAgICAgcmVwbGF5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnBsYXliYWNrU3RlcCA9IDA7XG4gICAgICAgIHRoaXMucGxheWJhY2tUaW1lciA9IDA7XG4gICAgICAgIHRoaXMucGxheWJhY2tBdXRvID0gdHJ1ZTtcbiAgICAgICAgc3R1ZGlvQXVkaW8ucGxheSgncGFnZV90dXJuJyk7XG4gICAgICAgIHRoaXMucmVuZGVyUGxheWJhY2tTdGVwKCk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWxUaGVhdGVyQWN0aW9ucy5hcHBlbmRDaGlsZChyZXBsYXlCdG4pO1xuXG4gICAgICBpZiAoIXRoaXMudHdpc3RBY3RpdmUpIHtcbiAgICAgICAgY29uc3QgdHdpc3RCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgdHdpc3RCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICB0d2lzdEJ0bi5jbGFzc05hbWUgPSAnYnRuLXByaW1hcnkgYnRuLXR3aXN0IGJ0bi1wdWxzZSc7XG4gICAgICAgIHR3aXN0QnRuLnRleHRDb250ZW50ID0gJ1x1MjZBMSBEcmF3IFBsb3QgVHdpc3QhJztcbiAgICAgICAgdHdpc3RCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5jbG9zZVBsYXliYWNrKCk7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyVHdpc3QoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRoaXMuZWxUaGVhdGVyQWN0aW9ucy5hcHBlbmRDaGlsZCh0d2lzdEJ0bik7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IG5leHRTdG9yeUlkeCA9ICh0aGlzLnN0b3J5SW5kZXggKyAxKSAlIFNUT1JJRVMubGVuZ3RoO1xuICAgICAgY29uc3QgbmV4dFN0b3J5QnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBuZXh0U3RvcnlCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgbmV4dFN0b3J5QnRuLmNsYXNzTmFtZSA9ICdidG4tcHJpbWFyeSc7XG4gICAgICBuZXh0U3RvcnlCdG4udGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLnN0b3J5SW5kZXggPCBTVE9SSUVTLmxlbmd0aCAtIDEgPyAnTmV4dCBTdG9yeSBcdTIxOTInIDogJ1BsYXkgU3RvcnkgMSBBZ2FpbiBcdTIxOTInO1xuICAgICAgbmV4dFN0b3J5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBzdHVkaW9BdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICB0aGlzLmNsb3NlUGxheWJhY2soKTtcbiAgICAgICAgdGhpcy5sb2FkU3RvcnkobmV4dFN0b3J5SWR4LCBmYWxzZSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWxUaGVhdGVyQWN0aW9ucy5hcHBlbmRDaGlsZChuZXh0U3RvcnlCdG4pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVBsYXliYWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhbmVscyA9IHRoaXMuYWN0aXZlUGFuZWxzKCk7XG4gICAgaWYgKHRoaXMucGxheWJhY2tTdGVwIDwgcGFuZWxzLmxlbmd0aCAtIDEpIHtcbiAgICAgIHRoaXMucGxheWJhY2tTdGVwKys7XG4gICAgICB0aGlzLnBsYXliYWNrVGltZXIgPSAwO1xuICAgICAgc3R1ZGlvQXVkaW8ucGxheSgncGFnZV90dXJuJyk7XG4gICAgICB0aGlzLnJlbmRlclBsYXliYWNrU3RlcCgpO1xuICAgICAgaWYgKHRoaXMucGxheWJhY2tTdGVwID09PSBwYW5lbHMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLnBsYXliYWNrQXV0byA9IGZhbHNlO1xuICAgICAgICBzdHVkaW9BdWRpby5wbGF5KCdmYW5mYXJlJyk7XG4gICAgICAgIHRoaXMuZnguYnVyc3RDZWxlYnJhdGlvbigpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYXliYWNrQXV0byA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIC8qID09PT09PT09PT09PT09PT09PT09IFBMT1QgVFdJU1QgTUVDSEFOSUMgPT09PT09PT09PT09PT09PT09PT0gKi9cbiAgcHVibGljIHRyaWdnZXJUd2lzdCgpOiB2b2lkIHtcbiAgICBjb25zdCBzdG9yeSA9IHRoaXMuY3VycmVudFN0b3J5KCk7XG4gICAgY29uc3QgdHdpc3QgPSBzdG9yeS5wbG90VHdpc3Q7XG4gICAgdGhpcy50d2lzdEFjdGl2ZSA9IHRydWU7XG5cbiAgICAvLyBQbGFjZSBhbGwgYmFzZSBwYW5lbHMgaW4gY29ycmVjdCBvcmRlciwgcmVwbGFjaW5nIHRoZSB0d2lzdCBzbG90IHdpdGggdGhlIHdpbGQgdHdpc3QgcGFuZWxcbiAgICBjb25zdCBwYW5lbHMgPSB0aGlzLmFjdGl2ZVBhbmVscygpO1xuICAgIHRoaXMuc2xvdHMgPSBbLi4ucGFuZWxzXTtcbiAgICB0aGlzLnRyYXkgPSBbXTtcblxuICAgIC8vIEtlZXAgdW5hZmZlY3RlZCBicmlkZ2VzIHdlbGRlZCBpZiBhbHJlYWR5IHNvbHZlZCwgYW5kIHVuLXdlbGQgdGhlIGJyaWRnZXMgYm9yZGVyaW5nIHRoZSB0d2lzdCBzbG90XG4gICAgY29uc3QgYWZmZWN0ZWRHYXBzID0gbmV3IFNldCh0d2lzdC51cGRhdGVkQnJpZGdlcy5tYXAoKGIpID0+IGIuZ2FwSW5kZXgpKTtcbiAgICB0aGlzLmJyaWRnZXMgPSB0aGlzLmJyaWRnZXMubWFwKChiLCBpZHgpID0+IHtcbiAgICAgIGlmIChhZmZlY3RlZEdhcHMuaGFzKGlkeCkpIHtcbiAgICAgICAgcmV0dXJuIHsgc2VsZWN0ZWRXb3JkOiBudWxsLCB3ZWxkZWQ6IGZhbHNlLCBjbGFzaGVkOiBmYWxzZSB9O1xuICAgICAgfVxuICAgICAgY29uc3QgY29ycmVjdE9wdCA9IHN0b3J5LmJyaWRnZXNbaWR4XS5vcHRpb25zLmZpbmQoKG8pID0+IG8uaXNDb3JyZWN0KTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNlbGVjdGVkV29yZDogYi53ZWxkZWQgPyBiLnNlbGVjdGVkV29yZCA6IGNvcnJlY3RPcHQ/LndvcmQgPz8gbnVsbCxcbiAgICAgICAgd2VsZGVkOiB0cnVlLFxuICAgICAgICBjbGFzaGVkOiBmYWxzZSxcbiAgICAgIH07XG4gICAgfSk7XG5cbiAgICBzdHVkaW9BdWRpby5wbGF5KCd0d2lzdCcpO1xuICAgIHRoaXMuZWxUd2lzdE1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSB0d2lzdC50aXRsZTtcbiAgICB0aGlzLmVsVHdpc3RNb2RhbEltZy5zcmMgPSB0d2lzdC50d2lzdFBhbmVsLmltYWdlO1xuICAgIHRoaXMuZWxUd2lzdE1vZGFsRGVzYy50ZXh0Q29udGVudCA9IHR3aXN0LmludHJvVGV4dDtcbiAgICB0aGlzLmVsVHdpc3RNb2RhbC5jbGFzc0xpc3QuYWRkKCdvcGVuJyk7XG5cbiAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgYFx1MjZBMSBQTE9UIFRXSVNUOiAke3R3aXN0LnRpdGxlfSBSZS13ZWxkIHRoZSBnbG93aW5nIHRyYW5zaXRpb24gYnJpZGdlcyBhcm91bmQgU2xvdCAke3R3aXN0LnJlcGxhY2VTbG90SW5kZXggKyAxfSFgLFxuICAgICAgJ2NsYXNoJ1xuICAgICk7XG4gICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgfVxuXG4gIC8qID09PT09PT09PT09PT09PT09PT09IEhFTFBFUlMgJiBMT09QID09PT09PT09PT09PT09PT09PT09ICovXG4gIHByaXZhdGUgc2V0RmVlZGJhY2sobXNnOiBzdHJpbmcsIHRvbmU6ICduZXV0cmFsJyB8ICdnb29kJyB8ICdjbGFzaCcpOiB2b2lkIHtcbiAgICB0aGlzLmVsRmVlZGJhY2sudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy5lbEZlZWRiYWNrLmNsYXNzTGlzdC5yZW1vdmUoJ2dvb2QnLCAnY2xhc2gnKTtcbiAgICBpZiAodG9uZSA9PT0gJ2dvb2QnKSB0aGlzLmVsRmVlZGJhY2suY2xhc3NMaXN0LmFkZCgnZ29vZCcpO1xuICAgIGlmICh0b25lID09PSAnY2xhc2gnKSB7XG4gICAgICB2b2lkIHRoaXMuZWxGZWVkYmFjay5vZmZzZXRXaWR0aDtcbiAgICAgIHRoaXMuZWxGZWVkYmFjay5jbGFzc0xpc3QuYWRkKCdjbGFzaCcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY1NsaWRlckZyb21TY3JvbGwoKTogdm9pZCB7XG4gICAgY29uc3QgbWF4U2Nyb2xsID0gTWF0aC5tYXgoMCwgdGhpcy5lbFRyYWNrVmlld3BvcnQuc2Nyb2xsV2lkdGggLSB0aGlzLmVsVHJhY2tWaWV3cG9ydC5jbGllbnRXaWR0aCk7XG4gICAgaWYgKG1heFNjcm9sbCA8PSAyKSB7XG4gICAgICB0aGlzLmVsVHJhY2tTbGlkZXIudmFsdWUgPSAnMCc7XG4gICAgICB0aGlzLmVsVHJhY2tTbGlkZXIuZGlzYWJsZWQgPSB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsVHJhY2tTbGlkZXIuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIGNvbnN0IHBjdCA9IE1hdGgucm91bmQoKHRoaXMuZWxUcmFja1ZpZXdwb3J0LnNjcm9sbExlZnQgLyBtYXhTY3JvbGwpICogMTAwKTtcbiAgICAgIHRoaXMuZWxUcmFja1NsaWRlci52YWx1ZSA9IFN0cmluZyhNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIHBjdCkpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNjcm9sbFNsb3RJbnRvVmlldyhzbG90SW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNsb3RFbCA9IHRoaXMuZWxUcmFja1JhaWwucXVlcnlTZWxlY3RvcjxIVE1MRWxlbWVudD4oYC50cmFjay1zbG90W2RhdGEtc2xvdC1pbmRleD1cIiR7c2xvdEluZGV4fVwiXWApO1xuICAgIHNsb3RFbD8uc2Nyb2xsSW50b1ZpZXcoeyBiZWhhdmlvcjogJ3Ntb290aCcsIGlubGluZTogJ2NlbnRlcicsIGJsb2NrOiAnbmVhcmVzdCcgfSk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmZ4LnN0ZXAoZHQpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWJhY2snICYmIHRoaXMucGxheWJhY2tBdXRvKSB7XG4gICAgICB0aGlzLnBsYXliYWNrVGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5wbGF5YmFja1RpbWVyID49IDIuNikge1xuICAgICAgICB0aGlzLmFkdmFuY2VQbGF5YmFjaygpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgdHJhY2sgc2Nyb2xsaW5nIHN1cHBvcnRcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHtcbiAgICAgIHRoaXMuZ2FtZXBhZFNjcm9sbENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5nYW1lcGFkU2Nyb2xsQ29vbGRvd24gLSBkdCk7XG4gICAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgICBmb3IgKGNvbnN0IHBhZCBvZiBwYWRzKSB7XG4gICAgICAgIGlmICghcGFkKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgYXhpc1ggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgICAgICBjb25zdCBsZWZ0ID0gYXhpc1ggPCAtMC40NSB8fCBwYWQuYnV0dG9uc1sxNF0/LnByZXNzZWQ7XG4gICAgICAgIGNvbnN0IHJpZ2h0ID0gYXhpc1ggPiAwLjQ1IHx8IHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZDtcbiAgICAgICAgaWYgKChsZWZ0IHx8IHJpZ2h0KSAmJiB0aGlzLmdhbWVwYWRTY3JvbGxDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5lbFRyYWNrVmlld3BvcnQuc2Nyb2xsQnkoeyBsZWZ0OiBsZWZ0ID8gLTE4MCA6IDE4MCwgYmVoYXZpb3I6ICdzbW9vdGgnIH0pO1xuICAgICAgICAgIHRoaXMuZ2FtZXBhZFNjcm9sbENvb2xkb3duID0gMC4yNTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdGljayA9ICh0czogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigodHMgLSB0aGlzLnBsYXliYWNrUmFmTGFzdCkgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnBsYXliYWNrUmFmTGFzdCA9IHRzO1xuICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIH1cbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy50aWNrKTtcbiAgfTtcblxuICBwcml2YXRlIGJ1aWxkRGVidWdTdGF0ZSgpOiBHYW1lRGVidWdTdGF0ZSB7XG4gICAgY29uc3Qgc3RvcnkgPSB0aGlzLmN1cnJlbnRTdG9yeSgpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIHN0b3J5SW5kZXg6IHRoaXMuc3RvcnlJbmRleCxcbiAgICAgIHN0b3J5SWQ6IHN0b3J5LmlkLFxuICAgICAgc3RvcnlUaXRsZTogc3RvcnkudGl0bGUsXG4gICAgICB0d2lzdEFjdGl2ZTogdGhpcy50d2lzdEFjdGl2ZSxcbiAgICAgIHBhbmVsc0NvcnJlY3Q6IHRoaXMuZ2V0UGFuZWxzQ29ycmVjdENvdW50KCksXG4gICAgICB0b3RhbFBhbmVsczogdGhpcy5zbG90cy5sZW5ndGgsXG4gICAgICBicmlkZ2VzV2VsZGVkOiB0aGlzLmdldEJyaWRnZXNXZWxkZWRDb3VudCgpLFxuICAgICAgdG90YWxCcmlkZ2VzOiB0aGlzLmJyaWRnZXMubGVuZ3RoLFxuICAgICAgc29sdmVkOiB0aGlzLmlzQ29tcGxldGVseVNvbHZlZCgpLFxuICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQodGhpcy5lbFRyYWNrVmlld3BvcnQuc2Nyb2xsTGVmdCksIHk6IDAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gdGhpcy5idWlsZERlYnVnU3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGV4cG9zZVdpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB0aGlzLmJ1aWxkRGVidWdTdGF0ZSgpLFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjAxNikpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy51cGRhdGVXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5meC5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZnguc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBzZWxlY3RTdG9yeTogKGluZGV4OiBudW1iZXIpID0+IHtcbiAgICAgICAgdGhpcy5sb2FkU3RvcnkoaW5kZXgsIGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICBzb2x2ZUN1cnJlbnQ6ICgpID0+IHtcbiAgICAgICAgY29uc3QgcGFuZWxzID0gdGhpcy5hY3RpdmVQYW5lbHMoKTtcbiAgICAgICAgdGhpcy5zbG90cyA9IFsuLi5wYW5lbHNdO1xuICAgICAgICB0aGlzLnRyYXkgPSBbXTtcbiAgICAgICAgdGhpcy5icmlkZ2VzID0gdGhpcy5icmlkZ2VzLm1hcCgoXywgaWR4KSA9PiB7XG4gICAgICAgICAgY29uc3Qgc3BlYyA9IHRoaXMuYWN0aXZlQnJpZGdlU3BlYyhpZHgpO1xuICAgICAgICAgIGNvbnN0IGNvcnJlY3QgPSBzcGVjLm9wdGlvbnMuZmluZCgobykgPT4gby5pc0NvcnJlY3QpITtcbiAgICAgICAgICByZXR1cm4geyBzZWxlY3RlZFdvcmQ6IGNvcnJlY3Qud29yZCwgd2VsZGVkOiB0cnVlLCBjbGFzaGVkOiBmYWxzZSB9O1xuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5jaGVja0ZvclN0b3J5Q29tcGxldGlvbigpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJUd2lzdDogKCkgPT4ge1xuICAgICAgICB0aGlzLnRyaWdnZXJUd2lzdCgpO1xuICAgICAgfSxcbiAgICAgIG9wZW5QbGF5YmFjazogKCkgPT4ge1xuICAgICAgICB0aGlzLm9wZW5QbGF5YmFjaygpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbmRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCAoKSA9PiB7XG4gIG5ldyBDb21pY0Zsb3dHYW1lKCk7XG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7O0FBNERBLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNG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QUNBO0FBQUEsY0FDRSxNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxVQUFVO0FBQUEsWUFDWjtBQUFBLFlBQ0E7QUFBQSxjQUNFLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLFVBQVU7QUFBQSxZQUNaO0FBQUEsWUFDQTtBQUFBLGNBQ0UsTUFBTTtBQUFBLGNBQ04sV0FBVztBQUFBLGNBQ1gsVUFBVTtBQUFBLFlBQ1o7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLFVBQVU7QUFBQSxVQUNWLFNBQVM7QUFBQSxZQUNQO0FBQUEsY0FDRSxNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxVQUFVO0FBQUEsWUFDWjtBQUFBLFlBQ0E7QUFBQSxjQUNFLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLFVBQVU7QUFBQSxZQUNaO0FBQUEsWUFDQTtBQUFBLGNBQ0UsTUFBTTtBQUFBLGNBQ04sV0FBVztBQUFBLGNBQ1gsVUFBVTtBQUFBLFlBQ1o7QUFBQSxZQUNBO0FBQUEsY0FDRSxNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxVQUFVO0FBQUEsWUFDWjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsVUFBVTtBQUFBLFVBQ1YsU0FBUztBQUFBLFlBQ1A7QUFBQSxjQUNFLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLFVBQVU7QUFBQSxZQUNaO0FBQUEsWUFDQTtBQUFBLGNBQ0UsTUFBTTtBQUFBLGNBQ04sV0FBVztBQUFBLGNBQ1gsVUFBVTtBQUFBLFlBQ1o7QUFBQSxZQUNBO0FBQUEsY0FDRSxNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxVQUFVO0FBQUEsWUFDWjtBQUFBLFlBQ0E7QUFBQSxjQUNFLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLFVBQVU7QUFBQSxZQUNaO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxXQUFXO0FBQUEsUUFDVCxPQUFPO0FBQUEsUUFDUCxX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QUEsWUFDWjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsVUFBVTtBQUFBLFVBQ1YsU0FBUztBQUFBLFlBQ1A7QUFBQSxjQUNFLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLFVBQVU7QUFBQSxZQUNaO0FBQUEsWUFDQTtBQUFBLGNBQ0UsTUFBTTtBQUFBLGNBQ04sV0FBVztBQUFBLGNBQ1gsVUFBVTtBQUFBLFlBQ1o7QUFBQSxZQUNBO0FBQUEsY0FDRSxNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxVQUFVO0FBQUEsWUFDWjtBQUFBLFlBQ0E7QUFBQSxjQUNFLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLFVBQVU7QUFBQSxZQUNaO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxVQUFVO0FBQUEsVUFDVixTQUFTO0FBQUEsWUFDUDtBQUFBLGNBQ0UsTUFBTTtBQUFBLGNBQ04sV0FBVztBQUFBLGNBQ1gsVUFBVTtBQUFBLFlBQ1o7QUFBQSxZQUNBO0FBQUEsY0FDRSxNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxVQUFVO0FBQUEsWUFDWjtBQUFBLFlBQ0E7QUFBQSxjQUNFLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLFVBQVU7QUFBQSxZQUNaO0FBQUEsWUFDQTtBQUFBLGNBQ0UsTUFBTTtBQUFBLGNBQ04sV0FBVztBQUFBLGNBQ1gsVUFBVTtBQUFBLFlBQ1o7QUFBQSxVQUNGO0FBQUEsUUFDRjtBQUFBLFFBQ0E7QUFBQSxVQUNFLFVBQVU7QUFBQSxVQUNWLFNBQVM7QUFBQSxZQUNQO0FBQUEsY0FDRSxNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxVQUFVO0FBQUEsWUFDWjtBQUFBLFlBQ0E7QUFBQSxjQUNFLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLFVBQVU7QUFBQSxZQUNaO0FBQUEsWUFDQTtBQUFBLGNBQ0UsTUFBTTtBQUFBLGNBQ04sV0FBVztBQUFBLGNBQ1gsVUFBVTtBQUFBLFlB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QSxZQUNQO0FBQUEsY0FDRSxNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxVQUFVO0FBQUEsWUFDWjtBQUFBLFlBQ0E7QUFBQSxjQUNFLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLFVBQVU7QUFBQSxZQUNaO0FBQUEsWUFDQTtBQUFBLGNBQ0UsTUFBTTtBQUFBLGNBQ04sV0FBVztBQUFBLGNBQ1gsVUFBVTtBQUFBLFlBQ1o7QUFBQSxZQUNBO0FBQUEsY0FDRSxNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxVQUFVO0FBQUEsWUFDWjtBQUFBLFVBQ0Y7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsVUFBVTtBQUFBLFVBQ1YsU0FBUztBQUFBLFlBQ1A7QUFBQSxjQUNFLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLFVBQVU7QUFBQSxZQUNaO0FBQUEsWUFDQTtBQUFBLGNBQ0UsTUFBTTtBQUFBLGNBQ04sV0FBVztBQUFBLGNBQ1gsVUFBVTtBQUFBLFlBQ1o7QUFBQSxZQUNBO0FBQUEsY0FDRSxNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxVQUFVO0FBQUEsWUFDWjtBQUFBLFlBQ0E7QUFBQSxjQUNFLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLFVBQVU7QUFBQSxZQUNaO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxVQUFVO0FBQUEsVUFDVixTQUFTO0FBQUEsWUFDUDtBQUFBLGNBQ0UsTUFBTTtBQUFBLGNBQ04sV0FBVztBQUFBLGNBQ1gsVUFBVTtBQUFBLFlBQ1o7QUFBQSxZQUNBO0FBQUEsY0FDRSxNQUFNO0FBQUEsY0FDTixXQUFXO0FBQUEsY0FDWCxVQUFVO0FBQUEsWUFDWjtBQUFBLFlBQ0E7QUFBQSxjQUNFLE1BQU07QUFBQSxjQUNOLFdBQVc7QUFBQSxjQUNYLFVBQVU7QUFBQSxZQUNaO0FBQUEsWUFDQTtBQUFBLGNBQ0UsTUFBTTtBQUFBLGNBQ04sV0FBVztBQUFBLGNBQ1gsVUFBVTtBQUFBLFlBQ1o7QUFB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
