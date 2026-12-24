import Phaser from 'phaser';
import type { MirrorMode, MirrorRect } from '../types';
import { drawIdiomCartoon } from './cartoonRenderer';

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
  color: number;
}

interface MorphSparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: number;
}

export class MirrorScene extends Phaser.Scene {
  private bgImage!: Phaser.GameObjects.Image;
  private vignetteGfx!: Phaser.GameObjects.Graphics;
  private motesGfx!: Phaser.GameObjects.Graphics;
  private frameGfx!: Phaser.GameObjects.Graphics;
  private literalGfx!: Phaser.GameObjects.Graphics;
  private figurativeGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private mirrorMaskGfx!: Phaser.GameObjects.Graphics;
  private owlSprite!: Phaser.GameObjects.Image;
  private stampSprite!: Phaser.GameObjects.Image;

  private motes: DustMote[] = [];
  private sparkles: MorphSparkle[] = [];

  private currentIdiomId = 'spill_the_beans';
  private mirrorMode: MirrorMode = 'literal';
  private morphProgress = 0; // 0 = literal, 1 = figurative
  private elapsed = 0;
  private shakeTimer = 0;
  private owlVisible = false;
  private owlTargetAlpha = 0;
  private owlPopProgress = 0;
  private stampVisible = false;
  private stampIsGolden = false;
  private stampScaleAnim = 0;

  private mirrorRect: MirrorRect = { x: 40, y: 90, width: 520, height: 500, isCompact: false };
  private onReadyCallback?: () => void;
  private onLayoutCallback?: (rect: MirrorRect) => void;
  private boundResizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'MirrorScene' });
  }

  setCallbacks(onReady: () => void, onLayout: (rect: MirrorRect) => void): void {
    this.onReadyCallback = onReady;
    this.onLayoutCallback = onLayout;
  }

  preload(): void {
    this.load.image('workshop_bg', 'assets/backgrounds/workshop_bg.png');
    this.load.image('owl_guide', 'assets/sprites/owl_guide.png');
    this.load.image('stamp_badge', 'assets/sprites/stamp_badge.png');
    this.load.image('golden_stamp', 'assets/sprites/golden_stamp.png');
  }

  create(): void {
    // Reset per-run state cleanly
    this.elapsed = 0;
    this.shakeTimer = 0;
    this.sparkles = [];
    this.motes = [];

    const w = this.scale.width;
    const h = this.scale.height;

    this.bgImage = this.add.image(w * 0.5, h * 0.5, 'workshop_bg').setDepth(0);
    this.vignetteGfx = this.add.graphics().setDepth(1);
    this.motesGfx = this.add.graphics().setDepth(2);

    // Mirror interior mask + literal/figurative cartoon layers
    this.mirrorMaskGfx = this.make.graphics({});
    const mask = this.mirrorMaskGfx.createGeometryMask();

    this.literalGfx = this.add.graphics().setDepth(4);
    this.literalGfx.setMask(mask);

    this.figurativeGfx = this.add.graphics().setDepth(5);
    this.figurativeGfx.setMask(mask);

    this.fxGfx = this.add.graphics().setDepth(6);
    this.fxGfx.setMask(mask);

    // Ornate wooden & brass frame drawn above the glass interior
    this.frameGfx = this.add.graphics().setDepth(8);

    // Collector stamp inside the bottom-right corner of the mirror glass
    this.stampSprite = this.add
      .image(0, 0, 'stamp_badge')
      .setDepth(9)
      .setAlpha(0)
      .setOrigin(0.5, 0.5);

    // Friendly Owl perched on the top-right corner of the mirror frame
    this.owlSprite = this.add
      .image(0, 0, 'owl_guide')
      .setDepth(10)
      .setAlpha(0)
      .setOrigin(0.5, 0.88);

    // Seed ambient workshop dust motes
    for (let i = 0; i < 28; i++) {
      this.motes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 14,
        vy: -6 - Math.random() * 14,
        radius: 1.5 + Math.random() * 2.5,
        alpha: 0.25 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() > 0.35 ? 0xffd88a : 0x6ce5d8,
      });
    }

    this.applyLayout(w, h);

    this.boundResizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResizeHandler);

    this.events.once('shutdown', () => {
      if (this.boundResizeHandler) {
        this.scale.off('resize', this.boundResizeHandler);
        this.boundResizeHandler = undefined;
      }
    });

    this.onReadyCallback?.();
  }

  public getMirrorRect(): MirrorRect {
    return this.mirrorRect;
  }

  public setIdiom(idiomId: string, alreadySolved: boolean, isGolden = false): void {
    this.currentIdiomId = idiomId;
    this.mirrorMode = alreadySolved ? 'figurative' : 'literal';
    this.morphProgress = alreadySolved ? 1 : 0;
    this.stampVisible = alreadySolved;
    this.stampIsGolden = isGolden;
    this.stampScaleAnim = alreadySolved ? 1 : 0;
    this.owlVisible = false;
    this.owlTargetAlpha = 0;
    this.owlPopProgress = 0;
    this.sparkles = [];
    this.syncStampTexture();
  }

  public triggerMorph(isGoldenBonus: boolean): void {
    this.mirrorMode = 'morphing';
    this.morphProgress = 0;
    this.stampVisible = true;
    this.stampIsGolden = isGoldenBonus;
    this.stampScaleAnim = 0;
    this.syncStampTexture();
    this.spawnMorphSparkles(42, isGoldenBonus);
  }

  public replayMorph(): void {
    this.mirrorMode = 'morphing';
    this.morphProgress = 0;
    this.spawnMorphSparkles(30, this.stampIsGolden);
  }

  public triggerWrongShake(): void {
    this.shakeTimer = 0.42;
    this.showOwl();
  }

  public showOwl(): void {
    this.owlVisible = true;
    this.owlTargetAlpha = 1;
    this.owlPopProgress = 0.01;
  }

  public hideOwl(): void {
    this.owlVisible = false;
    this.owlTargetAlpha = 0;
  }

  private syncStampTexture(): void {
    if (!this.stampSprite) return;
    this.stampSprite.setTexture(this.stampIsGolden ? 'golden_stamp' : 'stamp_badge');
  }

  private spawnMorphSparkles(count: number, golden: boolean): void {
    const cx = this.mirrorRect.x + this.mirrorRect.width * 0.5;
    const cy = this.mirrorRect.y + this.mirrorRect.height * 0.5;
    const palette = golden
      ? [0xffd166, 0xfff3b0, 0x6ce5d8, 0xfbbf24]
      : [0x6ce5d8, 0xffd166, 0xffffff, 0xff9f68];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const speed = 50 + Math.random() * 190;
      this.sparkles.push({
        x: cx + (Math.random() - 0.5) * this.mirrorRect.width * 0.45,
        y: cy + (Math.random() - 0.5) * this.mirrorRect.height * 0.45,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 4 + Math.random() * 7,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.65,
        color: palette[i % palette.length],
      });
    }
  }

  private applyLayout(w: number, h: number): void {
    if (!this.bgImage) return;

    // Cover-fit workshop background
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Subtle warm vignette so mirror & storybook card pop
    this.vignetteGfx.clear();
    this.vignetteGfx.fillStyle(0x140b06, 0.42);
    this.vignetteGfx.fillRect(0, 0, w, h);

    const isCompact = w < 900 || h < 480;
    const topSafe = isCompact ? 58 : 78;
    const bottomSafe = isCompact ? 16 : 26;
    const sideSafe = isCompact ? 16 : 28;
    const leftPaneWidth = Math.floor(w * (isCompact ? 0.45 : 0.47));

    const availW = Math.max(200, leftPaneWidth - sideSafe * 1.6);
    const availH = Math.max(180, h - topSafe - bottomSafe);
    const mirrorW = Math.min(availW, isCompact ? 420 : 560);
    const mirrorH = Math.min(availH, mirrorW * 1.02);

    const mx = Math.round(sideSafe + (availW - mirrorW) * 0.5);
    const my = Math.round(topSafe + (availH - mirrorH) * 0.5);

    this.mirrorRect = { x: mx, y: my, width: mirrorW, height: mirrorH, isCompact };

    this.drawMirrorFrame();
    this.onLayoutCallback?.(this.mirrorRect);
  }

  private drawMirrorFrame(): void {
    const { x, y, width, height } = this.mirrorRect;
    const pad = Math.max(10, Math.round(Math.min(width, height) * 0.036));
    const innerX = x + pad;
    const innerY = y + pad;
    const innerW = width - pad * 2;
    const innerH = height - pad * 2;
    const radius = Math.max(16, Math.round(pad * 1.4));

    // Update mask geometry
    this.mirrorMaskGfx.clear();
    this.mirrorMaskGfx.fillStyle(0xffffff, 1);
    this.mirrorMaskGfx.fillRoundedRect(innerX, innerY, innerW, innerH, radius - 4);

    // Draw ornate carved mahogany & antique brass mirror frame
    this.frameGfx.clear();

    // Soft outer magical glow
    this.frameGfx.lineStyle(10, 0x6ce5d8, 0.14);
    this.frameGfx.strokeRoundedRect(x - 4, y - 4, width + 8, height + 8, radius + 6);

    // Outer mahogany molding
    this.frameGfx.lineStyle(pad * 1.35, 0x4b2816, 1);
    this.frameGfx.strokeRoundedRect(
      x + pad * 0.5,
      y + pad * 0.5,
      width - pad,
      height - pad,
      radius,
    );

    // Inner antique gold filigree rim
    this.frameGfx.lineStyle(3.5, 0xe2b35a, 0.95);
    this.frameGfx.strokeRoundedRect(innerX - 2, innerY - 2, innerW + 4, innerH + 4, radius - 3);
    this.frameGfx.lineStyle(2, 0x2a1409, 0.85);
    this.frameGfx.strokeRoundedRect(x, y, width, height, radius + 2);

    // Decorative brass corner rivets
    const corners = [
      [x + pad * 0.6, y + pad * 0.6],
      [x + width - pad * 0.6, y + pad * 0.6],
      [x + pad * 0.6, y + height - pad * 0.6],
      [x + width - pad * 0.6, y + height - pad * 0.6],
    ];
    for (const [cx, cy] of corners) {
      this.frameGfx.fillStyle(0xf5cd79, 1);
      this.frameGfx.fillCircle(cx, cy, Math.max(4, pad * 0.34));
      this.frameGfx.lineStyle(2, 0x5c3614, 1);
      this.frameGfx.strokeCircle(cx, cy, Math.max(4, pad * 0.34));
    }

    // Subtle glass diagonal reflection highlight
    this.frameGfx.fillStyle(0xffffff, 0.08);
    this.frameGfx.beginPath();
    this.frameGfx.moveTo(innerX + innerW * 0.08, innerY + 4);
    this.frameGfx.lineTo(innerX + innerW * 0.32, innerY + 4);
    this.frameGfx.lineTo(innerX + innerW * 0.06, innerY + innerH * 0.36);
    this.frameGfx.lineTo(innerX + 4, innerY + innerH * 0.18);
    this.frameGfx.closePath();
    this.frameGfx.fillPath();

    // Position stamp badge inside bottom-right of mirror
    const stampSize = Math.max(58, Math.min(104, Math.round(width * 0.2)));
    this.stampSprite.setPosition(
      innerX + innerW - stampSize * 0.62,
      innerY + innerH - stampSize * 0.62,
    );
    this.stampSprite.setData('baseScale', stampSize / 256);

    // Position friendly owl perched on top-right corner of the mirror frame (clear of top HUD)
    const owlH = Math.max(76, Math.min(132, Math.round(height * 0.27)));
    this.owlSprite.setPosition(x + width - pad * 1.45, y + pad * 3.1);
    this.owlSprite.setData('baseScale', owlH / 512);
  }

  public stepSimulation(dt: number): void {
    this.elapsed += dt;

    // Update ambient workshop dust motes
    const w = this.scale.width;
    const h = this.scale.height;
    this.motesGfx.clear();
    for (const m of this.motes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (m.y < -10) {
        m.y = h + 10;
        m.x = Math.random() * w;
      }
      if (m.x < -10) m.x = w + 10;
      if (m.x > w + 10) m.x = -10;
      const twinkle = 0.6 + 0.4 * Math.sin(this.elapsed * 2.5 + m.phase);
      this.motesGfx.fillStyle(m.color, m.alpha * twinkle);
      this.motesGfx.fillCircle(m.x, m.y, m.radius);
    }

    // Wrong-guess gentle mirror wobble
    let shakeOffsetX = 0;
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      shakeOffsetX = Math.sin(this.shakeTimer * 44) * 7 * (this.shakeTimer / 0.42);
    }

    // Advance morph transition
    if (this.mirrorMode === 'morphing') {
      this.morphProgress = Math.min(1, this.morphProgress + dt * 1.35);
      if (this.morphProgress >= 1) {
        this.mirrorMode = 'figurative';
      }
    }

    // Position & scale cartoon graphics strictly inside the mirror inner glass
    const { x, y, width, height } = this.mirrorRect;
    const pad = Math.max(10, Math.round(Math.min(width, height) * 0.036));
    const innerW = Math.max(120, width - pad * 2);
    const innerH = Math.max(120, height - pad * 2);
    const cx = x + width * 0.5 + shakeOffsetX;
    const cy = y + height * 0.5;
    const cartoonScale = Math.min(innerW / 370, innerH / 330);
    const halfW = (innerW * 0.5) / cartoonScale;
    const halfH = (innerH * 0.5) / cartoonScale;

    // Draw Literal Cartoon
    if (this.morphProgress < 0.99) {
      this.literalGfx.setVisible(true);
      this.literalGfx.setPosition(cx, cy);
      this.literalGfx.setScale(cartoonScale);
      this.literalGfx.setAlpha(1 - this.morphProgress);
      drawIdiomCartoon(this.literalGfx, this.currentIdiomId, 'literal', this.elapsed, halfW, halfH);
    } else {
      this.literalGfx.setVisible(false);
    }

    // Draw Figurative Real-Life Scene
    if (this.morphProgress > 0.01) {
      this.figurativeGfx.setVisible(true);
      this.figurativeGfx.setPosition(cx, cy);
      this.figurativeGfx.setScale(cartoonScale);
      this.figurativeGfx.setAlpha(this.morphProgress);
      drawIdiomCartoon(
        this.figurativeGfx,
        this.currentIdiomId,
        'figurative',
        this.elapsed,
        halfW,
        halfH,
      );
    } else {
      this.figurativeGfx.setVisible(false);
    }

    // Render swirling magical morph prism + sparkles
    this.fxGfx.clear();
    if (this.mirrorMode === 'morphing') {
      const glowAlpha = Math.sin(this.morphProgress * Math.PI) * 0.55;
      this.fxGfx.fillStyle(0x6ce5d8, glowAlpha);
      this.fxGfx.fillCircle(cx, cy, Math.max(width, height) * (0.2 + this.morphProgress * 0.55));
      this.fxGfx.lineStyle(5, 0xffd166, glowAlpha * 1.4);
      this.fxGfx.strokeCircle(cx, cy, Math.max(width, height) * (0.1 + this.morphProgress * 0.52));
    }

    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const sp = this.sparkles[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        this.sparkles.splice(i, 1);
        continue;
      }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vx *= 0.96;
      sp.vy *= 0.96;
      const a = 1 - sp.life / sp.maxLife;
      const r = sp.size * (0.6 + 0.4 * Math.sin(sp.life * 16));
      this.fxGfx.fillStyle(sp.color, a);
      this.fxGfx.fillTriangle(sp.x, sp.y - r, sp.x + r * 0.45, sp.y, sp.x, sp.y + r);
      this.fxGfx.fillTriangle(sp.x, sp.y - r, sp.x - r * 0.45, sp.y, sp.x, sp.y + r);
      this.fxGfx.fillTriangle(sp.x - r, sp.y, sp.x, sp.y - r * 0.45, sp.x + r, sp.y);
      this.fxGfx.fillTriangle(sp.x - r, sp.y, sp.x, sp.y + r * 0.45, sp.x + r, sp.y);
    }

    // Animate Collector Stamp slam
    const baseStampScale = (this.stampSprite.getData('baseScale') as number) || 0.35;
    if (this.stampVisible && this.morphProgress > 0.65) {
      this.stampScaleAnim = Math.min(1, this.stampScaleAnim + dt * 3.8);
      const easeOutBack = 1 + 0.25 * Math.sin(this.stampScaleAnim * Math.PI);
      const scale = baseStampScale * (0.3 + 0.7 * this.stampScaleAnim) * easeOutBack;
      this.stampSprite.setAlpha(Math.min(1, this.stampScaleAnim * 1.4));
      this.stampSprite.setScale(scale);
      this.stampSprite.setRotation(-0.14 + Math.sin(this.elapsed * 2) * 0.03);
    } else {
      this.stampSprite.setAlpha(0);
    }

    // Animate Friendly Owl perched on mirror frame
    const baseOwlScale = (this.owlSprite.getData('baseScale') as number) || 0.26;
    const currentAlpha = this.owlSprite.alpha;
    const nextAlpha = Phaser.Math.Linear(currentAlpha, this.owlTargetAlpha, Math.min(1, dt * 8));
    this.owlSprite.setAlpha(nextAlpha);
    if (nextAlpha > 0.02) {
      this.owlPopProgress = Math.min(1, this.owlPopProgress + dt * 4.5);
      const bob = Math.sin(this.elapsed * 4.2) * 0.035;
      const bounce = 0.85 + 0.15 * Math.sin(this.owlPopProgress * Math.PI * 0.5);
      this.owlSprite.setScale(baseOwlScale * bounce);
      this.owlSprite.setRotation(bob);
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }
}
