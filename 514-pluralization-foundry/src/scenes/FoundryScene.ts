import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { foundryAudio } from '../audio/sfx';
import {
  buildBatchWords,
  computeSillyMisspelling,
  GATE_BY_ID,
  GATES,
  getShiftConfig,
} from '../data/words';
import { computeFoundryLayout, FoundryLayout, GateLayout } from '../layout';
import {
  ActiveCrateSnapshot,
  GameStateSnapshot,
  RuleId,
  ScreenState,
  ShiftConfig,
  WordEntry,
} from '../types';

interface CrateEntity {
  id: number;
  entry: WordEntry;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  wordText: Phaser.GameObjects.Text;
  repairBadge: Phaser.GameObjects.Container;
  sillyBadge: Phaser.GameObjects.Container;
  sillyText: Phaser.GameObjects.Text;
  state: 'belt' | 'routed' | 'dragging' | 'repair' | 'done';
  needsRepair: boolean;
  targetGateIndex: number;
  routeProgress: number;
  routeStartX: number;
  routeStartY: number;
  repairProgress: number;
  repairStartX: number;
  repairStartY: number;
  repairEndX: number;
  repairEndY: number;
  dragStartX: number;
  dragStartY: number;
  wobblePhase: number;
}

interface MemoEntity {
  id: number;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  targetX: number;
  targetY: number;
  ageMs: number;
  lifeMs: number;
  swatted: boolean;
  swayPhase: number;
}

interface GateVisual {
  configIndex: number;
  machineSprite: Phaser.GameObjects.Image;
  glowRing: Phaser.GameObjects.Graphics;
  btnContainer: Phaser.GameObjects.Container;
  btnBg: Phaser.GameObjects.Graphics;
  keyBadgeBg: Phaser.GameObjects.Graphics;
  keyText: Phaser.GameObjects.Text;
  titleText: Phaser.GameObjects.Text;
  subText: Phaser.GameObjects.Text;
  pulse: number;
}

interface SaveData {
  highScore: number;
  bestShift: number;
}

const SAVE_KEY = 'pluralization_foundry_save_v1';
const RAINBOW_COLORS = [0xff6b8b, 0xffa94d, 0xffe066, 0x69db7c, 0x4dabf7, 0xb197fc];

export class FoundryScene extends Phaser.Scene {
  private layout!: FoundryLayout;
  private screen: ScreenState = 'title';
  private paused = false;
  private isCoarsePointer = false;

  // Game progression & scoring
  private score = 0;
  private highScore = 0;
  private bestShift = 1;
  private lives = 3;
  private streak = 0;
  private bestStreak = 0;
  private shiftNumber = 1;
  private shiftConfig: ShiftConfig = getShiftConfig(1);
  private wordQueue: WordEntry[] = [];
  private batchDone = 0;
  private batchTotal = 10;
  private batchCorrectFirstTry = 0;
  private batchAttempts = 0;

  private selectedGateIndex = 0;
  private nextCrateId = 1;
  private nextMemoId = 1;
  private spawnTimerMs = 0;
  private memoTimerMs = 0;
  private beltScroll = 0;
  private energyFlow = 0;
  private tickAccum = 0;
  private titleDemoTimer = 0;

  private crates: CrateEntity[] = [];
  private memos: MemoEntity[] = [];
  private gateVisuals: GateVisual[] = [];

  // Visual layers
  private floorTile!: Phaser.GameObjects.TileSprite;
  private beltGraphics!: Phaser.GameObjects.Graphics;
  private trackGraphics!: Phaser.GameObjects.Graphics;
  private dragLineGraphics!: Phaser.GameObjects.Graphics;
  private diverterHub!: Phaser.GameObjects.Image;
  private cannonLeft!: Phaser.GameObjects.Image;
  private cannonRight!: Phaser.GameObjects.Image;

  // HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBgGraphics!: Phaser.GameObjects.Graphics;
  private shiftLabel!: Phaser.GameObjects.Text;
  private progressBarBg!: Phaser.GameObjects.Graphics;
  private progressBarFill!: Phaser.GameObjects.Graphics;
  private scoreLabel!: Phaser.GameObjects.Text;
  private streakLabel!: Phaser.GameObjects.Text;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteText!: Phaser.GameObjects.Text;
  private controlHintText!: Phaser.GameObjects.Text;

  // Overlays
  private titleOverlay!: Phaser.GameObjects.Container;
  private summaryOverlay!: Phaser.GameObjects.Container;

  // Drag state
  private activeDragCrate: CrateEntity | null = null;
  private dragHoverGateIndex = -1;

  // Gamepad edge-trigger memory
  private prevGamepadButtons: boolean[] = [];
  private prevGamepadAxisY = 0;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'FoundryScene' });
  }

  public init(): void {
    this.screen = 'title';
    this.paused = false;
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.bestStreak = 0;
    this.shiftNumber = 1;
    this.shiftConfig = getShiftConfig(1);
    this.wordQueue = [];
    this.batchDone = 0;
    this.batchTotal = this.shiftConfig.wordCount;
    this.batchCorrectFirstTry = 0;
    this.batchAttempts = 0;
    this.selectedGateIndex = 0;
    this.nextCrateId = 1;
    this.nextMemoId = 1;
    this.spawnTimerMs = 0;
    this.memoTimerMs = 0;
    this.beltScroll = 0;
    this.energyFlow = 0;
    this.tickAccum = 0;
    this.crates = [];
    this.memos = [];
    this.gateVisuals = [];
    this.activeDragCrate = null;
    this.dragHoverGateIndex = -1;
    this.prevGamepadButtons = [];
    this.prevGamepadAxisY = 0;
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;
  }

  public create(): void {
    this.layout = computeFoundryLayout(this.scale.width, this.scale.height);

    // Load saved high score asynchronously
    loadState<SaveData>(SAVE_KEY, { highScore: 0, bestShift: 1 }).then((saved) => {
      if (saved && typeof saved.highScore === 'number') {
        this.highScore = Math.max(this.highScore, saved.highScore);
        this.bestShift = Math.max(this.bestShift, saved.bestShift || 1);
      }
    });

    // 1. Seamless tiled factory floor
    this.floorTile = this.add
      .tileSprite(0, 0, this.layout.width, this.layout.height, 'foundry_floor')
      .setOrigin(0, 0)
      .setTileScale(0.32, 0.32)
      .setDepth(0);

    // 2. Conveyor & glowing chute tracks
    this.beltGraphics = this.add.graphics().setDepth(5);
    this.trackGraphics = this.add.graphics().setDepth(6);
    this.dragLineGraphics = this.add.graphics().setDepth(35);

    // 3. Diverter hub
    this.diverterHub = this.add
      .image(this.layout.diverterX, this.layout.diverterY, 'diverter_hub')
      .setScale(this.layout.diverterScale)
      .setDepth(14);

    // 4. Five morphological forge gates
    this.createGateVisuals();

    // 5. Confetti cannons in bottom corners
    this.cannonLeft = this.add
      .image(this.layout.cannonLeftX, this.layout.cannonY, 'confetti_cannon')
      .setScale(this.layout.cannonScale)
      .setRotation(0.68)
      .setDepth(28);

    this.cannonRight = this.add
      .image(this.layout.cannonRightX, this.layout.cannonY, 'confetti_cannon')
      .setScale(this.layout.cannonScale)
      .setRotation(-0.68)
      .setDepth(28);

    // 6. Top HUD
    this.createHud();

    // 7. Title & Summary Overlays
    this.titleOverlay = this.add.container(0, 0).setDepth(100);
    this.summaryOverlay = this.add.container(0, 0).setDepth(110).setVisible(false);
    this.buildTitleOverlay();

    // 8. Input bindings (keyboard + drag/pointer)
    this.setupInputs();

    // 9. Initial draw & layout sync
    this.applyLayout();
    this.pointDiverterTo(this.selectedGateIndex, true);
    this.updateHud();

    // 10. Responsive resize listener (cleaned up on shutdown)
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene.isActive()) return;
      this.layout = computeFoundryLayout(gameSize.width, gameSize.height);
      this.applyLayout();
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    // 11. Register deterministic window.game handle
    this.registerWindowGame();
  }

  private createGateVisuals(): void {
    this.gateVisuals = [];
    for (let i = 0; i < GATES.length; i++) {
      const cfg = GATES[i];
      const gl = this.layout.gates[i];

      const glowRing = this.add.graphics().setDepth(9);
      const machineSprite = this.add
        .image(gl.x, gl.y, 'forge_gate')
        .setScale(gl.scale)
        .setRotation(Math.PI / 2) // intake funnel points LEFT toward diverter
        .setDepth(10);

      const btnContainer = this.add.container(gl.btnX, gl.btnY).setDepth(20);
      const btnBg = this.add.graphics();
      const keyBadgeBg = this.add.graphics();
      const keyText = this.add
        .text(0, 0, cfg.keyLabel, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '15px',
          color: '#ffffff',
        })
        .setOrigin(0.5);

      const titleText = this.add
        .text(0, 0, cfg.title, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '26px',
          color: '#2c3539',
        })
        .setOrigin(0.5);

      const subText = this.add
        .text(0, 0, cfg.subtitle, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '13px',
          color: cfg.darkCss,
        })
        .setOrigin(0.5);

      btnContainer.add([btnBg, keyBadgeBg, keyText, titleText, subText]);
      btnContainer.setInteractive(
        new Phaser.Geom.Rectangle(-gl.btnW / 2, -gl.btnH / 2, gl.btnW, gl.btnH),
        Phaser.Geom.Rectangle.Contains
      );
      if (btnContainer.input) {
        btnContainer.input.cursor = 'pointer';
      }

      btnContainer.on('pointerdown', () => {
        foundryAudio.unlockAndStartBgm();
        if (this.screen === 'playing') {
          this.selectGate(i, true);
        }
      });

      this.gateVisuals.push({
        configIndex: i,
        machineSprite,
        glowRing,
        btnContainer,
        btnBg,
        keyBadgeBg,
        keyText,
        titleText,
        subText,
        pulse: 0,
      });
    }
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(60);
    this.hudBgGraphics = this.add.graphics();
    this.progressBarBg = this.add.graphics();
    this.progressBarFill = this.add.graphics();

    this.shiftLabel = this.add
      .text(0, 0, 'SHIFT 1 · 0/10', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#2c3e3a',
      })
      .setOrigin(0, 0.5);

    this.scoreLabel = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#2c3e3a',
      })
      .setOrigin(0.5, 0.5);

    this.streakLabel = this.add
      .text(0, 0, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '16px',
        color: '#d9534f',
      })
      .setOrigin(0.5, 0.5);

    this.muteBtn = this.add.container(0, 0);
    this.muteBtnBg = this.add.graphics();
    this.muteText = this.add
      .text(0, 0, 'SFX ON', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '14px',
        color: '#2c3e3a',
      })
      .setOrigin(0.5);
    this.muteBtn.add([this.muteBtnBg, this.muteText]);
    this.muteBtn.setInteractive(
      new Phaser.Geom.Rectangle(-38, -22, 76, 44),
      Phaser.Geom.Rectangle.Contains
    );
    if (this.muteBtn.input) {
      this.muteBtn.input.cursor = 'pointer';
    }
    this.muteBtn.on('pointerdown', () => {
      foundryAudio.toggleMute();
      this.updateHud();
    });

    this.controlHintText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#3c524c',
        backgroundColor: 'rgba(255, 250, 240, 0.86)',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5, 1)
      .setDepth(30);

    this.hudContainer.add([
      this.hudBgGraphics,
      this.progressBarBg,
      this.progressBarFill,
      this.shiftLabel,
      this.scoreLabel,
      this.streakLabel,
      this.muteBtn,
    ]);
  }

  private setupInputs(): void {
    // Number keys 1-5 to select gate directly
    const keyCodes = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'];
    keyCodes.forEach((code, idx) => {
      this.input.keyboard?.on(`keydown-${code}`, () => {
        foundryAudio.unlockAndStartBgm();
        if (this.screen === 'playing') {
          this.selectGate(idx, true);
        }
      });
    });

    this.input.keyboard?.on('keydown-UP', () => {
      foundryAudio.unlockAndStartBgm();
      if (this.screen === 'playing') {
        this.selectGate((this.selectedGateIndex + GATES.length - 1) % GATES.length, true);
      }
    });
    this.input.keyboard?.on('keydown-W', () => {
      foundryAudio.unlockAndStartBgm();
      if (this.screen === 'playing') {
        this.selectGate((this.selectedGateIndex + GATES.length - 1) % GATES.length, true);
      }
    });
    this.input.keyboard?.on('keydown-DOWN', () => {
      foundryAudio.unlockAndStartBgm();
      if (this.screen === 'playing') {
        this.selectGate((this.selectedGateIndex + 1) % GATES.length, true);
      }
    });
    this.input.keyboard?.on('keydown-S', () => {
      foundryAudio.unlockAndStartBgm();
      if (this.screen === 'playing') {
        this.selectGate((this.selectedGateIndex + 1) % GATES.length, true);
      }
    });

    this.input.keyboard?.on('keydown-SPACE', () => {
      foundryAudio.unlockAndStartBgm();
      if (this.screen === 'title') {
        this.startNewGame();
      } else if (this.screen === 'summary') {
        this.startShift(this.shiftNumber + 1);
      } else if (this.screen === 'playing') {
        // Swat any active memo first, otherwise fast-send lead crate
        if (this.memos.length > 0) {
          this.swatMemo(this.memos[0]);
        } else {
          this.fastRouteLeadCrate();
        }
      }
    });

    this.input.keyboard?.on('keydown-ENTER', () => {
      foundryAudio.unlockAndStartBgm();
      if (this.screen === 'title') {
        this.startNewGame();
      } else if (this.screen === 'summary') {
        this.startShift(this.shiftNumber + 1);
      }
    });

    this.input.keyboard?.on('keydown-M', () => {
      foundryAudio.toggleMute();
      this.updateHud();
    });

    // Global pointer drag handling for dragging crates directly to gates
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.activeDragCrate || this.screen !== 'playing') return;
      this.activeDragCrate.container.setPosition(pointer.x, pointer.y);
      this.dragHoverGateIndex = this.findNearestGateIndex(pointer.x, pointer.y);
      this.drawDragLine();
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.activeDragCrate) return;
      const crate = this.activeDragCrate;
      this.activeDragCrate = null;
      this.dragLineGraphics.clear();

      if (this.screen !== 'playing' || crate.state !== 'dragging') {
        this.dragHoverGateIndex = -1;
        return;
      }

      const dx = pointer.x - crate.dragStartX;
      const dy = pointer.y - crate.dragStartY;
      const movedDist = Math.hypot(dx, dy);
      const nearestIdx = this.findNearestGateIndex(pointer.x, pointer.y);
      const gateL = this.layout.gates[nearestIdx];
      const distToGate = Math.hypot(pointer.x - gateL.x, pointer.y - gateL.y);
      const distToBtn = Math.hypot(pointer.x - gateL.btnX, pointer.y - gateL.btnY);

      if (
        distToGate < 130 ||
        distToBtn < 130 ||
        pointer.x > this.layout.diverterX + 18 ||
        (movedDist > 42 && dx > 20)
      ) {
        this.selectGate(nearestIdx, false);
        this.routeCrateToGate(crate, nearestIdx);
      } else {
        // Snap gently back onto the belt
        crate.state = 'belt';
        crate.container.setScale(1);
        this.tweens.add({
          targets: crate.container,
          y: this.layout.beltY,
          x: Phaser.Math.Clamp(crate.container.x, 48, this.layout.diverterX - 24),
          duration: 160,
          ease: 'Back.Out',
        });
      }
      this.dragHoverGateIndex = -1;
    });
  }

  private findNearestGateIndex(x: number, y: number): number {
    let bestIdx = this.selectedGateIndex;
    let bestDist = Infinity;
    for (let i = 0; i < this.layout.gates.length; i++) {
      const g = this.layout.gates[i];
      const d = Math.hypot(x - (g.x + g.btnX) * 0.5, y - g.y);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  private drawDragLine(): void {
    this.dragLineGraphics.clear();
    if (!this.activeDragCrate || this.dragHoverGateIndex < 0) return;
    const g = this.layout.gates[this.dragHoverGateIndex];
    const cfg = GATES[this.dragHoverGateIndex];
    this.dragLineGraphics.lineStyle(5, cfg.accentHex, 0.75);
    this.dragLineGraphics.beginPath();
    this.dragLineGraphics.moveTo(this.activeDragCrate.container.x, this.activeDragCrate.container.y);
    this.dragLineGraphics.lineTo(g.entryX, g.y);
    this.dragLineGraphics.strokePath();

    this.dragLineGraphics.fillStyle(cfg.accentHex, 0.9);
    this.dragLineGraphics.fillCircle(g.entryX, g.y, 10);
  }

  private applyLayout(): void {
    const L = this.layout;

    // Floor tile
    this.floorTile.setSize(L.width, L.height);

    // Diverter hub
    this.diverterHub.setPosition(L.diverterX, L.diverterY).setScale(L.diverterScale);

    // Cannons
    this.cannonLeft.setPosition(L.cannonLeftX, L.cannonY).setScale(L.cannonScale);
    this.cannonRight.setPosition(L.cannonRightX, L.cannonY).setScale(L.cannonScale);

    // Gates
    for (let i = 0; i < this.gateVisuals.length; i++) {
      const gv = this.gateVisuals[i];
      const gl = L.gates[i];
      gv.machineSprite.setPosition(gl.x, gl.y).setScale(gl.scale);
      gv.btnContainer.setPosition(gl.btnX, gl.btnY);
      if (gv.btnContainer.input && gv.btnContainer.input.hitArea) {
        (gv.btnContainer.input.hitArea as Phaser.Geom.Rectangle).setTo(
          -gl.btnW / 2,
          -gl.btnH / 2,
          gl.btnW,
          gl.btnH
        );
      }
      this.redrawGateButton(i);
    }

    // Reposition active belt crates vertically to stay centered on belt
    for (const c of this.crates) {
      if (c.state === 'belt') {
        c.container.y = L.beltY;
      }
      c.sprite.setScale(L.crateScale);
    }

    // Control hint footer
    const hintCopy = this.isCoarsePointer
      ? 'Tap a gate or drag a word crate into its matching forge · Tap falling memos to swat!'
      : 'Keys 1–5 or click a gate to aim chute · Drag crates directly · Space swats memos';
    this.controlHintText
      .setText(hintCopy)
      .setFontSize(L.isCompact ? '12px' : '14px')
      .setPosition(L.width * 0.5, L.height - (L.isCompact ? 6 : 10));

    this.redrawHudLayout();
    this.drawBeltAndTracks();

    if (this.screen === 'title') {
      this.buildTitleOverlay();
    } else if (this.screen === 'summary') {
      this.buildSummaryOverlay();
    }
  }

  private redrawGateButton(index: number): void {
    const gv = this.gateVisuals[index];
    const cfg = GATES[index];
    const gl = this.layout.gates[index];
    const selected = index === this.selectedGateIndex || index === this.dragHoverGateIndex;

    gv.btnBg.clear();
    // Drop shadow
    gv.btnBg.fillStyle(0x223330, selected ? 0.28 : 0.14);
    gv.btnBg.fillRoundedRect(-gl.btnW / 2 + 2, -gl.btnH / 2 + 4, gl.btnW, gl.btnH, 14);

    // Button body
    const fillHex = selected ? cfg.accentHex : 0xfffaf0;
    gv.btnBg.fillStyle(fillHex, 1);
    gv.btnBg.fillRoundedRect(-gl.btnW / 2, -gl.btnH / 2, gl.btnW, gl.btnH, 14);

    // Metallic brass / accent border
    gv.btnBg.lineStyle(selected ? 4 : 2.5, selected ? 0xffffff : cfg.accentHex, 1);
    gv.btnBg.strokeRoundedRect(-gl.btnW / 2, -gl.btnH / 2, gl.btnW, gl.btnH, 14);

    // Keycap badge on left side (hidden on coarse touch devices for cleaner mobile look)
    gv.keyBadgeBg.clear();
    if (!this.isCoarsePointer) {
      const badgeSize = this.layout.isCompact ? 22 : 28;
      const bx = -gl.btnW / 2 + badgeSize * 0.72;
      gv.keyBadgeBg.fillStyle(selected ? 0x243430 : cfg.accentHex, selected ? 0.28 : 0.92);
      gv.keyBadgeBg.fillRoundedRect(bx - badgeSize / 2, -badgeSize / 2, badgeSize, badgeSize, 7);
      gv.keyText
        .setVisible(true)
        .setPosition(bx, 0)
        .setFontSize(this.layout.isCompact ? '13px' : '15px')
        .setColor('#ffffff');
    } else {
      gv.keyText.setVisible(false);
    }

    const textOffsetX = this.isCoarsePointer ? 0 : this.layout.isCompact ? 12 : 16;
    gv.titleText
      .setPosition(textOffsetX, -gl.btnH * 0.15)
      .setFontSize(this.layout.isCompact ? '20px' : '26px')
      .setColor(selected ? '#ffffff' : '#263432');

    gv.subText
      .setPosition(textOffsetX, gl.btnH * 0.25)
      .setFontSize(this.layout.isCompact ? '12px' : '13px')
      .setColor(selected ? '#fffef8' : cfg.darkCss);

    // Color-coded glowing aura & plasma tube accents on the forge machine
    gv.glowRing.clear();
    const glowAlpha = selected ? 0.38 + gv.pulse * 0.45 : 0.14 + gv.pulse * 0.45;
    const glowR = (this.layout.isCompact ? 30 : 42) + gv.pulse * 14;
    gv.glowRing.fillStyle(cfg.glowHex, glowAlpha);
    gv.glowRing.fillCircle(gl.x, gl.y, glowR);
    // Glowing top & bottom plasma tube accents matching this gate's rule color
    const tubeOffset = Math.round(88 * gl.scale);
    const tubeLen = Math.round(52 * gl.scale);
    gv.glowRing.fillStyle(cfg.accentHex, selected ? 0.92 : 0.6);
    gv.glowRing.fillRoundedRect(gl.x + Math.round(18 * gl.scale), gl.y - tubeOffset - tubeLen * 0.5, Math.round(14 * gl.scale), tubeLen, 4);
    gv.glowRing.fillRoundedRect(gl.x + Math.round(18 * gl.scale), gl.y + tubeOffset - tubeLen * 0.5, Math.round(14 * gl.scale), tubeLen, 4);
    if (selected) {
      gv.glowRing.lineStyle(3, cfg.accentHex, 0.9);
      gv.glowRing.strokeCircle(gl.x, gl.y, glowR * 0.92);
    }
  }

  private redrawHudLayout(): void {
    const L = this.layout;
    const barY = L.hudTop + L.hudHeight * 0.5;

    this.hudBgGraphics.clear();
    // Left pill: Shift & progress
    const leftW = Math.min(L.isCompact ? 205 : 270, L.width * 0.34);
    const leftX = L.hudLeftSafe;
    this.hudBgGraphics.fillStyle(0xfffaf0, 0.94);
    this.hudBgGraphics.fillRoundedRect(leftX, L.hudTop, leftW, L.hudHeight, 14);
    this.hudBgGraphics.lineStyle(2.5, 0xc7a76c, 1);
    this.hudBgGraphics.strokeRoundedRect(leftX, L.hudTop, leftW, L.hudHeight, 14);

    this.shiftLabel
      .setPosition(leftX + 14, L.hudTop + L.hudHeight * 0.36)
      .setFontSize(L.isCompact ? '14px' : '17px');

    const pbX = leftX + 14;
    const pbY = L.hudTop + L.hudHeight * 0.68;
    const pbW = leftW - 28;
    const pbH = L.isCompact ? 7 : 9;
    this.progressBarBg.clear();
    this.progressBarBg.fillStyle(0xdce6e0, 1);
    this.progressBarBg.fillRoundedRect(pbX, pbY, pbW, pbH, 4);

    const frac = this.batchTotal > 0 ? Phaser.Math.Clamp(this.batchDone / this.batchTotal, 0, 1) : 0;
    this.progressBarFill.clear();
    if (frac > 0) {
      this.progressBarFill.fillStyle(0x4db6ac, 1);
      this.progressBarFill.fillRoundedRect(pbX, pbY, Math.max(8, pbW * frac), pbH, 4);
    }

    // Center pill: Score + Streak
    const centerW = Math.min(L.isCompact ? 200 : 280, L.width * 0.34);
    const centerX = Math.max(leftX + leftW + 10, (L.width - centerW) * 0.5);
    this.hudBgGraphics.fillStyle(0xfffaf0, 0.94);
    this.hudBgGraphics.fillRoundedRect(centerX, L.hudTop, centerW, L.hudHeight, 14);
    this.hudBgGraphics.lineStyle(2.5, 0xc7a76c, 1);
    this.hudBgGraphics.strokeRoundedRect(centerX, L.hudTop, centerW, L.hudHeight, 14);

    if (this.streak >= 2) {
      this.scoreLabel
        .setPosition(centerX + centerW * 0.34, barY)
        .setFontSize(L.isCompact ? '15px' : '19px');
      this.streakLabel
        .setVisible(true)
        .setPosition(centerX + centerW * 0.78, barY)
        .setFontSize(L.isCompact ? '14px' : '16px');
    } else {
      this.scoreLabel
        .setPosition(centerX + centerW * 0.5, barY)
        .setFontSize(L.isCompact ? '16px' : '20px');
      this.streakLabel.setVisible(false);
    }

    // Right pill: Mute button (min 44px height)
    const muteW = L.isCompact ? 72 : 84;
    const muteH = Math.max(44, L.hudHeight);
    const muteX = L.width - muteW * 0.5 - (L.isCompact ? 10 : 18);
    const muteY = L.hudTop + muteH * 0.5;
    this.muteBtn.setPosition(muteX, muteY);
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(foundryAudio.isMuted() ? 0xf5d0cc : 0xfffaf0, 0.95);
    this.muteBtnBg.fillRoundedRect(-muteW / 2, -muteH / 2, muteW, muteH, 14);
    this.muteBtnBg.lineStyle(2.5, foundryAudio.isMuted() ? 0xe07a5f : 0xc7a76c, 1);
    this.muteBtnBg.strokeRoundedRect(-muteW / 2, -muteH / 2, muteW, muteH, 14);
    this.muteText
      .setText(foundryAudio.isMuted() ? 'MUTED' : 'SFX ON')
      .setFontSize(L.isCompact ? '13px' : '14px');
  }

  private updateHud(): void {
    this.shiftLabel.setText(`SHIFT ${this.shiftNumber} · ${this.batchDone}/${this.batchTotal}`);
    this.scoreLabel.setText(`SCORE ${this.score}`);
    if (this.streak >= 2) {
      this.streakLabel.setText(`🔥 x${this.streak}`);
    }
    this.redrawHudLayout();
  }

  private drawBeltAndTracks(): void {
    const L = this.layout;
    const g = this.beltGraphics;
    g.clear();

    const bx = L.beltStartX;
    const by = L.beltY - L.beltHeight * 0.5;
    const bw = L.beltEndX - L.beltStartX;
    const bh = L.beltHeight;

    // Soft drop shadow beneath conveyor
    g.fillStyle(0x283834, 0.14);
    g.fillRoundedRect(bx - 6, by + 7, bw + 10, bh + 4, 12);

    // Outer steel & brass housing
    g.fillStyle(0x7c908b, 1);
    g.fillRoundedRect(bx - 8, by - 8, bw + 12, bh + 16, 12);
    g.lineStyle(3, 0xc7a76c, 1);
    g.strokeRoundedRect(bx - 8, by - 8, bw + 12, bh + 16, 12);

    // Dark slate rubber belt bed
    g.fillStyle(0x3f4e4b, 1);
    g.fillRect(bx, by, bw, bh);

    // Animated conveyor slats/rollers
    const slatSpacing = L.isCompact ? 26 : 34;
    const offset = this.beltScroll % slatSpacing;
    g.fillStyle(0x556764, 1);
    for (let x = bx + offset; x < L.beltEndX; x += slatSpacing) {
      g.fillRect(x, by + 4, 6, bh - 8);
    }

    // Subtle directional chevrons on the belt surface
    g.lineStyle(2, 0x76918b, 0.45);
    const chevSpacing = slatSpacing * 2;
    const chevOff = this.beltScroll % chevSpacing;
    for (let x = bx + chevOff; x < L.beltEndX - 18; x += chevSpacing) {
      g.beginPath();
      g.moveTo(x, L.beltY - 10);
      g.lineTo(x + 9, L.beltY);
      g.lineTo(x, L.beltY + 10);
      g.strokePath();
    }

    // Left intake tunnel archway
    const tunnelW = L.isCompact ? 22 : 30;
    g.fillStyle(0xd9b97e, 1);
    g.fillRoundedRect(-6, by - 14, tunnelW + 6, bh + 28, 8);
    g.lineStyle(3, 0x8f7141, 1);
    g.strokeRoundedRect(-6, by - 14, tunnelW + 6, bh + 28, 8);

    // Draw the 5 fanned chute tracks from diverter hub to each forge gate
    const t = this.trackGraphics;
    t.clear();

    const activeIdx = this.dragHoverGateIndex >= 0 ? this.dragHoverGateIndex : this.selectedGateIndex;

    // Draw inactive tracks first, active track on top
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < L.gates.length; i++) {
        const isActive = i === activeIdx;
        if ((pass === 0 && isActive) || (pass === 1 && !isActive)) continue;

        const gl = L.gates[i];
        const cfg = GATES[i];

        // Track outer rail
        t.lineStyle(isActive ? 22 : 14, isActive ? cfg.accentHex : 0x99aba6, isActive ? 0.3 : 0.35);
        t.beginPath();
        t.moveTo(L.diverterX, L.diverterY);
        t.lineTo(gl.entryX, gl.y);
        t.strokePath();

        // Inner chute surface
        t.lineStyle(isActive ? 12 : 7, isActive ? cfg.accentHex : 0xcbd6d2, isActive ? 0.92 : 0.78);
        t.beginPath();
        t.moveTo(L.diverterX, L.diverterY);
        t.lineTo(gl.entryX, gl.y);
        t.strokePath();

        // Animated glowing energy pulses along the active chute
        if (isActive) {
          const dx = gl.entryX - L.diverterX;
          const dy = gl.y - L.diverterY;
          const dots = 5;
          for (let d = 0; d < dots; d++) {
            const frac = ((d / dots) + this.energyFlow) % 1;
            const px = L.diverterX + dx * frac;
            const py = L.diverterY + dy * frac;
            t.fillStyle(0xffffff, 0.9);
            t.fillCircle(px, py, 4.5);
          }
        }
      }
    }
  }

  public selectGate(indexOrId: number | RuleId, playSfx = true): void {
    const idx =
      typeof indexOrId === 'number'
        ? Phaser.Math.Clamp(indexOrId, 0, GATES.length - 1)
        : GATE_BY_ID[indexOrId].index;
    const changed = idx !== this.selectedGateIndex;
    this.selectedGateIndex = idx;
    this.pointDiverterTo(idx, false);
    for (let i = 0; i < this.gateVisuals.length; i++) {
      this.redrawGateButton(i);
    }
    this.drawBeltAndTracks();
    if (playSfx && changed) {
      foundryAudio.playGateSwitch(idx);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try {
          navigator.vibrate(10);
        } catch {
          // ignore on unsupported platforms
        }
      }
    }
  }

  private pointDiverterTo(gateIndex: number, immediate: boolean): void {
    const gl = this.layout.gates[gateIndex];
    const angle = Math.atan2(gl.y - this.layout.diverterY, gl.entryX - this.layout.diverterX);
    // diverter_hub arrow points UP (-Y), so add +PI/2
    const targetRot = angle + Math.PI / 2;
    if (immediate) {
      this.diverterHub.setRotation(targetRot);
    } else {
      this.tweens.killTweensOf(this.diverterHub);
      this.tweens.add({
        targets: this.diverterHub,
        rotation: targetRot,
        duration: 140,
        ease: 'Cubic.Out',
      });
    }
  }

  public startNewGame(): void {
    foundryAudio.unlockAndStartBgm();
    foundryAudio.playUiClick();
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.lives = 3;
    this.startShift(1);
  }

  public startShift(shiftNum: number): void {
    this.clearActiveEntities();
    this.shiftNumber = shiftNum;
    this.shiftConfig = getShiftConfig(shiftNum);
    this.wordQueue = buildBatchWords(shiftNum);
    this.batchDone = 0;
    this.batchTotal = this.wordQueue.length;
    this.batchCorrectFirstTry = 0;
    this.batchAttempts = 0;
    this.spawnTimerMs = 450; // first crate arrives quickly!
    this.memoTimerMs = this.shiftConfig.memoIntervalMs * 0.72;
    this.screen = 'playing';
    this.paused = false;
    this.titleOverlay.setVisible(false);
    this.summaryOverlay.setVisible(false);
    this.updateHud();
    this.showFloatingBanner(`SHIFT ${shiftNum}: ${this.shiftConfig.name.toUpperCase()}`, 0x4db6ac);
  }

  private clearActiveEntities(): void {
    for (const c of this.crates) {
      c.container.destroy();
    }
    this.crates = [];
    for (const m of this.memos) {
      m.container.destroy();
    }
    this.memos = [];
    this.activeDragCrate = null;
    this.dragHoverGateIndex = -1;
    this.dragLineGraphics.clear();
  }

  private spawnNextCrate(): void {
    if (this.wordQueue.length === 0) return;
    // Prevent overlapping crates near the intake
    const intakeClear = this.crates.every(
      (c) => c.state !== 'belt' || c.container.x > this.layout.crateWidth * 1.05
    );
    if (!intakeClear) return;

    const entry = this.wordQueue.shift()!;
    this.createCrateEntity(entry, 24, this.layout.beltY, false);
  }

  private createCrateEntity(
    entry: WordEntry,
    x: number,
    y: number,
    needsRepair: boolean
  ): CrateEntity {
    const L = this.layout;
    const container = this.add.container(x, y).setDepth(24);
    const sprite = this.add.image(0, 0, 'word_crate').setScale(L.crateScale);

    const fontSize = L.isCompact ? '20px' : '27px';
    const wordText = this.add
      .text(0, 0, entry.singular, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize,
        color: '#283634',
      })
      .setOrigin(0.5);

    // Repair badge (hidden unless bounced back for repair)
    const repairBadge = this.add.container(0, -L.crateHeight * 0.48).setVisible(needsRepair);
    const repBg = this.add.graphics();
    repBg.fillStyle(0xff7043, 1);
    repBg.fillRoundedRect(-36, -11, 72, 22, 8);
    repBg.lineStyle(2, 0xffffff, 1);
    repBg.strokeRoundedRect(-36, -11, 72, 22, 8);
    const repText = this.add
      .text(0, 0, 'REPAIR!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '12px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    repairBadge.add([repBg, repText]);

    // Silly misspelling stamp (shown temporarily during bounce-back!)
    const sillyBadge = this.add.container(0, L.crateHeight * 0.5).setVisible(false);
    const sillyBg = this.add.graphics();
    sillyBg.fillStyle(0xffe066, 1);
    sillyBg.fillRoundedRect(-54, -13, 108, 26, 8);
    sillyBg.lineStyle(2.5, 0xe05252, 1);
    sillyBg.strokeRoundedRect(-54, -13, 108, 26, 8);
    const sillyText = this.add
      .text(0, 0, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '15px',
        color: '#c92a2a',
      })
      .setOrigin(0.5);
    sillyBadge.add([sillyBg, sillyText]);

    container.add([sprite, wordText, repairBadge, sillyBadge]);
    container.setInteractive(
      new Phaser.Geom.Rectangle(
        -L.crateWidth * 0.55,
        -L.crateHeight * 0.55,
        L.crateWidth * 1.1,
        L.crateHeight * 1.1
      ),
      Phaser.Geom.Rectangle.Contains
    );
    if (container.input) {
      container.input.cursor = 'grab';
    }

    const crate: CrateEntity = {
      id: this.nextCrateId++,
      entry,
      container,
      sprite,
      wordText,
      repairBadge,
      sillyBadge,
      sillyText,
      state: 'belt',
      needsRepair,
      targetGateIndex: 0,
      routeProgress: 0,
      routeStartX: x,
      routeStartY: y,
      repairProgress: 0,
      repairStartX: x,
      repairStartY: y,
      repairEndX: 60,
      repairEndY: L.beltY,
      dragStartX: x,
      dragStartY: y,
      wobblePhase: Math.random() * Math.PI * 2,
    };

    container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      foundryAudio.unlockAndStartBgm();
      if (this.screen !== 'playing' || crate.state !== 'belt') return;
      crate.state = 'dragging';
      crate.dragStartX = pointer.x;
      crate.dragStartY = pointer.y;
      crate.container.setScale(1.08);
      crate.container.setDepth(40);
      this.activeDragCrate = crate;
      this.dragHoverGateIndex = this.findNearestGateIndex(pointer.x, pointer.y);
      this.drawDragLine();
    });

    // Subtle pop-in
    container.setScale(0.75);
    this.tweens.add({
      targets: container,
      scaleX: 1,
      scaleY: 1,
      duration: 180,
      ease: 'Back.Out',
    });

    this.crates.push(crate);
    return crate;
  }

  private fastRouteLeadCrate(): void {
    const beltCrates = this.crates.filter((c) => c.state === 'belt');
    if (beltCrates.length === 0) return;
    beltCrates.sort((a, b) => b.container.x - a.container.x);
    this.routeCrateToGate(beltCrates[0], this.selectedGateIndex);
  }

  private routeCrateToGate(crate: CrateEntity, gateIndex: number): void {
    crate.state = 'routed';
    crate.targetGateIndex = gateIndex;
    crate.routeProgress = 0;
    crate.routeStartX = crate.container.x;
    crate.routeStartY = crate.container.y;
    crate.container.setScale(1);
    crate.container.setDepth(26);
    crate.sillyBadge.setVisible(false);
  }

  private resolveCrateAtGate(crate: CrateEntity): void {
    const gateIdx = crate.targetGateIndex;
    const gateCfg = GATES[gateIdx];
    const gl = this.layout.gates[gateIdx];
    const gv = this.gateVisuals[gateIdx];
    this.batchAttempts++;

    if (crate.entry.rule === gateCfg.id) {
      // CORRECT SORT!
      crate.state = 'done';
      this.batchDone++;
      if (!crate.needsRepair) {
        this.batchCorrectFirstTry++;
      }
      this.streak++;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;

      const isIrregular = gateCfg.id === 'irregular';
      const basePts = isIrregular ? 200 : 100;
      const streakBonus = Math.min(this.streak - 1, 6) * 25;
      const gained = basePts + streakBonus;
      this.score += gained;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        saveState(SAVE_KEY, {
          highScore: this.highScore,
          bestShift: Math.max(this.bestShift, this.shiftNumber),
        });
      }

      gv.pulse = 1;
      this.tweens.add({
        targets: gv.machineSprite,
        scaleX: gl.scale * 1.18,
        scaleY: gl.scale * 1.18,
        duration: 110,
        yoyo: true,
        ease: 'Quad.Out',
      });

      if (isIrregular) {
        foundryAudio.playIrregularSparkle();
        this.spawnIrregularOverchargeVfx(gl.x, gl.y, crate.entry);
      } else {
        foundryAudio.playCorrect(this.streak);
        this.spawnGateSparkles(gl.x, gl.y, gateCfg.accentHex, 14);
      }

      // Visual cloning: spawn 3 plural mini-crates bursting out the right side of the gate!
      this.spawnPluralClones(gl, crate.entry, gateCfg.accentHex, gained);

      crate.container.destroy();
      this.crates = this.crates.filter((c) => c !== crate);
      this.updateHud();

      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        try {
          navigator.vibrate(isIrregular ? [18, 25, 25] : 14);
        } catch {
          // ignore
        }
      }

      // Check batch completion
      if (this.batchDone >= this.batchTotal) {
        this.onBatchComplete();
      }
    } else {
      // WRONG SORT -> Silly misspelling + bounce back onto belt for repair!
      this.streak = 0;
      crate.needsRepair = true;
      crate.repairBadge.setVisible(true);

      const sillyWord = computeSillyMisspelling(crate.entry, gateCfg.id);
      crate.sillyText.setText(`${sillyWord}?!`);
      crate.sillyBadge.setVisible(true);

      foundryAudio.playWrongBoing();

      // Shake gate machine & flash coral
      gv.machineSprite.setTint(0xff6b6b).setTintMode(Phaser.TintModes.FILL);
      this.time.delayedCall(220, () => {
        if (gv.machineSprite && gv.machineSprite.scene) {
          gv.machineSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      });
      this.tweens.add({
        targets: gv.machineSprite,
        x: gl.x + 8,
        duration: 55,
        yoyo: true,
        repeat: 3,
        onComplete: () => gv.machineSprite.setX(gl.x),
      });

      // Show silly misspelling + helpful rule tip
      this.spawnFloatingText(
        gl.x - 10,
        gl.y - 34,
        `"${sillyWord}"?!`,
        '#d93829',
        this.layout.isCompact ? '22px' : '28px',
        1150
      );
      this.spawnFloatingText(
        this.layout.diverterX,
        this.layout.beltY - this.layout.beltHeight * 0.85,
        crate.entry.ruleHint,
        '#2b5876',
        this.layout.isCompact ? '15px' : '18px',
        1950
      );

      // Bounce back onto the left side of the conveyor belt
      crate.state = 'repair';
      crate.repairProgress = 0;
      crate.repairStartX = crate.container.x;
      crate.repairStartY = crate.container.y;
      crate.repairEndX = Math.max(54, Math.min(this.layout.diverterX * 0.28, 120));
      crate.repairEndY = this.layout.beltY;

      // Gently highlight word text color to show it needs repair
      crate.wordText.setColor('#b83227');
      this.updateHud();
    }
  }

  private spawnPluralClones(
    gl: GateLayout,
    entry: WordEntry,
    accentHex: number,
    gained: number
  ): void {
    const isIrregular = entry.rule === 'irregular';
    const offsets = [
      { dy: -20, delay: 0 },
      { dy: 0, delay: 75 },
      { dy: 20, delay: 150 },
    ];

    offsets.forEach((o, idx) => {
      this.time.delayedCall(o.delay, () => {
        if (!this.scene.isActive()) return;
        const clone = this.add.container(gl.x + 12, gl.y + o.dy).setDepth(32);
        const bg = this.add.graphics();
        const pillW = Math.max(78, entry.plural.length * 13 + 22);
        bg.fillStyle(isIrregular ? 0xfff3bf : 0xfffaf0, 0.98);
        bg.fillRoundedRect(-pillW / 2, -15, pillW, 30, 10);
        bg.lineStyle(3, isIrregular ? RAINBOW_COLORS[idx * 2] : accentHex, 1);
        bg.strokeRoundedRect(-pillW / 2, -15, pillW, 30, 10);

        const label = this.add
          .text(0, 0, entry.plural, {
            fontFamily: 'LilitaOne, sans-serif',
            fontSize: this.layout.isCompact ? '15px' : '18px',
            color: '#253330',
          })
          .setOrigin(0.5);

        clone.add([bg, label]);
        clone.setScale(0.4);

        this.tweens.add({
          targets: clone,
          x: gl.exitX + 26 + idx * 14,
          y: gl.y + o.dy * 1.4 - 8,
          scaleX: 1,
          scaleY: 1,
          alpha: { from: 1, to: 0, delay: 420 },
          duration: 780,
          ease: 'Cubic.Out',
          onComplete: () => clone.destroy(),
        });
      });
    });

    this.spawnFloatingText(
      gl.x,
      gl.y - 26,
      isIrregular ? `+${gained} ★` : `+${gained}`,
      isIrregular ? '#7b2cbf' : '#1f7a68',
      this.layout.isCompact ? '20px' : '24px',
      950
    );
  }

  private spawnGateSparkles(x: number, y: number, colorHex: number, count: number): void {
    const emitter = this.add.particles(x, y, 'spark_star', {
      speed: { min: 70, max: 190 },
      scale: { start: 0.7, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 520,
      tint: [colorHex, 0xffffff, 0xffe066],
      emitting: false,
    });
    emitter.setDepth(45);
    emitter.explode(count);
    this.time.delayedCall(600, () => emitter.destroy());
  }

  private spawnIrregularOverchargeVfx(x: number, y: number, entry: WordEntry): void {
    // Expanding rainbow rings
    RAINBOW_COLORS.slice(0, 3).forEach((col, i) => {
      const ring = this.add.circle(x, y, 16, col, 0).setDepth(42);
      ring.setStrokeStyle(5, col, 0.95);
      this.tweens.add({
        targets: ring,
        scale: 4.2 + i * 0.7,
        alpha: 0,
        duration: 540 + i * 90,
        ease: 'Cubic.Out',
        onComplete: () => ring.destroy(),
      });
    });

    // Bright rainbow bonus sparklers
    const stars = this.add.particles(x, y, 'spark_star', {
      speed: { min: 110, max: 320 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.0, end: 0 },
      rotate: { min: 0, max: 360 },
      alpha: { start: 1, end: 0 },
      lifespan: 820,
      tint: RAINBOW_COLORS,
      emitting: false,
    });
    stars.setDepth(48);
    stars.explode(34);
    this.time.delayedCall(900, () => stars.destroy());

    this.showFloatingBanner(
      `★ OVERCHARGE! ${entry.singular} → ${entry.plural} ★`,
      0x9b5de5
    );
  }

  public spawnMemoSlip(): void {
    if (this.memos.length >= 2) return;
    const L = this.layout;
    const targetX = Phaser.Math.Between(
      Math.min(L.memoZoneMinX, L.memoZoneMaxX),
      Math.max(L.memoZoneMinX, L.memoZoneMaxX)
    );
    const targetY = L.beltY + Phaser.Math.Between(-18, 18);

    const container = this.add.container(targetX, -90).setDepth(50);
    const sprite = this.add.image(0, 0, 'memo_slip').setScale(L.memoScale);

    const tagBg = this.add.graphics();
    tagBg.fillStyle(0xe05252, 0.92);
    tagBg.fillRoundedRect(-52, 22, 104, 22, 7);
    const tagText = this.add
      .text(0, 33, 'TAP TO SWAT!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '12px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    container.add([sprite, tagBg, tagText]);
    container.setRotation(Phaser.Math.FloatBetween(-0.22, 0.22));
    container.setInteractive(
      new Phaser.Geom.Rectangle(-70, -85, 140, 170),
      Phaser.Geom.Rectangle.Contains
    );
    if (container.input) {
      container.input.cursor = 'pointer';
    }

    const memo: MemoEntity = {
      id: this.nextMemoId++,
      container,
      sprite,
      targetX,
      targetY,
      ageMs: 0,
      lifeMs: 5600,
      swatted: false,
      swayPhase: Math.random() * Math.PI * 2,
    };

    container.on('pointerdown', () => {
      foundryAudio.unlockAndStartBgm();
      this.swatMemo(memo);
    });

    this.memos.push(memo);
  }

  private swatMemo(memo: MemoEntity): void {
    if (memo.swatted) return;
    memo.swatted = true;
    foundryAudio.playPaperSwat();
    this.score += 25;
    this.updateHud();

    this.spawnFloatingText(memo.container.x, memo.container.y - 20, '+25 SWATTED!', '#e67e22', '18px', 700);
    const dust = this.add.particles(memo.container.x, memo.container.y, 'confetti_rect', {
      speed: { min: 60, max: 180 },
      scale: { start: 0.7, end: 0 },
      alpha: { start: 0.9, end: 0 },
      lifespan: 420,
      tint: [0xfff3bf, 0xffd43b, 0xff8787],
      emitting: false,
    });
    dust.setDepth(52);
    dust.explode(10);
    this.time.delayedCall(500, () => dust.destroy());

    const dir = memo.container.x < this.layout.width * 0.3 ? -1 : 1;
    this.tweens.add({
      targets: memo.container,
      x: memo.container.x + dir * 240,
      y: memo.container.y - 160,
      rotation: memo.container.rotation + dir * 3.2,
      alpha: 0,
      duration: 320,
      ease: 'Cubic.Out',
      onComplete: () => {
        memo.container.destroy();
      },
    });
    this.memos = this.memos.filter((m) => m !== memo);
  }

  public swatAllMemos(): number {
    const count = this.memos.length;
    const copy = this.memos.slice();
    for (const m of copy) {
      this.swatMemo(m);
    }
    return count;
  }

  private onBatchComplete(): void {
    this.screen = 'summary';
    this.swatAllMemos();
    foundryAudio.playConfettiFanfare();
    this.fireConfettiCannons();

    if (this.shiftNumber > this.bestShift) {
      this.bestShift = this.shiftNumber;
    }
    saveState(SAVE_KEY, {
      highScore: this.highScore,
      bestShift: this.bestShift,
    });

    this.time.delayedCall(650, () => {
      if (this.screen === 'summary') {
        this.buildSummaryOverlay();
        this.summaryOverlay.setVisible(true);
      }
    });
  }

  private fireConfettiCannons(): void {
    const L = this.layout;
    // Recoil both cannons
    this.tweens.add({
      targets: this.cannonLeft,
      x: L.cannonLeftX - 10,
      y: L.cannonY + 10,
      duration: 90,
      yoyo: true,
      repeat: 1,
    });
    this.tweens.add({
      targets: this.cannonRight,
      x: L.cannonRightX + 10,
      y: L.cannonY + 10,
      duration: 90,
      yoyo: true,
      repeat: 1,
    });

    const leftEmitter = this.add.particles(L.cannonLeftX + 16, L.cannonY - 16, 'confetti_rect', {
      speed: { min: 280, max: 620 },
      angle: { min: -78, max: -22 },
      gravityY: 420,
      rotate: { min: 0, max: 360 },
      scale: { start: 1.0, end: 0.4 },
      lifespan: 1900,
      tint: RAINBOW_COLORS,
      emitting: false,
    });
    leftEmitter.setDepth(90);
    leftEmitter.explode(55);

    const rightEmitter = this.add.particles(L.cannonRightX - 16, L.cannonY - 16, 'confetti_rect', {
      speed: { min: 280, max: 620 },
      angle: { min: -158, max: -102 },
      gravityY: 420,
      rotate: { min: 0, max: 360 },
      scale: { start: 1.0, end: 0.4 },
      lifespan: 1900,
      tint: RAINBOW_COLORS,
      emitting: false,
    });
    rightEmitter.setDepth(90);
    rightEmitter.explode(55);

    this.time.delayedCall(2100, () => {
      leftEmitter.destroy();
      rightEmitter.destroy();
    });
  }

  private showFloatingBanner(text: string, bgHex: number): void {
    const L = this.layout;
    const bannerX = Math.max(L.width * 0.3, L.diverterX * 0.78);
    const c = this.add.container(bannerX, L.hudTop + L.hudHeight + 36).setDepth(80);
    const label = this.add
      .text(0, 0, text, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: L.isCompact ? '17px' : '22px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    const padW = label.width + 36;
    const padH = label.height + 16;
    const bg = this.add.graphics();
    bg.fillStyle(bgHex, 0.96);
    bg.fillRoundedRect(-padW / 2, -padH / 2, padW, padH, 14);
    bg.lineStyle(3, 0xffffff, 0.95);
    bg.strokeRoundedRect(-padW / 2, -padH / 2, padW, padH, 14);

    c.add([bg, label]);
    c.setScale(0.7);
    this.tweens.add({
      targets: c,
      scaleX: 1,
      scaleY: 1,
      duration: 180,
      ease: 'Back.Out',
      onComplete: () => {
        this.tweens.add({
          targets: c,
          y: c.y - 24,
          alpha: 0,
          delay: 1050,
          duration: 380,
          onComplete: () => c.destroy(),
        });
      },
    });
  }

  private spawnFloatingText(
    x: number,
    y: number,
    text: string,
    color: string,
    fontSize: string,
    duration: number
  ): void {
    const txt = this.add
      .text(x, y, text, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize,
        color,
        stroke: '#fffaf0',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(75);

    this.tweens.add({
      targets: txt,
      y: y - 42,
      alpha: { from: 1, to: 0, delay: duration * 0.55 },
      duration,
      ease: 'Cubic.Out',
      onComplete: () => txt.destroy(),
    });
  }

  private buildTitleOverlay(): void {
    this.titleOverlay.removeAll(true);
    const L = this.layout;
    const cx = L.width * 0.5;
    const cy = L.height * 0.5;

    // Soft translucent backdrop so the live animated factory shines through
    const dim = this.add.rectangle(cx, cy, L.width, L.height, 0x1d2b28, 0.42);
    dim.setInteractive();

    const cardW = Math.min(L.width - 32, L.isCompact ? 500 : 580);
    const cardH = Math.min(L.height - 28, L.isCompact ? 310 : 395);

    const card = this.add.container(cx, cy);
    const bg = this.add.graphics();
    bg.fillStyle(0x1f2d2a, 0.25);
    bg.fillRoundedRect(-cardW / 2 + 6, -cardH / 2 + 8, cardW, cardH, 24);
    bg.fillStyle(0xfffaf0, 0.98);
    bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 24);
    bg.lineStyle(4, 0xc7a76c, 1);
    bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 24);

    // Inner dashed blueprint trim
    bg.lineStyle(2, 0x4db6ac, 0.45);
    bg.strokeRoundedRect(-cardW / 2 + 12, -cardH / 2 + 12, cardW - 24, cardH - 24, 16);

    const title = this.add
      .text(0, -cardH * 0.31, 'PLURALIZATION FOUNDRY', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: L.isCompact ? '32px' : '44px',
        color: '#253532',
      })
      .setOrigin(0.5);

    const subtitle = this.add
      .text(
        0,
        -cardH * 0.14,
        'Steer each singular noun into the right cloning forge!',
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: L.isCompact ? '15px' : '18px',
          color: '#4a625c',
          align: 'center',
          wordWrap: { width: cardW - 56 },
        }
      )
      .setOrigin(0.5);

    // 5 colorful rule preview pills
    const pillRow = this.add.container(0, cardH * 0.03);
    const pillW = Math.floor((cardW - 64) / 5) - 6;
    const pillH = L.isCompact ? 46 : 56;
    GATES.forEach((gate, i) => {
      const px = (i - 2) * (pillW + 6);
      const pBg = this.add.graphics();
      pBg.fillStyle(gate.accentHex, 0.18);
      pBg.fillRoundedRect(px - pillW / 2, -pillH / 2, pillW, pillH, 10);
      pBg.lineStyle(2, gate.accentHex, 1);
      pBg.strokeRoundedRect(px - pillW / 2, -pillH / 2, pillW, pillH, 10);

      const pTitle = this.add
        .text(px, -pillH * 0.17, gate.title, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: L.isCompact ? '16px' : '19px',
          color: gate.darkCss,
        })
        .setOrigin(0.5);
      const pSub = this.add
        .text(px, pillH * 0.22, gate.subtitle, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: L.isCompact ? '10px' : '11px',
          color: '#3c4f4a',
        })
        .setOrigin(0.5);

      pillRow.add([pBg, pTitle, pSub]);
    });

    // Primary Start CTA button
    const btnW = L.isCompact ? 210 : 250;
    const btnH = L.isCompact ? 50 : 60;
    const startBtn = this.add.container(0, cardH * 0.31);
    const startBg = this.add.graphics();
    startBg.fillStyle(0x2d8a7e, 1);
    startBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 4, btnW, btnH, 16);
    startBg.fillStyle(0x4db6ac, 1);
    startBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
    startBg.lineStyle(3, 0xffffff, 0.9);
    startBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);

    const startLabel = this.add
      .text(0, 0, 'START SHIFT', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: L.isCompact ? '22px' : '26px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    startBtn.add([startBg, startLabel]);
    startBtn.setInteractive(
      new Phaser.Geom.Rectangle(-btnW / 2, -btnH / 2, btnW, btnH),
      Phaser.Geom.Rectangle.Contains
    );
    if (startBtn.input) startBtn.input.cursor = 'pointer';
    startBtn.on('pointerdown', () => this.startNewGame());

    // Also allow tapping anywhere on backdrop to start quickly on mobile
    dim.on('pointerdown', () => this.startNewGame());

    card.add([bg, title, subtitle, pillRow, startBtn]);
    this.titleOverlay.add([dim, card]);
  }

  private buildSummaryOverlay(): void {
    this.summaryOverlay.removeAll(true);
    const L = this.layout;
    const cx = L.width * 0.5;
    const cy = L.height * 0.5;

    const dim = this.add.rectangle(cx, cy, L.width, L.height, 0x1d2b28, 0.45);
    dim.setInteractive();

    const cardW = Math.min(L.width - 36, L.isCompact ? 450 : 510);
    const cardH = Math.min(L.height - 28, L.isCompact ? 290 : 360);

    const card = this.add.container(cx, cy);
    const bg = this.add.graphics();
    bg.fillStyle(0xfffaf0, 0.98);
    bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 24);
    bg.lineStyle(4, 0xf4b942, 1);
    bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 24);

    const accuracy =
      this.batchAttempts > 0
        ? Math.round((this.batchTotal / this.batchAttempts) * 100)
        : 100;

    const header = this.add
      .text(0, -cardH * 0.34, `SHIFT ${this.shiftNumber} COMPLETE!`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: L.isCompact ? '28px' : '36px',
        color: '#263834',
      })
      .setOrigin(0.5);

    const statsText = this.add
      .text(
        0,
        -cardH * 0.04,
        `Accuracy: ${accuracy}%\nFirst-Try Sorts: ${this.batchCorrectFirstTry} / ${this.batchTotal}\nBest Streak: x${this.bestStreak}   ·   Score: ${this.score}`,
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: L.isCompact ? '16px' : '20px',
          color: '#3c524c',
          align: 'center',
          lineSpacing: L.isCompact ? 6 : 10,
        }
      )
      .setOrigin(0.5);

    // Next Shift CTA
    const nextBtnW = L.isCompact ? 185 : 220;
    const nextBtnH = L.isCompact ? 48 : 56;
    const nextBtn = this.add.container(L.isCompact ? -68 : -84, cardH * 0.31);
    const nextBg = this.add.graphics();
    nextBg.fillStyle(0x4db6ac, 1);
    nextBg.fillRoundedRect(-nextBtnW / 2, -nextBtnH / 2, nextBtnW, nextBtnH, 14);
    nextBg.lineStyle(3, 0xffffff, 0.9);
    nextBg.strokeRoundedRect(-nextBtnW / 2, -nextBtnH / 2, nextBtnW, nextBtnH, 14);
    const nextLbl = this.add
      .text(0, 0, 'NEXT SHIFT →', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: L.isCompact ? '19px' : '22px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    nextBtn.add([nextBg, nextLbl]);
    nextBtn.setInteractive(
      new Phaser.Geom.Rectangle(-nextBtnW / 2, -nextBtnH / 2, nextBtnW, nextBtnH),
      Phaser.Geom.Rectangle.Contains
    );
    if (nextBtn.input) nextBtn.input.cursor = 'pointer';
    nextBtn.on('pointerdown', () => {
      foundryAudio.playUiClick();
      this.startShift(this.shiftNumber + 1);
    });

    // Replay Shift button
    const repBtnW = L.isCompact ? 120 : 140;
    const repBtn = this.add.container(L.isCompact ? 105 : 122, cardH * 0.31);
    const repBg = this.add.graphics();
    repBg.fillStyle(0xf4b942, 1);
    repBg.fillRoundedRect(-repBtnW / 2, -nextBtnH / 2, repBtnW, nextBtnH, 14);
    const repLbl = this.add
      .text(0, 0, 'REPLAY', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: L.isCompact ? '18px' : '20px',
        color: '#2c3539',
      })
      .setOrigin(0.5);
    repBtn.add([repBg, repLbl]);
    repBtn.setInteractive(
      new Phaser.Geom.Rectangle(-repBtnW / 2, -nextBtnH / 2, repBtnW, nextBtnH),
      Phaser.Geom.Rectangle.Contains
    );
    if (repBtn.input) repBtn.input.cursor = 'pointer';
    repBtn.on('pointerdown', () => {
      foundryAudio.playUiClick();
      this.startShift(this.shiftNumber);
    });

    card.add([bg, header, statsText, nextBtn, repBtn]);
    this.summaryOverlay.add([dim, card]);
  }

  public update(_time: number, delta: number): void {
    const clampedMs = Math.min(delta, 50);
    this.stepSimulation(clampedMs);
    this.pollHardwareGamepad();
  }

  public stepSimulation(dtMs: number): void {
    if (this.paused) return;
    const dt = dtMs / 1000;

    // Animate conveyor rollers and glowing chute energy even on title screen!
    const speed = this.screen === 'playing' ? this.shiftConfig.beltSpeed : 48;
    this.beltScroll += speed * dt;
    this.energyFlow = (this.energyFlow + dt * 0.95) % 1;

    // Decay gate glow pulses
    for (let i = 0; i < this.gateVisuals.length; i++) {
      if (this.gateVisuals[i].pulse > 0) {
        this.gateVisuals[i].pulse = Math.max(0, this.gateVisuals[i].pulse - dt * 2.4);
        this.redrawGateButton(i);
      }
    }

    if (this.screen === 'title') {
      this.titleDemoTimer += dtMs;
      if (this.titleDemoTimer >= 1800) {
        this.titleDemoTimer = 0;
        this.selectGate((this.selectedGateIndex + 1) % GATES.length, false);
      }
      this.drawBeltAndTracks();
      return;
    }

    this.drawBeltAndTracks();

    if (this.screen !== 'playing') return;

    // Subtle conveyor audio tick
    this.tickAccum += dtMs;
    if (this.tickAccum >= 620) {
      this.tickAccum = 0;
      if (this.crates.some((c) => c.state === 'belt')) {
        foundryAudio.playConveyorTick();
      }
    }

    // Spawn incoming crates
    this.spawnTimerMs -= dtMs;
    const activeCount = this.crates.length;
    if (this.spawnTimerMs <= 0 && this.wordQueue.length > 0 && activeCount < 3) {
      this.spawnNextCrate();
      this.spawnTimerMs = this.shiftConfig.spawnIntervalMs;
    } else if (activeCount === 0 && this.wordQueue.length > 0 && this.spawnTimerMs > 450) {
      // Keep pace snappy when belt is empty
      this.spawnTimerMs = 450;
    }

    // Spawn periodic jumbled memo slips
    this.memoTimerMs -= dtMs;
    if (this.memoTimerMs <= 0 && this.crates.length > 0) {
      this.spawnMemoSlip();
      this.memoTimerMs = this.shiftConfig.memoIntervalMs;
    }

    // Update crates
    const L = this.layout;
    for (const crate of this.crates.slice()) {
      crate.wobblePhase += dt * 6;

      if (crate.state === 'belt') {
        // Prevent crates from bumping into each other on the belt
        let blocked = false;
        const minGap = L.crateWidth * 1.06;
        for (const other of this.crates) {
          if (
            other !== crate &&
            other.state === 'belt' &&
            other.container.x > crate.container.x &&
            other.container.x - crate.container.x < minGap
          ) {
            blocked = true;
            break;
          }
        }
        if (!blocked) {
          crate.container.x += this.shiftConfig.beltSpeed * dt;
        }
        crate.container.y = L.beltY + Math.sin(crate.wobblePhase) * 1.4;

        if (crate.container.x >= L.diverterX) {
          this.routeCrateToGate(crate, this.selectedGateIndex);
        }
      } else if (crate.state === 'routed') {
        const gl = L.gates[crate.targetGateIndex];
        crate.routeProgress += dt * 3.1;
        const t = Phaser.Math.Clamp(crate.routeProgress, 0, 1);
        const eased = 1 - Math.pow(1 - t, 2);
        crate.container.x = Phaser.Math.Linear(crate.routeStartX, gl.entryX, eased);
        crate.container.y = Phaser.Math.Linear(crate.routeStartY, gl.y, eased);
        crate.container.setScale(1 - t * 0.12);

        if (t >= 1) {
          this.resolveCrateAtGate(crate);
        }
      } else if (crate.state === 'repair') {
        crate.repairProgress += dt * 1.35;
        const t = Phaser.Math.Clamp(crate.repairProgress, 0, 1);
        const arcHeight = L.isCompact ? 70 : 115;
        crate.container.x = Phaser.Math.Linear(crate.repairStartX, crate.repairEndX, t);
        crate.container.y =
          Phaser.Math.Linear(crate.repairStartY, crate.repairEndY, t) -
          Math.sin(t * Math.PI) * arcHeight;
        crate.container.setRotation(Math.sin(t * Math.PI * 2) * 0.22);

        if (t >= 1) {
          crate.state = 'belt';
          crate.container.setRotation(0);
          crate.container.setScale(1);
          crate.container.y = L.beltY;
          // Hide silly stamp once back on the belt so the player focuses on fixing the real singular noun
          this.time.delayedCall(650, () => {
            if (crate.sillyBadge && crate.sillyBadge.scene) {
              crate.sillyBadge.setVisible(false);
            }
          });
        }
      }
    }

    // Update falling jumbled memo slips
    for (const memo of this.memos.slice()) {
      memo.ageMs += dtMs;
      memo.swayPhase += dt * 3.2;

      if (memo.ageMs < 950) {
        const t = memo.ageMs / 950;
        const eased = 1 - Math.pow(1 - t, 3);
        memo.container.y = Phaser.Math.Linear(-90, memo.targetY, eased);
        memo.container.x = memo.targetX + Math.sin(memo.swayPhase) * 14 * (1 - t);
      } else if (memo.ageMs > memo.lifeMs - 700) {
        const fadeT = (memo.ageMs - (memo.lifeMs - 700)) / 700;
        memo.container.alpha = Math.max(0, 1 - fadeT);
        memo.container.y += dt * 45;
      }

      if (memo.ageMs >= memo.lifeMs) {
        memo.container.destroy();
        this.memos = this.memos.filter((m) => m !== memo);
      }
    }
  }

  private pollHardwareGamepad(): void {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads && pads[0];
    if (!pad) return;

    const pressed = pad.buttons.map((b) => Boolean(b && b.pressed));
    const justPressed = (idx: number) => pressed[idx] && !this.prevGamepadButtons[idx];

    if (this.screen === 'title' && (justPressed(0) || justPressed(9))) {
      this.startNewGame();
    } else if (this.screen === 'summary' && (justPressed(0) || justPressed(9))) {
      this.startShift(this.shiftNumber + 1);
    } else if (this.screen === 'playing') {
      const axisY = pad.axes[1] || 0;
      if (justPressed(12) || (axisY < -0.6 && this.prevGamepadAxisY >= -0.6)) {
        this.selectGate((this.selectedGateIndex + GATES.length - 1) % GATES.length, true);
      } else if (justPressed(13) || (axisY > 0.6 && this.prevGamepadAxisY <= 0.6)) {
        this.selectGate((this.selectedGateIndex + 1) % GATES.length, true);
      }
      if (justPressed(0)) {
        if (this.memos.length > 0) this.swatMemo(this.memos[0]);
        else this.fastRouteLeadCrate();
      }
      this.prevGamepadAxisY = axisY;
    }

    this.prevGamepadButtons = pressed;
  }

  private getSnapshot(): GameStateSnapshot {
    const activeCrates: ActiveCrateSnapshot[] = this.crates.map((c) => ({
      id: c.id,
      singular: c.entry.singular,
      plural: c.entry.plural,
      rule: c.entry.rule,
      x: Math.round(c.container.x),
      y: Math.round(c.container.y),
      state: c.state,
      needsRepair: c.needsRepair,
    }));

    return {
      screen: this.screen,
      score: this.score,
      highScore: this.highScore,
      lives: this.lives,
      streak: this.streak,
      bestStreak: this.bestStreak,
      shift: this.shiftNumber,
      batchDone: this.batchDone,
      batchTotal: this.batchTotal,
      batchCorrectFirstTry: this.batchCorrectFirstTry,
      batchAttempts: this.batchAttempts,
      selectedGate: GATES[this.selectedGateIndex].id,
      activeCrates,
      activeMemos: this.memos.length,
      muted: foundryAudio.isMuted(),
      player: {
        selectedGate: GATES[this.selectedGateIndex].id,
        selectedGateIndex: this.selectedGateIndex,
      },
    };
  }

  private registerWindowGame(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dtMs = (seconds * 1000) / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dtMs);
        }
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      selectGate(gate: RuleId | number): void {
        self.selectGate(gate, false);
      },
      startGame(): void {
        self.startNewGame();
      },
      nextShift(): void {
        self.startShift(self.shiftNumber + 1);
      },
      swatAllMemos(): number {
        return self.swatAllMemos();
      },
      spawnMemoNow(): void {
        self.spawnMemoSlip();
      },
    };
  }
}
