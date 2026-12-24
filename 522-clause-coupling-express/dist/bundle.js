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

  // ../tmp/pf-build-phaser-shim-Axe8JE/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Axe8JE/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/RailYardScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/puzzles.ts
  var OPT = {
    but: { word: "but", category: "fanboys", meaning: "contrast" },
    and: { word: "and", category: "fanboys", meaning: "addition" },
    so: { word: "so", category: "fanboys", meaning: "result" },
    or: { word: "or", category: "fanboys", meaning: "choice" },
    yet: { word: "yet", category: "fanboys", meaning: "surprising contrast" },
    for: { word: "for", category: "fanboys", meaning: "reason" },
    because: { word: "because", category: "subordinating", meaning: "cause" },
    although: { word: "although", category: "subordinating", meaning: "concession" },
    when: { word: "when", category: "subordinating", meaning: "time" },
    if: { word: "if", category: "subordinating", meaning: "condition" },
    while: { word: "while", category: "subordinating", meaning: "same time" },
    until: { word: "until", category: "subordinating", meaning: "up to a time" },
    before: { word: "before", category: "subordinating", meaning: "earlier time" },
    after: { word: "after", category: "subordinating", meaning: "later time" },
    since: { word: "since", category: "subordinating", meaning: "cause/reason" }
  };
  function makeOpts(words) {
    return words.map((w) => OPT[w]);
  }
  var CLAUSE_PUZZLES = [
    // --- CONTRAST (but / yet - FANBOYS + COMMA) ---
    {
      id: "p01",
      leftClause: "The whistle blew loudly",
      rightClause: "the train stayed at the station.",
      answer: "but",
      category: "fanboys",
      requiresComma: true,
      logicLabel: "Contrast",
      options: makeOpts(["but", "because", "so", "if"]),
      conductorTip: "Two surprising opposites! Check the comma lever!",
      wrongLogicFlavor: "The train staying put is the opposite of blowing the whistle to leave!"
    },
    {
      id: "p02",
      leftClause: "Maya packed her raincoat",
      rightClause: "the sky turned bright and sunny.",
      answer: "but",
      category: "fanboys",
      requiresComma: true,
      logicLabel: "Contrast",
      options: makeOpts(["because", "but", "when", "so"]),
      conductorTip: "Raincoat vs. sunny sky\u2014that is a classic contrast!",
      wrongLogicFlavor: "A raincoat did not cause the sun to shine\u2014they contrast!"
    },
    {
      id: "p03",
      leftClause: "The freight engine was tiny",
      rightClause: "it pulled twenty heavy boxcars up the hill.",
      answer: "yet",
      category: "fanboys",
      requiresComma: true,
      logicLabel: "Surprising Contrast",
      options: makeOpts(["so", "if", "yet", "before"]),
      conductorTip: "Tiny engine, huge load! A FANBOYS contrast needs a comma.",
      wrongLogicFlavor: "Pulling 20 cars is surprising for a tiny engine\u2014use a contrast word!"
    },
    {
      id: "p04",
      leftClause: "Leo wanted to ride the red caboose",
      rightClause: "every seat inside was already full.",
      answer: "but",
      category: "fanboys",
      requiresComma: true,
      logicLabel: "Contrast",
      options: makeOpts(["and", "because", "until", "but"]),
      conductorTip: "Two full clauses showing a roadblock\u2014don\u2019t forget the comma!",
      wrongLogicFlavor: "Full seats get in the way of Leo\u2019s wish\u2014that\u2019s contrast!"
    },
    // --- CAUSE (because / since - SUBORDINATING, NO COMMA) ---
    {
      id: "p05",
      leftClause: "The express train slowed down",
      rightClause: "a family of ducks crossed the tracks.",
      answer: "because",
      category: "subordinating",
      requiresComma: false,
      logicLabel: "Cause",
      options: makeOpts(["but", "because", "or", "although"]),
      conductorTip: "Why did it slow down? Subordinating in the middle = NO comma!",
      wrongLogicFlavor: "The ducks are the exact reason the train slowed down!"
    },
    {
      id: "p06",
      leftClause: "Passengers cheered on the platform",
      rightClause: "the vintage steam engine arrived on time.",
      answer: "because",
      category: "subordinating",
      requiresComma: false,
      logicLabel: "Cause",
      options: makeOpts(["because", "but", "or", "if"]),
      conductorTip: "Find the cause\u2014and keep that comma lever OFF!",
      wrongLogicFlavor: "Arriving on time is the reason everyone cheered!"
    },
    {
      id: "p07",
      leftClause: "We brought extra warm blankets",
      rightClause: "the mountain tunnel gets chilly at night.",
      answer: "because",
      category: "subordinating",
      requiresComma: false,
      logicLabel: "Cause",
      options: makeOpts(["so", "yet", "because", "before"]),
      conductorTip: "The chilly tunnel explains WHY we brought blankets.",
      wrongLogicFlavor: "Blankets don\u2019t cause the tunnel to get cold\u2014the cold caused us to pack them!"
    },
    {
      id: "p08",
      leftClause: "The station clock rang twice",
      rightClause: "the midnight mail train was about to depart.",
      answer: "since",
      category: "subordinating",
      requiresComma: false,
      logicLabel: "Cause",
      options: makeOpts(["or", "although", "since", "but"]),
      conductorTip: "Look for a subordinating cause word\u2014no comma needed!",
      wrongLogicFlavor: "The departure is the reason the clock rang!"
    },
    // --- RESULT (so - FANBOYS + COMMA) ---
    {
      id: "p09",
      leftClause: "Heavy snow covered the rail switch",
      rightClause: "the crew shoveled the tracks clear.",
      answer: "so",
      category: "fanboys",
      requiresComma: true,
      logicLabel: "Result",
      options: makeOpts(["so", "although", "if", "or"]),
      conductorTip: "Cause first, result second! FANBOYS joins two full clauses.",
      wrongLogicFlavor: "Shoveling the tracks was the direct result of the snow!"
    },
    {
      id: "p10",
      leftClause: "The bridge signal flashed bright green",
      rightClause: "the conductor pulled the throttle forward.",
      answer: "so",
      category: "fanboys",
      requiresComma: true,
      logicLabel: "Result",
      options: makeOpts(["because", "but", "so", "until"]),
      conductorTip: "What happened as a result? Remember your FANBOYS comma!",
      wrongLogicFlavor: "Pulling the throttle happened as a result of the green signal!"
    },
    {
      id: "p11",
      leftClause: "Sam forgot his lunchbox on the bench",
      rightClause: "he bought a warm pretzel in the dining car.",
      answer: "so",
      category: "fanboys",
      requiresComma: true,
      logicLabel: "Result",
      options: makeOpts(["although", "so", "when", "or"]),
      conductorTip: "Two independent clauses showing a result\u2014flip that comma ON!",
      wrongLogicFlavor: "Buying a pretzel was the tasty result of forgetting lunch!"
    },
    {
      id: "p12",
      leftClause: "The iron wheels squeaked loudly",
      rightClause: "the mechanic oiled every axle.",
      answer: "so",
      category: "fanboys",
      requiresComma: true,
      logicLabel: "Result",
      options: makeOpts(["if", "yet", "because", "so"]),
      conductorTip: "Squeaky wheels led to oiling! FANBOYS + 2 full clauses!",
      wrongLogicFlavor: "Oiling the axles was the result of the loud squeaking!"
    },
    // --- CONCESSION (although - SUBORDINATING, NO COMMA) ---
    {
      id: "p13",
      leftClause: "The express reached the harbor early",
      rightClause: "a gusty wind blew against the front car.",
      answer: "although",
      category: "subordinating",
      requiresComma: false,
      logicLabel: "Concession",
      options: makeOpts(["although", "so", "and", "if"]),
      conductorTip: "Even though it was windy! Subordinating = NO comma in the middle.",
      wrongLogicFlavor: "Arriving early happened EVEN THOUGH the wind blew!"
    },
    {
      id: "p14",
      leftClause: "Chef Nora baked forty apple pies",
      rightClause: "the train kitchen bounced along the curves.",
      answer: "although",
      category: "subordinating",
      requiresComma: false,
      logicLabel: "Concession",
      options: makeOpts(["so", "because", "although", "or"]),
      conductorTip: "She baked despite the bumps! Keep the comma switch OFF.",
      wrongLogicFlavor: "Baking pies happened even though the kitchen bounced!"
    },
    {
      id: "p15",
      leftClause: "The old brass lantern still glowed brightly",
      rightClause: "it was over eighty years old.",
      answer: "although",
      category: "subordinating",
      requiresComma: false,
      logicLabel: "Concession",
      options: makeOpts(["and", "although", "so", "before"]),
      conductorTip: "A subordinating concession connector needs NO comma here!",
      wrongLogicFlavor: "Glowing brightly despite being 80 years old is a concession!"
    },
    // --- TIME (when / until / before / after / while - SUBORDINATING, NO COMMA) ---
    {
      id: "p16",
      leftClause: "The crossing gates lowered smoothly",
      rightClause: "the silver locomotive approached the road.",
      answer: "when",
      category: "subordinating",
      requiresComma: false,
      logicLabel: "Time",
      options: makeOpts(["but", "or", "when", "so"]),
      conductorTip: "When did the gates lower? Subordinating conjunction = NO comma!",
      wrongLogicFlavor: "We need a time connector to show WHEN the gates lowered!"
    },
    {
      id: "p17",
      leftClause: "Passengers waited behind the yellow line",
      rightClause: "the train came to a complete stop.",
      answer: "until",
      category: "subordinating",
      requiresComma: false,
      logicLabel: "Time",
      options: makeOpts(["until", "but", "so", "or"]),
      conductorTip: "Waiting up to a moment in time\u2014no comma needed!",
      wrongLogicFlavor: 'Waiting up to the moment the train stops calls for "until"!'
    },
    {
      id: "p18",
      leftClause: "The ticket inspector stamped every pass",
      rightClause: "the train rolled out of Grand Central.",
      answer: "before",
      category: "subordinating",
      requiresComma: false,
      logicLabel: "Time",
      options: makeOpts(["so", "before", "yet", "or"]),
      conductorTip: "Which happened first? Subordinating time words skip the comma!",
      wrongLogicFlavor: "Stamping tickets happens BEFORE the train rolls away!"
    },
    {
      id: "p19",
      leftClause: "Kids waved from the dining car windows",
      rightClause: "the train glided across the river bridge.",
      answer: "while",
      category: "subordinating",
      requiresComma: false,
      logicLabel: "Time",
      options: makeOpts(["or", "so", "while", "but"]),
      conductorTip: "Two actions happening at the exact same time\u2014NO comma!",
      wrongLogicFlavor: "Waving and gliding happen at the exact same time!"
    },
    {
      id: "p20",
      leftClause: "The crew celebrated with hot cocoa",
      rightClause: "the final cargo boxcar was safely coupled.",
      answer: "after",
      category: "subordinating",
      requiresComma: false,
      logicLabel: "Time",
      options: makeOpts(["after", "but", "or", "if"]),
      conductorTip: "Hot cocoa comes AFTER the work is done\u2014no comma!",
      wrongLogicFlavor: "Celebrating happens AFTER the boxcar is coupled!"
    },
    // --- CONDITION (if - SUBORDINATING, NO COMMA) ---
    {
      id: "p21",
      leftClause: "The express will reach Seaside Pier by noon",
      rightClause: "the coastal tracks stay clear of fog.",
      answer: "if",
      category: "subordinating",
      requiresComma: false,
      logicLabel: "Condition",
      options: makeOpts(["but", "if", "so", "or"]),
      conductorTip: 'A condition ("on the chance that")\u2014subordinating means NO comma!',
      wrongLogicFlavor: "Reaching the pier by noon depends on the condition of clear tracks!"
    },
    {
      id: "p22",
      leftClause: "You can ring the shiny brass station bell",
      rightClause: "you pass the railway inspector test.",
      answer: "if",
      category: "subordinating",
      requiresComma: false,
      logicLabel: "Condition",
      options: makeOpts(["if", "but", "yet", "so"]),
      conductorTip: "Spot the condition word and keep the comma switch OFF!",
      wrongLogicFlavor: "Passing the test is the condition for ringing the bell!"
    },
    {
      id: "p23",
      leftClause: "The steam whistle will sing a cheerful chord",
      rightClause: "the engineer tugs the overhead brass cord.",
      answer: "if",
      category: "subordinating",
      requiresComma: false,
      logicLabel: "Condition",
      options: makeOpts(["or", "although", "if", "but"]),
      conductorTip: 'One action triggers the other\u2014no comma before "if"!',
      wrongLogicFlavor: "Tugging the cord is the condition that makes the whistle sing!"
    },
    // --- ADDITION (and - FANBOYS + COMMA) ---
    {
      id: "p24",
      leftClause: "The red engine puffed white clouds",
      rightClause: "the teal engine flashed its bright headlight.",
      answer: "and",
      category: "fanboys",
      requiresComma: true,
      logicLabel: "Addition",
      options: makeOpts(["and", "because", "if", "until"]),
      conductorTip: "Adding two complete clauses together\u2014FANBOYS needs a comma!",
      wrongLogicFlavor: "Both engines are doing fun things together\u2014use addition!"
    },
    {
      id: "p25",
      leftClause: "The baker loaded trays of cinnamon rolls",
      rightClause: "the conductor rang the boarding bell.",
      answer: "and",
      category: "fanboys",
      requiresComma: true,
      logicLabel: "Addition",
      options: makeOpts(["although", "and", "if", "or"]),
      conductorTip: "Two full clauses joined in addition\u2014flip the comma ON!",
      wrongLogicFlavor: 'Both station jobs are happening together\u2014join them with "and"!'
    },
    // --- CHOICE (or - FANBOYS + COMMA) ---
    {
      id: "p26",
      leftClause: "We can take the scenic canyon route",
      rightClause: "we can ride the speedy tunnel express.",
      answer: "or",
      category: "fanboys",
      requiresComma: true,
      logicLabel: "Choice",
      options: makeOpts(["or", "because", "when", "so"]),
      conductorTip: "Two routes to choose from! FANBOYS + 2 full clauses = Comma!",
      wrongLogicFlavor: 'Picking between two routes is a choice\u2014use "or"!'
    },
    {
      id: "p27",
      leftClause: "You must flip the junction lever quickly",
      rightClause: "the mail car will roll onto the wrong siding.",
      answer: "or",
      category: "fanboys",
      requiresComma: true,
      logicLabel: "Choice",
      options: makeOpts(["and", "although", "or", "after"]),
      conductorTip: 'Do this, otherwise that! FANBOYS "or" needs a comma!',
      wrongLogicFlavor: 'This warns of the other outcome\u2014use the choice word "or"!'
    }
  ];
  function shufflePuzzles() {
    const copy = CLAUSE_PUZZLES.map((p) => ({
      ...p,
      options: [...p.options]
    }));
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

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

  // src/storage.ts
  var SAVE_KEY = "clause_coupling_express_save";
  var BADGE_ORDER = {
    none: 0,
    bronze: 1,
    silver: 2,
    gold: 3
  };
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestBadge: "none",
    totalCoupled: 0,
    muted: false
  };
  function computeBadgeForScore(score) {
    if (score >= 2e3) return "gold";
    if (score >= 1200) return "silver";
    if (score >= 500) return "bronze";
    return "none";
  }
  function badgeLabel(tier) {
    switch (tier) {
      case "gold":
        return "GOLD INSPECTOR";
      case "silver":
        return "SILVER INSPECTOR";
      case "bronze":
        return "BRONZE INSPECTOR";
      default:
        return "ROOKIE";
    }
  }
  async function hydrateSave() {
    const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    const badge = raw.bestBadge === "bronze" || raw.bestBadge === "silver" || raw.bestBadge === "gold" ? raw.bestBadge : "none";
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      bestBadge: badge,
      totalCoupled: Number.isFinite(raw.totalCoupled) ? Math.max(0, Number(raw.totalCoupled)) : 0,
      muted: Boolean(raw.muted)
    };
  }
  async function recordShiftResult(current, score, trainsCoupled) {
    const earned = computeBadgeForScore(score);
    const bestBadge = BADGE_ORDER[earned] > BADGE_ORDER[current.bestBadge] ? earned : current.bestBadge;
    const updated = {
      ...current,
      highScore: Math.max(current.highScore, Math.round(score)),
      bestBadge,
      totalCoupled: current.totalCoupled + Math.max(0, trainsCoupled)
    };
    await saveState(SAVE_KEY, updated);
    return updated;
  }
  async function saveMutePref(current, muted) {
    const updated = { ...current, muted };
    await saveState(SAVE_KEY, updated);
    return updated;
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
    muteStorageKey: "clause_coupling_express_muted",
    defaultSfxMinGapMs: 45
  });
  var loaded = false;
  var bgmStarted = false;
  async function initAudio() {
    if (loaded) return;
    loaded = true;
    await audio.load({
      bgm: "assets/audio/railway_bgm.mp3",
      switch: "assets/audio/sfx_switch.wav",
      comma: "assets/audio/sfx_comma.wav",
      couple: "assets/audio/sfx_couple.wav",
      whistle: "assets/audio/sfx_whistle.wav",
      derail: "assets/audio/sfx_derail.wav",
      tick: "assets/audio/sfx_tick.wav",
      badge: "assets/audio/sfx_badge.wav"
    });
  }
  function unlockAndStartBgm() {
    audio.unlock();
    if (!bgmStarted) {
      bgmStarted = true;
      audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 400 });
    }
  }
  function playSfx(key, opts) {
    audio.unlock();
    audio.playSfx(key, opts);
  }
  function toggleMute() {
    audio.unlock();
    audio.toggleMute();
    return audio.isMuted();
  }
  function setMuted(muted) {
    audio.setMuted(muted);
  }
  function isMuted() {
    return audio.isMuted();
  }

  // src/scenes/RailYardScene.ts
  var gameBus = new eventemitter3_default();
  var MODE_CONFIG = {
    mad_conductor: {
      label: "MAD CONDUCTOR",
      totalRounds: 8,
      timeLimit: 0,
      baseDuration: 15.5,
      lives: 3
    },
    speed_run: {
      label: "SPEED RUN",
      totalRounds: 99,
      timeLimit: 60,
      baseDuration: 12,
      lives: 99
    },
    endless_rush: {
      label: "ENDLESS FREIGHT",
      totalRounds: 999,
      timeLimit: 0,
      baseDuration: 14,
      lives: 3
    }
  };
  var RailYardScene = class extends import_phaser.default.Scene {
    // Display objects
    bgImage;
    turntable;
    hubRing;
    progressBarGfx;
    leftTrain;
    leftLoco;
    leftCar;
    leftRoofTag;
    rightTrain;
    rightLoco;
    rightCar;
    rightRoofTag;
    // Ambient title trains
    ambientTop;
    ambientBottom;
    expressBanner;
    steamEmitter;
    sparkEmitter;
    dustEmitter;
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    centerY = 360;
    trackScale = 1;
    // Game state
    screen = "title";
    mode = "mad_conductor";
    phase = "idle";
    paused = false;
    puzzleDeck = [];
    currentPuzzle = null;
    roundIndex = 0;
    score = 0;
    lives = 3;
    maxLives = 3;
    streak = 0;
    bestStreak = 0;
    trainsCoupled = 0;
    attempts = 0;
    timeRemaining = 0;
    selectedOptionIndex = -1;
    commaEnabled = false;
    trainProgress = 0;
    approachDuration = 15.5;
    phaseTimer = 0;
    steamTimer = 0;
    tickWarnTimer = 0;
    chugTime = 0;
    coupleVelocity = 0;
    constructor() {
      super("RailYardScene");
    }
    preload() {
      this.load.image("rail_yard", "assets/backgrounds/rail_yard.png");
      this.load.image("locomotive_left", "assets/sprites/locomotive_left.png");
      this.load.image("locomotive_right", "assets/sprites/locomotive_right.png");
      this.load.image("clause_car", "assets/sprites/clause_car.png");
      this.load.image("junction_turntable", "assets/sprites/junction_turntable.png");
    }
    create() {
      this.resetRunState();
      this.createParticleTextures();
      this.bgImage = this.add.image(0, 0, "rail_yard").setOrigin(0.5, 0.5).setDepth(0);
      this.progressBarGfx = this.add.graphics().setDepth(4);
      this.turntable = this.add.image(0, 0, "junction_turntable").setOrigin(0.5, 0.5).setDepth(5);
      this.hubRing = this.add.graphics().setDepth(6);
      this.ambientTop = this.createAmbientTrain(true);
      this.ambientBottom = this.createAmbientTrain(false);
      this.leftCar = this.add.image(-205, 0, "clause_car").setOrigin(0.5, 0.5);
      this.leftLoco = this.add.image(185, 0, "locomotive_left").setOrigin(0.5, 0.5);
      this.leftRoofTag = this.add.text(-205, 0, "CLAUSE 1", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "26px",
        color: "#1A2E44",
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.leftTrain = this.add.container(0, 0, [this.leftCar, this.leftLoco, this.leftRoofTag]).setDepth(10).setVisible(false);
      this.rightLoco = this.add.image(-185, 0, "locomotive_right").setOrigin(0.5, 0.5);
      this.rightCar = this.add.image(205, 0, "clause_car").setOrigin(0.5, 0.5);
      this.rightRoofTag = this.add.text(205, 0, "CLAUSE 2", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "26px",
        color: "#1A2E44",
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.rightTrain = this.add.container(0, 0, [this.rightLoco, this.rightCar, this.rightRoofTag]).setDepth(10).setVisible(false);
      this.steamEmitter = this.add.particles(0, 0, "steam_puff", {
        lifespan: { min: 550, max: 950 },
        speed: { min: 18, max: 52 },
        angle: { min: 230, max: 310 },
        scale: { start: 0.35, end: 1.45 },
        alpha: { start: 0.72, end: 0 },
        emitting: false
      });
      this.steamEmitter.setDepth(15);
      this.sparkEmitter = this.add.particles(0, 0, "spark_star", {
        lifespan: { min: 450, max: 850 },
        speed: { min: 90, max: 290 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.95, end: 0.1 },
        alpha: { start: 1, end: 0 },
        rotate: { min: 0, max: 360 },
        emitting: false
      });
      this.sparkEmitter.setDepth(16);
      this.dustEmitter = this.add.particles(0, 0, "dust_puff", {
        lifespan: { min: 500, max: 900 },
        speed: { min: 60, max: 200 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.5, end: 1.5 },
        alpha: { start: 0.85, end: 0 },
        emitting: false
      });
      this.dustEmitter.setDepth(16);
      this.expressBanner = this.add.text(0, 0, "", {
        fontFamily: "Bangers, Impact, sans-serif",
        fontSize: "54px",
        color: "#FFFBF0",
        stroke: "#1A2E44",
        strokeThickness: 8,
        align: "center"
      }).setOrigin(0.5, 0.5).setDepth(20).setVisible(false);
      this.layoutScene(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
      gameBus.emit("scene:ready");
      this.emitState();
    }
    resetRunState() {
      this.screen = "title";
      this.phase = "idle";
      this.paused = false;
      this.roundIndex = 0;
      this.score = 0;
      this.lives = 3;
      this.maxLives = 3;
      this.streak = 0;
      this.bestStreak = 0;
      this.trainsCoupled = 0;
      this.attempts = 0;
      this.timeRemaining = 0;
      this.selectedOptionIndex = -1;
      this.commaEnabled = false;
      this.trainProgress = 0;
      this.phaseTimer = 0;
      this.currentPuzzle = null;
    }
    createParticleTextures() {
      if (!this.textures.exists("steam_puff")) {
        const g = this.add.graphics();
        g.fillStyle(16776176, 1);
        g.fillCircle(24, 24, 20);
        g.fillStyle(15260085, 0.55);
        g.fillCircle(28, 28, 12);
        g.generateTexture("steam_puff", 48, 48);
        g.destroy();
      }
      if (!this.textures.exists("spark_star")) {
        const g = this.add.graphics();
        g.fillStyle(16765516, 1);
        g.lineStyle(2, 1715780, 1);
        g.beginPath();
        const cx = 16;
        const cy = 16;
        for (let i = 0; i < 8; i++) {
          const r = i % 2 === 0 ? 14 : 6;
          const a = i * Math.PI / 4;
          const px = cx + Math.cos(a) * r;
          const py = cy + Math.sin(a) * r;
          if (i === 0) g.moveTo(px, py);
          else g.lineTo(px, py);
        }
        g.closePath();
        g.fillPath();
        g.strokePath();
        g.generateTexture("spark_star", 32, 32);
        g.destroy();
      }
      if (!this.textures.exists("dust_puff")) {
        const g = this.add.graphics();
        g.fillStyle(14261094, 1);
        g.fillCircle(20, 20, 16);
        g.generateTexture("dust_puff", 40, 40);
        g.destroy();
      }
    }
    createAmbientTrain(facingRight) {
      const locoKey = facingRight ? "locomotive_left" : "locomotive_right";
      const loco = this.add.image(facingRight ? 180 : -180, 0, locoKey).setOrigin(0.5, 0.5);
      const car = this.add.image(facingRight ? -205 : 205, 0, "clause_car").setOrigin(0.5, 0.5);
      return this.add.container(0, 0, [car, loco]).setDepth(7).setAlpha(0.92);
    }
    handleResize(gameSize) {
      this.layoutScene(gameSize.width, gameSize.height);
    }
    layoutScene(width, height) {
      this.viewW = Math.max(320, width);
      this.viewH = Math.max(240, height);
      this.centerY = this.viewH * 0.52;
      const bgScaleX = this.viewW / 2048;
      const bgScaleY = this.viewH / 1024;
      const bgScale = Math.max(bgScaleX, bgScaleY);
      this.bgImage.setPosition(this.viewW * 0.5, this.centerY).setScale(bgScale);
      this.trackScale = import_phaser.default.Math.Clamp(Math.min(this.viewW / 1280, this.viewH / 640), 0.36, 0.88);
      const turntableScale = this.trackScale * 0.52;
      this.turntable.setPosition(this.viewW * 0.5, this.centerY).setScale(turntableScale);
      this.leftTrain.setScale(this.trackScale * 0.68);
      this.rightTrain.setScale(this.trackScale * 0.68);
      const ambientScale = this.trackScale * 0.52;
      this.ambientTop.setScale(ambientScale);
      this.ambientBottom.setScale(ambientScale);
      this.ambientTop.y = this.centerY - 196 * bgScale;
      this.ambientBottom.y = this.centerY + 196 * bgScale;
      if (this.ambientTop.x === 0) this.ambientTop.x = this.viewW * 0.25;
      if (this.ambientBottom.x === 0) this.ambientBottom.x = this.viewW * 0.75;
      this.expressBanner.setPosition(this.viewW * 0.5, this.centerY - 76 * this.trackScale);
      this.updateTrainVisualPositions();
      this.redrawHubIndicators();
    }
    // ---------------- PUBLIC GAMEPLAY API ----------------
    startMode(mode) {
      unlockAndStartBgm();
      this.mode = mode;
      const cfg = MODE_CONFIG[mode];
      this.screen = "playing";
      this.paused = false;
      this.puzzleDeck = shufflePuzzles();
      this.roundIndex = 0;
      this.score = 0;
      this.lives = cfg.lives;
      this.maxLives = cfg.lives;
      this.streak = 0;
      this.bestStreak = 0;
      this.trainsCoupled = 0;
      this.attempts = 0;
      this.timeRemaining = cfg.timeLimit;
      this.expressBanner.setVisible(false);
      this.ambientTop.setVisible(false);
      this.ambientBottom.setVisible(false);
      this.leftTrain.setVisible(true);
      this.rightTrain.setVisible(true);
      playSfx("whistle", { volume: 0.55 });
      this.spawnNextTrainPair();
    }
    returnToTitle() {
      this.screen = "title";
      this.phase = "idle";
      this.currentPuzzle = null;
      this.leftTrain.setVisible(false);
      this.rightTrain.setVisible(false);
      this.expressBanner.setVisible(false);
      this.ambientTop.setVisible(true);
      this.ambientBottom.setVisible(true);
      this.progressBarGfx.clear();
      this.emitState();
    }
    selectOption(index) {
      if (this.screen !== "playing" || this.phase !== "approaching" || !this.currentPuzzle) return;
      if (index < 0 || index >= this.currentPuzzle.options.length) return;
      this.selectedOptionIndex = index;
      playSfx("switch", { rate: 0.96 + index * 0.04 });
      this.redrawHubIndicators();
      this.emitState();
    }
    toggleComma() {
      if (this.screen !== "playing" || this.phase !== "approaching") return;
      this.commaEnabled = !this.commaEnabled;
      playSfx("comma", { rate: this.commaEnabled ? 1.08 : 0.88 });
      this.redrawHubIndicators();
      this.emitState();
    }
    coupleNow() {
      if (this.screen !== "playing" || this.phase !== "approaching" || !this.currentPuzzle) return;
      this.evaluateCoupling(true);
    }
    advanceAfterFeedback() {
      if (this.screen !== "playing") return;
      if (this.phase === "derailed" || this.phase === "coupled") {
        this.checkShiftEndOrNext();
      }
    }
    setPaused(p) {
      this.paused = p;
    }
    getMultiplier() {
      return Math.min(5, 1 + Math.floor(this.streak / 2));
    }
    getCurrentPuzzle() {
      return this.currentPuzzle;
    }
    getStateSnapshot() {
      const selectedWord = this.currentPuzzle && this.selectedOptionIndex >= 0 ? this.currentPuzzle.options[this.selectedOptionIndex]?.word ?? null : null;
      const cfg = MODE_CONFIG[this.mode];
      return {
        screen: this.screen,
        mode: this.mode,
        score: Math.round(this.score),
        lives: this.lives,
        maxLives: this.maxLives,
        streak: this.streak,
        bestStreak: this.bestStreak,
        multiplier: this.getMultiplier(),
        roundIndex: this.roundIndex,
        totalRounds: cfg.totalRounds,
        timeRemaining: Math.max(0, Math.ceil(this.timeRemaining)),
        trainsCoupled: this.trainsCoupled,
        attempts: this.attempts,
        selectedOptionIndex: this.selectedOptionIndex,
        commaEnabled: this.commaEnabled,
        trainProgress: Number(this.trainProgress.toFixed(3)),
        phase: this.phase,
        currentPuzzleId: this.currentPuzzle?.id ?? null,
        player: {
          selectedWord,
          commaEnabled: this.commaEnabled,
          badge: computeBadgeForScore(this.score)
        }
      };
    }
    // ---------------- INTERNAL GAMEPLAY FLOW ----------------
    spawnNextTrainPair() {
      if (this.puzzleDeck.length === 0) {
        this.puzzleDeck = shufflePuzzles();
      }
      this.currentPuzzle = this.puzzleDeck.pop();
      this.roundIndex += 1;
      this.selectedOptionIndex = -1;
      this.commaEnabled = false;
      this.trainProgress = 0;
      this.phase = "approaching";
      this.phaseTimer = 0;
      this.tickWarnTimer = 0;
      const cfg = MODE_CONFIG[this.mode];
      if (this.mode === "endless_rush") {
        const speedups = Math.floor(this.trainsCoupled / 2);
        this.approachDuration = Math.max(6.2, cfg.baseDuration - speedups * 1.05);
      } else if (this.mode === "speed_run") {
        this.approachDuration = Math.max(7.5, cfg.baseDuration - Math.floor(this.trainsCoupled / 3) * 0.6);
      } else {
        this.approachDuration = Math.max(10.5, cfg.baseDuration - (this.roundIndex - 1) * 0.45);
      }
      this.tweens.killTweensOf([this.leftTrain, this.rightTrain, this.expressBanner]);
      this.leftTrain.setAngle(0).setAlpha(1);
      this.rightTrain.setAngle(0).setAlpha(1);
      this.leftRoofTag.setText("CLAUSE 1");
      this.rightRoofTag.setText("CLAUSE 2");
      this.expressBanner.setVisible(false);
      this.updateTrainVisualPositions();
      this.redrawHubIndicators();
      gameBus.emit("puzzle:loaded", this.currentPuzzle, this.getStateSnapshot());
      this.emitState();
    }
    evaluateCoupling(manualEarly) {
      if (!this.currentPuzzle) return;
      const puzzle = this.currentPuzzle;
      this.attempts += 1;
      const chosenOpt = this.selectedOptionIndex >= 0 ? puzzle.options[this.selectedOptionIndex] : null;
      const correctConnector = puzzle.requiresComma ? `, ${puzzle.answer}` : puzzle.answer;
      const correctSentence = `${puzzle.leftClause}${puzzle.requiresComma ? "," : ""} ${puzzle.answer} ${puzzle.rightClause}`;
      let outcome;
      if (!chosenOpt) {
        outcome = {
          correct: false,
          reason: "no_selection",
          bangTitle: "SWITCH MISSED!",
          explanation: `No conjunction switch was thrown in time! Use "${correctConnector}" for ${puzzle.logicLabel.toLowerCase()}.`,
          correctSentence,
          pointsAwarded: 0,
          speedBonus: 0
        };
      } else if (chosenOpt.word !== puzzle.answer) {
        outcome = {
          correct: false,
          reason: "wrong_conjunction",
          bangTitle: Math.random() < 0.5 ? "DERAILED!" : "LOGIC SPLAT!",
          explanation: `"${chosenOpt.word}" shows ${chosenOpt.meaning}, not ${puzzle.logicLabel.toLowerCase()}. ${puzzle.wrongLogicFlavor}`,
          correctSentence,
          pointsAwarded: 0,
          speedBonus: 0
        };
      } else if (puzzle.requiresComma && !this.commaEnabled) {
        outcome = {
          correct: false,
          reason: "missing_comma",
          bangTitle: "COMMA CRASH!",
          explanation: `Right word ("${puzzle.answer}"), missing comma! Joining 2 full clauses with FANBOYS needs a comma before "${puzzle.answer}".`,
          correctSentence,
          pointsAwarded: 0,
          speedBonus: 0
        };
      } else if (!puzzle.requiresComma && this.commaEnabled) {
        outcome = {
          correct: false,
          reason: "extra_comma",
          bangTitle: "COMMA JAM!",
          explanation: `Right word ("${puzzle.answer}"), extra comma! Subordinating conjunctions in the middle of a sentence need NO comma.`,
          correctSentence,
          pointsAwarded: 0,
          speedBonus: 0
        };
      } else {
        this.streak += 1;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        this.trainsCoupled += 1;
        const mult = this.getMultiplier();
        const basePts = 120 * mult;
        const speedBonus = manualEarly ? Math.round(Math.max(10, (1 - this.trainProgress) * 100)) * mult : 20 * mult;
        const totalPts = basePts + speedBonus;
        this.score += totalPts;
        outcome = {
          correct: true,
          reason: "express",
          bangTitle: speedBonus >= 80 ? "EXPRESS BOOST!" : "COUPLED!",
          explanation: `Spot-on ${puzzle.logicLabel.toLowerCase()} logic with "${correctConnector}"!`,
          correctSentence,
          pointsAwarded: totalPts,
          speedBonus
        };
      }
      if (outcome.correct) {
        this.phase = "coupled";
        this.phaseTimer = 0;
        this.trainProgress = 1;
        this.coupleVelocity = 0;
        this.updateTrainVisualPositions();
        playSfx("couple", { volume: 0.78 });
        if (this.streak >= 2) {
          playSfx("whistle", { volume: 0.42, rate: 1.08 });
        }
        this.sparkEmitter.explode(26, this.viewW * 0.5, this.centerY);
        this.steamEmitter.explode(14, this.viewW * 0.5, this.centerY - 12);
        this.expressBanner.setText(`${outcome.bangTitle} +${outcome.pointsAwarded}`).setColor("#FFD24C").setScale(0.5).setAlpha(1).setVisible(true);
        this.tweens.add({
          targets: this.expressBanner,
          scale: 1.05,
          y: this.centerY - 104 * this.trackScale,
          duration: 320,
          ease: "Back.easeOut"
        });
      } else {
        this.phase = "derailed";
        this.phaseTimer = 0;
        this.streak = 0;
        if (this.mode !== "speed_run") {
          this.lives = Math.max(0, this.lives - 1);
        }
        playSfx("derail", { volume: 0.75 });
        this.cameras.main.shake(260, 9e-3);
        this.dustEmitter.explode(22, this.viewW * 0.5, this.centerY);
        this.tweens.add({
          targets: this.leftTrain,
          angle: -16,
          y: this.centerY - 22 * this.trackScale,
          x: this.leftTrain.x - 28 * this.trackScale,
          duration: 280,
          ease: "Back.easeOut"
        });
        this.tweens.add({
          targets: this.rightTrain,
          angle: 17,
          y: this.centerY + 24 * this.trackScale,
          x: this.rightTrain.x + 28 * this.trackScale,
          duration: 280,
          ease: "Back.easeOut"
        });
      }
      gameBus.emit("round:outcome", outcome, this.getStateSnapshot());
      this.emitState();
    }
    checkShiftEndOrNext() {
      const cfg = MODE_CONFIG[this.mode];
      const outOfLives = this.mode !== "speed_run" && this.lives <= 0;
      const finishedRounds = this.mode === "mad_conductor" && this.roundIndex >= cfg.totalRounds;
      const outOfTime = this.mode === "speed_run" && this.timeRemaining <= 0;
      if (outOfLives || finishedRounds || outOfTime) {
        this.finishShift();
      } else {
        this.spawnNextTrainPair();
      }
    }
    finishShift() {
      this.screen = "gameover";
      this.phase = "idle";
      this.progressBarGfx.clear();
      playSfx("badge", { volume: 0.72 });
      const snap = this.getStateSnapshot();
      const badge = computeBadgeForScore(this.score);
      gameBus.emit("shift:complete", snap, badge);
      this.emitState();
    }
    // ---------------- UPDATE & DETERMINISTIC SIMULATION ----------------
    update(_time, delta) {
      const dt = Math.min(delta, 100) / 1e3;
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (this.paused || dt <= 0) return;
      this.chugTime += dt;
      if (this.screen === "title") {
        const speed = 115 * this.trackScale;
        this.ambientTop.x += speed * dt;
        if (this.ambientTop.x > this.viewW + 320) this.ambientTop.x = -320;
        this.ambientBottom.x -= speed * 0.88 * dt;
        if (this.ambientBottom.x < -320) this.ambientBottom.x = this.viewW + 320;
        this.steamTimer += dt;
        if (this.steamTimer >= 0.28) {
          this.steamTimer = 0;
          this.steamEmitter.emitParticleAt(this.ambientTop.x + 70 * this.trackScale, this.ambientTop.y, 1);
          this.steamEmitter.emitParticleAt(this.ambientBottom.x - 70 * this.trackScale, this.ambientBottom.y, 1);
        }
        this.turntable.rotation = Math.sin(this.chugTime * 0.6) * 0.04;
        return;
      }
      if (this.screen !== "playing") return;
      if (this.mode === "speed_run" && this.phase === "approaching") {
        const prevSec = Math.ceil(this.timeRemaining);
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);
        const nextSec = Math.ceil(this.timeRemaining);
        if (nextSec !== prevSec) {
          this.emitState();
        }
        if (this.timeRemaining <= 0) {
          this.finishShift();
          return;
        }
      }
      if (this.phase === "approaching") {
        this.trainProgress = Math.min(1, this.trainProgress + dt / this.approachDuration);
        this.updateTrainVisualPositions();
        this.redrawHubIndicators();
        this.steamTimer += dt;
        if (this.steamTimer >= 0.22) {
          this.steamTimer = 0;
          const leftSmokeX = this.leftTrain.x + 175 * this.trackScale * 0.68;
          const rightSmokeX = this.rightTrain.x - 175 * this.trackScale * 0.68;
          this.steamEmitter.emitParticleAt(leftSmokeX, this.centerY - 4, 1);
          this.steamEmitter.emitParticleAt(rightSmokeX, this.centerY - 4, 1);
        }
        if (this.trainProgress >= 0.78) {
          this.tickWarnTimer += dt;
          if (this.tickWarnTimer >= 0.45) {
            this.tickWarnTimer = 0;
            playSfx("tick", { volume: 0.45, rate: 1 + (this.trainProgress - 0.78) * 1.4 });
          }
        }
        if (this.trainProgress >= 1) {
          this.evaluateCoupling(false);
        }
      } else if (this.phase === "coupled") {
        this.phaseTimer += dt;
        this.coupleVelocity = Math.min(1500, this.coupleVelocity + 2400 * dt);
        this.leftTrain.x += this.coupleVelocity * dt;
        this.rightTrain.x += this.coupleVelocity * dt;
        this.steamTimer += dt;
        if (this.steamTimer >= 0.06) {
          this.steamTimer = 0;
          this.sparkEmitter.emitParticleAt(this.leftTrain.x + 140 * this.trackScale * 0.68, this.centerY, 1);
          this.steamEmitter.emitParticleAt(this.leftTrain.x + 120 * this.trackScale * 0.68, this.centerY - 6, 1);
        }
        if (this.phaseTimer >= 1.15) {
          this.checkShiftEndOrNext();
        }
      } else if (this.phase === "derailed") {
        this.phaseTimer += dt;
        if (this.phaseTimer >= 4.2) {
          this.checkShiftEndOrNext();
        }
      }
    }
    updateTrainVisualPositions() {
      if (this.phase === "coupled" || this.phase === "derailed") return;
      const halfW = this.viewW * 0.5;
      const trainVisualScale = this.trackScale * 0.68;
      const hubGap = 258 * trainVisualScale;
      const startOffset = Math.max(halfW * 0.88, hubGap + 210 * trainVisualScale);
      const bob = Math.sin(this.chugTime * 16) * 1.6;
      const currentOffset = import_phaser.default.Math.Linear(startOffset, hubGap, this.trainProgress);
      this.leftTrain.setPosition(halfW - currentOffset, this.centerY + bob);
      this.rightTrain.setPosition(halfW + currentOffset, this.centerY - bob);
    }
    redrawHubIndicators() {
      this.hubRing.clear();
      this.progressBarGfx.clear();
      const cx = this.viewW * 0.5;
      const cy = this.centerY;
      const r = 82 * this.trackScale;
      let ringColor = 15247397;
      if (this.currentPuzzle && this.selectedOptionIndex >= 0) {
        const opt = this.currentPuzzle.options[this.selectedOptionIndex];
        ringColor = opt.category === "fanboys" ? 14235689 : 2062970;
      }
      this.hubRing.lineStyle(6 * this.trackScale, ringColor, 0.92);
      this.hubRing.strokeCircle(cx, cy, r);
      if (this.commaEnabled) {
        this.hubRing.lineStyle(4 * this.trackScale, 16765516, 0.95);
        this.hubRing.strokeCircle(cx, cy, r + 9 * this.trackScale);
      }
      if (this.screen === "playing" && this.phase === "approaching") {
        const barW = Math.min(340, this.viewW * 0.34);
        const barH = 12;
        const bx = cx - barW * 0.5;
        const by = cy + r + 18 * this.trackScale;
        this.progressBarGfx.fillStyle(1715780, 0.9);
        this.progressBarGfx.fillRoundedRect(bx - 3, by - 3, barW + 6, barH + 6, 8);
        const fillColor = this.trainProgress > 0.78 ? 14235689 : this.trainProgress > 0.5 ? 15247397 : 2062970;
        this.progressBarGfx.fillStyle(fillColor, 1);
        this.progressBarGfx.fillRoundedRect(bx, by, Math.max(6, barW * this.trainProgress), barH, 5);
      }
    }
    emitState() {
      gameBus.emit("state:changed", this.getStateSnapshot());
    }
  };

  // src/ui/HudController.ts
  var MODE_ORDER = ["mad_conductor", "speed_run", "endless_rush"];
  var MODE_TITLES = {
    mad_conductor: "MAD CONDUCTOR",
    speed_run: "SPEED RUN",
    endless_rush: "ENDLESS FREIGHT"
  };
  var HudController = class {
    scene;
    save;
    selectedMode = "mad_conductor";
    sceneReady = false;
    // DOM references
    titleOverlay = document.getElementById("title-overlay");
    summaryOverlay = document.getElementById("summary-overlay");
    hudTop = document.getElementById("hud-top");
    clauseStrip = document.getElementById("clause-strip");
    switchboard = document.getElementById("switchboard");
    comicPopup = document.getElementById("comic-popup");
    btnStart = document.getElementById("btn-start");
    btnMute = document.getElementById("btn-mute");
    btnComma = document.getElementById("btn-comma");
    btnCouple = document.getElementById("btn-couple");
    btnComicNext = document.getElementById("btn-comic-next");
    btnReplay = document.getElementById("btn-replay");
    btnNextMode = document.getElementById("btn-next-mode");
    btnMenu = document.getElementById("btn-menu");
    titleBestScore = document.getElementById("title-best-score");
    titleBestBadge = document.getElementById("title-best-badge");
    modeTickets = Array.from(document.querySelectorAll(".mode-ticket"));
    conjButtons = Array.from(document.querySelectorAll(".conj-btn"));
    hudMode = document.getElementById("hud-mode");
    hudProgressLabel = document.getElementById("hud-progress-label");
    hudProgress = document.getElementById("hud-progress");
    hudLivesPlate = document.getElementById("hud-lives-plate");
    hudLives = document.getElementById("hud-lives");
    hudScore = document.getElementById("hud-score");
    hudStreak = document.getElementById("hud-streak");
    clauseLeft = document.getElementById("clause-left");
    clauseRight = document.getElementById("clause-right");
    logicHint = document.getElementById("logic-hint");
    junctionPreviewWord = document.getElementById("junction-preview-word");
    conductorTip = document.getElementById("conductor-tip");
    controlsHint = document.getElementById("controls-hint");
    commaStatus = document.getElementById("comma-status");
    comicBang = document.getElementById("comic-bang");
    comicMsg = document.getElementById("comic-msg");
    comicFix = document.getElementById("comic-fix");
    summaryTitle = document.getElementById("summary-title");
    summarySub = document.getElementById("summary-sub");
    summaryBadgeImg = document.getElementById("summary-badge-img");
    summaryBadgeRank = document.getElementById("summary-badge-rank");
    summaryBadgeDesc = document.getElementById("summary-badge-desc");
    statScore = document.getElementById("stat-score");
    statCoupled = document.getElementById("stat-coupled");
    statAccuracy = document.getElementById("stat-accuracy");
    statStreak = document.getElementById("stat-streak");
    constructor(scene, initialSave) {
      this.scene = scene;
      this.save = initialSave;
      setMuted(initialSave.muted);
      this.updateMuteLabel();
      this.updateTitleRecords();
      this.updateDeviceHints();
      this.bindDomEvents();
      this.bindGameEvents();
    }
    updateDeviceHints() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      if (isCoarse) {
        this.controlsHint.textContent = "Tap a switch, toggle Comma, then tap COUPLE!";
      }
    }
    updateTitleRecords() {
      this.titleBestScore.textContent = String(this.save.highScore);
      this.titleBestBadge.textContent = badgeLabel(this.save.bestBadge);
    }
    updateMuteLabel() {
      this.btnMute.textContent = isMuted() ? "SFX OFF" : "SFX ON";
    }
    bindDomEvents() {
      this.modeTickets.forEach((btn) => {
        btn.addEventListener("click", () => {
          unlockAndStartBgm();
          playSfx("switch", { volume: 0.55 });
          const mode = btn.dataset.mode;
          if (mode) {
            this.selectedMode = mode;
            this.modeTickets.forEach((b) => b.classList.toggle("selected", b === btn));
          }
        });
      });
      this.btnStart.addEventListener("click", () => {
        if (!this.sceneReady) return;
        this.startShift(this.selectedMode);
      });
      this.conjButtons.forEach((btn, idx) => {
        btn.addEventListener("click", () => {
          this.scene.selectOption(idx);
        });
      });
      this.btnComma.addEventListener("click", () => {
        this.scene.toggleComma();
      });
      this.btnCouple.addEventListener("click", () => {
        this.scene.coupleNow();
      });
      this.btnComicNext.addEventListener("click", () => {
        this.comicPopup.classList.add("hidden");
        this.scene.advanceAfterFeedback();
      });
      this.btnMute.addEventListener("click", async () => {
        const muted = toggleMute();
        this.updateMuteLabel();
        this.save = await saveMutePref(this.save, muted);
      });
      this.btnReplay.addEventListener("click", () => {
        this.startShift(this.selectedMode);
      });
      this.btnNextMode.addEventListener("click", () => {
        const idx = MODE_ORDER.indexOf(this.selectedMode);
        const nextMode = MODE_ORDER[(idx + 1) % MODE_ORDER.length];
        this.selectedMode = nextMode;
        this.modeTickets.forEach((b) => b.classList.toggle("selected", b.dataset.mode === nextMode));
        this.startShift(nextMode);
      });
      this.btnMenu.addEventListener("click", () => {
        this.summaryOverlay.classList.add("hidden");
        this.comicPopup.classList.add("hidden");
        this.hudTop.classList.add("hidden");
        this.clauseStrip.classList.add("hidden");
        this.switchboard.classList.add("hidden");
        this.titleOverlay.classList.remove("hidden");
        this.scene.returnToTitle();
      });
      window.addEventListener("keydown", (e) => {
        const snap = this.scene.getStateSnapshot();
        if (snap.screen === "title") {
          if ((e.key === "Enter" || e.key === " ") && this.sceneReady) {
            e.preventDefault();
            this.startShift(this.selectedMode);
          }
          return;
        }
        if (e.key === "m" || e.key === "M") {
          this.btnMute.click();
          return;
        }
        if (snap.screen === "playing") {
          if (!this.comicPopup.classList.contains("hidden")) {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              this.btnComicNext.click();
            }
            return;
          }
          if (e.key >= "1" && e.key <= "4") {
            this.scene.selectOption(Number(e.key) - 1);
          } else if (e.key === " " || e.key === "c" || e.key === "C" || e.key === ",") {
            e.preventDefault();
            this.scene.toggleComma();
          } else if (e.key === "Enter") {
            e.preventDefault();
            this.scene.coupleNow();
          }
        } else if (snap.screen === "gameover") {
          if (e.key === "Enter") {
            e.preventDefault();
            this.startShift(this.selectedMode);
          }
        }
      });
    }
    bindGameEvents() {
      gameBus.on("scene:ready", () => {
        this.sceneReady = true;
        this.btnStart.disabled = false;
        this.btnStart.textContent = "START SHIFT";
      });
      gameBus.on("puzzle:loaded", (puzzle, snap) => {
        this.comicPopup.classList.add("hidden");
        this.renderPuzzle(puzzle, snap);
      });
      gameBus.on("state:changed", (snap) => {
        this.renderHud(snap);
      });
      gameBus.on("round:outcome", (outcome) => {
        if (!outcome.correct) {
          this.showComicPopup(outcome);
        }
      });
      gameBus.on("shift:complete", async (snap, badge) => {
        this.comicPopup.classList.add("hidden");
        this.save = await recordShiftResult(this.save, snap.score, snap.trainsCoupled);
        this.updateTitleRecords();
        this.showSummary(snap, badge);
      });
    }
    startShift(mode) {
      this.selectedMode = mode;
      this.titleOverlay.classList.add("hidden");
      this.summaryOverlay.classList.add("hidden");
      this.comicPopup.classList.add("hidden");
      this.hudTop.classList.remove("hidden");
      this.clauseStrip.classList.remove("hidden");
      this.switchboard.classList.remove("hidden");
      this.scene.startMode(mode);
    }
    renderPuzzle(puzzle, snap) {
      this.clauseLeft.textContent = puzzle.leftClause;
      this.clauseRight.textContent = puzzle.rightClause;
      this.logicHint.textContent = `LOGIC: ${puzzle.logicLabel.toUpperCase()}`;
      this.conductorTip.textContent = puzzle.conductorTip;
      puzzle.options.forEach((opt, i) => {
        const btn = this.conjButtons[i];
        if (!btn) return;
        const wordEl = btn.querySelector(".conj-word");
        const typeEl = btn.querySelector(".conj-type");
        if (wordEl) wordEl.textContent = opt.word;
        if (typeEl) {
          typeEl.textContent = opt.category === "fanboys" ? "FANBOYS" : "SUB";
          typeEl.className = `conj-type ${opt.category === "fanboys" ? "fanboys" : "sub"}`;
        }
        btn.classList.remove("selected");
      });
      this.renderHud(snap);
    }
    renderHud(snap) {
      if (snap.screen !== "playing") return;
      this.hudMode.textContent = MODE_TITLES[snap.mode];
      this.hudScore.textContent = String(snap.score);
      this.hudStreak.textContent = `x${snap.multiplier}`;
      if (snap.mode === "speed_run") {
        this.hudProgressLabel.textContent = "TIME";
        this.hudProgress.textContent = `${snap.timeRemaining}s`;
        this.hudLivesPlate.classList.add("hidden");
      } else if (snap.mode === "endless_rush") {
        this.hudProgressLabel.textContent = "COUPLED";
        this.hudProgress.textContent = String(snap.trainsCoupled);
        this.hudLivesPlate.classList.remove("hidden");
      } else {
        this.hudProgressLabel.textContent = "TRAIN";
        this.hudProgress.textContent = `${snap.roundIndex}/${snap.totalRounds}`;
        this.hudLivesPlate.classList.remove("hidden");
      }
      const lamps = Array.from(this.hudLives.querySelectorAll(".signal-lamp"));
      lamps.forEach((lamp, i) => {
        lamp.classList.toggle("lost", i >= snap.lives);
      });
      this.conjButtons.forEach((btn, i) => {
        btn.classList.toggle("selected", i === snap.selectedOptionIndex);
      });
      this.btnComma.classList.toggle("active", snap.commaEnabled);
      this.commaStatus.textContent = snap.commaEnabled ? "ON ( , )" : "OFF";
      const word = snap.player.selectedWord;
      if (!word) {
        this.junctionPreviewWord.innerHTML = snap.commaEnabled ? '<span class="comma-highlight">,</span> ?' : "?";
      } else if (snap.commaEnabled) {
        this.junctionPreviewWord.innerHTML = `<span class="comma-highlight">,</span> ${word}`;
      } else {
        this.junctionPreviewWord.textContent = word;
      }
    }
    showComicPopup(outcome) {
      this.comicPopup.classList.toggle("success", outcome.correct);
      this.comicBang.textContent = outcome.bangTitle;
      this.comicMsg.textContent = outcome.explanation;
      this.comicFix.textContent = `Correct: "${outcome.correctSentence}"`;
      this.comicPopup.classList.remove("hidden");
    }
    showSummary(snap, badge) {
      this.hudTop.classList.add("hidden");
      this.clauseStrip.classList.add("hidden");
      this.switchboard.classList.add("hidden");
      const accuracy = snap.attempts > 0 ? Math.round(snap.trainsCoupled / snap.attempts * 100) : 0;
      this.summaryTitle.textContent = snap.mode === "speed_run" ? "SPEED RUN COMPLETE!" : snap.lives <= 0 ? "SHIFT DERAILED!" : "SHIFT COMPLETE!";
      this.summarySub.textContent = badge === "gold" ? "Top-notch rail-logic mastery, Chief Inspector!" : badge === "silver" ? "Smooth tracks and sharp conjunction timing!" : badge === "bronze" ? "Solid shift! Watch those FANBOYS commas for Silver!" : "Keep practicing FANBOYS commas & subordinating switches!";
      this.summaryBadgeImg.className = `badge-img ${badge}`;
      this.summaryBadgeRank.textContent = badge === "none" ? "TRAINEE CONDUCTOR" : `${badgeLabel(badge)} BADGE`;
      this.summaryBadgeDesc.textContent = badge === "gold" ? "Earned 2,000+ pts! Master of clauses & commas." : badge === "silver" ? "Earned 1,200+ pts! Reach 2,000 pts for Gold." : badge === "bronze" ? "Earned 500+ pts! Reach 1,200 pts for Silver." : "Score 500+ pts to earn your Bronze Inspector Badge!";
      this.statScore.textContent = String(snap.score);
      this.statCoupled.textContent = String(snap.trainsCoupled);
      this.statAccuracy.textContent = `${accuracy}%`;
      this.statStreak.textContent = String(snap.bestStreak);
      const nextIdx = (MODE_ORDER.indexOf(this.selectedMode) + 1) % MODE_ORDER.length;
      this.btnNextMode.textContent = `TRY ${MODE_TITLES[MODE_ORDER[nextIdx]]} \u2192`;
      this.summaryOverlay.classList.remove("hidden");
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const [saveData] = await Promise.all([hydrateSave(), initAudio()]);
    const scene = new RailYardScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1A2E44",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        powerPreference: "high-performance"
      },
      scene: [scene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          scene.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          scene.setPaused(false);
        });
      }
    });
    const hud = new HudController(scene, saveData);
    window.game = {
      get state() {
        return scene.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startMode(mode) {
        hud.startShift(mode ?? "mad_conductor");
      },
      selectOption(index) {
        scene.selectOption(index);
      },
      toggleComma() {
        scene.toggleComma();
      },
      coupleNow() {
        scene.coupleNow();
      }
    };
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUF4ZThKRS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvc2NlbmVzL1JhaWxZYXJkU2NlbmUudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvZGF0YS9wdXp6bGVzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3VpL0h1ZENvbnRyb2xsZXIudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFJhaWxZYXJkU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9SYWlsWWFyZFNjZW5lJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL0h1ZENvbnRyb2xsZXInO1xuaW1wb3J0IHsgaHlkcmF0ZVNhdmUgfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHsgaW5pdEF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBHYW1lTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBFbnN1cmUgb2ZmbGluZSBPRkwgZm9udHMgYXJlIGxvYWRlZCBiZWZvcmUgUGhhc2VyIHJlbmRlcnMgYW55IGNhbnZhcyB0ZXh0XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfVxuXG4gIGNvbnN0IFtzYXZlRGF0YV0gPSBhd2FpdCBQcm9taXNlLmFsbChbaHlkcmF0ZVNhdmUoKSwgaW5pdEF1ZGlvKCldKTtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBSYWlsWWFyZFNjZW5lKCk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMUEyRTQ0JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIHBvd2VyUHJlZmVyZW5jZTogJ2hpZ2gtcGVyZm9ybWFuY2UnLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEd1YXJkIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBzY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgICB9KTtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoc2NlbmUsIHNhdmVEYXRhKTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyBkZWJ1Zy9zdGF0ZSBoYW5kbGUgZm9yIGF1dG9tYXRlZCBwbGF5dGVzdGluZ1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRNb2RlKG1vZGU/OiBHYW1lTW9kZSkge1xuICAgICAgaHVkLnN0YXJ0U2hpZnQobW9kZSA/PyAnbWFkX2NvbmR1Y3RvcicpO1xuICAgIH0sXG4gICAgc2VsZWN0T3B0aW9uKGluZGV4OiBudW1iZXIpIHtcbiAgICAgIHNjZW5lLnNlbGVjdE9wdGlvbihpbmRleCk7XG4gICAgfSxcbiAgICB0b2dnbGVDb21tYSgpIHtcbiAgICAgIHNjZW5lLnRvZ2dsZUNvbW1hKCk7XG4gICAgfSxcbiAgICBjb3VwbGVOb3coKSB7XG4gICAgICBzY2VuZS5jb3VwbGVOb3coKTtcbiAgICB9LFxuICB9O1xufVxuXG5ib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7XG4gIEJhZGdlVGllcixcbiAgQ2xhdXNlUHV6emxlLFxuICBHYW1lTW9kZSxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFJvdW5kT3V0Y29tZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgc2h1ZmZsZVB1enpsZXMgfSBmcm9tICcuLi9kYXRhL3B1enpsZXMnO1xuaW1wb3J0IHsgY29tcHV0ZUJhZGdlRm9yU2NvcmUgfSBmcm9tICcuLi9zdG9yYWdlJztcbmltcG9ydCB7IHBsYXlTZngsIHVubG9ja0FuZFN0YXJ0QmdtIH0gZnJvbSAnLi4vYXVkaW8nO1xuXG5leHBvcnQgY29uc3QgZ2FtZUJ1cyA9IG5ldyBFdmVudEVtaXR0ZXIoKTtcblxuY29uc3QgTU9ERV9DT05GSUc6IFJlY29yZDxcbiAgR2FtZU1vZGUsXG4gIHsgbGFiZWw6IHN0cmluZzsgdG90YWxSb3VuZHM6IG51bWJlcjsgdGltZUxpbWl0OiBudW1iZXI7IGJhc2VEdXJhdGlvbjogbnVtYmVyOyBsaXZlczogbnVtYmVyIH1cbj4gPSB7XG4gIG1hZF9jb25kdWN0b3I6IHtcbiAgICBsYWJlbDogJ01BRCBDT05EVUNUT1InLFxuICAgIHRvdGFsUm91bmRzOiA4LFxuICAgIHRpbWVMaW1pdDogMCxcbiAgICBiYXNlRHVyYXRpb246IDE1LjUsXG4gICAgbGl2ZXM6IDMsXG4gIH0sXG4gIHNwZWVkX3J1bjoge1xuICAgIGxhYmVsOiAnU1BFRUQgUlVOJyxcbiAgICB0b3RhbFJvdW5kczogOTksXG4gICAgdGltZUxpbWl0OiA2MCxcbiAgICBiYXNlRHVyYXRpb246IDEyLjAsXG4gICAgbGl2ZXM6IDk5LFxuICB9LFxuICBlbmRsZXNzX3J1c2g6IHtcbiAgICBsYWJlbDogJ0VORExFU1MgRlJFSUdIVCcsXG4gICAgdG90YWxSb3VuZHM6IDk5OSxcbiAgICB0aW1lTGltaXQ6IDAsXG4gICAgYmFzZUR1cmF0aW9uOiAxNC4wLFxuICAgIGxpdmVzOiAzLFxuICB9LFxufTtcblxuZXhwb3J0IGNsYXNzIFJhaWxZYXJkU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICAvLyBEaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHR1cm50YWJsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBodWJSaW5nITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHByb2dyZXNzQmFyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgbGVmdFRyYWluITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBsZWZ0TG9jbyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsZWZ0Q2FyITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGxlZnRSb29mVGFnITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSByaWdodFRyYWluITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByaWdodExvY28hOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmlnaHRDYXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmlnaHRSb29mVGFnITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gQW1iaWVudCB0aXRsZSB0cmFpbnNcbiAgcHJpdmF0ZSBhbWJpZW50VG9wITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBhbWJpZW50Qm90dG9tITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICBwcml2YXRlIGV4cHJlc3NCYW5uZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGVhbUVtaXR0ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuUGFydGljbGVzLlBhcnRpY2xlRW1pdHRlcjtcbiAgcHJpdmF0ZSBzcGFya0VtaXR0ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuUGFydGljbGVzLlBhcnRpY2xlRW1pdHRlcjtcbiAgcHJpdmF0ZSBkdXN0RW1pdHRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5QYXJ0aWNsZXMuUGFydGljbGVFbWl0dGVyO1xuXG4gIC8vIExheW91dCBtZXRyaWNzXG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIGNlbnRlclkgPSAzNjA7XG4gIHByaXZhdGUgdHJhY2tTY2FsZSA9IDE7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgbW9kZTogR2FtZU1vZGUgPSAnbWFkX2NvbmR1Y3Rvcic7XG4gIHByaXZhdGUgcGhhc2U6ICdhcHByb2FjaGluZycgfCAnY291cGxlZCcgfCAnZGVyYWlsZWQnIHwgJ2lkbGUnID0gJ2lkbGUnO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgcHV6emxlRGVjazogQ2xhdXNlUHV6emxlW10gPSBbXTtcbiAgcHJpdmF0ZSBjdXJyZW50UHV6emxlOiBDbGF1c2VQdXp6bGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByb3VuZEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIG1heExpdmVzID0gMztcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWsgPSAwO1xuICBwcml2YXRlIHRyYWluc0NvdXBsZWQgPSAwO1xuICBwcml2YXRlIGF0dGVtcHRzID0gMDtcbiAgcHJpdmF0ZSB0aW1lUmVtYWluaW5nID0gMDtcblxuICBwcml2YXRlIHNlbGVjdGVkT3B0aW9uSW5kZXggPSAtMTtcbiAgcHJpdmF0ZSBjb21tYUVuYWJsZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB0cmFpblByb2dyZXNzID0gMDtcbiAgcHJpdmF0ZSBhcHByb2FjaER1cmF0aW9uID0gMTUuNTtcbiAgcHJpdmF0ZSBwaGFzZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzdGVhbVRpbWVyID0gMDtcbiAgcHJpdmF0ZSB0aWNrV2FyblRpbWVyID0gMDtcbiAgcHJpdmF0ZSBjaHVnVGltZSA9IDA7XG4gIHByaXZhdGUgY291cGxlVmVsb2NpdHkgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdSYWlsWWFyZFNjZW5lJyk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgncmFpbF95YXJkJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9yYWlsX3lhcmQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsb2NvbW90aXZlX2xlZnQnLCAnYXNzZXRzL3Nwcml0ZXMvbG9jb21vdGl2ZV9sZWZ0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbG9jb21vdGl2ZV9yaWdodCcsICdhc3NldHMvc3ByaXRlcy9sb2NvbW90aXZlX3JpZ2h0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2xhdXNlX2NhcicsICdhc3NldHMvc3ByaXRlcy9jbGF1c2VfY2FyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnanVuY3Rpb25fdHVybnRhYmxlJywgJ2Fzc2V0cy9zcHJpdGVzL2p1bmN0aW9uX3R1cm50YWJsZS5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnJlc2V0UnVuU3RhdGUoKTtcbiAgICB0aGlzLmNyZWF0ZVBhcnRpY2xlVGV4dHVyZXMoKTtcblxuICAgIC8vIEJhY2tncm91bmRcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncmFpbF95YXJkJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIFRyYWNrIHByb2dyZXNzICYgdXJnZW5jeSBiYXJzXG4gICAgdGhpcy5wcm9ncmVzc0JhckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyBDZW50cmFsIGp1bmN0aW9uIHR1cm50YWJsZVxuICAgIHRoaXMudHVybnRhYmxlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2p1bmN0aW9uX3R1cm50YWJsZScpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5odWJSaW5nID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcblxuICAgIC8vIEFtYmllbnQgYmFja2dyb3VuZCB0cmFpbnMgKHZpc2libGUgb24gdGl0bGUgc2NyZWVuKVxuICAgIHRoaXMuYW1iaWVudFRvcCA9IHRoaXMuY3JlYXRlQW1iaWVudFRyYWluKHRydWUpO1xuICAgIHRoaXMuYW1iaWVudEJvdHRvbSA9IHRoaXMuY3JlYXRlQW1iaWVudFRyYWluKGZhbHNlKTtcblxuICAgIC8vIE1haW4gZ2FtZXBsYXkgTGVmdCBUcmFpbiAoQ2FyICsgUmVkIExvY29tb3RpdmUgZmFjaW5nIHJpZ2h0KVxuICAgIHRoaXMubGVmdENhciA9IHRoaXMuYWRkLmltYWdlKC0yMDUsIDAsICdjbGF1c2VfY2FyJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmxlZnRMb2NvID0gdGhpcy5hZGQuaW1hZ2UoMTg1LCAwLCAnbG9jb21vdGl2ZV9sZWZ0Jykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmxlZnRSb29mVGFnID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KC0yMDUsIDAsICdDTEFVU0UgMScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjZweCcsXG4gICAgICAgIGNvbG9yOiAnIzFBMkU0NCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmxlZnRUcmFpbiA9IHRoaXMuYWRkXG4gICAgICAuY29udGFpbmVyKDAsIDAsIFt0aGlzLmxlZnRDYXIsIHRoaXMubGVmdExvY28sIHRoaXMubGVmdFJvb2ZUYWddKVxuICAgICAgLnNldERlcHRoKDEwKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gTWFpbiBnYW1lcGxheSBSaWdodCBUcmFpbiAoVGVhbCBMb2NvbW90aXZlIGZhY2luZyBsZWZ0ICsgQ2FyKVxuICAgIHRoaXMucmlnaHRMb2NvID0gdGhpcy5hZGQuaW1hZ2UoLTE4NSwgMCwgJ2xvY29tb3RpdmVfcmlnaHQnKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMucmlnaHRDYXIgPSB0aGlzLmFkZC5pbWFnZSgyMDUsIDAsICdjbGF1c2VfY2FyJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnJpZ2h0Um9vZlRhZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgyMDUsIDAsICdDTEFVU0UgMicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjZweCcsXG4gICAgICAgIGNvbG9yOiAnIzFBMkU0NCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnJpZ2h0VHJhaW4gPSB0aGlzLmFkZFxuICAgICAgLmNvbnRhaW5lcigwLCAwLCBbdGhpcy5yaWdodExvY28sIHRoaXMucmlnaHRDYXIsIHRoaXMucmlnaHRSb29mVGFnXSlcbiAgICAgIC5zZXREZXB0aCgxMClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIFBhcnRpY2xlIGVtaXR0ZXJzXG4gICAgdGhpcy5zdGVhbUVtaXR0ZXIgPSB0aGlzLmFkZC5wYXJ0aWNsZXMoMCwgMCwgJ3N0ZWFtX3B1ZmYnLCB7XG4gICAgICBsaWZlc3BhbjogeyBtaW46IDU1MCwgbWF4OiA5NTAgfSxcbiAgICAgIHNwZWVkOiB7IG1pbjogMTgsIG1heDogNTIgfSxcbiAgICAgIGFuZ2xlOiB7IG1pbjogMjMwLCBtYXg6IDMxMCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuMzUsIGVuZDogMS40NSB9LFxuICAgICAgYWxwaGE6IHsgc3RhcnQ6IDAuNzIsIGVuZDogMCB9LFxuICAgICAgZW1pdHRpbmc6IGZhbHNlLFxuICAgIH0pO1xuICAgIHRoaXMuc3RlYW1FbWl0dGVyLnNldERlcHRoKDE1KTtcblxuICAgIHRoaXMuc3BhcmtFbWl0dGVyID0gdGhpcy5hZGQucGFydGljbGVzKDAsIDAsICdzcGFya19zdGFyJywge1xuICAgICAgbGlmZXNwYW46IHsgbWluOiA0NTAsIG1heDogODUwIH0sXG4gICAgICBzcGVlZDogeyBtaW46IDkwLCBtYXg6IDI5MCB9LFxuICAgICAgYW5nbGU6IHsgbWluOiAwLCBtYXg6IDM2MCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuOTUsIGVuZDogMC4xIH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMSwgZW5kOiAwIH0sXG4gICAgICByb3RhdGU6IHsgbWluOiAwLCBtYXg6IDM2MCB9LFxuICAgICAgZW1pdHRpbmc6IGZhbHNlLFxuICAgIH0pO1xuICAgIHRoaXMuc3BhcmtFbWl0dGVyLnNldERlcHRoKDE2KTtcblxuICAgIHRoaXMuZHVzdEVtaXR0ZXIgPSB0aGlzLmFkZC5wYXJ0aWNsZXMoMCwgMCwgJ2R1c3RfcHVmZicsIHtcbiAgICAgIGxpZmVzcGFuOiB7IG1pbjogNTAwLCBtYXg6IDkwMCB9LFxuICAgICAgc3BlZWQ6IHsgbWluOiA2MCwgbWF4OiAyMDAgfSxcbiAgICAgIGFuZ2xlOiB7IG1pbjogMCwgbWF4OiAzNjAgfSxcbiAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjUsIGVuZDogMS41IH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMC44NSwgZW5kOiAwIH0sXG4gICAgICBlbWl0dGluZzogZmFsc2UsXG4gICAgfSk7XG4gICAgdGhpcy5kdXN0RW1pdHRlci5zZXREZXB0aCgxNik7XG5cbiAgICAvLyBGbG9hdGluZyBleHByZXNzIGJvbnVzIHN0YW1wIGluIHdvcmxkXG4gICAgdGhpcy5leHByZXNzQmFubmVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdCYW5nZXJzLCBJbXBhY3QsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzU0cHgnLFxuICAgICAgICBjb2xvcjogJyNGRkZCRjAnLFxuICAgICAgICBzdHJva2U6ICcjMUEyRTQ0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA4LFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0XG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIH0pO1xuXG4gICAgLy8gTm90aWZ5IFVJIHRoYXQgdGhlIFBoYXNlciBzY2VuZSBpcyByZWFkeVxuICAgIGdhbWVCdXMuZW1pdCgnc2NlbmU6cmVhZHknKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNldFJ1blN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnBoYXNlID0gJ2lkbGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5yb3VuZEluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLm1heExpdmVzID0gMztcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLnRyYWluc0NvdXBsZWQgPSAwO1xuICAgIHRoaXMuYXR0ZW1wdHMgPSAwO1xuICAgIHRoaXMudGltZVJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5zZWxlY3RlZE9wdGlvbkluZGV4ID0gLTE7XG4gICAgdGhpcy5jb21tYUVuYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLnRyYWluUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG4gICAgdGhpcy5jdXJyZW50UHV6emxlID0gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGFydGljbGVUZXh0dXJlcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzdGVhbV9wdWZmJykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZiZjAsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKDI0LCAyNCwgMjApO1xuICAgICAgZy5maWxsU3R5bGUoMHhlOGQ5YjUsIDAuNTUpO1xuICAgICAgZy5maWxsQ2lyY2xlKDI4LCAyOCwgMTIpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ3N0ZWFtX3B1ZmYnLCA0OCwgNDgpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3NwYXJrX3N0YXInKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZDI0YywgMSk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweDFhMmU0NCwgMSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgY29uc3QgY3ggPSAxNjtcbiAgICAgIGNvbnN0IGN5ID0gMTY7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgICBjb25zdCByID0gaSAlIDIgPT09IDAgPyAxNCA6IDY7XG4gICAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkpIC8gNDtcbiAgICAgICAgY29uc3QgcHggPSBjeCArIE1hdGguY29zKGEpICogcjtcbiAgICAgICAgY29uc3QgcHkgPSBjeSArIE1hdGguc2luKGEpICogcjtcbiAgICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGVsc2UgZy5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH1cbiAgICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgICBnLmZpbGxQYXRoKCk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdzcGFya19zdGFyJywgMzIsIDMyKTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdkdXN0X3B1ZmYnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGQ5OWI2NiwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUoMjAsIDIwLCAxNik7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgnZHVzdF9wdWZmJywgNDAsIDQwKTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQW1iaWVudFRyYWluKGZhY2luZ1JpZ2h0OiBib29sZWFuKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgbG9jb0tleSA9IGZhY2luZ1JpZ2h0ID8gJ2xvY29tb3RpdmVfbGVmdCcgOiAnbG9jb21vdGl2ZV9yaWdodCc7XG4gICAgY29uc3QgbG9jbyA9IHRoaXMuYWRkLmltYWdlKGZhY2luZ1JpZ2h0ID8gMTgwIDogLTE4MCwgMCwgbG9jb0tleSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICBjb25zdCBjYXIgPSB0aGlzLmFkZC5pbWFnZShmYWNpbmdSaWdodCA/IC0yMDUgOiAyMDUsIDAsICdjbGF1c2VfY2FyJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICByZXR1cm4gdGhpcy5hZGQuY29udGFpbmVyKDAsIDAsIFtjYXIsIGxvY29dKS5zZXREZXB0aCg3KS5zZXRBbHBoYSgwLjkyKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gTWF0aC5tYXgoMzIwLCB3aWR0aCk7XG4gICAgdGhpcy52aWV3SCA9IE1hdGgubWF4KDI0MCwgaGVpZ2h0KTtcbiAgICB0aGlzLmNlbnRlclkgPSB0aGlzLnZpZXdIICogMC41MjtcblxuICAgIC8vIENvdmVyLXNjYWxlIGJhY2tncm91bmQgd2hpbGUgYWxpZ25pbmcgaXRzIGNlbnRlciB0cmFjayB0byBjZW50ZXJZXG4gICAgY29uc3QgYmdTY2FsZVggPSB0aGlzLnZpZXdXIC8gMjA0ODtcbiAgICBjb25zdCBiZ1NjYWxlWSA9IHRoaXMudmlld0ggLyAxMDI0O1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heChiZ1NjYWxlWCwgYmdTY2FsZVkpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogMC41LCB0aGlzLmNlbnRlclkpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gU2NhbGUgdHJhaW5zICYgdHVybnRhYmxlIGNsZWFubHkgcmVsYXRpdmUgdG8gdmlld3BvcnRcbiAgICB0aGlzLnRyYWNrU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbih0aGlzLnZpZXdXIC8gMTI4MCwgdGhpcy52aWV3SCAvIDY0MCksIDAuMzYsIDAuODgpO1xuXG4gICAgY29uc3QgdHVybnRhYmxlU2NhbGUgPSB0aGlzLnRyYWNrU2NhbGUgKiAwLjUyO1xuICAgIHRoaXMudHVybnRhYmxlLnNldFBvc2l0aW9uKHRoaXMudmlld1cgKiAwLjUsIHRoaXMuY2VudGVyWSkuc2V0U2NhbGUodHVybnRhYmxlU2NhbGUpO1xuXG4gICAgdGhpcy5sZWZ0VHJhaW4uc2V0U2NhbGUodGhpcy50cmFja1NjYWxlICogMC42OCk7XG4gICAgdGhpcy5yaWdodFRyYWluLnNldFNjYWxlKHRoaXMudHJhY2tTY2FsZSAqIDAuNjgpO1xuXG4gICAgY29uc3QgYW1iaWVudFNjYWxlID0gdGhpcy50cmFja1NjYWxlICogMC41MjtcbiAgICB0aGlzLmFtYmllbnRUb3Auc2V0U2NhbGUoYW1iaWVudFNjYWxlKTtcbiAgICB0aGlzLmFtYmllbnRCb3R0b20uc2V0U2NhbGUoYW1iaWVudFNjYWxlKTtcbiAgICB0aGlzLmFtYmllbnRUb3AueSA9IHRoaXMuY2VudGVyWSAtIDE5NiAqIGJnU2NhbGU7XG4gICAgdGhpcy5hbWJpZW50Qm90dG9tLnkgPSB0aGlzLmNlbnRlclkgKyAxOTYgKiBiZ1NjYWxlO1xuICAgIGlmICh0aGlzLmFtYmllbnRUb3AueCA9PT0gMCkgdGhpcy5hbWJpZW50VG9wLnggPSB0aGlzLnZpZXdXICogMC4yNTtcbiAgICBpZiAodGhpcy5hbWJpZW50Qm90dG9tLnggPT09IDApIHRoaXMuYW1iaWVudEJvdHRvbS54ID0gdGhpcy52aWV3VyAqIDAuNzU7XG5cbiAgICB0aGlzLmV4cHJlc3NCYW5uZXIuc2V0UG9zaXRpb24odGhpcy52aWV3VyAqIDAuNSwgdGhpcy5jZW50ZXJZIC0gNzYgKiB0aGlzLnRyYWNrU2NhbGUpO1xuICAgIHRoaXMudXBkYXRlVHJhaW5WaXN1YWxQb3NpdGlvbnMoKTtcbiAgICB0aGlzLnJlZHJhd0h1YkluZGljYXRvcnMoKTtcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0tLS0tLS0gUFVCTElDIEdBTUVQTEFZIEFQSSAtLS0tLS0tLS0tLS0tLS0tXG5cbiAgcHVibGljIHN0YXJ0TW9kZShtb2RlOiBHYW1lTW9kZSk6IHZvaWQge1xuICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5tb2RlID0gbW9kZTtcbiAgICBjb25zdCBjZmcgPSBNT0RFX0NPTkZJR1ttb2RlXTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5wdXp6bGVEZWNrID0gc2h1ZmZsZVB1enpsZXMoKTtcbiAgICB0aGlzLnJvdW5kSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSBjZmcubGl2ZXM7XG4gICAgdGhpcy5tYXhMaXZlcyA9IGNmZy5saXZlcztcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLnRyYWluc0NvdXBsZWQgPSAwO1xuICAgIHRoaXMuYXR0ZW1wdHMgPSAwO1xuICAgIHRoaXMudGltZVJlbWFpbmluZyA9IGNmZy50aW1lTGltaXQ7XG4gICAgdGhpcy5leHByZXNzQmFubmVyLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5hbWJpZW50VG9wLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuYW1iaWVudEJvdHRvbS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmxlZnRUcmFpbi5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMucmlnaHRUcmFpbi5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgcGxheVNmeCgnd2hpc3RsZScsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgIHRoaXMuc3Bhd25OZXh0VHJhaW5QYWlyKCk7XG4gIH1cblxuICBwdWJsaWMgcmV0dXJuVG9UaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5waGFzZSA9ICdpZGxlJztcbiAgICB0aGlzLmN1cnJlbnRQdXp6bGUgPSBudWxsO1xuICAgIHRoaXMubGVmdFRyYWluLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucmlnaHRUcmFpbi5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmV4cHJlc3NCYW5uZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5hbWJpZW50VG9wLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5hbWJpZW50Qm90dG9tLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5wcm9ncmVzc0JhckdmeC5jbGVhcigpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2VsZWN0T3B0aW9uKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnYXBwcm9hY2hpbmcnIHx8ICF0aGlzLmN1cnJlbnRQdXp6bGUpIHJldHVybjtcbiAgICBpZiAoaW5kZXggPCAwIHx8IGluZGV4ID49IHRoaXMuY3VycmVudFB1enpsZS5vcHRpb25zLmxlbmd0aCkgcmV0dXJuO1xuICAgIHRoaXMuc2VsZWN0ZWRPcHRpb25JbmRleCA9IGluZGV4O1xuICAgIHBsYXlTZngoJ3N3aXRjaCcsIHsgcmF0ZTogMC45NiArIGluZGV4ICogMC4wNCB9KTtcbiAgICB0aGlzLnJlZHJhd0h1YkluZGljYXRvcnMoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZUNvbW1hKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdhcHByb2FjaGluZycpIHJldHVybjtcbiAgICB0aGlzLmNvbW1hRW5hYmxlZCA9ICF0aGlzLmNvbW1hRW5hYmxlZDtcbiAgICBwbGF5U2Z4KCdjb21tYScsIHsgcmF0ZTogdGhpcy5jb21tYUVuYWJsZWQgPyAxLjA4IDogMC44OCB9KTtcbiAgICB0aGlzLnJlZHJhd0h1YkluZGljYXRvcnMoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGNvdXBsZU5vdygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnYXBwcm9hY2hpbmcnIHx8ICF0aGlzLmN1cnJlbnRQdXp6bGUpIHJldHVybjtcbiAgICB0aGlzLmV2YWx1YXRlQ291cGxpbmcodHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgYWR2YW5jZUFmdGVyRmVlZGJhY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2RlcmFpbGVkJyB8fCB0aGlzLnBoYXNlID09PSAnY291cGxlZCcpIHtcbiAgICAgIHRoaXMuY2hlY2tTaGlmdEVuZE9yTmV4dCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRNdWx0aXBsaWVyKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIE1hdGgubWluKDUsIDEgKyBNYXRoLmZsb29yKHRoaXMuc3RyZWFrIC8gMikpO1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRQdXp6bGUoKTogQ2xhdXNlUHV6emxlIHwgbnVsbCB7XG4gICAgcmV0dXJuIHRoaXMuY3VycmVudFB1enpsZTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBzZWxlY3RlZFdvcmQgPVxuICAgICAgdGhpcy5jdXJyZW50UHV6emxlICYmIHRoaXMuc2VsZWN0ZWRPcHRpb25JbmRleCA+PSAwXG4gICAgICAgID8gdGhpcy5jdXJyZW50UHV6emxlLm9wdGlvbnNbdGhpcy5zZWxlY3RlZE9wdGlvbkluZGV4XT8ud29yZCA/PyBudWxsXG4gICAgICAgIDogbnVsbDtcbiAgICBjb25zdCBjZmcgPSBNT0RFX0NPTkZJR1t0aGlzLm1vZGVdO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgbW9kZTogdGhpcy5tb2RlLFxuICAgICAgc2NvcmU6IE1hdGgucm91bmQodGhpcy5zY29yZSksXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIG1heExpdmVzOiB0aGlzLm1heExpdmVzLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICAgIG11bHRpcGxpZXI6IHRoaXMuZ2V0TXVsdGlwbGllcigpLFxuICAgICAgcm91bmRJbmRleDogdGhpcy5yb3VuZEluZGV4LFxuICAgICAgdG90YWxSb3VuZHM6IGNmZy50b3RhbFJvdW5kcyxcbiAgICAgIHRpbWVSZW1haW5pbmc6IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLnRpbWVSZW1haW5pbmcpKSxcbiAgICAgIHRyYWluc0NvdXBsZWQ6IHRoaXMudHJhaW5zQ291cGxlZCxcbiAgICAgIGF0dGVtcHRzOiB0aGlzLmF0dGVtcHRzLFxuICAgICAgc2VsZWN0ZWRPcHRpb25JbmRleDogdGhpcy5zZWxlY3RlZE9wdGlvbkluZGV4LFxuICAgICAgY29tbWFFbmFibGVkOiB0aGlzLmNvbW1hRW5hYmxlZCxcbiAgICAgIHRyYWluUHJvZ3Jlc3M6IE51bWJlcih0aGlzLnRyYWluUHJvZ3Jlc3MudG9GaXhlZCgzKSksXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIGN1cnJlbnRQdXp6bGVJZDogdGhpcy5jdXJyZW50UHV6emxlPy5pZCA/PyBudWxsLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHNlbGVjdGVkV29yZCxcbiAgICAgICAgY29tbWFFbmFibGVkOiB0aGlzLmNvbW1hRW5hYmxlZCxcbiAgICAgICAgYmFkZ2U6IGNvbXB1dGVCYWRnZUZvclNjb3JlKHRoaXMuc2NvcmUpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLSBJTlRFUk5BTCBHQU1FUExBWSBGTE9XIC0tLS0tLS0tLS0tLS0tLS1cblxuICBwcml2YXRlIHNwYXduTmV4dFRyYWluUGFpcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wdXp6bGVEZWNrLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5wdXp6bGVEZWNrID0gc2h1ZmZsZVB1enpsZXMoKTtcbiAgICB9XG4gICAgdGhpcy5jdXJyZW50UHV6emxlID0gdGhpcy5wdXp6bGVEZWNrLnBvcCgpITtcbiAgICB0aGlzLnJvdW5kSW5kZXggKz0gMTtcbiAgICB0aGlzLnNlbGVjdGVkT3B0aW9uSW5kZXggPSAtMTtcbiAgICB0aGlzLmNvbW1hRW5hYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMudHJhaW5Qcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5waGFzZSA9ICdhcHByb2FjaGluZyc7XG4gICAgdGhpcy5waGFzZVRpbWVyID0gMDtcbiAgICB0aGlzLnRpY2tXYXJuVGltZXIgPSAwO1xuXG4gICAgLy8gU3BlZWQgZXNjYWxhdGlvbiBmb3IgRW5kbGVzcyBGcmVpZ2h0ICYgU3BlZWQgUnVuXG4gICAgY29uc3QgY2ZnID0gTU9ERV9DT05GSUdbdGhpcy5tb2RlXTtcbiAgICBpZiAodGhpcy5tb2RlID09PSAnZW5kbGVzc19ydXNoJykge1xuICAgICAgY29uc3Qgc3BlZWR1cHMgPSBNYXRoLmZsb29yKHRoaXMudHJhaW5zQ291cGxlZCAvIDIpO1xuICAgICAgdGhpcy5hcHByb2FjaER1cmF0aW9uID0gTWF0aC5tYXgoNi4yLCBjZmcuYmFzZUR1cmF0aW9uIC0gc3BlZWR1cHMgKiAxLjA1KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubW9kZSA9PT0gJ3NwZWVkX3J1bicpIHtcbiAgICAgIHRoaXMuYXBwcm9hY2hEdXJhdGlvbiA9IE1hdGgubWF4KDcuNSwgY2ZnLmJhc2VEdXJhdGlvbiAtIE1hdGguZmxvb3IodGhpcy50cmFpbnNDb3VwbGVkIC8gMykgKiAwLjYpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFwcHJvYWNoRHVyYXRpb24gPSBNYXRoLm1heCgxMC41LCBjZmcuYmFzZUR1cmF0aW9uIC0gKHRoaXMucm91bmRJbmRleCAtIDEpICogMC40NSk7XG4gICAgfVxuXG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKFt0aGlzLmxlZnRUcmFpbiwgdGhpcy5yaWdodFRyYWluLCB0aGlzLmV4cHJlc3NCYW5uZXJdKTtcbiAgICB0aGlzLmxlZnRUcmFpbi5zZXRBbmdsZSgwKS5zZXRBbHBoYSgxKTtcbiAgICB0aGlzLnJpZ2h0VHJhaW4uc2V0QW5nbGUoMCkuc2V0QWxwaGEoMSk7XG4gICAgdGhpcy5sZWZ0Um9vZlRhZy5zZXRUZXh0KCdDTEFVU0UgMScpO1xuICAgIHRoaXMucmlnaHRSb29mVGFnLnNldFRleHQoJ0NMQVVTRSAyJyk7XG4gICAgdGhpcy5leHByZXNzQmFubmVyLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy51cGRhdGVUcmFpblZpc3VhbFBvc2l0aW9ucygpO1xuICAgIHRoaXMucmVkcmF3SHViSW5kaWNhdG9ycygpO1xuICAgIGdhbWVCdXMuZW1pdCgncHV6emxlOmxvYWRlZCcsIHRoaXMuY3VycmVudFB1enpsZSwgdGhpcy5nZXRTdGF0ZVNuYXBzaG90KCkpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlQ291cGxpbmcobWFudWFsRWFybHk6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3VycmVudFB1enpsZSkgcmV0dXJuO1xuICAgIGNvbnN0IHB1enpsZSA9IHRoaXMuY3VycmVudFB1enpsZTtcbiAgICB0aGlzLmF0dGVtcHRzICs9IDE7XG5cbiAgICBjb25zdCBjaG9zZW5PcHQgPVxuICAgICAgdGhpcy5zZWxlY3RlZE9wdGlvbkluZGV4ID49IDAgPyBwdXp6bGUub3B0aW9uc1t0aGlzLnNlbGVjdGVkT3B0aW9uSW5kZXhdIDogbnVsbDtcbiAgICBjb25zdCBjb3JyZWN0Q29ubmVjdG9yID0gcHV6emxlLnJlcXVpcmVzQ29tbWEgPyBgLCAke3B1enpsZS5hbnN3ZXJ9YCA6IHB1enpsZS5hbnN3ZXI7XG4gICAgY29uc3QgY29ycmVjdFNlbnRlbmNlID0gYCR7cHV6emxlLmxlZnRDbGF1c2V9JHtwdXp6bGUucmVxdWlyZXNDb21tYSA/ICcsJyA6ICcnfSAke3B1enpsZS5hbnN3ZXJ9ICR7cHV6emxlLnJpZ2h0Q2xhdXNlfWA7XG5cbiAgICBsZXQgb3V0Y29tZTogUm91bmRPdXRjb21lO1xuXG4gICAgaWYgKCFjaG9zZW5PcHQpIHtcbiAgICAgIG91dGNvbWUgPSB7XG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICByZWFzb246ICdub19zZWxlY3Rpb24nLFxuICAgICAgICBiYW5nVGl0bGU6ICdTV0lUQ0ggTUlTU0VEIScsXG4gICAgICAgIGV4cGxhbmF0aW9uOiBgTm8gY29uanVuY3Rpb24gc3dpdGNoIHdhcyB0aHJvd24gaW4gdGltZSEgVXNlIFwiJHtjb3JyZWN0Q29ubmVjdG9yfVwiIGZvciAke3B1enpsZS5sb2dpY0xhYmVsLnRvTG93ZXJDYXNlKCl9LmAsXG4gICAgICAgIGNvcnJlY3RTZW50ZW5jZSxcbiAgICAgICAgcG9pbnRzQXdhcmRlZDogMCxcbiAgICAgICAgc3BlZWRCb251czogMCxcbiAgICAgIH07XG4gICAgfSBlbHNlIGlmIChjaG9zZW5PcHQud29yZCAhPT0gcHV6emxlLmFuc3dlcikge1xuICAgICAgb3V0Y29tZSA9IHtcbiAgICAgICAgY29ycmVjdDogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogJ3dyb25nX2Nvbmp1bmN0aW9uJyxcbiAgICAgICAgYmFuZ1RpdGxlOiBNYXRoLnJhbmRvbSgpIDwgMC41ID8gJ0RFUkFJTEVEIScgOiAnTE9HSUMgU1BMQVQhJyxcbiAgICAgICAgZXhwbGFuYXRpb246IGBcIiR7Y2hvc2VuT3B0LndvcmR9XCIgc2hvd3MgJHtjaG9zZW5PcHQubWVhbmluZ30sIG5vdCAke3B1enpsZS5sb2dpY0xhYmVsLnRvTG93ZXJDYXNlKCl9LiAke3B1enpsZS53cm9uZ0xvZ2ljRmxhdm9yfWAsXG4gICAgICAgIGNvcnJlY3RTZW50ZW5jZSxcbiAgICAgICAgcG9pbnRzQXdhcmRlZDogMCxcbiAgICAgICAgc3BlZWRCb251czogMCxcbiAgICAgIH07XG4gICAgfSBlbHNlIGlmIChwdXp6bGUucmVxdWlyZXNDb21tYSAmJiAhdGhpcy5jb21tYUVuYWJsZWQpIHtcbiAgICAgIG91dGNvbWUgPSB7XG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICByZWFzb246ICdtaXNzaW5nX2NvbW1hJyxcbiAgICAgICAgYmFuZ1RpdGxlOiAnQ09NTUEgQ1JBU0ghJyxcbiAgICAgICAgZXhwbGFuYXRpb246IGBSaWdodCB3b3JkIChcIiR7cHV6emxlLmFuc3dlcn1cIiksIG1pc3NpbmcgY29tbWEhIEpvaW5pbmcgMiBmdWxsIGNsYXVzZXMgd2l0aCBGQU5CT1lTIG5lZWRzIGEgY29tbWEgYmVmb3JlIFwiJHtwdXp6bGUuYW5zd2VyfVwiLmAsXG4gICAgICAgIGNvcnJlY3RTZW50ZW5jZSxcbiAgICAgICAgcG9pbnRzQXdhcmRlZDogMCxcbiAgICAgICAgc3BlZWRCb251czogMCxcbiAgICAgIH07XG4gICAgfSBlbHNlIGlmICghcHV6emxlLnJlcXVpcmVzQ29tbWEgJiYgdGhpcy5jb21tYUVuYWJsZWQpIHtcbiAgICAgIG91dGNvbWUgPSB7XG4gICAgICAgIGNvcnJlY3Q6IGZhbHNlLFxuICAgICAgICByZWFzb246ICdleHRyYV9jb21tYScsXG4gICAgICAgIGJhbmdUaXRsZTogJ0NPTU1BIEpBTSEnLFxuICAgICAgICBleHBsYW5hdGlvbjogYFJpZ2h0IHdvcmQgKFwiJHtwdXp6bGUuYW5zd2VyfVwiKSwgZXh0cmEgY29tbWEhIFN1Ym9yZGluYXRpbmcgY29uanVuY3Rpb25zIGluIHRoZSBtaWRkbGUgb2YgYSBzZW50ZW5jZSBuZWVkIE5PIGNvbW1hLmAsXG4gICAgICAgIGNvcnJlY3RTZW50ZW5jZSxcbiAgICAgICAgcG9pbnRzQXdhcmRlZDogMCxcbiAgICAgICAgc3BlZWRCb251czogMCxcbiAgICAgIH07XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFNVQ0NFU1MhXG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgICAgdGhpcy5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5iZXN0U3RyZWFrLCB0aGlzLnN0cmVhayk7XG4gICAgICB0aGlzLnRyYWluc0NvdXBsZWQgKz0gMTtcbiAgICAgIGNvbnN0IG11bHQgPSB0aGlzLmdldE11bHRpcGxpZXIoKTtcbiAgICAgIGNvbnN0IGJhc2VQdHMgPSAxMjAgKiBtdWx0O1xuICAgICAgY29uc3Qgc3BlZWRCb251cyA9IG1hbnVhbEVhcmx5XG4gICAgICAgID8gTWF0aC5yb3VuZChNYXRoLm1heCgxMCwgKDEgLSB0aGlzLnRyYWluUHJvZ3Jlc3MpICogMTAwKSkgKiBtdWx0XG4gICAgICAgIDogMjAgKiBtdWx0O1xuICAgICAgY29uc3QgdG90YWxQdHMgPSBiYXNlUHRzICsgc3BlZWRCb251cztcbiAgICAgIHRoaXMuc2NvcmUgKz0gdG90YWxQdHM7XG5cbiAgICAgIG91dGNvbWUgPSB7XG4gICAgICAgIGNvcnJlY3Q6IHRydWUsXG4gICAgICAgIHJlYXNvbjogJ2V4cHJlc3MnLFxuICAgICAgICBiYW5nVGl0bGU6IHNwZWVkQm9udXMgPj0gODAgPyAnRVhQUkVTUyBCT09TVCEnIDogJ0NPVVBMRUQhJyxcbiAgICAgICAgZXhwbGFuYXRpb246IGBTcG90LW9uICR7cHV6emxlLmxvZ2ljTGFiZWwudG9Mb3dlckNhc2UoKX0gbG9naWMgd2l0aCBcIiR7Y29ycmVjdENvbm5lY3Rvcn1cIiFgLFxuICAgICAgICBjb3JyZWN0U2VudGVuY2UsXG4gICAgICAgIHBvaW50c0F3YXJkZWQ6IHRvdGFsUHRzLFxuICAgICAgICBzcGVlZEJvbnVzLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBpZiAob3V0Y29tZS5jb3JyZWN0KSB7XG4gICAgICB0aGlzLnBoYXNlID0gJ2NvdXBsZWQnO1xuICAgICAgdGhpcy5waGFzZVRpbWVyID0gMDtcbiAgICAgIHRoaXMudHJhaW5Qcm9ncmVzcyA9IDE7XG4gICAgICB0aGlzLmNvdXBsZVZlbG9jaXR5ID0gMDtcbiAgICAgIHRoaXMudXBkYXRlVHJhaW5WaXN1YWxQb3NpdGlvbnMoKTtcblxuICAgICAgcGxheVNmeCgnY291cGxlJywgeyB2b2x1bWU6IDAuNzggfSk7XG4gICAgICBpZiAodGhpcy5zdHJlYWsgPj0gMikge1xuICAgICAgICBwbGF5U2Z4KCd3aGlzdGxlJywgeyB2b2x1bWU6IDAuNDIsIHJhdGU6IDEuMDggfSk7XG4gICAgICB9XG4gICAgICB0aGlzLnNwYXJrRW1pdHRlci5leHBsb2RlKDI2LCB0aGlzLnZpZXdXICogMC41LCB0aGlzLmNlbnRlclkpO1xuICAgICAgdGhpcy5zdGVhbUVtaXR0ZXIuZXhwbG9kZSgxNCwgdGhpcy52aWV3VyAqIDAuNSwgdGhpcy5jZW50ZXJZIC0gMTIpO1xuXG4gICAgICB0aGlzLmV4cHJlc3NCYW5uZXJcbiAgICAgICAgLnNldFRleHQoYCR7b3V0Y29tZS5iYW5nVGl0bGV9ICske291dGNvbWUucG9pbnRzQXdhcmRlZH1gKVxuICAgICAgICAuc2V0Q29sb3IoJyNGRkQyNEMnKVxuICAgICAgICAuc2V0U2NhbGUoMC41KVxuICAgICAgICAuc2V0QWxwaGEoMSlcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuZXhwcmVzc0Jhbm5lcixcbiAgICAgICAgc2NhbGU6IDEuMDUsXG4gICAgICAgIHk6IHRoaXMuY2VudGVyWSAtIDEwNCAqIHRoaXMudHJhY2tTY2FsZSxcbiAgICAgICAgZHVyYXRpb246IDMyMCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5waGFzZSA9ICdkZXJhaWxlZCc7XG4gICAgICB0aGlzLnBoYXNlVGltZXIgPSAwO1xuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgaWYgKHRoaXMubW9kZSAhPT0gJ3NwZWVkX3J1bicpIHtcbiAgICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICAgIH1cblxuICAgICAgcGxheVNmeCgnZGVyYWlsJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyNjAsIDAuMDA5KTtcbiAgICAgIHRoaXMuZHVzdEVtaXR0ZXIuZXhwbG9kZSgyMiwgdGhpcy52aWV3VyAqIDAuNSwgdGhpcy5jZW50ZXJZKTtcblxuICAgICAgLy8gQ29taWNhbCB0aWx0IG9mZi10cmFja1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5sZWZ0VHJhaW4sXG4gICAgICAgIGFuZ2xlOiAtMTYsXG4gICAgICAgIHk6IHRoaXMuY2VudGVyWSAtIDIyICogdGhpcy50cmFja1NjYWxlLFxuICAgICAgICB4OiB0aGlzLmxlZnRUcmFpbi54IC0gMjggKiB0aGlzLnRyYWNrU2NhbGUsXG4gICAgICAgIGR1cmF0aW9uOiAyODAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLnJpZ2h0VHJhaW4sXG4gICAgICAgIGFuZ2xlOiAxNyxcbiAgICAgICAgeTogdGhpcy5jZW50ZXJZICsgMjQgKiB0aGlzLnRyYWNrU2NhbGUsXG4gICAgICAgIHg6IHRoaXMucmlnaHRUcmFpbi54ICsgMjggKiB0aGlzLnRyYWNrU2NhbGUsXG4gICAgICAgIGR1cmF0aW9uOiAyODAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgZ2FtZUJ1cy5lbWl0KCdyb3VuZDpvdXRjb21lJywgb3V0Y29tZSwgdGhpcy5nZXRTdGF0ZVNuYXBzaG90KCkpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrU2hpZnRFbmRPck5leHQoKTogdm9pZCB7XG4gICAgY29uc3QgY2ZnID0gTU9ERV9DT05GSUdbdGhpcy5tb2RlXTtcbiAgICBjb25zdCBvdXRPZkxpdmVzID0gdGhpcy5tb2RlICE9PSAnc3BlZWRfcnVuJyAmJiB0aGlzLmxpdmVzIDw9IDA7XG4gICAgY29uc3QgZmluaXNoZWRSb3VuZHMgPSB0aGlzLm1vZGUgPT09ICdtYWRfY29uZHVjdG9yJyAmJiB0aGlzLnJvdW5kSW5kZXggPj0gY2ZnLnRvdGFsUm91bmRzO1xuICAgIGNvbnN0IG91dE9mVGltZSA9IHRoaXMubW9kZSA9PT0gJ3NwZWVkX3J1bicgJiYgdGhpcy50aW1lUmVtYWluaW5nIDw9IDA7XG5cbiAgICBpZiAob3V0T2ZMaXZlcyB8fCBmaW5pc2hlZFJvdW5kcyB8fCBvdXRPZlRpbWUpIHtcbiAgICAgIHRoaXMuZmluaXNoU2hpZnQoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zcGF3bk5leHRUcmFpblBhaXIoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFNoaWZ0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnBoYXNlID0gJ2lkbGUnO1xuICAgIHRoaXMucHJvZ3Jlc3NCYXJHZnguY2xlYXIoKTtcbiAgICBwbGF5U2Z4KCdiYWRnZScsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICBjb25zdCBiYWRnZTogQmFkZ2VUaWVyID0gY29tcHV0ZUJhZGdlRm9yU2NvcmUodGhpcy5zY29yZSk7XG4gICAgZ2FtZUJ1cy5lbWl0KCdzaGlmdDpjb21wbGV0ZScsIHNuYXAsIGJhZGdlKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLS0tLS0tLSBVUERBVEUgJiBERVRFUk1JTklTVElDIFNJTVVMQVRJT04gLS0tLS0tLS0tLS0tLS0tLVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgMTAwKSAvIDEwMDA7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCB8fCBkdCA8PSAwKSByZXR1cm47XG5cbiAgICB0aGlzLmNodWdUaW1lICs9IGR0O1xuXG4gICAgLy8gVGl0bGUgc2NyZWVuIGFtYmllbnQgdHJhaW5zXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBjb25zdCBzcGVlZCA9IDExNSAqIHRoaXMudHJhY2tTY2FsZTtcbiAgICAgIHRoaXMuYW1iaWVudFRvcC54ICs9IHNwZWVkICogZHQ7XG4gICAgICBpZiAodGhpcy5hbWJpZW50VG9wLnggPiB0aGlzLnZpZXdXICsgMzIwKSB0aGlzLmFtYmllbnRUb3AueCA9IC0zMjA7XG4gICAgICB0aGlzLmFtYmllbnRCb3R0b20ueCAtPSBzcGVlZCAqIDAuODggKiBkdDtcbiAgICAgIGlmICh0aGlzLmFtYmllbnRCb3R0b20ueCA8IC0zMjApIHRoaXMuYW1iaWVudEJvdHRvbS54ID0gdGhpcy52aWV3VyArIDMyMDtcblxuICAgICAgdGhpcy5zdGVhbVRpbWVyICs9IGR0O1xuICAgICAgaWYgKHRoaXMuc3RlYW1UaW1lciA+PSAwLjI4KSB7XG4gICAgICAgIHRoaXMuc3RlYW1UaW1lciA9IDA7XG4gICAgICAgIHRoaXMuc3RlYW1FbWl0dGVyLmVtaXRQYXJ0aWNsZUF0KHRoaXMuYW1iaWVudFRvcC54ICsgNzAgKiB0aGlzLnRyYWNrU2NhbGUsIHRoaXMuYW1iaWVudFRvcC55LCAxKTtcbiAgICAgICAgdGhpcy5zdGVhbUVtaXR0ZXIuZW1pdFBhcnRpY2xlQXQodGhpcy5hbWJpZW50Qm90dG9tLnggLSA3MCAqIHRoaXMudHJhY2tTY2FsZSwgdGhpcy5hbWJpZW50Qm90dG9tLnksIDEpO1xuICAgICAgfVxuICAgICAgdGhpcy50dXJudGFibGUucm90YXRpb24gPSBNYXRoLnNpbih0aGlzLmNodWdUaW1lICogMC42KSAqIDAuMDQ7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIC8vIFNwZWVkIHJ1biBjb3VudGRvd25cbiAgICBpZiAodGhpcy5tb2RlID09PSAnc3BlZWRfcnVuJyAmJiB0aGlzLnBoYXNlID09PSAnYXBwcm9hY2hpbmcnKSB7XG4gICAgICBjb25zdCBwcmV2U2VjID0gTWF0aC5jZWlsKHRoaXMudGltZVJlbWFpbmluZyk7XG4gICAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLnRpbWVSZW1haW5pbmcgLSBkdCk7XG4gICAgICBjb25zdCBuZXh0U2VjID0gTWF0aC5jZWlsKHRoaXMudGltZVJlbWFpbmluZyk7XG4gICAgICBpZiAobmV4dFNlYyAhPT0gcHJldlNlYykge1xuICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMudGltZVJlbWFpbmluZyA8PSAwKSB7XG4gICAgICAgIHRoaXMuZmluaXNoU2hpZnQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnYXBwcm9hY2hpbmcnKSB7XG4gICAgICB0aGlzLnRyYWluUHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCB0aGlzLnRyYWluUHJvZ3Jlc3MgKyBkdCAvIHRoaXMuYXBwcm9hY2hEdXJhdGlvbik7XG4gICAgICB0aGlzLnVwZGF0ZVRyYWluVmlzdWFsUG9zaXRpb25zKCk7XG4gICAgICB0aGlzLnJlZHJhd0h1YkluZGljYXRvcnMoKTtcblxuICAgICAgLy8gU3RlYW0gcHVmZnMgZnJvbSBib3RoIGxvY29tb3RpdmVzXG4gICAgICB0aGlzLnN0ZWFtVGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5zdGVhbVRpbWVyID49IDAuMjIpIHtcbiAgICAgICAgdGhpcy5zdGVhbVRpbWVyID0gMDtcbiAgICAgICAgY29uc3QgbGVmdFNtb2tlWCA9IHRoaXMubGVmdFRyYWluLnggKyAxNzUgKiB0aGlzLnRyYWNrU2NhbGUgKiAwLjY4O1xuICAgICAgICBjb25zdCByaWdodFNtb2tlWCA9IHRoaXMucmlnaHRUcmFpbi54IC0gMTc1ICogdGhpcy50cmFja1NjYWxlICogMC42ODtcbiAgICAgICAgdGhpcy5zdGVhbUVtaXR0ZXIuZW1pdFBhcnRpY2xlQXQobGVmdFNtb2tlWCwgdGhpcy5jZW50ZXJZIC0gNCwgMSk7XG4gICAgICAgIHRoaXMuc3RlYW1FbWl0dGVyLmVtaXRQYXJ0aWNsZUF0KHJpZ2h0U21va2VYLCB0aGlzLmNlbnRlclkgLSA0LCAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXJnZW5jeSB3YXJuaW5nIHRpY2sgd2hlbiB0cmFpbnMgYXJlIGNsb3NlIHRvIHRoZSBodWJcbiAgICAgIGlmICh0aGlzLnRyYWluUHJvZ3Jlc3MgPj0gMC43OCkge1xuICAgICAgICB0aGlzLnRpY2tXYXJuVGltZXIgKz0gZHQ7XG4gICAgICAgIGlmICh0aGlzLnRpY2tXYXJuVGltZXIgPj0gMC40NSkge1xuICAgICAgICAgIHRoaXMudGlja1dhcm5UaW1lciA9IDA7XG4gICAgICAgICAgcGxheVNmeCgndGljaycsIHsgdm9sdW1lOiAwLjQ1LCByYXRlOiAxLjAgKyAodGhpcy50cmFpblByb2dyZXNzIC0gMC43OCkgKiAxLjQgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMudHJhaW5Qcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIHRoaXMuZXZhbHVhdGVDb3VwbGluZyhmYWxzZSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnY291cGxlZCcpIHtcbiAgICAgIHRoaXMucGhhc2VUaW1lciArPSBkdDtcbiAgICAgIC8vIEV4cHJlc3Mgc3BlZWQgYm9vc3Qgem9vbS1vZmYgdG8gdGhlIHJpZ2h0IVxuICAgICAgdGhpcy5jb3VwbGVWZWxvY2l0eSA9IE1hdGgubWluKDE1MDAsIHRoaXMuY291cGxlVmVsb2NpdHkgKyAyNDAwICogZHQpO1xuICAgICAgdGhpcy5sZWZ0VHJhaW4ueCArPSB0aGlzLmNvdXBsZVZlbG9jaXR5ICogZHQ7XG4gICAgICB0aGlzLnJpZ2h0VHJhaW4ueCArPSB0aGlzLmNvdXBsZVZlbG9jaXR5ICogZHQ7XG5cbiAgICAgIHRoaXMuc3RlYW1UaW1lciArPSBkdDtcbiAgICAgIGlmICh0aGlzLnN0ZWFtVGltZXIgPj0gMC4wNikge1xuICAgICAgICB0aGlzLnN0ZWFtVGltZXIgPSAwO1xuICAgICAgICB0aGlzLnNwYXJrRW1pdHRlci5lbWl0UGFydGljbGVBdCh0aGlzLmxlZnRUcmFpbi54ICsgMTQwICogdGhpcy50cmFja1NjYWxlICogMC42OCwgdGhpcy5jZW50ZXJZLCAxKTtcbiAgICAgICAgdGhpcy5zdGVhbUVtaXR0ZXIuZW1pdFBhcnRpY2xlQXQodGhpcy5sZWZ0VHJhaW4ueCArIDEyMCAqIHRoaXMudHJhY2tTY2FsZSAqIDAuNjgsIHRoaXMuY2VudGVyWSAtIDYsIDEpO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5waGFzZVRpbWVyID49IDEuMTUpIHtcbiAgICAgICAgdGhpcy5jaGVja1NoaWZ0RW5kT3JOZXh0KCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnZGVyYWlsZWQnKSB7XG4gICAgICB0aGlzLnBoYXNlVGltZXIgKz0gZHQ7XG4gICAgICAvLyBBdXRvLWFkdmFuY2UgYWZ0ZXIgNC4ycyBpZiBwbGF5ZXIgaGFzbid0IGNsaWNrZWQgXCJORVhUIFRSQUlOXCJcbiAgICAgIGlmICh0aGlzLnBoYXNlVGltZXIgPj0gNC4yKSB7XG4gICAgICAgIHRoaXMuY2hlY2tTaGlmdEVuZE9yTmV4dCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVHJhaW5WaXN1YWxQb3NpdGlvbnMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdjb3VwbGVkJyB8fCB0aGlzLnBoYXNlID09PSAnZGVyYWlsZWQnKSByZXR1cm47XG5cbiAgICBjb25zdCBoYWxmVyA9IHRoaXMudmlld1cgKiAwLjU7XG4gICAgY29uc3QgdHJhaW5WaXN1YWxTY2FsZSA9IHRoaXMudHJhY2tTY2FsZSAqIDAuNjg7XG4gICAgLy8gTGVmdCB0cmFpbiBmcm9udCBidW1wZXIgaXMgYXQgKzM3NSAqIHNjYWxlIGZyb20gY29udGFpbmVyIGNlbnRlcjsgcmlnaHQgdHJhaW4gYXQgLTM3NSAqIHNjYWxlXG4gICAgY29uc3QgaHViR2FwID0gMjU4ICogdHJhaW5WaXN1YWxTY2FsZTtcbiAgICBjb25zdCBzdGFydE9mZnNldCA9IE1hdGgubWF4KGhhbGZXICogMC44OCwgaHViR2FwICsgMjEwICogdHJhaW5WaXN1YWxTY2FsZSk7XG5cbiAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLmNodWdUaW1lICogMTYpICogMS42O1xuICAgIGNvbnN0IGN1cnJlbnRPZmZzZXQgPSBQaGFzZXIuTWF0aC5MaW5lYXIoc3RhcnRPZmZzZXQsIGh1YkdhcCwgdGhpcy50cmFpblByb2dyZXNzKTtcblxuICAgIHRoaXMubGVmdFRyYWluLnNldFBvc2l0aW9uKGhhbGZXIC0gY3VycmVudE9mZnNldCwgdGhpcy5jZW50ZXJZICsgYm9iKTtcbiAgICB0aGlzLnJpZ2h0VHJhaW4uc2V0UG9zaXRpb24oaGFsZlcgKyBjdXJyZW50T2Zmc2V0LCB0aGlzLmNlbnRlclkgLSBib2IpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdIdWJJbmRpY2F0b3JzKCk6IHZvaWQge1xuICAgIHRoaXMuaHViUmluZy5jbGVhcigpO1xuICAgIHRoaXMucHJvZ3Jlc3NCYXJHZnguY2xlYXIoKTtcblxuICAgIGNvbnN0IGN4ID0gdGhpcy52aWV3VyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMuY2VudGVyWTtcbiAgICBjb25zdCByID0gODIgKiB0aGlzLnRyYWNrU2NhbGU7XG5cbiAgICAvLyBDb2xvci1jb2RlZCBzaWduYWwgaGFsbyBhcm91bmQgdHVybnRhYmxlXG4gICAgbGV0IHJpbmdDb2xvciA9IDB4ZThhODI1OyAvLyBtdXN0YXJkIG5ldXRyYWxcbiAgICBpZiAodGhpcy5jdXJyZW50UHV6emxlICYmIHRoaXMuc2VsZWN0ZWRPcHRpb25JbmRleCA+PSAwKSB7XG4gICAgICBjb25zdCBvcHQgPSB0aGlzLmN1cnJlbnRQdXp6bGUub3B0aW9uc1t0aGlzLnNlbGVjdGVkT3B0aW9uSW5kZXhdO1xuICAgICAgcmluZ0NvbG9yID0gb3B0LmNhdGVnb3J5ID09PSAnZmFuYm95cycgPyAweGQ5MzgyOSA6IDB4MWY3YTdhO1xuICAgIH1cblxuICAgIHRoaXMuaHViUmluZy5saW5lU3R5bGUoNiAqIHRoaXMudHJhY2tTY2FsZSwgcmluZ0NvbG9yLCAwLjkyKTtcbiAgICB0aGlzLmh1YlJpbmcuc3Ryb2tlQ2lyY2xlKGN4LCBjeSwgcik7XG5cbiAgICAvLyBFeHRyYSBicmlnaHQgbXVzdGFyZCBvdXRlciByaW5nIHdoZW4gQ29tbWEgaXMgT05cbiAgICBpZiAodGhpcy5jb21tYUVuYWJsZWQpIHtcbiAgICAgIHRoaXMuaHViUmluZy5saW5lU3R5bGUoNCAqIHRoaXMudHJhY2tTY2FsZSwgMHhmZmQyNGMsIDAuOTUpO1xuICAgICAgdGhpcy5odWJSaW5nLnN0cm9rZUNpcmNsZShjeCwgY3ksIHIgKyA5ICogdGhpcy50cmFja1NjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBUcmFjayBhcHByb2FjaCB1cmdlbmN5IGJhciB1bmRlcm5lYXRoIHRoZSB0dXJudGFibGVcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnBoYXNlID09PSAnYXBwcm9hY2hpbmcnKSB7XG4gICAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oMzQwLCB0aGlzLnZpZXdXICogMC4zNCk7XG4gICAgICBjb25zdCBiYXJIID0gMTI7XG4gICAgICBjb25zdCBieCA9IGN4IC0gYmFyVyAqIDAuNTtcbiAgICAgIGNvbnN0IGJ5ID0gY3kgKyByICsgMTggKiB0aGlzLnRyYWNrU2NhbGU7XG5cbiAgICAgIHRoaXMucHJvZ3Jlc3NCYXJHZnguZmlsbFN0eWxlKDB4MWEyZTQ0LCAwLjkpO1xuICAgICAgdGhpcy5wcm9ncmVzc0JhckdmeC5maWxsUm91bmRlZFJlY3QoYnggLSAzLCBieSAtIDMsIGJhclcgKyA2LCBiYXJIICsgNiwgOCk7XG5cbiAgICAgIGNvbnN0IGZpbGxDb2xvciA9IHRoaXMudHJhaW5Qcm9ncmVzcyA+IDAuNzggPyAweGQ5MzgyOSA6IHRoaXMudHJhaW5Qcm9ncmVzcyA+IDAuNSA/IDB4ZThhODI1IDogMHgxZjdhN2E7XG4gICAgICB0aGlzLnByb2dyZXNzQmFyR2Z4LmZpbGxTdHlsZShmaWxsQ29sb3IsIDEpO1xuICAgICAgdGhpcy5wcm9ncmVzc0JhckdmeC5maWxsUm91bmRlZFJlY3QoYngsIGJ5LCBNYXRoLm1heCg2LCBiYXJXICogdGhpcy50cmFpblByb2dyZXNzKSwgYmFySCwgNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3RhdGUoKTogdm9pZCB7XG4gICAgZ2FtZUJ1cy5lbWl0KCdzdGF0ZTpjaGFuZ2VkJywgdGhpcy5nZXRTdGF0ZVNuYXBzaG90KCkpO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHsgQ2xhdXNlUHV6emxlLCBDb25qdW5jdGlvbk9wdGlvbiB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgT1BUOiBSZWNvcmQ8c3RyaW5nLCBDb25qdW5jdGlvbk9wdGlvbj4gPSB7XG4gIGJ1dDogeyB3b3JkOiAnYnV0JywgY2F0ZWdvcnk6ICdmYW5ib3lzJywgbWVhbmluZzogJ2NvbnRyYXN0JyB9LFxuICBhbmQ6IHsgd29yZDogJ2FuZCcsIGNhdGVnb3J5OiAnZmFuYm95cycsIG1lYW5pbmc6ICdhZGRpdGlvbicgfSxcbiAgc286IHsgd29yZDogJ3NvJywgY2F0ZWdvcnk6ICdmYW5ib3lzJywgbWVhbmluZzogJ3Jlc3VsdCcgfSxcbiAgb3I6IHsgd29yZDogJ29yJywgY2F0ZWdvcnk6ICdmYW5ib3lzJywgbWVhbmluZzogJ2Nob2ljZScgfSxcbiAgeWV0OiB7IHdvcmQ6ICd5ZXQnLCBjYXRlZ29yeTogJ2ZhbmJveXMnLCBtZWFuaW5nOiAnc3VycHJpc2luZyBjb250cmFzdCcgfSxcbiAgZm9yOiB7IHdvcmQ6ICdmb3InLCBjYXRlZ29yeTogJ2ZhbmJveXMnLCBtZWFuaW5nOiAncmVhc29uJyB9LFxuICBiZWNhdXNlOiB7IHdvcmQ6ICdiZWNhdXNlJywgY2F0ZWdvcnk6ICdzdWJvcmRpbmF0aW5nJywgbWVhbmluZzogJ2NhdXNlJyB9LFxuICBhbHRob3VnaDogeyB3b3JkOiAnYWx0aG91Z2gnLCBjYXRlZ29yeTogJ3N1Ym9yZGluYXRpbmcnLCBtZWFuaW5nOiAnY29uY2Vzc2lvbicgfSxcbiAgd2hlbjogeyB3b3JkOiAnd2hlbicsIGNhdGVnb3J5OiAnc3Vib3JkaW5hdGluZycsIG1lYW5pbmc6ICd0aW1lJyB9LFxuICBpZjogeyB3b3JkOiAnaWYnLCBjYXRlZ29yeTogJ3N1Ym9yZGluYXRpbmcnLCBtZWFuaW5nOiAnY29uZGl0aW9uJyB9LFxuICB3aGlsZTogeyB3b3JkOiAnd2hpbGUnLCBjYXRlZ29yeTogJ3N1Ym9yZGluYXRpbmcnLCBtZWFuaW5nOiAnc2FtZSB0aW1lJyB9LFxuICB1bnRpbDogeyB3b3JkOiAndW50aWwnLCBjYXRlZ29yeTogJ3N1Ym9yZGluYXRpbmcnLCBtZWFuaW5nOiAndXAgdG8gYSB0aW1lJyB9LFxuICBiZWZvcmU6IHsgd29yZDogJ2JlZm9yZScsIGNhdGVnb3J5OiAnc3Vib3JkaW5hdGluZycsIG1lYW5pbmc6ICdlYXJsaWVyIHRpbWUnIH0sXG4gIGFmdGVyOiB7IHdvcmQ6ICdhZnRlcicsIGNhdGVnb3J5OiAnc3Vib3JkaW5hdGluZycsIG1lYW5pbmc6ICdsYXRlciB0aW1lJyB9LFxuICBzaW5jZTogeyB3b3JkOiAnc2luY2UnLCBjYXRlZ29yeTogJ3N1Ym9yZGluYXRpbmcnLCBtZWFuaW5nOiAnY2F1c2UvcmVhc29uJyB9LFxufTtcblxuZnVuY3Rpb24gbWFrZU9wdHMod29yZHM6IFtzdHJpbmcsIHN0cmluZywgc3RyaW5nLCBzdHJpbmddKTogQ29uanVuY3Rpb25PcHRpb25bXSB7XG4gIHJldHVybiB3b3Jkcy5tYXAoKHcpID0+IE9QVFt3XSk7XG59XG5cbmV4cG9ydCBjb25zdCBDTEFVU0VfUFVaWkxFUzogQ2xhdXNlUHV6emxlW10gPSBbXG4gIC8vIC0tLSBDT05UUkFTVCAoYnV0IC8geWV0IC0gRkFOQk9ZUyArIENPTU1BKSAtLS1cbiAge1xuICAgIGlkOiAncDAxJyxcbiAgICBsZWZ0Q2xhdXNlOiAnVGhlIHdoaXN0bGUgYmxldyBsb3VkbHknLFxuICAgIHJpZ2h0Q2xhdXNlOiAndGhlIHRyYWluIHN0YXllZCBhdCB0aGUgc3RhdGlvbi4nLFxuICAgIGFuc3dlcjogJ2J1dCcsXG4gICAgY2F0ZWdvcnk6ICdmYW5ib3lzJyxcbiAgICByZXF1aXJlc0NvbW1hOiB0cnVlLFxuICAgIGxvZ2ljTGFiZWw6ICdDb250cmFzdCcsXG4gICAgb3B0aW9uczogbWFrZU9wdHMoWydidXQnLCAnYmVjYXVzZScsICdzbycsICdpZiddKSxcbiAgICBjb25kdWN0b3JUaXA6ICdUd28gc3VycHJpc2luZyBvcHBvc2l0ZXMhIENoZWNrIHRoZSBjb21tYSBsZXZlciEnLFxuICAgIHdyb25nTG9naWNGbGF2b3I6ICdUaGUgdHJhaW4gc3RheWluZyBwdXQgaXMgdGhlIG9wcG9zaXRlIG9mIGJsb3dpbmcgdGhlIHdoaXN0bGUgdG8gbGVhdmUhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncDAyJyxcbiAgICBsZWZ0Q2xhdXNlOiAnTWF5YSBwYWNrZWQgaGVyIHJhaW5jb2F0JyxcbiAgICByaWdodENsYXVzZTogJ3RoZSBza3kgdHVybmVkIGJyaWdodCBhbmQgc3VubnkuJyxcbiAgICBhbnN3ZXI6ICdidXQnLFxuICAgIGNhdGVnb3J5OiAnZmFuYm95cycsXG4gICAgcmVxdWlyZXNDb21tYTogdHJ1ZSxcbiAgICBsb2dpY0xhYmVsOiAnQ29udHJhc3QnLFxuICAgIG9wdGlvbnM6IG1ha2VPcHRzKFsnYmVjYXVzZScsICdidXQnLCAnd2hlbicsICdzbyddKSxcbiAgICBjb25kdWN0b3JUaXA6ICdSYWluY29hdCB2cy4gc3Vubnkgc2t5XHUyMDE0dGhhdCBpcyBhIGNsYXNzaWMgY29udHJhc3QhJyxcbiAgICB3cm9uZ0xvZ2ljRmxhdm9yOiAnQSByYWluY29hdCBkaWQgbm90IGNhdXNlIHRoZSBzdW4gdG8gc2hpbmVcdTIwMTR0aGV5IGNvbnRyYXN0IScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3AwMycsXG4gICAgbGVmdENsYXVzZTogJ1RoZSBmcmVpZ2h0IGVuZ2luZSB3YXMgdGlueScsXG4gICAgcmlnaHRDbGF1c2U6ICdpdCBwdWxsZWQgdHdlbnR5IGhlYXZ5IGJveGNhcnMgdXAgdGhlIGhpbGwuJyxcbiAgICBhbnN3ZXI6ICd5ZXQnLFxuICAgIGNhdGVnb3J5OiAnZmFuYm95cycsXG4gICAgcmVxdWlyZXNDb21tYTogdHJ1ZSxcbiAgICBsb2dpY0xhYmVsOiAnU3VycHJpc2luZyBDb250cmFzdCcsXG4gICAgb3B0aW9uczogbWFrZU9wdHMoWydzbycsICdpZicsICd5ZXQnLCAnYmVmb3JlJ10pLFxuICAgIGNvbmR1Y3RvclRpcDogJ1RpbnkgZW5naW5lLCBodWdlIGxvYWQhIEEgRkFOQk9ZUyBjb250cmFzdCBuZWVkcyBhIGNvbW1hLicsXG4gICAgd3JvbmdMb2dpY0ZsYXZvcjogJ1B1bGxpbmcgMjAgY2FycyBpcyBzdXJwcmlzaW5nIGZvciBhIHRpbnkgZW5naW5lXHUyMDE0dXNlIGEgY29udHJhc3Qgd29yZCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwMDQnLFxuICAgIGxlZnRDbGF1c2U6ICdMZW8gd2FudGVkIHRvIHJpZGUgdGhlIHJlZCBjYWJvb3NlJyxcbiAgICByaWdodENsYXVzZTogJ2V2ZXJ5IHNlYXQgaW5zaWRlIHdhcyBhbHJlYWR5IGZ1bGwuJyxcbiAgICBhbnN3ZXI6ICdidXQnLFxuICAgIGNhdGVnb3J5OiAnZmFuYm95cycsXG4gICAgcmVxdWlyZXNDb21tYTogdHJ1ZSxcbiAgICBsb2dpY0xhYmVsOiAnQ29udHJhc3QnLFxuICAgIG9wdGlvbnM6IG1ha2VPcHRzKFsnYW5kJywgJ2JlY2F1c2UnLCAndW50aWwnLCAnYnV0J10pLFxuICAgIGNvbmR1Y3RvclRpcDogJ1R3byBmdWxsIGNsYXVzZXMgc2hvd2luZyBhIHJvYWRibG9ja1x1MjAxNGRvblx1MjAxOXQgZm9yZ2V0IHRoZSBjb21tYSEnLFxuICAgIHdyb25nTG9naWNGbGF2b3I6ICdGdWxsIHNlYXRzIGdldCBpbiB0aGUgd2F5IG9mIExlb1x1MjAxOXMgd2lzaFx1MjAxNHRoYXRcdTIwMTlzIGNvbnRyYXN0IScsXG4gIH0sXG5cbiAgLy8gLS0tIENBVVNFIChiZWNhdXNlIC8gc2luY2UgLSBTVUJPUkRJTkFUSU5HLCBOTyBDT01NQSkgLS0tXG4gIHtcbiAgICBpZDogJ3AwNScsXG4gICAgbGVmdENsYXVzZTogJ1RoZSBleHByZXNzIHRyYWluIHNsb3dlZCBkb3duJyxcbiAgICByaWdodENsYXVzZTogJ2EgZmFtaWx5IG9mIGR1Y2tzIGNyb3NzZWQgdGhlIHRyYWNrcy4nLFxuICAgIGFuc3dlcjogJ2JlY2F1c2UnLFxuICAgIGNhdGVnb3J5OiAnc3Vib3JkaW5hdGluZycsXG4gICAgcmVxdWlyZXNDb21tYTogZmFsc2UsXG4gICAgbG9naWNMYWJlbDogJ0NhdXNlJyxcbiAgICBvcHRpb25zOiBtYWtlT3B0cyhbJ2J1dCcsICdiZWNhdXNlJywgJ29yJywgJ2FsdGhvdWdoJ10pLFxuICAgIGNvbmR1Y3RvclRpcDogJ1doeSBkaWQgaXQgc2xvdyBkb3duPyBTdWJvcmRpbmF0aW5nIGluIHRoZSBtaWRkbGUgPSBOTyBjb21tYSEnLFxuICAgIHdyb25nTG9naWNGbGF2b3I6ICdUaGUgZHVja3MgYXJlIHRoZSBleGFjdCByZWFzb24gdGhlIHRyYWluIHNsb3dlZCBkb3duIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3AwNicsXG4gICAgbGVmdENsYXVzZTogJ1Bhc3NlbmdlcnMgY2hlZXJlZCBvbiB0aGUgcGxhdGZvcm0nLFxuICAgIHJpZ2h0Q2xhdXNlOiAndGhlIHZpbnRhZ2Ugc3RlYW0gZW5naW5lIGFycml2ZWQgb24gdGltZS4nLFxuICAgIGFuc3dlcjogJ2JlY2F1c2UnLFxuICAgIGNhdGVnb3J5OiAnc3Vib3JkaW5hdGluZycsXG4gICAgcmVxdWlyZXNDb21tYTogZmFsc2UsXG4gICAgbG9naWNMYWJlbDogJ0NhdXNlJyxcbiAgICBvcHRpb25zOiBtYWtlT3B0cyhbJ2JlY2F1c2UnLCAnYnV0JywgJ29yJywgJ2lmJ10pLFxuICAgIGNvbmR1Y3RvclRpcDogJ0ZpbmQgdGhlIGNhdXNlXHUyMDE0YW5kIGtlZXAgdGhhdCBjb21tYSBsZXZlciBPRkYhJyxcbiAgICB3cm9uZ0xvZ2ljRmxhdm9yOiAnQXJyaXZpbmcgb24gdGltZSBpcyB0aGUgcmVhc29uIGV2ZXJ5b25lIGNoZWVyZWQhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncDA3JyxcbiAgICBsZWZ0Q2xhdXNlOiAnV2UgYnJvdWdodCBleHRyYSB3YXJtIGJsYW5rZXRzJyxcbiAgICByaWdodENsYXVzZTogJ3RoZSBtb3VudGFpbiB0dW5uZWwgZ2V0cyBjaGlsbHkgYXQgbmlnaHQuJyxcbiAgICBhbnN3ZXI6ICdiZWNhdXNlJyxcbiAgICBjYXRlZ29yeTogJ3N1Ym9yZGluYXRpbmcnLFxuICAgIHJlcXVpcmVzQ29tbWE6IGZhbHNlLFxuICAgIGxvZ2ljTGFiZWw6ICdDYXVzZScsXG4gICAgb3B0aW9uczogbWFrZU9wdHMoWydzbycsICd5ZXQnLCAnYmVjYXVzZScsICdiZWZvcmUnXSksXG4gICAgY29uZHVjdG9yVGlwOiAnVGhlIGNoaWxseSB0dW5uZWwgZXhwbGFpbnMgV0hZIHdlIGJyb3VnaHQgYmxhbmtldHMuJyxcbiAgICB3cm9uZ0xvZ2ljRmxhdm9yOiAnQmxhbmtldHMgZG9uXHUyMDE5dCBjYXVzZSB0aGUgdHVubmVsIHRvIGdldCBjb2xkXHUyMDE0dGhlIGNvbGQgY2F1c2VkIHVzIHRvIHBhY2sgdGhlbSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwMDgnLFxuICAgIGxlZnRDbGF1c2U6ICdUaGUgc3RhdGlvbiBjbG9jayByYW5nIHR3aWNlJyxcbiAgICByaWdodENsYXVzZTogJ3RoZSBtaWRuaWdodCBtYWlsIHRyYWluIHdhcyBhYm91dCB0byBkZXBhcnQuJyxcbiAgICBhbnN3ZXI6ICdzaW5jZScsXG4gICAgY2F0ZWdvcnk6ICdzdWJvcmRpbmF0aW5nJyxcbiAgICByZXF1aXJlc0NvbW1hOiBmYWxzZSxcbiAgICBsb2dpY0xhYmVsOiAnQ2F1c2UnLFxuICAgIG9wdGlvbnM6IG1ha2VPcHRzKFsnb3InLCAnYWx0aG91Z2gnLCAnc2luY2UnLCAnYnV0J10pLFxuICAgIGNvbmR1Y3RvclRpcDogJ0xvb2sgZm9yIGEgc3Vib3JkaW5hdGluZyBjYXVzZSB3b3JkXHUyMDE0bm8gY29tbWEgbmVlZGVkIScsXG4gICAgd3JvbmdMb2dpY0ZsYXZvcjogJ1RoZSBkZXBhcnR1cmUgaXMgdGhlIHJlYXNvbiB0aGUgY2xvY2sgcmFuZyEnLFxuICB9LFxuXG4gIC8vIC0tLSBSRVNVTFQgKHNvIC0gRkFOQk9ZUyArIENPTU1BKSAtLS1cbiAge1xuICAgIGlkOiAncDA5JyxcbiAgICBsZWZ0Q2xhdXNlOiAnSGVhdnkgc25vdyBjb3ZlcmVkIHRoZSByYWlsIHN3aXRjaCcsXG4gICAgcmlnaHRDbGF1c2U6ICd0aGUgY3JldyBzaG92ZWxlZCB0aGUgdHJhY2tzIGNsZWFyLicsXG4gICAgYW5zd2VyOiAnc28nLFxuICAgIGNhdGVnb3J5OiAnZmFuYm95cycsXG4gICAgcmVxdWlyZXNDb21tYTogdHJ1ZSxcbiAgICBsb2dpY0xhYmVsOiAnUmVzdWx0JyxcbiAgICBvcHRpb25zOiBtYWtlT3B0cyhbJ3NvJywgJ2FsdGhvdWdoJywgJ2lmJywgJ29yJ10pLFxuICAgIGNvbmR1Y3RvclRpcDogJ0NhdXNlIGZpcnN0LCByZXN1bHQgc2Vjb25kISBGQU5CT1lTIGpvaW5zIHR3byBmdWxsIGNsYXVzZXMuJyxcbiAgICB3cm9uZ0xvZ2ljRmxhdm9yOiAnU2hvdmVsaW5nIHRoZSB0cmFja3Mgd2FzIHRoZSBkaXJlY3QgcmVzdWx0IG9mIHRoZSBzbm93IScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3AxMCcsXG4gICAgbGVmdENsYXVzZTogJ1RoZSBicmlkZ2Ugc2lnbmFsIGZsYXNoZWQgYnJpZ2h0IGdyZWVuJyxcbiAgICByaWdodENsYXVzZTogJ3RoZSBjb25kdWN0b3IgcHVsbGVkIHRoZSB0aHJvdHRsZSBmb3J3YXJkLicsXG4gICAgYW5zd2VyOiAnc28nLFxuICAgIGNhdGVnb3J5OiAnZmFuYm95cycsXG4gICAgcmVxdWlyZXNDb21tYTogdHJ1ZSxcbiAgICBsb2dpY0xhYmVsOiAnUmVzdWx0JyxcbiAgICBvcHRpb25zOiBtYWtlT3B0cyhbJ2JlY2F1c2UnLCAnYnV0JywgJ3NvJywgJ3VudGlsJ10pLFxuICAgIGNvbmR1Y3RvclRpcDogJ1doYXQgaGFwcGVuZWQgYXMgYSByZXN1bHQ/IFJlbWVtYmVyIHlvdXIgRkFOQk9ZUyBjb21tYSEnLFxuICAgIHdyb25nTG9naWNGbGF2b3I6ICdQdWxsaW5nIHRoZSB0aHJvdHRsZSBoYXBwZW5lZCBhcyBhIHJlc3VsdCBvZiB0aGUgZ3JlZW4gc2lnbmFsIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3AxMScsXG4gICAgbGVmdENsYXVzZTogJ1NhbSBmb3Jnb3QgaGlzIGx1bmNoYm94IG9uIHRoZSBiZW5jaCcsXG4gICAgcmlnaHRDbGF1c2U6ICdoZSBib3VnaHQgYSB3YXJtIHByZXR6ZWwgaW4gdGhlIGRpbmluZyBjYXIuJyxcbiAgICBhbnN3ZXI6ICdzbycsXG4gICAgY2F0ZWdvcnk6ICdmYW5ib3lzJyxcbiAgICByZXF1aXJlc0NvbW1hOiB0cnVlLFxuICAgIGxvZ2ljTGFiZWw6ICdSZXN1bHQnLFxuICAgIG9wdGlvbnM6IG1ha2VPcHRzKFsnYWx0aG91Z2gnLCAnc28nLCAnd2hlbicsICdvciddKSxcbiAgICBjb25kdWN0b3JUaXA6ICdUd28gaW5kZXBlbmRlbnQgY2xhdXNlcyBzaG93aW5nIGEgcmVzdWx0XHUyMDE0ZmxpcCB0aGF0IGNvbW1hIE9OIScsXG4gICAgd3JvbmdMb2dpY0ZsYXZvcjogJ0J1eWluZyBhIHByZXR6ZWwgd2FzIHRoZSB0YXN0eSByZXN1bHQgb2YgZm9yZ2V0dGluZyBsdW5jaCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwMTInLFxuICAgIGxlZnRDbGF1c2U6ICdUaGUgaXJvbiB3aGVlbHMgc3F1ZWFrZWQgbG91ZGx5JyxcbiAgICByaWdodENsYXVzZTogJ3RoZSBtZWNoYW5pYyBvaWxlZCBldmVyeSBheGxlLicsXG4gICAgYW5zd2VyOiAnc28nLFxuICAgIGNhdGVnb3J5OiAnZmFuYm95cycsXG4gICAgcmVxdWlyZXNDb21tYTogdHJ1ZSxcbiAgICBsb2dpY0xhYmVsOiAnUmVzdWx0JyxcbiAgICBvcHRpb25zOiBtYWtlT3B0cyhbJ2lmJywgJ3lldCcsICdiZWNhdXNlJywgJ3NvJ10pLFxuICAgIGNvbmR1Y3RvclRpcDogJ1NxdWVha3kgd2hlZWxzIGxlZCB0byBvaWxpbmchIEZBTkJPWVMgKyAyIGZ1bGwgY2xhdXNlcyEnLFxuICAgIHdyb25nTG9naWNGbGF2b3I6ICdPaWxpbmcgdGhlIGF4bGVzIHdhcyB0aGUgcmVzdWx0IG9mIHRoZSBsb3VkIHNxdWVha2luZyEnLFxuICB9LFxuXG4gIC8vIC0tLSBDT05DRVNTSU9OIChhbHRob3VnaCAtIFNVQk9SRElOQVRJTkcsIE5PIENPTU1BKSAtLS1cbiAge1xuICAgIGlkOiAncDEzJyxcbiAgICBsZWZ0Q2xhdXNlOiAnVGhlIGV4cHJlc3MgcmVhY2hlZCB0aGUgaGFyYm9yIGVhcmx5JyxcbiAgICByaWdodENsYXVzZTogJ2EgZ3VzdHkgd2luZCBibGV3IGFnYWluc3QgdGhlIGZyb250IGNhci4nLFxuICAgIGFuc3dlcjogJ2FsdGhvdWdoJyxcbiAgICBjYXRlZ29yeTogJ3N1Ym9yZGluYXRpbmcnLFxuICAgIHJlcXVpcmVzQ29tbWE6IGZhbHNlLFxuICAgIGxvZ2ljTGFiZWw6ICdDb25jZXNzaW9uJyxcbiAgICBvcHRpb25zOiBtYWtlT3B0cyhbJ2FsdGhvdWdoJywgJ3NvJywgJ2FuZCcsICdpZiddKSxcbiAgICBjb25kdWN0b3JUaXA6ICdFdmVuIHRob3VnaCBpdCB3YXMgd2luZHkhIFN1Ym9yZGluYXRpbmcgPSBOTyBjb21tYSBpbiB0aGUgbWlkZGxlLicsXG4gICAgd3JvbmdMb2dpY0ZsYXZvcjogJ0Fycml2aW5nIGVhcmx5IGhhcHBlbmVkIEVWRU4gVEhPVUdIIHRoZSB3aW5kIGJsZXchJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncDE0JyxcbiAgICBsZWZ0Q2xhdXNlOiAnQ2hlZiBOb3JhIGJha2VkIGZvcnR5IGFwcGxlIHBpZXMnLFxuICAgIHJpZ2h0Q2xhdXNlOiAndGhlIHRyYWluIGtpdGNoZW4gYm91bmNlZCBhbG9uZyB0aGUgY3VydmVzLicsXG4gICAgYW5zd2VyOiAnYWx0aG91Z2gnLFxuICAgIGNhdGVnb3J5OiAnc3Vib3JkaW5hdGluZycsXG4gICAgcmVxdWlyZXNDb21tYTogZmFsc2UsXG4gICAgbG9naWNMYWJlbDogJ0NvbmNlc3Npb24nLFxuICAgIG9wdGlvbnM6IG1ha2VPcHRzKFsnc28nLCAnYmVjYXVzZScsICdhbHRob3VnaCcsICdvciddKSxcbiAgICBjb25kdWN0b3JUaXA6ICdTaGUgYmFrZWQgZGVzcGl0ZSB0aGUgYnVtcHMhIEtlZXAgdGhlIGNvbW1hIHN3aXRjaCBPRkYuJyxcbiAgICB3cm9uZ0xvZ2ljRmxhdm9yOiAnQmFraW5nIHBpZXMgaGFwcGVuZWQgZXZlbiB0aG91Z2ggdGhlIGtpdGNoZW4gYm91bmNlZCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwMTUnLFxuICAgIGxlZnRDbGF1c2U6ICdUaGUgb2xkIGJyYXNzIGxhbnRlcm4gc3RpbGwgZ2xvd2VkIGJyaWdodGx5JyxcbiAgICByaWdodENsYXVzZTogJ2l0IHdhcyBvdmVyIGVpZ2h0eSB5ZWFycyBvbGQuJyxcbiAgICBhbnN3ZXI6ICdhbHRob3VnaCcsXG4gICAgY2F0ZWdvcnk6ICdzdWJvcmRpbmF0aW5nJyxcbiAgICByZXF1aXJlc0NvbW1hOiBmYWxzZSxcbiAgICBsb2dpY0xhYmVsOiAnQ29uY2Vzc2lvbicsXG4gICAgb3B0aW9uczogbWFrZU9wdHMoWydhbmQnLCAnYWx0aG91Z2gnLCAnc28nLCAnYmVmb3JlJ10pLFxuICAgIGNvbmR1Y3RvclRpcDogJ0Egc3Vib3JkaW5hdGluZyBjb25jZXNzaW9uIGNvbm5lY3RvciBuZWVkcyBOTyBjb21tYSBoZXJlIScsXG4gICAgd3JvbmdMb2dpY0ZsYXZvcjogJ0dsb3dpbmcgYnJpZ2h0bHkgZGVzcGl0ZSBiZWluZyA4MCB5ZWFycyBvbGQgaXMgYSBjb25jZXNzaW9uIScsXG4gIH0sXG5cbiAgLy8gLS0tIFRJTUUgKHdoZW4gLyB1bnRpbCAvIGJlZm9yZSAvIGFmdGVyIC8gd2hpbGUgLSBTVUJPUkRJTkFUSU5HLCBOTyBDT01NQSkgLS0tXG4gIHtcbiAgICBpZDogJ3AxNicsXG4gICAgbGVmdENsYXVzZTogJ1RoZSBjcm9zc2luZyBnYXRlcyBsb3dlcmVkIHNtb290aGx5JyxcbiAgICByaWdodENsYXVzZTogJ3RoZSBzaWx2ZXIgbG9jb21vdGl2ZSBhcHByb2FjaGVkIHRoZSByb2FkLicsXG4gICAgYW5zd2VyOiAnd2hlbicsXG4gICAgY2F0ZWdvcnk6ICdzdWJvcmRpbmF0aW5nJyxcbiAgICByZXF1aXJlc0NvbW1hOiBmYWxzZSxcbiAgICBsb2dpY0xhYmVsOiAnVGltZScsXG4gICAgb3B0aW9uczogbWFrZU9wdHMoWydidXQnLCAnb3InLCAnd2hlbicsICdzbyddKSxcbiAgICBjb25kdWN0b3JUaXA6ICdXaGVuIGRpZCB0aGUgZ2F0ZXMgbG93ZXI/IFN1Ym9yZGluYXRpbmcgY29uanVuY3Rpb24gPSBOTyBjb21tYSEnLFxuICAgIHdyb25nTG9naWNGbGF2b3I6ICdXZSBuZWVkIGEgdGltZSBjb25uZWN0b3IgdG8gc2hvdyBXSEVOIHRoZSBnYXRlcyBsb3dlcmVkIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3AxNycsXG4gICAgbGVmdENsYXVzZTogJ1Bhc3NlbmdlcnMgd2FpdGVkIGJlaGluZCB0aGUgeWVsbG93IGxpbmUnLFxuICAgIHJpZ2h0Q2xhdXNlOiAndGhlIHRyYWluIGNhbWUgdG8gYSBjb21wbGV0ZSBzdG9wLicsXG4gICAgYW5zd2VyOiAndW50aWwnLFxuICAgIGNhdGVnb3J5OiAnc3Vib3JkaW5hdGluZycsXG4gICAgcmVxdWlyZXNDb21tYTogZmFsc2UsXG4gICAgbG9naWNMYWJlbDogJ1RpbWUnLFxuICAgIG9wdGlvbnM6IG1ha2VPcHRzKFsndW50aWwnLCAnYnV0JywgJ3NvJywgJ29yJ10pLFxuICAgIGNvbmR1Y3RvclRpcDogJ1dhaXRpbmcgdXAgdG8gYSBtb21lbnQgaW4gdGltZVx1MjAxNG5vIGNvbW1hIG5lZWRlZCEnLFxuICAgIHdyb25nTG9naWNGbGF2b3I6ICdXYWl0aW5nIHVwIHRvIHRoZSBtb21lbnQgdGhlIHRyYWluIHN0b3BzIGNhbGxzIGZvciBcInVudGlsXCIhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncDE4JyxcbiAgICBsZWZ0Q2xhdXNlOiAnVGhlIHRpY2tldCBpbnNwZWN0b3Igc3RhbXBlZCBldmVyeSBwYXNzJyxcbiAgICByaWdodENsYXVzZTogJ3RoZSB0cmFpbiByb2xsZWQgb3V0IG9mIEdyYW5kIENlbnRyYWwuJyxcbiAgICBhbnN3ZXI6ICdiZWZvcmUnLFxuICAgIGNhdGVnb3J5OiAnc3Vib3JkaW5hdGluZycsXG4gICAgcmVxdWlyZXNDb21tYTogZmFsc2UsXG4gICAgbG9naWNMYWJlbDogJ1RpbWUnLFxuICAgIG9wdGlvbnM6IG1ha2VPcHRzKFsnc28nLCAnYmVmb3JlJywgJ3lldCcsICdvciddKSxcbiAgICBjb25kdWN0b3JUaXA6ICdXaGljaCBoYXBwZW5lZCBmaXJzdD8gU3Vib3JkaW5hdGluZyB0aW1lIHdvcmRzIHNraXAgdGhlIGNvbW1hIScsXG4gICAgd3JvbmdMb2dpY0ZsYXZvcjogJ1N0YW1waW5nIHRpY2tldHMgaGFwcGVucyBCRUZPUkUgdGhlIHRyYWluIHJvbGxzIGF3YXkhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncDE5JyxcbiAgICBsZWZ0Q2xhdXNlOiAnS2lkcyB3YXZlZCBmcm9tIHRoZSBkaW5pbmcgY2FyIHdpbmRvd3MnLFxuICAgIHJpZ2h0Q2xhdXNlOiAndGhlIHRyYWluIGdsaWRlZCBhY3Jvc3MgdGhlIHJpdmVyIGJyaWRnZS4nLFxuICAgIGFuc3dlcjogJ3doaWxlJyxcbiAgICBjYXRlZ29yeTogJ3N1Ym9yZGluYXRpbmcnLFxuICAgIHJlcXVpcmVzQ29tbWE6IGZhbHNlLFxuICAgIGxvZ2ljTGFiZWw6ICdUaW1lJyxcbiAgICBvcHRpb25zOiBtYWtlT3B0cyhbJ29yJywgJ3NvJywgJ3doaWxlJywgJ2J1dCddKSxcbiAgICBjb25kdWN0b3JUaXA6ICdUd28gYWN0aW9ucyBoYXBwZW5pbmcgYXQgdGhlIGV4YWN0IHNhbWUgdGltZVx1MjAxNE5PIGNvbW1hIScsXG4gICAgd3JvbmdMb2dpY0ZsYXZvcjogJ1dhdmluZyBhbmQgZ2xpZGluZyBoYXBwZW4gYXQgdGhlIGV4YWN0IHNhbWUgdGltZSEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwMjAnLFxuICAgIGxlZnRDbGF1c2U6ICdUaGUgY3JldyBjZWxlYnJhdGVkIHdpdGggaG90IGNvY29hJyxcbiAgICByaWdodENsYXVzZTogJ3RoZSBmaW5hbCBjYXJnbyBib3hjYXIgd2FzIHNhZmVseSBjb3VwbGVkLicsXG4gICAgYW5zd2VyOiAnYWZ0ZXInLFxuICAgIGNhdGVnb3J5OiAnc3Vib3JkaW5hdGluZycsXG4gICAgcmVxdWlyZXNDb21tYTogZmFsc2UsXG4gICAgbG9naWNMYWJlbDogJ1RpbWUnLFxuICAgIG9wdGlvbnM6IG1ha2VPcHRzKFsnYWZ0ZXInLCAnYnV0JywgJ29yJywgJ2lmJ10pLFxuICAgIGNvbmR1Y3RvclRpcDogJ0hvdCBjb2NvYSBjb21lcyBBRlRFUiB0aGUgd29yayBpcyBkb25lXHUyMDE0bm8gY29tbWEhJyxcbiAgICB3cm9uZ0xvZ2ljRmxhdm9yOiAnQ2VsZWJyYXRpbmcgaGFwcGVucyBBRlRFUiB0aGUgYm94Y2FyIGlzIGNvdXBsZWQhJyxcbiAgfSxcblxuICAvLyAtLS0gQ09ORElUSU9OIChpZiAtIFNVQk9SRElOQVRJTkcsIE5PIENPTU1BKSAtLS1cbiAge1xuICAgIGlkOiAncDIxJyxcbiAgICBsZWZ0Q2xhdXNlOiAnVGhlIGV4cHJlc3Mgd2lsbCByZWFjaCBTZWFzaWRlIFBpZXIgYnkgbm9vbicsXG4gICAgcmlnaHRDbGF1c2U6ICd0aGUgY29hc3RhbCB0cmFja3Mgc3RheSBjbGVhciBvZiBmb2cuJyxcbiAgICBhbnN3ZXI6ICdpZicsXG4gICAgY2F0ZWdvcnk6ICdzdWJvcmRpbmF0aW5nJyxcbiAgICByZXF1aXJlc0NvbW1hOiBmYWxzZSxcbiAgICBsb2dpY0xhYmVsOiAnQ29uZGl0aW9uJyxcbiAgICBvcHRpb25zOiBtYWtlT3B0cyhbJ2J1dCcsICdpZicsICdzbycsICdvciddKSxcbiAgICBjb25kdWN0b3JUaXA6ICdBIGNvbmRpdGlvbiAoXCJvbiB0aGUgY2hhbmNlIHRoYXRcIilcdTIwMTRzdWJvcmRpbmF0aW5nIG1lYW5zIE5PIGNvbW1hIScsXG4gICAgd3JvbmdMb2dpY0ZsYXZvcjogJ1JlYWNoaW5nIHRoZSBwaWVyIGJ5IG5vb24gZGVwZW5kcyBvbiB0aGUgY29uZGl0aW9uIG9mIGNsZWFyIHRyYWNrcyEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwMjInLFxuICAgIGxlZnRDbGF1c2U6ICdZb3UgY2FuIHJpbmcgdGhlIHNoaW55IGJyYXNzIHN0YXRpb24gYmVsbCcsXG4gICAgcmlnaHRDbGF1c2U6ICd5b3UgcGFzcyB0aGUgcmFpbHdheSBpbnNwZWN0b3IgdGVzdC4nLFxuICAgIGFuc3dlcjogJ2lmJyxcbiAgICBjYXRlZ29yeTogJ3N1Ym9yZGluYXRpbmcnLFxuICAgIHJlcXVpcmVzQ29tbWE6IGZhbHNlLFxuICAgIGxvZ2ljTGFiZWw6ICdDb25kaXRpb24nLFxuICAgIG9wdGlvbnM6IG1ha2VPcHRzKFsnaWYnLCAnYnV0JywgJ3lldCcsICdzbyddKSxcbiAgICBjb25kdWN0b3JUaXA6ICdTcG90IHRoZSBjb25kaXRpb24gd29yZCBhbmQga2VlcCB0aGUgY29tbWEgc3dpdGNoIE9GRiEnLFxuICAgIHdyb25nTG9naWNGbGF2b3I6ICdQYXNzaW5nIHRoZSB0ZXN0IGlzIHRoZSBjb25kaXRpb24gZm9yIHJpbmdpbmcgdGhlIGJlbGwhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncDIzJyxcbiAgICBsZWZ0Q2xhdXNlOiAnVGhlIHN0ZWFtIHdoaXN0bGUgd2lsbCBzaW5nIGEgY2hlZXJmdWwgY2hvcmQnLFxuICAgIHJpZ2h0Q2xhdXNlOiAndGhlIGVuZ2luZWVyIHR1Z3MgdGhlIG92ZXJoZWFkIGJyYXNzIGNvcmQuJyxcbiAgICBhbnN3ZXI6ICdpZicsXG4gICAgY2F0ZWdvcnk6ICdzdWJvcmRpbmF0aW5nJyxcbiAgICByZXF1aXJlc0NvbW1hOiBmYWxzZSxcbiAgICBsb2dpY0xhYmVsOiAnQ29uZGl0aW9uJyxcbiAgICBvcHRpb25zOiBtYWtlT3B0cyhbJ29yJywgJ2FsdGhvdWdoJywgJ2lmJywgJ2J1dCddKSxcbiAgICBjb25kdWN0b3JUaXA6ICdPbmUgYWN0aW9uIHRyaWdnZXJzIHRoZSBvdGhlclx1MjAxNG5vIGNvbW1hIGJlZm9yZSBcImlmXCIhJyxcbiAgICB3cm9uZ0xvZ2ljRmxhdm9yOiAnVHVnZ2luZyB0aGUgY29yZCBpcyB0aGUgY29uZGl0aW9uIHRoYXQgbWFrZXMgdGhlIHdoaXN0bGUgc2luZyEnLFxuICB9LFxuXG4gIC8vIC0tLSBBRERJVElPTiAoYW5kIC0gRkFOQk9ZUyArIENPTU1BKSAtLS1cbiAge1xuICAgIGlkOiAncDI0JyxcbiAgICBsZWZ0Q2xhdXNlOiAnVGhlIHJlZCBlbmdpbmUgcHVmZmVkIHdoaXRlIGNsb3VkcycsXG4gICAgcmlnaHRDbGF1c2U6ICd0aGUgdGVhbCBlbmdpbmUgZmxhc2hlZCBpdHMgYnJpZ2h0IGhlYWRsaWdodC4nLFxuICAgIGFuc3dlcjogJ2FuZCcsXG4gICAgY2F0ZWdvcnk6ICdmYW5ib3lzJyxcbiAgICByZXF1aXJlc0NvbW1hOiB0cnVlLFxuICAgIGxvZ2ljTGFiZWw6ICdBZGRpdGlvbicsXG4gICAgb3B0aW9uczogbWFrZU9wdHMoWydhbmQnLCAnYmVjYXVzZScsICdpZicsICd1bnRpbCddKSxcbiAgICBjb25kdWN0b3JUaXA6ICdBZGRpbmcgdHdvIGNvbXBsZXRlIGNsYXVzZXMgdG9nZXRoZXJcdTIwMTRGQU5CT1lTIG5lZWRzIGEgY29tbWEhJyxcbiAgICB3cm9uZ0xvZ2ljRmxhdm9yOiAnQm90aCBlbmdpbmVzIGFyZSBkb2luZyBmdW4gdGhpbmdzIHRvZ2V0aGVyXHUyMDE0dXNlIGFkZGl0aW9uIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3AyNScsXG4gICAgbGVmdENsYXVzZTogJ1RoZSBiYWtlciBsb2FkZWQgdHJheXMgb2YgY2lubmFtb24gcm9sbHMnLFxuICAgIHJpZ2h0Q2xhdXNlOiAndGhlIGNvbmR1Y3RvciByYW5nIHRoZSBib2FyZGluZyBiZWxsLicsXG4gICAgYW5zd2VyOiAnYW5kJyxcbiAgICBjYXRlZ29yeTogJ2ZhbmJveXMnLFxuICAgIHJlcXVpcmVzQ29tbWE6IHRydWUsXG4gICAgbG9naWNMYWJlbDogJ0FkZGl0aW9uJyxcbiAgICBvcHRpb25zOiBtYWtlT3B0cyhbJ2FsdGhvdWdoJywgJ2FuZCcsICdpZicsICdvciddKSxcbiAgICBjb25kdWN0b3JUaXA6ICdUd28gZnVsbCBjbGF1c2VzIGpvaW5lZCBpbiBhZGRpdGlvblx1MjAxNGZsaXAgdGhlIGNvbW1hIE9OIScsXG4gICAgd3JvbmdMb2dpY0ZsYXZvcjogJ0JvdGggc3RhdGlvbiBqb2JzIGFyZSBoYXBwZW5pbmcgdG9nZXRoZXJcdTIwMTRqb2luIHRoZW0gd2l0aCBcImFuZFwiIScsXG4gIH0sXG5cbiAgLy8gLS0tIENIT0lDRSAob3IgLSBGQU5CT1lTICsgQ09NTUEpIC0tLVxuICB7XG4gICAgaWQ6ICdwMjYnLFxuICAgIGxlZnRDbGF1c2U6ICdXZSBjYW4gdGFrZSB0aGUgc2NlbmljIGNhbnlvbiByb3V0ZScsXG4gICAgcmlnaHRDbGF1c2U6ICd3ZSBjYW4gcmlkZSB0aGUgc3BlZWR5IHR1bm5lbCBleHByZXNzLicsXG4gICAgYW5zd2VyOiAnb3InLFxuICAgIGNhdGVnb3J5OiAnZmFuYm95cycsXG4gICAgcmVxdWlyZXNDb21tYTogdHJ1ZSxcbiAgICBsb2dpY0xhYmVsOiAnQ2hvaWNlJyxcbiAgICBvcHRpb25zOiBtYWtlT3B0cyhbJ29yJywgJ2JlY2F1c2UnLCAnd2hlbicsICdzbyddKSxcbiAgICBjb25kdWN0b3JUaXA6ICdUd28gcm91dGVzIHRvIGNob29zZSBmcm9tISBGQU5CT1lTICsgMiBmdWxsIGNsYXVzZXMgPSBDb21tYSEnLFxuICAgIHdyb25nTG9naWNGbGF2b3I6ICdQaWNraW5nIGJldHdlZW4gdHdvIHJvdXRlcyBpcyBhIGNob2ljZVx1MjAxNHVzZSBcIm9yXCIhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncDI3JyxcbiAgICBsZWZ0Q2xhdXNlOiAnWW91IG11c3QgZmxpcCB0aGUganVuY3Rpb24gbGV2ZXIgcXVpY2tseScsXG4gICAgcmlnaHRDbGF1c2U6ICd0aGUgbWFpbCBjYXIgd2lsbCByb2xsIG9udG8gdGhlIHdyb25nIHNpZGluZy4nLFxuICAgIGFuc3dlcjogJ29yJyxcbiAgICBjYXRlZ29yeTogJ2ZhbmJveXMnLFxuICAgIHJlcXVpcmVzQ29tbWE6IHRydWUsXG4gICAgbG9naWNMYWJlbDogJ0Nob2ljZScsXG4gICAgb3B0aW9uczogbWFrZU9wdHMoWydhbmQnLCAnYWx0aG91Z2gnLCAnb3InLCAnYWZ0ZXInXSksXG4gICAgY29uZHVjdG9yVGlwOiAnRG8gdGhpcywgb3RoZXJ3aXNlIHRoYXQhIEZBTkJPWVMgXCJvclwiIG5lZWRzIGEgY29tbWEhJyxcbiAgICB3cm9uZ0xvZ2ljRmxhdm9yOiAnVGhpcyB3YXJucyBvZiB0aGUgb3RoZXIgb3V0Y29tZVx1MjAxNHVzZSB0aGUgY2hvaWNlIHdvcmQgXCJvclwiIScsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gc2h1ZmZsZVB1enpsZXMoKTogQ2xhdXNlUHV6emxlW10ge1xuICBjb25zdCBjb3B5ID0gQ0xBVVNFX1BVWlpMRVMubWFwKChwKSA9PiAoe1xuICAgIC4uLnAsXG4gICAgb3B0aW9uczogWy4uLnAub3B0aW9uc10sXG4gIH0pKTtcbiAgZm9yIChsZXQgaSA9IGNvcHkubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICBbY29weVtpXSwgY29weVtqXV0gPSBbY29weVtqXSwgY29weVtpXV07XG4gIH1cbiAgcmV0dXJuIGNvcHk7XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEJhZGdlVGllciwgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnY2xhdXNlX2NvdXBsaW5nX2V4cHJlc3Nfc2F2ZSc7XG5cbmNvbnN0IEJBREdFX09SREVSOiBSZWNvcmQ8QmFkZ2VUaWVyLCBudW1iZXI+ID0ge1xuICBub25lOiAwLFxuICBicm9uemU6IDEsXG4gIHNpbHZlcjogMixcbiAgZ29sZDogMyxcbn07XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RCYWRnZTogJ25vbmUnLFxuICB0b3RhbENvdXBsZWQ6IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlQmFkZ2VGb3JTY29yZShzY29yZTogbnVtYmVyKTogQmFkZ2VUaWVyIHtcbiAgaWYgKHNjb3JlID49IDIwMDApIHJldHVybiAnZ29sZCc7XG4gIGlmIChzY29yZSA+PSAxMjAwKSByZXR1cm4gJ3NpbHZlcic7XG4gIGlmIChzY29yZSA+PSA1MDApIHJldHVybiAnYnJvbnplJztcbiAgcmV0dXJuICdub25lJztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJhZGdlTGFiZWwodGllcjogQmFkZ2VUaWVyKTogc3RyaW5nIHtcbiAgc3dpdGNoICh0aWVyKSB7XG4gICAgY2FzZSAnZ29sZCc6XG4gICAgICByZXR1cm4gJ0dPTEQgSU5TUEVDVE9SJztcbiAgICBjYXNlICdzaWx2ZXInOlxuICAgICAgcmV0dXJuICdTSUxWRVIgSU5TUEVDVE9SJztcbiAgICBjYXNlICdicm9uemUnOlxuICAgICAgcmV0dXJuICdCUk9OWkUgSU5TUEVDVE9SJztcbiAgICBkZWZhdWx0OlxuICAgICAgcmV0dXJuICdST09LSUUnO1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBoeWRyYXRlU2F2ZSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIH1cbiAgY29uc3QgYmFkZ2U6IEJhZGdlVGllciA9XG4gICAgcmF3LmJlc3RCYWRnZSA9PT0gJ2Jyb256ZScgfHwgcmF3LmJlc3RCYWRnZSA9PT0gJ3NpbHZlcicgfHwgcmF3LmJlc3RCYWRnZSA9PT0gJ2dvbGQnXG4gICAgICA/IHJhdy5iZXN0QmFkZ2VcbiAgICAgIDogJ25vbmUnO1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LmhpZ2hTY29yZSkpIDogMCxcbiAgICBiZXN0QmFkZ2U6IGJhZGdlLFxuICAgIHRvdGFsQ291cGxlZDogTnVtYmVyLmlzRmluaXRlKHJhdy50b3RhbENvdXBsZWQpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy50b3RhbENvdXBsZWQpKSA6IDAsXG4gICAgbXV0ZWQ6IEJvb2xlYW4ocmF3Lm11dGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHJlY29yZFNoaWZ0UmVzdWx0KFxuICBjdXJyZW50OiBTYXZlRGF0YSxcbiAgc2NvcmU6IG51bWJlcixcbiAgdHJhaW5zQ291cGxlZDogbnVtYmVyXG4pOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IGVhcm5lZCA9IGNvbXB1dGVCYWRnZUZvclNjb3JlKHNjb3JlKTtcbiAgY29uc3QgYmVzdEJhZGdlOiBCYWRnZVRpZXIgPVxuICAgIEJBREdFX09SREVSW2Vhcm5lZF0gPiBCQURHRV9PUkRFUltjdXJyZW50LmJlc3RCYWRnZV0gPyBlYXJuZWQgOiBjdXJyZW50LmJlc3RCYWRnZTtcbiAgY29uc3QgdXBkYXRlZDogU2F2ZURhdGEgPSB7XG4gICAgLi4uY3VycmVudCxcbiAgICBoaWdoU2NvcmU6IE1hdGgubWF4KGN1cnJlbnQuaGlnaFNjb3JlLCBNYXRoLnJvdW5kKHNjb3JlKSksXG4gICAgYmVzdEJhZGdlLFxuICAgIHRvdGFsQ291cGxlZDogY3VycmVudC50b3RhbENvdXBsZWQgKyBNYXRoLm1heCgwLCB0cmFpbnNDb3VwbGVkKSxcbiAgfTtcbiAgYXdhaXQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB1cGRhdGVkKTtcbiAgcmV0dXJuIHVwZGF0ZWQ7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlTXV0ZVByZWYoY3VycmVudDogU2F2ZURhdGEsIG11dGVkOiBib29sZWFuKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCB1cGRhdGVkOiBTYXZlRGF0YSA9IHsgLi4uY3VycmVudCwgbXV0ZWQgfTtcbiAgYXdhaXQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB1cGRhdGVkKTtcbiAgcmV0dXJuIHVwZGF0ZWQ7XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICBiZ21Wb2x1bWU6IDAuMzYsXG4gIHNmeFZvbHVtZTogMC43MixcbiAgbXV0ZVN0b3JhZ2VLZXk6ICdjbGF1c2VfY291cGxpbmdfZXhwcmVzc19tdXRlZCcsXG4gIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG59KTtcblxubGV0IGxvYWRlZCA9IGZhbHNlO1xubGV0IGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGluaXRBdWRpbygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGxvYWRlZCkgcmV0dXJuO1xuICBsb2FkZWQgPSB0cnVlO1xuICBhd2FpdCBhdWRpby5sb2FkKHtcbiAgICBiZ206ICdhc3NldHMvYXVkaW8vcmFpbHdheV9iZ20ubXAzJyxcbiAgICBzd2l0Y2g6ICdhc3NldHMvYXVkaW8vc2Z4X3N3aXRjaC53YXYnLFxuICAgIGNvbW1hOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb21tYS53YXYnLFxuICAgIGNvdXBsZTogJ2Fzc2V0cy9hdWRpby9zZnhfY291cGxlLndhdicsXG4gICAgd2hpc3RsZTogJ2Fzc2V0cy9hdWRpby9zZnhfd2hpc3RsZS53YXYnLFxuICAgIGRlcmFpbDogJ2Fzc2V0cy9hdWRpby9zZnhfZGVyYWlsLndhdicsXG4gICAgdGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdGljay53YXYnLFxuICAgIGJhZGdlOiAnYXNzZXRzL2F1ZGlvL3NmeF9iYWRnZS53YXYnLFxuICB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICBhdWRpby51bmxvY2soKTtcbiAgaWYgKCFiZ21TdGFydGVkKSB7XG4gICAgYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogNDAwIH0pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwbGF5U2Z4KFxuICBrZXk6ICdzd2l0Y2gnIHwgJ2NvbW1hJyB8ICdjb3VwbGUnIHwgJ3doaXN0bGUnIHwgJ2RlcmFpbCcgfCAndGljaycgfCAnYmFkZ2UnLFxuICBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9XG4pOiB2b2lkIHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIGF1ZGlvLnBsYXlTZngoa2V5LCBvcHRzKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBhdWRpby50b2dnbGVNdXRlKCk7XG4gIHJldHVybiBhdWRpby5pc011dGVkKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICBhdWRpby5zZXRNdXRlZChtdXRlZCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc011dGVkKCk6IGJvb2xlYW4ge1xuICByZXR1cm4gYXVkaW8uaXNNdXRlZCgpO1xufVxuIiwgImltcG9ydCB7XG4gIEJhZGdlVGllcixcbiAgQ2xhdXNlUHV6emxlLFxuICBHYW1lTW9kZSxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFJvdW5kT3V0Y29tZSxcbiAgU2F2ZURhdGEsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFJhaWxZYXJkU2NlbmUsIGdhbWVCdXMgfSBmcm9tICcuLi9zY2VuZXMvUmFpbFlhcmRTY2VuZSc7XG5pbXBvcnQgeyBiYWRnZUxhYmVsLCByZWNvcmRTaGlmdFJlc3VsdCwgc2F2ZU11dGVQcmVmIH0gZnJvbSAnLi4vc3RvcmFnZSc7XG5pbXBvcnQgeyBpc011dGVkLCBwbGF5U2Z4LCBzZXRNdXRlZCwgdG9nZ2xlTXV0ZSwgdW5sb2NrQW5kU3RhcnRCZ20gfSBmcm9tICcuLi9hdWRpbyc7XG5cbmNvbnN0IE1PREVfT1JERVI6IEdhbWVNb2RlW10gPSBbJ21hZF9jb25kdWN0b3InLCAnc3BlZWRfcnVuJywgJ2VuZGxlc3NfcnVzaCddO1xuXG5jb25zdCBNT0RFX1RJVExFUzogUmVjb3JkPEdhbWVNb2RlLCBzdHJpbmc+ID0ge1xuICBtYWRfY29uZHVjdG9yOiAnTUFEIENPTkRVQ1RPUicsXG4gIHNwZWVkX3J1bjogJ1NQRUVEIFJVTicsXG4gIGVuZGxlc3NfcnVzaDogJ0VORExFU1MgRlJFSUdIVCcsXG59O1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2NlbmU6IFJhaWxZYXJkU2NlbmU7XG4gIHByaXZhdGUgc2F2ZTogU2F2ZURhdGE7XG4gIHByaXZhdGUgc2VsZWN0ZWRNb2RlOiBHYW1lTW9kZSA9ICdtYWRfY29uZHVjdG9yJztcbiAgcHJpdmF0ZSBzY2VuZVJlYWR5ID0gZmFsc2U7XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LW92ZXJsYXknKSE7XG4gIHByaXZhdGUgaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gIHByaXZhdGUgY2xhdXNlU3RyaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xhdXNlLXN0cmlwJykhO1xuICBwcml2YXRlIHN3aXRjaGJvYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N3aXRjaGJvYXJkJykhO1xuICBwcml2YXRlIGNvbWljUG9wdXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29taWMtcG9wdXAnKSE7XG5cbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ29tbWEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbW1hJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQ291cGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb3VwbGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Db21pY05leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbWljLW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXBsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHRNb2RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LW1vZGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NZW51ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tZW51JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0aXRsZUJlc3RTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1iZXN0LXNjb3JlJykhO1xuICBwcml2YXRlIHRpdGxlQmVzdEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3QtYmFkZ2UnKSE7XG4gIHByaXZhdGUgbW9kZVRpY2tldHMgPSBBcnJheS5mcm9tKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcubW9kZS10aWNrZXQnKSk7XG4gIHByaXZhdGUgY29uakJ1dHRvbnMgPSBBcnJheS5mcm9tKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuY29uai1idG4nKSk7XG5cbiAgcHJpdmF0ZSBodWRNb2RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1tb2RlJykhO1xuICBwcml2YXRlIGh1ZFByb2dyZXNzTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXByb2dyZXNzLWxhYmVsJykhO1xuICBwcml2YXRlIGh1ZFByb2dyZXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wcm9ncmVzcycpITtcbiAgcHJpdmF0ZSBodWRMaXZlc1BsYXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1saXZlcy1wbGF0ZScpITtcbiAgcHJpdmF0ZSBodWRMaXZlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGl2ZXMnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGh1ZFN0cmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RyZWFrJykhO1xuXG4gIHByaXZhdGUgY2xhdXNlTGVmdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGF1c2UtbGVmdCcpITtcbiAgcHJpdmF0ZSBjbGF1c2VSaWdodCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGF1c2UtcmlnaHQnKSE7XG4gIHByaXZhdGUgbG9naWNIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2xvZ2ljLWhpbnQnKSE7XG4gIHByaXZhdGUganVuY3Rpb25QcmV2aWV3V29yZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdqdW5jdGlvbi1wcmV2aWV3LXdvcmQnKSE7XG4gIHByaXZhdGUgY29uZHVjdG9yVGlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbmR1Y3Rvci10aXAnKSE7XG4gIHByaXZhdGUgY29udHJvbHNIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyb2xzLWhpbnQnKSE7XG4gIHByaXZhdGUgY29tbWFTdGF0dXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tbWEtc3RhdHVzJykhO1xuXG4gIHByaXZhdGUgY29taWNCYW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbWljLWJhbmcnKSE7XG4gIHByaXZhdGUgY29taWNNc2cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29taWMtbXNnJykhO1xuICBwcml2YXRlIGNvbWljRml4ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbWljLWZpeCcpITtcblxuICBwcml2YXRlIHN1bW1hcnlUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXRpdGxlJykhO1xuICBwcml2YXRlIHN1bW1hcnlTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1zdWInKSE7XG4gIHByaXZhdGUgc3VtbWFyeUJhZGdlSW1nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktYmFkZ2UtaW1nJykgYXMgSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5QmFkZ2VSYW5rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktYmFkZ2UtcmFuaycpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5QmFkZ2VEZXNjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktYmFkZ2UtZGVzYycpITtcbiAgcHJpdmF0ZSBzdGF0U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1zY29yZScpITtcbiAgcHJpdmF0ZSBzdGF0Q291cGxlZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWNvdXBsZWQnKSE7XG4gIHByaXZhdGUgc3RhdEFjY3VyYWN5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtYWNjdXJhY3knKSE7XG4gIHByaXZhdGUgc3RhdFN0cmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXN0cmVhaycpITtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogUmFpbFlhcmRTY2VuZSwgaW5pdGlhbFNhdmU6IFNhdmVEYXRhKSB7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMuc2F2ZSA9IGluaXRpYWxTYXZlO1xuXG4gICAgc2V0TXV0ZWQoaW5pdGlhbFNhdmUubXV0ZWQpO1xuICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgdGhpcy51cGRhdGVUaXRsZVJlY29yZHMoKTtcbiAgICB0aGlzLnVwZGF0ZURldmljZUhpbnRzKCk7XG4gICAgdGhpcy5iaW5kRG9tRXZlbnRzKCk7XG4gICAgdGhpcy5iaW5kR2FtZUV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEZXZpY2VIaW50cygpOiB2b2lkIHtcbiAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJyk/Lm1hdGNoZXM7XG4gICAgaWYgKGlzQ29hcnNlKSB7XG4gICAgICB0aGlzLmNvbnRyb2xzSGludC50ZXh0Q29udGVudCA9ICdUYXAgYSBzd2l0Y2gsIHRvZ2dsZSBDb21tYSwgdGhlbiB0YXAgQ09VUExFISc7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUaXRsZVJlY29yZHMoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZUJlc3RTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNhdmUuaGlnaFNjb3JlKTtcbiAgICB0aGlzLnRpdGxlQmVzdEJhZGdlLnRleHRDb250ZW50ID0gYmFkZ2VMYWJlbCh0aGlzLnNhdmUuYmVzdEJhZGdlKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUxhYmVsKCk6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IGlzTXV0ZWQoKSA/ICdTRlggT0ZGJyA6ICdTRlggT04nO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRG9tRXZlbnRzKCk6IHZvaWQge1xuICAgIC8vIE1vZGUgdGlja2V0IHNlbGVjdGlvblxuICAgIHRoaXMubW9kZVRpY2tldHMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHBsYXlTZngoJ3N3aXRjaCcsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgICAgICBjb25zdCBtb2RlID0gYnRuLmRhdGFzZXQubW9kZSBhcyBHYW1lTW9kZTtcbiAgICAgICAgaWYgKG1vZGUpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkTW9kZSA9IG1vZGU7XG4gICAgICAgICAgdGhpcy5tb2RlVGlja2V0cy5mb3JFYWNoKChiKSA9PiBiLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgYiA9PT0gYnRuKSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gU3RhcnQgYnV0dG9uXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZVJlYWR5KSByZXR1cm47XG4gICAgICB0aGlzLnN0YXJ0U2hpZnQodGhpcy5zZWxlY3RlZE1vZGUpO1xuICAgIH0pO1xuXG4gICAgLy8gQ29uanVuY3Rpb24gYnV0dG9uc1xuICAgIHRoaXMuY29uakJ1dHRvbnMuZm9yRWFjaCgoYnRuLCBpZHgpID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZS5zZWxlY3RPcHRpb24oaWR4KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gQ29tbWEgdG9nZ2xlXG4gICAgdGhpcy5idG5Db21tYS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUudG9nZ2xlQ29tbWEoKTtcbiAgICB9KTtcblxuICAgIC8vIENvdXBsZSBidXR0b25cbiAgICB0aGlzLmJ0bkNvdXBsZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuY291cGxlTm93KCk7XG4gICAgfSk7XG5cbiAgICAvLyBDb21pYyBwb3B1cCBuZXh0IGJ1dHRvblxuICAgIHRoaXMuYnRuQ29taWNOZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jb21pY1BvcHVwLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5zY2VuZS5hZHZhbmNlQWZ0ZXJGZWVkYmFjaygpO1xuICAgIH0pO1xuXG4gICAgLy8gTXV0ZSBidXR0b25cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCBhc3luYyAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgICB0aGlzLnNhdmUgPSBhd2FpdCBzYXZlTXV0ZVByZWYodGhpcy5zYXZlLCBtdXRlZCk7XG4gICAgfSk7XG5cbiAgICAvLyBTdW1tYXJ5IGJ1dHRvbnNcbiAgICB0aGlzLmJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRTaGlmdCh0aGlzLnNlbGVjdGVkTW9kZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk5leHRNb2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgaWR4ID0gTU9ERV9PUkRFUi5pbmRleE9mKHRoaXMuc2VsZWN0ZWRNb2RlKTtcbiAgICAgIGNvbnN0IG5leHRNb2RlID0gTU9ERV9PUkRFUlsoaWR4ICsgMSkgJSBNT0RFX09SREVSLmxlbmd0aF07XG4gICAgICB0aGlzLnNlbGVjdGVkTW9kZSA9IG5leHRNb2RlO1xuICAgICAgdGhpcy5tb2RlVGlja2V0cy5mb3JFYWNoKChiKSA9PiBiLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgYi5kYXRhc2V0Lm1vZGUgPT09IG5leHRNb2RlKSk7XG4gICAgICB0aGlzLnN0YXJ0U2hpZnQobmV4dE1vZGUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NZW51LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuY29taWNQb3B1cC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5jbGF1c2VTdHJpcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc3dpdGNoYm9hcmQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuc2NlbmUucmV0dXJuVG9UaXRsZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgY29udHJvbHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBjb25zdCBzbmFwID0gdGhpcy5zY2VuZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgaWYgKChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSAmJiB0aGlzLnNjZW5lUmVhZHkpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zdGFydFNoaWZ0KHRoaXMuc2VsZWN0ZWRNb2RlKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgICAgdGhpcy5idG5NdXRlLmNsaWNrKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHNuYXAuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgaWYgKCF0aGlzLmNvbWljUG9wdXAuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKSkge1xuICAgICAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgICB0aGlzLmJ0bkNvbWljTmV4dC5jbGljaygpO1xuICAgICAgICAgIH1cbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGUua2V5ID49ICcxJyAmJiBlLmtleSA8PSAnNCcpIHtcbiAgICAgICAgICB0aGlzLnNjZW5lLnNlbGVjdE9wdGlvbihOdW1iZXIoZS5rZXkpIC0gMSk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcgJyB8fCBlLmtleSA9PT0gJ2MnIHx8IGUua2V5ID09PSAnQycgfHwgZS5rZXkgPT09ICcsJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnNjZW5lLnRvZ2dsZUNvbW1hKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zY2VuZS5jb3VwbGVOb3coKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChzbmFwLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zdGFydFNoaWZ0KHRoaXMuc2VsZWN0ZWRNb2RlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kR2FtZUV2ZW50cygpOiB2b2lkIHtcbiAgICBnYW1lQnVzLm9uKCdzY2VuZTpyZWFkeScsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmVSZWFkeSA9IHRydWU7XG4gICAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB0aGlzLmJ0blN0YXJ0LnRleHRDb250ZW50ID0gJ1NUQVJUIFNISUZUJztcbiAgICB9KTtcblxuICAgIGdhbWVCdXMub24oJ3B1enpsZTpsb2FkZWQnLCAocHV6emxlOiBDbGF1c2VQdXp6bGUsIHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90KSA9PiB7XG4gICAgICB0aGlzLmNvbWljUG9wdXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnJlbmRlclB1enpsZShwdXp6bGUsIHNuYXApO1xuICAgIH0pO1xuXG4gICAgZ2FtZUJ1cy5vbignc3RhdGU6Y2hhbmdlZCcsIChzbmFwOiBHYW1lU3RhdGVTbmFwc2hvdCkgPT4ge1xuICAgICAgdGhpcy5yZW5kZXJIdWQoc25hcCk7XG4gICAgfSk7XG5cbiAgICBnYW1lQnVzLm9uKCdyb3VuZDpvdXRjb21lJywgKG91dGNvbWU6IFJvdW5kT3V0Y29tZSkgPT4ge1xuICAgICAgaWYgKCFvdXRjb21lLmNvcnJlY3QpIHtcbiAgICAgICAgdGhpcy5zaG93Q29taWNQb3B1cChvdXRjb21lKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGdhbWVCdXMub24oJ3NoaWZ0OmNvbXBsZXRlJywgYXN5bmMgKHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90LCBiYWRnZTogQmFkZ2VUaWVyKSA9PiB7XG4gICAgICB0aGlzLmNvbWljUG9wdXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNhdmUgPSBhd2FpdCByZWNvcmRTaGlmdFJlc3VsdCh0aGlzLnNhdmUsIHNuYXAuc2NvcmUsIHNuYXAudHJhaW5zQ291cGxlZCk7XG4gICAgICB0aGlzLnVwZGF0ZVRpdGxlUmVjb3JkcygpO1xuICAgICAgdGhpcy5zaG93U3VtbWFyeShzbmFwLCBiYWRnZSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRTaGlmdChtb2RlOiBHYW1lTW9kZSk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0ZWRNb2RlID0gbW9kZTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY29taWNQb3B1cC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNsYXVzZVN0cmlwLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3dpdGNoYm9hcmQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zY2VuZS5zdGFydE1vZGUobW9kZSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclB1enpsZShwdXp6bGU6IENsYXVzZVB1enpsZSwgc25hcDogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmNsYXVzZUxlZnQudGV4dENvbnRlbnQgPSBwdXp6bGUubGVmdENsYXVzZTtcbiAgICB0aGlzLmNsYXVzZVJpZ2h0LnRleHRDb250ZW50ID0gcHV6emxlLnJpZ2h0Q2xhdXNlO1xuICAgIHRoaXMubG9naWNIaW50LnRleHRDb250ZW50ID0gYExPR0lDOiAke3B1enpsZS5sb2dpY0xhYmVsLnRvVXBwZXJDYXNlKCl9YDtcbiAgICB0aGlzLmNvbmR1Y3RvclRpcC50ZXh0Q29udGVudCA9IHB1enpsZS5jb25kdWN0b3JUaXA7XG5cbiAgICBwdXp6bGUub3B0aW9ucy5mb3JFYWNoKChvcHQsIGkpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMuY29uakJ1dHRvbnNbaV07XG4gICAgICBpZiAoIWJ0bikgcmV0dXJuO1xuICAgICAgY29uc3Qgd29yZEVsID0gYnRuLnF1ZXJ5U2VsZWN0b3IoJy5jb25qLXdvcmQnKTtcbiAgICAgIGNvbnN0IHR5cGVFbCA9IGJ0bi5xdWVyeVNlbGVjdG9yKCcuY29uai10eXBlJyk7XG4gICAgICBpZiAod29yZEVsKSB3b3JkRWwudGV4dENvbnRlbnQgPSBvcHQud29yZDtcbiAgICAgIGlmICh0eXBlRWwpIHtcbiAgICAgICAgdHlwZUVsLnRleHRDb250ZW50ID0gb3B0LmNhdGVnb3J5ID09PSAnZmFuYm95cycgPyAnRkFOQk9ZUycgOiAnU1VCJztcbiAgICAgICAgdHlwZUVsLmNsYXNzTmFtZSA9IGBjb25qLXR5cGUgJHtvcHQuY2F0ZWdvcnkgPT09ICdmYW5ib3lzJyA/ICdmYW5ib3lzJyA6ICdzdWInfWA7XG4gICAgICB9XG4gICAgICBidG4uY2xhc3NMaXN0LnJlbW92ZSgnc2VsZWN0ZWQnKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVuZGVySHVkKHNuYXApO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJIdWQoc25hcDogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgdGhpcy5odWRNb2RlLnRleHRDb250ZW50ID0gTU9ERV9USVRMRVNbc25hcC5tb2RlXTtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuc2NvcmUpO1xuICAgIHRoaXMuaHVkU3RyZWFrLnRleHRDb250ZW50ID0gYHgke3NuYXAubXVsdGlwbGllcn1gO1xuXG4gICAgaWYgKHNuYXAubW9kZSA9PT0gJ3NwZWVkX3J1bicpIHtcbiAgICAgIHRoaXMuaHVkUHJvZ3Jlc3NMYWJlbC50ZXh0Q29udGVudCA9ICdUSU1FJztcbiAgICAgIHRoaXMuaHVkUHJvZ3Jlc3MudGV4dENvbnRlbnQgPSBgJHtzbmFwLnRpbWVSZW1haW5pbmd9c2A7XG4gICAgICB0aGlzLmh1ZExpdmVzUGxhdGUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIGlmIChzbmFwLm1vZGUgPT09ICdlbmRsZXNzX3J1c2gnKSB7XG4gICAgICB0aGlzLmh1ZFByb2dyZXNzTGFiZWwudGV4dENvbnRlbnQgPSAnQ09VUExFRCc7XG4gICAgICB0aGlzLmh1ZFByb2dyZXNzLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAudHJhaW5zQ291cGxlZCk7XG4gICAgICB0aGlzLmh1ZExpdmVzUGxhdGUuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkUHJvZ3Jlc3NMYWJlbC50ZXh0Q29udGVudCA9ICdUUkFJTic7XG4gICAgICB0aGlzLmh1ZFByb2dyZXNzLnRleHRDb250ZW50ID0gYCR7c25hcC5yb3VuZEluZGV4fS8ke3NuYXAudG90YWxSb3VuZHN9YDtcbiAgICAgIHRoaXMuaHVkTGl2ZXNQbGF0ZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBTaWduYWwgbGFtcHMgKGxpdmVzKVxuICAgIGNvbnN0IGxhbXBzID0gQXJyYXkuZnJvbSh0aGlzLmh1ZExpdmVzLnF1ZXJ5U2VsZWN0b3JBbGwoJy5zaWduYWwtbGFtcCcpKTtcbiAgICBsYW1wcy5mb3JFYWNoKChsYW1wLCBpKSA9PiB7XG4gICAgICBsYW1wLmNsYXNzTGlzdC50b2dnbGUoJ2xvc3QnLCBpID49IHNuYXAubGl2ZXMpO1xuICAgIH0pO1xuXG4gICAgLy8gU2VsZWN0ZWQgc3dpdGNoIGJ1dHRvbiBoaWdobGlnaHRcbiAgICB0aGlzLmNvbmpCdXR0b25zLmZvckVhY2goKGJ0biwgaSkgPT4ge1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ3NlbGVjdGVkJywgaSA9PT0gc25hcC5zZWxlY3RlZE9wdGlvbkluZGV4KTtcbiAgICB9KTtcblxuICAgIC8vIENvbW1hIHRvZ2dsZSBzdGF0ZVxuICAgIHRoaXMuYnRuQ29tbWEuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc25hcC5jb21tYUVuYWJsZWQpO1xuICAgIHRoaXMuY29tbWFTdGF0dXMudGV4dENvbnRlbnQgPSBzbmFwLmNvbW1hRW5hYmxlZCA/ICdPTiAoICwgKScgOiAnT0ZGJztcblxuICAgIC8vIExpdmUganVuY3Rpb24gcHJldmlld1xuICAgIGNvbnN0IHdvcmQgPSBzbmFwLnBsYXllci5zZWxlY3RlZFdvcmQ7XG4gICAgaWYgKCF3b3JkKSB7XG4gICAgICB0aGlzLmp1bmN0aW9uUHJldmlld1dvcmQuaW5uZXJIVE1MID0gc25hcC5jb21tYUVuYWJsZWRcbiAgICAgICAgPyAnPHNwYW4gY2xhc3M9XCJjb21tYS1oaWdobGlnaHRcIj4sPC9zcGFuPiA/J1xuICAgICAgICA6ICc/JztcbiAgICB9IGVsc2UgaWYgKHNuYXAuY29tbWFFbmFibGVkKSB7XG4gICAgICB0aGlzLmp1bmN0aW9uUHJldmlld1dvcmQuaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwiY29tbWEtaGlnaGxpZ2h0XCI+LDwvc3Bhbj4gJHt3b3JkfWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuanVuY3Rpb25QcmV2aWV3V29yZC50ZXh0Q29udGVudCA9IHdvcmQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93Q29taWNQb3B1cChvdXRjb21lOiBSb3VuZE91dGNvbWUpOiB2b2lkIHtcbiAgICB0aGlzLmNvbWljUG9wdXAuY2xhc3NMaXN0LnRvZ2dsZSgnc3VjY2VzcycsIG91dGNvbWUuY29ycmVjdCk7XG4gICAgdGhpcy5jb21pY0JhbmcudGV4dENvbnRlbnQgPSBvdXRjb21lLmJhbmdUaXRsZTtcbiAgICB0aGlzLmNvbWljTXNnLnRleHRDb250ZW50ID0gb3V0Y29tZS5leHBsYW5hdGlvbjtcbiAgICB0aGlzLmNvbWljRml4LnRleHRDb250ZW50ID0gYENvcnJlY3Q6IFwiJHtvdXRjb21lLmNvcnJlY3RTZW50ZW5jZX1cImA7XG4gICAgdGhpcy5jb21pY1BvcHVwLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93U3VtbWFyeShzbmFwOiBHYW1lU3RhdGVTbmFwc2hvdCwgYmFkZ2U6IEJhZGdlVGllcik6IHZvaWQge1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2xhdXNlU3RyaXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zd2l0Y2hib2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IGFjY3VyYWN5ID1cbiAgICAgIHNuYXAuYXR0ZW1wdHMgPiAwID8gTWF0aC5yb3VuZCgoc25hcC50cmFpbnNDb3VwbGVkIC8gc25hcC5hdHRlbXB0cykgKiAxMDApIDogMDtcblxuICAgIHRoaXMuc3VtbWFyeVRpdGxlLnRleHRDb250ZW50ID1cbiAgICAgIHNuYXAubW9kZSA9PT0gJ3NwZWVkX3J1bidcbiAgICAgICAgPyAnU1BFRUQgUlVOIENPTVBMRVRFISdcbiAgICAgICAgOiBzbmFwLmxpdmVzIDw9IDBcbiAgICAgICAgICA/ICdTSElGVCBERVJBSUxFRCEnXG4gICAgICAgICAgOiAnU0hJRlQgQ09NUExFVEUhJztcblxuICAgIHRoaXMuc3VtbWFyeVN1Yi50ZXh0Q29udGVudCA9XG4gICAgICBiYWRnZSA9PT0gJ2dvbGQnXG4gICAgICAgID8gJ1RvcC1ub3RjaCByYWlsLWxvZ2ljIG1hc3RlcnksIENoaWVmIEluc3BlY3RvciEnXG4gICAgICAgIDogYmFkZ2UgPT09ICdzaWx2ZXInXG4gICAgICAgICAgPyAnU21vb3RoIHRyYWNrcyBhbmQgc2hhcnAgY29uanVuY3Rpb24gdGltaW5nISdcbiAgICAgICAgICA6IGJhZGdlID09PSAnYnJvbnplJ1xuICAgICAgICAgICAgPyAnU29saWQgc2hpZnQhIFdhdGNoIHRob3NlIEZBTkJPWVMgY29tbWFzIGZvciBTaWx2ZXIhJ1xuICAgICAgICAgICAgOiAnS2VlcCBwcmFjdGljaW5nIEZBTkJPWVMgY29tbWFzICYgc3Vib3JkaW5hdGluZyBzd2l0Y2hlcyEnO1xuXG4gICAgdGhpcy5zdW1tYXJ5QmFkZ2VJbWcuY2xhc3NOYW1lID0gYGJhZGdlLWltZyAke2JhZGdlfWA7XG4gICAgdGhpcy5zdW1tYXJ5QmFkZ2VSYW5rLnRleHRDb250ZW50ID1cbiAgICAgIGJhZGdlID09PSAnbm9uZScgPyAnVFJBSU5FRSBDT05EVUNUT1InIDogYCR7YmFkZ2VMYWJlbChiYWRnZSl9IEJBREdFYDtcbiAgICB0aGlzLnN1bW1hcnlCYWRnZURlc2MudGV4dENvbnRlbnQgPVxuICAgICAgYmFkZ2UgPT09ICdnb2xkJ1xuICAgICAgICA/ICdFYXJuZWQgMiwwMDArIHB0cyEgTWFzdGVyIG9mIGNsYXVzZXMgJiBjb21tYXMuJ1xuICAgICAgICA6IGJhZGdlID09PSAnc2lsdmVyJ1xuICAgICAgICAgID8gJ0Vhcm5lZCAxLDIwMCsgcHRzISBSZWFjaCAyLDAwMCBwdHMgZm9yIEdvbGQuJ1xuICAgICAgICAgIDogYmFkZ2UgPT09ICdicm9uemUnXG4gICAgICAgICAgICA/ICdFYXJuZWQgNTAwKyBwdHMhIFJlYWNoIDEsMjAwIHB0cyBmb3IgU2lsdmVyLidcbiAgICAgICAgICAgIDogJ1Njb3JlIDUwMCsgcHRzIHRvIGVhcm4geW91ciBCcm9uemUgSW5zcGVjdG9yIEJhZGdlISc7XG5cbiAgICB0aGlzLnN0YXRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnNjb3JlKTtcbiAgICB0aGlzLnN0YXRDb3VwbGVkLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAudHJhaW5zQ291cGxlZCk7XG4gICAgdGhpcy5zdGF0QWNjdXJhY3kudGV4dENvbnRlbnQgPSBgJHthY2N1cmFjeX0lYDtcbiAgICB0aGlzLnN0YXRTdHJlYWsudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5iZXN0U3RyZWFrKTtcblxuICAgIGNvbnN0IG5leHRJZHggPSAoTU9ERV9PUkRFUi5pbmRleE9mKHRoaXMuc2VsZWN0ZWRNb2RlKSArIDEpICUgTU9ERV9PUkRFUi5sZW5ndGg7XG4gICAgdGhpcy5idG5OZXh0TW9kZS50ZXh0Q29udGVudCA9IGBUUlkgJHtNT0RFX1RJVExFU1tNT0RFX09SREVSW25leHRJZHhdXX0gXHUyMTkyYDtcblxuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxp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TTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsUUFDZCxpQkFBaUI7QUFBQSxNQUNuQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLEtBQUs7QUFBQSxJQUNmLENBQUM7QUFHRCxTQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxZQUFFLGVBQWU7QUFDakIsZ0JBQU0sVUFBVSxJQUFJO0FBQUEsUUFDdEIsQ0FBQztBQUNELGVBQU8saUJBQWlCLHdCQUF3QixNQUFNO0FBQ3BELGdCQUFNLFVBQVUsS0FBSztBQUFBLFFBQ3ZCLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRixDQUFDO0FBRUQsVUFBTSxNQUFNLElBQUksY0FBYyxPQUFPLFFBQVE7QUFHN0MsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLE1BQU0saUJBQWlCO0FBQUEsTUFDaEM7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsZ0JBQU0sZUFBZSxFQUFFO0FBQUEsUUFDekI7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sY0FBTSxVQUFVLElBQUk7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsU0FBUztBQUNQLGNBQU0sVUFBVSxLQUFLO0FBQUEsTUFDdkI7QUFBQSxNQUNBLFVBQVUsTUFBaUI7QUFDekIsWUFBSSxXQUFXLFFBQVEsZUFBZTtBQUFBLE1BQ3hDO0FBQUEsTUFDQSxhQUFhLE9BQWU7QUFDMUIsY0FBTSxhQUFhLEtBQUs7QUFBQSxNQUMxQjtBQUFBLE1BQ0EsY0FBYztBQUNaLGNBQU0sWUFBWTtBQUFBLE1BQ3BCO0FBQUEsTUFDQSxZQUFZO0FBQ1YsY0FBTSxVQUFVO0FBQUEsTUFDbEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJsb2FkZWQiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
