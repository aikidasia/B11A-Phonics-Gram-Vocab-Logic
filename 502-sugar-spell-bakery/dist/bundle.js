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

  // ../tmp/pf-build-phaser-shim-jnPQdx/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-jnPQdx/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/BakeryScene.ts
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

  // src/data/cvcWords.ts
  var SHORT_VOWELS = ["a", "e", "i", "o", "u"];
  var SHORT_VOWEL_SET = new Set(SHORT_VOWELS);
  function isShortVowel(ch) {
    return SHORT_VOWEL_SET.has(ch.toLowerCase());
  }
  var RAW_WORDS = [
    // Short A
    ["cat", true, "A purring furry pet"],
    ["hat", true, "Wear it on your head"],
    ["bat", true, "Flies in the night sky"],
    ["mat", true, "A cozy floor rug"],
    ["rat", true, "A squeaky little critter"],
    ["sat", false, "Rested in a chair"],
    ["pat", false, "A gentle friendly tap"],
    ["map", true, "Shows the way to treasure"],
    ["cap", true, "A sporty hat with a brim"],
    ["tap", true, "Water flows from it"],
    ["nap", false, "A cozy little sleep"],
    ["van", true, "A big family ride"],
    ["pan", true, "Sizzles on the stove"],
    ["can", true, "A shiny tin container"],
    ["fan", true, "Blows a cool breeze"],
    ["man", false, "A friendly grown-up"],
    ["jam", true, "Sweet berry spread"],
    ["ham", true, "A tasty picnic slice"],
    ["bag", true, "Carries snacks and toys"],
    ["tag", true, "A little gift label"],
    ["sad", false, "Feeling a little blue"],
    ["dad", false, "A caring father"],
    ["mad", false, "Feeling grumpy"],
    ["cab", true, "A yellow city taxi"],
    // Short E
    ["bed", true, "A cozy place to sleep"],
    ["red", true, "The color of strawberries"],
    ["fed", false, "Gave a yummy meal"],
    ["web", true, "Spun by a tiny spider"],
    ["pen", true, "Draws with ink"],
    ["hen", true, "A clucking farm bird"],
    ["ten", true, "Count to this number"],
    ["men", false, "Friendly grown-ups"],
    ["net", true, "Catches butterflies"],
    ["jet", true, "Zooms through the clouds"],
    ["pet", true, "A cuddly animal friend"],
    ["wet", false, "Splashed with water"],
    ["gem", true, "A sparkling jewel"],
    ["leg", false, "Helps you jump and run"],
    ["peg", false, "A wooden pin"],
    // Short I
    ["pig", true, "A pink oinking farm friend"],
    ["wig", true, "Silly dress-up hair"],
    ["dig", false, "Scoop in the dirt"],
    ["big", false, "Very large"],
    ["six", true, "Number after five"],
    ["mix", false, "Stir the cookie batter"],
    ["fix", false, "Make it work again"],
    ["pin", true, "A shiny sewing tack"],
    ["fin", true, "Helps a fish swim"],
    ["bin", true, "A tidy storage basket"],
    ["tin", false, "A little metal box"],
    ["lip", false, "Part of a smile"],
    ["sip", false, "A tiny drink"],
    ["zip", false, "Fasten up a coat"],
    ["sit", false, "Take a seat"],
    ["hit", false, "Tap the baseball"],
    ["lid", true, "Goes on top of a jar"],
    ["bib", true, "Keeps a baby clean"],
    // Short O
    ["dog", true, "A happy barking pup"],
    ["log", true, "A chunky piece of wood"],
    ["hog", true, "A chubby wild pig"],
    ["fog", false, "A misty cloud"],
    ["pot", true, "Cooks warm soup"],
    ["cot", true, "A little folding bed"],
    ["dot", true, "A cute polka spot"],
    ["hot", true, "Steaming warm"],
    ["box", true, "Holds a surprise gift"],
    ["fox", true, "A clever orange critter"],
    ["mop", true, "Sweeps up spills"],
    ["top", true, "A spinning toy"],
    ["pop", true, "A sweet frozen treat"],
    ["hop", false, "Jump like a bunny"],
    ["cob", true, "Sweet yellow corn"],
    ["pod", true, "Holds little green peas"],
    // Short U
    ["cup", true, "Holds warm cocoa"],
    ["pup", true, "A playful baby dog"],
    ["bug", true, "A cute spotted ladybug"],
    ["rug", true, "A soft woven carpet"],
    ["mug", true, "A cozy cup with a handle"],
    ["hug", false, "A warm friendly squeeze"],
    ["jug", true, "Pours fresh milk"],
    ["sun", true, "Shines bright in the sky"],
    ["bun", true, "A warm bakery roll"],
    ["fun", false, "Happy playtime"],
    ["run", false, "Dash really fast"],
    ["bus", true, "A big yellow school ride"],
    ["nut", true, "A crunchy acorn treat"],
    ["hut", true, "A cozy little cottage"],
    ["cut", false, "Snip with scissors"],
    ["tub", true, "A bubbly bath"],
    ["cub", true, "A fluffy baby bear"],
    ["sub", true, "A diving submarine"],
    ["gum", false, "Chewy bubble treat"],
    ["mud", false, "Squishy puddle dirt"]
  ];
  var CVC_WORDS = RAW_WORDS.map(([word, orderable, clue]) => ({
    word,
    onset: word[0],
    vowel: word[1],
    coda: word[2],
    orderable,
    artId: word,
    clue
  }));
  var CVC_MAP = new Map(
    CVC_WORDS.map((entry) => [entry.word, entry])
  );
  var ORDERABLE_WORDS = CVC_WORDS.filter((w) => w.orderable);
  function lookupCvcWord(word) {
    return CVC_MAP.get(word.toLowerCase());
  }
  function hammingDistance(a, b) {
    let diff = 0;
    for (let i = 0; i < 3; i++) {
      if (a[i] !== b[i]) diff++;
    }
    return diff;
  }
  function pickNextOrder(currentWord, recentHistory) {
    const recentSet = new Set(recentHistory.slice(-10));
    const pool = ORDERABLE_WORDS.filter((w) => !recentSet.has(w.word));
    const candidates = pool.length > 0 ? pool : ORDERABLE_WORDS;
    if (!currentWord) {
      const starters = ["cat", "hat", "cup", "dog", "sun", "pig", "bug", "bus"];
      const pick = starters[Math.floor(Math.random() * starters.length)];
      return CVC_MAP.get(pick) ?? ORDERABLE_WORDS[0];
    }
    const oneSwapNeighbors = candidates.filter((w) => hammingDistance(currentWord, w.word) === 1);
    if (oneSwapNeighbors.length > 0 && Math.random() < 0.68) {
      return oneSwapNeighbors[Math.floor(Math.random() * oneSwapNeighbors.length)];
    }
    const diffVowel = candidates.filter((w) => w.vowel !== currentWord[1]);
    const list = diffVowel.length > 0 ? diffVowel : candidates;
    return list[Math.floor(Math.random() * list.length)];
  }
  function buildConsonantTray(target, currentSlots, traySize = 9) {
    const chosen = /* @__PURE__ */ new Set();
    chosen.add(target.onset);
    chosen.add(target.coda);
    for (const ch of currentSlots) {
      if (ch && !isShortVowel(ch)) chosen.add(ch);
    }
    const neighborConsonants = [];
    for (const entry of CVC_WORDS) {
      if (entry.word === target.word) continue;
      if (hammingDistance(entry.word, target.word) === 1) {
        if (!isShortVowel(entry.onset) && !chosen.has(entry.onset)) {
          neighborConsonants.push(entry.onset);
        }
        if (!isShortVowel(entry.coda) && !chosen.has(entry.coda)) {
          neighborConsonants.push(entry.coda);
        }
      }
    }
    shuffleInPlace(neighborConsonants);
    for (const c of neighborConsonants) {
      if (chosen.size >= traySize) break;
      chosen.add(c);
    }
    const commonConsonants = ["b", "c", "d", "f", "g", "h", "j", "l", "m", "n", "p", "r", "s", "t", "v", "w", "x"];
    shuffleInPlace(commonConsonants);
    for (const c of commonConsonants) {
      if (chosen.size >= traySize) break;
      chosen.add(c);
    }
    return Array.from(chosen).sort();
  }
  function shuffleInPlace(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }

  // src/art/cookieArt.ts
  var TEX_SIZE = 256;
  var CX = 128;
  var CY = 128;
  var OUTLINE = "#5c3424";
  function ensureBakeryTextures(scene) {
    ensureParticleTextures(scene);
    for (const entry of CVC_WORDS) {
      const key = getCookieTextureKey(entry.word);
      if (!scene.textures.exists(key)) {
        createCookieTexture(scene, key, entry.word, false);
      }
    }
    if (!scene.textures.exists("cookie_golden_ring")) {
      createGoldenRingTexture(scene);
    }
  }
  function getCookieTextureKey(word) {
    return `cookie_${word.toLowerCase()}`;
  }
  function ensureParticleTextures(scene) {
    if (!scene.textures.exists("fx_flour")) {
      const ct = scene.textures.createCanvas("fx_flour", 64, 64);
      if (ct) {
        const ctx = ct.getContext();
        const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
        grad.addColorStop(0, "rgba(255, 252, 245, 0.96)");
        grad.addColorStop(0.55, "rgba(255, 246, 232, 0.72)");
        grad.addColorStop(1, "rgba(255, 244, 226, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(32, 32, 30, 0, Math.PI * 2);
        ctx.fill();
        ct.refresh();
      }
    }
    if (!scene.textures.exists("fx_star")) {
      const ct = scene.textures.createCanvas("fx_star", 64, 64);
      if (ct) {
        const ctx = ct.getContext();
        ctx.translate(32, 32);
        ctx.fillStyle = "#ffe066";
        ctx.strokeStyle = "#d48b24";
        ctx.lineWidth = 3;
        drawStarPath(ctx, 0, 0, 5, 24, 11);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff9d6";
        drawStarPath(ctx, 0, 0, 5, 12, 5);
        ctx.fill();
        ct.refresh();
      }
    }
    if (!scene.textures.exists("fx_sparkle")) {
      const ct = scene.textures.createCanvas("fx_sparkle", 32, 32);
      if (ct) {
        const ctx = ct.getContext();
        ctx.translate(16, 16);
        ctx.fillStyle = "#fff9d6";
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.quadraticCurveTo(2, -2, 14, 0);
        ctx.quadraticCurveTo(2, 2, 0, 14);
        ctx.quadraticCurveTo(-2, 2, -14, 0);
        ctx.quadraticCurveTo(-2, -2, 0, -14);
        ctx.closePath();
        ctx.fill();
        ct.refresh();
      }
    }
  }
  function createGoldenRingTexture(scene) {
    const ct = scene.textures.createCanvas("cookie_golden_ring", 256, 256);
    if (!ct) return;
    const ctx = ct.getContext();
    const grad = ctx.createRadialGradient(128, 128, 60, 128, 128, 124);
    grad.addColorStop(0, "rgba(255, 232, 122, 0)");
    grad.addColorStop(0.55, "rgba(255, 214, 82, 0.55)");
    grad.addColorStop(0.85, "rgba(255, 190, 48, 0.35)");
    grad.addColorStop(1, "rgba(255, 190, 48, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(128, 128, 124, 0, Math.PI * 2);
    ctx.fill();
    ct.refresh();
  }
  function createCookieTexture(scene, key, word, golden) {
    const ct = scene.textures.createCanvas(key, TEX_SIZE, TEX_SIZE);
    if (!ct) return;
    const ctx = ct.getContext();
    ctx.clearRect(0, 0, TEX_SIZE, TEX_SIZE);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    drawCookieBase(ctx, golden);
    ctx.save();
    drawWordIllustration(ctx, word);
    ctx.restore();
    ct.refresh();
  }
  function drawCookieBase(ctx, golden) {
    ctx.save();
    ctx.fillStyle = "rgba(92, 52, 36, 0.16)";
    ctx.beginPath();
    ctx.arc(CX, CY + 8, 102, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    const scallops = 16;
    const outerR = 102;
    const innerR = 94;
    ctx.beginPath();
    for (let i = 0; i < scallops; i++) {
      const a1 = i / scallops * Math.PI * 2;
      const aMid = (i + 0.5) / scallops * Math.PI * 2;
      const a2 = (i + 1) / scallops * Math.PI * 2;
      const x1 = CX + Math.cos(a1) * innerR;
      const y1 = CY + Math.sin(a1) * innerR;
      const xm = CX + Math.cos(aMid) * (outerR + 4);
      const ym = CY + Math.sin(aMid) * (outerR + 4);
      const x2 = CX + Math.cos(a2) * innerR;
      const y2 = CY + Math.sin(a2) * innerR;
      if (i === 0) ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(xm, ym, x2, y2);
    }
    ctx.closePath();
    const biscuitGrad = ctx.createRadialGradient(CX - 22, CY - 26, 15, CX, CY, 106);
    if (golden) {
      biscuitGrad.addColorStop(0, "#ffe89a");
      biscuitGrad.addColorStop(0.7, "#f2b84b");
      biscuitGrad.addColorStop(1, "#cf8824");
    } else {
      biscuitGrad.addColorStop(0, "#f4d09b");
      biscuitGrad.addColorStop(0.75, "#dda566");
      biscuitGrad.addColorStop(1, "#bc7d42");
    }
    ctx.fillStyle = biscuitGrad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(CX, CY, 83, 0, Math.PI * 2);
    const icingGrad = ctx.createRadialGradient(CX - 18, CY - 22, 8, CX, CY, 85);
    icingGrad.addColorStop(0, "#fffdf9");
    icingGrad.addColorStop(1, "#fff3e2");
    ctx.fillStyle = icingGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(218, 175, 134, 0.7)";
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  function drawStarPath(ctx, cx, cy, spikes, outerR, innerR) {
    let rot = -Math.PI / 2;
    const step = Math.PI / spikes;
    ctx.beginPath();
    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
      rot += step;
      ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
      rot += step;
    }
    ctx.closePath();
  }
  function drawCuteEyes(ctx, x1, x2, y, r = 5.5) {
    ctx.fillStyle = OUTLINE;
    ctx.beginPath();
    ctx.arc(x1, y, r, 0, Math.PI * 2);
    ctx.arc(x2, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x1 - r * 0.3, y - r * 0.35, r * 0.38, 0, Math.PI * 2);
    ctx.arc(x2 - r * 0.3, y - r * 0.35, r * 0.38, 0, Math.PI * 2);
    ctx.fill();
  }
  function drawBlush(ctx, x1, x2, y, r = 9) {
    ctx.fillStyle = "rgba(255, 148, 166, 0.55)";
    ctx.beginPath();
    ctx.ellipse(x1, y, r, r * 0.65, 0, 0, Math.PI * 2);
    ctx.ellipse(x2, y, r, r * 0.65, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function roundRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
  function drawWordIllustration(ctx, word) {
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    switch (word) {
      case "cat":
      case "pet": {
        ctx.fillStyle = word === "cat" ? "#f7b267" : "#d8b498";
        ctx.beginPath();
        ctx.moveTo(80, 108);
        ctx.lineTo(74, 62);
        ctx.lineTo(112, 86);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(176, 108);
        ctx.lineTo(182, 62);
        ctx.lineTo(144, 86);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffb5c5";
        ctx.beginPath();
        ctx.moveTo(85, 98);
        ctx.lineTo(81, 74);
        ctx.lineTo(102, 88);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(171, 98);
        ctx.lineTo(175, 74);
        ctx.lineTo(154, 88);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = word === "cat" ? "#f7b267" : "#d8b498";
        ctx.beginPath();
        ctx.ellipse(CX, 134, 54, 46, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#c97b36";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(CX, 91);
        ctx.lineTo(CX, 105);
        ctx.moveTo(CX - 14, 93);
        ctx.lineTo(CX - 10, 105);
        ctx.moveTo(CX + 14, 93);
        ctx.lineTo(CX + 10, 105);
        ctx.stroke();
        drawCuteEyes(ctx, 106, 150, 128, 6);
        drawBlush(ctx, 92, 164, 142, 9);
        ctx.fillStyle = "#ff7b9c";
        ctx.beginPath();
        ctx.moveTo(CX - 6, 137);
        ctx.lineTo(CX + 6, 137);
        ctx.lineTo(CX, 144);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(CX - 7, 147, 7, 0, Math.PI * 0.9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(CX + 7, 147, 7, Math.PI * 0.1, Math.PI);
        ctx.stroke();
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(64, 134);
        ctx.lineTo(88, 137);
        ctx.moveTo(66, 148);
        ctx.lineTo(88, 145);
        ctx.moveTo(192, 134);
        ctx.lineTo(168, 137);
        ctx.moveTo(190, 148);
        ctx.lineTo(168, 145);
        ctx.stroke();
        break;
      }
      case "hat": {
        ctx.fillStyle = "#f8d27d";
        ctx.beginPath();
        ctx.ellipse(CX, 156, 70, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fae09e";
        ctx.beginPath();
        ctx.moveTo(84, 150);
        ctx.quadraticCurveTo(86, 82, CX, 82);
        ctx.quadraticCurveTo(170, 82, 172, 150);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff8fab";
        ctx.beginPath();
        ctx.ellipse(CX, 146, 44, 11, 0, 0, Math.PI);
        ctx.lineTo(172, 132);
        ctx.ellipse(CX, 132, 44, 10, 0, 0, Math.PI, true);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#8ce0c5";
        ctx.beginPath();
        ctx.arc(154, 138, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "bat": {
        ctx.fillStyle = "#9c89d9";
        ctx.beginPath();
        ctx.moveTo(106, 128);
        ctx.quadraticCurveTo(68, 86, 56, 118);
        ctx.quadraticCurveTo(72, 128, 66, 146);
        ctx.quadraticCurveTo(84, 138, 94, 152);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(150, 128);
        ctx.quadraticCurveTo(188, 86, 200, 118);
        ctx.quadraticCurveTo(184, 128, 190, 146);
        ctx.quadraticCurveTo(172, 138, 162, 152);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#7e6bc4";
        ctx.beginPath();
        ctx.moveTo(104, 104);
        ctx.lineTo(96, 72);
        ctx.lineTo(120, 94);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(152, 104);
        ctx.lineTo(160, 72);
        ctx.lineTo(136, 94);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(CX, 132, 32, 36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawCuteEyes(ctx, 115, 141, 124, 5.5);
        drawBlush(ctx, 104, 152, 136, 7);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(CX, 138, 8, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
        break;
      }
      case "mat":
      case "rug": {
        const mainCol = word === "mat" ? "#e6a66c" : "#8fd3c8";
        const stripeCol = word === "mat" ? "#ff99a8" : "#ffd275";
        ctx.strokeStyle = "#c58b55";
        ctx.lineWidth = 4;
        for (let y = 96; y <= 160; y += 12) {
          ctx.beginPath();
          ctx.moveTo(56, y);
          ctx.lineTo(72, y);
          ctx.moveTo(184, y);
          ctx.lineTo(200, y);
          ctx.stroke();
        }
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 4;
        ctx.fillStyle = mainCol;
        roundRectPath(ctx, 68, 88, 120, 80, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = stripeCol;
        ctx.fillRect(82, 102, 92, 14);
        ctx.fillRect(82, 140, 92, 14);
        ctx.fillStyle = "#fff9ee";
        drawStarPath(ctx, CX, 128, 5, 13, 6);
        ctx.fill();
        break;
      }
      case "rat": {
        ctx.fillStyle = "#b9b4c7";
        ctx.beginPath();
        ctx.arc(88, 92, 24, 0, Math.PI * 2);
        ctx.arc(168, 92, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffc0d0";
        ctx.beginPath();
        ctx.arc(88, 92, 14, 0, Math.PI * 2);
        ctx.arc(168, 92, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#c8c3d6";
        ctx.beginPath();
        ctx.ellipse(CX, 138, 46, 38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawCuteEyes(ctx, 110, 146, 130, 5.5);
        drawBlush(ctx, 96, 160, 144, 8);
        ctx.fillStyle = "#ff7fa3";
        ctx.beginPath();
        ctx.ellipse(CX, 146, 9, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "map": {
        ctx.fillStyle = "#f9e6b8";
        ctx.beginPath();
        ctx.moveTo(68, 86);
        ctx.lineTo(108, 78);
        ctx.lineTo(148, 88);
        ctx.lineTo(188, 80);
        ctx.lineTo(188, 168);
        ctx.lineTo(148, 176);
        ctx.lineTo(108, 166);
        ctx.lineTo(68, 174);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "rgba(130, 92, 54, 0.45)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(108, 78);
        ctx.lineTo(108, 166);
        ctx.moveTo(148, 88);
        ctx.lineTo(148, 176);
        ctx.stroke();
        ctx.strokeStyle = "#6c9a8b";
        ctx.lineWidth = 4;
        ctx.setLineDash([6, 7]);
        ctx.beginPath();
        ctx.moveTo(84, 150);
        ctx.quadraticCurveTo(118, 118, 156, 126);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = "#e55b5b";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(152, 114);
        ctx.lineTo(174, 136);
        ctx.moveTo(174, 114);
        ctx.lineTo(152, 136);
        ctx.stroke();
        break;
      }
      case "cap": {
        ctx.fillStyle = "#69b4e8";
        ctx.beginPath();
        ctx.arc(118, 144, 48, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff928b";
        ctx.beginPath();
        ctx.moveTo(146, 144);
        ctx.quadraticCurveTo(194, 142, 196, 156);
        ctx.quadraticCurveTo(174, 164, 134, 156);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffe066";
        ctx.beginPath();
        ctx.arc(118, 94, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "tap": {
        ctx.fillStyle = "#b9c6d4";
        roundRectPath(ctx, 74, 102, 82, 24, 10);
        ctx.fill();
        ctx.stroke();
        roundRectPath(ctx, 138, 102, 26, 42, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff8fab";
        roundRectPath(ctx, 88, 76, 52, 14, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#b9c6d4";
        ctx.fillRect(108, 90, 12, 12);
        ctx.strokeRect(108, 90, 12, 12);
        ctx.fillStyle = "#69c8f5";
        ctx.beginPath();
        ctx.moveTo(151, 150);
        ctx.quadraticCurveTo(167, 174, 151, 184);
        ctx.quadraticCurveTo(135, 174, 151, 150);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "van":
      case "bus":
      case "cab": {
        const bodyCol = word === "van" ? "#95d9c3" : word === "bus" ? "#ffd15c" : "#ffdf6b";
        ctx.fillStyle = bodyCol;
        roundRectPath(ctx, 62, 98, 132, 60, 16);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#d7f2ff";
        roundRectPath(ctx, 74, 108, 32, 24, 6);
        ctx.fill();
        ctx.stroke();
        roundRectPath(ctx, 114, 108, 32, 24, 6);
        ctx.fill();
        ctx.stroke();
        roundRectPath(ctx, 154, 108, 28, 24, 6);
        ctx.fill();
        ctx.stroke();
        if (word === "cab") {
          ctx.fillStyle = "#ffffff";
          roundRectPath(ctx, 110, 82, 36, 16, 5);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = "#5c4b47";
        ctx.beginPath();
        ctx.arc(92, 162, 16, 0, Math.PI * 2);
        ctx.arc(164, 162, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff5e4";
        ctx.beginPath();
        ctx.arc(92, 162, 7, 0, Math.PI * 2);
        ctx.arc(164, 162, 7, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "pan": {
        ctx.fillStyle = "#6c7585";
        roundRectPath(ctx, 146, 118, 48, 16, 8);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(112, 128, 46, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#4e5663";
        ctx.beginPath();
        ctx.arc(112, 128, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fffdf8";
        ctx.beginPath();
        ctx.ellipse(110, 128, 24, 20, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffbe3d";
        ctx.beginPath();
        ctx.arc(114, 126, 11, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "can": {
        ctx.fillStyle = "#c9d4de";
        roundRectPath(ctx, 88, 82, 80, 96, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff8f7a";
        ctx.fillRect(88, 108, 80, 44);
        ctx.strokeRect(88, 108, 80, 44);
        ctx.fillStyle = "#ffe588";
        ctx.beginPath();
        ctx.arc(CX, 130, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e5edf4";
        ctx.beginPath();
        ctx.ellipse(CX, 84, 40, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "fan": {
        ctx.fillStyle = "#8ad8c4";
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.translate(CX, 116);
          ctx.rotate(i * Math.PI / 2 + 0.4);
          ctx.beginPath();
          ctx.ellipse(0, -24, 14, 24, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = "#ffdf78";
        ctx.beginPath();
        ctx.arc(CX, 116, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffb3c1";
        roundRectPath(ctx, 118, 152, 20, 22, 6);
        ctx.fill();
        ctx.stroke();
        roundRectPath(ctx, 94, 170, 68, 14, 7);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "jam": {
        ctx.fillStyle = "#d94d78";
        roundRectPath(ctx, 86, 98, 84, 80, 18);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff7e8";
        roundRectPath(ctx, 100, 122, 56, 36, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff5e84";
        ctx.beginPath();
        ctx.arc(CX, 142, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ff9eb5";
        roundRectPath(ctx, 80, 78, 96, 24, 10);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "ham": {
        ctx.fillStyle = "#f28482";
        ctx.beginPath();
        ctx.ellipse(CX, 130, 56, 42, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffb5a7";
        ctx.beginPath();
        ctx.ellipse(CX, 130, 44, 30, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff9ee";
        ctx.beginPath();
        ctx.ellipse(116, 128, 14, 10, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "bag": {
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(CX, 98, 22, Math.PI, 0);
        ctx.stroke();
        ctx.lineWidth = 4;
        ctx.fillStyle = "#f7a8b8";
        roundRectPath(ctx, 82, 98, 92, 80, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffe588";
        drawStarPath(ctx, CX, 138, 5, 18, 8);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "tag": {
        ctx.fillStyle = "#a3e4d7";
        ctx.beginPath();
        ctx.moveTo(86, 98);
        ctx.lineTo(128, 72);
        ctx.lineTo(170, 98);
        ctx.lineTo(170, 178);
        ctx.lineTo(86, 178);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff8ee";
        ctx.beginPath();
        ctx.arc(CX, 96, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff8fab";
        drawStarPath(ctx, CX, 140, 5, 18, 8);
        ctx.fill();
        break;
      }
      case "bed":
      case "cot": {
        ctx.fillStyle = "#c88d5c";
        roundRectPath(ctx, 64, 92, 16, 82, 6);
        ctx.fill();
        ctx.stroke();
        roundRectPath(ctx, 176, 114, 16, 60, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff9f0";
        roundRectPath(ctx, 78, 122, 100, 34, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffe8a3";
        roundRectPath(ctx, 82, 106, 36, 20, 9);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = word === "bed" ? "#ff9eb5" : "#95d9c3";
        roundRectPath(ctx, 108, 118, 70, 38, 10);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "red": {
        ctx.fillStyle = "#f25757";
        ctx.beginPath();
        ctx.moveTo(CX, 176);
        ctx.bezierCurveTo(64, 144, 68, 86, 104, 86);
        ctx.bezierCurveTo(118, 86, CX, 102, CX, 102);
        ctx.bezierCurveTo(CX, 102, 138, 86, 152, 86);
        ctx.bezierCurveTo(188, 86, 192, 144, CX, 176);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.beginPath();
        ctx.ellipse(104, 112, 10, 16, -0.4, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "web": {
        ctx.strokeStyle = "#7c8b9c";
        ctx.lineWidth = 3.5;
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4;
          ctx.beginPath();
          ctx.moveTo(CX, CY);
          ctx.lineTo(CX + Math.cos(a) * 62, CY + Math.sin(a) * 62);
          ctx.stroke();
        }
        for (const r of [22, 40, 56]) {
          ctx.beginPath();
          for (let i = 0; i <= 8; i++) {
            const a = i * Math.PI / 4;
            const x = CX + Math.cos(a) * r;
            const y = CY + Math.sin(a) * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        break;
      }
      case "pen": {
        ctx.save();
        ctx.translate(CX, CY);
        ctx.rotate(-0.7);
        ctx.fillStyle = "#74c0fc";
        roundRectPath(ctx, -56, -14, 90, 28, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffe082";
        ctx.beginPath();
        ctx.moveTo(34, -14);
        ctx.lineTo(66, 0);
        ctx.lineTo(34, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = OUTLINE;
        ctx.beginPath();
        ctx.moveTo(54, -5);
        ctx.lineTo(66, 0);
        ctx.lineTo(54, 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        break;
      }
      case "hen": {
        ctx.fillStyle = "#f28482";
        ctx.beginPath();
        ctx.arc(118, 80, 10, 0, Math.PI * 2);
        ctx.arc(132, 78, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff5d6";
        ctx.beginPath();
        ctx.ellipse(CX, 134, 48, 42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#f6d899";
        ctx.beginPath();
        ctx.ellipse(144, 142, 24, 16, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffaa3b";
        ctx.beginPath();
        ctx.moveTo(86, 122);
        ctx.lineTo(68, 130);
        ctx.lineTo(86, 138);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        drawCuteEyes(ctx, 102, 102, 118, 5.5);
        break;
      }
      case "ten":
      case "six": {
        ctx.font = '900 84px "Lilita One", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = word === "ten" ? "#6ec5b8" : "#ff8fab";
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 8;
        const numStr = word === "ten" ? "10" : "6";
        ctx.strokeText(numStr, CX, CY + 6);
        ctx.fillText(numStr, CX, CY + 6);
        break;
      }
      case "net": {
        ctx.strokeStyle = "#b97a45";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(76, 178);
        ctx.lineTo(132, 124);
        ctx.stroke();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 4;
        ctx.fillStyle = "rgba(184, 234, 219, 0.85)";
        ctx.beginPath();
        ctx.ellipse(148, 106, 36, 26, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "jet": {
        ctx.fillStyle = "#8ecae6";
        ctx.beginPath();
        ctx.ellipse(CX, 128, 56, 20, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff99a8";
        ctx.beginPath();
        ctx.moveTo(116, 120);
        ctx.lineTo(100, 78);
        ctx.lineTo(136, 110);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(122, 140);
        ctx.lineTo(148, 176);
        ctx.lineTo(146, 130);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fffdf7";
        ctx.beginPath();
        ctx.arc(154, 118, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "gem": {
        ctx.fillStyle = "#80e5ff";
        ctx.beginPath();
        ctx.moveTo(92, 92);
        ctx.lineTo(164, 92);
        ctx.lineTo(186, 120);
        ctx.lineTo(CX, 178);
        ctx.lineTo(70, 120);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#c5f4ff";
        ctx.beginPath();
        ctx.moveTo(108, 92);
        ctx.lineTo(148, 92);
        ctx.lineTo(154, 120);
        ctx.lineTo(102, 120);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case "pig":
      case "hog": {
        const col = word === "pig" ? "#ffb3c6" : "#d99982";
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(86, 94, 18, 22, -0.4, 0, Math.PI * 2);
        ctx.ellipse(170, 94, 18, 22, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(CX, 134, 50, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawCuteEyes(ctx, 108, 148, 120, 6);
        ctx.fillStyle = "#ff8fab";
        ctx.beginPath();
        ctx.ellipse(CX, 146, 24, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = OUTLINE;
        ctx.beginPath();
        ctx.ellipse(120, 146, 4, 6, 0, 0, Math.PI * 2);
        ctx.ellipse(136, 146, 4, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "wig": {
        ctx.fillStyle = "#c89ef5";
        const puffs = [
          [CX, 98, 30],
          [96, 108, 26],
          [160, 108, 26],
          [84, 136, 24],
          [172, 136, 24],
          [90, 160, 20],
          [166, 160, 20]
        ];
        for (const [x, y, r] of puffs) {
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = "#fff3e2";
        ctx.beginPath();
        ctx.ellipse(CX, 142, 26, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "pin": {
        ctx.strokeStyle = "#9eaab8";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(86, 174);
        ctx.lineTo(154, 106);
        ctx.stroke();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 4;
        ctx.fillStyle = "#ff6b7a";
        ctx.beginPath();
        ctx.arc(158, 100, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.beginPath();
        ctx.arc(151, 93, 6, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "fin": {
        ctx.fillStyle = "#6ec6e6";
        ctx.beginPath();
        ctx.moveTo(86, 152);
        ctx.quadraticCurveTo(106, 78, 164, 86);
        ctx.quadraticCurveTo(146, 126, 166, 152);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#4ea8de";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(70, 156);
        ctx.quadraticCurveTo(98, 142, 128, 156);
        ctx.quadraticCurveTo(158, 170, 186, 156);
        ctx.stroke();
        break;
      }
      case "bin": {
        ctx.fillStyle = "#8ee3c8";
        ctx.beginPath();
        ctx.moveTo(84, 96);
        ctx.lineTo(172, 96);
        ctx.lineTo(162, 174);
        ctx.lineTo(94, 174);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#66c7aa";
        roundRectPath(ctx, 76, 84, 104, 16, 8);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "lid": {
        ctx.fillStyle = "#ff9eb5";
        ctx.beginPath();
        ctx.arc(CX, 98, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#b9c6d4";
        ctx.beginPath();
        ctx.ellipse(CX, 144, 64, 24, 0, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        roundRectPath(ctx, 60, 140, 136, 14, 7);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "bib": {
        ctx.fillStyle = "#a8e6cf";
        ctx.beginPath();
        ctx.arc(CX, 134, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff3e2";
        ctx.beginPath();
        ctx.arc(CX, 96, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff8fab";
        drawStarPath(ctx, CX, 144, 5, 16, 7);
        ctx.fill();
        break;
      }
      case "dog":
      case "pup": {
        const fur = word === "dog" ? "#d49a6a" : "#f2c68f";
        const ear = word === "dog" ? "#8c5838" : "#b87a48";
        ctx.fillStyle = ear;
        ctx.beginPath();
        ctx.ellipse(78, 132, 18, 36, 0.25, 0, Math.PI * 2);
        ctx.ellipse(178, 132, 18, 36, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = fur;
        ctx.beginPath();
        ctx.ellipse(CX, 130, 48, 44, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawCuteEyes(ctx, 108, 148, 122, 6);
        drawBlush(ctx, 94, 162, 138, 8);
        ctx.fillStyle = "#ff7b9c";
        ctx.beginPath();
        ctx.ellipse(CX, 158, 9, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = OUTLINE;
        ctx.beginPath();
        ctx.ellipse(CX, 138, 11, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "log": {
        ctx.fillStyle = "#a46c43";
        roundRectPath(ctx, 68, 108, 120, 54, 24);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#f0cfa0";
        ctx.beginPath();
        ctx.ellipse(166, 135, 18, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#c48d56";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(166, 135, 9, 14, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3.5;
        ctx.fillStyle = "#7bc96f";
        ctx.beginPath();
        ctx.ellipse(106, 94, 16, 9, -0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "pot": {
        ctx.fillStyle = "#ff8fab";
        roundRectPath(ctx, 82, 104, 92, 66, 16);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(78, 122, 12, Math.PI * 0.5, Math.PI * 1.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(178, 122, 12, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
        ctx.lineWidth = 4;
        ctx.fillStyle = "#ffb3c6";
        roundRectPath(ctx, 76, 92, 104, 16, 8);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(CX, 84, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "dot": {
        const dots = [
          [CX, CY, 34, "#ff7b9c"],
          [86, 102, 14, "#74c0fc"],
          [170, 106, 12, "#ffe066"],
          [92, 164, 12, "#8ce0c5"],
          [168, 160, 14, "#c89ef5"]
        ];
        for (const [x, y, r, col] of dots) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case "hot": {
        ctx.strokeStyle = "#ff8c61";
        ctx.lineWidth = 5;
        for (const sx of [108, CX, 148]) {
          ctx.beginPath();
          ctx.moveTo(sx, 98);
          ctx.quadraticCurveTo(sx - 8, 86, sx, 74);
          ctx.stroke();
        }
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 4;
        ctx.fillStyle = "#ff7b6b";
        roundRectPath(ctx, 88, 108, 80, 62, 16);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "box": {
        ctx.fillStyle = "#ffd97d";
        roundRectPath(ctx, 84, 102, 88, 72, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff7b9c";
        ctx.fillRect(118, 102, 20, 72);
        ctx.fillRect(84, 128, 88, 20);
        ctx.strokeRect(118, 102, 20, 72);
        ctx.beginPath();
        ctx.ellipse(112, 92, 18, 12, -0.3, 0, Math.PI * 2);
        ctx.ellipse(144, 92, 18, 12, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "fox": {
        ctx.fillStyle = "#f78c40";
        ctx.beginPath();
        ctx.moveTo(82, 114);
        ctx.lineTo(74, 66);
        ctx.lineTo(116, 92);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(174, 114);
        ctx.lineTo(182, 66);
        ctx.lineTo(140, 92);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(74, 126);
        ctx.quadraticCurveTo(CX, 84, 182, 126);
        ctx.quadraticCurveTo(164, 174, CX, 176);
        ctx.quadraticCurveTo(92, 174, 74, 126);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff7e8";
        ctx.beginPath();
        ctx.ellipse(98, 152, 22, 16, 0.3, 0, Math.PI * 2);
        ctx.ellipse(158, 152, 22, 16, -0.3, 0, Math.PI * 2);
        ctx.fill();
        drawCuteEyes(ctx, 106, 150, 128, 6);
        ctx.fillStyle = OUTLINE;
        ctx.beginPath();
        ctx.arc(CX, 162, 8, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "mop": {
        ctx.strokeStyle = "#c88d5c";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(CX, 72);
        ctx.lineTo(CX, 134);
        ctx.stroke();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 4;
        ctx.fillStyle = "#a8e6cf";
        ctx.beginPath();
        ctx.moveTo(96, 130);
        ctx.lineTo(160, 130);
        ctx.lineTo(176, 174);
        ctx.lineTo(80, 174);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "top": {
        ctx.fillStyle = "#ff8fab";
        ctx.beginPath();
        ctx.moveTo(76, 126);
        ctx.lineTo(180, 126);
        ctx.lineTo(CX, 182);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffe066";
        ctx.beginPath();
        ctx.ellipse(CX, 126, 52, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#74c0fc";
        roundRectPath(ctx, 118, 84, 20, 42, 8);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "pop": {
        ctx.fillStyle = "#e6b882";
        roundRectPath(ctx, 118, 146, 20, 36, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff85a1";
        roundRectPath(ctx, 94, 78, 68, 76, 28);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffe066";
        ctx.fillRect(96, 114, 64, 18);
        break;
      }
      case "cob": {
        ctx.fillStyle = "#ffd449";
        ctx.beginPath();
        ctx.ellipse(CX, 122, 26, 46, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#7bd389";
        ctx.beginPath();
        ctx.ellipse(104, 146, 16, 32, -0.45, 0, Math.PI * 2);
        ctx.ellipse(152, 146, 16, 32, 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "pod": {
        ctx.fillStyle = "#72cc82";
        ctx.beginPath();
        ctx.ellipse(CX, 134, 62, 24, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#a8f0b0";
        for (const px of [96, CX, 160]) {
          ctx.beginPath();
          ctx.arc(px, 130, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      case "cup":
      case "mug": {
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(166, 132, 18, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
        ctx.strokeStyle = word === "cup" ? "#8ce0c5" : "#ff99a8";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(166, 132, 18, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 4;
        ctx.fillStyle = word === "cup" ? "#8ce0c5" : "#ff99a8";
        roundRectPath(ctx, 84, 100, 82, 70, 18);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff9ee";
        drawStarPath(ctx, 125, 136, 5, 16, 7);
        ctx.fill();
        break;
      }
      case "bug": {
        ctx.fillStyle = "#ff6b6b";
        ctx.beginPath();
        ctx.ellipse(CX, 138, 44, 42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#5c3d38";
        ctx.beginPath();
        ctx.arc(CX, 98, 22, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(CX, 98);
        ctx.lineTo(CX, 180);
        ctx.stroke();
        ctx.fillStyle = "#5c3d38";
        for (const [sx, sy] of [[106, 126], [150, 126], [108, 154], [148, 154]]) {
          ctx.beginPath();
          ctx.arc(sx, sy, 8, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "jug": {
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(164, 134, 18, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
        ctx.lineWidth = 4;
        ctx.fillStyle = "#a9def9";
        ctx.beginPath();
        ctx.ellipse(124, 146, 38, 34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        roundRectPath(ctx, 104, 84, 40, 36, 10);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "sun": {
        ctx.fillStyle = "#ffbe3d";
        for (let i = 0; i < 12; i++) {
          const a = i * Math.PI * 2 / 12;
          ctx.beginPath();
          ctx.arc(CX + Math.cos(a) * 56, CY + Math.sin(a) * 56, 11, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = "#ffe066";
        ctx.beginPath();
        ctx.arc(CX, CY, 46, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawCuteEyes(ctx, 112, 144, 122, 5.5);
        drawBlush(ctx, 100, 156, 134, 8);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(CX, 132, 12, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        break;
      }
      case "bun": {
        ctx.fillStyle = "#e8a864";
        ctx.beginPath();
        ctx.ellipse(CX, 138, 56, 40, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff5dc";
        for (const [sx, sy] of [[104, 118], [128, 112], [150, 120], [116, 132], [140, 134]]) {
          ctx.beginPath();
          ctx.ellipse(sx, sy, 6, 3.5, 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case "nut": {
        ctx.fillStyle = "#d99a5b";
        ctx.beginPath();
        ctx.ellipse(CX, 142, 36, 38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#8d5b3c";
        ctx.beginPath();
        ctx.ellipse(CX, 110, 44, 22, 0, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        roundRectPath(ctx, 122, 76, 12, 16, 5);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "hut": {
        ctx.fillStyle = "#f6d8ae";
        roundRectPath(ctx, 88, 124, 80, 52, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#c88d5c";
        roundRectPath(ctx, 114, 142, 28, 34, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#e69f56";
        ctx.beginPath();
        ctx.moveTo(72, 128);
        ctx.lineTo(CX, 78);
        ctx.lineTo(184, 128);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "tub": {
        ctx.fillStyle = "#d8f3ff";
        for (const [bx, by, br] of [[96, 108, 16], [122, 100, 20], [150, 108, 16]]) {
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = "#ffb3c6";
        roundRectPath(ctx, 72, 118, 112, 48, 22);
        ctx.fill();
        ctx.stroke();
        break;
      }
      case "cub": {
        ctx.fillStyle = "#b97a4b";
        ctx.beginPath();
        ctx.arc(88, 94, 18, 0, Math.PI * 2);
        ctx.arc(168, 94, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(CX, 134, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#f2cfa8";
        ctx.beginPath();
        ctx.ellipse(CX, 146, 22, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        drawCuteEyes(ctx, 108, 148, 124, 6);
        ctx.fillStyle = OUTLINE;
        ctx.beginPath();
        ctx.ellipse(CX, 140, 8, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "sub": {
        ctx.fillStyle = "#ffd15c";
        roundRectPath(ctx, 116, 86, 24, 24, 6);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(CX, 134, 58, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#8ecae6";
        for (const px of [100, CX, 156]) {
          ctx.beginPath();
          ctx.arc(px, 134, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        break;
      }
      default: {
        ctx.fillStyle = "#ffb5c5";
        drawStarPath(ctx, CX, CY, 5, 56, 28);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff9ee";
        drawStarPath(ctx, CX, CY, 5, 32, 16);
        ctx.fill();
        const sprinkleCols = ["#ffe066", "#8ce0c5", "#74c0fc", "#ff7b9c"];
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI * 2 / 8;
          ctx.fillStyle = sprinkleCols[i % sprinkleCols.length];
          ctx.beginPath();
          ctx.arc(CX + Math.cos(a) * 64, CY + Math.sin(a) * 64, 5, 0, Math.PI * 2);
          ctx.fill();
        }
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

  // src/systems/bakeryAudio.ts
  var BakeryAudio = class {
    mgr;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "sugar_spell_bakery_muted"
      });
    }
    async preload() {
      const res = await this.mgr.load({ bgm: "assets/audio/bakery_bgm.mp3" });
      this.bgmLoaded = res.loaded.includes("bgm");
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted && this.bgmLoaded) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    toggleMute() {
      const next = this.mgr.toggleMute();
      if (!next && !this.bgmStarted && this.bgmLoaded) {
        this.unlockAndStartBgm();
      }
      return next;
    }
    dispose() {
      this.mgr.dispose();
    }
    getSfxBus() {
      if (this.mgr.isMuted()) return null;
      this.mgr.unlock();
      const ctx = this.mgr.context;
      const out = this.mgr.sfxGain;
      if (!ctx || !out) return null;
      return { ctx, out };
    }
    /** Warm wooden tile pickup clack */
    playTilePickup() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.045);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 6e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.07);
      osc.connect(gain).connect(out);
      osc.start(now);
      osc.stop(now + 0.08);
    }
    /** Crisp magnetic wooden snap into a cookie mold slot */
    playTileSnap(slotIndex) {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const wood = ctx.createOscillator();
      const woodGain = ctx.createGain();
      wood.type = "triangle";
      const basePitch = 240 + slotIndex * 45;
      wood.frequency.setValueAtTime(basePitch * 1.4, now);
      wood.frequency.exponentialRampToValueAtTime(basePitch, now + 0.055);
      woodGain.gain.setValueAtTime(1e-3, now);
      woodGain.gain.linearRampToValueAtTime(0.32, now + 5e-3);
      woodGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      wood.connect(woodGain).connect(out);
      wood.start(now);
      wood.stop(now + 0.1);
      const bell = ctx.createOscillator();
      const bellGain = ctx.createGain();
      bell.type = "sine";
      const notes = [523.25, 659.25, 783.99];
      bell.frequency.setValueAtTime(notes[slotIndex % 3], now);
      bellGain.gain.setValueAtTime(1e-3, now);
      bellGain.gain.linearRampToValueAtTime(0.16, now + 0.01);
      bellGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
      bell.connect(bellGain).connect(out);
      bell.start(now);
      bell.stop(now + 0.2);
    }
    /** Soft airy puff of flour */
    playFlourPuff() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const dur = 0.18;
      const bufferSize = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(600, now + dur);
      filter.Q.value = 1.2;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + dur);
      noise.connect(filter).connect(gain).connect(out);
      noise.start(now);
    }
    /** Sparkling ascending chime when a real CVC word pops into a treat */
    playValidWord() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      this.playFlourPuff();
      const freqs = [523.25, 659.25, 783.99, 1046.5];
      freqs.forEach((f, idx) => {
        const t = now + idx * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.32);
        osc.connect(gain).connect(out);
        osc.start(t);
        osc.stop(t + 0.35);
      });
    }
    /** Harmless gentle puff/wobble fizzle when 3 letters don't form a CVC word */
    playInvalidFizzle() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(210, now + 0.16);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.19);
      osc.connect(gain).connect(out);
      osc.start(now);
      osc.stop(now + 0.2);
      this.playFlourPuff();
    }
    /** Warm bakery shop bell + celebratory chord when an order is fulfilled */
    playOrderComplete() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const chord = [587.33, 739.99, 880, 1174.66];
      chord.forEach((f, idx) => {
        const t = now + idx * 0.065;
        const osc = ctx.createOscillator();
        const overtone = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t);
        overtone.type = "sine";
        overtone.frequency.setValueAtTime(f * 2, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.2, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.48);
        osc.connect(gain);
        overtone.connect(gain);
        gain.connect(out);
        osc.start(t);
        overtone.start(t);
        osc.stop(t + 0.5);
        overtone.stop(t + 0.5);
      });
    }
    /** Golden Cookie Bonus Round fanfare! */
    playGoldenFanfare() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
      notes.forEach((f, idx) => {
        const t = now + idx * 0.075;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.22, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.55);
        osc.connect(gain).connect(out);
        osc.start(t);
        osc.stop(t + 0.58);
      });
    }
    /** Soft sparkle ping for hint or UI button */
    playUiClick() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(680, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.05);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      osc.connect(gain).connect(out);
      osc.start(now);
      osc.stop(now + 0.1);
    }
  };

  // src/scenes/BakeryScene.ts
  var STREAK_FOR_GOLDEN = 3;
  var GOLDEN_DURATION_SEC = 22;
  var STORAGE_KEY = "sugar_spell_bakery_v1";
  var BakeryScene = class extends import_phaser.default.Scene {
    audio;
    // Game state
    screen = "title";
    score = 0;
    ordersCompleted = 0;
    streak = 0;
    bestStreak = 0;
    goldenBonusActive = false;
    goldenTimer = 0;
    goldenTreatsBaked = 0;
    currentOrder;
    orderHistory = [];
    hintLevel = 0;
    lastBakedWord = null;
    lastBakedValid = false;
    orderTransitioning = false;
    catMood = "idle";
    simTime = 0;
    // Mold slots: [onset, vowel, coda]
    slotTiles = [null, null, null];
    trayTiles = [];
    nextTileId = 1;
    currentConsonants = [];
    // Display objects
    bgImage;
    goldenTintOverlay;
    sheetSprite;
    moldSlotBgs = [];
    moldSlotLabels = [];
    moldSlotZones = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 }
    ];
    // Live baked treat preview
    bakedGlow;
    bakedCookie;
    bakedWordRibbon;
    bakedWordBg;
    bakedWordText;
    emptyPromptText;
    // Order card
    orderCard;
    orderCardBg;
    orderHeaderText;
    orderCookieImg;
    orderHintText;
    goldenBarBg;
    goldenBarFill;
    // Right side: Chef Cat & Bakery Box
    chefCat;
    bakeryBox;
    boxCountBadge;
    boxCountBg;
    boxCountText;
    // Tray & buttons
    trayBg;
    hintBtn;
    clearBtn;
    muteBtn;
    muteBtnText;
    // HUD pills
    hudContainer;
    hudBg;
    ordersHudText;
    streakHudText;
    scoreHudText;
    goldenBanner;
    goldenBannerBg;
    goldenBannerText;
    // Layout cache
    layout;
    resizeHandler;
    keyHandler;
    constructor() {
      super({ key: "BakeryScene" });
    }
    init() {
      this.screen = "title";
      this.score = 0;
      this.ordersCompleted = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.goldenBonusActive = false;
      this.goldenTimer = 0;
      this.goldenTreatsBaked = 0;
      this.orderHistory = [];
      this.hintLevel = 0;
      this.lastBakedWord = null;
      this.lastBakedValid = false;
      this.orderTransitioning = false;
      this.catMood = "idle";
      this.slotTiles = [null, null, null];
      this.trayTiles = [];
      this.nextTileId = 1;
      this.simTime = 0;
    }
    preload() {
      this.load.image("bakery_bg", "assets/backgrounds/bakery_bg.png");
      this.load.image("bakery_box", "assets/sprites/bakery_box.png");
      this.load.image("wooden_tile", "assets/sprites/wooden_tile.png");
      this.load.image("cookie_sheet", "assets/sprites/cookie_sheet.png");
      this.load.spritesheet("chef_cat", "assets/sprites/chef_cat_sheet_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      if (!this.audio) {
        this.audio = new BakeryAudio();
        void this.audio.preload();
      }
      ensureBakeryTextures(this);
      this.layout = this.computeLayout(this.scale.width, this.scale.height);
      void loadState(STORAGE_KEY, {
        bestScore: 0,
        bestStreak: 0,
        totalBaked: 0
      }).then((saved) => {
        if (saved && typeof saved.bestStreak === "number") {
          this.bestStreak = Math.max(this.bestStreak, saved.bestStreak);
        }
      });
      this.buildBackground();
      this.buildBakingStage();
      this.buildOrderCard();
      this.buildRightCounter();
      this.buildTrayBackdrop();
      this.buildHud();
      this.buildActionButtons();
      this.currentOrder = pickNextOrder(null, this.orderHistory);
      this.orderHistory.push(this.currentOrder.word);
      this.rebuildTileTray(true);
      this.refreshOrderCard();
      this.applyLayout();
      this.setupDragListeners();
      this.setupKeyboardListeners();
      this.resizeHandler = (gameSize) => {
        this.layout = this.computeLayout(gameSize.width, gameSize.height);
        this.applyLayout();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", this.handleShutdown, this);
      this.wireTitleOverlay();
      this.registerWindowHandle();
    }
    handleShutdown() {
      if (this.resizeHandler) {
        this.scale.off("resize", this.resizeHandler);
        this.resizeHandler = void 0;
      }
      if (this.keyHandler) {
        window.removeEventListener("keydown", this.keyHandler);
        this.keyHandler = void 0;
      }
    }
    wireTitleOverlay() {
      const overlay = document.getElementById("title-overlay");
      const startBtn = document.getElementById("start-btn");
      const hintEl = document.getElementById("title-hint");
      if (startBtn) {
        startBtn.disabled = false;
      }
      if (hintEl) {
        const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
        hintEl.textContent = isCoarse ? "Tap or drag wooden tiles into the 3 cookie slots!" : "Drag, click, or type letters into the 3 cookie slots!";
      }
      const startGame = () => {
        if (this.screen === "playing") return;
        this.screen = "playing";
        this.audio.unlockAndStartBgm();
        this.audio.playUiClick();
        if (overlay) overlay.classList.add("hidden");
        this.pulseChefCat("happy", 900);
        this.spawnFlourPuff(this.layout.sheetX, this.layout.cookieY, 10);
      };
      if (startBtn) {
        startBtn.onclick = startGame;
      }
      if (overlay) {
        overlay.onclick = (e) => {
          if (e.target === overlay) startGame();
        };
      }
    }
    startFromExternal() {
      const overlay = document.getElementById("title-overlay");
      if (overlay) overlay.classList.add("hidden");
      this.screen = "playing";
      this.audio?.unlockAndStartBgm();
    }
    computeLayout(w, h) {
      const compact = h < 480 || w < 720;
      const hudY = compact ? 22 : 30;
      const stageTop = compact ? 48 : 68;
      const trayHeight = compact ? Math.max(114, h * 0.31) : Math.max(166, h * 0.27);
      const stageBottom = h - trayHeight - (compact ? 6 : 12);
      const stageH = Math.max(160, stageBottom - stageTop);
      const sheetW = Math.min(w * 0.48, stageH * 1.48, compact ? 370 : 540);
      const sheetH = Math.min(stageH * 0.92, sheetW * 0.64);
      const sheetX = w * 0.5;
      const sheetY = stageTop + stageH * 0.52;
      const slotSize = import_phaser.default.Math.Clamp(
        Math.min(sheetW * 0.21, sheetH * 0.33),
        compact ? 46 : 62,
        86
      );
      const slotGap = Math.max(8, slotSize * 0.16);
      const moldY = sheetY + sheetH * 0.24;
      const cookieY = sheetY - sheetH * 0.23;
      const cookieSize = import_phaser.default.Math.Clamp(sheetH * 0.42, compact ? 62 : 92, 138);
      const sideMargin = Math.max(12, w * 0.025);
      const leftAvail = Math.max(110, sheetX - sheetW * 0.5 - sideMargin * 1.6);
      const orderW = import_phaser.default.Math.Clamp(leftAvail, compact ? 116 : 156, 224);
      const orderH = import_phaser.default.Math.Clamp(stageH * (compact ? 0.68 : 0.78), compact ? 124 : 196, 280);
      const orderX = Math.max(orderW * 0.5 + sideMargin, (sheetX - sheetW * 0.5) * 0.5);
      const orderY = stageTop + stageH * (compact ? 0.4 : 0.47);
      const rightX = Math.min(w - sideMargin - 70, sheetX + sheetW * 0.5 + (w - (sheetX + sheetW * 0.5)) * 0.5);
      const catY = stageTop + stageH * 0.4;
      const boxY = stageTop + stageH * 0.75;
      const trayTop = stageBottom + (compact ? 4 : 8);
      const trayTileSize = import_phaser.default.Math.Clamp(
        Math.min((h - trayTop - 16) * 0.44, (w - 48) / 10.6),
        44,
        74
      );
      const vowelRowY = trayTop + trayTileSize * 0.58;
      const consonantRowY = vowelRowY + trayTileSize + (compact ? 7 : 11);
      return {
        w,
        h,
        compact,
        hudY,
        stageTop,
        stageBottom,
        sheetX,
        sheetY,
        sheetW,
        sheetH,
        cookieY,
        cookieSize,
        moldY,
        slotSize,
        slotGap,
        orderX,
        orderY,
        orderW,
        orderH,
        rightX,
        catY,
        boxY,
        trayTop,
        trayTileSize,
        vowelRowY,
        consonantRowY
      };
    }
    buildBackground() {
      this.bgImage = this.add.image(0, 0, "bakery_bg").setOrigin(0.5).setDepth(0);
      this.goldenTintOverlay = this.add.rectangle(0, 0, 100, 100, 16766287, 0).setOrigin(0).setDepth(1);
    }
    buildBakingStage() {
      this.sheetSprite = this.add.image(0, 0, "cookie_sheet").setOrigin(0.5).setDepth(10);
      this.bakedGlow = this.add.image(0, 0, "cookie_golden_ring").setOrigin(0.5).setDepth(14).setAlpha(0);
      this.bakedCookie = this.add.image(0, 0, getCookieTextureKey("cat")).setOrigin(0.5).setDepth(15).setVisible(false);
      this.emptyPromptText = this.add.text(0, 0, "Place 3 tiles to bake!", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "18px",
        color: "#9e7556"
      }).setOrigin(0.5).setDepth(14);
      this.bakedWordRibbon = this.add.container(0, 0).setDepth(18).setVisible(false);
      this.bakedWordBg = this.add.graphics();
      this.bakedWordText = this.add.text(0, 0, "", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "22px",
        color: "#5c3424"
      }).setOrigin(0.5);
      this.bakedWordRibbon.add([this.bakedWordBg, this.bakedWordText]);
      this.moldSlotBgs = [];
      this.moldSlotLabels = [];
      const slotTitles = ["1st", "vowel", "3rd"];
      for (let i = 0; i < 3; i++) {
        const g = this.add.graphics().setDepth(12);
        this.moldSlotBgs.push(g);
        const lbl = this.add.text(0, 0, slotTitles[i], {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "13px",
          color: i === 1 ? "#b8506b" : "#4a7a6c"
        }).setOrigin(0.5).setDepth(13);
        this.moldSlotLabels.push(lbl);
      }
    }
    buildOrderCard() {
      this.orderCard = this.add.container(0, 0).setDepth(16);
      this.orderCardBg = this.add.graphics();
      this.orderHeaderText = this.add.text(0, 0, "ORDER", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "18px",
        color: "#6b3928"
      }).setOrigin(0.5);
      this.orderCookieImg = this.add.image(0, 0, getCookieTextureKey("cat")).setOrigin(0.5);
      this.orderHintText = this.add.text(0, 0, "_  _  _", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "22px",
        color: "#7c5240"
      }).setOrigin(0.5);
      this.goldenBarBg = this.add.graphics();
      this.goldenBarFill = this.add.graphics();
      this.orderCard.add([
        this.orderCardBg,
        this.orderHeaderText,
        this.orderCookieImg,
        this.orderHintText,
        this.goldenBarBg,
        this.goldenBarFill
      ]);
    }
    buildRightCounter() {
      this.chefCat = this.add.sprite(0, 0, "chef_cat", 0).setOrigin(0.5).setDepth(11);
      this.bakeryBox = this.add.image(0, 0, "bakery_box").setOrigin(0.5).setDepth(13);
      this.boxCountBadge = this.add.container(0, 0).setDepth(17);
      this.boxCountBg = this.add.graphics();
      this.boxCountText = this.add.text(0, 0, "0", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "18px",
        color: "#6b3928"
      }).setOrigin(0.5);
      this.boxCountBadge.add([this.boxCountBg, this.boxCountText]);
    }
    buildTrayBackdrop() {
      this.trayBg = this.add.graphics().setDepth(8);
    }
    buildHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(30);
      this.hudBg = this.add.graphics();
      this.ordersHudText = this.add.text(0, 0, "Orders: 0", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "18px",
        color: "#5c3424"
      }).setOrigin(0.5);
      this.streakHudText = this.add.text(0, 0, "Streak: 0/3", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "18px",
        color: "#c46a22"
      }).setOrigin(0.5);
      this.scoreHudText = this.add.text(0, 0, "Score: 0", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "18px",
        color: "#3c7a69"
      }).setOrigin(0.5);
      this.hudContainer.add([
        this.hudBg,
        this.ordersHudText,
        this.streakHudText,
        this.scoreHudText
      ]);
      this.goldenBanner = this.add.container(0, 0).setDepth(35).setVisible(false);
      this.goldenBannerBg = this.add.graphics();
      this.goldenBannerText = this.add.text(0, 0, "\u2605 GOLDEN COOKIE BONUS! 2x POINTS \u2605", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "20px",
        color: "#6b3912"
      }).setOrigin(0.5);
      this.goldenBanner.add([this.goldenBannerBg, this.goldenBannerText]);
    }
    buildActionButtons() {
      this.hintBtn = this.createPillButton("Hint", 16770206, 13933368, "#6b3e16", () => {
        this.triggerHint();
      });
      this.clearBtn = this.createPillButton("Clear", 16766428, 14056592, "#6b283a", () => {
        this.clearAllSlots(true);
      });
      this.muteBtn = this.createPillButton("Sound: ON", 14087144, 7782312, "#2b594d", () => {
        const muted = this.audio.toggleMute();
        this.muteBtnText.setText(muted ? "Sound: OFF" : "Sound: ON");
        this.redrawPillButton(
          this.muteBtn,
          muted ? 15915472 : 14087144,
          muted ? 12880762 : 7782312
        );
        if (!muted) this.audio.playUiClick();
      });
      this.muteBtnText = this.muteBtn.getData("label");
    }
    createPillButton(text, fillColor, strokeColor, textColor, onClick) {
      const c = this.add.container(0, 0).setDepth(30);
      const g = this.add.graphics();
      const t = this.add.text(0, 0, text, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "16px",
        color: textColor
      }).setOrigin(0.5);
      c.add([g, t]);
      c.setData("bg", g);
      c.setData("label", t);
      c.setData("fill", fillColor);
      c.setData("stroke", strokeColor);
      c.setData("w", 104);
      c.setData("h", 44);
      this.redrawPillButton(c, fillColor, strokeColor);
      c.setInteractive(
        new import_phaser.default.Geom.Rectangle(-52, -22, 104, 44),
        import_phaser.default.Geom.Rectangle.Contains
      );
      c.on("pointerdown", () => {
        if (this.screen !== "playing") return;
        this.tweens.add({
          targets: c,
          scaleX: 0.93,
          scaleY: 0.93,
          duration: 60,
          yoyo: true
        });
        onClick();
      });
      return c;
    }
    redrawPillButton(c, fillColor, strokeColor) {
      const g = c.getData("bg");
      const bw = c.getData("w") || 104;
      const bh = c.getData("h") || 44;
      c.setData("fill", fillColor);
      c.setData("stroke", strokeColor);
      g.clear();
      g.fillStyle(strokeColor, 0.25);
      g.fillRoundedRect(-bw / 2, -bh / 2 + 3, bw, bh, bh / 2);
      g.fillStyle(fillColor, 1);
      g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
      g.lineStyle(3, strokeColor, 1);
      g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
    }
    applyLayout() {
      const L = this.layout;
      const bgScale = Math.max(L.w / 2048, L.h / 1024);
      this.bgImage.setPosition(L.w * 0.5, L.h * 0.5).setScale(bgScale);
      this.goldenTintOverlay.setPosition(0, 0).setSize(L.w, L.h);
      this.sheetSprite.setPosition(L.sheetX, L.sheetY).setDisplaySize(L.sheetW, L.sheetH);
      this.bakedCookie.setPosition(L.sheetX, L.cookieY).setDisplaySize(L.cookieSize, L.cookieSize);
      this.bakedGlow.setPosition(L.sheetX, L.cookieY).setDisplaySize(L.cookieSize * 1.4, L.cookieSize * 1.4);
      this.emptyPromptText.setPosition(L.sheetX, L.cookieY).setFontSize(L.compact ? "14px" : "18px");
      const cookieBottom = L.cookieY + L.cookieSize * 0.46;
      const moldTop = L.moldY - L.slotSize * 0.5;
      const ribbonY = (cookieBottom + moldTop) * 0.5;
      this.bakedWordRibbon.setPosition(L.sheetX, ribbonY);
      this.bakedWordText.setFontSize(L.compact ? "16px" : "21px");
      this.redrawWordRibbon();
      const totalMoldW = L.slotSize * 3 + L.slotGap * 2;
      const startX = L.sheetX - totalMoldW * 0.5 + L.slotSize * 0.5;
      for (let i = 0; i < 3; i++) {
        const sx = startX + i * (L.slotSize + L.slotGap);
        const sy = L.moldY;
        this.moldSlotZones[i] = { x: sx, y: sy };
        this.drawMoldSlot(i, false);
        this.moldSlotLabels[i].setPosition(sx, sy + L.slotSize * 0.5 + (L.compact ? 9 : 12)).setFontSize(L.compact ? "11px" : "13px");
      }
      this.orderCard.setPosition(L.orderX, L.orderY);
      this.redrawOrderCardFrame();
      this.orderHeaderText.setPosition(0, -L.orderH * 0.39).setFontSize(L.compact ? "14px" : "18px");
      const orderCookieSize = Math.min(L.orderW * 0.68, L.orderH * 0.52);
      this.orderCookieImg.setPosition(0, -L.orderH * 0.03).setDisplaySize(orderCookieSize, orderCookieSize);
      this.orderHintText.setPosition(0, L.orderH * 0.34).setFontSize(L.compact ? "17px" : "22px");
      this.redrawGoldenBar();
      const btnH = 44;
      const hintW = Math.min(L.orderW * 0.85, 114);
      this.hintBtn.setPosition(L.orderX, Math.min(L.stageBottom - 22, L.orderY + L.orderH * 0.5 + 24));
      this.resizePillButton(this.hintBtn, hintW, btnH);
      const clearW = L.compact ? 68 : 88;
      const clearX = this.moldSlotZones[2].x + L.slotSize * 0.5 + clearW * 0.5 + (L.compact ? 8 : 10);
      this.clearBtn.setPosition(clearX, L.moldY);
      this.resizePillButton(this.clearBtn, clearW, btnH);
      const rightScale = L.compact ? 0.44 : 0.66;
      this.chefCat.setPosition(L.rightX, L.catY).setScale(rightScale);
      const boxScale = L.compact ? 0.46 : 0.68;
      this.bakeryBox.setPosition(L.rightX, L.boxY).setScale(boxScale);
      this.boxCountBadge.setPosition(
        L.rightX + 46 * boxScale,
        L.boxY + 40 * boxScale
      );
      this.redrawBoxBadge();
      this.trayBg.clear();
      const trayPadX = Math.max(12, L.w * 0.03);
      const trayW = L.w - trayPadX * 2;
      const trayH = L.h - L.trayTop - 6;
      this.trayBg.fillStyle(8145453, 0.25);
      this.trayBg.fillRoundedRect(trayPadX, L.trayTop + 4, trayW, trayH, 20);
      this.trayBg.fillStyle(16377286, 0.94);
      this.trayBg.fillRoundedRect(trayPadX, L.trayTop, trayW, trayH, 20);
      this.trayBg.lineStyle(4, 13933414, 1);
      this.trayBg.strokeRoundedRect(trayPadX, L.trayTop, trayW, trayH, 20);
      const hudW = Math.min(L.w - 220, L.compact ? 370 : 480);
      const hudH = L.compact ? 34 : 42;
      const hudCenterX = L.w * 0.5;
      this.hudContainer.setPosition(hudCenterX, L.hudY);
      this.hudBg.clear();
      this.hudBg.fillStyle(7026984, 0.2);
      this.hudBg.fillRoundedRect(-hudW / 2, -hudH / 2 + 3, hudW, hudH, hudH / 2);
      this.hudBg.fillStyle(16775664, 0.96);
      this.hudBg.fillRoundedRect(-hudW / 2, -hudH / 2, hudW, hudH, hudH / 2);
      this.hudBg.lineStyle(3, 14854264, 1);
      this.hudBg.strokeRoundedRect(-hudW / 2, -hudH / 2, hudW, hudH, hudH / 2);
      const hudFont = L.compact ? "14px" : "18px";
      this.ordersHudText.setPosition(-hudW * 0.32, 0).setFontSize(hudFont);
      this.streakHudText.setPosition(0, 0).setFontSize(hudFont);
      this.scoreHudText.setPosition(hudW * 0.32, 0).setFontSize(hudFont);
      const muteW = L.compact ? 94 : 112;
      this.muteBtn.setPosition(L.w - muteW * 0.5 - 14, Math.max(26, L.hudY));
      this.resizePillButton(this.muteBtn, muteW, 44);
      this.muteBtnText.setFontSize(L.compact ? "13px" : "15px");
      this.goldenBanner.setPosition(L.sheetX, L.stageTop + 14);
      this.redrawGoldenBanner();
      this.layoutAllTiles();
    }
    resizePillButton(c, w, h) {
      c.setData("w", w);
      c.setData("h", h);
      this.redrawPillButton(
        c,
        c.getData("fill"),
        c.getData("stroke")
      );
      if (c.input) {
        c.input.hitArea = new import_phaser.default.Geom.Rectangle(-w / 2, -h / 2, w, h);
      }
    }
    drawMoldSlot(slotIdx, highlight) {
      const g = this.moldSlotBgs[slotIdx];
      const pos = this.moldSlotZones[slotIdx];
      const s = this.layout.slotSize;
      const isVowelSlot = slotIdx === 1;
      g.clear();
      const fill = highlight ? 16773304 : isVowelSlot ? 16770282 : 15005166;
      const stroke = highlight ? 15902510 : isVowelSlot ? 14714268 : 8110765;
      g.fillStyle(fill, 0.95);
      g.fillRoundedRect(pos.x - s / 2, pos.y - s / 2, s, s, 14);
      g.lineStyle(highlight ? 4.5 : 3.5, stroke, 1);
      g.strokeRoundedRect(pos.x - s / 2, pos.y - s / 2, s, s, 14);
    }
    redrawOrderCardFrame() {
      const L = this.layout;
      const g = this.orderCardBg;
      g.clear();
      const w = L.orderW;
      const h = L.orderH;
      g.fillStyle(7026984, 0.22);
      g.fillRoundedRect(-w / 2 + 3, -h / 2 + 6, w, h, 20);
      const bgCol = this.goldenBonusActive ? 16774604 : 16775922;
      const borderCol = this.goldenBonusActive ? 15049252 : 14985594;
      g.fillStyle(bgCol, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 20);
      g.lineStyle(4, borderCol, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 20);
      g.fillStyle(14261094, 1);
      g.fillRoundedRect(-24, -h / 2 - 8, 48, 16, 7);
      g.lineStyle(2.5, 9394736, 1);
      g.strokeRoundedRect(-24, -h / 2 - 8, 48, 16, 7);
    }
    redrawGoldenBar() {
      this.goldenBarBg.clear();
      this.goldenBarFill.clear();
      if (!this.goldenBonusActive) return;
      const w = this.layout.orderW - 28;
      const y = this.layout.orderH * 0.44;
      const frac = import_phaser.default.Math.Clamp(this.goldenTimer / GOLDEN_DURATION_SEC, 0, 1);
      this.goldenBarBg.fillStyle(15455387, 1);
      this.goldenBarBg.fillRoundedRect(-w / 2, y, w, 9, 4.5);
      this.goldenBarFill.fillStyle(16098851, 1);
      this.goldenBarFill.fillRoundedRect(-w / 2, y, Math.max(8, w * frac), 9, 4.5);
    }
    redrawGoldenBanner() {
      this.goldenBannerBg.clear();
      const bw = this.layout.compact ? 290 : 370;
      const bh = this.layout.compact ? 28 : 34;
      this.goldenBannerText.setFontSize(this.layout.compact ? "14px" : "18px");
      this.goldenBannerBg.fillStyle(16769126, 0.96);
      this.goldenBannerBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
      this.goldenBannerBg.lineStyle(3, 13929252, 1);
      this.goldenBannerBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
    }
    redrawWordRibbon() {
      const g = this.bakedWordBg;
      g.clear();
      const tw = Math.max(120, this.bakedWordText.width + 32);
      const th = this.layout.compact ? 28 : 34;
      const bgCol = this.lastBakedValid ? 16775398 : 16771308;
      const borderCol = this.lastBakedValid ? 15049252 : 14256794;
      g.fillStyle(bgCol, 0.96);
      g.fillRoundedRect(-tw / 2, -th / 2, tw, th, th / 2);
      g.lineStyle(3, borderCol, 1);
      g.strokeRoundedRect(-tw / 2, -th / 2, tw, th, th / 2);
    }
    redrawBoxBadge() {
      const g = this.boxCountBg;
      g.clear();
      g.fillStyle(16768888, 1);
      g.fillCircle(0, 0, 18);
      g.lineStyle(3, 13206057, 1);
      g.strokeCircle(0, 0, 18);
    }
    /**
     * Rebuilds the wooden letter tiles in the lower tray while preserving any tiles
     * currently resting in the 3 cookie mold slots (for live 1-letter-swap continuity!).
     */
    rebuildTileTray(clearMold) {
      if (clearMold) {
        for (const t of this.slotTiles) {
          if (t) t.container.destroy();
        }
        this.slotTiles = [null, null, null];
      }
      for (const t of this.trayTiles) {
        if (t.slotIndex === null) {
          t.container.destroy();
        }
      }
      const keptSlotted = this.slotTiles.filter((t) => t !== null);
      const slottedLetters = keptSlotted.map((t) => t.letter);
      this.currentConsonants = buildConsonantTray(this.currentOrder, slottedLetters, 9);
      this.trayTiles = [...keptSlotted];
      for (const v of SHORT_VOWELS) {
        const alreadySlotted = keptSlotted.some((t) => t.letter === v);
        if (!alreadySlotted) {
          this.trayTiles.push(this.createTileItem(v, true));
        }
      }
      const targetNeedsDouble = this.currentOrder.onset === this.currentOrder.coda ? this.currentOrder.onset : null;
      for (const c of this.currentConsonants) {
        const slottedCount = keptSlotted.filter((t) => t.letter === c).length;
        const desiredCount = c === targetNeedsDouble ? 2 : 1;
        for (let k = slottedCount; k < desiredCount; k++) {
          this.trayTiles.push(this.createTileItem(c, false));
        }
      }
      this.layoutAllTiles();
    }
    createTileItem(letter, isVowel) {
      const container = this.add.container(0, 0).setDepth(22);
      const bg = this.add.image(0, 0, "wooden_tile").setOrigin(0.5);
      if (isVowel) {
        bg.setTint(16764118);
      } else {
        bg.setTint(16774368);
      }
      const label = this.add.text(0, -1, letter, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "34px",
        color: isVowel ? "#7a253d" : "#572f1d"
      }).setOrigin(0.5);
      container.add([bg, label]);
      const item = {
        id: this.nextTileId++,
        letter,
        isVowel,
        container,
        bg,
        label,
        homeX: 0,
        homeY: 0,
        slotIndex: null,
        isDragging: false,
        dragStartX: 0,
        dragStartY: 0
      };
      container.setData("tile", item);
      container.setSize(64, 64);
      container.setInteractive({ draggable: true, useHandCursor: true });
      this.input.setDraggable(container);
      return item;
    }
    layoutAllTiles() {
      const L = this.layout;
      const trayVowels = this.trayTiles.filter((t) => t.slotIndex === null && t.isVowel).sort((a, b) => SHORT_VOWELS.indexOf(a.letter) - SHORT_VOWELS.indexOf(b.letter));
      const trayConsonants = this.trayTiles.filter((t) => t.slotIndex === null && !t.isVowel).sort((a, b) => a.letter.localeCompare(b.letter));
      const gap = Math.max(7, L.trayTileSize * 0.14);
      const vTotalW = trayVowels.length * L.trayTileSize + Math.max(0, trayVowels.length - 1) * gap;
      const vStartX = L.w * 0.5 - vTotalW * 0.5 + L.trayTileSize * 0.5;
      trayVowels.forEach((tile, i) => {
        tile.homeX = vStartX + i * (L.trayTileSize + gap);
        tile.homeY = L.vowelRowY;
        this.sizeAndPlaceTile(tile, L.trayTileSize, tile.homeX, tile.homeY);
      });
      const cTotalW = trayConsonants.length * L.trayTileSize + Math.max(0, trayConsonants.length - 1) * gap;
      const cStartX = L.w * 0.5 - cTotalW * 0.5 + L.trayTileSize * 0.5;
      trayConsonants.forEach((tile, i) => {
        tile.homeX = cStartX + i * (L.trayTileSize + gap);
        tile.homeY = L.consonantRowY;
        this.sizeAndPlaceTile(tile, L.trayTileSize, tile.homeX, tile.homeY);
      });
      for (let i = 0; i < 3; i++) {
        const tile = this.slotTiles[i];
        if (tile && !tile.isDragging) {
          const z = this.moldSlotZones[i];
          this.sizeAndPlaceTile(tile, L.slotSize * 0.94, z.x, z.y);
        }
      }
    }
    sizeAndPlaceTile(tile, size, x, y) {
      tile.bg.setDisplaySize(size, size);
      tile.label.setFontSize(`${Math.round(size * 0.56)}px`);
      tile.container.setSize(size, size);
      if (tile.container.input) {
        tile.container.input.hitArea = new import_phaser.default.Geom.Rectangle(-size / 2, -size / 2, size, size);
      }
      if (!tile.isDragging) {
        tile.container.setPosition(x, y);
      }
    }
    setupDragListeners() {
      this.input.on(
        "dragstart",
        (_pointer, obj) => {
          if (this.screen !== "playing" || this.orderTransitioning) return;
          const tile = obj.getData("tile");
          if (!tile) return;
          this.audio.unlockAndStartBgm();
          this.audio.playTilePickup();
          tile.isDragging = true;
          tile.dragStartX = tile.container.x;
          tile.dragStartY = tile.container.y;
          tile.container.setDepth(50);
          this.tweens.add({
            targets: tile.container,
            scaleX: 1.12,
            scaleY: 1.12,
            duration: 80,
            ease: "Back.easeOut"
          });
        }
      );
      this.input.on(
        "drag",
        (_pointer, obj, dragX, dragY) => {
          if (this.screen !== "playing") return;
          const tile = obj.getData("tile");
          if (!tile || !tile.isDragging) return;
          tile.container.setPosition(dragX, dragY);
          const nearSlot = this.findNearestSlot(dragX, dragY);
          for (let i = 0; i < 3; i++) {
            this.drawMoldSlot(i, i === nearSlot);
          }
        }
      );
      this.input.on(
        "dragend",
        (_pointer, obj) => {
          const tile = obj.getData("tile");
          if (!tile || !tile.isDragging) return;
          tile.isDragging = false;
          tile.container.setDepth(22);
          this.tweens.add({
            targets: tile.container,
            scaleX: 1,
            scaleY: 1,
            duration: 90
          });
          for (let i = 0; i < 3; i++) this.drawMoldSlot(i, false);
          if (this.screen !== "playing" || this.orderTransitioning) {
            this.layoutAllTiles();
            return;
          }
          const movedDist = import_phaser.default.Math.Distance.Between(
            tile.dragStartX,
            tile.dragStartY,
            tile.container.x,
            tile.container.y
          );
          if (movedDist < 12) {
            this.handleTileTap(tile);
            return;
          }
          const dropSlot = this.findNearestSlot(tile.container.x, tile.container.y);
          if (dropSlot !== null) {
            this.placeTileInSlot(tile, dropSlot);
          } else {
            if (tile.slotIndex !== null) {
              this.slotTiles[tile.slotIndex] = null;
              tile.slotIndex = null;
              this.audio.playFlourPuff();
              this.layoutAllTiles();
              this.evaluateMold();
            } else {
              this.tweens.add({
                targets: tile.container,
                x: tile.homeX,
                y: tile.homeY,
                duration: 180,
                ease: "Back.easeOut"
              });
            }
          }
        }
      );
    }
    setupKeyboardListeners() {
      this.keyHandler = (ev) => {
        if (this.screen === "title") {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            this.startFromExternal();
          }
          return;
        }
        if (this.screen !== "playing" || this.orderTransitioning) return;
        const k = ev.key.toLowerCase();
        if (k === "backspace") {
          ev.preventDefault();
          for (let i = 2; i >= 0; i--) {
            if (this.slotTiles[i]) {
              this.removeTileFromSlot(i);
              break;
            }
          }
          return;
        }
        if (k === "escape") {
          this.clearAllSlots(true);
          return;
        }
        if (/^[a-z]$/.test(k)) {
          const match = this.trayTiles.find((t) => t.slotIndex === null && t.letter === k);
          if (match) {
            this.audio.unlockAndStartBgm();
            this.handleTileTap(match);
          }
        }
      };
      window.addEventListener("keydown", this.keyHandler);
    }
    findNearestSlot(x, y) {
      const maxDist = this.layout.slotSize * 0.92;
      let bestIdx = null;
      let bestD = maxDist;
      for (let i = 0; i < 3; i++) {
        const z = this.moldSlotZones[i];
        const d = import_phaser.default.Math.Distance.Between(x, y, z.x, z.y);
        if (d < bestD) {
          bestD = d;
          bestIdx = i;
        }
      }
      return bestIdx;
    }
    handleTileTap(tile) {
      if (tile.slotIndex !== null) {
        this.removeTileFromSlot(tile.slotIndex);
        return;
      }
      if (tile.isVowel) {
        this.placeTileInSlot(tile, 1);
      } else {
        if (!this.slotTiles[0]) {
          this.placeTileInSlot(tile, 0);
        } else if (!this.slotTiles[2]) {
          this.placeTileInSlot(tile, 2);
        } else {
          const swapIdx = this.slotTiles[0]?.letter !== this.currentOrder.onset ? 0 : this.slotTiles[2]?.letter !== this.currentOrder.coda ? 2 : 0;
          this.placeTileInSlot(tile, swapIdx);
        }
      }
    }
    removeTileFromSlot(slotIdx) {
      const existing = this.slotTiles[slotIdx];
      if (!existing) return;
      this.slotTiles[slotIdx] = null;
      existing.slotIndex = null;
      this.audio.playTilePickup();
      this.layoutAllTiles();
      this.evaluateMold();
    }
    placeTileInSlot(tile, targetSlot) {
      const prevSlot = tile.slotIndex;
      const occupant = this.slotTiles[targetSlot];
      if (prevSlot !== null && prevSlot !== targetSlot) {
        this.slotTiles[prevSlot] = occupant;
        if (occupant) occupant.slotIndex = prevSlot;
      } else if (occupant && occupant !== tile) {
        occupant.slotIndex = null;
      }
      this.slotTiles[targetSlot] = tile;
      tile.slotIndex = targetSlot;
      this.audio.playTileSnap(targetSlot);
      const z = this.moldSlotZones[targetSlot];
      this.spawnFlourPuff(z.x, z.y, 6);
      this.layoutAllTiles();
      tile.container.setScale(1.18, 0.86);
      this.tweens.add({
        targets: tile.container,
        scaleX: 1,
        scaleY: 1,
        duration: 210,
        ease: "Elastic.easeOut"
      });
      this.evaluateMold();
    }
    clearAllSlots(withAudio = true) {
      let hadAny = false;
      for (let i = 0; i < 3; i++) {
        if (this.slotTiles[i]) {
          this.slotTiles[i].slotIndex = null;
          this.slotTiles[i] = null;
          hadAny = true;
        }
      }
      if (hadAny && withAudio) {
        this.audio.playFlourPuff();
        this.spawnFlourPuff(this.layout.sheetX, this.layout.moldY, 10);
      }
      this.layoutAllTiles();
      this.evaluateMold();
    }
    evaluateMold() {
      const s0 = this.slotTiles[0]?.letter ?? null;
      const s1 = this.slotTiles[1]?.letter ?? null;
      const s2 = this.slotTiles[2]?.letter ?? null;
      if (!s0 || !s1 || !s2) {
        this.lastBakedWord = null;
        this.lastBakedValid = false;
        this.bakedCookie.setVisible(false);
        this.bakedGlow.setAlpha(0);
        this.bakedWordRibbon.setVisible(false);
        this.emptyPromptText.setVisible(true);
        return;
      }
      const word = `${s0}${s1}${s2}`;
      const entry = lookupCvcWord(word);
      this.lastBakedWord = word;
      this.emptyPromptText.setVisible(false);
      if (!entry) {
        this.lastBakedValid = false;
        this.bakedCookie.setVisible(false);
        this.bakedGlow.setAlpha(0);
        this.bakedWordText.setText(`${s0} \xB7 ${s1} \xB7 ${s2}  \u2014  try another!`);
        this.redrawWordRibbon();
        this.bakedWordRibbon.setVisible(true);
        this.audio.playInvalidFizzle();
        this.pulseChefCat("thinking", 900);
        for (let i = 0; i < 3; i++) {
          const t = this.slotTiles[i];
          if (!t) continue;
          const baseX = this.moldSlotZones[i].x;
          this.tweens.add({
            targets: t.container,
            x: baseX + 6,
            duration: 55,
            yoyo: true,
            repeat: 2,
            onComplete: () => t.container.setX(baseX)
          });
        }
        this.spawnFlourPuff(this.layout.sheetX, this.layout.cookieY, 7);
        return;
      }
      this.lastBakedValid = true;
      const texKey = getCookieTextureKey(entry.word);
      this.bakedCookie.setTexture(texKey).setVisible(true).setPosition(this.layout.sheetX, this.layout.cookieY).setAlpha(1);
      const targetScaleX = this.layout.cookieSize / 256;
      const targetScaleY = this.layout.cookieSize / 256;
      this.bakedCookie.setScale(targetScaleX * 0.35, targetScaleY * 0.35);
      this.tweens.add({
        targets: this.bakedCookie,
        scaleX: targetScaleX,
        scaleY: targetScaleY,
        duration: 320,
        ease: "Back.easeOut"
      });
      for (let i = 0; i < 3; i++) {
        const t = this.slotTiles[i];
        if (!t) continue;
        this.tweens.add({
          targets: t.container,
          y: this.moldSlotZones[i].y - 10,
          duration: 120,
          delay: i * 65,
          yoyo: true,
          ease: "Quad.easeOut"
        });
      }
      this.bakedWordText.setText(`${s0} \xB7 ${s1} \xB7 ${s2}  =  ${entry.word}!`);
      this.redrawWordRibbon();
      this.bakedWordRibbon.setVisible(true);
      this.spawnFlourPuff(this.layout.sheetX, this.layout.cookieY, 12);
      this.spawnStarSparkles(this.layout.sheetX, this.layout.cookieY, 10);
      if (entry.word === this.currentOrder.word) {
        this.completeCurrentOrder(entry);
      } else {
        this.audio.playValidWord();
        this.score += 10;
        this.updateHudTexts();
        this.bakedGlow.setAlpha(0.45);
        this.pulseChefCat("happy", 650);
      }
    }
    completeCurrentOrder(entry) {
      this.orderTransitioning = true;
      this.ordersCompleted += 1;
      this.streak += 1;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;
      const wasGolden = this.goldenBonusActive;
      const pts = wasGolden ? 200 : 100 + Math.min(this.streak * 15, 75);
      this.score += pts;
      if (wasGolden) {
        this.goldenTreatsBaked += 1;
        this.audio.playGoldenFanfare();
        this.spawnStarSparkles(this.layout.sheetX, this.layout.cookieY, 22);
        this.endGoldenBonus();
      } else {
        this.audio.playOrderComplete();
        this.spawnStarSparkles(this.layout.sheetX, this.layout.cookieY, 16);
      }
      this.pulseChefCat("happy", 1300);
      this.updateHudTexts();
      void saveState(STORAGE_KEY, {
        bestScore: this.score,
        bestStreak: this.bestStreak,
        totalBaked: this.ordersCompleted
      });
      this.bakedGlow.setAlpha(0.95);
      this.tweens.add({
        targets: this.bakedGlow,
        angle: 90,
        duration: 700,
        ease: "Sine.easeInOut"
      });
      const bonusText = this.add.text(
        this.layout.sheetX,
        this.layout.cookieY - this.layout.cookieSize * 0.45,
        wasGolden ? `\u2605 GOLDEN +${pts}! \u2605` : `+${pts} Sweet!`,
        {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: this.layout.compact ? "22px" : "28px",
          color: wasGolden ? "#d47c08" : "#3a8a6f",
          stroke: "#fffaf0",
          strokeThickness: 6
        }
      ).setOrigin(0.5).setDepth(45);
      this.tweens.add({
        targets: bonusText,
        y: bonusText.y - 44,
        alpha: 0,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => bonusText.destroy()
      });
      this.time.delayedCall(620, () => {
        const flying = this.add.image(this.layout.sheetX, this.layout.cookieY, getCookieTextureKey(entry.word)).setDisplaySize(this.layout.cookieSize, this.layout.cookieSize).setDepth(40);
        this.bakedCookie.setVisible(false);
        this.bakedGlow.setAlpha(0);
        this.tweens.add({
          targets: flying,
          x: this.layout.rightX,
          y: this.layout.boxY - 14,
          scaleX: 0.22,
          scaleY: 0.22,
          angle: 18,
          duration: 460,
          ease: "Cubic.easeInOut",
          onComplete: () => {
            flying.destroy();
            this.spawnStarSparkles(this.layout.rightX, this.layout.boxY - 12, 10);
            const baseScale = this.bakeryBox.scaleX;
            this.tweens.add({
              targets: this.bakeryBox,
              scaleX: baseScale * 1.12,
              scaleY: baseScale * 0.9,
              duration: 120,
              yoyo: true,
              ease: "Quad.easeOut"
            });
            this.boxCountText.setText(`${this.ordersCompleted}`);
            this.advanceToNextOrder(wasGolden);
          }
        });
      });
    }
    advanceToNextOrder(justFinishedGolden) {
      const prevWord = this.currentOrder.word;
      this.currentOrder = pickNextOrder(prevWord, this.orderHistory);
      this.orderHistory.push(this.currentOrder.word);
      this.hintLevel = 0;
      if (!justFinishedGolden && this.streak > 0 && this.streak % STREAK_FOR_GOLDEN === 0) {
        this.startGoldenBonus();
      }
      const isOneLetterSwap = (prevWord[0] === this.currentOrder.word[0] ? 1 : 0) + (prevWord[1] === this.currentOrder.word[1] ? 1 : 0) + (prevWord[2] === this.currentOrder.word[2] ? 1 : 0) === 2;
      this.rebuildTileTray(!isOneLetterSwap);
      this.refreshOrderCard();
      this.orderTransitioning = false;
      this.orderCard.setScale(0.84);
      this.tweens.add({
        targets: this.orderCard,
        scaleX: 1,
        scaleY: 1,
        duration: 260,
        ease: "Back.easeOut"
      });
      if (isOneLetterSwap) {
        const prevKey = getCookieTextureKey(prevWord);
        this.bakedCookie.setTexture(prevKey).setVisible(true).setDisplaySize(this.layout.cookieSize, this.layout.cookieSize);
        this.bakedWordText.setText(`Swap 1 tile from "${prevWord}"!`);
        this.redrawWordRibbon();
        this.bakedWordRibbon.setVisible(true);
        this.emptyPromptText.setVisible(false);
      } else {
        this.evaluateMold();
      }
    }
    startGoldenBonus() {
      this.goldenBonusActive = true;
      this.goldenTimer = GOLDEN_DURATION_SEC;
      this.goldenBanner.setVisible(true);
      this.goldenTintOverlay.setAlpha(0.14);
      this.audio.playGoldenFanfare();
      this.spawnStarSparkles(this.layout.w * 0.5, this.layout.stageTop + 40, 20);
      this.updateHudTexts();
    }
    endGoldenBonus() {
      this.goldenBonusActive = false;
      this.goldenTimer = 0;
      this.goldenBanner.setVisible(false);
      this.goldenTintOverlay.setAlpha(0);
      this.redrawOrderCardFrame();
      this.redrawGoldenBar();
      this.updateHudTexts();
    }
    refreshOrderCard() {
      this.orderCookieImg.setTexture(getCookieTextureKey(this.currentOrder.word));
      this.orderHeaderText.setText(this.goldenBonusActive ? "\u2605 GOLDEN \u2605" : "ORDER");
      this.orderHeaderText.setColor(this.goldenBonusActive ? "#b56c0a" : "#6b3928");
      this.redrawOrderCardFrame();
      this.updateOrderHintDisplay();
    }
    triggerHint() {
      if (this.screen !== "playing" || this.orderTransitioning) return;
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      this.hintLevel = Math.min(3, this.hintLevel + 1);
      this.updateOrderHintDisplay();
      this.pulseChefCat("thinking", 600);
      this.spawnStarSparkles(this.layout.orderX, this.layout.orderY + this.layout.orderH * 0.3, 6);
    }
    updateOrderHintDisplay() {
      const w = this.currentOrder.word;
      const c0 = this.hintLevel >= 2 ? w[0] : "_";
      const c1 = this.hintLevel >= 1 ? w[1] : "_";
      const c2 = this.hintLevel >= 3 ? w[2] : "_";
      this.orderHintText.setText(`${c0}  ${c1}  ${c2}`);
    }
    updateHudTexts() {
      this.ordersHudText.setText(`Orders: ${this.ordersCompleted}`);
      if (this.goldenBonusActive) {
        this.streakHudText.setText(`\u2605 Bonus ${Math.ceil(this.goldenTimer)}s`);
        this.streakHudText.setColor("#c97a0c");
      } else {
        const mod = this.streak % STREAK_FOR_GOLDEN;
        this.streakHudText.setText(`Streak: ${mod}/${STREAK_FOR_GOLDEN}`);
        this.streakHudText.setColor("#c46a22");
      }
      this.scoreHudText.setText(`Score: ${this.score}`);
    }
    pulseChefCat(mood, durationMs) {
      this.catMood = mood;
      const frame = mood === "happy" ? 1 : mood === "thinking" ? 2 : 0;
      this.chefCat.setFrame(frame);
      this.tweens.add({
        targets: this.chefCat,
        y: this.layout.catY - 8,
        duration: 140,
        yoyo: true,
        ease: "Quad.easeOut"
      });
      if (mood !== "idle") {
        this.time.delayedCall(durationMs, () => {
          if (this.catMood === mood) {
            this.catMood = "idle";
            this.chefCat.setFrame(0);
          }
        });
      }
    }
    spawnFlourPuff(x, y, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const dist = 18 + Math.random() * 44;
        const p = this.add.image(x + (Math.random() - 0.5) * 14, y + (Math.random() - 0.5) * 14, "fx_flour").setDepth(32).setScale(0.28 + Math.random() * 0.35).setAlpha(0.88);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist - 10,
          scaleX: p.scaleX * 1.6,
          scaleY: p.scaleY * 1.6,
          alpha: 0,
          duration: 420 + Math.random() * 180,
          ease: "Quad.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    spawnStarSparkles(x, y, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 28 + Math.random() * 76;
        const key = i % 2 === 0 ? "fx_star" : "fx_sparkle";
        const p = this.add.image(x, y, key).setDepth(38).setScale(0.25 + Math.random() * 0.38).setAlpha(1);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist - 16,
          angle: (Math.random() - 0.5) * 240,
          scaleX: 0.05,
          scaleY: 0.05,
          alpha: 0,
          duration: 540 + Math.random() * 260,
          ease: "Cubic.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.simTime += dt;
      if (this.chefCat && this.catMood === "idle") {
        const baseScale = this.layout.compact ? 0.44 : 0.66;
        this.chefCat.setScale(
          baseScale,
          baseScale * (1 + Math.sin(this.simTime * 2.4) * 0.018)
        );
      }
      if (this.goldenBonusActive && this.screen === "playing" && !this.orderTransitioning) {
        this.goldenTimer = Math.max(0, this.goldenTimer - dt);
        this.redrawGoldenBar();
        this.updateHudTexts();
        this.goldenTintOverlay.setAlpha(0.11 + Math.sin(this.simTime * 4) * 0.04);
        if (this.goldenTimer <= 0) {
          this.endGoldenBonus();
        }
      }
    }
    /** Helper for deterministic playtests & debugging: place a 3-letter word into the mold */
    placeWordProgrammatically(word) {
      if (this.screen !== "playing") this.startFromExternal();
      if (this.orderTransitioning || word.length !== 3) return;
      this.clearAllSlots(false);
      const chars = word.toLowerCase().split("");
      for (let i = 0; i < 3; i++) {
        const ch = chars[i];
        let tile = this.trayTiles.find((t) => t.slotIndex === null && t.letter === ch);
        if (!tile) {
          tile = this.createTileItem(ch, isShortVowel(ch));
          this.trayTiles.push(tile);
        }
        this.placeTileInSlot(tile, i);
      }
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        ordersCompleted: this.ordersCompleted,
        streak: this.streak,
        bestStreak: this.bestStreak,
        targetWord: this.currentOrder?.word ?? "",
        slots: this.slotTiles.map((t) => t?.letter ?? null),
        lastBakedWord: this.lastBakedWord,
        lastBakedValid: this.lastBakedValid,
        goldenBonusActive: this.goldenBonusActive,
        goldenTimer: Number(this.goldenTimer.toFixed(2)),
        goldenTreatsBaked: this.goldenTreatsBaked,
        hintLevel: this.hintLevel,
        muted: this.audio?.isMuted() ?? false,
        player: {
          x: Math.round(this.chefCat?.x ?? 0),
          y: Math.round(this.chefCat?.y ?? 0),
          mood: this.catMood
        }
      };
    }
    registerWindowHandle() {
      const scene = this;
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
          scene.scene.pause();
        },
        resume() {
          scene.scene.resume();
        },
        placeWord(word) {
          scene.placeWordProgrammatically(word);
        },
        clearSlots() {
          scene.clearAllSlots(false);
        },
        triggerHint() {
          scene.triggerHint();
        }
      };
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const container = document.getElementById("game-container") ?? document.body;
    const config = {
      type: import_phaser2.default.AUTO,
      parent: container,
      backgroundColor: "#fdf2e3",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scene: [BakeryScene]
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
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWpuUFFkeC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQmFrZXJ5U2NlbmUudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvZGF0YS9jdmNXb3Jkcy50cyIsICIuLi9zcmMvYXJ0L2Nvb2tpZUFydC50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL2Jha2VyeUF1ZGlvLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJha2VyeVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQmFrZXJ5U2NlbmUnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBsb2NhbCBPRkwgZm9udHMgc28gd29vZGVuIHRpbGVzIGFuZCBIVUQgdGV4dCByZW5kZXIgY3Jpc3BseSBvbiBmaXJzdCBmcmFtZVxuICB0cnkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9IGNhdGNoIHtcbiAgICAvLyBQcm9jZWVkIGdyYWNlZnVsbHkgaWYgZm9udHMgQVBJIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKSA/PyBkb2N1bWVudC5ib2R5O1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6IGNvbnRhaW5lcixcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZmRmMmUzJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgcm91bmRQaXhlbHM6IGZhbHNlLFxuICAgIH0sXG4gICAgc2NlbmU6IFtCYWtlcnlTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG59XG5cbnZvaWQgYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBidWlsZENvbnNvbmFudFRyYXksXG4gIGlzU2hvcnRWb3dlbCxcbiAgbG9va3VwQ3ZjV29yZCxcbiAgcGlja05leHRPcmRlcixcbiAgU0hPUlRfVk9XRUxTLFxufSBmcm9tICcuLi9kYXRhL2N2Y1dvcmRzJztcbmltcG9ydCB7IGVuc3VyZUJha2VyeVRleHR1cmVzLCBnZXRDb29raWVUZXh0dXJlS2V5IH0gZnJvbSAnLi4vYXJ0L2Nvb2tpZUFydCc7XG5pbXBvcnQgeyBCYWtlcnlBdWRpbyB9IGZyb20gJy4uL3N5c3RlbXMvYmFrZXJ5QXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBDdmNXb3JkRW50cnksIEdhbWVTY3JlZW4sIEdhbWVTdGF0ZVNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgVGlsZUl0ZW0ge1xuICBpZDogbnVtYmVyO1xuICBsZXR0ZXI6IHN0cmluZztcbiAgaXNWb3dlbDogYm9vbGVhbjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhvbWVYOiBudW1iZXI7XG4gIGhvbWVZOiBudW1iZXI7XG4gIHNsb3RJbmRleDogbnVtYmVyIHwgbnVsbDsgLy8gbnVsbCA9IGluIHRyYXksIDAvMS8yID0gaW4gbW9sZCBzbG90XG4gIGlzRHJhZ2dpbmc6IGJvb2xlYW47XG4gIGRyYWdTdGFydFg6IG51bWJlcjtcbiAgZHJhZ1N0YXJ0WTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgTGF5b3V0TWV0cmljcyB7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICBjb21wYWN0OiBib29sZWFuO1xuICBodWRZOiBudW1iZXI7XG4gIHN0YWdlVG9wOiBudW1iZXI7XG4gIHN0YWdlQm90dG9tOiBudW1iZXI7XG4gIHNoZWV0WDogbnVtYmVyO1xuICBzaGVldFk6IG51bWJlcjtcbiAgc2hlZXRXOiBudW1iZXI7XG4gIHNoZWV0SDogbnVtYmVyO1xuICBjb29raWVZOiBudW1iZXI7XG4gIGNvb2tpZVNpemU6IG51bWJlcjtcbiAgbW9sZFk6IG51bWJlcjtcbiAgc2xvdFNpemU6IG51bWJlcjtcbiAgc2xvdEdhcDogbnVtYmVyO1xuICBvcmRlclg6IG51bWJlcjtcbiAgb3JkZXJZOiBudW1iZXI7XG4gIG9yZGVyVzogbnVtYmVyO1xuICBvcmRlckg6IG51bWJlcjtcbiAgcmlnaHRYOiBudW1iZXI7XG4gIGNhdFk6IG51bWJlcjtcbiAgYm94WTogbnVtYmVyO1xuICB0cmF5VG9wOiBudW1iZXI7XG4gIHRyYXlUaWxlU2l6ZTogbnVtYmVyO1xuICB2b3dlbFJvd1k6IG51bWJlcjtcbiAgY29uc29uYW50Um93WTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUGVyc2lzdGVkU3RhdHMge1xuICBiZXN0U2NvcmU6IG51bWJlcjtcbiAgYmVzdFN0cmVhazogbnVtYmVyO1xuICB0b3RhbEJha2VkOiBudW1iZXI7XG59XG5cbmNvbnN0IFNUUkVBS19GT1JfR09MREVOID0gMztcbmNvbnN0IEdPTERFTl9EVVJBVElPTl9TRUMgPSAyMjtcbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3N1Z2FyX3NwZWxsX2Jha2VyeV92MSc7XG5cbmV4cG9ydCBjbGFzcyBCYWtlcnlTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyBhdWRpbyE6IEJha2VyeUF1ZGlvO1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBvcmRlcnNDb21wbGV0ZWQgPSAwO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgYmVzdFN0cmVhayA9IDA7XG4gIHByaXZhdGUgZ29sZGVuQm9udXNBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBnb2xkZW5UaW1lciA9IDA7XG4gIHByaXZhdGUgZ29sZGVuVHJlYXRzQmFrZWQgPSAwO1xuICBwcml2YXRlIGN1cnJlbnRPcmRlciE6IEN2Y1dvcmRFbnRyeTtcbiAgcHJpdmF0ZSBvcmRlckhpc3Rvcnk6IHN0cmluZ1tdID0gW107XG4gIHByaXZhdGUgaGludExldmVsID0gMDtcbiAgcHJpdmF0ZSBsYXN0QmFrZWRXb3JkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBsYXN0QmFrZWRWYWxpZCA9IGZhbHNlO1xuICBwcml2YXRlIG9yZGVyVHJhbnNpdGlvbmluZyA9IGZhbHNlO1xuICBwcml2YXRlIGNhdE1vb2Q6ICdpZGxlJyB8ICdoYXBweScgfCAndGhpbmtpbmcnID0gJ2lkbGUnO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuXG4gIC8vIE1vbGQgc2xvdHM6IFtvbnNldCwgdm93ZWwsIGNvZGFdXG4gIHByaXZhdGUgc2xvdFRpbGVzOiAoVGlsZUl0ZW0gfCBudWxsKVtdID0gW251bGwsIG51bGwsIG51bGxdO1xuICBwcml2YXRlIHRyYXlUaWxlczogVGlsZUl0ZW1bXSA9IFtdO1xuICBwcml2YXRlIG5leHRUaWxlSWQgPSAxO1xuICBwcml2YXRlIGN1cnJlbnRDb25zb25hbnRzOiBzdHJpbmdbXSA9IFtdO1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ29sZGVuVGludE92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHNoZWV0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG1vbGRTbG90QmdzOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3NbXSA9IFtdO1xuICBwcml2YXRlIG1vbGRTbG90TGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgbW9sZFNsb3Rab25lczogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9W10gPSBbXG4gICAgeyB4OiAwLCB5OiAwIH0sXG4gICAgeyB4OiAwLCB5OiAwIH0sXG4gICAgeyB4OiAwLCB5OiAwIH0sXG4gIF07XG5cbiAgLy8gTGl2ZSBiYWtlZCB0cmVhdCBwcmV2aWV3XG4gIHByaXZhdGUgYmFrZWRHbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJha2VkQ29va2llITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJha2VkV29yZFJpYmJvbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYmFrZWRXb3JkQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmFrZWRXb3JkVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVtcHR5UHJvbXB0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIE9yZGVyIGNhcmRcbiAgcHJpdmF0ZSBvcmRlckNhcmQhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG9yZGVyQ2FyZEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG9yZGVySGVhZGVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG9yZGVyQ29va2llSW1nITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG9yZGVySGludFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBnb2xkZW5CYXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBnb2xkZW5CYXJGaWxsITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIC8vIFJpZ2h0IHNpZGU6IENoZWYgQ2F0ICYgQmFrZXJ5IEJveFxuICBwcml2YXRlIGNoZWZDYXQhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGJha2VyeUJveCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBib3hDb3VudEJhZGdlITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBib3hDb3VudEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJveENvdW50VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFRyYXkgJiBidXR0b25zXG4gIHByaXZhdGUgdHJheUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhpbnRCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNsZWFyQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEhVRCBwaWxsc1xuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgb3JkZXJzSHVkVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0cmVha0h1ZFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29yZUh1ZFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBnb2xkZW5CYW5uZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGdvbGRlbkJhbm5lckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdvbGRlbkJhbm5lclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBMYXlvdXQgY2FjaGVcbiAgcHJpdmF0ZSBsYXlvdXQhOiBMYXlvdXRNZXRyaWNzO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUga2V5SGFuZGxlcj86IChldjogS2V5Ym9hcmRFdmVudCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jha2VyeVNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMub3JkZXJzQ29tcGxldGVkID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLmdvbGRlbkJvbnVzQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5nb2xkZW5UaW1lciA9IDA7XG4gICAgdGhpcy5nb2xkZW5UcmVhdHNCYWtlZCA9IDA7XG4gICAgdGhpcy5vcmRlckhpc3RvcnkgPSBbXTtcbiAgICB0aGlzLmhpbnRMZXZlbCA9IDA7XG4gICAgdGhpcy5sYXN0QmFrZWRXb3JkID0gbnVsbDtcbiAgICB0aGlzLmxhc3RCYWtlZFZhbGlkID0gZmFsc2U7XG4gICAgdGhpcy5vcmRlclRyYW5zaXRpb25pbmcgPSBmYWxzZTtcbiAgICB0aGlzLmNhdE1vb2QgPSAnaWRsZSc7XG4gICAgdGhpcy5zbG90VGlsZXMgPSBbbnVsbCwgbnVsbCwgbnVsbF07XG4gICAgdGhpcy50cmF5VGlsZXMgPSBbXTtcbiAgICB0aGlzLm5leHRUaWxlSWQgPSAxO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFrZXJ5X2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9iYWtlcnlfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiYWtlcnlfYm94JywgJ2Fzc2V0cy9zcHJpdGVzL2Jha2VyeV9ib3gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3b29kZW5fdGlsZScsICdhc3NldHMvc3ByaXRlcy93b29kZW5fdGlsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nvb2tpZV9zaGVldCcsICdhc3NldHMvc3ByaXRlcy9jb29raWVfc2hlZXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdjaGVmX2NhdCcsICdhc3NldHMvc3ByaXRlcy9jaGVmX2NhdF9zaGVldF80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYXVkaW8pIHtcbiAgICAgIHRoaXMuYXVkaW8gPSBuZXcgQmFrZXJ5QXVkaW8oKTtcbiAgICAgIHZvaWQgdGhpcy5hdWRpby5wcmVsb2FkKCk7XG4gICAgfVxuXG4gICAgZW5zdXJlQmFrZXJ5VGV4dHVyZXModGhpcyk7XG4gICAgdGhpcy5sYXlvdXQgPSB0aGlzLmNvbXB1dGVMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgLy8gTG9hZCBzYXZlZCBiZXN0IHN0cmVhayBhc3luY2hyb25vdXNseVxuICAgIHZvaWQgbG9hZFN0YXRlPFBlcnNpc3RlZFN0YXRzPihTVE9SQUdFX0tFWSwge1xuICAgICAgYmVzdFNjb3JlOiAwLFxuICAgICAgYmVzdFN0cmVhazogMCxcbiAgICAgIHRvdGFsQmFrZWQ6IDAsXG4gICAgfSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQuYmVzdFN0cmVhayA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgdGhpcy5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5iZXN0U3RyZWFrLCBzYXZlZC5iZXN0U3RyZWFrKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnVpbGRCYWNrZ3JvdW5kKCk7XG4gICAgdGhpcy5idWlsZEJha2luZ1N0YWdlKCk7XG4gICAgdGhpcy5idWlsZE9yZGVyQ2FyZCgpO1xuICAgIHRoaXMuYnVpbGRSaWdodENvdW50ZXIoKTtcbiAgICB0aGlzLmJ1aWxkVHJheUJhY2tkcm9wKCk7XG4gICAgdGhpcy5idWlsZEh1ZCgpO1xuICAgIHRoaXMuYnVpbGRBY3Rpb25CdXR0b25zKCk7XG5cbiAgICAvLyBQaWNrIGluaXRpYWwgb3JkZXIgJiBwb3B1bGF0ZSB0aWxlc1xuICAgIHRoaXMuY3VycmVudE9yZGVyID0gcGlja05leHRPcmRlcihudWxsLCB0aGlzLm9yZGVySGlzdG9yeSk7XG4gICAgdGhpcy5vcmRlckhpc3RvcnkucHVzaCh0aGlzLmN1cnJlbnRPcmRlci53b3JkKTtcbiAgICB0aGlzLnJlYnVpbGRUaWxlVHJheSh0cnVlKTtcbiAgICB0aGlzLnJlZnJlc2hPcmRlckNhcmQoKTtcbiAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG5cbiAgICAvLyBJbnB1dCBsaXN0ZW5lcnNcbiAgICB0aGlzLnNldHVwRHJhZ0xpc3RlbmVycygpO1xuICAgIHRoaXMuc2V0dXBLZXlib2FyZExpc3RlbmVycygpO1xuXG4gICAgLy8gUmVzaXplIGxpc3RlbmVyIHdpdGggY2xlYW4gdGVhcmRvd25cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0ID0gdGhpcy5jb21wdXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgICAgdGhpcy5hcHBseUxheW91dCgpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsIHRoaXMuaGFuZGxlU2h1dGRvd24sIHRoaXMpO1xuXG4gICAgLy8gTm90aWZ5IHRpdGxlIG92ZXJsYXkgdGhhdCBzY2VuZSBpcyByZWFkeVxuICAgIHRoaXMud2lyZVRpdGxlT3ZlcmxheSgpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2h1dGRvd24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgfVxuICAgIGlmICh0aGlzLmtleUhhbmRsZXIpIHtcbiAgICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5rZXlIYW5kbGVyKTtcbiAgICAgIHRoaXMua2V5SGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHdpcmVUaXRsZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgY29uc3Qgb3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICAgIGNvbnN0IGhpbnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1oaW50Jyk7XG4gICAgaWYgKHN0YXJ0QnRuKSB7XG4gICAgICBzdGFydEJ0bi5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIH1cbiAgICBpZiAoaGludEVsKSB7XG4gICAgICBjb25zdCBpc0NvYXJzZSA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICAgIGhpbnRFbC50ZXh0Q29udGVudCA9IGlzQ29hcnNlXG4gICAgICAgID8gJ1RhcCBvciBkcmFnIHdvb2RlbiB0aWxlcyBpbnRvIHRoZSAzIGNvb2tpZSBzbG90cyEnXG4gICAgICAgIDogJ0RyYWcsIGNsaWNrLCBvciB0eXBlIGxldHRlcnMgaW50byB0aGUgMyBjb29raWUgc2xvdHMhJztcbiAgICB9XG5cbiAgICBjb25zdCBzdGFydEdhbWUgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgICBpZiAob3ZlcmxheSkgb3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucHVsc2VDaGVmQ2F0KCdoYXBweScsIDkwMCk7XG4gICAgICB0aGlzLnNwYXduRmxvdXJQdWZmKHRoaXMubGF5b3V0LnNoZWV0WCwgdGhpcy5sYXlvdXQuY29va2llWSwgMTApO1xuICAgIH07XG5cbiAgICBpZiAoc3RhcnRCdG4pIHtcbiAgICAgIHN0YXJ0QnRuLm9uY2xpY2sgPSBzdGFydEdhbWU7XG4gICAgfVxuICAgIGlmIChvdmVybGF5KSB7XG4gICAgICBvdmVybGF5Lm9uY2xpY2sgPSAoZSkgPT4ge1xuICAgICAgICBpZiAoZS50YXJnZXQgPT09IG92ZXJsYXkpIHN0YXJ0R2FtZSgpO1xuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRGcm9tRXh0ZXJuYWwoKTogdm9pZCB7XG4gICAgY29uc3Qgb3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgaWYgKG92ZXJsYXkpIG92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IExheW91dE1ldHJpY3Mge1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3MjA7XG4gICAgY29uc3QgaHVkWSA9IGNvbXBhY3QgPyAyMiA6IDMwO1xuICAgIGNvbnN0IHN0YWdlVG9wID0gY29tcGFjdCA/IDQ4IDogNjg7XG4gICAgY29uc3QgdHJheUhlaWdodCA9IGNvbXBhY3QgPyBNYXRoLm1heCgxMTQsIGggKiAwLjMxKSA6IE1hdGgubWF4KDE2NiwgaCAqIDAuMjcpO1xuICAgIGNvbnN0IHN0YWdlQm90dG9tID0gaCAtIHRyYXlIZWlnaHQgLSAoY29tcGFjdCA/IDYgOiAxMik7XG4gICAgY29uc3Qgc3RhZ2VIID0gTWF0aC5tYXgoMTYwLCBzdGFnZUJvdHRvbSAtIHN0YWdlVG9wKTtcblxuICAgIGNvbnN0IHNoZWV0VyA9IE1hdGgubWluKHcgKiAwLjQ4LCBzdGFnZUggKiAxLjQ4LCBjb21wYWN0ID8gMzcwIDogNTQwKTtcbiAgICBjb25zdCBzaGVldEggPSBNYXRoLm1pbihzdGFnZUggKiAwLjkyLCBzaGVldFcgKiAwLjY0KTtcbiAgICBjb25zdCBzaGVldFggPSB3ICogMC41O1xuICAgIGNvbnN0IHNoZWV0WSA9IHN0YWdlVG9wICsgc3RhZ2VIICogMC41MjtcblxuICAgIGNvbnN0IHNsb3RTaXplID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICBNYXRoLm1pbihzaGVldFcgKiAwLjIxLCBzaGVldEggKiAwLjMzKSxcbiAgICAgIGNvbXBhY3QgPyA0NiA6IDYyLFxuICAgICAgODZcbiAgICApO1xuICAgIGNvbnN0IHNsb3RHYXAgPSBNYXRoLm1heCg4LCBzbG90U2l6ZSAqIDAuMTYpO1xuICAgIGNvbnN0IG1vbGRZID0gc2hlZXRZICsgc2hlZXRIICogMC4yNDtcbiAgICBjb25zdCBjb29raWVZID0gc2hlZXRZIC0gc2hlZXRIICogMC4yMztcbiAgICBjb25zdCBjb29raWVTaXplID0gUGhhc2VyLk1hdGguQ2xhbXAoc2hlZXRIICogMC40MiwgY29tcGFjdCA/IDYyIDogOTIsIDEzOCk7XG5cbiAgICBjb25zdCBzaWRlTWFyZ2luID0gTWF0aC5tYXgoMTIsIHcgKiAwLjAyNSk7XG4gICAgY29uc3QgbGVmdEF2YWlsID0gTWF0aC5tYXgoMTEwLCBzaGVldFggLSBzaGVldFcgKiAwLjUgLSBzaWRlTWFyZ2luICogMS42KTtcbiAgICBjb25zdCBvcmRlclcgPSBQaGFzZXIuTWF0aC5DbGFtcChsZWZ0QXZhaWwsIGNvbXBhY3QgPyAxMTYgOiAxNTYsIDIyNCk7XG4gICAgY29uc3Qgb3JkZXJIID0gUGhhc2VyLk1hdGguQ2xhbXAoc3RhZ2VIICogKGNvbXBhY3QgPyAwLjY4IDogMC43OCksIGNvbXBhY3QgPyAxMjQgOiAxOTYsIDI4MCk7XG4gICAgY29uc3Qgb3JkZXJYID0gTWF0aC5tYXgob3JkZXJXICogMC41ICsgc2lkZU1hcmdpbiwgKHNoZWV0WCAtIHNoZWV0VyAqIDAuNSkgKiAwLjUpO1xuICAgIGNvbnN0IG9yZGVyWSA9IHN0YWdlVG9wICsgc3RhZ2VIICogKGNvbXBhY3QgPyAwLjQwIDogMC40Nyk7XG5cbiAgICBjb25zdCByaWdodFggPSBNYXRoLm1pbih3IC0gc2lkZU1hcmdpbiAtIDcwLCBzaGVldFggKyBzaGVldFcgKiAwLjUgKyAodyAtIChzaGVldFggKyBzaGVldFcgKiAwLjUpKSAqIDAuNSk7XG4gICAgY29uc3QgY2F0WSA9IHN0YWdlVG9wICsgc3RhZ2VIICogMC40MDtcbiAgICBjb25zdCBib3hZID0gc3RhZ2VUb3AgKyBzdGFnZUggKiAwLjc1O1xuXG4gICAgY29uc3QgdHJheVRvcCA9IHN0YWdlQm90dG9tICsgKGNvbXBhY3QgPyA0IDogOCk7XG4gICAgY29uc3QgdHJheVRpbGVTaXplID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICBNYXRoLm1pbigoaCAtIHRyYXlUb3AgLSAxNikgKiAwLjQ0LCAodyAtIDQ4KSAvIDEwLjYpLFxuICAgICAgNDQsXG4gICAgICA3NFxuICAgICk7XG4gICAgY29uc3Qgdm93ZWxSb3dZID0gdHJheVRvcCArIHRyYXlUaWxlU2l6ZSAqIDAuNTg7XG4gICAgY29uc3QgY29uc29uYW50Um93WSA9IHZvd2VsUm93WSArIHRyYXlUaWxlU2l6ZSArIChjb21wYWN0ID8gNyA6IDExKTtcblxuICAgIHJldHVybiB7XG4gICAgICB3LFxuICAgICAgaCxcbiAgICAgIGNvbXBhY3QsXG4gICAgICBodWRZLFxuICAgICAgc3RhZ2VUb3AsXG4gICAgICBzdGFnZUJvdHRvbSxcbiAgICAgIHNoZWV0WCxcbiAgICAgIHNoZWV0WSxcbiAgICAgIHNoZWV0VyxcbiAgICAgIHNoZWV0SCxcbiAgICAgIGNvb2tpZVksXG4gICAgICBjb29raWVTaXplLFxuICAgICAgbW9sZFksXG4gICAgICBzbG90U2l6ZSxcbiAgICAgIHNsb3RHYXAsXG4gICAgICBvcmRlclgsXG4gICAgICBvcmRlclksXG4gICAgICBvcmRlclcsXG4gICAgICBvcmRlckgsXG4gICAgICByaWdodFgsXG4gICAgICBjYXRZLFxuICAgICAgYm94WSxcbiAgICAgIHRyYXlUb3AsXG4gICAgICB0cmF5VGlsZVNpemUsXG4gICAgICB2b3dlbFJvd1ksXG4gICAgICBjb25zb25hbnRSb3dZLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQmFja2dyb3VuZCgpOiB2b2lkIHtcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmFrZXJ5X2JnJykuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5nb2xkZW5UaW50T3ZlcmxheSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEwMCwgMTAwLCAweGZmZDU0ZiwgMClcbiAgICAgIC5zZXRPcmlnaW4oMClcbiAgICAgIC5zZXREZXB0aCgxKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRCYWtpbmdTdGFnZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNoZWV0U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Nvb2tpZV9zaGVldCcpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDEwKTtcblxuICAgIC8vIExpdmUgYmFrZWQgY29va2llIGdsb3cgKyBzcHJpdGVcbiAgICB0aGlzLmJha2VkR2xvdyA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2Nvb2tpZV9nb2xkZW5fcmluZycpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNClcbiAgICAgIC5zZXRBbHBoYSgwKTtcblxuICAgIHRoaXMuYmFrZWRDb29raWUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsIGdldENvb2tpZVRleHR1cmVLZXkoJ2NhdCcpKVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMTUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmVtcHR5UHJvbXB0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUGxhY2UgMyB0aWxlcyB0byBiYWtlIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyM5ZTc1NTYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDE0KTtcblxuICAgIC8vIFdvcmQgcmliYm9uIHVuZGVyIHRoZSBsaXZlIGNvb2tpZVxuICAgIHRoaXMuYmFrZWRXb3JkUmliYm9uID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE4KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmJha2VkV29yZEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmJha2VkV29yZFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgY29sb3I6ICcjNWMzNDI0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5iYWtlZFdvcmRSaWJib24uYWRkKFt0aGlzLmJha2VkV29yZEJnLCB0aGlzLmJha2VkV29yZFRleHRdKTtcblxuICAgIC8vIFRocmVlIG1hZ25ldGljIGNvb2tpZSBtb2xkIHNsb3RzXG4gICAgdGhpcy5tb2xkU2xvdEJncyA9IFtdO1xuICAgIHRoaXMubW9sZFNsb3RMYWJlbHMgPSBbXTtcbiAgICBjb25zdCBzbG90VGl0bGVzID0gWycxc3QnLCAndm93ZWwnLCAnM3JkJ107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcbiAgICAgIHRoaXMubW9sZFNsb3RCZ3MucHVzaChnKTtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIHNsb3RUaXRsZXNbaV0sIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogaSA9PT0gMSA/ICcjYjg1MDZiJyA6ICcjNGE3YTZjJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxMyk7XG4gICAgICB0aGlzLm1vbGRTbG90TGFiZWxzLnB1c2gobGJsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkT3JkZXJDYXJkKCk6IHZvaWQge1xuICAgIHRoaXMub3JkZXJDYXJkID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE2KTtcbiAgICB0aGlzLm9yZGVyQ2FyZEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm9yZGVySGVhZGVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnT1JERVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnIzZiMzkyOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMub3JkZXJDb29raWVJbWcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBnZXRDb29raWVUZXh0dXJlS2V5KCdjYXQnKSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5vcmRlckhpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdfICBfICBfJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcjogJyM3YzUyNDAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmdvbGRlbkJhckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmdvbGRlbkJhckZpbGwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5vcmRlckNhcmQuYWRkKFtcbiAgICAgIHRoaXMub3JkZXJDYXJkQmcsXG4gICAgICB0aGlzLm9yZGVySGVhZGVyVGV4dCxcbiAgICAgIHRoaXMub3JkZXJDb29raWVJbWcsXG4gICAgICB0aGlzLm9yZGVySGludFRleHQsXG4gICAgICB0aGlzLmdvbGRlbkJhckJnLFxuICAgICAgdGhpcy5nb2xkZW5CYXJGaWxsLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFJpZ2h0Q291bnRlcigpOiB2b2lkIHtcbiAgICB0aGlzLmNoZWZDYXQgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ2NoZWZfY2F0JywgMCkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMTEpO1xuICAgIHRoaXMuYmFrZXJ5Qm94ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Jha2VyeV9ib3gnKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxMyk7XG5cbiAgICB0aGlzLmJveENvdW50QmFkZ2UgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTcpO1xuICAgIHRoaXMuYm94Q291bnRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5ib3hDb3VudFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnIzZiMzkyOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYm94Q291bnRCYWRnZS5hZGQoW3RoaXMuYm94Q291bnRCZywgdGhpcy5ib3hDb3VudFRleHRdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUcmF5QmFja2Ryb3AoKTogdm9pZCB7XG4gICAgdGhpcy50cmF5QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMCk7XG4gICAgdGhpcy5odWRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLm9yZGVyc0h1ZFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ09yZGVyczogMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjNWMzNDI0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnN0cmVha0h1ZFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1N0cmVhazogMC8zJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNjNDZhMjInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc2NvcmVIdWRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTY29yZTogMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjM2M3YTY5JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5odWRCZyxcbiAgICAgIHRoaXMub3JkZXJzSHVkVGV4dCxcbiAgICAgIHRoaXMuc3RyZWFrSHVkVGV4dCxcbiAgICAgIHRoaXMuc2NvcmVIdWRUZXh0LFxuICAgIF0pO1xuXG4gICAgLy8gR29sZGVuIENvb2tpZSBCb251cyBjZWxlYnJhdG9yeSBmbG9hdGluZyBiYW5uZXJcbiAgICB0aGlzLmdvbGRlbkJhbm5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzNSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5nb2xkZW5CYW5uZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5nb2xkZW5CYW5uZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdTI2MDUgR09MREVOIENPT0tJRSBCT05VUyEgMnggUE9JTlRTIFx1MjYwNScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjNmIzOTEyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5nb2xkZW5CYW5uZXIuYWRkKFt0aGlzLmdvbGRlbkJhbm5lckJnLCB0aGlzLmdvbGRlbkJhbm5lclRleHRdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRBY3Rpb25CdXR0b25zKCk6IHZvaWQge1xuICAgIC8vIEhpbnQgYnV0dG9uIHVuZGVyIE9yZGVyIENhcmRcbiAgICB0aGlzLmhpbnRCdG4gPSB0aGlzLmNyZWF0ZVBpbGxCdXR0b24oJ0hpbnQnLCAweGZmZTQ5ZSwgMHhkNDliMzgsICcjNmIzZTE2JywgKCkgPT4ge1xuICAgICAgdGhpcy50cmlnZ2VySGludCgpO1xuICAgIH0pO1xuXG4gICAgLy8gQ2xlYXIgTW9sZCBidXR0b24gbmV4dCB0byBzbG90c1xuICAgIHRoaXMuY2xlYXJCdG4gPSB0aGlzLmNyZWF0ZVBpbGxCdXR0b24oJ0NsZWFyJywgMHhmZmQ1ZGMsIDB4ZDY3YzkwLCAnIzZiMjgzYScsICgpID0+IHtcbiAgICAgIHRoaXMuY2xlYXJBbGxTbG90cyh0cnVlKTtcbiAgICB9KTtcblxuICAgIC8vIE11dGUvQXVkaW8gdG9nZ2xlIHRvcC1yaWdodFxuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuY3JlYXRlUGlsbEJ1dHRvbignU291bmQ6IE9OJywgMHhkNmYzZTgsIDB4NzZiZmE4LCAnIzJiNTk0ZCcsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVCdG5UZXh0LnNldFRleHQobXV0ZWQgPyAnU291bmQ6IE9GRicgOiAnU291bmQ6IE9OJyk7XG4gICAgICB0aGlzLnJlZHJhd1BpbGxCdXR0b24oXG4gICAgICAgIHRoaXMubXV0ZUJ0bixcbiAgICAgICAgbXV0ZWQgPyAweGYyZDlkMCA6IDB4ZDZmM2U4LFxuICAgICAgICBtdXRlZCA/IDB4YzQ4YjdhIDogMHg3NmJmYThcbiAgICAgICk7XG4gICAgICBpZiAoIW11dGVkKSB0aGlzLmF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgfSk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IHRoaXMubXV0ZUJ0bi5nZXREYXRhKCdsYWJlbCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVQaWxsQnV0dG9uKFxuICAgIHRleHQ6IHN0cmluZyxcbiAgICBmaWxsQ29sb3I6IG51bWJlcixcbiAgICBzdHJva2VDb2xvcjogbnVtYmVyLFxuICAgIHRleHRDb2xvcjogc3RyaW5nLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWRcbiAgKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMCk7XG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiB0ZXh0Q29sb3IsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGMuYWRkKFtnLCB0XSk7XG4gICAgYy5zZXREYXRhKCdiZycsIGcpO1xuICAgIGMuc2V0RGF0YSgnbGFiZWwnLCB0KTtcbiAgICBjLnNldERhdGEoJ2ZpbGwnLCBmaWxsQ29sb3IpO1xuICAgIGMuc2V0RGF0YSgnc3Ryb2tlJywgc3Ryb2tlQ29sb3IpO1xuICAgIGMuc2V0RGF0YSgndycsIDEwNCk7XG4gICAgYy5zZXREYXRhKCdoJywgNDQpO1xuICAgIHRoaXMucmVkcmF3UGlsbEJ1dHRvbihjLCBmaWxsQ29sb3IsIHN0cm9rZUNvbG9yKTtcblxuICAgIGMuc2V0SW50ZXJhY3RpdmUoXG4gICAgICBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC01MiwgLTIyLCAxMDQsIDQ0KSxcbiAgICAgIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWluc1xuICAgICk7XG4gICAgYy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogYyxcbiAgICAgICAgc2NhbGVYOiAwLjkzLFxuICAgICAgICBzY2FsZVk6IDAuOTMsXG4gICAgICAgIGR1cmF0aW9uOiA2MCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIH0pO1xuICAgICAgb25DbGljaygpO1xuICAgIH0pO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdQaWxsQnV0dG9uKFxuICAgIGM6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIsXG4gICAgZmlsbENvbG9yOiBudW1iZXIsXG4gICAgc3Ryb2tlQ29sb3I6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBnID0gYy5nZXREYXRhKCdiZycpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgICBjb25zdCBidyA9IChjLmdldERhdGEoJ3cnKSBhcyBudW1iZXIpIHx8IDEwNDtcbiAgICBjb25zdCBiaCA9IChjLmdldERhdGEoJ2gnKSBhcyBudW1iZXIpIHx8IDQ0O1xuICAgIGMuc2V0RGF0YSgnZmlsbCcsIGZpbGxDb2xvcik7XG4gICAgYy5zZXREYXRhKCdzdHJva2UnLCBzdHJva2VDb2xvcik7XG4gICAgZy5jbGVhcigpO1xuICAgIGcuZmlsbFN0eWxlKHN0cm9rZUNvbG9yLCAwLjI1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyICsgMywgYncsIGJoLCBiaCAvIDIpO1xuICAgIGcuZmlsbFN0eWxlKGZpbGxDb2xvciwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCBiaCAvIDIpO1xuICAgIGcubGluZVN0eWxlKDMsIHN0cm9rZUNvbG9yLCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgYmggLyAyKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gMS4gQmFja2dyb3VuZCBjb3ZlclxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heChMLncgLyAyMDQ4LCBMLmggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24oTC53ICogMC41LCBMLmggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgIHRoaXMuZ29sZGVuVGludE92ZXJsYXkuc2V0UG9zaXRpb24oMCwgMCkuc2V0U2l6ZShMLncsIEwuaCk7XG5cbiAgICAvLyAyLiBCYWtpbmcgc2hlZXRcbiAgICB0aGlzLnNoZWV0U3ByaXRlLnNldFBvc2l0aW9uKEwuc2hlZXRYLCBMLnNoZWV0WSkuc2V0RGlzcGxheVNpemUoTC5zaGVldFcsIEwuc2hlZXRIKTtcblxuICAgIC8vIDMuIExpdmUgYmFrZWQgY29va2llIHByZXZpZXdcbiAgICB0aGlzLmJha2VkQ29va2llLnNldFBvc2l0aW9uKEwuc2hlZXRYLCBMLmNvb2tpZVkpLnNldERpc3BsYXlTaXplKEwuY29va2llU2l6ZSwgTC5jb29raWVTaXplKTtcbiAgICB0aGlzLmJha2VkR2xvdy5zZXRQb3NpdGlvbihMLnNoZWV0WCwgTC5jb29raWVZKS5zZXREaXNwbGF5U2l6ZShMLmNvb2tpZVNpemUgKiAxLjQsIEwuY29va2llU2l6ZSAqIDEuNCk7XG4gICAgdGhpcy5lbXB0eVByb21wdFRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihMLnNoZWV0WCwgTC5jb29raWVZKVxuICAgICAgLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxNHB4JyA6ICcxOHB4Jyk7XG5cbiAgICBjb25zdCBjb29raWVCb3R0b20gPSBMLmNvb2tpZVkgKyBMLmNvb2tpZVNpemUgKiAwLjQ2O1xuICAgIGNvbnN0IG1vbGRUb3AgPSBMLm1vbGRZIC0gTC5zbG90U2l6ZSAqIDAuNTtcbiAgICBjb25zdCByaWJib25ZID0gKGNvb2tpZUJvdHRvbSArIG1vbGRUb3ApICogMC41O1xuICAgIHRoaXMuYmFrZWRXb3JkUmliYm9uLnNldFBvc2l0aW9uKEwuc2hlZXRYLCByaWJib25ZKTtcbiAgICB0aGlzLmJha2VkV29yZFRleHQuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzE2cHgnIDogJzIxcHgnKTtcbiAgICB0aGlzLnJlZHJhd1dvcmRSaWJib24oKTtcblxuICAgIC8vIDQuIFRocmVlIG1hZ25ldGljIGNvb2tpZSBtb2xkIHNsb3RzXG4gICAgY29uc3QgdG90YWxNb2xkVyA9IEwuc2xvdFNpemUgKiAzICsgTC5zbG90R2FwICogMjtcbiAgICBjb25zdCBzdGFydFggPSBMLnNoZWV0WCAtIHRvdGFsTW9sZFcgKiAwLjUgKyBMLnNsb3RTaXplICogMC41O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBzeCA9IHN0YXJ0WCArIGkgKiAoTC5zbG90U2l6ZSArIEwuc2xvdEdhcCk7XG4gICAgICBjb25zdCBzeSA9IEwubW9sZFk7XG4gICAgICB0aGlzLm1vbGRTbG90Wm9uZXNbaV0gPSB7IHg6IHN4LCB5OiBzeSB9O1xuICAgICAgdGhpcy5kcmF3TW9sZFNsb3QoaSwgZmFsc2UpO1xuICAgICAgdGhpcy5tb2xkU2xvdExhYmVsc1tpXVxuICAgICAgICAuc2V0UG9zaXRpb24oc3gsIHN5ICsgTC5zbG90U2l6ZSAqIDAuNSArIChMLmNvbXBhY3QgPyA5IDogMTIpKVxuICAgICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcbiAgICB9XG5cbiAgICAvLyA1LiBPcmRlciBjYXJkXG4gICAgdGhpcy5vcmRlckNhcmQuc2V0UG9zaXRpb24oTC5vcmRlclgsIEwub3JkZXJZKTtcbiAgICB0aGlzLnJlZHJhd09yZGVyQ2FyZEZyYW1lKCk7XG4gICAgdGhpcy5vcmRlckhlYWRlclRleHRcbiAgICAgIC5zZXRQb3NpdGlvbigwLCAtTC5vcmRlckggKiAwLjM5KVxuICAgICAgLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxNHB4JyA6ICcxOHB4Jyk7XG4gICAgY29uc3Qgb3JkZXJDb29raWVTaXplID0gTWF0aC5taW4oTC5vcmRlclcgKiAwLjY4LCBMLm9yZGVySCAqIDAuNTIpO1xuICAgIHRoaXMub3JkZXJDb29raWVJbWcuc2V0UG9zaXRpb24oMCwgLUwub3JkZXJIICogMC4wMykuc2V0RGlzcGxheVNpemUob3JkZXJDb29raWVTaXplLCBvcmRlckNvb2tpZVNpemUpO1xuICAgIHRoaXMub3JkZXJIaW50VGV4dFxuICAgICAgLnNldFBvc2l0aW9uKDAsIEwub3JkZXJIICogMC4zNClcbiAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTdweCcgOiAnMjJweCcpO1xuICAgIHRoaXMucmVkcmF3R29sZGVuQmFyKCk7XG5cbiAgICAvLyA2LiBIaW50ICYgQ2xlYXIgYnV0dG9uc1xuICAgIGNvbnN0IGJ0bkggPSA0NDtcbiAgICBjb25zdCBoaW50VyA9IE1hdGgubWluKEwub3JkZXJXICogMC44NSwgMTE0KTtcbiAgICB0aGlzLmhpbnRCdG4uc2V0UG9zaXRpb24oTC5vcmRlclgsIE1hdGgubWluKEwuc3RhZ2VCb3R0b20gLSAyMiwgTC5vcmRlclkgKyBMLm9yZGVySCAqIDAuNSArIDI0KSk7XG4gICAgdGhpcy5yZXNpemVQaWxsQnV0dG9uKHRoaXMuaGludEJ0biwgaGludFcsIGJ0bkgpO1xuXG4gICAgY29uc3QgY2xlYXJXID0gTC5jb21wYWN0ID8gNjggOiA4ODtcbiAgICBjb25zdCBjbGVhclggPSB0aGlzLm1vbGRTbG90Wm9uZXNbMl0ueCArIEwuc2xvdFNpemUgKiAwLjUgKyBjbGVhclcgKiAwLjUgKyAoTC5jb21wYWN0ID8gOCA6IDEwKTtcbiAgICB0aGlzLmNsZWFyQnRuLnNldFBvc2l0aW9uKGNsZWFyWCwgTC5tb2xkWSk7XG4gICAgdGhpcy5yZXNpemVQaWxsQnV0dG9uKHRoaXMuY2xlYXJCdG4sIGNsZWFyVywgYnRuSCk7XG5cbiAgICAvLyA3LiBSaWdodCBjb3VudGVyOiBDaGVmIENhdCAmIEJha2VyeSBCb3hcbiAgICBjb25zdCByaWdodFNjYWxlID0gTC5jb21wYWN0ID8gMC40NCA6IDAuNjY7XG4gICAgdGhpcy5jaGVmQ2F0LnNldFBvc2l0aW9uKEwucmlnaHRYLCBMLmNhdFkpLnNldFNjYWxlKHJpZ2h0U2NhbGUpO1xuICAgIGNvbnN0IGJveFNjYWxlID0gTC5jb21wYWN0ID8gMC40NiA6IDAuNjg7XG4gICAgdGhpcy5iYWtlcnlCb3guc2V0UG9zaXRpb24oTC5yaWdodFgsIEwuYm94WSkuc2V0U2NhbGUoYm94U2NhbGUpO1xuICAgIHRoaXMuYm94Q291bnRCYWRnZS5zZXRQb3NpdGlvbihcbiAgICAgIEwucmlnaHRYICsgNDYgKiBib3hTY2FsZSxcbiAgICAgIEwuYm94WSArIDQwICogYm94U2NhbGVcbiAgICApO1xuICAgIHRoaXMucmVkcmF3Qm94QmFkZ2UoKTtcblxuICAgIC8vIDguIEJvdHRvbSB3b29kZW4gdGlsZSB0cmF5IGJhY2tkcm9wXG4gICAgdGhpcy50cmF5QmcuY2xlYXIoKTtcbiAgICBjb25zdCB0cmF5UGFkWCA9IE1hdGgubWF4KDEyLCBMLncgKiAwLjAzKTtcbiAgICBjb25zdCB0cmF5VyA9IEwudyAtIHRyYXlQYWRYICogMjtcbiAgICBjb25zdCB0cmF5SCA9IEwuaCAtIEwudHJheVRvcCAtIDY7XG4gICAgdGhpcy50cmF5QmcuZmlsbFN0eWxlKDB4N2M0YTJkLCAwLjI1KTtcbiAgICB0aGlzLnRyYXlCZy5maWxsUm91bmRlZFJlY3QodHJheVBhZFgsIEwudHJheVRvcCArIDQsIHRyYXlXLCB0cmF5SCwgMjApO1xuICAgIHRoaXMudHJheUJnLmZpbGxTdHlsZSgweGY5ZTVjNiwgMC45NCk7XG4gICAgdGhpcy50cmF5QmcuZmlsbFJvdW5kZWRSZWN0KHRyYXlQYWRYLCBMLnRyYXlUb3AsIHRyYXlXLCB0cmF5SCwgMjApO1xuICAgIHRoaXMudHJheUJnLmxpbmVTdHlsZSg0LCAweGQ0OWI2NiwgMSk7XG4gICAgdGhpcy50cmF5Qmcuc3Ryb2tlUm91bmRlZFJlY3QodHJheVBhZFgsIEwudHJheVRvcCwgdHJheVcsIHRyYXlILCAyMCk7XG5cbiAgICAvLyA5LiBUb3AgSFVEIGJhciAoY2VudGVyZWQtc2FmZSwgY2xlYXIgb2YgdG9wLWxlZnQgaG9zdCBQbGF5IG1lbnUgJiB0b3AtcmlnaHQgTXV0ZSBidXR0b24pXG4gICAgY29uc3QgaHVkVyA9IE1hdGgubWluKEwudyAtIDIyMCwgTC5jb21wYWN0ID8gMzcwIDogNDgwKTtcbiAgICBjb25zdCBodWRIID0gTC5jb21wYWN0ID8gMzQgOiA0MjtcbiAgICBjb25zdCBodWRDZW50ZXJYID0gTC53ICogMC41O1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFBvc2l0aW9uKGh1ZENlbnRlclgsIEwuaHVkWSk7XG4gICAgdGhpcy5odWRCZy5jbGVhcigpO1xuICAgIHRoaXMuaHVkQmcuZmlsbFN0eWxlKDB4NmIzOTI4LCAwLjIpO1xuICAgIHRoaXMuaHVkQmcuZmlsbFJvdW5kZWRSZWN0KC1odWRXIC8gMiwgLWh1ZEggLyAyICsgMywgaHVkVywgaHVkSCwgaHVkSCAvIDIpO1xuICAgIHRoaXMuaHVkQmcuZmlsbFN0eWxlKDB4ZmZmOWYwLCAwLjk2KTtcbiAgICB0aGlzLmh1ZEJnLmZpbGxSb3VuZGVkUmVjdCgtaHVkVyAvIDIsIC1odWRIIC8gMiwgaHVkVywgaHVkSCwgaHVkSCAvIDIpO1xuICAgIHRoaXMuaHVkQmcubGluZVN0eWxlKDMsIDB4ZTJhODc4LCAxKTtcbiAgICB0aGlzLmh1ZEJnLnN0cm9rZVJvdW5kZWRSZWN0KC1odWRXIC8gMiwgLWh1ZEggLyAyLCBodWRXLCBodWRILCBodWRIIC8gMik7XG5cbiAgICBjb25zdCBodWRGb250ID0gTC5jb21wYWN0ID8gJzE0cHgnIDogJzE4cHgnO1xuICAgIHRoaXMub3JkZXJzSHVkVGV4dC5zZXRQb3NpdGlvbigtaHVkVyAqIDAuMzIsIDApLnNldEZvbnRTaXplKGh1ZEZvbnQpO1xuICAgIHRoaXMuc3RyZWFrSHVkVGV4dC5zZXRQb3NpdGlvbigwLCAwKS5zZXRGb250U2l6ZShodWRGb250KTtcbiAgICB0aGlzLnNjb3JlSHVkVGV4dC5zZXRQb3NpdGlvbihodWRXICogMC4zMiwgMCkuc2V0Rm9udFNpemUoaHVkRm9udCk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvbiB0b3AtcmlnaHRcbiAgICBjb25zdCBtdXRlVyA9IEwuY29tcGFjdCA/IDk0IDogMTEyO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRQb3NpdGlvbihMLncgLSBtdXRlVyAqIDAuNSAtIDE0LCBNYXRoLm1heCgyNiwgTC5odWRZKSk7XG4gICAgdGhpcy5yZXNpemVQaWxsQnV0dG9uKHRoaXMubXV0ZUJ0biwgbXV0ZVcsIDQ0KTtcbiAgICB0aGlzLm11dGVCdG5UZXh0LnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4Jyk7XG5cbiAgICAvLyBHb2xkZW4gYmFubmVyXG4gICAgdGhpcy5nb2xkZW5CYW5uZXIuc2V0UG9zaXRpb24oTC5zaGVldFgsIEwuc3RhZ2VUb3AgKyAxNCk7XG4gICAgdGhpcy5yZWRyYXdHb2xkZW5CYW5uZXIoKTtcblxuICAgIC8vIDEwLiBSZXBvc2l0aW9uIGFsbCB3b29kZW4gdGlsZXMgKHRyYXkgKyBzbG90dGVkKVxuICAgIHRoaXMubGF5b3V0QWxsVGlsZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzaXplUGlsbEJ1dHRvbihjOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyLCB3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGMuc2V0RGF0YSgndycsIHcpO1xuICAgIGMuc2V0RGF0YSgnaCcsIGgpO1xuICAgIHRoaXMucmVkcmF3UGlsbEJ1dHRvbihcbiAgICAgIGMsXG4gICAgICBjLmdldERhdGEoJ2ZpbGwnKSBhcyBudW1iZXIsXG4gICAgICBjLmdldERhdGEoJ3N0cm9rZScpIGFzIG51bWJlclxuICAgICk7XG4gICAgaWYgKGMuaW5wdXQpIHtcbiAgICAgIGMuaW5wdXQuaGl0QXJlYSA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLXcgLyAyLCAtaCAvIDIsIHcsIGgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd01vbGRTbG90KHNsb3RJZHg6IG51bWJlciwgaGlnaGxpZ2h0OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMubW9sZFNsb3RCZ3Nbc2xvdElkeF07XG4gICAgY29uc3QgcG9zID0gdGhpcy5tb2xkU2xvdFpvbmVzW3Nsb3RJZHhdO1xuICAgIGNvbnN0IHMgPSB0aGlzLmxheW91dC5zbG90U2l6ZTtcbiAgICBjb25zdCBpc1Zvd2VsU2xvdCA9IHNsb3RJZHggPT09IDE7XG5cbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgZmlsbCA9IGhpZ2hsaWdodFxuICAgICAgPyAweGZmZjBiOFxuICAgICAgOiBpc1Zvd2VsU2xvdFxuICAgICAgICA/IDB4ZmZlNGVhXG4gICAgICAgIDogMHhlNGY1ZWU7XG4gICAgY29uc3Qgc3Ryb2tlID0gaGlnaGxpZ2h0XG4gICAgICA/IDB4ZjJhNzJlXG4gICAgICA6IGlzVm93ZWxTbG90XG4gICAgICAgID8gMHhlMDg1OWNcbiAgICAgICAgOiAweDdiYzJhZDtcblxuICAgIGcuZmlsbFN0eWxlKGZpbGwsIDAuOTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHBvcy54IC0gcyAvIDIsIHBvcy55IC0gcyAvIDIsIHMsIHMsIDE0KTtcbiAgICBnLmxpbmVTdHlsZShoaWdobGlnaHQgPyA0LjUgOiAzLjUsIHN0cm9rZSwgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChwb3MueCAtIHMgLyAyLCBwb3MueSAtIHMgLyAyLCBzLCBzLCAxNCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd09yZGVyQ2FyZEZyYW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBnID0gdGhpcy5vcmRlckNhcmRCZztcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgdyA9IEwub3JkZXJXO1xuICAgIGNvbnN0IGggPSBMLm9yZGVySDtcblxuICAgIC8vIERyb3Agc2hhZG93XG4gICAgZy5maWxsU3R5bGUoMHg2YjM5MjgsIDAuMjIpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiArIDMsIC1oIC8gMiArIDYsIHcsIGgsIDIwKTtcblxuICAgIC8vIENhcmQgYm9keVxuICAgIGNvbnN0IGJnQ29sID0gdGhpcy5nb2xkZW5Cb251c0FjdGl2ZSA/IDB4ZmZmNWNjIDogMHhmZmZhZjI7XG4gICAgY29uc3QgYm9yZGVyQ29sID0gdGhpcy5nb2xkZW5Cb251c0FjdGl2ZSA/IDB4ZTVhMjI0IDogMHhlNGE5N2E7XG4gICAgZy5maWxsU3R5bGUoYmdDb2wsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAyMCk7XG4gICAgZy5saW5lU3R5bGUoNCwgYm9yZGVyQ29sLCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAyMCk7XG5cbiAgICAvLyBUb3Agd29vZGVuIGNsaXAgYWNjZW50XG4gICAgZy5maWxsU3R5bGUoMHhkOTliNjYsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC0yNCwgLWggLyAyIC0gOCwgNDgsIDE2LCA3KTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4OGY1YTMwLCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC0yNCwgLWggLyAyIC0gOCwgNDgsIDE2LCA3KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3R29sZGVuQmFyKCk6IHZvaWQge1xuICAgIHRoaXMuZ29sZGVuQmFyQmcuY2xlYXIoKTtcbiAgICB0aGlzLmdvbGRlbkJhckZpbGwuY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuZ29sZGVuQm9udXNBY3RpdmUpIHJldHVybjtcbiAgICBjb25zdCB3ID0gdGhpcy5sYXlvdXQub3JkZXJXIC0gMjg7XG4gICAgY29uc3QgeSA9IHRoaXMubGF5b3V0Lm9yZGVySCAqIDAuNDQ7XG4gICAgY29uc3QgZnJhYyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuZ29sZGVuVGltZXIgLyBHT0xERU5fRFVSQVRJT05fU0VDLCAwLCAxKTtcblxuICAgIHRoaXMuZ29sZGVuQmFyQmcuZmlsbFN0eWxlKDB4ZWJkNDliLCAxKTtcbiAgICB0aGlzLmdvbGRlbkJhckJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIHksIHcsIDksIDQuNSk7XG4gICAgdGhpcy5nb2xkZW5CYXJGaWxsLmZpbGxTdHlsZSgweGY1YTYyMywgMSk7XG4gICAgdGhpcy5nb2xkZW5CYXJGaWxsLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIHksIE1hdGgubWF4KDgsIHcgKiBmcmFjKSwgOSwgNC41KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3R29sZGVuQmFubmVyKCk6IHZvaWQge1xuICAgIHRoaXMuZ29sZGVuQmFubmVyQmcuY2xlYXIoKTtcbiAgICBjb25zdCBidyA9IHRoaXMubGF5b3V0LmNvbXBhY3QgPyAyOTAgOiAzNzA7XG4gICAgY29uc3QgYmggPSB0aGlzLmxheW91dC5jb21wYWN0ID8gMjggOiAzNDtcbiAgICB0aGlzLmdvbGRlbkJhbm5lclRleHQuc2V0Rm9udFNpemUodGhpcy5sYXlvdXQuY29tcGFjdCA/ICcxNHB4JyA6ICcxOHB4Jyk7XG4gICAgdGhpcy5nb2xkZW5CYW5uZXJCZy5maWxsU3R5bGUoMHhmZmUwNjYsIDAuOTYpO1xuICAgIHRoaXMuZ29sZGVuQmFubmVyQmcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgYmggLyAyKTtcbiAgICB0aGlzLmdvbGRlbkJhbm5lckJnLmxpbmVTdHlsZSgzLCAweGQ0OGIyNCwgMSk7XG4gICAgdGhpcy5nb2xkZW5CYW5uZXJCZy5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIGJoIC8gMik7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd1dvcmRSaWJib24oKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYmFrZWRXb3JkQmc7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHR3ID0gTWF0aC5tYXgoMTIwLCB0aGlzLmJha2VkV29yZFRleHQud2lkdGggKyAzMik7XG4gICAgY29uc3QgdGggPSB0aGlzLmxheW91dC5jb21wYWN0ID8gMjggOiAzNDtcbiAgICBjb25zdCBiZ0NvbCA9IHRoaXMubGFzdEJha2VkVmFsaWQgPyAweGZmZjhlNiA6IDB4ZmZlOGVjO1xuICAgIGNvbnN0IGJvcmRlckNvbCA9IHRoaXMubGFzdEJha2VkVmFsaWQgPyAweGU1YTIyNCA6IDB4ZDk4YTlhO1xuICAgIGcuZmlsbFN0eWxlKGJnQ29sLCAwLjk2KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdHcgLyAyLCAtdGggLyAyLCB0dywgdGgsIHRoIC8gMik7XG4gICAgZy5saW5lU3R5bGUoMywgYm9yZGVyQ29sLCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC10dyAvIDIsIC10aCAvIDIsIHR3LCB0aCwgdGggLyAyKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3Qm94QmFkZ2UoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYm94Q291bnRCZztcbiAgICBnLmNsZWFyKCk7XG4gICAgZy5maWxsU3R5bGUoMHhmZmRmNzgsIDEpO1xuICAgIGcuZmlsbENpcmNsZSgwLCAwLCAxOCk7XG4gICAgZy5saW5lU3R5bGUoMywgMHhjOTgyMjksIDEpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKDAsIDAsIDE4KTtcbiAgfVxuXG4gIC8qKlxuICAgKiBSZWJ1aWxkcyB0aGUgd29vZGVuIGxldHRlciB0aWxlcyBpbiB0aGUgbG93ZXIgdHJheSB3aGlsZSBwcmVzZXJ2aW5nIGFueSB0aWxlc1xuICAgKiBjdXJyZW50bHkgcmVzdGluZyBpbiB0aGUgMyBjb29raWUgbW9sZCBzbG90cyAoZm9yIGxpdmUgMS1sZXR0ZXItc3dhcCBjb250aW51aXR5ISkuXG4gICAqL1xuICBwcml2YXRlIHJlYnVpbGRUaWxlVHJheShjbGVhck1vbGQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoY2xlYXJNb2xkKSB7XG4gICAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy5zbG90VGlsZXMpIHtcbiAgICAgICAgaWYgKHQpIHQuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2xvdFRpbGVzID0gW251bGwsIG51bGwsIG51bGxdO1xuICAgIH1cblxuICAgIC8vIERlc3Ryb3kgZXhpc3RpbmcgdW5zbG90dGVkIHRyYXkgdGlsZXNcbiAgICBmb3IgKGNvbnN0IHQgb2YgdGhpcy50cmF5VGlsZXMpIHtcbiAgICAgIGlmICh0LnNsb3RJbmRleCA9PT0gbnVsbCkge1xuICAgICAgICB0LmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gS2VlcCBzbG90dGVkIHRpbGVzIGluIG91ciBsaXN0XG4gICAgY29uc3Qga2VwdFNsb3R0ZWQgPSB0aGlzLnNsb3RUaWxlcy5maWx0ZXIoKHQpOiB0IGlzIFRpbGVJdGVtID0+IHQgIT09IG51bGwpO1xuICAgIGNvbnN0IHNsb3R0ZWRMZXR0ZXJzID0ga2VwdFNsb3R0ZWQubWFwKCh0KSA9PiB0LmxldHRlcik7XG5cbiAgICB0aGlzLmN1cnJlbnRDb25zb25hbnRzID0gYnVpbGRDb25zb25hbnRUcmF5KHRoaXMuY3VycmVudE9yZGVyLCBzbG90dGVkTGV0dGVycywgOSk7XG5cbiAgICB0aGlzLnRyYXlUaWxlcyA9IFsuLi5rZXB0U2xvdHRlZF07XG5cbiAgICAvLyBBZGQgYWxsIDUgc2hvcnQgdm93ZWxzIChpZiBhIHZvd2VsIGlzIGFscmVhZHkgaW4gYSBzbG90LCBzdGlsbCBrZWVwIG9uZSBzcGFyZSBvciByZXVzZSlcbiAgICBmb3IgKGNvbnN0IHYgb2YgU0hPUlRfVk9XRUxTKSB7XG4gICAgICBjb25zdCBhbHJlYWR5U2xvdHRlZCA9IGtlcHRTbG90dGVkLnNvbWUoKHQpID0+IHQubGV0dGVyID09PSB2KTtcbiAgICAgIGlmICghYWxyZWFkeVNsb3R0ZWQpIHtcbiAgICAgICAgdGhpcy50cmF5VGlsZXMucHVzaCh0aGlzLmNyZWF0ZVRpbGVJdGVtKHYsIHRydWUpKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBZGQgY29uc29uYW50cyAoc2tpcCBpZiBhbHJlYWR5IHNsb3R0ZWQsIG9yIGFsbG93IGEgZHVwbGljYXRlIGlmIHRhcmdldCBoYXMgcmVwZWF0ZWQgY29uc29uYW50IGxpa2UgJ3B1cCcgb3IgJ3BvcCchKVxuICAgIGNvbnN0IHRhcmdldE5lZWRzRG91YmxlID1cbiAgICAgIHRoaXMuY3VycmVudE9yZGVyLm9uc2V0ID09PSB0aGlzLmN1cnJlbnRPcmRlci5jb2RhID8gdGhpcy5jdXJyZW50T3JkZXIub25zZXQgOiBudWxsO1xuXG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY3VycmVudENvbnNvbmFudHMpIHtcbiAgICAgIGNvbnN0IHNsb3R0ZWRDb3VudCA9IGtlcHRTbG90dGVkLmZpbHRlcigodCkgPT4gdC5sZXR0ZXIgPT09IGMpLmxlbmd0aDtcbiAgICAgIGNvbnN0IGRlc2lyZWRDb3VudCA9IGMgPT09IHRhcmdldE5lZWRzRG91YmxlID8gMiA6IDE7XG4gICAgICBmb3IgKGxldCBrID0gc2xvdHRlZENvdW50OyBrIDwgZGVzaXJlZENvdW50OyBrKyspIHtcbiAgICAgICAgdGhpcy50cmF5VGlsZXMucHVzaCh0aGlzLmNyZWF0ZVRpbGVJdGVtKGMsIGZhbHNlKSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXRBbGxUaWxlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVUaWxlSXRlbShsZXR0ZXI6IHN0cmluZywgaXNWb3dlbDogYm9vbGVhbik6IFRpbGVJdGVtIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjIpO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3dvb2Rlbl90aWxlJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgaWYgKGlzVm93ZWwpIHtcbiAgICAgIGJnLnNldFRpbnQoMHhmZmNjZDYpO1xuICAgIH0gZWxzZSB7XG4gICAgICBiZy5zZXRUaW50KDB4ZmZmNGUwKTtcbiAgICB9XG5cbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMSwgbGV0dGVyLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzRweCcsXG4gICAgICAgIGNvbG9yOiBpc1Zvd2VsID8gJyM3YTI1M2QnIDogJyM1NzJmMWQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW2JnLCBsYWJlbF0pO1xuXG4gICAgY29uc3QgaXRlbTogVGlsZUl0ZW0gPSB7XG4gICAgICBpZDogdGhpcy5uZXh0VGlsZUlkKyssXG4gICAgICBsZXR0ZXIsXG4gICAgICBpc1Zvd2VsLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgYmcsXG4gICAgICBsYWJlbCxcbiAgICAgIGhvbWVYOiAwLFxuICAgICAgaG9tZVk6IDAsXG4gICAgICBzbG90SW5kZXg6IG51bGwsXG4gICAgICBpc0RyYWdnaW5nOiBmYWxzZSxcbiAgICAgIGRyYWdTdGFydFg6IDAsXG4gICAgICBkcmFnU3RhcnRZOiAwLFxuICAgIH07XG5cbiAgICBjb250YWluZXIuc2V0RGF0YSgndGlsZScsIGl0ZW0pO1xuICAgIGNvbnRhaW5lci5zZXRTaXplKDY0LCA2NCk7XG4gICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgZHJhZ2dhYmxlOiB0cnVlLCB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuaW5wdXQuc2V0RHJhZ2dhYmxlKGNvbnRhaW5lcik7XG5cbiAgICByZXR1cm4gaXRlbTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0QWxsVGlsZXMoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHRyYXlWb3dlbHMgPSB0aGlzLnRyYXlUaWxlc1xuICAgICAgLmZpbHRlcigodCkgPT4gdC5zbG90SW5kZXggPT09IG51bGwgJiYgdC5pc1Zvd2VsKVxuICAgICAgLnNvcnQoKGEsIGIpID0+IFNIT1JUX1ZPV0VMUy5pbmRleE9mKGEubGV0dGVyIGFzIGFueSkgLSBTSE9SVF9WT1dFTFMuaW5kZXhPZihiLmxldHRlciBhcyBhbnkpKTtcbiAgICBjb25zdCB0cmF5Q29uc29uYW50cyA9IHRoaXMudHJheVRpbGVzXG4gICAgICAuZmlsdGVyKCh0KSA9PiB0LnNsb3RJbmRleCA9PT0gbnVsbCAmJiAhdC5pc1Zvd2VsKVxuICAgICAgLnNvcnQoKGEsIGIpID0+IGEubGV0dGVyLmxvY2FsZUNvbXBhcmUoYi5sZXR0ZXIpKTtcblxuICAgIGNvbnN0IGdhcCA9IE1hdGgubWF4KDcsIEwudHJheVRpbGVTaXplICogMC4xNCk7XG5cbiAgICAvLyBQb3NpdGlvbiB2b3dlbCByb3dcbiAgICBjb25zdCB2VG90YWxXID0gdHJheVZvd2Vscy5sZW5ndGggKiBMLnRyYXlUaWxlU2l6ZSArIE1hdGgubWF4KDAsIHRyYXlWb3dlbHMubGVuZ3RoIC0gMSkgKiBnYXA7XG4gICAgY29uc3QgdlN0YXJ0WCA9IEwudyAqIDAuNSAtIHZUb3RhbFcgKiAwLjUgKyBMLnRyYXlUaWxlU2l6ZSAqIDAuNTtcbiAgICB0cmF5Vm93ZWxzLmZvckVhY2goKHRpbGUsIGkpID0+IHtcbiAgICAgIHRpbGUuaG9tZVggPSB2U3RhcnRYICsgaSAqIChMLnRyYXlUaWxlU2l6ZSArIGdhcCk7XG4gICAgICB0aWxlLmhvbWVZID0gTC52b3dlbFJvd1k7XG4gICAgICB0aGlzLnNpemVBbmRQbGFjZVRpbGUodGlsZSwgTC50cmF5VGlsZVNpemUsIHRpbGUuaG9tZVgsIHRpbGUuaG9tZVkpO1xuICAgIH0pO1xuXG4gICAgLy8gUG9zaXRpb24gY29uc29uYW50IHJvd1xuICAgIGNvbnN0IGNUb3RhbFcgPVxuICAgICAgdHJheUNvbnNvbmFudHMubGVuZ3RoICogTC50cmF5VGlsZVNpemUgKyBNYXRoLm1heCgwLCB0cmF5Q29uc29uYW50cy5sZW5ndGggLSAxKSAqIGdhcDtcbiAgICBjb25zdCBjU3RhcnRYID0gTC53ICogMC41IC0gY1RvdGFsVyAqIDAuNSArIEwudHJheVRpbGVTaXplICogMC41O1xuICAgIHRyYXlDb25zb25hbnRzLmZvckVhY2goKHRpbGUsIGkpID0+IHtcbiAgICAgIHRpbGUuaG9tZVggPSBjU3RhcnRYICsgaSAqIChMLnRyYXlUaWxlU2l6ZSArIGdhcCk7XG4gICAgICB0aWxlLmhvbWVZID0gTC5jb25zb25hbnRSb3dZO1xuICAgICAgdGhpcy5zaXplQW5kUGxhY2VUaWxlKHRpbGUsIEwudHJheVRpbGVTaXplLCB0aWxlLmhvbWVYLCB0aWxlLmhvbWVZKTtcbiAgICB9KTtcblxuICAgIC8vIFBvc2l0aW9uIHNsb3R0ZWQgdGlsZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgdGlsZSA9IHRoaXMuc2xvdFRpbGVzW2ldO1xuICAgICAgaWYgKHRpbGUgJiYgIXRpbGUuaXNEcmFnZ2luZykge1xuICAgICAgICBjb25zdCB6ID0gdGhpcy5tb2xkU2xvdFpvbmVzW2ldO1xuICAgICAgICB0aGlzLnNpemVBbmRQbGFjZVRpbGUodGlsZSwgTC5zbG90U2l6ZSAqIDAuOTQsIHoueCwgei55KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNpemVBbmRQbGFjZVRpbGUodGlsZTogVGlsZUl0ZW0sIHNpemU6IG51bWJlciwgeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aWxlLmJnLnNldERpc3BsYXlTaXplKHNpemUsIHNpemUpO1xuICAgIHRpbGUubGFiZWwuc2V0Rm9udFNpemUoYCR7TWF0aC5yb3VuZChzaXplICogMC41Nil9cHhgKTtcbiAgICB0aWxlLmNvbnRhaW5lci5zZXRTaXplKHNpemUsIHNpemUpO1xuICAgIGlmICh0aWxlLmNvbnRhaW5lci5pbnB1dCkge1xuICAgICAgdGlsZS5jb250YWluZXIuaW5wdXQuaGl0QXJlYSA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLXNpemUgLyAyLCAtc2l6ZSAvIDIsIHNpemUsIHNpemUpO1xuICAgIH1cbiAgICBpZiAoIXRpbGUuaXNEcmFnZ2luZykge1xuICAgICAgdGlsZS5jb250YWluZXIuc2V0UG9zaXRpb24oeCwgeSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cERyYWdMaXN0ZW5lcnMoKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dC5vbihcbiAgICAgICdkcmFnc3RhcnQnLFxuICAgICAgKF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgb2JqOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLm9yZGVyVHJhbnNpdGlvbmluZykgcmV0dXJuO1xuICAgICAgICBjb25zdCB0aWxlID0gb2JqLmdldERhdGEoJ3RpbGUnKSBhcyBUaWxlSXRlbSB8IHVuZGVmaW5lZDtcbiAgICAgICAgaWYgKCF0aWxlKSByZXR1cm47XG5cbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlUaWxlUGlja3VwKCk7XG4gICAgICAgIHRpbGUuaXNEcmFnZ2luZyA9IHRydWU7XG4gICAgICAgIHRpbGUuZHJhZ1N0YXJ0WCA9IHRpbGUuY29udGFpbmVyLng7XG4gICAgICAgIHRpbGUuZHJhZ1N0YXJ0WSA9IHRpbGUuY29udGFpbmVyLnk7XG4gICAgICAgIHRpbGUuY29udGFpbmVyLnNldERlcHRoKDUwKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB0aWxlLmNvbnRhaW5lcixcbiAgICAgICAgICBzY2FsZVg6IDEuMTIsXG4gICAgICAgICAgc2NhbGVZOiAxLjEyLFxuICAgICAgICAgIGR1cmF0aW9uOiA4MCxcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgKTtcblxuICAgIHRoaXMuaW5wdXQub24oXG4gICAgICAnZHJhZycsXG4gICAgICAoXG4gICAgICAgIF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcixcbiAgICAgICAgb2JqOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdCxcbiAgICAgICAgZHJhZ1g6IG51bWJlcixcbiAgICAgICAgZHJhZ1k6IG51bWJlclxuICAgICAgKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHRpbGUgPSBvYmouZ2V0RGF0YSgndGlsZScpIGFzIFRpbGVJdGVtIHwgdW5kZWZpbmVkO1xuICAgICAgICBpZiAoIXRpbGUgfHwgIXRpbGUuaXNEcmFnZ2luZykgcmV0dXJuO1xuXG4gICAgICAgIHRpbGUuY29udGFpbmVyLnNldFBvc2l0aW9uKGRyYWdYLCBkcmFnWSk7XG4gICAgICAgIGNvbnN0IG5lYXJTbG90ID0gdGhpcy5maW5kTmVhcmVzdFNsb3QoZHJhZ1gsIGRyYWdZKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLmRyYXdNb2xkU2xvdChpLCBpID09PSBuZWFyU2xvdCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICApO1xuXG4gICAgdGhpcy5pbnB1dC5vbihcbiAgICAgICdkcmFnZW5kJyxcbiAgICAgIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIG9iajogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QpID0+IHtcbiAgICAgICAgY29uc3QgdGlsZSA9IG9iai5nZXREYXRhKCd0aWxlJykgYXMgVGlsZUl0ZW0gfCB1bmRlZmluZWQ7XG4gICAgICAgIGlmICghdGlsZSB8fCAhdGlsZS5pc0RyYWdnaW5nKSByZXR1cm47XG4gICAgICAgIHRpbGUuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgICB0aWxlLmNvbnRhaW5lci5zZXREZXB0aCgyMik7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogdGlsZS5jb250YWluZXIsXG4gICAgICAgICAgc2NhbGVYOiAxLFxuICAgICAgICAgIHNjYWxlWTogMSxcbiAgICAgICAgICBkdXJhdGlvbjogOTAsXG4gICAgICAgIH0pO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykgdGhpcy5kcmF3TW9sZFNsb3QoaSwgZmFsc2UpO1xuXG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMub3JkZXJUcmFuc2l0aW9uaW5nKSB7XG4gICAgICAgICAgdGhpcy5sYXlvdXRBbGxUaWxlcygpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IG1vdmVkRGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oXG4gICAgICAgICAgdGlsZS5kcmFnU3RhcnRYLFxuICAgICAgICAgIHRpbGUuZHJhZ1N0YXJ0WSxcbiAgICAgICAgICB0aWxlLmNvbnRhaW5lci54LFxuICAgICAgICAgIHRpbGUuY29udGFpbmVyLnlcbiAgICAgICAgKTtcblxuICAgICAgICAvLyBUcmVhdCB0aW55IG1vdmVtZW50IGFzIGEgZnJpZW5kbHkgY2xpY2svdGFwIVxuICAgICAgICBpZiAobW92ZWREaXN0IDwgMTIpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZVRpbGVUYXAodGlsZSk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgZHJvcFNsb3QgPSB0aGlzLmZpbmROZWFyZXN0U2xvdCh0aWxlLmNvbnRhaW5lci54LCB0aWxlLmNvbnRhaW5lci55KTtcbiAgICAgICAgaWYgKGRyb3BTbG90ICE9PSBudWxsKSB7XG4gICAgICAgICAgdGhpcy5wbGFjZVRpbGVJblNsb3QodGlsZSwgZHJvcFNsb3QpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFJldHVybmVkIHRvIHRyYXlcbiAgICAgICAgICBpZiAodGlsZS5zbG90SW5kZXggIT09IG51bGwpIHtcbiAgICAgICAgICAgIHRoaXMuc2xvdFRpbGVzW3RpbGUuc2xvdEluZGV4XSA9IG51bGw7XG4gICAgICAgICAgICB0aWxlLnNsb3RJbmRleCA9IG51bGw7XG4gICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlGbG91clB1ZmYoKTtcbiAgICAgICAgICAgIHRoaXMubGF5b3V0QWxsVGlsZXMoKTtcbiAgICAgICAgICAgIHRoaXMuZXZhbHVhdGVNb2xkKCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICAgIHRhcmdldHM6IHRpbGUuY29udGFpbmVyLFxuICAgICAgICAgICAgICB4OiB0aWxlLmhvbWVYLFxuICAgICAgICAgICAgICB5OiB0aWxlLmhvbWVZLFxuICAgICAgICAgICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwS2V5Ym9hcmRMaXN0ZW5lcnMoKTogdm9pZCB7XG4gICAgdGhpcy5rZXlIYW5kbGVyID0gKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgaWYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykge1xuICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zdGFydEZyb21FeHRlcm5hbCgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMub3JkZXJUcmFuc2l0aW9uaW5nKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IGsgPSBldi5rZXkudG9Mb3dlckNhc2UoKTtcbiAgICAgIGlmIChrID09PSAnYmFja3NwYWNlJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICBmb3IgKGxldCBpID0gMjsgaSA+PSAwOyBpLS0pIHtcbiAgICAgICAgICBpZiAodGhpcy5zbG90VGlsZXNbaV0pIHtcbiAgICAgICAgICAgIHRoaXMucmVtb3ZlVGlsZUZyb21TbG90KGkpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChrID09PSAnZXNjYXBlJykge1xuICAgICAgICB0aGlzLmNsZWFyQWxsU2xvdHModHJ1ZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICgvXlthLXpdJC8udGVzdChrKSkge1xuICAgICAgICBjb25zdCBtYXRjaCA9IHRoaXMudHJheVRpbGVzLmZpbmQoKHQpID0+IHQuc2xvdEluZGV4ID09PSBudWxsICYmIHQubGV0dGVyID09PSBrKTtcbiAgICAgICAgaWYgKG1hdGNoKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMuaGFuZGxlVGlsZVRhcChtYXRjaCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5rZXlIYW5kbGVyKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZE5lYXJlc3RTbG90KHg6IG51bWJlciwgeTogbnVtYmVyKTogbnVtYmVyIHwgbnVsbCB7XG4gICAgY29uc3QgbWF4RGlzdCA9IHRoaXMubGF5b3V0LnNsb3RTaXplICogMC45MjtcbiAgICBsZXQgYmVzdElkeDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REID0gbWF4RGlzdDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgeiA9IHRoaXMubW9sZFNsb3Rab25lc1tpXTtcbiAgICAgIGNvbnN0IGQgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHgsIHksIHoueCwgei55KTtcbiAgICAgIGlmIChkIDwgYmVzdEQpIHtcbiAgICAgICAgYmVzdEQgPSBkO1xuICAgICAgICBiZXN0SWR4ID0gaTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3RJZHg7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVRpbGVUYXAodGlsZTogVGlsZUl0ZW0pOiB2b2lkIHtcbiAgICBpZiAodGlsZS5zbG90SW5kZXggIT09IG51bGwpIHtcbiAgICAgIC8vIFRhcHBpbmcgYSBzbG90dGVkIHRpbGUgcmV0dXJucyBpdCB0byB0aGUgdHJheVxuICAgICAgdGhpcy5yZW1vdmVUaWxlRnJvbVNsb3QodGlsZS5zbG90SW5kZXgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFNtYXJ0IHBsYWNlbWVudCBmb3IgS1x1MjAxM0cxIGxlYXJuZXJzOlxuICAgIC8vIFZvd2VscyBnbyBzdHJhaWdodCB0byBtaWRkbGUgc2xvdCAoMSk7IGNvbnNvbmFudHMgZmlsbCBzbG90IDAgdGhlbiBzbG90IDIgKG9yIHN3YXAgc2xvdCAwLzIpXG4gICAgaWYgKHRpbGUuaXNWb3dlbCkge1xuICAgICAgdGhpcy5wbGFjZVRpbGVJblNsb3QodGlsZSwgMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICghdGhpcy5zbG90VGlsZXNbMF0pIHtcbiAgICAgICAgdGhpcy5wbGFjZVRpbGVJblNsb3QodGlsZSwgMCk7XG4gICAgICB9IGVsc2UgaWYgKCF0aGlzLnNsb3RUaWxlc1syXSkge1xuICAgICAgICB0aGlzLnBsYWNlVGlsZUluU2xvdCh0aWxlLCAyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEJvdGggY29uc29uYW50IHNsb3RzIGZ1bGw6IHN3YXAgd2hpY2hldmVyIHNsb3QgZG9lcyBOT1QgbWF0Y2ggdGhlIGN1cnJlbnQgb3JkZXIsIG9yIHNsb3QgMFxuICAgICAgICBjb25zdCBzd2FwSWR4ID1cbiAgICAgICAgICB0aGlzLnNsb3RUaWxlc1swXT8ubGV0dGVyICE9PSB0aGlzLmN1cnJlbnRPcmRlci5vbnNldFxuICAgICAgICAgICAgPyAwXG4gICAgICAgICAgICA6IHRoaXMuc2xvdFRpbGVzWzJdPy5sZXR0ZXIgIT09IHRoaXMuY3VycmVudE9yZGVyLmNvZGFcbiAgICAgICAgICAgICAgPyAyXG4gICAgICAgICAgICAgIDogMDtcbiAgICAgICAgdGhpcy5wbGFjZVRpbGVJblNsb3QodGlsZSwgc3dhcElkeCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW1vdmVUaWxlRnJvbVNsb3Qoc2xvdElkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLnNsb3RUaWxlc1tzbG90SWR4XTtcbiAgICBpZiAoIWV4aXN0aW5nKSByZXR1cm47XG4gICAgdGhpcy5zbG90VGlsZXNbc2xvdElkeF0gPSBudWxsO1xuICAgIGV4aXN0aW5nLnNsb3RJbmRleCA9IG51bGw7XG4gICAgdGhpcy5hdWRpby5wbGF5VGlsZVBpY2t1cCgpO1xuICAgIHRoaXMubGF5b3V0QWxsVGlsZXMoKTtcbiAgICB0aGlzLmV2YWx1YXRlTW9sZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGFjZVRpbGVJblNsb3QodGlsZTogVGlsZUl0ZW0sIHRhcmdldFNsb3Q6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHByZXZTbG90ID0gdGlsZS5zbG90SW5kZXg7XG4gICAgY29uc3Qgb2NjdXBhbnQgPSB0aGlzLnNsb3RUaWxlc1t0YXJnZXRTbG90XTtcblxuICAgIC8vIElmIG1vdmluZyBmcm9tIG9uZSBzbG90IHRvIGFub3RoZXIsIHN3YXAgY2xlYW5seVxuICAgIGlmIChwcmV2U2xvdCAhPT0gbnVsbCAmJiBwcmV2U2xvdCAhPT0gdGFyZ2V0U2xvdCkge1xuICAgICAgdGhpcy5zbG90VGlsZXNbcHJldlNsb3RdID0gb2NjdXBhbnQ7XG4gICAgICBpZiAob2NjdXBhbnQpIG9jY3VwYW50LnNsb3RJbmRleCA9IHByZXZTbG90O1xuICAgIH0gZWxzZSBpZiAob2NjdXBhbnQgJiYgb2NjdXBhbnQgIT09IHRpbGUpIHtcbiAgICAgIC8vIEJ1bXAgcHJldmlvdXMgb2NjdXBhbnQgYmFjayB0byB0cmF5XG4gICAgICBvY2N1cGFudC5zbG90SW5kZXggPSBudWxsO1xuICAgIH1cblxuICAgIHRoaXMuc2xvdFRpbGVzW3RhcmdldFNsb3RdID0gdGlsZTtcbiAgICB0aWxlLnNsb3RJbmRleCA9IHRhcmdldFNsb3Q7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlUaWxlU25hcCh0YXJnZXRTbG90KTtcbiAgICBjb25zdCB6ID0gdGhpcy5tb2xkU2xvdFpvbmVzW3RhcmdldFNsb3RdO1xuICAgIHRoaXMuc3Bhd25GbG91clB1ZmYoei54LCB6LnksIDYpO1xuICAgIHRoaXMubGF5b3V0QWxsVGlsZXMoKTtcblxuICAgIC8vIEJvdW5jeSBwb3Agb24gdGhlIG5ld2x5IHNuYXBwZWQgdGlsZVxuICAgIHRpbGUuY29udGFpbmVyLnNldFNjYWxlKDEuMTgsIDAuODYpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aWxlLmNvbnRhaW5lcixcbiAgICAgIHNjYWxlWDogMSxcbiAgICAgIHNjYWxlWTogMSxcbiAgICAgIGR1cmF0aW9uOiAyMTAsXG4gICAgICBlYXNlOiAnRWxhc3RpYy5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIHRoaXMuZXZhbHVhdGVNb2xkKCk7XG4gIH1cblxuICBwdWJsaWMgY2xlYXJBbGxTbG90cyh3aXRoQXVkaW8gPSB0cnVlKTogdm9pZCB7XG4gICAgbGV0IGhhZEFueSA9IGZhbHNlO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5zbG90VGlsZXNbaV0pIHtcbiAgICAgICAgdGhpcy5zbG90VGlsZXNbaV0hLnNsb3RJbmRleCA9IG51bGw7XG4gICAgICAgIHRoaXMuc2xvdFRpbGVzW2ldID0gbnVsbDtcbiAgICAgICAgaGFkQW55ID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGhhZEFueSAmJiB3aXRoQXVkaW8pIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUZsb3VyUHVmZigpO1xuICAgICAgdGhpcy5zcGF3bkZsb3VyUHVmZih0aGlzLmxheW91dC5zaGVldFgsIHRoaXMubGF5b3V0Lm1vbGRZLCAxMCk7XG4gICAgfVxuICAgIHRoaXMubGF5b3V0QWxsVGlsZXMoKTtcbiAgICB0aGlzLmV2YWx1YXRlTW9sZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBldmFsdWF0ZU1vbGQoKTogdm9pZCB7XG4gICAgY29uc3QgczAgPSB0aGlzLnNsb3RUaWxlc1swXT8ubGV0dGVyID8/IG51bGw7XG4gICAgY29uc3QgczEgPSB0aGlzLnNsb3RUaWxlc1sxXT8ubGV0dGVyID8/IG51bGw7XG4gICAgY29uc3QgczIgPSB0aGlzLnNsb3RUaWxlc1syXT8ubGV0dGVyID8/IG51bGw7XG5cbiAgICBpZiAoIXMwIHx8ICFzMSB8fCAhczIpIHtcbiAgICAgIHRoaXMubGFzdEJha2VkV29yZCA9IG51bGw7XG4gICAgICB0aGlzLmxhc3RCYWtlZFZhbGlkID0gZmFsc2U7XG4gICAgICB0aGlzLmJha2VkQ29va2llLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5iYWtlZEdsb3cuc2V0QWxwaGEoMCk7XG4gICAgICB0aGlzLmJha2VkV29yZFJpYmJvbi5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuZW1wdHlQcm9tcHRUZXh0LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgd29yZCA9IGAke3MwfSR7czF9JHtzMn1gO1xuICAgIGNvbnN0IGVudHJ5ID0gbG9va3VwQ3ZjV29yZCh3b3JkKTtcbiAgICB0aGlzLmxhc3RCYWtlZFdvcmQgPSB3b3JkO1xuICAgIHRoaXMuZW1wdHlQcm9tcHRUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgaWYgKCFlbnRyeSkge1xuICAgICAgLy8gSW52YWxpZCAzLWxldHRlciBjb21ibzogaGFybWxlc3MgZ2VudGxlIHdvYmJsZSAmIGZsb3VyIHB1ZmZcbiAgICAgIHRoaXMubGFzdEJha2VkVmFsaWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuYmFrZWRDb29raWUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmJha2VkR2xvdy5zZXRBbHBoYSgwKTtcbiAgICAgIHRoaXMuYmFrZWRXb3JkVGV4dC5zZXRUZXh0KGAke3MwfSBcdTAwQjcgJHtzMX0gXHUwMEI3ICR7czJ9ICBcdTIwMTQgIHRyeSBhbm90aGVyIWApO1xuICAgICAgdGhpcy5yZWRyYXdXb3JkUmliYm9uKCk7XG4gICAgICB0aGlzLmJha2VkV29yZFJpYmJvbi5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5SW52YWxpZEZpenpsZSgpO1xuICAgICAgdGhpcy5wdWxzZUNoZWZDYXQoJ3RoaW5raW5nJywgOTAwKTtcblxuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgICAgY29uc3QgdCA9IHRoaXMuc2xvdFRpbGVzW2ldO1xuICAgICAgICBpZiAoIXQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBiYXNlWCA9IHRoaXMubW9sZFNsb3Rab25lc1tpXS54O1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHQuY29udGFpbmVyLFxuICAgICAgICAgIHg6IGJhc2VYICsgNixcbiAgICAgICAgICBkdXJhdGlvbjogNTUsXG4gICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICByZXBlYXQ6IDIsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gdC5jb250YWluZXIuc2V0WChiYXNlWCksXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgdGhpcy5zcGF3bkZsb3VyUHVmZih0aGlzLmxheW91dC5zaGVldFgsIHRoaXMubGF5b3V0LmNvb2tpZVksIDcpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFJFQUwgQ1ZDIFdPUkQhIExpdmUtYmFrZSB0aGUgaWxsdXN0cmF0ZWQgdHJlYXQhXG4gICAgdGhpcy5sYXN0QmFrZWRWYWxpZCA9IHRydWU7XG4gICAgY29uc3QgdGV4S2V5ID0gZ2V0Q29va2llVGV4dHVyZUtleShlbnRyeS53b3JkKTtcbiAgICB0aGlzLmJha2VkQ29va2llXG4gICAgICAuc2V0VGV4dHVyZSh0ZXhLZXkpXG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMubGF5b3V0LnNoZWV0WCwgdGhpcy5sYXlvdXQuY29va2llWSlcbiAgICAgIC5zZXRBbHBoYSgxKTtcblxuICAgIC8vIFBvcCBhbmltYXRpb24gKHNxdWFzaCAmIHN0cmV0Y2gpXG4gICAgY29uc3QgdGFyZ2V0U2NhbGVYID0gdGhpcy5sYXlvdXQuY29va2llU2l6ZSAvIDI1NjtcbiAgICBjb25zdCB0YXJnZXRTY2FsZVkgPSB0aGlzLmxheW91dC5jb29raWVTaXplIC8gMjU2O1xuICAgIHRoaXMuYmFrZWRDb29raWUuc2V0U2NhbGUodGFyZ2V0U2NhbGVYICogMC4zNSwgdGFyZ2V0U2NhbGVZICogMC4zNSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuYmFrZWRDb29raWUsXG4gICAgICBzY2FsZVg6IHRhcmdldFNjYWxlWCxcbiAgICAgIHNjYWxlWTogdGFyZ2V0U2NhbGVZLFxuICAgICAgZHVyYXRpb246IDMyMCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgLy8gU2VxdWVudGlhbCBwaG9uaWNzIGJvdW5jZSBhY3Jvc3MgdGhlIDMgdGlsZXMgKG9uc2V0IC0+IHZvd2VsIC0+IGNvZGEpXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLnNsb3RUaWxlc1tpXTtcbiAgICAgIGlmICghdCkgY29udGludWU7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0LmNvbnRhaW5lcixcbiAgICAgICAgeTogdGhpcy5tb2xkU2xvdFpvbmVzW2ldLnkgLSAxMCxcbiAgICAgICAgZHVyYXRpb246IDEyMCxcbiAgICAgICAgZGVsYXk6IGkgKiA2NSxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBXb3JkIHJpYmJvblxuICAgIHRoaXMuYmFrZWRXb3JkVGV4dC5zZXRUZXh0KGAke3MwfSBcdTAwQjcgJHtzMX0gXHUwMEI3ICR7czJ9ICA9ICAke2VudHJ5LndvcmR9IWApO1xuICAgIHRoaXMucmVkcmF3V29yZFJpYmJvbigpO1xuICAgIHRoaXMuYmFrZWRXb3JkUmliYm9uLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICAvLyBGbG91ciBwdWZmcyArIGRhbmNpbmcgc3RhciBzcGFya2xlc1xuICAgIHRoaXMuc3Bhd25GbG91clB1ZmYodGhpcy5sYXlvdXQuc2hlZXRYLCB0aGlzLmxheW91dC5jb29raWVZLCAxMik7XG4gICAgdGhpcy5zcGF3blN0YXJTcGFya2xlcyh0aGlzLmxheW91dC5zaGVldFgsIHRoaXMubGF5b3V0LmNvb2tpZVksIDEwKTtcblxuICAgIC8vIENoZWNrIGlmIGl0IG1hdGNoZXMgdGhlIGN1cnJlbnQgUGljdHVyZSBPcmRlciFcbiAgICBpZiAoZW50cnkud29yZCA9PT0gdGhpcy5jdXJyZW50T3JkZXIud29yZCkge1xuICAgICAgdGhpcy5jb21wbGV0ZUN1cnJlbnRPcmRlcihlbnRyeSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFZhbGlkIGRpc2NvdmVyeSB3b3JkISBSZXdhcmQgd2l0aCBjaGVlcmZ1bCBjaGltZSAmIHNtYWxsIGJvbnVzIHBvaW50c1xuICAgICAgdGhpcy5hdWRpby5wbGF5VmFsaWRXb3JkKCk7XG4gICAgICB0aGlzLnNjb3JlICs9IDEwO1xuICAgICAgdGhpcy51cGRhdGVIdWRUZXh0cygpO1xuICAgICAgdGhpcy5iYWtlZEdsb3cuc2V0QWxwaGEoMC40NSk7XG4gICAgICB0aGlzLnB1bHNlQ2hlZkNhdCgnaGFwcHknLCA2NTApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVDdXJyZW50T3JkZXIoZW50cnk6IEN2Y1dvcmRFbnRyeSk6IHZvaWQge1xuICAgIHRoaXMub3JkZXJUcmFuc2l0aW9uaW5nID0gdHJ1ZTtcbiAgICB0aGlzLm9yZGVyc0NvbXBsZXRlZCArPSAxO1xuICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgaWYgKHRoaXMuc3RyZWFrID4gdGhpcy5iZXN0U3RyZWFrKSB0aGlzLmJlc3RTdHJlYWsgPSB0aGlzLnN0cmVhaztcblxuICAgIGNvbnN0IHdhc0dvbGRlbiA9IHRoaXMuZ29sZGVuQm9udXNBY3RpdmU7XG4gICAgY29uc3QgcHRzID0gd2FzR29sZGVuID8gMjAwIDogMTAwICsgTWF0aC5taW4odGhpcy5zdHJlYWsgKiAxNSwgNzUpO1xuICAgIHRoaXMuc2NvcmUgKz0gcHRzO1xuXG4gICAgaWYgKHdhc0dvbGRlbikge1xuICAgICAgdGhpcy5nb2xkZW5UcmVhdHNCYWtlZCArPSAxO1xuICAgICAgdGhpcy5hdWRpby5wbGF5R29sZGVuRmFuZmFyZSgpO1xuICAgICAgdGhpcy5zcGF3blN0YXJTcGFya2xlcyh0aGlzLmxheW91dC5zaGVldFgsIHRoaXMubGF5b3V0LmNvb2tpZVksIDIyKTtcbiAgICAgIHRoaXMuZW5kR29sZGVuQm9udXMoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5T3JkZXJDb21wbGV0ZSgpO1xuICAgICAgdGhpcy5zcGF3blN0YXJTcGFya2xlcyh0aGlzLmxheW91dC5zaGVldFgsIHRoaXMubGF5b3V0LmNvb2tpZVksIDE2KTtcbiAgICB9XG5cbiAgICB0aGlzLnB1bHNlQ2hlZkNhdCgnaGFwcHknLCAxMzAwKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZFRleHRzKCk7XG5cbiAgICAvLyBQZXJzaXN0IHByb2dyZXNzXG4gICAgdm9pZCBzYXZlU3RhdGU8UGVyc2lzdGVkU3RhdHM+KFNUT1JBR0VfS0VZLCB7XG4gICAgICBiZXN0U2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICB0b3RhbEJha2VkOiB0aGlzLm9yZGVyc0NvbXBsZXRlZCxcbiAgICB9KTtcblxuICAgIC8vIFdhcm0gZ29sZGVuIGdsb3cgYXJvdW5kIHRoZSBmaW5pc2hlZCB0cmVhdFxuICAgIHRoaXMuYmFrZWRHbG93LnNldEFscGhhKDAuOTUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmJha2VkR2xvdyxcbiAgICAgIGFuZ2xlOiA5MCxcbiAgICAgIGR1cmF0aW9uOiA3MDAsXG4gICAgICBlYXNlOiAnU2luZS5lYXNlSW5PdXQnLFxuICAgIH0pO1xuXG4gICAgLy8gRmxvYXRpbmcgK3Njb3JlIGNhbGxvdXRcbiAgICBjb25zdCBib251c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIHRoaXMubGF5b3V0LnNoZWV0WCxcbiAgICAgICAgdGhpcy5sYXlvdXQuY29va2llWSAtIHRoaXMubGF5b3V0LmNvb2tpZVNpemUgKiAwLjQ1LFxuICAgICAgICB3YXNHb2xkZW4gPyBgXHUyNjA1IEdPTERFTiArJHtwdHN9ISBcdTI2MDVgIDogYCske3B0c30gU3dlZXQhYCxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IHRoaXMubGF5b3V0LmNvbXBhY3QgPyAnMjJweCcgOiAnMjhweCcsXG4gICAgICAgICAgY29sb3I6IHdhc0dvbGRlbiA/ICcjZDQ3YzA4JyA6ICcjM2E4YTZmJyxcbiAgICAgICAgICBzdHJva2U6ICcjZmZmYWYwJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDQ1KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBib251c1RleHQsXG4gICAgICB5OiBib251c1RleHQueSAtIDQ0LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogOTUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gYm9udXNUZXh0LmRlc3Ryb3koKSxcbiAgICB9KTtcblxuICAgIC8vIEFmdGVyIGEgam95ZnVsIGJlYXQsIHNsaWRlIHRoZSBmaW5pc2hlZCB0cmVhdCBzbW9vdGhseSBpbnRvIHRoZSBCYWtlcnkgQm94IVxuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg2MjAsICgpID0+IHtcbiAgICAgIGNvbnN0IGZseWluZyA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh0aGlzLmxheW91dC5zaGVldFgsIHRoaXMubGF5b3V0LmNvb2tpZVksIGdldENvb2tpZVRleHR1cmVLZXkoZW50cnkud29yZCkpXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZSh0aGlzLmxheW91dC5jb29raWVTaXplLCB0aGlzLmxheW91dC5jb29raWVTaXplKVxuICAgICAgICAuc2V0RGVwdGgoNDApO1xuXG4gICAgICB0aGlzLmJha2VkQ29va2llLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5iYWtlZEdsb3cuc2V0QWxwaGEoMCk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGZseWluZyxcbiAgICAgICAgeDogdGhpcy5sYXlvdXQucmlnaHRYLFxuICAgICAgICB5OiB0aGlzLmxheW91dC5ib3hZIC0gMTQsXG4gICAgICAgIHNjYWxlWDogMC4yMixcbiAgICAgICAgc2NhbGVZOiAwLjIyLFxuICAgICAgICBhbmdsZTogMTgsXG4gICAgICAgIGR1cmF0aW9uOiA0NjAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW5PdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgZmx5aW5nLmRlc3Ryb3koKTtcbiAgICAgICAgICB0aGlzLnNwYXduU3RhclNwYXJrbGVzKHRoaXMubGF5b3V0LnJpZ2h0WCwgdGhpcy5sYXlvdXQuYm94WSAtIDEyLCAxMCk7XG4gICAgICAgICAgLy8gQm91bmNlIHRoZSBiYWtlcnkgYm94IVxuICAgICAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IHRoaXMuYmFrZXJ5Qm94LnNjYWxlWDtcbiAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgdGFyZ2V0czogdGhpcy5iYWtlcnlCb3gsXG4gICAgICAgICAgICBzY2FsZVg6IGJhc2VTY2FsZSAqIDEuMTIsXG4gICAgICAgICAgICBzY2FsZVk6IGJhc2VTY2FsZSAqIDAuOSxcbiAgICAgICAgICAgIGR1cmF0aW9uOiAxMjAsXG4gICAgICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgdGhpcy5ib3hDb3VudFRleHQuc2V0VGV4dChgJHt0aGlzLm9yZGVyc0NvbXBsZXRlZH1gKTtcbiAgICAgICAgICB0aGlzLmFkdmFuY2VUb05leHRPcmRlcih3YXNHb2xkZW4pO1xuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUb05leHRPcmRlcihqdXN0RmluaXNoZWRHb2xkZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBwcmV2V29yZCA9IHRoaXMuY3VycmVudE9yZGVyLndvcmQ7XG4gICAgdGhpcy5jdXJyZW50T3JkZXIgPSBwaWNrTmV4dE9yZGVyKHByZXZXb3JkLCB0aGlzLm9yZGVySGlzdG9yeSk7XG4gICAgdGhpcy5vcmRlckhpc3RvcnkucHVzaCh0aGlzLmN1cnJlbnRPcmRlci53b3JkKTtcbiAgICB0aGlzLmhpbnRMZXZlbCA9IDA7XG5cbiAgICAvLyBUcmlnZ2VyIEdvbGRlbiBDb29raWUgQm9udXMgUm91bmQgZXZlcnkgU1RSRUFLX0ZPUl9HT0xERU4gb3JkZXJzIVxuICAgIGlmICghanVzdEZpbmlzaGVkR29sZGVuICYmIHRoaXMuc3RyZWFrID4gMCAmJiB0aGlzLnN0cmVhayAlIFNUUkVBS19GT1JfR09MREVOID09PSAwKSB7XG4gICAgICB0aGlzLnN0YXJ0R29sZGVuQm9udXMoKTtcbiAgICB9XG5cbiAgICAvLyBLZWVwIHRoZSBwcmV2aW91cyB0aWxlcyBpbiB0aGUgbW9sZCB3aGVuIHRoZSBuZXh0IG9yZGVyIGlzIGEgMS1sZXR0ZXIgc3dhcFxuICAgIC8vIHNvIHRoZSBwbGF5ZXIgY2FuIGxpdGVyYWxseSBzd2FwIE9ORSB3b29kZW4gdGlsZSB0byB0cmFuc2Zvcm0gdGhlIHRyZWF0IVxuICAgIGNvbnN0IGlzT25lTGV0dGVyU3dhcCA9XG4gICAgICAocHJldldvcmRbMF0gPT09IHRoaXMuY3VycmVudE9yZGVyLndvcmRbMF0gPyAxIDogMCkgK1xuICAgICAgICAocHJldldvcmRbMV0gPT09IHRoaXMuY3VycmVudE9yZGVyLndvcmRbMV0gPyAxIDogMCkgK1xuICAgICAgICAocHJldldvcmRbMl0gPT09IHRoaXMuY3VycmVudE9yZGVyLndvcmRbMl0gPyAxIDogMCkgPT09XG4gICAgICAyO1xuXG4gICAgdGhpcy5yZWJ1aWxkVGlsZVRyYXkoIWlzT25lTGV0dGVyU3dhcCk7XG4gICAgdGhpcy5yZWZyZXNoT3JkZXJDYXJkKCk7XG4gICAgdGhpcy5vcmRlclRyYW5zaXRpb25pbmcgPSBmYWxzZTtcblxuICAgIC8vIFBvcCBpbiB0aGUgbmV3IE9yZGVyIENhcmRcbiAgICB0aGlzLm9yZGVyQ2FyZC5zZXRTY2FsZSgwLjg0KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5vcmRlckNhcmQsXG4gICAgICBzY2FsZVg6IDEsXG4gICAgICBzY2FsZVk6IDEsXG4gICAgICBkdXJhdGlvbjogMjYwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICBpZiAoaXNPbmVMZXR0ZXJTd2FwKSB7XG4gICAgICAvLyBLZWVwIHRoZSBwcmV2aW91cyBiYWtlZCB0cmVhdCB2aXNpYmxlIHVudGlsIHRoZXkgc3dhcCBhIGxldHRlciFcbiAgICAgIGNvbnN0IHByZXZLZXkgPSBnZXRDb29raWVUZXh0dXJlS2V5KHByZXZXb3JkKTtcbiAgICAgIHRoaXMuYmFrZWRDb29raWVcbiAgICAgICAgLnNldFRleHR1cmUocHJldktleSlcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgICAgLnNldERpc3BsYXlTaXplKHRoaXMubGF5b3V0LmNvb2tpZVNpemUsIHRoaXMubGF5b3V0LmNvb2tpZVNpemUpO1xuICAgICAgdGhpcy5iYWtlZFdvcmRUZXh0LnNldFRleHQoYFN3YXAgMSB0aWxlIGZyb20gXCIke3ByZXZXb3JkfVwiIWApO1xuICAgICAgdGhpcy5yZWRyYXdXb3JkUmliYm9uKCk7XG4gICAgICB0aGlzLmJha2VkV29yZFJpYmJvbi5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgdGhpcy5lbXB0eVByb21wdFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZXZhbHVhdGVNb2xkKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydEdvbGRlbkJvbnVzKCk6IHZvaWQge1xuICAgIHRoaXMuZ29sZGVuQm9udXNBY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMuZ29sZGVuVGltZXIgPSBHT0xERU5fRFVSQVRJT05fU0VDO1xuICAgIHRoaXMuZ29sZGVuQmFubmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5nb2xkZW5UaW50T3ZlcmxheS5zZXRBbHBoYSgwLjE0KTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlHb2xkZW5GYW5mYXJlKCk7XG4gICAgdGhpcy5zcGF3blN0YXJTcGFya2xlcyh0aGlzLmxheW91dC53ICogMC41LCB0aGlzLmxheW91dC5zdGFnZVRvcCArIDQwLCAyMCk7XG4gICAgdGhpcy51cGRhdGVIdWRUZXh0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbmRHb2xkZW5Cb251cygpOiB2b2lkIHtcbiAgICB0aGlzLmdvbGRlbkJvbnVzQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5nb2xkZW5UaW1lciA9IDA7XG4gICAgdGhpcy5nb2xkZW5CYW5uZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5nb2xkZW5UaW50T3ZlcmxheS5zZXRBbHBoYSgwKTtcbiAgICB0aGlzLnJlZHJhd09yZGVyQ2FyZEZyYW1lKCk7XG4gICAgdGhpcy5yZWRyYXdHb2xkZW5CYXIoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZFRleHRzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hPcmRlckNhcmQoKTogdm9pZCB7XG4gICAgdGhpcy5vcmRlckNvb2tpZUltZy5zZXRUZXh0dXJlKGdldENvb2tpZVRleHR1cmVLZXkodGhpcy5jdXJyZW50T3JkZXIud29yZCkpO1xuICAgIHRoaXMub3JkZXJIZWFkZXJUZXh0LnNldFRleHQodGhpcy5nb2xkZW5Cb251c0FjdGl2ZSA/ICdcdTI2MDUgR09MREVOIFx1MjYwNScgOiAnT1JERVInKTtcbiAgICB0aGlzLm9yZGVySGVhZGVyVGV4dC5zZXRDb2xvcih0aGlzLmdvbGRlbkJvbnVzQWN0aXZlID8gJyNiNTZjMGEnIDogJyM2YjM5MjgnKTtcbiAgICB0aGlzLnJlZHJhd09yZGVyQ2FyZEZyYW1lKCk7XG4gICAgdGhpcy51cGRhdGVPcmRlckhpbnREaXNwbGF5KCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckhpbnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5vcmRlclRyYW5zaXRpb25pbmcpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5VWlDbGljaygpO1xuICAgIHRoaXMuaGludExldmVsID0gTWF0aC5taW4oMywgdGhpcy5oaW50TGV2ZWwgKyAxKTtcbiAgICB0aGlzLnVwZGF0ZU9yZGVySGludERpc3BsYXkoKTtcbiAgICB0aGlzLnB1bHNlQ2hlZkNhdCgndGhpbmtpbmcnLCA2MDApO1xuICAgIHRoaXMuc3Bhd25TdGFyU3BhcmtsZXModGhpcy5sYXlvdXQub3JkZXJYLCB0aGlzLmxheW91dC5vcmRlclkgKyB0aGlzLmxheW91dC5vcmRlckggKiAwLjMsIDYpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVPcmRlckhpbnREaXNwbGF5KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLmN1cnJlbnRPcmRlci53b3JkO1xuICAgIC8vIFJldmVhbCBtaWRkbGUgc2hvcnQgdm93ZWwgZmlyc3QgKHBlZGFnb2dpY2FsIEtcdTIwMTNHMSBzY2FmZm9sZCEpLCB0aGVuIG9uc2V0LCB0aGVuIGZ1bGwgd29yZFxuICAgIGNvbnN0IGMwID0gdGhpcy5oaW50TGV2ZWwgPj0gMiA/IHdbMF0gOiAnXyc7XG4gICAgY29uc3QgYzEgPSB0aGlzLmhpbnRMZXZlbCA+PSAxID8gd1sxXSA6ICdfJztcbiAgICBjb25zdCBjMiA9IHRoaXMuaGludExldmVsID49IDMgPyB3WzJdIDogJ18nO1xuICAgIHRoaXMub3JkZXJIaW50VGV4dC5zZXRUZXh0KGAke2MwfSAgJHtjMX0gICR7YzJ9YCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUh1ZFRleHRzKCk6IHZvaWQge1xuICAgIHRoaXMub3JkZXJzSHVkVGV4dC5zZXRUZXh0KGBPcmRlcnM6ICR7dGhpcy5vcmRlcnNDb21wbGV0ZWR9YCk7XG4gICAgaWYgKHRoaXMuZ29sZGVuQm9udXNBY3RpdmUpIHtcbiAgICAgIHRoaXMuc3RyZWFrSHVkVGV4dC5zZXRUZXh0KGBcdTI2MDUgQm9udXMgJHtNYXRoLmNlaWwodGhpcy5nb2xkZW5UaW1lcil9c2ApO1xuICAgICAgdGhpcy5zdHJlYWtIdWRUZXh0LnNldENvbG9yKCcjYzk3YTBjJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IG1vZCA9IHRoaXMuc3RyZWFrICUgU1RSRUFLX0ZPUl9HT0xERU47XG4gICAgICB0aGlzLnN0cmVha0h1ZFRleHQuc2V0VGV4dChgU3RyZWFrOiAke21vZH0vJHtTVFJFQUtfRk9SX0dPTERFTn1gKTtcbiAgICAgIHRoaXMuc3RyZWFrSHVkVGV4dC5zZXRDb2xvcignI2M0NmEyMicpO1xuICAgIH1cbiAgICB0aGlzLnNjb3JlSHVkVGV4dC5zZXRUZXh0KGBTY29yZTogJHt0aGlzLnNjb3JlfWApO1xuICB9XG5cbiAgcHJpdmF0ZSBwdWxzZUNoZWZDYXQobW9vZDogJ2lkbGUnIHwgJ2hhcHB5JyB8ICd0aGlua2luZycsIGR1cmF0aW9uTXM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2F0TW9vZCA9IG1vb2Q7XG4gICAgY29uc3QgZnJhbWUgPSBtb29kID09PSAnaGFwcHknID8gMSA6IG1vb2QgPT09ICd0aGlua2luZycgPyAyIDogMDtcbiAgICB0aGlzLmNoZWZDYXQuc2V0RnJhbWUoZnJhbWUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmNoZWZDYXQsXG4gICAgICB5OiB0aGlzLmxheW91dC5jYXRZIC0gOCxcbiAgICAgIGR1cmF0aW9uOiAxNDAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgfSk7XG4gICAgaWYgKG1vb2QgIT09ICdpZGxlJykge1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKGR1cmF0aW9uTXMsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuY2F0TW9vZCA9PT0gbW9vZCkge1xuICAgICAgICAgIHRoaXMuY2F0TW9vZCA9ICdpZGxlJztcbiAgICAgICAgICB0aGlzLmNoZWZDYXQuc2V0RnJhbWUoMCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG91clB1ZmYoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDtcbiAgICAgIGNvbnN0IGRpc3QgPSAxOCArIE1hdGgucmFuZG9tKCkgKiA0NDtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDE0LCB5ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsICdmeF9mbG91cicpXG4gICAgICAgIC5zZXREZXB0aCgzMilcbiAgICAgICAgLnNldFNjYWxlKDAuMjggKyBNYXRoLnJhbmRvbSgpICogMC4zNSlcbiAgICAgICAgLnNldEFscGhhKDAuODgpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0IC0gMTAsXG4gICAgICAgIHNjYWxlWDogcC5zY2FsZVggKiAxLjYsXG4gICAgICAgIHNjYWxlWTogcC5zY2FsZVkgKiAxLjYsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogNDIwICsgTWF0aC5yYW5kb20oKSAqIDE4MCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHAuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blN0YXJTcGFya2xlcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBkaXN0ID0gMjggKyBNYXRoLnJhbmRvbSgpICogNzY7XG4gICAgICBjb25zdCBrZXkgPSBpICUgMiA9PT0gMCA/ICdmeF9zdGFyJyA6ICdmeF9zcGFya2xlJztcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCwgeSwga2V5KVxuICAgICAgICAuc2V0RGVwdGgoMzgpXG4gICAgICAgIC5zZXRTY2FsZSgwLjI1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzgpXG4gICAgICAgIC5zZXRBbHBoYSgxKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHAsXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0LFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCAtIDE2LFxuICAgICAgICBhbmdsZTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjQwLFxuICAgICAgICBzY2FsZVg6IDAuMDUsXG4gICAgICAgIHNjYWxlWTogMC4wNSxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGR1cmF0aW9uOiA1NDAgKyBNYXRoLnJhbmRvbSgpICogMjYwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHAuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4xKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcblxuICAgIC8vIEdlbnRsZSBsaXZpbmcgYmFrZXJ5IGFuaW1hdGlvbiAoQ2hlZiBDYXQgc3VidGxlIGlkbGUgYnJlYXRoaW5nICsgZ29sZGVuIGdsb3cgcHVsc2UpXG4gICAgaWYgKHRoaXMuY2hlZkNhdCAmJiB0aGlzLmNhdE1vb2QgPT09ICdpZGxlJykge1xuICAgICAgY29uc3QgYmFzZVNjYWxlID0gdGhpcy5sYXlvdXQuY29tcGFjdCA/IDAuNDQgOiAwLjY2O1xuICAgICAgdGhpcy5jaGVmQ2F0LnNldFNjYWxlKFxuICAgICAgICBiYXNlU2NhbGUsXG4gICAgICAgIGJhc2VTY2FsZSAqICgxICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMi40KSAqIDAuMDE4KVxuICAgICAgKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5nb2xkZW5Cb251c0FjdGl2ZSAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLm9yZGVyVHJhbnNpdGlvbmluZykge1xuICAgICAgdGhpcy5nb2xkZW5UaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuZ29sZGVuVGltZXIgLSBkdCk7XG4gICAgICB0aGlzLnJlZHJhd0dvbGRlbkJhcigpO1xuICAgICAgdGhpcy51cGRhdGVIdWRUZXh0cygpO1xuICAgICAgdGhpcy5nb2xkZW5UaW50T3ZlcmxheS5zZXRBbHBoYSgwLjExICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNCkgKiAwLjA0KTtcbiAgICAgIGlmICh0aGlzLmdvbGRlblRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5lbmRHb2xkZW5Cb251cygpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8qKiBIZWxwZXIgZm9yIGRldGVybWluaXN0aWMgcGxheXRlc3RzICYgZGVidWdnaW5nOiBwbGFjZSBhIDMtbGV0dGVyIHdvcmQgaW50byB0aGUgbW9sZCAqL1xuICBwdWJsaWMgcGxhY2VXb3JkUHJvZ3JhbW1hdGljYWxseSh3b3JkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgdGhpcy5zdGFydEZyb21FeHRlcm5hbCgpO1xuICAgIGlmICh0aGlzLm9yZGVyVHJhbnNpdGlvbmluZyB8fCB3b3JkLmxlbmd0aCAhPT0gMykgcmV0dXJuO1xuICAgIHRoaXMuY2xlYXJBbGxTbG90cyhmYWxzZSk7XG4gICAgY29uc3QgY2hhcnMgPSB3b3JkLnRvTG93ZXJDYXNlKCkuc3BsaXQoJycpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBjaCA9IGNoYXJzW2ldO1xuICAgICAgbGV0IHRpbGUgPSB0aGlzLnRyYXlUaWxlcy5maW5kKCh0KSA9PiB0LnNsb3RJbmRleCA9PT0gbnVsbCAmJiB0LmxldHRlciA9PT0gY2gpO1xuICAgICAgaWYgKCF0aWxlKSB7XG4gICAgICAgIHRpbGUgPSB0aGlzLmNyZWF0ZVRpbGVJdGVtKGNoLCBpc1Nob3J0Vm93ZWwoY2gpKTtcbiAgICAgICAgdGhpcy50cmF5VGlsZXMucHVzaCh0aWxlKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucGxhY2VUaWxlSW5TbG90KHRpbGUsIGkpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBvcmRlcnNDb21wbGV0ZWQ6IHRoaXMub3JkZXJzQ29tcGxldGVkLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICAgIHRhcmdldFdvcmQ6IHRoaXMuY3VycmVudE9yZGVyPy53b3JkID8/ICcnLFxuICAgICAgc2xvdHM6IHRoaXMuc2xvdFRpbGVzLm1hcCgodCkgPT4gdD8ubGV0dGVyID8/IG51bGwpLFxuICAgICAgbGFzdEJha2VkV29yZDogdGhpcy5sYXN0QmFrZWRXb3JkLFxuICAgICAgbGFzdEJha2VkVmFsaWQ6IHRoaXMubGFzdEJha2VkVmFsaWQsXG4gICAgICBnb2xkZW5Cb251c0FjdGl2ZTogdGhpcy5nb2xkZW5Cb251c0FjdGl2ZSxcbiAgICAgIGdvbGRlblRpbWVyOiBOdW1iZXIodGhpcy5nb2xkZW5UaW1lci50b0ZpeGVkKDIpKSxcbiAgICAgIGdvbGRlblRyZWF0c0Jha2VkOiB0aGlzLmdvbGRlblRyZWF0c0Jha2VkLFxuICAgICAgaGludExldmVsOiB0aGlzLmhpbnRMZXZlbCxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvPy5pc011dGVkKCkgPz8gZmFsc2UsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmNoZWZDYXQ/LnggPz8gMCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5jaGVmQ2F0Py55ID8/IDApLFxuICAgICAgICBtb29kOiB0aGlzLmNhdE1vb2QsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjZW5lID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIHJldHVybiBzY2VuZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgICAgc2NlbmUuc2NlbmUucGF1c2UoKTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLnNjZW5lLnJlc3VtZSgpO1xuICAgICAgfSxcbiAgICAgIHBsYWNlV29yZCh3b3JkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICAgICAgc2NlbmUucGxhY2VXb3JkUHJvZ3JhbW1hdGljYWxseSh3b3JkKTtcbiAgICAgIH0sXG4gICAgICBjbGVhclNsb3RzKCk6IHZvaWQge1xuICAgICAgICBzY2VuZS5jbGVhckFsbFNsb3RzKGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICB0cmlnZ2VySGludCgpOiB2b2lkIHtcbiAgICAgICAgc2NlbmUudHJpZ2dlckhpbnQoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ3ZjV29yZEVudHJ5LCBTaG9ydFZvd2VsIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU0hPUlRfVk9XRUxTOiByZWFkb25seSBTaG9ydFZvd2VsW10gPSBbJ2EnLCAnZScsICdpJywgJ28nLCAndSddO1xuXG5leHBvcnQgY29uc3QgU0hPUlRfVk9XRUxfU0VUID0gbmV3IFNldDxzdHJpbmc+KFNIT1JUX1ZPV0VMUyk7XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1Nob3J0Vm93ZWwoY2g6IHN0cmluZyk6IGNoIGlzIFNob3J0Vm93ZWwge1xuICByZXR1cm4gU0hPUlRfVk9XRUxfU0VULmhhcyhjaC50b0xvd2VyQ2FzZSgpKTtcbn1cblxuLyoqXG4gKiBSaWNoIEtcdTIwMTNHMSBDVkMgd29yZCBkaWN0aW9uYXJ5IGNvdmVyaW5nIGFsbCA1IHNob3J0IHZvd2Vscy5cbiAqIC0gYG9yZGVyYWJsZTogdHJ1ZWAgd29yZHMgYXJlIGNvbmNyZXRlLCBpbnN0YW50bHkgcmVjb2duaXphYmxlIG9iamVjdHMvYW5pbWFsc1xuICogICB3aXRoIGJlc3Bva2UgaWxsdXN0cmF0ZWQgZnJvc3RlZC1jb29raWUgYXJ0d29yayBmb3IgUGljdHVyZSBPcmRlcnMuXG4gKiAtIGBvcmRlcmFibGU6IGZhbHNlYCB3b3JkcyBhcmUgc3RpbGwgdmFsaWQgcmVhbCBDVkMgd29yZHMgdGhhdCBwb3AgaW50b1xuICogICBjaGFybWluZyBmcm9zdGVkIHRyZWF0cyB3aGVuZXZlciB0aGUgcGxheWVyIGV4cGVyaW1lbnRzIVxuICovXG5jb25zdCBSQVdfV09SRFM6IEFycmF5PFtzdHJpbmcsIGJvb2xlYW4sIHN0cmluZ10+ID0gW1xuICAvLyBTaG9ydCBBXG4gIFsnY2F0JywgdHJ1ZSwgJ0EgcHVycmluZyBmdXJyeSBwZXQnXSxcbiAgWydoYXQnLCB0cnVlLCAnV2VhciBpdCBvbiB5b3VyIGhlYWQnXSxcbiAgWydiYXQnLCB0cnVlLCAnRmxpZXMgaW4gdGhlIG5pZ2h0IHNreSddLFxuICBbJ21hdCcsIHRydWUsICdBIGNvenkgZmxvb3IgcnVnJ10sXG4gIFsncmF0JywgdHJ1ZSwgJ0Egc3F1ZWFreSBsaXR0bGUgY3JpdHRlciddLFxuICBbJ3NhdCcsIGZhbHNlLCAnUmVzdGVkIGluIGEgY2hhaXInXSxcbiAgWydwYXQnLCBmYWxzZSwgJ0EgZ2VudGxlIGZyaWVuZGx5IHRhcCddLFxuICBbJ21hcCcsIHRydWUsICdTaG93cyB0aGUgd2F5IHRvIHRyZWFzdXJlJ10sXG4gIFsnY2FwJywgdHJ1ZSwgJ0Egc3BvcnR5IGhhdCB3aXRoIGEgYnJpbSddLFxuICBbJ3RhcCcsIHRydWUsICdXYXRlciBmbG93cyBmcm9tIGl0J10sXG4gIFsnbmFwJywgZmFsc2UsICdBIGNvenkgbGl0dGxlIHNsZWVwJ10sXG4gIFsndmFuJywgdHJ1ZSwgJ0EgYmlnIGZhbWlseSByaWRlJ10sXG4gIFsncGFuJywgdHJ1ZSwgJ1NpenpsZXMgb24gdGhlIHN0b3ZlJ10sXG4gIFsnY2FuJywgdHJ1ZSwgJ0Egc2hpbnkgdGluIGNvbnRhaW5lciddLFxuICBbJ2ZhbicsIHRydWUsICdCbG93cyBhIGNvb2wgYnJlZXplJ10sXG4gIFsnbWFuJywgZmFsc2UsICdBIGZyaWVuZGx5IGdyb3duLXVwJ10sXG4gIFsnamFtJywgdHJ1ZSwgJ1N3ZWV0IGJlcnJ5IHNwcmVhZCddLFxuICBbJ2hhbScsIHRydWUsICdBIHRhc3R5IHBpY25pYyBzbGljZSddLFxuICBbJ2JhZycsIHRydWUsICdDYXJyaWVzIHNuYWNrcyBhbmQgdG95cyddLFxuICBbJ3RhZycsIHRydWUsICdBIGxpdHRsZSBnaWZ0IGxhYmVsJ10sXG4gIFsnc2FkJywgZmFsc2UsICdGZWVsaW5nIGEgbGl0dGxlIGJsdWUnXSxcbiAgWydkYWQnLCBmYWxzZSwgJ0EgY2FyaW5nIGZhdGhlciddLFxuICBbJ21hZCcsIGZhbHNlLCAnRmVlbGluZyBncnVtcHknXSxcbiAgWydjYWInLCB0cnVlLCAnQSB5ZWxsb3cgY2l0eSB0YXhpJ10sXG5cbiAgLy8gU2hvcnQgRVxuICBbJ2JlZCcsIHRydWUsICdBIGNvenkgcGxhY2UgdG8gc2xlZXAnXSxcbiAgWydyZWQnLCB0cnVlLCAnVGhlIGNvbG9yIG9mIHN0cmF3YmVycmllcyddLFxuICBbJ2ZlZCcsIGZhbHNlLCAnR2F2ZSBhIHl1bW15IG1lYWwnXSxcbiAgWyd3ZWInLCB0cnVlLCAnU3B1biBieSBhIHRpbnkgc3BpZGVyJ10sXG4gIFsncGVuJywgdHJ1ZSwgJ0RyYXdzIHdpdGggaW5rJ10sXG4gIFsnaGVuJywgdHJ1ZSwgJ0EgY2x1Y2tpbmcgZmFybSBiaXJkJ10sXG4gIFsndGVuJywgdHJ1ZSwgJ0NvdW50IHRvIHRoaXMgbnVtYmVyJ10sXG4gIFsnbWVuJywgZmFsc2UsICdGcmllbmRseSBncm93bi11cHMnXSxcbiAgWyduZXQnLCB0cnVlLCAnQ2F0Y2hlcyBidXR0ZXJmbGllcyddLFxuICBbJ2pldCcsIHRydWUsICdab29tcyB0aHJvdWdoIHRoZSBjbG91ZHMnXSxcbiAgWydwZXQnLCB0cnVlLCAnQSBjdWRkbHkgYW5pbWFsIGZyaWVuZCddLFxuICBbJ3dldCcsIGZhbHNlLCAnU3BsYXNoZWQgd2l0aCB3YXRlciddLFxuICBbJ2dlbScsIHRydWUsICdBIHNwYXJrbGluZyBqZXdlbCddLFxuICBbJ2xlZycsIGZhbHNlLCAnSGVscHMgeW91IGp1bXAgYW5kIHJ1biddLFxuICBbJ3BlZycsIGZhbHNlLCAnQSB3b29kZW4gcGluJ10sXG5cbiAgLy8gU2hvcnQgSVxuICBbJ3BpZycsIHRydWUsICdBIHBpbmsgb2lua2luZyBmYXJtIGZyaWVuZCddLFxuICBbJ3dpZycsIHRydWUsICdTaWxseSBkcmVzcy11cCBoYWlyJ10sXG4gIFsnZGlnJywgZmFsc2UsICdTY29vcCBpbiB0aGUgZGlydCddLFxuICBbJ2JpZycsIGZhbHNlLCAnVmVyeSBsYXJnZSddLFxuICBbJ3NpeCcsIHRydWUsICdOdW1iZXIgYWZ0ZXIgZml2ZSddLFxuICBbJ21peCcsIGZhbHNlLCAnU3RpciB0aGUgY29va2llIGJhdHRlciddLFxuICBbJ2ZpeCcsIGZhbHNlLCAnTWFrZSBpdCB3b3JrIGFnYWluJ10sXG4gIFsncGluJywgdHJ1ZSwgJ0Egc2hpbnkgc2V3aW5nIHRhY2snXSxcbiAgWydmaW4nLCB0cnVlLCAnSGVscHMgYSBmaXNoIHN3aW0nXSxcbiAgWydiaW4nLCB0cnVlLCAnQSB0aWR5IHN0b3JhZ2UgYmFza2V0J10sXG4gIFsndGluJywgZmFsc2UsICdBIGxpdHRsZSBtZXRhbCBib3gnXSxcbiAgWydsaXAnLCBmYWxzZSwgJ1BhcnQgb2YgYSBzbWlsZSddLFxuICBbJ3NpcCcsIGZhbHNlLCAnQSB0aW55IGRyaW5rJ10sXG4gIFsnemlwJywgZmFsc2UsICdGYXN0ZW4gdXAgYSBjb2F0J10sXG4gIFsnc2l0JywgZmFsc2UsICdUYWtlIGEgc2VhdCddLFxuICBbJ2hpdCcsIGZhbHNlLCAnVGFwIHRoZSBiYXNlYmFsbCddLFxuICBbJ2xpZCcsIHRydWUsICdHb2VzIG9uIHRvcCBvZiBhIGphciddLFxuICBbJ2JpYicsIHRydWUsICdLZWVwcyBhIGJhYnkgY2xlYW4nXSxcblxuICAvLyBTaG9ydCBPXG4gIFsnZG9nJywgdHJ1ZSwgJ0EgaGFwcHkgYmFya2luZyBwdXAnXSxcbiAgWydsb2cnLCB0cnVlLCAnQSBjaHVua3kgcGllY2Ugb2Ygd29vZCddLFxuICBbJ2hvZycsIHRydWUsICdBIGNodWJieSB3aWxkIHBpZyddLFxuICBbJ2ZvZycsIGZhbHNlLCAnQSBtaXN0eSBjbG91ZCddLFxuICBbJ3BvdCcsIHRydWUsICdDb29rcyB3YXJtIHNvdXAnXSxcbiAgWydjb3QnLCB0cnVlLCAnQSBsaXR0bGUgZm9sZGluZyBiZWQnXSxcbiAgWydkb3QnLCB0cnVlLCAnQSBjdXRlIHBvbGthIHNwb3QnXSxcbiAgWydob3QnLCB0cnVlLCAnU3RlYW1pbmcgd2FybSddLFxuICBbJ2JveCcsIHRydWUsICdIb2xkcyBhIHN1cnByaXNlIGdpZnQnXSxcbiAgWydmb3gnLCB0cnVlLCAnQSBjbGV2ZXIgb3JhbmdlIGNyaXR0ZXInXSxcbiAgWydtb3AnLCB0cnVlLCAnU3dlZXBzIHVwIHNwaWxscyddLFxuICBbJ3RvcCcsIHRydWUsICdBIHNwaW5uaW5nIHRveSddLFxuICBbJ3BvcCcsIHRydWUsICdBIHN3ZWV0IGZyb3plbiB0cmVhdCddLFxuICBbJ2hvcCcsIGZhbHNlLCAnSnVtcCBsaWtlIGEgYnVubnknXSxcbiAgWydjb2InLCB0cnVlLCAnU3dlZXQgeWVsbG93IGNvcm4nXSxcbiAgWydwb2QnLCB0cnVlLCAnSG9sZHMgbGl0dGxlIGdyZWVuIHBlYXMnXSxcblxuICAvLyBTaG9ydCBVXG4gIFsnY3VwJywgdHJ1ZSwgJ0hvbGRzIHdhcm0gY29jb2EnXSxcbiAgWydwdXAnLCB0cnVlLCAnQSBwbGF5ZnVsIGJhYnkgZG9nJ10sXG4gIFsnYnVnJywgdHJ1ZSwgJ0EgY3V0ZSBzcG90dGVkIGxhZHlidWcnXSxcbiAgWydydWcnLCB0cnVlLCAnQSBzb2Z0IHdvdmVuIGNhcnBldCddLFxuICBbJ211ZycsIHRydWUsICdBIGNvenkgY3VwIHdpdGggYSBoYW5kbGUnXSxcbiAgWydodWcnLCBmYWxzZSwgJ0Egd2FybSBmcmllbmRseSBzcXVlZXplJ10sXG4gIFsnanVnJywgdHJ1ZSwgJ1BvdXJzIGZyZXNoIG1pbGsnXSxcbiAgWydzdW4nLCB0cnVlLCAnU2hpbmVzIGJyaWdodCBpbiB0aGUgc2t5J10sXG4gIFsnYnVuJywgdHJ1ZSwgJ0Egd2FybSBiYWtlcnkgcm9sbCddLFxuICBbJ2Z1bicsIGZhbHNlLCAnSGFwcHkgcGxheXRpbWUnXSxcbiAgWydydW4nLCBmYWxzZSwgJ0Rhc2ggcmVhbGx5IGZhc3QnXSxcbiAgWydidXMnLCB0cnVlLCAnQSBiaWcgeWVsbG93IHNjaG9vbCByaWRlJ10sXG4gIFsnbnV0JywgdHJ1ZSwgJ0EgY3J1bmNoeSBhY29ybiB0cmVhdCddLFxuICBbJ2h1dCcsIHRydWUsICdBIGNvenkgbGl0dGxlIGNvdHRhZ2UnXSxcbiAgWydjdXQnLCBmYWxzZSwgJ1NuaXAgd2l0aCBzY2lzc29ycyddLFxuICBbJ3R1YicsIHRydWUsICdBIGJ1YmJseSBiYXRoJ10sXG4gIFsnY3ViJywgdHJ1ZSwgJ0EgZmx1ZmZ5IGJhYnkgYmVhciddLFxuICBbJ3N1YicsIHRydWUsICdBIGRpdmluZyBzdWJtYXJpbmUnXSxcbiAgWydndW0nLCBmYWxzZSwgJ0NoZXd5IGJ1YmJsZSB0cmVhdCddLFxuICBbJ211ZCcsIGZhbHNlLCAnU3F1aXNoeSBwdWRkbGUgZGlydCddLFxuXTtcblxuZXhwb3J0IGNvbnN0IENWQ19XT1JEUzogQ3ZjV29yZEVudHJ5W10gPSBSQVdfV09SRFMubWFwKChbd29yZCwgb3JkZXJhYmxlLCBjbHVlXSkgPT4gKHtcbiAgd29yZCxcbiAgb25zZXQ6IHdvcmRbMF0sXG4gIHZvd2VsOiB3b3JkWzFdIGFzIFNob3J0Vm93ZWwsXG4gIGNvZGE6IHdvcmRbMl0sXG4gIG9yZGVyYWJsZSxcbiAgYXJ0SWQ6IHdvcmQsXG4gIGNsdWUsXG59KSk7XG5cbmV4cG9ydCBjb25zdCBDVkNfTUFQOiBSZWFkb25seU1hcDxzdHJpbmcsIEN2Y1dvcmRFbnRyeT4gPSBuZXcgTWFwKFxuICBDVkNfV09SRFMubWFwKChlbnRyeSkgPT4gW2VudHJ5LndvcmQsIGVudHJ5XSlcbik7XG5cbmV4cG9ydCBjb25zdCBPUkRFUkFCTEVfV09SRFM6IEN2Y1dvcmRFbnRyeVtdID0gQ1ZDX1dPUkRTLmZpbHRlcigodykgPT4gdy5vcmRlcmFibGUpO1xuXG5leHBvcnQgZnVuY3Rpb24gbG9va3VwQ3ZjV29yZCh3b3JkOiBzdHJpbmcpOiBDdmNXb3JkRW50cnkgfCB1bmRlZmluZWQge1xuICByZXR1cm4gQ1ZDX01BUC5nZXQod29yZC50b0xvd2VyQ2FzZSgpKTtcbn1cblxuLyoqXG4gKiBSZXR1cm5zIGhvdyBtYW55IGxldHRlciBwb3NpdGlvbnMgZGlmZmVyIGJldHdlZW4gdHdvIDMtbGV0dGVyIHdvcmRzLlxuICovXG5leHBvcnQgZnVuY3Rpb24gaGFtbWluZ0Rpc3RhbmNlKGE6IHN0cmluZywgYjogc3RyaW5nKTogbnVtYmVyIHtcbiAgbGV0IGRpZmYgPSAwO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgIGlmIChhW2ldICE9PSBiW2ldKSBkaWZmKys7XG4gIH1cbiAgcmV0dXJuIGRpZmY7XG59XG5cbi8qKlxuICogUGlja3MgdGhlIG5leHQgcGljdHVyZSBvcmRlciwgZmF2b3JpbmcgMS1sZXR0ZXItc3dhcCB3b3JkIGxhZGRlcnMgKGUuZy4gY2F0IC0+IGhhdCAtPiBiYXQgLT4gbWF0XG4gKiBvciBjYXQgLT4gY2FwIC0+IGN1cCAtPiBwdXApIGFib3V0IDY1JSBvZiB0aGUgdGltZSBzbyBraWRzIGV4cGVyaWVuY2UgbGl2ZSBzaW5nbGUtdGlsZSBzd2FwcyxcbiAqIHdoaWxlIG9jY2FzaW9uYWxseSBqdW1waW5nIHRvIGEgZnJlc2ggc2hvcnQgdm93ZWwgZmFtaWx5IGZvciB2YXJpZXR5LlxuICovXG5leHBvcnQgZnVuY3Rpb24gcGlja05leHRPcmRlcihcbiAgY3VycmVudFdvcmQ6IHN0cmluZyB8IG51bGwsXG4gIHJlY2VudEhpc3Rvcnk6IHN0cmluZ1tdXG4pOiBDdmNXb3JkRW50cnkge1xuICBjb25zdCByZWNlbnRTZXQgPSBuZXcgU2V0KHJlY2VudEhpc3Rvcnkuc2xpY2UoLTEwKSk7XG4gIGNvbnN0IHBvb2wgPSBPUkRFUkFCTEVfV09SRFMuZmlsdGVyKCh3KSA9PiAhcmVjZW50U2V0Lmhhcyh3LndvcmQpKTtcbiAgY29uc3QgY2FuZGlkYXRlcyA9IHBvb2wubGVuZ3RoID4gMCA/IHBvb2wgOiBPUkRFUkFCTEVfV09SRFM7XG5cbiAgaWYgKCFjdXJyZW50V29yZCkge1xuICAgIC8vIFN0YXJ0IHdpdGggYW4gaWNvbmljLCBzdXBlci1mcmllbmRseSBLXHUyMDEzRzEgd29yZCFcbiAgICBjb25zdCBzdGFydGVycyA9IFsnY2F0JywgJ2hhdCcsICdjdXAnLCAnZG9nJywgJ3N1bicsICdwaWcnLCAnYnVnJywgJ2J1cyddO1xuICAgIGNvbnN0IHBpY2sgPSBzdGFydGVyc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBzdGFydGVycy5sZW5ndGgpXTtcbiAgICByZXR1cm4gQ1ZDX01BUC5nZXQocGljaykgPz8gT1JERVJBQkxFX1dPUkRTWzBdO1xuICB9XG5cbiAgLy8gUHJlZmVyIGEgMS1sZXR0ZXIgc3dhcCBuZWlnaGJvciB+NjUlIG9mIHRoZSB0aW1lXG4gIGNvbnN0IG9uZVN3YXBOZWlnaGJvcnMgPSBjYW5kaWRhdGVzLmZpbHRlcigodykgPT4gaGFtbWluZ0Rpc3RhbmNlKGN1cnJlbnRXb3JkLCB3LndvcmQpID09PSAxKTtcbiAgaWYgKG9uZVN3YXBOZWlnaGJvcnMubGVuZ3RoID4gMCAmJiBNYXRoLnJhbmRvbSgpIDwgMC42OCkge1xuICAgIHJldHVybiBvbmVTd2FwTmVpZ2hib3JzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIG9uZVN3YXBOZWlnaGJvcnMubGVuZ3RoKV07XG4gIH1cblxuICAvLyBPdGhlcndpc2UgcGljayBmcm9tIGEgZGlmZmVyZW50IHNob3J0IHZvd2VsIGlmIHBvc3NpYmxlXG4gIGNvbnN0IGRpZmZWb3dlbCA9IGNhbmRpZGF0ZXMuZmlsdGVyKCh3KSA9PiB3LnZvd2VsICE9PSBjdXJyZW50V29yZFsxXSk7XG4gIGNvbnN0IGxpc3QgPSBkaWZmVm93ZWwubGVuZ3RoID4gMCA/IGRpZmZWb3dlbCA6IGNhbmRpZGF0ZXM7XG4gIHJldHVybiBsaXN0W01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGxpc3QubGVuZ3RoKV07XG59XG5cbi8qKlxuICogQnVpbGRzIHRoZSBjb25zb25hbnQgdHJheSBmb3IgYSBnaXZlbiB0YXJnZXQgd29yZCAoYW5kIG9wdGlvbmFsIGN1cnJlbnQgbW9sZCBsZXR0ZXJzKSxcbiAqIGd1YXJhbnRlZWluZyB0aGUgdGFyZ2V0J3Mgb25zZXQgJiBjb2RhIHBsdXMgcmljaCBtaW5pbWFsLXBhaXIgbmVpZ2hib3JzIHNvIHBsYXllcnNcbiAqIGNhbiBleHBlcmltZW50IGFuZCBkaXNjb3ZlciBtYW55IHJlYWwgQ1ZDIHdvcmRzIGJ5IHN3YXBwaW5nIGEgc2luZ2xlIHRpbGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBidWlsZENvbnNvbmFudFRyYXkoXG4gIHRhcmdldDogQ3ZjV29yZEVudHJ5LFxuICBjdXJyZW50U2xvdHM6IChzdHJpbmcgfCBudWxsKVtdLFxuICB0cmF5U2l6ZSA9IDlcbik6IHN0cmluZ1tdIHtcbiAgY29uc3QgY2hvc2VuID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNob3Nlbi5hZGQodGFyZ2V0Lm9uc2V0KTtcbiAgY2hvc2VuLmFkZCh0YXJnZXQuY29kYSk7XG5cbiAgLy8gS2VlcCBhbnkgY29uc29uYW50cyBjdXJyZW50bHkgc2l0dGluZyBpbiB0aGUgbW9sZCBzbyBub3RoaW5nIHZhbmlzaGVzIHVuZXhwZWN0ZWRseVxuICBmb3IgKGNvbnN0IGNoIG9mIGN1cnJlbnRTbG90cykge1xuICAgIGlmIChjaCAmJiAhaXNTaG9ydFZvd2VsKGNoKSkgY2hvc2VuLmFkZChjaCk7XG4gIH1cblxuICAvLyBHYXRoZXIgY29uc29uYW50cyBmcm9tIDEtbGV0dGVyLXN3YXAgbmVpZ2hib3JzIG9mIHRoZSB0YXJnZXQgd29yZFxuICBjb25zdCBuZWlnaGJvckNvbnNvbmFudHM6IHN0cmluZ1tdID0gW107XG4gIGZvciAoY29uc3QgZW50cnkgb2YgQ1ZDX1dPUkRTKSB7XG4gICAgaWYgKGVudHJ5LndvcmQgPT09IHRhcmdldC53b3JkKSBjb250aW51ZTtcbiAgICBpZiAoaGFtbWluZ0Rpc3RhbmNlKGVudHJ5LndvcmQsIHRhcmdldC53b3JkKSA9PT0gMSkge1xuICAgICAgaWYgKCFpc1Nob3J0Vm93ZWwoZW50cnkub25zZXQpICYmICFjaG9zZW4uaGFzKGVudHJ5Lm9uc2V0KSkge1xuICAgICAgICBuZWlnaGJvckNvbnNvbmFudHMucHVzaChlbnRyeS5vbnNldCk7XG4gICAgICB9XG4gICAgICBpZiAoIWlzU2hvcnRWb3dlbChlbnRyeS5jb2RhKSAmJiAhY2hvc2VuLmhhcyhlbnRyeS5jb2RhKSkge1xuICAgICAgICBuZWlnaGJvckNvbnNvbmFudHMucHVzaChlbnRyeS5jb2RhKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBTaHVmZmxlIG5laWdoYm9yIGNvbnNvbmFudHMgYW5kIGFkZFxuICBzaHVmZmxlSW5QbGFjZShuZWlnaGJvckNvbnNvbmFudHMpO1xuICBmb3IgKGNvbnN0IGMgb2YgbmVpZ2hib3JDb25zb25hbnRzKSB7XG4gICAgaWYgKGNob3Nlbi5zaXplID49IHRyYXlTaXplKSBicmVhaztcbiAgICBjaG9zZW4uYWRkKGMpO1xuICB9XG5cbiAgLy8gRmlsbCByZW1haW5pbmcgc2xvdHMgd2l0aCBoaWdoLWZyZXF1ZW5jeSBLXHUyMDEzRzEgQ1ZDIGNvbnNvbmFudHNcbiAgY29uc3QgY29tbW9uQ29uc29uYW50cyA9IFsnYicsICdjJywgJ2QnLCAnZicsICdnJywgJ2gnLCAnaicsICdsJywgJ20nLCAnbicsICdwJywgJ3InLCAncycsICd0JywgJ3YnLCAndycsICd4J107XG4gIHNodWZmbGVJblBsYWNlKGNvbW1vbkNvbnNvbmFudHMpO1xuICBmb3IgKGNvbnN0IGMgb2YgY29tbW9uQ29uc29uYW50cykge1xuICAgIGlmIChjaG9zZW4uc2l6ZSA+PSB0cmF5U2l6ZSkgYnJlYWs7XG4gICAgY2hvc2VuLmFkZChjKTtcbiAgfVxuXG4gIC8vIFNvcnQgYWxwaGFiZXRpY2FsbHkgc28geW91bmcgS1x1MjAxM0cxIHJlYWRlcnMgY2FuIHNjYW4gbGV0dGVycyBjb21mb3J0YWJseVxuICByZXR1cm4gQXJyYXkuZnJvbShjaG9zZW4pLnNvcnQoKTtcbn1cblxuZnVuY3Rpb24gc2h1ZmZsZUluUGxhY2U8VD4oYXJyOiBUW10pOiB2b2lkIHtcbiAgZm9yIChsZXQgaSA9IGFyci5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgIFthcnJbaV0sIGFycltqXV0gPSBbYXJyW2pdLCBhcnJbaV1dO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQ1ZDX1dPUkRTIH0gZnJvbSAnLi4vZGF0YS9jdmNXb3Jkcyc7XG5cbmNvbnN0IFRFWF9TSVpFID0gMjU2O1xuY29uc3QgQ1ggPSAxMjg7XG5jb25zdCBDWSA9IDEyODtcbmNvbnN0IE9VVExJTkUgPSAnIzVjMzQyNCc7XG5cbi8qKlxuICogR2VuZXJhdGVzIGNyaXNwLCBzdG9yeWJvb2stc3R5bGVkIDI1Nlx1MDBENzI1NiBmcm9zdGVkIHN1Z2FyLWNvb2tpZSBpbGx1c3RyYXRpb25zXG4gKiBmb3IgZXZlcnkgQ1ZDIHdvcmQgaW4gb3VyIGRpY3Rpb25hcnkgYW5kIGNhY2hlcyB0aGVtIGluIFBoYXNlcidzIFRleHR1cmVNYW5hZ2VyLlxuICogQWxzbyBnZW5lcmF0ZXMgc29mdCBwYXJ0aWNsZSB0ZXh0dXJlcyAoZmxvdXIgcHVmZiwgZ29sZGVuIHN0YXIsIHNwYXJrbGUgZG90KS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGVuc3VyZUJha2VyeVRleHR1cmVzKHNjZW5lOiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgZW5zdXJlUGFydGljbGVUZXh0dXJlcyhzY2VuZSk7XG4gIGZvciAoY29uc3QgZW50cnkgb2YgQ1ZDX1dPUkRTKSB7XG4gICAgY29uc3Qga2V5ID0gZ2V0Q29va2llVGV4dHVyZUtleShlbnRyeS53b3JkKTtcbiAgICBpZiAoIXNjZW5lLnRleHR1cmVzLmV4aXN0cyhrZXkpKSB7XG4gICAgICBjcmVhdGVDb29raWVUZXh0dXJlKHNjZW5lLCBrZXksIGVudHJ5LndvcmQsIGZhbHNlKTtcbiAgICB9XG4gIH1cbiAgaWYgKCFzY2VuZS50ZXh0dXJlcy5leGlzdHMoJ2Nvb2tpZV9nb2xkZW5fcmluZycpKSB7XG4gICAgY3JlYXRlR29sZGVuUmluZ1RleHR1cmUoc2NlbmUpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRDb29raWVUZXh0dXJlS2V5KHdvcmQ6IHN0cmluZyk6IHN0cmluZyB7XG4gIHJldHVybiBgY29va2llXyR7d29yZC50b0xvd2VyQ2FzZSgpfWA7XG59XG5cbmZ1bmN0aW9uIGVuc3VyZVBhcnRpY2xlVGV4dHVyZXMoc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICBpZiAoIXNjZW5lLnRleHR1cmVzLmV4aXN0cygnZnhfZmxvdXInKSkge1xuICAgIGNvbnN0IGN0ID0gc2NlbmUudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdmeF9mbG91cicsIDY0LCA2NCk7XG4gICAgaWYgKGN0KSB7XG4gICAgICBjb25zdCBjdHggPSBjdC5nZXRDb250ZXh0KCk7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDMyLCAzMiwgNCwgMzIsIDMyLCAzMCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAncmdiYSgyNTUsIDI1MiwgMjQ1LCAwLjk2KScpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJ3JnYmEoMjU1LCAyNDYsIDIzMiwgMC43MiknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMjQ0LCAyMjYsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMzIsIDMyLCAzMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0LnJlZnJlc2goKTtcbiAgICB9XG4gIH1cblxuICBpZiAoIXNjZW5lLnRleHR1cmVzLmV4aXN0cygnZnhfc3RhcicpKSB7XG4gICAgY29uc3QgY3QgPSBzY2VuZS50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ2Z4X3N0YXInLCA2NCwgNjQpO1xuICAgIGlmIChjdCkge1xuICAgICAgY29uc3QgY3R4ID0gY3QuZ2V0Q29udGV4dCgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZSgzMiwgMzIpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZlMDY2JztcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZDQ4YjI0JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgZHJhd1N0YXJQYXRoKGN0eCwgMCwgMCwgNSwgMjQsIDExKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmY5ZDYnO1xuICAgICAgZHJhd1N0YXJQYXRoKGN0eCwgMCwgMCwgNSwgMTIsIDUpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0LnJlZnJlc2goKTtcbiAgICB9XG4gIH1cblxuICBpZiAoIXNjZW5lLnRleHR1cmVzLmV4aXN0cygnZnhfc3BhcmtsZScpKSB7XG4gICAgY29uc3QgY3QgPSBzY2VuZS50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ2Z4X3NwYXJrbGUnLCAzMiwgMzIpO1xuICAgIGlmIChjdCkge1xuICAgICAgY29uc3QgY3R4ID0gY3QuZ2V0Q29udGV4dCgpO1xuICAgICAgY3R4LnRyYW5zbGF0ZSgxNiwgMTYpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmOWQ2JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMCwgLTE0KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDIsIC0yLCAxNCwgMCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygyLCAyLCAwLCAxNCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygtMiwgMiwgLTE0LCAwKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKC0yLCAtMiwgMCwgLTE0KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdC5yZWZyZXNoKCk7XG4gICAgfVxuICB9XG59XG5cbmZ1bmN0aW9uIGNyZWF0ZUdvbGRlblJpbmdUZXh0dXJlKHNjZW5lOiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgY29uc3QgY3QgPSBzY2VuZS50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ2Nvb2tpZV9nb2xkZW5fcmluZycsIDI1NiwgMjU2KTtcbiAgaWYgKCFjdCkgcmV0dXJuO1xuICBjb25zdCBjdHggPSBjdC5nZXRDb250ZXh0KCk7XG4gIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMTI4LCAxMjgsIDYwLCAxMjgsIDEyOCwgMTI0KTtcbiAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyMzIsIDEyMiwgMCknKTtcbiAgZ3JhZC5hZGRDb2xvclN0b3AoMC41NSwgJ3JnYmEoMjU1LCAyMTQsIDgyLCAwLjU1KScpO1xuICBncmFkLmFkZENvbG9yU3RvcCgwLjg1LCAncmdiYSgyNTUsIDE5MCwgNDgsIDAuMzUpJyk7XG4gIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMTkwLCA0OCwgMCknKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4LmFyYygxMjgsIDEyOCwgMTI0LCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsKCk7XG4gIGN0LnJlZnJlc2goKTtcbn1cblxuZnVuY3Rpb24gY3JlYXRlQ29va2llVGV4dHVyZShcbiAgc2NlbmU6IFBoYXNlci5TY2VuZSxcbiAga2V5OiBzdHJpbmcsXG4gIHdvcmQ6IHN0cmluZyxcbiAgZ29sZGVuOiBib29sZWFuXG4pOiB2b2lkIHtcbiAgY29uc3QgY3QgPSBzY2VuZS50ZXh0dXJlcy5jcmVhdGVDYW52YXMoa2V5LCBURVhfU0laRSwgVEVYX1NJWkUpO1xuICBpZiAoIWN0KSByZXR1cm47XG4gIGNvbnN0IGN0eCA9IGN0LmdldENvbnRleHQoKTtcbiAgY3R4LmNsZWFyUmVjdCgwLCAwLCBURVhfU0laRSwgVEVYX1NJWkUpO1xuICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG5cbiAgLy8gMS4gV2FybSBzY2FsbG9wZWQgc3VnYXItY29va2llIGJpc2N1aXQgYmFzZVxuICBkcmF3Q29va2llQmFzZShjdHgsIGdvbGRlbik7XG5cbiAgLy8gMi4gQmVzcG9rZSBmcm9zdGVkIGljaW5nIGFydHdvcmsgZm9yIHRoaXMgQ1ZDIHdvcmRcbiAgY3R4LnNhdmUoKTtcbiAgZHJhd1dvcmRJbGx1c3RyYXRpb24oY3R4LCB3b3JkKTtcbiAgY3R4LnJlc3RvcmUoKTtcblxuICBjdC5yZWZyZXNoKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdDb29raWVCYXNlKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBnb2xkZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgLy8gU29mdCBkcm9wIHNoYWRvd1xuICBjdHguc2F2ZSgpO1xuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoOTIsIDUyLCAzNiwgMC4xNiknO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoQ1gsIENZICsgOCwgMTAyLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5yZXN0b3JlKCk7XG5cbiAgLy8gU2NhbGxvcGVkIGNvb2tpZSBlZGdlXG4gIGNvbnN0IHNjYWxsb3BzID0gMTY7XG4gIGNvbnN0IG91dGVyUiA9IDEwMjtcbiAgY29uc3QgaW5uZXJSID0gOTQ7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBzY2FsbG9wczsgaSsrKSB7XG4gICAgY29uc3QgYTEgPSAoaSAvIHNjYWxsb3BzKSAqIE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IGFNaWQgPSAoKGkgKyAwLjUpIC8gc2NhbGxvcHMpICogTWF0aC5QSSAqIDI7XG4gICAgY29uc3QgYTIgPSAoKGkgKyAxKSAvIHNjYWxsb3BzKSAqIE1hdGguUEkgKiAyO1xuICAgIGNvbnN0IHgxID0gQ1ggKyBNYXRoLmNvcyhhMSkgKiBpbm5lclI7XG4gICAgY29uc3QgeTEgPSBDWSArIE1hdGguc2luKGExKSAqIGlubmVyUjtcbiAgICBjb25zdCB4bSA9IENYICsgTWF0aC5jb3MoYU1pZCkgKiAob3V0ZXJSICsgNCk7XG4gICAgY29uc3QgeW0gPSBDWSArIE1hdGguc2luKGFNaWQpICogKG91dGVyUiArIDQpO1xuICAgIGNvbnN0IHgyID0gQ1ggKyBNYXRoLmNvcyhhMikgKiBpbm5lclI7XG4gICAgY29uc3QgeTIgPSBDWSArIE1hdGguc2luKGEyKSAqIGlubmVyUjtcbiAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4MSwgeTEpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHhtLCB5bSwgeDIsIHkyKTtcbiAgfVxuICBjdHguY2xvc2VQYXRoKCk7XG5cbiAgY29uc3QgYmlzY3VpdEdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoQ1ggLSAyMiwgQ1kgLSAyNiwgMTUsIENYLCBDWSwgMTA2KTtcbiAgaWYgKGdvbGRlbikge1xuICAgIGJpc2N1aXRHcmFkLmFkZENvbG9yU3RvcCgwLCAnI2ZmZTg5YScpO1xuICAgIGJpc2N1aXRHcmFkLmFkZENvbG9yU3RvcCgwLjcsICcjZjJiODRiJyk7XG4gICAgYmlzY3VpdEdyYWQuYWRkQ29sb3JTdG9wKDEsICcjY2Y4ODI0Jyk7XG4gIH0gZWxzZSB7XG4gICAgYmlzY3VpdEdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZjRkMDliJyk7XG4gICAgYmlzY3VpdEdyYWQuYWRkQ29sb3JTdG9wKDAuNzUsICcjZGRhNTY2Jyk7XG4gICAgYmlzY3VpdEdyYWQuYWRkQ29sb3JTdG9wKDEsICcjYmM3ZDQyJyk7XG4gIH1cbiAgY3R4LmZpbGxTdHlsZSA9IGJpc2N1aXRHcmFkO1xuICBjdHguZmlsbCgpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICBjdHgubGluZVdpZHRoID0gNC41O1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gQ3JlYW0gcm95YWwgaWNpbmcgY2VudGVyIGRpc2NcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKENYLCBDWSwgODMsIDAsIE1hdGguUEkgKiAyKTtcbiAgY29uc3QgaWNpbmdHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KENYIC0gMTgsIENZIC0gMjIsIDgsIENYLCBDWSwgODUpO1xuICBpY2luZ0dyYWQuYWRkQ29sb3JTdG9wKDAsICcjZmZmZGY5Jyk7XG4gIGljaW5nR3JhZC5hZGRDb2xvclN0b3AoMSwgJyNmZmYzZTInKTtcbiAgY3R4LmZpbGxTdHlsZSA9IGljaW5nR3JhZDtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjE4LCAxNzUsIDEzNCwgMC43KSc7XG4gIGN0eC5saW5lV2lkdGggPSAzO1xuICBjdHguc3Ryb2tlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdTdGFyUGF0aChcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIGN4OiBudW1iZXIsXG4gIGN5OiBudW1iZXIsXG4gIHNwaWtlczogbnVtYmVyLFxuICBvdXRlclI6IG51bWJlcixcbiAgaW5uZXJSOiBudW1iZXJcbik6IHZvaWQge1xuICBsZXQgcm90ID0gLU1hdGguUEkgLyAyO1xuICBjb25zdCBzdGVwID0gTWF0aC5QSSAvIHNwaWtlcztcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHNwaWtlczsgaSsrKSB7XG4gICAgY3R4LmxpbmVUbyhjeCArIE1hdGguY29zKHJvdCkgKiBvdXRlclIsIGN5ICsgTWF0aC5zaW4ocm90KSAqIG91dGVyUik7XG4gICAgcm90ICs9IHN0ZXA7XG4gICAgY3R4LmxpbmVUbyhjeCArIE1hdGguY29zKHJvdCkgKiBpbm5lclIsIGN5ICsgTWF0aC5zaW4ocm90KSAqIGlubmVyUik7XG4gICAgcm90ICs9IHN0ZXA7XG4gIH1cbiAgY3R4LmNsb3NlUGF0aCgpO1xufVxuXG5mdW5jdGlvbiBkcmF3Q3V0ZUV5ZXMoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB4MTogbnVtYmVyLFxuICB4MjogbnVtYmVyLFxuICB5OiBudW1iZXIsXG4gIHIgPSA1LjVcbik6IHZvaWQge1xuICBjdHguZmlsbFN0eWxlID0gT1VUTElORTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKHgxLCB5LCByLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5hcmMoeDIsIHksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcblxuICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoeDEgLSByICogMC4zLCB5IC0gciAqIDAuMzUsIHIgKiAwLjM4LCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5hcmMoeDIgLSByICogMC4zLCB5IC0gciAqIDAuMzUsIHIgKiAwLjM4LCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdCbHVzaChjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgeDE6IG51bWJlciwgeDI6IG51bWJlciwgeTogbnVtYmVyLCByID0gOSk6IHZvaWQge1xuICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LCAxNDgsIDE2NiwgMC41NSknO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5lbGxpcHNlKHgxLCB5LCByLCByICogMC42NSwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICBjdHguZWxsaXBzZSh4MiwgeSwgciwgciAqIDAuNjUsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgY3R4LmZpbGwoKTtcbn1cblxuZnVuY3Rpb24gcm91bmRSZWN0UGF0aChcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIHg6IG51bWJlcixcbiAgeTogbnVtYmVyLFxuICB3OiBudW1iZXIsXG4gIGg6IG51bWJlcixcbiAgcjogbnVtYmVyXG4pOiB2b2lkIHtcbiAgY29uc3QgcnIgPSBNYXRoLm1pbihyLCB3IC8gMiwgaCAvIDIpO1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5tb3ZlVG8oeCArIHJyLCB5KTtcbiAgY3R4LmFyY1RvKHggKyB3LCB5LCB4ICsgdywgeSArIGgsIHJyKTtcbiAgY3R4LmFyY1RvKHggKyB3LCB5ICsgaCwgeCwgeSArIGgsIHJyKTtcbiAgY3R4LmFyY1RvKHgsIHkgKyBoLCB4LCB5LCBycik7XG4gIGN0eC5hcmNUbyh4LCB5LCB4ICsgdywgeSwgcnIpO1xuICBjdHguY2xvc2VQYXRoKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdXb3JkSWxsdXN0cmF0aW9uKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB3b3JkOiBzdHJpbmcpOiB2b2lkIHtcbiAgY3R4LnN0cm9rZVN0eWxlID0gT1VUTElORTtcbiAgY3R4LmxpbmVXaWR0aCA9IDQ7XG5cbiAgc3dpdGNoICh3b3JkKSB7XG4gICAgY2FzZSAnY2F0JzpcbiAgICBjYXNlICdwZXQnOiB7XG4gICAgICAvLyBBZG9yYWJsZSBvcmFuZ2UgdGFiYnkgY2F0IGZhY2VcbiAgICAgIC8vIEVhcnNcbiAgICAgIGN0eC5maWxsU3R5bGUgPSB3b3JkID09PSAnY2F0JyA/ICcjZjdiMjY3JyA6ICcjZDhiNDk4JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oODAsIDEwOCk7XG4gICAgICBjdHgubGluZVRvKDc0LCA2Mik7XG4gICAgICBjdHgubGluZVRvKDExMiwgODYpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTc2LCAxMDgpO1xuICAgICAgY3R4LmxpbmVUbygxODIsIDYyKTtcbiAgICAgIGN0eC5saW5lVG8oMTQ0LCA4Nik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gUGluayBpbm5lciBlYXJzXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmI1YzUnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg4NSwgOTgpO1xuICAgICAgY3R4LmxpbmVUbyg4MSwgNzQpO1xuICAgICAgY3R4LmxpbmVUbygxMDIsIDg4KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDE3MSwgOTgpO1xuICAgICAgY3R4LmxpbmVUbygxNzUsIDc0KTtcbiAgICAgIGN0eC5saW5lVG8oMTU0LCA4OCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgLy8gSGVhZFxuICAgICAgY3R4LmZpbGxTdHlsZSA9IHdvcmQgPT09ICdjYXQnID8gJyNmN2IyNjcnIDogJyNkOGI0OTgnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoQ1gsIDEzNCwgNTQsIDQ2LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gRm9yZWhlYWQgc3RyaXBlc1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNjOTdiMzYnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKENYLCA5MSk7XG4gICAgICBjdHgubGluZVRvKENYLCAxMDUpO1xuICAgICAgY3R4Lm1vdmVUbyhDWCAtIDE0LCA5Myk7XG4gICAgICBjdHgubGluZVRvKENYIC0gMTAsIDEwNSk7XG4gICAgICBjdHgubW92ZVRvKENYICsgMTQsIDkzKTtcbiAgICAgIGN0eC5saW5lVG8oQ1ggKyAxMCwgMTA1KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEZhY2VcbiAgICAgIGRyYXdDdXRlRXllcyhjdHgsIDEwNiwgMTUwLCAxMjgsIDYpO1xuICAgICAgZHJhd0JsdXNoKGN0eCwgOTIsIDE2NCwgMTQyLCA5KTtcbiAgICAgIC8vIE5vc2UgKyBtb3V0aFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmY3YjljJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oQ1ggLSA2LCAxMzcpO1xuICAgICAgY3R4LmxpbmVUbyhDWCArIDYsIDEzNyk7XG4gICAgICBjdHgubGluZVRvKENYLCAxNDQpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gICAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhDWCAtIDcsIDE0NywgNywgMCwgTWF0aC5QSSAqIDAuOSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKENYICsgNywgMTQ3LCA3LCBNYXRoLlBJICogMC4xLCBNYXRoLlBJKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFdoaXNrZXJzXG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNjQsIDEzNCk7IGN0eC5saW5lVG8oODgsIDEzNyk7XG4gICAgICBjdHgubW92ZVRvKDY2LCAxNDgpOyBjdHgubGluZVRvKDg4LCAxNDUpO1xuICAgICAgY3R4Lm1vdmVUbygxOTIsIDEzNCk7IGN0eC5saW5lVG8oMTY4LCAxMzcpO1xuICAgICAgY3R4Lm1vdmVUbygxOTAsIDE0OCk7IGN0eC5saW5lVG8oMTY4LCAxNDUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnaGF0Jzoge1xuICAgICAgLy8gQ3V0ZSBwYXN0ZWwgc3VuL3BhcnR5IGhhdCB3aXRoIHJpYmJvbiAmIGZsb3dlclxuICAgICAgLy8gQnJpbVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjhkMjdkJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKENYLCAxNTYsIDcwLCAyMiwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIENyb3duXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmYWUwOWUnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg4NCwgMTUwKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDg2LCA4MiwgQ1gsIDgyKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDE3MCwgODIsIDE3MiwgMTUwKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBSaWJib24gYmFuZFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmY4ZmFiJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKENYLCAxNDYsIDQ0LCAxMSwgMCwgMCwgTWF0aC5QSSk7XG4gICAgICBjdHgubGluZVRvKDE3MiwgMTMyKTtcbiAgICAgIGN0eC5lbGxpcHNlKENYLCAxMzIsIDQ0LCAxMCwgMCwgMCwgTWF0aC5QSSwgdHJ1ZSk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gTGl0dGxlIG1pbnQgYm93XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM4Y2UwYzUnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygxNTQsIDEzOCwgMTAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdiYXQnOiB7XG4gICAgICAvLyBDdXRlIGZyaWVuZGx5IHB1cnBsZSBiYXQgd2l0aCBzY2FsbG9wZWQgd2luZ3NcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzljODlkOSc7XG4gICAgICAvLyBMZWZ0IHdpbmdcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTA2LCAxMjgpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oNjgsIDg2LCA1NiwgMTE4KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDcyLCAxMjgsIDY2LCAxNDYpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oODQsIDEzOCwgOTQsIDE1Mik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gUmlnaHQgd2luZ1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygxNTAsIDEyOCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxODgsIDg2LCAyMDAsIDExOCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxODQsIDEyOCwgMTkwLCAxNDYpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMTcyLCAxMzgsIDE2MiwgMTUyKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBFYXJzXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM3ZTZiYzQnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygxMDQsIDEwNCk7IGN0eC5saW5lVG8oOTYsIDcyKTsgY3R4LmxpbmVUbygxMjAsIDk0KTsgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTsgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygxNTIsIDEwNCk7IGN0eC5saW5lVG8oMTYwLCA3Mik7IGN0eC5saW5lVG8oMTM2LCA5NCk7IGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7IGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEJvZHlcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKENYLCAxMzIsIDMyLCAzNiwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGRyYXdDdXRlRXllcyhjdHgsIDExNSwgMTQxLCAxMjQsIDUuNSk7XG4gICAgICBkcmF3Qmx1c2goY3R4LCAxMDQsIDE1MiwgMTM2LCA3KTtcbiAgICAgIC8vIFRpbnkgY3V0ZSBzbWlsZVxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDM7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKENYLCAxMzgsIDgsIDAuMSAqIE1hdGguUEksIDAuOSAqIE1hdGguUEkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnbWF0JzpcbiAgICBjYXNlICdydWcnOiB7XG4gICAgICAvLyBDb3p5IHdvdmVuIHdlbGNvbWUgbWF0IC8gcGFzdGVsIHJ1ZyB3aXRoIGZyaW5nZVxuICAgICAgY29uc3QgbWFpbkNvbCA9IHdvcmQgPT09ICdtYXQnID8gJyNlNmE2NmMnIDogJyM4ZmQzYzgnO1xuICAgICAgY29uc3Qgc3RyaXBlQ29sID0gd29yZCA9PT0gJ21hdCcgPyAnI2ZmOTlhOCcgOiAnI2ZmZDI3NSc7XG4gICAgICAvLyBGcmluZ2VcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjYzU4YjU1JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgZm9yIChsZXQgeSA9IDk2OyB5IDw9IDE2MDsgeSArPSAxMikge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oNTYsIHkpOyBjdHgubGluZVRvKDcyLCB5KTtcbiAgICAgICAgY3R4Lm1vdmVUbygxODQsIHkpOyBjdHgubGluZVRvKDIwMCwgeSk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBtYWluQ29sO1xuICAgICAgcm91bmRSZWN0UGF0aChjdHgsIDY4LCA4OCwgMTIwLCA4MCwgMTIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzdHJpcGVDb2w7XG4gICAgICBjdHguZmlsbFJlY3QoODIsIDEwMiwgOTIsIDE0KTtcbiAgICAgIGN0eC5maWxsUmVjdCg4MiwgMTQwLCA5MiwgMTQpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmOWVlJztcbiAgICAgIGRyYXdTdGFyUGF0aChjdHgsIENYLCAxMjgsIDUsIDEzLCA2KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdyYXQnOiB7XG4gICAgICAvLyBDdXRlIGNvenkgZ3JheS1sYXZlbmRlciBtb3VzZS9yYXQgd2l0aCBiaWcgcm91bmQgZWFyc1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYjliNGM3JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoODgsIDkyLCAyNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmFyYygxNjgsIDkyLCAyNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmYzBkMCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDg4LCA5MiwgMTQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5hcmMoMTY4LCA5MiwgMTQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICAvLyBGYWNlXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNjOGMzZDYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoQ1gsIDEzOCwgNDYsIDM4LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgZHJhd0N1dGVFeWVzKGN0eCwgMTEwLCAxNDYsIDEzMCwgNS41KTtcbiAgICAgIGRyYXdCbHVzaChjdHgsIDk2LCAxNjAsIDE0NCwgOCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZjdmYTMnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoQ1gsIDE0NiwgOSwgNywgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ21hcCc6IHtcbiAgICAgIC8vIEZvbGRlZCB0cmVhc3VyZSBtYXAgd2l0aCBkb3R0ZWQgdHJhaWwgYW5kIHJlZCBYXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmOWU2YjgnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg2OCwgODYpO1xuICAgICAgY3R4LmxpbmVUbygxMDgsIDc4KTtcbiAgICAgIGN0eC5saW5lVG8oMTQ4LCA4OCk7XG4gICAgICBjdHgubGluZVRvKDE4OCwgODApO1xuICAgICAgY3R4LmxpbmVUbygxODgsIDE2OCk7XG4gICAgICBjdHgubGluZVRvKDE0OCwgMTc2KTtcbiAgICAgIGN0eC5saW5lVG8oMTA4LCAxNjYpO1xuICAgICAgY3R4LmxpbmVUbyg2OCwgMTc0KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBGb2xkIGNyZWFzZXNcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDEzMCwgOTIsIDU0LCAwLjQ1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTA4LCA3OCk7IGN0eC5saW5lVG8oMTA4LCAxNjYpO1xuICAgICAgY3R4Lm1vdmVUbygxNDgsIDg4KTsgY3R4LmxpbmVUbygxNDgsIDE3Nik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBEb3R0ZWQgdHJhaWxcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjNmM5YThiJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LnNldExpbmVEYXNoKFs2LCA3XSk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDg0LCAxNTApO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMTE4LCAxMTgsIDE1NiwgMTI2KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbXSk7XG4gICAgICAvLyBSZWQgWFxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNlNTViNWInO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDY7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDE1MiwgMTE0KTsgY3R4LmxpbmVUbygxNzQsIDEzNik7XG4gICAgICBjdHgubW92ZVRvKDE3NCwgMTE0KTsgY3R4LmxpbmVUbygxNTIsIDEzNik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdjYXAnOiB7XG4gICAgICAvLyBQYXN0ZWwgYmFzZWJhbGwgY2FwXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM2OWI0ZTgnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygxMTgsIDE0NCwgNDgsIE1hdGguUEksIDApO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEJyaW1cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmOTI4Yic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDE0NiwgMTQ0KTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDE5NCwgMTQyLCAxOTYsIDE1Nik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxNzQsIDE2NCwgMTM0LCAxNTYpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEJ1dHRvbiBvbiB0b3BcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZTA2Nic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDExOCwgOTQsIDgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICd0YXAnOiB7XG4gICAgICAvLyBXYXRlciBmYXVjZXQgdGFwIHdpdGggc3BhcmtsaW5nIGJsdWUgZHJvcGxldFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYjljNmQ0JztcbiAgICAgIHJvdW5kUmVjdFBhdGgoY3R4LCA3NCwgMTAyLCA4MiwgMjQsIDEwKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICByb3VuZFJlY3RQYXRoKGN0eCwgMTM4LCAxMDIsIDI2LCA0MiwgMTApO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEhhbmRsZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmY4ZmFiJztcbiAgICAgIHJvdW5kUmVjdFBhdGgoY3R4LCA4OCwgNzYsIDUyLCAxNCwgNyk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYjljNmQ0JztcbiAgICAgIGN0eC5maWxsUmVjdCgxMDgsIDkwLCAxMiwgMTIpO1xuICAgICAgY3R4LnN0cm9rZVJlY3QoMTA4LCA5MCwgMTIsIDEyKTtcbiAgICAgIC8vIFdhdGVyIGRyb3BcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzY5YzhmNSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDE1MSwgMTUwKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDE2NywgMTc0LCAxNTEsIDE4NCk7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxMzUsIDE3NCwgMTUxLCAxNTApO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3Zhbic6XG4gICAgY2FzZSAnYnVzJzpcbiAgICBjYXNlICdjYWInOiB7XG4gICAgICBjb25zdCBib2R5Q29sID0gd29yZCA9PT0gJ3ZhbicgPyAnIzk1ZDljMycgOiB3b3JkID09PSAnYnVzJyA/ICcjZmZkMTVjJyA6ICcjZmZkZjZiJztcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBib2R5Q29sO1xuICAgICAgcm91bmRSZWN0UGF0aChjdHgsIDYyLCA5OCwgMTMyLCA2MCwgMTYpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFdpbmRvd3NcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Q3ZjJmZic7XG4gICAgICByb3VuZFJlY3RQYXRoKGN0eCwgNzQsIDEwOCwgMzIsIDI0LCA2KTsgY3R4LmZpbGwoKTsgY3R4LnN0cm9rZSgpO1xuICAgICAgcm91bmRSZWN0UGF0aChjdHgsIDExNCwgMTA4LCAzMiwgMjQsIDYpOyBjdHguZmlsbCgpOyBjdHguc3Ryb2tlKCk7XG4gICAgICByb3VuZFJlY3RQYXRoKGN0eCwgMTU0LCAxMDgsIDI4LCAyNCwgNik7IGN0eC5maWxsKCk7IGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFRheGkgdG9wIHNpZ24gZm9yIGNhYlxuICAgICAgaWYgKHdvcmQgPT09ICdjYWInKSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAxMTAsIDgyLCAzNiwgMTYsIDUpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICB9XG4gICAgICAvLyBXaGVlbHNcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzVjNGI0Nyc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDkyLCAxNjIsIDE2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguYXJjKDE2NCwgMTYyLCAxNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjVlNCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDkyLCAxNjIsIDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5hcmMoMTY0LCAxNjIsIDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdwYW4nOiB7XG4gICAgICAvLyBGcnlpbmcgcGFuIHdpdGggY3V0ZSBzdW5ueS1zaWRlLXVwIGVnZ1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNmM3NTg1JztcbiAgICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAxNDYsIDExOCwgNDgsIDE2LCA4KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDExMiwgMTI4LCA0NiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzRlNTY2Myc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDExMiwgMTI4LCAzNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIC8vIEVnZyB3aGl0ZSAmIHlvbGtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmRmOCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgxMTAsIDEyOCwgMjQsIDIwLCAwLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmJlM2QnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygxMTQsIDEyNiwgMTEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdjYW4nOiB7XG4gICAgICAvLyBTaGlueSB0aW4gc291cC9wZWFjaCBjYW4gd2l0aCBsYWJlbFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYzlkNGRlJztcbiAgICAgIHJvdW5kUmVjdFBhdGgoY3R4LCA4OCwgODIsIDgwLCA5NiwgMTIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmOGY3YSc7XG4gICAgICBjdHguZmlsbFJlY3QoODgsIDEwOCwgODAsIDQ0KTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KDg4LCAxMDgsIDgwLCA0NCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmU1ODgnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhDWCwgMTMwLCAxNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2U1ZWRmNCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZShDWCwgODQsIDQwLCAxMCwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2Zhbic6IHtcbiAgICAgIC8vIEN1dGUgcGFzdGVsIGhhbmQvZGVzayBmYW5cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzhhZDhjNCc7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICBjdHgudHJhbnNsYXRlKENYLCAxMTYpO1xuICAgICAgICBjdHgucm90YXRlKChpICogTWF0aC5QSSkgLyAyICsgMC40KTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguZWxsaXBzZSgwLCAtMjQsIDE0LCAyNCwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICB9XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmRmNzgnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhDWCwgMTE2LCAxMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFN0YW5kXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmIzYzEnO1xuICAgICAgcm91bmRSZWN0UGF0aChjdHgsIDExOCwgMTUyLCAyMCwgMjIsIDYpOyBjdHguZmlsbCgpOyBjdHguc3Ryb2tlKCk7XG4gICAgICByb3VuZFJlY3RQYXRoKGN0eCwgOTQsIDE3MCwgNjgsIDE0LCA3KTsgY3R4LmZpbGwoKTsgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnamFtJzoge1xuICAgICAgLy8gQmVycnkgamFtIGphciB3aXRoIGdpbmdoYW0gbGlkXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNkOTRkNzgnO1xuICAgICAgcm91bmRSZWN0UGF0aChjdHgsIDg2LCA5OCwgODQsIDgwLCAxOCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gTGFiZWxcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjdlOCc7XG4gICAgICByb3VuZFJlY3RQYXRoKGN0eCwgMTAwLCAxMjIsIDU2LCAzNiwgOCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gQmVycnkgaWNvblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmY1ZTg0JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoQ1gsIDE0MiwgMTEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICAvLyBMaWRcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmOWViNSc7XG4gICAgICByb3VuZFJlY3RQYXRoKGN0eCwgODAsIDc4LCA5NiwgMjQsIDEwKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdoYW0nOiB7XG4gICAgICAvLyBDdXRlIGNhcnRvb24gZ2xhemVkIGhhbSBzbGljZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjI4NDgyJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKENYLCAxMzAsIDU2LCA0MiwgLTAuMTUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmI1YTcnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoQ1gsIDEzMCwgNDQsIDMwLCAtMC4xNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjllZSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgxMTYsIDEyOCwgMTQsIDEwLCAtMC4xNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2JhZyc6IHtcbiAgICAgIC8vIEN1dGUgcGFzdGVsIHNob3BwaW5nL2dpZnQgYmFnXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDY7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKENYLCA5OCwgMjIsIE1hdGguUEksIDApO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmN2E4YjgnO1xuICAgICAgcm91bmRSZWN0UGF0aChjdHgsIDgyLCA5OCwgOTIsIDgwLCAxMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZlNTg4JztcbiAgICAgIGRyYXdTdGFyUGF0aChjdHgsIENYLCAxMzgsIDUsIDE4LCA4KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICd0YWcnOiB7XG4gICAgICAvLyBHaWZ0IHRhZyB3aXRoIHN0cmluZ1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYTNlNGQ3JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oODYsIDk4KTtcbiAgICAgIGN0eC5saW5lVG8oMTI4LCA3Mik7XG4gICAgICBjdHgubGluZVRvKDE3MCwgOTgpO1xuICAgICAgY3R4LmxpbmVUbygxNzAsIDE3OCk7XG4gICAgICBjdHgubGluZVRvKDg2LCAxNzgpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjhlZSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKENYLCA5NiwgOSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmOGZhYic7XG4gICAgICBkcmF3U3RhclBhdGgoY3R4LCBDWCwgMTQwLCA1LCAxOCwgOCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnYmVkJzpcbiAgICBjYXNlICdjb3QnOiB7XG4gICAgICAvLyBDb3p5IHBhc3RlbCBiZWQgd2l0aCBwaWxsb3cgJiBxdWlsdFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYzg4ZDVjJztcbiAgICAgIHJvdW5kUmVjdFBhdGgoY3R4LCA2NCwgOTIsIDE2LCA4MiwgNik7IGN0eC5maWxsKCk7IGN0eC5zdHJva2UoKTtcbiAgICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAxNzYsIDExNCwgMTYsIDYwLCA2KTsgY3R4LmZpbGwoKTsgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gTWF0dHJlc3NcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjlmMCc7XG4gICAgICByb3VuZFJlY3RQYXRoKGN0eCwgNzgsIDEyMiwgMTAwLCAzNCwgOCk7IGN0eC5maWxsKCk7IGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFBpbGxvd1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZlOGEzJztcbiAgICAgIHJvdW5kUmVjdFBhdGgoY3R4LCA4MiwgMTA2LCAzNiwgMjAsIDkpOyBjdHguZmlsbCgpOyBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBCbGFua2V0XG4gICAgICBjdHguZmlsbFN0eWxlID0gd29yZCA9PT0gJ2JlZCcgPyAnI2ZmOWViNScgOiAnIzk1ZDljMyc7XG4gICAgICByb3VuZFJlY3RQYXRoKGN0eCwgMTA4LCAxMTgsIDcwLCAzOCwgMTApOyBjdHguZmlsbCgpOyBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdyZWQnOiB7XG4gICAgICAvLyBHbG9zc3kgcmVkIHN0cmF3YmVycnkgLyByZWQgcGFpbnQgc3BsYXQgaGVhcnRcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2YyNTc1Nyc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKENYLCAxNzYpO1xuICAgICAgY3R4LmJlemllckN1cnZlVG8oNjQsIDE0NCwgNjgsIDg2LCAxMDQsIDg2KTtcbiAgICAgIGN0eC5iZXppZXJDdXJ2ZVRvKDExOCwgODYsIENYLCAxMDIsIENYLCAxMDIpO1xuICAgICAgY3R4LmJlemllckN1cnZlVG8oQ1gsIDEwMiwgMTM4LCA4NiwgMTUyLCA4Nik7XG4gICAgICBjdHguYmV6aWVyQ3VydmVUbygxODgsIDg2LCAxOTIsIDE0NCwgQ1gsIDE3Nik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1NSwyNTUsMjU1LDAuNDUpJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDEwNCwgMTEyLCAxMCwgMTYsIC0wLjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICd3ZWInOiB7XG4gICAgICAvLyBDdXRlIGNvenkgc3BpZGVyd2ViXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzdjOGI5Yyc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMy41O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSkgLyA0O1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5tb3ZlVG8oQ1gsIENZKTtcbiAgICAgICAgY3R4LmxpbmVUbyhDWCArIE1hdGguY29zKGEpICogNjIsIENZICsgTWF0aC5zaW4oYSkgKiA2Mik7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGZvciAoY29uc3QgciBvZiBbMjIsIDQwLCA1Nl0pIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSA4OyBpKyspIHtcbiAgICAgICAgICBjb25zdCBhID0gKGkgKiBNYXRoLlBJKSAvIDQ7XG4gICAgICAgICAgY29uc3QgeCA9IENYICsgTWF0aC5jb3MoYSkgKiByO1xuICAgICAgICAgIGNvbnN0IHkgPSBDWSArIE1hdGguc2luKGEpICogcjtcbiAgICAgICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAncGVuJzoge1xuICAgICAgLy8gRGlhZ29uYWwgcGFzdGVsIGZvdW50YWluL2NsaWNrIHBlblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUoQ1gsIENZKTtcbiAgICAgIGN0eC5yb3RhdGUoLTAuNyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM3NGMwZmMnO1xuICAgICAgcm91bmRSZWN0UGF0aChjdHgsIC01NiwgLTE0LCA5MCwgMjgsIDEwKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmUwODInO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygzNCwgLTE0KTtcbiAgICAgIGN0eC5saW5lVG8oNjYsIDApO1xuICAgICAgY3R4LmxpbmVUbygzNCwgMTQpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg1NCwgLTUpO1xuICAgICAgY3R4LmxpbmVUbyg2NiwgMCk7XG4gICAgICBjdHgubGluZVRvKDU0LCA1KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnaGVuJzoge1xuICAgICAgLy8gUGx1bXAgY296eSBmYXJtIGhlblxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjI4NDgyJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMTE4LCA4MCwgMTAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5hcmMoMTMyLCA3OCwgMTAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmY1ZDYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoQ1gsIDEzNCwgNDgsIDQyLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gV2luZ1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjZkODk5JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDE0NCwgMTQyLCAyNCwgMTYsIDAuMiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEJlYWtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmYWEzYic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDg2LCAxMjIpO1xuICAgICAgY3R4LmxpbmVUbyg2OCwgMTMwKTtcbiAgICAgIGN0eC5saW5lVG8oODYsIDEzOCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgZHJhd0N1dGVFeWVzKGN0eCwgMTAyLCAxMDIsIDExOCwgNS41KTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3Rlbic6XG4gICAgY2FzZSAnc2l4Jzoge1xuICAgICAgLy8gQmlnIGJ1YmJseSBmcm9zdGVkIG51bWJlciBjb29raWUhXG4gICAgICBjdHguZm9udCA9ICc5MDAgODRweCBcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZic7XG4gICAgICBjdHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICBjdHguZmlsbFN0eWxlID0gd29yZCA9PT0gJ3RlbicgPyAnIzZlYzViOCcgOiAnI2ZmOGZhYic7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDg7XG4gICAgICBjb25zdCBudW1TdHIgPSB3b3JkID09PSAndGVuJyA/ICcxMCcgOiAnNic7XG4gICAgICBjdHguc3Ryb2tlVGV4dChudW1TdHIsIENYLCBDWSArIDYpO1xuICAgICAgY3R4LmZpbGxUZXh0KG51bVN0ciwgQ1gsIENZICsgNik7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICduZXQnOiB7XG4gICAgICAvLyBCdXR0ZXJmbHkgbmV0XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2I5N2E0NSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gOTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNzYsIDE3OCk7XG4gICAgICBjdHgubGluZVRvKDEzMiwgMTI0KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAncmdiYSgxODQsIDIzNCwgMjE5LCAwLjg1KSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgxNDgsIDEwNiwgMzYsIDI2LCAtMC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnamV0Jzoge1xuICAgICAgLy8gQ3V0ZSBwYXN0ZWwgamV0IHBsYW5lXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM4ZWNhZTYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoQ1gsIDEyOCwgNTYsIDIwLCAtMC4yNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFdpbmdzXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZjk5YTgnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygxMTYsIDEyMCk7XG4gICAgICBjdHgubGluZVRvKDEwMCwgNzgpO1xuICAgICAgY3R4LmxpbmVUbygxMzYsIDExMCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbygxMjIsIDE0MCk7XG4gICAgICBjdHgubGluZVRvKDE0OCwgMTc2KTtcbiAgICAgIGN0eC5saW5lVG8oMTQ2LCAxMzApO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIFdpbmRvd1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZGY3JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMTU0LCAxMTgsIDgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdnZW0nOiB7XG4gICAgICAvLyBTcGFya2xpbmcgcGFzdGVsIGRpYW1vbmQgZ2VtXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM4MGU1ZmYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg5MiwgOTIpO1xuICAgICAgY3R4LmxpbmVUbygxNjQsIDkyKTtcbiAgICAgIGN0eC5saW5lVG8oMTg2LCAxMjApO1xuICAgICAgY3R4LmxpbmVUbyhDWCwgMTc4KTtcbiAgICAgIGN0eC5saW5lVG8oNzAsIDEyMCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYzVmNGZmJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oMTA4LCA5Mik7XG4gICAgICBjdHgubGluZVRvKDE0OCwgOTIpO1xuICAgICAgY3R4LmxpbmVUbygxNTQsIDEyMCk7XG4gICAgICBjdHgubGluZVRvKDEwMiwgMTIwKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdwaWcnOlxuICAgIGNhc2UgJ2hvZyc6IHtcbiAgICAgIC8vIEFkb3JhYmxlIHBpbmsgcGlnIGZhY2VcbiAgICAgIGNvbnN0IGNvbCA9IHdvcmQgPT09ICdwaWcnID8gJyNmZmIzYzYnIDogJyNkOTk5ODInO1xuICAgICAgLy8gRWFyc1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGNvbDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDg2LCA5NCwgMTgsIDIyLCAtMC40LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZWxsaXBzZSgxNzAsIDk0LCAxOCwgMjIsIDAuNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEhlYWRcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoQ1gsIDEzNCwgNTAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBkcmF3Q3V0ZUV5ZXMoY3R4LCAxMDgsIDE0OCwgMTIwLCA2KTtcbiAgICAgIC8vIFNub3V0XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZjhmYWInO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoQ1gsIDE0NiwgMjQsIDE3LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IE9VVExJTkU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgxMjAsIDE0NiwgNCwgNiwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmVsbGlwc2UoMTM2LCAxNDYsIDQsIDYsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICd3aWcnOiB7XG4gICAgICAvLyBGbHVmZnkgY3VybHkgcGFzdGVsIGxhdmVuZGVyIHdpZ1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYzg5ZWY1JztcbiAgICAgIGNvbnN0IHB1ZmZzID0gW1xuICAgICAgICBbQ1gsIDk4LCAzMF0sIFs5NiwgMTA4LCAyNl0sIFsxNjAsIDEwOCwgMjZdLFxuICAgICAgICBbODQsIDEzNiwgMjRdLCBbMTcyLCAxMzYsIDI0XSwgWzkwLCAxNjAsIDIwXSwgWzE2NiwgMTYwLCAyMF0sXG4gICAgICBdO1xuICAgICAgZm9yIChjb25zdCBbeCwgeSwgcl0gb2YgcHVmZnMpIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHgsIHksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgLy8gQ2VudGVyIGZhY2UgY3V0b3V0IHNpbGhvdWV0dGVcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjNlMic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZShDWCwgMTQyLCAyNiwgMzAsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdwaW4nOiB7XG4gICAgICAvLyBDdXRlIHNld2luZyBwaW4gd2l0aCByZWQgcm91bmQgaGVhZFxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyM5ZWFhYjgnO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDg2LCAxNzQpO1xuICAgICAgY3R4LmxpbmVUbygxNTQsIDEwNik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSBPVVRMSU5FO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZjZiN2EnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygxNTgsIDEwMCwgMjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJ3JnYmEoMjU1LDI1NSwyNTUsMC41KSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDE1MSwgOTMsIDYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdmaW4nOiB7XG4gICAgICAvLyBQbGF5ZnVsIG9jZWFuIHNoYXJrL2RvbHBoaW4gZmluIG9uIHdhdmVzXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM2ZWM2ZTYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg4NiwgMTUyKTtcbiAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDEwNiwgNzgsIDE2NCwgODYpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMTQ2LCAxMjYsIDE2NiwgMTUyKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzRlYThkZSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNzAsIDE1Nik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyg5OCwgMTQyLCAxMjgsIDE1Nik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxNTgsIDE3MCwgMTg2LCAxNTYpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnYmluJzoge1xuICAgICAgLy8gQ3V0ZSBtaW50IHN0b3JhZ2UgYmluXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM4ZWUzYzgnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg4NCwgOTYpO1xuICAgICAgY3R4LmxpbmVUbygxNzIsIDk2KTtcbiAgICAgIGN0eC5saW5lVG8oMTYyLCAxNzQpO1xuICAgICAgY3R4LmxpbmVUbyg5NCwgMTc0KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM2NmM3YWEnO1xuICAgICAgcm91bmRSZWN0UGF0aChjdHgsIDc2LCA4NCwgMTA0LCAxNiwgOCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnbGlkJzoge1xuICAgICAgLy8gUG90IGxpZCB3aXRoIHJvdW5kIGtub2JcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmOWViNSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKENYLCA5OCwgMTQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNiOWM2ZDQnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoQ1gsIDE0NCwgNjQsIDI0LCAwLCBNYXRoLlBJLCAwKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICByb3VuZFJlY3RQYXRoKGN0eCwgNjAsIDE0MCwgMTM2LCAxNCwgNyk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnYmliJzoge1xuICAgICAgLy8gQ3V0ZSBiYWJ5IGJpYiB3aXRoIGhlYXJ0XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNhOGU2Y2YnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhDWCwgMTM0LCA0OCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjNlMic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKENYLCA5NiwgMjAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZjhmYWInO1xuICAgICAgZHJhd1N0YXJQYXRoKGN0eCwgQ1gsIDE0NCwgNSwgMTYsIDcpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2RvZyc6XG4gICAgY2FzZSAncHVwJzoge1xuICAgICAgLy8gQWRvcmFibGUgZmxvcHB5LWVhcmVkIHB1cHB5L2RvZ1xuICAgICAgY29uc3QgZnVyID0gd29yZCA9PT0gJ2RvZycgPyAnI2Q0OWE2YScgOiAnI2YyYzY4Zic7XG4gICAgICBjb25zdCBlYXIgPSB3b3JkID09PSAnZG9nJyA/ICcjOGM1ODM4JyA6ICcjYjg3YTQ4JztcbiAgICAgIC8vIEZsb3BweSBlYXJzXG4gICAgICBjdHguZmlsbFN0eWxlID0gZWFyO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoNzgsIDEzMiwgMTgsIDM2LCAwLjI1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZWxsaXBzZSgxNzgsIDEzMiwgMTgsIDM2LCAtMC4yNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEhlYWRcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBmdXI7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZShDWCwgMTMwLCA0OCwgNDQsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBkcmF3Q3V0ZUV5ZXMoY3R4LCAxMDgsIDE0OCwgMTIyLCA2KTtcbiAgICAgIGRyYXdCbHVzaChjdHgsIDk0LCAxNjIsIDEzOCwgOCk7XG4gICAgICAvLyBOb3NlICYgaGFwcHkgdG9uZ3VlXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZjdiOWMnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoQ1gsIDE1OCwgOSwgMTIsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gT1VUTElORTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKENYLCAxMzgsIDExLCA4LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnbG9nJzoge1xuICAgICAgLy8gQ296eSB3b29kZW4gbG9nIHdpdGggcmluZ3MgJiBsaXR0bGUgc3Byb3V0XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNhNDZjNDMnO1xuICAgICAgcm91bmRSZWN0UGF0aChjdHgsIDY4LCAxMDgsIDEyMCwgNTQsIDI0KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmMGNmYTAnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoMTY2LCAxMzUsIDE4LCAyNiwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjYzQ4ZDU2JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoMTY2LCAxMzUsIDksIDE0LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBMaXR0bGUgZ3JlZW4gbGVhZlxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gT1VUTElORTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM3YmM5NmYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoMTA2LCA5NCwgMTYsIDksIC0wLjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdwb3QnOiB7XG4gICAgICAvLyBDb3p5IGNvb2tpbmcgcG90IHdpdGggc3RlYW1cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmOGZhYic7XG4gICAgICByb3VuZFJlY3RQYXRoKGN0eCwgODIsIDEwNCwgOTIsIDY2LCAxNik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gSGFuZGxlc1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gT1VUTElORTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA2O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyg3OCwgMTIyLCAxMiwgTWF0aC5QSSAqIDAuNSwgTWF0aC5QSSAqIDEuNSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDE3OCwgMTIyLCAxMiwgLU1hdGguUEkgKiAwLjUsIE1hdGguUEkgKiAwLjUpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gTGlkXG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmYjNjNic7XG4gICAgICByb3VuZFJlY3RQYXRoKGN0eCwgNzYsIDkyLCAxMDQsIDE2LCA4KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKENYLCA4NCwgOSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2RvdCc6IHtcbiAgICAgIC8vIFBsYXlmdWwgcG9sa2EgZG90cyBjbHVzdGVyXG4gICAgICBjb25zdCBkb3RzOiBBcnJheTxbbnVtYmVyLCBudW1iZXIsIG51bWJlciwgc3RyaW5nXT4gPSBbXG4gICAgICAgIFtDWCwgQ1ksIDM0LCAnI2ZmN2I5YyddLFxuICAgICAgICBbODYsIDEwMiwgMTQsICcjNzRjMGZjJ10sXG4gICAgICAgIFsxNzAsIDEwNiwgMTIsICcjZmZlMDY2J10sXG4gICAgICAgIFs5MiwgMTY0LCAxMiwgJyM4Y2UwYzUnXSxcbiAgICAgICAgWzE2OCwgMTYwLCAxNCwgJyNjODllZjUnXSxcbiAgICAgIF07XG4gICAgICBmb3IgKGNvbnN0IFt4LCB5LCByLCBjb2xdIG9mIGRvdHMpIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGNvbDtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHgsIHksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnaG90Jzoge1xuICAgICAgLy8gU3RlYW1pbmcgd2FybSBjb2NvYSBjdXAgd2l0aCB3YXZ5IHN0ZWFtXG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnI2ZmOGM2MSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gNTtcbiAgICAgIGZvciAoY29uc3Qgc3ggb2YgWzEwOCwgQ1gsIDE0OF0pIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKHN4LCA5OCk7XG4gICAgICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKHN4IC0gOCwgODYsIHN4LCA3NCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmN2I2Yic7XG4gICAgICByb3VuZFJlY3RQYXRoKGN0eCwgODgsIDEwOCwgODAsIDYyLCAxNik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnYm94Jzoge1xuICAgICAgLy8gQ3V0ZSB3cmFwcGVkIGdpZnQgYm94IHdpdGggYm93XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmQ5N2QnO1xuICAgICAgcm91bmRSZWN0UGF0aChjdHgsIDg0LCAxMDIsIDg4LCA3MiwgMTApO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmN2I5Yyc7XG4gICAgICBjdHguZmlsbFJlY3QoMTE4LCAxMDIsIDIwLCA3Mik7XG4gICAgICBjdHguZmlsbFJlY3QoODQsIDEyOCwgODgsIDIwKTtcbiAgICAgIGN0eC5zdHJva2VSZWN0KDExOCwgMTAyLCAyMCwgNzIpO1xuICAgICAgLy8gQm93XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSgxMTIsIDkyLCAxOCwgMTIsIC0wLjMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5lbGxpcHNlKDE0NCwgOTIsIDE4LCAxMiwgMC4zLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnZm94Jzoge1xuICAgICAgLy8gQ2xldmVyIGN1dGUgb3JhbmdlIGZveCBmYWNlXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmNzhjNDAnO1xuICAgICAgLy8gVGFsbCBwb2ludHkgZWFyc1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg4MiwgMTE0KTsgY3R4LmxpbmVUbyg3NCwgNjYpOyBjdHgubGluZVRvKDExNiwgOTIpOyBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpOyBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDE3NCwgMTE0KTsgY3R4LmxpbmVUbygxODIsIDY2KTsgY3R4LmxpbmVUbygxNDAsIDkyKTsgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTsgY3R4LnN0cm9rZSgpO1xuICAgICAgLy8gRmFjZSBkaWFtb25kXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDc0LCAxMjYpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oQ1gsIDg0LCAxODIsIDEyNik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxNjQsIDE3NCwgQ1gsIDE3Nik7XG4gICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyg5MiwgMTc0LCA3NCwgMTI2KTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBDcmVhbSBjaGVla3NcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjdlOCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZSg5OCwgMTUyLCAyMiwgMTYsIDAuMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmVsbGlwc2UoMTU4LCAxNTIsIDIyLCAxNiwgLTAuMywgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGRyYXdDdXRlRXllcyhjdHgsIDEwNiwgMTUwLCAxMjgsIDYpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IE9VVExJTkU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKENYLCAxNjIsIDgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdtb3AnOiB7XG4gICAgICAvLyBDdXRlIG1vcCB3aXRoIGZsdWZmeSB5YXJuIGhlYWRcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjYzg4ZDVjJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA5O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhDWCwgNzIpO1xuICAgICAgY3R4LmxpbmVUbyhDWCwgMTM0KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gICAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2E4ZTZjZic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDk2LCAxMzApO1xuICAgICAgY3R4LmxpbmVUbygxNjAsIDEzMCk7XG4gICAgICBjdHgubGluZVRvKDE3NiwgMTc0KTtcbiAgICAgIGN0eC5saW5lVG8oODAsIDE3NCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAndG9wJzoge1xuICAgICAgLy8gU3RyaXBlZCBzcGlubmluZyB0b3AgdG95XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZjhmYWInO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg3NiwgMTI2KTtcbiAgICAgIGN0eC5saW5lVG8oMTgwLCAxMjYpO1xuICAgICAgY3R4LmxpbmVUbyhDWCwgMTgyKTtcbiAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmUwNjYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoQ1gsIDEyNiwgNTIsIDE2LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNzRjMGZjJztcbiAgICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAxMTgsIDg0LCAyMCwgNDIsIDgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3BvcCc6IHtcbiAgICAgIC8vIFN3ZWV0IHBhc3RlbCBwb3BzaWNsZVxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZTZiODgyJztcbiAgICAgIHJvdW5kUmVjdFBhdGgoY3R4LCAxMTgsIDE0NiwgMjAsIDM2LCA4KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZjg1YTEnO1xuICAgICAgcm91bmRSZWN0UGF0aChjdHgsIDk0LCA3OCwgNjgsIDc2LCAyOCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZlMDY2JztcbiAgICAgIGN0eC5maWxsUmVjdCg5NiwgMTE0LCA2NCwgMTgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnY29iJzoge1xuICAgICAgLy8gU3dlZXQgeWVsbG93IGNvcm4gY29iIHdpdGggZ3JlZW4gaHVza3NcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZDQ0OSc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZShDWCwgMTIyLCAyNiwgNDYsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM3YmQzODknO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoMTA0LCAxNDYsIDE2LCAzMiwgLTAuNDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5lbGxpcHNlKDE1MiwgMTQ2LCAxNiwgMzIsIDAuNDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBicmVhaztcbiAgICB9XG5cbiAgICBjYXNlICdwb2QnOiB7XG4gICAgICAvLyBUaHJlZSBzbWlsaW5nIGdyZWVuIHBlYXMgaW4gYSBwb2RcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzcyY2M4Mic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZShDWCwgMTM0LCA2MiwgMjQsIC0wLjE1LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYThmMGIwJztcbiAgICAgIGZvciAoY29uc3QgcHggb2YgWzk2LCBDWCwgMTYwXSkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHgsIDEzMCwgMTUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnY3VwJzpcbiAgICBjYXNlICdtdWcnOiB7XG4gICAgICAvLyBDb3p5IHBhc3RlbCB0ZWFjdXAgLyBjb2NvYSBtdWcgd2l0aCBoYW5kbGVcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IE9VVExJTkU7XG4gICAgICBjdHgubGluZVdpZHRoID0gOTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMTY2LCAxMzIsIDE4LCAtTWF0aC5QSSAqIDAuNSwgTWF0aC5QSSAqIDAuNSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSB3b3JkID09PSAnY3VwJyA/ICcjOGNlMGM1JyA6ICcjZmY5OWE4JztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygxNjYsIDEzMiwgMTgsIC1NYXRoLlBJICogMC41LCBNYXRoLlBJICogMC41KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gT1VUTElORTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHdvcmQgPT09ICdjdXAnID8gJyM4Y2UwYzUnIDogJyNmZjk5YTgnO1xuICAgICAgcm91bmRSZWN0UGF0aChjdHgsIDg0LCAxMDAsIDgyLCA3MCwgMTgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEN1dGUgaGVhcnQvc3RhciBvbiBjdXBcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjllZSc7XG4gICAgICBkcmF3U3RhclBhdGgoY3R4LCAxMjUsIDEzNiwgNSwgMTYsIDcpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2J1Zyc6IHtcbiAgICAgIC8vIEN1dGUgcmVkIHNwb3R0ZWQgbGFkeWJ1Z1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmY2YjZiJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKENYLCAxMzgsIDQ0LCA0MiwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIEhlYWRcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzVjM2QzOCc7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKENYLCA5OCwgMjIsIE1hdGguUEksIDApO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIC8vIENlbnRlciBsaW5lICYgc3BvdHNcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oQ1gsIDk4KTtcbiAgICAgIGN0eC5saW5lVG8oQ1gsIDE4MCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyM1YzNkMzgnO1xuICAgICAgZm9yIChjb25zdCBbc3gsIHN5XSBvZiBbWzEwNiwgMTI2XSwgWzE1MCwgMTI2XSwgWzEwOCwgMTU0XSwgWzE0OCwgMTU0XV0pIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHN4LCBzeSwgOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnanVnJzoge1xuICAgICAgLy8gQ296eSBtaWxrIGp1Z1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gT1VUTElORTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA4O1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYygxNjQsIDEzNCwgMTgsIC1NYXRoLlBJICogMC41LCBNYXRoLlBJICogMC41KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjYTlkZWY5JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDEyNCwgMTQ2LCAzOCwgMzQsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICByb3VuZFJlY3RQYXRoKGN0eCwgMTA0LCA4NCwgNDAsIDM2LCAxMCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc3VuJzoge1xuICAgICAgLy8gU21pbGluZyBnb2xkZW4gc3VuXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmJlM2QnO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkgKiAyKSAvIDEyO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoQ1ggKyBNYXRoLmNvcyhhKSAqIDU2LCBDWSArIE1hdGguc2luKGEpICogNTYsIDExLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICB9XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmUwNjYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyhDWCwgQ1ksIDQ2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgZHJhd0N1dGVFeWVzKGN0eCwgMTEyLCAxNDQsIDEyMiwgNS41KTtcbiAgICAgIGRyYXdCbHVzaChjdHgsIDEwMCwgMTU2LCAxMzQsIDgpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gT1VUTElORTtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKENYLCAxMzIsIDEyLCAwLjE1ICogTWF0aC5QSSwgMC44NSAqIE1hdGguUEkpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnYnVuJzoge1xuICAgICAgLy8gV2FybSBnbGF6ZWQgYmFrZXJ5IGJ1biB3aXRoIHNlc2FtZSBzZWVkc1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZThhODY0JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKENYLCAxMzgsIDU2LCA0MCwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjVkYyc7XG4gICAgICBmb3IgKGNvbnN0IFtzeCwgc3ldIG9mIFtbMTA0LCAxMThdLCBbMTI4LCAxMTJdLCBbMTUwLCAxMjBdLCBbMTE2LCAxMzJdLCBbMTQwLCAxMzRdXSkge1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5lbGxpcHNlKHN4LCBzeSwgNiwgMy41LCAwLjQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ251dCc6IHtcbiAgICAgIC8vIEN1dGUgYWNvcm4gbnV0XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNkOTlhNWInO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoQ1gsIDE0MiwgMzYsIDM4LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjOGQ1YjNjJztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKENYLCAxMTAsIDQ0LCAyMiwgMCwgTWF0aC5QSSwgMCk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgcm91bmRSZWN0UGF0aChjdHgsIDEyMiwgNzYsIDEyLCAxNiwgNSk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnaHV0Jzoge1xuICAgICAgLy8gQ296eSBsaXR0bGUgdGhhdGNoZWQgY290dGFnZSBodXRcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2Y2ZDhhZSc7XG4gICAgICByb3VuZFJlY3RQYXRoKGN0eCwgODgsIDEyNCwgODAsIDUyLCA4KTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNjODhkNWMnO1xuICAgICAgcm91bmRSZWN0UGF0aChjdHgsIDExNCwgMTQyLCAyOCwgMzQsIDEyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNlNjlmNTYnO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyg3MiwgMTI4KTtcbiAgICAgIGN0eC5saW5lVG8oQ1gsIDc4KTtcbiAgICAgIGN0eC5saW5lVG8oMTg0LCAxMjgpO1xuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ3R1Yic6IHtcbiAgICAgIC8vIEJ1YmJseSBwYXN0ZWwgYmF0aHR1YlxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZDhmM2ZmJztcbiAgICAgIGZvciAoY29uc3QgW2J4LCBieSwgYnJdIG9mIFtbOTYsIDEwOCwgMTZdLCBbMTIyLCAxMDAsIDIwXSwgWzE1MCwgMTA4LCAxNl1dKSB7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhieCwgYnksIGJyLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmYjNjNic7XG4gICAgICByb3VuZFJlY3RQYXRoKGN0eCwgNzIsIDExOCwgMTEyLCA0OCwgMjIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGNhc2UgJ2N1Yic6IHtcbiAgICAgIC8vIEFkb3JhYmxlIGJhYnkgYmVhciBjdWJcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2I5N2E0Yic7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKDg4LCA5NCwgMTgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5hcmMoMTY4LCA5NCwgMTgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKENYLCAxMzQsIDQ4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjJjZmE4JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKENYLCAxNDYsIDIyLCAxNywgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGRyYXdDdXRlRXllcyhjdHgsIDEwOCwgMTQ4LCAxMjQsIDYpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IE9VVExJTkU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZWxsaXBzZShDWCwgMTQwLCA4LCA2LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgY2FzZSAnc3ViJzoge1xuICAgICAgLy8gUGxheWZ1bCB5ZWxsb3cgc3VibWFyaW5lXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmQxNWMnO1xuICAgICAgcm91bmRSZWN0UGF0aChjdHgsIDExNiwgODYsIDI0LCAyNCwgNik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmVsbGlwc2UoQ1gsIDEzNCwgNTgsIDMwLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjOGVjYWU2JztcbiAgICAgIGZvciAoY29uc3QgcHggb2YgWzEwMCwgQ1gsIDE1Nl0pIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHB4LCAxMzQsIDEwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cblxuICAgIGRlZmF1bHQ6IHtcbiAgICAgIC8vIENoYXJtaW5nIGZyb3N0ZWQgc3Rhci9zcHJpbmtsZSBzdWdhciBjb29raWUgZm9yIGFueSBleHBlcmltZW50YWwgdmFsaWQgQ1ZDIHdvcmQhXG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmI1YzUnO1xuICAgICAgZHJhd1N0YXJQYXRoKGN0eCwgQ1gsIENZLCA1LCA1NiwgMjgpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjllZSc7XG4gICAgICBkcmF3U3RhclBhdGgoY3R4LCBDWCwgQ1ksIDUsIDMyLCAxNik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgLy8gQ29sb3JmdWwgc3ByaW5rbGVzXG4gICAgICBjb25zdCBzcHJpbmtsZUNvbHMgPSBbJyNmZmUwNjYnLCAnIzhjZTBjNScsICcjNzRjMGZjJywgJyNmZjdiOWMnXTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkgKiAyKSAvIDg7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBzcHJpbmtsZUNvbHNbaSAlIHNwcmlua2xlQ29scy5sZW5ndGhdO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoQ1ggKyBNYXRoLmNvcyhhKSAqIDY0LCBDWSArIE1hdGguc2luKGEpICogNjQsIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuLyoqXG4gKiBDb3p5IGJha2VyeSBhdWRpbyBjb250cm9sbGVyOlxuICogLSBVc2VzIEBwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8gZm9yIGdlc3R1cmUgdW5sb2NrLCBCR00gbG9vcGluZywgbXV0ZSBwZXJzaXN0ZW5jZSwgYW5kIG1hc3RlciBidXNlcy5cbiAqIC0gU3ludGhlc2l6ZXMgdGFjdGlsZSB3b29kZW4gdGlsZSwgZmxvdXIgcHVmZiwgc3BhcmtsZSBjaGltZSwgZml6emxlLCBhbmQgZ29sZGVuIGZhbmZhcmUgU0ZYXG4gKiAgIGRpcmVjdGx5IG9uIGBhdWRpby5jb250ZXh0YCAtPiBgYXVkaW8uc2Z4R2FpbmAgc28gZXZlcnl0aGluZyBzaGFyZXMgb25lIEF1ZGlvQ29udGV4dCAmIG11dGUgc3RhdGUuXG4gKi9cbmV4cG9ydCBjbGFzcyBCYWtlcnlBdWRpbyB7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzdWdhcl9zcGVsbF9iYWtlcnlfbXV0ZWQnLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLm1nci5sb2FkKHsgYmdtOiAnYXNzZXRzL2F1ZGlvL2Jha2VyeV9iZ20ubXAzJyB9KTtcbiAgICB0aGlzLmJnbUxvYWRlZCA9IHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQgJiYgdGhpcy5iZ21Mb2FkZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbmV4dCAmJiAhdGhpcy5iZ21TdGFydGVkICYmIHRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfVxuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5kaXNwb3NlKCk7XG4gIH1cblxuICBwcml2YXRlIGdldFNmeEJ1cygpOiB7IGN0eDogQXVkaW9Db250ZXh0OyBvdXQ6IEdhaW5Ob2RlIH0gfCBudWxsIHtcbiAgICBpZiAodGhpcy5tZ3IuaXNNdXRlZCgpKSByZXR1cm4gbnVsbDtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWdyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCkgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIC8qKiBXYXJtIHdvb2RlbiB0aWxlIHBpY2t1cCBjbGFjayAqL1xuICBwbGF5VGlsZVBpY2t1cCgpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldFNmeEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMzQwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg1MjAsIG5vdyArIDAuMDQ1KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yNCwgbm93ICsgMC4wMDYpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA3KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA4KTtcbiAgfVxuXG4gIC8qKiBDcmlzcCBtYWduZXRpYyB3b29kZW4gc25hcCBpbnRvIGEgY29va2llIG1vbGQgc2xvdCAqL1xuICBwbGF5VGlsZVNuYXAoc2xvdEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldFNmeEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIFdvb2Qga25vY2sgYm9keVxuICAgIGNvbnN0IHdvb2QgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IHdvb2RHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICB3b29kLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIGNvbnN0IGJhc2VQaXRjaCA9IDI0MCArIHNsb3RJbmRleCAqIDQ1O1xuICAgIHdvb2QuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2VQaXRjaCAqIDEuNCwgbm93KTtcbiAgICB3b29kLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKGJhc2VQaXRjaCwgbm93ICsgMC4wNTUpO1xuICAgIHdvb2RHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgd29vZEdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjMyLCBub3cgKyAwLjAwNSk7XG4gICAgd29vZEdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA5KTtcbiAgICB3b29kLmNvbm5lY3Qod29vZEdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICB3b29kLnN0YXJ0KG5vdyk7XG4gICAgd29vZC5zdG9wKG5vdyArIDAuMSk7XG5cbiAgICAvLyBTb2Z0IG1hZ25ldGljIGNoaW1lIG92ZXJ0b25lXG4gICAgY29uc3QgYmVsbCA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgYmVsbEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGJlbGwudHlwZSA9ICdzaW5lJztcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5XTsgLy8gQzUsIEU1LCBHNVxuICAgIGJlbGwuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKG5vdGVzW3Nsb3RJbmRleCAlIDNdLCBub3cpO1xuICAgIGJlbGxHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgYmVsbEdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE2LCBub3cgKyAwLjAxKTtcbiAgICBiZWxsR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTgpO1xuICAgIGJlbGwuY29ubmVjdChiZWxsR2FpbikuY29ubmVjdChvdXQpO1xuICAgIGJlbGwuc3RhcnQobm93KTtcbiAgICBiZWxsLnN0b3Aobm93ICsgMC4yKTtcbiAgfVxuXG4gIC8qKiBTb2Z0IGFpcnkgcHVmZiBvZiBmbG91ciAqL1xuICBwbGF5RmxvdXJQdWZmKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGR1ciA9IDAuMTg7XG5cbiAgICBjb25zdCBidWZmZXJTaXplID0gTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIGR1cik7XG4gICAgY29uc3QgYnVmID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBidWZmZXJTaXplLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1Zi5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogKDEgLSBpIC8gYnVmZmVyU2l6ZSk7XG4gICAgfVxuXG4gICAgY29uc3Qgbm9pc2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgbm9pc2UuYnVmZmVyID0gYnVmO1xuXG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE0MDAsIG5vdyk7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDYwMCwgbm93ICsgZHVyKTtcbiAgICBmaWx0ZXIuUS52YWx1ZSA9IDEuMjtcblxuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xOCwgbm93ICsgMC4wMik7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGR1cik7XG5cbiAgICBub2lzZS5jb25uZWN0KGZpbHRlcikuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgbm9pc2Uuc3RhcnQobm93KTtcbiAgfVxuXG4gIC8qKiBTcGFya2xpbmcgYXNjZW5kaW5nIGNoaW1lIHdoZW4gYSByZWFsIENWQyB3b3JkIHBvcHMgaW50byBhIHRyZWF0ICovXG4gIHBsYXlWYWxpZFdvcmQoKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgdGhpcy5wbGF5RmxvdXJQdWZmKCk7XG5cbiAgICBjb25zdCBmcmVxcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdOyAvLyBDNSBFNSBHNSBDNlxuICAgIGZyZXFzLmZvckVhY2goKGYsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDU1O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTgsIHQgKyAwLjAxMik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMzIpO1xuXG4gICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zNSk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogSGFybWxlc3MgZ2VudGxlIHB1ZmYvd29iYmxlIGZpenpsZSB3aGVuIDMgbGV0dGVycyBkb24ndCBmb3JtIGEgQ1ZDIHdvcmQgKi9cbiAgcGxheUludmFsaWRGaXp6bGUoKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMzIwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyMTAsIG5vdyArIDAuMTYpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCBub3cgKyAwLjAxNSk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTkpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMik7XG4gICAgdGhpcy5wbGF5RmxvdXJQdWZmKCk7XG4gIH1cblxuICAvKiogV2FybSBiYWtlcnkgc2hvcCBiZWxsICsgY2VsZWJyYXRvcnkgY2hvcmQgd2hlbiBhbiBvcmRlciBpcyBmdWxmaWxsZWQgKi9cbiAgcGxheU9yZGVyQ29tcGxldGUoKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBjaG9yZCA9IFs1ODcuMzMsIDczOS45OSwgODgwLjAsIDExNzQuNjZdOyAvLyBENSBGIzUgQTUgRDZcbiAgICBjaG9yZC5mb3JFYWNoKChmLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA2NTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBvdmVydG9uZSA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcblxuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCB0KTtcbiAgICAgIG92ZXJ0b25lLnR5cGUgPSAnc2luZSc7XG4gICAgICBvdmVydG9uZS5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiAqIDIsIHQpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMiwgdCArIDAuMDEpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjQ4KTtcblxuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBvdmVydG9uZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG5cbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG92ZXJ0b25lLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuNSk7XG4gICAgICBvdmVydG9uZS5zdG9wKHQgKyAwLjUpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqIEdvbGRlbiBDb29raWUgQm9udXMgUm91bmQgZmFuZmFyZSEgKi9cbiAgcGxheUdvbGRlbkZhbmZhcmUoKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjUsIDEzMTguNTEsIDE1NjcuOThdO1xuICAgIG5vdGVzLmZvckVhY2goKGYsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDc1O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSBpZHggJSAyID09PSAwID8gJ3RyaWFuZ2xlJyA6ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgdCk7XG5cbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yMiwgdCArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC41NSk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjU4KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBTb2Z0IHNwYXJrbGUgcGluZyBmb3IgaGludCBvciBVSSBidXR0b24gKi9cbiAgcGxheVVpQ2xpY2soKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjgwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg4ODAsIG5vdyArIDAuMDUpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCBub3cgKyAwLjAwOCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDkpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNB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dUJBQTZCO0FBQ25DLFlBQU0sUUFBUTtBQUNkLGFBQU8sT0FBTztBQUFBLFFBQ1osSUFBSSxRQUEyQjtBQUM3QixpQkFBTyxNQUFNLGlCQUFpQjtBQUFBLFFBQ2hDO0FBQUEsUUFDQSxJQUFJLFNBQXVCO0FBQ3pCLGdCQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGdCQUFNLEtBQUssVUFBVTtBQUNyQixtQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsa0JBQU0sZUFBZSxFQUFFO0FBQUEsVUFDekI7QUFBQSxRQUNGO0FBQUEsUUFDQSxRQUFjO0FBQ1osZ0JBQU0sTUFBTSxNQUFNO0FBQUEsUUFDcEI7QUFBQSxRQUNBLFNBQWU7QUFDYixnQkFBTSxNQUFNLE9BQU87QUFBQSxRQUNyQjtBQUFBLFFBQ0EsVUFBVSxNQUFvQjtBQUM1QixnQkFBTSwwQkFBMEIsSUFBSTtBQUFBLFFBQ3RDO0FBQUEsUUFDQSxhQUFtQjtBQUNqQixnQkFBTSxjQUFjLEtBQUs7QUFBQSxRQUMzQjtBQUFBLFFBQ0EsY0FBb0I7QUFDbEIsZ0JBQU0sWUFBWTtBQUFBLFFBQ3BCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QURsckRBLGlCQUFlLE9BQXNCO0FBRW5DLFFBQUk7QUFDRixZQUFNLFNBQVMsTUFBTTtBQUFBLElBQ3ZCLFFBQVE7QUFBQSxJQUVSO0FBRUEsVUFBTSxZQUFZLFNBQVMsZUFBZSxnQkFBZ0IsS0FBSyxTQUFTO0FBRXhFLFVBQU0sU0FBdUM7QUFBQSxNQUMzQyxNQUFNLGVBQUFDLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsT0FBTyxPQUFPO0FBQUEsUUFDZCxRQUFRLE9BQU87QUFBQSxRQUNmLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxRQUNkLGFBQWE7QUFBQSxNQUNmO0FBQUEsTUFDQSxPQUFPLENBQUMsV0FBVztBQUFBLElBQ3JCO0FBRUEsVUFBTSxPQUFPLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHbkMsU0FBSyxPQUFPLEtBQUssU0FBUyxNQUFNO0FBQzlCLFlBQU0sU0FBUyxLQUFLO0FBQ3BCLFVBQUksUUFBUTtBQUNWLGVBQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDakQsWUFBRSxlQUFlO0FBQUEsUUFDbkIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGLENBQUM7QUFBQSxFQUNIO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
