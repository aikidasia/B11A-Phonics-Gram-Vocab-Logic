import Phaser from 'phaser';
import {
  CHANNELS,
  CHANNEL_ORDER,
  type ChannelId,
  type GameStats,
  type ScreenMode,
  type ScriptCardData,
} from '../types';
import { SCRIPT_BANK, SHIFTS } from '../data/scripts';
import { studioAudio } from '../audio';

interface ActiveCard {
  id: string;
  data: ScriptCardData;
  container: Phaser.GameObjects.Container;
  bgGfx: Phaser.GameObjects.Graphics;
  shimmerGfx: Phaser.GameObjects.Graphics;
  activeBadge: Phaser.GameObjects.Text;
  x: number;
  y: number;
  width: number;
  height: number;
  shimmerPhase: number;
  isDragging: boolean;
  routed: boolean;
}

interface MonitorUI {
  channel: ChannelId;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  screenGlow: Phaser.GameObjects.Graphics;
  onAirBg: Phaser.GameObjects.Graphics;
  onAirText: Phaser.GameObjects.Text;
  titleText: Phaser.GameObjects.Text;
  hintText: Phaser.GameObjects.Text;
  keyText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Rectangle;
  baseX: number;
  baseY: number;
  flashTimer: number;
  hovering: boolean;
}

interface StudioLayout {
  w: number;
  h: number;
  compact: boolean;
  hudH: number;
  beltX: number;
  beltY: number;
  beltW: number;
  beltH: number;
  gateX: number;
  gateZoneMinX: number;
  gateZoneMaxX: number;
  dialX: number;
  dialY: number;
  dialScale: number;
  monitorX: number;
  monitorYs: Record<ChannelId, number>;
  monitorScale: number;
  cardW: number;
  cardH: number;
  feedbackY: number;
}

export interface StudioSceneCallbacks {
  onReady: () => void;
  onStateChange: (mode: ScreenMode, stats: GameStats) => void;
  onHighScore: (newHigh: number) => void;
}

export class StudioScene extends Phaser.Scene {
  private callbacks?: StudioSceneCallbacks;
  private screenMode: ScreenMode = 'title';
  private stats!: GameStats;

  private layout!: StudioLayout;
  private isCoarsePointer = false;

  // World layers
  private floorTile!: Phaser.GameObjects.TileSprite;
  private beltTile!: Phaser.GameObjects.TileSprite;
  private beltMaskGfx!: Phaser.GameObjects.Graphics;
  private cableGfx!: Phaser.GameObjects.Graphics;
  private gateGfx!: Phaser.GameObjects.Graphics;
  private gateLabel!: Phaser.GameObjects.Text;

  // Dial
  private dialSprite!: Phaser.GameObjects.Image;
  private dialGlowGfx!: Phaser.GameObjects.Graphics;
  private dialChannel: ChannelId = 'I';
  private dialCurrentAngle = 0;
  private dialTargetAngle = 0;

  // Monitors
  private monitors: Partial<Record<ChannelId, MonitorUI>> = {};

  // Active cards on conveyor
  private cards: ActiveCard[] = [];
  private scriptDeck: ScriptCardData[] = [];
  private spawnTimer = 0;
  private beltScrollX = 0;
  private pulseTime = 0;
  private cableFlashChannel: ChannelId | null = null;
  private cableFlashTimer = 0;

  // HUD (canvas)
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBg!: Phaser.GameObjects.Graphics;
  private hudShiftText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudStreakText!: Phaser.GameObjects.Text;
  private hudSignalGfx!: Phaser.GameObjects.Graphics;
  private hudSignalLabel!: Phaser.GameObjects.Text;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;
  private muteHitZone!: Phaser.GameObjects.Rectangle;

  // Feedback banner
  private feedbackContainer!: Phaser.GameObjects.Container;
  private feedbackBg!: Phaser.GameObjects.Graphics;
  private feedbackText!: Phaser.GameObjects.Text;
  private feedbackTimer = 0;

  // Shift transition banner
  private shiftBannerContainer!: Phaser.GameObjects.Container;
  private shiftBannerBg!: Phaser.GameObjects.Graphics;
  private shiftBannerTitle!: Phaser.GameObjects.Text;
  private shiftBannerSub!: Phaser.GameObjects.Text;
  private shiftBannerTimer = 0;

  // TV Static burst overlay
  private staticContainer!: Phaser.GameObjects.Container;
  private staticTile!: Phaser.GameObjects.TileSprite;
  private staticTearGfx!: Phaser.GameObjects.Graphics;
  private staticBannerText!: Phaser.GameObjects.Text;
  private staticSubText!: Phaser.GameObjects.Text;
  private staticTimer = 0;
  private staticFrameIdx = 0;
  private staticFrameAccum = 0;

  // Gamepad edge tracking
  private prevGamepadButtons: boolean[] = [];

  // Particle texture ready
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private keyHandlersBound = false;

  constructor() {
    super({ key: 'StudioScene' });
  }

  setCallbacks(cb: StudioSceneCallbacks, initialHighScore: number): void {
    this.callbacks = cb;
    if (this.stats) {
      this.stats.highScore = Math.max(this.stats.highScore, initialHighScore);
    }
  }

  init(): void {
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches === true;

    this.cards = [];
    this.scriptDeck = [];
    this.monitors = {};
    this.spawnTimer = 0;
    this.beltScrollX = 0;
    this.pulseTime = 0;
    this.cableFlashChannel = null;
    this.cableFlashTimer = 0;
    this.feedbackTimer = 0;
    this.shiftBannerTimer = 0;
    this.staticTimer = 0;
    this.staticFrameIdx = 0;
    this.staticFrameAccum = 0;
    this.dialChannel = 'I';
    this.dialCurrentAngle = 0;
    this.dialTargetAngle = 0;
    this.prevGamepadButtons = [];
    this.keyHandlersBound = false;

    this.stats = {
      score: 0,
      highScore: this.stats?.highScore ?? 0,
      streak: 0,
      bestStreak: 0,
      lives: 5,
      maxLives: 5,
      correctCount: 0,
      wrongCount: 0,
      hybridsSpotted: 0,
      shift: 1,
      shiftProgress: 0,
      shiftGoal: SHIFTS[0].scriptCount,
      endless: false,
    };
  }

  preload(): void {
    this.load.image('studio_floor', 'assets/backgrounds/studio_floor.png');
    this.load.image('conveyor_track', 'assets/sprites/conveyor_track.png');
    this.load.image('broadcast_dial', 'assets/sprites/broadcast_dial.png');
    this.load.image('studio_monitor', 'assets/sprites/studio_monitor.png');
  }

  create(): void {
    this.createProceduralTextures();
    this.layout = this.computeLayout(this.scale.width, this.scale.height);

    // 1. Studio floor
    this.floorTile = this.add
      .tileSprite(0, 0, this.layout.w, this.layout.h, 'studio_floor')
      .setOrigin(0, 0)
      .setTileScale(0.45, 0.45)
      .setTint(0xc8d4e6)
      .setDepth(0);

    // 2. Signal cables layer
    this.cableGfx = this.add.graphics().setDepth(4);

    // 3. Conveyor belt track
    this.beltTile = this.add
      .tileSprite(
        this.layout.beltX,
        this.layout.beltY,
        this.layout.beltW,
        this.layout.beltH,
        'conveyor_track'
      )
      .setOrigin(0, 0.5)
      .setDepth(6);

    // Gate scanner overlay
    this.gateGfx = this.add.graphics().setDepth(12);
    this.gateLabel = this.add
      .text(0, 0, 'BROADCAST GATE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        color: '#82eeff',
        stroke: '#08101c',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 1)
      .setDepth(13);

    // 4. Broadcast Tuning Dial
    this.dialGlowGfx = this.add.graphics().setDepth(14);
    this.dialSprite = this.add
      .image(this.layout.dialX, this.layout.dialY, 'broadcast_dial')
      .setOrigin(0.5, 0.5)
      .setDepth(15);

    // 5. Three CRT Channel Monitors (P, I, E)
    for (const ch of CHANNEL_ORDER) {
      this.monitors[ch] = this.createMonitor(ch);
    }

    // 6. Top Studio HUD
    this.createHud();

    // 7. Educational feedback toast banner
    this.createFeedbackBanner();

    // 8. Shift transition banner
    this.createShiftBanner();

    // 9. TV Static burst overlay (misroute consequence)
    this.createStaticOverlay();

    // Apply initial layout
    this.applyLayout();

    // Bind input
    this.bindKeyboardInput();

    // Responsive resize listener (clean up on shutdown)
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layout = this.computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.clearAllCards();
    });

    // Notify main.ts that scene is ready so Start button enables
    this.callbacks?.onReady();
  }

  private createProceduralTextures(): void {
    // Spark particle dot
    if (!this.textures.exists('spark_dot')) {
      const c = this.textures.createCanvas('spark_dot', 16, 16);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(8, 8, 1, 8, 8, 8);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.5, 'rgba(255,255,255,0.75)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 16, 16);
        c.refresh();
      }
    }

    // 4 frames of TV static snow noise (256x256 power-of-two)
    for (let f = 0; f < 4; f++) {
      const key = `tv_static_${f}`;
      if (!this.textures.exists(key)) {
        const c = this.textures.createCanvas(key, 256, 256);
        if (c) {
          const ctx = c.getContext();
          const img = ctx.createImageData(256, 256);
          const d = img.data;
          let seed = 1337 + f * 9973;
          for (let i = 0; i < d.length; i += 4) {
            seed = (seed * 1664525 + 1013904223) >>> 0;
            const v = (seed >>> 24) & 0xff;
            // Subtle CRT scanline darkening every 4th row
            const row = (i >> 2) >> 8;
            const scan = row % 3 === 0 ? 0.68 : 1.0;
            const lum = Math.floor(v * scan);
            d[i] = lum;
            d[i + 1] = lum;
            d[i + 2] = Math.min(255, lum + 12);
            d[i + 3] = 215;
          }
          ctx.putImageData(img, 0, 0);
          c.refresh();
        }
      }
    }
  }

  private computeLayout(w: number, h: number): StudioLayout {
    const compact = w < 760 || h < 450;
    const hudH = compact ? 50 : 62;
    const playTop = hudH + (compact ? 10 : 18);
    const playBottom = h - (compact ? 54 : 74);
    const playH = Math.max(220, playBottom - playTop);
    const centerY = playTop + playH * 0.5;

    // Right column for 3 monitors
    const monitorScale = Phaser.Math.Clamp(
      Math.min((w * 0.22) / 300, (playH / 3.15) / 262),
      0.34,
      0.72
    );
    const monitorDisplayW = 300 * monitorScale;
    const monitorX = w - Math.max(monitorDisplayW * 0.58, compact ? 74 : 112) - (compact ? 8 : 18);
    const monSpacing = Math.min(playH * 0.33, compact ? 104 : 172);
    const monitorYs: Record<ChannelId, number> = {
      P: centerY - monSpacing,
      I: centerY,
      E: centerY + monSpacing,
    };

    // Dial between conveyor gate and monitors
    const dialScale = Phaser.Math.Clamp(Math.min(w / 1280, h / 720) * 0.34, 0.2, 0.38);
    const dialRadius = 160 * dialScale;
    const dialX = monitorX - monitorDisplayW * 0.55 - dialRadius - (compact ? 22 : 44);
    const dialY = centerY;

    // Conveyor belt runs from left edge to just before the dial
    const beltX = 0;
    const beltW = Math.max(200, dialX - dialRadius - (compact ? 10 : 20));
    const beltH = Phaser.Math.Clamp(playH * (compact ? 0.58 : 0.48), 148, 250);
    const beltY = centerY;

    const cardW = Phaser.Math.Clamp(beltW * (compact ? 0.52 : 0.44), 196, 300);
    const cardH = Phaser.Math.Clamp(beltH * 0.78, 118, 174);

    const gateX = beltW - cardW * 0.52 - 12;
    const gateZoneMinX = gateX - cardW * 0.42;
    const gateZoneMaxX = beltW - 14;

    const feedbackY = h - (compact ? 28 : 38);

    return {
      w,
      h,
      compact,
      hudH,
      beltX,
      beltY,
      beltW,
      beltH,
      gateX,
      gateZoneMinX,
      gateZoneMaxX,
      dialX,
      dialY,
      dialScale,
      monitorX,
      monitorYs,
      monitorScale,
      cardW,
      cardH,
      feedbackY,
    };
  }

  private createMonitor(ch: ChannelId): MonitorUI {
    const meta = CHANNELS[ch];
    const container = this.add.container(0, 0).setDepth(18);

    const sprite = this.add.image(0, 0, 'studio_monitor').setOrigin(0.5, 0.72);
    const screenGlow = this.add.graphics();
    const onAirBg = this.add.graphics();

    const onAirText = this.add
      .text(0, -138, 'ON AIR', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '16px',
        color: '#ffffff',
        stroke: '#090d14',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setAlpha(0.45);

    const titleText = this.add
      .text(0, -16, `${meta.id} · ${meta.name}`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '25px',
        color: '#ffffff',
        stroke: '#08101c',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);

    const hintText = this.add
      .text(0, 18, meta.shortHint, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '18px',
        color: meta.glowCss,
      })
      .setOrigin(0.5, 0.5);

    const keyLabel = this.isCoarsePointer ? 'TAP TO ROUTE' : `[${meta.number}] / [${meta.id}]`;
    const keyText = this.add
      .text(0, 50, keyLabel, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#dce8f8',
      })
      .setOrigin(0.5, 0.5);

    const hitZone = this.add
      .rectangle(0, 6, 304, 260, 0xffffff, 0.001)
      .setInteractive({ useHandCursor: true });

    container.add([sprite, screenGlow, onAirBg, onAirText, titleText, hintText, keyText, hitZone]);

    const ui: MonitorUI = {
      channel: ch,
      container,
      sprite,
      screenGlow,
      onAirBg,
      onAirText,
      titleText,
      hintText,
      keyText,
      hitZone,
      baseX: 0,
      baseY: 0,
      flashTimer: 0,
      hovering: false,
    };

    hitZone.on('pointerover', () => {
      ui.hovering = true;
      this.redrawMonitorScreen(ui);
    });
    hitZone.on('pointerout', () => {
      ui.hovering = false;
      this.redrawMonitorScreen(ui);
    });
    hitZone.on('pointerdown', () => {
      if (this.screenMode !== 'playing') return;
      this.routeActiveScript(ch);
    });

    this.redrawMonitorScreen(ui);
    return ui;
  }

  private redrawMonitorScreen(ui: MonitorUI): void {
    const meta = CHANNELS[ui.channel];
    const isFlashing = ui.flashTimer > 0;
    const isSelected = this.dialChannel === ui.channel;

    // Screen area inside studio_monitor.png with origin (0.5, 0.72) -> centered at y=+10, ~218x158
    ui.screenGlow.clear();
    const fillAlpha = isFlashing ? 0.52 : ui.hovering ? 0.34 : isSelected ? 0.24 : 0.14;
    ui.screenGlow.fillStyle(meta.colorHex, fillAlpha);
    ui.screenGlow.fillRoundedRect(-108, -68, 216, 154, 18);

    const strokeAlpha = isFlashing ? 1.0 : ui.hovering || isSelected ? 0.92 : 0.55;
    ui.screenGlow.lineStyle(isFlashing ? 6 : 4, meta.colorHex, strokeAlpha);
    ui.screenGlow.strokeRoundedRect(-108, -68, 216, 154, 18);

    // ON AIR pill just above the red tally beacon dome
    ui.onAirBg.clear();
    if (isFlashing) {
      ui.onAirBg.fillStyle(meta.colorHex, 0.95);
      ui.onAirBg.fillRoundedRect(-52, -154, 104, 30, 10);
      ui.onAirText.setAlpha(1).setColor('#09101a');
    } else {
      ui.onAirBg.fillStyle(0x141d2b, 0.88);
      ui.onAirBg.fillRoundedRect(-52, -154, 104, 30, 10);
      ui.onAirBg.lineStyle(2, meta.colorHex, 0.45);
      ui.onAirBg.strokeRoundedRect(-52, -154, 104, 30, 10);
      ui.onAirText.setAlpha(0.52).setColor('#ffffff');
    }
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(40);
    this.hudBg = this.add.graphics();

    this.hudShiftText = this.add
      .text(0, 0, 'SHIFT 1 · 0/8', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '16px',
        color: '#82eeff',
      })
      .setOrigin(0, 0.5);

    this.hudScoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        color: '#ffffff',
      })
      .setOrigin(0.5, 0.5);

    this.hudStreakText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#ffd056',
      })
      .setOrigin(0.5, 0.5);

    this.hudSignalLabel = this.add
      .text(0, 0, 'SIGNAL', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#a8bdd6',
      })
      .setOrigin(1, 0.5);

    this.hudSignalGfx = this.add.graphics();

    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, 'SFX ON', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        color: '#e6f0ff',
      })
      .setOrigin(0.5, 0.5);

    this.muteHitZone = this.add
      .rectangle(0, 0, 66, 44, 0xffffff, 0.001)
      .setInteractive({ useHandCursor: true });

    this.muteHitZone.on('pointerdown', () => {
      studioAudio.toggleMute();
      this.refreshHud();
    });

    this.hudContainer.add([
      this.hudBg,
      this.hudShiftText,
      this.hudScoreText,
      this.hudStreakText,
      this.hudSignalLabel,
      this.hudSignalGfx,
      this.muteBtnBg,
      this.muteBtnText,
      this.muteHitZone,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
  }

  private createFeedbackBanner(): void {
    this.feedbackContainer = this.add.container(0, 0).setDepth(35).setAlpha(0);
    this.feedbackBg = this.add.graphics();
    this.feedbackText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '16px',
        color: '#ffffff',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);
    this.feedbackContainer.add([this.feedbackBg, this.feedbackText]);
    this.feedbackContainer.setScrollFactor(0, 0, true);
  }

  private createShiftBanner(): void {
    this.shiftBannerContainer = this.add.container(0, 0).setDepth(45).setAlpha(0);
    this.shiftBannerBg = this.add.graphics();
    this.shiftBannerTitle = this.add
      .text(0, -12, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '26px',
        color: '#ffffff',
      })
      .setOrigin(0.5, 0.5);
    this.shiftBannerSub = this.add
      .text(0, 18, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#a8e8ff',
      })
      .setOrigin(0.5, 0.5);
    this.shiftBannerContainer.add([this.shiftBannerBg, this.shiftBannerTitle, this.shiftBannerSub]);
    this.shiftBannerContainer.setScrollFactor(0, 0, true);
  }

  private createStaticOverlay(): void {
    this.staticContainer = this.add.container(0, 0).setDepth(50).setVisible(false);
    this.staticTile = this.add
      .tileSprite(0, 0, 1280, 720, 'tv_static_0')
      .setOrigin(0, 0)
      .setAlpha(0.68);
    this.staticTearGfx = this.add.graphics();
    this.staticBannerText = this.add
      .text(0, 0, '⚠ SIGNAL GLITCH!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '32px',
        color: '#ff4d6d',
        stroke: '#090d14',
        strokeThickness: 6,
      })
      .setOrigin(0.5, 0.5);
    this.staticSubText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '18px',
        color: '#ffffff',
        backgroundColor: 'rgba(10,16,28,0.88)',
        padding: { x: 14, y: 8 },
      })
      .setOrigin(0.5, 0.5);

    this.staticContainer.add([
      this.staticTile,
      this.staticTearGfx,
      this.staticBannerText,
      this.staticSubText,
    ]);
    this.staticContainer.setScrollFactor(0, 0, true);
  }

  private applyLayout(): void {
    const L = this.layout;

    // Floor
    this.floorTile.setSize(L.w, L.h);

    // Conveyor belt
    const beltTileScale = L.beltH / 512;
    this.beltTile
      .setPosition(L.beltX, L.beltY)
      .setSize(L.beltW, L.beltH)
      .setTileScale(beltTileScale, beltTileScale);

    // Dial
    this.dialSprite.setPosition(L.dialX, L.dialY).setScale(L.dialScale);

    // Monitors
    for (const ch of CHANNEL_ORDER) {
      const m = this.monitors[ch];
      if (!m) continue;
      m.baseX = L.monitorX;
      m.baseY = L.monitorYs[ch];
      m.container.setPosition(m.baseX, m.baseY).setScale(L.monitorScale);
    }

    // Gate graphics & label
    this.drawGateAndCables();
    this.gateLabel.setPosition(L.gateX, L.beltY - L.beltH * 0.5 - 4);
    this.gateLabel.setFontSize(L.compact ? '11px' : '13px');

    // HUD layout
    this.refreshHud();

    // Feedback & banners
    this.feedbackContainer.setPosition(L.beltW * 0.55, L.feedbackY);
    this.shiftBannerContainer.setPosition(L.w * 0.5, L.h * 0.42);

    // Static overlay
    this.staticTile.setSize(L.w, L.h);
    this.staticBannerText.setPosition(L.w * 0.5, L.h * 0.44);
    this.staticSubText.setPosition(L.w * 0.5, L.h * 0.54);

    // Reposition existing cards cleanly onto beltY
    for (const card of this.cards) {
      if (!card.isDragging && !card.routed) {
        card.y = L.beltY;
        card.container.setPosition(card.x, card.y);
      }
    }
  }

  private drawGateAndCables(): void {
    const L = this.layout;

    // 1. Signal cables from Broadcast Dial to the 3 Monitors
    this.cableGfx.clear();
    for (const ch of CHANNEL_ORDER) {
      const meta = CHANNELS[ch];
      const targetY = L.monitorYs[ch];
      const targetX = L.monitorX - 130 * L.monitorScale;
      const isLit = this.cableFlashChannel === ch && this.cableFlashTimer > 0;
      const isSelected = this.dialChannel === ch;

      // Outer dark conduit
      this.cableGfx.lineStyle(L.compact ? 8 : 12, 0x0d1522, 0.95);
      this.drawCablePath(this.cableGfx, L.dialX, L.dialY, targetX, targetY);

      // Inner neon signal line
      const alpha = isLit ? 1.0 : isSelected ? 0.78 : 0.34;
      const width = isLit ? (L.compact ? 5 : 7) : isSelected ? 4 : 2.5;
      this.cableGfx.lineStyle(width, meta.colorHex, alpha);
      this.drawCablePath(this.cableGfx, L.dialX, L.dialY, targetX, targetY);
    }

    // Conduit from conveyor gate to dial
    this.cableGfx.lineStyle(L.compact ? 10 : 14, 0x0e1726, 0.95);
    this.cableGfx.beginPath();
    this.cableGfx.moveTo(L.beltW - 6, L.beltY);
    this.cableGfx.lineTo(L.dialX, L.dialY);
    this.cableGfx.strokePath();

    const activeMeta = CHANNELS[this.dialChannel];
    this.cableGfx.lineStyle(3.5, activeMeta.colorHex, 0.75);
    this.cableGfx.beginPath();
    this.cableGfx.moveTo(L.beltW - 6, L.beltY);
    this.cableGfx.lineTo(L.dialX, L.dialY);
    this.cableGfx.strokePath();

    // 2. Broadcast Gate target zone on conveyor
    this.gateGfx.clear();
    const zoneW = Math.max(44, L.gateZoneMaxX - L.gateZoneMinX);
    const zoneH = L.beltH * 0.86;
    const pulse = 0.55 + 0.3 * Math.sin(this.pulseTime * 5);

    this.gateGfx.fillStyle(0x00d9ff, 0.08 + 0.05 * pulse);
    this.gateGfx.fillRoundedRect(L.gateZoneMinX, L.beltY - zoneH * 0.5, zoneW, zoneH, 10);

    this.gateGfx.lineStyle(2.5, 0x00d9ff, 0.55 + 0.35 * pulse);
    this.gateGfx.strokeRoundedRect(L.gateZoneMinX, L.beltY - zoneH * 0.5, zoneW, zoneH, 10);

    // Red danger line at very end of belt
    this.gateGfx.lineStyle(4, 0xff4d6d, 0.85);
    this.gateGfx.beginPath();
    this.gateGfx.moveTo(L.beltW - 4, L.beltY - L.beltH * 0.44);
    this.gateGfx.lineTo(L.beltW - 4, L.beltY + L.beltH * 0.44);
    this.gateGfx.strokePath();

    // Dial outer halo
    this.dialGlowGfx.clear();
    const dialR = 166 * L.dialScale;
    this.dialGlowGfx.lineStyle(4, activeMeta.colorHex, 0.65);
    this.dialGlowGfx.strokeCircle(L.dialX, L.dialY, dialR);
  }

  private drawCablePath(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ): void {
    const midX = x1 + (x2 - x1) * 0.42;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(midX, y1);
    g.lineTo(midX + 14, y2);
    g.lineTo(x2, y2);
    g.strokePath();
  }

  private refreshHud(): void {
    const L = this.layout;
    const h = L.hudH;

    this.hudBg.clear();
    this.hudBg.fillStyle(0x0a101b, 0.92);
    this.hudBg.fillRect(0, 0, L.w, h);
    this.hudBg.lineStyle(2, 0x00d9ff, 0.35);
    this.hudBg.beginPath();
    this.hudBg.moveTo(0, h);
    this.hudBg.lineTo(L.w, h);
    this.hudBg.strokePath();

    // Keep left HUD clear of top-left host Play menu (56px safe inset on compact/mobile)
    const leftPad = L.compact ? 58 : 24;
    const shiftLabel = this.stats.endless
      ? `OVERTIME · ${this.stats.correctCount} AIRED`
      : `SHIFT ${this.stats.shift}/${SHIFTS.length} · ${this.stats.shiftProgress}/${this.stats.shiftGoal}`;

    this.hudShiftText
      .setPosition(leftPad, h * 0.5)
      .setFontSize(L.compact ? '13px' : '16px')
      .setText(shiftLabel);

    this.hudScoreText
      .setPosition(L.w * 0.5, this.stats.streak >= 2 ? h * 0.36 : h * 0.5)
      .setFontSize(L.compact ? '16px' : '21px')
      .setText(`SCORE ${this.stats.score.toLocaleString()}`);

    if (this.stats.streak >= 2) {
      const mult = this.getStreakMultiplier();
      this.hudStreakText
        .setPosition(L.w * 0.5, h * 0.72)
        .setFontSize(L.compact ? '12px' : '14px')
        .setText(`STREAK ${this.stats.streak}  (x${mult.toFixed(1)})`)
        .setVisible(true);
    } else {
      this.hudStreakText.setVisible(false);
    }

    // Mute button on far right
    const muteX = L.w - (L.compact ? 40 : 48);
    const muteY = h * 0.5;
    const muteW = L.compact ? 58 : 68;
    const muteH = 34;
    const muted = studioAudio.isMuted();

    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(muted ? 0x3b1f2b : 0x162436, 0.95);
    this.muteBtnBg.fillRoundedRect(muteX - muteW / 2, muteY - muteH / 2, muteW, muteH, 8);
    this.muteBtnBg.lineStyle(1.5, muted ? 0xff4d6d : 0x00d9ff, 0.65);
    this.muteBtnBg.strokeRoundedRect(muteX - muteW / 2, muteY - muteH / 2, muteW, muteH, 8);

    this.muteBtnText
      .setPosition(muteX, muteY)
      .setText(muted ? 'MUTED' : 'AUDIO')
      .setColor(muted ? '#ff8fa3' : '#e6f0ff');
    this.muteHitZone.setPosition(muteX, muteY).setSize(Math.max(44, muteW), 44);

    // Signal strength bars (lives) to the left of Mute button
    const barsRight = muteX - muteW / 2 - (L.compact ? 12 : 18);
    const barW = L.compact ? 9 : 12;
    const barGap = 4;
    const totalBarsW = this.stats.maxLives * (barW + barGap) - barGap;
    const barsStartX = barsRight - totalBarsW;

    this.hudSignalGfx.clear();
    for (let i = 0; i < this.stats.maxLives; i++) {
      const filled = i < this.stats.lives;
      const barH = 10 + i * (L.compact ? 3 : 4);
      const bx = barsStartX + i * (barW + barGap);
      const by = h * 0.5 + (L.compact ? 11 : 14) - barH;
      const color =
        this.stats.lives <= 1 ? 0xff4d6d : this.stats.lives <= 2 ? 0xffb703 : 0x2de39b;

      this.hudSignalGfx.fillStyle(filled ? color : 0x263244, filled ? 0.98 : 0.75);
      this.hudSignalGfx.fillRoundedRect(bx, by, barW, barH, 3);
    }

    this.hudSignalLabel
      .setPosition(barsStartX - 8, h * 0.5)
      .setFontSize(L.compact ? '11px' : '13px')
      .setVisible(L.w > 540);
  }

  private bindKeyboardInput(): void {
    if (this.keyHandlersBound || !this.input.keyboard) return;
    this.keyHandlersBound = true;

    this.input.keyboard.on('keydown', (event: KeyboardEvent) => {
      if (this.screenMode !== 'playing') return;
      const code = event.code;
      if (code === 'Digit1' || code === 'Numpad1' || code === 'KeyP' || code === 'ArrowLeft' || code === 'ArrowUp') {
        event.preventDefault();
        this.routeActiveScript('P');
      } else if (code === 'Digit2' || code === 'Numpad2' || code === 'KeyI' || code === 'ArrowDown') {
        event.preventDefault();
        this.routeActiveScript('I');
      } else if (code === 'Digit3' || code === 'Numpad3' || code === 'KeyE' || code === 'ArrowRight') {
        event.preventDefault();
        this.routeActiveScript('E');
      } else if (code === 'KeyM') {
        studioAudio.toggleMute();
        this.refreshHud();
      }
    });
  }

  // ===================== PUBLIC GAMEPLAY API =====================

  startBroadcast(endless = false): void {
    studioAudio.unlockAndStartBgm();
    this.clearAllCards();

    this.stats = {
      score: 0,
      highScore: this.stats.highScore,
      streak: 0,
      bestStreak: 0,
      lives: 5,
      maxLives: 5,
      correctCount: 0,
      wrongCount: 0,
      hybridsSpotted: 0,
      shift: endless ? 3 : 1,
      shiftProgress: 0,
      shiftGoal: endless ? 999 : SHIFTS[0].scriptCount,
      endless,
    };

    this.screenMode = 'playing';
    this.staticTimer = 0;
    this.staticContainer.setVisible(false);
    this.feedbackTimer = 0;
    this.feedbackContainer.setAlpha(0);

    this.buildDeckForShift(this.stats.shift);
    this.spawnTimer = 0.25; // Spawn first script immediately
    this.refreshHud();

    const shiftCfg = this.getCurrentShiftConfig();
    this.showShiftBanner(
      endless ? 'OVERTIME RUSH!' : shiftCfg.title,
      endless
        ? 'Non-stop broadcast with Hybrids! How high can you score?'
        : 'Route each script to Persuade (P), Inform (I), or Entertain (E)!'
    );

    this.callbacks?.onStateChange(this.screenMode, { ...this.stats });
  }

  getStateSnapshot(): {
    screen: ScreenMode;
    score: number;
    highScore: number;
    lives: number;
    streak: number;
    shift: number;
    activeScriptId: string | null;
    activeScriptPurposes: ChannelId[];
    isHybridActive: boolean;
    player: { dialChannel: ChannelId; muted: boolean };
  } {
    const active = this.getFrontmostCard();
    return {
      screen: this.screenMode,
      score: this.stats.score,
      highScore: this.stats.highScore,
      lives: this.stats.lives,
      streak: this.stats.streak,
      shift: this.stats.shift,
      activeScriptId: active?.data.id ?? null,
      activeScriptPurposes: active ? [...active.data.purposes] : [],
      isHybridActive: active?.data.isHybrid ?? false,
      player: {
        dialChannel: this.dialChannel,
        muted: studioAudio.isMuted(),
      },
    };
  }

  stepSimulation(dtSec: number): void {
    const dt = Math.min(0.05, Math.max(0, dtSec));
    this.pulseTime += dt;

    // Smoothly rotate dial toward target angle
    const diff = this.dialTargetAngle - this.dialCurrentAngle;
    this.dialCurrentAngle += diff * Math.min(1, dt * 16);
    this.dialSprite.setAngle(this.dialCurrentAngle);

    // Cable flash timer
    if (this.cableFlashTimer > 0) {
      this.cableFlashTimer = Math.max(0, this.cableFlashTimer - dt);
    }

    // Monitor ON AIR flash timers
    for (const ch of CHANNEL_ORDER) {
      const m = this.monitors[ch];
      if (!m) continue;
      if (m.flashTimer > 0) {
        m.flashTimer = Math.max(0, m.flashTimer - dt);
        if (m.flashTimer === 0) {
          this.redrawMonitorScreen(m);
        }
      }
    }

    // Feedback banner fade
    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
      const alpha = this.feedbackTimer < 0.35 ? this.feedbackTimer / 0.35 : 1;
      this.feedbackContainer.setAlpha(alpha);
    }

    // Shift banner fade
    if (this.shiftBannerTimer > 0) {
      this.shiftBannerTimer = Math.max(0, this.shiftBannerTimer - dt);
      const alpha = this.shiftBannerTimer < 0.4 ? this.shiftBannerTimer / 0.4 : 1;
      this.shiftBannerContainer.setAlpha(alpha);
    }

    // Static burst overlay update
    if (this.staticTimer > 0) {
      this.staticTimer = Math.max(0, this.staticTimer - dt);
      this.staticFrameAccum += dt;
      if (this.staticFrameAccum >= 0.045) {
        this.staticFrameAccum = 0;
        this.staticFrameIdx = (this.staticFrameIdx + 1) % 4;
        this.staticTile.setTexture(`tv_static_${this.staticFrameIdx}`);
        this.staticTile.tilePositionX = Math.floor(Math.random() * 256);
        this.staticTile.tilePositionY = Math.floor(Math.random() * 256);
        this.drawStaticTearBars();
      }
      const fade = this.staticTimer < 0.3 ? this.staticTimer / 0.3 : 1;
      this.staticContainer.setAlpha(fade);
      if (this.staticTimer === 0) {
        this.staticContainer.setVisible(false);
      }
    }

    // Scroll conveyor belt (ambient even on title screen!)
    const shiftCfg = this.getCurrentShiftConfig();
    const speed =
      this.screenMode === 'playing'
        ? shiftCfg.beltSpeedPxPerSec + (this.stats.endless ? Math.min(34, this.stats.correctCount * 0.9) : 0)
        : 24;

    const beltScale = this.layout.beltH / 512;
    this.beltScrollX -= (speed / Math.max(0.15, beltScale)) * dt;
    this.beltTile.tilePositionX = this.beltScrollX;

    this.drawGateAndCables();

    if (this.screenMode !== 'playing') return;

    this.pollGamepad();

    // Spawn incoming scripts when there is room on the belt
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.canSpawnNewCard()) {
      this.spawnNextCard();
      const baseInterval = shiftCfg.spawnIntervalSec;
      const endlessFactor = this.stats.endless
        ? Math.max(0.65, 1 - this.stats.correctCount * 0.012)
        : 1;
      this.spawnTimer = baseInterval * endlessFactor;
    }

    // Move unrouted cards rightward along the conveyor belt
    const activeFront = this.getFrontmostCard();
    for (let i = this.cards.length - 1; i >= 0; i--) {
      const card = this.cards[i];
      if (card.routed) continue;

      if (!card.isDragging) {
        card.x += speed * dt;
        card.y = this.layout.beltY;
        card.container.setPosition(card.x, card.y);
      }

      // Update hybrid dual-glow & shimmer + active focus highlight
      card.shimmerPhase += dt * 2.1;
      const isFront = card === activeFront;
      this.drawCardChrome(card, isFront);

      // Missed card fell off the end of the conveyor belt!
      if (!card.isDragging && card.x + card.width * 0.35 >= this.layout.beltW) {
        this.handleMissedCard(card);
      }
    }
  }

  update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }

  // ===================== SCRIPT CARDS & ROUTING =====================

  private getCurrentShiftConfig() {
    const idx = Phaser.Math.Clamp(this.stats.shift - 1, 0, SHIFTS.length - 1);
    return SHIFTS[idx];
  }

  private buildDeckForShift(shiftNum: number): void {
    const purePool = SCRIPT_BANK.filter((s) => !s.isHybrid && s.minShift <= shiftNum);
    const hybridPool = SCRIPT_BANK.filter((s) => s.isHybrid && s.minShift <= shiftNum);

    const shuffle = <T,>(arr: T[]): T[] => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };

    const shuffledPure = shuffle(purePool);
    const shuffledHybrid = shuffle(hybridPool);
    const cfg = this.getCurrentShiftConfig();
    const deck: ScriptCardData[] = [];

    // Ensure balanced mix and guaranteed hybrids on Shift 2+
    const targetLen = 18;
    let pIdx = 0;
    let hIdx = 0;
    for (let i = 0; i < targetLen; i++) {
      const wantHybrid =
        cfg.hybridChance > 0 &&
        shuffledHybrid.length > 0 &&
        (i === 2 || Math.random() < cfg.hybridChance);
      if (wantHybrid) {
        deck.push(shuffledHybrid[hIdx % shuffledHybrid.length]);
        hIdx++;
      } else {
        deck.push(shuffledPure[pIdx % shuffledPure.length]);
        pIdx++;
      }
    }
    this.scriptDeck = deck;
  }

  private canSpawnNewCard(): boolean {
    if (this.cards.length >= 3) return false;
    const minSpacing = this.layout.cardW + 24;
    const spawnX = this.layout.cardW * 0.54;
    for (const c of this.cards) {
      if (!c.routed && c.x - spawnX < minSpacing) {
        return false;
      }
    }
    return true;
  }

  private spawnNextCard(): void {
    if (this.scriptDeck.length === 0) {
      this.buildDeckForShift(this.stats.shift);
    }
    const data = this.scriptDeck.shift()!;
    const L = this.layout;
    const startX = L.cardW * 0.54;
    const startY = L.beltY;

    const container = this.add.container(startX, startY).setDepth(22).setScale(0.88).setAlpha(0);
    this.tweens.add({
      targets: container,
      scaleX: 1,
      scaleY: 1,
      alpha: 1,
      duration: 220,
      ease: 'Back.easeOut',
    });
    const bgGfx = this.add.graphics();
    const shimmerGfx = this.add.graphics();

    const padX = L.compact ? 11 : 14;
    const innerW = L.cardW - padX * 2;

    const formatText = this.add
      .text(-L.cardW * 0.5 + padX, -L.cardH * 0.5 + 10, data.format, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: L.compact ? '11px' : '12px',
        color: data.isHybrid ? '#ffe082' : '#7ee8ff',
        letterSpacing: 1,
      })
      .setOrigin(0, 0);

    const activeBadge = this.add
      .text(L.cardW * 0.5 - padX, -L.cardH * 0.5 + 10, data.isHybrid ? '✨ HYBRID' : 'NEXT UP', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: L.compact ? '10px' : '11px',
        color: data.isHybrid ? '#ff9ee0' : '#ffd056',
      })
      .setOrigin(1, 0);

    const headlineText = this.add
      .text(-L.cardW * 0.5 + padX, -L.cardH * 0.5 + (L.compact ? 27 : 31), data.headline, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: L.compact ? '14px' : '16px',
        color: '#ffffff',
        wordWrap: { width: innerW, useAdvancedWrap: true },
        lineSpacing: 1,
      })
      .setOrigin(0, 0);

    const bodyTop = headlineText.y + Math.min(headlineText.height, L.compact ? 36 : 44) + 5;
    const bodyText = this.add
      .text(-L.cardW * 0.5 + padX, bodyTop, data.body, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: L.compact ? '12px' : '13.5px',
        color: '#d4e2f4',
        wordWrap: { width: innerW, useAdvancedWrap: true },
        lineSpacing: 2,
      })
      .setOrigin(0, 0);

    container.add([bgGfx, shimmerGfx, formatText, activeBadge, headlineText, bodyText]);

    const card: ActiveCard = {
      id: `${data.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      data,
      container,
      bgGfx,
      shimmerGfx,
      activeBadge,
      x: startX,
      y: startY,
      width: L.cardW,
      height: L.cardH,
      shimmerPhase: 0,
      isDragging: false,
      routed: false,
    };

    // Enable smooth drag-to-monitor for mouse & touch
    container.setSize(L.cardW, L.cardH);
    container.setInteractive({ draggable: true, useHandCursor: true });

    container.on('dragstart', () => {
      if (this.screenMode !== 'playing' || card.routed) return;
      if (card !== this.getFrontmostCard()) return;
      card.isDragging = true;
      container.setDepth(32).setScale(1.04);
    });

    container.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      if (!card.isDragging || card.routed) return;
      container.setPosition(dragX, dragY);
    });

    container.on('dragend', () => {
      if (!card.isDragging || card.routed) return;
      card.isDragging = false;
      container.setDepth(22).setScale(1);

      // Check if dropped near any monitor or swiped vertically/rightward toward a channel
      const matched = this.findDropChannel(container.x, container.y);
      if (matched) {
        this.routeSpecificCard(card, matched);
      } else {
        // Snap back to conveyor
        this.tweens.add({
          targets: container,
          x: card.x,
          y: card.y,
          duration: 140,
          ease: 'Cubic.easeOut',
        });
      }
    });

    this.cards.push(card);
    this.drawCardChrome(card, card === this.getFrontmostCard());
    studioAudio.playBeltWhoosh();
  }

  private findDropChannel(px: number, py: number): ChannelId | null {
    const L = this.layout;
    // Must be dragged past the gate or significantly toward the monitors
    if (px < L.beltW * 0.55) return null;

    let best: ChannelId | null = null;
    let bestDist = Infinity;
    for (const ch of CHANNEL_ORDER) {
      const m = this.monitors[ch];
      if (!m) continue;
      const dist = Phaser.Math.Distance.Between(px, py, m.baseX, m.baseY);
      if (dist < bestDist) {
        bestDist = dist;
        best = ch;
      }
    }
    return bestDist < Math.max(190, L.w * 0.24) ? best : null;
  }

  private drawCardChrome(card: ActiveCard, isFront: boolean): void {
    const hw = card.width * 0.5;
    const hh = card.height * 0.5;
    const g = card.bgGfx;
    g.clear();

    // Soft drop shadow
    g.fillStyle(0x050910, 0.58);
    g.fillRoundedRect(-hw + 4, -hh + 6, card.width, card.height, 14);

    // Hybrid dual-color outer glow!
    if (card.data.isHybrid && card.data.purposes.length >= 2) {
      const c1 = CHANNELS[card.data.purposes[0]].colorHex;
      const c2 = CHANNELS[card.data.purposes[1]].colorHex;
      const pulse = 0.5 + 0.5 * Math.sin(card.shimmerPhase * 2.2);

      // Dual-tone outer aura (left half = c1, right half = c2)
      g.lineStyle(8, c1, 0.24 + 0.22 * pulse);
      g.strokeRoundedRect(-hw - 3, -hh - 3, card.width + 6, card.height + 6, 16);
      g.lineStyle(4, c2, 0.32 + 0.3 * (1 - pulse));
      g.strokeRoundedRect(-hw - 1, -hh - 1, card.width + 2, card.height + 2, 15);
    } else if (isFront) {
      g.lineStyle(6, 0x00d9ff, 0.26);
      g.strokeRoundedRect(-hw - 3, -hh - 3, card.width + 6, card.height + 6, 16);
    }

    // Card slate fill
    g.fillStyle(isFront ? 0x162235 : 0x111a28, 0.98);
    g.fillRoundedRect(-hw, -hh, card.width, card.height, 13);

    // Top format header strip
    g.fillStyle(card.data.isHybrid ? 0x261c3d : 0x0e1726, 0.95);
    g.fillRoundedRect(-hw + 2, -hh + 2, card.width - 4, 26, { tl: 11, tr: 11, bl: 0, br: 0 });

    // Crisp border
    if (card.data.isHybrid && card.data.purposes.length >= 2) {
      const c1 = CHANNELS[card.data.purposes[0]].colorHex;
      const c2 = CHANNELS[card.data.purposes[1]].colorHex;
      const blendColor = Math.sin(card.shimmerPhase * 2.2) > 0 ? c1 : c2;
      g.lineStyle(isFront ? 3 : 2, blendColor, 0.95);
    } else {
      g.lineStyle(isFront ? 3 : 1.5, isFront ? 0x00e5ff : 0x455a75, isFront ? 0.95 : 0.7);
    }
    g.strokeRoundedRect(-hw, -hh, card.width, card.height, 13);

    // Subtle animated shimmer sweep on Hybrid cards
    card.shimmerGfx.clear();
    if (card.data.isHybrid) {
      const sweep = ((card.shimmerPhase * 0.45) % 1.6) - 0.3;
      const sx = -hw + sweep * card.width;
      if (sx > -hw - 10 && sx < hw + 10) {
        const x1 = Phaser.Math.Clamp(sx, -hw + 4, hw - 4);
        const x2 = Phaser.Math.Clamp(sx + 26, -hw + 4, hw - 4);
        if (x2 > x1 + 2) {
          card.shimmerGfx.fillStyle(0xffffff, 0.14);
          card.shimmerGfx.fillRect(x1, -hh + 4, x2 - x1, card.height - 8);
        }
      }
    }

    card.activeBadge.setText(
      card.data.isHybrid ? '✨ HYBRID' : isFront ? '▶ ACTIVE' : 'INCOMING'
    );
    card.activeBadge.setColor(
      card.data.isHybrid ? '#ff9ee0' : isFront ? '#ffd056' : '#6c829e'
    );
  }

  private getFrontmostCard(): ActiveCard | null {
    let front: ActiveCard | null = null;
    for (const c of this.cards) {
      if (c.routed) continue;
      if (!front || c.x > front.x) {
        front = c;
      }
    }
    return front;
  }

  routeActiveScript(channel: ChannelId): void {
    if (this.screenMode !== 'playing') return;

    // Always snap dial immediately for crisp tactile response
    this.dialChannel = channel;
    this.dialTargetAngle = CHANNELS[channel].dialAngleDeg;
    studioAudio.playDialClick();

    // Update monitor highlight states
    for (const ch of CHANNEL_ORDER) {
      const m = this.monitors[ch];
      if (m) this.redrawMonitorScreen(m);
    }

    const front = this.getFrontmostCard();
    if (!front) return;
    this.routeSpecificCard(front, channel);
  }

  private routeSpecificCard(card: ActiveCard, channel: ChannelId): void {
    if (card.routed) return;
    card.routed = true;
    card.isDragging = false;
    card.container.disableInteractive();

    this.dialChannel = channel;
    this.dialTargetAngle = CHANNELS[channel].dialAngleDeg;
    this.cableFlashChannel = channel;
    this.cableFlashTimer = 0.55;

    const isCorrect = card.data.purposes.includes(channel);
    const inGateZone = card.x >= this.layout.gateZoneMinX && card.x <= this.layout.gateZoneMaxX;

    // Animate card zipping into the selected monitor
    const targetMon = this.monitors[channel];
    if (targetMon) {
      this.tweens.add({
        targets: card.container,
        x: targetMon.baseX,
        y: targetMon.baseY,
        scaleX: 0.25,
        scaleY: 0.25,
        alpha: 0,
        duration: 240,
        ease: 'Cubic.easeIn',
        onComplete: () => {
          card.container.destroy();
        },
      });
    } else {
      card.container.destroy();
    }

    // Remove from active array
    this.cards = this.cards.filter((c) => c !== card);

    if (isCorrect) {
      this.handleCorrectRoute(card.data, channel, inGateZone);
    } else {
      this.handleMisroute(card.data);
    }

    // Spawn next card quickly if belt is now empty
    if (this.screenMode === 'playing' && this.cards.length === 0) {
      this.spawnTimer = Math.min(this.spawnTimer, 0.45);
    }
  }

  private getStreakMultiplier(): number {
    return Math.min(3.0, 1.0 + Math.floor(this.stats.streak / 3) * 0.5);
  }

  private handleCorrectRoute(data: ScriptCardData, channel: ChannelId, inGateZone: boolean): void {
    this.stats.correctCount++;
    this.stats.streak++;
    this.stats.bestStreak = Math.max(this.stats.bestStreak, this.stats.streak);

    const mult = this.getStreakMultiplier();
    const basePts = data.isHybrid ? 150 : 100;
    const timingBonus = inGateZone ? 25 : 0;
    const earned = Math.round((basePts + timingBonus) * mult);
    this.stats.score += earned;

    if (this.stats.score > this.stats.highScore) {
      this.stats.highScore = this.stats.score;
      this.callbacks?.onHighScore(this.stats.highScore);
    }

    if (data.isHybrid) {
      this.stats.hybridsSpotted++;
      studioAudio.playHybrid();
      this.showFeedback(
        `✨ HYBRID SPOTTED! ${data.explanation}  +${earned}`,
        0xff9ee0
      );
    } else {
      studioAudio.playCorrect(this.stats.streak);
      const timingTag = timingBonus > 0 ? ' · GATE BONUS!' : '';
      this.showFeedback(
        `✓ ${data.explanation}  +${earned}${timingTag}`,
        CHANNELS[channel].colorHex
      );
    }

    // Light up channel monitor ON AIR + burst particles
    const mon = this.monitors[channel];
    if (mon) {
      mon.flashTimer = 0.85;
      this.redrawMonitorScreen(mon);
      this.tweens.add({
        targets: mon.container,
        scaleX: this.layout.monitorScale * 1.08,
        scaleY: this.layout.monitorScale * 1.08,
        duration: 110,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
      this.emitMonitorSparks(mon.baseX, mon.baseY, CHANNELS[channel].colorHex, data.isHybrid ? 22 : 14);
    }

    // Light dial pop
    this.tweens.add({
      targets: this.dialSprite,
      scaleX: this.layout.dialScale * 1.1,
      scaleY: this.layout.dialScale * 1.1,
      duration: 95,
      yoyo: true,
      ease: 'Quad.easeOut',
    });

    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(15);
    }

    // Advance shift progress
    if (!this.stats.endless) {
      this.stats.shiftProgress++;
      if (this.stats.shiftProgress >= this.stats.shiftGoal) {
        this.advanceShift();
      }
    }

    this.refreshHud();
    this.callbacks?.onStateChange(this.screenMode, { ...this.stats });
  }

  private handleMisroute(data: ScriptCardData): void {
    const rightNames = data.purposes.map((p) => CHANNELS[p].name).join(' or ');
    this.triggerStaticBurst(
      `SIGNAL GLITCH!`,
      `That script was ${rightNames} (${data.clueLabel})`
    );
  }

  private handleMissedCard(card: ActiveCard): void {
    card.routed = true;
    card.container.destroy();
    this.cards = this.cards.filter((c) => c !== card);
    const rightNames = card.data.purposes.map((p) => CHANNELS[p].name).join(' or ');
    this.triggerStaticBurst(
      `DEAD AIR!`,
      `Script missed the gate! It belonged on ${rightNames}.`
    );
  }

  private triggerStaticBurst(title: string, tip: string): void {
    this.stats.wrongCount++;
    this.stats.streak = 0;
    this.stats.lives = Math.max(0, this.stats.lives - 1);

    studioAudio.playStaticGlitch();
    this.cameras.main.shake(220, 0.009);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(45);
    }

    // Show TV static snow overlay temporarily (~1.35s)
    this.staticTimer = 1.35;
    this.staticFrameAccum = 0;
    this.staticBannerText.setText(`⚠ ${title}`);
    this.staticSubText.setText(tip);
    this.staticContainer.setAlpha(1).setVisible(true);
    this.drawStaticTearBars();

    this.showFeedback(`✗ ${tip}`, 0xff4d6d);
    this.refreshHud();

    if (this.stats.lives <= 0) {
      this.endBroadcast('gameover');
    } else {
      this.callbacks?.onStateChange(this.screenMode, { ...this.stats });
    }
  }

  private drawStaticTearBars(): void {
    const L = this.layout;
    this.staticTearGfx.clear();
    for (let i = 0; i < 6; i++) {
      const y = Math.random() * L.h;
      const barH = 4 + Math.random() * 18;
      const color = i % 2 === 0 ? 0xffffff : 0x00d9ff;
      this.staticTearGfx.fillStyle(color, 0.16 + Math.random() * 0.2);
      this.staticTearGfx.fillRect(0, y, L.w, barH);
    }
  }

  private advanceShift(): void {
    if (this.stats.shift >= SHIFTS.length) {
      studioAudio.playShiftComplete();
      this.endBroadcast('victory');
      return;
    }

    this.stats.shift++;
    this.stats.shiftProgress = 0;
    const nextCfg = this.getCurrentShiftConfig();
    this.stats.shiftGoal = nextCfg.scriptCount;
    // Restore 1 signal bar between shifts as a reward
    this.stats.lives = Math.min(this.stats.maxLives, this.stats.lives + 1);
    this.buildDeckForShift(this.stats.shift);

    studioAudio.playShiftComplete();
    const sub =
      this.stats.shift === 2
        ? '✨ HYBRIDS INCOMING! Look for dual-glow shimmering scripts!'
        : 'Prime Time pace! Spot clues fast and keep your streak alive!';
    this.showShiftBanner(nextCfg.title, sub);
  }

  private endBroadcast(mode: 'gameover' | 'victory'): void {
    this.screenMode = mode;
    this.clearAllCards();
    this.staticTimer = 0;
    this.staticContainer.setVisible(false);
    this.callbacks?.onStateChange(this.screenMode, { ...this.stats });
  }

  private showFeedback(message: string, accentColor: number): void {
    const L = this.layout;
    this.feedbackText.setFontSize(L.compact ? '13px' : '15px').setText(message);
    const padX = 18;
    const padY = 9;
    const w = Math.min(L.w - 32, this.feedbackText.width + padX * 2);
    const h = this.feedbackText.height + padY * 2;

    this.feedbackBg.clear();
    this.feedbackBg.fillStyle(0x0b1220, 0.94);
    this.feedbackBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    this.feedbackBg.lineStyle(2, accentColor, 0.85);
    this.feedbackBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);

    this.feedbackContainer.setPosition(L.w * 0.5, L.feedbackY).setAlpha(1);
    this.feedbackTimer = 2.6;
  }

  private showShiftBanner(title: string, sub: string): void {
    const L = this.layout;
    this.shiftBannerTitle.setFontSize(L.compact ? '20px' : '26px').setText(title);
    this.shiftBannerSub.setFontSize(L.compact ? '13px' : '15px').setText(sub);

    const w = Math.min(L.w - 40, Math.max(this.shiftBannerTitle.width, this.shiftBannerSub.width) + 48);
    const h = 84;
    this.shiftBannerBg.clear();
    this.shiftBannerBg.fillStyle(0x0c1424, 0.94);
    this.shiftBannerBg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    this.shiftBannerBg.lineStyle(2.5, 0x00d9ff, 0.85);
    this.shiftBannerBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);

    this.shiftBannerContainer.setPosition(L.w * 0.5, L.hudH + (L.compact ? 44 : 54)).setAlpha(1);
    this.shiftBannerTimer = 2.6;
  }

  private emitMonitorSparks(x: number, y: number, color: number, count: number): void {
    const emitter = this.add.particles(x, y, 'spark_dot', {
      speed: { min: 65, max: 210 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.1, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: { min: 260, max: 520 },
      tint: color,
      blendMode: 'ADD',
      emitting: false,
    });
    emitter.setDepth(38);
    emitter.explode(count);
    this.time.delayedCall(600, () => emitter.destroy());
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads.find((p) => p && p.connected);
    if (!pad) return;

    const pressed = (idx: number): boolean => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number): boolean => pressed(idx) && !this.prevGamepadButtons[idx];

    if (justPressed(3) || justPressed(12) || justPressed(14)) {
      this.routeActiveScript('P');
    } else if (justPressed(2) || justPressed(13)) {
      this.routeActiveScript('I');
    } else if (justPressed(1) || justPressed(0) || justPressed(15)) {
      this.routeActiveScript('E');
    }

    this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b?.pressed));
  }

  private clearAllCards(): void {
    for (const c of this.cards) {
      c.container.destroy();
    }
    this.cards = [];
  }
}
