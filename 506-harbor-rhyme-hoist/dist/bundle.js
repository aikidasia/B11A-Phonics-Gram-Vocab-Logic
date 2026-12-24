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

  // ../tmp/pf-build-phaser-shim-XDqjbG/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-XDqjbG/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/HarborScene.ts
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

  // src/data/wordFamilies.ts
  var WORD_FAMILIES = {
    "-ight": {
      id: "-ight",
      label: "-ight",
      accentColor: 15223363,
      bannerHex: "#e84a43",
      words: [
        { word: "light", familyId: "-ight", icon: "light" },
        { word: "night", familyId: "-ight", icon: "night" },
        { word: "kite", familyId: "-ight", icon: "kite" },
        { word: "bright", familyId: "-ight", icon: "bright" },
        { word: "knight", familyId: "-ight", icon: "knight" }
      ],
      decoys: [
        {
          word: "eight",
          familyId: "decoy",
          icon: "eight",
          decoyNote: '"eight" sounds like -ate, not -ight!'
        },
        {
          word: "weight",
          familyId: "decoy",
          icon: "weight",
          decoyNote: '"weight" sounds like -ate, not -ight!'
        }
      ]
    },
    "-ake": {
      id: "-ake",
      label: "-ake",
      accentColor: 2851545,
      bannerHex: "#2b82d9",
      words: [
        { word: "cake", familyId: "-ake", icon: "cake" },
        { word: "snake", familyId: "-ake", icon: "snake" },
        { word: "lake", familyId: "-ake", icon: "lake" },
        { word: "rake", familyId: "-ake", icon: "rake" },
        { word: "bake", familyId: "-ake", icon: "bake" }
      ],
      decoys: [
        {
          word: "have",
          familyId: "decoy",
          icon: "have",
          decoyNote: '"have" does not rhyme with -ake!'
        },
        {
          word: "said",
          familyId: "decoy",
          icon: "said",
          decoyNote: '"said" does not rhyme with -ake!'
        }
      ]
    },
    "-own": {
      id: "-own",
      label: "-own",
      accentColor: 1876866,
      bannerHex: "#1ca382",
      words: [
        { word: "crown", familyId: "-own", icon: "crown" },
        { word: "clown", familyId: "-own", icon: "clown" },
        { word: "town", familyId: "-own", icon: "town" },
        { word: "gown", familyId: "-own", icon: "gown" },
        { word: "down", familyId: "-own", icon: "down" }
      ],
      decoys: [
        {
          word: "snow",
          familyId: "decoy",
          icon: "snow",
          decoyNote: '"snow" ends in -oh, not -own!'
        },
        {
          word: "crow",
          familyId: "decoy",
          icon: "crow",
          decoyNote: '"crow" ends in -oh, not -own!'
        }
      ]
    },
    "-at": {
      id: "-at",
      label: "-at",
      accentColor: 15223363,
      bannerHex: "#e84a43",
      words: [
        { word: "cat", familyId: "-at", icon: "cat" },
        { word: "hat", familyId: "-at", icon: "hat" },
        { word: "bat", familyId: "-at", icon: "bat" },
        { word: "mat", familyId: "-at", icon: "mat" },
        { word: "rat", familyId: "-at", icon: "rat" }
      ],
      decoys: [
        {
          word: "car",
          familyId: "decoy",
          icon: "car",
          decoyNote: '"car" ends in -ar, not -at!'
        },
        {
          word: "cap",
          familyId: "decoy",
          icon: "cap",
          decoyNote: '"cap" ends in -ap, not -at!'
        }
      ]
    },
    "-op": {
      id: "-op",
      label: "-op",
      accentColor: 2851545,
      bannerHex: "#2b82d9",
      words: [
        { word: "hop", familyId: "-op", icon: "hop" },
        { word: "mop", familyId: "-op", icon: "mop" },
        { word: "top", familyId: "-op", icon: "top" },
        { word: "pop", familyId: "-op", icon: "pop" },
        { word: "stop", familyId: "-op", icon: "stop" }
      ],
      decoys: [
        {
          word: "dog",
          familyId: "decoy",
          icon: "dog",
          decoyNote: '"dog" ends in -og, not -op!'
        },
        {
          word: "box",
          familyId: "decoy",
          icon: "box",
          decoyNote: '"box" ends in -ox, not -op!'
        }
      ]
    },
    "-ug": {
      id: "-ug",
      label: "-ug",
      accentColor: 1876866,
      bannerHex: "#1ca382",
      words: [
        { word: "bug", familyId: "-ug", icon: "bug" },
        { word: "mug", familyId: "-ug", icon: "mug" },
        { word: "rug", familyId: "-ug", icon: "rug" },
        { word: "jug", familyId: "-ug", icon: "jug" },
        { word: "hug", familyId: "-ug", icon: "hug" }
      ],
      decoys: [
        {
          word: "sun",
          familyId: "decoy",
          icon: "sun",
          decoyNote: '"sun" ends in -un, not -ug!'
        },
        {
          word: "cup",
          familyId: "decoy",
          icon: "cup",
          decoyNote: '"cup" ends in -up, not -ug!'
        }
      ]
    },
    "-in": {
      id: "-in",
      label: "-in",
      accentColor: 15223363,
      bannerHex: "#e84a43",
      words: [
        { word: "pin", familyId: "-in", icon: "pin" },
        { word: "fin", familyId: "-in", icon: "fin" },
        { word: "bin", familyId: "-in", icon: "bin" },
        { word: "win", familyId: "-in", icon: "win" },
        { word: "tin", familyId: "-in", icon: "tin" }
      ],
      decoys: [
        {
          word: "pine",
          familyId: "decoy",
          icon: "pine",
          decoyNote: '"pine" has a long I, not -in!'
        }
      ]
    },
    "-ed": {
      id: "-ed",
      label: "-ed",
      accentColor: 2851545,
      bannerHex: "#2b82d9",
      words: [
        { word: "bed", familyId: "-ed", icon: "bed" },
        { word: "red", familyId: "-ed", icon: "red" },
        { word: "sled", familyId: "-ed", icon: "sled" },
        { word: "shed", familyId: "-ed", icon: "shed" }
      ],
      decoys: [
        {
          word: "bead",
          familyId: "decoy",
          icon: "bead",
          decoyNote: '"bead" has a long E, not -ed!'
        }
      ]
    },
    "-an": {
      id: "-an",
      label: "-an",
      accentColor: 1876866,
      bannerHex: "#1ca382",
      words: [
        { word: "fan", familyId: "-an", icon: "fan" },
        { word: "van", familyId: "-an", icon: "van" },
        { word: "pan", familyId: "-an", icon: "pan" },
        { word: "can", familyId: "-an", icon: "can" }
      ],
      decoys: [
        {
          word: "ant",
          familyId: "decoy",
          icon: "ant",
          decoyNote: '"ant" ends in -nt, not -an!'
        }
      ]
    }
  };
  var WAVE_DEFINITIONS = [
    {
      waveNumber: 1,
      title: "Morning Shift",
      families: ["-ight", "-ake", "-own"],
      conveyorSpeed: 54,
      spawnInterval: 2.8,
      decoyChance: 0.22,
      goldChance: 0.14,
      bargesToClear: 3
    },
    {
      waveNumber: 2,
      title: "Midday Tide",
      families: ["-at", "-op", "-ug"],
      conveyorSpeed: 62,
      spawnInterval: 2.5,
      decoyChance: 0.24,
      goldChance: 0.16,
      bargesToClear: 3
    },
    {
      waveNumber: 3,
      title: "Golden Sunset",
      families: ["-in", "-ed", "-an"],
      conveyorSpeed: 70,
      spawnInterval: 2.3,
      decoyChance: 0.25,
      goldChance: 0.18,
      bargesToClear: 3
    },
    {
      waveNumber: 4,
      title: "Harbor Master",
      families: ["-ight", "-at", "-ug"],
      conveyorSpeed: 76,
      spawnInterval: 2.15,
      decoyChance: 0.26,
      goldChance: 0.2,
      bargesToClear: 4
    },
    {
      waveNumber: 5,
      title: "Captain Rush",
      families: ["-ake", "-own", "-op"],
      conveyorSpeed: 82,
      spawnInterval: 2,
      decoyChance: 0.28,
      goldChance: 0.22,
      bargesToClear: 4
    }
  ];
  function getWaveDefinition(waveNumber) {
    if (waveNumber <= WAVE_DEFINITIONS.length) {
      return WAVE_DEFINITIONS[waveNumber - 1];
    }
    const allIds = Object.keys(WORD_FAMILIES);
    const offset = waveNumber * 2 % allIds.length;
    const f0 = allIds[offset % allIds.length];
    const f1 = allIds[(offset + 3) % allIds.length];
    const f2 = allIds[(offset + 6) % allIds.length];
    return {
      waveNumber,
      title: `Harbor Shift ${waveNumber}`,
      families: [f0, f1, f2],
      conveyorSpeed: Math.min(104, 82 + (waveNumber - 5) * 4),
      spawnInterval: Math.max(1.65, 2 - (waveNumber - 5) * 0.06),
      decoyChance: 0.28,
      goldChance: 0.24,
      bargesToClear: 4
    };
  }

  // src/graphics/iconRenderer.ts
  function ensureCrateIconTexture(scene, iconKey) {
    const texKey = `icon_${iconKey}`;
    if (scene.textures.exists(texKey)) {
      return texKey;
    }
    const size = 128;
    const canvasTex = scene.textures.createCanvas(texKey, size, size);
    if (!canvasTex) return texKey;
    const ctx = canvasTex.getContext();
    ctx.clearRect(0, 0, size, size);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    drawIcon(ctx, iconKey);
    canvasTex.refresh();
    return texKey;
  }
  function drawIcon(ctx, key) {
    const ink = "#243040";
    const circle = (x, y, r, fill, stroke = ink, lw = 4) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = fill;
      ctx.fill();
      if (lw > 0) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw;
        ctx.stroke();
      }
    };
    const roundRect = (x, y, w, h, r, fill, lw = 4) => {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fillStyle = fill;
      ctx.fill();
      if (lw > 0) {
        ctx.strokeStyle = ink;
        ctx.lineWidth = lw;
        ctx.stroke();
      }
    };
    switch (key) {
      case "light": {
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 5;
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI + i * Math.PI / 5;
          ctx.beginPath();
          ctx.moveTo(64 + Math.cos(a) * 34, 48 + Math.sin(a) * 34);
          ctx.lineTo(64 + Math.cos(a) * 46, 48 + Math.sin(a) * 46);
          ctx.stroke();
        }
        circle(64, 52, 26, "#fde047", ink, 4);
        roundRect(50, 72, 28, 20, 5, "#94a3b8", 4);
        roundRect(54, 92, 20, 10, 4, "#64748b", 4);
        circle(56, 44, 7, "#fef9c3", "", 0);
        break;
      }
      case "night": {
        circle(64, 64, 48, "#1e3a5f", ink, 4);
        ctx.beginPath();
        ctx.arc(58, 62, 28, 0.3, Math.PI * 1.85);
        ctx.arc(72, 56, 22, Math.PI * 1.75, 0.45, true);
        ctx.closePath();
        ctx.fillStyle = "#fde047";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.stroke();
        circle(88, 42, 4, "#fff", "", 0);
        circle(94, 68, 3.5, "#fef08a", "", 0);
        circle(78, 88, 3, "#fff", "", 0);
        break;
      }
      case "kite": {
        ctx.beginPath();
        ctx.moveTo(64, 16);
        ctx.lineTo(96, 52);
        ctx.lineTo(64, 88);
        ctx.lineTo(32, 52);
        ctx.closePath();
        ctx.fillStyle = "#ef4444";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(64, 16);
        ctx.lineTo(96, 52);
        ctx.lineTo(64, 52);
        ctx.closePath();
        ctx.fillStyle = "#facc15";
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(64, 52);
        ctx.lineTo(32, 52);
        ctx.lineTo(64, 88);
        ctx.closePath();
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(64, 16);
        ctx.lineTo(64, 88);
        ctx.moveTo(32, 52);
        ctx.lineTo(96, 52);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(64, 88);
        ctx.quadraticCurveTo(82, 102, 58, 114);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        circle(72, 100, 5, "#22c55e", ink, 2);
        break;
      }
      case "bright": {
        ctx.strokeStyle = "#f97316";
        ctx.lineWidth = 6;
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          ctx.beginPath();
          ctx.moveTo(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30);
          ctx.lineTo(64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48);
          ctx.stroke();
        }
        circle(64, 64, 28, "#fde047", ink, 4);
        circle(54, 58, 4, ink, "", 0);
        circle(74, 58, 4, ink, "", 0);
        ctx.beginPath();
        ctx.arc(64, 66, 9, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3.5;
        ctx.stroke();
        break;
      }
      case "knight": {
        ctx.beginPath();
        ctx.ellipse(64, 28, 22, 14, -0.2, 0, Math.PI * 2);
        ctx.fillStyle = "#ef4444";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        roundRect(36, 36, 56, 62, 22, "#cbd5e1", 4);
        roundRect(44, 58, 40, 14, 5, "#1e293b", 3);
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(64, 36);
        ctx.lineTo(64, 98);
        ctx.stroke();
        break;
      }
      case "eight": {
        circle(64, 64, 48, "#e0f2fe", ink, 4);
        ctx.font = 'bold 76px "Lilita One", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#2563eb";
        ctx.fillText("8", 64, 67);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.strokeText("8", 64, 67);
        break;
      }
      case "weight": {
        ctx.beginPath();
        ctx.arc(64, 42, 18, Math.PI, 0);
        ctx.strokeStyle = "#475569";
        ctx.lineWidth = 10;
        ctx.stroke();
        circle(64, 74, 30, "#334155", ink, 4);
        ctx.font = 'bold 24px "Lilita One", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#f8fafc";
        ctx.fillText("10", 64, 76);
        break;
      }
      case "cake": {
        roundRect(26, 58, 76, 46, 10, "#f472b6", 4);
        roundRect(26, 54, 76, 18, 8, "#fef3c7", 4);
        roundRect(58, 28, 12, 26, 3, "#38bdf8", 3);
        ctx.beginPath();
        ctx.ellipse(64, 20, 7, 10, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#facc15";
        ctx.fill();
        ctx.strokeStyle = "#ea580c";
        ctx.lineWidth = 3;
        ctx.stroke();
        circle(44, 82, 5, "#fde047", "", 0);
        circle(64, 84, 5, "#38bdf8", "", 0);
        circle(84, 82, 5, "#4ade80", "", 0);
        break;
      }
      case "snake": {
        ctx.beginPath();
        ctx.moveTo(32, 92);
        ctx.bezierCurveTo(24, 64, 96, 76, 86, 46);
        ctx.bezierCurveTo(80, 28, 44, 30, 44, 42);
        ctx.strokeStyle = "#22c55e";
        ctx.lineWidth = 18;
        ctx.stroke();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        circle(44, 40, 15, "#22c55e", ink, 4);
        circle(39, 36, 3.5, "#fff", "", 0);
        circle(39, 36, 2, ink, "", 0);
        ctx.beginPath();
        ctx.moveTo(29, 44);
        ctx.lineTo(18, 48);
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 3;
        ctx.stroke();
        break;
      }
      case "lake": {
        circle(64, 66, 44, "#86efac", ink, 4);
        ctx.beginPath();
        ctx.ellipse(64, 70, 34, 24, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.strokeStyle = "#e0f2fe";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(46, 66);
        ctx.lineTo(66, 66);
        ctx.moveTo(58, 78);
        ctx.lineTo(80, 78);
        ctx.stroke();
        break;
      }
      case "rake": {
        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(32, 24);
        ctx.lineTo(74, 76);
        ctx.stroke();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(52, 92);
        ctx.lineTo(96, 60);
        ctx.stroke();
        for (let i = 0; i < 5; i++) {
          const px = 54 + i * 10;
          const py = 90 - i * 7.5;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + 10, py + 14);
          ctx.stroke();
        }
        break;
      }
      case "bake": {
        roundRect(22, 62, 84, 36, 10, "#94a3b8", 4);
        ctx.beginPath();
        ctx.ellipse(64, 62, 36, 18, 0, Math.PI, 0);
        ctx.fillStyle = "#f59e0b";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 3.5;
        for (const sx of [48, 64, 80]) {
          ctx.beginPath();
          ctx.moveTo(sx, 38);
          ctx.quadraticCurveTo(sx - 5, 28, sx + 4, 20);
          ctx.stroke();
        }
        break;
      }
      case "have": {
        roundRect(30, 48, 68, 56, 8, "#a855f7", 4);
        roundRect(58, 48, 12, 56, 2, "#facc15", 3);
        roundRect(30, 70, 68, 12, 2, "#facc15", 3);
        circle(54, 38, 11, "#facc15", ink, 3);
        circle(74, 38, 11, "#facc15", ink, 3);
        break;
      }
      case "said": {
        roundRect(22, 28, 84, 56, 18, "#fef08a", 4);
        ctx.beginPath();
        ctx.moveTo(42, 84);
        ctx.lineTo(32, 104);
        ctx.lineTo(60, 84);
        ctx.closePath();
        ctx.fillStyle = "#fef08a";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        circle(48, 56, 5, ink, "", 0);
        circle(64, 56, 5, ink, "", 0);
        circle(80, 56, 5, ink, "", 0);
        break;
      }
      case "crown": {
        ctx.beginPath();
        ctx.moveTo(22, 92);
        ctx.lineTo(28, 38);
        ctx.lineTo(48, 62);
        ctx.lineTo(64, 28);
        ctx.lineTo(80, 62);
        ctx.lineTo(100, 38);
        ctx.lineTo(106, 92);
        ctx.closePath();
        ctx.fillStyle = "#facc15";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        circle(64, 74, 7, "#ef4444", ink, 2.5);
        circle(40, 76, 5.5, "#38bdf8", ink, 2.5);
        circle(88, 76, 5.5, "#22c55e", ink, 2.5);
        break;
      }
      case "clown": {
        circle(30, 52, 16, "#f97316", ink, 3.5);
        circle(98, 52, 16, "#f97316", ink, 3.5);
        circle(64, 66, 32, "#fef3c7", ink, 4);
        ctx.beginPath();
        ctx.moveTo(42, 42);
        ctx.lineTo(64, 14);
        ctx.lineTo(86, 42);
        ctx.closePath();
        ctx.fillStyle = "#38bdf8";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        circle(64, 66, 9, "#ef4444", ink, 3);
        circle(52, 54, 4, ink, "", 0);
        circle(76, 54, 4, ink, "", 0);
        ctx.beginPath();
        ctx.arc(64, 74, 14, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.strokeStyle = "#ef4444";
        ctx.lineWidth = 4;
        ctx.stroke();
        break;
      }
      case "town": {
        roundRect(22, 60, 40, 42, 4, "#f87171", 4);
        ctx.beginPath();
        ctx.moveTo(16, 62);
        ctx.lineTo(42, 36);
        ctx.lineTo(68, 62);
        ctx.closePath();
        ctx.fillStyle = "#b91c1c";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        roundRect(62, 52, 44, 50, 4, "#60a5fa", 4);
        ctx.beginPath();
        ctx.moveTo(56, 54);
        ctx.lineTo(84, 28);
        ctx.lineTo(112, 54);
        ctx.closePath();
        ctx.fillStyle = "#1d4ed8";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        roundRect(76, 76, 16, 26, 3, "#fde047", 3);
        roundRect(35, 78, 14, 24, 3, "#fef3c7", 3);
        break;
      }
      case "gown": {
        ctx.beginPath();
        ctx.moveTo(48, 24);
        ctx.lineTo(80, 24);
        ctx.lineTo(74, 52);
        ctx.lineTo(100, 104);
        ctx.lineTo(28, 104);
        ctx.lineTo(54, 52);
        ctx.closePath();
        ctx.fillStyle = "#ec4899";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        roundRect(50, 48, 28, 8, 3, "#fde047", 2.5);
        break;
      }
      case "down": {
        ctx.beginPath();
        ctx.moveTo(48, 22);
        ctx.lineTo(80, 22);
        ctx.lineTo(80, 66);
        ctx.lineTo(100, 66);
        ctx.lineTo(64, 108);
        ctx.lineTo(28, 66);
        ctx.lineTo(48, 66);
        ctx.closePath();
        ctx.fillStyle = "#14b8a6";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        break;
      }
      case "snow": {
        circle(64, 84, 24, "#f8fafc", ink, 4);
        circle(64, 46, 18, "#f8fafc", ink, 4);
        circle(58, 42, 3, ink, "", 0);
        circle(70, 42, 3, ink, "", 0);
        ctx.beginPath();
        ctx.moveTo(64, 48);
        ctx.lineTo(78, 52);
        ctx.lineTo(64, 54);
        ctx.closePath();
        ctx.fillStyle = "#f97316";
        ctx.fill();
        roundRect(46, 60, 36, 8, 4, "#ef4444", 3);
        break;
      }
      case "crow": {
        ctx.beginPath();
        ctx.ellipse(68, 72, 28, 20, -0.2, 0, Math.PI * 2);
        ctx.fillStyle = "#1e293b";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        circle(48, 48, 17, "#1e293b", ink, 4);
        ctx.beginPath();
        ctx.moveTo(32, 46);
        ctx.lineTo(16, 52);
        ctx.lineTo(32, 56);
        ctx.closePath();
        ctx.fillStyle = "#f59e0b";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 3;
        ctx.stroke();
        circle(44, 44, 3.5, "#fde047", "", 0);
        break;
      }
      case "cat": {
        ctx.beginPath();
        ctx.moveTo(32, 56);
        ctx.lineTo(28, 22);
        ctx.lineTo(56, 40);
        ctx.closePath();
        ctx.fillStyle = "#fb923c";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(96, 56);
        ctx.lineTo(100, 22);
        ctx.lineTo(72, 40);
        ctx.closePath();
        ctx.fillStyle = "#fb923c";
        ctx.fill();
        ctx.stroke();
        circle(64, 68, 34, "#fb923c", ink, 4);
        circle(52, 62, 4.5, ink, "", 0);
        circle(76, 62, 4.5, ink, "", 0);
        circle(64, 72, 4, "#f43f5e", "", 0);
        break;
      }
      case "hat": {
        ctx.beginPath();
        ctx.ellipse(64, 82, 48, 16, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#facc15";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        roundRect(38, 36, 52, 44, 18, "#facc15", 4);
        roundRect(38, 66, 52, 12, 3, "#ef4444", 3);
        break;
      }
      case "bat": {
        ctx.beginPath();
        ctx.moveTo(64, 58);
        ctx.quadraticCurveTo(32, 30, 14, 62);
        ctx.quadraticCurveTo(36, 76, 64, 72);
        ctx.quadraticCurveTo(92, 76, 114, 62);
        ctx.quadraticCurveTo(96, 30, 64, 58);
        ctx.fillStyle = "#7c3aed";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        circle(64, 62, 18, "#6d28d9", ink, 4);
        circle(57, 58, 4, "#fde047", "", 0);
        circle(71, 58, 4, "#fde047", "", 0);
        break;
      }
      case "mat": {
        roundRect(18, 42, 92, 48, 8, "#d97706", 4);
        roundRect(28, 52, 72, 28, 4, "#fef3c7", 3);
        break;
      }
      case "rat": {
        circle(42, 38, 16, "#94a3b8", ink, 4);
        circle(86, 38, 16, "#94a3b8", ink, 4);
        circle(42, 38, 8, "#fda4af", "", 0);
        circle(86, 38, 8, "#fda4af", "", 0);
        circle(64, 68, 28, "#cbd5e1", ink, 4);
        circle(54, 62, 4, ink, "", 0);
        circle(74, 62, 4, ink, "", 0);
        circle(64, 74, 5, "#fb7185", "", 0);
        break;
      }
      case "car": {
        roundRect(20, 58, 88, 32, 10, "#ef4444", 4);
        roundRect(38, 36, 52, 26, 10, "#ef4444", 4);
        roundRect(45, 42, 38, 16, 4, "#bae6fd", 3);
        circle(40, 92, 12, "#334155", ink, 4);
        circle(88, 92, 12, "#334155", ink, 4);
        break;
      }
      case "cap": {
        ctx.beginPath();
        ctx.arc(58, 70, 32, Math.PI, 0);
        ctx.closePath();
        ctx.fillStyle = "#2563eb";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        roundRect(54, 64, 56, 14, 7, "#1d4ed8", 4);
        break;
      }
      case "hop": {
        circle(46, 42, 12, "#22c55e", ink, 4);
        circle(82, 42, 12, "#22c55e", ink, 4);
        circle(46, 42, 5, "#fff", "", 0);
        circle(82, 42, 5, "#fff", "", 0);
        circle(46, 42, 2.5, ink, "", 0);
        circle(82, 42, 2.5, ink, "", 0);
        ctx.beginPath();
        ctx.ellipse(64, 72, 34, 24, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#22c55e";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        break;
      }
      case "mop": {
        ctx.strokeStyle = "#b45309";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(64, 18);
        ctx.lineTo(64, 76);
        ctx.stroke();
        roundRect(34, 74, 60, 28, 12, "#e2e8f0", 4);
        break;
      }
      case "top": {
        roundRect(58, 18, 12, 20, 4, "#f59e0b", 3);
        ctx.beginPath();
        ctx.moveTo(26, 48);
        ctx.lineTo(102, 48);
        ctx.lineTo(64, 108);
        ctx.closePath();
        ctx.fillStyle = "#ef4444";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        roundRect(34, 54, 60, 12, 4, "#facc15", 3);
        break;
      }
      case "pop": {
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(64, 68);
        ctx.lineTo(64, 110);
        ctx.stroke();
        circle(64, 48, 28, "#ec4899", ink, 4);
        circle(64, 48, 16, "#fbcfe8", "#ec4899", 4);
        break;
      }
      case "stop": {
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4 + Math.PI / 8;
          const px = 64 + Math.cos(a) * 44;
          const py = 64 + Math.sin(a) * 44;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = "#ef4444";
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.font = 'bold 26px "Lilita One", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#ffffff";
        ctx.fillText("STOP", 64, 66);
        break;
      }
      case "dog": {
        ctx.beginPath();
        ctx.ellipse(30, 62, 12, 24, 0.2, 0, Math.PI * 2);
        ctx.fillStyle = "#92400e";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(98, 62, 12, 24, -0.2, 0, Math.PI * 2);
        ctx.fillStyle = "#92400e";
        ctx.fill();
        ctx.stroke();
        circle(64, 64, 30, "#d97706", ink, 4);
        circle(52, 58, 4.5, ink, "", 0);
        circle(76, 58, 4.5, ink, "", 0);
        circle(64, 70, 6, ink, "", 0);
        break;
      }
      case "box": {
        roundRect(26, 30, 76, 68, 6, "#d97706", 4);
        roundRect(54, 30, 20, 26, 2, "#fef3c7", 3);
        break;
      }
      case "bug": {
        circle(64, 36, 16, "#1e293b", ink, 4);
        circle(64, 70, 30, "#ef4444", ink, 4);
        ctx.beginPath();
        ctx.moveTo(64, 40);
        ctx.lineTo(64, 100);
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        circle(50, 62, 5, ink, "", 0);
        circle(78, 62, 5, ink, "", 0);
        circle(52, 82, 5, ink, "", 0);
        circle(76, 82, 5, ink, "", 0);
        break;
      }
      case "mug": {
        ctx.beginPath();
        ctx.arc(92, 68, 16, -Math.PI / 2, Math.PI / 2);
        ctx.strokeStyle = "#38bdf8";
        ctx.lineWidth = 10;
        ctx.stroke();
        roundRect(30, 42, 60, 56, 10, "#38bdf8", 4);
        roundRect(36, 46, 48, 12, 5, "#78350f", 2);
        break;
      }
      case "rug": {
        roundRect(22, 36, 84, 56, 8, "#ec4899", 4);
        roundRect(30, 48, 68, 12, 3, "#fde047", 2);
        roundRect(30, 68, 68, 12, 3, "#38bdf8", 2);
        break;
      }
      case "jug": {
        ctx.beginPath();
        ctx.arc(88, 62, 16, -Math.PI / 2, Math.PI / 2);
        ctx.strokeStyle = "#60a5fa";
        ctx.lineWidth = 9;
        ctx.stroke();
        roundRect(48, 22, 32, 16, 4, "#2563eb", 4);
        roundRect(32, 38, 64, 66, 22, "#93c5fd", 4);
        break;
      }
      case "hug": {
        ctx.beginPath();
        ctx.moveTo(64, 100);
        ctx.bezierCurveTo(18, 70, 20, 30, 48, 30);
        ctx.bezierCurveTo(58, 30, 64, 40, 64, 46);
        ctx.bezierCurveTo(64, 40, 70, 30, 80, 30);
        ctx.bezierCurveTo(108, 30, 110, 70, 64, 100);
        ctx.closePath();
        ctx.fillStyle = "#f43f5e";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        break;
      }
      case "sun": {
        circle(64, 64, 28, "#facc15", ink, 4);
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 6;
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          ctx.beginPath();
          ctx.moveTo(64 + Math.cos(a) * 34, 64 + Math.sin(a) * 34);
          ctx.lineTo(64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48);
          ctx.stroke();
        }
        break;
      }
      case "cup": {
        roundRect(36, 40, 56, 62, 10, "#facc15", 4);
        roundRect(32, 36, 64, 12, 5, "#fef08a", 4);
        break;
      }
      case "pin": {
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(64, 68);
        ctx.lineTo(64, 108);
        ctx.stroke();
        roundRect(38, 52, 52, 16, 6, "#ef4444", 4);
        roundRect(46, 26, 36, 30, 8, "#ef4444", 4);
        break;
      }
      case "fin": {
        ctx.beginPath();
        ctx.moveTo(30, 92);
        ctx.quadraticCurveTo(44, 26, 86, 26);
        ctx.quadraticCurveTo(74, 62, 92, 92);
        ctx.closePath();
        ctx.fillStyle = "#0ea5e9";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        break;
      }
      case "bin": {
        roundRect(34, 42, 60, 62, 8, "#22c55e", 4);
        roundRect(28, 30, 72, 14, 5, "#16a34a", 4);
        break;
      }
      case "win": {
        roundRect(42, 92, 44, 14, 4, "#b45309", 4);
        roundRect(56, 72, 16, 22, 2, "#facc15", 3);
        roundRect(34, 26, 60, 48, 16, "#facc15", 4);
        break;
      }
      case "tin": {
        roundRect(36, 32, 56, 68, 10, "#cbd5e1", 4);
        roundRect(36, 52, 56, 26, 2, "#38bdf8", 3);
        break;
      }
      case "pine": {
        roundRect(56, 86, 16, 22, 3, "#92400e", 4);
        ctx.beginPath();
        ctx.moveTo(64, 18);
        ctx.lineTo(98, 88);
        ctx.lineTo(30, 88);
        ctx.closePath();
        ctx.fillStyle = "#16a34a";
        ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        break;
      }
      case "bed": {
        roundRect(20, 44, 14, 56, 4, "#92400e", 4);
        roundRect(94, 58, 14, 42, 4, "#92400e", 4);
        roundRect(30, 62, 68, 28, 6, "#38bdf8", 4);
        roundRect(34, 50, 26, 14, 6, "#ffffff", 3);
        break;
      }
      case "red": {
        circle(64, 64, 40, "#ef4444", ink, 4);
        circle(50, 50, 10, "#fca5a5", "", 0);
        break;
      }
      case "sled": {
        ctx.strokeStyle = "#64748b";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(22, 88);
        ctx.lineTo(96, 88);
        ctx.quadraticCurveTo(110, 88, 106, 68);
        ctx.stroke();
        roundRect(26, 58, 68, 16, 6, "#ef4444", 4);
        break;
      }
      case "shed": {
        roundRect(28, 54, 72, 50, 4, "#d97706", 4);
        ctx.beginPath();
        ctx.moveTo(20, 56);
        ctx.lineTo(64, 24);
        ctx.lineTo(108, 56);
        ctx.closePath();
        ctx.fillStyle = "#b45309", ctx.fill();
        ctx.strokeStyle = ink;
        ctx.lineWidth = 4;
        ctx.stroke();
        roundRect(52, 70, 24, 34, 3, "#fef3c7", 3);
        break;
      }
      case "bead": {
        const colors = ["#ef4444", "#facc15", "#22c55e", "#38bdf8", "#a855f7", "#ec4899"];
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI * 2 / 6;
          circle(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30, 12, colors[i], ink, 3);
        }
        break;
      }
      case "fan": {
        roundRect(44, 96, 40, 12, 5, "#64748b", 4);
        circle(64, 56, 36, "#e0f2fe", ink, 4);
        for (let i = 0; i < 3; i++) {
          const a = i * Math.PI * 2 / 3;
          ctx.beginPath();
          ctx.ellipse(64 + Math.cos(a) * 16, 56 + Math.sin(a) * 16, 14, 8, a, 0, Math.PI * 2);
          ctx.fillStyle = "#38bdf8";
          ctx.fill();
          ctx.strokeStyle = ink;
          ctx.lineWidth = 3;
          ctx.stroke();
        }
        circle(64, 56, 9, "#0284c7", ink, 3);
        break;
      }
      case "van": {
        roundRect(18, 42, 92, 48, 10, "#22c55e", 4);
        roundRect(72, 50, 28, 20, 4, "#bae6fd", 3);
        circle(40, 92, 12, "#334155", ink, 4);
        circle(88, 92, 12, "#334155", ink, 4);
        break;
      }
      case "pan": {
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.moveTo(82, 64);
        ctx.lineTo(112, 64);
        ctx.stroke();
        circle(54, 64, 34, "#475569", ink, 4);
        circle(54, 64, 24, "#64748b", "", 0);
        break;
      }
      case "can": {
        roundRect(36, 28, 56, 74, 8, "#ef4444", 4);
        roundRect(36, 48, 56, 30, 2, "#fef3c7", 3);
        break;
      }
      case "ant": {
        circle(38, 64, 14, "#b91c1c", ink, 4);
        circle(64, 64, 12, "#dc2626", ink, 4);
        circle(90, 64, 16, "#b91c1c", ink, 4);
        circle(34, 60, 3, "#fff", "", 0);
        break;
      }
      default: {
        circle(64, 64, 32, "#38bdf8", ink, 4);
        break;
      }
    }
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

  // src/systems/audioSystem.ts
  var HarborAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "harbor_rhyme_hoist_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/bgm_harbor.mp3",
        grab: "assets/audio/sfx_grab.wav",
        drop: "assets/audio/sfx_drop.wav",
        match: "assets/audio/sfx_match.wav",
        gold: "assets/audio/sfx_gold.wav",
        foghorn: "assets/audio/sfx_foghorn.wav",
        bargeClear: "assets/audio/sfx_barge_clear.wav",
        click: "assets/audio/sfx_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playSfx(key, rate = 1) {
      this.manager.playSfx(key, { rate, jitter: 0.03 });
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      this.manager.unlock();
      this.manager.toggleMute();
      if (!this.manager.isMuted() && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
      }
      return this.manager.isMuted();
    }
    vibrate(ms) {
      try {
        navigator.vibrate?.(ms);
      } catch {
      }
    }
  };

  // src/scenes/HarborScene.ts
  var BARGE_COLORS = [
    "barge_red",
    "barge_blue",
    "barge_teal"
  ];
  var SAVE_KEY = "harbor_rhyme_hoist_v1";
  var HarborScene = class extends import_phaser.default.Scene {
    audio;
    // Game state
    screen = "title";
    score = 0;
    bestScore = 0;
    streak = 0;
    bestStreak = 0;
    wave = 1;
    waveDef = getWaveDefinition(1);
    bargesCleared = 0;
    waveBargesCleared = 0;
    cratesSorted = 0;
    foghorns = 0;
    elapsed = 0;
    spawnTimer = 0;
    nextCrateId = 1;
    conveyorScroll = 0;
    paused = false;
    // Layout
    layout;
    // World layers
    waterTile;
    waveHighlightGfx;
    dockTile;
    dockDetailGfx;
    conveyorGfx;
    snapRingGfx;
    craneArmGfx;
    craneShadowGfx;
    magnetSprite;
    craneTrolleyGfx;
    // Entities
    barges = [];
    crates = [];
    heldCrate = null;
    // Crane kinematics & pendulum sway
    craneX = 640;
    craneY = 360;
    targetX = 640;
    targetY = 360;
    prevCraneX = 640;
    prevCraneY = 360;
    swayX = 0;
    swayY = 0;
    swayVelX = 0;
    swayVelY = 0;
    hoistHeight = 0;
    // 0 = low, 1 = hoisted high
    isPointerDown = false;
    grabDownX = 0;
    grabDownY = 0;
    grabbedThisPointer = false;
    gamepadActionPrev = false;
    // Input keys
    cursors;
    keyW;
    keyA;
    keyS;
    keyD;
    keySpace;
    keyEnter;
    keyM;
    // HUD
    hudContainer;
    scorePillGfx;
    scoreText;
    streakPillGfx;
    streakText;
    wavePillGfx;
    waveText;
    muteBtnContainer;
    muteBtnBg;
    muteBtnText;
    // Feedback toast & wave banner
    toastContainer;
    toastBg;
    toastText;
    toastTimer = 0;
    // Title overlay
    titleContainer;
    titleBackdrop;
    titleCardGfx;
    titleHeading;
    titleSub;
    titleSteps;
    titleControls;
    playBtnContainer;
    playBtnBg;
    playBtnLabel;
    // Resize listener ref
    onResizeBound;
    constructor() {
      super({ key: "HarborScene" });
    }
    init() {
      this.screen = "title";
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.wave = 1;
      this.waveDef = getWaveDefinition(1);
      this.bargesCleared = 0;
      this.waveBargesCleared = 0;
      this.cratesSorted = 0;
      this.foghorns = 0;
      this.elapsed = 0;
      this.spawnTimer = 0.4;
      this.nextCrateId = 1;
      this.conveyorScroll = 0;
      this.paused = false;
      this.barges = [];
      this.crates = [];
      this.heldCrate = null;
      this.isPointerDown = false;
      this.grabbedThisPointer = false;
      this.toastTimer = 0;
    }
    preload() {
      this.load.image("harbor_water", "assets/backgrounds/harbor_water.png");
      this.load.image("wooden_dock", "assets/backgrounds/wooden_dock.png");
      this.load.image("barge_red", "assets/sprites/barge_red.png");
      this.load.image("barge_blue", "assets/sprites/barge_blue.png");
      this.load.image("barge_teal", "assets/sprites/barge_teal.png");
      this.load.image("crate_wood", "assets/sprites/crate_wood.png");
      this.load.image("crate_gold", "assets/sprites/crate_gold.png");
      this.load.image("crane_magnet", "assets/sprites/crane_magnet.png");
    }
    create() {
      this.audio = new HarborAudio();
      void this.audio.preload();
      void loadState(SAVE_KEY, { bestScore: 0 }).then((saved) => {
        if (saved && typeof saved.bestScore === "number") {
          this.bestScore = Math.max(this.bestScore, saved.bestScore);
        }
      });
      this.layout = this.computeLayout(this.scale.width, this.scale.height);
      this.craneX = this.layout.w * 0.5;
      this.craneY = this.layout.dockTop - 16;
      this.targetX = this.craneX;
      this.targetY = this.craneY;
      this.prevCraneX = this.craneX;
      this.prevCraneY = this.craneY;
      this.buildWorld();
      this.buildBarges();
      this.buildCrane();
      this.buildHud();
      this.buildToast();
      this.buildTitleOverlay();
      this.bindInputs();
      this.spawnCrateAt(this.layout.w * 0.22, false);
      this.spawnCrateAt(this.layout.w * 0.52, false);
      this.applyLayout();
      this.onResizeBound = (gameSize) => {
        if (!this.sys || !this.sys.isActive()) return;
        this.layout = this.computeLayout(gameSize.width, gameSize.height);
        this.applyLayout();
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
          this.onResizeBound = void 0;
        }
      });
    }
    computeLayout(w, h) {
      const safeW = Math.max(320, w);
      const safeH = Math.max(300, h);
      const isCompact = safeH < 460 || safeW < 700;
      const hudHeight = Math.round(import_phaser.default.Math.Clamp(safeH * 0.1, 46, 64));
      const dockTop = Math.round(safeH * (isCompact ? 0.65 : 0.67));
      const dockH = safeH - dockTop;
      const waterH = dockTop - hudHeight;
      const maxBargeWByWidth = safeW * 0.305;
      const maxBargeWByHeight = waterH * 1.48;
      const bargeW = Math.round(import_phaser.default.Math.Clamp(Math.min(maxBargeWByWidth, maxBargeWByHeight), 116, 370));
      const bargeScale = bargeW / 512;
      const bargeH = Math.round(256 * bargeScale);
      const bargeY = Math.round(hudHeight + waterH * 0.55);
      const crateSize = Math.round(
        import_phaser.default.Math.Clamp(Math.min(safeW * 0.088, dockH * 0.64, bargeW * 0.3), 56, 102)
      );
      const conveyorH = Math.round(crateSize * 1.16);
      const conveyorY = Math.round(dockTop + dockH * 0.54);
      const magnetSize = Math.round(import_phaser.default.Math.Clamp(crateSize * 0.68, 42, 68));
      const berthX = [
        Math.round(safeW * 0.175),
        Math.round(safeW * 0.5),
        Math.round(safeW * 0.825)
      ];
      return {
        w: safeW,
        h: safeH,
        hudHeight,
        dockTop,
        conveyorY,
        conveyorH,
        bargeY,
        bargeW,
        bargeH,
        bargeScale,
        berthX,
        crateSize,
        magnetSize,
        isCompact
      };
    }
    buildWorld() {
      this.waterTile = this.add.tileSprite(0, 0, this.layout.w, this.layout.h, "harbor_water").setOrigin(0, 0).setDepth(0);
      this.waveHighlightGfx = this.add.graphics().setDepth(2);
      this.dockTile = this.add.tileSprite(0, this.layout.dockTop, this.layout.w, this.layout.h - this.layout.dockTop, "wooden_dock").setOrigin(0, 0).setDepth(10);
      this.dockDetailGfx = this.add.graphics().setDepth(12);
      this.conveyorGfx = this.add.graphics().setDepth(14);
      this.snapRingGfx = this.add.graphics().setDepth(32);
    }
    buildBarges() {
      this.barges = [];
      for (let i = 0; i < 3; i++) {
        const familyId = this.waveDef.families[i];
        const barge = this.createBargeEntity(i, BARGE_COLORS[i], familyId);
        this.barges.push(barge);
      }
    }
    createBargeEntity(berth, colorKey, familyId) {
      const container = this.add.container(0, 0).setDepth(18);
      const shadowGfx = this.add.graphics();
      const wakeGfx = this.add.graphics();
      const hullSprite = this.add.image(0, 0, colorKey).setOrigin(0.5, 0.5);
      const slotsGfx = this.add.graphics();
      const slottedContainer = this.add.container(0, 0);
      const bannerBg = this.add.graphics();
      const bannerText = this.add.text(0, 0, familyId, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "28px",
        color: "#ffffff",
        stroke: "#162436",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5);
      const countText = this.add.text(0, 0, "0/3", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "15px",
        color: "#fef08a",
        stroke: "#162436",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      container.add([
        shadowGfx,
        wakeGfx,
        hullSprite,
        slotsGfx,
        slottedContainer,
        bannerBg,
        bannerText,
        countText
      ]);
      const slots = [
        { crate: null, localX: -0.23, localY: 0.06 },
        { crate: null, localX: 0, localY: 0.06 },
        { crate: null, localX: 0.23, localY: 0.06 }
      ];
      return {
        berth,
        colorKey,
        familyId,
        state: "docked",
        baseX: this.layout.berthX[berth],
        baseY: this.layout.bargeY,
        x: this.layout.berthX[berth],
        y: this.layout.bargeY,
        bobPhase: berth * 2.1,
        flashTimer: 0,
        slots,
        container,
        shadowGfx,
        wakeGfx,
        hullSprite,
        slotsGfx,
        bannerBg,
        bannerText,
        countText,
        slottedContainer
      };
    }
    buildCrane() {
      this.craneShadowGfx = this.add.graphics().setDepth(35);
      this.craneArmGfx = this.add.graphics().setDepth(45);
      this.craneTrolleyGfx = this.add.graphics().setDepth(46);
      this.magnetSprite = this.add.image(this.craneX, this.craneY, "crane_magnet").setOrigin(0.5, 0.5).setDepth(55);
    }
    buildHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(100);
      this.scorePillGfx = this.add.graphics();
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "20px",
        color: "#ffffff",
        stroke: "#102133",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.streakPillGfx = this.add.graphics();
      this.streakText = this.add.text(0, 0, "STREAK 0", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "19px",
        color: "#fde047",
        stroke: "#102133",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.wavePillGfx = this.add.graphics();
      this.waveText = this.add.text(0, 0, "SHIFT 1  \u2022  0/3 BARGES", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "16px",
        color: "#e0f2fe",
        stroke: "#102133",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.muteBtnContainer = this.add.container(0, 0);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, "SFX ON", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "15px",
        color: "#ffffff"
      }).setOrigin(0.5, 0.5);
      this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText]);
      this.muteBtnContainer.setSize(82, 44);
      this.muteBtnContainer.setInteractive({ useHandCursor: true });
      this.muteBtnContainer.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        const muted = this.audio.toggleMute();
        this.refreshHudText();
        if (!muted) {
          this.audio.playSfx("click");
        }
      });
      this.hudContainer.add([
        this.scorePillGfx,
        this.scoreText,
        this.streakPillGfx,
        this.streakText,
        this.wavePillGfx,
        this.waveText,
        this.muteBtnContainer
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
      this.refreshHudText();
    }
    buildToast() {
      this.toastContainer = this.add.container(0, 0).setDepth(130).setVisible(false);
      this.toastBg = this.add.graphics();
      this.toastText = this.add.text(0, 0, "", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "18px",
        color: "#ffffff",
        stroke: "#102133",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.toastContainer.add([this.toastBg, this.toastText]);
      this.toastContainer.setScrollFactor(0, 0, true);
    }
    buildTitleOverlay() {
      this.titleContainer = this.add.container(0, 0).setDepth(200);
      this.titleBackdrop = this.add.rectangle(0, 0, this.layout.w, this.layout.h, 730429, 0.45).setOrigin(0, 0).setInteractive();
      this.titleCardGfx = this.add.graphics();
      this.titleHeading = this.add.text(0, 0, "HARBOR RHYME HOIST", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "44px",
        color: "#fde047",
        stroke: "#10253a",
        strokeThickness: 7
      }).setOrigin(0.5, 0.5);
      this.titleSub = this.add.text(0, 0, "Load the cargo barges with rhyming word crates!", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "18px",
        color: "#e0f2fe"
      }).setOrigin(0.5, 0.5);
      this.titleSteps = this.add.text(
        0,
        0,
        "1. Grab a crate   \u2022   2. Match the ending rhyme   \u2022   3. Watch out for look-alikes!",
        {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "15px",
          color: "#fef9c3",
          align: "center"
        }
      ).setOrigin(0.5, 0.5);
      const isTouch = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      this.titleControls = this.add.text(
        0,
        0,
        isTouch ? "Drag crates to barges  \u2022  or Tap crate, then Tap barge" : "Drag or Click crates & barges  \u2022  or Move with WASD / Arrows + Space",
        {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "14px",
          color: "#bae6fd",
          align: "center"
        }
      ).setOrigin(0.5, 0.5);
      this.playBtnContainer = this.add.container(0, 0);
      this.playBtnBg = this.add.graphics();
      this.playBtnLabel = this.add.text(0, 0, "PLAY", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "30px",
        color: "#10253a"
      }).setOrigin(0.5, 0.5);
      this.playBtnContainer.add([this.playBtnBg, this.playBtnLabel]);
      this.playBtnContainer.setSize(200, 58);
      this.playBtnContainer.setInteractive({ useHandCursor: true });
      const triggerStart = () => {
        if (this.screen !== "title") return;
        this.startGame();
      };
      this.playBtnContainer.on("pointerdown", triggerStart);
      this.titleBackdrop.on("pointerdown", triggerStart);
      this.titleContainer.add([
        this.titleBackdrop,
        this.titleCardGfx,
        this.titleHeading,
        this.titleSub,
        this.titleSteps,
        this.titleControls,
        this.playBtnContainer
      ]);
      this.titleContainer.setScrollFactor(0, 0, true);
    }
    bindInputs() {
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyW = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W);
        this.keyA = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A);
        this.keyS = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S);
        this.keyD = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D);
        this.keySpace = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
        this.keyEnter = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER);
        this.keyM = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.M);
        this.keySpace.on("down", () => {
          if (this.screen === "title") {
            this.startGame();
          } else if (this.screen === "playing") {
            this.handleGrabOrDropAction();
          }
        });
        this.keyEnter.on("down", () => {
          if (this.screen === "title") {
            this.startGame();
          } else if (this.screen === "playing") {
            this.handleGrabOrDropAction();
          }
        });
        this.keyM.on("down", () => {
          this.audio.toggleMute();
          this.refreshHudText();
        });
      }
      this.input.on("pointermove", (pointer) => {
        if (this.screen !== "playing") return;
        this.setCraneTarget(pointer.x, pointer.y);
      });
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing") return;
        if (pointer.y < this.layout.hudHeight + 8 && pointer.x > this.layout.w - 110) {
          return;
        }
        this.audio.unlockAndStartBgm();
        this.isPointerDown = true;
        this.grabDownX = pointer.x;
        this.grabDownY = pointer.y;
        this.grabbedThisPointer = false;
        this.setCraneTarget(pointer.x, pointer.y);
        if (!this.heldCrate) {
          const crate = this.findNearestGrabbableCrate(pointer.x, pointer.y, this.layout.crateSize * 1.05);
          if (crate) {
            this.craneX = import_phaser.default.Math.Linear(this.craneX, crate.x, 0.55);
            this.craneY = import_phaser.default.Math.Linear(this.craneY, crate.y, 0.55);
            this.grabCrate(crate);
            this.grabbedThisPointer = true;
          }
        } else {
          const barge = this.findBargeAt(pointer.x, pointer.y, 26);
          if (barge) {
            this.craneX = barge.x;
            this.craneY = barge.y;
            this.targetX = barge.x;
            this.targetY = barge.y;
            this.dropHeldCrateOnBarge(barge);
          } else if (pointer.y >= this.layout.dockTop - 16) {
            this.returnHeldCrateToConveyor();
          }
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.isPointerDown) return;
        this.isPointerDown = false;
        if (this.screen !== "playing") return;
        const dragDist = import_phaser.default.Math.Distance.Between(
          this.grabDownX,
          this.grabDownY,
          pointer.x,
          pointer.y
        );
        if (this.heldCrate && this.grabbedThisPointer && dragDist > 26) {
          const barge = this.findBargeAt(pointer.x, pointer.y, 28);
          if (barge) {
            this.dropHeldCrateOnBarge(barge);
          } else {
            this.returnHeldCrateToConveyor();
          }
        }
        this.grabbedThisPointer = false;
      });
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("click");
      this.screen = "playing";
      this.titleContainer.setVisible(false);
      this.showToast("Hoist crates to the matching rhyming barge!", 165063, 2.8);
    }
    restartGame() {
      this.scene.restart();
    }
    setPaused(p) {
      this.paused = p;
    }
    applyLayout() {
      const L = this.layout;
      this.waterTile.setPosition(0, 0).setSize(L.w, L.h);
      this.dockTile.setPosition(0, L.dockTop).setSize(L.w, L.h - L.dockTop);
      this.dockDetailGfx.clear();
      this.dockDetailGfx.fillStyle(736082, 0.35);
      this.dockDetailGfx.fillRect(0, L.dockTop - 10, L.w, 12);
      this.dockDetailGfx.fillStyle(14743551, 0.55);
      this.dockDetailGfx.fillRect(0, L.dockTop - 4, L.w, 4);
      this.dockDetailGfx.fillStyle(7160354, 1);
      this.dockDetailGfx.fillRect(0, L.dockTop, L.w, 14);
      this.dockDetailGfx.fillStyle(9197359, 1);
      this.dockDetailGfx.fillRect(0, L.dockTop + 2, L.w, 6);
      this.dockDetailGfx.lineStyle(2, 4137743, 0.8);
      this.dockDetailGfx.lineBetween(0, L.dockTop + 14, L.w, L.dockTop + 14);
      const bollardCount = 5;
      for (let i = 0; i < bollardCount; i++) {
        const bx = L.w * (0.08 + i * 0.21);
        const by = L.dockTop + 10;
        this.dockDetailGfx.fillStyle(3359061, 1);
        this.dockDetailGfx.fillCircle(bx, by, 9);
        this.dockDetailGfx.lineStyle(2, 988970, 1);
        this.dockDetailGfx.strokeCircle(bx, by, 9);
        this.dockDetailGfx.fillStyle(9741240, 1);
        this.dockDetailGfx.fillCircle(bx - 2, by - 2, 3);
      }
      for (const barge of this.barges) {
        barge.baseX = L.berthX[barge.berth];
        barge.baseY = L.bargeY;
        if (barge.state === "docked") {
          barge.x = barge.baseX;
          barge.y = barge.baseY;
        }
        this.layoutBargeVisuals(barge);
      }
      for (const crate of this.crates) {
        this.layoutCrateVisuals(crate);
        if (crate.state === "conveyor") {
          crate.y = L.conveyorY;
        }
      }
      this.magnetSprite.setScale(L.magnetSize / 256);
      this.craneX = import_phaser.default.Math.Clamp(this.craneX, 40, L.w - 40);
      this.craneY = import_phaser.default.Math.Clamp(this.craneY, L.hudHeight + 24, L.h - 24);
      this.targetX = import_phaser.default.Math.Clamp(this.targetX, 40, L.w - 40);
      this.targetY = import_phaser.default.Math.Clamp(this.targetY, L.hudHeight + 24, L.h - 24);
      this.layoutHud();
      this.layoutTitleOverlay();
      this.drawConveyorBelt();
      this.drawCraneVisuals();
    }
    layoutBargeVisuals(barge) {
      const L = this.layout;
      barge.hullSprite.setScale(L.bargeScale);
      barge.shadowGfx.clear();
      barge.shadowGfx.fillStyle(603983, 0.32);
      barge.shadowGfx.fillRoundedRect(
        -L.bargeW * 0.48,
        -L.bargeH * 0.36 + 10,
        L.bargeW * 0.96,
        L.bargeH * 0.82,
        26
      );
      barge.slotsGfx.clear();
      const slotSize = Math.round(L.crateSize * 0.84);
      const slotY = Math.round(L.bargeH * 0.06);
      const slotSpacing = Math.round(L.bargeW * 0.245);
      for (let s = 0; s < 3; s++) {
        const sx = (s - 1) * slotSpacing;
        barge.slots[s].localX = sx;
        barge.slots[s].localY = slotY;
        barge.slotsGfx.fillStyle(3875858, 0.28);
        barge.slotsGfx.fillRoundedRect(
          sx - slotSize * 0.5,
          slotY - slotSize * 0.5,
          slotSize,
          slotSize,
          8
        );
        barge.slotsGfx.lineStyle(2.5, 16708551, 0.72);
        barge.slotsGfx.strokeRoundedRect(
          sx - slotSize * 0.5,
          slotY - slotSize * 0.5,
          slotSize,
          slotSize,
          8
        );
        const slotted = barge.slots[s].crate;
        if (slotted) {
          slotted.container.setPosition(sx, slotY);
          slotted.container.setScale(0.82);
        }
      }
      const family = WORD_FAMILIES[barge.familyId];
      const bannerW = Math.round(import_phaser.default.Math.Clamp(L.bargeW * 0.62, 114, 184));
      const bannerH = L.isCompact ? 34 : 42;
      const bannerY = Math.round(-L.bargeH * 0.44);
      barge.bannerBg.clear();
      barge.bannerBg.fillStyle(991027, 0.45);
      barge.bannerBg.fillRoundedRect(-bannerW / 2 + 2, bannerY - bannerH / 2 + 4, bannerW, bannerH, 12);
      barge.bannerBg.fillStyle(family ? family.accentColor : 2450411, 1);
      barge.bannerBg.fillRoundedRect(-bannerW / 2, bannerY - bannerH / 2, bannerW, bannerH, 12);
      barge.bannerBg.lineStyle(3, 16777215, 0.95);
      barge.bannerBg.strokeRoundedRect(-bannerW / 2, bannerY - bannerH / 2, bannerW, bannerH, 12);
      const fontSize = L.isCompact ? 22 : 28;
      barge.bannerText.setText(barge.familyId).setFontSize(fontSize).setPosition(-18, bannerY);
      const filledCount = barge.slots.filter((sl) => sl.crate !== null).length;
      barge.countText.setText(`${filledCount}/3`).setFontSize(L.isCompact ? 13 : 15).setPosition(bannerW / 2 - 22, bannerY);
      barge.container.setPosition(barge.x, barge.y);
    }
    layoutCrateVisuals(crate) {
      const size = this.layout.crateSize;
      crate.bgSprite.setScale(size / 256);
      const iconSize = size * 0.42;
      crate.iconSprite.setDisplaySize(iconSize, iconSize);
      crate.iconSprite.setPosition(0, -size * 0.14);
      const fontPx = Math.round(import_phaser.default.Math.Clamp(size * 0.2, 13, 20));
      crate.wordText.setFontSize(fontPx);
      crate.wordText.setPosition(0, size * 0.24);
      if (crate.goldGlow) {
        crate.goldGlow.setRadius(size * 0.56);
      }
    }
    layoutHud() {
      const L = this.layout;
      const cy = Math.round(L.hudHeight * 0.52);
      const pillH = L.isCompact ? 34 : 40;
      const leftSafe = L.w < 920 ? 54 : 18;
      const scoreW = L.isCompact ? 118 : 146;
      const scoreX = leftSafe + scoreW / 2;
      this.drawHudPill(this.scorePillGfx, scoreX, cy, scoreW, pillH, 1059395, 3718648);
      this.scoreText.setFontSize(L.isCompact ? 16 : 20).setPosition(scoreX, cy);
      const streakW = L.isCompact ? 108 : 132;
      const streakX = scoreX + scoreW / 2 + 10 + streakW / 2;
      this.drawHudPill(this.streakPillGfx, streakX, cy, streakW, pillH, 1059395, 16436245);
      this.streakText.setFontSize(L.isCompact ? 15 : 19).setPosition(streakX, cy);
      const muteW = 82;
      const muteH = Math.max(44, pillH);
      const muteX = L.w - 14 - muteW / 2;
      this.muteBtnContainer.setPosition(muteX, cy);
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(1059395, 0.9);
      this.muteBtnBg.fillRoundedRect(-muteW / 2, -muteH / 2, muteW, muteH, 12);
      this.muteBtnBg.lineStyle(2.5, 8246268, 0.9);
      this.muteBtnBg.strokeRoundedRect(-muteW / 2, -muteH / 2, muteW, muteH, 12);
      const rightLimit = muteX - muteW / 2 - 12;
      const leftLimit = streakX + streakW / 2 + 12;
      const availW = rightLimit - leftLimit;
      const waveW = Math.round(import_phaser.default.Math.Clamp(availW, 140, 260));
      const waveX = Math.round((leftLimit + rightLimit) / 2);
      this.drawHudPill(this.wavePillGfx, waveX, cy, waveW, pillH, 1059395, 6220500);
      this.waveText.setFontSize(L.isCompact ? 13 : 16).setPosition(waveX, cy);
      this.toastText.setFontSize(L.isCompact ? 15 : 18);
      this.toastContainer.setPosition(
        L.w * 0.5,
        L.isCompact ? L.dockTop - 16 : L.hudHeight + 28
      );
    }
    drawHudPill(gfx, cx, cy, w, h, fill, stroke) {
      gfx.clear();
      gfx.fillStyle(fill, 0.88);
      gfx.fillRoundedRect(cx - w / 2, cy - h / 2, w, h, 14);
      gfx.lineStyle(2.5, stroke, 0.9);
      gfx.strokeRoundedRect(cx - w / 2, cy - h / 2, w, h, 14);
    }
    layoutTitleOverlay() {
      const L = this.layout;
      this.titleBackdrop.setPosition(0, 0).setSize(L.w, L.h);
      const cardW = Math.round(import_phaser.default.Math.Clamp(L.w * 0.78, 300, 660));
      const cardH = Math.round(import_phaser.default.Math.Clamp(L.h * 0.68, 250, 360));
      const cx = L.w * 0.5;
      const cy = L.h * 0.5;
      this.titleCardGfx.clear();
      this.titleCardGfx.fillStyle(597296, 0.5);
      this.titleCardGfx.fillRoundedRect(cx - cardW / 2 + 6, cy - cardH / 2 + 8, cardW, cardH, 26);
      this.titleCardGfx.fillStyle(1259608, 0.95);
      this.titleCardGfx.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 26);
      this.titleCardGfx.lineStyle(4, 16638023, 1);
      this.titleCardGfx.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 26);
      const headingSize = L.isCompact ? 30 : 44;
      this.titleHeading.setFontSize(headingSize).setPosition(cx, cy - cardH * 0.31);
      this.titleSub.setFontSize(L.isCompact ? 15 : 19).setWordWrapWidth(cardW - 44).setPosition(cx, cy - cardH * 0.13);
      this.titleSteps.setFontSize(L.isCompact ? 13 : 15).setWordWrapWidth(cardW - 44).setPosition(cx, cy + cardH * 0.02);
      this.titleControls.setFontSize(L.isCompact ? 12 : 14).setWordWrapWidth(cardW - 44).setPosition(cx, cy + cardH * 0.16);
      const btnW = L.isCompact ? 176 : 210;
      const btnH = L.isCompact ? 50 : 58;
      const btnY = cy + cardH * 0.34;
      this.playBtnContainer.setPosition(cx, btnY).setSize(btnW, btnH);
      this.playBtnBg.clear();
      this.playBtnBg.fillStyle(13273604, 1);
      this.playBtnBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 5, btnW, btnH, 16);
      this.playBtnBg.fillStyle(16436245, 1);
      this.playBtnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
      this.playBtnBg.lineStyle(3, 16777215, 0.95);
      this.playBtnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
      this.playBtnLabel.setFontSize(L.isCompact ? 26 : 30);
    }
    refreshHudText() {
      this.scoreText.setText(`SCORE ${this.score}`);
      this.streakText.setText(this.streak >= 2 ? `STREAK ${this.streak}x` : `STREAK ${this.streak}`);
      this.waveText.setText(
        `SHIFT ${this.wave}  \u2022  ${this.waveBargesCleared}/${this.waveDef.bargesToClear} BARGES`
      );
      this.muteBtnText.setText(this.audio?.isMuted() ? "MUTED" : "SFX ON");
    }
    showToast(message, bgColor, duration = 2) {
      this.toastText.setText(message);
      const padX = 24;
      const padY = 10;
      const tw = Math.max(180, this.toastText.width + padX * 2);
      const th = this.toastText.height + padY * 2;
      this.toastBg.clear();
      this.toastBg.fillStyle(bgColor, 0.94);
      this.toastBg.fillRoundedRect(-tw / 2, -th / 2, tw, th, 14);
      this.toastBg.lineStyle(2.5, 16777215, 0.9);
      this.toastBg.strokeRoundedRect(-tw / 2, -th / 2, tw, th, 14);
      this.toastContainer.setVisible(true).setAlpha(1);
      this.toastTimer = duration;
    }
    spawnFloatingText(x, y, text, color) {
      const label = this.add.text(x, y, text, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: this.layout.isCompact ? "22px" : "28px",
        color,
        stroke: "#10253a",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5).setDepth(120);
      this.tweens.add({
        targets: label,
        y: y - 54,
        alpha: 0,
        scale: 1.15,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => label.destroy()
      });
    }
    spawnCelebrationBurst(x, y, count, palette) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + import_phaser.default.Math.FloatBetween(-0.2, 0.2);
        const speed = import_phaser.default.Math.FloatBetween(55, 165);
        const color = palette[i % palette.length];
        const p = this.add.circle(x, y, import_phaser.default.Math.Between(4, 8), color).setDepth(115);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(angle) * speed,
          y: y + Math.sin(angle) * speed,
          alpha: 0,
          scale: 0.2,
          duration: import_phaser.default.Math.Between(500, 850),
          ease: "Quad.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    pickNextWordItem() {
      const activeFamilies = this.barges.filter((b) => b.state === "docked").map((b) => b.familyId);
      const poolIds = activeFamilies.length > 0 ? activeFamilies : this.waveDef.families;
      const wantDecoy = Math.random() < this.waveDef.decoyChance;
      if (wantDecoy) {
        const decoyPool = [];
        for (const fid of poolIds) {
          const fam2 = WORD_FAMILIES[fid];
          if (fam2) decoyPool.push(...fam2.decoys);
        }
        if (decoyPool.length > 0) {
          const chosen = import_phaser.default.Utils.Array.GetRandom(decoyPool);
          return { wordItem: chosen, isGold: false };
        }
      }
      const openBarges = this.barges.filter(
        (b) => b.state === "docked" && b.slots.some((s) => s.crate === null)
      );
      const chosenFamilyId = openBarges.length > 0 ? import_phaser.default.Utils.Array.GetRandom(openBarges).familyId : import_phaser.default.Utils.Array.GetRandom(poolIds);
      const fam = WORD_FAMILIES[chosenFamilyId] || WORD_FAMILIES["-ight"];
      const wordItem = import_phaser.default.Utils.Array.GetRandom(fam.words);
      const isGold = Math.random() < this.waveDef.goldChance;
      return { wordItem, isGold };
    }
    spawnCrateAt(x, allowGold = true) {
      const minSpacing = this.layout.crateSize * 1.25;
      for (const c of this.crates) {
        if (c.state === "conveyor" && Math.abs(c.x - x) < minSpacing) {
          return;
        }
      }
      const picked = this.pickNextWordItem();
      const isGold = allowGold && picked.isGold;
      const iconTexKey = ensureCrateIconTexture(this, picked.wordItem.icon);
      const container = this.add.container(x, this.layout.conveyorY).setDepth(26);
      const bgSprite = this.add.image(0, 0, isGold ? "crate_gold" : "crate_wood").setOrigin(0.5, 0.5);
      const iconSprite = this.add.image(0, 0, iconTexKey).setOrigin(0.5, 0.5);
      const wordText = this.add.text(0, 0, picked.wordItem.word, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "18px",
        color: "#172536",
        backgroundColor: "#fffbeb",
        padding: { left: 6, right: 6, top: 2, bottom: 2 }
      }).setOrigin(0.5, 0.5);
      let goldGlow;
      if (isGold) {
        goldGlow = this.add.circle(0, 0, this.layout.crateSize * 0.56, 16638023, 0.22);
        container.add(goldGlow);
      }
      container.add([bgSprite, iconSprite, wordText]);
      const crate = {
        id: this.nextCrateId++,
        wordItem: picked.wordItem,
        isGold,
        state: "conveyor",
        x,
        y: this.layout.conveyorY,
        vx: 0,
        vy: 0,
        returnStartX: x,
        returnStartY: this.layout.conveyorY,
        returnTargetX: x,
        returnTargetY: this.layout.conveyorY,
        returnProgress: 0,
        container,
        bgSprite,
        iconSprite,
        wordText,
        goldGlow
      };
      this.layoutCrateVisuals(crate);
      this.crates.push(crate);
    }
    setCraneTarget(x, y) {
      this.targetX = import_phaser.default.Math.Clamp(x, 36, this.layout.w - 36);
      this.targetY = import_phaser.default.Math.Clamp(y, this.layout.hudHeight + 24, this.layout.h - 20);
    }
    findNearestGrabbableCrate(x, y, radius) {
      let best = null;
      let bestDist = radius;
      for (const c of this.crates) {
        if (c.state !== "conveyor") continue;
        const d = import_phaser.default.Math.Distance.Between(x, y, c.x, c.y);
        if (d <= bestDist) {
          bestDist = d;
          best = c;
        }
      }
      return best;
    }
    findBargeAt(x, y, pad = 16) {
      const halfW = this.layout.bargeW * 0.5 + pad;
      const halfH = this.layout.bargeH * 0.5 + pad;
      for (const b of this.barges) {
        if (b.state !== "docked") continue;
        if (Math.abs(x - b.x) <= halfW && Math.abs(y - b.y) <= halfH) {
          return b;
        }
      }
      return null;
    }
    handleGrabOrDropAction() {
      this.audio.unlockAndStartBgm();
      if (!this.heldCrate) {
        const hookX = this.craneX + this.swayX;
        const hookY = this.craneY + this.swayY;
        const crate = this.findNearestGrabbableCrate(hookX, hookY, this.layout.crateSize * 1.05);
        if (crate) {
          this.grabCrate(crate);
        }
      } else {
        const hookX = this.craneX + this.swayX;
        const hookY = this.craneY + this.swayY;
        const barge = this.findBargeAt(hookX, hookY, 28);
        if (barge) {
          this.dropHeldCrateOnBarge(barge);
        } else {
          this.returnHeldCrateToConveyor();
        }
      }
    }
    grabCrate(crate) {
      crate.state = "held";
      crate.container.setDepth(50);
      this.heldCrate = crate;
      this.audio.playSfx("grab");
      this.audio.vibrate(14);
      this.tweens.add({
        targets: crate.container,
        scale: 1.08,
        duration: 110,
        ease: "Back.easeOut"
      });
    }
    returnHeldCrateToConveyor() {
      if (!this.heldCrate) return;
      const crate = this.heldCrate;
      this.heldCrate = null;
      crate.state = "returning";
      crate.container.setDepth(28);
      crate.returnStartX = crate.x;
      crate.returnStartY = crate.y;
      crate.returnTargetX = import_phaser.default.Math.Clamp(crate.x, 70, this.layout.w - 90);
      crate.returnTargetY = this.layout.conveyorY;
      crate.returnProgress = 0;
      this.audio.playSfx("drop");
    }
    dropHeldCrateOnBarge(barge) {
      if (!this.heldCrate) return;
      const crate = this.heldCrate;
      const openSlot = barge.slots.find((s) => s.crate === null);
      if (!openSlot) {
        this.returnHeldCrateToConveyor();
        return;
      }
      const isMatch = crate.wordItem.familyId === barge.familyId;
      if (isMatch) {
        this.heldCrate = null;
        crate.state = "slotted";
        openSlot.crate = crate;
        this.cratesSorted += 1;
        this.streak += 1;
        if (this.streak > this.bestStreak) this.bestStreak = this.streak;
        const mult = Math.min(4, 1 + Math.floor((this.streak - 1) / 3));
        const basePts = crate.isGold ? 200 : 100;
        const earned = basePts * mult;
        this.score += earned;
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          void saveState(SAVE_KEY, { bestScore: this.bestScore });
        }
        barge.slottedContainer.add(crate.container);
        crate.container.setPosition(openSlot.localX, openSlot.localY);
        crate.container.setScale(0.6);
        this.tweens.add({
          targets: crate.container,
          scale: 0.82,
          duration: 180,
          ease: "Back.easeOut"
        });
        this.audio.playSfx(crate.isGold ? "gold" : "match", 1 + Math.min(0.24, this.streak * 0.03));
        this.audio.vibrate(20);
        const worldX = barge.x + openSlot.localX;
        const worldY = barge.y + openSlot.localY;
        this.spawnCelebrationBurst(
          worldX,
          worldY,
          crate.isGold ? 16 : 10,
          crate.isGold ? [16638023, 16096779, 16777215] : [4906624, 3718648, 16638023]
        );
        this.spawnFloatingText(
          worldX,
          worldY - 18,
          crate.isGold ? `+${earned} GOLD!` : `+${earned}`,
          crate.isGold ? "#fde047" : "#86efac"
        );
        this.layoutBargeVisuals(barge);
        this.refreshHudText();
        if (barge.slots.every((s) => s.crate !== null)) {
          this.triggerBargeClear(barge);
        }
      } else {
        this.foghorns += 1;
        this.streak = 0;
        this.refreshHudText();
        this.audio.playSfx("foghorn");
        this.audio.vibrate(45);
        barge.flashTimer = 0.45;
        barge.hullSprite.setTint(16729156).setTintMode(import_phaser.default.TintModes.FILL);
        this.cameras.main.shake(180, 5e-3);
        const note = crate.wordItem.decoyNote || `"${crate.wordItem.word}" doesn't rhyme with ${barge.familyId}!`;
        this.showToast(`HONK! ${note}`, 14427686, 2.5);
        this.spawnFloatingText(barge.x, barge.y - 26, "HONK!", "#fca5a5");
        this.returnHeldCrateToConveyor();
      }
    }
    triggerBargeClear(barge) {
      barge.state = "sailing_out";
      this.bargesCleared += 1;
      this.waveBargesCleared += 1;
      const bonus = 500;
      this.score += bonus;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        void saveState(SAVE_KEY, { bestScore: this.bestScore });
      }
      this.refreshHudText();
      this.audio.playSfx("bargeClear");
      this.spawnCelebrationBurst(barge.x, barge.y, 24, [16638023, 3718648, 4906624, 16020150, 16777215]);
      this.spawnFloatingText(barge.x, barge.y - 34, `+${bonus} BARGE CLEAR!`, "#fde047");
      let advancedWave = false;
      if (this.waveBargesCleared >= this.waveDef.bargesToClear) {
        this.wave += 1;
        this.waveBargesCleared = 0;
        this.waveDef = getWaveDefinition(this.wave);
        advancedWave = true;
        this.showToast(`SHIFT ${this.wave}: ${this.waveDef.title}! New word families!`, 366185, 3);
        this.refreshHudText();
      }
      this.tweens.add({
        targets: barge,
        y: -this.layout.bargeH,
        duration: 950,
        ease: "Cubic.easeIn",
        onComplete: () => {
          for (const s of barge.slots) {
            if (s.crate) {
              const idx = this.crates.indexOf(s.crate);
              if (idx >= 0) this.crates.splice(idx, 1);
              s.crate.container.destroy();
              s.crate = null;
            }
          }
          barge.familyId = this.waveDef.families[barge.berth];
          barge.state = "sailing_in";
          barge.y = -this.layout.bargeH * 0.9;
          this.layoutBargeVisuals(barge);
          this.tweens.add({
            targets: barge,
            y: barge.baseY,
            duration: 850,
            ease: "Back.easeOut",
            onComplete: () => {
              barge.state = "docked";
              barge.y = barge.baseY;
            }
          });
        }
      });
      if (advancedWave) {
        for (const other of this.barges) {
          if (other !== barge && other.state === "docked" && other.slots.every((s) => s.crate === null)) {
            other.familyId = this.waveDef.families[other.berth];
            this.layoutBargeVisuals(other);
          }
        }
      }
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    sim(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const dt = Math.min(step, remaining);
        this.stepSimulation(dt);
        remaining -= dt;
      }
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      const L = this.layout;
      this.waterTile.tilePositionX += 14 * dt;
      this.waterTile.tilePositionY += Math.sin(this.elapsed * 0.7) * 4 * dt;
      this.drawWaveHighlights();
      const beltSpeed = this.screen === "playing" ? this.waveDef.conveyorSpeed : 32;
      this.conveyorScroll = (this.conveyorScroll + beltSpeed * dt) % 36;
      this.drawConveyorBelt();
      for (const barge of this.barges) {
        if (barge.flashTimer > 0) {
          barge.flashTimer -= dt;
          if (barge.flashTimer <= 0) {
            barge.hullSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
          }
        }
        const bobY = barge.state === "docked" ? Math.sin(this.elapsed * 2.1 + barge.bobPhase) * 4.5 : 0;
        const bobRot = Math.sin(this.elapsed * 1.5 + barge.bobPhase) * 0.014;
        barge.container.setPosition(barge.x, barge.y + bobY);
        barge.container.setRotation(bobRot);
        barge.wakeGfx.clear();
        if (barge.state !== "docked") {
          barge.wakeGfx.lineStyle(3, 14743551, 0.75);
          barge.wakeGfx.strokeEllipse(0, L.bargeH * 0.42, L.bargeW * 0.6, 18);
        }
      }
      if (this.screen === "playing") {
        this.spawnTimer -= dt;
        const conveyorCount = this.crates.filter((c) => c.state === "conveyor").length;
        if (this.spawnTimer <= 0 && conveyorCount < 6) {
          this.spawnCrateAt(-L.crateSize * 0.6, true);
          this.spawnTimer = this.waveDef.spawnInterval;
        }
      }
      for (let i = this.crates.length - 1; i >= 0; i--) {
        const c = this.crates[i];
        if (c.state === "conveyor") {
          c.x += beltSpeed * dt;
          c.y = L.conveyorY + Math.sin(this.elapsed * 6 + c.id) * 1.2;
          c.container.setPosition(c.x, c.y);
          c.container.setScale(1);
          if (c.x > L.w + L.crateSize * 0.75) {
            c.container.destroy();
            this.crates.splice(i, 1);
          }
        } else if (c.state === "returning") {
          c.returnProgress = Math.min(1, c.returnProgress + dt * 2.6);
          const t = c.returnProgress;
          const arc = Math.sin(t * Math.PI) * -42;
          c.x = import_phaser.default.Math.Linear(c.returnStartX, c.returnTargetX, t);
          c.y = import_phaser.default.Math.Linear(c.returnStartY, c.returnTargetY, t) + arc;
          c.container.setPosition(c.x, c.y);
          c.container.setScale(import_phaser.default.Math.Linear(1.06, 1, t));
          if (c.returnProgress >= 1) {
            c.state = "conveyor";
            c.y = L.conveyorY;
            c.container.setDepth(26);
          }
        }
        if (c.goldGlow) {
          c.goldGlow.setAlpha(0.18 + Math.sin(this.elapsed * 6 + c.id) * 0.12);
        }
      }
      if (this.screen === "playing") {
        this.handleKeyboardAndGamepad(dt);
      }
      this.prevCraneX = this.craneX;
      this.prevCraneY = this.craneY;
      const followRate = 1 - Math.exp(-14 * dt);
      this.craneX = import_phaser.default.Math.Linear(this.craneX, this.targetX, followRate);
      this.craneY = import_phaser.default.Math.Linear(this.craneY, this.targetY, followRate);
      const vx = dt > 0 ? (this.craneX - this.prevCraneX) / dt : 0;
      const vy = dt > 0 ? (this.craneY - this.prevCraneY) / dt : 0;
      const springK = 52;
      const damping = 9.5;
      const desiredSwayX = import_phaser.default.Math.Clamp(-vx * 0.032, -24, 24);
      const desiredSwayY = import_phaser.default.Math.Clamp(-vy * 0.028, -20, 20);
      this.swayVelX += ((desiredSwayX - this.swayX) * springK - this.swayVelX * damping) * dt;
      this.swayVelY += ((desiredSwayY - this.swayY) * springK - this.swayVelY * damping) * dt;
      this.swayX += this.swayVelX * dt;
      this.swayY += this.swayVelY * dt;
      const targetHoist = this.heldCrate ? 1 : 0;
      this.hoistHeight = import_phaser.default.Math.Linear(this.hoistHeight, targetHoist, 1 - Math.exp(-12 * dt));
      const hookX = this.craneX + this.swayX;
      const hookY = this.craneY + this.swayY;
      if (this.heldCrate) {
        this.heldCrate.x = hookX;
        this.heldCrate.y = hookY + 6;
        this.heldCrate.container.setPosition(this.heldCrate.x, this.heldCrate.y);
        this.heldCrate.container.setRotation(import_phaser.default.Math.Clamp(this.swayX * 8e-3, -0.18, 0.18));
      }
      this.drawSnapHighlights(hookX, hookY);
      this.drawCraneVisuals();
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0.35 && this.toastTimer > 0) {
          this.toastContainer.setAlpha(this.toastTimer / 0.35);
        } else if (this.toastTimer <= 0) {
          this.toastContainer.setVisible(false);
        }
      }
    }
    handleKeyboardAndGamepad(dt) {
      let dx = 0;
      let dy = 0;
      if (this.cursors?.left.isDown || this.keyA?.isDown) dx -= 1;
      if (this.cursors?.right.isDown || this.keyD?.isDown) dx += 1;
      if (this.cursors?.up.isDown || this.keyW?.isDown) dy -= 1;
      if (this.cursors?.down.isDown || this.keyS?.isDown) dy += 1;
      const pads = typeof navigator !== "undefined" && navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        if (Math.abs(pad.axes[0]) > 0.2) dx += pad.axes[0];
        if (Math.abs(pad.axes[1]) > 0.2) dy += pad.axes[1];
        const aPressed = Boolean(pad.buttons[0]?.pressed);
        if (aPressed && !this.gamepadActionPrev) {
          this.handleGrabOrDropAction();
        }
        this.gamepadActionPrev = aPressed;
      }
      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy);
        if (len > 1) {
          dx /= len;
          dy /= len;
        }
        const speed = Math.max(420, this.layout.w * 0.48);
        this.setCraneTarget(this.targetX + dx * speed * dt, this.targetY + dy * speed * dt);
      }
    }
    drawWaveHighlights() {
      const L = this.layout;
      this.waveHighlightGfx.clear();
      this.waveHighlightGfx.lineStyle(2.5, 16777215, 0.26);
      const rows = 4;
      for (let r = 0; r < rows; r++) {
        const y = L.hudHeight + 22 + (L.dockTop - L.hudHeight - 40) * r / rows;
        for (let c = 0; c < 5; c++) {
          const x = (c * L.w * 0.22 + this.elapsed * (16 + r * 3) + r * 70) % (L.w + 80) - 40;
          const bob = Math.sin(this.elapsed * 2.2 + c + r) * 3;
          this.waveHighlightGfx.beginPath();
          this.waveHighlightGfx.moveTo(x - 16, y + bob);
          this.waveHighlightGfx.lineTo(x, y - 3 + bob);
          this.waveHighlightGfx.lineTo(x + 16, y + bob);
          this.waveHighlightGfx.strokePath();
        }
      }
    }
    drawConveyorBelt() {
      const L = this.layout;
      const topY = L.conveyorY - L.conveyorH / 2;
      this.conveyorGfx.clear();
      this.conveyorGfx.fillStyle(2824461, 0.4);
      this.conveyorGfx.fillRoundedRect(12, topY + 6, L.w - 24, L.conveyorH, 10);
      this.conveyorGfx.fillStyle(3359061, 1);
      this.conveyorGfx.fillRect(0, topY, L.w, L.conveyorH);
      this.conveyorGfx.lineStyle(3, 4674921, 0.9);
      for (let sx = -36 + this.conveyorScroll; sx < L.w + 36; sx += 36) {
        this.conveyorGfx.lineBetween(sx, topY + 5, sx, topY + L.conveyorH - 5);
      }
      this.conveyorGfx.lineStyle(3, 9741240, 0.35);
      for (let cx = -36 + this.conveyorScroll * 2; cx < L.w + 36; cx += 90) {
        this.conveyorGfx.beginPath();
        this.conveyorGfx.moveTo(cx - 7, L.conveyorY - 9);
        this.conveyorGfx.lineTo(cx + 5, L.conveyorY);
        this.conveyorGfx.lineTo(cx - 7, L.conveyorY + 9);
        this.conveyorGfx.strokePath();
      }
      this.conveyorGfx.fillStyle(16096779, 1);
      this.conveyorGfx.fillRect(0, topY - 5, L.w, 6);
      this.conveyorGfx.fillRect(0, topY + L.conveyorH - 1, L.w, 6);
      this.conveyorGfx.lineStyle(2, 1976635, 0.9);
      this.conveyorGfx.lineBetween(0, topY - 5, L.w, topY - 5);
      this.conveyorGfx.lineBetween(0, topY + L.conveyorH + 5, L.w, topY + L.conveyorH + 5);
    }
    drawSnapHighlights(hookX, hookY) {
      this.snapRingGfx.clear();
      if (this.screen !== "playing") return;
      const pulse = 0.72 + Math.sin(this.elapsed * 8) * 0.25;
      if (!this.heldCrate) {
        const targetCrate = this.findNearestGrabbableCrate(hookX, hookY, this.layout.crateSize * 1.05);
        if (targetCrate) {
          this.snapRingGfx.lineStyle(4, 3718648, pulse);
          this.snapRingGfx.strokeRoundedRect(
            targetCrate.x - this.layout.crateSize * 0.56,
            targetCrate.y - this.layout.crateSize * 0.56,
            this.layout.crateSize * 1.12,
            this.layout.crateSize * 1.12,
            12
          );
        }
      } else {
        const barge = this.findBargeAt(hookX, hookY, 28);
        if (barge) {
          const openSlot = barge.slots.find((s) => s.crate === null);
          if (openSlot) {
            const sx = barge.x + openSlot.localX;
            const sy = barge.y + openSlot.localY;
            const slotSize = this.layout.crateSize * 0.9;
            this.snapRingGfx.lineStyle(4, 16638023, pulse);
            this.snapRingGfx.strokeRoundedRect(
              sx - slotSize / 2,
              sy - slotSize / 2,
              slotSize,
              slotSize,
              10
            );
          }
        }
      }
    }
    drawCraneVisuals() {
      const L = this.layout;
      const hookX = this.craneX + this.swayX;
      const hookY = this.craneY + this.swayY;
      const shadowOffsetY = 14 + this.hoistHeight * 16;
      const shadowRadius = (this.heldCrate ? L.crateSize * 0.48 : L.magnetSize * 0.44) * (1 - this.hoistHeight * 0.14);
      this.craneShadowGfx.clear();
      this.craneShadowGfx.fillStyle(399657, 0.34);
      this.craneShadowGfx.fillEllipse(hookX + 5, hookY + shadowOffsetY, shadowRadius * 2.1, shadowRadius * 1.4);
      const baseRailY = L.h - 6;
      this.craneArmGfx.clear();
      this.craneArmGfx.lineStyle(14, 988970, 0.22);
      this.craneArmGfx.lineBetween(this.craneX + 8, baseRailY, this.craneX + 8, this.craneY + 8);
      this.craneArmGfx.lineStyle(12, 15381256, 0.95);
      this.craneArmGfx.lineBetween(this.craneX, baseRailY, this.craneX, this.craneY);
      this.craneArmGfx.lineStyle(3, 1976635, 0.85);
      this.craneArmGfx.lineBetween(this.craneX - 6, baseRailY, this.craneX - 6, this.craneY);
      this.craneArmGfx.lineBetween(this.craneX + 6, baseRailY, this.craneX + 6, this.craneY);
      this.craneArmGfx.lineStyle(4, 3359061, 1);
      this.craneArmGfx.lineBetween(this.craneX, this.craneY, hookX, hookY);
      this.craneTrolleyGfx.clear();
      this.craneTrolleyGfx.fillStyle(3359061, 1);
      this.craneTrolleyGfx.fillRoundedRect(this.craneX - 16, this.craneY - 12, 32, 24, 6);
      this.craneTrolleyGfx.lineStyle(2.5, 16436245, 1);
      this.craneTrolleyGfx.strokeRoundedRect(this.craneX - 16, this.craneY - 12, 32, 24, 6);
      this.magnetSprite.setPosition(hookX, hookY - this.hoistHeight * 6);
      this.magnetSprite.setRotation(import_phaser.default.Math.Clamp(this.swayX * 0.012, -0.22, 0.22));
      this.magnetSprite.setScale(L.magnetSize / 256 * (1 + this.hoistHeight * 0.08));
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        bestScore: this.bestScore,
        streak: this.streak,
        bestStreak: this.bestStreak,
        wave: this.wave,
        bargesCleared: this.bargesCleared,
        waveBargesCleared: this.waveBargesCleared,
        waveBargesTarget: this.waveDef.bargesToClear,
        cratesSorted: this.cratesSorted,
        foghorns: this.foghorns,
        muted: this.audio ? this.audio.isMuted() : false,
        lives: 3,
        player: {
          x: Math.round(this.craneX),
          y: Math.round(this.craneY),
          holdingWord: this.heldCrate ? this.heldCrate.wordItem.word : null,
          holdingFamily: this.heldCrate ? this.heldCrate.wordItem.familyId : null
        },
        activeBarges: this.barges.map((b) => ({
          berth: b.berth,
          familyId: b.familyId,
          filled: b.slots.filter((s) => s.crate !== null).length,
          capacity: b.slots.length,
          state: b.state
        })),
        activeCrates: this.crates.filter((c) => c.state === "conveyor").length
      };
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
    if (typeof document !== "undefined" && document.fonts) {
      try {
        await Promise.all([
          document.fonts.load('400 32px "Lilita One"'),
          document.fonts.load('400 18px "Varela Round"')
        ]);
        await document.fonts.ready;
      } catch {
      }
    }
    const harborScene = new HarborScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#1c8fb8",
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
        postBoot: (g) => {
          enableTileSpriteHardwareRepeat(g);
          g.canvas?.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      },
      scene: [harborScene]
    });
    const handle = {
      get state() {
        return harborScene.getStateSnapshot();
      },
      sim(seconds) {
        harborScene.sim(seconds);
      },
      pause() {
        harborScene.setPaused(true);
      },
      resume() {
        harborScene.setPaused(false);
      },
      startGame() {
        harborScene.startGame();
      },
      restartGame() {
        harborScene.restartGame();
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVhEcWpiRy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvSGFyYm9yU2NlbmUudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvZGF0YS93b3JkRmFtaWxpZXMudHMiLCAiLi4vc3JjL2dyYXBoaWNzL2ljb25SZW5kZXJlci50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL2F1ZGlvU3lzdGVtLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEhhcmJvclNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvSGFyYm9yU2NlbmUnO1xuaW1wb3J0IHR5cGUgeyBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIHVua25vd24gYXMgeyByZW5kZXJOb2Rlcz86IHsgZ2V0Tm9kZT86IChuYW1lOiBzdHJpbmcpID0+IGFueSB9IH0pXG4gICAgPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAodHlwZW9mIGRvY3VtZW50ICE9PSAndW5kZWZpbmVkJyAmJiBkb2N1bWVudC5mb250cykge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLmxvYWQoJzQwMCAzMnB4IFwiTGlsaXRhIE9uZVwiJyksXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLmxvYWQoJzQwMCAxOHB4IFwiVmFyZWxhIFJvdW5kXCInKSxcbiAgICAgIF0pO1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udCByZWFkaW5lc3MgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGhhcmJvclNjZW5lID0gbmV3IEhhcmJvclNjZW5lKCk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxYzhmYjgnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IChnOiBQaGFzZXIuR2FtZSkgPT4ge1xuICAgICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZyk7XG4gICAgICAgIGcuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIH0pO1xuICAgICAgfSxcbiAgICB9LFxuICAgIHNjZW5lOiBbaGFyYm9yU2NlbmVdLFxuICB9KTtcblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGhhcmJvclNjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGhhcmJvclNjZW5lLnNpbShzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgaGFyYm9yU2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgaGFyYm9yU2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIGhhcmJvclNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgcmVzdGFydEdhbWUoKSB7XG4gICAgICBoYXJib3JTY2VuZS5yZXN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBXT1JEX0ZBTUlMSUVTLFxuICBnZXRXYXZlRGVmaW5pdGlvbixcbn0gZnJvbSAnLi4vZGF0YS93b3JkRmFtaWxpZXMnO1xuaW1wb3J0IHsgZW5zdXJlQ3JhdGVJY29uVGV4dHVyZSB9IGZyb20gJy4uL2dyYXBoaWNzL2ljb25SZW5kZXJlcic7XG5pbXBvcnQgeyBIYXJib3JBdWRpbyB9IGZyb20gJy4uL3N5c3RlbXMvYXVkaW9TeXN0ZW0nO1xuaW1wb3J0IHR5cGUge1xuICBCYXJnZUNvbG9yS2V5LFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgV2F2ZURlZmluaXRpb24sXG4gIFdvcmRJdGVtLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBDcmF0ZUVudGl0eSB7XG4gIGlkOiBudW1iZXI7XG4gIHdvcmRJdGVtOiBXb3JkSXRlbTtcbiAgaXNHb2xkOiBib29sZWFuO1xuICBzdGF0ZTogJ2NvbnZleW9yJyB8ICdoZWxkJyB8ICdyZXR1cm5pbmcnIHwgJ3Nsb3R0ZWQnO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcmV0dXJuU3RhcnRYOiBudW1iZXI7XG4gIHJldHVyblN0YXJ0WTogbnVtYmVyO1xuICByZXR1cm5UYXJnZXRYOiBudW1iZXI7XG4gIHJldHVyblRhcmdldFk6IG51bWJlcjtcbiAgcmV0dXJuUHJvZ3Jlc3M6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZ1Nwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBpY29uU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHdvcmRUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgZ29sZEdsb3c/OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xufVxuXG5pbnRlcmZhY2UgQmFyZ2VTbG90IHtcbiAgY3JhdGU6IENyYXRlRW50aXR5IHwgbnVsbDtcbiAgbG9jYWxYOiBudW1iZXI7XG4gIGxvY2FsWTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQmFyZ2VFbnRpdHkge1xuICBiZXJ0aDogbnVtYmVyO1xuICBjb2xvcktleTogQmFyZ2VDb2xvcktleTtcbiAgZmFtaWx5SWQ6IHN0cmluZztcbiAgc3RhdGU6ICdkb2NrZWQnIHwgJ3NhaWxpbmdfb3V0JyB8ICdzYWlsaW5nX2luJztcbiAgYmFzZVg6IG51bWJlcjtcbiAgYmFzZVk6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGJvYlBoYXNlOiBudW1iZXI7XG4gIGZsYXNoVGltZXI6IG51bWJlcjtcbiAgc2xvdHM6IEJhcmdlU2xvdFtdO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNoYWRvd0dmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB3YWtlR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGh1bGxTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgc2xvdHNHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgYmFubmVyQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgYmFubmVyVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGNvdW50VGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHNsb3R0ZWRDb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG59XG5cbmludGVyZmFjZSBMYXlvdXRNZXRyaWNzIHtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGh1ZEhlaWdodDogbnVtYmVyO1xuICBkb2NrVG9wOiBudW1iZXI7XG4gIGNvbnZleW9yWTogbnVtYmVyO1xuICBjb252ZXlvckg6IG51bWJlcjtcbiAgYmFyZ2VZOiBudW1iZXI7XG4gIGJhcmdlVzogbnVtYmVyO1xuICBiYXJnZUg6IG51bWJlcjtcbiAgYmFyZ2VTY2FsZTogbnVtYmVyO1xuICBiZXJ0aFg6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXTtcbiAgY3JhdGVTaXplOiBudW1iZXI7XG4gIG1hZ25ldFNpemU6IG51bWJlcjtcbiAgaXNDb21wYWN0OiBib29sZWFuO1xufVxuXG5jb25zdCBCQVJHRV9DT0xPUlM6IFtCYXJnZUNvbG9yS2V5LCBCYXJnZUNvbG9yS2V5LCBCYXJnZUNvbG9yS2V5XSA9IFtcbiAgJ2JhcmdlX3JlZCcsXG4gICdiYXJnZV9ibHVlJyxcbiAgJ2JhcmdlX3RlYWwnLFxuXTtcblxuY29uc3QgU0FWRV9LRVkgPSAnaGFyYm9yX3JoeW1lX2hvaXN0X3YxJztcblxuZXhwb3J0IGNsYXNzIEhhcmJvclNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBhdWRpbyE6IEhhcmJvckF1ZGlvO1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBiZXN0U2NvcmUgPSAwO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgYmVzdFN0cmVhayA9IDA7XG4gIHByaXZhdGUgd2F2ZSA9IDE7XG4gIHByaXZhdGUgd2F2ZURlZjogV2F2ZURlZmluaXRpb24gPSBnZXRXYXZlRGVmaW5pdGlvbigxKTtcbiAgcHJpdmF0ZSBiYXJnZXNDbGVhcmVkID0gMDtcbiAgcHJpdmF0ZSB3YXZlQmFyZ2VzQ2xlYXJlZCA9IDA7XG4gIHByaXZhdGUgY3JhdGVzU29ydGVkID0gMDtcbiAgcHJpdmF0ZSBmb2dob3JucyA9IDA7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgc3Bhd25UaW1lciA9IDA7XG4gIHByaXZhdGUgbmV4dENyYXRlSWQgPSAxO1xuICBwcml2YXRlIGNvbnZleW9yU2Nyb2xsID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcblxuICAvLyBMYXlvdXRcbiAgcHJpdmF0ZSBsYXlvdXQhOiBMYXlvdXRNZXRyaWNzO1xuXG4gIC8vIFdvcmxkIGxheWVyc1xuICBwcml2YXRlIHdhdGVyVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIHdhdmVIaWdobGlnaHRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZG9ja1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBkb2NrRGV0YWlsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNvbnZleW9yR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNuYXBSaW5nR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNyYW5lQXJtR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNyYW5lU2hhZG93R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1hZ25ldFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjcmFuZVRyb2xsZXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gRW50aXRpZXNcbiAgcHJpdmF0ZSBiYXJnZXM6IEJhcmdlRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBjcmF0ZXM6IENyYXRlRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBoZWxkQ3JhdGU6IENyYXRlRW50aXR5IHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gQ3JhbmUga2luZW1hdGljcyAmIHBlbmR1bHVtIHN3YXlcbiAgcHJpdmF0ZSBjcmFuZVggPSA2NDA7XG4gIHByaXZhdGUgY3JhbmVZID0gMzYwO1xuICBwcml2YXRlIHRhcmdldFggPSA2NDA7XG4gIHByaXZhdGUgdGFyZ2V0WSA9IDM2MDtcbiAgcHJpdmF0ZSBwcmV2Q3JhbmVYID0gNjQwO1xuICBwcml2YXRlIHByZXZDcmFuZVkgPSAzNjA7XG4gIHByaXZhdGUgc3dheVggPSAwO1xuICBwcml2YXRlIHN3YXlZID0gMDtcbiAgcHJpdmF0ZSBzd2F5VmVsWCA9IDA7XG4gIHByaXZhdGUgc3dheVZlbFkgPSAwO1xuICBwcml2YXRlIGhvaXN0SGVpZ2h0ID0gMDsgLy8gMCA9IGxvdywgMSA9IGhvaXN0ZWQgaGlnaFxuICBwcml2YXRlIGlzUG9pbnRlckRvd24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBncmFiRG93blggPSAwO1xuICBwcml2YXRlIGdyYWJEb3duWSA9IDA7XG4gIHByaXZhdGUgZ3JhYmJlZFRoaXNQb2ludGVyID0gZmFsc2U7XG4gIHByaXZhdGUgZ2FtZXBhZEFjdGlvblByZXYgPSBmYWxzZTtcblxuICAvLyBJbnB1dCBrZXlzXG4gIHByaXZhdGUgY3Vyc29ycz86IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleVc/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUE/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVM/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUQ/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVNwYWNlPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlFbnRlcj86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5TT86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG5cbiAgLy8gSFVEXG4gIHByaXZhdGUgaHVkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzY29yZVBpbGxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RyZWFrUGlsbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdHJlYWtUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgd2F2ZVBpbGxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2F2ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBGZWVkYmFjayB0b2FzdCAmIHdhdmUgYmFubmVyXG4gIHByaXZhdGUgdG9hc3RDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRvYXN0QmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdG9hc3RUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdG9hc3RUaW1lciA9IDA7XG5cbiAgLy8gVGl0bGUgb3ZlcmxheVxuICBwcml2YXRlIHRpdGxlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0aXRsZUJhY2tkcm9wITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB0aXRsZUNhcmRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGl0bGVIZWFkaW5nITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGl0bGVTdWIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aXRsZVN0ZXBzITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGl0bGVDb250cm9scyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHBsYXlCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHBsYXlCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwbGF5QnRuTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBSZXNpemUgbGlzdGVuZXIgcmVmXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0hhcmJvclNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLndhdmUgPSAxO1xuICAgIHRoaXMud2F2ZURlZiA9IGdldFdhdmVEZWZpbml0aW9uKDEpO1xuICAgIHRoaXMuYmFyZ2VzQ2xlYXJlZCA9IDA7XG4gICAgdGhpcy53YXZlQmFyZ2VzQ2xlYXJlZCA9IDA7XG4gICAgdGhpcy5jcmF0ZXNTb3J0ZWQgPSAwO1xuICAgIHRoaXMuZm9naG9ybnMgPSAwO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5zcGF3blRpbWVyID0gMC40O1xuICAgIHRoaXMubmV4dENyYXRlSWQgPSAxO1xuICAgIHRoaXMuY29udmV5b3JTY3JvbGwgPSAwO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5iYXJnZXMgPSBbXTtcbiAgICB0aGlzLmNyYXRlcyA9IFtdO1xuICAgIHRoaXMuaGVsZENyYXRlID0gbnVsbDtcbiAgICB0aGlzLmlzUG9pbnRlckRvd24gPSBmYWxzZTtcbiAgICB0aGlzLmdyYWJiZWRUaGlzUG9pbnRlciA9IGZhbHNlO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IDA7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hhcmJvcl93YXRlcicsICdhc3NldHMvYmFja2dyb3VuZHMvaGFyYm9yX3dhdGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd29vZGVuX2RvY2snLCAnYXNzZXRzL2JhY2tncm91bmRzL3dvb2Rlbl9kb2NrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFyZ2VfcmVkJywgJ2Fzc2V0cy9zcHJpdGVzL2JhcmdlX3JlZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JhcmdlX2JsdWUnLCAnYXNzZXRzL3Nwcml0ZXMvYmFyZ2VfYmx1ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JhcmdlX3RlYWwnLCAnYXNzZXRzL3Nwcml0ZXMvYmFyZ2VfdGVhbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NyYXRlX3dvb2QnLCAnYXNzZXRzL3Nwcml0ZXMvY3JhdGVfd29vZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NyYXRlX2dvbGQnLCAnYXNzZXRzL3Nwcml0ZXMvY3JhdGVfZ29sZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NyYW5lX21hZ25ldCcsICdhc3NldHMvc3ByaXRlcy9jcmFuZV9tYWduZXQucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgSGFyYm9yQXVkaW8oKTtcbiAgICB2b2lkIHRoaXMuYXVkaW8ucHJlbG9hZCgpO1xuXG4gICAgdm9pZCBsb2FkU3RhdGU8eyBiZXN0U2NvcmU6IG51bWJlciB9PihTQVZFX0tFWSwgeyBiZXN0U2NvcmU6IDAgfSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQuYmVzdFNjb3JlID09PSAnbnVtYmVyJykge1xuICAgICAgICB0aGlzLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuYmVzdFNjb3JlLCBzYXZlZC5iZXN0U2NvcmUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5sYXlvdXQgPSB0aGlzLmNvbXB1dGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuY3JhbmVYID0gdGhpcy5sYXlvdXQudyAqIDAuNTtcbiAgICB0aGlzLmNyYW5lWSA9IHRoaXMubGF5b3V0LmRvY2tUb3AgLSAxNjtcbiAgICB0aGlzLnRhcmdldFggPSB0aGlzLmNyYW5lWDtcbiAgICB0aGlzLnRhcmdldFkgPSB0aGlzLmNyYW5lWTtcbiAgICB0aGlzLnByZXZDcmFuZVggPSB0aGlzLmNyYW5lWDtcbiAgICB0aGlzLnByZXZDcmFuZVkgPSB0aGlzLmNyYW5lWTtcblxuICAgIHRoaXMuYnVpbGRXb3JsZCgpO1xuICAgIHRoaXMuYnVpbGRCYXJnZXMoKTtcbiAgICB0aGlzLmJ1aWxkQ3JhbmUoKTtcbiAgICB0aGlzLmJ1aWxkSHVkKCk7XG4gICAgdGhpcy5idWlsZFRvYXN0KCk7XG4gICAgdGhpcy5idWlsZFRpdGxlT3ZlcmxheSgpO1xuICAgIHRoaXMuYmluZElucHV0cygpO1xuXG4gICAgLy8gU3Bhd24gMiBzdGFydGVyIGNyYXRlcyBvbiB0aGUgYmVsdCBzbyB0aGUgaGFyYm9yIGZlZWxzIGFsaXZlIGltbWVkaWF0ZWx5XG4gICAgdGhpcy5zcGF3bkNyYXRlQXQodGhpcy5sYXlvdXQudyAqIDAuMjIsIGZhbHNlKTtcbiAgICB0aGlzLnNwYXduQ3JhdGVBdCh0aGlzLmxheW91dC53ICogMC41MiwgZmFsc2UpO1xuXG4gICAgdGhpcy5hcHBseUxheW91dCgpO1xuXG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc3lzIHx8ICF0aGlzLnN5cy5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgICB0aGlzLmxheW91dCA9IHRoaXMuY29tcHV0ZUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgICB0aGlzLm9uUmVzaXplQm91bmQgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVMYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiBMYXlvdXRNZXRyaWNzIHtcbiAgICBjb25zdCBzYWZlVyA9IE1hdGgubWF4KDMyMCwgdyk7XG4gICAgY29uc3Qgc2FmZUggPSBNYXRoLm1heCgzMDAsIGgpO1xuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHNhZmVIIDwgNDYwIHx8IHNhZmVXIDwgNzAwO1xuICAgIGNvbnN0IGh1ZEhlaWdodCA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguQ2xhbXAoc2FmZUggKiAwLjEsIDQ2LCA2NCkpO1xuICAgIGNvbnN0IGRvY2tUb3AgPSBNYXRoLnJvdW5kKHNhZmVIICogKGlzQ29tcGFjdCA/IDAuNjUgOiAwLjY3KSk7XG4gICAgY29uc3QgZG9ja0ggPSBzYWZlSCAtIGRvY2tUb3A7XG4gICAgY29uc3Qgd2F0ZXJIID0gZG9ja1RvcCAtIGh1ZEhlaWdodDtcblxuICAgIGNvbnN0IG1heEJhcmdlV0J5V2lkdGggPSBzYWZlVyAqIDAuMzA1O1xuICAgIGNvbnN0IG1heEJhcmdlV0J5SGVpZ2h0ID0gd2F0ZXJIICogMS40ODtcbiAgICBjb25zdCBiYXJnZVcgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKG1heEJhcmdlV0J5V2lkdGgsIG1heEJhcmdlV0J5SGVpZ2h0KSwgMTE2LCAzNzApKTtcbiAgICBjb25zdCBiYXJnZVNjYWxlID0gYmFyZ2VXIC8gNTEyO1xuICAgIGNvbnN0IGJhcmdlSCA9IE1hdGgucm91bmQoMjU2ICogYmFyZ2VTY2FsZSk7XG4gICAgY29uc3QgYmFyZ2VZID0gTWF0aC5yb3VuZChodWRIZWlnaHQgKyB3YXRlckggKiAwLjU1KTtcblxuICAgIGNvbnN0IGNyYXRlU2l6ZSA9IE1hdGgucm91bmQoXG4gICAgICBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbihzYWZlVyAqIDAuMDg4LCBkb2NrSCAqIDAuNjQsIGJhcmdlVyAqIDAuMyksIDU2LCAxMDIpLFxuICAgICk7XG4gICAgY29uc3QgY29udmV5b3JIID0gTWF0aC5yb3VuZChjcmF0ZVNpemUgKiAxLjE2KTtcbiAgICBjb25zdCBjb252ZXlvclkgPSBNYXRoLnJvdW5kKGRvY2tUb3AgKyBkb2NrSCAqIDAuNTQpO1xuICAgIGNvbnN0IG1hZ25ldFNpemUgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKGNyYXRlU2l6ZSAqIDAuNjgsIDQyLCA2OCkpO1xuXG4gICAgY29uc3QgYmVydGhYOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0gPSBbXG4gICAgICBNYXRoLnJvdW5kKHNhZmVXICogMC4xNzUpLFxuICAgICAgTWF0aC5yb3VuZChzYWZlVyAqIDAuNSksXG4gICAgICBNYXRoLnJvdW5kKHNhZmVXICogMC44MjUpLFxuICAgIF07XG5cbiAgICByZXR1cm4ge1xuICAgICAgdzogc2FmZVcsXG4gICAgICBoOiBzYWZlSCxcbiAgICAgIGh1ZEhlaWdodCxcbiAgICAgIGRvY2tUb3AsXG4gICAgICBjb252ZXlvclksXG4gICAgICBjb252ZXlvckgsXG4gICAgICBiYXJnZVksXG4gICAgICBiYXJnZVcsXG4gICAgICBiYXJnZUgsXG4gICAgICBiYXJnZVNjYWxlLFxuICAgICAgYmVydGhYLFxuICAgICAgY3JhdGVTaXplLFxuICAgICAgbWFnbmV0U2l6ZSxcbiAgICAgIGlzQ29tcGFjdCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFdvcmxkKCk6IHZvaWQge1xuICAgIHRoaXMud2F0ZXJUaWxlID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKDAsIDAsIHRoaXMubGF5b3V0LncsIHRoaXMubGF5b3V0LmgsICdoYXJib3Jfd2F0ZXInKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDApO1xuXG4gICAgdGhpcy53YXZlSGlnaGxpZ2h0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcblxuICAgIHRoaXMuZG9ja1RpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgdGhpcy5sYXlvdXQuZG9ja1RvcCwgdGhpcy5sYXlvdXQudywgdGhpcy5sYXlvdXQuaCAtIHRoaXMubGF5b3V0LmRvY2tUb3AsICd3b29kZW5fZG9jaycpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5kb2NrRGV0YWlsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5jb252ZXlvckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTQpO1xuICAgIHRoaXMuc25hcFJpbmdHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMyKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRCYXJnZXMoKTogdm9pZCB7XG4gICAgdGhpcy5iYXJnZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgZmFtaWx5SWQgPSB0aGlzLndhdmVEZWYuZmFtaWxpZXNbaV07XG4gICAgICBjb25zdCBiYXJnZSA9IHRoaXMuY3JlYXRlQmFyZ2VFbnRpdHkoaSwgQkFSR0VfQ09MT1JTW2ldLCBmYW1pbHlJZCk7XG4gICAgICB0aGlzLmJhcmdlcy5wdXNoKGJhcmdlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUJhcmdlRW50aXR5KFxuICAgIGJlcnRoOiBudW1iZXIsXG4gICAgY29sb3JLZXk6IEJhcmdlQ29sb3JLZXksXG4gICAgZmFtaWx5SWQ6IHN0cmluZyxcbiAgKTogQmFyZ2VFbnRpdHkge1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxOCk7XG4gICAgY29uc3Qgc2hhZG93R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCB3YWtlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBodWxsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgY29sb3JLZXkpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgY29uc3Qgc2xvdHNHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IHNsb3R0ZWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgYmFubmVyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGJhbm5lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgZmFtaWx5SWQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzE2MjQzNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IGNvdW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMC8zJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZlZjA4YScsXG4gICAgICAgIHN0cm9rZTogJyMxNjI0MzYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtcbiAgICAgIHNoYWRvd0dmeCxcbiAgICAgIHdha2VHZngsXG4gICAgICBodWxsU3ByaXRlLFxuICAgICAgc2xvdHNHZngsXG4gICAgICBzbG90dGVkQ29udGFpbmVyLFxuICAgICAgYmFubmVyQmcsXG4gICAgICBiYW5uZXJUZXh0LFxuICAgICAgY291bnRUZXh0LFxuICAgIF0pO1xuXG4gICAgY29uc3Qgc2xvdHM6IEJhcmdlU2xvdFtdID0gW1xuICAgICAgeyBjcmF0ZTogbnVsbCwgbG9jYWxYOiAtMC4yMywgbG9jYWxZOiAwLjA2IH0sXG4gICAgICB7IGNyYXRlOiBudWxsLCBsb2NhbFg6IDAsIGxvY2FsWTogMC4wNiB9LFxuICAgICAgeyBjcmF0ZTogbnVsbCwgbG9jYWxYOiAwLjIzLCBsb2NhbFk6IDAuMDYgfSxcbiAgICBdO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGJlcnRoLFxuICAgICAgY29sb3JLZXksXG4gICAgICBmYW1pbHlJZCxcbiAgICAgIHN0YXRlOiAnZG9ja2VkJyxcbiAgICAgIGJhc2VYOiB0aGlzLmxheW91dC5iZXJ0aFhbYmVydGhdLFxuICAgICAgYmFzZVk6IHRoaXMubGF5b3V0LmJhcmdlWSxcbiAgICAgIHg6IHRoaXMubGF5b3V0LmJlcnRoWFtiZXJ0aF0sXG4gICAgICB5OiB0aGlzLmxheW91dC5iYXJnZVksXG4gICAgICBib2JQaGFzZTogYmVydGggKiAyLjEsXG4gICAgICBmbGFzaFRpbWVyOiAwLFxuICAgICAgc2xvdHMsXG4gICAgICBjb250YWluZXIsXG4gICAgICBzaGFkb3dHZngsXG4gICAgICB3YWtlR2Z4LFxuICAgICAgaHVsbFNwcml0ZSxcbiAgICAgIHNsb3RzR2Z4LFxuICAgICAgYmFubmVyQmcsXG4gICAgICBiYW5uZXJUZXh0LFxuICAgICAgY291bnRUZXh0LFxuICAgICAgc2xvdHRlZENvbnRhaW5lcixcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZENyYW5lKCk6IHZvaWQge1xuICAgIHRoaXMuY3JhbmVTaGFkb3dHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDM1KTtcbiAgICB0aGlzLmNyYW5lQXJtR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0NSk7XG4gICAgdGhpcy5jcmFuZVRyb2xsZXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQ2KTtcbiAgICB0aGlzLm1hZ25ldFNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UodGhpcy5jcmFuZVgsIHRoaXMuY3JhbmVZLCAnY3JhbmVfbWFnbmV0JylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoNTUpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMDApO1xuXG4gICAgdGhpcy5zY29yZVBpbGxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc2NvcmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTQ09SRSAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2U6ICcjMTAyMTMzJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5zdHJlYWtQaWxsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnN0cmVha1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NUUkVBSyAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE5cHgnLFxuICAgICAgICBjb2xvcjogJyNmZGUwNDcnLFxuICAgICAgICBzdHJva2U6ICcjMTAyMTMzJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy53YXZlUGlsbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy53YXZlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0hJRlQgMSAgXHUyMDIyICAwLzMgQkFSR0VTJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2UwZjJmZScsXG4gICAgICAgIHN0cm9rZTogJyMxMDIxMzMnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvbiAoNDR4NDQgbWluaW11bSB0YXAgdGFyZ2V0KVxuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLm11dGVCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0ZYIE9OJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5hZGQoW3RoaXMubXV0ZUJ0bkJnLCB0aGlzLm11dGVCdG5UZXh0XSk7XG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyLnNldFNpemUoODIsIDQ0KTtcbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbj8uKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkVGV4dCgpO1xuICAgICAgaWYgKCFtdXRlZCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5zY29yZVBpbGxHZngsXG4gICAgICB0aGlzLnNjb3JlVGV4dCxcbiAgICAgIHRoaXMuc3RyZWFrUGlsbEdmeCxcbiAgICAgIHRoaXMuc3RyZWFrVGV4dCxcbiAgICAgIHRoaXMud2F2ZVBpbGxHZngsXG4gICAgICB0aGlzLndhdmVUZXh0LFxuICAgICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyLFxuICAgIF0pO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgICB0aGlzLnJlZnJlc2hIdWRUZXh0KCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVG9hc3QoKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMzApLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudG9hc3RCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50b2FzdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2U6ICcjMTAyMTMzJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMudG9hc3RDb250YWluZXIuYWRkKFt0aGlzLnRvYXN0QmcsIHRoaXMudG9hc3RUZXh0XSk7XG4gICAgdGhpcy50b2FzdENvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjAwKTtcblxuICAgIHRoaXMudGl0bGVCYWNrZHJvcCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIHRoaXMubGF5b3V0LncsIHRoaXMubGF5b3V0LmgsIDB4MGIyNTNkLCAwLjQ1KVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldEludGVyYWN0aXZlKCk7XG5cbiAgICB0aGlzLnRpdGxlQ2FyZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLnRpdGxlSGVhZGluZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnSEFSQk9SIFJIWU1FIEhPSVNUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzQ0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZGUwNDcnLFxuICAgICAgICBzdHJva2U6ICcjMTAyNTNhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA3LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy50aXRsZVN1YiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnTG9hZCB0aGUgY2FyZ28gYmFyZ2VzIHdpdGggcmh5bWluZyB3b3JkIGNyYXRlcyEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZTBmMmZlJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMudGl0bGVTdGVwcyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgMCxcbiAgICAgICAgJzEuIEdyYWIgYSBjcmF0ZSAgIFx1MjAyMiAgIDIuIE1hdGNoIHRoZSBlbmRpbmcgcmh5bWUgICBcdTIwMjIgICAzLiBXYXRjaCBvdXQgZm9yIGxvb2stYWxpa2VzIScsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZWY5YzMnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSxcbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgaXNUb3VjaCA9XG4gICAgICB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJlxuICAgICAgd2luZG93Lm1hdGNoTWVkaWEgJiZcbiAgICAgIHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG5cbiAgICB0aGlzLnRpdGxlQ29udHJvbHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIDAsXG4gICAgICAgIGlzVG91Y2hcbiAgICAgICAgICA/ICdEcmFnIGNyYXRlcyB0byBiYXJnZXMgIFx1MjAyMiAgb3IgVGFwIGNyYXRlLCB0aGVuIFRhcCBiYXJnZSdcbiAgICAgICAgICA6ICdEcmFnIG9yIENsaWNrIGNyYXRlcyAmIGJhcmdlcyAgXHUyMDIyICBvciBNb3ZlIHdpdGggV0FTRCAvIEFycm93cyArIFNwYWNlJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2JhZTZmZCcsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB9LFxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnBsYXlCdG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5wbGF5QnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucGxheUJ0bkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQTEFZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzMwcHgnLFxuICAgICAgICBjb2xvcjogJyMxMDI1M2EnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMucGxheUJ0bkNvbnRhaW5lci5hZGQoW3RoaXMucGxheUJ0bkJnLCB0aGlzLnBsYXlCdG5MYWJlbF0pO1xuICAgIHRoaXMucGxheUJ0bkNvbnRhaW5lci5zZXRTaXplKDIwMCwgNTgpO1xuICAgIHRoaXMucGxheUJ0bkNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBjb25zdCB0cmlnZ2VyU3RhcnQgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICd0aXRsZScpIHJldHVybjtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfTtcblxuICAgIHRoaXMucGxheUJ0bkNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCB0cmlnZ2VyU3RhcnQpO1xuICAgIHRoaXMudGl0bGVCYWNrZHJvcC5vbigncG9pbnRlcmRvd24nLCB0cmlnZ2VyU3RhcnQpO1xuXG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy50aXRsZUJhY2tkcm9wLFxuICAgICAgdGhpcy50aXRsZUNhcmRHZngsXG4gICAgICB0aGlzLnRpdGxlSGVhZGluZyxcbiAgICAgIHRoaXMudGl0bGVTdWIsXG4gICAgICB0aGlzLnRpdGxlU3RlcHMsXG4gICAgICB0aGlzLnRpdGxlQ29udHJvbHMsXG4gICAgICB0aGlzLnBsYXlCdG5Db250YWluZXIsXG4gICAgXSk7XG4gICAgdGhpcy50aXRsZUNvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dHMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaW5wdXQua2V5Ym9hcmQpIHtcbiAgICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuY3JlYXRlQ3Vyc29yS2V5cygpO1xuICAgICAgdGhpcy5rZXlXID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpO1xuICAgICAgdGhpcy5rZXlBID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpO1xuICAgICAgdGhpcy5rZXlTID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlMpO1xuICAgICAgdGhpcy5rZXlEID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpO1xuICAgICAgdGhpcy5rZXlTcGFjZSA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSk7XG4gICAgICB0aGlzLmtleUVudGVyID0gdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkVOVEVSKTtcbiAgICAgIHRoaXMua2V5TSA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5NKTtcblxuICAgICAgdGhpcy5rZXlTcGFjZS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVHcmFiT3JEcm9wQWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmtleUVudGVyLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZUdyYWJPckRyb3BBY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMua2V5TS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMucmVmcmVzaEh1ZFRleHQoKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5zZXRDcmFuZVRhcmdldChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIC8vIElnbm9yZSBjbGlja3Mgb24gdG9wIEhVRCBtdXRlIGJ1dHRvbiBhcmVhXG4gICAgICBpZiAocG9pbnRlci55IDwgdGhpcy5sYXlvdXQuaHVkSGVpZ2h0ICsgOCAmJiBwb2ludGVyLnggPiB0aGlzLmxheW91dC53IC0gMTEwKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuaXNQb2ludGVyRG93biA9IHRydWU7XG4gICAgICB0aGlzLmdyYWJEb3duWCA9IHBvaW50ZXIueDtcbiAgICAgIHRoaXMuZ3JhYkRvd25ZID0gcG9pbnRlci55O1xuICAgICAgdGhpcy5ncmFiYmVkVGhpc1BvaW50ZXIgPSBmYWxzZTtcbiAgICAgIHRoaXMuc2V0Q3JhbmVUYXJnZXQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuXG4gICAgICBpZiAoIXRoaXMuaGVsZENyYXRlKSB7XG4gICAgICAgIC8vIFNuYXAgaW1tZWRpYXRlbHkgdG8gY3JhdGUgaWYgdGFwcGVkIG5lYXIgb25lXG4gICAgICAgIGNvbnN0IGNyYXRlID0gdGhpcy5maW5kTmVhcmVzdEdyYWJiYWJsZUNyYXRlKHBvaW50ZXIueCwgcG9pbnRlci55LCB0aGlzLmxheW91dC5jcmF0ZVNpemUgKiAxLjA1KTtcbiAgICAgICAgaWYgKGNyYXRlKSB7XG4gICAgICAgICAgdGhpcy5jcmFuZVggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5jcmFuZVgsIGNyYXRlLngsIDAuNTUpO1xuICAgICAgICAgIHRoaXMuY3JhbmVZID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuY3JhbmVZLCBjcmF0ZS55LCAwLjU1KTtcbiAgICAgICAgICB0aGlzLmdyYWJDcmF0ZShjcmF0ZSk7XG4gICAgICAgICAgdGhpcy5ncmFiYmVkVGhpc1BvaW50ZXIgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBBbHJlYWR5IGhvbGRpbmcgYSBjcmF0ZSB2aWEgdGFwLXRvLWdyYWI6IHRhcCBhIGJhcmdlIG9yIGRvY2sgdG8gZHJvcCFcbiAgICAgICAgY29uc3QgYmFyZ2UgPSB0aGlzLmZpbmRCYXJnZUF0KHBvaW50ZXIueCwgcG9pbnRlci55LCAyNik7XG4gICAgICAgIGlmIChiYXJnZSkge1xuICAgICAgICAgIHRoaXMuY3JhbmVYID0gYmFyZ2UueDtcbiAgICAgICAgICB0aGlzLmNyYW5lWSA9IGJhcmdlLnk7XG4gICAgICAgICAgdGhpcy50YXJnZXRYID0gYmFyZ2UueDtcbiAgICAgICAgICB0aGlzLnRhcmdldFkgPSBiYXJnZS55O1xuICAgICAgICAgIHRoaXMuZHJvcEhlbGRDcmF0ZU9uQmFyZ2UoYmFyZ2UpO1xuICAgICAgICB9IGVsc2UgaWYgKHBvaW50ZXIueSA+PSB0aGlzLmxheW91dC5kb2NrVG9wIC0gMTYpIHtcbiAgICAgICAgICB0aGlzLnJldHVybkhlbGRDcmF0ZVRvQ29udmV5b3IoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNQb2ludGVyRG93bikgcmV0dXJuO1xuICAgICAgdGhpcy5pc1BvaW50ZXJEb3duID0gZmFsc2U7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBjb25zdCBkcmFnRGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oXG4gICAgICAgIHRoaXMuZ3JhYkRvd25YLFxuICAgICAgICB0aGlzLmdyYWJEb3duWSxcbiAgICAgICAgcG9pbnRlci54LFxuICAgICAgICBwb2ludGVyLnksXG4gICAgICApO1xuXG4gICAgICAvLyBJZiBwbGF5ZXIgZ3JhYmJlZCBvbiB0aGlzIHByZXNzIGFuZCBkcmFnZ2VkIGl0IHNvbWV3aGVyZSwgZHJvcCBvbiByZWxlYXNlIVxuICAgICAgaWYgKHRoaXMuaGVsZENyYXRlICYmIHRoaXMuZ3JhYmJlZFRoaXNQb2ludGVyICYmIGRyYWdEaXN0ID4gMjYpIHtcbiAgICAgICAgY29uc3QgYmFyZ2UgPSB0aGlzLmZpbmRCYXJnZUF0KHBvaW50ZXIueCwgcG9pbnRlci55LCAyOCk7XG4gICAgICAgIGlmIChiYXJnZSkge1xuICAgICAgICAgIHRoaXMuZHJvcEhlbGRDcmF0ZU9uQmFyZ2UoYmFyZ2UpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMucmV0dXJuSGVsZENyYXRlVG9Db252ZXlvcigpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLmdyYWJiZWRUaGlzUG9pbnRlciA9IGZhbHNlO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zaG93VG9hc3QoJ0hvaXN0IGNyYXRlcyB0byB0aGUgbWF0Y2hpbmcgcmh5bWluZyBiYXJnZSEnLCAweDAyODRjNywgMi44KTtcbiAgfVxuXG4gIHB1YmxpYyByZXN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5lLnJlc3RhcnQoKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gV2F0ZXIgJiBEb2NrXG4gICAgdGhpcy53YXRlclRpbGUuc2V0UG9zaXRpb24oMCwgMCkuc2V0U2l6ZShMLncsIEwuaCk7XG4gICAgdGhpcy5kb2NrVGlsZS5zZXRQb3NpdGlvbigwLCBMLmRvY2tUb3ApLnNldFNpemUoTC53LCBMLmggLSBMLmRvY2tUb3ApO1xuXG4gICAgLy8gRHJhdyB3b29kZW4gcGllciBidW1wZXIgYmVhbSAmIGJvbGxhcmRzXG4gICAgdGhpcy5kb2NrRGV0YWlsR2Z4LmNsZWFyKCk7XG4gICAgLy8gU2hvcmVsaW5lIHNoYWRvdyBvbiB3YXRlclxuICAgIHRoaXMuZG9ja0RldGFpbEdmeC5maWxsU3R5bGUoMHgwYjNiNTIsIDAuMzUpO1xuICAgIHRoaXMuZG9ja0RldGFpbEdmeC5maWxsUmVjdCgwLCBMLmRvY2tUb3AgLSAxMCwgTC53LCAxMik7XG4gICAgLy8gRm9hbSBlZGdlXG4gICAgdGhpcy5kb2NrRGV0YWlsR2Z4LmZpbGxTdHlsZSgweGUwZjdmZiwgMC41NSk7XG4gICAgdGhpcy5kb2NrRGV0YWlsR2Z4LmZpbGxSZWN0KDAsIEwuZG9ja1RvcCAtIDQsIEwudywgNCk7XG4gICAgLy8gSGVhdnkgdGltYmVyIGNhcCBiZWFtXG4gICAgdGhpcy5kb2NrRGV0YWlsR2Z4LmZpbGxTdHlsZSgweDZkNDIyMiwgMSk7XG4gICAgdGhpcy5kb2NrRGV0YWlsR2Z4LmZpbGxSZWN0KDAsIEwuZG9ja1RvcCwgTC53LCAxNCk7XG4gICAgdGhpcy5kb2NrRGV0YWlsR2Z4LmZpbGxTdHlsZSgweDhjNTcyZiwgMSk7XG4gICAgdGhpcy5kb2NrRGV0YWlsR2Z4LmZpbGxSZWN0KDAsIEwuZG9ja1RvcCArIDIsIEwudywgNik7XG4gICAgdGhpcy5kb2NrRGV0YWlsR2Z4LmxpbmVTdHlsZSgyLCAweDNmMjMwZiwgMC44KTtcbiAgICB0aGlzLmRvY2tEZXRhaWxHZngubGluZUJldHdlZW4oMCwgTC5kb2NrVG9wICsgMTQsIEwudywgTC5kb2NrVG9wICsgMTQpO1xuXG4gICAgLy8gTW9vcmluZyBib2xsYXJkc1xuICAgIGNvbnN0IGJvbGxhcmRDb3VudCA9IDU7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBib2xsYXJkQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYnggPSBMLncgKiAoMC4wOCArIGkgKiAwLjIxKTtcbiAgICAgIGNvbnN0IGJ5ID0gTC5kb2NrVG9wICsgMTA7XG4gICAgICB0aGlzLmRvY2tEZXRhaWxHZnguZmlsbFN0eWxlKDB4MzM0MTU1LCAxKTtcbiAgICAgIHRoaXMuZG9ja0RldGFpbEdmeC5maWxsQ2lyY2xlKGJ4LCBieSwgOSk7XG4gICAgICB0aGlzLmRvY2tEZXRhaWxHZngubGluZVN0eWxlKDIsIDB4MGYxNzJhLCAxKTtcbiAgICAgIHRoaXMuZG9ja0RldGFpbEdmeC5zdHJva2VDaXJjbGUoYngsIGJ5LCA5KTtcbiAgICAgIHRoaXMuZG9ja0RldGFpbEdmeC5maWxsU3R5bGUoMHg5NGEzYjgsIDEpO1xuICAgICAgdGhpcy5kb2NrRGV0YWlsR2Z4LmZpbGxDaXJjbGUoYnggLSAyLCBieSAtIDIsIDMpO1xuICAgIH1cblxuICAgIC8vIEJhcmdlcyBsYXlvdXRcbiAgICBmb3IgKGNvbnN0IGJhcmdlIG9mIHRoaXMuYmFyZ2VzKSB7XG4gICAgICBiYXJnZS5iYXNlWCA9IEwuYmVydGhYW2JhcmdlLmJlcnRoXTtcbiAgICAgIGJhcmdlLmJhc2VZID0gTC5iYXJnZVk7XG4gICAgICBpZiAoYmFyZ2Uuc3RhdGUgPT09ICdkb2NrZWQnKSB7XG4gICAgICAgIGJhcmdlLnggPSBiYXJnZS5iYXNlWDtcbiAgICAgICAgYmFyZ2UueSA9IGJhcmdlLmJhc2VZO1xuICAgICAgfVxuICAgICAgdGhpcy5sYXlvdXRCYXJnZVZpc3VhbHMoYmFyZ2UpO1xuICAgIH1cblxuICAgIC8vIENyYXRlcyBsYXlvdXRcbiAgICBmb3IgKGNvbnN0IGNyYXRlIG9mIHRoaXMuY3JhdGVzKSB7XG4gICAgICB0aGlzLmxheW91dENyYXRlVmlzdWFscyhjcmF0ZSk7XG4gICAgICBpZiAoY3JhdGUuc3RhdGUgPT09ICdjb252ZXlvcicpIHtcbiAgICAgICAgY3JhdGUueSA9IEwuY29udmV5b3JZO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIE1hZ25ldCBzcHJpdGUgc2NhbGVcbiAgICB0aGlzLm1hZ25ldFNwcml0ZS5zZXRTY2FsZShMLm1hZ25ldFNpemUgLyAyNTYpO1xuXG4gICAgLy8gQ2xhbXAgY3JhbmUgaW5zaWRlIGJvdW5kc1xuICAgIHRoaXMuY3JhbmVYID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5jcmFuZVgsIDQwLCBMLncgLSA0MCk7XG4gICAgdGhpcy5jcmFuZVkgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmNyYW5lWSwgTC5odWRIZWlnaHQgKyAyNCwgTC5oIC0gMjQpO1xuICAgIHRoaXMudGFyZ2V0WCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudGFyZ2V0WCwgNDAsIEwudyAtIDQwKTtcbiAgICB0aGlzLnRhcmdldFkgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnRhcmdldFksIEwuaHVkSGVpZ2h0ICsgMjQsIEwuaCAtIDI0KTtcblxuICAgIHRoaXMubGF5b3V0SHVkKCk7XG4gICAgdGhpcy5sYXlvdXRUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLmRyYXdDb252ZXlvckJlbHQoKTtcbiAgICB0aGlzLmRyYXdDcmFuZVZpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0QmFyZ2VWaXN1YWxzKGJhcmdlOiBCYXJnZUVudGl0eSk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBiYXJnZS5odWxsU3ByaXRlLnNldFNjYWxlKEwuYmFyZ2VTY2FsZSk7XG5cbiAgICAvLyBXYXRlciBzaGFkb3dcbiAgICBiYXJnZS5zaGFkb3dHZnguY2xlYXIoKTtcbiAgICBiYXJnZS5zaGFkb3dHZnguZmlsbFN0eWxlKDB4MDkzNzRmLCAwLjMyKTtcbiAgICBiYXJnZS5zaGFkb3dHZnguZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgLUwuYmFyZ2VXICogMC40OCxcbiAgICAgIC1MLmJhcmdlSCAqIDAuMzYgKyAxMCxcbiAgICAgIEwuYmFyZ2VXICogMC45NixcbiAgICAgIEwuYmFyZ2VIICogMC44MixcbiAgICAgIDI2LFxuICAgICk7XG5cbiAgICAvLyBEcmF3IDMgY2FyZ28gc2xvdHMgb24gZGVja1xuICAgIGJhcmdlLnNsb3RzR2Z4LmNsZWFyKCk7XG4gICAgY29uc3Qgc2xvdFNpemUgPSBNYXRoLnJvdW5kKEwuY3JhdGVTaXplICogMC44NCk7XG4gICAgY29uc3Qgc2xvdFkgPSBNYXRoLnJvdW5kKEwuYmFyZ2VIICogMC4wNik7XG4gICAgY29uc3Qgc2xvdFNwYWNpbmcgPSBNYXRoLnJvdW5kKEwuYmFyZ2VXICogMC4yNDUpO1xuXG4gICAgZm9yIChsZXQgcyA9IDA7IHMgPCAzOyBzKyspIHtcbiAgICAgIGNvbnN0IHN4ID0gKHMgLSAxKSAqIHNsb3RTcGFjaW5nO1xuICAgICAgYmFyZ2Uuc2xvdHNbc10ubG9jYWxYID0gc3g7XG4gICAgICBiYXJnZS5zbG90c1tzXS5sb2NhbFkgPSBzbG90WTtcblxuICAgICAgYmFyZ2Uuc2xvdHNHZnguZmlsbFN0eWxlKDB4M2IyNDEyLCAwLjI4KTtcbiAgICAgIGJhcmdlLnNsb3RzR2Z4LmZpbGxSb3VuZGVkUmVjdChcbiAgICAgICAgc3ggLSBzbG90U2l6ZSAqIDAuNSxcbiAgICAgICAgc2xvdFkgLSBzbG90U2l6ZSAqIDAuNSxcbiAgICAgICAgc2xvdFNpemUsXG4gICAgICAgIHNsb3RTaXplLFxuICAgICAgICA4LFxuICAgICAgKTtcbiAgICAgIGJhcmdlLnNsb3RzR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmVmM2M3LCAwLjcyKTtcbiAgICAgIGJhcmdlLnNsb3RzR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgICBzeCAtIHNsb3RTaXplICogMC41LFxuICAgICAgICBzbG90WSAtIHNsb3RTaXplICogMC41LFxuICAgICAgICBzbG90U2l6ZSxcbiAgICAgICAgc2xvdFNpemUsXG4gICAgICAgIDgsXG4gICAgICApO1xuXG4gICAgICBjb25zdCBzbG90dGVkID0gYmFyZ2Uuc2xvdHNbc10uY3JhdGU7XG4gICAgICBpZiAoc2xvdHRlZCkge1xuICAgICAgICBzbG90dGVkLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzeCwgc2xvdFkpO1xuICAgICAgICBzbG90dGVkLmNvbnRhaW5lci5zZXRTY2FsZSgwLjgyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSaW1lIGJhbm5lciBhdCB1cHBlciBib3dcbiAgICBjb25zdCBmYW1pbHkgPSBXT1JEX0ZBTUlMSUVTW2JhcmdlLmZhbWlseUlkXTtcbiAgICBjb25zdCBiYW5uZXJXID0gTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5DbGFtcChMLmJhcmdlVyAqIDAuNjIsIDExNCwgMTg0KSk7XG4gICAgY29uc3QgYmFubmVySCA9IEwuaXNDb21wYWN0ID8gMzQgOiA0MjtcbiAgICBjb25zdCBiYW5uZXJZID0gTWF0aC5yb3VuZCgtTC5iYXJnZUggKiAwLjQ0KTtcblxuICAgIGJhcmdlLmJhbm5lckJnLmNsZWFyKCk7XG4gICAgYmFyZ2UuYmFubmVyQmcuZmlsbFN0eWxlKDB4MGYxZjMzLCAwLjQ1KTtcbiAgICBiYXJnZS5iYW5uZXJCZy5maWxsUm91bmRlZFJlY3QoLWJhbm5lclcgLyAyICsgMiwgYmFubmVyWSAtIGJhbm5lckggLyAyICsgNCwgYmFubmVyVywgYmFubmVySCwgMTIpO1xuICAgIGJhcmdlLmJhbm5lckJnLmZpbGxTdHlsZShmYW1pbHkgPyBmYW1pbHkuYWNjZW50Q29sb3IgOiAweDI1NjNlYiwgMSk7XG4gICAgYmFyZ2UuYmFubmVyQmcuZmlsbFJvdW5kZWRSZWN0KC1iYW5uZXJXIC8gMiwgYmFubmVyWSAtIGJhbm5lckggLyAyLCBiYW5uZXJXLCBiYW5uZXJILCAxMik7XG4gICAgYmFyZ2UuYmFubmVyQmcubGluZVN0eWxlKDMsIDB4ZmZmZmZmLCAwLjk1KTtcbiAgICBiYXJnZS5iYW5uZXJCZy5zdHJva2VSb3VuZGVkUmVjdCgtYmFubmVyVyAvIDIsIGJhbm5lclkgLSBiYW5uZXJIIC8gMiwgYmFubmVyVywgYmFubmVySCwgMTIpO1xuXG4gICAgY29uc3QgZm9udFNpemUgPSBMLmlzQ29tcGFjdCA/IDIyIDogMjg7XG4gICAgYmFyZ2UuYmFubmVyVGV4dFxuICAgICAgLnNldFRleHQoYmFyZ2UuZmFtaWx5SWQpXG4gICAgICAuc2V0Rm9udFNpemUoZm9udFNpemUpXG4gICAgICAuc2V0UG9zaXRpb24oLTE4LCBiYW5uZXJZKTtcblxuICAgIGNvbnN0IGZpbGxlZENvdW50ID0gYmFyZ2Uuc2xvdHMuZmlsdGVyKChzbCkgPT4gc2wuY3JhdGUgIT09IG51bGwpLmxlbmd0aDtcbiAgICBiYXJnZS5jb3VudFRleHRcbiAgICAgIC5zZXRUZXh0KGAke2ZpbGxlZENvdW50fS8zYClcbiAgICAgIC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/IDEzIDogMTUpXG4gICAgICAuc2V0UG9zaXRpb24oYmFubmVyVyAvIDIgLSAyMiwgYmFubmVyWSk7XG5cbiAgICBiYXJnZS5jb250YWluZXIuc2V0UG9zaXRpb24oYmFyZ2UueCwgYmFyZ2UueSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dENyYXRlVmlzdWFscyhjcmF0ZTogQ3JhdGVFbnRpdHkpOiB2b2lkIHtcbiAgICBjb25zdCBzaXplID0gdGhpcy5sYXlvdXQuY3JhdGVTaXplO1xuICAgIGNyYXRlLmJnU3ByaXRlLnNldFNjYWxlKHNpemUgLyAyNTYpO1xuXG4gICAgY29uc3QgaWNvblNpemUgPSBzaXplICogMC40MjtcbiAgICBjcmF0ZS5pY29uU3ByaXRlLnNldERpc3BsYXlTaXplKGljb25TaXplLCBpY29uU2l6ZSk7XG4gICAgY3JhdGUuaWNvblNwcml0ZS5zZXRQb3NpdGlvbigwLCAtc2l6ZSAqIDAuMTQpO1xuXG4gICAgY29uc3QgZm9udFB4ID0gTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5DbGFtcChzaXplICogMC4yLCAxMywgMjApKTtcbiAgICBjcmF0ZS53b3JkVGV4dC5zZXRGb250U2l6ZShmb250UHgpO1xuICAgIGNyYXRlLndvcmRUZXh0LnNldFBvc2l0aW9uKDAsIHNpemUgKiAwLjI0KTtcblxuICAgIGlmIChjcmF0ZS5nb2xkR2xvdykge1xuICAgICAgY3JhdGUuZ29sZEdsb3cuc2V0UmFkaXVzKHNpemUgKiAwLjU2KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxheW91dEh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgY3kgPSBNYXRoLnJvdW5kKEwuaHVkSGVpZ2h0ICogMC41Mik7XG4gICAgY29uc3QgcGlsbEggPSBMLmlzQ29tcGFjdCA/IDM0IDogNDA7XG4gICAgY29uc3QgbGVmdFNhZmUgPSBMLncgPCA5MjAgPyA1NCA6IDE4O1xuXG4gICAgLy8gU2NvcmUgcGlsbCAobGVmdClcbiAgICBjb25zdCBzY29yZVcgPSBMLmlzQ29tcGFjdCA/IDExOCA6IDE0NjtcbiAgICBjb25zdCBzY29yZVggPSBsZWZ0U2FmZSArIHNjb3JlVyAvIDI7XG4gICAgdGhpcy5kcmF3SHVkUGlsbCh0aGlzLnNjb3JlUGlsbEdmeCwgc2NvcmVYLCBjeSwgc2NvcmVXLCBwaWxsSCwgMHgxMDJhNDMsIDB4MzhiZGY4KTtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/IDE2IDogMjApLnNldFBvc2l0aW9uKHNjb3JlWCwgY3kpO1xuXG4gICAgLy8gU3RyZWFrIHBpbGwgKG5leHQgdG8gc2NvcmUpXG4gICAgY29uc3Qgc3RyZWFrVyA9IEwuaXNDb21wYWN0ID8gMTA4IDogMTMyO1xuICAgIGNvbnN0IHN0cmVha1ggPSBzY29yZVggKyBzY29yZVcgLyAyICsgMTAgKyBzdHJlYWtXIC8gMjtcbiAgICB0aGlzLmRyYXdIdWRQaWxsKHRoaXMuc3RyZWFrUGlsbEdmeCwgc3RyZWFrWCwgY3ksIHN0cmVha1csIHBpbGxILCAweDEwMmE0MywgMHhmYWNjMTUpO1xuICAgIHRoaXMuc3RyZWFrVGV4dC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/IDE1IDogMTkpLnNldFBvc2l0aW9uKHN0cmVha1gsIGN5KTtcblxuICAgIC8vIE11dGUgYnV0dG9uIChmYXIgcmlnaHQpXG4gICAgY29uc3QgbXV0ZVcgPSA4MjtcbiAgICBjb25zdCBtdXRlSCA9IE1hdGgubWF4KDQ0LCBwaWxsSCk7XG4gICAgY29uc3QgbXV0ZVggPSBMLncgLSAxNCAtIG11dGVXIC8gMjtcbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIuc2V0UG9zaXRpb24obXV0ZVgsIGN5KTtcbiAgICB0aGlzLm11dGVCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxTdHlsZSgweDEwMmE0MywgMC45KTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsUm91bmRlZFJlY3QoLW11dGVXIC8gMiwgLW11dGVIIC8gMiwgbXV0ZVcsIG11dGVILCAxMik7XG4gICAgdGhpcy5tdXRlQnRuQmcubGluZVN0eWxlKDIuNSwgMHg3ZGQzZmMsIDAuOSk7XG4gICAgdGhpcy5tdXRlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLW11dGVXIC8gMiwgLW11dGVIIC8gMiwgbXV0ZVcsIG11dGVILCAxMik7XG5cbiAgICAvLyBXYXZlIC8gU2hpZnQgcHJvZ3Jlc3MgcGlsbCAoY2VudGVyZWQgaW4gcmVtYWluaW5nIHNwYWNlKVxuICAgIGNvbnN0IHJpZ2h0TGltaXQgPSBtdXRlWCAtIG11dGVXIC8gMiAtIDEyO1xuICAgIGNvbnN0IGxlZnRMaW1pdCA9IHN0cmVha1ggKyBzdHJlYWtXIC8gMiArIDEyO1xuICAgIGNvbnN0IGF2YWlsVyA9IHJpZ2h0TGltaXQgLSBsZWZ0TGltaXQ7XG4gICAgY29uc3Qgd2F2ZVcgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKGF2YWlsVywgMTQwLCAyNjApKTtcbiAgICBjb25zdCB3YXZlWCA9IE1hdGgucm91bmQoKGxlZnRMaW1pdCArIHJpZ2h0TGltaXQpIC8gMik7XG4gICAgdGhpcy5kcmF3SHVkUGlsbCh0aGlzLndhdmVQaWxsR2Z4LCB3YXZlWCwgY3ksIHdhdmVXLCBwaWxsSCwgMHgxMDJhNDMsIDB4NWVlYWQ0KTtcbiAgICB0aGlzLndhdmVUZXh0LnNldEZvbnRTaXplKEwuaXNDb21wYWN0ID8gMTMgOiAxNikuc2V0UG9zaXRpb24od2F2ZVgsIGN5KTtcblxuICAgIC8vIFRvYXN0IHBvc2l0aW9uOiBzaXQgY2xlYW5seSBiZWxvdyBIVUQgb24gZGVza3RvcCwgb3IgYWxvbmcgc2hvcmVsaW5lIGdhcCBvbiBjb21wYWN0IG1vYmlsZSBzbyBpdCBuZXZlciBvdmVybGFwcyB0aGUgY2VudGVyIGJhcmdlIGJhbm5lclxuICAgIHRoaXMudG9hc3RUZXh0LnNldEZvbnRTaXplKEwuaXNDb21wYWN0ID8gMTUgOiAxOCk7XG4gICAgdGhpcy50b2FzdENvbnRhaW5lci5zZXRQb3NpdGlvbihcbiAgICAgIEwudyAqIDAuNSxcbiAgICAgIEwuaXNDb21wYWN0ID8gTC5kb2NrVG9wIC0gMTYgOiBMLmh1ZEhlaWdodCArIDI4LFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdIdWRQaWxsKFxuICAgIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGZpbGw6IG51bWJlcixcbiAgICBzdHJva2U6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgZ2Z4LmNsZWFyKCk7XG4gICAgZ2Z4LmZpbGxTdHlsZShmaWxsLCAwLjg4KTtcbiAgICBnZnguZmlsbFJvdW5kZWRSZWN0KGN4IC0gdyAvIDIsIGN5IC0gaCAvIDIsIHcsIGgsIDE0KTtcbiAgICBnZngubGluZVN0eWxlKDIuNSwgc3Ryb2tlLCAwLjkpO1xuICAgIGdmeC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIHcgLyAyLCBjeSAtIGggLyAyLCB3LCBoLCAxNCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgdGhpcy50aXRsZUJhY2tkcm9wLnNldFBvc2l0aW9uKDAsIDApLnNldFNpemUoTC53LCBMLmgpO1xuXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKEwudyAqIDAuNzgsIDMwMCwgNjYwKSk7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKEwuaCAqIDAuNjgsIDI1MCwgMzYwKSk7XG4gICAgY29uc3QgY3ggPSBMLncgKiAwLjU7XG4gICAgY29uc3QgY3kgPSBMLmggKiAwLjU7XG5cbiAgICB0aGlzLnRpdGxlQ2FyZEdmeC5jbGVhcigpO1xuICAgIHRoaXMudGl0bGVDYXJkR2Z4LmZpbGxTdHlsZSgweDA5MWQzMCwgMC41KTtcbiAgICB0aGlzLnRpdGxlQ2FyZEdmeC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIgKyA2LCBjeSAtIGNhcmRIIC8gMiArIDgsIGNhcmRXLCBjYXJkSCwgMjYpO1xuICAgIHRoaXMudGl0bGVDYXJkR2Z4LmZpbGxTdHlsZSgweDEzMzg1OCwgMC45NSk7XG4gICAgdGhpcy50aXRsZUNhcmRHZnguZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAyNik7XG4gICAgdGhpcy50aXRsZUNhcmRHZngubGluZVN0eWxlKDQsIDB4ZmRlMDQ3LCAxKTtcbiAgICB0aGlzLnRpdGxlQ2FyZEdmeC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMjYpO1xuXG4gICAgY29uc3QgaGVhZGluZ1NpemUgPSBMLmlzQ29tcGFjdCA/IDMwIDogNDQ7XG4gICAgdGhpcy50aXRsZUhlYWRpbmdcbiAgICAgIC5zZXRGb250U2l6ZShoZWFkaW5nU2l6ZSlcbiAgICAgIC5zZXRQb3NpdGlvbihjeCwgY3kgLSBjYXJkSCAqIDAuMzEpO1xuXG4gICAgdGhpcy50aXRsZVN1YlxuICAgICAgLnNldEZvbnRTaXplKEwuaXNDb21wYWN0ID8gMTUgOiAxOSlcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKGNhcmRXIC0gNDQpXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGN5IC0gY2FyZEggKiAwLjEzKTtcblxuICAgIHRoaXMudGl0bGVTdGVwc1xuICAgICAgLnNldEZvbnRTaXplKEwuaXNDb21wYWN0ID8gMTMgOiAxNSlcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKGNhcmRXIC0gNDQpXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGN5ICsgY2FyZEggKiAwLjAyKTtcblxuICAgIHRoaXMudGl0bGVDb250cm9sc1xuICAgICAgLnNldEZvbnRTaXplKEwuaXNDb21wYWN0ID8gMTIgOiAxNClcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKGNhcmRXIC0gNDQpXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGN5ICsgY2FyZEggKiAwLjE2KTtcblxuICAgIGNvbnN0IGJ0blcgPSBMLmlzQ29tcGFjdCA/IDE3NiA6IDIxMDtcbiAgICBjb25zdCBidG5IID0gTC5pc0NvbXBhY3QgPyA1MCA6IDU4O1xuICAgIGNvbnN0IGJ0blkgPSBjeSArIGNhcmRIICogMC4zNDtcbiAgICB0aGlzLnBsYXlCdG5Db250YWluZXIuc2V0UG9zaXRpb24oY3gsIGJ0blkpLnNldFNpemUoYnRuVywgYnRuSCk7XG4gICAgdGhpcy5wbGF5QnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLnBsYXlCdG5CZy5maWxsU3R5bGUoMHhjYThhMDQsIDEpO1xuICAgIHRoaXMucGxheUJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiArIDUsIGJ0blcsIGJ0bkgsIDE2KTtcbiAgICB0aGlzLnBsYXlCdG5CZy5maWxsU3R5bGUoMHhmYWNjMTUsIDEpO1xuICAgIHRoaXMucGxheUJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgMTYpO1xuICAgIHRoaXMucGxheUJ0bkJnLmxpbmVTdHlsZSgzLCAweGZmZmZmZiwgMC45NSk7XG4gICAgdGhpcy5wbGF5QnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDE2KTtcbiAgICB0aGlzLnBsYXlCdG5MYWJlbC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/IDI2IDogMzApO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoSHVkVGV4dCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG4gICAgdGhpcy5zdHJlYWtUZXh0LnNldFRleHQodGhpcy5zdHJlYWsgPj0gMiA/IGBTVFJFQUsgJHt0aGlzLnN0cmVha314YCA6IGBTVFJFQUsgJHt0aGlzLnN0cmVha31gKTtcbiAgICB0aGlzLndhdmVUZXh0LnNldFRleHQoXG4gICAgICBgU0hJRlQgJHt0aGlzLndhdmV9ICBcdTIwMjIgICR7dGhpcy53YXZlQmFyZ2VzQ2xlYXJlZH0vJHt0aGlzLndhdmVEZWYuYmFyZ2VzVG9DbGVhcn0gQkFSR0VTYCxcbiAgICApO1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dCh0aGlzLmF1ZGlvPy5pc011dGVkKCkgPyAnTVVURUQnIDogJ1NGWCBPTicpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCBiZ0NvbG9yOiBudW1iZXIsIGR1cmF0aW9uID0gMi4wKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdFRleHQuc2V0VGV4dChtZXNzYWdlKTtcbiAgICBjb25zdCBwYWRYID0gMjQ7XG4gICAgY29uc3QgcGFkWSA9IDEwO1xuICAgIGNvbnN0IHR3ID0gTWF0aC5tYXgoMTgwLCB0aGlzLnRvYXN0VGV4dC53aWR0aCArIHBhZFggKiAyKTtcbiAgICBjb25zdCB0aCA9IHRoaXMudG9hc3RUZXh0LmhlaWdodCArIHBhZFkgKiAyO1xuICAgIHRoaXMudG9hc3RCZy5jbGVhcigpO1xuICAgIHRoaXMudG9hc3RCZy5maWxsU3R5bGUoYmdDb2xvciwgMC45NCk7XG4gICAgdGhpcy50b2FzdEJnLmZpbGxSb3VuZGVkUmVjdCgtdHcgLyAyLCAtdGggLyAyLCB0dywgdGgsIDE0KTtcbiAgICB0aGlzLnRvYXN0QmcubGluZVN0eWxlKDIuNSwgMHhmZmZmZmYsIDAuOSk7XG4gICAgdGhpcy50b2FzdEJnLnN0cm9rZVJvdW5kZWRSZWN0KC10dyAvIDIsIC10aCAvIDIsIHR3LCB0aCwgMTQpO1xuICAgIHRoaXMudG9hc3RDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKS5zZXRBbHBoYSgxKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSBkdXJhdGlvbjtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IHRoaXMubGF5b3V0LmlzQ29tcGFjdCA/ICcyMnB4JyA6ICcyOHB4JyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMxMDI1M2EnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMjApO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGxhYmVsLFxuICAgICAgeTogeSAtIDU0LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBzY2FsZTogMS4xNSxcbiAgICAgIGR1cmF0aW9uOiA5NTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiBsYWJlbC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ2VsZWJyYXRpb25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlciwgcGFsZXR0ZTogbnVtYmVyW10pOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMC4yLCAwLjIpO1xuICAgICAgY29uc3Qgc3BlZWQgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oNTUsIDE2NSk7XG4gICAgICBjb25zdCBjb2xvciA9IHBhbGV0dGVbaSAlIHBhbGV0dGUubGVuZ3RoXTtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKHgsIHksIFBoYXNlci5NYXRoLkJldHdlZW4oNCwgOCksIGNvbG9yKVxuICAgICAgICAuc2V0RGVwdGgoMTE1KTtcblxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZTogMC4yLFxuICAgICAgICBkdXJhdGlvbjogUGhhc2VyLk1hdGguQmV0d2Vlbig1MDAsIDg1MCksXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBwLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGlja05leHRXb3JkSXRlbSgpOiB7IHdvcmRJdGVtOiBXb3JkSXRlbTsgaXNHb2xkOiBib29sZWFuIH0ge1xuICAgIGNvbnN0IGFjdGl2ZUZhbWlsaWVzID0gdGhpcy5iYXJnZXNcbiAgICAgIC5maWx0ZXIoKGIpID0+IGIuc3RhdGUgPT09ICdkb2NrZWQnKVxuICAgICAgLm1hcCgoYikgPT4gYi5mYW1pbHlJZCk7XG4gICAgY29uc3QgcG9vbElkcyA9IGFjdGl2ZUZhbWlsaWVzLmxlbmd0aCA+IDAgPyBhY3RpdmVGYW1pbGllcyA6IHRoaXMud2F2ZURlZi5mYW1pbGllcztcblxuICAgIC8vIERlY2lkZSB3aGV0aGVyIHRvIHNwYXduIGEgdHJpY2t5IGxvb2stYWxpa2UgLyBuZWFyLXJoeW1lIGRlY295XG4gICAgY29uc3Qgd2FudERlY295ID0gTWF0aC5yYW5kb20oKSA8IHRoaXMud2F2ZURlZi5kZWNveUNoYW5jZTtcbiAgICBpZiAod2FudERlY295KSB7XG4gICAgICBjb25zdCBkZWNveVBvb2w6IFdvcmRJdGVtW10gPSBbXTtcbiAgICAgIGZvciAoY29uc3QgZmlkIG9mIHBvb2xJZHMpIHtcbiAgICAgICAgY29uc3QgZmFtID0gV09SRF9GQU1JTElFU1tmaWRdO1xuICAgICAgICBpZiAoZmFtKSBkZWNveVBvb2wucHVzaCguLi5mYW0uZGVjb3lzKTtcbiAgICAgIH1cbiAgICAgIGlmIChkZWNveVBvb2wubGVuZ3RoID4gMCkge1xuICAgICAgICBjb25zdCBjaG9zZW4gPSBQaGFzZXIuVXRpbHMuQXJyYXkuR2V0UmFuZG9tKGRlY295UG9vbCk7XG4gICAgICAgIHJldHVybiB7IHdvcmRJdGVtOiBjaG9zZW4sIGlzR29sZDogZmFsc2UgfTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBPdGhlcndpc2UgcGljayBhIHZhbGlkIHJoeW1pbmcgd29yZCBmb3Igb25lIG9mIHRoZSBhY3RpdmUgYmFyZ2VzIChwcmVmZXJyaW5nIGJhcmdlcyB3aXRoIG9wZW4gc2xvdHMpXG4gICAgY29uc3Qgb3BlbkJhcmdlcyA9IHRoaXMuYmFyZ2VzLmZpbHRlcihcbiAgICAgIChiKSA9PiBiLnN0YXRlID09PSAnZG9ja2VkJyAmJiBiLnNsb3RzLnNvbWUoKHMpID0+IHMuY3JhdGUgPT09IG51bGwpLFxuICAgICk7XG4gICAgY29uc3QgY2hvc2VuRmFtaWx5SWQgPVxuICAgICAgb3BlbkJhcmdlcy5sZW5ndGggPiAwXG4gICAgICAgID8gUGhhc2VyLlV0aWxzLkFycmF5LkdldFJhbmRvbShvcGVuQmFyZ2VzKS5mYW1pbHlJZFxuICAgICAgICA6IFBoYXNlci5VdGlscy5BcnJheS5HZXRSYW5kb20ocG9vbElkcyk7XG5cbiAgICBjb25zdCBmYW0gPSBXT1JEX0ZBTUlMSUVTW2Nob3NlbkZhbWlseUlkXSB8fCBXT1JEX0ZBTUlMSUVTWyctaWdodCddO1xuICAgIGNvbnN0IHdvcmRJdGVtID0gUGhhc2VyLlV0aWxzLkFycmF5LkdldFJhbmRvbShmYW0ud29yZHMpO1xuICAgIGNvbnN0IGlzR29sZCA9IE1hdGgucmFuZG9tKCkgPCB0aGlzLndhdmVEZWYuZ29sZENoYW5jZTtcbiAgICByZXR1cm4geyB3b3JkSXRlbSwgaXNHb2xkIH07XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ3JhdGVBdCh4OiBudW1iZXIsIGFsbG93R29sZCA9IHRydWUpOiB2b2lkIHtcbiAgICAvLyBBdm9pZCBvdmVybGFwcGluZyBleGlzdGluZyBjb252ZXlvciBjcmF0ZXNcbiAgICBjb25zdCBtaW5TcGFjaW5nID0gdGhpcy5sYXlvdXQuY3JhdGVTaXplICogMS4yNTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jcmF0ZXMpIHtcbiAgICAgIGlmIChjLnN0YXRlID09PSAnY29udmV5b3InICYmIE1hdGguYWJzKGMueCAtIHgpIDwgbWluU3BhY2luZykge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgcGlja2VkID0gdGhpcy5waWNrTmV4dFdvcmRJdGVtKCk7XG4gICAgY29uc3QgaXNHb2xkID0gYWxsb3dHb2xkICYmIHBpY2tlZC5pc0dvbGQ7XG4gICAgY29uc3QgaWNvblRleEtleSA9IGVuc3VyZUNyYXRlSWNvblRleHR1cmUodGhpcywgcGlja2VkLndvcmRJdGVtLmljb24pO1xuXG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHRoaXMubGF5b3V0LmNvbnZleW9yWSkuc2V0RGVwdGgoMjYpO1xuICAgIGNvbnN0IGJnU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCBpc0dvbGQgPyAnY3JhdGVfZ29sZCcgOiAnY3JhdGVfd29vZCcpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICBjb25zdCBpY29uU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgaWNvblRleEtleSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICBjb25zdCB3b3JkVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBwaWNrZWQud29yZEl0ZW0ud29yZCwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyMxNzI1MzYnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZmZmYmViJyxcbiAgICAgICAgcGFkZGluZzogeyBsZWZ0OiA2LCByaWdodDogNiwgdG9wOiAyLCBib3R0b206IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGxldCBnb2xkR2xvdzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYyB8IHVuZGVmaW5lZDtcbiAgICBpZiAoaXNHb2xkKSB7XG4gICAgICBnb2xkR2xvdyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCB0aGlzLmxheW91dC5jcmF0ZVNpemUgKiAwLjU2LCAweGZkZTA0NywgMC4yMik7XG4gICAgICBjb250YWluZXIuYWRkKGdvbGRHbG93KTtcbiAgICB9XG5cbiAgICBjb250YWluZXIuYWRkKFtiZ1Nwcml0ZSwgaWNvblNwcml0ZSwgd29yZFRleHRdKTtcblxuICAgIGNvbnN0IGNyYXRlOiBDcmF0ZUVudGl0eSA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRDcmF0ZUlkKyssXG4gICAgICB3b3JkSXRlbTogcGlja2VkLndvcmRJdGVtLFxuICAgICAgaXNHb2xkLFxuICAgICAgc3RhdGU6ICdjb252ZXlvcicsXG4gICAgICB4LFxuICAgICAgeTogdGhpcy5sYXlvdXQuY29udmV5b3JZLFxuICAgICAgdng6IDAsXG4gICAgICB2eTogMCxcbiAgICAgIHJldHVyblN0YXJ0WDogeCxcbiAgICAgIHJldHVyblN0YXJ0WTogdGhpcy5sYXlvdXQuY29udmV5b3JZLFxuICAgICAgcmV0dXJuVGFyZ2V0WDogeCxcbiAgICAgIHJldHVyblRhcmdldFk6IHRoaXMubGF5b3V0LmNvbnZleW9yWSxcbiAgICAgIHJldHVyblByb2dyZXNzOiAwLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgYmdTcHJpdGUsXG4gICAgICBpY29uU3ByaXRlLFxuICAgICAgd29yZFRleHQsXG4gICAgICBnb2xkR2xvdyxcbiAgICB9O1xuXG4gICAgdGhpcy5sYXlvdXRDcmF0ZVZpc3VhbHMoY3JhdGUpO1xuICAgIHRoaXMuY3JhdGVzLnB1c2goY3JhdGUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRDcmFuZVRhcmdldCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGFyZ2V0WCA9IFBoYXNlci5NYXRoLkNsYW1wKHgsIDM2LCB0aGlzLmxheW91dC53IC0gMzYpO1xuICAgIHRoaXMudGFyZ2V0WSA9IFBoYXNlci5NYXRoLkNsYW1wKHksIHRoaXMubGF5b3V0Lmh1ZEhlaWdodCArIDI0LCB0aGlzLmxheW91dC5oIC0gMjApO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTmVhcmVzdEdyYWJiYWJsZUNyYXRlKHg6IG51bWJlciwgeTogbnVtYmVyLCByYWRpdXM6IG51bWJlcik6IENyYXRlRW50aXR5IHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IENyYXRlRW50aXR5IHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gcmFkaXVzO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNyYXRlcykge1xuICAgICAgaWYgKGMuc3RhdGUgIT09ICdjb252ZXlvcicpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgZCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oeCwgeSwgYy54LCBjLnkpO1xuICAgICAgaWYgKGQgPD0gYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0ID0gYztcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwcml2YXRlIGZpbmRCYXJnZUF0KHg6IG51bWJlciwgeTogbnVtYmVyLCBwYWQgPSAxNik6IEJhcmdlRW50aXR5IHwgbnVsbCB7XG4gICAgY29uc3QgaGFsZlcgPSB0aGlzLmxheW91dC5iYXJnZVcgKiAwLjUgKyBwYWQ7XG4gICAgY29uc3QgaGFsZkggPSB0aGlzLmxheW91dC5iYXJnZUggKiAwLjUgKyBwYWQ7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYmFyZ2VzKSB7XG4gICAgICBpZiAoYi5zdGF0ZSAhPT0gJ2RvY2tlZCcpIGNvbnRpbnVlO1xuICAgICAgaWYgKE1hdGguYWJzKHggLSBiLngpIDw9IGhhbGZXICYmIE1hdGguYWJzKHkgLSBiLnkpIDw9IGhhbGZIKSB7XG4gICAgICAgIHJldHVybiBiO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlR3JhYk9yRHJvcEFjdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKCF0aGlzLmhlbGRDcmF0ZSkge1xuICAgICAgY29uc3QgaG9va1ggPSB0aGlzLmNyYW5lWCArIHRoaXMuc3dheVg7XG4gICAgICBjb25zdCBob29rWSA9IHRoaXMuY3JhbmVZICsgdGhpcy5zd2F5WTtcbiAgICAgIGNvbnN0IGNyYXRlID0gdGhpcy5maW5kTmVhcmVzdEdyYWJiYWJsZUNyYXRlKGhvb2tYLCBob29rWSwgdGhpcy5sYXlvdXQuY3JhdGVTaXplICogMS4wNSk7XG4gICAgICBpZiAoY3JhdGUpIHtcbiAgICAgICAgdGhpcy5ncmFiQ3JhdGUoY3JhdGUpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBob29rWCA9IHRoaXMuY3JhbmVYICsgdGhpcy5zd2F5WDtcbiAgICAgIGNvbnN0IGhvb2tZID0gdGhpcy5jcmFuZVkgKyB0aGlzLnN3YXlZO1xuICAgICAgY29uc3QgYmFyZ2UgPSB0aGlzLmZpbmRCYXJnZUF0KGhvb2tYLCBob29rWSwgMjgpO1xuICAgICAgaWYgKGJhcmdlKSB7XG4gICAgICAgIHRoaXMuZHJvcEhlbGRDcmF0ZU9uQmFyZ2UoYmFyZ2UpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yZXR1cm5IZWxkQ3JhdGVUb0NvbnZleW9yKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBncmFiQ3JhdGUoY3JhdGU6IENyYXRlRW50aXR5KTogdm9pZCB7XG4gICAgY3JhdGUuc3RhdGUgPSAnaGVsZCc7XG4gICAgY3JhdGUuY29udGFpbmVyLnNldERlcHRoKDUwKTtcbiAgICB0aGlzLmhlbGRDcmF0ZSA9IGNyYXRlO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZ3JhYicpO1xuICAgIHRoaXMuYXVkaW8udmlicmF0ZSgxNCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGNyYXRlLmNvbnRhaW5lcixcbiAgICAgIHNjYWxlOiAxLjA4LFxuICAgICAgZHVyYXRpb246IDExMCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZXR1cm5IZWxkQ3JhdGVUb0NvbnZleW9yKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5oZWxkQ3JhdGUpIHJldHVybjtcbiAgICBjb25zdCBjcmF0ZSA9IHRoaXMuaGVsZENyYXRlO1xuICAgIHRoaXMuaGVsZENyYXRlID0gbnVsbDtcbiAgICBjcmF0ZS5zdGF0ZSA9ICdyZXR1cm5pbmcnO1xuICAgIGNyYXRlLmNvbnRhaW5lci5zZXREZXB0aCgyOCk7XG4gICAgY3JhdGUucmV0dXJuU3RhcnRYID0gY3JhdGUueDtcbiAgICBjcmF0ZS5yZXR1cm5TdGFydFkgPSBjcmF0ZS55O1xuICAgIGNyYXRlLnJldHVyblRhcmdldFggPSBQaGFzZXIuTWF0aC5DbGFtcChjcmF0ZS54LCA3MCwgdGhpcy5sYXlvdXQudyAtIDkwKTtcbiAgICBjcmF0ZS5yZXR1cm5UYXJnZXRZID0gdGhpcy5sYXlvdXQuY29udmV5b3JZO1xuICAgIGNyYXRlLnJldHVyblByb2dyZXNzID0gMDtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Ryb3AnKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJvcEhlbGRDcmF0ZU9uQmFyZ2UoYmFyZ2U6IEJhcmdlRW50aXR5KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmhlbGRDcmF0ZSkgcmV0dXJuO1xuICAgIGNvbnN0IGNyYXRlID0gdGhpcy5oZWxkQ3JhdGU7XG4gICAgY29uc3Qgb3BlblNsb3QgPSBiYXJnZS5zbG90cy5maW5kKChzKSA9PiBzLmNyYXRlID09PSBudWxsKTtcbiAgICBpZiAoIW9wZW5TbG90KSB7XG4gICAgICB0aGlzLnJldHVybkhlbGRDcmF0ZVRvQ29udmV5b3IoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBpc01hdGNoID0gY3JhdGUud29yZEl0ZW0uZmFtaWx5SWQgPT09IGJhcmdlLmZhbWlseUlkO1xuICAgIGlmIChpc01hdGNoKSB7XG4gICAgICAvLyBDTEVBTiBSSFlNRSBNQVRDSCFcbiAgICAgIHRoaXMuaGVsZENyYXRlID0gbnVsbDtcbiAgICAgIGNyYXRlLnN0YXRlID0gJ3Nsb3R0ZWQnO1xuICAgICAgb3BlblNsb3QuY3JhdGUgPSBjcmF0ZTtcbiAgICAgIHRoaXMuY3JhdGVzU29ydGVkICs9IDE7XG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgICAgaWYgKHRoaXMuc3RyZWFrID4gdGhpcy5iZXN0U3RyZWFrKSB0aGlzLmJlc3RTdHJlYWsgPSB0aGlzLnN0cmVhaztcblxuICAgICAgY29uc3QgbXVsdCA9IE1hdGgubWluKDQsIDEgKyBNYXRoLmZsb29yKCh0aGlzLnN0cmVhayAtIDEpIC8gMykpO1xuICAgICAgY29uc3QgYmFzZVB0cyA9IGNyYXRlLmlzR29sZCA/IDIwMCA6IDEwMDtcbiAgICAgIGNvbnN0IGVhcm5lZCA9IGJhc2VQdHMgKiBtdWx0O1xuICAgICAgdGhpcy5zY29yZSArPSBlYXJuZWQ7XG4gICAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuYmVzdFNjb3JlKSB7XG4gICAgICAgIHRoaXMuYmVzdFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgICAgdm9pZCBzYXZlU3RhdGUoU0FWRV9LRVksIHsgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSB9KTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVwYXJlbnQgY3JhdGUgb250byBiYXJnZSBkZWNrIHNvIGl0IGJvYnMgJiBzYWlscyB3aXRoIHRoZSBiYXJnZVxuICAgICAgYmFyZ2Uuc2xvdHRlZENvbnRhaW5lci5hZGQoY3JhdGUuY29udGFpbmVyKTtcbiAgICAgIGNyYXRlLmNvbnRhaW5lci5zZXRQb3NpdGlvbihvcGVuU2xvdC5sb2NhbFgsIG9wZW5TbG90LmxvY2FsWSk7XG4gICAgICBjcmF0ZS5jb250YWluZXIuc2V0U2NhbGUoMC42KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGNyYXRlLmNvbnRhaW5lcixcbiAgICAgICAgc2NhbGU6IDAuODIsXG4gICAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeChjcmF0ZS5pc0dvbGQgPyAnZ29sZCcgOiAnbWF0Y2gnLCAxICsgTWF0aC5taW4oMC4yNCwgdGhpcy5zdHJlYWsgKiAwLjAzKSk7XG4gICAgICB0aGlzLmF1ZGlvLnZpYnJhdGUoMjApO1xuXG4gICAgICBjb25zdCB3b3JsZFggPSBiYXJnZS54ICsgb3BlblNsb3QubG9jYWxYO1xuICAgICAgY29uc3Qgd29ybGRZID0gYmFyZ2UueSArIG9wZW5TbG90LmxvY2FsWTtcbiAgICAgIHRoaXMuc3Bhd25DZWxlYnJhdGlvbkJ1cnN0KFxuICAgICAgICB3b3JsZFgsXG4gICAgICAgIHdvcmxkWSxcbiAgICAgICAgY3JhdGUuaXNHb2xkID8gMTYgOiAxMCxcbiAgICAgICAgY3JhdGUuaXNHb2xkID8gWzB4ZmRlMDQ3LCAweGY1OWUwYiwgMHhmZmZmZmZdIDogWzB4NGFkZTgwLCAweDM4YmRmOCwgMHhmZGUwNDddLFxuICAgICAgKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIHdvcmxkWCxcbiAgICAgICAgd29ybGRZIC0gMTgsXG4gICAgICAgIGNyYXRlLmlzR29sZCA/IGArJHtlYXJuZWR9IEdPTEQhYCA6IGArJHtlYXJuZWR9YCxcbiAgICAgICAgY3JhdGUuaXNHb2xkID8gJyNmZGUwNDcnIDogJyM4NmVmYWMnLFxuICAgICAgKTtcblxuICAgICAgdGhpcy5sYXlvdXRCYXJnZVZpc3VhbHMoYmFyZ2UpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkVGV4dCgpO1xuXG4gICAgICAvLyBDaGVjayBpZiBiYXJnZSBpcyBjb21wbGV0ZWx5IGxvYWRlZCAoV2hvbGUtQmFyZ2UgQ2xlYXJpbmcgQm9udXMhKVxuICAgICAgaWYgKGJhcmdlLnNsb3RzLmV2ZXJ5KChzKSA9PiBzLmNyYXRlICE9PSBudWxsKSkge1xuICAgICAgICB0aGlzLnRyaWdnZXJCYXJnZUNsZWFyKGJhcmdlKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gRk9HSE9STiBQRU5BTFRZIFx1MjAxNCBuZWFyLXJoeW1lLCBsb29rLWFsaWtlLCBvciB3cm9uZyBiYXJnZSFcbiAgICAgIHRoaXMuZm9naG9ybnMgKz0gMTtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZFRleHQoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZm9naG9ybicpO1xuICAgICAgdGhpcy5hdWRpby52aWJyYXRlKDQ1KTtcblxuICAgICAgYmFyZ2UuZmxhc2hUaW1lciA9IDAuNDU7XG4gICAgICBiYXJnZS5odWxsU3ByaXRlLnNldFRpbnQoMHhmZjQ0NDQpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuRklMTCk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA1KTtcblxuICAgICAgY29uc3Qgbm90ZSA9XG4gICAgICAgIGNyYXRlLndvcmRJdGVtLmRlY295Tm90ZSB8fFxuICAgICAgICBgXCIke2NyYXRlLndvcmRJdGVtLndvcmR9XCIgZG9lc24ndCByaHltZSB3aXRoICR7YmFyZ2UuZmFtaWx5SWR9IWA7XG4gICAgICB0aGlzLnNob3dUb2FzdChgSE9OSyEgJHtub3RlfWAsIDB4ZGMyNjI2LCAyLjUpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChiYXJnZS54LCBiYXJnZS55IC0gMjYsICdIT05LIScsICcjZmNhNWE1Jyk7XG5cbiAgICAgIC8vIFN3aW5nL2JvdW5jZSBjcmF0ZSBiYWNrIG9udG8gdGhlIGRvY2sgY29udmV5b3JcbiAgICAgIHRoaXMucmV0dXJuSGVsZENyYXRlVG9Db252ZXlvcigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckJhcmdlQ2xlYXIoYmFyZ2U6IEJhcmdlRW50aXR5KTogdm9pZCB7XG4gICAgYmFyZ2Uuc3RhdGUgPSAnc2FpbGluZ19vdXQnO1xuICAgIHRoaXMuYmFyZ2VzQ2xlYXJlZCArPSAxO1xuICAgIHRoaXMud2F2ZUJhcmdlc0NsZWFyZWQgKz0gMTtcbiAgICBjb25zdCBib251cyA9IDUwMDtcbiAgICB0aGlzLnNjb3JlICs9IGJvbnVzO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKFNBVkVfS0VZLCB7IGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUgfSk7XG4gICAgfVxuICAgIHRoaXMucmVmcmVzaEh1ZFRleHQoKTtcblxuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnYmFyZ2VDbGVhcicpO1xuICAgIHRoaXMuc3Bhd25DZWxlYnJhdGlvbkJ1cnN0KGJhcmdlLngsIGJhcmdlLnksIDI0LCBbMHhmZGUwNDcsIDB4MzhiZGY4LCAweDRhZGU4MCwgMHhmNDcyYjYsIDB4ZmZmZmZmXSk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChiYXJnZS54LCBiYXJnZS55IC0gMzQsIGArJHtib251c30gQkFSR0UgQ0xFQVIhYCwgJyNmZGUwNDcnKTtcblxuICAgIC8vIENoZWNrIGZvciB3YXZlIGFkdmFuY2VtZW50XG4gICAgbGV0IGFkdmFuY2VkV2F2ZSA9IGZhbHNlO1xuICAgIGlmICh0aGlzLndhdmVCYXJnZXNDbGVhcmVkID49IHRoaXMud2F2ZURlZi5iYXJnZXNUb0NsZWFyKSB7XG4gICAgICB0aGlzLndhdmUgKz0gMTtcbiAgICAgIHRoaXMud2F2ZUJhcmdlc0NsZWFyZWQgPSAwO1xuICAgICAgdGhpcy53YXZlRGVmID0gZ2V0V2F2ZURlZmluaXRpb24odGhpcy53YXZlKTtcbiAgICAgIGFkdmFuY2VkV2F2ZSA9IHRydWU7XG4gICAgICB0aGlzLnNob3dUb2FzdChgU0hJRlQgJHt0aGlzLndhdmV9OiAke3RoaXMud2F2ZURlZi50aXRsZX0hIE5ldyB3b3JkIGZhbWlsaWVzIWAsIDB4MDU5NjY5LCAzLjApO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkVGV4dCgpO1xuICAgIH1cblxuICAgIC8vIFNhaWwgb3V0IG5vcnRod2FyZCwgdGhlbiByZXBsYWNlIHdpdGggZnJlc2ggYmFyZ2VcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogYmFyZ2UsXG4gICAgICB5OiAtdGhpcy5sYXlvdXQuYmFyZ2VILFxuICAgICAgZHVyYXRpb246IDk1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW4nLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAvLyBEZXN0cm95IG9sZCBzbG90dGVkIGNyYXRlc1xuICAgICAgICBmb3IgKGNvbnN0IHMgb2YgYmFyZ2Uuc2xvdHMpIHtcbiAgICAgICAgICBpZiAocy5jcmF0ZSkge1xuICAgICAgICAgICAgY29uc3QgaWR4ID0gdGhpcy5jcmF0ZXMuaW5kZXhPZihzLmNyYXRlKTtcbiAgICAgICAgICAgIGlmIChpZHggPj0gMCkgdGhpcy5jcmF0ZXMuc3BsaWNlKGlkeCwgMSk7XG4gICAgICAgICAgICBzLmNyYXRlLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICAgICAgICBzLmNyYXRlID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgLy8gQXNzaWduIG5ldyB3b3JkIGZhbWlseSBmcm9tIGN1cnJlbnQgd2F2ZVxuICAgICAgICBiYXJnZS5mYW1pbHlJZCA9IHRoaXMud2F2ZURlZi5mYW1pbGllc1tiYXJnZS5iZXJ0aF07XG4gICAgICAgIGJhcmdlLnN0YXRlID0gJ3NhaWxpbmdfaW4nO1xuICAgICAgICBiYXJnZS55ID0gLXRoaXMubGF5b3V0LmJhcmdlSCAqIDAuOTtcbiAgICAgICAgdGhpcy5sYXlvdXRCYXJnZVZpc3VhbHMoYmFyZ2UpO1xuXG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogYmFyZ2UsXG4gICAgICAgICAgeTogYmFyZ2UuYmFzZVksXG4gICAgICAgICAgZHVyYXRpb246IDg1MCxcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgICBiYXJnZS5zdGF0ZSA9ICdkb2NrZWQnO1xuICAgICAgICAgICAgYmFyZ2UueSA9IGJhcmdlLmJhc2VZO1xuICAgICAgICAgIH0sXG4gICAgICAgIH0pO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIC8vIElmIHdhdmUgYWR2YW5jZWQsIHNtb290aGx5IHVwZGF0ZSBvdGhlciBkb2NrZWQgZW1wdHkgYmFyZ2VzJyBmYW1pbGllcyBvbiBuZXh0IGNsZWFyIG9yIGltbWVkaWF0ZWx5IGlmIGVtcHR5XG4gICAgaWYgKGFkdmFuY2VkV2F2ZSkge1xuICAgICAgZm9yIChjb25zdCBvdGhlciBvZiB0aGlzLmJhcmdlcykge1xuICAgICAgICBpZiAob3RoZXIgIT09IGJhcmdlICYmIG90aGVyLnN0YXRlID09PSAnZG9ja2VkJyAmJiBvdGhlci5zbG90cy5ldmVyeSgocykgPT4gcy5jcmF0ZSA9PT0gbnVsbCkpIHtcbiAgICAgICAgICBvdGhlci5mYW1pbHlJZCA9IHRoaXMud2F2ZURlZi5mYW1pbGllc1tvdGhlci5iZXJ0aF07XG4gICAgICAgICAgdGhpcy5sYXlvdXRCYXJnZVZpc3VhbHMob3RoZXIpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMC4wMDAxKSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXAsIHJlbWFpbmluZyk7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gMS4gQW5pbWF0ZSBoYXJib3Igd2F0ZXIgJiBzdW5saXQgd2F2ZSBoaWdobGlnaHRzXG4gICAgdGhpcy53YXRlclRpbGUudGlsZVBvc2l0aW9uWCArPSAxNCAqIGR0O1xuICAgIHRoaXMud2F0ZXJUaWxlLnRpbGVQb3NpdGlvblkgKz0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC43KSAqIDQgKiBkdDtcbiAgICB0aGlzLmRyYXdXYXZlSGlnaGxpZ2h0cygpO1xuXG4gICAgLy8gMi4gQW5pbWF0ZSBjb252ZXlvciBiZWx0XG4gICAgY29uc3QgYmVsdFNwZWVkID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyA/IHRoaXMud2F2ZURlZi5jb252ZXlvclNwZWVkIDogMzI7XG4gICAgdGhpcy5jb252ZXlvclNjcm9sbCA9ICh0aGlzLmNvbnZleW9yU2Nyb2xsICsgYmVsdFNwZWVkICogZHQpICUgMzY7XG4gICAgdGhpcy5kcmF3Q29udmV5b3JCZWx0KCk7XG5cbiAgICAvLyAzLiBCb2IgYmFyZ2VzICYgaGFuZGxlIGZvZ2hvcm4gZmxhc2hcbiAgICBmb3IgKGNvbnN0IGJhcmdlIG9mIHRoaXMuYmFyZ2VzKSB7XG4gICAgICBpZiAoYmFyZ2UuZmxhc2hUaW1lciA+IDApIHtcbiAgICAgICAgYmFyZ2UuZmxhc2hUaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKGJhcmdlLmZsYXNoVGltZXIgPD0gMCkge1xuICAgICAgICAgIGJhcmdlLmh1bGxTcHJpdGUuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGNvbnN0IGJvYlkgPSBiYXJnZS5zdGF0ZSA9PT0gJ2RvY2tlZCcgPyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjEgKyBiYXJnZS5ib2JQaGFzZSkgKiA0LjUgOiAwO1xuICAgICAgY29uc3QgYm9iUm90ID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS41ICsgYmFyZ2UuYm9iUGhhc2UpICogMC4wMTQ7XG4gICAgICBiYXJnZS5jb250YWluZXIuc2V0UG9zaXRpb24oYmFyZ2UueCwgYmFyZ2UueSArIGJvYlkpO1xuICAgICAgYmFyZ2UuY29udGFpbmVyLnNldFJvdGF0aW9uKGJvYlJvdCk7XG5cbiAgICAgIC8vIFdha2UgcmlwcGxlcyB3aGVuIHNhaWxpbmdcbiAgICAgIGJhcmdlLndha2VHZnguY2xlYXIoKTtcbiAgICAgIGlmIChiYXJnZS5zdGF0ZSAhPT0gJ2RvY2tlZCcpIHtcbiAgICAgICAgYmFyZ2Uud2FrZUdmeC5saW5lU3R5bGUoMywgMHhlMGY3ZmYsIDAuNzUpO1xuICAgICAgICBiYXJnZS53YWtlR2Z4LnN0cm9rZUVsbGlwc2UoMCwgTC5iYXJnZUggKiAwLjQyLCBMLmJhcmdlVyAqIDAuNiwgMTgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFNwYXduICYgbW92ZSBjcmF0ZXNcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5zcGF3blRpbWVyIC09IGR0O1xuICAgICAgY29uc3QgY29udmV5b3JDb3VudCA9IHRoaXMuY3JhdGVzLmZpbHRlcigoYykgPT4gYy5zdGF0ZSA9PT0gJ2NvbnZleW9yJykubGVuZ3RoO1xuICAgICAgaWYgKHRoaXMuc3Bhd25UaW1lciA8PSAwICYmIGNvbnZleW9yQ291bnQgPCA2KSB7XG4gICAgICAgIHRoaXMuc3Bhd25DcmF0ZUF0KC1MLmNyYXRlU2l6ZSAqIDAuNiwgdHJ1ZSk7XG4gICAgICAgIHRoaXMuc3Bhd25UaW1lciA9IHRoaXMud2F2ZURlZi5zcGF3bkludGVydmFsO1xuICAgICAgfVxuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmNyYXRlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY3JhdGVzW2ldO1xuICAgICAgaWYgKGMuc3RhdGUgPT09ICdjb252ZXlvcicpIHtcbiAgICAgICAgYy54ICs9IGJlbHRTcGVlZCAqIGR0O1xuICAgICAgICBjLnkgPSBMLmNvbnZleW9yWSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDYgKyBjLmlkKSAqIDEuMjtcbiAgICAgICAgYy5jb250YWluZXIuc2V0UG9zaXRpb24oYy54LCBjLnkpO1xuICAgICAgICBjLmNvbnRhaW5lci5zZXRTY2FsZSgxKTtcblxuICAgICAgICAvLyBHZW50bHkgZGVzcGF3bi9sb29wIHdoZW4gcmVhY2hpbmcgcmlnaHQgZW5kIG9mIGJlbHRcbiAgICAgICAgaWYgKGMueCA+IEwudyArIEwuY3JhdGVTaXplICogMC43NSkge1xuICAgICAgICAgIGMuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgICAgICB0aGlzLmNyYXRlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYy5zdGF0ZSA9PT0gJ3JldHVybmluZycpIHtcbiAgICAgICAgYy5yZXR1cm5Qcm9ncmVzcyA9IE1hdGgubWluKDEsIGMucmV0dXJuUHJvZ3Jlc3MgKyBkdCAqIDIuNik7XG4gICAgICAgIGNvbnN0IHQgPSBjLnJldHVyblByb2dyZXNzO1xuICAgICAgICBjb25zdCBhcmMgPSBNYXRoLnNpbih0ICogTWF0aC5QSSkgKiAtNDI7XG4gICAgICAgIGMueCA9IFBoYXNlci5NYXRoLkxpbmVhcihjLnJldHVyblN0YXJ0WCwgYy5yZXR1cm5UYXJnZXRYLCB0KTtcbiAgICAgICAgYy55ID0gUGhhc2VyLk1hdGguTGluZWFyKGMucmV0dXJuU3RhcnRZLCBjLnJldHVyblRhcmdldFksIHQpICsgYXJjO1xuICAgICAgICBjLmNvbnRhaW5lci5zZXRQb3NpdGlvbihjLngsIGMueSk7XG4gICAgICAgIGMuY29udGFpbmVyLnNldFNjYWxlKFBoYXNlci5NYXRoLkxpbmVhcigxLjA2LCAxLCB0KSk7XG4gICAgICAgIGlmIChjLnJldHVyblByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICBjLnN0YXRlID0gJ2NvbnZleW9yJztcbiAgICAgICAgICBjLnkgPSBMLmNvbnZleW9yWTtcbiAgICAgICAgICBjLmNvbnRhaW5lci5zZXREZXB0aCgyNik7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGMuZ29sZEdsb3cpIHtcbiAgICAgICAgYy5nb2xkR2xvdy5zZXRBbHBoYSgwLjE4ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNiArIGMuaWQpICogMC4xMik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNS4gS2V5Ym9hcmQgJiBHYW1lcGFkIGNyYW5lIHN0ZWVyaW5nXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuaGFuZGxlS2V5Ym9hcmRBbmRHYW1lcGFkKGR0KTtcbiAgICB9XG5cbiAgICAvLyA2LiBTbW9vdGggY3JhbmUga2luZW1hdGljcyArIHBlbmR1bHVtIHN3YXkgaW5lcnRpYVxuICAgIHRoaXMucHJldkNyYW5lWCA9IHRoaXMuY3JhbmVYO1xuICAgIHRoaXMucHJldkNyYW5lWSA9IHRoaXMuY3JhbmVZO1xuICAgIGNvbnN0IGZvbGxvd1JhdGUgPSAxIC0gTWF0aC5leHAoLTE0ICogZHQpO1xuICAgIHRoaXMuY3JhbmVYID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuY3JhbmVYLCB0aGlzLnRhcmdldFgsIGZvbGxvd1JhdGUpO1xuICAgIHRoaXMuY3JhbmVZID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuY3JhbmVZLCB0aGlzLnRhcmdldFksIGZvbGxvd1JhdGUpO1xuXG4gICAgY29uc3QgdnggPSBkdCA+IDAgPyAodGhpcy5jcmFuZVggLSB0aGlzLnByZXZDcmFuZVgpIC8gZHQgOiAwO1xuICAgIGNvbnN0IHZ5ID0gZHQgPiAwID8gKHRoaXMuY3JhbmVZIC0gdGhpcy5wcmV2Q3JhbmVZKSAvIGR0IDogMDtcblxuICAgIC8vIFNwcmluZy1kYW1wZXIgY2FibGUgcGVuZHVsdW0gc3dheVxuICAgIGNvbnN0IHNwcmluZ0sgPSA1MjtcbiAgICBjb25zdCBkYW1waW5nID0gOS41O1xuICAgIGNvbnN0IGRlc2lyZWRTd2F5WCA9IFBoYXNlci5NYXRoLkNsYW1wKC12eCAqIDAuMDMyLCAtMjQsIDI0KTtcbiAgICBjb25zdCBkZXNpcmVkU3dheVkgPSBQaGFzZXIuTWF0aC5DbGFtcCgtdnkgKiAwLjAyOCwgLTIwLCAyMCk7XG4gICAgdGhpcy5zd2F5VmVsWCArPSAoKGRlc2lyZWRTd2F5WCAtIHRoaXMuc3dheVgpICogc3ByaW5nSyAtIHRoaXMuc3dheVZlbFggKiBkYW1waW5nKSAqIGR0O1xuICAgIHRoaXMuc3dheVZlbFkgKz0gKChkZXNpcmVkU3dheVkgLSB0aGlzLnN3YXlZKSAqIHNwcmluZ0sgLSB0aGlzLnN3YXlWZWxZICogZGFtcGluZykgKiBkdDtcbiAgICB0aGlzLnN3YXlYICs9IHRoaXMuc3dheVZlbFggKiBkdDtcbiAgICB0aGlzLnN3YXlZICs9IHRoaXMuc3dheVZlbFkgKiBkdDtcblxuICAgIGNvbnN0IHRhcmdldEhvaXN0ID0gdGhpcy5oZWxkQ3JhdGUgPyAxIDogMDtcbiAgICB0aGlzLmhvaXN0SGVpZ2h0ID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuaG9pc3RIZWlnaHQsIHRhcmdldEhvaXN0LCAxIC0gTWF0aC5leHAoLTEyICogZHQpKTtcblxuICAgIGNvbnN0IGhvb2tYID0gdGhpcy5jcmFuZVggKyB0aGlzLnN3YXlYO1xuICAgIGNvbnN0IGhvb2tZID0gdGhpcy5jcmFuZVkgKyB0aGlzLnN3YXlZO1xuXG4gICAgaWYgKHRoaXMuaGVsZENyYXRlKSB7XG4gICAgICB0aGlzLmhlbGRDcmF0ZS54ID0gaG9va1g7XG4gICAgICB0aGlzLmhlbGRDcmF0ZS55ID0gaG9va1kgKyA2O1xuICAgICAgdGhpcy5oZWxkQ3JhdGUuY29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMuaGVsZENyYXRlLngsIHRoaXMuaGVsZENyYXRlLnkpO1xuICAgICAgdGhpcy5oZWxkQ3JhdGUuY29udGFpbmVyLnNldFJvdGF0aW9uKFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuc3dheVggKiAwLjAwOCwgLTAuMTgsIDAuMTgpKTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdTbmFwSGlnaGxpZ2h0cyhob29rWCwgaG9va1kpO1xuICAgIHRoaXMuZHJhd0NyYW5lVmlzdWFscygpO1xuXG4gICAgLy8gNy4gVG9hc3QgZmFkZSB0aW1lclxuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnRvYXN0VGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy50b2FzdFRpbWVyIDw9IDAuMzUgJiYgdGhpcy50b2FzdFRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLnRvYXN0Q29udGFpbmVyLnNldEFscGhhKHRoaXMudG9hc3RUaW1lciAvIDAuMzUpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnRvYXN0VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnRvYXN0Q29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlS2V5Ym9hcmRBbmRHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgZHggPSAwO1xuICAgIGxldCBkeSA9IDA7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlBPy5pc0Rvd24pIGR4IC09IDE7XG4gICAgaWYgKHRoaXMuY3Vyc29ycz8ucmlnaHQuaXNEb3duIHx8IHRoaXMua2V5RD8uaXNEb3duKSBkeCArPSAxO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LnVwLmlzRG93biB8fCB0aGlzLmtleVc/LmlzRG93bikgZHkgLT0gMTtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5kb3duLmlzRG93biB8fCB0aGlzLmtleVM/LmlzRG93bikgZHkgKz0gMTtcblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIGNvbnN0IHBhZHMgPSB0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAocGFkKSB7XG4gICAgICBpZiAoTWF0aC5hYnMocGFkLmF4ZXNbMF0pID4gMC4yKSBkeCArPSBwYWQuYXhlc1swXTtcbiAgICAgIGlmIChNYXRoLmFicyhwYWQuYXhlc1sxXSkgPiAwLjIpIGR5ICs9IHBhZC5heGVzWzFdO1xuICAgICAgY29uc3QgYVByZXNzZWQgPSBCb29sZWFuKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKTtcbiAgICAgIGlmIChhUHJlc3NlZCAmJiAhdGhpcy5nYW1lcGFkQWN0aW9uUHJldikge1xuICAgICAgICB0aGlzLmhhbmRsZUdyYWJPckRyb3BBY3Rpb24oKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZ2FtZXBhZEFjdGlvblByZXYgPSBhUHJlc3NlZDtcbiAgICB9XG5cbiAgICBpZiAoZHggIT09IDAgfHwgZHkgIT09IDApIHtcbiAgICAgIGNvbnN0IGxlbiA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChsZW4gPiAxKSB7XG4gICAgICAgIGR4IC89IGxlbjtcbiAgICAgICAgZHkgLz0gbGVuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc3BlZWQgPSBNYXRoLm1heCg0MjAsIHRoaXMubGF5b3V0LncgKiAwLjQ4KTtcbiAgICAgIHRoaXMuc2V0Q3JhbmVUYXJnZXQodGhpcy50YXJnZXRYICsgZHggKiBzcGVlZCAqIGR0LCB0aGlzLnRhcmdldFkgKyBkeSAqIHNwZWVkICogZHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1dhdmVIaWdobGlnaHRzKCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICB0aGlzLndhdmVIaWdobGlnaHRHZnguY2xlYXIoKTtcbiAgICB0aGlzLndhdmVIaWdobGlnaHRHZngubGluZVN0eWxlKDIuNSwgMHhmZmZmZmYsIDAuMjYpO1xuICAgIGNvbnN0IHJvd3MgPSA0O1xuICAgIGZvciAobGV0IHIgPSAwOyByIDwgcm93czsgcisrKSB7XG4gICAgICBjb25zdCB5ID0gTC5odWRIZWlnaHQgKyAyMiArICgoTC5kb2NrVG9wIC0gTC5odWRIZWlnaHQgLSA0MCkgKiByKSAvIHJvd3M7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IDU7IGMrKykge1xuICAgICAgICBjb25zdCB4ID0gKChjICogTC53ICogMC4yMiArIHRoaXMuZWxhcHNlZCAqICgxNiArIHIgKiAzKSArIHIgKiA3MCkgJSAoTC53ICsgODApKSAtIDQwO1xuICAgICAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjIgKyBjICsgcikgKiAzO1xuICAgICAgICB0aGlzLndhdmVIaWdobGlnaHRHZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIHRoaXMud2F2ZUhpZ2hsaWdodEdmeC5tb3ZlVG8oeCAtIDE2LCB5ICsgYm9iKTtcbiAgICAgICAgdGhpcy53YXZlSGlnaGxpZ2h0R2Z4LmxpbmVUbyh4LCB5IC0gMyArIGJvYik7XG4gICAgICAgIHRoaXMud2F2ZUhpZ2hsaWdodEdmeC5saW5lVG8oeCArIDE2LCB5ICsgYm9iKTtcbiAgICAgICAgdGhpcy53YXZlSGlnaGxpZ2h0R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb252ZXlvckJlbHQoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHRvcFkgPSBMLmNvbnZleW9yWSAtIEwuY29udmV5b3JIIC8gMjtcbiAgICB0aGlzLmNvbnZleW9yR2Z4LmNsZWFyKCk7XG5cbiAgICAvLyBCZWx0IHNoYWRvd1xuICAgIHRoaXMuY29udmV5b3JHZnguZmlsbFN0eWxlKDB4MmIxOTBkLCAwLjQpO1xuICAgIHRoaXMuY29udmV5b3JHZnguZmlsbFJvdW5kZWRSZWN0KDEyLCB0b3BZICsgNiwgTC53IC0gMjQsIEwuY29udmV5b3JILCAxMCk7XG5cbiAgICAvLyBCZWx0IHJ1YmJlciB0cmFja1xuICAgIHRoaXMuY29udmV5b3JHZnguZmlsbFN0eWxlKDB4MzM0MTU1LCAxKTtcbiAgICB0aGlzLmNvbnZleW9yR2Z4LmZpbGxSZWN0KDAsIHRvcFksIEwudywgTC5jb252ZXlvckgpO1xuXG4gICAgLy8gQW5pbWF0ZWQgcm9sbGluZyBzbGF0c1xuICAgIHRoaXMuY29udmV5b3JHZngubGluZVN0eWxlKDMsIDB4NDc1NTY5LCAwLjkpO1xuICAgIGZvciAobGV0IHN4ID0gLTM2ICsgdGhpcy5jb252ZXlvclNjcm9sbDsgc3ggPCBMLncgKyAzNjsgc3ggKz0gMzYpIHtcbiAgICAgIHRoaXMuY29udmV5b3JHZngubGluZUJldHdlZW4oc3gsIHRvcFkgKyA1LCBzeCwgdG9wWSArIEwuY29udmV5b3JIIC0gNSk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGRpcmVjdGlvbmFsIGNoZXZyb25zIGFsb25nIGNlbnRlclxuICAgIHRoaXMuY29udmV5b3JHZngubGluZVN0eWxlKDMsIDB4OTRhM2I4LCAwLjM1KTtcbiAgICBmb3IgKGxldCBjeCA9IC0zNiArIHRoaXMuY29udmV5b3JTY3JvbGwgKiAyOyBjeCA8IEwudyArIDM2OyBjeCArPSA5MCkge1xuICAgICAgdGhpcy5jb252ZXlvckdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuY29udmV5b3JHZngubW92ZVRvKGN4IC0gNywgTC5jb252ZXlvclkgLSA5KTtcbiAgICAgIHRoaXMuY29udmV5b3JHZngubGluZVRvKGN4ICsgNSwgTC5jb252ZXlvclkpO1xuICAgICAgdGhpcy5jb252ZXlvckdmeC5saW5lVG8oY3ggLSA3LCBMLmNvbnZleW9yWSArIDkpO1xuICAgICAgdGhpcy5jb252ZXlvckdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gVG9wICYgYm90dG9tIHllbGxvdy1zdGVlbCBndWlkZSByYWlsc1xuICAgIHRoaXMuY29udmV5b3JHZnguZmlsbFN0eWxlKDB4ZjU5ZTBiLCAxKTtcbiAgICB0aGlzLmNvbnZleW9yR2Z4LmZpbGxSZWN0KDAsIHRvcFkgLSA1LCBMLncsIDYpO1xuICAgIHRoaXMuY29udmV5b3JHZnguZmlsbFJlY3QoMCwgdG9wWSArIEwuY29udmV5b3JIIC0gMSwgTC53LCA2KTtcbiAgICB0aGlzLmNvbnZleW9yR2Z4LmxpbmVTdHlsZSgyLCAweDFlMjkzYiwgMC45KTtcbiAgICB0aGlzLmNvbnZleW9yR2Z4LmxpbmVCZXR3ZWVuKDAsIHRvcFkgLSA1LCBMLncsIHRvcFkgLSA1KTtcbiAgICB0aGlzLmNvbnZleW9yR2Z4LmxpbmVCZXR3ZWVuKDAsIHRvcFkgKyBMLmNvbnZleW9ySCArIDUsIEwudywgdG9wWSArIEwuY29udmV5b3JIICsgNSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTbmFwSGlnaGxpZ2h0cyhob29rWDogbnVtYmVyLCBob29rWTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zbmFwUmluZ0dmeC5jbGVhcigpO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgcHVsc2UgPSAwLjcyICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogOCkgKiAwLjI1O1xuXG4gICAgaWYgKCF0aGlzLmhlbGRDcmF0ZSkge1xuICAgICAgY29uc3QgdGFyZ2V0Q3JhdGUgPSB0aGlzLmZpbmROZWFyZXN0R3JhYmJhYmxlQ3JhdGUoaG9va1gsIGhvb2tZLCB0aGlzLmxheW91dC5jcmF0ZVNpemUgKiAxLjA1KTtcbiAgICAgIGlmICh0YXJnZXRDcmF0ZSkge1xuICAgICAgICB0aGlzLnNuYXBSaW5nR2Z4LmxpbmVTdHlsZSg0LCAweDM4YmRmOCwgcHVsc2UpO1xuICAgICAgICB0aGlzLnNuYXBSaW5nR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgICAgIHRhcmdldENyYXRlLnggLSB0aGlzLmxheW91dC5jcmF0ZVNpemUgKiAwLjU2LFxuICAgICAgICAgIHRhcmdldENyYXRlLnkgLSB0aGlzLmxheW91dC5jcmF0ZVNpemUgKiAwLjU2LFxuICAgICAgICAgIHRoaXMubGF5b3V0LmNyYXRlU2l6ZSAqIDEuMTIsXG4gICAgICAgICAgdGhpcy5sYXlvdXQuY3JhdGVTaXplICogMS4xMixcbiAgICAgICAgICAxMixcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgYmFyZ2UgPSB0aGlzLmZpbmRCYXJnZUF0KGhvb2tYLCBob29rWSwgMjgpO1xuICAgICAgaWYgKGJhcmdlKSB7XG4gICAgICAgIGNvbnN0IG9wZW5TbG90ID0gYmFyZ2Uuc2xvdHMuZmluZCgocykgPT4gcy5jcmF0ZSA9PT0gbnVsbCk7XG4gICAgICAgIGlmIChvcGVuU2xvdCkge1xuICAgICAgICAgIGNvbnN0IHN4ID0gYmFyZ2UueCArIG9wZW5TbG90LmxvY2FsWDtcbiAgICAgICAgICBjb25zdCBzeSA9IGJhcmdlLnkgKyBvcGVuU2xvdC5sb2NhbFk7XG4gICAgICAgICAgY29uc3Qgc2xvdFNpemUgPSB0aGlzLmxheW91dC5jcmF0ZVNpemUgKiAwLjk7XG4gICAgICAgICAgdGhpcy5zbmFwUmluZ0dmeC5saW5lU3R5bGUoNCwgMHhmZGUwNDcsIHB1bHNlKTtcbiAgICAgICAgICB0aGlzLnNuYXBSaW5nR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgICAgICAgc3ggLSBzbG90U2l6ZSAvIDIsXG4gICAgICAgICAgICBzeSAtIHNsb3RTaXplIC8gMixcbiAgICAgICAgICAgIHNsb3RTaXplLFxuICAgICAgICAgICAgc2xvdFNpemUsXG4gICAgICAgICAgICAxMCxcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q3JhbmVWaXN1YWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBob29rWCA9IHRoaXMuY3JhbmVYICsgdGhpcy5zd2F5WDtcbiAgICBjb25zdCBob29rWSA9IHRoaXMuY3JhbmVZICsgdGhpcy5zd2F5WTtcblxuICAgIC8vIDEuIERyb3Agc2hhZG93IGRpcmVjdGx5IGJlbmVhdGggaG9vay9jcmF0ZSBmb3IgdW5taXN0YWthYmxlIGRlcHRoIGFsaWdubWVudFxuICAgIGNvbnN0IHNoYWRvd09mZnNldFkgPSAxNCArIHRoaXMuaG9pc3RIZWlnaHQgKiAxNjtcbiAgICBjb25zdCBzaGFkb3dSYWRpdXMgPSAodGhpcy5oZWxkQ3JhdGUgPyBMLmNyYXRlU2l6ZSAqIDAuNDggOiBMLm1hZ25ldFNpemUgKiAwLjQ0KSAqICgxIC0gdGhpcy5ob2lzdEhlaWdodCAqIDAuMTQpO1xuICAgIHRoaXMuY3JhbmVTaGFkb3dHZnguY2xlYXIoKTtcbiAgICB0aGlzLmNyYW5lU2hhZG93R2Z4LmZpbGxTdHlsZSgweDA2MTkyOSwgMC4zNCk7XG4gICAgdGhpcy5jcmFuZVNoYWRvd0dmeC5maWxsRWxsaXBzZShob29rWCArIDUsIGhvb2tZICsgc2hhZG93T2Zmc2V0WSwgc2hhZG93UmFkaXVzICogMi4xLCBzaGFkb3dSYWRpdXMgKiAxLjQpO1xuXG4gICAgLy8gMi4gT3ZlcmhlYWQgY3JhbmUgZ2FudHJ5IGJvb20gZnJvbSBib3R0b20gcGllciByYWlsIHRvIGNyYW5lIHRyb2xsZXlcbiAgICBjb25zdCBiYXNlUmFpbFkgPSBMLmggLSA2O1xuICAgIHRoaXMuY3JhbmVBcm1HZnguY2xlYXIoKTtcbiAgICAvLyBTdGVlbCBib29tIHNoYWRvd1xuICAgIHRoaXMuY3JhbmVBcm1HZngubGluZVN0eWxlKDE0LCAweDBmMTcyYSwgMC4yMik7XG4gICAgdGhpcy5jcmFuZUFybUdmeC5saW5lQmV0d2Vlbih0aGlzLmNyYW5lWCArIDgsIGJhc2VSYWlsWSwgdGhpcy5jcmFuZVggKyA4LCB0aGlzLmNyYW5lWSArIDgpO1xuICAgIC8vIFllbGxvdyBzdGVlbCB0cnVzcyBnaXJkZXJcbiAgICB0aGlzLmNyYW5lQXJtR2Z4LmxpbmVTdHlsZSgxMiwgMHhlYWIzMDgsIDAuOTUpO1xuICAgIHRoaXMuY3JhbmVBcm1HZngubGluZUJldHdlZW4odGhpcy5jcmFuZVgsIGJhc2VSYWlsWSwgdGhpcy5jcmFuZVgsIHRoaXMuY3JhbmVZKTtcbiAgICB0aGlzLmNyYW5lQXJtR2Z4LmxpbmVTdHlsZSgzLCAweDFlMjkzYiwgMC44NSk7XG4gICAgdGhpcy5jcmFuZUFybUdmeC5saW5lQmV0d2Vlbih0aGlzLmNyYW5lWCAtIDYsIGJhc2VSYWlsWSwgdGhpcy5jcmFuZVggLSA2LCB0aGlzLmNyYW5lWSk7XG4gICAgdGhpcy5jcmFuZUFybUdmeC5saW5lQmV0d2Vlbih0aGlzLmNyYW5lWCArIDYsIGJhc2VSYWlsWSwgdGhpcy5jcmFuZVggKyA2LCB0aGlzLmNyYW5lWSk7XG5cbiAgICAvLyBTd2F5aW5nIHN0ZWVsIGNhYmxlIGNvbm5lY3RpbmcgdHJvbGxleSB0byBtYWduZXQgaGVhZFxuICAgIHRoaXMuY3JhbmVBcm1HZngubGluZVN0eWxlKDQsIDB4MzM0MTU1LCAxKTtcbiAgICB0aGlzLmNyYW5lQXJtR2Z4LmxpbmVCZXR3ZWVuKHRoaXMuY3JhbmVYLCB0aGlzLmNyYW5lWSwgaG9va1gsIGhvb2tZKTtcblxuICAgIC8vIFRyb2xsZXkgY2FycmlhZ2UgYXQgKGNyYW5lWCwgY3JhbmVZKVxuICAgIHRoaXMuY3JhbmVUcm9sbGV5R2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5jcmFuZVRyb2xsZXlHZnguZmlsbFN0eWxlKDB4MzM0MTU1LCAxKTtcbiAgICB0aGlzLmNyYW5lVHJvbGxleUdmeC5maWxsUm91bmRlZFJlY3QodGhpcy5jcmFuZVggLSAxNiwgdGhpcy5jcmFuZVkgLSAxMiwgMzIsIDI0LCA2KTtcbiAgICB0aGlzLmNyYW5lVHJvbGxleUdmeC5saW5lU3R5bGUoMi41LCAweGZhY2MxNSwgMSk7XG4gICAgdGhpcy5jcmFuZVRyb2xsZXlHZnguc3Ryb2tlUm91bmRlZFJlY3QodGhpcy5jcmFuZVggLSAxNiwgdGhpcy5jcmFuZVkgLSAxMiwgMzIsIDI0LCA2KTtcblxuICAgIC8vIE1hZ25ldCBzcHJpdGUgYXQgc3dheWluZyBob29rIHBvc2l0aW9uXG4gICAgdGhpcy5tYWduZXRTcHJpdGUuc2V0UG9zaXRpb24oaG9va1gsIGhvb2tZIC0gdGhpcy5ob2lzdEhlaWdodCAqIDYpO1xuICAgIHRoaXMubWFnbmV0U3ByaXRlLnNldFJvdGF0aW9uKFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuc3dheVggKiAwLjAxMiwgLTAuMjIsIDAuMjIpKTtcbiAgICB0aGlzLm1hZ25ldFNwcml0ZS5zZXRTY2FsZSgoTC5tYWduZXRTaXplIC8gMjU2KSAqICgxICsgdGhpcy5ob2lzdEhlaWdodCAqIDAuMDgpKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICB3YXZlOiB0aGlzLndhdmUsXG4gICAgICBiYXJnZXNDbGVhcmVkOiB0aGlzLmJhcmdlc0NsZWFyZWQsXG4gICAgICB3YXZlQmFyZ2VzQ2xlYXJlZDogdGhpcy53YXZlQmFyZ2VzQ2xlYXJlZCxcbiAgICAgIHdhdmVCYXJnZXNUYXJnZXQ6IHRoaXMud2F2ZURlZi5iYXJnZXNUb0NsZWFyLFxuICAgICAgY3JhdGVzU29ydGVkOiB0aGlzLmNyYXRlc1NvcnRlZCxcbiAgICAgIGZvZ2hvcm5zOiB0aGlzLmZvZ2hvcm5zLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8gPyB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA6IGZhbHNlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmNyYW5lWCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5jcmFuZVkpLFxuICAgICAgICBob2xkaW5nV29yZDogdGhpcy5oZWxkQ3JhdGUgPyB0aGlzLmhlbGRDcmF0ZS53b3JkSXRlbS53b3JkIDogbnVsbCxcbiAgICAgICAgaG9sZGluZ0ZhbWlseTogdGhpcy5oZWxkQ3JhdGUgPyB0aGlzLmhlbGRDcmF0ZS53b3JkSXRlbS5mYW1pbHlJZCA6IG51bGwsXG4gICAgICB9LFxuICAgICAgYWN0aXZlQmFyZ2VzOiB0aGlzLmJhcmdlcy5tYXAoKGIpID0+ICh7XG4gICAgICAgIGJlcnRoOiBiLmJlcnRoLFxuICAgICAgICBmYW1pbHlJZDogYi5mYW1pbHlJZCxcbiAgICAgICAgZmlsbGVkOiBiLnNsb3RzLmZpbHRlcigocykgPT4gcy5jcmF0ZSAhPT0gbnVsbCkubGVuZ3RoLFxuICAgICAgICBjYXBhY2l0eTogYi5zbG90cy5sZW5ndGgsXG4gICAgICAgIHN0YXRlOiBiLnN0YXRlLFxuICAgICAgfSkpLFxuICAgICAgYWN0aXZlQ3JhdGVzOiB0aGlzLmNyYXRlcy5maWx0ZXIoKGMpID0+IGMuc3RhdGUgPT09ICdjb252ZXlvcicpLmxlbmd0aCxcbiAgICB9O1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBXYXZlRGVmaW5pdGlvbiwgV29yZEZhbWlseSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkRfRkFNSUxJRVM6IFJlY29yZDxzdHJpbmcsIFdvcmRGYW1pbHk+ID0ge1xuICAnLWlnaHQnOiB7XG4gICAgaWQ6ICctaWdodCcsXG4gICAgbGFiZWw6ICctaWdodCcsXG4gICAgYWNjZW50Q29sb3I6IDB4ZTg0YTQzLFxuICAgIGJhbm5lckhleDogJyNlODRhNDMnLFxuICAgIHdvcmRzOiBbXG4gICAgICB7IHdvcmQ6ICdsaWdodCcsIGZhbWlseUlkOiAnLWlnaHQnLCBpY29uOiAnbGlnaHQnIH0sXG4gICAgICB7IHdvcmQ6ICduaWdodCcsIGZhbWlseUlkOiAnLWlnaHQnLCBpY29uOiAnbmlnaHQnIH0sXG4gICAgICB7IHdvcmQ6ICdraXRlJywgZmFtaWx5SWQ6ICctaWdodCcsIGljb246ICdraXRlJyB9LFxuICAgICAgeyB3b3JkOiAnYnJpZ2h0JywgZmFtaWx5SWQ6ICctaWdodCcsIGljb246ICdicmlnaHQnIH0sXG4gICAgICB7IHdvcmQ6ICdrbmlnaHQnLCBmYW1pbHlJZDogJy1pZ2h0JywgaWNvbjogJ2tuaWdodCcgfSxcbiAgICBdLFxuICAgIGRlY295czogW1xuICAgICAge1xuICAgICAgICB3b3JkOiAnZWlnaHQnLFxuICAgICAgICBmYW1pbHlJZDogJ2RlY295JyxcbiAgICAgICAgaWNvbjogJ2VpZ2h0JyxcbiAgICAgICAgZGVjb3lOb3RlOiAnXCJlaWdodFwiIHNvdW5kcyBsaWtlIC1hdGUsIG5vdCAtaWdodCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd29yZDogJ3dlaWdodCcsXG4gICAgICAgIGZhbWlseUlkOiAnZGVjb3knLFxuICAgICAgICBpY29uOiAnd2VpZ2h0JyxcbiAgICAgICAgZGVjb3lOb3RlOiAnXCJ3ZWlnaHRcIiBzb3VuZHMgbGlrZSAtYXRlLCBub3QgLWlnaHQhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAgJy1ha2UnOiB7XG4gICAgaWQ6ICctYWtlJyxcbiAgICBsYWJlbDogJy1ha2UnLFxuICAgIGFjY2VudENvbG9yOiAweDJiODJkOSxcbiAgICBiYW5uZXJIZXg6ICcjMmI4MmQ5JyxcbiAgICB3b3JkczogW1xuICAgICAgeyB3b3JkOiAnY2FrZScsIGZhbWlseUlkOiAnLWFrZScsIGljb246ICdjYWtlJyB9LFxuICAgICAgeyB3b3JkOiAnc25ha2UnLCBmYW1pbHlJZDogJy1ha2UnLCBpY29uOiAnc25ha2UnIH0sXG4gICAgICB7IHdvcmQ6ICdsYWtlJywgZmFtaWx5SWQ6ICctYWtlJywgaWNvbjogJ2xha2UnIH0sXG4gICAgICB7IHdvcmQ6ICdyYWtlJywgZmFtaWx5SWQ6ICctYWtlJywgaWNvbjogJ3Jha2UnIH0sXG4gICAgICB7IHdvcmQ6ICdiYWtlJywgZmFtaWx5SWQ6ICctYWtlJywgaWNvbjogJ2Jha2UnIH0sXG4gICAgXSxcbiAgICBkZWNveXM6IFtcbiAgICAgIHtcbiAgICAgICAgd29yZDogJ2hhdmUnLFxuICAgICAgICBmYW1pbHlJZDogJ2RlY295JyxcbiAgICAgICAgaWNvbjogJ2hhdmUnLFxuICAgICAgICBkZWNveU5vdGU6ICdcImhhdmVcIiBkb2VzIG5vdCByaHltZSB3aXRoIC1ha2UhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmQ6ICdzYWlkJyxcbiAgICAgICAgZmFtaWx5SWQ6ICdkZWNveScsXG4gICAgICAgIGljb246ICdzYWlkJyxcbiAgICAgICAgZGVjb3lOb3RlOiAnXCJzYWlkXCIgZG9lcyBub3Qgcmh5bWUgd2l0aCAtYWtlIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gICctb3duJzoge1xuICAgIGlkOiAnLW93bicsXG4gICAgbGFiZWw6ICctb3duJyxcbiAgICBhY2NlbnRDb2xvcjogMHgxY2EzODIsXG4gICAgYmFubmVySGV4OiAnIzFjYTM4MicsXG4gICAgd29yZHM6IFtcbiAgICAgIHsgd29yZDogJ2Nyb3duJywgZmFtaWx5SWQ6ICctb3duJywgaWNvbjogJ2Nyb3duJyB9LFxuICAgICAgeyB3b3JkOiAnY2xvd24nLCBmYW1pbHlJZDogJy1vd24nLCBpY29uOiAnY2xvd24nIH0sXG4gICAgICB7IHdvcmQ6ICd0b3duJywgZmFtaWx5SWQ6ICctb3duJywgaWNvbjogJ3Rvd24nIH0sXG4gICAgICB7IHdvcmQ6ICdnb3duJywgZmFtaWx5SWQ6ICctb3duJywgaWNvbjogJ2dvd24nIH0sXG4gICAgICB7IHdvcmQ6ICdkb3duJywgZmFtaWx5SWQ6ICctb3duJywgaWNvbjogJ2Rvd24nIH0sXG4gICAgXSxcbiAgICBkZWNveXM6IFtcbiAgICAgIHtcbiAgICAgICAgd29yZDogJ3Nub3cnLFxuICAgICAgICBmYW1pbHlJZDogJ2RlY295JyxcbiAgICAgICAgaWNvbjogJ3Nub3cnLFxuICAgICAgICBkZWNveU5vdGU6ICdcInNub3dcIiBlbmRzIGluIC1vaCwgbm90IC1vd24hJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmQ6ICdjcm93JyxcbiAgICAgICAgZmFtaWx5SWQ6ICdkZWNveScsXG4gICAgICAgIGljb246ICdjcm93JyxcbiAgICAgICAgZGVjb3lOb3RlOiAnXCJjcm93XCIgZW5kcyBpbiAtb2gsIG5vdCAtb3duIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gICctYXQnOiB7XG4gICAgaWQ6ICctYXQnLFxuICAgIGxhYmVsOiAnLWF0JyxcbiAgICBhY2NlbnRDb2xvcjogMHhlODRhNDMsXG4gICAgYmFubmVySGV4OiAnI2U4NGE0MycsXG4gICAgd29yZHM6IFtcbiAgICAgIHsgd29yZDogJ2NhdCcsIGZhbWlseUlkOiAnLWF0JywgaWNvbjogJ2NhdCcgfSxcbiAgICAgIHsgd29yZDogJ2hhdCcsIGZhbWlseUlkOiAnLWF0JywgaWNvbjogJ2hhdCcgfSxcbiAgICAgIHsgd29yZDogJ2JhdCcsIGZhbWlseUlkOiAnLWF0JywgaWNvbjogJ2JhdCcgfSxcbiAgICAgIHsgd29yZDogJ21hdCcsIGZhbWlseUlkOiAnLWF0JywgaWNvbjogJ21hdCcgfSxcbiAgICAgIHsgd29yZDogJ3JhdCcsIGZhbWlseUlkOiAnLWF0JywgaWNvbjogJ3JhdCcgfSxcbiAgICBdLFxuICAgIGRlY295czogW1xuICAgICAge1xuICAgICAgICB3b3JkOiAnY2FyJyxcbiAgICAgICAgZmFtaWx5SWQ6ICdkZWNveScsXG4gICAgICAgIGljb246ICdjYXInLFxuICAgICAgICBkZWNveU5vdGU6ICdcImNhclwiIGVuZHMgaW4gLWFyLCBub3QgLWF0IScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JkOiAnY2FwJyxcbiAgICAgICAgZmFtaWx5SWQ6ICdkZWNveScsXG4gICAgICAgIGljb246ICdjYXAnLFxuICAgICAgICBkZWNveU5vdGU6ICdcImNhcFwiIGVuZHMgaW4gLWFwLCBub3QgLWF0IScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gICctb3AnOiB7XG4gICAgaWQ6ICctb3AnLFxuICAgIGxhYmVsOiAnLW9wJyxcbiAgICBhY2NlbnRDb2xvcjogMHgyYjgyZDksXG4gICAgYmFubmVySGV4OiAnIzJiODJkOScsXG4gICAgd29yZHM6IFtcbiAgICAgIHsgd29yZDogJ2hvcCcsIGZhbWlseUlkOiAnLW9wJywgaWNvbjogJ2hvcCcgfSxcbiAgICAgIHsgd29yZDogJ21vcCcsIGZhbWlseUlkOiAnLW9wJywgaWNvbjogJ21vcCcgfSxcbiAgICAgIHsgd29yZDogJ3RvcCcsIGZhbWlseUlkOiAnLW9wJywgaWNvbjogJ3RvcCcgfSxcbiAgICAgIHsgd29yZDogJ3BvcCcsIGZhbWlseUlkOiAnLW9wJywgaWNvbjogJ3BvcCcgfSxcbiAgICAgIHsgd29yZDogJ3N0b3AnLCBmYW1pbHlJZDogJy1vcCcsIGljb246ICdzdG9wJyB9LFxuICAgIF0sXG4gICAgZGVjb3lzOiBbXG4gICAgICB7XG4gICAgICAgIHdvcmQ6ICdkb2cnLFxuICAgICAgICBmYW1pbHlJZDogJ2RlY295JyxcbiAgICAgICAgaWNvbjogJ2RvZycsXG4gICAgICAgIGRlY295Tm90ZTogJ1wiZG9nXCIgZW5kcyBpbiAtb2csIG5vdCAtb3AhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmQ6ICdib3gnLFxuICAgICAgICBmYW1pbHlJZDogJ2RlY295JyxcbiAgICAgICAgaWNvbjogJ2JveCcsXG4gICAgICAgIGRlY295Tm90ZTogJ1wiYm94XCIgZW5kcyBpbiAtb3gsIG5vdCAtb3AhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAgJy11Zyc6IHtcbiAgICBpZDogJy11ZycsXG4gICAgbGFiZWw6ICctdWcnLFxuICAgIGFjY2VudENvbG9yOiAweDFjYTM4MixcbiAgICBiYW5uZXJIZXg6ICcjMWNhMzgyJyxcbiAgICB3b3JkczogW1xuICAgICAgeyB3b3JkOiAnYnVnJywgZmFtaWx5SWQ6ICctdWcnLCBpY29uOiAnYnVnJyB9LFxuICAgICAgeyB3b3JkOiAnbXVnJywgZmFtaWx5SWQ6ICctdWcnLCBpY29uOiAnbXVnJyB9LFxuICAgICAgeyB3b3JkOiAncnVnJywgZmFtaWx5SWQ6ICctdWcnLCBpY29uOiAncnVnJyB9LFxuICAgICAgeyB3b3JkOiAnanVnJywgZmFtaWx5SWQ6ICctdWcnLCBpY29uOiAnanVnJyB9LFxuICAgICAgeyB3b3JkOiAnaHVnJywgZmFtaWx5SWQ6ICctdWcnLCBpY29uOiAnaHVnJyB9LFxuICAgIF0sXG4gICAgZGVjb3lzOiBbXG4gICAgICB7XG4gICAgICAgIHdvcmQ6ICdzdW4nLFxuICAgICAgICBmYW1pbHlJZDogJ2RlY295JyxcbiAgICAgICAgaWNvbjogJ3N1bicsXG4gICAgICAgIGRlY295Tm90ZTogJ1wic3VuXCIgZW5kcyBpbiAtdW4sIG5vdCAtdWchJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmQ6ICdjdXAnLFxuICAgICAgICBmYW1pbHlJZDogJ2RlY295JyxcbiAgICAgICAgaWNvbjogJ2N1cCcsXG4gICAgICAgIGRlY295Tm90ZTogJ1wiY3VwXCIgZW5kcyBpbiAtdXAsIG5vdCAtdWchJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAgJy1pbic6IHtcbiAgICBpZDogJy1pbicsXG4gICAgbGFiZWw6ICctaW4nLFxuICAgIGFjY2VudENvbG9yOiAweGU4NGE0MyxcbiAgICBiYW5uZXJIZXg6ICcjZTg0YTQzJyxcbiAgICB3b3JkczogW1xuICAgICAgeyB3b3JkOiAncGluJywgZmFtaWx5SWQ6ICctaW4nLCBpY29uOiAncGluJyB9LFxuICAgICAgeyB3b3JkOiAnZmluJywgZmFtaWx5SWQ6ICctaW4nLCBpY29uOiAnZmluJyB9LFxuICAgICAgeyB3b3JkOiAnYmluJywgZmFtaWx5SWQ6ICctaW4nLCBpY29uOiAnYmluJyB9LFxuICAgICAgeyB3b3JkOiAnd2luJywgZmFtaWx5SWQ6ICctaW4nLCBpY29uOiAnd2luJyB9LFxuICAgICAgeyB3b3JkOiAndGluJywgZmFtaWx5SWQ6ICctaW4nLCBpY29uOiAndGluJyB9LFxuICAgIF0sXG4gICAgZGVjb3lzOiBbXG4gICAgICB7XG4gICAgICAgIHdvcmQ6ICdwaW5lJyxcbiAgICAgICAgZmFtaWx5SWQ6ICdkZWNveScsXG4gICAgICAgIGljb246ICdwaW5lJyxcbiAgICAgICAgZGVjb3lOb3RlOiAnXCJwaW5lXCIgaGFzIGEgbG9uZyBJLCBub3QgLWluIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gICctZWQnOiB7XG4gICAgaWQ6ICctZWQnLFxuICAgIGxhYmVsOiAnLWVkJyxcbiAgICBhY2NlbnRDb2xvcjogMHgyYjgyZDksXG4gICAgYmFubmVySGV4OiAnIzJiODJkOScsXG4gICAgd29yZHM6IFtcbiAgICAgIHsgd29yZDogJ2JlZCcsIGZhbWlseUlkOiAnLWVkJywgaWNvbjogJ2JlZCcgfSxcbiAgICAgIHsgd29yZDogJ3JlZCcsIGZhbWlseUlkOiAnLWVkJywgaWNvbjogJ3JlZCcgfSxcbiAgICAgIHsgd29yZDogJ3NsZWQnLCBmYW1pbHlJZDogJy1lZCcsIGljb246ICdzbGVkJyB9LFxuICAgICAgeyB3b3JkOiAnc2hlZCcsIGZhbWlseUlkOiAnLWVkJywgaWNvbjogJ3NoZWQnIH0sXG4gICAgXSxcbiAgICBkZWNveXM6IFtcbiAgICAgIHtcbiAgICAgICAgd29yZDogJ2JlYWQnLFxuICAgICAgICBmYW1pbHlJZDogJ2RlY295JyxcbiAgICAgICAgaWNvbjogJ2JlYWQnLFxuICAgICAgICBkZWNveU5vdGU6ICdcImJlYWRcIiBoYXMgYSBsb25nIEUsIG5vdCAtZWQhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAgJy1hbic6IHtcbiAgICBpZDogJy1hbicsXG4gICAgbGFiZWw6ICctYW4nLFxuICAgIGFjY2VudENvbG9yOiAweDFjYTM4MixcbiAgICBiYW5uZXJIZXg6ICcjMWNhMzgyJyxcbiAgICB3b3JkczogW1xuICAgICAgeyB3b3JkOiAnZmFuJywgZmFtaWx5SWQ6ICctYW4nLCBpY29uOiAnZmFuJyB9LFxuICAgICAgeyB3b3JkOiAndmFuJywgZmFtaWx5SWQ6ICctYW4nLCBpY29uOiAndmFuJyB9LFxuICAgICAgeyB3b3JkOiAncGFuJywgZmFtaWx5SWQ6ICctYW4nLCBpY29uOiAncGFuJyB9LFxuICAgICAgeyB3b3JkOiAnY2FuJywgZmFtaWx5SWQ6ICctYW4nLCBpY29uOiAnY2FuJyB9LFxuICAgIF0sXG4gICAgZGVjb3lzOiBbXG4gICAgICB7XG4gICAgICAgIHdvcmQ6ICdhbnQnLFxuICAgICAgICBmYW1pbHlJZDogJ2RlY295JyxcbiAgICAgICAgaWNvbjogJ2FudCcsXG4gICAgICAgIGRlY295Tm90ZTogJ1wiYW50XCIgZW5kcyBpbiAtbnQsIG5vdCAtYW4hJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBXQVZFX0RFRklOSVRJT05TOiBXYXZlRGVmaW5pdGlvbltdID0gW1xuICB7XG4gICAgd2F2ZU51bWJlcjogMSxcbiAgICB0aXRsZTogJ01vcm5pbmcgU2hpZnQnLFxuICAgIGZhbWlsaWVzOiBbJy1pZ2h0JywgJy1ha2UnLCAnLW93biddLFxuICAgIGNvbnZleW9yU3BlZWQ6IDU0LFxuICAgIHNwYXduSW50ZXJ2YWw6IDIuOCxcbiAgICBkZWNveUNoYW5jZTogMC4yMixcbiAgICBnb2xkQ2hhbmNlOiAwLjE0LFxuICAgIGJhcmdlc1RvQ2xlYXI6IDMsXG4gIH0sXG4gIHtcbiAgICB3YXZlTnVtYmVyOiAyLFxuICAgIHRpdGxlOiAnTWlkZGF5IFRpZGUnLFxuICAgIGZhbWlsaWVzOiBbJy1hdCcsICctb3AnLCAnLXVnJ10sXG4gICAgY29udmV5b3JTcGVlZDogNjIsXG4gICAgc3Bhd25JbnRlcnZhbDogMi41LFxuICAgIGRlY295Q2hhbmNlOiAwLjI0LFxuICAgIGdvbGRDaGFuY2U6IDAuMTYsXG4gICAgYmFyZ2VzVG9DbGVhcjogMyxcbiAgfSxcbiAge1xuICAgIHdhdmVOdW1iZXI6IDMsXG4gICAgdGl0bGU6ICdHb2xkZW4gU3Vuc2V0JyxcbiAgICBmYW1pbGllczogWyctaW4nLCAnLWVkJywgJy1hbiddLFxuICAgIGNvbnZleW9yU3BlZWQ6IDcwLFxuICAgIHNwYXduSW50ZXJ2YWw6IDIuMyxcbiAgICBkZWNveUNoYW5jZTogMC4yNSxcbiAgICBnb2xkQ2hhbmNlOiAwLjE4LFxuICAgIGJhcmdlc1RvQ2xlYXI6IDMsXG4gIH0sXG4gIHtcbiAgICB3YXZlTnVtYmVyOiA0LFxuICAgIHRpdGxlOiAnSGFyYm9yIE1hc3RlcicsXG4gICAgZmFtaWxpZXM6IFsnLWlnaHQnLCAnLWF0JywgJy11ZyddLFxuICAgIGNvbnZleW9yU3BlZWQ6IDc2LFxuICAgIHNwYXduSW50ZXJ2YWw6IDIuMTUsXG4gICAgZGVjb3lDaGFuY2U6IDAuMjYsXG4gICAgZ29sZENoYW5jZTogMC4yLFxuICAgIGJhcmdlc1RvQ2xlYXI6IDQsXG4gIH0sXG4gIHtcbiAgICB3YXZlTnVtYmVyOiA1LFxuICAgIHRpdGxlOiAnQ2FwdGFpbiBSdXNoJyxcbiAgICBmYW1pbGllczogWyctYWtlJywgJy1vd24nLCAnLW9wJ10sXG4gICAgY29udmV5b3JTcGVlZDogODIsXG4gICAgc3Bhd25JbnRlcnZhbDogMi4wLFxuICAgIGRlY295Q2hhbmNlOiAwLjI4LFxuICAgIGdvbGRDaGFuY2U6IDAuMjIsXG4gICAgYmFyZ2VzVG9DbGVhcjogNCxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRXYXZlRGVmaW5pdGlvbih3YXZlTnVtYmVyOiBudW1iZXIpOiBXYXZlRGVmaW5pdGlvbiB7XG4gIGlmICh3YXZlTnVtYmVyIDw9IFdBVkVfREVGSU5JVElPTlMubGVuZ3RoKSB7XG4gICAgcmV0dXJuIFdBVkVfREVGSU5JVElPTlNbd2F2ZU51bWJlciAtIDFdO1xuICB9XG4gIGNvbnN0IGFsbElkcyA9IE9iamVjdC5rZXlzKFdPUkRfRkFNSUxJRVMpO1xuICBjb25zdCBvZmZzZXQgPSAod2F2ZU51bWJlciAqIDIpICUgYWxsSWRzLmxlbmd0aDtcbiAgY29uc3QgZjAgPSBhbGxJZHNbb2Zmc2V0ICUgYWxsSWRzLmxlbmd0aF07XG4gIGNvbnN0IGYxID0gYWxsSWRzWyhvZmZzZXQgKyAzKSAlIGFsbElkcy5sZW5ndGhdO1xuICBjb25zdCBmMiA9IGFsbElkc1sob2Zmc2V0ICsgNikgJSBhbGxJZHMubGVuZ3RoXTtcbiAgcmV0dXJuIHtcbiAgICB3YXZlTnVtYmVyLFxuICAgIHRpdGxlOiBgSGFyYm9yIFNoaWZ0ICR7d2F2ZU51bWJlcn1gLFxuICAgIGZhbWlsaWVzOiBbZjAsIGYxLCBmMl0sXG4gICAgY29udmV5b3JTcGVlZDogTWF0aC5taW4oMTA0LCA4MiArICh3YXZlTnVtYmVyIC0gNSkgKiA0KSxcbiAgICBzcGF3bkludGVydmFsOiBNYXRoLm1heCgxLjY1LCAyLjAgLSAod2F2ZU51bWJlciAtIDUpICogMC4wNiksXG4gICAgZGVjb3lDaGFuY2U6IDAuMjgsXG4gICAgZ29sZENoYW5jZTogMC4yNCxcbiAgICBiYXJnZXNUb0NsZWFyOiA0LFxuICB9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuLyoqXG4gKiBHZW5lcmF0ZXMgYW5kIGNhY2hlcyBjcmlzcCAxMjh4MTI4IHN0b3J5Ym9vay1zdHlsZSB2ZWN0b3IgaWxsdXN0cmF0aW9uc1xuICogZm9yIGVhY2ggUHJlLUsgdG8gR3JhZGUgMSB2b2NhYnVsYXJ5IHdvcmQgc28gZXZlcnkgY3JhdGUncyBwaWN0dXJlIGlzXG4gKiB1bm1pc3Rha2FibGUgYW5kIGhpZ2gtY29udHJhc3QuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBlbnN1cmVDcmF0ZUljb25UZXh0dXJlKHNjZW5lOiBQaGFzZXIuU2NlbmUsIGljb25LZXk6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IHRleEtleSA9IGBpY29uXyR7aWNvbktleX1gO1xuICBpZiAoc2NlbmUudGV4dHVyZXMuZXhpc3RzKHRleEtleSkpIHtcbiAgICByZXR1cm4gdGV4S2V5O1xuICB9XG5cbiAgY29uc3Qgc2l6ZSA9IDEyODtcbiAgY29uc3QgY2FudmFzVGV4ID0gc2NlbmUudGV4dHVyZXMuY3JlYXRlQ2FudmFzKHRleEtleSwgc2l6ZSwgc2l6ZSk7XG4gIGlmICghY2FudmFzVGV4KSByZXR1cm4gdGV4S2V5O1xuICBjb25zdCBjdHggPSBjYW52YXNUZXguZ2V0Q29udGV4dCgpO1xuICBjdHguY2xlYXJSZWN0KDAsIDAsIHNpemUsIHNpemUpO1xuICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG5cbiAgZHJhd0ljb24oY3R4LCBpY29uS2V5KTtcbiAgY2FudmFzVGV4LnJlZnJlc2goKTtcbiAgcmV0dXJuIHRleEtleTtcbn1cblxuZnVuY3Rpb24gZHJhd0ljb24oY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGtleTogc3RyaW5nKTogdm9pZCB7XG4gIGNvbnN0IGluayA9ICcjMjQzMDQwJztcblxuICBjb25zdCBjaXJjbGUgPSAoeDogbnVtYmVyLCB5OiBudW1iZXIsIHI6IG51bWJlciwgZmlsbDogc3RyaW5nLCBzdHJva2UgPSBpbmssIGx3ID0gNCkgPT4ge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKHgsIHksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gZmlsbDtcbiAgICBjdHguZmlsbCgpO1xuICAgIGlmIChsdyA+IDApIHtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSBsdztcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3Qgcm91bmRSZWN0ID0gKHg6IG51bWJlciwgeTogbnVtYmVyLCB3OiBudW1iZXIsIGg6IG51bWJlciwgcjogbnVtYmVyLCBmaWxsOiBzdHJpbmcsIGx3ID0gNCkgPT4ge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgucm91bmRSZWN0KHgsIHksIHcsIGgsIHIpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBmaWxsO1xuICAgIGN0eC5maWxsKCk7XG4gICAgaWYgKGx3ID4gMCkge1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IGx3O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgfTtcblxuICBzd2l0Y2ggKGtleSkge1xuICAgIGNhc2UgJ2xpZ2h0Jzoge1xuICAgICAgLy8gR2xvd2luZyBsaWdodGJ1bGJcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZjU5ZTBiJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA1O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IC1NYXRoLlBJICsgKGkgKiBNYXRoLlBJKSAvIDU7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyg2NCArIE1hdGguY29zKGEpICogMzQsIDQ4ICsgTWF0aC5zaW4oYSkgKiAzNCk7XG4gICAgICAgIGN0eC5saW5lVG8oNjQgKyBNYXRoLmNvcyhhKSAqIDQ2LCA0OCArIE1hdGguc2luKGEpICogNDYpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBjaXJjbGUoNjQsIDUyLCAyNiwgJyNmZGUwNDcnLCBpbmssIDQpO1xuICAgICAgcm91bmRSZWN0KDUwLCA3MiwgMjgsIDIwLCA1LCAnIzk0YTNiOCcsIDQpO1xuICAgICAgcm91bmRSZWN0KDU0LCA5MiwgMjAsIDEwLCA0LCAnIzY0NzQ4YicsIDQpO1xuICAgICAgY2lyY2xlKDU2LCA0NCwgNywgJyNmZWY5YzMnLCAnJywgMCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICduaWdodCc6IHtcbiAgICAgIC8vIENyZXNjZW50IG1vb24gKyBzdGFycyBvbiBkYXJrIHNreSBiYWRnZVxuICAgICAgY2lyY2xlKDY0LCA2NCwgNDgsICcjMWUzYTVmJywgaW5rLCA0KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoNTgsIDYyLCAyOCwgMC4zLCBNYXRoLlBJICogMS44NSk7XG4gICAgICBjdHguYXJjKDcyLCA1NiwgMjIsIE1hdGguUEkgKiAxLjc1LCAwLjQ1LCB0cnVlKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZkZTA0Nyc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjaXJjbGUoODgsIDQyLCA0LCAnI2ZmZicsICcnLCAwKTtcbiAgICAgIGNpcmNsZSg5NCwgNjgsIDMuNSwgJyNmZWYwOGEnLCAnJywgMCk7XG4gICAgICBjaXJjbGUoNzgsIDg4LCAzLCAnI2ZmZicsICcnLCAwKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2tpdGUnOiB7XG4gICAgICAvLyBEaWFtb25kIGtpdGUgd2l0aCB0YWlsICYgYm93c1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg2NCwgMTYpO1xuICAgICAgY3R4LmxpbmVUbyg5NiwgNTIpO1xuICAgICAgY3R4LmxpbmVUbyg2NCwgODgpO1xuICAgICAgY3R4LmxpbmVUbygzMiwgNTIpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZWY0NDQ0JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFF1YWRyYW50IGNvbG9yc1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg2NCwgMTYpO1xuICAgICAgY3R4LmxpbmVUbyg5NiwgNTIpO1xuICAgICAgY3R4LmxpbmVUbyg2NCwgNTIpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmFjYzE1JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDY0LCA1Mik7XG4gICAgICBjdHgubGluZVRvKDMyLCA1Mik7XG4gICAgICBjdHgubGluZVRvKDY0LCA4OCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMzOGJkZjgnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg2NCwgMTYpO1xuICAgICAgY3R4LmxpbmVUbyg2NCwgODgpO1xuICAgICAgY3R4Lm1vdmVUbygzMiwgNTIpO1xuICAgICAgY3R4LmxpbmVUbyg5NiwgNTIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gVGFpbFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg2NCwgODgpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oODIsIDEwMiwgNTgsIDExNCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGNpcmNsZSg3MiwgMTAwLCA1LCAnIzIyYzU1ZScsIGluaywgMik7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdicmlnaHQnOiB7XG4gICAgICAvLyBSYWRpYW50IHN1bm55IHN0YXJcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZjk3MzE2JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA2O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSkgLyA0O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oNjQgKyBNYXRoLmNvcyhhKSAqIDMwLCA2NCArIE1hdGguc2luKGEpICogMzApO1xuICAgICAgICBjdHgubGluZVRvKDY0ICsgTWF0aC5jb3MoYSkgKiA0OCwgNjQgKyBNYXRoLnNpbihhKSAqIDQ4KTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgY2lyY2xlKDY0LCA2NCwgMjgsICcjZmRlMDQ3JywgaW5rLCA0KTtcbiAgICAgIGNpcmNsZSg1NCwgNTgsIDQsIGluaywgJycsIDApO1xuICAgICAgY2lyY2xlKDc0LCA1OCwgNCwgaW5rLCAnJywgMCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDY0LCA2NiwgOSwgMC4xNSAqIE1hdGguUEksIDAuODUgKiBNYXRoLlBJKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdrbmlnaHQnOiB7XG4gICAgICAvLyBGcmllbmRseSBrbmlnaHQgaGVsbWV0IHdpdGggcmVkIHBsdW1lXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSg2NCwgMjgsIDIyLCAxNCwgLTAuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZWY0NDQ0JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIHJvdW5kUmVjdCgzNiwgMzYsIDU2LCA2MiwgMjIsICcjY2JkNWUxJywgNCk7XG4gICAgICByb3VuZFJlY3QoNDQsIDU4LCA0MCwgMTQsIDUsICcjMWUyOTNiJywgMyk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNjQsIDM2KTtcbiAgICAgIGN0eC5saW5lVG8oNjQsIDk4KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2VpZ2h0Jzoge1xuICAgICAgLy8gQmlnIGJvbGQgbnVtYmVyIDhcbiAgICAgIGNpcmNsZSg2NCwgNjQsIDQ4LCAnI2UwZjJmZScsIGluaywgNCk7XG4gICAgICBjdHguZm9udCA9ICdib2xkIDc2cHggXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMjU2M2ViJztcbiAgICAgIGN0eC5maWxsVGV4dCgnOCcsIDY0LCA2Nyk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5zdHJva2VUZXh0KCc4JywgNjQsIDY3KTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3dlaWdodCc6IHtcbiAgICAgIC8vIEtldHRsZWJlbGwgd2VpZ2h0XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDY0LCA0MiwgMTgsIE1hdGguUEksIDApO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM0NzU1NjknO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEwO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY2lyY2xlKDY0LCA3NCwgMzAsICcjMzM0MTU1JywgaW5rLCA0KTtcbiAgICAgIGN0eC5mb250ID0gJ2JvbGQgMjRweCBcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmOGZhZmMnO1xuICAgICAgY3R4LmZpbGxUZXh0KCcxMCcsIDY0LCA3Nik7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdjYWtlJzoge1xuICAgICAgLy8gQmlydGhkYXkgY2FrZSB3aXRoIGNhbmRsZVxuICAgICAgcm91bmRSZWN0KDI2LCA1OCwgNzYsIDQ2LCAxMCwgJyNmNDcyYjYnLCA0KTtcbiAgICAgIHJvdW5kUmVjdCgyNiwgNTQsIDc2LCAxOCwgOCwgJyNmZWYzYzcnLCA0KTtcbiAgICAgIHJvdW5kUmVjdCg1OCwgMjgsIDEyLCAyNiwgMywgJyMzOGJkZjgnLCAzKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDY0LCAyMCwgNywgMTAsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZhY2MxNSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNlYTU4MGMnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjaXJjbGUoNDQsIDgyLCA1LCAnI2ZkZTA0NycsICcnLCAwKTtcbiAgICAgIGNpcmNsZSg2NCwgODQsIDUsICcjMzhiZGY4JywgJycsIDApO1xuICAgICAgY2lyY2xlKDg0LCA4MiwgNSwgJyM0YWRlODAnLCAnJywgMCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdzbmFrZSc6IHtcbiAgICAgIC8vIEZyaWVuZGx5IGdyZWVuIFMtc2hhcGVkIHNuYWtlXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDMyLCA5Mik7XG4gICAgICBjdHguYmV6aWVyQ3VydmVUbygyNCwgNjQsIDk2LCA3NiwgODYsIDQ2KTtcbiAgICAgIGN0eC5iZXppZXJDdXJ2ZVRvKDgwLCAyOCwgNDQsIDMwLCA0NCwgNDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyMmM1NWUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDE4O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjaXJjbGUoNDQsIDQwLCAxNSwgJyMyMmM1NWUnLCBpbmssIDQpO1xuICAgICAgY2lyY2xlKDM5LCAzNiwgMy41LCAnI2ZmZicsICcnLCAwKTtcbiAgICAgIGNpcmNsZSgzOSwgMzYsIDIsIGluaywgJycsIDApO1xuICAgICAgLy8gTGl0dGxlIHJlZCB0b25ndWVcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMjksIDQ0KTtcbiAgICAgIGN0eC5saW5lVG8oMTgsIDQ4KTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZWY0NDQ0JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnbGFrZSc6IHtcbiAgICAgIC8vIEJsdWUgbGFrZSB3aXRoIHNob3JlbGluZSAmIHJlZWRzXG4gICAgICBjaXJjbGUoNjQsIDY2LCA0NCwgJyM4NmVmYWMnLCBpbmssIDQpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoNjQsIDcwLCAzNCwgMjQsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDMuNTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZTBmMmZlJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg0NiwgNjYpO1xuICAgICAgY3R4LmxpbmVUbyg2NiwgNjYpO1xuICAgICAgY3R4Lm1vdmVUbyg1OCwgNzgpO1xuICAgICAgY3R4LmxpbmVUbyg4MCwgNzgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncmFrZSc6IHtcbiAgICAgIC8vIEdhcmRlbiByYWtlXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2I0NTMwOSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gOTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMzIsIDI0KTtcbiAgICAgIGN0eC5saW5lVG8oNzQsIDc2KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA1O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg1MiwgOTIpO1xuICAgICAgY3R4LmxpbmVUbyg5NiwgNjApO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1OyBpKyspIHtcbiAgICAgICAgY29uc3QgcHggPSA1NCArIGkgKiAxMDtcbiAgICAgICAgY29uc3QgcHkgPSA5MCAtIGkgKiA3LjU7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBjdHgubGluZVRvKHB4ICsgMTAsIHB5ICsgMTQpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdiYWtlJzoge1xuICAgICAgLy8gV2FybSBwaWUvbXVmZmluIGluIG92ZW4gbWl0dCAvIGJha2luZyBwYW5cbiAgICAgIHJvdW5kUmVjdCgyMiwgNjIsIDg0LCAzNiwgMTAsICcjOTRhM2I4JywgNCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSg2NCwgNjIsIDM2LCAxOCwgMCwgTWF0aC5QSSwgMCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmNTllMGInO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gU3RlYW0gcHVmZnNcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjOTRhM2I4JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgICBmb3IgKGNvbnN0IHN4IG9mIFs0OCwgNjQsIDgwXSkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oc3gsIDM4KTtcbiAgICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oc3ggLSA1LCAyOCwgc3ggKyA0LCAyMCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2hhdmUnOiB7XG4gICAgICAvLyBHaWZ0IGJveCBoZWxkXG4gICAgICByb3VuZFJlY3QoMzAsIDQ4LCA2OCwgNTYsIDgsICcjYTg1NWY3JywgNCk7XG4gICAgICByb3VuZFJlY3QoNTgsIDQ4LCAxMiwgNTYsIDIsICcjZmFjYzE1JywgMyk7XG4gICAgICByb3VuZFJlY3QoMzAsIDcwLCA2OCwgMTIsIDIsICcjZmFjYzE1JywgMyk7XG4gICAgICBjaXJjbGUoNTQsIDM4LCAxMSwgJyNmYWNjMTUnLCBpbmssIDMpO1xuICAgICAgY2lyY2xlKDc0LCAzOCwgMTEsICcjZmFjYzE1JywgaW5rLCAzKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3NhaWQnOiB7XG4gICAgICAvLyBTcGVlY2ggYnViYmxlXG4gICAgICByb3VuZFJlY3QoMjIsIDI4LCA4NCwgNTYsIDE4LCAnI2ZlZjA4YScsIDQpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg0MiwgODQpO1xuICAgICAgY3R4LmxpbmVUbygzMiwgMTA0KTtcbiAgICAgIGN0eC5saW5lVG8oNjAsIDg0KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZlZjA4YSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjaXJjbGUoNDgsIDU2LCA1LCBpbmssICcnLCAwKTtcbiAgICAgIGNpcmNsZSg2NCwgNTYsIDUsIGluaywgJycsIDApO1xuICAgICAgY2lyY2xlKDgwLCA1NiwgNSwgaW5rLCAnJywgMCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdjcm93bic6IHtcbiAgICAgIC8vIEdvbGRlbiByb3lhbCBjcm93blxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygyMiwgOTIpO1xuICAgICAgY3R4LmxpbmVUbygyOCwgMzgpO1xuICAgICAgY3R4LmxpbmVUbyg0OCwgNjIpO1xuICAgICAgY3R4LmxpbmVUbyg2NCwgMjgpO1xuICAgICAgY3R4LmxpbmVUbyg4MCwgNjIpO1xuICAgICAgY3R4LmxpbmVUbygxMDAsIDM4KTtcbiAgICAgIGN0eC5saW5lVG8oMTA2LCA5Mik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmYWNjMTUnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY2lyY2xlKDY0LCA3NCwgNywgJyNlZjQ0NDQnLCBpbmssIDIuNSk7XG4gICAgICBjaXJjbGUoNDAsIDc2LCA1LjUsICcjMzhiZGY4JywgaW5rLCAyLjUpO1xuICAgICAgY2lyY2xlKDg4LCA3NiwgNS41LCAnIzIyYzU1ZScsIGluaywgMi41KTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2Nsb3duJzoge1xuICAgICAgLy8gQ2hlZXJmdWwgY2xvd24gZmFjZVxuICAgICAgY2lyY2xlKDMwLCA1MiwgMTYsICcjZjk3MzE2JywgaW5rLCAzLjUpO1xuICAgICAgY2lyY2xlKDk4LCA1MiwgMTYsICcjZjk3MzE2JywgaW5rLCAzLjUpO1xuICAgICAgY2lyY2xlKDY0LCA2NiwgMzIsICcjZmVmM2M3JywgaW5rLCA0KTtcbiAgICAgIC8vIFBhcnR5IGhhdFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg0MiwgNDIpO1xuICAgICAgY3R4LmxpbmVUbyg2NCwgMTQpO1xuICAgICAgY3R4LmxpbmVUbyg4NiwgNDIpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMzhiZGY4JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGNpcmNsZSg2NCwgNjYsIDksICcjZWY0NDQ0JywgaW5rLCAzKTtcbiAgICAgIGNpcmNsZSg1MiwgNTQsIDQsIGluaywgJycsIDApO1xuICAgICAgY2lyY2xlKDc2LCA1NCwgNCwgaW5rLCAnJywgMCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDY0LCA3NCwgMTQsIDAuMTUgKiBNYXRoLlBJLCAwLjg1ICogTWF0aC5QSSk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2VmNDQ0NCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3Rvd24nOiB7XG4gICAgICAvLyBUd28gY296eSBjb2xvcmZ1bCBob3VzZXNcbiAgICAgIHJvdW5kUmVjdCgyMiwgNjAsIDQwLCA0MiwgNCwgJyNmODcxNzEnLCA0KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTYsIDYyKTtcbiAgICAgIGN0eC5saW5lVG8oNDIsIDM2KTtcbiAgICAgIGN0eC5saW5lVG8oNjgsIDYyKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2I5MWMxYyc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICByb3VuZFJlY3QoNjIsIDUyLCA0NCwgNTAsIDQsICcjNjBhNWZhJywgNCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDU2LCA1NCk7XG4gICAgICBjdHgubGluZVRvKDg0LCAyOCk7XG4gICAgICBjdHgubGluZVRvKDExMiwgNTQpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjMWQ0ZWQ4JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIHJvdW5kUmVjdCg3NiwgNzYsIDE2LCAyNiwgMywgJyNmZGUwNDcnLCAzKTtcbiAgICAgIHJvdW5kUmVjdCgzNSwgNzgsIDE0LCAyNCwgMywgJyNmZWYzYzcnLCAzKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2dvd24nOiB7XG4gICAgICAvLyBQcmV0dHkgc3Rvcnlib29rIGRyZXNzL2dvd25cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNDgsIDI0KTtcbiAgICAgIGN0eC5saW5lVG8oODAsIDI0KTtcbiAgICAgIGN0eC5saW5lVG8oNzQsIDUyKTtcbiAgICAgIGN0eC5saW5lVG8oMTAwLCAxMDQpO1xuICAgICAgY3R4LmxpbmVUbygyOCwgMTA0KTtcbiAgICAgIGN0eC5saW5lVG8oNTQsIDUyKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2VjNDg5OSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICByb3VuZFJlY3QoNTAsIDQ4LCAyOCwgOCwgMywgJyNmZGUwNDcnLCAyLjUpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnZG93bic6IHtcbiAgICAgIC8vIEJpZyBib2xkIGRvd253YXJkIGFycm93XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDQ4LCAyMik7XG4gICAgICBjdHgubGluZVRvKDgwLCAyMik7XG4gICAgICBjdHgubGluZVRvKDgwLCA2Nik7XG4gICAgICBjdHgubGluZVRvKDEwMCwgNjYpO1xuICAgICAgY3R4LmxpbmVUbyg2NCwgMTA4KTtcbiAgICAgIGN0eC5saW5lVG8oMjgsIDY2KTtcbiAgICAgIGN0eC5saW5lVG8oNDgsIDY2KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzE0YjhhNic7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdzbm93Jzoge1xuICAgICAgLy8gQ2hlZXJmdWwgc25vd21hblxuICAgICAgY2lyY2xlKDY0LCA4NCwgMjQsICcjZjhmYWZjJywgaW5rLCA0KTtcbiAgICAgIGNpcmNsZSg2NCwgNDYsIDE4LCAnI2Y4ZmFmYycsIGluaywgNCk7XG4gICAgICBjaXJjbGUoNTgsIDQyLCAzLCBpbmssICcnLCAwKTtcbiAgICAgIGNpcmNsZSg3MCwgNDIsIDMsIGluaywgJycsIDApO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg2NCwgNDgpO1xuICAgICAgY3R4LmxpbmVUbyg3OCwgNTIpO1xuICAgICAgY3R4LmxpbmVUbyg2NCwgNTQpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjk3MzE2JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICByb3VuZFJlY3QoNDYsIDYwLCAzNiwgOCwgNCwgJyNlZjQ0NDQnLCAzKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2Nyb3cnOiB7XG4gICAgICAvLyBCbGFjayBjcm93IGJpcmRcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDY4LCA3MiwgMjgsIDIwLCAtMC4yLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxZTI5M2InO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY2lyY2xlKDQ4LCA0OCwgMTcsICcjMWUyOTNiJywgaW5rLCA0KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMzIsIDQ2KTtcbiAgICAgIGN0eC5saW5lVG8oMTYsIDUyKTtcbiAgICAgIGN0eC5saW5lVG8oMzIsIDU2KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y1OWUwYic7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjaXJjbGUoNDQsIDQ0LCAzLjUsICcjZmRlMDQ3JywgJycsIDApO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnY2F0Jzoge1xuICAgICAgLy8gT3JhbmdlIHRhYmJ5IGNhdCBmYWNlXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDMyLCA1Nik7XG4gICAgICBjdHgubGluZVRvKDI4LCAyMik7XG4gICAgICBjdHgubGluZVRvKDU2LCA0MCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmYjkyM2MnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg5NiwgNTYpO1xuICAgICAgY3R4LmxpbmVUbygxMDAsIDIyKTtcbiAgICAgIGN0eC5saW5lVG8oNzIsIDQwKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZiOTIzYyc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY2lyY2xlKDY0LCA2OCwgMzQsICcjZmI5MjNjJywgaW5rLCA0KTtcbiAgICAgIGNpcmNsZSg1MiwgNjIsIDQuNSwgaW5rLCAnJywgMCk7XG4gICAgICBjaXJjbGUoNzYsIDYyLCA0LjUsIGluaywgJycsIDApO1xuICAgICAgY2lyY2xlKDY0LCA3MiwgNCwgJyNmNDNmNWUnLCAnJywgMCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdoYXQnOiB7XG4gICAgICAvLyBTdW4gaGF0IC8gc2FpbG9yIGhhdFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoNjQsIDgyLCA0OCwgMTYsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZhY2MxNSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICByb3VuZFJlY3QoMzgsIDM2LCA1MiwgNDQsIDE4LCAnI2ZhY2MxNScsIDQpO1xuICAgICAgcm91bmRSZWN0KDM4LCA2NiwgNTIsIDEyLCAzLCAnI2VmNDQ0NCcsIDMpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnYmF0Jzoge1xuICAgICAgLy8gQ3V0ZSBwdXJwbGUgYmF0XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDY0LCA1OCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygzMiwgMzAsIDE0LCA2Mik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygzNiwgNzYsIDY0LCA3Mik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyg5MiwgNzYsIDExNCwgNjIpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oOTYsIDMwLCA2NCwgNTgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjN2MzYWVkJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGNpcmNsZSg2NCwgNjIsIDE4LCAnIzZkMjhkOScsIGluaywgNCk7XG4gICAgICBjaXJjbGUoNTcsIDU4LCA0LCAnI2ZkZTA0NycsICcnLCAwKTtcbiAgICAgIGNpcmNsZSg3MSwgNTgsIDQsICcjZmRlMDQ3JywgJycsIDApO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnbWF0Jzoge1xuICAgICAgLy8gV2VsY29tZSBkb29ybWF0XG4gICAgICByb3VuZFJlY3QoMTgsIDQyLCA5MiwgNDgsIDgsICcjZDk3NzA2JywgNCk7XG4gICAgICByb3VuZFJlY3QoMjgsIDUyLCA3MiwgMjgsIDQsICcjZmVmM2M3JywgMyk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdyYXQnOiB7XG4gICAgICAvLyBDdXRlIGdyYXkgbW91c2UvcmF0XG4gICAgICBjaXJjbGUoNDIsIDM4LCAxNiwgJyM5NGEzYjgnLCBpbmssIDQpO1xuICAgICAgY2lyY2xlKDg2LCAzOCwgMTYsICcjOTRhM2I4JywgaW5rLCA0KTtcbiAgICAgIGNpcmNsZSg0MiwgMzgsIDgsICcjZmRhNGFmJywgJycsIDApO1xuICAgICAgY2lyY2xlKDg2LCAzOCwgOCwgJyNmZGE0YWYnLCAnJywgMCk7XG4gICAgICBjaXJjbGUoNjQsIDY4LCAyOCwgJyNjYmQ1ZTEnLCBpbmssIDQpO1xuICAgICAgY2lyY2xlKDU0LCA2MiwgNCwgaW5rLCAnJywgMCk7XG4gICAgICBjaXJjbGUoNzQsIDYyLCA0LCBpbmssICcnLCAwKTtcbiAgICAgIGNpcmNsZSg2NCwgNzQsIDUsICcjZmI3MTg1JywgJycsIDApO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnY2FyJzoge1xuICAgICAgLy8gQ2hlZXJmdWwgcmVkIGNhclxuICAgICAgcm91bmRSZWN0KDIwLCA1OCwgODgsIDMyLCAxMCwgJyNlZjQ0NDQnLCA0KTtcbiAgICAgIHJvdW5kUmVjdCgzOCwgMzYsIDUyLCAyNiwgMTAsICcjZWY0NDQ0JywgNCk7XG4gICAgICByb3VuZFJlY3QoNDUsIDQyLCAzOCwgMTYsIDQsICcjYmFlNmZkJywgMyk7XG4gICAgICBjaXJjbGUoNDAsIDkyLCAxMiwgJyMzMzQxNTUnLCBpbmssIDQpO1xuICAgICAgY2lyY2xlKDg4LCA5MiwgMTIsICcjMzM0MTU1JywgaW5rLCA0KTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2NhcCc6IHtcbiAgICAgIC8vIEJhc2ViYWxsIGNhcFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyg1OCwgNzAsIDMyLCBNYXRoLlBJLCAwKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzI1NjNlYic7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICByb3VuZFJlY3QoNTQsIDY0LCA1NiwgMTQsIDcsICcjMWQ0ZWQ4JywgNCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdob3AnOiB7XG4gICAgICAvLyBIYXBweSBncmVlbiBmcm9nIGhvcHBpbmdcbiAgICAgIGNpcmNsZSg0NiwgNDIsIDEyLCAnIzIyYzU1ZScsIGluaywgNCk7XG4gICAgICBjaXJjbGUoODIsIDQyLCAxMiwgJyMyMmM1NWUnLCBpbmssIDQpO1xuICAgICAgY2lyY2xlKDQ2LCA0MiwgNSwgJyNmZmYnLCAnJywgMCk7XG4gICAgICBjaXJjbGUoODIsIDQyLCA1LCAnI2ZmZicsICcnLCAwKTtcbiAgICAgIGNpcmNsZSg0NiwgNDIsIDIuNSwgaW5rLCAnJywgMCk7XG4gICAgICBjaXJjbGUoODIsIDQyLCAyLjUsIGluaywgJycsIDApO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoNjQsIDcyLCAzNCwgMjQsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzIyYzU1ZSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdtb3AnOiB7XG4gICAgICAvLyBXb29kZW4gbW9wXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2I0NTMwOSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gODtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNjQsIDE4KTtcbiAgICAgIGN0eC5saW5lVG8oNjQsIDc2KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIHJvdW5kUmVjdCgzNCwgNzQsIDYwLCAyOCwgMTIsICcjZTJlOGYwJywgNCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICd0b3AnOiB7XG4gICAgICAvLyBTcGlubmluZyB0b3kgdG9wXG4gICAgICByb3VuZFJlY3QoNTgsIDE4LCAxMiwgMjAsIDQsICcjZjU5ZTBiJywgMyk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDI2LCA0OCk7XG4gICAgICBjdHgubGluZVRvKDEwMiwgNDgpO1xuICAgICAgY3R4LmxpbmVUbyg2NCwgMTA4KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2VmNDQ0NCc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICByb3VuZFJlY3QoMzQsIDU0LCA2MCwgMTIsIDQsICcjZmFjYzE1JywgMyk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdwb3AnOiB7XG4gICAgICAvLyBMb2xsaXBvcCAvIHNvZGEgcG9wXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzk0YTNiOCc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNjQsIDY4KTtcbiAgICAgIGN0eC5saW5lVG8oNjQsIDExMCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjaXJjbGUoNjQsIDQ4LCAyOCwgJyNlYzQ4OTknLCBpbmssIDQpO1xuICAgICAgY2lyY2xlKDY0LCA0OCwgMTYsICcjZmJjZmU4JywgJyNlYzQ4OTknLCA0KTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3N0b3AnOiB7XG4gICAgICAvLyBSZWQgb2N0YWdvbiBzdG9wIHNpZ25cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkpIC8gNCArIE1hdGguUEkgLyA4O1xuICAgICAgICBjb25zdCBweCA9IDY0ICsgTWF0aC5jb3MoYSkgKiA0NDtcbiAgICAgICAgY29uc3QgcHkgPSA2NCArIE1hdGguc2luKGEpICogNDQ7XG4gICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgfVxuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZWY0NDQ0JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5mb250ID0gJ2JvbGQgMjZweCBcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LmZpbGxUZXh0KCdTVE9QJywgNjQsIDY2KTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2RvZyc6IHtcbiAgICAgIC8vIEZyaWVuZGx5IHB1cHB5IGZhY2VcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDMwLCA2MiwgMTIsIDI0LCAwLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzkyNDAwZSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSg5OCwgNjIsIDEyLCAyNCwgLTAuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjOTI0MDBlJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjaXJjbGUoNjQsIDY0LCAzMCwgJyNkOTc3MDYnLCBpbmssIDQpO1xuICAgICAgY2lyY2xlKDUyLCA1OCwgNC41LCBpbmssICcnLCAwKTtcbiAgICAgIGNpcmNsZSg3NiwgNTgsIDQuNSwgaW5rLCAnJywgMCk7XG4gICAgICBjaXJjbGUoNjQsIDcwLCA2LCBpbmssICcnLCAwKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2JveCc6IHtcbiAgICAgIC8vIENhcmRib2FyZCBwYXJjZWwgYm94XG4gICAgICByb3VuZFJlY3QoMjYsIDMwLCA3NiwgNjgsIDYsICcjZDk3NzA2JywgNCk7XG4gICAgICByb3VuZFJlY3QoNTQsIDMwLCAyMCwgMjYsIDIsICcjZmVmM2M3JywgMyk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdidWcnOiB7XG4gICAgICAvLyBSZWQgbGFkeWJ1Z1xuICAgICAgY2lyY2xlKDY0LCAzNiwgMTYsICcjMWUyOTNiJywgaW5rLCA0KTtcbiAgICAgIGNpcmNsZSg2NCwgNzAsIDMwLCAnI2VmNDQ0NCcsIGluaywgNCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDY0LCA0MCk7XG4gICAgICBjdHgubGluZVRvKDY0LCAxMDApO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjaXJjbGUoNTAsIDYyLCA1LCBpbmssICcnLCAwKTtcbiAgICAgIGNpcmNsZSg3OCwgNjIsIDUsIGluaywgJycsIDApO1xuICAgICAgY2lyY2xlKDUyLCA4MiwgNSwgaW5rLCAnJywgMCk7XG4gICAgICBjaXJjbGUoNzYsIDgyLCA1LCBpbmssICcnLCAwKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ211Zyc6IHtcbiAgICAgIC8vIENvY29hIG11Z1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyg5MiwgNjgsIDE2LCAtTWF0aC5QSSAvIDIsIE1hdGguUEkgLyAyKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjMzhiZGY4JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAxMDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIHJvdW5kUmVjdCgzMCwgNDIsIDYwLCA1NiwgMTAsICcjMzhiZGY4JywgNCk7XG4gICAgICByb3VuZFJlY3QoMzYsIDQ2LCA0OCwgMTIsIDUsICcjNzgzNTBmJywgMik7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdydWcnOiB7XG4gICAgICAvLyBTdHJpcGVkIHdvdmVuIHJ1Z1xuICAgICAgcm91bmRSZWN0KDIyLCAzNiwgODQsIDU2LCA4LCAnI2VjNDg5OScsIDQpO1xuICAgICAgcm91bmRSZWN0KDMwLCA0OCwgNjgsIDEyLCAzLCAnI2ZkZTA0NycsIDIpO1xuICAgICAgcm91bmRSZWN0KDMwLCA2OCwgNjgsIDEyLCAzLCAnIzM4YmRmOCcsIDIpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnanVnJzoge1xuICAgICAgLy8gV2F0ZXIganVnXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDg4LCA2MiwgMTYsIC1NYXRoLlBJIC8gMiwgTWF0aC5QSSAvIDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM2MGE1ZmEnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICByb3VuZFJlY3QoNDgsIDIyLCAzMiwgMTYsIDQsICcjMjU2M2ViJywgNCk7XG4gICAgICByb3VuZFJlY3QoMzIsIDM4LCA2NCwgNjYsIDIyLCAnIzkzYzVmZCcsIDQpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnaHVnJzoge1xuICAgICAgLy8gV2FybSBoZWFydFxuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg2NCwgMTAwKTtcbiAgICAgIGN0eC5iZXppZXJDdXJ2ZVRvKDE4LCA3MCwgMjAsIDMwLCA0OCwgMzApO1xuICAgICAgY3R4LmJlemllckN1cnZlVG8oNTgsIDMwLCA2NCwgNDAsIDY0LCA0Nik7XG4gICAgICBjdHguYmV6aWVyQ3VydmVUbyg2NCwgNDAsIDcwLCAzMCwgODAsIDMwKTtcbiAgICAgIGN0eC5iZXppZXJDdXJ2ZVRvKDEwOCwgMzAsIDExMCwgNzAsIDY0LCAxMDApO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjQzZjVlJztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3N1bic6IHtcbiAgICAgIC8vIEJyaWdodCBzdW5cbiAgICAgIGNpcmNsZSg2NCwgNjQsIDI4LCAnI2ZhY2MxNScsIGluaywgNCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2Y1OWUwYic7XG4gICAgICBjdHgubGluZVdpZHRoID0gNjtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkpIC8gNDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKDY0ICsgTWF0aC5jb3MoYSkgKiAzNCwgNjQgKyBNYXRoLnNpbihhKSAqIDM0KTtcbiAgICAgICAgY3R4LmxpbmVUbyg2NCArIE1hdGguY29zKGEpICogNDgsIDY0ICsgTWF0aC5zaW4oYSkgKiA0OCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2N1cCc6IHtcbiAgICAgIC8vIFllbGxvdyB0cm9waHkvZHJpbmsgY3VwXG4gICAgICByb3VuZFJlY3QoMzYsIDQwLCA1NiwgNjIsIDEwLCAnI2ZhY2MxNScsIDQpO1xuICAgICAgcm91bmRSZWN0KDMyLCAzNiwgNjQsIDEyLCA1LCAnI2ZlZjA4YScsIDQpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncGluJzoge1xuICAgICAgLy8gUmVkIHB1c2hwaW5cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNjQ3NDhiJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA2O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg2NCwgNjgpO1xuICAgICAgY3R4LmxpbmVUbyg2NCwgMTA4KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIHJvdW5kUmVjdCgzOCwgNTIsIDUyLCAxNiwgNiwgJyNlZjQ0NDQnLCA0KTtcbiAgICAgIHJvdW5kUmVjdCg0NiwgMjYsIDM2LCAzMCwgOCwgJyNlZjQ0NDQnLCA0KTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2Zpbic6IHtcbiAgICAgIC8vIERvbHBoaW4vc2hhcmsgZmluIG9uIHdhdmVcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMzAsIDkyKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDQ0LCAyNiwgODYsIDI2KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDc0LCA2MiwgOTIsIDkyKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzBlYTVlOSc7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gaW5rO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdiaW4nOiB7XG4gICAgICAvLyBSZWN5Y2xpbmcgYmluXG4gICAgICByb3VuZFJlY3QoMzQsIDQyLCA2MCwgNjIsIDgsICcjMjJjNTVlJywgNCk7XG4gICAgICByb3VuZFJlY3QoMjgsIDMwLCA3MiwgMTQsIDUsICcjMTZhMzRhJywgNCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICd3aW4nOiB7XG4gICAgICAvLyBHb2xkZW4gdHJvcGh5XG4gICAgICByb3VuZFJlY3QoNDIsIDkyLCA0NCwgMTQsIDQsICcjYjQ1MzA5JywgNCk7XG4gICAgICByb3VuZFJlY3QoNTYsIDcyLCAxNiwgMjIsIDIsICcjZmFjYzE1JywgMyk7XG4gICAgICByb3VuZFJlY3QoMzQsIDI2LCA2MCwgNDgsIDE2LCAnI2ZhY2MxNScsIDQpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAndGluJzoge1xuICAgICAgLy8gU2lsdmVyIHRpbiBjYW5cbiAgICAgIHJvdW5kUmVjdCgzNiwgMzIsIDU2LCA2OCwgMTAsICcjY2JkNWUxJywgNCk7XG4gICAgICByb3VuZFJlY3QoMzYsIDUyLCA1NiwgMjYsIDIsICcjMzhiZGY4JywgMyk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdwaW5lJzoge1xuICAgICAgLy8gUGluZSB0cmVlXG4gICAgICByb3VuZFJlY3QoNTYsIDg2LCAxNiwgMjIsIDMsICcjOTI0MDBlJywgNCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDY0LCAxOCk7XG4gICAgICBjdHgubGluZVRvKDk4LCA4OCk7XG4gICAgICBjdHgubGluZVRvKDMwLCA4OCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyMxNmEzNGEnO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnYmVkJzoge1xuICAgICAgLy8gQ296eSBiZWRcbiAgICAgIHJvdW5kUmVjdCgyMCwgNDQsIDE0LCA1NiwgNCwgJyM5MjQwMGUnLCA0KTtcbiAgICAgIHJvdW5kUmVjdCg5NCwgNTgsIDE0LCA0MiwgNCwgJyM5MjQwMGUnLCA0KTtcbiAgICAgIHJvdW5kUmVjdCgzMCwgNjIsIDY4LCAyOCwgNiwgJyMzOGJkZjgnLCA0KTtcbiAgICAgIHJvdW5kUmVjdCgzNCwgNTAsIDI2LCAxNCwgNiwgJyNmZmZmZmYnLCAzKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3JlZCc6IHtcbiAgICAgIC8vIFJlZCBwYWludCBzcGxhc2ggY2lyY2xlXG4gICAgICBjaXJjbGUoNjQsIDY0LCA0MCwgJyNlZjQ0NDQnLCBpbmssIDQpO1xuICAgICAgY2lyY2xlKDUwLCA1MCwgMTAsICcjZmNhNWE1JywgJycsIDApO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc2xlZCc6IHtcbiAgICAgIC8vIFdpbnRlciBzbGVkXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzY0NzQ4Yic7XG4gICAgICBjdHgubGluZVdpZHRoID0gNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMjIsIDg4KTtcbiAgICAgIGN0eC5saW5lVG8oOTYsIDg4KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDExMCwgODgsIDEwNiwgNjgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgcm91bmRSZWN0KDI2LCA1OCwgNjgsIDE2LCA2LCAnI2VmNDQ0NCcsIDQpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc2hlZCc6IHtcbiAgICAgIC8vIEdhcmRlbiBzaGVkXG4gICAgICByb3VuZFJlY3QoMjgsIDU0LCA3MiwgNTAsIDQsICcjZDk3NzA2JywgNCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDIwLCA1Nik7XG4gICAgICBjdHgubGluZVRvKDY0LCAyNCk7XG4gICAgICBjdHgubGluZVRvKDEwOCwgNTYpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYjQ1MzA5JyxcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBpbms7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIHJvdW5kUmVjdCg1MiwgNzAsIDI0LCAzNCwgMywgJyNmZWYzYzcnLCAzKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2JlYWQnOiB7XG4gICAgICAvLyBDb2xvcmZ1bCBiZWFkIG5lY2tsYWNlXG4gICAgICBjb25zdCBjb2xvcnMgPSBbJyNlZjQ0NDQnLCAnI2ZhY2MxNScsICcjMjJjNTVlJywgJyMzOGJkZjgnLCAnI2E4NTVmNycsICcjZWM0ODk5J107XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gKGkgKiBNYXRoLlBJICogMikgLyA2O1xuICAgICAgICBjaXJjbGUoNjQgKyBNYXRoLmNvcyhhKSAqIDMwLCA2NCArIE1hdGguc2luKGEpICogMzAsIDEyLCBjb2xvcnNbaV0sIGluaywgMyk7XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdmYW4nOiB7XG4gICAgICAvLyBEZXNrIGZhblxuICAgICAgcm91bmRSZWN0KDQ0LCA5NiwgNDAsIDEyLCA1LCAnIzY0NzQ4YicsIDQpO1xuICAgICAgY2lyY2xlKDY0LCA1NiwgMzYsICcjZTBmMmZlJywgaW5rLCA0KTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkgKiAyKSAvIDM7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmVsbGlwc2UoNjQgKyBNYXRoLmNvcyhhKSAqIDE2LCA1NiArIE1hdGguc2luKGEpICogMTYsIDE0LCA4LCBhLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzM4YmRmOCc7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9IGluaztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGNpcmNsZSg2NCwgNTYsIDksICcjMDI4NGM3JywgaW5rLCAzKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3Zhbic6IHtcbiAgICAgIC8vIERlbGl2ZXJ5IHZhblxuICAgICAgcm91bmRSZWN0KDE4LCA0MiwgOTIsIDQ4LCAxMCwgJyMyMmM1NWUnLCA0KTtcbiAgICAgIHJvdW5kUmVjdCg3MiwgNTAsIDI4LCAyMCwgNCwgJyNiYWU2ZmQnLCAzKTtcbiAgICAgIGNpcmNsZSg0MCwgOTIsIDEyLCAnIzMzNDE1NScsIGluaywgNCk7XG4gICAgICBjaXJjbGUoODgsIDkyLCAxMiwgJyMzMzQxNTUnLCBpbmssIDQpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncGFuJzoge1xuICAgICAgLy8gRnJ5aW5nIHBhblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMzMzQxNTUnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDEwO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg4MiwgNjQpO1xuICAgICAgY3R4LmxpbmVUbygxMTIsIDY0KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGNpcmNsZSg1NCwgNjQsIDM0LCAnIzQ3NTU2OScsIGluaywgNCk7XG4gICAgICBjaXJjbGUoNTQsIDY0LCAyNCwgJyM2NDc0OGInLCAnJywgMCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdjYW4nOiB7XG4gICAgICAvLyBTb3VwIGNhblxuICAgICAgcm91bmRSZWN0KDM2LCAyOCwgNTYsIDc0LCA4LCAnI2VmNDQ0NCcsIDQpO1xuICAgICAgcm91bmRSZWN0KDM2LCA0OCwgNTYsIDMwLCAyLCAnI2ZlZjNjNycsIDMpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnYW50Jzoge1xuICAgICAgLy8gQ3V0ZSByZWQgYW50XG4gICAgICBjaXJjbGUoMzgsIDY0LCAxNCwgJyNiOTFjMWMnLCBpbmssIDQpO1xuICAgICAgY2lyY2xlKDY0LCA2NCwgMTIsICcjZGMyNjI2JywgaW5rLCA0KTtcbiAgICAgIGNpcmNsZSg5MCwgNjQsIDE2LCAnI2I5MWMxYycsIGluaywgNCk7XG4gICAgICBjaXJjbGUoMzQsIDYwLCAzLCAnI2ZmZicsICcnLCAwKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGRlZmF1bHQ6IHtcbiAgICAgIGNpcmNsZSg2NCwgNjQsIDMyLCAnIzM4YmRmOCcsIGluaywgNCk7XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBIYXJib3JBdWRpbyB7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2hhcmJvcl9yaHltZV9ob2lzdF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21faGFyYm9yLm1wMycsXG4gICAgICBncmFiOiAnYXNzZXRzL2F1ZGlvL3NmeF9ncmFiLndhdicsXG4gICAgICBkcm9wOiAnYXNzZXRzL2F1ZGlvL3NmeF9kcm9wLndhdicsXG4gICAgICBtYXRjaDogJ2Fzc2V0cy9hdWRpby9zZnhfbWF0Y2gud2F2JyxcbiAgICAgIGdvbGQ6ICdhc3NldHMvYXVkaW8vc2Z4X2dvbGQud2F2JyxcbiAgICAgIGZvZ2hvcm46ICdhc3NldHMvYXVkaW8vc2Z4X2ZvZ2hvcm4ud2F2JyxcbiAgICAgIGJhcmdlQ2xlYXI6ICdhc3NldHMvYXVkaW8vc2Z4X2JhcmdlX2NsZWFyLndhdicsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KFxuICAgIGtleTogJ2dyYWInIHwgJ2Ryb3AnIHwgJ21hdGNoJyB8ICdnb2xkJyB8ICdmb2dob3JuJyB8ICdiYXJnZUNsZWFyJyB8ICdjbGljaycsXG4gICAgcmF0ZSA9IDEuMCxcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCB7IHJhdGUsIGppdHRlcjogMC4wMyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCF0aGlzLm1hbmFnZXIuaXNNdXRlZCgpICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNDAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyB2aWJyYXRlKG1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0cnkge1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/Lihtcyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgb24gdW5zdXBwb3J0ZWQgYnJvd3NlcnNcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFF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QUFNLE1BQU07QUFBQSxRQUM1QyxFQUFFLE1BQU0sT0FBTyxVQUFVLE9BQU8sTUFBTSxNQUFNO0FBQUEsUUFDNUMsRUFBRSxNQUFNLE9BQU8sVUFBVSxPQUFPLE1BQU0sTUFBTTtBQUFBLFFBQzVDLEVBQUUsTUFBTSxPQUFPLFVBQVUsT0FBTyxNQUFNLE1BQU07QUFBQSxNQUM5QztBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ047QUFBQSxVQUNFLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLFdBQVc7QUFBQSxRQUNiO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBLE9BQU87QUFBQSxNQUNMLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxRQUNMLEVBQUUsTUFBTSxPQUFPLFVBQVUsT0FBTyxNQUFNLE1BQU07QUFBQSxRQUM1QyxFQUFFLE1BQU0sT0FBTyxVQUFVLE9BQU8sTUFBTSxNQUFNO0FBQUEsUUFDNUMsRUFBRSxNQUFNLFFBQVEsVUFBVSxPQUFPLE1BQU0sT0FBTztBQUFBLFFBQzlDLEVBQUUsTUFBTSxRQUFRLFVBQVUsT0FBTyxNQUFNLE9BQU87QUFBQSxNQUNoRDtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ047QUFBQSxVQUNFLE1BQU07QUFBQSxVQUNOLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLFdBQVc7QUFBQSxRQUNiO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBLE9BQU87QUFBQSxNQUNMLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLGFBQWE7QUFBQSxNQUNiLFdBQVc7QUFBQSxNQUNYLE9BQU87QUFBQSxRQUNMLEVBQUUsTUFBTSxPQUFPLFVBQVUsT0FBTyxNQUFNLE1BQU07QUFBQSxRQUM1QyxFQUFFLE1BQU0sT0FBTyxVQUFVLE9BQU8sTUFBTSxNQUFNO0FBQUEsUUFDNUMsRUFBRSxNQUFNLE9BQU8sVUFBVSxPQUFPLE1BQU0sTUFBTTtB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QUFJLFVBQVU7QUFDWixjQUFNLElBQUksS0FBSyxTQUFTO0FBQ3hCLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQUEsTUFDaEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLGlCQUFlLE9BQXNCO0FBQ25DLFFBQUksT0FBTyxhQUFhLGVBQWUsU0FBUyxPQUFPO0FBQ3JELFVBQUk7QUFDRixjQUFNLFFBQVEsSUFBSTtBQUFBLFVBQ2hCLFNBQVMsTUFBTSxLQUFLLHVCQUF1QjtBQUFBLFVBQzNDLFNBQVMsTUFBTSxLQUFLLHlCQUF5QjtBQUFBLFFBQy9DLENBQUM7QUFDRCxjQUFNLFNBQVMsTUFBTTtBQUFBLE1BQ3ZCLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLFVBQU0sY0FBYyxJQUFJLFlBQVk7QUFFcEMsVUFBTSxPQUFPLElBQUksZUFBQUEsUUFBTyxLQUFLO0FBQUEsTUFDM0IsTUFBTSxlQUFBQSxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLE9BQU8sT0FBTztBQUFBLFFBQ2QsUUFBUSxPQUFPO0FBQUEsTUFDakI7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsV0FBVztBQUFBLFFBQ1QsVUFBVSxDQUFDLE1BQW1CO0FBQzVCLHlDQUErQixDQUFDO0FBQ2hDLFlBQUUsUUFBUSxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNwRCxjQUFFLGVBQWU7QUFBQSxVQUNuQixDQUFDO0FBQUEsUUFDSDtBQUFBLE1BQ0Y7QUFBQSxNQUNBLE9BQU8sQ0FBQyxXQUFXO0FBQUEsSUFDckIsQ0FBQztBQUVELFVBQU0sU0FBcUI7QUFBQSxNQUN6QixJQUFJLFFBQVE7QUFDVixlQUFPLFlBQVksaUJBQWlCO0FBQUEsTUFDdEM7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsb0JBQVksSUFBSSxPQUFPO0FBQUEsTUFDekI7QUFBQSxNQUNBLFFBQVE7QUFDTixvQkFBWSxVQUFVLElBQUk7QUFBQSxNQUM1QjtBQUFBLE1BQ0EsU0FBUztBQUNQLG9CQUFZLFVBQVUsS0FBSztBQUFBLE1BQzdCO0FBQUEsTUFDQSxZQUFZO0FBQ1Ysb0JBQVksVUFBVTtBQUFBLE1BQ3hCO0FBQUEsTUFDQSxjQUFjO0FBQ1osb0JBQVksWUFBWTtBQUFBLE1BQzFCO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJmYW0iLCAiUGhhc2VyIl0KfQo=
