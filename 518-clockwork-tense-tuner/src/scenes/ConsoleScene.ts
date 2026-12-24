import Phaser from 'phaser';
import type { GameController } from '../engine/GameController';
import type { CharacterId, CharacterMotion, GameStateSnapshot, VignetteSceneId } from '../types';

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

interface ShardBurst {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export class ConsoleScene extends Phaser.Scene {
  private controller!: GameController;
  private workshopBg!: Phaser.GameObjects.Image;
  private gearGraphics!: Phaser.GameObjects.Graphics;
  private vignetteContainer!: Phaser.GameObjects.Container;
  private vignetteMaskGfx!: Phaser.GameObjects.Graphics;
  private vignetteBg!: Phaser.GameObjects.Image;
  private characterSprite!: Phaser.GameObjects.Image;
  private eraOverlayGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  private vignetteRect = { x: 160, y: 80, width: 800, height: 280 };
  private currentSceneKey: VignetteSceneId = 'pond';
  private currentCharKey: CharacterId = 'otter';
  private currentMotion: CharacterMotion = 'swim';

  private elapsed = 0;
  private gearAngle = 0;
  private celebrationTimer = 0;
  private staticFlashTimer = 0;
  private motes: Mote[] = [];
  private shardBursts: ShardBurst[] = [];

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private stateHandler?: (snap: GameStateSnapshot) => void;
  private correctHandler?: () => void;
  private mismatchHandler?: () => void;

  constructor() {
    super('ConsoleScene');
  }

  setController(controller: GameController): void {
    this.controller = controller;
  }

  preload(): void {
    this.load.image('bg_workshop', 'assets/bg_workshop.png');
    this.load.image('vignette_pond', 'assets/vignette_pond.png');
    this.load.image('vignette_skyship', 'assets/vignette_skyship.png');
    this.load.image('vignette_library', 'assets/vignette_library.png');
    this.load.image('vignette_meadow', 'assets/vignette_meadow.png');
    this.load.image('sprite_otter', 'assets/sprite_otter.png');
    this.load.image('sprite_owl', 'assets/sprite_owl.png');
    this.load.image('sprite_fox', 'assets/sprite_fox.png');
    this.load.image('sprite_cat', 'assets/sprite_cat.png');
    this.load.image('sprite_shard', 'assets/sprite_shard.png');
  }

  create(): void {
    this.elapsed = 0;
    this.gearAngle = 0;
    this.celebrationTimer = 0;
    this.staticFlashTimer = 0;
    this.shardBursts = [];

    // 1. Cozy Steampunk Workshop Backdrop
    this.workshopBg = this.add.image(0, 0, 'bg_workshop').setOrigin(0.5);

    // 2. Decorative Spinning Console Gears (behind vignette frame)
    this.gearGraphics = this.add.graphics();

    // 3. Vignette Container + Geometry Mask
    this.vignetteContainer = this.add.container(0, 0);
    this.vignetteBg = this.add.image(0, 0, 'vignette_pond').setOrigin(0.5);
    this.characterSprite = this.add.image(0, 0, 'sprite_otter').setOrigin(0.5, 0.5);
    this.eraOverlayGfx = this.add.graphics();
    this.fxGfx = this.add.graphics();

    this.vignetteContainer.add([
      this.vignetteBg,
      this.characterSprite,
      this.eraOverlayGfx,
      this.fxGfx,
    ]);

    this.vignetteMaskGfx = this.add.graphics();
    this.vignetteMaskGfx.setVisible(false);
    const mask = this.vignetteMaskGfx.createGeometryMask();
    this.vignetteContainer.setMask(mask);

    // Seed ambient era motes
    this.motes = [];
    for (let i = 0; i < 28; i++) {
      this.motes.push({
        x: Math.random(),
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.06,
        vy: -0.02 - Math.random() * 0.04,
        size: 2 + Math.random() * 3.5,
        alpha: 0.35 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Bind controller events
    if (this.controller) {
      this.stateHandler = (snap) => this.syncFromState(snap);
      this.correctHandler = () => {
        this.celebrationTimer = 1.2;
        this.spawnShardBurst();
      };
      this.mismatchHandler = () => {
        this.staticFlashTimer = 0.55;
      };
      this.controller.on('state', this.stateHandler);
      this.controller.on('correct', this.correctHandler);
      this.controller.on('mismatch', this.mismatchHandler);
      this.syncFromState(this.controller.getState());
    }

    // Responsive layout
    this.resizeHandler = () => this.layoutAll();
    this.scale.on('resize', this.resizeHandler);
    this.layoutAll();

    this.events.once('shutdown', () => {
      if (this.resizeHandler) this.scale.off('resize', this.resizeHandler);
      if (this.controller) {
        if (this.stateHandler) this.controller.off('state', this.stateHandler);
        if (this.correctHandler) this.controller.off('correct', this.correctHandler);
        if (this.mismatchHandler) this.controller.off('mismatch', this.mismatchHandler);
      }
    });
  }

  updateVignetteRect(x: number, y: number, width: number, height: number): void {
    if (width < 40 || height < 40) return;
    this.vignetteRect = { x, y, width, height };
    this.layoutVignette();
  }

  private layoutAll(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    if (this.workshopBg) {
      this.workshopBg.setPosition(w / 2, h / 2);
      const scaleX = w / this.workshopBg.width;
      const scaleY = h / this.workshopBg.height;
      this.workshopBg.setScale(Math.max(scaleX, scaleY));
    }

    // Measure DOM vignette viewport if visible, else default centered frame
    const vp = document.getElementById('vignette-viewport');
    if (vp) {
      const rect = vp.getBoundingClientRect();
      if (rect.width >= 60 && rect.height >= 60) {
        this.vignetteRect = {
          x: rect.left,
          y: rect.top,
          width: rect.width,
          height: rect.height,
        };
      } else {
        this.vignetteRect = {
          x: w * 0.14,
          y: h * 0.14,
          width: w * 0.72,
          height: h * 0.42,
        };
      }
    }

    this.layoutVignette();
  }

  private layoutVignette(): void {
    if (!this.vignetteContainer || !this.vignetteBg || !this.vignetteMaskGfx) return;
    const { x, y, width, height } = this.vignetteRect;
    const cx = x + width / 2;
    const cy = y + height / 2;

    this.vignetteContainer.setPosition(cx, cy);

    // Cover-fit vignette background inside the brass frame
    const bgTexW = this.vignetteBg.width || 2048;
    const bgTexH = this.vignetteBg.height || 1024;
    const bgScale = Math.max(width / bgTexW, height / bgTexH) * 1.04;
    this.vignetteBg.setScale(bgScale);

    // Scale character relative to vignette height
    const charTexH = this.characterSprite.height || 320;
    const targetCharH = Math.min(height * 0.56, 175);
    this.characterSprite.setScale(targetCharH / charTexH);

    // Update mask
    this.vignetteMaskGfx.clear();
    this.vignetteMaskGfx.fillStyle(0xffffff, 1);
    this.vignetteMaskGfx.fillRoundedRect(x, y, width, height, 14);
  }

  private syncFromState(snap: GameStateSnapshot): void {
    if (!this.vignetteBg || !this.characterSprite) return;
    if (snap.round) {
      const { scene, character, motion } = snap.round.prompt;
      if (scene !== this.currentSceneKey) {
        this.currentSceneKey = scene;
        this.vignetteBg.setTexture(`vignette_${scene}`);
        this.layoutVignette();
      }
      if (character !== this.currentCharKey) {
        this.currentCharKey = character;
        this.characterSprite.setTexture(`sprite_${character}`);
        this.layoutVignette();
      }
      this.currentMotion = motion;
    }
  }

  private spawnShardBurst(): void {
    const { x, y, width, height } = this.vignetteRect;
    const cx = x + width / 2;
    const cy = y + height / 2;
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.35;
      const speed = 120 + Math.random() * 140;
      const sp = this.add.image(cx, cy, 'sprite_shard').setScale(0.14).setDepth(30);
      this.shardBursts.push({
        sprite: sp,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.3,
      });
    }
  }

  override update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.elapsed += dt;

    if (this.controller) {
      this.controller.step(dt);
    }

    const snap = this.controller?.getState();
    const lever = snap ? snap.leverValue : 0.5;
    const staticActive = snap ? snap.staticActive : false;
    const stormActive = snap ? snap.stormActive : false;
    const gearsLv = snap ? snap.upgrades.stabilizingGears : 0;
    const combo = snap ? snap.combo : 0;

    if (this.celebrationTimer > 0) this.celebrationTimer = Math.max(0, this.celebrationTimer - dt);
    if (this.staticFlashTimer > 0) this.staticFlashTimer = Math.max(0, this.staticFlashTimer - dt);

    // Spin gears faster with combo & stabilizing gears
    const gearSpeed = (0.45 + combo * 0.12 + gearsLv * 0.25 + (stormActive ? 1.2 : 0)) * (lever < 0.33 ? -1 : 1);
    this.gearAngle += dt * gearSpeed;
    this.drawConsoleGears(gearsLv);

    // Animate character inside vignette
    this.animateCharacter(lever, staticActive, stormActive);

    // Draw smooth era visual filter & particles
    this.drawEraFilterAndFX(dt, lever, staticActive, stormActive);

    // Update flying shard bursts
    for (let i = this.shardBursts.length - 1; i >= 0; i--) {
      const b = this.shardBursts[i];
      b.life += dt;
      b.sprite.x += b.vx * dt;
      b.sprite.y += b.vy * dt;
      b.vy += 260 * dt;
      b.sprite.rotation += dt * 5;
      const t = b.life / b.maxLife;
      b.sprite.setAlpha(Math.max(0, 1 - t));
      b.sprite.setScale(0.14 * (1 - t * 0.45));
      if (b.life >= b.maxLife) {
        b.sprite.destroy();
        this.shardBursts.splice(i, 1);
      }
    }
  }

  private drawConsoleGears(gearsLv: number): void {
    const g = this.gearGraphics;
    g.clear();
    const w = this.scale.width;
    const h = this.scale.height;

    const drawGear = (cx: number, cy: number, r: number, teeth: number, angle: number, color: number, alpha: number) => {
      g.lineStyle(3, 0x3b2109, alpha);
      g.fillStyle(color, alpha);
      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i < teeth * 2; i++) {
        const a = angle + (i * Math.PI) / teeth;
        const rad = i % 2 === 0 ? r + 9 : r - 2;
        pts.push({ x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad });
      }
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
      g.closePath();
      g.fillPath();
      g.strokePath();

      g.fillStyle(0x2a1606, alpha);
      g.fillCircle(cx, cy, r * 0.34);
      g.lineStyle(2, 0xf3d284, alpha * 0.7);
      g.strokeCircle(cx, cy, r * 0.65);
    };

    // Corner gears framing the workshop
    drawGear(54, h * 0.32, 46, 12, this.gearAngle, 0x9b6622, 0.55);
    drawGear(110, h * 0.44, 30, 8, -this.gearAngle * 1.45, 0xc9923b, 0.5);
    drawGear(w - 54, h * 0.32, 46, 12, -this.gearAngle, 0x9b6622, 0.55);
    drawGear(w - 110, h * 0.44, 30, 8, this.gearAngle * 1.45, 0xc9923b, 0.5);

    // Extra gleaming stabilizing gears appear as player upgrades them!
    if (gearsLv >= 1) {
      drawGear(70, h * 0.68, 34, 10, this.gearAngle * 1.2, 0xe8b954, 0.72);
    }
    if (gearsLv >= 2) {
      drawGear(w - 70, h * 0.68, 34, 10, -this.gearAngle * 1.2, 0xe8b954, 0.72);
    }
    if (gearsLv >= 3) {
      drawGear(w * 0.5, 44, 28, 10, this.gearAngle * 1.6, 0x38e0f5, 0.55);
    }
  }

  private animateCharacter(lever: number, staticActive: boolean, stormActive: boolean): void {
    const sp = this.characterSprite;
    const { width, height } = this.vignetteRect;
    const t = this.elapsed;

    // Slight parallax shift based on era lever
    const eraShiftX = (lever - 0.5) * width * 0.14;
    let ox = eraShiftX;
    let oy = height * 0.14;
    let rot = 0;

    switch (this.currentMotion) {
      case 'swim':
        ox += Math.sin(t * 1.3) * width * 0.16;
        oy += Math.sin(t * 3.4) * 10 + height * 0.04;
        rot = Math.cos(t * 3.4) * 0.08;
        break;
      case 'fly':
        ox += Math.sin(t * 1.1) * width * 0.2;
        oy = -height * 0.08 + Math.sin(t * 2.8) * 16;
        rot = Math.cos(t * 1.1) * 0.07;
        break;
      case 'run':
        ox += Math.sin(t * 1.8) * width * 0.18;
        oy += -Math.abs(Math.sin(t * 7.5)) * 12 + height * 0.06;
        rot = Math.sin(t * 7.5) * 0.05;
        break;
      case 'jump':
        ox += Math.sin(t * 1.4) * width * 0.14;
        oy += -Math.abs(Math.sin(t * 3.8)) * 28 + height * 0.08;
        rot = -Math.sin(t * 3.8) * 0.1;
        break;
      case 'write':
        ox += Math.sin(t * 0.9) * width * 0.05;
        oy += Math.sin(t * 4.2) * 4 + height * 0.06;
        rot = Math.sin(t * 5.2) * 0.04;
        break;
      case 'dance':
        ox += Math.sin(t * 2.2) * width * 0.1;
        oy += -Math.abs(Math.sin(t * 5.2)) * 14 + height * 0.06;
        rot = Math.sin(t * 5.2) * 0.1;
        break;
    }

    // Celebratory hop!
    if (this.celebrationTimer > 0) {
      oy -= Math.abs(Math.sin(this.celebrationTimer * 12)) * 26;
      rot += Math.sin(this.celebrationTimer * 16) * 0.12;
    }

    // Temporal static or storm jitter
    if (staticActive || this.staticFlashTimer > 0) {
      ox += (Math.random() - 0.5) * 10;
      oy += (Math.random() - 0.5) * 6;
    } else if (stormActive) {
      ox += Math.sin(t * 14) * 4;
    }

    sp.setPosition(ox, oy);
    sp.setRotation(rot);

    // Subtle era tint on character + background
    if (lever < 0.35) {
      // Yesterday: warm sepia archival tone
      this.vignetteBg.setTint(0xe8c996);
      sp.setTint(0xf2d9af);
    } else if (lever > 0.65) {
      // Tomorrow: cool iridescent cyan-clockwork tint
      this.vignetteBg.setTint(0x9be8ff);
      sp.setTint(0xc7f5ff);
    } else {
      // Right Now: vivid storybook colors
      this.vignetteBg.clearTint();
      sp.clearTint();
    }
  }

  private drawEraFilterAndFX(dt: number, lever: number, staticActive: boolean, stormActive: boolean): void {
    const g = this.eraOverlayGfx;
    const fx = this.fxGfx;
    g.clear();
    fx.clear();

    const w = this.vignetteRect.width;
    const h = this.vignetteRect.height;
    const hw = w / 2;
    const hh = h / 2;

    // 1. Era Color Wash & Stylized Props
    const pastWeight = Math.max(0, (0.5 - lever) * 2);    // 1 at lever=0, 0 at 0.5+
    const futureWeight = Math.max(0, (lever - 0.5) * 2);  // 1 at lever=1, 0 at 0.5-

    if (pastWeight > 0.02) {
      // Warm sepia/parchment wash + archival scan lines + antique frame corner arcs
      g.fillStyle(0x7a4b16, 0.32 * pastWeight);
      g.fillRect(-hw, -hh, w, h);
      g.lineStyle(1, 0xf3d284, 0.22 * pastWeight);
      for (let sy = -hh + 14; sy < hh; sy += 18) {
        g.lineBetween(-hw, sy, hw, sy);
      }
    }

    if (futureWeight > 0.02) {
      // Cool cyan/iridescent clockwork wash + concentric holographic clockwork rings
      g.fillStyle(0x0c4a6e, 0.28 * futureWeight);
      g.fillRect(-hw, -hh, w, h);
      g.lineStyle(1.5, 0x38e0f5, 0.35 * futureWeight);
      const r1 = Math.min(w, h) * 0.38;
      g.strokeCircle(0, 0, r1);
      g.strokeCircle(0, 0, r1 * 0.72);
      // Rotating cyan clockwork ticks
      for (let i = 0; i < 12; i++) {
        const a = this.elapsed * 0.7 + (i * Math.PI) / 6;
        g.lineBetween(
          Math.cos(a) * (r1 * 0.92),
          Math.sin(a) * (r1 * 0.92),
          Math.cos(a) * (r1 * 1.04),
          Math.sin(a) * (r1 * 1.04)
        );
      }
    }

    // 2. Ambient Era Motes (dust in Past, sunlit pollen in Present, cyan sparks in Future)
    const moteColor = pastWeight > 0.35 ? 0xf6d08b : futureWeight > 0.35 ? 0x5ef2ff : 0xfff7c2;
    for (const m of this.motes) {
      m.x = (m.x + m.vx * dt + 1) % 1;
      m.y = (m.y + m.vy * dt + 1) % 1;
      const px = -hw + m.x * w;
      const py = -hh + m.y * h;
      const pulse = 0.65 + 0.35 * Math.sin(this.elapsed * 3 + m.phase);
      fx.fillStyle(moteColor, m.alpha * pulse);
      fx.fillCircle(px, py, m.size);
    }

    // 3. Temporal Storm gusts & arcs
    if (stormActive) {
      fx.lineStyle(2, 0x38e0f5, 0.45);
      for (let i = 0; i < 5; i++) {
        const y0 = -hh + ((i * 53 + this.elapsed * 90) % h);
        fx.lineBetween(-hw, y0, hw, y0 - 18);
      }
      if (Math.sin(this.elapsed * 19) > 0.85) {
        fx.fillStyle(0xe0f2fe, 0.16);
        fx.fillRect(-hw, -hh, w, h);
      }
    }

    // 4. Temporal Static crackling overlay
    if (staticActive || this.staticFlashTimer > 0) {
      const intensity = staticActive ? 0.48 : this.staticFlashTimer;
      fx.fillStyle(0x2e1065, 0.2 * intensity);
      fx.fillRect(-hw, -hh, w, h);
      for (let i = 0; i < 16; i++) {
        const ry = -hh + Math.random() * h;
        const rh = 2 + Math.random() * 6;
        const col = i % 3 === 0 ? 0xf43f5e : i % 3 === 1 ? 0xd946ef : 0xfef08a;
        fx.fillStyle(col, 0.45 * intensity);
        fx.fillRect(-hw, ry, w, rh);
      }
    }

    // 5. Celebratory golden aura ring
    if (this.celebrationTimer > 0) {
      const p = 1 - this.celebrationTimer / 1.2;
      fx.lineStyle(4, 0xfde047, (1 - p) * 0.85);
      fx.strokeCircle(0, 0, 30 + p * Math.max(w, h) * 0.45);
    }
  }
}
