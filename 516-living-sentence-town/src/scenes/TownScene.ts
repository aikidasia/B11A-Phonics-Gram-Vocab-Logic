import Phaser from 'phaser';
import type { NounKey, SceneActorState } from '../types';

interface SpriteMetric {
  key: string;
  contentHeight: number;
  originY: number;
  targetDisplayHeight: number;
}

const NOUN_METRICS: Record<NounKey, SpriteMetric> = {
  baker: { key: 'noun_baker', contentHeight: 280, originY: 0.985, targetDisplayHeight: 148 },
  pup: { key: 'noun_pup', contentHeight: 246, originY: 0.975, targetDisplayHeight: 112 },
  windmill: { key: 'noun_windmill', contentHeight: 320, originY: 0.985, targetDisplayHeight: 185 },
  fountain: { key: 'noun_fountain', contentHeight: 236, originY: 0.98, targetDisplayHeight: 142 },
  frog: { key: 'noun_frog', contentHeight: 247, originY: 0.98, targetDisplayHeight: 108 },
  cart: { key: 'noun_cart', contentHeight: 229, originY: 0.975, targetDisplayHeight: 132 },
};

interface ParticleItem {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  spin: number;
  gravity: number;
}

export class TownScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private gridGraphics!: Phaser.GameObjects.Graphics;
  private frostOverlay!: Phaser.GameObjects.Graphics;
  private harvestOverlay!: Phaser.GameObjects.Graphics;
  private cottages: Phaser.GameObjects.Image[] = [];
  private villagers: Phaser.GameObjects.Image[] = [];

  private actorShadow!: Phaser.GameObjects.Ellipse;
  private actorSprite!: Phaser.GameObjects.Image;
  private actorBadgeBg!: Phaser.GameObjects.Graphics;
  private actorBadgeText!: Phaser.GameObjects.Text;
  private frozenBadge!: Phaser.GameObjects.Text;
  private zzzText!: Phaser.GameObjects.Text;

  private particles: ParticleItem[] = [];
  private particleTimer = 0;

  private stageX = 640;
  private stageY = 300;
  private stageScale = 1;

  private animTime = 0;
  private celebrationTimer = 0;
  private harvestFlashTimer = 0;
  private upgradesUnlocked = 0;

  private actorState: SceneActorState = {
    noun: 'baker',
    adjective: null,
    verb: 'dances',
    adverb: 'gently',
    frozen: false,
    completed: false,
    sentenceText: '',
  };

  private isDemoMode = true;
  private onReadyCallback?: () => void;

  constructor() {
    super({ key: 'TownScene' });
  }

  public setOnReady(cb: () => void): void {
    this.onReadyCallback = cb;
  }

  public preload(): void {
    this.load.image('village_meadow', 'assets/backgrounds/village_meadow.png');
    this.load.image('cottage_basic', 'assets/sprites/cottage_basic.png');
    this.load.image('cottage_upgraded', 'assets/sprites/cottage_upgraded.png');
    this.load.image('villager_cheer', 'assets/sprites/villager_cheer.png');
    this.load.image('noun_baker', 'assets/sprites/noun_baker.png');
    this.load.image('noun_pup', 'assets/sprites/noun_pup.png');
    this.load.image('noun_windmill', 'assets/sprites/noun_windmill.png');
    this.load.image('noun_fountain', 'assets/sprites/noun_fountain.png');
    this.load.image('noun_frog', 'assets/sprites/noun_frog.png');
    this.load.image('noun_cart', 'assets/sprites/noun_cart.png');
  }

  public create(): void {
    this.particles = [];
    this.cottages = [];
    this.villagers = [];
    this.animTime = 0;
    this.celebrationTimer = 0;
    this.harvestFlashTimer = 0;

    this.ensureParticleTextures();

    this.bg = this.add.image(0, 0, 'village_meadow').setOrigin(0.5, 0.5).setDepth(0);
    this.gridGraphics = this.add.graphics().setDepth(5);

    // 4 village cottages around the meadow perimeter
    for (let i = 0; i < 4; i++) {
      const key = i < this.upgradesUnlocked ? 'cottage_upgraded' : 'cottage_basic';
      const c = this.add.image(0, 0, key).setOrigin(0.5, 0.985).setDepth(12 + i);
      this.cottages.push(c);
    }

    // 3 cheering villagers (appear during sentence complete & golden harvest)
    for (let i = 0; i < 3; i++) {
      const v = this.add
        .image(0, 0, 'villager_cheer')
        .setOrigin(0.5, 0.985)
        .setDepth(28)
        .setVisible(false);
      this.villagers.push(v);
    }

    // Central actor shadow + sprite
    this.actorShadow = this.add
      .ellipse(0, 0, 90, 34, 0x2c4a1d, 0.32)
      .setDepth(18)
      .setVisible(false);

    this.actorSprite = this.add
      .image(0, 0, 'noun_baker')
      .setOrigin(0.5, 0.985)
      .setDepth(22)
      .setVisible(false);

    this.zzzText = this.add
      .text(0, 0, 'Zzz', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '24px',
        color: '#e0e7ff',
        stroke: '#312e81',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(26)
      .setVisible(false);

    this.actorBadgeBg = this.add.graphics().setDepth(30);
    this.actorBadgeText = this.add
      .text(0, 0, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#4a2c18',
      })
      .setOrigin(0.5)
      .setDepth(31)
      .setVisible(false);

    this.frostOverlay = this.add.graphics().setDepth(35);
    this.harvestOverlay = this.add.graphics().setDepth(36);

    this.frozenBadge = this.add
      .text(0, 0, '❄️ SCENE FROZEN', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color: '#ffffff',
        stroke: '#0369a1',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(38)
      .setVisible(false);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.layoutScene(this.scale.width, this.scale.height);
    this.applyActorVisuals(true);

    if (this.onReadyCallback) {
      this.onReadyCallback();
    }
  }

  private ensureParticleTextures(): void {
    if (!this.textures.exists('p_circle')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(8, 8, 8);
      g.generateTexture('p_circle', 16, 16);
      g.destroy();
    }
    if (!this.textures.exists('p_star')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillTriangle(10, 0, 13, 7, 7, 7);
      g.fillTriangle(10, 20, 13, 13, 7, 13);
      g.fillTriangle(0, 10, 7, 7, 7, 13);
      g.fillTriangle(20, 10, 13, 7, 13, 13);
      g.fillCircle(10, 10, 4);
      g.generateTexture('p_star', 20, 20);
      g.destroy();
    }
  }

  public setDemoMode(demo: boolean): void {
    this.isDemoMode = demo;
    if (demo) {
      this.actorState = {
        noun: 'baker',
        adjective: null,
        verb: 'dances',
        adverb: 'gently',
        frozen: false,
        completed: false,
        sentenceText: '',
      };
      this.applyActorVisuals(false);
    }
  }

  public setUpgradesUnlocked(count: number): void {
    this.upgradesUnlocked = Math.max(0, Math.min(4, count));
    if (!this.cottages.length) return;
    this.cottages.forEach((cottage, idx) => {
      const targetKey = idx < this.upgradesUnlocked ? 'cottage_upgraded' : 'cottage_basic';
      if (cottage.texture.key !== targetKey) {
        cottage.setTexture(targetKey);
      }
    });
    this.layoutScene(this.scale.width, this.scale.height);
  }

  public updateActorState(nextState: SceneActorState, popActor = false): void {
    this.isDemoMode = false;
    const prevNoun = this.actorState.noun;
    this.actorState = { ...nextState };
    this.applyActorVisuals(popActor || prevNoun !== nextState.noun);
  }

  public triggerSentenceCelebration(): void {
    this.celebrationTimer = 3.2;
    this.spawnBurst(this.stageX, this.stageY - 40 * this.stageScale, 24, [0xfbbf24, 0x34d399, 0x38bdf8, 0xf472b6], 'p_star');
  }

  public triggerGoldenHarvest(upgradeIndex: number): void {
    this.upgradesUnlocked = Math.max(this.upgradesUnlocked, Math.min(4, upgradeIndex + 1));
    this.celebrationTimer = 4.6;
    this.harvestFlashTimer = 2.4;

    const targetIdx = Math.max(0, Math.min(3, upgradeIndex));
    const cottage = this.cottages[targetIdx];
    if (cottage) {
      cottage.setTexture('cottage_upgraded');
      this.layoutScene(this.scale.width, this.scale.height);
      const baseScale = cottage.scaleX;
      this.tweens.add({
        targets: cottage,
        scaleX: baseScale * 1.18,
        scaleY: baseScale * 1.18,
        duration: 240,
        yoyo: true,
        ease: 'Back.easeOut',
      });
      this.spawnBurst(cottage.x, cottage.y - 60 * this.stageScale, 32, [0xfbbf24, 0xfef08a, 0xf59e0b, 0xffffff], 'p_star');
    }

    this.spawnBurst(this.stageX, this.stageY - 60 * this.stageScale, 40, [0xfbbf24, 0xf59e0b, 0xfef08a, 0x34d399], 'p_star');
  }

  private applyActorVisuals(doPop: boolean): void {
    if (!this.actorSprite) return;
    const { noun, adjective, frozen, sentenceText } = this.actorState;

    if (!noun) {
      this.actorSprite.setVisible(false);
      this.actorShadow.setVisible(false);
      this.zzzText.setVisible(false);
      this.updateSentenceBadge('');
      this.redrawFrostOverlay();
      return;
    }

    const metric = NOUN_METRICS[noun];
    if (this.actorSprite.texture.key !== metric.key) {
      this.actorSprite.setTexture(metric.key);
    }
    this.actorSprite.setOrigin(0.5, metric.originY);
    this.actorSprite.setVisible(true);
    this.actorShadow.setVisible(true);

    // Apply adjective tint or frost tint
    this.actorSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    if (frozen) {
      this.actorSprite.setTint(0x93c5fd);
    } else if (adjective === 'golden') {
      this.actorSprite.setTint(0xffe066);
    } else if (adjective === 'crimson') {
      this.actorSprite.setTint(0xff7b89);
    } else if (adjective === 'sleepy') {
      this.actorSprite.setTint(0xc7d2fe);
    } else if (adjective === 'sparkly') {
      this.actorSprite.setTint(0xfef9c3);
    }

    const baseScale = this.computeActorBaseScale(noun, adjective);
    if (doPop && !frozen) {
      this.actorSprite.setScale(baseScale * 0.4);
      this.tweens.killTweensOf(this.actorSprite);
      this.tweens.add({
        targets: this.actorSprite,
        scaleX: baseScale,
        scaleY: baseScale,
        duration: 260,
        ease: 'Back.easeOut',
      });
      this.spawnBurst(this.stageX, this.stageY - 30 * this.stageScale, 12, [0xfde68a, 0x38bdf8, 0x34d399], 'p_circle');
    } else {
      this.actorSprite.setScale(baseScale);
    }

    this.updateSentenceBadge(this.isDemoMode ? '' : sentenceText);
    this.redrawFrostOverlay();
  }

  private computeActorBaseScale(noun: NounKey, adjective: SceneActorState['adjective']): number {
    const metric = NOUN_METRICS[noun];
    let traitMult = 1.0;
    if (adjective === 'giant') traitMult = 1.38;
    if (adjective === 'tiny') traitMult = 0.66;
    return ((metric.targetDisplayHeight * this.stageScale) / metric.contentHeight) * traitMult;
  }

  private updateSentenceBadge(text: string): void {
    this.actorBadgeBg.clear();
    if (!text || this.actorState.frozen) {
      this.actorBadgeText.setVisible(false);
      return;
    }
    this.actorBadgeText.setText(text).setVisible(true);
    const padX = 16;
    const padY = 7;
    const bx = this.stageX;
    const by = Math.max(76, this.stageY - 148 * this.stageScale);
    this.actorBadgeText.setPosition(bx, by);
    const w = this.actorBadgeText.width + padX * 2;
    const h = this.actorBadgeText.height + padY * 2;

    this.actorBadgeBg.fillStyle(0xfff9eb, 0.94);
    this.actorBadgeBg.lineStyle(3, this.actorState.completed ? 0x059669 : 0x7c4a26, 1);
    this.actorBadgeBg.fillRoundedRect(bx - w / 2, by - h / 2, w, h, 14);
    this.actorBadgeBg.strokeRoundedRect(bx - w / 2, by - h / 2, w, h, 14);
  }

  private redrawFrostOverlay(): void {
    this.frostOverlay.clear();
    if (!this.actorState.frozen) {
      this.frozenBadge.setVisible(false);
      return;
    }

    const w = this.scale.width;
    const h = this.scale.height;
    this.frostOverlay.fillStyle(0x7dd3fc, 0.16);
    this.frostOverlay.fillRect(0, 0, w, h);

    // Frost ring around isometric blueprint pad
    this.frostOverlay.lineStyle(5, 0x38bdf8, 0.9);
    this.frostOverlay.strokeEllipse(this.stageX, this.stageY + 6 * this.stageScale, 170 * this.stageScale, 82 * this.stageScale);

    this.frozenBadge
      .setPosition(this.stageX, Math.max(82, this.stageY - 120 * this.stageScale))
      .setVisible(true);
  }

  private layoutScene(width: number, height: number): void {
    if (!this.bg) return;

    // Cover viewport cleanly
    const scaleX = width / this.bg.width;
    const scaleY = height / this.bg.height;
    const bgScale = Math.max(scaleX, scaleY);
    this.bg.setPosition(width * 0.5, height * 0.5).setScale(bgScale);

    // Reserve bottom ~35% for the blueprint dock so the isometric village is always unobstructed
    const isShort = height < 480;
    this.stageX = width * 0.5;
    this.stageY = height * (isShort ? 0.44 : 0.47);
    this.stageScale = Phaser.Math.Clamp(Math.min(width / 1100, height / 680), 0.56, 1.15);

    this.drawIsometricBlueprintGrid();

    // Place 4 cottages around the meadow plaza
    const cottageOffsets = [
      { dx: -275, dy: -88, scale: 0.34 },
      { dx: 278, dy: -82, scale: 0.34 },
      { dx: -330, dy: 42, scale: 0.37 },
      { dx: 332, dy: 44, scale: 0.37 },
    ];
    this.cottages.forEach((c, idx) => {
      const off = cottageOffsets[idx];
      const upgradedBoost = c.texture.key === 'cottage_upgraded' ? 1.07 : 1.0;
      c.setPosition(this.stageX + off.dx * this.stageScale, this.stageY + off.dy * this.stageScale);
      c.setScale(off.scale * this.stageScale * upgradedBoost);
    });

    // Place cheering villagers near the plaza
    const villagerOffsets = [
      { dx: -168, dy: 28 },
      { dx: 170, dy: 24 },
      { dx: -115, dy: 82 },
    ];
    this.villagers.forEach((v, idx) => {
      const off = villagerOffsets[idx];
      v.setPosition(this.stageX + off.dx * this.stageScale, this.stageY + off.dy * this.stageScale);
      v.setScale(0.38 * this.stageScale);
    });

    this.actorShadow.setPosition(this.stageX, this.stageY + 6 * this.stageScale);
    this.actorShadow.setScale(this.stageScale);

    if (this.actorState.noun) {
      this.actorSprite.setPosition(this.stageX, this.stageY + 4 * this.stageScale);
      this.actorSprite.setScale(this.computeActorBaseScale(this.actorState.noun, this.actorState.adjective));
    }

    this.updateSentenceBadge(this.isDemoMode ? '' : this.actorState.sentenceText);
    this.redrawFrostOverlay();
  }

  private drawIsometricBlueprintGrid(): void {
    this.gridGraphics.clear();
    const tileW = 76 * this.stageScale;
    const tileH = 38 * this.stageScale;
    const gridN = 5;
    const half = (gridN - 1) / 2;

    for (let gx = 0; gx < gridN; gx++) {
      for (let gy = 0; gy < gridN; gy++) {
        const ix = gx - half;
        const iy = gy - half;
        const cx = this.stageX + (ix - iy) * (tileW * 0.5);
        const cy = this.stageY + (ix + iy) * (tileH * 0.5);
        const isCenter = gx === 2 && gy === 2;

        const pts = [
          new Phaser.Math.Vector2(cx, cy - tileH * 0.5),
          new Phaser.Math.Vector2(cx + tileW * 0.5, cy),
          new Phaser.Math.Vector2(cx, cy + tileH * 0.5),
          new Phaser.Math.Vector2(cx - tileW * 0.5, cy),
        ];

        if (isCenter) {
          this.gridGraphics.fillStyle(0xfef3c7, 0.72);
          this.gridGraphics.lineStyle(3, 0xd97706, 0.95);
        } else {
          this.gridGraphics.fillStyle(0xe0f2fe, 0.28);
          this.gridGraphics.lineStyle(1.5, 0x0284c7, 0.42);
        }
        this.gridGraphics.fillPoints(pts, true);
        this.gridGraphics.strokePoints(pts, true);
      }
    }
  }

  private spawnBurst(x: number, y: number, count: number, colors: number[], texKey: string): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.25, 0.25);
      const speed = Phaser.Math.FloatBetween(60, 210) * this.stageScale;
      const color = colors[i % colors.length];
      const img = this.add
        .image(x, y, texKey)
        .setTint(color)
        .setScale(Phaser.Math.FloatBetween(0.45, 0.95) * this.stageScale)
        .setDepth(34);
      this.particles.push({
        sprite: img,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60 * this.stageScale,
        life: 0,
        maxLife: Phaser.Math.FloatBetween(0.55, 1.15),
        spin: Phaser.Math.FloatBetween(-5, 5),
        gravity: 260 * this.stageScale,
      });
    }
  }

  public stepSim(dt: number): void {
    const safeDt = Math.min(dt, 0.05);

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += safeDt;
      if (p.life >= p.maxLife) {
        p.sprite.destroy();
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * safeDt;
      p.sprite.x += p.vx * safeDt;
      p.sprite.y += p.vy * safeDt;
      p.sprite.rotation += p.spin * safeDt;
      p.sprite.setAlpha(1 - p.life / p.maxLife);
    }

    // Golden harvest sunlit glow
    if (this.harvestFlashTimer > 0) {
      this.harvestFlashTimer = Math.max(0, this.harvestFlashTimer - safeDt);
      this.harvestOverlay.clear();
      const alpha = Math.sin((this.harvestFlashTimer / 2.4) * Math.PI) * 0.22;
      if (alpha > 0.01) {
        this.harvestOverlay.fillStyle(0xfde047, alpha);
        this.harvestOverlay.fillRect(0, 0, this.scale.width, this.scale.height);
      }
    } else {
      this.harvestOverlay.clear();
    }

    // Cheering villagers animation during celebration
    if (this.celebrationTimer > 0) {
      this.celebrationTimer = Math.max(0, this.celebrationTimer - safeDt);
      const villagerOffsets = [
        { dx: -168, dy: 28 },
        { dx: 170, dy: 24 },
        { dx: -115, dy: 82 },
      ];
      this.villagers.forEach((v, idx) => {
        v.setVisible(this.celebrationTimer > 0);
        const hop = Math.abs(Math.sin(this.celebrationTimer * 9 + idx * 1.4)) * 22 * this.stageScale;
        const off = villagerOffsets[idx];
        v.setPosition(
          this.stageX + off.dx * this.stageScale,
          this.stageY + off.dy * this.stageScale - hop
        );
        v.setRotation(Math.sin(this.celebrationTimer * 10 + idx) * 0.12);
      });
    } else if (this.villagers.length && this.villagers[0].visible) {
      this.villagers.forEach((v) => v.setVisible(false));
    }

    // Frozen state: pause actor motion & emit gentle snowflakes
    if (this.actorState.frozen) {
      this.particleTimer += safeDt;
      if (this.particleTimer > 0.16) {
        this.particleTimer = 0;
        const sx = this.stageX + Phaser.Math.FloatBetween(-120, 120) * this.stageScale;
        const sy = this.stageY - 120 * this.stageScale;
        const img = this.add.image(sx, sy, 'p_star').setTint(0xe0f2fe).setScale(0.42 * this.stageScale).setDepth(34);
        this.particles.push({
          sprite: img,
          vx: Phaser.Math.FloatBetween(-18, 18),
          vy: 42 * this.stageScale,
          life: 0,
          maxLife: 1.4,
          spin: 2.5,
          gravity: 0,
        });
      }
      return;
    }

    if (!this.actorState.noun || !this.actorSprite.visible) return;

    // Determine adverb speed & energy multipliers
    let speedMult = 1.0;
    let ampMult = 1.0;
    switch (this.actorState.adverb) {
      case 'quickly':
        speedMult = 2.05;
        ampMult = 1.1;
        break;
      case 'slowly':
        speedMult = 0.45;
        ampMult = 0.85;
        break;
      case 'wildly':
        speedMult = 1.75;
        ampMult = 1.45;
        break;
      case 'gently':
        speedMult = 0.65;
        ampMult = 0.72;
        break;
      case 'happily':
        speedMult = 1.25;
        ampMult = 1.2;
        break;
    }

    this.animTime += safeDt * speedMult;
    const t = this.animTime;
    const baseScale = this.computeActorBaseScale(this.actorState.noun, this.actorState.adjective);

    let offsetX = 0;
    let offsetY = 0;
    let rot = 0;
    let sx = baseScale;
    let sy = baseScale;

    // Verb choreography
    switch (this.actorState.verb) {
      case 'dances': {
        offsetX = Math.sin(t * 4.2) * 18 * ampMult * this.stageScale;
        offsetY = -Math.abs(Math.sin(t * 4.2)) * 22 * ampMult * this.stageScale;
        rot = Math.sin(t * 4.2) * 0.16 * ampMult;
        sx = baseScale * (1 + Math.sin(t * 8.4) * 0.06);
        sy = baseScale * (1 - Math.sin(t * 8.4) * 0.06);
        break;
      }
      case 'spins': {
        const spinWave = Math.cos(t * 5.2);
        sx = baseScale * (Math.abs(spinWave) < 0.15 ? 0.15 * Math.sign(spinWave || 1) : spinWave);
        offsetY = -Math.abs(Math.sin(t * 2.6)) * 14 * ampMult * this.stageScale;
        rot = Math.sin(t * 5.2) * 0.12 * ampMult;
        break;
      }
      case 'bounces': {
        const bounce = Math.abs(Math.sin(t * 4.8));
        offsetY = -bounce * 52 * ampMult * this.stageScale;
        const squash = bounce < 0.18 ? 0.16 : -0.07;
        sx = baseScale * (1 + squash);
        sy = baseScale * (1 - squash);
        break;
      }
      case 'marches': {
        const cycle = Math.sin(t * 2.4);
        offsetX = cycle * 74 * ampMult * this.stageScale;
        offsetY = -Math.abs(Math.sin(t * 7.2)) * 12 * this.stageScale;
        rot = Math.sin(t * 7.2) * 0.09;
        sx = baseScale * (Math.cos(t * 2.4) >= 0 ? 1 : -1);
        break;
      }
      case 'splashes': {
        offsetY = -Math.abs(Math.sin(t * 6.5)) * 14 * ampMult * this.stageScale;
        rot = Math.sin(t * 11) * 0.1 * ampMult;
        sx = baseScale * (1 + Math.sin(t * 11) * 0.08);
        sy = baseScale * (1 - Math.sin(t * 11) * 0.08);
        break;
      }
      case 'naps': {
        const breath = Math.sin(t * 2.2);
        sx = baseScale * (1 + breath * 0.06);
        sy = baseScale * (1 - breath * 0.05);
        rot = -0.14 + breath * 0.04;
        break;
      }
      default: {
        // Idle gentle breathing when only Noun (and optional Adjective) is placed
        const breath = Math.sin(t * 2.8);
        sx = baseScale * (1 + breath * 0.025);
        sy = baseScale * (1 - breath * 0.025);
        break;
      }
    }

    this.actorSprite.setPosition(this.stageX + offsetX, this.stageY + 4 * this.stageScale + offsetY);
    this.actorSprite.setScale(sx, sy);
    this.actorSprite.setRotation(rot);

    const shadowShrink = Phaser.Math.Clamp(1 + offsetY / (140 * this.stageScale), 0.55, 1.05);
    this.actorShadow.setPosition(this.stageX + offsetX, this.stageY + 8 * this.stageScale);
    this.actorShadow.setScale(this.stageScale * shadowShrink * (this.actorState.adjective === 'giant' ? 1.3 : this.actorState.adjective === 'tiny' ? 0.7 : 1));

    // Sleepy or Naps floating Zzz
    const showZzz = this.actorState.verb === 'naps' || this.actorState.adjective === 'sleepy';
    this.zzzText.setVisible(showZzz);
    if (showZzz) {
      this.zzzText.setPosition(
        this.stageX + offsetX + 44 * this.stageScale,
        this.stageY - 82 * this.stageScale - ((t * 18) % 26)
      );
      this.zzzText.setAlpha(0.5 + 0.5 * Math.sin(t * 3));
    }

    // Ambient trait / verb / adverb particles
    this.particleTimer += safeDt;
    const emitRate = this.actorState.adverb === 'quickly' || this.actorState.adverb === 'wildly' ? 0.14 : 0.26;
    if (this.particleTimer >= emitRate) {
      this.particleTimer = 0;
      if (this.actorState.verb === 'splashes') {
        this.spawnBurst(this.stageX + offsetX, this.stageY - 38 * this.stageScale, 4, [0x38bdf8, 0xbae6fd, 0x0ea5e9], 'p_circle');
      } else if (this.actorState.adjective === 'sparkly' || this.actorState.adjective === 'golden' || this.actorState.adverb === 'happily') {
        const px = this.stageX + offsetX + Phaser.Math.FloatBetween(-46, 46) * this.stageScale;
        const py = this.stageY - Phaser.Math.FloatBetween(24, 110) * this.stageScale;
        const color = this.actorState.adjective === 'golden' ? 0xfbbf24 : this.actorState.adverb === 'happily' ? 0xf472b6 : 0xfef08a;
        const img = this.add.image(px, py, 'p_star').setTint(color).setScale(0.52 * this.stageScale).setDepth(34);
        this.particles.push({
          sprite: img,
          vx: Phaser.Math.FloatBetween(-16, 16),
          vy: -38 * this.stageScale,
          life: 0,
          maxLife: 0.85,
          spin: 3.5,
          gravity: 0,
        });
      }
    }
  }

  public update(_time: number, delta: number): void {
    this.stepSim(delta / 1000);
  }
}
