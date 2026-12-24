import Phaser from 'phaser';
import { registerWordIconTextures } from '../art/wordIcons';
import { WorkshopAudio } from '../audio/soundManager';
import { buildRoundWords, GATE_META, GATE_ORDER, GEARS_PER_ROUND } from '../data/words';
import type { CartPhase, GameScreen, GameStateSnapshot, GateId, VowelTeam, WordItem } from '../types';

interface LayoutMetrics {
  w: number;
  h: number;
  isCompact: boolean;
  carouselX: number;
  carouselY: number;
  carouselRadius: number;
  magnetX: number;
  magnetY: number;
  magnetScale: number;
  trackStartX: number;
  junctionX: number;
  trackY: number;
  gateX: number;
  gateYs: Record<GateId, number>;
  gateScale: number;
  cartScale: number;
  dockY: number;
}

interface FloatingSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

interface FlyingGear {
  sprite: Phaser.GameObjects.Image;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  targetX: number;
  targetY: number;
  t: number;
  slotIndex: number;
}

export interface SceneCallbacks {
  onReady: () => void;
  onRoundComplete: (stats: { round: number; score: number; gears: number; target: number; accuracy: number }) => void;
}

export class GearworksScene extends Phaser.Scene {
  private audio!: WorkshopAudio;
  private callbacks!: SceneCallbacks;

  // Game state
  private screen: GameScreen = 'title';
  private score = 0;
  private round = 1;
  private gearsLocked = 0;
  private totalAttempts = 0;
  private correctAttempts = 0;
  private selectedGate: GateId = 'ar';
  private phase: CartPhase = 'idle';
  private wordDeck: WordItem[] = [];
  private currentWordIndex = 0;
  private activeWord: WordItem | null = null;

  // Conveyor & motion state
  private cartProgress = 0; // 0..1 on main track, then 0..1 on branch
  private branchProgress = 0;
  private phaseTimer = 0;
  private conveyorOffset = 0;
  private diverterAngle = 0;
  private targetDiverterAngle = 0;
  private carouselAngle = 0;
  private carouselSpeed = 0.22;
  private elapsed = 0;
  private arcTimer = 0;
  private arcActive = 0;
  private arcTargetX = 0;
  private arcTargetY = 0;
  private arcColor = 0x5ceeff;
  private flashAlpha = 0;
  private bounceFromGate: GateId = 'ar';
  private bounceT = 0;
  private tickAccum = 0;
  private isPaused = false;
  private gamepadCooldown = 0;
  private isTouchDevice = false;

  // Layout
  private L!: LayoutMetrics;

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private trackGfx!: Phaser.GameObjects.Graphics;
  private arcGfx!: Phaser.GameObjects.Graphics;
  private sparkGfx!: Phaser.GameObjects.Graphics;
  private flashRect!: Phaser.GameObjects.Rectangle;

  // Carousel
  private carouselBaseGfx!: Phaser.GameObjects.Graphics;
  private carouselSprite!: Phaser.GameObjects.Image;
  private carouselGlow!: Phaser.GameObjects.Arc;
  private lockedGearSprites: Phaser.GameObjects.Image[] = [];
  private carouselLabel!: Phaser.GameObjects.Text;
  private flyingGears: FlyingGear[] = [];

  // Bossy R Magnet
  private magnetContainer!: Phaser.GameObjects.Container;
  private magnetSprite!: Phaser.GameObjects.Image;
  private magnetRBadge!: Phaser.GameObjects.Container;

  // Sorting Gates
  private gateContainers: Record<GateId, Phaser.GameObjects.Container> = {} as Record<
    GateId,
    Phaser.GameObjects.Container
  >;
  private gateFrames: Record<GateId, Phaser.GameObjects.Image> = {} as Record<GateId, Phaser.GameObjects.Image>;
  private gatePlateBg: Record<GateId, Phaser.GameObjects.Graphics> = {} as Record<GateId, Phaser.GameObjects.Graphics>;
  private gateLabels: Record<GateId, Phaser.GameObjects.Text> = {} as Record<GateId, Phaser.GameObjects.Text>;
  private gateKeyBadges: Record<GateId, Phaser.GameObjects.Text> = {} as Record<GateId, Phaser.GameObjects.Text>;

  // Word Cart
  private cartContainer!: Phaser.GameObjects.Container;
  private cartSprite!: Phaser.GameObjects.Image;
  private cartIcon!: Phaser.GameObjects.Image;
  private cartWordText!: Phaser.GameObjects.Text;
  private cartHintText!: Phaser.GameObjects.Text;
  private cartSpeakerRing!: Phaser.GameObjects.Graphics;

  // HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private hudRoundText!: Phaser.GameObjects.Text;
  private hudGearsText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudStatusBanner!: Phaser.GameObjects.Container;
  private hudStatusBg!: Phaser.GameObjects.Graphics;
  private hudStatusText!: Phaser.GameObjects.Text;
  private hearBtnContainer!: Phaser.GameObjects.Container;
  private muteBtnContainer!: Phaser.GameObjects.Container;
  private muteBtnText!: Phaser.GameObjects.Text;

  // Bottom Gate Dock
  private dockContainer!: Phaser.GameObjects.Container;
  private dockButtons: Record<GateId, { container: Phaser.GameObjects.Container; bg: Phaser.GameObjects.Graphics; label: Phaser.GameObjects.Text }> =
    {} as Record<GateId, { container: Phaser.GameObjects.Container; bg: Phaser.GameObjects.Graphics; label: Phaser.GameObjects.Text }>;

  // er/ir/ur Tile-Lock Modal (in-canvas)
  private tileLockContainer!: Phaser.GameObjects.Container;
  private tileLockBackdrop!: Phaser.GameObjects.Rectangle;
  private tileLockPanelBg!: Phaser.GameObjects.Graphics;
  private tileLockIcon!: Phaser.GameObjects.Image;
  private tileLockWordText!: Phaser.GameObjects.Text;
  private tileLockPromptText!: Phaser.GameObjects.Text;
  private tileLockButtons: Array<{ vowel: 'er' | 'ir' | 'ur'; container: Phaser.GameObjects.Container }> = [];

  // Particles
  private sparks: FloatingSpark[] = [];

  // Resize listener ref for clean teardown
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GearworksScene' });
  }

  public init(data?: { audio?: WorkshopAudio; callbacks?: SceneCallbacks }): void {
    if (data?.audio) this.audio = data.audio;
    if (data?.callbacks) this.callbacks = data.callbacks;
    this.screen = 'title';
    this.score = 0;
    this.round = 1;
    this.gearsLocked = 0;
    this.totalAttempts = 0;
    this.correctAttempts = 0;
    this.selectedGate = 'ar';
    this.phase = 'idle';
    this.activeWord = null;
    this.cartProgress = 0;
    this.branchProgress = 0;
    this.phaseTimer = 0;
    this.sparks = [];
    this.flyingGears = [];
    this.lockedGearSprites = [];
    this.isPaused = false;
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);
  }

  public preload(): void {
    this.load.image('workbench', 'assets/backgrounds/workbench.png');
    this.load.image('bossy_r_magnet', 'assets/sprites/bossy_r_magnet.png');
    this.load.image('word_cart', 'assets/sprites/word_cart.png');
    this.load.image('golden_gear', 'assets/sprites/golden_gear.png');
    this.load.image('carousel_hub', 'assets/sprites/carousel_hub.png');
    this.load.image('brass_gate', 'assets/sprites/brass_gate.png');
  }

  public create(): void {
    registerWordIconTextures(this);

    const w = this.scale.width;
    const h = this.scale.height;
    this.L = this.computeLayout(w, h);

    // 1. Background workbench
    this.bgImage = this.add.image(w / 2, h / 2, 'workbench').setOrigin(0.5);

    // 2. Conveyor & branch tracks graphics layer
    this.trackGfx = this.add.graphics().setDepth(2);

    // 3. Clockwork Carousel (left)
    this.createCarousel();

    // 4. Sorting Gates (right)
    this.createGates();

    // 5. Word Cart (travels along track)
    this.createWordCart();

    // 6. Bossy R Magnet (hovers above track entrance)
    this.createBossyRMagnet();

    // 7. Magnetic Arcs & Sparkles VFX layers
    this.arcGfx = this.add.graphics().setDepth(16);
    this.sparkGfx = this.add.graphics().setDepth(17);
    this.flashRect = this.add
      .rectangle(w / 2, h / 2, w, h, 0xffe484, 0)
      .setDepth(18)
      .setScrollFactor(0);

    // 8. HUD & Bottom Gate Dock
    this.createHud();
    this.createGateDock();

    // 9. er/ir/ur Bossy R Tile-Lock Modal
    this.createTileLockModal();

    // 10. Input bindings
    this.bindInputs();

    // 11. Apply responsive layout
    this.applyLayout();

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene.isActive()) return;
      this.L = this.computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    this.callbacks?.onReady();
  }

  private computeLayout(w: number, h: number): LayoutMetrics {
    const isCompact = w < 900 || h < 500;
    const carouselRadius = Math.min(w * 0.098, h * 0.22);
    const carouselX = Math.max(carouselRadius + 24, w * 0.135);
    const carouselY = h * 0.51;

    const trackStartX = Math.max(carouselX + carouselRadius + 38, w * 0.295);
    const junctionX = w * 0.585;
    const gateX = w * 0.855;
    const trackY = h * 0.53;

    const gateSpanY = Math.min(h * 0.265, 195);
    const gateYs: Record<GateId, number> = {
      ar: Math.max(88, trackY - gateSpanY),
      or: trackY,
      er_ir_ur: Math.min(h - 74, trackY + gateSpanY),
    };

    const magnetX = trackStartX + (junctionX - trackStartX) * 0.32;
    const magnetY = Math.max(92, trackY - Math.min(h * 0.27, 175));
    const magnetScale = Phaser.Math.Clamp(Math.min(w / 1280, h / 720) * 0.52, 0.3, 0.56);
    const gateScale = Phaser.Math.Clamp(Math.min(w / 1280, h / 720) * 0.62, 0.36, 0.66);
    const cartScale = Phaser.Math.Clamp(Math.min(w / 1280, h / 720) * 0.58, 0.34, 0.62);

    return {
      w,
      h,
      isCompact,
      carouselX,
      carouselY,
      carouselRadius,
      magnetX,
      magnetY,
      magnetScale,
      trackStartX,
      junctionX,
      trackY,
      gateX,
      gateYs,
      gateScale,
      cartScale,
      dockY: h - (isCompact ? 34 : 42),
    };
  }

  private createCarousel(): void {
    this.carouselBaseGfx = this.add.graphics().setDepth(4);
    this.carouselGlow = this.add.circle(0, 0, 80, 0xffd55c, 0.08).setDepth(3);
    this.carouselSprite = this.add.image(0, 0, 'carousel_hub').setDepth(6);

    for (let i = 0; i < GEARS_PER_ROUND; i++) {
      const g = this.add.image(0, 0, 'golden_gear').setDepth(7).setVisible(false);
      this.lockedGearSprites.push(g);
    }

    this.carouselLabel = this.add
      .text(0, 0, 'CAROUSEL 0/8', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '18px',
        color: '#ffe8a8',
        stroke: '#3c1e07',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(8);
  }

  private createGates(): void {
    for (const gateId of GATE_ORDER) {
      const meta = GATE_META[gateId];
      const container = this.add.container(0, 0).setDepth(7);

      const frame = this.add.image(0, 0, 'brass_gate').setOrigin(0.5);
      const plateBg = this.add.graphics();
      const label = this.add
        .text(0, 0, meta.label, {
          fontFamily: 'Lilita One, sans-serif',
          fontSize: gateId === 'er_ir_ur' ? '22px' : '30px',
          color: '#fff8e6',
          stroke: '#3b1e08',
          strokeThickness: 5,
        })
        .setOrigin(0.5);

      const keyBadge = this.add
        .text(0, 0, meta.keyLabel, {
          fontFamily: 'Lilita One, sans-serif',
          fontSize: '14px',
          color: '#3b1e08',
          backgroundColor: '#ffe38a',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5);

      container.add([frame, plateBg, label, keyBadge]);
      container.setInteractive(new Phaser.Geom.Rectangle(-95, -65, 190, 130), Phaser.Geom.Rectangle.Contains);
      container.on('pointerdown', () => {
        if (this.screen === 'playing') {
          this.selectGate(gateId);
        }
      });

      this.gateContainers[gateId] = container;
      this.gateFrames[gateId] = frame;
      this.gatePlateBg[gateId] = plateBg;
      this.gateLabels[gateId] = label;
      this.gateKeyBadges[gateId] = keyBadge;
    }
  }

  private createWordCart(): void {
    this.cartContainer = this.add.container(0, 0).setDepth(11).setVisible(false);

    this.cartSpeakerRing = this.add.graphics().setAlpha(0);
    this.cartSpeakerRing.lineStyle(5, 0xffe066, 0.95);
    this.cartSpeakerRing.strokeCircle(0, 0, 82);

    this.cartSprite = this.add.image(0, 0, 'word_cart').setOrigin(0.5);
    this.cartIcon = this.add.image(-58, 0, 'icon_car').setOrigin(0.5);
    this.cartWordText = this.add
      .text(24, -8, 'c _ _', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '38px',
        color: '#3b1f09',
      })
      .setOrigin(0.5);
    this.cartHintText = this.add
      .text(24, 22, 'tap to hear', {
        fontFamily: 'Varela Round, sans-serif',
        fontSize: '13px',
        color: '#7a4d22',
      })
      .setOrigin(0.5);

    this.cartContainer.add([
      this.cartSpeakerRing,
      this.cartSprite,
      this.cartIcon,
      this.cartWordText,
      this.cartHintText,
    ]);

    this.cartContainer.setInteractive(new Phaser.Geom.Rectangle(-110, -56, 220, 112), Phaser.Geom.Rectangle.Contains);
    this.cartContainer.on('pointerdown', () => {
      if (this.screen === 'playing') {
        this.replayWord();
      }
    });
  }

  private createBossyRMagnet(): void {
    this.magnetContainer = this.add.container(0, 0).setDepth(13);
    this.magnetSprite = this.add.image(0, 0, 'bossy_r_magnet').setOrigin(0.5);

    this.magnetRBadge = this.add.container(0, 22);
    const coinBg = this.add.graphics();
    coinBg.fillStyle(0xffd54f, 1);
    coinBg.lineStyle(4, 0x4b2609, 1);
    coinBg.fillCircle(0, 0, 24);
    coinBg.strokeCircle(0, 0, 24);
    const rText = this.add
      .text(0, 1, 'R', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '28px',
        color: '#8f1c14',
      })
      .setOrigin(0.5);
    this.magnetRBadge.add([coinBg, rText]);

    this.magnetContainer.add([this.magnetSprite, this.magnetRBadge]);
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(20);

    const pillStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'Lilita One, sans-serif',
      fontSize: '17px',
      color: '#fff6dc',
      backgroundColor: '#4c2911',
      padding: { x: 12, y: 6 },
    };

    this.hudRoundText = this.add.text(0, 0, 'ROUND 1', pillStyle).setOrigin(0, 0.5);
    this.hudGearsText = this.add.text(0, 0, `GEARS 0/${GEARS_PER_ROUND}`, pillStyle).setOrigin(0, 0.5);
    this.hudScoreText = this.add.text(0, 0, 'SCORE 0', pillStyle).setOrigin(0, 0.5);

    // Hear Word button (top right)
    this.hearBtnContainer = this.add.container(0, 0);
    const hearBg = this.add.graphics();
    hearBg.fillStyle(0xf2b432, 1);
    hearBg.lineStyle(3, 0x4b2609, 1);
    hearBg.fillRoundedRect(-64, -22, 128, 44, 12);
    hearBg.strokeRoundedRect(-64, -22, 128, 44, 12);
    const hearText = this.add
      .text(0, 0, '🔊 Hear Word', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '16px',
        color: '#3c1e06',
      })
      .setOrigin(0.5);
    this.hearBtnContainer.add([hearBg, hearText]);
    this.hearBtnContainer.setInteractive(new Phaser.Geom.Rectangle(-64, -22, 128, 44), Phaser.Geom.Rectangle.Contains);
    this.hearBtnContainer.on('pointerdown', () => {
      if (this.screen === 'playing') this.replayWord();
    });

    // Mute button (top right corner)
    this.muteBtnContainer = this.add.container(0, 0);
    const muteBg = this.add.graphics();
    muteBg.fillStyle(0x5b3316, 1);
    muteBg.lineStyle(3, 0xd49b44, 1);
    muteBg.fillRoundedRect(-24, -22, 48, 44, 12);
    muteBg.strokeRoundedRect(-24, -22, 48, 44, 12);
    this.muteBtnText = this.add
      .text(0, 0, this.audio?.isMuted() ? '🔇' : '🎵', {
        fontFamily: 'Varela Round, sans-serif',
        fontSize: '20px',
        color: '#fff6dc',
      })
      .setOrigin(0.5);
    this.muteBtnContainer.add([muteBg, this.muteBtnText]);
    this.muteBtnContainer.setInteractive(new Phaser.Geom.Rectangle(-24, -22, 48, 44), Phaser.Geom.Rectangle.Contains);
    this.muteBtnContainer.on('pointerdown', () => {
      const muted = this.audio.toggleMute();
      this.muteBtnText.setText(muted ? '🔇' : '🎵');
    });

    // Floating feedback banner (center top)
    this.hudStatusBanner = this.add.container(0, 0).setAlpha(0);
    this.hudStatusBg = this.add.graphics();
    this.hudStatusText = this.add
      .text(0, 0, '', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '20px',
        color: '#fff9e6',
        stroke: '#3a1d08',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.hudStatusBanner.add([this.hudStatusBg, this.hudStatusText]);

    this.hudContainer.add([
      this.hudRoundText,
      this.hudGearsText,
      this.hudScoreText,
      this.hearBtnContainer,
      this.muteBtnContainer,
      this.hudStatusBanner,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
  }

  private createGateDock(): void {
    this.dockContainer = this.add.container(0, 0).setDepth(20);

    for (const gateId of GATE_ORDER) {
      const meta = GATE_META[gateId];
      const container = this.add.container(0, 0);
      const bg = this.add.graphics();
      const textStr = this.isTouchDevice ? meta.label : `[${meta.keyLabel}] ${meta.label}`;
      const label = this.add
        .text(0, 0, textStr, {
          fontFamily: 'Lilita One, sans-serif',
          fontSize: '18px',
          color: '#fff8e6',
          stroke: '#3b1e08',
          strokeThickness: 4,
        })
        .setOrigin(0.5);

      container.add([bg, label]);
      container.setInteractive(new Phaser.Geom.Rectangle(-66, -24, 132, 48), Phaser.Geom.Rectangle.Contains);
      container.on('pointerdown', () => {
        if (this.screen === 'playing') {
          this.selectGate(gateId);
        }
      });

      this.dockButtons[gateId] = { container, bg, label };
      this.dockContainer.add(container);
    }

    this.dockContainer.setScrollFactor(0, 0, true);
  }

  private createTileLockModal(): void {
    this.tileLockContainer = this.add.container(0, 0).setDepth(25).setVisible(false);

    this.tileLockBackdrop = this.add
      .rectangle(0, 0, 1280, 720, 0x1a0d05, 0.56)
      .setOrigin(0.5)
      .setInteractive();

    this.tileLockPanelBg = this.add.graphics();
    this.tileLockIcon = this.add.image(-125, -44, 'icon_bird').setOrigin(0.5).setScale(0.86);
    this.tileLockWordText = this.add
      .text(32, -52, 'b [ __ ] d', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '42px',
        color: '#4a2408',
      })
      .setOrigin(0.5);
    this.tileLockPromptText = this.add
      .text(32, -12, 'Pick the exact Bossy R spelling!', {
        fontFamily: 'Varela Round, sans-serif',
        fontSize: '15px',
        color: '#7a481e',
      })
      .setOrigin(0.5);

    this.tileLockContainer.add([
      this.tileLockBackdrop,
      this.tileLockPanelBg,
      this.tileLockIcon,
      this.tileLockWordText,
      this.tileLockPromptText,
    ]);

    const subVowels: Array<{ vowel: 'er' | 'ir' | 'ur'; key: string; x: number; color: number }> = [
      { vowel: 'er', key: '1', x: -128, color: 0x9b59b6 },
      { vowel: 'ir', key: '2', x: 0, color: 0x2e86c1 },
      { vowel: 'ur', key: '3', x: 128, color: 0xd96b27 },
    ];

    this.tileLockButtons = [];
    for (const item of subVowels) {
      const btn = this.add.container(item.x, 54);
      const bg = this.add.graphics();
      bg.fillStyle(item.color, 1);
      bg.lineStyle(4, 0x4b2609, 1);
      bg.fillRoundedRect(-52, -30, 104, 60, 14);
      bg.strokeRoundedRect(-52, -30, 104, 60, 14);
      // Inner highlight
      bg.lineStyle(2, 0xffe8a3, 0.55);
      bg.strokeRoundedRect(-48, -26, 96, 52, 11);

      const txt = this.add
        .text(0, -2, item.vowel, {
          fontFamily: 'Lilita One, sans-serif',
          fontSize: '32px',
          color: '#fff9ea',
          stroke: '#3b1e08',
          strokeThickness: 5,
        })
        .setOrigin(0.5);

      const keyHint = this.add
        .text(36, -18, this.isTouchDevice ? '' : item.key, {
          fontFamily: 'Lilita One, sans-serif',
          fontSize: '12px',
          color: '#ffe8a3',
        })
        .setOrigin(0.5);

      btn.add([bg, txt, keyHint]);
      btn.setInteractive(new Phaser.Geom.Rectangle(-52, -30, 104, 60), Phaser.Geom.Rectangle.Contains);
      btn.on('pointerdown', () => {
        if (this.phase === 'tile_lock') {
          this.pickSubVowel(item.vowel);
        }
      });

      this.tileLockButtons.push({ vowel: item.vowel, container: btn });
      this.tileLockContainer.add(btn);
    }

    this.tileLockContainer.setScrollFactor(0, 0, true);
  }

  private bindInputs(): void {
    const kb = this.input.keyboard;
    if (!kb) return;

    kb.on('keydown-ONE', () => this.handleNumberKey(0));
    kb.on('keydown-TWO', () => this.handleNumberKey(1));
    kb.on('keydown-THREE', () => this.handleNumberKey(2));

    kb.on('keydown-LEFT', () => this.handleNumberKey(0));
    kb.on('keydown-DOWN', () => this.handleNumberKey(1));
    kb.on('keydown-RIGHT', () => this.handleNumberKey(2));

    kb.on('keydown-UP', () => {
      if (this.screen !== 'playing' || this.phase === 'tile_lock') return;
      const idx = GATE_ORDER.indexOf(this.selectedGate);
      this.selectGate(GATE_ORDER[(idx + GATE_ORDER.length - 1) % GATE_ORDER.length]);
    });

    kb.on('keydown-SPACE', () => {
      if (this.screen === 'playing') {
        this.replayWord();
      }
    });
  }

  private handleNumberKey(idx: number): void {
    if (this.screen !== 'playing') return;
    if (this.phase === 'tile_lock') {
      const sub: Array<'er' | 'ir' | 'ur'> = ['er', 'ir', 'ur'];
      this.pickSubVowel(sub[idx]);
    } else {
      this.selectGate(GATE_ORDER[idx]);
    }
  }

  private applyLayout(): void {
    const { w, h, isCompact } = this.L;

    // Background cover
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    // Flash overlay
    this.flashRect.setPosition(w / 2, h / 2).setSize(w, h);

    // Carousel
    const cScale = (this.L.carouselRadius * 2.35) / 512;
    this.carouselSprite.setPosition(this.L.carouselX, this.L.carouselY).setScale(cScale);
    this.carouselGlow.setPosition(this.L.carouselX, this.L.carouselY).setRadius(this.L.carouselRadius * 1.18);
    this.carouselLabel
      .setPosition(this.L.carouselX, this.L.carouselY + this.L.carouselRadius + (isCompact ? 22 : 28))
      .setFontSize(isCompact ? '14px' : '18px');

    this.drawCarouselBase();
    this.updateLockedGearPositions();

    // Bossy R Magnet
    this.magnetContainer.setPosition(this.L.magnetX, this.L.magnetY).setScale(this.L.magnetScale);

    // Gates
    for (const gateId of GATE_ORDER) {
      const container = this.gateContainers[gateId];
      const gy = this.L.gateYs[gateId];
      container.setPosition(this.L.gateX, gy).setScale(this.L.gateScale);
      this.gateKeyBadges[gateId].setPosition(-72, -48).setVisible(!this.isTouchDevice);
      this.drawGatePlate(gateId);
    }

    // Cart scale
    this.cartContainer.setScale(this.L.cartScale);
    this.cartIcon.setPosition(-76, 0).setScale(0.92);
    this.cartWordText.setPosition(34, -8);
    this.cartHintText.setPosition(34, 22);

    // HUD layout (safe margins clear of top-left host Play menu)
    const hudY = isCompact ? 24 : 30;
    const leftStart = Math.max(68, w * 0.055);
    const fontSize = isCompact ? '14px' : '17px';
    this.hudRoundText.setFontSize(fontSize).setPosition(leftStart, hudY);
    this.hudGearsText.setFontSize(fontSize).setPosition(this.hudRoundText.x + this.hudRoundText.width + 10, hudY);
    this.hudScoreText.setFontSize(fontSize).setPosition(this.hudGearsText.x + this.hudGearsText.width + 10, hudY);

    const muteX = w - 34;
    this.muteBtnContainer.setPosition(muteX, hudY).setScale(isCompact ? 0.85 : 1);
    this.hearBtnContainer.setPosition(muteX - (isCompact ? 86 : 102), hudY).setScale(isCompact ? 0.85 : 1);

    this.hudStatusBanner.setPosition(w * 0.52, isCompact ? 58 : 74);

    // Bottom Dock layout
    const dockCenterX = this.L.trackStartX + (this.L.junctionX - this.L.trackStartX) * 0.62;
    const btnSpacing = isCompact ? 116 : 144;
    this.dockContainer.setPosition(dockCenterX, this.L.dockY);
    GATE_ORDER.forEach((gateId, idx) => {
      const btn = this.dockButtons[gateId];
      btn.container.setPosition((idx - 1) * btnSpacing, 0).setScale(isCompact ? 0.84 : 1);
    });
    this.redrawDockButtons();

    // Tile Lock Modal
    this.tileLockContainer.setPosition(w / 2, h / 2);
    this.tileLockBackdrop.setSize(w, h);
    const modalScale = Phaser.Math.Clamp(Math.min(w / 620, h / 380), 0.72, 1.05);
    this.tileLockPanelBg.clear();
    this.tileLockPanelBg.fillStyle(0xfff4d9, 1);
    this.tileLockPanelBg.lineStyle(5, 0x9c6a24, 1);
    this.tileLockPanelBg.fillRoundedRect(-215, -108, 430, 216, 22);
    this.tileLockPanelBg.strokeRoundedRect(-215, -108, 430, 216, 22);
    this.tileLockPanelBg.lineStyle(2, 0x4b2609, 0.9);
    this.tileLockPanelBg.strokeRoundedRect(-220, -113, 440, 226, 25);
    // Apply responsive scale to modal children except backdrop
    for (const child of this.tileLockContainer.list) {
      if (child !== this.tileLockBackdrop && 'setScale' in child) {
        if (child === this.tileLockIcon) {
          (child as Phaser.GameObjects.Image).setScale(0.86 * modalScale);
        } else {
          (child as Phaser.GameObjects.Container | Phaser.GameObjects.Graphics | Phaser.GameObjects.Text).setScale(modalScale);
        }
      }
    }

    this.drawTracks();
    this.updateCartTransform();
  }

  private drawCarouselBase(): void {
    const g = this.carouselBaseGfx;
    g.clear();
    const { carouselX: cx, carouselY: cy, carouselRadius: r } = this.L;

    // Dark brass turntable shadow + rim
    g.fillStyle(0x3a200d, 0.55);
    g.fillCircle(cx + 5, cy + 7, r * 1.15);

    g.fillStyle(0x6e421b, 1);
    g.lineStyle(4, 0xd49b44, 1);
    g.fillCircle(cx, cy, r * 1.12);
    g.strokeCircle(cx, cy, r * 1.12);

    // Recessed gear sockets around the perimeter
    const socketOrbit = r * 0.96;
    const socketR = Math.max(11, r * 0.17);
    for (let i = 0; i < GEARS_PER_ROUND; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / GEARS_PER_ROUND;
      const sx = cx + Math.cos(a) * socketOrbit;
      const sy = cy + Math.sin(a) * socketOrbit;
      const filled = i < this.gearsLocked;
      g.fillStyle(filled ? 0xffd966 : 0x3b210e, filled ? 0.35 : 0.85);
      g.lineStyle(2, filled ? 0xffe58f : 0xa37130, 0.9);
      g.fillCircle(sx, sy, socketR);
      g.strokeCircle(sx, sy, socketR);
    }
  }

  private getGearSocketPos(slotIndex: number): { x: number; y: number } {
    const { carouselX: cx, carouselY: cy, carouselRadius: r } = this.L;
    const socketOrbit = r * 0.96;
    const a = -Math.PI / 2 + (slotIndex * Math.PI * 2) / GEARS_PER_ROUND;
    return {
      x: cx + Math.cos(a) * socketOrbit,
      y: cy + Math.sin(a) * socketOrbit,
    };
  }

  private updateLockedGearPositions(): void {
    const gearScale = Math.max(0.11, (this.L.carouselRadius * 0.36) / 256);
    for (let i = 0; i < GEARS_PER_ROUND; i++) {
      const sprite = this.lockedGearSprites[i];
      const pos = this.getGearSocketPos(i);
      sprite.setPosition(pos.x, pos.y).setScale(gearScale);
      sprite.setVisible(i < this.gearsLocked);
    }
  }

  private drawGatePlate(gateId: GateId): void {
    const meta = GATE_META[gateId];
    const selected = this.selectedGate === gateId;
    const g = this.gatePlateBg[gateId];
    g.clear();

    const w = gateId === 'er_ir_ur' ? 148 : 112;
    const h = 48;

    // Glow halo if selected
    if (selected) {
      g.fillStyle(0xffe57a, 0.32);
      g.fillRoundedRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 16);
    }

    g.fillStyle(meta.color, 1);
    g.lineStyle(4, selected ? 0xfff0a6 : 0x4b2609, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
  }

  private redrawDockButtons(): void {
    for (const gateId of GATE_ORDER) {
      const meta = GATE_META[gateId];
      const selected = this.selectedGate === gateId;
      const { bg } = this.dockButtons[gateId];
      bg.clear();
      if (selected) {
        bg.fillStyle(0xffe380, 0.38);
        bg.fillRoundedRect(-68, -26, 136, 52, 16);
      }
      bg.fillStyle(selected ? meta.color : meta.darkColor, 1);
      bg.lineStyle(3.5, selected ? 0xfff0a6 : 0x3b1e08, 1);
      bg.fillRoundedRect(-62, -21, 124, 42, 13);
      bg.strokeRoundedRect(-62, -21, 124, 42, 13);
    }
  }

  private drawTracks(): void {
    const g = this.trackGfx;
    g.clear();

    const { trackStartX, junctionX, trackY, gateX, gateYs } = this.L;
    const trackHalfH = Math.max(22, Math.min(34, this.L.h * 0.048));

    // 1. Main horizontal conveyor bed
    g.fillStyle(0x4b2a12, 0.92);
    g.fillRoundedRect(trackStartX - 24, trackY - trackHalfH - 6, junctionX - trackStartX + 36, (trackHalfH + 6) * 2, 12);

    // Animated brass rollers on main conveyor
    const rollerSpacing = 26;
    const offset = this.conveyorOffset % rollerSpacing;
    g.lineStyle(4, 0xc7923c, 0.85);
    for (let rx = trackStartX - 10 + offset; rx < junctionX - 6; rx += rollerSpacing) {
      g.beginPath();
      g.moveTo(rx, trackY - trackHalfH + 4);
      g.lineTo(rx, trackY + trackHalfH - 4);
      g.strokePath();
    }

    // Brass top & bottom rails
    g.lineStyle(5, 0xd8a346, 1);
    g.strokeLineShape(new Phaser.Geom.Line(trackStartX - 20, trackY - trackHalfH, junctionX, trackY - trackHalfH));
    g.strokeLineShape(new Phaser.Geom.Line(trackStartX - 20, trackY + trackHalfH, junctionX, trackY + trackHalfH));

    // 2. Three branching tracks to the gates
    for (const gateId of GATE_ORDER) {
      const gy = gateYs[gateId];
      const active = this.selectedGate === gateId;
      const meta = GATE_META[gateId];

      // Wooden track backing
      g.lineStyle(trackHalfH * 1.55, active ? 0x5c3616 : 0x3f230f, active ? 0.95 : 0.72);
      this.strokeBranchCurve(g, junctionX, trackY, gateX - 26, gy);

      // Active glowing energy channel
      if (active) {
        g.lineStyle(8, meta.color, 0.55);
        this.strokeBranchCurve(g, junctionX, trackY, gateX - 26, gy);
      }

      // Twin brass rails
      g.lineStyle(4, active ? 0xffe07d : 0xaa7b32, active ? 1 : 0.8);
      this.strokeBranchCurve(g, junctionX, trackY - 12, gateX - 26, gy - 12);
      this.strokeBranchCurve(g, junctionX, trackY + 12, gateX - 26, gy + 12);
    }

    // 3. Brass diverter turntable hub at junction
    const hubR = trackHalfH * 0.92;
    g.fillStyle(0x7c4a1d, 1);
    g.lineStyle(4, 0xf2c25b, 1);
    g.fillCircle(junctionX, trackY, hubR);
    g.strokeCircle(junctionX, trackY, hubR);

    // Diverter pointer arrow arm
    const armLen = hubR * 1.55;
    const ax = junctionX + Math.cos(this.diverterAngle) * armLen;
    const ay = trackY + Math.sin(this.diverterAngle) * armLen;
    g.lineStyle(10, 0x3d200a, 1);
    g.strokeLineShape(new Phaser.Geom.Line(junctionX, trackY, ax, ay));
    g.lineStyle(6, 0xffd966, 1);
    g.strokeLineShape(new Phaser.Geom.Line(junctionX, trackY, ax, ay));

    // Center rivet
    g.fillStyle(0xffe699, 1);
    g.fillCircle(junctionX, trackY, 8);
  }

  private strokeBranchCurve(
    g: Phaser.GameObjects.Graphics,
    x0: number,
    y0: number,
    x1: number,
    y1: number
  ): void {
    const cx = (x0 + x1) * 0.5;
    const steps = 14;
    g.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const pt = this.evalBranchPoint(x0, y0, cx, y0, cx, y1, x1, y1, t);
      if (i === 0) g.moveTo(pt.x, pt.y);
      else g.lineTo(pt.x, pt.y);
    }
    g.strokePath();
  }

  private evalBranchPoint(
    x0: number,
    y0: number,
    c1x: number,
    c1y: number,
    c2x: number,
    c2y: number,
    x1: number,
    y1: number,
    t: number
  ): { x: number; y: number } {
    const u = 1 - t;
    const tt = t * t;
    const uu = u * u;
    const uuu = uu * u;
    const ttt = tt * t;
    return {
      x: uuu * x0 + 3 * uu * t * c1x + 3 * u * tt * c2x + ttt * x1,
      y: uuu * y0 + 3 * uu * t * c1y + 3 * u * tt * c2y + ttt * y1,
    };
  }

  private getBranchPosition(gateId: GateId, t: number): { x: number; y: number } {
    const { junctionX, trackY, gateX, gateYs } = this.L;
    const gy = gateYs[gateId];
    const endX = gateX - 12;
    const cx = (junctionX + endX) * 0.5;
    return this.evalBranchPoint(junctionX, trackY, cx, trackY, cx, gy, endX, gy, t);
  }

  // ==================== PUBLIC CONTROLS & GAME FLOW ====================

  public startGame(): void {
    this.audio?.unlockAndStartBgm();
    this.screen = 'playing';
    this.score = 0;
    this.round = 1;
    this.startRound(1);
  }

  public startNextRound(): void {
    this.audio?.unlockAndStartBgm();
    this.screen = 'playing';
    this.round += 1;
    this.startRound(this.round);
  }

  public restartGame(): void {
    this.audio?.unlockAndStartBgm();
    this.screen = 'playing';
    this.score = 0;
    this.round = 1;
    this.startRound(1);
  }

  private startRound(roundNum: number): void {
    this.gearsLocked = 0;
    this.totalAttempts = 0;
    this.correctAttempts = 0;
    this.wordDeck = buildRoundWords(roundNum);
    this.currentWordIndex = 0;
    this.carouselSpeed = 0.28;
    this.tileLockContainer.setVisible(false);
    this.clearFlyingGears();
    this.updateLockedGearPositions();
    this.drawCarouselBase();
    this.updateHudText();
    this.selectGate('ar', true);
    this.spawnNextCart();
  }

  private clearFlyingGears(): void {
    for (const fg of this.flyingGears) {
      fg.sprite.destroy();
    }
    this.flyingGears = [];
  }

  private spawnNextCart(): void {
    if (this.gearsLocked >= GEARS_PER_ROUND) {
      this.finishRound();
      return;
    }

    this.activeWord = this.wordDeck[this.currentWordIndex % this.wordDeck.length];
    this.currentWordIndex += 1;
    this.phase = 'conveyor';
    this.cartProgress = 0;
    this.branchProgress = 0;
    this.phaseTimer = 0;

    this.cartIcon.setTexture(`icon_${this.activeWord.id}`);
    this.cartWordText.setText(`${this.activeWord.prefix} _ _ ${this.activeWord.suffix}`.trim());
    this.cartWordText.setColor('#3b1f09');
    this.cartHintText.setText(this.activeWord.hint);
    this.cartContainer.setVisible(true).setAlpha(1).setRotation(0);

    this.updateCartTransform();

    // Bossy R Magnet zaps the new cart!
    this.triggerMagneticArc(this.cartContainer.x, this.cartContainer.y, 0x5ceeff, 0.52);
    this.audio?.playSfx('zap', { volume: 0.55, jitter: 0.08 });
    this.audio?.speakWord(this.activeWord.word);
    this.pulseSpeakerRing();
  }

  public selectGate(gate: GateId, silent = false): void {
    if (this.phase === 'tile_lock') return;
    const changed = this.selectedGate !== gate;
    this.selectedGate = gate;

    const gy = this.L.gateYs[gate];
    this.targetDiverterAngle = Math.atan2(gy - this.L.trackY, this.L.gateX - this.L.junctionX);

    if (changed && !silent) {
      this.audio?.playSfx('switch', { volume: 0.75, jitter: 0.06 });
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(12);
      }
    }

    for (const gId of GATE_ORDER) {
      this.drawGatePlate(gId);
    }
    this.redrawDockButtons();
  }

  public replayWord(): void {
    if (!this.activeWord) return;
    this.audio?.unlockAndStartBgm();
    this.audio?.speakWord(this.activeWord.word);
    this.pulseSpeakerRing();
    this.triggerMagneticArc(this.cartContainer.x, this.cartContainer.y, 0xffe066, 0.32);
  }

  private pulseSpeakerRing(): void {
    this.cartSpeakerRing.setScale(0.65).setAlpha(0.95);
    this.tweens.add({
      targets: this.cartSpeakerRing,
      scale: 1.32,
      alpha: 0,
      duration: 420,
      ease: 'Cubic.Out',
    });
  }

  private openTileLockModal(): void {
    if (!this.activeWord) return;
    this.phase = 'tile_lock';
    this.tileLockIcon.setTexture(`icon_${this.activeWord.id}`);
    this.tileLockWordText.setText(`${this.activeWord.prefix} [ __ ] ${this.activeWord.suffix}`.trim());
    this.tileLockPromptText.setText('Which Bossy R spelling makes this word?');
    this.tileLockContainer.setVisible(true);
    this.audio?.playSfx('zap', { volume: 0.45 });
    this.audio?.speakWord(this.activeWord.word);
  }

  public pickSubVowel(vowel: 'er' | 'ir' | 'ur'): void {
    if (this.phase !== 'tile_lock' || !this.activeWord) return;
    this.totalAttempts += 1;

    if (vowel === this.activeWord.vowel) {
      this.correctAttempts += 1;
      this.tileLockContainer.setVisible(false);
      this.completeCorrectMatch();
    } else {
      // Gentle playful fizz wiggle on wrong er/ir/ur sub-tile
      this.audio?.playSfx('fizz', { volume: 0.65 });
      this.tileLockPromptText.setText(`Not "${vowel}" — listen to "${this.activeWord.hint}" and try again!`);
      this.tweens.add({
        targets: this.tileLockContainer,
        x: this.L.w / 2 + 10,
        duration: 55,
        yoyo: true,
        repeat: 3,
        onComplete: () => this.tileLockContainer.setX(this.L.w / 2),
      });
      this.audio?.speakWord(this.activeWord.word);
    }
  }

  private handleGateArrival(): void {
    if (!this.activeWord) return;

    if (this.selectedGate === this.activeWord.gate) {
      if (this.activeWord.gate === 'er_ir_ur') {
        // Right gate! Now lock exact er/ir/ur spelling tile
        this.openTileLockModal();
      } else {
        this.totalAttempts += 1;
        this.correctAttempts += 1;
        this.completeCorrectMatch();
      }
    } else {
      // Wrong gate -> playful fizz + bounce back!
      this.totalAttempts += 1;
      this.phase = 'bouncing';
      this.bounceFromGate = this.selectedGate;
      this.bounceT = 0;
      this.audio?.playSfx('fizz', { volume: 0.78 });
      this.spawnSparks(this.cartContainer.x, this.cartContainer.y, 14, 0xff8c42);
      this.showStatusBanner('Oops! Listen closely and switch the gate!', 0xb83c24);
      this.audio?.speakWord(this.activeWord.word);
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate([18, 30, 18]);
      }
    }
  }

  private completeCorrectMatch(): void {
    if (!this.activeWord) return;
    this.phase = 'celebrating';
    this.phaseTimer = 0;
    this.score += 100;

    // Show completed word in warm gold!
    this.cartWordText.setText(this.activeWord.word);
    this.cartWordText.setColor('#b85d00');

    // Warm golden flash, chime, magnetic arc, and sparkles
    this.flashAlpha = 0.42;
    this.audio?.playSfx('chime', { volume: 0.85 });
    this.triggerMagneticArc(this.cartContainer.x, this.cartContainer.y, 0xffdf66, 0.58);
    this.spawnSparks(this.cartContainer.x, this.cartContainer.y, 26, 0xffd952);
    this.showStatusBanner(`Golden Gear! "${this.activeWord.word.toUpperCase()}" (${this.activeWord.vowel})`, 0x2f7a38);

    // Launch a Golden Gear from the gate to the next open carousel socket!
    const slotIdx = this.gearsLocked;
    if (slotIdx < GEARS_PER_ROUND) {
      const target = this.getGearSocketPos(slotIdx);
      const gearSprite = this.add
        .image(this.cartContainer.x, this.cartContainer.y, 'golden_gear')
        .setDepth(19)
        .setScale(0.24);
      this.flyingGears.push({
        sprite: gearSprite,
        startX: this.cartContainer.x,
        startY: this.cartContainer.y,
        ctrlX: (this.cartContainer.x + target.x) * 0.5,
        ctrlY: Math.min(this.cartContainer.y, target.y) - 110,
        targetX: target.x,
        targetY: target.y,
        t: 0,
        slotIndex: slotIdx,
      });
    }

    this.updateHudText();
  }

  private finishRound(): void {
    this.phase = 'round_complete';
    this.screen = 'gameover';
    this.cartContainer.setVisible(false);
    this.carouselSpeed = 2.4;
    this.audio?.playSfx('fanfare', { volume: 0.85 });
    this.spawnSparks(this.L.carouselX, this.L.carouselY, 44, 0xffe066);

    const accuracy =
      this.totalAttempts > 0 ? Math.round((this.correctAttempts / this.totalAttempts) * 100) : 100;
    this.callbacks?.onRoundComplete({
      round: this.round,
      score: this.score,
      gears: this.gearsLocked,
      target: GEARS_PER_ROUND,
      accuracy,
    });
  }

  private showStatusBanner(msg: string, bgColor: number): void {
    this.hudStatusText.setText(msg);
    const padX = 18;
    const bw = Math.max(220, this.hudStatusText.width + padX * 2);
    const bh = 38;
    this.hudStatusBg.clear();
    this.hudStatusBg.fillStyle(bgColor, 0.94);
    this.hudStatusBg.lineStyle(3, 0xffe28a, 1);
    this.hudStatusBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 12);
    this.hudStatusBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 12);

    this.tweens.killTweensOf(this.hudStatusBanner);
    this.hudStatusBanner.setAlpha(1).setScale(0.88);
    this.tweens.add({
      targets: this.hudStatusBanner,
      scale: 1,
      duration: 160,
      ease: 'Back.Out',
    });
    this.tweens.add({
      targets: this.hudStatusBanner,
      alpha: 0,
      delay: 1450,
      duration: 380,
    });
  }

  private updateHudText(): void {
    this.hudRoundText.setText(`ROUND ${this.round}`);
    this.hudGearsText.setText(`GEARS ${this.gearsLocked}/${GEARS_PER_ROUND}`);
    this.hudScoreText.setText(`SCORE ${this.score}`);
    this.carouselLabel.setText(
      this.gearsLocked >= GEARS_PER_ROUND ? 'POWERED!' : `CAROUSEL ${this.gearsLocked}/${GEARS_PER_ROUND}`
    );

    // Keep HUD pills cleanly spaced when numbers widen
    const leftStart = Math.max(68, this.L.w * 0.055);
    this.hudRoundText.setX(leftStart);
    this.hudGearsText.setX(this.hudRoundText.x + this.hudRoundText.width + 10);
    this.hudScoreText.setX(this.hudGearsText.x + this.hudGearsText.width + 10);
  }

  private triggerMagneticArc(tx: number, ty: number, color: number, duration: number): void {
    this.arcTargetX = tx;
    this.arcTargetY = ty;
    this.arcColor = color;
    this.arcActive = duration;
  }

  private spawnSparks(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 65 + Math.random() * 170;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.4,
        size: 3 + Math.random() * 4.5,
        color,
      });
    }
  }

  // ==================== UPDATE & DETERMINISTIC SIM ====================

  public update(_time: number, delta: number): void {
    if (this.isPaused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.pollGamepad(dt);
    this.stepSimulation(dt);
  }

  public sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  private pollGamepad(dt: number): void {
    if (this.screen !== 'playing') return;
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown -= dt;
      return;
    }
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    for (const pad of pads) {
      if (!pad) continue;
      if (pad.buttons[14]?.pressed || pad.axes[0] < -0.5) {
        this.handleNumberKey(0);
        this.gamepadCooldown = 0.22;
        return;
      }
      if (pad.buttons[13]?.pressed || pad.axes[1] > 0.5) {
        this.handleNumberKey(1);
        this.gamepadCooldown = 0.22;
        return;
      }
      if (pad.buttons[15]?.pressed || pad.axes[0] > 0.5) {
        this.handleNumberKey(2);
        this.gamepadCooldown = 0.22;
        return;
      }
      if (pad.buttons[0]?.pressed || pad.buttons[3]?.pressed) {
        this.replayWord();
        this.gamepadCooldown = 0.35;
        return;
      }
    }
  }

  private stepSimulation(dt: number): void {
    this.elapsed += dt;

    // 1. Carousel continuous spin (scales smoothly with gears locked)
    const targetSpeed =
      this.phase === 'round_complete' ? 2.4 : 0.22 + (this.gearsLocked / GEARS_PER_ROUND) * 1.45;
    this.carouselSpeed = Phaser.Math.Linear(this.carouselSpeed, targetSpeed, Math.min(1, dt * 3));
    this.carouselAngle += this.carouselSpeed * dt;
    this.carouselSprite.setRotation(this.carouselAngle);
    for (let i = 0; i < this.gearsLocked; i++) {
      this.lockedGearSprites[i].setRotation(-this.carouselAngle * 1.6);
    }
    this.carouselGlow.setAlpha(0.08 + (this.gearsLocked / GEARS_PER_ROUND) * 0.22 + Math.sin(this.elapsed * 3.5) * 0.03);

    // 2. Bossy R Magnet playful hover & periodic ambient sparks
    const bobY = Math.sin(this.elapsed * 2.8) * 6;
    const tilt = Math.sin(this.elapsed * 1.7) * 0.06;
    this.magnetContainer.setPosition(this.L.magnetX, this.L.magnetY + bobY).setRotation(tilt);
    this.arcTimer += dt;
    if (this.arcTimer > 2.6 && this.arcActive <= 0) {
      this.arcTimer = 0;
      const tx = this.cartContainer.visible ? this.cartContainer.x : this.L.trackStartX + 70;
      const ty = this.cartContainer.visible ? this.cartContainer.y : this.L.trackY;
      this.triggerMagneticArc(tx, ty, 0x5ceeff, 0.24);
    }

    // 3. Smooth diverter arm rotation
    this.diverterAngle = Phaser.Math.Angle.RotateTo(this.diverterAngle, this.targetDiverterAngle, dt * 11);

    // 4. Conveyor roller motion & active cart movement
    if (this.screen === 'playing') {
      if (this.phase === 'conveyor') {
        const conveyorSpeed = 0.165; // ~6 seconds across main track — friendly G2-G3 reading pace
        this.cartProgress += conveyorSpeed * dt;
        this.conveyorOffset += 52 * dt;
        this.tickAccum += dt;
        if (this.tickAccum >= 0.42) {
          this.tickAccum = 0;
          this.audio?.playSfx('tick', { volume: 0.14, jitter: 0.04 });
        }
        if (this.cartProgress >= 1) {
          this.cartProgress = 1;
          this.phase = 'branching';
          this.branchProgress = 0;
        }
        this.updateCartTransform();
      } else if (this.phase === 'branching') {
        this.branchProgress += 0.62 * dt;
        this.conveyorOffset += 52 * dt;
        if (this.branchProgress >= 1) {
          this.branchProgress = 1;
          this.updateCartTransform();
          this.handleGateArrival();
        } else {
          this.updateCartTransform();
        }
      } else if (this.phase === 'bouncing') {
        this.bounceT += dt * 1.55;
        if (this.bounceT >= 1) {
          // Return cart to early main conveyor for another relaxed try!
          this.phase = 'conveyor';
          this.cartProgress = 0.22;
          this.branchProgress = 0;
          this.cartContainer.setRotation(0);
        } else {
          const eased = 1 - Math.pow(1 - this.bounceT, 2);
          const pos = this.getBranchPosition(this.bounceFromGate, 1 - eased);
          const wobble = Math.sin(this.bounceT * Math.PI * 5) * 0.14 * (1 - this.bounceT);
          this.cartContainer.setPosition(pos.x, pos.y).setRotation(wobble);
        }
      } else if (this.phase === 'celebrating') {
        this.phaseTimer += dt;
        this.cartContainer.setAlpha(Math.max(0, 1 - this.phaseTimer * 1.3));
        if (this.phaseTimer >= 0.92) {
          this.spawnNextCart();
        }
      }
    } else {
      // Gentle idle workshop animation on title/victory screens
      this.conveyorOffset += 22 * dt;
    }

    // 5. Update flying golden gears
    for (let i = this.flyingGears.length - 1; i >= 0; i--) {
      const fg = this.flyingGears[i];
      fg.t += dt * 1.45;
      if (fg.t >= 1) {
        fg.sprite.destroy();
        this.flyingGears.splice(i, 1);
        this.gearsLocked = Math.min(GEARS_PER_ROUND, Math.max(this.gearsLocked, fg.slotIndex + 1));
        this.updateLockedGearPositions();
        this.drawCarouselBase();
        this.updateHudText();
        const pos = this.getGearSocketPos(fg.slotIndex);
        this.spawnSparks(pos.x, pos.y, 18, 0xffe066);
        this.audio?.playSfx('gearLock', { volume: 0.8 });
      } else {
        const u = 1 - fg.t;
        const x = u * u * fg.startX + 2 * u * fg.t * fg.ctrlX + fg.t * fg.t * fg.targetX;
        const y = u * u * fg.startY + 2 * u * fg.t * fg.ctrlY + fg.t * fg.t * fg.targetY;
        fg.sprite.setPosition(x, y).setRotation(fg.t * Math.PI * 4);
      }
    }

    // 6. Redraw animated tracks
    this.drawTracks();

    // 7. Draw animated magnetic arcs
    this.arcGfx.clear();
    if (this.arcActive > 0) {
      this.arcActive -= dt;
      this.drawMagneticArcs();
    }

    // 8. Update sparkles
    this.sparkGfx.clear();
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 120 * dt;
      const alpha = 1 - s.life / s.maxLife;
      this.sparkGfx.fillStyle(s.color, alpha);
      this.sparkGfx.fillCircle(s.x, s.y, s.size * alpha);
    }

    // 9. Fade warm golden match flash
    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.4);
      this.flashRect.setAlpha(this.flashAlpha);
    }
  }

  private updateCartTransform(): void {
    if (!this.cartContainer.visible) return;
    if (this.phase === 'conveyor') {
      const x = Phaser.Math.Linear(this.L.trackStartX, this.L.junctionX, this.cartProgress);
      const bob = Math.sin(this.elapsed * 14) * 1.6;
      this.cartContainer.setPosition(x, this.L.trackY + bob).setRotation(0);
    } else if (this.phase === 'branching' || this.phase === 'tile_lock' || this.phase === 'celebrating') {
      const pos = this.getBranchPosition(this.selectedGate, this.branchProgress);
      this.cartContainer.setPosition(pos.x, pos.y).setRotation(0);
    }
  }

  private drawMagneticArcs(): void {
    const g = this.arcGfx;
    const poleOffset = 34 * this.L.magnetScale;
    const poleY = this.magnetContainer.y + 56 * this.L.magnetScale;
    const poles = [
      { x: this.magnetContainer.x - poleOffset, y: poleY },
      { x: this.magnetContainer.x + poleOffset, y: poleY },
    ];

    for (const pole of poles) {
      const segments = 6;
      // Outer soft glow
      g.lineStyle(6, this.arcColor, 0.35);
      this.strokeJaggedArc(g, pole.x, pole.y, this.arcTargetX, this.arcTargetY, segments, 16);
      // Inner bright core
      g.lineStyle(2.5, 0xffffff, 0.92);
      this.strokeJaggedArc(g, pole.x, pole.y, this.arcTargetX, this.arcTargetY, segments, 12);
    }
  }

  private strokeJaggedArc(
    g: Phaser.GameObjects.Graphics,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    segments: number,
    jitter: number
  ): void {
    g.beginPath();
    g.moveTo(x0, y0);
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const mx = Phaser.Math.Linear(x0, x1, t) + (Math.random() - 0.5) * jitter * 2;
      const my = Phaser.Math.Linear(y0, y1, t) + (Math.random() - 0.5) * jitter * 2;
      g.lineTo(mx, my);
    }
    g.lineTo(x1, y1);
    g.strokePath();
  }

  // ==================== STATE SNAPSHOT ====================

  public getStateSnapshot(): GameStateSnapshot {
    const accuracy =
      this.totalAttempts > 0 ? Math.round((this.correctAttempts / this.totalAttempts) * 100) : 100;
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      round: this.round,
      gearsLocked: this.gearsLocked,
      gearsTarget: GEARS_PER_ROUND,
      selectedGate: this.selectedGate,
      phase: this.phase,
      activeWord: this.activeWord?.word ?? null,
      activeVowel: this.activeWord?.vowel ?? null,
      activeGate: this.activeWord?.gate ?? null,
      accuracy,
      player: {
        x: Math.round(this.cartContainer?.x ?? this.L?.trackStartX ?? 0),
        y: Math.round(this.cartContainer?.y ?? this.L?.trackY ?? 0),
        selectedGate: this.selectedGate,
      },
    };
  }
}
