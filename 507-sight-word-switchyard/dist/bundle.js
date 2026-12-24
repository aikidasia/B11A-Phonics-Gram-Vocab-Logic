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

  // ../tmp/pf-build-phaser-shim-Vozs4J/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Vozs4J/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/SwitchyardScene.ts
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

  // src/track/TrackGeometry.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var WORLD_W = 1280;
  var WORLD_H = 720;
  var MAIN_START_X = -160;
  var JUNCTION_X = 465;
  var MAIN_Y = 360;
  var BRANCH_YS = [188, 360, 532];
  var SIGN_X = 975;
  var BRANCH_END_X = 1440;
  var CURVE_END_X = 760;
  var TrackGeometry = class {
    branchSamples = [];
    branchLengths = [];
    constructor() {
      for (let b = 0; b < 3; b++) {
        const pts = this.buildBranchSamples(b);
        this.branchSamples.push(pts);
        this.branchLengths.push(pts[pts.length - 1].dist);
      }
    }
    getMainLength() {
      return JUNCTION_X - MAIN_START_X;
    }
    getBranchLength(branch) {
      return this.branchLengths[branch] ?? 900;
    }
    buildBranchSamples(branch) {
      const targetY = BRANCH_YS[branch];
      const raw = [];
      if (branch === 1) {
        const steps = 48;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          raw.push({
            x: JUNCTION_X + (BRANCH_END_X - JUNCTION_X) * t,
            y: MAIN_Y
          });
        }
      } else {
        const p0 = { x: JUNCTION_X, y: MAIN_Y };
        const p1 = { x: JUNCTION_X + 135, y: MAIN_Y };
        const p2 = { x: CURVE_END_X - 135, y: targetY };
        const p3 = { x: CURVE_END_X, y: targetY };
        const curveSteps = 44;
        for (let i = 0; i <= curveSteps; i++) {
          const t = i / curveSteps;
          const u = 1 - t;
          const x = u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x;
          const y = u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y;
          raw.push({ x, y });
        }
        const straightSteps = 24;
        for (let i = 1; i <= straightSteps; i++) {
          const t = i / straightSteps;
          raw.push({
            x: CURVE_END_X + (BRANCH_END_X - CURVE_END_X) * t,
            y: targetY
          });
        }
      }
      const out = [];
      let acc = 0;
      for (let i = 0; i < raw.length; i++) {
        if (i > 0) {
          acc += Math.hypot(raw[i].x - raw[i - 1].x, raw[i].y - raw[i - 1].y);
        }
        const prev = raw[Math.max(0, i - 1)];
        const next = raw[Math.min(raw.length - 1, i + 1)];
        const angle = Math.atan2(next.y - prev.y, next.x - prev.x);
        out.push({ x: raw[i].x, y: raw[i].y, dist: acc, angle });
      }
      return out;
    }
    /**
     * Sample position & tangent angle along the full route (incoming main track + chosen branch).
     * `s` is distance in world pixels from MAIN_START_X (s = 0 is MAIN_START_X; s = getMainLength() is JUNCTION_X).
     */
    sampleRoute(s, branch) {
      const mainLen = this.getMainLength();
      if (s <= mainLen) {
        return {
          x: MAIN_START_X + s,
          y: MAIN_Y,
          angle: 0
        };
      }
      const branchDist = s - mainLen;
      const pts = this.branchSamples[branch] ?? this.branchSamples[1];
      if (branchDist <= 0) {
        return { x: pts[0].x, y: pts[0].y, angle: pts[0].angle };
      }
      const last = pts[pts.length - 1];
      if (branchDist >= last.dist) {
        const extra = branchDist - last.dist;
        return {
          x: last.x + Math.cos(last.angle) * extra,
          y: last.y + Math.sin(last.angle) * extra,
          angle: last.angle
        };
      }
      let lo = 0;
      let hi = pts.length - 1;
      while (lo + 1 < hi) {
        const mid = lo + hi >> 1;
        if (pts[mid].dist <= branchDist) lo = mid;
        else hi = mid;
      }
      const a = pts[lo];
      const b = pts[hi];
      const segLen = Math.max(1e-4, b.dist - a.dist);
      const t = (branchDist - a.dist) / segLen;
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        angle: import_phaser.default.Math.Angle.RotateTo(a.angle, b.angle, Math.abs(import_phaser.default.Math.Angle.Wrap(b.angle - a.angle)) * t)
      };
    }
    /** Maintenance trolley siding curve (t in [0, 1] from parked spur up to near junction). */
    sampleMaintenanceSiding(t) {
      const clamped = import_phaser.default.Math.Clamp(t, 0, 1);
      const x0 = 265;
      const y0 = 595;
      const x1 = 445;
      const y1 = 455;
      const x = x0 + (x1 - x0) * clamped;
      const y = y0 + (y1 - y0) * clamped;
      const angle = Math.atan2(y1 - y0, x1 - x0);
      return { x, y, angle };
    }
    /** Draw static gravel ballast, wooden sleepers, and steel rails for the entire switchyard. */
    drawStaticTracks(g) {
      g.clear();
      const mainPts = [];
      const mainSteps = 26;
      for (let i = 0; i <= mainSteps; i++) {
        const x = MAIN_START_X + (JUNCTION_X - MAIN_START_X) * i / mainSteps;
        mainPts.push({ x, y: MAIN_Y, dist: x - MAIN_START_X, angle: 0 });
      }
      const sidingPts = [];
      for (let i = 0; i <= 14; i++) {
        const p = this.sampleMaintenanceSiding(i / 14);
        sidingPts.push({ ...p, dist: i * 18 });
      }
      this.drawTrackSegment(g, sidingPts, 10194555, 7293486, 8160138, 14);
      for (let b = 0; b < 3; b++) {
        this.drawBallast(g, this.branchSamples[b], 54);
      }
      this.drawBallast(g, mainPts, 54);
      for (let b = 0; b < 3; b++) {
        this.drawSleepers(g, this.branchSamples[b], 22, 42, 7);
      }
      this.drawSleepers(g, mainPts, 22, 42, 7);
      for (let b = 0; b < 3; b++) {
        this.drawRails(g, this.branchSamples[b], 15, 4937055, 13095644, 4.5);
      }
      this.drawRails(g, mainPts, 15, 4937055, 13095644, 4.5);
      g.fillStyle(4994851, 0.92);
      g.fillRoundedRect(JUNCTION_X - 24, MAIN_Y - 34, 62, 68, 10);
      g.lineStyle(3, 14198862, 1);
      g.strokeRoundedRect(JUNCTION_X - 24, MAIN_Y - 34, 62, 68, 10);
      g.fillStyle(16110722, 1);
      const rivets = [
        [JUNCTION_X - 15, MAIN_Y - 25],
        [JUNCTION_X + 29, MAIN_Y - 25],
        [JUNCTION_X - 15, MAIN_Y + 25],
        [JUNCTION_X + 29, MAIN_Y + 25]
      ];
      for (const [rx, ry] of rivets) {
        g.fillCircle(rx, ry, 3);
      }
    }
    /** Draw dynamic brass/gold rail highlight & animated switch tongues for the selected branch. */
    drawActiveSwitch(g, selectedBranch, pulseAlpha) {
      g.clear();
      if (selectedBranch === null || selectedBranch < 0 || selectedBranch > 2) {
        this.drawSwitchTongues(g, 1, 10134443);
        return;
      }
      const pts = this.branchSamples[selectedBranch];
      g.lineStyle(22, 16172115, 0.22 + pulseAlpha * 0.14);
      g.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) g.moveTo(p.x, p.y);
        else g.lineTo(p.x, p.y);
      });
      g.strokePath();
      this.drawRails(g, pts, 15, 12089884, 16770454, 4.5);
      this.drawSwitchTongues(g, selectedBranch, 16766315);
    }
    drawSwitchTongues(g, branch, color) {
      const target = this.branchSamples[branch][4];
      const angle = Math.atan2(target.y - MAIN_Y, target.x - JUNCTION_X);
      const len = 46;
      const nx = -Math.sin(angle) * 14;
      const ny = Math.cos(angle) * 14;
      g.lineStyle(5, 3876373, 0.9);
      g.lineBetween(JUNCTION_X - 10, MAIN_Y - 15, JUNCTION_X + Math.cos(angle) * len - nx, MAIN_Y + Math.sin(angle) * len - ny);
      g.lineBetween(JUNCTION_X - 10, MAIN_Y + 15, JUNCTION_X + Math.cos(angle) * len + nx, MAIN_Y + Math.sin(angle) * len + ny);
      g.lineStyle(3.2, color, 1);
      g.lineBetween(JUNCTION_X - 10, MAIN_Y - 15, JUNCTION_X + Math.cos(angle) * len - nx, MAIN_Y + Math.sin(angle) * len - ny);
      g.lineBetween(JUNCTION_X - 10, MAIN_Y + 15, JUNCTION_X + Math.cos(angle) * len + nx, MAIN_Y + Math.sin(angle) * len + ny);
    }
    drawTrackSegment(g, pts, ballastColor, sleeperColor, railColor, railOffset) {
      g.lineStyle(42, ballastColor, 0.72);
      g.beginPath();
      pts.forEach((p, i) => i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y));
      g.strokePath();
      this.drawSleepers(g, pts, 20, 34, 6, sleeperColor);
      this.drawRails(g, pts, railOffset, 4541524, railColor, 3.5);
    }
    drawBallast(g, pts, width) {
      g.lineStyle(width + 8, 1780757, 0.34);
      g.beginPath();
      pts.forEach((p, i) => i === 0 ? g.moveTo(p.x, p.y + 4) : g.lineTo(p.x, p.y + 4));
      g.strokePath();
      g.lineStyle(width, 10195069, 0.92);
      g.beginPath();
      pts.forEach((p, i) => i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y));
      g.strokePath();
      g.lineStyle(width - 14, 11905686, 0.75);
      g.beginPath();
      pts.forEach((p, i) => i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y));
      g.strokePath();
    }
    drawSleepers(g, pts, spacing, tieLength, tieThickness, color = 6044193) {
      const total = pts[pts.length - 1].dist;
      const half = tieLength / 2;
      for (let d = 10; d < total; d += spacing) {
        const p = this.sampleList(pts, d);
        const nx = -Math.sin(p.angle) * half;
        const ny = Math.cos(p.angle) * half;
        g.lineStyle(tieThickness, color, 1);
        g.lineBetween(p.x - nx, p.y - ny, p.x + nx, p.y + ny);
        g.lineStyle(2, 8278578, 0.75);
        g.lineBetween(p.x - nx * 0.85, p.y - ny * 0.85, p.x + nx * 0.85, p.y + ny * 0.85);
      }
    }
    drawRails(g, pts, offset, outerColor, innerColor, thickness) {
      for (const side of [-1, 1]) {
        g.lineStyle(thickness + 1.5, outerColor, 1);
        g.beginPath();
        pts.forEach((p, i) => {
          const ox = -Math.sin(p.angle) * offset * side;
          const oy = Math.cos(p.angle) * offset * side;
          if (i === 0) g.moveTo(p.x + ox, p.y + oy);
          else g.lineTo(p.x + ox, p.y + oy);
        });
        g.strokePath();
        g.lineStyle(thickness * 0.55, innerColor, 0.95);
        g.beginPath();
        pts.forEach((p, i) => {
          const ox = -Math.sin(p.angle) * offset * side;
          const oy = Math.cos(p.angle) * offset * side;
          if (i === 0) g.moveTo(p.x + ox, p.y + oy);
          else g.lineTo(p.x + ox, p.y + oy);
        });
        g.strokePath();
      }
    }
    sampleList(pts, dist) {
      let lo = 0;
      let hi = pts.length - 1;
      while (lo + 1 < hi) {
        const mid = lo + hi >> 1;
        if (pts[mid].dist <= dist) lo = mid;
        else hi = mid;
      }
      const a = pts[lo];
      const b = pts[hi];
      const t = (dist - a.dist) / Math.max(1e-4, b.dist - a.dist);
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        dist,
        angle: a.angle
      };
    }
  };

  // src/data/sightWords.ts
  var SIGHT_WORDS = [
    // Tier 1: Core K-G1 high-frequency irregular sight words
    {
      word: "said",
      prefix: "s",
      tricky: "ai",
      suffix: "d",
      tip: "'ai' makes the short 'e' sound here!",
      distractors: ["sand", "sad", "paid", "seed", "stay"],
      tier: 1
    },
    {
      word: "was",
      prefix: "w",
      tricky: "a",
      suffix: "s",
      tip: "The 'a' sounds like 'uh' and 's' sounds like 'z'!",
      distractors: ["saw", "has", "way", "wax", "wag"],
      tier: 1
    },
    {
      word: "they",
      prefix: "th",
      tricky: "ey",
      suffix: "",
      tip: "'ey' sounds like long 'a' in 'they'!",
      distractors: ["them", "then", "that", "this", "there"],
      tier: 1
    },
    {
      word: "where",
      prefix: "wh",
      tricky: "ere",
      suffix: "",
      tip: "'ere' sounds like 'air' in 'where'!",
      distractors: ["were", "when", "what", "here", "there"],
      tier: 1
    },
    {
      word: "come",
      prefix: "c",
      tricky: "o",
      suffix: "me",
      tip: "The 'o' makes a short 'u' sound, not long 'o'!",
      distractors: ["some", "home", "cone", "came", "comb"],
      tier: 1
    },
    {
      word: "some",
      prefix: "s",
      tricky: "o",
      suffix: "me",
      tip: "The 'o' sounds like 'uh', with a silent 'e'!",
      distractors: ["come", "same", "home", "soon", "sum"],
      tier: 1
    },
    {
      word: "does",
      prefix: "d",
      tricky: "oe",
      suffix: "s",
      tip: "'oe' makes the short 'u' sound in 'does'!",
      distractors: ["done", "goes", "dogs", "down", "door"],
      tier: 1
    },
    {
      word: "many",
      prefix: "m",
      tricky: "a",
      suffix: "ny",
      tip: "The 'a' sounds like short 'e' in 'many'!",
      distractors: ["make", "man", "may", "more", "any"],
      tier: 1
    },
    {
      word: "what",
      prefix: "wh",
      tricky: "a",
      suffix: "t",
      tip: "The 'a' makes a short 'u' sound in 'what'!",
      distractors: ["when", "that", "want", "with", "who"],
      tier: 1
    },
    {
      word: "who",
      prefix: "wh",
      tricky: "o",
      suffix: "",
      tip: "Silent 'w' and 'o' sounds like 'oo'!",
      distractors: ["how", "why", "what", "two", "now"],
      tier: 1
    },
    {
      word: "two",
      prefix: "t",
      tricky: "w",
      suffix: "o",
      tip: "The 'w' is silent \u2014 it sounds just like 'too'!",
      distractors: ["too", "to", "who", "tow", "ten"],
      tier: 1
    },
    {
      word: "once",
      prefix: "",
      tricky: "o",
      suffix: "nce",
      tip: "Starts with a sneaky 'w' sound even with no 'w'!",
      distractors: ["one", "only", "over", "open", "on"],
      tier: 1
    },
    {
      word: "gone",
      prefix: "g",
      tricky: "o",
      suffix: "ne",
      tip: "Short 'o' sound even with the silent 'e' at the end!",
      distractors: ["done", "good", "give", "goes", "bone"],
      tier: 1
    },
    {
      word: "walk",
      prefix: "w",
      tricky: "al",
      suffix: "k",
      tip: "The 'l' is silent \u2014 'al' sounds like 'aw'!",
      distractors: ["talk", "work", "wall", "want", "wake"],
      tier: 1
    },
    // Tier 2: G1-G2 high-frequency irregular sight words
    {
      word: "because",
      prefix: "bec",
      tricky: "au",
      suffix: "se",
      tip: "'au' sounds like 'uh' or 'aw' in 'because'!",
      distractors: ["before", "behind", "become", "between", "began"],
      tier: 2
    },
    {
      word: "through",
      prefix: "thr",
      tricky: "ough",
      suffix: "",
      tip: "'ough' makes a smooth 'oo' sound here!",
      distractors: ["though", "thought", "throw", "three", "threw"],
      tier: 2
    },
    {
      word: "enough",
      prefix: "en",
      tricky: "ough",
      suffix: "",
      tip: "'ough' sounds like 'uff' at the end of 'enough'!",
      distractors: ["every", "eight", "though", "tough", "early"],
      tier: 2
    },
    {
      word: "friend",
      prefix: "fr",
      tricky: "ie",
      suffix: "nd",
      tip: "'ie' makes a short 'e' sound \u2014 'i' before 'e'!",
      distractors: ["find", "first", "front", "from", "field"],
      tier: 2
    },
    {
      word: "could",
      prefix: "c",
      tricky: "oul",
      suffix: "d",
      tip: "Silent 'l'! 'oul' sounds like 'oo' in 'book'!",
      distractors: ["would", "should", "cold", "cloud", "called"],
      tier: 2
    },
    {
      word: "should",
      prefix: "sh",
      tricky: "oul",
      suffix: "d",
      tip: "Silent 'l' \u2014 rhymes with 'could' and 'would'!",
      distractors: ["could", "would", "shout", "showed", "shell"],
      tier: 2
    },
    {
      word: "would",
      prefix: "w",
      tricky: "oul",
      suffix: "d",
      tip: "Silent 'l'! Sounds just like 'wood'!",
      distractors: ["could", "should", "world", "words", "found"],
      tier: 2
    },
    {
      word: "know",
      prefix: "",
      tricky: "kn",
      suffix: "ow",
      tip: "Silent 'k' at the start \u2014 'kn' sounds like 'n'!",
      distractors: ["now", "knew", "new", "show", "snow"],
      tier: 2
    },
    {
      word: "laugh",
      prefix: "l",
      tricky: "augh",
      suffix: "",
      tip: "'gh' sounds like 'f' at the end of 'laugh'!",
      distractors: ["light", "large", "learn", "long", "caught"],
      tier: 2
    },
    {
      word: "people",
      prefix: "p",
      tricky: "eo",
      suffix: "ple",
      tip: "'eo' makes the long 'e' sound in 'people'!",
      distractors: ["please", "place", "purple", "paper", "pretty"],
      tier: 2
    },
    {
      word: "busy",
      prefix: "b",
      tricky: "u",
      suffix: "sy",
      tip: "The 'u' sounds like short 'i' in 'busy'!",
      distractors: ["buy", "best", "both", "body", "bury"],
      tier: 2
    },
    {
      word: "their",
      prefix: "th",
      tricky: "eir",
      suffix: "",
      tip: "'eir' sounds like 'air' \u2014 it means belonging to them!",
      distractors: ["there", "they", "these", "three", "thing"],
      tier: 2
    },
    {
      word: "eight",
      prefix: "",
      tricky: "eigh",
      suffix: "t",
      tip: "'eigh' makes the long 'a' sound with silent 'gh'!",
      distractors: ["night", "right", "light", "every", "earth"],
      tier: 2
    },
    {
      word: "talk",
      prefix: "t",
      tricky: "al",
      suffix: "k",
      tip: "Silent 'l' \u2014 'al' sounds like 'aw'!",
      distractors: ["walk", "take", "tall", "tell", "took"],
      tier: 2
    }
  ];
  function pickShiftWords(count) {
    const tier1 = SIGHT_WORDS.filter((w) => w.tier === 1).sort(() => Math.random() - 0.5);
    const tier2 = SIGHT_WORDS.filter((w) => w.tier === 2).sort(() => Math.random() - 0.5);
    const half = Math.floor(count / 2);
    const chosen = [];
    for (let i = 0; i < count; i++) {
      if (i < half && tier1.length > 0) {
        chosen.push(tier1.pop());
      } else if (tier2.length > 0) {
        chosen.push(tier2.pop());
      } else if (tier1.length > 0) {
        chosen.push(tier1.pop());
      }
    }
    return chosen;
  }
  function buildBranchOptions(target) {
    const pool = [...target.distractors].sort(() => Math.random() - 0.5);
    const chosenDistractors = pool.slice(0, 2);
    const words = [target.word, ...chosenDistractors];
    for (let i = words.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [words[i], words[j]] = [words[j], words[i]];
    }
    return {
      words,
      correctIndex: words.indexOf(target.word)
    };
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

  // src/audio/sfx.ts
  var SwitchyardAudio = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    speechAvailable = false;
    selectedVoice = null;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.24,
        sfxVolume: 0.72,
        muteStorageKey: "sight_word_switchyard_muted"
      });
      this.detectSpeech();
    }
    detectSpeech() {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        this.speechAvailable = false;
        return;
      }
      const synth = window.speechSynthesis;
      const pickVoice = () => {
        try {
          const voices = synth.getVoices();
          if (voices && voices.length > 0) {
            this.speechAvailable = true;
            this.selectedVoice = voices.find((v) => /^en[-_]US/i.test(v.lang) && !v.name.toLowerCase().includes("compact")) || voices.find((v) => /^en/i.test(v.lang)) || voices[0];
          }
        } catch {
          this.speechAvailable = false;
        }
      };
      pickVoice();
      try {
        synth.addEventListener?.("voiceschanged", pickVoice);
      } catch {
      }
    }
    isSpeechSupported() {
      return this.speechAvailable && typeof window !== "undefined" && "speechSynthesis" in window;
    }
    async unlockAndStartBgm() {
      await this.manager.unlock();
      if (!this.bgmLoaded) {
        this.bgmLoaded = true;
        await this.manager.load({ bgm: "assets/audio/bgm_switchyard.mp3" });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.24, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      if (muted && typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
        }
      }
      return muted;
    }
    /** Speak a sight word over the station PA via Web Speech API. Returns true if speech was queued. */
    announceWord(word, playChime = true) {
      if (playChime) {
        this.playPaChime();
      }
      if (this.manager.isMuted()) return false;
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
      try {
        const synth = window.speechSynthesis;
        synth.cancel();
        const utter = new SpeechSynthesisUtterance(word);
        utter.lang = "en-US";
        utter.rate = 0.85;
        utter.pitch = 1.05;
        utter.volume = 1;
        if (this.selectedVoice) {
          utter.voice = this.selectedVoice;
        }
        setTimeout(() => {
          if (!this.manager.isMuted()) {
            try {
              synth.speak(utter);
            } catch {
            }
          }
        }, playChime ? 260 : 40);
        return this.speechAvailable;
      } catch {
        return false;
      }
    }
    getSfxBus() {
      if (this.manager.isMuted()) return null;
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out) return null;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }
      return { ctx, out };
    }
    /** Cozy two-tone station PA chime (E5 -> C5) */
    playPaChime() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const notes = [
        { freq: 659.25, t: 0, dur: 0.24 },
        { freq: 523.25, t: 0.14, dur: 0.34 }
      ];
      for (const n of notes) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(n.freq, now + n.t);
        gain.gain.setValueAtTime(1e-3, now + n.t);
        gain.gain.linearRampToValueAtTime(0.22, now + n.t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + n.t + n.dur);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.dur + 0.02);
      }
    }
    /** Crisp mechanical brass lever track-click */
    playTrackClick() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.065);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.075);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.085);
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(980, now + 0.03);
      osc2.frequency.exponentialRampToValueAtTime(640, now + 0.09);
      gain2.gain.setValueAtTime(0.14, now + 0.03);
      gain2.gain.exponentialRampToValueAtTime(1e-3, now + 0.1);
      osc2.connect(gain2);
      gain2.connect(out);
      osc2.start(now + 0.03);
      osc2.stop(now + 0.11);
    }
    /** Cheerful brass two-tone steam whistle on correct switch */
    playSteamWhistle(sparkling = false) {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const blasts = [
        { start: 0, dur: 0.16 },
        { start: 0.21, dur: 0.34 }
      ];
      const chord = [587.33, 739.99, 880];
      for (const blast of blasts) {
        for (let i = 0; i < chord.length; i++) {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(chord[i] * 0.985, now + blast.start);
          osc.frequency.linearRampToValueAtTime(chord[i], now + blast.start + 0.04);
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(1600, now + blast.start);
          const amp = i === 0 ? 0.11 : 0.07;
          gain.gain.setValueAtTime(1e-3, now + blast.start);
          gain.gain.linearRampToValueAtTime(amp, now + blast.start + 0.025);
          gain.gain.setValueAtTime(amp * 0.85, now + blast.start + blast.dur - 0.05);
          gain.gain.exponentialRampToValueAtTime(1e-3, now + blast.start + blast.dur);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(out);
          osc.start(now + blast.start);
          osc.stop(now + blast.start + blast.dur + 0.02);
        }
      }
      if (sparkling) {
        const sparkleNotes = [1046.5, 1318.5, 1567.98];
        sparkleNotes.forEach((freq, idx) => {
          const t = now + 0.28 + idx * 0.07;
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(1e-3, t);
          g.gain.linearRampToValueAtTime(0.14, t + 0.015);
          g.gain.exponentialRampToValueAtTime(1e-3, t + 0.22);
          osc.connect(g);
          g.connect(out);
          osc.start(t);
          osc.stop(t + 0.24);
        });
      }
    }
    /** Gentle brake hiss + friendly maintenance trolley brass bell on miss */
    playTrolleyBell() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.28);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const hp = ctx.createBiquadFilter();
      hp.type = "bandpass";
      hp.frequency.setValueAtTime(2200, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.14, now);
      nGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.28);
      noise.connect(hp);
      hp.connect(nGain);
      nGain.connect(out);
      noise.start(now);
      [0.08, 0.24].forEach((offset) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1174.66, now + offset);
        g.gain.setValueAtTime(1e-3, now + offset);
        g.gain.linearRampToValueAtTime(0.18, now + offset + 0.01);
        g.gain.exponentialRampToValueAtTime(1e-3, now + offset + 0.3);
        osc.connect(g);
        g.connect(out);
        osc.start(now + offset);
        osc.stop(now + offset + 0.32);
      });
    }
    /** Cozy fanfare for Shift Complete */
    playShiftComplete() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const t = now + i * 0.11;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(1e-3, t);
        g.gain.linearRampToValueAtTime(0.2, t + 0.02);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.38);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.4);
      });
    }
  };

  // src/scenes/SwitchyardScene.ts
  var DEFAULT_RECORDS = {
    highScore: 0,
    bestStreak: 0,
    shiftsCompleted: 0
  };
  var SHIFT_TOTAL_TRAINS = 12;
  var STREAK_SPARKLE_THRESHOLD = 3;
  var SwitchyardScene = class extends import_phaser2.default.Scene {
    audio;
    tracks;
    // Persistent lifetime records
    records = { ...DEFAULT_RECORDS };
    unsubscribeAutoSave = null;
    // World display objects
    activeTrackGfx;
    junctionLever;
    junctionLamps = [];
    branchSigns = [];
    // Train & trolley entities
    locomotive;
    car1;
    car2;
    trolley;
    // Particles
    steamPuffs = [];
    sparkles = [];
    steamTimer = 0;
    sparkleTimer = 0;
    // Screen-space HUD (scrollFactor 0)
    hudRoot;
    scorePlate;
    scoreText;
    trainText;
    paBanner;
    paBg;
    paLabel;
    paSubLabel;
    paHitZone;
    streakPlate;
    streakBg;
    streakText;
    doubleBadgeText;
    muteBtn;
    muteIconText;
    // Maintenance review modal (in-canvas cozy wooden card)
    reviewCard;
    reviewWordPrefix;
    reviewWordTricky;
    reviewWordSuffix;
    reviewTrickyBg;
    reviewTipText;
    // Gameplay state
    shiftQueue = [];
    currentEntry = SIGHT_WORDS[0];
    missedWords = [];
    trainDist = 0;
    trainSpeed = 105;
    activeBranch = 1;
    trolleyT = 0;
    maintenanceTimer = 0;
    pulseTime = 0;
    paReplayCount = 0;
    captionVisible = false;
    isPaused = false;
    lastGamepadButtons = [];
    // Title-screen live background train loop
    titleTrainDist = 0;
    // Resize listener ref for clean teardown
    resizeHandler = null;
    gameState = {
      screen: "title",
      mode: "shift",
      score: 0,
      lives: 3,
      streak: 0,
      bestStreak: 0,
      doublePoints: false,
      trainNumber: 0,
      totalTrains: SHIFT_TOTAL_TRAINS,
      correctCount: 0,
      missedCount: 0,
      selectedBranch: null,
      correctBranch: 1,
      targetWord: "",
      branchWords: ["", "", ""],
      phase: "idle",
      muted: false,
      player: { x: JUNCTION_X, y: MAIN_Y, selectedBranch: null }
    };
    // DOM callbacks wired from main.ts
    onReady;
    onShiftComplete;
    constructor() {
      super({ key: "SwitchyardScene" });
    }
    preload() {
      this.load.image("tabletop_bg", "assets/backgrounds/tabletop_bg.png");
      this.load.image("locomotive", "assets/sprites/locomotive.png");
      this.load.image("freight_car", "assets/sprites/freight_car.png");
      this.load.image("sparkling_car", "assets/sprites/sparkling_car.png");
      this.load.image("maintenance_trolley", "assets/sprites/maintenance_trolley.png");
      this.load.image("pine_tree", "assets/sprites/pine_tree.png");
      this.load.image("station_building", "assets/sprites/station_building.png");
    }
    create() {
      this.steamPuffs = [];
      this.sparkles = [];
      this.branchSigns = [];
      this.junctionLamps = [];
      this.isPaused = false;
      this.pulseTime = 0;
      this.titleTrainDist = 80;
      if (!this.audio) {
        this.audio = new SwitchyardAudio();
      }
      this.tracks = new TrackGeometry();
      this.gameState.muted = this.audio.isMuted();
      this.ensureParticleTextures();
      this.buildWorld();
      this.buildTrainEntities();
      this.buildBranchSigns();
      this.buildHud();
      this.buildMaintenanceCard();
      this.bindInputs();
      this.applyLayout(this.scale.width, this.scale.height);
      this.resizeHandler = (size) => {
        this.applyLayout(size.width, size.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = null;
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
      });
      void this.hydrateRecords();
    }
    async hydrateRecords() {
      try {
        const saved = await loadState("switchyard_records", DEFAULT_RECORDS);
        this.records = {
          highScore: Number.isFinite(saved?.highScore) ? Math.max(0, saved.highScore) : 0,
          bestStreak: Number.isFinite(saved?.bestStreak) ? Math.max(0, saved.bestStreak) : 0,
          shiftsCompleted: Number.isFinite(saved?.shiftsCompleted) ? Math.max(0, saved.shiftsCompleted) : 0
        };
      } catch {
        this.records = { ...DEFAULT_RECORDS };
      }
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          switchyard_records: {
            highScore: Math.max(this.records.highScore, this.gameState.score),
            bestStreak: Math.max(this.records.bestStreak, this.gameState.bestStreak),
            shiftsCompleted: this.records.shiftsCompleted
          }
        }),
        { intervalMs: 12e3 }
      );
      this.onReady?.(this.records);
    }
    ensureParticleTextures() {
      if (!this.textures.exists("steam_puff")) {
        const c = this.textures.createCanvas("steam_puff", 64, 64);
        if (c) {
          const ctx = c.getContext();
          const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
          grad.addColorStop(0, "rgba(255, 252, 244, 0.95)");
          grad.addColorStop(0.6, "rgba(244, 240, 232, 0.7)");
          grad.addColorStop(1, "rgba(244, 240, 232, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 64, 64);
          c.refresh();
        }
      }
      if (!this.textures.exists("gold_star")) {
        const c = this.textures.createCanvas("gold_star", 32, 32);
        if (c) {
          const ctx = c.getContext();
          ctx.translate(16, 16);
          ctx.fillStyle = "#ffe97d";
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const r = i % 2 === 0 ? 13 : 5;
            const a = i * Math.PI / 4;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
          c.refresh();
        }
      }
    }
    buildWorld() {
      const bg = this.add.image(WORLD_W / 2, WORLD_H / 2, "tabletop_bg");
      bg.setDisplaySize(WORLD_W, WORLD_H);
      bg.setDepth(0);
      const staticTracks = this.add.graphics();
      staticTracks.setDepth(5);
      this.tracks.drawStaticTracks(staticTracks);
      this.activeTrackGfx = this.add.graphics();
      this.activeTrackGfx.setDepth(6);
      this.tracks.drawActiveSwitch(this.activeTrackGfx, null, 0);
      const platGfx = this.add.graphics();
      platGfx.setDepth(7);
      platGfx.fillStyle(2233868, 0.35);
      platGfx.fillRoundedRect(104, 256, 254, 66, 8);
      platGfx.fillStyle(12157513, 1);
      platGfx.fillRoundedRect(100, 250, 252, 64, 8);
      platGfx.lineStyle(3, 7291937, 1);
      platGfx.strokeRoundedRect(100, 250, 252, 64, 8);
      platGfx.lineStyle(1.5, 9132076, 0.65);
      for (let x = 122; x < 346; x += 22) {
        platGfx.lineBetween(x, 253, x, 311);
      }
      platGfx.fillStyle(15909449, 0.9);
      platGfx.fillRect(106, 304, 240, 5);
      const station = this.add.image(226, 178, "station_building");
      station.setScale(0.56);
      station.setDepth(12);
      const depotLabel = this.add.text(226, 280, "SWITCHYARD DEPOT", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "15px",
        color: "#3a1f0e",
        stroke: "#f8e3b8",
        strokeThickness: 3
      });
      depotLabel.setOrigin(0.5);
      depotLabel.setDepth(13);
      this.buildJunctionControlBox();
      const treePlacements = [
        { x: 96, y: 120, scale: 0.44, rot: 0.2 },
        { x: 376, y: 122, scale: 0.38, rot: 1.4 },
        { x: 545, y: 112, scale: 0.35, rot: 2.6 },
        { x: 1188, y: 108, scale: 0.42, rot: 0.7 },
        { x: 114, y: 588, scale: 0.46, rot: 1.9 },
        { x: 560, y: 618, scale: 0.38, rot: 0.5 },
        { x: 1192, y: 616, scale: 0.42, rot: 2.1 },
        { x: 1195, y: 274, scale: 0.27, rot: 1.1 },
        { x: 1195, y: 446, scale: 0.27, rot: 2.8 }
      ];
      for (const tp of treePlacements) {
        const shadow = this.add.ellipse(tp.x + 6, tp.y + 8, 190 * tp.scale, 180 * tp.scale, 1451537, 0.32);
        shadow.setDepth(10);
        const tree = this.add.image(tp.x, tp.y, "pine_tree");
        tree.setScale(tp.scale);
        tree.setRotation(tp.rot);
        tree.setDepth(11);
      }
    }
    buildJunctionControlBox() {
      const bx = JUNCTION_X + 6;
      const by = MAIN_Y + 62;
      const box = this.add.graphics();
      box.setDepth(14);
      box.fillStyle(2627339, 0.45);
      box.fillRoundedRect(bx - 36, by - 20, 76, 46, 10);
      box.fillStyle(7160354, 1);
      box.fillRoundedRect(bx - 38, by - 24, 76, 46, 10);
      box.lineStyle(3, 14198862, 1);
      box.strokeRoundedRect(bx - 38, by - 24, 76, 46, 10);
      this.junctionLamps = [];
      for (let i = 0; i < 3; i++) {
        const lamp = this.add.circle(bx - 22 + i * 22, by + 10, 5.5, 3877918);
        lamp.setStrokeStyle(1.5, 14198862);
        lamp.setDepth(15);
        this.junctionLamps.push(lamp);
      }
      this.junctionLever = this.add.container(bx, by - 8);
      this.junctionLever.setDepth(16);
      const arm = this.add.rectangle(0, -12, 6, 26, 14659408);
      arm.setStrokeStyle(1.5, 7029016);
      const knob = this.add.circle(0, -25, 7, 12070436);
      knob.setStrokeStyle(2, 16111242);
      const pivot = this.add.circle(0, 0, 5, 10054951);
      this.junctionLever.add([arm, knob, pivot]);
    }
    buildTrainEntities() {
      this.car2 = this.add.image(-300, MAIN_Y, "sparkling_car");
      this.car2.setScale(0.41);
      this.car2.setDepth(18);
      this.car2.setVisible(false);
      this.car1 = this.add.image(-200, MAIN_Y, "freight_car");
      this.car1.setScale(0.39);
      this.car1.setDepth(19);
      this.car1.setVisible(true);
      this.locomotive = this.add.image(-100, MAIN_Y, "locomotive");
      this.locomotive.setScale(0.42);
      this.locomotive.setDepth(20);
      const startPose = this.tracks.sampleMaintenanceSiding(0);
      this.trolley = this.add.image(startPose.x, startPose.y, "maintenance_trolley");
      this.trolley.setScale(0.34);
      this.trolley.setRotation(startPose.angle);
      this.trolley.setDepth(17);
    }
    buildBranchSigns() {
      for (let i = 0; i < 3; i++) {
        const sy = BRANCH_YS[i];
        const container = this.add.container(SIGN_X, sy);
        container.setDepth(25);
        const boardBg = this.add.graphics();
        const leverHandle = this.add.container(-126, 0);
        const leverBase = this.add.circle(0, 0, 12, 7226144);
        leverBase.setStrokeStyle(2.5, 15055196);
        const leverRod = this.add.rectangle(0, -14, 6, 26, 15120460);
        leverRod.setStrokeStyle(1.5, 6043156);
        const leverKnob = this.add.circle(0, -28, 9, 12071720);
        leverKnob.setStrokeStyle(2, 16770204);
        leverHandle.add([leverRod, leverKnob, leverBase]);
        leverHandle.setRotation(-0.45);
        const lamp = this.add.circle(110, 0, 9, 4666146);
        lamp.setStrokeStyle(2, 14198862);
        const keyBadgeText = this.add.text(-94, 0, `${i + 1}`, {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: "22px",
          color: "#fff6df",
          stroke: "#4e2912",
          strokeThickness: 4
        });
        keyBadgeText.setOrigin(0.5);
        const demoWords = ["because", "through", "enough"];
        const wordText = this.add.text(4, 0, demoWords[i] ?? "because", {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "30px",
          fontStyle: "bold",
          color: "#2c1709"
        });
        wordText.setOrigin(0.5);
        const hitZone = this.add.zone(-4, 0, 290, 96);
        hitZone.setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", () => {
          this.selectBranch(i);
        });
        hitZone.on("pointerover", () => {
          if (this.gameState.screen === "playing" && this.gameState.phase === "approaching") {
            this.tweens.add({
              targets: container,
              scaleX: 1.04,
              scaleY: 1.04,
              duration: 90,
              ease: "Quad.easeOut"
            });
          }
        });
        hitZone.on("pointerout", () => {
          this.tweens.add({
            targets: container,
            scaleX: 1,
            scaleY: 1,
            duration: 90,
            ease: "Quad.easeOut"
          });
        });
        container.add([boardBg, leverHandle, lamp, keyBadgeText, wordText, hitZone]);
        const signUI = {
          index: i,
          container,
          boardBg,
          leverHandle,
          lamp,
          wordText,
          keyBadgeText,
          hitZone
        };
        this.drawSignBoard(signUI, "idle");
        this.branchSigns.push(signUI);
      }
    }
    drawSignBoard(sign, state) {
      const g = sign.boardBg;
      g.clear();
      const w = 252;
      const h = 76;
      const x = -w / 2;
      const y = -h / 2;
      g.fillStyle(5385748, 1);
      g.fillRoundedRect(x + 22, y - 9, 14, h + 18, 4);
      g.fillRoundedRect(x + w - 36, y - 9, 14, h + 18, 4);
      g.lineStyle(1.5, 14198862, 0.8);
      g.strokeRoundedRect(x + 22, y - 9, 14, h + 18, 4);
      g.strokeRoundedRect(x + w - 36, y - 9, 14, h + 18, 4);
      g.fillStyle(1773574, 0.42);
      g.fillRoundedRect(x + 4, y + 6, w, h, 14);
      const borderCol = state === "correct" ? 3116870 : state === "selected" ? 15775026 : state === "hint" ? 5025616 : 7225890;
      g.fillStyle(borderCol, 1);
      g.fillRoundedRect(x, y, w, h, 14);
      const fillCol = state === "correct" ? 15268324 : state === "selected" ? 16774084 : state === "hint" ? 15530726 : 16511190;
      g.fillStyle(fillCol, 1);
      g.fillRoundedRect(x + 6, y + 6, w - 12, h - 12, 10);
      g.lineStyle(2, state === "selected" ? 13929751 : 13014603, 0.9);
      g.strokeRoundedRect(x + 6, y + 6, w - 12, h - 12, 10);
      g.fillStyle(state === "selected" ? 12858920 : 8080422, 1);
      g.fillCircle(-94, 0, 19);
      g.lineStyle(2, 15911019, 1);
      g.strokeCircle(-94, 0, 19);
      if (state === "correct" || state === "hint") {
        sign.lamp.setFillStyle(4972651);
      } else if (state === "selected") {
        sign.lamp.setFillStyle(16765516);
      } else {
        sign.lamp.setFillStyle(4666146);
      }
    }
    buildHud() {
      this.hudRoot = this.add.container(0, 0);
      this.hudRoot.setDepth(100);
      this.scorePlate = this.add.container(0, 0);
      const scoreBg = this.add.graphics();
      scoreBg.fillStyle(3809554, 0.92);
      scoreBg.fillRoundedRect(0, 0, 186, 56, 14);
      scoreBg.lineStyle(3, 14198862, 1);
      scoreBg.strokeRoundedRect(0, 0, 186, 56, 14);
      this.scoreText = this.add.text(14, 7, "SCORE: 0", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "21px",
        color: "#ffefc7"
      });
      this.trainText = this.add.text(14, 32, "Train 1 / 12", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "14px",
        color: "#e8c996"
      });
      this.scorePlate.add([scoreBg, this.scoreText, this.trainText]);
      this.paBanner = this.add.container(0, 0);
      this.paBg = this.add.graphics();
      this.drawPaBannerBg(false);
      this.paLabel = this.add.text(0, -8, "\u{1F50A}  Replay PA", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "20px",
        color: "#fff6de"
      });
      this.paLabel.setOrigin(0.5);
      this.paSubLabel = this.add.text(0, 14, "Listen & flip the matching track!", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "13px",
        color: "#f5d79b"
      });
      this.paSubLabel.setOrigin(0.5);
      this.paHitZone = this.add.zone(0, 0, 290, 56);
      this.paHitZone.setInteractive({ useHandCursor: true });
      this.paHitZone.on("pointerdown", () => {
        this.replayPA();
      });
      this.paBanner.add([this.paBg, this.paLabel, this.paSubLabel, this.paHitZone]);
      this.streakPlate = this.add.container(0, 0);
      this.streakBg = this.add.graphics();
      this.drawStreakBg(false);
      this.streakText = this.add.text(92, 17, "STREAK: 0", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "20px",
        color: "#ffefc7"
      });
      this.streakText.setOrigin(0.5);
      this.doubleBadgeText = this.add.text(92, 40, "3+ for 2\xD7 Freight", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "12px",
        color: "#e8c996"
      });
      this.doubleBadgeText.setOrigin(0.5);
      this.streakPlate.add([this.streakBg, this.streakText, this.doubleBadgeText]);
      this.muteBtn = this.add.container(0, 0);
      const muteBg = this.add.graphics();
      muteBg.fillStyle(3809554, 0.92);
      muteBg.fillRoundedRect(-24, -24, 48, 48, 12);
      muteBg.lineStyle(3, 14198862, 1);
      muteBg.strokeRoundedRect(-24, -24, 48, 48, 12);
      this.muteIconText = this.add.text(0, 0, this.gameState.muted ? "\u{1F507}" : "\u{1F50A}", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "22px",
        color: "#fff6de"
      });
      this.muteIconText.setOrigin(0.5);
      const muteHit = this.add.zone(0, 0, 50, 50);
      muteHit.setInteractive({ useHandCursor: true });
      muteHit.on("pointerdown", () => {
        const muted = this.audio.toggleMute();
        this.gameState.muted = muted;
        this.muteIconText.setText(muted ? "\u{1F507}" : "\u{1F50A}");
      });
      this.muteBtn.add([muteBg, this.muteIconText, muteHit]);
      for (const plate of [this.scorePlate, this.paBanner, this.streakPlate, this.muteBtn]) {
        plate.setDepth(100);
        plate.setVisible(false);
      }
    }
    setHudVisible(visible) {
      this.scorePlate.setVisible(visible);
      this.paBanner.setVisible(visible);
      this.streakPlate.setVisible(visible);
      this.muteBtn.setVisible(visible);
    }
    drawPaBannerBg(highlight) {
      this.paBg.clear();
      const w = 290;
      const h = 56;
      this.paBg.fillStyle(highlight ? 10234657 : 6037527, 0.96);
      this.paBg.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
      this.paBg.lineStyle(3, highlight ? 16769674 : 14198862, 1);
      this.paBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);
    }
    drawStreakBg(sparkling) {
      this.streakBg.clear();
      this.streakBg.fillStyle(sparkling ? 10183698 : 3809554, 0.94);
      this.streakBg.fillRoundedRect(0, 0, 184, 56, 14);
      this.streakBg.lineStyle(3, sparkling ? 16770168 : 14198862, 1);
      this.streakBg.strokeRoundedRect(0, 0, 184, 56, 14);
    }
    buildMaintenanceCard() {
      this.reviewCard = this.add.container(WORLD_W / 2, 238);
      this.reviewCard.setDepth(60);
      const cardBg = this.add.graphics();
      cardBg.fillStyle(2035976, 0.45);
      cardBg.fillRoundedRect(-256, -86, 520, 180, 20);
      cardBg.fillStyle(16511191, 1);
      cardBg.fillRoundedRect(-260, -90, 520, 180, 20);
      cardBg.lineStyle(5, 8080422, 1);
      cardBg.strokeRoundedRect(-260, -90, 520, 180, 20);
      cardBg.lineStyle(2, 14198862, 1);
      cardBg.strokeRoundedRect(-253, -83, 506, 166, 15);
      const header = this.add.text(0, -64, "Maintenance Stop \u2014 Spot the Tricky Letters!", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "20px",
        color: "#8c2b20"
      });
      header.setOrigin(0.5);
      this.reviewTrickyBg = this.add.graphics();
      const wordStyle = {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "46px",
        fontStyle: "bold",
        color: "#341c0d"
      };
      this.reviewWordPrefix = this.add.text(0, -10, "", wordStyle).setOrigin(0, 0.5);
      this.reviewWordTricky = this.add.text(0, -10, "", {
        ...wordStyle,
        color: "#6e2108"
      }).setOrigin(0, 0.5);
      this.reviewWordSuffix = this.add.text(0, -10, "", wordStyle).setOrigin(0, 0.5);
      this.reviewTipText = this.add.text(0, 38, "", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "18px",
        color: "#4f301a",
        align: "center",
        wordWrap: { width: 470 }
      });
      this.reviewTipText.setOrigin(0.5);
      const continuePrompt = this.add.text(0, 70, "Tap card or press Space to keep rolling", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "13px",
        color: "#8a623f"
      });
      continuePrompt.setOrigin(0.5);
      const hit = this.add.zone(0, 0, 520, 180);
      hit.setInteractive({ useHandCursor: true });
      hit.on("pointerdown", () => {
        if (this.gameState.phase === "maintenance") {
          this.finishMaintenanceStop();
        }
      });
      this.reviewCard.add([
        cardBg,
        header,
        this.reviewTrickyBg,
        this.reviewWordPrefix,
        this.reviewWordTricky,
        this.reviewWordSuffix,
        this.reviewTipText,
        continuePrompt,
        hit
      ]);
      this.reviewCard.setVisible(false);
    }
    bindInputs() {
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown-ONE", () => this.selectBranch(0));
      kb.on("keydown-TWO", () => this.selectBranch(1));
      kb.on("keydown-THREE", () => this.selectBranch(2));
      kb.on("keydown-NUMPAD_ONE", () => this.selectBranch(0));
      kb.on("keydown-NUMPAD_TWO", () => this.selectBranch(1));
      kb.on("keydown-NUMPAD_THREE", () => this.selectBranch(2));
      kb.on("keydown-UP", () => {
        if (this.gameState.screen !== "playing" || this.gameState.phase !== "approaching") return;
        const cur = this.gameState.selectedBranch ?? 1;
        this.selectBranch(Math.max(0, cur - 1));
      });
      kb.on("keydown-DOWN", () => {
        if (this.gameState.screen !== "playing" || this.gameState.phase !== "approaching") return;
        const cur = this.gameState.selectedBranch ?? 1;
        this.selectBranch(Math.min(2, cur + 1));
      });
      kb.on("keydown-R", () => {
        if (this.gameState.screen === "playing") this.replayPA();
      });
      kb.on("keydown-M", () => {
        const muted = this.audio.toggleMute();
        this.gameState.muted = muted;
        this.muteIconText.setText(muted ? "\u{1F507}" : "\u{1F50A}");
      });
      kb.on("keydown-SPACE", () => {
        if (this.gameState.phase === "maintenance") {
          this.finishMaintenanceStop();
        } else if (this.gameState.screen === "playing") {
          this.replayPA();
        }
      });
      kb.on("keydown-ENTER", () => {
        if (this.gameState.phase === "maintenance") {
          this.finishMaintenanceStop();
        }
      });
    }
    applyLayout(viewW, viewH) {
      const cam = this.cameras.main;
      if (!cam) return;
      const zoom = Math.min(viewW / WORLD_W, viewH / WORLD_H);
      cam.setZoom(zoom);
      cam.centerOn(WORLD_W / 2, WORLD_H / 2);
      const topY = 12;
      this.scorePlate.setScale(1);
      this.scorePlate.setPosition(22, topY);
      this.paBanner.setScale(1);
      this.paBanner.setPosition(WORLD_W / 2, topY + 28);
      this.muteBtn.setScale(1);
      this.muteBtn.setPosition(WORLD_W - 44, topY + 28);
      this.streakPlate.setScale(1);
      this.streakPlate.setPosition(WORLD_W - 44 - 36 - 184, topY);
    }
    /** Start a new Express Shift or Endless run. */
    startGame(mode = "shift") {
      void this.audio.unlockAndStartBgm();
      this.gameState.screen = "playing";
      this.gameState.mode = mode;
      this.gameState.score = 0;
      this.gameState.lives = 3;
      this.gameState.streak = 0;
      this.gameState.bestStreak = 0;
      this.gameState.doublePoints = false;
      this.gameState.trainNumber = 0;
      this.gameState.totalTrains = mode === "shift" ? SHIFT_TOTAL_TRAINS : 999;
      this.gameState.correctCount = 0;
      this.gameState.missedCount = 0;
      this.gameState.selectedBranch = null;
      this.gameState.phase = "idle";
      this.missedWords = [];
      this.shiftQueue = pickShiftWords(SHIFT_TOTAL_TRAINS);
      this.reviewCard.setVisible(false);
      this.setHudVisible(true);
      this.isPaused = false;
      this.updateHud();
      this.dispatchNextTrain();
    }
    pauseGame() {
      this.isPaused = true;
    }
    resumeGame() {
      this.isPaused = false;
    }
    speakWord(word) {
      void this.audio.unlockAndStartBgm();
      this.audio.announceWord(word, false);
    }
    replayPA() {
      if (this.gameState.screen !== "playing" || !this.gameState.targetWord) return;
      void this.audio.unlockAndStartBgm();
      this.paReplayCount++;
      const spoke = this.audio.announceWord(this.gameState.targetWord, true);
      if (!spoke || this.paReplayCount >= 2) {
        this.captionVisible = true;
      }
      this.updatePaBannerText();
      this.pulsePaBanner();
    }
    selectBranch(index) {
      if (index < 0 || index > 2) return;
      if (this.gameState.screen !== "playing" || this.gameState.phase !== "approaching") return;
      void this.audio.unlockAndStartBgm();
      this.gameState.selectedBranch = index;
      this.gameState.player.selectedBranch = index;
      this.activeBranch = index;
      this.audio.playTrackClick();
      try {
        navigator.vibrate?.(12);
      } catch {
      }
      for (let i = 0; i < 3; i++) {
        const sign = this.branchSigns[i];
        this.drawSignBoard(sign, i === index ? "selected" : "idle");
        this.tweens.add({
          targets: sign.leverHandle,
          rotation: i === index ? 0.52 : -0.45,
          duration: 140,
          ease: "Back.easeOut"
        });
      }
      const leverAngles = [-0.62, 0, 0.62];
      this.tweens.add({
        targets: this.junctionLever,
        rotation: leverAngles[index],
        duration: 140,
        ease: "Back.easeOut"
      });
      this.junctionLamps.forEach((lamp, i) => {
        lamp.setFillStyle(i === index ? 16765516 : 3877918);
      });
      this.tracks.drawActiveSwitch(this.activeTrackGfx, index, 0.5);
    }
    dispatchNextTrain() {
      if (this.gameState.mode === "shift" && this.gameState.trainNumber >= SHIFT_TOTAL_TRAINS) {
        this.completeShift();
        return;
      }
      this.gameState.trainNumber++;
      if (this.shiftQueue.length === 0) {
        this.shiftQueue = pickShiftWords(SHIFT_TOTAL_TRAINS);
      }
      this.currentEntry = this.shiftQueue.shift();
      const { words, correctIndex } = buildBranchOptions(this.currentEntry);
      this.gameState.targetWord = this.currentEntry.word;
      this.gameState.branchWords = words;
      this.gameState.correctBranch = correctIndex;
      this.gameState.selectedBranch = null;
      this.gameState.player.selectedBranch = null;
      this.gameState.phase = "approaching";
      this.paReplayCount = 0;
      this.captionVisible = !this.audio.isSpeechSupported();
      for (let i = 0; i < 3; i++) {
        const sign = this.branchSigns[i];
        sign.wordText.setText(words[i]);
        sign.wordText.setFontSize(words[i].length >= 7 ? "29px" : "34px");
        this.drawSignBoard(sign, "idle");
        sign.leverHandle.setRotation(-0.45);
      }
      this.junctionLever.setRotation(0);
      this.junctionLamps.forEach((l) => l.setFillStyle(3877918));
      this.tracks.drawActiveSwitch(this.activeTrackGfx, null, 0);
      const streakBoost = Math.min(this.gameState.streak, 6) * 11;
      this.trainSpeed = 104 + streakBoost;
      this.trainDist = 40;
      this.activeBranch = 1;
      this.updateTrainCars();
      this.positionTrainAt(this.trainDist, 1);
      const spoke = this.audio.announceWord(this.currentEntry.word, true);
      if (!spoke) {
        this.captionVisible = true;
      }
      this.updatePaBannerText();
      this.pulsePaBanner();
      this.updateHud();
    }
    updateTrainCars() {
      const streak = this.gameState.streak;
      const isSparkling = streak >= STREAK_SPARKLE_THRESHOLD;
      this.gameState.doublePoints = isSparkling;
      if (isSparkling) {
        this.car1.setTexture("sparkling_car");
        this.car1.setScale(0.41);
        this.car1.setVisible(true);
        this.car2.setVisible(streak >= 6);
      } else {
        this.car1.setTexture("freight_car");
        this.car1.setScale(0.39);
        this.car1.setVisible(true);
        this.car2.setVisible(false);
      }
    }
    updatePaBannerText() {
      if (this.captionVisible && this.gameState.targetWord) {
        this.paLabel.setText(`\u{1F50A}  PA: "${this.gameState.targetWord}"`);
        this.paSubLabel.setText("Tap here to hear again \xB7 Flip matching lever");
      } else {
        this.paLabel.setText("\u{1F50A}  Replay PA");
        this.paSubLabel.setText("Listen carefully & flip the matching track!");
      }
    }
    pulsePaBanner() {
      this.drawPaBannerBg(true);
      this.tweens.add({
        targets: this.paBanner,
        scaleX: this.paBanner.scaleX * 1.06,
        scaleY: this.paBanner.scaleY * 1.06,
        duration: 140,
        yoyo: true,
        ease: "Sine.easeInOut",
        onComplete: () => {
          this.drawPaBannerBg(false);
        }
      });
    }
    updateHud() {
      this.scoreText.setText(`SCORE: ${this.gameState.score}`);
      if (this.gameState.mode === "shift") {
        this.trainText.setText(`Train ${Math.min(this.gameState.trainNumber, SHIFT_TOTAL_TRAINS)} / ${SHIFT_TOTAL_TRAINS}`);
      } else {
        this.trainText.setText(`Endless #${this.gameState.trainNumber}`);
      }
      const sparkling = this.gameState.doublePoints;
      this.drawStreakBg(sparkling);
      this.streakText.setText(sparkling ? `\u2605 STREAK: ${this.gameState.streak}` : `STREAK: ${this.gameState.streak}`);
      this.doubleBadgeText.setText(sparkling ? "2\xD7 SPARKLING FREIGHT!" : "3+ for 2\xD7 Freight");
      this.doubleBadgeText.setColor(sparkling ? "#fff3a8" : "#e8c996");
    }
    evaluateJunctionArrival() {
      const picked = this.gameState.selectedBranch;
      const correct = this.gameState.correctBranch;
      if (picked === correct) {
        this.gameState.correctCount++;
        this.gameState.streak++;
        this.gameState.bestStreak = Math.max(this.gameState.bestStreak, this.gameState.streak);
        this.updateTrainCars();
        const basePts = 100;
        const mult = this.gameState.doublePoints ? 2 : 1;
        const earned = basePts * mult;
        this.gameState.score += earned;
        this.gameState.phase = "departing";
        this.activeBranch = correct;
        this.drawSignBoard(this.branchSigns[correct], "correct");
        this.audio.playSteamWhistle(this.gameState.doublePoints);
        this.spawnSparkleBurst(SIGN_X, BRANCH_YS[correct], this.gameState.doublePoints ? 22 : 12);
        this.showFloatingPoints(
          JUNCTION_X + 60,
          MAIN_Y - 56,
          this.gameState.doublePoints ? `+${earned} (2\xD7!)` : `+${earned}`,
          this.gameState.doublePoints ? "#ffe46b" : "#b7ff9e"
        );
        this.trainSpeed = Math.max(360, this.trainSpeed * 2.9);
        this.updateHud();
      } else {
        this.gameState.missedCount++;
        this.gameState.streak = 0;
        this.gameState.doublePoints = false;
        this.gameState.phase = "maintenance";
        this.maintenanceTimer = 3.5;
        if (!this.missedWords.some((w) => w.word === this.currentEntry.word)) {
          this.missedWords.push(this.currentEntry);
        }
        this.updateTrainCars();
        this.updateHud();
        this.audio.playTrolleyBell();
        this.drawSignBoard(this.branchSigns[correct], "hint");
        this.tracks.drawActiveSwitch(this.activeTrackGfx, correct, 0.4);
        this.showMaintenanceCard(this.currentEntry);
        this.audio.announceWord(this.currentEntry.word, false);
      }
    }
    showMaintenanceCard(entry) {
      this.reviewWordPrefix.setText(entry.prefix);
      this.reviewWordTricky.setText(entry.tricky);
      this.reviewWordSuffix.setText(entry.suffix);
      this.reviewTipText.setText(entry.tip);
      const wPre = this.reviewWordPrefix.width;
      const wTri = this.reviewWordTricky.width;
      const wSuf = this.reviewWordSuffix.width;
      const padX = 8;
      const totalW = wPre + wTri + wSuf + padX * 2;
      const startX = -totalW / 2;
      this.reviewWordPrefix.setPosition(startX, -10);
      this.reviewWordTricky.setPosition(startX + wPre + padX, -10);
      this.reviewWordSuffix.setPosition(startX + wPre + padX + wTri + padX, -10);
      this.reviewTrickyBg.clear();
      this.reviewTrickyBg.fillStyle(16763719, 1);
      this.reviewTrickyBg.fillRoundedRect(
        startX + wPre + 2,
        -38,
        wTri + padX * 2 - 4,
        56,
        10
      );
      this.reviewTrickyBg.lineStyle(2.5, 12085268, 1);
      this.reviewTrickyBg.strokeRoundedRect(
        startX + wPre + 2,
        -38,
        wTri + padX * 2 - 4,
        56,
        10
      );
      this.reviewCard.setScale(0.86);
      this.reviewCard.setVisible(true);
      this.tweens.add({
        targets: this.reviewCard,
        scaleX: 1,
        scaleY: 1,
        duration: 180,
        ease: "Back.easeOut"
      });
    }
    finishMaintenanceStop() {
      if (this.gameState.phase !== "maintenance") return;
      this.reviewCard.setVisible(false);
      this.gameState.phase = "departing";
      this.activeBranch = this.gameState.correctBranch;
      this.gameState.selectedBranch = this.activeBranch;
      this.trainSpeed = 290;
      this.audio.playTrackClick();
    }
    completeShift() {
      this.gameState.screen = "gameover";
      this.gameState.phase = "complete";
      this.setHudVisible(false);
      this.reviewCard.setVisible(false);
      const total = Math.max(1, this.gameState.correctCount + this.gameState.missedCount);
      const accuracy = Math.round(this.gameState.correctCount / total * 100);
      this.records.highScore = Math.max(this.records.highScore, this.gameState.score);
      this.records.bestStreak = Math.max(this.records.bestStreak, this.gameState.bestStreak);
      this.records.shiftsCompleted += 1;
      void saveState("switchyard_records", this.records);
      this.audio.playShiftComplete();
      this.onShiftComplete?.({
        score: this.gameState.score,
        accuracy,
        bestStreak: this.gameState.bestStreak,
        missedWords: [...this.missedWords],
        highScore: this.records.highScore,
        mode: this.gameState.mode
      });
    }
    showFloatingPoints(x, y, label, color) {
      const txt = this.add.text(x, y, label, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "34px",
        color,
        stroke: "#331708",
        strokeThickness: 6
      });
      txt.setOrigin(0.5);
      txt.setDepth(55);
      this.tweens.add({
        targets: txt,
        y: y - 58,
        alpha: 0,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    positionTrainAt(dist, branch) {
      const locoPose = this.tracks.sampleRoute(dist, branch);
      this.locomotive.setPosition(locoPose.x, locoPose.y);
      this.locomotive.setRotation(locoPose.angle);
      this.gameState.player.x = Math.round(locoPose.x);
      this.gameState.player.y = Math.round(locoPose.y);
      const carSpacing = 124;
      if (this.car1.visible) {
        const p1 = this.tracks.sampleRoute(dist - carSpacing, branch);
        this.car1.setPosition(p1.x, p1.y);
        this.car1.setRotation(p1.angle);
      }
      if (this.car2.visible) {
        const p2 = this.tracks.sampleRoute(dist - carSpacing * 2, branch);
        this.car2.setPosition(p2.x, p2.y);
        this.car2.setRotation(p2.angle);
      }
    }
    spawnSteamPuff() {
      const sx = this.locomotive.x + Math.cos(this.locomotive.rotation) * 39;
      const sy = this.locomotive.y + Math.sin(this.locomotive.rotation) * 39;
      const sprite = this.add.image(sx, sy, "steam_puff");
      sprite.setDepth(28);
      sprite.setAlpha(0.82);
      sprite.setScale(0.28);
      this.steamPuffs.push({
        sprite,
        vx: -18 + (Math.random() - 0.5) * 16,
        vy: -22 + (Math.random() - 0.5) * 14,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.35,
        startScale: 0.28,
        endScale: 0.85 + Math.random() * 0.25
      });
    }
    spawnSparkleBurst(x, y, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const spd = 65 + Math.random() * 145;
        const sprite = this.add.image(x, y, "gold_star");
        sprite.setDepth(45);
        sprite.setScale(0.45 + Math.random() * 0.45);
        sprite.setTint(i % 2 === 0 ? 16770155 : 16757575);
        this.sparkles.push({
          sprite,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
          rotSpeed: (Math.random() - 0.5) * 8
        });
      }
    }
    pollHardwareGamepad() {
      if (this.gameState.screen !== "playing") return;
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads.find((p) => p && p.connected);
      if (!pad) return;
      const pressed = pad.buttons.map((b) => b.pressed);
      const justPressed = (idx) => pressed[idx] && !this.lastGamepadButtons[idx];
      if (this.gameState.phase === "maintenance") {
        if (justPressed(0) || justPressed(1)) {
          this.finishMaintenanceStop();
        }
      } else if (this.gameState.phase === "approaching") {
        if (justPressed(12) || justPressed(3)) this.selectBranch(0);
        else if (justPressed(15) || justPressed(0) || justPressed(2)) this.selectBranch(1);
        else if (justPressed(13) || justPressed(1)) this.selectBranch(2);
        else if (justPressed(4) || justPressed(5)) this.replayPA();
      }
      this.lastGamepadButtons = pressed;
    }
    update(_time, deltaMs) {
      if (this.isPaused) return;
      const dt = Math.min(deltaMs / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    /** Deterministic fixed-timestep simulation step (also called by window.game.sim). */
    stepSimulation(dt) {
      this.pulseTime += dt;
      this.pollHardwareGamepad();
      for (let i = this.steamPuffs.length - 1; i >= 0; i--) {
        const p = this.steamPuffs[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.sprite.destroy();
          this.steamPuffs.splice(i, 1);
          continue;
        }
        const u = p.life / p.maxLife;
        p.sprite.x += p.vx * dt;
        p.sprite.y += p.vy * dt;
        p.sprite.setScale(p.startScale + (p.endScale - p.startScale) * u);
        p.sprite.setAlpha(0.75 * (1 - u));
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          s.sprite.destroy();
          this.sparkles.splice(i, 1);
          continue;
        }
        const u = s.life / s.maxLife;
        s.sprite.x += s.vx * dt;
        s.sprite.y += s.vy * dt;
        s.vx *= 0.96;
        s.vy *= 0.96;
        s.sprite.rotation += s.rotSpeed * dt;
        s.sprite.setAlpha(1 - u);
      }
      if (this.gameState.screen !== "playing") {
        this.titleTrainDist += 110 * dt;
        const maxRoute = this.tracks.getMainLength() + this.tracks.getBranchLength(1) + 120;
        if (this.titleTrainDist > maxRoute) {
          this.titleTrainDist = 0;
        }
        this.positionTrainAt(this.titleTrainDist, 1);
        this.steamTimer += dt;
        if (this.steamTimer >= 0.24) {
          this.steamTimer = 0;
          this.spawnSteamPuff();
        }
        return;
      }
      if (this.gameState.selectedBranch !== null && this.gameState.phase === "approaching") {
        const pulse = 0.5 + 0.5 * Math.sin(this.pulseTime * 6);
        this.tracks.drawActiveSwitch(this.activeTrackGfx, this.gameState.selectedBranch, pulse);
      }
      const targetTrolleyT = this.gameState.phase === "maintenance" ? 0.92 : 0;
      this.trolleyT += (targetTrolleyT - this.trolleyT) * Math.min(1, dt * 6);
      const tPose = this.tracks.sampleMaintenanceSiding(this.trolleyT);
      this.trolley.setPosition(tPose.x, tPose.y);
      this.trolley.setRotation(tPose.angle);
      if (this.gameState.phase === "approaching") {
        this.trainDist += this.trainSpeed * dt;
        const junctionDist = this.tracks.getMainLength();
        if (this.trainDist >= junctionDist) {
          this.trainDist = junctionDist;
          this.positionTrainAt(this.trainDist, this.activeBranch);
          this.evaluateJunctionArrival();
        } else {
          this.positionTrainAt(this.trainDist, 1);
        }
        this.steamTimer += dt;
        if (this.steamTimer >= 0.19) {
          this.steamTimer = 0;
          this.spawnSteamPuff();
        }
        if (this.gameState.doublePoints && this.car1.visible) {
          this.sparkleTimer += dt;
          if (this.sparkleTimer >= 0.12) {
            this.sparkleTimer = 0;
            const sp = this.add.image(
              this.car1.x + (Math.random() - 0.5) * 44,
              this.car1.y + (Math.random() - 0.5) * 28,
              "gold_star"
            );
            sp.setDepth(26);
            sp.setScale(0.35 + Math.random() * 0.25);
            this.sparkles.push({
              sprite: sp,
              vx: -25 + (Math.random() - 0.5) * 20,
              vy: (Math.random() - 0.5) * 24,
              life: 0,
              maxLife: 0.48,
              rotSpeed: 5
            });
          }
        }
      } else if (this.gameState.phase === "maintenance") {
        this.maintenanceTimer -= dt;
        if (this.maintenanceTimer <= 0) {
          this.finishMaintenanceStop();
        }
      } else if (this.gameState.phase === "departing") {
        this.trainDist += this.trainSpeed * dt;
        this.positionTrainAt(this.trainDist, this.activeBranch);
        this.steamTimer += dt;
        if (this.steamTimer >= 0.11) {
          this.steamTimer = 0;
          this.spawnSteamPuff();
        }
        const exitDist = this.tracks.getMainLength() + (BRANCH_END_X - JUNCTION_X) + 180;
        if (this.trainDist >= exitDist) {
          this.dispatchNextTrain();
        }
      }
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 1500))
        ]);
      } catch {
      }
    }
    const titleModal = document.getElementById("title-modal");
    const summaryModal = document.getElementById("summary-modal");
    const playBtn = document.getElementById("play-btn");
    const replayBtn = document.getElementById("replay-btn");
    const modeShiftBtn = document.getElementById("mode-shift-btn");
    const modeEndlessBtn = document.getElementById("mode-endless-btn");
    const controlsHint = document.getElementById("controls-hint");
    const titleHighScore = document.getElementById("title-highscore");
    const statScore = document.getElementById("stat-score");
    const statAccuracy = document.getElementById("stat-accuracy");
    const statStreak = document.getElementById("stat-streak");
    const reviewChips = document.getElementById("review-chips");
    const summaryHeading = document.getElementById("summary-heading");
    let selectedMode = "shift";
    if (window.matchMedia?.("(pointer: coarse)").matches) {
      controlsHint.textContent = "Tap a wooden sight-word sign to flip the track lever!";
    }
    const setMode = (mode) => {
      selectedMode = mode;
      modeShiftBtn.classList.toggle("active", mode === "shift");
      modeEndlessBtn.classList.toggle("active", mode === "endless");
    };
    modeShiftBtn.addEventListener("click", () => setMode("shift"));
    modeEndlessBtn.addEventListener("click", () => setMode("endless"));
    const scene = new SwitchyardScene();
    const game = new import_phaser3.default.Game({
      type: import_phaser3.default.AUTO,
      parent: "game-container",
      backgroundColor: "#4e311d",
      scale: {
        mode: import_phaser3.default.Scale.RESIZE,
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
    const launchPlay = (mode = selectedMode) => {
      titleModal.classList.add("hidden");
      summaryModal.classList.add("hidden");
      scene.startGame(mode);
    };
    scene.onReady = (records) => {
      playBtn.disabled = false;
      playBtn.textContent = "Start Shift";
      if (records.highScore > 0) {
        titleHighScore.textContent = `Best Score: ${records.highScore} \xB7 Best Streak: ${records.bestStreak}`;
      } else {
        titleHighScore.textContent = "";
      }
    };
    scene.onShiftComplete = (summary) => {
      statScore.textContent = String(summary.score);
      statAccuracy.textContent = `${summary.accuracy}%`;
      statStreak.textContent = String(summary.bestStreak);
      if (summary.accuracy >= 90) {
        summaryHeading.textContent = "Master Stationmaster!";
      } else if (summary.accuracy >= 70) {
        summaryHeading.textContent = "Great Switching!";
      } else {
        summaryHeading.textContent = "Nice Practice Shift!";
      }
      reviewChips.innerHTML = "";
      if (summary.missedWords.length === 0) {
        const perfect = document.createElement("div");
        perfect.className = "perfect-note";
        perfect.textContent = "Perfect shift! Every express train stayed right on track!";
        reviewChips.appendChild(perfect);
      } else {
        summary.missedWords.forEach((entry) => {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "review-chip";
          chip.innerHTML = `\u{1F50A} <span>${entry.prefix}<span class="tricky-highlight">${entry.tricky}</span>${entry.suffix}</span>`;
          chip.addEventListener("click", () => scene.speakWord(entry.word));
          reviewChips.appendChild(chip);
        });
      }
      summaryModal.classList.remove("hidden");
    };
    playBtn.addEventListener("click", () => launchPlay(selectedMode));
    replayBtn.addEventListener("click", () => launchPlay(selectedMode));
    window.game = {
      get state() {
        return scene.gameState;
      },
      sim(seconds) {
        const step = 1 / 60;
        const steps = Math.max(1, Math.round(seconds / step));
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(step);
        }
      },
      pause() {
        scene.pauseGame();
      },
      resume() {
        scene.resumeGame();
      },
      selectBranch(index) {
        scene.selectBranch(index);
      },
      replayPA() {
        scene.replayPA();
      },
      startGame(mode) {
        launchPlay(mode ?? selectedMode);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVZvenM0Si9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvU3dpdGNoeWFyZFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3RyYWNrL1RyYWNrR2VvbWV0cnkudHMiLCAiLi4vc3JjL2RhdGEvc2lnaHRXb3Jkcy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby9zZngudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU3dpdGNoeWFyZFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvU3dpdGNoeWFyZFNjZW5lJztcbmltcG9ydCB0eXBlIHsgR2FtZU1vZGUsIFBlcnNpc3RlbnRSZWNvcmRzLCBTaWdodFdvcmRFbnRyeSB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBvZmZsaW5lIE9GTCBmb250cyBiZWZvcmUgcmVuZGVyaW5nIFBoYXNlciBjYW52YXMgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDE1MDApKSxcbiAgICAgIF0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCB3aXRoIGZhbGxiYWNrIGZvbnRzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgdGl0bGVNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1tb2RhbCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBjb25zdCBzdW1tYXJ5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1tb2RhbCcpIGFzIEhUTUxEaXZFbGVtZW50O1xuICBjb25zdCBwbGF5QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYXktYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIGNvbnN0IHJlcGxheUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXBsYXktYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIGNvbnN0IG1vZGVTaGlmdEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RlLXNoaWZ0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBjb25zdCBtb2RlRW5kbGVzc0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RlLWVuZGxlc3MtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIGNvbnN0IGNvbnRyb2xzSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9scy1oaW50JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIGNvbnN0IHRpdGxlSGlnaFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWhpZ2hzY29yZScpIGFzIEhUTUxEaXZFbGVtZW50O1xuXG4gIGNvbnN0IHN0YXRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXNjb3JlJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIGNvbnN0IHN0YXRBY2N1cmFjeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWFjY3VyYWN5JykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIGNvbnN0IHN0YXRTdHJlYWsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1zdHJlYWsnKSBhcyBIVE1MRGl2RWxlbWVudDtcbiAgY29uc3QgcmV2aWV3Q2hpcHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmV2aWV3LWNoaXBzJykgYXMgSFRNTERpdkVsZW1lbnQ7XG4gIGNvbnN0IHN1bW1hcnlIZWFkaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktaGVhZGluZycpIGFzIEhUTUxIZWFkaW5nRWxlbWVudDtcblxuICBsZXQgc2VsZWN0ZWRNb2RlOiBHYW1lTW9kZSA9ICdzaGlmdCc7XG5cbiAgLy8gVG91Y2gtYXdhcmUgY29udHJvbCBwcm9tcHRcbiAgaWYgKHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcykge1xuICAgIGNvbnRyb2xzSGludC50ZXh0Q29udGVudCA9ICdUYXAgYSB3b29kZW4gc2lnaHQtd29yZCBzaWduIHRvIGZsaXAgdGhlIHRyYWNrIGxldmVyISc7XG4gIH1cblxuICBjb25zdCBzZXRNb2RlID0gKG1vZGU6IEdhbWVNb2RlKSA9PiB7XG4gICAgc2VsZWN0ZWRNb2RlID0gbW9kZTtcbiAgICBtb2RlU2hpZnRCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgbW9kZSA9PT0gJ3NoaWZ0Jyk7XG4gICAgbW9kZUVuZGxlc3NCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgbW9kZSA9PT0gJ2VuZGxlc3MnKTtcbiAgfTtcbiAgbW9kZVNoaWZ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gc2V0TW9kZSgnc2hpZnQnKSk7XG4gIG1vZGVFbmRsZXNzQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gc2V0TW9kZSgnZW5kbGVzcycpKTtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBTd2l0Y2h5YXJkU2NlbmUoKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzRlMzExZCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtzY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmNhbnZhcz8uYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICBjb25zdCBsYXVuY2hQbGF5ID0gKG1vZGU6IEdhbWVNb2RlID0gc2VsZWN0ZWRNb2RlKSA9PiB7XG4gICAgdGl0bGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBzdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgc2NlbmUuc3RhcnRHYW1lKG1vZGUpO1xuICB9O1xuXG4gIHNjZW5lLm9uUmVhZHkgPSAocmVjb3JkczogUGVyc2lzdGVudFJlY29yZHMpID0+IHtcbiAgICBwbGF5QnRuLmRpc2FibGVkID0gZmFsc2U7XG4gICAgcGxheUJ0bi50ZXh0Q29udGVudCA9ICdTdGFydCBTaGlmdCc7XG4gICAgaWYgKHJlY29yZHMuaGlnaFNjb3JlID4gMCkge1xuICAgICAgdGl0bGVIaWdoU2NvcmUudGV4dENvbnRlbnQgPSBgQmVzdCBTY29yZTogJHtyZWNvcmRzLmhpZ2hTY29yZX0gXHUwMEI3IEJlc3QgU3RyZWFrOiAke3JlY29yZHMuYmVzdFN0cmVha31gO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aXRsZUhpZ2hTY29yZS50ZXh0Q29udGVudCA9ICcnO1xuICAgIH1cbiAgfTtcblxuICBzY2VuZS5vblNoaWZ0Q29tcGxldGUgPSAoc3VtbWFyeSkgPT4ge1xuICAgIHN0YXRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzdW1tYXJ5LnNjb3JlKTtcbiAgICBzdGF0QWNjdXJhY3kudGV4dENvbnRlbnQgPSBgJHtzdW1tYXJ5LmFjY3VyYWN5fSVgO1xuICAgIHN0YXRTdHJlYWsudGV4dENvbnRlbnQgPSBTdHJpbmcoc3VtbWFyeS5iZXN0U3RyZWFrKTtcblxuICAgIGlmIChzdW1tYXJ5LmFjY3VyYWN5ID49IDkwKSB7XG4gICAgICBzdW1tYXJ5SGVhZGluZy50ZXh0Q29udGVudCA9ICdNYXN0ZXIgU3RhdGlvbm1hc3RlciEnO1xuICAgIH0gZWxzZSBpZiAoc3VtbWFyeS5hY2N1cmFjeSA+PSA3MCkge1xuICAgICAgc3VtbWFyeUhlYWRpbmcudGV4dENvbnRlbnQgPSAnR3JlYXQgU3dpdGNoaW5nISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN1bW1hcnlIZWFkaW5nLnRleHRDb250ZW50ID0gJ05pY2UgUHJhY3RpY2UgU2hpZnQhJztcbiAgICB9XG5cbiAgICByZXZpZXdDaGlwcy5pbm5lckhUTUwgPSAnJztcbiAgICBpZiAoc3VtbWFyeS5taXNzZWRXb3Jkcy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnN0IHBlcmZlY3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHBlcmZlY3QuY2xhc3NOYW1lID0gJ3BlcmZlY3Qtbm90ZSc7XG4gICAgICBwZXJmZWN0LnRleHRDb250ZW50ID0gJ1BlcmZlY3Qgc2hpZnQhIEV2ZXJ5IGV4cHJlc3MgdHJhaW4gc3RheWVkIHJpZ2h0IG9uIHRyYWNrISc7XG4gICAgICByZXZpZXdDaGlwcy5hcHBlbmRDaGlsZChwZXJmZWN0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgc3VtbWFyeS5taXNzZWRXb3Jkcy5mb3JFYWNoKChlbnRyeTogU2lnaHRXb3JkRW50cnkpID0+IHtcbiAgICAgICAgY29uc3QgY2hpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBjaGlwLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgY2hpcC5jbGFzc05hbWUgPSAncmV2aWV3LWNoaXAnO1xuICAgICAgICBjaGlwLmlubmVySFRNTCA9IGBcdUQ4M0RcdUREMEEgPHNwYW4+JHtlbnRyeS5wcmVmaXh9PHNwYW4gY2xhc3M9XCJ0cmlja3ktaGlnaGxpZ2h0XCI+JHtlbnRyeS50cmlja3l9PC9zcGFuPiR7ZW50cnkuc3VmZml4fTwvc3Bhbj5gO1xuICAgICAgICBjaGlwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gc2NlbmUuc3BlYWtXb3JkKGVudHJ5LndvcmQpKTtcbiAgICAgICAgcmV2aWV3Q2hpcHMuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBzdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH07XG5cbiAgcGxheUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGxhdW5jaFBsYXkoc2VsZWN0ZWRNb2RlKSk7XG4gIHJlcGxheUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGxhdW5jaFBsYXkoc2VsZWN0ZWRNb2RlKSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGRlYnVnZ2luZ1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2NlbmUuZ2FtZVN0YXRlO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gc3RlcCkpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNjZW5lLnN0ZXBTaW11bGF0aW9uKHN0ZXApO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzY2VuZS5wYXVzZUdhbWUoKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHNjZW5lLnJlc3VtZUdhbWUoKTtcbiAgICB9LFxuICAgIHNlbGVjdEJyYW5jaChpbmRleDogbnVtYmVyKSB7XG4gICAgICBzY2VuZS5zZWxlY3RCcmFuY2goaW5kZXgpO1xuICAgIH0sXG4gICAgcmVwbGF5UEEoKSB7XG4gICAgICBzY2VuZS5yZXBsYXlQQSgpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKG1vZGU/OiBHYW1lTW9kZSkge1xuICAgICAgbGF1bmNoUGxheShtb2RlID8/IHNlbGVjdGVkTW9kZSk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7XG4gIEJSQU5DSF9FTkRfWCxcbiAgQlJBTkNIX1lTLFxuICBKVU5DVElPTl9YLFxuICBNQUlOX1ksXG4gIFNJR05fWCxcbiAgVHJhY2tHZW9tZXRyeSxcbiAgV09STERfSCxcbiAgV09STERfVyxcbn0gZnJvbSAnLi4vdHJhY2svVHJhY2tHZW9tZXRyeSc7XG5pbXBvcnQge1xuICBTSUdIVF9XT1JEUyxcbiAgYnVpbGRCcmFuY2hPcHRpb25zLFxuICBwaWNrU2hpZnRXb3Jkcyxcbn0gZnJvbSAnLi4vZGF0YS9zaWdodFdvcmRzJztcbmltcG9ydCB7IFN3aXRjaHlhcmRBdWRpbyB9IGZyb20gJy4uL2F1ZGlvL3NmeCc7XG5pbXBvcnQgdHlwZSB7XG4gIEdhbWVNb2RlLFxuICBQZXJzaXN0ZW50UmVjb3JkcyxcbiAgU2lnaHRXb3JkRW50cnksXG4gIFN3aXRjaHlhcmRTdGF0ZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1JFQ09SRFM6IFBlcnNpc3RlbnRSZWNvcmRzID0ge1xuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG4gIHNoaWZ0c0NvbXBsZXRlZDogMCxcbn07XG5cbmNvbnN0IFNISUZUX1RPVEFMX1RSQUlOUyA9IDEyO1xuY29uc3QgU1RSRUFLX1NQQVJLTEVfVEhSRVNIT0xEID0gMztcblxuaW50ZXJmYWNlIEJyYW5jaFNpZ25VSSB7XG4gIGluZGV4OiBudW1iZXI7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgYm9hcmRCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsZXZlckhhbmRsZTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgbGFtcDogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgd29yZFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBrZXlCYWRnZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbn1cblxuaW50ZXJmYWNlIFN0ZWFtUHVmZiB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc3RhcnRTY2FsZTogbnVtYmVyO1xuICBlbmRTY2FsZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3BhcmtsZVBhcnRpY2xlIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICByb3RTcGVlZDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgU3dpdGNoeWFyZFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBhdWRpbyE6IFN3aXRjaHlhcmRBdWRpbztcbiAgcHJpdmF0ZSB0cmFja3MhOiBUcmFja0dlb21ldHJ5O1xuXG4gIC8vIFBlcnNpc3RlbnQgbGlmZXRpbWUgcmVjb3Jkc1xuICBwcml2YXRlIHJlY29yZHM6IFBlcnNpc3RlbnRSZWNvcmRzID0geyAuLi5ERUZBVUxUX1JFQ09SRFMgfTtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICAvLyBXb3JsZCBkaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBhY3RpdmVUcmFja0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBqdW5jdGlvbkxldmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBqdW5jdGlvbkxhbXBzOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjW10gPSBbXTtcbiAgcHJpdmF0ZSBicmFuY2hTaWduczogQnJhbmNoU2lnblVJW10gPSBbXTtcblxuICAvLyBUcmFpbiAmIHRyb2xsZXkgZW50aXRpZXNcbiAgcHJpdmF0ZSBsb2NvbW90aXZlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNhcjEhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2FyMiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0cm9sbGV5ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIC8vIFBhcnRpY2xlc1xuICBwcml2YXRlIHN0ZWFtUHVmZnM6IFN0ZWFtUHVmZltdID0gW107XG4gIHByaXZhdGUgc3BhcmtsZXM6IFNwYXJrbGVQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgc3RlYW1UaW1lciA9IDA7XG4gIHByaXZhdGUgc3BhcmtsZVRpbWVyID0gMDtcblxuICAvLyBTY3JlZW4tc3BhY2UgSFVEIChzY3JvbGxGYWN0b3IgMClcbiAgcHJpdmF0ZSBodWRSb290ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzY29yZVBsYXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0cmFpblRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIHBhQmFubmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBwYUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBhTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwYVN1YkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGFIaXRab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG5cbiAgcHJpdmF0ZSBzdHJlYWtQbGF0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3RyZWFrQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3RyZWFrVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRvdWJsZUJhZGdlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgbXV0ZUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUljb25UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gTWFpbnRlbmFuY2UgcmV2aWV3IG1vZGFsIChpbi1jYW52YXMgY296eSB3b29kZW4gY2FyZClcbiAgcHJpdmF0ZSByZXZpZXdDYXJkITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByZXZpZXdXb3JkUHJlZml4ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmV2aWV3V29yZFRyaWNreSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJldmlld1dvcmRTdWZmaXghOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByZXZpZXdUcmlja3lCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByZXZpZXdUaXBUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gR2FtZXBsYXkgc3RhdGVcbiAgcHJpdmF0ZSBzaGlmdFF1ZXVlOiBTaWdodFdvcmRFbnRyeVtdID0gW107XG4gIHByaXZhdGUgY3VycmVudEVudHJ5OiBTaWdodFdvcmRFbnRyeSA9IFNJR0hUX1dPUkRTWzBdO1xuICBwcml2YXRlIG1pc3NlZFdvcmRzOiBTaWdodFdvcmRFbnRyeVtdID0gW107XG4gIHByaXZhdGUgdHJhaW5EaXN0ID0gMDtcbiAgcHJpdmF0ZSB0cmFpblNwZWVkID0gMTA1O1xuICBwcml2YXRlIGFjdGl2ZUJyYW5jaCA9IDE7XG4gIHByaXZhdGUgdHJvbGxleVQgPSAwO1xuICBwcml2YXRlIG1haW50ZW5hbmNlVGltZXIgPSAwO1xuICBwcml2YXRlIHB1bHNlVGltZSA9IDA7XG4gIHByaXZhdGUgcGFSZXBsYXlDb3VudCA9IDA7XG4gIHByaXZhdGUgY2FwdGlvblZpc2libGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG5cbiAgLy8gVGl0bGUtc2NyZWVuIGxpdmUgYmFja2dyb3VuZCB0cmFpbiBsb29wXG4gIHByaXZhdGUgdGl0bGVUcmFpbkRpc3QgPSAwO1xuXG4gIC8vIFJlc2l6ZSBsaXN0ZW5lciByZWYgZm9yIGNsZWFuIHRlYXJkb3duXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcjogKChzaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIHB1YmxpYyBnYW1lU3RhdGU6IFN3aXRjaHlhcmRTdGF0ZSA9IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgbW9kZTogJ3NoaWZ0JyxcbiAgICBzY29yZTogMCxcbiAgICBsaXZlczogMyxcbiAgICBzdHJlYWs6IDAsXG4gICAgYmVzdFN0cmVhazogMCxcbiAgICBkb3VibGVQb2ludHM6IGZhbHNlLFxuICAgIHRyYWluTnVtYmVyOiAwLFxuICAgIHRvdGFsVHJhaW5zOiBTSElGVF9UT1RBTF9UUkFJTlMsXG4gICAgY29ycmVjdENvdW50OiAwLFxuICAgIG1pc3NlZENvdW50OiAwLFxuICAgIHNlbGVjdGVkQnJhbmNoOiBudWxsLFxuICAgIGNvcnJlY3RCcmFuY2g6IDEsXG4gICAgdGFyZ2V0V29yZDogJycsXG4gICAgYnJhbmNoV29yZHM6IFsnJywgJycsICcnXSxcbiAgICBwaGFzZTogJ2lkbGUnLFxuICAgIG11dGVkOiBmYWxzZSxcbiAgICBwbGF5ZXI6IHsgeDogSlVOQ1RJT05fWCwgeTogTUFJTl9ZLCBzZWxlY3RlZEJyYW5jaDogbnVsbCB9LFxuICB9O1xuXG4gIC8vIERPTSBjYWxsYmFja3Mgd2lyZWQgZnJvbSBtYWluLnRzXG4gIHB1YmxpYyBvblJlYWR5PzogKHJlY29yZHM6IFBlcnNpc3RlbnRSZWNvcmRzKSA9PiB2b2lkO1xuICBwdWJsaWMgb25TaGlmdENvbXBsZXRlPzogKHN1bW1hcnk6IHtcbiAgICBzY29yZTogbnVtYmVyO1xuICAgIGFjY3VyYWN5OiBudW1iZXI7XG4gICAgYmVzdFN0cmVhazogbnVtYmVyO1xuICAgIG1pc3NlZFdvcmRzOiBTaWdodFdvcmRFbnRyeVtdO1xuICAgIGhpZ2hTY29yZTogbnVtYmVyO1xuICAgIG1vZGU6IEdhbWVNb2RlO1xuICB9KSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnU3dpdGNoeWFyZFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGFibGV0b3BfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3RhYmxldG9wX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbG9jb21vdGl2ZScsICdhc3NldHMvc3ByaXRlcy9sb2NvbW90aXZlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZnJlaWdodF9jYXInLCAnYXNzZXRzL3Nwcml0ZXMvZnJlaWdodF9jYXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcGFya2xpbmdfY2FyJywgJ2Fzc2V0cy9zcHJpdGVzL3NwYXJrbGluZ19jYXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtYWludGVuYW5jZV90cm9sbGV5JywgJ2Fzc2V0cy9zcHJpdGVzL21haW50ZW5hbmNlX3Ryb2xsZXkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwaW5lX3RyZWUnLCAnYXNzZXRzL3Nwcml0ZXMvcGluZV90cmVlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3RhdGlvbl9idWlsZGluZycsICdhc3NldHMvc3ByaXRlcy9zdGF0aW9uX2J1aWxkaW5nLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIHN0YXRlIGNsZWFubHlcbiAgICB0aGlzLnN0ZWFtUHVmZnMgPSBbXTtcbiAgICB0aGlzLnNwYXJrbGVzID0gW107XG4gICAgdGhpcy5icmFuY2hTaWducyA9IFtdO1xuICAgIHRoaXMuanVuY3Rpb25MYW1wcyA9IFtdO1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnB1bHNlVGltZSA9IDA7XG4gICAgdGhpcy50aXRsZVRyYWluRGlzdCA9IDgwO1xuXG4gICAgaWYgKCF0aGlzLmF1ZGlvKSB7XG4gICAgICB0aGlzLmF1ZGlvID0gbmV3IFN3aXRjaHlhcmRBdWRpbygpO1xuICAgIH1cbiAgICB0aGlzLnRyYWNrcyA9IG5ldyBUcmFja0dlb21ldHJ5KCk7XG4gICAgdGhpcy5nYW1lU3RhdGUubXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcblxuICAgIHRoaXMuZW5zdXJlUGFydGljbGVUZXh0dXJlcygpO1xuICAgIHRoaXMuYnVpbGRXb3JsZCgpO1xuICAgIHRoaXMuYnVpbGRUcmFpbkVudGl0aWVzKCk7XG4gICAgdGhpcy5idWlsZEJyYW5jaFNpZ25zKCk7XG4gICAgdGhpcy5idWlsZEh1ZCgpO1xuICAgIHRoaXMuYnVpbGRNYWludGVuYW5jZUNhcmQoKTtcbiAgICB0aGlzLmJpbmRJbnB1dHMoKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgY2FtZXJhICsgSFVEIGxheW91dFxuICAgIHRoaXMuYXBwbHlMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChzaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmFwcGx5TGF5b3V0KHNpemUud2lkdGgsIHNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKSB7XG4gICAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSgpO1xuICAgICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBudWxsO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCByZWNvcmRzIGFzeW5jaHJvbm91c2x5XG4gICAgdm9pZCB0aGlzLmh5ZHJhdGVSZWNvcmRzKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVSZWNvcmRzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxQZXJzaXN0ZW50UmVjb3Jkcz4oJ3N3aXRjaHlhcmRfcmVjb3JkcycsIERFRkFVTFRfUkVDT1JEUyk7XG4gICAgICB0aGlzLnJlY29yZHMgPSB7XG4gICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHNhdmVkPy5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgc2F2ZWQuaGlnaFNjb3JlKSA6IDAsXG4gICAgICAgIGJlc3RTdHJlYWs6IE51bWJlci5pc0Zpbml0ZShzYXZlZD8uYmVzdFN0cmVhaykgPyBNYXRoLm1heCgwLCBzYXZlZC5iZXN0U3RyZWFrKSA6IDAsXG4gICAgICAgIHNoaWZ0c0NvbXBsZXRlZDogTnVtYmVyLmlzRmluaXRlKHNhdmVkPy5zaGlmdHNDb21wbGV0ZWQpID8gTWF0aC5tYXgoMCwgc2F2ZWQuc2hpZnRzQ29tcGxldGVkKSA6IDAsXG4gICAgICB9O1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5yZWNvcmRzID0geyAuLi5ERUZBVUxUX1JFQ09SRFMgfTtcbiAgICB9XG5cbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgc3dpdGNoeWFyZF9yZWNvcmRzOiB7XG4gICAgICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLnJlY29yZHMuaGlnaFNjb3JlLCB0aGlzLmdhbWVTdGF0ZS5zY29yZSksXG4gICAgICAgICAgYmVzdFN0cmVhazogTWF0aC5tYXgodGhpcy5yZWNvcmRzLmJlc3RTdHJlYWssIHRoaXMuZ2FtZVN0YXRlLmJlc3RTdHJlYWspLFxuICAgICAgICAgIHNoaWZ0c0NvbXBsZXRlZDogdGhpcy5yZWNvcmRzLnNoaWZ0c0NvbXBsZXRlZCxcbiAgICAgICAgfSxcbiAgICAgIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcblxuICAgIHRoaXMub25SZWFkeT8uKHRoaXMucmVjb3Jkcyk7XG4gIH1cblxuICBwcml2YXRlIGVuc3VyZVBhcnRpY2xlVGV4dHVyZXMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc3RlYW1fcHVmZicpKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ3N0ZWFtX3B1ZmYnLCA2NCwgNjQpO1xuICAgICAgaWYgKGMpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gYy5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMzIsIDMyLCA0LCAzMiwgMzIsIDMwKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNTIsIDI0NCwgMC45NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC42LCAncmdiYSgyNDQsIDI0MCwgMjMyLCAwLjcpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI0NCwgMjQwLCAyMzIsIDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgNjQsIDY0KTtcbiAgICAgICAgYy5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnZ29sZF9zdGFyJykpIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnZ29sZF9zdGFyJywgMzIsIDMyKTtcbiAgICAgIGlmIChjKSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IGMuZ2V0Q29udGV4dCgpO1xuICAgICAgICBjdHgudHJhbnNsYXRlKDE2LCAxNik7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZTk3ZCc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgICAgICBjb25zdCByID0gaSAlIDIgPT09IDAgPyAxMyA6IDU7XG4gICAgICAgICAgY29uc3QgYSA9IChpICogTWF0aC5QSSkgLyA0O1xuICAgICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKE1hdGguY29zKGEpICogciwgTWF0aC5zaW4oYSkgKiByKTtcbiAgICAgICAgICBlbHNlIGN0eC5saW5lVG8oTWF0aC5jb3MoYSkgKiByLCBNYXRoLnNpbihhKSAqIHIpO1xuICAgICAgICB9XG4gICAgICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgYy5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFdvcmxkKCk6IHZvaWQge1xuICAgIC8vIFRhYmxldG9wIGRpb3JhbWEgYmFja2dyb3VuZFxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuaW1hZ2UoV09STERfVyAvIDIsIFdPUkxEX0ggLyAyLCAndGFibGV0b3BfYmcnKTtcbiAgICBiZy5zZXREaXNwbGF5U2l6ZShXT1JMRF9XLCBXT1JMRF9IKTtcbiAgICBiZy5zZXREZXB0aCgwKTtcblxuICAgIC8vIFN0YXRpYyB0cmFjayBiYWxsYXN0LCBzbGVlcGVycywgYW5kIHN0ZWVsIHJhaWxzXG4gICAgY29uc3Qgc3RhdGljVHJhY2tzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBzdGF0aWNUcmFja3Muc2V0RGVwdGgoNSk7XG4gICAgdGhpcy50cmFja3MuZHJhd1N0YXRpY1RyYWNrcyhzdGF0aWNUcmFja3MpO1xuXG4gICAgLy8gRHluYW1pYyBhY3RpdmUgYnJhbmNoIGhpZ2hsaWdodCAmIHN3aXRjaCB0b25ndWVzXG4gICAgdGhpcy5hY3RpdmVUcmFja0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5hY3RpdmVUcmFja0dmeC5zZXREZXB0aCg2KTtcbiAgICB0aGlzLnRyYWNrcy5kcmF3QWN0aXZlU3dpdGNoKHRoaXMuYWN0aXZlVHJhY2tHZngsIG51bGwsIDApO1xuXG4gICAgLy8gQ296eSB3b29kZW4gc3RhdGlvbiBwbGF0Zm9ybSBzdHJpcCBiZXNpZGUgaW5jb21pbmcgdHJhY2tcbiAgICBjb25zdCBwbGF0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwbGF0R2Z4LnNldERlcHRoKDcpO1xuICAgIHBsYXRHZnguZmlsbFN0eWxlKDB4MjIxNjBjLCAwLjM1KTtcbiAgICBwbGF0R2Z4LmZpbGxSb3VuZGVkUmVjdCgxMDQsIDI1NiwgMjU0LCA2NiwgOCk7XG4gICAgcGxhdEdmeC5maWxsU3R5bGUoMHhiOTgyNDksIDEpO1xuICAgIHBsYXRHZnguZmlsbFJvdW5kZWRSZWN0KDEwMCwgMjUwLCAyNTIsIDY0LCA4KTtcbiAgICBwbGF0R2Z4LmxpbmVTdHlsZSgzLCAweDZmNDQyMSwgMSk7XG4gICAgcGxhdEdmeC5zdHJva2VSb3VuZGVkUmVjdCgxMDAsIDI1MCwgMjUyLCA2NCwgOCk7XG4gICAgLy8gUGxhbmsgbGluZXNcbiAgICBwbGF0R2Z4LmxpbmVTdHlsZSgxLjUsIDB4OGI1ODJjLCAwLjY1KTtcbiAgICBmb3IgKGxldCB4ID0gMTIyOyB4IDwgMzQ2OyB4ICs9IDIyKSB7XG4gICAgICBwbGF0R2Z4LmxpbmVCZXR3ZWVuKHgsIDI1MywgeCwgMzExKTtcbiAgICB9XG4gICAgLy8gU2FmZXR5IHllbGxvdyBwbGF0Zm9ybSBlZGdlXG4gICAgcGxhdEdmeC5maWxsU3R5bGUoMHhmMmMyNDksIDAuOSk7XG4gICAgcGxhdEdmeC5maWxsUmVjdCgxMDYsIDMwNCwgMjQwLCA1KTtcblxuICAgIC8vIFN0YXRpb24gYnVpbGRpbmcgcm9vZiBvdmVybG9va2luZyB0aGUgcGxhdGZvcm1cbiAgICBjb25zdCBzdGF0aW9uID0gdGhpcy5hZGQuaW1hZ2UoMjI2LCAxNzgsICdzdGF0aW9uX2J1aWxkaW5nJyk7XG4gICAgc3RhdGlvbi5zZXRTY2FsZSgwLjU2KTtcbiAgICBzdGF0aW9uLnNldERlcHRoKDEyKTtcblxuICAgIC8vIFNtYWxsIHdvb2RlbiBkZXBvdCBwbGFxdWUgb24gcGxhdGZvcm1cbiAgICBjb25zdCBkZXBvdExhYmVsID0gdGhpcy5hZGQudGV4dCgyMjYsIDI4MCwgJ1NXSVRDSFlBUkQgREVQT1QnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgIGNvbG9yOiAnIzNhMWYwZScsXG4gICAgICBzdHJva2U6ICcjZjhlM2I4JyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICB9KTtcbiAgICBkZXBvdExhYmVsLnNldE9yaWdpbigwLjUpO1xuICAgIGRlcG90TGFiZWwuc2V0RGVwdGgoMTMpO1xuXG4gICAgLy8gSnVuY3Rpb24gYnJhc3MgbGV2ZXIgY29udHJvbCBib3ggKGp1c3QgYmVsb3cganVuY3Rpb24pXG4gICAgdGhpcy5idWlsZEp1bmN0aW9uQ29udHJvbEJveCgpO1xuXG4gICAgLy8gTHVzaCBtaW5pYXR1cmUgcGluZSB0cmVlIGNsdXN0ZXJzIGFyb3VuZCB0aGUgZWRnZXMgKGtlZXBpbmcgdHJhY2tzICYgc2lnbnMgdW5vYnN0cnVjdGVkKVxuICAgIGNvbnN0IHRyZWVQbGFjZW1lbnRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBzY2FsZTogbnVtYmVyOyByb3Q6IG51bWJlciB9PiA9IFtcbiAgICAgIHsgeDogOTYsIHk6IDEyMCwgc2NhbGU6IDAuNDQsIHJvdDogMC4yIH0sXG4gICAgICB7IHg6IDM3NiwgeTogMTIyLCBzY2FsZTogMC4zOCwgcm90OiAxLjQgfSxcbiAgICAgIHsgeDogNTQ1LCB5OiAxMTIsIHNjYWxlOiAwLjM1LCByb3Q6IDIuNiB9LFxuICAgICAgeyB4OiAxMTg4LCB5OiAxMDgsIHNjYWxlOiAwLjQyLCByb3Q6IDAuNyB9LFxuICAgICAgeyB4OiAxMTQsIHk6IDU4OCwgc2NhbGU6IDAuNDYsIHJvdDogMS45IH0sXG4gICAgICB7IHg6IDU2MCwgeTogNjE4LCBzY2FsZTogMC4zOCwgcm90OiAwLjUgfSxcbiAgICAgIHsgeDogMTE5MiwgeTogNjE2LCBzY2FsZTogMC40Miwgcm90OiAyLjEgfSxcbiAgICAgIHsgeDogMTE5NSwgeTogMjc0LCBzY2FsZTogMC4yNywgcm90OiAxLjEgfSxcbiAgICAgIHsgeDogMTE5NSwgeTogNDQ2LCBzY2FsZTogMC4yNywgcm90OiAyLjggfSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgdHAgb2YgdHJlZVBsYWNlbWVudHMpIHtcbiAgICAgIGNvbnN0IHNoYWRvdyA9IHRoaXMuYWRkLmVsbGlwc2UodHAueCArIDYsIHRwLnkgKyA4LCAxOTAgKiB0cC5zY2FsZSwgMTgwICogdHAuc2NhbGUsIDB4MTYyNjExLCAwLjMyKTtcbiAgICAgIHNoYWRvdy5zZXREZXB0aCgxMCk7XG4gICAgICBjb25zdCB0cmVlID0gdGhpcy5hZGQuaW1hZ2UodHAueCwgdHAueSwgJ3BpbmVfdHJlZScpO1xuICAgICAgdHJlZS5zZXRTY2FsZSh0cC5zY2FsZSk7XG4gICAgICB0cmVlLnNldFJvdGF0aW9uKHRwLnJvdCk7XG4gICAgICB0cmVlLnNldERlcHRoKDExKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkSnVuY3Rpb25Db250cm9sQm94KCk6IHZvaWQge1xuICAgIGNvbnN0IGJ4ID0gSlVOQ1RJT05fWCArIDY7XG4gICAgY29uc3QgYnkgPSBNQUlOX1kgKyA2MjtcblxuICAgIGNvbnN0IGJveCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYm94LnNldERlcHRoKDE0KTtcbiAgICBib3guZmlsbFN0eWxlKDB4MjgxNzBiLCAwLjQ1KTtcbiAgICBib3guZmlsbFJvdW5kZWRSZWN0KGJ4IC0gMzYsIGJ5IC0gMjAsIDc2LCA0NiwgMTApO1xuICAgIGJveC5maWxsU3R5bGUoMHg2ZDQyMjIsIDEpO1xuICAgIGJveC5maWxsUm91bmRlZFJlY3QoYnggLSAzOCwgYnkgLSAyNCwgNzYsIDQ2LCAxMCk7XG4gICAgYm94LmxpbmVTdHlsZSgzLCAweGQ4YTg0ZSwgMSk7XG4gICAgYm94LnN0cm9rZVJvdW5kZWRSZWN0KGJ4IC0gMzgsIGJ5IC0gMjQsIDc2LCA0NiwgMTApO1xuXG4gICAgLy8gMyBicmFuY2ggaW5kaWNhdG9yIGxhbXBzIG9uIHRoZSBib3hcbiAgICB0aGlzLmp1bmN0aW9uTGFtcHMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgbGFtcCA9IHRoaXMuYWRkLmNpcmNsZShieCAtIDIyICsgaSAqIDIyLCBieSArIDEwLCA1LjUsIDB4M2IyYzFlKTtcbiAgICAgIGxhbXAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweGQ4YTg0ZSk7XG4gICAgICBsYW1wLnNldERlcHRoKDE1KTtcbiAgICAgIHRoaXMuanVuY3Rpb25MYW1wcy5wdXNoKGxhbXApO1xuICAgIH1cblxuICAgIC8vIE1hc3RlciBwaXZvdGluZyBicmFzcyBsZXZlclxuICAgIHRoaXMuanVuY3Rpb25MZXZlciA9IHRoaXMuYWRkLmNvbnRhaW5lcihieCwgYnkgLSA4KTtcbiAgICB0aGlzLmp1bmN0aW9uTGV2ZXIuc2V0RGVwdGgoMTYpO1xuICAgIGNvbnN0IGFybSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAtMTIsIDYsIDI2LCAweGRmYWY1MCk7XG4gICAgYXJtLnNldFN0cm9rZVN0eWxlKDEuNSwgMHg2YjQxMTgpO1xuICAgIGNvbnN0IGtub2IgPSB0aGlzLmFkZC5jaXJjbGUoMCwgLTI1LCA3LCAweGI4MmUyNCk7XG4gICAga25vYi5zZXRTdHJva2VTdHlsZSgyLCAweGY1ZDY4YSk7XG4gICAgY29uc3QgcGl2b3QgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgNSwgMHg5OTZkMjcpO1xuICAgIHRoaXMuanVuY3Rpb25MZXZlci5hZGQoW2FybSwga25vYiwgcGl2b3RdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUcmFpbkVudGl0aWVzKCk6IHZvaWQge1xuICAgIC8vIExvY29tb3RpdmUgKyAyIGNvdXBsZWQgZnJlaWdodCBjYXJzIChjYXIxICYgY2FyMiBhY3RpdmF0ZSBvbiBzdHJlYWtzISlcbiAgICAvLyBMb2NvbW90aXZlIG9wYXF1ZSBib2R5IGhlaWdodCBpcyAxMTdweCAtPiBzY2FsZSAwLjQyIGdpdmVzIH40OXB4IHRhbGwgdHJhaW4gZml0dGluZyAzMHB4IHJhaWwgZ2F1Z2UgbmljZWx5XG4gICAgdGhpcy5jYXIyID0gdGhpcy5hZGQuaW1hZ2UoLTMwMCwgTUFJTl9ZLCAnc3BhcmtsaW5nX2NhcicpO1xuICAgIHRoaXMuY2FyMi5zZXRTY2FsZSgwLjQxKTtcbiAgICB0aGlzLmNhcjIuc2V0RGVwdGgoMTgpO1xuICAgIHRoaXMuY2FyMi5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuY2FyMSA9IHRoaXMuYWRkLmltYWdlKC0yMDAsIE1BSU5fWSwgJ2ZyZWlnaHRfY2FyJyk7XG4gICAgdGhpcy5jYXIxLnNldFNjYWxlKDAuMzkpO1xuICAgIHRoaXMuY2FyMS5zZXREZXB0aCgxOSk7XG4gICAgdGhpcy5jYXIxLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICB0aGlzLmxvY29tb3RpdmUgPSB0aGlzLmFkZC5pbWFnZSgtMTAwLCBNQUlOX1ksICdsb2NvbW90aXZlJyk7XG4gICAgdGhpcy5sb2NvbW90aXZlLnNldFNjYWxlKDAuNDIpO1xuICAgIHRoaXMubG9jb21vdGl2ZS5zZXREZXB0aCgyMCk7XG5cbiAgICAvLyBGcmllbmRseSBNYWludGVuYW5jZSBUcm9sbGV5IHBhcmtlZCBvbiBzaWRpbmdcbiAgICBjb25zdCBzdGFydFBvc2UgPSB0aGlzLnRyYWNrcy5zYW1wbGVNYWludGVuYW5jZVNpZGluZygwKTtcbiAgICB0aGlzLnRyb2xsZXkgPSB0aGlzLmFkZC5pbWFnZShzdGFydFBvc2UueCwgc3RhcnRQb3NlLnksICdtYWludGVuYW5jZV90cm9sbGV5Jyk7XG4gICAgdGhpcy50cm9sbGV5LnNldFNjYWxlKDAuMzQpO1xuICAgIHRoaXMudHJvbGxleS5zZXRSb3RhdGlvbihzdGFydFBvc2UuYW5nbGUpO1xuICAgIHRoaXMudHJvbGxleS5zZXREZXB0aCgxNyk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQnJhbmNoU2lnbnMoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IHN5ID0gQlJBTkNIX1lTW2ldO1xuICAgICAgLy8gT2Zmc2V0IHNpZ24gc2xpZ2h0bHkgYWJvdmUvYmVzaWRlIHRoZSB0cmFjayBvciBzdHJhZGRsaW5nIHdpdGggYSBnYW50cnkgbG9va1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKFNJR05fWCwgc3kpO1xuICAgICAgY29udGFpbmVyLnNldERlcHRoKDI1KTtcblxuICAgICAgY29uc3QgYm9hcmRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAgIC8vIEJyYXNzIHN3aXRjaCBsZXZlciBtb3VudGVkIG9uIHRoZSBsZWZ0IGVkZ2Ugb2YgZWFjaCBzaWduXG4gICAgICBjb25zdCBsZXZlckhhbmRsZSA9IHRoaXMuYWRkLmNvbnRhaW5lcigtMTI2LCAwKTtcbiAgICAgIGNvbnN0IGxldmVyQmFzZSA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCAxMiwgMHg2ZTQzMjApO1xuICAgICAgbGV2ZXJCYXNlLnNldFN0cm9rZVN0eWxlKDIuNSwgMHhlNWI5NWMpO1xuICAgICAgY29uc3QgbGV2ZXJSb2QgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgLTE0LCA2LCAyNiwgMHhlNmI4NGMpO1xuICAgICAgbGV2ZXJSb2Quc2V0U3Ryb2tlU3R5bGUoMS41LCAweDVjMzYxNCk7XG4gICAgICBjb25zdCBsZXZlcktub2IgPSB0aGlzLmFkZC5jaXJjbGUoMCwgLTI4LCA5LCAweGI4MzMyOCk7XG4gICAgICBsZXZlcktub2Iuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmZmU0OWMpO1xuICAgICAgbGV2ZXJIYW5kbGUuYWRkKFtsZXZlclJvZCwgbGV2ZXJLbm9iLCBsZXZlckJhc2VdKTtcbiAgICAgIGxldmVySGFuZGxlLnNldFJvdGF0aW9uKC0wLjQ1KTtcblxuICAgICAgLy8gU3RhdHVzIGxhbXAgb24gcmlnaHQgZWRnZVxuICAgICAgY29uc3QgbGFtcCA9IHRoaXMuYWRkLmNpcmNsZSgxMTAsIDAsIDksIDB4NDczMzIyKTtcbiAgICAgIGxhbXAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhkOGE4NGUpO1xuXG4gICAgICAvLyBLZXkgYmFkZ2UgWzFdIFsyXSBbM11cbiAgICAgIGNvbnN0IGtleUJhZGdlVGV4dCA9IHRoaXMuYWRkLnRleHQoLTk0LCAwLCBgJHtpICsgMX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjZkZicsXG4gICAgICAgIHN0cm9rZTogJyM0ZTI5MTInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KTtcbiAgICAgIGtleUJhZGdlVGV4dC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgLy8gU2lnaHQgd29yZCBsYWJlbCAobGFyZ2UsIGNyaXNwLCBLLUcyIHJlYWRhYmxlKVxuICAgICAgY29uc3QgZGVtb1dvcmRzID0gWydiZWNhdXNlJywgJ3Rocm91Z2gnLCAnZW5vdWdoJ107XG4gICAgICBjb25zdCB3b3JkVGV4dCA9IHRoaXMuYWRkLnRleHQoNCwgMCwgZGVtb1dvcmRzW2ldID8/ICdiZWNhdXNlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMyYzE3MDknLFxuICAgICAgfSk7XG4gICAgICB3b3JkVGV4dC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgLy8gR2VuZXJvdXMgaW50ZXJhY3RpdmUgaGl0IHpvbmUgY292ZXJpbmcgdGhlIGVudGlyZSB3b29kZW4gc2lnbiArIGxldmVyXG4gICAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGQuem9uZSgtNCwgMCwgMjkwLCA5Nik7XG4gICAgICBoaXRab25lLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB0aGlzLnNlbGVjdEJyYW5jaChpKTtcbiAgICAgIH0pO1xuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmdhbWVTdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLmdhbWVTdGF0ZS5waGFzZSA9PT0gJ2FwcHJvYWNoaW5nJykge1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiBjb250YWluZXIsXG4gICAgICAgICAgICBzY2FsZVg6IDEuMDQsXG4gICAgICAgICAgICBzY2FsZVk6IDEuMDQsXG4gICAgICAgICAgICBkdXJhdGlvbjogOTAsXG4gICAgICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGNvbnRhaW5lcixcbiAgICAgICAgICBzY2FsZVg6IDEsXG4gICAgICAgICAgc2NhbGVZOiAxLFxuICAgICAgICAgIGR1cmF0aW9uOiA5MCxcbiAgICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbYm9hcmRCZywgbGV2ZXJIYW5kbGUsIGxhbXAsIGtleUJhZGdlVGV4dCwgd29yZFRleHQsIGhpdFpvbmVdKTtcblxuICAgICAgY29uc3Qgc2lnblVJOiBCcmFuY2hTaWduVUkgPSB7XG4gICAgICAgIGluZGV4OiBpLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIGJvYXJkQmcsXG4gICAgICAgIGxldmVySGFuZGxlLFxuICAgICAgICBsYW1wLFxuICAgICAgICB3b3JkVGV4dCxcbiAgICAgICAga2V5QmFkZ2VUZXh0LFxuICAgICAgICBoaXRab25lLFxuICAgICAgfTtcbiAgICAgIHRoaXMuZHJhd1NpZ25Cb2FyZChzaWduVUksICdpZGxlJyk7XG4gICAgICB0aGlzLmJyYW5jaFNpZ25zLnB1c2goc2lnblVJKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTaWduQm9hcmQoc2lnbjogQnJhbmNoU2lnblVJLCBzdGF0ZTogJ2lkbGUnIHwgJ3NlbGVjdGVkJyB8ICdjb3JyZWN0JyB8ICdoaW50Jyk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSBzaWduLmJvYXJkQmc7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgdyA9IDI1MjtcbiAgICBjb25zdCBoID0gNzY7XG4gICAgY29uc3QgeCA9IC13IC8gMjtcbiAgICBjb25zdCB5ID0gLWggLyAyO1xuXG4gICAgLy8gQ296eSB3b29kZW4gZ2FudHJ5IHBvc3RzIGFuY2hvcmluZyB0aGUgb3ZlcmhlYWQgc2lnbmJvYXJkIG9uIGVpdGhlciBzaWRlIG9mIHRoZSB0cmFja1xuICAgIGcuZmlsbFN0eWxlKDB4NTIyZTE0LCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh4ICsgMjIsIHkgLSA5LCAxNCwgaCArIDE4LCA0KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh4ICsgdyAtIDM2LCB5IC0gOSwgMTQsIGggKyAxOCwgNCk7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweGQ4YTg0ZSwgMC44KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHggKyAyMiwgeSAtIDksIDE0LCBoICsgMTgsIDQpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoeCArIHcgLSAzNiwgeSAtIDksIDE0LCBoICsgMTgsIDQpO1xuXG4gICAgLy8gRHJvcCBzaGFkb3dcbiAgICBnLmZpbGxTdHlsZSgweDFiMTAwNiwgMC40Mik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoeCArIDQsIHkgKyA2LCB3LCBoLCAxNCk7XG5cbiAgICAvLyBPdXRlciB3b29kZW4gZnJhbWVcbiAgICBjb25zdCBib3JkZXJDb2wgPVxuICAgICAgc3RhdGUgPT09ICdjb3JyZWN0J1xuICAgICAgICA/IDB4MmY4ZjQ2XG4gICAgICAgIDogc3RhdGUgPT09ICdzZWxlY3RlZCdcbiAgICAgICAgICA/IDB4ZjBiNTMyXG4gICAgICAgICAgOiBzdGF0ZSA9PT0gJ2hpbnQnXG4gICAgICAgICAgICA/IDB4NGNhZjUwXG4gICAgICAgICAgICA6IDB4NmU0MjIyO1xuICAgIGcuZmlsbFN0eWxlKGJvcmRlckNvbCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgMTQpO1xuXG4gICAgLy8gQ3JlYW0gd29vZGVuIHBsYXF1ZSBpbnRlcmlvclxuICAgIGNvbnN0IGZpbGxDb2wgPVxuICAgICAgc3RhdGUgPT09ICdjb3JyZWN0J1xuICAgICAgICA/IDB4ZThmOWU0XG4gICAgICAgIDogc3RhdGUgPT09ICdzZWxlY3RlZCdcbiAgICAgICAgICA/IDB4ZmZmM2M0XG4gICAgICAgICAgOiBzdGF0ZSA9PT0gJ2hpbnQnXG4gICAgICAgICAgICA/IDB4ZWNmYWU2XG4gICAgICAgICAgICA6IDB4ZmJmMGQ2O1xuICAgIGcuZmlsbFN0eWxlKGZpbGxDb2wsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHggKyA2LCB5ICsgNiwgdyAtIDEyLCBoIC0gMTIsIDEwKTtcblxuICAgIC8vIEJyYXNzIHRyaW0gbGluZVxuICAgIGcubGluZVN0eWxlKDIsIHN0YXRlID09PSAnc2VsZWN0ZWQnID8gMHhkNDhkMTcgOiAweGM2OTY0YiwgMC45KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHggKyA2LCB5ICsgNiwgdyAtIDEyLCBoIC0gMTIsIDEwKTtcblxuICAgIC8vIEJyYXNzIGtleSBiYWRnZSBjaXJjbGUgYmVoaW5kIDEvMi8zXG4gICAgZy5maWxsU3R5bGUoc3RhdGUgPT09ICdzZWxlY3RlZCcgPyAweGM0MzYyOCA6IDB4N2I0YzI2LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoLTk0LCAwLCAxOSk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhmMmM4NmIsIDEpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKC05NCwgMCwgMTkpO1xuXG4gICAgLy8gTGFtcCBnbG93XG4gICAgaWYgKHN0YXRlID09PSAnY29ycmVjdCcgfHwgc3RhdGUgPT09ICdoaW50Jykge1xuICAgICAgc2lnbi5sYW1wLnNldEZpbGxTdHlsZSgweDRiZTA2Yik7XG4gICAgfSBlbHNlIGlmIChzdGF0ZSA9PT0gJ3NlbGVjdGVkJykge1xuICAgICAgc2lnbi5sYW1wLnNldEZpbGxTdHlsZSgweGZmZDI0Yyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNpZ24ubGFtcC5zZXRGaWxsU3R5bGUoMHg0NzMzMjIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRSb290ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuaHVkUm9vdC5zZXREZXB0aCgxMDApO1xuXG4gICAgLy8gMSkgU2NvcmUgKyBUcmFpbiBQcm9ncmVzcyBQbGF0ZVxuICAgIHRoaXMuc2NvcmVQbGF0ZSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBzY29yZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBzY29yZUJnLmZpbGxTdHlsZSgweDNhMjExMiwgMC45Mik7XG4gICAgc2NvcmVCZy5maWxsUm91bmRlZFJlY3QoMCwgMCwgMTg2LCA1NiwgMTQpO1xuICAgIHNjb3JlQmcubGluZVN0eWxlKDMsIDB4ZDhhODRlLCAxKTtcbiAgICBzY29yZUJnLnN0cm9rZVJvdW5kZWRSZWN0KDAsIDAsIDE4NiwgNTYsIDE0KTtcblxuICAgIHRoaXMuc2NvcmVUZXh0ID0gdGhpcy5hZGQudGV4dCgxNCwgNywgJ1NDT1JFOiAwJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMjFweCcsXG4gICAgICBjb2xvcjogJyNmZmVmYzcnLFxuICAgIH0pO1xuICAgIHRoaXMudHJhaW5UZXh0ID0gdGhpcy5hZGQudGV4dCgxNCwgMzIsICdUcmFpbiAxIC8gMTInLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgY29sb3I6ICcjZThjOTk2JyxcbiAgICB9KTtcbiAgICB0aGlzLnNjb3JlUGxhdGUuYWRkKFtzY29yZUJnLCB0aGlzLnNjb3JlVGV4dCwgdGhpcy50cmFpblRleHRdKTtcblxuICAgIC8vIDIpIFRvcC1DZW50ZXIgU3RhdGlvbiBQQSBTcGVha2VyIEJhbm5lciAoY2xpY2thYmxlIFJlcGxheSBQQSBidXR0b24pXG4gICAgdGhpcy5wYUJhbm5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnBhQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZHJhd1BhQmFubmVyQmcoZmFsc2UpO1xuXG4gICAgdGhpcy5wYUxhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAtOCwgJ1x1RDgzRFx1REQwQSAgUmVwbGF5IFBBJywge1xuICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICBjb2xvcjogJyNmZmY2ZGUnLFxuICAgIH0pO1xuICAgIHRoaXMucGFMYWJlbC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMucGFTdWJMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMTQsICdMaXN0ZW4gJiBmbGlwIHRoZSBtYXRjaGluZyB0cmFjayEnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgY29sb3I6ICcjZjVkNzliJyxcbiAgICB9KTtcbiAgICB0aGlzLnBhU3ViTGFiZWwuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnBhSGl0Wm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMjkwLCA1Nik7XG4gICAgdGhpcy5wYUhpdFpvbmUuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMucGFIaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMucmVwbGF5UEEoKTtcbiAgICB9KTtcbiAgICB0aGlzLnBhQmFubmVyLmFkZChbdGhpcy5wYUJnLCB0aGlzLnBhTGFiZWwsIHRoaXMucGFTdWJMYWJlbCwgdGhpcy5wYUhpdFpvbmVdKTtcblxuICAgIC8vIDMpIFN0cmVhayArIDJ4IFNwYXJrbGluZyBGcmVpZ2h0IFBsYXRlXG4gICAgdGhpcy5zdHJlYWtQbGF0ZSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnN0cmVha0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmRyYXdTdHJlYWtCZyhmYWxzZSk7XG5cbiAgICB0aGlzLnN0cmVha1RleHQgPSB0aGlzLmFkZC50ZXh0KDkyLCAxNywgJ1NUUkVBSzogMCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgY29sb3I6ICcjZmZlZmM3JyxcbiAgICB9KTtcbiAgICB0aGlzLnN0cmVha1RleHQuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmRvdWJsZUJhZGdlVGV4dCA9IHRoaXMuYWRkLnRleHQoOTIsIDQwLCAnMysgZm9yIDJcdTAwRDcgRnJlaWdodCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBjb2xvcjogJyNlOGM5OTYnLFxuICAgIH0pO1xuICAgIHRoaXMuZG91YmxlQmFkZ2VUZXh0LnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuc3RyZWFrUGxhdGUuYWRkKFt0aGlzLnN0cmVha0JnLCB0aGlzLnN0cmVha1RleHQsIHRoaXMuZG91YmxlQmFkZ2VUZXh0XSk7XG5cbiAgICAvLyA0KSBBdWRpbyBNdXRlIFRvZ2dsZSBCdXR0b24gKDQ4eDQ4IGNvbWZvcnRhYmxlIHRhcCB0YXJnZXQpXG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IG11dGVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbXV0ZUJnLmZpbGxTdHlsZSgweDNhMjExMiwgMC45Mik7XG4gICAgbXV0ZUJnLmZpbGxSb3VuZGVkUmVjdCgtMjQsIC0yNCwgNDgsIDQ4LCAxMik7XG4gICAgbXV0ZUJnLmxpbmVTdHlsZSgzLCAweGQ4YTg0ZSwgMSk7XG4gICAgbXV0ZUJnLnN0cm9rZVJvdW5kZWRSZWN0KC0yNCwgLTI0LCA0OCwgNDgsIDEyKTtcbiAgICB0aGlzLm11dGVJY29uVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgdGhpcy5nYW1lU3RhdGUubXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgY29sb3I6ICcjZmZmNmRlJyxcbiAgICB9KTtcbiAgICB0aGlzLm11dGVJY29uVGV4dC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBtdXRlSGl0ID0gdGhpcy5hZGQuem9uZSgwLCAwLCA1MCwgNTApO1xuICAgIG11dGVIaXQuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIG11dGVIaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuZ2FtZVN0YXRlLm11dGVkID0gbXV0ZWQ7XG4gICAgICB0aGlzLm11dGVJY29uVGV4dC5zZXRUZXh0KG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJyk7XG4gICAgfSk7XG4gICAgdGhpcy5tdXRlQnRuLmFkZChbbXV0ZUJnLCB0aGlzLm11dGVJY29uVGV4dCwgbXV0ZUhpdF0pO1xuXG4gICAgLy8gS2VlcCBIVUQgcGxhdGVzIGFzIHRvcC1sZXZlbCB3b3JsZC1zcGFjZSBjb250YWluZXJzIHBpbm5lZCBhbG9uZyB0aGUgdG9wIG9hayBmcmFtZVxuICAgIGZvciAoY29uc3QgcGxhdGUgb2YgW3RoaXMuc2NvcmVQbGF0ZSwgdGhpcy5wYUJhbm5lciwgdGhpcy5zdHJlYWtQbGF0ZSwgdGhpcy5tdXRlQnRuXSkge1xuICAgICAgcGxhdGUuc2V0RGVwdGgoMTAwKTtcbiAgICAgIHBsYXRlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0SHVkVmlzaWJsZSh2aXNpYmxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zY29yZVBsYXRlLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgdGhpcy5wYUJhbm5lci5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgIHRoaXMuc3RyZWFrUGxhdGUuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLm11dGVCdG4uc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BhQmFubmVyQmcoaGlnaGxpZ2h0OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wYUJnLmNsZWFyKCk7XG4gICAgY29uc3QgdyA9IDI5MDtcbiAgICBjb25zdCBoID0gNTY7XG4gICAgdGhpcy5wYUJnLmZpbGxTdHlsZShoaWdobGlnaHQgPyAweDljMmIyMSA6IDB4NWMyMDE3LCAwLjk2KTtcbiAgICB0aGlzLnBhQmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxNik7XG4gICAgdGhpcy5wYUJnLmxpbmVTdHlsZSgzLCBoaWdobGlnaHQgPyAweGZmZTI4YSA6IDB4ZDhhODRlLCAxKTtcbiAgICB0aGlzLnBhQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE2KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0cmVha0JnKHNwYXJrbGluZzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc3RyZWFrQmcuY2xlYXIoKTtcbiAgICB0aGlzLnN0cmVha0JnLmZpbGxTdHlsZShzcGFya2xpbmcgPyAweDliNjQxMiA6IDB4M2EyMTEyLCAwLjk0KTtcbiAgICB0aGlzLnN0cmVha0JnLmZpbGxSb3VuZGVkUmVjdCgwLCAwLCAxODQsIDU2LCAxNCk7XG4gICAgdGhpcy5zdHJlYWtCZy5saW5lU3R5bGUoMywgc3BhcmtsaW5nID8gMHhmZmU0NzggOiAweGQ4YTg0ZSwgMSk7XG4gICAgdGhpcy5zdHJlYWtCZy5zdHJva2VSb3VuZGVkUmVjdCgwLCAwLCAxODQsIDU2LCAxNCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTWFpbnRlbmFuY2VDYXJkKCk6IHZvaWQge1xuICAgIHRoaXMucmV2aWV3Q2FyZCA9IHRoaXMuYWRkLmNvbnRhaW5lcihXT1JMRF9XIC8gMiwgMjM4KTtcbiAgICB0aGlzLnJldmlld0NhcmQuc2V0RGVwdGgoNjApO1xuXG4gICAgY29uc3QgY2FyZEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjYXJkQmcuZmlsbFN0eWxlKDB4MWYxMTA4LCAwLjQ1KTtcbiAgICBjYXJkQmcuZmlsbFJvdW5kZWRSZWN0KC0yNTYsIC04NiwgNTIwLCAxODAsIDIwKTtcbiAgICBjYXJkQmcuZmlsbFN0eWxlKDB4ZmJmMGQ3LCAxKTtcbiAgICBjYXJkQmcuZmlsbFJvdW5kZWRSZWN0KC0yNjAsIC05MCwgNTIwLCAxODAsIDIwKTtcbiAgICBjYXJkQmcubGluZVN0eWxlKDUsIDB4N2I0YzI2LCAxKTtcbiAgICBjYXJkQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTI2MCwgLTkwLCA1MjAsIDE4MCwgMjApO1xuICAgIGNhcmRCZy5saW5lU3R5bGUoMiwgMHhkOGE4NGUsIDEpO1xuICAgIGNhcmRCZy5zdHJva2VSb3VuZGVkUmVjdCgtMjUzLCAtODMsIDUwNiwgMTY2LCAxNSk7XG5cbiAgICBjb25zdCBoZWFkZXIgPSB0aGlzLmFkZC50ZXh0KDAsIC02NCwgJ01haW50ZW5hbmNlIFN0b3AgXHUyMDE0IFNwb3QgdGhlIFRyaWNreSBMZXR0ZXJzIScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgY29sb3I6ICcjOGMyYjIwJyxcbiAgICB9KTtcbiAgICBoZWFkZXIuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnJldmlld1RyaWNreUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIGNvbnN0IHdvcmRTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICc0NnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjMzQxYzBkJyxcbiAgICB9O1xuICAgIHRoaXMucmV2aWV3V29yZFByZWZpeCA9IHRoaXMuYWRkLnRleHQoMCwgLTEwLCAnJywgd29yZFN0eWxlKS5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLnJldmlld1dvcmRUcmlja3kgPSB0aGlzLmFkZC50ZXh0KDAsIC0xMCwgJycsIHtcbiAgICAgIC4uLndvcmRTdHlsZSxcbiAgICAgIGNvbG9yOiAnIzZlMjEwOCcsXG4gICAgfSkuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5yZXZpZXdXb3JkU3VmZml4ID0gdGhpcy5hZGQudGV4dCgwLCAtMTAsICcnLCB3b3JkU3R5bGUpLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5yZXZpZXdUaXBUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAzOCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICBjb2xvcjogJyM0ZjMwMWEnLFxuICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDQ3MCB9LFxuICAgIH0pO1xuICAgIHRoaXMucmV2aWV3VGlwVGV4dC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGNvbnRpbnVlUHJvbXB0ID0gdGhpcy5hZGQudGV4dCgwLCA3MCwgJ1RhcCBjYXJkIG9yIHByZXNzIFNwYWNlIHRvIGtlZXAgcm9sbGluZycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBjb2xvcjogJyM4YTYyM2YnLFxuICAgIH0pO1xuICAgIGNvbnRpbnVlUHJvbXB0LnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaGl0ID0gdGhpcy5hZGQuem9uZSgwLCAwLCA1MjAsIDE4MCk7XG4gICAgaGl0LnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuZ2FtZVN0YXRlLnBoYXNlID09PSAnbWFpbnRlbmFuY2UnKSB7XG4gICAgICAgIHRoaXMuZmluaXNoTWFpbnRlbmFuY2VTdG9wKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnJldmlld0NhcmQuYWRkKFtcbiAgICAgIGNhcmRCZyxcbiAgICAgIGhlYWRlcixcbiAgICAgIHRoaXMucmV2aWV3VHJpY2t5QmcsXG4gICAgICB0aGlzLnJldmlld1dvcmRQcmVmaXgsXG4gICAgICB0aGlzLnJldmlld1dvcmRUcmlja3ksXG4gICAgICB0aGlzLnJldmlld1dvcmRTdWZmaXgsXG4gICAgICB0aGlzLnJldmlld1RpcFRleHQsXG4gICAgICBjb250aW51ZVByb21wdCxcbiAgICAgIGhpdCxcbiAgICBdKTtcbiAgICB0aGlzLnJldmlld0NhcmQuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dHMoKTogdm9pZCB7XG4gICAgY29uc3Qga2IgPSB0aGlzLmlucHV0LmtleWJvYXJkO1xuICAgIGlmICgha2IpIHJldHVybjtcblxuICAgIGtiLm9uKCdrZXlkb3duLU9ORScsICgpID0+IHRoaXMuc2VsZWN0QnJhbmNoKDApKTtcbiAgICBrYi5vbigna2V5ZG93bi1UV08nLCAoKSA9PiB0aGlzLnNlbGVjdEJyYW5jaCgxKSk7XG4gICAga2Iub24oJ2tleWRvd24tVEhSRUUnLCAoKSA9PiB0aGlzLnNlbGVjdEJyYW5jaCgyKSk7XG4gICAga2Iub24oJ2tleWRvd24tTlVNUEFEX09ORScsICgpID0+IHRoaXMuc2VsZWN0QnJhbmNoKDApKTtcbiAgICBrYi5vbigna2V5ZG93bi1OVU1QQURfVFdPJywgKCkgPT4gdGhpcy5zZWxlY3RCcmFuY2goMSkpO1xuICAgIGtiLm9uKCdrZXlkb3duLU5VTVBBRF9USFJFRScsICgpID0+IHRoaXMuc2VsZWN0QnJhbmNoKDIpKTtcblxuICAgIGtiLm9uKCdrZXlkb3duLVVQJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuZ2FtZVN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuZ2FtZVN0YXRlLnBoYXNlICE9PSAnYXBwcm9hY2hpbmcnKSByZXR1cm47XG4gICAgICBjb25zdCBjdXIgPSB0aGlzLmdhbWVTdGF0ZS5zZWxlY3RlZEJyYW5jaCA/PyAxO1xuICAgICAgdGhpcy5zZWxlY3RCcmFuY2goTWF0aC5tYXgoMCwgY3VyIC0gMSkpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLURPV04nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5nYW1lU3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5nYW1lU3RhdGUucGhhc2UgIT09ICdhcHByb2FjaGluZycpIHJldHVybjtcbiAgICAgIGNvbnN0IGN1ciA9IHRoaXMuZ2FtZVN0YXRlLnNlbGVjdGVkQnJhbmNoID8/IDE7XG4gICAgICB0aGlzLnNlbGVjdEJyYW5jaChNYXRoLm1pbigyLCBjdXIgKyAxKSk7XG4gICAgfSk7XG5cbiAgICBrYi5vbigna2V5ZG93bi1SJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuZ2FtZVN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLnJlcGxheVBBKCk7XG4gICAgfSk7XG4gICAga2Iub24oJ2tleWRvd24tTScsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLmdhbWVTdGF0ZS5tdXRlZCA9IG11dGVkO1xuICAgICAgdGhpcy5tdXRlSWNvblRleHQuc2V0VGV4dChtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQScpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuZ2FtZVN0YXRlLnBoYXNlID09PSAnbWFpbnRlbmFuY2UnKSB7XG4gICAgICAgIHRoaXMuZmluaXNoTWFpbnRlbmFuY2VTdG9wKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuZ2FtZVN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMucmVwbGF5UEEoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmdhbWVTdGF0ZS5waGFzZSA9PT0gJ21haW50ZW5hbmNlJykge1xuICAgICAgICB0aGlzLmZpbmlzaE1haW50ZW5hbmNlU3RvcCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCh2aWV3VzogbnVtYmVyLCB2aWV3SDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgaWYgKCFjYW0pIHJldHVybjtcblxuICAgIC8vIEZpdCAxMjgweDcyMCB3b3JsZCBjbGVhbmx5IGludG8gYW55IGRlc2t0b3AsIGVkaXRvciBwYW5lLCBvciBtb2JpbGUgbGFuZHNjYXBlIHZpZXdwb3J0XG4gICAgY29uc3Qgem9vbSA9IE1hdGgubWluKHZpZXdXIC8gV09STERfVywgdmlld0ggLyBXT1JMRF9IKTtcbiAgICBjYW0uc2V0Wm9vbSh6b29tKTtcbiAgICBjYW0uY2VudGVyT24oV09STERfVyAvIDIsIFdPUkxEX0ggLyAyKTtcblxuICAgIC8vIFBpbiBIVUQgcGxhdGVzIGNsZWFubHkgYWxvbmcgdGhlIHRvcCBvYWsgd29vZGVuIGJvcmRlciBvZiB0aGUgMTI4MHg3MjAgZGlvcmFtYVxuICAgIGNvbnN0IHRvcFkgPSAxMjtcbiAgICB0aGlzLnNjb3JlUGxhdGUuc2V0U2NhbGUoMSk7XG4gICAgdGhpcy5zY29yZVBsYXRlLnNldFBvc2l0aW9uKDIyLCB0b3BZKTtcblxuICAgIHRoaXMucGFCYW5uZXIuc2V0U2NhbGUoMSk7XG4gICAgdGhpcy5wYUJhbm5lci5zZXRQb3NpdGlvbihXT1JMRF9XIC8gMiwgdG9wWSArIDI4KTtcblxuICAgIHRoaXMubXV0ZUJ0bi5zZXRTY2FsZSgxKTtcbiAgICB0aGlzLm11dGVCdG4uc2V0UG9zaXRpb24oV09STERfVyAtIDQ0LCB0b3BZICsgMjgpO1xuXG4gICAgdGhpcy5zdHJlYWtQbGF0ZS5zZXRTY2FsZSgxKTtcbiAgICB0aGlzLnN0cmVha1BsYXRlLnNldFBvc2l0aW9uKFdPUkxEX1cgLSA0NCAtIDM2IC0gMTg0LCB0b3BZKTtcbiAgfVxuXG4gIC8qKiBTdGFydCBhIG5ldyBFeHByZXNzIFNoaWZ0IG9yIEVuZGxlc3MgcnVuLiAqL1xuICBwdWJsaWMgc3RhcnRHYW1lKG1vZGU6IEdhbWVNb2RlID0gJ3NoaWZ0Jyk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgdGhpcy5nYW1lU3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZ2FtZVN0YXRlLm1vZGUgPSBtb2RlO1xuICAgIHRoaXMuZ2FtZVN0YXRlLnNjb3JlID0gMDtcbiAgICB0aGlzLmdhbWVTdGF0ZS5saXZlcyA9IDM7XG4gICAgdGhpcy5nYW1lU3RhdGUuc3RyZWFrID0gMDtcbiAgICB0aGlzLmdhbWVTdGF0ZS5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLmdhbWVTdGF0ZS5kb3VibGVQb2ludHMgPSBmYWxzZTtcbiAgICB0aGlzLmdhbWVTdGF0ZS50cmFpbk51bWJlciA9IDA7XG4gICAgdGhpcy5nYW1lU3RhdGUudG90YWxUcmFpbnMgPSBtb2RlID09PSAnc2hpZnQnID8gU0hJRlRfVE9UQUxfVFJBSU5TIDogOTk5O1xuICAgIHRoaXMuZ2FtZVN0YXRlLmNvcnJlY3RDb3VudCA9IDA7XG4gICAgdGhpcy5nYW1lU3RhdGUubWlzc2VkQ291bnQgPSAwO1xuICAgIHRoaXMuZ2FtZVN0YXRlLnNlbGVjdGVkQnJhbmNoID0gbnVsbDtcbiAgICB0aGlzLmdhbWVTdGF0ZS5waGFzZSA9ICdpZGxlJztcblxuICAgIHRoaXMubWlzc2VkV29yZHMgPSBbXTtcbiAgICB0aGlzLnNoaWZ0UXVldWUgPSBwaWNrU2hpZnRXb3JkcyhTSElGVF9UT1RBTF9UUkFJTlMpO1xuICAgIHRoaXMucmV2aWV3Q2FyZC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnNldEh1ZFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5pc1BhdXNlZCA9IGZhbHNlO1xuXG4gICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICB0aGlzLmRpc3BhdGNoTmV4dFRyYWluKCk7XG4gIH1cblxuICBwdWJsaWMgcGF1c2VHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuaXNQYXVzZWQgPSB0cnVlO1xuICB9XG5cbiAgcHVibGljIHJlc3VtZUdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5pc1BhdXNlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHNwZWFrV29yZCh3b3JkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLmFubm91bmNlV29yZCh3b3JkLCBmYWxzZSk7XG4gIH1cblxuICBwdWJsaWMgcmVwbGF5UEEoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZ2FtZVN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8ICF0aGlzLmdhbWVTdGF0ZS50YXJnZXRXb3JkKSByZXR1cm47XG4gICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5wYVJlcGxheUNvdW50Kys7XG4gICAgY29uc3Qgc3Bva2UgPSB0aGlzLmF1ZGlvLmFubm91bmNlV29yZCh0aGlzLmdhbWVTdGF0ZS50YXJnZXRXb3JkLCB0cnVlKTtcbiAgICAvLyBJZiBzcGVlY2ggc3ludGhlc2lzIGlzIHVuYXZhaWxhYmxlIE9SIHBsYXllciByZXBsYXlzIDIrIHRpbWVzLCBzaG93IHRoZSB3b3JkIG9uIHRoZSBQQSB0aWNrZXIgYXMgZnJpZW5kbHkgc3VwcG9ydFxuICAgIGlmICghc3Bva2UgfHwgdGhpcy5wYVJlcGxheUNvdW50ID49IDIpIHtcbiAgICAgIHRoaXMuY2FwdGlvblZpc2libGUgPSB0cnVlO1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZVBhQmFubmVyVGV4dCgpO1xuICAgIHRoaXMucHVsc2VQYUJhbm5lcigpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdEJyYW5jaChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGluZGV4IDwgMCB8fCBpbmRleCA+IDIpIHJldHVybjtcbiAgICBpZiAodGhpcy5nYW1lU3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5nYW1lU3RhdGUucGhhc2UgIT09ICdhcHByb2FjaGluZycpIHJldHVybjtcblxuICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuZ2FtZVN0YXRlLnNlbGVjdGVkQnJhbmNoID0gaW5kZXg7XG4gICAgdGhpcy5nYW1lU3RhdGUucGxheWVyLnNlbGVjdGVkQnJhbmNoID0gaW5kZXg7XG4gICAgdGhpcy5hY3RpdmVCcmFuY2ggPSBpbmRleDtcblxuICAgIHRoaXMuYXVkaW8ucGxheVRyYWNrQ2xpY2soKTtcbiAgICB0cnkge1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMik7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmVcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYnJhbmNoIHNpZ24gdmlzdWFscyAmIGZsaXAgYnJhc3MgbGV2ZXJzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IHNpZ24gPSB0aGlzLmJyYW5jaFNpZ25zW2ldO1xuICAgICAgdGhpcy5kcmF3U2lnbkJvYXJkKHNpZ24sIGkgPT09IGluZGV4ID8gJ3NlbGVjdGVkJyA6ICdpZGxlJyk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzaWduLmxldmVySGFuZGxlLFxuICAgICAgICByb3RhdGlvbjogaSA9PT0gaW5kZXggPyAwLjUyIDogLTAuNDUsXG4gICAgICAgIGR1cmF0aW9uOiAxNDAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gUGl2b3QgbWFzdGVyIGp1bmN0aW9uIGxldmVyICYgbGlnaHQgaW5kaWNhdG9yIGxhbXBcbiAgICBjb25zdCBsZXZlckFuZ2xlcyA9IFstMC42MiwgMCwgMC42Ml07XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuanVuY3Rpb25MZXZlcixcbiAgICAgIHJvdGF0aW9uOiBsZXZlckFuZ2xlc1tpbmRleF0sXG4gICAgICBkdXJhdGlvbjogMTQwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG4gICAgdGhpcy5qdW5jdGlvbkxhbXBzLmZvckVhY2goKGxhbXAsIGkpID0+IHtcbiAgICAgIGxhbXAuc2V0RmlsbFN0eWxlKGkgPT09IGluZGV4ID8gMHhmZmQyNGMgOiAweDNiMmMxZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRyYWNrcy5kcmF3QWN0aXZlU3dpdGNoKHRoaXMuYWN0aXZlVHJhY2tHZngsIGluZGV4LCAwLjUpO1xuICB9XG5cbiAgcHJpdmF0ZSBkaXNwYXRjaE5leHRUcmFpbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5nYW1lU3RhdGUubW9kZSA9PT0gJ3NoaWZ0JyAmJiB0aGlzLmdhbWVTdGF0ZS50cmFpbk51bWJlciA+PSBTSElGVF9UT1RBTF9UUkFJTlMpIHtcbiAgICAgIHRoaXMuY29tcGxldGVTaGlmdCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZ2FtZVN0YXRlLnRyYWluTnVtYmVyKys7XG4gICAgaWYgKHRoaXMuc2hpZnRRdWV1ZS5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuc2hpZnRRdWV1ZSA9IHBpY2tTaGlmdFdvcmRzKFNISUZUX1RPVEFMX1RSQUlOUyk7XG4gICAgfVxuICAgIHRoaXMuY3VycmVudEVudHJ5ID0gdGhpcy5zaGlmdFF1ZXVlLnNoaWZ0KCkhO1xuXG4gICAgY29uc3QgeyB3b3JkcywgY29ycmVjdEluZGV4IH0gPSBidWlsZEJyYW5jaE9wdGlvbnModGhpcy5jdXJyZW50RW50cnkpO1xuICAgIHRoaXMuZ2FtZVN0YXRlLnRhcmdldFdvcmQgPSB0aGlzLmN1cnJlbnRFbnRyeS53b3JkO1xuICAgIHRoaXMuZ2FtZVN0YXRlLmJyYW5jaFdvcmRzID0gd29yZHM7XG4gICAgdGhpcy5nYW1lU3RhdGUuY29ycmVjdEJyYW5jaCA9IGNvcnJlY3RJbmRleDtcbiAgICB0aGlzLmdhbWVTdGF0ZS5zZWxlY3RlZEJyYW5jaCA9IG51bGw7XG4gICAgdGhpcy5nYW1lU3RhdGUucGxheWVyLnNlbGVjdGVkQnJhbmNoID0gbnVsbDtcbiAgICB0aGlzLmdhbWVTdGF0ZS5waGFzZSA9ICdhcHByb2FjaGluZyc7XG5cbiAgICB0aGlzLnBhUmVwbGF5Q291bnQgPSAwO1xuICAgIHRoaXMuY2FwdGlvblZpc2libGUgPSAhdGhpcy5hdWRpby5pc1NwZWVjaFN1cHBvcnRlZCgpO1xuXG4gICAgLy8gVXBkYXRlIHdvb2RlbiBzaWducyB3aXRoIHRoZSAzIHNpZ2h0IHdvcmRzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IHNpZ24gPSB0aGlzLmJyYW5jaFNpZ25zW2ldO1xuICAgICAgc2lnbi53b3JkVGV4dC5zZXRUZXh0KHdvcmRzW2ldKTtcbiAgICAgIC8vIFNjYWxlIGZvbnQgc2xpZ2h0bHkgZm9yIDctbGV0dGVyIHdvcmRzIHNvIG5vdGhpbmcgZXZlciBjbGlwc1xuICAgICAgc2lnbi53b3JkVGV4dC5zZXRGb250U2l6ZSh3b3Jkc1tpXS5sZW5ndGggPj0gNyA/ICcyOXB4JyA6ICczNHB4Jyk7XG4gICAgICB0aGlzLmRyYXdTaWduQm9hcmQoc2lnbiwgJ2lkbGUnKTtcbiAgICAgIHNpZ24ubGV2ZXJIYW5kbGUuc2V0Um90YXRpb24oLTAuNDUpO1xuICAgIH1cblxuICAgIHRoaXMuanVuY3Rpb25MZXZlci5zZXRSb3RhdGlvbigwKTtcbiAgICB0aGlzLmp1bmN0aW9uTGFtcHMuZm9yRWFjaCgobCkgPT4gbC5zZXRGaWxsU3R5bGUoMHgzYjJjMWUpKTtcbiAgICB0aGlzLnRyYWNrcy5kcmF3QWN0aXZlU3dpdGNoKHRoaXMuYWN0aXZlVHJhY2tHZngsIG51bGwsIDApO1xuXG4gICAgLy8gVGltZXRhYmxlIHNwZWVkdXAgd2l0aCBzdHJlYWsgY29tYm9zIChnZW50bGUgZm9yIEstRzIgYXQgc3RhcnQsIGJyaXNrZXIgb24gaGlnaCBzdHJlYWtzKVxuICAgIC8vIEluY29taW5nIGRpc3RhbmNlIGZyb20gcyA9IDQwIHRvIGp1bmN0aW9uIChzID0gNjI1KSBpcyA1ODVweCAtPiB+NS42cyBhdCBzdHJlYWsgMCwgfjMuNHMgYXQgc3RyZWFrIDYrXG4gICAgY29uc3Qgc3RyZWFrQm9vc3QgPSBNYXRoLm1pbih0aGlzLmdhbWVTdGF0ZS5zdHJlYWssIDYpICogMTE7XG4gICAgdGhpcy50cmFpblNwZWVkID0gMTA0ICsgc3RyZWFrQm9vc3Q7XG4gICAgdGhpcy50cmFpbkRpc3QgPSA0MDtcbiAgICB0aGlzLmFjdGl2ZUJyYW5jaCA9IDE7XG5cbiAgICAvLyBDb25maWd1cmUgY291cGxlZCBmcmVpZ2h0IGNhcnMgYmFzZWQgb24gc3RyZWFrXG4gICAgdGhpcy51cGRhdGVUcmFpbkNhcnMoKTtcbiAgICB0aGlzLnBvc2l0aW9uVHJhaW5BdCh0aGlzLnRyYWluRGlzdCwgMSk7XG5cbiAgICAvLyBBbm5vdW5jZSBvdmVyIHN0YXRpb24gUEFcbiAgICBjb25zdCBzcG9rZSA9IHRoaXMuYXVkaW8uYW5ub3VuY2VXb3JkKHRoaXMuY3VycmVudEVudHJ5LndvcmQsIHRydWUpO1xuICAgIGlmICghc3Bva2UpIHtcbiAgICAgIHRoaXMuY2FwdGlvblZpc2libGUgPSB0cnVlO1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZVBhQmFubmVyVGV4dCgpO1xuICAgIHRoaXMucHVsc2VQYUJhbm5lcigpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRyYWluQ2FycygpOiB2b2lkIHtcbiAgICBjb25zdCBzdHJlYWsgPSB0aGlzLmdhbWVTdGF0ZS5zdHJlYWs7XG4gICAgY29uc3QgaXNTcGFya2xpbmcgPSBzdHJlYWsgPj0gU1RSRUFLX1NQQVJLTEVfVEhSRVNIT0xEO1xuICAgIHRoaXMuZ2FtZVN0YXRlLmRvdWJsZVBvaW50cyA9IGlzU3BhcmtsaW5nO1xuXG4gICAgaWYgKGlzU3BhcmtsaW5nKSB7XG4gICAgICB0aGlzLmNhcjEuc2V0VGV4dHVyZSgnc3BhcmtsaW5nX2NhcicpO1xuICAgICAgdGhpcy5jYXIxLnNldFNjYWxlKDAuNDEpO1xuICAgICAgdGhpcy5jYXIxLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmNhcjIuc2V0VmlzaWJsZShzdHJlYWsgPj0gNik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2FyMS5zZXRUZXh0dXJlKCdmcmVpZ2h0X2NhcicpO1xuICAgICAgdGhpcy5jYXIxLnNldFNjYWxlKDAuMzkpO1xuICAgICAgdGhpcy5jYXIxLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmNhcjIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQYUJhbm5lclRleHQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY2FwdGlvblZpc2libGUgJiYgdGhpcy5nYW1lU3RhdGUudGFyZ2V0V29yZCkge1xuICAgICAgdGhpcy5wYUxhYmVsLnNldFRleHQoYFx1RDgzRFx1REQwQSAgUEE6IFwiJHt0aGlzLmdhbWVTdGF0ZS50YXJnZXRXb3JkfVwiYCk7XG4gICAgICB0aGlzLnBhU3ViTGFiZWwuc2V0VGV4dCgnVGFwIGhlcmUgdG8gaGVhciBhZ2FpbiBcdTAwQjcgRmxpcCBtYXRjaGluZyBsZXZlcicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBhTGFiZWwuc2V0VGV4dCgnXHVEODNEXHVERDBBICBSZXBsYXkgUEEnKTtcbiAgICAgIHRoaXMucGFTdWJMYWJlbC5zZXRUZXh0KCdMaXN0ZW4gY2FyZWZ1bGx5ICYgZmxpcCB0aGUgbWF0Y2hpbmcgdHJhY2shJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwdWxzZVBhQmFubmVyKCk6IHZvaWQge1xuICAgIHRoaXMuZHJhd1BhQmFubmVyQmcodHJ1ZSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMucGFCYW5uZXIsXG4gICAgICBzY2FsZVg6IHRoaXMucGFCYW5uZXIuc2NhbGVYICogMS4wNixcbiAgICAgIHNjYWxlWTogdGhpcy5wYUJhbm5lci5zY2FsZVkgKiAxLjA2LFxuICAgICAgZHVyYXRpb246IDE0MCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBlYXNlOiAnU2luZS5lYXNlSW5PdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmRyYXdQYUJhbm5lckJnKGZhbHNlKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRTogJHt0aGlzLmdhbWVTdGF0ZS5zY29yZX1gKTtcbiAgICBpZiAodGhpcy5nYW1lU3RhdGUubW9kZSA9PT0gJ3NoaWZ0Jykge1xuICAgICAgdGhpcy50cmFpblRleHQuc2V0VGV4dChgVHJhaW4gJHtNYXRoLm1pbih0aGlzLmdhbWVTdGF0ZS50cmFpbk51bWJlciwgU0hJRlRfVE9UQUxfVFJBSU5TKX0gLyAke1NISUZUX1RPVEFMX1RSQUlOU31gKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50cmFpblRleHQuc2V0VGV4dChgRW5kbGVzcyAjJHt0aGlzLmdhbWVTdGF0ZS50cmFpbk51bWJlcn1gKTtcbiAgICB9XG5cbiAgICBjb25zdCBzcGFya2xpbmcgPSB0aGlzLmdhbWVTdGF0ZS5kb3VibGVQb2ludHM7XG4gICAgdGhpcy5kcmF3U3RyZWFrQmcoc3BhcmtsaW5nKTtcbiAgICB0aGlzLnN0cmVha1RleHQuc2V0VGV4dChzcGFya2xpbmcgPyBgXHUyNjA1IFNUUkVBSzogJHt0aGlzLmdhbWVTdGF0ZS5zdHJlYWt9YCA6IGBTVFJFQUs6ICR7dGhpcy5nYW1lU3RhdGUuc3RyZWFrfWApO1xuICAgIHRoaXMuZG91YmxlQmFkZ2VUZXh0LnNldFRleHQoc3BhcmtsaW5nID8gJzJcdTAwRDcgU1BBUktMSU5HIEZSRUlHSFQhJyA6ICczKyBmb3IgMlx1MDBENyBGcmVpZ2h0Jyk7XG4gICAgdGhpcy5kb3VibGVCYWRnZVRleHQuc2V0Q29sb3Ioc3BhcmtsaW5nID8gJyNmZmYzYTgnIDogJyNlOGM5OTYnKTtcbiAgfVxuXG4gIHByaXZhdGUgZXZhbHVhdGVKdW5jdGlvbkFycml2YWwoKTogdm9pZCB7XG4gICAgY29uc3QgcGlja2VkID0gdGhpcy5nYW1lU3RhdGUuc2VsZWN0ZWRCcmFuY2g7XG4gICAgY29uc3QgY29ycmVjdCA9IHRoaXMuZ2FtZVN0YXRlLmNvcnJlY3RCcmFuY2g7XG5cbiAgICBpZiAocGlja2VkID09PSBjb3JyZWN0KSB7XG4gICAgICAvLyBDb3JyZWN0IHN3aXRjaCFcbiAgICAgIHRoaXMuZ2FtZVN0YXRlLmNvcnJlY3RDb3VudCsrO1xuICAgICAgdGhpcy5nYW1lU3RhdGUuc3RyZWFrKys7XG4gICAgICB0aGlzLmdhbWVTdGF0ZS5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5nYW1lU3RhdGUuYmVzdFN0cmVhaywgdGhpcy5nYW1lU3RhdGUuc3RyZWFrKTtcbiAgICAgIHRoaXMudXBkYXRlVHJhaW5DYXJzKCk7XG5cbiAgICAgIGNvbnN0IGJhc2VQdHMgPSAxMDA7XG4gICAgICBjb25zdCBtdWx0ID0gdGhpcy5nYW1lU3RhdGUuZG91YmxlUG9pbnRzID8gMiA6IDE7XG4gICAgICBjb25zdCBlYXJuZWQgPSBiYXNlUHRzICogbXVsdDtcbiAgICAgIHRoaXMuZ2FtZVN0YXRlLnNjb3JlICs9IGVhcm5lZDtcbiAgICAgIHRoaXMuZ2FtZVN0YXRlLnBoYXNlID0gJ2RlcGFydGluZyc7XG4gICAgICB0aGlzLmFjdGl2ZUJyYW5jaCA9IGNvcnJlY3Q7XG5cbiAgICAgIHRoaXMuZHJhd1NpZ25Cb2FyZCh0aGlzLmJyYW5jaFNpZ25zW2NvcnJlY3RdLCAnY29ycmVjdCcpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U3RlYW1XaGlzdGxlKHRoaXMuZ2FtZVN0YXRlLmRvdWJsZVBvaW50cyk7XG4gICAgICB0aGlzLnNwYXduU3BhcmtsZUJ1cnN0KFNJR05fWCwgQlJBTkNIX1lTW2NvcnJlY3RdLCB0aGlzLmdhbWVTdGF0ZS5kb3VibGVQb2ludHMgPyAyMiA6IDEyKTtcbiAgICAgIHRoaXMuc2hvd0Zsb2F0aW5nUG9pbnRzKFxuICAgICAgICBKVU5DVElPTl9YICsgNjAsXG4gICAgICAgIE1BSU5fWSAtIDU2LFxuICAgICAgICB0aGlzLmdhbWVTdGF0ZS5kb3VibGVQb2ludHMgPyBgKyR7ZWFybmVkfSAoMlx1MDBENyEpYCA6IGArJHtlYXJuZWR9YCxcbiAgICAgICAgdGhpcy5nYW1lU3RhdGUuZG91YmxlUG9pbnRzID8gJyNmZmU0NmInIDogJyNiN2ZmOWUnXG4gICAgICApO1xuXG4gICAgICAvLyBTcGVlZCB1cCBzbW9vdGhseSB0aHJvdWdoIHRoZSBzd2l0Y2hcbiAgICAgIHRoaXMudHJhaW5TcGVlZCA9IE1hdGgubWF4KDM2MCwgdGhpcy50cmFpblNwZWVkICogMi45KTtcbiAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIE1pc3NlZCBzd2l0Y2ggKHdyb25nIGJyYW5jaCBvciB1bnN3aXRjaGVkKSAtPiBmcmllbmRseSBNYWludGVuYW5jZSBUcm9sbGV5IHN0b3AhXG4gICAgICB0aGlzLmdhbWVTdGF0ZS5taXNzZWRDb3VudCsrO1xuICAgICAgdGhpcy5nYW1lU3RhdGUuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuZ2FtZVN0YXRlLmRvdWJsZVBvaW50cyA9IGZhbHNlO1xuICAgICAgdGhpcy5nYW1lU3RhdGUucGhhc2UgPSAnbWFpbnRlbmFuY2UnO1xuICAgICAgdGhpcy5tYWludGVuYW5jZVRpbWVyID0gMy41O1xuXG4gICAgICBpZiAoIXRoaXMubWlzc2VkV29yZHMuc29tZSgodykgPT4gdy53b3JkID09PSB0aGlzLmN1cnJlbnRFbnRyeS53b3JkKSkge1xuICAgICAgICB0aGlzLm1pc3NlZFdvcmRzLnB1c2godGhpcy5jdXJyZW50RW50cnkpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnVwZGF0ZVRyYWluQ2FycygpO1xuICAgICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVRyb2xsZXlCZWxsKCk7XG5cbiAgICAgIC8vIEhpZ2hsaWdodCB0aGUgY29ycmVjdCBicmFuY2ggZ2VudGx5ICYgc2hvdyBtYWludGVuYW5jZSByZXZpZXcgY2FyZFxuICAgICAgdGhpcy5kcmF3U2lnbkJvYXJkKHRoaXMuYnJhbmNoU2lnbnNbY29ycmVjdF0sICdoaW50Jyk7XG4gICAgICB0aGlzLnRyYWNrcy5kcmF3QWN0aXZlU3dpdGNoKHRoaXMuYWN0aXZlVHJhY2tHZngsIGNvcnJlY3QsIDAuNCk7XG4gICAgICB0aGlzLnNob3dNYWludGVuYW5jZUNhcmQodGhpcy5jdXJyZW50RW50cnkpO1xuXG4gICAgICAvLyBSZS1hbm5vdW5jZSB0aGUgd29yZCBzbyB0aGUgY2hpbGQgaGVhcnMgaXQgcGFpcmVkIHdpdGggdGhlIGhpZ2hsaWdodGVkIHRyaWNreSBsZXR0ZXJzXG4gICAgICB0aGlzLmF1ZGlvLmFubm91bmNlV29yZCh0aGlzLmN1cnJlbnRFbnRyeS53b3JkLCBmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93TWFpbnRlbmFuY2VDYXJkKGVudHJ5OiBTaWdodFdvcmRFbnRyeSk6IHZvaWQge1xuICAgIHRoaXMucmV2aWV3V29yZFByZWZpeC5zZXRUZXh0KGVudHJ5LnByZWZpeCk7XG4gICAgdGhpcy5yZXZpZXdXb3JkVHJpY2t5LnNldFRleHQoZW50cnkudHJpY2t5KTtcbiAgICB0aGlzLnJldmlld1dvcmRTdWZmaXguc2V0VGV4dChlbnRyeS5zdWZmaXgpO1xuICAgIHRoaXMucmV2aWV3VGlwVGV4dC5zZXRUZXh0KGVudHJ5LnRpcCk7XG5cbiAgICAvLyBNZWFzdXJlIGFuZCBjZW50ZXIgcHJlZml4ICsgdHJpY2t5ICsgc3VmZml4IGhvcml6b250YWxseSB3aXRoIGEgZ29sZGVuIHBpbGwgYmVoaW5kIHRyaWNreVxuICAgIGNvbnN0IHdQcmUgPSB0aGlzLnJldmlld1dvcmRQcmVmaXgud2lkdGg7XG4gICAgY29uc3Qgd1RyaSA9IHRoaXMucmV2aWV3V29yZFRyaWNreS53aWR0aDtcbiAgICBjb25zdCB3U3VmID0gdGhpcy5yZXZpZXdXb3JkU3VmZml4LndpZHRoO1xuICAgIGNvbnN0IHBhZFggPSA4O1xuICAgIGNvbnN0IHRvdGFsVyA9IHdQcmUgKyB3VHJpICsgd1N1ZiArIHBhZFggKiAyO1xuICAgIGNvbnN0IHN0YXJ0WCA9IC10b3RhbFcgLyAyO1xuXG4gICAgdGhpcy5yZXZpZXdXb3JkUHJlZml4LnNldFBvc2l0aW9uKHN0YXJ0WCwgLTEwKTtcbiAgICB0aGlzLnJldmlld1dvcmRUcmlja3kuc2V0UG9zaXRpb24oc3RhcnRYICsgd1ByZSArIHBhZFgsIC0xMCk7XG4gICAgdGhpcy5yZXZpZXdXb3JkU3VmZml4LnNldFBvc2l0aW9uKHN0YXJ0WCArIHdQcmUgKyBwYWRYICsgd1RyaSArIHBhZFgsIC0xMCk7XG5cbiAgICB0aGlzLnJldmlld1RyaWNreUJnLmNsZWFyKCk7XG4gICAgdGhpcy5yZXZpZXdUcmlja3lCZy5maWxsU3R5bGUoMHhmZmNiNDcsIDEpO1xuICAgIHRoaXMucmV2aWV3VHJpY2t5QmcuZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgc3RhcnRYICsgd1ByZSArIDIsXG4gICAgICAtMzgsXG4gICAgICB3VHJpICsgcGFkWCAqIDIgLSA0LFxuICAgICAgNTYsXG4gICAgICAxMFxuICAgICk7XG4gICAgdGhpcy5yZXZpZXdUcmlja3lCZy5saW5lU3R5bGUoMi41LCAweGI4NjgxNCwgMSk7XG4gICAgdGhpcy5yZXZpZXdUcmlja3lCZy5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIHN0YXJ0WCArIHdQcmUgKyAyLFxuICAgICAgLTM4LFxuICAgICAgd1RyaSArIHBhZFggKiAyIC0gNCxcbiAgICAgIDU2LFxuICAgICAgMTBcbiAgICApO1xuXG4gICAgdGhpcy5yZXZpZXdDYXJkLnNldFNjYWxlKDAuODYpO1xuICAgIHRoaXMucmV2aWV3Q2FyZC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnJldmlld0NhcmQsXG4gICAgICBzY2FsZVg6IDEsXG4gICAgICBzY2FsZVk6IDEsXG4gICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaE1haW50ZW5hbmNlU3RvcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5nYW1lU3RhdGUucGhhc2UgIT09ICdtYWludGVuYW5jZScpIHJldHVybjtcbiAgICB0aGlzLnJldmlld0NhcmQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5nYW1lU3RhdGUucGhhc2UgPSAnZGVwYXJ0aW5nJztcbiAgICB0aGlzLmFjdGl2ZUJyYW5jaCA9IHRoaXMuZ2FtZVN0YXRlLmNvcnJlY3RCcmFuY2g7XG4gICAgdGhpcy5nYW1lU3RhdGUuc2VsZWN0ZWRCcmFuY2ggPSB0aGlzLmFjdGl2ZUJyYW5jaDtcbiAgICB0aGlzLnRyYWluU3BlZWQgPSAyOTA7XG4gICAgdGhpcy5hdWRpby5wbGF5VHJhY2tDbGljaygpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVNoaWZ0KCk6IHZvaWQge1xuICAgIHRoaXMuZ2FtZVN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5nYW1lU3RhdGUucGhhc2UgPSAnY29tcGxldGUnO1xuICAgIHRoaXMuc2V0SHVkVmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5yZXZpZXdDYXJkLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3QgdG90YWwgPSBNYXRoLm1heCgxLCB0aGlzLmdhbWVTdGF0ZS5jb3JyZWN0Q291bnQgKyB0aGlzLmdhbWVTdGF0ZS5taXNzZWRDb3VudCk7XG4gICAgY29uc3QgYWNjdXJhY3kgPSBNYXRoLnJvdW5kKCh0aGlzLmdhbWVTdGF0ZS5jb3JyZWN0Q291bnQgLyB0b3RhbCkgKiAxMDApO1xuXG4gICAgdGhpcy5yZWNvcmRzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMucmVjb3Jkcy5oaWdoU2NvcmUsIHRoaXMuZ2FtZVN0YXRlLnNjb3JlKTtcbiAgICB0aGlzLnJlY29yZHMuYmVzdFN0cmVhayA9IE1hdGgubWF4KHRoaXMucmVjb3Jkcy5iZXN0U3RyZWFrLCB0aGlzLmdhbWVTdGF0ZS5iZXN0U3RyZWFrKTtcbiAgICB0aGlzLnJlY29yZHMuc2hpZnRzQ29tcGxldGVkICs9IDE7XG5cbiAgICB2b2lkIHNhdmVTdGF0ZSgnc3dpdGNoeWFyZF9yZWNvcmRzJywgdGhpcy5yZWNvcmRzKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTaGlmdENvbXBsZXRlKCk7XG5cbiAgICB0aGlzLm9uU2hpZnRDb21wbGV0ZT8uKHtcbiAgICAgIHNjb3JlOiB0aGlzLmdhbWVTdGF0ZS5zY29yZSxcbiAgICAgIGFjY3VyYWN5LFxuICAgICAgYmVzdFN0cmVhazogdGhpcy5nYW1lU3RhdGUuYmVzdFN0cmVhayxcbiAgICAgIG1pc3NlZFdvcmRzOiBbLi4udGhpcy5taXNzZWRXb3Jkc10sXG4gICAgICBoaWdoU2NvcmU6IHRoaXMucmVjb3Jkcy5oaWdoU2NvcmUsXG4gICAgICBtb2RlOiB0aGlzLmdhbWVTdGF0ZS5tb2RlLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RmxvYXRpbmdQb2ludHMoeDogbnVtYmVyLCB5OiBudW1iZXIsIGxhYmVsOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZC50ZXh0KHgsIHksIGxhYmVsLCB7XG4gICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICczNHB4JyxcbiAgICAgIGNvbG9yLFxuICAgICAgc3Ryb2tlOiAnIzMzMTcwOCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgfSk7XG4gICAgdHh0LnNldE9yaWdpbigwLjUpO1xuICAgIHR4dC5zZXREZXB0aCg1NSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHkgLSA1OCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDk1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHR4dC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBvc2l0aW9uVHJhaW5BdChkaXN0OiBudW1iZXIsIGJyYW5jaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbG9jb1Bvc2UgPSB0aGlzLnRyYWNrcy5zYW1wbGVSb3V0ZShkaXN0LCBicmFuY2gpO1xuICAgIHRoaXMubG9jb21vdGl2ZS5zZXRQb3NpdGlvbihsb2NvUG9zZS54LCBsb2NvUG9zZS55KTtcbiAgICB0aGlzLmxvY29tb3RpdmUuc2V0Um90YXRpb24obG9jb1Bvc2UuYW5nbGUpO1xuXG4gICAgdGhpcy5nYW1lU3RhdGUucGxheWVyLnggPSBNYXRoLnJvdW5kKGxvY29Qb3NlLngpO1xuICAgIHRoaXMuZ2FtZVN0YXRlLnBsYXllci55ID0gTWF0aC5yb3VuZChsb2NvUG9zZS55KTtcblxuICAgIGNvbnN0IGNhclNwYWNpbmcgPSAxMjQ7XG4gICAgaWYgKHRoaXMuY2FyMS52aXNpYmxlKSB7XG4gICAgICBjb25zdCBwMSA9IHRoaXMudHJhY2tzLnNhbXBsZVJvdXRlKGRpc3QgLSBjYXJTcGFjaW5nLCBicmFuY2gpO1xuICAgICAgdGhpcy5jYXIxLnNldFBvc2l0aW9uKHAxLngsIHAxLnkpO1xuICAgICAgdGhpcy5jYXIxLnNldFJvdGF0aW9uKHAxLmFuZ2xlKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuY2FyMi52aXNpYmxlKSB7XG4gICAgICBjb25zdCBwMiA9IHRoaXMudHJhY2tzLnNhbXBsZVJvdXRlKGRpc3QgLSBjYXJTcGFjaW5nICogMiwgYnJhbmNoKTtcbiAgICAgIHRoaXMuY2FyMi5zZXRQb3NpdGlvbihwMi54LCBwMi55KTtcbiAgICAgIHRoaXMuY2FyMi5zZXRSb3RhdGlvbihwMi5hbmdsZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blN0ZWFtUHVmZigpOiB2b2lkIHtcbiAgICAvLyBTbW9rZXN0YWNrIHNpdHMgKzM5cHggZm9yd2FyZCBhbG9uZyB0aGUgbG9jb21vdGl2ZSdzIGhlYWRpbmdcbiAgICBjb25zdCBzeCA9IHRoaXMubG9jb21vdGl2ZS54ICsgTWF0aC5jb3ModGhpcy5sb2NvbW90aXZlLnJvdGF0aW9uKSAqIDM5O1xuICAgIGNvbnN0IHN5ID0gdGhpcy5sb2NvbW90aXZlLnkgKyBNYXRoLnNpbih0aGlzLmxvY29tb3RpdmUucm90YXRpb24pICogMzk7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2Uoc3gsIHN5LCAnc3RlYW1fcHVmZicpO1xuICAgIHNwcml0ZS5zZXREZXB0aCgyOCk7XG4gICAgc3ByaXRlLnNldEFscGhhKDAuODIpO1xuICAgIHNwcml0ZS5zZXRTY2FsZSgwLjI4KTtcbiAgICB0aGlzLnN0ZWFtUHVmZnMucHVzaCh7XG4gICAgICBzcHJpdGUsXG4gICAgICB2eDogLTE4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTYsXG4gICAgICB2eTogLTIyICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogMC43NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgc3RhcnRTY2FsZTogMC4yOCxcbiAgICAgIGVuZFNjYWxlOiAwLjg1ICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BhcmtsZUJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40O1xuICAgICAgY29uc3Qgc3BkID0gNjUgKyBNYXRoLnJhbmRvbSgpICogMTQ1O1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoeCwgeSwgJ2dvbGRfc3RhcicpO1xuICAgICAgc3ByaXRlLnNldERlcHRoKDQ1KTtcbiAgICAgIHNwcml0ZS5zZXRTY2FsZSgwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUpO1xuICAgICAgc3ByaXRlLnNldFRpbnQoaSAlIDIgPT09IDAgPyAweGZmZTQ2YiA6IDB4ZmZiMzQ3KTtcbiAgICAgIHRoaXMuc3BhcmtsZXMucHVzaCh7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjU1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUsXG4gICAgICAgIHJvdFNwZWVkOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA4LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsSGFyZHdhcmVHYW1lcGFkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmdhbWVTdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGlmICghcGFkcykgcmV0dXJuO1xuICAgIGNvbnN0IHBhZCA9IHBhZHMuZmluZCgocCkgPT4gcCAmJiBwLmNvbm5lY3RlZCk7XG4gICAgaWYgKCFwYWQpIHJldHVybjtcblxuICAgIGNvbnN0IHByZXNzZWQgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IGIucHJlc3NlZCk7XG4gICAgY29uc3QganVzdFByZXNzZWQgPSAoaWR4OiBudW1iZXIpID0+IHByZXNzZWRbaWR4XSAmJiAhdGhpcy5sYXN0R2FtZXBhZEJ1dHRvbnNbaWR4XTtcblxuICAgIGlmICh0aGlzLmdhbWVTdGF0ZS5waGFzZSA9PT0gJ21haW50ZW5hbmNlJykge1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDApIHx8IGp1c3RQcmVzc2VkKDEpKSB7XG4gICAgICAgIHRoaXMuZmluaXNoTWFpbnRlbmFuY2VTdG9wKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmdhbWVTdGF0ZS5waGFzZSA9PT0gJ2FwcHJvYWNoaW5nJykge1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDEyKSB8fCBqdXN0UHJlc3NlZCgzKSkgdGhpcy5zZWxlY3RCcmFuY2goMCk7IC8vIEQtcGFkIFVwIG9yIFlcbiAgICAgIGVsc2UgaWYgKGp1c3RQcmVzc2VkKDE1KSB8fCBqdXN0UHJlc3NlZCgwKSB8fCBqdXN0UHJlc3NlZCgyKSkgdGhpcy5zZWxlY3RCcmFuY2goMSk7IC8vIEQtcGFkIFJpZ2h0IC8gQSAvIFhcbiAgICAgIGVsc2UgaWYgKGp1c3RQcmVzc2VkKDEzKSB8fCBqdXN0UHJlc3NlZCgxKSkgdGhpcy5zZWxlY3RCcmFuY2goMik7IC8vIEQtcGFkIERvd24gb3IgQlxuICAgICAgZWxzZSBpZiAoanVzdFByZXNzZWQoNCkgfHwganVzdFByZXNzZWQoNSkpIHRoaXMucmVwbGF5UEEoKTsgLy8gTEIgLyBSQlxuICAgIH1cbiAgICB0aGlzLmxhc3RHYW1lcGFkQnV0dG9ucyA9IHByZXNzZWQ7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzUGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YU1zIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICAvKiogRGV0ZXJtaW5pc3RpYyBmaXhlZC10aW1lc3RlcCBzaW11bGF0aW9uIHN0ZXAgKGFsc28gY2FsbGVkIGJ5IHdpbmRvdy5nYW1lLnNpbSkuICovXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wdWxzZVRpbWUgKz0gZHQ7XG4gICAgdGhpcy5wb2xsSGFyZHdhcmVHYW1lcGFkKCk7XG5cbiAgICAvLyBVcGRhdGUgc3RlYW0gcHVmZnNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zdGVhbVB1ZmZzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5zdGVhbVB1ZmZzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnN0ZWFtUHVmZnMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHUgPSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgICBwLnNwcml0ZS54ICs9IHAudnggKiBkdDtcbiAgICAgIHAuc3ByaXRlLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC5zcHJpdGUuc2V0U2NhbGUocC5zdGFydFNjYWxlICsgKHAuZW5kU2NhbGUgLSBwLnN0YXJ0U2NhbGUpICogdSk7XG4gICAgICBwLnNwcml0ZS5zZXRBbHBoYSgwLjc1ICogKDEgLSB1KSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHNwYXJrbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrbGVzW2ldO1xuICAgICAgcy5saWZlICs9IGR0O1xuICAgICAgaWYgKHMubGlmZSA+PSBzLm1heExpZmUpIHtcbiAgICAgICAgcy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnNwYXJrbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCB1ID0gcy5saWZlIC8gcy5tYXhMaWZlO1xuICAgICAgcy5zcHJpdGUueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnNwcml0ZS55ICs9IHMudnkgKiBkdDtcbiAgICAgIHMudnggKj0gMC45NjtcbiAgICAgIHMudnkgKj0gMC45NjtcbiAgICAgIHMuc3ByaXRlLnJvdGF0aW9uICs9IHMucm90U3BlZWQgKiBkdDtcbiAgICAgIHMuc3ByaXRlLnNldEFscGhhKDEgLSB1KTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgbGl2ZSB0cmFpbiBsb29wIG9uIFRpdGxlIC8gU3VtbWFyeSBzY3JlZW5zIHNvIHRoZSB0YWJsZXRvcCBmZWVscyBhbGl2ZVxuICAgIGlmICh0aGlzLmdhbWVTdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy50aXRsZVRyYWluRGlzdCArPSAxMTAgKiBkdDtcbiAgICAgIGNvbnN0IG1heFJvdXRlID0gdGhpcy50cmFja3MuZ2V0TWFpbkxlbmd0aCgpICsgdGhpcy50cmFja3MuZ2V0QnJhbmNoTGVuZ3RoKDEpICsgMTIwO1xuICAgICAgaWYgKHRoaXMudGl0bGVUcmFpbkRpc3QgPiBtYXhSb3V0ZSkge1xuICAgICAgICB0aGlzLnRpdGxlVHJhaW5EaXN0ID0gMDtcbiAgICAgIH1cbiAgICAgIHRoaXMucG9zaXRpb25UcmFpbkF0KHRoaXMudGl0bGVUcmFpbkRpc3QsIDEpO1xuICAgICAgdGhpcy5zdGVhbVRpbWVyICs9IGR0O1xuICAgICAgaWYgKHRoaXMuc3RlYW1UaW1lciA+PSAwLjI0KSB7XG4gICAgICAgIHRoaXMuc3RlYW1UaW1lciA9IDA7XG4gICAgICAgIHRoaXMuc3Bhd25TdGVhbVB1ZmYoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBQdWxzZSBhY3RpdmUgdHJhY2sgaGlnaGxpZ2h0XG4gICAgaWYgKHRoaXMuZ2FtZVN0YXRlLnNlbGVjdGVkQnJhbmNoICE9PSBudWxsICYmIHRoaXMuZ2FtZVN0YXRlLnBoYXNlID09PSAnYXBwcm9hY2hpbmcnKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMucHVsc2VUaW1lICogNik7XG4gICAgICB0aGlzLnRyYWNrcy5kcmF3QWN0aXZlU3dpdGNoKHRoaXMuYWN0aXZlVHJhY2tHZngsIHRoaXMuZ2FtZVN0YXRlLnNlbGVjdGVkQnJhbmNoLCBwdWxzZSk7XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZSBNYWludGVuYW5jZSBUcm9sbGV5IHNtb290aGx5IGFsb25nIHNpZGluZ1xuICAgIGNvbnN0IHRhcmdldFRyb2xsZXlUID0gdGhpcy5nYW1lU3RhdGUucGhhc2UgPT09ICdtYWludGVuYW5jZScgPyAwLjkyIDogMC4wO1xuICAgIHRoaXMudHJvbGxleVQgKz0gKHRhcmdldFRyb2xsZXlUIC0gdGhpcy50cm9sbGV5VCkgKiBNYXRoLm1pbigxLCBkdCAqIDYpO1xuICAgIGNvbnN0IHRQb3NlID0gdGhpcy50cmFja3Muc2FtcGxlTWFpbnRlbmFuY2VTaWRpbmcodGhpcy50cm9sbGV5VCk7XG4gICAgdGhpcy50cm9sbGV5LnNldFBvc2l0aW9uKHRQb3NlLngsIHRQb3NlLnkpO1xuICAgIHRoaXMudHJvbGxleS5zZXRSb3RhdGlvbih0UG9zZS5hbmdsZSk7XG5cbiAgICAvLyBUcmFpbiBzdGF0ZSBtYWNoaW5lXG4gICAgaWYgKHRoaXMuZ2FtZVN0YXRlLnBoYXNlID09PSAnYXBwcm9hY2hpbmcnKSB7XG4gICAgICB0aGlzLnRyYWluRGlzdCArPSB0aGlzLnRyYWluU3BlZWQgKiBkdDtcbiAgICAgIGNvbnN0IGp1bmN0aW9uRGlzdCA9IHRoaXMudHJhY2tzLmdldE1haW5MZW5ndGgoKTtcbiAgICAgIGlmICh0aGlzLnRyYWluRGlzdCA+PSBqdW5jdGlvbkRpc3QpIHtcbiAgICAgICAgdGhpcy50cmFpbkRpc3QgPSBqdW5jdGlvbkRpc3Q7XG4gICAgICAgIHRoaXMucG9zaXRpb25UcmFpbkF0KHRoaXMudHJhaW5EaXN0LCB0aGlzLmFjdGl2ZUJyYW5jaCk7XG4gICAgICAgIHRoaXMuZXZhbHVhdGVKdW5jdGlvbkFycml2YWwoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucG9zaXRpb25UcmFpbkF0KHRoaXMudHJhaW5EaXN0LCAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gUHVmZiBzdGVhbSB3aGlsZSBjaHVnZ2luZ1xuICAgICAgdGhpcy5zdGVhbVRpbWVyICs9IGR0O1xuICAgICAgaWYgKHRoaXMuc3RlYW1UaW1lciA+PSAwLjE5KSB7XG4gICAgICAgIHRoaXMuc3RlYW1UaW1lciA9IDA7XG4gICAgICAgIHRoaXMuc3Bhd25TdGVhbVB1ZmYoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU3BhcmtsaW5nIGZyZWlnaHQgdHJhaWwgd2hlbiAyeCBhY3RpdmVcbiAgICAgIGlmICh0aGlzLmdhbWVTdGF0ZS5kb3VibGVQb2ludHMgJiYgdGhpcy5jYXIxLnZpc2libGUpIHtcbiAgICAgICAgdGhpcy5zcGFya2xlVGltZXIgKz0gZHQ7XG4gICAgICAgIGlmICh0aGlzLnNwYXJrbGVUaW1lciA+PSAwLjEyKSB7XG4gICAgICAgICAgdGhpcy5zcGFya2xlVGltZXIgPSAwO1xuICAgICAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuaW1hZ2UoXG4gICAgICAgICAgICB0aGlzLmNhcjEueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDQ0LFxuICAgICAgICAgICAgdGhpcy5jYXIxLnkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyOCxcbiAgICAgICAgICAgICdnb2xkX3N0YXInXG4gICAgICAgICAgKTtcbiAgICAgICAgICBzcC5zZXREZXB0aCgyNik7XG4gICAgICAgICAgc3Auc2V0U2NhbGUoMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjI1KTtcbiAgICAgICAgICB0aGlzLnNwYXJrbGVzLnB1c2goe1xuICAgICAgICAgICAgc3ByaXRlOiBzcCxcbiAgICAgICAgICAgIHZ4OiAtMjUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyMCxcbiAgICAgICAgICAgIHZ5OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNCxcbiAgICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgICBtYXhMaWZlOiAwLjQ4LFxuICAgICAgICAgICAgcm90U3BlZWQ6IDUsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuZ2FtZVN0YXRlLnBoYXNlID09PSAnbWFpbnRlbmFuY2UnKSB7XG4gICAgICB0aGlzLm1haW50ZW5hbmNlVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5tYWludGVuYW5jZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5maW5pc2hNYWludGVuYW5jZVN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuZ2FtZVN0YXRlLnBoYXNlID09PSAnZGVwYXJ0aW5nJykge1xuICAgICAgdGhpcy50cmFpbkRpc3QgKz0gdGhpcy50cmFpblNwZWVkICogZHQ7XG4gICAgICB0aGlzLnBvc2l0aW9uVHJhaW5BdCh0aGlzLnRyYWluRGlzdCwgdGhpcy5hY3RpdmVCcmFuY2gpO1xuXG4gICAgICB0aGlzLnN0ZWFtVGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5zdGVhbVRpbWVyID49IDAuMTEpIHtcbiAgICAgICAgdGhpcy5zdGVhbVRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5zcGF3blN0ZWFtUHVmZigpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBleGl0RGlzdCA9IHRoaXMudHJhY2tzLmdldE1haW5MZW5ndGgoKSArIChCUkFOQ0hfRU5EX1ggLSBKVU5DVElPTl9YKSArIDE4MDtcbiAgICAgIGlmICh0aGlzLnRyYWluRGlzdCA+PSBleGl0RGlzdCkge1xuICAgICAgICB0aGlzLmRpc3BhdGNoTmV4dFRyYWluKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgaW50ZXJmYWNlIFRyYWNrUG9zZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBhbmdsZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY29uc3QgV09STERfVyA9IDEyODA7XG5leHBvcnQgY29uc3QgV09STERfSCA9IDcyMDtcblxuZXhwb3J0IGNvbnN0IE1BSU5fU1RBUlRfWCA9IC0xNjA7XG5leHBvcnQgY29uc3QgSlVOQ1RJT05fWCA9IDQ2NTtcbmV4cG9ydCBjb25zdCBNQUlOX1kgPSAzNjA7XG5leHBvcnQgY29uc3QgQlJBTkNIX1lTID0gWzE4OCwgMzYwLCA1MzJdIGFzIGNvbnN0O1xuZXhwb3J0IGNvbnN0IFNJR05fWCA9IDk3NTtcbmV4cG9ydCBjb25zdCBCUkFOQ0hfRU5EX1ggPSAxNDQwO1xuXG5jb25zdCBDVVJWRV9FTkRfWCA9IDc2MDtcblxuaW50ZXJmYWNlIFNhbXBsZVBvaW50IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGRpc3Q6IG51bWJlcjtcbiAgYW5nbGU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFRyYWNrR2VvbWV0cnkge1xuICBwcml2YXRlIHJlYWRvbmx5IGJyYW5jaFNhbXBsZXM6IFNhbXBsZVBvaW50W11bXSA9IFtdO1xuICBwcml2YXRlIHJlYWRvbmx5IGJyYW5jaExlbmd0aHM6IG51bWJlcltdID0gW107XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgZm9yIChsZXQgYiA9IDA7IGIgPCAzOyBiKyspIHtcbiAgICAgIGNvbnN0IHB0cyA9IHRoaXMuYnVpbGRCcmFuY2hTYW1wbGVzKGIpO1xuICAgICAgdGhpcy5icmFuY2hTYW1wbGVzLnB1c2gocHRzKTtcbiAgICAgIHRoaXMuYnJhbmNoTGVuZ3Rocy5wdXNoKHB0c1twdHMubGVuZ3RoIC0gMV0uZGlzdCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldE1haW5MZW5ndGgoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gSlVOQ1RJT05fWCAtIE1BSU5fU1RBUlRfWDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRCcmFuY2hMZW5ndGgoYnJhbmNoOiBudW1iZXIpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmJyYW5jaExlbmd0aHNbYnJhbmNoXSA/PyA5MDA7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQnJhbmNoU2FtcGxlcyhicmFuY2g6IG51bWJlcik6IFNhbXBsZVBvaW50W10ge1xuICAgIGNvbnN0IHRhcmdldFkgPSBCUkFOQ0hfWVNbYnJhbmNoXTtcbiAgICBjb25zdCByYXc6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVtdID0gW107XG5cbiAgICBpZiAoYnJhbmNoID09PSAxKSB7XG4gICAgICAvLyBTdHJhaWdodCBtaWRkbGUgdHJhY2tcbiAgICAgIGNvbnN0IHN0ZXBzID0gNDg7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgICAgIHJhdy5wdXNoKHtcbiAgICAgICAgICB4OiBKVU5DVElPTl9YICsgKEJSQU5DSF9FTkRfWCAtIEpVTkNUSU9OX1gpICogdCxcbiAgICAgICAgICB5OiBNQUlOX1ksXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBTbW9vdGggY3ViaWMgQmV6aWVyIGN1cnZlIGZyb20ganVuY3Rpb24gdG8gYnJhbmNoIGxhbmUsIHRoZW4gc3RyYWlnaHQgb3V0XG4gICAgICBjb25zdCBwMCA9IHsgeDogSlVOQ1RJT05fWCwgeTogTUFJTl9ZIH07XG4gICAgICBjb25zdCBwMSA9IHsgeDogSlVOQ1RJT05fWCArIDEzNSwgeTogTUFJTl9ZIH07XG4gICAgICBjb25zdCBwMiA9IHsgeDogQ1VSVkVfRU5EX1ggLSAxMzUsIHk6IHRhcmdldFkgfTtcbiAgICAgIGNvbnN0IHAzID0geyB4OiBDVVJWRV9FTkRfWCwgeTogdGFyZ2V0WSB9O1xuXG4gICAgICBjb25zdCBjdXJ2ZVN0ZXBzID0gNDQ7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBjdXJ2ZVN0ZXBzOyBpKyspIHtcbiAgICAgICAgY29uc3QgdCA9IGkgLyBjdXJ2ZVN0ZXBzO1xuICAgICAgICBjb25zdCB1ID0gMSAtIHQ7XG4gICAgICAgIGNvbnN0IHggPVxuICAgICAgICAgIHUgKiB1ICogdSAqIHAwLnggK1xuICAgICAgICAgIDMgKiB1ICogdSAqIHQgKiBwMS54ICtcbiAgICAgICAgICAzICogdSAqIHQgKiB0ICogcDIueCArXG4gICAgICAgICAgdCAqIHQgKiB0ICogcDMueDtcbiAgICAgICAgY29uc3QgeSA9XG4gICAgICAgICAgdSAqIHUgKiB1ICogcDAueSArXG4gICAgICAgICAgMyAqIHUgKiB1ICogdCAqIHAxLnkgK1xuICAgICAgICAgIDMgKiB1ICogdCAqIHQgKiBwMi55ICtcbiAgICAgICAgICB0ICogdCAqIHQgKiBwMy55O1xuICAgICAgICByYXcucHVzaCh7IHgsIHkgfSk7XG4gICAgICB9XG4gICAgICBjb25zdCBzdHJhaWdodFN0ZXBzID0gMjQ7XG4gICAgICBmb3IgKGxldCBpID0gMTsgaSA8PSBzdHJhaWdodFN0ZXBzOyBpKyspIHtcbiAgICAgICAgY29uc3QgdCA9IGkgLyBzdHJhaWdodFN0ZXBzO1xuICAgICAgICByYXcucHVzaCh7XG4gICAgICAgICAgeDogQ1VSVkVfRU5EX1ggKyAoQlJBTkNIX0VORF9YIC0gQ1VSVkVfRU5EX1gpICogdCxcbiAgICAgICAgICB5OiB0YXJnZXRZLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBvdXQ6IFNhbXBsZVBvaW50W10gPSBbXTtcbiAgICBsZXQgYWNjID0gMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJhdy5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGkgPiAwKSB7XG4gICAgICAgIGFjYyArPSBNYXRoLmh5cG90KHJhd1tpXS54IC0gcmF3W2kgLSAxXS54LCByYXdbaV0ueSAtIHJhd1tpIC0gMV0ueSk7XG4gICAgICB9XG4gICAgICBjb25zdCBwcmV2ID0gcmF3W01hdGgubWF4KDAsIGkgLSAxKV07XG4gICAgICBjb25zdCBuZXh0ID0gcmF3W01hdGgubWluKHJhdy5sZW5ndGggLSAxLCBpICsgMSldO1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKG5leHQueSAtIHByZXYueSwgbmV4dC54IC0gcHJldi54KTtcbiAgICAgIG91dC5wdXNoKHsgeDogcmF3W2ldLngsIHk6IHJhd1tpXS55LCBkaXN0OiBhY2MsIGFuZ2xlIH0pO1xuICAgIH1cbiAgICByZXR1cm4gb3V0O1xuICB9XG5cbiAgLyoqXG4gICAqIFNhbXBsZSBwb3NpdGlvbiAmIHRhbmdlbnQgYW5nbGUgYWxvbmcgdGhlIGZ1bGwgcm91dGUgKGluY29taW5nIG1haW4gdHJhY2sgKyBjaG9zZW4gYnJhbmNoKS5cbiAgICogYHNgIGlzIGRpc3RhbmNlIGluIHdvcmxkIHBpeGVscyBmcm9tIE1BSU5fU1RBUlRfWCAocyA9IDAgaXMgTUFJTl9TVEFSVF9YOyBzID0gZ2V0TWFpbkxlbmd0aCgpIGlzIEpVTkNUSU9OX1gpLlxuICAgKi9cbiAgcHVibGljIHNhbXBsZVJvdXRlKHM6IG51bWJlciwgYnJhbmNoOiBudW1iZXIpOiBUcmFja1Bvc2Uge1xuICAgIGNvbnN0IG1haW5MZW4gPSB0aGlzLmdldE1haW5MZW5ndGgoKTtcbiAgICBpZiAocyA8PSBtYWluTGVuKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICB4OiBNQUlOX1NUQVJUX1ggKyBzLFxuICAgICAgICB5OiBNQUlOX1ksXG4gICAgICAgIGFuZ2xlOiAwLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBjb25zdCBicmFuY2hEaXN0ID0gcyAtIG1haW5MZW47XG4gICAgY29uc3QgcHRzID0gdGhpcy5icmFuY2hTYW1wbGVzW2JyYW5jaF0gPz8gdGhpcy5icmFuY2hTYW1wbGVzWzFdO1xuICAgIGlmIChicmFuY2hEaXN0IDw9IDApIHtcbiAgICAgIHJldHVybiB7IHg6IHB0c1swXS54LCB5OiBwdHNbMF0ueSwgYW5nbGU6IHB0c1swXS5hbmdsZSB9O1xuICAgIH1cbiAgICBjb25zdCBsYXN0ID0gcHRzW3B0cy5sZW5ndGggLSAxXTtcbiAgICBpZiAoYnJhbmNoRGlzdCA+PSBsYXN0LmRpc3QpIHtcbiAgICAgIGNvbnN0IGV4dHJhID0gYnJhbmNoRGlzdCAtIGxhc3QuZGlzdDtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHg6IGxhc3QueCArIE1hdGguY29zKGxhc3QuYW5nbGUpICogZXh0cmEsXG4gICAgICAgIHk6IGxhc3QueSArIE1hdGguc2luKGxhc3QuYW5nbGUpICogZXh0cmEsXG4gICAgICAgIGFuZ2xlOiBsYXN0LmFuZ2xlLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICAvLyBCaW5hcnkgc2VhcmNoIGZvciBzZWdtZW50XG4gICAgbGV0IGxvID0gMDtcbiAgICBsZXQgaGkgPSBwdHMubGVuZ3RoIC0gMTtcbiAgICB3aGlsZSAobG8gKyAxIDwgaGkpIHtcbiAgICAgIGNvbnN0IG1pZCA9IChsbyArIGhpKSA+PiAxO1xuICAgICAgaWYgKHB0c1ttaWRdLmRpc3QgPD0gYnJhbmNoRGlzdCkgbG8gPSBtaWQ7XG4gICAgICBlbHNlIGhpID0gbWlkO1xuICAgIH1cbiAgICBjb25zdCBhID0gcHRzW2xvXTtcbiAgICBjb25zdCBiID0gcHRzW2hpXTtcbiAgICBjb25zdCBzZWdMZW4gPSBNYXRoLm1heCgwLjAwMDEsIGIuZGlzdCAtIGEuZGlzdCk7XG4gICAgY29uc3QgdCA9IChicmFuY2hEaXN0IC0gYS5kaXN0KSAvIHNlZ0xlbjtcbiAgICByZXR1cm4ge1xuICAgICAgeDogYS54ICsgKGIueCAtIGEueCkgKiB0LFxuICAgICAgeTogYS55ICsgKGIueSAtIGEueSkgKiB0LFxuICAgICAgYW5nbGU6IFBoYXNlci5NYXRoLkFuZ2xlLlJvdGF0ZVRvKGEuYW5nbGUsIGIuYW5nbGUsIE1hdGguYWJzKFBoYXNlci5NYXRoLkFuZ2xlLldyYXAoYi5hbmdsZSAtIGEuYW5nbGUpKSAqIHQpLFxuICAgIH07XG4gIH1cblxuICAvKiogTWFpbnRlbmFuY2UgdHJvbGxleSBzaWRpbmcgY3VydmUgKHQgaW4gWzAsIDFdIGZyb20gcGFya2VkIHNwdXIgdXAgdG8gbmVhciBqdW5jdGlvbikuICovXG4gIHB1YmxpYyBzYW1wbGVNYWludGVuYW5jZVNpZGluZyh0OiBudW1iZXIpOiBUcmFja1Bvc2Uge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBQaGFzZXIuTWF0aC5DbGFtcCh0LCAwLCAxKTtcbiAgICBjb25zdCB4MCA9IDI2NTtcbiAgICBjb25zdCB5MCA9IDU5NTtcbiAgICBjb25zdCB4MSA9IDQ0NTtcbiAgICBjb25zdCB5MSA9IDQ1NTtcbiAgICBjb25zdCB4ID0geDAgKyAoeDEgLSB4MCkgKiBjbGFtcGVkO1xuICAgIGNvbnN0IHkgPSB5MCArICh5MSAtIHkwKSAqIGNsYW1wZWQ7XG4gICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKHkxIC0geTAsIHgxIC0geDApO1xuICAgIHJldHVybiB7IHgsIHksIGFuZ2xlIH07XG4gIH1cblxuICAvKiogRHJhdyBzdGF0aWMgZ3JhdmVsIGJhbGxhc3QsIHdvb2RlbiBzbGVlcGVycywgYW5kIHN0ZWVsIHJhaWxzIGZvciB0aGUgZW50aXJlIHN3aXRjaHlhcmQuICovXG4gIHB1YmxpYyBkcmF3U3RhdGljVHJhY2tzKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyk6IHZvaWQge1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IG1haW5QdHM6IFNhbXBsZVBvaW50W10gPSBbXTtcbiAgICBjb25zdCBtYWluU3RlcHMgPSAyNjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBtYWluU3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgeCA9IE1BSU5fU1RBUlRfWCArICgoSlVOQ1RJT05fWCAtIE1BSU5fU1RBUlRfWCkgKiBpKSAvIG1haW5TdGVwcztcbiAgICAgIG1haW5QdHMucHVzaCh7IHgsIHk6IE1BSU5fWSwgZGlzdDogeCAtIE1BSU5fU1RBUlRfWCwgYW5nbGU6IDAgfSk7XG4gICAgfVxuXG4gICAgLy8gTWFpbnRlbmFuY2Ugc2lkaW5nIHNwdXIgKGRyYXduIHVuZGVybmVhdGgpXG4gICAgY29uc3Qgc2lkaW5nUHRzOiBTYW1wbGVQb2ludFtdID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMTQ7IGkrKykge1xuICAgICAgY29uc3QgcCA9IHRoaXMuc2FtcGxlTWFpbnRlbmFuY2VTaWRpbmcoaSAvIDE0KTtcbiAgICAgIHNpZGluZ1B0cy5wdXNoKHsgLi4ucCwgZGlzdDogaSAqIDE4IH0pO1xuICAgIH1cbiAgICB0aGlzLmRyYXdUcmFja1NlZ21lbnQoZywgc2lkaW5nUHRzLCAweDliOGU3YiwgMHg2ZjRhMmUsIDB4N2M4MzhhLCAxNCk7XG5cbiAgICAvLyBCYWxsYXN0ICYgc2xlZXBlcnMgZm9yIGFsbCAzIGJyYW5jaGVzIGZpcnN0LCB0aGVuIG1haW5cbiAgICBmb3IgKGxldCBiID0gMDsgYiA8IDM7IGIrKykge1xuICAgICAgdGhpcy5kcmF3QmFsbGFzdChnLCB0aGlzLmJyYW5jaFNhbXBsZXNbYl0sIDU0KTtcbiAgICB9XG4gICAgdGhpcy5kcmF3QmFsbGFzdChnLCBtYWluUHRzLCA1NCk7XG5cbiAgICBmb3IgKGxldCBiID0gMDsgYiA8IDM7IGIrKykge1xuICAgICAgdGhpcy5kcmF3U2xlZXBlcnMoZywgdGhpcy5icmFuY2hTYW1wbGVzW2JdLCAyMiwgNDIsIDcpO1xuICAgIH1cbiAgICB0aGlzLmRyYXdTbGVlcGVycyhnLCBtYWluUHRzLCAyMiwgNDIsIDcpO1xuXG4gICAgLy8gU3RlZWwgcmFpbHNcbiAgICBmb3IgKGxldCBiID0gMDsgYiA8IDM7IGIrKykge1xuICAgICAgdGhpcy5kcmF3UmFpbHMoZywgdGhpcy5icmFuY2hTYW1wbGVzW2JdLCAxNSwgMHg0YjU1NWYsIDB4YzdkMmRjLCA0LjUpO1xuICAgIH1cbiAgICB0aGlzLmRyYXdSYWlscyhnLCBtYWluUHRzLCAxNSwgMHg0YjU1NWYsIDB4YzdkMmRjLCA0LjUpO1xuXG4gICAgLy8gQnJhc3MganVuY3Rpb24gcGxhdGUgdW5kZXJuZWF0aCB0aGUgMy13YXkgZnJvZ1xuICAgIGcuZmlsbFN0eWxlKDB4NGMzNzIzLCAwLjkyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChKVU5DVElPTl9YIC0gMjQsIE1BSU5fWSAtIDM0LCA2MiwgNjgsIDEwKTtcbiAgICBnLmxpbmVTdHlsZSgzLCAweGQ4YTg0ZSwgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChKVU5DVElPTl9YIC0gMjQsIE1BSU5fWSAtIDM0LCA2MiwgNjgsIDEwKTtcblxuICAgIC8vIEJyYXNzIHJpdmV0cyBvbiBqdW5jdGlvbiBwbGF0ZVxuICAgIGcuZmlsbFN0eWxlKDB4ZjVkNDgyLCAxKTtcbiAgICBjb25zdCByaXZldHMgPSBbXG4gICAgICBbSlVOQ1RJT05fWCAtIDE1LCBNQUlOX1kgLSAyNV0sXG4gICAgICBbSlVOQ1RJT05fWCArIDI5LCBNQUlOX1kgLSAyNV0sXG4gICAgICBbSlVOQ1RJT05fWCAtIDE1LCBNQUlOX1kgKyAyNV0sXG4gICAgICBbSlVOQ1RJT05fWCArIDI5LCBNQUlOX1kgKyAyNV0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtyeCwgcnldIG9mIHJpdmV0cykge1xuICAgICAgZy5maWxsQ2lyY2xlKHJ4LCByeSwgMyk7XG4gICAgfVxuICB9XG5cbiAgLyoqIERyYXcgZHluYW1pYyBicmFzcy9nb2xkIHJhaWwgaGlnaGxpZ2h0ICYgYW5pbWF0ZWQgc3dpdGNoIHRvbmd1ZXMgZm9yIHRoZSBzZWxlY3RlZCBicmFuY2guICovXG4gIHB1YmxpYyBkcmF3QWN0aXZlU3dpdGNoKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBzZWxlY3RlZEJyYW5jaDogbnVtYmVyIHwgbnVsbCxcbiAgICBwdWxzZUFscGhhOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgZy5jbGVhcigpO1xuICAgIGlmIChzZWxlY3RlZEJyYW5jaCA9PT0gbnVsbCB8fCBzZWxlY3RlZEJyYW5jaCA8IDAgfHwgc2VsZWN0ZWRCcmFuY2ggPiAyKSB7XG4gICAgICAvLyBEcmF3IG5ldXRyYWwgc3dpdGNoIHRvbmd1ZXMgcG9pbnRpbmcgc3RyYWlnaHRcbiAgICAgIHRoaXMuZHJhd1N3aXRjaFRvbmd1ZXMoZywgMSwgMHg5YWEzYWIpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHB0cyA9IHRoaXMuYnJhbmNoU2FtcGxlc1tzZWxlY3RlZEJyYW5jaF07XG4gICAgLy8gV2FybSBnb2xkZW4gZ2xvdyBhbG9uZyB0aGUgY2hvc2VuIHRyYWNrXG4gICAgZy5saW5lU3R5bGUoMjIsIDB4ZjZjNDUzLCAwLjIyICsgcHVsc2VBbHBoYSAqIDAuMTQpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgcHRzLmZvckVhY2goKHAsIGlkeCkgPT4ge1xuICAgICAgaWYgKGlkeCA9PT0gMCkgZy5tb3ZlVG8ocC54LCBwLnkpO1xuICAgICAgZWxzZSBnLmxpbmVUbyhwLngsIHAueSk7XG4gICAgfSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBHbGVhbWluZyBicmFzcyBhY3RpdmUgcmFpbHNcbiAgICB0aGlzLmRyYXdSYWlscyhnLCBwdHMsIDE1LCAweGI4N2ExYywgMHhmZmU1OTYsIDQuNSk7XG5cbiAgICAvLyBTd2l0Y2ggdG9uZ3VlcyBsb2NrZWQgdG93YXJkIHRoZSBzZWxlY3RlZCBicmFuY2hcbiAgICB0aGlzLmRyYXdTd2l0Y2hUb25ndWVzKGcsIHNlbGVjdGVkQnJhbmNoLCAweGZmZDU2Yik7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTd2l0Y2hUb25ndWVzKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgYnJhbmNoOiBudW1iZXIsIGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmJyYW5jaFNhbXBsZXNbYnJhbmNoXVs0XTtcbiAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIodGFyZ2V0LnkgLSBNQUlOX1ksIHRhcmdldC54IC0gSlVOQ1RJT05fWCk7XG4gICAgY29uc3QgbGVuID0gNDY7XG4gICAgY29uc3QgbnggPSAtTWF0aC5zaW4oYW5nbGUpICogMTQ7XG4gICAgY29uc3QgbnkgPSBNYXRoLmNvcyhhbmdsZSkgKiAxNDtcblxuICAgIGcubGluZVN0eWxlKDUsIDB4M2IyNjE1LCAwLjkpO1xuICAgIGcubGluZUJldHdlZW4oSlVOQ1RJT05fWCAtIDEwLCBNQUlOX1kgLSAxNSwgSlVOQ1RJT05fWCArIE1hdGguY29zKGFuZ2xlKSAqIGxlbiAtIG54LCBNQUlOX1kgKyBNYXRoLnNpbihhbmdsZSkgKiBsZW4gLSBueSk7XG4gICAgZy5saW5lQmV0d2VlbihKVU5DVElPTl9YIC0gMTAsIE1BSU5fWSArIDE1LCBKVU5DVElPTl9YICsgTWF0aC5jb3MoYW5nbGUpICogbGVuICsgbngsIE1BSU5fWSArIE1hdGguc2luKGFuZ2xlKSAqIGxlbiArIG55KTtcblxuICAgIGcubGluZVN0eWxlKDMuMiwgY29sb3IsIDEpO1xuICAgIGcubGluZUJldHdlZW4oSlVOQ1RJT05fWCAtIDEwLCBNQUlOX1kgLSAxNSwgSlVOQ1RJT05fWCArIE1hdGguY29zKGFuZ2xlKSAqIGxlbiAtIG54LCBNQUlOX1kgKyBNYXRoLnNpbihhbmdsZSkgKiBsZW4gLSBueSk7XG4gICAgZy5saW5lQmV0d2VlbihKVU5DVElPTl9YIC0gMTAsIE1BSU5fWSArIDE1LCBKVU5DVElPTl9YICsgTWF0aC5jb3MoYW5nbGUpICogbGVuICsgbngsIE1BSU5fWSArIE1hdGguc2luKGFuZ2xlKSAqIGxlbiArIG55KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RyYWNrU2VnbWVudChcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgcHRzOiBTYW1wbGVQb2ludFtdLFxuICAgIGJhbGxhc3RDb2xvcjogbnVtYmVyLFxuICAgIHNsZWVwZXJDb2xvcjogbnVtYmVyLFxuICAgIHJhaWxDb2xvcjogbnVtYmVyLFxuICAgIHJhaWxPZmZzZXQ6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBnLmxpbmVTdHlsZSg0MiwgYmFsbGFzdENvbG9yLCAwLjcyKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIHB0cy5mb3JFYWNoKChwLCBpKSA9PiAoaSA9PT0gMCA/IGcubW92ZVRvKHAueCwgcC55KSA6IGcubGluZVRvKHAueCwgcC55KSkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgdGhpcy5kcmF3U2xlZXBlcnMoZywgcHRzLCAyMCwgMzQsIDYsIHNsZWVwZXJDb2xvcik7XG4gICAgdGhpcy5kcmF3UmFpbHMoZywgcHRzLCByYWlsT2Zmc2V0LCAweDQ1NGM1NCwgcmFpbENvbG9yLCAzLjUpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmFsbGFzdChnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIHB0czogU2FtcGxlUG9pbnRbXSwgd2lkdGg6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIFNvZnQgc2hhZG93XG4gICAgZy5saW5lU3R5bGUod2lkdGggKyA4LCAweDFiMmMxNSwgMC4zNCk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBwdHMuZm9yRWFjaCgocCwgaSkgPT4gKGkgPT09IDAgPyBnLm1vdmVUbyhwLngsIHAueSArIDQpIDogZy5saW5lVG8ocC54LCBwLnkgKyA0KSkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gT3V0ZXIgZ3JhdmVsIGJlZFxuICAgIGcubGluZVN0eWxlKHdpZHRoLCAweDliOTA3ZCwgMC45Mik7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBwdHMuZm9yRWFjaCgocCwgaSkgPT4gKGkgPT09IDAgPyBnLm1vdmVUbyhwLngsIHAueSkgOiBnLmxpbmVUbyhwLngsIHAueSkpKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIElubmVyIGxpZ2h0ZXIgZ3JhdmVsIGNyb3duXG4gICAgZy5saW5lU3R5bGUod2lkdGggLSAxNCwgMHhiNWFhOTYsIDAuNzUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgcHRzLmZvckVhY2goKHAsIGkpID0+IChpID09PSAwID8gZy5tb3ZlVG8ocC54LCBwLnkpIDogZy5saW5lVG8ocC54LCBwLnkpKSk7XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTbGVlcGVycyhcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgcHRzOiBTYW1wbGVQb2ludFtdLFxuICAgIHNwYWNpbmc6IG51bWJlcixcbiAgICB0aWVMZW5ndGg6IG51bWJlcixcbiAgICB0aWVUaGlja25lc3M6IG51bWJlcixcbiAgICBjb2xvciA9IDB4NWMzYTIxXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHRvdGFsID0gcHRzW3B0cy5sZW5ndGggLSAxXS5kaXN0O1xuICAgIGNvbnN0IGhhbGYgPSB0aWVMZW5ndGggLyAyO1xuXG4gICAgZm9yIChsZXQgZCA9IDEwOyBkIDwgdG90YWw7IGQgKz0gc3BhY2luZykge1xuICAgICAgY29uc3QgcCA9IHRoaXMuc2FtcGxlTGlzdChwdHMsIGQpO1xuICAgICAgY29uc3QgbnggPSAtTWF0aC5zaW4ocC5hbmdsZSkgKiBoYWxmO1xuICAgICAgY29uc3QgbnkgPSBNYXRoLmNvcyhwLmFuZ2xlKSAqIGhhbGY7XG5cbiAgICAgIC8vIERhcmsgd29vZCB0aWVcbiAgICAgIGcubGluZVN0eWxlKHRpZVRoaWNrbmVzcywgY29sb3IsIDEpO1xuICAgICAgZy5saW5lQmV0d2VlbihwLnggLSBueCwgcC55IC0gbnksIHAueCArIG54LCBwLnkgKyBueSk7XG5cbiAgICAgIC8vIFN1YnRsZSB3YXJtIHRvcCBoaWdobGlnaHRcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4N2U1MjMyLCAwLjc1KTtcbiAgICAgIGcubGluZUJldHdlZW4ocC54IC0gbnggKiAwLjg1LCBwLnkgLSBueSAqIDAuODUsIHAueCArIG54ICogMC44NSwgcC55ICsgbnkgKiAwLjg1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdSYWlscyhcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgcHRzOiBTYW1wbGVQb2ludFtdLFxuICAgIG9mZnNldDogbnVtYmVyLFxuICAgIG91dGVyQ29sb3I6IG51bWJlcixcbiAgICBpbm5lckNvbG9yOiBudW1iZXIsXG4gICAgdGhpY2tuZXNzOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzaWRlIG9mIFstMSwgMV0pIHtcbiAgICAgIGcubGluZVN0eWxlKHRoaWNrbmVzcyArIDEuNSwgb3V0ZXJDb2xvciwgMSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgcHRzLmZvckVhY2goKHAsIGkpID0+IHtcbiAgICAgICAgY29uc3Qgb3ggPSAtTWF0aC5zaW4ocC5hbmdsZSkgKiBvZmZzZXQgKiBzaWRlO1xuICAgICAgICBjb25zdCBveSA9IE1hdGguY29zKHAuYW5nbGUpICogb2Zmc2V0ICogc2lkZTtcbiAgICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHAueCArIG94LCBwLnkgKyBveSk7XG4gICAgICAgIGVsc2UgZy5saW5lVG8ocC54ICsgb3gsIHAueSArIG95KTtcbiAgICAgIH0pO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIGcubGluZVN0eWxlKHRoaWNrbmVzcyAqIDAuNTUsIGlubmVyQ29sb3IsIDAuOTUpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIHB0cy5mb3JFYWNoKChwLCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IG94ID0gLU1hdGguc2luKHAuYW5nbGUpICogb2Zmc2V0ICogc2lkZTtcbiAgICAgICAgY29uc3Qgb3kgPSBNYXRoLmNvcyhwLmFuZ2xlKSAqIG9mZnNldCAqIHNpZGU7XG4gICAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyhwLnggKyBveCwgcC55ICsgb3kpO1xuICAgICAgICBlbHNlIGcubGluZVRvKHAueCArIG94LCBwLnkgKyBveSk7XG4gICAgICB9KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2FtcGxlTGlzdChwdHM6IFNhbXBsZVBvaW50W10sIGRpc3Q6IG51bWJlcik6IFNhbXBsZVBvaW50IHtcbiAgICBsZXQgbG8gPSAwO1xuICAgIGxldCBoaSA9IHB0cy5sZW5ndGggLSAxO1xuICAgIHdoaWxlIChsbyArIDEgPCBoaSkge1xuICAgICAgY29uc3QgbWlkID0gKGxvICsgaGkpID4+IDE7XG4gICAgICBpZiAocHRzW21pZF0uZGlzdCA8PSBkaXN0KSBsbyA9IG1pZDtcbiAgICAgIGVsc2UgaGkgPSBtaWQ7XG4gICAgfVxuICAgIGNvbnN0IGEgPSBwdHNbbG9dO1xuICAgIGNvbnN0IGIgPSBwdHNbaGldO1xuICAgIGNvbnN0IHQgPSAoZGlzdCAtIGEuZGlzdCkgLyBNYXRoLm1heCgwLjAwMDEsIGIuZGlzdCAtIGEuZGlzdCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IGEueCArIChiLnggLSBhLngpICogdCxcbiAgICAgIHk6IGEueSArIChiLnkgLSBhLnkpICogdCxcbiAgICAgIGRpc3QsXG4gICAgICBhbmdsZTogYS5hbmdsZSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBTaWdodFdvcmRFbnRyeSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNJR0hUX1dPUkRTOiBTaWdodFdvcmRFbnRyeVtdID0gW1xuICAvLyBUaWVyIDE6IENvcmUgSy1HMSBoaWdoLWZyZXF1ZW5jeSBpcnJlZ3VsYXIgc2lnaHQgd29yZHNcbiAge1xuICAgIHdvcmQ6ICdzYWlkJyxcbiAgICBwcmVmaXg6ICdzJyxcbiAgICB0cmlja3k6ICdhaScsXG4gICAgc3VmZml4OiAnZCcsXG4gICAgdGlwOiBcIidhaScgbWFrZXMgdGhlIHNob3J0ICdlJyBzb3VuZCBoZXJlIVwiLFxuICAgIGRpc3RyYWN0b3JzOiBbJ3NhbmQnLCAnc2FkJywgJ3BhaWQnLCAnc2VlZCcsICdzdGF5J10sXG4gICAgdGllcjogMSxcbiAgfSxcbiAge1xuICAgIHdvcmQ6ICd3YXMnLFxuICAgIHByZWZpeDogJ3cnLFxuICAgIHRyaWNreTogJ2EnLFxuICAgIHN1ZmZpeDogJ3MnLFxuICAgIHRpcDogXCJUaGUgJ2EnIHNvdW5kcyBsaWtlICd1aCcgYW5kICdzJyBzb3VuZHMgbGlrZSAneichXCIsXG4gICAgZGlzdHJhY3RvcnM6IFsnc2F3JywgJ2hhcycsICd3YXknLCAnd2F4JywgJ3dhZyddLFxuICAgIHRpZXI6IDEsXG4gIH0sXG4gIHtcbiAgICB3b3JkOiAndGhleScsXG4gICAgcHJlZml4OiAndGgnLFxuICAgIHRyaWNreTogJ2V5JyxcbiAgICBzdWZmaXg6ICcnLFxuICAgIHRpcDogXCInZXknIHNvdW5kcyBsaWtlIGxvbmcgJ2EnIGluICd0aGV5JyFcIixcbiAgICBkaXN0cmFjdG9yczogWyd0aGVtJywgJ3RoZW4nLCAndGhhdCcsICd0aGlzJywgJ3RoZXJlJ10sXG4gICAgdGllcjogMSxcbiAgfSxcbiAge1xuICAgIHdvcmQ6ICd3aGVyZScsXG4gICAgcHJlZml4OiAnd2gnLFxuICAgIHRyaWNreTogJ2VyZScsXG4gICAgc3VmZml4OiAnJyxcbiAgICB0aXA6IFwiJ2VyZScgc291bmRzIGxpa2UgJ2FpcicgaW4gJ3doZXJlJyFcIixcbiAgICBkaXN0cmFjdG9yczogWyd3ZXJlJywgJ3doZW4nLCAnd2hhdCcsICdoZXJlJywgJ3RoZXJlJ10sXG4gICAgdGllcjogMSxcbiAgfSxcbiAge1xuICAgIHdvcmQ6ICdjb21lJyxcbiAgICBwcmVmaXg6ICdjJyxcbiAgICB0cmlja3k6ICdvJyxcbiAgICBzdWZmaXg6ICdtZScsXG4gICAgdGlwOiBcIlRoZSAnbycgbWFrZXMgYSBzaG9ydCAndScgc291bmQsIG5vdCBsb25nICdvJyFcIixcbiAgICBkaXN0cmFjdG9yczogWydzb21lJywgJ2hvbWUnLCAnY29uZScsICdjYW1lJywgJ2NvbWInXSxcbiAgICB0aWVyOiAxLFxuICB9LFxuICB7XG4gICAgd29yZDogJ3NvbWUnLFxuICAgIHByZWZpeDogJ3MnLFxuICAgIHRyaWNreTogJ28nLFxuICAgIHN1ZmZpeDogJ21lJyxcbiAgICB0aXA6IFwiVGhlICdvJyBzb3VuZHMgbGlrZSAndWgnLCB3aXRoIGEgc2lsZW50ICdlJyFcIixcbiAgICBkaXN0cmFjdG9yczogWydjb21lJywgJ3NhbWUnLCAnaG9tZScsICdzb29uJywgJ3N1bSddLFxuICAgIHRpZXI6IDEsXG4gIH0sXG4gIHtcbiAgICB3b3JkOiAnZG9lcycsXG4gICAgcHJlZml4OiAnZCcsXG4gICAgdHJpY2t5OiAnb2UnLFxuICAgIHN1ZmZpeDogJ3MnLFxuICAgIHRpcDogXCInb2UnIG1ha2VzIHRoZSBzaG9ydCAndScgc291bmQgaW4gJ2RvZXMnIVwiLFxuICAgIGRpc3RyYWN0b3JzOiBbJ2RvbmUnLCAnZ29lcycsICdkb2dzJywgJ2Rvd24nLCAnZG9vciddLFxuICAgIHRpZXI6IDEsXG4gIH0sXG4gIHtcbiAgICB3b3JkOiAnbWFueScsXG4gICAgcHJlZml4OiAnbScsXG4gICAgdHJpY2t5OiAnYScsXG4gICAgc3VmZml4OiAnbnknLFxuICAgIHRpcDogXCJUaGUgJ2EnIHNvdW5kcyBsaWtlIHNob3J0ICdlJyBpbiAnbWFueSchXCIsXG4gICAgZGlzdHJhY3RvcnM6IFsnbWFrZScsICdtYW4nLCAnbWF5JywgJ21vcmUnLCAnYW55J10sXG4gICAgdGllcjogMSxcbiAgfSxcbiAge1xuICAgIHdvcmQ6ICd3aGF0JyxcbiAgICBwcmVmaXg6ICd3aCcsXG4gICAgdHJpY2t5OiAnYScsXG4gICAgc3VmZml4OiAndCcsXG4gICAgdGlwOiBcIlRoZSAnYScgbWFrZXMgYSBzaG9ydCAndScgc291bmQgaW4gJ3doYXQnIVwiLFxuICAgIGRpc3RyYWN0b3JzOiBbJ3doZW4nLCAndGhhdCcsICd3YW50JywgJ3dpdGgnLCAnd2hvJ10sXG4gICAgdGllcjogMSxcbiAgfSxcbiAge1xuICAgIHdvcmQ6ICd3aG8nLFxuICAgIHByZWZpeDogJ3doJyxcbiAgICB0cmlja3k6ICdvJyxcbiAgICBzdWZmaXg6ICcnLFxuICAgIHRpcDogXCJTaWxlbnQgJ3cnIGFuZCAnbycgc291bmRzIGxpa2UgJ29vJyFcIixcbiAgICBkaXN0cmFjdG9yczogWydob3cnLCAnd2h5JywgJ3doYXQnLCAndHdvJywgJ25vdyddLFxuICAgIHRpZXI6IDEsXG4gIH0sXG4gIHtcbiAgICB3b3JkOiAndHdvJyxcbiAgICBwcmVmaXg6ICd0JyxcbiAgICB0cmlja3k6ICd3JyxcbiAgICBzdWZmaXg6ICdvJyxcbiAgICB0aXA6IFwiVGhlICd3JyBpcyBzaWxlbnQgXHUyMDE0IGl0IHNvdW5kcyBqdXN0IGxpa2UgJ3RvbychXCIsXG4gICAgZGlzdHJhY3RvcnM6IFsndG9vJywgJ3RvJywgJ3dobycsICd0b3cnLCAndGVuJ10sXG4gICAgdGllcjogMSxcbiAgfSxcbiAge1xuICAgIHdvcmQ6ICdvbmNlJyxcbiAgICBwcmVmaXg6ICcnLFxuICAgIHRyaWNreTogJ28nLFxuICAgIHN1ZmZpeDogJ25jZScsXG4gICAgdGlwOiBcIlN0YXJ0cyB3aXRoIGEgc25lYWt5ICd3JyBzb3VuZCBldmVuIHdpdGggbm8gJ3cnIVwiLFxuICAgIGRpc3RyYWN0b3JzOiBbJ29uZScsICdvbmx5JywgJ292ZXInLCAnb3BlbicsICdvbiddLFxuICAgIHRpZXI6IDEsXG4gIH0sXG4gIHtcbiAgICB3b3JkOiAnZ29uZScsXG4gICAgcHJlZml4OiAnZycsXG4gICAgdHJpY2t5OiAnbycsXG4gICAgc3VmZml4OiAnbmUnLFxuICAgIHRpcDogXCJTaG9ydCAnbycgc291bmQgZXZlbiB3aXRoIHRoZSBzaWxlbnQgJ2UnIGF0IHRoZSBlbmQhXCIsXG4gICAgZGlzdHJhY3RvcnM6IFsnZG9uZScsICdnb29kJywgJ2dpdmUnLCAnZ29lcycsICdib25lJ10sXG4gICAgdGllcjogMSxcbiAgfSxcbiAge1xuICAgIHdvcmQ6ICd3YWxrJyxcbiAgICBwcmVmaXg6ICd3JyxcbiAgICB0cmlja3k6ICdhbCcsXG4gICAgc3VmZml4OiAnaycsXG4gICAgdGlwOiBcIlRoZSAnbCcgaXMgc2lsZW50IFx1MjAxNCAnYWwnIHNvdW5kcyBsaWtlICdhdychXCIsXG4gICAgZGlzdHJhY3RvcnM6IFsndGFsaycsICd3b3JrJywgJ3dhbGwnLCAnd2FudCcsICd3YWtlJ10sXG4gICAgdGllcjogMSxcbiAgfSxcblxuICAvLyBUaWVyIDI6IEcxLUcyIGhpZ2gtZnJlcXVlbmN5IGlycmVndWxhciBzaWdodCB3b3Jkc1xuICB7XG4gICAgd29yZDogJ2JlY2F1c2UnLFxuICAgIHByZWZpeDogJ2JlYycsXG4gICAgdHJpY2t5OiAnYXUnLFxuICAgIHN1ZmZpeDogJ3NlJyxcbiAgICB0aXA6IFwiJ2F1JyBzb3VuZHMgbGlrZSAndWgnIG9yICdhdycgaW4gJ2JlY2F1c2UnIVwiLFxuICAgIGRpc3RyYWN0b3JzOiBbJ2JlZm9yZScsICdiZWhpbmQnLCAnYmVjb21lJywgJ2JldHdlZW4nLCAnYmVnYW4nXSxcbiAgICB0aWVyOiAyLFxuICB9LFxuICB7XG4gICAgd29yZDogJ3Rocm91Z2gnLFxuICAgIHByZWZpeDogJ3RocicsXG4gICAgdHJpY2t5OiAnb3VnaCcsXG4gICAgc3VmZml4OiAnJyxcbiAgICB0aXA6IFwiJ291Z2gnIG1ha2VzIGEgc21vb3RoICdvbycgc291bmQgaGVyZSFcIixcbiAgICBkaXN0cmFjdG9yczogWyd0aG91Z2gnLCAndGhvdWdodCcsICd0aHJvdycsICd0aHJlZScsICd0aHJldyddLFxuICAgIHRpZXI6IDIsXG4gIH0sXG4gIHtcbiAgICB3b3JkOiAnZW5vdWdoJyxcbiAgICBwcmVmaXg6ICdlbicsXG4gICAgdHJpY2t5OiAnb3VnaCcsXG4gICAgc3VmZml4OiAnJyxcbiAgICB0aXA6IFwiJ291Z2gnIHNvdW5kcyBsaWtlICd1ZmYnIGF0IHRoZSBlbmQgb2YgJ2Vub3VnaCchXCIsXG4gICAgZGlzdHJhY3RvcnM6IFsnZXZlcnknLCAnZWlnaHQnLCAndGhvdWdoJywgJ3RvdWdoJywgJ2Vhcmx5J10sXG4gICAgdGllcjogMixcbiAgfSxcbiAge1xuICAgIHdvcmQ6ICdmcmllbmQnLFxuICAgIHByZWZpeDogJ2ZyJyxcbiAgICB0cmlja3k6ICdpZScsXG4gICAgc3VmZml4OiAnbmQnLFxuICAgIHRpcDogXCInaWUnIG1ha2VzIGEgc2hvcnQgJ2UnIHNvdW5kIFx1MjAxNCAnaScgYmVmb3JlICdlJyFcIixcbiAgICBkaXN0cmFjdG9yczogWydmaW5kJywgJ2ZpcnN0JywgJ2Zyb250JywgJ2Zyb20nLCAnZmllbGQnXSxcbiAgICB0aWVyOiAyLFxuICB9LFxuICB7XG4gICAgd29yZDogJ2NvdWxkJyxcbiAgICBwcmVmaXg6ICdjJyxcbiAgICB0cmlja3k6ICdvdWwnLFxuICAgIHN1ZmZpeDogJ2QnLFxuICAgIHRpcDogXCJTaWxlbnQgJ2wnISAnb3VsJyBzb3VuZHMgbGlrZSAnb28nIGluICdib29rJyFcIixcbiAgICBkaXN0cmFjdG9yczogWyd3b3VsZCcsICdzaG91bGQnLCAnY29sZCcsICdjbG91ZCcsICdjYWxsZWQnXSxcbiAgICB0aWVyOiAyLFxuICB9LFxuICB7XG4gICAgd29yZDogJ3Nob3VsZCcsXG4gICAgcHJlZml4OiAnc2gnLFxuICAgIHRyaWNreTogJ291bCcsXG4gICAgc3VmZml4OiAnZCcsXG4gICAgdGlwOiBcIlNpbGVudCAnbCcgXHUyMDE0IHJoeW1lcyB3aXRoICdjb3VsZCcgYW5kICd3b3VsZCchXCIsXG4gICAgZGlzdHJhY3RvcnM6IFsnY291bGQnLCAnd291bGQnLCAnc2hvdXQnLCAnc2hvd2VkJywgJ3NoZWxsJ10sXG4gICAgdGllcjogMixcbiAgfSxcbiAge1xuICAgIHdvcmQ6ICd3b3VsZCcsXG4gICAgcHJlZml4OiAndycsXG4gICAgdHJpY2t5OiAnb3VsJyxcbiAgICBzdWZmaXg6ICdkJyxcbiAgICB0aXA6IFwiU2lsZW50ICdsJyEgU291bmRzIGp1c3QgbGlrZSAnd29vZCchXCIsXG4gICAgZGlzdHJhY3RvcnM6IFsnY291bGQnLCAnc2hvdWxkJywgJ3dvcmxkJywgJ3dvcmRzJywgJ2ZvdW5kJ10sXG4gICAgdGllcjogMixcbiAgfSxcbiAge1xuICAgIHdvcmQ6ICdrbm93JyxcbiAgICBwcmVmaXg6ICcnLFxuICAgIHRyaWNreTogJ2tuJyxcbiAgICBzdWZmaXg6ICdvdycsXG4gICAgdGlwOiBcIlNpbGVudCAnaycgYXQgdGhlIHN0YXJ0IFx1MjAxNCAna24nIHNvdW5kcyBsaWtlICduJyFcIixcbiAgICBkaXN0cmFjdG9yczogWydub3cnLCAna25ldycsICduZXcnLCAnc2hvdycsICdzbm93J10sXG4gICAgdGllcjogMixcbiAgfSxcbiAge1xuICAgIHdvcmQ6ICdsYXVnaCcsXG4gICAgcHJlZml4OiAnbCcsXG4gICAgdHJpY2t5OiAnYXVnaCcsXG4gICAgc3VmZml4OiAnJyxcbiAgICB0aXA6IFwiJ2doJyBzb3VuZHMgbGlrZSAnZicgYXQgdGhlIGVuZCBvZiAnbGF1Z2gnIVwiLFxuICAgIGRpc3RyYWN0b3JzOiBbJ2xpZ2h0JywgJ2xhcmdlJywgJ2xlYXJuJywgJ2xvbmcnLCAnY2F1Z2h0J10sXG4gICAgdGllcjogMixcbiAgfSxcbiAge1xuICAgIHdvcmQ6ICdwZW9wbGUnLFxuICAgIHByZWZpeDogJ3AnLFxuICAgIHRyaWNreTogJ2VvJyxcbiAgICBzdWZmaXg6ICdwbGUnLFxuICAgIHRpcDogXCInZW8nIG1ha2VzIHRoZSBsb25nICdlJyBzb3VuZCBpbiAncGVvcGxlJyFcIixcbiAgICBkaXN0cmFjdG9yczogWydwbGVhc2UnLCAncGxhY2UnLCAncHVycGxlJywgJ3BhcGVyJywgJ3ByZXR0eSddLFxuICAgIHRpZXI6IDIsXG4gIH0sXG4gIHtcbiAgICB3b3JkOiAnYnVzeScsXG4gICAgcHJlZml4OiAnYicsXG4gICAgdHJpY2t5OiAndScsXG4gICAgc3VmZml4OiAnc3knLFxuICAgIHRpcDogXCJUaGUgJ3UnIHNvdW5kcyBsaWtlIHNob3J0ICdpJyBpbiAnYnVzeSchXCIsXG4gICAgZGlzdHJhY3RvcnM6IFsnYnV5JywgJ2Jlc3QnLCAnYm90aCcsICdib2R5JywgJ2J1cnknXSxcbiAgICB0aWVyOiAyLFxuICB9LFxuICB7XG4gICAgd29yZDogJ3RoZWlyJyxcbiAgICBwcmVmaXg6ICd0aCcsXG4gICAgdHJpY2t5OiAnZWlyJyxcbiAgICBzdWZmaXg6ICcnLFxuICAgIHRpcDogXCInZWlyJyBzb3VuZHMgbGlrZSAnYWlyJyBcdTIwMTQgaXQgbWVhbnMgYmVsb25naW5nIHRvIHRoZW0hXCIsXG4gICAgZGlzdHJhY3RvcnM6IFsndGhlcmUnLCAndGhleScsICd0aGVzZScsICd0aHJlZScsICd0aGluZyddLFxuICAgIHRpZXI6IDIsXG4gIH0sXG4gIHtcbiAgICB3b3JkOiAnZWlnaHQnLFxuICAgIHByZWZpeDogJycsXG4gICAgdHJpY2t5OiAnZWlnaCcsXG4gICAgc3VmZml4OiAndCcsXG4gICAgdGlwOiBcIidlaWdoJyBtYWtlcyB0aGUgbG9uZyAnYScgc291bmQgd2l0aCBzaWxlbnQgJ2doJyFcIixcbiAgICBkaXN0cmFjdG9yczogWyduaWdodCcsICdyaWdodCcsICdsaWdodCcsICdldmVyeScsICdlYXJ0aCddLFxuICAgIHRpZXI6IDIsXG4gIH0sXG4gIHtcbiAgICB3b3JkOiAndGFsaycsXG4gICAgcHJlZml4OiAndCcsXG4gICAgdHJpY2t5OiAnYWwnLFxuICAgIHN1ZmZpeDogJ2snLFxuICAgIHRpcDogXCJTaWxlbnQgJ2wnIFx1MjAxNCAnYWwnIHNvdW5kcyBsaWtlICdhdychXCIsXG4gICAgZGlzdHJhY3RvcnM6IFsnd2FsaycsICd0YWtlJywgJ3RhbGwnLCAndGVsbCcsICd0b29rJ10sXG4gICAgdGllcjogMixcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBwaWNrU2hpZnRXb3Jkcyhjb3VudDogbnVtYmVyKTogU2lnaHRXb3JkRW50cnlbXSB7XG4gIGNvbnN0IHRpZXIxID0gU0lHSFRfV09SRFMuZmlsdGVyKCh3KSA9PiB3LnRpZXIgPT09IDEpLnNvcnQoKCkgPT4gTWF0aC5yYW5kb20oKSAtIDAuNSk7XG4gIGNvbnN0IHRpZXIyID0gU0lHSFRfV09SRFMuZmlsdGVyKCh3KSA9PiB3LnRpZXIgPT09IDIpLnNvcnQoKCkgPT4gTWF0aC5yYW5kb20oKSAtIDAuNSk7XG5cbiAgLy8gTWl4IGdlbnRsZXIgdGllciAxIHdvcmRzIGVhcmx5LCB0aGVuIHJhbXAgaW50byB0aWVyIDIgaXJyZWd1bGFyc1xuICBjb25zdCBoYWxmID0gTWF0aC5mbG9vcihjb3VudCAvIDIpO1xuICBjb25zdCBjaG9zZW46IFNpZ2h0V29yZEVudHJ5W10gPSBbXTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgaWYgKGkgPCBoYWxmICYmIHRpZXIxLmxlbmd0aCA+IDApIHtcbiAgICAgIGNob3Nlbi5wdXNoKHRpZXIxLnBvcCgpISk7XG4gICAgfSBlbHNlIGlmICh0aWVyMi5sZW5ndGggPiAwKSB7XG4gICAgICBjaG9zZW4ucHVzaCh0aWVyMi5wb3AoKSEpO1xuICAgIH0gZWxzZSBpZiAodGllcjEubGVuZ3RoID4gMCkge1xuICAgICAgY2hvc2VuLnB1c2godGllcjEucG9wKCkhKTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIGNob3Nlbjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkQnJhbmNoT3B0aW9ucyh0YXJnZXQ6IFNpZ2h0V29yZEVudHJ5KToge1xuICB3b3Jkczogc3RyaW5nW107XG4gIGNvcnJlY3RJbmRleDogbnVtYmVyO1xufSB7XG4gIGNvbnN0IHBvb2wgPSBbLi4udGFyZ2V0LmRpc3RyYWN0b3JzXS5zb3J0KCgpID0+IE1hdGgucmFuZG9tKCkgLSAwLjUpO1xuICBjb25zdCBjaG9zZW5EaXN0cmFjdG9ycyA9IHBvb2wuc2xpY2UoMCwgMik7XG4gIGNvbnN0IHdvcmRzID0gW3RhcmdldC53b3JkLCAuLi5jaG9zZW5EaXN0cmFjdG9yc107XG4gIC8vIEZpc2hlci1ZYXRlcyBzaHVmZmxlXG4gIGZvciAobGV0IGkgPSB3b3Jkcy5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgIFt3b3Jkc1tpXSwgd29yZHNbal1dID0gW3dvcmRzW2pdLCB3b3Jkc1tpXV07XG4gIH1cbiAgcmV0dXJuIHtcbiAgICB3b3JkcyxcbiAgICBjb3JyZWN0SW5kZXg6IHdvcmRzLmluZGV4T2YodGFyZ2V0LndvcmQpLFxuICB9O1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFN3aXRjaHlhcmRBdWRpbyB7XG4gIHB1YmxpYyByZWFkb25seSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNwZWVjaEF2YWlsYWJsZSA9IGZhbHNlO1xuICBwcml2YXRlIHNlbGVjdGVkVm9pY2U6IFNwZWVjaFN5bnRoZXNpc1ZvaWNlIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzaWdodF93b3JkX3N3aXRjaHlhcmRfbXV0ZWQnLFxuICAgIH0pO1xuICAgIHRoaXMuZGV0ZWN0U3BlZWNoKCk7XG4gIH1cblxuICBwcml2YXRlIGRldGVjdFNwZWVjaCgpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIHdpbmRvdyA9PT0gJ3VuZGVmaW5lZCcgfHwgISgnc3BlZWNoU3ludGhlc2lzJyBpbiB3aW5kb3cpKSB7XG4gICAgICB0aGlzLnNwZWVjaEF2YWlsYWJsZSA9IGZhbHNlO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzeW50aCA9IHdpbmRvdy5zcGVlY2hTeW50aGVzaXM7XG4gICAgY29uc3QgcGlja1ZvaWNlID0gKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3Qgdm9pY2VzID0gc3ludGguZ2V0Vm9pY2VzKCk7XG4gICAgICAgIGlmICh2b2ljZXMgJiYgdm9pY2VzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgICB0aGlzLnNwZWVjaEF2YWlsYWJsZSA9IHRydWU7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZFZvaWNlID1cbiAgICAgICAgICAgIHZvaWNlcy5maW5kKCh2KSA9PiAvXmVuWy1fXVVTL2kudGVzdCh2LmxhbmcpICYmICF2Lm5hbWUudG9Mb3dlckNhc2UoKS5pbmNsdWRlcygnY29tcGFjdCcpKSB8fFxuICAgICAgICAgICAgdm9pY2VzLmZpbmQoKHYpID0+IC9eZW4vaS50ZXN0KHYubGFuZykpIHx8XG4gICAgICAgICAgICB2b2ljZXNbMF07XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICB0aGlzLnNwZWVjaEF2YWlsYWJsZSA9IGZhbHNlO1xuICAgICAgfVxuICAgIH07XG4gICAgcGlja1ZvaWNlKCk7XG4gICAgdHJ5IHtcbiAgICAgIHN5bnRoLmFkZEV2ZW50TGlzdGVuZXI/Ligndm9pY2VzY2hhbmdlZCcsIHBpY2tWb2ljZSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgaW4gcmVzdHJpY3RlZCBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNTcGVlY2hTdXBwb3J0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuc3BlZWNoQXZhaWxhYmxlICYmIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmICdzcGVlY2hTeW50aGVzaXMnIGluIHdpbmRvdztcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyB1bmxvY2tBbmRTdGFydEJnbSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBhd2FpdCB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSB0cnVlO1xuICAgICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoeyBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3N3aXRjaHlhcmQubXAzJyB9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMjQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIGlmIChtdXRlZCAmJiB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiAnc3BlZWNoU3ludGhlc2lzJyBpbiB3aW5kb3cpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHdpbmRvdy5zcGVlY2hTeW50aGVzaXMuY2FuY2VsKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gaWdub3JlXG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIC8qKiBTcGVhayBhIHNpZ2h0IHdvcmQgb3ZlciB0aGUgc3RhdGlvbiBQQSB2aWEgV2ViIFNwZWVjaCBBUEkuIFJldHVybnMgdHJ1ZSBpZiBzcGVlY2ggd2FzIHF1ZXVlZC4gKi9cbiAgcHVibGljIGFubm91bmNlV29yZCh3b3JkOiBzdHJpbmcsIHBsYXlDaGltZSA9IHRydWUpOiBib29sZWFuIHtcbiAgICBpZiAocGxheUNoaW1lKSB7XG4gICAgICB0aGlzLnBsYXlQYUNoaW1lKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHR5cGVvZiB3aW5kb3cgPT09ICd1bmRlZmluZWQnIHx8ICEoJ3NwZWVjaFN5bnRoZXNpcycgaW4gd2luZG93KSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHN5bnRoID0gd2luZG93LnNwZWVjaFN5bnRoZXNpcztcbiAgICAgIHN5bnRoLmNhbmNlbCgpO1xuICAgICAgY29uc3QgdXR0ZXIgPSBuZXcgU3BlZWNoU3ludGhlc2lzVXR0ZXJhbmNlKHdvcmQpO1xuICAgICAgdXR0ZXIubGFuZyA9ICdlbi1VUyc7XG4gICAgICB1dHRlci5yYXRlID0gMC44NTtcbiAgICAgIHV0dGVyLnBpdGNoID0gMS4wNTtcbiAgICAgIHV0dGVyLnZvbHVtZSA9IDEuMDtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkVm9pY2UpIHtcbiAgICAgICAgdXR0ZXIudm9pY2UgPSB0aGlzLnNlbGVjdGVkVm9pY2U7XG4gICAgICB9XG4gICAgICAvLyBTbWFsbCBkZWxheSBzbyB0aGUgUEEgY2hpbWUgcmluZ3MgZmlyc3RcbiAgICAgIHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMubWFuYWdlci5pc011dGVkKCkpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgc3ludGguc3BlYWsodXR0ZXIpO1xuICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgLy8gaWdub3JlXG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9LCBwbGF5Q2hpbWUgPyAyNjAgOiA0MCk7XG4gICAgICByZXR1cm4gdGhpcy5zcGVlY2hBdmFpbGFibGU7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRTZnhCdXMoKTogeyBjdHg6IEF1ZGlvQ29udGV4dDsgb3V0OiBHYWluTm9kZSB9IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB2b2lkIGN0eC5yZXN1bWUoKTtcbiAgICB9XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIC8qKiBDb3p5IHR3by10b25lIHN0YXRpb24gUEEgY2hpbWUgKEU1IC0+IEM1KSAqL1xuICBwdWJsaWMgcGxheVBhQ2hpbWUoKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBub3RlcyA9IFtcbiAgICAgIHsgZnJlcTogNjU5LjI1LCB0OiAwLCBkdXI6IDAuMjQgfSxcbiAgICAgIHsgZnJlcTogNTIzLjI1LCB0OiAwLjE0LCBkdXI6IDAuMzQgfSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgbiBvZiBub3Rlcykge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKG4uZnJlcSwgbm93ICsgbi50KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgbi50KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjIyLCBub3cgKyBuLnQgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgbi50ICsgbi5kdXIpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydChub3cgKyBuLnQpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgbi50ICsgbi5kdXIgKyAwLjAyKTtcbiAgICB9XG4gIH1cblxuICAvKiogQ3Jpc3AgbWVjaGFuaWNhbCBicmFzcyBsZXZlciB0cmFjay1jbGljayAqL1xuICBwdWJsaWMgcGxheVRyYWNrQ2xpY2soKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBNZXRhbGxpYyBjbGFjayB0cmFuc2llbnRcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDQyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTEwLCBub3cgKyAwLjA2NSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMzIsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDc1KTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA4NSk7XG5cbiAgICAvLyBTZWNvbmRhcnkgcmFpbCBsb2NrIHBpbmdcbiAgICBjb25zdCBvc2MyID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluMiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjMi50eXBlID0gJ3NpbmUnO1xuICAgIG9zYzIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDk4MCwgbm93ICsgMC4wMyk7XG4gICAgb3NjMi5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg2NDAsIG5vdyArIDAuMDkpO1xuICAgIGdhaW4yLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93ICsgMC4wMyk7XG4gICAgZ2FpbjIuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjEpO1xuICAgIG9zYzIuY29ubmVjdChnYWluMik7XG4gICAgZ2FpbjIuY29ubmVjdChvdXQpO1xuICAgIG9zYzIuc3RhcnQobm93ICsgMC4wMyk7XG4gICAgb3NjMi5zdG9wKG5vdyArIDAuMTEpO1xuICB9XG5cbiAgLyoqIENoZWVyZnVsIGJyYXNzIHR3by10b25lIHN0ZWFtIHdoaXN0bGUgb24gY29ycmVjdCBzd2l0Y2ggKi9cbiAgcHVibGljIHBsYXlTdGVhbVdoaXN0bGUoc3BhcmtsaW5nID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldFNmeEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIENsYXNzaWMgd29vZGVuLXRyYWluIHR3by1jaG9yZCB3aGlzdGxlOiBzaG9ydCB0b290ICsgbG9uZ2VyIGNoZWVyZnVsIHRvb3RcbiAgICBjb25zdCBibGFzdHMgPSBbXG4gICAgICB7IHN0YXJ0OiAwLCBkdXI6IDAuMTYgfSxcbiAgICAgIHsgc3RhcnQ6IDAuMjEsIGR1cjogMC4zNCB9LFxuICAgIF07XG4gICAgY29uc3QgY2hvcmQgPSBbNTg3LjMzLCA3MzkuOTksIDg4MC4wXTsgLy8gRDUgbWFqb3IgdHJpYWRcblxuICAgIGZvciAoY29uc3QgYmxhc3Qgb2YgYmxhc3RzKSB7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNob3JkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShjaG9yZFtpXSAqIDAuOTg1LCBub3cgKyBibGFzdC5zdGFydCk7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoY2hvcmRbaV0sIG5vdyArIGJsYXN0LnN0YXJ0ICsgMC4wNCk7XG5cbiAgICAgICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTYwMCwgbm93ICsgYmxhc3Quc3RhcnQpO1xuXG4gICAgICAgIGNvbnN0IGFtcCA9IGkgPT09IDAgPyAwLjExIDogMC4wNztcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBibGFzdC5zdGFydCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShhbXAsIG5vdyArIGJsYXN0LnN0YXJ0ICsgMC4wMjUpO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoYW1wICogMC44NSwgbm93ICsgYmxhc3Quc3RhcnQgKyBibGFzdC5kdXIgLSAwLjA1KTtcbiAgICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIGJsYXN0LnN0YXJ0ICsgYmxhc3QuZHVyKTtcblxuICAgICAgICBvc2MuY29ubmVjdChmaWx0ZXIpO1xuICAgICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICAgIG9zYy5zdGFydChub3cgKyBibGFzdC5zdGFydCk7XG4gICAgICAgIG9zYy5zdG9wKG5vdyArIGJsYXN0LnN0YXJ0ICsgYmxhc3QuZHVyICsgMC4wMik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3BhcmtsaW5nIGZyZWlnaHQgYm9udXMgY2hpbWVcbiAgICBpZiAoc3BhcmtsaW5nKSB7XG4gICAgICBjb25zdCBzcGFya2xlTm90ZXMgPSBbMTA0Ni41LCAxMzE4LjUsIDE1NjcuOThdO1xuICAgICAgc3BhcmtsZU5vdGVzLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCB0ID0gbm93ICsgMC4yOCArIGlkeCAqIDAuMDc7XG4gICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgICAgZy5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTQsIHQgKyAwLjAxNSk7XG4gICAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4yMik7XG4gICAgICAgIG9zYy5jb25uZWN0KGcpO1xuICAgICAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgICBvc2Muc3RvcCh0ICsgMC4yNCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICAvKiogR2VudGxlIGJyYWtlIGhpc3MgKyBmcmllbmRseSBtYWludGVuYW5jZSB0cm9sbGV5IGJyYXNzIGJlbGwgb24gbWlzcyAqL1xuICBwdWJsaWMgcGxheVRyb2xsZXlCZWxsKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gU29mdCBzdGVhbSBicmFrZSBoaXNzIChmaWx0ZXJlZCB3aGl0ZSBub2lzZSlcbiAgICBjb25zdCBidWZmZXJTaXplID0gTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIDAuMjgpO1xuICAgIGNvbnN0IGJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidWZmZXJTaXplOyBpKyspIHtcbiAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqICgxIC0gaSAvIGJ1ZmZlclNpemUpO1xuICAgIH1cbiAgICBjb25zdCBub2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBub2lzZS5idWZmZXIgPSBidWZmZXI7XG4gICAgY29uc3QgaHAgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgaHAudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgaHAuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDIyMDAsIG5vdyk7XG4gICAgY29uc3QgbkdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG5HYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNCwgbm93KTtcbiAgICBuR2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMjgpO1xuICAgIG5vaXNlLmNvbm5lY3QoaHApO1xuICAgIGhwLmNvbm5lY3QobkdhaW4pO1xuICAgIG5HYWluLmNvbm5lY3Qob3V0KTtcbiAgICBub2lzZS5zdGFydChub3cpO1xuXG4gICAgLy8gRnJpZW5kbHkgYnJhc3MgZGluZy1kaW5nIGJlbGxcbiAgICBbMC4wOCwgMC4yNF0uZm9yRWFjaCgob2Zmc2V0KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTE3NC42Niwgbm93ICsgb2Zmc2V0KTsgLy8gRDZcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgb2Zmc2V0KTtcbiAgICAgIGcuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE4LCBub3cgKyBvZmZzZXQgKyAwLjAxKTtcbiAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBvZmZzZXQgKyAwLjMpO1xuICAgICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydChub3cgKyBvZmZzZXQpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgb2Zmc2V0ICsgMC4zMik7XG4gICAgfSk7XG4gIH1cblxuICAvKiogQ296eSBmYW5mYXJlIGZvciBTaGlmdCBDb21wbGV0ZSAqL1xuICBwdWJsaWMgcGxheVNoaWZ0Q29tcGxldGUoKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMTE7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGcuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjIsIHQgKyAwLjAyKTtcbiAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4zOCk7XG4gICAgICBvc2MuY29ubmVjdChnKTtcbiAgICAgIGcuY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuNCk7XG4gICAgfSk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLE1BQUFDLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJLFFBQVEsUUFBUSxRQUFRLE9BQVcsUUFBTztBQUM5QyxhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQWEsT0FBc0I7QUFDNUQsUUFBSTtBQUNGLFVBQUksVUFBVSxRQUFXO0FBQ3ZCLG1CQUFXLGNBQWMsV0FBVyxHQUFHO0FBQ3ZDO0FBQUEsTUFDRjtBQUNBLFlBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxVQUFJLGVBQWUsUUFBVztBQUM1QixtQkFBVyxjQUFjLFFBQVEsS0FBSyxVQUFVO0FBQUEsTUFDbEQ7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQU1BLGlCQUFzQixVQUFhLEtBQWEsY0FBNkI7QUFDM0UsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU07QUFBQSxVQUFnQjtBQUFBLFVBQVMsTUFDM0MsUUFBUSxJQUFPLEtBQUssWUFBWTtBQUFBLFFBQ2xDO0FBQ0EsZUFBTyxVQUFVLFFBQVEsVUFBVSxTQUFZLGVBQWU7QUFBQSxNQUNoRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxXQUFPLGlCQUFpQixLQUFLLFlBQVk7QUFBQSxFQUMzQztBQU1BLGlCQUFzQixVQUFhLEtBQWEsT0FBc0I7QUFDcEUsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsZUFBTyxNQUFNLGdCQUFnQixTQUFTLE1BQU0sUUFBUSxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0Esc0JBQWtCLEtBQUssS0FBSztBQUM1QixXQUFPO0FBQUEsRUFDVDtBQW9CQSxXQUFTLDZCQUNQLE1BQ0EsU0FDTTtBQUNOLFFBQUksU0FBUyxVQUFhLFNBQVMsS0FBTTtBQUN6QyxRQUFJLFFBQVEsS0FBSztBQUNmLHdCQUFrQixRQUFRLEtBQUssSUFBSTtBQUFBLElBQ3JDLFdBQVcsT0FBTyxTQUFTLFlBQVksQ0FBQyxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQzNELGlCQUFXLENBQUMsR0FBRyxDQUFDLEtBQUssT0FBTyxRQUFRLElBQStCLEdBQUc7QUFDcEUsWUFBSSxNQUFNLE9BQVcsbUJBQWtCLEdBQUcsQ0FBQztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxpQkFBZSxzQkFDYixNQUNBLFNBQ2U7QUFDZixRQUFJLFNBQVMsVUFBYSxTQUFTLEtBQU07QUFDekMsUUFBSSxRQUFRLEtBQUs7QUFDZixZQUFNLFVBQVUsUUFBUSxLQUFLLElBQUk7QUFBQSxJQUNuQyxXQUFXLE9BQU8sU0FBUyxZQUFZLENBQUMsTUFBTSxRQUFRLElBQUksR0FBRztBQUMzRCxZQUFNLFFBQVE7QUFBQSxRQUNaLE9BQU8sUUFBUSxJQUErQixFQUMzQyxPQUFPLENBQUMsQ0FBQyxFQUFFLENBQUMsTUFBTSxNQUFNLE1BQVMsRUFDakMsSUFBSSxDQUFDLENBQUMsR0FBRyxDQUFDLE1BQU0sVUFBVSxHQUFHLENBQUMsQ0FBQztBQUFBLE1BQ3BDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFPTyxXQUFTLGlCQUNkLFVBQ0EsVUFBMkIsQ0FBQyxHQUNoQjtBQUNaLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLGNBQWMsQ0FBQyxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDekQsYUFBTyxRQUFRLFdBQVcsT0FBTyxXQUFXO0FBQzFDLGNBQU0sT0FBTyxNQUFNLFNBQVMsTUFBTTtBQUNsQyxZQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxnQkFBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQ3pDLGlCQUFPO0FBQUEsUUFDVDtBQUlBLHFDQUE2QixNQUFNLE9BQU87QUFDMUMsZUFBTztBQUFBLE1BQ1QsR0FBRyxPQUFPO0FBQUEsSUFDWjtBQUVBLFFBQUksV0FBVztBQUNmLFVBQU0sTUFBTSxPQUFPLFdBQW1CO0FBQ3BDLFVBQUksU0FBVTtBQUNkLFVBQUk7QUFDRixjQUFNLE9BQU8sTUFBTSxTQUFTLE1BQU07QUFDbEMsY0FBTSxzQkFBc0IsTUFBTSxPQUFPO0FBQUEsTUFDM0MsU0FBUyxPQUFPO0FBQ2QsZ0JBQVEsTUFBTSx3QkFBd0IsS0FBSztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUVBLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUNsQyxVQUFNLGVBQWUsRUFBQyxRQUFRLE1BQU0sT0FBTTtBQUMxQyxVQUFNLE1BQU8sV0FBcUM7QUFDbEQsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFNBQUs7QUFBQSxNQUNIO0FBQUEsTUFDQSxNQUFNO0FBQ0osWUFBSSxLQUFLLG9CQUFvQixTQUFVLE1BQUssSUFBSSxrQkFBa0I7QUFBQSxNQUNwRTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQ0EsU0FBSyxpQkFBaUIsWUFBWSxNQUFNLEtBQUssSUFBSSxVQUFVLEdBQUcsWUFBWTtBQUUxRSxVQUFNLGNBQWMsUUFBUSxjQUFjO0FBQzFDLFFBQUksUUFBK0M7QUFDbkQsUUFBSSxPQUFPLFNBQVMsV0FBVyxLQUFLLGNBQWMsR0FBRztBQUNuRCxZQUFNLFlBQVksS0FBSyxJQUFJLEtBQU0sV0FBVztBQUM1QyxjQUFRLFlBQVksTUFBTSxLQUFLLElBQUksVUFBVSxHQUFHLFNBQVM7QUFBQSxJQUMzRDtBQUVBLFdBQU8sTUFBTTtBQUNYLGlCQUFXO0FBQ1gsWUFBTSxNQUFNO0FBQ1osVUFBSSxVQUFVLEtBQU0sZUFBYyxLQUFLO0FBQUEsSUFDekM7QUFBQSxFQUNGOzs7QUN2UkEsc0JBQW1CO0FBUVosTUFBTSxVQUFVO0FBQ2hCLE1BQU0sVUFBVTtBQUVoQixNQUFNLGVBQWU7QUFDckIsTUFBTSxhQUFhO0FBQ25CLE1BQU0sU0FBUztBQUNmLE1BQU0sWUFBWSxDQUFDLEtBQUssS0FBSyxHQUFHO0FBQ2hDLE1BQU0sU0FBUztBQUNmLE1BQU0sZUFBZTtBQUU1QixNQUFNLGNBQWM7QUFTYixNQUFNLGdCQUFOLE1BQW9CO0FBQUEsSUFDUixnQkFBaUMsQ0FBQztBQUFBLElBQ2xDLGdCQUEwQixDQUFDO0FBQUEsSUFFNUMsY0FBYztBQUNaLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sTUFBTSxLQUFLLG1CQUFtQixDQUFDO0FBQ3JDLGFBQUssY0FBYyxLQUFLLEdBQUc7QUFDM0IsYUFBSyxjQUFjLEtBQUssSUFBSSxJQUFJLFNBQVMsQ0FBQyxFQUFFLElBQUk7QUFBQSxNQUNsRDtBQUFBLElBQ0Y7QUFBQSxJQUVPLGdCQUF3QjtBQUM3QixhQUFPLGFBQWE7QUFBQSxJQUN0QjtBQUFBLElBRU8sZ0JBQWdCLFFBQXdCO0FBQzdDLGFBQU8sS0FBSyxjQUFjLE1BQU0sS0FBSztBQUFBLElBQ3ZDO0FBQUEsSUFFUSxtQkFBbUIsUUFBK0I7QUFDeEQsWUFBTSxVQUFVLFVBQVUsTUFBTTtBQUNoQyxZQUFNLE1BQWtDLENBQUM7QUFFekMsVUFBSSxXQUFXLEdBQUc7QUFFaEIsY0FBTSxRQUFRO0FBQ2QsaUJBQVMsSUFBSSxHQUFHLEtBQUssT0FBTyxLQUFLO0FBQy9CLGdCQUFNLElBQUksSUFBSTtBQUNkLGNBQUksS0FBSztBQUFBLFlBQ1AsR0FBRyxjQUFjLGVBQWUsY0FBYztBQUFBLFlBQzlDLEdBQUc7QUFBQSxVQUNMLENBQUM7QUFBQSxRQUNIO0FBQUEsTUFDRixPQUFPO0FBRUwsY0FBTSxLQUFLLEVBQUUsR0FBRyxZQUFZLEdBQUcsT0FBTztBQUN0QyxjQUFNLEtBQUssRUFBRSxHQUFHLGFBQWEsS0FBSyxHQUFHLE9BQU87QUFDNUMsY0FBTSxLQUFLLEVBQUUsR0FBRyxjQUFjLEtBQUssR0FBRyxRQUFRO0FBQzlDLGNBQU0sS0FBSyxFQUFFLEdBQUcsYUFBYSxHQUFHLFFBQVE7QUFFeEMsY0FBTSxhQUFhO0FBQ25CLGlCQUFTLElBQUksR0FBRyxLQUFLLFlBQVksS0FBSztBQUNwQyxnQkFBTSxJQUFJLElBQUk7QUFDZCxnQkFBTSxJQUFJLElBQUk7QUFDZCxnQkFBTSxJQUNKLElBQUksSUFBSSxJQUFJLEdBQUcsSUFDZixJQUFJLElBQUksSUFBSSxJQUFJLEdBQUcsSUFDbkIsSUFBSSxJQUFJLElBQUksSUFBSSxHQUFHLElBQ25CLElBQUksSUFBSSxJQUFJLEdBQUc7QUFDakIsZ0JBQU0sSUFDSixJQUFJLElBQUksSUFBSSxHQUFHLElBQ2YsSUFBSSxJQUFJLElBQUksSUFBSSxHQUFHLElBQ25CLElBQUksSUFBSSxJQUFJLElBQUksR0FBRyxJQUNuQixJQUFJLElBQUksSUFBSSxHQUFHO0FBQ2pCLGNBQUksS0FBSyxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQUEsUUFDbkI7QUFDQSxjQUFNLGdCQUFnQjtBQUN0QixpQkFBUyxJQUFJLEdBQUcsS0FBSyxlQUFlLEtBQUs7QUFDdkMsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsY0FBSSxLQUFLO0FBQUEsWUFDUCxHQUFHLGVBQWUsZUFBZSxlQUFlO0FBQUEsWUFDaEQsR0FBRztBQUFBLFVBQ0wsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGO0FBRUEsWUFBTSxNQUFxQixDQUFDO0FBQzVCLFVBQUksTUFBTTtBQUNWLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxRQUFRLEtBQUs7QUFDbkMsWUFBSSxJQUFJLEdBQUc7QUFDVCxpQkFBTyxLQUFLLE1BQU0sSUFBSSxDQUFDLEVBQUUsSUFBSSxJQUFJLElBQUksQ0FBQyxFQUFFLEdBQUcsSUFBSSxDQUFDLEVBQUUsSUFBSSxJQUFJLElBQUksQ0FBQyxFQUFFLENBQUM7QUFBQSxRQUNwRTtBQUNBLGNBQU0sT0FBTyxJQUFJLEtBQUssSUFBSSxHQUFHLElBQUksQ0FBQyxDQUFDO0FBQ25DLGNBQU0sT0FBTyxJQUFJLEtBQUssSUFBSSxJQUFJLFNBQVMsR0FBRyxJQUFJLENBQUMsQ0FBQztBQUNoRCxjQUFNLFFBQVEsS0FBSyxNQUFNLEtBQUssSUFBSSxLQUFLLEdBQUcsS0FBSyxJQUFJLEtBQUssQ0FBQztBQUN6RCxZQUFJLEtBQUssRUFBRSxHQUFHLElBQUksQ0FBQyxFQUFFLEdBQUcsR0FBRyxJQUFJLENBQUMsRUFBRSxHQUFHLE1BQU0sS0FBSyxNQUFNLENBQUM7QUFBQSxNQUN6RDtBQUNBLGFBQU87QUFBQSxJQUNUO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQU1PLFlBQVksR0FBVyxRQUEyQjtBQUN2RCxZQUFNLFVBQVUsS0FBSyxjQUFjO0FBQ25DLFVBQUksS0FBSyxTQUFTO0FBQ2hCLGVBQU87QUFBQSxVQUNMLEdBQUcsZUFBZTtBQUFBLFVBQ2xCLEdBQUc7QUFBQSxVQUNILE9BQU87QUFBQSxRQUNUO0FBQUEsTUFDRjtBQUVBLFlBQU0sYUFBYSxJQUFJO0FBQ3ZCLFlBQU0sTUFBTSxLQUFLLGNBQWMsTUFBTSxLQUFLLEtBQUssY0FBYyxDQUFDO0FBQzlELFVBQUksY0FBYyxHQUFHO0FBQ25CLGVBQU8sRUFBRSxHQUFHLElBQUksQ0FBQyxFQUFFLEdBQUcsR0FBRyxJQUFJLENBQUMsRUFBRSxHQUFHLE9BQU8sSUFBSSxDQUFDLEVBQUUsTUFBTTtBQUFBLE1BQ3pEO0FBQ0EsWUFBTSxPQUFPLElBQUksSUFBSSxTQUFTLENBQUM7QUFDL0IsVUFBSSxjQUFjLEtBQUssTUFBTTtBQUMzQixjQUFNLFFBQVEsYUFBYSxLQUFLO0FBQ2hDLGVBQU87QUFBQSxVQUNMLEdBQUcsS0FBSyxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSTtBQUFBLFVBQ25DLEdBQUcsS0FBSyxJQUFJLEtBQUssSUFBSSxLQUFLLEtBQUssSUFBSTtBQUFBLFVBQ25DLE9BQU8sS0FBSztBQUFBLFFBQ2Q7QUFBQSxNQUNGO0FBR0EsVUFBSSxLQUFLO0FBQ1QsVUFBSSxLQUFLLElBQUksU0FBUztBQUN0QixhQUFPLEtBQUssSUFBSSxJQUFJO0FBQ2xCLGNBQU0sTUFBTyxLQUFLLE1BQU87QUFDekIsWUFBSSxJQUFJLEdBQUcsRUFBRSxRQUFRLFdBQVksTUFBSztBQUFBLFlBQ2pDLE1BQUs7QUFBQSxNQUNaO0FBQ0EsWUFBTSxJQUFJLElBQUksRUFBRTtBQUNoQixZQUFNLElBQUksSUFBSSxFQUFFO0FBQ2hCLFlBQU0sU0FBUyxLQUFLLElBQUksTUFBUSxFQUFFLE9BQU8sRUFBRSxJQUFJO0FBQy9DLFlBQU0sS0FBSyxhQUFhLEVBQUUsUUFBUTtBQUNsQyxhQUFPO0FBQUEsUUFDTCxHQUFHLEVBQUUsS0FBSyxFQUFFLElBQUksRUFBRSxLQUFLO0FBQUEsUUFDdkIsR0FBRyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsS0FBSztBQUFBLFFBQ3ZCLE9BQU8sY0FBQUMsUUFBTyxLQUFLLE1BQU0sU0FBUyxFQUFFLE9BQU8sRUFBRSxPQUFPLEtBQUssSUFBSSxjQUFBQSxRQUFPLEtBQUssTUFBTSxLQUFLLEVBQUUsUUFBUSxFQUFFLEtBQUssQ0FBQyxJQUFJLENBQUM7QUFBQSxNQUM3RztBQUFBLElBQ0Y7QUFBQTtBQUFBLElBR08sd0JBQXdCLEdBQXNCO0FBQ25ELFlBQU0sVUFBVSxjQUFBQSxRQUFPLEtBQUssTUFBTSxHQUFHLEdBQUcsQ0FBQztBQUN6QyxZQUFNLEtBQUs7QUFDWCxZQUFNLEtBQUs7QUFDWCxZQUFNLEtBQUs7QUFDWCxZQUFNLEtBQUs7QUFDWCxZQUFNLElBQUksTUFBTSxLQUFLLE1BQU07QUFDM0IsWUFBTSxJQUFJLE1BQU0sS0FBSyxNQUFNO0FBQzNCLFlBQU0sUUFBUSxLQUFLLE1BQU0sS0FBSyxJQUFJLEtBQUssRUFBRTtBQUN6QyxhQUFPLEVBQUUsR0FBRyxHQUFHLE1BQU07QUFBQSxJQUN2QjtBQUFBO0FBQUEsSUFHTyxpQkFBaUIsR0FBc0M7QUFDNUQsUUFBRSxNQUFNO0FBRVIsWUFBTSxVQUF5QixDQUFDO0FBQ2hDLFlBQU0sWUFBWTtBQUNsQixlQUFTLElBQUksR0FBRyxLQUFLLFdBQVcsS0FBSztBQUNuQyxjQUFNLElBQUksZ0JBQWlCLGFBQWEsZ0JBQWdCLElBQUs7QUFDN0QsZ0JBQVEsS0FBSyxFQUFFLEdBQUcsR0FBRyxRQUFRLE1BQU0sSUFBSSxjQUFjLE9BQU8sRUFBRSxDQUFDO0FBQUEsTUFDakU7QUFHQSxZQUFNLFlBQTJCLENBQUM7QUFDbEMsZUFBUyxJQUFJLEdBQUcsS0FBSyxJQUFJLEtBQUs7QUFDNUIsY0FBTSxJQUFJLEtBQUssd0JBQXdCLElBQUksRUFBRTtBQUM3QyxrQkFBVSxLQUFLLEVBQUUsR0FBRyxHQUFHLE1BQU0sSUFBSSxHQUFHLENBQUM7QUFBQSxNQUN2QztBQUNBLFdBQUssaUJBQWlCLEdBQUcsV0FBVyxVQUFVLFNBQVUsU0FBVSxFQUFFO0FBR3BFLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGFBQUssWUFBWSxHQUFHLEtBQUssY0FBYyxDQUFDLEdBQUcsRUFBRTtBQUFBLE1BQy9DO0FBQ0EsV0FBSyxZQUFZLEdBQUcsU0FBUyxFQUFFO0FBRS9CLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGFBQUssYUFBYSxHQUFHLEtBQUssY0FBYyxDQUFDLEdBQUcsSUFBSSxJQUFJLENBQUM7QUFBQSxNQUN2RDtBQUNBLFdBQUssYUFBYSxHQUFHLFNBQVMsSUFBSSxJQUFJLENBQUM7QUFHdkMsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsYUFBSyxVQUFVLEdBQUcsS0FBSyxjQUFjLENBQUMsR0FBRyxJQUFJLFNBQVUsVUFBVSxHQUFHO0FBQUEsTUFDdEU7QUFDQSxXQUFLLFVBQVUsR0FBRyxTQUFTLElBQUksU0FBVSxVQUFVLEdBQUc7QUFHdEQsUUFBRSxVQUFVLFNBQVUsSUFBSTtBQUMxQixRQUFFLGdCQUFnQixhQUFhLElBQUksU0FBUyxJQUFJLElBQUksSUFBSSxFQUFFO0FBQzFELFFBQUUsVUFBVSxHQUFHLFVBQVUsQ0FBQztBQUMxQixRQUFFLGtCQUFrQixhQUFhLElBQUksU0FBUyxJQUFJLElBQUksSUFBSSxFQUFFO0FBRzVELFFBQUUsVUFBVSxVQUFVLENBQUM7QUFDdkIsWUFBTSxTQUFTO0FBQUEsUUFDYixDQUFDLGFBQWEsSUFBSSxTQUFTLEVBQUU7QUFBQSxRQUM3QixDQUFDLGFBQWEsSUFBSSxTQUFTLEVBQUU7QUFBQSxRQUM3QixDQUFDLGFBQWEsSUFBSSxTQUFTLEVBQUU7QUFBQSxRQUM3QixDQUFDLGFBQWEsSUFBSSxTQUFTLEVBQUU7QUFBQSxNQUMvQjtBQUNBLGlCQUFXLENBQUMsSUFBSSxFQUFFLEtBQUssUUFBUTtBQUM3QixVQUFFLFdBQVcsSUFBSSxJQUFJLENBQUM7QUFBQSxNQUN4QjtBQUFBLElBQ0Y7QUFBQTtBQUFBLElBR08saUJBQ0wsR0FDQSxnQkFDQSxZQUNNO0FBQ04sUUFBRSxNQUFNO0FBQ1IsVUFBSSxtQkFBbUIsUUFBUSxpQkFBaUIsS0FBSyxpQkFBaUIsR0FBRztBQUV2RSxhQUFLLGtCQUFrQixHQUFHLEdBQUcsUUFBUTtBQUNyQztBQUFBLE1BQ0Y7QUFFQSxZQUFNLE1BQU0sS0FBSyxjQUFjLGNBQWM7QUFFN0MsUUFBRSxVQUFVLElBQUksVUFBVSxPQUFPLGFBQWEsSUFBSTtBQUNsRCxRQUFFLFVBQVU7QUFDWixVQUFJLFFBQVEsQ0FBQyxHQUFHLFFBQVE7QUFDdEIsWUFBSSxRQUFRLEVBQUcsR0FBRSxPQUFPLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFBQSxZQUMzQixHQUFFLE9BQU8sRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUFBLE1BQ3hCLENBQUM7QUFDRCxRQUFFLFdBQVc7QUFHYixXQUFLLFVBQVUsR0FBRyxLQUFLLElBQUksVUFBVSxVQUFVLEdBQUc7QUFHbEQsV0FBSyxrQkFBa0IsR0FBRyxnQkFBZ0IsUUFBUTtBQUFBLElBQ3BEO0FBQUEsSUFFUSxrQkFBa0IsR0FBZ0MsUUFBZ0IsT0FBcUI7QUFDN0YsWUFBTSxTQUFTLEtBQUssY0FBYyxNQUFNLEVBQUUsQ0FBQztBQUMzQyxZQUFNLFFBQVEsS0FBSyxNQUFNLE9BQU8sSUFBSSxRQUFRLE9BQU8sSUFBSSxVQUFVO0FBQ2pFLFlBQU0sTUFBTTtBQUNaLFlBQU0sS0FBSyxDQUFDLEtBQUssSUFBSSxLQUFLLElBQUk7QUFDOUIsWUFBTSxLQUFLLEtBQUssSUFBSSxLQUFLLElBQUk7QUFFN0IsUUFBRSxVQUFVLEdBQUcsU0FBVSxHQUFHO0FBQzVCLFFBQUUsWUFBWSxhQUFhLElBQUksU0FBUyxJQUFJLGFBQWEsS0FBSyxJQUFJLEtBQUssSUFBSSxNQUFNLElBQUksU0FBUyxLQUFLLElBQUksS0FBSyxJQUFJLE1BQU0sRUFBRTtBQUN4SCxRQUFFLFlBQVksYUFBYSxJQUFJLFNBQVMsSUFBSSxhQUFhLEtBQUssSUFBSSxLQUFLLElBQUksTUFBTSxJQUFJLFNBQVMsS0FBSyxJQUFJLEtBQUssSUFBSSxNQUFNLEVBQUU7QUFFeEgsUUFBRSxVQUFVLEtBQUssT0FBTyxDQUFDO0FBQ3pCLFFBQUUsWUFBWSxhQUFhLElBQUksU0FBUyxJQUFJLGFBQWEsS0FBSyxJQUFJLEtBQUssSUFBSSxNQUFNLElBQUksU0FBUyxLQUFLLElBQUksS0FBSyxJQUFJLE1BQU0sRUFBRTtBQUN4SCxRQUFFLFlBQVksYUFBYSxJQUFJLFNBQVMsSUFBSSxhQUFhLEtBQUssSUFBSSxLQUFLLElBQUksTUFBTSxJQUFJLFNBQVMsS0FBSyxJQUFJLEtBQUssSUFBSSxNQUFNLEVBQUU7QUFBQSxJQUMxSDtBQUFBLElBRVEsaUJBQ04sR0FDQSxLQUNBLGNBQ0EsY0FDQSxXQUNBLFlBQ007QUFDTixRQUFFLFVBQVUsSUFBSSxjQUFjLElBQUk7QUFDbEMsUUFBRSxVQUFVO0FBQ1osVUFBSSxRQUFRLENBQUMsR0FBRyxNQUFPLE1BQU0sSUFBSSxFQUFFLE9BQU8sRUFBRSxHQUFHLEVBQUUsQ0FBQyxJQUFJLEVBQUUsT0FBTyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUU7QUFDekUsUUFBRSxXQUFXO0FBRWIsV0FBSyxhQUFhLEdBQUcsS0FBSyxJQUFJLElBQUksR0FBRyxZQUFZO0FBQ2pELFdBQUssVUFBVSxHQUFHLEtBQUssWUFBWSxTQUFVLFdBQVcsR0FBRztBQUFBLElBQzdEO0FBQUEsSUFFUSxZQUFZLEdBQWdDLEtBQW9CLE9BQXFCO0FBRTNGLFFBQUUsVUFBVSxRQUFRLEdBQUcsU0FBVSxJQUFJO0FBQ3JDLFFBQUUsVUFBVTtBQUNaLFVBQUksUUFBUSxDQUFDLEdBQUcsTUFBTyxNQUFNLElBQUksRUFBRSxPQUFPLEVBQUUsR0FBRyxFQUFFLElBQUksQ0FBQyxJQUFJLEVBQUUsT0FBTyxFQUFFLEdBQUcsRUFBRSxJQUFJLENBQUMsQ0FBRTtBQUNqRixRQUFFLFdBQVc7QUFHYixRQUFFLFVBQVUsT0FBTyxVQUFVLElBQUk7QUFDakMsUUFBRSxVQUFVO0FBQ1osVUFBSSxRQUFRLENBQUMsR0FBRyxNQUFPLE1BQU0sSUFBSSxFQUFFLE9BQU8sRUFBRSxHQUFHLEVBQUUsQ0FBQyxJQUFJLEVBQUUsT0FBTyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUU7QUFDekUsUUFBRSxXQUFXO0FBR2IsUUFBRSxVQUFVLFFBQVEsSUFBSSxVQUFVLElBQUk7QUFDdEMsUUFBRSxVQUFVO0FBQ1osVUFBSSxRQUFRLENBQUMsR0FBRyxNQUFPLE1BQU0sSUFBSSxFQUFFLE9BQU8sRUFBRSxHQUFHLEVBQUUsQ0FBQyxJQUFJLEVBQUUsT0FBTyxFQUFFLEdBQUcsRUFBRSxDQUFDLENBQUU7QUFDekUsUUFBRSxXQUFXO0FBQUEsSUFDZjtBQUFBLElBRVEsYUFDTixHQUNBLEtBQ0EsU0FDQSxXQUNBLGNBQ0EsUUFBUSxTQUNGO0FBQ04sWUFBTSxRQUFRLElBQUksSUFBSSxTQUFTLENBQUMsRUFBRTtBQUNsQyxZQUFNLE9BQU8sWUFBWTtBQUV6QixlQUFTLElBQUksSUFBSSxJQUFJLE9BQU8sS0FBSyxTQUFTO0FBQ3hDLGNBQU0sSUFBSSxLQUFLLFdBQVcsS0FBSyxDQUFDO0FBQ2hDLGNBQU0sS0FBSyxDQUFDLEtBQUssSUFBSSxFQUFFLEtBQUssSUFBSTtBQUNoQyxjQUFNLEtBQUssS0FBSyxJQUFJLEVBQUUsS0FBSyxJQUFJO0FBRy9CLFVBQUUsVUFBVSxjQUFjLE9BQU8sQ0FBQztBQUNsQyxVQUFFLFlBQVksRUFBRSxJQUFJLElBQUksRUFBRSxJQUFJLElBQUksRUFBRSxJQUFJLElBQUksRUFBRSxJQUFJLEVBQUU7QUFHcEQsVUFBRSxVQUFVLEdBQUcsU0FBVSxJQUFJO0FBQzdCLFVBQUUsWUFBWSxFQUFFLElBQUksS0FBSyxNQUFNLEVBQUUsSUFBSSxLQUFLLE1BQU0sRUFBRSxJQUFJLEtBQUssTUFBTSxFQUFFLElBQUksS0FBSyxJQUFJO0FBQUEsTUFDbEY7QUFBQSxJQUNGO0FBQUEsSUFFUSxVQUNOLEdBQ0EsS0FDQSxRQUNBLFlBQ0EsWUFDQSxXQUNNO0FBQ04saUJBQVcsUUFBUSxDQUFDLElBQUksQ0FBQyxHQUFHO0FBQzFCLFVBQUUsVUFBVSxZQUFZLEtBQUssWUFBWSxDQUFDO0FBQzFDLFVBQUUsVUFBVTtBQUNaLFlBQUksUUFBUSxDQUFDLEdBQUcsTUFBTTtBQUNwQixnQkFBTSxLQUFLLENBQUMsS0FBSyxJQUFJLEVBQUUsS0FBSyxJQUFJLFNBQVM7QUFDekMsZ0JBQU0sS0FBSyxLQUFLLElBQUksRUFBRSxLQUFLLElBQUksU0FBUztBQUN4QyxjQUFJLE1BQU0sRUFBRyxHQUFFLE9BQU8sRUFBRSxJQUFJLElBQUksRUFBRSxJQUFJLEVBQUU7QUFBQSxjQUNuQyxHQUFFLE9BQU8sRUFBRSxJQUFJLElBQUksRUFBRSxJQUFJLEVBQUU7QUFBQSxRQUNsQyxDQUFDO0FBQ0QsVUFBRSxXQUFXO0FBRWIsVUFBRSxVQUFVLFlBQVksTUFBTSxZQUFZLElBQUk7QUFDOUMsVUFBRSxVQUFVO0FBQ1osWUFBSSxRQUFRLENBQUMsR0FBRyxNQUFNO0FBQ3BCLGdCQUFNLEtBQUssQ0FBQyxLQUFLLElBQUksRUFBRSxLQUFLLElBQUksU0FBUztBQUN6QyxnQkFBTSxLQUFLLEtBQUssSUFBSSxFQUFFLEtBQUssSUFBSSxTQUFTO0FBQ3hDLGNBQUksTUFBTSxFQUFHLEdBQUUsT0FBTyxFQUFFLElBQUksSUFBSSxFQUFFLElBQUksRUFBRTtBQUFBLGNBQ25DLEdBQUUsT0FBTyxFQUFFLElBQUksSUFBSSxFQUFFLElBQUksRUFBRTtBQUFBLFFBQ2xDLENBQUM7QUFDRCxVQUFFLFdBQVc7QUFBQSxNQUNmO0FBQUEsSUFDRjtBQUFBLElBRVEsV0FBVyxLQUFvQixNQUEyQjtBQUNoRSxVQUFJLEtBQUs7QUFDVCxVQUFJLEtBQUssSUFBSSxTQUFTO0FBQ3RCLGFBQU8sS0FBSyxJQUFJLElBQUk7QUFDbEIsY0FBTSxNQUFPLEtBQUssTUFBTztBQUN6QixZQUFJLElBQUksR0FBRyxFQUFFLFFBQVEsS0FBTSxNQUFLO0FBQUEsWUFDM0IsTUFBSztBQUFBLE1BQ1o7QUFDQSxZQUFNLElBQUksSUFBSSxFQUFFO0FBQ2hCLFlBQU0sSUFBSSxJQUFJLEVBQUU7QUFDaEIsWUFBTSxLQUFLLE9BQU8sRUFBRSxRQUFRLEtBQUssSUFBSSxNQUFRLEVBQUUsT0FBTyxFQUFFLElBQUk7QUFDNUQsYUFBTztBQUFBLFFBQ0wsR0FBRyxFQUFFLEtBQUssRUFBRSxJQUFJLEVBQUUsS0FBSztBQUFBLFFBQ3ZCLEdBQUcsRUFBRSxLQUFLLEVBQUUsSUFBSSxFQUFFLEtBQUs7QUFBQSxRQUN2QjtBQUFBLFFBQ0EsT0FBTyxFQUFFO0FBQUEsTUFDWDtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUM1WE8sTUFBTSxjQUFnQztBQUFBO0FBQUEsSUFFM0M7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLEtBQUs7QUFBQSxNQUNMLGFBQWEsQ0FBQyxRQUFRLE9BQU8sUUFBUSxRQUFRLE1BQU07QUFBQSxNQUNuRCxNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLEtBQUs7QUFBQSxNQUNMLGFBQWEsQ0FBQyxPQUFPLE9BQU8sT0FBTyxPQUFPLEtBQUs7QUFBQSxNQUMvQyxNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLEtBQUs7QUFBQSxNQUNMLGFBQWEsQ0FBQyxRQUFRLFFBQVEsUUFBUSxRQUFRLE9BQU87QUFBQSxNQUNyRCxNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLEtBQUs7QUFBQSxNQUNMLGFBQWEsQ0FBQyxRQUFRLFFBQVEsUUFBUSxRQUFRLE9BQU87QUFBQSxNQUNyRCxNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLEtBQUs7QUFBQSxNQUNMLGFBQWEsQ0FBQyxRQUFRLFFBQVEsUUFBUSxRQUFRLE1BQU07QUFBQSxNQUNwRCxNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLEtBQUs7QUFBQSxNQUNMLGFBQWEsQ0FBQyxRQUFRLFFBQVEsUUFBUSxRQUFRLEtBQUs7QUFBQSxNQUNuRCxNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLEtBQUs7QUFBQSxNQUNMLGFBQWEsQ0FBQyxRQUFRLFFBQVEsUUFBUSxRQUFRLE1BQU07QUFBQSxNQUNwRCxNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLEtBQUs7QUFBQSxNQUNMLGFBQWEsQ0FBQyxRQUFRLE9BQU8sT0FBTyxRQUFRLEtBQUs7QUFBQSxNQUNqRCxNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLEtBQUs7QUFBQSxNQUNMLGFBQWEsQ0FBQyxRQUFRLFFBQVEsUUFBUSxRQUFRLEtBQUs7QUFBQSxNQUNuRCxNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLEtBQUs7QUFBQSxNQUNMLGFBQWEsQ0FBQyxPQUFPLE9BQU8sUUFBUSxPQUFPLEtBQUs7QUFBQSxNQUNoRCxNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLEtBQUs7QUFBQSxNQUNMLGFBQWEsQ0FBQyxPQUFPLE1BQU0sT0FBTyxPQUFPLEtBQUs7QUFBQSxNQUM5QyxNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLEtBQUs7QUFBQSxNQUNMLGFBQWEsQ0FBQyxPQUFPLFFBQVEsUUFBUSxRQUFRLElBQUk7QUFBQSxNQUNqRCxNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLEtBQUs7QUFBQSxNQUNMLGFBQWEsQ0FBQyxRQUFRLFFBQVEsUUFBUSxRQUFRLE1BQU07QUFBQSxNQUNwRCxNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLEtBQUs7QUFBQSxNQUNMLGFBQWEsQ0FBQyxRQUFRLFFBQVEsUUFBUSxRQUFRLE1BQU07QUFBQSxNQUNwRCxNQUFNO0FBQUEsSUFDUjtBQUFBO0FBQUEsSUFHQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsS0FBSztBQUFBLE1BQ0wsYUFBYSxDQUFDLFVBQVUsVUFBVSxVQUFVLFdBQVcsT0FBTztBQUFBLE1BQzlELE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsS0FBSztBQUFBLE1BQ0wsYUFBYSxDQUFDLFVBQVUsV0FBVyxTQUFTLFNBQVMsT0FBTztBQUFBLE1BQzVELE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsS0FBSztBQUFBLE1BQ0wsYUFBYSxDQUFDLFNBQVMsU0FBUyxVQUFVLFNBQVMsT0FBTztBQUFBLE1BQzFELE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsS0FBSztBQUFBLE1BQ0wsYUFBYSxDQUFDLFFBQVEsU0FBUyxTQUFTLFFBQVEsT0FBTztBQUFBLE1BQ3ZELE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsS0FBSztBQUFBLE1BQ0wsYUFBYSxDQUFDLFNBQVMsVUFBVSxRQUFRLFNBQVMsUUFBUTtBQUFBLE1BQzFELE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsS0FBSztBQUFBLE1BQ0wsYUFBYSxDQUFDLFNBQVMsU0FBUyxTQUFTLFVBQVUsT0FBTztBQUFBLE1BQzFELE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsS0FBSztBQUFBLE1BQ0wsYUFBYSxDQUFDLFNBQVMsVUFBVSxTQUFTLFNBQVMsT0FBTztBQUFBLE1BQzFELE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsS0FBSztBQUFBLE1BQ0wsYUFBYSxDQUFDLE9BQU8sUUFBUSxPQUFPLFFBQVEsTUFBTTtBQUFBLE1BQ2xELE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsS0FBSztBQUFBLE1BQ0wsYUFBYSxDQUFDLFNBQVMsU0FBUyxTQUFTLFFBQVEsUUFBUTtBQUFBLE1BQ3pELE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsS0FBSztBQUFBLE1BQ0wsYUFBYSxDQUFDLFVBQVUsU0FBUyxVQUFVLFNBQVMsUUFBUTtBQUFBLE1BQzVELE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsS0FBSztBQUFBLE1BQ0wsYUFBYSxDQUFDLE9BQU8sUUFBUSxRQUFRLFFBQVEsTUFBTTtBQUFBLE1BQ25ELE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsS0FBSztBQUFBLE1BQ0wsYUFBYSxDQUFDLFNBQVMsUUFBUSxTQUFTLFNBQVMsT0FBTztBQUFBLE1BQ3hELE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsS0FBSztBQUFBLE1BQ0wsYUFBYSxDQUFDLFNBQVMsU0FBUyxTQUFTLFNBQVMsT0FBTztBQUFBLE1BQ3pELE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsS0FBSztBQUFBLE1BQ0wsYUFBYSxDQUFDLFFBQVEsUUFBUSxRQUFRLFFBQVEsTUFBTTtBQUFBLE1BQ3BELE1BQU07QUFBQSxJQUNSO0FBQUEsRUFDRjtBQUVPLFdBQVMsZUFBZSxPQUFpQztBQUM5RCxVQUFNLFFBQVEsWUFBWSxPQUFPLENBQUMsTUFBTSxFQUFFLFNBQVMsQ0FBQyxFQUFFLEtBQUssTUFBTSxLQUFLLE9BQU8sSUFBSSxHQUFHO0FBQ3BGLFVBQU0sUUFBUSxZQUFZLE9BQU8sQ0FBQyxNQUFNLEVBQUUsU0FBUyxDQUFDLEVBQUUsS0FBSyxNQUFNLEtBQUssT0FBTyxJQUFJLEdBQUc7QUFHcEYsVUFBTSxPQUFPLEtBQUssTUFBTSxRQUFRLENBQUM7QUFDakMsVUFBTSxTQUEyQixDQUFDO0FBQ2xDLGFBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLFVBQUksSUFBSSxRQUFRLE1BQU0sU0FBUyxHQUFHO0FBQ2hDLGVBQU8sS0FBSyxNQUFNLElBQUksQ0FBRTtBQUFBLE1BQzFCLFdBQVcsTUFBTSxTQUFTLEdBQUc7QUFDM0IsZUFBTyxLQUFLLE1BQU0sSUFBSSxDQUFFO0FBQUEsTUFDMUIsV0FBVyxNQUFNLFNBQVMsR0FBRztBQUMzQixlQUFPLEtBQUssTUFBTSxJQUFJLENBQUU7QUFBQSxNQUMxQjtBQUFBLElBQ0Y7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUVPLFdBQVMsbUJBQW1CLFFBR2pDO0FBQ0EsVUFBTSxPQUFPLENBQUMsR0FBRyxPQUFPLFdBQVcsRUFBRSxLQUFLLE1BQU0sS0FBSyxPQUFPLElBQUksR0FBRztBQUNuRSxVQUFNLG9CQUFvQixLQUFLLE1BQU0sR0FBRyxDQUFDO0FBQ3pDLFVBQU0sUUFBUSxDQUFDLE9BQU8sTUFBTSxHQUFHLGlCQUFpQjtBQUVoRCxhQUFTLElBQUksTUFBTSxTQUFTLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDekMsWUFBTSxJQUFJLEtBQUssTUFBTSxLQUFLLE9BQU8sS0FBSyxJQUFJLEVBQUU7QUFDNUMsT0FBQyxNQUFNLENBQUMsR0FBRyxNQUFNLENBQUMsQ0FBQyxJQUFJLENBQUMsTUFBTSxDQUFDLEdBQUcsTUFBTSxDQUFDLENBQUM7QUFBQSxJQUM1QztBQUNBLFdBQU87QUFBQSxNQUNMO0FBQUEsTUFDQSxjQUFjLE1BQU0sUUFBUSxPQUFPLElBQUk7QUFBQSxJQUN6QztBQUFBLEVBQ0Y7OztBQ3ZOQSxXQUFTLFFBQVEsR0FBbUI7QUFDbEMsV0FBTyxPQUFPLFNBQVMsQ0FBQyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLENBQUMsQ0FBQyxJQUFJO0FBQUEsRUFDNUQ7QUFFQSxpQkFBZSxjQUFjLEtBQXNDO0FBQ2pFLFVBQU0sTUFBTSxNQUFNLFVBQTBCLEtBQUssSUFBSTtBQUNyRCxXQUFPLE9BQU8sUUFBUSxZQUFZLE1BQU07QUFBQSxFQUMxQztBQUVBLFdBQVMsZUFBZSxLQUFhLE9BQXNCO0FBQ3pELFNBQUssVUFBVSxLQUFLLEtBQUs7QUFBQSxFQUMzQjtBQUdPLFdBQVMsWUFBWSxVQUF3QixDQUFDLEdBQWlCO0FBQ3BFLFFBQUksWUFBWSxRQUFRLFFBQVEsYUFBYSxHQUFHO0FBQ2hELFFBQUksWUFBWSxRQUFRLFFBQVEsYUFBYSxHQUFHO0FBQ2hELFFBQUksUUFBUSxRQUFRLFFBQVEsU0FBUyxLQUFLO0FBQzFDLFVBQU0saUJBQWlCLFFBQVE7QUFDL0IsVUFBTSxxQkFBcUIsS0FBSyxJQUFJLEdBQUcsUUFBUSxzQkFBc0IsRUFBRTtBQUN2RSxVQUFNLE1BQU0sUUFBUSxRQUFRLE1BQU0sWUFBWSxJQUFJO0FBRWxELFFBQUksTUFBMkI7QUFDL0IsUUFBSSxhQUE4QjtBQUNsQyxRQUFJLFVBQTJCO0FBQy9CLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxXQUFXO0FBQ2YsUUFBSSxvQkFBb0I7QUFFeEIsVUFBTSxXQUFXLG9CQUFJLElBQXlCO0FBQzlDLFVBQU0sVUFBVSxvQkFBSSxJQUF5QjtBQUM3QyxVQUFNLGVBQWUsb0JBQUksSUFBMkI7QUFDcEQsVUFBTSxpQkFBaUIsb0JBQUksSUFBWTtBQUN2QyxVQUFNLGlCQUFpQixvQkFBSSxJQUF5QztBQUNwRSxVQUFNLFlBQVksb0JBQUksSUFBb0I7QUFFMUMsUUFBSSxhQUlPO0FBQ1gsUUFBSSxhQUF5RDtBQUM3RCxRQUFJLGdCQUErQjtBQUNuQyxRQUFJLGdCQUFnQjtBQUVwQixRQUFJLGdCQUFnQjtBQUNsQixXQUFLLGNBQWMsY0FBYyxFQUFFLEtBQUssQ0FBQyxVQUFVO0FBQ2pELFlBQUksQ0FBQyxZQUFZLENBQUMscUJBQXFCLFVBQVUsTUFBTTtBQUNyRCxrQkFBUTtBQUNSLG9CQUFVO0FBQUEsUUFDWjtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFFQSxhQUFTLFlBQWtCO0FBQ3pCLFVBQUksV0FBWSxZQUFXLEtBQUssUUFBUSxRQUFRLElBQUk7QUFDcEQsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQ2xDLFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUFBLElBQ3BDO0FBRUEsYUFBUyxnQkFBcUM7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFDckIsVUFBSSxJQUFLLFFBQU87QUFDaEIsWUFBTSxPQUNKLFFBQVEsa0JBQ1AsTUFBTTtBQUNMLGNBQU0sV0FDSixXQUFXLGdCQUNWLFdBQ0U7QUFDTCxZQUFJLENBQUMsU0FBVSxPQUFNLElBQUksTUFBTSwwQkFBMEI7QUFDekQsZUFBTyxJQUFJLFNBQVM7QUFBQSxNQUN0QjtBQUNGLFVBQUk7QUFDRixjQUFNLEtBQUs7QUFDWCxxQkFBYSxJQUFJLFdBQVc7QUFDNUIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGtCQUFVLElBQUksV0FBVztBQUN6QixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLG1CQUFXLFFBQVEsSUFBSSxXQUFXO0FBQ2xDLGtCQUFVO0FBQ1YsZUFBTztBQUFBLE1BQ1QsUUFBUTtBQUNOLGNBQU07QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxXQUFXLEtBQWdEO0FBQ3hFLFVBQUk7QUFFRixjQUFNLE1BQU0sTUFBTSxNQUFNLE9BQU8sR0FBRyxDQUFDO0FBQ25DLFlBQUksQ0FBQyxJQUFJLEdBQUksUUFBTztBQUNwQixlQUFPLE1BQU0sSUFBSSxZQUFZO0FBQUEsTUFDL0IsUUFBUTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLGNBQWMsVUFBK0M7QUFDMUUsVUFBSSxTQUFVLFFBQU87QUFDckIsWUFBTSxTQUFTLFFBQVEsSUFBSSxRQUFRO0FBQ25DLFVBQUksT0FBUSxRQUFPO0FBQ25CLFlBQU0sV0FBVyxlQUFlLElBQUksUUFBUTtBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUVyQixZQUFNLFFBQVEsWUFBWTtBQUN4QixZQUFJO0FBQ0YsZ0JBQU0sY0FBYyxhQUFhLElBQUksUUFBUTtBQUM3QyxjQUFJLGFBQWE7QUFDZixrQkFBTTtBQUNOLGdCQUFJLFNBQVUsUUFBTztBQUNyQixrQkFBTSxZQUFZLFFBQVEsSUFBSSxRQUFRO0FBQ3RDLGdCQUFJLFVBQVcsUUFBTztBQUFBLFVBQ3hCO0FBQ0EsZ0JBQU0sV0FBVyxjQUFjO0FBQy9CLGNBQUksQ0FBQyxTQUFVLFFBQU87QUFDdEIsY0FBSSxRQUFRLFNBQVMsSUFBSSxRQUFRO0FBQ2pDLGNBQUksQ0FBQyxPQUFPO0FBQ1YsZ0JBQUksZUFBZSxJQUFJLFFBQVEsRUFBRyxRQUFPO0FBQ3pDLGtCQUFNLFVBQVUsTUFBTSxXQUFXLFFBQVE7QUFDekMsZ0JBQUksQ0FBQyxXQUFXLFNBQVUsUUFBTztBQUNqQyxvQkFBUTtBQUFBLFVBQ1Y7QUFFQSxnQkFBTSxNQUFNLE1BQU0sU0FBUyxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUN6RCxjQUFJLFNBQVUsUUFBTztBQUNyQixtQkFBUyxPQUFPLFFBQVE7QUFDeEIsa0JBQVEsSUFBSSxVQUFVLEdBQUc7QUFDekIsaUJBQU87QUFBQSxRQUNULFFBQVE7QUFDTixtQkFBUyxPQUFPLFFBQVE7QUFDeEIsaUJBQU87QUFBQSxRQUNULFVBQUU7QUFDQSx5QkFBZSxPQUFPLFFBQVE7QUFBQSxRQUNoQztBQUFBLE1BQ0YsR0FBRztBQUNILHFCQUFlLElBQUksVUFBVSxJQUFJO0FBQ2pDLGFBQU87QUFBQSxJQUNUO0FBRUEsYUFBUyxRQUFRLFNBQVMsR0FBUztBQUNqQztBQUNBLG1CQUFhO0FBQ2Isc0JBQWdCO0FBQ2hCLFVBQUksQ0FBQyxXQUFZO0FBQ2pCLFlBQU0sU0FBUztBQUNmLG1CQUFhO0FBQ2IsVUFBSTtBQUNGLFlBQUksU0FBUyxLQUFLLE9BQU8sT0FBTyxLQUFLLEtBQUsseUJBQXlCO0FBQ2pFLGdCQUFNLElBQUksSUFBSTtBQUNkLGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsQ0FBQztBQUMxQyxpQkFBTyxLQUFLLEtBQUssaUJBQWlCLE9BQU8sS0FBSyxLQUFLLE9BQU8sQ0FBQztBQUMzRCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLEdBQUcsSUFBSSxTQUFTLEdBQUk7QUFDN0QsaUJBQU8sT0FBTyxLQUFLLElBQUksU0FBUyxHQUFJO0FBQUEsUUFDdEMsT0FBTztBQUNMLGlCQUFPLE9BQU8sS0FBSztBQUFBLFFBQ3JCO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFFQSxhQUFTLFlBQVksS0FBYSxNQUFzQixLQUFtQjtBQUN6RSxzQkFBZ0I7QUFDaEIsV0FBSyxjQUFjLEdBQUcsRUFBRSxLQUFLLENBQUMsV0FBVztBQUN2QyxZQUFJLFFBQVEsaUJBQWlCLGtCQUFrQixLQUFLO0FBQ2xELDBCQUFnQjtBQUFBLFFBQ2xCO0FBQ0EsWUFBSSxZQUFZLFFBQVEsaUJBQWlCLENBQUMsVUFBVSxDQUFDLE9BQU8sQ0FBQyxTQUFTO0FBQ3BFO0FBQUEsUUFDRjtBQUNBLFlBQUksSUFBSSxVQUFVLGFBQWE7QUFDN0IsdUJBQWEsRUFBQyxLQUFLLEtBQUk7QUFDdkI7QUFBQSxRQUNGO0FBQ0EsY0FBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGNBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsY0FBTSxZQUFZLFFBQVEsS0FBSyxVQUFVLENBQUM7QUFDMUMsZUFBTyxTQUFTO0FBQ2hCLGVBQU8sT0FBTyxLQUFLLFFBQVE7QUFDM0IsZUFBTyxRQUFRLElBQUk7QUFDbkIsYUFBSyxRQUFRLE9BQU87QUFDcEIsY0FBTSxTQUFTLEtBQUssSUFBSSxHQUFHLEtBQUssVUFBVSxDQUFDO0FBQzNDLFlBQUksU0FBUyxLQUFLLEtBQUssS0FBSyx5QkFBeUI7QUFDbkQsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsZUFBSyxLQUFLLGlCQUFpQixHQUFHLENBQUM7QUFDL0IsZUFBSyxLQUFLLHdCQUF3QixXQUFXLElBQUksU0FBUyxHQUFJO0FBQUEsUUFDaEUsT0FBTztBQUNMLGVBQUssS0FBSyxRQUFRO0FBQUEsUUFDcEI7QUFDQSxlQUFPLFVBQVUsTUFBTTtBQUNyQixjQUFJLFlBQVksV0FBVyxRQUFRO0FBQ2pDLHlCQUFhO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLE1BQU07QUFDYixxQkFBYSxFQUFDLEtBQUssUUFBUSxLQUFJO0FBQUEsTUFDakMsQ0FBQztBQUFBLElBQ0g7QUFFQSxhQUFTLFFBQVEsVUFBa0IsT0FBdUIsQ0FBQyxHQUFTO0FBQ2xFLFVBQUksU0FBVTtBQUNkLFVBQUksWUFBWSxRQUFRLFlBQVksa0JBQWtCLFNBQVU7QUFDaEUsY0FBUSxLQUFLLFVBQVUsQ0FBQztBQUN4QixZQUFNLE1BQU0sRUFBRTtBQUNkLFlBQU0sV0FBVyxjQUFjO0FBQy9CLFVBQUksQ0FBQyxZQUFZLFNBQVMsVUFBVSxhQUFhO0FBQy9DLHFCQUFhLEVBQUMsS0FBSyxVQUFVLEtBQUk7QUFDakM7QUFBQSxNQUNGO0FBQ0Esa0JBQVksVUFBVSxNQUFNLEdBQUc7QUFBQSxJQUNqQztBQUVBLG1CQUFlLFNBQXdCO0FBQ3JDLFVBQUksU0FBVTtBQUNkLFlBQU0sV0FBVyxjQUFjO0FBQy9CLFVBQUksQ0FBQyxTQUFVO0FBQ2YsVUFBSSxTQUFTLFVBQVUsYUFBYTtBQUNsQyxZQUFJO0FBQ0YsZ0JBQU0sU0FBUyxPQUFPO0FBQUEsUUFDeEIsUUFBUTtBQUNOO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLFNBQVMsVUFBVSxXQUFXO0FBQ2hDLGNBQU0sTUFBTTtBQUNaLFlBQUksY0FBYyxDQUFDLFVBQVU7QUFDM0IsZ0JBQU0sRUFBQyxLQUFLLEtBQUksSUFBSTtBQUNwQix1QkFBYTtBQUNiLHNCQUFZLEtBQUssTUFBTSxhQUFhO0FBQUEsUUFDdEM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUVBLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUNsQyxVQUFNLE1BQU8sV0FBaUM7QUFDOUMsUUFBSSxLQUFLLGtCQUFrQjtBQUN6QixZQUFNLFlBQVksTUFBTTtBQUN0QixhQUFLLE9BQU87QUFBQSxNQUNkO0FBQ0EsVUFBSSxpQkFBaUIsZUFBZSxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUNyRSxVQUFJLGlCQUFpQixXQUFXLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQUEsSUFDbkU7QUFFQSxXQUFPO0FBQUEsTUFDTCxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQTtBQUFBLE1BQ0EsTUFBTSxLQUFLLFFBQVE7QUFDakIsWUFBSSxTQUFVLFFBQU8sRUFBQyxRQUFRLENBQUMsR0FBRyxRQUFRLE9BQU8sS0FBSyxNQUFNLEVBQUM7QUFDN0QsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFFBQVE7QUFBQSxVQUNaLE9BQU8sUUFBUSxNQUFNLEVBQUUsSUFBSSxDQUFDLENBQUMsS0FBSyxHQUFHLE1BQU07QUFDekMsMkJBQWUsSUFBSSxHQUFHO0FBQ3RCLGtCQUFNLFFBQVEsWUFBWTtBQUN4QixvQkFBTSxRQUFRLE1BQU0sV0FBVyxHQUFHO0FBQ2xDLGtCQUFJLENBQUMsU0FBUyxVQUFVO0FBQ3RCLHVCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsY0FDRjtBQUNBLGtCQUFJLEtBQUs7QUFDUCxvQkFBSTtBQUNGLHdCQUFNLE1BQU0sTUFBTSxJQUFJLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3BELHNCQUFJLFVBQVU7QUFDWiwyQkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGtCQUNGO0FBQ0EsMEJBQVEsSUFBSSxLQUFLLEdBQUc7QUFDcEIseUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxnQkFDRixRQUFRO0FBQ04seUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxnQkFDRjtBQUFBLGNBQ0Y7QUFDQSx1QkFBUyxJQUFJLEtBQUssS0FBSztBQUN2QixxQkFBTyxLQUFLLEdBQUc7QUFBQSxZQUNqQixHQUFHO0FBQ0gsa0JBQU0sVUFBVSxLQUFLLFFBQVEsTUFBTTtBQUNqQyxrQkFBSSxhQUFhLElBQUksR0FBRyxNQUFNLFNBQVM7QUFDckMsNkJBQWEsT0FBTyxHQUFHO0FBQUEsY0FDekI7QUFBQSxZQUNGLENBQUM7QUFDRCx5QkFBYSxJQUFJLEtBQUssT0FBTztBQUM3QixtQkFBTztBQUFBLFVBQ1QsQ0FBQztBQUFBLFFBQ0g7QUFDQSxlQUFPLEVBQUMsUUFBUSxPQUFNO0FBQUEsTUFDeEI7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLE1BQ0EsUUFBUSxVQUFVLE9BQU8sQ0FBQyxHQUFHO0FBQzNCLFlBQUksWUFBWSxNQUFPO0FBQ3ZCLGNBQU0sV0FBVyxjQUFjO0FBQy9CLFlBQUksQ0FBQyxZQUFZLFNBQVMsVUFBVSxlQUFlLENBQUMsUUFBUztBQUM3RCxjQUFNLFNBQVMsS0FBSyxZQUFZO0FBQ2hDLGNBQU0sSUFBSSxJQUFJO0FBQ2QsY0FBTSxPQUFPLFVBQVUsSUFBSSxRQUFRO0FBQ25DLFlBQUksU0FBUyxLQUFLLFNBQVMsVUFBYSxJQUFJLE9BQU8sT0FBUTtBQUMzRCxrQkFBVSxJQUFJLFVBQVUsQ0FBQztBQUV6QixhQUFLLGNBQWMsUUFBUSxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQzVDLGNBQUksWUFBWSxTQUFTLENBQUMsVUFBVSxDQUFDLE9BQU8sQ0FBQyxRQUFTO0FBQ3RELGdCQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsZ0JBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsaUJBQU8sU0FBUztBQUNoQixnQkFBTSxXQUFXLEtBQUssUUFBUTtBQUM5QixnQkFBTSxTQUFTLEtBQUssVUFBVTtBQUM5QixjQUFJLE9BQU8sY0FBYztBQUN2QixtQkFBTyxhQUFhLFFBQ2xCLFNBQVMsSUFDTCxLQUFLLElBQUksTUFBTSxZQUFZLEtBQUssT0FBTyxJQUFJLElBQUksS0FBSyxNQUFNLElBQzFEO0FBQUEsVUFDUjtBQUNBLGVBQUssS0FBSyxRQUFRLFFBQVEsS0FBSyxVQUFVLENBQUM7QUFDMUMsaUJBQU8sUUFBUSxJQUFJO0FBQ25CLGVBQUssUUFBUSxPQUFPO0FBQ3BCLGlCQUFPLE1BQU07QUFBQSxRQUNmLENBQUM7QUFBQSxNQUNIO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFDYiw0QkFBb0I7QUFDcEIsZ0JBQVEsUUFBUSxJQUFJO0FBQ3BCLGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUFBLE1BQzFEO0FBQUEsTUFDQSxhQUFhO0FBQ1gsNEJBQW9CO0FBQ3BCLGdCQUFRLENBQUM7QUFDVCxrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFDeEQsZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUFBLE1BQ2YsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxVQUFVO0FBQ1IsbUJBQVc7QUFDWCxnQkFBUTtBQUNSLGNBQU0sTUFBTTtBQUNaLGNBQU0sVUFBVTtBQUNoQixjQUFNO0FBQ04scUJBQWE7QUFDYixrQkFBVTtBQUNWLGtCQUFVO0FBQ1YsYUFBSyxTQUFTLFFBQVEsRUFBRSxNQUFNLE1BQU07QUFBQSxRQUFDLENBQUM7QUFBQSxNQUN4QztBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUMxYk8sTUFBTSxrQkFBTixNQUFzQjtBQUFBLElBQ1g7QUFBQSxJQUNSLFlBQVk7QUFBQSxJQUNaLGFBQWE7QUFBQSxJQUNiLGtCQUFrQjtBQUFBLElBQ2xCLGdCQUE2QztBQUFBLElBRXJELGNBQWM7QUFDWixXQUFLLFVBQVUsWUFBWTtBQUFBLFFBQ3pCLFdBQVc7QUFBQSxRQUNYLFdBQVc7QUFBQSxRQUNYLGdCQUFnQjtBQUFBLE1BQ2xCLENBQUM7QUFDRCxXQUFLLGFBQWE7QUFBQSxJQUNwQjtBQUFBLElBRVEsZUFBcUI7QUFDM0IsVUFBSSxPQUFPLFdBQVcsZUFBZSxFQUFFLHFCQUFxQixTQUFTO0FBQ25FLGFBQUssa0JBQWtCO0FBQ3ZCO0FBQUEsTUFDRjtBQUNBLFlBQU0sUUFBUSxPQUFPO0FBQ3JCLFlBQU0sWUFBWSxNQUFNO0FBQ3RCLFlBQUk7QUFDRixnQkFBTSxTQUFTLE1BQU0sVUFBVTtBQUMvQixjQUFJLFVBQVUsT0FBTyxTQUFTLEdBQUc7QUFDL0IsaUJBQUssa0JBQWtCO0FBQ3ZCLGlCQUFLLGdCQUNILE9BQU8sS0FBSyxDQUFDLE1BQU0sYUFBYSxLQUFLLEVBQUUsSUFBSSxLQUFLLENBQUMsRUFBRSxLQUFLLFlBQVksRUFBRSxTQUFTLFNBQVMsQ0FBQyxLQUN6RixPQUFPLEtBQUssQ0FBQyxNQUFNLE9BQU8sS0FBSyxFQUFFLElBQUksQ0FBQyxLQUN0QyxPQUFPLENBQUM7QUFBQSxVQUNaO0FBQUEsUUFDRixRQUFRO0FBQ04sZUFBSyxrQkFBa0I7QUFBQSxRQUN6QjtBQUFBLE1BQ0Y7QUFDQSxnQkFBVTtBQUNWLFVBQUk7QUFDRixjQUFNLG1CQUFtQixpQkFBaUIsU0FBUztBQUFBLE1BQ3JELFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUFBLElBRU8sb0JBQTZCO0FBQ2xDLGFBQU8sS0FBSyxtQkFBbUIsT0FBTyxXQUFXLGVBQWUscUJBQXFCO0FBQUEsSUFDdkY7QUFBQSxJQUVBLE1BQWEsb0JBQW1DO0FBQzlDLFlBQU0sS0FBSyxRQUFRLE9BQU87QUFDMUIsVUFBSSxDQUFDLEtBQUssV0FBVztBQUNuQixhQUFLLFlBQVk7QUFDakIsY0FBTSxLQUFLLFFBQVEsS0FBSyxFQUFFLEtBQUssa0NBQWtDLENBQUM7QUFBQSxNQUNwRTtBQUNBLFVBQUksQ0FBQyxLQUFLLFlBQVk7QUFDcEIsYUFBSyxhQUFhO0FBQ2xCLGFBQUssUUFBUSxRQUFRLE9BQU8sRUFBRSxNQUFNLE1BQU0sUUFBUSxNQUFNLFFBQVEsSUFBSSxDQUFDO0FBQUEsTUFDdkU7QUFBQSxJQUNGO0FBQUEsSUFFTyxVQUFtQjtBQUN4QixhQUFPLEtBQUssUUFBUSxRQUFRO0FBQUEsSUFDOUI7QUFBQSxJQUVPLGFBQXNCO0FBQzNCLFlBQU0sUUFBUSxLQUFLLFFBQVEsV0FBVztBQUN0QyxVQUFJLFNBQVMsT0FBTyxXQUFXLGVBQWUscUJBQXFCLFFBQVE7QUFDekUsWUFBSTtBQUNGLGlCQUFPLGdCQUFnQixPQUFPO0FBQUEsUUFDaEMsUUFBUTtBQUFBLFFBRVI7QUFBQSxNQUNGO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQTtBQUFBLElBR08sYUFBYSxNQUFjLFlBQVksTUFBZTtBQUMzRCxVQUFJLFdBQVc7QUFDYixhQUFLLFlBQVk7QUFBQSxNQUNuQjtBQUNBLFVBQUksS0FBSyxRQUFRLFFBQVEsRUFBRyxRQUFPO0FBQ25DLFVBQUksT0FBTyxXQUFXLGVBQWUsRUFBRSxxQkFBcUIsUUFBUyxRQUFPO0FBRTVFLFVBQUk7QUFDRixjQUFNLFFBQVEsT0FBTztBQUNyQixjQUFNLE9BQU87QUFDYixjQUFNLFFBQVEsSUFBSSx5QkFBeUIsSUFBSTtBQUMvQyxjQUFNLE9BQU87QUFDYixjQUFNLE9BQU87QUFDYixjQUFNLFFBQVE7QUFDZCxjQUFNLFNBQVM7QUFDZixZQUFJLEtBQUssZUFBZTtBQUN0QixnQkFBTSxRQUFRLEtBQUs7QUFBQSxRQUNyQjtBQUVBLG1CQUFXLE1BQU07QUFDZixjQUFJLENBQUMsS0FBSyxRQUFRLFFBQVEsR0FBRztBQUMzQixnQkFBSTtBQUNGLG9CQUFNLE1BQU0sS0FBSztBQUFBLFlBQ25CLFFBQVE7QUFBQSxZQUVSO0FBQUEsVUFDRjtBQUFBLFFBQ0YsR0FBRyxZQUFZLE1BQU0sRUFBRTtBQUN2QixlQUFPLEtBQUs7QUFBQSxNQUNkLFFBQVE7QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQSxJQUVRLFlBQXlEO0FBQy9ELFVBQUksS0FBSyxRQUFRLFFBQVEsRUFBRyxRQUFPO0FBQ25DLFlBQU0sTUFBTSxLQUFLLFFBQVE7QUFDekIsWUFBTSxNQUFNLEtBQUssUUFBUTtBQUN6QixVQUFJLENBQUMsT0FBTyxDQUFDLElBQUssUUFBTztBQUN6QixVQUFJLElBQUksVUFBVSxhQUFhO0FBQzdCLGFBQUssSUFBSSxPQUFPO0FBQUEsTUFDbEI7QUFDQSxhQUFPLEVBQUUsS0FBSyxJQUFJO0FBQUEsSUFDcEI7QUFBQTtBQUFBLElBR08sY0FBb0I7QUFDekIsWUFBTSxNQUFNLEtBQUssVUFBVTtBQUMzQixVQUFJLENBQUMsSUFBSztBQUNWLFlBQU0sRUFBRSxLQUFLLElBQUksSUFBSTtBQUNyQixZQUFNLE1BQU0sSUFBSTtBQUVoQixZQUFNLFFBQVE7QUFBQSxRQUNaLEVBQUUsTUFBTSxRQUFRLEdBQUcsR0FBRyxLQUFLLEtBQUs7QUFBQSxRQUNoQyxFQUFFLE1BQU0sUUFBUSxHQUFHLE1BQU0sS0FBSyxLQUFLO0FBQUEsTUFDckM7QUFDQSxpQkFBVyxLQUFLLE9BQU87QUFDckIsY0FBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLGNBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsWUFBSSxPQUFPO0FBQ1gsWUFBSSxVQUFVLGVBQWUsRUFBRSxNQUFNLE1BQU0sRUFBRSxDQUFDO0FBQzlDLGFBQUssS0FBSyxlQUFlLE1BQU8sTUFBTSxFQUFFLENBQUM7QUFDekMsYUFBSyxLQUFLLHdCQUF3QixNQUFNLE1BQU0sRUFBRSxJQUFJLEtBQUs7QUFDekQsYUFBSyxLQUFLLDZCQUE2QixNQUFPLE1BQU0sRUFBRSxJQUFJLEVBQUUsR0FBRztBQUMvRCxZQUFJLFFBQVEsSUFBSTtBQUNoQixhQUFLLFFBQVEsR0FBRztBQUNoQixZQUFJLE1BQU0sTUFBTSxFQUFFLENBQUM7QUFDbkIsWUFBSSxLQUFLLE1BQU0sRUFBRSxJQUFJLEVBQUUsTUFBTSxJQUFJO0FBQUEsTUFDbkM7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUdPLGlCQUF1QjtBQUM1QixZQUFNLE1BQU0sS0FBSyxVQUFVO0FBQzNCLFVBQUksQ0FBQyxJQUFLO0FBQ1YsWUFBTSxFQUFFLEtBQUssSUFBSSxJQUFJO0FBQ3JCLFlBQU0sTUFBTSxJQUFJO0FBR2hCLFlBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxZQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLFVBQUksT0FBTztBQUNYLFVBQUksVUFBVSxlQUFlLEtBQUssR0FBRztBQUNyQyxVQUFJLFVBQVUsNkJBQTZCLEtBQUssTUFBTSxLQUFLO0FBQzNELFdBQUssS0FBSyxlQUFlLE1BQU0sR0FBRztBQUNsQyxXQUFLLEtBQUssNkJBQTZCLE1BQU8sTUFBTSxLQUFLO0FBQ3pELFVBQUksUUFBUSxJQUFJO0FBQ2hCLFdBQUssUUFBUSxHQUFHO0FBQ2hCLFVBQUksTUFBTSxHQUFHO0FBQ2IsVUFBSSxLQUFLLE1BQU0sS0FBSztBQUdwQixZQUFNLE9BQU8sSUFBSSxpQkFBaUI7QUFDbEMsWUFBTSxRQUFRLElBQUksV0FBVztBQUM3QixXQUFLLE9BQU87QUFDWixXQUFLLFVBQVUsZUFBZSxLQUFLLE1BQU0sSUFBSTtBQUM3QyxXQUFLLFVBQVUsNkJBQTZCLEtBQUssTUFBTSxJQUFJO0FBQzNELFlBQU0sS0FBSyxlQUFlLE1BQU0sTUFBTSxJQUFJO0FBQzFDLFlBQU0sS0FBSyw2QkFBNkIsTUFBTyxNQUFNLEdBQUc7QUFDeEQsV0FBSyxRQUFRLEtBQUs7QUFDbEIsWUFBTSxRQUFRLEdBQUc7QUFDakIsV0FBSyxNQUFNLE1BQU0sSUFBSTtBQUNyQixXQUFLLEtBQUssTUFBTSxJQUFJO0FBQUEsSUFDdEI7QUFBQTtBQUFBLElBR08saUJBQWlCLFlBQVksT0FBYTtBQUMvQyxZQUFNLE1BQU0sS0FBSyxVQUFVO0FBQzNCLFVBQUksQ0FBQyxJQUFLO0FBQ1YsWUFBTSxFQUFFLEtBQUssSUFBSSxJQUFJO0FBQ3JCLFlBQU0sTUFBTSxJQUFJO0FBR2hCLFlBQU0sU0FBUztBQUFBLFFBQ2IsRUFBRSxPQUFPLEdBQUcsS0FBSyxLQUFLO0FBQUEsUUFDdEIsRUFBRSxPQUFPLE1BQU0sS0FBSyxLQUFLO0FBQUEsTUFDM0I7QUFDQSxZQUFNLFFBQVEsQ0FBQyxRQUFRLFFBQVEsR0FBSztBQUVwQyxpQkFBVyxTQUFTLFFBQVE7QUFDMUIsaUJBQVMsSUFBSSxHQUFHLElBQUksTUFBTSxRQUFRLEtBQUs7QUFDckMsZ0JBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxnQkFBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGdCQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGNBQUksT0FBTztBQUNYLGNBQUksVUFBVSxlQUFlLE1BQU0sQ0FBQyxJQUFJLE9BQU8sTUFBTSxNQUFNLEtBQUs7QUFDaEUsY0FBSSxVQUFVLHdCQUF3QixNQUFNLENBQUMsR0FBRyxNQUFNLE1BQU0sUUFBUSxJQUFJO0FBRXhFLGlCQUFPLE9BQU87QUFDZCxpQkFBTyxVQUFVLGVBQWUsTUFBTSxNQUFNLE1BQU0sS0FBSztBQUV2RCxnQkFBTSxNQUFNLE1BQU0sSUFBSSxPQUFPO0FBQzdCLGVBQUssS0FBSyxlQUFlLE1BQU8sTUFBTSxNQUFNLEtBQUs7QUFDakQsZUFBSyxLQUFLLHdCQUF3QixLQUFLLE1BQU0sTUFBTSxRQUFRLEtBQUs7QUFDaEUsZUFBSyxLQUFLLGVBQWUsTUFBTSxNQUFNLE1BQU0sTUFBTSxRQUFRLE1BQU0sTUFBTSxJQUFJO0FBQ3pFLGVBQUssS0FBSyw2QkFBNkIsTUFBTyxNQUFNLE1BQU0sUUFBUSxNQUFNLEdBQUc7QUFFM0UsY0FBSSxRQUFRLE1BQU07QUFDbEIsaUJBQU8sUUFBUSxJQUFJO0FBQ25CLGVBQUssUUFBUSxHQUFHO0FBQ2hCLGNBQUksTUFBTSxNQUFNLE1BQU0sS0FBSztBQUMzQixjQUFJLEtBQUssTUFBTSxNQUFNLFFBQVEsTUFBTSxNQUFNLElBQUk7QUFBQSxRQUMvQztBQUFBLE1BQ0Y7QUFHQSxVQUFJLFdBQVc7QUFDYixjQUFNLGVBQWUsQ0FBQyxRQUFRLFFBQVEsT0FBTztBQUM3QyxxQkFBYSxRQUFRLENBQUMsTUFBTSxRQUFRO0FBQ2xDLGdCQUFNLElBQUksTUFBTSxPQUFPLE1BQU07QUFDN0IsZ0JBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxnQkFBTSxJQUFJLElBQUksV0FBVztBQUN6QixjQUFJLE9BQU87QUFDWCxjQUFJLFVBQVUsZUFBZSxNQUFNLENBQUM7QUFDcEMsWUFBRSxLQUFLLGVBQWUsTUFBTyxDQUFDO0FBQzlCLFlBQUUsS0FBSyx3QkFBd0IsTUFBTSxJQUFJLEtBQUs7QUFDOUMsWUFBRSxLQUFLLDZCQUE2QixNQUFPLElBQUksSUFBSTtBQUNuRCxjQUFJLFFBQVEsQ0FBQztBQUNiLFlBQUUsUUFBUSxHQUFHO0FBQ2IsY0FBSSxNQUFNLENBQUM7QUFDWCxjQUFJLEtBQUssSUFBSSxJQUFJO0FBQUEsUUFDbkIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUdPLGtCQUF3QjtBQUM3QixZQUFNLE1BQU0sS0FBSyxVQUFVO0FBQzNCLFVBQUksQ0FBQyxJQUFLO0FBQ1YsWUFBTSxFQUFFLEtBQUssSUFBSSxJQUFJO0FBQ3JCLFlBQU0sTUFBTSxJQUFJO0FBR2hCLFlBQU0sYUFBYSxLQUFLLE1BQU0sSUFBSSxhQUFhLElBQUk7QUFDbkQsWUFBTSxTQUFTLElBQUksYUFBYSxHQUFHLFlBQVksSUFBSSxVQUFVO0FBQzdELFlBQU0sT0FBTyxPQUFPLGVBQWUsQ0FBQztBQUNwQyxlQUFTLElBQUksR0FBRyxJQUFJLFlBQVksS0FBSztBQUNuQyxhQUFLLENBQUMsS0FBSyxLQUFLLE9BQU8sSUFBSSxJQUFJLE1BQU0sSUFBSSxJQUFJO0FBQUEsTUFDL0M7QUFDQSxZQUFNLFFBQVEsSUFBSSxtQkFBbUI7QUFDckMsWUFBTSxTQUFTO0FBQ2YsWUFBTSxLQUFLLElBQUksbUJBQW1CO0FBQ2xDLFNBQUcsT0FBTztBQUNWLFNBQUcsVUFBVSxlQUFlLE1BQU0sR0FBRztBQUNyQyxZQUFNLFFBQVEsSUFBSSxXQUFXO0FBQzdCLFlBQU0sS0FBSyxlQUFlLE1BQU0sR0FBRztBQUNuQyxZQUFNLEtBQUssNkJBQTZCLE1BQU8sTUFBTSxJQUFJO0FBQ3pELFlBQU0sUUFBUSxFQUFFO0FBQ2hCLFNBQUcsUUFBUSxLQUFLO0FBQ2hCLFlBQU0sUUFBUSxHQUFHO0FBQ2pCLFlBQU0sTUFBTSxHQUFHO0FBR2YsT0FBQyxNQUFNLElBQUksRUFBRSxRQUFRLENBQUMsV0FBVztBQUMvQixjQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsY0FBTSxJQUFJLElBQUksV0FBVztBQUN6QixZQUFJLE9BQU87QUFDWCxZQUFJLFVBQVUsZUFBZSxTQUFTLE1BQU0sTUFBTTtBQUNsRCxVQUFFLEtBQUssZUFBZSxNQUFPLE1BQU0sTUFBTTtBQUN6QyxVQUFFLEtBQUssd0JBQXdCLE1BQU0sTUFBTSxTQUFTLElBQUk7QUFDeEQsVUFBRSxLQUFLLDZCQUE2QixNQUFPLE1BQU0sU0FBUyxHQUFHO0FBQzdELFlBQUksUUFBUSxDQUFDO0FBQ2IsVUFBRSxRQUFRLEdBQUc7QUFDYixZQUFJLE1BQU0sTUFBTSxNQUFNO0FBQ3RCLFlBQUksS0FBSyxNQUFNLFNBQVMsSUFBSTtBQUFBLE1BQzlCLENBQUM7QUFBQSxJQUNIO0FBQUE7QUFBQSxJQUdPLG9CQUEwQjtBQUMvQixZQUFNLE1BQU0sS0FBSyxVQUFVO0FBQzNCLFVBQUksQ0FBQyxJQUFLO0FBQ1YsWUFBTSxFQUFFLEtBQUssSUFBSSxJQUFJO0FBQ3JCLFlBQU0sTUFBTSxJQUFJO0FBQ2hCLFlBQU0sUUFBUSxDQUFDLFFBQVEsUUFBUSxRQUFRLE1BQU07QUFDN0MsWUFBTSxRQUFRLENBQUMsTUFBTSxNQUFNO0FBQ3pCLGNBQU0sSUFBSSxNQUFNLElBQUk7QUFDcEIsY0FBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLGNBQU0sSUFBSSxJQUFJLFdBQVc7QUFDekIsWUFBSSxPQUFPO0FBQ1gsWUFBSSxVQUFVLGVBQWUsTUFBTSxDQUFDO0FBQ3BDLFVBQUUsS0FBSyxlQUFlLE1BQU8sQ0FBQztBQUM5QixVQUFFLEtBQUssd0JBQXdCLEtBQUssSUFBSSxJQUFJO0FBQzVDLFVBQUUsS0FBSyw2QkFBNkIsTUFBTyxJQUFJLElBQUk7QUFDbkQsWUFBSSxRQUFRLENBQUM7QUFDYixVQUFFLFFBQVEsR0FBRztBQUNiLFlBQUksTUFBTSxDQUFDO0FBQ1gsWUFBSSxLQUFLLElBQUksR0FBRztBQUFBLE1BQ2xCLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRjs7O0FMNVJBLE1BQU0sa0JBQXFDO0FBQUEsSUFDekMsV0FBVztBQUFBLElBQ1gsWUFBWTtBQUFBLElBQ1osaUJBQWlCO0FBQUEsRUFDbkI7QUFFQSxNQUFNLHFCQUFxQjtBQUMzQixNQUFNLDJCQUEyQjtBQWdDMUIsTUFBTSxrQkFBTixjQUE4QixlQUFBQyxRQUFPLE1BQU07QUFBQSxJQUN4QztBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0EsVUFBNkIsRUFBRSxHQUFHLGdCQUFnQjtBQUFBLElBQ2xELHNCQUEyQztBQUFBO0FBQUEsSUFHM0M7QUFBQSxJQUNBO0FBQUEsSUFDQSxnQkFBMEMsQ0FBQztBQUFBLElBQzNDLGNBQThCLENBQUM7QUFBQTtBQUFBLElBRy9CO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBLGFBQTBCLENBQUM7QUFBQSxJQUMzQixXQUE4QixDQUFDO0FBQUEsSUFDL0IsYUFBYTtBQUFBLElBQ2IsZUFBZTtBQUFBO0FBQUEsSUFHZjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFFQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0EsYUFBK0IsQ0FBQztBQUFBLElBQ2hDLGVBQStCLFlBQVksQ0FBQztBQUFBLElBQzVDLGNBQWdDLENBQUM7QUFBQSxJQUNqQyxZQUFZO0FBQUEsSUFDWixhQUFhO0FBQUEsSUFDYixlQUFlO0FBQUEsSUFDZixXQUFXO0FBQUEsSUFDWCxtQkFBbUI7QUFBQSxJQUNuQixZQUFZO0FBQUEsSUFDWixnQkFBZ0I7QUFBQSxJQUNoQixpQkFBaUI7QUFBQSxJQUNqQixXQUFXO0FBQUEsSUFDWCxxQkFBZ0MsQ0FBQztBQUFBO0FBQUEsSUFHakMsaUJBQWlCO0FBQUE7QUFBQSxJQUdqQixnQkFBOEQ7QUFBQSxJQUUvRCxZQUE2QjtBQUFBLE1BQ2xDLFFBQVE7QUFBQSxNQUNSLE1BQU07QUFBQSxNQUNOLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLFFBQVE7QUFBQSxNQUNSLFlBQVk7QUFBQSxNQUNaLGNBQWM7QUFBQSxNQUNkLGFBQWE7QUFBQSxNQUNiLGFBQWE7QUFBQSxNQUNiLGNBQWM7QUFBQSxNQUNkLGFBQWE7QUFBQSxNQUNiLGdCQUFnQjtBQUFBLE1BQ2hCLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGFBQWEsQ0FBQyxJQUFJLElBQUksRUFBRTtBQUFBLE1BQ3hCLE9BQU87QUFBQSxNQUNQLE9BQU87QUFBQSxNQUNQLFFBQVEsRUFBRSxHQUFHLFlBQVksR0FBRyxRQUFRLGdCQUFnQixLQUFLO0FBQUEsSUFDM0Q7QUFBQTtBQUFBLElBR087QUFBQSxJQUNBO0FBQUEsSUFTUCxjQUFjO0FBQ1osWUFBTSxFQUFFLEtBQUssa0JBQWtCLENBQUM7QUFBQSxJQUNsQztBQUFBLElBRU8sVUFBZ0I7QUFDckIsV0FBSyxLQUFLLE1BQU0sZUFBZSxvQ0FBb0M7QUFDbkUsV0FBSyxLQUFLLE1BQU0sY0FBYywrQkFBK0I7QUFDN0QsV0FBSyxLQUFLLE1BQU0sZUFBZSxnQ0FBZ0M7QUFDL0QsV0FBSyxLQUFLLE1BQU0saUJBQWlCLGtDQUFrQztBQUNuRSxXQUFLLEtBQUssTUFBTSx1QkFBdUIsd0NBQXdDO0FBQy9FLFdBQUssS0FBSyxNQUFNLGFBQWEsOEJBQThCO0FBQzNELFdBQUssS0FBSyxNQUFNLG9CQUFvQixxQ0FBcUM7QUFBQSxJQUMzRTtBQUFBLElBRU8sU0FBZTtBQUVwQixXQUFLLGFBQWEsQ0FBQztBQUNuQixXQUFLLFdBQVcsQ0FBQztBQUNqQixXQUFLLGNBQWMsQ0FBQztBQUNwQixXQUFLLGdCQUFnQixDQUFDO0FBQ3RCLFdBQUssV0FBVztBQUNoQixXQUFLLFlBQVk7QUFDakIsV0FBSyxpQkFBaUI7QUFFdEIsVUFBSSxDQUFDLEtBQUssT0FBTztBQUNmLGFBQUssUUFBUSxJQUFJLGdCQUFnQjtBQUFBLE1BQ25DO0FBQ0EsV0FBSyxTQUFTLElBQUksY0FBYztBQUNoQyxXQUFLLFVBQVUsUUFBUSxLQUFLLE1BQU0sUUFBUTtBQUUxQyxXQUFLLHVCQUF1QjtBQUM1QixXQUFLLFdBQVc7QUFDaEIsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxXQUFXO0FBR2hCLFdBQUssWUFBWSxLQUFLLE1BQU0sT0FBTyxLQUFLLE1BQU0sTUFBTTtBQUNwRCxXQUFLLGdCQUFnQixDQUFDLFNBQThCO0FBQ2xELGFBQUssWUFBWSxLQUFLLE9BQU8sS0FBSyxNQUFNO0FBQUEsTUFDMUM7QUFDQSxXQUFLLE1BQU0sR0FBRyxVQUFVLEtBQUssYUFBYTtBQUUxQyxXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsWUFBSSxLQUFLLGVBQWU7QUFDdEIsZUFBSyxNQUFNLElBQUksVUFBVSxLQUFLLGFBQWE7QUFDM0MsZUFBSyxnQkFBZ0I7QUFBQSxRQUN2QjtBQUNBLFlBQUksS0FBSyxxQkFBcUI7QUFDNUIsZUFBSyxvQkFBb0I7QUFDekIsZUFBSyxzQkFBc0I7QUFBQSxRQUM3QjtBQUFBLE1BQ0YsQ0FBQztBQUdELFdBQUssS0FBSyxlQUFlO0FBQUEsSUFDM0I7QUFBQSxJQUVBLE1BQWMsaUJBQWdDO0FBQzVDLFVBQUk7QUFDRixjQUFNLFFBQVEsTUFBTSxVQUE2QixzQkFBc0IsZUFBZTtBQUN0RixhQUFLLFVBQVU7QUFBQSxVQUNiLFdBQVcsT0FBTyxTQUFTLE9BQU8sU0FBUyxJQUFJLEtBQUssSUFBSSxHQUFHLE1BQU0sU0FBUyxJQUFJO0FBQUEsVUFDOUUsWUFBWSxPQUFPLFNBQVMsT0FBTyxVQUFVLElBQUksS0FBSyxJQUFJLEdBQUcsTUFBTSxVQUFVLElBQUk7QUFBQSxVQUNqRixpQkFBaUIsT0FBTyxTQUFTLE9BQU8sZUFBZSxJQUFJLEtBQUssSUFBSSxHQUFHLE1BQU0sZUFBZSxJQUFJO0FBQUEsUUFDbEc7QUFBQSxNQUNGLFFBQVE7QUFDTixhQUFLLFVBQVUsRUFBRSxHQUFHLGdCQUFnQjtBQUFBLE1BQ3RDO0FBRUEsV0FBSyxzQkFBc0I7QUFBQSxRQUN6QixPQUFPO0FBQUEsVUFDTCxvQkFBb0I7QUFBQSxZQUNsQixXQUFXLEtBQUssSUFBSSxLQUFLLFFBQVEsV0FBVyxLQUFLLFVBQVUsS0FBSztBQUFBLFlBQ2hFLFlBQVksS0FBSyxJQUFJLEtBQUssUUFBUSxZQUFZLEtBQUssVUFBVSxVQUFVO0FBQUEsWUFDdkUsaUJBQWlCLEtBQUssUUFBUTtBQUFBLFVBQ2hDO0FBQUEsUUFDRjtBQUFBLFFBQ0EsRUFBRSxZQUFZLEtBQU07QUFBQSxNQUN0QjtBQUVBLFdBQUssVUFBVSxLQUFLLE9BQU87QUFBQSxJQUM3QjtBQUFBLElBRVEseUJBQStCO0FBQ3JDLFVBQUksQ0FBQyxLQUFLLFNBQVMsT0FBTyxZQUFZLEdBQUc7QUFDdkMsY0FBTSxJQUFJLEtBQUssU0FBUyxhQUFhLGNBQWMsSUFBSSxFQUFFO0FBQ3pELFlBQUksR0FBRztBQUNMLGdCQUFNLE1BQU0sRUFBRSxXQUFXO0FBQ3pCLGdCQUFNLE9BQU8sSUFBSSxxQkFBcUIsSUFBSSxJQUFJLEdBQUcsSUFBSSxJQUFJLEVBQUU7QUFDM0QsZUFBSyxhQUFhLEdBQUcsMkJBQTJCO0FBQ2hELGVBQUssYUFBYSxLQUFLLDBCQUEwQjtBQUNqRCxlQUFLLGFBQWEsR0FBRyx3QkFBd0I7QUFDN0MsY0FBSSxZQUFZO0FBQ2hCLGNBQUksU0FBUyxHQUFHLEdBQUcsSUFBSSxFQUFFO0FBQ3pCLFlBQUUsUUFBUTtBQUFBLFFBQ1o7QUFBQSxNQUNGO0FBRUEsVUFBSSxDQUFDLEtBQUssU0FBUyxPQUFPLFdBQVcsR0FBRztBQUN0QyxjQUFNLElBQUksS0FBSyxTQUFTLGFBQWEsYUFBYSxJQUFJLEVBQUU7QUFDeEQsWUFBSSxHQUFHO0FBQ0wsZ0JBQU0sTUFBTSxFQUFFLFdBQVc7QUFDekIsY0FBSSxVQUFVLElBQUksRUFBRTtBQUNwQixjQUFJLFlBQVk7QUFDaEIsY0FBSSxVQUFVO0FBQ2QsbUJBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGtCQUFNLElBQUksSUFBSSxNQUFNLElBQUksS0FBSztBQUM3QixrQkFBTSxJQUFLLElBQUksS0FBSyxLQUFNO0FBQzFCLGdCQUFJLE1BQU0sRUFBRyxLQUFJLE9BQU8sS0FBSyxJQUFJLENBQUMsSUFBSSxHQUFHLEtBQUssSUFBSSxDQUFDLElBQUksQ0FBQztBQUFBLGdCQUNuRCxLQUFJLE9BQU8sS0FBSyxJQUFJLENBQUMsSUFBSSxHQUFHLEtBQUssSUFBSSxDQUFDLElBQUksQ0FBQztBQUFBLFVBQ2xEO0FBQ0EsY0FBSSxVQUFVO0FBQ2QsY0FBSSxLQUFLO0FBQ1QsWUFBRSxRQUFRO0FBQUEsUUFDWjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxhQUFtQjtBQUV6QixZQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sVUFBVSxHQUFHLFVBQVUsR0FBRyxhQUFhO0FBQ2pFLFNBQUcsZUFBZSxTQUFTLE9BQU87QUFDbEMsU0FBRyxTQUFTLENBQUM7QUFHYixZQUFNLGVBQWUsS0FBSyxJQUFJLFNBQVM7QUFDdkMsbUJBQWEsU0FBUyxDQUFDO0FBQ3ZCLFdBQUssT0FBTyxpQkFBaUIsWUFBWTtBQUd6QyxXQUFLLGlCQUFpQixLQUFLLElBQUksU0FBUztBQUN4QyxXQUFLLGVBQWUsU0FBUyxDQUFDO0FBQzlCLFdBQUssT0FBTyxpQkFBaUIsS0FBSyxnQkFBZ0IsTUFBTSxDQUFDO0FBR3pELFlBQU0sVUFBVSxLQUFLLElBQUksU0FBUztBQUNsQyxjQUFRLFNBQVMsQ0FBQztBQUNsQixjQUFRLFVBQVUsU0FBVSxJQUFJO0FBQ2hDLGNBQVEsZ0JBQWdCLEtBQUssS0FBSyxLQUFLLElBQUksQ0FBQztBQUM1QyxjQUFRLFVBQVUsVUFBVSxDQUFDO0FBQzdCLGNBQVEsZ0JBQWdCLEtBQUssS0FBSyxLQUFLLElBQUksQ0FBQztBQUM1QyxjQUFRLFVBQVUsR0FBRyxTQUFVLENBQUM7QUFDaEMsY0FBUSxrQkFBa0IsS0FBSyxLQUFLLEtBQUssSUFBSSxDQUFDO0FBRTlDLGNBQVEsVUFBVSxLQUFLLFNBQVUsSUFBSTtBQUNyQyxlQUFTLElBQUksS0FBSyxJQUFJLEtBQUssS0FBSyxJQUFJO0FBQ2xDLGdCQUFRLFlBQVksR0FBRyxLQUFLLEdBQUcsR0FBRztBQUFBLE1BQ3BDO0FBRUEsY0FBUSxVQUFVLFVBQVUsR0FBRztBQUMvQixjQUFRLFNBQVMsS0FBSyxLQUFLLEtBQUssQ0FBQztBQUdqQyxZQUFNLFVBQVUsS0FBSyxJQUFJLE1BQU0sS0FBSyxLQUFLLGtCQUFrQjtBQUMzRCxjQUFRLFNBQVMsSUFBSTtBQUNyQixjQUFRLFNBQVMsRUFBRTtBQUduQixZQUFNLGFBQWEsS0FBSyxJQUFJLEtBQUssS0FBSyxLQUFLLG9CQUFvQjtBQUFBLFFBQzdELFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUM7QUFDRCxpQkFBVyxVQUFVLEdBQUc7QUFDeEIsaUJBQVcsU0FBUyxFQUFFO0FBR3RCLFdBQUssd0JBQXdCO0FBRzdCLFlBQU0saUJBQThFO0FBQUEsUUFDbEYsRUFBRSxHQUFHLElBQUksR0FBRyxLQUFLLE9BQU8sTUFBTSxLQUFLLElBQUk7QUFBQSxRQUN2QyxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssT0FBTyxNQUFNLEtBQUssSUFBSTtBQUFBLFFBQ3hDLEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSyxPQUFPLE1BQU0sS0FBSyxJQUFJO0FBQUEsUUFDeEMsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLLE9BQU8sTUFBTSxLQUFLLElBQUk7QUFBQSxRQUN6QyxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssT0FBTyxNQUFNLEtBQUssSUFBSTtBQUFBLFFBQ3hDLEVBQUUsR0FBRyxLQUFLLEdBQUcsS0FBSyxPQUFPLE1BQU0sS0FBSyxJQUFJO0FBQUEsUUFDeEMsRUFBRSxHQUFHLE1BQU0sR0FBRyxLQUFLLE9BQU8sTUFBTSxLQUFLLElBQUk7QUFBQSxRQUN6QyxFQUFFLEdBQUcsTUFBTSxHQUFHLEtBQUssT0FBTyxNQUFNLEtBQUssSUFBSTtBQUFBLFFBQ3pDLEVBQUUsR0FBRyxNQUFNLEdBQUcsS0FBSyxPQUFPLE1BQU0sS0FBSyxJQUFJO0FBQUEsTUFDM0M7QUFDQSxpQkFBVyxNQUFNLGdCQUFnQjtBQUMvQixjQUFNLFNBQVMsS0FBSyxJQUFJLFFBQVEsR0FBRyxJQUFJLEdBQUcsR0FBRyxJQUFJLEdBQUcsTUFBTSxHQUFHLE9BQU8sTUFBTSxHQUFHLE9BQU8sU0FBVSxJQUFJO0FBQ2xHLGVBQU8sU0FBUyxFQUFFO0FBQ2xCLGNBQU0sT0FBTyxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsR0FBRyxHQUFHLFdBQVc7QUFDbkQsYUFBSyxTQUFTLEdBQUcsS0FBSztBQUN0QixhQUFLLFlBQVksR0FBRyxHQUFHO0FBQ3ZCLGFBQUssU0FBUyxFQUFFO0FBQUEsTUFDbEI7QUFBQSxJQUNGO0FBQUEsSUFFUSwwQkFBZ0M7QUFDdEMsWUFBTSxLQUFLLGFBQWE7QUFDeEIsWUFBTSxLQUFLLFNBQVM7QUFFcEIsWUFBTSxNQUFNLEtBQUssSUFBSSxTQUFTO0FBQzlCLFVBQUksU0FBUyxFQUFFO0FBQ2YsVUFBSSxVQUFVLFNBQVUsSUFBSTtBQUM1QixVQUFJLGdCQUFnQixLQUFLLElBQUksS0FBSyxJQUFJLElBQUksSUFBSSxFQUFFO0FBQ2hELFVBQUksVUFBVSxTQUFVLENBQUM7QUFDekIsVUFBSSxnQkFBZ0IsS0FBSyxJQUFJLEtBQUssSUFBSSxJQUFJLElBQUksRUFBRTtBQUNoRCxVQUFJLFVBQVUsR0FBRyxVQUFVLENBQUM7QUFDNUIsVUFBSSxrQkFBa0IsS0FBSyxJQUFJLEtBQUssSUFBSSxJQUFJLElBQUksRUFBRTtBQUdsRCxXQUFLLGdCQUFnQixDQUFDO0FBQ3RCLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sT0FBTyxLQUFLLElBQUksT0FBTyxLQUFLLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxLQUFLLE9BQVE7QUFDckUsYUFBSyxlQUFlLEtBQUssUUFBUTtBQUNqQyxhQUFLLFNBQVMsRUFBRTtBQUNoQixhQUFLLGNBQWMsS0FBSyxJQUFJO0FBQUEsTUFDOUI7QUFHQSxXQUFLLGdCQUFnQixLQUFLLElBQUksVUFBVSxJQUFJLEtBQUssQ0FBQztBQUNsRCxXQUFLLGNBQWMsU0FBUyxFQUFFO0FBQzlCLFlBQU0sTUFBTSxLQUFLLElBQUksVUFBVSxHQUFHLEtBQUssR0FBRyxJQUFJLFFBQVE7QUFDdEQsVUFBSSxlQUFlLEtBQUssT0FBUTtBQUNoQyxZQUFNLE9BQU8sS0FBSyxJQUFJLE9BQU8sR0FBRyxLQUFLLEdBQUcsUUFBUTtBQUNoRCxXQUFLLGVBQWUsR0FBRyxRQUFRO0FBQy9CLFlBQU0sUUFBUSxLQUFLLElBQUksT0FBTyxHQUFHLEdBQUcsR0FBRyxRQUFRO0FBQy9DLFdBQUssY0FBYyxJQUFJLENBQUMsS0FBSyxNQUFNLEtBQUssQ0FBQztBQUFBLElBQzNDO0FBQUEsSUFFUSxxQkFBMkI7QUFHakMsV0FBSyxPQUFPLEtBQUssSUFBSSxNQUFNLE1BQU0sUUFBUSxlQUFlO0FBQ3hELFdBQUssS0FBSyxTQUFTLElBQUk7QUFDdkIsV0FBSyxLQUFLLFNBQVMsRUFBRTtBQUNyQixXQUFLLEtBQUssV0FBVyxLQUFLO0FBRTFCLFdBQUssT0FBTyxLQUFLLElBQUksTUFBTSxNQUFNLFFBQVEsYUFBYTtBQUN0RCxXQUFLLEtBQUssU0FBUyxJQUFJO0FBQ3ZCLFdBQUssS0FBSyxTQUFTLEVBQUU7QUFDckIsV0FBSyxLQUFLLFdBQVcsSUFBSTtBQUV6QixXQUFLLGFBQWEsS0FBSyxJQUFJLE1BQU0sTUFBTSxRQUFRLFlBQVk7QUFDM0QsV0FBSyxXQUFXLFNBQVMsSUFBSTtBQUM3QixXQUFLLFdBQVcsU0FBUyxFQUFFO0FBRzNCLFlBQU0sWUFBWSxLQUFLLE9BQU8sd0JBQXdCLENBQUM7QUFDdkQsV0FBSyxVQUFVLEtBQUssSUFBSSxNQUFNLFVBQVUsR0FBRyxVQUFVLEdBQUcscUJBQXFCO0FBQzdFLFdBQUssUUFBUSxTQUFTLElBQUk7QUFDMUIsV0FBSyxRQUFRLFlBQVksVUFBVSxLQUFLO0FBQ3hDLFdBQUssUUFBUSxTQUFTLEVBQUU7QUFBQSxJQUMxQjtBQUFBLElBRVEsbUJBQXlCO0FBQy9CLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sS0FBSyxVQUFVLENBQUM7QUFFdEIsY0FBTSxZQUFZLEtBQUssSUFBSSxVQUFVLFFBQVEsRUFBRTtBQUMvQyxrQkFBVSxTQUFTLEVBQUU7QUFFckIsY0FBTSxVQUFVLEtBQUssSUFBSSxTQUFTO0FBR2xDLGNBQU0sY0FBYyxLQUFLLElBQUksVUFBVSxNQUFNLENBQUM7QUFDOUMsY0FBTSxZQUFZLEtBQUssSUFBSSxPQUFPLEdBQUcsR0FBRyxJQUFJLE9BQVE7QUFDcEQsa0JBQVUsZUFBZSxLQUFLLFFBQVE7QUFDdEMsY0FBTSxXQUFXLEtBQUssSUFBSSxVQUFVLEdBQUcsS0FBSyxHQUFHLElBQUksUUFBUTtBQUMzRCxpQkFBUyxlQUFlLEtBQUssT0FBUTtBQUNyQyxjQUFNLFlBQVksS0FBSyxJQUFJLE9BQU8sR0FBRyxLQUFLLEdBQUcsUUFBUTtBQUNyRCxrQkFBVSxlQUFlLEdBQUcsUUFBUTtBQUNwQyxvQkFBWSxJQUFJLENBQUMsVUFBVSxXQUFXLFNBQVMsQ0FBQztBQUNoRCxvQkFBWSxZQUFZLEtBQUs7QUFHN0IsY0FBTSxPQUFPLEtBQUssSUFBSSxPQUFPLEtBQUssR0FBRyxHQUFHLE9BQVE7QUFDaEQsYUFBSyxlQUFlLEdBQUcsUUFBUTtBQUcvQixjQUFNLGVBQWUsS0FBSyxJQUFJLEtBQUssS0FBSyxHQUFHLEdBQUcsSUFBSSxDQUFDLElBQUk7QUFBQSxVQUNyRCxZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixPQUFPO0FBQUEsVUFDUCxRQUFRO0FBQUEsVUFDUixpQkFBaUI7QUFBQSxRQUNuQixDQUFDO0FBQ0QscUJBQWEsVUFBVSxHQUFHO0FBRzFCLGNBQU0sWUFBWSxDQUFDLFdBQVcsV0FBVyxRQUFRO0FBQ2pELGNBQU0sV0FBVyxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsVUFBVSxDQUFDLEtBQUssV0FBVztBQUFBLFVBQzlELFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxVQUNYLE9BQU87QUFBQSxRQUNULENBQUM7QUFDRCxpQkFBUyxVQUFVLEdBQUc7QUFHdEIsY0FBTSxVQUFVLEtBQUssSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLEVBQUU7QUFDNUMsZ0JBQVEsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQzlDLGdCQUFRLEdBQUcsZUFBZSxNQUFNO0FBQzlCLGVBQUssYUFBYSxDQUFDO0FBQUEsUUFDckIsQ0FBQztBQUNELGdCQUFRLEdBQUcsZUFBZSxNQUFNO0FBQzlCLGNBQUksS0FBSyxVQUFVLFdBQVcsYUFBYSxLQUFLLFVBQVUsVUFBVSxlQUFlO0FBQ2pGLGlCQUFLLE9BQU8sSUFBSTtBQUFBLGNBQ2QsU0FBUztBQUFBLGNBQ1QsUUFBUTtBQUFBLGNBQ1IsUUFBUTtBQUFBLGNBQ1IsVUFBVTtBQUFBLGNBQ1YsTUFBTTtBQUFBLFlBQ1IsQ0FBQztBQUFBLFVBQ0g7QUFBQSxRQUNGLENBQUM7QUFDRCxnQkFBUSxHQUFHLGNBQWMsTUFBTTtBQUM3QixlQUFLLE9BQU8sSUFBSTtBQUFBLFlBQ2QsU0FBUztBQUFBLFlBQ1QsUUFBUTtBQUFBLFlBQ1IsUUFBUTtBQUFBLFlBQ1IsVUFBVTtBQUFBLFlBQ1YsTUFBTTtBQUFBLFVBQ1IsQ0FBQztBQUFBLFFBQ0gsQ0FBQztBQUVELGtCQUFVLElBQUksQ0FBQyxTQUFTLGFBQWEsTUFBTSxjQUFjLFVBQVUsT0FBTyxDQUFDO0FBRTNFLGNBQU0sU0FBdUI7QUFBQSxVQUMzQixPQUFPO0FBQUEsVUFDUDtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFFBQ0Y7QUFDQSxhQUFLLGNBQWMsUUFBUSxNQUFNO0FBQ2pDLGFBQUssWUFBWSxLQUFLLE1BQU07QUFBQSxNQUM5QjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGNBQWMsTUFBb0IsT0FBdUQ7QUFDL0YsWUFBTSxJQUFJLEtBQUs7QUFDZixRQUFFLE1BQU07QUFFUixZQUFNLElBQUk7QUFDVixZQUFNLElBQUk7QUFDVixZQUFNLElBQUksQ0FBQyxJQUFJO0FBQ2YsWUFBTSxJQUFJLENBQUMsSUFBSTtBQUdmLFFBQUUsVUFBVSxTQUFVLENBQUM7QUFDdkIsUUFBRSxnQkFBZ0IsSUFBSSxJQUFJLElBQUksR0FBRyxJQUFJLElBQUksSUFBSSxDQUFDO0FBQzlDLFFBQUUsZ0JBQWdCLElBQUksSUFBSSxJQUFJLElBQUksR0FBRyxJQUFJLElBQUksSUFBSSxDQUFDO0FBQ2xELFFBQUUsVUFBVSxLQUFLLFVBQVUsR0FBRztBQUM5QixRQUFFLGtCQUFrQixJQUFJLElBQUksSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLENBQUM7QUFDaEQsUUFBRSxrQkFBa0IsSUFBSSxJQUFJLElBQUksSUFBSSxHQUFHLElBQUksSUFBSSxJQUFJLENBQUM7QUFHcEQsUUFBRSxVQUFVLFNBQVUsSUFBSTtBQUMxQixRQUFFLGdCQUFnQixJQUFJLEdBQUcsSUFBSSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBR3hDLFlBQU0sWUFDSixVQUFVLFlBQ04sVUFDQSxVQUFVLGFBQ1IsV0FDQSxVQUFVLFNBQ1IsVUFDQTtBQUNWLFFBQUUsVUFBVSxXQUFXLENBQUM7QUFDeEIsUUFBRSxnQkFBZ0IsR0FBRyxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBR2hDLFlBQU0sVUFDSixVQUFVLFlBQ04sV0FDQSxVQUFVLGFBQ1IsV0FDQSxVQUFVLFNBQ1IsV0FDQTtBQUNWLFFBQUUsVUFBVSxTQUFTLENBQUM7QUFDdEIsUUFBRSxnQkFBZ0IsSUFBSSxHQUFHLElBQUksR0FBRyxJQUFJLElBQUksSUFBSSxJQUFJLEVBQUU7QUFHbEQsUUFBRSxVQUFVLEdBQUcsVUFBVSxhQUFhLFdBQVcsVUFBVSxHQUFHO0FBQzlELFFBQUUsa0JBQWtCLElBQUksR0FBRyxJQUFJLEdBQUcsSUFBSSxJQUFJLElBQUksSUFBSSxFQUFFO0FBR3BELFFBQUUsVUFBVSxVQUFVLGFBQWEsV0FBVyxTQUFVLENBQUM7QUFDekQsUUFBRSxXQUFXLEtBQUssR0FBRyxFQUFFO0FBQ3ZCLFFBQUUsVUFBVSxHQUFHLFVBQVUsQ0FBQztBQUMxQixRQUFFLGFBQWEsS0FBSyxHQUFHLEVBQUU7QUFHekIsVUFBSSxVQUFVLGFBQWEsVUFBVSxRQUFRO0FBQzNDLGFBQUssS0FBSyxhQUFhLE9BQVE7QUFBQSxNQUNqQyxXQUFXLFVBQVUsWUFBWTtBQUMvQixhQUFLLEtBQUssYUFBYSxRQUFRO0FBQUEsTUFDakMsT0FBTztBQUNMLGFBQUssS0FBSyxhQUFhLE9BQVE7QUFBQSxNQUNqQztBQUFBLElBQ0Y7QUFBQSxJQUVRLFdBQWlCO0FBQ3ZCLFdBQUssVUFBVSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFDdEMsV0FBSyxRQUFRLFNBQVMsR0FBRztBQUd6QixXQUFLLGFBQWEsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBQ3pDLFlBQU0sVUFBVSxLQUFLLElBQUksU0FBUztBQUNsQyxjQUFRLFVBQVUsU0FBVSxJQUFJO0FBQ2hDLGNBQVEsZ0JBQWdCLEdBQUcsR0FBRyxLQUFLLElBQUksRUFBRTtBQUN6QyxjQUFRLFVBQVUsR0FBRyxVQUFVLENBQUM7QUFDaEMsY0FBUSxrQkFBa0IsR0FBRyxHQUFHLEtBQUssSUFBSSxFQUFFO0FBRTNDLFdBQUssWUFBWSxLQUFLLElBQUksS0FBSyxJQUFJLEdBQUcsWUFBWTtBQUFBLFFBQ2hELFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUM7QUFDRCxXQUFLLFlBQVksS0FBSyxJQUFJLEtBQUssSUFBSSxJQUFJLGdCQUFnQjtBQUFBLFFBQ3JELFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUM7QUFDRCxXQUFLLFdBQVcsSUFBSSxDQUFDLFNBQVMsS0FBSyxXQUFXLEtBQUssU0FBUyxDQUFDO0FBRzdELFdBQUssV0FBVyxLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFDdkMsV0FBSyxPQUFPLEtBQUssSUFBSSxTQUFTO0FBQzlCLFdBQUssZUFBZSxLQUFLO0FBRXpCLFdBQUssVUFBVSxLQUFLLElBQUksS0FBSyxHQUFHLElBQUksd0JBQWlCO0FBQUEsUUFDbkQsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQztBQUNELFdBQUssUUFBUSxVQUFVLEdBQUc7QUFFMUIsV0FBSyxhQUFhLEtBQUssSUFBSSxLQUFLLEdBQUcsSUFBSSxxQ0FBcUM7QUFBQSxRQUMxRSxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDO0FBQ0QsV0FBSyxXQUFXLFVBQVUsR0FBRztBQUU3QixXQUFLLFlBQVksS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLEtBQUssRUFBRTtBQUM1QyxXQUFLLFVBQVUsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQ3JELFdBQUssVUFBVSxHQUFHLGVBQWUsTUFBTTtBQUNyQyxhQUFLLFNBQVM7QUFBQSxNQUNoQixDQUFDO0FBQ0QsV0FBSyxTQUFTLElBQUksQ0FBQyxLQUFLLE1BQU0sS0FBSyxTQUFTLEtBQUssWUFBWSxLQUFLLFNBQVMsQ0FBQztBQUc1RSxXQUFLLGNBQWMsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBQzFDLFdBQUssV0FBVyxLQUFLLElBQUksU0FBUztBQUNsQyxXQUFLLGFBQWEsS0FBSztBQUV2QixXQUFLLGFBQWEsS0FBSyxJQUFJLEtBQUssSUFBSSxJQUFJLGFBQWE7QUFBQSxRQUNuRCxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDO0FBQ0QsV0FBSyxXQUFXLFVBQVUsR0FBRztBQUU3QixXQUFLLGtCQUFrQixLQUFLLElBQUksS0FBSyxJQUFJLElBQUksd0JBQXFCO0FBQUEsUUFDaEUsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQztBQUNELFdBQUssZ0JBQWdCLFVBQVUsR0FBRztBQUNsQyxXQUFLLFlBQVksSUFBSSxDQUFDLEtBQUssVUFBVSxLQUFLLFlBQVksS0FBSyxlQUFlLENBQUM7QUFHM0UsV0FBSyxVQUFVLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQztBQUN0QyxZQUFNLFNBQVMsS0FBSyxJQUFJLFNBQVM7QUFDakMsYUFBTyxVQUFVLFNBQVUsSUFBSTtBQUMvQixhQUFPLGdCQUFnQixLQUFLLEtBQUssSUFBSSxJQUFJLEVBQUU7QUFDM0MsYUFBTyxVQUFVLEdBQUcsVUFBVSxDQUFDO0FBQy9CLGFBQU8sa0JBQWtCLEtBQUssS0FBSyxJQUFJLElBQUksRUFBRTtBQUM3QyxXQUFLLGVBQWUsS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLEtBQUssVUFBVSxRQUFRLGNBQU8sYUFBTTtBQUFBLFFBQzFFLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUM7QUFDRCxXQUFLLGFBQWEsVUFBVSxHQUFHO0FBQy9CLFlBQU0sVUFBVSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsSUFBSSxFQUFFO0FBQzFDLGNBQVEsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQzlDLGNBQVEsR0FBRyxlQUFlLE1BQU07QUFDOUIsY0FBTSxRQUFRLEtBQUssTUFBTSxXQUFXO0FBQ3BDLGFBQUssVUFBVSxRQUFRO0FBQ3ZCLGFBQUssYUFBYSxRQUFRLFFBQVEsY0FBTyxXQUFJO0FBQUEsTUFDL0MsQ0FBQztBQUNELFdBQUssUUFBUSxJQUFJLENBQUMsUUFBUSxLQUFLLGNBQWMsT0FBTyxDQUFDO0FBR3JELGlCQUFXLFNBQVMsQ0FBQyxLQUFLLFlBQVksS0FBSyxVQUFVLEtBQUssYUFBYSxLQUFLLE9BQU8sR0FBRztBQUNwRixjQUFNLFNBQVMsR0FBRztBQUNsQixjQUFNLFdBQVcsS0FBSztBQUFBLE1BQ3hCO0FBQUEsSUFDRjtBQUFBLElBRVEsY0FBYyxTQUF3QjtBQUM1QyxXQUFLLFdBQVcsV0FBVyxPQUFPO0FBQ2xDLFdBQUssU0FBUyxXQUFXLE9BQU87QUFDaEMsV0FBSyxZQUFZLFdBQVcsT0FBTztBQUNuQyxXQUFLLFFBQVEsV0FBVyxPQUFPO0FBQUEsSUFDakM7QUFBQSxJQUVRLGVBQWUsV0FBMEI7QUFDL0MsV0FBSyxLQUFLLE1BQU07QUFDaEIsWUFBTSxJQUFJO0FBQ1YsWUFBTSxJQUFJO0FBQ1YsV0FBSyxLQUFLLFVBQVUsWUFBWSxXQUFXLFNBQVUsSUFBSTtBQUN6RCxXQUFLLEtBQUssZ0JBQWdCLENBQUMsSUFBSSxHQUFHLENBQUMsSUFBSSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQ2xELFdBQUssS0FBSyxVQUFVLEdBQUcsWUFBWSxXQUFXLFVBQVUsQ0FBQztBQUN6RCxXQUFLLEtBQUssa0JBQWtCLENBQUMsSUFBSSxHQUFHLENBQUMsSUFBSSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsSUFDdEQ7QUFBQSxJQUVRLGFBQWEsV0FBMEI7QUFDN0MsV0FBSyxTQUFTLE1BQU07QUFDcEIsV0FBSyxTQUFTLFVBQVUsWUFBWSxXQUFXLFNBQVUsSUFBSTtBQUM3RCxXQUFLLFNBQVMsZ0JBQWdCLEdBQUcsR0FBRyxLQUFLLElBQUksRUFBRTtBQUMvQyxXQUFLLFNBQVMsVUFBVSxHQUFHLFlBQVksV0FBVyxVQUFVLENBQUM7QUFDN0QsV0FBSyxTQUFTLGtCQUFrQixHQUFHLEdBQUcsS0FBSyxJQUFJLEVBQUU7QUFBQSxJQUNuRDtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFdBQUssYUFBYSxLQUFLLElBQUksVUFBVSxVQUFVLEdBQUcsR0FBRztBQUNyRCxXQUFLLFdBQVcsU0FBUyxFQUFFO0FBRTNCLFlBQU0sU0FBUyxLQUFLLElBQUksU0FBUztBQUNqQyxhQUFPLFVBQVUsU0FBVSxJQUFJO0FBQy9CLGFBQU8sZ0JBQWdCLE1BQU0sS0FBSyxLQUFLLEtBQUssRUFBRTtBQUM5QyxhQUFPLFVBQVUsVUFBVSxDQUFDO0FBQzVCLGFBQU8sZ0JBQWdCLE1BQU0sS0FBSyxLQUFLLEtBQUssRUFBRTtBQUM5QyxhQUFPLFVBQVUsR0FBRyxTQUFVLENBQUM7QUFDL0IsYUFBTyxrQkFBa0IsTUFBTSxLQUFLLEtBQUssS0FBSyxFQUFFO0FBQ2hELGFBQU8sVUFBVSxHQUFHLFVBQVUsQ0FBQztBQUMvQixhQUFPLGtCQUFrQixNQUFNLEtBQUssS0FBSyxLQUFLLEVBQUU7QUFFaEQsWUFBTSxTQUFTLEtBQUssSUFBSSxLQUFLLEdBQUcsS0FBSyxvREFBK0M7QUFBQSxRQUNsRixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsTUFDVCxDQUFDO0FBQ0QsYUFBTyxVQUFVLEdBQUc7QUFFcEIsV0FBSyxpQkFBaUIsS0FBSyxJQUFJLFNBQVM7QUFFeEMsWUFBTSxZQUFxRDtBQUFBLFFBQ3pELFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxNQUNUO0FBQ0EsV0FBSyxtQkFBbUIsS0FBSyxJQUFJLEtBQUssR0FBRyxLQUFLLElBQUksU0FBUyxFQUFFLFVBQVUsR0FBRyxHQUFHO0FBQzdFLFdBQUssbUJBQW1CLEtBQUssSUFBSSxLQUFLLEdBQUcsS0FBSyxJQUFJO0FBQUEsUUFDaEQsR0FBRztBQUFBLFFBQ0gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUFFLFVBQVUsR0FBRyxHQUFHO0FBQ25CLFdBQUssbUJBQW1CLEtBQUssSUFBSSxLQUFLLEdBQUcsS0FBSyxJQUFJLFNBQVMsRUFBRSxVQUFVLEdBQUcsR0FBRztBQUU3RSxXQUFLLGdCQUFnQixLQUFLLElBQUksS0FBSyxHQUFHLElBQUksSUFBSTtBQUFBLFFBQzVDLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLFVBQVUsRUFBRSxPQUFPLElBQUk7QUFBQSxNQUN6QixDQUFDO0FBQ0QsV0FBSyxjQUFjLFVBQVUsR0FBRztBQUVoQyxZQUFNLGlCQUFpQixLQUFLLElBQUksS0FBSyxHQUFHLElBQUksMkNBQTJDO0FBQUEsUUFDckYsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLE1BQ1QsQ0FBQztBQUNELHFCQUFlLFVBQVUsR0FBRztBQUU1QixZQUFNLE1BQU0sS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLEtBQUssR0FBRztBQUN4QyxVQUFJLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQztBQUMxQyxVQUFJLEdBQUcsZUFBZSxNQUFNO0FBQzFCLFlBQUksS0FBSyxVQUFVLFVBQVUsZUFBZTtBQUMxQyxlQUFLLHNCQUFzQjtBQUFBLFFBQzdCO0FBQUEsTUFDRixDQUFDO0FBRUQsV0FBSyxXQUFXLElBQUk7QUFBQSxRQUNsQjtBQUFBLFFBQ0E7QUFBQSxRQUNBLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxRQUNMLEtBQUs7QUFBQSxRQUNMO0FBQUEsUUFDQTtBQUFBLE1BQ0YsQ0FBQztBQUNELFdBQUssV0FBVyxXQUFXLEtBQUs7QUFBQSxJQUNsQztBQUFBLElBRVEsYUFBbUI7QUFDekIsWUFBTSxLQUFLLEtBQUssTUFBTTtBQUN0QixVQUFJLENBQUMsR0FBSTtBQUVULFNBQUcsR0FBRyxlQUFlLE1BQU0sS0FBSyxhQUFhLENBQUMsQ0FBQztBQUMvQyxTQUFHLEdBQUcsZUFBZSxNQUFNLEtBQUssYUFBYSxDQUFDLENBQUM7QUFDL0MsU0FBRyxHQUFHLGlCQUFpQixNQUFNLEtBQUssYUFBYSxDQUFDLENBQUM7QUFDakQsU0FBRyxHQUFHLHNCQUFzQixNQUFNLEtBQUssYUFBYSxDQUFDLENBQUM7QUFDdEQsU0FBRyxHQUFHLHNCQUFzQixNQUFNLEtBQUssYUFBYSxDQUFDLENBQUM7QUFDdEQsU0FBRyxHQUFHLHdCQUF3QixNQUFNLEtBQUssYUFBYSxDQUFDLENBQUM7QUFFeEQsU0FBRyxHQUFHLGNBQWMsTUFBTTtBQUN4QixZQUFJLEtBQUssVUFBVSxXQUFXLGFBQWEsS0FBSyxVQUFVLFVBQVUsY0FBZTtBQUNuRixjQUFNLE1BQU0sS0FBSyxVQUFVLGtCQUFrQjtBQUM3QyxhQUFLLGFBQWEsS0FBSyxJQUFJLEdBQUcsTUFBTSxDQUFDLENBQUM7QUFBQSxNQUN4QyxDQUFDO0FBQ0QsU0FBRyxHQUFHLGdCQUFnQixNQUFNO0FBQzFCLFlBQUksS0FBSyxVQUFVLFdBQVcsYUFBYSxLQUFLLFVBQVUsVUFBVSxjQUFlO0FBQ25GLGNBQU0sTUFBTSxLQUFLLFVBQVUsa0JBQWtCO0FBQzdDLGFBQUssYUFBYSxLQUFLLElBQUksR0FBRyxNQUFNLENBQUMsQ0FBQztBQUFBLE1BQ3hDLENBQUM7QUFFRCxTQUFHLEdBQUcsYUFBYSxNQUFNO0FBQ3ZCLFlBQUksS0FBSyxVQUFVLFdBQVcsVUFBVyxNQUFLLFNBQVM7QUFBQSxNQUN6RCxDQUFDO0FBQ0QsU0FBRyxHQUFHLGFBQWEsTUFBTTtBQUN2QixjQUFNLFFBQVEsS0FBSyxNQUFNLFdBQVc7QUFDcEMsYUFBSyxVQUFVLFFBQVE7QUFDdkIsYUFBSyxhQUFhLFFBQVEsUUFBUSxjQUFPLFdBQUk7QUFBQSxNQUMvQyxDQUFDO0FBQ0QsU0FBRyxHQUFHLGlCQUFpQixNQUFNO0FBQzNCLFlBQUksS0FBSyxVQUFVLFVBQVUsZUFBZTtBQUMxQyxlQUFLLHNCQUFzQjtBQUFBLFFBQzdCLFdBQVcsS0FBSyxVQUFVLFdBQVcsV0FBVztBQUM5QyxlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLE1BQ0YsQ0FBQztBQUNELFNBQUcsR0FBRyxpQkFBaUIsTUFBTTtBQUMzQixZQUFJLEtBQUssVUFBVSxVQUFVLGVBQWU7QUFDMUMsZUFBSyxzQkFBc0I7QUFBQSxRQUM3QjtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLFlBQVksT0FBZSxPQUFxQjtBQUN0RCxZQUFNLE1BQU0sS0FBSyxRQUFRO0FBQ3pCLFVBQUksQ0FBQyxJQUFLO0FBR1YsWUFBTSxPQUFPLEtBQUssSUFBSSxRQUFRLFNBQVMsUUFBUSxPQUFPO0FBQ3RELFVBQUksUUFBUSxJQUFJO0FBQ2hCLFVBQUksU0FBUyxVQUFVLEdBQUcsVUFBVSxDQUFDO0FBR3JDLFlBQU0sT0FBTztBQUNiLFdBQUssV0FBVyxTQUFTLENBQUM7QUFDMUIsV0FBSyxXQUFXLFlBQVksSUFBSSxJQUFJO0FBRXBDLFdBQUssU0FBUyxTQUFTLENBQUM7QUFDeEIsV0FBSyxTQUFTLFlBQVksVUFBVSxHQUFHLE9BQU8sRUFBRTtBQUVoRCxXQUFLLFFBQVEsU0FBUyxDQUFDO0FBQ3ZCLFdBQUssUUFBUSxZQUFZLFVBQVUsSUFBSSxPQUFPLEVBQUU7QUFFaEQsV0FBSyxZQUFZLFNBQVMsQ0FBQztBQUMzQixXQUFLLFlBQVksWUFBWSxVQUFVLEtBQUssS0FBSyxLQUFLLElBQUk7QUFBQSxJQUM1RDtBQUFBO0FBQUEsSUFHTyxVQUFVLE9BQWlCLFNBQWU7QUFDL0MsV0FBSyxLQUFLLE1BQU0sa0JBQWtCO0FBRWxDLFdBQUssVUFBVSxTQUFTO0FBQ3hCLFdBQUssVUFBVSxPQUFPO0FBQ3RCLFdBQUssVUFBVSxRQUFRO0FBQ3ZCLFdBQUssVUFBVSxRQUFRO0FBQ3ZCLFdBQUssVUFBVSxTQUFTO0FBQ3hCLFdBQUssVUFBVSxhQUFhO0FBQzVCLFdBQUssVUFBVSxlQUFlO0FBQzlCLFdBQUssVUFBVSxjQUFjO0FBQzdCLFdBQUssVUFBVSxjQUFjLFNBQVMsVUFBVSxxQkFBcUI7QUFDckUsV0FBSyxVQUFVLGVBQWU7QUFDOUIsV0FBSyxVQUFVLGNBQWM7QUFDN0IsV0FBSyxVQUFVLGlCQUFpQjtBQUNoQyxXQUFLLFVBQVUsUUFBUTtBQUV2QixXQUFLLGNBQWMsQ0FBQztBQUNwQixXQUFLLGFBQWEsZUFBZSxrQkFBa0I7QUFDbkQsV0FBSyxXQUFXLFdBQVcsS0FBSztBQUNoQyxXQUFLLGNBQWMsSUFBSTtBQUN2QixXQUFLLFdBQVc7QUFFaEIsV0FBSyxVQUFVO0FBQ2YsV0FBSyxrQkFBa0I7QUFBQSxJQUN6QjtBQUFBLElBRU8sWUFBa0I7QUFDdkIsV0FBSyxXQUFXO0FBQUEsSUFDbEI7QUFBQSxJQUVPLGFBQW1CO0FBQ3hCLFdBQUssV0FBVztBQUFBLElBQ2xCO0FBQUEsSUFFTyxVQUFVLE1BQW9CO0FBQ25DLFdBQUssS0FBSyxNQUFNLGtCQUFrQjtBQUNsQyxXQUFLLE1BQU0sYUFBYSxNQUFNLEtBQUs7QUFBQSxJQUNyQztBQUFBLElBRU8sV0FBaUI7QUFDdEIsVUFBSSxLQUFLLFVBQVUsV0FBVyxhQUFhLENBQUMsS0FBSyxVQUFVLFdBQVk7QUFDdkUsV0FBSyxLQUFLLE1BQU0sa0JBQWtCO0FBQ2xDLFdBQUs7QUFDTCxZQUFNLFFBQVEsS0FBSyxNQUFNLGFBQWEsS0FBSyxVQUFVLFlBQVksSUFBSTtBQUVyRSxVQUFJLENBQUMsU0FBUyxLQUFLLGlCQUFpQixHQUFHO0FBQ3JDLGFBQUssaUJBQWlCO0FBQUEsTUFDeEI7QUFDQSxXQUFLLG1CQUFtQjtBQUN4QixXQUFLLGNBQWM7QUFBQSxJQUNyQjtBQUFBLElBRU8sYUFBYSxPQUFxQjtBQUN2QyxVQUFJLFFBQVEsS0FBSyxRQUFRLEVBQUc7QUFDNUIsVUFBSSxLQUFLLFVBQVUsV0FBVyxhQUFhLEtBQUssVUFBVSxVQUFVLGNBQWU7QUFFbkYsV0FBSyxLQUFLLE1BQU0sa0JBQWtCO0FBQ2xDLFdBQUssVUFBVSxpQkFBaUI7QUFDaEMsV0FBSyxVQUFVLE9BQU8saUJBQWlCO0FBQ3ZDLFdBQUssZUFBZTtBQUVwQixXQUFLLE1BQU0sZUFBZTtBQUMxQixVQUFJO0FBQ0Ysa0JBQVUsVUFBVSxFQUFFO0FBQUEsTUFDeEIsUUFBUTtBQUFBLE1BRVI7QUFHQSxlQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixjQUFNLE9BQU8sS0FBSyxZQUFZLENBQUM7QUFDL0IsYUFBSyxjQUFjLE1BQU0sTUFBTSxRQUFRLGFBQWEsTUFBTTtBQUMxRCxhQUFLLE9BQU8sSUFBSTtBQUFBLFVBQ2QsU0FBUyxLQUFLO0FBQUEsVUFDZCxVQUFVLE1BQU0sUUFBUSxPQUFPO0FBQUEsVUFDL0IsVUFBVTtBQUFBLFVBQ1YsTUFBTTtBQUFBLFFBQ1IsQ0FBQztBQUFBLE1BQ0g7QUFHQSxZQUFNLGNBQWMsQ0FBQyxPQUFPLEdBQUcsSUFBSTtBQUNuQyxXQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2QsU0FBUyxLQUFLO0FBQUEsUUFDZCxVQUFVLFlBQVksS0FBSztBQUFBLFFBQzNCLFVBQVU7QUFBQSxRQUNWLE1BQU07QUFBQSxNQUNSLENBQUM7QUFDRCxXQUFLLGNBQWMsUUFBUSxDQUFDLE1BQU0sTUFBTTtBQUN0QyxhQUFLLGFBQWEsTUFBTSxRQUFRLFdBQVcsT0FBUTtBQUFBLE1BQ3JELENBQUM7QUFFRCxXQUFLLE9BQU8saUJBQWlCLEtBQUssZ0JBQWdCLE9BQU8sR0FBRztBQUFBLElBQzlEO0FBQUEsSUFFUSxvQkFBMEI7QUFDaEMsVUFBSSxLQUFLLFVBQVUsU0FBUyxXQUFXLEtBQUssVUFBVSxlQUFlLG9CQUFvQjtBQUN2RixhQUFLLGNBQWM7QUFDbkI7QUFBQSxNQUNGO0FBRUEsV0FBSyxVQUFVO0FBQ2YsVUFBSSxLQUFLLFdBQVcsV0FBVyxHQUFHO0FBQ2hDLGFBQUssYUFBYSxlQUFlLGtCQUFrQjtBQUFBLE1BQ3JEO0FBQ0EsV0FBSyxlQUFlLEtBQUssV0FBVyxNQUFNO0FBRTFDLFlBQU0sRUFBRSxPQUFPLGFBQWEsSUFBSSxtQkFBbUIsS0FBSyxZQUFZO0FBQ3BFLFdBQUssVUFBVSxhQUFhLEtBQUssYUFBYTtBQUM5QyxXQUFLLFVBQVUsY0FBYztBQUM3QixXQUFLLFVBQVUsZ0JBQWdCO0FBQy9CLFdBQUssVUFBVSxpQkFBaUI7QUFDaEMsV0FBSyxVQUFVLE9BQU8saUJBQWlCO0FBQ3ZDLFdBQUssVUFBVSxRQUFRO0FBRXZCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssaUJBQWlCLENBQUMsS0FBSyxNQUFNLGtCQUFrQjtBQUdwRCxlQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixjQUFNLE9BQU8sS0FBSyxZQUFZLENBQUM7QUFDL0IsYUFBSyxTQUFTLFFBQVEsTUFBTSxDQUFDLENBQUM7QUFFOUIsYUFBSyxTQUFTLFlBQVksTUFBTSxDQUFDLEVBQUUsVUFBVSxJQUFJLFNBQVMsTUFBTTtBQUNoRSxhQUFLLGNBQWMsTUFBTSxNQUFNO0FBQy9CLGFBQUssWUFBWSxZQUFZLEtBQUs7QUFBQSxNQUNwQztBQUVBLFdBQUssY0FBYyxZQUFZLENBQUM7QUFDaEMsV0FBSyxjQUFjLFFBQVEsQ0FBQyxNQUFNLEVBQUUsYUFBYSxPQUFRLENBQUM7QUFDMUQsV0FBSyxPQUFPLGlCQUFpQixLQUFLLGdCQUFnQixNQUFNLENBQUM7QUFJekQsWUFBTSxjQUFjLEtBQUssSUFBSSxLQUFLLFVBQVUsUUFBUSxDQUFDLElBQUk7QUFDekQsV0FBSyxhQUFhLE1BQU07QUFDeEIsV0FBSyxZQUFZO0FBQ2pCLFdBQUssZUFBZTtBQUdwQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGdCQUFnQixLQUFLLFdBQVcsQ0FBQztBQUd0QyxZQUFNLFFBQVEsS0FBSyxNQUFNLGFBQWEsS0FBSyxhQUFhLE1BQU0sSUFBSTtBQUNsRSxVQUFJLENBQUMsT0FBTztBQUNWLGFBQUssaUJBQWlCO0FBQUEsTUFDeEI7QUFDQSxXQUFLLG1CQUFtQjtBQUN4QixXQUFLLGNBQWM7QUFDbkIsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVRLGtCQUF3QjtBQUM5QixZQUFNLFNBQVMsS0FBSyxVQUFVO0FBQzlCLFlBQU0sY0FBYyxVQUFVO0FBQzlCLFdBQUssVUFBVSxlQUFlO0FBRTlCLFVBQUksYUFBYTtBQUNmLGFBQUssS0FBSyxXQUFXLGVBQWU7QUFDcEMsYUFBSyxLQUFLLFNBQVMsSUFBSTtBQUN2QixhQUFLLEtBQUssV0FBVyxJQUFJO0FBQ3pCLGFBQUssS0FBSyxXQUFXLFVBQVUsQ0FBQztBQUFBLE1BQ2xDLE9BQU87QUFDTCxhQUFLLEtBQUssV0FBVyxhQUFhO0FBQ2xDLGFBQUssS0FBSyxTQUFTLElBQUk7QUFDdkIsYUFBSyxLQUFLLFdBQVcsSUFBSTtBQUN6QixhQUFLLEtBQUssV0FBVyxLQUFLO0FBQUEsTUFDNUI7QUFBQSxJQUNGO0FBQUEsSUFFUSxxQkFBMkI7QUFDakMsVUFBSSxLQUFLLGtCQUFrQixLQUFLLFVBQVUsWUFBWTtBQUNwRCxhQUFLLFFBQVEsUUFBUSxtQkFBWSxLQUFLLFVBQVUsVUFBVSxHQUFHO0FBQzdELGFBQUssV0FBVyxRQUFRLGlEQUE4QztBQUFBLE1BQ3hFLE9BQU87QUFDTCxhQUFLLFFBQVEsUUFBUSxzQkFBZTtBQUNwQyxhQUFLLFdBQVcsUUFBUSw2Q0FBNkM7QUFBQSxNQUN2RTtBQUFBLElBQ0Y7QUFBQSxJQUVRLGdCQUFzQjtBQUM1QixXQUFLLGVBQWUsSUFBSTtBQUN4QixXQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2QsU0FBUyxLQUFLO0FBQUEsUUFDZCxRQUFRLEtBQUssU0FBUyxTQUFTO0FBQUEsUUFDL0IsUUFBUSxLQUFLLFNBQVMsU0FBUztBQUFBLFFBQy9CLFVBQVU7QUFBQSxRQUNWLE1BQU07QUFBQSxRQUNOLE1BQU07QUFBQSxRQUNOLFlBQVksTUFBTTtBQUNoQixlQUFLLGVBQWUsS0FBSztBQUFBLFFBQzNCO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsWUFBa0I7QUFDeEIsV0FBSyxVQUFVLFFBQVEsVUFBVSxLQUFLLFVBQVUsS0FBSyxFQUFFO0FBQ3ZELFVBQUksS0FBSyxVQUFVLFNBQVMsU0FBUztBQUNuQyxhQUFLLFVBQVUsUUFBUSxTQUFTLEtBQUssSUFBSSxLQUFLLFVBQVUsYUFBYSxrQkFBa0IsQ0FBQyxNQUFNLGtCQUFrQixFQUFFO0FBQUEsTUFDcEgsT0FBTztBQUNMLGFBQUssVUFBVSxRQUFRLFlBQVksS0FBSyxVQUFVLFdBQVcsRUFBRTtBQUFBLE1BQ2pFO0FBRUEsWUFBTSxZQUFZLEtBQUssVUFBVTtBQUNqQyxXQUFLLGFBQWEsU0FBUztBQUMzQixXQUFLLFdBQVcsUUFBUSxZQUFZLGtCQUFhLEtBQUssVUFBVSxNQUFNLEtBQUssV0FBVyxLQUFLLFVBQVUsTUFBTSxFQUFFO0FBQzdHLFdBQUssZ0JBQWdCLFFBQVEsWUFBWSw2QkFBMEIsc0JBQW1CO0FBQ3RGLFdBQUssZ0JBQWdCLFNBQVMsWUFBWSxZQUFZLFNBQVM7QUFBQSxJQUNqRTtBQUFBLElBRVEsMEJBQWdDO0FBQ3RDLFlBQU0sU0FBUyxLQUFLLFVBQVU7QUFDOUIsWUFBTSxVQUFVLEtBQUssVUFBVTtBQUUvQixVQUFJLFdBQVcsU0FBUztBQUV0QixhQUFLLFVBQVU7QUFDZixhQUFLLFVBQVU7QUFDZixhQUFLLFVBQVUsYUFBYSxLQUFLLElBQUksS0FBSyxVQUFVLFlBQVksS0FBSyxVQUFVLE1BQU07QUFDckYsYUFBSyxnQkFBZ0I7QUFFckIsY0FBTSxVQUFVO0FBQ2hCLGNBQU0sT0FBTyxLQUFLLFVBQVUsZUFBZSxJQUFJO0FBQy9DLGNBQU0sU0FBUyxVQUFVO0FBQ3pCLGFBQUssVUFBVSxTQUFTO0FBQ3hCLGFBQUssVUFBVSxRQUFRO0FBQ3ZCLGFBQUssZUFBZTtBQUVwQixhQUFLLGNBQWMsS0FBSyxZQUFZLE9BQU8sR0FBRyxTQUFTO0FBQ3ZELGFBQUssTUFBTSxpQkFBaUIsS0FBSyxVQUFVLFlBQVk7QUFDdkQsYUFBSyxrQkFBa0IsUUFBUSxVQUFVLE9BQU8sR0FBRyxLQUFLLFVBQVUsZUFBZSxLQUFLLEVBQUU7QUFDeEYsYUFBSztBQUFBLFVBQ0gsYUFBYTtBQUFBLFVBQ2IsU0FBUztBQUFBLFVBQ1QsS0FBSyxVQUFVLGVBQWUsSUFBSSxNQUFNLGNBQVcsSUFBSSxNQUFNO0FBQUEsVUFDN0QsS0FBSyxVQUFVLGVBQWUsWUFBWTtBQUFBLFFBQzVDO0FBR0EsYUFBSyxhQUFhLEtBQUssSUFBSSxLQUFLLEtBQUssYUFBYSxHQUFHO0FBQ3JELGFBQUssVUFBVTtBQUFBLE1BQ2pCLE9BQU87QUFFTCxhQUFLLFVBQVU7QUFDZixhQUFLLFVBQVUsU0FBUztBQUN4QixhQUFLLFVBQVUsZUFBZTtBQUM5QixhQUFLLFVBQVUsUUFBUTtBQUN2QixhQUFLLG1CQUFtQjtBQUV4QixZQUFJLENBQUMsS0FBSyxZQUFZLEtBQUssQ0FBQyxNQUFNLEVBQUUsU0FBUyxLQUFLLGFBQWEsSUFBSSxHQUFHO0FBQ3BFLGVBQUssWUFBWSxLQUFLLEtBQUssWUFBWTtBQUFBLFFBQ3pDO0FBRUEsYUFBSyxnQkFBZ0I7QUFDckIsYUFBSyxVQUFVO0FBQ2YsYUFBSyxNQUFNLGdCQUFnQjtBQUczQixhQUFLLGNBQWMsS0FBSyxZQUFZLE9BQU8sR0FBRyxNQUFNO0FBQ3BELGFBQUssT0FBTyxpQkFBaUIsS0FBSyxnQkFBZ0IsU0FBUyxHQUFHO0FBQzlELGFBQUssb0JBQW9CLEtBQUssWUFBWTtBQUcxQyxhQUFLLE1BQU0sYUFBYSxLQUFLLGFBQWEsTUFBTSxLQUFLO0FBQUEsTUFDdkQ7QUFBQSxJQUNGO0FBQUEsSUFFUSxvQkFBb0IsT0FBNkI7QUFDdkQsV0FBSyxpQkFBaUIsUUFBUSxNQUFNLE1BQU07QUFDMUMsV0FBSyxpQkFBaUIsUUFBUSxNQUFNLE1BQU07QUFDMUMsV0FBSyxpQkFBaUIsUUFBUSxNQUFNLE1BQU07QUFDMUMsV0FBSyxjQUFjLFFBQVEsTUFBTSxHQUFHO0FBR3BDLFlBQU0sT0FBTyxLQUFLLGlCQUFpQjtBQUNuQyxZQUFNLE9BQU8sS0FBSyxpQkFBaUI7QUFDbkMsWUFBTSxPQUFPLEtBQUssaUJBQWlCO0FBQ25DLFlBQU0sT0FBTztBQUNiLFlBQU0sU0FBUyxPQUFPLE9BQU8sT0FBTyxPQUFPO0FBQzNDLFlBQU0sU0FBUyxDQUFDLFNBQVM7QUFFekIsV0FBSyxpQkFBaUIsWUFBWSxRQUFRLEdBQUc7QUFDN0MsV0FBSyxpQkFBaUIsWUFBWSxTQUFTLE9BQU8sTUFBTSxHQUFHO0FBQzNELFdBQUssaUJBQWlCLFlBQVksU0FBUyxPQUFPLE9BQU8sT0FBTyxNQUFNLEdBQUc7QUFFekUsV0FBSyxlQUFlLE1BQU07QUFDMUIsV0FBSyxlQUFlLFVBQVUsVUFBVSxDQUFDO0FBQ3pDLFdBQUssZUFBZTtBQUFBLFFBQ2xCLFNBQVMsT0FBTztBQUFBLFFBQ2hCO0FBQUEsUUFDQSxPQUFPLE9BQU8sSUFBSTtBQUFBLFFBQ2xCO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFDQSxXQUFLLGVBQWUsVUFBVSxLQUFLLFVBQVUsQ0FBQztBQUM5QyxXQUFLLGVBQWU7QUFBQSxRQUNsQixTQUFTLE9BQU87QUFBQSxRQUNoQjtBQUFBLFFBQ0EsT0FBTyxPQUFPLElBQUk7QUFBQSxRQUNsQjtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBRUEsV0FBSyxXQUFXLFNBQVMsSUFBSTtBQUM3QixXQUFLLFdBQVcsV0FBVyxJQUFJO0FBQy9CLFdBQUssT0FBTyxJQUFJO0FBQUEsUUFDZCxTQUFTLEtBQUs7QUFBQSxRQUNkLFFBQVE7QUFBQSxRQUNSLFFBQVE7QUFBQSxRQUNSLFVBQVU7QUFBQSxRQUNWLE1BQU07QUFBQSxNQUNSLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSx3QkFBOEI7QUFDcEMsVUFBSSxLQUFLLFVBQVUsVUFBVSxjQUFlO0FBQzVDLFdBQUssV0FBVyxXQUFXLEtBQUs7QUFDaEMsV0FBSyxVQUFVLFFBQVE7QUFDdkIsV0FBSyxlQUFlLEtBQUssVUFBVTtBQUNuQyxXQUFLLFVBQVUsaUJBQWlCLEtBQUs7QUFDckMsV0FBSyxhQUFhO0FBQ2xCLFdBQUssTUFBTSxlQUFlO0FBQUEsSUFDNUI7QUFBQSxJQUVRLGdCQUFzQjtBQUM1QixXQUFLLFVBQVUsU0FBUztBQUN4QixXQUFLLFVBQVUsUUFBUTtBQUN2QixXQUFLLGNBQWMsS0FBSztBQUN4QixXQUFLLFdBQVcsV0FBVyxLQUFLO0FBRWhDLFlBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsZUFBZSxLQUFLLFVBQVUsV0FBVztBQUNsRixZQUFNLFdBQVcsS0FBSyxNQUFPLEtBQUssVUFBVSxlQUFlLFFBQVMsR0FBRztBQUV2RSxXQUFLLFFBQVEsWUFBWSxLQUFLLElBQUksS0FBSyxRQUFRLFdBQVcsS0FBSyxVQUFVLEtBQUs7QUFDOUUsV0FBSyxRQUFRLGFBQWEsS0FBSyxJQUFJLEtBQUssUUFBUSxZQUFZLEtBQUssVUFBVSxVQUFVO0FBQ3JGLFdBQUssUUFBUSxtQkFBbUI7QUFFaEMsV0FBSyxVQUFVLHNCQUFzQixLQUFLLE9BQU87QUFDakQsV0FBSyxNQUFNLGtCQUFrQjtBQUU3QixXQUFLLGtCQUFrQjtBQUFBLFFBQ3JCLE9BQU8sS0FBSyxVQUFVO0FBQUEsUUFDdEI7QUFBQSxRQUNBLFlBQVksS0FBSyxVQUFVO0FBQUEsUUFDM0IsYUFBYSxDQUFDLEdBQUcsS0FBSyxXQUFXO0FBQUEsUUFDakMsV0FBVyxLQUFLLFFBQVE7QUFBQSxRQUN4QixNQUFNLEtBQUssVUFBVTtBQUFBLE1BQ3ZCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxtQkFBbUIsR0FBVyxHQUFXLE9BQWUsT0FBcUI7QUFDbkYsWUFBTSxNQUFNLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxPQUFPO0FBQUEsUUFDckMsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1Y7QUFBQSxRQUNBLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUM7QUFDRCxVQUFJLFVBQVUsR0FBRztBQUNqQixVQUFJLFNBQVMsRUFBRTtBQUNmLFdBQUssT0FBTyxJQUFJO0FBQUEsUUFDZCxTQUFTO0FBQUEsUUFDVCxHQUFHLElBQUk7QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLFVBQVU7QUFBQSxRQUNWLE1BQU07QUFBQSxRQUNOLFlBQVksTUFBTSxJQUFJLFFBQVE7QUFBQSxNQUNoQyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsZ0JBQWdCLE1BQWMsUUFBc0I7QUFDMUQsWUFBTSxXQUFXLEtBQUssT0FBTyxZQUFZLE1BQU0sTUFBTTtBQUNyRCxXQUFLLFdBQVcsWUFBWSxTQUFTLEdBQUcsU0FBUyxDQUFDO0FBQ2xELFdBQUssV0FBVyxZQUFZLFNBQVMsS0FBSztBQUUxQyxXQUFLLFVBQVUsT0FBTyxJQUFJLEtBQUssTUFBTSxTQUFTLENBQUM7QUFDL0MsV0FBSyxVQUFVLE9BQU8sSUFBSSxLQUFLLE1BQU0sU0FBUyxDQUFDO0FBRS9DLFlBQU0sYUFBYTtBQUNuQixVQUFJLEtBQUssS0FBSyxTQUFTO0FBQ3JCLGNBQU0sS0FBSyxLQUFLLE9BQU8sWUFBWSxPQUFPLFlBQVksTUFBTTtBQUM1RCxhQUFLLEtBQUssWUFBWSxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQ2hDLGFBQUssS0FBSyxZQUFZLEdBQUcsS0FBSztBQUFBLE1BQ2hDO0FBQ0EsVUFBSSxLQUFLLEtBQUssU0FBUztBQUNyQixjQUFNLEtBQUssS0FBSyxPQUFPLFlBQVksT0FBTyxhQUFhLEdBQUcsTUFBTTtBQUNoRSxhQUFLLEtBQUssWUFBWSxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQ2hDLGFBQUssS0FBSyxZQUFZLEdBQUcsS0FBSztBQUFBLE1BQ2hDO0FBQUEsSUFDRjtBQUFBLElBRVEsaUJBQXVCO0FBRTdCLFlBQU0sS0FBSyxLQUFLLFdBQVcsSUFBSSxLQUFLLElBQUksS0FBSyxXQUFXLFFBQVEsSUFBSTtBQUNwRSxZQUFNLEtBQUssS0FBSyxXQUFXLElBQUksS0FBSyxJQUFJLEtBQUssV0FBVyxRQUFRLElBQUk7QUFDcEUsWUFBTSxTQUFTLEtBQUssSUFBSSxNQUFNLElBQUksSUFBSSxZQUFZO0FBQ2xELGFBQU8sU0FBUyxFQUFFO0FBQ2xCLGFBQU8sU0FBUyxJQUFJO0FBQ3BCLGFBQU8sU0FBUyxJQUFJO0FBQ3BCLFdBQUssV0FBVyxLQUFLO0FBQUEsUUFDbkI7QUFBQSxRQUNBLElBQUksT0FBTyxLQUFLLE9BQU8sSUFBSSxPQUFPO0FBQUEsUUFDbEMsSUFBSSxPQUFPLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxRQUNsQyxNQUFNO0FBQUEsUUFDTixTQUFTLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxRQUNoQyxZQUFZO0FBQUEsUUFDWixVQUFVLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxNQUNuQyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsa0JBQWtCLEdBQVcsR0FBVyxPQUFxQjtBQUNuRSxlQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixjQUFNLE1BQU8sS0FBSyxLQUFLLElBQUksSUFBSyxTQUFTLEtBQUssT0FBTyxJQUFJLE9BQU87QUFDaEUsY0FBTSxNQUFNLEtBQUssS0FBSyxPQUFPLElBQUk7QUFDakMsY0FBTSxTQUFTLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxXQUFXO0FBQy9DLGVBQU8sU0FBUyxFQUFFO0FBQ2xCLGVBQU8sU0FBUyxPQUFPLEtBQUssT0FBTyxJQUFJLElBQUk7QUFDM0MsZUFBTyxRQUFRLElBQUksTUFBTSxJQUFJLFdBQVcsUUFBUTtBQUNoRCxhQUFLLFNBQVMsS0FBSztBQUFBLFVBQ2pCO0FBQUEsVUFDQSxJQUFJLEtBQUssSUFBSSxHQUFHLElBQUk7QUFBQSxVQUNwQixJQUFJLEtBQUssSUFBSSxHQUFHLElBQUk7QUFBQSxVQUNwQixNQUFNO0FBQUEsVUFDTixTQUFTLE9BQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxVQUNoQyxXQUFXLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxRQUNwQyxDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUVRLHNCQUE0QjtBQUNsQyxVQUFJLEtBQUssVUFBVSxXQUFXLFVBQVc7QUFDekMsWUFBTSxPQUFPLFVBQVUsY0FBYztBQUNyQyxVQUFJLENBQUMsS0FBTTtBQUNYLFlBQU0sTUFBTSxLQUFLLEtBQUssQ0FBQyxNQUFNLEtBQUssRUFBRSxTQUFTO0FBQzdDLFVBQUksQ0FBQyxJQUFLO0FBRVYsWUFBTSxVQUFVLElBQUksUUFBUSxJQUFJLENBQUMsTUFBTSxFQUFFLE9BQU87QUFDaEQsWUFBTSxjQUFjLENBQUMsUUFBZ0IsUUFBUSxHQUFHLEtBQUssQ0FBQyxLQUFLLG1CQUFtQixHQUFHO0FBRWpGLFVBQUksS0FBSyxVQUFVLFVBQVUsZUFBZTtBQUMxQyxZQUFJLFlBQVksQ0FBQyxLQUFLLFlBQVksQ0FBQyxHQUFHO0FBQ3BDLGVBQUssc0JBQXNCO0FBQUEsUUFDN0I7QUFBQSxNQUNGLFdBQVcsS0FBSyxVQUFVLFVBQVUsZUFBZTtBQUNqRCxZQUFJLFlBQVksRUFBRSxLQUFLLFlBQVksQ0FBQyxFQUFHLE1BQUssYUFBYSxDQUFDO0FBQUEsaUJBQ2pELFlBQVksRUFBRSxLQUFLLFlBQVksQ0FBQyxLQUFLLFlBQVksQ0FBQyxFQUFHLE1BQUssYUFBYSxDQUFDO0FBQUEsaUJBQ3hFLFlBQVksRUFBRSxLQUFLLFlBQVksQ0FBQyxFQUFHLE1BQUssYUFBYSxDQUFDO0FBQUEsaUJBQ3RELFlBQVksQ0FBQyxLQUFLLFlBQVksQ0FBQyxFQUFHLE1BQUssU0FBUztBQUFBLE1BQzNEO0FBQ0EsV0FBSyxxQkFBcUI7QUFBQSxJQUM1QjtBQUFBLElBRU8sT0FBTyxPQUFlLFNBQXVCO0FBQ2xELFVBQUksS0FBSyxTQUFVO0FBQ25CLFlBQU0sS0FBSyxLQUFLLElBQUksVUFBVSxLQUFNLElBQUk7QUFDeEMsV0FBSyxlQUFlLEVBQUU7QUFBQSxJQUN4QjtBQUFBO0FBQUEsSUFHTyxlQUFlLElBQWtCO0FBQ3RDLFdBQUssYUFBYTtBQUNsQixXQUFLLG9CQUFvQjtBQUd6QixlQUFTLElBQUksS0FBSyxXQUFXLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNwRCxjQUFNLElBQUksS0FBSyxXQUFXLENBQUM7QUFDM0IsVUFBRSxRQUFRO0FBQ1YsWUFBSSxFQUFFLFFBQVEsRUFBRSxTQUFTO0FBQ3ZCLFlBQUUsT0FBTyxRQUFRO0FBQ2pCLGVBQUssV0FBVyxPQUFPLEdBQUcsQ0FBQztBQUMzQjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLElBQUksRUFBRSxPQUFPLEVBQUU7QUFDckIsVUFBRSxPQUFPLEtBQUssRUFBRSxLQUFLO0FBQ3JCLFVBQUUsT0FBTyxLQUFLLEVBQUUsS0FBSztBQUNyQixVQUFFLE9BQU8sU0FBUyxFQUFFLGNBQWMsRUFBRSxXQUFXLEVBQUUsY0FBYyxDQUFDO0FBQ2hFLFVBQUUsT0FBTyxTQUFTLFFBQVEsSUFBSSxFQUFFO0FBQUEsTUFDbEM7QUFHQSxlQUFTLElBQUksS0FBSyxTQUFTLFNBQVMsR0FBRyxLQUFLLEdBQUcsS0FBSztBQUNsRCxjQUFNLElBQUksS0FBSyxTQUFTLENBQUM7QUFDekIsVUFBRSxRQUFRO0FBQ1YsWUFBSSxFQUFFLFFBQVEsRUFBRSxTQUFTO0FBQ3ZCLFlBQUUsT0FBTyxRQUFRO0FBQ2pCLGVBQUssU0FBUyxPQUFPLEdBQUcsQ0FBQztBQUN6QjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLElBQUksRUFBRSxPQUFPLEVBQUU7QUFDckIsVUFBRSxPQUFPLEtBQUssRUFBRSxLQUFLO0FBQ3JCLFVBQUUsT0FBTyxLQUFLLEVBQUUsS0FBSztBQUNyQixVQUFFLE1BQU07QUFDUixVQUFFLE1BQU07QUFDUixVQUFFLE9BQU8sWUFBWSxFQUFFLFdBQVc7QUFDbEMsVUFBRSxPQUFPLFNBQVMsSUFBSSxDQUFDO0FBQUEsTUFDekI7QUFHQSxVQUFJLEtBQUssVUFBVSxXQUFXLFdBQVc7QUFDdkMsYUFBSyxrQkFBa0IsTUFBTTtBQUM3QixjQUFNLFdBQVcsS0FBSyxPQUFPLGNBQWMsSUFBSSxLQUFLLE9BQU8sZ0JBQWdCLENBQUMsSUFBSTtBQUNoRixZQUFJLEtBQUssaUJBQWlCLFVBQVU7QUFDbEMsZUFBSyxpQkFBaUI7QUFBQSxRQUN4QjtBQUNBLGFBQUssZ0JBQWdCLEtBQUssZ0JBQWdCLENBQUM7QUFDM0MsYUFBSyxjQUFjO0FBQ25CLFlBQUksS0FBSyxjQUFjLE1BQU07QUFDM0IsZUFBSyxhQUFhO0FBQ2xCLGVBQUssZUFBZTtBQUFBLFFBQ3RCO0FBQ0E7QUFBQSxNQUNGO0FBR0EsVUFBSSxLQUFLLFVBQVUsbUJBQW1CLFFBQVEsS0FBSyxVQUFVLFVBQVUsZUFBZTtBQUNwRixjQUFNLFFBQVEsTUFBTSxNQUFNLEtBQUssSUFBSSxLQUFLLFlBQVksQ0FBQztBQUNyRCxhQUFLLE9BQU8saUJBQWlCLEtBQUssZ0JBQWdCLEtBQUssVUFBVSxnQkFBZ0IsS0FBSztBQUFBLE1BQ3hGO0FBR0EsWUFBTSxpQkFBaUIsS0FBSyxVQUFVLFVBQVUsZ0JBQWdCLE9BQU87QUFDdkUsV0FBSyxhQUFhLGlCQUFpQixLQUFLLFlBQVksS0FBSyxJQUFJLEdBQUcsS0FBSyxDQUFDO0FBQ3RFLFlBQU0sUUFBUSxLQUFLLE9BQU8sd0JBQXdCLEtBQUssUUFBUTtBQUMvRCxXQUFLLFFBQVEsWUFBWSxNQUFNLEdBQUcsTUFBTSxDQUFDO0FBQ3pDLFdBQUssUUFBUSxZQUFZLE1BQU0sS0FBSztBQUdwQyxVQUFJLEtBQUssVUFBVSxVQUFVLGVBQWU7QUFDMUMsYUFBSyxhQUFhLEtBQUssYUFBYTtBQUNwQyxjQUFNLGVBQWUsS0FBSyxPQUFPLGNBQWM7QUFDL0MsWUFBSSxLQUFLLGFBQWEsY0FBYztBQUNsQyxlQUFLLFlBQVk7QUFDakIsZUFBSyxnQkFBZ0IsS0FBSyxXQUFXLEtBQUssWUFBWTtBQUN0RCxlQUFLLHdCQUF3QjtBQUFBLFFBQy9CLE9BQU87QUFDTCxlQUFLLGdCQUFnQixLQUFLLFdBQVcsQ0FBQztBQUFBLFFBQ3hDO0FBR0EsYUFBSyxjQUFjO0FBQ25CLFlBQUksS0FBSyxjQUFjLE1BQU07QUFDM0IsZUFBSyxhQUFhO0FBQ2xCLGVBQUssZUFBZTtBQUFBLFFBQ3RCO0FBR0EsWUFBSSxLQUFLLFVBQVUsZ0JBQWdCLEtBQUssS0FBSyxTQUFTO0FBQ3BELGVBQUssZ0JBQWdCO0FBQ3JCLGNBQUksS0FBSyxnQkFBZ0IsTUFBTTtBQUM3QixpQkFBSyxlQUFlO0FBQ3BCLGtCQUFNLEtBQUssS0FBSyxJQUFJO0FBQUEsY0FDbEIsS0FBSyxLQUFLLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTztBQUFBLGNBQ3RDLEtBQUssS0FBSyxLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxjQUN0QztBQUFBLFlBQ0Y7QUFDQSxlQUFHLFNBQVMsRUFBRTtBQUNkLGVBQUcsU0FBUyxPQUFPLEtBQUssT0FBTyxJQUFJLElBQUk7QUFDdkMsaUJBQUssU0FBUyxLQUFLO0FBQUEsY0FDakIsUUFBUTtBQUFBLGNBQ1IsSUFBSSxPQUFPLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxjQUNsQyxLQUFLLEtBQUssT0FBTyxJQUFJLE9BQU87QUFBQSxjQUM1QixNQUFNO0FBQUEsY0FDTixTQUFTO0FBQUEsY0FDVCxVQUFVO0FBQUEsWUFDWixDQUFDO0FBQUEsVUFDSDtBQUFBLFFBQ0Y7QUFBQSxNQUNGLFdBQVcsS0FBSyxVQUFVLFVBQVUsZUFBZTtBQUNqRCxhQUFLLG9CQUFvQjtBQUN6QixZQUFJLEtBQUssb0JBQW9CLEdBQUc7QUFDOUIsZUFBSyxzQkFBc0I7QUFBQSxRQUM3QjtBQUFBLE1BQ0YsV0FBVyxLQUFLLFVBQVUsVUFBVSxhQUFhO0FBQy9DLGFBQUssYUFBYSxLQUFLLGFBQWE7QUFDcEMsYUFBSyxnQkFBZ0IsS0FBSyxXQUFXLEtBQUssWUFBWTtBQUV0RCxhQUFLLGNBQWM7QUFDbkIsWUFBSSxLQUFLLGNBQWMsTUFBTTtBQUMzQixlQUFLLGFBQWE7QUFDbEIsZUFBSyxlQUFlO0FBQUEsUUFDdEI7QUFFQSxjQUFNLFdBQVcsS0FBSyxPQUFPLGNBQWMsS0FBSyxlQUFlLGNBQWM7QUFDN0UsWUFBSSxLQUFLLGFBQWEsVUFBVTtBQUM5QixlQUFLLGtCQUFrQjtBQUFBLFFBQ3pCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUR2NUNBLGlCQUFlLE9BQXNCO0FBRW5DLFFBQUksU0FBUyxTQUFTLFNBQVMsTUFBTSxPQUFPO0FBQzFDLFVBQUk7QUFDRixjQUFNLFFBQVEsS0FBSztBQUFBLFVBQ2pCLFNBQVMsTUFBTTtBQUFBLFVBQ2YsSUFBSSxRQUFRLENBQUMsWUFBWSxXQUFXLFNBQVMsSUFBSSxDQUFDO0FBQUEsUUFDcEQsQ0FBQztBQUFBLE1BQ0gsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsVUFBTSxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQ3hELFVBQU0sZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUM1RCxVQUFNLFVBQVUsU0FBUyxlQUFlLFVBQVU7QUFDbEQsVUFBTSxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQ3RELFVBQU0sZUFBZSxTQUFTLGVBQWUsZ0JBQWdCO0FBQzdELFVBQU0saUJBQWlCLFNBQVMsZUFBZSxrQkFBa0I7QUFDakUsVUFBTSxlQUFlLFNBQVMsZUFBZSxlQUFlO0FBQzVELFVBQU0saUJBQWlCLFNBQVMsZUFBZSxpQkFBaUI7QUFFaEUsVUFBTSxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQ3RELFVBQU0sZUFBZSxTQUFTLGVBQWUsZUFBZTtBQUM1RCxVQUFNLGFBQWEsU0FBUyxlQUFlLGFBQWE7QUFDeEQsVUFBTSxjQUFjLFNBQVMsZUFBZSxjQUFjO0FBQzFELFVBQU0saUJBQWlCLFNBQVMsZUFBZSxpQkFBaUI7QUFFaEUsUUFBSSxlQUF5QjtBQUc3QixRQUFJLE9BQU8sYUFBYSxtQkFBbUIsRUFBRSxTQUFTO0FBQ3BELG1CQUFhLGNBQWM7QUFBQSxJQUM3QjtBQUVBLFVBQU0sVUFBVSxDQUFDLFNBQW1CO0FBQ2xDLHFCQUFlO0FBQ2YsbUJBQWEsVUFBVSxPQUFPLFVBQVUsU0FBUyxPQUFPO0FBQ3hELHFCQUFlLFVBQVUsT0FBTyxVQUFVLFNBQVMsU0FBUztBQUFBLElBQzlEO0FBQ0EsaUJBQWEsaUJBQWlCLFNBQVMsTUFBTSxRQUFRLE9BQU8sQ0FBQztBQUM3RCxtQkFBZSxpQkFBaUIsU0FBUyxNQUFNLFFBQVEsU0FBUyxDQUFDO0FBRWpFLFVBQU0sUUFBUSxJQUFJLGdCQUFnQjtBQUVsQyxVQUFNLE9BQU8sSUFBSSxlQUFBQyxRQUFPLEtBQUs7QUFBQSxNQUMzQixNQUFNLGVBQUFBLFFBQU87QUFBQSxNQUNiLFFBQVE7QUFBQSxNQUNSLGlCQUFpQjtBQUFBLE1BQ2pCLE9BQU87QUFBQSxRQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsUUFDbkIsT0FBTyxPQUFPO0FBQUEsUUFDZCxRQUFRLE9BQU87QUFBQSxNQUNqQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsS0FBSztBQUFBLElBQ2YsQ0FBQztBQUdELFNBQUssUUFBUSxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUN2RCxRQUFFLGVBQWU7QUFBQSxJQUNuQixDQUFDO0FBRUQsVUFBTSxhQUFhLENBQUMsT0FBaUIsaUJBQWlCO0FBQ3BELGlCQUFXLFVBQVUsSUFBSSxRQUFRO0FBQ2pDLG1CQUFhLFVBQVUsSUFBSSxRQUFRO0FBQ25DLFlBQU0sVUFBVSxJQUFJO0FBQUEsSUFDdEI7QUFFQSxVQUFNLFVBQVUsQ0FBQyxZQUErQjtBQUM5QyxjQUFRLFdBQVc7QUFDbkIsY0FBUSxjQUFjO0FBQ3RCLFVBQUksUUFBUSxZQUFZLEdBQUc7QUFDekIsdUJBQWUsY0FBYyxlQUFlLFFBQVEsU0FBUyxzQkFBbUIsUUFBUSxVQUFVO0FBQUEsTUFDcEcsT0FBTztBQUNMLHVCQUFlLGNBQWM7QUFBQSxNQUMvQjtBQUFBLElBQ0Y7QUFFQSxVQUFNLGtCQUFrQixDQUFDLFlBQVk7QUFDbkMsZ0JBQVUsY0FBYyxPQUFPLFFBQVEsS0FBSztBQUM1QyxtQkFBYSxjQUFjLEdBQUcsUUFBUSxRQUFRO0FBQzlDLGlCQUFXLGNBQWMsT0FBTyxRQUFRLFVBQVU7QUFFbEQsVUFBSSxRQUFRLFlBQVksSUFBSTtBQUMxQix1QkFBZSxjQUFjO0FBQUEsTUFDL0IsV0FBVyxRQUFRLFlBQVksSUFBSTtBQUNqQyx1QkFBZSxjQUFjO0FBQUEsTUFDL0IsT0FBTztBQUNMLHVCQUFlLGNBQWM7QUFBQSxNQUMvQjtBQUVBLGtCQUFZLFlBQVk7QUFDeEIsVUFBSSxRQUFRLFlBQVksV0FBVyxHQUFHO0FBQ3BDLGNBQU0sVUFBVSxTQUFTLGNBQWMsS0FBSztBQUM1QyxnQkFBUSxZQUFZO0FBQ3BCLGdCQUFRLGNBQWM7QUFDdEIsb0JBQVksWUFBWSxPQUFPO0FBQUEsTUFDakMsT0FBTztBQUNMLGdCQUFRLFlBQVksUUFBUSxDQUFDLFVBQTBCO0FBQ3JELGdCQUFNLE9BQU8sU0FBUyxjQUFjLFFBQVE7QUFDNUMsZUFBSyxPQUFPO0FBQ1osZUFBSyxZQUFZO0FBQ2pCLGVBQUssWUFBWSxtQkFBWSxNQUFNLE1BQU0sa0NBQWtDLE1BQU0sTUFBTSxVQUFVLE1BQU0sTUFBTTtBQUM3RyxlQUFLLGlCQUFpQixTQUFTLE1BQU0sTUFBTSxVQUFVLE1BQU0sSUFBSSxDQUFDO0FBQ2hFLHNCQUFZLFlBQVksSUFBSTtBQUFBLFFBQzlCLENBQUM7QUFBQSxNQUNIO0FBRUEsbUJBQWEsVUFBVSxPQUFPLFFBQVE7QUFBQSxJQUN4QztBQUVBLFlBQVEsaUJBQWlCLFNBQVMsTUFBTSxXQUFXLFlBQVksQ0FBQztBQUNoRSxjQUFVLGlCQUFpQixTQUFTLE1BQU0sV0FBVyxZQUFZLENBQUM7QUFHbEUsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLE1BQU07QUFBQSxNQUNmO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sT0FBTyxJQUFJO0FBQ2pCLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxJQUFJLENBQUM7QUFDcEQsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGdCQUFNLGVBQWUsSUFBSTtBQUFBLFFBQzNCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGNBQU0sVUFBVTtBQUFBLE1BQ2xCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsY0FBTSxXQUFXO0FBQUEsTUFDbkI7QUFBQSxNQUNBLGFBQWEsT0FBZTtBQUMxQixjQUFNLGFBQWEsS0FBSztBQUFBLE1BQzFCO0FBQUEsTUFDQSxXQUFXO0FBQ1QsY0FBTSxTQUFTO0FBQUEsTUFDakI7QUFBQSxNQUNBLFVBQVUsTUFBaUI7QUFDekIsbUJBQVcsUUFBUSxZQUFZO0FBQUEsTUFDakM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
