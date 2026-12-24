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

  // ../tmp/pf-build-phaser-shim-recu74/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-recu74/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/DeskScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var DeskScene = class extends import_phaser.default.Scene {
    bgImage;
    lampProp;
    inkwellProp;
    watchProp;
    sealProp;
    lampGlow;
    dustGfx;
    dustMotes = [];
    unlockedUpgrades = /* @__PURE__ */ new Set();
    elapsed = 0;
    resizeHandler;
    onReadyCb;
    constructor() {
      super({ key: "DeskScene" });
    }
    setOnReady(cb) {
      this.onReadyCb = cb;
    }
    preload() {
      this.load.image("desk_bg", "assets/backgrounds/desk_bg.png");
      this.load.image("prop_lamp", "assets/sprites/brass_lamp.png");
      this.load.image("prop_inkwell", "assets/sprites/inkwell_quill.png");
      this.load.image("prop_watch", "assets/sprites/pocket_watch.png");
      this.load.image("prop_seal", "assets/sprites/wax_seal.png");
    }
    create() {
      this.elapsed = 0;
      this.bgImage = this.add.image(0, 0, "desk_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.lampGlow = this.add.graphics().setDepth(2);
      this.lampProp = this.add.image(0, 0, "prop_lamp").setOrigin(0.5).setDepth(4).setAngle(-12);
      this.inkwellProp = this.add.image(0, 0, "prop_inkwell").setOrigin(0.5).setDepth(4).setAngle(8);
      this.watchProp = this.add.image(0, 0, "prop_watch").setOrigin(0.5).setDepth(4).setAngle(-10);
      this.sealProp = this.add.image(0, 0, "prop_seal").setOrigin(0.5).setDepth(4).setAngle(6);
      this.dustGfx = this.add.graphics().setDepth(6);
      this.initDustMotes(this.scale.width, this.scale.height);
      this.layout(this.scale.width, this.scale.height);
      this.syncUpgrades(Array.from(this.unlockedUpgrades));
      this.resizeHandler = (size) => {
        this.layout(size.width, size.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      if (this.onReadyCb) {
        this.onReadyCb();
      }
    }
    initDustMotes(w, h) {
      this.dustMotes = [];
      const count = 26;
      for (let i = 0; i < count; i++) {
        this.dustMotes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: 4 + Math.random() * 8,
          vy: -2 + Math.random() * 5,
          r: 1.2 + Math.random() * 2.1,
          alpha: 0.14 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    layout(w, h) {
      if (!this.bgImage) return;
      this.bgImage.setPosition(w / 2, h / 2);
      const scaleX = w / this.bgImage.width;
      const scaleY = h / this.bgImage.height;
      const coverScale = Math.max(scaleX, scaleY);
      this.bgImage.setScale(coverScale);
      const propScale = Math.max(0.28, Math.min(0.56, Math.min(w, h) / 1420));
      const marginX = Math.max(44, w * 0.06);
      const marginTop = Math.max(82, h * 0.16);
      const marginBottom = Math.max(46, h * 0.1);
      this.lampProp?.setPosition(marginX, marginTop).setScale(propScale * 1.15);
      this.inkwellProp?.setPosition(marginX + 8, h - marginBottom).setScale(propScale * 1);
      this.watchProp?.setPosition(w - marginX, marginTop + 12).setScale(propScale * 0.92);
      this.sealProp?.setPosition(w - marginX, h - marginBottom).setScale(propScale * 0.84);
      this.redrawLampGlow(w, h);
    }
    syncUpgrades(upgrades) {
      this.unlockedUpgrades = new Set(upgrades);
      const hasLamp = this.unlockedUpgrades.has("brass_lamp");
      const hasInkwell = this.unlockedUpgrades.has("inkwell_quill");
      const hasWatch = this.unlockedUpgrades.has("pocket_watch");
      const hasSeal = this.unlockedUpgrades.has("wax_seal");
      if (this.lampProp) {
        this.lampProp.setAlpha(hasLamp ? 1 : 0.24);
        if (!hasLamp) this.lampProp.setTint(3811869);
        else this.lampProp.clearTint();
      }
      if (this.inkwellProp) {
        this.inkwellProp.setAlpha(hasInkwell ? 1 : 0.18);
        if (!hasInkwell) this.inkwellProp.setTint(3811869);
        else this.inkwellProp.clearTint();
      }
      if (this.watchProp) {
        this.watchProp.setAlpha(hasWatch ? 1 : 0.18);
        if (!hasWatch) this.watchProp.setTint(3811869);
        else this.watchProp.clearTint();
      }
      if (this.sealProp) {
        this.sealProp.setAlpha(hasSeal ? 1 : 0.16);
        if (!hasSeal) this.sealProp.setTint(3811869);
        else this.sealProp.clearTint();
      }
      if (this.scale) {
        this.redrawLampGlow(this.scale.width, this.scale.height);
      }
    }
    redrawLampGlow(w, h) {
      if (!this.lampGlow) return;
      this.lampGlow.clear();
      const hasLamp = this.unlockedUpgrades.has("brass_lamp");
      const baseRadius = Math.max(w, h) * (hasLamp ? 0.42 : 0.25);
      const cx = Math.max(60, w * 0.09);
      const cy = Math.max(85, h * 0.18);
      const steps = 6;
      for (let i = steps; i >= 1; i--) {
        const r = baseRadius * i / steps;
        const a = hasLamp ? 0.048 * (1 - i / (steps + 1.5)) : 0.018 * (1 - i / (steps + 1.5));
        this.lampGlow.fillStyle(hasLamp ? 16765562 : 15119452, a);
        this.lampGlow.fillCircle(cx, cy, r);
      }
    }
    stepSim(dtSec) {
      this.elapsed += dtSec;
      const w = this.scale.width;
      const h = this.scale.height;
      if (!this.dustGfx || w <= 0 || h <= 0) return;
      this.dustGfx.clear();
      const hasLamp = this.unlockedUpgrades.has("brass_lamp");
      const tintColor = hasLamp ? 16770204 : 15911293;
      for (const m of this.dustMotes) {
        m.x += m.vx * dtSec;
        m.y += (m.vy + Math.sin(this.elapsed * 0.9 + m.phase) * 3.5) * dtSec;
        if (m.x > w + 10) m.x = -10;
        if (m.y > h + 10) m.y = -10;
        if (m.y < -10) m.y = h + 10;
        const pulse = 0.65 + 0.35 * Math.sin(this.elapsed * 1.6 + m.phase);
        this.dustGfx.fillStyle(tintColor, m.alpha * pulse * (hasLamp ? 1.25 : 0.85));
        this.dustGfx.fillCircle(m.x, m.y, m.r);
      }
    }
    update(_time, delta) {
      const dtSec = Math.min(0.05, Math.max(1e-3, delta / 1e3));
      this.stepSim(dtSec);
    }
  };

  // src/fx/OverlayFX.ts
  var OverlayFX = class {
    canvas;
    ctx;
    lensImg;
    lensLoaded = false;
    pointerX = -200;
    pointerY = -200;
    smoothX = -200;
    smoothY = -200;
    lensVisible = false;
    gildedLens = false;
    sparkles = [];
    blots = [];
    thread = { x1: 0, y1: 0, x2: 0, y2: 0, progress: 0, active: false };
    time = 0;
    constructor(canvas) {
      this.canvas = canvas;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not acquire 2D context for FX canvas");
      this.ctx = ctx;
      this.lensImg = new Image();
      this.lensImg.onload = () => {
        this.lensLoaded = true;
      };
      this.lensImg.src = "assets/sprites/amber_lens.png";
      this.resize();
      window.addEventListener("resize", this.handleResize);
    }
    handleResize = () => {
      this.resize();
    };
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    setGilded(enabled) {
      this.gildedLens = enabled;
    }
    setPointer(x, y, visible) {
      this.pointerX = x;
      this.pointerY = y;
      if (!this.lensVisible && visible) {
        this.smoothX = x;
        this.smoothY = y;
      }
      this.lensVisible = visible;
    }
    getPointer() {
      return { x: Math.round(this.smoothX), y: Math.round(this.smoothY) };
    }
    setClueThread(x1, y1, x2, y2) {
      this.thread = { x1, y1, x2, y2, progress: 0, active: true };
      this.spawnGoldenBurst((x1 + x2) / 2, (y1 + y2) / 2, 18);
    }
    clearClueThread() {
      this.thread.active = false;
      this.thread.progress = 0;
    }
    spawnGoldenBurst(x, y, count = 20) {
      const palette = ["#ffe899", "#f7b733", "#fff5d1", "#e0911f"];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 140;
        const maxLife = 0.45 + Math.random() * 0.55;
        this.sparkles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          life: maxLife,
          maxLife,
          size: 2 + Math.random() * 3.5,
          color: palette[i % palette.length]
        });
      }
    }
    spawnInkSmudge(x, y, heavy = false) {
      const count = heavy ? 12 : 4;
      for (let i = 0; i < count; i++) {
        const spread = heavy ? 160 : 45;
        this.blots.push({
          x: x + (Math.random() - 0.5) * spread * 2,
          y: y + (Math.random() - 0.5) * spread * 1.4,
          r: 4,
          targetR: heavy ? 34 + Math.random() * 58 : 14 + Math.random() * 20,
          alpha: heavy ? 0.72 : 0.45,
          decay: heavy ? 0.25 : 0.65
        });
      }
    }
    clearBlots() {
      this.blots = [];
    }
    step(dtSec) {
      this.time += dtSec;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, w, h);
      const lerp = Math.min(1, dtSec * 18);
      this.smoothX += (this.pointerX - this.smoothX) * lerp;
      this.smoothY += (this.pointerY - this.smoothY) * lerp;
      for (let i = this.blots.length - 1; i >= 0; i--) {
        const b = this.blots[i];
        b.r += (b.targetR - b.r) * Math.min(1, dtSec * 9);
        b.alpha -= b.decay * dtSec;
        if (b.alpha <= 0.01) {
          this.blots.splice(i, 1);
          continue;
        }
        ctx.save();
        const grad = ctx.createRadialGradient(b.x, b.y, b.r * 0.15, b.x, b.y, b.r);
        grad.addColorStop(0, `rgba(28, 17, 11, ${b.alpha})`);
        grad.addColorStop(0.65, `rgba(48, 28, 18, ${b.alpha * 0.7})`);
        grad.addColorStop(1, "rgba(48, 28, 18, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (this.thread.active) {
        this.thread.progress = Math.min(1, this.thread.progress + dtSec * 2.4);
        const { x1, y1, x2, y2, progress } = this.thread;
        const mx = (x1 + x2) / 2;
        const arcLift = Math.max(36, Math.min(82, Math.hypot(x2 - x1, y2 - y1) * 0.25));
        const cy = Math.min(y1, y2) - arcLift;
        ctx.save();
        ctx.lineCap = "round";
        ctx.strokeStyle = "rgba(245, 179, 53, 0.35)";
        ctx.lineWidth = 10;
        this.strokePartialQuad(ctx, x1, y1, mx, cy, x2, y2, progress);
        ctx.strokeStyle = "#ffd873";
        ctx.lineWidth = 3;
        this.strokePartialQuad(ctx, x1, y1, mx, cy, x2, y2, progress);
        for (let k = 0; k < 3; k++) {
          const t = (this.time * 0.65 + k / 3) % 1 * progress;
          const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
          const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
          ctx.fillStyle = "#fff9de";
          ctx.beginPath();
          ctx.arc(bx, by, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
        for (const [px, py] of [
          [x1, y1],
          [x2, y2]
        ]) {
          ctx.fillStyle = "#f7b733";
          ctx.beginPath();
          ctx.arc(px, py, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#fff8dc";
          ctx.beginPath();
          ctx.arc(px, py, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.life -= dtSec;
        if (s.life <= 0) {
          this.sparkles.splice(i, 1);
          continue;
        }
        s.x += s.vx * dtSec;
        s.y += s.vy * dtSec;
        s.vy += 120 * dtSec;
        const a = Math.max(0, s.life / s.maxLife);
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * a, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (this.lensVisible) {
        const lx = this.smoothX;
        const ly = this.smoothY;
        ctx.save();
        const haloR = this.gildedLens ? 62 : 46;
        const grad = ctx.createRadialGradient(lx, ly, 4, lx, ly, haloR);
        grad.addColorStop(0, this.gildedLens ? "rgba(255, 219, 112, 0.36)" : "rgba(245, 179, 53, 0.28)");
        grad.addColorStop(0.65, "rgba(245, 166, 35, 0.12)");
        grad.addColorStop(1, "rgba(245, 166, 35, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lx, ly, haloR, 0, Math.PI * 2);
        ctx.fill();
        if (this.lensLoaded) {
          const drawSize = 72;
          ctx.globalAlpha = 0.88;
          ctx.drawImage(this.lensImg, lx - drawSize * 0.36, ly - drawSize * 0.32, drawSize, drawSize);
        }
        ctx.restore();
      }
    }
    strokePartialQuad(ctx, x1, y1, cx, cy, x2, y2, progress) {
      const steps = 24;
      const maxStep = Math.max(1, Math.floor(steps * progress));
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      for (let i = 1; i <= maxStep; i++) {
        const t = i / steps;
        const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
        const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    destroy() {
      window.removeEventListener("resize", this.handleResize);
    }
  };

  // src/data/cases.ts
  var CASES = [
    {
      id: "case_1",
      caseNumber: 1,
      title: "The Whispering Conservatory",
      exhibitLabel: "Exhibit A \xB7 Greenhouse Journal",
      upgrade: {
        id: "brass_lamp",
        name: "Emerald Banker's Lamp",
        description: "Casts a warm golden-emerald glow across your courtroom evidence desk.",
        spritePath: "assets/sprites/brass_lamp.png"
      },
      clues: [
        {
          id: "fragile",
          word: "fragile",
          partOfSpeech: "adjective",
          clueType: "Definition",
          paragraph: "Inside the greenhouse, the botanist lifted a fragile glass vial, meaning easily broken, and set it carefully on velvet.",
          targetWord: "fragile",
          cluePhrase: "meaning easily broken",
          explanation: 'The signal word "meaning" introduces a direct definition right after the word.',
          iconIndex: 0,
          options: [
            { text: "Easily broken or delicate", correct: true },
            { text: "Very heavy and solid", correct: false },
            { text: "Brightly painted in gold", correct: false, eliminatedOnNarrow: true },
            { text: "Locked from the inside", correct: false }
          ]
        },
        {
          id: "fragrant",
          word: "fragrant",
          partOfSpeech: "adjective",
          clueType: "Example",
          paragraph: "A fragrant breeze drifted through the open pane, carrying scents such as sweet roses and fresh lavender.",
          targetWord: "fragrant",
          cluePhrase: "such as sweet roses and fresh lavender",
          explanation: 'The signal phrase "such as" gives pleasant-smelling examples that explain fragrant.',
          iconIndex: 1,
          options: [
            { text: "Having a pleasant sweet smell", correct: true },
            { text: "Freezing cold and icy", correct: false },
            { text: "Loud and echoing", correct: false, eliminatedOnNarrow: true },
            { text: "Covered in thick gray dust", correct: false }
          ]
        },
        {
          id: "concealed",
          word: "concealed",
          partOfSpeech: "adjective",
          clueType: "Synonym",
          paragraph: "Beneath the mossy stepping stone, the gardener found a concealed, or hidden, brass key wrapped in twine.",
          targetWord: "concealed",
          cluePhrase: "or hidden",
          explanation: 'The signal word "or" pairs concealed with its synonym, hidden.',
          iconIndex: 2,
          options: [
            { text: "Kept out of sight or hidden", correct: true },
            { text: "Polished to a bright shine", correct: false },
            { text: "Broken into two pieces", correct: false, eliminatedOnNarrow: true },
            { text: "Shared with every guest", correct: false }
          ]
        }
      ]
    },
    {
      id: "case_2",
      caseNumber: 2,
      title: "The Clockmaker's Ledger",
      exhibitLabel: "Exhibit B \xB7 Horology Notes",
      upgrade: {
        id: "inkwell_quill",
        name: "Golden Inkwell & Quill",
        description: "An ornate amber inkwell and ivory feather quill grace your desk corner.",
        spritePath: "assets/sprites/inkwell_quill.png"
      },
      clues: [
        {
          id: "meticulous",
          word: "meticulous",
          partOfSpeech: "adjective",
          clueType: "Definition",
          paragraph: "The meticulous clockmaker, which means very careful with tiny details, checked every brass gear twice before closing the vault.",
          targetWord: "meticulous",
          cluePhrase: "which means very careful with tiny details",
          explanation: 'The signal phrase "which means" states the exact definition of meticulous.',
          iconIndex: 3,
          options: [
            { text: "Extremely careful and precise", correct: true },
            { text: "Always rushing in a hurry", correct: false },
            { text: "Forgetful and clumsy", correct: false },
            { text: "Fond of playing loud bells", correct: false, eliminatedOnNarrow: true }
          ]
        },
        {
          id: "tardy",
          word: "tardy",
          partOfSpeech: "adjective",
          clueType: "Antonym",
          paragraph: "Barnaby was tardy to the midnight chime, unlike his punctual sister who always arrived early.",
          targetWord: "tardy",
          cluePhrase: "unlike his punctual sister who always arrived early",
          explanation: 'The signal word "unlike" shows an opposite: his sister arrived early, so tardy means late.',
          iconIndex: 4,
          options: [
            { text: "Arriving late after the expected time", correct: true },
            { text: "Arriving well ahead of schedule", correct: false },
            { text: "Wearing a dark velvet coat", correct: false, eliminatedOnNarrow: true },
            { text: "Speaking in a quiet whisper", correct: false }
          ]
        },
        {
          id: "peculiar",
          word: "peculiar",
          partOfSpeech: "adjective",
          clueType: "Synonym",
          paragraph: "A peculiar, or strange, ticking sound echoed from inside the hollow mahogany bookshelf.",
          targetWord: "peculiar",
          cluePhrase: "or strange",
          explanation: 'The signal word "or" links peculiar directly to its synonym, strange.',
          iconIndex: 5,
          options: [
            { text: "Unusual, odd, or strange", correct: true },
            { text: "Ordinary and completely plain", correct: false },
            { text: "Warm and comforting", correct: false, eliminatedOnNarrow: true },
            { text: "Soft and sleepy", correct: false }
          ]
        }
      ]
    },
    {
      id: "case_3",
      caseNumber: 3,
      title: "The Harbor Express Mystery",
      exhibitLabel: "Exhibit C \xB7 Pier Logbook",
      upgrade: {
        id: "pocket_watch",
        name: "Antique Pocket Watch",
        description: "A ticking brass pocket watch keeps steady detective time on your desk.",
        spritePath: "assets/sprites/pocket_watch.png"
      },
      clues: [
        {
          id: "drenched",
          word: "drenched",
          partOfSpeech: "adjective",
          clueType: "Example",
          paragraph: "The deckhand stepped into the cabin completely drenched; for example, water dripped from his soaked coat and flooded his boots.",
          targetWord: "drenched",
          cluePhrase: "for example, water dripped from his soaked coat and flooded his boots",
          explanation: 'The signal phrase "for example" shows concrete clues of being completely soaked.',
          iconIndex: 6,
          options: [
            { text: "Completely soaked through with water", correct: true },
            { text: "Warm and dry beside the fire", correct: false },
            { text: "Covered in dark chimney soot", correct: false, eliminatedOnNarrow: true },
            { text: "Tangled in heavy harbor rope", correct: false }
          ]
        },
        {
          id: "scarce",
          word: "scarce",
          partOfSpeech: "adjective",
          clueType: "Antonym",
          paragraph: "After the thick fog delayed the cargo ship, fresh oranges became scarce at the market instead of plentiful.",
          targetWord: "scarce",
          cluePhrase: "instead of plentiful",
          explanation: 'The signal phrase "instead of" contrasts scarce with plentiful, showing it means rare.',
          iconIndex: 7,
          options: [
            { text: "Rare and in very short supply", correct: true },
            { text: "Piled up in huge overflowing heaps", correct: false },
            { text: "Sweet and freshly peeled", correct: false, eliminatedOnNarrow: true },
            { text: "Packed inside cedar crates", correct: false }
          ]
        },
        {
          id: "vigilant",
          word: "vigilant",
          partOfSpeech: "adjective",
          clueType: "Definition",
          paragraph: "The vigilant lighthouse keeper, defined as staying watchful for danger, scanned the rocky cove through her spyglass.",
          targetWord: "vigilant",
          cluePhrase: "defined as staying watchful for danger",
          explanation: 'The signal phrase "defined as" gives a clear definition of vigilant.',
          iconIndex: 8,
          options: [
            { text: "Carefully alert and watchful", correct: true },
            { text: "Sleepy and easily distracted", correct: false },
            { text: "Friendly to every traveler", correct: false, eliminatedOnNarrow: true },
            { text: "Afraid of tall wooden stairs", correct: false }
          ]
        }
      ]
    },
    {
      id: "case_4",
      caseNumber: 4,
      title: "The Velvet Library Cipher",
      exhibitLabel: "Exhibit D \xB7 Archive Scroll",
      upgrade: {
        id: "gilded_lens",
        name: "Gilded Magnifier Trim",
        description: "Enhances your Amber Highlighter Lens with a brilliant golden filigree halo.",
        spritePath: "assets/sprites/amber_lens.png"
      },
      clues: [
        {
          id: "ancient",
          word: "ancient",
          partOfSpeech: "adjective",
          clueType: "Synonym",
          paragraph: "In the locked archive rested an ancient, also known as very old, parchment scroll tied with crimson ribbon.",
          targetWord: "ancient",
          cluePhrase: "also known as very old",
          explanation: 'The signal phrase "also known as" gives the synonym "very old" for ancient.',
          iconIndex: 9,
          options: [
            { text: "Belonging to a very distant past", correct: true },
            { text: "Written earlier this morning", correct: false },
            { text: "Painted in bright neon stripes", correct: false, eliminatedOnNarrow: true },
            { text: "Folded into a tiny paper boat", correct: false }
          ]
        },
        {
          id: "boisterous",
          word: "boisterous",
          partOfSpeech: "adjective",
          clueType: "Antonym",
          paragraph: "The boisterous crowd in the courtyard cheered loudly, in contrast to the quiet reading room upstairs.",
          targetWord: "boisterous",
          cluePhrase: "in contrast to the quiet reading room",
          explanation: 'The signal phrase "in contrast to" sets up an antonym to quiet: loud and energetic.',
          iconIndex: 10,
          options: [
            { text: "Noisy, lively, and full of energy", correct: true },
            { text: "Silent and completely still", correct: false },
            { text: "Small and secretive", correct: false },
            { text: "Slow and half asleep", correct: false, eliminatedOnNarrow: true }
          ]
        },
        {
          id: "treasures",
          word: "treasures",
          partOfSpeech: "noun",
          clueType: "Example",
          paragraph: "The secret drawer held royal treasures, including ruby brooches, silver lockets, and gold coins.",
          targetWord: "treasures",
          cluePhrase: "including ruby brooches, silver lockets, and gold coins",
          explanation: 'The signal word "including" lists valuable examples that reveal what treasures means.',
          iconIndex: 11,
          options: [
            { text: "Valuable prized riches or objects", correct: true },
            { text: "Torn newspaper clippings", correct: false },
            { text: "Rusty garden shovels", correct: false, eliminatedOnNarrow: true },
            { text: "Empty glass ink bottles", correct: false }
          ]
        }
      ]
    },
    {
      id: "case_5",
      caseNumber: 5,
      title: "The Grand Courtroom Verdict",
      exhibitLabel: "Exhibit E \xB7 Final Testimony",
      upgrade: {
        id: "wax_seal",
        name: "Crimson Wax Seal Stamp",
        description: "Marks your desk with the official Master Context-Clue Detective seal.",
        spritePath: "assets/sprites/wax_seal.png"
      },
      clues: [
        {
          id: "candid",
          word: "candid",
          partOfSpeech: "adjective",
          clueType: "Definition",
          paragraph: "The witness gave a candid report, which means completely honest and truthful, revealing who switched the paintings.",
          targetWord: "candid",
          cluePhrase: "which means completely honest and truthful",
          explanation: 'The signal phrase "which means" defines candid directly in the sentence.',
          iconIndex: 12,
          options: [
            { text: "Open, honest, and truthful", correct: true },
            { text: "Secretive and tricky", correct: false },
            { text: "Confused and forgetful", correct: false },
            { text: "Short and mumbled", correct: false, eliminatedOnNarrow: true }
          ]
        },
        {
          id: "timid",
          word: "timid",
          partOfSpeech: "adjective",
          clueType: "Antonym",
          paragraph: "The timid messenger hesitated at the courtroom door, whereas the bold captain spoke without fear.",
          targetWord: "timid",
          cluePhrase: "whereas the bold captain spoke without fear",
          explanation: 'The signal word "whereas" contrasts timid with bold and fearless.',
          iconIndex: 13,
          options: [
            { text: "Shy and easily frightened", correct: true },
            { text: "Loud, daring, and fearless", correct: false },
            { text: "Tall and swift-footed", correct: false, eliminatedOnNarrow: true },
            { text: "Angry and impatient", correct: false }
          ]
        },
        {
          id: "triumphant",
          word: "triumphant",
          partOfSpeech: "adjective",
          clueType: "Synonym",
          paragraph: "When the final cipher clicked open, the triumphant, or victorious, detective raised the brass magnifier high.",
          targetWord: "triumphant",
          cluePhrase: "or victorious",
          explanation: 'The signal word "or" pairs triumphant with its synonym, victorious.',
          iconIndex: 14,
          options: [
            { text: "Celebrating a great victory or success", correct: true },
            { text: "Feeling gloomy after a defeat", correct: false },
            { text: "Searching for a misplaced hat", correct: false, eliminatedOnNarrow: true },
            { text: "Waiting quietly in a long line", correct: false }
          ]
        }
      ]
    }
  ];
  var ALL_CLUES = CASES.flatMap((c) => c.clues);

  // src/ui/DeskUI.ts
  var MAX_ENERGY = 100;
  var WRONG_PENALTY = 25;
  var SOLVE_RECHARGE = 15;
  var DeskUI = class {
    audio;
    fx;
    callbacks;
    save;
    screen = "title";
    phase = "highlight";
    caseIndex = 0;
    clueOrder = [0, 1, 2];
    cluePos = 0;
    energy = MAX_ENERGY;
    tokens = [];
    targetTokenIdx = -1;
    clueStartIdx = -1;
    clueEndIdx = -1;
    currentOptions = [];
    // Selection state (supports both drag-to-highlight and two-tap selection)
    isDragging = false;
    dragStartIdx = null;
    dragEndIdx = null;
    tapAnchorIdx = null;
    // DOM refs
    elCaseKicker = document.getElementById("hud-case-kicker");
    elCaseName = document.getElementById("hud-case-name");
    elEnergyFill = document.getElementById("energy-fill");
    elEnergyVal = document.getElementById("energy-val");
    elScore = document.getElementById("hud-score");
    elBtnScrapbook = document.getElementById("btn-scrapbook");
    elBtnCases = document.getElementById("btn-cases");
    elBtnMute = document.getElementById("btn-mute");
    elManuscriptCard = document.getElementById("manuscript-card");
    elManuscriptTag = document.getElementById("manuscript-tag");
    elStepBanner = document.getElementById("step-banner");
    elParagraphBox = document.getElementById("paragraph-box");
    elHintMsg = document.getElementById("hint-msg");
    elBtnCheckClue = document.getElementById("btn-check-clue");
    elDialPanel = document.getElementById("dial-panel");
    elDialSub = document.getElementById("dial-sub");
    elClueTypePill = document.getElementById("clue-type-pill");
    elDialOptions = document.getElementById("dial-options");
    elBrassNeedle = document.getElementById("brass-needle");
    elOverlayTitle = document.getElementById("overlay-title");
    elBtnStart = document.getElementById("btn-start");
    elOverlayDef = document.getElementById("overlay-def");
    elDefIcon = document.getElementById("def-icon");
    elDefTypeBadge = document.getElementById("def-type-badge");
    elDefWord = document.getElementById("def-word");
    elDefPos = document.getElementById("def-pos");
    elDefMeaning = document.getElementById("def-meaning");
    elDefClueBox = document.getElementById("def-clue-box");
    elBtnDefNext = document.getElementById("btn-def-next");
    elOverlayCaseDone = document.getElementById("overlay-case-complete");
    elUpgradeImg = document.getElementById("upgrade-img");
    elCaseDoneTitle = document.getElementById("case-done-title");
    elUpgradeName = document.getElementById("upgrade-name");
    elUpgradeDesc = document.getElementById("upgrade-desc");
    elBtnNextCase = document.getElementById("btn-next-case");
    elBtnOpenJournalFromWin = document.getElementById("btn-open-journal-from-win");
    elOverlaySmudge = document.getElementById("overlay-smudge");
    elBtnRetryCase = document.getElementById("btn-retry-case");
    elOverlayScrapbook = document.getElementById("overlay-scrapbook");
    elUpgradesStrip = document.getElementById("upgrades-strip");
    elScrapbookCountLabel = document.getElementById("scrapbook-count-label");
    elScrapbookGrid = document.getElementById("scrapbook-grid");
    elBtnCloseScrapbook = document.getElementById("btn-close-scrapbook");
    elOverlayCases = document.getElementById("overlay-cases");
    elCaseList = document.getElementById("case-list");
    elBtnCloseCases = document.getElementById("btn-close-cases");
    constructor(initialSave, audio, fx, callbacks) {
      this.save = initialSave;
      this.audio = audio;
      this.fx = fx;
      this.callbacks = callbacks;
      this.caseIndex = Math.max(0, Math.min(CASES.length - 1, initialSave.currentCaseIndex));
      this.bindEvents();
      this.loadCase(this.caseIndex, false);
      this.updateMuteButton();
      this.callbacks.onUpgradesChanged(this.save.unlockedUpgrades);
      this.fx.setGilded(this.save.unlockedUpgrades.includes("gilded_lens"));
    }
    getSnapshot() {
      return {
        screen: this.screen,
        phase: this.phase,
        score: this.save.score,
        highScore: this.save.highScore,
        lives: Math.ceil(this.energy / WRONG_PENALTY),
        energy: this.energy,
        caseIndex: this.caseIndex,
        clueIndex: this.cluePos,
        unlockedWordCount: this.save.unlockedWords.length,
        completedCaseCount: this.save.completedCases.length,
        player: this.fx.getPointer()
      };
    }
    getSaveData() {
      return {
        ...this.save,
        currentCaseIndex: this.caseIndex
      };
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("page_turn");
      this.screen = "playing";
      document.getElementById("ui-root")?.classList.remove("hidden-on-title");
      this.elOverlayTitle.classList.add("hidden");
    }
    bindEvents() {
      this.elBtnStart.addEventListener("click", () => this.startGame());
      this.elOverlayTitle.addEventListener("click", (e) => {
        if (e.target === this.elOverlayTitle) this.startGame();
      });
      this.elBtnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      this.elBtnScrapbook.addEventListener("click", () => {
        this.audio.playSfx("page_turn");
        this.openScrapbook();
      });
      this.elBtnCloseScrapbook.addEventListener("click", () => {
        this.elOverlayScrapbook.classList.add("hidden");
      });
      this.elBtnCases.addEventListener("click", () => {
        this.audio.playSfx("page_turn");
        this.openCaseSelector();
      });
      this.elBtnCloseCases.addEventListener("click", () => {
        this.elOverlayCases.classList.add("hidden");
      });
      this.elBtnCheckClue.addEventListener("click", () => {
        this.submitCurrentSelection();
      });
      this.elBtnDefNext.addEventListener("click", () => {
        this.audio.playSfx("page_turn");
        this.elOverlayDef.classList.add("hidden");
        this.advanceAfterCard();
      });
      this.elBtnNextCase.addEventListener("click", () => {
        this.audio.playSfx("page_turn");
        this.elOverlayCaseDone.classList.add("hidden");
        const nextIdx = (this.caseIndex + 1) % CASES.length;
        this.loadCase(nextIdx, false);
      });
      this.elBtnOpenJournalFromWin.addEventListener("click", () => {
        this.elOverlayCaseDone.classList.add("hidden");
        this.openScrapbook();
      });
      this.elBtnRetryCase.addEventListener("click", () => {
        this.audio.playSfx("page_turn");
        this.elOverlaySmudge.classList.add("hidden");
        this.fx.clearBlots();
        this.screen = "playing";
        this.loadCase(this.caseIndex, true);
      });
      this.elParagraphBox.addEventListener("pointerdown", (e) => {
        if (this.screen !== "playing" || this.phase !== "highlight") return;
        this.audio.unlockAndStartBgm();
        const idx = this.tokenIndexFromPoint(e.clientX, e.clientY);
        this.fx.setPointer(e.clientX, e.clientY, true);
        if (idx === null || idx === this.targetTokenIdx) return;
        this.isDragging = true;
        this.dragStartIdx = idx;
        this.dragEndIdx = idx;
        this.elParagraphBox.setPointerCapture?.(e.pointerId);
        this.renderSelectionVisual();
      });
      this.elParagraphBox.addEventListener("pointermove", (e) => {
        if (this.screen !== "playing") return;
        this.fx.setPointer(e.clientX, e.clientY, this.phase === "highlight");
        if (!this.isDragging || this.phase !== "highlight") return;
        const idx = this.tokenIndexFromPoint(e.clientX, e.clientY);
        if (idx !== null) {
          this.dragEndIdx = idx;
          this.renderSelectionVisual();
        }
      });
      const finishDrag = (e) => {
        if (!this.isDragging) return;
        this.isDragging = false;
        this.elParagraphBox.releasePointerCapture?.(e.pointerId);
        if (this.dragStartIdx === null || this.dragEndIdx === null) return;
        const minI = Math.min(this.dragStartIdx, this.dragEndIdx);
        const maxI = Math.max(this.dragStartIdx, this.dragEndIdx);
        if (maxI > minI) {
          this.tapAnchorIdx = null;
          this.evaluateHighlightRange(minI, maxI, e.clientX, e.clientY);
        } else {
          if (this.tapAnchorIdx === null) {
            this.tapAnchorIdx = minI;
            this.renderSelectionVisual();
            this.setHint("Now tap the last word of the clue phrase (or drag across it).", "normal");
          } else if (this.tapAnchorIdx === minI) {
            this.tapAnchorIdx = null;
            this.dragStartIdx = null;
            this.dragEndIdx = null;
            this.renderSelectionVisual();
          } else {
            const a = Math.min(this.tapAnchorIdx, minI);
            const b = Math.max(this.tapAnchorIdx, minI);
            this.dragStartIdx = a;
            this.dragEndIdx = b;
            this.tapAnchorIdx = null;
            this.renderSelectionVisual();
            this.evaluateHighlightRange(a, b, e.clientX, e.clientY);
          }
        }
      };
      this.elParagraphBox.addEventListener("pointerup", finishDrag);
      this.elParagraphBox.addEventListener("pointercancel", finishDrag);
      this.elParagraphBox.addEventListener("pointerleave", () => {
        if (!this.isDragging) {
          this.fx.setPointer(-200, -200, false);
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
          return;
        }
        if (e.key.toLowerCase() === "m") {
          this.audio.toggleMute();
          this.updateMuteButton();
          return;
        }
        if (this.phase === "card" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.elBtnDefNext.click();
          return;
        }
        if (this.phase === "dial") {
          const n = Number(e.key);
          if (n >= 1 && n <= 4) {
            const btns = this.elDialOptions.querySelectorAll(".dial-opt");
            const btn = btns[n - 1];
            if (btn && !btn.disabled) btn.click();
          }
        }
      });
    }
    getCurrentCase() {
      return CASES[this.caseIndex];
    }
    getCurrentClue() {
      const c = this.getCurrentCase();
      return c.clues[this.clueOrder[this.cluePos]];
    }
    loadCase(index, shuffleClues) {
      this.caseIndex = Math.max(0, Math.min(CASES.length - 1, index));
      this.save.currentCaseIndex = this.caseIndex;
      const c = this.getCurrentCase();
      this.clueOrder = c.clues.map((_, i) => i);
      if (shuffleClues && this.clueOrder.length > 1) {
        for (let i = this.clueOrder.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [this.clueOrder[i], this.clueOrder[j]] = [this.clueOrder[j], this.clueOrder[i]];
        }
      }
      this.cluePos = 0;
      this.energy = MAX_ENERGY;
      this.loadCurrentClue();
      this.callbacks.onSaveRequested(this.getSaveData());
    }
    loadCurrentClue() {
      const c = this.getCurrentCase();
      const clue = this.getCurrentClue();
      this.phase = "highlight";
      this.isDragging = false;
      this.dragStartIdx = null;
      this.dragEndIdx = null;
      this.tapAnchorIdx = null;
      this.fx.clearClueThread();
      this.elManuscriptCard.classList.remove("clue-found");
      this.elDialPanel.classList.remove("active");
      const rawWords = clue.paragraph.split(/\s+/);
      const clueWords = clue.cluePhrase.split(/\s+/).map((w) => this.normalizeWord(w));
      const targetNorm = this.normalizeWord(clue.targetWord);
      this.tokens = rawWords.map((raw, index) => ({
        index,
        raw,
        clean: this.normalizeWord(raw),
        isTarget: false,
        isClue: false
      }));
      this.targetTokenIdx = this.tokens.findIndex((t) => t.clean === targetNorm);
      if (this.targetTokenIdx >= 0) {
        this.tokens[this.targetTokenIdx].isTarget = true;
      }
      this.clueStartIdx = -1;
      this.clueEndIdx = -1;
      for (let i = 0; i <= this.tokens.length - clueWords.length; i++) {
        let match = true;
        for (let j = 0; j < clueWords.length; j++) {
          if (this.tokens[i + j].clean !== clueWords[j]) {
            match = false;
            break;
          }
        }
        if (match) {
          this.clueStartIdx = i;
          this.clueEndIdx = i + clueWords.length - 1;
          for (let j = i; j <= this.clueEndIdx; j++) {
            this.tokens[j].isClue = true;
          }
          break;
        }
      }
      this.currentOptions = [...clue.options];
      for (let i = this.currentOptions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.currentOptions[i], this.currentOptions[j]] = [this.currentOptions[j], this.currentOptions[i]];
      }
      this.updateHUD();
      this.elManuscriptTag.textContent = `${c.exhibitLabel} \xB7 Word ${this.cluePos + 1} of ${c.clues.length}`;
      this.elStepBanner.textContent = "Step 1: Highlight the context-clue phrase";
      this.elStepBanner.className = "step-banner";
      this.setHint(
        "Sweep your amber lens across (or tap start & end of) the signal phrase that reveals the faded word.",
        "normal"
      );
      this.elBtnCheckClue.disabled = true;
      this.renderParagraph();
      this.renderDial(false);
      this.setNeedleAngle(-55);
    }
    normalizeWord(s) {
      return s.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "");
    }
    renderParagraph() {
      this.elParagraphBox.innerHTML = "";
      this.tokens.forEach((tok, i) => {
        const span = document.createElement("span");
        span.className = "word-tok";
        span.dataset.idx = String(i);
        span.textContent = tok.raw;
        if (tok.isTarget) {
          span.classList.add("faded-target");
          span.title = "Faded mystery word";
        }
        this.elParagraphBox.appendChild(span);
        if (i < this.tokens.length - 1) {
          this.elParagraphBox.appendChild(document.createTextNode(" "));
        }
      });
    }
    tokenIndexFromPoint(x, y) {
      const el = document.elementFromPoint(x, y);
      if (!el || !el.classList.contains("word-tok")) return null;
      const idx = Number(el.dataset.idx);
      return Number.isFinite(idx) ? idx : null;
    }
    renderSelectionVisual() {
      const spans = this.elParagraphBox.querySelectorAll(".word-tok");
      const hasRange = this.dragStartIdx !== null && this.dragEndIdx !== null;
      const minI = hasRange ? Math.min(this.dragStartIdx, this.dragEndIdx) : -1;
      const maxI = hasRange ? Math.max(this.dragStartIdx, this.dragEndIdx) : -1;
      spans.forEach((s, idx) => {
        s.classList.remove("selected", "anchor-start");
        if (idx === this.targetTokenIdx) return;
        if (this.tapAnchorIdx === idx) {
          s.classList.add("anchor-start");
        } else if (hasRange && idx >= minI && idx <= maxI) {
          s.classList.add("selected");
        }
      });
      this.elBtnCheckClue.disabled = !(hasRange && maxI >= minI && this.phase === "highlight");
    }
    submitCurrentSelection() {
      if (this.phase !== "highlight") return;
      if (this.dragStartIdx === null || this.dragEndIdx === null) return;
      const minI = Math.min(this.dragStartIdx, this.dragEndIdx);
      const maxI = Math.max(this.dragStartIdx, this.dragEndIdx);
      const rect = this.elParagraphBox.getBoundingClientRect();
      this.evaluateHighlightRange(minI, maxI, rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
    evaluateHighlightRange(minI, maxI, px, py) {
      if (this.phase !== "highlight") return;
      const selIndices = [];
      for (let i = minI; i <= maxI; i++) {
        if (i !== this.targetTokenIdx) selIndices.push(i);
      }
      const clueLen = this.clueEndIdx - this.clueStartIdx + 1;
      let overlap = 0;
      let extra = 0;
      for (const idx of selIndices) {
        if (idx >= this.clueStartIdx && idx <= this.clueEndIdx) overlap++;
        else extra++;
      }
      const ratio = clueLen > 0 ? overlap / clueLen : 0;
      const isMatch = ratio >= 0.65 && overlap >= Math.min(2, clueLen) && extra <= 3;
      if (isMatch) {
        this.onCorrectHighlight();
      } else {
        this.onWrongHighlight(selIndices, px, py);
      }
    }
    onCorrectHighlight() {
      this.phase = "dial";
      this.fx.setPointer(-200, -200, false);
      this.audio.playSfx("ink_scratch");
      navigator.vibrate?.(18);
      const clue = this.getCurrentClue();
      this.elManuscriptCard.classList.add("clue-found");
      this.elBtnCheckClue.disabled = true;
      const spans = this.elParagraphBox.querySelectorAll(".word-tok");
      spans.forEach((s, idx) => {
        s.classList.remove("selected", "anchor-start", "clue-wrong");
        if (idx >= this.clueStartIdx && idx <= this.clueEndIdx) {
          s.classList.add("clue-correct");
        }
      });
      const targetSpan = spans[this.targetTokenIdx];
      const clueMidSpan = spans[Math.floor((this.clueStartIdx + this.clueEndIdx) / 2)];
      if (targetSpan && clueMidSpan) {
        const r1 = clueMidSpan.getBoundingClientRect();
        const r2 = targetSpan.getBoundingClientRect();
        this.fx.setClueThread(
          r1.left + r1.width / 2,
          r1.top + r1.height / 2,
          r2.left + r2.width / 2,
          r2.top + r2.height / 2
        );
      }
      this.elStepBanner.textContent = "Step 2: Pick the matching meaning on the dial";
      this.elStepBanner.className = "step-banner phase-dial";
      this.setHint(
        `Clue spotted! (${clue.clueType} clue) \u2014 Now select the matching meaning on the Meaning Dial.`,
        "success"
      );
      this.elDialPanel.classList.add("active");
      this.renderDial(true);
      this.setNeedleAngle(0);
    }
    onWrongHighlight(selIndices, px, py) {
      this.audio.playSfx("smudge");
      navigator.vibrate?.(35);
      this.fx.spawnInkSmudge(px, py, false);
      const spans = this.elParagraphBox.querySelectorAll(".word-tok");
      selIndices.forEach((idx) => spans[idx]?.classList.add("clue-wrong"));
      this.elManuscriptCard.classList.remove("shake");
      void this.elManuscriptCard.offsetWidth;
      this.elManuscriptCard.classList.add("shake");
      setTimeout(() => {
        spans.forEach((s) => s.classList.remove("selected", "clue-wrong", "anchor-start"));
      }, 420);
      this.dragStartIdx = null;
      this.dragEndIdx = null;
      this.tapAnchorIdx = null;
      this.elBtnCheckClue.disabled = true;
      this.drainEnergy('Not the clue phrase! Look for signal words like "meaning", "such as", "unlike", or "or".');
    }
    renderDial(unlocked) {
      const clue = this.getCurrentClue();
      this.elDialOptions.innerHTML = "";
      if (unlocked) {
        this.elClueTypePill.textContent = `${clue.clueType.toUpperCase()} CLUE`;
        this.elClueTypePill.classList.remove("locked");
        this.elDialSub.textContent = "1 distractor eliminated! Choose the true meaning:";
      } else {
        this.elClueTypePill.textContent = "LOCKED";
        this.elClueTypePill.classList.add("locked");
        this.elDialSub.textContent = "Highlight the clue phrase first to narrow the dial";
      }
      const letters = ["A", "B", "C", "D"];
      const angles = [-40, -12, 16, 44];
      this.currentOptions.forEach((opt, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dial-opt";
        if (!unlocked) {
          btn.classList.add("locked-dim");
          btn.disabled = true;
        } else if (opt.eliminatedOnNarrow) {
          btn.classList.add("eliminated");
          btn.disabled = true;
        }
        btn.innerHTML = `<span class="dial-opt-letter">${letters[i]}</span><span>${opt.text}</span>`;
        btn.addEventListener("click", () => {
          if (this.phase !== "dial" || btn.disabled) return;
          this.audio.playSfx("brass_click");
          this.setNeedleAngle(angles[i]);
          if (opt.correct) {
            btn.classList.add("correct-pick");
            this.onCorrectDialPick(btn);
          } else {
            btn.classList.add("wrong-pick");
            btn.disabled = true;
            this.audio.playSfx("smudge", 1.08);
            const r = btn.getBoundingClientRect();
            this.fx.spawnInkSmudge(r.left + r.width / 2, r.top + r.height / 2, false);
            this.drainEnergy("That meaning does not match the highlighted clue phrase. Try another option!");
          }
        });
        this.elDialOptions.appendChild(btn);
      });
    }
    onCorrectDialPick(btn) {
      this.phase = "card";
      const clue = this.getCurrentClue();
      const spans = this.elParagraphBox.querySelectorAll(".word-tok");
      spans[this.targetTokenIdx]?.classList.add("restored");
      const points = 100 + Math.round(this.energy * 0.5);
      this.save.score += points;
      if (this.save.score > this.save.highScore) {
        this.save.highScore = this.save.score;
      }
      this.energy = Math.min(MAX_ENERGY, this.energy + SOLVE_RECHARGE);
      if (!this.save.unlockedWords.includes(clue.id)) {
        this.save.unlockedWords.push(clue.id);
      }
      this.updateHUD();
      this.callbacks.onSaveRequested(this.getSaveData());
      const r = btn.getBoundingClientRect();
      this.fx.spawnGoldenBurst(r.left + r.width / 2, r.top + r.height / 2, 26);
      this.audio.playSfx("chime");
      navigator.vibrate?.(25);
      this.showDefinitionCard(clue);
    }
    showDefinitionCard(clue) {
      const col = clue.iconIndex % 4;
      const row = Math.floor(clue.iconIndex / 4);
      this.elDefIcon.style.backgroundPosition = `${col / 3 * 100}% ${row / 3 * 100}%`;
      this.elDefTypeBadge.textContent = `${clue.clueType.toUpperCase()} CLUE`;
      this.elDefWord.textContent = clue.word;
      this.elDefPos.textContent = clue.partOfSpeech;
      const correctOpt = clue.options.find((o) => o.correct);
      this.elDefMeaning.textContent = correctOpt ? correctOpt.text : "";
      this.elDefClueBox.innerHTML = `<strong>Clue Phrase:</strong> "${clue.cluePhrase}"<br>${clue.explanation}`;
      this.elOverlayDef.classList.remove("hidden");
    }
    advanceAfterCard() {
      const c = this.getCurrentCase();
      this.fx.clearClueThread();
      if (this.cluePos + 1 < c.clues.length) {
        this.cluePos++;
        this.loadCurrentClue();
        return;
      }
      this.phase = "case_complete";
      if (!this.save.completedCases.includes(c.id)) {
        this.save.completedCases.push(c.id);
      }
      if (!this.save.unlockedUpgrades.includes(c.upgrade.id)) {
        this.save.unlockedUpgrades.push(c.upgrade.id);
      }
      this.save.score += 250;
      if (this.save.score > this.save.highScore) {
        this.save.highScore = this.save.score;
      }
      this.callbacks.onUpgradesChanged(this.save.unlockedUpgrades);
      this.fx.setGilded(this.save.unlockedUpgrades.includes("gilded_lens"));
      this.callbacks.onSaveRequested(this.getSaveData());
      this.updateHUD();
      this.audio.playSfx("case_solved");
      this.fx.spawnGoldenBurst(window.innerWidth / 2, window.innerHeight / 2, 36);
      this.elUpgradeImg.src = c.upgrade.spritePath;
      this.elCaseDoneTitle.textContent = `Case ${c.caseNumber} Solved!`;
      this.elUpgradeName.textContent = `Office Upgrade: ${c.upgrade.name}`;
      this.elUpgradeDesc.textContent = c.upgrade.description;
      this.elBtnNextCase.textContent = this.caseIndex + 1 < CASES.length ? `Start Case ${this.caseIndex + 2}` : "Replay from Case 1";
      this.elOverlayCaseDone.classList.remove("hidden");
    }
    drainEnergy(errorMsg) {
      this.energy = Math.max(0, this.energy - WRONG_PENALTY);
      this.updateHUD();
      this.setHint(errorMsg, "error");
      if (this.energy <= 0) {
        this.phase = "smudged";
        this.screen = "gameover";
        this.fx.clearClueThread();
        this.fx.setPointer(-200, -200, false);
        this.fx.spawnInkSmudge(window.innerWidth / 2, window.innerHeight / 2, true);
        this.elOverlaySmudge.classList.remove("hidden");
      }
    }
    openScrapbook() {
      this.elUpgradesStrip.innerHTML = "";
      CASES.forEach((c) => {
        const unlocked = this.save.unlockedUpgrades.includes(c.upgrade.id);
        const chip = document.createElement("span");
        chip.className = `upgrade-chip${unlocked ? "" : " locked"}`;
        chip.textContent = unlocked ? `\u2713 ${c.upgrade.name}` : `\u{1F512} Case ${c.caseNumber}: ${c.upgrade.name}`;
        this.elUpgradesStrip.appendChild(chip);
      });
      this.elScrapbookCountLabel.textContent = `Unlocked Definition Cards (${this.save.unlockedWords.length} / ${ALL_CLUES.length})`;
      this.elScrapbookGrid.innerHTML = "";
      ALL_CLUES.forEach((clue) => {
        const unlocked = this.save.unlockedWords.includes(clue.id);
        const card = document.createElement("div");
        card.className = `scrap-card${unlocked ? "" : " locked"}`;
        if (unlocked) {
          const col = clue.iconIndex % 4;
          const row = Math.floor(clue.iconIndex / 4);
          const correctOpt = clue.options.find((o) => o.correct);
          card.innerHTML = `
          <div class="scrap-thumb">
            <div class="sprite-icon" style="background-position:${col / 3 * 100}% ${row / 3 * 100}%"></div>
          </div>
          <div class="scrap-word">${clue.word}</div>
          <span class="clue-type-pill" style="font-size:10px;padding:2px 7px;color:#5e3c0e;background:rgba(245,166,35,0.22);">${clue.clueType}</span>
          <div class="scrap-def">${correctOpt?.text ?? ""}</div>
        `;
        } else {
          card.innerHTML = `
          <div class="scrap-thumb">?</div>
          <div class="scrap-word">Faded Entry</div>
          <div class="scrap-def">Solve more manuscript clues to restore this card.</div>
        `;
        }
        this.elScrapbookGrid.appendChild(card);
      });
      this.elOverlayScrapbook.classList.remove("hidden");
    }
    openCaseSelector() {
      this.elCaseList.innerHTML = "";
      CASES.forEach((c, idx) => {
        const done = this.save.completedCases.includes(c.id);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `case-item-btn${idx === this.caseIndex ? " active" : ""}`;
        btn.innerHTML = `
        <span style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#8a5d1c;font-weight:700;">
          Case ${c.caseNumber} ${done ? "\xB7 \u2713 Solved" : ""}
        </span>
        <span style="font-family:'Spectral',serif;font-weight:700;font-size:18px;color:#26160a;">${c.title}</span>
        <span style="font-size:12.5px;color:#5b432b;">Reward: ${c.upgrade.name}</span>
      `;
        btn.addEventListener("click", () => {
          this.audio.playSfx("page_turn");
          this.elOverlayCases.classList.add("hidden");
          this.elOverlaySmudge.classList.add("hidden");
          this.screen = "playing";
          this.loadCase(idx, false);
        });
        this.elCaseList.appendChild(btn);
      });
      this.elOverlayCases.classList.remove("hidden");
    }
    setNeedleAngle(deg) {
      this.elBrassNeedle.style.transform = `translate(-50%, -85%) rotate(${deg}deg)`;
    }
    setHint(msg, tone) {
      this.elHintMsg.textContent = msg;
      this.elHintMsg.className = `hint-msg${tone === "normal" ? "" : ` ${tone}`}`;
    }
    updateHUD() {
      const c = this.getCurrentCase();
      this.elCaseKicker.textContent = `Case ${c.caseNumber} of ${CASES.length} \xB7 Clue ${this.cluePos + 1}/${c.clues.length}`;
      this.elCaseName.textContent = c.title;
      this.elEnergyFill.style.width = `${this.energy}%`;
      this.elEnergyFill.classList.toggle("low", this.energy <= 25);
      this.elEnergyVal.textContent = `${this.energy}%`;
      this.elScore.textContent = `Score: ${this.save.score}`;
      this.elBtnScrapbook.textContent = `Journal (${this.save.unlockedWords.length}/${ALL_CLUES.length})`;
    }
    updateMuteButton() {
      this.elBtnMute.textContent = this.audio.isMuted() ? "\u{1F507}" : "\u{1F50A}";
    }
    // Deterministic debug hooks for automated playtests
    debugHighlightCorrect() {
      if (this.screen === "title") this.startGame();
      if (this.phase === "highlight") {
        this.onCorrectHighlight();
      }
    }
    debugPickCorrectDial() {
      if (this.phase !== "dial") return;
      const idx = this.currentOptions.findIndex((o) => o.correct);
      const btns = this.elDialOptions.querySelectorAll(".dial-opt");
      if (idx >= 0 && btns[idx]) {
        btns[idx].click();
      }
    }
    debugTriggerWrong() {
      if (this.screen === "title") this.startGame();
      if (this.phase === "highlight") {
        this.onWrongHighlight([0], window.innerWidth * 0.4, window.innerHeight * 0.45);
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
  var GameAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.72,
        muteStorageKey: "faded_ink_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/bgm_mystery.mp3",
          ink_scratch: "assets/audio/sfx_ink_scratch.wav",
          smudge: "assets/audio/sfx_smudge.wav",
          brass_click: "assets/audio/sfx_brass_click.wav",
          chime: "assets/audio/sfx_chime.wav",
          case_solved: "assets/audio/sfx_case_solved.wav",
          page_turn: "assets/audio/sfx_page_turn.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      try {
        this.audio.unlock();
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
        }
      } catch {
      }
    }
    playSfx(name, rate = 1) {
      try {
        this.audio.unlock();
        this.audio.playSfx(name, { rate, jitter: 0.04 });
      } catch {
      }
    }
    toggleMute() {
      const next = !this.audio.isMuted();
      this.audio.setMuted(next);
      return next;
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/storage.ts
  var SAVE_KEY = "faded_ink_save_v1";
  var HIGH_SCORE_KEY = "faded_ink_high_score";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    score: 0,
    highScore: 0,
    unlockedWords: [],
    completedCases: [],
    unlockedUpgrades: [],
    currentCaseIndex: 0
  };
  var VALID_UPGRADES = /* @__PURE__ */ new Set([
    "brass_lamp",
    "inkwell_quill",
    "pocket_watch",
    "gilded_lens",
    "wax_seal"
  ]);
  async function loadGameSave() {
    const raw = await loadState(SAVE_KEY, null);
    const highRaw = await loadState(HIGH_SCORE_KEY, 0);
    const base = structuredClone(DEFAULT_SAVE);
    if (!raw || typeof raw !== "object") {
      base.highScore = Number.isFinite(highRaw) ? Math.max(0, highRaw) : 0;
      return base;
    }
    const caseIdx = Number.isFinite(raw.currentCaseIndex) ? Math.max(0, Math.min(CASES.length - 1, Math.floor(raw.currentCaseIndex))) : 0;
    return {
      schemaVersion: 1,
      score: Number.isFinite(raw.score) ? Math.max(0, Math.floor(raw.score)) : 0,
      highScore: Math.max(
        Number.isFinite(raw.highScore) ? Math.max(0, Math.floor(raw.highScore)) : 0,
        Number.isFinite(highRaw) ? Math.max(0, Math.floor(highRaw)) : 0
      ),
      unlockedWords: Array.isArray(raw.unlockedWords) ? raw.unlockedWords.filter((w) => typeof w === "string") : [],
      completedCases: Array.isArray(raw.completedCases) ? raw.completedCases.filter((c) => typeof c === "string") : [],
      unlockedUpgrades: Array.isArray(raw.unlockedUpgrades) ? raw.unlockedUpgrades.filter((u) => VALID_UPGRADES.has(u)) : [],
      currentCaseIndex: caseIdx
    };
  }
  async function persistGameSave(data) {
    await saveState(SAVE_KEY, data);
    await saveState(HIGH_SCORE_KEY, data.highScore);
  }
  function bindAutoSave(getSnapshot) {
    return registerAutoSave(
      () => {
        const snap = getSnapshot();
        return {
          [SAVE_KEY]: snap,
          [HIGH_SCORE_KEY]: snap.highScore
        };
      },
      { intervalMs: 1e4 }
    );
  }

  // src/main.ts
  async function boot() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    } catch {
    }
    const audio = new GameAudio();
    void audio.init();
    const saveData = await loadGameSave();
    const fxCanvas = document.getElementById("fx-canvas");
    const fx = new OverlayFX(fxCanvas);
    const deskScene = new DeskScene();
    let paused = false;
    const ui = new DeskUI(saveData, audio, fx, {
      onUpgradesChanged: (upgrades) => {
        deskScene.syncUpgrades(upgrades);
      },
      onSaveRequested: (data) => {
        void persistGameSave(data);
      }
    });
    bindAutoSave(() => ui.getSaveData());
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "phaser-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1a1009",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [deskScene]
    });
    phaserGame.events.once("ready", () => {
      const canvas = phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    let lastTs = performance.now();
    const tickFx = (ts) => {
      const dt = Math.min(0.05, Math.max(1e-3, (ts - lastTs) / 1e3));
      lastTs = ts;
      if (!paused) {
        fx.step(dt);
      }
      requestAnimationFrame(tickFx);
    };
    requestAnimationFrame(tickFx);
    const handle = {
      get state() {
        return ui.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          deskScene.stepSim(dt);
          fx.step(dt);
        }
      },
      pause() {
        paused = true;
        phaserGame.scene.pause("DeskScene");
      },
      resume() {
        paused = false;
        phaserGame.scene.resume("DeskScene");
      },
      startGame() {
        ui.startGame();
      },
      debugHighlightCorrect() {
        ui.debugHighlightCorrect();
      },
      debugPickCorrectDial() {
        ui.debugPickCorrectDial();
      },
      debugTriggerWrong() {
        ui.debugTriggerWrong();
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXJlY3U3NC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvRGVza1NjZW5lLnRzIiwgIi4uL3NyYy9meC9PdmVybGF5RlgudHMiLCAiLi4vc3JjL2RhdGEvY2FzZXMudHMiLCAiLi4vc3JjL3VpL0Rlc2tVSS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zdG9yYWdlLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IERlc2tTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Rlc2tTY2VuZSc7XG5pbXBvcnQgeyBPdmVybGF5RlggfSBmcm9tICcuL2Z4L092ZXJsYXlGWCc7XG5pbXBvcnQgeyBEZXNrVUkgfSBmcm9tICcuL3VpL0Rlc2tVSSc7XG5pbXBvcnQgeyBHYW1lQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IGJpbmRBdXRvU2F2ZSwgbG9hZEdhbWVTYXZlLCBwZXJzaXN0R2FtZVNhdmUgfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHsgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgT0ZMIGZvbnRzIHNvIHR5cG9ncmFwaHkgaXMgc2hhcnAgb24gZmlyc3QgZnJhbWVcbiAgdHJ5IHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICBdKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gQ29udGludWUgZXZlbiBpZiBGb250RmFjZVNldCByZWplY3RzXG4gIH1cblxuICBjb25zdCBhdWRpbyA9IG5ldyBHYW1lQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5pbml0KCk7XG5cbiAgY29uc3Qgc2F2ZURhdGEgPSBhd2FpdCBsb2FkR2FtZVNhdmUoKTtcbiAgY29uc3QgZnhDYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZngtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gIGNvbnN0IGZ4ID0gbmV3IE92ZXJsYXlGWChmeENhbnZhcyk7XG5cbiAgY29uc3QgZGVza1NjZW5lID0gbmV3IERlc2tTY2VuZSgpO1xuICBsZXQgcGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3QgdWkgPSBuZXcgRGVza1VJKHNhdmVEYXRhLCBhdWRpbywgZngsIHtcbiAgICBvblVwZ3JhZGVzQ2hhbmdlZDogKHVwZ3JhZGVzKSA9PiB7XG4gICAgICBkZXNrU2NlbmUuc3luY1VwZ3JhZGVzKHVwZ3JhZGVzKTtcbiAgICB9LFxuICAgIG9uU2F2ZVJlcXVlc3RlZDogKGRhdGEpID0+IHtcbiAgICAgIHZvaWQgcGVyc2lzdEdhbWVTYXZlKGRhdGEpO1xuICAgIH0sXG4gIH0pO1xuXG4gIGJpbmRBdXRvU2F2ZSgoKSA9PiB1aS5nZXRTYXZlRGF0YSgpKTtcblxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdwaGFzZXItcm9vdCcsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxYTEwMDknLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtkZXNrU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgcGhhc2VyR2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gcGhhc2VyR2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIERyaXZlIE92ZXJsYXlGWCBpbiBsb2Nrc3RlcCB3aXRoIHJBRlxuICBsZXQgbGFzdFRzID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gIGNvbnN0IHRpY2tGeCA9ICh0czogbnVtYmVyKSA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLjAwMSwgKHRzIC0gbGFzdFRzKSAvIDEwMDApKTtcbiAgICBsYXN0VHMgPSB0cztcbiAgICBpZiAoIXBhdXNlZCkge1xuICAgICAgZnguc3RlcChkdCk7XG4gICAgfVxuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrRngpO1xuICB9O1xuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGlja0Z4KTtcblxuICAvLyBFeHBvc2UgdHlwZWQgd2luZG93LmdhbWUgaGFuZGxlIGZvciBkZXRlcm1pbmlzdGljIHZlcmlmaWNhdGlvbiAmIGRlYnVnZ2luZ1xuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHVpLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBkZXNrU2NlbmUuc3RlcFNpbShkdCk7XG4gICAgICAgIGZ4LnN0ZXAoZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBwYXVzZWQgPSB0cnVlO1xuICAgICAgcGhhc2VyR2FtZS5zY2VuZS5wYXVzZSgnRGVza1NjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBwYXVzZWQgPSBmYWxzZTtcbiAgICAgIHBoYXNlckdhbWUuc2NlbmUucmVzdW1lKCdEZXNrU2NlbmUnKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIHVpLnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgZGVidWdIaWdobGlnaHRDb3JyZWN0KCkge1xuICAgICAgdWkuZGVidWdIaWdobGlnaHRDb3JyZWN0KCk7XG4gICAgfSxcbiAgICBkZWJ1Z1BpY2tDb3JyZWN0RGlhbCgpIHtcbiAgICAgIHVpLmRlYnVnUGlja0NvcnJlY3REaWFsKCk7XG4gICAgfSxcbiAgICBkZWJ1Z1RyaWdnZXJXcm9uZygpIHtcbiAgICAgIHVpLmRlYnVnVHJpZ2dlcldyb25nKCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgT2ZmaWNlVXBncmFkZUlkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgRHVzdE1vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgRGVza1NjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZ0ltYWdlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGxhbXBQcm9wPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGlua3dlbGxQcm9wPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHdhdGNoUHJvcD86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzZWFsUHJvcD86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsYW1wR2xvdz86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkdXN0R2Z4PzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGR1c3RNb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIHVubG9ja2VkVXBncmFkZXMgPSBuZXcgU2V0PE9mZmljZVVwZ3JhZGVJZD4oKTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIG9uUmVhZHlDYj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdEZXNrU2NlbmUnIH0pO1xuICB9XG5cbiAgc2V0T25SZWFkeShjYjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHRoaXMub25SZWFkeUNiID0gY2I7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGVza19iZycsICdhc3NldHMvYmFja2dyb3VuZHMvZGVza19iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Byb3BfbGFtcCcsICdhc3NldHMvc3ByaXRlcy9icmFzc19sYW1wLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJvcF9pbmt3ZWxsJywgJ2Fzc2V0cy9zcHJpdGVzL2lua3dlbGxfcXVpbGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcm9wX3dhdGNoJywgJ2Fzc2V0cy9zcHJpdGVzL3BvY2tldF93YXRjaC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Byb3Bfc2VhbCcsICdhc3NldHMvc3ByaXRlcy93YXhfc2VhbC5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdkZXNrX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIFdhcm0gZW1lcmFsZC1nb2xkIGxhbXAgZ2xvdyBwb29sIChhY3RpdmF0ZXMgd2hlbiBicmFzc19sYW1wIGlzIHVubG9ja2VkKVxuICAgIHRoaXMubGFtcEdsb3cgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgLy8gT2ZmaWNlIHVwZ3JhZGUgcHJvcHMgcGxhY2VkIGluIHRoZSBvdXRlciBjb3JuZXJzIG9mIHRoZSB3YWxudXQgZGVza1xuICAgIHRoaXMubGFtcFByb3AgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncHJvcF9sYW1wJykuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoNCkuc2V0QW5nbGUoLTEyKTtcbiAgICB0aGlzLmlua3dlbGxQcm9wID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3Byb3BfaW5rd2VsbCcpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDQpLnNldEFuZ2xlKDgpO1xuICAgIHRoaXMud2F0Y2hQcm9wID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3Byb3Bfd2F0Y2gnKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCg0KS5zZXRBbmdsZSgtMTApO1xuICAgIHRoaXMuc2VhbFByb3AgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncHJvcF9zZWFsJykuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoNCkuc2V0QW5nbGUoNik7XG5cbiAgICB0aGlzLmR1c3RHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuICAgIHRoaXMuaW5pdER1c3RNb3Rlcyh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zeW5jVXBncmFkZXMoQXJyYXkuZnJvbSh0aGlzLnVubG9ja2VkVXBncmFkZXMpKTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChzaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dChzaXplLndpZHRoLCBzaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMub25SZWFkeUNiKSB7XG4gICAgICB0aGlzLm9uUmVhZHlDYigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaW5pdER1c3RNb3Rlcyh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZHVzdE1vdGVzID0gW107XG4gICAgY29uc3QgY291bnQgPSAyNjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIHRoaXMuZHVzdE1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogdyxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIGgsXG4gICAgICAgIHZ4OiA0ICsgTWF0aC5yYW5kb20oKSAqIDgsXG4gICAgICAgIHZ5OiAtMiArIE1hdGgucmFuZG9tKCkgKiA1LFxuICAgICAgICByOiAxLjIgKyBNYXRoLnJhbmRvbSgpICogMi4xLFxuICAgICAgICBhbHBoYTogMC4xNCArIE1hdGgucmFuZG9tKCkgKiAwLjI4LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdJbWFnZSkgcmV0dXJuO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpO1xuICAgIGNvbnN0IHNjYWxlWCA9IHcgLyB0aGlzLmJnSW1hZ2Uud2lkdGg7XG4gICAgY29uc3Qgc2NhbGVZID0gaCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQ7XG4gICAgY29uc3QgY292ZXJTY2FsZSA9IE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoY292ZXJTY2FsZSk7XG5cbiAgICBjb25zdCBwcm9wU2NhbGUgPSBNYXRoLm1heCgwLjI4LCBNYXRoLm1pbigwLjU2LCBNYXRoLm1pbih3LCBoKSAvIDE0MjApKTtcbiAgICBjb25zdCBtYXJnaW5YID0gTWF0aC5tYXgoNDQsIHcgKiAwLjA2KTtcbiAgICBjb25zdCBtYXJnaW5Ub3AgPSBNYXRoLm1heCg4MiwgaCAqIDAuMTYpO1xuICAgIGNvbnN0IG1hcmdpbkJvdHRvbSA9IE1hdGgubWF4KDQ2LCBoICogMC4xKTtcblxuICAgIHRoaXMubGFtcFByb3A/LnNldFBvc2l0aW9uKG1hcmdpblgsIG1hcmdpblRvcCkuc2V0U2NhbGUocHJvcFNjYWxlICogMS4xNSk7XG4gICAgdGhpcy5pbmt3ZWxsUHJvcD8uc2V0UG9zaXRpb24obWFyZ2luWCArIDgsIGggLSBtYXJnaW5Cb3R0b20pLnNldFNjYWxlKHByb3BTY2FsZSAqIDEuMCk7XG4gICAgdGhpcy53YXRjaFByb3A/LnNldFBvc2l0aW9uKHcgLSBtYXJnaW5YLCBtYXJnaW5Ub3AgKyAxMikuc2V0U2NhbGUocHJvcFNjYWxlICogMC45Mik7XG4gICAgdGhpcy5zZWFsUHJvcD8uc2V0UG9zaXRpb24odyAtIG1hcmdpblgsIGggLSBtYXJnaW5Cb3R0b20pLnNldFNjYWxlKHByb3BTY2FsZSAqIDAuODQpO1xuXG4gICAgdGhpcy5yZWRyYXdMYW1wR2xvdyh3LCBoKTtcbiAgfVxuXG4gIHN5bmNVcGdyYWRlcyh1cGdyYWRlczogT2ZmaWNlVXBncmFkZUlkW10pOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja2VkVXBncmFkZXMgPSBuZXcgU2V0KHVwZ3JhZGVzKTtcbiAgICBjb25zdCBoYXNMYW1wID0gdGhpcy51bmxvY2tlZFVwZ3JhZGVzLmhhcygnYnJhc3NfbGFtcCcpO1xuICAgIGNvbnN0IGhhc0lua3dlbGwgPSB0aGlzLnVubG9ja2VkVXBncmFkZXMuaGFzKCdpbmt3ZWxsX3F1aWxsJyk7XG4gICAgY29uc3QgaGFzV2F0Y2ggPSB0aGlzLnVubG9ja2VkVXBncmFkZXMuaGFzKCdwb2NrZXRfd2F0Y2gnKTtcbiAgICBjb25zdCBoYXNTZWFsID0gdGhpcy51bmxvY2tlZFVwZ3JhZGVzLmhhcygnd2F4X3NlYWwnKTtcblxuICAgIC8vIEJlZm9yZSB1bmxvY2ssIHNob3cgc3VidGxlIGdob3N0ZWQgc2lsaG91ZXR0ZXMgb24gdGhlIGRlc2sgZWRnZXM7IGFmdGVyIHVubG9jaywgZnVsbCB2aWJyYW50IHByb3BzIVxuICAgIGlmICh0aGlzLmxhbXBQcm9wKSB7XG4gICAgICB0aGlzLmxhbXBQcm9wLnNldEFscGhhKGhhc0xhbXAgPyAxIDogMC4yNCk7XG4gICAgICBpZiAoIWhhc0xhbXApIHRoaXMubGFtcFByb3Auc2V0VGludCgweDNhMmExZCk7XG4gICAgICBlbHNlIHRoaXMubGFtcFByb3AuY2xlYXJUaW50KCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmlua3dlbGxQcm9wKSB7XG4gICAgICB0aGlzLmlua3dlbGxQcm9wLnNldEFscGhhKGhhc0lua3dlbGwgPyAxIDogMC4xOCk7XG4gICAgICBpZiAoIWhhc0lua3dlbGwpIHRoaXMuaW5rd2VsbFByb3Auc2V0VGludCgweDNhMmExZCk7XG4gICAgICBlbHNlIHRoaXMuaW5rd2VsbFByb3AuY2xlYXJUaW50KCk7XG4gICAgfVxuICAgIGlmICh0aGlzLndhdGNoUHJvcCkge1xuICAgICAgdGhpcy53YXRjaFByb3Auc2V0QWxwaGEoaGFzV2F0Y2ggPyAxIDogMC4xOCk7XG4gICAgICBpZiAoIWhhc1dhdGNoKSB0aGlzLndhdGNoUHJvcC5zZXRUaW50KDB4M2EyYTFkKTtcbiAgICAgIGVsc2UgdGhpcy53YXRjaFByb3AuY2xlYXJUaW50KCk7XG4gICAgfVxuICAgIGlmICh0aGlzLnNlYWxQcm9wKSB7XG4gICAgICB0aGlzLnNlYWxQcm9wLnNldEFscGhhKGhhc1NlYWwgPyAxIDogMC4xNik7XG4gICAgICBpZiAoIWhhc1NlYWwpIHRoaXMuc2VhbFByb3Auc2V0VGludCgweDNhMmExZCk7XG4gICAgICBlbHNlIHRoaXMuc2VhbFByb3AuY2xlYXJUaW50KCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NhbGUpIHtcbiAgICAgIHRoaXMucmVkcmF3TGFtcEdsb3codGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3TGFtcEdsb3codzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubGFtcEdsb3cpIHJldHVybjtcbiAgICB0aGlzLmxhbXBHbG93LmNsZWFyKCk7XG4gICAgY29uc3QgaGFzTGFtcCA9IHRoaXMudW5sb2NrZWRVcGdyYWRlcy5oYXMoJ2JyYXNzX2xhbXAnKTtcbiAgICBjb25zdCBiYXNlUmFkaXVzID0gTWF0aC5tYXgodywgaCkgKiAoaGFzTGFtcCA/IDAuNDIgOiAwLjI1KTtcbiAgICBjb25zdCBjeCA9IE1hdGgubWF4KDYwLCB3ICogMC4wOSk7XG4gICAgY29uc3QgY3kgPSBNYXRoLm1heCg4NSwgaCAqIDAuMTgpO1xuICAgIGNvbnN0IHN0ZXBzID0gNjtcbiAgICBmb3IgKGxldCBpID0gc3RlcHM7IGkgPj0gMTsgaS0tKSB7XG4gICAgICBjb25zdCByID0gKGJhc2VSYWRpdXMgKiBpKSAvIHN0ZXBzO1xuICAgICAgY29uc3QgYSA9IGhhc0xhbXAgPyAwLjA0OCAqICgxIC0gaSAvIChzdGVwcyArIDEuNSkpIDogMC4wMTggKiAoMSAtIGkgLyAoc3RlcHMgKyAxLjUpKTtcbiAgICAgIHRoaXMubGFtcEdsb3cuZmlsbFN0eWxlKGhhc0xhbXAgPyAweGZmZDI3YSA6IDB4ZTZiNDVjLCBhKTtcbiAgICAgIHRoaXMubGFtcEdsb3cuZmlsbENpcmNsZShjeCwgY3ksIHIpO1xuICAgIH1cbiAgfVxuXG4gIHN0ZXBTaW0oZHRTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdFNlYztcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgaWYgKCF0aGlzLmR1c3RHZnggfHwgdyA8PSAwIHx8IGggPD0gMCkgcmV0dXJuO1xuXG4gICAgdGhpcy5kdXN0R2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgaGFzTGFtcCA9IHRoaXMudW5sb2NrZWRVcGdyYWRlcy5oYXMoJ2JyYXNzX2xhbXAnKTtcbiAgICBjb25zdCB0aW50Q29sb3IgPSBoYXNMYW1wID8gMHhmZmU0OWMgOiAweGYyYzk3ZDtcblxuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmR1c3RNb3Rlcykge1xuICAgICAgbS54ICs9IG0udnggKiBkdFNlYztcbiAgICAgIG0ueSArPSAobS52eSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuOSArIG0ucGhhc2UpICogMy41KSAqIGR0U2VjO1xuICAgICAgaWYgKG0ueCA+IHcgKyAxMCkgbS54ID0gLTEwO1xuICAgICAgaWYgKG0ueSA+IGggKyAxMCkgbS55ID0gLTEwO1xuICAgICAgaWYgKG0ueSA8IC0xMCkgbS55ID0gaCArIDEwO1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuNiArIG0ucGhhc2UpO1xuICAgICAgdGhpcy5kdXN0R2Z4LmZpbGxTdHlsZSh0aW50Q29sb3IsIG0uYWxwaGEgKiBwdWxzZSAqIChoYXNMYW1wID8gMS4yNSA6IDAuODUpKTtcbiAgICAgIHRoaXMuZHVzdEdmeC5maWxsQ2lyY2xlKG0ueCwgbS55LCBtLnIpO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHRTZWMgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLjAwMSwgZGVsdGEgLyAxMDAwKSk7XG4gICAgdGhpcy5zdGVwU2ltKGR0U2VjKTtcbiAgfVxufVxuIiwgImludGVyZmFjZSBTcGFya2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBzdHJpbmc7XG59XG5cbmludGVyZmFjZSBJbmtCbG90IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgdGFyZ2V0UjogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBkZWNheTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQ2x1ZVRocmVhZCB7XG4gIHgxOiBudW1iZXI7XG4gIHkxOiBudW1iZXI7XG4gIHgyOiBudW1iZXI7XG4gIHkyOiBudW1iZXI7XG4gIHByb2dyZXNzOiBudW1iZXI7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIE92ZXJsYXlGWCB7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSBsZW5zSW1nOiBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGxlbnNMb2FkZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIHBvaW50ZXJYID0gLTIwMDtcbiAgcHJpdmF0ZSBwb2ludGVyWSA9IC0yMDA7XG4gIHByaXZhdGUgc21vb3RoWCA9IC0yMDA7XG4gIHByaXZhdGUgc21vb3RoWSA9IC0yMDA7XG4gIHByaXZhdGUgbGVuc1Zpc2libGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBnaWxkZWRMZW5zID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBzcGFya2xlczogU3BhcmtsZVtdID0gW107XG4gIHByaXZhdGUgYmxvdHM6IElua0Jsb3RbXSA9IFtdO1xuICBwcml2YXRlIHRocmVhZDogQ2x1ZVRocmVhZCA9IHsgeDE6IDAsIHkxOiAwLCB4MjogMCwgeTI6IDAsIHByb2dyZXNzOiAwLCBhY3RpdmU6IGZhbHNlIH07XG4gIHByaXZhdGUgdGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIGNvbnN0IGN0eCA9IGNhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGlmICghY3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0NvdWxkIG5vdCBhY3F1aXJlIDJEIGNvbnRleHQgZm9yIEZYIGNhbnZhcycpO1xuICAgIHRoaXMuY3R4ID0gY3R4O1xuXG4gICAgdGhpcy5sZW5zSW1nID0gbmV3IEltYWdlKCk7XG4gICAgdGhpcy5sZW5zSW1nLm9ubG9hZCA9ICgpID0+IHtcbiAgICAgIHRoaXMubGVuc0xvYWRlZCA9IHRydWU7XG4gICAgfTtcbiAgICB0aGlzLmxlbnNJbWcuc3JjID0gJ2Fzc2V0cy9zcHJpdGVzL2FtYmVyX2xlbnMucG5nJztcblxuICAgIHRoaXMucmVzaXplKCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplID0gKCk6IHZvaWQgPT4ge1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH07XG5cbiAgcmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IGRwciA9IE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpO1xuICAgIGNvbnN0IHcgPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICBjb25zdCBoID0gd2luZG93LmlubmVySGVpZ2h0O1xuICAgIHRoaXMuY2FudmFzLndpZHRoID0gTWF0aC5mbG9vcih3ICogZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLmZsb29yKGggKiBkcHIpO1xuICAgIHRoaXMuY3R4LnNldFRyYW5zZm9ybShkcHIsIDAsIDAsIGRwciwgMCwgMCk7XG4gIH1cblxuICBzZXRHaWxkZWQoZW5hYmxlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuZ2lsZGVkTGVucyA9IGVuYWJsZWQ7XG4gIH1cblxuICBzZXRQb2ludGVyKHg6IG51bWJlciwgeTogbnVtYmVyLCB2aXNpYmxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wb2ludGVyWCA9IHg7XG4gICAgdGhpcy5wb2ludGVyWSA9IHk7XG4gICAgaWYgKCF0aGlzLmxlbnNWaXNpYmxlICYmIHZpc2libGUpIHtcbiAgICAgIHRoaXMuc21vb3RoWCA9IHg7XG4gICAgICB0aGlzLnNtb290aFkgPSB5O1xuICAgIH1cbiAgICB0aGlzLmxlbnNWaXNpYmxlID0gdmlzaWJsZTtcbiAgfVxuXG4gIGdldFBvaW50ZXIoKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4geyB4OiBNYXRoLnJvdW5kKHRoaXMuc21vb3RoWCksIHk6IE1hdGgucm91bmQodGhpcy5zbW9vdGhZKSB9O1xuICB9XG5cbiAgc2V0Q2x1ZVRocmVhZCh4MTogbnVtYmVyLCB5MTogbnVtYmVyLCB4MjogbnVtYmVyLCB5MjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aHJlYWQgPSB7IHgxLCB5MSwgeDIsIHkyLCBwcm9ncmVzczogMCwgYWN0aXZlOiB0cnVlIH07XG4gICAgdGhpcy5zcGF3bkdvbGRlbkJ1cnN0KCh4MSArIHgyKSAvIDIsICh5MSArIHkyKSAvIDIsIDE4KTtcbiAgfVxuXG4gIGNsZWFyQ2x1ZVRocmVhZCgpOiB2b2lkIHtcbiAgICB0aGlzLnRocmVhZC5hY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnRocmVhZC5wcm9ncmVzcyA9IDA7XG4gIH1cblxuICBzcGF3bkdvbGRlbkJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudCA9IDIwKTogdm9pZCB7XG4gICAgY29uc3QgcGFsZXR0ZSA9IFsnI2ZmZTg5OScsICcjZjdiNzMzJywgJyNmZmY1ZDEnLCAnI2UwOTExZiddO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gNDAgKyBNYXRoLnJhbmRvbSgpICogMTQwO1xuICAgICAgY29uc3QgbWF4TGlmZSA9IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC41NTtcbiAgICAgIHRoaXMuc3BhcmtsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmcpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCAtIDIwLFxuICAgICAgICBsaWZlOiBtYXhMaWZlLFxuICAgICAgICBtYXhMaWZlLFxuICAgICAgICBzaXplOiAyICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgICAgY29sb3I6IHBhbGV0dGVbaSAlIHBhbGV0dGUubGVuZ3RoXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHNwYXduSW5rU211ZGdlKHg6IG51bWJlciwgeTogbnVtYmVyLCBoZWF2eSA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgY291bnQgPSBoZWF2eSA/IDEyIDogNDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHNwcmVhZCA9IGhlYXZ5ID8gMTYwIDogNDU7XG4gICAgICB0aGlzLmJsb3RzLnB1c2goe1xuICAgICAgICB4OiB4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogc3ByZWFkICogMixcbiAgICAgICAgeTogeSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIHNwcmVhZCAqIDEuNCxcbiAgICAgICAgcjogNCxcbiAgICAgICAgdGFyZ2V0UjogaGVhdnkgPyAzNCArIE1hdGgucmFuZG9tKCkgKiA1OCA6IDE0ICsgTWF0aC5yYW5kb20oKSAqIDIwLFxuICAgICAgICBhbHBoYTogaGVhdnkgPyAwLjcyIDogMC40NSxcbiAgICAgICAgZGVjYXk6IGhlYXZ5ID8gMC4yNSA6IDAuNjUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBjbGVhckJsb3RzKCk6IHZvaWQge1xuICAgIHRoaXMuYmxvdHMgPSBbXTtcbiAgfVxuXG4gIHN0ZXAoZHRTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZSArPSBkdFNlYztcbiAgICBjb25zdCB3ID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgY29uc3QgaCA9IHdpbmRvdy5pbm5lckhlaWdodDtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU21vb3RoIGFtYmVyIGxlbnMgdHJhY2tpbmdcbiAgICBjb25zdCBsZXJwID0gTWF0aC5taW4oMSwgZHRTZWMgKiAxOCk7XG4gICAgdGhpcy5zbW9vdGhYICs9ICh0aGlzLnBvaW50ZXJYIC0gdGhpcy5zbW9vdGhYKSAqIGxlcnA7XG4gICAgdGhpcy5zbW9vdGhZICs9ICh0aGlzLnBvaW50ZXJZIC0gdGhpcy5zbW9vdGhZKSAqIGxlcnA7XG5cbiAgICAvLyAxLiBJbmsgc211ZGdlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmJsb3RzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5ibG90c1tpXTtcbiAgICAgIGIuciArPSAoYi50YXJnZXRSIC0gYi5yKSAqIE1hdGgubWluKDEsIGR0U2VjICogOSk7XG4gICAgICBiLmFscGhhIC09IGIuZGVjYXkgKiBkdFNlYztcbiAgICAgIGlmIChiLmFscGhhIDw9IDAuMDEpIHtcbiAgICAgICAgdGhpcy5ibG90cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoYi54LCBiLnksIGIuciAqIDAuMTUsIGIueCwgYi55LCBiLnIpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgYHJnYmEoMjgsIDE3LCAxMSwgJHtiLmFscGhhfSlgKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNjUsIGByZ2JhKDQ4LCAyOCwgMTgsICR7Yi5hbHBoYSAqIDAuN30pYCk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg0OCwgMjgsIDE4LCAwKScpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguYXJjKGIueCwgYi55LCBiLnIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDIuIEdsb3dpbmcgZ29sZGVuIGNsdWUtbGluayB0aHJlYWQgY29ubmVjdGluZyBjbHVlIHBocmFzZSB0byBmYWRlZCB0YXJnZXQgd29yZFxuICAgIGlmICh0aGlzLnRocmVhZC5hY3RpdmUpIHtcbiAgICAgIHRoaXMudGhyZWFkLnByb2dyZXNzID0gTWF0aC5taW4oMSwgdGhpcy50aHJlYWQucHJvZ3Jlc3MgKyBkdFNlYyAqIDIuNCk7XG4gICAgICBjb25zdCB7IHgxLCB5MSwgeDIsIHkyLCBwcm9ncmVzcyB9ID0gdGhpcy50aHJlYWQ7XG4gICAgICBjb25zdCBteCA9ICh4MSArIHgyKSAvIDI7XG4gICAgICBjb25zdCBhcmNMaWZ0ID0gTWF0aC5tYXgoMzYsIE1hdGgubWluKDgyLCBNYXRoLmh5cG90KHgyIC0geDEsIHkyIC0geTEpICogMC4yNSkpO1xuICAgICAgY29uc3QgY3kgPSBNYXRoLm1pbih5MSwgeTIpIC0gYXJjTGlmdDtcblxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcblxuICAgICAgLy8gT3V0ZXIgYW1iZXIgZ2xvd1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJ3JnYmEoMjQ1LCAxNzksIDUzLCAwLjM1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMTA7XG4gICAgICB0aGlzLnN0cm9rZVBhcnRpYWxRdWFkKGN0eCwgeDEsIHkxLCBteCwgY3ksIHgyLCB5MiwgcHJvZ3Jlc3MpO1xuXG4gICAgICAvLyBDcmlzcCBnb2xkZW4gdGhyZWFkIGNvcmVcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZkODczJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgICAgdGhpcy5zdHJva2VQYXJ0aWFsUXVhZChjdHgsIHgxLCB5MSwgbXgsIGN5LCB4MiwgeTIsIHByb2dyZXNzKTtcblxuICAgICAgLy8gQW5pbWF0ZWQgdHJhdmVsaW5nIGdvbGRlbiBsaWdodCBiZWFkcyBhbG9uZyB0aGUgdGhyZWFkXG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IDM7IGsrKykge1xuICAgICAgICBjb25zdCB0ID0gKCh0aGlzLnRpbWUgKiAwLjY1ICsgayAvIDMpICUgMSkgKiBwcm9ncmVzcztcbiAgICAgICAgY29uc3QgYnggPSAoMSAtIHQpICogKDEgLSB0KSAqIHgxICsgMiAqICgxIC0gdCkgKiB0ICogbXggKyB0ICogdCAqIHgyO1xuICAgICAgICBjb25zdCBieSA9ICgxIC0gdCkgKiAoMSAtIHQpICogeTEgKyAyICogKDEgLSB0KSAqIHQgKiBjeSArIHQgKiB0ICogeTI7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjlkZSc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYyhieCwgYnksIDMuNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBFbmRwb2ludCBhbmNob3IgcGluc1xuICAgICAgZm9yIChjb25zdCBbcHgsIHB5XSBvZiBbXG4gICAgICAgIFt4MSwgeTFdLFxuICAgICAgICBbeDIsIHkyXSxcbiAgICAgIF0pIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZjdiNzMzJztcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKHB4LCBweSwgNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmY4ZGMnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMocHgsIHB5LCAyLjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgLy8gMy4gR29sZGVuIHNwYXJrbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrbGVzW2ldO1xuICAgICAgcy5saWZlIC09IGR0U2VjO1xuICAgICAgaWYgKHMubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMuc3BhcmtsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHMueCArPSBzLnZ4ICogZHRTZWM7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0U2VjO1xuICAgICAgcy52eSArPSAxMjAgKiBkdFNlYztcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1heCgwLCBzLmxpZmUgLyBzLm1heExpZmUpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGE7XG4gICAgICBjdHguZmlsbFN0eWxlID0gcy5jb2xvcjtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocy54LCBzLnksIHMuc2l6ZSAqIGEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIDQuIEFtYmVyIEhpZ2hsaWdodGVyIExlbnMgZm9sbG93aW5nIGN1cnNvciBvdmVyIG1hbnVzY3JpcHRcbiAgICBpZiAodGhpcy5sZW5zVmlzaWJsZSkge1xuICAgICAgY29uc3QgbHggPSB0aGlzLnNtb290aFg7XG4gICAgICBjb25zdCBseSA9IHRoaXMuc21vb3RoWTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAvLyBXYXJtIGFtYmVyIHNwb3RsaWdodCBoYWxvXG4gICAgICBjb25zdCBoYWxvUiA9IHRoaXMuZ2lsZGVkTGVucyA/IDYyIDogNDY7XG4gICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KGx4LCBseSwgNCwgbHgsIGx5LCBoYWxvUik7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCB0aGlzLmdpbGRlZExlbnMgPyAncmdiYSgyNTUsIDIxOSwgMTEyLCAwLjM2KScgOiAncmdiYSgyNDUsIDE3OSwgNTMsIDAuMjgpJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjY1LCAncmdiYSgyNDUsIDE2NiwgMzUsIDAuMTIpJyk7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNDUsIDE2NiwgMzUsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMobHgsIGx5LCBoYWxvUiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgLy8gRHJhdyBhY3R1YWwgZ2VuZXJhdGVkIGFtYmVyX2xlbnMucG5nIG9mZnNldCBzbyB0aGUgY3J5c3RhbCBnbGFzcyBjZW50ZXJzIG9uIHRoZSBwb2ludGVyXG4gICAgICBpZiAodGhpcy5sZW5zTG9hZGVkKSB7XG4gICAgICAgIGNvbnN0IGRyYXdTaXplID0gNzI7XG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuODg7XG4gICAgICAgIGN0eC5kcmF3SW1hZ2UodGhpcy5sZW5zSW1nLCBseCAtIGRyYXdTaXplICogMC4zNiwgbHkgLSBkcmF3U2l6ZSAqIDAuMzIsIGRyYXdTaXplLCBkcmF3U2l6ZSk7XG4gICAgICB9XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Ryb2tlUGFydGlhbFF1YWQoXG4gICAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICB4MjogbnVtYmVyLFxuICAgIHkyOiBudW1iZXIsXG4gICAgcHJvZ3Jlc3M6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcHMgPSAyNDtcbiAgICBjb25zdCBtYXhTdGVwID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihzdGVwcyAqIHByb2dyZXNzKSk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeDEsIHkxKTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8PSBtYXhTdGVwOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgICBjb25zdCBweCA9ICgxIC0gdCkgKiAoMSAtIHQpICogeDEgKyAyICogKDEgLSB0KSAqIHQgKiBjeCArIHQgKiB0ICogeDI7XG4gICAgICBjb25zdCBweSA9ICgxIC0gdCkgKiAoMSAtIHQpICogeTEgKyAyICogKDEgLSB0KSAqIHQgKiBjeSArIHQgKiB0ICogeTI7XG4gICAgICBjdHgubGluZVRvKHB4LCBweSk7XG4gICAgfVxuICAgIGN0eC5zdHJva2UoKTtcbiAgfVxuXG4gIGRlc3Ryb3koKTogdm9pZCB7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IENhc2VGaWxlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ0FTRVM6IENhc2VGaWxlW10gPSBbXG4gIHtcbiAgICBpZDogJ2Nhc2VfMScsXG4gICAgY2FzZU51bWJlcjogMSxcbiAgICB0aXRsZTogJ1RoZSBXaGlzcGVyaW5nIENvbnNlcnZhdG9yeScsXG4gICAgZXhoaWJpdExhYmVsOiAnRXhoaWJpdCBBIFx1MDBCNyBHcmVlbmhvdXNlIEpvdXJuYWwnLFxuICAgIHVwZ3JhZGU6IHtcbiAgICAgIGlkOiAnYnJhc3NfbGFtcCcsXG4gICAgICBuYW1lOiBcIkVtZXJhbGQgQmFua2VyJ3MgTGFtcFwiLFxuICAgICAgZGVzY3JpcHRpb246ICdDYXN0cyBhIHdhcm0gZ29sZGVuLWVtZXJhbGQgZ2xvdyBhY3Jvc3MgeW91ciBjb3VydHJvb20gZXZpZGVuY2UgZGVzay4nLFxuICAgICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2JyYXNzX2xhbXAucG5nJyxcbiAgICB9LFxuICAgIGNsdWVzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnZnJhZ2lsZScsXG4gICAgICAgIHdvcmQ6ICdmcmFnaWxlJyxcbiAgICAgICAgcGFydE9mU3BlZWNoOiAnYWRqZWN0aXZlJyxcbiAgICAgICAgY2x1ZVR5cGU6ICdEZWZpbml0aW9uJyxcbiAgICAgICAgcGFyYWdyYXBoOlxuICAgICAgICAgICdJbnNpZGUgdGhlIGdyZWVuaG91c2UsIHRoZSBib3RhbmlzdCBsaWZ0ZWQgYSBmcmFnaWxlIGdsYXNzIHZpYWwsIG1lYW5pbmcgZWFzaWx5IGJyb2tlbiwgYW5kIHNldCBpdCBjYXJlZnVsbHkgb24gdmVsdmV0LicsXG4gICAgICAgIHRhcmdldFdvcmQ6ICdmcmFnaWxlJyxcbiAgICAgICAgY2x1ZVBocmFzZTogJ21lYW5pbmcgZWFzaWx5IGJyb2tlbicsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnVGhlIHNpZ25hbCB3b3JkIFwibWVhbmluZ1wiIGludHJvZHVjZXMgYSBkaXJlY3QgZGVmaW5pdGlvbiByaWdodCBhZnRlciB0aGUgd29yZC4nLFxuICAgICAgICBpY29uSW5kZXg6IDAsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7IHRleHQ6ICdFYXNpbHkgYnJva2VuIG9yIGRlbGljYXRlJywgY29ycmVjdDogdHJ1ZSB9LFxuICAgICAgICAgIHsgdGV4dDogJ1ZlcnkgaGVhdnkgYW5kIHNvbGlkJywgY29ycmVjdDogZmFsc2UgfSxcbiAgICAgICAgICB7IHRleHQ6ICdCcmlnaHRseSBwYWludGVkIGluIGdvbGQnLCBjb3JyZWN0OiBmYWxzZSwgZWxpbWluYXRlZE9uTmFycm93OiB0cnVlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnTG9ja2VkIGZyb20gdGhlIGluc2lkZScsIGNvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2ZyYWdyYW50JyxcbiAgICAgICAgd29yZDogJ2ZyYWdyYW50JyxcbiAgICAgICAgcGFydE9mU3BlZWNoOiAnYWRqZWN0aXZlJyxcbiAgICAgICAgY2x1ZVR5cGU6ICdFeGFtcGxlJyxcbiAgICAgICAgcGFyYWdyYXBoOlxuICAgICAgICAgICdBIGZyYWdyYW50IGJyZWV6ZSBkcmlmdGVkIHRocm91Z2ggdGhlIG9wZW4gcGFuZSwgY2Fycnlpbmcgc2NlbnRzIHN1Y2ggYXMgc3dlZXQgcm9zZXMgYW5kIGZyZXNoIGxhdmVuZGVyLicsXG4gICAgICAgIHRhcmdldFdvcmQ6ICdmcmFncmFudCcsXG4gICAgICAgIGNsdWVQaHJhc2U6ICdzdWNoIGFzIHN3ZWV0IHJvc2VzIGFuZCBmcmVzaCBsYXZlbmRlcicsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnVGhlIHNpZ25hbCBwaHJhc2UgXCJzdWNoIGFzXCIgZ2l2ZXMgcGxlYXNhbnQtc21lbGxpbmcgZXhhbXBsZXMgdGhhdCBleHBsYWluIGZyYWdyYW50LicsXG4gICAgICAgIGljb25JbmRleDogMSxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHsgdGV4dDogJ0hhdmluZyBhIHBsZWFzYW50IHN3ZWV0IHNtZWxsJywgY29ycmVjdDogdHJ1ZSB9LFxuICAgICAgICAgIHsgdGV4dDogJ0ZyZWV6aW5nIGNvbGQgYW5kIGljeScsIGNvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnTG91ZCBhbmQgZWNob2luZycsIGNvcnJlY3Q6IGZhbHNlLCBlbGltaW5hdGVkT25OYXJyb3c6IHRydWUgfSxcbiAgICAgICAgICB7IHRleHQ6ICdDb3ZlcmVkIGluIHRoaWNrIGdyYXkgZHVzdCcsIGNvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2NvbmNlYWxlZCcsXG4gICAgICAgIHdvcmQ6ICdjb25jZWFsZWQnLFxuICAgICAgICBwYXJ0T2ZTcGVlY2g6ICdhZGplY3RpdmUnLFxuICAgICAgICBjbHVlVHlwZTogJ1N5bm9ueW0nLFxuICAgICAgICBwYXJhZ3JhcGg6XG4gICAgICAgICAgJ0JlbmVhdGggdGhlIG1vc3N5IHN0ZXBwaW5nIHN0b25lLCB0aGUgZ2FyZGVuZXIgZm91bmQgYSBjb25jZWFsZWQsIG9yIGhpZGRlbiwgYnJhc3Mga2V5IHdyYXBwZWQgaW4gdHdpbmUuJyxcbiAgICAgICAgdGFyZ2V0V29yZDogJ2NvbmNlYWxlZCcsXG4gICAgICAgIGNsdWVQaHJhc2U6ICdvciBoaWRkZW4nLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1RoZSBzaWduYWwgd29yZCBcIm9yXCIgcGFpcnMgY29uY2VhbGVkIHdpdGggaXRzIHN5bm9ueW0sIGhpZGRlbi4nLFxuICAgICAgICBpY29uSW5kZXg6IDIsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7IHRleHQ6ICdLZXB0IG91dCBvZiBzaWdodCBvciBoaWRkZW4nLCBjb3JyZWN0OiB0cnVlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnUG9saXNoZWQgdG8gYSBicmlnaHQgc2hpbmUnLCBjb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgICAgIHsgdGV4dDogJ0Jyb2tlbiBpbnRvIHR3byBwaWVjZXMnLCBjb3JyZWN0OiBmYWxzZSwgZWxpbWluYXRlZE9uTmFycm93OiB0cnVlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnU2hhcmVkIHdpdGggZXZlcnkgZ3Vlc3QnLCBjb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXNlXzInLFxuICAgIGNhc2VOdW1iZXI6IDIsXG4gICAgdGl0bGU6IFwiVGhlIENsb2NrbWFrZXIncyBMZWRnZXJcIixcbiAgICBleGhpYml0TGFiZWw6ICdFeGhpYml0IEIgXHUwMEI3IEhvcm9sb2d5IE5vdGVzJyxcbiAgICB1cGdyYWRlOiB7XG4gICAgICBpZDogJ2lua3dlbGxfcXVpbGwnLFxuICAgICAgbmFtZTogJ0dvbGRlbiBJbmt3ZWxsICYgUXVpbGwnLFxuICAgICAgZGVzY3JpcHRpb246ICdBbiBvcm5hdGUgYW1iZXIgaW5rd2VsbCBhbmQgaXZvcnkgZmVhdGhlciBxdWlsbCBncmFjZSB5b3VyIGRlc2sgY29ybmVyLicsXG4gICAgICBzcHJpdGVQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvaW5rd2VsbF9xdWlsbC5wbmcnLFxuICAgIH0sXG4gICAgY2x1ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtZXRpY3Vsb3VzJyxcbiAgICAgICAgd29yZDogJ21ldGljdWxvdXMnLFxuICAgICAgICBwYXJ0T2ZTcGVlY2g6ICdhZGplY3RpdmUnLFxuICAgICAgICBjbHVlVHlwZTogJ0RlZmluaXRpb24nLFxuICAgICAgICBwYXJhZ3JhcGg6XG4gICAgICAgICAgJ1RoZSBtZXRpY3Vsb3VzIGNsb2NrbWFrZXIsIHdoaWNoIG1lYW5zIHZlcnkgY2FyZWZ1bCB3aXRoIHRpbnkgZGV0YWlscywgY2hlY2tlZCBldmVyeSBicmFzcyBnZWFyIHR3aWNlIGJlZm9yZSBjbG9zaW5nIHRoZSB2YXVsdC4nLFxuICAgICAgICB0YXJnZXRXb3JkOiAnbWV0aWN1bG91cycsXG4gICAgICAgIGNsdWVQaHJhc2U6ICd3aGljaCBtZWFucyB2ZXJ5IGNhcmVmdWwgd2l0aCB0aW55IGRldGFpbHMnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1RoZSBzaWduYWwgcGhyYXNlIFwid2hpY2ggbWVhbnNcIiBzdGF0ZXMgdGhlIGV4YWN0IGRlZmluaXRpb24gb2YgbWV0aWN1bG91cy4nLFxuICAgICAgICBpY29uSW5kZXg6IDMsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7IHRleHQ6ICdFeHRyZW1lbHkgY2FyZWZ1bCBhbmQgcHJlY2lzZScsIGNvcnJlY3Q6IHRydWUgfSxcbiAgICAgICAgICB7IHRleHQ6ICdBbHdheXMgcnVzaGluZyBpbiBhIGh1cnJ5JywgY29ycmVjdDogZmFsc2UgfSxcbiAgICAgICAgICB7IHRleHQ6ICdGb3JnZXRmdWwgYW5kIGNsdW1zeScsIGNvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnRm9uZCBvZiBwbGF5aW5nIGxvdWQgYmVsbHMnLCBjb3JyZWN0OiBmYWxzZSwgZWxpbWluYXRlZE9uTmFycm93OiB0cnVlIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3RhcmR5JyxcbiAgICAgICAgd29yZDogJ3RhcmR5JyxcbiAgICAgICAgcGFydE9mU3BlZWNoOiAnYWRqZWN0aXZlJyxcbiAgICAgICAgY2x1ZVR5cGU6ICdBbnRvbnltJyxcbiAgICAgICAgcGFyYWdyYXBoOlxuICAgICAgICAgICdCYXJuYWJ5IHdhcyB0YXJkeSB0byB0aGUgbWlkbmlnaHQgY2hpbWUsIHVubGlrZSBoaXMgcHVuY3R1YWwgc2lzdGVyIHdobyBhbHdheXMgYXJyaXZlZCBlYXJseS4nLFxuICAgICAgICB0YXJnZXRXb3JkOiAndGFyZHknLFxuICAgICAgICBjbHVlUGhyYXNlOiAndW5saWtlIGhpcyBwdW5jdHVhbCBzaXN0ZXIgd2hvIGFsd2F5cyBhcnJpdmVkIGVhcmx5JyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdUaGUgc2lnbmFsIHdvcmQgXCJ1bmxpa2VcIiBzaG93cyBhbiBvcHBvc2l0ZTogaGlzIHNpc3RlciBhcnJpdmVkIGVhcmx5LCBzbyB0YXJkeSBtZWFucyBsYXRlLicsXG4gICAgICAgIGljb25JbmRleDogNCxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHsgdGV4dDogJ0Fycml2aW5nIGxhdGUgYWZ0ZXIgdGhlIGV4cGVjdGVkIHRpbWUnLCBjb3JyZWN0OiB0cnVlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnQXJyaXZpbmcgd2VsbCBhaGVhZCBvZiBzY2hlZHVsZScsIGNvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnV2VhcmluZyBhIGRhcmsgdmVsdmV0IGNvYXQnLCBjb3JyZWN0OiBmYWxzZSwgZWxpbWluYXRlZE9uTmFycm93OiB0cnVlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnU3BlYWtpbmcgaW4gYSBxdWlldCB3aGlzcGVyJywgY29ycmVjdDogZmFsc2UgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncGVjdWxpYXInLFxuICAgICAgICB3b3JkOiAncGVjdWxpYXInLFxuICAgICAgICBwYXJ0T2ZTcGVlY2g6ICdhZGplY3RpdmUnLFxuICAgICAgICBjbHVlVHlwZTogJ1N5bm9ueW0nLFxuICAgICAgICBwYXJhZ3JhcGg6XG4gICAgICAgICAgJ0EgcGVjdWxpYXIsIG9yIHN0cmFuZ2UsIHRpY2tpbmcgc291bmQgZWNob2VkIGZyb20gaW5zaWRlIHRoZSBob2xsb3cgbWFob2dhbnkgYm9va3NoZWxmLicsXG4gICAgICAgIHRhcmdldFdvcmQ6ICdwZWN1bGlhcicsXG4gICAgICAgIGNsdWVQaHJhc2U6ICdvciBzdHJhbmdlJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdUaGUgc2lnbmFsIHdvcmQgXCJvclwiIGxpbmtzIHBlY3VsaWFyIGRpcmVjdGx5IHRvIGl0cyBzeW5vbnltLCBzdHJhbmdlLicsXG4gICAgICAgIGljb25JbmRleDogNSxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHsgdGV4dDogJ1VudXN1YWwsIG9kZCwgb3Igc3RyYW5nZScsIGNvcnJlY3Q6IHRydWUgfSxcbiAgICAgICAgICB7IHRleHQ6ICdPcmRpbmFyeSBhbmQgY29tcGxldGVseSBwbGFpbicsIGNvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnV2FybSBhbmQgY29tZm9ydGluZycsIGNvcnJlY3Q6IGZhbHNlLCBlbGltaW5hdGVkT25OYXJyb3c6IHRydWUgfSxcbiAgICAgICAgICB7IHRleHQ6ICdTb2Z0IGFuZCBzbGVlcHknLCBjb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjYXNlXzMnLFxuICAgIGNhc2VOdW1iZXI6IDMsXG4gICAgdGl0bGU6ICdUaGUgSGFyYm9yIEV4cHJlc3MgTXlzdGVyeScsXG4gICAgZXhoaWJpdExhYmVsOiAnRXhoaWJpdCBDIFx1MDBCNyBQaWVyIExvZ2Jvb2snLFxuICAgIHVwZ3JhZGU6IHtcbiAgICAgIGlkOiAncG9ja2V0X3dhdGNoJyxcbiAgICAgIG5hbWU6ICdBbnRpcXVlIFBvY2tldCBXYXRjaCcsXG4gICAgICBkZXNjcmlwdGlvbjogJ0EgdGlja2luZyBicmFzcyBwb2NrZXQgd2F0Y2gga2VlcHMgc3RlYWR5IGRldGVjdGl2ZSB0aW1lIG9uIHlvdXIgZGVzay4nLFxuICAgICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3BvY2tldF93YXRjaC5wbmcnLFxuICAgIH0sXG4gICAgY2x1ZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdkcmVuY2hlZCcsXG4gICAgICAgIHdvcmQ6ICdkcmVuY2hlZCcsXG4gICAgICAgIHBhcnRPZlNwZWVjaDogJ2FkamVjdGl2ZScsXG4gICAgICAgIGNsdWVUeXBlOiAnRXhhbXBsZScsXG4gICAgICAgIHBhcmFncmFwaDpcbiAgICAgICAgICAnVGhlIGRlY2toYW5kIHN0ZXBwZWQgaW50byB0aGUgY2FiaW4gY29tcGxldGVseSBkcmVuY2hlZDsgZm9yIGV4YW1wbGUsIHdhdGVyIGRyaXBwZWQgZnJvbSBoaXMgc29ha2VkIGNvYXQgYW5kIGZsb29kZWQgaGlzIGJvb3RzLicsXG4gICAgICAgIHRhcmdldFdvcmQ6ICdkcmVuY2hlZCcsXG4gICAgICAgIGNsdWVQaHJhc2U6ICdmb3IgZXhhbXBsZSwgd2F0ZXIgZHJpcHBlZCBmcm9tIGhpcyBzb2FrZWQgY29hdCBhbmQgZmxvb2RlZCBoaXMgYm9vdHMnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1RoZSBzaWduYWwgcGhyYXNlIFwiZm9yIGV4YW1wbGVcIiBzaG93cyBjb25jcmV0ZSBjbHVlcyBvZiBiZWluZyBjb21wbGV0ZWx5IHNvYWtlZC4nLFxuICAgICAgICBpY29uSW5kZXg6IDYsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7IHRleHQ6ICdDb21wbGV0ZWx5IHNvYWtlZCB0aHJvdWdoIHdpdGggd2F0ZXInLCBjb3JyZWN0OiB0cnVlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnV2FybSBhbmQgZHJ5IGJlc2lkZSB0aGUgZmlyZScsIGNvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnQ292ZXJlZCBpbiBkYXJrIGNoaW1uZXkgc29vdCcsIGNvcnJlY3Q6IGZhbHNlLCBlbGltaW5hdGVkT25OYXJyb3c6IHRydWUgfSxcbiAgICAgICAgICB7IHRleHQ6ICdUYW5nbGVkIGluIGhlYXZ5IGhhcmJvciByb3BlJywgY29ycmVjdDogZmFsc2UgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnc2NhcmNlJyxcbiAgICAgICAgd29yZDogJ3NjYXJjZScsXG4gICAgICAgIHBhcnRPZlNwZWVjaDogJ2FkamVjdGl2ZScsXG4gICAgICAgIGNsdWVUeXBlOiAnQW50b255bScsXG4gICAgICAgIHBhcmFncmFwaDpcbiAgICAgICAgICAnQWZ0ZXIgdGhlIHRoaWNrIGZvZyBkZWxheWVkIHRoZSBjYXJnbyBzaGlwLCBmcmVzaCBvcmFuZ2VzIGJlY2FtZSBzY2FyY2UgYXQgdGhlIG1hcmtldCBpbnN0ZWFkIG9mIHBsZW50aWZ1bC4nLFxuICAgICAgICB0YXJnZXRXb3JkOiAnc2NhcmNlJyxcbiAgICAgICAgY2x1ZVBocmFzZTogJ2luc3RlYWQgb2YgcGxlbnRpZnVsJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdUaGUgc2lnbmFsIHBocmFzZSBcImluc3RlYWQgb2ZcIiBjb250cmFzdHMgc2NhcmNlIHdpdGggcGxlbnRpZnVsLCBzaG93aW5nIGl0IG1lYW5zIHJhcmUuJyxcbiAgICAgICAgaWNvbkluZGV4OiA3LFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgeyB0ZXh0OiAnUmFyZSBhbmQgaW4gdmVyeSBzaG9ydCBzdXBwbHknLCBjb3JyZWN0OiB0cnVlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnUGlsZWQgdXAgaW4gaHVnZSBvdmVyZmxvd2luZyBoZWFwcycsIGNvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnU3dlZXQgYW5kIGZyZXNobHkgcGVlbGVkJywgY29ycmVjdDogZmFsc2UsIGVsaW1pbmF0ZWRPbk5hcnJvdzogdHJ1ZSB9LFxuICAgICAgICAgIHsgdGV4dDogJ1BhY2tlZCBpbnNpZGUgY2VkYXIgY3JhdGVzJywgY29ycmVjdDogZmFsc2UgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndmlnaWxhbnQnLFxuICAgICAgICB3b3JkOiAndmlnaWxhbnQnLFxuICAgICAgICBwYXJ0T2ZTcGVlY2g6ICdhZGplY3RpdmUnLFxuICAgICAgICBjbHVlVHlwZTogJ0RlZmluaXRpb24nLFxuICAgICAgICBwYXJhZ3JhcGg6XG4gICAgICAgICAgJ1RoZSB2aWdpbGFudCBsaWdodGhvdXNlIGtlZXBlciwgZGVmaW5lZCBhcyBzdGF5aW5nIHdhdGNoZnVsIGZvciBkYW5nZXIsIHNjYW5uZWQgdGhlIHJvY2t5IGNvdmUgdGhyb3VnaCBoZXIgc3B5Z2xhc3MuJyxcbiAgICAgICAgdGFyZ2V0V29yZDogJ3ZpZ2lsYW50JyxcbiAgICAgICAgY2x1ZVBocmFzZTogJ2RlZmluZWQgYXMgc3RheWluZyB3YXRjaGZ1bCBmb3IgZGFuZ2VyJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdUaGUgc2lnbmFsIHBocmFzZSBcImRlZmluZWQgYXNcIiBnaXZlcyBhIGNsZWFyIGRlZmluaXRpb24gb2YgdmlnaWxhbnQuJyxcbiAgICAgICAgaWNvbkluZGV4OiA4LFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgeyB0ZXh0OiAnQ2FyZWZ1bGx5IGFsZXJ0IGFuZCB3YXRjaGZ1bCcsIGNvcnJlY3Q6IHRydWUgfSxcbiAgICAgICAgICB7IHRleHQ6ICdTbGVlcHkgYW5kIGVhc2lseSBkaXN0cmFjdGVkJywgY29ycmVjdDogZmFsc2UgfSxcbiAgICAgICAgICB7IHRleHQ6ICdGcmllbmRseSB0byBldmVyeSB0cmF2ZWxlcicsIGNvcnJlY3Q6IGZhbHNlLCBlbGltaW5hdGVkT25OYXJyb3c6IHRydWUgfSxcbiAgICAgICAgICB7IHRleHQ6ICdBZnJhaWQgb2YgdGFsbCB3b29kZW4gc3RhaXJzJywgY29ycmVjdDogZmFsc2UgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY2FzZV80JyxcbiAgICBjYXNlTnVtYmVyOiA0LFxuICAgIHRpdGxlOiAnVGhlIFZlbHZldCBMaWJyYXJ5IENpcGhlcicsXG4gICAgZXhoaWJpdExhYmVsOiAnRXhoaWJpdCBEIFx1MDBCNyBBcmNoaXZlIFNjcm9sbCcsXG4gICAgdXBncmFkZToge1xuICAgICAgaWQ6ICdnaWxkZWRfbGVucycsXG4gICAgICBuYW1lOiAnR2lsZGVkIE1hZ25pZmllciBUcmltJyxcbiAgICAgIGRlc2NyaXB0aW9uOiAnRW5oYW5jZXMgeW91ciBBbWJlciBIaWdobGlnaHRlciBMZW5zIHdpdGggYSBicmlsbGlhbnQgZ29sZGVuIGZpbGlncmVlIGhhbG8uJyxcbiAgICAgIHNwcml0ZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9hbWJlcl9sZW5zLnBuZycsXG4gICAgfSxcbiAgICBjbHVlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2FuY2llbnQnLFxuICAgICAgICB3b3JkOiAnYW5jaWVudCcsXG4gICAgICAgIHBhcnRPZlNwZWVjaDogJ2FkamVjdGl2ZScsXG4gICAgICAgIGNsdWVUeXBlOiAnU3lub255bScsXG4gICAgICAgIHBhcmFncmFwaDpcbiAgICAgICAgICAnSW4gdGhlIGxvY2tlZCBhcmNoaXZlIHJlc3RlZCBhbiBhbmNpZW50LCBhbHNvIGtub3duIGFzIHZlcnkgb2xkLCBwYXJjaG1lbnQgc2Nyb2xsIHRpZWQgd2l0aCBjcmltc29uIHJpYmJvbi4nLFxuICAgICAgICB0YXJnZXRXb3JkOiAnYW5jaWVudCcsXG4gICAgICAgIGNsdWVQaHJhc2U6ICdhbHNvIGtub3duIGFzIHZlcnkgb2xkJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdUaGUgc2lnbmFsIHBocmFzZSBcImFsc28ga25vd24gYXNcIiBnaXZlcyB0aGUgc3lub255bSBcInZlcnkgb2xkXCIgZm9yIGFuY2llbnQuJyxcbiAgICAgICAgaWNvbkluZGV4OiA5LFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgeyB0ZXh0OiAnQmVsb25naW5nIHRvIGEgdmVyeSBkaXN0YW50IHBhc3QnLCBjb3JyZWN0OiB0cnVlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnV3JpdHRlbiBlYXJsaWVyIHRoaXMgbW9ybmluZycsIGNvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnUGFpbnRlZCBpbiBicmlnaHQgbmVvbiBzdHJpcGVzJywgY29ycmVjdDogZmFsc2UsIGVsaW1pbmF0ZWRPbk5hcnJvdzogdHJ1ZSB9LFxuICAgICAgICAgIHsgdGV4dDogJ0ZvbGRlZCBpbnRvIGEgdGlueSBwYXBlciBib2F0JywgY29ycmVjdDogZmFsc2UgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYm9pc3Rlcm91cycsXG4gICAgICAgIHdvcmQ6ICdib2lzdGVyb3VzJyxcbiAgICAgICAgcGFydE9mU3BlZWNoOiAnYWRqZWN0aXZlJyxcbiAgICAgICAgY2x1ZVR5cGU6ICdBbnRvbnltJyxcbiAgICAgICAgcGFyYWdyYXBoOlxuICAgICAgICAgICdUaGUgYm9pc3Rlcm91cyBjcm93ZCBpbiB0aGUgY291cnR5YXJkIGNoZWVyZWQgbG91ZGx5LCBpbiBjb250cmFzdCB0byB0aGUgcXVpZXQgcmVhZGluZyByb29tIHVwc3RhaXJzLicsXG4gICAgICAgIHRhcmdldFdvcmQ6ICdib2lzdGVyb3VzJyxcbiAgICAgICAgY2x1ZVBocmFzZTogJ2luIGNvbnRyYXN0IHRvIHRoZSBxdWlldCByZWFkaW5nIHJvb20nLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1RoZSBzaWduYWwgcGhyYXNlIFwiaW4gY29udHJhc3QgdG9cIiBzZXRzIHVwIGFuIGFudG9ueW0gdG8gcXVpZXQ6IGxvdWQgYW5kIGVuZXJnZXRpYy4nLFxuICAgICAgICBpY29uSW5kZXg6IDEwLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgeyB0ZXh0OiAnTm9pc3ksIGxpdmVseSwgYW5kIGZ1bGwgb2YgZW5lcmd5JywgY29ycmVjdDogdHJ1ZSB9LFxuICAgICAgICAgIHsgdGV4dDogJ1NpbGVudCBhbmQgY29tcGxldGVseSBzdGlsbCcsIGNvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnU21hbGwgYW5kIHNlY3JldGl2ZScsIGNvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnU2xvdyBhbmQgaGFsZiBhc2xlZXAnLCBjb3JyZWN0OiBmYWxzZSwgZWxpbWluYXRlZE9uTmFycm93OiB0cnVlIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3RyZWFzdXJlcycsXG4gICAgICAgIHdvcmQ6ICd0cmVhc3VyZXMnLFxuICAgICAgICBwYXJ0T2ZTcGVlY2g6ICdub3VuJyxcbiAgICAgICAgY2x1ZVR5cGU6ICdFeGFtcGxlJyxcbiAgICAgICAgcGFyYWdyYXBoOlxuICAgICAgICAgICdUaGUgc2VjcmV0IGRyYXdlciBoZWxkIHJveWFsIHRyZWFzdXJlcywgaW5jbHVkaW5nIHJ1YnkgYnJvb2NoZXMsIHNpbHZlciBsb2NrZXRzLCBhbmQgZ29sZCBjb2lucy4nLFxuICAgICAgICB0YXJnZXRXb3JkOiAndHJlYXN1cmVzJyxcbiAgICAgICAgY2x1ZVBocmFzZTogJ2luY2x1ZGluZyBydWJ5IGJyb29jaGVzLCBzaWx2ZXIgbG9ja2V0cywgYW5kIGdvbGQgY29pbnMnLFxuICAgICAgICBleHBsYW5hdGlvbjogJ1RoZSBzaWduYWwgd29yZCBcImluY2x1ZGluZ1wiIGxpc3RzIHZhbHVhYmxlIGV4YW1wbGVzIHRoYXQgcmV2ZWFsIHdoYXQgdHJlYXN1cmVzIG1lYW5zLicsXG4gICAgICAgIGljb25JbmRleDogMTEsXG4gICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICB7IHRleHQ6ICdWYWx1YWJsZSBwcml6ZWQgcmljaGVzIG9yIG9iamVjdHMnLCBjb3JyZWN0OiB0cnVlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnVG9ybiBuZXdzcGFwZXIgY2xpcHBpbmdzJywgY29ycmVjdDogZmFsc2UgfSxcbiAgICAgICAgICB7IHRleHQ6ICdSdXN0eSBnYXJkZW4gc2hvdmVscycsIGNvcnJlY3Q6IGZhbHNlLCBlbGltaW5hdGVkT25OYXJyb3c6IHRydWUgfSxcbiAgICAgICAgICB7IHRleHQ6ICdFbXB0eSBnbGFzcyBpbmsgYm90dGxlcycsIGNvcnJlY3Q6IGZhbHNlIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Nhc2VfNScsXG4gICAgY2FzZU51bWJlcjogNSxcbiAgICB0aXRsZTogJ1RoZSBHcmFuZCBDb3VydHJvb20gVmVyZGljdCcsXG4gICAgZXhoaWJpdExhYmVsOiAnRXhoaWJpdCBFIFx1MDBCNyBGaW5hbCBUZXN0aW1vbnknLFxuICAgIHVwZ3JhZGU6IHtcbiAgICAgIGlkOiAnd2F4X3NlYWwnLFxuICAgICAgbmFtZTogJ0NyaW1zb24gV2F4IFNlYWwgU3RhbXAnLFxuICAgICAgZGVzY3JpcHRpb246ICdNYXJrcyB5b3VyIGRlc2sgd2l0aCB0aGUgb2ZmaWNpYWwgTWFzdGVyIENvbnRleHQtQ2x1ZSBEZXRlY3RpdmUgc2VhbC4nLFxuICAgICAgc3ByaXRlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3dheF9zZWFsLnBuZycsXG4gICAgfSxcbiAgICBjbHVlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NhbmRpZCcsXG4gICAgICAgIHdvcmQ6ICdjYW5kaWQnLFxuICAgICAgICBwYXJ0T2ZTcGVlY2g6ICdhZGplY3RpdmUnLFxuICAgICAgICBjbHVlVHlwZTogJ0RlZmluaXRpb24nLFxuICAgICAgICBwYXJhZ3JhcGg6XG4gICAgICAgICAgJ1RoZSB3aXRuZXNzIGdhdmUgYSBjYW5kaWQgcmVwb3J0LCB3aGljaCBtZWFucyBjb21wbGV0ZWx5IGhvbmVzdCBhbmQgdHJ1dGhmdWwsIHJldmVhbGluZyB3aG8gc3dpdGNoZWQgdGhlIHBhaW50aW5ncy4nLFxuICAgICAgICB0YXJnZXRXb3JkOiAnY2FuZGlkJyxcbiAgICAgICAgY2x1ZVBocmFzZTogJ3doaWNoIG1lYW5zIGNvbXBsZXRlbHkgaG9uZXN0IGFuZCB0cnV0aGZ1bCcsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnVGhlIHNpZ25hbCBwaHJhc2UgXCJ3aGljaCBtZWFuc1wiIGRlZmluZXMgY2FuZGlkIGRpcmVjdGx5IGluIHRoZSBzZW50ZW5jZS4nLFxuICAgICAgICBpY29uSW5kZXg6IDEyLFxuICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgeyB0ZXh0OiAnT3BlbiwgaG9uZXN0LCBhbmQgdHJ1dGhmdWwnLCBjb3JyZWN0OiB0cnVlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnU2VjcmV0aXZlIGFuZCB0cmlja3knLCBjb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgICAgIHsgdGV4dDogJ0NvbmZ1c2VkIGFuZCBmb3JnZXRmdWwnLCBjb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgICAgIHsgdGV4dDogJ1Nob3J0IGFuZCBtdW1ibGVkJywgY29ycmVjdDogZmFsc2UsIGVsaW1pbmF0ZWRPbk5hcnJvdzogdHJ1ZSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICd0aW1pZCcsXG4gICAgICAgIHdvcmQ6ICd0aW1pZCcsXG4gICAgICAgIHBhcnRPZlNwZWVjaDogJ2FkamVjdGl2ZScsXG4gICAgICAgIGNsdWVUeXBlOiAnQW50b255bScsXG4gICAgICAgIHBhcmFncmFwaDpcbiAgICAgICAgICAnVGhlIHRpbWlkIG1lc3NlbmdlciBoZXNpdGF0ZWQgYXQgdGhlIGNvdXJ0cm9vbSBkb29yLCB3aGVyZWFzIHRoZSBib2xkIGNhcHRhaW4gc3Bva2Ugd2l0aG91dCBmZWFyLicsXG4gICAgICAgIHRhcmdldFdvcmQ6ICd0aW1pZCcsXG4gICAgICAgIGNsdWVQaHJhc2U6ICd3aGVyZWFzIHRoZSBib2xkIGNhcHRhaW4gc3Bva2Ugd2l0aG91dCBmZWFyJyxcbiAgICAgICAgZXhwbGFuYXRpb246ICdUaGUgc2lnbmFsIHdvcmQgXCJ3aGVyZWFzXCIgY29udHJhc3RzIHRpbWlkIHdpdGggYm9sZCBhbmQgZmVhcmxlc3MuJyxcbiAgICAgICAgaWNvbkluZGV4OiAxMyxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHsgdGV4dDogJ1NoeSBhbmQgZWFzaWx5IGZyaWdodGVuZWQnLCBjb3JyZWN0OiB0cnVlIH0sXG4gICAgICAgICAgeyB0ZXh0OiAnTG91ZCwgZGFyaW5nLCBhbmQgZmVhcmxlc3MnLCBjb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgICAgIHsgdGV4dDogJ1RhbGwgYW5kIHN3aWZ0LWZvb3RlZCcsIGNvcnJlY3Q6IGZhbHNlLCBlbGltaW5hdGVkT25OYXJyb3c6IHRydWUgfSxcbiAgICAgICAgICB7IHRleHQ6ICdBbmdyeSBhbmQgaW1wYXRpZW50JywgY29ycmVjdDogZmFsc2UgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAndHJpdW1waGFudCcsXG4gICAgICAgIHdvcmQ6ICd0cml1bXBoYW50JyxcbiAgICAgICAgcGFydE9mU3BlZWNoOiAnYWRqZWN0aXZlJyxcbiAgICAgICAgY2x1ZVR5cGU6ICdTeW5vbnltJyxcbiAgICAgICAgcGFyYWdyYXBoOlxuICAgICAgICAgICdXaGVuIHRoZSBmaW5hbCBjaXBoZXIgY2xpY2tlZCBvcGVuLCB0aGUgdHJpdW1waGFudCwgb3IgdmljdG9yaW91cywgZGV0ZWN0aXZlIHJhaXNlZCB0aGUgYnJhc3MgbWFnbmlmaWVyIGhpZ2guJyxcbiAgICAgICAgdGFyZ2V0V29yZDogJ3RyaXVtcGhhbnQnLFxuICAgICAgICBjbHVlUGhyYXNlOiAnb3IgdmljdG9yaW91cycsXG4gICAgICAgIGV4cGxhbmF0aW9uOiAnVGhlIHNpZ25hbCB3b3JkIFwib3JcIiBwYWlycyB0cml1bXBoYW50IHdpdGggaXRzIHN5bm9ueW0sIHZpY3RvcmlvdXMuJyxcbiAgICAgICAgaWNvbkluZGV4OiAxNCxcbiAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgIHsgdGV4dDogJ0NlbGVicmF0aW5nIGEgZ3JlYXQgdmljdG9yeSBvciBzdWNjZXNzJywgY29ycmVjdDogdHJ1ZSB9LFxuICAgICAgICAgIHsgdGV4dDogJ0ZlZWxpbmcgZ2xvb215IGFmdGVyIGEgZGVmZWF0JywgY29ycmVjdDogZmFsc2UgfSxcbiAgICAgICAgICB7IHRleHQ6ICdTZWFyY2hpbmcgZm9yIGEgbWlzcGxhY2VkIGhhdCcsIGNvcnJlY3Q6IGZhbHNlLCBlbGltaW5hdGVkT25OYXJyb3c6IHRydWUgfSxcbiAgICAgICAgICB7IHRleHQ6ICdXYWl0aW5nIHF1aWV0bHkgaW4gYSBsb25nIGxpbmUnLCBjb3JyZWN0OiBmYWxzZSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEFMTF9DTFVFUyA9IENBU0VTLmZsYXRNYXAoKGMpID0+IGMuY2x1ZXMpO1xuIiwgImltcG9ydCB7IEFMTF9DTFVFUywgQ0FTRVMgfSBmcm9tICcuLi9kYXRhL2Nhc2VzJztcbmltcG9ydCB7IENhc2VGaWxlLCBDbHVlSXRlbSwgQ2x1ZU9wdGlvbiwgR2FtZVNjcmVlbiwgT2ZmaWNlVXBncmFkZUlkLCBQbGF5UGhhc2UsIFNhdmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgT3ZlcmxheUZYIH0gZnJvbSAnLi4vZngvT3ZlcmxheUZYJztcblxuaW50ZXJmYWNlIFdvcmRUb2tlbiB7XG4gIGluZGV4OiBudW1iZXI7XG4gIHJhdzogc3RyaW5nO1xuICBjbGVhbjogc3RyaW5nO1xuICBpc1RhcmdldDogYm9vbGVhbjtcbiAgaXNDbHVlOiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIERlc2tVSUNhbGxiYWNrcyB7XG4gIG9uVXBncmFkZXNDaGFuZ2VkOiAodXBncmFkZXM6IE9mZmljZVVwZ3JhZGVJZFtdKSA9PiB2b2lkO1xuICBvblNhdmVSZXF1ZXN0ZWQ6IChkYXRhOiBTYXZlRGF0YSkgPT4gdm9pZDtcbn1cblxuY29uc3QgTUFYX0VORVJHWSA9IDEwMDtcbmNvbnN0IFdST05HX1BFTkFMVFkgPSAyNTtcbmNvbnN0IFNPTFZFX1JFQ0hBUkdFID0gMTU7XG5cbmV4cG9ydCBjbGFzcyBEZXNrVUkge1xuICBwcml2YXRlIGF1ZGlvOiBHYW1lQXVkaW87XG4gIHByaXZhdGUgZng6IE92ZXJsYXlGWDtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IERlc2tVSUNhbGxiYWNrcztcblxuICBwcml2YXRlIHNhdmU6IFNhdmVEYXRhO1xuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGhhc2U6IFBsYXlQaGFzZSA9ICdoaWdobGlnaHQnO1xuICBwcml2YXRlIGNhc2VJbmRleCA9IDA7XG4gIHByaXZhdGUgY2x1ZU9yZGVyOiBudW1iZXJbXSA9IFswLCAxLCAyXTtcbiAgcHJpdmF0ZSBjbHVlUG9zID0gMDtcbiAgcHJpdmF0ZSBlbmVyZ3kgPSBNQVhfRU5FUkdZO1xuXG4gIHByaXZhdGUgdG9rZW5zOiBXb3JkVG9rZW5bXSA9IFtdO1xuICBwcml2YXRlIHRhcmdldFRva2VuSWR4ID0gLTE7XG4gIHByaXZhdGUgY2x1ZVN0YXJ0SWR4ID0gLTE7XG4gIHByaXZhdGUgY2x1ZUVuZElkeCA9IC0xO1xuICBwcml2YXRlIGN1cnJlbnRPcHRpb25zOiBDbHVlT3B0aW9uW10gPSBbXTtcblxuICAvLyBTZWxlY3Rpb24gc3RhdGUgKHN1cHBvcnRzIGJvdGggZHJhZy10by1oaWdobGlnaHQgYW5kIHR3by10YXAgc2VsZWN0aW9uKVxuICBwcml2YXRlIGlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRJZHg6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdFbmRJZHg6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHRhcEFuY2hvcklkeDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gRE9NIHJlZnNcbiAgcHJpdmF0ZSBlbENhc2VLaWNrZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNhc2Uta2lja2VyJykhO1xuICBwcml2YXRlIGVsQ2FzZU5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNhc2UtbmFtZScpITtcbiAgcHJpdmF0ZSBlbEVuZXJneUZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5lcmd5LWZpbGwnKSE7XG4gIHByaXZhdGUgZWxFbmVyZ3lWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZW5lcmd5LXZhbCcpITtcbiAgcHJpdmF0ZSBlbFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBlbEJ0blNjcmFwYm9vayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2NyYXBib29rJykhO1xuICBwcml2YXRlIGVsQnRuQ2FzZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNhc2VzJykhO1xuICBwcml2YXRlIGVsQnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcblxuICBwcml2YXRlIGVsTWFudXNjcmlwdENhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWFudXNjcmlwdC1jYXJkJykhO1xuICBwcml2YXRlIGVsTWFudXNjcmlwdFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtYW51c2NyaXB0LXRhZycpITtcbiAgcHJpdmF0ZSBlbFN0ZXBCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RlcC1iYW5uZXInKSE7XG4gIHByaXZhdGUgZWxQYXJhZ3JhcGhCb3ggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFyYWdyYXBoLWJveCcpITtcbiAgcHJpdmF0ZSBlbEhpbnRNc2cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGludC1tc2cnKSE7XG4gIHByaXZhdGUgZWxCdG5DaGVja0NsdWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNoZWNrLWNsdWUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGVsRGlhbFBhbmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RpYWwtcGFuZWwnKSE7XG4gIHByaXZhdGUgZWxEaWFsU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RpYWwtc3ViJykhO1xuICBwcml2YXRlIGVsQ2x1ZVR5cGVQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsdWUtdHlwZS1waWxsJykhO1xuICBwcml2YXRlIGVsRGlhbE9wdGlvbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlhbC1vcHRpb25zJykhO1xuICBwcml2YXRlIGVsQnJhc3NOZWVkbGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnJhc3MtbmVlZGxlJykhO1xuXG4gIHByaXZhdGUgZWxPdmVybGF5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS10aXRsZScpITtcbiAgcHJpdmF0ZSBlbEJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpITtcblxuICBwcml2YXRlIGVsT3ZlcmxheURlZiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvdmVybGF5LWRlZicpITtcbiAgcHJpdmF0ZSBlbERlZkljb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVmLWljb24nKSE7XG4gIHByaXZhdGUgZWxEZWZUeXBlQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVmLXR5cGUtYmFkZ2UnKSE7XG4gIHByaXZhdGUgZWxEZWZXb3JkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlZi13b3JkJykhO1xuICBwcml2YXRlIGVsRGVmUG9zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlZi1wb3MnKSE7XG4gIHByaXZhdGUgZWxEZWZNZWFuaW5nID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RlZi1tZWFuaW5nJykhO1xuICBwcml2YXRlIGVsRGVmQ2x1ZUJveCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkZWYtY2x1ZS1ib3gnKSE7XG4gIHByaXZhdGUgZWxCdG5EZWZOZXh0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1kZWYtbmV4dCcpITtcblxuICBwcml2YXRlIGVsT3ZlcmxheUNhc2VEb25lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktY2FzZS1jb21wbGV0ZScpITtcbiAgcHJpdmF0ZSBlbFVwZ3JhZGVJbWcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1pbWcnKSBhcyBIVE1MSW1hZ2VFbGVtZW50O1xuICBwcml2YXRlIGVsQ2FzZURvbmVUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXNlLWRvbmUtdGl0bGUnKSE7XG4gIHByaXZhdGUgZWxVcGdyYWRlTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGdyYWRlLW5hbWUnKSE7XG4gIHByaXZhdGUgZWxVcGdyYWRlRGVzYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGdyYWRlLWRlc2MnKSE7XG4gIHByaXZhdGUgZWxCdG5OZXh0Q2FzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1jYXNlJykhO1xuICBwcml2YXRlIGVsQnRuT3BlbkpvdXJuYWxGcm9tV2luID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1vcGVuLWpvdXJuYWwtZnJvbS13aW4nKSE7XG5cbiAgcHJpdmF0ZSBlbE92ZXJsYXlTbXVkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS1zbXVkZ2UnKSE7XG4gIHByaXZhdGUgZWxCdG5SZXRyeUNhc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJldHJ5LWNhc2UnKSE7XG5cbiAgcHJpdmF0ZSBlbE92ZXJsYXlTY3JhcGJvb2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3ZlcmxheS1zY3JhcGJvb2snKSE7XG4gIHByaXZhdGUgZWxVcGdyYWRlc1N0cmlwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZ3JhZGVzLXN0cmlwJykhO1xuICBwcml2YXRlIGVsU2NyYXBib29rQ291bnRMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzY3JhcGJvb2stY291bnQtbGFiZWwnKSE7XG4gIHByaXZhdGUgZWxTY3JhcGJvb2tHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjcmFwYm9vay1ncmlkJykhO1xuICBwcml2YXRlIGVsQnRuQ2xvc2VTY3JhcGJvb2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNsb3NlLXNjcmFwYm9vaycpITtcblxuICBwcml2YXRlIGVsT3ZlcmxheUNhc2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ292ZXJsYXktY2FzZXMnKSE7XG4gIHByaXZhdGUgZWxDYXNlTGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXNlLWxpc3QnKSE7XG4gIHByaXZhdGUgZWxCdG5DbG9zZUNhc2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1jYXNlcycpITtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsU2F2ZTogU2F2ZURhdGEsIGF1ZGlvOiBHYW1lQXVkaW8sIGZ4OiBPdmVybGF5RlgsIGNhbGxiYWNrczogRGVza1VJQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5zYXZlID0gaW5pdGlhbFNhdmU7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICAgIHRoaXMuZnggPSBmeDtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmNhc2VJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKENBU0VTLmxlbmd0aCAtIDEsIGluaXRpYWxTYXZlLmN1cnJlbnRDYXNlSW5kZXgpKTtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMubG9hZENhc2UodGhpcy5jYXNlSW5kZXgsIGZhbHNlKTtcbiAgICB0aGlzLnVwZGF0ZU11dGVCdXR0b24oKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblVwZ3JhZGVzQ2hhbmdlZCh0aGlzLnNhdmUudW5sb2NrZWRVcGdyYWRlcyk7XG4gICAgdGhpcy5meC5zZXRHaWxkZWQodGhpcy5zYXZlLnVubG9ja2VkVXBncmFkZXMuaW5jbHVkZXMoJ2dpbGRlZF9sZW5zJykpO1xuICB9XG5cbiAgZ2V0U25hcHNob3QoKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNhdmUuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMuc2F2ZS5oaWdoU2NvcmUsXG4gICAgICBsaXZlczogTWF0aC5jZWlsKHRoaXMuZW5lcmd5IC8gV1JPTkdfUEVOQUxUWSksXG4gICAgICBlbmVyZ3k6IHRoaXMuZW5lcmd5LFxuICAgICAgY2FzZUluZGV4OiB0aGlzLmNhc2VJbmRleCxcbiAgICAgIGNsdWVJbmRleDogdGhpcy5jbHVlUG9zLFxuICAgICAgdW5sb2NrZWRXb3JkQ291bnQ6IHRoaXMuc2F2ZS51bmxvY2tlZFdvcmRzLmxlbmd0aCxcbiAgICAgIGNvbXBsZXRlZENhc2VDb3VudDogdGhpcy5zYXZlLmNvbXBsZXRlZENhc2VzLmxlbmd0aCxcbiAgICAgIHBsYXllcjogdGhpcy5meC5nZXRQb2ludGVyKCksXG4gICAgfTtcbiAgfVxuXG4gIGdldFNhdmVEYXRhKCk6IFNhdmVEYXRhIHtcbiAgICByZXR1cm4ge1xuICAgICAgLi4udGhpcy5zYXZlLFxuICAgICAgY3VycmVudENhc2VJbmRleDogdGhpcy5jYXNlSW5kZXgsXG4gICAgfTtcbiAgfVxuXG4gIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwYWdlX3R1cm4nKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpPy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4tb24tdGl0bGUnKTtcbiAgICB0aGlzLmVsT3ZlcmxheVRpdGxlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuZWxCdG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuICAgIHRoaXMuZWxPdmVybGF5VGl0bGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLmVsT3ZlcmxheVRpdGxlKSB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0blNjcmFwYm9vay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGFnZV90dXJuJyk7XG4gICAgICB0aGlzLm9wZW5TY3JhcGJvb2soKTtcbiAgICB9KTtcbiAgICB0aGlzLmVsQnRuQ2xvc2VTY3JhcGJvb2suYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVsT3ZlcmxheVNjcmFwYm9vay5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5DYXNlcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGFnZV90dXJuJyk7XG4gICAgICB0aGlzLm9wZW5DYXNlU2VsZWN0b3IoKTtcbiAgICB9KTtcbiAgICB0aGlzLmVsQnRuQ2xvc2VDYXNlcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuZWxPdmVybGF5Q2FzZXMuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuQ2hlY2tDbHVlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdWJtaXRDdXJyZW50U2VsZWN0aW9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuRGVmTmV4dC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgncGFnZV90dXJuJyk7XG4gICAgICB0aGlzLmVsT3ZlcmxheURlZi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuYWR2YW5jZUFmdGVyQ2FyZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0bk5leHRDYXNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwYWdlX3R1cm4nKTtcbiAgICAgIHRoaXMuZWxPdmVybGF5Q2FzZURvbmUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICBjb25zdCBuZXh0SWR4ID0gKHRoaXMuY2FzZUluZGV4ICsgMSkgJSBDQVNFUy5sZW5ndGg7XG4gICAgICB0aGlzLmxvYWRDYXNlKG5leHRJZHgsIGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5PcGVuSm91cm5hbEZyb21XaW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmVsT3ZlcmxheUNhc2VEb25lLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5vcGVuU2NyYXBib29rKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuUmV0cnlDYXNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwYWdlX3R1cm4nKTtcbiAgICAgIHRoaXMuZWxPdmVybGF5U211ZGdlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5meC5jbGVhckJsb3RzKCk7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICAgIC8vIFJlc3RhcnQgY2FzZSB3aXRoIHJhbmRvbWl6ZWQvbmV3IGNsdWUgb3JkZXIhXG4gICAgICB0aGlzLmxvYWRDYXNlKHRoaXMuY2FzZUluZGV4LCB0cnVlKTtcbiAgICB9KTtcblxuICAgIC8vIFBvaW50ZXIgdHJhY2tpbmcgb24gbWFudXNjcmlwdCBmb3IgQW1iZXIgSGlnaGxpZ2h0ZXIgTGVucyAmIGRyYWctdG8taGlnaGxpZ2h0XG4gICAgdGhpcy5lbFBhcmFncmFwaEJveC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnaGlnaGxpZ2h0JykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgaWR4ID0gdGhpcy50b2tlbkluZGV4RnJvbVBvaW50KGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIHRoaXMuZnguc2V0UG9pbnRlcihlLmNsaWVudFgsIGUuY2xpZW50WSwgdHJ1ZSk7XG4gICAgICBpZiAoaWR4ID09PSBudWxsIHx8IGlkeCA9PT0gdGhpcy50YXJnZXRUb2tlbklkeCkgcmV0dXJuO1xuXG4gICAgICB0aGlzLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5kcmFnU3RhcnRJZHggPSBpZHg7XG4gICAgICB0aGlzLmRyYWdFbmRJZHggPSBpZHg7XG4gICAgICB0aGlzLmVsUGFyYWdyYXBoQm94LnNldFBvaW50ZXJDYXB0dXJlPy4oZS5wb2ludGVySWQpO1xuICAgICAgdGhpcy5yZW5kZXJTZWxlY3Rpb25WaXN1YWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxQYXJhZ3JhcGhCb3guYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuZnguc2V0UG9pbnRlcihlLmNsaWVudFgsIGUuY2xpZW50WSwgdGhpcy5waGFzZSA9PT0gJ2hpZ2hsaWdodCcpO1xuICAgICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmcgfHwgdGhpcy5waGFzZSAhPT0gJ2hpZ2hsaWdodCcpIHJldHVybjtcbiAgICAgIGNvbnN0IGlkeCA9IHRoaXMudG9rZW5JbmRleEZyb21Qb2ludChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICBpZiAoaWR4ICE9PSBudWxsKSB7XG4gICAgICAgIHRoaXMuZHJhZ0VuZElkeCA9IGlkeDtcbiAgICAgICAgdGhpcy5yZW5kZXJTZWxlY3Rpb25WaXN1YWwoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IGZpbmlzaERyYWcgPSAoZTogUG9pbnRlckV2ZW50KSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZykgcmV0dXJuO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgICB0aGlzLmVsUGFyYWdyYXBoQm94LnJlbGVhc2VQb2ludGVyQ2FwdHVyZT8uKGUucG9pbnRlcklkKTtcblxuICAgICAgaWYgKHRoaXMuZHJhZ1N0YXJ0SWR4ID09PSBudWxsIHx8IHRoaXMuZHJhZ0VuZElkeCA9PT0gbnVsbCkgcmV0dXJuO1xuICAgICAgY29uc3QgbWluSSA9IE1hdGgubWluKHRoaXMuZHJhZ1N0YXJ0SWR4LCB0aGlzLmRyYWdFbmRJZHgpO1xuICAgICAgY29uc3QgbWF4SSA9IE1hdGgubWF4KHRoaXMuZHJhZ1N0YXJ0SWR4LCB0aGlzLmRyYWdFbmRJZHgpO1xuXG4gICAgICBpZiAobWF4SSA+IG1pbkkpIHtcbiAgICAgICAgLy8gUGxheWVyIGRyYWdnZWQgYWNyb3NzIDIrIHdvcmRzIC0+IGV2YWx1YXRlIGltbWVkaWF0ZWx5IVxuICAgICAgICB0aGlzLnRhcEFuY2hvcklkeCA9IG51bGw7XG4gICAgICAgIHRoaXMuZXZhbHVhdGVIaWdobGlnaHRSYW5nZShtaW5JLCBtYXhJLCBlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBTaW5nbGUgdGFwOiBzdXBwb3J0IHRhcC1zdGFydCB0aGVuIHRhcC1lbmQgZm9yIG1vYmlsZSBhY2Nlc3NpYmlsaXR5XG4gICAgICAgIGlmICh0aGlzLnRhcEFuY2hvcklkeCA9PT0gbnVsbCkge1xuICAgICAgICAgIHRoaXMudGFwQW5jaG9ySWR4ID0gbWluSTtcbiAgICAgICAgICB0aGlzLnJlbmRlclNlbGVjdGlvblZpc3VhbCgpO1xuICAgICAgICAgIHRoaXMuc2V0SGludCgnTm93IHRhcCB0aGUgbGFzdCB3b3JkIG9mIHRoZSBjbHVlIHBocmFzZSAob3IgZHJhZyBhY3Jvc3MgaXQpLicsICdub3JtYWwnKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnRhcEFuY2hvcklkeCA9PT0gbWluSSkge1xuICAgICAgICAgIHRoaXMudGFwQW5jaG9ySWR4ID0gbnVsbDtcbiAgICAgICAgICB0aGlzLmRyYWdTdGFydElkeCA9IG51bGw7XG4gICAgICAgICAgdGhpcy5kcmFnRW5kSWR4ID0gbnVsbDtcbiAgICAgICAgICB0aGlzLnJlbmRlclNlbGVjdGlvblZpc3VhbCgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IGEgPSBNYXRoLm1pbih0aGlzLnRhcEFuY2hvcklkeCwgbWluSSk7XG4gICAgICAgICAgY29uc3QgYiA9IE1hdGgubWF4KHRoaXMudGFwQW5jaG9ySWR4LCBtaW5JKTtcbiAgICAgICAgICB0aGlzLmRyYWdTdGFydElkeCA9IGE7XG4gICAgICAgICAgdGhpcy5kcmFnRW5kSWR4ID0gYjtcbiAgICAgICAgICB0aGlzLnRhcEFuY2hvcklkeCA9IG51bGw7XG4gICAgICAgICAgdGhpcy5yZW5kZXJTZWxlY3Rpb25WaXN1YWwoKTtcbiAgICAgICAgICB0aGlzLmV2YWx1YXRlSGlnaGxpZ2h0UmFuZ2UoYSwgYiwgZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfTtcblxuICAgIHRoaXMuZWxQYXJhZ3JhcGhCb3guYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgZmluaXNoRHJhZyk7XG4gICAgdGhpcy5lbFBhcmFncmFwaEJveC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgZmluaXNoRHJhZyk7XG4gICAgdGhpcy5lbFBhcmFncmFwaEJveC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybGVhdmUnLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZykge1xuICAgICAgICB0aGlzLmZ4LnNldFBvaW50ZXIoLTIwMCwgLTIwMCwgZmFsc2UpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnbScpIHtcbiAgICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2NhcmQnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuZWxCdG5EZWZOZXh0LmNsaWNrKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnZGlhbCcpIHtcbiAgICAgICAgY29uc3QgbiA9IE51bWJlcihlLmtleSk7XG4gICAgICAgIGlmIChuID49IDEgJiYgbiA8PSA0KSB7XG4gICAgICAgICAgY29uc3QgYnRucyA9IHRoaXMuZWxEaWFsT3B0aW9ucy5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmRpYWwtb3B0Jyk7XG4gICAgICAgICAgY29uc3QgYnRuID0gYnRuc1tuIC0gMV07XG4gICAgICAgICAgaWYgKGJ0biAmJiAhYnRuLmRpc2FibGVkKSBidG4uY2xpY2soKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50Q2FzZSgpOiBDYXNlRmlsZSB7XG4gICAgcmV0dXJuIENBU0VTW3RoaXMuY2FzZUluZGV4XTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3VycmVudENsdWUoKTogQ2x1ZUl0ZW0ge1xuICAgIGNvbnN0IGMgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG4gICAgcmV0dXJuIGMuY2x1ZXNbdGhpcy5jbHVlT3JkZXJbdGhpcy5jbHVlUG9zXV07XG4gIH1cblxuICBwcml2YXRlIGxvYWRDYXNlKGluZGV4OiBudW1iZXIsIHNodWZmbGVDbHVlczogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuY2FzZUluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oQ0FTRVMubGVuZ3RoIC0gMSwgaW5kZXgpKTtcbiAgICB0aGlzLnNhdmUuY3VycmVudENhc2VJbmRleCA9IHRoaXMuY2FzZUluZGV4O1xuICAgIGNvbnN0IGMgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG4gICAgdGhpcy5jbHVlT3JkZXIgPSBjLmNsdWVzLm1hcCgoXywgaSkgPT4gaSk7XG4gICAgaWYgKHNodWZmbGVDbHVlcyAmJiB0aGlzLmNsdWVPcmRlci5sZW5ndGggPiAxKSB7XG4gICAgICAvLyBSb3RhdGUvc2h1ZmZsZSBzbyBjbHVlIHBvc2l0aW9ucyBmZWVsIGZyZXNoIG9uIHJldHJ5XG4gICAgICBmb3IgKGxldCBpID0gdGhpcy5jbHVlT3JkZXIubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgICAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgICAgIFt0aGlzLmNsdWVPcmRlcltpXSwgdGhpcy5jbHVlT3JkZXJbal1dID0gW3RoaXMuY2x1ZU9yZGVyW2pdLCB0aGlzLmNsdWVPcmRlcltpXV07XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuY2x1ZVBvcyA9IDA7XG4gICAgdGhpcy5lbmVyZ3kgPSBNQVhfRU5FUkdZO1xuICAgIHRoaXMubG9hZEN1cnJlbnRDbHVlKCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TYXZlUmVxdWVzdGVkKHRoaXMuZ2V0U2F2ZURhdGEoKSk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRDdXJyZW50Q2x1ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgIGNvbnN0IGNsdWUgPSB0aGlzLmdldEN1cnJlbnRDbHVlKCk7XG5cbiAgICB0aGlzLnBoYXNlID0gJ2hpZ2hsaWdodCc7XG4gICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnU3RhcnRJZHggPSBudWxsO1xuICAgIHRoaXMuZHJhZ0VuZElkeCA9IG51bGw7XG4gICAgdGhpcy50YXBBbmNob3JJZHggPSBudWxsO1xuICAgIHRoaXMuZnguY2xlYXJDbHVlVGhyZWFkKCk7XG4gICAgdGhpcy5lbE1hbnVzY3JpcHRDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ2NsdWUtZm91bmQnKTtcbiAgICB0aGlzLmVsRGlhbFBhbmVsLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuXG4gICAgLy8gVG9rZW5pemUgcGFyYWdyYXBoICYgbG9jYXRlIHRhcmdldCB3b3JkICsgZXhhY3QgY2x1ZSBwaHJhc2VcbiAgICBjb25zdCByYXdXb3JkcyA9IGNsdWUucGFyYWdyYXBoLnNwbGl0KC9cXHMrLyk7XG4gICAgY29uc3QgY2x1ZVdvcmRzID0gY2x1ZS5jbHVlUGhyYXNlLnNwbGl0KC9cXHMrLykubWFwKCh3KSA9PiB0aGlzLm5vcm1hbGl6ZVdvcmQodykpO1xuICAgIGNvbnN0IHRhcmdldE5vcm0gPSB0aGlzLm5vcm1hbGl6ZVdvcmQoY2x1ZS50YXJnZXRXb3JkKTtcblxuICAgIHRoaXMudG9rZW5zID0gcmF3V29yZHMubWFwKChyYXcsIGluZGV4KSA9PiAoe1xuICAgICAgaW5kZXgsXG4gICAgICByYXcsXG4gICAgICBjbGVhbjogdGhpcy5ub3JtYWxpemVXb3JkKHJhdyksXG4gICAgICBpc1RhcmdldDogZmFsc2UsXG4gICAgICBpc0NsdWU6IGZhbHNlLFxuICAgIH0pKTtcblxuICAgIHRoaXMudGFyZ2V0VG9rZW5JZHggPSB0aGlzLnRva2Vucy5maW5kSW5kZXgoKHQpID0+IHQuY2xlYW4gPT09IHRhcmdldE5vcm0pO1xuICAgIGlmICh0aGlzLnRhcmdldFRva2VuSWR4ID49IDApIHtcbiAgICAgIHRoaXMudG9rZW5zW3RoaXMudGFyZ2V0VG9rZW5JZHhdLmlzVGFyZ2V0ID0gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBGaW5kIGNvbnRpZ3VvdXMgY2x1ZSBwaHJhc2Ugc2VxdWVuY2VcbiAgICB0aGlzLmNsdWVTdGFydElkeCA9IC0xO1xuICAgIHRoaXMuY2x1ZUVuZElkeCA9IC0xO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHRoaXMudG9rZW5zLmxlbmd0aCAtIGNsdWVXb3Jkcy5sZW5ndGg7IGkrKykge1xuICAgICAgbGV0IG1hdGNoID0gdHJ1ZTtcbiAgICAgIGZvciAobGV0IGogPSAwOyBqIDwgY2x1ZVdvcmRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgIGlmICh0aGlzLnRva2Vuc1tpICsgal0uY2xlYW4gIT09IGNsdWVXb3Jkc1tqXSkge1xuICAgICAgICAgIG1hdGNoID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmIChtYXRjaCkge1xuICAgICAgICB0aGlzLmNsdWVTdGFydElkeCA9IGk7XG4gICAgICAgIHRoaXMuY2x1ZUVuZElkeCA9IGkgKyBjbHVlV29yZHMubGVuZ3RoIC0gMTtcbiAgICAgICAgZm9yIChsZXQgaiA9IGk7IGogPD0gdGhpcy5jbHVlRW5kSWR4OyBqKyspIHtcbiAgICAgICAgICB0aGlzLnRva2Vuc1tqXS5pc0NsdWUgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNodWZmbGUgZGlhbCBvcHRpb25zIGRldGVybWluaXN0aWNhbGx5IHBlciBjbHVlIGxvYWRcbiAgICB0aGlzLmN1cnJlbnRPcHRpb25zID0gWy4uLmNsdWUub3B0aW9uc107XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY3VycmVudE9wdGlvbnMubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgICAgW3RoaXMuY3VycmVudE9wdGlvbnNbaV0sIHRoaXMuY3VycmVudE9wdGlvbnNbal1dID0gW3RoaXMuY3VycmVudE9wdGlvbnNbal0sIHRoaXMuY3VycmVudE9wdGlvbnNbaV1dO1xuICAgIH1cblxuICAgIC8vIFJlbmRlciBIVUQgJiBNYW51c2NyaXB0XG4gICAgdGhpcy51cGRhdGVIVUQoKTtcbiAgICB0aGlzLmVsTWFudXNjcmlwdFRhZy50ZXh0Q29udGVudCA9IGAke2MuZXhoaWJpdExhYmVsfSBcdTAwQjcgV29yZCAke3RoaXMuY2x1ZVBvcyArIDF9IG9mICR7Yy5jbHVlcy5sZW5ndGh9YDtcbiAgICB0aGlzLmVsU3RlcEJhbm5lci50ZXh0Q29udGVudCA9ICdTdGVwIDE6IEhpZ2hsaWdodCB0aGUgY29udGV4dC1jbHVlIHBocmFzZSc7XG4gICAgdGhpcy5lbFN0ZXBCYW5uZXIuY2xhc3NOYW1lID0gJ3N0ZXAtYmFubmVyJztcbiAgICB0aGlzLnNldEhpbnQoXG4gICAgICAnU3dlZXAgeW91ciBhbWJlciBsZW5zIGFjcm9zcyAob3IgdGFwIHN0YXJ0ICYgZW5kIG9mKSB0aGUgc2lnbmFsIHBocmFzZSB0aGF0IHJldmVhbHMgdGhlIGZhZGVkIHdvcmQuJyxcbiAgICAgICdub3JtYWwnLFxuICAgICk7XG4gICAgdGhpcy5lbEJ0bkNoZWNrQ2x1ZS5kaXNhYmxlZCA9IHRydWU7XG5cbiAgICB0aGlzLnJlbmRlclBhcmFncmFwaCgpO1xuICAgIHRoaXMucmVuZGVyRGlhbChmYWxzZSk7XG4gICAgdGhpcy5zZXROZWVkbGVBbmdsZSgtNTUpO1xuICB9XG5cbiAgcHJpdmF0ZSBub3JtYWxpemVXb3JkKHM6IHN0cmluZyk6IHN0cmluZyB7XG4gICAgcmV0dXJuIHMudG9Mb3dlckNhc2UoKS5yZXBsYWNlKC9eW15hLXowLTldK3xbXmEtejAtOV0rJC9nLCAnJyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBhcmFncmFwaCgpOiB2b2lkIHtcbiAgICB0aGlzLmVsUGFyYWdyYXBoQm94LmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMudG9rZW5zLmZvckVhY2goKHRvaywgaSkgPT4ge1xuICAgICAgY29uc3Qgc3BhbiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHNwYW4uY2xhc3NOYW1lID0gJ3dvcmQtdG9rJztcbiAgICAgIHNwYW4uZGF0YXNldC5pZHggPSBTdHJpbmcoaSk7XG4gICAgICBzcGFuLnRleHRDb250ZW50ID0gdG9rLnJhdztcbiAgICAgIGlmICh0b2suaXNUYXJnZXQpIHtcbiAgICAgICAgc3Bhbi5jbGFzc0xpc3QuYWRkKCdmYWRlZC10YXJnZXQnKTtcbiAgICAgICAgc3Bhbi50aXRsZSA9ICdGYWRlZCBteXN0ZXJ5IHdvcmQnO1xuICAgICAgfVxuICAgICAgdGhpcy5lbFBhcmFncmFwaEJveC5hcHBlbmRDaGlsZChzcGFuKTtcbiAgICAgIGlmIChpIDwgdGhpcy50b2tlbnMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLmVsUGFyYWdyYXBoQm94LmFwcGVuZENoaWxkKGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKCcgJykpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2tlbkluZGV4RnJvbVBvaW50KHg6IG51bWJlciwgeTogbnVtYmVyKTogbnVtYmVyIHwgbnVsbCB7XG4gICAgY29uc3QgZWwgPSBkb2N1bWVudC5lbGVtZW50RnJvbVBvaW50KHgsIHkpIGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICBpZiAoIWVsIHx8ICFlbC5jbGFzc0xpc3QuY29udGFpbnMoJ3dvcmQtdG9rJykpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGlkeCA9IE51bWJlcihlbC5kYXRhc2V0LmlkeCk7XG4gICAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZShpZHgpID8gaWR4IDogbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2VsZWN0aW9uVmlzdWFsKCk6IHZvaWQge1xuICAgIGNvbnN0IHNwYW5zID0gdGhpcy5lbFBhcmFncmFwaEJveC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLndvcmQtdG9rJyk7XG4gICAgY29uc3QgaGFzUmFuZ2UgPSB0aGlzLmRyYWdTdGFydElkeCAhPT0gbnVsbCAmJiB0aGlzLmRyYWdFbmRJZHggIT09IG51bGw7XG4gICAgY29uc3QgbWluSSA9IGhhc1JhbmdlID8gTWF0aC5taW4odGhpcy5kcmFnU3RhcnRJZHghLCB0aGlzLmRyYWdFbmRJZHghKSA6IC0xO1xuICAgIGNvbnN0IG1heEkgPSBoYXNSYW5nZSA/IE1hdGgubWF4KHRoaXMuZHJhZ1N0YXJ0SWR4ISwgdGhpcy5kcmFnRW5kSWR4ISkgOiAtMTtcblxuICAgIHNwYW5zLmZvckVhY2goKHMsIGlkeCkgPT4ge1xuICAgICAgcy5jbGFzc0xpc3QucmVtb3ZlKCdzZWxlY3RlZCcsICdhbmNob3Itc3RhcnQnKTtcbiAgICAgIGlmIChpZHggPT09IHRoaXMudGFyZ2V0VG9rZW5JZHgpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnRhcEFuY2hvcklkeCA9PT0gaWR4KSB7XG4gICAgICAgIHMuY2xhc3NMaXN0LmFkZCgnYW5jaG9yLXN0YXJ0Jyk7XG4gICAgICB9IGVsc2UgaWYgKGhhc1JhbmdlICYmIGlkeCA+PSBtaW5JICYmIGlkeCA8PSBtYXhJKSB7XG4gICAgICAgIHMuY2xhc3NMaXN0LmFkZCgnc2VsZWN0ZWQnKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5DaGVja0NsdWUuZGlzYWJsZWQgPSAhKGhhc1JhbmdlICYmIG1heEkgPj0gbWluSSAmJiB0aGlzLnBoYXNlID09PSAnaGlnaGxpZ2h0Jyk7XG4gIH1cblxuICBwcml2YXRlIHN1Ym1pdEN1cnJlbnRTZWxlY3Rpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdoaWdobGlnaHQnKSByZXR1cm47XG4gICAgaWYgKHRoaXMuZHJhZ1N0YXJ0SWR4ID09PSBudWxsIHx8IHRoaXMuZHJhZ0VuZElkeCA9PT0gbnVsbCkgcmV0dXJuO1xuICAgIGNvbnN0IG1pbkkgPSBNYXRoLm1pbih0aGlzLmRyYWdTdGFydElkeCwgdGhpcy5kcmFnRW5kSWR4KTtcbiAgICBjb25zdCBtYXhJID0gTWF0aC5tYXgodGhpcy5kcmFnU3RhcnRJZHgsIHRoaXMuZHJhZ0VuZElkeCk7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuZWxQYXJhZ3JhcGhCb3guZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgdGhpcy5ldmFsdWF0ZUhpZ2hsaWdodFJhbmdlKG1pbkksIG1heEksIHJlY3QubGVmdCArIHJlY3Qud2lkdGggLyAyLCByZWN0LnRvcCArIHJlY3QuaGVpZ2h0IC8gMik7XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlSGlnaGxpZ2h0UmFuZ2UobWluSTogbnVtYmVyLCBtYXhJOiBudW1iZXIsIHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2hpZ2hsaWdodCcpIHJldHVybjtcblxuICAgIC8vIEV4Y2x1ZGUgdGFyZ2V0IHdvcmQgaWYgdXNlciBzd2VwdCBzbGlnaHRseSBvbnRvIGl0XG4gICAgY29uc3Qgc2VsSW5kaWNlczogbnVtYmVyW10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gbWluSTsgaSA8PSBtYXhJOyBpKyspIHtcbiAgICAgIGlmIChpICE9PSB0aGlzLnRhcmdldFRva2VuSWR4KSBzZWxJbmRpY2VzLnB1c2goaSk7XG4gICAgfVxuXG4gICAgY29uc3QgY2x1ZUxlbiA9IHRoaXMuY2x1ZUVuZElkeCAtIHRoaXMuY2x1ZVN0YXJ0SWR4ICsgMTtcbiAgICBsZXQgb3ZlcmxhcCA9IDA7XG4gICAgbGV0IGV4dHJhID0gMDtcbiAgICBmb3IgKGNvbnN0IGlkeCBvZiBzZWxJbmRpY2VzKSB7XG4gICAgICBpZiAoaWR4ID49IHRoaXMuY2x1ZVN0YXJ0SWR4ICYmIGlkeCA8PSB0aGlzLmNsdWVFbmRJZHgpIG92ZXJsYXArKztcbiAgICAgIGVsc2UgZXh0cmErKztcbiAgICB9XG5cbiAgICAvLyBGb3JnaXZpbmcgeWV0IGFjY3VyYXRlIGNvbnRleHQtY2x1ZSBwaHJhc2UgbWF0Y2hpbmc6XG4gICAgLy8gTXVzdCBjYXB0dXJlIGF0IGxlYXN0IDY1JSBvZiB0aGUgY2x1ZSBwaHJhc2UgKGFuZCBhdCBsZWFzdCAyIHdvcmRzKSB3aXRob3V0IGdyYWJiaW5nID4gMyB1bnJlbGF0ZWQgd29yZHMuXG4gICAgY29uc3QgcmF0aW8gPSBjbHVlTGVuID4gMCA/IG92ZXJsYXAgLyBjbHVlTGVuIDogMDtcbiAgICBjb25zdCBpc01hdGNoID0gcmF0aW8gPj0gMC42NSAmJiBvdmVybGFwID49IE1hdGgubWluKDIsIGNsdWVMZW4pICYmIGV4dHJhIDw9IDM7XG5cbiAgICBpZiAoaXNNYXRjaCkge1xuICAgICAgdGhpcy5vbkNvcnJlY3RIaWdobGlnaHQoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vbldyb25nSGlnaGxpZ2h0KHNlbEluZGljZXMsIHB4LCBweSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvbkNvcnJlY3RIaWdobGlnaHQoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdkaWFsJztcbiAgICB0aGlzLmZ4LnNldFBvaW50ZXIoLTIwMCwgLTIwMCwgZmFsc2UpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnaW5rX3NjcmF0Y2gnKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE4KTtcblxuICAgIGNvbnN0IGNsdWUgPSB0aGlzLmdldEN1cnJlbnRDbHVlKCk7XG4gICAgdGhpcy5lbE1hbnVzY3JpcHRDYXJkLmNsYXNzTGlzdC5hZGQoJ2NsdWUtZm91bmQnKTtcbiAgICB0aGlzLmVsQnRuQ2hlY2tDbHVlLmRpc2FibGVkID0gdHJ1ZTtcblxuICAgIC8vIEhpZ2hsaWdodCBleGFjdCBjb250ZXh0LWNsdWUgcGhyYXNlIGluIGdvbGRlbiBwYXJjaG1lbnQgZ2xvd1xuICAgIGNvbnN0IHNwYW5zID0gdGhpcy5lbFBhcmFncmFwaEJveC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLndvcmQtdG9rJyk7XG4gICAgc3BhbnMuZm9yRWFjaCgocywgaWR4KSA9PiB7XG4gICAgICBzLmNsYXNzTGlzdC5yZW1vdmUoJ3NlbGVjdGVkJywgJ2FuY2hvci1zdGFydCcsICdjbHVlLXdyb25nJyk7XG4gICAgICBpZiAoaWR4ID49IHRoaXMuY2x1ZVN0YXJ0SWR4ICYmIGlkeCA8PSB0aGlzLmNsdWVFbmRJZHgpIHtcbiAgICAgICAgcy5jbGFzc0xpc3QuYWRkKCdjbHVlLWNvcnJlY3QnKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIERyYXcgZ2xvd2luZyBnb2xkZW4gY2x1ZS1saW5rIHRocmVhZCBmcm9tIHRoZSBjbHVlIHBocmFzZSBtaWRwb2ludCB0byB0aGUgZmFkZWQgdGFyZ2V0IHdvcmRcbiAgICBjb25zdCB0YXJnZXRTcGFuID0gc3BhbnNbdGhpcy50YXJnZXRUb2tlbklkeF07XG4gICAgY29uc3QgY2x1ZU1pZFNwYW4gPSBzcGFuc1tNYXRoLmZsb29yKCh0aGlzLmNsdWVTdGFydElkeCArIHRoaXMuY2x1ZUVuZElkeCkgLyAyKV07XG4gICAgaWYgKHRhcmdldFNwYW4gJiYgY2x1ZU1pZFNwYW4pIHtcbiAgICAgIGNvbnN0IHIxID0gY2x1ZU1pZFNwYW4uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBjb25zdCByMiA9IHRhcmdldFNwYW4uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICB0aGlzLmZ4LnNldENsdWVUaHJlYWQoXG4gICAgICAgIHIxLmxlZnQgKyByMS53aWR0aCAvIDIsXG4gICAgICAgIHIxLnRvcCArIHIxLmhlaWdodCAvIDIsXG4gICAgICAgIHIyLmxlZnQgKyByMi53aWR0aCAvIDIsXG4gICAgICAgIHIyLnRvcCArIHIyLmhlaWdodCAvIDIsXG4gICAgICApO1xuICAgIH1cblxuICAgIHRoaXMuZWxTdGVwQmFubmVyLnRleHRDb250ZW50ID0gJ1N0ZXAgMjogUGljayB0aGUgbWF0Y2hpbmcgbWVhbmluZyBvbiB0aGUgZGlhbCc7XG4gICAgdGhpcy5lbFN0ZXBCYW5uZXIuY2xhc3NOYW1lID0gJ3N0ZXAtYmFubmVyIHBoYXNlLWRpYWwnO1xuICAgIHRoaXMuc2V0SGludChcbiAgICAgIGBDbHVlIHNwb3R0ZWQhICgke2NsdWUuY2x1ZVR5cGV9IGNsdWUpIFx1MjAxNCBOb3cgc2VsZWN0IHRoZSBtYXRjaGluZyBtZWFuaW5nIG9uIHRoZSBNZWFuaW5nIERpYWwuYCxcbiAgICAgICdzdWNjZXNzJyxcbiAgICApO1xuXG4gICAgLy8gTmFycm93IHRoZSBNZWFuaW5nIERpYWwhXG4gICAgdGhpcy5lbERpYWxQYW5lbC5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICB0aGlzLnJlbmRlckRpYWwodHJ1ZSk7XG4gICAgdGhpcy5zZXROZWVkbGVBbmdsZSgwKTtcbiAgfVxuXG4gIHByaXZhdGUgb25Xcm9uZ0hpZ2hsaWdodChzZWxJbmRpY2VzOiBudW1iZXJbXSwgcHg6IG51bWJlciwgcHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc211ZGdlJyk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigzNSk7XG4gICAgdGhpcy5meC5zcGF3bklua1NtdWRnZShweCwgcHksIGZhbHNlKTtcblxuICAgIGNvbnN0IHNwYW5zID0gdGhpcy5lbFBhcmFncmFwaEJveC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLndvcmQtdG9rJyk7XG4gICAgc2VsSW5kaWNlcy5mb3JFYWNoKChpZHgpID0+IHNwYW5zW2lkeF0/LmNsYXNzTGlzdC5hZGQoJ2NsdWUtd3JvbmcnKSk7XG4gICAgdGhpcy5lbE1hbnVzY3JpcHRDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ3NoYWtlJyk7XG4gICAgdm9pZCB0aGlzLmVsTWFudXNjcmlwdENhcmQub2Zmc2V0V2lkdGg7XG4gICAgdGhpcy5lbE1hbnVzY3JpcHRDYXJkLmNsYXNzTGlzdC5hZGQoJ3NoYWtlJyk7XG5cbiAgICBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHNwYW5zLmZvckVhY2goKHMpID0+IHMuY2xhc3NMaXN0LnJlbW92ZSgnc2VsZWN0ZWQnLCAnY2x1ZS13cm9uZycsICdhbmNob3Itc3RhcnQnKSk7XG4gICAgfSwgNDIwKTtcblxuICAgIHRoaXMuZHJhZ1N0YXJ0SWR4ID0gbnVsbDtcbiAgICB0aGlzLmRyYWdFbmRJZHggPSBudWxsO1xuICAgIHRoaXMudGFwQW5jaG9ySWR4ID0gbnVsbDtcbiAgICB0aGlzLmVsQnRuQ2hlY2tDbHVlLmRpc2FibGVkID0gdHJ1ZTtcblxuICAgIHRoaXMuZHJhaW5FbmVyZ3koJ05vdCB0aGUgY2x1ZSBwaHJhc2UhIExvb2sgZm9yIHNpZ25hbCB3b3JkcyBsaWtlIFwibWVhbmluZ1wiLCBcInN1Y2ggYXNcIiwgXCJ1bmxpa2VcIiwgb3IgXCJvclwiLicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJEaWFsKHVubG9ja2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY2x1ZSA9IHRoaXMuZ2V0Q3VycmVudENsdWUoKTtcbiAgICB0aGlzLmVsRGlhbE9wdGlvbnMuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBpZiAodW5sb2NrZWQpIHtcbiAgICAgIHRoaXMuZWxDbHVlVHlwZVBpbGwudGV4dENvbnRlbnQgPSBgJHtjbHVlLmNsdWVUeXBlLnRvVXBwZXJDYXNlKCl9IENMVUVgO1xuICAgICAgdGhpcy5lbENsdWVUeXBlUGlsbC5jbGFzc0xpc3QucmVtb3ZlKCdsb2NrZWQnKTtcbiAgICAgIHRoaXMuZWxEaWFsU3ViLnRleHRDb250ZW50ID0gJzEgZGlzdHJhY3RvciBlbGltaW5hdGVkISBDaG9vc2UgdGhlIHRydWUgbWVhbmluZzonO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVsQ2x1ZVR5cGVQaWxsLnRleHRDb250ZW50ID0gJ0xPQ0tFRCc7XG4gICAgICB0aGlzLmVsQ2x1ZVR5cGVQaWxsLmNsYXNzTGlzdC5hZGQoJ2xvY2tlZCcpO1xuICAgICAgdGhpcy5lbERpYWxTdWIudGV4dENvbnRlbnQgPSAnSGlnaGxpZ2h0IHRoZSBjbHVlIHBocmFzZSBmaXJzdCB0byBuYXJyb3cgdGhlIGRpYWwnO1xuICAgIH1cblxuICAgIGNvbnN0IGxldHRlcnMgPSBbJ0EnLCAnQicsICdDJywgJ0QnXTtcbiAgICBjb25zdCBhbmdsZXMgPSBbLTQwLCAtMTIsIDE2LCA0NF07XG5cbiAgICB0aGlzLmN1cnJlbnRPcHRpb25zLmZvckVhY2goKG9wdCwgaSkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdkaWFsLW9wdCc7XG4gICAgICBpZiAoIXVubG9ja2VkKSB7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCdsb2NrZWQtZGltJyk7XG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB9IGVsc2UgaWYgKG9wdC5lbGltaW5hdGVkT25OYXJyb3cpIHtcbiAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ2VsaW1pbmF0ZWQnKTtcbiAgICAgICAgYnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIH1cblxuICAgICAgYnRuLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImRpYWwtb3B0LWxldHRlclwiPiR7bGV0dGVyc1tpXX08L3NwYW4+PHNwYW4+JHtvcHQudGV4dH08L3NwYW4+YDtcblxuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2RpYWwnIHx8IGJ0bi5kaXNhYmxlZCkgcmV0dXJuO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2JyYXNzX2NsaWNrJyk7XG4gICAgICAgIHRoaXMuc2V0TmVlZGxlQW5nbGUoYW5nbGVzW2ldKTtcblxuICAgICAgICBpZiAob3B0LmNvcnJlY3QpIHtcbiAgICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnY29ycmVjdC1waWNrJyk7XG4gICAgICAgICAgdGhpcy5vbkNvcnJlY3REaWFsUGljayhidG4pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCd3cm9uZy1waWNrJyk7XG4gICAgICAgICAgYnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NtdWRnZScsIDEuMDgpO1xuICAgICAgICAgIGNvbnN0IHIgPSBidG4uZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAgICAgdGhpcy5meC5zcGF3bklua1NtdWRnZShyLmxlZnQgKyByLndpZHRoIC8gMiwgci50b3AgKyByLmhlaWdodCAvIDIsIGZhbHNlKTtcbiAgICAgICAgICB0aGlzLmRyYWluRW5lcmd5KCdUaGF0IG1lYW5pbmcgZG9lcyBub3QgbWF0Y2ggdGhlIGhpZ2hsaWdodGVkIGNsdWUgcGhyYXNlLiBUcnkgYW5vdGhlciBvcHRpb24hJyk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmVsRGlhbE9wdGlvbnMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb25Db3JyZWN0RGlhbFBpY2soYnRuOiBIVE1MQnV0dG9uRWxlbWVudCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnY2FyZCc7XG4gICAgY29uc3QgY2x1ZSA9IHRoaXMuZ2V0Q3VycmVudENsdWUoKTtcblxuICAgIC8vIFJlc3RvcmUgdGhlIGZhZGVkLWluayB0YXJnZXQgd29yZCBvbiB0aGUgbWFudXNjcmlwdFxuICAgIGNvbnN0IHNwYW5zID0gdGhpcy5lbFBhcmFncmFwaEJveC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLndvcmQtdG9rJyk7XG4gICAgc3BhbnNbdGhpcy50YXJnZXRUb2tlbklkeF0/LmNsYXNzTGlzdC5hZGQoJ3Jlc3RvcmVkJyk7XG5cbiAgICAvLyBTY29yZSAmIGVuZXJneSByZWNoYXJnZVxuICAgIGNvbnN0IHBvaW50cyA9IDEwMCArIE1hdGgucm91bmQodGhpcy5lbmVyZ3kgKiAwLjUpO1xuICAgIHRoaXMuc2F2ZS5zY29yZSArPSBwb2ludHM7XG4gICAgaWYgKHRoaXMuc2F2ZS5zY29yZSA+IHRoaXMuc2F2ZS5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuc2F2ZS5oaWdoU2NvcmUgPSB0aGlzLnNhdmUuc2NvcmU7XG4gICAgfVxuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5taW4oTUFYX0VORVJHWSwgdGhpcy5lbmVyZ3kgKyBTT0xWRV9SRUNIQVJHRSk7XG5cbiAgICBpZiAoIXRoaXMuc2F2ZS51bmxvY2tlZFdvcmRzLmluY2x1ZGVzKGNsdWUuaWQpKSB7XG4gICAgICB0aGlzLnNhdmUudW5sb2NrZWRXb3Jkcy5wdXNoKGNsdWUuaWQpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlSFVEKCk7XG4gICAgdGhpcy5jYWxsYmFja3Mub25TYXZlUmVxdWVzdGVkKHRoaXMuZ2V0U2F2ZURhdGEoKSk7XG5cbiAgICBjb25zdCByID0gYnRuLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHRoaXMuZnguc3Bhd25Hb2xkZW5CdXJzdChyLmxlZnQgKyByLndpZHRoIC8gMiwgci50b3AgKyByLmhlaWdodCAvIDIsIDI2KTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NoaW1lJyk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigyNSk7XG5cbiAgICAvLyBSZXZlYWwgSWxsdXN0cmF0ZWQgRGVmaW5pdGlvbiBDYXJkIG1vZGFsXG4gICAgdGhpcy5zaG93RGVmaW5pdGlvbkNhcmQoY2x1ZSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dEZWZpbml0aW9uQ2FyZChjbHVlOiBDbHVlSXRlbSk6IHZvaWQge1xuICAgIGNvbnN0IGNvbCA9IGNsdWUuaWNvbkluZGV4ICUgNDtcbiAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKGNsdWUuaWNvbkluZGV4IC8gNCk7XG4gICAgdGhpcy5lbERlZkljb24uc3R5bGUuYmFja2dyb3VuZFBvc2l0aW9uID0gYCR7KGNvbCAvIDMpICogMTAwfSUgJHsocm93IC8gMykgKiAxMDB9JWA7XG4gICAgdGhpcy5lbERlZlR5cGVCYWRnZS50ZXh0Q29udGVudCA9IGAke2NsdWUuY2x1ZVR5cGUudG9VcHBlckNhc2UoKX0gQ0xVRWA7XG4gICAgdGhpcy5lbERlZldvcmQudGV4dENvbnRlbnQgPSBjbHVlLndvcmQ7XG4gICAgdGhpcy5lbERlZlBvcy50ZXh0Q29udGVudCA9IGNsdWUucGFydE9mU3BlZWNoO1xuICAgIGNvbnN0IGNvcnJlY3RPcHQgPSBjbHVlLm9wdGlvbnMuZmluZCgobykgPT4gby5jb3JyZWN0KTtcbiAgICB0aGlzLmVsRGVmTWVhbmluZy50ZXh0Q29udGVudCA9IGNvcnJlY3RPcHQgPyBjb3JyZWN0T3B0LnRleHQgOiAnJztcbiAgICB0aGlzLmVsRGVmQ2x1ZUJveC5pbm5lckhUTUwgPSBgPHN0cm9uZz5DbHVlIFBocmFzZTo8L3N0cm9uZz4gXCIke2NsdWUuY2x1ZVBocmFzZX1cIjxicj4ke2NsdWUuZXhwbGFuYXRpb259YDtcbiAgICB0aGlzLmVsT3ZlcmxheURlZi5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZUFmdGVyQ2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgIHRoaXMuZnguY2xlYXJDbHVlVGhyZWFkKCk7XG5cbiAgICBpZiAodGhpcy5jbHVlUG9zICsgMSA8IGMuY2x1ZXMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmNsdWVQb3MrKztcbiAgICAgIHRoaXMubG9hZEN1cnJlbnRDbHVlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2FzZSBDb21wbGV0ZSEgVW5sb2NrIE9mZmljZSBVcGdyYWRlIVxuICAgIHRoaXMucGhhc2UgPSAnY2FzZV9jb21wbGV0ZSc7XG4gICAgaWYgKCF0aGlzLnNhdmUuY29tcGxldGVkQ2FzZXMuaW5jbHVkZXMoYy5pZCkpIHtcbiAgICAgIHRoaXMuc2F2ZS5jb21wbGV0ZWRDYXNlcy5wdXNoKGMuaWQpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuc2F2ZS51bmxvY2tlZFVwZ3JhZGVzLmluY2x1ZGVzKGMudXBncmFkZS5pZCkpIHtcbiAgICAgIHRoaXMuc2F2ZS51bmxvY2tlZFVwZ3JhZGVzLnB1c2goYy51cGdyYWRlLmlkKTtcbiAgICB9XG4gICAgdGhpcy5zYXZlLnNjb3JlICs9IDI1MDtcbiAgICBpZiAodGhpcy5zYXZlLnNjb3JlID4gdGhpcy5zYXZlLmhpZ2hTY29yZSkge1xuICAgICAgdGhpcy5zYXZlLmhpZ2hTY29yZSA9IHRoaXMuc2F2ZS5zY29yZTtcbiAgICB9XG5cbiAgICB0aGlzLmNhbGxiYWNrcy5vblVwZ3JhZGVzQ2hhbmdlZCh0aGlzLnNhdmUudW5sb2NrZWRVcGdyYWRlcyk7XG4gICAgdGhpcy5meC5zZXRHaWxkZWQodGhpcy5zYXZlLnVubG9ja2VkVXBncmFkZXMuaW5jbHVkZXMoJ2dpbGRlZF9sZW5zJykpO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uU2F2ZVJlcXVlc3RlZCh0aGlzLmdldFNhdmVEYXRhKCkpO1xuICAgIHRoaXMudXBkYXRlSFVEKCk7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Nhc2Vfc29sdmVkJyk7XG4gICAgdGhpcy5meC5zcGF3bkdvbGRlbkJ1cnN0KHdpbmRvdy5pbm5lcldpZHRoIC8gMiwgd2luZG93LmlubmVySGVpZ2h0IC8gMiwgMzYpO1xuXG4gICAgdGhpcy5lbFVwZ3JhZGVJbWcuc3JjID0gYy51cGdyYWRlLnNwcml0ZVBhdGg7XG4gICAgdGhpcy5lbENhc2VEb25lVGl0bGUudGV4dENvbnRlbnQgPSBgQ2FzZSAke2MuY2FzZU51bWJlcn0gU29sdmVkIWA7XG4gICAgdGhpcy5lbFVwZ3JhZGVOYW1lLnRleHRDb250ZW50ID0gYE9mZmljZSBVcGdyYWRlOiAke2MudXBncmFkZS5uYW1lfWA7XG4gICAgdGhpcy5lbFVwZ3JhZGVEZXNjLnRleHRDb250ZW50ID0gYy51cGdyYWRlLmRlc2NyaXB0aW9uO1xuICAgIHRoaXMuZWxCdG5OZXh0Q2FzZS50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLmNhc2VJbmRleCArIDEgPCBDQVNFUy5sZW5ndGggPyBgU3RhcnQgQ2FzZSAke3RoaXMuY2FzZUluZGV4ICsgMn1gIDogJ1JlcGxheSBmcm9tIENhc2UgMSc7XG4gICAgdGhpcy5lbE92ZXJsYXlDYXNlRG9uZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhaW5FbmVyZ3koZXJyb3JNc2c6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuZW5lcmd5ID0gTWF0aC5tYXgoMCwgdGhpcy5lbmVyZ3kgLSBXUk9OR19QRU5BTFRZKTtcbiAgICB0aGlzLnVwZGF0ZUhVRCgpO1xuICAgIHRoaXMuc2V0SGludChlcnJvck1zZywgJ2Vycm9yJyk7XG5cbiAgICBpZiAodGhpcy5lbmVyZ3kgPD0gMCkge1xuICAgICAgdGhpcy5waGFzZSA9ICdzbXVkZ2VkJztcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuZnguY2xlYXJDbHVlVGhyZWFkKCk7XG4gICAgICB0aGlzLmZ4LnNldFBvaW50ZXIoLTIwMCwgLTIwMCwgZmFsc2UpO1xuICAgICAgdGhpcy5meC5zcGF3bklua1NtdWRnZSh3aW5kb3cuaW5uZXJXaWR0aCAvIDIsIHdpbmRvdy5pbm5lckhlaWdodCAvIDIsIHRydWUpO1xuICAgICAgdGhpcy5lbE92ZXJsYXlTbXVkZ2UuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvcGVuU2NyYXBib29rKCk6IHZvaWQge1xuICAgIHRoaXMuZWxVcGdyYWRlc1N0cmlwLmlubmVySFRNTCA9ICcnO1xuICAgIENBU0VTLmZvckVhY2goKGMpID0+IHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gdGhpcy5zYXZlLnVubG9ja2VkVXBncmFkZXMuaW5jbHVkZXMoYy51cGdyYWRlLmlkKTtcbiAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBjaGlwLmNsYXNzTmFtZSA9IGB1cGdyYWRlLWNoaXAke3VubG9ja2VkID8gJycgOiAnIGxvY2tlZCd9YDtcbiAgICAgIGNoaXAudGV4dENvbnRlbnQgPSB1bmxvY2tlZCA/IGBcdTI3MTMgJHtjLnVwZ3JhZGUubmFtZX1gIDogYFx1RDgzRFx1REQxMiBDYXNlICR7Yy5jYXNlTnVtYmVyfTogJHtjLnVwZ3JhZGUubmFtZX1gO1xuICAgICAgdGhpcy5lbFVwZ3JhZGVzU3RyaXAuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsU2NyYXBib29rQ291bnRMYWJlbC50ZXh0Q29udGVudCA9IGBVbmxvY2tlZCBEZWZpbml0aW9uIENhcmRzICgke3RoaXMuc2F2ZS51bmxvY2tlZFdvcmRzLmxlbmd0aH0gLyAke0FMTF9DTFVFUy5sZW5ndGh9KWA7XG4gICAgdGhpcy5lbFNjcmFwYm9va0dyaWQuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBBTExfQ0xVRVMuZm9yRWFjaCgoY2x1ZSkgPT4ge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLnNhdmUudW5sb2NrZWRXb3Jkcy5pbmNsdWRlcyhjbHVlLmlkKTtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYHNjcmFwLWNhcmQke3VubG9ja2VkID8gJycgOiAnIGxvY2tlZCd9YDtcblxuICAgICAgaWYgKHVubG9ja2VkKSB7XG4gICAgICAgIGNvbnN0IGNvbCA9IGNsdWUuaWNvbkluZGV4ICUgNDtcbiAgICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihjbHVlLmljb25JbmRleCAvIDQpO1xuICAgICAgICBjb25zdCBjb3JyZWN0T3B0ID0gY2x1ZS5vcHRpb25zLmZpbmQoKG8pID0+IG8uY29ycmVjdCk7XG4gICAgICAgIGNhcmQuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzY3JhcC10aHVtYlwiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNwcml0ZS1pY29uXCIgc3R5bGU9XCJiYWNrZ3JvdW5kLXBvc2l0aW9uOiR7KGNvbCAvIDMpICogMTAwfSUgJHsocm93IC8gMykgKiAxMDB9JVwiPjwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzY3JhcC13b3JkXCI+JHtjbHVlLndvcmR9PC9kaXY+XG4gICAgICAgICAgPHNwYW4gY2xhc3M9XCJjbHVlLXR5cGUtcGlsbFwiIHN0eWxlPVwiZm9udC1zaXplOjEwcHg7cGFkZGluZzoycHggN3B4O2NvbG9yOiM1ZTNjMGU7YmFja2dyb3VuZDpyZ2JhKDI0NSwxNjYsMzUsMC4yMik7XCI+JHtjbHVlLmNsdWVUeXBlfTwvc3Bhbj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NyYXAtZGVmXCI+JHtjb3JyZWN0T3B0Py50ZXh0ID8/ICcnfTwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY2FyZC5pbm5lckhUTUwgPSBgXG4gICAgICAgICAgPGRpdiBjbGFzcz1cInNjcmFwLXRodW1iXCI+PzwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJzY3JhcC13b3JkXCI+RmFkZWQgRW50cnk8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2NyYXAtZGVmXCI+U29sdmUgbW9yZSBtYW51c2NyaXB0IGNsdWVzIHRvIHJlc3RvcmUgdGhpcyBjYXJkLjwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfVxuICAgICAgdGhpcy5lbFNjcmFwYm9va0dyaWQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsT3ZlcmxheVNjcmFwYm9vay5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgb3BlbkNhc2VTZWxlY3RvcigpOiB2b2lkIHtcbiAgICB0aGlzLmVsQ2FzZUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgQ0FTRVMuZm9yRWFjaCgoYywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBkb25lID0gdGhpcy5zYXZlLmNvbXBsZXRlZENhc2VzLmluY2x1ZGVzKGMuaWQpO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9IGBjYXNlLWl0ZW0tYnRuJHtpZHggPT09IHRoaXMuY2FzZUluZGV4ID8gJyBhY3RpdmUnIDogJyd9YDtcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzcGFuIHN0eWxlPVwiZm9udC1zaXplOjExcHg7dGV4dC10cmFuc2Zvcm06dXBwZXJjYXNlO2xldHRlci1zcGFjaW5nOjAuMDhlbTtjb2xvcjojOGE1ZDFjO2ZvbnQtd2VpZ2h0OjcwMDtcIj5cbiAgICAgICAgICBDYXNlICR7Yy5jYXNlTnVtYmVyfSAke2RvbmUgPyAnXHUwMEI3IFx1MjcxMyBTb2x2ZWQnIDogJyd9XG4gICAgICAgIDwvc3Bhbj5cbiAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LWZhbWlseTonU3BlY3RyYWwnLHNlcmlmO2ZvbnQtd2VpZ2h0OjcwMDtmb250LXNpemU6MThweDtjb2xvcjojMjYxNjBhO1wiPiR7Yy50aXRsZX08L3NwYW4+XG4gICAgICAgIDxzcGFuIHN0eWxlPVwiZm9udC1zaXplOjEyLjVweDtjb2xvcjojNWI0MzJiO1wiPlJld2FyZDogJHtjLnVwZ3JhZGUubmFtZX08L3NwYW4+XG4gICAgICBgO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BhZ2VfdHVybicpO1xuICAgICAgICB0aGlzLmVsT3ZlcmxheUNhc2VzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLmVsT3ZlcmxheVNtdWRnZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICAgIHRoaXMubG9hZENhc2UoaWR4LCBmYWxzZSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuZWxDYXNlTGlzdC5hcHBlbmRDaGlsZChidG4pO1xuICAgIH0pO1xuICAgIHRoaXMuZWxPdmVybGF5Q2FzZXMuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHNldE5lZWRsZUFuZ2xlKGRlZzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbEJyYXNzTmVlZGxlLnN0eWxlLnRyYW5zZm9ybSA9IGB0cmFuc2xhdGUoLTUwJSwgLTg1JSkgcm90YXRlKCR7ZGVnfWRlZylgO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRIaW50KG1zZzogc3RyaW5nLCB0b25lOiAnbm9ybWFsJyB8ICdlcnJvcicgfCAnc3VjY2VzcycpOiB2b2lkIHtcbiAgICB0aGlzLmVsSGludE1zZy50ZXh0Q29udGVudCA9IG1zZztcbiAgICB0aGlzLmVsSGludE1zZy5jbGFzc05hbWUgPSBgaGludC1tc2cke3RvbmUgPT09ICdub3JtYWwnID8gJycgOiBgICR7dG9uZX1gfWA7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhVRCgpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgIHRoaXMuZWxDYXNlS2lja2VyLnRleHRDb250ZW50ID0gYENhc2UgJHtjLmNhc2VOdW1iZXJ9IG9mICR7Q0FTRVMubGVuZ3RofSBcdTAwQjcgQ2x1ZSAke3RoaXMuY2x1ZVBvcyArIDF9LyR7Yy5jbHVlcy5sZW5ndGh9YDtcbiAgICB0aGlzLmVsQ2FzZU5hbWUudGV4dENvbnRlbnQgPSBjLnRpdGxlO1xuICAgIHRoaXMuZWxFbmVyZ3lGaWxsLnN0eWxlLndpZHRoID0gYCR7dGhpcy5lbmVyZ3l9JWA7XG4gICAgdGhpcy5lbEVuZXJneUZpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnbG93JywgdGhpcy5lbmVyZ3kgPD0gMjUpO1xuICAgIHRoaXMuZWxFbmVyZ3lWYWwudGV4dENvbnRlbnQgPSBgJHt0aGlzLmVuZXJneX0lYDtcbiAgICB0aGlzLmVsU2NvcmUudGV4dENvbnRlbnQgPSBgU2NvcmU6ICR7dGhpcy5zYXZlLnNjb3JlfWA7XG4gICAgdGhpcy5lbEJ0blNjcmFwYm9vay50ZXh0Q29udGVudCA9IGBKb3VybmFsICgke3RoaXMuc2F2ZS51bmxvY2tlZFdvcmRzLmxlbmd0aH0vJHtBTExfQ0xVRVMubGVuZ3RofSlgO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIHRoaXMuZWxCdG5NdXRlLnRleHRDb250ZW50ID0gdGhpcy5hdWRpby5pc011dGVkKCkgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICB9XG5cbiAgLy8gRGV0ZXJtaW5pc3RpYyBkZWJ1ZyBob29rcyBmb3IgYXV0b21hdGVkIHBsYXl0ZXN0c1xuICBkZWJ1Z0hpZ2hsaWdodENvcnJlY3QoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnaGlnaGxpZ2h0Jykge1xuICAgICAgdGhpcy5vbkNvcnJlY3RIaWdobGlnaHQoKTtcbiAgICB9XG4gIH1cblxuICBkZWJ1Z1BpY2tDb3JyZWN0RGlhbCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2RpYWwnKSByZXR1cm47XG4gICAgY29uc3QgaWR4ID0gdGhpcy5jdXJyZW50T3B0aW9ucy5maW5kSW5kZXgoKG8pID0+IG8uY29ycmVjdCk7XG4gICAgY29uc3QgYnRucyA9IHRoaXMuZWxEaWFsT3B0aW9ucy5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmRpYWwtb3B0Jyk7XG4gICAgaWYgKGlkeCA+PSAwICYmIGJ0bnNbaWR4XSkge1xuICAgICAgYnRuc1tpZHhdLmNsaWNrKCk7XG4gICAgfVxuICB9XG5cbiAgZGVidWdUcmlnZ2VyV3JvbmcoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnaGlnaGxpZ2h0Jykge1xuICAgICAgdGhpcy5vbldyb25nSGlnaGxpZ2h0KFswXSwgd2luZG93LmlubmVyV2lkdGggKiAwLjQsIHdpbmRvdy5pbm5lckhlaWdodCAqIDAuNDUpO1xuICAgIH1cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEdhbWVBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zMixcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZmFkZWRfaW5rX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9teXN0ZXJ5Lm1wMycsXG4gICAgICAgIGlua19zY3JhdGNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9pbmtfc2NyYXRjaC53YXYnLFxuICAgICAgICBzbXVkZ2U6ICdhc3NldHMvYXVkaW8vc2Z4X3NtdWRnZS53YXYnLFxuICAgICAgICBicmFzc19jbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfYnJhc3NfY2xpY2sud2F2JyxcbiAgICAgICAgY2hpbWU6ICdhc3NldHMvYXVkaW8vc2Z4X2NoaW1lLndhdicsXG4gICAgICAgIGNhc2Vfc29sdmVkOiAnYXNzZXRzL2F1ZGlvL3NmeF9jYXNlX3NvbHZlZC53YXYnLFxuICAgICAgICBwYWdlX3R1cm46ICdhc3NldHMvYXVkaW8vc2Z4X3BhZ2VfdHVybi53YXYnLFxuICAgICAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzIHdpdGhvdXQgYXVkaW8gY29kZWNcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0cnkge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzIsIGZhZGVNczogNjAwIH0pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU2FmZSBmYWxsYmFja1xuICAgIH1cbiAgfVxuXG4gIHBsYXlTZngoXG4gICAgbmFtZTogJ2lua19zY3JhdGNoJyB8ICdzbXVkZ2UnIHwgJ2JyYXNzX2NsaWNrJyB8ICdjaGltZScgfCAnY2FzZV9zb2x2ZWQnIHwgJ3BhZ2VfdHVybicsXG4gICAgcmF0ZSA9IDEsXG4gICk6IHZvaWQge1xuICAgIHRyeSB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KG5hbWUsIHsgcmF0ZSwgaml0dGVyOiAwLjA0IH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU2FmZSBmYWxsYmFja1xuICAgIH1cbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9ICF0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLmF1ZGlvLnNldE11dGVkKG5leHQpO1xuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgT2ZmaWNlVXBncmFkZUlkLCBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgQ0FTRVMgfSBmcm9tICcuL2RhdGEvY2FzZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdmYWRlZF9pbmtfc2F2ZV92MSc7XG5jb25zdCBISUdIX1NDT1JFX0tFWSA9ICdmYWRlZF9pbmtfaGlnaF9zY29yZSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBzY29yZTogMCxcbiAgaGlnaFNjb3JlOiAwLFxuICB1bmxvY2tlZFdvcmRzOiBbXSxcbiAgY29tcGxldGVkQ2FzZXM6IFtdLFxuICB1bmxvY2tlZFVwZ3JhZGVzOiBbXSxcbiAgY3VycmVudENhc2VJbmRleDogMCxcbn07XG5cbmNvbnN0IFZBTElEX1VQR1JBREVTID0gbmV3IFNldDxPZmZpY2VVcGdyYWRlSWQ+KFtcbiAgJ2JyYXNzX2xhbXAnLFxuICAnaW5rd2VsbF9xdWlsbCcsXG4gICdwb2NrZXRfd2F0Y2gnLFxuICAnZ2lsZGVkX2xlbnMnLFxuICAnd2F4X3NlYWwnLFxuXSk7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkR2FtZVNhdmUoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4gfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gIGNvbnN0IGhpZ2hSYXcgPSBhd2FpdCBsb2FkU3RhdGU8bnVtYmVyPihISUdIX1NDT1JFX0tFWSwgMCk7XG4gIGNvbnN0IGJhc2UgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICBiYXNlLmhpZ2hTY29yZSA9IE51bWJlci5pc0Zpbml0ZShoaWdoUmF3KSA/IE1hdGgubWF4KDAsIGhpZ2hSYXcpIDogMDtcbiAgICByZXR1cm4gYmFzZTtcbiAgfVxuICBjb25zdCBjYXNlSWR4ID0gTnVtYmVyLmlzRmluaXRlKHJhdy5jdXJyZW50Q2FzZUluZGV4KVxuICAgID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oQ0FTRVMubGVuZ3RoIC0gMSwgTWF0aC5mbG9vcihyYXcuY3VycmVudENhc2VJbmRleCEpKSlcbiAgICA6IDA7XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBzY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5zY29yZSkgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJhdy5zY29yZSEpKSA6IDAsXG4gICAgaGlnaFNjb3JlOiBNYXRoLm1heChcbiAgICAgIE51bWJlci5pc0Zpbml0ZShyYXcuaGlnaFNjb3JlKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IocmF3LmhpZ2hTY29yZSEpKSA6IDAsXG4gICAgICBOdW1iZXIuaXNGaW5pdGUoaGlnaFJhdykgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKGhpZ2hSYXcpKSA6IDAsXG4gICAgKSxcbiAgICB1bmxvY2tlZFdvcmRzOiBBcnJheS5pc0FycmF5KHJhdy51bmxvY2tlZFdvcmRzKVxuICAgICAgPyByYXcudW5sb2NrZWRXb3Jkcy5maWx0ZXIoKHcpOiB3IGlzIHN0cmluZyA9PiB0eXBlb2YgdyA9PT0gJ3N0cmluZycpXG4gICAgICA6IFtdLFxuICAgIGNvbXBsZXRlZENhc2VzOiBBcnJheS5pc0FycmF5KHJhdy5jb21wbGV0ZWRDYXNlcylcbiAgICAgID8gcmF3LmNvbXBsZXRlZENhc2VzLmZpbHRlcigoYyk6IGMgaXMgc3RyaW5nID0+IHR5cGVvZiBjID09PSAnc3RyaW5nJylcbiAgICAgIDogW10sXG4gICAgdW5sb2NrZWRVcGdyYWRlczogQXJyYXkuaXNBcnJheShyYXcudW5sb2NrZWRVcGdyYWRlcylcbiAgICAgID8gcmF3LnVubG9ja2VkVXBncmFkZXMuZmlsdGVyKCh1KTogdSBpcyBPZmZpY2VVcGdyYWRlSWQgPT4gVkFMSURfVVBHUkFERVMuaGFzKHUgYXMgT2ZmaWNlVXBncmFkZUlkKSlcbiAgICAgIDogW10sXG4gICAgY3VycmVudENhc2VJbmRleDogY2FzZUlkeCxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RHYW1lU2F2ZShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIGRhdGEpO1xuICBhd2FpdCBzYXZlU3RhdGUoSElHSF9TQ09SRV9LRVksIGRhdGEuaGlnaFNjb3JlKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgKCkgPT4ge1xuICAgICAgY29uc3Qgc25hcCA9IGdldFNuYXBzaG90KCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBbU0FWRV9LRVldOiBzbmFwLFxuICAgICAgICBbSElHSF9TQ09SRV9LRVldOiBzbmFwLmhpZ2hTY29yZSxcbiAgICAgIH07XG4gICAgfSxcbiAgICB7IGludGVydmFsTXM6IDEwMDAwIH0sXG4gICk7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7QUFhWixNQUFNLFlBQU4sY0FBd0IsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDbEM7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLFlBQXdCLENBQUM7QUFBQSxJQUN6QixtQkFBbUIsb0JBQUksSUFBcUI7QUFBQSxJQUM1QyxVQUFVO0FBQUEsSUFDVjtBQUFBLElBQ0E7QUFBQSxJQUVSLGNBQWM7QUFDWixZQUFNLEVBQUUsS0FBSyxZQUFZLENBQUM7QUFBQSxJQUM1QjtBQUFBLElBRUEsV0FBVyxJQUFzQjtBQUMvQixXQUFLLFlBQVk7QUFBQSxJQUNuQjtBQUFBLElBRUEsVUFBZ0I7QUFDZCxXQUFLLEtBQUssTUFBTSxXQUFXLGdDQUFnQztBQUMzRCxXQUFLLEtBQUssTUFBTSxhQUFhLCtCQUErQjtBQUM1RCxXQUFLLEtBQUssTUFBTSxnQkFBZ0Isa0NBQWtDO0FBQ2xFLFdBQUssS0FBSyxNQUFNLGNBQWMsaUNBQWlDO0FBQy9ELFdBQUssS0FBSyxNQUFNLGFBQWEsNkJBQTZCO0FBQUEsSUFDNUQ7QUFBQSxJQUVBLFNBQWU7QUFDYixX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
