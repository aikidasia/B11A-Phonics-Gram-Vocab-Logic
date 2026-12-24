import Phaser from 'phaser';
import { SpaceportAudio } from '../audio/sfx';
import {
  AFFIX_GLOSSARY,
  MISSIONS,
  ORBIT_MILESTONES,
  evaluateAssembly,
  getMilestoneForLaunches,
} from '../data/missions';
import { bindProgressAutoSave, DEFAULT_PROGRESS, saveProgress } from '../systems/storage';
import type { BootPayload } from './BootScene';
import type {
  AssemblyEvaluation,
  GameScreen,
  GameStateSnapshot,
  MissionBrief,
  SavedProgress,
  StageType,
} from '../types';

interface HangarCard {
  type: StageType;
  value: string;
  slotIndex: number;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  icon: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  subLabel: Phaser.GameObjects.Text;
  homeX: number;
  homeY: number;
  cardW: number;
  cardH: number;
  mounted: boolean;
  highlighted: boolean;
}

interface LayoutMetrics {
  w: number;
  h: number;
  compact: boolean;
  hudH: number;
  padX: number;
  groundY: number;
  stageScale: number;
  stageStepY: number;
  rootY: number;
  prefixY: number;
  suffixY: number;
  panelX: number;
  panelW: number;
  panelTop: number;
  briefH: number;
  meterY: number;
  meterH: number;
  trayY: number;
  trayH: number;
  actionY: number;
  actionH: number;
}

export class SpaceportScene extends Phaser.Scene {
  private audio!: SpaceportAudio;
  private progress: SavedProgress = { ...DEFAULT_PROGRESS };
  private unsubscribeAutoSave: (() => void) | null = null;

  // Game state
  private screen: GameScreen = 'title';
  private score = 0;
  private lives = 3;
  private streak = 0;
  private fuelCells = 0;
  private launchesCompleted = 0;
  private missionIndex = 0;
  private mountedPrefix: string | null = null;
  private mountedSuffix: string | null = null;
  private isLaunching = false;
  private isMisfiring = false;
  private isPaused = false;
  private hintUsedThisMission = false;

  // Wind gauge state
  private windPhase = 0;
  private windLevel = 0.2;
  private windGustCooldown = 14;
  private windStabilizedSec = 0;

  // Gamepad polling state
  private lastGamepadButtons: boolean[] = [];

  // Background & world objects
  private bgImage!: Phaser.GameObjects.Image;
  private skyOverlay!: Phaser.GameObjects.Rectangle;
  private starSprites: { obj: Phaser.GameObjects.Arc; baseAlpha: number; speed: number }[] = [];
  private windStreakTimer = 0;
  private gantry!: Phaser.GameObjects.Image;
  private gantryBeacon!: Phaser.GameObjects.Arc;
  private padGlow!: Phaser.GameObjects.Ellipse;

  // Rocket assembly container & slots
  private rocketContainer!: Phaser.GameObjects.Container;
  private prefixSlotZone!: Phaser.GameObjects.Graphics;
  private prefixSlotLabel!: Phaser.GameObjects.Text;
  private suffixSlotZone!: Phaser.GameObjects.Graphics;
  private suffixSlotLabel!: Phaser.GameObjects.Text;
  private rootSprite!: Phaser.GameObjects.Image;
  private rootLabelBg!: Phaser.GameObjects.Graphics;
  private rootLabelText!: Phaser.GameObjects.Text;
  private prefixMountedContainer!: Phaser.GameObjects.Container;
  private prefixMountedSprite!: Phaser.GameObjects.Image;
  private prefixMountedLabel!: Phaser.GameObjects.Text;
  private suffixMountedContainer!: Phaser.GameObjects.Container;
  private suffixMountedSprite!: Phaser.GameObjects.Image;
  private suffixMountedLabel!: Phaser.GameObjects.Text;
  private baseNozzleGraphic!: Phaser.GameObjects.Graphics;
  private launchFlameEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private launchSmokeEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  // Wind gauge HUD
  private windContainer!: Phaser.GameObjects.Container;
  private windPanelBg!: Phaser.GameObjects.Graphics;
  private windTitleText!: Phaser.GameObjects.Text;
  private windValueText!: Phaser.GameObjects.Text;
  private windBarFill!: Phaser.GameObjects.Rectangle;
  private windBarBg!: Phaser.GameObjects.Rectangle;

  // Top HUD bar
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBg!: Phaser.GameObjects.Graphics;
  private scoreText!: Phaser.GameObjects.Text;
  private streakText!: Phaser.GameObjects.Text;
  private milestoneText!: Phaser.GameObjects.Text;
  private milestoneSubText!: Phaser.GameObjects.Text;
  private milestoneBarBg!: Phaser.GameObjects.Rectangle;
  private milestoneBarFill!: Phaser.GameObjects.Rectangle;
  private fuelIcons: Phaser.GameObjects.Image[] = [];
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnText!: Phaser.GameObjects.Text;

  // Right-side Mission Control & Hangar
  private uiContainer!: Phaser.GameObjects.Container;
  private briefBg!: Phaser.GameObjects.Graphics;
  private briefHeaderText!: Phaser.GameObjects.Text;
  private briefBodyText!: Phaser.GameObjects.Text;
  private briefRootText!: Phaser.GameObjects.Text;

  private meterBg!: Phaser.GameObjects.Graphics;
  private meterFormulaText!: Phaser.GameObjects.Text;
  private meterWordText!: Phaser.GameObjects.Text;
  private meterMeaningText!: Phaser.GameObjects.Text;
  private meterStatusBadge!: Phaser.GameObjects.Text;
  private feedbackText!: Phaser.GameObjects.Text;

  private trayBg!: Phaser.GameObjects.Graphics;
  private prefixRowTitle!: Phaser.GameObjects.Text;
  private suffixRowTitle!: Phaser.GameObjects.Text;
  private prefixClearBtn!: Phaser.GameObjects.Container;
  private suffixClearBtn!: Phaser.GameObjects.Container;
  private hangarCards: HangarCard[] = [];

  private igniteBtn!: Phaser.GameObjects.Container;
  private igniteBtnBg!: Phaser.GameObjects.Graphics;
  private igniteBtnLabel!: Phaser.GameObjects.Text;
  private boostBtn!: Phaser.GameObjects.Container;
  private boostBtnBg!: Phaser.GameObjects.Graphics;
  private boostBtnLabel!: Phaser.GameObjects.Text;

  // Banners & overlays
  private bannerContainer!: Phaser.GameObjects.Container;
  private bannerBg!: Phaser.GameObjects.Graphics;
  private bannerText!: Phaser.GameObjects.Text;

  private titleOverlay!: Phaser.GameObjects.Container;
  private gameoverOverlay!: Phaser.GameObjects.Container;
  private gameoverStatsText!: Phaser.GameObjects.Text;

  private layout!: LayoutMetrics;
  private isCoarsePointer = false;

  constructor() {
    super({ key: 'SpaceportScene' });
  }

  public init(data?: BootPayload): void {
    if (data?.audio) {
      this.audio = data.audio;
    } else if (!this.audio) {
      this.audio = new SpaceportAudio();
    }
    if (data?.progress) {
      this.progress = { ...DEFAULT_PROGRESS, ...data.progress };
    }

    // Reset all per-run flags cleanly on scene start/restart
    this.screen = 'title';
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.fuelCells = 0;
    this.launchesCompleted = 0;
    this.missionIndex = 0;
    this.mountedPrefix = null;
    this.mountedSuffix = null;
    this.isLaunching = false;
    this.isMisfiring = false;
    this.isPaused = false;
    this.hintUsedThisMission = false;
    this.windPhase = 0;
    this.windLevel = 0.22;
    this.windGustCooldown = 14;
    this.windStabilizedSec = 0;
    this.hangarCards = [];
    this.starSprites = [];
    this.fuelIcons = [];
    this.isCoarsePointer =
      typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
  }

  public create(): void {
    this.layout = this.computeLayout(this.scale.width, this.scale.height);

    this.createBackground();
    this.createLaunchpadAndRocket();
    this.createWindGauge();
    this.createTopHud();
    this.createControlPanels();
    this.createMilestoneBanner();
    this.createTitleOverlay();
    this.createGameOverOverlay();

    this.applyLayout();
    this.loadMission(0);
    this.setGameplayVisible(false);

    // Bind keyboard shortcuts
    this.bindKeyboard();

    // Bind responsive resize
    const onResize = (gameSize: Phaser.Structs.Size) => {
      if (!this.scene || !this.scene.isActive()) return;
      this.layout = this.computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
    };
    this.scale.on('resize', onResize);

    // Auto-save persistent progress
    this.unsubscribeAutoSave = bindProgressAutoSave(() => this.buildProgressSnapshot());

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
        this.unsubscribeAutoSave = null;
      }
    });

    // Expose deterministic handle for automated verification & playtesting
    this.registerWindowGameHandle();
  }

  public update(_time: number, deltaMs: number): void {
    if (this.isPaused) return;
    const dt = Math.min(deltaMs / 1000, 0.1);
    this.stepSimulation(dt);
    this.pollHardwareGamepad();
  }

  private stepSimulation(dt: number): void {
    // Twinkle stars
    for (let i = 0; i < this.starSprites.length; i++) {
      const s = this.starSprites[i];
      s.obj.alpha = s.baseAlpha + Math.sin(this.time.now * 0.002 * s.speed + i) * 0.25;
    }

    // Pulse gantry beacon
    if (this.gantryBeacon) {
      this.gantryBeacon.alpha = 0.45 + 0.55 * Math.abs(Math.sin(this.time.now * 0.004));
    }

    // Gentle rocket hover/idle vibration when ready
    if (this.screen === 'playing' && !this.isLaunching && !this.isMisfiring) {
      this.updateWind(dt);
    }

    // Subtle wind streak particles
    this.windStreakTimer -= dt;
    const streakInterval = this.windLevel > 0.65 ? 0.18 : 0.75;
    if (this.windStreakTimer <= 0 && this.screen === 'playing') {
      this.windStreakTimer = streakInterval;
      this.spawnWindStreak();
    }
  }

  private updateWind(dt: number): void {
    if (this.windStabilizedSec > 0) {
      this.windStabilizedSec = Math.max(0, this.windStabilizedSec - dt);
      this.windLevel = Phaser.Math.Linear(this.windLevel, 0.12, dt * 3);
      this.updateWindGaugeVisuals();
      return;
    }

    this.windPhase += dt * 0.9;
    this.windGustCooldown -= dt;

    // Smoothly rise toward a gust peak as cooldown approaches 0
    if (this.windGustCooldown <= 3.5 && this.windGustCooldown > 0) {
      const ramp = 1 - this.windGustCooldown / 3.5;
      this.windLevel = Phaser.Math.Clamp(0.45 + ramp * 0.52 + Math.sin(this.windPhase * 5) * 0.04, 0, 1);
    } else if (this.windGustCooldown <= 0) {
      this.windLevel = 1;
      this.triggerWindGust();
      // Next gust in 14–18 seconds (slightly brisker on higher milestones)
      const milestone = getMilestoneForLaunches(this.launchesCompleted);
      this.windGustCooldown = Math.max(11, 17 - milestone.id * 1.5);
    } else {
      const target = 0.22 + 0.16 * Math.sin(this.windPhase) + 0.08 * Math.cos(this.windPhase * 2.3);
      this.windLevel = Phaser.Math.Linear(this.windLevel, Phaser.Math.Clamp(target, 0.08, 0.55), dt * 2.5);
    }

    this.updateWindGaugeVisuals();
  }

  public triggerWindGust(): void {
    if (this.screen !== 'playing' || this.isLaunching || this.windStabilizedSec > 0) return;

    this.audio.playWindGust();
    this.cameras.main.shake(220, 0.004);

    // Spawn gust streaks
    for (let i = 0; i < 6; i++) {
      this.spawnWindStreak(true);
    }

    // Shuffle unbolted parts in each rack
    (['prefix', 'suffix'] as StageType[]).forEach((type) => {
      const unmounted = this.hangarCards.filter((c) => c.type === type && !c.mounted);
      if (unmounted.length < 2) return;

      const slots = unmounted.map((c) => c.slotIndex);
      // Fisher-Yates shuffle ensuring at least one change
      for (let i = slots.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [slots[i], slots[j]] = [slots[j], slots[i]];
      }

      unmounted.forEach((card, idx) => {
        card.slotIndex = slots[idx];
        const pos = this.getCardHomePosition(card.type, card.slotIndex);
        card.homeX = pos.x;
        card.homeY = pos.y;
        this.tweens.killTweensOf(card.container);
        this.tweens.add({
          targets: card.container,
          x: card.homeX,
          y: card.homeY,
          angle: { from: Phaser.Math.Between(-10, 10), to: 0 },
          duration: 380,
          ease: 'Back.easeOut',
        });
      });
    });

    this.showFeedback('WIND GUST! Unbolted hangar parts scrambled!', '#38e8d8');
  }

  private spawnWindStreak(intense = false): void {
    const y = Phaser.Math.Between(Math.floor(this.layout.hudH + 20), Math.floor(this.layout.groundY - 40));
    const streak = this.add.image(-60, y, 'p_wind').setDepth(4);
    streak.setScale(intense ? Phaser.Math.FloatBetween(1.6, 2.8) : Phaser.Math.FloatBetween(0.8, 1.4), 0.7);
    streak.setAlpha(intense ? 0.55 : 0.22);
    this.tweens.add({
      targets: streak,
      x: this.layout.w + 100,
      duration: intense ? Phaser.Math.Between(360, 580) : Phaser.Math.Between(900, 1400),
      onComplete: () => streak.destroy(),
    });
  }

  private computeLayout(w: number, h: number): LayoutMetrics {
    const compact = h < 480 || w < 760;
    const hudH = compact ? 50 : 62;
    const padX = Math.round(w * (compact ? 0.26 : 0.27));
    const groundY = Math.round(h * 0.87);

    // Rocket stage sizing: 3 stacked stages must fit comfortably between hudH + 24 and groundY - 12
    const availRocketH = Math.max(170, groundY - hudH - 36);
    const stageStepY = Math.min(compact ? 82 : 128, Math.floor(availRocketH / 3.15));
    const stageScale = stageStepY / 215;

    const suffixY = groundY - Math.round(stageStepY * 0.56);
    const rootY = suffixY - stageStepY;
    const prefixY = rootY - stageStepY;

    const panelX = Math.round(w * (compact ? 0.45 : 0.47));
    const rightMargin = compact ? 12 : 20;
    const panelW = Math.max(280, w - panelX - rightMargin);
    const panelTop = hudH + (compact ? 8 : 14);
    const usableH = h - panelTop - (compact ? 10 : 16);

    const briefH = Math.round(usableH * (compact ? 0.2 : 0.2));
    const gap = compact ? 5 : 10;
    const meterY = panelTop + briefH + gap;
    const meterH = Math.round(usableH * (compact ? 0.24 : 0.23));
    const trayY = meterY + meterH + gap;
    const actionH = compact ? 42 : 56;
    const actionY = panelTop + usableH - actionH;
    const trayH = Math.max(92, actionY - trayY - gap);

    return {
      w,
      h,
      compact,
      hudH,
      padX,
      groundY,
      stageScale,
      stageStepY,
      rootY,
      prefixY,
      suffixY,
      panelX,
      panelW,
      panelTop,
      briefH,
      meterY,
      meterH,
      trayY,
      trayH,
      actionY,
      actionH,
    };
  }

  private createBackground(): void {
    this.bgImage = this.add.image(0, 0, 'spaceport_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.skyOverlay = this.add.rectangle(0, 0, 100, 100, 0x0b1024, 0).setOrigin(0, 0).setDepth(1);

    // Subtle twinkling star accents in upper sky
    for (let i = 0; i < 36; i++) {
      const star = this.add
        .circle(
          Phaser.Math.Between(10, 1400),
          Phaser.Math.Between(40, 320),
          Phaser.Math.FloatBetween(1, 2.2),
          i % 4 === 0 ? 0xfef08a : 0xe0f2fe,
          0.7,
        )
        .setDepth(2);
      this.starSprites.push({
        obj: star,
        baseAlpha: Phaser.Math.FloatBetween(0.35, 0.7),
        speed: Phaser.Math.FloatBetween(0.7, 2.0),
      });
    }
  }

  private createLaunchpadAndRocket(): void {
    // Launchpad blast glow
    this.padGlow = this.add.ellipse(0, 0, 160, 26, 0xfb923c, 0.22).setDepth(3);

    // Gantry tower
    this.gantry = this.add.image(0, 0, 'gantry_tower').setOrigin(0.5, 1).setDepth(5);
    this.gantryBeacon = this.add.circle(0, 0, 5, 0xff4d4d, 0.9).setDepth(6);

    // Launch particles (created behind rocket)
    this.launchSmokeEmitter = this.add.particles(0, 0, 'p_smoke', {
      speed: { min: 40, max: 160 },
      angle: { min: 65, max: 115 },
      scale: { start: 0.7, end: 2.3 },
      alpha: { start: 0.7, end: 0 },
      lifespan: 700,
      tint: [0xe2e8f0, 0x94a3b8, 0xfef3c7],
      emitting: false,
    }).setDepth(7);

    this.launchFlameEmitter = this.add.particles(0, 0, 'p_spark', {
      speed: { min: 140, max: 320 },
      angle: { min: 78, max: 102 },
      scale: { start: 1.5, end: 0.2 },
      alpha: { start: 1, end: 0 },
      lifespan: 380,
      tint: [0xfef08a, 0xf97316, 0xef4444],
      blendMode: 'ADD',
      emitting: false,
    }).setDepth(8);

    // Docking slot guides (stay on the pad when rocket launches)
    this.prefixSlotZone = this.add.graphics().setDepth(6);
    this.prefixSlotLabel = this.add
      .text(0, 0, 'PREFIX SLOT\n(optional)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#67e8f9',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(7);

    this.suffixSlotZone = this.add.graphics().setDepth(6);
    this.suffixSlotLabel = this.add
      .text(0, 0, 'SUFFIX SLOT\n(optional)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#fdba74',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(7);

    // Rocket assembly container (moves together on launch / rattle)
    this.rocketContainer = this.add.container(0, 0).setDepth(10);

    // Base minimal nozzle when no suffix booster is mounted
    this.baseNozzleGraphic = this.add.graphics();
    this.rocketContainer.add(this.baseNozzleGraphic);

    // Suffix mounted stage
    this.suffixMountedContainer = this.add.container(0, 0).setVisible(false);
    this.suffixMountedSprite = this.add.image(0, 0, 'suffix_booster').setOrigin(0.5, 0.5);
    this.suffixMountedLabel = this.add
      .text(0, -14, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '34px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#1e1b4b',
        strokeThickness: 7,
      })
      .setOrigin(0.5);
    this.suffixMountedContainer.add([this.suffixMountedSprite, this.suffixMountedLabel]);
    this.suffixMountedSprite.setInteractive({ useHandCursor: true });
    this.suffixMountedSprite.on('pointerdown', () => {
      if (this.screen === 'playing' && !this.isLaunching && this.mountedSuffix) {
        this.unmountAffix('suffix');
      }
    });

    // Root core fuselage (always mounted)
    this.rootSprite = this.add.image(0, 0, 'root_core').setOrigin(0.5, 0.5);
    this.rootLabelBg = this.add.graphics();
    this.rootLabelText = this.add
      .text(0, 0, 'ROOT', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#0f172a',
      })
      .setOrigin(0.5);

    // Prefix mounted stage
    this.prefixMountedContainer = this.add.container(0, 0).setVisible(false);
    this.prefixMountedSprite = this.add.image(0, 0, 'prefix_nosecone').setOrigin(0.5, 0.5);
    this.prefixMountedLabel = this.add
      .text(0, 32, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '34px',
        fontStyle: 'bold',
        color: '#ffffff',
        stroke: '#0f172a',
        strokeThickness: 7,
      })
      .setOrigin(0.5);
    this.prefixMountedContainer.add([this.prefixMountedSprite, this.prefixMountedLabel]);
    this.prefixMountedSprite.setInteractive({ useHandCursor: true });
    this.prefixMountedSprite.on('pointerdown', () => {
      if (this.screen === 'playing' && !this.isLaunching && this.mountedPrefix) {
        this.unmountAffix('prefix');
      }
    });

    this.rocketContainer.add([
      this.suffixMountedContainer,
      this.rootSprite,
      this.rootLabelBg,
      this.rootLabelText,
      this.prefixMountedContainer,
    ]);
  }

  private createWindGauge(): void {
    this.windContainer = this.add.container(0, 0).setDepth(20);
    this.windPanelBg = this.add.graphics();
    this.windTitleText = this.add
      .text(10, 7, 'WIND GAUGE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#94a3b8',
      })
      .setOrigin(0, 0);
    this.windValueText = this.add
      .text(146, 7, '12 KT', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#38e8d8',
      })
      .setOrigin(1, 0);
    this.windBarBg = this.add.rectangle(10, 29, 136, 10, 0x0f172a).setOrigin(0, 0.5).setStrokeStyle(1, 0x334155);
    this.windBarFill = this.add.rectangle(11, 29, 24, 8, 0x38e8d8).setOrigin(0, 0.5);

    this.windContainer.add([
      this.windPanelBg,
      this.windTitleText,
      this.windValueText,
      this.windBarBg,
      this.windBarFill,
    ]);
  }

  private createTopHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(30);
    this.hudBg = this.add.graphics();

    this.scoreText = this.add
      .text(16, 10, 'SCORE 0', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0, 0);

    this.streakText = this.add
      .text(16, 34, 'STREAK 0 • x1.0', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#fbbf24',
      })
      .setOrigin(0, 0);

    this.milestoneText = this.add
      .text(0, 8, 'LOW ORBIT', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#38e8d8',
      })
      .setOrigin(0.5, 0);

    this.milestoneSubText = this.add
      .text(0, 29, '0 / 6 LAUNCHES', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#cbd5e1',
      })
      .setOrigin(0.5, 0);

    this.milestoneBarBg = this.add.rectangle(0, 48, 160, 6, 0x1e293b).setOrigin(0.5, 0.5);
    this.milestoneBarFill = this.add.rectangle(0, 48, 4, 6, 0x38e8d8).setOrigin(0, 0.5);

    this.hudContainer.add([
      this.hudBg,
      this.scoreText,
      this.streakText,
      this.milestoneText,
      this.milestoneSubText,
      this.milestoneBarBg,
      this.milestoneBarFill,
    ]);

    for (let i = 0; i < 3; i++) {
      const icon = this.add.image(0, 0, 'fuel_cell').setOrigin(0.5, 0.5);
      this.fuelIcons.push(icon);
      this.hudContainer.add(icon);
    }

    // Mute button
    this.muteBtn = this.add.container(0, 0);
    const muteBg = this.add.rectangle(0, 0, 68, 34, 0x1e293b, 0.92).setStrokeStyle(1.5, 0x475569);
    this.muteBtnText = this.add
      .text(0, 0, 'SFX ON', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#e2e8f0',
      })
      .setOrigin(0.5);
    this.muteBtn.add([muteBg, this.muteBtnText]);
    muteBg.setInteractive({ useHandCursor: true });
    muteBg.on('pointerdown', () => {
      const muted = this.audio.toggleMute();
      this.muteBtnText.setText(muted ? 'MUTED' : 'SFX ON');
      this.muteBtnText.setColor(muted ? '#f87171' : '#e2e8f0');
    });
    this.hudContainer.add(this.muteBtn);
  }

  private createControlPanels(): void {
    this.uiContainer = this.add.container(0, 0).setDepth(20);

    // 1. Mission Brief Card
    this.briefBg = this.add.graphics();
    this.briefHeaderText = this.add
      .text(0, 0, 'MISSION BRIEF #01 • G2', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#38e8d8',
      })
      .setOrigin(0, 0);

    this.briefBodyText = this.add
      .text(0, 0, '"not happy"', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#fef08a',
      })
      .setOrigin(0, 0);

    this.briefRootText = this.add
      .text(0, 0, 'ROOT CORE: happy (feeling joy)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#cbd5e1',
      })
      .setOrigin(0, 0);

    // 2. Live Meaning Meter Card
    this.meterBg = this.add.graphics();
    this.meterFormulaText = this.add
      .text(0, 0, 'LIVE MEANING METER • [happy]', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#94a3b8',
      })
      .setOrigin(0, 0);

    this.meterStatusBadge = this.add
      .text(0, 0, 'STANDBY', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#94a3b8',
      })
      .setOrigin(1, 0);

    this.meterWordText = this.add
      .text(0, 0, 'HAPPY', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '22px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0, 0);

    this.meterMeaningText = this.add
      .text(0, 0, 'feeling joy', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#e2e8f0',
      })
      .setOrigin(0, 0);

    this.feedbackText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#fbbf24',
      })
      .setOrigin(0, 0);

    // 3. Hangar Parts Tray
    this.trayBg = this.add.graphics();
    this.prefixRowTitle = this.add
      .text(0, 0, 'PREFIX NOSECONES (TOP STAGE)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#5eead4',
      })
      .setOrigin(0, 0);

    this.suffixRowTitle = this.add
      .text(0, 0, 'SUFFIX BOOSTERS (BOTTOM STAGE)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#fdba74',
      })
      .setOrigin(0, 0);

    this.prefixClearBtn = this.createMiniClearButton('NO PREFIX', 0x0f766e, () => {
      if (this.screen === 'playing' && !this.isLaunching) this.unmountAffix('prefix');
    });
    this.suffixClearBtn = this.createMiniClearButton('NO SUFFIX', 0xc2410c, () => {
      if (this.screen === 'playing' && !this.isLaunching) this.unmountAffix('suffix');
    });

    // 4. Primary Action Bar (IGNITE / LAUNCH + FUEL BOOST)
    this.igniteBtn = this.add.container(0, 0);
    this.igniteBtnBg = this.add.graphics();
    this.igniteBtnLabel = this.add
      .text(0, 0, 'IGNITE & LAUNCH', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#0f172a',
      })
      .setOrigin(0.5);
    this.igniteBtn.add([this.igniteBtnBg, this.igniteBtnLabel]);

    this.boostBtn = this.add.container(0, 0);
    this.boostBtnBg = this.add.graphics();
    this.boostBtnLabel = this.add
      .text(0, 0, 'FUEL BOOST (0)', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#e2e8f0',
      })
      .setOrigin(0.5);
    this.boostBtn.add([this.boostBtnBg, this.boostBtnLabel]);

    this.uiContainer.add([
      this.briefBg,
      this.briefHeaderText,
      this.briefBodyText,
      this.briefRootText,
      this.meterBg,
      this.meterFormulaText,
      this.meterStatusBadge,
      this.meterWordText,
      this.meterMeaningText,
      this.feedbackText,
      this.trayBg,
      this.prefixRowTitle,
      this.suffixRowTitle,
      this.prefixClearBtn,
      this.suffixClearBtn,
      this.igniteBtn,
      this.boostBtn,
    ]);
  }

  private createMiniClearButton(
    text: string,
    tint: number,
    onClick: () => void,
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const bg = this.add.rectangle(0, 0, 82, 22, tint, 0.35).setStrokeStyle(1, tint);
    const label = this.add
      .text(0, 0, text, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#f8fafc',
      })
      .setOrigin(0.5);
    bg.setInteractive({ useHandCursor: true });
    bg.on('pointerdown', onClick);
    c.add([bg, label]);
    return c;
  }

  private createMilestoneBanner(): void {
    this.bannerContainer = this.add.container(0, 0).setDepth(50).setVisible(false);
    this.bannerBg = this.add.graphics();
    this.bannerText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#fef08a',
        align: 'center',
      })
      .setOrigin(0.5);
    this.bannerContainer.add([this.bannerBg, this.bannerText]);
  }

  private createTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0).setDepth(60);

    const backdrop = this.add.rectangle(0, 0, 2000, 1200, 0x070b1a, 0.56).setOrigin(0.5);
    const card = this.add.graphics();
    card.fillStyle(0x0f172a, 0.92);
    card.fillRoundedRect(-270, -165, 540, 330, 18);
    card.lineStyle(3, 0x38e8d8, 0.95);
    card.strokeRoundedRect(-270, -165, 540, 330, 18);

    const badge = this.add
      .text(0, -134, 'LINGUISTIC AEROSPACE DIVISION • G2–G5', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#38e8d8',
      })
      .setOrigin(0.5);

    const title = this.add
      .text(0, -86, 'ORBITAL WORD FORGE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '42px',
        fontStyle: 'bold',
        color: '#fef08a',
        stroke: '#0f172a',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const subtitle = this.add
      .text(
        0,
        -22,
        'Bolt prefix nosecones and suffix boosters onto\neach root core to match the mission brief.',
        {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '17px',
          color: '#e2e8f0',
          align: 'center',
          lineSpacing: 4,
        },
      )
      .setOrigin(0.5);

    const legend = this.add
      .text(
        0,
        36,
        this.isCoarsePointer
          ? 'TAP OR DRAG MODULES TO BOLT • TAP IGNITE TO LAUNCH'
          : 'CLICK OR DRAG MODULES TO BOLT • ENTER / CLICK IGNITE',
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#94a3b8',
          align: 'center',
        },
      )
      .setOrigin(0.5);

    // Primary Start CTA button
    const btnBg = this.add.rectangle(0, 102, 260, 56, 0xf59e0b, 1).setStrokeStyle(3, 0xfef08a);
    const btnText = this.add
      .text(0, 102, 'START MISSION', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#0f172a',
      })
      .setOrigin(0.5);

    btnBg.setInteractive({ useHandCursor: true });
    btnBg.on('pointerover', () => btnBg.setFillStyle(0xfbbf24));
    btnBg.on('pointerout', () => btnBg.setFillStyle(0xf59e0b));
    btnBg.on('pointerdown', () => this.startGame());

    this.titleOverlay.add([backdrop, card, badge, title, subtitle, legend, btnBg, btnText]);
  }

  private createGameOverOverlay(): void {
    this.gameoverOverlay = this.add.container(0, 0).setDepth(65).setVisible(false);

    const backdrop = this.add.rectangle(0, 0, 2000, 1200, 0x070b1a, 0.72).setOrigin(0.5);
    const card = this.add.graphics();
    card.fillStyle(0x0f172a, 0.96);
    card.fillRoundedRect(-250, -155, 500, 310, 18);
    card.lineStyle(3, 0xfbbf24, 1);
    card.strokeRoundedRect(-250, -155, 500, 310, 18);

    const heading = this.add
      .text(0, -112, 'DEEP SPACE ACHIEVED!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '34px',
        fontStyle: 'bold',
        color: '#fef08a',
      })
      .setOrigin(0.5);

    this.gameoverStatsText = this.add
      .text(0, -16, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '18px',
        color: '#e2e8f0',
        align: 'center',
        lineSpacing: 10,
      })
      .setOrigin(0.5);

    const retryBg = this.add.rectangle(0, 96, 240, 52, 0x38e8d8, 1).setStrokeStyle(3, 0xccfbf1);
    const retryText = this.add
      .text(0, 96, 'LAUNCH NEW TOUR', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#0f172a',
      })
      .setOrigin(0.5);

    retryBg.setInteractive({ useHandCursor: true });
    retryBg.on('pointerdown', () => this.restartRun());

    this.gameoverOverlay.add([backdrop, card, heading, this.gameoverStatsText, retryBg, retryText]);
  }

  public startGame(): void {
    if (this.screen === 'playing') return;
    this.audio.unlockAndStartBgm();
    this.audio.playBoltSnap();
    this.screen = 'playing';
    this.titleOverlay.setVisible(false);
    this.gameoverOverlay.setVisible(false);
    this.setGameplayVisible(true);
    this.updateHudText();
    this.updateMeaningMeter();
  }

  private restartRun(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playBoltSnap();
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.fuelCells = 0;
    this.launchesCompleted = 0;
    this.missionIndex = 0;
    this.windStabilizedSec = 0;
    this.windGustCooldown = 14;
    this.screen = 'playing';
    this.gameoverOverlay.setVisible(false);
    this.setGameplayVisible(true);
    this.loadMission(0);
    this.updateHudText();
  }

  private setGameplayVisible(visible: boolean): void {
    this.hudContainer.setVisible(visible);
    this.uiContainer.setVisible(visible);
    this.windContainer.setVisible(visible);
    this.prefixSlotZone.setVisible(visible);
    this.prefixSlotLabel.setVisible(visible);
    this.suffixSlotZone.setVisible(visible);
    this.suffixSlotLabel.setVisible(visible);
    for (const c of this.hangarCards) {
      c.container.setVisible(visible && !c.mounted);
    }
  }

  private currentMission(): MissionBrief {
    return MISSIONS[this.missionIndex % MISSIONS.length];
  }

  private loadMission(index: number): void {
    this.missionIndex = index;
    this.mountedPrefix = null;
    this.mountedSuffix = null;
    this.isLaunching = false;
    this.isMisfiring = false;
    this.hintUsedThisMission = false;

    const mission = this.currentMission();
    const milestone = getMilestoneForLaunches(this.launchesCompleted);

    // Subtle sky tint progression with orbit milestone
    this.bgImage.setTint(milestone.skyTint);

    // Reset rocket position
    this.tweens.killTweensOf(this.rocketContainer);
    this.rocketContainer.setPosition(this.layout.padX, 0);
    this.rocketContainer.setAngle(0);
    this.rocketContainer.setAlpha(1);

    // Update root core label
    this.rootLabelText.setText(mission.root.toUpperCase());
    this.fitTextToWidth(this.rootLabelText, 112 * this.layout.stageScale, this.layout.compact ? 16 : 21);

    // Update mounted stage visibility
    this.prefixMountedContainer.setVisible(false);
    this.suffixMountedContainer.setVisible(false);
    this.baseNozzleGraphic.setVisible(true);
    this.prefixSlotZone.setVisible(this.screen === 'playing');
    this.suffixSlotZone.setVisible(this.screen === 'playing');
    this.prefixSlotLabel.setVisible(this.screen === 'playing');
    this.suffixSlotLabel.setVisible(this.screen === 'playing');

    // Update mission brief panel
    this.briefHeaderText.setText(
      `MISSION #${String(this.launchesCompleted + 1).padStart(2, '0')} • ${mission.gradeLabel} • ${milestone.name}`,
    );
    this.briefBodyText.setText(`"${mission.brief}"`);
    this.briefRootText.setText(`ROOT CORE: "${mission.root}" (${mission.rootMeaning})`);
    this.feedbackText.setText('');

    // Rebuild hangar cards for this mission
    this.rebuildHangarCards(mission);
    this.updateMeaningMeter();
    this.updateHudText();
  }

  private rebuildHangarCards(mission: MissionBrief): void {
    for (const c of this.hangarCards) {
      c.container.destroy();
    }
    this.hangarCards = [];

    const prefixes = [...mission.prefixOptions];
    const suffixes = [...mission.suffixOptions];

    prefixes.forEach((val, idx) => {
      this.hangarCards.push(this.createHangarCard('prefix', val, idx));
    });
    suffixes.forEach((val, idx) => {
      this.hangarCards.push(this.createHangarCard('suffix', val, idx));
    });

    this.layoutHangarCards();
  }

  private createHangarCard(type: StageType, value: string, slotIndex: number): HangarCard {
    const container = this.add.container(0, 0).setDepth(25);
    const bg = this.add.graphics();
    const iconKey = type === 'prefix' ? 'prefix_nosecone' : 'suffix_booster';
    const icon = this.add.image(0, 0, iconKey).setOrigin(0.5);
    const label = this.add
      .text(0, 0, value, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    const meaning = AFFIX_GLOSSARY[value]?.meaning ?? '';
    const subLabel = this.add
      .text(0, 0, meaning, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '10px',
        color: '#cbd5e1',
      })
      .setOrigin(0.5);

    container.add([bg, icon, label, subLabel]);

    const card: HangarCard = {
      type,
      value,
      slotIndex,
      container,
      bg,
      icon,
      label,
      subLabel,
      homeX: 0,
      homeY: 0,
      cardW: 100,
      cardH: 54,
      mounted: false,
      highlighted: false,
    };

    // Interactive drag-and-drop AND click-to-snap
    container.setSize(100, 54);
    container.setInteractive({ useHandCursor: true, draggable: true });
    this.input.setDraggable(container);

    let pointerDownTime = 0;
    let startX = 0;
    let startY = 0;

    container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.isLaunching || this.isMisfiring) return;
      this.audio.unlockAndStartBgm();
      pointerDownTime = this.time.now;
      startX = pointer.x;
      startY = pointer.y;
      container.setDepth(45);
      this.drawSlotHighlight(type, true);
    });

    container.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      if (this.screen !== 'playing' || this.isLaunching || this.isMisfiring) return;
      container.setPosition(dragX, dragY);
    });

    container.on('dragend', (pointer: Phaser.Input.Pointer) => {
      container.setDepth(25);
      this.drawSlotHighlight(type, false);
      if (this.screen !== 'playing' || this.isLaunching || this.isMisfiring) {
        this.returnCardHome(card);
        return;
      }

      const distMoved = Phaser.Math.Distance.Between(startX, startY, pointer.x, pointer.y);
      const elapsed = this.time.now - pointerDownTime;

      // Tap / Click to snap immediately
      if (distMoved < 16 && elapsed < 350) {
        this.snapAffix(type, value);
        return;
      }

      // Check drop proximity to the rocket launchpad slot
      const targetY = type === 'prefix' ? this.layout.prefixY : this.layout.suffixY;
      const distToSlot = Phaser.Math.Distance.Between(container.x, container.y, this.layout.padX, targetY);
      const dropRadius = Math.max(110, this.layout.stageStepY * 1.45);
      if (distToSlot <= dropRadius || container.x < this.layout.panelX - 10) {
        this.snapAffix(type, value);
      } else {
        this.returnCardHome(card);
      }
    });

    return card;
  }

  public snapAffix(type: StageType, value: string | null): void {
    if (this.screen !== 'playing' || this.isLaunching || this.isMisfiring) return;
    if (value === null) {
      this.unmountAffix(type);
      return;
    }

    // Release previously mounted card of same type
    for (const c of this.hangarCards) {
      if (c.type === type && c.mounted) {
        c.mounted = false;
        c.container.setVisible(true);
        this.returnCardHome(c, true);
      }
    }

    const chosen = this.hangarCards.find((c) => c.type === type && c.value === value);
    if (chosen) {
      chosen.mounted = true;
      chosen.container.setVisible(false);
    }

    if (type === 'prefix') {
      this.mountedPrefix = value;
      this.prefixMountedContainer.setVisible(true);
      this.prefixMountedLabel.setText(value.toUpperCase());
      this.prefixSlotLabel.setVisible(false);
      this.prefixMountedContainer.setScale(this.layout.stageScale * 1.15);
      this.tweens.add({
        targets: this.prefixMountedContainer,
        scale: this.layout.stageScale,
        duration: 180,
        ease: 'Back.easeOut',
      });
    } else {
      this.mountedSuffix = value;
      this.suffixMountedContainer.setVisible(true);
      this.suffixMountedLabel.setText(value.toUpperCase());
      this.suffixSlotLabel.setVisible(false);
      this.baseNozzleGraphic.setVisible(false);
      this.suffixMountedContainer.setScale(this.layout.stageScale * 1.15);
      this.tweens.add({
        targets: this.suffixMountedContainer,
        scale: this.layout.stageScale,
        duration: 180,
        ease: 'Back.easeOut',
      });
    }

    this.audio.playBoltSnap();
    if (navigator.vibrate) navigator.vibrate(12);

    const evalRes = this.updateMeaningMeter();
    this.audio.playMeaningChime(evalRes.isValidWord);
  }

  private unmountAffix(type: StageType): void {
    if (type === 'prefix' && this.mountedPrefix) {
      this.mountedPrefix = null;
      this.prefixMountedContainer.setVisible(false);
      this.prefixSlotLabel.setVisible(true);
      this.audio.playUnbolt();
    } else if (type === 'suffix' && this.mountedSuffix) {
      this.mountedSuffix = null;
      this.suffixMountedContainer.setVisible(false);
      this.suffixSlotLabel.setVisible(true);
      this.baseNozzleGraphic.setVisible(true);
      this.audio.playUnbolt();
    }

    for (const c of this.hangarCards) {
      if (c.type === type && c.mounted) {
        c.mounted = false;
        c.container.setVisible(true);
        this.returnCardHome(c, true);
      }
    }

    this.updateMeaningMeter();
  }

  private returnCardHome(card: HangarCard, animate = true): void {
    this.tweens.killTweensOf(card.container);
    if (!animate) {
      card.container.setPosition(card.homeX, card.homeY);
      return;
    }
    this.tweens.add({
      targets: card.container,
      x: card.homeX,
      y: card.homeY,
      duration: 180,
      ease: 'Quad.easeOut',
    });
  }

  private updateMeaningMeter(): AssemblyEvaluation {
    const mission = this.currentMission();
    const res = evaluateAssembly(mission, this.mountedPrefix, this.mountedSuffix);

    this.meterFormulaText.setText(`LIVE MEANING METER • ${res.formula}`);
    this.meterWordText.setText(res.assembledWord.toUpperCase());
    this.meterMeaningText.setText(res.liveMeaning);

    if (res.status === 'empty') {
      this.meterStatusBadge.setText('AWAITING STAGES').setColor('#94a3b8');
      this.meterWordText.setColor('#e2e8f0');
      this.meterMeaningText.setColor('#cbd5e1');
    } else if (res.status === 'invalid') {
      this.meterStatusBadge.setText('MISMATCHED').setColor('#f87171');
      this.meterWordText.setColor('#fca5a5');
      this.meterMeaningText.setColor('#fca5a5');
    } else {
      this.meterStatusBadge.setText('VALID WORD').setColor('#38e8d8');
      this.meterWordText.setColor('#fef08a');
      this.meterMeaningText.setColor('#a7f3d0');
    }

    return res;
  }

  public ignite(): void {
    if (this.screen !== 'playing' || this.isLaunching || this.isMisfiring) return;
    this.audio.unlockAndStartBgm();

    const mission = this.currentMission();
    const res = evaluateAssembly(mission, this.mountedPrefix, this.mountedSuffix);

    if (res.isExactMatch) {
      this.executeSuccessfulLaunch(mission);
    } else {
      this.executeMisfire(mission, res);
    }
  }

  private executeSuccessfulLaunch(mission: MissionBrief): void {
    this.isLaunching = true;
    this.audio.playLaunchRoar();
    if (navigator.vibrate) navigator.vibrate([20, 30, 40]);

    const prevMilestone = getMilestoneForLaunches(this.launchesCompleted);

    // Score & Streak & Fuel Cell charging
    this.streak += 1;
    const mult = this.getScoreMultiplier();
    const earned = Math.round((100 + mission.milestoneId * 40) * mult);
    this.score += earned;
    this.launchesCompleted += 1;
    if (this.fuelCells < 3) {
      this.fuelCells += 1;
    }

    // Update persistent records
    const newMilestone = getMilestoneForLaunches(this.launchesCompleted);
    this.progress.highScore = Math.max(this.progress.highScore, this.score);
    this.progress.bestStreak = Math.max(this.progress.bestStreak, this.streak);
    this.progress.totalLaunches += 1;
    this.progress.highestMilestone = Math.max(this.progress.highestMilestone, newMilestone.id);
    saveProgress(this.progress).catch(() => {});

    this.meterStatusBadge.setText('IGNITION LOCKED!').setColor('#4ade80');
    this.showFeedback(`LAUNCHED "${mission.targetWord.toUpperCase()}"! +${earned} PTS`, '#4ade80');
    this.updateHudText();

    // Particles + camera shake
    this.cameras.main.shake(520, 0.008);
    const nozzleY = this.mountedSuffix
      ? this.layout.suffixY + this.layout.stageStepY * 0.45
      : this.layout.rootY + this.layout.stageStepY * 0.55;
    this.launchFlameEmitter.setPosition(this.layout.padX, nozzleY);
    this.launchSmokeEmitter.setPosition(this.layout.padX, this.layout.groundY - 6);
    this.launchFlameEmitter.start();
    this.launchSmokeEmitter.start();

    // Hide docking slot guides while launching
    this.prefixSlotZone.setVisible(false);
    this.suffixSlotZone.setVisible(false);
    this.prefixSlotLabel.setVisible(false);
    this.suffixSlotLabel.setVisible(false);

    // Rocket liftoff tween!
    this.tweens.add({
      targets: this.rocketContainer,
      y: -this.layout.h - 220,
      duration: 1350,
      ease: 'Cubic.easeIn',
      onUpdate: () => {
        this.launchFlameEmitter.setPosition(
          this.rocketContainer.x,
          this.rocketContainer.y + nozzleY,
        );
      },
      onComplete: () => {
        this.launchFlameEmitter.stop();
        this.launchSmokeEmitter.stop();

        if (this.launchesCompleted >= MISSIONS.length) {
          this.showGameOverSummary();
          return;
        }

        if (newMilestone.id > prevMilestone.id) {
          this.showMilestoneBanner(`ORBIT REACHED: ${newMilestone.name}!`);
        }

        this.loadMission(this.missionIndex + 1);
      },
    });
  }

  private executeMisfire(mission: MissionBrief, evalRes: AssemblyEvaluation): void {
    this.isMisfiring = true;
    this.streak = 0;
    this.audio.playMisfireClatter();
    if (navigator.vibrate) navigator.vibrate([35, 30, 35]);

    this.cameras.main.shake(260, 0.006);

    // Sputtering dark smoke puff
    this.launchSmokeEmitter.setPosition(this.layout.padX, this.layout.groundY - 12);
    this.launchSmokeEmitter.explode(14);

    // Helpful contextual hint
    let hintMsg = mission.hint;
    if (evalRes.status === 'empty') {
      hintMsg = `Bolt a stage first! ${mission.hint}`;
    } else if (mission.targetPrefix === null && this.mountedPrefix !== null) {
      hintMsg = `No prefix needed for "${mission.brief}" — leave the nosecone empty!`;
    } else if (mission.targetSuffix === null && this.mountedSuffix !== null) {
      hintMsg = `No suffix needed for "${mission.brief}" — leave the booster empty!`;
    }
    this.showFeedback(`MISFIRE: ${hintMsg}`, '#fb7185');
    this.updateHudText();

    // Rattle the rocket then drop parts back to hangar
    this.tweens.add({
      targets: this.rocketContainer,
      x: { from: this.layout.padX - 9, to: this.layout.padX + 9 },
      duration: 60,
      yoyo: true,
      repeat: 4,
      onComplete: () => {
        this.rocketContainer.setX(this.layout.padX);
        this.unmountAffix('prefix');
        this.unmountAffix('suffix');
        this.isMisfiring = false;
      },
    });
  }

  public useFuelBoost(): void {
    if (this.screen !== 'playing' || this.isLaunching || this.isMisfiring) return;
    if (this.fuelCells <= 0) {
      this.showFeedback('Launch rockets in a row to charge Fuel Cells!', '#94a3b8');
      return;
    }

    this.fuelCells -= 1;
    this.windStabilizedSec = 20;
    this.audio.playFuelBoost();

    const mission = this.currentMission();
    let tip = 'WIND STABILIZED (20s)! ';

    if (!this.hintUsedThisMission) {
      this.hintUsedThisMission = true;
      if (mission.targetPrefix && this.mountedPrefix !== mission.targetPrefix) {
        this.highlightCard('prefix', mission.targetPrefix);
        tip += `Highlighted prefix "${mission.targetPrefix}".`;
      } else if (mission.targetSuffix && this.mountedSuffix !== mission.targetSuffix) {
        this.highlightCard('suffix', mission.targetSuffix);
        tip += `Highlighted suffix "${mission.targetSuffix}".`;
      } else {
        tip += mission.hint;
      }
    } else {
      tip += mission.hint;
    }

    this.showFeedback(tip, '#4ade80');
    this.updateHudText();
    this.updateWindGaugeVisuals();
  }

  private highlightCard(type: StageType, value: string): void {
    const card = this.hangarCards.find((c) => c.type === type && c.value === value);
    if (!card) return;
    card.highlighted = true;
    this.drawCardBg(card);
    this.tweens.add({
      targets: card.container,
      scale: { from: 1, to: 1.08 },
      duration: 240,
      yoyo: true,
      repeat: 2,
    });
  }

  private showFeedback(msg: string, color: string): void {
    this.feedbackText.setText(msg);
    this.feedbackText.setColor(color);
  }

  private showMilestoneBanner(text: string): void {
    this.bannerText.setText(text);
    const bw = Math.min(this.layout.w - 40, Math.max(320, this.bannerText.width + 64));
    this.bannerBg.clear();
    this.bannerBg.fillStyle(0x0f172a, 0.94);
    this.bannerBg.fillRoundedRect(-bw / 2, -32, bw, 64, 14);
    this.bannerBg.lineStyle(3, 0xfbbf24, 1);
    this.bannerBg.strokeRoundedRect(-bw / 2, -32, bw, 64, 14);

    this.bannerContainer.setPosition(this.layout.w / 2, this.layout.hudH + 64);
    this.bannerContainer.setAlpha(0).setScale(0.85).setVisible(true);

    this.tweens.killTweensOf(this.bannerContainer);
    this.tweens.add({
      targets: this.bannerContainer,
      alpha: 1,
      scale: 1,
      duration: 260,
      ease: 'Back.easeOut',
      hold: 1900,
      yoyo: true,
      onComplete: () => this.bannerContainer.setVisible(false),
    });
  }

  private showGameOverSummary(): void {
    this.screen = 'gameover';
    this.setGameplayVisible(false);
    this.gameoverStatsText.setText(
      `FINAL SCORE:  ${this.score}\nHIGH SCORE:   ${this.progress.highScore}\nLAUNCHES:     ${this.launchesCompleted} / ${MISSIONS.length}\nBEST STREAK:  ${this.progress.bestStreak}`,
    );
    this.gameoverOverlay.setPosition(this.layout.w / 2, this.layout.h / 2).setVisible(true);
  }

  private getScoreMultiplier(): number {
    if (this.fuelCells >= 3) return 3.0;
    if (this.fuelCells === 2) return 2.0;
    if (this.fuelCells === 1) return 1.5;
    return 1.0;
  }

  private updateHudText(): void {
    const mult = this.getScoreMultiplier();
    this.scoreText.setText(`SCORE ${this.score}`);
    this.streakText.setText(`STREAK ${this.streak} • x${mult.toFixed(1)}`);

    const milestone = getMilestoneForLaunches(this.launchesCompleted);
    const nextMilestone = ORBIT_MILESTONES[milestone.id + 1];
    this.milestoneText.setText(milestone.name).setColor(milestone.accentColor);

    if (nextMilestone) {
      const doneInTier = this.launchesCompleted - milestone.minLaunches;
      const tierSpan = nextMilestone.minLaunches - milestone.minLaunches;
      const pct = Phaser.Math.Clamp(doneInTier / tierSpan, 0, 1);
      this.milestoneSubText.setText(`${doneInTier}/${tierSpan} TO ${nextMilestone.name}`);
      this.milestoneBarFill.width = Math.max(4, this.milestoneBarBg.width * pct);
      this.milestoneBarFill.setFillStyle(Phaser.Display.Color.HexStringToColor(milestone.accentColor).color);
    } else {
      const doneInTier = this.launchesCompleted - milestone.minLaunches;
      const tierSpan = MISSIONS.length - milestone.minLaunches;
      const pct = Phaser.Math.Clamp(doneInTier / Math.max(1, tierSpan), 0, 1);
      this.milestoneSubText.setText(`${doneInTier}/${tierSpan} DEEP SPACE`);
      this.milestoneBarFill.width = Math.max(4, this.milestoneBarBg.width * pct);
    }

    // Update fuel cell icons
    this.fuelIcons.forEach((icon, idx) => {
      const active = idx < this.fuelCells;
      icon.setAlpha(active ? 1 : 0.25);
      icon.setTint(active ? 0xffffff : 0x64748b);
    });

    // Update Fuel Boost button label & styling
    this.boostBtnLabel.setText(
      this.fuelCells > 0 ? `STABILIZE + HINT (${this.fuelCells})` : 'FUEL BOOST (0)',
    );
    this.drawActionButtons();
  }

  private updateWindGaugeVisuals(): void {
    const maxW = this.windBarBg.width - 2;
    this.windBarFill.width = Math.max(4, maxW * this.windLevel);

    if (this.windStabilizedSec > 0) {
      this.windValueText.setText(`CALM ${Math.ceil(this.windStabilizedSec)}s`).setColor('#4ade80');
      this.windBarFill.setFillStyle(0x4ade80);
    } else if (this.windLevel >= 0.72) {
      const kt = Math.round(10 + this.windLevel * 45);
      this.windValueText.setText(`${kt} KT GUST!`).setColor('#f87171');
      this.windBarFill.setFillStyle(0xef4444);
    } else if (this.windLevel >= 0.48) {
      const kt = Math.round(10 + this.windLevel * 45);
      this.windValueText.setText(`${kt} KT`).setColor('#fbbf24');
      this.windBarFill.setFillStyle(0xfbbf24);
    } else {
      const kt = Math.round(10 + this.windLevel * 45);
      this.windValueText.setText(`${kt} KT`).setColor('#38e8d8');
      this.windBarFill.setFillStyle(0x38e8d8);
    }
  }

  private drawSlotHighlight(type: StageType, active: boolean): void {
    const g = type === 'prefix' ? this.prefixSlotZone : this.suffixSlotZone;
    const y = type === 'prefix' ? this.layout.prefixY : this.layout.suffixY;
    const w = Math.round(140 * this.layout.stageScale);
    const h = Math.round(190 * this.layout.stageScale);
    const color = type === 'prefix' ? 0x38e8d8 : 0xfb923c;

    g.clear();
    g.fillStyle(color, active ? 0.24 : 0.08);
    g.fillRoundedRect(this.layout.padX - w / 2, y - h / 2, w, h, 14);
    g.lineStyle(active ? 3 : 2, color, active ? 0.95 : 0.45);
    g.strokeRoundedRect(this.layout.padX - w / 2, y - h / 2, w, h, 14);
  }

  private drawActionButtons(): void {
    const L = this.layout;
    const gap = L.compact ? 8 : 12;
    const igniteW = Math.round(L.panelW * 0.56);
    const boostW = L.panelW - igniteW - gap;

    // Ignite button
    this.igniteBtn.setPosition(L.panelX + igniteW / 2, L.actionY + L.actionH / 2);
    this.igniteBtnBg.clear();
    this.igniteBtnBg.fillStyle(0xf59e0b, 1);
    this.igniteBtnBg.fillRoundedRect(-igniteW / 2, -L.actionH / 2, igniteW, L.actionH, 12);
    this.igniteBtnBg.lineStyle(2.5, 0xfef08a, 1);
    this.igniteBtnBg.strokeRoundedRect(-igniteW / 2, -L.actionH / 2, igniteW, L.actionH, 12);
    this.igniteBtnLabel.setFontSize(L.compact ? '16px' : '20px');

    this.igniteBtn.removeInteractive();
    this.igniteBtn.setSize(igniteW, L.actionH);
    this.igniteBtn.setInteractive({ useHandCursor: true });
    this.igniteBtn.off('pointerdown');
    this.igniteBtn.on('pointerdown', () => this.ignite());

    // Boost button
    this.boostBtn.setPosition(L.panelX + igniteW + gap + boostW / 2, L.actionY + L.actionH / 2);
    this.boostBtnBg.clear();
    const hasFuel = this.fuelCells > 0;
    this.boostBtnBg.fillStyle(hasFuel ? 0x059669 : 0x1e293b, 0.95);
    this.boostBtnBg.fillRoundedRect(-boostW / 2, -L.actionH / 2, boostW, L.actionH, 12);
    this.boostBtnBg.lineStyle(2, hasFuel ? 0x4ade80 : 0x475569, 1);
    this.boostBtnBg.strokeRoundedRect(-boostW / 2, -L.actionH / 2, boostW, L.actionH, 12);
    this.boostBtnLabel.setFontSize(L.compact ? '12px' : '14px');
    this.boostBtnLabel.setColor(hasFuel ? '#ffffff' : '#94a3b8');

    this.boostBtn.removeInteractive();
    this.boostBtn.setSize(boostW, L.actionH);
    this.boostBtn.setInteractive({ useHandCursor: true });
    this.boostBtn.off('pointerdown');
    this.boostBtn.on('pointerdown', () => this.useFuelBoost());
  }

  private getCardHomePosition(type: StageType, slotIndex: number): { x: number; y: number; w: number; h: number } {
    const L = this.layout;
    const padX = L.compact ? 8 : 12;
    const gap = L.compact ? 6 : 10;
    const cardW = Math.floor((L.panelW - padX * 2 - gap * 3) / 4);
    const rowHeaderH = L.compact ? 22 : 26;
    const availH = L.trayH - rowHeaderH * 2 - (L.compact ? 14 : 20);
    const cardH = Math.max(44, Math.floor(availH / 2));

    const x = L.panelX + padX + cardW / 2 + slotIndex * (cardW + gap);
    const row1Y = L.trayY + rowHeaderH + cardH / 2 + 2;
    const row2Y = L.trayY + rowHeaderH * 2 + cardH + cardH / 2 + (L.compact ? 8 : 12);

    return {
      x,
      y: type === 'prefix' ? row1Y : row2Y,
      w: cardW,
      h: cardH,
    };
  }

  private drawCardBg(card: HangarCard): void {
    const isPrefix = card.type === 'prefix';
    const fill = isPrefix ? 0x0f2e3a : 0x3b1d14;
    const stroke = card.highlighted ? 0x4ade80 : isPrefix ? 0x38e8d8 : 0xfb923c;
    const strokeW = card.highlighted ? 3 : 2;

    card.bg.clear();
    card.bg.fillStyle(fill, 0.94);
    card.bg.fillRoundedRect(-card.cardW / 2, -card.cardH / 2, card.cardW, card.cardH, 10);
    card.bg.lineStyle(strokeW, stroke, 0.95);
    card.bg.strokeRoundedRect(-card.cardW / 2, -card.cardH / 2, card.cardW, card.cardH, 10);
  }

  private layoutHangarCards(): void {
    for (const card of this.hangarCards) {
      const pos = this.getCardHomePosition(card.type, card.slotIndex);
      card.homeX = pos.x;
      card.homeY = pos.y;
      card.cardW = pos.w;
      card.cardH = pos.h;

      card.container.setPosition(pos.x, pos.y);
      card.container.setSize(pos.w, pos.h);
      card.container.setVisible(this.screen === 'playing' && !card.mounted);

      this.drawCardBg(card);

      // Mini sprite icon on the left side of the card
      const iconScale = Math.min((pos.h - 14) / 256, 0.21);
      const iconPad = Math.max(18, Math.round(pos.h * 0.32));
      card.icon.setScale(iconScale);
      card.icon.setPosition(-pos.w / 2 + iconPad, 0);

      // Affix label & short meaning shifted cleanly right of icon
      const textX = Math.round(iconPad * 0.55);
      const maxTextW = Math.max(46, pos.w - iconPad * 2 - 4);
      card.label.setFontSize(this.layout.compact ? '14px' : '17px');
      card.label.setPosition(textX, pos.h >= 56 ? -8 : 0);
      card.subLabel.setVisible(pos.h >= 56);
      card.subLabel.setPosition(textX, 12);
      this.fitTextToWidth(card.subLabel, maxTextW, 10);
    }
  }

  private applyLayout(): void {
    const L = this.layout;

    // Cover-scale background
    const scaleX = L.w / 2048;
    const scaleY = L.h / 1024;
    const bgScale = Math.max(scaleX, scaleY);
    this.bgImage.setPosition(L.w / 2, L.h / 2).setScale(bgScale);
    this.skyOverlay.setSize(L.w, L.h);

    // Gantry & pad glow
    const gantryH = Math.min(L.groundY - L.hudH - 22, L.stageStepY * 3.25);
    const gantryScale = gantryH / 512;
    const gantryX = Math.max(46, L.padX - Math.round(132 * L.stageScale) - Math.round(46 * gantryScale));
    this.gantry.setPosition(gantryX, L.groundY + 6).setScale(gantryScale);
    this.gantryBeacon.setPosition(gantryX - 6 * gantryScale, L.groundY + 6 - 498 * gantryScale);
    this.padGlow.setPosition(L.padX, L.groundY + 2).setDisplaySize(190 * L.stageScale, 28 * L.stageScale);

    // Rocket slots & stages
    if (!this.isLaunching) {
      this.rocketContainer.setPosition(L.padX, 0);
    }
    this.drawSlotHighlight('prefix', false);
    this.drawSlotHighlight('suffix', false);
    this.prefixSlotLabel.setPosition(L.padX, L.prefixY);
    this.suffixSlotLabel.setPosition(L.padX, L.suffixY);

    this.rootSprite.setPosition(0, L.rootY).setScale(L.stageScale);
    this.rootLabelBg.clear();
    const pillW = Math.round(118 * L.stageScale);
    const pillH = Math.round(42 * L.stageScale);
    this.rootLabelBg.fillStyle(0xfef9c3, 0.94);
    this.rootLabelBg.fillRoundedRect(-pillW / 2, L.rootY - pillH / 2, pillW, pillH, 8);
    this.rootLabelBg.lineStyle(2, 0xb45309, 0.85);
    this.rootLabelBg.strokeRoundedRect(-pillW / 2, L.rootY - pillH / 2, pillW, pillH, 8);
    this.rootLabelText.setPosition(0, L.rootY);
    this.fitTextToWidth(this.rootLabelText, pillW - 10, L.compact ? 15 : 20);

    this.prefixMountedContainer.setPosition(0, L.prefixY).setScale(L.stageScale);
    this.suffixMountedContainer.setPosition(0, L.suffixY).setScale(L.stageScale);

    // Minimal base engine bell under root when suffix booster is empty
    this.baseNozzleGraphic.clear();
    const nzY = L.rootY + Math.round(122 * L.stageScale);
    this.baseNozzleGraphic.fillStyle(0x475569, 1);
    this.baseNozzleGraphic.fillTriangle(
      -26 * L.stageScale,
      nzY + 24 * L.stageScale,
      26 * L.stageScale,
      nzY + 24 * L.stageScale,
      0,
      nzY - 6 * L.stageScale,
    );
    this.baseNozzleGraphic.lineStyle(2, 0x1e293b, 1);
    this.baseNozzleGraphic.strokeTriangle(
      -26 * L.stageScale,
      nzY + 24 * L.stageScale,
      26 * L.stageScale,
      nzY + 24 * L.stageScale,
      0,
      nzY - 6 * L.stageScale,
    );

    // Wind gauge positioned top-left under HUD bar
    const windW = L.compact ? 142 : 164;
    const windH = 44;
    this.windContainer.setPosition(14, L.hudH + (L.compact ? 8 : 14));
    this.windPanelBg.clear();
    this.windPanelBg.fillStyle(0x0f172a, 0.86);
    this.windPanelBg.fillRoundedRect(0, 0, windW, windH, 10);
    this.windPanelBg.lineStyle(1.5, 0x38e8d8, 0.6);
    this.windPanelBg.strokeRoundedRect(0, 0, windW, windH, 10);
    this.windValueText.setX(windW - 10);
    this.windBarBg.setSize(windW - 20, 10);
    this.updateWindGaugeVisuals();

    // Top HUD bar
    this.hudBg.clear();
    this.hudBg.fillStyle(0x0b1120, 0.9);
    this.hudBg.fillRect(0, 0, L.w, L.hudH);
    this.hudBg.lineStyle(2, 0x38e8d8, 0.55);
    this.hudBg.lineBetween(0, L.hudH, L.w, L.hudH);

    this.scoreText.setFontSize(L.compact ? '15px' : '18px').setPosition(16, L.compact ? 7 : 10);
    this.streakText.setFontSize(L.compact ? '11px' : '13px').setPosition(16, L.compact ? 27 : 34);

    this.milestoneText.setFontSize(L.compact ? '14px' : '17px').setPosition(L.w / 2, L.compact ? 5 : 8);
    this.milestoneSubText.setFontSize(L.compact ? '10px' : '11px').setPosition(L.w / 2, L.compact ? 22 : 28);
    const mBarW = L.compact ? 120 : 170;
    this.milestoneBarBg.setPosition(L.w / 2, L.compact ? 40 : 48).setSize(mBarW, 6);
    this.milestoneBarFill.setPosition(L.w / 2 - mBarW / 2, L.compact ? 40 : 48);

    // Fuel icons + Mute button on top-right
    this.muteBtn.setPosition(L.w - 46, L.hudH / 2);
    const iconSize = L.compact ? 24 : 30;
    const iconStartX = L.w - 102 - iconSize * 2.2;
    this.fuelIcons.forEach((icon, i) => {
      icon.setPosition(iconStartX + i * (iconSize + 4), L.hudH / 2);
      icon.setDisplaySize(iconSize, iconSize);
    });

    // Right-side Mission Brief Card
    this.briefBg.clear();
    this.briefBg.fillStyle(0x0f172a, 0.9);
    this.briefBg.fillRoundedRect(L.panelX, L.panelTop, L.panelW, L.briefH, 12);
    this.briefBg.lineStyle(2, 0xfbbf24, 0.85);
    this.briefBg.strokeRoundedRect(L.panelX, L.panelTop, L.panelW, L.briefH, 12);

    this.briefHeaderText.setPosition(L.panelX + 14, L.panelTop + (L.compact ? 6 : 10));
    this.briefBodyText
      .setFontSize(L.compact ? '19px' : '25px')
      .setPosition(L.panelX + 14, L.panelTop + (L.compact ? 23 : 30))
      .setWordWrapWidth(L.panelW - 28);
    this.briefRootText
      .setFontSize(L.compact ? '11px' : '13px')
      .setPosition(L.panelX + 14, L.panelTop + L.briefH - (L.compact ? 18 : 22));

    // Live Meaning Meter Card
    this.meterBg.clear();
    this.meterBg.fillStyle(0x0f172a, 0.9);
    this.meterBg.fillRoundedRect(L.panelX, L.meterY, L.panelW, L.meterH, 12);
    this.meterBg.lineStyle(2, 0x38e8d8, 0.75);
    this.meterBg.strokeRoundedRect(L.panelX, L.meterY, L.panelW, L.meterH, 12);

    this.meterFormulaText
      .setFontSize(L.compact ? '11px' : '12px')
      .setPosition(L.panelX + 14, L.meterY + (L.compact ? 6 : 10));
    this.meterStatusBadge
      .setFontSize(L.compact ? '11px' : '12px')
      .setPosition(L.panelX + L.panelW - 14, L.meterY + (L.compact ? 6 : 10));
    this.meterWordText
      .setFontSize(L.compact ? '18px' : '23px')
      .setPosition(L.panelX + 14, L.meterY + (L.compact ? 22 : 28));
    this.meterMeaningText
      .setFontSize(L.compact ? '13px' : '15px')
      .setPosition(L.panelX + 14, L.meterY + (L.compact ? 45 : 58))
      .setWordWrapWidth(L.panelW - 28);
    this.feedbackText
      .setFontSize(L.compact ? '11px' : '13px')
      .setPosition(L.panelX + 14, L.meterY + L.meterH - (L.compact ? 18 : 22))
      .setWordWrapWidth(L.panelW - 28);

    // Hangar Parts Tray
    this.trayBg.clear();
    this.trayBg.fillStyle(0x0b1224, 0.88);
    this.trayBg.fillRoundedRect(L.panelX, L.trayY, L.panelW, L.trayH, 12);
    this.trayBg.lineStyle(1.5, 0x475569, 0.85);
    this.trayBg.strokeRoundedRect(L.panelX, L.trayY, L.panelW, L.trayH, 12);

    const rowHeaderH = L.compact ? 18 : 26;
    const availH = L.trayH - rowHeaderH * 2 - (L.compact ? 10 : 20);
    const cardH = Math.max(30, Math.floor(availH / 2));

    this.prefixRowTitle.setPosition(L.panelX + 12, L.trayY + (L.compact ? 3 : 6));
    this.prefixClearBtn.setPosition(L.panelX + L.panelW - 50, L.trayY + (L.compact ? 10 : 13));

    const row2HeaderY = L.trayY + rowHeaderH + cardH + (L.compact ? 4 : 12);
    this.suffixRowTitle.setPosition(L.panelX + 12, row2HeaderY + 1);
    this.suffixClearBtn.setPosition(L.panelX + L.panelW - 50, row2HeaderY + 8);

    this.layoutHangarCards();
    this.drawActionButtons();

    // Center title & gameover overlays and scale cleanly on small screens
    const overlayScale = Math.min(1, (L.w - 24) / 560, (L.h - 24) / 360);
    this.titleOverlay.setPosition(L.w / 2, L.h / 2).setScale(overlayScale);
    this.gameoverOverlay.setPosition(L.w / 2, L.h / 2).setScale(overlayScale);

    this.updateHudText();
  }

  private fitTextToWidth(textObj: Phaser.GameObjects.Text, maxWidth: number, baseSize: number): void {
    let size = baseSize;
    textObj.setFontSize(size);
    while (textObj.width > maxWidth && size > 9) {
      size -= 1;
      textObj.setFontSize(size);
    }
  }

  private bindKeyboard(): void {
    const kb = this.input.keyboard;
    if (!kb) return;

    kb.on('keydown-ENTER', () => {
      if (this.screen === 'title') this.startGame();
      else if (this.screen === 'playing') this.ignite();
      else if (this.screen === 'gameover') this.restartRun();
    });

    kb.on('keydown-SPACE', () => {
      if (this.screen === 'title') this.startGame();
      else if (this.screen === 'playing') this.ignite();
    });

    kb.on('keydown-H', () => {
      if (this.screen === 'playing') this.useFuelBoost();
    });

    kb.on('keydown-M', () => {
      const muted = this.audio.toggleMute();
      this.muteBtnText.setText(muted ? 'MUTED' : 'SFX ON');
    });

    // Quick number keys 1-4 for prefixes, 5-8 for suffixes
    ['ONE', 'TWO', 'THREE', 'FOUR'].forEach((k, idx) => {
      kb.on(`keydown-${k}`, () => {
        if (this.screen !== 'playing') return;
        const card = this.hangarCards.find((c) => c.type === 'prefix' && c.slotIndex === idx);
        if (card) this.snapAffix('prefix', card.mounted ? null : card.value);
      });
    });

    ['FIVE', 'SIX', 'SEVEN', 'EIGHT'].forEach((k, idx) => {
      kb.on(`keydown-${k}`, () => {
        if (this.screen !== 'playing') return;
        const card = this.hangarCards.find((c) => c.type === 'suffix' && c.slotIndex === idx);
        if (card) this.snapAffix('suffix', card.mounted ? null : card.value);
      });
    });
  }

  private pollHardwareGamepad(): void {
    const pads = navigator.getGamepads?.();
    const pad = pads ? Array.from(pads).find((p) => p && p.connected) : null;
    if (!pad) return;

    const pressed = (idx: number): boolean => {
      const now = Boolean(pad.buttons[idx]?.pressed);
      const prev = Boolean(this.lastGamepadButtons[idx]);
      return now && !prev;
    };

    if (pressed(0)) {
      // A button: start / ignite
      if (this.screen === 'title') this.startGame();
      else if (this.screen === 'playing') this.ignite();
      else if (this.screen === 'gameover') this.restartRun();
    } else if (pressed(2) && this.screen === 'playing') {
      // X button: cycle prefix
      const opts = this.currentMission().prefixOptions;
      const curIdx = this.mountedPrefix ? opts.indexOf(this.mountedPrefix) : -1;
      const next = curIdx + 1 >= opts.length ? null : opts[curIdx + 1];
      this.snapAffix('prefix', next);
    } else if (pressed(1) && this.screen === 'playing') {
      // B button: cycle suffix
      const opts = this.currentMission().suffixOptions;
      const curIdx = this.mountedSuffix ? opts.indexOf(this.mountedSuffix) : -1;
      const next = curIdx + 1 >= opts.length ? null : opts[curIdx + 1];
      this.snapAffix('suffix', next);
    } else if (pressed(3) && this.screen === 'playing') {
      // Y button: fuel boost
      this.useFuelBoost();
    }

    this.lastGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
  }

  private buildProgressSnapshot(): SavedProgress {
    return { ...this.progress };
  }

  private buildStateSnapshot(): GameStateSnapshot {
    const mission = this.currentMission();
    const milestone = getMilestoneForLaunches(this.launchesCompleted);
    const evalRes = evaluateAssembly(mission, this.mountedPrefix, this.mountedSuffix);

    return {
      screen: this.screen,
      score: this.score,
      highScore: this.progress.highScore,
      lives: this.lives,
      streak: this.streak,
      fuelCells: this.fuelCells,
      launchesCompleted: this.launchesCompleted,
      milestoneIndex: milestone.id,
      milestoneName: milestone.name,
      missionIndex: this.missionIndex,
      missionBrief: mission.brief,
      rootWord: mission.root,
      mountedPrefix: this.mountedPrefix,
      mountedSuffix: this.mountedSuffix,
      assembledWord: evalRes.assembledWord,
      windLevel: Math.round(this.windLevel * 100) / 100,
      windStabilizedSec: Math.round(this.windStabilizedSec * 10) / 10,
      muted: this.audio.isMuted(),
      player: {
        x: Math.round(this.rocketContainer?.x ?? this.layout.padX),
        y: Math.round(this.rocketContainer?.y ?? 0),
        launching: this.isLaunching,
      },
    };
  }

  private registerWindowGameHandle(): void {
    const scene = this;
    window.game = {
      get state(): GameStateSnapshot {
        return scene.buildStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(stepDt);
        }
      },
      pause(): void {
        scene.isPaused = true;
      },
      resume(): void {
        scene.isPaused = false;
      },
      startGame(): void {
        scene.startGame();
      },
      snapAffix(type: StageType, value: string | null): void {
        scene.snapAffix(type, value);
      },
      ignite(): void {
        scene.ignite();
      },
      useFuelBoost(): void {
        scene.useFuelBoost();
      },
      triggerWindGust(): void {
        scene.triggerWindGust();
      },
    };
  }
}
