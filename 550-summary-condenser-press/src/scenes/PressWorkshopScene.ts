import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';

export interface SceneEvents {
  'scene-ready': () => void;
  'gear-state': (mode: 'idle' | 'working' | 'bias' | 'locked') => void;
  'trigger-lock-in': () => void;
  'smudge-burst': (normX: number, normY: number) => void;
}

export class PressWorkshopScene extends Phaser.Scene {
  private bus!: EventEmitter;
  private bg!: Phaser.GameObjects.Image;
  private gearLeftBig!: Phaser.GameObjects.Image;
  private gearLeftSmall!: Phaser.GameObjects.Image;
  private gearRightBig!: Phaser.GameObjects.Image;
  private gearRightSmall!: Phaser.GameObjects.Image;
  private pressSprite!: Phaser.GameObjects.Image;
  private gearMode: 'idle' | 'working' | 'bias' | 'locked' = 'idle';
  private gearSpeed = 0.28;
  private pressBaseY = 0;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private onGearStateBound?: (mode: 'idle' | 'working' | 'bias' | 'locked') => void;
  private onLockInBound?: () => void;
  private onSmudgeBurstBound?: (normX: number, normY: number) => void;

  constructor(bus: EventEmitter) {
    super({ key: 'PressWorkshopScene' });
    this.bus = bus;
  }

  public init(): void {
    this.gearMode = 'idle';
    this.gearSpeed = 0.28;
  }

  public preload(): void {
    this.load.image('bg_workshop', 'assets/backgrounds/press_workshop.png');
    this.load.image('steel_gear', 'assets/sprites/steel_gear.png');
    this.load.image('hydraulic_press', 'assets/sprites/hydraulic_press.png');
    this.load.image('ink_smudge', 'assets/sprites/ink_smudge.png');
    this.load.image('ink_bottle', 'assets/sprites/ink_bottle.png');
  }

  public create(): void {
    this.ensureParticleTexture();

    this.bg = this.add.image(0, 0, 'bg_workshop').setOrigin(0.5);

    // Interlocking heavy steel gears on the left and right pressroom edges
    this.gearLeftBig = this.add.image(0, 0, 'steel_gear').setAlpha(0.88);
    this.gearLeftSmall = this.add.image(0, 0, 'steel_gear').setAlpha(0.82);
    this.gearRightBig = this.add.image(0, 0, 'steel_gear').setAlpha(0.88);
    this.gearRightSmall = this.add.image(0, 0, 'steel_gear').setAlpha(0.82);

    // Hydraulic book-condenser press centered in upper workshop backdrop
    this.pressSprite = this.add.image(0, 0, 'hydraulic_press').setAlpha(0.9);

    this.layoutScene(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.onGearStateBound = (mode) => {
      this.gearMode = mode;
      if (mode === 'bias') {
        this.gearLeftBig.setTint(0xf2a58c);
        this.gearRightBig.setTint(0xf2a58c);
      } else if (mode === 'locked') {
        this.gearLeftBig.setTint(0x9ce3b8);
        this.gearRightBig.setTint(0x9ce3b8);
      } else {
        this.gearLeftBig.clearTint();
        this.gearRightBig.clearTint();
      }
    };

    this.onLockInBound = () => {
      this.playLockInEffect();
    };

    this.onSmudgeBurstBound = (normX: number, normY: number) => {
      this.spawnInkParticles(normX * this.scale.width, normY * this.scale.height);
    };

    this.bus.on('gear-state', this.onGearStateBound);
    this.bus.on('trigger-lock-in', this.onLockInBound);
    this.bus.on('smudge-burst', this.onSmudgeBurstBound);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) this.scale.off('resize', this.resizeHandler);
      if (this.onGearStateBound) this.bus.off('gear-state', this.onGearStateBound);
      if (this.onLockInBound) this.bus.off('trigger-lock-in', this.onLockInBound);
      if (this.onSmudgeBurstBound) this.bus.off('smudge-burst', this.onSmudgeBurstBound);
    });

    this.bus.emit('scene-ready');
  }

  private ensureParticleTexture(): void {
    if (this.textures.exists('spark_dot')) return;
    const g = this.make.graphics({ x: 0, y: 0 });
    g.fillStyle(0xffffff, 1);
    g.fillCircle(8, 8, 7);
    g.generateTexture('spark_dot', 16, 16);
    g.destroy();
  }

  private layoutScene(width: number, height: number): void {
    if (!this.bg) return;

    // Cover background cleanly across any aspect ratio
    const bgScale = Math.max(width / this.bg.width, height / this.bg.height);
    this.bg.setPosition(width * 0.5, height * 0.5).setScale(bgScale);

    // Scale gears proportionally to viewport height
    const unit = Math.min(width, height);
    const bigScale = Math.max(0.28, (unit * 0.42) / 512);
    const smallScale = bigScale * 0.58;

    this.gearLeftBig.setScale(bigScale).setPosition(width * 0.05, height * 0.78);
    this.gearLeftSmall.setScale(smallScale).setPosition(width * 0.14, height * 0.90);

    this.gearRightBig.setScale(bigScale).setPosition(width * 0.95, height * 0.78);
    this.gearRightSmall.setScale(smallScale).setPosition(width * 0.86, height * 0.90);

    const pressScale = Math.max(0.45, (unit * 0.34) / 256);
    this.pressBaseY = height * 0.19;
    this.pressSprite.setScale(pressScale).setPosition(width * 0.5, this.pressBaseY);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;

    let targetSpeed = 0.25;
    if (this.gearMode === 'working') targetSpeed = 0.52;
    else if (this.gearMode === 'bias') targetSpeed = -0.35;
    else if (this.gearMode === 'locked') targetSpeed = 0;

    this.gearSpeed += (targetSpeed - this.gearSpeed) * Math.min(1, dt * 6);

    this.gearLeftBig.rotation += this.gearSpeed * dt;
    this.gearLeftSmall.rotation -= this.gearSpeed * 1.65 * dt;
    this.gearRightBig.rotation -= this.gearSpeed * dt;
    this.gearRightSmall.rotation += this.gearSpeed * 1.65 * dt;
  }

  private playLockInEffect(): void {
    this.gearMode = 'locked';
    this.gearLeftBig.setTint(0x9ce3b8);
    this.gearRightBig.setTint(0x9ce3b8);

    // Hydraulic press compression bounce
    this.tweens.killTweensOf(this.pressSprite);
    this.tweens.add({
      targets: this.pressSprite,
      y: this.pressBaseY + 26,
      scaleY: this.pressSprite.scaleY * 0.92,
      duration: 210,
      ease: 'Cubic.easeIn',
      yoyo: true,
      hold: 160,
    });

    // Subtle mechanical camera thump
    this.cameras.main.shake(180, 0.004);

    // Celebratory brass & emerald sparks from gears and press
    const sparkPoints = [
      { x: this.gearLeftBig.x + 30, y: this.gearLeftBig.y - 20 },
      { x: this.gearRightBig.x - 30, y: this.gearRightBig.y - 20 },
      { x: this.scale.width * 0.5, y: this.scale.height * 0.35 },
    ];
    for (const pt of sparkPoints) {
      const emitter = this.add.particles(pt.x, pt.y, 'spark_dot', {
        speed: { min: 90, max: 280 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.75, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: [0xdfba6b, 0x45c47c, 0xfff3c4],
        lifespan: { min: 450, max: 850 },
        gravityY: 220,
        emitting: false,
      });
      emitter.explode(18);
      this.time.delayedCall(950, () => emitter.destroy());
    }
  }

  private spawnInkParticles(x: number, y: number): void {
    const emitter = this.add.particles(x, y, 'spark_dot', {
      speed: { min: 70, max: 240 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.65, end: 0 },
      alpha: { start: 0.95, end: 0 },
      tint: [0x263147, 0x4b7bc0, 0xdfba6b],
      lifespan: { min: 320, max: 620 },
      gravityY: 160,
      emitting: false,
    });
    emitter.explode(16);
    this.time.delayedCall(700, () => emitter.destroy());
  }
}
