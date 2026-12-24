import Phaser from 'phaser';
import { MotifKey, MotifMotion } from '../types';

interface ActiveMotif {
  key: MotifKey;
  zone: string;
  motion: MotifMotion;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  halo: Phaser.GameObjects.Image;
  phase: number;
  baseNormX: number;
  baseNormY: number;
  baseScale: number;
}

interface FloatingMote {
  dot: Phaser.GameObjects.Arc;
  normX: number;
  normY: number;
  vx: number;
  vy: number;
  phase: number;
  baseAlpha: number;
}

const ZONE_COORDS: Record<string, { x: number; y: number }> = {
  'upper-left': { x: 0.23, y: 0.22 },
  'upper-right': { x: 0.79, y: 0.23 },
  'center-sky': { x: 0.5, y: 0.21 },
  'lower-left': { x: 0.13, y: 0.51 },
  'lower-right': { x: 0.87, y: 0.5 },
  'center-low': { x: 0.5, y: 0.44 },
};

export class StorybookScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private skyGlowOverlay!: Phaser.GameObjects.Rectangle;
  private lensCenter!: Phaser.GameObjects.Image;
  private lensGlow!: Phaser.GameObjects.Image;
  private motes: FloatingMote[] = [];
  private activeMotifs: Map<string, ActiveMotif> = new Map();
  private elapsed = 0;
  private readyCallback?: () => void;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'StorybookScene' });
  }

  public setOnReady(cb: () => void): void {
    this.readyCallback = cb;
  }

  public preload(): void {
    this.load.image('storybook_sky', 'assets/backgrounds/storybook_sky.png');
    this.load.image('moon_lens', 'assets/sprites/moon_lens.png');
    this.load.image('sun_emblem', 'assets/sprites/sun_emblem.png');
    this.load.image('wind_ribbon', 'assets/sprites/wind_ribbon.png');
    this.load.image('river_wave', 'assets/sprites/river_wave.png');
    this.load.image('willow_tree', 'assets/sprites/willow_tree.png');
    this.load.image('storm_cloud', 'assets/sprites/storm_cloud.png');
    this.load.image('star_lantern', 'assets/sprites/star_lantern.png');
    this.load.image('brass_lens', 'assets/sprites/brass_lens.png');
    this.load.image('floral_ink_splash', 'assets/sprites/floral_ink_splash.png');
  }

  private ensureSoftGlowTexture(): void {
    if (this.textures.exists('soft_glow')) return;
    const size = 128;
    const canvasTex = this.textures.createCanvas('soft_glow', size, size);
    if (!canvasTex) return;
    const ctx = canvasTex.getContext();
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      4,
      size / 2,
      size / 2,
      size / 2,
    );
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    grad.addColorStop(0.42, 'rgba(255, 255, 255, 0.32)');
    grad.addColorStop(0.78, 'rgba(255, 255, 255, 0.07)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    canvasTex.refresh();
  }

  public create(): void {
    this.elapsed = 0;
    this.motes = [];
    this.activeMotifs.clear();
    this.ensureSoftGlowTexture();

    const { width, height } = this.scale;

    // 1. Dreamy watercolor storybook sky backdrop
    this.bg = this.add.image(width * 0.5, height * 0.5, 'storybook_sky').setDepth(0);

    // Subtle atmospheric tint overlay that morphs as lenses are forged
    this.skyGlowOverlay = this.add
      .rectangle(width * 0.5, height * 0.5, width, height, 0x2f2354, 0.12)
      .setDepth(1);

    // 2. Ambient luminous fireflies / poetic ink motes
    const moteColors = [0xffe7a8, 0xf7b2c4, 0x8be9d9, 0xd8c2ff];
    for (let i = 0; i < 28; i++) {
      const normX = Math.random();
      const normY = 0.06 + Math.random() * 0.58;
      const radius = 1.6 + Math.random() * 2.6;
      const color = moteColors[i % moteColors.length];
      const dot = this.add
        .circle(normX * width, normY * height, radius, color, 0.55)
        .setDepth(2)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.motes.push({
        dot,
        normX,
        normY,
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.003 - Math.random() * 0.006,
        phase: Math.random() * Math.PI * 2,
        baseAlpha: 0.35 + Math.random() * 0.45,
      });
    }

    // 3. Centerpiece Brass Light-Lens (subtle glowing focal point in upper-mid sky)
    this.lensGlow = this.add
      .image(width * 0.5, height * 0.27, 'soft_glow')
      .setTint(0xf6cf80)
      .setAlpha(0.42)
      .setDepth(3)
      .setBlendMode(Phaser.BlendModes.ADD);

    this.lensCenter = this.add
      .image(width * 0.5, height * 0.27, 'brass_lens')
      .setDepth(4)
      .setAlpha(0.76);

    // 4. Populate initial storybook showcase so Title Screen lives over animated art
    this.addOrMorphMotif('moon_lens', 'upper-left', 'shimmer', 0xdbeafe, true);
    this.addOrMorphMotif('willow_tree', 'lower-left', 'sway', 0x86e0be, true);
    this.addOrMorphMotif('star_lantern', 'upper-right', 'float', 0xffe49e, true);

    this.layoutScene(width, height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.activeMotifs.clear();
      this.motes = [];
    });

    if (this.readyCallback) {
      this.readyCallback();
    }
  }

  private layoutScene(width: number, height: number): void {
    if (!this.bg) return;

    // Cover-fit background preserving aspect ratio
    const bgW = this.bg.width || 2048;
    const bgH = this.bg.height || 1024;
    const coverScale = Math.max(width / bgW, height / bgH);
    this.bg.setPosition(width * 0.5, height * 0.5).setScale(coverScale);

    this.skyGlowOverlay.setPosition(width * 0.5, height * 0.5).setSize(width, height);

    const minDim = Math.min(width, height);
    const lensScale = Phaser.Math.Clamp((minDim * 0.22) / 256, 0.32, 0.62);
    const lensY = height < 460 ? height * 0.24 : height * 0.27;
    this.lensCenter.setPosition(width * 0.5, lensY).setScale(lensScale);
    this.lensGlow.setPosition(width * 0.5, lensY).setScale((lensScale * 340) / 128);

    // Reposition active poetic motifs cleanly in the upper storybook sky
    this.activeMotifs.forEach((m) => {
      const spriteSize = m.key === 'willow_tree' ? 512 : 256;
      const targetPx = m.key === 'willow_tree' ? minDim * 0.31 : minDim * 0.23;
      m.baseScale = Phaser.Math.Clamp(targetPx / spriteSize, 0.24, 0.68);
      m.container.setPosition(m.baseNormX * width, m.baseNormY * height);
      m.sprite.setScale(m.baseScale);
      m.halo.setScale((targetPx * 1.45) / 128);
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.simStep(dt);
  }

  public simStep(dt: number): void {
    if (!this.bg || !this.scale) return;
    this.elapsed += dt;
    const { width, height } = this.scale;

    // Animate drifting fireflies/ink motes
    for (const m of this.motes) {
      m.normX += m.vx * dt;
      m.normY += m.vy * dt;
      if (m.normY < 0.04) {
        m.normY = 0.62;
        m.normX = Math.random();
      }
      if (m.normX < 0.02) m.normX = 0.98;
      if (m.normX > 0.98) m.normX = 0.02;
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 2.2 + m.phase);
      m.dot.setPosition(m.normX * width, m.normY * height);
      m.dot.setAlpha(m.baseAlpha * (0.45 + 0.55 * pulse));
    }

    // Gentle breath on centerpiece brass lens
    this.lensGlow.setAlpha(0.34 + 0.14 * Math.sin(this.elapsed * 1.4));
    this.lensCenter.setAngle(Math.sin(this.elapsed * 0.7) * 4);

    // Animate living storybook motifs according to their poetic motion
    this.activeMotifs.forEach((m) => {
      const t = this.elapsed + m.phase;
      const bx = m.baseNormX * width;
      const by = m.baseNormY * height;

      switch (m.motion) {
        case 'float':
          m.container.setPosition(bx + Math.sin(t * 0.9) * 8, by + Math.sin(t * 1.6) * 9);
          m.sprite.setAngle(Math.sin(t * 0.8) * 4);
          break;
        case 'sway':
          m.container.setPosition(bx + Math.sin(t * 1.2) * 5, by);
          m.sprite.setAngle(Math.sin(t * 1.5) * 7.5);
          break;
        case 'spin':
          m.container.setPosition(bx, by + Math.sin(t * 1.3) * 6);
          m.sprite.setAngle(Math.sin(t * 1.1) * 14);
          break;
        case 'shimmer':
          m.container.setPosition(bx, by + Math.sin(t * 1.4) * 5);
          m.halo.setAlpha(0.32 + 0.22 * (0.5 + 0.5 * Math.sin(t * 3.1)));
          break;
        case 'pulse':
          m.container.setPosition(bx, by);
          m.sprite.setScale(m.baseScale * (1 + Math.sin(t * 2.4) * 0.06));
          break;
        case 'ripple':
          m.container.setPosition(bx + Math.cos(t * 1.5) * 10, by + Math.sin(t * 2.1) * 5);
          m.sprite.setScale(m.baseScale * (1 + Math.sin(t * 2.2) * 0.04));
          break;
      }
    });
  }

  public addOrMorphMotif(
    motifKey: MotifKey,
    zone: string,
    motion: MotifMotion,
    glowColor: number,
    silent = false,
  ): void {
    const { width, height } = this.scale;
    const coords = ZONE_COORDS[zone] ?? ZONE_COORDS['center-sky'];
    const minDim = Math.min(width, height);
    const spriteSize = motifKey === 'willow_tree' ? 512 : 256;
    const targetPx = motifKey === 'willow_tree' ? minDim * 0.31 : minDim * 0.23;
    const baseScale = Phaser.Math.Clamp(targetPx / spriteSize, 0.24, 0.68);

    const existing = this.activeMotifs.get(motifKey);
    if (existing) {
      existing.motion = motion;
      existing.halo.setTint(glowColor).setAlpha(0.45);
      if (!silent) {
        this.tweens.add({
          targets: existing.container,
          scaleX: 1.16,
          scaleY: 1.16,
          duration: 240,
          yoyo: true,
          ease: 'Sine.easeOut',
        });
      }
      return;
    }

    // Limit to 6 layered motifs so canvas stays dreamy and uncluttered
    if (this.activeMotifs.size >= 6) {
      const oldestKey = this.activeMotifs.keys().next().value;
      if (oldestKey) {
        const old = this.activeMotifs.get(oldestKey);
        old?.container.destroy();
        this.activeMotifs.delete(oldestKey);
      }
    }

    // Slight jitter if another motif shares the same zone
    let normX = coords.x;
    let normY = coords.y;
    let sameZoneCount = 0;
    this.activeMotifs.forEach((m) => {
      if (m.zone === zone) sameZoneCount++;
    });
    if (sameZoneCount > 0) {
      normX = Phaser.Math.Clamp(normX + (sameZoneCount % 2 === 0 ? -0.1 : 0.1), 0.14, 0.86);
      normY = Phaser.Math.Clamp(normY + 0.05, 0.16, 0.46);
    }

    const container = this.add.container(normX * width, normY * height).setDepth(5);
    const halo = this.add
      .image(0, 0, 'soft_glow')
      .setTint(glowColor)
      .setAlpha(0.42)
      .setScale((targetPx * 1.45) / 128)
      .setBlendMode(Phaser.BlendModes.ADD);
    const sprite = this.add.image(0, 0, motifKey).setScale(baseScale);
    container.add([halo, sprite]);

    if (!silent) {
      container.setScale(0.15).setAlpha(0);
      this.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        alpha: 1,
        duration: 540,
        ease: 'Back.easeOut',
      });
    }

    this.activeMotifs.set(motifKey, {
      key: motifKey,
      zone,
      motion,
      container,
      sprite,
      halo,
      phase: Math.random() * Math.PI * 2,
      baseNormX: normX,
      baseNormY: normY,
      baseScale,
    });
  }

  public clearMotifs(): void {
    this.activeMotifs.forEach((m) => m.container.destroy());
    this.activeMotifs.clear();
  }

  public getActiveMotifCount(): number {
    return this.activeMotifs.size;
  }

  public morphSkyTint(tintHex: number): void {
    if (!this.skyGlowOverlay) return;
    this.skyGlowOverlay.setFillStyle(tintHex, 0.18);
    this.tweens.add({
      targets: this.skyGlowOverlay,
      alpha: 0.34,
      duration: 380,
      yoyo: true,
      ease: 'Sine.easeInOut',
    });
  }

  public triggerFloralSplash(accentColor: number, motifKey?: MotifKey): void {
    const { width, height } = this.scale;
    const cx = width * 0.5 + (Math.random() - 0.5) * width * 0.26;
    const cy = height * 0.28 + (Math.random() - 0.5) * height * 0.1;

    const splash = this.add
      .image(cx, cy, 'floral_ink_splash')
      .setDepth(8)
      .setScale(0.18)
      .setAlpha(0.95)
      .setAngle(Phaser.Math.Between(-25, 25));

    this.tweens.add({
      targets: splash,
      scale: 0.78,
      alpha: 0,
      angle: splash.angle + 28,
      duration: 850,
      ease: 'Cubic.easeOut',
      onComplete: () => splash.destroy(),
    });

    // Radiant ink droplet particles
    const palette = [accentColor, 0xf6cf80, 0xf59bb0, 0x7ce2d1];
    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.25;
      const dist = 55 + Math.random() * 95;
      const dot = this.add
        .circle(cx, cy, 3 + Math.random() * 3.5, palette[i % palette.length], 0.9)
        .setDepth(9)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: dot,
        x: cx + Math.cos(ang) * dist,
        y: cy + Math.sin(ang) * dist,
        alpha: 0,
        scale: 0.25,
        duration: 620 + Math.random() * 260,
        ease: 'Quad.easeOut',
        onComplete: () => dot.destroy(),
      });
    }

    if (motifKey) {
      this.addOrMorphMotif(motifKey, 'center-sky', 'shimmer', accentColor, false);
    }
  }

  public triggerForgeReaction(
    motifKey: MotifKey,
    zone: string,
    motion: MotifMotion,
    glowColor: number,
    skyTint: number,
  ): void {
    const { width, height } = this.scale;
    const cx = width * 0.5;
    const cy = height < 460 ? height * 0.24 : height * 0.28;

    // Pulse the centerpiece brass lens
    this.tweens.add({
      targets: this.lensCenter,
      scaleX: this.lensCenter.scaleX * 1.28,
      scaleY: this.lensCenter.scaleY * 1.28,
      duration: 240,
      yoyo: true,
      ease: 'Back.easeOut',
    });

    // Expanding prism ring
    const ring = this.add
      .circle(cx, cy, 36, glowColor, 0.08)
      .setStrokeStyle(3, glowColor, 0.9)
      .setDepth(7)
      .setBlendMode(Phaser.BlendModes.ADD);

    this.tweens.add({
      targets: ring,
      scale: 4.2,
      alpha: 0,
      duration: 780,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });

    this.triggerFloralSplash(glowColor);
    this.morphSkyTint(skyTint);
    this.addOrMorphMotif(motifKey, zone, motion, glowColor, false);
  }
}
