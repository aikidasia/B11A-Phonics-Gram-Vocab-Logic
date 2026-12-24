import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import {
  WORD_FAMILIES,
  getWaveDefinition,
} from '../data/wordFamilies';
import { ensureCrateIconTexture } from '../graphics/iconRenderer';
import { HarborAudio } from '../systems/audioSystem';
import type {
  BargeColorKey,
  GameScreen,
  GameStateSnapshot,
  WaveDefinition,
  WordItem,
} from '../types';

interface CrateEntity {
  id: number;
  wordItem: WordItem;
  isGold: boolean;
  state: 'conveyor' | 'held' | 'returning' | 'slotted';
  x: number;
  y: number;
  vx: number;
  vy: number;
  returnStartX: number;
  returnStartY: number;
  returnTargetX: number;
  returnTargetY: number;
  returnProgress: number;
  container: Phaser.GameObjects.Container;
  bgSprite: Phaser.GameObjects.Image;
  iconSprite: Phaser.GameObjects.Image;
  wordText: Phaser.GameObjects.Text;
  goldGlow?: Phaser.GameObjects.Arc;
}

interface BargeSlot {
  crate: CrateEntity | null;
  localX: number;
  localY: number;
}

interface BargeEntity {
  berth: number;
  colorKey: BargeColorKey;
  familyId: string;
  state: 'docked' | 'sailing_out' | 'sailing_in';
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  bobPhase: number;
  flashTimer: number;
  slots: BargeSlot[];
  container: Phaser.GameObjects.Container;
  shadowGfx: Phaser.GameObjects.Graphics;
  wakeGfx: Phaser.GameObjects.Graphics;
  hullSprite: Phaser.GameObjects.Image;
  slotsGfx: Phaser.GameObjects.Graphics;
  bannerBg: Phaser.GameObjects.Graphics;
  bannerText: Phaser.GameObjects.Text;
  countText: Phaser.GameObjects.Text;
  slottedContainer: Phaser.GameObjects.Container;
}

interface LayoutMetrics {
  w: number;
  h: number;
  hudHeight: number;
  dockTop: number;
  conveyorY: number;
  conveyorH: number;
  bargeY: number;
  bargeW: number;
  bargeH: number;
  bargeScale: number;
  berthX: [number, number, number];
  crateSize: number;
  magnetSize: number;
  isCompact: boolean;
}

const BARGE_COLORS: [BargeColorKey, BargeColorKey, BargeColorKey] = [
  'barge_red',
  'barge_blue',
  'barge_teal',
];

const SAVE_KEY = 'harbor_rhyme_hoist_v1';

export class HarborScene extends Phaser.Scene {
  private audio!: HarborAudio;

  // Game state
  private screen: GameScreen = 'title';
  private score = 0;
  private bestScore = 0;
  private streak = 0;
  private bestStreak = 0;
  private wave = 1;
  private waveDef: WaveDefinition = getWaveDefinition(1);
  private bargesCleared = 0;
  private waveBargesCleared = 0;
  private cratesSorted = 0;
  private foghorns = 0;
  private elapsed = 0;
  private spawnTimer = 0;
  private nextCrateId = 1;
  private conveyorScroll = 0;
  private paused = false;

  // Layout
  private layout!: LayoutMetrics;

  // World layers
  private waterTile!: Phaser.GameObjects.TileSprite;
  private waveHighlightGfx!: Phaser.GameObjects.Graphics;
  private dockTile!: Phaser.GameObjects.TileSprite;
  private dockDetailGfx!: Phaser.GameObjects.Graphics;
  private conveyorGfx!: Phaser.GameObjects.Graphics;
  private snapRingGfx!: Phaser.GameObjects.Graphics;
  private craneArmGfx!: Phaser.GameObjects.Graphics;
  private craneShadowGfx!: Phaser.GameObjects.Graphics;
  private magnetSprite!: Phaser.GameObjects.Image;
  private craneTrolleyGfx!: Phaser.GameObjects.Graphics;

  // Entities
  private barges: BargeEntity[] = [];
  private crates: CrateEntity[] = [];
  private heldCrate: CrateEntity | null = null;

  // Crane kinematics & pendulum sway
  private craneX = 640;
  private craneY = 360;
  private targetX = 640;
  private targetY = 360;
  private prevCraneX = 640;
  private prevCraneY = 360;
  private swayX = 0;
  private swayY = 0;
  private swayVelX = 0;
  private swayVelY = 0;
  private hoistHeight = 0; // 0 = low, 1 = hoisted high
  private isPointerDown = false;
  private grabDownX = 0;
  private grabDownY = 0;
  private grabbedThisPointer = false;
  private gamepadActionPrev = false;

  // Input keys
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW?: Phaser.Input.Keyboard.Key;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyS?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;
  private keySpace?: Phaser.Input.Keyboard.Key;
  private keyEnter?: Phaser.Input.Keyboard.Key;
  private keyM?: Phaser.Input.Keyboard.Key;

  // HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private scorePillGfx!: Phaser.GameObjects.Graphics;
  private scoreText!: Phaser.GameObjects.Text;
  private streakPillGfx!: Phaser.GameObjects.Graphics;
  private streakText!: Phaser.GameObjects.Text;
  private wavePillGfx!: Phaser.GameObjects.Graphics;
  private waveText!: Phaser.GameObjects.Text;
  private muteBtnContainer!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;

  // Feedback toast & wave banner
  private toastContainer!: Phaser.GameObjects.Container;
  private toastBg!: Phaser.GameObjects.Graphics;
  private toastText!: Phaser.GameObjects.Text;
  private toastTimer = 0;

  // Title overlay
  private titleContainer!: Phaser.GameObjects.Container;
  private titleBackdrop!: Phaser.GameObjects.Rectangle;
  private titleCardGfx!: Phaser.GameObjects.Graphics;
  private titleHeading!: Phaser.GameObjects.Text;
  private titleSub!: Phaser.GameObjects.Text;
  private titleSteps!: Phaser.GameObjects.Text;
  private titleControls!: Phaser.GameObjects.Text;
  private playBtnContainer!: Phaser.GameObjects.Container;
  private playBtnBg!: Phaser.GameObjects.Graphics;
  private playBtnLabel!: Phaser.GameObjects.Text;

  // Resize listener ref
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'HarborScene' });
  }

  public init(): void {
    this.screen = 'title';
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.wave = 1;
    this.waveDef = getWaveDefinition(1);
    this.bargesCleared = 0;
    this.waveBargesCleared = 0;
    this.cratesSorted = 0;
    this.foghorns = 0;
    this.elapsed = 0;
    this.spawnTimer = 0.4;
    this.nextCrateId = 1;
    this.conveyorScroll = 0;
    this.paused = false;
    this.barges = [];
    this.crates = [];
    this.heldCrate = null;
    this.isPointerDown = false;
    this.grabbedThisPointer = false;
    this.toastTimer = 0;
  }

  public preload(): void {
    this.load.image('harbor_water', 'assets/backgrounds/harbor_water.png');
    this.load.image('wooden_dock', 'assets/backgrounds/wooden_dock.png');
    this.load.image('barge_red', 'assets/sprites/barge_red.png');
    this.load.image('barge_blue', 'assets/sprites/barge_blue.png');
    this.load.image('barge_teal', 'assets/sprites/barge_teal.png');
    this.load.image('crate_wood', 'assets/sprites/crate_wood.png');
    this.load.image('crate_gold', 'assets/sprites/crate_gold.png');
    this.load.image('crane_magnet', 'assets/sprites/crane_magnet.png');
  }

  public create(): void {
    this.audio = new HarborAudio();
    void this.audio.preload();

    void loadState<{ bestScore: number }>(SAVE_KEY, { bestScore: 0 }).then((saved) => {
      if (saved && typeof saved.bestScore === 'number') {
        this.bestScore = Math.max(this.bestScore, saved.bestScore);
      }
    });

    this.layout = this.computeLayout(this.scale.width, this.scale.height);
    this.craneX = this.layout.w * 0.5;
    this.craneY = this.layout.dockTop - 16;
    this.targetX = this.craneX;
    this.targetY = this.craneY;
    this.prevCraneX = this.craneX;
    this.prevCraneY = this.craneY;

    this.buildWorld();
    this.buildBarges();
    this.buildCrane();
    this.buildHud();
    this.buildToast();
    this.buildTitleOverlay();
    this.bindInputs();

    // Spawn 2 starter crates on the belt so the harbor feels alive immediately
    this.spawnCrateAt(this.layout.w * 0.22, false);
    this.spawnCrateAt(this.layout.w * 0.52, false);

    this.applyLayout();

    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      if (!this.sys || !this.sys.isActive()) return;
      this.layout = this.computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
        this.onResizeBound = undefined;
      }
    });
  }

  private computeLayout(w: number, h: number): LayoutMetrics {
    const safeW = Math.max(320, w);
    const safeH = Math.max(300, h);
    const isCompact = safeH < 460 || safeW < 700;
    const hudHeight = Math.round(Phaser.Math.Clamp(safeH * 0.1, 46, 64));
    const dockTop = Math.round(safeH * (isCompact ? 0.65 : 0.67));
    const dockH = safeH - dockTop;
    const waterH = dockTop - hudHeight;

    const maxBargeWByWidth = safeW * 0.305;
    const maxBargeWByHeight = waterH * 1.48;
    const bargeW = Math.round(Phaser.Math.Clamp(Math.min(maxBargeWByWidth, maxBargeWByHeight), 116, 370));
    const bargeScale = bargeW / 512;
    const bargeH = Math.round(256 * bargeScale);
    const bargeY = Math.round(hudHeight + waterH * 0.55);

    const crateSize = Math.round(
      Phaser.Math.Clamp(Math.min(safeW * 0.088, dockH * 0.64, bargeW * 0.3), 56, 102),
    );
    const conveyorH = Math.round(crateSize * 1.16);
    const conveyorY = Math.round(dockTop + dockH * 0.54);
    const magnetSize = Math.round(Phaser.Math.Clamp(crateSize * 0.68, 42, 68));

    const berthX: [number, number, number] = [
      Math.round(safeW * 0.175),
      Math.round(safeW * 0.5),
      Math.round(safeW * 0.825),
    ];

    return {
      w: safeW,
      h: safeH,
      hudHeight,
      dockTop,
      conveyorY,
      conveyorH,
      bargeY,
      bargeW,
      bargeH,
      bargeScale,
      berthX,
      crateSize,
      magnetSize,
      isCompact,
    };
  }

  private buildWorld(): void {
    this.waterTile = this.add
      .tileSprite(0, 0, this.layout.w, this.layout.h, 'harbor_water')
      .setOrigin(0, 0)
      .setDepth(0);

    this.waveHighlightGfx = this.add.graphics().setDepth(2);

    this.dockTile = this.add
      .tileSprite(0, this.layout.dockTop, this.layout.w, this.layout.h - this.layout.dockTop, 'wooden_dock')
      .setOrigin(0, 0)
      .setDepth(10);

    this.dockDetailGfx = this.add.graphics().setDepth(12);
    this.conveyorGfx = this.add.graphics().setDepth(14);
    this.snapRingGfx = this.add.graphics().setDepth(32);
  }

  private buildBarges(): void {
    this.barges = [];
    for (let i = 0; i < 3; i++) {
      const familyId = this.waveDef.families[i];
      const barge = this.createBargeEntity(i, BARGE_COLORS[i], familyId);
      this.barges.push(barge);
    }
  }

  private createBargeEntity(
    berth: number,
    colorKey: BargeColorKey,
    familyId: string,
  ): BargeEntity {
    const container = this.add.container(0, 0).setDepth(18);
    const shadowGfx = this.add.graphics();
    const wakeGfx = this.add.graphics();
    const hullSprite = this.add.image(0, 0, colorKey).setOrigin(0.5, 0.5);
    const slotsGfx = this.add.graphics();
    const slottedContainer = this.add.container(0, 0);
    const bannerBg = this.add.graphics();
    const bannerText = this.add
      .text(0, 0, familyId, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '28px',
        color: '#ffffff',
        stroke: '#162436',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5);

    const countText = this.add
      .text(0, 0, '0/3', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '15px',
        color: '#fef08a',
        stroke: '#162436',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);

    container.add([
      shadowGfx,
      wakeGfx,
      hullSprite,
      slotsGfx,
      slottedContainer,
      bannerBg,
      bannerText,
      countText,
    ]);

    const slots: BargeSlot[] = [
      { crate: null, localX: -0.23, localY: 0.06 },
      { crate: null, localX: 0, localY: 0.06 },
      { crate: null, localX: 0.23, localY: 0.06 },
    ];

    return {
      berth,
      colorKey,
      familyId,
      state: 'docked',
      baseX: this.layout.berthX[berth],
      baseY: this.layout.bargeY,
      x: this.layout.berthX[berth],
      y: this.layout.bargeY,
      bobPhase: berth * 2.1,
      flashTimer: 0,
      slots,
      container,
      shadowGfx,
      wakeGfx,
      hullSprite,
      slotsGfx,
      bannerBg,
      bannerText,
      countText,
      slottedContainer,
    };
  }

  private buildCrane(): void {
    this.craneShadowGfx = this.add.graphics().setDepth(35);
    this.craneArmGfx = this.add.graphics().setDepth(45);
    this.craneTrolleyGfx = this.add.graphics().setDepth(46);
    this.magnetSprite = this.add
      .image(this.craneX, this.craneY, 'crane_magnet')
      .setOrigin(0.5, 0.5)
      .setDepth(55);
  }

  private buildHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(100);

    this.scorePillGfx = this.add.graphics();
    this.scoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '20px',
        color: '#ffffff',
        stroke: '#102133',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);

    this.streakPillGfx = this.add.graphics();
    this.streakText = this.add
      .text(0, 0, 'STREAK 0', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '19px',
        color: '#fde047',
        stroke: '#102133',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);

    this.wavePillGfx = this.add.graphics();
    this.waveText = this.add
      .text(0, 0, 'SHIFT 1  •  0/3 BARGES', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '16px',
        color: '#e0f2fe',
        stroke: '#102133',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);

    // Mute button (44x44 minimum tap target)
    this.muteBtnContainer = this.add.container(0, 0);
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, 'SFX ON', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '15px',
        color: '#ffffff',
      })
      .setOrigin(0.5, 0.5);
    this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText]);
    this.muteBtnContainer.setSize(82, 44);
    this.muteBtnContainer.setInteractive({ useHandCursor: true });
    this.muteBtnContainer.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      const muted = this.audio.toggleMute();
      this.refreshHudText();
      if (!muted) {
        this.audio.playSfx('click');
      }
    });

    this.hudContainer.add([
      this.scorePillGfx,
      this.scoreText,
      this.streakPillGfx,
      this.streakText,
      this.wavePillGfx,
      this.waveText,
      this.muteBtnContainer,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
    this.refreshHudText();
  }

  private buildToast(): void {
    this.toastContainer = this.add.container(0, 0).setDepth(130).setVisible(false);
    this.toastBg = this.add.graphics();
    this.toastText = this.add
      .text(0, 0, '', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '18px',
        color: '#ffffff',
        stroke: '#102133',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);
    this.toastContainer.add([this.toastBg, this.toastText]);
    this.toastContainer.setScrollFactor(0, 0, true);
  }

  private buildTitleOverlay(): void {
    this.titleContainer = this.add.container(0, 0).setDepth(200);

    this.titleBackdrop = this.add
      .rectangle(0, 0, this.layout.w, this.layout.h, 0x0b253d, 0.45)
      .setOrigin(0, 0)
      .setInteractive();

    this.titleCardGfx = this.add.graphics();

    this.titleHeading = this.add
      .text(0, 0, 'HARBOR RHYME HOIST', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '44px',
        color: '#fde047',
        stroke: '#10253a',
        strokeThickness: 7,
      })
      .setOrigin(0.5, 0.5);

    this.titleSub = this.add
      .text(0, 0, 'Load the cargo barges with rhyming word crates!', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '18px',
        color: '#e0f2fe',
      })
      .setOrigin(0.5, 0.5);

    this.titleSteps = this.add
      .text(
        0,
        0,
        '1. Grab a crate   •   2. Match the ending rhyme   •   3. Watch out for look-alikes!',
        {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '15px',
          color: '#fef9c3',
          align: 'center',
        },
      )
      .setOrigin(0.5, 0.5);

    const isTouch =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(pointer: coarse)').matches;

    this.titleControls = this.add
      .text(
        0,
        0,
        isTouch
          ? 'Drag crates to barges  •  or Tap crate, then Tap barge'
          : 'Drag or Click crates & barges  •  or Move with WASD / Arrows + Space',
        {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '14px',
          color: '#bae6fd',
          align: 'center',
        },
      )
      .setOrigin(0.5, 0.5);

    this.playBtnContainer = this.add.container(0, 0);
    this.playBtnBg = this.add.graphics();
    this.playBtnLabel = this.add
      .text(0, 0, 'PLAY', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '30px',
        color: '#10253a',
      })
      .setOrigin(0.5, 0.5);
    this.playBtnContainer.add([this.playBtnBg, this.playBtnLabel]);
    this.playBtnContainer.setSize(200, 58);
    this.playBtnContainer.setInteractive({ useHandCursor: true });

    const triggerStart = () => {
      if (this.screen !== 'title') return;
      this.startGame();
    };

    this.playBtnContainer.on('pointerdown', triggerStart);
    this.titleBackdrop.on('pointerdown', triggerStart);

    this.titleContainer.add([
      this.titleBackdrop,
      this.titleCardGfx,
      this.titleHeading,
      this.titleSub,
      this.titleSteps,
      this.titleControls,
      this.playBtnContainer,
    ]);
    this.titleContainer.setScrollFactor(0, 0, true);
  }

  private bindInputs(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
      this.keyM = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);

      this.keySpace.on('down', () => {
        if (this.screen === 'title') {
          this.startGame();
        } else if (this.screen === 'playing') {
          this.handleGrabOrDropAction();
        }
      });

      this.keyEnter.on('down', () => {
        if (this.screen === 'title') {
          this.startGame();
        } else if (this.screen === 'playing') {
          this.handleGrabOrDropAction();
        }
      });

      this.keyM.on('down', () => {
        this.audio.toggleMute();
        this.refreshHudText();
      });
    }

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      this.setCraneTarget(pointer.x, pointer.y);
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      // Ignore clicks on top HUD mute button area
      if (pointer.y < this.layout.hudHeight + 8 && pointer.x > this.layout.w - 110) {
        return;
      }
      this.audio.unlockAndStartBgm();
      this.isPointerDown = true;
      this.grabDownX = pointer.x;
      this.grabDownY = pointer.y;
      this.grabbedThisPointer = false;
      this.setCraneTarget(pointer.x, pointer.y);

      if (!this.heldCrate) {
        // Snap immediately to crate if tapped near one
        const crate = this.findNearestGrabbableCrate(pointer.x, pointer.y, this.layout.crateSize * 1.05);
        if (crate) {
          this.craneX = Phaser.Math.Linear(this.craneX, crate.x, 0.55);
          this.craneY = Phaser.Math.Linear(this.craneY, crate.y, 0.55);
          this.grabCrate(crate);
          this.grabbedThisPointer = true;
        }
      } else {
        // Already holding a crate via tap-to-grab: tap a barge or dock to drop!
        const barge = this.findBargeAt(pointer.x, pointer.y, 26);
        if (barge) {
          this.craneX = barge.x;
          this.craneY = barge.y;
          this.targetX = barge.x;
          this.targetY = barge.y;
          this.dropHeldCrateOnBarge(barge);
        } else if (pointer.y >= this.layout.dockTop - 16) {
          this.returnHeldCrateToConveyor();
        }
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.isPointerDown) return;
      this.isPointerDown = false;
      if (this.screen !== 'playing') return;

      const dragDist = Phaser.Math.Distance.Between(
        this.grabDownX,
        this.grabDownY,
        pointer.x,
        pointer.y,
      );

      // If player grabbed on this press and dragged it somewhere, drop on release!
      if (this.heldCrate && this.grabbedThisPointer && dragDist > 26) {
        const barge = this.findBargeAt(pointer.x, pointer.y, 28);
        if (barge) {
          this.dropHeldCrateOnBarge(barge);
        } else {
          this.returnHeldCrateToConveyor();
        }
      }
      this.grabbedThisPointer = false;
    });
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('click');
    this.screen = 'playing';
    this.titleContainer.setVisible(false);
    this.showToast('Hoist crates to the matching rhyming barge!', 0x0284c7, 2.8);
  }

  public restartGame(): void {
    this.scene.restart();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  private applyLayout(): void {
    const L = this.layout;

    // Water & Dock
    this.waterTile.setPosition(0, 0).setSize(L.w, L.h);
    this.dockTile.setPosition(0, L.dockTop).setSize(L.w, L.h - L.dockTop);

    // Draw wooden pier bumper beam & bollards
    this.dockDetailGfx.clear();
    // Shoreline shadow on water
    this.dockDetailGfx.fillStyle(0x0b3b52, 0.35);
    this.dockDetailGfx.fillRect(0, L.dockTop - 10, L.w, 12);
    // Foam edge
    this.dockDetailGfx.fillStyle(0xe0f7ff, 0.55);
    this.dockDetailGfx.fillRect(0, L.dockTop - 4, L.w, 4);
    // Heavy timber cap beam
    this.dockDetailGfx.fillStyle(0x6d4222, 1);
    this.dockDetailGfx.fillRect(0, L.dockTop, L.w, 14);
    this.dockDetailGfx.fillStyle(0x8c572f, 1);
    this.dockDetailGfx.fillRect(0, L.dockTop + 2, L.w, 6);
    this.dockDetailGfx.lineStyle(2, 0x3f230f, 0.8);
    this.dockDetailGfx.lineBetween(0, L.dockTop + 14, L.w, L.dockTop + 14);

    // Mooring bollards
    const bollardCount = 5;
    for (let i = 0; i < bollardCount; i++) {
      const bx = L.w * (0.08 + i * 0.21);
      const by = L.dockTop + 10;
      this.dockDetailGfx.fillStyle(0x334155, 1);
      this.dockDetailGfx.fillCircle(bx, by, 9);
      this.dockDetailGfx.lineStyle(2, 0x0f172a, 1);
      this.dockDetailGfx.strokeCircle(bx, by, 9);
      this.dockDetailGfx.fillStyle(0x94a3b8, 1);
      this.dockDetailGfx.fillCircle(bx - 2, by - 2, 3);
    }

    // Barges layout
    for (const barge of this.barges) {
      barge.baseX = L.berthX[barge.berth];
      barge.baseY = L.bargeY;
      if (barge.state === 'docked') {
        barge.x = barge.baseX;
        barge.y = barge.baseY;
      }
      this.layoutBargeVisuals(barge);
    }

    // Crates layout
    for (const crate of this.crates) {
      this.layoutCrateVisuals(crate);
      if (crate.state === 'conveyor') {
        crate.y = L.conveyorY;
      }
    }

    // Magnet sprite scale
    this.magnetSprite.setScale(L.magnetSize / 256);

    // Clamp crane inside bounds
    this.craneX = Phaser.Math.Clamp(this.craneX, 40, L.w - 40);
    this.craneY = Phaser.Math.Clamp(this.craneY, L.hudHeight + 24, L.h - 24);
    this.targetX = Phaser.Math.Clamp(this.targetX, 40, L.w - 40);
    this.targetY = Phaser.Math.Clamp(this.targetY, L.hudHeight + 24, L.h - 24);

    this.layoutHud();
    this.layoutTitleOverlay();
    this.drawConveyorBelt();
    this.drawCraneVisuals();
  }

  private layoutBargeVisuals(barge: BargeEntity): void {
    const L = this.layout;
    barge.hullSprite.setScale(L.bargeScale);

    // Water shadow
    barge.shadowGfx.clear();
    barge.shadowGfx.fillStyle(0x09374f, 0.32);
    barge.shadowGfx.fillRoundedRect(
      -L.bargeW * 0.48,
      -L.bargeH * 0.36 + 10,
      L.bargeW * 0.96,
      L.bargeH * 0.82,
      26,
    );

    // Draw 3 cargo slots on deck
    barge.slotsGfx.clear();
    const slotSize = Math.round(L.crateSize * 0.84);
    const slotY = Math.round(L.bargeH * 0.06);
    const slotSpacing = Math.round(L.bargeW * 0.245);

    for (let s = 0; s < 3; s++) {
      const sx = (s - 1) * slotSpacing;
      barge.slots[s].localX = sx;
      barge.slots[s].localY = slotY;

      barge.slotsGfx.fillStyle(0x3b2412, 0.28);
      barge.slotsGfx.fillRoundedRect(
        sx - slotSize * 0.5,
        slotY - slotSize * 0.5,
        slotSize,
        slotSize,
        8,
      );
      barge.slotsGfx.lineStyle(2.5, 0xfef3c7, 0.72);
      barge.slotsGfx.strokeRoundedRect(
        sx - slotSize * 0.5,
        slotY - slotSize * 0.5,
        slotSize,
        slotSize,
        8,
      );

      const slotted = barge.slots[s].crate;
      if (slotted) {
        slotted.container.setPosition(sx, slotY);
        slotted.container.setScale(0.82);
      }
    }

    // Rime banner at upper bow
    const family = WORD_FAMILIES[barge.familyId];
    const bannerW = Math.round(Phaser.Math.Clamp(L.bargeW * 0.62, 114, 184));
    const bannerH = L.isCompact ? 34 : 42;
    const bannerY = Math.round(-L.bargeH * 0.44);

    barge.bannerBg.clear();
    barge.bannerBg.fillStyle(0x0f1f33, 0.45);
    barge.bannerBg.fillRoundedRect(-bannerW / 2 + 2, bannerY - bannerH / 2 + 4, bannerW, bannerH, 12);
    barge.bannerBg.fillStyle(family ? family.accentColor : 0x2563eb, 1);
    barge.bannerBg.fillRoundedRect(-bannerW / 2, bannerY - bannerH / 2, bannerW, bannerH, 12);
    barge.bannerBg.lineStyle(3, 0xffffff, 0.95);
    barge.bannerBg.strokeRoundedRect(-bannerW / 2, bannerY - bannerH / 2, bannerW, bannerH, 12);

    const fontSize = L.isCompact ? 22 : 28;
    barge.bannerText
      .setText(barge.familyId)
      .setFontSize(fontSize)
      .setPosition(-18, bannerY);

    const filledCount = barge.slots.filter((sl) => sl.crate !== null).length;
    barge.countText
      .setText(`${filledCount}/3`)
      .setFontSize(L.isCompact ? 13 : 15)
      .setPosition(bannerW / 2 - 22, bannerY);

    barge.container.setPosition(barge.x, barge.y);
  }

  private layoutCrateVisuals(crate: CrateEntity): void {
    const size = this.layout.crateSize;
    crate.bgSprite.setScale(size / 256);

    const iconSize = size * 0.42;
    crate.iconSprite.setDisplaySize(iconSize, iconSize);
    crate.iconSprite.setPosition(0, -size * 0.14);

    const fontPx = Math.round(Phaser.Math.Clamp(size * 0.2, 13, 20));
    crate.wordText.setFontSize(fontPx);
    crate.wordText.setPosition(0, size * 0.24);

    if (crate.goldGlow) {
      crate.goldGlow.setRadius(size * 0.56);
    }
  }

  private layoutHud(): void {
    const L = this.layout;
    const cy = Math.round(L.hudHeight * 0.52);
    const pillH = L.isCompact ? 34 : 40;
    const leftSafe = L.w < 920 ? 54 : 18;

    // Score pill (left)
    const scoreW = L.isCompact ? 118 : 146;
    const scoreX = leftSafe + scoreW / 2;
    this.drawHudPill(this.scorePillGfx, scoreX, cy, scoreW, pillH, 0x102a43, 0x38bdf8);
    this.scoreText.setFontSize(L.isCompact ? 16 : 20).setPosition(scoreX, cy);

    // Streak pill (next to score)
    const streakW = L.isCompact ? 108 : 132;
    const streakX = scoreX + scoreW / 2 + 10 + streakW / 2;
    this.drawHudPill(this.streakPillGfx, streakX, cy, streakW, pillH, 0x102a43, 0xfacc15);
    this.streakText.setFontSize(L.isCompact ? 15 : 19).setPosition(streakX, cy);

    // Mute button (far right)
    const muteW = 82;
    const muteH = Math.max(44, pillH);
    const muteX = L.w - 14 - muteW / 2;
    this.muteBtnContainer.setPosition(muteX, cy);
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(0x102a43, 0.9);
    this.muteBtnBg.fillRoundedRect(-muteW / 2, -muteH / 2, muteW, muteH, 12);
    this.muteBtnBg.lineStyle(2.5, 0x7dd3fc, 0.9);
    this.muteBtnBg.strokeRoundedRect(-muteW / 2, -muteH / 2, muteW, muteH, 12);

    // Wave / Shift progress pill (centered in remaining space)
    const rightLimit = muteX - muteW / 2 - 12;
    const leftLimit = streakX + streakW / 2 + 12;
    const availW = rightLimit - leftLimit;
    const waveW = Math.round(Phaser.Math.Clamp(availW, 140, 260));
    const waveX = Math.round((leftLimit + rightLimit) / 2);
    this.drawHudPill(this.wavePillGfx, waveX, cy, waveW, pillH, 0x102a43, 0x5eead4);
    this.waveText.setFontSize(L.isCompact ? 13 : 16).setPosition(waveX, cy);

    // Toast position: sit cleanly below HUD on desktop, or along shoreline gap on compact mobile so it never overlaps the center barge banner
    this.toastText.setFontSize(L.isCompact ? 15 : 18);
    this.toastContainer.setPosition(
      L.w * 0.5,
      L.isCompact ? L.dockTop - 16 : L.hudHeight + 28,
    );
  }

  private drawHudPill(
    gfx: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    w: number,
    h: number,
    fill: number,
    stroke: number,
  ): void {
    gfx.clear();
    gfx.fillStyle(fill, 0.88);
    gfx.fillRoundedRect(cx - w / 2, cy - h / 2, w, h, 14);
    gfx.lineStyle(2.5, stroke, 0.9);
    gfx.strokeRoundedRect(cx - w / 2, cy - h / 2, w, h, 14);
  }

  private layoutTitleOverlay(): void {
    const L = this.layout;
    this.titleBackdrop.setPosition(0, 0).setSize(L.w, L.h);

    const cardW = Math.round(Phaser.Math.Clamp(L.w * 0.78, 300, 660));
    const cardH = Math.round(Phaser.Math.Clamp(L.h * 0.68, 250, 360));
    const cx = L.w * 0.5;
    const cy = L.h * 0.5;

    this.titleCardGfx.clear();
    this.titleCardGfx.fillStyle(0x091d30, 0.5);
    this.titleCardGfx.fillRoundedRect(cx - cardW / 2 + 6, cy - cardH / 2 + 8, cardW, cardH, 26);
    this.titleCardGfx.fillStyle(0x133858, 0.95);
    this.titleCardGfx.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 26);
    this.titleCardGfx.lineStyle(4, 0xfde047, 1);
    this.titleCardGfx.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 26);

    const headingSize = L.isCompact ? 30 : 44;
    this.titleHeading
      .setFontSize(headingSize)
      .setPosition(cx, cy - cardH * 0.31);

    this.titleSub
      .setFontSize(L.isCompact ? 15 : 19)
      .setWordWrapWidth(cardW - 44)
      .setPosition(cx, cy - cardH * 0.13);

    this.titleSteps
      .setFontSize(L.isCompact ? 13 : 15)
      .setWordWrapWidth(cardW - 44)
      .setPosition(cx, cy + cardH * 0.02);

    this.titleControls
      .setFontSize(L.isCompact ? 12 : 14)
      .setWordWrapWidth(cardW - 44)
      .setPosition(cx, cy + cardH * 0.16);

    const btnW = L.isCompact ? 176 : 210;
    const btnH = L.isCompact ? 50 : 58;
    const btnY = cy + cardH * 0.34;
    this.playBtnContainer.setPosition(cx, btnY).setSize(btnW, btnH);
    this.playBtnBg.clear();
    this.playBtnBg.fillStyle(0xca8a04, 1);
    this.playBtnBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 5, btnW, btnH, 16);
    this.playBtnBg.fillStyle(0xfacc15, 1);
    this.playBtnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
    this.playBtnBg.lineStyle(3, 0xffffff, 0.95);
    this.playBtnBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
    this.playBtnLabel.setFontSize(L.isCompact ? 26 : 30);
  }

  private refreshHudText(): void {
    this.scoreText.setText(`SCORE ${this.score}`);
    this.streakText.setText(this.streak >= 2 ? `STREAK ${this.streak}x` : `STREAK ${this.streak}`);
    this.waveText.setText(
      `SHIFT ${this.wave}  •  ${this.waveBargesCleared}/${this.waveDef.bargesToClear} BARGES`,
    );
    this.muteBtnText.setText(this.audio?.isMuted() ? 'MUTED' : 'SFX ON');
  }

  private showToast(message: string, bgColor: number, duration = 2.0): void {
    this.toastText.setText(message);
    const padX = 24;
    const padY = 10;
    const tw = Math.max(180, this.toastText.width + padX * 2);
    const th = this.toastText.height + padY * 2;
    this.toastBg.clear();
    this.toastBg.fillStyle(bgColor, 0.94);
    this.toastBg.fillRoundedRect(-tw / 2, -th / 2, tw, th, 14);
    this.toastBg.lineStyle(2.5, 0xffffff, 0.9);
    this.toastBg.strokeRoundedRect(-tw / 2, -th / 2, tw, th, 14);
    this.toastContainer.setVisible(true).setAlpha(1);
    this.toastTimer = duration;
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const label = this.add
      .text(x, y, text, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: this.layout.isCompact ? '22px' : '28px',
        color,
        stroke: '#10253a',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(120);

    this.tweens.add({
      targets: label,
      y: y - 54,
      alpha: 0,
      scale: 1.15,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  private spawnCelebrationBurst(x: number, y: number, count: number, palette: number[]): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.2, 0.2);
      const speed = Phaser.Math.FloatBetween(55, 165);
      const color = palette[i % palette.length];
      const p = this.add
        .circle(x, y, Phaser.Math.Between(4, 8), color)
        .setDepth(115);

      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * speed,
        y: y + Math.sin(angle) * speed,
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(500, 850),
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private pickNextWordItem(): { wordItem: WordItem; isGold: boolean } {
    const activeFamilies = this.barges
      .filter((b) => b.state === 'docked')
      .map((b) => b.familyId);
    const poolIds = activeFamilies.length > 0 ? activeFamilies : this.waveDef.families;

    // Decide whether to spawn a tricky look-alike / near-rhyme decoy
    const wantDecoy = Math.random() < this.waveDef.decoyChance;
    if (wantDecoy) {
      const decoyPool: WordItem[] = [];
      for (const fid of poolIds) {
        const fam = WORD_FAMILIES[fid];
        if (fam) decoyPool.push(...fam.decoys);
      }
      if (decoyPool.length > 0) {
        const chosen = Phaser.Utils.Array.GetRandom(decoyPool);
        return { wordItem: chosen, isGold: false };
      }
    }

    // Otherwise pick a valid rhyming word for one of the active barges (preferring barges with open slots)
    const openBarges = this.barges.filter(
      (b) => b.state === 'docked' && b.slots.some((s) => s.crate === null),
    );
    const chosenFamilyId =
      openBarges.length > 0
        ? Phaser.Utils.Array.GetRandom(openBarges).familyId
        : Phaser.Utils.Array.GetRandom(poolIds);

    const fam = WORD_FAMILIES[chosenFamilyId] || WORD_FAMILIES['-ight'];
    const wordItem = Phaser.Utils.Array.GetRandom(fam.words);
    const isGold = Math.random() < this.waveDef.goldChance;
    return { wordItem, isGold };
  }

  private spawnCrateAt(x: number, allowGold = true): void {
    // Avoid overlapping existing conveyor crates
    const minSpacing = this.layout.crateSize * 1.25;
    for (const c of this.crates) {
      if (c.state === 'conveyor' && Math.abs(c.x - x) < minSpacing) {
        return;
      }
    }

    const picked = this.pickNextWordItem();
    const isGold = allowGold && picked.isGold;
    const iconTexKey = ensureCrateIconTexture(this, picked.wordItem.icon);

    const container = this.add.container(x, this.layout.conveyorY).setDepth(26);
    const bgSprite = this.add
      .image(0, 0, isGold ? 'crate_gold' : 'crate_wood')
      .setOrigin(0.5, 0.5);
    const iconSprite = this.add.image(0, 0, iconTexKey).setOrigin(0.5, 0.5);
    const wordText = this.add
      .text(0, 0, picked.wordItem.word, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '18px',
        color: '#172536',
        backgroundColor: '#fffbeb',
        padding: { left: 6, right: 6, top: 2, bottom: 2 },
      })
      .setOrigin(0.5, 0.5);

    let goldGlow: Phaser.GameObjects.Arc | undefined;
    if (isGold) {
      goldGlow = this.add.circle(0, 0, this.layout.crateSize * 0.56, 0xfde047, 0.22);
      container.add(goldGlow);
    }

    container.add([bgSprite, iconSprite, wordText]);

    const crate: CrateEntity = {
      id: this.nextCrateId++,
      wordItem: picked.wordItem,
      isGold,
      state: 'conveyor',
      x,
      y: this.layout.conveyorY,
      vx: 0,
      vy: 0,
      returnStartX: x,
      returnStartY: this.layout.conveyorY,
      returnTargetX: x,
      returnTargetY: this.layout.conveyorY,
      returnProgress: 0,
      container,
      bgSprite,
      iconSprite,
      wordText,
      goldGlow,
    };

    this.layoutCrateVisuals(crate);
    this.crates.push(crate);
  }

  private setCraneTarget(x: number, y: number): void {
    this.targetX = Phaser.Math.Clamp(x, 36, this.layout.w - 36);
    this.targetY = Phaser.Math.Clamp(y, this.layout.hudHeight + 24, this.layout.h - 20);
  }

  private findNearestGrabbableCrate(x: number, y: number, radius: number): CrateEntity | null {
    let best: CrateEntity | null = null;
    let bestDist = radius;
    for (const c of this.crates) {
      if (c.state !== 'conveyor') continue;
      const d = Phaser.Math.Distance.Between(x, y, c.x, c.y);
      if (d <= bestDist) {
        bestDist = d;
        best = c;
      }
    }
    return best;
  }

  private findBargeAt(x: number, y: number, pad = 16): BargeEntity | null {
    const halfW = this.layout.bargeW * 0.5 + pad;
    const halfH = this.layout.bargeH * 0.5 + pad;
    for (const b of this.barges) {
      if (b.state !== 'docked') continue;
      if (Math.abs(x - b.x) <= halfW && Math.abs(y - b.y) <= halfH) {
        return b;
      }
    }
    return null;
  }

  private handleGrabOrDropAction(): void {
    this.audio.unlockAndStartBgm();
    if (!this.heldCrate) {
      const hookX = this.craneX + this.swayX;
      const hookY = this.craneY + this.swayY;
      const crate = this.findNearestGrabbableCrate(hookX, hookY, this.layout.crateSize * 1.05);
      if (crate) {
        this.grabCrate(crate);
      }
    } else {
      const hookX = this.craneX + this.swayX;
      const hookY = this.craneY + this.swayY;
      const barge = this.findBargeAt(hookX, hookY, 28);
      if (barge) {
        this.dropHeldCrateOnBarge(barge);
      } else {
        this.returnHeldCrateToConveyor();
      }
    }
  }

  private grabCrate(crate: CrateEntity): void {
    crate.state = 'held';
    crate.container.setDepth(50);
    this.heldCrate = crate;
    this.audio.playSfx('grab');
    this.audio.vibrate(14);
    this.tweens.add({
      targets: crate.container,
      scale: 1.08,
      duration: 110,
      ease: 'Back.easeOut',
    });
  }

  private returnHeldCrateToConveyor(): void {
    if (!this.heldCrate) return;
    const crate = this.heldCrate;
    this.heldCrate = null;
    crate.state = 'returning';
    crate.container.setDepth(28);
    crate.returnStartX = crate.x;
    crate.returnStartY = crate.y;
    crate.returnTargetX = Phaser.Math.Clamp(crate.x, 70, this.layout.w - 90);
    crate.returnTargetY = this.layout.conveyorY;
    crate.returnProgress = 0;
    this.audio.playSfx('drop');
  }

  private dropHeldCrateOnBarge(barge: BargeEntity): void {
    if (!this.heldCrate) return;
    const crate = this.heldCrate;
    const openSlot = barge.slots.find((s) => s.crate === null);
    if (!openSlot) {
      this.returnHeldCrateToConveyor();
      return;
    }

    const isMatch = crate.wordItem.familyId === barge.familyId;
    if (isMatch) {
      // CLEAN RHYME MATCH!
      this.heldCrate = null;
      crate.state = 'slotted';
      openSlot.crate = crate;
      this.cratesSorted += 1;
      this.streak += 1;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;

      const mult = Math.min(4, 1 + Math.floor((this.streak - 1) / 3));
      const basePts = crate.isGold ? 200 : 100;
      const earned = basePts * mult;
      this.score += earned;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        void saveState(SAVE_KEY, { bestScore: this.bestScore });
      }

      // Reparent crate onto barge deck so it bobs & sails with the barge
      barge.slottedContainer.add(crate.container);
      crate.container.setPosition(openSlot.localX, openSlot.localY);
      crate.container.setScale(0.6);
      this.tweens.add({
        targets: crate.container,
        scale: 0.82,
        duration: 180,
        ease: 'Back.easeOut',
      });

      this.audio.playSfx(crate.isGold ? 'gold' : 'match', 1 + Math.min(0.24, this.streak * 0.03));
      this.audio.vibrate(20);

      const worldX = barge.x + openSlot.localX;
      const worldY = barge.y + openSlot.localY;
      this.spawnCelebrationBurst(
        worldX,
        worldY,
        crate.isGold ? 16 : 10,
        crate.isGold ? [0xfde047, 0xf59e0b, 0xffffff] : [0x4ade80, 0x38bdf8, 0xfde047],
      );
      this.spawnFloatingText(
        worldX,
        worldY - 18,
        crate.isGold ? `+${earned} GOLD!` : `+${earned}`,
        crate.isGold ? '#fde047' : '#86efac',
      );

      this.layoutBargeVisuals(barge);
      this.refreshHudText();

      // Check if barge is completely loaded (Whole-Barge Clearing Bonus!)
      if (barge.slots.every((s) => s.crate !== null)) {
        this.triggerBargeClear(barge);
      }
    } else {
      // FOGHORN PENALTY — near-rhyme, look-alike, or wrong barge!
      this.foghorns += 1;
      this.streak = 0;
      this.refreshHudText();
      this.audio.playSfx('foghorn');
      this.audio.vibrate(45);

      barge.flashTimer = 0.45;
      barge.hullSprite.setTint(0xff4444).setTintMode(Phaser.TintModes.FILL);
      this.cameras.main.shake(180, 0.005);

      const note =
        crate.wordItem.decoyNote ||
        `"${crate.wordItem.word}" doesn't rhyme with ${barge.familyId}!`;
      this.showToast(`HONK! ${note}`, 0xdc2626, 2.5);
      this.spawnFloatingText(barge.x, barge.y - 26, 'HONK!', '#fca5a5');

      // Swing/bounce crate back onto the dock conveyor
      this.returnHeldCrateToConveyor();
    }
  }

  private triggerBargeClear(barge: BargeEntity): void {
    barge.state = 'sailing_out';
    this.bargesCleared += 1;
    this.waveBargesCleared += 1;
    const bonus = 500;
    this.score += bonus;
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      void saveState(SAVE_KEY, { bestScore: this.bestScore });
    }
    this.refreshHudText();

    this.audio.playSfx('bargeClear');
    this.spawnCelebrationBurst(barge.x, barge.y, 24, [0xfde047, 0x38bdf8, 0x4ade80, 0xf472b6, 0xffffff]);
    this.spawnFloatingText(barge.x, barge.y - 34, `+${bonus} BARGE CLEAR!`, '#fde047');

    // Check for wave advancement
    let advancedWave = false;
    if (this.waveBargesCleared >= this.waveDef.bargesToClear) {
      this.wave += 1;
      this.waveBargesCleared = 0;
      this.waveDef = getWaveDefinition(this.wave);
      advancedWave = true;
      this.showToast(`SHIFT ${this.wave}: ${this.waveDef.title}! New word families!`, 0x059669, 3.0);
      this.refreshHudText();
    }

    // Sail out northward, then replace with fresh barge
    this.tweens.add({
      targets: barge,
      y: -this.layout.bargeH,
      duration: 950,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        // Destroy old slotted crates
        for (const s of barge.slots) {
          if (s.crate) {
            const idx = this.crates.indexOf(s.crate);
            if (idx >= 0) this.crates.splice(idx, 1);
            s.crate.container.destroy();
            s.crate = null;
          }
        }
        // Assign new word family from current wave
        barge.familyId = this.waveDef.families[barge.berth];
        barge.state = 'sailing_in';
        barge.y = -this.layout.bargeH * 0.9;
        this.layoutBargeVisuals(barge);

        this.tweens.add({
          targets: barge,
          y: barge.baseY,
          duration: 850,
          ease: 'Back.easeOut',
          onComplete: () => {
            barge.state = 'docked';
            barge.y = barge.baseY;
          },
        });
      },
    });

    // If wave advanced, smoothly update other docked empty barges' families on next clear or immediately if empty
    if (advancedWave) {
      for (const other of this.barges) {
        if (other !== barge && other.state === 'docked' && other.slots.every((s) => s.crate === null)) {
          other.familyId = this.waveDef.families[other.berth];
          this.layoutBargeVisuals(other);
        }
      }
    }
  }

  public update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
  }

  private stepSimulation(dt: number): void {
    this.elapsed += dt;
    const L = this.layout;

    // 1. Animate harbor water & sunlit wave highlights
    this.waterTile.tilePositionX += 14 * dt;
    this.waterTile.tilePositionY += Math.sin(this.elapsed * 0.7) * 4 * dt;
    this.drawWaveHighlights();

    // 2. Animate conveyor belt
    const beltSpeed = this.screen === 'playing' ? this.waveDef.conveyorSpeed : 32;
    this.conveyorScroll = (this.conveyorScroll + beltSpeed * dt) % 36;
    this.drawConveyorBelt();

    // 3. Bob barges & handle foghorn flash
    for (const barge of this.barges) {
      if (barge.flashTimer > 0) {
        barge.flashTimer -= dt;
        if (barge.flashTimer <= 0) {
          barge.hullSprite.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        }
      }
      const bobY = barge.state === 'docked' ? Math.sin(this.elapsed * 2.1 + barge.bobPhase) * 4.5 : 0;
      const bobRot = Math.sin(this.elapsed * 1.5 + barge.bobPhase) * 0.014;
      barge.container.setPosition(barge.x, barge.y + bobY);
      barge.container.setRotation(bobRot);

      // Wake ripples when sailing
      barge.wakeGfx.clear();
      if (barge.state !== 'docked') {
        barge.wakeGfx.lineStyle(3, 0xe0f7ff, 0.75);
        barge.wakeGfx.strokeEllipse(0, L.bargeH * 0.42, L.bargeW * 0.6, 18);
      }
    }

    // 4. Spawn & move crates
    if (this.screen === 'playing') {
      this.spawnTimer -= dt;
      const conveyorCount = this.crates.filter((c) => c.state === 'conveyor').length;
      if (this.spawnTimer <= 0 && conveyorCount < 6) {
        this.spawnCrateAt(-L.crateSize * 0.6, true);
        this.spawnTimer = this.waveDef.spawnInterval;
      }
    }

    for (let i = this.crates.length - 1; i >= 0; i--) {
      const c = this.crates[i];
      if (c.state === 'conveyor') {
        c.x += beltSpeed * dt;
        c.y = L.conveyorY + Math.sin(this.elapsed * 6 + c.id) * 1.2;
        c.container.setPosition(c.x, c.y);
        c.container.setScale(1);

        // Gently despawn/loop when reaching right end of belt
        if (c.x > L.w + L.crateSize * 0.75) {
          c.container.destroy();
          this.crates.splice(i, 1);
        }
      } else if (c.state === 'returning') {
        c.returnProgress = Math.min(1, c.returnProgress + dt * 2.6);
        const t = c.returnProgress;
        const arc = Math.sin(t * Math.PI) * -42;
        c.x = Phaser.Math.Linear(c.returnStartX, c.returnTargetX, t);
        c.y = Phaser.Math.Linear(c.returnStartY, c.returnTargetY, t) + arc;
        c.container.setPosition(c.x, c.y);
        c.container.setScale(Phaser.Math.Linear(1.06, 1, t));
        if (c.returnProgress >= 1) {
          c.state = 'conveyor';
          c.y = L.conveyorY;
          c.container.setDepth(26);
        }
      }

      if (c.goldGlow) {
        c.goldGlow.setAlpha(0.18 + Math.sin(this.elapsed * 6 + c.id) * 0.12);
      }
    }

    // 5. Keyboard & Gamepad crane steering
    if (this.screen === 'playing') {
      this.handleKeyboardAndGamepad(dt);
    }

    // 6. Smooth crane kinematics + pendulum sway inertia
    this.prevCraneX = this.craneX;
    this.prevCraneY = this.craneY;
    const followRate = 1 - Math.exp(-14 * dt);
    this.craneX = Phaser.Math.Linear(this.craneX, this.targetX, followRate);
    this.craneY = Phaser.Math.Linear(this.craneY, this.targetY, followRate);

    const vx = dt > 0 ? (this.craneX - this.prevCraneX) / dt : 0;
    const vy = dt > 0 ? (this.craneY - this.prevCraneY) / dt : 0;

    // Spring-damper cable pendulum sway
    const springK = 52;
    const damping = 9.5;
    const desiredSwayX = Phaser.Math.Clamp(-vx * 0.032, -24, 24);
    const desiredSwayY = Phaser.Math.Clamp(-vy * 0.028, -20, 20);
    this.swayVelX += ((desiredSwayX - this.swayX) * springK - this.swayVelX * damping) * dt;
    this.swayVelY += ((desiredSwayY - this.swayY) * springK - this.swayVelY * damping) * dt;
    this.swayX += this.swayVelX * dt;
    this.swayY += this.swayVelY * dt;

    const targetHoist = this.heldCrate ? 1 : 0;
    this.hoistHeight = Phaser.Math.Linear(this.hoistHeight, targetHoist, 1 - Math.exp(-12 * dt));

    const hookX = this.craneX + this.swayX;
    const hookY = this.craneY + this.swayY;

    if (this.heldCrate) {
      this.heldCrate.x = hookX;
      this.heldCrate.y = hookY + 6;
      this.heldCrate.container.setPosition(this.heldCrate.x, this.heldCrate.y);
      this.heldCrate.container.setRotation(Phaser.Math.Clamp(this.swayX * 0.008, -0.18, 0.18));
    }

    this.drawSnapHighlights(hookX, hookY);
    this.drawCraneVisuals();

    // 7. Toast fade timer
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0.35 && this.toastTimer > 0) {
        this.toastContainer.setAlpha(this.toastTimer / 0.35);
      } else if (this.toastTimer <= 0) {
        this.toastContainer.setVisible(false);
      }
    }
  }

  private handleKeyboardAndGamepad(dt: number): void {
    let dx = 0;
    let dy = 0;
    if (this.cursors?.left.isDown || this.keyA?.isDown) dx -= 1;
    if (this.cursors?.right.isDown || this.keyD?.isDown) dx += 1;
    if (this.cursors?.up.isDown || this.keyW?.isDown) dy -= 1;
    if (this.cursors?.down.isDown || this.keyS?.isDown) dy += 1;

    // Hardware gamepad support
    const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      if (Math.abs(pad.axes[0]) > 0.2) dx += pad.axes[0];
      if (Math.abs(pad.axes[1]) > 0.2) dy += pad.axes[1];
      const aPressed = Boolean(pad.buttons[0]?.pressed);
      if (aPressed && !this.gamepadActionPrev) {
        this.handleGrabOrDropAction();
      }
      this.gamepadActionPrev = aPressed;
    }

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      if (len > 1) {
        dx /= len;
        dy /= len;
      }
      const speed = Math.max(420, this.layout.w * 0.48);
      this.setCraneTarget(this.targetX + dx * speed * dt, this.targetY + dy * speed * dt);
    }
  }

  private drawWaveHighlights(): void {
    const L = this.layout;
    this.waveHighlightGfx.clear();
    this.waveHighlightGfx.lineStyle(2.5, 0xffffff, 0.26);
    const rows = 4;
    for (let r = 0; r < rows; r++) {
      const y = L.hudHeight + 22 + ((L.dockTop - L.hudHeight - 40) * r) / rows;
      for (let c = 0; c < 5; c++) {
        const x = ((c * L.w * 0.22 + this.elapsed * (16 + r * 3) + r * 70) % (L.w + 80)) - 40;
        const bob = Math.sin(this.elapsed * 2.2 + c + r) * 3;
        this.waveHighlightGfx.beginPath();
        this.waveHighlightGfx.moveTo(x - 16, y + bob);
        this.waveHighlightGfx.lineTo(x, y - 3 + bob);
        this.waveHighlightGfx.lineTo(x + 16, y + bob);
        this.waveHighlightGfx.strokePath();
      }
    }
  }

  private drawConveyorBelt(): void {
    const L = this.layout;
    const topY = L.conveyorY - L.conveyorH / 2;
    this.conveyorGfx.clear();

    // Belt shadow
    this.conveyorGfx.fillStyle(0x2b190d, 0.4);
    this.conveyorGfx.fillRoundedRect(12, topY + 6, L.w - 24, L.conveyorH, 10);

    // Belt rubber track
    this.conveyorGfx.fillStyle(0x334155, 1);
    this.conveyorGfx.fillRect(0, topY, L.w, L.conveyorH);

    // Animated rolling slats
    this.conveyorGfx.lineStyle(3, 0x475569, 0.9);
    for (let sx = -36 + this.conveyorScroll; sx < L.w + 36; sx += 36) {
      this.conveyorGfx.lineBetween(sx, topY + 5, sx, topY + L.conveyorH - 5);
    }

    // Subtle directional chevrons along center
    this.conveyorGfx.lineStyle(3, 0x94a3b8, 0.35);
    for (let cx = -36 + this.conveyorScroll * 2; cx < L.w + 36; cx += 90) {
      this.conveyorGfx.beginPath();
      this.conveyorGfx.moveTo(cx - 7, L.conveyorY - 9);
      this.conveyorGfx.lineTo(cx + 5, L.conveyorY);
      this.conveyorGfx.lineTo(cx - 7, L.conveyorY + 9);
      this.conveyorGfx.strokePath();
    }

    // Top & bottom yellow-steel guide rails
    this.conveyorGfx.fillStyle(0xf59e0b, 1);
    this.conveyorGfx.fillRect(0, topY - 5, L.w, 6);
    this.conveyorGfx.fillRect(0, topY + L.conveyorH - 1, L.w, 6);
    this.conveyorGfx.lineStyle(2, 0x1e293b, 0.9);
    this.conveyorGfx.lineBetween(0, topY - 5, L.w, topY - 5);
    this.conveyorGfx.lineBetween(0, topY + L.conveyorH + 5, L.w, topY + L.conveyorH + 5);
  }

  private drawSnapHighlights(hookX: number, hookY: number): void {
    this.snapRingGfx.clear();
    if (this.screen !== 'playing') return;
    const pulse = 0.72 + Math.sin(this.elapsed * 8) * 0.25;

    if (!this.heldCrate) {
      const targetCrate = this.findNearestGrabbableCrate(hookX, hookY, this.layout.crateSize * 1.05);
      if (targetCrate) {
        this.snapRingGfx.lineStyle(4, 0x38bdf8, pulse);
        this.snapRingGfx.strokeRoundedRect(
          targetCrate.x - this.layout.crateSize * 0.56,
          targetCrate.y - this.layout.crateSize * 0.56,
          this.layout.crateSize * 1.12,
          this.layout.crateSize * 1.12,
          12,
        );
      }
    } else {
      const barge = this.findBargeAt(hookX, hookY, 28);
      if (barge) {
        const openSlot = barge.slots.find((s) => s.crate === null);
        if (openSlot) {
          const sx = barge.x + openSlot.localX;
          const sy = barge.y + openSlot.localY;
          const slotSize = this.layout.crateSize * 0.9;
          this.snapRingGfx.lineStyle(4, 0xfde047, pulse);
          this.snapRingGfx.strokeRoundedRect(
            sx - slotSize / 2,
            sy - slotSize / 2,
            slotSize,
            slotSize,
            10,
          );
        }
      }
    }
  }

  private drawCraneVisuals(): void {
    const L = this.layout;
    const hookX = this.craneX + this.swayX;
    const hookY = this.craneY + this.swayY;

    // 1. Drop shadow directly beneath hook/crate for unmistakable depth alignment
    const shadowOffsetY = 14 + this.hoistHeight * 16;
    const shadowRadius = (this.heldCrate ? L.crateSize * 0.48 : L.magnetSize * 0.44) * (1 - this.hoistHeight * 0.14);
    this.craneShadowGfx.clear();
    this.craneShadowGfx.fillStyle(0x061929, 0.34);
    this.craneShadowGfx.fillEllipse(hookX + 5, hookY + shadowOffsetY, shadowRadius * 2.1, shadowRadius * 1.4);

    // 2. Overhead crane gantry boom from bottom pier rail to crane trolley
    const baseRailY = L.h - 6;
    this.craneArmGfx.clear();
    // Steel boom shadow
    this.craneArmGfx.lineStyle(14, 0x0f172a, 0.22);
    this.craneArmGfx.lineBetween(this.craneX + 8, baseRailY, this.craneX + 8, this.craneY + 8);
    // Yellow steel truss girder
    this.craneArmGfx.lineStyle(12, 0xeab308, 0.95);
    this.craneArmGfx.lineBetween(this.craneX, baseRailY, this.craneX, this.craneY);
    this.craneArmGfx.lineStyle(3, 0x1e293b, 0.85);
    this.craneArmGfx.lineBetween(this.craneX - 6, baseRailY, this.craneX - 6, this.craneY);
    this.craneArmGfx.lineBetween(this.craneX + 6, baseRailY, this.craneX + 6, this.craneY);

    // Swaying steel cable connecting trolley to magnet head
    this.craneArmGfx.lineStyle(4, 0x334155, 1);
    this.craneArmGfx.lineBetween(this.craneX, this.craneY, hookX, hookY);

    // Trolley carriage at (craneX, craneY)
    this.craneTrolleyGfx.clear();
    this.craneTrolleyGfx.fillStyle(0x334155, 1);
    this.craneTrolleyGfx.fillRoundedRect(this.craneX - 16, this.craneY - 12, 32, 24, 6);
    this.craneTrolleyGfx.lineStyle(2.5, 0xfacc15, 1);
    this.craneTrolleyGfx.strokeRoundedRect(this.craneX - 16, this.craneY - 12, 32, 24, 6);

    // Magnet sprite at swaying hook position
    this.magnetSprite.setPosition(hookX, hookY - this.hoistHeight * 6);
    this.magnetSprite.setRotation(Phaser.Math.Clamp(this.swayX * 0.012, -0.22, 0.22));
    this.magnetSprite.setScale((L.magnetSize / 256) * (1 + this.hoistHeight * 0.08));
  }

  public getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      bestScore: this.bestScore,
      streak: this.streak,
      bestStreak: this.bestStreak,
      wave: this.wave,
      bargesCleared: this.bargesCleared,
      waveBargesCleared: this.waveBargesCleared,
      waveBargesTarget: this.waveDef.bargesToClear,
      cratesSorted: this.cratesSorted,
      foghorns: this.foghorns,
      muted: this.audio ? this.audio.isMuted() : false,
      lives: 3,
      player: {
        x: Math.round(this.craneX),
        y: Math.round(this.craneY),
        holdingWord: this.heldCrate ? this.heldCrate.wordItem.word : null,
        holdingFamily: this.heldCrate ? this.heldCrate.wordItem.familyId : null,
      },
      activeBarges: this.barges.map((b) => ({
        berth: b.berth,
        familyId: b.familyId,
        filled: b.slots.filter((s) => s.crate !== null).length,
        capacity: b.slots.length,
        state: b.state,
      })),
      activeCrates: this.crates.filter((c) => c.state === 'conveyor').length,
    };
  }
}
