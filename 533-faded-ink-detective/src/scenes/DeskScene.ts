import Phaser from 'phaser';
import { OfficeUpgradeId } from '../types';

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

export class DeskScene extends Phaser.Scene {
  private bgImage?: Phaser.GameObjects.Image;
  private lampProp?: Phaser.GameObjects.Image;
  private inkwellProp?: Phaser.GameObjects.Image;
  private watchProp?: Phaser.GameObjects.Image;
  private sealProp?: Phaser.GameObjects.Image;
  private lampGlow?: Phaser.GameObjects.Graphics;
  private dustGfx?: Phaser.GameObjects.Graphics;
  private dustMotes: DustMote[] = [];
  private unlockedUpgrades = new Set<OfficeUpgradeId>();
  private elapsed = 0;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private onReadyCb?: () => void;

  constructor() {
    super({ key: 'DeskScene' });
  }

  setOnReady(cb: () => void): void {
    this.onReadyCb = cb;
  }

  preload(): void {
    this.load.image('desk_bg', 'assets/backgrounds/desk_bg.png');
    this.load.image('prop_lamp', 'assets/sprites/brass_lamp.png');
    this.load.image('prop_inkwell', 'assets/sprites/inkwell_quill.png');
    this.load.image('prop_watch', 'assets/sprites/pocket_watch.png');
    this.load.image('prop_seal', 'assets/sprites/wax_seal.png');
  }

  create(): void {
    this.elapsed = 0;
    this.bgImage = this.add.image(0, 0, 'desk_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Warm emerald-gold lamp glow pool (activates when brass_lamp is unlocked)
    this.lampGlow = this.add.graphics().setDepth(2);

    // Office upgrade props placed in the outer corners of the walnut desk
    this.lampProp = this.add.image(0, 0, 'prop_lamp').setOrigin(0.5).setDepth(4).setAngle(-12);
    this.inkwellProp = this.add.image(0, 0, 'prop_inkwell').setOrigin(0.5).setDepth(4).setAngle(8);
    this.watchProp = this.add.image(0, 0, 'prop_watch').setOrigin(0.5).setDepth(4).setAngle(-10);
    this.sealProp = this.add.image(0, 0, 'prop_seal').setOrigin(0.5).setDepth(4).setAngle(6);

    this.dustGfx = this.add.graphics().setDepth(6);
    this.initDustMotes(this.scale.width, this.scale.height);

    this.layout(this.scale.width, this.scale.height);
    this.syncUpgrades(Array.from(this.unlockedUpgrades));

    this.resizeHandler = (size: Phaser.Structs.Size) => {
      this.layout(size.width, size.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    if (this.onReadyCb) {
      this.onReadyCb();
    }
  }

  private initDustMotes(w: number, h: number): void {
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
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private layout(w: number, h: number): void {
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
    this.inkwellProp?.setPosition(marginX + 8, h - marginBottom).setScale(propScale * 1.0);
    this.watchProp?.setPosition(w - marginX, marginTop + 12).setScale(propScale * 0.92);
    this.sealProp?.setPosition(w - marginX, h - marginBottom).setScale(propScale * 0.84);

    this.redrawLampGlow(w, h);
  }

  syncUpgrades(upgrades: OfficeUpgradeId[]): void {
    this.unlockedUpgrades = new Set(upgrades);
    const hasLamp = this.unlockedUpgrades.has('brass_lamp');
    const hasInkwell = this.unlockedUpgrades.has('inkwell_quill');
    const hasWatch = this.unlockedUpgrades.has('pocket_watch');
    const hasSeal = this.unlockedUpgrades.has('wax_seal');

    // Before unlock, show subtle ghosted silhouettes on the desk edges; after unlock, full vibrant props!
    if (this.lampProp) {
      this.lampProp.setAlpha(hasLamp ? 1 : 0.24);
      if (!hasLamp) this.lampProp.setTint(0x3a2a1d);
      else this.lampProp.clearTint();
    }
    if (this.inkwellProp) {
      this.inkwellProp.setAlpha(hasInkwell ? 1 : 0.18);
      if (!hasInkwell) this.inkwellProp.setTint(0x3a2a1d);
      else this.inkwellProp.clearTint();
    }
    if (this.watchProp) {
      this.watchProp.setAlpha(hasWatch ? 1 : 0.18);
      if (!hasWatch) this.watchProp.setTint(0x3a2a1d);
      else this.watchProp.clearTint();
    }
    if (this.sealProp) {
      this.sealProp.setAlpha(hasSeal ? 1 : 0.16);
      if (!hasSeal) this.sealProp.setTint(0x3a2a1d);
      else this.sealProp.clearTint();
    }

    if (this.scale) {
      this.redrawLampGlow(this.scale.width, this.scale.height);
    }
  }

  private redrawLampGlow(w: number, h: number): void {
    if (!this.lampGlow) return;
    this.lampGlow.clear();
    const hasLamp = this.unlockedUpgrades.has('brass_lamp');
    const baseRadius = Math.max(w, h) * (hasLamp ? 0.42 : 0.25);
    const cx = Math.max(60, w * 0.09);
    const cy = Math.max(85, h * 0.18);
    const steps = 6;
    for (let i = steps; i >= 1; i--) {
      const r = (baseRadius * i) / steps;
      const a = hasLamp ? 0.048 * (1 - i / (steps + 1.5)) : 0.018 * (1 - i / (steps + 1.5));
      this.lampGlow.fillStyle(hasLamp ? 0xffd27a : 0xe6b45c, a);
      this.lampGlow.fillCircle(cx, cy, r);
    }
  }

  stepSim(dtSec: number): void {
    this.elapsed += dtSec;
    const w = this.scale.width;
    const h = this.scale.height;
    if (!this.dustGfx || w <= 0 || h <= 0) return;

    this.dustGfx.clear();
    const hasLamp = this.unlockedUpgrades.has('brass_lamp');
    const tintColor = hasLamp ? 0xffe49c : 0xf2c97d;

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

  update(_time: number, delta: number): void {
    const dtSec = Math.min(0.05, Math.max(0.001, delta / 1000));
    this.stepSim(dtSec);
  }
}
