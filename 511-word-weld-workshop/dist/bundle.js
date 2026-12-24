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

  // ../tmp/pf-build-phaser-shim-8YceSQ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-8YceSQ/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/WorkshopScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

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

  // src/data/puzzles.ts
  var BASE_WORDS = {
    sun: { id: "sun", label: "sun", accent: "#f59e0b" },
    flower: { id: "flower", label: "flower", accent: "#ec4899" },
    rain: { id: "rain", label: "rain", accent: "#3b82f6" },
    coat: { id: "coat", label: "coat", accent: "#eab308" },
    snow: { id: "snow", label: "snow", accent: "#38bdf8" },
    man: { id: "man", label: "man", accent: "#8b5cf6" },
    flash: { id: "flash", label: "flash", accent: "#facc15" },
    light: { id: "light", label: "light", accent: "#fbbf24" },
    pan: { id: "pan", label: "pan", accent: "#64748b" },
    cake: { id: "cake", label: "cake", accent: "#f472b6" },
    bird: { id: "bird", label: "bird", accent: "#0ea5e9" },
    house: { id: "house", label: "house", accent: "#ef4444" },
    sail: { id: "sail", label: "sail", accent: "#e2e8f0" },
    boat: { id: "boat", label: "boat", accent: "#d97706" },
    bow: { id: "bow", label: "bow", accent: "#ef4444" },
    star: { id: "star", label: "star", accent: "#f59e0b" },
    fish: { id: "fish", label: "fish", accent: "#fb923c" },
    cup: { id: "cup", label: "cup", accent: "#14b8a6" },
    hat: { id: "hat", label: "hat", accent: "#6366f1" },
    ball: { id: "ball", label: "ball", accent: "#ef4444" },
    fire: { id: "fire", label: "fire", accent: "#f97316" },
    moon: { id: "moon", label: "moon", accent: "#fde047" },
    butter: { id: "butter", label: "butter", accent: "#fcd34d" },
    fly: { id: "fly", label: "fly", accent: "#22c55e" },
    dog: { id: "dog", label: "dog", accent: "#b45309" },
    tree: { id: "tree", label: "tree", accent: "#16a34a" },
    glasses: { id: "glasses", label: "glasses", accent: "#0284c7" },
    drop: { id: "drop", label: "drop", accent: "#38bdf8" },
    flake: { id: "flake", label: "flake", accent: "#7dd3fc" },
    gold: { id: "gold", label: "gold", accent: "#eab308" },
    bowl: { id: "bowl", label: "bowl", accent: "#06b6d4" },
    jelly: { id: "jelly", label: "jelly", accent: "#a855f7" },
    tea: { id: "tea", label: "tea", accent: "#84cc16" }
  };
  var COMPOUND_RECIPES = [
    // Primary 10 target compounds
    { id: "sunflower", wordA: "sun", wordB: "flower", label: "sunflower", funFact: "Turns to follow the sun!" },
    { id: "raincoat", wordA: "rain", wordB: "coat", label: "raincoat", funFact: "Keeps you cozy and dry!" },
    { id: "snowman", wordA: "snow", wordB: "man", label: "snowman", funFact: "Built from stacked snowballs!" },
    { id: "flashlight", wordA: "flash", wordB: "light", label: "flashlight", funFact: "Shines a bright beam in the dark!" },
    { id: "pancake", wordA: "pan", wordB: "cake", label: "pancake", funFact: "Flipped golden on a griddle!" },
    { id: "birdhouse", wordA: "bird", wordB: "house", label: "birdhouse", funFact: "A snug nest box for feathered friends!" },
    { id: "sailboat", wordA: "sail", wordB: "boat", label: "sailboat", funFact: "Glides using wind power!" },
    { id: "rainbow", wordA: "rain", wordB: "bow", label: "rainbow", funFact: "Sunlight shining through raindrops!" },
    { id: "starfish", wordA: "star", wordB: "fish", label: "starfish", funFact: "A five-armed ocean explorer!" },
    { id: "cupcake", wordA: "cup", wordB: "cake", label: "cupcake", funFact: "A mini treat baked in a cup!" },
    // Bonus real compounds players can discover from distractors
    { id: "snowball", wordA: "snow", wordB: "ball", label: "snowball", funFact: "Ready for a friendly snow toss!" },
    { id: "fireman", wordA: "fire", wordB: "man", label: "fireman", funFact: "A brave helper with a hose!" },
    { id: "firehouse", wordA: "fire", wordB: "house", label: "firehouse", funFact: "Home of the shiny red fire truck!" },
    { id: "fireball", wordA: "fire", wordB: "ball", label: "fireball", funFact: "A blazing hot sphere of flame!" },
    { id: "sunhat", wordA: "sun", wordB: "hat", label: "sunhat", funFact: "Shades your eyes on sunny days!" },
    { id: "starlight", wordA: "star", wordB: "light", label: "starlight", funFact: "Twinkling glow from the night sky!" },
    { id: "moonlight", wordA: "moon", wordB: "light", label: "moonlight", funFact: "Silvery glow on a quiet night!" },
    { id: "sunlight", wordA: "sun", wordB: "light", label: "sunlight", funFact: "Warm rays that help plants grow!" },
    { id: "butterfly", wordA: "butter", wordB: "fly", label: "butterfly", funFact: "Flutters on colorful wings!" },
    { id: "doghouse", wordA: "dog", wordB: "house", label: "doghouse", funFact: "A comfy kennel for a pup!" },
    { id: "treehouse", wordA: "tree", wordB: "house", label: "treehouse", funFact: "A secret fort up in the branches!" },
    { id: "sunglasses", wordA: "sun", wordB: "glasses", label: "sunglasses", funFact: "Cool shades for bright days!" },
    { id: "raindrop", wordA: "rain", wordB: "drop", label: "raindrop", funFact: "Plip-plop from a fluffy cloud!" },
    { id: "snowflake", wordA: "snow", wordB: "flake", label: "snowflake", funFact: "Every crystal has six sides!" },
    { id: "goldfish", wordA: "gold", wordB: "fish", label: "goldfish", funFact: "A bright orange swimmer!" },
    { id: "fishbowl", wordA: "fish", wordB: "bowl", label: "fishbowl", funFact: "A round glass home for fish!" },
    { id: "jellyfish", wordA: "jelly", wordB: "fish", label: "jellyfish", funFact: "Floats gently in the ocean!" },
    { id: "teacup", wordA: "tea", wordB: "cup", label: "teacup", funFact: "A cozy mug for warm tea!" }
  ];
  var SCENARIOS = [
    {
      id: "sunflower",
      targetCompound: "sunflower",
      wordA: "sun",
      wordB: "flower",
      clue: "A tall bright bloom that loves the sunshine!",
      solvedText: "SUNFLOWER welded! The garden is blooming!",
      tokens: ["sun", "flower", "star", "fish", "rain", "cup"]
    },
    {
      id: "raincoat",
      targetCompound: "raincoat",
      wordA: "rain",
      wordB: "coat",
      clue: "Keep dry when storm clouds pour!",
      solvedText: "RAINCOAT welded! Stay snug and dry!",
      tokens: ["rain", "coat", "sun", "bow", "hat", "snow"]
    },
    {
      id: "snowman",
      targetCompound: "snowman",
      wordA: "snow",
      wordB: "man",
      clue: "A chilly winter buddy made of snowballs!",
      solvedText: "SNOWMAN welded! Ready for winter fun!",
      tokens: ["snow", "man", "ball", "fire", "bird", "house"]
    },
    {
      id: "flashlight",
      targetCompound: "flashlight",
      wordA: "flash",
      wordB: "light",
      clue: "A handy beam to light up a dark cave!",
      solvedText: "FLASHLIGHT welded! The hidden treasure shines!",
      tokens: ["flash", "light", "star", "moon", "sun", "flower"]
    },
    {
      id: "pancake",
      targetCompound: "pancake",
      wordA: "pan",
      wordB: "cake",
      clue: "A warm, fluffy breakfast stack with syrup!",
      solvedText: "PANCAKE welded! Delicious breakfast is served!",
      tokens: ["pan", "cake", "cup", "butter", "fly", "rain"]
    },
    {
      id: "birdhouse",
      targetCompound: "birdhouse",
      wordA: "bird",
      wordB: "house",
      clue: "A cozy wooden home up in a tree!",
      solvedText: "BIRDHOUSE welded! Tweet-tweet, home sweet home!",
      tokens: ["bird", "house", "dog", "tree", "sail", "boat"]
    },
    {
      id: "sailboat",
      targetCompound: "sailboat",
      wordA: "sail",
      wordB: "boat",
      clue: "Catch the ocean breeze across the waves!",
      solvedText: "SAILBOAT welded! Anchors aweigh!",
      tokens: ["sail", "boat", "star", "fish", "sun", "glasses"]
    },
    {
      id: "rainbow",
      targetCompound: "rainbow",
      wordA: "rain",
      wordB: "bow",
      clue: "A colorful arc across the sky after a shower!",
      solvedText: "RAINBOW welded! All six colors glow!",
      tokens: ["rain", "bow", "drop", "coat", "snow", "flake"]
    },
    {
      id: "starfish",
      targetCompound: "starfish",
      wordA: "star",
      wordB: "fish",
      clue: "A five-armed sea friend on the ocean floor!",
      solvedText: "STARFISH welded! Wiggling on the seabed!",
      tokens: ["star", "fish", "gold", "bowl", "jelly", "cup"]
    },
    {
      id: "cupcake",
      targetCompound: "cupcake",
      wordA: "cup",
      wordB: "cake",
      clue: "A sweet mini birthday treat with frosting!",
      solvedText: "CUPCAKE welded! Time to make a wish!",
      tokens: ["cup", "cake", "pan", "tea", "butter", "fly"]
    }
  ];
  function findRecipe(wordA, wordB) {
    return COMPOUND_RECIPES.find((r) => r.wordA === wordA && r.wordB === wordB) ?? null;
  }
  function findReversedRecipe(wordA, wordB) {
    return COMPOUND_RECIPES.find((r) => r.wordA === wordB && r.wordB === wordA) ?? null;
  }
  var SILLY_QUIPS = [
    "BZZT! Silly blueprint \u2014 try another pair!",
    "POOF! Wacky gizmo \u2014 let\u2019s test two other words!",
    "CLANK! Funny contraption \u2014 try a different weld!",
    "WHOOPS! Goofy gadget \u2014 check the blueprint clue!"
  ];
  function getSillyQuip(wordA, wordB, attempt) {
    const quip = SILLY_QUIPS[attempt % SILLY_QUIPS.length];
    return `"${wordA}${wordB}"? ${quip}`;
  }

  // src/art/iconRenderer.ts
  var INK = "#1b2845";
  var SIZE = 128;
  function drawCircle(ctx, x, y, r, fill, stroke = INK, lw = 4) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (lw > 0) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }
  function drawRoundedRect(ctx, x, y, w, h, r, fill, stroke = INK, lw = 4) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    if (lw > 0) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }
  function drawStarShape(ctx, cx, cy, spikes, outerR, innerR, fill, lw = 4) {
    let rot = -Math.PI / 2;
    const step = Math.PI / spikes;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const x = cx + Math.cos(rot) * r;
      const y = cy + Math.sin(rot) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      rot += step;
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (lw > 0) {
      ctx.lineWidth = lw;
      ctx.strokeStyle = INK;
      ctx.lineJoin = "round";
      ctx.stroke();
    }
  }
  function drawIconArt(ctx, id) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    switch (id) {
      case "sun": {
        for (let i = 0; i < 10; i++) {
          const a = i * Math.PI * 2 / 10;
          ctx.beginPath();
          ctx.moveTo(64 + Math.cos(a) * 34, 64 + Math.sin(a) * 34);
          ctx.lineTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52);
          ctx.strokeStyle = "#f59e0b";
          ctx.lineWidth = 9;
          ctx.stroke();
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        drawCircle(ctx, 64, 64, 29, "#facc15", INK, 4.5);
        drawCircle(ctx, 56, 56, 7, "#fef08a", INK, 0);
        drawCircle(ctx, 55, 62, 3, INK, INK, 0);
        drawCircle(ctx, 73, 62, 3, INK, INK, 0);
        ctx.beginPath();
        ctx.arc(64, 66, 9, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        break;
      }
      case "flower": {
        ctx.beginPath();
        ctx.moveTo(64, 70);
        ctx.lineTo(64, 114);
        ctx.lineWidth = 8;
        ctx.strokeStyle = "#16a34a";
        ctx.stroke();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(80, 96, 15, 7, -0.4, 0, Math.PI * 2);
        ctx.fillStyle = "#22c55e";
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.stroke();
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI * 2 / 6;
          drawCircle(ctx, 64 + Math.cos(a) * 24, 48 + Math.sin(a) * 24, 15, "#f472b6", INK, 4);
        }
        drawCircle(ctx, 64, 48, 16, "#fde047", INK, 4);
        break;
      }
      case "rain": {
        ctx.fillStyle = "#93c5fd";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(44, 48, 20, Math.PI * 0.5, Math.PI * 1.5);
        ctx.arc(64, 38, 22, Math.PI, Math.PI * 2);
        ctx.arc(84, 48, 19, Math.PI * 1.5, Math.PI * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        for (const [dx, dy] of [[42, 84], [64, 92], [86, 84]]) {
          ctx.beginPath();
          ctx.moveTo(dx, dy - 12);
          ctx.quadraticCurveTo(dx + 11, dy + 4, dx, dy + 13);
          ctx.quadraticCurveTo(dx - 11, dy + 4, dx, dy - 12);
          ctx.fillStyle = "#38bdf8";
          ctx.fill();
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = INK;
          ctx.stroke();
        }
        break;
      }
      case "coat": {
        ctx.beginPath();
        ctx.moveTo(46, 26);
        ctx.lineTo(82, 26);
        ctx.lineTo(106, 62);
        ctx.lineTo(92, 72);
        ctx.lineTo(84, 56);
        ctx.lineTo(88, 108);
        ctx.lineTo(40, 108);
        ctx.lineTo(44, 56);
        ctx.lineTo(36, 72);
        ctx.lineTo(22, 62);
        ctx.closePath();
        ctx.fillStyle = "#facc15";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(64, 34);
        ctx.lineTo(64, 108);
        ctx.lineWidth = 3.5;
        ctx.stroke();
        for (const by of [52, 70, 88]) {
          drawCircle(ctx, 56, by, 3.5, "#b45309", INK, 2);
        }
        break;
      }
      case "snow": {
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 9;
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3;
          ctx.beginPath();
          ctx.moveTo(64, 64);
          ctx.lineTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44);
          ctx.stroke();
        }
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 4;
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3;
          const bx = 64 + Math.cos(a) * 28;
          const by = 64 + Math.sin(a) * 28;
          ctx.beginPath();
          ctx.moveTo(64, 64);
          ctx.lineTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44);
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(a + 0.65) * 14, by + Math.sin(a + 0.65) * 14);
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.cos(a - 0.65) * 14, by + Math.sin(a - 0.65) * 14);
          ctx.stroke();
        }
        drawCircle(ctx, 64, 64, 10, "#ffffff", INK, 3.5);
        break;
      }
      case "man": {
        drawRoundedRect(ctx, 36, 66, 56, 44, 22, "#6366f1", INK, 4.5);
        drawCircle(ctx, 64, 42, 23, "#fed7aa", INK, 4.5);
        ctx.beginPath();
        ctx.arc(64, 38, 23, Math.PI * 1.05, Math.PI * 1.95);
        ctx.fillStyle = "#78350f";
        ctx.fill();
        ctx.stroke();
        drawCircle(ctx, 56, 42, 3, INK, INK, 0);
        drawCircle(ctx, 72, 42, 3, INK, INK, 0);
        ctx.beginPath();
        ctx.arc(64, 47, 7, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        break;
      }
      case "flash": {
        ctx.beginPath();
        ctx.moveTo(74, 14);
        ctx.lineTo(34, 66);
        ctx.lineTo(62, 66);
        ctx.lineTo(50, 114);
        ctx.lineTo(96, 54);
        ctx.lineTo(68, 54);
        ctx.closePath();
        ctx.fillStyle = "#fde047";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        break;
      }
      case "light": {
        drawCircle(ctx, 64, 52, 29, "#fef08a", INK, 4.5);
        drawRoundedRect(ctx, 50, 78, 28, 22, 6, "#94a3b8", INK, 4);
        drawRoundedRect(ctx, 54, 98, 20, 10, 4, "#64748b", INK, 3.5);
        ctx.beginPath();
        ctx.moveTo(56, 62);
        ctx.lineTo(60, 48);
        ctx.lineTo(64, 56);
        ctx.lineTo(68, 48);
        ctx.lineTo(72, 62);
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#d97706";
        ctx.stroke();
        break;
      }
      case "pan": {
        ctx.beginPath();
        ctx.moveTo(78, 72);
        ctx.lineTo(114, 96);
        ctx.lineWidth = 14;
        ctx.strokeStyle = "#475569";
        ctx.stroke();
        ctx.lineWidth = 4;
        ctx.strokeStyle = INK;
        ctx.stroke();
        drawCircle(ctx, 54, 60, 36, "#334155", INK, 4.5);
        drawCircle(ctx, 54, 60, 26, "#64748b", INK, 3);
        break;
      }
      case "cake": {
        drawRoundedRect(ctx, 26, 54, 76, 50, 10, "#fde68a", INK, 4.5);
        ctx.beginPath();
        ctx.moveTo(26, 64);
        ctx.quadraticCurveTo(38, 78, 50, 64);
        ctx.quadraticCurveTo(64, 80, 78, 64);
        ctx.quadraticCurveTo(90, 76, 102, 64);
        ctx.lineTo(102, 54);
        ctx.lineTo(26, 54);
        ctx.closePath();
        ctx.fillStyle = "#f472b6";
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = INK;
        ctx.stroke();
        drawCircle(ctx, 64, 42, 11, "#ef4444", INK, 3.5);
        break;
      }
      case "bird": {
        ctx.beginPath();
        ctx.ellipse(62, 68, 34, 26, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(30, 68);
        ctx.lineTo(14, 54);
        ctx.lineTo(18, 78);
        ctx.closePath();
        ctx.fillStyle = "#0284c7";
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(54, 70, 18, 12, -0.2, 0, Math.PI * 2);
        ctx.fillStyle = "#7dd3fc";
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(92, 58);
        ctx.lineTo(112, 66);
        ctx.lineTo(92, 74);
        ctx.closePath();
        ctx.fillStyle = "#f59e0b";
        ctx.fill();
        ctx.stroke();
        drawCircle(ctx, 82, 58, 4.5, INK, INK, 0);
        break;
      }
      case "house": {
        drawRoundedRect(ctx, 30, 56, 68, 54, 6, "#fef3c7", INK, 4.5);
        ctx.beginPath();
        ctx.moveTo(18, 60);
        ctx.lineTo(64, 20);
        ctx.lineTo(110, 60);
        ctx.closePath();
        ctx.fillStyle = "#ef4444";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        drawRoundedRect(ctx, 52, 76, 24, 34, 6, "#b45309", INK, 3.5);
        drawCircle(ctx, 64, 44, 8, "#93c5fd", INK, 3);
        break;
      }
      case "sail": {
        ctx.beginPath();
        ctx.moveTo(46, 16);
        ctx.lineTo(46, 112);
        ctx.lineWidth = 7;
        ctx.strokeStyle = "#92400e";
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(50, 22);
        ctx.quadraticCurveTo(104, 54, 96, 98);
        ctx.lineTo(50, 98);
        ctx.closePath();
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(52, 66);
        ctx.lineTo(94, 66);
        ctx.lineWidth = 9;
        ctx.strokeStyle = "#ef4444";
        ctx.stroke();
        break;
      }
      case "boat": {
        ctx.beginPath();
        ctx.moveTo(16, 64);
        ctx.lineTo(112, 64);
        ctx.lineTo(96, 98);
        ctx.lineTo(32, 98);
        ctx.closePath();
        ctx.fillStyle = "#d97706";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        drawRoundedRect(ctx, 36, 54, 56, 10, 4, "#f59e0b", INK, 3.5);
        ctx.beginPath();
        ctx.moveTo(18, 106);
        ctx.quadraticCurveTo(40, 96, 64, 106);
        ctx.quadraticCurveTo(88, 116, 110, 106);
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#38bdf8";
        ctx.stroke();
        break;
      }
      case "bow": {
        ctx.beginPath();
        ctx.moveTo(64, 64);
        ctx.bezierCurveTo(20, 22, 16, 96, 64, 64);
        ctx.bezierCurveTo(112, 22, 108, 96, 64, 64);
        ctx.fillStyle = "#ef4444";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(58, 68);
        ctx.lineTo(38, 108);
        ctx.lineTo(52, 100);
        ctx.lineTo(62, 74);
        ctx.moveTo(70, 68);
        ctx.lineTo(90, 108);
        ctx.lineTo(76, 100);
        ctx.lineTo(66, 74);
        ctx.fillStyle = "#dc2626";
        ctx.fill();
        ctx.stroke();
        drawCircle(ctx, 64, 64, 12, "#f87171", INK, 4);
        break;
      }
      case "star": {
        drawStarShape(ctx, 64, 64, 5, 48, 22, "#facc15", 4.5);
        drawCircle(ctx, 55, 60, 3, INK, INK, 0);
        drawCircle(ctx, 73, 60, 3, INK, INK, 0);
        break;
      }
      case "fish": {
        ctx.beginPath();
        ctx.moveTo(36, 64);
        ctx.lineTo(14, 42);
        ctx.lineTo(14, 86);
        ctx.closePath();
        ctx.fillStyle = "#fb923c";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(68, 64, 38, 25, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#f97316";
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(64, 41);
        ctx.lineTo(64, 87);
        ctx.lineWidth = 8;
        ctx.strokeStyle = "#fed7aa";
        ctx.stroke();
        drawCircle(ctx, 88, 58, 4.5, INK, INK, 0);
        break;
      }
      case "cup": {
        ctx.beginPath();
        ctx.arc(92, 68, 16, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.lineWidth = 8;
        ctx.strokeStyle = "#14b8a6";
        ctx.stroke();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        drawRoundedRect(ctx, 30, 40, 62, 62, 12, "#2dd4bf", INK, 4.5);
        drawRoundedRect(ctx, 26, 36, 70, 12, 6, "#99f6e4", INK, 4);
        break;
      }
      case "hat": {
        ctx.beginPath();
        ctx.ellipse(64, 86, 48, 14, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#6366f1";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        drawRoundedRect(ctx, 38, 34, 52, 50, 16, "#818cf8", INK, 4.5);
        drawRoundedRect(ctx, 38, 68, 52, 12, 3, "#facc15", INK, 3.5);
        break;
      }
      case "ball": {
        drawCircle(ctx, 64, 64, 42, "#ef4444", INK, 4.5);
        ctx.beginPath();
        ctx.arc(64, 64, 42, -0.5, 0.8);
        ctx.lineTo(64, 64);
        ctx.closePath();
        ctx.fillStyle = "#facc15";
        ctx.fill();
        ctx.stroke();
        drawCircle(ctx, 64, 64, 11, "#ffffff", INK, 3.5);
        break;
      }
      case "fire": {
        ctx.beginPath();
        ctx.moveTo(64, 16);
        ctx.bezierCurveTo(100, 48, 102, 92, 64, 110);
        ctx.bezierCurveTo(26, 92, 28, 48, 64, 16);
        ctx.fillStyle = "#f97316";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(64, 46);
        ctx.bezierCurveTo(84, 68, 82, 96, 64, 104);
        ctx.bezierCurveTo(46, 96, 44, 68, 64, 46);
        ctx.fillStyle = "#fde047";
        ctx.fill();
        break;
      }
      case "moon": {
        ctx.beginPath();
        ctx.arc(64, 64, 40, 0.25 * Math.PI, 1.75 * Math.PI);
        ctx.quadraticCurveTo(54, 64, 64 + Math.cos(0.25 * Math.PI) * 40, 64 + Math.sin(0.25 * Math.PI) * 40);
        ctx.fillStyle = "#fde047";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        break;
      }
      case "butter": {
        drawRoundedRect(ctx, 22, 46, 84, 42, 8, "#fde047", INK, 4.5);
        drawRoundedRect(ctx, 28, 38, 72, 16, 6, "#fef08a", INK, 4);
        break;
      }
      case "fly": {
        ctx.beginPath();
        ctx.ellipse(48, 42, 20, 12, -0.5, 0, Math.PI * 2);
        ctx.ellipse(80, 42, 20, 12, 0.5, 0, Math.PI * 2);
        ctx.fillStyle = "#e0f2fe";
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(64, 72, 24, 20, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#334155";
        ctx.fill();
        ctx.stroke();
        drawCircle(ctx, 56, 66, 6, "#ffffff", INK, 2.5);
        drawCircle(ctx, 72, 66, 6, "#ffffff", INK, 2.5);
        break;
      }
      case "dog": {
        drawRoundedRect(ctx, 22, 46, 20, 44, 10, "#92400e", INK, 4);
        drawRoundedRect(ctx, 86, 46, 20, 44, 10, "#92400e", INK, 4);
        drawCircle(ctx, 64, 64, 34, "#d97706", INK, 4.5);
        drawCircle(ctx, 64, 74, 14, "#fef3c7", INK, 3);
        drawCircle(ctx, 64, 68, 6, INK, INK, 0);
        drawCircle(ctx, 52, 54, 4.5, INK, INK, 0);
        drawCircle(ctx, 76, 54, 4.5, INK, INK, 0);
        break;
      }
      case "tree": {
        drawRoundedRect(ctx, 54, 72, 20, 40, 4, "#92400e", INK, 4);
        drawCircle(ctx, 44, 62, 22, "#16a34a", INK, 4);
        drawCircle(ctx, 84, 62, 22, "#16a34a", INK, 4);
        drawCircle(ctx, 64, 42, 26, "#22c55e", INK, 4.5);
        break;
      }
      case "glasses": {
        drawRoundedRect(ctx, 18, 48, 38, 32, 10, "#38bdf8", INK, 4.5);
        drawRoundedRect(ctx, 72, 48, 38, 32, 10, "#38bdf8", INK, 4.5);
        ctx.beginPath();
        ctx.moveTo(56, 60);
        ctx.lineTo(72, 60);
        ctx.lineWidth = 5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        break;
      }
      case "drop": {
        ctx.beginPath();
        ctx.moveTo(64, 18);
        ctx.quadraticCurveTo(104, 68, 64, 108);
        ctx.quadraticCurveTo(24, 68, 64, 18);
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        drawCircle(ctx, 54, 72, 7, "#e0f2fe", INK, 0);
        break;
      }
      case "flake": {
        drawStarShape(ctx, 64, 64, 6, 44, 16, "#bae6fd", 4);
        drawCircle(ctx, 64, 64, 10, "#ffffff", INK, 3);
        break;
      }
      case "gold": {
        ctx.beginPath();
        ctx.moveTo(32, 48);
        ctx.lineTo(96, 48);
        ctx.lineTo(110, 88);
        ctx.lineTo(18, 88);
        ctx.closePath();
        ctx.fillStyle = "#facc15";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(40, 58);
        ctx.lineTo(88, 58);
        ctx.lineWidth = 5;
        ctx.strokeStyle = "#fef9c3";
        ctx.stroke();
        break;
      }
      case "bowl": {
        ctx.beginPath();
        ctx.arc(64, 56, 42, 0, Math.PI);
        ctx.closePath();
        ctx.fillStyle = "#06b6d4";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        drawRoundedRect(ctx, 20, 48, 88, 14, 6, "#67e8f9", INK, 4);
        break;
      }
      case "jelly": {
        drawRoundedRect(ctx, 34, 38, 60, 68, 14, "#a855f7", INK, 4.5);
        drawRoundedRect(ctx, 38, 24, 52, 16, 6, "#facc15", INK, 4);
        drawRoundedRect(ctx, 44, 58, 40, 26, 6, "#fef3c7", INK, 3);
        break;
      }
      case "tea": {
        drawRoundedRect(ctx, 36, 48, 56, 60, 10, "#fef3c7", INK, 4.5);
        ctx.beginPath();
        ctx.moveTo(64, 48);
        ctx.quadraticCurveTo(64, 24, 92, 24);
        ctx.lineWidth = 4;
        ctx.strokeStyle = INK;
        ctx.stroke();
        drawRoundedRect(ctx, 84, 16, 20, 18, 4, "#22c55e", INK, 3);
        break;
      }
      // ==================== COMPOUND INVENTIONS ====================
      case "sunflower": {
        ctx.beginPath();
        ctx.moveTo(64, 66);
        ctx.lineTo(64, 114);
        ctx.lineWidth = 9;
        ctx.strokeStyle = "#16a34a";
        ctx.stroke();
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI * 2 / 12;
          ctx.save();
          ctx.translate(64 + Math.cos(a) * 28, 50 + Math.sin(a) * 28);
          ctx.rotate(a);
          ctx.beginPath();
          ctx.ellipse(0, 0, 14, 7, 0, 0, Math.PI * 2);
          ctx.fillStyle = "#facc15";
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = INK;
          ctx.stroke();
          ctx.restore();
        }
        drawCircle(ctx, 64, 50, 20, "#78350f", INK, 4.5);
        drawCircle(ctx, 57, 48, 2.5, "#fef08a", INK, 0);
        drawCircle(ctx, 71, 48, 2.5, "#fef08a", INK, 0);
        break;
      }
      case "raincoat": {
        drawCircle(ctx, 64, 30, 18, "#facc15", INK, 4);
        drawIconArt(ctx, "coat");
        drawCircle(ctx, 24, 30, 6, "#38bdf8", INK, 2.5);
        drawCircle(ctx, 104, 36, 6, "#38bdf8", INK, 2.5);
        break;
      }
      case "snowman": {
        drawCircle(ctx, 64, 92, 24, "#ffffff", INK, 4);
        drawCircle(ctx, 64, 62, 18, "#ffffff", INK, 4);
        drawCircle(ctx, 64, 38, 14, "#ffffff", INK, 4);
        drawRoundedRect(ctx, 48, 48, 32, 8, 4, "#ef4444", INK, 3);
        drawRoundedRect(ctx, 46, 20, 36, 7, 3, "#1e293b", INK, 3);
        drawRoundedRect(ctx, 52, 8, 24, 14, 3, "#1e293b", INK, 3);
        ctx.beginPath();
        ctx.moveTo(64, 38);
        ctx.lineTo(80, 41);
        ctx.lineTo(64, 44);
        ctx.closePath();
        ctx.fillStyle = "#f97316";
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "flashlight": {
        ctx.beginPath();
        ctx.moveTo(74, 40);
        ctx.lineTo(118, 14);
        ctx.lineTo(118, 72);
        ctx.lineTo(74, 66);
        ctx.closePath();
        ctx.fillStyle = "rgba(253, 224, 71, 0.78)";
        ctx.fill();
        ctx.save();
        ctx.translate(54, 68);
        ctx.rotate(-0.45);
        drawRoundedRect(ctx, -38, -14, 60, 28, 8, "#ef4444", INK, 4.5);
        drawRoundedRect(ctx, 14, -20, 20, 40, 6, "#facc15", INK, 4.5);
        drawCircle(ctx, -6, 0, 5, "#1e293b", INK, 2);
        ctx.restore();
        break;
      }
      case "pancake": {
        ctx.beginPath();
        ctx.ellipse(64, 96, 48, 16, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#e2e8f0";
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = INK;
        ctx.stroke();
        for (const py of [84, 70, 56]) {
          ctx.beginPath();
          ctx.ellipse(64, py, 36, 13, 0, 0, Math.PI * 2);
          ctx.fillStyle = "#f59e0b";
          ctx.fill();
          ctx.lineWidth = 4;
          ctx.strokeStyle = INK;
          ctx.stroke();
        }
        drawRoundedRect(ctx, 52, 42, 24, 14, 4, "#fef08a", INK, 3.5);
        break;
      }
      case "birdhouse": {
        drawRoundedRect(ctx, 36, 52, 56, 56, 6, "#d97706", INK, 4.5);
        ctx.beginPath();
        ctx.moveTo(24, 56);
        ctx.lineTo(64, 20);
        ctx.lineTo(104, 56);
        ctx.closePath();
        ctx.fillStyle = "#16a34a";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        drawCircle(ctx, 64, 72, 13, "#1e293b", INK, 3.5);
        drawRoundedRect(ctx, 52, 92, 24, 7, 3, "#fde047", INK, 3);
        break;
      }
      case "sailboat": {
        ctx.beginPath();
        ctx.moveTo(60, 16);
        ctx.lineTo(100, 70);
        ctx.lineTo(60, 70);
        ctx.closePath();
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(54, 24);
        ctx.lineTo(28, 70);
        ctx.lineTo(54, 70);
        ctx.closePath();
        ctx.fillStyle = "#ef4444";
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(18, 76);
        ctx.lineTo(110, 76);
        ctx.lineTo(94, 102);
        ctx.lineTo(34, 102);
        ctx.closePath();
        ctx.fillStyle = "#2563eb";
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "rainbow": {
        const colors = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#3b82f6", "#a855f7"];
        colors.forEach((c, idx) => {
          ctx.beginPath();
          ctx.arc(64, 92, 48 - idx * 6.5, Math.PI, Math.PI * 2);
          ctx.lineWidth = 7.5;
          ctx.strokeStyle = c;
          ctx.stroke();
        });
        drawCircle(ctx, 26, 92, 14, "#ffffff", INK, 3.5);
        drawCircle(ctx, 102, 92, 14, "#ffffff", INK, 3.5);
        break;
      }
      case "starfish": {
        drawStarShape(ctx, 64, 64, 5, 48, 22, "#fb923c", 4.5);
        drawCircle(ctx, 56, 58, 3.5, INK, INK, 0);
        drawCircle(ctx, 72, 58, 3.5, INK, INK, 0);
        ctx.beginPath();
        ctx.arc(64, 66, 7, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.lineWidth = 3;
        ctx.strokeStyle = INK;
        ctx.stroke();
        break;
      }
      case "cupcake": {
        ctx.beginPath();
        ctx.moveTo(34, 68);
        ctx.lineTo(94, 68);
        ctx.lineTo(84, 108);
        ctx.lineTo(44, 108);
        ctx.closePath();
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = INK;
        ctx.stroke();
        drawCircle(ctx, 48, 60, 16, "#f472b6", INK, 4);
        drawCircle(ctx, 80, 60, 16, "#f472b6", INK, 4);
        drawCircle(ctx, 64, 48, 20, "#f9a8d4", INK, 4);
        drawCircle(ctx, 64, 28, 9, "#ef4444", INK, 3.5);
        break;
      }
      case "butterfly": {
        ctx.beginPath();
        ctx.ellipse(40, 50, 24, 18, -0.35, 0, Math.PI * 2);
        ctx.ellipse(88, 50, 24, 18, 0.35, 0, Math.PI * 2);
        ctx.fillStyle = "#f97316";
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = INK;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(44, 80, 18, 14, 0.35, 0, Math.PI * 2);
        ctx.ellipse(84, 80, 18, 14, -0.35, 0, Math.PI * 2);
        ctx.fillStyle = "#facc15";
        ctx.fill();
        ctx.stroke();
        drawRoundedRect(ctx, 58, 36, 12, 58, 6, "#1e293b", INK, 3.5);
        break;
      }
      case "sunglasses": {
        drawRoundedRect(ctx, 16, 46, 40, 34, 10, "#1e293b", INK, 4.5);
        drawRoundedRect(ctx, 72, 46, 40, 34, 10, "#1e293b", INK, 4.5);
        ctx.beginPath();
        ctx.moveTo(56, 58);
        ctx.lineTo(72, 58);
        ctx.lineWidth = 6;
        ctx.strokeStyle = "#f59e0b";
        ctx.stroke();
        break;
      }
      default: {
        drawCircle(ctx, 64, 64, 44, "#38bdf8", INK, 4.5);
        drawStarShape(ctx, 64, 64, 6, 30, 15, "#fde047", 3.5);
        break;
      }
    }
    ctx.restore();
  }
  function generateAllWorkshopTextures(scene) {
    for (const id of Object.keys(BASE_WORDS)) {
      const key = `icon_${id}`;
      if (!scene.textures.exists(key)) {
        const tex = scene.textures.createCanvas(key, SIZE, SIZE);
        if (tex) {
          drawIconArt(tex.context, id);
          tex.refresh();
        }
      }
    }
    for (const recipe of COMPOUND_RECIPES) {
      const key = `compound_${recipe.id}`;
      if (!scene.textures.exists(key)) {
        const tex = scene.textures.createCanvas(key, SIZE, SIZE);
        if (tex) {
          drawIconArt(tex.context, recipe.id);
          tex.refresh();
        }
      }
    }
    if (!scene.textures.exists("fx_spark")) {
      const tex = scene.textures.createCanvas("fx_spark", 32, 32);
      if (tex) {
        const ctx = tex.context;
        drawStarShape(ctx, 16, 16, 4, 14, 5, "#fef08a", 0);
        drawCircle(ctx, 16, 16, 5, "#ffffff", INK, 0);
        tex.refresh();
      }
    }
    if (!scene.textures.exists("fx_smoke")) {
      const tex = scene.textures.createCanvas("fx_smoke", 64, 64);
      if (tex) {
        const ctx = tex.context;
        drawCircle(ctx, 32, 34, 18, "#cbd5e1", INK, 3);
        drawCircle(ctx, 20, 32, 13, "#e2e8f0", INK, 3);
        drawCircle(ctx, 44, 32, 13, "#e2e8f0", INK, 3);
        drawCircle(ctx, 32, 22, 14, "#f1f5f9", INK, 3);
        tex.refresh();
      }
    }
    if (!scene.textures.exists("ui_star")) {
      const tex = scene.textures.createCanvas("ui_star", 64, 64);
      if (tex) {
        drawStarShape(tex.context, 32, 32, 5, 27, 12, "#facc15", 3.5);
        tex.refresh();
      }
    }
  }

  // src/art/scenarioRenderer.ts
  var INK2 = "#1b2845";
  var SCENARIO_TEX_W = 512;
  var SCENARIO_TEX_H = 256;
  function drawDottedNeed(ctx, x, y, r) {
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = "#fde047";
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#fde047";
    ctx.font = "bold 34px LilitaOne, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("?", x, y + 2);
    ctx.restore();
  }
  function renderScenarioArt(scene, textureKey, scenarioId, solved) {
    let tex = null;
    if (scene.textures.exists(textureKey)) {
      tex = scene.textures.get(textureKey);
    } else {
      tex = scene.textures.createCanvas(textureKey, SCENARIO_TEX_W, SCENARIO_TEX_H);
    }
    if (!tex) return;
    const ctx = tex.context;
    const W = SCENARIO_TEX_W;
    const H = SCENARIO_TEX_H;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    switch (scenarioId) {
      case "sunflower": {
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, "#60a5fa");
        sky.addColorStop(1, "#bae6fd");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);
        ctx.beginPath();
        ctx.arc(82, 58, 30, 0, Math.PI * 2);
        ctx.fillStyle = "#fde047";
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = INK2;
        ctx.stroke();
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(0, 186, W, 70);
        ctx.strokeStyle = INK2;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 186);
        ctx.lineTo(W, 186);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(212, 174);
        ctx.lineTo(300, 174);
        ctx.lineTo(286, 232);
        ctx.lineTo(226, 232);
        ctx.closePath();
        ctx.fillStyle = "#ea580c";
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#c2410c";
        ctx.fillRect(204, 162, 104, 16);
        ctx.strokeRect(204, 162, 104, 16);
        if (!solved) {
          drawDottedNeed(ctx, 256, 102, 44);
        } else {
          ctx.beginPath();
          ctx.moveTo(256, 162);
          ctx.lineTo(256, 86);
          ctx.lineWidth = 10;
          ctx.strokeStyle = "#15803d";
          ctx.stroke();
          for (let i = 0; i < 14; i++) {
            const a = i * Math.PI * 2 / 14;
            ctx.save();
            ctx.translate(256 + Math.cos(a) * 34, 78 + Math.sin(a) * 34);
            ctx.rotate(a);
            ctx.beginPath();
            ctx.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2);
            ctx.fillStyle = "#facc15";
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = INK2;
            ctx.stroke();
            ctx.restore();
          }
          ctx.beginPath();
          ctx.arc(256, 78, 22, 0, Math.PI * 2);
          ctx.fillStyle = "#78350f";
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case "raincoat": {
        ctx.fillStyle = solved ? "#64748b" : "#475569";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#94a3b8";
        ctx.strokeStyle = INK2;
        ctx.lineWidth = 4;
        for (const cx of [110, 256, 400]) {
          ctx.beginPath();
          ctx.arc(cx - 30, 44, 24, 0, Math.PI * 2);
          ctx.arc(cx, 34, 30, 0, Math.PI * 2);
          ctx.arc(cx + 30, 44, 24, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.strokeStyle = "#7dd3fc";
        ctx.lineWidth = 3;
        for (let rx = 40; rx < W; rx += 46) {
          ctx.beginPath();
          ctx.moveTo(rx, 74);
          ctx.lineTo(rx - 10, 108);
          ctx.moveTo(rx + 20, 118);
          ctx.lineTo(rx + 10, 152);
          ctx.stroke();
        }
        ctx.fillStyle = "#334155";
        ctx.fillRect(0, 198, W, 58);
        ctx.beginPath();
        ctx.arc(256, 118, 22, 0, Math.PI * 2);
        ctx.fillStyle = "#fed7aa";
        ctx.fill();
        ctx.strokeStyle = INK2;
        ctx.lineWidth = 4;
        ctx.stroke();
        if (!solved) {
          drawDottedNeed(ctx, 256, 174, 38);
        } else {
          ctx.beginPath();
          ctx.arc(256, 116, 26, Math.PI, Math.PI * 2);
          ctx.fillStyle = "#facc15";
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(232, 138);
          ctx.lineTo(280, 138);
          ctx.lineTo(298, 214);
          ctx.lineTo(214, 214);
          ctx.closePath();
          ctx.fillStyle = "#facc15";
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case "snowman": {
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        sky.addColorStop(0, "#3b82f6");
        sky.addColorStop(1, "#dbeafe");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.ellipse(256, 240, 320, 76, 0, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK2;
        ctx.lineWidth = 4;
        ctx.stroke();
        for (const tx of [74, 438]) {
          ctx.beginPath();
          ctx.moveTo(tx, 90);
          ctx.lineTo(tx + 44, 186);
          ctx.lineTo(tx - 44, 186);
          ctx.closePath();
          ctx.fillStyle = "#15803d";
          ctx.fill();
          ctx.stroke();
        }
        if (!solved) {
          drawDottedNeed(ctx, 256, 132, 48);
        } else {
          for (const [cy, r] of [[186, 32], [136, 24], [96, 18]]) {
            ctx.beginPath();
            ctx.arc(256, cy, r, 0, Math.PI * 2);
            ctx.fillStyle = "#ffffff";
            ctx.fill();
            ctx.stroke();
          }
          ctx.fillStyle = "#ef4444";
          ctx.fillRect(236, 112, 40, 10);
          ctx.strokeRect(236, 112, 40, 10);
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(238, 66, 36, 16);
          ctx.fillRect(230, 78, 52, 6);
        }
        break;
      }
      case "flashlight": {
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#1e293b";
        ctx.beginPath();
        ctx.arc(256, 236, 200, Math.PI, Math.PI * 2);
        ctx.fill();
        if (!solved) {
          ctx.fillStyle = "#fde047";
          ctx.beginPath();
          ctx.arc(366, 116, 7, 0, Math.PI * 2);
          ctx.arc(390, 116, 7, 0, Math.PI * 2);
          ctx.fill();
          drawDottedNeed(ctx, 178, 146, 44);
        } else {
          ctx.beginPath();
          ctx.moveTo(186, 134);
          ctx.lineTo(464, 34);
          ctx.lineTo(464, 224);
          ctx.lineTo(186, 166);
          ctx.closePath();
          ctx.fillStyle = "rgba(253, 224, 71, 0.35)";
          ctx.fill();
          ctx.fillStyle = "#ef4444";
          ctx.strokeStyle = INK2;
          ctx.lineWidth = 4;
          ctx.fillRect(104, 136, 76, 28);
          ctx.strokeRect(104, 136, 76, 28);
          ctx.fillStyle = "#facc15";
          ctx.fillRect(172, 130, 18, 40);
          ctx.strokeRect(172, 130, 18, 40);
          ctx.fillStyle = "#b45309";
          ctx.fillRect(344, 136, 86, 54);
          ctx.strokeRect(344, 136, 86, 54);
          ctx.fillStyle = "#facc15";
          ctx.fillRect(352, 122, 70, 18);
          ctx.strokeRect(352, 122, 70, 18);
        }
        break;
      }
      case "pancake": {
        ctx.fillStyle = "#fef3c7";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#d97706";
        ctx.fillRect(0, 176, W, 80);
        ctx.strokeStyle = INK2;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 176);
        ctx.lineTo(W, 176);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(256, 198, 92, 26, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.stroke();
        if (!solved) {
          drawDottedNeed(ctx, 256, 126, 44);
        } else {
          for (const py of [184, 164, 144, 124]) {
            ctx.beginPath();
            ctx.ellipse(256, py, 64, 18, 0, 0, Math.PI * 2);
            ctx.fillStyle = "#f59e0b";
            ctx.fill();
            ctx.stroke();
          }
          ctx.fillStyle = "#fef08a";
          ctx.fillRect(236, 102, 40, 18);
          ctx.strokeRect(236, 102, 40, 18);
        }
        break;
      }
      case "birdhouse": {
        ctx.fillStyle = "#bae6fd";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#78350f";
        ctx.strokeStyle = INK2;
        ctx.lineWidth = 4;
        ctx.fillRect(0, 0, 74, H);
        ctx.beginPath();
        ctx.moveTo(64, 152);
        ctx.lineTo(410, 134);
        ctx.lineWidth = 22;
        ctx.strokeStyle = "#78350f";
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(152, 126, 24, 18, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = INK2;
        ctx.stroke();
        if (!solved) {
          drawDottedNeed(ctx, 294, 92, 44);
        } else {
          ctx.fillStyle = "#d97706";
          ctx.fillRect(256, 76, 76, 68);
          ctx.strokeRect(256, 76, 76, 68);
          ctx.beginPath();
          ctx.moveTo(242, 80);
          ctx.lineTo(294, 34);
          ctx.lineTo(346, 80);
          ctx.closePath();
          ctx.fillStyle = "#16a34a";
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(294, 104, 14, 0, Math.PI * 2);
          ctx.fillStyle = "#1e293b";
          ctx.fill();
        }
        break;
      }
      case "sailboat": {
        ctx.fillStyle = "#7dd3fc";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#0284c7";
        ctx.fillRect(0, 166, W, 90);
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 4;
        for (let wx = 20; wx < W; wx += 90) {
          ctx.beginPath();
          ctx.arc(wx, 184, 24, 0.1 * Math.PI, 0.9 * Math.PI);
          ctx.stroke();
        }
        if (!solved) {
          drawDottedNeed(ctx, 256, 122, 46);
        } else {
          ctx.strokeStyle = INK2;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(256, 44);
          ctx.lineTo(324, 134);
          ctx.lineTo(256, 134);
          ctx.closePath();
          ctx.fillStyle = "#ffffff";
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(248, 56);
          ctx.lineTo(202, 134);
          ctx.lineTo(248, 134);
          ctx.closePath();
          ctx.fillStyle = "#ef4444";
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(186, 142);
          ctx.lineTo(334, 142);
          ctx.lineTo(310, 178);
          ctx.lineTo(210, 178);
          ctx.closePath();
          ctx.fillStyle = "#d97706";
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case "rainbow": {
        ctx.fillStyle = "#bae6fd";
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#22c55e";
        ctx.beginPath();
        ctx.ellipse(140, 246, 200, 74, 0, Math.PI, Math.PI * 2);
        ctx.ellipse(380, 246, 210, 82, 0, Math.PI, Math.PI * 2);
        ctx.fill();
        if (!solved) {
          drawDottedNeed(ctx, 256, 108, 46);
        } else {
          const colors = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#3b82f6", "#a855f7"];
          colors.forEach((c, idx) => {
            ctx.beginPath();
            ctx.arc(256, 206, 148 - idx * 12, Math.PI, Math.PI * 2);
            ctx.lineWidth = 13;
            ctx.strokeStyle = c;
            ctx.stroke();
          });
        }
        break;
      }
      case "starfish": {
        const sea = ctx.createLinearGradient(0, 0, 0, H);
        sea.addColorStop(0, "#0284c7");
        sea.addColorStop(1, "#0369a1");
        ctx.fillStyle = sea;
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "#fde68a";
        ctx.fillRect(0, 184, W, 72);
        ctx.strokeStyle = "#bae6fd";
        ctx.lineWidth = 3;
        for (const [bx, by, br] of [[92, 64, 10], [114, 102, 7], [412, 72, 12], [386, 120, 8]]) {
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (!solved) {
          drawDottedNeed(ctx, 256, 166, 44);
        } else {
          let rot = -Math.PI / 2;
          ctx.beginPath();
          for (let i = 0; i < 10; i++) {
            const r = i % 2 === 0 ? 52 : 22;
            const x = 256 + Math.cos(rot) * r;
            const y = 166 + Math.sin(rot) * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
            rot += Math.PI / 5;
          }
          ctx.closePath();
          ctx.fillStyle = "#fb923c";
          ctx.fill();
          ctx.lineWidth = 4;
          ctx.strokeStyle = INK2;
          ctx.stroke();
        }
        break;
      }
      case "cupcake": {
        ctx.fillStyle = "#fce7f3";
        ctx.fillRect(0, 0, W, H);
        const balloons = [
          [86, 72, "#ef4444"],
          [426, 72, "#3b82f6"],
          [386, 98, "#facc15"]
        ];
        for (const [bx, by, c] of balloons) {
          ctx.beginPath();
          ctx.ellipse(bx, by, 22, 28, 0, 0, Math.PI * 2);
          ctx.fillStyle = c;
          ctx.fill();
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = INK2;
          ctx.stroke();
        }
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = INK2;
        ctx.lineWidth = 4;
        ctx.fillRect(184, 192, 144, 14);
        ctx.strokeRect(184, 192, 144, 14);
        ctx.fillRect(242, 206, 28, 34);
        ctx.strokeRect(242, 206, 28, 34);
        if (!solved) {
          drawDottedNeed(ctx, 256, 134, 44);
        } else {
          ctx.beginPath();
          ctx.moveTo(212, 136);
          ctx.lineTo(300, 136);
          ctx.lineTo(286, 192);
          ctx.lineTo(226, 192);
          ctx.closePath();
          ctx.fillStyle = "#38bdf8";
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(234, 126, 22, 0, Math.PI * 2);
          ctx.arc(278, 126, 22, 0, Math.PI * 2);
          ctx.arc(256, 108, 26, 0, Math.PI * 2);
          ctx.fillStyle = "#f472b6";
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#fde047";
          ctx.fillRect(251, 66, 10, 26);
          ctx.strokeRect(251, 66, 10, 26);
          ctx.beginPath();
          ctx.arc(256, 58, 8, 0, Math.PI * 2);
          ctx.fillStyle = "#f97316";
          ctx.fill();
        }
        break;
      }
    }
    ctx.restore();
    tex.refresh();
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

  // src/audio/soundBank.ts
  var WorkshopSoundBank = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.72,
        muteStorageKey: "word_weld_workshop_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/workshop_bgm.mp3",
        gear_click: "assets/audio/gear_click.wav",
        press_clamp: "assets/audio/press_clamp.wav",
        spark_zap: "assets/audio/spark_zap.wav",
        steam_whistle: "assets/audio/steam_whistle.wav",
        chime_success: "assets/audio/chime_success.wav",
        bonus_chime: "assets/audio/bonus_chime.wav",
        buzzer_nonsense: "assets/audio/buzzer_nonsense.wav",
        victory_fanfare: "assets/audio/victory_fanfare.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 450 });
      }
    }
    play(key, opts) {
      this.audio.unlock();
      this.audio.playSfx(key, opts);
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 300 });
      }
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };
  var soundBank = new WorkshopSoundBank();

  // src/scenes/WorkshopScene.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestStars: 0,
    workshopsCompleted: 0,
    discoveredCompounds: []
  };
  var WorkshopScene = class extends import_phaser.default.Scene {
    // Run state
    screen = "title";
    score = 0;
    lives = 3;
    puzzleIndex = 0;
    bonusCount = 0;
    welding = false;
    slots = [null, null];
    cards = [];
    discoveredInRun = /* @__PURE__ */ new Set();
    saveData = structuredClone(DEFAULT_SAVE);
    nonsenseCount = 0;
    isCoarsePointer = false;
    elapsedTime = 0;
    electricTimer = 0;
    hintActive = false;
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    slotPositions = [
      { x: 600, y: 380 },
      { x: 760, y: 380 }
    ];
    slotW = 110;
    slotH = 110;
    chamberPos = { x: 680, y: 340 };
    scenarioPos = { x: 300, y: 270 };
    pressBaseY = 360;
    pressScale = 0.6;
    smithBaseY = 390;
    // Core display objects
    bgImage;
    pressSprite;
    smithSprite;
    chamberGlow;
    electricGfx;
    // Scenario display
    scenarioContainer;
    scenarioFrameGfx;
    scenarioImg;
    scenarioTitleText;
    scenarioClueText;
    // Press slots
    slotContainers = [];
    slotGfx = [];
    slotHintTexts = [];
    plusBadge;
    // HUD
    hudContainer;
    progressPillGfx;
    progressText;
    starText;
    bonusPillGfx;
    bonusText;
    muteBtn;
    muteLabel;
    hintBtn;
    clearBtn;
    promptHintText;
    // Toast / feedback banner
    toastContainer;
    toastGfx;
    toastText;
    toastTimer;
    // Morphed invention popup
    morphContainer;
    // Overlays
    titleOverlay;
    summaryOverlay;
    // Active lightweight VFX pools
    sparks = [];
    smokes = [];
    // Resize listener cleanup
    boundResize;
    constructor() {
      super({ key: "WorkshopScene" });
    }
    preload() {
      this.load.image("workshop_bg", "assets/backgrounds/workshop_bg.png");
      this.load.image("fusion_press", "assets/sprites/fusion_press.png");
      this.load.image("gadget_smith", "assets/sprites/gadget_smith.png");
    }
    create() {
      this.screen = "title";
      this.score = 0;
      this.lives = 3;
      this.puzzleIndex = 0;
      this.bonusCount = 0;
      this.welding = false;
      this.slots = [null, null];
      this.cards = [];
      this.sparks = [];
      this.smokes = [];
      this.discoveredInRun.clear();
      this.nonsenseCount = 0;
      this.elapsedTime = 0;
      this.electricTimer = 0;
      this.hintActive = false;
      this.isCoarsePointer = typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)").matches);
      this.viewW = this.scale.width;
      this.viewH = this.scale.height;
      generateAllWorkshopTextures(this);
      void soundBank.preload();
      void this.hydrateSave();
      this.bgImage = this.add.image(this.viewW / 2, this.viewH / 2, "workshop_bg").setDepth(0);
      this.chamberGlow = this.add.circle(this.chamberPos.x, this.chamberPos.y, 48, 3718648, 0.35).setDepth(4);
      this.pressSprite = this.add.image(this.chamberPos.x, this.pressBaseY, "fusion_press").setDepth(5);
      this.smithSprite = this.add.image(this.viewW * 0.88, this.smithBaseY, "gadget_smith").setDepth(6);
      this.electricGfx = this.add.graphics().setDepth(28);
      this.createScenarioFrame();
      this.createPressSlots();
      this.createHud();
      this.createToast();
      this.morphContainer = this.add.container(0, 0).setDepth(35).setVisible(false);
      this.createTitleOverlay();
      this.createSummaryOverlay();
      this.bindKeyboard();
      this.layoutAll(this.viewW, this.viewH);
      this.boundResize = (gameSize) => {
        this.layoutAll(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResize);
      this.loadScenario(0, false);
      this.events.once("shutdown", () => {
        if (this.boundResize) {
          this.scale.off("resize", this.boundResize);
        }
        this.toastTimer?.remove(false);
      });
    }
    async hydrateSave() {
      try {
        const loaded = await loadState("word_weld_save", DEFAULT_SAVE);
        if (loaded && typeof loaded === "object") {
          this.saveData = {
            ...structuredClone(DEFAULT_SAVE),
            ...loaded,
            bestStars: Number.isFinite(loaded.bestStars) ? loaded.bestStars : 0,
            workshopsCompleted: Number.isFinite(loaded.workshopsCompleted) ? loaded.workshopsCompleted : 0,
            discoveredCompounds: Array.isArray(loaded.discoveredCompounds) ? [...loaded.discoveredCompounds] : []
          };
        }
      } catch {
      }
    }
    persistSave() {
      const merged = /* @__PURE__ */ new Set([
        ...this.saveData.discoveredCompounds,
        ...Array.from(this.discoveredInRun)
      ]);
      this.saveData = {
        schemaVersion: 1,
        bestStars: Math.max(this.saveData.bestStars, this.score),
        workshopsCompleted: this.saveData.workshopsCompleted,
        discoveredCompounds: Array.from(merged)
      };
      void saveState("word_weld_save", this.saveData);
    }
    createScenarioFrame() {
      this.scenarioContainer = this.add.container(0, 0).setDepth(10);
      this.scenarioFrameGfx = this.add.graphics();
      renderScenarioArt(this, "scenario_canvas", SCENARIOS[0].id, false);
      this.scenarioImg = this.add.image(0, -14, "scenario_canvas");
      this.scenarioTitleText = this.add.text(0, -104, "BLUEPRINT PUZZLE #1", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#fef08a",
        stroke: "#1b2845",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.scenarioClueText = this.add.text(0, 88, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "16px",
        color: "#ffffff",
        align: "center",
        wordWrap: { width: 320 }
      }).setOrigin(0.5);
      this.scenarioContainer.add([
        this.scenarioFrameGfx,
        this.scenarioImg,
        this.scenarioTitleText,
        this.scenarioClueText
      ]);
    }
    createPressSlots() {
      const labels = ["WORD 1", "WORD 2"];
      for (let i = 0; i < 2; i++) {
        const container = this.add.container(0, 0).setDepth(14);
        const gfx = this.add.graphics();
        const hint = this.add.text(0, 0, labels[i], {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "16px",
          color: "#bae6fd",
          stroke: "#1b2845",
          strokeThickness: 3
        }).setOrigin(0.5);
        container.add([gfx, hint]);
        container.setInteractive(
          new import_phaser.default.Geom.Rectangle(-60, -60, 120, 120),
          import_phaser.default.Geom.Rectangle.Contains
        );
        container.on("pointerdown", () => {
          if (this.screen !== "playing" || this.welding) return;
          const placed = this.slots[i];
          if (placed) {
            soundBank.play("gear_click", { rate: 0.9 });
            this.returnCardToTray(placed);
            this.redrawSlots();
          }
        });
        this.slotContainers[i] = container;
        this.slotGfx[i] = gfx;
        this.slotHintTexts[i] = hint;
      }
      this.plusBadge = this.add.container(0, 0).setDepth(15);
      const plusGfx = this.add.graphics();
      plusGfx.fillStyle(16436245, 1);
      plusGfx.lineStyle(3.5, 1779781, 1);
      plusGfx.fillCircle(0, 0, 18);
      plusGfx.strokeCircle(0, 0, 18);
      const plusTxt = this.add.text(0, 0, "+", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "26px",
        color: "#1b2845"
      }).setOrigin(0.5);
      this.plusBadge.add([plusGfx, plusTxt]);
    }
    createHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(40);
      this.progressPillGfx = this.add.graphics();
      this.progressText = this.add.text(0, 0, "Puzzle 1 / 10", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "19px",
        color: "#ffffff",
        stroke: "#1b2845",
        strokeThickness: 3
      }).setOrigin(0, 0.5);
      this.starText = this.add.text(0, 0, "\u2605 0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#fde047",
        stroke: "#1b2845",
        strokeThickness: 3
      }).setOrigin(0, 0.5);
      this.bonusPillGfx = this.add.graphics();
      this.bonusText = this.add.text(0, 0, "Bonus: 0", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#bae6fd",
        fontStyle: "bold"
      }).setOrigin(0.5);
      this.promptHintText = this.add.text(
        0,
        0,
        this.isCoarsePointer ? "Tap or drag two words into the Fusion Press!" : "Drag, click, or press 1\u20136 to weld two words! (Esc to clear)",
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "14px",
          color: "#e0f2fe",
          backgroundColor: "rgba(15, 30, 52, 0.72)",
          padding: { x: 12, y: 4 }
        }
      ).setOrigin(0.5);
      this.hintBtn = this.makePillButton("HINT", 165063, 16777215, () => {
        if (this.screen !== "playing" || this.welding) return;
        this.triggerHint();
      });
      this.clearBtn = this.makePillButton("CLEAR", 4674921, 16777215, () => {
        if (this.screen !== "playing" || this.welding) return;
        this.clearSlots();
      });
      this.muteBtn = this.makePillButton("SFX ON", 14251782, 16777215, () => {
        const muted = soundBank.toggleMute();
        this.muteLabel.setText(muted ? "MUTED" : "SFX ON");
      });
      this.muteLabel = this.muteBtn.getAt(1);
      this.muteLabel.setText(soundBank.isMuted() ? "MUTED" : "SFX ON");
      this.hudContainer.add([
        this.progressPillGfx,
        this.progressText,
        this.starText,
        this.bonusPillGfx,
        this.bonusText,
        this.promptHintText,
        this.hintBtn,
        this.clearBtn,
        this.muteBtn
      ]);
    }
    makePillButton(label, fillColor, textColor, onClick) {
      const c = this.add.container(0, 0);
      const w = 86;
      const h = 44;
      const g = this.add.graphics();
      g.fillStyle(1779781, 0.45);
      g.fillRoundedRect(-w / 2, -h / 2 + 3, w, h, 12);
      g.fillStyle(fillColor, 1);
      g.lineStyle(3, 1779781, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
      const t = this.add.text(0, 0, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "15px",
        color: `#${textColor.toString(16).padStart(6, "0")}`,
        stroke: "#1b2845",
        strokeThickness: 2
      }).setOrigin(0.5);
      c.add([g, t]);
      c.setInteractive(new import_phaser.default.Geom.Rectangle(-w / 2, -h / 2, w, h), import_phaser.default.Geom.Rectangle.Contains);
      c.on("pointerdown", () => {
        soundBank.unlockAndStartBgm();
        this.tweens.add({ targets: c, scale: 0.92, duration: 70, yoyo: true });
        onClick();
      });
      return c;
    }
    createToast() {
      this.toastContainer = this.add.container(0, 0).setDepth(36).setAlpha(0);
      this.toastGfx = this.add.graphics();
      this.toastText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "17px",
        color: "#ffffff",
        fontStyle: "bold",
        align: "center"
      }).setOrigin(0.5);
      this.toastContainer.add([this.toastGfx, this.toastText]);
    }
    showToast(message, accentColor = 959977, durationMs = 2400) {
      this.toastTimer?.remove(false);
      this.toastText.setText(message);
      const padX = 24;
      const padY = 10;
      const bw = Math.max(240, Math.min(this.viewW - 40, this.toastText.width + padX * 2));
      const bh = Math.max(42, this.toastText.height + padY * 2);
      this.toastGfx.clear();
      this.toastGfx.fillStyle(988970, 0.92);
      this.toastGfx.lineStyle(3.5, accentColor, 1);
      this.toastGfx.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
      this.toastGfx.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
      this.toastContainer.setAlpha(1).setScale(0.9);
      this.tweens.add({
        targets: this.toastContainer,
        scale: 1,
        duration: 180,
        ease: "Back.easeOut"
      });
      this.toastTimer = this.time.delayedCall(durationMs, () => {
        this.tweens.add({
          targets: this.toastContainer,
          alpha: 0,
          duration: 240
        });
      });
    }
    createTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(60);
      const scrim = this.add.rectangle(0, 0, 2e3, 1200, 991030, 0.52).setInteractive();
      scrim.on("pointerdown", () => this.startGame());
      const plaque = this.add.graphics();
      plaque.fillStyle(1454674, 0.96);
      plaque.lineStyle(5, 16436245, 1);
      plaque.fillRoundedRect(-270, -135, 540, 270, 22);
      plaque.strokeRoundedRect(-270, -135, 540, 270, 22);
      for (const [rx, ry] of [[-248, -113], [248, -113], [-248, 113], [248, 113]]) {
        plaque.fillStyle(16096779, 1);
        plaque.fillCircle(rx, ry, 7);
        plaque.lineStyle(2, 1779781, 1);
        plaque.strokeCircle(rx, ry, 7);
      }
      const title = this.add.text(0, -68, "WORD WELD\nWORKSHOP", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "46px",
        color: "#fde047",
        stroke: "#1b2845",
        strokeThickness: 7,
        align: "center",
        lineSpacing: -4
      }).setOrigin(0.5);
      const subtitle = this.add.text(0, 16, "Fuse two base words in the press to invent the right contraption!", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "16px",
        color: "#e0f2fe",
        align: "center",
        wordWrap: { width: 460 }
      }).setOrigin(0.5);
      const startBtn = this.add.container(0, 84);
      const btnGfx = this.add.graphics();
      btnGfx.fillStyle(1779781, 0.6);
      btnGfx.fillRoundedRect(-126, -26, 252, 58, 16);
      btnGfx.fillStyle(16096779, 1);
      btnGfx.lineStyle(4, 1779781, 1);
      btnGfx.fillRoundedRect(-126, -30, 252, 58, 16);
      btnGfx.strokeRoundedRect(-126, -30, 252, 58, 16);
      const btnText = this.add.text(0, -1, "START WELDING", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "26px",
        color: "#ffffff",
        stroke: "#1b2845",
        strokeThickness: 5
      }).setOrigin(0.5);
      startBtn.add([btnGfx, btnText]);
      startBtn.setInteractive(new import_phaser.default.Geom.Rectangle(-126, -30, 252, 58), import_phaser.default.Geom.Rectangle.Contains);
      startBtn.on("pointerdown", (ptr) => {
        ptr.event?.stopPropagation();
        this.startGame();
      });
      this.tweens.add({
        targets: startBtn,
        scale: 1.04,
        duration: 650,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
      this.titleOverlay.add([scrim, plaque, title, subtitle, startBtn]);
    }
    createSummaryOverlay() {
      this.summaryOverlay = this.add.container(0, 0).setDepth(65).setVisible(false);
      const scrim = this.add.rectangle(0, 0, 2e3, 1200, 991030, 0.72).setInteractive();
      const plaque = this.add.graphics();
      plaque.fillStyle(1454674, 0.97);
      plaque.lineStyle(5, 16436245, 1);
      plaque.fillRoundedRect(-270, -155, 540, 310, 22);
      plaque.strokeRoundedRect(-270, -155, 540, 310, 22);
      const heading = this.add.text(0, -104, "WORKSHOP MASTER!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "42px",
        color: "#fde047",
        stroke: "#1b2845",
        strokeThickness: 6
      }).setOrigin(0.5);
      const statsText = this.add.text(0, -12, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "20px",
        color: "#ffffff",
        align: "center",
        lineSpacing: 10
      }).setOrigin(0.5).setName("summaryStats");
      const replayBtn = this.add.container(0, 96);
      const btnGfx = this.add.graphics();
      btnGfx.fillStyle(1779781, 0.6);
      btnGfx.fillRoundedRect(-118, -24, 236, 56, 16);
      btnGfx.fillStyle(2278750, 1);
      btnGfx.lineStyle(4, 1779781, 1);
      btnGfx.fillRoundedRect(-118, -28, 236, 56, 16);
      btnGfx.strokeRoundedRect(-118, -28, 236, 56, 16);
      const btnText = this.add.text(0, 0, "PLAY AGAIN", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "26px",
        color: "#ffffff",
        stroke: "#1b2845",
        strokeThickness: 5
      }).setOrigin(0.5);
      replayBtn.add([btnGfx, btnText]);
      replayBtn.setInteractive(new import_phaser.default.Geom.Rectangle(-118, -28, 236, 56), import_phaser.default.Geom.Rectangle.Contains);
      replayBtn.on("pointerdown", () => this.restartWorkshop());
      this.summaryOverlay.add([scrim, plaque, heading, statsText, replayBtn]);
    }
    bindKeyboard() {
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.screen === "title") {
          if (ev.code === "Space" || ev.code === "Enter") {
            this.startGame();
          }
          return;
        }
        if (this.screen === "gameover") {
          if (ev.code === "Space" || ev.code === "Enter") {
            this.restartWorkshop();
          }
          return;
        }
        if (this.welding) return;
        if (ev.key >= "1" && ev.key <= "6") {
          const idx = parseInt(ev.key, 10) - 1;
          this.selectTokenByIndex(idx);
        } else if (ev.code === "Backspace" || ev.code === "Escape") {
          this.clearSlots();
        } else if (ev.code === "Space" || ev.code === "Enter") {
          if (this.slots[0] && this.slots[1]) {
            this.triggerWeld();
          }
        }
      });
    }
    startGame() {
      if (this.screen !== "title") return;
      soundBank.unlockAndStartBgm();
      soundBank.play("gear_click");
      this.screen = "playing";
      this.titleOverlay.setVisible(false);
      this.hudContainer.setVisible(true);
      this.loadScenario(0, true);
    }
    restartWorkshop() {
      soundBank.unlockAndStartBgm();
      soundBank.play("gear_click");
      this.score = 0;
      this.puzzleIndex = 0;
      this.bonusCount = 0;
      this.nonsenseCount = 0;
      this.discoveredInRun.clear();
      this.welding = false;
      this.screen = "playing";
      this.summaryOverlay.setVisible(false);
      this.hudContainer.setVisible(true);
      this.loadScenario(0, true);
    }
    currentScenario() {
      return SCENARIOS[Math.min(this.puzzleIndex, SCENARIOS.length - 1)];
    }
    loadScenario(index, animateEntrance) {
      this.puzzleIndex = index;
      this.welding = false;
      this.hintActive = false;
      this.slots = [null, null];
      for (const c of this.cards) {
        c.container.destroy(true);
      }
      this.cards = [];
      const sc = this.currentScenario();
      renderScenarioArt(this, "scenario_canvas", sc.id, false);
      this.scenarioImg.setTexture("scenario_canvas");
      this.scenarioTitleText.setText(`BLUEPRINT #${index + 1}`);
      this.scenarioClueText.setText(sc.clue);
      const shuffled = [...sc.tokens];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = (i * 7 + index * 3 + 2) % (i + 1);
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      shuffled.forEach((wordId, idx) => {
        const card = this.createTokenCard(wordId, idx);
        this.cards.push(card);
      });
      this.updateHudText();
      this.layoutTokens();
      this.redrawSlots();
      if (animateEntrance) {
        this.cards.forEach((card, i) => {
          card.container.setScale(0.7).setAlpha(0);
          this.tweens.add({
            targets: card.container,
            scale: 1,
            alpha: 1,
            duration: 240,
            delay: i * 40,
            ease: "Back.easeOut"
          });
        });
      }
    }
    createTokenCard(wordId, index) {
      const def = BASE_WORDS[wordId] ?? { id: wordId, label: wordId, accent: "#38bdf8" };
      const container = this.add.container(0, 0).setDepth(20);
      const bg = this.add.graphics();
      const icon = this.add.image(0, -14, `icon_${wordId}`).setDisplaySize(54, 54);
      const label = this.add.text(0, 32, def.label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#1b2845"
      }).setOrigin(0.5);
      const keyBadge = this.add.container(-38, -40);
      const badgeGfx = this.add.graphics();
      badgeGfx.fillStyle(1779781, 0.9);
      badgeGfx.fillCircle(0, 0, 11);
      const badgeTxt = this.add.text(0, 0, `${index + 1}`, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#fde047",
        fontStyle: "bold"
      }).setOrigin(0.5);
      keyBadge.add([badgeGfx, badgeTxt]);
      keyBadge.setVisible(!this.isCoarsePointer);
      container.add([bg, icon, label, keyBadge]);
      const card = {
        index,
        wordId,
        container,
        bg,
        icon,
        label,
        keyBadge,
        homeX: 0,
        homeY: 0,
        cardW: 108,
        cardH: 106,
        placedSlot: null,
        dragStartX: 0,
        dragStartY: 0,
        wasDragged: false
      };
      container.setInteractive(
        new import_phaser.default.Geom.Rectangle(-54, -53, 108, 106),
        import_phaser.default.Geom.Rectangle.Contains
      );
      this.input.setDraggable(container);
      container.on("pointerdown", (ptr) => {
        if (this.screen !== "playing" || this.welding) return;
        soundBank.unlockAndStartBgm();
        card.dragStartX = ptr.x;
        card.dragStartY = ptr.y;
        card.wasDragged = false;
        container.setDepth(32);
        this.tweens.add({ targets: container, scale: 1.07, duration: 90 });
      });
      container.on("drag", (_ptr, dragX, dragY) => {
        if (this.screen !== "playing" || this.welding) return;
        if (import_phaser.default.Math.Distance.Between(card.dragStartX, card.dragStartY, _ptr.x, _ptr.y) > 8) {
          card.wasDragged = true;
        }
        container.setPosition(dragX, dragY);
      });
      container.on("pointerup", () => {
        if (this.screen !== "playing" || this.welding) return;
        container.setDepth(card.placedSlot !== null ? 24 : 20);
        this.tweens.add({ targets: container, scale: 1, duration: 90 });
        if (!card.wasDragged) {
          if (card.placedSlot !== null) {
            soundBank.play("gear_click", { rate: 0.9 });
            this.returnCardToTray(card);
          } else {
            this.placeCardInNextOpenSlot(card);
          }
          this.redrawSlots();
          return;
        }
        const dropRadius = Math.max(this.slotW, this.slotH) * 0.85;
        const d0 = import_phaser.default.Math.Distance.Between(
          container.x,
          container.y,
          this.slotPositions[0].x,
          this.slotPositions[0].y
        );
        const d1 = import_phaser.default.Math.Distance.Between(
          container.x,
          container.y,
          this.slotPositions[1].x,
          this.slotPositions[1].y
        );
        if (d0 <= dropRadius && d0 <= d1) {
          this.placeCardInSlot(card, 0);
        } else if (d1 <= dropRadius) {
          this.placeCardInSlot(card, 1);
        } else {
          soundBank.play("gear_click", { rate: 0.85 });
          this.returnCardToTray(card);
        }
        this.redrawSlots();
      });
      return card;
    }
    drawTokenCardBg(card, highlight = false) {
      const w = card.cardW;
      const h = card.cardH;
      const def = BASE_WORDS[card.wordId];
      const accentNum = def ? parseInt(def.accent.replace("#", ""), 16) : 3718648;
      card.bg.clear();
      card.bg.fillStyle(1779781, 0.35);
      card.bg.fillRoundedRect(-w / 2, -h / 2 + 5, w, h, 14);
      card.bg.fillStyle(highlight ? 16710083 : 16776171, 1);
      card.bg.lineStyle(highlight ? 4.5 : 3.5, highlight ? 16096779 : 1779781, 1);
      card.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      card.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
      card.bg.fillStyle(accentNum, 0.25);
      card.bg.fillRoundedRect(-w / 2 + 5, h / 2 - 30, w - 10, 24, 8);
    }
    selectTokenByIndex(index) {
      if (this.screen !== "playing" || this.welding) return;
      const card = this.cards[index];
      if (!card) return;
      soundBank.unlockAndStartBgm();
      if (card.placedSlot !== null) {
        soundBank.play("gear_click", { rate: 0.9 });
        this.returnCardToTray(card);
      } else {
        this.placeCardInNextOpenSlot(card);
      }
      this.redrawSlots();
    }
    placeCardInNextOpenSlot(card) {
      if (!this.slots[0]) {
        this.placeCardInSlot(card, 0);
      } else if (!this.slots[1]) {
        this.placeCardInSlot(card, 1);
      } else {
        this.placeCardInSlot(card, 1);
      }
    }
    placeCardInSlot(card, slotIdx) {
      if (card.placedSlot !== null && card.placedSlot !== slotIdx) {
        this.slots[card.placedSlot] = null;
      }
      const existing = this.slots[slotIdx];
      if (existing && existing !== card) {
        this.returnCardToTray(existing);
      }
      this.slots[slotIdx] = card;
      card.placedSlot = slotIdx;
      card.container.setDepth(24);
      soundBank.play("gear_click", { rate: 1.05 + slotIdx * 0.12 });
      const target = this.slotPositions[slotIdx];
      this.tweens.add({
        targets: card.container,
        x: target.x,
        y: target.y,
        duration: 180,
        ease: "Back.easeOut"
      });
      if (this.slots[0] && this.slots[1]) {
        this.time.delayedCall(260, () => {
          if (this.screen === "playing" && !this.welding && this.slots[0] && this.slots[1]) {
            this.triggerWeld();
          }
        });
      }
    }
    returnCardToTray(card) {
      if (card.placedSlot !== null) {
        this.slots[card.placedSlot] = null;
        card.placedSlot = null;
      }
      card.container.setDepth(20);
      this.tweens.add({
        targets: card.container,
        x: card.homeX,
        y: card.homeY,
        duration: 210,
        ease: "Back.easeOut"
      });
    }
    clearSlots() {
      if (this.welding) return;
      let cleared = false;
      for (let i = 0; i < 2; i++) {
        const card = this.slots[i];
        if (card) {
          this.returnCardToTray(card);
          cleared = true;
        }
      }
      if (cleared) {
        soundBank.play("steam_whistle", { volume: 0.55 });
        this.redrawSlots();
      }
    }
    triggerHint() {
      const sc = this.currentScenario();
      this.hintActive = true;
      soundBank.play("gear_click", { rate: 1.3 });
      this.cards.forEach((c) => {
        const isPart = c.wordId === sc.wordA || c.wordId === sc.wordB;
        this.drawTokenCardBg(c, isPart);
        if (isPart) {
          this.tweens.add({
            targets: c.container,
            y: c.container.y - 10,
            duration: 180,
            yoyo: true,
            repeat: 1
          });
        }
      });
      this.showToast(`Hint: Try combining "${sc.wordA}" + another word!`, 3718648, 2200);
    }
    triggerWeld() {
      const cardA = this.slots[0];
      const cardB = this.slots[1];
      if (!cardA || !cardB || this.welding) return;
      this.welding = true;
      const sc = this.currentScenario();
      const wordA = cardA.wordId;
      const wordB = cardB.wordId;
      soundBank.play("press_clamp");
      this.electricTimer = 0.55;
      this.chamberGlow.setFillStyle(16436245, 0.85);
      this.tweens.add({
        targets: this.pressSprite,
        scaleY: this.pressScale * 0.91,
        scaleX: this.pressScale * 1.06,
        duration: 160,
        yoyo: true,
        ease: "Quad.easeInOut"
      });
      this.tweens.add({
        targets: [cardA.container, cardB.container],
        x: this.chamberPos.x,
        y: this.chamberPos.y,
        scale: 0.72,
        duration: 210,
        ease: "Cubic.easeIn"
      });
      this.time.delayedCall(150, () => {
        soundBank.play("spark_zap");
        this.spawnSparks(this.chamberPos.x, this.chamberPos.y, 26, 16638023);
      });
      this.time.delayedCall(540, () => {
        const recipe = findRecipe(wordA, wordB);
        const reversed = !recipe ? findReversedRecipe(wordA, wordB) : null;
        if (recipe && recipe.id === sc.targetCompound) {
          this.handleTargetSuccess(recipe.id, sc, cardA, cardB);
        } else if (recipe) {
          this.handleBonusCompound(recipe.id, recipe.label, cardA, cardB);
        } else if (reversed) {
          this.handleReversedOrder(reversed.wordA, reversed.wordB, cardA, cardB);
        } else {
          this.handleNonsensePairing(wordA, wordB, cardA, cardB);
        }
      });
    }
    handleTargetSuccess(compoundId, sc, cardA, cardB) {
      soundBank.play("chime_success");
      soundBank.play("steam_whistle", { volume: 0.45 });
      this.spawnSparks(this.chamberPos.x, this.chamberPos.y, 34, 3718648);
      cardA.container.setVisible(false);
      cardB.container.setVisible(false);
      this.slots = [null, null];
      this.redrawSlots();
      this.tweens.add({
        targets: this.smithSprite,
        y: this.smithBaseY - 24,
        duration: 200,
        yoyo: true,
        repeat: 1,
        ease: "Quad.easeOut"
      });
      this.showMorphedInvention(compoundId, compoundId.toUpperCase(), true, () => {
        renderScenarioArt(this, "scenario_canvas", sc.id, true);
        this.scenarioImg.setTexture("scenario_canvas");
        this.spawnSparks(this.scenarioPos.x, this.scenarioPos.y, 28, 16436245);
        this.tweens.add({
          targets: this.scenarioContainer,
          scale: 1.06,
          duration: 180,
          yoyo: true,
          ease: "Back.easeOut"
        });
        this.score += 1;
        this.discoveredInRun.add(compoundId);
        this.updateHudText();
        this.persistSave();
        this.showToast(sc.solvedText, 2278750, 1900);
        this.time.delayedCall(1550, () => {
          if (this.puzzleIndex + 1 < SCENARIOS.length) {
            this.loadScenario(this.puzzleIndex + 1, true);
          } else {
            this.showWorkshopSummary();
          }
        });
      });
    }
    handleBonusCompound(compoundId, label, cardA, cardB) {
      soundBank.play("bonus_chime");
      soundBank.play("steam_whistle", { volume: 0.5 });
      this.spawnSparks(this.chamberPos.x, this.chamberPos.y, 20, 3718648);
      if (!this.discoveredInRun.has(compoundId)) {
        this.discoveredInRun.add(compoundId);
        this.bonusCount += 1;
        this.updateHudText();
        this.persistSave();
      }
      this.showToast(
        `Neat invention! You welded ${label.toUpperCase()}! Now find what fits this blueprint.`,
        3718648,
        2600
      );
      this.showMorphedInvention(compoundId, label.toUpperCase(), false, () => {
        this.bounceCardsBack(cardA, cardB);
      });
    }
    handleReversedOrder(wordA, wordB, cardA, cardB) {
      soundBank.play("bonus_chime", { rate: 0.85 });
      soundBank.play("steam_whistle", { volume: 0.55 });
      this.spawnSmokeCloud(this.chamberPos.x, this.chamberPos.y - 26, 4);
      this.showToast(`Almost! Try swapping the order: ${wordA} + ${wordB}!`, 16096779, 2500);
      this.bounceCardsBack(cardA, cardB);
    }
    handleNonsensePairing(wordA, wordB, cardA, cardB) {
      this.nonsenseCount += 1;
      soundBank.play("buzzer_nonsense");
      soundBank.play("steam_whistle", { volume: 0.6 });
      this.spawnSmokeCloud(this.chamberPos.x, this.chamberPos.y - 24, 9);
      this.tweens.add({
        targets: this.pressSprite,
        x: this.chamberPos.x + 8,
        duration: 55,
        yoyo: true,
        repeat: 3,
        onComplete: () => this.pressSprite.setX(this.chamberPos.x)
      });
      this.showToast(getSillyQuip(wordA, wordB, this.nonsenseCount), 16347926, 2300);
      this.bounceCardsBack(cardA, cardB);
    }
    bounceCardsBack(cardA, cardB) {
      this.chamberGlow.setFillStyle(3718648, 0.35);
      this.slots = [null, null];
      cardA.placedSlot = null;
      cardB.placedSlot = null;
      cardA.container.setDepth(20);
      cardB.container.setDepth(20);
      this.tweens.add({
        targets: cardA.container,
        x: cardA.homeX,
        y: cardA.homeY,
        scale: 1,
        duration: 320,
        ease: "Bounce.easeOut"
      });
      this.tweens.add({
        targets: cardB.container,
        x: cardB.homeX,
        y: cardB.homeY,
        scale: 1,
        duration: 320,
        ease: "Bounce.easeOut",
        onComplete: () => {
          this.welding = false;
          this.redrawSlots();
        }
      });
    }
    showMorphedInvention(compoundId, label, flyToScenario, onDone) {
      this.morphContainer.removeAll(true);
      this.morphContainer.setPosition(this.chamberPos.x, this.chamberPos.y).setScale(0.3).setAlpha(1).setVisible(true);
      const cardGfx = this.add.graphics();
      cardGfx.fillStyle(1454674, 0.96);
      cardGfx.lineStyle(5, flyToScenario ? 16436245 : 3718648, 1);
      cardGfx.fillRoundedRect(-84, -76, 168, 152, 18);
      cardGfx.strokeRoundedRect(-84, -76, 168, 152, 18);
      const icon = this.add.image(0, -16, `compound_${compoundId}`).setDisplaySize(86, 86);
      const txt = this.add.text(0, 48, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color: "#fde047",
        stroke: "#1b2845",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.morphContainer.add([cardGfx, icon, txt]);
      this.tweens.add({
        targets: this.morphContainer,
        scale: 1.08,
        duration: 280,
        ease: "Back.easeOut",
        onComplete: () => {
          if (flyToScenario) {
            this.time.delayedCall(420, () => {
              this.tweens.add({
                targets: this.morphContainer,
                x: this.scenarioPos.x,
                y: this.scenarioPos.y - 10,
                scale: 0.45,
                alpha: 0.15,
                duration: 420,
                ease: "Cubic.easeInOut",
                onComplete: () => {
                  this.morphContainer.setVisible(false);
                  this.chamberGlow.setFillStyle(3718648, 0.35);
                  onDone();
                }
              });
            });
          } else {
            this.time.delayedCall(900, () => {
              this.tweens.add({
                targets: this.morphContainer,
                scale: 0.4,
                alpha: 0,
                duration: 220,
                onComplete: () => {
                  this.morphContainer.setVisible(false);
                  onDone();
                }
              });
            });
          }
        }
      });
    }
    showWorkshopSummary() {
      this.screen = "gameover";
      this.welding = false;
      this.saveData.workshopsCompleted += 1;
      this.persistSave();
      soundBank.play("victory_fanfare");
      this.spawnSparks(this.viewW * 0.5, this.viewH * 0.35, 40, 16436245);
      const statsTxt = this.summaryOverlay.getByName("summaryStats");
      if (statsTxt) {
        statsTxt.setText(
          `Stars Earned: ${this.score} / ${SCENARIOS.length} \u2605
Bonus Inventions Found: ${this.bonusCount}
Total Blueprints Discovered: ${this.saveData.discoveredCompounds.length}`
        );
      }
      this.summaryOverlay.setVisible(true);
    }
    spawnSparks(x, y, count, tint) {
      for (let i = 0; i < count; i++) {
        const angle = import_phaser.default.Math.FloatBetween(0, Math.PI * 2);
        const speed = import_phaser.default.Math.FloatBetween(90, 290);
        const s = this.add.image(x, y, "fx_spark").setDepth(38).setTint(i % 2 === 0 ? tint : 16777215).setScale(import_phaser.default.Math.FloatBetween(0.4, 0.95));
        this.sparks.push({
          sprite: s,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60,
          life: 0,
          maxLife: import_phaser.default.Math.FloatBetween(0.35, 0.72),
          rotSpeed: import_phaser.default.Math.FloatBetween(-9, 9)
        });
      }
    }
    spawnSmokeCloud(x, y, count) {
      for (let i = 0; i < count; i++) {
        const s = this.add.image(
          x + import_phaser.default.Math.FloatBetween(-26, 26),
          y + import_phaser.default.Math.FloatBetween(-10, 10),
          "fx_smoke"
        ).setDepth(34).setScale(0.35);
        this.smokes.push({
          sprite: s,
          vx: import_phaser.default.Math.FloatBetween(-45, 45),
          vy: import_phaser.default.Math.FloatBetween(-120, -65),
          life: 0,
          maxLife: import_phaser.default.Math.FloatBetween(0.65, 1.05),
          startScale: import_phaser.default.Math.FloatBetween(0.45, 0.75)
        });
      }
    }
    updateHudText() {
      this.progressText.setText(`Puzzle ${this.puzzleIndex + 1} / ${SCENARIOS.length}`);
      this.starText.setText(`\u2605 ${this.score}`);
      this.bonusText.setText(`Bonus: ${this.bonusCount}`);
    }
    redrawSlots() {
      const hw = this.slotW / 2;
      const hh = this.slotH / 2;
      for (let i = 0; i < 2; i++) {
        const gfx = this.slotGfx[i];
        const filled = this.slots[i] !== null;
        gfx.clear();
        gfx.fillStyle(filled ? 1981023 : 992576, filled ? 0.5 : 0.78);
        gfx.lineStyle(3.5, filled ? 16436245 : 3718648, 1);
        gfx.fillRoundedRect(-hw, -hh, this.slotW, this.slotH, 14);
        gfx.strokeRoundedRect(-hw, -hh, this.slotW, this.slotH, 14);
        this.slotHintTexts[i].setVisible(!filled);
      }
    }
    layoutAll(w, h) {
      this.viewW = w;
      this.viewH = h;
      const isShort = h < 480;
      const isNarrow = w < 700;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h - 1024 * bgScale / 2).setScale(bgScale);
      const hudY = isShort ? 26 : 32;
      const leftX = isShort ? 56 : 24;
      this.progressPillGfx.clear();
      this.progressPillGfx.fillStyle(992576, 0.88);
      this.progressPillGfx.lineStyle(3, 3718648, 1);
      this.progressPillGfx.fillRoundedRect(leftX, hudY - 21, 212, 42, 12);
      this.progressPillGfx.strokeRoundedRect(leftX, hudY - 21, 212, 42, 12);
      this.progressText.setPosition(leftX + 14, hudY);
      this.starText.setPosition(leftX + 150, hudY);
      const bonusX = leftX + 272;
      this.bonusPillGfx.clear();
      if (!isNarrow) {
        this.bonusPillGfx.fillStyle(992576, 0.82);
        this.bonusPillGfx.lineStyle(2.5, 3718648, 0.8);
        this.bonusPillGfx.fillRoundedRect(bonusX - 50, hudY - 18, 100, 36, 10);
        this.bonusPillGfx.strokeRoundedRect(bonusX - 50, hudY - 18, 100, 36, 10);
        this.bonusText.setPosition(bonusX, hudY).setVisible(true);
      } else {
        this.bonusText.setVisible(false);
      }
      const btnGap = 94;
      const rightMargin = 54;
      this.muteBtn.setPosition(w - rightMargin, hudY);
      this.clearBtn.setPosition(w - rightMargin - btnGap, hudY);
      this.hintBtn.setPosition(w - rightMargin - btnGap * 2, hudY);
      const trayTop = h - (isShort ? 104 : 148);
      const stageTop = hudY + 30;
      const stageMidY = (stageTop + trayTop) / 2;
      const stageH = Math.max(150, trayTop - stageTop);
      const scW = Math.min(isShort ? 280 : 390, w * (isNarrow ? 0.44 : 0.34));
      const scImgW = scW - 22;
      const scImgH = Math.min(scImgW * (SCENARIO_TEX_H / SCENARIO_TEX_W), stageH * 0.56);
      const scTotalH = scImgH + (isShort ? 66 : 86);
      const scX = isNarrow ? w * 0.25 : w * 0.24;
      const scY = stageMidY - (isShort ? 4 : 8);
      this.scenarioPos = { x: scX, y: scY };
      this.scenarioContainer.setPosition(scX, scY);
      this.scenarioFrameGfx.clear();
      this.scenarioFrameGfx.fillStyle(1454674, 0.94);
      this.scenarioFrameGfx.lineStyle(4, 16436245, 1);
      this.scenarioFrameGfx.fillRoundedRect(-scW / 2, -scTotalH / 2, scW, scTotalH, 16);
      this.scenarioFrameGfx.strokeRoundedRect(-scW / 2, -scTotalH / 2, scW, scTotalH, 16);
      this.scenarioTitleText.setPosition(0, -scTotalH / 2 + (isShort ? 14 : 18)).setFontSize(isShort ? "14px" : "18px");
      this.scenarioImg.setPosition(0, -scTotalH / 2 + (isShort ? 26 : 34) + scImgH / 2).setDisplaySize(scImgW, scImgH);
      this.scenarioClueText.setPosition(0, scTotalH / 2 - (isShort ? 20 : 26)).setFontSize(isShort ? "13px" : "15px").setWordWrapWidth(scW - 24);
      const pressX = isNarrow ? w * 0.72 : w * 0.62;
      const desiredPressH = Math.min(stageH * 0.96, isShort ? 200 : 320);
      this.pressScale = desiredPressH / 512;
      this.pressBaseY = trayTop - desiredPressH * 0.45;
      this.pressSprite.setPosition(pressX, this.pressBaseY).setScale(this.pressScale);
      this.chamberPos = {
        x: pressX,
        y: this.pressBaseY + (298 - 256) * this.pressScale
      };
      this.chamberGlow.setPosition(this.chamberPos.x, this.chamberPos.y).setRadius(42 * this.pressScale);
      this.slotW = Math.min(isShort ? 76 : 104, w * 0.12);
      this.slotH = Math.min(isShort ? 74 : 102, stageH * 0.36);
      const slotOffsetX = Math.max(this.slotW * 0.85, desiredPressH * 0.44);
      const slotY = this.chamberPos.y + (isShort ? 4 : 8);
      this.slotPositions = [
        { x: pressX - slotOffsetX, y: slotY },
        { x: pressX + slotOffsetX, y: slotY }
      ];
      this.slotContainers[0].setPosition(this.slotPositions[0].x, this.slotPositions[0].y);
      this.slotContainers[1].setPosition(this.slotPositions[1].x, this.slotPositions[1].y);
      this.slotHintTexts[0].setFontSize(isShort ? "13px" : "15px");
      this.slotHintTexts[1].setFontSize(isShort ? "13px" : "15px");
      this.plusBadge.setPosition(pressX, slotY).setScale(isShort ? 0.78 : 1);
      this.redrawSlots();
      const showSmith = w >= 780;
      this.smithSprite.setVisible(showSmith);
      if (showSmith) {
        const smithH = Math.min(stageH * 0.86, isShort ? 170 : 270);
        this.smithBaseY = trayTop - smithH * 0.46;
        this.smithSprite.setPosition(w - Math.max(70, w * 0.09), this.smithBaseY).setScale(smithH / 512);
      }
      this.promptHintText.setPosition(scX, Math.min(trayTop - 16, scY + scTotalH / 2 + 22)).setVisible(!isShort);
      this.toastContainer.setPosition(w / 2, Math.max(hudY + 52, stageTop + 26));
      const overlayScale = Math.min(1, (w - 32) / 560, (h - 28) / 330);
      this.titleOverlay.setPosition(w / 2, h / 2).setScale(overlayScale);
      this.summaryOverlay.setPosition(w / 2, h / 2).setScale(overlayScale);
      this.layoutTokens();
    }
    layoutTokens() {
      const w = this.viewW;
      const h = this.viewH;
      const isShort = h < 480;
      const count = Math.max(1, this.cards.length);
      const padX = Math.min(36, w * 0.04);
      const gap = Math.min(14, w * 0.015);
      const availW = w - padX * 2 - gap * (count - 1);
      const cardW = Math.min(118, Math.max(70, availW / count));
      const cardH = isShort ? 82 : Math.min(112, Math.max(88, h * 0.165));
      const trayY = h - cardH / 2 - (isShort ? 10 : 18);
      const totalW = count * cardW + (count - 1) * gap;
      const startX = (w - totalW) / 2 + cardW / 2;
      this.cards.forEach((card, i) => {
        card.cardW = cardW;
        card.cardH = cardH;
        card.homeX = startX + i * (cardW + gap);
        card.homeY = trayY;
        const iconSize = Math.min(cardW * 0.56, cardH * 0.5);
        card.icon.setPosition(0, -cardH * 0.14).setDisplaySize(iconSize, iconSize);
        card.label.setPosition(0, cardH * 0.3).setFontSize(`${Math.round(Math.min(20, Math.max(14, cardW * 0.2)))}px`);
        card.keyBadge.setPosition(-cardW / 2 + 15, -cardH / 2 + 15);
        card.container.setInteractive(
          new import_phaser.default.Geom.Rectangle(-cardW / 2, -cardH / 2, cardW, cardH),
          import_phaser.default.Geom.Rectangle.Contains
        );
        this.drawTokenCardBg(
          card,
          this.hintActive && (card.wordId === this.currentScenario().wordA || card.wordId === this.currentScenario().wordB)
        );
        if (card.placedSlot !== null) {
          const pos = this.slotPositions[card.placedSlot];
          card.container.setPosition(pos.x, pos.y);
        } else {
          card.container.setPosition(card.homeX, card.homeY);
        }
      });
    }
    stepSimulation(dt) {
      this.elapsedTime += dt;
      const pulse = 0.28 + Math.sin(this.elapsedTime * 3.2) * 0.12;
      if (this.electricTimer <= 0) {
        this.chamberGlow.setAlpha(pulse);
      }
      if (this.smithSprite.visible && !this.welding) {
        this.smithSprite.y = this.smithBaseY + Math.sin(this.elapsedTime * 2.4) * 3.5;
      }
      this.electricGfx.clear();
      if (this.electricTimer > 0) {
        this.electricTimer = Math.max(0, this.electricTimer - dt);
        const cx = this.chamberPos.x;
        const cy = this.chamberPos.y;
        const r = 46 * this.pressScale;
        for (let b = 0; b < 4; b++) {
          this.electricGfx.lineStyle(b === 0 ? 4 : 2.5, b % 2 === 0 ? 16638023 : 3718648, 0.95);
          this.electricGfx.beginPath();
          const startX = cx - r;
          const startY = cy + import_phaser.default.Math.FloatBetween(-r * 0.6, r * 0.6);
          this.electricGfx.moveTo(startX, startY);
          for (let seg = 1; seg <= 4; seg++) {
            const px = startX + r * 2 * seg / 4;
            const py = cy + import_phaser.default.Math.FloatBetween(-r * 0.7, r * 0.7);
            this.electricGfx.lineTo(px, py);
          }
          this.electricGfx.strokePath();
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sp.sprite.destroy();
          this.sparks.splice(i, 1);
          continue;
        }
        sp.vy += 420 * dt;
        sp.sprite.x += sp.vx * dt;
        sp.sprite.y += sp.vy * dt;
        sp.sprite.rotation += sp.rotSpeed * dt;
        sp.sprite.setAlpha(1 - sp.life / sp.maxLife);
      }
      for (let i = this.smokes.length - 1; i >= 0; i--) {
        const sm = this.smokes[i];
        sm.life += dt;
        if (sm.life >= sm.maxLife) {
          sm.sprite.destroy();
          this.smokes.splice(i, 1);
          continue;
        }
        const p = sm.life / sm.maxLife;
        sm.sprite.x += sm.vx * dt;
        sm.sprite.y += sm.vy * dt;
        sm.sprite.setScale(sm.startScale + p * 0.9);
        sm.sprite.setAlpha(1 - p);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    getStateSnapshot() {
      const sc = this.currentScenario();
      return {
        screen: this.screen,
        score: this.score,
        lives: this.lives,
        puzzleIndex: this.puzzleIndex,
        totalPuzzles: SCENARIOS.length,
        targetWord: sc.targetCompound,
        slots: [this.slots[0]?.wordId ?? null, this.slots[1]?.wordId ?? null],
        welding: this.welding,
        bonusCount: this.bonusCount,
        player: {
          x: Math.round(this.chamberPos.x),
          y: Math.round(this.chamberPos.y)
        }
      };
    }
  };

  // src/main.ts
  async function waitForFonts() {
    if (!document.fonts?.load) return;
    await Promise.race([
      Promise.all([
        document.fonts.load("400 32px LilitaOne"),
        document.fonts.load("400 18px VarelaRound"),
        document.fonts.ready
      ]),
      new Promise((resolve) => setTimeout(resolve, 1500))
    ]);
  }
  async function boot() {
    await waitForFonts();
    const scene = new WorkshopScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#1b3149",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    const handle = {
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
        game.scene.pause("WorkshopScene");
      },
      resume() {
        game.scene.resume("WorkshopScene");
      },
      startGame() {
        scene.startGame();
      },
      selectTokenByIndex(index) {
        scene.selectTokenByIndex(index);
      },
      clearSlots() {
        scene.clearSlots();
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLThZY2VTUS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvV29ya3Nob3BTY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9kYXRhL3B1enpsZXMudHMiLCAiLi4vc3JjL2FydC9pY29uUmVuZGVyZXIudHMiLCAiLi4vc3JjL2FydC9zY2VuYXJpb1JlbmRlcmVyLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL3NvdW5kQmFuay50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBXb3Jrc2hvcFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvV29ya3Nob3BTY2VuZSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVIYW5kbGUgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gd2FpdEZvckZvbnRzKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoIWRvY3VtZW50LmZvbnRzPy5sb2FkKSByZXR1cm47XG4gIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgUHJvbWlzZS5hbGwoW1xuICAgICAgZG9jdW1lbnQuZm9udHMubG9hZCgnNDAwIDMycHggTGlsaXRhT25lJyksXG4gICAgICBkb2N1bWVudC5mb250cy5sb2FkKCc0MDAgMThweCBWYXJlbGFSb3VuZCcpLFxuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgXSksXG4gICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgMTUwMCkpLFxuICBdKTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgd2FpdEZvckZvbnRzKCk7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgV29ya3Nob3BTY2VuZSgpO1xuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzFiMzE0OScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHNjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnV29ya3Nob3BTY2VuZScpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZ2FtZS5zY2VuZS5yZXN1bWUoJ1dvcmtzaG9wU2NlbmUnKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgc2VsZWN0VG9rZW5CeUluZGV4KGluZGV4OiBudW1iZXIpIHtcbiAgICAgIHNjZW5lLnNlbGVjdFRva2VuQnlJbmRleChpbmRleCk7XG4gICAgfSxcbiAgICBjbGVhclNsb3RzKCkge1xuICAgICAgc2NlbmUuY2xlYXJTbG90cygpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBCQVNFX1dPUkRTLFxuICBTQ0VOQVJJT1MsXG4gIGZpbmRSZWNpcGUsXG4gIGZpbmRSZXZlcnNlZFJlY2lwZSxcbiAgZ2V0U2lsbHlRdWlwLFxufSBmcm9tICcuLi9kYXRhL3B1enpsZXMnO1xuaW1wb3J0IHsgZ2VuZXJhdGVBbGxXb3Jrc2hvcFRleHR1cmVzIH0gZnJvbSAnLi4vYXJ0L2ljb25SZW5kZXJlcic7XG5pbXBvcnQgeyByZW5kZXJTY2VuYXJpb0FydCwgU0NFTkFSSU9fVEVYX1csIFNDRU5BUklPX1RFWF9IIH0gZnJvbSAnLi4vYXJ0L3NjZW5hcmlvUmVuZGVyZXInO1xuaW1wb3J0IHsgc291bmRCYW5rIH0gZnJvbSAnLi4vYXVkaW8vc291bmRCYW5rJztcbmltcG9ydCB0eXBlIHsgR2FtZVNjcmVlbiwgR2FtZVN0YXRlU25hcHNob3QsIFNhdmVEYXRhLCBTY2VuYXJpb0RlZiB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFN0YXJzOiAwLFxuICB3b3Jrc2hvcHNDb21wbGV0ZWQ6IDAsXG4gIGRpc2NvdmVyZWRDb21wb3VuZHM6IFtdLFxufTtcblxuaW50ZXJmYWNlIFRva2VuQ2FyZCB7XG4gIGluZGV4OiBudW1iZXI7XG4gIHdvcmRJZDogc3RyaW5nO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGljb246IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBrZXlCYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgaG9tZVg6IG51bWJlcjtcbiAgaG9tZVk6IG51bWJlcjtcbiAgY2FyZFc6IG51bWJlcjtcbiAgY2FyZEg6IG51bWJlcjtcbiAgcGxhY2VkU2xvdDogbnVtYmVyIHwgbnVsbDsgLy8gMCBvciAxIG9yIG51bGxcbiAgZHJhZ1N0YXJ0WDogbnVtYmVyO1xuICBkcmFnU3RhcnRZOiBudW1iZXI7XG4gIHdhc0RyYWdnZWQ6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBBY3RpdmVTcGFyayB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgcm90U3BlZWQ6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEFjdGl2ZVNtb2tlIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzdGFydFNjYWxlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBXb3Jrc2hvcFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgLy8gUnVuIHN0YXRlXG4gIHB1YmxpYyBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwdWJsaWMgc2NvcmUgPSAwO1xuICBwdWJsaWMgbGl2ZXMgPSAzO1xuICBwdWJsaWMgcHV6emxlSW5kZXggPSAwO1xuICBwdWJsaWMgYm9udXNDb3VudCA9IDA7XG4gIHB1YmxpYyB3ZWxkaW5nID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBzbG90czogW1Rva2VuQ2FyZCB8IG51bGwsIFRva2VuQ2FyZCB8IG51bGxdID0gW251bGwsIG51bGxdO1xuICBwcml2YXRlIGNhcmRzOiBUb2tlbkNhcmRbXSA9IFtdO1xuICBwcml2YXRlIGRpc2NvdmVyZWRJblJ1biA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICBwcml2YXRlIG5vbnNlbnNlQ291bnQgPSAwO1xuICBwcml2YXRlIGlzQ29hcnNlUG9pbnRlciA9IGZhbHNlO1xuICBwcml2YXRlIGVsYXBzZWRUaW1lID0gMDtcbiAgcHJpdmF0ZSBlbGVjdHJpY1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBoaW50QWN0aXZlID0gZmFsc2U7XG5cbiAgLy8gTGF5b3V0IG1ldHJpY3NcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgc2xvdFBvc2l0aW9uczogW3sgeDogbnVtYmVyOyB5OiBudW1iZXIgfSwgeyB4OiBudW1iZXI7IHk6IG51bWJlciB9XSA9IFtcbiAgICB7IHg6IDYwMCwgeTogMzgwIH0sXG4gICAgeyB4OiA3NjAsIHk6IDM4MCB9LFxuICBdO1xuICBwcml2YXRlIHNsb3RXID0gMTEwO1xuICBwcml2YXRlIHNsb3RIID0gMTEwO1xuICBwcml2YXRlIGNoYW1iZXJQb3MgPSB7IHg6IDY4MCwgeTogMzQwIH07XG4gIHByaXZhdGUgc2NlbmFyaW9Qb3MgPSB7IHg6IDMwMCwgeTogMjcwIH07XG4gIHByaXZhdGUgcHJlc3NCYXNlWSA9IDM2MDtcbiAgcHJpdmF0ZSBwcmVzc1NjYWxlID0gMC42O1xuICBwcml2YXRlIHNtaXRoQmFzZVkgPSAzOTA7XG5cbiAgLy8gQ29yZSBkaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHByZXNzU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNtaXRoU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNoYW1iZXJHbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgcHJpdmF0ZSBlbGVjdHJpY0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBTY2VuYXJpbyBkaXNwbGF5XG4gIHByaXZhdGUgc2NlbmFyaW9Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHNjZW5hcmlvRnJhbWVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2NlbmFyaW9JbWchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2NlbmFyaW9UaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY2VuYXJpb0NsdWVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gUHJlc3Mgc2xvdHNcbiAgcHJpdmF0ZSBzbG90Q29udGFpbmVyczogW1BoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIsIFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXJdID0gW10gYXMgYW55O1xuICBwcml2YXRlIHNsb3RHZng6IFtQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljc10gPSBbXSBhcyBhbnk7XG4gIHByaXZhdGUgc2xvdEhpbnRUZXh0czogW1BoYXNlci5HYW1lT2JqZWN0cy5UZXh0LCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dF0gPSBbXSBhcyBhbnk7XG4gIHByaXZhdGUgcGx1c0JhZGdlITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBIVURcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHByb2dyZXNzUGlsbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwcm9ncmVzc1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJvbnVzUGlsbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBib251c1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoaW50QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBjbGVhckJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcHJvbXB0SGludFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBUb2FzdCAvIGZlZWRiYWNrIGJhbm5lclxuICBwcml2YXRlIHRvYXN0Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0b2FzdEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0b2FzdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyPzogUGhhc2VyLlRpbWUuVGltZXJFdmVudDtcblxuICAvLyBNb3JwaGVkIGludmVudGlvbiBwb3B1cFxuICBwcml2YXRlIG1vcnBoQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBPdmVybGF5c1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3VtbWFyeU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIEFjdGl2ZSBsaWdodHdlaWdodCBWRlggcG9vbHNcbiAgcHJpdmF0ZSBzcGFya3M6IEFjdGl2ZVNwYXJrW10gPSBbXTtcbiAgcHJpdmF0ZSBzbW9rZXM6IEFjdGl2ZVNtb2tlW10gPSBbXTtcblxuICAvLyBSZXNpemUgbGlzdGVuZXIgY2xlYW51cFxuICBwcml2YXRlIGJvdW5kUmVzaXplPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnV29ya3Nob3BTY2VuZScgfSk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd29ya3Nob3BfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3dvcmtzaG9wX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZnVzaW9uX3ByZXNzJywgJ2Fzc2V0cy9zcHJpdGVzL2Z1c2lvbl9wcmVzcy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dhZGdldF9zbWl0aCcsICdhc3NldHMvc3ByaXRlcy9nYWRnZXRfc21pdGgucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBmbGFncyAoc2luZ2xldG9uIHNjZW5lIHNhZmV0eSlcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5wdXp6bGVJbmRleCA9IDA7XG4gICAgdGhpcy5ib251c0NvdW50ID0gMDtcbiAgICB0aGlzLndlbGRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNsb3RzID0gW251bGwsIG51bGxdO1xuICAgIHRoaXMuY2FyZHMgPSBbXTtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMuc21va2VzID0gW107XG4gICAgdGhpcy5kaXNjb3ZlcmVkSW5SdW4uY2xlYXIoKTtcbiAgICB0aGlzLm5vbnNlbnNlQ291bnQgPSAwO1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgPSAwO1xuICAgIHRoaXMuZWxlY3RyaWNUaW1lciA9IDA7XG4gICAgdGhpcy5oaW50QWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgIEJvb2xlYW4od2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzKTtcblxuICAgIHRoaXMudmlld1cgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIHRoaXMudmlld0ggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGdlbmVyYXRlQWxsV29ya3Nob3BUZXh0dXJlcyh0aGlzKTtcbiAgICB2b2lkIHNvdW5kQmFuay5wcmVsb2FkKCk7XG4gICAgdm9pZCB0aGlzLmh5ZHJhdGVTYXZlKCk7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UodGhpcy52aWV3VyAvIDIsIHRoaXMudmlld0ggLyAyLCAnd29ya3Nob3BfYmcnKS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIENoYW1iZXIgZ2xvdyAoYmVoaW5kIHByZXNzIGhvbGxvdyBhcmNoKVxuICAgIHRoaXMuY2hhbWJlckdsb3cgPSB0aGlzLmFkZFxuICAgICAgLmNpcmNsZSh0aGlzLmNoYW1iZXJQb3MueCwgdGhpcy5jaGFtYmVyUG9zLnksIDQ4LCAweDM4YmRmOCwgMC4zNSlcbiAgICAgIC5zZXREZXB0aCg0KTtcblxuICAgIC8vIDMuIEZ1c2lvbiBQcmVzcyAmIEdhZGdldC1TbWl0aCBNYXNjb3RcbiAgICB0aGlzLnByZXNzU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UodGhpcy5jaGFtYmVyUG9zLngsIHRoaXMucHJlc3NCYXNlWSwgJ2Z1c2lvbl9wcmVzcycpLnNldERlcHRoKDUpO1xuICAgIHRoaXMuc21pdGhTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh0aGlzLnZpZXdXICogMC44OCwgdGhpcy5zbWl0aEJhc2VZLCAnZ2FkZ2V0X3NtaXRoJykuc2V0RGVwdGgoNik7XG5cbiAgICAvLyA0LiBFbGVjdHJpYyBhcmNzIGxheWVyXG4gICAgdGhpcy5lbGVjdHJpY0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjgpO1xuXG4gICAgLy8gNS4gVmlzdWFsIFNjZW5hcmlvIEZyYW1lXG4gICAgdGhpcy5jcmVhdGVTY2VuYXJpb0ZyYW1lKCk7XG5cbiAgICAvLyA2LiBQcmVzcyBTbG90cyAoU2xvdCBBICsgU2xvdCBCKVxuICAgIHRoaXMuY3JlYXRlUHJlc3NTbG90cygpO1xuXG4gICAgLy8gNy4gSFVEXG4gICAgdGhpcy5jcmVhdGVIdWQoKTtcblxuICAgIC8vIDguIFRvYXN0IEJhbm5lclxuICAgIHRoaXMuY3JlYXRlVG9hc3QoKTtcblxuICAgIC8vIDkuIE1vcnBoZWQgSW52ZW50aW9uIFBvcCBDb250YWluZXJcbiAgICB0aGlzLm1vcnBoQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDM1KS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIDEwLiBUaXRsZSAmIFN1bW1hcnkgT3ZlcmxheXNcbiAgICB0aGlzLmNyZWF0ZVRpdGxlT3ZlcmxheSgpO1xuICAgIHRoaXMuY3JlYXRlU3VtbWFyeU92ZXJsYXkoKTtcblxuICAgIC8vIDExLiBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmJpbmRLZXlib2FyZCgpO1xuXG4gICAgLy8gMTIuIEluaXRpYWwgbGF5b3V0ICYgcmVzaXplIGxpc3RlbmVyXG4gICAgdGhpcy5sYXlvdXRBbGwodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgdGhpcy5ib3VuZFJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRBbGwoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplKTtcblxuICAgIC8vIFByZXBhcmUgZmlyc3Qgc2NlbmFyaW8gYmVoaW5kIHRoZSB0aXRsZSBvdmVybGF5IHNvIHRoZSB3b3Jrc2hvcCBsb29rcyBhbGl2ZSFcbiAgICB0aGlzLmxvYWRTY2VuYXJpbygwLCBmYWxzZSk7XG5cbiAgICAvLyBDbGVhbnVwIG9uIHNodXRkb3duXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5ib3VuZFJlc2l6ZSkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZSk7XG4gICAgICB9XG4gICAgICB0aGlzLnRvYXN0VGltZXI/LnJlbW92ZShmYWxzZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KCd3b3JkX3dlbGRfc2F2ZScsIERFRkFVTFRfU0FWRSk7XG4gICAgICBpZiAobG9hZGVkICYmIHR5cGVvZiBsb2FkZWQgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIHRoaXMuc2F2ZURhdGEgPSB7XG4gICAgICAgICAgLi4uc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSksXG4gICAgICAgICAgLi4ubG9hZGVkLFxuICAgICAgICAgIGJlc3RTdGFyczogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5iZXN0U3RhcnMpID8gKGxvYWRlZC5iZXN0U3RhcnMgYXMgbnVtYmVyKSA6IDAsXG4gICAgICAgICAgd29ya3Nob3BzQ29tcGxldGVkOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLndvcmtzaG9wc0NvbXBsZXRlZClcbiAgICAgICAgICAgID8gKGxvYWRlZC53b3Jrc2hvcHNDb21wbGV0ZWQgYXMgbnVtYmVyKVxuICAgICAgICAgICAgOiAwLFxuICAgICAgICAgIGRpc2NvdmVyZWRDb21wb3VuZHM6IEFycmF5LmlzQXJyYXkobG9hZGVkLmRpc2NvdmVyZWRDb21wb3VuZHMpXG4gICAgICAgICAgICA/IFsuLi5sb2FkZWQuZGlzY292ZXJlZENvbXBvdW5kc11cbiAgICAgICAgICAgIDogW10sXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgc3RvcmFnZSBlcnJvcnMgZ3JhY2VmdWxseVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFNhdmUoKTogdm9pZCB7XG4gICAgY29uc3QgbWVyZ2VkID0gbmV3IFNldChbXG4gICAgICAuLi50aGlzLnNhdmVEYXRhLmRpc2NvdmVyZWRDb21wb3VuZHMsXG4gICAgICAuLi5BcnJheS5mcm9tKHRoaXMuZGlzY292ZXJlZEluUnVuKSxcbiAgICBdKTtcbiAgICB0aGlzLnNhdmVEYXRhID0ge1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGJlc3RTdGFyczogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U3RhcnMsIHRoaXMuc2NvcmUpLFxuICAgICAgd29ya3Nob3BzQ29tcGxldGVkOiB0aGlzLnNhdmVEYXRhLndvcmtzaG9wc0NvbXBsZXRlZCxcbiAgICAgIGRpc2NvdmVyZWRDb21wb3VuZHM6IEFycmF5LmZyb20obWVyZ2VkKSxcbiAgICB9O1xuICAgIHZvaWQgc2F2ZVN0YXRlKCd3b3JkX3dlbGRfc2F2ZScsIHRoaXMuc2F2ZURhdGEpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTY2VuYXJpb0ZyYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuc2NlbmFyaW9Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuc2NlbmFyaW9GcmFtZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcmVuZGVyU2NlbmFyaW9BcnQodGhpcywgJ3NjZW5hcmlvX2NhbnZhcycsIFNDRU5BUklPU1swXS5pZCwgZmFsc2UpO1xuICAgIHRoaXMuc2NlbmFyaW9JbWcgPSB0aGlzLmFkZC5pbWFnZSgwLCAtMTQsICdzY2VuYXJpb19jYW52YXMnKTtcbiAgICB0aGlzLnNjZW5hcmlvVGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMDQsICdCTFVFUFJJTlQgUFVaWkxFICMxJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmVmMDhhJyxcbiAgICAgICAgc3Ryb2tlOiAnIzFiMjg0NScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5zY2VuYXJpb0NsdWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDg4LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiAzMjAgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnNjZW5hcmlvQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLnNjZW5hcmlvRnJhbWVHZngsXG4gICAgICB0aGlzLnNjZW5hcmlvSW1nLFxuICAgICAgdGhpcy5zY2VuYXJpb1RpdGxlVGV4dCxcbiAgICAgIHRoaXMuc2NlbmFyaW9DbHVlVGV4dCxcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUHJlc3NTbG90cygpOiB2b2lkIHtcbiAgICBjb25zdCBsYWJlbHMgPSBbJ1dPUkQgMScsICdXT1JEIDInXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE0KTtcbiAgICAgIGNvbnN0IGdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBoaW50ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgbGFiZWxzW2ldLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNiYWU2ZmQnLFxuICAgICAgICAgIHN0cm9rZTogJyMxYjI4NDUnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29udGFpbmVyLmFkZChbZ2Z4LCBoaW50XSk7XG4gICAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoXG4gICAgICAgIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTYwLCAtNjAsIDEyMCwgMTIwKSxcbiAgICAgICAgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zLFxuICAgICAgKTtcbiAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMud2VsZGluZykgcmV0dXJuO1xuICAgICAgICBjb25zdCBwbGFjZWQgPSB0aGlzLnNsb3RzW2ldO1xuICAgICAgICBpZiAocGxhY2VkKSB7XG4gICAgICAgICAgc291bmRCYW5rLnBsYXkoJ2dlYXJfY2xpY2snLCB7IHJhdGU6IDAuOSB9KTtcbiAgICAgICAgICB0aGlzLnJldHVybkNhcmRUb1RyYXkocGxhY2VkKTtcbiAgICAgICAgICB0aGlzLnJlZHJhd1Nsb3RzKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgdGhpcy5zbG90Q29udGFpbmVyc1tpXSA9IGNvbnRhaW5lcjtcbiAgICAgIHRoaXMuc2xvdEdmeFtpXSA9IGdmeDtcbiAgICAgIHRoaXMuc2xvdEhpbnRUZXh0c1tpXSA9IGhpbnQ7XG4gICAgfVxuXG4gICAgLy8gUGx1cyBiYWRnZSBiZXR3ZWVuIHNsb3RzXG4gICAgdGhpcy5wbHVzQmFkZ2UgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTUpO1xuICAgIGNvbnN0IHBsdXNHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBsdXNHZnguZmlsbFN0eWxlKDB4ZmFjYzE1LCAxKTtcbiAgICBwbHVzR2Z4LmxpbmVTdHlsZSgzLjUsIDB4MWIyODQ1LCAxKTtcbiAgICBwbHVzR2Z4LmZpbGxDaXJjbGUoMCwgMCwgMTgpO1xuICAgIHBsdXNHZnguc3Ryb2tlQ2lyY2xlKDAsIDAsIDE4KTtcbiAgICBjb25zdCBwbHVzVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcrJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgY29sb3I6ICcjMWIyODQ1JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5wbHVzQmFkZ2UuYWRkKFtwbHVzR2Z4LCBwbHVzVHh0XSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg0MCk7XG5cbiAgICAvLyBQcm9ncmVzcyAmIHN0YXJzIHBpbGwgKGxlZnQpXG4gICAgdGhpcy5wcm9ncmVzc1BpbGxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucHJvZ3Jlc3NUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQdXp6bGUgMSAvIDEwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzFiMjg0NScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5zdGFyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHUyNjA1IDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZGUwNDcnLFxuICAgICAgICBzdHJva2U6ICcjMWIyODQ1JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIC8vIEJvbnVzIGludmVudGlvbnMgcGlsbFxuICAgIHRoaXMuYm9udXNQaWxsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmJvbnVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQm9udXM6IDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2JhZTZmZCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIENvbnRyb2wgcHJvbXB0IHN0cmlwXG4gICAgdGhpcy5wcm9tcHRIaW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgMCxcbiAgICAgICAgdGhpcy5pc0NvYXJzZVBvaW50ZXJcbiAgICAgICAgICA/ICdUYXAgb3IgZHJhZyB0d28gd29yZHMgaW50byB0aGUgRnVzaW9uIFByZXNzISdcbiAgICAgICAgICA6ICdEcmFnLCBjbGljaywgb3IgcHJlc3MgMVx1MjAxMzYgdG8gd2VsZCB0d28gd29yZHMhIChFc2MgdG8gY2xlYXIpJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNlMGYyZmUnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTUsIDMwLCA1MiwgMC43MiknLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogMTIsIHk6IDQgfSxcbiAgICAgICAgfSxcbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIEhpbnQgYnV0dG9uXG4gICAgdGhpcy5oaW50QnRuID0gdGhpcy5tYWtlUGlsbEJ1dHRvbignSElOVCcsIDB4MDI4NGM3LCAweGZmZmZmZiwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy53ZWxkaW5nKSByZXR1cm47XG4gICAgICB0aGlzLnRyaWdnZXJIaW50KCk7XG4gICAgfSk7XG5cbiAgICAvLyBDbGVhciBidXR0b25cbiAgICB0aGlzLmNsZWFyQnRuID0gdGhpcy5tYWtlUGlsbEJ1dHRvbignQ0xFQVInLCAweDQ3NTU2OSwgMHhmZmZmZmYsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMud2VsZGluZykgcmV0dXJuO1xuICAgICAgdGhpcy5jbGVhclNsb3RzKCk7XG4gICAgfSk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvblxuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMubWFrZVBpbGxCdXR0b24oJ1NGWCBPTicsIDB4ZDk3NzA2LCAweGZmZmZmZiwgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSBzb3VuZEJhbmsudG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlTGFiZWwuc2V0VGV4dChtdXRlZCA/ICdNVVRFRCcgOiAnU0ZYIE9OJyk7XG4gICAgfSk7XG4gICAgdGhpcy5tdXRlTGFiZWwgPSB0aGlzLm11dGVCdG4uZ2V0QXQoMSkgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgdGhpcy5tdXRlTGFiZWwuc2V0VGV4dChzb3VuZEJhbmsuaXNNdXRlZCgpID8gJ01VVEVEJyA6ICdTRlggT04nKTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLnByb2dyZXNzUGlsbEdmeCxcbiAgICAgIHRoaXMucHJvZ3Jlc3NUZXh0LFxuICAgICAgdGhpcy5zdGFyVGV4dCxcbiAgICAgIHRoaXMuYm9udXNQaWxsR2Z4LFxuICAgICAgdGhpcy5ib251c1RleHQsXG4gICAgICB0aGlzLnByb21wdEhpbnRUZXh0LFxuICAgICAgdGhpcy5oaW50QnRuLFxuICAgICAgdGhpcy5jbGVhckJ0bixcbiAgICAgIHRoaXMubXV0ZUJ0bixcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgbWFrZVBpbGxCdXR0b24oXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBmaWxsQ29sb3I6IG51bWJlcixcbiAgICB0ZXh0Q29sb3I6IG51bWJlcixcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkLFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IHcgPSA4NjtcbiAgICBjb25zdCBoID0gNDQ7XG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZy5maWxsU3R5bGUoMHgxYjI4NDUsIDAuNDUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyICsgMywgdywgaCwgMTIpO1xuICAgIGcuZmlsbFN0eWxlKGZpbGxDb2xvciwgMSk7XG4gICAgZy5saW5lU3R5bGUoMywgMHgxYjI4NDUsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMik7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTIpO1xuXG4gICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6IGAjJHt0ZXh0Q29sb3IudG9TdHJpbmcoMTYpLnBhZFN0YXJ0KDYsICcwJyl9YCxcbiAgICAgICAgc3Ryb2tlOiAnIzFiMjg0NScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjLmFkZChbZywgdF0pO1xuICAgIGMuc2V0SW50ZXJhY3RpdmUobmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtdyAvIDIsIC1oIC8gMiwgdywgaCksIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyk7XG4gICAgYy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBzb3VuZEJhbmsudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7IHRhcmdldHM6IGMsIHNjYWxlOiAwLjkyLCBkdXJhdGlvbjogNzAsIHlveW86IHRydWUgfSk7XG4gICAgICBvbkNsaWNrKCk7XG4gICAgfSk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVRvYXN0KCk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzYpLnNldEFscGhhKDApO1xuICAgIHRoaXMudG9hc3RHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudG9hc3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudG9hc3RDb250YWluZXIuYWRkKFt0aGlzLnRvYXN0R2Z4LCB0aGlzLnRvYXN0VGV4dF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCBhY2NlbnRDb2xvciA9IDB4MGVhNWU5LCBkdXJhdGlvbk1zID0gMjQwMCk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RUaW1lcj8ucmVtb3ZlKGZhbHNlKTtcbiAgICB0aGlzLnRvYXN0VGV4dC5zZXRUZXh0KG1lc3NhZ2UpO1xuICAgIGNvbnN0IHBhZFggPSAyNDtcbiAgICBjb25zdCBwYWRZID0gMTA7XG4gICAgY29uc3QgYncgPSBNYXRoLm1heCgyNDAsIE1hdGgubWluKHRoaXMudmlld1cgLSA0MCwgdGhpcy50b2FzdFRleHQud2lkdGggKyBwYWRYICogMikpO1xuICAgIGNvbnN0IGJoID0gTWF0aC5tYXgoNDIsIHRoaXMudG9hc3RUZXh0LmhlaWdodCArIHBhZFkgKiAyKTtcblxuICAgIHRoaXMudG9hc3RHZnguY2xlYXIoKTtcbiAgICB0aGlzLnRvYXN0R2Z4LmZpbGxTdHlsZSgweDBmMTcyYSwgMC45Mik7XG4gICAgdGhpcy50b2FzdEdmeC5saW5lU3R5bGUoMy41LCBhY2NlbnRDb2xvciwgMSk7XG4gICAgdGhpcy50b2FzdEdmeC5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxNCk7XG4gICAgdGhpcy50b2FzdEdmeC5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDE0KTtcblxuICAgIHRoaXMudG9hc3RDb250YWluZXIuc2V0QWxwaGEoMSkuc2V0U2NhbGUoMC45KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy50b2FzdENvbnRhaW5lcixcbiAgICAgIHNjYWxlOiAxLFxuICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy50b2FzdFRpbWVyID0gdGhpcy50aW1lLmRlbGF5ZWRDYWxsKGR1cmF0aW9uTXMsICgpID0+IHtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMudG9hc3RDb250YWluZXIsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2MCk7XG5cbiAgICBjb25zdCBzY3JpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAyMDAwLCAxMjAwLCAweDBmMWYzNiwgMC41Mikuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICBzY3JpbS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcblxuICAgIGNvbnN0IHBsYXF1ZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGxhcXVlLmZpbGxTdHlsZSgweDE2MzI1MiwgMC45Nik7XG4gICAgcGxhcXVlLmxpbmVTdHlsZSg1LCAweGZhY2MxNSwgMSk7XG4gICAgcGxhcXVlLmZpbGxSb3VuZGVkUmVjdCgtMjcwLCAtMTM1LCA1NDAsIDI3MCwgMjIpO1xuICAgIHBsYXF1ZS5zdHJva2VSb3VuZGVkUmVjdCgtMjcwLCAtMTM1LCA1NDAsIDI3MCwgMjIpO1xuXG4gICAgLy8gQnJhc3Mgcml2ZXRzIG9uIHBsYXF1ZSBjb3JuZXJzXG4gICAgZm9yIChjb25zdCBbcngsIHJ5XSBvZiBbWy0yNDgsIC0xMTNdLCBbMjQ4LCAtMTEzXSwgWy0yNDgsIDExM10sIFsyNDgsIDExM11dKSB7XG4gICAgICBwbGFxdWUuZmlsbFN0eWxlKDB4ZjU5ZTBiLCAxKTtcbiAgICAgIHBsYXF1ZS5maWxsQ2lyY2xlKHJ4LCByeSwgNyk7XG4gICAgICBwbGFxdWUubGluZVN0eWxlKDIsIDB4MWIyODQ1LCAxKTtcbiAgICAgIHBsYXF1ZS5zdHJva2VDaXJjbGUocngsIHJ5LCA3KTtcbiAgICB9XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNjgsICdXT1JEIFdFTERcXG5XT1JLU0hPUCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNDZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkZTA0NycsXG4gICAgICAgIHN0cm9rZTogJyMxYjI4NDUnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IC00LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN1YnRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDE2LCAnRnVzZSB0d28gYmFzZSB3b3JkcyBpbiB0aGUgcHJlc3MgdG8gaW52ZW50IHRoZSByaWdodCBjb250cmFwdGlvbiEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2UwZjJmZScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDQ2MCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFN0YXJ0IENUQSBidXR0b25cbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCA4NCk7XG4gICAgY29uc3QgYnRuR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBidG5HZnguZmlsbFN0eWxlKDB4MWIyODQ1LCAwLjYpO1xuICAgIGJ0bkdmeC5maWxsUm91bmRlZFJlY3QoLTEyNiwgLTI2LCAyNTIsIDU4LCAxNik7XG4gICAgYnRuR2Z4LmZpbGxTdHlsZSgweGY1OWUwYiwgMSk7XG4gICAgYnRuR2Z4LmxpbmVTdHlsZSg0LCAweDFiMjg0NSwgMSk7XG4gICAgYnRuR2Z4LmZpbGxSb3VuZGVkUmVjdCgtMTI2LCAtMzAsIDI1MiwgNTgsIDE2KTtcbiAgICBidG5HZnguc3Ryb2tlUm91bmRlZFJlY3QoLTEyNiwgLTMwLCAyNTIsIDU4LCAxNik7XG4gICAgY29uc3QgYnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMSwgJ1NUQVJUIFdFTERJTkcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2U6ICcjMWIyODQ1JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBzdGFydEJ0bi5hZGQoW2J0bkdmeCwgYnRuVGV4dF0pO1xuICAgIHN0YXJ0QnRuLnNldEludGVyYWN0aXZlKG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTEyNiwgLTMwLCAyNTIsIDU4KSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICBzdGFydEJ0bi5vbigncG9pbnRlcmRvd24nLCAocHRyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcHRyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogc3RhcnRCdG4sXG4gICAgICBzY2FsZTogMS4wNCxcbiAgICAgIGR1cmF0aW9uOiA2NTAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbk91dCcsXG4gICAgfSk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGQoW3NjcmltLCBwbGFxdWUsIHRpdGxlLCBzdWJ0aXRsZSwgc3RhcnRCdG5dKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU3VtbWFyeU92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2NSkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBjb25zdCBzY3JpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAyMDAwLCAxMjAwLCAweDBmMWYzNiwgMC43Mikuc2V0SW50ZXJhY3RpdmUoKTtcblxuICAgIGNvbnN0IHBsYXF1ZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGxhcXVlLmZpbGxTdHlsZSgweDE2MzI1MiwgMC45Nyk7XG4gICAgcGxhcXVlLmxpbmVTdHlsZSg1LCAweGZhY2MxNSwgMSk7XG4gICAgcGxhcXVlLmZpbGxSb3VuZGVkUmVjdCgtMjcwLCAtMTU1LCA1NDAsIDMxMCwgMjIpO1xuICAgIHBsYXF1ZS5zdHJva2VSb3VuZGVkUmVjdCgtMjcwLCAtMTU1LCA1NDAsIDMxMCwgMjIpO1xuXG4gICAgY29uc3QgaGVhZGluZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTA0LCAnV09SS1NIT1AgTUFTVEVSIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNDJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkZTA0NycsXG4gICAgICAgIHN0cm9rZTogJyMxYjI4NDUnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMiwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogMTAsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0TmFtZSgnc3VtbWFyeVN0YXRzJyk7XG5cbiAgICBjb25zdCByZXBsYXlCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgOTYpO1xuICAgIGNvbnN0IGJ0bkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYnRuR2Z4LmZpbGxTdHlsZSgweDFiMjg0NSwgMC42KTtcbiAgICBidG5HZnguZmlsbFJvdW5kZWRSZWN0KC0xMTgsIC0yNCwgMjM2LCA1NiwgMTYpO1xuICAgIGJ0bkdmeC5maWxsU3R5bGUoMHgyMmM1NWUsIDEpO1xuICAgIGJ0bkdmeC5saW5lU3R5bGUoNCwgMHgxYjI4NDUsIDEpO1xuICAgIGJ0bkdmeC5maWxsUm91bmRlZFJlY3QoLTExOCwgLTI4LCAyMzYsIDU2LCAxNik7XG4gICAgYnRuR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC0xMTgsIC0yOCwgMjM2LCA1NiwgMTYpO1xuICAgIGNvbnN0IGJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BMQVkgQUdBSU4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2U6ICcjMWIyODQ1JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICByZXBsYXlCdG4uYWRkKFtidG5HZngsIGJ0blRleHRdKTtcbiAgICByZXBsYXlCdG4uc2V0SW50ZXJhY3RpdmUobmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtMTE4LCAtMjgsIDIzNiwgNTYpLCBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMpO1xuICAgIHJlcGxheUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnJlc3RhcnRXb3Jrc2hvcCgpKTtcblxuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuYWRkKFtzY3JpbSwgcGxhcXVlLCBoZWFkaW5nLCBzdGF0c1RleHQsIHJlcGxheUJ0bl0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kS2V5Ym9hcmQoKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24nLCAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgaWYgKGV2LmNvZGUgPT09ICdTcGFjZScgfHwgZXYuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICAgIHRoaXMucmVzdGFydFdvcmtzaG9wKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMud2VsZGluZykgcmV0dXJuO1xuXG4gICAgICAvLyBOdW1iZXIga2V5cyAxLTZcbiAgICAgIGlmIChldi5rZXkgPj0gJzEnICYmIGV2LmtleSA8PSAnNicpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gcGFyc2VJbnQoZXYua2V5LCAxMCkgLSAxO1xuICAgICAgICB0aGlzLnNlbGVjdFRva2VuQnlJbmRleChpZHgpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnQmFja3NwYWNlJyB8fCBldi5jb2RlID09PSAnRXNjYXBlJykge1xuICAgICAgICB0aGlzLmNsZWFyU2xvdHMoKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgIGlmICh0aGlzLnNsb3RzWzBdICYmIHRoaXMuc2xvdHNbMV0pIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJXZWxkKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAndGl0bGUnKSByZXR1cm47XG4gICAgc291bmRCYW5rLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgc291bmRCYW5rLnBsYXkoJ2dlYXJfY2xpY2snKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMubG9hZFNjZW5hcmlvKDAsIHRydWUpO1xuICB9XG5cbiAgcHVibGljIHJlc3RhcnRXb3Jrc2hvcCgpOiB2b2lkIHtcbiAgICBzb3VuZEJhbmsudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBzb3VuZEJhbmsucGxheSgnZ2Vhcl9jbGljaycpO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMucHV6emxlSW5kZXggPSAwO1xuICAgIHRoaXMuYm9udXNDb3VudCA9IDA7XG4gICAgdGhpcy5ub25zZW5zZUNvdW50ID0gMDtcbiAgICB0aGlzLmRpc2NvdmVyZWRJblJ1bi5jbGVhcigpO1xuICAgIHRoaXMud2VsZGluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLmxvYWRTY2VuYXJpbygwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudFNjZW5hcmlvKCk6IFNjZW5hcmlvRGVmIHtcbiAgICByZXR1cm4gU0NFTkFSSU9TW01hdGgubWluKHRoaXMucHV6emxlSW5kZXgsIFNDRU5BUklPUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBwcml2YXRlIGxvYWRTY2VuYXJpbyhpbmRleDogbnVtYmVyLCBhbmltYXRlRW50cmFuY2U6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnB1enpsZUluZGV4ID0gaW5kZXg7XG4gICAgdGhpcy53ZWxkaW5nID0gZmFsc2U7XG4gICAgdGhpcy5oaW50QWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zbG90cyA9IFtudWxsLCBudWxsXTtcblxuICAgIC8vIERlc3Ryb3kgb2xkIGNhcmRzXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2FyZHMpIHtcbiAgICAgIGMuY29udGFpbmVyLmRlc3Ryb3kodHJ1ZSk7XG4gICAgfVxuICAgIHRoaXMuY2FyZHMgPSBbXTtcblxuICAgIGNvbnN0IHNjID0gdGhpcy5jdXJyZW50U2NlbmFyaW8oKTtcbiAgICByZW5kZXJTY2VuYXJpb0FydCh0aGlzLCAnc2NlbmFyaW9fY2FudmFzJywgc2MuaWQsIGZhbHNlKTtcbiAgICB0aGlzLnNjZW5hcmlvSW1nLnNldFRleHR1cmUoJ3NjZW5hcmlvX2NhbnZhcycpO1xuICAgIHRoaXMuc2NlbmFyaW9UaXRsZVRleHQuc2V0VGV4dChgQkxVRVBSSU5UICMke2luZGV4ICsgMX1gKTtcbiAgICB0aGlzLnNjZW5hcmlvQ2x1ZVRleHQuc2V0VGV4dChzYy5jbHVlKTtcblxuICAgIC8vIERldGVybWluaXN0aWMgc2h1ZmZsZSBvZiB0b2tlbiBvcmRlciBwZXIgcHV6emxlIHNvIHRhcmdldCB3b3JkcyBhcmVuJ3QgYWx3YXlzIDEgJiAyXG4gICAgY29uc3Qgc2h1ZmZsZWQgPSBbLi4uc2MudG9rZW5zXTtcbiAgICBmb3IgKGxldCBpID0gc2h1ZmZsZWQubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgICAgY29uc3QgaiA9IChpICogNyArIGluZGV4ICogMyArIDIpICUgKGkgKyAxKTtcbiAgICAgIFtzaHVmZmxlZFtpXSwgc2h1ZmZsZWRbal1dID0gW3NodWZmbGVkW2pdLCBzaHVmZmxlZFtpXV07XG4gICAgfVxuXG4gICAgc2h1ZmZsZWQuZm9yRWFjaCgod29yZElkLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmNyZWF0ZVRva2VuQ2FyZCh3b3JkSWQsIGlkeCk7XG4gICAgICB0aGlzLmNhcmRzLnB1c2goY2FyZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVwZGF0ZUh1ZFRleHQoKTtcbiAgICB0aGlzLmxheW91dFRva2VucygpO1xuICAgIHRoaXMucmVkcmF3U2xvdHMoKTtcblxuICAgIGlmIChhbmltYXRlRW50cmFuY2UpIHtcbiAgICAgIHRoaXMuY2FyZHMuZm9yRWFjaCgoY2FyZCwgaSkgPT4ge1xuICAgICAgICBjYXJkLmNvbnRhaW5lci5zZXRTY2FsZSgwLjcpLnNldEFscGhhKDApO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGNhcmQuY29udGFpbmVyLFxuICAgICAgICAgIHNjYWxlOiAxLFxuICAgICAgICAgIGFscGhhOiAxLFxuICAgICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgICAgZGVsYXk6IGkgKiA0MCxcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVRva2VuQ2FyZCh3b3JkSWQ6IHN0cmluZywgaW5kZXg6IG51bWJlcik6IFRva2VuQ2FyZCB7XG4gICAgY29uc3QgZGVmID0gQkFTRV9XT1JEU1t3b3JkSWRdID8/IHsgaWQ6IHdvcmRJZCwgbGFiZWw6IHdvcmRJZCwgYWNjZW50OiAnIzM4YmRmOCcgfTtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjApO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBpY29uID0gdGhpcy5hZGQuaW1hZ2UoMCwgLTE0LCBgaWNvbl8ke3dvcmRJZH1gKS5zZXREaXNwbGF5U2l6ZSg1NCwgNTQpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDMyLCBkZWYubGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnIzFiMjg0NScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gS2V5YmluZCBjb3JuZXIgYmFkZ2UgKGhpZGRlbiBvbiB0b3VjaC9jb2Fyc2UgcG9pbnRlcnMpXG4gICAgY29uc3Qga2V5QmFkZ2UgPSB0aGlzLmFkZC5jb250YWluZXIoLTM4LCAtNDApO1xuICAgIGNvbnN0IGJhZGdlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiYWRnZUdmeC5maWxsU3R5bGUoMHgxYjI4NDUsIDAuOSk7XG4gICAgYmFkZ2VHZnguZmlsbENpcmNsZSgwLCAwLCAxMSk7XG4gICAgY29uc3QgYmFkZ2VUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgYCR7aW5kZXggKyAxfWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmRlMDQ3JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGtleUJhZGdlLmFkZChbYmFkZ2VHZngsIGJhZGdlVHh0XSk7XG4gICAga2V5QmFkZ2Uuc2V0VmlzaWJsZSghdGhpcy5pc0NvYXJzZVBvaW50ZXIpO1xuXG4gICAgY29udGFpbmVyLmFkZChbYmcsIGljb24sIGxhYmVsLCBrZXlCYWRnZV0pO1xuXG4gICAgY29uc3QgY2FyZDogVG9rZW5DYXJkID0ge1xuICAgICAgaW5kZXgsXG4gICAgICB3b3JkSWQsXG4gICAgICBjb250YWluZXIsXG4gICAgICBiZyxcbiAgICAgIGljb24sXG4gICAgICBsYWJlbCxcbiAgICAgIGtleUJhZGdlLFxuICAgICAgaG9tZVg6IDAsXG4gICAgICBob21lWTogMCxcbiAgICAgIGNhcmRXOiAxMDgsXG4gICAgICBjYXJkSDogMTA2LFxuICAgICAgcGxhY2VkU2xvdDogbnVsbCxcbiAgICAgIGRyYWdTdGFydFg6IDAsXG4gICAgICBkcmFnU3RhcnRZOiAwLFxuICAgICAgd2FzRHJhZ2dlZDogZmFsc2UsXG4gICAgfTtcblxuICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShcbiAgICAgIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTU0LCAtNTMsIDEwOCwgMTA2KSxcbiAgICAgIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyxcbiAgICApO1xuICAgIHRoaXMuaW5wdXQuc2V0RHJhZ2dhYmxlKGNvbnRhaW5lcik7XG5cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKHB0cjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMud2VsZGluZykgcmV0dXJuO1xuICAgICAgc291bmRCYW5rLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjYXJkLmRyYWdTdGFydFggPSBwdHIueDtcbiAgICAgIGNhcmQuZHJhZ1N0YXJ0WSA9IHB0ci55O1xuICAgICAgY2FyZC53YXNEcmFnZ2VkID0gZmFsc2U7XG4gICAgICBjb250YWluZXIuc2V0RGVwdGgoMzIpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHsgdGFyZ2V0czogY29udGFpbmVyLCBzY2FsZTogMS4wNywgZHVyYXRpb246IDkwIH0pO1xuICAgIH0pO1xuXG4gICAgY29udGFpbmVyLm9uKCdkcmFnJywgKF9wdHI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBkcmFnWDogbnVtYmVyLCBkcmFnWTogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLndlbGRpbmcpIHJldHVybjtcbiAgICAgIGlmIChQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGNhcmQuZHJhZ1N0YXJ0WCwgY2FyZC5kcmFnU3RhcnRZLCBfcHRyLngsIF9wdHIueSkgPiA4KSB7XG4gICAgICAgIGNhcmQud2FzRHJhZ2dlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICBjb250YWluZXIuc2V0UG9zaXRpb24oZHJhZ1gsIGRyYWdZKTtcbiAgICB9KTtcblxuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy53ZWxkaW5nKSByZXR1cm47XG4gICAgICBjb250YWluZXIuc2V0RGVwdGgoY2FyZC5wbGFjZWRTbG90ICE9PSBudWxsID8gMjQgOiAyMCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoeyB0YXJnZXRzOiBjb250YWluZXIsIHNjYWxlOiAxLCBkdXJhdGlvbjogOTAgfSk7XG5cbiAgICAgIGlmICghY2FyZC53YXNEcmFnZ2VkKSB7XG4gICAgICAgIC8vIFBvaW50LWFuZC1jbGljayAvIHRhcCB0b2dnbGUhXG4gICAgICAgIGlmIChjYXJkLnBsYWNlZFNsb3QgIT09IG51bGwpIHtcbiAgICAgICAgICBzb3VuZEJhbmsucGxheSgnZ2Vhcl9jbGljaycsIHsgcmF0ZTogMC45IH0pO1xuICAgICAgICAgIHRoaXMucmV0dXJuQ2FyZFRvVHJheShjYXJkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnBsYWNlQ2FyZEluTmV4dE9wZW5TbG90KGNhcmQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVkcmF3U2xvdHMoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBkcm9wIHByb3hpbWl0eSB0byBTbG90IDAgb3IgU2xvdCAxXG4gICAgICBjb25zdCBkcm9wUmFkaXVzID0gTWF0aC5tYXgodGhpcy5zbG90VywgdGhpcy5zbG90SCkgKiAwLjg1O1xuICAgICAgY29uc3QgZDAgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKFxuICAgICAgICBjb250YWluZXIueCxcbiAgICAgICAgY29udGFpbmVyLnksXG4gICAgICAgIHRoaXMuc2xvdFBvc2l0aW9uc1swXS54LFxuICAgICAgICB0aGlzLnNsb3RQb3NpdGlvbnNbMF0ueSxcbiAgICAgICk7XG4gICAgICBjb25zdCBkMSA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oXG4gICAgICAgIGNvbnRhaW5lci54LFxuICAgICAgICBjb250YWluZXIueSxcbiAgICAgICAgdGhpcy5zbG90UG9zaXRpb25zWzFdLngsXG4gICAgICAgIHRoaXMuc2xvdFBvc2l0aW9uc1sxXS55LFxuICAgICAgKTtcblxuICAgICAgaWYgKGQwIDw9IGRyb3BSYWRpdXMgJiYgZDAgPD0gZDEpIHtcbiAgICAgICAgdGhpcy5wbGFjZUNhcmRJblNsb3QoY2FyZCwgMCk7XG4gICAgICB9IGVsc2UgaWYgKGQxIDw9IGRyb3BSYWRpdXMpIHtcbiAgICAgICAgdGhpcy5wbGFjZUNhcmRJblNsb3QoY2FyZCwgMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBTbmFwIGJhY2sgdG8gdHJheVxuICAgICAgICBzb3VuZEJhbmsucGxheSgnZ2Vhcl9jbGljaycsIHsgcmF0ZTogMC44NSB9KTtcbiAgICAgICAgdGhpcy5yZXR1cm5DYXJkVG9UcmF5KGNhcmQpO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWRyYXdTbG90cygpO1xuICAgIH0pO1xuXG4gICAgcmV0dXJuIGNhcmQ7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUb2tlbkNhcmRCZyhjYXJkOiBUb2tlbkNhcmQsIGhpZ2hsaWdodCA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IGNhcmQuY2FyZFc7XG4gICAgY29uc3QgaCA9IGNhcmQuY2FyZEg7XG4gICAgY29uc3QgZGVmID0gQkFTRV9XT1JEU1tjYXJkLndvcmRJZF07XG4gICAgY29uc3QgYWNjZW50TnVtID0gZGVmID8gcGFyc2VJbnQoZGVmLmFjY2VudC5yZXBsYWNlKCcjJywgJycpLCAxNikgOiAweDM4YmRmODtcbiAgICBjYXJkLmJnLmNsZWFyKCk7XG4gICAgLy8gU2hhZG93XG4gICAgY2FyZC5iZy5maWxsU3R5bGUoMHgxYjI4NDUsIDAuMzUpO1xuICAgIGNhcmQuYmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyICsgNSwgdywgaCwgMTQpO1xuICAgIC8vIENhcmQgc3RvY2tcbiAgICBjYXJkLmJnLmZpbGxTdHlsZShoaWdobGlnaHQgPyAweGZlZjljMyA6IDB4ZmZmYmViLCAxKTtcbiAgICBjYXJkLmJnLmxpbmVTdHlsZShoaWdobGlnaHQgPyA0LjUgOiAzLjUsIGhpZ2hsaWdodCA/IDB4ZjU5ZTBiIDogMHgxYjI4NDUsIDEpO1xuICAgIGNhcmQuYmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxNCk7XG4gICAgY2FyZC5iZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTQpO1xuICAgIC8vIEFjY2VudCBib3R0b20gc3RyaXBcbiAgICBjYXJkLmJnLmZpbGxTdHlsZShhY2NlbnROdW0sIDAuMjUpO1xuICAgIGNhcmQuYmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiArIDUsIGggLyAyIC0gMzAsIHcgLSAxMCwgMjQsIDgpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdFRva2VuQnlJbmRleChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy53ZWxkaW5nKSByZXR1cm47XG4gICAgY29uc3QgY2FyZCA9IHRoaXMuY2FyZHNbaW5kZXhdO1xuICAgIGlmICghY2FyZCkgcmV0dXJuO1xuICAgIHNvdW5kQmFuay51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmIChjYXJkLnBsYWNlZFNsb3QgIT09IG51bGwpIHtcbiAgICAgIHNvdW5kQmFuay5wbGF5KCdnZWFyX2NsaWNrJywgeyByYXRlOiAwLjkgfSk7XG4gICAgICB0aGlzLnJldHVybkNhcmRUb1RyYXkoY2FyZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGxhY2VDYXJkSW5OZXh0T3BlblNsb3QoY2FyZCk7XG4gICAgfVxuICAgIHRoaXMucmVkcmF3U2xvdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcGxhY2VDYXJkSW5OZXh0T3BlblNsb3QoY2FyZDogVG9rZW5DYXJkKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNsb3RzWzBdKSB7XG4gICAgICB0aGlzLnBsYWNlQ2FyZEluU2xvdChjYXJkLCAwKTtcbiAgICB9IGVsc2UgaWYgKCF0aGlzLnNsb3RzWzFdKSB7XG4gICAgICB0aGlzLnBsYWNlQ2FyZEluU2xvdChjYXJkLCAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUmVwbGFjZSBzbG90IDFcbiAgICAgIHRoaXMucGxhY2VDYXJkSW5TbG90KGNhcmQsIDEpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxhY2VDYXJkSW5TbG90KGNhcmQ6IFRva2VuQ2FyZCwgc2xvdElkeDogMCB8IDEpOiB2b2lkIHtcbiAgICAvLyBJZiBjYXJkIHdhcyBhbHJlYWR5IGluIHRoZSBvdGhlciBzbG90LCBjbGVhciB0aGF0IHNsb3RcbiAgICBpZiAoY2FyZC5wbGFjZWRTbG90ICE9PSBudWxsICYmIGNhcmQucGxhY2VkU2xvdCAhPT0gc2xvdElkeCkge1xuICAgICAgdGhpcy5zbG90c1tjYXJkLnBsYWNlZFNsb3RdID0gbnVsbDtcbiAgICB9XG4gICAgLy8gSWYgc2xvdCBhbHJlYWR5IGhhcyBhbm90aGVyIGNhcmQsIHJldHVybiB0aGF0IGNhcmQgdG8gdHJheVxuICAgIGNvbnN0IGV4aXN0aW5nID0gdGhpcy5zbG90c1tzbG90SWR4XTtcbiAgICBpZiAoZXhpc3RpbmcgJiYgZXhpc3RpbmcgIT09IGNhcmQpIHtcbiAgICAgIHRoaXMucmV0dXJuQ2FyZFRvVHJheShleGlzdGluZyk7XG4gICAgfVxuXG4gICAgdGhpcy5zbG90c1tzbG90SWR4XSA9IGNhcmQ7XG4gICAgY2FyZC5wbGFjZWRTbG90ID0gc2xvdElkeDtcbiAgICBjYXJkLmNvbnRhaW5lci5zZXREZXB0aCgyNCk7XG4gICAgc291bmRCYW5rLnBsYXkoJ2dlYXJfY2xpY2snLCB7IHJhdGU6IDEuMDUgKyBzbG90SWR4ICogMC4xMiB9KTtcblxuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuc2xvdFBvc2l0aW9uc1tzbG90SWR4XTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogY2FyZC5jb250YWluZXIsXG4gICAgICB4OiB0YXJnZXQueCxcbiAgICAgIHk6IHRhcmdldC55LFxuICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgLy8gQXV0by13ZWxkIG9uY2UgYm90aCBzbG90cyBhcmUgZmlsbGVkIVxuICAgIGlmICh0aGlzLnNsb3RzWzBdICYmIHRoaXMuc2xvdHNbMV0pIHtcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgyNjAsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMud2VsZGluZyAmJiB0aGlzLnNsb3RzWzBdICYmIHRoaXMuc2xvdHNbMV0pIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJXZWxkKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmV0dXJuQ2FyZFRvVHJheShjYXJkOiBUb2tlbkNhcmQpOiB2b2lkIHtcbiAgICBpZiAoY2FyZC5wbGFjZWRTbG90ICE9PSBudWxsKSB7XG4gICAgICB0aGlzLnNsb3RzW2NhcmQucGxhY2VkU2xvdF0gPSBudWxsO1xuICAgICAgY2FyZC5wbGFjZWRTbG90ID0gbnVsbDtcbiAgICB9XG4gICAgY2FyZC5jb250YWluZXIuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBjYXJkLmNvbnRhaW5lcixcbiAgICAgIHg6IGNhcmQuaG9tZVgsXG4gICAgICB5OiBjYXJkLmhvbWVZLFxuICAgICAgZHVyYXRpb246IDIxMCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNsZWFyU2xvdHMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMud2VsZGluZykgcmV0dXJuO1xuICAgIGxldCBjbGVhcmVkID0gZmFsc2U7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLnNsb3RzW2ldO1xuICAgICAgaWYgKGNhcmQpIHtcbiAgICAgICAgdGhpcy5yZXR1cm5DYXJkVG9UcmF5KGNhcmQpO1xuICAgICAgICBjbGVhcmVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGNsZWFyZWQpIHtcbiAgICAgIHNvdW5kQmFuay5wbGF5KCdzdGVhbV93aGlzdGxlJywgeyB2b2x1bWU6IDAuNTUgfSk7XG4gICAgICB0aGlzLnJlZHJhd1Nsb3RzKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VySGludCgpOiB2b2lkIHtcbiAgICBjb25zdCBzYyA9IHRoaXMuY3VycmVudFNjZW5hcmlvKCk7XG4gICAgdGhpcy5oaW50QWN0aXZlID0gdHJ1ZTtcbiAgICBzb3VuZEJhbmsucGxheSgnZ2Vhcl9jbGljaycsIHsgcmF0ZTogMS4zIH0pO1xuICAgIHRoaXMuY2FyZHMuZm9yRWFjaCgoYykgPT4ge1xuICAgICAgY29uc3QgaXNQYXJ0ID0gYy53b3JkSWQgPT09IHNjLndvcmRBIHx8IGMud29yZElkID09PSBzYy53b3JkQjtcbiAgICAgIHRoaXMuZHJhd1Rva2VuQ2FyZEJnKGMsIGlzUGFydCk7XG4gICAgICBpZiAoaXNQYXJ0KSB7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogYy5jb250YWluZXIsXG4gICAgICAgICAgeTogYy5jb250YWluZXIueSAtIDEwLFxuICAgICAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICByZXBlYXQ6IDEsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuc2hvd1RvYXN0KGBIaW50OiBUcnkgY29tYmluaW5nIFwiJHtzYy53b3JkQX1cIiArIGFub3RoZXIgd29yZCFgLCAweDM4YmRmOCwgMjIwMCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJXZWxkKCk6IHZvaWQge1xuICAgIGNvbnN0IGNhcmRBID0gdGhpcy5zbG90c1swXTtcbiAgICBjb25zdCBjYXJkQiA9IHRoaXMuc2xvdHNbMV07XG4gICAgaWYgKCFjYXJkQSB8fCAhY2FyZEIgfHwgdGhpcy53ZWxkaW5nKSByZXR1cm47XG5cbiAgICB0aGlzLndlbGRpbmcgPSB0cnVlO1xuICAgIGNvbnN0IHNjID0gdGhpcy5jdXJyZW50U2NlbmFyaW8oKTtcbiAgICBjb25zdCB3b3JkQSA9IGNhcmRBLndvcmRJZDtcbiAgICBjb25zdCB3b3JkQiA9IGNhcmRCLndvcmRJZDtcblxuICAgIC8vIDEuIENsYW1wIHByZXNzICsgcHVsbCB0b2tlbnMgaW50byBjaGFtYmVyICsgZWxlY3RyaWMgYXJjcyAmIHNwYXJrcyFcbiAgICBzb3VuZEJhbmsucGxheSgncHJlc3NfY2xhbXAnKTtcbiAgICB0aGlzLmVsZWN0cmljVGltZXIgPSAwLjU1O1xuICAgIHRoaXMuY2hhbWJlckdsb3cuc2V0RmlsbFN0eWxlKDB4ZmFjYzE1LCAwLjg1KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnByZXNzU3ByaXRlLFxuICAgICAgc2NhbGVZOiB0aGlzLnByZXNzU2NhbGUgKiAwLjkxLFxuICAgICAgc2NhbGVYOiB0aGlzLnByZXNzU2NhbGUgKiAxLjA2LFxuICAgICAgZHVyYXRpb246IDE2MCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlSW5PdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IFtjYXJkQS5jb250YWluZXIsIGNhcmRCLmNvbnRhaW5lcl0sXG4gICAgICB4OiB0aGlzLmNoYW1iZXJQb3MueCxcbiAgICAgIHk6IHRoaXMuY2hhbWJlclBvcy55LFxuICAgICAgc2NhbGU6IDAuNzIsXG4gICAgICBkdXJhdGlvbjogMjEwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbicsXG4gICAgfSk7XG5cbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTUwLCAoKSA9PiB7XG4gICAgICBzb3VuZEJhbmsucGxheSgnc3BhcmtfemFwJyk7XG4gICAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMuY2hhbWJlclBvcy54LCB0aGlzLmNoYW1iZXJQb3MueSwgMjYsIDB4ZmRlMDQ3KTtcbiAgICB9KTtcblxuICAgIC8vIDIuIEV2YWx1YXRlIHBhaXJpbmcgYWZ0ZXIgd2VsZCBmbGFzaFxuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg1NDAsICgpID0+IHtcbiAgICAgIGNvbnN0IHJlY2lwZSA9IGZpbmRSZWNpcGUod29yZEEsIHdvcmRCKTtcbiAgICAgIGNvbnN0IHJldmVyc2VkID0gIXJlY2lwZSA/IGZpbmRSZXZlcnNlZFJlY2lwZSh3b3JkQSwgd29yZEIpIDogbnVsbDtcblxuICAgICAgaWYgKHJlY2lwZSAmJiByZWNpcGUuaWQgPT09IHNjLnRhcmdldENvbXBvdW5kKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlVGFyZ2V0U3VjY2VzcyhyZWNpcGUuaWQsIHNjLCBjYXJkQSwgY2FyZEIpO1xuICAgICAgfSBlbHNlIGlmIChyZWNpcGUpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVCb251c0NvbXBvdW5kKHJlY2lwZS5pZCwgcmVjaXBlLmxhYmVsLCBjYXJkQSwgY2FyZEIpO1xuICAgICAgfSBlbHNlIGlmIChyZXZlcnNlZCkge1xuICAgICAgICB0aGlzLmhhbmRsZVJldmVyc2VkT3JkZXIocmV2ZXJzZWQud29yZEEsIHJldmVyc2VkLndvcmRCLCBjYXJkQSwgY2FyZEIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5oYW5kbGVOb25zZW5zZVBhaXJpbmcod29yZEEsIHdvcmRCLCBjYXJkQSwgY2FyZEIpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVUYXJnZXRTdWNjZXNzKFxuICAgIGNvbXBvdW5kSWQ6IHN0cmluZyxcbiAgICBzYzogU2NlbmFyaW9EZWYsXG4gICAgY2FyZEE6IFRva2VuQ2FyZCxcbiAgICBjYXJkQjogVG9rZW5DYXJkLFxuICApOiB2b2lkIHtcbiAgICBzb3VuZEJhbmsucGxheSgnY2hpbWVfc3VjY2VzcycpO1xuICAgIHNvdW5kQmFuay5wbGF5KCdzdGVhbV93aGlzdGxlJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLmNoYW1iZXJQb3MueCwgdGhpcy5jaGFtYmVyUG9zLnksIDM0LCAweDM4YmRmOCk7XG5cbiAgICAvLyBIaWRlIGZ1c2VkIGNhcmRzXG4gICAgY2FyZEEuY29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNhcmRCLmNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnNsb3RzID0gW251bGwsIG51bGxdO1xuICAgIHRoaXMucmVkcmF3U2xvdHMoKTtcblxuICAgIC8vIENoZWVyZnVsIGdhZGdldC1zbWl0aCBqdW1wIVxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnNtaXRoU3ByaXRlLFxuICAgICAgeTogdGhpcy5zbWl0aEJhc2VZIC0gMjQsXG4gICAgICBkdXJhdGlvbjogMjAwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIHJlcGVhdDogMSxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgLy8gU2hvdyBtb3JwaGVkIGNvbXBvdW5kIGludmVudGlvbiBwb3BwaW5nIG91dCBvZiBjaGFtYmVyIGFuZCBmbHlpbmcgaW50byBTY2VuYXJpbyBGcmFtZSFcbiAgICB0aGlzLnNob3dNb3JwaGVkSW52ZW50aW9uKGNvbXBvdW5kSWQsIGNvbXBvdW5kSWQudG9VcHBlckNhc2UoKSwgdHJ1ZSwgKCkgPT4ge1xuICAgICAgLy8gQWN0aXZhdGUgc29sdmVkIHZpc3VhbCBzY2VuYXJpbyFcbiAgICAgIHJlbmRlclNjZW5hcmlvQXJ0KHRoaXMsICdzY2VuYXJpb19jYW52YXMnLCBzYy5pZCwgdHJ1ZSk7XG4gICAgICB0aGlzLnNjZW5hcmlvSW1nLnNldFRleHR1cmUoJ3NjZW5hcmlvX2NhbnZhcycpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLnNjZW5hcmlvUG9zLngsIHRoaXMuc2NlbmFyaW9Qb3MueSwgMjgsIDB4ZmFjYzE1KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuc2NlbmFyaW9Db250YWluZXIsXG4gICAgICAgIHNjYWxlOiAxLjA2LFxuICAgICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnNjb3JlICs9IDE7XG4gICAgICB0aGlzLmRpc2NvdmVyZWRJblJ1bi5hZGQoY29tcG91bmRJZCk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZFRleHQoKTtcbiAgICAgIHRoaXMucGVyc2lzdFNhdmUoKTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KHNjLnNvbHZlZFRleHQsIDB4MjJjNTVlLCAxOTAwKTtcblxuICAgICAgLy8gQWR2YW5jZSB0byBuZXh0IHNjZW5hcmlvIG9yIFdvcmtzaG9wIE1hc3RlciBzdW1tYXJ5XG4gICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTU1MCwgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5wdXp6bGVJbmRleCArIDEgPCBTQ0VOQVJJT1MubGVuZ3RoKSB7XG4gICAgICAgICAgdGhpcy5sb2FkU2NlbmFyaW8odGhpcy5wdXp6bGVJbmRleCArIDEsIHRydWUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2hvd1dvcmtzaG9wU3VtbWFyeSgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQm9udXNDb21wb3VuZChcbiAgICBjb21wb3VuZElkOiBzdHJpbmcsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBjYXJkQTogVG9rZW5DYXJkLFxuICAgIGNhcmRCOiBUb2tlbkNhcmQsXG4gICk6IHZvaWQge1xuICAgIHNvdW5kQmFuay5wbGF5KCdib251c19jaGltZScpO1xuICAgIHNvdW5kQmFuay5wbGF5KCdzdGVhbV93aGlzdGxlJywgeyB2b2x1bWU6IDAuNSB9KTtcbiAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMuY2hhbWJlclBvcy54LCB0aGlzLmNoYW1iZXJQb3MueSwgMjAsIDB4MzhiZGY4KTtcblxuICAgIGlmICghdGhpcy5kaXNjb3ZlcmVkSW5SdW4uaGFzKGNvbXBvdW5kSWQpKSB7XG4gICAgICB0aGlzLmRpc2NvdmVyZWRJblJ1bi5hZGQoY29tcG91bmRJZCk7XG4gICAgICB0aGlzLmJvbnVzQ291bnQgKz0gMTtcbiAgICAgIHRoaXMudXBkYXRlSHVkVGV4dCgpO1xuICAgICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuICAgIH1cblxuICAgIHRoaXMuc2hvd1RvYXN0KFxuICAgICAgYE5lYXQgaW52ZW50aW9uISBZb3Ugd2VsZGVkICR7bGFiZWwudG9VcHBlckNhc2UoKX0hIE5vdyBmaW5kIHdoYXQgZml0cyB0aGlzIGJsdWVwcmludC5gLFxuICAgICAgMHgzOGJkZjgsXG4gICAgICAyNjAwLFxuICAgICk7XG5cbiAgICB0aGlzLnNob3dNb3JwaGVkSW52ZW50aW9uKGNvbXBvdW5kSWQsIGxhYmVsLnRvVXBwZXJDYXNlKCksIGZhbHNlLCAoKSA9PiB7XG4gICAgICB0aGlzLmJvdW5jZUNhcmRzQmFjayhjYXJkQSwgY2FyZEIpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXZlcnNlZE9yZGVyKFxuICAgIHdvcmRBOiBzdHJpbmcsXG4gICAgd29yZEI6IHN0cmluZyxcbiAgICBjYXJkQTogVG9rZW5DYXJkLFxuICAgIGNhcmRCOiBUb2tlbkNhcmQsXG4gICk6IHZvaWQge1xuICAgIHNvdW5kQmFuay5wbGF5KCdib251c19jaGltZScsIHsgcmF0ZTogMC44NSB9KTtcbiAgICBzb3VuZEJhbmsucGxheSgnc3RlYW1fd2hpc3RsZScsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgIHRoaXMuc3Bhd25TbW9rZUNsb3VkKHRoaXMuY2hhbWJlclBvcy54LCB0aGlzLmNoYW1iZXJQb3MueSAtIDI2LCA0KTtcbiAgICB0aGlzLnNob3dUb2FzdChgQWxtb3N0ISBUcnkgc3dhcHBpbmcgdGhlIG9yZGVyOiAke3dvcmRBfSArICR7d29yZEJ9IWAsIDB4ZjU5ZTBiLCAyNTAwKTtcbiAgICB0aGlzLmJvdW5jZUNhcmRzQmFjayhjYXJkQSwgY2FyZEIpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVOb25zZW5zZVBhaXJpbmcoXG4gICAgd29yZEE6IHN0cmluZyxcbiAgICB3b3JkQjogc3RyaW5nLFxuICAgIGNhcmRBOiBUb2tlbkNhcmQsXG4gICAgY2FyZEI6IFRva2VuQ2FyZCxcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5ub25zZW5zZUNvdW50ICs9IDE7XG4gICAgc291bmRCYW5rLnBsYXkoJ2J1enplcl9ub25zZW5zZScpO1xuICAgIHNvdW5kQmFuay5wbGF5KCdzdGVhbV93aGlzdGxlJywgeyB2b2x1bWU6IDAuNiB9KTtcbiAgICB0aGlzLnNwYXduU21va2VDbG91ZCh0aGlzLmNoYW1iZXJQb3MueCwgdGhpcy5jaGFtYmVyUG9zLnkgLSAyNCwgOSk7XG5cbiAgICAvLyBDb21pY2FsIHByZXNzIHNoYWtlXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMucHJlc3NTcHJpdGUsXG4gICAgICB4OiB0aGlzLmNoYW1iZXJQb3MueCArIDgsXG4gICAgICBkdXJhdGlvbjogNTUsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgcmVwZWF0OiAzLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdGhpcy5wcmVzc1Nwcml0ZS5zZXRYKHRoaXMuY2hhbWJlclBvcy54KSxcbiAgICB9KTtcblxuICAgIHRoaXMuc2hvd1RvYXN0KGdldFNpbGx5UXVpcCh3b3JkQSwgd29yZEIsIHRoaXMubm9uc2Vuc2VDb3VudCksIDB4Zjk3MzE2LCAyMzAwKTtcbiAgICB0aGlzLmJvdW5jZUNhcmRzQmFjayhjYXJkQSwgY2FyZEIpO1xuICB9XG5cbiAgcHJpdmF0ZSBib3VuY2VDYXJkc0JhY2soY2FyZEE6IFRva2VuQ2FyZCwgY2FyZEI6IFRva2VuQ2FyZCk6IHZvaWQge1xuICAgIHRoaXMuY2hhbWJlckdsb3cuc2V0RmlsbFN0eWxlKDB4MzhiZGY4LCAwLjM1KTtcbiAgICB0aGlzLnNsb3RzID0gW251bGwsIG51bGxdO1xuICAgIGNhcmRBLnBsYWNlZFNsb3QgPSBudWxsO1xuICAgIGNhcmRCLnBsYWNlZFNsb3QgPSBudWxsO1xuICAgIGNhcmRBLmNvbnRhaW5lci5zZXREZXB0aCgyMCk7XG4gICAgY2FyZEIuY29udGFpbmVyLnNldERlcHRoKDIwKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBjYXJkQS5jb250YWluZXIsXG4gICAgICB4OiBjYXJkQS5ob21lWCxcbiAgICAgIHk6IGNhcmRBLmhvbWVZLFxuICAgICAgc2NhbGU6IDEsXG4gICAgICBkdXJhdGlvbjogMzIwLFxuICAgICAgZWFzZTogJ0JvdW5jZS5lYXNlT3V0JyxcbiAgICB9KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogY2FyZEIuY29udGFpbmVyLFxuICAgICAgeDogY2FyZEIuaG9tZVgsXG4gICAgICB5OiBjYXJkQi5ob21lWSxcbiAgICAgIHNjYWxlOiAxLFxuICAgICAgZHVyYXRpb246IDMyMCxcbiAgICAgIGVhc2U6ICdCb3VuY2UuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMud2VsZGluZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLnJlZHJhd1Nsb3RzKCk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93TW9ycGhlZEludmVudGlvbihcbiAgICBjb21wb3VuZElkOiBzdHJpbmcsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBmbHlUb1NjZW5hcmlvOiBib29sZWFuLFxuICAgIG9uRG9uZTogKCkgPT4gdm9pZCxcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5tb3JwaENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5tb3JwaENvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLmNoYW1iZXJQb3MueCwgdGhpcy5jaGFtYmVyUG9zLnkpLnNldFNjYWxlKDAuMykuc2V0QWxwaGEoMSkuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIGNvbnN0IGNhcmRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmRHZnguZmlsbFN0eWxlKDB4MTYzMjUyLCAwLjk2KTtcbiAgICBjYXJkR2Z4LmxpbmVTdHlsZSg1LCBmbHlUb1NjZW5hcmlvID8gMHhmYWNjMTUgOiAweDM4YmRmOCwgMSk7XG4gICAgY2FyZEdmeC5maWxsUm91bmRlZFJlY3QoLTg0LCAtNzYsIDE2OCwgMTUyLCAxOCk7XG4gICAgY2FyZEdmeC5zdHJva2VSb3VuZGVkUmVjdCgtODQsIC03NiwgMTY4LCAxNTIsIDE4KTtcblxuICAgIGNvbnN0IGljb24gPSB0aGlzLmFkZC5pbWFnZSgwLCAtMTYsIGBjb21wb3VuZF8ke2NvbXBvdW5kSWR9YCkuc2V0RGlzcGxheVNpemUoODYsIDg2KTtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgNDgsIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcjogJyNmZGUwNDcnLFxuICAgICAgICBzdHJva2U6ICcjMWIyODQ1JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMubW9ycGhDb250YWluZXIuYWRkKFtjYXJkR2Z4LCBpY29uLCB0eHRdKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLm1vcnBoQ29udGFpbmVyLFxuICAgICAgc2NhbGU6IDEuMDgsXG4gICAgICBkdXJhdGlvbjogMjgwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIGlmIChmbHlUb1NjZW5hcmlvKSB7XG4gICAgICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDQyMCwgKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgICAgdGFyZ2V0czogdGhpcy5tb3JwaENvbnRhaW5lcixcbiAgICAgICAgICAgICAgeDogdGhpcy5zY2VuYXJpb1Bvcy54LFxuICAgICAgICAgICAgICB5OiB0aGlzLnNjZW5hcmlvUG9zLnkgLSAxMCxcbiAgICAgICAgICAgICAgc2NhbGU6IDAuNDUsXG4gICAgICAgICAgICAgIGFscGhhOiAwLjE1LFxuICAgICAgICAgICAgICBkdXJhdGlvbjogNDIwLFxuICAgICAgICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZUluT3V0JyxcbiAgICAgICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgICAgIHRoaXMubW9ycGhDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgICAgICAgICAgdGhpcy5jaGFtYmVyR2xvdy5zZXRGaWxsU3R5bGUoMHgzOGJkZjgsIDAuMzUpO1xuICAgICAgICAgICAgICAgIG9uRG9uZSgpO1xuICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDkwMCwgKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgICAgdGFyZ2V0czogdGhpcy5tb3JwaENvbnRhaW5lcixcbiAgICAgICAgICAgICAgc2NhbGU6IDAuNCxcbiAgICAgICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgICAgIGR1cmF0aW9uOiAyMjAsXG4gICAgICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICAgICAgICB0aGlzLm1vcnBoQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICAgICAgICAgIG9uRG9uZSgpO1xuICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dXb3Jrc2hvcFN1bW1hcnkoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMud2VsZGluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2F2ZURhdGEud29ya3Nob3BzQ29tcGxldGVkICs9IDE7XG4gICAgdGhpcy5wZXJzaXN0U2F2ZSgpO1xuXG4gICAgc291bmRCYW5rLnBsYXkoJ3ZpY3RvcnlfZmFuZmFyZScpO1xuICAgIHRoaXMuc3Bhd25TcGFya3ModGhpcy52aWV3VyAqIDAuNSwgdGhpcy52aWV3SCAqIDAuMzUsIDQwLCAweGZhY2MxNSk7XG5cbiAgICBjb25zdCBzdGF0c1R4dCA9IHRoaXMuc3VtbWFyeU92ZXJsYXkuZ2V0QnlOYW1lKCdzdW1tYXJ5U3RhdHMnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICBpZiAoc3RhdHNUeHQpIHtcbiAgICAgIHN0YXRzVHh0LnNldFRleHQoXG4gICAgICAgIGBTdGFycyBFYXJuZWQ6ICR7dGhpcy5zY29yZX0gLyAke1NDRU5BUklPUy5sZW5ndGh9IFx1MjYwNVxcbmAgK1xuICAgICAgICAgIGBCb251cyBJbnZlbnRpb25zIEZvdW5kOiAke3RoaXMuYm9udXNDb3VudH1cXG5gICtcbiAgICAgICAgICBgVG90YWwgQmx1ZXByaW50cyBEaXNjb3ZlcmVkOiAke3RoaXMuc2F2ZURhdGEuZGlzY292ZXJlZENvbXBvdW5kcy5sZW5ndGh9YCxcbiAgICAgICk7XG4gICAgfVxuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya3MoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIsIHRpbnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY29uc3Qgc3BlZWQgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oOTAsIDI5MCk7XG4gICAgICBjb25zdCBzID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHgsIHksICdmeF9zcGFyaycpXG4gICAgICAgIC5zZXREZXB0aCgzOClcbiAgICAgICAgLnNldFRpbnQoaSAlIDIgPT09IDAgPyB0aW50IDogMHhmZmZmZmYpXG4gICAgICAgIC5zZXRTY2FsZShQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC40LCAwLjk1KSk7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBzLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDYwLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4zNSwgMC43MiksXG4gICAgICAgIHJvdFNwZWVkOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTksIDkpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNtb2tlQ2xvdWQoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoXG4gICAgICAgICAgeCArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMjYsIDI2KSxcbiAgICAgICAgICB5ICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0xMCwgMTApLFxuICAgICAgICAgICdmeF9zbW9rZScsXG4gICAgICAgIClcbiAgICAgICAgLnNldERlcHRoKDM0KVxuICAgICAgICAuc2V0U2NhbGUoMC4zNSk7XG4gICAgICB0aGlzLnNtb2tlcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBzLFxuICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC00NSwgNDUpLFxuICAgICAgICB2eTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0xMjAsIC02NSksXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjY1LCAxLjA1KSxcbiAgICAgICAgc3RhcnRTY2FsZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuNDUsIDAuNzUpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWRUZXh0KCk6IHZvaWQge1xuICAgIHRoaXMucHJvZ3Jlc3NUZXh0LnNldFRleHQoYFB1enpsZSAke3RoaXMucHV6emxlSW5kZXggKyAxfSAvICR7U0NFTkFSSU9TLmxlbmd0aH1gKTtcbiAgICB0aGlzLnN0YXJUZXh0LnNldFRleHQoYFx1MjYwNSAke3RoaXMuc2NvcmV9YCk7XG4gICAgdGhpcy5ib251c1RleHQuc2V0VGV4dChgQm9udXM6ICR7dGhpcy5ib251c0NvdW50fWApO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdTbG90cygpOiB2b2lkIHtcbiAgICBjb25zdCBodyA9IHRoaXMuc2xvdFcgLyAyO1xuICAgIGNvbnN0IGhoID0gdGhpcy5zbG90SCAvIDI7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgIGNvbnN0IGdmeCA9IHRoaXMuc2xvdEdmeFtpXTtcbiAgICAgIGNvbnN0IGZpbGxlZCA9IHRoaXMuc2xvdHNbaV0gIT09IG51bGw7XG4gICAgICBnZnguY2xlYXIoKTtcbiAgICAgIGdmeC5maWxsU3R5bGUoZmlsbGVkID8gMHgxZTNhNWYgOiAweDBmMjU0MCwgZmlsbGVkID8gMC41IDogMC43OCk7XG4gICAgICBnZngubGluZVN0eWxlKDMuNSwgZmlsbGVkID8gMHhmYWNjMTUgOiAweDM4YmRmOCwgMSk7XG4gICAgICBnZnguZmlsbFJvdW5kZWRSZWN0KC1odywgLWhoLCB0aGlzLnNsb3RXLCB0aGlzLnNsb3RILCAxNCk7XG4gICAgICBnZnguc3Ryb2tlUm91bmRlZFJlY3QoLWh3LCAtaGgsIHRoaXMuc2xvdFcsIHRoaXMuc2xvdEgsIDE0KTtcbiAgICAgIHRoaXMuc2xvdEhpbnRUZXh0c1tpXS5zZXRWaXNpYmxlKCFmaWxsZWQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0QWxsKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IHc7XG4gICAgdGhpcy52aWV3SCA9IGg7XG4gICAgY29uc3QgaXNTaG9ydCA9IGggPCA0ODA7XG4gICAgY29uc3QgaXNOYXJyb3cgPSB3IDwgNzAwO1xuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBjb3Zlci1maXQgYW5jaG9yZWQgdG93YXJkIGJvdHRvbSB3b3JrYmVuY2hcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAvIDIsIGggLSAoMTAyNCAqIGJnU2NhbGUpIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyAyLiBUb3AgSFVEIGJhciAocmVzcGVjdGluZyBzYWZlIG1hcmdpbnMgJiB0b3AtbGVmdCBob3N0IGFyZWEpXG4gICAgY29uc3QgaHVkWSA9IGlzU2hvcnQgPyAyNiA6IDMyO1xuICAgIGNvbnN0IGxlZnRYID0gaXNTaG9ydCA/IDU2IDogMjQ7XG5cbiAgICB0aGlzLnByb2dyZXNzUGlsbEdmeC5jbGVhcigpO1xuICAgIHRoaXMucHJvZ3Jlc3NQaWxsR2Z4LmZpbGxTdHlsZSgweDBmMjU0MCwgMC44OCk7XG4gICAgdGhpcy5wcm9ncmVzc1BpbGxHZngubGluZVN0eWxlKDMsIDB4MzhiZGY4LCAxKTtcbiAgICB0aGlzLnByb2dyZXNzUGlsbEdmeC5maWxsUm91bmRlZFJlY3QobGVmdFgsIGh1ZFkgLSAyMSwgMjEyLCA0MiwgMTIpO1xuICAgIHRoaXMucHJvZ3Jlc3NQaWxsR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGxlZnRYLCBodWRZIC0gMjEsIDIxMiwgNDIsIDEyKTtcbiAgICB0aGlzLnByb2dyZXNzVGV4dC5zZXRQb3NpdGlvbihsZWZ0WCArIDE0LCBodWRZKTtcbiAgICB0aGlzLnN0YXJUZXh0LnNldFBvc2l0aW9uKGxlZnRYICsgMTUwLCBodWRZKTtcblxuICAgIGNvbnN0IGJvbnVzWCA9IGxlZnRYICsgMjcyO1xuICAgIHRoaXMuYm9udXNQaWxsR2Z4LmNsZWFyKCk7XG4gICAgaWYgKCFpc05hcnJvdykge1xuICAgICAgdGhpcy5ib251c1BpbGxHZnguZmlsbFN0eWxlKDB4MGYyNTQwLCAwLjgyKTtcbiAgICAgIHRoaXMuYm9udXNQaWxsR2Z4LmxpbmVTdHlsZSgyLjUsIDB4MzhiZGY4LCAwLjgpO1xuICAgICAgdGhpcy5ib251c1BpbGxHZnguZmlsbFJvdW5kZWRSZWN0KGJvbnVzWCAtIDUwLCBodWRZIC0gMTgsIDEwMCwgMzYsIDEwKTtcbiAgICAgIHRoaXMuYm9udXNQaWxsR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGJvbnVzWCAtIDUwLCBodWRZIC0gMTgsIDEwMCwgMzYsIDEwKTtcbiAgICAgIHRoaXMuYm9udXNUZXh0LnNldFBvc2l0aW9uKGJvbnVzWCwgaHVkWSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5ib251c1RleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gUmlnaHQgSFVEIGJ1dHRvbnNcbiAgICBjb25zdCBidG5HYXAgPSA5NDtcbiAgICBjb25zdCByaWdodE1hcmdpbiA9IDU0O1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRQb3NpdGlvbih3IC0gcmlnaHRNYXJnaW4sIGh1ZFkpO1xuICAgIHRoaXMuY2xlYXJCdG4uc2V0UG9zaXRpb24odyAtIHJpZ2h0TWFyZ2luIC0gYnRuR2FwLCBodWRZKTtcbiAgICB0aGlzLmhpbnRCdG4uc2V0UG9zaXRpb24odyAtIHJpZ2h0TWFyZ2luIC0gYnRuR2FwICogMiwgaHVkWSk7XG5cbiAgICAvLyAzLiBVcHBlciBTdGFnZTogU2NlbmFyaW8gRnJhbWUgKGxlZnQpICsgRnVzaW9uIFByZXNzIChjZW50ZXItcmlnaHQpICsgTWFzY290IChmYXIgcmlnaHQpXG4gICAgY29uc3QgdHJheVRvcCA9IGggLSAoaXNTaG9ydCA/IDEwNCA6IDE0OCk7XG4gICAgY29uc3Qgc3RhZ2VUb3AgPSBodWRZICsgMzA7XG4gICAgY29uc3Qgc3RhZ2VNaWRZID0gKHN0YWdlVG9wICsgdHJheVRvcCkgLyAyO1xuICAgIGNvbnN0IHN0YWdlSCA9IE1hdGgubWF4KDE1MCwgdHJheVRvcCAtIHN0YWdlVG9wKTtcblxuICAgIC8vIFNjZW5hcmlvIGZyYW1lIHNpemluZ1xuICAgIGNvbnN0IHNjVyA9IE1hdGgubWluKGlzU2hvcnQgPyAyODAgOiAzOTAsIHcgKiAoaXNOYXJyb3cgPyAwLjQ0IDogMC4zNCkpO1xuICAgIGNvbnN0IHNjSW1nVyA9IHNjVyAtIDIyO1xuICAgIGNvbnN0IHNjSW1nSCA9IE1hdGgubWluKHNjSW1nVyAqIChTQ0VOQVJJT19URVhfSCAvIFNDRU5BUklPX1RFWF9XKSwgc3RhZ2VIICogMC41Nik7XG4gICAgY29uc3Qgc2NUb3RhbEggPSBzY0ltZ0ggKyAoaXNTaG9ydCA/IDY2IDogODYpO1xuXG4gICAgY29uc3Qgc2NYID0gaXNOYXJyb3cgPyB3ICogMC4yNSA6IHcgKiAwLjI0O1xuICAgIGNvbnN0IHNjWSA9IHN0YWdlTWlkWSAtIChpc1Nob3J0ID8gNCA6IDgpO1xuICAgIHRoaXMuc2NlbmFyaW9Qb3MgPSB7IHg6IHNjWCwgeTogc2NZIH07XG4gICAgdGhpcy5zY2VuYXJpb0NvbnRhaW5lci5zZXRQb3NpdGlvbihzY1gsIHNjWSk7XG5cbiAgICB0aGlzLnNjZW5hcmlvRnJhbWVHZnguY2xlYXIoKTtcbiAgICB0aGlzLnNjZW5hcmlvRnJhbWVHZnguZmlsbFN0eWxlKDB4MTYzMjUyLCAwLjk0KTtcbiAgICB0aGlzLnNjZW5hcmlvRnJhbWVHZngubGluZVN0eWxlKDQsIDB4ZmFjYzE1LCAxKTtcbiAgICB0aGlzLnNjZW5hcmlvRnJhbWVHZnguZmlsbFJvdW5kZWRSZWN0KC1zY1cgLyAyLCAtc2NUb3RhbEggLyAyLCBzY1csIHNjVG90YWxILCAxNik7XG4gICAgdGhpcy5zY2VuYXJpb0ZyYW1lR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC1zY1cgLyAyLCAtc2NUb3RhbEggLyAyLCBzY1csIHNjVG90YWxILCAxNik7XG5cbiAgICB0aGlzLnNjZW5hcmlvVGl0bGVUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oMCwgLXNjVG90YWxIIC8gMiArIChpc1Nob3J0ID8gMTQgOiAxOCkpXG4gICAgICAuc2V0Rm9udFNpemUoaXNTaG9ydCA/ICcxNHB4JyA6ICcxOHB4Jyk7XG4gICAgdGhpcy5zY2VuYXJpb0ltZ1xuICAgICAgLnNldFBvc2l0aW9uKDAsIC1zY1RvdGFsSCAvIDIgKyAoaXNTaG9ydCA/IDI2IDogMzQpICsgc2NJbWdIIC8gMilcbiAgICAgIC5zZXREaXNwbGF5U2l6ZShzY0ltZ1csIHNjSW1nSCk7XG4gICAgdGhpcy5zY2VuYXJpb0NsdWVUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oMCwgc2NUb3RhbEggLyAyIC0gKGlzU2hvcnQgPyAyMCA6IDI2KSlcbiAgICAgIC5zZXRGb250U2l6ZShpc1Nob3J0ID8gJzEzcHgnIDogJzE1cHgnKVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgoc2NXIC0gMjQpO1xuXG4gICAgLy8gRnVzaW9uIFByZXNzIHBsYWNlbWVudFxuICAgIGNvbnN0IHByZXNzWCA9IGlzTmFycm93ID8gdyAqIDAuNzIgOiB3ICogMC42MjtcbiAgICBjb25zdCBkZXNpcmVkUHJlc3NIID0gTWF0aC5taW4oc3RhZ2VIICogMC45NiwgaXNTaG9ydCA/IDIwMCA6IDMyMCk7XG4gICAgdGhpcy5wcmVzc1NjYWxlID0gZGVzaXJlZFByZXNzSCAvIDUxMjtcbiAgICB0aGlzLnByZXNzQmFzZVkgPSB0cmF5VG9wIC0gZGVzaXJlZFByZXNzSCAqIDAuNDU7XG4gICAgdGhpcy5wcmVzc1Nwcml0ZS5zZXRQb3NpdGlvbihwcmVzc1gsIHRoaXMucHJlc3NCYXNlWSkuc2V0U2NhbGUodGhpcy5wcmVzc1NjYWxlKTtcblxuICAgIC8vIENoYW1iZXIgY2VudGVyIChmcm9tIHBhcnRzIG1ldGFkYXRhOiB5MD0yMjIsIGg9MTUyIC0+IGNlbnRlciB5PTI5OC81MTIgPSAwLjU4MiAtPiBvZmZzZXQgKzAuMDgyKkgpXG4gICAgdGhpcy5jaGFtYmVyUG9zID0ge1xuICAgICAgeDogcHJlc3NYLFxuICAgICAgeTogdGhpcy5wcmVzc0Jhc2VZICsgKDI5OCAtIDI1NikgKiB0aGlzLnByZXNzU2NhbGUsXG4gICAgfTtcbiAgICB0aGlzLmNoYW1iZXJHbG93XG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5jaGFtYmVyUG9zLngsIHRoaXMuY2hhbWJlclBvcy55KVxuICAgICAgLnNldFJhZGl1cyg0MiAqIHRoaXMucHJlc3NTY2FsZSk7XG5cbiAgICAvLyBTbG90IEEgYW5kIFNsb3QgQiBmbGFua2luZyB0aGUgcHJlc3MgY2hhbWJlciBjbGVhbmx5XG4gICAgdGhpcy5zbG90VyA9IE1hdGgubWluKGlzU2hvcnQgPyA3NiA6IDEwNCwgdyAqIDAuMTIpO1xuICAgIHRoaXMuc2xvdEggPSBNYXRoLm1pbihpc1Nob3J0ID8gNzQgOiAxMDIsIHN0YWdlSCAqIDAuMzYpO1xuICAgIGNvbnN0IHNsb3RPZmZzZXRYID0gTWF0aC5tYXgodGhpcy5zbG90VyAqIDAuODUsIGRlc2lyZWRQcmVzc0ggKiAwLjQ0KTtcbiAgICBjb25zdCBzbG90WSA9IHRoaXMuY2hhbWJlclBvcy55ICsgKGlzU2hvcnQgPyA0IDogOCk7XG5cbiAgICB0aGlzLnNsb3RQb3NpdGlvbnMgPSBbXG4gICAgICB7IHg6IHByZXNzWCAtIHNsb3RPZmZzZXRYLCB5OiBzbG90WSB9LFxuICAgICAgeyB4OiBwcmVzc1ggKyBzbG90T2Zmc2V0WCwgeTogc2xvdFkgfSxcbiAgICBdO1xuICAgIHRoaXMuc2xvdENvbnRhaW5lcnNbMF0uc2V0UG9zaXRpb24odGhpcy5zbG90UG9zaXRpb25zWzBdLngsIHRoaXMuc2xvdFBvc2l0aW9uc1swXS55KTtcbiAgICB0aGlzLnNsb3RDb250YWluZXJzWzFdLnNldFBvc2l0aW9uKHRoaXMuc2xvdFBvc2l0aW9uc1sxXS54LCB0aGlzLnNsb3RQb3NpdGlvbnNbMV0ueSk7XG4gICAgdGhpcy5zbG90SGludFRleHRzWzBdLnNldEZvbnRTaXplKGlzU2hvcnQgPyAnMTNweCcgOiAnMTVweCcpO1xuICAgIHRoaXMuc2xvdEhpbnRUZXh0c1sxXS5zZXRGb250U2l6ZShpc1Nob3J0ID8gJzEzcHgnIDogJzE1cHgnKTtcbiAgICB0aGlzLnBsdXNCYWRnZS5zZXRQb3NpdGlvbihwcmVzc1gsIHNsb3RZKS5zZXRTY2FsZShpc1Nob3J0ID8gMC43OCA6IDEpO1xuICAgIHRoaXMucmVkcmF3U2xvdHMoKTtcblxuICAgIC8vIEdhZGdldC1TbWl0aCBNYXNjb3QgKHJpZ2h0IHNpZGUgb24gd2lkZSBzY3JlZW5zLCB0dWNrZWQgbmljZWx5KVxuICAgIGNvbnN0IHNob3dTbWl0aCA9IHcgPj0gNzgwO1xuICAgIHRoaXMuc21pdGhTcHJpdGUuc2V0VmlzaWJsZShzaG93U21pdGgpO1xuICAgIGlmIChzaG93U21pdGgpIHtcbiAgICAgIGNvbnN0IHNtaXRoSCA9IE1hdGgubWluKHN0YWdlSCAqIDAuODYsIGlzU2hvcnQgPyAxNzAgOiAyNzApO1xuICAgICAgdGhpcy5zbWl0aEJhc2VZID0gdHJheVRvcCAtIHNtaXRoSCAqIDAuNDY7XG4gICAgICB0aGlzLnNtaXRoU3ByaXRlXG4gICAgICAgIC5zZXRQb3NpdGlvbih3IC0gTWF0aC5tYXgoNzAsIHcgKiAwLjA5KSwgdGhpcy5zbWl0aEJhc2VZKVxuICAgICAgICAuc2V0U2NhbGUoc21pdGhIIC8gNTEyKTtcbiAgICB9XG5cbiAgICAvLyBQcm9tcHQgaGludCAmIFRvYXN0IHBvc2l0aW9uaW5nICh0dWNrZWQgY2xlYW5seSB1bmRlciBTY2VuYXJpbyBGcmFtZSlcbiAgICB0aGlzLnByb21wdEhpbnRUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oc2NYLCBNYXRoLm1pbih0cmF5VG9wIC0gMTYsIHNjWSArIHNjVG90YWxIIC8gMiArIDIyKSlcbiAgICAgIC5zZXRWaXNpYmxlKCFpc1Nob3J0KTtcbiAgICB0aGlzLnRvYXN0Q29udGFpbmVyLnNldFBvc2l0aW9uKHcgLyAyLCBNYXRoLm1heChodWRZICsgNTIsIHN0YWdlVG9wICsgMjYpKTtcblxuICAgIC8vIE92ZXJsYXlzIGNlbnRlcmVkICYgc2NhbGVkIGNsZWFubHkgZm9yIHNtYWxsIHZpZXdwb3J0c1xuICAgIGNvbnN0IG92ZXJsYXlTY2FsZSA9IE1hdGgubWluKDEsICh3IC0gMzIpIC8gNTYwLCAoaCAtIDI4KSAvIDMzMCk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShvdmVybGF5U2NhbGUpO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShvdmVybGF5U2NhbGUpO1xuXG4gICAgLy8gUmVwb3NpdGlvbiBib3R0b20gdHJheSB0b2tlbnNcbiAgICB0aGlzLmxheW91dFRva2VucygpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRUb2tlbnMoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMudmlld1c7XG4gICAgY29uc3QgaCA9IHRoaXMudmlld0g7XG4gICAgY29uc3QgaXNTaG9ydCA9IGggPCA0ODA7XG4gICAgY29uc3QgY291bnQgPSBNYXRoLm1heCgxLCB0aGlzLmNhcmRzLmxlbmd0aCk7XG4gICAgY29uc3QgcGFkWCA9IE1hdGgubWluKDM2LCB3ICogMC4wNCk7XG4gICAgY29uc3QgZ2FwID0gTWF0aC5taW4oMTQsIHcgKiAwLjAxNSk7XG4gICAgY29uc3QgYXZhaWxXID0gdyAtIHBhZFggKiAyIC0gZ2FwICogKGNvdW50IC0gMSk7XG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbigxMTgsIE1hdGgubWF4KDcwLCBhdmFpbFcgLyBjb3VudCkpO1xuICAgIGNvbnN0IGNhcmRIID0gaXNTaG9ydCA/IDgyIDogTWF0aC5taW4oMTEyLCBNYXRoLm1heCg4OCwgaCAqIDAuMTY1KSk7XG4gICAgY29uc3QgdHJheVkgPSBoIC0gY2FyZEggLyAyIC0gKGlzU2hvcnQgPyAxMCA6IDE4KTtcbiAgICBjb25zdCB0b3RhbFcgPSBjb3VudCAqIGNhcmRXICsgKGNvdW50IC0gMSkgKiBnYXA7XG4gICAgY29uc3Qgc3RhcnRYID0gKHcgLSB0b3RhbFcpIC8gMiArIGNhcmRXIC8gMjtcblxuICAgIHRoaXMuY2FyZHMuZm9yRWFjaCgoY2FyZCwgaSkgPT4ge1xuICAgICAgY2FyZC5jYXJkVyA9IGNhcmRXO1xuICAgICAgY2FyZC5jYXJkSCA9IGNhcmRIO1xuICAgICAgY2FyZC5ob21lWCA9IHN0YXJ0WCArIGkgKiAoY2FyZFcgKyBnYXApO1xuICAgICAgY2FyZC5ob21lWSA9IHRyYXlZO1xuXG4gICAgICBjb25zdCBpY29uU2l6ZSA9IE1hdGgubWluKGNhcmRXICogMC41NiwgY2FyZEggKiAwLjUpO1xuICAgICAgY2FyZC5pY29uLnNldFBvc2l0aW9uKDAsIC1jYXJkSCAqIDAuMTQpLnNldERpc3BsYXlTaXplKGljb25TaXplLCBpY29uU2l6ZSk7XG4gICAgICBjYXJkLmxhYmVsXG4gICAgICAgIC5zZXRQb3NpdGlvbigwLCBjYXJkSCAqIDAuMylcbiAgICAgICAgLnNldEZvbnRTaXplKGAke01hdGgucm91bmQoTWF0aC5taW4oMjAsIE1hdGgubWF4KDE0LCBjYXJkVyAqIDAuMikpKX1weGApO1xuICAgICAgY2FyZC5rZXlCYWRnZS5zZXRQb3NpdGlvbigtY2FyZFcgLyAyICsgMTUsIC1jYXJkSCAvIDIgKyAxNSk7XG4gICAgICBjYXJkLmNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShcbiAgICAgICAgbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgpLFxuICAgICAgICBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMsXG4gICAgICApO1xuXG4gICAgICB0aGlzLmRyYXdUb2tlbkNhcmRCZyhcbiAgICAgICAgY2FyZCxcbiAgICAgICAgdGhpcy5oaW50QWN0aXZlICYmXG4gICAgICAgICAgKGNhcmQud29yZElkID09PSB0aGlzLmN1cnJlbnRTY2VuYXJpbygpLndvcmRBIHx8XG4gICAgICAgICAgICBjYXJkLndvcmRJZCA9PT0gdGhpcy5jdXJyZW50U2NlbmFyaW8oKS53b3JkQiksXG4gICAgICApO1xuXG4gICAgICBpZiAoY2FyZC5wbGFjZWRTbG90ICE9PSBudWxsKSB7XG4gICAgICAgIGNvbnN0IHBvcyA9IHRoaXMuc2xvdFBvc2l0aW9uc1tjYXJkLnBsYWNlZFNsb3RdO1xuICAgICAgICBjYXJkLmNvbnRhaW5lci5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY2FyZC5jb250YWluZXIuc2V0UG9zaXRpb24oY2FyZC5ob21lWCwgY2FyZC5ob21lWSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgbGl2aW5nIHdvcmtzaG9wIGlkbGUgbW90aW9uXG4gICAgY29uc3QgcHVsc2UgPSAwLjI4ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDMuMikgKiAwLjEyO1xuICAgIGlmICh0aGlzLmVsZWN0cmljVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5jaGFtYmVyR2xvdy5zZXRBbHBoYShwdWxzZSk7XG4gICAgfVxuICAgIGlmICh0aGlzLnNtaXRoU3ByaXRlLnZpc2libGUgJiYgIXRoaXMud2VsZGluZykge1xuICAgICAgdGhpcy5zbWl0aFNwcml0ZS55ID0gdGhpcy5zbWl0aEJhc2VZICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDIuNCkgKiAzLjU7XG4gICAgfVxuXG4gICAgLy8gR29sZGVuIGVsZWN0cmljYWwgYXJjcyBpbnNpZGUgd2VsZGluZyBjaGFtYmVyXG4gICAgdGhpcy5lbGVjdHJpY0dmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLmVsZWN0cmljVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmVsZWN0cmljVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmVsZWN0cmljVGltZXIgLSBkdCk7XG4gICAgICBjb25zdCBjeCA9IHRoaXMuY2hhbWJlclBvcy54O1xuICAgICAgY29uc3QgY3kgPSB0aGlzLmNoYW1iZXJQb3MueTtcbiAgICAgIGNvbnN0IHIgPSA0NiAqIHRoaXMucHJlc3NTY2FsZTtcbiAgICAgIGZvciAobGV0IGIgPSAwOyBiIDwgNDsgYisrKSB7XG4gICAgICAgIHRoaXMuZWxlY3RyaWNHZngubGluZVN0eWxlKGIgPT09IDAgPyA0IDogMi41LCBiICUgMiA9PT0gMCA/IDB4ZmRlMDQ3IDogMHgzOGJkZjgsIDAuOTUpO1xuICAgICAgICB0aGlzLmVsZWN0cmljR2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjb25zdCBzdGFydFggPSBjeCAtIHI7XG4gICAgICAgIGNvbnN0IHN0YXJ0WSA9IGN5ICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC1yICogMC42LCByICogMC42KTtcbiAgICAgICAgdGhpcy5lbGVjdHJpY0dmeC5tb3ZlVG8oc3RhcnRYLCBzdGFydFkpO1xuICAgICAgICBmb3IgKGxldCBzZWcgPSAxOyBzZWcgPD0gNDsgc2VnKyspIHtcbiAgICAgICAgICBjb25zdCBweCA9IHN0YXJ0WCArICgociAqIDIpICogc2VnKSAvIDQ7XG4gICAgICAgICAgY29uc3QgcHkgPSBjeSArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtciAqIDAuNywgciAqIDAuNyk7XG4gICAgICAgICAgdGhpcy5lbGVjdHJpY0dmeC5saW5lVG8ocHgsIHB5KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmVsZWN0cmljR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgd2VsZGluZyBzcGFya3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHNwLmxpZmUgPj0gc3AubWF4TGlmZSkge1xuICAgICAgICBzcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgc3AudnkgKz0gNDIwICogZHQ7XG4gICAgICBzcC5zcHJpdGUueCArPSBzcC52eCAqIGR0O1xuICAgICAgc3Auc3ByaXRlLnkgKz0gc3AudnkgKiBkdDtcbiAgICAgIHNwLnNwcml0ZS5yb3RhdGlvbiArPSBzcC5yb3RTcGVlZCAqIGR0O1xuICAgICAgc3Auc3ByaXRlLnNldEFscGhhKDEgLSBzcC5saWZlIC8gc3AubWF4TGlmZSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGNvbWljYWwgc21va2UgY2xvdWRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc21va2VzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzbSA9IHRoaXMuc21va2VzW2ldO1xuICAgICAgc20ubGlmZSArPSBkdDtcbiAgICAgIGlmIChzbS5saWZlID49IHNtLm1heExpZmUpIHtcbiAgICAgICAgc20uc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5zbW9rZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHAgPSBzbS5saWZlIC8gc20ubWF4TGlmZTtcbiAgICAgIHNtLnNwcml0ZS54ICs9IHNtLnZ4ICogZHQ7XG4gICAgICBzbS5zcHJpdGUueSArPSBzbS52eSAqIGR0O1xuICAgICAgc20uc3ByaXRlLnNldFNjYWxlKHNtLnN0YXJ0U2NhbGUgKyBwICogMC45KTtcbiAgICAgIHNtLnNwcml0ZS5zZXRBbHBoYSgxIC0gcCk7XG4gICAgfVxuICB9XG5cbiAgb3ZlcnJpZGUgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3Qgc2MgPSB0aGlzLmN1cnJlbnRTY2VuYXJpbygpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIHB1enpsZUluZGV4OiB0aGlzLnB1enpsZUluZGV4LFxuICAgICAgdG90YWxQdXp6bGVzOiBTQ0VOQVJJT1MubGVuZ3RoLFxuICAgICAgdGFyZ2V0V29yZDogc2MudGFyZ2V0Q29tcG91bmQsXG4gICAgICBzbG90czogW3RoaXMuc2xvdHNbMF0/LndvcmRJZCA/PyBudWxsLCB0aGlzLnNsb3RzWzFdPy53b3JkSWQgPz8gbnVsbF0sXG4gICAgICB3ZWxkaW5nOiB0aGlzLndlbGRpbmcsXG4gICAgICBib251c0NvdW50OiB0aGlzLmJvbnVzQ291bnQsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmNoYW1iZXJQb3MueCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5jaGFtYmVyUG9zLnkpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBDb21wb3VuZFJlY2lwZSwgU2NlbmFyaW9EZWYsIFdvcmREZWYgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBCQVNFX1dPUkRTOiBSZWNvcmQ8c3RyaW5nLCBXb3JkRGVmPiA9IHtcbiAgc3VuOiAgICAgeyBpZDogJ3N1bicsICAgICBsYWJlbDogJ3N1bicsICAgICBhY2NlbnQ6ICcjZjU5ZTBiJyB9LFxuICBmbG93ZXI6ICB7IGlkOiAnZmxvd2VyJywgIGxhYmVsOiAnZmxvd2VyJywgIGFjY2VudDogJyNlYzQ4OTknIH0sXG4gIHJhaW46ICAgIHsgaWQ6ICdyYWluJywgICAgbGFiZWw6ICdyYWluJywgICAgYWNjZW50OiAnIzNiODJmNicgfSxcbiAgY29hdDogICAgeyBpZDogJ2NvYXQnLCAgICBsYWJlbDogJ2NvYXQnLCAgICBhY2NlbnQ6ICcjZWFiMzA4JyB9LFxuICBzbm93OiAgICB7IGlkOiAnc25vdycsICAgIGxhYmVsOiAnc25vdycsICAgIGFjY2VudDogJyMzOGJkZjgnIH0sXG4gIG1hbjogICAgIHsgaWQ6ICdtYW4nLCAgICAgbGFiZWw6ICdtYW4nLCAgICAgYWNjZW50OiAnIzhiNWNmNicgfSxcbiAgZmxhc2g6ICAgeyBpZDogJ2ZsYXNoJywgICBsYWJlbDogJ2ZsYXNoJywgICBhY2NlbnQ6ICcjZmFjYzE1JyB9LFxuICBsaWdodDogICB7IGlkOiAnbGlnaHQnLCAgIGxhYmVsOiAnbGlnaHQnLCAgIGFjY2VudDogJyNmYmJmMjQnIH0sXG4gIHBhbjogICAgIHsgaWQ6ICdwYW4nLCAgICAgbGFiZWw6ICdwYW4nLCAgICAgYWNjZW50OiAnIzY0NzQ4YicgfSxcbiAgY2FrZTogICAgeyBpZDogJ2Nha2UnLCAgICBsYWJlbDogJ2Nha2UnLCAgICBhY2NlbnQ6ICcjZjQ3MmI2JyB9LFxuICBiaXJkOiAgICB7IGlkOiAnYmlyZCcsICAgIGxhYmVsOiAnYmlyZCcsICAgIGFjY2VudDogJyMwZWE1ZTknIH0sXG4gIGhvdXNlOiAgIHsgaWQ6ICdob3VzZScsICAgbGFiZWw6ICdob3VzZScsICAgYWNjZW50OiAnI2VmNDQ0NCcgfSxcbiAgc2FpbDogICAgeyBpZDogJ3NhaWwnLCAgICBsYWJlbDogJ3NhaWwnLCAgICBhY2NlbnQ6ICcjZTJlOGYwJyB9LFxuICBib2F0OiAgICB7IGlkOiAnYm9hdCcsICAgIGxhYmVsOiAnYm9hdCcsICAgIGFjY2VudDogJyNkOTc3MDYnIH0sXG4gIGJvdzogICAgIHsgaWQ6ICdib3cnLCAgICAgbGFiZWw6ICdib3cnLCAgICAgYWNjZW50OiAnI2VmNDQ0NCcgfSxcbiAgc3RhcjogICAgeyBpZDogJ3N0YXInLCAgICBsYWJlbDogJ3N0YXInLCAgICBhY2NlbnQ6ICcjZjU5ZTBiJyB9LFxuICBmaXNoOiAgICB7IGlkOiAnZmlzaCcsICAgIGxhYmVsOiAnZmlzaCcsICAgIGFjY2VudDogJyNmYjkyM2MnIH0sXG4gIGN1cDogICAgIHsgaWQ6ICdjdXAnLCAgICAgbGFiZWw6ICdjdXAnLCAgICAgYWNjZW50OiAnIzE0YjhhNicgfSxcbiAgaGF0OiAgICAgeyBpZDogJ2hhdCcsICAgICBsYWJlbDogJ2hhdCcsICAgICBhY2NlbnQ6ICcjNjM2NmYxJyB9LFxuICBiYWxsOiAgICB7IGlkOiAnYmFsbCcsICAgIGxhYmVsOiAnYmFsbCcsICAgIGFjY2VudDogJyNlZjQ0NDQnIH0sXG4gIGZpcmU6ICAgIHsgaWQ6ICdmaXJlJywgICAgbGFiZWw6ICdmaXJlJywgICAgYWNjZW50OiAnI2Y5NzMxNicgfSxcbiAgbW9vbjogICAgeyBpZDogJ21vb24nLCAgICBsYWJlbDogJ21vb24nLCAgICBhY2NlbnQ6ICcjZmRlMDQ3JyB9LFxuICBidXR0ZXI6ICB7IGlkOiAnYnV0dGVyJywgIGxhYmVsOiAnYnV0dGVyJywgIGFjY2VudDogJyNmY2QzNGQnIH0sXG4gIGZseTogICAgIHsgaWQ6ICdmbHknLCAgICAgbGFiZWw6ICdmbHknLCAgICAgYWNjZW50OiAnIzIyYzU1ZScgfSxcbiAgZG9nOiAgICAgeyBpZDogJ2RvZycsICAgICBsYWJlbDogJ2RvZycsICAgICBhY2NlbnQ6ICcjYjQ1MzA5JyB9LFxuICB0cmVlOiAgICB7IGlkOiAndHJlZScsICAgIGxhYmVsOiAndHJlZScsICAgIGFjY2VudDogJyMxNmEzNGEnIH0sXG4gIGdsYXNzZXM6IHsgaWQ6ICdnbGFzc2VzJywgbGFiZWw6ICdnbGFzc2VzJywgYWNjZW50OiAnIzAyODRjNycgfSxcbiAgZHJvcDogICAgeyBpZDogJ2Ryb3AnLCAgICBsYWJlbDogJ2Ryb3AnLCAgICBhY2NlbnQ6ICcjMzhiZGY4JyB9LFxuICBmbGFrZTogICB7IGlkOiAnZmxha2UnLCAgIGxhYmVsOiAnZmxha2UnLCAgIGFjY2VudDogJyM3ZGQzZmMnIH0sXG4gIGdvbGQ6ICAgIHsgaWQ6ICdnb2xkJywgICAgbGFiZWw6ICdnb2xkJywgICAgYWNjZW50OiAnI2VhYjMwOCcgfSxcbiAgYm93bDogICAgeyBpZDogJ2Jvd2wnLCAgICBsYWJlbDogJ2Jvd2wnLCAgICBhY2NlbnQ6ICcjMDZiNmQ0JyB9LFxuICBqZWxseTogICB7IGlkOiAnamVsbHknLCAgIGxhYmVsOiAnamVsbHknLCAgIGFjY2VudDogJyNhODU1ZjcnIH0sXG4gIHRlYTogICAgIHsgaWQ6ICd0ZWEnLCAgICAgbGFiZWw6ICd0ZWEnLCAgICAgYWNjZW50OiAnIzg0Y2MxNicgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBDT01QT1VORF9SRUNJUEVTOiBDb21wb3VuZFJlY2lwZVtdID0gW1xuICAvLyBQcmltYXJ5IDEwIHRhcmdldCBjb21wb3VuZHNcbiAgeyBpZDogJ3N1bmZsb3dlcicsICB3b3JkQTogJ3N1bicsICAgIHdvcmRCOiAnZmxvd2VyJywgIGxhYmVsOiAnc3VuZmxvd2VyJywgIGZ1bkZhY3Q6ICdUdXJucyB0byBmb2xsb3cgdGhlIHN1biEnIH0sXG4gIHsgaWQ6ICdyYWluY29hdCcsICAgd29yZEE6ICdyYWluJywgICB3b3JkQjogJ2NvYXQnLCAgICBsYWJlbDogJ3JhaW5jb2F0JywgICBmdW5GYWN0OiAnS2VlcHMgeW91IGNvenkgYW5kIGRyeSEnIH0sXG4gIHsgaWQ6ICdzbm93bWFuJywgICAgd29yZEE6ICdzbm93JywgICB3b3JkQjogJ21hbicsICAgICBsYWJlbDogJ3Nub3dtYW4nLCAgICBmdW5GYWN0OiAnQnVpbHQgZnJvbSBzdGFja2VkIHNub3diYWxscyEnIH0sXG4gIHsgaWQ6ICdmbGFzaGxpZ2h0Jywgd29yZEE6ICdmbGFzaCcsICB3b3JkQjogJ2xpZ2h0JywgICBsYWJlbDogJ2ZsYXNobGlnaHQnLCBmdW5GYWN0OiAnU2hpbmVzIGEgYnJpZ2h0IGJlYW0gaW4gdGhlIGRhcmshJyB9LFxuICB7IGlkOiAncGFuY2FrZScsICAgIHdvcmRBOiAncGFuJywgICAgd29yZEI6ICdjYWtlJywgICAgbGFiZWw6ICdwYW5jYWtlJywgICAgZnVuRmFjdDogJ0ZsaXBwZWQgZ29sZGVuIG9uIGEgZ3JpZGRsZSEnIH0sXG4gIHsgaWQ6ICdiaXJkaG91c2UnLCAgd29yZEE6ICdiaXJkJywgICB3b3JkQjogJ2hvdXNlJywgICBsYWJlbDogJ2JpcmRob3VzZScsICBmdW5GYWN0OiAnQSBzbnVnIG5lc3QgYm94IGZvciBmZWF0aGVyZWQgZnJpZW5kcyEnIH0sXG4gIHsgaWQ6ICdzYWlsYm9hdCcsICAgd29yZEE6ICdzYWlsJywgICB3b3JkQjogJ2JvYXQnLCAgICBsYWJlbDogJ3NhaWxib2F0JywgICBmdW5GYWN0OiAnR2xpZGVzIHVzaW5nIHdpbmQgcG93ZXIhJyB9LFxuICB7IGlkOiAncmFpbmJvdycsICAgIHdvcmRBOiAncmFpbicsICAgd29yZEI6ICdib3cnLCAgICAgbGFiZWw6ICdyYWluYm93JywgICAgZnVuRmFjdDogJ1N1bmxpZ2h0IHNoaW5pbmcgdGhyb3VnaCByYWluZHJvcHMhJyB9LFxuICB7IGlkOiAnc3RhcmZpc2gnLCAgIHdvcmRBOiAnc3RhcicsICAgd29yZEI6ICdmaXNoJywgICAgbGFiZWw6ICdzdGFyZmlzaCcsICAgZnVuRmFjdDogJ0EgZml2ZS1hcm1lZCBvY2VhbiBleHBsb3JlciEnIH0sXG4gIHsgaWQ6ICdjdXBjYWtlJywgICAgd29yZEE6ICdjdXAnLCAgICB3b3JkQjogJ2Nha2UnLCAgICBsYWJlbDogJ2N1cGNha2UnLCAgICBmdW5GYWN0OiAnQSBtaW5pIHRyZWF0IGJha2VkIGluIGEgY3VwIScgfSxcblxuICAvLyBCb251cyByZWFsIGNvbXBvdW5kcyBwbGF5ZXJzIGNhbiBkaXNjb3ZlciBmcm9tIGRpc3RyYWN0b3JzXG4gIHsgaWQ6ICdzbm93YmFsbCcsICAgd29yZEE6ICdzbm93JywgICB3b3JkQjogJ2JhbGwnLCAgICBsYWJlbDogJ3Nub3diYWxsJywgICBmdW5GYWN0OiAnUmVhZHkgZm9yIGEgZnJpZW5kbHkgc25vdyB0b3NzIScgfSxcbiAgeyBpZDogJ2ZpcmVtYW4nLCAgICB3b3JkQTogJ2ZpcmUnLCAgIHdvcmRCOiAnbWFuJywgICAgIGxhYmVsOiAnZmlyZW1hbicsICAgIGZ1bkZhY3Q6ICdBIGJyYXZlIGhlbHBlciB3aXRoIGEgaG9zZSEnIH0sXG4gIHsgaWQ6ICdmaXJlaG91c2UnLCAgd29yZEE6ICdmaXJlJywgICB3b3JkQjogJ2hvdXNlJywgICBsYWJlbDogJ2ZpcmVob3VzZScsICBmdW5GYWN0OiAnSG9tZSBvZiB0aGUgc2hpbnkgcmVkIGZpcmUgdHJ1Y2shJyB9LFxuICB7IGlkOiAnZmlyZWJhbGwnLCAgIHdvcmRBOiAnZmlyZScsICAgd29yZEI6ICdiYWxsJywgICAgbGFiZWw6ICdmaXJlYmFsbCcsICAgZnVuRmFjdDogJ0EgYmxhemluZyBob3Qgc3BoZXJlIG9mIGZsYW1lIScgfSxcbiAgeyBpZDogJ3N1bmhhdCcsICAgICB3b3JkQTogJ3N1bicsICAgIHdvcmRCOiAnaGF0JywgICAgIGxhYmVsOiAnc3VuaGF0JywgICAgIGZ1bkZhY3Q6ICdTaGFkZXMgeW91ciBleWVzIG9uIHN1bm55IGRheXMhJyB9LFxuICB7IGlkOiAnc3RhcmxpZ2h0JywgIHdvcmRBOiAnc3RhcicsICAgd29yZEI6ICdsaWdodCcsICAgbGFiZWw6ICdzdGFybGlnaHQnLCAgZnVuRmFjdDogJ1R3aW5rbGluZyBnbG93IGZyb20gdGhlIG5pZ2h0IHNreSEnIH0sXG4gIHsgaWQ6ICdtb29ubGlnaHQnLCAgd29yZEE6ICdtb29uJywgICB3b3JkQjogJ2xpZ2h0JywgICBsYWJlbDogJ21vb25saWdodCcsICBmdW5GYWN0OiAnU2lsdmVyeSBnbG93IG9uIGEgcXVpZXQgbmlnaHQhJyB9LFxuICB7IGlkOiAnc3VubGlnaHQnLCAgIHdvcmRBOiAnc3VuJywgICAgd29yZEI6ICdsaWdodCcsICAgbGFiZWw6ICdzdW5saWdodCcsICAgZnVuRmFjdDogJ1dhcm0gcmF5cyB0aGF0IGhlbHAgcGxhbnRzIGdyb3chJyB9LFxuICB7IGlkOiAnYnV0dGVyZmx5JywgIHdvcmRBOiAnYnV0dGVyJywgd29yZEI6ICdmbHknLCAgICAgbGFiZWw6ICdidXR0ZXJmbHknLCAgZnVuRmFjdDogJ0ZsdXR0ZXJzIG9uIGNvbG9yZnVsIHdpbmdzIScgfSxcbiAgeyBpZDogJ2RvZ2hvdXNlJywgICB3b3JkQTogJ2RvZycsICAgIHdvcmRCOiAnaG91c2UnLCAgIGxhYmVsOiAnZG9naG91c2UnLCAgIGZ1bkZhY3Q6ICdBIGNvbWZ5IGtlbm5lbCBmb3IgYSBwdXAhJyB9LFxuICB7IGlkOiAndHJlZWhvdXNlJywgIHdvcmRBOiAndHJlZScsICAgd29yZEI6ICdob3VzZScsICAgbGFiZWw6ICd0cmVlaG91c2UnLCAgZnVuRmFjdDogJ0Egc2VjcmV0IGZvcnQgdXAgaW4gdGhlIGJyYW5jaGVzIScgfSxcbiAgeyBpZDogJ3N1bmdsYXNzZXMnLCB3b3JkQTogJ3N1bicsICAgIHdvcmRCOiAnZ2xhc3NlcycsIGxhYmVsOiAnc3VuZ2xhc3NlcycsIGZ1bkZhY3Q6ICdDb29sIHNoYWRlcyBmb3IgYnJpZ2h0IGRheXMhJyB9LFxuICB7IGlkOiAncmFpbmRyb3AnLCAgIHdvcmRBOiAncmFpbicsICAgd29yZEI6ICdkcm9wJywgICAgbGFiZWw6ICdyYWluZHJvcCcsICAgZnVuRmFjdDogJ1BsaXAtcGxvcCBmcm9tIGEgZmx1ZmZ5IGNsb3VkIScgfSxcbiAgeyBpZDogJ3Nub3dmbGFrZScsICB3b3JkQTogJ3Nub3cnLCAgIHdvcmRCOiAnZmxha2UnLCAgIGxhYmVsOiAnc25vd2ZsYWtlJywgIGZ1bkZhY3Q6ICdFdmVyeSBjcnlzdGFsIGhhcyBzaXggc2lkZXMhJyB9LFxuICB7IGlkOiAnZ29sZGZpc2gnLCAgIHdvcmRBOiAnZ29sZCcsICAgd29yZEI6ICdmaXNoJywgICAgbGFiZWw6ICdnb2xkZmlzaCcsICAgZnVuRmFjdDogJ0EgYnJpZ2h0IG9yYW5nZSBzd2ltbWVyIScgfSxcbiAgeyBpZDogJ2Zpc2hib3dsJywgICB3b3JkQTogJ2Zpc2gnLCAgIHdvcmRCOiAnYm93bCcsICAgIGxhYmVsOiAnZmlzaGJvd2wnLCAgIGZ1bkZhY3Q6ICdBIHJvdW5kIGdsYXNzIGhvbWUgZm9yIGZpc2ghJyB9LFxuICB7IGlkOiAnamVsbHlmaXNoJywgIHdvcmRBOiAnamVsbHknLCAgd29yZEI6ICdmaXNoJywgICAgbGFiZWw6ICdqZWxseWZpc2gnLCAgZnVuRmFjdDogJ0Zsb2F0cyBnZW50bHkgaW4gdGhlIG9jZWFuIScgfSxcbiAgeyBpZDogJ3RlYWN1cCcsICAgICB3b3JkQTogJ3RlYScsICAgIHdvcmRCOiAnY3VwJywgICAgIGxhYmVsOiAndGVhY3VwJywgICAgIGZ1bkZhY3Q6ICdBIGNvenkgbXVnIGZvciB3YXJtIHRlYSEnIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU0NFTkFSSU9TOiBTY2VuYXJpb0RlZltdID0gW1xuICB7XG4gICAgaWQ6ICdzdW5mbG93ZXInLFxuICAgIHRhcmdldENvbXBvdW5kOiAnc3VuZmxvd2VyJyxcbiAgICB3b3JkQTogJ3N1bicsXG4gICAgd29yZEI6ICdmbG93ZXInLFxuICAgIGNsdWU6ICdBIHRhbGwgYnJpZ2h0IGJsb29tIHRoYXQgbG92ZXMgdGhlIHN1bnNoaW5lIScsXG4gICAgc29sdmVkVGV4dDogJ1NVTkZMT1dFUiB3ZWxkZWQhIFRoZSBnYXJkZW4gaXMgYmxvb21pbmchJyxcbiAgICB0b2tlbnM6IFsnc3VuJywgJ2Zsb3dlcicsICdzdGFyJywgJ2Zpc2gnLCAncmFpbicsICdjdXAnXSxcbiAgfSxcbiAge1xuICAgIGlkOiAncmFpbmNvYXQnLFxuICAgIHRhcmdldENvbXBvdW5kOiAncmFpbmNvYXQnLFxuICAgIHdvcmRBOiAncmFpbicsXG4gICAgd29yZEI6ICdjb2F0JyxcbiAgICBjbHVlOiAnS2VlcCBkcnkgd2hlbiBzdG9ybSBjbG91ZHMgcG91ciEnLFxuICAgIHNvbHZlZFRleHQ6ICdSQUlOQ09BVCB3ZWxkZWQhIFN0YXkgc251ZyBhbmQgZHJ5IScsXG4gICAgdG9rZW5zOiBbJ3JhaW4nLCAnY29hdCcsICdzdW4nLCAnYm93JywgJ2hhdCcsICdzbm93J10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Nub3dtYW4nLFxuICAgIHRhcmdldENvbXBvdW5kOiAnc25vd21hbicsXG4gICAgd29yZEE6ICdzbm93JyxcbiAgICB3b3JkQjogJ21hbicsXG4gICAgY2x1ZTogJ0EgY2hpbGx5IHdpbnRlciBidWRkeSBtYWRlIG9mIHNub3diYWxscyEnLFxuICAgIHNvbHZlZFRleHQ6ICdTTk9XTUFOIHdlbGRlZCEgUmVhZHkgZm9yIHdpbnRlciBmdW4hJyxcbiAgICB0b2tlbnM6IFsnc25vdycsICdtYW4nLCAnYmFsbCcsICdmaXJlJywgJ2JpcmQnLCAnaG91c2UnXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZmxhc2hsaWdodCcsXG4gICAgdGFyZ2V0Q29tcG91bmQ6ICdmbGFzaGxpZ2h0JyxcbiAgICB3b3JkQTogJ2ZsYXNoJyxcbiAgICB3b3JkQjogJ2xpZ2h0JyxcbiAgICBjbHVlOiAnQSBoYW5keSBiZWFtIHRvIGxpZ2h0IHVwIGEgZGFyayBjYXZlIScsXG4gICAgc29sdmVkVGV4dDogJ0ZMQVNITElHSFQgd2VsZGVkISBUaGUgaGlkZGVuIHRyZWFzdXJlIHNoaW5lcyEnLFxuICAgIHRva2VuczogWydmbGFzaCcsICdsaWdodCcsICdzdGFyJywgJ21vb24nLCAnc3VuJywgJ2Zsb3dlciddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwYW5jYWtlJyxcbiAgICB0YXJnZXRDb21wb3VuZDogJ3BhbmNha2UnLFxuICAgIHdvcmRBOiAncGFuJyxcbiAgICB3b3JkQjogJ2Nha2UnLFxuICAgIGNsdWU6ICdBIHdhcm0sIGZsdWZmeSBicmVha2Zhc3Qgc3RhY2sgd2l0aCBzeXJ1cCEnLFxuICAgIHNvbHZlZFRleHQ6ICdQQU5DQUtFIHdlbGRlZCEgRGVsaWNpb3VzIGJyZWFrZmFzdCBpcyBzZXJ2ZWQhJyxcbiAgICB0b2tlbnM6IFsncGFuJywgJ2Nha2UnLCAnY3VwJywgJ2J1dHRlcicsICdmbHknLCAncmFpbiddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdiaXJkaG91c2UnLFxuICAgIHRhcmdldENvbXBvdW5kOiAnYmlyZGhvdXNlJyxcbiAgICB3b3JkQTogJ2JpcmQnLFxuICAgIHdvcmRCOiAnaG91c2UnLFxuICAgIGNsdWU6ICdBIGNvenkgd29vZGVuIGhvbWUgdXAgaW4gYSB0cmVlIScsXG4gICAgc29sdmVkVGV4dDogJ0JJUkRIT1VTRSB3ZWxkZWQhIFR3ZWV0LXR3ZWV0LCBob21lIHN3ZWV0IGhvbWUhJyxcbiAgICB0b2tlbnM6IFsnYmlyZCcsICdob3VzZScsICdkb2cnLCAndHJlZScsICdzYWlsJywgJ2JvYXQnXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2FpbGJvYXQnLFxuICAgIHRhcmdldENvbXBvdW5kOiAnc2FpbGJvYXQnLFxuICAgIHdvcmRBOiAnc2FpbCcsXG4gICAgd29yZEI6ICdib2F0JyxcbiAgICBjbHVlOiAnQ2F0Y2ggdGhlIG9jZWFuIGJyZWV6ZSBhY3Jvc3MgdGhlIHdhdmVzIScsXG4gICAgc29sdmVkVGV4dDogJ1NBSUxCT0FUIHdlbGRlZCEgQW5jaG9ycyBhd2VpZ2ghJyxcbiAgICB0b2tlbnM6IFsnc2FpbCcsICdib2F0JywgJ3N0YXInLCAnZmlzaCcsICdzdW4nLCAnZ2xhc3NlcyddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyYWluYm93JyxcbiAgICB0YXJnZXRDb21wb3VuZDogJ3JhaW5ib3cnLFxuICAgIHdvcmRBOiAncmFpbicsXG4gICAgd29yZEI6ICdib3cnLFxuICAgIGNsdWU6ICdBIGNvbG9yZnVsIGFyYyBhY3Jvc3MgdGhlIHNreSBhZnRlciBhIHNob3dlciEnLFxuICAgIHNvbHZlZFRleHQ6ICdSQUlOQk9XIHdlbGRlZCEgQWxsIHNpeCBjb2xvcnMgZ2xvdyEnLFxuICAgIHRva2VuczogWydyYWluJywgJ2JvdycsICdkcm9wJywgJ2NvYXQnLCAnc25vdycsICdmbGFrZSddLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdGFyZmlzaCcsXG4gICAgdGFyZ2V0Q29tcG91bmQ6ICdzdGFyZmlzaCcsXG4gICAgd29yZEE6ICdzdGFyJyxcbiAgICB3b3JkQjogJ2Zpc2gnLFxuICAgIGNsdWU6ICdBIGZpdmUtYXJtZWQgc2VhIGZyaWVuZCBvbiB0aGUgb2NlYW4gZmxvb3IhJyxcbiAgICBzb2x2ZWRUZXh0OiAnU1RBUkZJU0ggd2VsZGVkISBXaWdnbGluZyBvbiB0aGUgc2VhYmVkIScsXG4gICAgdG9rZW5zOiBbJ3N0YXInLCAnZmlzaCcsICdnb2xkJywgJ2Jvd2wnLCAnamVsbHknLCAnY3VwJ10sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2N1cGNha2UnLFxuICAgIHRhcmdldENvbXBvdW5kOiAnY3VwY2FrZScsXG4gICAgd29yZEE6ICdjdXAnLFxuICAgIHdvcmRCOiAnY2FrZScsXG4gICAgY2x1ZTogJ0Egc3dlZXQgbWluaSBiaXJ0aGRheSB0cmVhdCB3aXRoIGZyb3N0aW5nIScsXG4gICAgc29sdmVkVGV4dDogJ0NVUENBS0Ugd2VsZGVkISBUaW1lIHRvIG1ha2UgYSB3aXNoIScsXG4gICAgdG9rZW5zOiBbJ2N1cCcsICdjYWtlJywgJ3BhbicsICd0ZWEnLCAnYnV0dGVyJywgJ2ZseSddLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGZpbmRSZWNpcGUod29yZEE6IHN0cmluZywgd29yZEI6IHN0cmluZyk6IENvbXBvdW5kUmVjaXBlIHwgbnVsbCB7XG4gIHJldHVybiBDT01QT1VORF9SRUNJUEVTLmZpbmQoKHIpID0+IHIud29yZEEgPT09IHdvcmRBICYmIHIud29yZEIgPT09IHdvcmRCKSA/PyBudWxsO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZmluZFJldmVyc2VkUmVjaXBlKHdvcmRBOiBzdHJpbmcsIHdvcmRCOiBzdHJpbmcpOiBDb21wb3VuZFJlY2lwZSB8IG51bGwge1xuICByZXR1cm4gQ09NUE9VTkRfUkVDSVBFUy5maW5kKChyKSA9PiByLndvcmRBID09PSB3b3JkQiAmJiByLndvcmRCID09PSB3b3JkQSkgPz8gbnVsbDtcbn1cblxuY29uc3QgU0lMTFlfUVVJUFMgPSBbXG4gICdCWlpUISBTaWxseSBibHVlcHJpbnQgXHUyMDE0IHRyeSBhbm90aGVyIHBhaXIhJyxcbiAgJ1BPT0YhIFdhY2t5IGdpem1vIFx1MjAxNCBsZXRcdTIwMTlzIHRlc3QgdHdvIG90aGVyIHdvcmRzIScsXG4gICdDTEFOSyEgRnVubnkgY29udHJhcHRpb24gXHUyMDE0IHRyeSBhIGRpZmZlcmVudCB3ZWxkIScsXG4gICdXSE9PUFMhIEdvb2Z5IGdhZGdldCBcdTIwMTQgY2hlY2sgdGhlIGJsdWVwcmludCBjbHVlIScsXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2lsbHlRdWlwKHdvcmRBOiBzdHJpbmcsIHdvcmRCOiBzdHJpbmcsIGF0dGVtcHQ6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IHF1aXAgPSBTSUxMWV9RVUlQU1thdHRlbXB0ICUgU0lMTFlfUVVJUFMubGVuZ3RoXTtcbiAgcmV0dXJuIGBcIiR7d29yZEF9JHt3b3JkQn1cIj8gJHtxdWlwfWA7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQkFTRV9XT1JEUywgQ09NUE9VTkRfUkVDSVBFUyB9IGZyb20gJy4uL2RhdGEvcHV6emxlcyc7XG5cbmNvbnN0IElOSyA9ICcjMWIyODQ1JztcbmNvbnN0IFNJWkUgPSAxMjg7XG5cbmZ1bmN0aW9uIGRyYXdDaXJjbGUoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgcjogbnVtYmVyLFxuICBmaWxsOiBzdHJpbmcsXG4gIHN0cm9rZSA9IElOSyxcbiAgbHcgPSA0LFxuKTogdm9pZCB7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYyh4LCB5LCByLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsU3R5bGUgPSBmaWxsO1xuICBjdHguZmlsbCgpO1xuICBpZiAobHcgPiAwKSB7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGx3O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd1JvdW5kZWRSZWN0KFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgeDogbnVtYmVyLFxuICB5OiBudW1iZXIsXG4gIHc6IG51bWJlcixcbiAgaDogbnVtYmVyLFxuICByOiBudW1iZXIsXG4gIGZpbGw6IHN0cmluZyxcbiAgc3Ryb2tlID0gSU5LLFxuICBsdyA9IDQsXG4pOiB2b2lkIHtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgucm91bmRSZWN0KHgsIHksIHcsIGgsIHIpO1xuICBjdHguZmlsbFN0eWxlID0gZmlsbDtcbiAgY3R4LmZpbGwoKTtcbiAgaWYgKGx3ID4gMCkge1xuICAgIGN0eC5saW5lV2lkdGggPSBsdztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdHJva2U7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9XG59XG5cbmZ1bmN0aW9uIGRyYXdTdGFyU2hhcGUoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICBjeDogbnVtYmVyLFxuICBjeTogbnVtYmVyLFxuICBzcGlrZXM6IG51bWJlcixcbiAgb3V0ZXJSOiBudW1iZXIsXG4gIGlubmVyUjogbnVtYmVyLFxuICBmaWxsOiBzdHJpbmcsXG4gIGx3ID0gNCxcbik6IHZvaWQge1xuICBsZXQgcm90ID0gLU1hdGguUEkgLyAyO1xuICBjb25zdCBzdGVwID0gTWF0aC5QSSAvIHNwaWtlcztcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHNwaWtlcyAqIDI7IGkrKykge1xuICAgIGNvbnN0IHIgPSBpICUgMiA9PT0gMCA/IG91dGVyUiA6IGlubmVyUjtcbiAgICBjb25zdCB4ID0gY3ggKyBNYXRoLmNvcyhyb3QpICogcjtcbiAgICBjb25zdCB5ID0gY3kgKyBNYXRoLnNpbihyb3QpICogcjtcbiAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgcm90ICs9IHN0ZXA7XG4gIH1cbiAgY3R4LmNsb3NlUGF0aCgpO1xuICBjdHguZmlsbFN0eWxlID0gZmlsbDtcbiAgY3R4LmZpbGwoKTtcbiAgaWYgKGx3ID4gMCkge1xuICAgIGN0eC5saW5lV2lkdGggPSBsdztcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgY3R4LmxpbmVKb2luID0gJ3JvdW5kJztcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZHJhd0ljb25BcnQoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgY3R4LnNhdmUoKTtcbiAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuXG4gIHN3aXRjaCAoaWQpIHtcbiAgICBjYXNlICdzdW4nOiB7XG4gICAgICAvLyBSYXlzXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSAqIDIpIC8gMTA7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyg2NCArIE1hdGguY29zKGEpICogMzQsIDY0ICsgTWF0aC5zaW4oYSkgKiAzNCk7XG4gICAgICAgIGN0eC5saW5lVG8oNjQgKyBNYXRoLmNvcyhhKSAqIDUyLCA2NCArIE1hdGguc2luKGEpICogNTIpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Y1OWUwYic7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSA5O1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA2NCwgNjQsIDI5LCAnI2ZhY2MxNScsIElOSywgNC41KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA1NiwgNTYsIDcsICcjZmVmMDhhJywgSU5LLCAwKTtcbiAgICAgIC8vIEN1dGUgc21pbGVcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA1NSwgNjIsIDMsIElOSywgSU5LLCAwKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA3MywgNjIsIDMsIElOSywgSU5LLCAwKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoNjQsIDY2LCA5LCAwLjE1ICogTWF0aC5QSSwgMC44NSAqIE1hdGguUEkpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2Zsb3dlcic6IHtcbiAgICAgIC8vIFN0ZW0gJiBsZWFmXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDY0LCA3MCk7XG4gICAgICBjdHgubGluZVRvKDY0LCAxMTQpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDg7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzE2YTM0YSc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDgwLCA5NiwgMTUsIDcsIC0wLjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzIyYzU1ZSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFBldGFsc1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSAqIDIpIC8gNjtcbiAgICAgICAgZHJhd0NpcmNsZShjdHgsIDY0ICsgTWF0aC5jb3MoYSkgKiAyNCwgNDggKyBNYXRoLnNpbihhKSAqIDI0LCAxNSwgJyNmNDcyYjYnLCBJTkssIDQpO1xuICAgICAgfVxuICAgICAgZHJhd0NpcmNsZShjdHgsIDY0LCA0OCwgMTYsICcjZmRlMDQ3JywgSU5LLCA0KTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3JhaW4nOiB7XG4gICAgICAvLyBGbHVmZnkgY2xvdWRcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzkzYzVmZCc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICBjdHgubGluZVdpZHRoID0gNC41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyg0NCwgNDgsIDIwLCBNYXRoLlBJICogMC41LCBNYXRoLlBJICogMS41KTtcbiAgICAgIGN0eC5hcmMoNjQsIDM4LCAyMiwgTWF0aC5QSSwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmFyYyg4NCwgNDgsIDE5LCBNYXRoLlBJICogMS41LCBNYXRoLlBJICogMC41KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBEcm9wc1xuICAgICAgZm9yIChjb25zdCBbZHgsIGR5XSBvZiBbWzQyLCA4NF0sIFs2NCwgOTJdLCBbODYsIDg0XV0pIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKGR4LCBkeSAtIDEyKTtcbiAgICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oZHggKyAxMSwgZHkgKyA0LCBkeCwgZHkgKyAxMyk7XG4gICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKGR4IC0gMTEsIGR5ICsgNCwgZHgsIGR5IC0gMTIpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMzOGJkZjgnO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2NvYXQnOiB7XG4gICAgICAvLyBZZWxsb3cgY29hdCBzaWxob3VldHRlXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDQ2LCAyNik7XG4gICAgICBjdHgubGluZVRvKDgyLCAyNik7XG4gICAgICBjdHgubGluZVRvKDEwNiwgNjIpO1xuICAgICAgY3R4LmxpbmVUbyg5MiwgNzIpO1xuICAgICAgY3R4LmxpbmVUbyg4NCwgNTYpO1xuICAgICAgY3R4LmxpbmVUbyg4OCwgMTA4KTtcbiAgICAgIGN0eC5saW5lVG8oNDAsIDEwOCk7XG4gICAgICBjdHgubGluZVRvKDQ0LCA1Nik7XG4gICAgICBjdHgubGluZVRvKDM2LCA3Mik7XG4gICAgICBjdHgubGluZVRvKDIyLCA2Mik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmYWNjMTUnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0LjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBDb2xsYXIgJiBidXR0b25zXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDY0LCAzNCk7XG4gICAgICBjdHgubGluZVRvKDY0LCAxMDgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGZvciAoY29uc3QgYnkgb2YgWzUyLCA3MCwgODhdKSB7XG4gICAgICAgIGRyYXdDaXJjbGUoY3R4LCA1NiwgYnksIDMuNSwgJyNiNDUzMDknLCBJTkssIDIpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc25vdyc6IHtcbiAgICAgIC8vIFNub3dmbGFrZSBjcnlzdGFsXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gOTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkpIC8gMztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKDY0LCA2NCk7XG4gICAgICAgIGN0eC5saW5lVG8oNjQgKyBNYXRoLmNvcyhhKSAqIDQ0LCA2NCArIE1hdGguc2luKGEpICogNDQpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2UwZjJmZSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkpIC8gMztcbiAgICAgICAgY29uc3QgYnggPSA2NCArIE1hdGguY29zKGEpICogMjg7XG4gICAgICAgIGNvbnN0IGJ5ID0gNjQgKyBNYXRoLnNpbihhKSAqIDI4O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oNjQsIDY0KTtcbiAgICAgICAgY3R4LmxpbmVUbyg2NCArIE1hdGguY29zKGEpICogNDQsIDY0ICsgTWF0aC5zaW4oYSkgKiA0NCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oYngsIGJ5KTtcbiAgICAgICAgY3R4LmxpbmVUbyhieCArIE1hdGguY29zKGEgKyAwLjY1KSAqIDE0LCBieSArIE1hdGguc2luKGEgKyAwLjY1KSAqIDE0KTtcbiAgICAgICAgY3R4Lm1vdmVUbyhieCwgYnkpO1xuICAgICAgICBjdHgubGluZVRvKGJ4ICsgTWF0aC5jb3MoYSAtIDAuNjUpICogMTQsIGJ5ICsgTWF0aC5zaW4oYSAtIDAuNjUpICogMTQpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNjQsIDY0LCAxMCwgJyNmZmZmZmYnLCBJTkssIDMuNSk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdtYW4nOiB7XG4gICAgICAvLyBGcmllbmRseSBwZXJzb24gaWNvblxuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgMzYsIDY2LCA1NiwgNDQsIDIyLCAnIzYzNjZmMScsIElOSywgNC41KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA2NCwgNDIsIDIzLCAnI2ZlZDdhYScsIElOSywgNC41KTtcbiAgICAgIC8vIEhhaXIgY2FwXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDY0LCAzOCwgMjMsIE1hdGguUEkgKiAxLjA1LCBNYXRoLlBJICogMS45NSk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM3ODM1MGYnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA1NiwgNDIsIDMsIElOSywgSU5LLCAwKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA3MiwgNDIsIDMsIElOSywgSU5LLCAwKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoNjQsIDQ3LCA3LCAwLjE1ICogTWF0aC5QSSwgMC44NSAqIE1hdGguUEkpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdmbGFzaCc6IHtcbiAgICAgIC8vIExpZ2h0bmluZyBib2x0XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDc0LCAxNCk7XG4gICAgICBjdHgubGluZVRvKDM0LCA2Nik7XG4gICAgICBjdHgubGluZVRvKDYyLCA2Nik7XG4gICAgICBjdHgubGluZVRvKDUwLCAxMTQpO1xuICAgICAgY3R4LmxpbmVUbyg5NiwgNTQpO1xuICAgICAgY3R4LmxpbmVUbyg2OCwgNTQpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmRlMDQ3JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gNC41O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnbGlnaHQnOiB7XG4gICAgICAvLyBHbG93aW5nIGxpZ2h0YnVsYlxuICAgICAgZHJhd0NpcmNsZShjdHgsIDY0LCA1MiwgMjksICcjZmVmMDhhJywgSU5LLCA0LjUpO1xuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgNTAsIDc4LCAyOCwgMjIsIDYsICcjOTRhM2I4JywgSU5LLCA0KTtcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDU0LCA5OCwgMjAsIDEwLCA0LCAnIzY0NzQ4YicsIElOSywgMy41KTtcbiAgICAgIC8vIEZpbGFtZW50XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDU2LCA2Mik7XG4gICAgICBjdHgubGluZVRvKDYwLCA0OCk7XG4gICAgICBjdHgubGluZVRvKDY0LCA1Nik7XG4gICAgICBjdHgubGluZVRvKDY4LCA0OCk7XG4gICAgICBjdHgubGluZVRvKDcyLCA2Mik7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZDk3NzA2JztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3Bhbic6IHtcbiAgICAgIC8vIEZyeWluZyBwYW5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNzgsIDcyKTtcbiAgICAgIGN0eC5saW5lVG8oMTE0LCA5Nik7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTQ7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzQ3NTU2OSc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA1NCwgNjAsIDM2LCAnIzMzNDE1NScsIElOSywgNC41KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA1NCwgNjAsIDI2LCAnIzY0NzQ4YicsIElOSywgMyk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdjYWtlJzoge1xuICAgICAgLy8gRnJvc3RlZCBjYWtlIHNsaWNlIC8gY2FrZVxuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgMjYsIDU0LCA3NiwgNTAsIDEwLCAnI2ZkZTY4YScsIElOSywgNC41KTtcbiAgICAgIC8vIEZyb3N0aW5nIGRyaXBcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMjYsIDY0KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDM4LCA3OCwgNTAsIDY0KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDY0LCA4MCwgNzgsIDY0KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDkwLCA3NiwgMTAyLCA2NCk7XG4gICAgICBjdHgubGluZVRvKDEwMiwgNTQpO1xuICAgICAgY3R4LmxpbmVUbygyNiwgNTQpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjQ3MmI2JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIENoZXJyeVxuICAgICAgZHJhd0NpcmNsZShjdHgsIDY0LCA0MiwgMTEsICcjZWY0NDQ0JywgSU5LLCAzLjUpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnYmlyZCc6IHtcbiAgICAgIC8vIENoZWVyZnVsIGJsdWViaXJkXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSg2MiwgNjgsIDM0LCAyNiwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMzhiZGY4JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gNC41O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gVGFpbFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygzMCwgNjgpO1xuICAgICAgY3R4LmxpbmVUbygxNCwgNTQpO1xuICAgICAgY3R4LmxpbmVUbygxOCwgNzgpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMDI4NGM3JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBXaW5nXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSg1NCwgNzAsIDE4LCAxMiwgLTAuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjN2RkM2ZjJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBCZWFrICYgZXllXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDkyLCA1OCk7XG4gICAgICBjdHgubGluZVRvKDExMiwgNjYpO1xuICAgICAgY3R4LmxpbmVUbyg5MiwgNzQpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjU5ZTBiJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgODIsIDU4LCA0LjUsIElOSywgSU5LLCAwKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2hvdXNlJzoge1xuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgMzAsIDU2LCA2OCwgNTQsIDYsICcjZmVmM2M3JywgSU5LLCA0LjUpO1xuICAgICAgLy8gUm9vZlxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygxOCwgNjApO1xuICAgICAgY3R4LmxpbmVUbyg2NCwgMjApO1xuICAgICAgY3R4LmxpbmVUbygxMTAsIDYwKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2VmNDQ0NCc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIERvb3IgJiB3aW5kb3dcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDUyLCA3NiwgMjQsIDM0LCA2LCAnI2I0NTMwOScsIElOSywgMy41KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA2NCwgNDQsIDgsICcjOTNjNWZkJywgSU5LLCAzKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3NhaWwnOiB7XG4gICAgICAvLyBNYXN0XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDQ2LCAxNik7XG4gICAgICBjdHgubGluZVRvKDQ2LCAxMTIpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDc7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzkyNDAwZSc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBUcmlhbmd1bGFyIGJpbGxvd2luZyBzYWlsXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDUwLCAyMik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxMDQsIDU0LCA5NiwgOTgpO1xuICAgICAgY3R4LmxpbmVUbyg1MCwgOTgpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gNC41O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gUmVkIHN0cmlwZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg1MiwgNjYpO1xuICAgICAgY3R4LmxpbmVUbyg5NCwgNjYpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2VmNDQ0NCc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdib2F0Jzoge1xuICAgICAgLy8gV29vZGVuIGJvYXQgaHVsbFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygxNiwgNjQpO1xuICAgICAgY3R4LmxpbmVUbygxMTIsIDY0KTtcbiAgICAgIGN0eC5saW5lVG8oOTYsIDk4KTtcbiAgICAgIGN0eC5saW5lVG8oMzIsIDk4KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Q5NzcwNic7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEJlbmNoICYgd2F2ZXNcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDM2LCA1NCwgNTYsIDEwLCA0LCAnI2Y1OWUwYicsIElOSywgMy41KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTgsIDEwNik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyg0MCwgOTYsIDY0LCAxMDYpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oODgsIDExNiwgMTEwLCAxMDYpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdib3cnOiB7XG4gICAgICAvLyBSaWJib24gYm93XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDY0LCA2NCk7XG4gICAgICBjdHguYmV6aWVyQ3VydmVUbygyMCwgMjIsIDE2LCA5NiwgNjQsIDY0KTtcbiAgICAgIGN0eC5iZXppZXJDdXJ2ZVRvKDExMiwgMjIsIDEwOCwgOTYsIDY0LCA2NCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNlZjQ0NDQnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0LjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBUYWlsc1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg1OCwgNjgpO1xuICAgICAgY3R4LmxpbmVUbygzOCwgMTA4KTtcbiAgICAgIGN0eC5saW5lVG8oNTIsIDEwMCk7XG4gICAgICBjdHgubGluZVRvKDYyLCA3NCk7XG4gICAgICBjdHgubW92ZVRvKDcwLCA2OCk7XG4gICAgICBjdHgubGluZVRvKDkwLCAxMDgpO1xuICAgICAgY3R4LmxpbmVUbyg3NiwgMTAwKTtcbiAgICAgIGN0eC5saW5lVG8oNjYsIDc0KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2RjMjYyNic7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDY0LCA2NCwgMTIsICcjZjg3MTcxJywgSU5LLCA0KTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3N0YXInOiB7XG4gICAgICBkcmF3U3RhclNoYXBlKGN0eCwgNjQsIDY0LCA1LCA0OCwgMjIsICcjZmFjYzE1JywgNC41KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA1NSwgNjAsIDMsIElOSywgSU5LLCAwKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA3MywgNjAsIDMsIElOSywgSU5LLCAwKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2Zpc2gnOiB7XG4gICAgICAvLyBUYWlsXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDM2LCA2NCk7XG4gICAgICBjdHgubGluZVRvKDE0LCA0Mik7XG4gICAgICBjdHgubGluZVRvKDE0LCA4Nik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmYjkyM2MnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0LjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBCb2R5XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSg2OCwgNjQsIDM4LCAyNSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjk3MzE2JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBTdHJpcGUgJiBleWVcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNjQsIDQxKTtcbiAgICAgIGN0eC5saW5lVG8oNjQsIDg3KTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA4O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZWQ3YWEnO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDg4LCA1OCwgNC41LCBJTkssIElOSywgMCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdjdXAnOiB7XG4gICAgICAvLyBIYW5kbGVcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoOTIsIDY4LCAxNiwgLU1hdGguUEkgKiAwLjUsIE1hdGguUEkgKiAwLjUpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDg7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzE0YjhhNic7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gQm9keVxuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgMzAsIDQwLCA2MiwgNjIsIDEyLCAnIzJkZDRiZicsIElOSywgNC41KTtcbiAgICAgIC8vIFJpbSBoaWdobGlnaHRcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDI2LCAzNiwgNzAsIDEyLCA2LCAnIzk5ZjZlNCcsIElOSywgNCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdoYXQnOiB7XG4gICAgICAvLyBCcmltXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSg2NCwgODYsIDQ4LCAxNCwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNjM2NmYxJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gNC41O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gQ3Jvd25cbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDM4LCAzNCwgNTIsIDUwLCAxNiwgJyM4MThjZjgnLCBJTkssIDQuNSk7XG4gICAgICBkcmF3Um91bmRlZFJlY3QoY3R4LCAzOCwgNjgsIDUyLCAxMiwgMywgJyNmYWNjMTUnLCBJTkssIDMuNSk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdiYWxsJzoge1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDY0LCA2NCwgNDIsICcjZWY0NDQ0JywgSU5LLCA0LjUpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyg2NCwgNjQsIDQyLCAtMC41LCAwLjgpO1xuICAgICAgY3R4LmxpbmVUbyg2NCwgNjQpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmFjYzE1JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNjQsIDY0LCAxMSwgJyNmZmZmZmYnLCBJTkssIDMuNSk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdmaXJlJzoge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg2NCwgMTYpO1xuICAgICAgY3R4LmJlemllckN1cnZlVG8oMTAwLCA0OCwgMTAyLCA5MiwgNjQsIDExMCk7XG4gICAgICBjdHguYmV6aWVyQ3VydmVUbygyNiwgOTIsIDI4LCA0OCwgNjQsIDE2KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y5NzMxNic7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNjQsIDQ2KTtcbiAgICAgIGN0eC5iZXppZXJDdXJ2ZVRvKDg0LCA2OCwgODIsIDk2LCA2NCwgMTA0KTtcbiAgICAgIGN0eC5iZXppZXJDdXJ2ZVRvKDQ2LCA5NiwgNDQsIDY4LCA2NCwgNDYpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmRlMDQ3JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdtb29uJzoge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyg2NCwgNjQsIDQwLCAwLjI1ICogTWF0aC5QSSwgMS43NSAqIE1hdGguUEkpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oNTQsIDY0LCA2NCArIE1hdGguY29zKDAuMjUgKiBNYXRoLlBJKSAqIDQwLCA2NCArIE1hdGguc2luKDAuMjUgKiBNYXRoLlBJKSAqIDQwKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZkZTA0Nyc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2J1dHRlcic6IHtcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDIyLCA0NiwgODQsIDQyLCA4LCAnI2ZkZTA0NycsIElOSywgNC41KTtcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDI4LCAzOCwgNzIsIDE2LCA2LCAnI2ZlZjA4YScsIElOSywgNCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdmbHknOiB7XG4gICAgICAvLyBDdXRlIGNhcnRvb24gYnV6emluZyBmbHlcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDQ4LCA0MiwgMjAsIDEyLCAtMC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZWxsaXBzZSg4MCwgNDIsIDIwLCAxMiwgMC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNlMGYyZmUnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSg2NCwgNzIsIDI0LCAyMCwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMzM0MTU1JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNTYsIDY2LCA2LCAnI2ZmZmZmZicsIElOSywgMi41KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA3MiwgNjYsIDYsICcjZmZmZmZmJywgSU5LLCAyLjUpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnZG9nJzoge1xuICAgICAgLy8gRmxvcHB5IGVhcnNcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDIyLCA0NiwgMjAsIDQ0LCAxMCwgJyM5MjQwMGUnLCBJTkssIDQpO1xuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgODYsIDQ2LCAyMCwgNDQsIDEwLCAnIzkyNDAwZScsIElOSywgNCk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNjQsIDY0LCAzNCwgJyNkOTc3MDYnLCBJTkssIDQuNSk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNjQsIDc0LCAxNCwgJyNmZWYzYzcnLCBJTkssIDMpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDY0LCA2OCwgNiwgSU5LLCBJTkssIDApO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDUyLCA1NCwgNC41LCBJTkssIElOSywgMCk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNzYsIDU0LCA0LjUsIElOSywgSU5LLCAwKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3RyZWUnOiB7XG4gICAgICBkcmF3Um91bmRlZFJlY3QoY3R4LCA1NCwgNzIsIDIwLCA0MCwgNCwgJyM5MjQwMGUnLCBJTkssIDQpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDQ0LCA2MiwgMjIsICcjMTZhMzRhJywgSU5LLCA0KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA4NCwgNjIsIDIyLCAnIzE2YTM0YScsIElOSywgNCk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNjQsIDQyLCAyNiwgJyMyMmM1NWUnLCBJTkssIDQuNSk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdnbGFzc2VzJzoge1xuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgMTgsIDQ4LCAzOCwgMzIsIDEwLCAnIzM4YmRmOCcsIElOSywgNC41KTtcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDcyLCA0OCwgMzgsIDMyLCAxMCwgJyMzOGJkZjgnLCBJTkssIDQuNSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDU2LCA2MCk7XG4gICAgICBjdHgubGluZVRvKDcyLCA2MCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2Ryb3AnOiB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDY0LCAxOCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxMDQsIDY4LCA2NCwgMTA4KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDI0LCA2OCwgNjQsIDE4KTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA1NCwgNzIsIDcsICcjZTBmMmZlJywgSU5LLCAwKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2ZsYWtlJzoge1xuICAgICAgZHJhd1N0YXJTaGFwZShjdHgsIDY0LCA2NCwgNiwgNDQsIDE2LCAnI2JhZTZmZCcsIDQpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDY0LCA2NCwgMTAsICcjZmZmZmZmJywgSU5LLCAzKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2dvbGQnOiB7XG4gICAgICAvLyBHb2xkIGJhclxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygzMiwgNDgpO1xuICAgICAgY3R4LmxpbmVUbyg5NiwgNDgpO1xuICAgICAgY3R4LmxpbmVUbygxMTAsIDg4KTtcbiAgICAgIGN0eC5saW5lVG8oMTgsIDg4KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZhY2MxNSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNDAsIDU4KTtcbiAgICAgIGN0eC5saW5lVG8oODgsIDU4KTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA1O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZWY5YzMnO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnYm93bCc6IHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoNjQsIDU2LCA0MiwgMCwgTWF0aC5QSSk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMwNmI2ZDQnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0LjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBkcmF3Um91bmRlZFJlY3QoY3R4LCAyMCwgNDgsIDg4LCAxNCwgNiwgJyM2N2U4ZjknLCBJTkssIDQpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnamVsbHknOiB7XG4gICAgICAvLyBKYXIgb2YgcHVycGxlIGplbGx5XG4gICAgICBkcmF3Um91bmRlZFJlY3QoY3R4LCAzNCwgMzgsIDYwLCA2OCwgMTQsICcjYTg1NWY3JywgSU5LLCA0LjUpO1xuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgMzgsIDI0LCA1MiwgMTYsIDYsICcjZmFjYzE1JywgSU5LLCA0KTtcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDQ0LCA1OCwgNDAsIDI2LCA2LCAnI2ZlZjNjNycsIElOSywgMyk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICd0ZWEnOiB7XG4gICAgICAvLyBUZWFiYWcgd2l0aCBsZWFmXG4gICAgICBkcmF3Um91bmRlZFJlY3QoY3R4LCAzNiwgNDgsIDU2LCA2MCwgMTAsICcjZmVmM2M3JywgSU5LLCA0LjUpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg2NCwgNDgpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oNjQsIDI0LCA5MiwgMjQpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBkcmF3Um91bmRlZFJlY3QoY3R4LCA4NCwgMTYsIDIwLCAxOCwgNCwgJyMyMmM1NWUnLCBJTkssIDMpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgLy8gPT09PT09PT09PT09PT09PT09PT0gQ09NUE9VTkQgSU5WRU5USU9OUyA9PT09PT09PT09PT09PT09PT09PVxuXG4gICAgY2FzZSAnc3VuZmxvd2VyJzoge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg2NCwgNjYpO1xuICAgICAgY3R4LmxpbmVUbyg2NCwgMTE0KTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA5O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMxNmEzNGEnO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSAqIDIpIC8gMTI7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC50cmFuc2xhdGUoNjQgKyBNYXRoLmNvcyhhKSAqIDI4LCA1MCArIE1hdGguc2luKGEpICogMjgpO1xuICAgICAgICBjdHgucm90YXRlKGEpO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5lbGxpcHNlKDAsIDAsIDE0LCA3LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZhY2MxNSc7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA2NCwgNTAsIDIwLCAnIzc4MzUwZicsIElOSywgNC41KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA1NywgNDgsIDIuNSwgJyNmZWYwOGEnLCBJTkssIDApO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDcxLCA0OCwgMi41LCAnI2ZlZjA4YScsIElOSywgMCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdyYWluY29hdCc6IHtcbiAgICAgIC8vIEhvb2QgKyBicmlnaHQgeWVsbG93IHJhaW5jb2F0IHdpdGggYmx1ZSByYWluZHJvcHNcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA2NCwgMzAsIDE4LCAnI2ZhY2MxNScsIElOSywgNCk7XG4gICAgICBkcmF3SWNvbkFydChjdHgsICdjb2F0Jyk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgMjQsIDMwLCA2LCAnIzM4YmRmOCcsIElOSywgMi41KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCAxMDQsIDM2LCA2LCAnIzM4YmRmOCcsIElOSywgMi41KTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3Nub3dtYW4nOiB7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNjQsIDkyLCAyNCwgJyNmZmZmZmYnLCBJTkssIDQpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDY0LCA2MiwgMTgsICcjZmZmZmZmJywgSU5LLCA0KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA2NCwgMzgsIDE0LCAnI2ZmZmZmZicsIElOSywgNCk7XG4gICAgICAvLyBTY2FyZlxuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgNDgsIDQ4LCAzMiwgOCwgNCwgJyNlZjQ0NDQnLCBJTkssIDMpO1xuICAgICAgLy8gVG9wIGhhdFxuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgNDYsIDIwLCAzNiwgNywgMywgJyMxZTI5M2InLCBJTkssIDMpO1xuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgNTIsIDgsIDI0LCAxNCwgMywgJyMxZTI5M2InLCBJTkssIDMpO1xuICAgICAgLy8gQ2Fycm90IG5vc2VcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNjQsIDM4KTtcbiAgICAgIGN0eC5saW5lVG8oODAsIDQxKTtcbiAgICAgIGN0eC5saW5lVG8oNjQsIDQ0KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y5NzMxNic7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnZmxhc2hsaWdodCc6IHtcbiAgICAgIC8vIExpZ2h0IGJlYW1cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNzQsIDQwKTtcbiAgICAgIGN0eC5saW5lVG8oMTE4LCAxNCk7XG4gICAgICBjdHgubGluZVRvKDExOCwgNzIpO1xuICAgICAgY3R4LmxpbmVUbyg3NCwgNjYpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1MywgMjI0LCA3MSwgMC43OCknO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIC8vIEJvZHlcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHgudHJhbnNsYXRlKDU0LCA2OCk7XG4gICAgICBjdHgucm90YXRlKC0wLjQ1KTtcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIC0zOCwgLTE0LCA2MCwgMjgsIDgsICcjZWY0NDQ0JywgSU5LLCA0LjUpO1xuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgMTQsIC0yMCwgMjAsIDQwLCA2LCAnI2ZhY2MxNScsIElOSywgNC41KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCAtNiwgMCwgNSwgJyMxZTI5M2InLCBJTkssIDIpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3BhbmNha2UnOiB7XG4gICAgICAvLyBQbGF0ZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoNjQsIDk2LCA0OCwgMTYsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2UyZThmMCc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBTdGFjayBvZiAzIHBhbmNha2VzXG4gICAgICBmb3IgKGNvbnN0IHB5IG9mIFs4NCwgNzAsIDU2XSkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5lbGxpcHNlKDY0LCBweSwgMzYsIDEzLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y1OWUwYic7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIC8vIEJ1dHRlciBwYXRcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDUyLCA0MiwgMjQsIDE0LCA0LCAnI2ZlZjA4YScsIElOSywgMy41KTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2JpcmRob3VzZSc6IHtcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDM2LCA1MiwgNTYsIDU2LCA2LCAnI2Q5NzcwNicsIElOSywgNC41KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMjQsIDU2KTtcbiAgICAgIGN0eC5saW5lVG8oNjQsIDIwKTtcbiAgICAgIGN0eC5saW5lVG8oMTA0LCA1Nik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxNmEzNGEnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0LjU7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNjQsIDcyLCAxMywgJyMxZTI5M2InLCBJTkssIDMuNSk7XG4gICAgICBkcmF3Um91bmRlZFJlY3QoY3R4LCA1MiwgOTIsIDI0LCA3LCAzLCAnI2ZkZTA0NycsIElOSywgMyk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdzYWlsYm9hdCc6IHtcbiAgICAgIC8vIFNhaWxcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNjAsIDE2KTtcbiAgICAgIGN0eC5saW5lVG8oMTAwLCA3MCk7XG4gICAgICBjdHgubGluZVRvKDYwLCA3MCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg1NCwgMjQpO1xuICAgICAgY3R4LmxpbmVUbygyOCwgNzApO1xuICAgICAgY3R4LmxpbmVUbyg1NCwgNzApO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZWY0NDQ0JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBIdWxsXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDE4LCA3Nik7XG4gICAgICBjdHgubGluZVRvKDExMCwgNzYpO1xuICAgICAgY3R4LmxpbmVUbyg5NCwgMTAyKTtcbiAgICAgIGN0eC5saW5lVG8oMzQsIDEwMik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMyNTYzZWInO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3JhaW5ib3cnOiB7XG4gICAgICBjb25zdCBjb2xvcnMgPSBbJyNlZjQ0NDQnLCAnI2Y5NzMxNicsICcjZmFjYzE1JywgJyMyMmM1NWUnLCAnIzNiODJmNicsICcjYTg1NWY3J107XG4gICAgICBjb2xvcnMuZm9yRWFjaCgoYywgaWR4KSA9PiB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyg2NCwgOTIsIDQ4IC0gaWR4ICogNi41LCBNYXRoLlBJLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSA3LjU7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGM7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH0pO1xuICAgICAgLy8gRmx1ZmZ5IGNsb3VkcyBhdCBlbmRzXG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgMjYsIDkyLCAxNCwgJyNmZmZmZmYnLCBJTkssIDMuNSk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgMTAyLCA5MiwgMTQsICcjZmZmZmZmJywgSU5LLCAzLjUpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc3RhcmZpc2gnOiB7XG4gICAgICBkcmF3U3RhclNoYXBlKGN0eCwgNjQsIDY0LCA1LCA0OCwgMjIsICcjZmI5MjNjJywgNC41KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA1NiwgNTgsIDMuNSwgSU5LLCBJTkssIDApO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDcyLCA1OCwgMy41LCBJTkssIElOSywgMCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDY0LCA2NiwgNywgMC4xICogTWF0aC5QSSwgMC45ICogTWF0aC5QSSk7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2N1cGNha2UnOiB7XG4gICAgICAvLyBXcmFwcGVyXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDM0LCA2OCk7XG4gICAgICBjdHgubGluZVRvKDk0LCA2OCk7XG4gICAgICBjdHgubGluZVRvKDg0LCAxMDgpO1xuICAgICAgY3R4LmxpbmVUbyg0NCwgMTA4KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEZyb3N0aW5nIHN3aXJsXG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgNDgsIDYwLCAxNiwgJyNmNDcyYjYnLCBJTkssIDQpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDgwLCA2MCwgMTYsICcjZjQ3MmI2JywgSU5LLCA0KTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA2NCwgNDgsIDIwLCAnI2Y5YThkNCcsIElOSywgNCk7XG4gICAgICAvLyBDaGVycnlcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA2NCwgMjgsIDksICcjZWY0NDQ0JywgSU5LLCAzLjUpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnYnV0dGVyZmx5Jzoge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoNDAsIDUwLCAyNCwgMTgsIC0wLjM1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZWxsaXBzZSg4OCwgNTAsIDI0LCAxOCwgMC4zNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjk3MzE2JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDQ0LCA4MCwgMTgsIDE0LCAwLjM1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZWxsaXBzZSg4NCwgODAsIDE4LCAxNCwgLTAuMzUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZhY2MxNSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgZHJhd1JvdW5kZWRSZWN0KGN0eCwgNTgsIDM2LCAxMiwgNTgsIDYsICcjMWUyOTNiJywgSU5LLCAzLjUpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc3VuZ2xhc3Nlcyc6IHtcbiAgICAgIGRyYXdSb3VuZGVkUmVjdChjdHgsIDE2LCA0NiwgNDAsIDM0LCAxMCwgJyMxZTI5M2InLCBJTkssIDQuNSk7XG4gICAgICBkcmF3Um91bmRlZFJlY3QoY3R4LCA3MiwgNDYsIDQwLCAzNCwgMTAsICcjMWUyOTNiJywgSU5LLCA0LjUpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg1NiwgNTgpO1xuICAgICAgY3R4LmxpbmVUbyg3MiwgNTgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDY7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Y1OWUwYic7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBkZWZhdWx0OiB7XG4gICAgICAvLyBDbGVhbiBmYWxsYmFjayBibHVlcHJpbnQgaW52ZW50aW9uIGJhZGdlIGZvciBhbnkgYm9udXMgY29tcG91bmRcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCA2NCwgNjQsIDQ0LCAnIzM4YmRmOCcsIElOSywgNC41KTtcbiAgICAgIGRyYXdTdGFyU2hhcGUoY3R4LCA2NCwgNjQsIDYsIDMwLCAxNSwgJyNmZGUwNDcnLCAzLjUpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG5cbiAgY3R4LnJlc3RvcmUoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlQWxsV29ya3Nob3BUZXh0dXJlcyhzY2VuZTogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gIC8vIEJhc2Ugd29yZCBpY29uc1xuICBmb3IgKGNvbnN0IGlkIG9mIE9iamVjdC5rZXlzKEJBU0VfV09SRFMpKSB7XG4gICAgY29uc3Qga2V5ID0gYGljb25fJHtpZH1gO1xuICAgIGlmICghc2NlbmUudGV4dHVyZXMuZXhpc3RzKGtleSkpIHtcbiAgICAgIGNvbnN0IHRleCA9IHNjZW5lLnRleHR1cmVzLmNyZWF0ZUNhbnZhcyhrZXksIFNJWkUsIFNJWkUpO1xuICAgICAgaWYgKHRleCkge1xuICAgICAgICBkcmF3SWNvbkFydCh0ZXguY29udGV4dCwgaWQpO1xuICAgICAgICB0ZXgucmVmcmVzaCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIENvbXBvdW5kIGludmVudGlvbiBpY29uc1xuICBmb3IgKGNvbnN0IHJlY2lwZSBvZiBDT01QT1VORF9SRUNJUEVTKSB7XG4gICAgY29uc3Qga2V5ID0gYGNvbXBvdW5kXyR7cmVjaXBlLmlkfWA7XG4gICAgaWYgKCFzY2VuZS50ZXh0dXJlcy5leGlzdHMoa2V5KSkge1xuICAgICAgY29uc3QgdGV4ID0gc2NlbmUudGV4dHVyZXMuY3JlYXRlQ2FudmFzKGtleSwgU0laRSwgU0laRSk7XG4gICAgICBpZiAodGV4KSB7XG4gICAgICAgIGRyYXdJY29uQXJ0KHRleC5jb250ZXh0LCByZWNpcGUuaWQpO1xuICAgICAgICB0ZXgucmVmcmVzaCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIFNwYXJrIHBhcnRpY2xlIHRleHR1cmUgKDMyeDMyKVxuICBpZiAoIXNjZW5lLnRleHR1cmVzLmV4aXN0cygnZnhfc3BhcmsnKSkge1xuICAgIGNvbnN0IHRleCA9IHNjZW5lLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnZnhfc3BhcmsnLCAzMiwgMzIpO1xuICAgIGlmICh0ZXgpIHtcbiAgICAgIGNvbnN0IGN0eCA9IHRleC5jb250ZXh0O1xuICAgICAgZHJhd1N0YXJTaGFwZShjdHgsIDE2LCAxNiwgNCwgMTQsIDUsICcjZmVmMDhhJywgMCk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgMTYsIDE2LCA1LCAnI2ZmZmZmZicsIElOSywgMCk7XG4gICAgICB0ZXgucmVmcmVzaCgpO1xuICAgIH1cbiAgfVxuXG4gIC8vIENvbWljYWwgc21va2UgcHVmZiB0ZXh0dXJlICg2NHg2NClcbiAgaWYgKCFzY2VuZS50ZXh0dXJlcy5leGlzdHMoJ2Z4X3Ntb2tlJykpIHtcbiAgICBjb25zdCB0ZXggPSBzY2VuZS50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ2Z4X3Ntb2tlJywgNjQsIDY0KTtcbiAgICBpZiAodGV4KSB7XG4gICAgICBjb25zdCBjdHggPSB0ZXguY29udGV4dDtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCAzMiwgMzQsIDE4LCAnI2NiZDVlMScsIElOSywgMyk7XG4gICAgICBkcmF3Q2lyY2xlKGN0eCwgMjAsIDMyLCAxMywgJyNlMmU4ZjAnLCBJTkssIDMpO1xuICAgICAgZHJhd0NpcmNsZShjdHgsIDQ0LCAzMiwgMTMsICcjZTJlOGYwJywgSU5LLCAzKTtcbiAgICAgIGRyYXdDaXJjbGUoY3R4LCAzMiwgMjIsIDE0LCAnI2YxZjVmOScsIElOSywgMyk7XG4gICAgICB0ZXgucmVmcmVzaCgpO1xuICAgIH1cbiAgfVxuXG4gIC8vIFN0YXIgaWNvbiB0ZXh0dXJlICg2NHg2NClcbiAgaWYgKCFzY2VuZS50ZXh0dXJlcy5leGlzdHMoJ3VpX3N0YXInKSkge1xuICAgIGNvbnN0IHRleCA9IHNjZW5lLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygndWlfc3RhcicsIDY0LCA2NCk7XG4gICAgaWYgKHRleCkge1xuICAgICAgZHJhd1N0YXJTaGFwZSh0ZXguY29udGV4dCwgMzIsIDMyLCA1LCAyNywgMTIsICcjZmFjYzE1JywgMy41KTtcbiAgICAgIHRleC5yZWZyZXNoKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5jb25zdCBJTksgPSAnIzFiMjg0NSc7XG5leHBvcnQgY29uc3QgU0NFTkFSSU9fVEVYX1cgPSA1MTI7XG5leHBvcnQgY29uc3QgU0NFTkFSSU9fVEVYX0ggPSAyNTY7XG5cbmZ1bmN0aW9uIGRyYXdEb3R0ZWROZWVkKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB4OiBudW1iZXIsIHk6IG51bWJlciwgcjogbnVtYmVyKTogdm9pZCB7XG4gIGN0eC5zYXZlKCk7XG4gIGN0eC5zZXRMaW5lRGFzaChbNywgNl0pO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoeCwgeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4yOCknO1xuICBjdHguZmlsbCgpO1xuICBjdHgubGluZVdpZHRoID0gMy41O1xuICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZkZTA0Nyc7XG4gIGN0eC5zdHJva2UoKTtcbiAgY3R4LnNldExpbmVEYXNoKFtdKTtcbiAgY3R4LmZpbGxTdHlsZSA9ICcjZmRlMDQ3JztcbiAgY3R4LmZvbnQgPSAnYm9sZCAzNHB4IExpbGl0YU9uZSwgc2Fucy1zZXJpZic7XG4gIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICBjdHguZmlsbFRleHQoJz8nLCB4LCB5ICsgMik7XG4gIGN0eC5yZXN0b3JlKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJTY2VuYXJpb0FydChcbiAgc2NlbmU6IFBoYXNlci5TY2VuZSxcbiAgdGV4dHVyZUtleTogc3RyaW5nLFxuICBzY2VuYXJpb0lkOiBzdHJpbmcsXG4gIHNvbHZlZDogYm9vbGVhbixcbik6IHZvaWQge1xuICBsZXQgdGV4OiBQaGFzZXIuVGV4dHVyZXMuQ2FudmFzVGV4dHVyZSB8IG51bGwgPSBudWxsO1xuICBpZiAoc2NlbmUudGV4dHVyZXMuZXhpc3RzKHRleHR1cmVLZXkpKSB7XG4gICAgdGV4ID0gc2NlbmUudGV4dHVyZXMuZ2V0KHRleHR1cmVLZXkpIGFzIFBoYXNlci5UZXh0dXJlcy5DYW52YXNUZXh0dXJlO1xuICB9IGVsc2Uge1xuICAgIHRleCA9IHNjZW5lLnRleHR1cmVzLmNyZWF0ZUNhbnZhcyh0ZXh0dXJlS2V5LCBTQ0VOQVJJT19URVhfVywgU0NFTkFSSU9fVEVYX0gpO1xuICB9XG4gIGlmICghdGV4KSByZXR1cm47XG5cbiAgY29uc3QgY3R4ID0gdGV4LmNvbnRleHQ7XG4gIGNvbnN0IFcgPSBTQ0VOQVJJT19URVhfVztcbiAgY29uc3QgSCA9IFNDRU5BUklPX1RFWF9IO1xuICBjdHguY2xlYXJSZWN0KDAsIDAsIFcsIEgpO1xuICBjdHguc2F2ZSgpO1xuICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG5cbiAgc3dpdGNoIChzY2VuYXJpb0lkKSB7XG4gICAgY2FzZSAnc3VuZmxvd2VyJzoge1xuICAgICAgLy8gU3Vubnkgc2t5ICsgZ3Jhc3N5IGdhcmRlbiArIHRlcnJhY290dGEgcG90XG4gICAgICBjb25zdCBza3kgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgMCwgSCk7XG4gICAgICBza3kuYWRkQ29sb3JTdG9wKDAsICcjNjBhNWZhJyk7XG4gICAgICBza3kuYWRkQ29sb3JTdG9wKDEsICcjYmFlNmZkJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gc2t5O1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIFcsIEgpO1xuICAgICAgLy8gU21pbGluZyBzdW4gaW4gY29ybmVyXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDgyLCA1OCwgMzAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZkZTA0Nyc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBHcmFzc1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMjJjNTVlJztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAxODYsIFcsIDcwKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygwLCAxODYpO1xuICAgICAgY3R4LmxpbmVUbyhXLCAxODYpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gVGVycmFjb3R0YSBwb3RcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMjEyLCAxNzQpO1xuICAgICAgY3R4LmxpbmVUbygzMDAsIDE3NCk7XG4gICAgICBjdHgubGluZVRvKDI4NiwgMjMyKTtcbiAgICAgIGN0eC5saW5lVG8oMjI2LCAyMzIpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZWE1ODBjJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNjMjQxMGMnO1xuICAgICAgY3R4LmZpbGxSZWN0KDIwNCwgMTYyLCAxMDQsIDE2KTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KDIwNCwgMTYyLCAxMDQsIDE2KTtcblxuICAgICAgaWYgKCFzb2x2ZWQpIHtcbiAgICAgICAgZHJhd0RvdHRlZE5lZWQoY3R4LCAyNTYsIDEwMiwgNDQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gVGFsbCBibG9vbWluZyBzdW5mbG93ZXIhXG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbygyNTYsIDE2Mik7XG4gICAgICAgIGN0eC5saW5lVG8oMjU2LCA4Nik7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAxMDtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMxNTgwM2QnO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTQ7IGkrKykge1xuICAgICAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkgKiAyKSAvIDE0O1xuICAgICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgICAgY3R4LnRyYW5zbGF0ZSgyNTYgKyBNYXRoLmNvcyhhKSAqIDM0LCA3OCArIE1hdGguc2luKGEpICogMzQpO1xuICAgICAgICAgIGN0eC5yb3RhdGUoYSk7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5lbGxpcHNlKDAsIDAsIDE2LCA3LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmFjYzE1JztcbiAgICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgICAgfVxuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoMjU2LCA3OCwgMjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNzgzNTBmJztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncmFpbmNvYXQnOiB7XG4gICAgICAvLyBTdG9ybXkgc2t5ICsgcmFpbmRyb3BzICsgbGl0dGxlIGNoYXJhY3RlclxuICAgICAgY3R4LmZpbGxTdHlsZSA9IHNvbHZlZCA/ICcjNjQ3NDhiJyA6ICcjNDc1NTY5JztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCBXLCBIKTtcbiAgICAgIC8vIERhcmsgY2xvdWRzXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM5NGEzYjgnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBmb3IgKGNvbnN0IGN4IG9mIFsxMTAsIDI1NiwgNDAwXSkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoY3ggLSAzMCwgNDQsIDI0LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5hcmMoY3gsIDM0LCAzMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguYXJjKGN4ICsgMzAsIDQ0LCAyNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgICAgLy8gUmFpbiBzdHJlYWtzXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzdkZDNmYyc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGZvciAobGV0IHJ4ID0gNDA7IHJ4IDwgVzsgcnggKz0gNDYpIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHJ4LCA3NCk7XG4gICAgICAgIGN0eC5saW5lVG8ocnggLSAxMCwgMTA4KTtcbiAgICAgICAgY3R4Lm1vdmVUbyhyeCArIDIwLCAxMTgpO1xuICAgICAgICBjdHgubGluZVRvKHJ4ICsgMTAsIDE1Mik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIC8vIFdldCBwYXZlbWVudFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMzM0MTU1JztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAxOTgsIFcsIDU4KTtcbiAgICAgIC8vIEV4cGxvcmVyIGhlYWRcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMjU2LCAxMTgsIDIyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZWQ3YWEnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBpZiAoIXNvbHZlZCkge1xuICAgICAgICBkcmF3RG90dGVkTmVlZChjdHgsIDI1NiwgMTc0LCAzOCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBCcmlnaHQgeWVsbG93IHJhaW5jb2F0ICsgaG9vZCFcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDI1NiwgMTE2LCAyNiwgTWF0aC5QSSwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmYWNjMTUnO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbygyMzIsIDEzOCk7XG4gICAgICAgIGN0eC5saW5lVG8oMjgwLCAxMzgpO1xuICAgICAgICBjdHgubGluZVRvKDI5OCwgMjE0KTtcbiAgICAgICAgY3R4LmxpbmVUbygyMTQsIDIxNCk7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmFjYzE1JztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc25vd21hbic6IHtcbiAgICAgIC8vIFdpbnRlciB3b25kZXJsYW5kXG4gICAgICBjb25zdCBza3kgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgMCwgMCwgSCk7XG4gICAgICBza3kuYWRkQ29sb3JTdG9wKDAsICcjM2I4MmY2Jyk7XG4gICAgICBza3kuYWRkQ29sb3JTdG9wKDEsICcjZGJlYWZlJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gc2t5O1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIFcsIEgpO1xuICAgICAgLy8gU25vd3kgaGlsbFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjhmYWZjJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDI1NiwgMjQwLCAzMjAsIDc2LCAwLCBNYXRoLlBJLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBQaW5lIHRyZWVzIG9uIHNpZGVzXG4gICAgICBmb3IgKGNvbnN0IHR4IG9mIFs3NCwgNDM4XSkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8odHgsIDkwKTtcbiAgICAgICAgY3R4LmxpbmVUbyh0eCArIDQ0LCAxODYpO1xuICAgICAgICBjdHgubGluZVRvKHR4IC0gNDQsIDE4Nik7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMTU4MDNkJztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgaWYgKCFzb2x2ZWQpIHtcbiAgICAgICAgZHJhd0RvdHRlZE5lZWQoY3R4LCAyNTYsIDEzMiwgNDgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZm9yIChjb25zdCBbY3ksIHJdIG9mIFtbMTg2LCAzMl0sIFsxMzYsIDI0XSwgWzk2LCAxOF1dKSB7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5hcmMoMjU2LCBjeSwgciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZWY0NDQ0JztcbiAgICAgICAgY3R4LmZpbGxSZWN0KDIzNiwgMTEyLCA0MCwgMTApO1xuICAgICAgICBjdHguc3Ryb2tlUmVjdCgyMzYsIDExMiwgNDAsIDEwKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMWUyOTNiJztcbiAgICAgICAgY3R4LmZpbGxSZWN0KDIzOCwgNjYsIDM2LCAxNik7XG4gICAgICAgIGN0eC5maWxsUmVjdCgyMzAsIDc4LCA1MiwgNik7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdmbGFzaGxpZ2h0Jzoge1xuICAgICAgLy8gRGFyayByb2NreSBjYXZlXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMwZjE3MmEnO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIFcsIEgpO1xuICAgICAgLy8gQ2F2ZSBhcmNoXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxZTI5M2InO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygyNTYsIDIzNiwgMjAwLCBNYXRoLlBJLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgaWYgKCFzb2x2ZWQpIHtcbiAgICAgICAgLy8gVHdvIGdsb3dpbmcgY3VyaW91cyBleWVzIGluIHRoZSBkYXJrXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZkZTA0Nyc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygzNjYsIDExNiwgNywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguYXJjKDM5MCwgMTE2LCA3LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGRyYXdEb3R0ZWROZWVkKGN0eCwgMTc4LCAxNDYsIDQ0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEJyaWdodCBnb2xkZW4gZmxhc2hsaWdodCBiZWFtIHJldmVhbGluZyB0cmVhc3VyZSBjaGVzdCFcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKDE4NiwgMTM0KTtcbiAgICAgICAgY3R4LmxpbmVUbyg0NjQsIDM0KTtcbiAgICAgICAgY3R4LmxpbmVUbyg0NjQsIDIyNCk7XG4gICAgICAgIGN0eC5saW5lVG8oMTg2LCAxNjYpO1xuICAgICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgyNTMsIDIyNCwgNzEsIDAuMzUpJztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgLy8gRmxhc2hsaWdodFxuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNlZjQ0NDQnO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgICBjdHguZmlsbFJlY3QoMTA0LCAxMzYsIDc2LCAyOCk7XG4gICAgICAgIGN0eC5zdHJva2VSZWN0KDEwNCwgMTM2LCA3NiwgMjgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmYWNjMTUnO1xuICAgICAgICBjdHguZmlsbFJlY3QoMTcyLCAxMzAsIDE4LCA0MCk7XG4gICAgICAgIGN0eC5zdHJva2VSZWN0KDE3MiwgMTMwLCAxOCwgNDApO1xuICAgICAgICAvLyBUcmVhc3VyZSBjaGVzdCByZXZlYWxlZFxuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNiNDUzMDknO1xuICAgICAgICBjdHguZmlsbFJlY3QoMzQ0LCAxMzYsIDg2LCA1NCk7XG4gICAgICAgIGN0eC5zdHJva2VSZWN0KDM0NCwgMTM2LCA4NiwgNTQpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmYWNjMTUnO1xuICAgICAgICBjdHguZmlsbFJlY3QoMzUyLCAxMjIsIDcwLCAxOCk7XG4gICAgICAgIGN0eC5zdHJva2VSZWN0KDM1MiwgMTIyLCA3MCwgMTgpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncGFuY2FrZSc6IHtcbiAgICAgIC8vIENvenkga2l0Y2hlbiBkaW5lciB0YWJsZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmVmM2M3JztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCBXLCBIKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Q5NzcwNic7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMTc2LCBXLCA4MCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgMTc2KTtcbiAgICAgIGN0eC5saW5lVG8oVywgMTc2KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEVtcHR5IGJyZWFrZmFzdCBwbGF0ZVxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoMjU2LCAxOTgsIDkyLCAyNiwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBpZiAoIXNvbHZlZCkge1xuICAgICAgICBkcmF3RG90dGVkTmVlZChjdHgsIDI1NiwgMTI2LCA0NCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBmb3IgKGNvbnN0IHB5IG9mIFsxODQsIDE2NCwgMTQ0LCAxMjRdKSB7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5lbGxpcHNlKDI1NiwgcHksIDY0LCAxOCwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y1OWUwYic7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmVmMDhhJztcbiAgICAgICAgY3R4LmZpbGxSZWN0KDIzNiwgMTAyLCA0MCwgMTgpO1xuICAgICAgICBjdHguc3Ryb2tlUmVjdCgyMzYsIDEwMiwgNDAsIDE4KTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2JpcmRob3VzZSc6IHtcbiAgICAgIC8vIFN1bm55IHNreSArIHRyZWUgYnJhbmNoICsgYmx1ZWJpcmRcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2JhZTZmZCc7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgVywgSCk7XG4gICAgICAvLyBUcmVlIHRydW5rICYgYnJhbmNoXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM3ODM1MGYnO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgNzQsIEgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg2NCwgMTUyKTtcbiAgICAgIGN0eC5saW5lVG8oNDEwLCAxMzQpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDIyO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM3ODM1MGYnO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gTGl0dGxlIGJsdWViaXJkIHdhaXRpbmdcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDE1MiwgMTI2LCAyNCwgMTgsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGlmICghc29sdmVkKSB7XG4gICAgICAgIGRyYXdEb3R0ZWROZWVkKGN0eCwgMjk0LCA5MiwgNDQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZDk3NzA2JztcbiAgICAgICAgY3R4LmZpbGxSZWN0KDI1NiwgNzYsIDc2LCA2OCk7XG4gICAgICAgIGN0eC5zdHJva2VSZWN0KDI1NiwgNzYsIDc2LCA2OCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbygyNDIsIDgwKTtcbiAgICAgICAgY3R4LmxpbmVUbygyOTQsIDM0KTtcbiAgICAgICAgY3R4LmxpbmVUbygzNDYsIDgwKTtcbiAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMxNmEzNGEnO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygyOTQsIDEwNCwgMTQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMWUyOTNiJztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3NhaWxib2F0Jzoge1xuICAgICAgLy8gT2NlYW4gYnJlZXplIHNjZW5lXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM3ZGQzZmMnO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIFcsIEgpO1xuICAgICAgLy8gV2F2ZXNcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzAyODRjNyc7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMTY2LCBXLCA5MCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2UwZjJmZSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGZvciAobGV0IHd4ID0gMjA7IHd4IDwgVzsgd3ggKz0gOTApIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHd4LCAxODQsIDI0LCAwLjEgKiBNYXRoLlBJLCAwLjkgKiBNYXRoLlBJKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgaWYgKCFzb2x2ZWQpIHtcbiAgICAgICAgZHJhd0RvdHRlZE5lZWQoY3R4LCAyNTYsIDEyMiwgNDYpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gSU5LO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKDI1NiwgNDQpO1xuICAgICAgICBjdHgubGluZVRvKDMyNCwgMTM0KTtcbiAgICAgICAgY3R4LmxpbmVUbygyNTYsIDEzNCk7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oMjQ4LCA1Nik7XG4gICAgICAgIGN0eC5saW5lVG8oMjAyLCAxMzQpO1xuICAgICAgICBjdHgubGluZVRvKDI0OCwgMTM0KTtcbiAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNlZjQ0NDQnO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbygxODYsIDE0Mik7XG4gICAgICAgIGN0eC5saW5lVG8oMzM0LCAxNDIpO1xuICAgICAgICBjdHgubGluZVRvKDMxMCwgMTc4KTtcbiAgICAgICAgY3R4LmxpbmVUbygyMTAsIDE3OCk7XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZDk3NzA2JztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncmFpbmJvdyc6IHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2JhZTZmZCc7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgVywgSCk7XG4gICAgICAvLyBHcmVlbiByb2xsaW5nIGhpbGxzXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMyMmM1NWUnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoMTQwLCAyNDYsIDIwMCwgNzQsIDAsIE1hdGguUEksIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5lbGxpcHNlKDM4MCwgMjQ2LCAyMTAsIDgyLCAwLCBNYXRoLlBJLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgaWYgKCFzb2x2ZWQpIHtcbiAgICAgICAgZHJhd0RvdHRlZE5lZWQoY3R4LCAyNTYsIDEwOCwgNDYpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgY29sb3JzID0gWycjZWY0NDQ0JywgJyNmOTczMTYnLCAnI2ZhY2MxNScsICcjMjJjNTVlJywgJyMzYjgyZjYnLCAnI2E4NTVmNyddO1xuICAgICAgICBjb2xvcnMuZm9yRWFjaCgoYywgaWR4KSA9PiB7XG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5hcmMoMjU2LCAyMDYsIDE0OCAtIGlkeCAqIDEyLCBNYXRoLlBJLCBNYXRoLlBJICogMik7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEzO1xuICAgICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGM7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3N0YXJmaXNoJzoge1xuICAgICAgLy8gVW5kZXJ3YXRlciBzZWFiZWRcbiAgICAgIGNvbnN0IHNlYSA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCAwLCAwLCBIKTtcbiAgICAgIHNlYS5hZGRDb2xvclN0b3AoMCwgJyMwMjg0YzcnKTtcbiAgICAgIHNlYS5hZGRDb2xvclN0b3AoMSwgJyMwMzY5YTEnKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzZWE7XG4gICAgICBjdHguZmlsbFJlY3QoMCwgMCwgVywgSCk7XG4gICAgICAvLyBTYW5kIGZsb29yXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZGU2OGEnO1xuICAgICAgY3R4LmZpbGxSZWN0KDAsIDE4NCwgVywgNzIpO1xuICAgICAgLy8gQnViYmxlc1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNiYWU2ZmQnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBmb3IgKGNvbnN0IFtieCwgYnksIGJyXSBvZiBbWzkyLCA2NCwgMTBdLCBbMTE0LCAxMDIsIDddLCBbNDEyLCA3MiwgMTJdLCBbMzg2LCAxMjAsIDhdXSkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoYngsIGJ5LCBiciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBpZiAoIXNvbHZlZCkge1xuICAgICAgICBkcmF3RG90dGVkTmVlZChjdHgsIDI1NiwgMTY2LCA0NCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBIYXBweSBvcmFuZ2Ugc3RhcmZpc2hcbiAgICAgICAgbGV0IHJvdCA9IC1NYXRoLlBJIC8gMjtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgICAgICBjb25zdCByID0gaSAlIDIgPT09IDAgPyA1MiA6IDIyO1xuICAgICAgICAgIGNvbnN0IHggPSAyNTYgKyBNYXRoLmNvcyhyb3QpICogcjtcbiAgICAgICAgICBjb25zdCB5ID0gMTY2ICsgTWF0aC5zaW4ocm90KSAqIHI7XG4gICAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICAgICAgZWxzZSBjdHgubGluZVRvKHgsIHkpO1xuICAgICAgICAgIHJvdCArPSBNYXRoLlBJIC8gNTtcbiAgICAgICAgfVxuICAgICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZiOTIzYyc7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBJTks7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2N1cGNha2UnOiB7XG4gICAgICAvLyBCaXJ0aGRheSBwYXJ0eSB0YWJsZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmNlN2YzJztcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCBXLCBIKTtcbiAgICAgIC8vIEJhbGxvb25zXG4gICAgICBjb25zdCBiYWxsb29uczogW251bWJlciwgbnVtYmVyLCBzdHJpbmddW10gPSBbXG4gICAgICAgIFs4NiwgNzIsICcjZWY0NDQ0J10sXG4gICAgICAgIFs0MjYsIDcyLCAnIzNiODJmNiddLFxuICAgICAgICBbMzg2LCA5OCwgJyNmYWNjMTUnXSxcbiAgICAgIF07XG4gICAgICBmb3IgKGNvbnN0IFtieCwgYnksIGNdIG9mIGJhbGxvb25zKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmVsbGlwc2UoYngsIGJ5LCAyMiwgMjgsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGM7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgLy8gQ2FrZSBzdGFuZFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IElOSztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LmZpbGxSZWN0KDE4NCwgMTkyLCAxNDQsIDE0KTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KDE4NCwgMTkyLCAxNDQsIDE0KTtcbiAgICAgIGN0eC5maWxsUmVjdCgyNDIsIDIwNiwgMjgsIDM0KTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KDI0MiwgMjA2LCAyOCwgMzQpO1xuICAgICAgaWYgKCFzb2x2ZWQpIHtcbiAgICAgICAgZHJhd0RvdHRlZE5lZWQoY3R4LCAyNTYsIDEzNCwgNDQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKDIxMiwgMTM2KTtcbiAgICAgICAgY3R4LmxpbmVUbygzMDAsIDEzNik7XG4gICAgICAgIGN0eC5saW5lVG8oMjg2LCAxOTIpO1xuICAgICAgICBjdHgubGluZVRvKDIyNiwgMTkyKTtcbiAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyMzOGJkZjgnO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygyMzQsIDEyNiwgMjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmFyYygyNzgsIDEyNiwgMjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmFyYygyNTYsIDEwOCwgMjYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjQ3MmI2JztcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICAvLyBDYW5kbGVcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmRlMDQ3JztcbiAgICAgICAgY3R4LmZpbGxSZWN0KDI1MSwgNjYsIDEwLCAyNik7XG4gICAgICAgIGN0eC5zdHJva2VSZWN0KDI1MSwgNjYsIDEwLCAyNik7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygyNTYsIDU4LCA4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y5NzMxNic7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cblxuICBjdHgucmVzdG9yZSgpO1xuICB0ZXgucmVmcmVzaCgpO1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAnZ2Vhcl9jbGljaydcbiAgfCAncHJlc3NfY2xhbXAnXG4gIHwgJ3NwYXJrX3phcCdcbiAgfCAnc3RlYW1fd2hpc3RsZSdcbiAgfCAnY2hpbWVfc3VjY2VzcydcbiAgfCAnYm9udXNfY2hpbWUnXG4gIHwgJ2J1enplcl9ub25zZW5zZSdcbiAgfCAndmljdG9yeV9mYW5mYXJlJztcblxuY2xhc3MgV29ya3Nob3BTb3VuZEJhbmsge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMjgsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3dvcmRfd2VsZF93b3Jrc2hvcF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby93b3Jrc2hvcF9iZ20ubXAzJyxcbiAgICAgIGdlYXJfY2xpY2s6ICdhc3NldHMvYXVkaW8vZ2Vhcl9jbGljay53YXYnLFxuICAgICAgcHJlc3NfY2xhbXA6ICdhc3NldHMvYXVkaW8vcHJlc3NfY2xhbXAud2F2JyxcbiAgICAgIHNwYXJrX3phcDogJ2Fzc2V0cy9hdWRpby9zcGFya196YXAud2F2JyxcbiAgICAgIHN0ZWFtX3doaXN0bGU6ICdhc3NldHMvYXVkaW8vc3RlYW1fd2hpc3RsZS53YXYnLFxuICAgICAgY2hpbWVfc3VjY2VzczogJ2Fzc2V0cy9hdWRpby9jaGltZV9zdWNjZXNzLndhdicsXG4gICAgICBib251c19jaGltZTogJ2Fzc2V0cy9hdWRpby9ib251c19jaGltZS53YXYnLFxuICAgICAgYnV6emVyX25vbnNlbnNlOiAnYXNzZXRzL2F1ZGlvL2J1enplcl9ub25zZW5zZS53YXYnLFxuICAgICAgdmljdG9yeV9mYW5mYXJlOiAnYXNzZXRzL2F1ZGlvL3ZpY3RvcnlfZmFuZmFyZS53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjgsIGZhZGVNczogNDUwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yOCwgZmFkZU1zOiAzMDAgfSk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBzb3VuZEJhbmsgPSBuZXcgV29ya3Nob3BTb3VuZEJhbmsoKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxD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LEVBQUUsSUFBSSxRQUFXLE9BQU8sUUFBVyxRQUFRLFVBQVU7QUFBQSxJQUM5RCxLQUFTLEVBQUUsSUFBSSxPQUFXLE9BQU8sT0FBVyxRQUFRLFVBQVU7QUFBQSxJQUM5RCxNQUFTLEVBQUUsSUFBSSxRQUFXLE9BQU8sUUFBVyxRQUFRLFVBQVU7QUFBQSxJQUM5RCxNQUFTLEVBQUUsSUFBSSxRQUFXLE9BQU8sUUFBVyxRQUFRLFVBQVU7QUFBQSxJQUM5RCxLQUFTLEVBQUUsSUFBSSxPQUFXLE9BQU8sT0FBVyxRQUFRLFVBQVU7QUFBQSxJQUM5RCxLQUFTLEVBQUUsSUFBSSxPQUFXLE9BQU8sT0FBVyxRQUFRLFVBQVU7QUFBQSxJQUM5RCxNQUFTLEVBQUUsSUFBSSxRQUFXLE9BQU8sUUFBVyxRQUFRLFVBQVU7QUFBQSxJQUM5RCxNQUFTLEVBQUUsSUFBSSxRQUFXLE9BQU8sUUFBVyxRQUFRLFVBQVU7QUFBQSxJQUM5RCxNQUFTLEVBQUUsSUFBSSxRQUFXLE9BQU8sUUFBVyxRQUFRLFVBQVU7QUFBQSxJQUM5RCxRQUFTLEVBQUUsSUFBSSxVQUFXLE9BQU8sVUFBVyxRQUFRLFVBQVU7QUFBQSxJQUM5RCxLQUFTLEVBQUUsSUFBSSxPQUFXLE9BQU8sT0FBVyxRQUFRLFVBQVU7QUFBQSxJQUM5RCxLQUFTLEVBQUUsSUFBSSxPQUFXLE9BQU8sT0FBVyxRQUFRLFVBQVU7QUFBQSxJQUM5RCxNQUFTLEVBQUUsSUFBSSxRQUFXLE9BQU8sUUFBVyxRQUFRLFVBQVU7QUFBQSxJQUM5RCxTQUFTLEVBQUUsSUFBSSxXQUFXLE9BQU8sV0FBVyxRQUFRLFVBQVU7QUFBQSxJQUM5RCxNQUFTLEVBQUUsSUFBSSxRQUFXLE9BQU8sUUFBVyxRQUFRLFVBQVU7QUFBQSxJQUM5RCxPQUFTLEVBQUUsSUFBSSxTQUFXLE9BQU8sU0FBVyxRQUFRLFVBQVU7QUFBQSxJQUM5RCxNQUFTLEVBQUUsSUFBSSxRQUFXLE9BQU8sUUFBVyxRQUFRLFVBQVU7QUFBQSxJQUM5RCxNQUFTLEVBQUUsSUFBSSxRQUFXLE9BQU8sUUFBVyxRQUFRLFVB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QU8sQ0FBQyxLQUFLO0FBQUEsSUFDZixDQUFDO0FBR0QsU0FBSyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ3ZELFFBQUUsZUFBZTtBQUFBLElBQ25CLENBQUM7QUFFRCxVQUFNLFNBQXFCO0FBQUEsTUFDekIsSUFBSSxRQUFRO0FBQ1YsZUFBTyxNQUFNLGlCQUFpQjtBQUFBLE1BQ2hDO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGdCQUFNLGVBQWUsRUFBRTtBQUFBLFFBQ3pCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGFBQUssTUFBTSxNQUFNLGVBQWU7QUFBQSxNQUNsQztBQUFBLE1BQ0EsU0FBUztBQUNQLGFBQUssTUFBTSxPQUFPLGVBQWU7QUFBQSxNQUNuQztBQUFBLE1BQ0EsWUFBWTtBQUNWLGNBQU0sVUFBVTtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxtQkFBbUIsT0FBZTtBQUNoQyxjQUFNLG1CQUFtQixLQUFLO0FBQUEsTUFDaEM7QUFBQSxNQUNBLGFBQWE7QUFDWCxjQUFNLFdBQVc7QUFBQSxNQUNuQjtBQUFBLElBQ0Y7QUFFQSxXQUFPLE9BQU87QUFBQSxFQUNoQjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJJTksiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
