import Phaser from 'phaser';
import type EventEmitter from 'eventemitter3';

export interface DeskEvents {
  highlightPop: [];
  snapBurst: [normX: number, normY: number, colorHex: string];
  coinFly: [count: number, fromNormX: number, fromNormY: number];
  stampSlam: [isBreakingBonus: boolean];
  deskStep: [dtSeconds: number];
}

export class DeskScene extends Phaser.Scene {
  private bus!: EventEmitter<DeskEvents>;
  private deskBg!: Phaser.GameObjects.Image;
  private highlighterProp!: Phaser.GameObjects.Image;
  private stampSprite!: Phaser.GameObjects.Image;
  private particleTexKey = 'editorial_spark';
  private paused = false;
  private onResizeBound?: (size: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'DeskScene' });
  }

  setBus(bus: EventEmitter<DeskEvents>): void {
    this.bus = bus;
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
  }

  preload(): void {
    this.load.image('desk_bg', 'assets/backgrounds/desk_bg.png');
    this.load.image('stamp_published', 'assets/sprites/stamp_published.png');
    this.load.image('coin', 'assets/sprites/coin.png');
    this.load.image('highlighter_pen', 'assets/sprites/highlighter_pen.png');
  }

  create(): void {
    this.paused = false;

    if (!this.textures.exists(this.particleTexKey)) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(8, 8, 7);
      g.generateTexture(this.particleTexKey, 16, 16);
      g.destroy();
    }

    this.deskBg = this.add.image(0, 0, 'desk_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Decorative neon-yellow highlighter resting near the bottom-left cutting mat corner
    this.highlighterProp = this.add
      .image(0, 0, 'highlighter_pen')
      .setOrigin(0.5, 0.5)
      .setDepth(5)
      .setAngle(-14)
      .setAlpha(0.95);

    // Chunky emerald PUBLISHED! stamp (hidden until spread completes)
    this.stampSprite = this.add
      .image(0, 0, 'stamp_published')
      .setOrigin(0.5, 0.5)
      .setDepth(100)
      .setVisible(false)
      .setAlpha(0);

    this.layoutScene(this.scale.width, this.scale.height);

    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    const onHighlight = () => this.wiggleHighlighter();
    const onSnap = (nx: number, ny: number, colorHex: string) =>
      this.spawnSnapBurst(nx, ny, colorHex);
    const onCoins = (count: number, nx: number, ny: number) =>
      this.spawnCoinArc(count, nx, ny);
    const onStamp = (isBreaking: boolean) => this.playStampSlam(isBreaking);

    if (this.bus) {
      this.bus.on('highlightPop', onHighlight);
      this.bus.on('snapBurst', onSnap);
      this.bus.on('coinFly', onCoins);
      this.bus.on('stampSlam', onStamp);
    }

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
        this.onResizeBound = undefined;
      }
      if (this.bus) {
        this.bus.off('highlightPop', onHighlight);
        this.bus.off('snapBurst', onSnap);
        this.bus.off('coinFly', onCoins);
        this.bus.off('stampSlam', onStamp);
      }
    });
  }

  update(_time: number, delta: number): void {
    if (this.paused || !this.bus) return;
    const dt = Math.min(delta / 1000, 0.1);
    this.bus.emit('deskStep', dt);
  }

  private layoutScene(width: number, height: number): void {
    const w = Math.max(width, 1);
    const h = Math.max(height, 1);

    if (this.deskBg) {
      this.deskBg.setPosition(w * 0.5, h * 0.5);
      const scaleX = w / this.deskBg.width;
      const scaleY = h / this.deskBg.height;
      const cover = Math.max(scaleX, scaleY);
      this.deskBg.setScale(cover);
    }

    if (this.highlighterProp) {
      const compact = h < 480 || w < 760;
      const propScale = compact ? 0.24 : 0.34;
      this.highlighterProp.setScale(propScale);
      this.highlighterProp.setPosition(
        compact ? w * 0.055 : w * 0.045,
        compact ? h * 0.91 : h * 0.92
      );
    }

    if (this.stampSprite && this.stampSprite.visible) {
      this.stampSprite.setPosition(w * 0.65, h * 0.52);
    }
  }

  private wiggleHighlighter(): void {
    if (!this.highlighterProp) return;
    this.tweens.killTweensOf(this.highlighterProp);
    const baseY = this.scale.height < 480 ? this.scale.height * 0.91 : this.scale.height * 0.92;
    this.highlighterProp.y = baseY;
    this.highlighterProp.setAngle(-14);
    this.tweens.add({
      targets: this.highlighterProp,
      y: baseY - 12,
      angle: -4,
      duration: 110,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  private spawnSnapBurst(normX: number, normY: number, colorHex: string): void {
    const x = normX * this.scale.width;
    const y = normY * this.scale.height;
    const tint = Phaser.Display.Color.HexStringToColor(colorHex).color;

    const emitter = this.add.particles(x, y, this.particleTexKey, {
      speed: { min: 70, max: 210 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 460,
      quantity: 14,
      tint: [tint, 0xfff04d, 0xffffff],
      emitting: false,
    });
    emitter.setDepth(90);
    emitter.explode(14);
    this.time.delayedCall(600, () => emitter.destroy());
  }

  private spawnCoinArc(count: number, fromNormX: number, fromNormY: number): void {
    const startX = fromNormX * this.scale.width;
    const startY = fromNormY * this.scale.height;
    const targetX = this.scale.width - (this.scale.width < 760 ? 115 : 155);
    const targetY = this.scale.height < 480 ? 22 : 28;
    const coinScale = this.scale.height < 480 ? 0.14 : 0.18;

    const n = Math.min(Math.max(count, 2), 10);
    for (let i = 0; i < n; i++) {
      const coin = this.add
        .image(
          startX + Phaser.Math.Between(-28, 28),
          startY + Phaser.Math.Between(-18, 18),
          'coin'
        )
        .setScale(coinScale * 0.4)
        .setDepth(110);

      const delay = i * 55;
      const midX = (coin.x + targetX) * 0.5 + Phaser.Math.Between(-45, 45);
      const midY = Math.min(coin.y, targetY) - Phaser.Math.Between(35, 80);

      this.tweens.add({
        targets: coin,
        scale: coinScale,
        duration: 160,
        delay,
        ease: 'Back.easeOut',
      });

      this.tweens.add({
        targets: coin,
        x: { value: targetX, duration: 540, ease: 'Quad.easeInOut' },
        y: { value: midY, duration: 240, ease: 'Quad.easeOut', yoyo: false },
        angle: 360,
        delay: delay + 60,
        onComplete: () => {
          this.tweens.add({
            targets: coin,
            y: targetY,
            scale: coinScale * 0.5,
            alpha: 0.1,
            duration: 280,
            ease: 'Quad.easeIn',
            onComplete: () => coin.destroy(),
          });
        },
      });
    }
  }

  private playStampSlam(isBreakingBonus: boolean): void {
    const cx = this.scale.width * 0.64;
    const cy = this.scale.height * 0.54;
    const targetScale = Math.min(this.scale.width / 1280, this.scale.height / 720) * 0.88;
    const clampedScale = Phaser.Math.Clamp(targetScale, 0.46, 0.95);

    this.tweens.killTweensOf(this.stampSprite);
    this.stampSprite
      .setPosition(cx, cy)
      .setVisible(true)
      .setAlpha(0.2)
      .setAngle(-11)
      .setScale(clampedScale * 2.35);

    this.tweens.add({
      targets: this.stampSprite,
      scale: clampedScale * 0.92,
      alpha: 1,
      duration: 140,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        this.cameras.main.shake(210, 0.009);

        // Ink & confetti burst on impact
        const burst = this.add.particles(cx, cy, this.particleTexKey, {
          speed: { min: 110, max: 320 },
          angle: { min: 0, max: 360 },
          scale: { start: 1.1, end: 0 },
          alpha: { start: 1, end: 0 },
          lifespan: 680,
          tint: isBreakingBonus
            ? [0x15803d, 0xf59e0b, 0xef4444, 0xfff04d]
            : [0x15803d, 0x22c55e, 0xfacc15, 0xffffff],
          emitting: false,
        });
        burst.setDepth(95);
        burst.explode(26);
        this.time.delayedCall(800, () => burst.destroy());

        // Settle bounce
        this.tweens.add({
          targets: this.stampSprite,
          scale: clampedScale,
          duration: 140,
          ease: 'Back.easeOut',
          onComplete: () => {
            this.tweens.add({
              targets: this.stampSprite,
              alpha: 0,
              duration: 380,
              delay: 820,
              ease: 'Quad.easeIn',
              onComplete: () => {
                this.stampSprite.setVisible(false);
              },
            });
          },
        });
      },
    });

    // Shower of jingling golden coins into the HUD
    this.spawnCoinArc(isBreakingBonus ? 9 : 6, 0.64, 0.54);
  }
}
