import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { LEVELS } from '../data/levels';
import type { GardenAudio } from '../audio';
import { loadProgress, saveProgress, attachAutoSave } from '../storage';
import type {
  ConclusionChoice,
  GameScreen,
  HudSnapshot,
  LevelData,
  LevelSummaryData,
  PlayPhase,
  PlotRuntimeState,
  SaveData,
} from '../types';

interface PlotVisual {
  index: number;
  x: number;
  y: number;
  cellSize: number;
  mound: Phaser.GameObjects.Arc;
  selectionRing: Phaser.GameObjects.Arc;
  flowerSprite: Phaser.GameObjects.Sprite;
  weedOverlay: Phaser.GameObjects.Sprite;
  badgeBg: Phaser.GameObjects.Arc;
  badgeText: Phaser.GameObjects.Text;
  butterflyBadge: Phaser.GameObjects.Container;
  hitZone: Phaser.GameObjects.Zone;
  swayPhase: number;
  baseScale: number;
}

export class GardenScene extends Phaser.Scene {
  public readonly bus = new EventEmitter();
  private audio!: GardenAudio;

  // Game state
  public phase: PlayPhase = 'title';
  public levelIndex = 0;
  public score = 0;
  public highScore = 0;
  public highestLevelCompleted = 0;
  public levelScore = 0;
  public timeLeft = 75;
  public timeLimit = 75;
  public streak = 0;
  public sharpShearsCharge = 0; // 0..2
  public sharpShearsArmed = false;
  public selectedPlotIndex: number | null = null;
  public hoveredPlotIndex: number | null = null;
  public mistakesThisLevel = 0;
  public chokedCount = 0;
  public timerChokedTriggered = false;
  private plots: PlotRuntimeState[] = [];
  private activeConclusions: ConclusionChoice[] = [];
  private paused = false;

  // Timers & ambience
  private elapsedSec = 0;
  private butterflyCooldown = 8;
  private butterflyActive = false;
  private butterflyTargetIndex: number | null = null;
  private butterflyT = 0;
  private butterflyStartPos = { x: 0, y: 0 };
  private butterflyLandedTimer = 0;
  private unsubscribeAutoSave: (() => void) | null = null;

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private bedShadow!: Phaser.GameObjects.Rectangle;
  private bedWoodOuter!: Phaser.GameObjects.Rectangle;
  private bedWoodInner!: Phaser.GameObjects.Rectangle;
  private soilTile!: Phaser.GameObjects.TileSprite;
  private gridLinesGfx!: Phaser.GameObjects.Graphics;
  private vineGfx!: Phaser.GameObjects.Graphics;
  private sharpLinkGfx!: Phaser.GameObjects.Graphics;
  private plotVisuals: PlotVisual[] = [];
  private shearsSprite!: Phaser.GameObjects.Image;
  private butterflySprite!: Phaser.GameObjects.Image;
  private conclusionBloomSprite!: Phaser.GameObjects.Image;
  private bedBounds = { x: 0, y: 0, w: 600, h: 360 };
  private isTouchDevice = false;

  constructor() {
    super('GardenScene');
  }

  public setAudio(audio: GardenAudio): void {
    this.audio = audio;
  }

  preload(): void {
    this.load.image('parchment', 'assets/backgrounds/notebook_parchment.png');
    this.load.image('soil', 'assets/backgrounds/garden_soil.png');
    this.load.spritesheet('flowers', 'assets/sprites/flowers_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('weeds', 'assets/sprites/weeds_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.image('shears', 'assets/sprites/shears.png');
    this.load.image('butterfly', 'assets/sprites/butterfly.png');
    this.load.image('conclusion_bloom', 'assets/sprites/conclusion_bloom.png');
  }

  create(): void {
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)')?.matches || 'ontouchstart' in window);

    // Reset runtime fields cleanly on restart
    this.phase = 'title';
    this.levelIndex = 0;
    this.score = 0;
    this.levelScore = 0;
    this.streak = 0;
    this.sharpShearsCharge = 0;
    this.sharpShearsArmed = false;
    this.selectedPlotIndex = null;
    this.hoveredPlotIndex = null;
    this.mistakesThisLevel = 0;
    this.chokedCount = 0;
    this.timerChokedTriggered = false;
    this.paused = false;
    this.elapsedSec = 0;
    this.butterflyActive = false;
    this.butterflyTargetIndex = null;

    this.ensureParticleTextures();

    // Background parchment
    this.bgImage = this.add.image(0, 0, 'parchment').setOrigin(0.5).setDepth(0);

    // Wooden raised garden bed layers
    this.bedShadow = this.add.rectangle(0, 0, 100, 100, 0x2f2419, 0.24).setDepth(1);
    this.bedWoodOuter = this.add
      .rectangle(0, 0, 100, 100, 0x5d3920, 1)
      .setStrokeStyle(3, 0x3b2211, 1)
      .setDepth(2);
    this.bedWoodInner = this.add
      .rectangle(0, 0, 100, 100, 0x7a4e2f, 1)
      .setStrokeStyle(2, 0x9b6a44, 0.7)
      .setDepth(3);
    this.soilTile = this.add.tileSprite(0, 0, 100, 100, 'soil').setDepth(4);
    this.soilTile.setTileScale(0.32, 0.32);

    this.gridLinesGfx = this.add.graphics().setDepth(5);
    this.vineGfx = this.add.graphics().setDepth(14);
    this.sharpLinkGfx = this.add.graphics().setDepth(15);

    // Conclusion centerpiece bloom (hidden until planted)
    this.conclusionBloomSprite = this.add
      .image(0, 0, 'conclusion_bloom')
      .setDepth(18)
      .setVisible(false);

    // Pruning shears tool indicator
    this.shearsSprite = this.add
      .image(0, 0, 'shears')
      .setOrigin(0.28, 0.28)
      .setDepth(24)
      .setVisible(false);

    // Helper butterfly
    this.butterflySprite = this.add
      .image(-100, -100, 'butterfly')
      .setDepth(26)
      .setVisible(false);

    // Load preview garden bed behind title screen
    this.loadLevel(0, true);

    // Pointer tracking for subtle shears follow on desktop
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.phase === 'pruning' && !this.isTouchDevice) {
        this.shearsSprite.setVisible(true);
        this.shearsSprite.setPosition(pointer.x + 18, pointer.y + 18);
      }
    });

    // Resize listener with clean shutdown teardown
    const handleResize = () => this.layoutScene();
    this.scale.on('resize', handleResize);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', handleResize);
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    });

    // Hydrate saved progress
    loadProgress().then((saved: SaveData) => {
      this.highScore = saved.highScore;
      this.highestLevelCompleted = saved.highestLevelCompleted;
      this.emitHud();
    });

    this.unsubscribeAutoSave = attachAutoSave(() => ({
      schemaVersion: 1,
      highScore: Math.max(this.highScore, this.score),
      highestLevelCompleted: this.highestLevelCompleted,
    }));

    this.layoutScene();
    this.emitHud();
    this.bus.emit('ready');
  }

  private ensureParticleTextures(): void {
    const specs: Array<{ key: string; color: number; size: number }> = [
      { key: 'petal_gold', color: 0xf4b942, size: 12 },
      { key: 'petal_rose', color: 0xe37668, size: 12 },
      { key: 'petal_lav', color: 0x9e7bc9, size: 12 },
      { key: 'leaf_green', color: 0x5c9150, size: 14 },
      { key: 'weed_bit', color: 0x6b6c3d, size: 12 },
      { key: 'pollen_spark', color: 0xffe680, size: 10 },
    ];
    for (const spec of specs) {
      if (this.textures.exists(spec.key)) continue;
      const canvasTex = this.textures.createCanvas(spec.key, spec.size, spec.size);
      if (!canvasTex) continue;
      const ctx = canvasTex.getContext();
      ctx.clearRect(0, 0, spec.size, spec.size);
      const r = spec.size / 2;
      ctx.fillStyle = `#${spec.color.toString(16).padStart(6, '0')}`;
      ctx.beginPath();
      ctx.ellipse(r, r, r * 0.9, r * 0.6, Math.PI * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(47,36,25,0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
      canvasTex.refresh();
    }
  }

  public getCurrentLevel(): LevelData {
    return LEVELS[Math.min(this.levelIndex, LEVELS.length - 1)];
  }

  public getScreen(): GameScreen {
    if (this.phase === 'title') return 'title';
    if (this.phase === 'complete') return 'gameover';
    return 'playing';
  }

  public startNewGame(): void {
    this.audio?.unlockAndStartBgm();
    this.audio?.play('select');
    this.score = 0;
    this.levelIndex = 0;
    this.sharpShearsCharge = 0;
    this.sharpShearsArmed = false;
    this.loadLevel(0, false);
  }

  public loadLevel(index: number, isTitlePreview: boolean): void {
    this.levelIndex = Phaser.Math.Clamp(index, 0, LEVELS.length - 1);
    const level = this.getCurrentLevel();

    this.phase = isTitlePreview ? 'title' : 'pruning';
    this.timeLimit = level.timeLimit;
    this.timeLeft = level.timeLimit;
    this.levelScore = 0;
    this.streak = 0;
    this.mistakesThisLevel = 0;
    this.chokedCount = 0;
    this.timerChokedTriggered = false;
    this.selectedPlotIndex = isTitlePreview ? null : 0;
    this.hoveredPlotIndex = null;
    this.sharpShearsArmed = false;
    this.butterflyActive = false;
    this.butterflyTargetIndex = null;
    this.butterflyCooldown = 8.5;
    this.butterflySprite.setVisible(false);
    this.conclusionBloomSprite.setVisible(false);
    this.vineGfx.clear();
    this.sharpLinkGfx.clear();

    // Deterministic shuffled order of conclusions per level
    this.activeConclusions = level.conclusions.map((c) => ({ ...c }));
    const shift = (level.id * 2) % this.activeConclusions.length;
    this.activeConclusions = [
      ...this.activeConclusions.slice(shift),
      ...this.activeConclusions.slice(0, shift),
    ];

    this.plots = level.plots.map((p, idx) => ({
      index: idx,
      row: Math.floor(idx / level.cols),
      col: idx % level.cols,
      text: p.text,
      isWeed: p.isWeed,
      reason: p.reason,
      pruned: false,
      choked: false,
      butterflyVerified: false,
      flowerVariant: (idx + level.id) % 4,
      weedStage: 0,
    }));

    this.rebuildPlotVisuals();
    this.layoutScene();
    this.emitHud();
  }

  private rebuildPlotVisuals(): void {
    for (const v of this.plotVisuals) {
      v.mound.destroy();
      v.selectionRing.destroy();
      v.flowerSprite.destroy();
      v.weedOverlay.destroy();
      v.badgeBg.destroy();
      v.badgeText.destroy();
      v.butterflyBadge.destroy();
      v.hitZone.destroy();
    }
    this.plotVisuals = [];

    for (const plot of this.plots) {
      const mound = this.add.circle(0, 0, 42, 0x3b2414, 0.34).setDepth(6);
      const selectionRing = this.add
        .circle(0, 0, 50, 0xffe599, 0.0)
        .setStrokeStyle(4, 0xf2c14e, 0)
        .setDepth(7);

      const flowerSprite = this.add
        .sprite(0, 0, 'flowers', plot.flowerVariant)
        .setDepth(9);

      const weedOverlay = this.add
        .sprite(0, 0, 'weeds', 0)
        .setDepth(10)
        .setVisible(false);

      const badgeBg = this.add
        .circle(0, 0, 14, 0xfbf5e6, 0.96)
        .setStrokeStyle(2, 0x5d3920, 1)
        .setDepth(12);

      const badgeText = this.add
        .text(0, 0, `${plot.index + 1}`, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '13px',
          color: '#2f2419',
        })
        .setOrigin(0.5)
        .setDepth(13);

      const bCircle = this.add
        .circle(0, 0, 13, 0xe2efe2, 0.98)
        .setStrokeStyle(2, 0x4a7856, 1);
      const bCheck = this.add
        .text(0, 0, '✓', {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '14px',
          color: '#2f5539',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
      const butterflyBadge = this.add
        .container(0, 0, [bCircle, bCheck])
        .setDepth(13)
        .setVisible(false);

      const hitZone = this.add
        .zone(0, 0, 100, 100)
        .setInteractive({ useHandCursor: true })
        .setDepth(20);

      hitZone.on('pointerover', () => {
        if (this.phase !== 'pruning') return;
        this.hoveredPlotIndex = plot.index;
        if (!this.isTouchDevice) {
          this.selectPlot(plot.index, true);
        }
      });

      hitZone.on('pointerout', () => {
        if (this.hoveredPlotIndex === plot.index) {
          this.hoveredPlotIndex = null;
        }
      });

      hitZone.on('pointerdown', () => {
        if (this.phase !== 'pruning') return;
        this.audio?.unlockAndStartBgm();
        const p = this.plots[plot.index];
        if (!p || p.pruned) return;
        if (this.selectedPlotIndex === plot.index) {
          // Clicking/tapping an already selected plot snips it directly!
          this.snipPlot(plot.index);
        } else {
          this.selectPlot(plot.index, false);
        }
      });

      this.plotVisuals.push({
        index: plot.index,
        x: 0,
        y: 0,
        cellSize: 100,
        mound,
        selectionRing,
        flowerSprite,
        weedOverlay,
        badgeBg,
        badgeText,
        butterflyBadge,
        hitZone,
        swayPhase: plot.index * 1.17,
        baseScale: 0.22,
      });
    }
  }

  public layoutScene(): void {
    if (!this.bgImage || !this.scale) return;
    const w = this.scale.width;
    const h = this.scale.height;

    // Cover parchment background
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    // Reserve safe vertical zones for Top HUD + Signpost and Bottom Inspector/Conclusion Dock
    const isCompact = h < 520 || w < 720;
    const topSafe = this.phase === 'title' ? 40 : isCompact ? 116 : 156;
    const bottomSafe =
      this.phase === 'title'
        ? 40
        : this.phase === 'concluding'
          ? isCompact
            ? 172
            : 196
          : isCompact
            ? 112
            : 138;
    const sideSafe = isCompact ? 18 : 42;

    const availW = Math.max(240, w - sideSafe * 2);
    const availH = Math.max(140, h - topSafe - bottomSafe);

    const level = this.getCurrentLevel();
    const cellAspect = level.cols / level.rows;
    let bedW = Math.min(availW, 880);
    let bedH = bedW / (cellAspect * 1.15);
    if (bedH > availH) {
      bedH = availH;
      bedW = Math.min(availW, bedH * cellAspect * 1.15);
    }

    const bedX = w / 2;
    const bedY = topSafe + availH / 2;
    this.bedBounds = { x: bedX, y: bedY, w: bedW, h: bedH };

    const framePad = isCompact ? 12 : 18;
    this.bedShadow.setPosition(bedX + 6, bedY + 8).setSize(bedW + framePad * 2, bedH + framePad * 2);
    this.bedWoodOuter.setPosition(bedX, bedY).setSize(bedW + framePad * 2, bedH + framePad * 2);
    this.bedWoodInner.setPosition(bedX, bedY).setSize(bedW + framePad, bedH + framePad);
    this.soilTile.setPosition(bedX, bedY).setSize(bedW, bedH);

    // Subtle hand-drawn grid furrows inside soil
    this.gridLinesGfx.clear();
    this.gridLinesGfx.lineStyle(2, 0x3b2414, 0.25);
    const cellW = bedW / level.cols;
    const cellH = bedH / level.rows;
    const left = bedX - bedW / 2;
    const top = bedY - bedH / 2;

    for (let c = 1; c < level.cols; c++) {
      const gx = left + c * cellW;
      this.gridLinesGfx.lineBetween(gx, top + 8, gx, top + bedH - 8);
    }
    for (let r = 1; r < level.rows; r++) {
      const gy = top + r * cellH;
      this.gridLinesGfx.lineBetween(left + 8, gy, left + bedW - 8, gy);
    }

    const cellMin = Math.min(cellW, cellH);
    const spriteDisplaySize = Math.min(cellMin * 0.88, 148);
    const baseScale = spriteDisplaySize / 512;

    for (const v of this.plotVisuals) {
      const plot = this.plots[v.index];
      const cx = left + (plot.col + 0.5) * cellW;
      const cy = top + (plot.row + 0.5) * cellH;
      v.x = cx;
      v.y = cy;
      v.cellSize = cellMin;
      v.baseScale = baseScale;

      v.mound.setPosition(cx, cy + 4).setRadius(spriteDisplaySize * 0.42);
      v.selectionRing.setPosition(cx, cy).setRadius(spriteDisplaySize * 0.48);
      v.flowerSprite.setPosition(cx, cy).setScale(baseScale);
      v.weedOverlay.setPosition(cx, cy).setScale(baseScale * 1.04);

      const badgeOffset = spriteDisplaySize * 0.36;
      v.badgeBg.setPosition(cx - badgeOffset, cy - badgeOffset * 0.78);
      v.badgeText.setPosition(cx - badgeOffset, cy - badgeOffset * 0.78);
      v.butterflyBadge.setPosition(cx + badgeOffset, cy - badgeOffset * 0.78);
      v.hitZone.setPosition(cx, cy).setSize(cellW * 0.92, cellH * 0.92);
    }

    // Shears & butterfly sizing
    const toolScale = Phaser.Math.Clamp(cellMin / 480, 0.16, 0.28);
    this.shearsSprite.setScale(toolScale);
    this.butterflySprite.setScale(Phaser.Math.Clamp(cellMin / 420, 0.18, 0.3));
    this.conclusionBloomSprite
      .setPosition(bedX, top + bedH - 4)
      .setScale(Phaser.Math.Clamp(cellMin / 280, 0.24, 0.42));

    this.refreshPlotVisualStates();
  }

  public selectPlot(index: number, silent = false): void {
    if (this.phase !== 'pruning') return;
    const plot = this.plots[index];
    if (!plot || plot.pruned) return;
    const changed = this.selectedPlotIndex !== index;
    this.selectedPlotIndex = index;
    if (changed && !silent) {
      this.audio?.play('select', { volume: 0.6 });
    }
    this.refreshPlotVisualStates();
    this.emitHud();
  }

  public toggleSharpShears(): void {
    if (this.phase !== 'pruning') return;
    if (this.sharpShearsCharge < 2) {
      this.bus.emit('toast', {
        text: 'Snip 2 weeds in a row to charge Sharp Shears!',
        tone: 'info',
      });
      return;
    }
    this.audio?.play('select');
    this.sharpShearsArmed = !this.sharpShearsArmed;
    this.refreshPlotVisualStates();
    this.emitHud();
  }

  private findTwinWeedTarget(primaryIndex: number): number | null {
    const primary = this.plots[primaryIndex];
    if (!primary || !primary.isWeed) return null;
    // Prefer an unpruned orthogonally/diagonally adjacent weed
    let bestAdjacent: number | null = null;
    let bestDist = Infinity;
    for (const p of this.plots) {
      if (p.index === primaryIndex || p.pruned || !p.isWeed) continue;
      const dr = Math.abs(p.row - primary.row);
      const dc = Math.abs(p.col - primary.col);
      const dist = dr + dc;
      if (dr <= 1 && dc <= 1 && dist < bestDist) {
        bestDist = dist;
        bestAdjacent = p.index;
      }
    }
    if (bestAdjacent !== null) return bestAdjacent;
    // Fallback to any remaining weed so Sharp Shears always feels awesome
    const anyWeed = this.plots.find((p) => p.index !== primaryIndex && !p.pruned && p.isWeed);
    return anyWeed ? anyWeed.index : null;
  }

  public snipSelected(): void {
    if (this.selectedPlotIndex === null) return;
    this.snipPlot(this.selectedPlotIndex);
  }

  public snipPlot(index: number): void {
    if (this.phase !== 'pruning') return;
    const plot = this.plots[index];
    if (!plot || plot.pruned) return;

    const visual = this.plotVisuals[index];
    this.animateShearsSnip(visual.x, visual.y);

    if (plot.isWeed) {
      // Correct off-topic weed snipped!
      const targets = [index];
      let usedSharp = false;
      if (this.sharpShearsArmed && this.sharpShearsCharge >= 2) {
        const twin = this.findTwinWeedTarget(index);
        if (twin !== null) {
          targets.push(twin);
          usedSharp = true;
        }
        this.sharpShearsArmed = false;
        this.sharpShearsCharge = 0;
      }

      for (const tIdx of targets) {
        const tp = this.plots[tIdx];
        const tv = this.plotVisuals[tIdx];
        tp.pruned = true;
        this.spawnSnipBurst(tv.x, tv.y, true);
        this.tweens.add({
          targets: [tv.flowerSprite, tv.weedOverlay],
          scaleX: 0,
          scaleY: 0,
          angle: 28,
          duration: 240,
          ease: 'Back.easeIn',
          onComplete: () => {
            tv.flowerSprite.setVisible(false);
            tv.weedOverlay.setVisible(false);
          },
        });
      }

      this.streak += targets.length;
      if (!usedSharp) {
        this.sharpShearsCharge = Math.min(2, this.sharpShearsCharge + targets.length);
      }

      const points = (120 + Math.min(this.streak, 4) * 20) * targets.length;
      this.score += points;
      this.levelScore += points;
      this.audio?.play(usedSharp ? 'sharp_snip' : 'snip');

      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(usedSharp ? [16, 30, 18] : 14);
      }

      this.bus.emit('toast', {
        text: usedSharp
          ? `Twin-Snip! Cleared 2 off-topic weeds (+${points})`
          : `Clean snip! ${plot.reason} (+${points})`,
        tone: 'good',
      });

      // Move selection to next unpruned plot
      const nextUnpruned = this.plots.find((p) => !p.pruned);
      this.selectedPlotIndex = nextUnpruned ? nextUnpruned.index : null;

      // Check if all weeds are now pruned!
      const weedsLeft = this.plots.filter((p) => p.isWeed && !p.pruned).length;
      if (weedsLeft === 0) {
        this.enterConcludingPhase();
      } else {
        this.refreshPlotVisualStates();
        this.emitHud();
      }
    } else {
      // Mistake: snipped an on-topic flower!
      this.mistakesThisLevel += 1;
      this.streak = 0;
      this.sharpShearsArmed = false;
      this.score = Math.max(0, this.score - 40);
      this.levelScore = Math.max(0, this.levelScore - 40);
      this.timeLeft = Math.max(0, this.timeLeft - 4);
      this.audio?.play('error');

      // Gentle shake + tint pulse (Phaser 4 safe!)
      this.tweens.add({
        targets: visual.flowerSprite,
        x: visual.x + 8,
        duration: 55,
        yoyo: true,
        repeat: 3,
        onComplete: () => visual.flowerSprite.setX(visual.x),
      });
      visual.flowerSprite.setTint(0xff9a8c).setTintMode(Phaser.TintModes.MULTIPLY);
      this.time.delayedCall(260, () => {
        if (visual.flowerSprite.active) {
          visual.flowerSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      });

      this.bus.emit('toast', {
        text: `Keep that bloom! ${plot.reason} (-4s)`,
        tone: 'warn',
      });
      this.emitHud();
    }
  }

  private enterConcludingPhase(): void {
    this.phase = 'concluding';
    this.sharpShearsArmed = false;
    this.selectedPlotIndex = null;
    this.shearsSprite.setVisible(false);
    this.vineGfx.clear();
    this.sharpLinkGfx.clear();

    // Un-choke remaining flowers slightly and make them cheer
    for (const v of this.plotVisuals) {
      const p = this.plots[v.index];
      if (!p.pruned) {
        this.tweens.add({
          targets: v.flowerSprite,
          scaleX: v.baseScale * 1.12,
          scaleY: v.baseScale * 1.12,
          duration: 240,
          yoyo: true,
          ease: 'Sine.easeOut',
        });
      }
    }

    this.bus.emit('toast', {
      text: 'All weeds pruned! Now plant the concluding sentence.',
      tone: 'good',
    });
    this.layoutScene();
    this.emitHud();
  }

  public chooseConclusion(choiceIndex: number): void {
    if (this.phase !== 'concluding') return;
    const choice = this.activeConclusions[choiceIndex];
    if (!choice) return;

    if (choice.isCorrect) {
      this.audio?.play('plant');
      const timeBonus = Math.round(this.timeLeft * 5);
      const conclusionBonus = 200;
      const totalGain = conclusionBonus + timeBonus;
      this.score += totalGain;
      this.levelScore += totalGain;
      this.highScore = Math.max(this.highScore, this.score);
      this.highestLevelCompleted = Math.max(this.highestLevelCompleted, this.levelIndex + 1);
      saveProgress({
        schemaVersion: 1,
        highScore: this.highScore,
        highestLevelCompleted: this.highestLevelCompleted,
      });

      // Plant golden sunflower centerpiece bloom!
      const targetScale = this.conclusionBloomSprite.scaleX;
      this.conclusionBloomSprite.setVisible(true).setScale(0.02);
      this.tweens.add({
        targets: this.conclusionBloomSprite,
        scaleX: targetScale,
        scaleY: targetScale,
        duration: 420,
        ease: 'Back.easeOut',
      });
      this.spawnSnipBurst(this.conclusionBloomSprite.x, this.conclusionBloomSprite.y, false);

      this.bus.emit('toast', {
        text: choice.feedback,
        tone: 'good',
      });

      this.phase = this.levelIndex >= LEVELS.length - 1 ? 'complete' : 'summary';
      this.audio?.play('complete');

      const level = this.getCurrentLevel();
      const stars =
        this.mistakesThisLevel === 0 && this.chokedCount === 0
          ? 3
          : this.mistakesThisLevel <= 2 && this.chokedCount <= 1
            ? 2
            : 1;

      const summary: LevelSummaryData = {
        levelTitle: level.title,
        isFinalLevel: this.levelIndex >= LEVELS.length - 1,
        stars,
        levelScore: this.levelScore,
        totalScore: this.score,
        highScore: this.highScore,
        timeBonus,
        mistakes: this.mistakesThisLevel,
        chokedCount: this.chokedCount,
        topicSentence: level.topicSentence,
        keptSentences: this.plots.filter((p) => !p.isWeed).map((p) => p.text),
        conclusionSentence: choice.text,
      };

      this.emitHud();
      this.time.delayedCall(520, () => {
        this.bus.emit('summary', summary);
      });
    } else {
      this.mistakesThisLevel += 1;
      this.score = Math.max(0, this.score - 25);
      this.levelScore = Math.max(0, this.levelScore - 25);
      this.audio?.play('error');
      this.bus.emit('conclusionWrong', { index: choiceIndex, feedback: choice.feedback });
      this.bus.emit('toast', {
        text: choice.feedback,
        tone: 'warn',
      });
      this.emitHud();
    }
  }

  public nextLevel(): void {
    this.audio?.play('select');
    if (this.levelIndex < LEVELS.length - 1) {
      this.loadLevel(this.levelIndex + 1, false);
    } else {
      this.startNewGame();
    }
  }

  private animateShearsSnip(x: number, y: number): void {
    this.shearsSprite.setVisible(true).setPosition(x + 14, y + 14).setAngle(0);
    this.tweens.killTweensOf(this.shearsSprite);
    this.tweens.add({
      targets: this.shearsSprite,
      angle: -28,
      scaleX: this.shearsSprite.scaleX * 0.88,
      scaleY: this.shearsSprite.scaleY * 0.88,
      duration: 90,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  private spawnSnipBurst(x: number, y: number, isWeed: boolean): void {
    const keys = isWeed
      ? ['weed_bit', 'leaf_green', 'petal_gold']
      : ['petal_gold', 'petal_rose', 'petal_lav', 'pollen_spark'];
    for (let i = 0; i < 14; i++) {
      const key = keys[i % keys.length];
      const p = this.add.image(x, y, key).setDepth(22);
      const angle = (Math.PI * 2 * i) / 14 + Phaser.Math.FloatBetween(-0.25, 0.25);
      const dist = Phaser.Math.FloatBetween(36, 78);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 10,
        angle: Phaser.Math.FloatBetween(-180, 180),
        alpha: 0,
        scale: 0.3,
        duration: Phaser.Math.Between(360, 560),
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private refreshPlotVisualStates(): void {
    this.sharpLinkGfx.clear();
    const ratio = this.timeLimit > 0 ? this.timeLeft / this.timeLimit : 0;

    // Determine twin target if Sharp Shears is armed
    let twinIndex: number | null = null;
    if (this.sharpShearsArmed && this.selectedPlotIndex !== null) {
      const sel = this.plots[this.selectedPlotIndex];
      if (sel && sel.isWeed && !sel.pruned) {
        twinIndex = this.findTwinWeedTarget(this.selectedPlotIndex);
      }
    }

    for (const v of this.plotVisuals) {
      const plot = this.plots[v.index];
      if (!plot) continue;

      if (plot.pruned) {
        v.flowerSprite.setVisible(false);
        v.weedOverlay.setVisible(false);
        v.selectionRing.setStrokeStyle(4, 0xf2c14e, 0).setFillStyle(0xffe599, 0);
        v.badgeBg.setAlpha(0.35);
        v.badgeText.setAlpha(0.35);
        v.butterflyBadge.setVisible(false);
        continue;
      }

      v.badgeBg.setAlpha(1);
      v.badgeText.setAlpha(1);
      v.butterflyBadge.setVisible(plot.butterflyVerified);

      const isSelected = this.selectedPlotIndex === plot.index;
      const isTwin = twinIndex === plot.index;
      if (isSelected) {
        v.selectionRing
          .setFillStyle(0xffe599, 0.24)
          .setStrokeStyle(4, this.sharpShearsArmed ? 0x4a7856 : 0xe8a825, 1);
      } else if (isTwin) {
        v.selectionRing.setFillStyle(0x9be0a8, 0.2).setStrokeStyle(3, 0x4a7856, 0.9);
      } else {
        v.selectionRing.setFillStyle(0xffe599, 0).setStrokeStyle(4, 0xf2c14e, 0);
      }

      // Weed visual progression: sneaky flower disguise -> sprouting leaves -> thistle -> choking briar
      if (plot.isWeed) {
        if (this.timerChokedTriggered || ratio <= 0) {
          plot.weedStage = 2;
          v.flowerSprite.setVisible(false);
          v.weedOverlay.setVisible(true).setFrame(2);
        } else if (ratio <= 0.32) {
          plot.weedStage = 1;
          v.flowerSprite.setVisible(false);
          v.weedOverlay.setVisible(true).setFrame(1);
        } else if (ratio <= 0.65) {
          plot.weedStage = 0;
          v.flowerSprite.setVisible(true).setAlpha(0.72);
          v.weedOverlay.setVisible(true).setFrame(0).setAlpha(0.88);
        } else {
          // Disguised as a flower early on so reading the sentence is essential!
          plot.weedStage = 0;
          v.flowerSprite.setVisible(true).setAlpha(1);
          v.weedOverlay.setVisible(false);
        }
      } else {
        v.flowerSprite.setVisible(true).setAlpha(plot.choked ? 0.65 : 1);
        v.weedOverlay.setVisible(false);
        if (plot.choked) {
          v.flowerSprite.setTint(0xb5a68f).setTintMode(Phaser.TintModes.MULTIPLY);
        } else {
          v.flowerSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      }
    }

    if (twinIndex !== null && this.selectedPlotIndex !== null) {
      const a = this.plotVisuals[this.selectedPlotIndex];
      const b = this.plotVisuals[twinIndex];
      this.sharpLinkGfx.lineStyle(4, 0x4a7856, 0.85);
      this.sharpLinkGfx.lineBetween(a.x, a.y, b.x, b.y);
    }
  }

  private triggerWeedChoke(): void {
    this.timerChokedTriggered = true;
    this.audio?.play('choke');
    this.vineGfx.clear();

    const unprunedWeeds = this.plots.filter((p) => p.isWeed && !p.pruned);
    let newlyChoked = 0;
    this.vineGfx.lineStyle(5, 0x4b3b2c, 0.82);

    for (const w of unprunedWeeds) {
      const wv = this.plotVisuals[w.index];
      // Choke an adjacent on-topic flower if available
      const neighbor = this.plots.find(
        (p) =>
          !p.isWeed &&
          !p.pruned &&
          !p.choked &&
          Math.abs(p.row - w.row) <= 1 &&
          Math.abs(p.col - w.col) <= 1,
      );
      if (neighbor) {
        neighbor.choked = true;
        newlyChoked += 1;
        const nv = this.plotVisuals[neighbor.index];
        this.vineGfx.lineBetween(wv.x, wv.y, nv.x, nv.y);
      }
    }

    this.chokedCount += Math.max(1, newlyChoked);
    const penalty = this.chokedCount * 60;
    this.score = Math.max(0, this.score - penalty);
    this.levelScore = Math.max(0, this.levelScore - penalty);

    this.bus.emit('toast', {
      text: `Time's up! Overgrown weeds choked nearby blooms (-${penalty}). Finish pruning to save the bed!`,
      tone: 'warn',
    });

    this.refreshPlotVisualStates();
    this.emitHud();
  }

  private spawnHelperButterfly(): void {
    const candidates = this.plots.filter(
      (p) => !p.isWeed && !p.pruned && !p.butterflyVerified,
    );
    if (candidates.length === 0) return;

    const target = candidates[Math.floor(Math.random() * candidates.length)];
    this.butterflyTargetIndex = target.index;
    this.butterflyActive = true;
    this.butterflyT = 0;
    this.butterflyLandedTimer = 0;

    const fromLeft = Math.random() < 0.5;
    this.butterflyStartPos = {
      x: fromLeft ? -40 : this.scale.width + 40,
      y: Phaser.Math.FloatBetween(this.scale.height * 0.2, this.scale.height * 0.6),
    };
    this.butterflySprite
      .setPosition(this.butterflyStartPos.x, this.butterflyStartPos.y)
      .setVisible(true);
  }

  public stepSimulation(dt: number): void {
    if (this.paused) return;
    this.elapsedSec += dt;

    // Gentle breeze sway on all active blooms
    for (const v of this.plotVisuals) {
      const plot = this.plots[v.index];
      if (!plot || plot.pruned) continue;
      const sway = Math.sin(this.elapsedSec * 2.1 + v.swayPhase) * 2.8;
      v.flowerSprite.setAngle(sway);
      if (v.weedOverlay.visible) {
        v.weedOverlay.setAngle(-sway * 1.15);
      }
    }

    if (this.phase === 'pruning') {
      const prevStageKey = this.timeLeft / Math.max(1, this.timeLimit);
      if (this.timeLeft > 0) {
        this.timeLeft = Math.max(0, this.timeLeft - dt);
        if (this.timeLeft === 0 && !this.timerChokedTriggered) {
          this.triggerWeedChoke();
        } else {
          const nextStageKey = this.timeLeft / Math.max(1, this.timeLimit);
          if (
            (prevStageKey > 0.65 && nextStageKey <= 0.65) ||
            (prevStageKey > 0.32 && nextStageKey <= 0.32)
          ) {
            this.refreshPlotVisualStates();
          }
        }
      }

      // Helper butterfly lifecycle
      if (!this.butterflyActive) {
        this.butterflyCooldown -= dt;
        if (this.butterflyCooldown <= 0) {
          this.spawnHelperButterfly();
          this.butterflyCooldown = 13;
        }
      } else if (this.butterflyTargetIndex !== null) {
        const tv = this.plotVisuals[this.butterflyTargetIndex];
        const tp = this.plots[this.butterflyTargetIndex];
        if (!tv || !tp || tp.pruned) {
          this.butterflyActive = false;
          this.butterflySprite.setVisible(false);
        } else if (this.butterflyT < 1) {
          this.butterflyT = Math.min(1, this.butterflyT + dt * 0.55);
          const ease = 1 - Math.pow(1 - this.butterflyT, 3);
          const bx = Phaser.Math.Linear(this.butterflyStartPos.x, tv.x, ease);
          const by =
            Phaser.Math.Linear(this.butterflyStartPos.y, tv.y - 12, ease) -
            Math.sin(this.butterflyT * Math.PI) * 48;
          this.butterflySprite.setPosition(bx, by);
          const flap = 0.8 + Math.sin(this.elapsedSec * 18) * 0.22;
          const baseSc = Phaser.Math.Clamp(tv.cellSize / 420, 0.18, 0.3);
          this.butterflySprite.setScale(baseSc * flap, baseSc);

          if (this.butterflyT >= 1 && !tp.butterflyVerified) {
            tp.butterflyVerified = true;
            this.audio?.play('butterfly', { volume: 0.7 });
            this.spawnSnipBurst(tv.x, tv.y, false);
            this.refreshPlotVisualStates();
            this.bus.emit('toast', {
              text: `🦋 A helper butterfly highlighted Plot ${tp.index + 1} as on-topic!`,
              tone: 'info',
            });
            this.emitHud();
          }
        } else {
          this.butterflyLandedTimer += dt;
          const flap = 0.88 + Math.sin(this.elapsedSec * 8) * 0.12;
          const baseSc = Phaser.Math.Clamp(tv.cellSize / 420, 0.18, 0.3);
          this.butterflySprite.setScale(baseSc * flap, baseSc);
          if (this.butterflyLandedTimer > 2.6) {
            // Flutter away upward
            this.butterflySprite.y -= dt * 130;
            this.butterflySprite.x += dt * 45;
            if (this.butterflySprite.y < -50) {
              this.butterflyActive = false;
              this.butterflySprite.setVisible(false);
            }
          }
        }
      }
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
    // Throttled HUD timer refresh during pruning
    if (this.phase === 'pruning' && Math.floor(this.elapsedSec * 4) !== Math.floor((this.elapsedSec - dt) * 4)) {
      this.emitHud();
    }
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public getHudSnapshot(): HudSnapshot {
    const level = this.getCurrentLevel();
    const weedsRemaining = this.plots.filter((p) => p.isWeed && !p.pruned).length;
    const totalWeeds = this.plots.filter((p) => p.isWeed).length;
    const selectedPlot =
      this.selectedPlotIndex !== null ? this.plots[this.selectedPlotIndex] ?? null : null;

    return {
      phase: this.phase,
      levelIndex: this.levelIndex,
      totalLevels: LEVELS.length,
      levelTitle: level.title,
      gradeTag: level.gradeTag,
      topicSentence: level.topicSentence,
      score: this.score,
      highScore: Math.max(this.highScore, this.score),
      timeLeft: this.timeLeft,
      timeLimit: this.timeLimit,
      weedsRemaining,
      totalWeeds,
      streak: this.streak,
      sharpShearsCharge: this.sharpShearsCharge,
      sharpShearsArmed: this.sharpShearsArmed,
      selectedPlotIndex: this.selectedPlotIndex,
      selectedPlot,
      conclusions: this.activeConclusions,
      chokedCount: this.chokedCount,
      mistakesThisLevel: this.mistakesThisLevel,
      muted: this.audio?.isMuted() ?? false,
    };
  }

  public emitHud(): void {
    this.bus.emit('hud', this.getHudSnapshot());
  }
}
