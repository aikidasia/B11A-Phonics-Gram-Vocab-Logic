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

  // ../tmp/pf-build-phaser-shim-Db6A9y/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Db6A9y/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/GardenScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/levels.ts
  var LEVELS = [
    {
      id: 1,
      title: "Busy Honeybees",
      gradeTag: "Grade 3",
      cols: 3,
      rows: 2,
      timeLimit: 75,
      topicSentence: "Honeybees work together as a team to keep their hive thriving.",
      plots: [
        {
          text: "Worker bees fly from flower to flower collecting sweet nectar and pollen.",
          isWeed: false,
          reason: "This shows how worker bees help feed the hive."
        },
        {
          text: "My cousin has a bright yellow bicycle with a shiny silver bell.",
          isWeed: true,
          reason: "A yellow bicycle is off-topic\u2014it has nothing to do with honeybees!"
        },
        {
          text: "Scout bees perform a waggle dance to show others where to find blossoms.",
          isWeed: false,
          reason: "This explains how bees communicate to work together."
        },
        {
          text: "Nurse bees carefully feed and warm the tiny baby bees inside the comb.",
          isWeed: false,
          reason: "This describes another teamwork job inside the hive."
        },
        {
          text: "Spiders spin sticky webs in shady corners of the porch.",
          isWeed: true,
          reason: "Spiders spinning webs drifts away from honeybee teamwork."
        },
        {
          text: "Guard bees watch the hive entrance to keep hungry intruders away.",
          isWeed: false,
          reason: "This shows how guard bees protect their team."
        }
      ],
      conclusions: [
        {
          text: "Because every bee does its job, the whole hive stays healthy and strong.",
          isCorrect: true,
          feedback: "Spot on! This wraps up how honeybee teamwork keeps the hive thriving."
        },
        {
          text: "Honey tastes delicious drizzled over warm buttermilk pancakes.",
          isCorrect: false,
          feedback: "That focuses on eating pancakes instead of wrapping up bee teamwork."
        },
        {
          text: "Some bumblebees have fuzzy black-and-yellow stripes on their backs.",
          isCorrect: false,
          feedback: "That introduces a new detail about bumblebees instead of concluding."
        }
      ]
    },
    {
      id: 2,
      title: "Playful Sea Otters",
      gradeTag: "Grade 3",
      cols: 3,
      rows: 2,
      timeLimit: 75,
      topicSentence: "Sea otters have clever ways of surviving in chilly ocean waters.",
      plots: [
        {
          text: "Their thick, waterproof fur traps tiny air bubbles to keep them warm.",
          isWeed: false,
          reason: "Warm fur directly explains how sea otters survive cold water."
        },
        {
          text: "Otters float on their backs and crack open clams using flat rocks.",
          isWeed: false,
          reason: "Using rock tools is a clever ocean survival skill."
        },
        {
          text: "Desert camels store fat in their humps for long dry journeys.",
          isWeed: true,
          reason: "Desert camels are a totally different animal and habitat!"
        },
        {
          text: "They wrap themselves in giant kelp leaves so they do not drift away while napping.",
          isWeed: false,
          reason: "Wrapping in kelp is a clever survival habit at sea."
        },
        {
          text: "Last Saturday our class painted blue waves with watercolor brushes.",
          isWeed: true,
          reason: "Painting waves in art class is unrelated to sea otter survival."
        },
        {
          text: "Webbed hind feet help sea otters dive quickly to catch sea urchins.",
          isWeed: false,
          reason: "Webbed feet help otters hunt and survive in the ocean."
        }
      ],
      conclusions: [
        {
          text: "With warm fur and smart habits, sea otters are well suited for cold seas.",
          isCorrect: true,
          feedback: "Wonderful wrap-up! It echoes the topic of clever ocean survival."
        },
        {
          text: "Clamshells can be collected along sandy beaches at low tide.",
          isCorrect: false,
          feedback: "Collecting shells drifts away from the sea otter main idea."
        },
        {
          text: "Penguins also love sliding across icy slopes in Antarctica.",
          isCorrect: false,
          feedback: "Bringing up penguins starts a brand-new topic instead of concluding."
        }
      ]
    },
    {
      id: 3,
      title: "Backyard Birdhouses",
      gradeTag: "Grade 4",
      cols: 4,
      rows: 2,
      timeLimit: 80,
      topicSentence: "Building a safe birdhouse requires thoughtful planning and sturdy materials.",
      plots: [
        {
          text: "Untreated cedar wood resists rain without harming the nesting birds.",
          isWeed: false,
          reason: "Choosing cedar wood is a key sturdy material for a safe birdhouse."
        },
        {
          text: "Small drainage holes in the floor keep the nest dry during spring storms.",
          isWeed: false,
          reason: "Drainage holes are thoughtful safety planning."
        },
        {
          text: "Squirrels love burying acorns underneath our oak tree in October.",
          isWeed: true,
          reason: "Squirrels burying acorns does not explain how to build a birdhouse."
        },
        {
          text: "The entrance hole should match the size of the bird you hope to invite.",
          isWeed: false,
          reason: "Sizing the entrance keeps larger predators out."
        },
        {
          text: "A slanted roof with a wide overhang shields baby chicks from hot sun.",
          isWeed: false,
          reason: "A slanted roof protects the birds inside."
        },
        {
          text: "My grandmother bakes cinnamon rolls every Sunday morning.",
          isWeed: true,
          reason: "Baking cinnamon rolls is completely off-topic!"
        },
        {
          text: "Mounting the house high on a smooth pole helps protect it from climbing cats.",
          isWeed: false,
          reason: "Careful mounting keeps the birdhouse safe."
        },
        {
          text: "Ostriches are the tallest birds on Earth and cannot fly.",
          isWeed: true,
          reason: "A random fact about ostriches drifts away from building birdhouses."
        }
      ],
      conclusions: [
        {
          text: "Taking time to plan and build carefully creates a cozy, secure home for backyard birds.",
          isCorrect: true,
          feedback: "Crisp conclusion! It brings together planning, materials, and safety."
        },
        {
          text: "Cedar trees grow very tall in rainy northwestern forests.",
          isCorrect: false,
          feedback: "That focuses too narrowly on cedar forests instead of the birdhouse."
        },
        {
          text: "Blue jays have loud calls that echo across the park.",
          isCorrect: false,
          feedback: "That adds an unrelated bird fact instead of wrapping up the paragraph."
        }
      ]
    },
    {
      id: 4,
      title: "How Volcanoes Erupt",
      gradeTag: "Grade 4",
      cols: 4,
      rows: 2,
      timeLimit: 80,
      topicSentence: "Deep underground pressure causes a volcano to erupt with dramatic force.",
      plots: [
        {
          text: "Intense heat beneath Earth\u2019s crust melts solid rock into glowing magma.",
          isWeed: false,
          reason: "Magma formation is the first step in a volcanic eruption."
        },
        {
          text: "Trapped gas bubbles expand inside the magma like a shaken bottle of soda.",
          isWeed: false,
          reason: "Expanding gases explain how underground pressure builds."
        },
        {
          text: "Most glaciers move slowly down mountain valleys over hundreds of years.",
          isWeed: true,
          reason: "Glaciers moving down valleys is off-topic for volcanic eruptions."
        },
        {
          text: "Rising magma pushes upward through cracks and vents in the mountain.",
          isWeed: false,
          reason: "This shows magma traveling up under pressure."
        },
        {
          text: "When pressure becomes too great, lava and ash burst out of the crater.",
          isWeed: false,
          reason: "This directly describes the forceful eruption."
        },
        {
          text: "I wore my red hiking boots on our family camping trip last July.",
          isWeed: true,
          reason: "A personal story about hiking boots does not belong here."
        },
        {
          text: "Some volcanoes rumble with small earthquakes right before they blow.",
          isWeed: false,
          reason: "Pre-eruption rumbles are caused by rising magma pressure."
        },
        {
          text: "Diamonds are the hardest natural minerals used in jewelry.",
          isWeed: true,
          reason: "Diamonds in jewelry drifts away from how volcanoes erupt."
        }
      ],
      conclusions: [
        {
          text: "All that heat and trapped gas make volcanic eruptions one of nature\u2019s mightiest displays.",
          isCorrect: true,
          feedback: "Strong finish! It ties back to underground pressure and dramatic force."
        },
        {
          text: "Soda tastes fizzy because carbon dioxide is dissolved in the drink.",
          isCorrect: false,
          feedback: "That wanders off into explaining soda instead of volcanoes."
        },
        {
          text: "Many tourists enjoy taking photographs of snowy mountain peaks.",
          isCorrect: false,
          feedback: "Tourism photography does not wrap up how volcanoes erupt."
        }
      ]
    },
    {
      id: 5,
      title: "The Endless Water Cycle",
      gradeTag: "Grade 5",
      cols: 3,
      rows: 3,
      timeLimit: 85,
      topicSentence: "Earth\u2019s water travels in an endless cycle between land, oceans, and sky.",
      plots: [
        {
          text: "Warm sunlight turns liquid water from lakes and seas into invisible vapor.",
          isWeed: false,
          reason: "Evaporation is a core stage of the water cycle."
        },
        {
          text: "As water vapor rises into cooler air, it condenses into drifting clouds.",
          isWeed: false,
          reason: "Condensation moves water into the sky."
        },
        {
          text: "Jupiter has a giant swirling storm called the Great Red Spot.",
          isWeed: true,
          reason: "Storms on Jupiter are off-topic for Earth\u2019s water cycle."
        },
        {
          text: "Heavy cloud droplets eventually fall back to the ground as rain or snow.",
          isWeed: false,
          reason: "Precipitation returns water from the sky to the land."
        },
        {
          text: "Rainwater trickles into streams and rivers that flow steadily toward the ocean.",
          isWeed: false,
          reason: "Collection brings water back to the seas."
        },
        {
          text: "My umbrella broke during a windy walk home from soccer practice.",
          isWeed: true,
          reason: "A broken umbrella anecdote drifts away from the scientific cycle."
        },
        {
          text: "Some moisture soaks deep into the soil to refill underground aquifers.",
          isWeed: false,
          reason: "Groundwater recharge is part of water\u2019s journey through land."
        },
        {
          text: "Sailboats use cloth sails to catch breezes across calm harbors.",
          isWeed: true,
          reason: "How sailboats work does not describe the water cycle."
        },
        {
          text: "Plants also release water vapor back into the air through their leaves.",
          isWeed: false,
          reason: "Transpiration is another key part of the water cycle."
        }
      ],
      conclusions: [
        {
          text: "Through evaporation, clouds, and rain, the same water keeps moving around our planet forever.",
          isCorrect: true,
          feedback: "Excellent conclusion! It summarizes the continuous journey cleanly."
        },
        {
          text: "Snowflakes always have six delicate points when seen under a lens.",
          isCorrect: false,
          feedback: "That zooms in on snowflake shapes instead of wrapping up the whole cycle."
        },
        {
          text: "Drinking eight glasses of water each day helps athletes stay energized.",
          isCorrect: false,
          feedback: "Health advice about hydration shifts to a different topic."
        }
      ]
    },
    {
      id: 6,
      title: "Reading Dog Body Language",
      gradeTag: "Grade 5",
      cols: 3,
      rows: 3,
      timeLimit: 85,
      topicSentence: "Dogs use clear body signals to share their feelings without speaking a word.",
      plots: [
        {
          text: "A loose, sweeping tail wag and relaxed ears usually mean a dog feels friendly.",
          isWeed: false,
          reason: "Tail and ear posture are classic dog body signals."
        },
        {
          text: "When a pup bows low on its front paws, it is inviting you to play.",
          isWeed: false,
          reason: "A play bow communicates joyful intent."
        },
        {
          text: "Veterinarians go to college for many years to study animal medicine.",
          isWeed: true,
          reason: "Vet school training is off-topic for dog body language."
        },
        {
          text: "Tucked tails and flattened ears show that a dog is nervous or scared.",
          isWeed: false,
          reason: "These body signals clearly express fear or nervousness."
        },
        {
          text: "Yawning or licking its lips can be a subtle sign that a dog feels stressed.",
          isWeed: false,
          reason: "Calming signals are an important part of dog communication."
        },
        {
          text: "Kibble bags come in chicken, lamb, and salmon flavors at the pet store.",
          isWeed: true,
          reason: "Pet food flavors do not explain how dogs show their feelings."
        },
        {
          text: "A stiff posture and raised fur along the back warn others to give space.",
          isWeed: false,
          reason: "Stiff posture is a clear warning signal."
        },
        {
          text: "Golden retrievers were originally bred in Scotland more than a century ago.",
          isWeed: true,
          reason: "Breed history drifts away from reading body language."
        },
        {
          text: "Tilting its head sideways often shows a dog is curious and listening closely.",
          isWeed: false,
          reason: "Head tilting is a familiar expression of curiosity."
        }
      ],
      conclusions: [
        {
          text: "By watching their tails, ears, and posture, we can easily understand what dogs are telling us.",
          isCorrect: true,
          feedback: "Masterful conclusion! It echoes the topic and ties all the signals together."
        },
        {
          text: "Cats purr softly when they curl up in a warm patch of sunlight.",
          isCorrect: false,
          feedback: "Switching to cats breaks the unity of a paragraph about dogs."
        },
        {
          text: "Daily walks in the neighborhood are great exercise for energetic puppies.",
          isCorrect: false,
          feedback: "Exercise advice introduces a new idea instead of wrapping up body language."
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

  // src/storage.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    highestLevelCompleted: 0
  };
  var SAVE_KEY = "prose_pruning_save_v1";
  async function loadProgress() {
    const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      highestLevelCompleted: Number.isFinite(raw.highestLevelCompleted) ? Math.max(0, Number(raw.highestLevelCompleted)) : 0
    };
  }
  async function saveProgress(data) {
    await saveState(SAVE_KEY, {
      schemaVersion: 1,
      highScore: Math.max(0, Math.round(data.highScore)),
      highestLevelCompleted: Math.max(0, Math.round(data.highestLevelCompleted))
    });
  }
  function attachAutoSave(getSnapshot) {
    return registerAutoSave(
      () => ({ [SAVE_KEY]: getSnapshot() }),
      { intervalMs: 15e3 }
    );
  }

  // src/scenes/GardenScene.ts
  var GardenScene = class extends import_phaser.default.Scene {
    bus = new eventemitter3_default();
    audio;
    // Game state
    phase = "title";
    levelIndex = 0;
    score = 0;
    highScore = 0;
    highestLevelCompleted = 0;
    levelScore = 0;
    timeLeft = 75;
    timeLimit = 75;
    streak = 0;
    sharpShearsCharge = 0;
    // 0..2
    sharpShearsArmed = false;
    selectedPlotIndex = null;
    hoveredPlotIndex = null;
    mistakesThisLevel = 0;
    chokedCount = 0;
    timerChokedTriggered = false;
    plots = [];
    activeConclusions = [];
    paused = false;
    // Timers & ambience
    elapsedSec = 0;
    butterflyCooldown = 8;
    butterflyActive = false;
    butterflyTargetIndex = null;
    butterflyT = 0;
    butterflyStartPos = { x: 0, y: 0 };
    butterflyLandedTimer = 0;
    unsubscribeAutoSave = null;
    // Display objects
    bgImage;
    bedShadow;
    bedWoodOuter;
    bedWoodInner;
    soilTile;
    gridLinesGfx;
    vineGfx;
    sharpLinkGfx;
    plotVisuals = [];
    shearsSprite;
    butterflySprite;
    conclusionBloomSprite;
    bedBounds = { x: 0, y: 0, w: 600, h: 360 };
    isTouchDevice = false;
    constructor() {
      super("GardenScene");
    }
    setAudio(audio) {
      this.audio = audio;
    }
    preload() {
      this.load.image("parchment", "assets/backgrounds/notebook_parchment.png");
      this.load.image("soil", "assets/backgrounds/garden_soil.png");
      this.load.spritesheet("flowers", "assets/sprites/flowers_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("weeds", "assets/sprites/weeds_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("shears", "assets/sprites/shears.png");
      this.load.image("butterfly", "assets/sprites/butterfly.png");
      this.load.image("conclusion_bloom", "assets/sprites/conclusion_bloom.png");
    }
    create() {
      this.isTouchDevice = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)")?.matches || "ontouchstart" in window);
      this.phase = "title";
      this.levelIndex = 0;
      this.score = 0;
      this.levelScore = 0;
      this.streak = 0;
      this.sharpShearsCharge = 0;
      this.sharpShearsArmed = false;
      this.selectedPlotIndex = null;
      this.hoveredPlotIndex = null;
      this.mistakesThisLevel = 0;
      this.chokedCount = 0;
      this.timerChokedTriggered = false;
      this.paused = false;
      this.elapsedSec = 0;
      this.butterflyActive = false;
      this.butterflyTargetIndex = null;
      this.ensureParticleTextures();
      this.bgImage = this.add.image(0, 0, "parchment").setOrigin(0.5).setDepth(0);
      this.bedShadow = this.add.rectangle(0, 0, 100, 100, 3089433, 0.24).setDepth(1);
      this.bedWoodOuter = this.add.rectangle(0, 0, 100, 100, 6109472, 1).setStrokeStyle(3, 3875345, 1).setDepth(2);
      this.bedWoodInner = this.add.rectangle(0, 0, 100, 100, 8015407, 1).setStrokeStyle(2, 10185284, 0.7).setDepth(3);
      this.soilTile = this.add.tileSprite(0, 0, 100, 100, "soil").setDepth(4);
      this.soilTile.setTileScale(0.32, 0.32);
      this.gridLinesGfx = this.add.graphics().setDepth(5);
      this.vineGfx = this.add.graphics().setDepth(14);
      this.sharpLinkGfx = this.add.graphics().setDepth(15);
      this.conclusionBloomSprite = this.add.image(0, 0, "conclusion_bloom").setDepth(18).setVisible(false);
      this.shearsSprite = this.add.image(0, 0, "shears").setOrigin(0.28, 0.28).setDepth(24).setVisible(false);
      this.butterflySprite = this.add.image(-100, -100, "butterfly").setDepth(26).setVisible(false);
      this.loadLevel(0, true);
      this.input.on("pointermove", (pointer) => {
        if (this.phase === "pruning" && !this.isTouchDevice) {
          this.shearsSprite.setVisible(true);
          this.shearsSprite.setPosition(pointer.x + 18, pointer.y + 18);
        }
      });
      const handleResize = () => this.layoutScene();
      this.scale.on("resize", handleResize);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        this.scale.off("resize", handleResize);
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
      });
      loadProgress().then((saved) => {
        this.highScore = saved.highScore;
        this.highestLevelCompleted = saved.highestLevelCompleted;
        this.emitHud();
      });
      this.unsubscribeAutoSave = attachAutoSave(() => ({
        schemaVersion: 1,
        highScore: Math.max(this.highScore, this.score),
        highestLevelCompleted: this.highestLevelCompleted
      }));
      this.layoutScene();
      this.emitHud();
      this.bus.emit("ready");
    }
    ensureParticleTextures() {
      const specs = [
        { key: "petal_gold", color: 16038210, size: 12 },
        { key: "petal_rose", color: 14906984, size: 12 },
        { key: "petal_lav", color: 10386377, size: 12 },
        { key: "leaf_green", color: 6066512, size: 14 },
        { key: "weed_bit", color: 7040061, size: 12 },
        { key: "pollen_spark", color: 16770688, size: 10 }
      ];
      for (const spec of specs) {
        if (this.textures.exists(spec.key)) continue;
        const canvasTex = this.textures.createCanvas(spec.key, spec.size, spec.size);
        if (!canvasTex) continue;
        const ctx = canvasTex.getContext();
        ctx.clearRect(0, 0, spec.size, spec.size);
        const r = spec.size / 2;
        ctx.fillStyle = `#${spec.color.toString(16).padStart(6, "0")}`;
        ctx.beginPath();
        ctx.ellipse(r, r, r * 0.9, r * 0.6, Math.PI * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(47,36,25,0.45)";
        ctx.lineWidth = 1;
        ctx.stroke();
        canvasTex.refresh();
      }
    }
    getCurrentLevel() {
      return LEVELS[Math.min(this.levelIndex, LEVELS.length - 1)];
    }
    getScreen() {
      if (this.phase === "title") return "title";
      if (this.phase === "complete") return "gameover";
      return "playing";
    }
    startNewGame() {
      this.audio?.unlockAndStartBgm();
      this.audio?.play("select");
      this.score = 0;
      this.levelIndex = 0;
      this.sharpShearsCharge = 0;
      this.sharpShearsArmed = false;
      this.loadLevel(0, false);
    }
    loadLevel(index, isTitlePreview) {
      this.levelIndex = import_phaser.default.Math.Clamp(index, 0, LEVELS.length - 1);
      const level = this.getCurrentLevel();
      this.phase = isTitlePreview ? "title" : "pruning";
      this.timeLimit = level.timeLimit;
      this.timeLeft = level.timeLimit;
      this.levelScore = 0;
      this.streak = 0;
      this.mistakesThisLevel = 0;
      this.chokedCount = 0;
      this.timerChokedTriggered = false;
      this.selectedPlotIndex = isTitlePreview ? null : 0;
      this.hoveredPlotIndex = null;
      this.sharpShearsArmed = false;
      this.butterflyActive = false;
      this.butterflyTargetIndex = null;
      this.butterflyCooldown = 8.5;
      this.butterflySprite.setVisible(false);
      this.conclusionBloomSprite.setVisible(false);
      this.vineGfx.clear();
      this.sharpLinkGfx.clear();
      this.activeConclusions = level.conclusions.map((c) => ({ ...c }));
      const shift = level.id * 2 % this.activeConclusions.length;
      this.activeConclusions = [
        ...this.activeConclusions.slice(shift),
        ...this.activeConclusions.slice(0, shift)
      ];
      this.plots = level.plots.map((p, idx) => ({
        index: idx,
        row: Math.floor(idx / level.cols),
        col: idx % level.cols,
        text: p.text,
        isWeed: p.isWeed,
        reason: p.reason,
        pruned: false,
        choked: false,
        butterflyVerified: false,
        flowerVariant: (idx + level.id) % 4,
        weedStage: 0
      }));
      this.rebuildPlotVisuals();
      this.layoutScene();
      this.emitHud();
    }
    rebuildPlotVisuals() {
      for (const v of this.plotVisuals) {
        v.mound.destroy();
        v.selectionRing.destroy();
        v.flowerSprite.destroy();
        v.weedOverlay.destroy();
        v.badgeBg.destroy();
        v.badgeText.destroy();
        v.butterflyBadge.destroy();
        v.hitZone.destroy();
      }
      this.plotVisuals = [];
      for (const plot of this.plots) {
        const mound = this.add.circle(0, 0, 42, 3875860, 0.34).setDepth(6);
        const selectionRing = this.add.circle(0, 0, 50, 16770457, 0).setStrokeStyle(4, 15909198, 0).setDepth(7);
        const flowerSprite = this.add.sprite(0, 0, "flowers", plot.flowerVariant).setDepth(9);
        const weedOverlay = this.add.sprite(0, 0, "weeds", 0).setDepth(10).setVisible(false);
        const badgeBg = this.add.circle(0, 0, 14, 16512486, 0.96).setStrokeStyle(2, 6109472, 1).setDepth(12);
        const badgeText = this.add.text(0, 0, `${plot.index + 1}`, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "13px",
          color: "#2f2419"
        }).setOrigin(0.5).setDepth(13);
        const bCircle = this.add.circle(0, 0, 13, 14872546, 0.98).setStrokeStyle(2, 4880470, 1);
        const bCheck = this.add.text(0, 0, "\u2713", {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "14px",
          color: "#2f5539",
          fontStyle: "bold"
        }).setOrigin(0.5);
        const butterflyBadge = this.add.container(0, 0, [bCircle, bCheck]).setDepth(13).setVisible(false);
        const hitZone = this.add.zone(0, 0, 100, 100).setInteractive({ useHandCursor: true }).setDepth(20);
        hitZone.on("pointerover", () => {
          if (this.phase !== "pruning") return;
          this.hoveredPlotIndex = plot.index;
          if (!this.isTouchDevice) {
            this.selectPlot(plot.index, true);
          }
        });
        hitZone.on("pointerout", () => {
          if (this.hoveredPlotIndex === plot.index) {
            this.hoveredPlotIndex = null;
          }
        });
        hitZone.on("pointerdown", () => {
          if (this.phase !== "pruning") return;
          this.audio?.unlockAndStartBgm();
          const p = this.plots[plot.index];
          if (!p || p.pruned) return;
          if (this.selectedPlotIndex === plot.index) {
            this.snipPlot(plot.index);
          } else {
            this.selectPlot(plot.index, false);
          }
        });
        this.plotVisuals.push({
          index: plot.index,
          x: 0,
          y: 0,
          cellSize: 100,
          mound,
          selectionRing,
          flowerSprite,
          weedOverlay,
          badgeBg,
          badgeText,
          butterflyBadge,
          hitZone,
          swayPhase: plot.index * 1.17,
          baseScale: 0.22
        });
      }
    }
    layoutScene() {
      if (!this.bgImage || !this.scale) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      const isCompact = h < 520 || w < 720;
      const topSafe = this.phase === "title" ? 40 : isCompact ? 116 : 156;
      const bottomSafe = this.phase === "title" ? 40 : this.phase === "concluding" ? isCompact ? 172 : 196 : isCompact ? 112 : 138;
      const sideSafe = isCompact ? 18 : 42;
      const availW = Math.max(240, w - sideSafe * 2);
      const availH = Math.max(140, h - topSafe - bottomSafe);
      const level = this.getCurrentLevel();
      const cellAspect = level.cols / level.rows;
      let bedW = Math.min(availW, 880);
      let bedH = bedW / (cellAspect * 1.15);
      if (bedH > availH) {
        bedH = availH;
        bedW = Math.min(availW, bedH * cellAspect * 1.15);
      }
      const bedX = w / 2;
      const bedY = topSafe + availH / 2;
      this.bedBounds = { x: bedX, y: bedY, w: bedW, h: bedH };
      const framePad = isCompact ? 12 : 18;
      this.bedShadow.setPosition(bedX + 6, bedY + 8).setSize(bedW + framePad * 2, bedH + framePad * 2);
      this.bedWoodOuter.setPosition(bedX, bedY).setSize(bedW + framePad * 2, bedH + framePad * 2);
      this.bedWoodInner.setPosition(bedX, bedY).setSize(bedW + framePad, bedH + framePad);
      this.soilTile.setPosition(bedX, bedY).setSize(bedW, bedH);
      this.gridLinesGfx.clear();
      this.gridLinesGfx.lineStyle(2, 3875860, 0.25);
      const cellW = bedW / level.cols;
      const cellH = bedH / level.rows;
      const left = bedX - bedW / 2;
      const top = bedY - bedH / 2;
      for (let c = 1; c < level.cols; c++) {
        const gx = left + c * cellW;
        this.gridLinesGfx.lineBetween(gx, top + 8, gx, top + bedH - 8);
      }
      for (let r = 1; r < level.rows; r++) {
        const gy = top + r * cellH;
        this.gridLinesGfx.lineBetween(left + 8, gy, left + bedW - 8, gy);
      }
      const cellMin = Math.min(cellW, cellH);
      const spriteDisplaySize = Math.min(cellMin * 0.88, 148);
      const baseScale = spriteDisplaySize / 512;
      for (const v of this.plotVisuals) {
        const plot = this.plots[v.index];
        const cx = left + (plot.col + 0.5) * cellW;
        const cy = top + (plot.row + 0.5) * cellH;
        v.x = cx;
        v.y = cy;
        v.cellSize = cellMin;
        v.baseScale = baseScale;
        v.mound.setPosition(cx, cy + 4).setRadius(spriteDisplaySize * 0.42);
        v.selectionRing.setPosition(cx, cy).setRadius(spriteDisplaySize * 0.48);
        v.flowerSprite.setPosition(cx, cy).setScale(baseScale);
        v.weedOverlay.setPosition(cx, cy).setScale(baseScale * 1.04);
        const badgeOffset = spriteDisplaySize * 0.36;
        v.badgeBg.setPosition(cx - badgeOffset, cy - badgeOffset * 0.78);
        v.badgeText.setPosition(cx - badgeOffset, cy - badgeOffset * 0.78);
        v.butterflyBadge.setPosition(cx + badgeOffset, cy - badgeOffset * 0.78);
        v.hitZone.setPosition(cx, cy).setSize(cellW * 0.92, cellH * 0.92);
      }
      const toolScale = import_phaser.default.Math.Clamp(cellMin / 480, 0.16, 0.28);
      this.shearsSprite.setScale(toolScale);
      this.butterflySprite.setScale(import_phaser.default.Math.Clamp(cellMin / 420, 0.18, 0.3));
      this.conclusionBloomSprite.setPosition(bedX, top + bedH - 4).setScale(import_phaser.default.Math.Clamp(cellMin / 280, 0.24, 0.42));
      this.refreshPlotVisualStates();
    }
    selectPlot(index, silent = false) {
      if (this.phase !== "pruning") return;
      const plot = this.plots[index];
      if (!plot || plot.pruned) return;
      const changed = this.selectedPlotIndex !== index;
      this.selectedPlotIndex = index;
      if (changed && !silent) {
        this.audio?.play("select", { volume: 0.6 });
      }
      this.refreshPlotVisualStates();
      this.emitHud();
    }
    toggleSharpShears() {
      if (this.phase !== "pruning") return;
      if (this.sharpShearsCharge < 2) {
        this.bus.emit("toast", {
          text: "Snip 2 weeds in a row to charge Sharp Shears!",
          tone: "info"
        });
        return;
      }
      this.audio?.play("select");
      this.sharpShearsArmed = !this.sharpShearsArmed;
      this.refreshPlotVisualStates();
      this.emitHud();
    }
    findTwinWeedTarget(primaryIndex) {
      const primary = this.plots[primaryIndex];
      if (!primary || !primary.isWeed) return null;
      let bestAdjacent = null;
      let bestDist = Infinity;
      for (const p of this.plots) {
        if (p.index === primaryIndex || p.pruned || !p.isWeed) continue;
        const dr = Math.abs(p.row - primary.row);
        const dc = Math.abs(p.col - primary.col);
        const dist = dr + dc;
        if (dr <= 1 && dc <= 1 && dist < bestDist) {
          bestDist = dist;
          bestAdjacent = p.index;
        }
      }
      if (bestAdjacent !== null) return bestAdjacent;
      const anyWeed = this.plots.find((p) => p.index !== primaryIndex && !p.pruned && p.isWeed);
      return anyWeed ? anyWeed.index : null;
    }
    snipSelected() {
      if (this.selectedPlotIndex === null) return;
      this.snipPlot(this.selectedPlotIndex);
    }
    snipPlot(index) {
      if (this.phase !== "pruning") return;
      const plot = this.plots[index];
      if (!plot || plot.pruned) return;
      const visual = this.plotVisuals[index];
      this.animateShearsSnip(visual.x, visual.y);
      if (plot.isWeed) {
        const targets = [index];
        let usedSharp = false;
        if (this.sharpShearsArmed && this.sharpShearsCharge >= 2) {
          const twin = this.findTwinWeedTarget(index);
          if (twin !== null) {
            targets.push(twin);
            usedSharp = true;
          }
          this.sharpShearsArmed = false;
          this.sharpShearsCharge = 0;
        }
        for (const tIdx of targets) {
          const tp = this.plots[tIdx];
          const tv = this.plotVisuals[tIdx];
          tp.pruned = true;
          this.spawnSnipBurst(tv.x, tv.y, true);
          this.tweens.add({
            targets: [tv.flowerSprite, tv.weedOverlay],
            scaleX: 0,
            scaleY: 0,
            angle: 28,
            duration: 240,
            ease: "Back.easeIn",
            onComplete: () => {
              tv.flowerSprite.setVisible(false);
              tv.weedOverlay.setVisible(false);
            }
          });
        }
        this.streak += targets.length;
        if (!usedSharp) {
          this.sharpShearsCharge = Math.min(2, this.sharpShearsCharge + targets.length);
        }
        const points = (120 + Math.min(this.streak, 4) * 20) * targets.length;
        this.score += points;
        this.levelScore += points;
        this.audio?.play(usedSharp ? "sharp_snip" : "snip");
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate(usedSharp ? [16, 30, 18] : 14);
        }
        this.bus.emit("toast", {
          text: usedSharp ? `Twin-Snip! Cleared 2 off-topic weeds (+${points})` : `Clean snip! ${plot.reason} (+${points})`,
          tone: "good"
        });
        const nextUnpruned = this.plots.find((p) => !p.pruned);
        this.selectedPlotIndex = nextUnpruned ? nextUnpruned.index : null;
        const weedsLeft = this.plots.filter((p) => p.isWeed && !p.pruned).length;
        if (weedsLeft === 0) {
          this.enterConcludingPhase();
        } else {
          this.refreshPlotVisualStates();
          this.emitHud();
        }
      } else {
        this.mistakesThisLevel += 1;
        this.streak = 0;
        this.sharpShearsArmed = false;
        this.score = Math.max(0, this.score - 40);
        this.levelScore = Math.max(0, this.levelScore - 40);
        this.timeLeft = Math.max(0, this.timeLeft - 4);
        this.audio?.play("error");
        this.tweens.add({
          targets: visual.flowerSprite,
          x: visual.x + 8,
          duration: 55,
          yoyo: true,
          repeat: 3,
          onComplete: () => visual.flowerSprite.setX(visual.x)
        });
        visual.flowerSprite.setTint(16751244).setTintMode(import_phaser.default.TintModes.MULTIPLY);
        this.time.delayedCall(260, () => {
          if (visual.flowerSprite.active) {
            visual.flowerSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          }
        });
        this.bus.emit("toast", {
          text: `Keep that bloom! ${plot.reason} (-4s)`,
          tone: "warn"
        });
        this.emitHud();
      }
    }
    enterConcludingPhase() {
      this.phase = "concluding";
      this.sharpShearsArmed = false;
      this.selectedPlotIndex = null;
      this.shearsSprite.setVisible(false);
      this.vineGfx.clear();
      this.sharpLinkGfx.clear();
      for (const v of this.plotVisuals) {
        const p = this.plots[v.index];
        if (!p.pruned) {
          this.tweens.add({
            targets: v.flowerSprite,
            scaleX: v.baseScale * 1.12,
            scaleY: v.baseScale * 1.12,
            duration: 240,
            yoyo: true,
            ease: "Sine.easeOut"
          });
        }
      }
      this.bus.emit("toast", {
        text: "All weeds pruned! Now plant the concluding sentence.",
        tone: "good"
      });
      this.layoutScene();
      this.emitHud();
    }
    chooseConclusion(choiceIndex) {
      if (this.phase !== "concluding") return;
      const choice = this.activeConclusions[choiceIndex];
      if (!choice) return;
      if (choice.isCorrect) {
        this.audio?.play("plant");
        const timeBonus = Math.round(this.timeLeft * 5);
        const conclusionBonus = 200;
        const totalGain = conclusionBonus + timeBonus;
        this.score += totalGain;
        this.levelScore += totalGain;
        this.highScore = Math.max(this.highScore, this.score);
        this.highestLevelCompleted = Math.max(this.highestLevelCompleted, this.levelIndex + 1);
        saveProgress({
          schemaVersion: 1,
          highScore: this.highScore,
          highestLevelCompleted: this.highestLevelCompleted
        });
        const targetScale = this.conclusionBloomSprite.scaleX;
        this.conclusionBloomSprite.setVisible(true).setScale(0.02);
        this.tweens.add({
          targets: this.conclusionBloomSprite,
          scaleX: targetScale,
          scaleY: targetScale,
          duration: 420,
          ease: "Back.easeOut"
        });
        this.spawnSnipBurst(this.conclusionBloomSprite.x, this.conclusionBloomSprite.y, false);
        this.bus.emit("toast", {
          text: choice.feedback,
          tone: "good"
        });
        this.phase = this.levelIndex >= LEVELS.length - 1 ? "complete" : "summary";
        this.audio?.play("complete");
        const level = this.getCurrentLevel();
        const stars = this.mistakesThisLevel === 0 && this.chokedCount === 0 ? 3 : this.mistakesThisLevel <= 2 && this.chokedCount <= 1 ? 2 : 1;
        const summary = {
          levelTitle: level.title,
          isFinalLevel: this.levelIndex >= LEVELS.length - 1,
          stars,
          levelScore: this.levelScore,
          totalScore: this.score,
          highScore: this.highScore,
          timeBonus,
          mistakes: this.mistakesThisLevel,
          chokedCount: this.chokedCount,
          topicSentence: level.topicSentence,
          keptSentences: this.plots.filter((p) => !p.isWeed).map((p) => p.text),
          conclusionSentence: choice.text
        };
        this.emitHud();
        this.time.delayedCall(520, () => {
          this.bus.emit("summary", summary);
        });
      } else {
        this.mistakesThisLevel += 1;
        this.score = Math.max(0, this.score - 25);
        this.levelScore = Math.max(0, this.levelScore - 25);
        this.audio?.play("error");
        this.bus.emit("conclusionWrong", { index: choiceIndex, feedback: choice.feedback });
        this.bus.emit("toast", {
          text: choice.feedback,
          tone: "warn"
        });
        this.emitHud();
      }
    }
    nextLevel() {
      this.audio?.play("select");
      if (this.levelIndex < LEVELS.length - 1) {
        this.loadLevel(this.levelIndex + 1, false);
      } else {
        this.startNewGame();
      }
    }
    animateShearsSnip(x, y) {
      this.shearsSprite.setVisible(true).setPosition(x + 14, y + 14).setAngle(0);
      this.tweens.killTweensOf(this.shearsSprite);
      this.tweens.add({
        targets: this.shearsSprite,
        angle: -28,
        scaleX: this.shearsSprite.scaleX * 0.88,
        scaleY: this.shearsSprite.scaleY * 0.88,
        duration: 90,
        yoyo: true,
        ease: "Quad.easeOut"
      });
    }
    spawnSnipBurst(x, y, isWeed) {
      const keys = isWeed ? ["weed_bit", "leaf_green", "petal_gold"] : ["petal_gold", "petal_rose", "petal_lav", "pollen_spark"];
      for (let i = 0; i < 14; i++) {
        const key = keys[i % keys.length];
        const p = this.add.image(x, y, key).setDepth(22);
        const angle = Math.PI * 2 * i / 14 + import_phaser.default.Math.FloatBetween(-0.25, 0.25);
        const dist = import_phaser.default.Math.FloatBetween(36, 78);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist - 10,
          angle: import_phaser.default.Math.FloatBetween(-180, 180),
          alpha: 0,
          scale: 0.3,
          duration: import_phaser.default.Math.Between(360, 560),
          ease: "Cubic.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    refreshPlotVisualStates() {
      this.sharpLinkGfx.clear();
      const ratio = this.timeLimit > 0 ? this.timeLeft / this.timeLimit : 0;
      let twinIndex = null;
      if (this.sharpShearsArmed && this.selectedPlotIndex !== null) {
        const sel = this.plots[this.selectedPlotIndex];
        if (sel && sel.isWeed && !sel.pruned) {
          twinIndex = this.findTwinWeedTarget(this.selectedPlotIndex);
        }
      }
      for (const v of this.plotVisuals) {
        const plot = this.plots[v.index];
        if (!plot) continue;
        if (plot.pruned) {
          v.flowerSprite.setVisible(false);
          v.weedOverlay.setVisible(false);
          v.selectionRing.setStrokeStyle(4, 15909198, 0).setFillStyle(16770457, 0);
          v.badgeBg.setAlpha(0.35);
          v.badgeText.setAlpha(0.35);
          v.butterflyBadge.setVisible(false);
          continue;
        }
        v.badgeBg.setAlpha(1);
        v.badgeText.setAlpha(1);
        v.butterflyBadge.setVisible(plot.butterflyVerified);
        const isSelected = this.selectedPlotIndex === plot.index;
        const isTwin = twinIndex === plot.index;
        if (isSelected) {
          v.selectionRing.setFillStyle(16770457, 0.24).setStrokeStyle(4, this.sharpShearsArmed ? 4880470 : 15247397, 1);
        } else if (isTwin) {
          v.selectionRing.setFillStyle(10215592, 0.2).setStrokeStyle(3, 4880470, 0.9);
        } else {
          v.selectionRing.setFillStyle(16770457, 0).setStrokeStyle(4, 15909198, 0);
        }
        if (plot.isWeed) {
          if (this.timerChokedTriggered || ratio <= 0) {
            plot.weedStage = 2;
            v.flowerSprite.setVisible(false);
            v.weedOverlay.setVisible(true).setFrame(2);
          } else if (ratio <= 0.32) {
            plot.weedStage = 1;
            v.flowerSprite.setVisible(false);
            v.weedOverlay.setVisible(true).setFrame(1);
          } else if (ratio <= 0.65) {
            plot.weedStage = 0;
            v.flowerSprite.setVisible(true).setAlpha(0.72);
            v.weedOverlay.setVisible(true).setFrame(0).setAlpha(0.88);
          } else {
            plot.weedStage = 0;
            v.flowerSprite.setVisible(true).setAlpha(1);
            v.weedOverlay.setVisible(false);
          }
        } else {
          v.flowerSprite.setVisible(true).setAlpha(plot.choked ? 0.65 : 1);
          v.weedOverlay.setVisible(false);
          if (plot.choked) {
            v.flowerSprite.setTint(11904655).setTintMode(import_phaser.default.TintModes.MULTIPLY);
          } else {
            v.flowerSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          }
        }
      }
      if (twinIndex !== null && this.selectedPlotIndex !== null) {
        const a = this.plotVisuals[this.selectedPlotIndex];
        const b = this.plotVisuals[twinIndex];
        this.sharpLinkGfx.lineStyle(4, 4880470, 0.85);
        this.sharpLinkGfx.lineBetween(a.x, a.y, b.x, b.y);
      }
    }
    triggerWeedChoke() {
      this.timerChokedTriggered = true;
      this.audio?.play("choke");
      this.vineGfx.clear();
      const unprunedWeeds = this.plots.filter((p) => p.isWeed && !p.pruned);
      let newlyChoked = 0;
      this.vineGfx.lineStyle(5, 4930348, 0.82);
      for (const w of unprunedWeeds) {
        const wv = this.plotVisuals[w.index];
        const neighbor = this.plots.find(
          (p) => !p.isWeed && !p.pruned && !p.choked && Math.abs(p.row - w.row) <= 1 && Math.abs(p.col - w.col) <= 1
        );
        if (neighbor) {
          neighbor.choked = true;
          newlyChoked += 1;
          const nv = this.plotVisuals[neighbor.index];
          this.vineGfx.lineBetween(wv.x, wv.y, nv.x, nv.y);
        }
      }
      this.chokedCount += Math.max(1, newlyChoked);
      const penalty = this.chokedCount * 60;
      this.score = Math.max(0, this.score - penalty);
      this.levelScore = Math.max(0, this.levelScore - penalty);
      this.bus.emit("toast", {
        text: `Time's up! Overgrown weeds choked nearby blooms (-${penalty}). Finish pruning to save the bed!`,
        tone: "warn"
      });
      this.refreshPlotVisualStates();
      this.emitHud();
    }
    spawnHelperButterfly() {
      const candidates = this.plots.filter(
        (p) => !p.isWeed && !p.pruned && !p.butterflyVerified
      );
      if (candidates.length === 0) return;
      const target = candidates[Math.floor(Math.random() * candidates.length)];
      this.butterflyTargetIndex = target.index;
      this.butterflyActive = true;
      this.butterflyT = 0;
      this.butterflyLandedTimer = 0;
      const fromLeft = Math.random() < 0.5;
      this.butterflyStartPos = {
        x: fromLeft ? -40 : this.scale.width + 40,
        y: import_phaser.default.Math.FloatBetween(this.scale.height * 0.2, this.scale.height * 0.6)
      };
      this.butterflySprite.setPosition(this.butterflyStartPos.x, this.butterflyStartPos.y).setVisible(true);
    }
    stepSimulation(dt) {
      if (this.paused) return;
      this.elapsedSec += dt;
      for (const v of this.plotVisuals) {
        const plot = this.plots[v.index];
        if (!plot || plot.pruned) continue;
        const sway = Math.sin(this.elapsedSec * 2.1 + v.swayPhase) * 2.8;
        v.flowerSprite.setAngle(sway);
        if (v.weedOverlay.visible) {
          v.weedOverlay.setAngle(-sway * 1.15);
        }
      }
      if (this.phase === "pruning") {
        const prevStageKey = this.timeLeft / Math.max(1, this.timeLimit);
        if (this.timeLeft > 0) {
          this.timeLeft = Math.max(0, this.timeLeft - dt);
          if (this.timeLeft === 0 && !this.timerChokedTriggered) {
            this.triggerWeedChoke();
          } else {
            const nextStageKey = this.timeLeft / Math.max(1, this.timeLimit);
            if (prevStageKey > 0.65 && nextStageKey <= 0.65 || prevStageKey > 0.32 && nextStageKey <= 0.32) {
              this.refreshPlotVisualStates();
            }
          }
        }
        if (!this.butterflyActive) {
          this.butterflyCooldown -= dt;
          if (this.butterflyCooldown <= 0) {
            this.spawnHelperButterfly();
            this.butterflyCooldown = 13;
          }
        } else if (this.butterflyTargetIndex !== null) {
          const tv = this.plotVisuals[this.butterflyTargetIndex];
          const tp = this.plots[this.butterflyTargetIndex];
          if (!tv || !tp || tp.pruned) {
            this.butterflyActive = false;
            this.butterflySprite.setVisible(false);
          } else if (this.butterflyT < 1) {
            this.butterflyT = Math.min(1, this.butterflyT + dt * 0.55);
            const ease = 1 - Math.pow(1 - this.butterflyT, 3);
            const bx = import_phaser.default.Math.Linear(this.butterflyStartPos.x, tv.x, ease);
            const by = import_phaser.default.Math.Linear(this.butterflyStartPos.y, tv.y - 12, ease) - Math.sin(this.butterflyT * Math.PI) * 48;
            this.butterflySprite.setPosition(bx, by);
            const flap = 0.8 + Math.sin(this.elapsedSec * 18) * 0.22;
            const baseSc = import_phaser.default.Math.Clamp(tv.cellSize / 420, 0.18, 0.3);
            this.butterflySprite.setScale(baseSc * flap, baseSc);
            if (this.butterflyT >= 1 && !tp.butterflyVerified) {
              tp.butterflyVerified = true;
              this.audio?.play("butterfly", { volume: 0.7 });
              this.spawnSnipBurst(tv.x, tv.y, false);
              this.refreshPlotVisualStates();
              this.bus.emit("toast", {
                text: `\u{1F98B} A helper butterfly highlighted Plot ${tp.index + 1} as on-topic!`,
                tone: "info"
              });
              this.emitHud();
            }
          } else {
            this.butterflyLandedTimer += dt;
            const flap = 0.88 + Math.sin(this.elapsedSec * 8) * 0.12;
            const baseSc = import_phaser.default.Math.Clamp(tv.cellSize / 420, 0.18, 0.3);
            this.butterflySprite.setScale(baseSc * flap, baseSc);
            if (this.butterflyLandedTimer > 2.6) {
              this.butterflySprite.y -= dt * 130;
              this.butterflySprite.x += dt * 45;
              if (this.butterflySprite.y < -50) {
                this.butterflyActive = false;
                this.butterflySprite.setVisible(false);
              }
            }
          }
        }
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
      if (this.phase === "pruning" && Math.floor(this.elapsedSec * 4) !== Math.floor((this.elapsedSec - dt) * 4)) {
        this.emitHud();
      }
    }
    setPaused(p) {
      this.paused = p;
    }
    getHudSnapshot() {
      const level = this.getCurrentLevel();
      const weedsRemaining = this.plots.filter((p) => p.isWeed && !p.pruned).length;
      const totalWeeds = this.plots.filter((p) => p.isWeed).length;
      const selectedPlot = this.selectedPlotIndex !== null ? this.plots[this.selectedPlotIndex] ?? null : null;
      return {
        phase: this.phase,
        levelIndex: this.levelIndex,
        totalLevels: LEVELS.length,
        levelTitle: level.title,
        gradeTag: level.gradeTag,
        topicSentence: level.topicSentence,
        score: this.score,
        highScore: Math.max(this.highScore, this.score),
        timeLeft: this.timeLeft,
        timeLimit: this.timeLimit,
        weedsRemaining,
        totalWeeds,
        streak: this.streak,
        sharpShearsCharge: this.sharpShearsCharge,
        sharpShearsArmed: this.sharpShearsArmed,
        selectedPlotIndex: this.selectedPlotIndex,
        selectedPlot,
        conclusions: this.activeConclusions,
        chokedCount: this.chokedCount,
        mistakesThisLevel: this.mistakesThisLevel,
        muted: this.audio?.isMuted() ?? false
      };
    }
    emitHud() {
      this.bus.emit("hud", this.getHudSnapshot());
    }
  };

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
  var SFX_TRACKS = {
    bgm: "assets/audio/garden_bgm.mp3",
    snip: "assets/audio/snip.wav",
    sharp_snip: "assets/audio/sharp_snip.wav",
    error: "assets/audio/error.wav",
    select: "assets/audio/select.wav",
    butterfly: "assets/audio/butterfly.wav",
    plant: "assets/audio/plant.wav",
    complete: "assets/audio/complete.wav",
    choke: "assets/audio/choke.wav"
  };
  var GardenAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "prose_pruning_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load(SFX_TRACKS);
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(key, opts) {
      if (key === "bgm") return;
      this.audio.unlock();
      this.audio.playSfx(key, {
        volume: opts?.volume ?? 0.85,
        jitter: opts?.jitter ?? 0.06
      });
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/ui/OverlayUI.ts
  var OverlayUI = class {
    scene;
    audio;
    hudTop = document.getElementById("hud-top");
    bottomDock = document.getElementById("bottom-dock");
    titleModal = document.getElementById("title-modal");
    summaryModal = document.getElementById("summary-modal");
    hudLevel = document.getElementById("hud-level");
    hudWeeds = document.getElementById("hud-weeds");
    hudScore = document.getElementById("hud-score");
    hudTimer = document.getElementById("hud-timer");
    btnSharpShears = document.getElementById("btn-sharp-shears");
    btnMute = document.getElementById("btn-mute");
    signpostLabel = document.getElementById("signpost-label");
    topicText = document.getElementById("topic-text");
    feedbackToast = document.getElementById("feedback-toast");
    inspectorRibbon = document.getElementById("inspector-ribbon");
    inspectorPlotBadge = document.getElementById("inspector-plot-badge");
    inspectorStatus = document.getElementById("inspector-status");
    inspectorButterflyTag = document.getElementById("inspector-butterfly-tag");
    inspectorSentence = document.getElementById("inspector-sentence");
    inspectorHint = document.getElementById("inspector-hint");
    btnSnip = document.getElementById("btn-snip");
    conclusionTray = document.getElementById("conclusion-tray");
    conclusionOptions = document.getElementById("conclusion-options");
    btnStart = document.getElementById("btn-start");
    titleBestScore = document.getElementById("title-best-score");
    summaryEyebrow = document.getElementById("summary-eyebrow");
    summaryTitle = document.getElementById("summary-title");
    summaryStars = document.getElementById("summary-stars");
    summaryStats = document.getElementById("summary-stats");
    summaryParagraph = document.getElementById("summary-paragraph");
    btnNextLevel = document.getElementById("btn-next-level");
    btnReplayAll = document.getElementById("btn-replay-all");
    toastTimer = null;
    renderedConclusionKey = "";
    isCoarsePointer = false;
    constructor(scene, audio) {
      this.scene = scene;
      this.audio = audio;
      this.isCoarsePointer = Boolean(window.matchMedia?.("(pointer: coarse)")?.matches);
      this.bindControls();
      this.bindEvents();
    }
    bindControls() {
      this.btnStart.addEventListener("click", () => {
        this.summaryModal.classList.add("hidden");
        this.titleModal.classList.add("hidden");
        this.scene.startNewGame();
      });
      this.btnSnip.addEventListener("click", () => {
        this.scene.snipSelected();
      });
      this.btnSharpShears.addEventListener("click", () => {
        this.scene.toggleSharpShears();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.scene.emitHud();
      });
      this.btnNextLevel.addEventListener("click", () => {
        this.summaryModal.classList.add("hidden");
        this.scene.nextLevel();
      });
      this.btnReplayAll.addEventListener("click", () => {
        this.summaryModal.classList.add("hidden");
        this.scene.startNewGame();
      });
      window.addEventListener("keydown", (e) => {
        if (this.scene.phase === "title") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.titleModal.classList.add("hidden");
            this.scene.startNewGame();
          }
          return;
        }
        if (e.key === "m" || e.key === "M") {
          this.audio.toggleMute();
          this.scene.emitHud();
          return;
        }
        if (this.scene.phase === "pruning") {
          const num = Number(e.key);
          if (num >= 1 && num <= 9) {
            this.scene.selectPlot(num - 1);
          } else if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            this.scene.snipSelected();
          } else if (e.key === "s" || e.key === "S") {
            this.scene.toggleSharpShears();
          }
        }
      });
    }
    bindEvents() {
      this.scene.bus.on("hud", (snap) => this.renderHud(snap));
      this.scene.bus.on("toast", (payload) => {
        this.showToast(payload.text, payload.tone);
      });
      this.scene.bus.on("conclusionWrong", (payload) => {
        const btn = this.conclusionOptions.children[payload.index];
        if (btn) {
          btn.classList.remove("wrong");
          void btn.offsetWidth;
          btn.classList.add("wrong");
        }
      });
      this.scene.bus.on("summary", (data) => this.renderSummary(data));
    }
    renderHud(snap) {
      const isTitle = snap.phase === "title";
      this.titleModal.classList.toggle("hidden", !isTitle);
      this.hudTop.classList.toggle("hidden", isTitle);
      this.bottomDock.classList.toggle("hidden", isTitle || snap.phase === "summary" || snap.phase === "complete");
      if (isTitle) {
        this.titleBestScore.textContent = snap.highScore > 0 ? `Best Unity Score: ${snap.highScore}` : "";
        return;
      }
      this.hudLevel.innerHTML = `Bed <strong>${snap.levelIndex + 1} / ${snap.totalLevels}</strong>`;
      this.hudWeeds.innerHTML = `Weeds Left: <strong>${snap.weedsRemaining}</strong>`;
      this.hudScore.innerHTML = `Unity: <strong>${snap.score}</strong>`;
      const secs = Math.ceil(snap.timeLeft);
      this.hudTimer.innerHTML = `\u23F1 <strong>${secs}s</strong>`;
      this.hudTimer.classList.toggle("timer-warn", secs <= 25 && secs > 10);
      this.hudTimer.classList.toggle("timer-danger", secs <= 10);
      const ready = snap.sharpShearsCharge >= 2;
      this.btnSharpShears.classList.toggle("ready", ready && !snap.sharpShearsArmed);
      this.btnSharpShears.classList.toggle("armed", snap.sharpShearsArmed);
      if (snap.sharpShearsArmed) {
        this.btnSharpShears.textContent = "\u2702 Sharp Shears: ARMED";
      } else if (ready) {
        this.btnSharpShears.textContent = "\u2702 Sharp Shears READY!";
      } else {
        this.btnSharpShears.textContent = `\u2702 Sharp Shears (${snap.sharpShearsCharge}/2)`;
      }
      this.btnMute.textContent = snap.muted ? "\u{1F507}" : "\u{1F50A}";
      this.signpostLabel.textContent = `Topic Sentence \xB7 ${snap.gradeTag} \xB7 ${snap.levelTitle}`;
      this.topicText.textContent = `\u201C${snap.topicSentence}\u201D`;
      const isPruning = snap.phase === "pruning";
      const isConcluding = snap.phase === "concluding";
      this.inspectorRibbon.classList.toggle("hidden", !isPruning);
      this.conclusionTray.classList.toggle("hidden", !isConcluding);
      if (isPruning) {
        if (snap.selectedPlot && !snap.selectedPlot.pruned) {
          this.inspectorPlotBadge.textContent = `Plot ${snap.selectedPlot.index + 1}`;
          this.inspectorSentence.textContent = `\u201C${snap.selectedPlot.text}\u201D`;
          this.inspectorStatus.textContent = snap.selectedPlot.choked ? "Choked by nearby weeds!" : "Compare this sentence against the topic signpost.";
          this.inspectorButterflyTag.classList.toggle("hidden", !snap.selectedPlot.butterflyVerified);
          this.btnSnip.disabled = false;
          this.btnSnip.classList.toggle("sharp-mode", snap.sharpShearsArmed);
          this.btnSnip.textContent = snap.sharpShearsArmed ? "\u2702 Twin-Snip (2)" : "\u2702 Snip Weed";
          this.inspectorHint.textContent = this.isCoarsePointer ? "Tap the selected plot again or press Snip Weed if it is off-topic." : "Click the plot again, press Space, or click Snip Weed if it drifts off-topic.";
        } else {
          this.inspectorPlotBadge.textContent = "Garden Bed";
          this.inspectorSentence.textContent = "Select any blooming plot to inspect its sentence ribbon.";
          this.inspectorStatus.textContent = "";
          this.inspectorButterflyTag.classList.add("hidden");
          this.btnSnip.disabled = true;
          this.btnSnip.textContent = "\u2702 Snip Weed";
        }
      } else if (isConcluding) {
        const key = `${snap.levelIndex}:${snap.conclusions.map((c) => c.text).join("|")}`;
        if (this.renderedConclusionKey !== key) {
          this.renderedConclusionKey = key;
          this.conclusionOptions.innerHTML = "";
          snap.conclusions.forEach((choice, idx) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "conclusion-card";
            btn.textContent = `\u{1F331} \u201C${choice.text}\u201D`;
            btn.addEventListener("click", () => this.scene.chooseConclusion(idx));
            this.conclusionOptions.appendChild(btn);
          });
        }
      }
    }
    renderSummary(data) {
      this.summaryModal.classList.remove("hidden");
      this.summaryEyebrow.textContent = data.isFinalLevel ? "Master Editorial Gardener!" : "Paragraph Unified!";
      this.summaryTitle.textContent = data.isFinalLevel ? "All Garden Beds Blooming!" : `${data.levelTitle} Complete`;
      this.summaryStars.textContent = "\u2605".repeat(data.stars) + "\u2606".repeat(3 - data.stars);
      this.summaryStats.innerHTML = `
      <div class="stat-chip">Bed Score: <strong>+${data.levelScore}</strong></div>
      <div class="stat-chip">Time Bonus: <strong>+${data.timeBonus}</strong></div>
      <div class="stat-chip">Total Unity: <strong>${data.totalScore}</strong></div>
      <div class="stat-chip">Best: <strong>${data.highScore}</strong></div>
    `;
      const bodySentences = data.keptSentences.join(" ");
      this.summaryParagraph.innerHTML = `
      <span class="hl-topic">${data.topicSentence}</span>
      ${bodySentences}
      <span class="hl-conclusion">${data.conclusionSentence}</span>
    `;
      if (data.isFinalLevel) {
        this.btnNextLevel.textContent = "\u{1F331} Play From Bed 1";
        this.btnReplayAll.classList.add("hidden");
      } else {
        this.btnNextLevel.textContent = "Next Garden Bed \u2192";
        this.btnReplayAll.classList.add("hidden");
      }
    }
    showToast(text, tone) {
      this.feedbackToast.textContent = text;
      this.feedbackToast.className = `show ${tone}`;
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.feedbackToast.classList.remove("show");
      }, 3e3);
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const audio = new GardenAudio();
    void audio.preload();
    const gardenScene = new GardenScene();
    gardenScene.setAudio(audio);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#efe4ca",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [gardenScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    new OverlayUI(gardenScene, audio);
    window.game = {
      get state() {
        const snap = gardenScene.getHudSnapshot();
        return {
          screen: gardenScene.getScreen(),
          phase: snap.phase,
          score: snap.score,
          lives: Math.max(0, 3 - snap.mistakesThisLevel),
          level: snap.levelIndex + 1,
          weedsRemaining: snap.weedsRemaining,
          timeLeft: Math.round(snap.timeLeft * 10) / 10,
          selectedPlotIndex: snap.selectedPlotIndex,
          sharpShearsArmed: snap.sharpShearsArmed,
          player: { x: Math.round(gardenScene.scale.width / 2), y: Math.round(gardenScene.scale.height / 2) }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds * 30));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          gardenScene.stepSimulation(dt);
        }
        gardenScene.emitHud();
      },
      pause() {
        gardenScene.setPaused(true);
      },
      resume() {
        gardenScene.setPaused(false);
      },
      startGame() {
        gardenScene.startNewGame();
      },
      selectPlot(index) {
        gardenScene.selectPlot(index);
      },
      snipSelected() {
        gardenScene.snipSelected();
      },
      chooseConclusion(index) {
        gardenScene.chooseConclusion(index);
      },
      nextLevel() {
        gardenScene.nextLevel();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLURiNkE5eS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL0dhcmRlblNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2RhdGEvbGV2ZWxzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3VpL092ZXJsYXlVSS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgR2FyZGVuU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HYXJkZW5TY2VuZSc7XG5pbXBvcnQgeyBHYXJkZW5BdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgT3ZlcmxheVVJIH0gZnJvbSAnLi91aS9PdmVybGF5VUknO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAoazogc3RyaW5nKSA9PiBhbnkgfSB9KVxuICAgID8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBHYXJkZW5BdWRpbygpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBjb25zdCBnYXJkZW5TY2VuZSA9IG5ldyBHYXJkZW5TY2VuZSgpO1xuICBnYXJkZW5TY2VuZS5zZXRBdWRpbyhhdWRpbyk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyNlZmU0Y2EnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdCxcbiAgICB9LFxuICAgIHNjZW5lOiBbZ2FyZGVuU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgbmV3IE92ZXJsYXlVSShnYXJkZW5TY2VuZSwgYXVkaW8pO1xuXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIGNvbnN0IHNuYXAgPSBnYXJkZW5TY2VuZS5nZXRIdWRTbmFwc2hvdCgpO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2NyZWVuOiBnYXJkZW5TY2VuZS5nZXRTY3JlZW4oKSxcbiAgICAgICAgcGhhc2U6IHNuYXAucGhhc2UsXG4gICAgICAgIHNjb3JlOiBzbmFwLnNjb3JlLFxuICAgICAgICBsaXZlczogTWF0aC5tYXgoMCwgMyAtIHNuYXAubWlzdGFrZXNUaGlzTGV2ZWwpLFxuICAgICAgICBsZXZlbDogc25hcC5sZXZlbEluZGV4ICsgMSxcbiAgICAgICAgd2VlZHNSZW1haW5pbmc6IHNuYXAud2VlZHNSZW1haW5pbmcsXG4gICAgICAgIHRpbWVMZWZ0OiBNYXRoLnJvdW5kKHNuYXAudGltZUxlZnQgKiAxMCkgLyAxMCxcbiAgICAgICAgc2VsZWN0ZWRQbG90SW5kZXg6IHNuYXAuc2VsZWN0ZWRQbG90SW5kZXgsXG4gICAgICAgIHNoYXJwU2hlYXJzQXJtZWQ6IHNuYXAuc2hhcnBTaGVhcnNBcm1lZCxcbiAgICAgICAgcGxheWVyOiB7IHg6IE1hdGgucm91bmQoZ2FyZGVuU2NlbmUuc2NhbGUud2lkdGggLyAyKSwgeTogTWF0aC5yb3VuZChnYXJkZW5TY2VuZS5zY2FsZS5oZWlnaHQgLyAyKSB9LFxuICAgICAgfTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgKiAzMCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgZ2FyZGVuU2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgICAgZ2FyZGVuU2NlbmUuZW1pdEh1ZCgpO1xuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBnYXJkZW5TY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYXJkZW5TY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgZ2FyZGVuU2NlbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgfSxcbiAgICBzZWxlY3RQbG90KGluZGV4OiBudW1iZXIpIHtcbiAgICAgIGdhcmRlblNjZW5lLnNlbGVjdFBsb3QoaW5kZXgpO1xuICAgIH0sXG4gICAgc25pcFNlbGVjdGVkKCkge1xuICAgICAgZ2FyZGVuU2NlbmUuc25pcFNlbGVjdGVkKCk7XG4gICAgfSxcbiAgICBjaG9vc2VDb25jbHVzaW9uKGluZGV4OiBudW1iZXIpIHtcbiAgICAgIGdhcmRlblNjZW5lLmNob29zZUNvbmNsdXNpb24oaW5kZXgpO1xuICAgIH0sXG4gICAgbmV4dExldmVsKCkge1xuICAgICAgZ2FyZGVuU2NlbmUubmV4dExldmVsKCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4uL2RhdGEvbGV2ZWxzJztcbmltcG9ydCB0eXBlIHsgR2FyZGVuQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkUHJvZ3Jlc3MsIHNhdmVQcm9ncmVzcywgYXR0YWNoQXV0b1NhdmUgfSBmcm9tICcuLi9zdG9yYWdlJztcbmltcG9ydCB0eXBlIHtcbiAgQ29uY2x1c2lvbkNob2ljZSxcbiAgR2FtZVNjcmVlbixcbiAgSHVkU25hcHNob3QsXG4gIExldmVsRGF0YSxcbiAgTGV2ZWxTdW1tYXJ5RGF0YSxcbiAgUGxheVBoYXNlLFxuICBQbG90UnVudGltZVN0YXRlLFxuICBTYXZlRGF0YSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgUGxvdFZpc3VhbCB7XG4gIGluZGV4OiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBjZWxsU2l6ZTogbnVtYmVyO1xuICBtb3VuZDogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgc2VsZWN0aW9uUmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgZmxvd2VyU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICB3ZWVkT3ZlcmxheTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgYmFkZ2VCZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgYmFkZ2VUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgYnV0dGVyZmx5QmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBzd2F5UGhhc2U6IG51bWJlcjtcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBHYXJkZW5TY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyByZWFkb25seSBidXMgPSBuZXcgRXZlbnRFbWl0dGVyKCk7XG4gIHByaXZhdGUgYXVkaW8hOiBHYXJkZW5BdWRpbztcblxuICAvLyBHYW1lIHN0YXRlXG4gIHB1YmxpYyBwaGFzZTogUGxheVBoYXNlID0gJ3RpdGxlJztcbiAgcHVibGljIGxldmVsSW5kZXggPSAwO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgaGlnaFNjb3JlID0gMDtcbiAgcHVibGljIGhpZ2hlc3RMZXZlbENvbXBsZXRlZCA9IDA7XG4gIHB1YmxpYyBsZXZlbFNjb3JlID0gMDtcbiAgcHVibGljIHRpbWVMZWZ0ID0gNzU7XG4gIHB1YmxpYyB0aW1lTGltaXQgPSA3NTtcbiAgcHVibGljIHN0cmVhayA9IDA7XG4gIHB1YmxpYyBzaGFycFNoZWFyc0NoYXJnZSA9IDA7IC8vIDAuLjJcbiAgcHVibGljIHNoYXJwU2hlYXJzQXJtZWQgPSBmYWxzZTtcbiAgcHVibGljIHNlbGVjdGVkUGxvdEluZGV4OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIGhvdmVyZWRQbG90SW5kZXg6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgbWlzdGFrZXNUaGlzTGV2ZWwgPSAwO1xuICBwdWJsaWMgY2hva2VkQ291bnQgPSAwO1xuICBwdWJsaWMgdGltZXJDaG9rZWRUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwbG90czogUGxvdFJ1bnRpbWVTdGF0ZVtdID0gW107XG4gIHByaXZhdGUgYWN0aXZlQ29uY2x1c2lvbnM6IENvbmNsdXNpb25DaG9pY2VbXSA9IFtdO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIFRpbWVycyAmIGFtYmllbmNlXG4gIHByaXZhdGUgZWxhcHNlZFNlYyA9IDA7XG4gIHByaXZhdGUgYnV0dGVyZmx5Q29vbGRvd24gPSA4O1xuICBwcml2YXRlIGJ1dHRlcmZseUFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGJ1dHRlcmZseVRhcmdldEluZGV4OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBidXR0ZXJmbHlUID0gMDtcbiAgcHJpdmF0ZSBidXR0ZXJmbHlTdGFydFBvcyA9IHsgeDogMCwgeTogMCB9O1xuICBwcml2YXRlIGJ1dHRlcmZseUxhbmRlZFRpbWVyID0gMDtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICAvLyBEaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJlZFNoYWRvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgYmVkV29vZE91dGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBiZWRXb29kSW5uZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHNvaWxUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgZ3JpZExpbmVzR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHZpbmVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2hhcnBMaW5rR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBsb3RWaXN1YWxzOiBQbG90VmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSBzaGVhcnNTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYnV0dGVyZmx5U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNvbmNsdXNpb25CbG9vbVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiZWRCb3VuZHMgPSB7IHg6IDAsIHk6IDAsIHc6IDYwMCwgaDogMzYwIH07XG4gIHByaXZhdGUgaXNUb3VjaERldmljZSA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdHYXJkZW5TY2VuZScpO1xuICB9XG5cbiAgcHVibGljIHNldEF1ZGlvKGF1ZGlvOiBHYXJkZW5BdWRpbyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwYXJjaG1lbnQnLCAnYXNzZXRzL2JhY2tncm91bmRzL25vdGVib29rX3BhcmNobWVudC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NvaWwnLCAnYXNzZXRzL2JhY2tncm91bmRzL2dhcmRlbl9zb2lsLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnZmxvd2VycycsICdhc3NldHMvc3ByaXRlcy9mbG93ZXJzX3NoZWV0XzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnd2VlZHMnLCAnYXNzZXRzL3Nwcml0ZXMvd2VlZHNfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzaGVhcnMnLCAnYXNzZXRzL3Nwcml0ZXMvc2hlYXJzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYnV0dGVyZmx5JywgJ2Fzc2V0cy9zcHJpdGVzL2J1dHRlcmZseS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvbmNsdXNpb25fYmxvb20nLCAnYXNzZXRzL3Nwcml0ZXMvY29uY2x1c2lvbl9ibG9vbS5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmlzVG91Y2hEZXZpY2UgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgICh3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzIHx8ICdvbnRvdWNoc3RhcnQnIGluIHdpbmRvdyk7XG5cbiAgICAvLyBSZXNldCBydW50aW1lIGZpZWxkcyBjbGVhbmx5IG9uIHJlc3RhcnRcbiAgICB0aGlzLnBoYXNlID0gJ3RpdGxlJztcbiAgICB0aGlzLmxldmVsSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGV2ZWxTY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuc2hhcnBTaGVhcnNDaGFyZ2UgPSAwO1xuICAgIHRoaXMuc2hhcnBTaGVhcnNBcm1lZCA9IGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0ZWRQbG90SW5kZXggPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZFBsb3RJbmRleCA9IG51bGw7XG4gICAgdGhpcy5taXN0YWtlc1RoaXNMZXZlbCA9IDA7XG4gICAgdGhpcy5jaG9rZWRDb3VudCA9IDA7XG4gICAgdGhpcy50aW1lckNob2tlZFRyaWdnZXJlZCA9IGZhbHNlO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5lbGFwc2VkU2VjID0gMDtcbiAgICB0aGlzLmJ1dHRlcmZseUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYnV0dGVyZmx5VGFyZ2V0SW5kZXggPSBudWxsO1xuXG4gICAgdGhpcy5lbnN1cmVQYXJ0aWNsZVRleHR1cmVzKCk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIHBhcmNobWVudFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwYXJjaG1lbnQnKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIFdvb2RlbiByYWlzZWQgZ2FyZGVuIGJlZCBsYXllcnNcbiAgICB0aGlzLmJlZFNoYWRvdyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMDAsIDEwMCwgMHgyZjI0MTksIDAuMjQpLnNldERlcHRoKDEpO1xuICAgIHRoaXMuYmVkV29vZE91dGVyID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTAwLCAxMDAsIDB4NWQzOTIwLCAxKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4M2IyMjExLCAxKVxuICAgICAgLnNldERlcHRoKDIpO1xuICAgIHRoaXMuYmVkV29vZElubmVyID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTAwLCAxMDAsIDB4N2E0ZTJmLCAxKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4OWI2YTQ0LCAwLjcpXG4gICAgICAuc2V0RGVwdGgoMyk7XG4gICAgdGhpcy5zb2lsVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgMTAwLCAxMDAsICdzb2lsJykuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5zb2lsVGlsZS5zZXRUaWxlU2NhbGUoMC4zMiwgMC4zMik7XG5cbiAgICB0aGlzLmdyaWRMaW5lc0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy52aW5lR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5zaGFycExpbmtHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE1KTtcblxuICAgIC8vIENvbmNsdXNpb24gY2VudGVycGllY2UgYmxvb20gKGhpZGRlbiB1bnRpbCBwbGFudGVkKVxuICAgIHRoaXMuY29uY2x1c2lvbkJsb29tU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnY29uY2x1c2lvbl9ibG9vbScpXG4gICAgICAuc2V0RGVwdGgoMTgpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBQcnVuaW5nIHNoZWFycyB0b29sIGluZGljYXRvclxuICAgIHRoaXMuc2hlYXJzU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnc2hlYXJzJylcbiAgICAgIC5zZXRPcmlnaW4oMC4yOCwgMC4yOClcbiAgICAgIC5zZXREZXB0aCgyNClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIEhlbHBlciBidXR0ZXJmbHlcbiAgICB0aGlzLmJ1dHRlcmZseVNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoLTEwMCwgLTEwMCwgJ2J1dHRlcmZseScpXG4gICAgICAuc2V0RGVwdGgoMjYpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBMb2FkIHByZXZpZXcgZ2FyZGVuIGJlZCBiZWhpbmQgdGl0bGUgc2NyZWVuXG4gICAgdGhpcy5sb2FkTGV2ZWwoMCwgdHJ1ZSk7XG5cbiAgICAvLyBQb2ludGVyIHRyYWNraW5nIGZvciBzdWJ0bGUgc2hlYXJzIGZvbGxvdyBvbiBkZXNrdG9wXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAncHJ1bmluZycgJiYgIXRoaXMuaXNUb3VjaERldmljZSkge1xuICAgICAgICB0aGlzLnNoZWFyc1Nwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICB0aGlzLnNoZWFyc1Nwcml0ZS5zZXRQb3NpdGlvbihwb2ludGVyLnggKyAxOCwgcG9pbnRlci55ICsgMTgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUmVzaXplIGxpc3RlbmVyIHdpdGggY2xlYW4gc2h1dGRvd24gdGVhcmRvd25cbiAgICBjb25zdCBoYW5kbGVSZXNpemUgPSAoKSA9PiB0aGlzLmxheW91dFNjZW5lKCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgaGFuZGxlUmVzaXplKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgaGFuZGxlUmVzaXplKTtcbiAgICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IG51bGw7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIHByb2dyZXNzXG4gICAgbG9hZFByb2dyZXNzKCkudGhlbigoc2F2ZWQ6IFNhdmVEYXRhKSA9PiB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHNhdmVkLmhpZ2hTY29yZTtcbiAgICAgIHRoaXMuaGlnaGVzdExldmVsQ29tcGxldGVkID0gc2F2ZWQuaGlnaGVzdExldmVsQ29tcGxldGVkO1xuICAgICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBhdHRhY2hBdXRvU2F2ZSgoKSA9PiAoe1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgaGlnaGVzdExldmVsQ29tcGxldGVkOiB0aGlzLmhpZ2hlc3RMZXZlbENvbXBsZXRlZCxcbiAgICB9KSk7XG5cbiAgICB0aGlzLmxheW91dFNjZW5lKCk7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgdGhpcy5idXMuZW1pdCgncmVhZHknKTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlUGFydGljbGVUZXh0dXJlcygpOiB2b2lkIHtcbiAgICBjb25zdCBzcGVjczogQXJyYXk8eyBrZXk6IHN0cmluZzsgY29sb3I6IG51bWJlcjsgc2l6ZTogbnVtYmVyIH0+ID0gW1xuICAgICAgeyBrZXk6ICdwZXRhbF9nb2xkJywgY29sb3I6IDB4ZjRiOTQyLCBzaXplOiAxMiB9LFxuICAgICAgeyBrZXk6ICdwZXRhbF9yb3NlJywgY29sb3I6IDB4ZTM3NjY4LCBzaXplOiAxMiB9LFxuICAgICAgeyBrZXk6ICdwZXRhbF9sYXYnLCBjb2xvcjogMHg5ZTdiYzksIHNpemU6IDEyIH0sXG4gICAgICB7IGtleTogJ2xlYWZfZ3JlZW4nLCBjb2xvcjogMHg1YzkxNTAsIHNpemU6IDE0IH0sXG4gICAgICB7IGtleTogJ3dlZWRfYml0JywgY29sb3I6IDB4NmI2YzNkLCBzaXplOiAxMiB9LFxuICAgICAgeyBrZXk6ICdwb2xsZW5fc3BhcmsnLCBjb2xvcjogMHhmZmU2ODAsIHNpemU6IDEwIH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IHNwZWMgb2Ygc3BlY3MpIHtcbiAgICAgIGlmICh0aGlzLnRleHR1cmVzLmV4aXN0cyhzcGVjLmtleSkpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgY2FudmFzVGV4ID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoc3BlYy5rZXksIHNwZWMuc2l6ZSwgc3BlYy5zaXplKTtcbiAgICAgIGlmICghY2FudmFzVGV4KSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGN0eCA9IGNhbnZhc1RleC5nZXRDb250ZXh0KCk7XG4gICAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHNwZWMuc2l6ZSwgc3BlYy5zaXplKTtcbiAgICAgIGNvbnN0IHIgPSBzcGVjLnNpemUgLyAyO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGAjJHtzcGVjLmNvbG9yLnRvU3RyaW5nKDE2KS5wYWRTdGFydCg2LCAnMCcpfWA7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZShyLCByLCByICogMC45LCByICogMC42LCBNYXRoLlBJICogMC4yNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDQ3LDM2LDI1LDAuNDUpJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY2FudmFzVGV4LnJlZnJlc2goKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0Q3VycmVudExldmVsKCk6IExldmVsRGF0YSB7XG4gICAgcmV0dXJuIExFVkVMU1tNYXRoLm1pbih0aGlzLmxldmVsSW5kZXgsIExFVkVMUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBwdWJsaWMgZ2V0U2NyZWVuKCk6IEdhbWVTY3JlZW4ge1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAndGl0bGUnKSByZXR1cm4gJ3RpdGxlJztcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2NvbXBsZXRlJykgcmV0dXJuICdnYW1lb3Zlcic7XG4gICAgcmV0dXJuICdwbGF5aW5nJztcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld0dhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdzZWxlY3QnKTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxldmVsSW5kZXggPSAwO1xuICAgIHRoaXMuc2hhcnBTaGVhcnNDaGFyZ2UgPSAwO1xuICAgIHRoaXMuc2hhcnBTaGVhcnNBcm1lZCA9IGZhbHNlO1xuICAgIHRoaXMubG9hZExldmVsKDAsIGZhbHNlKTtcbiAgfVxuXG4gIHB1YmxpYyBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlciwgaXNUaXRsZVByZXZpZXc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBQaGFzZXIuTWF0aC5DbGFtcChpbmRleCwgMCwgTEVWRUxTLmxlbmd0aCAtIDEpO1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcblxuICAgIHRoaXMucGhhc2UgPSBpc1RpdGxlUHJldmlldyA/ICd0aXRsZScgOiAncHJ1bmluZyc7XG4gICAgdGhpcy50aW1lTGltaXQgPSBsZXZlbC50aW1lTGltaXQ7XG4gICAgdGhpcy50aW1lTGVmdCA9IGxldmVsLnRpbWVMaW1pdDtcbiAgICB0aGlzLmxldmVsU2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLm1pc3Rha2VzVGhpc0xldmVsID0gMDtcbiAgICB0aGlzLmNob2tlZENvdW50ID0gMDtcbiAgICB0aGlzLnRpbWVyQ2hva2VkVHJpZ2dlcmVkID0gZmFsc2U7XG4gICAgdGhpcy5zZWxlY3RlZFBsb3RJbmRleCA9IGlzVGl0bGVQcmV2aWV3ID8gbnVsbCA6IDA7XG4gICAgdGhpcy5ob3ZlcmVkUGxvdEluZGV4ID0gbnVsbDtcbiAgICB0aGlzLnNoYXJwU2hlYXJzQXJtZWQgPSBmYWxzZTtcbiAgICB0aGlzLmJ1dHRlcmZseUFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuYnV0dGVyZmx5VGFyZ2V0SW5kZXggPSBudWxsO1xuICAgIHRoaXMuYnV0dGVyZmx5Q29vbGRvd24gPSA4LjU7XG4gICAgdGhpcy5idXR0ZXJmbHlTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5jb25jbHVzaW9uQmxvb21TcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy52aW5lR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5zaGFycExpbmtHZnguY2xlYXIoKTtcblxuICAgIC8vIERldGVybWluaXN0aWMgc2h1ZmZsZWQgb3JkZXIgb2YgY29uY2x1c2lvbnMgcGVyIGxldmVsXG4gICAgdGhpcy5hY3RpdmVDb25jbHVzaW9ucyA9IGxldmVsLmNvbmNsdXNpb25zLm1hcCgoYykgPT4gKHsgLi4uYyB9KSk7XG4gICAgY29uc3Qgc2hpZnQgPSAobGV2ZWwuaWQgKiAyKSAlIHRoaXMuYWN0aXZlQ29uY2x1c2lvbnMubGVuZ3RoO1xuICAgIHRoaXMuYWN0aXZlQ29uY2x1c2lvbnMgPSBbXG4gICAgICAuLi50aGlzLmFjdGl2ZUNvbmNsdXNpb25zLnNsaWNlKHNoaWZ0KSxcbiAgICAgIC4uLnRoaXMuYWN0aXZlQ29uY2x1c2lvbnMuc2xpY2UoMCwgc2hpZnQpLFxuICAgIF07XG5cbiAgICB0aGlzLnBsb3RzID0gbGV2ZWwucGxvdHMubWFwKChwLCBpZHgpID0+ICh7XG4gICAgICBpbmRleDogaWR4LFxuICAgICAgcm93OiBNYXRoLmZsb29yKGlkeCAvIGxldmVsLmNvbHMpLFxuICAgICAgY29sOiBpZHggJSBsZXZlbC5jb2xzLFxuICAgICAgdGV4dDogcC50ZXh0LFxuICAgICAgaXNXZWVkOiBwLmlzV2VlZCxcbiAgICAgIHJlYXNvbjogcC5yZWFzb24sXG4gICAgICBwcnVuZWQ6IGZhbHNlLFxuICAgICAgY2hva2VkOiBmYWxzZSxcbiAgICAgIGJ1dHRlcmZseVZlcmlmaWVkOiBmYWxzZSxcbiAgICAgIGZsb3dlclZhcmlhbnQ6IChpZHggKyBsZXZlbC5pZCkgJSA0LFxuICAgICAgd2VlZFN0YWdlOiAwLFxuICAgIH0pKTtcblxuICAgIHRoaXMucmVidWlsZFBsb3RWaXN1YWxzKCk7XG4gICAgdGhpcy5sYXlvdXRTY2VuZSgpO1xuICAgIHRoaXMuZW1pdEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkUGxvdFZpc3VhbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMucGxvdFZpc3VhbHMpIHtcbiAgICAgIHYubW91bmQuZGVzdHJveSgpO1xuICAgICAgdi5zZWxlY3Rpb25SaW5nLmRlc3Ryb3koKTtcbiAgICAgIHYuZmxvd2VyU3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIHYud2VlZE92ZXJsYXkuZGVzdHJveSgpO1xuICAgICAgdi5iYWRnZUJnLmRlc3Ryb3koKTtcbiAgICAgIHYuYmFkZ2VUZXh0LmRlc3Ryb3koKTtcbiAgICAgIHYuYnV0dGVyZmx5QmFkZ2UuZGVzdHJveSgpO1xuICAgICAgdi5oaXRab25lLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5wbG90VmlzdWFscyA9IFtdO1xuXG4gICAgZm9yIChjb25zdCBwbG90IG9mIHRoaXMucGxvdHMpIHtcbiAgICAgIGNvbnN0IG1vdW5kID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDQyLCAweDNiMjQxNCwgMC4zNCkuc2V0RGVwdGgoNik7XG4gICAgICBjb25zdCBzZWxlY3Rpb25SaW5nID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZSgwLCAwLCA1MCwgMHhmZmU1OTksIDAuMClcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDQsIDB4ZjJjMTRlLCAwKVxuICAgICAgICAuc2V0RGVwdGgoNyk7XG5cbiAgICAgIGNvbnN0IGZsb3dlclNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5zcHJpdGUoMCwgMCwgJ2Zsb3dlcnMnLCBwbG90LmZsb3dlclZhcmlhbnQpXG4gICAgICAgIC5zZXREZXB0aCg5KTtcblxuICAgICAgY29uc3Qgd2VlZE92ZXJsYXkgPSB0aGlzLmFkZFxuICAgICAgICAuc3ByaXRlKDAsIDAsICd3ZWVkcycsIDApXG4gICAgICAgIC5zZXREZXB0aCgxMClcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCBiYWRnZUJnID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZSgwLCAwLCAxNCwgMHhmYmY1ZTYsIDAuOTYpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDVkMzkyMCwgMSlcbiAgICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgICAgY29uc3QgYmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgYCR7cGxvdC5pbmRleCArIDF9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzJmMjQxOScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTMpO1xuXG4gICAgICBjb25zdCBiQ2lyY2xlID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZSgwLCAwLCAxMywgMHhlMmVmZTIsIDAuOTgpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDRhNzg1NiwgMSk7XG4gICAgICBjb25zdCBiQ2hlY2sgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnXHUyNzEzJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzJmNTUzOScsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IGJ1dHRlcmZseUJhZGdlID0gdGhpcy5hZGRcbiAgICAgICAgLmNvbnRhaW5lcigwLCAwLCBbYkNpcmNsZSwgYkNoZWNrXSlcbiAgICAgICAgLnNldERlcHRoKDEzKVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAuem9uZSgwLCAwLCAxMDAsIDEwMClcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgICAuc2V0RGVwdGgoMjApO1xuXG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucGhhc2UgIT09ICdwcnVuaW5nJykgcmV0dXJuO1xuICAgICAgICB0aGlzLmhvdmVyZWRQbG90SW5kZXggPSBwbG90LmluZGV4O1xuICAgICAgICBpZiAoIXRoaXMuaXNUb3VjaERldmljZSkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0UGxvdChwbG90LmluZGV4LCB0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmhvdmVyZWRQbG90SW5kZXggPT09IHBsb3QuaW5kZXgpIHtcbiAgICAgICAgICB0aGlzLmhvdmVyZWRQbG90SW5kZXggPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnBoYXNlICE9PSAncHJ1bmluZycpIHJldHVybjtcbiAgICAgICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgY29uc3QgcCA9IHRoaXMucGxvdHNbcGxvdC5pbmRleF07XG4gICAgICAgIGlmICghcCB8fCBwLnBydW5lZCkgcmV0dXJuO1xuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZFBsb3RJbmRleCA9PT0gcGxvdC5pbmRleCkge1xuICAgICAgICAgIC8vIENsaWNraW5nL3RhcHBpbmcgYW4gYWxyZWFkeSBzZWxlY3RlZCBwbG90IHNuaXBzIGl0IGRpcmVjdGx5IVxuICAgICAgICAgIHRoaXMuc25pcFBsb3QocGxvdC5pbmRleCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zZWxlY3RQbG90KHBsb3QuaW5kZXgsIGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMucGxvdFZpc3VhbHMucHVzaCh7XG4gICAgICAgIGluZGV4OiBwbG90LmluZGV4LFxuICAgICAgICB4OiAwLFxuICAgICAgICB5OiAwLFxuICAgICAgICBjZWxsU2l6ZTogMTAwLFxuICAgICAgICBtb3VuZCxcbiAgICAgICAgc2VsZWN0aW9uUmluZyxcbiAgICAgICAgZmxvd2VyU3ByaXRlLFxuICAgICAgICB3ZWVkT3ZlcmxheSxcbiAgICAgICAgYmFkZ2VCZyxcbiAgICAgICAgYmFkZ2VUZXh0LFxuICAgICAgICBidXR0ZXJmbHlCYWRnZSxcbiAgICAgICAgaGl0Wm9uZSxcbiAgICAgICAgc3dheVBoYXNlOiBwbG90LmluZGV4ICogMS4xNyxcbiAgICAgICAgYmFzZVNjYWxlOiAwLjIyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxheW91dFNjZW5lKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlIHx8ICF0aGlzLnNjYWxlKSByZXR1cm47XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gQ292ZXIgcGFyY2htZW50IGJhY2tncm91bmRcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFJlc2VydmUgc2FmZSB2ZXJ0aWNhbCB6b25lcyBmb3IgVG9wIEhVRCArIFNpZ25wb3N0IGFuZCBCb3R0b20gSW5zcGVjdG9yL0NvbmNsdXNpb24gRG9ja1xuICAgIGNvbnN0IGlzQ29tcGFjdCA9IGggPCA1MjAgfHwgdyA8IDcyMDtcbiAgICBjb25zdCB0b3BTYWZlID0gdGhpcy5waGFzZSA9PT0gJ3RpdGxlJyA/IDQwIDogaXNDb21wYWN0ID8gMTE2IDogMTU2O1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPVxuICAgICAgdGhpcy5waGFzZSA9PT0gJ3RpdGxlJ1xuICAgICAgICA/IDQwXG4gICAgICAgIDogdGhpcy5waGFzZSA9PT0gJ2NvbmNsdWRpbmcnXG4gICAgICAgICAgPyBpc0NvbXBhY3RcbiAgICAgICAgICAgID8gMTcyXG4gICAgICAgICAgICA6IDE5NlxuICAgICAgICAgIDogaXNDb21wYWN0XG4gICAgICAgICAgICA/IDExMlxuICAgICAgICAgICAgOiAxMzg7XG4gICAgY29uc3Qgc2lkZVNhZmUgPSBpc0NvbXBhY3QgPyAxOCA6IDQyO1xuXG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMjQwLCB3IC0gc2lkZVNhZmUgKiAyKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxNDAsIGggLSB0b3BTYWZlIC0gYm90dG9tU2FmZSk7XG5cbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgY2VsbEFzcGVjdCA9IGxldmVsLmNvbHMgLyBsZXZlbC5yb3dzO1xuICAgIGxldCBiZWRXID0gTWF0aC5taW4oYXZhaWxXLCA4ODApO1xuICAgIGxldCBiZWRIID0gYmVkVyAvIChjZWxsQXNwZWN0ICogMS4xNSk7XG4gICAgaWYgKGJlZEggPiBhdmFpbEgpIHtcbiAgICAgIGJlZEggPSBhdmFpbEg7XG4gICAgICBiZWRXID0gTWF0aC5taW4oYXZhaWxXLCBiZWRIICogY2VsbEFzcGVjdCAqIDEuMTUpO1xuICAgIH1cblxuICAgIGNvbnN0IGJlZFggPSB3IC8gMjtcbiAgICBjb25zdCBiZWRZID0gdG9wU2FmZSArIGF2YWlsSCAvIDI7XG4gICAgdGhpcy5iZWRCb3VuZHMgPSB7IHg6IGJlZFgsIHk6IGJlZFksIHc6IGJlZFcsIGg6IGJlZEggfTtcblxuICAgIGNvbnN0IGZyYW1lUGFkID0gaXNDb21wYWN0ID8gMTIgOiAxODtcbiAgICB0aGlzLmJlZFNoYWRvdy5zZXRQb3NpdGlvbihiZWRYICsgNiwgYmVkWSArIDgpLnNldFNpemUoYmVkVyArIGZyYW1lUGFkICogMiwgYmVkSCArIGZyYW1lUGFkICogMik7XG4gICAgdGhpcy5iZWRXb29kT3V0ZXIuc2V0UG9zaXRpb24oYmVkWCwgYmVkWSkuc2V0U2l6ZShiZWRXICsgZnJhbWVQYWQgKiAyLCBiZWRIICsgZnJhbWVQYWQgKiAyKTtcbiAgICB0aGlzLmJlZFdvb2RJbm5lci5zZXRQb3NpdGlvbihiZWRYLCBiZWRZKS5zZXRTaXplKGJlZFcgKyBmcmFtZVBhZCwgYmVkSCArIGZyYW1lUGFkKTtcbiAgICB0aGlzLnNvaWxUaWxlLnNldFBvc2l0aW9uKGJlZFgsIGJlZFkpLnNldFNpemUoYmVkVywgYmVkSCk7XG5cbiAgICAvLyBTdWJ0bGUgaGFuZC1kcmF3biBncmlkIGZ1cnJvd3MgaW5zaWRlIHNvaWxcbiAgICB0aGlzLmdyaWRMaW5lc0dmeC5jbGVhcigpO1xuICAgIHRoaXMuZ3JpZExpbmVzR2Z4LmxpbmVTdHlsZSgyLCAweDNiMjQxNCwgMC4yNSk7XG4gICAgY29uc3QgY2VsbFcgPSBiZWRXIC8gbGV2ZWwuY29scztcbiAgICBjb25zdCBjZWxsSCA9IGJlZEggLyBsZXZlbC5yb3dzO1xuICAgIGNvbnN0IGxlZnQgPSBiZWRYIC0gYmVkVyAvIDI7XG4gICAgY29uc3QgdG9wID0gYmVkWSAtIGJlZEggLyAyO1xuXG4gICAgZm9yIChsZXQgYyA9IDE7IGMgPCBsZXZlbC5jb2xzOyBjKyspIHtcbiAgICAgIGNvbnN0IGd4ID0gbGVmdCArIGMgKiBjZWxsVztcbiAgICAgIHRoaXMuZ3JpZExpbmVzR2Z4LmxpbmVCZXR3ZWVuKGd4LCB0b3AgKyA4LCBneCwgdG9wICsgYmVkSCAtIDgpO1xuICAgIH1cbiAgICBmb3IgKGxldCByID0gMTsgciA8IGxldmVsLnJvd3M7IHIrKykge1xuICAgICAgY29uc3QgZ3kgPSB0b3AgKyByICogY2VsbEg7XG4gICAgICB0aGlzLmdyaWRMaW5lc0dmeC5saW5lQmV0d2VlbihsZWZ0ICsgOCwgZ3ksIGxlZnQgKyBiZWRXIC0gOCwgZ3kpO1xuICAgIH1cblxuICAgIGNvbnN0IGNlbGxNaW4gPSBNYXRoLm1pbihjZWxsVywgY2VsbEgpO1xuICAgIGNvbnN0IHNwcml0ZURpc3BsYXlTaXplID0gTWF0aC5taW4oY2VsbE1pbiAqIDAuODgsIDE0OCk7XG4gICAgY29uc3QgYmFzZVNjYWxlID0gc3ByaXRlRGlzcGxheVNpemUgLyA1MTI7XG5cbiAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy5wbG90VmlzdWFscykge1xuICAgICAgY29uc3QgcGxvdCA9IHRoaXMucGxvdHNbdi5pbmRleF07XG4gICAgICBjb25zdCBjeCA9IGxlZnQgKyAocGxvdC5jb2wgKyAwLjUpICogY2VsbFc7XG4gICAgICBjb25zdCBjeSA9IHRvcCArIChwbG90LnJvdyArIDAuNSkgKiBjZWxsSDtcbiAgICAgIHYueCA9IGN4O1xuICAgICAgdi55ID0gY3k7XG4gICAgICB2LmNlbGxTaXplID0gY2VsbE1pbjtcbiAgICAgIHYuYmFzZVNjYWxlID0gYmFzZVNjYWxlO1xuXG4gICAgICB2Lm1vdW5kLnNldFBvc2l0aW9uKGN4LCBjeSArIDQpLnNldFJhZGl1cyhzcHJpdGVEaXNwbGF5U2l6ZSAqIDAuNDIpO1xuICAgICAgdi5zZWxlY3Rpb25SaW5nLnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0UmFkaXVzKHNwcml0ZURpc3BsYXlTaXplICogMC40OCk7XG4gICAgICB2LmZsb3dlclNwcml0ZS5zZXRQb3NpdGlvbihjeCwgY3kpLnNldFNjYWxlKGJhc2VTY2FsZSk7XG4gICAgICB2LndlZWRPdmVybGF5LnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0U2NhbGUoYmFzZVNjYWxlICogMS4wNCk7XG5cbiAgICAgIGNvbnN0IGJhZGdlT2Zmc2V0ID0gc3ByaXRlRGlzcGxheVNpemUgKiAwLjM2O1xuICAgICAgdi5iYWRnZUJnLnNldFBvc2l0aW9uKGN4IC0gYmFkZ2VPZmZzZXQsIGN5IC0gYmFkZ2VPZmZzZXQgKiAwLjc4KTtcbiAgICAgIHYuYmFkZ2VUZXh0LnNldFBvc2l0aW9uKGN4IC0gYmFkZ2VPZmZzZXQsIGN5IC0gYmFkZ2VPZmZzZXQgKiAwLjc4KTtcbiAgICAgIHYuYnV0dGVyZmx5QmFkZ2Uuc2V0UG9zaXRpb24oY3ggKyBiYWRnZU9mZnNldCwgY3kgLSBiYWRnZU9mZnNldCAqIDAuNzgpO1xuICAgICAgdi5oaXRab25lLnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0U2l6ZShjZWxsVyAqIDAuOTIsIGNlbGxIICogMC45Mik7XG4gICAgfVxuXG4gICAgLy8gU2hlYXJzICYgYnV0dGVyZmx5IHNpemluZ1xuICAgIGNvbnN0IHRvb2xTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKGNlbGxNaW4gLyA0ODAsIDAuMTYsIDAuMjgpO1xuICAgIHRoaXMuc2hlYXJzU3ByaXRlLnNldFNjYWxlKHRvb2xTY2FsZSk7XG4gICAgdGhpcy5idXR0ZXJmbHlTcHJpdGUuc2V0U2NhbGUoUGhhc2VyLk1hdGguQ2xhbXAoY2VsbE1pbiAvIDQyMCwgMC4xOCwgMC4zKSk7XG4gICAgdGhpcy5jb25jbHVzaW9uQmxvb21TcHJpdGVcbiAgICAgIC5zZXRQb3NpdGlvbihiZWRYLCB0b3AgKyBiZWRIIC0gNClcbiAgICAgIC5zZXRTY2FsZShQaGFzZXIuTWF0aC5DbGFtcChjZWxsTWluIC8gMjgwLCAwLjI0LCAwLjQyKSk7XG5cbiAgICB0aGlzLnJlZnJlc2hQbG90VmlzdWFsU3RhdGVzKCk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0UGxvdChpbmRleDogbnVtYmVyLCBzaWxlbnQgPSBmYWxzZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncHJ1bmluZycpIHJldHVybjtcbiAgICBjb25zdCBwbG90ID0gdGhpcy5wbG90c1tpbmRleF07XG4gICAgaWYgKCFwbG90IHx8IHBsb3QucHJ1bmVkKSByZXR1cm47XG4gICAgY29uc3QgY2hhbmdlZCA9IHRoaXMuc2VsZWN0ZWRQbG90SW5kZXggIT09IGluZGV4O1xuICAgIHRoaXMuc2VsZWN0ZWRQbG90SW5kZXggPSBpbmRleDtcbiAgICBpZiAoY2hhbmdlZCAmJiAhc2lsZW50KSB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdzZWxlY3QnLCB7IHZvbHVtZTogMC42IH0pO1xuICAgIH1cbiAgICB0aGlzLnJlZnJlc2hQbG90VmlzdWFsU3RhdGVzKCk7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlU2hhcnBTaGVhcnMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdwcnVuaW5nJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNoYXJwU2hlYXJzQ2hhcmdlIDwgMikge1xuICAgICAgdGhpcy5idXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgIHRleHQ6ICdTbmlwIDIgd2VlZHMgaW4gYSByb3cgdG8gY2hhcmdlIFNoYXJwIFNoZWFycyEnLFxuICAgICAgICB0b25lOiAnaW5mbycsXG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5hdWRpbz8ucGxheSgnc2VsZWN0Jyk7XG4gICAgdGhpcy5zaGFycFNoZWFyc0FybWVkID0gIXRoaXMuc2hhcnBTaGVhcnNBcm1lZDtcbiAgICB0aGlzLnJlZnJlc2hQbG90VmlzdWFsU3RhdGVzKCk7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGZpbmRUd2luV2VlZFRhcmdldChwcmltYXJ5SW5kZXg6IG51bWJlcik6IG51bWJlciB8IG51bGwge1xuICAgIGNvbnN0IHByaW1hcnkgPSB0aGlzLnBsb3RzW3ByaW1hcnlJbmRleF07XG4gICAgaWYgKCFwcmltYXJ5IHx8ICFwcmltYXJ5LmlzV2VlZCkgcmV0dXJuIG51bGw7XG4gICAgLy8gUHJlZmVyIGFuIHVucHJ1bmVkIG9ydGhvZ29uYWxseS9kaWFnb25hbGx5IGFkamFjZW50IHdlZWRcbiAgICBsZXQgYmVzdEFkamFjZW50OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wbG90cykge1xuICAgICAgaWYgKHAuaW5kZXggPT09IHByaW1hcnlJbmRleCB8fCBwLnBydW5lZCB8fCAhcC5pc1dlZWQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZHIgPSBNYXRoLmFicyhwLnJvdyAtIHByaW1hcnkucm93KTtcbiAgICAgIGNvbnN0IGRjID0gTWF0aC5hYnMocC5jb2wgLSBwcmltYXJ5LmNvbCk7XG4gICAgICBjb25zdCBkaXN0ID0gZHIgKyBkYztcbiAgICAgIGlmIChkciA8PSAxICYmIGRjIDw9IDEgJiYgZGlzdCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZGlzdDtcbiAgICAgICAgYmVzdEFkamFjZW50ID0gcC5pbmRleDtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGJlc3RBZGphY2VudCAhPT0gbnVsbCkgcmV0dXJuIGJlc3RBZGphY2VudDtcbiAgICAvLyBGYWxsYmFjayB0byBhbnkgcmVtYWluaW5nIHdlZWQgc28gU2hhcnAgU2hlYXJzIGFsd2F5cyBmZWVscyBhd2Vzb21lXG4gICAgY29uc3QgYW55V2VlZCA9IHRoaXMucGxvdHMuZmluZCgocCkgPT4gcC5pbmRleCAhPT0gcHJpbWFyeUluZGV4ICYmICFwLnBydW5lZCAmJiBwLmlzV2VlZCk7XG4gICAgcmV0dXJuIGFueVdlZWQgPyBhbnlXZWVkLmluZGV4IDogbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBzbmlwU2VsZWN0ZWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRQbG90SW5kZXggPT09IG51bGwpIHJldHVybjtcbiAgICB0aGlzLnNuaXBQbG90KHRoaXMuc2VsZWN0ZWRQbG90SW5kZXgpO1xuICB9XG5cbiAgcHVibGljIHNuaXBQbG90KGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3BydW5pbmcnKSByZXR1cm47XG4gICAgY29uc3QgcGxvdCA9IHRoaXMucGxvdHNbaW5kZXhdO1xuICAgIGlmICghcGxvdCB8fCBwbG90LnBydW5lZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgdmlzdWFsID0gdGhpcy5wbG90VmlzdWFsc1tpbmRleF07XG4gICAgdGhpcy5hbmltYXRlU2hlYXJzU25pcCh2aXN1YWwueCwgdmlzdWFsLnkpO1xuXG4gICAgaWYgKHBsb3QuaXNXZWVkKSB7XG4gICAgICAvLyBDb3JyZWN0IG9mZi10b3BpYyB3ZWVkIHNuaXBwZWQhXG4gICAgICBjb25zdCB0YXJnZXRzID0gW2luZGV4XTtcbiAgICAgIGxldCB1c2VkU2hhcnAgPSBmYWxzZTtcbiAgICAgIGlmICh0aGlzLnNoYXJwU2hlYXJzQXJtZWQgJiYgdGhpcy5zaGFycFNoZWFyc0NoYXJnZSA+PSAyKSB7XG4gICAgICAgIGNvbnN0IHR3aW4gPSB0aGlzLmZpbmRUd2luV2VlZFRhcmdldChpbmRleCk7XG4gICAgICAgIGlmICh0d2luICE9PSBudWxsKSB7XG4gICAgICAgICAgdGFyZ2V0cy5wdXNoKHR3aW4pO1xuICAgICAgICAgIHVzZWRTaGFycCA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zaGFycFNoZWFyc0FybWVkID0gZmFsc2U7XG4gICAgICAgIHRoaXMuc2hhcnBTaGVhcnNDaGFyZ2UgPSAwO1xuICAgICAgfVxuXG4gICAgICBmb3IgKGNvbnN0IHRJZHggb2YgdGFyZ2V0cykge1xuICAgICAgICBjb25zdCB0cCA9IHRoaXMucGxvdHNbdElkeF07XG4gICAgICAgIGNvbnN0IHR2ID0gdGhpcy5wbG90VmlzdWFsc1t0SWR4XTtcbiAgICAgICAgdHAucHJ1bmVkID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zcGF3blNuaXBCdXJzdCh0di54LCB0di55LCB0cnVlKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBbdHYuZmxvd2VyU3ByaXRlLCB0di53ZWVkT3ZlcmxheV0sXG4gICAgICAgICAgc2NhbGVYOiAwLFxuICAgICAgICAgIHNjYWxlWTogMCxcbiAgICAgICAgICBhbmdsZTogMjgsXG4gICAgICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlSW4nLFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICAgIHR2LmZsb3dlclNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICAgIHR2LndlZWRPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICAgIH0sXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnN0cmVhayArPSB0YXJnZXRzLmxlbmd0aDtcbiAgICAgIGlmICghdXNlZFNoYXJwKSB7XG4gICAgICAgIHRoaXMuc2hhcnBTaGVhcnNDaGFyZ2UgPSBNYXRoLm1pbigyLCB0aGlzLnNoYXJwU2hlYXJzQ2hhcmdlICsgdGFyZ2V0cy5sZW5ndGgpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBwb2ludHMgPSAoMTIwICsgTWF0aC5taW4odGhpcy5zdHJlYWssIDQpICogMjApICogdGFyZ2V0cy5sZW5ndGg7XG4gICAgICB0aGlzLnNjb3JlICs9IHBvaW50cztcbiAgICAgIHRoaXMubGV2ZWxTY29yZSArPSBwb2ludHM7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KHVzZWRTaGFycCA/ICdzaGFycF9zbmlwJyA6ICdzbmlwJyk7XG5cbiAgICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiBuYXZpZ2F0b3IudmlicmF0ZSkge1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZSh1c2VkU2hhcnAgPyBbMTYsIDMwLCAxOF0gOiAxNCk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuYnVzLmVtaXQoJ3RvYXN0Jywge1xuICAgICAgICB0ZXh0OiB1c2VkU2hhcnBcbiAgICAgICAgICA/IGBUd2luLVNuaXAhIENsZWFyZWQgMiBvZmYtdG9waWMgd2VlZHMgKCske3BvaW50c30pYFxuICAgICAgICAgIDogYENsZWFuIHNuaXAhICR7cGxvdC5yZWFzb259ICgrJHtwb2ludHN9KWAsXG4gICAgICAgIHRvbmU6ICdnb29kJyxcbiAgICAgIH0pO1xuXG4gICAgICAvLyBNb3ZlIHNlbGVjdGlvbiB0byBuZXh0IHVucHJ1bmVkIHBsb3RcbiAgICAgIGNvbnN0IG5leHRVbnBydW5lZCA9IHRoaXMucGxvdHMuZmluZCgocCkgPT4gIXAucHJ1bmVkKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRQbG90SW5kZXggPSBuZXh0VW5wcnVuZWQgPyBuZXh0VW5wcnVuZWQuaW5kZXggOiBudWxsO1xuXG4gICAgICAvLyBDaGVjayBpZiBhbGwgd2VlZHMgYXJlIG5vdyBwcnVuZWQhXG4gICAgICBjb25zdCB3ZWVkc0xlZnQgPSB0aGlzLnBsb3RzLmZpbHRlcigocCkgPT4gcC5pc1dlZWQgJiYgIXAucHJ1bmVkKS5sZW5ndGg7XG4gICAgICBpZiAod2VlZHNMZWZ0ID09PSAwKSB7XG4gICAgICAgIHRoaXMuZW50ZXJDb25jbHVkaW5nUGhhc2UoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucmVmcmVzaFBsb3RWaXN1YWxTdGF0ZXMoKTtcbiAgICAgICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIE1pc3Rha2U6IHNuaXBwZWQgYW4gb24tdG9waWMgZmxvd2VyIVxuICAgICAgdGhpcy5taXN0YWtlc1RoaXNMZXZlbCArPSAxO1xuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy5zaGFycFNoZWFyc0FybWVkID0gZmFsc2U7XG4gICAgICB0aGlzLnNjb3JlID0gTWF0aC5tYXgoMCwgdGhpcy5zY29yZSAtIDQwKTtcbiAgICAgIHRoaXMubGV2ZWxTY29yZSA9IE1hdGgubWF4KDAsIHRoaXMubGV2ZWxTY29yZSAtIDQwKTtcbiAgICAgIHRoaXMudGltZUxlZnQgPSBNYXRoLm1heCgwLCB0aGlzLnRpbWVMZWZ0IC0gNCk7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdlcnJvcicpO1xuXG4gICAgICAvLyBHZW50bGUgc2hha2UgKyB0aW50IHB1bHNlIChQaGFzZXIgNCBzYWZlISlcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHZpc3VhbC5mbG93ZXJTcHJpdGUsXG4gICAgICAgIHg6IHZpc3VhbC54ICsgOCxcbiAgICAgICAgZHVyYXRpb246IDU1LFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICByZXBlYXQ6IDMsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHZpc3VhbC5mbG93ZXJTcHJpdGUuc2V0WCh2aXN1YWwueCksXG4gICAgICB9KTtcbiAgICAgIHZpc3VhbC5mbG93ZXJTcHJpdGUuc2V0VGludCgweGZmOWE4Yykuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMjYwLCAoKSA9PiB7XG4gICAgICAgIGlmICh2aXN1YWwuZmxvd2VyU3ByaXRlLmFjdGl2ZSkge1xuICAgICAgICAgIHZpc3VhbC5mbG93ZXJTcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmJ1cy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgdGV4dDogYEtlZXAgdGhhdCBibG9vbSEgJHtwbG90LnJlYXNvbn0gKC00cylgLFxuICAgICAgICB0b25lOiAnd2FybicsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW50ZXJDb25jbHVkaW5nUGhhc2UoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdjb25jbHVkaW5nJztcbiAgICB0aGlzLnNoYXJwU2hlYXJzQXJtZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkUGxvdEluZGV4ID0gbnVsbDtcbiAgICB0aGlzLnNoZWFyc1Nwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnZpbmVHZnguY2xlYXIoKTtcbiAgICB0aGlzLnNoYXJwTGlua0dmeC5jbGVhcigpO1xuXG4gICAgLy8gVW4tY2hva2UgcmVtYWluaW5nIGZsb3dlcnMgc2xpZ2h0bHkgYW5kIG1ha2UgdGhlbSBjaGVlclxuICAgIGZvciAoY29uc3QgdiBvZiB0aGlzLnBsb3RWaXN1YWxzKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wbG90c1t2LmluZGV4XTtcbiAgICAgIGlmICghcC5wcnVuZWQpIHtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB2LmZsb3dlclNwcml0ZSxcbiAgICAgICAgICBzY2FsZVg6IHYuYmFzZVNjYWxlICogMS4xMixcbiAgICAgICAgICBzY2FsZVk6IHYuYmFzZVNjYWxlICogMS4xMixcbiAgICAgICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgICAgIHlveW86IHRydWUsXG4gICAgICAgICAgZWFzZTogJ1NpbmUuZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuYnVzLmVtaXQoJ3RvYXN0Jywge1xuICAgICAgdGV4dDogJ0FsbCB3ZWVkcyBwcnVuZWQhIE5vdyBwbGFudCB0aGUgY29uY2x1ZGluZyBzZW50ZW5jZS4nLFxuICAgICAgdG9uZTogJ2dvb2QnLFxuICAgIH0pO1xuICAgIHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgICB0aGlzLmVtaXRIdWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBjaG9vc2VDb25jbHVzaW9uKGNob2ljZUluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2NvbmNsdWRpbmcnKSByZXR1cm47XG4gICAgY29uc3QgY2hvaWNlID0gdGhpcy5hY3RpdmVDb25jbHVzaW9uc1tjaG9pY2VJbmRleF07XG4gICAgaWYgKCFjaG9pY2UpIHJldHVybjtcblxuICAgIGlmIChjaG9pY2UuaXNDb3JyZWN0KSB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5KCdwbGFudCcpO1xuICAgICAgY29uc3QgdGltZUJvbnVzID0gTWF0aC5yb3VuZCh0aGlzLnRpbWVMZWZ0ICogNSk7XG4gICAgICBjb25zdCBjb25jbHVzaW9uQm9udXMgPSAyMDA7XG4gICAgICBjb25zdCB0b3RhbEdhaW4gPSBjb25jbHVzaW9uQm9udXMgKyB0aW1lQm9udXM7XG4gICAgICB0aGlzLnNjb3JlICs9IHRvdGFsR2FpbjtcbiAgICAgIHRoaXMubGV2ZWxTY29yZSArPSB0b3RhbEdhaW47XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICAgIHRoaXMuaGlnaGVzdExldmVsQ29tcGxldGVkID0gTWF0aC5tYXgodGhpcy5oaWdoZXN0TGV2ZWxDb21wbGV0ZWQsIHRoaXMubGV2ZWxJbmRleCArIDEpO1xuICAgICAgc2F2ZVByb2dyZXNzKHtcbiAgICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgICAgaGlnaGVzdExldmVsQ29tcGxldGVkOiB0aGlzLmhpZ2hlc3RMZXZlbENvbXBsZXRlZCxcbiAgICAgIH0pO1xuXG4gICAgICAvLyBQbGFudCBnb2xkZW4gc3VuZmxvd2VyIGNlbnRlcnBpZWNlIGJsb29tIVxuICAgICAgY29uc3QgdGFyZ2V0U2NhbGUgPSB0aGlzLmNvbmNsdXNpb25CbG9vbVNwcml0ZS5zY2FsZVg7XG4gICAgICB0aGlzLmNvbmNsdXNpb25CbG9vbVNwcml0ZS5zZXRWaXNpYmxlKHRydWUpLnNldFNjYWxlKDAuMDIpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5jb25jbHVzaW9uQmxvb21TcHJpdGUsXG4gICAgICAgIHNjYWxlWDogdGFyZ2V0U2NhbGUsXG4gICAgICAgIHNjYWxlWTogdGFyZ2V0U2NhbGUsXG4gICAgICAgIGR1cmF0aW9uOiA0MjAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLnNwYXduU25pcEJ1cnN0KHRoaXMuY29uY2x1c2lvbkJsb29tU3ByaXRlLngsIHRoaXMuY29uY2x1c2lvbkJsb29tU3ByaXRlLnksIGZhbHNlKTtcblxuICAgICAgdGhpcy5idXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgIHRleHQ6IGNob2ljZS5mZWVkYmFjayxcbiAgICAgICAgdG9uZTogJ2dvb2QnLFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMucGhhc2UgPSB0aGlzLmxldmVsSW5kZXggPj0gTEVWRUxTLmxlbmd0aCAtIDEgPyAnY29tcGxldGUnIDogJ3N1bW1hcnknO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnY29tcGxldGUnKTtcblxuICAgICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgICAgY29uc3Qgc3RhcnMgPVxuICAgICAgICB0aGlzLm1pc3Rha2VzVGhpc0xldmVsID09PSAwICYmIHRoaXMuY2hva2VkQ291bnQgPT09IDBcbiAgICAgICAgICA/IDNcbiAgICAgICAgICA6IHRoaXMubWlzdGFrZXNUaGlzTGV2ZWwgPD0gMiAmJiB0aGlzLmNob2tlZENvdW50IDw9IDFcbiAgICAgICAgICAgID8gMlxuICAgICAgICAgICAgOiAxO1xuXG4gICAgICBjb25zdCBzdW1tYXJ5OiBMZXZlbFN1bW1hcnlEYXRhID0ge1xuICAgICAgICBsZXZlbFRpdGxlOiBsZXZlbC50aXRsZSxcbiAgICAgICAgaXNGaW5hbExldmVsOiB0aGlzLmxldmVsSW5kZXggPj0gTEVWRUxTLmxlbmd0aCAtIDEsXG4gICAgICAgIHN0YXJzLFxuICAgICAgICBsZXZlbFNjb3JlOiB0aGlzLmxldmVsU2NvcmUsXG4gICAgICAgIHRvdGFsU2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgICAgIHRpbWVCb251cyxcbiAgICAgICAgbWlzdGFrZXM6IHRoaXMubWlzdGFrZXNUaGlzTGV2ZWwsXG4gICAgICAgIGNob2tlZENvdW50OiB0aGlzLmNob2tlZENvdW50LFxuICAgICAgICB0b3BpY1NlbnRlbmNlOiBsZXZlbC50b3BpY1NlbnRlbmNlLFxuICAgICAgICBrZXB0U2VudGVuY2VzOiB0aGlzLnBsb3RzLmZpbHRlcigocCkgPT4gIXAuaXNXZWVkKS5tYXAoKHApID0+IHAudGV4dCksXG4gICAgICAgIGNvbmNsdXNpb25TZW50ZW5jZTogY2hvaWNlLnRleHQsXG4gICAgICB9O1xuXG4gICAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg1MjAsICgpID0+IHtcbiAgICAgICAgdGhpcy5idXMuZW1pdCgnc3VtbWFyeScsIHN1bW1hcnkpO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubWlzdGFrZXNUaGlzTGV2ZWwgKz0gMTtcbiAgICAgIHRoaXMuc2NvcmUgPSBNYXRoLm1heCgwLCB0aGlzLnNjb3JlIC0gMjUpO1xuICAgICAgdGhpcy5sZXZlbFNjb3JlID0gTWF0aC5tYXgoMCwgdGhpcy5sZXZlbFNjb3JlIC0gMjUpO1xuICAgICAgdGhpcy5hdWRpbz8ucGxheSgnZXJyb3InKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ2NvbmNsdXNpb25Xcm9uZycsIHsgaW5kZXg6IGNob2ljZUluZGV4LCBmZWVkYmFjazogY2hvaWNlLmZlZWRiYWNrIH0pO1xuICAgICAgdGhpcy5idXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgIHRleHQ6IGNob2ljZS5mZWVkYmFjayxcbiAgICAgICAgdG9uZTogJ3dhcm4nLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmVtaXRIdWQoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgbmV4dExldmVsKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8/LnBsYXkoJ3NlbGVjdCcpO1xuICAgIGlmICh0aGlzLmxldmVsSW5kZXggPCBMRVZFTFMubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4ICsgMSwgZmFsc2UpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYW5pbWF0ZVNoZWFyc1NuaXAoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNoZWFyc1Nwcml0ZS5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKHggKyAxNCwgeSArIDE0KS5zZXRBbmdsZSgwKTtcbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5zaGVhcnNTcHJpdGUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnNoZWFyc1Nwcml0ZSxcbiAgICAgIGFuZ2xlOiAtMjgsXG4gICAgICBzY2FsZVg6IHRoaXMuc2hlYXJzU3ByaXRlLnNjYWxlWCAqIDAuODgsXG4gICAgICBzY2FsZVk6IHRoaXMuc2hlYXJzU3ByaXRlLnNjYWxlWSAqIDAuODgsXG4gICAgICBkdXJhdGlvbjogOTAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU25pcEJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBpc1dlZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBrZXlzID0gaXNXZWVkXG4gICAgICA/IFsnd2VlZF9iaXQnLCAnbGVhZl9ncmVlbicsICdwZXRhbF9nb2xkJ11cbiAgICAgIDogWydwZXRhbF9nb2xkJywgJ3BldGFsX3Jvc2UnLCAncGV0YWxfbGF2JywgJ3BvbGxlbl9zcGFyayddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTQ7IGkrKykge1xuICAgICAgY29uc3Qga2V5ID0ga2V5c1tpICUga2V5cy5sZW5ndGhdO1xuICAgICAgY29uc3QgcCA9IHRoaXMuYWRkLmltYWdlKHgsIHksIGtleSkuc2V0RGVwdGgoMjIpO1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDE0ICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0wLjI1LCAwLjI1KTtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMzYsIDc4KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHAsXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0LFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCAtIDEwLFxuICAgICAgICBhbmdsZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0xODAsIDE4MCksXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZTogMC4zLFxuICAgICAgICBkdXJhdGlvbjogUGhhc2VyLk1hdGguQmV0d2VlbigzNjAsIDU2MCksXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hQbG90VmlzdWFsU3RhdGVzKCk6IHZvaWQge1xuICAgIHRoaXMuc2hhcnBMaW5rR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgcmF0aW8gPSB0aGlzLnRpbWVMaW1pdCA+IDAgPyB0aGlzLnRpbWVMZWZ0IC8gdGhpcy50aW1lTGltaXQgOiAwO1xuXG4gICAgLy8gRGV0ZXJtaW5lIHR3aW4gdGFyZ2V0IGlmIFNoYXJwIFNoZWFycyBpcyBhcm1lZFxuICAgIGxldCB0d2luSW5kZXg6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICAgIGlmICh0aGlzLnNoYXJwU2hlYXJzQXJtZWQgJiYgdGhpcy5zZWxlY3RlZFBsb3RJbmRleCAhPT0gbnVsbCkge1xuICAgICAgY29uc3Qgc2VsID0gdGhpcy5wbG90c1t0aGlzLnNlbGVjdGVkUGxvdEluZGV4XTtcbiAgICAgIGlmIChzZWwgJiYgc2VsLmlzV2VlZCAmJiAhc2VsLnBydW5lZCkge1xuICAgICAgICB0d2luSW5kZXggPSB0aGlzLmZpbmRUd2luV2VlZFRhcmdldCh0aGlzLnNlbGVjdGVkUGxvdEluZGV4KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy5wbG90VmlzdWFscykge1xuICAgICAgY29uc3QgcGxvdCA9IHRoaXMucGxvdHNbdi5pbmRleF07XG4gICAgICBpZiAoIXBsb3QpIGNvbnRpbnVlO1xuXG4gICAgICBpZiAocGxvdC5wcnVuZWQpIHtcbiAgICAgICAgdi5mbG93ZXJTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHYud2VlZE92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHYuc2VsZWN0aW9uUmluZy5zZXRTdHJva2VTdHlsZSg0LCAweGYyYzE0ZSwgMCkuc2V0RmlsbFN0eWxlKDB4ZmZlNTk5LCAwKTtcbiAgICAgICAgdi5iYWRnZUJnLnNldEFscGhhKDAuMzUpO1xuICAgICAgICB2LmJhZGdlVGV4dC5zZXRBbHBoYSgwLjM1KTtcbiAgICAgICAgdi5idXR0ZXJmbHlCYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIHYuYmFkZ2VCZy5zZXRBbHBoYSgxKTtcbiAgICAgIHYuYmFkZ2VUZXh0LnNldEFscGhhKDEpO1xuICAgICAgdi5idXR0ZXJmbHlCYWRnZS5zZXRWaXNpYmxlKHBsb3QuYnV0dGVyZmx5VmVyaWZpZWQpO1xuXG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZFBsb3RJbmRleCA9PT0gcGxvdC5pbmRleDtcbiAgICAgIGNvbnN0IGlzVHdpbiA9IHR3aW5JbmRleCA9PT0gcGxvdC5pbmRleDtcbiAgICAgIGlmIChpc1NlbGVjdGVkKSB7XG4gICAgICAgIHYuc2VsZWN0aW9uUmluZ1xuICAgICAgICAgIC5zZXRGaWxsU3R5bGUoMHhmZmU1OTksIDAuMjQpXG4gICAgICAgICAgLnNldFN0cm9rZVN0eWxlKDQsIHRoaXMuc2hhcnBTaGVhcnNBcm1lZCA/IDB4NGE3ODU2IDogMHhlOGE4MjUsIDEpO1xuICAgICAgfSBlbHNlIGlmIChpc1R3aW4pIHtcbiAgICAgICAgdi5zZWxlY3Rpb25SaW5nLnNldEZpbGxTdHlsZSgweDliZTBhOCwgMC4yKS5zZXRTdHJva2VTdHlsZSgzLCAweDRhNzg1NiwgMC45KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHYuc2VsZWN0aW9uUmluZy5zZXRGaWxsU3R5bGUoMHhmZmU1OTksIDApLnNldFN0cm9rZVN0eWxlKDQsIDB4ZjJjMTRlLCAwKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2VlZCB2aXN1YWwgcHJvZ3Jlc3Npb246IHNuZWFreSBmbG93ZXIgZGlzZ3Vpc2UgLT4gc3Byb3V0aW5nIGxlYXZlcyAtPiB0aGlzdGxlIC0+IGNob2tpbmcgYnJpYXJcbiAgICAgIGlmIChwbG90LmlzV2VlZCkge1xuICAgICAgICBpZiAodGhpcy50aW1lckNob2tlZFRyaWdnZXJlZCB8fCByYXRpbyA8PSAwKSB7XG4gICAgICAgICAgcGxvdC53ZWVkU3RhZ2UgPSAyO1xuICAgICAgICAgIHYuZmxvd2VyU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICAgIHYud2VlZE92ZXJsYXkuc2V0VmlzaWJsZSh0cnVlKS5zZXRGcmFtZSgyKTtcbiAgICAgICAgfSBlbHNlIGlmIChyYXRpbyA8PSAwLjMyKSB7XG4gICAgICAgICAgcGxvdC53ZWVkU3RhZ2UgPSAxO1xuICAgICAgICAgIHYuZmxvd2VyU3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICAgIHYud2VlZE92ZXJsYXkuc2V0VmlzaWJsZSh0cnVlKS5zZXRGcmFtZSgxKTtcbiAgICAgICAgfSBlbHNlIGlmIChyYXRpbyA8PSAwLjY1KSB7XG4gICAgICAgICAgcGxvdC53ZWVkU3RhZ2UgPSAwO1xuICAgICAgICAgIHYuZmxvd2VyU3ByaXRlLnNldFZpc2libGUodHJ1ZSkuc2V0QWxwaGEoMC43Mik7XG4gICAgICAgICAgdi53ZWVkT3ZlcmxheS5zZXRWaXNpYmxlKHRydWUpLnNldEZyYW1lKDApLnNldEFscGhhKDAuODgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIERpc2d1aXNlZCBhcyBhIGZsb3dlciBlYXJseSBvbiBzbyByZWFkaW5nIHRoZSBzZW50ZW5jZSBpcyBlc3NlbnRpYWwhXG4gICAgICAgICAgcGxvdC53ZWVkU3RhZ2UgPSAwO1xuICAgICAgICAgIHYuZmxvd2VyU3ByaXRlLnNldFZpc2libGUodHJ1ZSkuc2V0QWxwaGEoMSk7XG4gICAgICAgICAgdi53ZWVkT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdi5mbG93ZXJTcHJpdGUuc2V0VmlzaWJsZSh0cnVlKS5zZXRBbHBoYShwbG90LmNob2tlZCA/IDAuNjUgOiAxKTtcbiAgICAgICAgdi53ZWVkT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgaWYgKHBsb3QuY2hva2VkKSB7XG4gICAgICAgICAgdi5mbG93ZXJTcHJpdGUuc2V0VGludCgweGI1YTY4Zikuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdi5mbG93ZXJTcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodHdpbkluZGV4ICE9PSBudWxsICYmIHRoaXMuc2VsZWN0ZWRQbG90SW5kZXggIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IGEgPSB0aGlzLnBsb3RWaXN1YWxzW3RoaXMuc2VsZWN0ZWRQbG90SW5kZXhdO1xuICAgICAgY29uc3QgYiA9IHRoaXMucGxvdFZpc3VhbHNbdHdpbkluZGV4XTtcbiAgICAgIHRoaXMuc2hhcnBMaW5rR2Z4LmxpbmVTdHlsZSg0LCAweDRhNzg1NiwgMC44NSk7XG4gICAgICB0aGlzLnNoYXJwTGlua0dmeC5saW5lQmV0d2VlbihhLngsIGEueSwgYi54LCBiLnkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlcldlZWRDaG9rZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWVyQ2hva2VkVHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5KCdjaG9rZScpO1xuICAgIHRoaXMudmluZUdmeC5jbGVhcigpO1xuXG4gICAgY29uc3QgdW5wcnVuZWRXZWVkcyA9IHRoaXMucGxvdHMuZmlsdGVyKChwKSA9PiBwLmlzV2VlZCAmJiAhcC5wcnVuZWQpO1xuICAgIGxldCBuZXdseUNob2tlZCA9IDA7XG4gICAgdGhpcy52aW5lR2Z4LmxpbmVTdHlsZSg1LCAweDRiM2IyYywgMC44Mik7XG5cbiAgICBmb3IgKGNvbnN0IHcgb2YgdW5wcnVuZWRXZWVkcykge1xuICAgICAgY29uc3Qgd3YgPSB0aGlzLnBsb3RWaXN1YWxzW3cuaW5kZXhdO1xuICAgICAgLy8gQ2hva2UgYW4gYWRqYWNlbnQgb24tdG9waWMgZmxvd2VyIGlmIGF2YWlsYWJsZVxuICAgICAgY29uc3QgbmVpZ2hib3IgPSB0aGlzLnBsb3RzLmZpbmQoXG4gICAgICAgIChwKSA9PlxuICAgICAgICAgICFwLmlzV2VlZCAmJlxuICAgICAgICAgICFwLnBydW5lZCAmJlxuICAgICAgICAgICFwLmNob2tlZCAmJlxuICAgICAgICAgIE1hdGguYWJzKHAucm93IC0gdy5yb3cpIDw9IDEgJiZcbiAgICAgICAgICBNYXRoLmFicyhwLmNvbCAtIHcuY29sKSA8PSAxLFxuICAgICAgKTtcbiAgICAgIGlmIChuZWlnaGJvcikge1xuICAgICAgICBuZWlnaGJvci5jaG9rZWQgPSB0cnVlO1xuICAgICAgICBuZXdseUNob2tlZCArPSAxO1xuICAgICAgICBjb25zdCBudiA9IHRoaXMucGxvdFZpc3VhbHNbbmVpZ2hib3IuaW5kZXhdO1xuICAgICAgICB0aGlzLnZpbmVHZngubGluZUJldHdlZW4od3YueCwgd3YueSwgbnYueCwgbnYueSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5jaG9rZWRDb3VudCArPSBNYXRoLm1heCgxLCBuZXdseUNob2tlZCk7XG4gICAgY29uc3QgcGVuYWx0eSA9IHRoaXMuY2hva2VkQ291bnQgKiA2MDtcbiAgICB0aGlzLnNjb3JlID0gTWF0aC5tYXgoMCwgdGhpcy5zY29yZSAtIHBlbmFsdHkpO1xuICAgIHRoaXMubGV2ZWxTY29yZSA9IE1hdGgubWF4KDAsIHRoaXMubGV2ZWxTY29yZSAtIHBlbmFsdHkpO1xuXG4gICAgdGhpcy5idXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICB0ZXh0OiBgVGltZSdzIHVwISBPdmVyZ3Jvd24gd2VlZHMgY2hva2VkIG5lYXJieSBibG9vbXMgKC0ke3BlbmFsdHl9KS4gRmluaXNoIHBydW5pbmcgdG8gc2F2ZSB0aGUgYmVkIWAsXG4gICAgICB0b25lOiAnd2FybicsXG4gICAgfSk7XG5cbiAgICB0aGlzLnJlZnJlc2hQbG90VmlzdWFsU3RhdGVzKCk7XG4gICAgdGhpcy5lbWl0SHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduSGVscGVyQnV0dGVyZmx5KCk6IHZvaWQge1xuICAgIGNvbnN0IGNhbmRpZGF0ZXMgPSB0aGlzLnBsb3RzLmZpbHRlcihcbiAgICAgIChwKSA9PiAhcC5pc1dlZWQgJiYgIXAucHJ1bmVkICYmICFwLmJ1dHRlcmZseVZlcmlmaWVkLFxuICAgICk7XG4gICAgaWYgKGNhbmRpZGF0ZXMubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCB0YXJnZXQgPSBjYW5kaWRhdGVzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGNhbmRpZGF0ZXMubGVuZ3RoKV07XG4gICAgdGhpcy5idXR0ZXJmbHlUYXJnZXRJbmRleCA9IHRhcmdldC5pbmRleDtcbiAgICB0aGlzLmJ1dHRlcmZseUFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5idXR0ZXJmbHlUID0gMDtcbiAgICB0aGlzLmJ1dHRlcmZseUxhbmRlZFRpbWVyID0gMDtcblxuICAgIGNvbnN0IGZyb21MZWZ0ID0gTWF0aC5yYW5kb20oKSA8IDAuNTtcbiAgICB0aGlzLmJ1dHRlcmZseVN0YXJ0UG9zID0ge1xuICAgICAgeDogZnJvbUxlZnQgPyAtNDAgOiB0aGlzLnNjYWxlLndpZHRoICsgNDAsXG4gICAgICB5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4odGhpcy5zY2FsZS5oZWlnaHQgKiAwLjIsIHRoaXMuc2NhbGUuaGVpZ2h0ICogMC42KSxcbiAgICB9O1xuICAgIHRoaXMuYnV0dGVyZmx5U3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5idXR0ZXJmbHlTdGFydFBvcy54LCB0aGlzLmJ1dHRlcmZseVN0YXJ0UG9zLnkpXG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgdGhpcy5lbGFwc2VkU2VjICs9IGR0O1xuXG4gICAgLy8gR2VudGxlIGJyZWV6ZSBzd2F5IG9uIGFsbCBhY3RpdmUgYmxvb21zXG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMucGxvdFZpc3VhbHMpIHtcbiAgICAgIGNvbnN0IHBsb3QgPSB0aGlzLnBsb3RzW3YuaW5kZXhdO1xuICAgICAgaWYgKCFwbG90IHx8IHBsb3QucHJ1bmVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAyLjEgKyB2LnN3YXlQaGFzZSkgKiAyLjg7XG4gICAgICB2LmZsb3dlclNwcml0ZS5zZXRBbmdsZShzd2F5KTtcbiAgICAgIGlmICh2LndlZWRPdmVybGF5LnZpc2libGUpIHtcbiAgICAgICAgdi53ZWVkT3ZlcmxheS5zZXRBbmdsZSgtc3dheSAqIDEuMTUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAncHJ1bmluZycpIHtcbiAgICAgIGNvbnN0IHByZXZTdGFnZUtleSA9IHRoaXMudGltZUxlZnQgLyBNYXRoLm1heCgxLCB0aGlzLnRpbWVMaW1pdCk7XG4gICAgICBpZiAodGhpcy50aW1lTGVmdCA+IDApIHtcbiAgICAgICAgdGhpcy50aW1lTGVmdCA9IE1hdGgubWF4KDAsIHRoaXMudGltZUxlZnQgLSBkdCk7XG4gICAgICAgIGlmICh0aGlzLnRpbWVMZWZ0ID09PSAwICYmICF0aGlzLnRpbWVyQ2hva2VkVHJpZ2dlcmVkKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyV2VlZENob2tlKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgbmV4dFN0YWdlS2V5ID0gdGhpcy50aW1lTGVmdCAvIE1hdGgubWF4KDEsIHRoaXMudGltZUxpbWl0KTtcbiAgICAgICAgICBpZiAoXG4gICAgICAgICAgICAocHJldlN0YWdlS2V5ID4gMC42NSAmJiBuZXh0U3RhZ2VLZXkgPD0gMC42NSkgfHxcbiAgICAgICAgICAgIChwcmV2U3RhZ2VLZXkgPiAwLjMyICYmIG5leHRTdGFnZUtleSA8PSAwLjMyKVxuICAgICAgICAgICkge1xuICAgICAgICAgICAgdGhpcy5yZWZyZXNoUGxvdFZpc3VhbFN0YXRlcygpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBIZWxwZXIgYnV0dGVyZmx5IGxpZmVjeWNsZVxuICAgICAgaWYgKCF0aGlzLmJ1dHRlcmZseUFjdGl2ZSkge1xuICAgICAgICB0aGlzLmJ1dHRlcmZseUNvb2xkb3duIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5idXR0ZXJmbHlDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5zcGF3bkhlbHBlckJ1dHRlcmZseSgpO1xuICAgICAgICAgIHRoaXMuYnV0dGVyZmx5Q29vbGRvd24gPSAxMztcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmICh0aGlzLmJ1dHRlcmZseVRhcmdldEluZGV4ICE9PSBudWxsKSB7XG4gICAgICAgIGNvbnN0IHR2ID0gdGhpcy5wbG90VmlzdWFsc1t0aGlzLmJ1dHRlcmZseVRhcmdldEluZGV4XTtcbiAgICAgICAgY29uc3QgdHAgPSB0aGlzLnBsb3RzW3RoaXMuYnV0dGVyZmx5VGFyZ2V0SW5kZXhdO1xuICAgICAgICBpZiAoIXR2IHx8ICF0cCB8fCB0cC5wcnVuZWQpIHtcbiAgICAgICAgICB0aGlzLmJ1dHRlcmZseUFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuYnV0dGVyZmx5U3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuYnV0dGVyZmx5VCA8IDEpIHtcbiAgICAgICAgICB0aGlzLmJ1dHRlcmZseVQgPSBNYXRoLm1pbigxLCB0aGlzLmJ1dHRlcmZseVQgKyBkdCAqIDAuNTUpO1xuICAgICAgICAgIGNvbnN0IGVhc2UgPSAxIC0gTWF0aC5wb3coMSAtIHRoaXMuYnV0dGVyZmx5VCwgMyk7XG4gICAgICAgICAgY29uc3QgYnggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5idXR0ZXJmbHlTdGFydFBvcy54LCB0di54LCBlYXNlKTtcbiAgICAgICAgICBjb25zdCBieSA9XG4gICAgICAgICAgICBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5idXR0ZXJmbHlTdGFydFBvcy55LCB0di55IC0gMTIsIGVhc2UpIC1cbiAgICAgICAgICAgIE1hdGguc2luKHRoaXMuYnV0dGVyZmx5VCAqIE1hdGguUEkpICogNDg7XG4gICAgICAgICAgdGhpcy5idXR0ZXJmbHlTcHJpdGUuc2V0UG9zaXRpb24oYngsIGJ5KTtcbiAgICAgICAgICBjb25zdCBmbGFwID0gMC44ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogMTgpICogMC4yMjtcbiAgICAgICAgICBjb25zdCBiYXNlU2MgPSBQaGFzZXIuTWF0aC5DbGFtcCh0di5jZWxsU2l6ZSAvIDQyMCwgMC4xOCwgMC4zKTtcbiAgICAgICAgICB0aGlzLmJ1dHRlcmZseVNwcml0ZS5zZXRTY2FsZShiYXNlU2MgKiBmbGFwLCBiYXNlU2MpO1xuXG4gICAgICAgICAgaWYgKHRoaXMuYnV0dGVyZmx5VCA+PSAxICYmICF0cC5idXR0ZXJmbHlWZXJpZmllZCkge1xuICAgICAgICAgICAgdHAuYnV0dGVyZmx5VmVyaWZpZWQgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy5hdWRpbz8ucGxheSgnYnV0dGVyZmx5JywgeyB2b2x1bWU6IDAuNyB9KTtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25TbmlwQnVyc3QodHYueCwgdHYueSwgZmFsc2UpO1xuICAgICAgICAgICAgdGhpcy5yZWZyZXNoUGxvdFZpc3VhbFN0YXRlcygpO1xuICAgICAgICAgICAgdGhpcy5idXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgICAgICAgIHRleHQ6IGBcdUQ4M0VcdUREOEIgQSBoZWxwZXIgYnV0dGVyZmx5IGhpZ2hsaWdodGVkIFBsb3QgJHt0cC5pbmRleCArIDF9IGFzIG9uLXRvcGljIWAsXG4gICAgICAgICAgICAgIHRvbmU6ICdpbmZvJyxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgdGhpcy5lbWl0SHVkKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuYnV0dGVyZmx5TGFuZGVkVGltZXIgKz0gZHQ7XG4gICAgICAgICAgY29uc3QgZmxhcCA9IDAuODggKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiA4KSAqIDAuMTI7XG4gICAgICAgICAgY29uc3QgYmFzZVNjID0gUGhhc2VyLk1hdGguQ2xhbXAodHYuY2VsbFNpemUgLyA0MjAsIDAuMTgsIDAuMyk7XG4gICAgICAgICAgdGhpcy5idXR0ZXJmbHlTcHJpdGUuc2V0U2NhbGUoYmFzZVNjICogZmxhcCwgYmFzZVNjKTtcbiAgICAgICAgICBpZiAodGhpcy5idXR0ZXJmbHlMYW5kZWRUaW1lciA+IDIuNikge1xuICAgICAgICAgICAgLy8gRmx1dHRlciBhd2F5IHVwd2FyZFxuICAgICAgICAgICAgdGhpcy5idXR0ZXJmbHlTcHJpdGUueSAtPSBkdCAqIDEzMDtcbiAgICAgICAgICAgIHRoaXMuYnV0dGVyZmx5U3ByaXRlLnggKz0gZHQgKiA0NTtcbiAgICAgICAgICAgIGlmICh0aGlzLmJ1dHRlcmZseVNwcml0ZS55IDwgLTUwKSB7XG4gICAgICAgICAgICAgIHRoaXMuYnV0dGVyZmx5QWN0aXZlID0gZmFsc2U7XG4gICAgICAgICAgICAgIHRoaXMuYnV0dGVyZmx5U3ByaXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIC8vIFRocm90dGxlZCBIVUQgdGltZXIgcmVmcmVzaCBkdXJpbmcgcHJ1bmluZ1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAncHJ1bmluZycgJiYgTWF0aC5mbG9vcih0aGlzLmVsYXBzZWRTZWMgKiA0KSAhPT0gTWF0aC5mbG9vcigodGhpcy5lbGFwc2VkU2VjIC0gZHQpICogNCkpIHtcbiAgICAgIHRoaXMuZW1pdEh1ZCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRIdWRTbmFwc2hvdCgpOiBIdWRTbmFwc2hvdCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IHdlZWRzUmVtYWluaW5nID0gdGhpcy5wbG90cy5maWx0ZXIoKHApID0+IHAuaXNXZWVkICYmICFwLnBydW5lZCkubGVuZ3RoO1xuICAgIGNvbnN0IHRvdGFsV2VlZHMgPSB0aGlzLnBsb3RzLmZpbHRlcigocCkgPT4gcC5pc1dlZWQpLmxlbmd0aDtcbiAgICBjb25zdCBzZWxlY3RlZFBsb3QgPVxuICAgICAgdGhpcy5zZWxlY3RlZFBsb3RJbmRleCAhPT0gbnVsbCA/IHRoaXMucGxvdHNbdGhpcy5zZWxlY3RlZFBsb3RJbmRleF0gPz8gbnVsbCA6IG51bGw7XG5cbiAgICByZXR1cm4ge1xuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICB0b3RhbExldmVsczogTEVWRUxTLmxlbmd0aCxcbiAgICAgIGxldmVsVGl0bGU6IGxldmVsLnRpdGxlLFxuICAgICAgZ3JhZGVUYWc6IGxldmVsLmdyYWRlVGFnLFxuICAgICAgdG9waWNTZW50ZW5jZTogbGV2ZWwudG9waWNTZW50ZW5jZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICB0aW1lTGVmdDogdGhpcy50aW1lTGVmdCxcbiAgICAgIHRpbWVMaW1pdDogdGhpcy50aW1lTGltaXQsXG4gICAgICB3ZWVkc1JlbWFpbmluZyxcbiAgICAgIHRvdGFsV2VlZHMsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgc2hhcnBTaGVhcnNDaGFyZ2U6IHRoaXMuc2hhcnBTaGVhcnNDaGFyZ2UsXG4gICAgICBzaGFycFNoZWFyc0FybWVkOiB0aGlzLnNoYXJwU2hlYXJzQXJtZWQsXG4gICAgICBzZWxlY3RlZFBsb3RJbmRleDogdGhpcy5zZWxlY3RlZFBsb3RJbmRleCxcbiAgICAgIHNlbGVjdGVkUGxvdCxcbiAgICAgIGNvbmNsdXNpb25zOiB0aGlzLmFjdGl2ZUNvbmNsdXNpb25zLFxuICAgICAgY2hva2VkQ291bnQ6IHRoaXMuY2hva2VkQ291bnQsXG4gICAgICBtaXN0YWtlc1RoaXNMZXZlbDogdGhpcy5taXN0YWtlc1RoaXNMZXZlbCxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvPy5pc011dGVkKCkgPz8gZmFsc2UsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBlbWl0SHVkKCk6IHZvaWQge1xuICAgIHRoaXMuYnVzLmVtaXQoJ2h1ZCcsIHRoaXMuZ2V0SHVkU25hcHNob3QoKSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJy4vaW5kZXguanMnXG5cbmV4cG9ydCB7IEV2ZW50RW1pdHRlciB9XG5leHBvcnQgZGVmYXVsdCBFdmVudEVtaXR0ZXJcbiIsICJpbXBvcnQgdHlwZSB7IExldmVsRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxEYXRhW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICB0aXRsZTogJ0J1c3kgSG9uZXliZWVzJyxcbiAgICBncmFkZVRhZzogJ0dyYWRlIDMnLFxuICAgIGNvbHM6IDMsXG4gICAgcm93czogMixcbiAgICB0aW1lTGltaXQ6IDc1LFxuICAgIHRvcGljU2VudGVuY2U6ICdIb25leWJlZXMgd29yayB0b2dldGhlciBhcyBhIHRlYW0gdG8ga2VlcCB0aGVpciBoaXZlIHRocml2aW5nLicsXG4gICAgcGxvdHM6IFtcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ1dvcmtlciBiZWVzIGZseSBmcm9tIGZsb3dlciB0byBmbG93ZXIgY29sbGVjdGluZyBzd2VldCBuZWN0YXIgYW5kIHBvbGxlbi4nLFxuICAgICAgICBpc1dlZWQ6IGZhbHNlLFxuICAgICAgICByZWFzb246ICdUaGlzIHNob3dzIGhvdyB3b3JrZXIgYmVlcyBoZWxwIGZlZWQgdGhlIGhpdmUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdNeSBjb3VzaW4gaGFzIGEgYnJpZ2h0IHllbGxvdyBiaWN5Y2xlIHdpdGggYSBzaGlueSBzaWx2ZXIgYmVsbC4nLFxuICAgICAgICBpc1dlZWQ6IHRydWUsXG4gICAgICAgIHJlYXNvbjogJ0EgeWVsbG93IGJpY3ljbGUgaXMgb2ZmLXRvcGljXHUyMDE0aXQgaGFzIG5vdGhpbmcgdG8gZG8gd2l0aCBob25leWJlZXMhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdTY291dCBiZWVzIHBlcmZvcm0gYSB3YWdnbGUgZGFuY2UgdG8gc2hvdyBvdGhlcnMgd2hlcmUgdG8gZmluZCBibG9zc29tcy4nLFxuICAgICAgICBpc1dlZWQ6IGZhbHNlLFxuICAgICAgICByZWFzb246ICdUaGlzIGV4cGxhaW5zIGhvdyBiZWVzIGNvbW11bmljYXRlIHRvIHdvcmsgdG9nZXRoZXIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdOdXJzZSBiZWVzIGNhcmVmdWxseSBmZWVkIGFuZCB3YXJtIHRoZSB0aW55IGJhYnkgYmVlcyBpbnNpZGUgdGhlIGNvbWIuJyxcbiAgICAgICAgaXNXZWVkOiBmYWxzZSxcbiAgICAgICAgcmVhc29uOiAnVGhpcyBkZXNjcmliZXMgYW5vdGhlciB0ZWFtd29yayBqb2IgaW5zaWRlIHRoZSBoaXZlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiAnU3BpZGVycyBzcGluIHN0aWNreSB3ZWJzIGluIHNoYWR5IGNvcm5lcnMgb2YgdGhlIHBvcmNoLicsXG4gICAgICAgIGlzV2VlZDogdHJ1ZSxcbiAgICAgICAgcmVhc29uOiAnU3BpZGVycyBzcGlubmluZyB3ZWJzIGRyaWZ0cyBhd2F5IGZyb20gaG9uZXliZWUgdGVhbXdvcmsuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdHdWFyZCBiZWVzIHdhdGNoIHRoZSBoaXZlIGVudHJhbmNlIHRvIGtlZXAgaHVuZ3J5IGludHJ1ZGVycyBhd2F5LicsXG4gICAgICAgIGlzV2VlZDogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ1RoaXMgc2hvd3MgaG93IGd1YXJkIGJlZXMgcHJvdGVjdCB0aGVpciB0ZWFtLicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY29uY2x1c2lvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ0JlY2F1c2UgZXZlcnkgYmVlIGRvZXMgaXRzIGpvYiwgdGhlIHdob2xlIGhpdmUgc3RheXMgaGVhbHRoeSBhbmQgc3Ryb25nLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdTcG90IG9uISBUaGlzIHdyYXBzIHVwIGhvdyBob25leWJlZSB0ZWFtd29yayBrZWVwcyB0aGUgaGl2ZSB0aHJpdmluZy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ0hvbmV5IHRhc3RlcyBkZWxpY2lvdXMgZHJpenpsZWQgb3ZlciB3YXJtIGJ1dHRlcm1pbGsgcGFuY2FrZXMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdUaGF0IGZvY3VzZXMgb24gZWF0aW5nIHBhbmNha2VzIGluc3RlYWQgb2Ygd3JhcHBpbmcgdXAgYmVlIHRlYW13b3JrLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiAnU29tZSBidW1ibGViZWVzIGhhdmUgZnV6enkgYmxhY2stYW5kLXllbGxvdyBzdHJpcGVzIG9uIHRoZWlyIGJhY2tzLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnVGhhdCBpbnRyb2R1Y2VzIGEgbmV3IGRldGFpbCBhYm91dCBidW1ibGViZWVzIGluc3RlYWQgb2YgY29uY2x1ZGluZy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgdGl0bGU6ICdQbGF5ZnVsIFNlYSBPdHRlcnMnLFxuICAgIGdyYWRlVGFnOiAnR3JhZGUgMycsXG4gICAgY29sczogMyxcbiAgICByb3dzOiAyLFxuICAgIHRpbWVMaW1pdDogNzUsXG4gICAgdG9waWNTZW50ZW5jZTogJ1NlYSBvdHRlcnMgaGF2ZSBjbGV2ZXIgd2F5cyBvZiBzdXJ2aXZpbmcgaW4gY2hpbGx5IG9jZWFuIHdhdGVycy4nLFxuICAgIHBsb3RzOiBbXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdUaGVpciB0aGljaywgd2F0ZXJwcm9vZiBmdXIgdHJhcHMgdGlueSBhaXIgYnViYmxlcyB0byBrZWVwIHRoZW0gd2FybS4nLFxuICAgICAgICBpc1dlZWQ6IGZhbHNlLFxuICAgICAgICByZWFzb246ICdXYXJtIGZ1ciBkaXJlY3RseSBleHBsYWlucyBob3cgc2VhIG90dGVycyBzdXJ2aXZlIGNvbGQgd2F0ZXIuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdPdHRlcnMgZmxvYXQgb24gdGhlaXIgYmFja3MgYW5kIGNyYWNrIG9wZW4gY2xhbXMgdXNpbmcgZmxhdCByb2Nrcy4nLFxuICAgICAgICBpc1dlZWQ6IGZhbHNlLFxuICAgICAgICByZWFzb246ICdVc2luZyByb2NrIHRvb2xzIGlzIGEgY2xldmVyIG9jZWFuIHN1cnZpdmFsIHNraWxsLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiAnRGVzZXJ0IGNhbWVscyBzdG9yZSBmYXQgaW4gdGhlaXIgaHVtcHMgZm9yIGxvbmcgZHJ5IGpvdXJuZXlzLicsXG4gICAgICAgIGlzV2VlZDogdHJ1ZSxcbiAgICAgICAgcmVhc29uOiAnRGVzZXJ0IGNhbWVscyBhcmUgYSB0b3RhbGx5IGRpZmZlcmVudCBhbmltYWwgYW5kIGhhYml0YXQhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdUaGV5IHdyYXAgdGhlbXNlbHZlcyBpbiBnaWFudCBrZWxwIGxlYXZlcyBzbyB0aGV5IGRvIG5vdCBkcmlmdCBhd2F5IHdoaWxlIG5hcHBpbmcuJyxcbiAgICAgICAgaXNXZWVkOiBmYWxzZSxcbiAgICAgICAgcmVhc29uOiAnV3JhcHBpbmcgaW4ga2VscCBpcyBhIGNsZXZlciBzdXJ2aXZhbCBoYWJpdCBhdCBzZWEuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdMYXN0IFNhdHVyZGF5IG91ciBjbGFzcyBwYWludGVkIGJsdWUgd2F2ZXMgd2l0aCB3YXRlcmNvbG9yIGJydXNoZXMuJyxcbiAgICAgICAgaXNXZWVkOiB0cnVlLFxuICAgICAgICByZWFzb246ICdQYWludGluZyB3YXZlcyBpbiBhcnQgY2xhc3MgaXMgdW5yZWxhdGVkIHRvIHNlYSBvdHRlciBzdXJ2aXZhbC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ1dlYmJlZCBoaW5kIGZlZXQgaGVscCBzZWEgb3R0ZXJzIGRpdmUgcXVpY2tseSB0byBjYXRjaCBzZWEgdXJjaGlucy4nLFxuICAgICAgICBpc1dlZWQ6IGZhbHNlLFxuICAgICAgICByZWFzb246ICdXZWJiZWQgZmVldCBoZWxwIG90dGVycyBodW50IGFuZCBzdXJ2aXZlIGluIHRoZSBvY2Vhbi4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNvbmNsdXNpb25zOiBbXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdXaXRoIHdhcm0gZnVyIGFuZCBzbWFydCBoYWJpdHMsIHNlYSBvdHRlcnMgYXJlIHdlbGwgc3VpdGVkIGZvciBjb2xkIHNlYXMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICBmZWVkYmFjazogJ1dvbmRlcmZ1bCB3cmFwLXVwISBJdCBlY2hvZXMgdGhlIHRvcGljIG9mIGNsZXZlciBvY2VhbiBzdXJ2aXZhbC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ0NsYW1zaGVsbHMgY2FuIGJlIGNvbGxlY3RlZCBhbG9uZyBzYW5keSBiZWFjaGVzIGF0IGxvdyB0aWRlLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnQ29sbGVjdGluZyBzaGVsbHMgZHJpZnRzIGF3YXkgZnJvbSB0aGUgc2VhIG90dGVyIG1haW4gaWRlYS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ1Blbmd1aW5zIGFsc28gbG92ZSBzbGlkaW5nIGFjcm9zcyBpY3kgc2xvcGVzIGluIEFudGFyY3RpY2EuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdCcmluZ2luZyB1cCBwZW5ndWlucyBzdGFydHMgYSBicmFuZC1uZXcgdG9waWMgaW5zdGVhZCBvZiBjb25jbHVkaW5nLicsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICB0aXRsZTogJ0JhY2t5YXJkIEJpcmRob3VzZXMnLFxuICAgIGdyYWRlVGFnOiAnR3JhZGUgNCcsXG4gICAgY29sczogNCxcbiAgICByb3dzOiAyLFxuICAgIHRpbWVMaW1pdDogODAsXG4gICAgdG9waWNTZW50ZW5jZTogJ0J1aWxkaW5nIGEgc2FmZSBiaXJkaG91c2UgcmVxdWlyZXMgdGhvdWdodGZ1bCBwbGFubmluZyBhbmQgc3R1cmR5IG1hdGVyaWFscy4nLFxuICAgIHBsb3RzOiBbXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdVbnRyZWF0ZWQgY2VkYXIgd29vZCByZXNpc3RzIHJhaW4gd2l0aG91dCBoYXJtaW5nIHRoZSBuZXN0aW5nIGJpcmRzLicsXG4gICAgICAgIGlzV2VlZDogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ0Nob29zaW5nIGNlZGFyIHdvb2QgaXMgYSBrZXkgc3R1cmR5IG1hdGVyaWFsIGZvciBhIHNhZmUgYmlyZGhvdXNlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiAnU21hbGwgZHJhaW5hZ2UgaG9sZXMgaW4gdGhlIGZsb29yIGtlZXAgdGhlIG5lc3QgZHJ5IGR1cmluZyBzcHJpbmcgc3Rvcm1zLicsXG4gICAgICAgIGlzV2VlZDogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ0RyYWluYWdlIGhvbGVzIGFyZSB0aG91Z2h0ZnVsIHNhZmV0eSBwbGFubmluZy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ1NxdWlycmVscyBsb3ZlIGJ1cnlpbmcgYWNvcm5zIHVuZGVybmVhdGggb3VyIG9hayB0cmVlIGluIE9jdG9iZXIuJyxcbiAgICAgICAgaXNXZWVkOiB0cnVlLFxuICAgICAgICByZWFzb246ICdTcXVpcnJlbHMgYnVyeWluZyBhY29ybnMgZG9lcyBub3QgZXhwbGFpbiBob3cgdG8gYnVpbGQgYSBiaXJkaG91c2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdUaGUgZW50cmFuY2UgaG9sZSBzaG91bGQgbWF0Y2ggdGhlIHNpemUgb2YgdGhlIGJpcmQgeW91IGhvcGUgdG8gaW52aXRlLicsXG4gICAgICAgIGlzV2VlZDogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ1NpemluZyB0aGUgZW50cmFuY2Uga2VlcHMgbGFyZ2VyIHByZWRhdG9ycyBvdXQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdBIHNsYW50ZWQgcm9vZiB3aXRoIGEgd2lkZSBvdmVyaGFuZyBzaGllbGRzIGJhYnkgY2hpY2tzIGZyb20gaG90IHN1bi4nLFxuICAgICAgICBpc1dlZWQ6IGZhbHNlLFxuICAgICAgICByZWFzb246ICdBIHNsYW50ZWQgcm9vZiBwcm90ZWN0cyB0aGUgYmlyZHMgaW5zaWRlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiAnTXkgZ3JhbmRtb3RoZXIgYmFrZXMgY2lubmFtb24gcm9sbHMgZXZlcnkgU3VuZGF5IG1vcm5pbmcuJyxcbiAgICAgICAgaXNXZWVkOiB0cnVlLFxuICAgICAgICByZWFzb246ICdCYWtpbmcgY2lubmFtb24gcm9sbHMgaXMgY29tcGxldGVseSBvZmYtdG9waWMhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdNb3VudGluZyB0aGUgaG91c2UgaGlnaCBvbiBhIHNtb290aCBwb2xlIGhlbHBzIHByb3RlY3QgaXQgZnJvbSBjbGltYmluZyBjYXRzLicsXG4gICAgICAgIGlzV2VlZDogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ0NhcmVmdWwgbW91bnRpbmcga2VlcHMgdGhlIGJpcmRob3VzZSBzYWZlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiAnT3N0cmljaGVzIGFyZSB0aGUgdGFsbGVzdCBiaXJkcyBvbiBFYXJ0aCBhbmQgY2Fubm90IGZseS4nLFxuICAgICAgICBpc1dlZWQ6IHRydWUsXG4gICAgICAgIHJlYXNvbjogJ0EgcmFuZG9tIGZhY3QgYWJvdXQgb3N0cmljaGVzIGRyaWZ0cyBhd2F5IGZyb20gYnVpbGRpbmcgYmlyZGhvdXNlcy4nLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNvbmNsdXNpb25zOiBbXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdUYWtpbmcgdGltZSB0byBwbGFuIGFuZCBidWlsZCBjYXJlZnVsbHkgY3JlYXRlcyBhIGNvenksIHNlY3VyZSBob21lIGZvciBiYWNreWFyZCBiaXJkcy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnQ3Jpc3AgY29uY2x1c2lvbiEgSXQgYnJpbmdzIHRvZ2V0aGVyIHBsYW5uaW5nLCBtYXRlcmlhbHMsIGFuZCBzYWZldHkuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdDZWRhciB0cmVlcyBncm93IHZlcnkgdGFsbCBpbiByYWlueSBub3J0aHdlc3Rlcm4gZm9yZXN0cy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazogJ1RoYXQgZm9jdXNlcyB0b28gbmFycm93bHkgb24gY2VkYXIgZm9yZXN0cyBpbnN0ZWFkIG9mIHRoZSBiaXJkaG91c2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdCbHVlIGpheXMgaGF2ZSBsb3VkIGNhbGxzIHRoYXQgZWNobyBhY3Jvc3MgdGhlIHBhcmsuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdUaGF0IGFkZHMgYW4gdW5yZWxhdGVkIGJpcmQgZmFjdCBpbnN0ZWFkIG9mIHdyYXBwaW5nIHVwIHRoZSBwYXJhZ3JhcGguJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIHRpdGxlOiAnSG93IFZvbGNhbm9lcyBFcnVwdCcsXG4gICAgZ3JhZGVUYWc6ICdHcmFkZSA0JyxcbiAgICBjb2xzOiA0LFxuICAgIHJvd3M6IDIsXG4gICAgdGltZUxpbWl0OiA4MCxcbiAgICB0b3BpY1NlbnRlbmNlOiAnRGVlcCB1bmRlcmdyb3VuZCBwcmVzc3VyZSBjYXVzZXMgYSB2b2xjYW5vIHRvIGVydXB0IHdpdGggZHJhbWF0aWMgZm9yY2UuJyxcbiAgICBwbG90czogW1xuICAgICAge1xuICAgICAgICB0ZXh0OiAnSW50ZW5zZSBoZWF0IGJlbmVhdGggRWFydGhcdTIwMTlzIGNydXN0IG1lbHRzIHNvbGlkIHJvY2sgaW50byBnbG93aW5nIG1hZ21hLicsXG4gICAgICAgIGlzV2VlZDogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ01hZ21hIGZvcm1hdGlvbiBpcyB0aGUgZmlyc3Qgc3RlcCBpbiBhIHZvbGNhbmljIGVydXB0aW9uLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiAnVHJhcHBlZCBnYXMgYnViYmxlcyBleHBhbmQgaW5zaWRlIHRoZSBtYWdtYSBsaWtlIGEgc2hha2VuIGJvdHRsZSBvZiBzb2RhLicsXG4gICAgICAgIGlzV2VlZDogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ0V4cGFuZGluZyBnYXNlcyBleHBsYWluIGhvdyB1bmRlcmdyb3VuZCBwcmVzc3VyZSBidWlsZHMuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdNb3N0IGdsYWNpZXJzIG1vdmUgc2xvd2x5IGRvd24gbW91bnRhaW4gdmFsbGV5cyBvdmVyIGh1bmRyZWRzIG9mIHllYXJzLicsXG4gICAgICAgIGlzV2VlZDogdHJ1ZSxcbiAgICAgICAgcmVhc29uOiAnR2xhY2llcnMgbW92aW5nIGRvd24gdmFsbGV5cyBpcyBvZmYtdG9waWMgZm9yIHZvbGNhbmljIGVydXB0aW9ucy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ1Jpc2luZyBtYWdtYSBwdXNoZXMgdXB3YXJkIHRocm91Z2ggY3JhY2tzIGFuZCB2ZW50cyBpbiB0aGUgbW91bnRhaW4uJyxcbiAgICAgICAgaXNXZWVkOiBmYWxzZSxcbiAgICAgICAgcmVhc29uOiAnVGhpcyBzaG93cyBtYWdtYSB0cmF2ZWxpbmcgdXAgdW5kZXIgcHJlc3N1cmUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdXaGVuIHByZXNzdXJlIGJlY29tZXMgdG9vIGdyZWF0LCBsYXZhIGFuZCBhc2ggYnVyc3Qgb3V0IG9mIHRoZSBjcmF0ZXIuJyxcbiAgICAgICAgaXNXZWVkOiBmYWxzZSxcbiAgICAgICAgcmVhc29uOiAnVGhpcyBkaXJlY3RseSBkZXNjcmliZXMgdGhlIGZvcmNlZnVsIGVydXB0aW9uLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiAnSSB3b3JlIG15IHJlZCBoaWtpbmcgYm9vdHMgb24gb3VyIGZhbWlseSBjYW1waW5nIHRyaXAgbGFzdCBKdWx5LicsXG4gICAgICAgIGlzV2VlZDogdHJ1ZSxcbiAgICAgICAgcmVhc29uOiAnQSBwZXJzb25hbCBzdG9yeSBhYm91dCBoaWtpbmcgYm9vdHMgZG9lcyBub3QgYmVsb25nIGhlcmUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdTb21lIHZvbGNhbm9lcyBydW1ibGUgd2l0aCBzbWFsbCBlYXJ0aHF1YWtlcyByaWdodCBiZWZvcmUgdGhleSBibG93LicsXG4gICAgICAgIGlzV2VlZDogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ1ByZS1lcnVwdGlvbiBydW1ibGVzIGFyZSBjYXVzZWQgYnkgcmlzaW5nIG1hZ21hIHByZXNzdXJlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiAnRGlhbW9uZHMgYXJlIHRoZSBoYXJkZXN0IG5hdHVyYWwgbWluZXJhbHMgdXNlZCBpbiBqZXdlbHJ5LicsXG4gICAgICAgIGlzV2VlZDogdHJ1ZSxcbiAgICAgICAgcmVhc29uOiAnRGlhbW9uZHMgaW4gamV3ZWxyeSBkcmlmdHMgYXdheSBmcm9tIGhvdyB2b2xjYW5vZXMgZXJ1cHQuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjb25jbHVzaW9uczogW1xuICAgICAge1xuICAgICAgICB0ZXh0OiAnQWxsIHRoYXQgaGVhdCBhbmQgdHJhcHBlZCBnYXMgbWFrZSB2b2xjYW5pYyBlcnVwdGlvbnMgb25lIG9mIG5hdHVyZVx1MjAxOXMgbWlnaHRpZXN0IGRpc3BsYXlzLicsXG4gICAgICAgIGlzQ29ycmVjdDogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6ICdTdHJvbmcgZmluaXNoISBJdCB0aWVzIGJhY2sgdG8gdW5kZXJncm91bmQgcHJlc3N1cmUgYW5kIGRyYW1hdGljIGZvcmNlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiAnU29kYSB0YXN0ZXMgZml6enkgYmVjYXVzZSBjYXJib24gZGlveGlkZSBpcyBkaXNzb2x2ZWQgaW4gdGhlIGRyaW5rLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnVGhhdCB3YW5kZXJzIG9mZiBpbnRvIGV4cGxhaW5pbmcgc29kYSBpbnN0ZWFkIG9mIHZvbGNhbm9lcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ01hbnkgdG91cmlzdHMgZW5qb3kgdGFraW5nIHBob3RvZ3JhcGhzIG9mIHNub3d5IG1vdW50YWluIHBlYWtzLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnVG91cmlzbSBwaG90b2dyYXBoeSBkb2VzIG5vdCB3cmFwIHVwIGhvdyB2b2xjYW5vZXMgZXJ1cHQuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIHRpdGxlOiAnVGhlIEVuZGxlc3MgV2F0ZXIgQ3ljbGUnLFxuICAgIGdyYWRlVGFnOiAnR3JhZGUgNScsXG4gICAgY29sczogMyxcbiAgICByb3dzOiAzLFxuICAgIHRpbWVMaW1pdDogODUsXG4gICAgdG9waWNTZW50ZW5jZTogJ0VhcnRoXHUyMDE5cyB3YXRlciB0cmF2ZWxzIGluIGFuIGVuZGxlc3MgY3ljbGUgYmV0d2VlbiBsYW5kLCBvY2VhbnMsIGFuZCBza3kuJyxcbiAgICBwbG90czogW1xuICAgICAge1xuICAgICAgICB0ZXh0OiAnV2FybSBzdW5saWdodCB0dXJucyBsaXF1aWQgd2F0ZXIgZnJvbSBsYWtlcyBhbmQgc2VhcyBpbnRvIGludmlzaWJsZSB2YXBvci4nLFxuICAgICAgICBpc1dlZWQ6IGZhbHNlLFxuICAgICAgICByZWFzb246ICdFdmFwb3JhdGlvbiBpcyBhIGNvcmUgc3RhZ2Ugb2YgdGhlIHdhdGVyIGN5Y2xlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiAnQXMgd2F0ZXIgdmFwb3IgcmlzZXMgaW50byBjb29sZXIgYWlyLCBpdCBjb25kZW5zZXMgaW50byBkcmlmdGluZyBjbG91ZHMuJyxcbiAgICAgICAgaXNXZWVkOiBmYWxzZSxcbiAgICAgICAgcmVhc29uOiAnQ29uZGVuc2F0aW9uIG1vdmVzIHdhdGVyIGludG8gdGhlIHNreS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ0p1cGl0ZXIgaGFzIGEgZ2lhbnQgc3dpcmxpbmcgc3Rvcm0gY2FsbGVkIHRoZSBHcmVhdCBSZWQgU3BvdC4nLFxuICAgICAgICBpc1dlZWQ6IHRydWUsXG4gICAgICAgIHJlYXNvbjogJ1N0b3JtcyBvbiBKdXBpdGVyIGFyZSBvZmYtdG9waWMgZm9yIEVhcnRoXHUyMDE5cyB3YXRlciBjeWNsZS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ0hlYXZ5IGNsb3VkIGRyb3BsZXRzIGV2ZW50dWFsbHkgZmFsbCBiYWNrIHRvIHRoZSBncm91bmQgYXMgcmFpbiBvciBzbm93LicsXG4gICAgICAgIGlzV2VlZDogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ1ByZWNpcGl0YXRpb24gcmV0dXJucyB3YXRlciBmcm9tIHRoZSBza3kgdG8gdGhlIGxhbmQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdSYWlud2F0ZXIgdHJpY2tsZXMgaW50byBzdHJlYW1zIGFuZCByaXZlcnMgdGhhdCBmbG93IHN0ZWFkaWx5IHRvd2FyZCB0aGUgb2NlYW4uJyxcbiAgICAgICAgaXNXZWVkOiBmYWxzZSxcbiAgICAgICAgcmVhc29uOiAnQ29sbGVjdGlvbiBicmluZ3Mgd2F0ZXIgYmFjayB0byB0aGUgc2Vhcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ015IHVtYnJlbGxhIGJyb2tlIGR1cmluZyBhIHdpbmR5IHdhbGsgaG9tZSBmcm9tIHNvY2NlciBwcmFjdGljZS4nLFxuICAgICAgICBpc1dlZWQ6IHRydWUsXG4gICAgICAgIHJlYXNvbjogJ0EgYnJva2VuIHVtYnJlbGxhIGFuZWNkb3RlIGRyaWZ0cyBhd2F5IGZyb20gdGhlIHNjaWVudGlmaWMgY3ljbGUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdTb21lIG1vaXN0dXJlIHNvYWtzIGRlZXAgaW50byB0aGUgc29pbCB0byByZWZpbGwgdW5kZXJncm91bmQgYXF1aWZlcnMuJyxcbiAgICAgICAgaXNXZWVkOiBmYWxzZSxcbiAgICAgICAgcmVhc29uOiAnR3JvdW5kd2F0ZXIgcmVjaGFyZ2UgaXMgcGFydCBvZiB3YXRlclx1MjAxOXMgam91cm5leSB0aHJvdWdoIGxhbmQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdTYWlsYm9hdHMgdXNlIGNsb3RoIHNhaWxzIHRvIGNhdGNoIGJyZWV6ZXMgYWNyb3NzIGNhbG0gaGFyYm9ycy4nLFxuICAgICAgICBpc1dlZWQ6IHRydWUsXG4gICAgICAgIHJlYXNvbjogJ0hvdyBzYWlsYm9hdHMgd29yayBkb2VzIG5vdCBkZXNjcmliZSB0aGUgd2F0ZXIgY3ljbGUuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdQbGFudHMgYWxzbyByZWxlYXNlIHdhdGVyIHZhcG9yIGJhY2sgaW50byB0aGUgYWlyIHRocm91Z2ggdGhlaXIgbGVhdmVzLicsXG4gICAgICAgIGlzV2VlZDogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ1RyYW5zcGlyYXRpb24gaXMgYW5vdGhlciBrZXkgcGFydCBvZiB0aGUgd2F0ZXIgY3ljbGUuJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjb25jbHVzaW9uczogW1xuICAgICAge1xuICAgICAgICB0ZXh0OiAnVGhyb3VnaCBldmFwb3JhdGlvbiwgY2xvdWRzLCBhbmQgcmFpbiwgdGhlIHNhbWUgd2F0ZXIga2VlcHMgbW92aW5nIGFyb3VuZCBvdXIgcGxhbmV0IGZvcmV2ZXIuJyxcbiAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICBmZWVkYmFjazogJ0V4Y2VsbGVudCBjb25jbHVzaW9uISBJdCBzdW1tYXJpemVzIHRoZSBjb250aW51b3VzIGpvdXJuZXkgY2xlYW5seS4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ1Nub3dmbGFrZXMgYWx3YXlzIGhhdmUgc2l4IGRlbGljYXRlIHBvaW50cyB3aGVuIHNlZW4gdW5kZXIgYSBsZW5zLicsXG4gICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgIGZlZWRiYWNrOiAnVGhhdCB6b29tcyBpbiBvbiBzbm93Zmxha2Ugc2hhcGVzIGluc3RlYWQgb2Ygd3JhcHBpbmcgdXAgdGhlIHdob2xlIGN5Y2xlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiAnRHJpbmtpbmcgZWlnaHQgZ2xhc3NlcyBvZiB3YXRlciBlYWNoIGRheSBoZWxwcyBhdGhsZXRlcyBzdGF5IGVuZXJnaXplZC4nLFxuICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICBmZWVkYmFjazogJ0hlYWx0aCBhZHZpY2UgYWJvdXQgaHlkcmF0aW9uIHNoaWZ0cyB0byBhIGRpZmZlcmVudCB0b3BpYy4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgdGl0bGU6ICdSZWFkaW5nIERvZyBCb2R5IExhbmd1YWdlJyxcbiAgICBncmFkZVRhZzogJ0dyYWRlIDUnLFxuICAgIGNvbHM6IDMsXG4gICAgcm93czogMyxcbiAgICB0aW1lTGltaXQ6IDg1LFxuICAgIHRvcGljU2VudGVuY2U6ICdEb2dzIHVzZSBjbGVhciBib2R5IHNpZ25hbHMgdG8gc2hhcmUgdGhlaXIgZmVlbGluZ3Mgd2l0aG91dCBzcGVha2luZyBhIHdvcmQuJyxcbiAgICBwbG90czogW1xuICAgICAge1xuICAgICAgICB0ZXh0OiAnQSBsb29zZSwgc3dlZXBpbmcgdGFpbCB3YWcgYW5kIHJlbGF4ZWQgZWFycyB1c3VhbGx5IG1lYW4gYSBkb2cgZmVlbHMgZnJpZW5kbHkuJyxcbiAgICAgICAgaXNXZWVkOiBmYWxzZSxcbiAgICAgICAgcmVhc29uOiAnVGFpbCBhbmQgZWFyIHBvc3R1cmUgYXJlIGNsYXNzaWMgZG9nIGJvZHkgc2lnbmFscy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ1doZW4gYSBwdXAgYm93cyBsb3cgb24gaXRzIGZyb250IHBhd3MsIGl0IGlzIGludml0aW5nIHlvdSB0byBwbGF5LicsXG4gICAgICAgIGlzV2VlZDogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ0EgcGxheSBib3cgY29tbXVuaWNhdGVzIGpveWZ1bCBpbnRlbnQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdWZXRlcmluYXJpYW5zIGdvIHRvIGNvbGxlZ2UgZm9yIG1hbnkgeWVhcnMgdG8gc3R1ZHkgYW5pbWFsIG1lZGljaW5lLicsXG4gICAgICAgIGlzV2VlZDogdHJ1ZSxcbiAgICAgICAgcmVhc29uOiAnVmV0IHNjaG9vbCB0cmFpbmluZyBpcyBvZmYtdG9waWMgZm9yIGRvZyBib2R5IGxhbmd1YWdlLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiAnVHVja2VkIHRhaWxzIGFuZCBmbGF0dGVuZWQgZWFycyBzaG93IHRoYXQgYSBkb2cgaXMgbmVydm91cyBvciBzY2FyZWQuJyxcbiAgICAgICAgaXNXZWVkOiBmYWxzZSxcbiAgICAgICAgcmVhc29uOiAnVGhlc2UgYm9keSBzaWduYWxzIGNsZWFybHkgZXhwcmVzcyBmZWFyIG9yIG5lcnZvdXNuZXNzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiAnWWF3bmluZyBvciBsaWNraW5nIGl0cyBsaXBzIGNhbiBiZSBhIHN1YnRsZSBzaWduIHRoYXQgYSBkb2cgZmVlbHMgc3RyZXNzZWQuJyxcbiAgICAgICAgaXNXZWVkOiBmYWxzZSxcbiAgICAgICAgcmVhc29uOiAnQ2FsbWluZyBzaWduYWxzIGFyZSBhbiBpbXBvcnRhbnQgcGFydCBvZiBkb2cgY29tbXVuaWNhdGlvbi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ0tpYmJsZSBiYWdzIGNvbWUgaW4gY2hpY2tlbiwgbGFtYiwgYW5kIHNhbG1vbiBmbGF2b3JzIGF0IHRoZSBwZXQgc3RvcmUuJyxcbiAgICAgICAgaXNXZWVkOiB0cnVlLFxuICAgICAgICByZWFzb246ICdQZXQgZm9vZCBmbGF2b3JzIGRvIG5vdCBleHBsYWluIGhvdyBkb2dzIHNob3cgdGhlaXIgZmVlbGluZ3MuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdBIHN0aWZmIHBvc3R1cmUgYW5kIHJhaXNlZCBmdXIgYWxvbmcgdGhlIGJhY2sgd2FybiBvdGhlcnMgdG8gZ2l2ZSBzcGFjZS4nLFxuICAgICAgICBpc1dlZWQ6IGZhbHNlLFxuICAgICAgICByZWFzb246ICdTdGlmZiBwb3N0dXJlIGlzIGEgY2xlYXIgd2FybmluZyBzaWduYWwuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdHb2xkZW4gcmV0cmlldmVycyB3ZXJlIG9yaWdpbmFsbHkgYnJlZCBpbiBTY290bGFuZCBtb3JlIHRoYW4gYSBjZW50dXJ5IGFnby4nLFxuICAgICAgICBpc1dlZWQ6IHRydWUsXG4gICAgICAgIHJlYXNvbjogJ0JyZWVkIGhpc3RvcnkgZHJpZnRzIGF3YXkgZnJvbSByZWFkaW5nIGJvZHkgbGFuZ3VhZ2UuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdUaWx0aW5nIGl0cyBoZWFkIHNpZGV3YXlzIG9mdGVuIHNob3dzIGEgZG9nIGlzIGN1cmlvdXMgYW5kIGxpc3RlbmluZyBjbG9zZWx5LicsXG4gICAgICAgIGlzV2VlZDogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ0hlYWQgdGlsdGluZyBpcyBhIGZhbWlsaWFyIGV4cHJlc3Npb24gb2YgY3VyaW9zaXR5LicsXG4gICAgICB9LFxuICAgIF0sXG4gICAgY29uY2x1c2lvbnM6IFtcbiAgICAgIHtcbiAgICAgICAgdGV4dDogJ0J5IHdhdGNoaW5nIHRoZWlyIHRhaWxzLCBlYXJzLCBhbmQgcG9zdHVyZSwgd2UgY2FuIGVhc2lseSB1bmRlcnN0YW5kIHdoYXQgZG9ncyBhcmUgdGVsbGluZyB1cy4nLFxuICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgIGZlZWRiYWNrOiAnTWFzdGVyZnVsIGNvbmNsdXNpb24hIEl0IGVjaG9lcyB0aGUgdG9waWMgYW5kIHRpZXMgYWxsIHRoZSBzaWduYWxzIHRvZ2V0aGVyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB0ZXh0OiAnQ2F0cyBwdXJyIHNvZnRseSB3aGVuIHRoZXkgY3VybCB1cCBpbiBhIHdhcm0gcGF0Y2ggb2Ygc3VubGlnaHQuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdTd2l0Y2hpbmcgdG8gY2F0cyBicmVha3MgdGhlIHVuaXR5IG9mIGEgcGFyYWdyYXBoIGFib3V0IGRvZ3MuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHRleHQ6ICdEYWlseSB3YWxrcyBpbiB0aGUgbmVpZ2hib3Job29kIGFyZSBncmVhdCBleGVyY2lzZSBmb3IgZW5lcmdldGljIHB1cHBpZXMuJyxcbiAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6ICdFeGVyY2lzZSBhZHZpY2UgaW50cm9kdWNlcyBhIG5ldyBpZGVhIGluc3RlYWQgb2Ygd3JhcHBpbmcgdXAgYm9keSBsYW5ndWFnZS4nLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGhpZ2hlc3RMZXZlbENvbXBsZXRlZDogMCxcbn07XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3Byb3NlX3BydW5pbmdfc2F2ZV92MSc7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUHJvZ3Jlc3MoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICB9XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuaGlnaFNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcuaGlnaFNjb3JlKSkgOiAwLFxuICAgIGhpZ2hlc3RMZXZlbENvbXBsZXRlZDogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoZXN0TGV2ZWxDb21wbGV0ZWQpXG4gICAgICA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcuaGlnaGVzdExldmVsQ29tcGxldGVkKSlcbiAgICAgIDogMCxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVQcm9ncmVzcyhkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hTY29yZTogTWF0aC5tYXgoMCwgTWF0aC5yb3VuZChkYXRhLmhpZ2hTY29yZSkpLFxuICAgIGhpZ2hlc3RMZXZlbENvbXBsZXRlZDogTWF0aC5tYXgoMCwgTWF0aC5yb3VuZChkYXRhLmhpZ2hlc3RMZXZlbENvbXBsZXRlZCkpLFxuICB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGF0dGFjaEF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAoKSA9PiAoeyBbU0FWRV9LRVldOiBnZXRTbmFwc2hvdCgpIH0pLFxuICAgIHsgaW50ZXJ2YWxNczogMTUwMDAgfSxcbiAgKTtcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFNGWF9UUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9nYXJkZW5fYmdtLm1wMycsXG4gIHNuaXA6ICdhc3NldHMvYXVkaW8vc25pcC53YXYnLFxuICBzaGFycF9zbmlwOiAnYXNzZXRzL2F1ZGlvL3NoYXJwX3NuaXAud2F2JyxcbiAgZXJyb3I6ICdhc3NldHMvYXVkaW8vZXJyb3Iud2F2JyxcbiAgc2VsZWN0OiAnYXNzZXRzL2F1ZGlvL3NlbGVjdC53YXYnLFxuICBidXR0ZXJmbHk6ICdhc3NldHMvYXVkaW8vYnV0dGVyZmx5LndhdicsXG4gIHBsYW50OiAnYXNzZXRzL2F1ZGlvL3BsYW50LndhdicsXG4gIGNvbXBsZXRlOiAnYXNzZXRzL2F1ZGlvL2NvbXBsZXRlLndhdicsXG4gIGNob2tlOiAnYXNzZXRzL2F1ZGlvL2Nob2tlLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgR2FyZGVuQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3Byb3NlX3BydW5pbmdfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZChTRlhfVFJBQ0tTKTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleToga2V5b2YgdHlwZW9mIFNGWF9UUkFDS1MsIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBpZiAoa2V5ID09PSAnYmdtJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwge1xuICAgICAgdm9sdW1lOiBvcHRzPy52b2x1bWUgPz8gMC44NSxcbiAgICAgIGppdHRlcjogb3B0cz8uaml0dGVyID8/IDAuMDYsXG4gICAgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEdhcmRlblNjZW5lIH0gZnJvbSAnLi4vc2NlbmVzL0dhcmRlblNjZW5lJztcbmltcG9ydCB0eXBlIHsgR2FyZGVuQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IEh1ZFNuYXBzaG90LCBMZXZlbFN1bW1hcnlEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgT3ZlcmxheVVJIHtcbiAgcHJpdmF0ZSBzY2VuZTogR2FyZGVuU2NlbmU7XG4gIHByaXZhdGUgYXVkaW86IEdhcmRlbkF1ZGlvO1xuXG4gIHByaXZhdGUgaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gIHByaXZhdGUgYm90dG9tRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib3R0b20tZG9jaycpITtcbiAgcHJpdmF0ZSB0aXRsZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW1vZGFsJykhO1xuICBwcml2YXRlIHN1bW1hcnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW1vZGFsJykhO1xuXG4gIHByaXZhdGUgaHVkTGV2ZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxldmVsJykhO1xuICBwcml2YXRlIGh1ZFdlZWRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13ZWVkcycpITtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgaHVkVGltZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRpbWVyJykhO1xuICBwcml2YXRlIGJ0blNoYXJwU2hlYXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zaGFycC1zaGVhcnMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzaWducG9zdExhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NpZ25wb3N0LWxhYmVsJykhO1xuICBwcml2YXRlIHRvcGljVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3BpYy10ZXh0JykhO1xuICBwcml2YXRlIGZlZWRiYWNrVG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stdG9hc3QnKSE7XG5cbiAgcHJpdmF0ZSBpbnNwZWN0b3JSaWJib24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcGVjdG9yLXJpYmJvbicpITtcbiAgcHJpdmF0ZSBpbnNwZWN0b3JQbG90QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcGVjdG9yLXBsb3QtYmFkZ2UnKSE7XG4gIHByaXZhdGUgaW5zcGVjdG9yU3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Rvci1zdGF0dXMnKSE7XG4gIHByaXZhdGUgaW5zcGVjdG9yQnV0dGVyZmx5VGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Rvci1idXR0ZXJmbHktdGFnJykhO1xuICBwcml2YXRlIGluc3BlY3RvclNlbnRlbmNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Rvci1zZW50ZW5jZScpITtcbiAgcHJpdmF0ZSBpbnNwZWN0b3JIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Rvci1oaW50JykhO1xuICBwcml2YXRlIGJ0blNuaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNuaXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNvbmNsdXNpb25UcmF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmNsdXNpb24tdHJheScpITtcbiAgcHJpdmF0ZSBjb25jbHVzaW9uT3B0aW9ucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb25jbHVzaW9uLW9wdGlvbnMnKSE7XG5cbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZUJlc3RTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZXN0LXNjb3JlJykhO1xuXG4gIHByaXZhdGUgc3VtbWFyeUV5ZWJyb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1leWVicm93JykhO1xuICBwcml2YXRlIHN1bW1hcnlUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXRpdGxlJykhO1xuICBwcml2YXRlIHN1bW1hcnlTdGFycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXN0YXJzJykhO1xuICBwcml2YXRlIHN1bW1hcnlTdGF0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXN0YXRzJykhO1xuICBwcml2YXRlIHN1bW1hcnlQYXJhZ3JhcGggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1wYXJhZ3JhcGgnKSE7XG4gIHByaXZhdGUgYnRuTmV4dExldmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWxldmVsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVwbGF5QWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXktYWxsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByZW5kZXJlZENvbmNsdXNpb25LZXkgPSAnJztcbiAgcHJpdmF0ZSBpc0NvYXJzZVBvaW50ZXIgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogR2FyZGVuU2NlbmUsIGF1ZGlvOiBHYXJkZW5BdWRpbykge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPSBCb29sZWFuKHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJyk/Lm1hdGNoZXMpO1xuXG4gICAgdGhpcy5iaW5kQ29udHJvbHMoKTtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZENvbnRyb2xzKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN1bW1hcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudGl0bGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blNuaXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnNuaXBTZWxlY3RlZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TaGFycFNoZWFycy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUudG9nZ2xlU2hhcnBTaGVhcnMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zY2VuZS5lbWl0SHVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk5leHRMZXZlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3VtbWFyeU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zY2VuZS5uZXh0TGV2ZWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVwbGF5QWxsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZTogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NlbmUucGhhc2UgPT09ICd0aXRsZScpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy50aXRsZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICAgIHRoaXMuc2NlbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnNjZW5lLmVtaXRIdWQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY2VuZS5waGFzZSA9PT0gJ3BydW5pbmcnKSB7XG4gICAgICAgIGNvbnN0IG51bSA9IE51bWJlcihlLmtleSk7XG4gICAgICAgIGlmIChudW0gPj0gMSAmJiBudW0gPD0gOSkge1xuICAgICAgICAgIHRoaXMuc2NlbmUuc2VsZWN0UGxvdChudW0gLSAxKTtcbiAgICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJyAnIHx8IGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc2NlbmUuc25pcFNlbGVjdGVkKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdzJyB8fCBlLmtleSA9PT0gJ1MnKSB7XG4gICAgICAgICAgdGhpcy5zY2VuZS50b2dnbGVTaGFycFNoZWFycygpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5zY2VuZS5idXMub24oJ2h1ZCcsIChzbmFwOiBIdWRTbmFwc2hvdCkgPT4gdGhpcy5yZW5kZXJIdWQoc25hcCkpO1xuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCd0b2FzdCcsIChwYXlsb2FkOiB7IHRleHQ6IHN0cmluZzsgdG9uZTogJ2dvb2QnIHwgJ3dhcm4nIHwgJ2luZm8nIH0pID0+IHtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KHBheWxvYWQudGV4dCwgcGF5bG9hZC50b25lKTtcbiAgICB9KTtcbiAgICB0aGlzLnNjZW5lLmJ1cy5vbignY29uY2x1c2lvbldyb25nJywgKHBheWxvYWQ6IHsgaW5kZXg6IG51bWJlciB9KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSB0aGlzLmNvbmNsdXNpb25PcHRpb25zLmNoaWxkcmVuW3BheWxvYWQuaW5kZXhdIGFzIEhUTUxFbGVtZW50IHwgdW5kZWZpbmVkO1xuICAgICAgaWYgKGJ0bikge1xuICAgICAgICBidG4uY2xhc3NMaXN0LnJlbW92ZSgnd3JvbmcnKTtcbiAgICAgICAgdm9pZCBidG4ub2Zmc2V0V2lkdGg7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCd3cm9uZycpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCdzdW1tYXJ5JywgKGRhdGE6IExldmVsU3VtbWFyeURhdGEpID0+IHRoaXMucmVuZGVyU3VtbWFyeShkYXRhKSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZChzbmFwOiBIdWRTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGlzVGl0bGUgPSBzbmFwLnBoYXNlID09PSAndGl0bGUnO1xuICAgIHRoaXMudGl0bGVNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNUaXRsZSk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG4gICAgdGhpcy5ib3R0b21Eb2NrLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUgfHwgc25hcC5waGFzZSA9PT0gJ3N1bW1hcnknIHx8IHNuYXAucGhhc2UgPT09ICdjb21wbGV0ZScpO1xuXG4gICAgaWYgKGlzVGl0bGUpIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0U2NvcmUudGV4dENvbnRlbnQgPVxuICAgICAgICBzbmFwLmhpZ2hTY29yZSA+IDAgPyBgQmVzdCBVbml0eSBTY29yZTogJHtzbmFwLmhpZ2hTY29yZX1gIDogJyc7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5odWRMZXZlbC5pbm5lckhUTUwgPSBgQmVkIDxzdHJvbmc+JHtzbmFwLmxldmVsSW5kZXggKyAxfSAvICR7c25hcC50b3RhbExldmVsc308L3N0cm9uZz5gO1xuICAgIHRoaXMuaHVkV2VlZHMuaW5uZXJIVE1MID0gYFdlZWRzIExlZnQ6IDxzdHJvbmc+JHtzbmFwLndlZWRzUmVtYWluaW5nfTwvc3Ryb25nPmA7XG4gICAgdGhpcy5odWRTY29yZS5pbm5lckhUTUwgPSBgVW5pdHk6IDxzdHJvbmc+JHtzbmFwLnNjb3JlfTwvc3Ryb25nPmA7XG5cbiAgICBjb25zdCBzZWNzID0gTWF0aC5jZWlsKHNuYXAudGltZUxlZnQpO1xuICAgIHRoaXMuaHVkVGltZXIuaW5uZXJIVE1MID0gYFx1MjNGMSA8c3Ryb25nPiR7c2Vjc31zPC9zdHJvbmc+YDtcbiAgICB0aGlzLmh1ZFRpbWVyLmNsYXNzTGlzdC50b2dnbGUoJ3RpbWVyLXdhcm4nLCBzZWNzIDw9IDI1ICYmIHNlY3MgPiAxMCk7XG4gICAgdGhpcy5odWRUaW1lci5jbGFzc0xpc3QudG9nZ2xlKCd0aW1lci1kYW5nZXInLCBzZWNzIDw9IDEwKTtcblxuICAgIC8vIFNoYXJwIFNoZWFycyBidXR0b25cbiAgICBjb25zdCByZWFkeSA9IHNuYXAuc2hhcnBTaGVhcnNDaGFyZ2UgPj0gMjtcbiAgICB0aGlzLmJ0blNoYXJwU2hlYXJzLmNsYXNzTGlzdC50b2dnbGUoJ3JlYWR5JywgcmVhZHkgJiYgIXNuYXAuc2hhcnBTaGVhcnNBcm1lZCk7XG4gICAgdGhpcy5idG5TaGFycFNoZWFycy5jbGFzc0xpc3QudG9nZ2xlKCdhcm1lZCcsIHNuYXAuc2hhcnBTaGVhcnNBcm1lZCk7XG4gICAgaWYgKHNuYXAuc2hhcnBTaGVhcnNBcm1lZCkge1xuICAgICAgdGhpcy5idG5TaGFycFNoZWFycy50ZXh0Q29udGVudCA9ICdcdTI3MDIgU2hhcnAgU2hlYXJzOiBBUk1FRCc7XG4gICAgfSBlbHNlIGlmIChyZWFkeSkge1xuICAgICAgdGhpcy5idG5TaGFycFNoZWFycy50ZXh0Q29udGVudCA9ICdcdTI3MDIgU2hhcnAgU2hlYXJzIFJFQURZISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuU2hhcnBTaGVhcnMudGV4dENvbnRlbnQgPSBgXHUyNzAyIFNoYXJwIFNoZWFycyAoJHtzbmFwLnNoYXJwU2hlYXJzQ2hhcmdlfS8yKWA7XG4gICAgfVxuXG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gc25hcC5tdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gICAgdGhpcy5zaWducG9zdExhYmVsLnRleHRDb250ZW50ID0gYFRvcGljIFNlbnRlbmNlIFx1MDBCNyAke3NuYXAuZ3JhZGVUYWd9IFx1MDBCNyAke3NuYXAubGV2ZWxUaXRsZX1gO1xuICAgIHRoaXMudG9waWNUZXh0LnRleHRDb250ZW50ID0gYFx1MjAxQyR7c25hcC50b3BpY1NlbnRlbmNlfVx1MjAxRGA7XG5cbiAgICAvLyBCb3R0b20gRG9jayBzd2l0Y2hpbmdcbiAgICBjb25zdCBpc1BydW5pbmcgPSBzbmFwLnBoYXNlID09PSAncHJ1bmluZyc7XG4gICAgY29uc3QgaXNDb25jbHVkaW5nID0gc25hcC5waGFzZSA9PT0gJ2NvbmNsdWRpbmcnO1xuICAgIHRoaXMuaW5zcGVjdG9yUmliYm9uLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1BydW5pbmcpO1xuICAgIHRoaXMuY29uY2x1c2lvblRyYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzQ29uY2x1ZGluZyk7XG5cbiAgICBpZiAoaXNQcnVuaW5nKSB7XG4gICAgICBpZiAoc25hcC5zZWxlY3RlZFBsb3QgJiYgIXNuYXAuc2VsZWN0ZWRQbG90LnBydW5lZCkge1xuICAgICAgICB0aGlzLmluc3BlY3RvclBsb3RCYWRnZS50ZXh0Q29udGVudCA9IGBQbG90ICR7c25hcC5zZWxlY3RlZFBsb3QuaW5kZXggKyAxfWA7XG4gICAgICAgIHRoaXMuaW5zcGVjdG9yU2VudGVuY2UudGV4dENvbnRlbnQgPSBgXHUyMDFDJHtzbmFwLnNlbGVjdGVkUGxvdC50ZXh0fVx1MjAxRGA7XG4gICAgICAgIHRoaXMuaW5zcGVjdG9yU3RhdHVzLnRleHRDb250ZW50ID0gc25hcC5zZWxlY3RlZFBsb3QuY2hva2VkXG4gICAgICAgICAgPyAnQ2hva2VkIGJ5IG5lYXJieSB3ZWVkcyEnXG4gICAgICAgICAgOiAnQ29tcGFyZSB0aGlzIHNlbnRlbmNlIGFnYWluc3QgdGhlIHRvcGljIHNpZ25wb3N0Lic7XG4gICAgICAgIHRoaXMuaW5zcGVjdG9yQnV0dGVyZmx5VGFnLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFzbmFwLnNlbGVjdGVkUGxvdC5idXR0ZXJmbHlWZXJpZmllZCk7XG4gICAgICAgIHRoaXMuYnRuU25pcC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLmJ0blNuaXAuY2xhc3NMaXN0LnRvZ2dsZSgnc2hhcnAtbW9kZScsIHNuYXAuc2hhcnBTaGVhcnNBcm1lZCk7XG4gICAgICAgIHRoaXMuYnRuU25pcC50ZXh0Q29udGVudCA9IHNuYXAuc2hhcnBTaGVhcnNBcm1lZCA/ICdcdTI3MDIgVHdpbi1TbmlwICgyKScgOiAnXHUyNzAyIFNuaXAgV2VlZCc7XG4gICAgICAgIHRoaXMuaW5zcGVjdG9ySGludC50ZXh0Q29udGVudCA9IHRoaXMuaXNDb2Fyc2VQb2ludGVyXG4gICAgICAgICAgPyAnVGFwIHRoZSBzZWxlY3RlZCBwbG90IGFnYWluIG9yIHByZXNzIFNuaXAgV2VlZCBpZiBpdCBpcyBvZmYtdG9waWMuJ1xuICAgICAgICAgIDogJ0NsaWNrIHRoZSBwbG90IGFnYWluLCBwcmVzcyBTcGFjZSwgb3IgY2xpY2sgU25pcCBXZWVkIGlmIGl0IGRyaWZ0cyBvZmYtdG9waWMuJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuaW5zcGVjdG9yUGxvdEJhZGdlLnRleHRDb250ZW50ID0gJ0dhcmRlbiBCZWQnO1xuICAgICAgICB0aGlzLmluc3BlY3RvclNlbnRlbmNlLnRleHRDb250ZW50ID0gJ1NlbGVjdCBhbnkgYmxvb21pbmcgcGxvdCB0byBpbnNwZWN0IGl0cyBzZW50ZW5jZSByaWJib24uJztcbiAgICAgICAgdGhpcy5pbnNwZWN0b3JTdGF0dXMudGV4dENvbnRlbnQgPSAnJztcbiAgICAgICAgdGhpcy5pbnNwZWN0b3JCdXR0ZXJmbHlUYWcuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMuYnRuU25pcC5kaXNhYmxlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuYnRuU25pcC50ZXh0Q29udGVudCA9ICdcdTI3MDIgU25pcCBXZWVkJztcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGlzQ29uY2x1ZGluZykge1xuICAgICAgY29uc3Qga2V5ID0gYCR7c25hcC5sZXZlbEluZGV4fToke3NuYXAuY29uY2x1c2lvbnMubWFwKChjKSA9PiBjLnRleHQpLmpvaW4oJ3wnKX1gO1xuICAgICAgaWYgKHRoaXMucmVuZGVyZWRDb25jbHVzaW9uS2V5ICE9PSBrZXkpIHtcbiAgICAgICAgdGhpcy5yZW5kZXJlZENvbmNsdXNpb25LZXkgPSBrZXk7XG4gICAgICAgIHRoaXMuY29uY2x1c2lvbk9wdGlvbnMuaW5uZXJIVE1MID0gJyc7XG4gICAgICAgIHNuYXAuY29uY2x1c2lvbnMuZm9yRWFjaCgoY2hvaWNlLCBpZHgpID0+IHtcbiAgICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnY29uY2x1c2lvbi1jYXJkJztcbiAgICAgICAgICBidG4udGV4dENvbnRlbnQgPSBgXHVEODNDXHVERjMxIFx1MjAxQyR7Y2hvaWNlLnRleHR9XHUyMDFEYDtcbiAgICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNjZW5lLmNob29zZUNvbmNsdXNpb24oaWR4KSk7XG4gICAgICAgICAgdGhpcy5jb25jbHVzaW9uT3B0aW9ucy5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN1bW1hcnkoZGF0YTogTGV2ZWxTdW1tYXJ5RGF0YSk6IHZvaWQge1xuICAgIHRoaXMuc3VtbWFyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3VtbWFyeUV5ZWJyb3cudGV4dENvbnRlbnQgPSBkYXRhLmlzRmluYWxMZXZlbFxuICAgICAgPyAnTWFzdGVyIEVkaXRvcmlhbCBHYXJkZW5lciEnXG4gICAgICA6ICdQYXJhZ3JhcGggVW5pZmllZCEnO1xuICAgIHRoaXMuc3VtbWFyeVRpdGxlLnRleHRDb250ZW50ID0gZGF0YS5pc0ZpbmFsTGV2ZWxcbiAgICAgID8gJ0FsbCBHYXJkZW4gQmVkcyBCbG9vbWluZyEnXG4gICAgICA6IGAke2RhdGEubGV2ZWxUaXRsZX0gQ29tcGxldGVgO1xuICAgIHRoaXMuc3VtbWFyeVN0YXJzLnRleHRDb250ZW50ID0gJ1x1MjYwNScucmVwZWF0KGRhdGEuc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSBkYXRhLnN0YXJzKTtcblxuICAgIHRoaXMuc3VtbWFyeVN0YXRzLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWNoaXBcIj5CZWQgU2NvcmU6IDxzdHJvbmc+KyR7ZGF0YS5sZXZlbFNjb3JlfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtY2hpcFwiPlRpbWUgQm9udXM6IDxzdHJvbmc+KyR7ZGF0YS50aW1lQm9udXN9PC9zdHJvbmc+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic3RhdC1jaGlwXCI+VG90YWwgVW5pdHk6IDxzdHJvbmc+JHtkYXRhLnRvdGFsU2NvcmV9PC9zdHJvbmc+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic3RhdC1jaGlwXCI+QmVzdDogPHN0cm9uZz4ke2RhdGEuaGlnaFNjb3JlfTwvc3Ryb25nPjwvZGl2PlxuICAgIGA7XG5cbiAgICBjb25zdCBib2R5U2VudGVuY2VzID0gZGF0YS5rZXB0U2VudGVuY2VzLmpvaW4oJyAnKTtcbiAgICB0aGlzLnN1bW1hcnlQYXJhZ3JhcGguaW5uZXJIVE1MID0gYFxuICAgICAgPHNwYW4gY2xhc3M9XCJobC10b3BpY1wiPiR7ZGF0YS50b3BpY1NlbnRlbmNlfTwvc3Bhbj5cbiAgICAgICR7Ym9keVNlbnRlbmNlc31cbiAgICAgIDxzcGFuIGNsYXNzPVwiaGwtY29uY2x1c2lvblwiPiR7ZGF0YS5jb25jbHVzaW9uU2VudGVuY2V9PC9zcGFuPlxuICAgIGA7XG5cbiAgICBpZiAoZGF0YS5pc0ZpbmFsTGV2ZWwpIHtcbiAgICAgIHRoaXMuYnRuTmV4dExldmVsLnRleHRDb250ZW50ID0gJ1x1RDgzQ1x1REYzMSBQbGF5IEZyb20gQmVkIDEnO1xuICAgICAgdGhpcy5idG5SZXBsYXlBbGwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuTmV4dExldmVsLnRleHRDb250ZW50ID0gJ05leHQgR2FyZGVuIEJlZCBcdTIxOTInO1xuICAgICAgdGhpcy5idG5SZXBsYXlBbGwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QodGV4dDogc3RyaW5nLCB0b25lOiAnZ29vZCcgfCAnd2FybicgfCAnaW5mbycpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrVG9hc3QudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuZmVlZGJhY2tUb2FzdC5jbGFzc05hbWUgPSBgc2hvdyAke3RvbmV9YDtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lcik7XG4gICAgfVxuICAgIHRoaXMudG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMuZmVlZGJhY2tUb2FzdC5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgfSwgMzAwMCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVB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Q0Y7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxVQUFVLEVBQUUsQ0FBQztBQUNqRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsc0JBQVksZUFBZSxFQUFFO0FBQUEsUUFDL0I7QUFDQSxvQkFBWSxRQUFRO0FBQUEsTUFDdEI7QUFBQSxNQUNBLFFBQVE7QUFDTixvQkFBWSxVQUFVLElBQUk7QUFBQSxNQUM1QjtBQUFBLE1BQ0EsU0FBUztBQUNQLG9CQUFZLFVBQVUsS0FBSztBQUFBLE1BQzdCO0FBQUEsTUFDQSxZQUFZO0FBQ1Ysb0JBQVksYUFBYTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxXQUFXLE9BQWU7QUFDeEIsb0JBQVksV0FBVyxLQUFLO0FBQUEsTUFDOUI7QUFBQSxNQUNBLGVBQWU7QUFDYixvQkFBWSxhQUFhO0FBQUEsTUFDM0I7QUFBQSxNQUNBLGlCQUFpQixPQUFlO0FBQzlCLG9CQUFZLGlCQUFpQixLQUFLO0FBQUEsTUFDcEM7QUFBQSxNQUNBLFlBQVk7QUFDVixvQkFBWSxVQUFVO0FBQUEsTUFDeEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
