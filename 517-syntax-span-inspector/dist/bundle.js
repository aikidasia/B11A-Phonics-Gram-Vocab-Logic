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

  // ../tmp/pf-build-phaser-shim-opsVUy/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-opsVUy/phaser-global-shim.cjs"(exports, module) {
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

  // src/game/BridgeScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/data/sentences.ts
  var TOTAL_WAVES = 10;
  var HEAVY_WAVE_NUMBERS = /* @__PURE__ */ new Set([4, 7, 10]);
  var COMPLETE_BANK = [
    {
      id: "comp_1",
      kind: "complete",
      leftText: "The steel bridge",
      rightText: "spans the deep canyon.",
      plates: [],
      failureSummary: "Balanced complete sentence."
    },
    {
      id: "comp_2",
      kind: "complete",
      leftText: "Our science class",
      rightText: "built a wooden model tower.",
      plates: [],
      failureSummary: "Balanced complete sentence."
    },
    {
      id: "comp_3",
      kind: "complete",
      leftText: "Three bright eagles",
      rightText: "soared above the blue river.",
      plates: [],
      failureSummary: "Balanced complete sentence."
    },
    {
      id: "comp_4",
      kind: "complete",
      leftText: "The cheerful engineer",
      rightText: "checked every heavy bolt.",
      plates: [],
      failureSummary: "Balanced complete sentence."
    },
    {
      id: "comp_5",
      kind: "complete",
      leftText: "A shiny red train",
      rightText: "rumbled past the tall cliffs.",
      plates: [],
      failureSummary: "Balanced complete sentence."
    }
  ];
  var FRAGMENT_SUBJECT_BANK = [
    {
      id: "fsub_1",
      kind: "fragment_subject",
      leftText: "",
      rightText: "raced across the suspension bridge.",
      plates: [
        { id: "p1", text: "The yellow delivery truck", role: "subject", isCorrect: true },
        { id: "p2", text: "painted the steel rails", role: "predicate", isCorrect: false, wrongReason: "That is a Predicate (action). Add a Subject (who/what)!" },
        { id: "p3", text: "jumped over the puddle", role: "predicate", isCorrect: false, wrongReason: "That is an action. Pick a Subject (who/what)!" }
      ],
      failureSummary: "FRAGMENT! Missing a Subject (who or what)."
    },
    {
      id: "fsub_2",
      kind: "fragment_subject",
      leftText: "",
      rightText: "measured the canyon with a blueprint.",
      plates: [
        { id: "p1", text: "The bridge inspector", role: "subject", isCorrect: true },
        { id: "p2", text: "tightened the thick cables", role: "predicate", isCorrect: false, wrongReason: "That is a Predicate. You need a Subject!" },
        { id: "p3", text: "sparkled in the sunlight", role: "predicate", isCorrect: false, wrongReason: "Need a Subject (who/what) on the left!" }
      ],
      failureSummary: "FRAGMENT! Missing a Subject (who or what)."
    },
    {
      id: "fsub_3",
      kind: "fragment_subject",
      leftText: "",
      rightText: "barked happily at the passing barge.",
      plates: [
        { id: "p1", text: "The playful puppy", role: "subject", isCorrect: true },
        { id: "p2", text: "chased the floating leaves", role: "predicate", isCorrect: false, wrongReason: "That is a Predicate. Pick who barked!" },
        { id: "p3", text: "wagged its fluffy tail", role: "predicate", isCorrect: false, wrongReason: "That is an action. Choose a Subject!" }
      ],
      failureSummary: "FRAGMENT! Missing a Subject (who or what)."
    },
    {
      id: "fsub_4",
      kind: "fragment_subject",
      leftText: "",
      rightText: "glowed brightly in the night sky.",
      plates: [
        { id: "p1", text: "The silver full moon", role: "subject", isCorrect: true },
        { id: "p2", text: "drifted past the mountains", role: "predicate", isCorrect: false, wrongReason: "That is a Predicate. Pick what glowed!" },
        { id: "p3", text: "twinkled over the valley", role: "predicate", isCorrect: false, wrongReason: "Need a Subject (who/what)!" }
      ],
      failureSummary: "FRAGMENT! Missing a Subject (who or what)."
    },
    {
      id: "fsub_5",
      kind: "fragment_subject",
      leftText: "",
      rightText: "lifted the giant steel beam smoothly.",
      plates: [
        { id: "p1", text: "The tall orange crane", role: "subject", isCorrect: true },
        { id: "p2", text: "clanked loudly in the wind", role: "predicate", isCorrect: false, wrongReason: "That is a Predicate. Add a Subject!" },
        { id: "p3", text: "swung toward the tower", role: "predicate", isCorrect: false, wrongReason: "Choose a Subject (who/what)!" }
      ],
      failureSummary: "FRAGMENT! Missing a Subject (who or what)."
    },
    {
      id: "fsub_6",
      kind: "fragment_subject",
      leftText: "",
      rightText: "cheered when the robot finished the maze.",
      plates: [
        { id: "p1", text: "The fourth-grade students", role: "subject", isCorrect: true },
        { id: "p2", text: "clapped their hands loudly", role: "predicate", isCorrect: false, wrongReason: "That is an action. Pick a Subject!" },
        { id: "p3", text: "built the winning robot", role: "predicate", isCorrect: false, wrongReason: "Need a Subject (who/what)!" }
      ],
      failureSummary: "FRAGMENT! Missing a Subject (who or what)."
    },
    {
      id: "fsub_7",
      kind: "fragment_subject",
      leftText: "",
      rightText: "splashed down the rocky waterfall.",
      plates: [
        { id: "p1", text: "The rushing cold water", role: "subject", isCorrect: true },
        { id: "p2", text: "foamed around the stones", role: "predicate", isCorrect: false, wrongReason: "That is a Predicate. Choose a Subject!" },
        { id: "p3", text: "echoed through the gorge", role: "predicate", isCorrect: false, wrongReason: "Need a Subject (who/what)!" }
      ],
      failureSummary: "FRAGMENT! Missing a Subject (who or what)."
    }
  ];
  var FRAGMENT_PREDICATE_BANK = [
    {
      id: "fpred_1",
      kind: "fragment_predicate",
      leftText: "The heavy cargo truck",
      rightText: "",
      plates: [
        { id: "p1", text: "carried steel beams safely.", role: "predicate", isCorrect: true },
        { id: "p2", text: "the tall suspension tower", role: "subject", isCorrect: false, wrongReason: "That is a Subject. Add a Predicate (action)!" },
        { id: "p3", text: "a busy canyon highway", role: "subject", isCorrect: false, wrongReason: "Need an action (Predicate) on the right!" }
      ],
      failureSummary: "FRAGMENT! Missing a Predicate (action/state)."
    },
    {
      id: "fpred_2",
      kind: "fragment_predicate",
      leftText: "Two curious squirrels",
      rightText: "",
      plates: [
        { id: "p1", text: "scampered up the oak tree.", role: "predicate", isCorrect: true },
        { id: "p2", text: "a basket of crunchy acorns", role: "subject", isCorrect: false, wrongReason: "That is a Subject. Pick an action (Predicate)!" },
        { id: "p3", text: "the sunny park trail", role: "subject", isCorrect: false, wrongReason: "Add a Predicate telling what they did!" }
      ],
      failureSummary: "FRAGMENT! Missing a Predicate (action/state)."
    },
    {
      id: "fpred_3",
      kind: "fragment_predicate",
      leftText: "My clever little sister",
      rightText: "",
      plates: [
        { id: "p1", text: "solved the tricky bridge puzzle.", role: "predicate", isCorrect: true },
        { id: "p2", text: "her blue drafting pencil", role: "subject", isCorrect: false, wrongReason: "That is a Subject. Add a Predicate (action)!" },
        { id: "p3", text: "a stack of clean paper", role: "subject", isCorrect: false, wrongReason: "Need a Predicate (what she did)!" }
      ],
      failureSummary: "FRAGMENT! Missing a Predicate (action/state)."
    },
    {
      id: "fpred_4",
      kind: "fragment_predicate",
      leftText: "The bright green weld sparks",
      rightText: "",
      plates: [
        { id: "p1", text: "lit up the steel truss.", role: "predicate", isCorrect: true },
        { id: "p2", text: "a sturdy iron girder", role: "subject", isCorrect: false, wrongReason: "That is a Subject. Pick a Predicate!" },
        { id: "p3", text: "the inspector in the hard hat", role: "subject", isCorrect: false, wrongReason: "Need an action (Predicate) on the right!" }
      ],
      failureSummary: "FRAGMENT! Missing a Predicate (action/state)."
    },
    {
      id: "fpred_5",
      kind: "fragment_predicate",
      leftText: "A colorful hot-air balloon",
      rightText: "",
      plates: [
        { id: "p1", text: "floated gently over the canyon.", role: "predicate", isCorrect: true },
        { id: "p2", text: "the crisp morning breeze", role: "subject", isCorrect: false, wrongReason: "That is a Subject. Add a Predicate!" },
        { id: "p3", text: "five fluffy white clouds", role: "subject", isCorrect: false, wrongReason: "Pick a Predicate (action/state)!" }
      ],
      failureSummary: "FRAGMENT! Missing a Predicate (action/state)."
    },
    {
      id: "fpred_6",
      kind: "fragment_predicate",
      leftText: "The goalie on our team",
      rightText: "",
      plates: [
        { id: "p1", text: "blocked the fast soccer shot.", role: "predicate", isCorrect: true },
        { id: "p2", text: "a brand new soccer ball", role: "subject", isCorrect: false, wrongReason: "That is a Subject. Add a Predicate!" },
        { id: "p3", text: "the cheering crowd", role: "subject", isCorrect: false, wrongReason: "Need an action (Predicate)!" }
      ],
      failureSummary: "FRAGMENT! Missing a Predicate (action/state)."
    },
    {
      id: "fpred_7",
      kind: "fragment_predicate",
      leftText: "Our neighborhood library",
      rightText: "",
      plates: [
        { id: "p1", text: "opens early every Saturday.", role: "predicate", isCorrect: true },
        { id: "p2", text: "rows of adventure books", role: "subject", isCorrect: false, wrongReason: "That is a Subject. Pick a Predicate!" },
        { id: "p3", text: "the quiet reading corner", role: "subject", isCorrect: false, wrongReason: "Add a Predicate (action/state)!" }
      ],
      failureSummary: "FRAGMENT! Missing a Predicate (action/state)."
    }
  ];
  var RUNON_BANK = [
    {
      id: "run_1",
      kind: "runon",
      leftText: "The crane lifted the girder",
      rightText: "the crew cheered loudly.",
      plates: [
        { id: "s1", text: ".", role: "split", isCorrect: true },
        { id: "s2", text: ", and", role: "split", isCorrect: true },
        { id: "s3", text: ", but", role: "split", isCorrect: false, wrongReason: 'Both ideas agree\u2014use a Period (.) or ", and"!' }
      ],
      failureSummary: 'RUN-ON! Split the two fused clauses with "." or ", and".'
    },
    {
      id: "run_2",
      kind: "runon",
      leftText: "The wind blew fiercely",
      rightText: "the sturdy bridge held firm.",
      plates: [
        { id: "s1", text: ".", role: "split", isCorrect: true },
        { id: "s2", text: ", but", role: "split", isCorrect: true },
        { id: "s3", text: ", and", role: "split", isCorrect: false, wrongReason: 'These two ideas contrast\u2014use "." or ", but"!' }
      ],
      failureSummary: 'RUN-ON! Split the two fused clauses with "." or ", but".'
    },
    {
      id: "run_3",
      kind: "runon",
      leftText: "Maya drew the blueprint",
      rightText: "Leo checked the steel cables.",
      plates: [
        { id: "s1", text: ".", role: "split", isCorrect: true },
        { id: "s2", text: ", and", role: "split", isCorrect: true },
        { id: "s3", text: ", but", role: "split", isCorrect: false, wrongReason: 'They are working together\u2014use "." or ", and"!' }
      ],
      failureSummary: 'RUN-ON! Split the two fused clauses with "." or ", and".'
    },
    {
      id: "run_4",
      kind: "runon",
      leftText: "The truck was very heavy",
      rightText: "it rolled across smoothly.",
      plates: [
        { id: "s1", text: ".", role: "split", isCorrect: true },
        { id: "s2", text: ", but", role: "split", isCorrect: true },
        { id: "s3", text: ", and", role: "split", isCorrect: false, wrongReason: 'That is a surprising contrast\u2014use "." or ", but"!' }
      ],
      failureSummary: 'RUN-ON! Split the two fused clauses with "." or ", but".'
    },
    {
      id: "run_5",
      kind: "runon",
      leftText: "Rain tapped on the roof",
      rightText: "thunder echoed in the canyon.",
      plates: [
        { id: "s1", text: ".", role: "split", isCorrect: true },
        { id: "s2", text: ", and", role: "split", isCorrect: true },
        { id: "s3", text: ", but", role: "split", isCorrect: false, wrongReason: 'Both describe the storm\u2014use "." or ", and"!' }
      ],
      failureSummary: 'RUN-ON! Split the two fused clauses with "." or ", and".'
    },
    {
      id: "run_6",
      kind: "runon",
      leftText: "We packed our lunches",
      rightText: "we forgot the juice boxes.",
      plates: [
        { id: "s1", text: ".", role: "split", isCorrect: true },
        { id: "s2", text: ", but", role: "split", isCorrect: true },
        { id: "s3", text: ", and", role: "split", isCorrect: false, wrongReason: 'These ideas contrast\u2014use "." or ", but"!' }
      ],
      failureSummary: 'RUN-ON! Split the two fused clauses with "." or ", but".'
    },
    {
      id: "run_7",
      kind: "runon",
      leftText: "The rivets locked tight",
      rightText: "the green gauge lit up.",
      plates: [
        { id: "s1", text: ".", role: "split", isCorrect: true },
        { id: "s2", text: ", and", role: "split", isCorrect: true },
        { id: "s3", text: ", but", role: "split", isCorrect: false, wrongReason: 'One event follows the other\u2014use "." or ", and"!' }
      ],
      failureSummary: 'RUN-ON! Split the two fused clauses with "." or ", and".'
    }
  ];
  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function clonePromptWithShuffledPlates(prompt) {
    return {
      ...prompt,
      plates: prompt.kind === "runon" ? [...prompt.plates] : shuffle(prompt.plates)
    };
  }
  function generateShiftWaves() {
    const completes = shuffle(COMPLETE_BANK);
    const fSubs = shuffle(FRAGMENT_SUBJECT_BANK);
    const fPreds = shuffle(FRAGMENT_PREDICATE_BANK);
    const runons = shuffle(RUNON_BANK);
    let ci = 0;
    let si = 0;
    let pi = 0;
    let ri = 0;
    const takeComplete = () => clonePromptWithShuffledPlates(completes[ci++ % completes.length]);
    const takeFSub = () => clonePromptWithShuffledPlates(fSubs[si++ % fSubs.length]);
    const takeFPred = () => clonePromptWithShuffledPlates(fPreds[pi++ % fPreds.length]);
    const takeRunon = () => clonePromptWithShuffledPlates(runons[ri++ % runons.length]);
    const makeBeam = (index, prompt) => ({
      index,
      prompt,
      repaired: prompt.kind === "complete",
      approved: false,
      failed: false
    });
    const wavePlans = [
      [takeFSub()],
      [takeFPred()],
      [takeRunon()],
      [takeFSub(), takeRunon()],
      // Wave 4: Heavy
      [takeComplete()],
      [takeFPred()],
      [takeFSub(), takeFPred()],
      // Wave 7: Heavy
      [takeRunon()],
      [takeComplete()],
      [takeFPred(), takeRunon()]
      // Wave 10: Final Heavy
    ];
    return wavePlans.map((prompts, idx) => {
      const waveNumber = idx + 1;
      const isHeavy = HEAVY_WAVE_NUMBERS.has(waveNumber);
      const baseSpeed = isHeavy ? 0.026 : 0.036 + idx * 12e-4;
      return {
        waveNumber,
        isHeavy,
        beams: prompts.map((p, bIdx) => makeBeam(bIdx, p)),
        progress: 0,
        baseSpeed,
        boosting: false,
        failed: false
      };
    });
  }

  // src/game/BridgeScene.ts
  var MAX_LIVES = 3;
  var SPAN_CHECK_PROGRESS = 0.48;
  var EXIT_PROGRESS = 1.08;
  var BridgeScene = class extends import_phaser.default.Scene {
    bus = new eventemitter3_default();
    soundMgr;
    // Game state
    screen = "title";
    paused = false;
    waves = [];
    waveIdx = 0;
    activeBeamIdx = 0;
    score = 0;
    lives = MAX_LIVES;
    beamsFixed = 0;
    attempts = 0;
    correctActions = 0;
    streak = 0;
    victory = false;
    // Visual animation state
    timeAcc = 0;
    spanDip = 0;
    spanDipVel = 0;
    spanTilt = 0;
    targetTilt = 0;
    redFlashAlpha = 0;
    greenWeldGlow = 0;
    failCooldown = 0;
    demoTruckProgress = 0.15;
    sparks = [];
    // Display objects
    bgImage;
    leftTower;
    rightTower;
    bridgeGfx;
    fxGfx;
    cargoTruck;
    heavyTruck;
    leftLabelBg;
    rightLabelBg;
    leftLabelText;
    rightLabelText;
    // Layout geometry (recomputed on resize)
    viewW = 1280;
    viewH = 720;
    deckY = 420;
    leftTowerX = 240;
    rightTowerX = 1040;
    towerTopY = 170;
    boundOnResize;
    constructor() {
      super({ key: "BridgeScene" });
    }
    attachSound(soundMgr) {
      this.soundMgr = soundMgr;
    }
    preload() {
      this.load.image("canyon_bg", "assets/backgrounds/canyon_blueprint.png");
      this.load.image("bridge_tower", "assets/sprites/bridge_tower.png");
      this.load.image("cargo_truck", "assets/sprites/cargo_truck.png");
      this.load.image("heavy_truck", "assets/sprites/heavy_truck.png");
    }
    create() {
      this.resetInternalState("title");
      this.bgImage = this.add.image(0, 0, "canyon_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.bridgeGfx = this.add.graphics().setDepth(2);
      this.leftTower = this.add.image(0, 0, "bridge_tower").setOrigin(0.5, 1).setDepth(3);
      this.rightTower = this.add.image(0, 0, "bridge_tower").setOrigin(0.5, 1).setDepth(3);
      this.leftLabelBg = this.add.graphics().setDepth(4);
      this.rightLabelBg = this.add.graphics().setDepth(4);
      const badgeStyle = {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e8fbff",
        align: "center"
      };
      this.leftLabelText = this.add.text(0, 0, "SUBJECT TOWER\n(WHO / WHAT)", badgeStyle).setOrigin(0.5, 0.5).setDepth(5);
      this.rightLabelText = this.add.text(0, 0, "PREDICATE TOWER\n(ACTION / STATE)", badgeStyle).setOrigin(0.5, 0.5).setDepth(5);
      this.cargoTruck = this.add.image(-300, 0, "cargo_truck").setOrigin(0.5, 0.96).setDepth(6);
      this.heavyTruck = this.add.image(-300, 0, "heavy_truck").setOrigin(0.5, 0.96).setDepth(6).setVisible(false);
      this.fxGfx = this.add.graphics().setDepth(8);
      this.layout(this.scale.width, this.scale.height);
      this.boundOnResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundOnResize);
      this.events.once("shutdown", () => {
        if (this.boundOnResize) {
          this.scale.off("resize", this.boundOnResize);
          this.boundOnResize = void 0;
        }
      });
      this.emitState();
    }
    resetInternalState(targetScreen) {
      this.screen = targetScreen;
      this.paused = false;
      this.waves = generateShiftWaves();
      this.waveIdx = 0;
      this.activeBeamIdx = 0;
      this.score = 0;
      this.lives = MAX_LIVES;
      this.beamsFixed = 0;
      this.attempts = 0;
      this.correctActions = 0;
      this.streak = 0;
      this.victory = false;
      this.spanDip = 0;
      this.spanDipVel = 0;
      this.spanTilt = 0;
      this.targetTilt = 0;
      this.redFlashAlpha = 0;
      this.greenWeldGlow = 0;
      this.failCooldown = 0;
      this.sparks = [];
    }
    startNewGame() {
      this.soundMgr?.unlockAndStartBgm();
      this.soundMgr?.playUiClick();
      this.resetInternalState("playing");
      this.announceWaveHint();
      this.emitState();
    }
    setPaused(p) {
      this.paused = p;
    }
    getCurrentWave() {
      if (this.screen !== "playing") return null;
      return this.waves[this.waveIdx] ?? null;
    }
    setActiveBeamIndex(idx) {
      const wave = this.getCurrentWave();
      if (!wave) return;
      if (idx >= 0 && idx < wave.beams.length) {
        this.activeBeamIdx = idx;
        this.emitState();
      }
    }
    getActiveBeamIndex() {
      return this.activeBeamIdx;
    }
    getSnapshot() {
      const wave = this.getCurrentWave();
      return {
        screen: this.screen,
        score: this.score,
        lives: this.lives,
        maxLives: MAX_LIVES,
        wave: Math.min(this.waveIdx + 1, TOTAL_WAVES),
        totalWaves: TOTAL_WAVES,
        isHeavyWave: wave?.isHeavy ?? false,
        gauge: this.computeGaugeStatus(wave),
        beamsFixed: this.beamsFixed,
        attempts: this.attempts,
        correctActions: this.correctActions,
        streak: this.streak,
        victory: this.victory,
        player: {
          activeBeamIndex: this.activeBeamIdx,
          truckProgress: wave ? Number(wave.progress.toFixed(3)) : 0
        }
      };
    }
    computeGaugeStatus(wave) {
      if (!wave) return "safe";
      if (this.redFlashAlpha > 0.05 || wave.failed) return "danger";
      const allRepaired = wave.beams.every((b) => b.repaired);
      if (allRepaired) return "safe";
      const hasRunOn = wave.beams.some((b) => !b.repaired && b.prompt.kind === "runon");
      if (hasRunOn || wave.progress > 0.34) return "danger";
      return "caution";
    }
    announceWaveHint() {
      const wave = this.getCurrentWave();
      if (!wave) return;
      if (wave.isHeavy) {
        this.soundMgr?.playHeavyAlert();
        this.bus.emit("hint", "OVERSIZED LOAD! Repair BOTH beams before the heavy truck arrives!", "error");
        return;
      }
      const first = wave.beams[0];
      if (first.prompt.kind === "fragment_subject") {
        this.bus.emit("hint", "Missing SUBJECT (who/what)! Drag or tap a Subject plate onto the slot.", "info");
      } else if (first.prompt.kind === "fragment_predicate") {
        this.bus.emit("hint", "Missing PREDICATE (action/state)! Drag or tap a Predicate plate onto the slot.", "info");
      } else if (first.prompt.kind === "runon") {
        this.bus.emit("hint", "OVERLOADED RUN-ON! Tap SPLIT or drag a Period (.) / Conjunction onto the red seam.", "info");
      } else {
        this.bus.emit("hint", "BALANCED SPAN! Complete sentence is safe \u2014 tap CLEAR for a speed bonus!", "success");
      }
    }
    /**
     * Player applies a repair plate (or clicks split directly) on a beam.
     */
    applyPlateToBeam(beamIndex, plate) {
      const wave = this.getCurrentWave();
      if (!wave || wave.failed || this.failCooldown > 0) return false;
      const beam = wave.beams[beamIndex];
      if (!beam || beam.repaired) return false;
      this.soundMgr?.unlockAndStartBgm();
      this.attempts += 1;
      if (!plate.isCorrect) {
        this.streak = 0;
        this.soundMgr?.playErrorBuzz();
        this.bus.emit("hint", plate.wrongReason ?? "Check Subject vs. Predicate and try again!", "error");
        this.emitState();
        return false;
      }
      beam.repaired = true;
      beam.appliedText = plate.text;
      this.beamsFixed += 1;
      this.correctActions += 1;
      this.streak += 1;
      const streakBonus = Math.min(this.streak * 15, 75);
      this.score += 100 + streakBonus;
      this.soundMgr?.playWeldSpark();
      this.greenWeldGlow = 1;
      this.spawnWeldSparks(beamIndex, wave.beams.length);
      const nextUnrepaired = wave.beams.findIndex((b) => !b.repaired);
      if (nextUnrepaired !== -1) {
        this.activeBeamIdx = nextUnrepaired;
        this.bus.emit("hint", "Beam 1 welded! Now fix the second beam!", "success");
        this.bus.emit("beamRepaired", beamIndex, false);
      } else {
        wave.boosting = true;
        if (wave.isHeavy) {
          this.score += 150;
          this.bus.emit("hint", "BOTH SPANS WELDED! Oversized load crossing safely (+150)!", "success");
        } else {
          this.bus.emit("hint", "SPAN WELDED & BALANCED! Cargo crossing safely!", "success");
        }
        this.bus.emit("beamRepaired", beamIndex, true);
      }
      this.emitState();
      return true;
    }
    /**
     * Player clicks the green CLEAR button on an already-complete sentence beam.
     */
    approveCompleteBeam(beamIndex) {
      const wave = this.getCurrentWave();
      if (!wave || wave.failed) return;
      const beam = wave.beams[beamIndex];
      if (!beam || beam.prompt.kind !== "complete" || beam.approved) return;
      this.soundMgr?.unlockAndStartBgm();
      beam.approved = true;
      this.correctActions += 1;
      this.attempts += 1;
      this.streak += 1;
      this.score += 50;
      wave.boosting = true;
      this.greenWeldGlow = 0.85;
      this.soundMgr?.playWeldSpark();
      this.spawnWeldSparks(beamIndex, wave.beams.length);
      this.bus.emit("hint", "VERIFIED COMPLETE SENTENCE! Express crossing (+50)!", "success");
      this.emitState();
    }
    /**
     * Deterministic simulation step used by both update() and window.game.sim(seconds).
     */
    stepSimulation(dt) {
      const clampedDt = Math.min(Math.max(dt, 0), 0.1);
      this.timeAcc += clampedDt;
      this.greenWeldGlow = Math.max(0, this.greenWeldGlow - clampedDt * 1.4);
      this.redFlashAlpha = Math.max(0, this.redFlashAlpha - clampedDt * 1.25);
      const springK = 52;
      const damping = 7.5;
      const accel = -springK * this.spanDip - damping * this.spanDipVel;
      this.spanDipVel += accel * clampedDt;
      this.spanDip += this.spanDipVel * clampedDt;
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.life -= clampedDt;
        if (p.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        p.vy += 420 * clampedDt;
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
      }
      if (this.screen === "title") {
        this.demoTruckProgress += 0.085 * clampedDt;
        if (this.demoTruckProgress > EXIT_PROGRESS) {
          this.demoTruckProgress = -0.08;
        }
        this.targetTilt = 0;
        this.spanTilt += (this.targetTilt - this.spanTilt) * Math.min(1, clampedDt * 6);
        this.renderFrame();
        return;
      }
      if (this.screen !== "playing" || this.paused) {
        this.renderFrame();
        return;
      }
      const wave = this.getCurrentWave();
      if (!wave) {
        this.renderFrame();
        return;
      }
      const activeBeam = wave.beams[this.activeBeamIdx] ?? wave.beams[0];
      if (!activeBeam || activeBeam.repaired) {
        this.targetTilt = 0;
      } else if (activeBeam.prompt.kind === "fragment_subject") {
        this.targetTilt = 0.045;
      } else if (activeBeam.prompt.kind === "fragment_predicate") {
        this.targetTilt = -0.045;
      } else {
        this.targetTilt = Math.sin(this.timeAcc * 14) * 0.018;
      }
      this.spanTilt += (this.targetTilt - this.spanTilt) * Math.min(1, clampedDt * 8);
      if (this.failCooldown > 0) {
        this.failCooldown -= clampedDt;
        if (this.failCooldown <= 0) {
          this.advanceWave();
        }
        this.renderFrame();
        return;
      }
      const allRepaired = wave.beams.every((b) => b.repaired);
      const speed = wave.boosting ? 0.44 : allRepaired ? Math.max(wave.baseSpeed * 3.5, 0.24) : wave.baseSpeed;
      wave.progress += speed * clampedDt;
      if (!allRepaired && !wave.failed && wave.progress >= SPAN_CHECK_PROGRESS) {
        this.triggerBeamFailure(wave);
        this.renderFrame();
        return;
      }
      if (wave.progress >= EXIT_PROGRESS) {
        this.soundMgr?.playTruckPass();
        if (wave.beams.every((b) => b.prompt.kind === "complete") && !wave.beams[0].approved) {
          this.score += 50;
        }
        this.advanceWave();
      }
      this.renderFrame();
    }
    triggerBeamFailure(wave) {
      wave.failed = true;
      this.lives = Math.max(0, this.lives - 1);
      this.streak = 0;
      this.redFlashAlpha = 1;
      this.spanDipVel = 260;
      this.failCooldown = 1.65;
      const brokenBeam = wave.beams.find((b) => !b.repaired) ?? wave.beams[0];
      if (brokenBeam) {
        brokenBeam.failed = true;
      }
      this.soundMgr?.playWarningHorn();
      this.cameras.main.shake(380, 0.012);
      this.spawnFailureSparks();
      const summary = brokenBeam?.prompt.failureSummary ?? "BEAM FAILED! Unbalanced sentence span.";
      this.bus.emit("beamFailed", summary);
      this.bus.emit("hint", `WARNING! ${summary}`, "error");
      this.emitState();
    }
    advanceWave() {
      if (this.lives <= 0) {
        this.screen = "gameover";
        this.victory = false;
        this.emitState();
        return;
      }
      if (this.waveIdx + 1 >= this.waves.length) {
        this.screen = "gameover";
        this.victory = true;
        this.score += this.lives * 100;
        this.soundMgr?.playShiftComplete();
        this.emitState();
        return;
      }
      this.waveIdx += 1;
      this.activeBeamIdx = 0;
      this.announceWaveHint();
      this.emitState();
    }
    spawnWeldSparks(beamIndex, totalBeams) {
      const spanWidth = this.rightTowerX - this.leftTowerX;
      const frac = totalBeams === 2 ? beamIndex === 0 ? 0.3 : 0.7 : 0.5;
      const cx = this.leftTowerX + spanWidth * frac;
      const cy = this.deckY + 12;
      const palette = [3074186, 10354636, 16777215, 6087142];
      for (let i = 0; i < 36; i++) {
        const angle = -Math.PI + Math.random() * Math.PI * 1.4 - 0.2;
        const speed = 90 + Math.random() * 240;
        this.sparks.push({
          x: cx + (Math.random() - 0.5) * 90,
          y: cy + (Math.random() - 0.5) * 18,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60,
          life: 0.35 + Math.random() * 0.45,
          maxLife: 0.8,
          size: 2.5 + Math.random() * 3.5,
          color: palette[i % palette.length]
        });
      }
    }
    spawnFailureSparks() {
      const cx = (this.leftTowerX + this.rightTowerX) * 0.5;
      const cy = this.deckY + 18;
      const palette = [16732754, 16760381, 16747109];
      for (let i = 0; i < 28; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 70 + Math.random() * 190;
        this.sparks.push({
          x: cx + (Math.random() - 0.5) * 140,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          life: 0.4 + Math.random() * 0.45,
          maxLife: 0.85,
          size: 3 + Math.random() * 3.5,
          color: palette[i % palette.length]
        });
      }
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
    layout(w, h) {
      this.viewW = Math.max(w, 320);
      this.viewH = Math.max(h, 240);
      if (this.bgImage) {
        const scaleX = this.viewW / this.bgImage.width;
        const scaleY = this.viewH / this.bgImage.height;
        const bgScale = Math.max(scaleX, scaleY);
        this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.5).setScale(bgScale);
      }
      this.deckY = Math.round(this.viewH * 0.6);
      this.leftTowerX = Math.round(this.viewW * 0.16);
      this.rightTowerX = Math.round(this.viewW * 0.84);
      const towerTargetH = Math.min(this.viewH * 0.5, 340);
      const towerScale = towerTargetH / 512;
      const towerBottomY = this.deckY + towerTargetH * 0.34;
      this.towerTopY = towerBottomY - towerTargetH * 0.94;
      if (this.leftTower && this.rightTower) {
        this.leftTower.setPosition(this.leftTowerX, towerBottomY).setScale(towerScale);
        this.rightTower.setPosition(this.rightTowerX, towerBottomY).setScale(towerScale);
      }
      const badgeY = Math.max(66, this.towerTopY - 24);
      const fontSize = this.viewH < 480 ? "11px" : "13px";
      if (this.leftLabelText && this.rightLabelText) {
        this.leftLabelText.setFontSize(fontSize).setPosition(this.leftTowerX, badgeY);
        this.rightLabelText.setFontSize(fontSize).setPosition(this.rightTowerX, badgeY);
        this.drawLabelBacking(this.leftLabelBg, this.leftLabelText, 6087142);
        this.drawLabelBacking(this.rightLabelBg, this.rightLabelText, 6087142);
      }
      const truckTargetH = Math.min(this.viewH * 0.16, 108);
      const truckScale = truckTargetH / 256;
      if (this.cargoTruck) this.cargoTruck.setScale(truckScale);
      if (this.heavyTruck) this.heavyTruck.setScale(truckScale * 1.12);
      this.renderFrame();
    }
    drawLabelBacking(gfx, txt, borderColor) {
      gfx.clear();
      const padX = 10;
      const padY = 5;
      const bw = txt.width + padX * 2;
      const bh = txt.height + padY * 2;
      gfx.fillStyle(465206, 0.88);
      gfx.lineStyle(1.5, borderColor, 0.85);
      gfx.fillRoundedRect(txt.x - bw / 2, txt.y - bh / 2, bw, bh, 5);
      gfx.strokeRoundedRect(txt.x - bw / 2, txt.y - bh / 2, bw, bh, 5);
    }
    renderFrame() {
      if (!this.bridgeGfx || !this.fxGfx) return;
      const g = this.bridgeGfx;
      const fx = this.fxGfx;
      g.clear();
      fx.clear();
      const w = this.viewW;
      const deckY = this.deckY;
      const lx = this.leftTowerX;
      const rx = this.rightTowerX;
      const midX = (lx + rx) * 0.5;
      const topY = this.towerTopY;
      const wave = this.getCurrentWave();
      const gauge = this.computeGaugeStatus(wave);
      const cableColor = this.redFlashAlpha > 0.1 ? 16732754 : this.greenWeldGlow > 0.1 ? 3074186 : 8186864;
      g.lineStyle(3.5, cableColor, 0.92);
      g.beginPath();
      g.moveTo(0, deckY);
      g.lineTo(lx, topY + 10);
      g.strokePath();
      g.beginPath();
      g.moveTo(rx, topY + 10);
      g.lineTo(w, deckY);
      g.strokePath();
      const segments = 24;
      const sag = (deckY - topY) * 0.68 + this.spanDip * 0.35;
      g.beginPath();
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const px = lx + (rx - lx) * t;
        const parabola = 4 * t * (1 - t);
        const py = topY + 10 + parabola * sag;
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.strokePath();
      g.lineStyle(1.5, 6087142, 0.45);
      for (let i = 1; i < segments; i += 2) {
        const t = i / segments;
        const px = lx + (rx - lx) * t;
        const parabola = 4 * t * (1 - t);
        const py = topY + 10 + parabola * sag;
        const localDip = parabola * this.spanDip;
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px, deckY + localDip);
        g.strokePath();
      }
      g.fillStyle(1456232, 0.95);
      g.fillRect(0, deckY, lx, 18);
      g.fillRect(rx, deckY, w - rx, 18);
      g.lineStyle(2, 6087142, 0.75);
      g.lineBetween(0, deckY, lx, deckY);
      g.lineBetween(rx, deckY, w, deckY);
      const spanLen = rx - lx;
      const trussH = 32;
      const trussColor = this.redFlashAlpha > 0.1 ? 16732754 : this.greenWeldGlow > 0.08 ? 3074186 : gauge === "safe" ? 3074186 : gauge === "caution" ? 16760381 : 16732754;
      const leftEndY = deckY + this.spanDip * 0.2 - Math.sin(this.spanTilt) * (spanLen * 0.25);
      const rightEndY = deckY + this.spanDip * 0.2 + Math.sin(this.spanTilt) * (spanLen * 0.25);
      g.lineStyle(8, 1787518, 1);
      g.lineBetween(lx, leftEndY + 4, rx, rightEndY + 4);
      g.lineStyle(2.5, trussColor, 0.95);
      g.lineBetween(lx, leftEndY, rx, rightEndY);
      g.lineBetween(lx, leftEndY + trussH, rx, rightEndY + trussH);
      const bays = 12;
      for (let i = 0; i < bays; i++) {
        const t0 = i / bays;
        const t1 = (i + 1) / bays;
        const x0 = lx + spanLen * t0;
        const x1 = lx + spanLen * t1;
        const y0 = leftEndY + (rightEndY - leftEndY) * t0;
        const y1 = leftEndY + (rightEndY - leftEndY) * t1;
        g.lineStyle(2, trussColor, 0.72);
        g.lineBetween(x0, y0, x0, y0 + trussH);
        g.lineBetween(x0, y0, x1, y1 + trussH);
        g.lineBetween(x1, y1, x0, y0 + trussH);
      }
      if (this.greenWeldGlow > 0.02) {
        fx.lineStyle(10, 3074186, this.greenWeldGlow * 0.35);
        fx.lineBetween(lx, leftEndY + 12, rx, rightEndY + 12);
      }
      const fulcrumY = deckY + trussH + 8 + this.spanDip * 0.35;
      g.fillStyle(730189, 0.92);
      g.lineStyle(2, trussColor, 0.9);
      g.fillTriangle(midX, fulcrumY, midX - 18, fulcrumY + 24, midX + 18, fulcrumY + 24);
      g.strokeTriangle(midX, fulcrumY, midX - 18, fulcrumY + 24, midX + 18, fulcrumY + 24);
      if (this.viewH >= 430) {
        const dialY = fulcrumY + 62;
        const r = 24;
        g.fillStyle(465206, 0.88);
        g.fillCircle(midX, dialY, r + 4);
        g.lineStyle(2, 6087142, 0.65);
        g.strokeCircle(midX, dialY, r + 4);
        g.lineStyle(4, 3074186, 0.9);
        g.beginPath();
        g.arc(midX, dialY, r - 3, Math.PI, Math.PI * 1.38);
        g.strokePath();
        g.lineStyle(4, 16760381, 0.9);
        g.beginPath();
        g.arc(midX, dialY, r - 3, Math.PI * 1.38, Math.PI * 1.72);
        g.strokePath();
        g.lineStyle(4, 16732754, 0.95);
        g.beginPath();
        g.arc(midX, dialY, r - 3, Math.PI * 1.72, Math.PI * 2);
        g.strokePath();
        const needleAngle = gauge === "safe" ? Math.PI * 1.18 : gauge === "caution" ? Math.PI * 1.55 : Math.PI * 1.88 + Math.sin(this.timeAcc * 22) * 0.06;
        g.lineStyle(2.5, 16777215, 1);
        g.lineBetween(midX, dialY, midX + Math.cos(needleAngle) * (r - 5), dialY + Math.sin(needleAngle) * (r - 5));
        g.fillStyle(6087142, 1);
        g.fillCircle(midX, dialY, 3.5);
      }
      const progress = this.screen === "playing" && wave ? wave.progress : this.demoTruckProgress;
      const isHeavy = this.screen === "playing" && wave ? wave.isHeavy : false;
      const truckX = -110 + progress * (w + 220);
      let truckDeckY = deckY;
      if (truckX >= lx && truckX <= rx) {
        const tSpan = (truckX - lx) / Math.max(1, rx - lx);
        truckDeckY = leftEndY + (rightEndY - leftEndY) * tSpan;
      }
      const bob = Math.sin(this.timeAcc * (wave?.boosting ? 26 : 14)) * 1.6;
      this.cargoTruck.setVisible(!isHeavy);
      this.heavyTruck.setVisible(isHeavy);
      const activeTruck = isHeavy ? this.heavyTruck : this.cargoTruck;
      activeTruck.setPosition(truckX, truckDeckY + bob);
      activeTruck.setRotation(truckX >= lx && truckX <= rx ? this.spanTilt * 0.65 : 0);
      const headX = truckX + activeTruck.displayWidth * 0.44;
      const headY = truckDeckY - activeTruck.displayHeight * 0.24;
      fx.fillStyle(16774328, 0.16);
      fx.fillTriangle(headX, headY, headX + 95, headY - 22, headX + 95, headY + 18);
      if (isHeavy) {
        const pulse = 0.5 + 0.5 * Math.sin(this.timeAcc * 16);
        const beaconX = truckX + activeTruck.displayWidth * 0.31;
        const beaconY = truckDeckY - activeTruck.displayHeight * 0.84;
        fx.fillStyle(16760381, 0.35 + pulse * 0.5);
        fx.fillCircle(beaconX, beaconY, 8 + pulse * 8);
      }
      for (const p of this.sparks) {
        const alpha = Math.max(0, p.life / p.maxLife);
        fx.fillStyle(p.color, alpha);
        fx.fillCircle(p.x, p.y, p.size * (0.5 + alpha * 0.5));
      }
      if (this.redFlashAlpha > 0.01) {
        fx.fillStyle(16722474, this.redFlashAlpha * 0.22);
        fx.fillRect(0, 0, w, this.viewH);
      }
    }
    emitState() {
      this.bus.emit("stateChanged", this.getSnapshot(), this.getCurrentWave());
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    scene;
    soundMgr;
    // DOM elements
    hudTop = document.getElementById("hud-top");
    hudScore = document.getElementById("hud-score");
    hudIntegrity = document.getElementById("hud-integrity");
    hudGaugePill = document.getElementById("load-gauge-pill");
    hudGaugeText = document.getElementById("hud-gauge-text");
    hudTruck = document.getElementById("hud-truck");
    btnMute = document.getElementById("btn-mute");
    bannerZone = document.getElementById("banner-zone");
    heavyAlertBanner = document.getElementById("heavy-alert-banner");
    hintBanner = document.getElementById("hint-banner");
    beamStage = document.getElementById("beam-stage");
    trayDock = document.getElementById("tray-dock");
    trayTitle = document.getElementById("tray-title");
    trayInstruction = document.getElementById("tray-instruction");
    trayPlates = document.getElementById("tray-plates");
    dragGhost = document.getElementById("drag-ghost");
    titleModal = document.getElementById("title-modal");
    btnStart = document.getElementById("btn-start");
    summaryModal = document.getElementById("summary-modal");
    summaryKicker = document.getElementById("summary-kicker");
    summaryTitle = document.getElementById("summary-title");
    summarySubtitle = document.getElementById("summary-subtitle");
    statScore = document.getElementById("stat-score");
    statFixed = document.getElementById("stat-fixed");
    statAccuracy = document.getElementById("stat-accuracy");
    btnRestart = document.getElementById("btn-restart");
    // Interactive drag / tap-select state
    selectedPlate = null;
    dragging = null;
    lastWaveKey = "";
    lastScreen = "";
    hintTimer = null;
    constructor(scene, soundMgr) {
      this.scene = scene;
      this.soundMgr = soundMgr;
      this.bindEvents();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.scene.startNewGame();
      });
      this.btnRestart.addEventListener("click", () => {
        this.scene.startNewGame();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.soundMgr.toggleMute();
        this.btnMute.textContent = muted ? "MUTED" : "AUDIO ON";
      });
      window.addEventListener("pointermove", (e) => this.onPointerMove(e));
      window.addEventListener("pointerup", (e) => this.onPointerUp(e));
      window.addEventListener("pointercancel", (e) => this.onPointerUp(e));
      this.scene.bus.on("stateChanged", (snapshot, wave) => {
        this.renderState(snapshot, wave);
      });
      this.scene.bus.on("hint", (message, tone) => {
        this.showHint(message, tone);
      });
      this.scene.bus.on("beamFailed", () => {
        this.shakeBeams();
      });
    }
    showHint(message, tone) {
      this.hintBanner.textContent = message;
      this.hintBanner.classList.remove("hidden");
      if (tone === "success") {
        this.hintBanner.style.borderColor = "#2ee88a";
        this.hintBanner.style.color = "#d9ffec";
      } else if (tone === "error") {
        this.hintBanner.style.borderColor = "#ff5252";
        this.hintBanner.style.color = "#ffd6d6";
      } else {
        this.hintBanner.style.borderColor = "#5ce1e6";
        this.hintBanner.style.color = "#e6fbff";
      }
      if (this.hintTimer !== null) {
        window.clearTimeout(this.hintTimer);
      }
      this.hintTimer = window.setTimeout(() => {
        this.hintBanner.classList.add("hidden");
        this.hintTimer = null;
      }, 4500);
    }
    shakeBeams() {
      const cards = this.beamStage.querySelectorAll(".beam-card");
      cards.forEach((c) => {
        c.classList.remove("shake");
        void c.offsetWidth;
        c.classList.add("shake");
      });
    }
    renderState(snap, wave) {
      this.btnMute.textContent = this.soundMgr.isMuted() ? "MUTED" : "AUDIO ON";
      if (snap.screen !== this.lastScreen) {
        this.lastScreen = snap.screen;
        this.selectedPlate = null;
        this.cancelDrag();
        const isTitle = snap.screen === "title";
        const isPlaying = snap.screen === "playing";
        const isOver = snap.screen === "gameover";
        this.titleModal.classList.toggle("hidden", !isTitle);
        this.summaryModal.classList.toggle("hidden", !isOver);
        this.hudTop.classList.toggle("hidden", !isPlaying);
        this.bannerZone.classList.toggle("hidden", !isPlaying);
        this.beamStage.classList.toggle("hidden", !isPlaying);
        this.trayDock.classList.toggle("hidden", !isPlaying);
        if (isOver) {
          this.renderSummary(snap);
        }
      }
      if (snap.screen !== "playing" || !wave) return;
      this.hudScore.textContent = String(snap.score);
      this.hudTruck.textContent = `${snap.wave}/${snap.totalWaves}`;
      this.hudIntegrity.innerHTML = "";
      for (let i = 0; i < snap.maxLives; i++) {
        const bolt = document.createElement("span");
        bolt.className = i < snap.lives ? "bolt-icon" : "bolt-icon lost";
        this.hudIntegrity.appendChild(bolt);
      }
      this.hudGaugePill.className = `hud-pill ${snap.gauge}`;
      if (snap.gauge === "safe") {
        this.hudGaugeText.textContent = "LOAD: BALANCED";
      } else if (snap.gauge === "caution") {
        this.hudGaugeText.textContent = "LOAD: UNBALANCED";
      } else {
        this.hudGaugeText.textContent = "LOAD: CRITICAL!";
      }
      const allRepaired = wave.beams.every((b) => b.repaired);
      this.heavyAlertBanner.classList.toggle("hidden", !(wave.isHeavy && !allRepaired));
      const waveKey = `${wave.waveNumber}-${snap.player.activeBeamIndex}-${wave.beams.map((b) => `${b.repaired ? 1 : 0}${b.approved ? 1 : 0}${b.failed ? 1 : 0}`).join("_")}`;
      if (waveKey !== this.lastWaveKey) {
        this.lastWaveKey = waveKey;
        this.selectedPlate = null;
        this.renderBeams(wave, snap.player.activeBeamIndex);
        this.renderTray(wave, snap.player.activeBeamIndex);
      }
    }
    renderBeams(wave, activeIdx) {
      this.beamStage.innerHTML = "";
      this.beamStage.classList.toggle("dual-beams", wave.beams.length > 1);
      wave.beams.forEach((beam, idx) => {
        const card = document.createElement("div");
        card.className = "beam-card";
        card.dataset.beamIndex = String(idx);
        if (beam.repaired) {
          card.classList.add("state-complete");
        } else if (beam.prompt.kind === "fragment_subject") {
          card.classList.add("state-fragment-subject");
        } else if (beam.prompt.kind === "fragment_predicate") {
          card.classList.add("state-fragment-predicate");
        } else if (beam.prompt.kind === "runon") {
          card.classList.add("state-runon");
        }
        if (wave.beams.length > 1 && idx === activeIdx && !beam.repaired) {
          card.classList.add("active-target");
        }
        card.addEventListener("click", () => {
          if (wave.beams.length > 1 && !beam.repaired && idx !== activeIdx) {
            this.soundMgr.playUiClick();
            this.scene.setActiveBeamIndex(idx);
          }
        });
        const header = document.createElement("div");
        header.className = "beam-header";
        const tag = document.createElement("span");
        tag.className = "beam-tag";
        tag.textContent = wave.beams.length > 1 ? `SPAN ${idx === 0 ? "A" : "B"}` : "INSPECTION BEAM";
        const status = document.createElement("span");
        status.className = "beam-status";
        if (beam.repaired) {
          status.classList.add("ok");
          status.textContent = beam.prompt.kind === "complete" ? "COMPLETE SENTENCE" : "WELDED & BALANCED";
        } else if (beam.prompt.kind === "runon") {
          status.classList.add("err");
          status.textContent = "RUN-ON OVERLOAD";
        } else if (beam.prompt.kind === "fragment_subject") {
          status.classList.add("warn");
          status.textContent = "FRAGMENT: NO SUBJECT";
        } else {
          status.classList.add("warn");
          status.textContent = "FRAGMENT: NO PREDICATE";
        }
        header.appendChild(tag);
        header.appendChild(status);
        card.appendChild(header);
        const row = document.createElement("div");
        row.className = "beam-sentence-row";
        this.populateSentenceRow(row, beam, idx);
        card.appendChild(row);
        if (beam.prompt.kind === "complete" && !beam.approved && !wave.failed) {
          const approveBtn = document.createElement("button");
          approveBtn.type = "button";
          approveBtn.className = "approve-btn";
          approveBtn.textContent = "\u2713 BALANCED \u2014 CLEAR FOR EXPRESS CROSSING (+50)";
          approveBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            this.scene.approveCompleteBeam(idx);
          });
          card.appendChild(approveBtn);
        }
        this.beamStage.appendChild(card);
      });
    }
    populateSentenceRow(row, beam, beamIdx) {
      const p = beam.prompt;
      if (p.kind === "complete") {
        row.appendChild(this.makeChunk(p.leftText, "subject-chunk repaired-chunk"));
        row.appendChild(this.makeChunk(p.rightText, "predicate-chunk repaired-chunk"));
        return;
      }
      if (p.kind === "fragment_subject") {
        if (beam.repaired && beam.appliedText) {
          row.appendChild(this.makeChunk(beam.appliedText, "subject-chunk repaired-chunk"));
        } else {
          const slot = document.createElement("button");
          slot.type = "button";
          slot.className = "drop-slot";
          slot.dataset.dropBeam = String(beamIdx);
          slot.textContent = "? DROP SUBJECT";
          slot.addEventListener("click", (e) => {
            e.stopPropagation();
            this.handleSlotTap(beamIdx);
          });
          row.appendChild(slot);
        }
        row.appendChild(this.makeChunk(p.rightText, "predicate-chunk"));
        return;
      }
      if (p.kind === "fragment_predicate") {
        row.appendChild(this.makeChunk(p.leftText, "subject-chunk"));
        if (beam.repaired && beam.appliedText) {
          row.appendChild(this.makeChunk(beam.appliedText, "predicate-chunk repaired-chunk"));
        } else {
          const slot = document.createElement("button");
          slot.type = "button";
          slot.className = "drop-slot";
          slot.dataset.dropBeam = String(beamIdx);
          slot.textContent = "? DROP PREDICATE";
          slot.addEventListener("click", (e) => {
            e.stopPropagation();
            this.handleSlotTap(beamIdx);
          });
          row.appendChild(slot);
        }
        return;
      }
      row.appendChild(this.makeChunk(p.leftText, "subject-chunk"));
      if (beam.repaired && beam.appliedText) {
        const badge = document.createElement("span");
        badge.className = "split-badge-fixed";
        badge.textContent = beam.appliedText;
        row.appendChild(badge);
        const secondText = beam.appliedText === "." ? p.rightText.charAt(0).toUpperCase() + p.rightText.slice(1) : p.rightText;
        row.appendChild(this.makeChunk(secondText, "predicate-chunk repaired-chunk"));
      } else {
        const seam = document.createElement("button");
        seam.type = "button";
        seam.className = "split-seam";
        seam.dataset.dropBeam = String(beamIdx);
        seam.textContent = "\u26A1 SPLIT";
        seam.title = "Click to split with a Period (.) or drag a conjunction here";
        seam.addEventListener("click", (e) => {
          e.stopPropagation();
          this.handleRunOnSeamTap(beamIdx);
        });
        row.appendChild(seam);
        row.appendChild(this.makeChunk(p.rightText, "predicate-chunk"));
      }
    }
    makeChunk(text, extraClass) {
      const span = document.createElement("span");
      span.className = `clause-chunk ${extraClass}`;
      span.textContent = text;
      return span;
    }
    renderTray(wave, activeIdx) {
      this.trayPlates.innerHTML = "";
      const beam = wave.beams[activeIdx] ?? wave.beams[0];
      const allRepaired = wave.beams.every((b) => b.repaired);
      if (allRepaired || !beam || beam.repaired) {
        this.trayTitle.textContent = "SPAN STATUS: READY";
        this.trayInstruction.textContent = "All girders locked & balanced";
        const msg = document.createElement("div");
        msg.className = "tray-complete-msg";
        msg.textContent = "\u2713 GREEN LIGHT \u2014 CARGO TRUCK CROSSING SAFELY";
        this.trayPlates.appendChild(msg);
        return;
      }
      const isCoarse = window.matchMedia("(pointer: coarse)").matches;
      const spanPrefix = wave.beams.length > 1 ? `SPAN ${activeIdx === 0 ? "A" : "B"} \xB7 ` : "";
      if (beam.prompt.kind === "runon") {
        this.trayTitle.textContent = `${spanPrefix}SPLIT TOOLS (RUN-ON)`;
        this.trayInstruction.textContent = isCoarse ? "Drag onto \u26A1 SPLIT or tap a tool to split" : "Drag onto \u26A1 SPLIT, or click a tool / \u26A1 SPLIT directly";
      } else if (beam.prompt.kind === "fragment_subject") {
        this.trayTitle.textContent = `${spanPrefix}REPAIR PLATES \u2014 NEED SUBJECT`;
        this.trayInstruction.textContent = isCoarse ? "Drag a plate onto the slot (or tap to place)" : "Drag a Subject plate onto the slot (or click to place)";
      } else {
        this.trayTitle.textContent = `${spanPrefix}REPAIR PLATES \u2014 NEED PREDICATE`;
        this.trayInstruction.textContent = isCoarse ? "Drag a plate onto the slot (or tap to place)" : "Drag a Predicate plate onto the slot (or click to place)";
      }
      beam.prompt.plates.forEach((plate, pIdx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "tray-plate";
        if (plate.role === "split") {
          btn.classList.add("split-tool");
        }
        const main = document.createElement("span");
        main.textContent = plate.text === "." ? ".  (Period)" : plate.text;
        btn.appendChild(main);
        const sub = document.createElement("span");
        sub.className = "plate-sub";
        if (plate.role === "split") {
          sub.textContent = plate.text === "." ? "End & Start New" : "Join Clauses";
        } else {
          sub.textContent = `Key ${pIdx + 1} \xB7 Drag or Tap`;
        }
        btn.appendChild(sub);
        btn.addEventListener("pointerdown", (e) => {
          if (e.button !== 0 && e.pointerType === "mouse") return;
          e.preventDefault();
          this.soundMgr.unlockAndStartBgm();
          this.dragging = {
            beamIndex: activeIdx,
            plate,
            pointerId: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            moved: false
          };
        });
        this.trayPlates.appendChild(btn);
      });
    }
    onPointerMove(e) {
      if (!this.dragging || e.pointerId !== this.dragging.pointerId) return;
      const dx = e.clientX - this.dragging.startX;
      const dy = e.clientY - this.dragging.startY;
      if (!this.dragging.moved && Math.hypot(dx, dy) > 8) {
        this.dragging.moved = true;
        this.dragGhost.textContent = this.dragging.plate.text === "." ? ". (Period)" : this.dragging.plate.text;
        this.dragGhost.classList.remove("hidden");
      }
      if (this.dragging.moved) {
        this.dragGhost.style.left = `${e.clientX}px`;
        this.dragGhost.style.top = `${e.clientY}px`;
        this.highlightDropTarget(e.clientX, e.clientY);
      }
    }
    onPointerUp(e) {
      if (!this.dragging || e.pointerId !== this.dragging.pointerId) return;
      const drag = this.dragging;
      this.dragging = null;
      this.dragGhost.classList.add("hidden");
      this.clearDropHighlights();
      if (drag.moved) {
        const targetBeamIdx = this.findDropTargetBeam(e.clientX, e.clientY);
        if (targetBeamIdx !== null) {
          const ok = this.scene.applyPlateToBeam(targetBeamIdx, drag.plate);
          if (!ok) this.shakeBeams();
        }
      } else {
        const ok = this.scene.applyPlateToBeam(drag.beamIndex, drag.plate);
        if (!ok) this.shakeBeams();
      }
    }
    handleSlotTap(beamIdx) {
      if (this.selectedPlate) {
        const ok = this.scene.applyPlateToBeam(beamIdx, this.selectedPlate.plate);
        if (!ok) this.shakeBeams();
        this.selectedPlate = null;
        return;
      }
      this.scene.setActiveBeamIndex(beamIdx);
      this.soundMgr.playUiClick();
    }
    handleRunOnSeamTap(beamIdx) {
      const wave = this.scene.getCurrentWave();
      if (!wave) return;
      const beam = wave.beams[beamIdx];
      if (!beam || beam.repaired) return;
      const plate = this.selectedPlate?.plate ?? beam.prompt.plates.find((p) => p.text === ".") ?? beam.prompt.plates.find((p) => p.isCorrect);
      if (plate) {
        const ok = this.scene.applyPlateToBeam(beamIdx, plate);
        if (!ok) this.shakeBeams();
      }
      this.selectedPlate = null;
    }
    findDropTargetBeam(x, y) {
      const targets = this.beamStage.querySelectorAll("[data-drop-beam], .beam-card");
      for (const el of targets) {
        if (!el.dataset.dropBeam) continue;
        const r = el.getBoundingClientRect();
        const pad = 28;
        if (x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad) {
          return Number(el.dataset.dropBeam);
        }
      }
      for (const el of targets) {
        if (!el.dataset.beamIndex) continue;
        const r = el.getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
          return Number(el.dataset.beamIndex);
        }
      }
      return null;
    }
    highlightDropTarget(x, y) {
      this.clearDropHighlights();
      const beamIdx = this.findDropTargetBeam(x, y);
      if (beamIdx === null) return;
      const slot = this.beamStage.querySelector(`[data-drop-beam="${beamIdx}"]`);
      if (slot) slot.classList.add("drag-over");
    }
    clearDropHighlights() {
      this.beamStage.querySelectorAll(".drag-over").forEach((el) => el.classList.remove("drag-over"));
    }
    cancelDrag() {
      this.dragging = null;
      this.dragGhost.classList.add("hidden");
      this.clearDropHighlights();
    }
    renderSummary(snap) {
      const acc = snap.attempts > 0 ? Math.round(snap.correctActions / snap.attempts * 100) : 100;
      this.statScore.textContent = String(snap.score);
      this.statFixed.textContent = String(snap.beamsFixed);
      this.statAccuracy.textContent = `${acc}%`;
      if (snap.victory) {
        const rank = acc >= 90 && snap.lives === snap.maxLives ? "MASTER ENGINEER (S-RANK)" : acc >= 75 ? "SENIOR INSPECTOR (A-RANK)" : "CERTIFIED INSPECTOR (B-RANK)";
        this.summaryKicker.textContent = `SHIFT COMPLETE // ${rank}`;
        this.summaryTitle.textContent = "BRIDGE CERTIFIED SAFE!";
        this.summarySubtitle.textContent = "Every cargo truck and oversized load crossed the canyon safely.";
      } else {
        this.summaryKicker.textContent = "STRUCTURAL CLOSURE";
        this.summaryTitle.textContent = "BRIDGE INTEGRITY LOST";
        this.summarySubtitle.textContent = "Watch for missing Subjects, missing Predicates, and Run-On overloads!";
      }
    }
    /** Keyboard quick-apply (keys 1-3) and Space/Enter convenience */
    handleKeyDown(e) {
      const snap = this.scene.getSnapshot();
      if (snap.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.scene.startNewGame();
        return;
      }
      if (snap.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.scene.startNewGame();
        return;
      }
      if (e.key.toLowerCase() === "m") {
        const muted = this.soundMgr.toggleMute();
        this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
        return;
      }
      if (snap.screen !== "playing") return;
      const wave = this.scene.getCurrentWave();
      if (!wave) return;
      const activeIdx = this.scene.getActiveBeamIndex();
      const beam = wave.beams[activeIdx];
      if (!beam) return;
      if (beam.prompt.kind === "complete" && !beam.approved && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        this.scene.approveCompleteBeam(activeIdx);
        return;
      }
      const num = Number(e.key);
      if (num >= 1 && num <= beam.prompt.plates.length && !beam.repaired) {
        e.preventDefault();
        const plate = beam.prompt.plates[num - 1];
        const ok = this.scene.applyPlateToBeam(activeIdx, plate);
        if (!ok) this.shakeBeams();
      }
    }
  };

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

  // src/audio/soundManager.ts
  var SoundManager = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.72,
        muteStorageKey: "syntax_span_inspector_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/bgm_blueprint.mp3",
          weld: "assets/audio/weld_spark.wav",
          horn: "assets/audio/warning_horn.wav",
          heavy: "assets/audio/heavy_alert.wav",
          pass: "assets/audio/truck_pass.wav",
          click: "assets/audio/ui_click.wav",
          error: "assets/audio/error_buzz.wav",
          complete: "assets/audio/shift_complete.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    playWeldSpark() {
      this.audio.playSfx("weld", { volume: 0.8, jitter: 0.04 });
    }
    playWarningHorn() {
      this.audio.playSfx("horn", { volume: 0.9, minGapMs: 300 });
    }
    playHeavyAlert() {
      this.audio.playSfx("heavy", { volume: 0.75, minGapMs: 400 });
    }
    playTruckPass() {
      this.audio.playSfx("pass", { volume: 0.65, jitter: 0.03 });
    }
    playUiClick() {
      this.audio.playSfx("click", { volume: 0.55, jitter: 0.05 });
    }
    playErrorBuzz() {
      this.audio.playSfx("error", { volume: 0.65 });
    }
    playShiftComplete() {
      this.audio.playSfx("complete", { volume: 0.8 });
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const soundMgr = new SoundManager();
    void soundMgr.preload();
    const bridgeScene = new BridgeScene();
    bridgeScene.attachSound(soundMgr);
    const hud = new HudController(bridgeScene, soundMgr);
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#071936",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [bridgeScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    const unlockOnce = () => {
      soundMgr.unlockAndStartBgm();
    };
    window.addEventListener("pointerdown", unlockOnce, { once: true });
    window.addEventListener("keydown", (e) => {
      unlockOnce();
      hud.handleKeyDown(e);
    });
    window.game = {
      get state() {
        return bridgeScene.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          bridgeScene.stepSimulation(dt);
        }
      },
      pause() {
        bridgeScene.setPaused(true);
      },
      resume() {
        bridgeScene.setPaused(false);
      },
      startGame() {
        bridgeScene.startNewGame();
      },
      restart() {
        bridgeScene.startNewGame();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW9wc1ZVeS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvZ2FtZS9CcmlkZ2VTY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9kYXRhL3NlbnRlbmNlcy50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL3NvdW5kTWFuYWdlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQnJpZGdlU2NlbmUgfSBmcm9tICcuL2dhbWUvQnJpZGdlU2NlbmUnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4vdWkvSHVkQ29udHJvbGxlcic7XG5pbXBvcnQgeyBTb3VuZE1hbmFnZXIgfSBmcm9tICcuL2F1ZGlvL3NvdW5kTWFuYWdlcic7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGJ1bmRsZWQgT0ZMIGZvbnRzIGJlZm9yZSByZW5kZXJpbmcgY2FudmFzL0hVRCB0ZXh0XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250cyBBUEkgaXMgdW5hdmFpbGFibGVcbiAgfVxuXG4gIGNvbnN0IHNvdW5kTWdyID0gbmV3IFNvdW5kTWFuYWdlcigpO1xuICB2b2lkIHNvdW5kTWdyLnByZWxvYWQoKTtcblxuICBjb25zdCBicmlkZ2VTY2VuZSA9IG5ldyBCcmlkZ2VTY2VuZSgpO1xuICBicmlkZ2VTY2VuZS5hdHRhY2hTb3VuZChzb3VuZE1ncik7XG5cbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoYnJpZGdlU2NlbmUsIHNvdW5kTWdyKTtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzA3MTkzNicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW2JyaWRnZVNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gV2ViR0wgY29udGV4dCBsb3NzIHJlc2lsaWVuY2VcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIFVubG9jayBhdWRpbyBvbiBmaXJzdCBwb2ludGVyIG9yIGtleWJvYXJkIGludGVyYWN0aW9uIGFueXdoZXJlXG4gIGNvbnN0IHVubG9ja09uY2UgPSAoKSA9PiB7XG4gICAgc291bmRNZ3IudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgfTtcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgdW5sb2NrT25jZSwgeyBvbmNlOiB0cnVlIH0pO1xuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgdW5sb2NrT25jZSgpO1xuICAgIGh1ZC5oYW5kbGVLZXlEb3duKGUpO1xuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIHBsYXl0ZXN0aW5nICYgZGVidWdnaW5nXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBicmlkZ2VTY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBicmlkZ2VTY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGJyaWRnZVNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGJyaWRnZVNjZW5lLnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBicmlkZ2VTY2VuZS5zdGFydE5ld0dhbWUoKTtcbiAgICB9LFxuICAgIHJlc3RhcnQoKSB7XG4gICAgICBicmlkZ2VTY2VuZS5zdGFydE5ld0dhbWUoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHsgZ2VuZXJhdGVTaGlmdFdhdmVzLCBUT1RBTF9XQVZFUyB9IGZyb20gJy4uL2RhdGEvc2VudGVuY2VzJztcbmltcG9ydCB0eXBlIHtcbiAgQWN0aXZlQmVhbSxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIEdhdWdlU3RhdHVzLFxuICBSZXBhaXJQbGF0ZSxcbiAgVHJ1Y2tXYXZlLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgdHlwZSB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvL3NvdW5kTWFuYWdlcic7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NlbmVFdmVudHMge1xuICBzdGF0ZUNoYW5nZWQ6IFtzbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QsIHdhdmU6IFRydWNrV2F2ZSB8IG51bGxdO1xuICBoaW50OiBbbWVzc2FnZTogc3RyaW5nLCB0b25lOiAnaW5mbycgfCAnc3VjY2VzcycgfCAnZXJyb3InXTtcbiAgYmVhbVJlcGFpcmVkOiBbYmVhbUluZGV4OiBudW1iZXIsIGlzQWxsUmVwYWlyZWQ6IGJvb2xlYW5dO1xuICBiZWFtRmFpbGVkOiBbc3VtbWFyeTogc3RyaW5nXTtcbn1cblxuaW50ZXJmYWNlIFNwYXJrUGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuY29uc3QgTUFYX0xJVkVTID0gMztcbi8qKiBUcnVjayBwcm9ncmVzcyB3aGVyZSBmcm9udCB3aGVlbHMgcmVhY2ggdGhlIGluc3BlY3Rpb24gc3BhbiAqL1xuY29uc3QgU1BBTl9DSEVDS19QUk9HUkVTUyA9IDAuNDg7XG4vKiogVHJ1Y2sgcHJvZ3Jlc3Mgd2hlcmUgaXQgZXhpdHMgb2ZmIHRoZSByaWdodCBjbGlmZiAqL1xuY29uc3QgRVhJVF9QUk9HUkVTUyA9IDEuMDg7XG5cbmV4cG9ydCBjbGFzcyBCcmlkZ2VTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyByZWFkb25seSBidXMgPSBuZXcgRXZlbnRFbWl0dGVyPFNjZW5lRXZlbnRzPigpO1xuXG4gIHByaXZhdGUgc291bmRNZ3IhOiBTb3VuZE1hbmFnZXI7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgd2F2ZXM6IFRydWNrV2F2ZVtdID0gW107XG4gIHByaXZhdGUgd2F2ZUlkeCA9IDA7XG4gIHByaXZhdGUgYWN0aXZlQmVhbUlkeCA9IDA7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gTUFYX0xJVkVTO1xuICBwcml2YXRlIGJlYW1zRml4ZWQgPSAwO1xuICBwcml2YXRlIGF0dGVtcHRzID0gMDtcbiAgcHJpdmF0ZSBjb3JyZWN0QWN0aW9ucyA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSB2aWN0b3J5ID0gZmFsc2U7XG5cbiAgLy8gVmlzdWFsIGFuaW1hdGlvbiBzdGF0ZVxuICBwcml2YXRlIHRpbWVBY2MgPSAwO1xuICBwcml2YXRlIHNwYW5EaXAgPSAwO1xuICBwcml2YXRlIHNwYW5EaXBWZWwgPSAwO1xuICBwcml2YXRlIHNwYW5UaWx0ID0gMDtcbiAgcHJpdmF0ZSB0YXJnZXRUaWx0ID0gMDtcbiAgcHJpdmF0ZSByZWRGbGFzaEFscGhhID0gMDtcbiAgcHJpdmF0ZSBncmVlbldlbGRHbG93ID0gMDtcbiAgcHJpdmF0ZSBmYWlsQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIGRlbW9UcnVja1Byb2dyZXNzID0gMC4xNTtcbiAgcHJpdmF0ZSBzcGFya3M6IFNwYXJrUGFydGljbGVbXSA9IFtdO1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGVmdFRvd2VyITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJpZ2h0VG93ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYnJpZGdlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNhcmdvVHJ1Y2shOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgaGVhdnlUcnVjayE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsZWZ0TGFiZWxCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByaWdodExhYmVsQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGVmdExhYmVsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJpZ2h0TGFiZWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gTGF5b3V0IGdlb21ldHJ5IChyZWNvbXB1dGVkIG9uIHJlc2l6ZSlcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgZGVja1kgPSA0MjA7XG4gIHByaXZhdGUgbGVmdFRvd2VyWCA9IDI0MDtcbiAgcHJpdmF0ZSByaWdodFRvd2VyWCA9IDEwNDA7XG4gIHByaXZhdGUgdG93ZXJUb3BZID0gMTcwO1xuXG4gIHByaXZhdGUgYm91bmRPblJlc2l6ZT86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0JyaWRnZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhdHRhY2hTb3VuZChzb3VuZE1ncjogU291bmRNYW5hZ2VyKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZE1nciA9IHNvdW5kTWdyO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nhbnlvbl9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvY2FueW9uX2JsdWVwcmludC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JyaWRnZV90b3dlcicsICdhc3NldHMvc3ByaXRlcy9icmlkZ2VfdG93ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXJnb190cnVjaycsICdhc3NldHMvc3ByaXRlcy9jYXJnb190cnVjay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hlYXZ5X3RydWNrJywgJ2Fzc2V0cy9zcHJpdGVzL2hlYXZ5X3RydWNrLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMucmVzZXRJbnRlcm5hbFN0YXRlKCd0aXRsZScpO1xuXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Nhbnlvbl9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBCcmlkZ2UgZ3JhcGhpY3MgKGNhYmxlcywgdHJ1c3NlcywgZnVsY3J1bSwgcm9hZCBkZWNrLCBhbmFsb2cgbG9hZCBnYXVnZSlcbiAgICB0aGlzLmJyaWRnZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG5cbiAgICAvLyBMZWZ0ICYgUmlnaHQgU3VzcGVuc2lvbiBUb3dlcnNcbiAgICB0aGlzLmxlZnRUb3dlciA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdicmlkZ2VfdG93ZXInKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCgzKTtcbiAgICB0aGlzLnJpZ2h0VG93ZXIgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYnJpZGdlX3Rvd2VyJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMyk7XG5cbiAgICAvLyBUb3dlciBiYWRnZXMgKFNVQkpFQ1Qgb24gbGVmdCwgUFJFRElDQVRFIG9uIHJpZ2h0KVxuICAgIHRoaXMubGVmdExhYmVsQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuICAgIHRoaXMucmlnaHRMYWJlbEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcblxuICAgIGNvbnN0IGJhZGdlU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2U4ZmJmZicsXG4gICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgfTtcbiAgICB0aGlzLmxlZnRMYWJlbFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTVUJKRUNUIFRPV0VSXFxuKFdITyAvIFdIQVQpJywgYmFkZ2VTdHlsZSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5yaWdodExhYmVsVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1BSRURJQ0FURSBUT1dFUlxcbihBQ1RJT04gLyBTVEFURSknLCBiYWRnZVN0eWxlKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg1KTtcblxuICAgIC8vIFRydWNrcyAob3JpZ2luIGJvdHRvbS1jZW50ZXIgc28gdGlyZXMgcmVzdCBjbGVhbmx5IG9uIHRoZSBicmlkZ2Ugcm9hZCBkZWNrKVxuICAgIHRoaXMuY2FyZ29UcnVjayA9IHRoaXMuYWRkLmltYWdlKC0zMDAsIDAsICdjYXJnb190cnVjaycpLnNldE9yaWdpbigwLjUsIDAuOTYpLnNldERlcHRoKDYpO1xuICAgIHRoaXMuaGVhdnlUcnVjayA9IHRoaXMuYWRkLmltYWdlKC0zMDAsIDAsICdoZWF2eV90cnVjaycpLnNldE9yaWdpbigwLjUsIDAuOTYpLnNldERlcHRoKDYpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gUGFydGljbGVzIC8gV2VsZCBTcGFya3MgLyBIZWFkbGlnaHRzIC8gUmVkIFdhcm5pbmcgRmxhc2hcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIHRoaXMuYm91bmRPblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmJvdW5kT25SZXNpemUpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5ib3VuZE9uUmVzaXplKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmJvdW5kT25SZXNpemUpO1xuICAgICAgICB0aGlzLmJvdW5kT25SZXNpemUgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNldEludGVybmFsU3RhdGUodGFyZ2V0U2NyZWVuOiBHYW1lU2NyZWVuKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSB0YXJnZXRTY3JlZW47XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLndhdmVzID0gZ2VuZXJhdGVTaGlmdFdhdmVzKCk7XG4gICAgdGhpcy53YXZlSWR4ID0gMDtcbiAgICB0aGlzLmFjdGl2ZUJlYW1JZHggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSBNQVhfTElWRVM7XG4gICAgdGhpcy5iZWFtc0ZpeGVkID0gMDtcbiAgICB0aGlzLmF0dGVtcHRzID0gMDtcbiAgICB0aGlzLmNvcnJlY3RBY3Rpb25zID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy52aWN0b3J5ID0gZmFsc2U7XG4gICAgdGhpcy5zcGFuRGlwID0gMDtcbiAgICB0aGlzLnNwYW5EaXBWZWwgPSAwO1xuICAgIHRoaXMuc3BhblRpbHQgPSAwO1xuICAgIHRoaXMudGFyZ2V0VGlsdCA9IDA7XG4gICAgdGhpcy5yZWRGbGFzaEFscGhhID0gMDtcbiAgICB0aGlzLmdyZWVuV2VsZEdsb3cgPSAwO1xuICAgIHRoaXMuZmFpbENvb2xkb3duID0gMDtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kTWdyPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc291bmRNZ3I/LnBsYXlVaUNsaWNrKCk7XG4gICAgdGhpcy5yZXNldEludGVybmFsU3RhdGUoJ3BsYXlpbmcnKTtcbiAgICB0aGlzLmFubm91bmNlV2F2ZUhpbnQoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNldFBhdXNlZChwOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBwO1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRXYXZlKCk6IFRydWNrV2F2ZSB8IG51bGwge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4gdGhpcy53YXZlc1t0aGlzLndhdmVJZHhdID8/IG51bGw7XG4gIH1cblxuICBwdWJsaWMgc2V0QWN0aXZlQmVhbUluZGV4KGlkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgd2F2ZSA9IHRoaXMuZ2V0Q3VycmVudFdhdmUoKTtcbiAgICBpZiAoIXdhdmUpIHJldHVybjtcbiAgICBpZiAoaWR4ID49IDAgJiYgaWR4IDwgd2F2ZS5iZWFtcy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuYWN0aXZlQmVhbUlkeCA9IGlkeDtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldEFjdGl2ZUJlYW1JbmRleCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmFjdGl2ZUJlYW1JZHg7XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHdhdmUgPSB0aGlzLmdldEN1cnJlbnRXYXZlKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgbWF4TGl2ZXM6IE1BWF9MSVZFUyxcbiAgICAgIHdhdmU6IE1hdGgubWluKHRoaXMud2F2ZUlkeCArIDEsIFRPVEFMX1dBVkVTKSxcbiAgICAgIHRvdGFsV2F2ZXM6IFRPVEFMX1dBVkVTLFxuICAgICAgaXNIZWF2eVdhdmU6IHdhdmU/LmlzSGVhdnkgPz8gZmFsc2UsXG4gICAgICBnYXVnZTogdGhpcy5jb21wdXRlR2F1Z2VTdGF0dXMod2F2ZSksXG4gICAgICBiZWFtc0ZpeGVkOiB0aGlzLmJlYW1zRml4ZWQsXG4gICAgICBhdHRlbXB0czogdGhpcy5hdHRlbXB0cyxcbiAgICAgIGNvcnJlY3RBY3Rpb25zOiB0aGlzLmNvcnJlY3RBY3Rpb25zLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIHZpY3Rvcnk6IHRoaXMudmljdG9yeSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBhY3RpdmVCZWFtSW5kZXg6IHRoaXMuYWN0aXZlQmVhbUlkeCxcbiAgICAgICAgdHJ1Y2tQcm9ncmVzczogd2F2ZSA/IE51bWJlcih3YXZlLnByb2dyZXNzLnRvRml4ZWQoMykpIDogMCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUdhdWdlU3RhdHVzKHdhdmU6IFRydWNrV2F2ZSB8IG51bGwpOiBHYXVnZVN0YXR1cyB7XG4gICAgaWYgKCF3YXZlKSByZXR1cm4gJ3NhZmUnO1xuICAgIGlmICh0aGlzLnJlZEZsYXNoQWxwaGEgPiAwLjA1IHx8IHdhdmUuZmFpbGVkKSByZXR1cm4gJ2Rhbmdlcic7XG4gICAgY29uc3QgYWxsUmVwYWlyZWQgPSB3YXZlLmJlYW1zLmV2ZXJ5KChiKSA9PiBiLnJlcGFpcmVkKTtcbiAgICBpZiAoYWxsUmVwYWlyZWQpIHJldHVybiAnc2FmZSc7XG4gICAgY29uc3QgaGFzUnVuT24gPSB3YXZlLmJlYW1zLnNvbWUoKGIpID0+ICFiLnJlcGFpcmVkICYmIGIucHJvbXB0LmtpbmQgPT09ICdydW5vbicpO1xuICAgIGlmIChoYXNSdW5PbiB8fCB3YXZlLnByb2dyZXNzID4gMC4zNCkgcmV0dXJuICdkYW5nZXInO1xuICAgIHJldHVybiAnY2F1dGlvbic7XG4gIH1cblxuICBwcml2YXRlIGFubm91bmNlV2F2ZUhpbnQoKTogdm9pZCB7XG4gICAgY29uc3Qgd2F2ZSA9IHRoaXMuZ2V0Q3VycmVudFdhdmUoKTtcbiAgICBpZiAoIXdhdmUpIHJldHVybjtcblxuICAgIGlmICh3YXZlLmlzSGVhdnkpIHtcbiAgICAgIHRoaXMuc291bmRNZ3I/LnBsYXlIZWF2eUFsZXJ0KCk7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdoaW50JywgJ09WRVJTSVpFRCBMT0FEISBSZXBhaXIgQk9USCBiZWFtcyBiZWZvcmUgdGhlIGhlYXZ5IHRydWNrIGFycml2ZXMhJywgJ2Vycm9yJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgZmlyc3QgPSB3YXZlLmJlYW1zWzBdO1xuICAgIGlmIChmaXJzdC5wcm9tcHQua2luZCA9PT0gJ2ZyYWdtZW50X3N1YmplY3QnKSB7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdoaW50JywgJ01pc3NpbmcgU1VCSkVDVCAod2hvL3doYXQpISBEcmFnIG9yIHRhcCBhIFN1YmplY3QgcGxhdGUgb250byB0aGUgc2xvdC4nLCAnaW5mbycpO1xuICAgIH0gZWxzZSBpZiAoZmlyc3QucHJvbXB0LmtpbmQgPT09ICdmcmFnbWVudF9wcmVkaWNhdGUnKSB7XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdoaW50JywgJ01pc3NpbmcgUFJFRElDQVRFIChhY3Rpb24vc3RhdGUpISBEcmFnIG9yIHRhcCBhIFByZWRpY2F0ZSBwbGF0ZSBvbnRvIHRoZSBzbG90LicsICdpbmZvJyk7XG4gICAgfSBlbHNlIGlmIChmaXJzdC5wcm9tcHQua2luZCA9PT0gJ3J1bm9uJykge1xuICAgICAgdGhpcy5idXMuZW1pdCgnaGludCcsICdPVkVSTE9BREVEIFJVTi1PTiEgVGFwIFNQTElUIG9yIGRyYWcgYSBQZXJpb2QgKC4pIC8gQ29uanVuY3Rpb24gb250byB0aGUgcmVkIHNlYW0uJywgJ2luZm8nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idXMuZW1pdCgnaGludCcsICdCQUxBTkNFRCBTUEFOISBDb21wbGV0ZSBzZW50ZW5jZSBpcyBzYWZlIFx1MjAxNCB0YXAgQ0xFQVIgZm9yIGEgc3BlZWQgYm9udXMhJywgJ3N1Y2Nlc3MnKTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogUGxheWVyIGFwcGxpZXMgYSByZXBhaXIgcGxhdGUgKG9yIGNsaWNrcyBzcGxpdCBkaXJlY3RseSkgb24gYSBiZWFtLlxuICAgKi9cbiAgcHVibGljIGFwcGx5UGxhdGVUb0JlYW0oYmVhbUluZGV4OiBudW1iZXIsIHBsYXRlOiBSZXBhaXJQbGF0ZSk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHdhdmUgPSB0aGlzLmdldEN1cnJlbnRXYXZlKCk7XG4gICAgaWYgKCF3YXZlIHx8IHdhdmUuZmFpbGVkIHx8IHRoaXMuZmFpbENvb2xkb3duID4gMCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGJlYW0gPSB3YXZlLmJlYW1zW2JlYW1JbmRleF07XG4gICAgaWYgKCFiZWFtIHx8IGJlYW0ucmVwYWlyZWQpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuc291bmRNZ3I/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdHRlbXB0cyArPSAxO1xuXG4gICAgaWYgKCFwbGF0ZS5pc0NvcnJlY3QpIHtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuc291bmRNZ3I/LnBsYXlFcnJvckJ1enooKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ2hpbnQnLCBwbGF0ZS53cm9uZ1JlYXNvbiA/PyAnQ2hlY2sgU3ViamVjdCB2cy4gUHJlZGljYXRlIGFuZCB0cnkgYWdhaW4hJywgJ2Vycm9yJyk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIC8vIENvcnJlY3QgcmVwYWlyIVxuICAgIGJlYW0ucmVwYWlyZWQgPSB0cnVlO1xuICAgIGJlYW0uYXBwbGllZFRleHQgPSBwbGF0ZS50ZXh0O1xuICAgIHRoaXMuYmVhbXNGaXhlZCArPSAxO1xuICAgIHRoaXMuY29ycmVjdEFjdGlvbnMgKz0gMTtcbiAgICB0aGlzLnN0cmVhayArPSAxO1xuXG4gICAgY29uc3Qgc3RyZWFrQm9udXMgPSBNYXRoLm1pbih0aGlzLnN0cmVhayAqIDE1LCA3NSk7XG4gICAgdGhpcy5zY29yZSArPSAxMDAgKyBzdHJlYWtCb251cztcblxuICAgIC8vIFdlbGQgc3BhcmtzICYgZ3JlZW4gZ2xvdyFcbiAgICB0aGlzLnNvdW5kTWdyPy5wbGF5V2VsZFNwYXJrKCk7XG4gICAgdGhpcy5ncmVlbldlbGRHbG93ID0gMS4wO1xuICAgIHRoaXMuc3Bhd25XZWxkU3BhcmtzKGJlYW1JbmRleCwgd2F2ZS5iZWFtcy5sZW5ndGgpO1xuXG4gICAgLy8gQWR2YW5jZSBhY3RpdmVCZWFtSWR4IGlmIGFub3RoZXIgdW5yZXBhaXJlZCBiZWFtIHJlbWFpbnMgb24gdGhpcyBoZWF2eSB0cnVja1xuICAgIGNvbnN0IG5leHRVbnJlcGFpcmVkID0gd2F2ZS5iZWFtcy5maW5kSW5kZXgoKGIpID0+ICFiLnJlcGFpcmVkKTtcbiAgICBpZiAobmV4dFVucmVwYWlyZWQgIT09IC0xKSB7XG4gICAgICB0aGlzLmFjdGl2ZUJlYW1JZHggPSBuZXh0VW5yZXBhaXJlZDtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ2hpbnQnLCAnQmVhbSAxIHdlbGRlZCEgTm93IGZpeCB0aGUgc2Vjb25kIGJlYW0hJywgJ3N1Y2Nlc3MnKTtcbiAgICAgIHRoaXMuYnVzLmVtaXQoJ2JlYW1SZXBhaXJlZCcsIGJlYW1JbmRleCwgZmFsc2UpO1xuICAgIH0gZWxzZSB7XG4gICAgICB3YXZlLmJvb3N0aW5nID0gdHJ1ZTtcbiAgICAgIGlmICh3YXZlLmlzSGVhdnkpIHtcbiAgICAgICAgdGhpcy5zY29yZSArPSAxNTA7XG4gICAgICAgIHRoaXMuYnVzLmVtaXQoJ2hpbnQnLCAnQk9USCBTUEFOUyBXRUxERUQhIE92ZXJzaXplZCBsb2FkIGNyb3NzaW5nIHNhZmVseSAoKzE1MCkhJywgJ3N1Y2Nlc3MnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYnVzLmVtaXQoJ2hpbnQnLCAnU1BBTiBXRUxERUQgJiBCQUxBTkNFRCEgQ2FyZ28gY3Jvc3Npbmcgc2FmZWx5IScsICdzdWNjZXNzJyk7XG4gICAgICB9XG4gICAgICB0aGlzLmJ1cy5lbWl0KCdiZWFtUmVwYWlyZWQnLCBiZWFtSW5kZXgsIHRydWUpO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICAvKipcbiAgICogUGxheWVyIGNsaWNrcyB0aGUgZ3JlZW4gQ0xFQVIgYnV0dG9uIG9uIGFuIGFscmVhZHktY29tcGxldGUgc2VudGVuY2UgYmVhbS5cbiAgICovXG4gIHB1YmxpYyBhcHByb3ZlQ29tcGxldGVCZWFtKGJlYW1JbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgd2F2ZSA9IHRoaXMuZ2V0Q3VycmVudFdhdmUoKTtcbiAgICBpZiAoIXdhdmUgfHwgd2F2ZS5mYWlsZWQpIHJldHVybjtcbiAgICBjb25zdCBiZWFtID0gd2F2ZS5iZWFtc1tiZWFtSW5kZXhdO1xuICAgIGlmICghYmVhbSB8fCBiZWFtLnByb21wdC5raW5kICE9PSAnY29tcGxldGUnIHx8IGJlYW0uYXBwcm92ZWQpIHJldHVybjtcblxuICAgIHRoaXMuc291bmRNZ3I/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgYmVhbS5hcHByb3ZlZCA9IHRydWU7XG4gICAgdGhpcy5jb3JyZWN0QWN0aW9ucyArPSAxO1xuICAgIHRoaXMuYXR0ZW1wdHMgKz0gMTtcbiAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgIHRoaXMuc2NvcmUgKz0gNTA7XG4gICAgd2F2ZS5ib29zdGluZyA9IHRydWU7XG4gICAgdGhpcy5ncmVlbldlbGRHbG93ID0gMC44NTtcbiAgICB0aGlzLnNvdW5kTWdyPy5wbGF5V2VsZFNwYXJrKCk7XG4gICAgdGhpcy5zcGF3bldlbGRTcGFya3MoYmVhbUluZGV4LCB3YXZlLmJlYW1zLmxlbmd0aCk7XG4gICAgdGhpcy5idXMuZW1pdCgnaGludCcsICdWRVJJRklFRCBDT01QTEVURSBTRU5URU5DRSEgRXhwcmVzcyBjcm9zc2luZyAoKzUwKSEnLCAnc3VjY2VzcycpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICAvKipcbiAgICogRGV0ZXJtaW5pc3RpYyBzaW11bGF0aW9uIHN0ZXAgdXNlZCBieSBib3RoIHVwZGF0ZSgpIGFuZCB3aW5kb3cuZ2FtZS5zaW0oc2Vjb25kcykuXG4gICAqL1xuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWREdCA9IE1hdGgubWluKE1hdGgubWF4KGR0LCAwKSwgMC4xKTtcbiAgICB0aGlzLnRpbWVBY2MgKz0gY2xhbXBlZER0O1xuXG4gICAgLy8gRGVjYXkgZ2xvd3MgJiBzcGFya3NcbiAgICB0aGlzLmdyZWVuV2VsZEdsb3cgPSBNYXRoLm1heCgwLCB0aGlzLmdyZWVuV2VsZEdsb3cgLSBjbGFtcGVkRHQgKiAxLjQpO1xuICAgIHRoaXMucmVkRmxhc2hBbHBoYSA9IE1hdGgubWF4KDAsIHRoaXMucmVkRmxhc2hBbHBoYSAtIGNsYW1wZWREdCAqIDEuMjUpO1xuXG4gICAgLy8gU3ByaW5nIHBoeXNpY3MgZm9yIGJyaWRnZSBkaXBcbiAgICBjb25zdCBzcHJpbmdLID0gNTI7XG4gICAgY29uc3QgZGFtcGluZyA9IDcuNTtcbiAgICBjb25zdCBhY2NlbCA9IC1zcHJpbmdLICogdGhpcy5zcGFuRGlwIC0gZGFtcGluZyAqIHRoaXMuc3BhbkRpcFZlbDtcbiAgICB0aGlzLnNwYW5EaXBWZWwgKz0gYWNjZWwgKiBjbGFtcGVkRHQ7XG4gICAgdGhpcy5zcGFuRGlwICs9IHRoaXMuc3BhbkRpcFZlbCAqIGNsYW1wZWREdDtcblxuICAgIC8vIFVwZGF0ZSBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHAubGlmZSAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAudnkgKz0gNDIwICogY2xhbXBlZER0O1xuICAgICAgcC54ICs9IHAudnggKiBjbGFtcGVkRHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGNsYW1wZWREdDtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIC8vIEdlbnRsZSBkZW1vIHRydWNrIGNydWlzaW5nIGFjcm9zcyB0aGUgYmx1ZXByaW50IGJyaWRnZVxuICAgICAgdGhpcy5kZW1vVHJ1Y2tQcm9ncmVzcyArPSAwLjA4NSAqIGNsYW1wZWREdDtcbiAgICAgIGlmICh0aGlzLmRlbW9UcnVja1Byb2dyZXNzID4gRVhJVF9QUk9HUkVTUykge1xuICAgICAgICB0aGlzLmRlbW9UcnVja1Byb2dyZXNzID0gLTAuMDg7XG4gICAgICB9XG4gICAgICB0aGlzLnRhcmdldFRpbHQgPSAwO1xuICAgICAgdGhpcy5zcGFuVGlsdCArPSAodGhpcy50YXJnZXRUaWx0IC0gdGhpcy5zcGFuVGlsdCkgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiA2KTtcbiAgICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkge1xuICAgICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHdhdmUgPSB0aGlzLmdldEN1cnJlbnRXYXZlKCk7XG4gICAgaWYgKCF3YXZlKSB7XG4gICAgICB0aGlzLnJlbmRlckZyYW1lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gVGFyZ2V0IHRpbHQgYmFzZWQgb24gYWN0aXZlIHVucmVwYWlyZWQgYmVhbVxuICAgIGNvbnN0IGFjdGl2ZUJlYW0gPSB3YXZlLmJlYW1zW3RoaXMuYWN0aXZlQmVhbUlkeF0gPz8gd2F2ZS5iZWFtc1swXTtcbiAgICBpZiAoIWFjdGl2ZUJlYW0gfHwgYWN0aXZlQmVhbS5yZXBhaXJlZCkge1xuICAgICAgdGhpcy50YXJnZXRUaWx0ID0gMDtcbiAgICB9IGVsc2UgaWYgKGFjdGl2ZUJlYW0ucHJvbXB0LmtpbmQgPT09ICdmcmFnbWVudF9zdWJqZWN0Jykge1xuICAgICAgdGhpcy50YXJnZXRUaWx0ID0gMC4wNDU7IC8vIEhlYXZ5IG9uIHJpZ2h0IChwcmVkaWNhdGUpXG4gICAgfSBlbHNlIGlmIChhY3RpdmVCZWFtLnByb21wdC5raW5kID09PSAnZnJhZ21lbnRfcHJlZGljYXRlJykge1xuICAgICAgdGhpcy50YXJnZXRUaWx0ID0gLTAuMDQ1OyAvLyBIZWF2eSBvbiBsZWZ0IChzdWJqZWN0KVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRhcmdldFRpbHQgPSBNYXRoLnNpbih0aGlzLnRpbWVBY2MgKiAxNCkgKiAwLjAxODsgLy8gT3ZlcmxvYWRlZCB2aWJyYXRpb25cbiAgICB9XG4gICAgdGhpcy5zcGFuVGlsdCArPSAodGhpcy50YXJnZXRUaWx0IC0gdGhpcy5zcGFuVGlsdCkgKiBNYXRoLm1pbigxLCBjbGFtcGVkRHQgKiA4KTtcblxuICAgIC8vIEhhbmRsZSBwb3N0LWZhaWx1cmUgcmVjb3ZlcnkgcGF1c2UgYmVmb3JlIGFkdmFuY2luZyB0byBuZXh0IHdhdmVcbiAgICBpZiAodGhpcy5mYWlsQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLmZhaWxDb29sZG93biAtPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAodGhpcy5mYWlsQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLmFkdmFuY2VXYXZlKCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlckZyYW1lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQWR2YW5jZSB0cnVja1xuICAgIGNvbnN0IGFsbFJlcGFpcmVkID0gd2F2ZS5iZWFtcy5ldmVyeSgoYikgPT4gYi5yZXBhaXJlZCk7XG4gICAgY29uc3Qgc3BlZWQgPSB3YXZlLmJvb3N0aW5nID8gMC40NCA6IGFsbFJlcGFpcmVkID8gTWF0aC5tYXgod2F2ZS5iYXNlU3BlZWQgKiAzLjUsIDAuMjQpIDogd2F2ZS5iYXNlU3BlZWQ7XG4gICAgd2F2ZS5wcm9ncmVzcyArPSBzcGVlZCAqIGNsYW1wZWREdDtcblxuICAgIC8vIENoZWNrIGZhaWx1cmUgd2hlbiB0cnVjayByZWFjaGVzIHRoZSBzcGFuIHdoaWxlIGFueSBiZWFtIGlzIHN0aWxsIHVucmVwYWlyZWRcbiAgICBpZiAoIWFsbFJlcGFpcmVkICYmICF3YXZlLmZhaWxlZCAmJiB3YXZlLnByb2dyZXNzID49IFNQQU5fQ0hFQ0tfUFJPR1JFU1MpIHtcbiAgICAgIHRoaXMudHJpZ2dlckJlYW1GYWlsdXJlKHdhdmUpO1xuICAgICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIHNhZmUgY3Jvc3NpbmcgY29tcGxldGlvblxuICAgIGlmICh3YXZlLnByb2dyZXNzID49IEVYSVRfUFJPR1JFU1MpIHtcbiAgICAgIHRoaXMuc291bmRNZ3I/LnBsYXlUcnVja1Bhc3MoKTtcbiAgICAgIGlmICh3YXZlLmJlYW1zLmV2ZXJ5KChiKSA9PiBiLnByb21wdC5raW5kID09PSAnY29tcGxldGUnKSAmJiAhd2F2ZS5iZWFtc1swXS5hcHByb3ZlZCkge1xuICAgICAgICB0aGlzLnNjb3JlICs9IDUwOyAvLyBTYWZlIGNyb3NzaW5nIG9mIGJhbGFuY2VkIGNvbXBsZXRlIHNlbnRlbmNlXG4gICAgICB9XG4gICAgICB0aGlzLmFkdmFuY2VXYXZlKCk7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJGcmFtZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQmVhbUZhaWx1cmUod2F2ZTogVHJ1Y2tXYXZlKTogdm9pZCB7XG4gICAgd2F2ZS5mYWlsZWQgPSB0cnVlO1xuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMucmVkRmxhc2hBbHBoYSA9IDEuMDtcbiAgICB0aGlzLnNwYW5EaXBWZWwgPSAyNjA7XG4gICAgdGhpcy5mYWlsQ29vbGRvd24gPSAxLjY1O1xuXG4gICAgY29uc3QgYnJva2VuQmVhbSA9IHdhdmUuYmVhbXMuZmluZCgoYikgPT4gIWIucmVwYWlyZWQpID8/IHdhdmUuYmVhbXNbMF07XG4gICAgaWYgKGJyb2tlbkJlYW0pIHtcbiAgICAgIGJyb2tlbkJlYW0uZmFpbGVkID0gdHJ1ZTtcbiAgICB9XG5cbiAgICB0aGlzLnNvdW5kTWdyPy5wbGF5V2FybmluZ0hvcm4oKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgzODAsIDAuMDEyKTtcbiAgICB0aGlzLnNwYXduRmFpbHVyZVNwYXJrcygpO1xuXG4gICAgY29uc3Qgc3VtbWFyeSA9IGJyb2tlbkJlYW0/LnByb21wdC5mYWlsdXJlU3VtbWFyeSA/PyAnQkVBTSBGQUlMRUQhIFVuYmFsYW5jZWQgc2VudGVuY2Ugc3Bhbi4nO1xuICAgIHRoaXMuYnVzLmVtaXQoJ2JlYW1GYWlsZWQnLCBzdW1tYXJ5KTtcbiAgICB0aGlzLmJ1cy5lbWl0KCdoaW50JywgYFdBUk5JTkchICR7c3VtbWFyeX1gLCAnZXJyb3InKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlV2F2ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnZpY3RvcnkgPSBmYWxzZTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMud2F2ZUlkeCArIDEgPj0gdGhpcy53YXZlcy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMudmljdG9yeSA9IHRydWU7XG4gICAgICB0aGlzLnNjb3JlICs9IHRoaXMubGl2ZXMgKiAxMDA7XG4gICAgICB0aGlzLnNvdW5kTWdyPy5wbGF5U2hpZnRDb21wbGV0ZSgpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLndhdmVJZHggKz0gMTtcbiAgICB0aGlzLmFjdGl2ZUJlYW1JZHggPSAwO1xuICAgIHRoaXMuYW5ub3VuY2VXYXZlSGludCgpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduV2VsZFNwYXJrcyhiZWFtSW5kZXg6IG51bWJlciwgdG90YWxCZWFtczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3BhbldpZHRoID0gdGhpcy5yaWdodFRvd2VyWCAtIHRoaXMubGVmdFRvd2VyWDtcbiAgICBjb25zdCBmcmFjID0gdG90YWxCZWFtcyA9PT0gMiA/IChiZWFtSW5kZXggPT09IDAgPyAwLjMgOiAwLjcpIDogMC41O1xuICAgIGNvbnN0IGN4ID0gdGhpcy5sZWZ0VG93ZXJYICsgc3BhbldpZHRoICogZnJhYztcbiAgICBjb25zdCBjeSA9IHRoaXMuZGVja1kgKyAxMjtcblxuICAgIGNvbnN0IHBhbGV0dGUgPSBbMHgyZWU4OGEsIDB4OWRmZmNjLCAweGZmZmZmZiwgMHg1Y2UxZTZdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzY7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAtTWF0aC5QSSArIE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMS40IC0gMC4yO1xuICAgICAgY29uc3Qgc3BlZWQgPSA5MCArIE1hdGgucmFuZG9tKCkgKiAyNDA7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeDogY3ggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA5MCxcbiAgICAgICAgeTogY3kgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSA2MCxcbiAgICAgICAgbGlmZTogMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICBtYXhMaWZlOiAwLjgsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLjUsXG4gICAgICAgIGNvbG9yOiBwYWxldHRlW2kgJSBwYWxldHRlLmxlbmd0aF0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmFpbHVyZVNwYXJrcygpOiB2b2lkIHtcbiAgICBjb25zdCBjeCA9ICh0aGlzLmxlZnRUb3dlclggKyB0aGlzLnJpZ2h0VG93ZXJYKSAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMuZGVja1kgKyAxODtcbiAgICBjb25zdCBwYWxldHRlID0gWzB4ZmY1MjUyLCAweGZmYmUzZCwgMHhmZjhhNjVdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjg7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGVlZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDE5MDtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4OiBjeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0MCxcbiAgICAgICAgeTogY3ksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkIC0gNDAsXG4gICAgICAgIGxpZmU6IDAuNCArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICBtYXhMaWZlOiAwLjg1LFxuICAgICAgICBzaXplOiAzICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgICAgY29sb3I6IHBhbGV0dGVbaSAlIHBhbGV0dGUubGVuZ3RoXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkZWx0YSAvIDEwMDApO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gTWF0aC5tYXgodywgMzIwKTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoaCwgMjQwKTtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmQgcHJvcG9ydGlvbmFsbHlcbiAgICBpZiAodGhpcy5iZ0ltYWdlKSB7XG4gICAgICBjb25zdCBzY2FsZVggPSB0aGlzLnZpZXdXIC8gdGhpcy5iZ0ltYWdlLndpZHRoO1xuICAgICAgY29uc3Qgc2NhbGVZID0gdGhpcy52aWV3SCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQ7XG4gICAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpO1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHRoaXMudmlld1cgKiAwLjUsIHRoaXMudmlld0ggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgIH1cblxuICAgIC8vIEJyaWRnZSBkZWNrIHNpdHMgaW4gdGhlIGxvd2VyLW1pZGRsZSB6b25lIHNvIHNlbnRlbmNlIGJlYW1zIGZsb2F0IGNsZWFubHkgYWJvdmUgdGhlIG1vdmluZyB0cnVja3NcbiAgICB0aGlzLmRlY2tZID0gTWF0aC5yb3VuZCh0aGlzLnZpZXdIICogMC42MCk7XG4gICAgdGhpcy5sZWZ0VG93ZXJYID0gTWF0aC5yb3VuZCh0aGlzLnZpZXdXICogMC4xNik7XG4gICAgdGhpcy5yaWdodFRvd2VyWCA9IE1hdGgucm91bmQodGhpcy52aWV3VyAqIDAuODQpO1xuXG4gICAgY29uc3QgdG93ZXJUYXJnZXRIID0gTWF0aC5taW4odGhpcy52aWV3SCAqIDAuNTAsIDM0MCk7XG4gICAgY29uc3QgdG93ZXJTY2FsZSA9IHRvd2VyVGFyZ2V0SCAvIDUxMjtcbiAgICBjb25zdCB0b3dlckJvdHRvbVkgPSB0aGlzLmRlY2tZICsgdG93ZXJUYXJnZXRIICogMC4zNDtcbiAgICB0aGlzLnRvd2VyVG9wWSA9IHRvd2VyQm90dG9tWSAtIHRvd2VyVGFyZ2V0SCAqIDAuOTQ7XG5cbiAgICBpZiAodGhpcy5sZWZ0VG93ZXIgJiYgdGhpcy5yaWdodFRvd2VyKSB7XG4gICAgICB0aGlzLmxlZnRUb3dlci5zZXRQb3NpdGlvbih0aGlzLmxlZnRUb3dlclgsIHRvd2VyQm90dG9tWSkuc2V0U2NhbGUodG93ZXJTY2FsZSk7XG4gICAgICB0aGlzLnJpZ2h0VG93ZXIuc2V0UG9zaXRpb24odGhpcy5yaWdodFRvd2VyWCwgdG93ZXJCb3R0b21ZKS5zZXRTY2FsZSh0b3dlclNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBUb3dlciBiYWRnZXMgYWJvdmUgdG93ZXIgdG9wcyAoY2xhbXBlZCBiZWxvdyB0b3AgSFVEKVxuICAgIGNvbnN0IGJhZGdlWSA9IE1hdGgubWF4KDY2LCB0aGlzLnRvd2VyVG9wWSAtIDI0KTtcbiAgICBjb25zdCBmb250U2l6ZSA9IHRoaXMudmlld0ggPCA0ODAgPyAnMTFweCcgOiAnMTNweCc7XG4gICAgaWYgKHRoaXMubGVmdExhYmVsVGV4dCAmJiB0aGlzLnJpZ2h0TGFiZWxUZXh0KSB7XG4gICAgICB0aGlzLmxlZnRMYWJlbFRleHQuc2V0Rm9udFNpemUoZm9udFNpemUpLnNldFBvc2l0aW9uKHRoaXMubGVmdFRvd2VyWCwgYmFkZ2VZKTtcbiAgICAgIHRoaXMucmlnaHRMYWJlbFRleHQuc2V0Rm9udFNpemUoZm9udFNpemUpLnNldFBvc2l0aW9uKHRoaXMucmlnaHRUb3dlclgsIGJhZGdlWSk7XG5cbiAgICAgIHRoaXMuZHJhd0xhYmVsQmFja2luZyh0aGlzLmxlZnRMYWJlbEJnLCB0aGlzLmxlZnRMYWJlbFRleHQsIDB4NWNlMWU2KTtcbiAgICAgIHRoaXMuZHJhd0xhYmVsQmFja2luZyh0aGlzLnJpZ2h0TGFiZWxCZywgdGhpcy5yaWdodExhYmVsVGV4dCwgMHg1Y2UxZTYpO1xuICAgIH1cblxuICAgIC8vIFNjYWxlIHRydWNrcyBwcm9wb3J0aW9uYWxseSB0byB2aWV3cG9ydFxuICAgIGNvbnN0IHRydWNrVGFyZ2V0SCA9IE1hdGgubWluKHRoaXMudmlld0ggKiAwLjE2LCAxMDgpO1xuICAgIGNvbnN0IHRydWNrU2NhbGUgPSB0cnVja1RhcmdldEggLyAyNTY7XG4gICAgaWYgKHRoaXMuY2FyZ29UcnVjaykgdGhpcy5jYXJnb1RydWNrLnNldFNjYWxlKHRydWNrU2NhbGUpO1xuICAgIGlmICh0aGlzLmhlYXZ5VHJ1Y2spIHRoaXMuaGVhdnlUcnVjay5zZXRTY2FsZSh0cnVja1NjYWxlICogMS4xMik7XG5cbiAgICB0aGlzLnJlbmRlckZyYW1lKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdMYWJlbEJhY2tpbmcoZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIHR4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQsIGJvcmRlckNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBnZnguY2xlYXIoKTtcbiAgICBjb25zdCBwYWRYID0gMTA7XG4gICAgY29uc3QgcGFkWSA9IDU7XG4gICAgY29uc3QgYncgPSB0eHQud2lkdGggKyBwYWRYICogMjtcbiAgICBjb25zdCBiaCA9IHR4dC5oZWlnaHQgKyBwYWRZICogMjtcbiAgICBnZnguZmlsbFN0eWxlKDB4MDcxOTM2LCAwLjg4KTtcbiAgICBnZngubGluZVN0eWxlKDEuNSwgYm9yZGVyQ29sb3IsIDAuODUpO1xuICAgIGdmeC5maWxsUm91bmRlZFJlY3QodHh0LnggLSBidyAvIDIsIHR4dC55IC0gYmggLyAyLCBidywgYmgsIDUpO1xuICAgIGdmeC5zdHJva2VSb3VuZGVkUmVjdCh0eHQueCAtIGJ3IC8gMiwgdHh0LnkgLSBiaCAvIDIsIGJ3LCBiaCwgNSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckZyYW1lKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5icmlkZ2VHZnggfHwgIXRoaXMuZnhHZngpIHJldHVybjtcblxuICAgIGNvbnN0IGcgPSB0aGlzLmJyaWRnZUdmeDtcbiAgICBjb25zdCBmeCA9IHRoaXMuZnhHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGZ4LmNsZWFyKCk7XG5cbiAgICBjb25zdCB3ID0gdGhpcy52aWV3VztcbiAgICBjb25zdCBkZWNrWSA9IHRoaXMuZGVja1k7XG4gICAgY29uc3QgbHggPSB0aGlzLmxlZnRUb3dlclg7XG4gICAgY29uc3QgcnggPSB0aGlzLnJpZ2h0VG93ZXJYO1xuICAgIGNvbnN0IG1pZFggPSAobHggKyByeCkgKiAwLjU7XG4gICAgY29uc3QgdG9wWSA9IHRoaXMudG93ZXJUb3BZO1xuXG4gICAgY29uc3Qgd2F2ZSA9IHRoaXMuZ2V0Q3VycmVudFdhdmUoKTtcbiAgICBjb25zdCBnYXVnZSA9IHRoaXMuY29tcHV0ZUdhdWdlU3RhdHVzKHdhdmUpO1xuXG4gICAgLy8gMS4gUGFyYWJvbGljIE1haW4gU3VzcGVuc2lvbiBDYWJsZXMgKGxlZnQgY2xpZmYgLT4gbGVmdCB0b3dlciAtPiBjZW50ZXIgc2FnIC0+IHJpZ2h0IHRvd2VyIC0+IHJpZ2h0IGNsaWZmKVxuICAgIGNvbnN0IGNhYmxlQ29sb3IgPSB0aGlzLnJlZEZsYXNoQWxwaGEgPiAwLjEgPyAweGZmNTI1MiA6IHRoaXMuZ3JlZW5XZWxkR2xvdyA+IDAuMSA/IDB4MmVlODhhIDogMHg3Y2ViZjA7XG4gICAgZy5saW5lU3R5bGUoMy41LCBjYWJsZUNvbG9yLCAwLjkyKTtcblxuICAgIC8vIExlZnQgYW5jaG9yIGNhYmxlXG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbygwLCBkZWNrWSk7XG4gICAgZy5saW5lVG8obHgsIHRvcFkgKyAxMCk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBSaWdodCBhbmNob3IgY2FibGVcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHJ4LCB0b3BZICsgMTApO1xuICAgIGcubGluZVRvKHcsIGRlY2tZKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIENlbnRlciBwYXJhYm9saWMgY2F0ZW5hcnkgKyB2ZXJ0aWNhbCBzdXNwZW5kZXIgY2FibGVzXG4gICAgY29uc3Qgc2VnbWVudHMgPSAyNDtcbiAgICBjb25zdCBzYWcgPSAoZGVja1kgLSB0b3BZKSAqIDAuNjggKyB0aGlzLnNwYW5EaXAgKiAwLjM1O1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2VnbWVudHM7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyBzZWdtZW50cztcbiAgICAgIGNvbnN0IHB4ID0gbHggKyAocnggLSBseCkgKiB0O1xuICAgICAgY29uc3QgcGFyYWJvbGEgPSA0ICogdCAqICgxIC0gdCk7IC8vIDAgYXQgZW5kcywgMSBhdCBjZW50ZXJcbiAgICAgIGNvbnN0IHB5ID0gdG9wWSArIDEwICsgcGFyYWJvbGEgKiBzYWc7XG4gICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgIGVsc2UgZy5saW5lVG8ocHgsIHB5KTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBWZXJ0aWNhbCBzdXNwZW5kZXIgcm9kc1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHg1Y2UxZTYsIDAuNDUpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgc2VnbWVudHM7IGkgKz0gMikge1xuICAgICAgY29uc3QgdCA9IGkgLyBzZWdtZW50cztcbiAgICAgIGNvbnN0IHB4ID0gbHggKyAocnggLSBseCkgKiB0O1xuICAgICAgY29uc3QgcGFyYWJvbGEgPSA0ICogdCAqICgxIC0gdCk7XG4gICAgICBjb25zdCBweSA9IHRvcFkgKyAxMCArIHBhcmFib2xhICogc2FnO1xuICAgICAgY29uc3QgbG9jYWxEaXAgPSBwYXJhYm9sYSAqIHRoaXMuc3BhbkRpcDtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhweCwgcHkpO1xuICAgICAgZy5saW5lVG8ocHgsIGRlY2tZICsgbG9jYWxEaXApO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gMi4gQXBwcm9hY2ggcm9hZCBkZWNrcyAobGVmdCBjbGlmZiB0byBsZWZ0IHRvd2VyLCByaWdodCB0b3dlciB0byByaWdodCBjbGlmZilcbiAgICBnLmZpbGxTdHlsZSgweDE2Mzg2OCwgMC45NSk7XG4gICAgZy5maWxsUmVjdCgwLCBkZWNrWSwgbHgsIDE4KTtcbiAgICBnLmZpbGxSZWN0KHJ4LCBkZWNrWSwgdyAtIHJ4LCAxOCk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHg1Y2UxZTYsIDAuNzUpO1xuICAgIGcubGluZUJldHdlZW4oMCwgZGVja1ksIGx4LCBkZWNrWSk7XG4gICAgZy5saW5lQmV0d2VlbihyeCwgZGVja1ksIHcsIGRlY2tZKTtcblxuICAgIC8vIDMuIENlbnRlciBJbnNwZWN0aW9uIFN0ZWVsIFRydXNzIFNwYW4gKHRpbHRzICYgZGlwcyBkeW5hbWljYWxseSEpXG4gICAgY29uc3Qgc3BhbkxlbiA9IHJ4IC0gbHg7XG4gICAgY29uc3QgdHJ1c3NIID0gMzI7XG4gICAgY29uc3QgdHJ1c3NDb2xvciA9XG4gICAgICB0aGlzLnJlZEZsYXNoQWxwaGEgPiAwLjFcbiAgICAgICAgPyAweGZmNTI1MlxuICAgICAgICA6IHRoaXMuZ3JlZW5XZWxkR2xvdyA+IDAuMDhcbiAgICAgICAgICA/IDB4MmVlODhhXG4gICAgICAgICAgOiBnYXVnZSA9PT0gJ3NhZmUnXG4gICAgICAgICAgICA/IDB4MmVlODhhXG4gICAgICAgICAgICA6IGdhdWdlID09PSAnY2F1dGlvbidcbiAgICAgICAgICAgICAgPyAweGZmYmUzZFxuICAgICAgICAgICAgICA6IDB4ZmY1MjUyO1xuXG4gICAgY29uc3QgbGVmdEVuZFkgPSBkZWNrWSArIHRoaXMuc3BhbkRpcCAqIDAuMiAtIE1hdGguc2luKHRoaXMuc3BhblRpbHQpICogKHNwYW5MZW4gKiAwLjI1KTtcbiAgICBjb25zdCByaWdodEVuZFkgPSBkZWNrWSArIHRoaXMuc3BhbkRpcCAqIDAuMiArIE1hdGguc2luKHRoaXMuc3BhblRpbHQpICogKHNwYW5MZW4gKiAwLjI1KTtcblxuICAgIC8vIFNvbGlkIHJvYWQgZGVjayBzdHJpcFxuICAgIGcubGluZVN0eWxlKDgsIDB4MWI0NjdlLCAxKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGx4LCBsZWZ0RW5kWSArIDQsIHJ4LCByaWdodEVuZFkgKyA0KTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIHRydXNzQ29sb3IsIDAuOTUpO1xuICAgIGcubGluZUJldHdlZW4obHgsIGxlZnRFbmRZLCByeCwgcmlnaHRFbmRZKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGx4LCBsZWZ0RW5kWSArIHRydXNzSCwgcngsIHJpZ2h0RW5kWSArIHRydXNzSCk7XG5cbiAgICAvLyBTdGVlbCB0cnVzcyBkaWFnb25hbCBjcm9zcy1icmFjaW5nXG4gICAgY29uc3QgYmF5cyA9IDEyO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYmF5czsgaSsrKSB7XG4gICAgICBjb25zdCB0MCA9IGkgLyBiYXlzO1xuICAgICAgY29uc3QgdDEgPSAoaSArIDEpIC8gYmF5cztcbiAgICAgIGNvbnN0IHgwID0gbHggKyBzcGFuTGVuICogdDA7XG4gICAgICBjb25zdCB4MSA9IGx4ICsgc3BhbkxlbiAqIHQxO1xuICAgICAgY29uc3QgeTAgPSBsZWZ0RW5kWSArIChyaWdodEVuZFkgLSBsZWZ0RW5kWSkgKiB0MDtcbiAgICAgIGNvbnN0IHkxID0gbGVmdEVuZFkgKyAocmlnaHRFbmRZIC0gbGVmdEVuZFkpICogdDE7XG5cbiAgICAgIGcubGluZVN0eWxlKDIsIHRydXNzQ29sb3IsIDAuNzIpO1xuICAgICAgZy5saW5lQmV0d2Vlbih4MCwgeTAsIHgwLCB5MCArIHRydXNzSCk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHgwLCB5MCwgeDEsIHkxICsgdHJ1c3NIKTtcbiAgICAgIGcubGluZUJldHdlZW4oeDEsIHkxLCB4MCwgeTAgKyB0cnVzc0gpO1xuICAgIH1cblxuICAgIC8vIEdyZWVuIHdlbGQgZ2xvdyBoYWxvIGFsb25nIHRydXNzXG4gICAgaWYgKHRoaXMuZ3JlZW5XZWxkR2xvdyA+IDAuMDIpIHtcbiAgICAgIGZ4LmxpbmVTdHlsZSgxMCwgMHgyZWU4OGEsIHRoaXMuZ3JlZW5XZWxkR2xvdyAqIDAuMzUpO1xuICAgICAgZngubGluZUJldHdlZW4obHgsIGxlZnRFbmRZICsgMTIsIHJ4LCByaWdodEVuZFkgKyAxMik7XG4gICAgfVxuXG4gICAgLy8gNC4gQ2VudHJhbCBGdWxjcnVtIFRyaWFuZ2xlIHVuZGVyIHRoZSBicmlkZ2UgKHZpc3VhbGl6ZXMgYmFsYW5jZSEpXG4gICAgY29uc3QgZnVsY3J1bVkgPSBkZWNrWSArIHRydXNzSCArIDggKyB0aGlzLnNwYW5EaXAgKiAwLjM1O1xuICAgIGcuZmlsbFN0eWxlKDB4MGIyNDRkLCAwLjkyKTtcbiAgICBnLmxpbmVTdHlsZSgyLCB0cnVzc0NvbG9yLCAwLjkpO1xuICAgIGcuZmlsbFRyaWFuZ2xlKG1pZFgsIGZ1bGNydW1ZLCBtaWRYIC0gMTgsIGZ1bGNydW1ZICsgMjQsIG1pZFggKyAxOCwgZnVsY3J1bVkgKyAyNCk7XG4gICAgZy5zdHJva2VUcmlhbmdsZShtaWRYLCBmdWxjcnVtWSwgbWlkWCAtIDE4LCBmdWxjcnVtWSArIDI0LCBtaWRYICsgMTgsIGZ1bGNydW1ZICsgMjQpO1xuXG4gICAgLy8gNS4gQW5hbG9nIExvYWQgR2F1Z2UgRGlhbCBjZW50ZXJlZCBiZWxvdyBmdWxjcnVtIChjcmlzcCBhcmNoaXRlY3R1cmFsIGdhdWdlKVxuICAgIGlmICh0aGlzLnZpZXdIID49IDQzMCkge1xuICAgICAgY29uc3QgZGlhbFkgPSBmdWxjcnVtWSArIDYyO1xuICAgICAgY29uc3QgciA9IDI0O1xuICAgICAgZy5maWxsU3R5bGUoMHgwNzE5MzYsIDAuODgpO1xuICAgICAgZy5maWxsQ2lyY2xlKG1pZFgsIGRpYWxZLCByICsgNCk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweDVjZTFlNiwgMC42NSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShtaWRYLCBkaWFsWSwgciArIDQpO1xuXG4gICAgICAvLyBHcmVlbiAvIEFtYmVyIC8gUmVkIGFyY3NcbiAgICAgIGcubGluZVN0eWxlKDQsIDB4MmVlODhhLCAwLjkpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKG1pZFgsIGRpYWxZLCByIC0gMywgTWF0aC5QSSwgTWF0aC5QSSAqIDEuMzgpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIGcubGluZVN0eWxlKDQsIDB4ZmZiZTNkLCAwLjkpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcuYXJjKG1pZFgsIGRpYWxZLCByIC0gMywgTWF0aC5QSSAqIDEuMzgsIE1hdGguUEkgKiAxLjcyKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICBnLmxpbmVTdHlsZSg0LCAweGZmNTI1MiwgMC45NSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmMobWlkWCwgZGlhbFksIHIgLSAzLCBNYXRoLlBJICogMS43MiwgTWF0aC5QSSAqIDIuMCk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gTmVlZGxlIGFuZ2xlIGJhc2VkIG9uIGdhdWdlIHN0YXR1c1xuICAgICAgY29uc3QgbmVlZGxlQW5nbGUgPVxuICAgICAgICBnYXVnZSA9PT0gJ3NhZmUnXG4gICAgICAgICAgPyBNYXRoLlBJICogMS4xOFxuICAgICAgICAgIDogZ2F1Z2UgPT09ICdjYXV0aW9uJ1xuICAgICAgICAgICAgPyBNYXRoLlBJICogMS41NVxuICAgICAgICAgICAgOiBNYXRoLlBJICogMS44OCArIE1hdGguc2luKHRoaXMudGltZUFjYyAqIDIyKSAqIDAuMDY7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcubGluZUJldHdlZW4obWlkWCwgZGlhbFksIG1pZFggKyBNYXRoLmNvcyhuZWVkbGVBbmdsZSkgKiAociAtIDUpLCBkaWFsWSArIE1hdGguc2luKG5lZWRsZUFuZ2xlKSAqIChyIC0gNSkpO1xuICAgICAgZy5maWxsU3R5bGUoMHg1Y2UxZTYsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKG1pZFgsIGRpYWxZLCAzLjUpO1xuICAgIH1cblxuICAgIC8vIDYuIFBvc2l0aW9uIEFjdGl2ZSBUcnVja1xuICAgIGNvbnN0IHByb2dyZXNzID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB3YXZlID8gd2F2ZS5wcm9ncmVzcyA6IHRoaXMuZGVtb1RydWNrUHJvZ3Jlc3M7XG4gICAgY29uc3QgaXNIZWF2eSA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgd2F2ZSA/IHdhdmUuaXNIZWF2eSA6IGZhbHNlO1xuXG4gICAgY29uc3QgdHJ1Y2tYID0gLTExMCArIHByb2dyZXNzICogKHcgKyAyMjApO1xuICAgIC8vIENvbXB1dGUgZGVjayBZIHVuZGVyIHRydWNrXG4gICAgbGV0IHRydWNrRGVja1kgPSBkZWNrWTtcbiAgICBpZiAodHJ1Y2tYID49IGx4ICYmIHRydWNrWCA8PSByeCkge1xuICAgICAgY29uc3QgdFNwYW4gPSAodHJ1Y2tYIC0gbHgpIC8gTWF0aC5tYXgoMSwgcnggLSBseCk7XG4gICAgICB0cnVja0RlY2tZID0gbGVmdEVuZFkgKyAocmlnaHRFbmRZIC0gbGVmdEVuZFkpICogdFNwYW47XG4gICAgfVxuICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMudGltZUFjYyAqICh3YXZlPy5ib29zdGluZyA/IDI2IDogMTQpKSAqIDEuNjtcblxuICAgIHRoaXMuY2FyZ29UcnVjay5zZXRWaXNpYmxlKCFpc0hlYXZ5KTtcbiAgICB0aGlzLmhlYXZ5VHJ1Y2suc2V0VmlzaWJsZShpc0hlYXZ5KTtcblxuICAgIGNvbnN0IGFjdGl2ZVRydWNrID0gaXNIZWF2eSA/IHRoaXMuaGVhdnlUcnVjayA6IHRoaXMuY2FyZ29UcnVjaztcbiAgICBhY3RpdmVUcnVjay5zZXRQb3NpdGlvbih0cnVja1gsIHRydWNrRGVja1kgKyBib2IpO1xuICAgIGFjdGl2ZVRydWNrLnNldFJvdGF0aW9uKHRydWNrWCA+PSBseCAmJiB0cnVja1ggPD0gcnggPyB0aGlzLnNwYW5UaWx0ICogMC42NSA6IDApO1xuXG4gICAgLy8gSGVhZGxpZ2h0IGJlYW0gY29uZVxuICAgIGNvbnN0IGhlYWRYID0gdHJ1Y2tYICsgYWN0aXZlVHJ1Y2suZGlzcGxheVdpZHRoICogMC40NDtcbiAgICBjb25zdCBoZWFkWSA9IHRydWNrRGVja1kgLSBhY3RpdmVUcnVjay5kaXNwbGF5SGVpZ2h0ICogMC4yNDtcbiAgICBmeC5maWxsU3R5bGUoMHhmZmY0YjgsIDAuMTYpO1xuICAgIGZ4LmZpbGxUcmlhbmdsZShoZWFkWCwgaGVhZFksIGhlYWRYICsgOTUsIGhlYWRZIC0gMjIsIGhlYWRYICsgOTUsIGhlYWRZICsgMTgpO1xuXG4gICAgLy8gT3ZlcnNpemVkIHRydWNrIGZsYXNoaW5nIGFtYmVyIHJvb2YgYmVhY29uXG4gICAgaWYgKGlzSGVhdnkpIHtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy50aW1lQWNjICogMTYpO1xuICAgICAgY29uc3QgYmVhY29uWCA9IHRydWNrWCArIGFjdGl2ZVRydWNrLmRpc3BsYXlXaWR0aCAqIDAuMzE7XG4gICAgICBjb25zdCBiZWFjb25ZID0gdHJ1Y2tEZWNrWSAtIGFjdGl2ZVRydWNrLmRpc3BsYXlIZWlnaHQgKiAwLjg0O1xuICAgICAgZnguZmlsbFN0eWxlKDB4ZmZiZTNkLCAwLjM1ICsgcHVsc2UgKiAwLjUpO1xuICAgICAgZnguZmlsbENpcmNsZShiZWFjb25YLCBiZWFjb25ZLCA4ICsgcHVsc2UgKiA4KTtcbiAgICB9XG5cbiAgICAvLyA3LiBSZW5kZXIgd2VsZCAvIGZhaWx1cmUgc3BhcmtzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuc3BhcmtzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBmeC5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEpO1xuICAgICAgZnguZmlsbENpcmNsZShwLngsIHAueSwgcC5zaXplICogKDAuNSArIGFscGhhICogMC41KSk7XG4gICAgfVxuXG4gICAgLy8gOC4gRnVsbHNjcmVlbiBzdWJ0bGUgcmVkIHdhcm5pbmcgZmxhc2ggb24gZmFpbHVyZVxuICAgIGlmICh0aGlzLnJlZEZsYXNoQWxwaGEgPiAwLjAxKSB7XG4gICAgICBmeC5maWxsU3R5bGUoMHhmZjJhMmEsIHRoaXMucmVkRmxhc2hBbHBoYSAqIDAuMjIpO1xuICAgICAgZnguZmlsbFJlY3QoMCwgMCwgdywgdGhpcy52aWV3SCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5idXMuZW1pdCgnc3RhdGVDaGFuZ2VkJywgdGhpcy5nZXRTbmFwc2hvdCgpLCB0aGlzLmdldEN1cnJlbnRXYXZlKCkpO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHR5cGUgeyBBY3RpdmVCZWFtLCBTZW50ZW5jZVByb21wdCwgVHJ1Y2tXYXZlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgVE9UQUxfV0FWRVMgPSAxMDtcbmV4cG9ydCBjb25zdCBIRUFWWV9XQVZFX05VTUJFUlMgPSBuZXcgU2V0KFs0LCA3LCAxMF0pO1xuXG4vKipcbiAqIEN1cmF0ZWQgR3JhZGUgMi01IGdyYW1tYXIgYmFuayBjb3ZlcmluZzpcbiAqIC0gQ29tcGxldGUgc2VudGVuY2VzIChiYWxhbmNlZCBTdWJqZWN0ICsgUHJlZGljYXRlKVxuICogLSBNaXNzaW5nLVN1YmplY3QgZnJhZ21lbnRzXG4gKiAtIE1pc3NpbmctUHJlZGljYXRlIGZyYWdtZW50c1xuICogLSBSdW4tb24gc2VudGVuY2VzICh0d28gZnVzZWQgaW5kZXBlbmRlbnQgY2xhdXNlcylcbiAqL1xuY29uc3QgQ09NUExFVEVfQkFOSzogU2VudGVuY2VQcm9tcHRbXSA9IFtcbiAge1xuICAgIGlkOiAnY29tcF8xJyxcbiAgICBraW5kOiAnY29tcGxldGUnLFxuICAgIGxlZnRUZXh0OiAnVGhlIHN0ZWVsIGJyaWRnZScsXG4gICAgcmlnaHRUZXh0OiAnc3BhbnMgdGhlIGRlZXAgY2FueW9uLicsXG4gICAgcGxhdGVzOiBbXSxcbiAgICBmYWlsdXJlU3VtbWFyeTogJ0JhbGFuY2VkIGNvbXBsZXRlIHNlbnRlbmNlLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NvbXBfMicsXG4gICAga2luZDogJ2NvbXBsZXRlJyxcbiAgICBsZWZ0VGV4dDogJ091ciBzY2llbmNlIGNsYXNzJyxcbiAgICByaWdodFRleHQ6ICdidWlsdCBhIHdvb2RlbiBtb2RlbCB0b3dlci4nLFxuICAgIHBsYXRlczogW10sXG4gICAgZmFpbHVyZVN1bW1hcnk6ICdCYWxhbmNlZCBjb21wbGV0ZSBzZW50ZW5jZS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb21wXzMnLFxuICAgIGtpbmQ6ICdjb21wbGV0ZScsXG4gICAgbGVmdFRleHQ6ICdUaHJlZSBicmlnaHQgZWFnbGVzJyxcbiAgICByaWdodFRleHQ6ICdzb2FyZWQgYWJvdmUgdGhlIGJsdWUgcml2ZXIuJyxcbiAgICBwbGF0ZXM6IFtdLFxuICAgIGZhaWx1cmVTdW1tYXJ5OiAnQmFsYW5jZWQgY29tcGxldGUgc2VudGVuY2UuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29tcF80JyxcbiAgICBraW5kOiAnY29tcGxldGUnLFxuICAgIGxlZnRUZXh0OiAnVGhlIGNoZWVyZnVsIGVuZ2luZWVyJyxcbiAgICByaWdodFRleHQ6ICdjaGVja2VkIGV2ZXJ5IGhlYXZ5IGJvbHQuJyxcbiAgICBwbGF0ZXM6IFtdLFxuICAgIGZhaWx1cmVTdW1tYXJ5OiAnQmFsYW5jZWQgY29tcGxldGUgc2VudGVuY2UuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29tcF81JyxcbiAgICBraW5kOiAnY29tcGxldGUnLFxuICAgIGxlZnRUZXh0OiAnQSBzaGlueSByZWQgdHJhaW4nLFxuICAgIHJpZ2h0VGV4dDogJ3J1bWJsZWQgcGFzdCB0aGUgdGFsbCBjbGlmZnMuJyxcbiAgICBwbGF0ZXM6IFtdLFxuICAgIGZhaWx1cmVTdW1tYXJ5OiAnQmFsYW5jZWQgY29tcGxldGUgc2VudGVuY2UuJyxcbiAgfSxcbl07XG5cbmNvbnN0IEZSQUdNRU5UX1NVQkpFQ1RfQkFOSzogU2VudGVuY2VQcm9tcHRbXSA9IFtcbiAge1xuICAgIGlkOiAnZnN1Yl8xJyxcbiAgICBraW5kOiAnZnJhZ21lbnRfc3ViamVjdCcsXG4gICAgbGVmdFRleHQ6ICcnLFxuICAgIHJpZ2h0VGV4dDogJ3JhY2VkIGFjcm9zcyB0aGUgc3VzcGVuc2lvbiBicmlkZ2UuJyxcbiAgICBwbGF0ZXM6IFtcbiAgICAgIHsgaWQ6ICdwMScsIHRleHQ6ICdUaGUgeWVsbG93IGRlbGl2ZXJ5IHRydWNrJywgcm9sZTogJ3N1YmplY3QnLCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdwMicsIHRleHQ6ICdwYWludGVkIHRoZSBzdGVlbCByYWlscycsIHJvbGU6ICdwcmVkaWNhdGUnLCBpc0NvcnJlY3Q6IGZhbHNlLCB3cm9uZ1JlYXNvbjogJ1RoYXQgaXMgYSBQcmVkaWNhdGUgKGFjdGlvbikuIEFkZCBhIFN1YmplY3QgKHdoby93aGF0KSEnIH0sXG4gICAgICB7IGlkOiAncDMnLCB0ZXh0OiAnanVtcGVkIG92ZXIgdGhlIHB1ZGRsZScsIHJvbGU6ICdwcmVkaWNhdGUnLCBpc0NvcnJlY3Q6IGZhbHNlLCB3cm9uZ1JlYXNvbjogJ1RoYXQgaXMgYW4gYWN0aW9uLiBQaWNrIGEgU3ViamVjdCAod2hvL3doYXQpIScgfSxcbiAgICBdLFxuICAgIGZhaWx1cmVTdW1tYXJ5OiAnRlJBR01FTlQhIE1pc3NpbmcgYSBTdWJqZWN0ICh3aG8gb3Igd2hhdCkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZnN1Yl8yJyxcbiAgICBraW5kOiAnZnJhZ21lbnRfc3ViamVjdCcsXG4gICAgbGVmdFRleHQ6ICcnLFxuICAgIHJpZ2h0VGV4dDogJ21lYXN1cmVkIHRoZSBjYW55b24gd2l0aCBhIGJsdWVwcmludC4nLFxuICAgIHBsYXRlczogW1xuICAgICAgeyBpZDogJ3AxJywgdGV4dDogJ1RoZSBicmlkZ2UgaW5zcGVjdG9yJywgcm9sZTogJ3N1YmplY3QnLCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdwMicsIHRleHQ6ICd0aWdodGVuZWQgdGhlIHRoaWNrIGNhYmxlcycsIHJvbGU6ICdwcmVkaWNhdGUnLCBpc0NvcnJlY3Q6IGZhbHNlLCB3cm9uZ1JlYXNvbjogJ1RoYXQgaXMgYSBQcmVkaWNhdGUuIFlvdSBuZWVkIGEgU3ViamVjdCEnIH0sXG4gICAgICB7IGlkOiAncDMnLCB0ZXh0OiAnc3BhcmtsZWQgaW4gdGhlIHN1bmxpZ2h0Jywgcm9sZTogJ3ByZWRpY2F0ZScsIGlzQ29ycmVjdDogZmFsc2UsIHdyb25nUmVhc29uOiAnTmVlZCBhIFN1YmplY3QgKHdoby93aGF0KSBvbiB0aGUgbGVmdCEnIH0sXG4gICAgXSxcbiAgICBmYWlsdXJlU3VtbWFyeTogJ0ZSQUdNRU5UISBNaXNzaW5nIGEgU3ViamVjdCAod2hvIG9yIHdoYXQpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZzdWJfMycsXG4gICAga2luZDogJ2ZyYWdtZW50X3N1YmplY3QnLFxuICAgIGxlZnRUZXh0OiAnJyxcbiAgICByaWdodFRleHQ6ICdiYXJrZWQgaGFwcGlseSBhdCB0aGUgcGFzc2luZyBiYXJnZS4nLFxuICAgIHBsYXRlczogW1xuICAgICAgeyBpZDogJ3AxJywgdGV4dDogJ1RoZSBwbGF5ZnVsIHB1cHB5Jywgcm9sZTogJ3N1YmplY3QnLCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdwMicsIHRleHQ6ICdjaGFzZWQgdGhlIGZsb2F0aW5nIGxlYXZlcycsIHJvbGU6ICdwcmVkaWNhdGUnLCBpc0NvcnJlY3Q6IGZhbHNlLCB3cm9uZ1JlYXNvbjogJ1RoYXQgaXMgYSBQcmVkaWNhdGUuIFBpY2sgd2hvIGJhcmtlZCEnIH0sXG4gICAgICB7IGlkOiAncDMnLCB0ZXh0OiAnd2FnZ2VkIGl0cyBmbHVmZnkgdGFpbCcsIHJvbGU6ICdwcmVkaWNhdGUnLCBpc0NvcnJlY3Q6IGZhbHNlLCB3cm9uZ1JlYXNvbjogJ1RoYXQgaXMgYW4gYWN0aW9uLiBDaG9vc2UgYSBTdWJqZWN0IScgfSxcbiAgICBdLFxuICAgIGZhaWx1cmVTdW1tYXJ5OiAnRlJBR01FTlQhIE1pc3NpbmcgYSBTdWJqZWN0ICh3aG8gb3Igd2hhdCkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZnN1Yl80JyxcbiAgICBraW5kOiAnZnJhZ21lbnRfc3ViamVjdCcsXG4gICAgbGVmdFRleHQ6ICcnLFxuICAgIHJpZ2h0VGV4dDogJ2dsb3dlZCBicmlnaHRseSBpbiB0aGUgbmlnaHQgc2t5LicsXG4gICAgcGxhdGVzOiBbXG4gICAgICB7IGlkOiAncDEnLCB0ZXh0OiAnVGhlIHNpbHZlciBmdWxsIG1vb24nLCByb2xlOiAnc3ViamVjdCcsIGlzQ29ycmVjdDogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ3AyJywgdGV4dDogJ2RyaWZ0ZWQgcGFzdCB0aGUgbW91bnRhaW5zJywgcm9sZTogJ3ByZWRpY2F0ZScsIGlzQ29ycmVjdDogZmFsc2UsIHdyb25nUmVhc29uOiAnVGhhdCBpcyBhIFByZWRpY2F0ZS4gUGljayB3aGF0IGdsb3dlZCEnIH0sXG4gICAgICB7IGlkOiAncDMnLCB0ZXh0OiAndHdpbmtsZWQgb3ZlciB0aGUgdmFsbGV5Jywgcm9sZTogJ3ByZWRpY2F0ZScsIGlzQ29ycmVjdDogZmFsc2UsIHdyb25nUmVhc29uOiAnTmVlZCBhIFN1YmplY3QgKHdoby93aGF0KSEnIH0sXG4gICAgXSxcbiAgICBmYWlsdXJlU3VtbWFyeTogJ0ZSQUdNRU5UISBNaXNzaW5nIGEgU3ViamVjdCAod2hvIG9yIHdoYXQpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZzdWJfNScsXG4gICAga2luZDogJ2ZyYWdtZW50X3N1YmplY3QnLFxuICAgIGxlZnRUZXh0OiAnJyxcbiAgICByaWdodFRleHQ6ICdsaWZ0ZWQgdGhlIGdpYW50IHN0ZWVsIGJlYW0gc21vb3RobHkuJyxcbiAgICBwbGF0ZXM6IFtcbiAgICAgIHsgaWQ6ICdwMScsIHRleHQ6ICdUaGUgdGFsbCBvcmFuZ2UgY3JhbmUnLCByb2xlOiAnc3ViamVjdCcsIGlzQ29ycmVjdDogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ3AyJywgdGV4dDogJ2NsYW5rZWQgbG91ZGx5IGluIHRoZSB3aW5kJywgcm9sZTogJ3ByZWRpY2F0ZScsIGlzQ29ycmVjdDogZmFsc2UsIHdyb25nUmVhc29uOiAnVGhhdCBpcyBhIFByZWRpY2F0ZS4gQWRkIGEgU3ViamVjdCEnIH0sXG4gICAgICB7IGlkOiAncDMnLCB0ZXh0OiAnc3d1bmcgdG93YXJkIHRoZSB0b3dlcicsIHJvbGU6ICdwcmVkaWNhdGUnLCBpc0NvcnJlY3Q6IGZhbHNlLCB3cm9uZ1JlYXNvbjogJ0Nob29zZSBhIFN1YmplY3QgKHdoby93aGF0KSEnIH0sXG4gICAgXSxcbiAgICBmYWlsdXJlU3VtbWFyeTogJ0ZSQUdNRU5UISBNaXNzaW5nIGEgU3ViamVjdCAod2hvIG9yIHdoYXQpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZzdWJfNicsXG4gICAga2luZDogJ2ZyYWdtZW50X3N1YmplY3QnLFxuICAgIGxlZnRUZXh0OiAnJyxcbiAgICByaWdodFRleHQ6ICdjaGVlcmVkIHdoZW4gdGhlIHJvYm90IGZpbmlzaGVkIHRoZSBtYXplLicsXG4gICAgcGxhdGVzOiBbXG4gICAgICB7IGlkOiAncDEnLCB0ZXh0OiAnVGhlIGZvdXJ0aC1ncmFkZSBzdHVkZW50cycsIHJvbGU6ICdzdWJqZWN0JywgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgICB7IGlkOiAncDInLCB0ZXh0OiAnY2xhcHBlZCB0aGVpciBoYW5kcyBsb3VkbHknLCByb2xlOiAncHJlZGljYXRlJywgaXNDb3JyZWN0OiBmYWxzZSwgd3JvbmdSZWFzb246ICdUaGF0IGlzIGFuIGFjdGlvbi4gUGljayBhIFN1YmplY3QhJyB9LFxuICAgICAgeyBpZDogJ3AzJywgdGV4dDogJ2J1aWx0IHRoZSB3aW5uaW5nIHJvYm90Jywgcm9sZTogJ3ByZWRpY2F0ZScsIGlzQ29ycmVjdDogZmFsc2UsIHdyb25nUmVhc29uOiAnTmVlZCBhIFN1YmplY3QgKHdoby93aGF0KSEnIH0sXG4gICAgXSxcbiAgICBmYWlsdXJlU3VtbWFyeTogJ0ZSQUdNRU5UISBNaXNzaW5nIGEgU3ViamVjdCAod2hvIG9yIHdoYXQpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZzdWJfNycsXG4gICAga2luZDogJ2ZyYWdtZW50X3N1YmplY3QnLFxuICAgIGxlZnRUZXh0OiAnJyxcbiAgICByaWdodFRleHQ6ICdzcGxhc2hlZCBkb3duIHRoZSByb2NreSB3YXRlcmZhbGwuJyxcbiAgICBwbGF0ZXM6IFtcbiAgICAgIHsgaWQ6ICdwMScsIHRleHQ6ICdUaGUgcnVzaGluZyBjb2xkIHdhdGVyJywgcm9sZTogJ3N1YmplY3QnLCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdwMicsIHRleHQ6ICdmb2FtZWQgYXJvdW5kIHRoZSBzdG9uZXMnLCByb2xlOiAncHJlZGljYXRlJywgaXNDb3JyZWN0OiBmYWxzZSwgd3JvbmdSZWFzb246ICdUaGF0IGlzIGEgUHJlZGljYXRlLiBDaG9vc2UgYSBTdWJqZWN0IScgfSxcbiAgICAgIHsgaWQ6ICdwMycsIHRleHQ6ICdlY2hvZWQgdGhyb3VnaCB0aGUgZ29yZ2UnLCByb2xlOiAncHJlZGljYXRlJywgaXNDb3JyZWN0OiBmYWxzZSwgd3JvbmdSZWFzb246ICdOZWVkIGEgU3ViamVjdCAod2hvL3doYXQpIScgfSxcbiAgICBdLFxuICAgIGZhaWx1cmVTdW1tYXJ5OiAnRlJBR01FTlQhIE1pc3NpbmcgYSBTdWJqZWN0ICh3aG8gb3Igd2hhdCkuJyxcbiAgfSxcbl07XG5cbmNvbnN0IEZSQUdNRU5UX1BSRURJQ0FURV9CQU5LOiBTZW50ZW5jZVByb21wdFtdID0gW1xuICB7XG4gICAgaWQ6ICdmcHJlZF8xJyxcbiAgICBraW5kOiAnZnJhZ21lbnRfcHJlZGljYXRlJyxcbiAgICBsZWZ0VGV4dDogJ1RoZSBoZWF2eSBjYXJnbyB0cnVjaycsXG4gICAgcmlnaHRUZXh0OiAnJyxcbiAgICBwbGF0ZXM6IFtcbiAgICAgIHsgaWQ6ICdwMScsIHRleHQ6ICdjYXJyaWVkIHN0ZWVsIGJlYW1zIHNhZmVseS4nLCByb2xlOiAncHJlZGljYXRlJywgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgICB7IGlkOiAncDInLCB0ZXh0OiAndGhlIHRhbGwgc3VzcGVuc2lvbiB0b3dlcicsIHJvbGU6ICdzdWJqZWN0JywgaXNDb3JyZWN0OiBmYWxzZSwgd3JvbmdSZWFzb246ICdUaGF0IGlzIGEgU3ViamVjdC4gQWRkIGEgUHJlZGljYXRlIChhY3Rpb24pIScgfSxcbiAgICAgIHsgaWQ6ICdwMycsIHRleHQ6ICdhIGJ1c3kgY2FueW9uIGhpZ2h3YXknLCByb2xlOiAnc3ViamVjdCcsIGlzQ29ycmVjdDogZmFsc2UsIHdyb25nUmVhc29uOiAnTmVlZCBhbiBhY3Rpb24gKFByZWRpY2F0ZSkgb24gdGhlIHJpZ2h0IScgfSxcbiAgICBdLFxuICAgIGZhaWx1cmVTdW1tYXJ5OiAnRlJBR01FTlQhIE1pc3NpbmcgYSBQcmVkaWNhdGUgKGFjdGlvbi9zdGF0ZSkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZnByZWRfMicsXG4gICAga2luZDogJ2ZyYWdtZW50X3ByZWRpY2F0ZScsXG4gICAgbGVmdFRleHQ6ICdUd28gY3VyaW91cyBzcXVpcnJlbHMnLFxuICAgIHJpZ2h0VGV4dDogJycsXG4gICAgcGxhdGVzOiBbXG4gICAgICB7IGlkOiAncDEnLCB0ZXh0OiAnc2NhbXBlcmVkIHVwIHRoZSBvYWsgdHJlZS4nLCByb2xlOiAncHJlZGljYXRlJywgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgICB7IGlkOiAncDInLCB0ZXh0OiAnYSBiYXNrZXQgb2YgY3J1bmNoeSBhY29ybnMnLCByb2xlOiAnc3ViamVjdCcsIGlzQ29ycmVjdDogZmFsc2UsIHdyb25nUmVhc29uOiAnVGhhdCBpcyBhIFN1YmplY3QuIFBpY2sgYW4gYWN0aW9uIChQcmVkaWNhdGUpIScgfSxcbiAgICAgIHsgaWQ6ICdwMycsIHRleHQ6ICd0aGUgc3VubnkgcGFyayB0cmFpbCcsIHJvbGU6ICdzdWJqZWN0JywgaXNDb3JyZWN0OiBmYWxzZSwgd3JvbmdSZWFzb246ICdBZGQgYSBQcmVkaWNhdGUgdGVsbGluZyB3aGF0IHRoZXkgZGlkIScgfSxcbiAgICBdLFxuICAgIGZhaWx1cmVTdW1tYXJ5OiAnRlJBR01FTlQhIE1pc3NpbmcgYSBQcmVkaWNhdGUgKGFjdGlvbi9zdGF0ZSkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZnByZWRfMycsXG4gICAga2luZDogJ2ZyYWdtZW50X3ByZWRpY2F0ZScsXG4gICAgbGVmdFRleHQ6ICdNeSBjbGV2ZXIgbGl0dGxlIHNpc3RlcicsXG4gICAgcmlnaHRUZXh0OiAnJyxcbiAgICBwbGF0ZXM6IFtcbiAgICAgIHsgaWQ6ICdwMScsIHRleHQ6ICdzb2x2ZWQgdGhlIHRyaWNreSBicmlkZ2UgcHV6emxlLicsIHJvbGU6ICdwcmVkaWNhdGUnLCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdwMicsIHRleHQ6ICdoZXIgYmx1ZSBkcmFmdGluZyBwZW5jaWwnLCByb2xlOiAnc3ViamVjdCcsIGlzQ29ycmVjdDogZmFsc2UsIHdyb25nUmVhc29uOiAnVGhhdCBpcyBhIFN1YmplY3QuIEFkZCBhIFByZWRpY2F0ZSAoYWN0aW9uKSEnIH0sXG4gICAgICB7IGlkOiAncDMnLCB0ZXh0OiAnYSBzdGFjayBvZiBjbGVhbiBwYXBlcicsIHJvbGU6ICdzdWJqZWN0JywgaXNDb3JyZWN0OiBmYWxzZSwgd3JvbmdSZWFzb246ICdOZWVkIGEgUHJlZGljYXRlICh3aGF0IHNoZSBkaWQpIScgfSxcbiAgICBdLFxuICAgIGZhaWx1cmVTdW1tYXJ5OiAnRlJBR01FTlQhIE1pc3NpbmcgYSBQcmVkaWNhdGUgKGFjdGlvbi9zdGF0ZSkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZnByZWRfNCcsXG4gICAga2luZDogJ2ZyYWdtZW50X3ByZWRpY2F0ZScsXG4gICAgbGVmdFRleHQ6ICdUaGUgYnJpZ2h0IGdyZWVuIHdlbGQgc3BhcmtzJyxcbiAgICByaWdodFRleHQ6ICcnLFxuICAgIHBsYXRlczogW1xuICAgICAgeyBpZDogJ3AxJywgdGV4dDogJ2xpdCB1cCB0aGUgc3RlZWwgdHJ1c3MuJywgcm9sZTogJ3ByZWRpY2F0ZScsIGlzQ29ycmVjdDogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ3AyJywgdGV4dDogJ2Egc3R1cmR5IGlyb24gZ2lyZGVyJywgcm9sZTogJ3N1YmplY3QnLCBpc0NvcnJlY3Q6IGZhbHNlLCB3cm9uZ1JlYXNvbjogJ1RoYXQgaXMgYSBTdWJqZWN0LiBQaWNrIGEgUHJlZGljYXRlIScgfSxcbiAgICAgIHsgaWQ6ICdwMycsIHRleHQ6ICd0aGUgaW5zcGVjdG9yIGluIHRoZSBoYXJkIGhhdCcsIHJvbGU6ICdzdWJqZWN0JywgaXNDb3JyZWN0OiBmYWxzZSwgd3JvbmdSZWFzb246ICdOZWVkIGFuIGFjdGlvbiAoUHJlZGljYXRlKSBvbiB0aGUgcmlnaHQhJyB9LFxuICAgIF0sXG4gICAgZmFpbHVyZVN1bW1hcnk6ICdGUkFHTUVOVCEgTWlzc2luZyBhIFByZWRpY2F0ZSAoYWN0aW9uL3N0YXRlKS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmcHJlZF81JyxcbiAgICBraW5kOiAnZnJhZ21lbnRfcHJlZGljYXRlJyxcbiAgICBsZWZ0VGV4dDogJ0EgY29sb3JmdWwgaG90LWFpciBiYWxsb29uJyxcbiAgICByaWdodFRleHQ6ICcnLFxuICAgIHBsYXRlczogW1xuICAgICAgeyBpZDogJ3AxJywgdGV4dDogJ2Zsb2F0ZWQgZ2VudGx5IG92ZXIgdGhlIGNhbnlvbi4nLCByb2xlOiAncHJlZGljYXRlJywgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgICB7IGlkOiAncDInLCB0ZXh0OiAndGhlIGNyaXNwIG1vcm5pbmcgYnJlZXplJywgcm9sZTogJ3N1YmplY3QnLCBpc0NvcnJlY3Q6IGZhbHNlLCB3cm9uZ1JlYXNvbjogJ1RoYXQgaXMgYSBTdWJqZWN0LiBBZGQgYSBQcmVkaWNhdGUhJyB9LFxuICAgICAgeyBpZDogJ3AzJywgdGV4dDogJ2ZpdmUgZmx1ZmZ5IHdoaXRlIGNsb3VkcycsIHJvbGU6ICdzdWJqZWN0JywgaXNDb3JyZWN0OiBmYWxzZSwgd3JvbmdSZWFzb246ICdQaWNrIGEgUHJlZGljYXRlIChhY3Rpb24vc3RhdGUpIScgfSxcbiAgICBdLFxuICAgIGZhaWx1cmVTdW1tYXJ5OiAnRlJBR01FTlQhIE1pc3NpbmcgYSBQcmVkaWNhdGUgKGFjdGlvbi9zdGF0ZSkuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZnByZWRfNicsXG4gICAga2luZDogJ2ZyYWdtZW50X3ByZWRpY2F0ZScsXG4gICAgbGVmdFRleHQ6ICdUaGUgZ29hbGllIG9uIG91ciB0ZWFtJyxcbiAgICByaWdodFRleHQ6ICcnLFxuICAgIHBsYXRlczogW1xuICAgICAgeyBpZDogJ3AxJywgdGV4dDogJ2Jsb2NrZWQgdGhlIGZhc3Qgc29jY2VyIHNob3QuJywgcm9sZTogJ3ByZWRpY2F0ZScsIGlzQ29ycmVjdDogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ3AyJywgdGV4dDogJ2EgYnJhbmQgbmV3IHNvY2NlciBiYWxsJywgcm9sZTogJ3N1YmplY3QnLCBpc0NvcnJlY3Q6IGZhbHNlLCB3cm9uZ1JlYXNvbjogJ1RoYXQgaXMgYSBTdWJqZWN0LiBBZGQgYSBQcmVkaWNhdGUhJyB9LFxuICAgICAgeyBpZDogJ3AzJywgdGV4dDogJ3RoZSBjaGVlcmluZyBjcm93ZCcsIHJvbGU6ICdzdWJqZWN0JywgaXNDb3JyZWN0OiBmYWxzZSwgd3JvbmdSZWFzb246ICdOZWVkIGFuIGFjdGlvbiAoUHJlZGljYXRlKSEnIH0sXG4gICAgXSxcbiAgICBmYWlsdXJlU3VtbWFyeTogJ0ZSQUdNRU5UISBNaXNzaW5nIGEgUHJlZGljYXRlIChhY3Rpb24vc3RhdGUpLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZwcmVkXzcnLFxuICAgIGtpbmQ6ICdmcmFnbWVudF9wcmVkaWNhdGUnLFxuICAgIGxlZnRUZXh0OiAnT3VyIG5laWdoYm9yaG9vZCBsaWJyYXJ5JyxcbiAgICByaWdodFRleHQ6ICcnLFxuICAgIHBsYXRlczogW1xuICAgICAgeyBpZDogJ3AxJywgdGV4dDogJ29wZW5zIGVhcmx5IGV2ZXJ5IFNhdHVyZGF5LicsIHJvbGU6ICdwcmVkaWNhdGUnLCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdwMicsIHRleHQ6ICdyb3dzIG9mIGFkdmVudHVyZSBib29rcycsIHJvbGU6ICdzdWJqZWN0JywgaXNDb3JyZWN0OiBmYWxzZSwgd3JvbmdSZWFzb246ICdUaGF0IGlzIGEgU3ViamVjdC4gUGljayBhIFByZWRpY2F0ZSEnIH0sXG4gICAgICB7IGlkOiAncDMnLCB0ZXh0OiAndGhlIHF1aWV0IHJlYWRpbmcgY29ybmVyJywgcm9sZTogJ3N1YmplY3QnLCBpc0NvcnJlY3Q6IGZhbHNlLCB3cm9uZ1JlYXNvbjogJ0FkZCBhIFByZWRpY2F0ZSAoYWN0aW9uL3N0YXRlKSEnIH0sXG4gICAgXSxcbiAgICBmYWlsdXJlU3VtbWFyeTogJ0ZSQUdNRU5UISBNaXNzaW5nIGEgUHJlZGljYXRlIChhY3Rpb24vc3RhdGUpLicsXG4gIH0sXG5dO1xuXG5jb25zdCBSVU5PTl9CQU5LOiBTZW50ZW5jZVByb21wdFtdID0gW1xuICB7XG4gICAgaWQ6ICdydW5fMScsXG4gICAga2luZDogJ3J1bm9uJyxcbiAgICBsZWZ0VGV4dDogJ1RoZSBjcmFuZSBsaWZ0ZWQgdGhlIGdpcmRlcicsXG4gICAgcmlnaHRUZXh0OiAndGhlIGNyZXcgY2hlZXJlZCBsb3VkbHkuJyxcbiAgICBwbGF0ZXM6IFtcbiAgICAgIHsgaWQ6ICdzMScsIHRleHQ6ICcuJywgcm9sZTogJ3NwbGl0JywgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgICB7IGlkOiAnczInLCB0ZXh0OiAnLCBhbmQnLCByb2xlOiAnc3BsaXQnLCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdzMycsIHRleHQ6ICcsIGJ1dCcsIHJvbGU6ICdzcGxpdCcsIGlzQ29ycmVjdDogZmFsc2UsIHdyb25nUmVhc29uOiAnQm90aCBpZGVhcyBhZ3JlZVx1MjAxNHVzZSBhIFBlcmlvZCAoLikgb3IgXCIsIGFuZFwiIScgfSxcbiAgICBdLFxuICAgIGZhaWx1cmVTdW1tYXJ5OiAnUlVOLU9OISBTcGxpdCB0aGUgdHdvIGZ1c2VkIGNsYXVzZXMgd2l0aCBcIi5cIiBvciBcIiwgYW5kXCIuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncnVuXzInLFxuICAgIGtpbmQ6ICdydW5vbicsXG4gICAgbGVmdFRleHQ6ICdUaGUgd2luZCBibGV3IGZpZXJjZWx5JyxcbiAgICByaWdodFRleHQ6ICd0aGUgc3R1cmR5IGJyaWRnZSBoZWxkIGZpcm0uJyxcbiAgICBwbGF0ZXM6IFtcbiAgICAgIHsgaWQ6ICdzMScsIHRleHQ6ICcuJywgcm9sZTogJ3NwbGl0JywgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgICB7IGlkOiAnczInLCB0ZXh0OiAnLCBidXQnLCByb2xlOiAnc3BsaXQnLCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdzMycsIHRleHQ6ICcsIGFuZCcsIHJvbGU6ICdzcGxpdCcsIGlzQ29ycmVjdDogZmFsc2UsIHdyb25nUmVhc29uOiAnVGhlc2UgdHdvIGlkZWFzIGNvbnRyYXN0XHUyMDE0dXNlIFwiLlwiIG9yIFwiLCBidXRcIiEnIH0sXG4gICAgXSxcbiAgICBmYWlsdXJlU3VtbWFyeTogJ1JVTi1PTiEgU3BsaXQgdGhlIHR3byBmdXNlZCBjbGF1c2VzIHdpdGggXCIuXCIgb3IgXCIsIGJ1dFwiLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3J1bl8zJyxcbiAgICBraW5kOiAncnVub24nLFxuICAgIGxlZnRUZXh0OiAnTWF5YSBkcmV3IHRoZSBibHVlcHJpbnQnLFxuICAgIHJpZ2h0VGV4dDogJ0xlbyBjaGVja2VkIHRoZSBzdGVlbCBjYWJsZXMuJyxcbiAgICBwbGF0ZXM6IFtcbiAgICAgIHsgaWQ6ICdzMScsIHRleHQ6ICcuJywgcm9sZTogJ3NwbGl0JywgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgICB7IGlkOiAnczInLCB0ZXh0OiAnLCBhbmQnLCByb2xlOiAnc3BsaXQnLCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdzMycsIHRleHQ6ICcsIGJ1dCcsIHJvbGU6ICdzcGxpdCcsIGlzQ29ycmVjdDogZmFsc2UsIHdyb25nUmVhc29uOiAnVGhleSBhcmUgd29ya2luZyB0b2dldGhlclx1MjAxNHVzZSBcIi5cIiBvciBcIiwgYW5kXCIhJyB9LFxuICAgIF0sXG4gICAgZmFpbHVyZVN1bW1hcnk6ICdSVU4tT04hIFNwbGl0IHRoZSB0d28gZnVzZWQgY2xhdXNlcyB3aXRoIFwiLlwiIG9yIFwiLCBhbmRcIi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdydW5fNCcsXG4gICAga2luZDogJ3J1bm9uJyxcbiAgICBsZWZ0VGV4dDogJ1RoZSB0cnVjayB3YXMgdmVyeSBoZWF2eScsXG4gICAgcmlnaHRUZXh0OiAnaXQgcm9sbGVkIGFjcm9zcyBzbW9vdGhseS4nLFxuICAgIHBsYXRlczogW1xuICAgICAgeyBpZDogJ3MxJywgdGV4dDogJy4nLCByb2xlOiAnc3BsaXQnLCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdzMicsIHRleHQ6ICcsIGJ1dCcsIHJvbGU6ICdzcGxpdCcsIGlzQ29ycmVjdDogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ3MzJywgdGV4dDogJywgYW5kJywgcm9sZTogJ3NwbGl0JywgaXNDb3JyZWN0OiBmYWxzZSwgd3JvbmdSZWFzb246ICdUaGF0IGlzIGEgc3VycHJpc2luZyBjb250cmFzdFx1MjAxNHVzZSBcIi5cIiBvciBcIiwgYnV0XCIhJyB9LFxuICAgIF0sXG4gICAgZmFpbHVyZVN1bW1hcnk6ICdSVU4tT04hIFNwbGl0IHRoZSB0d28gZnVzZWQgY2xhdXNlcyB3aXRoIFwiLlwiIG9yIFwiLCBidXRcIi4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdydW5fNScsXG4gICAga2luZDogJ3J1bm9uJyxcbiAgICBsZWZ0VGV4dDogJ1JhaW4gdGFwcGVkIG9uIHRoZSByb29mJyxcbiAgICByaWdodFRleHQ6ICd0aHVuZGVyIGVjaG9lZCBpbiB0aGUgY2FueW9uLicsXG4gICAgcGxhdGVzOiBbXG4gICAgICB7IGlkOiAnczEnLCB0ZXh0OiAnLicsIHJvbGU6ICdzcGxpdCcsIGlzQ29ycmVjdDogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ3MyJywgdGV4dDogJywgYW5kJywgcm9sZTogJ3NwbGl0JywgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgICB7IGlkOiAnczMnLCB0ZXh0OiAnLCBidXQnLCByb2xlOiAnc3BsaXQnLCBpc0NvcnJlY3Q6IGZhbHNlLCB3cm9uZ1JlYXNvbjogJ0JvdGggZGVzY3JpYmUgdGhlIHN0b3JtXHUyMDE0dXNlIFwiLlwiIG9yIFwiLCBhbmRcIiEnIH0sXG4gICAgXSxcbiAgICBmYWlsdXJlU3VtbWFyeTogJ1JVTi1PTiEgU3BsaXQgdGhlIHR3byBmdXNlZCBjbGF1c2VzIHdpdGggXCIuXCIgb3IgXCIsIGFuZFwiLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3J1bl82JyxcbiAgICBraW5kOiAncnVub24nLFxuICAgIGxlZnRUZXh0OiAnV2UgcGFja2VkIG91ciBsdW5jaGVzJyxcbiAgICByaWdodFRleHQ6ICd3ZSBmb3Jnb3QgdGhlIGp1aWNlIGJveGVzLicsXG4gICAgcGxhdGVzOiBbXG4gICAgICB7IGlkOiAnczEnLCB0ZXh0OiAnLicsIHJvbGU6ICdzcGxpdCcsIGlzQ29ycmVjdDogdHJ1ZSB9LFxuICAgICAgeyBpZDogJ3MyJywgdGV4dDogJywgYnV0Jywgcm9sZTogJ3NwbGl0JywgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgICB7IGlkOiAnczMnLCB0ZXh0OiAnLCBhbmQnLCByb2xlOiAnc3BsaXQnLCBpc0NvcnJlY3Q6IGZhbHNlLCB3cm9uZ1JlYXNvbjogJ1RoZXNlIGlkZWFzIGNvbnRyYXN0XHUyMDE0dXNlIFwiLlwiIG9yIFwiLCBidXRcIiEnIH0sXG4gICAgXSxcbiAgICBmYWlsdXJlU3VtbWFyeTogJ1JVTi1PTiEgU3BsaXQgdGhlIHR3byBmdXNlZCBjbGF1c2VzIHdpdGggXCIuXCIgb3IgXCIsIGJ1dFwiLicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3J1bl83JyxcbiAgICBraW5kOiAncnVub24nLFxuICAgIGxlZnRUZXh0OiAnVGhlIHJpdmV0cyBsb2NrZWQgdGlnaHQnLFxuICAgIHJpZ2h0VGV4dDogJ3RoZSBncmVlbiBnYXVnZSBsaXQgdXAuJyxcbiAgICBwbGF0ZXM6IFtcbiAgICAgIHsgaWQ6ICdzMScsIHRleHQ6ICcuJywgcm9sZTogJ3NwbGl0JywgaXNDb3JyZWN0OiB0cnVlIH0sXG4gICAgICB7IGlkOiAnczInLCB0ZXh0OiAnLCBhbmQnLCByb2xlOiAnc3BsaXQnLCBpc0NvcnJlY3Q6IHRydWUgfSxcbiAgICAgIHsgaWQ6ICdzMycsIHRleHQ6ICcsIGJ1dCcsIHJvbGU6ICdzcGxpdCcsIGlzQ29ycmVjdDogZmFsc2UsIHdyb25nUmVhc29uOiAnT25lIGV2ZW50IGZvbGxvd3MgdGhlIG90aGVyXHUyMDE0dXNlIFwiLlwiIG9yIFwiLCBhbmRcIiEnIH0sXG4gICAgXSxcbiAgICBmYWlsdXJlU3VtbWFyeTogJ1JVTi1PTiEgU3BsaXQgdGhlIHR3byBmdXNlZCBjbGF1c2VzIHdpdGggXCIuXCIgb3IgXCIsIGFuZFwiLicsXG4gIH0sXG5dO1xuXG5mdW5jdGlvbiBzaHVmZmxlPFQ+KGFycjogVFtdKTogVFtdIHtcbiAgY29uc3QgY29weSA9IFsuLi5hcnJdO1xuICBmb3IgKGxldCBpID0gY29weS5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgIFtjb3B5W2ldLCBjb3B5W2pdXSA9IFtjb3B5W2pdLCBjb3B5W2ldXTtcbiAgfVxuICByZXR1cm4gY29weTtcbn1cblxuZnVuY3Rpb24gY2xvbmVQcm9tcHRXaXRoU2h1ZmZsZWRQbGF0ZXMocHJvbXB0OiBTZW50ZW5jZVByb21wdCk6IFNlbnRlbmNlUHJvbXB0IHtcbiAgcmV0dXJuIHtcbiAgICAuLi5wcm9tcHQsXG4gICAgcGxhdGVzOiBwcm9tcHQua2luZCA9PT0gJ3J1bm9uJyA/IFsuLi5wcm9tcHQucGxhdGVzXSA6IHNodWZmbGUocHJvbXB0LnBsYXRlcyksXG4gIH07XG59XG5cbi8qKlxuICogQnVpbGRzIGEgYmFsYW5jZWQgMTAtdHJ1Y2sgaW5zcGVjdGlvbiBzaGlmdDpcbiAqIC0gV2F2ZSAxOiBNaXNzaW5nLVN1YmplY3QgRnJhZ21lbnQgKGVhc3kgaW50cm8hKVxuICogLSBXYXZlIDI6IE1pc3NpbmctUHJlZGljYXRlIEZyYWdtZW50XG4gKiAtIFdhdmUgMzogUnVuLU9uIFNlbnRlbmNlXG4gKiAtIFdhdmUgNDogT1ZFUlNJWkVEIEhFQVZZIFRSVUNLICgyIGJlYW1zOiBGcmFnbWVudCArIFJ1bi1PbilcbiAqIC0gV2F2ZSA1OiBDb21wbGV0ZSBTZW50ZW5jZSAoYWxyZWFkeSBncmVlbi9zdGFibGUgXHUyMDE0IHZlcmlmeSAmIGNsZWFyISlcbiAqIC0gV2F2ZSA2OiBGcmFnbWVudCAoU3ViamVjdCBvciBQcmVkaWNhdGUpXG4gKiAtIFdhdmUgNzogT1ZFUlNJWkVEIEhFQVZZIFRSVUNLICgyIGJlYW1zOiBNaXNzaW5nIFN1YmplY3QgKyBNaXNzaW5nIFByZWRpY2F0ZSlcbiAqIC0gV2F2ZSA4OiBSdW4tT24gU2VudGVuY2VcbiAqIC0gV2F2ZSA5OiBDb21wbGV0ZSBTZW50ZW5jZSBvciBGcmFnbWVudFxuICogLSBXYXZlIDEwOiBGSU5BTCBPVkVSU0laRUQgSEVBVlkgVFJVQ0sgKDIgYmVhbXM6IEZyYWdtZW50ICsgUnVuLU9uKVxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVTaGlmdFdhdmVzKCk6IFRydWNrV2F2ZVtdIHtcbiAgY29uc3QgY29tcGxldGVzID0gc2h1ZmZsZShDT01QTEVURV9CQU5LKTtcbiAgY29uc3QgZlN1YnMgPSBzaHVmZmxlKEZSQUdNRU5UX1NVQkpFQ1RfQkFOSyk7XG4gIGNvbnN0IGZQcmVkcyA9IHNodWZmbGUoRlJBR01FTlRfUFJFRElDQVRFX0JBTkspO1xuICBjb25zdCBydW5vbnMgPSBzaHVmZmxlKFJVTk9OX0JBTkspO1xuXG4gIGxldCBjaSA9IDA7XG4gIGxldCBzaSA9IDA7XG4gIGxldCBwaSA9IDA7XG4gIGxldCByaSA9IDA7XG5cbiAgY29uc3QgdGFrZUNvbXBsZXRlID0gKCkgPT4gY2xvbmVQcm9tcHRXaXRoU2h1ZmZsZWRQbGF0ZXMoY29tcGxldGVzW2NpKysgJSBjb21wbGV0ZXMubGVuZ3RoXSk7XG4gIGNvbnN0IHRha2VGU3ViID0gKCkgPT4gY2xvbmVQcm9tcHRXaXRoU2h1ZmZsZWRQbGF0ZXMoZlN1YnNbc2krKyAlIGZTdWJzLmxlbmd0aF0pO1xuICBjb25zdCB0YWtlRlByZWQgPSAoKSA9PiBjbG9uZVByb21wdFdpdGhTaHVmZmxlZFBsYXRlcyhmUHJlZHNbcGkrKyAlIGZQcmVkcy5sZW5ndGhdKTtcbiAgY29uc3QgdGFrZVJ1bm9uID0gKCkgPT4gY2xvbmVQcm9tcHRXaXRoU2h1ZmZsZWRQbGF0ZXMocnVub25zW3JpKysgJSBydW5vbnMubGVuZ3RoXSk7XG5cbiAgY29uc3QgbWFrZUJlYW0gPSAoaW5kZXg6IG51bWJlciwgcHJvbXB0OiBTZW50ZW5jZVByb21wdCk6IEFjdGl2ZUJlYW0gPT4gKHtcbiAgICBpbmRleCxcbiAgICBwcm9tcHQsXG4gICAgcmVwYWlyZWQ6IHByb21wdC5raW5kID09PSAnY29tcGxldGUnLFxuICAgIGFwcHJvdmVkOiBmYWxzZSxcbiAgICBmYWlsZWQ6IGZhbHNlLFxuICB9KTtcblxuICBjb25zdCB3YXZlUGxhbnM6IFNlbnRlbmNlUHJvbXB0W11bXSA9IFtcbiAgICBbdGFrZUZTdWIoKV0sXG4gICAgW3Rha2VGUHJlZCgpXSxcbiAgICBbdGFrZVJ1bm9uKCldLFxuICAgIFt0YWtlRlN1YigpLCB0YWtlUnVub24oKV0sIC8vIFdhdmUgNDogSGVhdnlcbiAgICBbdGFrZUNvbXBsZXRlKCldLFxuICAgIFt0YWtlRlByZWQoKV0sXG4gICAgW3Rha2VGU3ViKCksIHRha2VGUHJlZCgpXSwgLy8gV2F2ZSA3OiBIZWF2eVxuICAgIFt0YWtlUnVub24oKV0sXG4gICAgW3Rha2VDb21wbGV0ZSgpXSxcbiAgICBbdGFrZUZQcmVkKCksIHRha2VSdW5vbigpXSwgLy8gV2F2ZSAxMDogRmluYWwgSGVhdnlcbiAgXTtcblxuICByZXR1cm4gd2F2ZVBsYW5zLm1hcCgocHJvbXB0cywgaWR4KSA9PiB7XG4gICAgY29uc3Qgd2F2ZU51bWJlciA9IGlkeCArIDE7XG4gICAgY29uc3QgaXNIZWF2eSA9IEhFQVZZX1dBVkVfTlVNQkVSUy5oYXMod2F2ZU51bWJlcik7XG4gICAgLy8gQ29tZm9ydGFibGUsIGZhaXIgc3BlZWQ6IH4xMy41cyBhcHByb2FjaCBmb3Igbm9ybWFsLCB+MTlzIGFwcHJvYWNoIGZvciBoZWF2eSAoMiBiZWFtcylcbiAgICAvLyBUcnVjayBoaXRzIHRoZSBzcGFuIGZhaWwgdGhyZXNob2xkIGFyb3VuZCBwcm9ncmVzcyA9IDAuNDhcbiAgICBjb25zdCBiYXNlU3BlZWQgPSBpc0hlYXZ5ID8gMC4wMjYgOiAwLjAzNiArIGlkeCAqIDAuMDAxMjtcbiAgICByZXR1cm4ge1xuICAgICAgd2F2ZU51bWJlcixcbiAgICAgIGlzSGVhdnksXG4gICAgICBiZWFtczogcHJvbXB0cy5tYXAoKHAsIGJJZHgpID0+IG1ha2VCZWFtKGJJZHgsIHApKSxcbiAgICAgIHByb2dyZXNzOiAwLFxuICAgICAgYmFzZVNwZWVkLFxuICAgICAgYm9vc3Rpbmc6IGZhbHNlLFxuICAgICAgZmFpbGVkOiBmYWxzZSxcbiAgICB9O1xuICB9KTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IEJyaWRnZVNjZW5lIH0gZnJvbSAnLi4vZ2FtZS9CcmlkZ2VTY2VuZSc7XG5pbXBvcnQgdHlwZSB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvL3NvdW5kTWFuYWdlcic7XG5pbXBvcnQgdHlwZSB7IEFjdGl2ZUJlYW0sIEdhbWVTdGF0ZVNuYXBzaG90LCBSZXBhaXJQbGF0ZSwgVHJ1Y2tXYXZlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgSHVkQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2NlbmU6IEJyaWRnZVNjZW5lO1xuICBwcml2YXRlIHNvdW5kTWdyOiBTb3VuZE1hbmFnZXI7XG5cbiAgLy8gRE9NIGVsZW1lbnRzXG4gIHByaXZhdGUgaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGh1ZEludGVncml0eSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaW50ZWdyaXR5JykhO1xuICBwcml2YXRlIGh1ZEdhdWdlUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsb2FkLWdhdWdlLXBpbGwnKSE7XG4gIHByaXZhdGUgaHVkR2F1Z2VUZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1nYXVnZS10ZXh0JykhO1xuICBwcml2YXRlIGh1ZFRydWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10cnVjaycpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBiYW5uZXJab25lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhbm5lci16b25lJykhO1xuICBwcml2YXRlIGhlYXZ5QWxlcnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGVhdnktYWxlcnQtYmFubmVyJykhO1xuICBwcml2YXRlIGhpbnRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGludC1iYW5uZXInKSE7XG5cbiAgcHJpdmF0ZSBiZWFtU3RhZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmVhbS1zdGFnZScpITtcbiAgcHJpdmF0ZSB0cmF5RG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmF5LWRvY2snKSE7XG4gIHByaXZhdGUgdHJheVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyYXktdGl0bGUnKSE7XG4gIHByaXZhdGUgdHJheUluc3RydWN0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyYXktaW5zdHJ1Y3Rpb24nKSE7XG4gIHByaXZhdGUgdHJheVBsYXRlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmF5LXBsYXRlcycpITtcbiAgcHJpdmF0ZSBkcmFnR2hvc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhZy1naG9zdCcpITtcblxuICBwcml2YXRlIHRpdGxlTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtbW9kYWwnKSE7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtbWFyeU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktbW9kYWwnKSE7XG4gIHByaXZhdGUgc3VtbWFyeUtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWtpY2tlcicpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS10aXRsZScpITtcbiAgcHJpdmF0ZSBzdW1tYXJ5U3VidGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1zdWJ0aXRsZScpITtcbiAgcHJpdmF0ZSBzdGF0U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1zY29yZScpITtcbiAgcHJpdmF0ZSBzdGF0Rml4ZWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1maXhlZCcpITtcbiAgcHJpdmF0ZSBzdGF0QWNjdXJhY3kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1hY2N1cmFjeScpITtcbiAgcHJpdmF0ZSBidG5SZXN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gSW50ZXJhY3RpdmUgZHJhZyAvIHRhcC1zZWxlY3Qgc3RhdGVcbiAgcHJpdmF0ZSBzZWxlY3RlZFBsYXRlOiB7IGJlYW1JbmRleDogbnVtYmVyOyBwbGF0ZTogUmVwYWlyUGxhdGUgfSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdnaW5nOiB7XG4gICAgYmVhbUluZGV4OiBudW1iZXI7XG4gICAgcGxhdGU6IFJlcGFpclBsYXRlO1xuICAgIHBvaW50ZXJJZDogbnVtYmVyO1xuICAgIHN0YXJ0WDogbnVtYmVyO1xuICAgIHN0YXJ0WTogbnVtYmVyO1xuICAgIG1vdmVkOiBib29sZWFuO1xuICB9IHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBsYXN0V2F2ZUtleSA9ICcnO1xuICBwcml2YXRlIGxhc3RTY3JlZW4gPSAnJztcbiAgcHJpdmF0ZSBoaW50VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBCcmlkZ2VTY2VuZSwgc291bmRNZ3I6IFNvdW5kTWFuYWdlcikge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLnNvdW5kTWdyID0gc291bmRNZ3I7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLnNvdW5kTWdyLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ01VVEVEJyA6ICdBVURJTyBPTic7XG4gICAgfSk7XG5cbiAgICAvLyBHbG9iYWwgcG9pbnRlciBtb3ZlL3VwIGZvciBzbW9vdGggbW91c2UgKyB0b3VjaCBkcmFnLWFuZC1kcm9wXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHRoaXMub25Qb2ludGVyTW92ZShlKSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChlKSA9PiB0aGlzLm9uUG9pbnRlclVwKGUpKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIChlKSA9PiB0aGlzLm9uUG9pbnRlclVwKGUpKTtcblxuICAgIC8vIFNjZW5lIGV2ZW50c1xuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCdzdGF0ZUNoYW5nZWQnLCAoc25hcHNob3QsIHdhdmUpID0+IHtcbiAgICAgIHRoaXMucmVuZGVyU3RhdGUoc25hcHNob3QsIHdhdmUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5idXMub24oJ2hpbnQnLCAobWVzc2FnZSwgdG9uZSkgPT4ge1xuICAgICAgdGhpcy5zaG93SGludChtZXNzYWdlLCB0b25lKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCdiZWFtRmFpbGVkJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaGFrZUJlYW1zKCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0hpbnQobWVzc2FnZTogc3RyaW5nLCB0b25lOiAnaW5mbycgfCAnc3VjY2VzcycgfCAnZXJyb3InKTogdm9pZCB7XG4gICAgdGhpcy5oaW50QmFubmVyLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLmhpbnRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgaWYgKHRvbmUgPT09ICdzdWNjZXNzJykge1xuICAgICAgdGhpcy5oaW50QmFubmVyLnN0eWxlLmJvcmRlckNvbG9yID0gJyMyZWU4OGEnO1xuICAgICAgdGhpcy5oaW50QmFubmVyLnN0eWxlLmNvbG9yID0gJyNkOWZmZWMnO1xuICAgIH0gZWxzZSBpZiAodG9uZSA9PT0gJ2Vycm9yJykge1xuICAgICAgdGhpcy5oaW50QmFubmVyLnN0eWxlLmJvcmRlckNvbG9yID0gJyNmZjUyNTInO1xuICAgICAgdGhpcy5oaW50QmFubmVyLnN0eWxlLmNvbG9yID0gJyNmZmQ2ZDYnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhpbnRCYW5uZXIuc3R5bGUuYm9yZGVyQ29sb3IgPSAnIzVjZTFlNic7XG4gICAgICB0aGlzLmhpbnRCYW5uZXIuc3R5bGUuY29sb3IgPSAnI2U2ZmJmZic7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuaGludFRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuaGludFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy5oaW50VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmhpbnRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmhpbnRUaW1lciA9IG51bGw7XG4gICAgfSwgNDUwMCk7XG4gIH1cblxuICBwcml2YXRlIHNoYWtlQmVhbXMoKTogdm9pZCB7XG4gICAgY29uc3QgY2FyZHMgPSB0aGlzLmJlYW1TdGFnZS5xdWVyeVNlbGVjdG9yQWxsKCcuYmVhbS1jYXJkJyk7XG4gICAgY2FyZHMuZm9yRWFjaCgoYykgPT4ge1xuICAgICAgYy5jbGFzc0xpc3QucmVtb3ZlKCdzaGFrZScpO1xuICAgICAgdm9pZCAoYyBhcyBIVE1MRWxlbWVudCkub2Zmc2V0V2lkdGg7XG4gICAgICBjLmNsYXNzTGlzdC5hZGQoJ3NoYWtlJyk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN0YXRlKHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90LCB3YXZlOiBUcnVja1dhdmUgfCBudWxsKTogdm9pZCB7XG4gICAgLy8gVXBkYXRlIG11dGUgaWNvblxuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHRoaXMuc291bmRNZ3IuaXNNdXRlZCgpID8gJ01VVEVEJyA6ICdBVURJTyBPTic7XG5cbiAgICAvLyBTY3JlZW4gdHJhbnNpdGlvbnNcbiAgICBpZiAoc25hcC5zY3JlZW4gIT09IHRoaXMubGFzdFNjcmVlbikge1xuICAgICAgdGhpcy5sYXN0U2NyZWVuID0gc25hcC5zY3JlZW47XG4gICAgICB0aGlzLnNlbGVjdGVkUGxhdGUgPSBudWxsO1xuICAgICAgdGhpcy5jYW5jZWxEcmFnKCk7XG5cbiAgICAgIGNvbnN0IGlzVGl0bGUgPSBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICAgIGNvbnN0IGlzUGxheWluZyA9IHNuYXAuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgICBjb25zdCBpc092ZXIgPSBzbmFwLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJztcblxuICAgICAgdGhpcy50aXRsZU1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICAgIHRoaXMuc3VtbWFyeU1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc092ZXIpO1xuICAgICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyk7XG4gICAgICB0aGlzLmJhbm5lclpvbmUuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyk7XG4gICAgICB0aGlzLmJlYW1TdGFnZS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNQbGF5aW5nKTtcbiAgICAgIHRoaXMudHJheURvY2suY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyk7XG5cbiAgICAgIGlmIChpc092ZXIpIHtcbiAgICAgICAgdGhpcy5yZW5kZXJTdW1tYXJ5KHNuYXApO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChzbmFwLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICF3YXZlKSByZXR1cm47XG5cbiAgICAvLyBUb3AgSFVEIHZhbHVlc1xuICAgIHRoaXMuaHVkU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zY29yZSk7XG4gICAgdGhpcy5odWRUcnVjay50ZXh0Q29udGVudCA9IGAke3NuYXAud2F2ZX0vJHtzbmFwLnRvdGFsV2F2ZXN9YDtcblxuICAgIC8vIEludGVncml0eSBib2x0c1xuICAgIHRoaXMuaHVkSW50ZWdyaXR5LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc25hcC5tYXhMaXZlczsgaSsrKSB7XG4gICAgICBjb25zdCBib2x0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgYm9sdC5jbGFzc05hbWUgPSBpIDwgc25hcC5saXZlcyA/ICdib2x0LWljb24nIDogJ2JvbHQtaWNvbiBsb3N0JztcbiAgICAgIHRoaXMuaHVkSW50ZWdyaXR5LmFwcGVuZENoaWxkKGJvbHQpO1xuICAgIH1cblxuICAgIC8vIExvYWQgR2F1Z2UgUGlsbFxuICAgIHRoaXMuaHVkR2F1Z2VQaWxsLmNsYXNzTmFtZSA9IGBodWQtcGlsbCAke3NuYXAuZ2F1Z2V9YDtcbiAgICBpZiAoc25hcC5nYXVnZSA9PT0gJ3NhZmUnKSB7XG4gICAgICB0aGlzLmh1ZEdhdWdlVGV4dC50ZXh0Q29udGVudCA9ICdMT0FEOiBCQUxBTkNFRCc7XG4gICAgfSBlbHNlIGlmIChzbmFwLmdhdWdlID09PSAnY2F1dGlvbicpIHtcbiAgICAgIHRoaXMuaHVkR2F1Z2VUZXh0LnRleHRDb250ZW50ID0gJ0xPQUQ6IFVOQkFMQU5DRUQnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZEdhdWdlVGV4dC50ZXh0Q29udGVudCA9ICdMT0FEOiBDUklUSUNBTCEnO1xuICAgIH1cblxuICAgIC8vIE92ZXJzaXplZCBIZWF2eSBBbGVydCBCYW5uZXJcbiAgICBjb25zdCBhbGxSZXBhaXJlZCA9IHdhdmUuYmVhbXMuZXZlcnkoKGIpID0+IGIucmVwYWlyZWQpO1xuICAgIHRoaXMuaGVhdnlBbGVydEJhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhKHdhdmUuaXNIZWF2eSAmJiAhYWxsUmVwYWlyZWQpKTtcblxuICAgIC8vIFJlLXJlbmRlciBiZWFtIGNhcmRzICYgdHJheSB3aGVuZXZlciB3YXZlLCByZXBhaXIgc3RhdGVzLCBvciBhY3RpdmUgYmVhbSBjaGFuZ2VzXG4gICAgY29uc3Qgd2F2ZUtleSA9IGAke3dhdmUud2F2ZU51bWJlcn0tJHtzbmFwLnBsYXllci5hY3RpdmVCZWFtSW5kZXh9LSR7d2F2ZS5iZWFtc1xuICAgICAgLm1hcCgoYikgPT4gYCR7Yi5yZXBhaXJlZCA/IDEgOiAwfSR7Yi5hcHByb3ZlZCA/IDEgOiAwfSR7Yi5mYWlsZWQgPyAxIDogMH1gKVxuICAgICAgLmpvaW4oJ18nKX1gO1xuXG4gICAgaWYgKHdhdmVLZXkgIT09IHRoaXMubGFzdFdhdmVLZXkpIHtcbiAgICAgIHRoaXMubGFzdFdhdmVLZXkgPSB3YXZlS2V5O1xuICAgICAgdGhpcy5zZWxlY3RlZFBsYXRlID0gbnVsbDtcbiAgICAgIHRoaXMucmVuZGVyQmVhbXMod2F2ZSwgc25hcC5wbGF5ZXIuYWN0aXZlQmVhbUluZGV4KTtcbiAgICAgIHRoaXMucmVuZGVyVHJheSh3YXZlLCBzbmFwLnBsYXllci5hY3RpdmVCZWFtSW5kZXgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQmVhbXMod2F2ZTogVHJ1Y2tXYXZlLCBhY3RpdmVJZHg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYmVhbVN0YWdlLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMuYmVhbVN0YWdlLmNsYXNzTGlzdC50b2dnbGUoJ2R1YWwtYmVhbXMnLCB3YXZlLmJlYW1zLmxlbmd0aCA+IDEpO1xuXG4gICAgd2F2ZS5iZWFtcy5mb3JFYWNoKChiZWFtLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ2JlYW0tY2FyZCc7XG4gICAgICBjYXJkLmRhdGFzZXQuYmVhbUluZGV4ID0gU3RyaW5nKGlkeCk7XG5cbiAgICAgIGlmIChiZWFtLnJlcGFpcmVkKSB7XG4gICAgICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgnc3RhdGUtY29tcGxldGUnKTtcbiAgICAgIH0gZWxzZSBpZiAoYmVhbS5wcm9tcHQua2luZCA9PT0gJ2ZyYWdtZW50X3N1YmplY3QnKSB7XG4gICAgICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgnc3RhdGUtZnJhZ21lbnQtc3ViamVjdCcpO1xuICAgICAgfSBlbHNlIGlmIChiZWFtLnByb21wdC5raW5kID09PSAnZnJhZ21lbnRfcHJlZGljYXRlJykge1xuICAgICAgICBjYXJkLmNsYXNzTGlzdC5hZGQoJ3N0YXRlLWZyYWdtZW50LXByZWRpY2F0ZScpO1xuICAgICAgfSBlbHNlIGlmIChiZWFtLnByb21wdC5raW5kID09PSAncnVub24nKSB7XG4gICAgICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgnc3RhdGUtcnVub24nKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHdhdmUuYmVhbXMubGVuZ3RoID4gMSAmJiBpZHggPT09IGFjdGl2ZUlkeCAmJiAhYmVhbS5yZXBhaXJlZCkge1xuICAgICAgICBjYXJkLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZS10YXJnZXQnKTtcbiAgICAgIH1cblxuICAgICAgY2FyZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKHdhdmUuYmVhbXMubGVuZ3RoID4gMSAmJiAhYmVhbS5yZXBhaXJlZCAmJiBpZHggIT09IGFjdGl2ZUlkeCkge1xuICAgICAgICAgIHRoaXMuc291bmRNZ3IucGxheVVpQ2xpY2soKTtcbiAgICAgICAgICB0aGlzLnNjZW5lLnNldEFjdGl2ZUJlYW1JbmRleChpZHgpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgLy8gSGVhZGVyIHJvd1xuICAgICAgY29uc3QgaGVhZGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBoZWFkZXIuY2xhc3NOYW1lID0gJ2JlYW0taGVhZGVyJztcblxuICAgICAgY29uc3QgdGFnID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgdGFnLmNsYXNzTmFtZSA9ICdiZWFtLXRhZyc7XG4gICAgICB0YWcudGV4dENvbnRlbnQgPSB3YXZlLmJlYW1zLmxlbmd0aCA+IDEgPyBgU1BBTiAke2lkeCA9PT0gMCA/ICdBJyA6ICdCJ31gIDogJ0lOU1BFQ1RJT04gQkVBTSc7XG5cbiAgICAgIGNvbnN0IHN0YXR1cyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHN0YXR1cy5jbGFzc05hbWUgPSAnYmVhbS1zdGF0dXMnO1xuICAgICAgaWYgKGJlYW0ucmVwYWlyZWQpIHtcbiAgICAgICAgc3RhdHVzLmNsYXNzTGlzdC5hZGQoJ29rJyk7XG4gICAgICAgIHN0YXR1cy50ZXh0Q29udGVudCA9IGJlYW0ucHJvbXB0LmtpbmQgPT09ICdjb21wbGV0ZScgPyAnQ09NUExFVEUgU0VOVEVOQ0UnIDogJ1dFTERFRCAmIEJBTEFOQ0VEJztcbiAgICAgIH0gZWxzZSBpZiAoYmVhbS5wcm9tcHQua2luZCA9PT0gJ3J1bm9uJykge1xuICAgICAgICBzdGF0dXMuY2xhc3NMaXN0LmFkZCgnZXJyJyk7XG4gICAgICAgIHN0YXR1cy50ZXh0Q29udGVudCA9ICdSVU4tT04gT1ZFUkxPQUQnO1xuICAgICAgfSBlbHNlIGlmIChiZWFtLnByb21wdC5raW5kID09PSAnZnJhZ21lbnRfc3ViamVjdCcpIHtcbiAgICAgICAgc3RhdHVzLmNsYXNzTGlzdC5hZGQoJ3dhcm4nKTtcbiAgICAgICAgc3RhdHVzLnRleHRDb250ZW50ID0gJ0ZSQUdNRU5UOiBOTyBTVUJKRUNUJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHN0YXR1cy5jbGFzc0xpc3QuYWRkKCd3YXJuJyk7XG4gICAgICAgIHN0YXR1cy50ZXh0Q29udGVudCA9ICdGUkFHTUVOVDogTk8gUFJFRElDQVRFJztcbiAgICAgIH1cblxuICAgICAgaGVhZGVyLmFwcGVuZENoaWxkKHRhZyk7XG4gICAgICBoZWFkZXIuYXBwZW5kQ2hpbGQoc3RhdHVzKTtcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoaGVhZGVyKTtcblxuICAgICAgLy8gU2VudGVuY2Ugcm93XG4gICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJvdy5jbGFzc05hbWUgPSAnYmVhbS1zZW50ZW5jZS1yb3cnO1xuICAgICAgdGhpcy5wb3B1bGF0ZVNlbnRlbmNlUm93KHJvdywgYmVhbSwgaWR4KTtcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQocm93KTtcblxuICAgICAgLy8gT3B0aW9uYWwgQ0xFQVIgYnV0dG9uIGZvciBhbHJlYWR5LWNvbXBsZXRlIHNlbnRlbmNlc1xuICAgICAgaWYgKGJlYW0ucHJvbXB0LmtpbmQgPT09ICdjb21wbGV0ZScgJiYgIWJlYW0uYXBwcm92ZWQgJiYgIXdhdmUuZmFpbGVkKSB7XG4gICAgICAgIGNvbnN0IGFwcHJvdmVCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYXBwcm92ZUJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICAgIGFwcHJvdmVCdG4uY2xhc3NOYW1lID0gJ2FwcHJvdmUtYnRuJztcbiAgICAgICAgYXBwcm92ZUJ0bi50ZXh0Q29udGVudCA9ICdcdTI3MTMgQkFMQU5DRUQgXHUyMDE0IENMRUFSIEZPUiBFWFBSRVNTIENST1NTSU5HICgrNTApJztcbiAgICAgICAgYXBwcm92ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgICB0aGlzLnNjZW5lLmFwcHJvdmVDb21wbGV0ZUJlYW0oaWR4KTtcbiAgICAgICAgfSk7XG4gICAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoYXBwcm92ZUJ0bik7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuYmVhbVN0YWdlLmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3B1bGF0ZVNlbnRlbmNlUm93KHJvdzogSFRNTEVsZW1lbnQsIGJlYW06IEFjdGl2ZUJlYW0sIGJlYW1JZHg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHAgPSBiZWFtLnByb21wdDtcblxuICAgIGlmIChwLmtpbmQgPT09ICdjb21wbGV0ZScpIHtcbiAgICAgIHJvdy5hcHBlbmRDaGlsZCh0aGlzLm1ha2VDaHVuayhwLmxlZnRUZXh0LCAnc3ViamVjdC1jaHVuayByZXBhaXJlZC1jaHVuaycpKTtcbiAgICAgIHJvdy5hcHBlbmRDaGlsZCh0aGlzLm1ha2VDaHVuayhwLnJpZ2h0VGV4dCwgJ3ByZWRpY2F0ZS1jaHVuayByZXBhaXJlZC1jaHVuaycpKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAocC5raW5kID09PSAnZnJhZ21lbnRfc3ViamVjdCcpIHtcbiAgICAgIGlmIChiZWFtLnJlcGFpcmVkICYmIGJlYW0uYXBwbGllZFRleHQpIHtcbiAgICAgICAgcm93LmFwcGVuZENoaWxkKHRoaXMubWFrZUNodW5rKGJlYW0uYXBwbGllZFRleHQsICdzdWJqZWN0LWNodW5rIHJlcGFpcmVkLWNodW5rJykpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgc2xvdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBzbG90LnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgc2xvdC5jbGFzc05hbWUgPSAnZHJvcC1zbG90JztcbiAgICAgICAgc2xvdC5kYXRhc2V0LmRyb3BCZWFtID0gU3RyaW5nKGJlYW1JZHgpO1xuICAgICAgICBzbG90LnRleHRDb250ZW50ID0gJz8gRFJPUCBTVUJKRUNUJztcbiAgICAgICAgc2xvdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgICAgICB0aGlzLmhhbmRsZVNsb3RUYXAoYmVhbUlkeCk7XG4gICAgICAgIH0pO1xuICAgICAgICByb3cuYXBwZW5kQ2hpbGQoc2xvdCk7XG4gICAgICB9XG4gICAgICByb3cuYXBwZW5kQ2hpbGQodGhpcy5tYWtlQ2h1bmsocC5yaWdodFRleHQsICdwcmVkaWNhdGUtY2h1bmsnKSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHAua2luZCA9PT0gJ2ZyYWdtZW50X3ByZWRpY2F0ZScpIHtcbiAgICAgIHJvdy5hcHBlbmRDaGlsZCh0aGlzLm1ha2VDaHVuayhwLmxlZnRUZXh0LCAnc3ViamVjdC1jaHVuaycpKTtcbiAgICAgIGlmIChiZWFtLnJlcGFpcmVkICYmIGJlYW0uYXBwbGllZFRleHQpIHtcbiAgICAgICAgcm93LmFwcGVuZENoaWxkKHRoaXMubWFrZUNodW5rKGJlYW0uYXBwbGllZFRleHQsICdwcmVkaWNhdGUtY2h1bmsgcmVwYWlyZWQtY2h1bmsnKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBzbG90ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICAgIHNsb3QudHlwZSA9ICdidXR0b24nO1xuICAgICAgICBzbG90LmNsYXNzTmFtZSA9ICdkcm9wLXNsb3QnO1xuICAgICAgICBzbG90LmRhdGFzZXQuZHJvcEJlYW0gPSBTdHJpbmcoYmVhbUlkeCk7XG4gICAgICAgIHNsb3QudGV4dENvbnRlbnQgPSAnPyBEUk9QIFBSRURJQ0FURSc7XG4gICAgICAgIHNsb3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgICAgdGhpcy5oYW5kbGVTbG90VGFwKGJlYW1JZHgpO1xuICAgICAgICB9KTtcbiAgICAgICAgcm93LmFwcGVuZENoaWxkKHNsb3QpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFJ1bi1vbiBzZW50ZW5jZVxuICAgIHJvdy5hcHBlbmRDaGlsZCh0aGlzLm1ha2VDaHVuayhwLmxlZnRUZXh0LCAnc3ViamVjdC1jaHVuaycpKTtcbiAgICBpZiAoYmVhbS5yZXBhaXJlZCAmJiBiZWFtLmFwcGxpZWRUZXh0KSB7XG4gICAgICBjb25zdCBiYWRnZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGJhZGdlLmNsYXNzTmFtZSA9ICdzcGxpdC1iYWRnZS1maXhlZCc7XG4gICAgICBiYWRnZS50ZXh0Q29udGVudCA9IGJlYW0uYXBwbGllZFRleHQ7XG4gICAgICByb3cuYXBwZW5kQ2hpbGQoYmFkZ2UpO1xuICAgICAgY29uc3Qgc2Vjb25kVGV4dCA9XG4gICAgICAgIGJlYW0uYXBwbGllZFRleHQgPT09ICcuJ1xuICAgICAgICAgID8gcC5yaWdodFRleHQuY2hhckF0KDApLnRvVXBwZXJDYXNlKCkgKyBwLnJpZ2h0VGV4dC5zbGljZSgxKVxuICAgICAgICAgIDogcC5yaWdodFRleHQ7XG4gICAgICByb3cuYXBwZW5kQ2hpbGQodGhpcy5tYWtlQ2h1bmsoc2Vjb25kVGV4dCwgJ3ByZWRpY2F0ZS1jaHVuayByZXBhaXJlZC1jaHVuaycpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3Qgc2VhbSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgc2VhbS50eXBlID0gJ2J1dHRvbic7XG4gICAgICBzZWFtLmNsYXNzTmFtZSA9ICdzcGxpdC1zZWFtJztcbiAgICAgIHNlYW0uZGF0YXNldC5kcm9wQmVhbSA9IFN0cmluZyhiZWFtSWR4KTtcbiAgICAgIHNlYW0udGV4dENvbnRlbnQgPSAnXHUyNkExIFNQTElUJztcbiAgICAgIHNlYW0udGl0bGUgPSAnQ2xpY2sgdG8gc3BsaXQgd2l0aCBhIFBlcmlvZCAoLikgb3IgZHJhZyBhIGNvbmp1bmN0aW9uIGhlcmUnO1xuICAgICAgc2VhbS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIHRoaXMuaGFuZGxlUnVuT25TZWFtVGFwKGJlYW1JZHgpO1xuICAgICAgfSk7XG4gICAgICByb3cuYXBwZW5kQ2hpbGQoc2VhbSk7XG4gICAgICByb3cuYXBwZW5kQ2hpbGQodGhpcy5tYWtlQ2h1bmsocC5yaWdodFRleHQsICdwcmVkaWNhdGUtY2h1bmsnKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBtYWtlQ2h1bmsodGV4dDogc3RyaW5nLCBleHRyYUNsYXNzOiBzdHJpbmcpOiBIVE1MRWxlbWVudCB7XG4gICAgY29uc3Qgc3BhbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICBzcGFuLmNsYXNzTmFtZSA9IGBjbGF1c2UtY2h1bmsgJHtleHRyYUNsYXNzfWA7XG4gICAgc3Bhbi50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgcmV0dXJuIHNwYW47XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRyYXkod2F2ZTogVHJ1Y2tXYXZlLCBhY3RpdmVJZHg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudHJheVBsYXRlcy5pbm5lckhUTUwgPSAnJztcblxuICAgIGNvbnN0IGJlYW0gPSB3YXZlLmJlYW1zW2FjdGl2ZUlkeF0gPz8gd2F2ZS5iZWFtc1swXTtcbiAgICBjb25zdCBhbGxSZXBhaXJlZCA9IHdhdmUuYmVhbXMuZXZlcnkoKGIpID0+IGIucmVwYWlyZWQpO1xuXG4gICAgaWYgKGFsbFJlcGFpcmVkIHx8ICFiZWFtIHx8IGJlYW0ucmVwYWlyZWQpIHtcbiAgICAgIHRoaXMudHJheVRpdGxlLnRleHRDb250ZW50ID0gJ1NQQU4gU1RBVFVTOiBSRUFEWSc7XG4gICAgICB0aGlzLnRyYXlJbnN0cnVjdGlvbi50ZXh0Q29udGVudCA9ICdBbGwgZ2lyZGVycyBsb2NrZWQgJiBiYWxhbmNlZCc7XG4gICAgICBjb25zdCBtc2cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIG1zZy5jbGFzc05hbWUgPSAndHJheS1jb21wbGV0ZS1tc2cnO1xuICAgICAgbXNnLnRleHRDb250ZW50ID0gJ1x1MjcxMyBHUkVFTiBMSUdIVCBcdTIwMTQgQ0FSR08gVFJVQ0sgQ1JPU1NJTkcgU0FGRUxZJztcbiAgICAgIHRoaXMudHJheVBsYXRlcy5hcHBlbmRDaGlsZChtc2cpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBjb25zdCBzcGFuUHJlZml4ID0gd2F2ZS5iZWFtcy5sZW5ndGggPiAxID8gYFNQQU4gJHthY3RpdmVJZHggPT09IDAgPyAnQScgOiAnQid9IFx1MDBCNyBgIDogJyc7XG5cbiAgICBpZiAoYmVhbS5wcm9tcHQua2luZCA9PT0gJ3J1bm9uJykge1xuICAgICAgdGhpcy50cmF5VGl0bGUudGV4dENvbnRlbnQgPSBgJHtzcGFuUHJlZml4fVNQTElUIFRPT0xTIChSVU4tT04pYDtcbiAgICAgIHRoaXMudHJheUluc3RydWN0aW9uLnRleHRDb250ZW50ID0gaXNDb2Fyc2VcbiAgICAgICAgPyAnRHJhZyBvbnRvIFx1MjZBMSBTUExJVCBvciB0YXAgYSB0b29sIHRvIHNwbGl0J1xuICAgICAgICA6ICdEcmFnIG9udG8gXHUyNkExIFNQTElULCBvciBjbGljayBhIHRvb2wgLyBcdTI2QTEgU1BMSVQgZGlyZWN0bHknO1xuICAgIH0gZWxzZSBpZiAoYmVhbS5wcm9tcHQua2luZCA9PT0gJ2ZyYWdtZW50X3N1YmplY3QnKSB7XG4gICAgICB0aGlzLnRyYXlUaXRsZS50ZXh0Q29udGVudCA9IGAke3NwYW5QcmVmaXh9UkVQQUlSIFBMQVRFUyBcdTIwMTQgTkVFRCBTVUJKRUNUYDtcbiAgICAgIHRoaXMudHJheUluc3RydWN0aW9uLnRleHRDb250ZW50ID0gaXNDb2Fyc2VcbiAgICAgICAgPyAnRHJhZyBhIHBsYXRlIG9udG8gdGhlIHNsb3QgKG9yIHRhcCB0byBwbGFjZSknXG4gICAgICAgIDogJ0RyYWcgYSBTdWJqZWN0IHBsYXRlIG9udG8gdGhlIHNsb3QgKG9yIGNsaWNrIHRvIHBsYWNlKSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHJheVRpdGxlLnRleHRDb250ZW50ID0gYCR7c3BhblByZWZpeH1SRVBBSVIgUExBVEVTIFx1MjAxNCBORUVEIFBSRURJQ0FURWA7XG4gICAgICB0aGlzLnRyYXlJbnN0cnVjdGlvbi50ZXh0Q29udGVudCA9IGlzQ29hcnNlXG4gICAgICAgID8gJ0RyYWcgYSBwbGF0ZSBvbnRvIHRoZSBzbG90IChvciB0YXAgdG8gcGxhY2UpJ1xuICAgICAgICA6ICdEcmFnIGEgUHJlZGljYXRlIHBsYXRlIG9udG8gdGhlIHNsb3QgKG9yIGNsaWNrIHRvIHBsYWNlKSc7XG4gICAgfVxuXG4gICAgYmVhbS5wcm9tcHQucGxhdGVzLmZvckVhY2goKHBsYXRlLCBwSWR4KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ3RyYXktcGxhdGUnO1xuICAgICAgaWYgKHBsYXRlLnJvbGUgPT09ICdzcGxpdCcpIHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3NwbGl0LXRvb2wnKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgbWFpbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIG1haW4udGV4dENvbnRlbnQgPSBwbGF0ZS50ZXh0ID09PSAnLicgPyAnLiAgKFBlcmlvZCknIDogcGxhdGUudGV4dDtcbiAgICAgIGJ0bi5hcHBlbmRDaGlsZChtYWluKTtcblxuICAgICAgY29uc3Qgc3ViID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgc3ViLmNsYXNzTmFtZSA9ICdwbGF0ZS1zdWInO1xuICAgICAgaWYgKHBsYXRlLnJvbGUgPT09ICdzcGxpdCcpIHtcbiAgICAgICAgc3ViLnRleHRDb250ZW50ID0gcGxhdGUudGV4dCA9PT0gJy4nID8gJ0VuZCAmIFN0YXJ0IE5ldycgOiAnSm9pbiBDbGF1c2VzJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHN1Yi50ZXh0Q29udGVudCA9IGBLZXkgJHtwSWR4ICsgMX0gXHUwMEI3IERyYWcgb3IgVGFwYDtcbiAgICAgIH1cbiAgICAgIGJ0bi5hcHBlbmRDaGlsZChzdWIpO1xuXG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgICBpZiAoZS5idXR0b24gIT09IDAgJiYgZS5wb2ludGVyVHlwZSA9PT0gJ21vdXNlJykgcmV0dXJuO1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc291bmRNZ3IudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5kcmFnZ2luZyA9IHtcbiAgICAgICAgICBiZWFtSW5kZXg6IGFjdGl2ZUlkeCxcbiAgICAgICAgICBwbGF0ZSxcbiAgICAgICAgICBwb2ludGVySWQ6IGUucG9pbnRlcklkLFxuICAgICAgICAgIHN0YXJ0WDogZS5jbGllbnRYLFxuICAgICAgICAgIHN0YXJ0WTogZS5jbGllbnRZLFxuICAgICAgICAgIG1vdmVkOiBmYWxzZSxcbiAgICAgICAgfTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnRyYXlQbGF0ZXMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyTW92ZShlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZHJhZ2dpbmcgfHwgZS5wb2ludGVySWQgIT09IHRoaXMuZHJhZ2dpbmcucG9pbnRlcklkKSByZXR1cm47XG5cbiAgICBjb25zdCBkeCA9IGUuY2xpZW50WCAtIHRoaXMuZHJhZ2dpbmcuc3RhcnRYO1xuICAgIGNvbnN0IGR5ID0gZS5jbGllbnRZIC0gdGhpcy5kcmFnZ2luZy5zdGFydFk7XG4gICAgaWYgKCF0aGlzLmRyYWdnaW5nLm1vdmVkICYmIE1hdGguaHlwb3QoZHgsIGR5KSA+IDgpIHtcbiAgICAgIHRoaXMuZHJhZ2dpbmcubW92ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5kcmFnR2hvc3QudGV4dENvbnRlbnQgPVxuICAgICAgICB0aGlzLmRyYWdnaW5nLnBsYXRlLnRleHQgPT09ICcuJyA/ICcuIChQZXJpb2QpJyA6IHRoaXMuZHJhZ2dpbmcucGxhdGUudGV4dDtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmRyYWdnaW5nLm1vdmVkKSB7XG4gICAgICB0aGlzLmRyYWdHaG9zdC5zdHlsZS5sZWZ0ID0gYCR7ZS5jbGllbnRYfXB4YDtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LnN0eWxlLnRvcCA9IGAke2UuY2xpZW50WX1weGA7XG4gICAgICB0aGlzLmhpZ2hsaWdodERyb3BUYXJnZXQoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyVXAoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdnaW5nIHx8IGUucG9pbnRlcklkICE9PSB0aGlzLmRyYWdnaW5nLnBvaW50ZXJJZCkgcmV0dXJuO1xuICAgIGNvbnN0IGRyYWcgPSB0aGlzLmRyYWdnaW5nO1xuICAgIHRoaXMuZHJhZ2dpbmcgPSBudWxsO1xuICAgIHRoaXMuZHJhZ0dob3N0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2xlYXJEcm9wSGlnaGxpZ2h0cygpO1xuXG4gICAgaWYgKGRyYWcubW92ZWQpIHtcbiAgICAgIGNvbnN0IHRhcmdldEJlYW1JZHggPSB0aGlzLmZpbmREcm9wVGFyZ2V0QmVhbShlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICBpZiAodGFyZ2V0QmVhbUlkeCAhPT0gbnVsbCkge1xuICAgICAgICBjb25zdCBvayA9IHRoaXMuc2NlbmUuYXBwbHlQbGF0ZVRvQmVhbSh0YXJnZXRCZWFtSWR4LCBkcmFnLnBsYXRlKTtcbiAgICAgICAgaWYgKCFvaykgdGhpcy5zaGFrZUJlYW1zKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFF1aWNrIHRhcCAvIGNsaWNrIG9uIGEgdHJheSBwbGF0ZSBhcHBsaWVzIGl0IGRpcmVjdGx5IHRvIHRoZSBhY3RpdmUgYmVhbSFcbiAgICAgIGNvbnN0IG9rID0gdGhpcy5zY2VuZS5hcHBseVBsYXRlVG9CZWFtKGRyYWcuYmVhbUluZGV4LCBkcmFnLnBsYXRlKTtcbiAgICAgIGlmICghb2spIHRoaXMuc2hha2VCZWFtcygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2xvdFRhcChiZWFtSWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zZWxlY3RlZFBsYXRlKSB7XG4gICAgICBjb25zdCBvayA9IHRoaXMuc2NlbmUuYXBwbHlQbGF0ZVRvQmVhbShiZWFtSWR4LCB0aGlzLnNlbGVjdGVkUGxhdGUucGxhdGUpO1xuICAgICAgaWYgKCFvaykgdGhpcy5zaGFrZUJlYW1zKCk7XG4gICAgICB0aGlzLnNlbGVjdGVkUGxhdGUgPSBudWxsO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnNjZW5lLnNldEFjdGl2ZUJlYW1JbmRleChiZWFtSWR4KTtcbiAgICB0aGlzLnNvdW5kTWdyLnBsYXlVaUNsaWNrKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJ1bk9uU2VhbVRhcChiZWFtSWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3YXZlID0gdGhpcy5zY2VuZS5nZXRDdXJyZW50V2F2ZSgpO1xuICAgIGlmICghd2F2ZSkgcmV0dXJuO1xuICAgIGNvbnN0IGJlYW0gPSB3YXZlLmJlYW1zW2JlYW1JZHhdO1xuICAgIGlmICghYmVhbSB8fCBiZWFtLnJlcGFpcmVkKSByZXR1cm47XG5cbiAgICAvLyBJZiBwbGF5ZXIgc2VsZWN0ZWQgYSBzcGxpdCB0b29sLCB1c2UgaXQ7IG90aGVyd2lzZSB0YXBwaW5nIFx1MjZBMSBTUExJVCBkaXJlY3RseSBhcHBsaWVzIFBlcmlvZCAoLilcbiAgICBjb25zdCBwbGF0ZSA9XG4gICAgICB0aGlzLnNlbGVjdGVkUGxhdGU/LnBsYXRlID8/XG4gICAgICBiZWFtLnByb21wdC5wbGF0ZXMuZmluZCgocCkgPT4gcC50ZXh0ID09PSAnLicpID8/XG4gICAgICBiZWFtLnByb21wdC5wbGF0ZXMuZmluZCgocCkgPT4gcC5pc0NvcnJlY3QpO1xuXG4gICAgaWYgKHBsYXRlKSB7XG4gICAgICBjb25zdCBvayA9IHRoaXMuc2NlbmUuYXBwbHlQbGF0ZVRvQmVhbShiZWFtSWR4LCBwbGF0ZSk7XG4gICAgICBpZiAoIW9rKSB0aGlzLnNoYWtlQmVhbXMoKTtcbiAgICB9XG4gICAgdGhpcy5zZWxlY3RlZFBsYXRlID0gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgZmluZERyb3BUYXJnZXRCZWFtKHg6IG51bWJlciwgeTogbnVtYmVyKTogbnVtYmVyIHwgbnVsbCB7XG4gICAgY29uc3QgdGFyZ2V0cyA9IHRoaXMuYmVhbVN0YWdlLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCdbZGF0YS1kcm9wLWJlYW1dLCAuYmVhbS1jYXJkJyk7XG4gICAgLy8gRmlyc3QgY2hlY2sgZXhhY3QgZHJvcCBzbG90IC8gc3BsaXQgc2VhbSB3aXRoIGdlbmVyb3VzIGhpdCBwYWRkaW5nXG4gICAgZm9yIChjb25zdCBlbCBvZiB0YXJnZXRzKSB7XG4gICAgICBpZiAoIWVsLmRhdGFzZXQuZHJvcEJlYW0pIGNvbnRpbnVlO1xuICAgICAgY29uc3QgciA9IGVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgY29uc3QgcGFkID0gMjg7XG4gICAgICBpZiAoeCA+PSByLmxlZnQgLSBwYWQgJiYgeCA8PSByLnJpZ2h0ICsgcGFkICYmIHkgPj0gci50b3AgLSBwYWQgJiYgeSA8PSByLmJvdHRvbSArIHBhZCkge1xuICAgICAgICByZXR1cm4gTnVtYmVyKGVsLmRhdGFzZXQuZHJvcEJlYW0pO1xuICAgICAgfVxuICAgIH1cbiAgICAvLyBGYWxsYmFjazogYW55d2hlcmUgb24gYW4gdW5yZXBhaXJlZCBiZWFtIGNhcmRcbiAgICBmb3IgKGNvbnN0IGVsIG9mIHRhcmdldHMpIHtcbiAgICAgIGlmICghZWwuZGF0YXNldC5iZWFtSW5kZXgpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgciA9IGVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgaWYgKHggPj0gci5sZWZ0ICYmIHggPD0gci5yaWdodCAmJiB5ID49IHIudG9wICYmIHkgPD0gci5ib3R0b20pIHtcbiAgICAgICAgcmV0dXJuIE51bWJlcihlbC5kYXRhc2V0LmJlYW1JbmRleCk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBoaWdobGlnaHREcm9wVGFyZ2V0KHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhckRyb3BIaWdobGlnaHRzKCk7XG4gICAgY29uc3QgYmVhbUlkeCA9IHRoaXMuZmluZERyb3BUYXJnZXRCZWFtKHgsIHkpO1xuICAgIGlmIChiZWFtSWR4ID09PSBudWxsKSByZXR1cm47XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuYmVhbVN0YWdlLnF1ZXJ5U2VsZWN0b3I8SFRNTEVsZW1lbnQ+KGBbZGF0YS1kcm9wLWJlYW09XCIke2JlYW1JZHh9XCJdYCk7XG4gICAgaWYgKHNsb3QpIHNsb3QuY2xhc3NMaXN0LmFkZCgnZHJhZy1vdmVyJyk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyRHJvcEhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgdGhpcy5iZWFtU3RhZ2UucXVlcnlTZWxlY3RvckFsbCgnLmRyYWctb3ZlcicpLmZvckVhY2goKGVsKSA9PiBlbC5jbGFzc0xpc3QucmVtb3ZlKCdkcmFnLW92ZXInKSk7XG4gIH1cblxuICBwcml2YXRlIGNhbmNlbERyYWcoKTogdm9pZCB7XG4gICAgdGhpcy5kcmFnZ2luZyA9IG51bGw7XG4gICAgdGhpcy5kcmFnR2hvc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jbGVhckRyb3BIaWdobGlnaHRzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN1bW1hcnkoc25hcDogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBhY2MgPSBzbmFwLmF0dGVtcHRzID4gMCA/IE1hdGgucm91bmQoKHNuYXAuY29ycmVjdEFjdGlvbnMgLyBzbmFwLmF0dGVtcHRzKSAqIDEwMCkgOiAxMDA7XG4gICAgdGhpcy5zdGF0U2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5zY29yZSk7XG4gICAgdGhpcy5zdGF0Rml4ZWQudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcC5iZWFtc0ZpeGVkKTtcbiAgICB0aGlzLnN0YXRBY2N1cmFjeS50ZXh0Q29udGVudCA9IGAke2FjY30lYDtcblxuICAgIGlmIChzbmFwLnZpY3RvcnkpIHtcbiAgICAgIGNvbnN0IHJhbmsgPSBhY2MgPj0gOTAgJiYgc25hcC5saXZlcyA9PT0gc25hcC5tYXhMaXZlcyA/ICdNQVNURVIgRU5HSU5FRVIgKFMtUkFOSyknIDogYWNjID49IDc1ID8gJ1NFTklPUiBJTlNQRUNUT1IgKEEtUkFOSyknIDogJ0NFUlRJRklFRCBJTlNQRUNUT1IgKEItUkFOSyknO1xuICAgICAgdGhpcy5zdW1tYXJ5S2lja2VyLnRleHRDb250ZW50ID0gYFNISUZUIENPTVBMRVRFIC8vICR7cmFua31gO1xuICAgICAgdGhpcy5zdW1tYXJ5VGl0bGUudGV4dENvbnRlbnQgPSAnQlJJREdFIENFUlRJRklFRCBTQUZFISc7XG4gICAgICB0aGlzLnN1bW1hcnlTdWJ0aXRsZS50ZXh0Q29udGVudCA9ICdFdmVyeSBjYXJnbyB0cnVjayBhbmQgb3ZlcnNpemVkIGxvYWQgY3Jvc3NlZCB0aGUgY2FueW9uIHNhZmVseS4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN1bW1hcnlLaWNrZXIudGV4dENvbnRlbnQgPSAnU1RSVUNUVVJBTCBDTE9TVVJFJztcbiAgICAgIHRoaXMuc3VtbWFyeVRpdGxlLnRleHRDb250ZW50ID0gJ0JSSURHRSBJTlRFR1JJVFkgTE9TVCc7XG4gICAgICB0aGlzLnN1bW1hcnlTdWJ0aXRsZS50ZXh0Q29udGVudCA9ICdXYXRjaCBmb3IgbWlzc2luZyBTdWJqZWN0cywgbWlzc2luZyBQcmVkaWNhdGVzLCBhbmQgUnVuLU9uIG92ZXJsb2FkcyEnO1xuICAgIH1cbiAgfVxuXG4gIC8qKiBLZXlib2FyZCBxdWljay1hcHBseSAoa2V5cyAxLTMpIGFuZCBTcGFjZS9FbnRlciBjb252ZW5pZW5jZSAqL1xuICBwdWJsaWMgaGFuZGxlS2V5RG93bihlOiBLZXlib2FyZEV2ZW50KTogdm9pZCB7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2NlbmUuZ2V0U25hcHNob3QoKTtcbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc25hcC5zY3JlZW4gPT09ICdnYW1lb3ZlcicgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ20nKSB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmRNZ3IudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3Qgd2F2ZSA9IHRoaXMuc2NlbmUuZ2V0Q3VycmVudFdhdmUoKTtcbiAgICBpZiAoIXdhdmUpIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmVJZHggPSB0aGlzLnNjZW5lLmdldEFjdGl2ZUJlYW1JbmRleCgpO1xuICAgIGNvbnN0IGJlYW0gPSB3YXZlLmJlYW1zW2FjdGl2ZUlkeF07XG4gICAgaWYgKCFiZWFtKSByZXR1cm47XG5cbiAgICBpZiAoYmVhbS5wcm9tcHQua2luZCA9PT0gJ2NvbXBsZXRlJyAmJiAhYmVhbS5hcHByb3ZlZCAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuc2NlbmUuYXBwcm92ZUNvbXBsZXRlQmVhbShhY3RpdmVJZHgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IG51bSA9IE51bWJlcihlLmtleSk7XG4gICAgaWYgKG51bSA+PSAxICYmIG51bSA8PSBiZWFtLnByb21wdC5wbGF0ZXMubGVuZ3RoICYmICFiZWFtLnJlcGFpcmVkKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBjb25zdCBwbGF0ZSA9IGJlYW0ucHJvbXB0LnBsYXRlc1tudW0gLSAxXTtcbiAgICAgIGNvbnN0IG9rID0gdGhpcy5zY2VuZS5hcHBseVBsYXRlVG9CZWFtKGFjdGl2ZUlkeCwgcGxhdGUpO1xuICAgICAgaWYgKCFvaykgdGhpcy5zaGFrZUJlYW1zKCk7XG4gICAgfVxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRNYW5hZ2VyIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjMyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzeW50YXhfc3Bhbl9pbnNwZWN0b3JfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2JsdWVwcmludC5tcDMnLFxuICAgICAgICB3ZWxkOiAnYXNzZXRzL2F1ZGlvL3dlbGRfc3Bhcmsud2F2JyxcbiAgICAgICAgaG9ybjogJ2Fzc2V0cy9hdWRpby93YXJuaW5nX2hvcm4ud2F2JyxcbiAgICAgICAgaGVhdnk6ICdhc3NldHMvYXVkaW8vaGVhdnlfYWxlcnQud2F2JyxcbiAgICAgICAgcGFzczogJ2Fzc2V0cy9hdWRpby90cnVja19wYXNzLndhdicsXG4gICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gICAgICAgIGVycm9yOiAnYXNzZXRzL2F1ZGlvL2Vycm9yX2J1enoud2F2JyxcbiAgICAgICAgY29tcGxldGU6ICdhc3NldHMvYXVkaW8vc2hpZnRfY29tcGxldGUud2F2JyxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1ZGlvIGxvYWQgZmFpbHVyZXMgaW4gaGVhZGxlc3Mvb2ZmbGluZSBlZGdlIGNhc2VzXG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzIsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcGxheVdlbGRTcGFyaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3dlbGQnLCB7IHZvbHVtZTogMC44LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwbGF5V2FybmluZ0hvcm4oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdob3JuJywgeyB2b2x1bWU6IDAuOSwgbWluR2FwTXM6IDMwMCB9KTtcbiAgfVxuXG4gIHBsYXlIZWF2eUFsZXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaGVhdnknLCB7IHZvbHVtZTogMC43NSwgbWluR2FwTXM6IDQwMCB9KTtcbiAgfVxuXG4gIHBsYXlUcnVja1Bhc3MoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwYXNzJywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wMyB9KTtcbiAgfVxuXG4gIHBsYXlVaUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcGxheUVycm9yQnV6eigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Vycm9yJywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gIH1cblxuICBwbGF5U2hpZnRDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NvbXBsZXRlJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgfVxuXG4gIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFDSSxTQUFTO0FBU2IsZUFBUyxTQUFTO0FBQUEsTUFBQztBQVNuQixVQUFJLE9BQU8sUUFBUTtBQUNqQixlQUFPLFlBQVksdUJBQU8sT0FBTyxJQUFJO0FBTXJDLFlBQUksQ0FBQyxJQUFJLE9BQU8sRUFBRSxVQUFXLFVBQVM7QUFBQSxNQUN4QztBQVdBLGVBQVMsR0FBRyxJQUFJLFNBQVMsTUFBTTtBQUM3QixhQUFLLEtBQUs7QUFDVixhQUFLLFVBQVU7QUFDZixhQUFLLE9BQU8sUUFBUTtBQUFBLE1BQ3RCO0FBYUEsZUFBUyxZQUFZLFNBQVMsT0FBTyxJQUFJLFNBQVMsTUFBTTtBQUN0RCxZQUFJLE9BQU8sT0FBTyxZQUFZO0FBQzVCLGdCQUFNLElBQUksVUFBVSxpQ0FBaUM7QUFBQSxRQUN2RDtBQUVBLFlBQUksV0FBVyxJQUFJLEdBQUcsSUFBSSxXQUFXLFNBQVMsSUFBSSxHQUM5QyxNQUFNLFNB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LFVBQU0sTUFBTSxJQUFJLGNBQWMsYUFBYSxRQUFRO0FBRW5ELFVBQU0sU0FBdUM7QUFBQSxNQUMzQyxNQUFNLGVBQUFDLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLE9BQU8sT0FBTztBQUFBLE1BQ2QsUUFBUSxPQUFPO0FBQUEsTUFDZixpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFdBQVc7QUFBQSxJQUNyQjtBQUVBLFVBQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBR25DLFNBQUssT0FBTyxLQUFLLFNBQVMsTUFBTTtBQUM5QixZQUFNLFNBQVMsS0FBSztBQUNwQixVQUFJLFFBQVE7QUFDVixlQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFlBQUUsZUFBZTtBQUFBLFFBQ25CLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRixDQUFDO0FBR0QsVUFBTSxhQUFhLE1BQU07QUFDdkIsZUFBUyxrQkFBa0I7QUFBQSxJQUM3QjtBQUNBLFdBQU8saUJBQWlCLGVBQWUsWUFBWSxFQUFFLE1BQU0sS0FBSyxDQUFDO0FBQ2pFLFdBQU8saUJBQWlCLFdBQVcsQ0FBQyxNQUFNO0FBQ3hDLGlCQUFXO0FBQ1gsVUFBSSxjQUFjLENBQUM7QUFBQSxJQUNyQixDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLFlBQVksWUFBWTtBQUFBLE1BQ2pDO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLEtBQUssVUFBVSxFQUFFLENBQUM7QUFDakQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLHNCQUFZLGVBQWUsRUFBRTtBQUFBLFFBQy9CO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLG9CQUFZLFVBQVUsSUFBSTtBQUFBLE1BQzVCO0FBQUEsTUFDQSxTQUFTO0FBQ1Asb0JBQVksVUFBVSxLQUFLO0FBQUEsTUFDN0I7QUFBQSxNQUNBLFlBQVk7QUFDVixvQkFBWSxhQUFhO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFVBQVU7QUFDUixvQkFBWSxhQUFhO0FBQUEsTUFDM0I7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgImltcG9ydF9waGFzZXIiLCAiRXZlbnRFbWl0dGVyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
