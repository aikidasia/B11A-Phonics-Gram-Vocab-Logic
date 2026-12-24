import Phaser from 'phaser';
import type { GameController } from './GameController';
import type { FailureDetail, GameSnapshot } from '../types';

interface SlotLayout {
  x: number;
  baseY: number;
  topY: number;
  width: number;
  height: number;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: number;
  gravity: number;
}

export class TempleScene extends Phaser.Scene {
  private controller!: GameController;
  private onReadyCallback?: () => void;

  private bgTile!: Phaser.GameObjects.TileSprite;
  private blueprintGfx!: Phaser.GameObjects.Graphics;
  private stressGfx!: Phaser.GameObjects.Graphics;
  private particleGfx!: Phaser.GameObjects.Graphics;
  private goldFlashRect!: Phaser.GameObjects.Rectangle;

  private foundationSprite!: Phaser.GameObjects.Image;
  private roofContainer!: Phaser.GameObjects.Container;
  private roofSprite!: Phaser.GameObjects.Image;
  private roofLabelBg!: Phaser.GameObjects.Graphics;
  private roofLabelText!: Phaser.GameObjects.Text;
  private sealSprite!: Phaser.GameObjects.Image;

  private pillarSprites: Array<Phaser.GameObjects.Sprite | null> = [];
  private pillarTags: Array<Phaser.GameObjects.Container | null> = [];
  private slotHitZones: Phaser.GameObjects.Zone[] = [];

  private slotLayouts: SlotLayout[] = [];
  private stageRect = { x: 0, y: 0, w: 800, h: 600, cx: 400, cy: 300 };
  private roofBasePos = { x: 400, y: 200, w: 420, h: 110 };

  private animTime = 0;
  private goldFlashAlpha = 0;
  private roofTiltTarget = 0;
  private roofTiltCurrent = 0;
  private roofScaleXTarget = 1;
  private roofScaleXCurrent = 1;
  private roofDropOffset = 0;
  private hoverDragType: 'none' | 'roof' | 'pillar' = 'none';
  private hoverSlotIndex = -1;
  private dustParticles: DustParticle[] = [];

  private boundStateChange?: (snap: GameSnapshot) => void;
  private boundTestStarted?: () => void;
  private boundTestFailed?: (detail: FailureDetail) => void;
  private boundTestPassed?: () => void;

  constructor() {
    super({ key: 'TempleScene' });
  }

  public bindController(controller: GameController, onReady?: () => void): void {
    this.controller = controller;
    this.onReadyCallback = onReady;
  }

  public preload(): void {
    this.load.image('blueprint_bg', 'assets/backgrounds/blueprint_bg.png');
    this.load.image('temple_roof', 'assets/sprites/temple_roof.png');
    this.load.image('temple_foundation', 'assets/sprites/temple_foundation.png');
    this.load.image('gold_seal', 'assets/sprites/gold_seal.png');
    this.load.spritesheet('temple_pillar', 'assets/sprites/temple_pillar_states_2x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    this.animTime = 0;
    this.goldFlashAlpha = 0;
    this.roofTiltTarget = 0;
    this.roofTiltCurrent = 0;
    this.roofScaleXTarget = 1;
    this.roofScaleXCurrent = 1;
    this.roofDropOffset = 0;
    this.dustParticles = [];
    this.pillarSprites = [];
    this.pillarTags = [];
    this.slotHitZones = [];

    const { width, height } = this.scale;

    // Seamless Prussian-navy architectural blueprint TileSprite
    this.bgTile = this.add.tileSprite(0, 0, width, height, 'blueprint_bg').setOrigin(0, 0);
    this.bgTile.setTileScale(0.65, 0.65);

    this.blueprintGfx = this.add.graphics();
    this.foundationSprite = this.add.image(0, 0, 'temple_foundation').setOrigin(0.5, 0.0);

    // Roof container (holds pediment sprite + crisp blueprint text banner)
    this.roofContainer = this.add.container(0, 0);
    this.roofSprite = this.add.image(0, 0, 'temple_roof').setOrigin(0.5, 1.0);
    this.roofLabelBg = this.add.graphics();
    this.roofLabelText = this.add
      .text(0, -40, '', {
        fontFamily: 'VarelaBody, sans-serif',
        fontSize: '14px',
        color: '#ffffff',
        align: 'center',
        wordWrap: { width: 320, useAdvancedWrap: true },
        stroke: '#07172d',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);
    this.roofContainer.add([this.roofSprite, this.roofLabelBg, this.roofLabelText]);

    // Stress lines & particles layered above architecture
    this.stressGfx = this.add.graphics();
    this.particleGfx = this.add.graphics();

    // Gold approval seal stamp
    this.sealSprite = this.add.image(0, 0, 'gold_seal').setOrigin(0.5, 0.5).setAlpha(0).setScale(1.8);

    // Full-screen gold celebration flash overlay
    this.goldFlashRect = this.add
      .rectangle(0, 0, width, height, 0xfbbf24, 0)
      .setOrigin(0, 0)
      .setDepth(50);

    // Subscribe to controller events
    this.boundStateChange = () => this.syncFromController();
    this.boundTestStarted = () => this.onTestStarted();
    this.boundTestFailed = (detail) => this.onTestFailed(detail);
    this.boundTestPassed = () => this.onTestPassed();

    this.controller.on('stateChanged', this.boundStateChange);
    this.controller.on('testStarted', this.boundTestStarted);
    this.controller.on('testFailed', this.boundTestFailed);
    this.controller.on('testPassed', this.boundTestPassed);

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', this.handleShutdown, this);

    this.computeLayout(width, height);
    this.syncFromController();

    this.onReadyCallback?.();
  }

  private handleShutdown(): void {
    this.scale.off('resize', this.handleResize, this);
    if (this.boundStateChange) this.controller.off('stateChanged', this.boundStateChange);
    if (this.boundTestStarted) this.controller.off('testStarted', this.boundTestStarted);
    if (this.boundTestFailed) this.controller.off('testFailed', this.boundTestFailed);
    if (this.boundTestPassed) this.controller.off('testPassed', this.boundTestPassed);
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.computeLayout(gameSize.width, gameSize.height);
    this.syncFromController();
  }

  private computeLayout(viewW: number, viewH: number): void {
    this.bgTile.setSize(viewW, viewH);
    this.goldFlashRect.setSize(viewW, viewH);

    const snap = this.controller.getSnapshot();
    const isTitleOrVictory = snap.screen !== 'playing';

    // Reserve left space for the dossier panel during gameplay, plus top/bottom clearance for banners & action bar
    const isCompact = viewW <= 900 || viewH <= 500;
    const leftMargin = isTitleOrVictory
      ? 24
      : Math.min(468, Math.max(isCompact ? 286 : 322, viewW * (isCompact ? 0.42 : 0.385)));
    const topMargin = isTitleOrVictory ? 24 : isCompact ? 58 : 138;
    const bottomMargin = isTitleOrVictory ? 24 : isCompact ? 62 : 90;

    const stageX = leftMargin;
    const stageY = topMargin;
    const stageW = Math.max(240, viewW - leftMargin - 16);
    const stageH = Math.max(180, viewH - topMargin - bottomMargin);

    this.stageRect = {
      x: stageX,
      y: stageY,
      w: stageW,
      h: stageH,
      cx: stageX + stageW * 0.5,
      cy: stageY + stageH * 0.5,
    };

    const level = this.controller.getCurrentLevel();
    const numSlots = isTitleOrVictory ? 4 : level.requiredPillars;

    // Fit classical temple cleanly inside stageRect with breathing room
    const templeWidth = Math.min(stageW * 0.84, stageH * 1.18, 560);
    const foundationScale = templeWidth / 504;
    const foundationVisH = 97 * foundationScale;

    const pillarH = Math.min(stageH * 0.4, templeWidth * 0.38, 200);
    const roofScale = (templeWidth * 1.02) / 504;
    const roofVisH = 185 * roofScale;

    const totalTempleH = roofVisH + pillarH + foundationVisH;
    const templeTopY = this.stageRect.cy - totalTempleH * 0.5;

    const roofBottomY = templeTopY + roofVisH;
    const foundationTopY = roofBottomY + pillarH;

    // Foundation sprite has top step at y0 = 26 inside 128px texture
    this.foundationSprite.setScale(foundationScale);
    this.foundationSprite.setPosition(this.stageRect.cx, foundationTopY - 26 * foundationScale);

    // Roof base position (bottom-center of pediment rests at roofBottomY)
    this.roofBasePos = {
      x: this.stageRect.cx,
      y: roofBottomY,
      w: templeWidth * 1.04,
      h: roofVisH,
    };
    this.roofSprite.setScale(roofScale);

    // Update roof label wrap width
    const labelW = Math.max(180, templeWidth * 0.78);
    this.roofLabelText.setWordWrapWidth(labelW, true);
    this.roofLabelText.setFontSize(isCompact ? '11.5px' : '13.5px');
    this.roofLabelText.setPosition(0, -34 * roofScale - 6);

    // Compute evenly spaced pillar slots across 82% of foundation top step
    const spanW = templeWidth * 0.78;
    const slotSpacing = numSlots > 1 ? spanW / (numSlots - 1) : 0;
    const startX = this.stageRect.cx - spanW * 0.5;
    const slotW = Math.min(slotSpacing * 0.72, 118);

    this.slotLayouts = [];
    for (let i = 0; i < numSlots; i++) {
      this.slotLayouts.push({
        x: startX + i * slotSpacing,
        baseY: foundationTopY,
        topY: roofBottomY,
        width: slotW,
        height: pillarH,
      });
    }

    // Seal position (upper-right corner of temple pediment)
    this.sealSprite.setPosition(
      this.stageRect.cx + templeWidth * 0.37,
      templeTopY + roofVisH * 0.36
    );
  }

  public setDragHighlight(type: 'none' | 'roof' | 'pillar', clientX = 0, clientY = 0): void {
    this.hoverDragType = type;
    if (type === 'pillar') {
      const pt = this.clientToCanvas(clientX, clientY);
      this.hoverSlotIndex = this.findNearestSlot(pt.x, pt.y, 130);
    } else {
      this.hoverSlotIndex = -1;
    }
  }

  public hitTestDrop(
    type: 'roof' | 'pillar',
    clientX: number,
    clientY: number
  ): { hit: boolean; slotIndex?: number } {
    const pt = this.clientToCanvas(clientX, clientY);
    // Anywhere inside the right blueprint stage counts as a valid drop!
    if (
      pt.x < this.stageRect.x - 20 ||
      pt.x > this.stageRect.x + this.stageRect.w + 20 ||
      pt.y < this.stageRect.y - 20 ||
      pt.y > this.stageRect.y + this.stageRect.h + 20
    ) {
      return { hit: false };
    }
    if (type === 'roof') {
      return { hit: true };
    }
    const nearest = this.findNearestSlot(pt.x, pt.y, 260);
    return { hit: true, slotIndex: nearest >= 0 ? nearest : undefined };
  }

  private clientToCanvas(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.game.canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * this.scale.width,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * this.scale.height,
    };
  }

  private findNearestSlot(x: number, y: number, maxDist: number): number {
    let bestIdx = -1;
    let bestD = maxDist;
    for (let i = 0; i < this.slotLayouts.length; i++) {
      const s = this.slotLayouts[i];
      const cy = (s.baseY + s.topY) * 0.5;
      const d = Math.hypot(x - s.x, (y - cy) * 0.7);
      if (d < bestD) {
        bestD = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  private clearPillarObjects(): void {
    for (const sp of this.pillarSprites) sp?.destroy();
    for (const tag of this.pillarTags) tag?.destroy();
    for (const z of this.slotHitZones) z.destroy();
    this.pillarSprites = [];
    this.pillarTags = [];
    this.slotHitZones = [];
  }

  private syncFromController(): void {
    const snap = this.controller.getSnapshot();
    this.computeLayout(this.scale.width, this.scale.height);
    this.clearPillarObjects();

    const isShowcase = snap.screen !== 'playing';
    const level = this.controller.getCurrentLevel();
    const selectedRoof = this.controller.getSelectedRoof();
    const failure = this.controller.getLastFailure();

    // Reset tilt & scale when idle/showcase
    if (snap.testPhase === 'idle' || isShowcase) {
      this.roofTiltTarget = 0;
      this.roofScaleXTarget = 1;
      this.roofDropOffset = 0;
      this.sealSprite.setAlpha(0);
    }

    // Roof visibility & tint
    if (isShowcase || selectedRoof) {
      this.roofContainer.setVisible(true);
      this.roofSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);

      if (snap.testPhase === 'passed') {
        this.roofSprite.setTint(0xfde68a);
      } else if (snap.testPhase === 'failed' && failure?.roofIssue) {
        this.roofSprite.setTint(0xfca5a5);
      }

      if (isShowcase) {
        this.roofLabelBg.clear();
        this.roofLabelText.setVisible(false);
      } else if (selectedRoof) {
        this.roofLabelText.setVisible(true);
        this.roofLabelText.setText(selectedRoof.text);
        const bounds = this.roofLabelText.getBounds();
        const padX = 12;
        const padY = 5;
        const boxW = Math.min(this.roofBasePos.w * 0.88, bounds.width + padX * 2);
        const boxH = bounds.height + padY * 2;
        const labelY = this.roofLabelText.y;
        this.roofLabelBg.clear();
        this.roofLabelBg.fillStyle(
          snap.testPhase === 'passed'
            ? 0x784906
            : snap.testPhase === 'failed' && failure?.roofIssue
              ? 0x7f1d1d
              : 0x091d3a,
          0.92
        );
        this.roofLabelBg.lineStyle(
          1.5,
          snap.testPhase === 'passed'
            ? 0xfbbf24
            : snap.testPhase === 'failed' && failure?.roofIssue
              ? 0xf87171
              : 0x67e8f9,
          0.95
        );
        this.roofLabelBg.fillRoundedRect(-boxW * 0.5, labelY - boxH * 0.5, boxW, boxH, 6);
        this.roofLabelBg.strokeRoundedRect(-boxW * 0.5, labelY - boxH * 0.5, boxW, boxH, 6);
      }
    } else {
      this.roofContainer.setVisible(false);
    }

    // Foundation tint
    this.foundationSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    if (snap.testPhase === 'passed') {
      this.foundationSprite.setTint(0xfde68a);
    }

    // Build pillars & clickable remove zones
    const badSlots = new Set<number>(failure?.pillarIssues.map((p) => p.slotIndex) ?? []);

    for (let i = 0; i < this.slotLayouts.length; i++) {
      const slot = this.slotLayouts[i];
      const pillar = isShowcase ? null : this.controller.getPlacedPillar(i);

      if (isShowcase || pillar) {
        const isCracked = !isShowcase && snap.testPhase === 'failed' && badSlots.has(i);
        // Column body in 512x512 frame has height 319px (bottom at y=508)
        const pillarScale = slot.height / 319;
        const sprite = this.add
          .sprite(slot.x, slot.baseY + 4 * pillarScale, 'temple_pillar', isCracked ? 1 : 0)
          .setOrigin(0.5, 1.0)
          .setScale(pillarScale);

        if (snap.testPhase === 'passed') {
          sprite.setTint(0xfde68a);
        } else if (isCracked) {
          sprite.setTint(0xfca5a5);
        }

        this.pillarSprites.push(sprite);

        // Short architectural callout tag over pillar shaft
        if (!isShowcase && pillar) {
          const tagY = (slot.baseY + slot.topY) * 0.52;
          const container = this.add.container(slot.x, tagY);
          const tagText = this.add
            .text(0, 0, pillar.shortLabel, {
              fontFamily: 'VarelaBody, sans-serif',
              fontSize: this.scale.width <= 900 ? '10.5px' : '12px',
              color: isCracked ? '#fecaca' : snap.testPhase === 'passed' ? '#fef3c7' : '#eef7ff',
              align: 'center',
              wordWrap: { width: Math.max(76, slot.width * 0.98) },
            })
            .setOrigin(0.5, 0.5);

          const tb = tagText.getBounds();
          const bg = this.add.graphics();
          const bw = Math.max(66, tb.width + 14);
          const bh = tb.height + 10;
          bg.fillStyle(
            isCracked ? 0x7f1d1d : snap.testPhase === 'passed' ? 0x784906 : 0x091d3a,
            0.92
          );
          bg.lineStyle(
            1.5,
            isCracked ? 0xf87171 : snap.testPhase === 'passed' ? 0xfbbf24 : 0x5eead4,
            0.95
          );
          bg.fillRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 6);
          bg.strokeRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 6);
          container.add([bg, tagText]);
          this.pillarTags.push(container);
        } else {
          this.pillarTags.push(null);
        }
      } else {
        this.pillarSprites.push(null);
        this.pillarTags.push(null);
      }

      // Clickable zone on pillar slot to remove a placed pillar
      if (!isShowcase) {
        const zone = this.add
          .zone(slot.x, (slot.baseY + slot.topY) * 0.5, Math.max(64, slot.width), slot.height)
          .setInteractive({ useHandCursor: true });
        zone.on('pointerdown', () => {
          this.controller.removePillar(i);
        });
        this.slotHitZones.push(zone);
      }
    }

    // Ensure proper Z-order
    this.blueprintGfx.setDepth(5);
    this.foundationSprite.setDepth(10);
    for (const sp of this.pillarSprites) sp?.setDepth(12);
    this.roofContainer.setDepth(15);
    this.stressGfx.setDepth(20);
    for (const tag of this.pillarTags) tag?.setDepth(24);
    this.particleGfx.setDepth(28);
    this.sealSprite.setDepth(32);
    this.goldFlashRect.setDepth(40);

    // Showcase subtle animation on title
    if (isShowcase && level) {
      this.roofTiltTarget = 0;
      this.roofScaleXTarget = 1;
    }
  }

  private onTestStarted(): void {
    this.roofTiltTarget = 0;
    this.roofScaleXTarget = 1;
    this.roofDropOffset = 6;
    this.syncFromController();
  }

  private onTestFailed(detail: FailureDetail): void {
    // Tilt sideways depending on where the imbalance is
    let tiltDir = 1;
    if (detail.roofIssue?.kind === 'broad') {
      this.roofScaleXTarget = 1.18;
      tiltDir = -1;
    } else if (detail.roofIssue?.kind === 'narrow') {
      this.roofScaleXTarget = 0.68;
      tiltDir = 1;
    } else if (detail.pillarIssues.length > 0) {
      const firstBad = detail.pillarIssues[0].slotIndex;
      tiltDir = firstBad < this.slotLayouts.length / 2 ? -1 : 1;
    }

    this.roofTiltTarget = Phaser.Math.DegToRad(10.5 * tiltDir);
    this.roofDropOffset = 10;

    // Gentle camera shake
    this.cameras.main.shake(260, 0.006);

    // Spawn crumbling chalk/blueprint dust on weak trivia pillars!
    for (const issue of detail.pillarIssues) {
      const slot = this.slotLayouts[issue.slotIndex];
      if (slot) {
        this.spawnDustBurst(slot.x, (slot.baseY + slot.topY) * 0.5, 28, 0xfca5a5, 0xe2f3ff);
      }
    }
    if (detail.roofIssue) {
      this.spawnDustBurst(this.roofBasePos.x, this.roofBasePos.y - 24, 18, 0xf87171, 0xfef2f2);
    }
  }

  private onTestPassed(): void {
    this.roofTiltTarget = 0;
    this.roofScaleXTarget = 1;
    this.roofDropOffset = 0;
    this.goldFlashAlpha = 0.55;

    // Animate Gold Architect's Seal stamping onto blueprint
    this.sealSprite.setAlpha(1).setScale(1.65).setAngle(-18);
    const sealTargetScale = this.scale.width <= 900 ? 0.34 : 0.44;
    this.tweens.add({
      targets: this.sealSprite,
      scale: sealTargetScale,
      angle: -8,
      duration: 420,
      ease: 'Back.easeOut',
    });

    // Golden celebratory sparks across the temple
    this.spawnDustBurst(this.roofBasePos.x, this.roofBasePos.y - 45, 36, 0xfbbf24, 0xfef3c7, -60);
    for (const slot of this.slotLayouts) {
      this.spawnDustBurst(slot.x, slot.topY + 12, 12, 0xfde68a, 0x67e8f9, -40);
    }
  }

  private spawnDustBurst(
    cx: number,
    cy: number,
    count: number,
    colorA: number,
    colorB: number,
    upBias = 0
  ): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 35 + Math.random() * 140;
      const maxLife = 0.55 + Math.random() * 0.55;
      this.dustParticles.push({
        x: cx + (Math.random() - 0.5) * 48,
        y: cy + (Math.random() - 0.5) * 56,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed + upBias,
        size: 2.5 + Math.random() * 4.5,
        alpha: 1,
        life: maxLife,
        maxLife,
        color: i % 2 === 0 ? colorA : colorB,
        gravity: upBias < 0 ? 110 : 280,
      });
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.controller.step(dt);
    this.animTime += dt;

    // Smooth roof tilt & scale animation
    const lerp = Math.min(1, dt * 8.5);
    this.roofTiltCurrent = Phaser.Math.Linear(this.roofTiltCurrent, this.roofTiltTarget, lerp);
    this.roofScaleXCurrent = Phaser.Math.Linear(
      this.roofScaleXCurrent,
      this.roofScaleXTarget,
      lerp
    );

    const snap = this.controller.getSnapshot();
    const testingJitter =
      snap.testPhase === 'testing' ? Math.sin(this.animTime * 48) * 1.8 : 0;

    this.roofContainer.setPosition(
      this.roofBasePos.x + testingJitter,
      this.roofBasePos.y + this.roofDropOffset * (snap.testPhase === 'testing' ? 0.5 : 1)
    );
    this.roofContainer.setRotation(this.roofTiltCurrent);
    this.roofSprite.setScale(
      (this.roofBasePos.w / 504) * this.roofScaleXCurrent,
      this.roofBasePos.w / 504
    );

    // Gold flash fade
    if (this.goldFlashAlpha > 0) {
      this.goldFlashAlpha = Math.max(0, this.goldFlashAlpha - dt * 0.95);
      this.goldFlashRect.setAlpha(this.goldFlashAlpha);
    }

    this.drawBlueprintGuides(snap);
    this.drawStressLines(snap);
    this.updateAndDrawParticles(dt);
  }

  private drawBlueprintGuides(snap: GameSnapshot): void {
    const g = this.blueprintGfx;
    g.clear();

    const { x, y, w, h } = this.stageRect;

    // Crisp architectural drafting frame & corner registration marks
    g.lineStyle(1, 0x7dd3fc, 0.24);
    g.strokeRect(x + 6, y + 6, w - 12, h - 12);

    // Drafting ruler tick marks along top & bottom edge
    g.lineStyle(1, 0x7dd3fc, 0.3);
    const step = 28;
    for (let tx = x + 20; tx < x + w - 20; tx += step) {
      const tall = ((tx - x) % (step * 4)) < step ? 8 : 4;
      g.lineBetween(tx, y + 6, tx, y + 6 + tall);
      g.lineBetween(tx, y + h - 6, tx, y + h - 6 - tall);
    }

    if (snap.screen !== 'playing') return;

    // Empty roof blueprint slot outline when no roof is placed (or while dragging roof)
    const roofHover = this.hoverDragType === 'roof';
    if (!snap.selectedRoofId || roofHover) {
      const rw = this.roofBasePos.w * 0.94;
      const rh = this.roofBasePos.h * 0.72;
      const rx = this.roofBasePos.x;
      const ry = this.roofBasePos.y;
      const pulse = 0.55 + 0.35 * Math.sin(this.animTime * 4);
      g.lineStyle(roofHover ? 3 : 2, roofHover ? 0x67e8f9 : 0x7dd3fc, roofHover ? 0.95 : pulse);
      g.fillStyle(0x0c2d52, roofHover ? 0.42 : 0.22);
      g.beginPath();
      g.moveTo(rx - rw * 0.5, ry);
      g.lineTo(rx, ry - rh);
      g.lineTo(rx + rw * 0.5, ry);
      g.closePath();
      g.fillPath();
      g.strokePath();
    }

    // Pillar foundation slot outlines
    for (let i = 0; i < this.slotLayouts.length; i++) {
      const slot = this.slotLayouts[i];
      const occupied = snap.placedPillarIds[i] !== null;
      const isHovered = this.hoverDragType === 'pillar' && this.hoverSlotIndex === i;

      if (!occupied || isHovered) {
        const sw = Math.min(slot.width * 0.58, 62);
        const pulse = 0.45 + 0.3 * Math.sin(this.animTime * 3.5 + i);
        g.lineStyle(isHovered ? 3 : 1.8, isHovered ? 0x5eead4 : 0x7dd3fc, isHovered ? 0.95 : pulse);
        g.fillStyle(0x0b2a4d, isHovered ? 0.45 : 0.18);
        g.fillRoundedRect(slot.x - sw * 0.5, slot.topY + 4, sw, slot.height - 8, 5);
        g.strokeRoundedRect(slot.x - sw * 0.5, slot.topY + 4, sw, slot.height - 8, 5);

        // Center axis crosshair line
        g.lineStyle(1, 0x7dd3fc, 0.3);
        g.lineBetween(slot.x, slot.topY + 12, slot.x, slot.baseY - 12);
      }
    }
  }

  private drawStressLines(snap: GameSnapshot): void {
    const g = this.stressGfx;
    g.clear();

    const isShowcase = snap.screen !== 'playing';
    const hasRoof = isShowcase || snap.selectedRoofId !== null;
    if (!hasRoof && snap.testPhase === 'idle') return;

    const failure = this.controller.getLastFailure();
    const badSlots = new Set<number>(failure?.pillarIssues.map((p) => p.slotIndex) ?? []);

    // Pick stress line color by state
    let lineColor = 0x38bdf8; // Blueprint cyan
    let glowColor = 0x67e8f9;
    let baseAlpha = 0.55;
    let flowSpeed = 1.4;

    if (snap.testPhase === 'testing') {
      lineColor = 0x38bdf8;
      glowColor = 0xa5f3fc;
      baseAlpha = 0.92;
      flowSpeed = 4.6;
    } else if (snap.testPhase === 'failed') {
      lineColor = 0xef4444;
      glowColor = 0xfca5a5;
      baseAlpha = 0.92;
      flowSpeed = 3.2;
    } else if (snap.testPhase === 'passed') {
      lineColor = 0xfbbf24;
      glowColor = 0xfef08a;
      baseAlpha = 0.95;
      flowSpeed = 2.8;
    } else if (isShowcase) {
      lineColor = 0x38bdf8;
      glowColor = 0xfde68a;
      baseAlpha = 0.55;
      flowSpeed = 1.5;
    }

    const apexX = this.roofBasePos.x;
    const apexY = this.roofBasePos.y - this.roofBasePos.h * 0.72;
    const beamY = this.roofBasePos.y - 6;

    // Downward load force arrows above roof apex during load test
    if (snap.testPhase === 'testing' || snap.testPhase === 'failed') {
      const arrowY = apexY - 28 + Math.sin(this.animTime * 10) * 4;
      for (const offsetX of [-56, 0, 56]) {
        const ax = apexX + offsetX;
        g.lineStyle(3, glowColor, 0.9);
        g.lineBetween(ax, arrowY - 18, ax, arrowY + 4);
        g.lineBetween(ax - 7, arrowY - 4, ax, arrowY + 5);
        g.lineBetween(ax + 7, arrowY - 4, ax, arrowY + 5);
      }
    }

    // Truss load-distribution lines from roof apex down to each pillar capital & through column shafts
    for (let i = 0; i < this.slotLayouts.length; i++) {
      const slot = this.slotLayouts[i];
      const occupied = isShowcase || snap.placedPillarIds[i] !== null;
      const isBad = snap.testPhase === 'failed' && (!occupied || badSlots.has(i));
      const cMain = isBad ? 0xef4444 : lineColor;
      const cGlow = isBad ? 0xfca5a5 : glowColor;

      // Outer glow + inner crisp line along roof truss
      g.lineStyle(5, cGlow, baseAlpha * 0.28);
      g.lineBetween(apexX, apexY, slot.x, beamY);
      g.lineStyle(2, cMain, baseAlpha);
      g.lineBetween(apexX, apexY, slot.x, beamY);

      // Animated energy pulse traveling down roof truss
      const t1 = (this.animTime * flowSpeed + i * 0.21) % 1;
      const px1 = Phaser.Math.Linear(apexX, slot.x, t1);
      const py1 = Phaser.Math.Linear(apexY, beamY, t1);
      g.fillStyle(cGlow, 0.95);
      g.fillCircle(px1, py1, snap.testPhase === 'testing' ? 4.5 : 3.2);

      // Vertical load path through occupied pillar down to foundation
      if (occupied) {
        if (isBad) {
          // Jagged crimson fracture line on crumbling weak trivia pillar
          g.lineStyle(2.5, 0xef4444, 0.95);
          g.beginPath();
          g.moveTo(slot.x, slot.topY);
          const steps = 6;
          for (let s = 1; s <= steps; s++) {
            const frac = s / steps;
            const jag = s === steps ? 0 : (s % 2 === 0 ? -9 : 9);
            g.lineTo(slot.x + jag, Phaser.Math.Linear(slot.topY, slot.baseY, frac));
          }
          g.strokePath();
        } else {
          g.lineStyle(5, cGlow, baseAlpha * 0.25);
          g.lineBetween(slot.x, slot.topY + 4, slot.x, slot.baseY);
          g.lineStyle(2, cMain, baseAlpha);
          g.lineBetween(slot.x, slot.topY + 4, slot.x, slot.baseY);

          const t2 = (this.animTime * flowSpeed + i * 0.21 + 0.5) % 1;
          const py2 = Phaser.Math.Linear(slot.topY + 6, slot.baseY, t2);
          g.fillStyle(cGlow, 0.95);
          g.fillCircle(slot.x, py2, snap.testPhase === 'testing' ? 4.5 : 3.2);
        }
      }
    }

    // Horizontal entablature distribution beam line
    if (this.slotLayouts.length >= 2) {
      const leftX = this.slotLayouts[0].x;
      const rightX = this.slotLayouts[this.slotLayouts.length - 1].x;
      g.lineStyle(4, glowColor, baseAlpha * 0.26);
      g.lineBetween(leftX, beamY, rightX, beamY);
      g.lineStyle(1.8, lineColor, baseAlpha);
      g.lineBetween(leftX, beamY, rightX, beamY);
    }
  }

  private updateAndDrawParticles(dt: number): void {
    const g = this.particleGfx;
    g.clear();

    for (let i = this.dustParticles.length - 1; i >= 0; i--) {
      const p = this.dustParticles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.dustParticles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha = Math.max(0, p.life / p.maxLife);

      g.fillStyle(p.color, p.alpha);
      g.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
    }
  }
}
