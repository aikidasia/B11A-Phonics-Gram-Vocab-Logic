import Phaser from 'phaser';
import { SoundManager } from '../audio/soundManager';
import {
  getShiftConfig,
  MIXED_SENTENCES,
  normalizeWord,
  SIMPLE_SENTENCES,
} from '../data/sentences';
import {
  GameScreen,
  GameStateSnapshot,
  GameSummary,
  MixedSentenceSpec,
  RouteTarget,
  SimpleSentenceSpec,
  StripKind,
  WordTrigger,
} from '../types';

const COLOR_TEAL = 0x14b8a6;
const COLOR_TEAL_BRIGHT = 0x2dd4bf;
const COLOR_AMBER = 0xf59e0b;
const COLOR_AMBER_BRIGHT = 0xfbbf24;
const COLOR_GREEN = 0x22c55e;
const COLOR_RED = 0xef4444;
const COLOR_SKY = 0x38bdf8;
const COLOR_SLATE_DARK = 0x0f172a;
const COLOR_SLATE_MID = 0x1e293b;
const COLOR_NEWSPRINT = 0xf8f5ee;

const MAX_REPUTATION = 100;
const MISTAKE_PENALTY = 20;
const STAMP_SORTS_PER_CHARGE = 4;

interface WordChip {
  bg: Phaser.GameObjects.Rectangle;
  text: Phaser.GameObjects.Text;
  triggerKind: RouteTarget | null;
  scanned: boolean;
}

interface ActiveStrip {
  id: number;
  kind: StripKind;
  priority: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  state: 'belt' | 'routing' | 'stamped';
  routeTarget?: RouteTarget;
  routeProgress: number;
  routeStartX: number;
  routeStartY: number;
  explanation: string;
  mixedSpec?: MixedSentenceSpec;
  container: Phaser.GameObjects.Container;
  glowRect?: Phaser.GameObjects.Rectangle;
  chips: WordChip[];
}

export interface DeskSceneHooks {
  sound: SoundManager;
  getHighScore: () => number;
  getBestStreak: () => number;
  onRecordsUpdated: (highScore: number, bestStreak: number) => void;
  onScreenChange: (screen: GameScreen, summary?: GameSummary) => void;
  onReady: () => void;
}

export class DeskScene extends Phaser.Scene {
  private hooks!: DeskSceneHooks;

  // Game state
  private screen: GameScreen = 'title';
  private score = 0;
  private streak = 0;
  private bestStreakRun = 0;
  private reputation = MAX_REPUTATION;
  private shift = 1;
  private sortedCount = 0;
  private correctCount = 0;
  private gateTarget: RouteTarget = 'fact';
  private stampCharge = 100; // 0..100, starts ready
  private spawnTimer = 0;
  private nextStripId = 1;
  private spawnedCounter = 0;
  private simTime = 0;
  private recentIds: string[] = [];
  private activeStrips: ActiveStrip[] = [];
  private isTouchDevice = false;

  // Layout geometry (updated dynamically on resize)
  private viewW = 1280;
  private viewH = 720;
  private isCompact = false;
  private topBarH = 58;
  private bottomBarH = 110;
  private beltY = 340;
  private beltH = 152;
  private gateX = 900;
  private chuteX = 1100;
  private factChuteY = 230;
  private opinionChuteY = 450;

  // World display objects
  private bgImage!: Phaser.GameObjects.Image;
  private bgScrim!: Phaser.GameObjects.Rectangle;
  private conveyorTile!: Phaser.GameObjects.TileSprite;
  private beltFrameGfx!: Phaser.GameObjects.Graphics;
  private chuteGfx!: Phaser.GameObjects.Graphics;
  private diverterArm!: Phaser.GameObjects.Container;
  private leverHandle!: Phaser.GameObjects.Container;
  private factChuteZone!: Phaser.GameObjects.Container;
  private opinionChuteZone!: Phaser.GameObjects.Container;
  private factChuteBg!: Phaser.GameObjects.Rectangle;
  private opinionChuteBg!: Phaser.GameObjects.Rectangle;
  private factChuteArrow!: Phaser.GameObjects.Text;
  private opinionChuteArrow!: Phaser.GameObjects.Text;
  private stripsLayer!: Phaser.GameObjects.Layer;
  private fxLayer!: Phaser.GameObjects.Layer;
  private lensRing!: Phaser.GameObjects.Arc;
  private screenFlash!: Phaser.GameObjects.Rectangle;
  private flyingStamp!: Phaser.GameObjects.Image;

  // Top HUD
  private topHudBg!: Phaser.GameObjects.Rectangle;
  private scoreText!: Phaser.GameObjects.Text;
  private streakText!: Phaser.GameObjects.Text;
  private shiftText!: Phaser.GameObjects.Text;
  private repLabelText!: Phaser.GameObjects.Text;
  private repBarGfx!: Phaser.GameObjects.Graphics;
  private pauseBtn!: Phaser.GameObjects.Container;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnLabel!: Phaser.GameObjects.Text;

  // Bottom Desk Bar
  private bottomHudBg!: Phaser.GameObjects.Rectangle;
  private editorFrame!: Phaser.GameObjects.Container;
  private editorSprite!: Phaser.GameObjects.Sprite;
  private editorRevertEvent?: Phaser.Time.TimerEvent;
  private feedbackTitle!: Phaser.GameObjects.Text;
  private feedbackBody!: Phaser.GameObjects.Text;
  private feedbackAccent!: Phaser.GameObjects.Rectangle;
  private flipBtn!: Phaser.GameObjects.Container;
  private flipBtnBg!: Phaser.GameObjects.Rectangle;
  private flipBtnSub!: Phaser.GameObjects.Text;
  private stampBtn!: Phaser.GameObjects.Container;
  private stampBtnBg!: Phaser.GameObjects.Rectangle;
  private stampIcon!: Phaser.GameObjects.Image;
  private stampChargeText!: Phaser.GameObjects.Text;
  private stampChargeBar!: Phaser.GameObjects.Rectangle;
  private stampPulseTween?: Phaser.Tweens.Tween;

  // Gamepad polling state
  private prevGamepadButtons: boolean[] = [];

  constructor() {
    super({ key: 'DeskScene' });
  }

  public configure(hooks: DeskSceneHooks): void {
    this.hooks = hooks;
  }

  init(): void {
    this.screen = 'title';
    this.score = 0;
    this.streak = 0;
    this.bestStreakRun = 0;
    this.reputation = MAX_REPUTATION;
    this.shift = 1;
    this.sortedCount = 0;
    this.correctCount = 0;
    this.gateTarget = 'fact';
    this.stampCharge = 100;
    this.spawnTimer = 0.6;
    this.nextStripId = 1;
    this.spawnedCounter = 0;
    this.simTime = 0;
    this.recentIds = [];
    this.activeStrips = [];
    this.prevGamepadButtons = [];
    this.isTouchDevice = Boolean(window.matchMedia?.('(pointer: coarse)').matches);
  }

  create(): void {
    this.viewW = this.scale.width;
    this.viewH = this.scale.height;

    this.buildBackdropAndBelt();
    this.buildChutesAndGate();

    this.stripsLayer = this.add.layer().setDepth(20);
    this.fxLayer = this.add.layer().setDepth(40);

    this.buildHud();
    this.buildFxObjects();
    this.bindInputs();

    this.layoutScene(this.viewW, this.viewH);

    // Spawn one ambient preview strip on the title screen so the live world looks alive
    this.spawnDemoStrip();

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.hooks?.sound.setConveyorHum(false);
    });

    this.hooks?.onReady();
  }

  private buildBackdropAndBelt(): void {
    this.bgImage = this.add.image(0, 0, 'newsroom_desk').setOrigin(0.5).setDepth(0);
    this.bgScrim = this.add.rectangle(0, 0, 100, 100, COLOR_SLATE_DARK, 0.42).setOrigin(0).setDepth(1);

    this.conveyorTile = this.add
      .tileSprite(0, 0, 800, 150, 'conveyor_belt')
      .setOrigin(0, 0.5)
      .setDepth(5);

    this.beltFrameGfx = this.add.graphics().setDepth(6);
  }

  private buildChutesAndGate(): void {
    this.chuteGfx = this.add.graphics().setDepth(7);

    // Top Chute: NEWS WIRE (FACT)
    this.factChuteBg = this.add
      .rectangle(0, 0, 190, 84, 0x0b2a2d, 0.94)
      .setStrokeStyle(3, COLOR_TEAL);
    const factTitle = this.add
      .text(0, -16, 'NEWS WIRE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#2dd4bf',
      })
      .setOrigin(0.5);
    const factSub = this.add
      .text(0, 5, 'VERIFIABLE FACT', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#ccfbf1',
      })
      .setOrigin(0.5);
    this.factChuteArrow = this.add
      .text(0, 25, '▶▶ ACTIVE ROUTE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#2dd4bf',
      })
      .setOrigin(0.5);

    this.factChuteZone = this.add
      .container(0, 0, [this.factChuteBg, factTitle, factSub, this.factChuteArrow])
      .setDepth(12);
    this.factChuteBg.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
      if (this.screen !== 'playing') return;
      this.flipGate('fact');
    });

    // Bottom Chute: OP-ED DESK (OPINION)
    this.opinionChuteBg = this.add
      .rectangle(0, 0, 190, 84, 0x2c1d0b, 0.94)
      .setStrokeStyle(3, COLOR_AMBER);
    const opTitle = this.add
      .text(0, -16, 'OP-ED DESK', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#fbbf24',
      })
      .setOrigin(0.5);
    const opSub = this.add
      .text(0, 5, 'OPINION / JUDGMENT', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#fef3c7',
      })
      .setOrigin(0.5);
    this.opinionChuteArrow = this.add
      .text(0, 25, 'STANDBY', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#94a3b8',
      })
      .setOrigin(0.5);

    this.opinionChuteZone = this.add
      .container(0, 0, [this.opinionChuteBg, opTitle, opSub, this.opinionChuteArrow])
      .setDepth(12);
    this.opinionChuteBg.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
      if (this.screen !== 'playing') return;
      this.flipGate('opinion');
    });

    // Mechanical diverter arm at Y-junction
    const armBar = this.add.rectangle(44, 0, 88, 14, 0x94a3b8).setStrokeStyle(2, 0x0f172a);
    const armStripe = this.add.rectangle(52, 0, 56, 4, COLOR_TEAL_BRIGHT);
    const armPivot = this.add.circle(0, 0, 16, 0x334155).setStrokeStyle(3, 0xe2e8f0);
    const armBolt = this.add.circle(0, 0, 6, 0x0f172a);
    this.diverterArm = this.add
      .container(0, 0, [armBar, armStripe, armPivot, armBolt])
      .setDepth(14);
    this.diverterArm.setData('stripe', armStripe);

    // Interactive lever handle right on the junction hub
    const leverHit = this.add.circle(0, 0, 34, 0x000000, 0.001).setInteractive({ useHandCursor: true });
    const leverHint = this.add
      .text(0, 32, 'LEVER', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#e2e8f0',
        backgroundColor: '#0f172a',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5);
    this.leverHandle = this.add.container(0, 0, [leverHit, leverHint]).setDepth(15);
    leverHit.on('pointerdown', () => {
      if (this.screen !== 'playing') return;
      this.flipGate();
    });
  }

  private buildHud(): void {
    // Top bar background
    this.topHudBg = this.add
      .rectangle(0, 0, 1280, 58, COLOR_SLATE_DARK, 0.92)
      .setOrigin(0)
      .setDepth(30);

    this.scoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0, 0.5)
      .setDepth(31);

    this.streakText = this.add
      .text(0, 0, 'STREAK 0', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fbbf24',
      })
      .setOrigin(0, 0.5)
      .setDepth(31);

    this.shiftText = this.add
      .text(0, 0, 'SHIFT 1', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#2dd4bf',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(31);

    this.repLabelText = this.add
      .text(0, 0, 'REP 100%', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#e2e8f0',
      })
      .setOrigin(1, 0.5)
      .setDepth(31);

    this.repBarGfx = this.add.graphics().setDepth(31);

    // Pause button
    const pauseBg = this.add
      .rectangle(0, 0, 44, 38, COLOR_SLATE_MID)
      .setStrokeStyle(2, 0x475569)
      .setInteractive({ useHandCursor: true });
    const pauseLabel = this.add
      .text(0, 0, '❚❚', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0.5);
    this.pauseBtn = this.add.container(0, 0, [pauseBg, pauseLabel]).setDepth(32);
    pauseBg.on('pointerdown', () => {
      if (this.screen === 'playing') this.pauseGame();
      else if (this.screen === 'paused') this.resumeGame();
    });

    // Mute button
    const muteBg = this.add
      .rectangle(0, 0, 44, 38, COLOR_SLATE_MID)
      .setStrokeStyle(2, 0x475569)
      .setInteractive({ useHandCursor: true });
    this.muteBtnLabel = this.add
      .text(0, 0, 'SFX', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#2dd4bf',
      })
      .setOrigin(0.5);
    this.muteBtn = this.add.container(0, 0, [muteBg, this.muteBtnLabel]).setDepth(32);
    muteBg.on('pointerdown', () => {
      const muted = this.hooks?.sound.toggleMute() ?? false;
      this.refreshMuteIcon(muted);
    });

    // Bottom Desk Bar
    this.bottomHudBg = this.add
      .rectangle(0, 0, 1280, 110, COLOR_SLATE_DARK, 0.94)
      .setOrigin(0)
      .setDepth(30);

    // Copy-editor desk monitor
    const monitorBezel = this.add
      .rectangle(0, 0, 82, 82, 0x0b1324)
      .setStrokeStyle(2, COLOR_TEAL);
    this.editorSprite = this.add.sprite(0, 2, 'editor_portraits', 0).setDisplaySize(74, 74);
    this.editorFrame = this.add
      .container(0, 0, [monitorBezel, this.editorSprite])
      .setDepth(31);

    // Editorial feedback banner
    this.feedbackAccent = this.add
      .rectangle(0, 0, 5, 66, COLOR_TEAL)
      .setOrigin(0, 0.5)
      .setDepth(31);
    this.feedbackTitle = this.add
      .text(0, 0, 'DESK READY — BIAS-DETECTOR ACTIVE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#2dd4bf',
      })
      .setOrigin(0, 0)
      .setDepth(31);
    this.feedbackBody = this.add
      .text(0, 0, 'Scan words for facts (teal) or opinions (amber), then route to the matching chute.', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#e2e8f0',
        wordWrap: { width: 520 },
      })
      .setOrigin(0, 0)
      .setDepth(31);

    // Flip Lever tactile button (great for mobile & quick clicks)
    this.flipBtnBg = this.add
      .rectangle(0, 0, 134, 72, 0x0b2a2d)
      .setStrokeStyle(2, COLOR_TEAL)
      .setInteractive({ useHandCursor: true });
    const flipLabel = this.add
      .text(0, -14, 'FLIP GATE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0.5);
    this.flipBtnSub = this.add
      .text(0, 10, '▲ NEWS WIRE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#2dd4bf',
      })
      .setOrigin(0.5);
    this.flipBtn = this.add
      .container(0, 0, [this.flipBtnBg, flipLabel, this.flipBtnSub])
      .setDepth(32);
    this.flipBtnBg.on('pointerdown', () => {
      if (this.screen !== 'playing') return;
      this.flipGate();
    });

    // Fact-Check Stamp button
    this.stampBtnBg = this.add
      .rectangle(0, 0, 168, 72, 0x0d281f)
      .setStrokeStyle(2, COLOR_GREEN)
      .setInteractive({ useHandCursor: true });
    this.stampIcon = this.add.image(-54, -2, 'fact_stamp').setDisplaySize(50, 50);
    const stampTitle = this.add
      .text(-18, -22, 'FACT STAMP', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#4ade80',
      })
      .setOrigin(0, 0.5);
    this.stampChargeText = this.add
      .text(-18, -2, this.isTouchDevice ? 'READY!' : 'READY [F]', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0, 0.5);
    const chargeTrack = this.add.rectangle(26, 20, 88, 8, 0x1e293b).setOrigin(0.5);
    this.stampChargeBar = this.add.rectangle(-18, 20, 88, 8, COLOR_GREEN).setOrigin(0, 0.5);

    this.stampBtn = this.add
      .container(0, 0, [
        this.stampBtnBg,
        this.stampIcon,
        stampTitle,
        this.stampChargeText,
        chargeTrack,
        this.stampChargeBar,
      ])
      .setDepth(32);
    this.stampBtnBg.on('pointerdown', () => {
      if (this.screen !== 'playing') return;
      this.useStamp();
    });
  }

  private buildFxObjects(): void {
    // Subtle Bias-Detector Lens ring following pointer over conveyor
    this.lensRing = this.add
      .circle(-100, -100, 20, COLOR_TEAL_BRIGHT, 0.08)
      .setStrokeStyle(2, COLOR_TEAL_BRIGHT, 0.65)
      .setVisible(false);
    this.fxLayer.add(this.lensRing);

    // Full-screen flash overlay for green correct flash / red mistake flash
    this.screenFlash = this.add
      .rectangle(0, 0, 1280, 720, COLOR_GREEN, 0)
      .setOrigin(0)
      .setDepth(45);

    // Animated rubber stamp that slams onto stamped strips
    this.flyingStamp = this.add
      .image(-200, -200, 'fact_stamp')
      .setDisplaySize(110, 110)
      .setVisible(false);
    this.fxLayer.add(this.flyingStamp);
  }

  private bindInputs(): void {
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.isTouchDevice) {
        this.lensRing.setVisible(false);
        return;
      }
      const onBelt =
        pointer.y >= this.beltY - this.beltH * 0.6 &&
        pointer.y <= this.beltY + this.beltH * 0.6 &&
        pointer.x < this.gateX;
      this.lensRing.setVisible(onBelt);
      if (onBelt) {
        this.lensRing.setPosition(pointer.x, pointer.y);
      }
    });

    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.screen === 'title') {
        if (ev.code === 'Enter' || ev.code === 'Space') {
          ev.preventDefault();
          this.startShift();
        }
        return;
      }

      if (ev.code === 'KeyP' || ev.code === 'Escape') {
        ev.preventDefault();
        if (this.screen === 'playing') this.pauseGame();
        else if (this.screen === 'paused') this.resumeGame();
        return;
      }

      if (ev.code === 'KeyM') {
        const muted = this.hooks?.sound.toggleMute() ?? false;
        this.refreshMuteIcon(muted);
        return;
      }

      if (this.screen !== 'playing') return;

      if (ev.code === 'Space') {
        ev.preventDefault();
        this.flipGate();
      } else if (ev.code === 'ArrowUp' || ev.code === 'KeyW') {
        ev.preventDefault();
        this.flipGate('fact');
      } else if (ev.code === 'ArrowDown' || ev.code === 'KeyS') {
        ev.preventDefault();
        this.flipGate('opinion');
      } else if (ev.code === 'KeyX') {
        ev.preventDefault();
        this.splitFrontMixed();
      } else if (ev.code === 'KeyF') {
        ev.preventDefault();
        this.useStamp();
      }
    });
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layoutScene(gameSize.width, gameSize.height);
  }

  private layoutScene(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(300, h);
    this.isCompact = this.viewH < 460 || this.viewW < 860;

    this.topBarH = this.isCompact ? 46 : 58;
    this.bottomBarH = this.isCompact ? 84 : 108;

    const playTop = this.topBarH;
    const playH = this.viewH - this.topBarH - this.bottomBarH;
    this.beltY = playTop + playH * 0.5;
    this.beltH = Math.min(this.isCompact ? 114 : 158, Math.max(96, playH * 0.42));

    const chuteColW = this.isCompact ? Math.min(176, this.viewW * 0.25) : Math.min(218, this.viewW * 0.2);
    this.gateX = this.viewW - chuteColW - (this.isCompact ? 54 : 84);
    this.chuteX = this.viewW - chuteColW * 0.52 - 12;
    const chuteSpread = Math.min(playH * 0.3, this.isCompact ? 74 : 118);
    this.factChuteY = this.beltY - chuteSpread;
    this.opinionChuteY = this.beltY + chuteSpread;

    // Cover background
    const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
    this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.5).setScale(bgScale);
    this.bgScrim.setSize(this.viewW, this.viewH);
    this.screenFlash.setSize(this.viewW, this.viewH);

    // Conveyor belt TileSprite
    const beltTileScale = this.beltH / 1024;
    this.conveyorTile
      .setPosition(0, this.beltY)
      .setSize(this.gateX + 10, this.beltH)
      .setTileScale(beltTileScale, beltTileScale);

    // Belt side trim & feed slot
    this.beltFrameGfx.clear();
    this.beltFrameGfx.fillStyle(0x0f172a, 0.95);
    this.beltFrameGfx.fillRect(0, this.beltY - this.beltH * 0.5 - 8, this.gateX + 10, 8);
    this.beltFrameGfx.fillRect(0, this.beltY + this.beltH * 0.5, this.gateX + 10, 8);
    this.beltFrameGfx.lineStyle(2, 0x334155, 1);
    this.beltFrameGfx.strokeRect(0, this.beltY - this.beltH * 0.5 - 8, this.gateX + 10, this.beltH + 16);

    // Draw Y-junction rails connecting gateX to both chutes
    this.drawChuteRails();

    // Position chutes and diverter gate
    const chuteW = this.isCompact ? Math.min(160, chuteColW - 10) : 196;
    const chuteH = this.isCompact ? 68 : 88;
    this.factChuteBg.setSize(chuteW, chuteH);
    this.opinionChuteBg.setSize(chuteW, chuteH);
    this.factChuteZone.setPosition(this.chuteX, this.factChuteY);
    this.opinionChuteZone.setPosition(this.chuteX, this.opinionChuteY);

    this.diverterArm.setPosition(this.gateX, this.beltY);
    this.leverHandle.setPosition(this.gateX, this.beltY);
    this.updateGateVisuals(true);

    // Top HUD layout (leave safe left margin on narrow/mobile screens for host Play menu)
    const safeLeft = this.isCompact ? 62 : 20;
    this.topHudBg.setSize(this.viewW, this.topBarH);
    const topMidY = this.topBarH * 0.5;

    this.scoreText
      .setFontSize(this.isCompact ? '14px' : '16px')
      .setPosition(safeLeft, topMidY);
    this.streakText
      .setFontSize(this.isCompact ? '13px' : '14px')
      .setPosition(safeLeft + (this.isCompact ? 116 : 155), topMidY);
    this.shiftText
      .setFontSize(this.isCompact ? '13px' : '15px')
      .setPosition(this.viewW * 0.5, topMidY);

    const rightEdge = this.viewW - 14;
    this.muteBtn.setPosition(rightEdge - 22, topMidY);
    this.pauseBtn.setPosition(rightEdge - 74, topMidY);

    const repBarRight = rightEdge - 108;
    const repBarW = this.isCompact ? 90 : 140;
    this.repLabelText
      .setFontSize(this.isCompact ? '12px' : '13px')
      .setPosition(repBarRight - repBarW - 10, topMidY);
    this.drawReputationBar(repBarRight - repBarW, topMidY - 8, repBarW, 16);

    // Bottom Desk Bar layout
    const bottomY = this.viewH - this.bottomBarH;
    this.bottomHudBg.setPosition(0, bottomY).setSize(this.viewW, this.bottomBarH);
    const botMidY = bottomY + this.bottomBarH * 0.5;

    const editorScale = this.isCompact ? 0.78 : 1;
    const editorX = 16 + 42 * editorScale;
    this.editorFrame.setPosition(editorX, botMidY).setScale(editorScale);

    const stampW = this.isCompact ? 148 : 168;
    const flipW = this.isCompact ? 118 : 134;
    const stampX = this.viewW - 16 - stampW * 0.5;
    const flipX = stampX - stampW * 0.5 - 10 - flipW * 0.5;
    const btnScale = this.isCompact ? 0.86 : 1;

    this.stampBtn.setPosition(stampX, botMidY).setScale(btnScale);
    this.flipBtn.setPosition(flipX, botMidY).setScale(btnScale);

    const fbLeft = editorX + 48 * editorScale + 12;
    const fbRight = flipX - (flipW * btnScale) * 0.5 - 14;
    const fbWidth = Math.max(140, fbRight - fbLeft);
    this.feedbackAccent.setPosition(fbLeft, botMidY).setSize(4, this.bottomBarH - 28);
    this.feedbackTitle
      .setFontSize(this.isCompact ? '11px' : '13px')
      .setPosition(fbLeft + 12, bottomY + (this.isCompact ? 12 : 18));
    this.feedbackBody
      .setFontSize(this.isCompact ? '11px' : '13px')
      .setWordWrapWidth(fbWidth - 16)
      .setPosition(fbLeft + 12, bottomY + (this.isCompact ? 30 : 40));

    // Re-center any active belt strips vertically
    for (const strip of this.activeStrips) {
      if (strip.state === 'belt') {
        strip.y = this.beltY;
        strip.container.y = this.beltY;
      }
    }
  }

  private drawChuteRails(): void {
    this.chuteGfx.clear();
    const isFact = this.gateTarget === 'fact';

    // Top branch (Fact / Teal)
    this.chuteGfx.lineStyle(18, 0x0f172a, 0.9);
    this.chuteGfx.beginPath();
    this.chuteGfx.moveTo(this.gateX, this.beltY);
    this.chuteGfx.lineTo(this.chuteX - 72, this.factChuteY);
    this.chuteGfx.strokePath();

    this.chuteGfx.lineStyle(5, isFact ? COLOR_TEAL_BRIGHT : 0x1e3a3a, isFact ? 1 : 0.65);
    this.chuteGfx.beginPath();
    this.chuteGfx.moveTo(this.gateX, this.beltY);
    this.chuteGfx.lineTo(this.chuteX - 72, this.factChuteY);
    this.chuteGfx.strokePath();

    // Bottom branch (Opinion / Amber)
    this.chuteGfx.lineStyle(18, 0x0f172a, 0.9);
    this.chuteGfx.beginPath();
    this.chuteGfx.moveTo(this.gateX, this.beltY);
    this.chuteGfx.lineTo(this.chuteX - 72, this.opinionChuteY);
    this.chuteGfx.strokePath();

    this.chuteGfx.lineStyle(5, !isFact ? COLOR_AMBER_BRIGHT : 0x3b2c12, !isFact ? 1 : 0.65);
    this.chuteGfx.beginPath();
    this.chuteGfx.moveTo(this.gateX, this.beltY);
    this.chuteGfx.lineTo(this.chuteX - 72, this.opinionChuteY);
    this.chuteGfx.strokePath();
  }

  private drawReputationBar(x: number, y: number, w: number, h: number): void {
    this.repBarGfx.clear();
    const segments = 5;
    const gap = 4;
    const segW = (w - gap * (segments - 1)) / segments;
    const filled = Math.ceil((this.reputation / MAX_REPUTATION) * segments);

    for (let i = 0; i < segments; i++) {
      const sx = x + i * (segW + gap);
      const isFilled = i < filled;
      let fillColor = COLOR_TEAL;
      if (this.reputation <= 20) fillColor = COLOR_RED;
      else if (this.reputation <= 40) fillColor = COLOR_AMBER;

      this.repBarGfx.fillStyle(isFilled ? fillColor : 0x1e293b, 1);
      this.repBarGfx.fillRoundedRect(sx, y, segW, h, 3);
      this.repBarGfx.lineStyle(1, isFilled ? 0xffffff : 0x475569, isFilled ? 0.35 : 0.8);
      this.repBarGfx.strokeRoundedRect(sx, y, segW, h, 3);
    }
  }

  private refreshHud(): void {
    this.scoreText.setText(`SCORE ${this.score}`);
    const mult = this.getStreakMultiplier();
    this.streakText.setText(mult > 1 ? `STREAK ${this.streak} (×${mult})` : `STREAK ${this.streak}`);
    this.shiftText.setText(getShiftConfig(this.shift).title);
    this.repLabelText.setText(`REP ${this.reputation}%`);

    const rightEdge = this.viewW - 14;
    const repBarRight = rightEdge - 108;
    const repBarW = this.isCompact ? 90 : 140;
    this.drawReputationBar(repBarRight - repBarW, this.topBarH * 0.5 - 8, repBarW, 16);

    // Stamp button visual state
    const ready = this.stampCharge >= 100;
    const pct = Math.min(100, Math.max(0, this.stampCharge));
    this.stampChargeBar.setSize(88 * (pct / 100), 8);
    this.stampChargeBar.setFillStyle(ready ? COLOR_GREEN : COLOR_TEAL);
    this.stampBtnBg.setStrokeStyle(ready ? 3 : 2, ready ? COLOR_GREEN : 0x334155);
    this.stampBtnBg.setFillStyle(ready ? 0x0d2f22 : 0x162133);
    this.stampChargeText.setText(
      ready ? (this.isTouchDevice ? 'TAP TO STAMP!' : 'READY [F]') : `${Math.floor(pct)}% CHARGED`
    );

    if (ready && !this.stampPulseTween) {
      this.stampPulseTween = this.tweens.add({
        targets: this.stampIcon,
        scaleX: 0.22,
        scaleY: 0.22,
        duration: 420,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    } else if (!ready && this.stampPulseTween) {
      this.stampPulseTween.stop();
      this.stampPulseTween = undefined;
      this.stampIcon.setDisplaySize(50, 50);
    }
  }

  private refreshMuteIcon(muted: boolean): void {
    this.muteBtnLabel.setText(muted ? 'MUTE' : 'SFX');
    this.muteBtnLabel.setColor(muted ? '#f87171' : '#2dd4bf');
  }

  private setFeedback(title: string, body: string, accentColor: number): void {
    this.feedbackTitle.setText(title);
    this.feedbackTitle.setColor(
      accentColor === COLOR_RED
        ? '#f87171'
        : accentColor === COLOR_AMBER
        ? '#fbbf24'
        : accentColor === COLOR_GREEN
        ? '#4ade80'
        : '#2dd4bf'
    );
    this.feedbackBody.setText(body);
    this.feedbackAccent.setFillStyle(accentColor);
  }

  private setEditorExpression(frame: 0 | 1 | 2 | 3, holdMs = 1100): void {
    this.editorSprite.setFrame(frame);
    if (this.editorRevertEvent) {
      this.editorRevertEvent.remove(false);
    }
    if (frame !== 0) {
      this.editorRevertEvent = this.time.delayedCall(holdMs, () => {
        if (this.editorSprite && this.editorSprite.active) {
          this.editorSprite.setFrame(0);
        }
      });
    }
  }

  private getStreakMultiplier(): number {
    if (this.streak >= 10) return 3;
    if (this.streak >= 5) return 2;
    return 1;
  }

  // --- Public Control Methods ---

  public startShift(): void {
    this.hooks?.sound.unlockAndStart();
    this.clearAllStrips();

    this.screen = 'playing';
    this.score = 0;
    this.streak = 0;
    this.bestStreakRun = 0;
    this.reputation = MAX_REPUTATION;
    this.shift = 1;
    this.sortedCount = 0;
    this.correctCount = 0;
    this.gateTarget = 'fact';
    this.stampCharge = 100;
    this.spawnTimer = 0.35;
    this.spawnedCounter = 0;
    this.recentIds = [];

    this.updateGateVisuals(true);
    this.setEditorExpression(0);
    this.setFeedback(
      'SHIFT 1 STARTED — MORNING WIRE',
      'Route verifiable facts to NEWS WIRE (teal) and subjective judgments to OP-ED DESK (amber).',
      COLOR_TEAL
    );
    this.refreshHud();
    this.hooks?.sound.setConveyorHum(true);
    this.hooks?.onScreenChange('playing');

    // Spawn the first headline immediately so gameplay starts right away
    this.spawnNextSentence();
  }

  public pauseGame(): void {
    if (this.screen !== 'playing') return;
    this.screen = 'paused';
    this.hooks?.sound.setConveyorHum(false);
    this.hooks?.onScreenChange('paused');
  }

  public resumeGame(): void {
    if (this.screen !== 'paused') return;
    this.screen = 'playing';
    this.hooks?.sound.setConveyorHum(true);
    this.hooks?.onScreenChange('playing');
  }

  public flipGate(target?: RouteTarget): void {
    const next: RouteTarget = target ?? (this.gateTarget === 'fact' ? 'opinion' : 'fact');
    if (next === this.gateTarget && target !== undefined) return;
    this.gateTarget = next;
    this.hooks?.sound.playSfx('lever_flip', { volume: 0.75, jitter: 0.06 });
    navigator.vibrate?.(10);
    this.updateGateVisuals(false);
  }

  private updateGateVisuals(instant: boolean): void {
    const isFact = this.gateTarget === 'fact';
    const targetAngle = isFact ? -34 : 34;

    if (instant) {
      this.diverterArm.setAngle(targetAngle);
    } else {
      this.tweens.add({
        targets: this.diverterArm,
        angle: targetAngle,
        duration: 120,
        ease: 'Back.easeOut',
      });
    }

    const stripe = this.diverterArm.getData('stripe') as Phaser.GameObjects.Rectangle | undefined;
    if (stripe) {
      stripe.setFillStyle(isFact ? COLOR_TEAL_BRIGHT : COLOR_AMBER_BRIGHT);
    }

    this.factChuteBg.setStrokeStyle(isFact ? 4 : 2, isFact ? COLOR_TEAL_BRIGHT : 0x1e3a3a);
    this.factChuteBg.setFillStyle(isFact ? 0x0f3b3e : 0x0b1f24, 0.95);
    this.factChuteArrow.setText(isFact ? '▶▶ ACTIVE ROUTE' : 'TAP TO ROUTE');
    this.factChuteArrow.setColor(isFact ? '#2dd4bf' : '#64748b');

    this.opinionChuteBg.setStrokeStyle(!isFact ? 4 : 2, !isFact ? COLOR_AMBER_BRIGHT : 0x423015);
    this.opinionChuteBg.setFillStyle(!isFact ? 0x3b260c : 0x1f180e, 0.95);
    this.opinionChuteArrow.setText(!isFact ? '▶▶ ACTIVE ROUTE' : 'TAP TO ROUTE');
    this.opinionChuteArrow.setColor(!isFact ? '#fbbf24' : '#64748b');

    this.flipBtnBg.setStrokeStyle(2, isFact ? COLOR_TEAL_BRIGHT : COLOR_AMBER_BRIGHT);
    this.flipBtnBg.setFillStyle(isFact ? 0x0b2a2d : 0x2c1d0b);
    this.flipBtnSub.setText(isFact ? '▲ NEWS WIRE' : '▼ OP-ED DESK');
    this.flipBtnSub.setColor(isFact ? '#2dd4bf' : '#fbbf24');

    this.drawChuteRails();
  }

  public splitFrontMixed(): boolean {
    if (this.screen !== 'playing') return false;
    const mixedStrips = this.activeStrips
      .filter((s) => s.state === 'belt' && s.kind === 'mixed' && s.mixedSpec)
      .sort((a, b) => b.x - a.x);
    if (mixedStrips.length === 0) return false;
    this.splitStrip(mixedStrips[0]);
    return true;
  }

  public useStamp(): boolean {
    if (this.screen !== 'playing') return false;
    if (this.stampCharge < 100) return false;

    const beltStrips = this.activeStrips.filter((s) => s.state === 'belt');
    if (beltStrips.length === 0) return false;

    // Prefer a glowing priority strip, otherwise stamp the frontmost strip
    const priorityStrips = beltStrips.filter((s) => s.priority).sort((a, b) => b.x - a.x);
    const target = priorityStrips[0] ?? beltStrips.sort((a, b) => b.x - a.x)[0];
    if (!target) return false;

    this.stampCharge = 0;
    target.state = 'stamped';

    const bonus = target.priority ? 150 : 100;
    const pts = bonus * this.getStreakMultiplier();
    this.score += pts;
    this.sortedCount += 1;
    this.correctCount += 1;
    this.streak += 1;
    this.bestStreakRun = Math.max(this.bestStreakRun, this.streak);

    this.hooks?.sound.playSfx('stamp_thud', { volume: 0.9 });
    navigator.vibrate?.([15, 25, 20]);
    this.triggerFlash(COLOR_GREEN, 0.24);
    this.cameras.main.shake(150, 0.005);
    this.setEditorExpression(3, 1300);
    this.setFeedback(
      target.priority ? 'PRIORITY VERIFIED! (+150 BASE)' : 'FACT-CHECK STAMPED!',
      `Instant verification cleared "${target.kind.toUpperCase()}" strip cleanly.`,
      COLOR_GREEN
    );

    // Stamp slam animation
    this.flyingStamp
      .setPosition(target.x, target.y - 80)
      .setScale(0.55)
      .setAlpha(1)
      .setVisible(true);

    this.tweens.add({
      targets: this.flyingStamp,
      y: target.y - 6,
      scaleX: 0.42,
      scaleY: 0.42,
      duration: 110,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        this.spawnFloatingText(target.x, target.y - 26, `VERIFIED! +${pts}`, '#4ade80', '18px');
        this.spawnConfetti(target.x, target.y, COLOR_GREEN, 14);
        this.tweens.add({
          targets: this.flyingStamp,
          y: target.y - 54,
          alpha: 0,
          duration: 240,
          delay: 140,
          onComplete: () => this.flyingStamp.setVisible(false),
        });
      },
    });

    this.tweens.add({
      targets: target.container,
      scaleX: 1.08,
      scaleY: 0.88,
      alpha: 0,
      duration: 320,
      delay: 110,
      onComplete: () => this.destroyStrip(target),
    });

    this.checkShiftAdvance();
    this.updateRecords();
    this.refreshHud();
    return true;
  }

  // --- Sentence Spawning & Strip Construction ---

  private spawnDemoStrip(): void {
    const demo = SIMPLE_SENTENCES[0];
    const strip = this.createSimpleStrip(demo, false, this.gateX * 0.48);
    this.activeStrips.push(strip);
  }

  private spawnNextSentence(startXOverride?: number): void {
    const cfg = getShiftConfig(this.shift);
    this.spawnedCounter += 1;

    // Ensure there's enough space at the left edge so strips never overlap
    if (startXOverride === undefined) {
      const leftmost = this.activeStrips
        .filter((s) => s.state === 'belt')
        .reduce((minX, s) => Math.min(minX, s.x - s.width * 0.5), Infinity);
      if (leftmost < 40) {
        this.spawnTimer = 0.85;
        return;
      }
    }

    const useMixed = startXOverride === undefined && Math.random() < cfg.mixedChance;
    const isPriority = this.spawnedCounter % 5 === 0 || Math.random() < cfg.priorityChance;

    if (useMixed) {
      const pool = MIXED_SENTENCES.filter((m) => m.minShift <= this.shift);
      const spec = this.pickNonRecent(pool.length > 0 ? pool : MIXED_SENTENCES);
      const strip = this.createMixedStrip(spec, isPriority);
      this.activeStrips.push(strip);
    } else {
      const pool = SIMPLE_SENTENCES.filter((s) => s.minShift <= this.shift);
      const spec = this.pickNonRecent(pool.length > 0 ? pool : SIMPLE_SENTENCES);
      const strip = this.createSimpleStrip(spec, isPriority, startXOverride);
      this.activeStrips.push(strip);
    }
  }

  private pickNonRecent<T extends { id: string }>(pool: T[]): T {
    const filtered = pool.filter((item) => !this.recentIds.includes(item.id));
    const list = filtered.length > 0 ? filtered : pool;
    const chosen = list[Math.floor(Math.random() * list.length)];
    this.recentIds.push(chosen.id);
    if (this.recentIds.length > 8) this.recentIds.shift();
    return chosen;
  }

  private createSimpleStrip(
    spec: SimpleSentenceSpec,
    priority: boolean,
    startXOverride?: number
  ): ActiveStrip {
    const stripH = this.isCompact ? 76 : 94;
    const fontSize = this.isCompact ? 13 : 16;
    const maxLineW = this.isCompact ? 235 : 310;

    const triggerMap = new Map<string, RouteTarget>();
    for (const t of spec.triggers) {
      triggerMap.set(normalizeWord(t.match), t.kind);
    }

    const words = spec.text.split(/\s+/);
    const { chips, contentW, contentH } = this.layoutWordChips(words, triggerMap, fontSize, maxLineW);
    const stripW = Math.max(this.isCompact ? 210 : 260, contentW + 34);
    const finalH = Math.max(stripH, contentH + 30);

    const startX = startXOverride ?? -stripW * 0.5 - 12;
    const container = this.add.container(startX, this.beltY);
    this.stripsLayer.add(container);

    // Optional priority glow behind strip
    let glowRect: Phaser.GameObjects.Rectangle | undefined;
    if (priority) {
      glowRect = this.add
        .rectangle(0, 0, stripW + 14, finalH + 14, COLOR_GREEN, 0.28)
        .setStrokeStyle(3, COLOR_GREEN, 0.95);
      container.add(glowRect);
    }

    // Shadow + warm newsprint paper card
    const shadow = this.add.rectangle(4, 6, stripW, finalH, 0x000000, 0.42);
    const paper = this.add
      .rectangle(0, 0, stripW, finalH, COLOR_NEWSPRINT)
      .setStrokeStyle(2, priority ? COLOR_GREEN : 0x334155);
    const topTape = this.add.rectangle(0, -finalH * 0.5 + 5, stripW - 8, 5, priority ? COLOR_GREEN : 0x94a3b8, 0.55);

    container.add([shadow, paper, topTape]);

    if (priority) {
      const badge = this.add
        .text(stripW * 0.5 - 8, -finalH * 0.5 - 8, '★ PRIORITY', {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#042f2e',
          backgroundColor: '#4ade80',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(1, 0.5);
      container.add(badge);
    }

    for (const chip of chips) {
      container.add([chip.bg, chip.text]);
    }

    const strip: ActiveStrip = {
      id: this.nextStripId++,
      kind: spec.kind,
      priority,
      x: startX,
      y: this.beltY,
      width: stripW,
      height: finalH,
      state: 'belt',
      routeProgress: 0,
      routeStartX: startX,
      routeStartY: this.beltY,
      explanation: spec.explanation,
      container,
      glowRect,
      chips,
    };

    this.wireWordChips(strip);
    return strip;
  }

  private createMixedStrip(spec: MixedSentenceSpec, priority: boolean): ActiveStrip {
    const stripH = this.isCompact ? 84 : 102;
    const fontSize = this.isCompact ? 12 : 14;
    const halfMaxW = this.isCompact ? 150 : 190;

    const leftMap = new Map<string, RouteTarget>();
    for (const t of spec.leftTriggers) leftMap.set(normalizeWord(t.match), t.kind);
    const rightMap = new Map<string, RouteTarget>();
    for (const t of spec.rightTriggers) rightMap.set(normalizeWord(t.match), t.kind);

    const leftLayout = this.layoutWordChips(spec.leftText.split(/\s+/), leftMap, fontSize, halfMaxW);
    const rightLayout = this.layoutWordChips(spec.rightText.split(/\s+/), rightMap, fontSize, halfMaxW);

    const splitGap = this.isCompact ? 46 : 56;
    const halfW = Math.max(leftLayout.contentW, rightLayout.contentW) + 24;
    const stripW = halfW * 2 + splitGap;
    const finalH = Math.max(stripH, Math.max(leftLayout.contentH, rightLayout.contentH) + 32);

    const startX = -stripW * 0.5 - 12;
    const container = this.add.container(startX, this.beltY);
    this.stripsLayer.add(container);

    let glowRect: Phaser.GameObjects.Rectangle | undefined;
    if (priority) {
      glowRect = this.add
        .rectangle(0, 0, stripW + 14, finalH + 14, COLOR_GREEN, 0.28)
        .setStrokeStyle(3, COLOR_GREEN, 0.95);
      container.add(glowRect);
    }

    const shadow = this.add.rectangle(4, 6, stripW, finalH, 0x000000, 0.45);
    const paper = this.add
      .rectangle(0, 0, stripW, finalH, COLOR_NEWSPRINT)
      .setStrokeStyle(3, COLOR_SKY);
    const topBanner = this.add
      .text(0, -finalH * 0.5 - 9, 'MIXED HEADLINE — SPLIT CLAUSES!', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#0f172a',
        backgroundColor: '#38bdf8',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);

    container.add([shadow, paper, topBanner]);

    // Offset left chips to left half, right chips to right half
    const leftOffsetX = -(splitGap * 0.5 + halfW * 0.5);
    const rightOffsetX = splitGap * 0.5 + halfW * 0.5;
    for (const chip of leftLayout.chips) {
      chip.bg.x += leftOffsetX;
      chip.text.x += leftOffsetX;
      container.add([chip.bg, chip.text]);
    }
    for (const chip of rightLayout.chips) {
      chip.bg.x += rightOffsetX;
      chip.text.x += rightOffsetX;
      container.add([chip.bg, chip.text]);
    }

    // Vertical perforation line + interactive Scissors Split button
    const perf = this.add.graphics();
    perf.lineStyle(2, 0x0284c7, 0.9);
    for (let py = -finalH * 0.44; py < finalH * 0.44; py += 10) {
      perf.lineBetween(0, py, 0, Math.min(py + 5, finalH * 0.44));
    }
    container.add(perf);

    const splitBtnBg = this.add
      .rectangle(0, 0, 44, 44, 0x0284c7)
      .setStrokeStyle(2, 0xe0f2fe)
      .setInteractive({ useHandCursor: true });
    const splitIcon = this.add
      .text(0, -6, '✂', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    const splitHint = this.add
      .text(0, 12, this.isTouchDevice ? 'SPLIT' : '[X]', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#e0f2fe',
      })
      .setOrigin(0.5);
    container.add([splitBtnBg, splitIcon, splitHint]);

    const strip: ActiveStrip = {
      id: this.nextStripId++,
      kind: 'mixed',
      priority,
      x: startX,
      y: this.beltY,
      width: stripW,
      height: finalH,
      state: 'belt',
      routeProgress: 0,
      routeStartX: startX,
      routeStartY: this.beltY,
      explanation: 'Mixed sentence! Split the Fact & Opinion clauses before the gate.',
      mixedSpec: spec,
      container,
      glowRect,
      chips: [...leftLayout.chips, ...rightLayout.chips],
    };

    splitBtnBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      if (this.screen !== 'playing' || strip.state !== 'belt') return;
      this.splitStrip(strip);
    });

    this.wireWordChips(strip);
    return strip;
  }

  private layoutWordChips(
    words: string[],
    triggerMap: Map<string, RouteTarget>,
    fontSize: number,
    maxLineW: number
  ): { chips: WordChip[]; contentW: number; contentH: number } {
    const gapX = 6;
    const lineH = fontSize + 12;

    interface MeasuredWord {
      word: string;
      w: number;
      h: number;
      triggerKind: RouteTarget | null;
      text: Phaser.GameObjects.Text;
    }

    const lines: MeasuredWord[][] = [[]];
    const lineWidths: number[] = [0];

    for (const word of words) {
      const txt = this.add
        .text(0, 0, word, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: `${fontSize}px`,
          fontStyle: 'bold',
          color: '#0f172a',
        })
        .setOrigin(0.5);
      const w = Math.ceil(txt.width) + 8;
      const h = Math.ceil(txt.height) + 4;
      const norm = normalizeWord(word);
      const triggerKind = triggerMap.get(norm) ?? null;

      const curIdx = lines.length - 1;
      const nextW = lineWidths[curIdx] === 0 ? w : lineWidths[curIdx] + gapX + w;
      if (lineWidths[curIdx] > 0 && nextW > maxLineW) {
        lines.push([{ word, w, h, triggerKind, text: txt }]);
        lineWidths.push(w);
      } else {
        lines[curIdx].push({ word, w, h, triggerKind, text: txt });
        lineWidths[curIdx] = nextW;
      }
    }

    const totalH = lines.length * lineH;
    const maxW = Math.max(...lineWidths, 80);
    const chips: WordChip[] = [];

    for (let li = 0; li < lines.length; li++) {
      const line = lines[li];
      const lw = lineWidths[li];
      let curX = -lw * 0.5;
      const cy = -totalH * 0.5 + li * lineH + lineH * 0.5;

      for (const item of line) {
        const cx = curX + item.w * 0.5;
        item.text.setPosition(cx, cy);
        const bg = this.add
          .rectangle(cx, cy, item.w, Math.max(item.h, 24), 0xe2e8f0, 0.01)
          .setInteractive({ useHandCursor: true });
        chips.push({
          bg,
          text: item.text,
          triggerKind: item.triggerKind,
          scanned: false,
        });
        curX += item.w + gapX;
      }
    }

    return { chips, contentW: maxW, contentH: totalH };
  }

  private wireWordChips(strip: ActiveStrip): void {
    for (const chip of strip.chips) {
      chip.bg.on('pointerover', () => {
        if (this.screen !== 'playing' || strip.state !== 'belt' || chip.scanned) return;
        chip.bg.setFillStyle(0xcbd5e1, 0.45);
      });
      chip.bg.on('pointerout', () => {
        if (chip.scanned) return;
        chip.bg.setFillStyle(0xe2e8f0, 0.01);
      });
      chip.bg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation?.();
        if (this.screen !== 'playing' || strip.state !== 'belt') return;
        this.scanWordChip(strip, chip);
      });
    }
  }

  private scanWordChip(strip: ActiveStrip, chip: WordChip): void {
    if (chip.scanned) return;
    chip.scanned = true;
    const worldX = strip.x + chip.bg.x;
    const worldY = strip.y + chip.bg.y;

    if (chip.triggerKind === 'fact') {
      chip.bg.setFillStyle(COLOR_TEAL, 0.95);
      chip.text.setColor('#ffffff');
      this.score += 15;
      this.hooks?.sound.playSfx('word_blip', { volume: 0.7, rate: 1.1 });
      this.spawnFloatingText(worldX, worldY - 22, '+15 FACT DATA', '#2dd4bf', '13px');
      this.refreshHud();
    } else if (chip.triggerKind === 'opinion') {
      chip.bg.setFillStyle(COLOR_AMBER, 0.95);
      chip.text.setColor('#0f172a');
      this.score += 15;
      this.hooks?.sound.playSfx('word_blip', { volume: 0.7, rate: 0.92 });
      this.spawnFloatingText(worldX, worldY - 22, '+15 OPINION CLUE', '#fbbf24', '13px');
      this.refreshHud();
    } else {
      chip.bg.setFillStyle(0x94a3b8, 0.35);
      this.hooks?.sound.playSfx('word_blip', { volume: 0.35, rate: 0.75 });
    }
  }

  private splitStrip(strip: ActiveStrip): void {
    const spec = strip.mixedSpec;
    if (!spec) return;

    const origX = strip.x;
    const wasPriority = strip.priority;
    this.hooks?.sound.playSfx('clause_snip', { volume: 0.85 });
    navigator.vibrate?.(15);
    this.spawnConfetti(origX, this.beltY, COLOR_SKY, 12);
    this.spawnFloatingText(origX, this.beltY - 38, '✂ SPLIT! +25', '#7dd3fc', '15px');
    this.score += 25;

    // Destroy original mixed strip
    this.destroyStrip(strip);

    // Create right (leading) clause ahead and left (trailing) clause behind with safe spacing
    const rightSpec: SimpleSentenceSpec = {
      id: `${spec.id}_r`,
      kind: spec.rightKind,
      text: spec.rightText,
      triggers: spec.rightTriggers,
      explanation: spec.rightExplanation,
      minShift: spec.minShift,
    };
    const leftSpec: SimpleSentenceSpec = {
      id: `${spec.id}_l`,
      kind: spec.leftKind,
      text: spec.leftText,
      triggers: spec.leftTriggers,
      explanation: spec.leftExplanation,
      minShift: spec.minShift,
    };

    const leadX = Math.min(this.gateX - 110, origX + 74);
    const leadStrip = this.createSimpleStrip(rightSpec, wasPriority, leadX);
    const trailX = leadX - leadStrip.width * 0.5 - 155;
    const trailStrip = this.createSimpleStrip(leftSpec, false, trailX);

    // Push any strips behind trailStrip backward so nothing overlaps
    const beltBehind = this.activeStrips
      .filter((s) => s.state === 'belt' && s.x < origX)
      .sort((a, b) => b.x - a.x);
    let cursorLeft = trailStrip.x - trailStrip.width * 0.5;
    for (const behind of beltBehind) {
      const desiredRight = cursorLeft - 36;
      if (behind.x + behind.width * 0.5 > desiredRight) {
        behind.x = desiredRight - behind.width * 0.5;
        behind.container.x = behind.x;
      }
      cursorLeft = behind.x - behind.width * 0.5;
    }

    this.activeStrips.push(leadStrip, trailStrip);

    // Subtle pop tween on both halves
    leadStrip.container.setScale(0.92);
    trailStrip.container.setScale(0.92);
    this.tweens.add({ targets: [leadStrip.container, trailStrip.container], scaleX: 1, scaleY: 1, duration: 160, ease: 'Back.easeOut' });
    this.refreshHud();
  }

  // --- Core Simulation Step ---

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.pollGamepad();
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    if (this.screen === 'title') {
      // Gentle ambient conveyor motion on title screen
      this.conveyorTile.tilePositionX -= 42 * dt;
      return;
    }
    if (this.screen !== 'playing') return;

    this.simTime += dt;
    const cfg = getShiftConfig(this.shift);
    const speedScale = this.viewW / 1280;
    const beltSpeedPx = cfg.beltSpeed * Math.max(0.72, speedScale);

    // Scroll conveyor belt texture rightward
    this.conveyorTile.tilePositionX -= beltSpeedPx * dt;

    // Spawn timer
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnNextSentence();
      this.spawnTimer = cfg.spawnInterval;
    }

    // Move strips
    const gateTriggerX = this.gateX - 16;
    for (let i = this.activeStrips.length - 1; i >= 0; i--) {
      const strip = this.activeStrips[i];
      if (strip.glowRect) {
        strip.glowRect.setAlpha(0.2 + 0.16 * Math.sin(this.simTime * 7));
      }

      if (strip.state === 'belt') {
        strip.x += beltSpeedPx * dt;
        strip.container.x = strip.x;

        if (strip.x + strip.width * 0.42 >= gateTriggerX) {
          this.evaluateStripAtGate(strip);
        }
      } else if (strip.state === 'routing') {
        strip.routeProgress += dt * 2.8;
        const t = Math.min(1, strip.routeProgress);
        const targetY = strip.routeTarget === 'fact' ? this.factChuteY : this.opinionChuteY;
        const targetX = this.chuteX + 24;
        strip.x = Phaser.Math.Linear(strip.routeStartX, targetX, t);
        strip.y = Phaser.Math.Linear(strip.routeStartY, targetY, t);
        strip.container.setPosition(strip.x, strip.y);
        strip.container.setScale(1 - t * 0.45);
        strip.container.setAlpha(1 - t * 0.85);
        if (t >= 1) {
          this.destroyStrip(strip);
        }
      }
    }
  }

  private evaluateStripAtGate(strip: ActiveStrip): void {
    strip.state = 'routing';
    strip.routeTarget = this.gateTarget;
    strip.routeStartX = strip.x;
    strip.routeStartY = strip.y;
    strip.routeProgress = 0;

    this.sortedCount += 1;

    if (strip.kind === 'mixed') {
      // Failed to split mixed sentence!
      this.handleMistake(strip, 'UNSPLIT MIXED HEADLINE!', strip.explanation);
      return;
    }

    if (strip.kind === this.gateTarget) {
      this.handleCorrectSort(strip);
    } else {
      const expected = strip.kind === 'fact' ? 'NEWS WIRE (FACT)' : 'OP-ED DESK (OPINION)';
      this.handleMistake(strip, `MISROUTED → NEEDED ${expected}`, strip.explanation);
    }
  }

  private handleCorrectSort(strip: ActiveStrip): void {
    this.correctCount += 1;
    this.streak += 1;
    this.bestStreakRun = Math.max(this.bestStreakRun, this.streak);

    const pts = 100 * this.getStreakMultiplier();
    this.score += pts;
    this.stampCharge = Math.min(100, this.stampCharge + 100 / STAMP_SORTS_PER_CHARGE);

    this.hooks?.sound.playSfx('sort_correct', { volume: 0.8, jitter: 0.04 });
    navigator.vibrate?.(12);
    this.triggerFlash(COLOR_GREEN, 0.2);

    const destY = this.gateTarget === 'fact' ? this.factChuteY : this.opinionChuteY;
    this.spawnFloatingText(this.chuteX, destY - 46, `+${pts} VERIFIED!`, '#4ade80', '17px');
    this.spawnConfetti(this.chuteX - 30, destY, strip.kind === 'fact' ? COLOR_TEAL_BRIGHT : COLOR_AMBER_BRIGHT, 10);

    this.setEditorExpression(1, 1000);
    this.setFeedback(
      strip.kind === 'fact' ? 'CLEAN FACT → NEWS WIRE' : 'OPINION FLAGGED → OP-ED DESK',
      strip.explanation,
      COLOR_GREEN
    );

    this.checkShiftAdvance();
    this.updateRecords();
    this.refreshHud();
  }

  private handleMistake(strip: ActiveStrip, title: string, reason: string): void {
    this.streak = 0;
    this.reputation = Math.max(0, this.reputation - MISTAKE_PENALTY);

    this.hooks?.sound.playSfx('sort_wrong', { volume: 0.85 });
    navigator.vibrate?.([35, 30, 35]);
    this.triggerFlash(COLOR_RED, 0.28);
    this.cameras.main.shake(180, 0.008);

    const destY = this.gateTarget === 'fact' ? this.factChuteY : this.opinionChuteY;
    this.spawnFloatingText(this.chuteX, destY - 46, `-${MISTAKE_PENALTY}% REP`, '#f87171', '17px');

    this.setEditorExpression(2, 1400);
    this.setFeedback(title, reason, COLOR_RED);
    this.refreshHud();

    if (this.reputation <= 0) {
      this.triggerGameOver();
    }
  }

  private checkShiftAdvance(): void {
    const cfg = getShiftConfig(this.shift);
    if (this.correctCount >= cfg.targetSorts && this.shift < 5) {
      this.shift += 1;
      const nextCfg = getShiftConfig(this.shift);
      this.reputation = Math.min(MAX_REPUTATION, this.reputation + 10);
      this.hooks?.sound.playSfx('shift_up', { volume: 0.85 });
      this.spawnFloatingText(this.viewW * 0.45, this.beltY - 76, `${nextCfg.title}!`, '#2dd4bf', '22px');
      this.setFeedback(`${nextCfg.title} (+10% REP)`, nextCfg.subtitle, COLOR_TEAL);
    }
  }

  private triggerGameOver(): void {
    this.screen = 'gameover';
    this.hooks?.sound.setConveyorHum(false);
    this.updateRecords();

    const accuracy =
      this.sortedCount > 0 ? Math.round((this.correctCount / this.sortedCount) * 100) : 0;
    const summary: GameSummary = {
      score: this.score,
      highScore: Math.max(this.hooks?.getHighScore() ?? 0, this.score),
      accuracy,
      bestStreak: this.bestStreakRun,
      shift: this.shift,
      sortedCount: this.sortedCount,
      correctCount: this.correctCount,
    };
    this.hooks?.onScreenChange('gameover', summary);
  }

  private updateRecords(): void {
    const prevHigh = this.hooks?.getHighScore() ?? 0;
    const prevStreak = this.hooks?.getBestStreak() ?? 0;
    if (this.score > prevHigh || this.bestStreakRun > prevStreak) {
      this.hooks?.onRecordsUpdated(
        Math.max(prevHigh, this.score),
        Math.max(prevStreak, this.bestStreakRun)
      );
    }
  }

  private pollGamepad(): void {
    if (this.screen !== 'playing') return;
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const pressed = (idx: number): boolean => {
      const now = Boolean(pad.buttons[idx]?.pressed);
      const was = Boolean(this.prevGamepadButtons[idx]);
      this.prevGamepadButtons[idx] = now;
      return now && !was;
    };

    if (pressed(12)) this.flipGate('fact');       // D-pad Up
    if (pressed(13)) this.flipGate('opinion');    // D-pad Down
    if (pressed(0)) this.flipGate();              // A button toggles gate
    if (pressed(2)) this.splitFrontMixed();       // X button splits mixed
    if (pressed(1) || pressed(3)) this.useStamp(); // B / Y button uses stamp
    if (pressed(9)) this.pauseGame();             // Start button pauses
  }

  // --- FX Helpers ---

  private triggerFlash(color: number, alpha: number): void {
    this.screenFlash.setFillStyle(color, alpha);
    this.tweens.killTweensOf(this.screenFlash);
    this.tweens.add({
      targets: this.screenFlash,
      alpha: 0,
      duration: 280,
      ease: 'Quad.easeOut',
    });
  }

  private spawnFloatingText(x: number, y: number, label: string, color: string, fontSize: string): void {
    const txt = this.add
      .text(x, y, label, {
        fontFamily: 'SpaceMono, monospace',
        fontSize,
        fontStyle: 'bold',
        color,
        stroke: '#0f172a',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.fxLayer.add(txt);
    this.tweens.add({
      targets: txt,
      y: y - 42,
      alpha: 0,
      duration: 780,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private spawnConfetti(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const p = this.add.rectangle(x, y, 7, 7, i % 2 === 0 ? color : COLOR_NEWSPRINT);
      this.fxLayer.add(p);
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 32 + Math.random() * 54;
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        angle: (Math.random() - 0.5) * 360,
        alpha: 0,
        duration: 420 + Math.random() * 200,
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private destroyStrip(strip: ActiveStrip): void {
    const idx = this.activeStrips.indexOf(strip);
    if (idx !== -1) this.activeStrips.splice(idx, 1);
    if (strip.container && strip.container.active) {
      strip.container.destroy(true);
    }
  }

  private clearAllStrips(): void {
    for (const strip of [...this.activeStrips]) {
      this.destroyStrip(strip);
    }
    this.activeStrips = [];
  }

  public getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      highScore: Math.max(this.hooks?.getHighScore() ?? 0, this.score),
      streak: this.streak,
      bestStreak: Math.max(this.hooks?.getBestStreak() ?? 0, this.bestStreakRun),
      reputation: this.reputation,
      maxReputation: MAX_REPUTATION,
      lives: Math.ceil(this.reputation / MISTAKE_PENALTY),
      shift: this.shift,
      gateTarget: this.gateTarget,
      stampCharge: Math.round(this.stampCharge),
      stampReady: this.stampCharge >= 100,
      activeStrips: this.activeStrips.filter((s) => s.state === 'belt').length,
      sortedCount: this.sortedCount,
      correctCount: this.correctCount,
      player: { x: Math.round(this.gateX), y: Math.round(this.beltY) },
    };
  }
}
