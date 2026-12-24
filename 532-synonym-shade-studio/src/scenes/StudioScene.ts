import Phaser from 'phaser';
import type { FoxFrame, ParticleStyle, SynonymSwatch } from '../types';

interface MoodState {
  skyTint: number;
  washAlpha: number;
  glowColor: number;
  foxFrame: FoxFrame;
  particleStyle: ParticleStyle;
  particleIntensity: number;
}

const DEFAULT_MOOD: MoodState = {
  skyTint: 0x7e6bb5,
  washAlpha: 0.1,
  glowColor: 0xffdf9e,
  foxFrame: 0,
  particleStyle: 'fireflies',
  particleIntensity: 0.5,
};

interface AmbientParticle {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  phase: number;
  baseScale: number;
  baseAlpha: number;
  rotSpeed: number;
}

export class StudioScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private washRect!: Phaser.GameObjects.Rectangle;
  private lanternGlow!: Phaser.GameObjects.Image;
  private foxHalo!: Phaser.GameObjects.Image;
  private fox!: Phaser.GameObjects.Sprite;
  private brush!: Phaser.GameObjects.Image;
  private particles: AmbientParticle[] = [];
  private splashParticles: {
    sprite: Phaser.GameObjects.Image;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
  }[] = [];

  private currentMood: MoodState = { ...DEFAULT_MOOD };
  private elapsed = 0;
  private foxBaseY = 0;
  private foxBaseScale = 0.5;
  private foxAnimMode: 'idle' | 'happy' | 'shiver' | 'ecstatic' = 'idle';
  private foxBounceTimer = 0;
  private brushSweepProgress = -1;
  private brushColor = 0xf0c26e;

  private onReadyCallback?: () => void;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'StudioScene' });
  }

  public setOnReady(cb: () => void): void {
    this.onReadyCallback = cb;
    if (this.scene?.isActive() && this.fox) {
      cb();
    }
  }

  public preload(): void {
    this.load.image('twilight_bg', 'assets/backgrounds/twilight_studio_bg.png');
    this.load.spritesheet('fox_sheet', 'assets/sprites/fox_expressions_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.image('watercolor_brush', 'assets/sprites/watercolor_brush.png');
  }

  public create(): void {
    this.elapsed = 0;
    this.currentMood = { ...DEFAULT_MOOD };
    this.particles = [];
    this.splashParticles = [];
    this.foxAnimMode = 'idle';
    this.brushSweepProgress = -1;

    this.ensureProceduralTextures();

    const w = this.scale.width;
    const h = this.scale.height;

    // Full-bleed twilight watercolor background
    this.bg = this.add.image(w / 2, h / 2, 'twilight_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Dynamic twilight watercolor lighting wash
    this.washRect = this.add
      .rectangle(w / 2, h / 2, w, h, this.currentMood.skyTint, this.currentMood.washAlpha)
      .setDepth(2)
      .setBlendMode(Phaser.BlendModes.MULTIPLY);

    // Warm ambient glow over hanging lantern on left
    this.lanternGlow = this.add
      .image(w * 0.16, h * 0.5, 'soft_glow')
      .setTint(0xffd27a)
      .setAlpha(0.45)
      .setDepth(3)
      .setBlendMode(Phaser.BlendModes.ADD);

    // Soft pastel halo behind the fox that reflects the painted shade
    this.foxHalo = this.add
      .image(w * 0.5, h * 0.58, 'soft_glow')
      .setTint(this.currentMood.glowColor)
      .setAlpha(0.32)
      .setDepth(4)
      .setBlendMode(Phaser.BlendModes.ADD);

    // Cozy forest fox colorist
    this.fox = this.add
      .sprite(w * 0.5, h * 0.6, 'fox_sheet', 0)
      .setOrigin(0.5, 0.85)
      .setDepth(6);

    // Sweeping watercolor brush (hidden until painting)
    this.brush = this.add
      .image(-200, -200, 'watercolor_brush')
      .setOrigin(0.85, 0.85)
      .setDepth(12)
      .setVisible(false);

    // Ambient particle pool (44 soft particles)
    this.createAmbientParticles(44);
    this.applyMoodToParticles();

    this.layout(w, h);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.particles = [];
      this.splashParticles = [];
    });

    if (this.onReadyCallback) {
      this.onReadyCallback();
    }
  }

  private ensureProceduralTextures(): void {
    if (!this.textures.exists('soft_glow')) {
      const tex = this.textures.createCanvas('soft_glow', 128, 128);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.35, 'rgba(255,255,255,0.48)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        tex.refresh();
      }
    }

    if (!this.textures.exists('soft_dot')) {
      const tex = this.textures.createCanvas('soft_dot', 32, 32);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 16);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.6, 'rgba(255,255,255,0.65)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 32, 32);
        tex.refresh();
      }
    }

    if (!this.textures.exists('soft_streak')) {
      const tex = this.textures.createCanvas('soft_streak', 64, 16);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createLinearGradient(0, 8, 64, 8);
        grad.addColorStop(0, 'rgba(255,255,255,0)');
        grad.addColorStop(0.5, 'rgba(255,255,255,0.85)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 4, 64, 8);
        tex.refresh();
      }
    }
  }

  private createAmbientParticles(count: number): void {
    const w = this.scale.width;
    const h = this.scale.height;
    for (let i = 0; i < count; i++) {
      const sprite = this.add
        .image(Math.random() * w, Math.random() * h * 0.85, 'soft_dot')
        .setDepth(5)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.particles.push({
        sprite,
        vx: (Math.random() - 0.5) * 18,
        vy: -8 - Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        baseScale: 0.25 + Math.random() * 0.45,
        baseAlpha: 0.35 + Math.random() * 0.45,
        rotSpeed: (Math.random() - 0.5) * 1.2,
      });
    }
  }

  private layout(width: number, height: number): void {
    if (!this.bg || !this.fox) return;

    // Cover-scale background
    const scaleX = width / this.bg.width;
    const scaleY = height / this.bg.height;
    const bgScale = Math.max(scaleX, scaleY);
    this.bg.setPosition(width / 2, height / 2).setScale(bgScale);

    this.washRect.setPosition(width / 2, height / 2).setSize(width, height);

    // Position lantern glow over left lantern in background art
    const bgLeft = width / 2 - (this.bg.width * bgScale) / 2;
    const bgTop = height / 2 - (this.bg.height * bgScale) / 2;
    this.lanternGlow
      .setPosition(bgLeft + this.bg.width * bgScale * 0.165, bgTop + this.bg.height * bgScale * 0.52)
      .setScale(bgScale * 2.1);

    // Position fox comfortably in the open clearing between top story ribbon & bottom palette dock
    const isShortLandscape = height < 460;
    const foxTargetHeight = isShortLandscape
      ? Math.max(96, height * 0.34)
      : Math.min(265, Math.max(155, height * 0.34));
    this.foxBaseScale = foxTargetHeight / 340;
    this.foxBaseY = isShortLandscape ? height * 0.56 : height * 0.645;

    this.fox.setPosition(width * 0.48, this.foxBaseY).setScale(this.foxBaseScale);
    this.foxHalo
      .setPosition(width * 0.48, this.foxBaseY - foxTargetHeight * 0.38)
      .setScale(this.foxBaseScale * 3.8);

    this.brush.setScale(Math.max(0.45, this.foxBaseScale * 1.1));
  }

  public resetToCalmTwilight(): void {
    this.currentMood = { ...DEFAULT_MOOD };
    this.foxAnimMode = 'idle';
    if (this.fox) {
      this.fox.setFrame(0);
    }
    this.tweenLighting(DEFAULT_MOOD.skyTint, DEFAULT_MOOD.washAlpha, DEFAULT_MOOD.glowColor, 420);
    this.applyMoodToParticles();
  }

  public previewSwatch(swatch: SynonymSwatch): void {
    const glowNum = Phaser.Display.Color.HexStringToColor(swatch.glowColor).color;
    this.tweenLighting(swatch.skyTint, swatch.washAlpha * 0.65, glowNum, 260);
    this.spawnWatercolorSplash(this.fox.x, this.fox.y - 70, glowNum, 6);
  }

  public paintShade(swatch: SynonymSwatch, isTarget: boolean): void {
    const glowNum = Phaser.Display.Color.HexStringToColor(swatch.glowColor).color;
    const paintNum = Phaser.Display.Color.HexStringToColor(swatch.color).color;

    this.currentMood = {
      skyTint: swatch.skyTint,
      washAlpha: swatch.washAlpha,
      glowColor: glowNum,
      foxFrame: swatch.foxFrame,
      particleStyle: swatch.particleStyle,
      particleIntensity: swatch.particleIntensity,
    };

    this.fox.setFrame(swatch.foxFrame);
    this.foxBounceTimer = 0.85;
    if (swatch.foxFrame === 3) {
      this.foxAnimMode = 'ecstatic';
    } else if (swatch.foxFrame === 2) {
      this.foxAnimMode = 'shiver';
    } else if (swatch.foxFrame === 1) {
      this.foxAnimMode = 'happy';
    } else {
      this.foxAnimMode = 'idle';
    }

    this.tweenLighting(swatch.skyTint, swatch.washAlpha, glowNum, 520);
    this.applyMoodToParticles();

    // Trigger watercolor paintbrush sweep across the scene
    this.brushColor = paintNum;
    this.brushSweepProgress = 0;
    this.brush.setVisible(true);

    // Burst of soft pastel watercolor puffs
    this.spawnWatercolorSplash(this.fox.x, this.fox.y - 80, glowNum, isTarget ? 18 : 9);
    if (isTarget) {
      this.spawnWatercolorSplash(this.scale.width * 0.34, this.scale.height * 0.45, paintNum, 10);
      this.spawnWatercolorSplash(this.scale.width * 0.64, this.scale.height * 0.45, glowNum, 10);
    }
  }

  private tweenLighting(targetTint: number, targetAlpha: number, targetGlow: number, duration: number): void {
    if (!this.washRect || !this.foxHalo) return;

    const startColor = Phaser.Display.Color.IntegerToColor(this.washRect.fillColor);
    const endColor = Phaser.Display.Color.IntegerToColor(targetTint);
    const startAlpha = this.washRect.fillAlpha;

    this.tweens.killTweensOf(this.washRect);
    this.tweens.addCounter({
      from: 0,
      to: 100,
      duration,
      ease: 'Sine.easeInOut',
      onUpdate: (tween) => {
        const v = tween.getValue() ?? 0;
        const c = Phaser.Display.Color.Interpolate.ColorWithColor(startColor, endColor, 100, v);
        const colInt = Phaser.Display.Color.GetColor(c.r, c.g, c.b);
        const a = startAlpha + (targetAlpha - startAlpha) * (v / 100);
        this.washRect.setFillStyle(colInt, a);
      },
    });

    this.foxHalo.setTint(targetGlow);
    this.tweens.add({
      targets: this.foxHalo,
      alpha: Math.min(0.65, 0.25 + targetAlpha * 0.9),
      duration,
      ease: 'Sine.easeOut',
    });
  }

  private applyMoodToParticles(): void {
    const style = this.currentMood.particleStyle;
    const intensity = this.currentMood.particleIntensity;
    const glow = this.currentMood.glowColor;
    const activeCount = Math.min(this.particles.length, Math.max(10, Math.round(this.particles.length * Math.min(1, intensity * 0.78))));

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const active = i < activeCount;
      p.sprite.setVisible(active);
      if (!active) continue;

      if (style === 'wind' || style === 'rain') {
        p.sprite.setTexture('soft_streak');
      } else {
        p.sprite.setTexture('soft_dot');
      }

      p.sprite.setTint(glow);

      if (style === 'rain') {
        p.vx = -40 * intensity;
        p.vy = (220 + Math.random() * 140) * intensity;
        p.sprite.setRotation(1.38);
        p.baseScale = 0.32 + Math.random() * 0.25;
        p.baseAlpha = 0.35 + Math.random() * 0.35;
      } else if (style === 'wind') {
        p.vx = (110 + Math.random() * 130) * intensity;
        p.vy = (Math.random() - 0.5) * 28 * intensity;
        p.sprite.setRotation(0.08);
        p.baseScale = 0.5 + Math.random() * 0.55;
        p.baseAlpha = 0.26 + Math.random() * 0.32;
      } else if (style === 'frost') {
        p.vx = (Math.random() - 0.5) * 24 * intensity;
        p.vy = (22 + Math.random() * 34) * intensity;
        p.sprite.setRotation(0);
        p.baseScale = 0.28 + Math.random() * 0.42;
        p.baseAlpha = 0.45 + Math.random() * 0.4;
      } else if (style === 'embers') {
        p.vx = (Math.random() - 0.5) * 26 * intensity;
        p.vy = -(34 + Math.random() * 48) * intensity;
        p.sprite.setRotation(0);
        p.baseScale = 0.26 + Math.random() * 0.44;
        p.baseAlpha = 0.5 + Math.random() * 0.45;
      } else if (style === 'shadows') {
        p.vx = (Math.random() - 0.5) * 14;
        p.vy = -8 - Math.random() * 12;
        p.sprite.setRotation(0);
        p.baseScale = 0.35 + Math.random() * 0.5;
        p.baseAlpha = 0.25 + Math.random() * 0.28;
      } else {
        // fireflies, stardust, aurora
        p.vx = (Math.random() - 0.5) * 24 * intensity;
        p.vy = -(12 + Math.random() * 22) * intensity;
        p.sprite.setRotation(0);
        p.baseScale = (0.3 + Math.random() * 0.5) * Math.min(1.3, 0.8 + intensity * 0.35);
        p.baseAlpha = 0.45 + Math.random() * 0.48;
      }
    }
  }

  private spawnWatercolorSplash(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 45 + Math.random() * 130;
      const sprite = this.add
        .image(x, y, 'soft_glow')
        .setTint(color)
        .setScale(0.18 + Math.random() * 0.34)
        .setAlpha(0.75)
        .setDepth(11)
        .setBlendMode(Phaser.BlendModes.ADD);

      this.splashParticles.push({
        sprite,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.4,
      });
    }
  }

  public getFoxFrame(): FoxFrame {
    return this.currentMood.foxFrame;
  }

  public simStep(seconds: number): void {
    const steps = Math.max(1, Math.ceil(seconds / 0.05));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      this.stepSimulation(dt);
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  private stepSimulation(dt: number): void {
    this.elapsed += dt;
    const w = this.scale.width;
    const h = this.scale.height;

    // Gentle lantern flicker
    if (this.lanternGlow) {
      this.lanternGlow.setAlpha(0.42 + Math.sin(this.elapsed * 3.2) * 0.08);
    }

    // Fox expressive idle / reaction motion
    if (this.fox) {
      let yOffset = Math.sin(this.elapsed * 2.2) * 2.5;
      let xOffset = 0;
      let scaleX = this.foxBaseScale;
      let scaleY = this.foxBaseScale;

      if (this.foxBounceTimer > 0) {
        this.foxBounceTimer = Math.max(0, this.foxBounceTimer - dt);
        const hop = Math.sin((this.foxBounceTimer / 0.85) * Math.PI);
        if (this.foxAnimMode === 'ecstatic') {
          yOffset -= hop * 22;
          scaleY = this.foxBaseScale * (1 + hop * 0.06);
          scaleX = this.foxBaseScale * (1 - hop * 0.04);
        } else if (this.foxAnimMode === 'happy') {
          yOffset -= hop * 12;
        } else if (this.foxAnimMode === 'shiver') {
          xOffset += Math.sin(this.elapsed * 38) * 3.5 * hop;
        }
      } else if (this.foxAnimMode === 'shiver') {
        xOffset += Math.sin(this.elapsed * 24) * 1.1;
      }

      this.fox.setPosition(w * 0.48 + xOffset, this.foxBaseY + yOffset);
      this.fox.setScale(scaleX, scaleY);
    }

    // Paintbrush sweep animation across the clearing
    if (this.brushSweepProgress >= 0 && this.brush) {
      this.brushSweepProgress += dt * 1.75;
      if (this.brushSweepProgress >= 1) {
        this.brushSweepProgress = -1;
        this.brush.setVisible(false);
      } else {
        const p = this.brushSweepProgress;
        const bx = w * (0.24 + p * 0.52);
        const by = this.foxBaseY - 95 + Math.sin(p * Math.PI * 2) * 36;
        this.brush.setPosition(bx, by);
        this.brush.setRotation(-0.25 + Math.sin(p * Math.PI * 3) * 0.28);
        this.brush.setAlpha(Math.sin(p * Math.PI));
        if (Math.random() < 0.45) {
          this.spawnWatercolorSplash(bx, by, this.brushColor, 1);
        }
      }
    }

    // Ambient twilight particles
    for (const p of this.particles) {
      if (!p.sprite.visible) continue;
      p.sprite.x += p.vx * dt + Math.sin(this.elapsed * 1.6 + p.phase) * 8 * dt;
      p.sprite.y += p.vy * dt;

      const twinkle = 0.65 + 0.35 * Math.sin(this.elapsed * 3.1 + p.phase);
      p.sprite.setAlpha(p.baseAlpha * twinkle);
      p.sprite.setScale(p.baseScale * (0.9 + 0.14 * twinkle));

      if (p.sprite.x < -40) p.sprite.x = w + 30;
      if (p.sprite.x > w + 40) p.sprite.x = -30;
      if (p.sprite.y < -40) p.sprite.y = h * 0.85;
      if (p.sprite.y > h + 40) p.sprite.y = -20;
    }

    // Watercolor splash puffs
    for (let i = this.splashParticles.length - 1; i >= 0; i--) {
      const sp = this.splashParticles[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        sp.sprite.destroy();
        this.splashParticles.splice(i, 1);
        continue;
      }
      const ratio = sp.life / sp.maxLife;
      sp.sprite.x += sp.vx * dt;
      sp.sprite.y += sp.vy * dt;
      sp.vx *= 0.94;
      sp.vy *= 0.94;
      sp.sprite.setAlpha((1 - ratio) * 0.72);
      sp.sprite.setScale(sp.sprite.scaleX + dt * 0.35);
    }
  }
}
