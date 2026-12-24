import Phaser from 'phaser';
import { SCENE_LEVELS, SENSE_META } from '../data/scenes';
import type { SceneLevelData, SenseType } from '../types';

interface BloomBlob {
  nx: number;
  ny: number;
  targetRadius: number;
  currentRadius: number;
  sense: SenseType;
  seed: number;
  done: boolean;
}

interface FloatingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  maxAlpha: number;
  life: number;
  maxLife: number;
  color: number;
  kind: 'mote' | 'sparkle' | 'confetti' | 'splash';
  rot: number;
  vRot: number;
}

interface SoundRipple {
  nx: number;
  ny: number;
  age: number;
  maxAge: number;
  color: number;
}

const REVEAL_W = 1024;
const REVEAL_H = 512;

export class WatercolorScene extends Phaser.Scene {
  private currentLevel: SceneLevelData = SCENE_LEVELS[0];
  private unlockedSenses = new Set<SenseType>();
  private fullBloomActive = false;
  private isTitlePreview = true;
  private elapsed = 0;

  // Layout frame of the visible painting window in canvas coordinates
  private frameRect = { x: 0, y: 0, w: 800, h: 400 };
  private imgBounds = { x: 0, y: 0, w: 800, h: 400 };

  // Display objects
  private paperBackdrop!: Phaser.GameObjects.Rectangle;
  private bgSketch!: Phaser.GameObjects.Image;
  private bgColorReveal!: Phaser.GameObjects.Image;
  private propSketch!: Phaser.GameObjects.Image;
  private propColor!: Phaser.GameObjects.Image;
  private vfxGfx!: Phaser.GameObjects.Graphics;

  // Dynamic reveal CanvasTexture + offscreen mask canvas
  private revealTex!: Phaser.Textures.CanvasTexture;
  private maskCanvas!: HTMLCanvasElement;
  private maskCtx!: CanvasRenderingContext2D;
  private bloomBlobs: BloomBlob[] = [];
  private needsRevealRedraw = false;

  // Live sensory VFX state
  private particles: FloatingParticle[] = [];
  private soundRipples: SoundRipple[] = [];
  private soundPulseTimer = 0;
  private tasteSparkleTimer = 0;
  private sightMoteTimer = 0;
  private confettiTimer = 0;

  // Callbacks
  private onReadyCallback?: () => void;
  private resizeHandler?: () => void;
  private windowResizeHandler?: () => void;

  constructor() {
    super({ key: 'WatercolorScene' });
  }

  public setOnReady(cb: () => void): void {
    this.onReadyCallback = cb;
  }

  public preload(): void {
    for (const lvl of SCENE_LEVELS) {
      if (!this.textures.exists(lvl.bgColorKey)) {
        this.load.image(lvl.bgColorKey, lvl.bgColorPath);
      }
      if (!this.textures.exists(lvl.bgSketchKey)) {
        this.load.image(lvl.bgSketchKey, lvl.bgSketchPath);
      }
      if (!this.textures.exists(lvl.propColorKey)) {
        this.load.image(lvl.propColorKey, lvl.propColorPath);
      }
      if (!this.textures.exists(lvl.propSketchKey)) {
        this.load.image(lvl.propSketchKey, lvl.propSketchPath);
      }
    }
  }

  public create(): void {
    this.elapsed = 0;
    this.particles = [];
    this.soundRipples = [];
    this.bloomBlobs = [];
    this.unlockedSenses.clear();
    this.fullBloomActive = false;

    // Warm paper backdrop behind everything
    this.paperBackdrop = this.add
      .rectangle(0, 0, this.scale.width, this.scale.height, 0xefe6d5)
      .setOrigin(0, 0)
      .setDepth(0);

    // Offscreen mask canvas for organic watercolor bloom reveal
    this.maskCanvas = document.createElement('canvas');
    this.maskCanvas.width = REVEAL_W;
    this.maskCanvas.height = REVEAL_H;
    this.maskCtx = this.maskCanvas.getContext('2d')!;

    if (this.textures.exists('watercolor_reveal')) {
      this.revealTex = this.textures.get('watercolor_reveal') as Phaser.Textures.CanvasTexture;
    } else {
      this.revealTex = this.textures.createCanvas('watercolor_reveal', REVEAL_W, REVEAL_H)!;
    }

    // Scene layers
    this.bgSketch = this.add.image(0, 0, this.currentLevel.bgSketchKey).setDepth(1);
    this.bgColorReveal = this.add.image(0, 0, 'watercolor_reveal').setDepth(2);
    this.propSketch = this.add.image(0, 0, this.currentLevel.propSketchKey).setDepth(3);
    this.propColor = this.add.image(0, 0, this.currentLevel.propColorKey).setDepth(4).setAlpha(0);

    // VFX overlay graphics (steam ribbons, sound ripples, golden rays, sparkles, ink splashes)
    this.vfxGfx = this.add.graphics().setDepth(6);

    // Title preview: gently bloom a warm preview of Scene 1
    this.loadSceneLevel(SCENE_LEVELS[0], true);

    this.resizeHandler = () => this.syncLayout();
    this.windowResizeHandler = () => this.syncLayout();
    this.scale.on('resize', this.resizeHandler);
    window.addEventListener('resize', this.windowResizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) this.scale.off('resize', this.resizeHandler);
      if (this.windowResizeHandler) window.removeEventListener('resize', this.windowResizeHandler);
    });

    this.syncLayout();
    this.onReadyCallback?.();
  }

  public loadSceneLevel(level: SceneLevelData, titlePreview = false): void {
    this.currentLevel = level;
    this.isTitlePreview = titlePreview;
    this.unlockedSenses.clear();
    this.fullBloomActive = false;
    this.bloomBlobs = [];
    this.particles = [];
    this.soundRipples = [];

    this.bgSketch.setTexture(level.bgSketchKey);
    this.propSketch.setTexture(level.propSketchKey);
    this.propColor.setTexture(level.propColorKey);

    this.maskCtx.clearRect(0, 0, REVEAL_W, REVEAL_H);
    this.revealTex.clear();

    if (titlePreview) {
      // Soft inviting preview bloom in the center for the title screen
      this.propColor.setAlpha(0.85);
      this.bloomBlobs.push({
        nx: 0.5,
        ny: 0.52,
        targetRadius: 0.44,
        currentRadius: 0.06,
        sense: 'sight',
        seed: 1.2,
        done: false,
      });
      this.unlockedSenses.add('sight');
      this.unlockedSenses.add('smell');
      this.needsRevealRedraw = true;
    } else {
      this.propColor.setAlpha(0);
      this.revealTex.refresh();
    }

    this.syncLayout();
  }

  public triggerSenseBloom(sense: SenseType, nx: number, ny: number, radius: number): void {
    this.unlockedSenses.add(sense);
    this.bloomBlobs.push({
      nx,
      ny,
      targetRadius: radius,
      currentRadius: 0.02,
      sense,
      seed: this.bloomBlobs.length * 1.9 + 0.7,
      done: false,
    });
    this.needsRevealRedraw = true;

    // Reveal focal prop color progressively & pop it
    const targetAlpha = Math.min(1, 0.25 + this.unlockedSenses.size * 0.19);
    this.tweens.add({
      targets: this.propColor,
      alpha: targetAlpha,
      duration: 520,
      ease: 'Sine.easeOut',
    });

    const baseScale = this.propSketch.scaleX;
    this.tweens.add({
      targets: [this.propSketch, this.propColor],
      scaleX: baseScale * 1.07,
      scaleY: baseScale * 1.07,
      duration: 180,
      yoyo: true,
      ease: 'Back.easeOut',
    });

    // Burst sensory particles right at the bloom center
    const px = this.imgBounds.x + nx * this.imgBounds.w;
    const py = this.imgBounds.y + ny * this.imgBounds.h;
    const color = SENSE_META[sense].colorInt;
    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
      const spd = 28 + Math.random() * 72;
      this.particles.push({
        x: px,
        y: py,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 12,
        size: 3.5 + Math.random() * 5.5,
        alpha: 0.9,
        maxAlpha: 0.9,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.55,
        color,
        kind: sense === 'taste' ? 'sparkle' : 'mote',
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 3,
      });
    }

    if (sense === 'sound') {
      this.soundRipples.push({ nx, ny, age: 0, maxAge: 1.5, color });
    }
  }

  public triggerFullBloom(): void {
    this.fullBloomActive = true;
    this.bloomBlobs.push({
      nx: 0.5,
      ny: 0.5,
      targetRadius: 0.92,
      currentRadius: 0.1,
      sense: 'sight',
      seed: 4.2,
      done: false,
    });
    this.needsRevealRedraw = true;

    this.tweens.add({
      targets: this.propColor,
      alpha: 1,
      duration: 600,
      ease: 'Sine.easeOut',
    });

    // Celebration confetti burst across the painting
    const palette = [0xe5a84b, 0x5ba0d8, 0xa777e3, 0xe87366, 0x49b3a5, 0xfff3c4];
    for (let i = 0; i < 36; i++) {
      this.particles.push({
        x: this.frameRect.x + Math.random() * this.frameRect.w,
        y: this.frameRect.y + this.frameRect.h * (0.1 + Math.random() * 0.4),
        vx: (Math.random() - 0.5) * 75,
        vy: -40 - Math.random() * 55,
        size: 5 + Math.random() * 5,
        alpha: 0.95,
        maxAlpha: 0.95,
        life: 0,
        maxLife: 1.6 + Math.random() * 1.1,
        color: palette[i % palette.length],
        kind: 'confetti',
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 5,
      });
    }
  }

  public triggerInkSplash(): void {
    const cx = this.frameRect.x + this.frameRect.w * (0.35 + Math.random() * 0.3);
    const cy = this.frameRect.y + this.frameRect.h * (0.55 + Math.random() * 0.25);
    for (let i = 0; i < 12; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 25 + Math.random() * 65;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3 + Math.random() * 5,
        alpha: 0.72,
        maxAlpha: 0.72,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.3,
        color: 0x5d4b3c,
        kind: 'splash',
        rot: 0,
        vRot: 0,
      });
    }
  }

  public syncLayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    if (!this.paperBackdrop) return;

    this.paperBackdrop.setSize(w, h);

    if (this.isTitlePreview) {
      this.frameRect = { x: 0, y: 0, w, h };
    } else {
      const el = document.getElementById('canvas-window');
      const rect = el?.getBoundingClientRect();
      if (rect && rect.width > 40 && rect.height > 40) {
        this.frameRect = {
          x: rect.left,
          y: rect.top,
          w: rect.width,
          h: rect.height,
        };
      } else {
        this.frameRect = { x: 12, y: 58, w: Math.max(200, w - 24), h: Math.max(160, h * 0.48) };
      }
    }

    // Cover-fit the 2:1 painting inside frameRect so there are never empty bars
    const srcAspect = 2.0;
    const dstAspect = this.frameRect.w / Math.max(1, this.frameRect.h);
    let drawW: number;
    let drawH: number;
    if (dstAspect > srcAspect) {
      drawW = this.frameRect.w;
      drawH = drawW / srcAspect;
    } else {
      drawH = this.frameRect.h;
      drawW = drawH * srcAspect;
    }

    const cx = this.frameRect.x + this.frameRect.w * 0.5;
    const cy = this.frameRect.y + this.frameRect.h * 0.5;

    this.imgBounds = {
      x: cx - drawW * 0.5,
      y: cy - drawH * 0.5,
      w: drawW,
      h: drawH,
    };

    this.bgSketch.setPosition(cx, cy).setDisplaySize(drawW, drawH);
    this.bgColorReveal.setPosition(cx, cy).setDisplaySize(drawW, drawH);

    // Crop images cleanly to frameRect so they never bleed under the writing desk
    const cropLeft = Math.max(0, (this.frameRect.x - this.imgBounds.x) / drawW);
    const cropRight = Math.max(0, (this.imgBounds.x + drawW - (this.frameRect.x + this.frameRect.w)) / drawW);
    const cropTop = Math.max(0, (this.frameRect.y - this.imgBounds.y) / drawH);
    const cropBottom = Math.max(0, (this.imgBounds.y + drawH - (this.frameRect.y + this.frameRect.h)) / drawH);

    const bgSrcW = 2048;
    const bgSrcH = 1024;
    this.bgSketch.setCrop(
      cropLeft * bgSrcW,
      cropTop * bgSrcH,
      (1 - cropLeft - cropRight) * bgSrcW,
      (1 - cropTop - cropBottom) * bgSrcH
    );
    this.bgColorReveal.setCrop(
      cropLeft * REVEAL_W,
      cropTop * REVEAL_H,
      (1 - cropLeft - cropRight) * REVEAL_W,
      (1 - cropTop - cropBottom) * REVEAL_H
    );

    // Position focal prop relative to visible frameRect so it is always centered nicely
    const p = this.currentLevel.propPlacement;
    const propX = this.frameRect.x + p.x * this.frameRect.w;
    const propY = this.frameRect.y + p.y * this.frameRect.h;
    const propSize = Math.min(this.frameRect.w * 0.42, this.frameRect.h * p.heightRatio);
    const propScale = propSize / 512;

    this.propSketch.setPosition(propX, propY).setScale(propScale);
    this.propColor.setPosition(propX, propY).setScale(propScale);
  }

  public stepSimulation(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    this.elapsed += clampedDt;

    // 1. Expand active watercolor bloom blobs
    let anyExpanding = false;
    for (const blob of this.bloomBlobs) {
      if (!blob.done) {
        const speed = this.fullBloomActive ? 0.65 : 0.42;
        blob.currentRadius += (blob.targetRadius - blob.currentRadius) * Math.min(1, clampedDt * 4.5) + speed * clampedDt * 0.18;
        if (blob.currentRadius >= blob.targetRadius - 0.004) {
          blob.currentRadius = blob.targetRadius;
          blob.done = true;
        }
        anyExpanding = true;
      }
    }

    if (anyExpanding || this.needsRevealRedraw) {
      this.redrawWatercolorReveal();
      this.needsRevealRedraw = false;
    }

    // 2. Subtle living breath on the focal prop once color starts blooming
    if (this.propColor && this.unlockedSenses.size > 0) {
      const bob = Math.sin(this.elapsed * 2.2) * 1.6;
      const p = this.currentLevel.propPlacement;
      const baseY = this.frameRect.y + p.y * this.frameRect.h;
      this.propSketch.y = baseY + bob;
      this.propColor.y = baseY + bob;
    }

    // 3. Emit continuous sensory VFX for unlocked senses
    if (this.unlockedSenses.has('sight')) {
      this.sightMoteTimer += clampedDt;
      if (this.sightMoteTimer > 0.35 && this.particles.length < 90) {
        this.sightMoteTimer = 0;
        this.particles.push({
          x: this.frameRect.x + Math.random() * this.frameRect.w,
          y: this.frameRect.y + Math.random() * this.frameRect.h * 0.85,
          vx: (Math.random() - 0.5) * 14,
          vy: -10 - Math.random() * 14,
          size: 2.5 + Math.random() * 3.5,
          alpha: 0,
          maxAlpha: 0.65,
          life: 0,
          maxLife: 2.4 + Math.random() * 1.4,
          color: 0xffe49c,
          kind: 'mote',
          rot: 0,
          vRot: 0,
        });
      }
    }

    if (this.unlockedSenses.has('sound')) {
      this.soundPulseTimer += clampedDt;
      if (this.soundPulseTimer > 1.35) {
        this.soundPulseTimer = 0;
        const soundSlot = this.currentLevel.slots.find((s) => s.sense === 'sound');
        this.soundRipples.push({
          nx: soundSlot ? soundSlot.bloomX : 0.45,
          ny: soundSlot ? soundSlot.bloomY : 0.55,
          age: 0,
          maxAge: 1.6,
          color: SENSE_META.sound.colorInt,
        });
      }
    }

    if (this.unlockedSenses.has('taste')) {
      this.tasteSparkleTimer += clampedDt;
      if (this.tasteSparkleTimer > 0.28 && this.particles.length < 95) {
        this.tasteSparkleTimer = 0;
        const p = this.currentLevel.propPlacement;
        const cx = this.frameRect.x + p.x * this.frameRect.w;
        const cy = this.frameRect.y + p.y * this.frameRect.h;
        this.particles.push({
          x: cx + (Math.random() - 0.5) * this.frameRect.w * 0.22,
          y: cy + (Math.random() - 0.5) * this.frameRect.h * 0.22,
          vx: (Math.random() - 0.5) * 18,
          vy: -18 - Math.random() * 20,
          size: 4 + Math.random() * 4,
          alpha: 0,
          maxAlpha: 0.9,
          life: 0,
          maxLife: 1.1 + Math.random() * 0.6,
          color: Math.random() > 0.45 ? 0xf27d63 : 0xffd56b,
          kind: 'sparkle',
          rot: Math.random() * Math.PI,
          vRot: 1.8,
        });
      }
    }

    if (this.fullBloomActive) {
      this.confettiTimer += clampedDt;
      if (this.confettiTimer > 0.22 && this.particles.length < 110) {
        this.confettiTimer = 0;
        const palette = [0xe5a84b, 0x5ba0d8, 0xa777e3, 0xe87366, 0x49b3a5];
        this.particles.push({
          x: this.frameRect.x + Math.random() * this.frameRect.w,
          y: this.frameRect.y - 6,
          vx: (Math.random() - 0.5) * 26,
          vy: 24 + Math.random() * 28,
          size: 4 + Math.random() * 4,
          alpha: 0.85,
          maxAlpha: 0.85,
          life: 0,
          maxLife: 3.0,
          color: palette[Math.floor(Math.random() * palette.length)],
          kind: 'confetti',
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 3,
        });
      }
    }

    // 4. Update ripples & particles
    for (let i = this.soundRipples.length - 1; i >= 0; i--) {
      this.soundRipples[i].age += clampedDt;
      if (this.soundRipples[i].age >= this.soundRipples[i].maxAge) {
        this.soundRipples.splice(i, 1);
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life += clampedDt;
      if (pt.life >= pt.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * clampedDt;
      pt.y += pt.vy * clampedDt;
      if (pt.kind === 'confetti') {
        pt.vy += 28 * clampedDt;
        pt.vx += Math.sin(this.elapsed * 3 + i) * 14 * clampedDt;
      } else if (pt.kind === 'splash') {
        pt.vx *= 0.94;
        pt.vy *= 0.94;
      }
      pt.rot += pt.vRot * clampedDt;
      const t = pt.life / pt.maxLife;
      pt.alpha = t < 0.2 ? (t / 0.2) * pt.maxAlpha : (1 - (t - 0.2) / 0.8) * pt.maxAlpha;
    }

    this.drawSensoryVfx();
  }

  public update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }

  private redrawWatercolorReveal(): void {
    const srcTex = this.textures.get(this.currentLevel.bgColorKey);
    const srcImg = srcTex?.getSourceImage() as HTMLImageElement | HTMLCanvasElement | undefined;
    if (!srcImg) return;

    // 1. Paint soft multi-lobed watercolor mask
    const mctx = this.maskCtx;
    mctx.clearRect(0, 0, REVEAL_W, REVEAL_H);

    for (const blob of this.bloomBlobs) {
      const cx = blob.nx * REVEAL_W;
      const cy = blob.ny * REVEAL_H;
      const r = Math.max(8, blob.currentRadius * REVEAL_W);

      // Core soft watercolor wash + 4 organic pigment lobes
      const lobes = [
        { ox: 0, oy: 0, s: 1.0 },
        { ox: Math.cos(blob.seed) * r * 0.22, oy: Math.sin(blob.seed) * r * 0.18, s: 0.78 },
        { ox: Math.cos(blob.seed + 2.1) * r * 0.24, oy: Math.sin(blob.seed + 2.1) * r * 0.2, s: 0.72 },
        { ox: Math.cos(blob.seed + 4.2) * r * 0.2, oy: Math.sin(blob.seed + 4.2) * r * 0.22, s: 0.75 },
      ];

      for (const l of lobes) {
        const lx = cx + l.ox;
        const ly = cy + l.oy;
        const lr = r * l.s;
        const grad = mctx.createRadialGradient(lx, ly, lr * 0.15, lx, ly, lr);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.68, 'rgba(255,255,255,0.92)');
        grad.addColorStop(0.88, 'rgba(255,255,255,0.45)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        mctx.fillStyle = grad;
        mctx.beginPath();
        mctx.arc(lx, ly, lr, 0, Math.PI * 2);
        mctx.fill();
      }
    }

    // 2. Composite full-color painting through the watercolor mask
    const ctx = this.revealTex.getContext();
    ctx.save();
    ctx.clearRect(0, 0, REVEAL_W, REVEAL_H);
    ctx.drawImage(this.maskCanvas, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.drawImage(srcImg, 0, 0, REVEAL_W, REVEAL_H);
    ctx.restore();
    this.revealTex.refresh();
  }

  private drawSensoryVfx(): void {
    const g = this.vfxGfx;
    g.clear();

    const fx = this.frameRect.x;
    const fy = this.frameRect.y;
    const fw = this.frameRect.w;
    const fh = this.frameRect.h;

    // 1. SIGHT: Soft warm sunlit watercolor rays
    if (this.unlockedSenses.has('sight')) {
      const sway = Math.sin(this.elapsed * 0.9) * 14;
      g.fillStyle(0xffe6a3, 0.11 + Math.sin(this.elapsed * 1.4) * 0.03);
      g.beginPath();
      g.moveTo(fx + fw * 0.62, fy);
      g.lineTo(fx + fw * 0.86, fy);
      g.lineTo(fx + fw * 0.56 + sway, fy + fh);
      g.lineTo(fx + fw * 0.34 + sway, fy + fh);
      g.closePath();
      g.fillPath();
    }

    // 2. TOUCH: Cozy warm tactile shimmer aura around the focal prop
    if (this.unlockedSenses.has('touch')) {
      const p = this.currentLevel.propPlacement;
      const cx = fx + p.x * fw;
      const cy = fy + p.y * fh;
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 2.4);
      const baseR = Math.min(fw, fh) * 0.24;
      g.lineStyle(3, SENSE_META.touch.colorInt, 0.22 + pulse * 0.16);
      g.strokeCircle(cx, cy, baseR + pulse * 10);
      g.lineStyle(2, 0xf2b866, 0.18 + (1 - pulse) * 0.14);
      g.strokeCircle(cx, cy, baseR * 0.78 + (1 - pulse) * 8);
    }

    // 3. SMELL: Curling translucent aromatic steam ribbons rising smoothly
    if (this.unlockedSenses.has('smell')) {
      const p = this.currentLevel.propPlacement;
      const baseX = fx + p.x * fw;
      const baseY = fy + (p.y - 0.08) * fh;
      for (let r = 0; r < 3; r++) {
        const offset = (r - 1) * Math.min(fw * 0.06, 26);
        const phase = this.elapsed * 1.8 + r * 2.1;
        g.lineStyle(3.2, r === 1 ? 0xd9b8ff : 0xffffff, 0.42);
        g.beginPath();
        const segs = 12;
        const height = Math.min(fh * 0.36, 110);
        for (let s = 0; s <= segs; s++) {
          const frac = s / segs;
          const sx = baseX + offset + Math.sin(frac * 5.2 - phase) * (8 + frac * 10);
          const sy = baseY - frac * height;
          if (s === 0) g.moveTo(sx, sy);
          else g.lineTo(sx, sy);
        }
        g.strokePath();
      }
    }

    // 4. SOUND: Expanding watercolor sound-wave ripples
    for (const rip of this.soundRipples) {
      const t = rip.age / rip.maxAge;
      const rx = fx + rip.nx * fw;
      const ry = fy + rip.ny * fh;
      const rad = 14 + t * Math.min(fw, fh) * 0.28;
      const alpha = (1 - t) * 0.65;
      g.lineStyle(3 * (1 - t * 0.5), rip.color, alpha);
      g.strokeCircle(rx, ry, rad);
      if (t > 0.15) {
        g.lineStyle(2, 0xffffff, alpha * 0.7);
        g.strokeCircle(rx, ry, rad * 0.72);
      }
    }

    // 5. Particles (motes, flavor sparkles, ink splashes, celebration confetti)
    for (const pt of this.particles) {
      // Clip to frameRect
      if (pt.x < fx || pt.x > fx + fw || pt.y < fy || pt.y > fy + fh) continue;
      if (pt.kind === 'sparkle') {
        g.fillStyle(pt.color, pt.alpha);
        const s = pt.size;
        g.beginPath();
        g.moveTo(pt.x, pt.y - s);
        g.lineTo(pt.x + s * 0.32, pt.y - s * 0.32);
        g.lineTo(pt.x + s, pt.y);
        g.lineTo(pt.x + s * 0.32, pt.y + s * 0.32);
        g.lineTo(pt.x, pt.y + s);
        g.lineTo(pt.x - s * 0.32, pt.y + s * 0.32);
        g.lineTo(pt.x - s, pt.y);
        g.lineTo(pt.x - s * 0.32, pt.y - s * 0.32);
        g.closePath();
        g.fillPath();
      } else if (pt.kind === 'confetti') {
        g.fillStyle(pt.color, pt.alpha);
        g.fillEllipse(pt.x, pt.y, pt.size * 1.4, pt.size * 0.75);
      } else {
        g.fillStyle(pt.color, pt.alpha);
        g.fillCircle(pt.x, pt.y, pt.size);
      }
    }
  }
}
