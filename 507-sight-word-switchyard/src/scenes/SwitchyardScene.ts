import Phaser from 'phaser';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import {
  BRANCH_END_X,
  BRANCH_YS,
  JUNCTION_X,
  MAIN_Y,
  SIGN_X,
  TrackGeometry,
  WORLD_H,
  WORLD_W,
} from '../track/TrackGeometry';
import {
  SIGHT_WORDS,
  buildBranchOptions,
  pickShiftWords,
} from '../data/sightWords';
import { SwitchyardAudio } from '../audio/sfx';
import type {
  GameMode,
  PersistentRecords,
  SightWordEntry,
  SwitchyardState,
} from '../types';

const DEFAULT_RECORDS: PersistentRecords = {
  highScore: 0,
  bestStreak: 0,
  shiftsCompleted: 0,
};

const SHIFT_TOTAL_TRAINS = 12;
const STREAK_SPARKLE_THRESHOLD = 3;

interface BranchSignUI {
  index: number;
  container: Phaser.GameObjects.Container;
  boardBg: Phaser.GameObjects.Graphics;
  leverHandle: Phaser.GameObjects.Container;
  lamp: Phaser.GameObjects.Arc;
  wordText: Phaser.GameObjects.Text;
  keyBadgeText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
}

interface SteamPuff {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
}

interface SparkleParticle {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  rotSpeed: number;
}

export class SwitchyardScene extends Phaser.Scene {
  private audio!: SwitchyardAudio;
  private tracks!: TrackGeometry;

  // Persistent lifetime records
  private records: PersistentRecords = { ...DEFAULT_RECORDS };
  private unsubscribeAutoSave: (() => void) | null = null;

  // World display objects
  private activeTrackGfx!: Phaser.GameObjects.Graphics;
  private junctionLever!: Phaser.GameObjects.Container;
  private junctionLamps: Phaser.GameObjects.Arc[] = [];
  private branchSigns: BranchSignUI[] = [];

  // Train & trolley entities
  private locomotive!: Phaser.GameObjects.Image;
  private car1!: Phaser.GameObjects.Image;
  private car2!: Phaser.GameObjects.Image;
  private trolley!: Phaser.GameObjects.Image;

  // Particles
  private steamPuffs: SteamPuff[] = [];
  private sparkles: SparkleParticle[] = [];
  private steamTimer = 0;
  private sparkleTimer = 0;

  // Screen-space HUD (scrollFactor 0)
  private hudRoot!: Phaser.GameObjects.Container;
  private scorePlate!: Phaser.GameObjects.Container;
  private scoreText!: Phaser.GameObjects.Text;
  private trainText!: Phaser.GameObjects.Text;

  private paBanner!: Phaser.GameObjects.Container;
  private paBg!: Phaser.GameObjects.Graphics;
  private paLabel!: Phaser.GameObjects.Text;
  private paSubLabel!: Phaser.GameObjects.Text;
  private paHitZone!: Phaser.GameObjects.Zone;

  private streakPlate!: Phaser.GameObjects.Container;
  private streakBg!: Phaser.GameObjects.Graphics;
  private streakText!: Phaser.GameObjects.Text;
  private doubleBadgeText!: Phaser.GameObjects.Text;

  private muteBtn!: Phaser.GameObjects.Container;
  private muteIconText!: Phaser.GameObjects.Text;

  // Maintenance review modal (in-canvas cozy wooden card)
  private reviewCard!: Phaser.GameObjects.Container;
  private reviewWordPrefix!: Phaser.GameObjects.Text;
  private reviewWordTricky!: Phaser.GameObjects.Text;
  private reviewWordSuffix!: Phaser.GameObjects.Text;
  private reviewTrickyBg!: Phaser.GameObjects.Graphics;
  private reviewTipText!: Phaser.GameObjects.Text;

  // Gameplay state
  private shiftQueue: SightWordEntry[] = [];
  private currentEntry: SightWordEntry = SIGHT_WORDS[0];
  private missedWords: SightWordEntry[] = [];
  private trainDist = 0;
  private trainSpeed = 105;
  private activeBranch = 1;
  private trolleyT = 0;
  private maintenanceTimer = 0;
  private pulseTime = 0;
  private paReplayCount = 0;
  private captionVisible = false;
  private isPaused = false;
  private lastGamepadButtons: boolean[] = [];

  // Title-screen live background train loop
  private titleTrainDist = 0;

  // Resize listener ref for clean teardown
  private resizeHandler: ((size: Phaser.Structs.Size) => void) | null = null;

  public gameState: SwitchyardState = {
    screen: 'title',
    mode: 'shift',
    score: 0,
    lives: 3,
    streak: 0,
    bestStreak: 0,
    doublePoints: false,
    trainNumber: 0,
    totalTrains: SHIFT_TOTAL_TRAINS,
    correctCount: 0,
    missedCount: 0,
    selectedBranch: null,
    correctBranch: 1,
    targetWord: '',
    branchWords: ['', '', ''],
    phase: 'idle',
    muted: false,
    player: { x: JUNCTION_X, y: MAIN_Y, selectedBranch: null },
  };

  // DOM callbacks wired from main.ts
  public onReady?: (records: PersistentRecords) => void;
  public onShiftComplete?: (summary: {
    score: number;
    accuracy: number;
    bestStreak: number;
    missedWords: SightWordEntry[];
    highScore: number;
    mode: GameMode;
  }) => void;

  constructor() {
    super({ key: 'SwitchyardScene' });
  }

  public preload(): void {
    this.load.image('tabletop_bg', 'assets/backgrounds/tabletop_bg.png');
    this.load.image('locomotive', 'assets/sprites/locomotive.png');
    this.load.image('freight_car', 'assets/sprites/freight_car.png');
    this.load.image('sparkling_car', 'assets/sprites/sparkling_car.png');
    this.load.image('maintenance_trolley', 'assets/sprites/maintenance_trolley.png');
    this.load.image('pine_tree', 'assets/sprites/pine_tree.png');
    this.load.image('station_building', 'assets/sprites/station_building.png');
  }

  public create(): void {
    // Reset per-run state cleanly
    this.steamPuffs = [];
    this.sparkles = [];
    this.branchSigns = [];
    this.junctionLamps = [];
    this.isPaused = false;
    this.pulseTime = 0;
    this.titleTrainDist = 80;

    if (!this.audio) {
      this.audio = new SwitchyardAudio();
    }
    this.tracks = new TrackGeometry();
    this.gameState.muted = this.audio.isMuted();

    this.ensureParticleTextures();
    this.buildWorld();
    this.buildTrainEntities();
    this.buildBranchSigns();
    this.buildHud();
    this.buildMaintenanceCard();
    this.bindInputs();

    // Responsive camera + HUD layout
    this.applyLayout(this.scale.width, this.scale.height);
    this.resizeHandler = (size: Phaser.Structs.Size) => {
      this.applyLayout(size.width, size.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = null;
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    });

    // Hydrate saved records asynchronously
    void this.hydrateRecords();
  }

  private async hydrateRecords(): Promise<void> {
    try {
      const saved = await loadState<PersistentRecords>('switchyard_records', DEFAULT_RECORDS);
      this.records = {
        highScore: Number.isFinite(saved?.highScore) ? Math.max(0, saved.highScore) : 0,
        bestStreak: Number.isFinite(saved?.bestStreak) ? Math.max(0, saved.bestStreak) : 0,
        shiftsCompleted: Number.isFinite(saved?.shiftsCompleted) ? Math.max(0, saved.shiftsCompleted) : 0,
      };
    } catch {
      this.records = { ...DEFAULT_RECORDS };
    }

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        switchyard_records: {
          highScore: Math.max(this.records.highScore, this.gameState.score),
          bestStreak: Math.max(this.records.bestStreak, this.gameState.bestStreak),
          shiftsCompleted: this.records.shiftsCompleted,
        },
      }),
      { intervalMs: 12000 }
    );

    this.onReady?.(this.records);
  }

  private ensureParticleTextures(): void {
    if (!this.textures.exists('steam_puff')) {
      const c = this.textures.createCanvas('steam_puff', 64, 64);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255, 252, 244, 0.95)');
        grad.addColorStop(0.6, 'rgba(244, 240, 232, 0.7)');
        grad.addColorStop(1, 'rgba(244, 240, 232, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        c.refresh();
      }
    }

    if (!this.textures.exists('gold_star')) {
      const c = this.textures.createCanvas('gold_star', 32, 32);
      if (c) {
        const ctx = c.getContext();
        ctx.translate(16, 16);
        ctx.fillStyle = '#ffe97d';
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 === 0 ? 13 : 5;
          const a = (i * Math.PI) / 4;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        c.refresh();
      }
    }
  }

  private buildWorld(): void {
    // Tabletop diorama background
    const bg = this.add.image(WORLD_W / 2, WORLD_H / 2, 'tabletop_bg');
    bg.setDisplaySize(WORLD_W, WORLD_H);
    bg.setDepth(0);

    // Static track ballast, sleepers, and steel rails
    const staticTracks = this.add.graphics();
    staticTracks.setDepth(5);
    this.tracks.drawStaticTracks(staticTracks);

    // Dynamic active branch highlight & switch tongues
    this.activeTrackGfx = this.add.graphics();
    this.activeTrackGfx.setDepth(6);
    this.tracks.drawActiveSwitch(this.activeTrackGfx, null, 0);

    // Cozy wooden station platform strip beside incoming track
    const platGfx = this.add.graphics();
    platGfx.setDepth(7);
    platGfx.fillStyle(0x22160c, 0.35);
    platGfx.fillRoundedRect(104, 256, 254, 66, 8);
    platGfx.fillStyle(0xb98249, 1);
    platGfx.fillRoundedRect(100, 250, 252, 64, 8);
    platGfx.lineStyle(3, 0x6f4421, 1);
    platGfx.strokeRoundedRect(100, 250, 252, 64, 8);
    // Plank lines
    platGfx.lineStyle(1.5, 0x8b582c, 0.65);
    for (let x = 122; x < 346; x += 22) {
      platGfx.lineBetween(x, 253, x, 311);
    }
    // Safety yellow platform edge
    platGfx.fillStyle(0xf2c249, 0.9);
    platGfx.fillRect(106, 304, 240, 5);

    // Station building roof overlooking the platform
    const station = this.add.image(226, 178, 'station_building');
    station.setScale(0.56);
    station.setDepth(12);

    // Small wooden depot plaque on platform
    const depotLabel = this.add.text(226, 280, 'SWITCHYARD DEPOT', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '15px',
      color: '#3a1f0e',
      stroke: '#f8e3b8',
      strokeThickness: 3,
    });
    depotLabel.setOrigin(0.5);
    depotLabel.setDepth(13);

    // Junction brass lever control box (just below junction)
    this.buildJunctionControlBox();

    // Lush miniature pine tree clusters around the edges (keeping tracks & signs unobstructed)
    const treePlacements: Array<{ x: number; y: number; scale: number; rot: number }> = [
      { x: 96, y: 120, scale: 0.44, rot: 0.2 },
      { x: 376, y: 122, scale: 0.38, rot: 1.4 },
      { x: 545, y: 112, scale: 0.35, rot: 2.6 },
      { x: 1188, y: 108, scale: 0.42, rot: 0.7 },
      { x: 114, y: 588, scale: 0.46, rot: 1.9 },
      { x: 560, y: 618, scale: 0.38, rot: 0.5 },
      { x: 1192, y: 616, scale: 0.42, rot: 2.1 },
      { x: 1195, y: 274, scale: 0.27, rot: 1.1 },
      { x: 1195, y: 446, scale: 0.27, rot: 2.8 },
    ];
    for (const tp of treePlacements) {
      const shadow = this.add.ellipse(tp.x + 6, tp.y + 8, 190 * tp.scale, 180 * tp.scale, 0x162611, 0.32);
      shadow.setDepth(10);
      const tree = this.add.image(tp.x, tp.y, 'pine_tree');
      tree.setScale(tp.scale);
      tree.setRotation(tp.rot);
      tree.setDepth(11);
    }
  }

  private buildJunctionControlBox(): void {
    const bx = JUNCTION_X + 6;
    const by = MAIN_Y + 62;

    const box = this.add.graphics();
    box.setDepth(14);
    box.fillStyle(0x28170b, 0.45);
    box.fillRoundedRect(bx - 36, by - 20, 76, 46, 10);
    box.fillStyle(0x6d4222, 1);
    box.fillRoundedRect(bx - 38, by - 24, 76, 46, 10);
    box.lineStyle(3, 0xd8a84e, 1);
    box.strokeRoundedRect(bx - 38, by - 24, 76, 46, 10);

    // 3 branch indicator lamps on the box
    this.junctionLamps = [];
    for (let i = 0; i < 3; i++) {
      const lamp = this.add.circle(bx - 22 + i * 22, by + 10, 5.5, 0x3b2c1e);
      lamp.setStrokeStyle(1.5, 0xd8a84e);
      lamp.setDepth(15);
      this.junctionLamps.push(lamp);
    }

    // Master pivoting brass lever
    this.junctionLever = this.add.container(bx, by - 8);
    this.junctionLever.setDepth(16);
    const arm = this.add.rectangle(0, -12, 6, 26, 0xdfaf50);
    arm.setStrokeStyle(1.5, 0x6b4118);
    const knob = this.add.circle(0, -25, 7, 0xb82e24);
    knob.setStrokeStyle(2, 0xf5d68a);
    const pivot = this.add.circle(0, 0, 5, 0x996d27);
    this.junctionLever.add([arm, knob, pivot]);
  }

  private buildTrainEntities(): void {
    // Locomotive + 2 coupled freight cars (car1 & car2 activate on streaks!)
    // Locomotive opaque body height is 117px -> scale 0.42 gives ~49px tall train fitting 30px rail gauge nicely
    this.car2 = this.add.image(-300, MAIN_Y, 'sparkling_car');
    this.car2.setScale(0.41);
    this.car2.setDepth(18);
    this.car2.setVisible(false);

    this.car1 = this.add.image(-200, MAIN_Y, 'freight_car');
    this.car1.setScale(0.39);
    this.car1.setDepth(19);
    this.car1.setVisible(true);

    this.locomotive = this.add.image(-100, MAIN_Y, 'locomotive');
    this.locomotive.setScale(0.42);
    this.locomotive.setDepth(20);

    // Friendly Maintenance Trolley parked on siding
    const startPose = this.tracks.sampleMaintenanceSiding(0);
    this.trolley = this.add.image(startPose.x, startPose.y, 'maintenance_trolley');
    this.trolley.setScale(0.34);
    this.trolley.setRotation(startPose.angle);
    this.trolley.setDepth(17);
  }

  private buildBranchSigns(): void {
    for (let i = 0; i < 3; i++) {
      const sy = BRANCH_YS[i];
      // Offset sign slightly above/beside the track or straddling with a gantry look
      const container = this.add.container(SIGN_X, sy);
      container.setDepth(25);

      const boardBg = this.add.graphics();

      // Brass switch lever mounted on the left edge of each sign
      const leverHandle = this.add.container(-126, 0);
      const leverBase = this.add.circle(0, 0, 12, 0x6e4320);
      leverBase.setStrokeStyle(2.5, 0xe5b95c);
      const leverRod = this.add.rectangle(0, -14, 6, 26, 0xe6b84c);
      leverRod.setStrokeStyle(1.5, 0x5c3614);
      const leverKnob = this.add.circle(0, -28, 9, 0xb83328);
      leverKnob.setStrokeStyle(2, 0xffe49c);
      leverHandle.add([leverRod, leverKnob, leverBase]);
      leverHandle.setRotation(-0.45);

      // Status lamp on right edge
      const lamp = this.add.circle(110, 0, 9, 0x473322);
      lamp.setStrokeStyle(2, 0xd8a84e);

      // Key badge [1] [2] [3]
      const keyBadgeText = this.add.text(-94, 0, `${i + 1}`, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '22px',
        color: '#fff6df',
        stroke: '#4e2912',
        strokeThickness: 4,
      });
      keyBadgeText.setOrigin(0.5);

      // Sight word label (large, crisp, K-G2 readable)
      const demoWords = ['because', 'through', 'enough'];
      const wordText = this.add.text(4, 0, demoWords[i] ?? 'because', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#2c1709',
      });
      wordText.setOrigin(0.5);

      // Generous interactive hit zone covering the entire wooden sign + lever
      const hitZone = this.add.zone(-4, 0, 290, 96);
      hitZone.setInteractive({ useHandCursor: true });
      hitZone.on('pointerdown', () => {
        this.selectBranch(i);
      });
      hitZone.on('pointerover', () => {
        if (this.gameState.screen === 'playing' && this.gameState.phase === 'approaching') {
          this.tweens.add({
            targets: container,
            scaleX: 1.04,
            scaleY: 1.04,
            duration: 90,
            ease: 'Quad.easeOut',
          });
        }
      });
      hitZone.on('pointerout', () => {
        this.tweens.add({
          targets: container,
          scaleX: 1,
          scaleY: 1,
          duration: 90,
          ease: 'Quad.easeOut',
        });
      });

      container.add([boardBg, leverHandle, lamp, keyBadgeText, wordText, hitZone]);

      const signUI: BranchSignUI = {
        index: i,
        container,
        boardBg,
        leverHandle,
        lamp,
        wordText,
        keyBadgeText,
        hitZone,
      };
      this.drawSignBoard(signUI, 'idle');
      this.branchSigns.push(signUI);
    }
  }

  private drawSignBoard(sign: BranchSignUI, state: 'idle' | 'selected' | 'correct' | 'hint'): void {
    const g = sign.boardBg;
    g.clear();

    const w = 252;
    const h = 76;
    const x = -w / 2;
    const y = -h / 2;

    // Cozy wooden gantry posts anchoring the overhead signboard on either side of the track
    g.fillStyle(0x522e14, 1);
    g.fillRoundedRect(x + 22, y - 9, 14, h + 18, 4);
    g.fillRoundedRect(x + w - 36, y - 9, 14, h + 18, 4);
    g.lineStyle(1.5, 0xd8a84e, 0.8);
    g.strokeRoundedRect(x + 22, y - 9, 14, h + 18, 4);
    g.strokeRoundedRect(x + w - 36, y - 9, 14, h + 18, 4);

    // Drop shadow
    g.fillStyle(0x1b1006, 0.42);
    g.fillRoundedRect(x + 4, y + 6, w, h, 14);

    // Outer wooden frame
    const borderCol =
      state === 'correct'
        ? 0x2f8f46
        : state === 'selected'
          ? 0xf0b532
          : state === 'hint'
            ? 0x4caf50
            : 0x6e4222;
    g.fillStyle(borderCol, 1);
    g.fillRoundedRect(x, y, w, h, 14);

    // Cream wooden plaque interior
    const fillCol =
      state === 'correct'
        ? 0xe8f9e4
        : state === 'selected'
          ? 0xfff3c4
          : state === 'hint'
            ? 0xecfae6
            : 0xfbf0d6;
    g.fillStyle(fillCol, 1);
    g.fillRoundedRect(x + 6, y + 6, w - 12, h - 12, 10);

    // Brass trim line
    g.lineStyle(2, state === 'selected' ? 0xd48d17 : 0xc6964b, 0.9);
    g.strokeRoundedRect(x + 6, y + 6, w - 12, h - 12, 10);

    // Brass key badge circle behind 1/2/3
    g.fillStyle(state === 'selected' ? 0xc43628 : 0x7b4c26, 1);
    g.fillCircle(-94, 0, 19);
    g.lineStyle(2, 0xf2c86b, 1);
    g.strokeCircle(-94, 0, 19);

    // Lamp glow
    if (state === 'correct' || state === 'hint') {
      sign.lamp.setFillStyle(0x4be06b);
    } else if (state === 'selected') {
      sign.lamp.setFillStyle(0xffd24c);
    } else {
      sign.lamp.setFillStyle(0x473322);
    }
  }

  private buildHud(): void {
    this.hudRoot = this.add.container(0, 0);
    this.hudRoot.setDepth(100);

    // 1) Score + Train Progress Plate
    this.scorePlate = this.add.container(0, 0);
    const scoreBg = this.add.graphics();
    scoreBg.fillStyle(0x3a2112, 0.92);
    scoreBg.fillRoundedRect(0, 0, 186, 56, 14);
    scoreBg.lineStyle(3, 0xd8a84e, 1);
    scoreBg.strokeRoundedRect(0, 0, 186, 56, 14);

    this.scoreText = this.add.text(14, 7, 'SCORE: 0', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '21px',
      color: '#ffefc7',
    });
    this.trainText = this.add.text(14, 32, 'Train 1 / 12', {
      fontFamily: '"Varela Round", sans-serif',
      fontSize: '14px',
      color: '#e8c996',
    });
    this.scorePlate.add([scoreBg, this.scoreText, this.trainText]);

    // 2) Top-Center Station PA Speaker Banner (clickable Replay PA button)
    this.paBanner = this.add.container(0, 0);
    this.paBg = this.add.graphics();
    this.drawPaBannerBg(false);

    this.paLabel = this.add.text(0, -8, '🔊  Replay PA', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '20px',
      color: '#fff6de',
    });
    this.paLabel.setOrigin(0.5);

    this.paSubLabel = this.add.text(0, 14, 'Listen & flip the matching track!', {
      fontFamily: '"Varela Round", sans-serif',
      fontSize: '13px',
      color: '#f5d79b',
    });
    this.paSubLabel.setOrigin(0.5);

    this.paHitZone = this.add.zone(0, 0, 290, 56);
    this.paHitZone.setInteractive({ useHandCursor: true });
    this.paHitZone.on('pointerdown', () => {
      this.replayPA();
    });
    this.paBanner.add([this.paBg, this.paLabel, this.paSubLabel, this.paHitZone]);

    // 3) Streak + 2x Sparkling Freight Plate
    this.streakPlate = this.add.container(0, 0);
    this.streakBg = this.add.graphics();
    this.drawStreakBg(false);

    this.streakText = this.add.text(92, 17, 'STREAK: 0', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '20px',
      color: '#ffefc7',
    });
    this.streakText.setOrigin(0.5);

    this.doubleBadgeText = this.add.text(92, 40, '3+ for 2× Freight', {
      fontFamily: '"Varela Round", sans-serif',
      fontSize: '12px',
      color: '#e8c996',
    });
    this.doubleBadgeText.setOrigin(0.5);
    this.streakPlate.add([this.streakBg, this.streakText, this.doubleBadgeText]);

    // 4) Audio Mute Toggle Button (48x48 comfortable tap target)
    this.muteBtn = this.add.container(0, 0);
    const muteBg = this.add.graphics();
    muteBg.fillStyle(0x3a2112, 0.92);
    muteBg.fillRoundedRect(-24, -24, 48, 48, 12);
    muteBg.lineStyle(3, 0xd8a84e, 1);
    muteBg.strokeRoundedRect(-24, -24, 48, 48, 12);
    this.muteIconText = this.add.text(0, 0, this.gameState.muted ? '🔇' : '🔊', {
      fontFamily: '"Varela Round", sans-serif',
      fontSize: '22px',
      color: '#fff6de',
    });
    this.muteIconText.setOrigin(0.5);
    const muteHit = this.add.zone(0, 0, 50, 50);
    muteHit.setInteractive({ useHandCursor: true });
    muteHit.on('pointerdown', () => {
      const muted = this.audio.toggleMute();
      this.gameState.muted = muted;
      this.muteIconText.setText(muted ? '🔇' : '🔊');
    });
    this.muteBtn.add([muteBg, this.muteIconText, muteHit]);

    // Keep HUD plates as top-level world-space containers pinned along the top oak frame
    for (const plate of [this.scorePlate, this.paBanner, this.streakPlate, this.muteBtn]) {
      plate.setDepth(100);
      plate.setVisible(false);
    }
  }

  private setHudVisible(visible: boolean): void {
    this.scorePlate.setVisible(visible);
    this.paBanner.setVisible(visible);
    this.streakPlate.setVisible(visible);
    this.muteBtn.setVisible(visible);
  }

  private drawPaBannerBg(highlight: boolean): void {
    this.paBg.clear();
    const w = 290;
    const h = 56;
    this.paBg.fillStyle(highlight ? 0x9c2b21 : 0x5c2017, 0.96);
    this.paBg.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
    this.paBg.lineStyle(3, highlight ? 0xffe28a : 0xd8a84e, 1);
    this.paBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);
  }

  private drawStreakBg(sparkling: boolean): void {
    this.streakBg.clear();
    this.streakBg.fillStyle(sparkling ? 0x9b6412 : 0x3a2112, 0.94);
    this.streakBg.fillRoundedRect(0, 0, 184, 56, 14);
    this.streakBg.lineStyle(3, sparkling ? 0xffe478 : 0xd8a84e, 1);
    this.streakBg.strokeRoundedRect(0, 0, 184, 56, 14);
  }

  private buildMaintenanceCard(): void {
    this.reviewCard = this.add.container(WORLD_W / 2, 238);
    this.reviewCard.setDepth(60);

    const cardBg = this.add.graphics();
    cardBg.fillStyle(0x1f1108, 0.45);
    cardBg.fillRoundedRect(-256, -86, 520, 180, 20);
    cardBg.fillStyle(0xfbf0d7, 1);
    cardBg.fillRoundedRect(-260, -90, 520, 180, 20);
    cardBg.lineStyle(5, 0x7b4c26, 1);
    cardBg.strokeRoundedRect(-260, -90, 520, 180, 20);
    cardBg.lineStyle(2, 0xd8a84e, 1);
    cardBg.strokeRoundedRect(-253, -83, 506, 166, 15);

    const header = this.add.text(0, -64, 'Maintenance Stop — Spot the Tricky Letters!', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '20px',
      color: '#8c2b20',
    });
    header.setOrigin(0.5);

    this.reviewTrickyBg = this.add.graphics();

    const wordStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Varela Round", sans-serif',
      fontSize: '46px',
      fontStyle: 'bold',
      color: '#341c0d',
    };
    this.reviewWordPrefix = this.add.text(0, -10, '', wordStyle).setOrigin(0, 0.5);
    this.reviewWordTricky = this.add.text(0, -10, '', {
      ...wordStyle,
      color: '#6e2108',
    }).setOrigin(0, 0.5);
    this.reviewWordSuffix = this.add.text(0, -10, '', wordStyle).setOrigin(0, 0.5);

    this.reviewTipText = this.add.text(0, 38, '', {
      fontFamily: '"Varela Round", sans-serif',
      fontSize: '18px',
      color: '#4f301a',
      align: 'center',
      wordWrap: { width: 470 },
    });
    this.reviewTipText.setOrigin(0.5);

    const continuePrompt = this.add.text(0, 70, 'Tap card or press Space to keep rolling', {
      fontFamily: '"Varela Round", sans-serif',
      fontSize: '13px',
      color: '#8a623f',
    });
    continuePrompt.setOrigin(0.5);

    const hit = this.add.zone(0, 0, 520, 180);
    hit.setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => {
      if (this.gameState.phase === 'maintenance') {
        this.finishMaintenanceStop();
      }
    });

    this.reviewCard.add([
      cardBg,
      header,
      this.reviewTrickyBg,
      this.reviewWordPrefix,
      this.reviewWordTricky,
      this.reviewWordSuffix,
      this.reviewTipText,
      continuePrompt,
      hit,
    ]);
    this.reviewCard.setVisible(false);
  }

  private bindInputs(): void {
    const kb = this.input.keyboard;
    if (!kb) return;

    kb.on('keydown-ONE', () => this.selectBranch(0));
    kb.on('keydown-TWO', () => this.selectBranch(1));
    kb.on('keydown-THREE', () => this.selectBranch(2));
    kb.on('keydown-NUMPAD_ONE', () => this.selectBranch(0));
    kb.on('keydown-NUMPAD_TWO', () => this.selectBranch(1));
    kb.on('keydown-NUMPAD_THREE', () => this.selectBranch(2));

    kb.on('keydown-UP', () => {
      if (this.gameState.screen !== 'playing' || this.gameState.phase !== 'approaching') return;
      const cur = this.gameState.selectedBranch ?? 1;
      this.selectBranch(Math.max(0, cur - 1));
    });
    kb.on('keydown-DOWN', () => {
      if (this.gameState.screen !== 'playing' || this.gameState.phase !== 'approaching') return;
      const cur = this.gameState.selectedBranch ?? 1;
      this.selectBranch(Math.min(2, cur + 1));
    });

    kb.on('keydown-R', () => {
      if (this.gameState.screen === 'playing') this.replayPA();
    });
    kb.on('keydown-M', () => {
      const muted = this.audio.toggleMute();
      this.gameState.muted = muted;
      this.muteIconText.setText(muted ? '🔇' : '🔊');
    });
    kb.on('keydown-SPACE', () => {
      if (this.gameState.phase === 'maintenance') {
        this.finishMaintenanceStop();
      } else if (this.gameState.screen === 'playing') {
        this.replayPA();
      }
    });
    kb.on('keydown-ENTER', () => {
      if (this.gameState.phase === 'maintenance') {
        this.finishMaintenanceStop();
      }
    });
  }

  private applyLayout(viewW: number, viewH: number): void {
    const cam = this.cameras.main;
    if (!cam) return;

    // Fit 1280x720 world cleanly into any desktop, editor pane, or mobile landscape viewport
    const zoom = Math.min(viewW / WORLD_W, viewH / WORLD_H);
    cam.setZoom(zoom);
    cam.centerOn(WORLD_W / 2, WORLD_H / 2);

    // Pin HUD plates cleanly along the top oak wooden border of the 1280x720 diorama
    const topY = 12;
    this.scorePlate.setScale(1);
    this.scorePlate.setPosition(22, topY);

    this.paBanner.setScale(1);
    this.paBanner.setPosition(WORLD_W / 2, topY + 28);

    this.muteBtn.setScale(1);
    this.muteBtn.setPosition(WORLD_W - 44, topY + 28);

    this.streakPlate.setScale(1);
    this.streakPlate.setPosition(WORLD_W - 44 - 36 - 184, topY);
  }

  /** Start a new Express Shift or Endless run. */
  public startGame(mode: GameMode = 'shift'): void {
    void this.audio.unlockAndStartBgm();

    this.gameState.screen = 'playing';
    this.gameState.mode = mode;
    this.gameState.score = 0;
    this.gameState.lives = 3;
    this.gameState.streak = 0;
    this.gameState.bestStreak = 0;
    this.gameState.doublePoints = false;
    this.gameState.trainNumber = 0;
    this.gameState.totalTrains = mode === 'shift' ? SHIFT_TOTAL_TRAINS : 999;
    this.gameState.correctCount = 0;
    this.gameState.missedCount = 0;
    this.gameState.selectedBranch = null;
    this.gameState.phase = 'idle';

    this.missedWords = [];
    this.shiftQueue = pickShiftWords(SHIFT_TOTAL_TRAINS);
    this.reviewCard.setVisible(false);
    this.setHudVisible(true);
    this.isPaused = false;

    this.updateHud();
    this.dispatchNextTrain();
  }

  public pauseGame(): void {
    this.isPaused = true;
  }

  public resumeGame(): void {
    this.isPaused = false;
  }

  public speakWord(word: string): void {
    void this.audio.unlockAndStartBgm();
    this.audio.announceWord(word, false);
  }

  public replayPA(): void {
    if (this.gameState.screen !== 'playing' || !this.gameState.targetWord) return;
    void this.audio.unlockAndStartBgm();
    this.paReplayCount++;
    const spoke = this.audio.announceWord(this.gameState.targetWord, true);
    // If speech synthesis is unavailable OR player replays 2+ times, show the word on the PA ticker as friendly support
    if (!spoke || this.paReplayCount >= 2) {
      this.captionVisible = true;
    }
    this.updatePaBannerText();
    this.pulsePaBanner();
  }

  public selectBranch(index: number): void {
    if (index < 0 || index > 2) return;
    if (this.gameState.screen !== 'playing' || this.gameState.phase !== 'approaching') return;

    void this.audio.unlockAndStartBgm();
    this.gameState.selectedBranch = index;
    this.gameState.player.selectedBranch = index;
    this.activeBranch = index;

    this.audio.playTrackClick();
    try {
      navigator.vibrate?.(12);
    } catch {
      // ignore
    }

    // Update branch sign visuals & flip brass levers
    for (let i = 0; i < 3; i++) {
      const sign = this.branchSigns[i];
      this.drawSignBoard(sign, i === index ? 'selected' : 'idle');
      this.tweens.add({
        targets: sign.leverHandle,
        rotation: i === index ? 0.52 : -0.45,
        duration: 140,
        ease: 'Back.easeOut',
      });
    }

    // Pivot master junction lever & light indicator lamp
    const leverAngles = [-0.62, 0, 0.62];
    this.tweens.add({
      targets: this.junctionLever,
      rotation: leverAngles[index],
      duration: 140,
      ease: 'Back.easeOut',
    });
    this.junctionLamps.forEach((lamp, i) => {
      lamp.setFillStyle(i === index ? 0xffd24c : 0x3b2c1e);
    });

    this.tracks.drawActiveSwitch(this.activeTrackGfx, index, 0.5);
  }

  private dispatchNextTrain(): void {
    if (this.gameState.mode === 'shift' && this.gameState.trainNumber >= SHIFT_TOTAL_TRAINS) {
      this.completeShift();
      return;
    }

    this.gameState.trainNumber++;
    if (this.shiftQueue.length === 0) {
      this.shiftQueue = pickShiftWords(SHIFT_TOTAL_TRAINS);
    }
    this.currentEntry = this.shiftQueue.shift()!;

    const { words, correctIndex } = buildBranchOptions(this.currentEntry);
    this.gameState.targetWord = this.currentEntry.word;
    this.gameState.branchWords = words;
    this.gameState.correctBranch = correctIndex;
    this.gameState.selectedBranch = null;
    this.gameState.player.selectedBranch = null;
    this.gameState.phase = 'approaching';

    this.paReplayCount = 0;
    this.captionVisible = !this.audio.isSpeechSupported();

    // Update wooden signs with the 3 sight words
    for (let i = 0; i < 3; i++) {
      const sign = this.branchSigns[i];
      sign.wordText.setText(words[i]);
      // Scale font slightly for 7-letter words so nothing ever clips
      sign.wordText.setFontSize(words[i].length >= 7 ? '29px' : '34px');
      this.drawSignBoard(sign, 'idle');
      sign.leverHandle.setRotation(-0.45);
    }

    this.junctionLever.setRotation(0);
    this.junctionLamps.forEach((l) => l.setFillStyle(0x3b2c1e));
    this.tracks.drawActiveSwitch(this.activeTrackGfx, null, 0);

    // Timetable speedup with streak combos (gentle for K-G2 at start, brisker on high streaks)
    // Incoming distance from s = 40 to junction (s = 625) is 585px -> ~5.6s at streak 0, ~3.4s at streak 6+
    const streakBoost = Math.min(this.gameState.streak, 6) * 11;
    this.trainSpeed = 104 + streakBoost;
    this.trainDist = 40;
    this.activeBranch = 1;

    // Configure coupled freight cars based on streak
    this.updateTrainCars();
    this.positionTrainAt(this.trainDist, 1);

    // Announce over station PA
    const spoke = this.audio.announceWord(this.currentEntry.word, true);
    if (!spoke) {
      this.captionVisible = true;
    }
    this.updatePaBannerText();
    this.pulsePaBanner();
    this.updateHud();
  }

  private updateTrainCars(): void {
    const streak = this.gameState.streak;
    const isSparkling = streak >= STREAK_SPARKLE_THRESHOLD;
    this.gameState.doublePoints = isSparkling;

    if (isSparkling) {
      this.car1.setTexture('sparkling_car');
      this.car1.setScale(0.41);
      this.car1.setVisible(true);
      this.car2.setVisible(streak >= 6);
    } else {
      this.car1.setTexture('freight_car');
      this.car1.setScale(0.39);
      this.car1.setVisible(true);
      this.car2.setVisible(false);
    }
  }

  private updatePaBannerText(): void {
    if (this.captionVisible && this.gameState.targetWord) {
      this.paLabel.setText(`🔊  PA: "${this.gameState.targetWord}"`);
      this.paSubLabel.setText('Tap here to hear again · Flip matching lever');
    } else {
      this.paLabel.setText('🔊  Replay PA');
      this.paSubLabel.setText('Listen carefully & flip the matching track!');
    }
  }

  private pulsePaBanner(): void {
    this.drawPaBannerBg(true);
    this.tweens.add({
      targets: this.paBanner,
      scaleX: this.paBanner.scaleX * 1.06,
      scaleY: this.paBanner.scaleY * 1.06,
      duration: 140,
      yoyo: true,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.drawPaBannerBg(false);
      },
    });
  }

  private updateHud(): void {
    this.scoreText.setText(`SCORE: ${this.gameState.score}`);
    if (this.gameState.mode === 'shift') {
      this.trainText.setText(`Train ${Math.min(this.gameState.trainNumber, SHIFT_TOTAL_TRAINS)} / ${SHIFT_TOTAL_TRAINS}`);
    } else {
      this.trainText.setText(`Endless #${this.gameState.trainNumber}`);
    }

    const sparkling = this.gameState.doublePoints;
    this.drawStreakBg(sparkling);
    this.streakText.setText(sparkling ? `★ STREAK: ${this.gameState.streak}` : `STREAK: ${this.gameState.streak}`);
    this.doubleBadgeText.setText(sparkling ? '2× SPARKLING FREIGHT!' : '3+ for 2× Freight');
    this.doubleBadgeText.setColor(sparkling ? '#fff3a8' : '#e8c996');
  }

  private evaluateJunctionArrival(): void {
    const picked = this.gameState.selectedBranch;
    const correct = this.gameState.correctBranch;

    if (picked === correct) {
      // Correct switch!
      this.gameState.correctCount++;
      this.gameState.streak++;
      this.gameState.bestStreak = Math.max(this.gameState.bestStreak, this.gameState.streak);
      this.updateTrainCars();

      const basePts = 100;
      const mult = this.gameState.doublePoints ? 2 : 1;
      const earned = basePts * mult;
      this.gameState.score += earned;
      this.gameState.phase = 'departing';
      this.activeBranch = correct;

      this.drawSignBoard(this.branchSigns[correct], 'correct');
      this.audio.playSteamWhistle(this.gameState.doublePoints);
      this.spawnSparkleBurst(SIGN_X, BRANCH_YS[correct], this.gameState.doublePoints ? 22 : 12);
      this.showFloatingPoints(
        JUNCTION_X + 60,
        MAIN_Y - 56,
        this.gameState.doublePoints ? `+${earned} (2×!)` : `+${earned}`,
        this.gameState.doublePoints ? '#ffe46b' : '#b7ff9e'
      );

      // Speed up smoothly through the switch
      this.trainSpeed = Math.max(360, this.trainSpeed * 2.9);
      this.updateHud();
    } else {
      // Missed switch (wrong branch or unswitched) -> friendly Maintenance Trolley stop!
      this.gameState.missedCount++;
      this.gameState.streak = 0;
      this.gameState.doublePoints = false;
      this.gameState.phase = 'maintenance';
      this.maintenanceTimer = 3.5;

      if (!this.missedWords.some((w) => w.word === this.currentEntry.word)) {
        this.missedWords.push(this.currentEntry);
      }

      this.updateTrainCars();
      this.updateHud();
      this.audio.playTrolleyBell();

      // Highlight the correct branch gently & show maintenance review card
      this.drawSignBoard(this.branchSigns[correct], 'hint');
      this.tracks.drawActiveSwitch(this.activeTrackGfx, correct, 0.4);
      this.showMaintenanceCard(this.currentEntry);

      // Re-announce the word so the child hears it paired with the highlighted tricky letters
      this.audio.announceWord(this.currentEntry.word, false);
    }
  }

  private showMaintenanceCard(entry: SightWordEntry): void {
    this.reviewWordPrefix.setText(entry.prefix);
    this.reviewWordTricky.setText(entry.tricky);
    this.reviewWordSuffix.setText(entry.suffix);
    this.reviewTipText.setText(entry.tip);

    // Measure and center prefix + tricky + suffix horizontally with a golden pill behind tricky
    const wPre = this.reviewWordPrefix.width;
    const wTri = this.reviewWordTricky.width;
    const wSuf = this.reviewWordSuffix.width;
    const padX = 8;
    const totalW = wPre + wTri + wSuf + padX * 2;
    const startX = -totalW / 2;

    this.reviewWordPrefix.setPosition(startX, -10);
    this.reviewWordTricky.setPosition(startX + wPre + padX, -10);
    this.reviewWordSuffix.setPosition(startX + wPre + padX + wTri + padX, -10);

    this.reviewTrickyBg.clear();
    this.reviewTrickyBg.fillStyle(0xffcb47, 1);
    this.reviewTrickyBg.fillRoundedRect(
      startX + wPre + 2,
      -38,
      wTri + padX * 2 - 4,
      56,
      10
    );
    this.reviewTrickyBg.lineStyle(2.5, 0xb86814, 1);
    this.reviewTrickyBg.strokeRoundedRect(
      startX + wPre + 2,
      -38,
      wTri + padX * 2 - 4,
      56,
      10
    );

    this.reviewCard.setScale(0.86);
    this.reviewCard.setVisible(true);
    this.tweens.add({
      targets: this.reviewCard,
      scaleX: 1,
      scaleY: 1,
      duration: 180,
      ease: 'Back.easeOut',
    });
  }

  private finishMaintenanceStop(): void {
    if (this.gameState.phase !== 'maintenance') return;
    this.reviewCard.setVisible(false);
    this.gameState.phase = 'departing';
    this.activeBranch = this.gameState.correctBranch;
    this.gameState.selectedBranch = this.activeBranch;
    this.trainSpeed = 290;
    this.audio.playTrackClick();
  }

  private completeShift(): void {
    this.gameState.screen = 'gameover';
    this.gameState.phase = 'complete';
    this.setHudVisible(false);
    this.reviewCard.setVisible(false);

    const total = Math.max(1, this.gameState.correctCount + this.gameState.missedCount);
    const accuracy = Math.round((this.gameState.correctCount / total) * 100);

    this.records.highScore = Math.max(this.records.highScore, this.gameState.score);
    this.records.bestStreak = Math.max(this.records.bestStreak, this.gameState.bestStreak);
    this.records.shiftsCompleted += 1;

    void saveState('switchyard_records', this.records);
    this.audio.playShiftComplete();

    this.onShiftComplete?.({
      score: this.gameState.score,
      accuracy,
      bestStreak: this.gameState.bestStreak,
      missedWords: [...this.missedWords],
      highScore: this.records.highScore,
      mode: this.gameState.mode,
    });
  }

  private showFloatingPoints(x: number, y: number, label: string, color: string): void {
    const txt = this.add.text(x, y, label, {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '34px',
      color,
      stroke: '#331708',
      strokeThickness: 6,
    });
    txt.setOrigin(0.5);
    txt.setDepth(55);
    this.tweens.add({
      targets: txt,
      y: y - 58,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private positionTrainAt(dist: number, branch: number): void {
    const locoPose = this.tracks.sampleRoute(dist, branch);
    this.locomotive.setPosition(locoPose.x, locoPose.y);
    this.locomotive.setRotation(locoPose.angle);

    this.gameState.player.x = Math.round(locoPose.x);
    this.gameState.player.y = Math.round(locoPose.y);

    const carSpacing = 124;
    if (this.car1.visible) {
      const p1 = this.tracks.sampleRoute(dist - carSpacing, branch);
      this.car1.setPosition(p1.x, p1.y);
      this.car1.setRotation(p1.angle);
    }
    if (this.car2.visible) {
      const p2 = this.tracks.sampleRoute(dist - carSpacing * 2, branch);
      this.car2.setPosition(p2.x, p2.y);
      this.car2.setRotation(p2.angle);
    }
  }

  private spawnSteamPuff(): void {
    // Smokestack sits +39px forward along the locomotive's heading
    const sx = this.locomotive.x + Math.cos(this.locomotive.rotation) * 39;
    const sy = this.locomotive.y + Math.sin(this.locomotive.rotation) * 39;
    const sprite = this.add.image(sx, sy, 'steam_puff');
    sprite.setDepth(28);
    sprite.setAlpha(0.82);
    sprite.setScale(0.28);
    this.steamPuffs.push({
      sprite,
      vx: -18 + (Math.random() - 0.5) * 16,
      vy: -22 + (Math.random() - 0.5) * 14,
      life: 0,
      maxLife: 0.75 + Math.random() * 0.35,
      startScale: 0.28,
      endScale: 0.85 + Math.random() * 0.25,
    });
  }

  private spawnSparkleBurst(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const spd = 65 + Math.random() * 145;
      const sprite = this.add.image(x, y, 'gold_star');
      sprite.setDepth(45);
      sprite.setScale(0.45 + Math.random() * 0.45);
      sprite.setTint(i % 2 === 0 ? 0xffe46b : 0xffb347);
      this.sparkles.push({
        sprite,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
        rotSpeed: (Math.random() - 0.5) * 8,
      });
    }
  }

  private pollHardwareGamepad(): void {
    if (this.gameState.screen !== 'playing') return;
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads.find((p) => p && p.connected);
    if (!pad) return;

    const pressed = pad.buttons.map((b) => b.pressed);
    const justPressed = (idx: number) => pressed[idx] && !this.lastGamepadButtons[idx];

    if (this.gameState.phase === 'maintenance') {
      if (justPressed(0) || justPressed(1)) {
        this.finishMaintenanceStop();
      }
    } else if (this.gameState.phase === 'approaching') {
      if (justPressed(12) || justPressed(3)) this.selectBranch(0); // D-pad Up or Y
      else if (justPressed(15) || justPressed(0) || justPressed(2)) this.selectBranch(1); // D-pad Right / A / X
      else if (justPressed(13) || justPressed(1)) this.selectBranch(2); // D-pad Down or B
      else if (justPressed(4) || justPressed(5)) this.replayPA(); // LB / RB
    }
    this.lastGamepadButtons = pressed;
  }

  public update(_time: number, deltaMs: number): void {
    if (this.isPaused) return;
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.stepSimulation(dt);
  }

  /** Deterministic fixed-timestep simulation step (also called by window.game.sim). */
  public stepSimulation(dt: number): void {
    this.pulseTime += dt;
    this.pollHardwareGamepad();

    // Update steam puffs
    for (let i = this.steamPuffs.length - 1; i >= 0; i--) {
      const p = this.steamPuffs[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.sprite.destroy();
        this.steamPuffs.splice(i, 1);
        continue;
      }
      const u = p.life / p.maxLife;
      p.sprite.x += p.vx * dt;
      p.sprite.y += p.vy * dt;
      p.sprite.setScale(p.startScale + (p.endScale - p.startScale) * u);
      p.sprite.setAlpha(0.75 * (1 - u));
    }

    // Update sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        s.sprite.destroy();
        this.sparkles.splice(i, 1);
        continue;
      }
      const u = s.life / s.maxLife;
      s.sprite.x += s.vx * dt;
      s.sprite.y += s.vy * dt;
      s.vx *= 0.96;
      s.vy *= 0.96;
      s.sprite.rotation += s.rotSpeed * dt;
      s.sprite.setAlpha(1 - u);
    }

    // Gentle live train loop on Title / Summary screens so the tabletop feels alive
    if (this.gameState.screen !== 'playing') {
      this.titleTrainDist += 110 * dt;
      const maxRoute = this.tracks.getMainLength() + this.tracks.getBranchLength(1) + 120;
      if (this.titleTrainDist > maxRoute) {
        this.titleTrainDist = 0;
      }
      this.positionTrainAt(this.titleTrainDist, 1);
      this.steamTimer += dt;
      if (this.steamTimer >= 0.24) {
        this.steamTimer = 0;
        this.spawnSteamPuff();
      }
      return;
    }

    // Pulse active track highlight
    if (this.gameState.selectedBranch !== null && this.gameState.phase === 'approaching') {
      const pulse = 0.5 + 0.5 * Math.sin(this.pulseTime * 6);
      this.tracks.drawActiveSwitch(this.activeTrackGfx, this.gameState.selectedBranch, pulse);
    }

    // Animate Maintenance Trolley smoothly along siding
    const targetTrolleyT = this.gameState.phase === 'maintenance' ? 0.92 : 0.0;
    this.trolleyT += (targetTrolleyT - this.trolleyT) * Math.min(1, dt * 6);
    const tPose = this.tracks.sampleMaintenanceSiding(this.trolleyT);
    this.trolley.setPosition(tPose.x, tPose.y);
    this.trolley.setRotation(tPose.angle);

    // Train state machine
    if (this.gameState.phase === 'approaching') {
      this.trainDist += this.trainSpeed * dt;
      const junctionDist = this.tracks.getMainLength();
      if (this.trainDist >= junctionDist) {
        this.trainDist = junctionDist;
        this.positionTrainAt(this.trainDist, this.activeBranch);
        this.evaluateJunctionArrival();
      } else {
        this.positionTrainAt(this.trainDist, 1);
      }

      // Puff steam while chugging
      this.steamTimer += dt;
      if (this.steamTimer >= 0.19) {
        this.steamTimer = 0;
        this.spawnSteamPuff();
      }

      // Sparkling freight trail when 2x active
      if (this.gameState.doublePoints && this.car1.visible) {
        this.sparkleTimer += dt;
        if (this.sparkleTimer >= 0.12) {
          this.sparkleTimer = 0;
          const sp = this.add.image(
            this.car1.x + (Math.random() - 0.5) * 44,
            this.car1.y + (Math.random() - 0.5) * 28,
            'gold_star'
          );
          sp.setDepth(26);
          sp.setScale(0.35 + Math.random() * 0.25);
          this.sparkles.push({
            sprite: sp,
            vx: -25 + (Math.random() - 0.5) * 20,
            vy: (Math.random() - 0.5) * 24,
            life: 0,
            maxLife: 0.48,
            rotSpeed: 5,
          });
        }
      }
    } else if (this.gameState.phase === 'maintenance') {
      this.maintenanceTimer -= dt;
      if (this.maintenanceTimer <= 0) {
        this.finishMaintenanceStop();
      }
    } else if (this.gameState.phase === 'departing') {
      this.trainDist += this.trainSpeed * dt;
      this.positionTrainAt(this.trainDist, this.activeBranch);

      this.steamTimer += dt;
      if (this.steamTimer >= 0.11) {
        this.steamTimer = 0;
        this.spawnSteamPuff();
      }

      const exitDist = this.tracks.getMainLength() + (BRANCH_END_X - JUNCTION_X) + 180;
      if (this.trainDist >= exitDist) {
        this.dispatchNextTrain();
      }
    }
  }
}
