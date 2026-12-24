import Phaser from 'phaser';
import { ROUNDS, SPRITE_BOUNDS, formatPossessiveWord } from '../data/rounds';
import { ApostrophePosition, GameScreen, RoundData, VaultGameState } from '../types';
import { vaultAudio } from '../audio';

interface DustMote {
  gfx: Phaser.GameObjects.Arc;
  baseX: number;
  baseY: number;
  speedY: number;
  driftAmp: number;
  phase: number;
}

interface LayoutMetrics {
  w: number;
  h: number;
  compact: boolean;
  portrait: boolean;
  headerH: number;
  stageTop: number;
  stageH: number;
  deckTop: number;
  deckH: number;
  pedestalRect: Phaser.Geom.Rectangle;
  vitrineRect: Phaser.Geom.Rectangle;
  lockCenterX: number;
  lockCenterY: number;
  lockW: number;
  lockH: number;
  trackY: number;
  slotBeforeX: number;
  slotAfterX: number;
}

const COLORS = {
  mahoganyDark: 0x26160d,
  mahoganyMid: 0x3e2416,
  mahoganyLight: 0x5c3621,
  brassDark: 0x8a6124,
  brassMid: 0xc99a45,
  brassBright: 0xf1cf7a,
  parchment: 0xf7ebd2,
  parchmentDark: 0xe6d3ad,
  emeraldDeep: 0x163b2c,
  emeraldMid: 0x246b4c,
  emeraldBright: 0x43b57d,
  burgundyDeep: 0x45171d,
  burgundyMid: 0x6e232d,
  amberWarn: 0xd98a2b,
  inkDark: '#23150c',
  creamText: '#f7ebd2',
  goldText: '#f2cf7a',
};

export class VaultScene extends Phaser.Scene {
  // Game state
  private screen: GameScreen = 'title';
  private roundIndex = 0;
  private score = 0;
  private firstTryCount = 0;
  private attemptsOnRound = 0;
  private roundSolved = false;
  private currentPosition: ApostrophePosition = 'after';
  private isDraggingShuttle = false;
  private guideOpen = false;
  private advancingTimer: Phaser.Time.TimerEvent | null = null;
  private isTouchDevice = false;

  // Gamepad edge detection
  private gpPrevLeft = false;
  private gpPrevRight = false;
  private gpPrevConfirm = false;

  // Layout
  private metrics!: LayoutMetrics;
  private animTime = 0;

  // Background & ambient
  private bgImage!: Phaser.GameObjects.Image;
  private bgVignette!: Phaser.GameObjects.Graphics;
  private dustMotes: DustMote[] = [];

  // Persistent HUD
  private headerContainer!: Phaser.GameObjects.Container;
  private headerBg!: Phaser.GameObjects.Graphics;
  private headerTitleText!: Phaser.GameObjects.Text;
  private progressLabel!: Phaser.GameObjects.Text;
  private progressPipsGfx!: Phaser.GameObjects.Graphics;
  private scoreBadgeBg!: Phaser.GameObjects.Graphics;
  private scoreText!: Phaser.GameObjects.Text;
  private muteBtnContainer!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;
  private guideBtnContainer!: Phaser.GameObjects.Container;
  private guideBtnBg!: Phaser.GameObjects.Graphics;
  private guideBtnText!: Phaser.GameObjects.Text;

  // Exhibit Stage (Owners + Artifact Vitrine)
  private stageContainer!: Phaser.GameObjects.Container;
  private stageGraphics!: Phaser.GameObjects.Graphics;
  private ownerSprites: Phaser.GameObjects.Image[] = [];
  private ownerBaseYs: number[] = [];
  private ownerCountPlateText!: Phaser.GameObjects.Text;
  private ownerPipsGfx!: Phaser.GameObjects.Graphics;
  private connectorText!: Phaser.GameObjects.Text;
  private artifactSprite!: Phaser.GameObjects.Image;
  private artifactBaseY = 0;
  private artifactPlaqueText!: Phaser.GameObjects.Text;
  private stampContainer!: Phaser.GameObjects.Container;
  private stampGraphics!: Phaser.GameObjects.Graphics;
  private stampText!: Phaser.GameObjects.Text;
  private stampSubText!: Phaser.GameObjects.Text;

  // Interactive Brass Lock Deck
  private deckContainer!: Phaser.GameObjects.Container;
  private lockPlaqueGfx!: Phaser.GameObjects.Graphics;
  private fulcrumGfx!: Phaser.GameObjects.Graphics;
  private fulcrumAngle = 0;
  private targetFulcrumAngle = 0;
  private phrasePrefixText!: Phaser.GameObjects.Text;
  private phraseStemText!: Phaser.GameObjects.Text;
  private phraseSText!: Phaser.GameObjects.Text;
  private phraseSuffixText!: Phaser.GameObjects.Text;
  private inlineApostropheText!: Phaser.GameObjects.Text;
  private trackGfx!: Phaser.GameObjects.Graphics;
  private slotBeforeZone!: Phaser.GameObjects.Zone;
  private slotAfterZone!: Phaser.GameObjects.Zone;
  private slotBeforeLabel!: Phaser.GameObjects.Text;
  private slotAfterLabel!: Phaser.GameObjects.Text;
  private leftArrowBtn!: Phaser.GameObjects.Container;
  private leftArrowBg!: Phaser.GameObjects.Graphics;
  private leftArrowTxt!: Phaser.GameObjects.Text;
  private rightArrowBtn!: Phaser.GameObjects.Container;
  private rightArrowBg!: Phaser.GameObjects.Graphics;
  private rightArrowTxt!: Phaser.GameObjects.Text;
  private shuttleContainer!: Phaser.GameObjects.Container;
  private shuttleGfx!: Phaser.GameObjects.Graphics;
  private shuttleText!: Phaser.GameObjects.Text;
  private shuttleX = 0;
  private unlockBtnContainer!: Phaser.GameObjects.Container;
  private unlockBtnBg!: Phaser.GameObjects.Graphics;
  private unlockBtnText!: Phaser.GameObjects.Text;
  private feedbackBg!: Phaser.GameObjects.Graphics;
  private feedbackText!: Phaser.GameObjects.Text;
  private feedbackTone: 'neutral' | 'error' | 'success' = 'neutral';
  private feedbackMessage = '';

  // Overlays: Title, Grammar Guide, Completion
  private titleOverlay!: Phaser.GameObjects.Container;
  private guideOverlay!: Phaser.GameObjects.Container;
  private completeOverlay!: Phaser.GameObjects.Container;

  // Sparkles
  private sparkleGfx!: Phaser.GameObjects.Graphics;
  private sparkles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
    size: number;
    color: number;
  }> = [];

  // Keyboard
  private onKeyDownBound?: (ev: KeyboardEvent) => void;
  private onResizeBound?: () => void;

  constructor() {
    super({ key: 'VaultScene' });
  }

  public init(): void {
    this.screen = 'title';
    this.roundIndex = 0;
    this.score = 0;
    this.firstTryCount = 0;
    this.attemptsOnRound = 0;
    this.roundSolved = false;
    this.currentPosition = ROUNDS[0].initialPosition;
    this.isDraggingShuttle = false;
    this.guideOpen = false;
    this.advancingTimer = null;
    this.animTime = 0;
    this.fulcrumAngle = 0;
    this.targetFulcrumAngle = 0;
    this.feedbackTone = 'neutral';
    this.feedbackMessage = '';
    this.sparkles = [];
    this.ownerSprites = [];
    this.ownerBaseYs = [];
    this.dustMotes = [];
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);
  }

  public create(): void {
    this.computeMetrics();
    this.buildBackground();
    this.buildHeader();
    this.buildExhibitStage();
    this.buildLockDeck();
    this.sparkleGfx = this.add.graphics().setDepth(45);
    this.buildGuideOverlay();
    this.buildTitleOverlay();
    this.buildCompleteOverlay();

    this.loadRound(0, false);
    this.layoutAll();
    this.syncVisibility();
    this.bindInputs();

    this.onResizeBound = () => this.handleResize();
    this.scale.on('resize', this.onResizeBound);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      if (this.onKeyDownBound) {
        window.removeEventListener('keydown', this.onKeyDownBound);
      }
      if (this.advancingTimer) {
        this.advancingTimer.remove(false);
        this.advancingTimer = null;
      }
    });
  }

  public getPublicState(): VaultGameState {
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      roundIndex: this.roundIndex,
      totalRounds: ROUNDS.length,
      currentPosition: this.currentPosition,
      firstTryCount: this.firstTryCount,
      attemptsOnRound: this.attemptsOnRound,
      roundSolved: this.roundSolved,
      muted: vaultAudio.isMuted(),
      player: {
        x: Math.round(this.shuttleX),
        y: Math.round(this.metrics ? this.metrics.trackY : 0),
        position: this.currentPosition,
      },
    };
  }

  public handleResize(): void {
    if (!this.scene || !this.scene.isActive()) return;
    this.computeMetrics();
    this.layoutAll();
  }

  private computeMetrics(): void {
    const w = Math.max(320, this.scale.width || window.innerWidth || 1280);
    const h = Math.max(320, this.scale.height || window.innerHeight || 720);
    const portrait = w < h;
    const compact = h < 500;

    const headerH = compact ? 48 : 64;
    const padX = Math.max(14, Math.min(36, w * 0.03));
    const usableW = w - padX * 2;

    const stageTop = headerH + (compact ? 6 : 14);
    const deckH = compact ? Math.max(148, h * 0.41) : portrait ? Math.min(280, h * 0.34) : Math.min(238, Math.max(198, h * 0.34));
    const deckTop = h - deckH - (compact ? 6 : 14);
    const stageH = Math.max(120, deckTop - stageTop - (compact ? 6 : 14));

    const gapX = compact ? 16 : portrait ? 12 : 28;
    const leftW = Math.min(usableW * 0.56, Math.max(180, usableW * 0.56 - gapX * 0.5));
    const rightW = Math.min(usableW * 0.40, Math.max(130, usableW - leftW - gapX));
    const totalStageW = leftW + gapX + rightW;
    const startX = (w - totalStageW) / 2;

    const pedestalRect = new Phaser.Geom.Rectangle(startX, stageTop, leftW, stageH);
    const vitrineRect = new Phaser.Geom.Rectangle(startX + leftW + gapX, stageTop, rightW, stageH);

    const lockW = Math.min(920, usableW);
    const lockH = deckH;
    const lockCenterX = w / 2;
    const lockCenterY = deckTop + lockH / 2;
    const trackY = deckTop + (compact ? 38 : 44);
    const slotHalfSpan = compact ? 52 : 68;

    this.metrics = {
      w,
      h,
      compact,
      portrait,
      headerH,
      stageTop,
      stageH,
      deckTop,
      deckH,
      pedestalRect,
      vitrineRect,
      lockCenterX,
      lockCenterY,
      lockW,
      lockH,
      trackY,
      slotBeforeX: lockCenterX - slotHalfSpan,
      slotAfterX: lockCenterX + slotHalfSpan,
    };
  }

  private buildBackground(): void {
    this.bgImage = this.add.image(0, 0, 'bg_vault').setOrigin(0.5).setDepth(0);
    this.bgVignette = this.add.graphics().setDepth(1);

    // Warm floating museum dust motes
    for (let i = 0; i < 22; i++) {
      const x = Phaser.Math.Between(40, Math.max(200, this.metrics.w - 40));
      const y = Phaser.Math.Between(40, Math.max(200, this.metrics.h - 40));
      const radius = Phaser.Math.FloatBetween(1.4, 3.2);
      const gfx = this.add.circle(x, y, radius, 0xf7dfa0, Phaser.Math.FloatBetween(0.18, 0.45)).setDepth(2);
      this.dustMotes.push({
        gfx,
        baseX: x,
        baseY: y,
        speedY: Phaser.Math.FloatBetween(5, 14),
        driftAmp: Phaser.Math.FloatBetween(8, 22),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }
  }

  private buildHeader(): void {
    this.headerContainer = this.add.container(0, 0).setDepth(20);
    this.headerBg = this.add.graphics();
    this.headerTitleText = this.add.text(0, 0, 'POSSESSIVE APOSTROPHE VAULT', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '19px',
      fontStyle: 'bold',
      color: COLORS.goldText,
      stroke: '#1a0e07',
      strokeThickness: 3,
    }).setOrigin(0, 0.5);

    this.progressLabel = this.add.text(0, 0, 'Artifact 1 / 10', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: COLORS.creamText,
    }).setOrigin(0.5, 0.5);

    this.progressPipsGfx = this.add.graphics();
    this.scoreBadgeBg = this.add.graphics();
    this.scoreText = this.add.text(0, 0, 'SCORE: 0', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: COLORS.goldText,
    }).setOrigin(0.5, 0.5);

    // Guide (?) button
    this.guideBtnContainer = this.add.container(0, 0);
    this.guideBtnBg = this.add.graphics();
    this.guideBtnText = this.add.text(0, 0, '?', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: COLORS.creamText,
    }).setOrigin(0.5);
    this.guideBtnContainer.add([this.guideBtnBg, this.guideBtnText]);
    this.guideBtnContainer.setSize(44, 44).setInteractive({ useHandCursor: true });
    this.guideBtnContainer.on('pointerdown', () => {
      vaultAudio.playButton();
      this.toggleGuide();
    });

    // Mute button
    this.muteBtnContainer = this.add.container(0, 0);
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add.text(0, 0, vaultAudio.isMuted() ? 'OFF' : 'SFX', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: COLORS.creamText,
    }).setOrigin(0.5);
    this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText]);
    this.muteBtnContainer.setSize(48, 44).setInteractive({ useHandCursor: true });
    this.muteBtnContainer.on('pointerdown', () => {
      const muted = vaultAudio.toggleMute();
      this.muteBtnText.setText(muted ? 'OFF' : 'SFX');
      this.drawHeaderButtons();
    });

    this.headerContainer.add([
      this.headerBg,
      this.headerTitleText,
      this.progressLabel,
      this.progressPipsGfx,
      this.scoreBadgeBg,
      this.scoreText,
      this.guideBtnContainer,
      this.muteBtnContainer,
    ]);
  }

  private buildExhibitStage(): void {
    this.stageContainer = this.add.container(0, 0).setDepth(10);
    this.stageGraphics = this.add.graphics();
    this.ownerPipsGfx = this.add.graphics();

    this.ownerCountPlateText = this.add.text(0, 0, '1 CAT', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: COLORS.inkDark,
    }).setOrigin(0.5);

    this.connectorText = this.add.text(0, 0, '→', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '28px',
      fontStyle: 'bold',
      color: COLORS.goldText,
      stroke: '#1f1209',
      strokeThickness: 4,
    }).setOrigin(0.5);

    this.artifactSprite = this.add.image(0, 0, 'item_umbrella');

    this.artifactPlaqueText = this.add.text(0, 0, 'UMBRELLA', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '17px',
      fontStyle: 'bold',
      color: COLORS.inkDark,
    }).setOrigin(0.5);

    // Green "CATALOGED" museum wax/ink stamp
    this.stampContainer = this.add.container(0, 0).setDepth(25).setVisible(false);
    this.stampGraphics = this.add.graphics();
    this.stampText = this.add.text(0, -5, 'CATALOGED', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#e8ffef',
    }).setOrigin(0.5);
    this.stampSubText = this.add.text(0, 16, 'VERIFIED', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#b7f5ce',
    }).setOrigin(0.5);
    this.stampContainer.add([this.stampGraphics, this.stampText, this.stampSubText]);
    this.drawStampVisual();

    this.stageContainer.add([
      this.stageGraphics,
      this.ownerPipsGfx,
      this.ownerCountPlateText,
      this.connectorText,
      this.artifactSprite,
      this.artifactPlaqueText,
    ]);
  }

  private drawStampVisual(): void {
    const g = this.stampGraphics;
    g.clear();
    const w = 176;
    const h = 62;
    g.fillStyle(0x165938, 0.94);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    g.lineStyle(4, 0x7ef0ae, 1);
    g.strokeRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 6);
    g.lineStyle(1.5, 0xd4ffe6, 0.85);
    g.strokeRoundedRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 4);
  }

  private buildLockDeck(): void {
    this.deckContainer = this.add.container(0, 0).setDepth(18);
    this.lockPlaqueGfx = this.add.graphics();
    this.fulcrumGfx = this.add.graphics();
    this.trackGfx = this.add.graphics();

    const phraseStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '34px',
      fontStyle: 'bold',
      color: COLORS.creamText,
      stroke: '#1a0e07',
      strokeThickness: 4,
    };

    this.phrasePrefixText = this.add.text(0, 0, 'the', phraseStyle).setOrigin(1, 0.5);
    this.phraseStemText = this.add.text(0, 0, 'cat', { ...phraseStyle, color: '#fff6de' }).setOrigin(1, 0.5);
    this.phraseSText = this.add.text(0, 0, 's', { ...phraseStyle, color: COLORS.goldText }).setOrigin(0.5, 0.5);
    this.phraseSuffixText = this.add.text(0, 0, 'umbrella', phraseStyle).setOrigin(0, 0.5);
    this.inlineApostropheText = this.add.text(0, 0, "'", {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#ffe074',
      stroke: '#3a2007',
      strokeThickness: 5,
    }).setOrigin(0.5, 0.55);

    this.slotBeforeLabel = this.add.text(0, 0, 'BEFORE s', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: COLORS.goldText,
    }).setOrigin(0.5);

    this.slotAfterLabel = this.add.text(0, 0, 'AFTER s', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '12px',
      fontStyle: 'bold',
      color: COLORS.goldText,
    }).setOrigin(0.5);

    // Clickable slot hit zones
    this.slotBeforeZone = this.add.zone(0, 0, 110, 56).setInteractive({ useHandCursor: true });
    this.slotBeforeZone.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.roundSolved) return;
      this.setApostrophePosition('before', true);
    });

    this.slotAfterZone = this.add.zone(0, 0, 110, 56).setInteractive({ useHandCursor: true });
    this.slotAfterZone.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.roundSolved) return;
      this.setApostrophePosition('after', true);
    });

    // Left / Right brass arrow buttons
    this.leftArrowBtn = this.add.container(0, 0);
    this.leftArrowBg = this.add.graphics();
    this.leftArrowTxt = this.add.text(0, 0, '◀', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: COLORS.inkDark,
    }).setOrigin(0.5);
    this.leftArrowBtn.add([this.leftArrowBg, this.leftArrowTxt]);
    this.leftArrowBtn.setSize(48, 44).setInteractive({ useHandCursor: true });
    this.leftArrowBtn.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.roundSolved) return;
      this.setApostrophePosition('before', true);
    });

    this.rightArrowBtn = this.add.container(0, 0);
    this.rightArrowBg = this.add.graphics();
    this.rightArrowTxt = this.add.text(0, 0, '▶', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: COLORS.inkDark,
    }).setOrigin(0.5);
    this.rightArrowBtn.add([this.rightArrowBg, this.rightArrowTxt]);
    this.rightArrowBtn.setSize(48, 44).setInteractive({ useHandCursor: true });
    this.rightArrowBtn.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.roundSolved) return;
      this.setApostrophePosition('after', true);
    });

    // Draggable brass apostrophe shuttle
    this.shuttleContainer = this.add.container(0, 0);
    this.shuttleGfx = this.add.graphics();
    this.shuttleText = this.add.text(0, -1, "'", {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '30px',
      fontStyle: 'bold',
      color: COLORS.inkDark,
    }).setOrigin(0.5, 0.45);
    this.shuttleContainer.add([this.shuttleGfx, this.shuttleText]);
    this.shuttleContainer.setSize(52, 46).setInteractive({ useHandCursor: true, draggable: true });
    this.drawShuttleVisual(false);

    this.input.setDraggable(this.shuttleContainer);

    this.shuttleContainer.on('dragstart', () => {
      if (this.screen !== 'playing' || this.roundSolved) return;
      this.isDraggingShuttle = true;
      this.drawShuttleVisual(true);
    });

    this.shuttleContainer.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number) => {
      if (!this.isDraggingShuttle || this.screen !== 'playing' || this.roundSolved) return;
      const minX = this.metrics.slotBeforeX;
      const maxX = this.metrics.slotAfterX;
      const clamped = Phaser.Math.Clamp(dragX, minX, maxX);
      this.shuttleX = clamped;
      this.shuttleContainer.x = clamped;
      const mid = (minX + maxX) / 2;
      const nextPos: ApostrophePosition = clamped <= mid ? 'before' : 'after';
      if (nextPos !== this.currentPosition) {
        this.currentPosition = nextPos;
        vaultAudio.playSlide();
        this.updateInlineApostropheAndFulcrum();
      }
    });

    this.shuttleContainer.on('dragend', () => {
      if (!this.isDraggingShuttle) return;
      this.isDraggingShuttle = false;
      this.drawShuttleVisual(false);
      this.snapShuttleToPosition(this.currentPosition, true);
    });

    // Unlock & Stamp CTA button
    this.unlockBtnContainer = this.add.container(0, 0);
    this.unlockBtnBg = this.add.graphics();
    this.unlockBtnText = this.add.text(0, 0, 'UNLOCK & STAMP', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#fff8e8',
      stroke: '#0e2b1d',
      strokeThickness: 2,
    }).setOrigin(0.5);
    this.unlockBtnContainer.add([this.unlockBtnBg, this.unlockBtnText]);
    this.unlockBtnContainer.setSize(220, 48).setInteractive({ useHandCursor: true });
    this.unlockBtnContainer.on('pointerdown', () => {
      if (this.screen !== 'playing') return;
      if (this.roundSolved) {
        this.advanceToNextRound();
      } else {
        this.submitCurrentPlacement();
      }
    });

    // Feedback / Hint parchment strip
    this.feedbackBg = this.add.graphics();
    this.feedbackText = this.add.text(0, 0, '', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: COLORS.creamText,
      align: 'center',
      wordWrap: { width: 700 },
    }).setOrigin(0.5);

    this.deckContainer.add([
      this.lockPlaqueGfx,
      this.fulcrumGfx,
      this.trackGfx,
      this.slotBeforeLabel,
      this.slotAfterLabel,
      this.slotBeforeZone,
      this.slotAfterZone,
      this.leftArrowBtn,
      this.rightArrowBtn,
      this.phrasePrefixText,
      this.phraseStemText,
      this.phraseSText,
      this.phraseSuffixText,
      this.inlineApostropheText,
      this.shuttleContainer,
      this.unlockBtnContainer,
      this.feedbackBg,
      this.feedbackText,
    ]);
  }

  private drawShuttleVisual(active: boolean): void {
    const g = this.shuttleGfx;
    g.clear();
    const w = 46;
    const h = 38;
    // Shadow
    g.fillStyle(0x120904, 0.55);
    g.fillRoundedRect(-w / 2 + 2, -h / 2 + 4, w, h, 9);
    // Brass body
    g.fillStyle(active ? 0xffe08a : COLORS.brassBright, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
    g.lineStyle(2.5, active ? 0xfff8d6 : COLORS.brassDark, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
    // Inner bevel highlight
    g.lineStyle(1.2, 0xfff4cc, 0.7);
    g.strokeRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 6);
  }

  private buildTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0).setDepth(50);

    const backdrop = this.add.rectangle(0, 0, 1280, 720, 0x160c06, 0.62).setOrigin(0.5).setInteractive();
    const cardGfx = this.add.graphics();
    const crestText = this.add.text(0, 0, 'NATURAL-HISTORY LOST & FOUND', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '14px',
      fontStyle: 'bold',
      color: COLORS.goldText,
      letterSpacing: 2,
    }).setOrigin(0.5);

    const titleText = this.add.text(0, 0, 'Possessive Apostrophe Vault', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '42px',
      fontStyle: 'bold',
      color: '#fff6de',
      stroke: '#211108',
      strokeThickness: 5,
      align: 'center',
    }).setOrigin(0.5);

    const subtitleText = this.add.text(
      0,
      0,
      'Count the illustrated owners, then slide the brass apostrophe\nbefore or after the "s" to stamp each display plaque!',
      {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '17px',
        color: COLORS.creamText,
        align: 'center',
        lineSpacing: 4,
      }
    ).setOrigin(0.5);

    const rulesText = this.add.text(
      0,
      0,
      "1 Owner: cat's   •   Plural -s: cats'   •   Irregular: children's",
      {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#f5d888',
        align: 'center',
      }
    ).setOrigin(0.5);

    // Start CTA button
    const startBtn = this.add.container(0, 0);
    const startBg = this.add.graphics();
    const startTxt = this.add.text(0, 0, 'ENTER VAULT', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '22px',
      fontStyle: 'bold',
      color: '#1e1107',
    }).setOrigin(0.5);
    startBtn.add([startBg, startTxt]);
    startBtn.setSize(240, 56).setInteractive({ useHandCursor: true });
    startBtn.on('pointerdown', () => {
      this.startPlayFromTitle();
    });

    // Also allow tapping anywhere on the backdrop to start on touch/click
    backdrop.on('pointerdown', () => {
      this.startPlayFromTitle();
    });

    this.titleOverlay.add([backdrop, cardGfx, crestText, titleText, subtitleText, rulesText, startBtn]);
    this.titleOverlay.setData('parts', {
      backdrop,
      cardGfx,
      crestText,
      titleText,
      subtitleText,
      rulesText,
      startBtn,
      startBg,
      startTxt,
    });
  }

  private buildGuideOverlay(): void {
    this.guideOverlay = this.add.container(0, 0).setDepth(55).setVisible(false);

    const backdrop = this.add.rectangle(0, 0, 1280, 720, 0x120a05, 0.65).setOrigin(0.5).setInteractive();
    backdrop.on('pointerdown', () => this.toggleGuide(false));

    const cardGfx = this.add.graphics();
    const heading = this.add.text(0, 0, 'REGISTRAR APOSTROPHE GUIDE', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '22px',
      fontStyle: 'bold',
      color: COLORS.goldText,
    }).setOrigin(0.5);

    const body = this.add.text(
      0,
      0,
      "1. Singular (1 owner): Add 's  →  the cat's umbrella\n\n" +
        "2. Regular Plural (2+ ending in -s): Add ' after s  →  the cats' scarf\n\n" +
        "3. Irregular Plural (2+ NOT ending in -s): Add 's  →  the children's glass, the geese's hat",
      {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '16px',
        color: COLORS.creamText,
        align: 'left',
        lineSpacing: 4,
      }
    ).setOrigin(0.5);

    const closeBtn = this.add.container(0, 0);
    const closeBg = this.add.graphics();
    const closeTxt = this.add.text(0, 0, 'GOT IT', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '17px',
      fontStyle: 'bold',
      color: COLORS.inkDark,
    }).setOrigin(0.5);
    closeBtn.add([closeBg, closeTxt]);
    closeBtn.setSize(150, 46).setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => {
      vaultAudio.playButton();
      this.toggleGuide(false);
    });

    this.guideOverlay.add([backdrop, cardGfx, heading, body, closeBtn]);
    this.guideOverlay.setData('parts', { backdrop, cardGfx, heading, body, closeBtn, closeBg });
  }

  private buildCompleteOverlay(): void {
    this.completeOverlay = this.add.container(0, 0).setDepth(52).setVisible(false);

    const backdrop = this.add.rectangle(0, 0, 1280, 720, 0x160c06, 0.72).setOrigin(0.5).setInteractive();
    const cardGfx = this.add.graphics();
    const badgeText = this.add.text(0, 0, 'MASTER REGISTRAR', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#7ef0ae',
      letterSpacing: 2,
    }).setOrigin(0.5);

    const heading = this.add.text(0, 0, 'Vault Catalog Complete!', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '36px',
      fontStyle: 'bold',
      color: '#fff6de',
      stroke: '#1e1007',
      strokeThickness: 4,
    }).setOrigin(0.5);

    const statsText = this.add.text(0, 0, '', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '19px',
      fontStyle: 'bold',
      color: COLORS.goldText,
      align: 'center',
      lineSpacing: 6,
    }).setOrigin(0.5);

    const summaryText = this.add.text(
      0,
      0,
      "Rules Mastered:\nSingular → cat's   •   Plural -s → cats'   •   Irregular → children's, geese's, mice's",
      {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        color: COLORS.creamText,
        align: 'center',
        lineSpacing: 5,
      }
    ).setOrigin(0.5);

    const replayBtn = this.add.container(0, 0);
    const replayBg = this.add.graphics();
    const replayTxt = this.add.text(0, 0, 'PLAY AGAIN', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '20px',
      fontStyle: 'bold',
      color: '#1e1107',
    }).setOrigin(0.5);
    replayBtn.add([replayBg, replayTxt]);
    replayBtn.setSize(220, 54).setInteractive({ useHandCursor: true });
    replayBtn.on('pointerdown', () => {
      this.restartVault();
    });

    this.completeOverlay.add([backdrop, cardGfx, badgeText, heading, statsText, summaryText, replayBtn]);
    this.completeOverlay.setData('parts', {
      backdrop,
      cardGfx,
      badgeText,
      heading,
      statsText,
      summaryText,
      replayBtn,
      replayBg,
    });
  }

  private bindInputs(): void {
    this.onKeyDownBound = (ev: KeyboardEvent) => {
      if (this.guideOpen) {
        if (ev.key === 'Escape' || ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          this.toggleGuide(false);
        }
        return;
      }

      if (this.screen === 'title') {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          this.startPlayFromTitle();
        }
        return;
      }

      if (this.screen === 'gameover') {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          this.restartVault();
        }
        return;
      }

      if (this.screen === 'playing') {
        if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
          ev.preventDefault();
          if (!this.roundSolved) this.setApostrophePosition('before', true);
        } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
          ev.preventDefault();
          if (!this.roundSolved) this.setApostrophePosition('after', true);
        } else if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          if (this.roundSolved) {
            this.advanceToNextRound();
          } else {
            this.submitCurrentPlacement();
          }
        } else if (ev.key === 'm' || ev.key === 'M') {
          const muted = vaultAudio.toggleMute();
          this.muteBtnText.setText(muted ? 'OFF' : 'SFX');
          this.drawHeaderButtons();
        }
      }
    };
    window.addEventListener('keydown', this.onKeyDownBound);
  }

  public startPlayFromTitle(): void {
    if (this.screen !== 'title') return;
    vaultAudio.unlockAndStart();
    vaultAudio.playButton();
    this.screen = 'playing';
    this.syncVisibility();
    this.layoutAll();
  }

  public restartVault(): void {
    vaultAudio.unlockAndStart();
    vaultAudio.playButton();
    if (this.advancingTimer) {
      this.advancingTimer.remove(false);
      this.advancingTimer = null;
    }
    this.roundIndex = 0;
    this.score = 0;
    this.firstTryCount = 0;
    this.attemptsOnRound = 0;
    this.roundSolved = false;
    this.screen = 'playing';
    this.loadRound(0, false);
    this.syncVisibility();
    this.layoutAll();
  }

  private toggleGuide(force?: boolean): void {
    this.guideOpen = force !== undefined ? force : !this.guideOpen;
    this.guideOverlay.setVisible(this.guideOpen);
    if (this.guideOpen) {
      this.layoutGuideOverlay();
    }
  }

  private syncVisibility(): void {
    const isPlaying = this.screen === 'playing';
    this.titleOverlay.setVisible(this.screen === 'title');
    this.completeOverlay.setVisible(this.screen === 'gameover');
    this.headerContainer.setVisible(isPlaying || this.screen === 'gameover');
    this.stageContainer.setVisible(isPlaying || this.screen === 'gameover');
    this.deckContainer.setVisible(isPlaying);
    this.stampContainer.setVisible(isPlaying && this.roundSolved);
  }

  private getCurrentRound(): RoundData {
    return ROUNDS[Phaser.Math.Clamp(this.roundIndex, 0, ROUNDS.length - 1)];
  }

  private loadRound(index: number, animateIn: boolean): void {
    this.roundIndex = index;
    const round = this.getCurrentRound();
    this.attemptsOnRound = 0;
    this.roundSolved = false;
    this.currentPosition = round.initialPosition;
    this.feedbackTone = 'neutral';
    this.feedbackMessage = this.isTouchDevice
      ? 'Count the owners, slide the apostrophe before or after the "s", then tap Unlock.'
      : 'Count the owners, slide the apostrophe (◀ / ▶ or drag), then press Unlock & Stamp.';

    // Clear old owner sprites
    for (const spr of this.ownerSprites) {
      spr.destroy();
    }
    this.ownerSprites = [];
    this.ownerBaseYs = [];

    // Create 1, 2, or 3 owner sprites
    for (let i = 0; i < round.ownerCount; i++) {
      const spr = this.add.image(0, 0, round.ownerSprite);
      // Subtle tint variation for groups so each individual stands out warmly
      if (round.ownerCount > 1 && i === 1) {
        spr.setTint(0xf6efe2);
      } else if (round.ownerCount > 2 && i === 2) {
        spr.setTint(0xefe4d2);
      }
      this.stageContainer.add(spr);
      this.ownerSprites.push(spr);
      this.ownerBaseYs.push(0);
    }

    // Update artifact & texts
    this.artifactSprite.setTexture(round.artifactSprite);
    this.ownerCountPlateText.setText(round.ownerCountLabel);
    this.artifactPlaqueText.setText(round.artifactPlaque);
    this.phraseStemText.setText(round.baseBeforeS);
    this.phraseSuffixText.setText(round.artifactName);
    this.unlockBtnText.setText('UNLOCK & STAMP');
    this.stampContainer.setVisible(false);

    this.updateHeaderTexts();
    this.layoutExhibitStage();
    this.layoutLockDeck();
    this.snapShuttleToPosition(this.currentPosition, false);

    if (animateIn) {
      this.stageContainer.setAlpha(0);
      this.tweens.add({
        targets: this.stageContainer,
        alpha: 1,
        duration: 240,
        ease: 'Quad.easeOut',
      });
    }
  }

  public setApostrophePosition(pos: ApostrophePosition, playSound: boolean): void {
    if (this.screen !== 'playing' || this.roundSolved) return;
    const changed = this.currentPosition !== pos;
    this.currentPosition = pos;
    if (changed && playSound) {
      vaultAudio.playSlide();
    }
    this.snapShuttleToPosition(pos, true);
    this.updateInlineApostropheAndFulcrum();
  }

  private snapShuttleToPosition(pos: ApostrophePosition, animated: boolean): void {
    const targetX = pos === 'before' ? this.metrics.slotBeforeX : this.metrics.slotAfterX;
    this.tweens.killTweensOf(this.shuttleContainer);
    if (animated) {
      this.tweens.add({
        targets: this.shuttleContainer,
        x: targetX,
        duration: 130,
        ease: 'Back.easeOut',
        onUpdate: () => {
          this.shuttleX = this.shuttleContainer.x;
        },
        onComplete: () => {
          this.shuttleX = targetX;
        },
      });
    } else {
      this.shuttleX = targetX;
      this.shuttleContainer.x = targetX;
    }
    this.updateInlineApostropheAndFulcrum();
    this.drawTrackAndSlots();
  }

  private updateInlineApostropheAndFulcrum(): void {
    const sBounds = this.phraseSText.getBounds();
    const beforeX = sBounds.left - 2;
    const afterX = sBounds.right + 4;
    const targetAposX = this.currentPosition === 'before' ? beforeX : afterX;
    this.inlineApostropheText.setPosition(targetAposX, this.phraseSText.y - 2);
    this.targetFulcrumAngle = this.roundSolved ? 0 : this.currentPosition === 'before' ? -0.11 : 0.11;
  }

  public submitCurrentPlacement(): void {
    if (this.screen !== 'playing' || this.roundSolved) return;
    vaultAudio.unlockAndStart();

    const round = this.getCurrentRound();
    this.attemptsOnRound += 1;

    if (this.currentPosition === round.correctPosition) {
      // Correct!
      this.roundSolved = true;
      const firstTry = this.attemptsOnRound === 1;
      if (firstTry) {
        this.firstTryCount += 1;
        this.score += 100;
      } else {
        this.score += 60;
      }

      vaultAudio.playCorrect();
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(18);
      }

      this.feedbackTone = 'success';
      this.feedbackMessage = `✓ ${round.successNote}`;
      this.unlockBtnText.setText(this.roundIndex < ROUNDS.length - 1 ? 'NEXT ARTIFACT →' : 'FINISH CATALOG →');
      this.targetFulcrumAngle = 0;

      this.updateHeaderTexts();
      this.drawLockPlaque();
      this.drawFeedbackStrip();
      this.drawUnlockButton();
      this.playStampAnimation();
      this.spawnGoldenSparkles(
        this.metrics.vitrineRect.centerX,
        this.metrics.vitrineRect.centerY,
        24
      );

      // Auto-advance after readable pause
      this.advancingTimer = this.time.delayedCall(1850, () => {
        if (this.screen === 'playing' && this.roundSolved) {
          this.advanceToNextRound();
        }
      });
    } else {
      // Wrong placement: soft brass chime + gentle nudge + helpful hint
      vaultAudio.playError();
      const chosenWord = formatPossessiveWord(round.baseBeforeS, this.currentPosition);
      this.feedbackTone = 'error';
      this.feedbackMessage = `Not quite "${chosenWord}" — ${round.wrongHint}`;
      this.drawLockPlaque();
      this.drawFeedbackStrip();

      // Gentle horizontal shake on the brass lock deck
      this.tweens.killTweensOf(this.deckContainer);
      this.deckContainer.x = 0;
      this.tweens.add({
        targets: this.deckContainer,
        x: { from: -8, to: 8 },
        duration: 55,
        yoyo: true,
        repeat: 2,
        ease: 'Sine.easeInOut',
        onComplete: () => {
          this.deckContainer.x = 0;
        },
      });
    }
  }

  private playStampAnimation(): void {
    const vr = this.metrics.vitrineRect;
    this.stampContainer.setVisible(true);
    this.stampContainer.setPosition(vr.centerX, vr.centerY - 8);
    this.stampContainer.setAngle(-11);
    this.stampContainer.setScale(1.85);
    this.stampContainer.setAlpha(0.1);

    this.tweens.killTweensOf(this.stampContainer);
    this.tweens.add({
      targets: this.stampContainer,
      scale: this.metrics.compact ? 0.78 : 1.0,
      alpha: 1,
      duration: 210,
      ease: 'Back.easeOut',
    });
  }

  private spawnGoldenSparkles(x: number, y: number, count: number): void {
    const palette = [0xf7d87c, 0x6ef2a8, 0xfff5d6, 0xd9a84e];
    for (let i = 0; i < count; i++) {
      const ang = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const spd = Phaser.Math.FloatBetween(55, 190);
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        life: 0,
        maxLife: Phaser.Math.FloatBetween(0.45, 0.9),
        size: Phaser.Math.FloatBetween(3, 6.5),
        color: palette[i % palette.length],
      });
    }
  }

  private advanceToNextRound(): void {
    if (this.advancingTimer) {
      this.advancingTimer.remove(false);
      this.advancingTimer = null;
    }
    if (this.roundIndex + 1 >= ROUNDS.length) {
      this.showCompleteScreen();
    } else {
      this.loadRound(this.roundIndex + 1, true);
    }
  }

  private showCompleteScreen(): void {
    this.screen = 'gameover';
    vaultAudio.playComplete();
    this.syncVisibility();
    this.layoutCompleteOverlay();
  }

  // =========================================================================
  // RESPONSIVE LAYOUT & DRAWING
  // =========================================================================

  private layoutAll(): void {
    this.layoutBackground();
    this.layoutHeader();
    this.layoutExhibitStage();
    this.layoutLockDeck();
    this.layoutTitleOverlay();
    this.layoutGuideOverlay();
    this.layoutCompleteOverlay();
  }

  private layoutBackground(): void {
    const { w, h } = this.metrics;
    this.bgImage.setPosition(w / 2, h / 2);
    const scale = Math.max(w / this.bgImage.width, h / this.bgImage.height);
    this.bgImage.setScale(scale);

    // Subtle warm darkening wash so foreground exhibits & brass plaques pop
    const g = this.bgVignette;
    g.clear();
    g.fillStyle(0x1b0f08, 0.36);
    g.fillRect(0, 0, w, h);
    // Darker top and bottom gallery strips
    g.fillStyle(0x140b06, 0.42);
    g.fillRect(0, 0, w, this.metrics.headerH + 8);
    g.fillRect(0, this.metrics.deckTop - 8, w, h - this.metrics.deckTop + 8);
  }

  private layoutHeader(): void {
    const { w, headerH, compact } = this.metrics;
    const g = this.headerBg;
    g.clear();
    g.fillStyle(COLORS.mahoganyDark, 0.94);
    g.fillRect(0, 0, w, headerH);
    g.lineStyle(2, COLORS.brassMid, 0.95);
    g.beginPath();
    g.moveTo(0, headerH - 1);
    g.lineTo(w, headerH - 1);
    g.strokePath();

    const showTitle = w >= 860;
    this.headerTitleText.setVisible(showTitle);
    this.headerTitleText.setFontSize(compact ? '15px' : '18px');
    this.headerTitleText.setPosition(20, headerH / 2);

    // Progress center block
    const progX = showTitle ? w * 0.5 : Math.max(120, w * 0.32);
    this.progressLabel.setFontSize(compact ? '13px' : '15px');
    this.progressLabel.setPosition(progX, compact ? headerH * 0.32 : headerH * 0.33);
    this.drawProgressPips(progX, compact ? headerH * 0.72 : headerH * 0.72);

    // Right controls: Mute, Guide, Score
    const rightMargin = 14;
    this.muteBtnContainer.setPosition(w - rightMargin - 24, headerH / 2);
    this.guideBtnContainer.setPosition(w - rightMargin - 76, headerH / 2);

    const scoreW = compact ? 98 : 118;
    const scoreX = w - rightMargin - 106 - scoreW / 2;
    this.scoreBadgeBg.clear();
    this.scoreBadgeBg.fillStyle(COLORS.mahoganyMid, 1);
    this.scoreBadgeBg.fillRoundedRect(scoreX - scoreW / 2, headerH / 2 - 16, scoreW, 32, 6);
    this.scoreBadgeBg.lineStyle(1.5, COLORS.brassMid, 0.9);
    this.scoreBadgeBg.strokeRoundedRect(scoreX - scoreW / 2, headerH / 2 - 16, scoreW, 32, 6);
    this.scoreText.setFontSize(compact ? '13px' : '15px');
    this.scoreText.setPosition(scoreX, headerH / 2);

    this.drawHeaderButtons();
    this.updateHeaderTexts();
  }

  private drawHeaderButtons(): void {
    const drawSmallBtn = (g: Phaser.GameObjects.Graphics, w: number, h: number, active: boolean) => {
      g.clear();
      g.fillStyle(active ? COLORS.emeraldMid : COLORS.mahoganyMid, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      g.lineStyle(1.8, COLORS.brassMid, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
    };
    drawSmallBtn(this.guideBtnBg, 38, 34, this.guideOpen);
    drawSmallBtn(this.muteBtnBg, 44, 34, !vaultAudio.isMuted());
  }

  private drawProgressPips(centerX: number, y: number): void {
    const g = this.progressPipsGfx;
    g.clear();
    const total = ROUNDS.length;
    const spacing = this.metrics.compact ? 14 : 18;
    const startX = centerX - ((total - 1) * spacing) / 2;
    for (let i = 0; i < total; i++) {
      const px = startX + i * spacing;
      const done = i < this.roundIndex || (i === this.roundIndex && this.roundSolved);
      const current = i === this.roundIndex && !this.roundSolved;
      if (done) {
        g.fillStyle(COLORS.emeraldBright, 1);
        g.fillCircle(px, y, 5.2);
        g.lineStyle(1.2, 0xd4ffe6, 0.9);
        g.strokeCircle(px, y, 5.2);
      } else if (current) {
        g.fillStyle(COLORS.brassBright, 1);
        g.fillCircle(px, y, 5.8);
        g.lineStyle(1.5, 0xffffff, 0.9);
        g.strokeCircle(px, y, 5.8);
      } else {
        g.fillStyle(COLORS.mahoganyLight, 0.9);
        g.fillCircle(px, y, 4.2);
        g.lineStyle(1, COLORS.brassDark, 0.8);
        g.strokeCircle(px, y, 4.2);
      }
    }
  }

  private updateHeaderTexts(): void {
    const shownIndex = Math.min(this.roundIndex + 1, ROUNDS.length);
    this.progressLabel.setText(`Artifact ${shownIndex} / ${ROUNDS.length}`);
    this.scoreText.setText(`SCORE: ${this.score}`);
    if (this.metrics) {
      const showTitle = this.metrics.w >= 860;
      const progX = showTitle ? this.metrics.w * 0.5 : Math.max(120, this.metrics.w * 0.32);
      this.drawProgressPips(progX, this.metrics.headerH * 0.72);
    }
  }

  private layoutExhibitStage(): void {
    const { pedestalRect: pr, vitrineRect: vr, compact } = this.metrics;
    const round = this.getCurrentRound();
    const g = this.stageGraphics;
    g.clear();

    // --- LEFT: OWNER PEDESTAL CASE ---
    const plateH = compact ? 32 : 42;
    const innerTop = pr.y + 8;
    const floorY = pr.bottom - plateH - 10;

    // Outer mahogany frame
    g.fillStyle(COLORS.mahoganyDark, 0.88);
    g.fillRoundedRect(pr.x, pr.y, pr.width, pr.height, 14);
    g.lineStyle(3, COLORS.brassMid, 0.95);
    g.strokeRoundedRect(pr.x, pr.y, pr.width, pr.height, 14);

    // Emerald velvet backdrop behind owners
    g.fillStyle(COLORS.emeraldDeep, 0.92);
    g.fillRoundedRect(pr.x + 8, innerTop, pr.width - 16, floorY - innerTop + 6, 10);
    g.lineStyle(1.5, COLORS.brassDark, 0.7);
    g.strokeRoundedRect(pr.x + 8, innerTop, pr.width - 16, floorY - innerTop + 6, 10);

    // Warm overhead gallery spotlight cone
    g.fillStyle(0xfbe5a2, 0.08);
    g.fillTriangle(
      pr.centerX,
      innerTop,
      pr.x + 24,
      floorY,
      pr.right - 24,
      floorY
    );

    // Polished mahogany shelf floor
    g.fillStyle(COLORS.mahoganyLight, 1);
    g.fillRect(pr.x + 8, floorY - 4, pr.width - 16, 10);
    g.lineStyle(1.5, COLORS.brassBright, 0.7);
    g.lineBetween(pr.x + 8, floorY - 4, pr.right - 8, floorY - 4);

    // Brass owner count plaque at bottom of pedestal
    const countPlateW = Math.min(pr.width - 36, compact ? 185 : 230);
    const countPlateY = pr.bottom - plateH / 2 - 4;
    g.fillStyle(COLORS.brassBright, 1);
    g.fillRoundedRect(pr.centerX - countPlateW / 2, countPlateY - plateH / 2 + 2, countPlateW, plateH - 4, 7);
    g.lineStyle(2, COLORS.brassDark, 1);
    g.strokeRoundedRect(pr.centerX - countPlateW / 2, countPlateY - plateH / 2 + 2, countPlateW, plateH - 4, 7);

    this.ownerCountPlateText.setFontSize(compact ? '15px' : '19px');
    this.ownerCountPlateText.setPosition(pr.centerX, countPlateY);

    // Count pips next to label (instant visual count!)
    const pg = this.ownerPipsGfx;
    pg.clear();
    const pipY = innerTop + (compact ? 14 : 18);
    const pipSpacing = 18;
    const pipStartX = pr.centerX - ((round.ownerCount - 1) * pipSpacing) / 2;
    for (let i = 0; i < round.ownerCount; i++) {
      pg.fillStyle(COLORS.brassBright, 1);
      pg.fillCircle(pipStartX + i * pipSpacing, pipY, 5.5);
      pg.lineStyle(1.5, COLORS.mahoganyDark, 0.9);
      pg.strokeCircle(pipStartX + i * pipSpacing, pipY, 5.5);
    }

    // Position 1, 2, or 3 owner sprites cleanly on the velvet floor using exact opaque bounds
    const bounds = SPRITE_BOUNDS[round.ownerSprite];
    const ow = bounds.bbox[2] - bounds.bbox[0];
    const oh = bounds.bbox[3] - bounds.bbox[1];
    const ocx = (bounds.bbox[0] + bounds.bbox[2]) / 2;
    const oy1 = bounds.bbox[3];

    const availW = pr.width - 36;
    const availH = Math.max(60, floorY - (pipY + 14) - 8);
    const slotW = availW / round.ownerCount;
    const targetScale = Math.min((slotW * 0.88) / ow, (availH * 0.94) / oh);

    for (let i = 0; i < this.ownerSprites.length; i++) {
      const spr = this.ownerSprites[i];
      spr.setOrigin(ocx / bounds.w, oy1 / bounds.h);
      spr.setScale(targetScale);
      const cx = pr.x + 18 + slotW * (i + 0.5);
      const baseY = floorY - 2;
      spr.setPosition(cx, baseY);
      this.ownerBaseYs[i] = baseY;

      // Ground shadow under each owner
      g.fillStyle(0x0c0704, 0.35);
      g.fillEllipse(cx, floorY, Math.min(slotW * 0.56, ow * targetScale * 0.72), 10);
    }

    // --- CONNECTOR ARROW ---
    this.connectorText.setFontSize(compact ? '22px' : '28px');
    this.connectorText.setPosition((pr.right + vr.x) / 2, pr.centerY - 8);

    // --- RIGHT: GLASS DISPLAY CASE (VITRINE) ---
    const vitFloorY = vr.bottom - plateH - 10;

    // Outer mahogany cabinet
    g.fillStyle(COLORS.mahoganyDark, 0.88);
    g.fillRoundedRect(vr.x, vr.y, vr.width, vr.height, 14);
    g.lineStyle(3, COLORS.brassMid, 0.95);
    g.strokeRoundedRect(vr.x, vr.y, vr.width, vr.height, 14);

    // Burgundy velvet display backing
    g.fillStyle(COLORS.burgundyDeep, 0.92);
    g.fillRoundedRect(vr.x + 8, innerTop, vr.width - 16, vitFloorY - innerTop + 6, 10);
    g.lineStyle(1.5, COLORS.brassDark, 0.75);
    g.strokeRoundedRect(vr.x + 8, innerTop, vr.width - 16, vitFloorY - innerTop + 6, 10);

    // Warm golden glow behind artifact
    const artCenterY = (innerTop + vitFloorY) / 2;
    g.fillStyle(0xf8de95, 0.12);
    g.fillCircle(vr.centerX, artCenterY, Math.min(vr.width, vitFloorY - innerTop) * 0.36);

    // Glass vitrine diagonal reflection sheen
    g.fillStyle(0xffffff, 0.06);
    g.fillPoints([
      new Phaser.Math.Vector2(vr.x + 16, innerTop + 6),
      new Phaser.Math.Vector2(vr.x + 56, innerTop + 6),
      new Phaser.Math.Vector2(vr.x + 26, vitFloorY - 4),
      new Phaser.Math.Vector2(vr.x + 12, vitFloorY - 4),
    ], true);

    // Velvet cushion under artifact
    g.fillStyle(COLORS.burgundyMid, 1);
    g.fillRoundedRect(vr.centerX - vr.width * 0.32, vitFloorY - 8, vr.width * 0.64, 14, 6);
    g.lineStyle(1.5, COLORS.brassMid, 0.85);
    g.strokeRoundedRect(vr.centerX - vr.width * 0.32, vitFloorY - 8, vr.width * 0.64, 14, 6);

    // Artifact brass name plaque
    const artPlateW = Math.min(vr.width - 28, compact ? 165 : 210);
    const artPlateY = vr.bottom - plateH / 2 - 4;
    g.fillStyle(COLORS.parchment, 1);
    g.fillRoundedRect(vr.centerX - artPlateW / 2, artPlateY - plateH / 2 + 2, artPlateW, plateH - 4, 7);
    g.lineStyle(2, COLORS.brassDark, 1);
    g.strokeRoundedRect(vr.centerX - artPlateW / 2, artPlateY - plateH / 2 + 2, artPlateW, plateH - 4, 7);

    this.artifactPlaqueText.setFontSize(compact ? '13px' : '16px');
    this.artifactPlaqueText.setPosition(vr.centerX, artPlateY);

    // Position artifact sprite cleanly centered inside the glass case
    const ab = SPRITE_BOUNDS[round.artifactSprite];
    const aow = ab.bbox[2] - ab.bbox[0];
    const aoh = ab.bbox[3] - ab.bbox[1];
    const aocx = (ab.bbox[0] + ab.bbox[2]) / 2;
    const aocy = (ab.bbox[1] + ab.bbox[3]) / 2;
    const artAvailW = vr.width - 42;
    const artAvailH = Math.max(54, vitFloorY - innerTop - 28);
    const artScale = Math.min((artAvailW * 0.84) / aow, (artAvailH * 0.84) / aoh);

    this.artifactSprite.setOrigin(aocx / ab.w, aocy / ab.h);
    this.artifactSprite.setScale(artScale);
    this.artifactBaseY = artCenterY - 2;
    this.artifactSprite.setPosition(vr.centerX, this.artifactBaseY);

    if (this.roundSolved) {
      this.stampContainer.setPosition(vr.centerX, vr.centerY - 8);
      this.stampContainer.setScale(compact ? 0.78 : 1.0);
    }
  }

  private layoutLockDeck(): void {
    const { lockCenterX, deckTop, lockW, lockH, compact, trackY, slotBeforeX, slotAfterX } = this.metrics;

    // 1. Phrase typography row
    const phraseY = deckTop + (compact ? 80 : 102);
    const phraseSize = compact ? (this.metrics.w < 680 ? 22 : 25) : (this.metrics.w < 780 ? 28 : 34);
    const fontStr = `${phraseSize}px`;

    this.phrasePrefixText.setFontSize(fontStr);
    this.phraseStemText.setFontSize(fontStr);
    this.phraseSText.setFontSize(fontStr);
    this.phraseSuffixText.setFontSize(fontStr);
    this.inlineApostropheText.setFontSize(`${Math.round(phraseSize * 1.18)}px`);

    // Measure phrase segments to center the entire ownership phrase cleanly
    const sp = compact ? 9 : 13;
    const aposGap = compact ? 5 : 7;
    const wPrefix = this.phrasePrefixText.width;
    const wStem = this.phraseStemText.width;
    const wS = this.phraseSText.width;
    const wSuffix = this.phraseSuffixText.width;
    const totalPhraseW = wPrefix + sp + wStem + aposGap + wS + aposGap + sp + wSuffix;

    const btnW = compact ? 182 : 224;
    const btnH = compact ? 42 : 46;
    const contentCenterX = compact ? lockCenterX - btnW * 0.52 : lockCenterX;

    const startX = contentCenterX - totalPhraseW / 2;
    const prefixRightX = startX + wPrefix;
    const stemRightX = prefixRightX + sp + wStem;
    const sCenterX = stemRightX + aposGap + wS / 2;
    const suffixLeftX = sCenterX + wS / 2 + aposGap + sp;

    this.phrasePrefixText.setPosition(prefixRightX, phraseY);
    this.phraseStemText.setPosition(stemRightX, phraseY);
    this.phraseSText.setPosition(sCenterX, phraseY);
    this.phraseSuffixText.setPosition(suffixLeftX, phraseY);

    // Align the brass slider track directly over the center of the 's' (clamped safely inside plaque)
    const halfSpan = compact ? 50 : 68;
    const minTrackX = lockCenterX - lockW / 2 + halfSpan + 74;
    const maxTrackX = compact ? lockCenterX + lockW / 2 - btnW - halfSpan - 82 : lockCenterX + lockW / 2 - halfSpan - 74;
    const safeTrackCenterX = Phaser.Math.Clamp(sCenterX, minTrackX, Math.max(minTrackX, maxTrackX));
    this.metrics.slotBeforeX = safeTrackCenterX - halfSpan;
    this.metrics.slotAfterX = safeTrackCenterX + halfSpan;

    // Position interactive track labels, zones, and arrow buttons
    const curBeforeX = this.metrics.slotBeforeX;
    const curAfterX = this.metrics.slotAfterX;

    this.slotBeforeLabel.setFontSize(compact ? '10px' : '12px');
    this.slotAfterLabel.setFontSize(compact ? '10px' : '12px');
    this.slotBeforeLabel.setPosition(curBeforeX, trackY - (compact ? 25 : 27));
    this.slotAfterLabel.setPosition(curAfterX, trackY - (compact ? 25 : 27));

    this.slotBeforeZone.setPosition(curBeforeX, trackY);
    this.slotAfterZone.setPosition(curAfterX, trackY);

    const arrowOffset = halfSpan + (compact ? 48 : 60);
    this.leftArrowBtn.setPosition(safeTrackCenterX - arrowOffset, trackY);
    this.rightArrowBtn.setPosition(safeTrackCenterX + arrowOffset, trackY);
    this.drawArrowButton(this.leftArrowBg);
    this.drawArrowButton(this.rightArrowBg);

    this.shuttleContainer.setPosition(
      this.currentPosition === 'before' ? curBeforeX : curAfterX,
      trackY
    );
    this.shuttleX = this.shuttleContainer.x;

    // Unlock button + Feedback banner placement
    const btnY = deckTop + lockH - (compact ? 26 : 33);
    const fbY = deckTop + (compact ? 94 : 144);

    if (compact) {
      const btnX = lockCenterX + lockW / 2 - btnW / 2 - 14;
      this.unlockBtnContainer.setPosition(btnX, deckTop + 50);
      this.unlockBtnContainer.setSize(btnW, btnH);
      this.unlockBtnText.setFontSize('15px');
      this.feedbackText.setFontSize('13px');
      this.feedbackText.setWordWrapWidth(lockW - 36);
      this.feedbackText.setPosition(lockCenterX, deckTop + lockH - 22);
    } else {
      this.unlockBtnContainer.setPosition(lockCenterX, btnY);
      this.unlockBtnContainer.setSize(btnW, btnH);
      this.unlockBtnText.setFontSize('18px');
      this.feedbackText.setFontSize('15px');
      this.feedbackText.setWordWrapWidth(lockW - 56);
      this.feedbackText.setPosition(lockCenterX, fbY);
    }

    this.drawLockPlaque();
    this.drawTrackAndSlots();
    this.drawUnlockButton();
    this.drawFeedbackStrip();
    this.updateInlineApostropheAndFulcrum();
    this.drawFulcrum();

    // Suppress unused local lints
    void slotBeforeX;
    void slotAfterX;
  }

  private drawArrowButton(g: Phaser.GameObjects.Graphics): void {
    g.clear();
    const w = 40;
    const h = 34;
    g.fillStyle(COLORS.brassMid, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    g.lineStyle(2, COLORS.brassBright, 0.9);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
  }

  private drawLockPlaque(): void {
    const { lockCenterX, deckTop, lockW, lockH } = this.metrics;
    const g = this.lockPlaqueGfx;
    g.clear();

    const x = lockCenterX - lockW / 2;
    const y = deckTop;
    const borderCol =
      this.feedbackTone === 'success'
        ? COLORS.emeraldBright
        : this.feedbackTone === 'error'
          ? COLORS.amberWarn
          : COLORS.brassMid;

    // Outer mahogany lock deck
    g.fillStyle(COLORS.mahoganyDark, 0.95);
    g.fillRoundedRect(x, y, lockW, lockH, 16);
    g.lineStyle(3, borderCol, 1);
    g.strokeRoundedRect(x, y, lockW, lockH, 16);

    // Inner decorative brass trim
    g.lineStyle(1, COLORS.brassDark, 0.65);
    g.strokeRoundedRect(x + 7, y + 7, lockW - 14, lockH - 14, 11);

    // Corner brass rivets
    const rivets = [
      [x + 16, y + 16],
      [x + lockW - 16, y + 16],
      [x + 16, y + lockH - 16],
      [x + lockW - 16, y + lockH - 16],
    ];
    for (const [rx, ry] of rivets) {
      g.fillStyle(COLORS.brassBright, 1);
      g.fillCircle(rx, ry, 4);
      g.lineStyle(1, COLORS.brassDark, 1);
      g.strokeCircle(rx, ry, 4);
    }
  }

  private drawTrackAndSlots(): void {
    const { slotBeforeX, slotAfterX, trackY } = this.metrics;
    const g = this.trackGfx;
    g.clear();

    const trackLeft = slotBeforeX - 24;
    const trackRight = slotAfterX + 24;
    const trackW = trackRight - trackLeft;

    // Recessed brass rail
    g.fillStyle(0x140b06, 0.95);
    g.fillRoundedRect(trackLeft, trackY - 10, trackW, 20, 10);
    g.lineStyle(2, COLORS.brassMid, 0.9);
    g.strokeRoundedRect(trackLeft, trackY - 10, trackW, 20, 10);

    // Left & Right detent sockets
    const drawSocket = (sx: number, selected: boolean) => {
      g.fillStyle(selected ? COLORS.brassBright : COLORS.mahoganyLight, 1);
      g.fillCircle(sx, trackY, selected ? 8 : 6);
      g.lineStyle(1.5, COLORS.brassBright, selected ? 1 : 0.6);
      g.strokeCircle(sx, trackY, selected ? 8 : 6);
    };
    drawSocket(slotBeforeX, this.currentPosition === 'before');
    drawSocket(slotAfterX, this.currentPosition === 'after');
  }

  private drawFulcrum(): void {
    const { slotBeforeX, slotAfterX, trackY, compact } = this.metrics;
    const g = this.fulcrumGfx;
    g.clear();
    if (compact) return;

    const cx = (slotBeforeX + slotAfterX) / 2;
    const baseY = trackY + 25;
    const beamHalf = 56;
    const dx = Math.cos(this.fulcrumAngle) * beamHalf;
    const dy = Math.sin(this.fulcrumAngle) * beamHalf;

    // Fulcrum triangle pivot
    g.fillStyle(this.roundSolved ? COLORS.emeraldBright : COLORS.brassMid, 1);
    g.fillTriangle(cx, baseY - 6, cx - 7, baseY + 4, cx + 7, baseY + 4);

    // Balance scale beam
    g.lineStyle(2.5, this.roundSolved ? COLORS.emeraldBright : COLORS.brassBright, 0.85);
    g.lineBetween(cx - dx, baseY - 5 - dy, cx + dx, baseY - 5 + dy);
  }

  private drawUnlockButton(): void {
    const g = this.unlockBtnBg;
    g.clear();
    const w = this.unlockBtnContainer.width || 224;
    const h = this.unlockBtnContainer.height || 46;
    const fillCol = this.roundSolved ? COLORS.brassMid : COLORS.emeraldMid;
    const strokeCol = this.roundSolved ? COLORS.brassBright : COLORS.emeraldBright;

    g.fillStyle(0x120904, 0.5);
    g.fillRoundedRect(-w / 2 + 2, -h / 2 + 4, w, h, 10);
    g.fillStyle(fillCol, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    g.lineStyle(2.5, strokeCol, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
  }

  private drawFeedbackStrip(): void {
    const { lockCenterX, lockW, compact } = this.metrics;
    this.feedbackText.setText(this.feedbackMessage);

    const g = this.feedbackBg;
    g.clear();

    const stripW = lockW - (compact ? 28 : 44);
    const stripH = compact ? 30 : 38;
    const y = this.feedbackText.y;

    const bgCol =
      this.feedbackTone === 'success'
        ? COLORS.emeraldDeep
        : this.feedbackTone === 'error'
          ? 0x4d2a0d
          : 0x301b10;
    const borderCol =
      this.feedbackTone === 'success'
        ? COLORS.emeraldBright
        : this.feedbackTone === 'error'
          ? COLORS.amberWarn
          : COLORS.brassDark;

    g.fillStyle(bgCol, 0.94);
    g.fillRoundedRect(lockCenterX - stripW / 2, y - stripH / 2, stripW, stripH, 8);
    g.lineStyle(1.5, borderCol, 0.95);
    g.strokeRoundedRect(lockCenterX - stripW / 2, y - stripH / 2, stripW, stripH, 8);

    this.feedbackText.setColor(
      this.feedbackTone === 'success'
        ? '#d9ffe8'
        : this.feedbackTone === 'error'
          ? '#ffe5b8'
          : COLORS.parchmentDark.toString(16) ? '#f0dec0' : COLORS.creamText
    );
  }

  private layoutTitleOverlay(): void {
    const { w, h, compact } = this.metrics;
    const parts = this.titleOverlay.getData('parts');
    if (!parts) return;

    parts.backdrop.setPosition(w / 2, h / 2).setSize(w, h);

    const cardW = Math.min(640, w - 32);
    const cardH = compact ? Math.min(320, h - 28) : Math.min(390, h - 48);
    const cx = w / 2;
    const cy = h / 2;

    const g: Phaser.GameObjects.Graphics = parts.cardGfx;
    g.clear();
    g.fillStyle(COLORS.mahoganyDark, 0.96);
    g.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
    g.lineStyle(3.5, COLORS.brassMid, 1);
    g.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
    g.lineStyle(1.2, COLORS.brassBright, 0.55);
    g.strokeRoundedRect(cx - cardW / 2 + 8, cy - cardH / 2 + 8, cardW - 16, cardH - 16, 12);

    parts.crestText.setFontSize(compact ? '12px' : '14px').setPosition(cx, cy - cardH * 0.36);
    parts.titleText
      .setFontSize(compact ? '28px' : w < 640 ? '30px' : '40px')
      .setWordWrapWidth(cardW - 40)
      .setPosition(cx, cy - cardH * 0.19);
    parts.subtitleText
      .setFontSize(compact ? '14px' : '17px')
      .setWordWrapWidth(cardW - 50)
      .setPosition(cx, cy + cardH * 0.02);
    parts.rulesText
      .setFontSize(compact ? '13px' : '15px')
      .setWordWrapWidth(cardW - 40)
      .setPosition(cx, cy + cardH * 0.17);

    const btnW = 230;
    const btnH = compact ? 48 : 56;
    parts.startBtn.setPosition(cx, cy + cardH * 0.34).setSize(btnW, btnH);
    const sbg: Phaser.GameObjects.Graphics = parts.startBg;
    sbg.clear();
    sbg.fillStyle(COLORS.brassBright, 1);
    sbg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
    sbg.lineStyle(2.5, 0xfff5d4, 0.95);
    sbg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
  }

  private layoutGuideOverlay(): void {
    const { w, h, compact } = this.metrics;
    const parts = this.guideOverlay.getData('parts');
    if (!parts) return;

    parts.backdrop.setPosition(w / 2, h / 2).setSize(w, h);
    const cardW = Math.min(560, w - 32);
    const cardH = compact ? Math.min(300, h - 24) : 330;
    const cx = w / 2;
    const cy = h / 2;

    const g: Phaser.GameObjects.Graphics = parts.cardGfx;
    g.clear();
    g.fillStyle(COLORS.mahoganyDark, 0.98);
    g.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    g.lineStyle(3, COLORS.brassMid, 1);
    g.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);

    parts.heading.setFontSize(compact ? '18px' : '22px').setPosition(cx, cy - cardH * 0.36);
    parts.body
      .setFontSize(compact ? '14px' : '16px')
      .setWordWrapWidth(cardW - 48)
      .setPosition(cx, cy - cardH * 0.02);

    const bw = 150;
    const bh = 44;
    parts.closeBtn.setPosition(cx, cy + cardH * 0.36).setSize(bw, bh);
    const cbg: Phaser.GameObjects.Graphics = parts.closeBg;
    cbg.clear();
    cbg.fillStyle(COLORS.brassBright, 1);
    cbg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
    cbg.lineStyle(2, 0xfff5d4, 0.9);
    cbg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
  }

  private layoutCompleteOverlay(): void {
    const { w, h, compact } = this.metrics;
    const parts = this.completeOverlay.getData('parts');
    if (!parts) return;

    parts.backdrop.setPosition(w / 2, h / 2).setSize(w, h);
    const cardW = Math.min(600, w - 32);
    const cardH = compact ? Math.min(320, h - 24) : 380;
    const cx = w / 2;
    const cy = h / 2;

    const g: Phaser.GameObjects.Graphics = parts.cardGfx;
    g.clear();
    g.fillStyle(COLORS.mahoganyDark, 0.97);
    g.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
    g.lineStyle(3.5, COLORS.emeraldBright, 1);
    g.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);

    const rank =
      this.firstTryCount >= 9
        ? 'MASTER REGISTRAR'
        : this.firstTryCount >= 6
          ? 'SENIOR ARCHIVIST'
          : 'JUNIOR CURATOR';

    parts.badgeText.setText(rank).setPosition(cx, cy - cardH * 0.37);
    parts.heading.setFontSize(compact ? '26px' : '34px').setPosition(cx, cy - cardH * 0.22);
    parts.statsText
      .setFontSize(compact ? '15px' : '19px')
      .setText(
        `Artifacts Cataloged: ${ROUNDS.length} / ${ROUNDS.length}\nFirst-Try Stamps: ${this.firstTryCount} / ${ROUNDS.length}   •   Score: ${this.score}`
      )
      .setPosition(cx, cy - cardH * 0.01);
    parts.summaryText
      .setFontSize(compact ? '13px' : '15px')
      .setWordWrapWidth(cardW - 44)
      .setPosition(cx, cy + cardH * 0.17);

    const bw = 220;
    const bh = compact ? 46 : 54;
    parts.replayBtn.setPosition(cx, cy + cardH * 0.35).setSize(bw, bh);
    const rbg: Phaser.GameObjects.Graphics = parts.replayBg;
    rbg.clear();
    rbg.fillStyle(COLORS.brassBright, 1);
    rbg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 12);
    rbg.lineStyle(2.5, 0xfff5d4, 0.95);
    rbg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 12);
  }

  // =========================================================================
  // FRAME UPDATE (IDLE ANIMATIONS, FULCRUM, PARTICLES, HARDWARE GAMEPAD)
  // =========================================================================

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.animTime += dt;

    // Gentle floating dust motes
    for (const m of this.dustMotes) {
      m.baseY -= m.speedY * dt;
      if (m.baseY < -10) {
        m.baseY = this.metrics.h + 10;
        m.baseX = Phaser.Math.Between(30, Math.max(120, this.metrics.w - 30));
      }
      m.gfx.x = m.baseX + Math.sin(this.animTime * 0.9 + m.phase) * m.driftAmp;
      m.gfx.y = m.baseY;
    }

    // Gentle idle breathing bob on owner sprites and artifact
    for (let i = 0; i < this.ownerSprites.length; i++) {
      const spr = this.ownerSprites[i];
      const bob = Math.sin(this.animTime * 2.4 + i * 1.15) * 2.4;
      spr.y = this.ownerBaseYs[i] + bob;
    }
    if (this.artifactSprite) {
      this.artifactSprite.y = this.artifactBaseY + Math.sin(this.animTime * 1.9) * 3.5;
    }

    // Smooth fulcrum tilt interpolation
    if (Math.abs(this.fulcrumAngle - this.targetFulcrumAngle) > 0.001) {
      this.fulcrumAngle = Phaser.Math.Linear(this.fulcrumAngle, this.targetFulcrumAngle, Math.min(1, dt * 12));
      this.drawFulcrum();
    }

    // Golden verification sparkles
    if (this.sparkles.length > 0) {
      this.sparkleGfx.clear();
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const p = this.sparkles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.sparkles.splice(i, 1);
          continue;
        }
        p.vy += 180 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = 1 - p.life / p.maxLife;
        this.sparkleGfx.fillStyle(p.color, alpha);
        this.sparkleGfx.fillCircle(p.x, p.y, p.size * (0.5 + 0.5 * alpha));
      }
    }

    // Hardware gamepad polling
    this.pollHardwareGamepad();
  }

  private pollHardwareGamepad(): void {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads ? pads[0] : null;
    if (!pad) return;

    const left = (pad.axes[0] ?? 0) < -0.5 || Boolean(pad.buttons[14]?.pressed);
    const right = (pad.axes[0] ?? 0) > 0.5 || Boolean(pad.buttons[15]?.pressed);
    const confirm = Boolean(pad.buttons[0]?.pressed);

    if (left && !this.gpPrevLeft && this.screen === 'playing' && !this.roundSolved) {
      this.setApostrophePosition('before', true);
    }
    if (right && !this.gpPrevRight && this.screen === 'playing' && !this.roundSolved) {
      this.setApostrophePosition('after', true);
    }
    if (confirm && !this.gpPrevConfirm) {
      if (this.screen === 'title') {
        this.startPlayFromTitle();
      } else if (this.screen === 'gameover') {
        this.restartVault();
      } else if (this.screen === 'playing') {
        if (this.roundSolved) {
          this.advanceToNextRound();
        } else {
          this.submitCurrentPlacement();
        }
      }
    }

    this.gpPrevLeft = left;
    this.gpPrevRight = right;
    this.gpPrevConfirm = confirm;
  }
}
