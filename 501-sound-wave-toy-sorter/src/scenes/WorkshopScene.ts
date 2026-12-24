import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { WorkshopSoundSystem } from '../audio/soundSystem';
import {
  getPairForRound,
  getTargetLetter,
  TOY_WORD_MAP,
  TOY_WORDS,
} from '../data/phonemes';
import type {
  GameHandle,
  GameStateSnapshot,
  GatePair,
  GateSide,
  PhonemeMode,
  ScreenState,
  ToyWord,
} from '../types';

type CratePhase = 'rolling' | 'diverting' | 'holding' | 'returning' | 'celebrating';

interface ActiveCrate {
  word: ToyWord;
  container: Phaser.GameObjects.Container;
  glowRing: Phaser.GameObjects.Arc;
  baseSprite: Phaser.GameObjects.Image;
  toySprite: Phaser.GameObjects.Image;
  wordLabel: Phaser.GameObjects.Text;
  phase: CratePhase;
  progress: number; // 0..1 along current segment
  targetSide: GateSide;
  holdTimer: number;
  isRetry: boolean;
  startX: number;
  startY: number;
}

interface WaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: number;
  lineWidth: number;
}

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
  rotation: number;
  vRot: number;
}

interface LayoutMetrics {
  w: number;
  h: number;
  cx: number;
  hudY: number;
  beltTopY: number;
  junctionY: number;
  chuteY: number;
  holdY: number;
  beltWidth: number;
  leftGateX: number;
  rightGateX: number;
  gateW: number;
  gateH: number;
  crateSize: number;
  dispatcherX: number;
  dispatcherY: number;
  replayBtnX: number;
  replayBtnY: number;
  isCompact: boolean;
  isCoarsePointer: boolean;
}

interface SavedProgress {
  bestScore: number;
  bestStreak: number;
}

const DEFAULT_SAVE: SavedProgress = {
  bestScore: 0,
  bestStreak: 0,
};

export class WorkshopScene extends Phaser.Scene {
  private soundSys!: WorkshopSoundSystem;
  private screenState: ScreenState = 'title';
  private score = 0;
  private bestScore = 0;
  private streak = 0;
  private bestStreak = 0;
  private roundIndex = 0;
  private preferredMode: PhonemeMode | undefined = undefined;
  private currentPair: GatePair = getPairForRound(0);
  private roundQueue: ToyWord[] = [];
  private sortedInRound = 0;
  private activeGate: GateSide = 'left';
  private diverterAngle = -0.58;
  private beltOffset = 0;
  private elapsed = 0;
  private spawnDelay = 0;
  private paused = false;
  private _starting = false;
  private unsubscribeAutoSave: (() => void) | null = null;
  private prevGamepadLeft = false;
  private prevGamepadRight = false;
  private prevGamepadA = false;

  private layout!: LayoutMetrics;
  private activeCrate: ActiveCrate | null = null;
  private waveRings: WaveRing[] = [];
  private sparkles: SparkleParticle[] = [];

  // Visual layers
  private bgImage!: Phaser.GameObjects.Image;
  private factoryGfx!: Phaser.GameObjects.Graphics;
  private dynamicGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private dispatcherSprite!: Phaser.GameObjects.Image;
  private dispatcherBaseY = 0;
  private dispatcherBounce = 0;

  // Interactive gates
  private leftGateContainer!: Phaser.GameObjects.Container;
  private leftGateBg!: Phaser.GameObjects.Graphics;
  private leftGateLetterText!: Phaser.GameObjects.Text;
  private leftGatePhonemeText!: Phaser.GameObjects.Text;
  private leftGateHintText!: Phaser.GameObjects.Text;

  private rightGateContainer!: Phaser.GameObjects.Container;
  private rightGateBg!: Phaser.GameObjects.Graphics;
  private rightGateLetterText!: Phaser.GameObjects.Text;
  private rightGatePhonemeText!: Phaser.GameObjects.Text;
  private rightGateHintText!: Phaser.GameObjects.Text;

  // Holding zone label
  private holdLabel!: Phaser.GameObjects.Text;

  // Replay cue button
  private replayContainer!: Phaser.GameObjects.Container;
  private replayBg!: Phaser.GameObjects.Graphics;
  private replayText!: Phaser.GameObjects.Text;

  // HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private modeBtnContainer!: Phaser.GameObjects.Container;
  private modeBtnBg!: Phaser.GameObjects.Graphics;
  private modeBtnText!: Phaser.GameObjects.Text;
  private scorePillBg!: Phaser.GameObjects.Graphics;
  private scoreText!: Phaser.GameObjects.Text;
  private streakPillBg!: Phaser.GameObjects.Graphics;
  private streakText!: Phaser.GameObjects.Text;
  private muteBtnContainer!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;

  // Floating feedback banner
  private bannerContainer!: Phaser.GameObjects.Container;
  private bannerBg!: Phaser.GameObjects.Graphics;
  private bannerText!: Phaser.GameObjects.Text;
  private bannerTimer = 0;

  // Title overlay
  private titleContainer!: Phaser.GameObjects.Container;
  private titleBackdrop!: Phaser.GameObjects.Rectangle;
  private titleCardGfx!: Phaser.GameObjects.Graphics;
  private titleHeading!: Phaser.GameObjects.Text;
  private titleSub!: Phaser.GameObjects.Text;
  private playBtnContainer!: Phaser.GameObjects.Container;
  private playBtnGfx!: Phaser.GameObjects.Graphics;
  private playBtnText!: Phaser.GameObjects.Text;
  private titleBestText!: Phaser.GameObjects.Text;

  constructor() {
    super('WorkshopScene');
  }

  init(): void {
    this._starting = false;
    this.screenState = 'title';
    this.score = 0;
    this.streak = 0;
    this.roundIndex = 0;
    this.preferredMode = undefined;
    this.currentPair = getPairForRound(0);
    this.roundQueue = [];
    this.sortedInRound = 0;
    this.activeGate = 'left';
    this.diverterAngle = -0.58;
    this.beltOffset = 0;
    this.elapsed = 0;
    this.spawnDelay = 0;
    this.paused = false;
    this.activeCrate = null;
    this.waveRings = [];
    this.sparkles = [];
    this.bannerTimer = 0;
  }

  preload(): void {
    this.load.image('workshop_bg', 'assets/backgrounds/workshop_bg.png');
    this.load.image('crate_base', 'assets/sprites/crate_base.png');
    this.load.image('dispatcher', 'assets/sprites/dispatcher.png');
    for (const item of TOY_WORDS) {
      this.load.image(item.spriteKey, `assets/sprites/${item.spriteKey}.png`);
    }
  }

  create(): void {
    if (!this.soundSys) {
      this.soundSys = new WorkshopSoundSystem();
    }
    void this.soundSys.preload();

    this.layout = this.computeLayout(this.scale.width, this.scale.height);

    // 1. Workshop background
    this.bgImage = this.add.image(this.layout.cx, this.layout.h * 0.5, 'workshop_bg').setDepth(0);

    // 2. Static & dynamic conveyor/workshop graphics
    this.factoryGfx = this.add.graphics().setDepth(10);
    this.dynamicGfx = this.add.graphics().setDepth(20);
    this.fxGfx = this.add.graphics().setDepth(60);

    // 3. Holding zone caption
    this.holdLabel = this.add
      .text(0, 0, 'Listen-Again Bay', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#4e3927',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setDepth(22);

    // 4. Dispatcher mascot
    this.dispatcherSprite = this.add
      .image(0, 0, 'dispatcher')
      .setOrigin(0.5, 0.72)
      .setDepth(28);

    // 5. Left & Right phonetic diverter gates
    this.createGateWidgets();

    // 6. Replay word cue button
    this.createReplayButton();

    // 7. Top HUD
    this.createHud();

    // 8. Floating feedback banner
    this.createFeedbackBanner();

    // 9. Title overlay over live animated scene
    this.createTitleOverlay();

    // Apply initial responsive layout
    this.applyLayout(this.scale.width, this.scale.height);

    // Bind input
    this.bindInputs();

    // Load saved high scores asynchronously
    void this.hydrateProgress();

    // Register auto-save
    this.unsubscribeAutoSave?.();
    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        bestScore: Math.max(this.bestScore, this.score),
        bestStreak: Math.max(this.bestStreak, this.streak),
      }),
      { intervalMs: 12000, key: 'soundwave_sorter_records' },
    );

    // Resize listener with clean teardown
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    // WebGL context lost guard
    const canvas = this.game.canvas;
    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    canvas?.addEventListener('webglcontextlost', onContextLost);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      canvas?.removeEventListener('webglcontextlost', onContextLost);
      this.unsubscribeAutoSave?.();
      this.unsubscribeAutoSave = null;
      this.soundSys?.setBeltHumActive(false);
      this.soundSys?.cancelSpeech();
    });

    // Expose deterministic window.game handle
    this.registerWindowHandle();
  }

  private async hydrateProgress(): Promise<void> {
    try {
      const saved = await loadState<SavedProgress>('soundwave_sorter_records', DEFAULT_SAVE);
      if (saved && typeof saved === 'object') {
        this.bestScore = Number.isFinite(saved.bestScore) ? Math.max(0, saved.bestScore) : 0;
        this.bestStreak = Number.isFinite(saved.bestStreak) ? Math.max(0, saved.bestStreak) : 0;
        if (this.titleBestText && this.bestScore > 0) {
          this.titleBestText.setText(`Best Sorted: ${this.bestScore}  •  Best Streak: ${this.bestStreak}`);
          this.titleBestText.setVisible(true);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  private computeLayout(w: number, h: number): LayoutMetrics {
    const isCompact = w < 720 || h < 480;
    const isCoarsePointer =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;

    const cx = w * 0.5;
    const hudY = isCompact ? 26 : 34;
    const beltTopY = Math.max(hudY + (isCompact ? 32 : 44), h * 0.13);
    const junctionY = h * (isCompact ? 0.54 : 0.56);
    const chuteY = h * (isCompact ? 0.72 : 0.73);
    const holdY = h * (isCompact ? 0.88 : 0.885);

    const minDim = Math.min(w, h);
    const beltWidth = Phaser.Math.Clamp(minDim * 0.21, 92, 152);
    const gateSpread = Phaser.Math.Clamp(w * 0.26, beltWidth * 1.05, Math.min(w * 0.34, 290));
    const leftGateX = cx - gateSpread;
    const rightGateX = cx + gateSpread;
    const gateW = Phaser.Math.Clamp(w * 0.17, 108, 176);
    const gateH = Phaser.Math.Clamp(h * 0.17, 74, 114);
    const crateSize = Phaser.Math.Clamp(beltWidth * 0.82, 74, 116);

    const sideOffset = Math.min(w * 0.27, gateSpread + 12);
    const dispatcherX = Math.min(w - 64, cx + sideOffset);
    const dispatcherY = (beltTopY + junctionY) * 0.52;
    const replayBtnX = Math.max(68, cx - sideOffset);
    const replayBtnY = (beltTopY + junctionY) * 0.52;

    return {
      w,
      h,
      cx,
      hudY,
      beltTopY,
      junctionY,
      chuteY,
      holdY,
      beltWidth,
      leftGateX,
      rightGateX,
      gateW,
      gateH,
      crateSize,
      dispatcherX,
      dispatcherY,
      replayBtnX,
      replayBtnY,
      isCompact,
      isCoarsePointer,
    };
  }

  private createGateWidgets(): void {
    // Left Gate
    this.leftGateContainer = this.add.container(0, 0).setDepth(32);
    this.leftGateBg = this.add.graphics();
    this.leftGateLetterText = this.add
      .text(0, -10, 'C', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '42px',
        color: '#3f2818',
        stroke: '#fff9ed',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.leftGatePhonemeText = this.add
      .text(0, 22, '/k/', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '18px',
        color: '#5a3d27',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.leftGateHintText = this.add
      .text(0, 44, '◀ A / Left', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#6b4c32',
      })
      .setOrigin(0.5);
    this.leftGateContainer.add([
      this.leftGateBg,
      this.leftGateLetterText,
      this.leftGatePhonemeText,
      this.leftGateHintText,
    ]);
    this.leftGateContainer.setInteractive(
      new Phaser.Geom.Rectangle(-95, -60, 190, 120),
      Phaser.Geom.Rectangle.Contains,
    );
    this.leftGateContainer.on('pointerdown', () => {
      if (this.screenState === 'playing') {
        this.setGate('left', true);
      }
    });

    // Right Gate
    this.rightGateContainer = this.add.container(0, 0).setDepth(32);
    this.rightGateBg = this.add.graphics();
    this.rightGateLetterText = this.add
      .text(0, -10, 'S', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '42px',
        color: '#3f2818',
        stroke: '#fff9ed',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.rightGatePhonemeText = this.add
      .text(0, 22, '/s/', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '18px',
        color: '#5a3d27',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.rightGateHintText = this.add
      .text(0, 44, 'D / Right ▶', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#6b4c32',
      })
      .setOrigin(0.5);
    this.rightGateContainer.add([
      this.rightGateBg,
      this.rightGateLetterText,
      this.rightGatePhonemeText,
      this.rightGateHintText,
    ]);
    this.rightGateContainer.setInteractive(
      new Phaser.Geom.Rectangle(-95, -60, 190, 120),
      Phaser.Geom.Rectangle.Contains,
    );
    this.rightGateContainer.on('pointerdown', () => {
      if (this.screenState === 'playing') {
        this.setGate('right', true);
      }
    });
  }

  private createReplayButton(): void {
    this.replayContainer = this.add.container(0, 0).setDepth(35);
    this.replayBg = this.add.graphics();
    this.replayText = this.add
      .text(0, 0, '🔊 Hear Word', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#fffdf7',
        stroke: '#2c5c63',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    this.replayContainer.add([this.replayBg, this.replayText]);
    this.replayContainer.setInteractive(
      new Phaser.Geom.Rectangle(-78, -28, 156, 56),
      Phaser.Geom.Rectangle.Contains,
    );
    this.replayContainer.on('pointerdown', () => {
      if (this.screenState === 'playing') {
        this.replayCue();
      }
    });
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(70);

    // Mode pill button
    this.modeBtnContainer = this.add.container(0, 0);
    this.modeBtnBg = this.add.graphics();
    this.modeBtnText = this.add
      .text(0, 0, 'Beginning Sounds', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#462c18',
      })
      .setOrigin(0.5);
    this.modeBtnContainer.add([this.modeBtnBg, this.modeBtnText]);
    this.modeBtnContainer.setInteractive(
      new Phaser.Geom.Rectangle(-95, -22, 190, 44),
      Phaser.Geom.Rectangle.Contains,
    );
    this.modeBtnContainer.on('pointerdown', () => {
      if (this.screenState === 'playing') {
        this.toggleMode();
      }
    });

    // Score pill
    this.scorePillBg = this.add.graphics();
    this.scoreText = this.add
      .text(0, 0, 'Sorted: 0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#3f2818',
      })
      .setOrigin(0.5);

    // Streak pill
    this.streakPillBg = this.add.graphics();
    this.streakText = this.add
      .text(0, 0, 'Streak: 0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#8c3b14',
      })
      .setOrigin(0.5);

    // Mute button
    this.muteBtnContainer = this.add.container(0, 0);
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, '🔊', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '20px',
        color: '#3f2818',
      })
      .setOrigin(0.5);
    this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText]);
    this.muteBtnContainer.setInteractive(
      new Phaser.Geom.Rectangle(-24, -22, 48, 44),
      Phaser.Geom.Rectangle.Contains,
    );
    this.muteBtnContainer.on('pointerdown', () => {
      this.toggleMute();
    });

    this.hudContainer.add([
      this.modeBtnContainer,
      this.scorePillBg,
      this.scoreText,
      this.streakPillBg,
      this.streakText,
      this.muteBtnContainer,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
  }

  private createFeedbackBanner(): void {
    this.bannerContainer = this.add.container(0, 0).setDepth(75).setVisible(false);
    this.bannerBg = this.add.graphics();
    this.bannerText = this.add
      .text(0, 0, 'Cat starts with C!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '26px',
        color: '#fffef8',
        stroke: '#3a2212',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.bannerContainer.add([this.bannerBg, this.bannerText]);
  }

  private createTitleOverlay(): void {
    this.titleContainer = this.add.container(0, 0).setDepth(100);
    this.titleBackdrop = this.add.rectangle(0, 0, 1280, 720, 0x3b2414, 0.42).setOrigin(0);
    this.titleCardGfx = this.add.graphics();

    this.titleHeading = this.add
      .text(0, 0, 'Sound-Wave Toy Sorter', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '46px',
        color: '#472a14',
        stroke: '#fff7e6',
        strokeThickness: 7,
        align: 'center',
      })
      .setOrigin(0.5);

    this.titleSub = this.add
      .text(0, 0, 'Listen to each toy and switch the gate to match its sound!', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '18px',
        color: '#5a3b22',
        align: 'center',
        wordWrap: { width: 440 },
      })
      .setOrigin(0.5);

    this.titleBestText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#2c6b66',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.playBtnContainer = this.add.container(0, 0);
    this.playBtnGfx = this.add.graphics();
    this.playBtnText = this.add
      .text(0, 0, 'PLAY', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '30px',
        color: '#fffef8',
        stroke: '#7c2f14',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.playBtnContainer.add([this.playBtnGfx, this.playBtnText]);
    this.playBtnContainer.setInteractive(
      new Phaser.Geom.Rectangle(-110, -34, 220, 68),
      Phaser.Geom.Rectangle.Contains,
    );
    this.playBtnContainer.on('pointerdown', () => {
      this.startGame();
    });

    // Also allow tapping anywhere on the title backdrop to start
    this.titleBackdrop.setInteractive();
    this.titleBackdrop.on('pointerdown', () => {
      this.startGame();
    });

    this.titleContainer.add([
      this.titleBackdrop,
      this.titleCardGfx,
      this.titleHeading,
      this.titleSub,
      this.titleBestText,
      this.playBtnContainer,
    ]);
  }

  private bindInputs(): void {
    this.input.keyboard?.on('keydown-LEFT', () => {
      if (this.screenState === 'playing') this.setGate('left', true);
    });
    this.input.keyboard?.on('keydown-A', () => {
      if (this.screenState === 'playing') this.setGate('left', true);
    });
    this.input.keyboard?.on('keydown-RIGHT', () => {
      if (this.screenState === 'playing') this.setGate('right', true);
    });
    this.input.keyboard?.on('keydown-D', () => {
      if (this.screenState === 'playing') this.setGate('right', true);
    });
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.screenState === 'title') {
        this.startGame();
      } else if (this.screenState === 'playing') {
        this.replayCue();
      }
    });
    this.input.keyboard?.on('keydown-ENTER', () => {
      if (this.screenState === 'title') {
        this.startGame();
      }
    });
    this.input.keyboard?.on('keydown-M', () => {
      this.toggleMute();
    });
  }

  private applyLayout(w: number, h: number): void {
    this.layout = this.computeLayout(w, h);
    const L = this.layout;

    // Cover background
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(L.cx, h * 0.5).setScale(bgScale);

    // Draw static conveyor rails, chutes, hopper, holding zone
    this.drawStaticWorkshop();

    // Holding zone label centered cleanly inside the Listen-Again Bay mat
    this.holdLabel
      .setPosition(L.cx, L.holdY)
      .setFontSize(L.isCompact ? '13px' : '15px');

    // Dispatcher mascot
    const dispScale = Phaser.Math.Clamp(L.crateSize / 165, 0.36, 0.66);
    this.dispatcherBaseY = L.dispatcherY;
    this.dispatcherSprite.setPosition(L.dispatcherX, L.dispatcherY).setScale(dispScale);

    // Gates
    this.leftGateContainer.setPosition(L.leftGateX, L.chuteY);
    this.rightGateContainer.setPosition(L.rightGateX, L.chuteY);
    const letterSize = L.isCompact ? '36px' : '48px';
    const phonemeSize = L.isCompact ? '15px' : '18px';
    this.leftGateLetterText.setFontSize(letterSize).setY(-L.gateH * 0.14);
    this.leftGatePhonemeText.setFontSize(phonemeSize).setY(L.gateH * 0.24);
    this.leftGateHintText
      .setText(L.isCoarsePointer ? '◀ Tap Left' : '◀ A / Left')
      .setY(L.gateH * 0.5 + 15)
      .setVisible(!L.isCompact || L.isCoarsePointer);

    this.rightGateLetterText.setFontSize(letterSize).setY(-L.gateH * 0.14);
    this.rightGatePhonemeText.setFontSize(phonemeSize).setY(L.gateH * 0.24);
    this.rightGateHintText
      .setText(L.isCoarsePointer ? 'Tap Right ▶' : 'D / Right ▶')
      .setY(L.gateH * 0.5 + 15)
      .setVisible(!L.isCompact || L.isCoarsePointer);

    this.leftGateContainer.setInteractive(
      new Phaser.Geom.Rectangle(-L.gateW * 0.6, -L.gateH * 0.6, L.gateW * 1.2, L.gateH * 1.2),
      Phaser.Geom.Rectangle.Contains,
    );
    this.rightGateContainer.setInteractive(
      new Phaser.Geom.Rectangle(-L.gateW * 0.6, -L.gateH * 0.6, L.gateW * 1.2, L.gateH * 1.2),
      Phaser.Geom.Rectangle.Contains,
    );
    this.redrawGates();

    // Replay cue button with crisp drawn sound-wave icon
    this.replayContainer.setPosition(L.replayBtnX, L.replayBtnY);
    const btnW = L.isCompact ? 132 : 162;
    const btnH = L.isCompact ? 44 : 52;
    this.replayBg.clear();
    this.replayBg.fillStyle(0x2d7d84, 1);
    this.replayBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 4, btnW, btnH, 16);
    this.replayBg.fillStyle(0x4cb8bf, 1);
    this.replayBg.lineStyle(3, 0xfff8ea, 1);
    this.replayBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
    this.replayBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
    // Vector speaker glyph on left side of button
    const iconX = -btnW / 2 + 22;
    this.replayBg.fillStyle(0xfffdf7, 1);
    this.replayBg.fillRect(iconX - 6, -4, 5, 8);
    this.replayBg.fillTriangle(iconX - 1, -4, iconX + 6, -9, iconX + 6, 9);
    this.replayBg.lineStyle(2.5, 0xfffdf7, 0.95);
    this.replayBg.beginPath();
    this.replayBg.arc(iconX + 7, 0, 5, -0.75, 0.75, false);
    this.replayBg.strokePath();
    this.replayBg.beginPath();
    this.replayBg.arc(iconX + 7, 0, 9, -0.75, 0.75, false);
    this.replayBg.strokePath();

    this.replayText
      .setText(L.isCoarsePointer ? 'Hear Word' : 'Hear [Space]')
      .setPosition(14, 0)
      .setFontSize(L.isCompact ? '14px' : '16px');
    this.replayContainer.setInteractive(
      new Phaser.Geom.Rectangle(-btnW / 2, -btnH / 2, btnW, btnH),
      Phaser.Geom.Rectangle.Contains,
    );

    // HUD layout (safe-zone aware: clear of top-left host Play menu)
    this.layoutHud();
    const isPlaying = this.screenState === 'playing';
    this.hudContainer.setVisible(isPlaying);
    this.replayContainer.setVisible(isPlaying);

    // Banner position
    this.bannerContainer.setPosition(L.cx, L.beltTopY + (L.junctionY - L.beltTopY) * 0.25);

    // Title overlay layout
    this.layoutTitleOverlay();

    // Reposition active crate if any
    if (this.activeCrate) {
      const s = L.crateSize / 256;
      this.activeCrate.baseSprite.setScale(s);
      this.activeCrate.toySprite.setScale(s * 0.56);
    }
  }

  private layoutHud(): void {
    const L = this.layout;
    const hudFont = L.isCompact ? '14px' : '17px';
    const pillH = L.isCompact ? 34 : 40;
    const y = L.hudY;

    // Reserve top-left 68px on compact/mobile for host Play menu
    const safeLeft = L.isCompact ? 72 : 20;
    const safeRight = L.w - 18;

    // Mute button on far right
    const muteW = 44;
    const muteX = safeRight - muteW * 0.5;
    this.muteBtnContainer.setPosition(muteX, y);
    this.redrawMuteButton();

    // Mode pill on left-safe
    const modeW = L.isCompact ? 156 : 204;
    const modeX = safeLeft + modeW * 0.5;
    this.modeBtnContainer.setPosition(modeX, y);
    this.modeBtnText.setFontSize(hudFont);
    this.redrawModeButton(modeW, pillH);

    // Score & Streak pills centered/right-aligned without colliding with Mode or Mute
    const scoreW = L.isCompact ? 96 : 124;
    const streakW = L.isCompact ? 96 : 128;
    const gap = L.isCompact ? 8 : 12;
    const streakX = muteX - muteW * 0.5 - gap - streakW * 0.5;
    const scoreX = streakX - streakW * 0.5 - gap - scoreW * 0.5;

    this.scorePillBg.clear();
    this.scorePillBg.fillStyle(0xfff6e5, 0.94);
    this.scorePillBg.lineStyle(3, 0x8b5a2b, 1);
    this.scorePillBg.fillRoundedRect(scoreX - scoreW / 2, y - pillH / 2, scoreW, pillH, 14);
    this.scorePillBg.strokeRoundedRect(scoreX - scoreW / 2, y - pillH / 2, scoreW, pillH, 14);
    this.scoreText.setPosition(scoreX, y).setFontSize(hudFont);

    this.streakPillBg.clear();
    const streakFill = this.streak >= 3 ? 0xffe49e : 0xfff6e5;
    this.streakPillBg.fillStyle(streakFill, 0.96);
    this.streakPillBg.lineStyle(3, this.streak >= 3 ? 0xd96b27 : 0x8b5a2b, 1);
    this.streakPillBg.fillRoundedRect(streakX - streakW / 2, y - pillH / 2, streakW, pillH, 14);
    this.streakPillBg.strokeRoundedRect(streakX - streakW / 2, y - pillH / 2, streakW, pillH, 14);
    this.streakText.setPosition(streakX, y).setFontSize(hudFont);
  }

  private redrawModeButton(w?: number, h?: number): void {
    const L = this.layout;
    const bw = w ?? (L.isCompact ? 156 : 204);
    const bh = h ?? (L.isCompact ? 34 : 40);
    const isBeg = this.currentPair.mode === 'beginning';
    this.modeBtnBg.clear();
    this.modeBtnBg.fillStyle(isBeg ? 0xb9eadc : 0xffd9a0, 0.96);
    this.modeBtnBg.lineStyle(3, 0x6b4423, 1);
    this.modeBtnBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
    this.modeBtnBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
    this.modeBtnText.setText(isBeg ? 'Beginning Sounds' : 'Ending Sounds');
    this.modeBtnContainer.setInteractive(
      new Phaser.Geom.Rectangle(-bw / 2, -bh / 2, bw, bh),
      Phaser.Geom.Rectangle.Contains,
    );
  }

  private redrawMuteButton(): void {
    const muted = this.soundSys?.isMuted() ?? false;
    const g = this.muteBtnBg;
    g.clear();
    g.fillStyle(muted ? 0xe8c7b8 : 0xfff6e5, 0.95);
    g.lineStyle(3, 0x8b5a2b, 1);
    g.fillRoundedRect(-22, -20, 44, 40, 12);
    g.strokeRoundedRect(-22, -20, 44, 40, 12);

    // Crisp vector speaker icon
    g.fillStyle(0x523118, 1);
    g.fillRect(-10, -4, 5, 8);
    g.fillTriangle(-5, -4, 2, -9, 2, 9);
    if (muted) {
      g.lineStyle(2.5, 0xc9422b, 1);
      g.beginPath();
      g.moveTo(5, -5);
      g.lineTo(13, 5);
      g.moveTo(13, -5);
      g.lineTo(5, 5);
      g.strokePath();
    } else {
      g.lineStyle(2.5, 0x2d7d84, 1);
      g.beginPath();
      g.arc(3, 0, 5, -0.75, 0.75, false);
      g.strokePath();
      g.beginPath();
      g.arc(3, 0, 9, -0.75, 0.75, false);
      g.strokePath();
    }
    this.muteBtnText.setText('');
  }

  private layoutTitleOverlay(): void {
    const L = this.layout;
    this.titleBackdrop.setSize(L.w, L.h);

    const cardW = Math.min(L.w - 36, 540);
    const cardH = Math.min(L.h - 44, L.isCompact ? 270 : 330);
    const cardX = L.cx - cardW / 2;
    const cardY = L.h * 0.5 - cardH / 2;

    this.titleCardGfx.clear();
    // Soft drop shadow
    this.titleCardGfx.fillStyle(0x3a2210, 0.32);
    this.titleCardGfx.fillRoundedRect(cardX + 6, cardY + 10, cardW, cardH, 28);
    // Warm wooden outer frame
    this.titleCardGfx.fillStyle(0xc98a4b, 1);
    this.titleCardGfx.lineStyle(5, 0x693d1b, 1);
    this.titleCardGfx.fillRoundedRect(cardX, cardY, cardW, cardH, 28);
    this.titleCardGfx.strokeRoundedRect(cardX, cardY, cardW, cardH, 28);
    // Cream storybook inner plaque
    this.titleCardGfx.fillStyle(0xfff8eb, 1);
    this.titleCardGfx.lineStyle(3, 0x73c2be, 1);
    this.titleCardGfx.fillRoundedRect(cardX + 14, cardY + 14, cardW - 28, cardH - 28, 20);
    this.titleCardGfx.strokeRoundedRect(cardX + 14, cardY + 14, cardW - 28, cardH - 28, 20);

    this.titleHeading
      .setPosition(L.cx, cardY + cardH * 0.27)
      .setFontSize(L.isCompact ? '32px' : '44px');
    this.titleSub
      .setPosition(L.cx, cardY + cardH * 0.49)
      .setFontSize(L.isCompact ? '15px' : '18px')
      .setWordWrapWidth(cardW - 64);
    this.titleBestText.setPosition(L.cx, cardY + cardH * 0.63);

    const playY = cardY + cardH * 0.78;
    this.playBtnContainer.setPosition(L.cx, playY);
    const pw = L.isCompact ? 184 : 220;
    const ph = L.isCompact ? 54 : 64;
    this.playBtnGfx.clear();
    this.playBtnGfx.fillStyle(0xb54422, 1);
    this.playBtnGfx.fillRoundedRect(-pw / 2, -ph / 2 + 5, pw, ph, 20);
    this.playBtnGfx.fillStyle(0xf26d3d, 1);
    this.playBtnGfx.lineStyle(4, 0xfff7e6, 1);
    this.playBtnGfx.fillRoundedRect(-pw / 2, -ph / 2, pw, ph, 20);
    this.playBtnGfx.strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, 20);
    this.playBtnText.setFontSize(L.isCompact ? '24px' : '30px');
    this.playBtnContainer.setInteractive(
      new Phaser.Geom.Rectangle(-pw / 2, -ph / 2, pw, ph),
      Phaser.Geom.Rectangle.Contains,
    );
  }

  private drawStaticWorkshop(): void {
    const g = this.factoryGfx;
    const L = this.layout;
    g.clear();

    const halfBelt = L.beltWidth * 0.5;
    const railPad = 12;

    // Subtle soft return path from Holding Zone back up to upper belt
    g.lineStyle(18, 0xd8c3a5, 0.55);
    g.strokeRoundedRect(
      L.cx - halfBelt - 44,
      L.beltTopY + 24,
      (halfBelt + 44) * 2,
      L.holdY - L.beltTopY - 24,
      36,
    );

    // Chute tracks (Left & Right angled wooden chutes)
    const drawChute = (targetX: number) => {
      g.lineStyle(L.beltWidth * 0.76 + 16, 0x6b4423, 1);
      g.beginPath();
      g.moveTo(L.cx, L.junctionY);
      g.lineTo(targetX, L.chuteY);
      g.strokePath();

      g.lineStyle(L.beltWidth * 0.76, 0x5c7c89, 1);
      g.beginPath();
      g.moveTo(L.cx, L.junctionY);
      g.lineTo(targetX, L.chuteY);
      g.strokePath();
    };
    drawChute(L.leftGateX);
    drawChute(L.rightGateX);

    // Neutral Holding Zone cushion mat (bottom center)
    const holdW = L.beltWidth * 1.38;
    const holdH = L.isCompact ? 48 : 58;
    g.fillStyle(0xbfe8dc, 0.92);
    g.lineStyle(4, 0x5a8e82, 1);
    g.fillRoundedRect(L.cx - holdW / 2, L.holdY - holdH / 2, holdW, holdH, 22);
    g.strokeRoundedRect(L.cx - holdW / 2, L.holdY - holdH / 2, holdW, holdH, 22);

    // Main vertical conveyor belt outer wooden frame
    g.fillStyle(0x7c4e29, 1);
    g.lineStyle(4, 0x4b2c14, 1);
    g.fillRoundedRect(
      L.cx - halfBelt - railPad,
      L.beltTopY - 8,
      L.beltWidth + railPad * 2,
      L.junctionY - L.beltTopY + 34,
      18,
    );
    g.strokeRoundedRect(
      L.cx - halfBelt - railPad,
      L.beltTopY - 8,
      L.beltWidth + railPad * 2,
      L.junctionY - L.beltTopY + 34,
      18,
    );

    // Conveyor belt dark teal surface
    g.fillStyle(0x476572, 1);
    g.fillRoundedRect(
      L.cx - halfBelt,
      L.beltTopY,
      L.beltWidth,
      L.junctionY - L.beltTopY + 22,
      10,
    );

    // Junction circular hub
    const hubR = L.beltWidth * 0.52;
    g.fillStyle(0x9e6739, 1);
    g.lineStyle(4, 0x4b2c14, 1);
    g.fillCircle(L.cx, L.junctionY + 6, hubR);
    g.strokeCircle(L.cx, L.junctionY + 6, hubR);

    g.fillStyle(0xf3d7a8, 1);
    g.fillCircle(L.cx, L.junctionY + 6, hubR * 0.72);

    // Top wooden Toy Hopper Arch
    const hopperW = L.beltWidth + 40;
    const hopperH = L.isCompact ? 28 : 34;
    g.fillStyle(0xd98e46, 1);
    g.lineStyle(4, 0x543016, 1);
    g.fillRoundedRect(L.cx - hopperW / 2, L.beltTopY - hopperH * 0.65, hopperW, hopperH, 14);
    g.strokeRoundedRect(L.cx - hopperW / 2, L.beltTopY - hopperH * 0.65, hopperW, hopperH, 14);

    // Brass rivets on hopper
    g.fillStyle(0xffdf85, 1);
    g.fillCircle(L.cx - hopperW * 0.38, L.beltTopY - hopperH * 0.15, 4);
    g.fillCircle(L.cx + hopperW * 0.38, L.beltTopY - hopperH * 0.15, 4);
  }

  private drawDynamicWorkshop(): void {
    const g = this.dynamicGfx;
    const L = this.layout;
    g.clear();

    // Rolling conveyor belt slats (stopped cleanly above the circular junction hub)
    const halfBelt = L.beltWidth * 0.5 - 6;
    const hubR = L.beltWidth * 0.52;
    const spacing = 26;
    const startY = L.beltTopY + 14;
    const endY = L.junctionY + 6 - hubR - 2;
    g.lineStyle(4, 0x6d93a1, 0.85);
    for (let y = startY + (this.beltOffset % spacing); y < endY; y += spacing) {
      g.beginPath();
      g.moveTo(L.cx - halfBelt, y);
      g.lineTo(L.cx + halfBelt, y);
      g.strokePath();
    }

    // Active chute glowing chevron guide
    const targetX = this.activeGate === 'left' ? L.leftGateX : L.rightGateX;
    const pulse = 0.55 + 0.35 * Math.sin(this.elapsed * 6);
    g.lineStyle(8, 0xffe066, pulse);
    g.beginPath();
    g.moveTo(L.cx, L.junctionY + 6);
    g.lineTo(
      Phaser.Math.Linear(L.cx, targetX, 0.62),
      Phaser.Math.Linear(L.junctionY + 6, L.chuteY, 0.62),
    );
    g.strokePath();

    // Diverter arm pivoting from junction center
    const armLen = L.beltWidth * 0.52;
    const pivotX = L.cx;
    const pivotY = L.junctionY + 6;
    const tipX = pivotX + Math.sin(this.diverterAngle) * armLen;
    const tipY = pivotY + Math.cos(this.diverterAngle) * armLen;

    g.lineStyle(14, 0x4b2c14, 1);
    g.beginPath();
    g.moveTo(pivotX, pivotY);
    g.lineTo(tipX, tipY);
    g.strokePath();

    g.lineStyle(9, 0xf26d3d, 1);
    g.beginPath();
    g.moveTo(pivotX, pivotY);
    g.lineTo(tipX, tipY);
    g.strokePath();

    // Center brass pivot knob
    g.fillStyle(0xffd25a, 1);
    g.lineStyle(3, 0x4b2c14, 1);
    g.fillCircle(pivotX, pivotY, 11);
    g.strokeCircle(pivotX, pivotY, 11);
  }

  private redrawGates(): void {
    const L = this.layout;
    const drawGate = (
      g: Phaser.GameObjects.Graphics,
      selected: boolean,
      baseColor: number,
      activeColor: number,
    ) => {
      g.clear();
      const hw = L.gateW * 0.5;
      const hh = L.gateH * 0.5;
      if (selected) {
        g.fillStyle(0xffe066, 0.38);
        g.fillRoundedRect(-hw - 8, -hh - 8, L.gateW + 16, L.gateH + 16, 26);
      }
      // Wooden drop shadow
      g.fillStyle(0x523118, 0.45);
      g.fillRoundedRect(-hw, -hh + 6, L.gateW, L.gateH, 22);
      // Rounded letter tile body
      g.fillStyle(selected ? activeColor : baseColor, 1);
      g.lineStyle(selected ? 5 : 3, selected ? 0x2d7d84 : 0x7c4e29, 1);
      g.fillRoundedRect(-hw, -hh, L.gateW, L.gateH, 22);
      g.strokeRoundedRect(-hw, -hh, L.gateW, L.gateH, 22);
      // Inner cream highlight
      g.fillStyle(0xfffbf2, selected ? 0.95 : 0.72);
      g.fillRoundedRect(-hw + 10, -hh + 8, L.gateW - 20, L.gateH - 16, 16);
    };

    drawGate(this.leftGateBg, this.activeGate === 'left', 0xe5cfa8, 0x7ad7cf);
    drawGate(this.rightGateBg, this.activeGate === 'right', 0xe5cfa8, 0xffc670);

    this.leftGateLetterText.setText(this.currentPair.leftLetter);
    this.leftGatePhonemeText.setText(this.currentPair.leftPhoneme);
    this.rightGateLetterText.setText(this.currentPair.rightLetter);
    this.rightGatePhonemeText.setText(this.currentPair.rightPhoneme);
  }

  public startGame(): void {
    if (this._starting || this.screenState === 'playing') return;
    this._starting = true;
    this.screenState = 'playing';
    this.titleContainer.setVisible(false);
    this.hudContainer.setVisible(true);
    this.replayContainer.setVisible(true);

    this.soundSys.unlockAndStartBgm();
    this.soundSys.setBeltHumActive(true);

    this.score = 0;
    this.streak = 0;
    this.roundIndex = 0;
    this.setupRound(0);
    this.spawnNextCrate(false);
    this.updateHudText();
    this._starting = false;
  }

  private setupRound(index: number): void {
    this.roundIndex = index;
    this.currentPair = getPairForRound(index, this.preferredMode);
    this.sortedInRound = 0;
    this.roundQueue = this.currentPair.wordIds
      .map((id) => TOY_WORD_MAP[id])
      .filter((w): w is ToyWord => Boolean(w));
    this.redrawGates();
    this.redrawModeButton();
  }

  public toggleMode(): void {
    const nextMode: PhonemeMode = this.currentPair.mode === 'beginning' ? 'ending' : 'beginning';
    this.preferredMode = nextMode;
    this.clearActiveCrate();
    this.setupRound(0);
    this.showBanner(
      nextMode === 'beginning' ? 'Beginning Sounds!' : 'Ending Sounds!',
      0x4cb8bf,
      1.6,
    );
    this.spawnNextCrate(false);
  }

  public setGate(side: GateSide, fromUser = false): void {
    if (this.activeGate === side) {
      if (fromUser) {
        this.soundSys.playGateClack(side);
      }
      return;
    }
    this.activeGate = side;
    this.redrawGates();
    if (fromUser) {
      this.soundSys.playGateClack(side);
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(12);
        } catch {
          // Ignore
        }
      }
    }
  }

  public replayCue(): void {
    if (!this.activeCrate) return;
    this.soundSys.unlockAndStartBgm();
    this.soundSys.playWordCue(
      this.activeCrate.word.word,
      this.currentPair.mode,
      this.activeCrate.isRetry,
    );
    this.emitSoundWavesOnCrateAndGate(this.activeCrate.word);
  }

  public toggleMute(): void {
    this.soundSys.toggleMute();
    this.redrawMuteButton();
  }

  private clearActiveCrate(): void {
    if (!this.activeCrate) return;
    this.activeCrate.container.destroy();
    this.activeCrate = null;
  }

  private spawnNextCrate(isRetry: boolean, retryWord?: ToyWord): void {
    this.clearActiveCrate();

    let word = retryWord;
    if (!word) {
      if (this.roundQueue.length === 0) {
        this.roundIndex++;
        this.setupRound(this.roundIndex);
      }
      word = this.roundQueue.shift() ?? TOY_WORDS[0];
    }

    const L = this.layout;
    const container = this.add.container(L.cx, L.beltTopY + 12).setDepth(40);
    const glowRing = this.add
      .circle(0, 0, L.crateSize * 0.62, word.accentColor, 0.22)
      .setStrokeStyle(3, 0xfff6d6, 0.9);
    const scale = L.crateSize / 256;
    const baseSprite = this.add.image(0, 0, 'crate_base').setScale(scale);
    const toySprite = this.add.image(0, -4, word.spriteKey).setScale(scale * 0.56);
    const wordLabel = this.add
      .text(0, L.crateSize * 0.44, word.word.toUpperCase(), {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: L.isCompact ? '14px' : '16px',
        color: '#3f2818',
        stroke: '#fff9ed',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    container.add([glowRing, baseSprite, toySprite, wordLabel]);
    container.setInteractive(
      new Phaser.Geom.Circle(0, 0, L.crateSize * 0.55),
      Phaser.Geom.Circle.Contains,
    );
    container.on('pointerdown', () => {
      if (this.screenState === 'playing') {
        this.replayCue();
      }
    });

    this.activeCrate = {
      word,
      container,
      glowRing,
      baseSprite,
      toySprite,
      wordLabel,
      phase: 'rolling',
      progress: 0,
      targetSide: this.activeGate,
      holdTimer: 0,
      isRetry,
      startX: L.cx,
      startY: L.beltTopY + 12,
    };

    this.soundSys.playWordCue(word.word, this.currentPair.mode, isRetry);
    this.emitSoundWavesOnCrateAndGate(word);
  }

  private emitSoundWavesOnCrateAndGate(word: ToyWord): void {
    const L = this.layout;
    const crateX = this.activeCrate ? this.activeCrate.container.x : L.cx;
    const crateY = this.activeCrate ? this.activeCrate.container.y : L.beltTopY + 30;

    // Expanding waveform rings around the active crate
    for (let i = 0; i < 3; i++) {
      this.waveRings.push({
        x: crateX,
        y: crateY,
        radius: 18 + i * 16,
        maxRadius: L.crateSize * 1.15 + i * 22,
        alpha: 0.9 - i * 0.18,
        color: word.accentColor,
        lineWidth: 5 - i,
      });
    }

    // Subtle harmonic waveform rings at the matching gate
    const targetLetter = getTargetLetter(word, this.currentPair.mode);
    const matchX = targetLetter === this.currentPair.leftLetter ? L.leftGateX : L.rightGateX;
    this.waveRings.push({
      x: matchX,
      y: L.chuteY,
      radius: 26,
      maxRadius: L.gateW * 0.72,
      alpha: 0.65,
      color: 0x57cfc5,
      lineWidth: 4,
    });
  }

  private spawnSparkles(x: number, y: number, count: number): void {
    const palette = [0xffe066, 0x7ad7cf, 0xf26d3d, 0xff9ec4, 0xffffff];
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 75 + Math.random() * 140;
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
        size: 5 + Math.random() * 6,
        color: palette[i % palette.length],
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 8,
      });
    }
  }

  private showBanner(text: string, color: number, duration = 1.8): void {
    this.bannerText.setText(text);
    const padX = 28;
    const bw = Math.max(220, this.bannerText.width + padX * 2);
    const bh = this.layout.isCompact ? 42 : 52;
    this.bannerBg.clear();
    this.bannerBg.fillStyle(color, 0.95);
    this.bannerBg.lineStyle(4, 0xfff8eb, 1);
    this.bannerBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);
    this.bannerBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);
    this.bannerContainer.setVisible(true).setScale(1).setAlpha(1);
    this.bannerTimer = duration;
  }

  private updateHudText(): void {
    this.scoreText.setText(`Sorted: ${this.score}`);
    this.streakText.setText(this.streak >= 3 ? `Streak: ${this.streak} ♪` : `Streak: ${this.streak}`);
    this.layoutHud();
  }

  private stepSimulation(dt: number): void {
    this.elapsed += dt;
    this.beltOffset += dt * (this.screenState === 'playing' ? 54 : 26);

    // Smooth diverter arm rotation
    const targetAngle = this.activeGate === 'left' ? -0.62 : 0.62;
    this.diverterAngle = Phaser.Math.Linear(this.diverterAngle, targetAngle, Math.min(1, dt * 14));

    // Cheerful dispatcher idle + celebration bounce
    this.dispatcherBounce = Math.max(0, this.dispatcherBounce - dt * 2.8);
    const idleBob = Math.sin(this.elapsed * 3.4) * 3.5;
    const cheerHop = Math.sin(this.dispatcherBounce * Math.PI) * 18;
    this.dispatcherSprite.setY(this.dispatcherBaseY + idleBob - cheerHop);

    // Update rhythmic streak crescendo
    this.soundSys.updateRhythmicCrescendo(dt, this.streak, this.screenState === 'playing');

    // Update banner fade
    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0.25) {
        this.bannerContainer.setAlpha(Math.max(0, this.bannerTimer / 0.25));
      }
      if (this.bannerTimer <= 0) {
        this.bannerContainer.setVisible(false);
      }
    }

    // Update active crate state machine
    if (this.screenState === 'playing') {
      if (this.activeCrate) {
        this.updateCrate(dt, this.activeCrate);
      } else {
        this.spawnDelay -= dt;
        if (this.spawnDelay <= 0) {
          this.spawnNextCrate(false);
        }
      }
    }

    // Update waveform rings
    for (let i = this.waveRings.length - 1; i >= 0; i--) {
      const r = this.waveRings[i];
      r.radius += dt * 110;
      r.alpha -= dt * 0.95;
      if (r.alpha <= 0 || r.radius >= r.maxRadius) {
        this.waveRings.splice(i, 1);
      }
    }

    // Update sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const p = this.sparkles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 190 * dt;
      p.rotation += p.vRot * dt;
      if (p.life >= p.maxLife) {
        this.sparkles.splice(i, 1);
      }
    }

    this.drawDynamicWorkshop();
    this.drawFxLayer();
  }

  private updateCrate(dt: number, crate: ActiveCrate): void {
    const L = this.layout;
    // Gentle Pre-K–K friendly pace (~4.4s down the belt)
    const beltSpeed = 0.23;

    if (crate.phase === 'rolling') {
      crate.progress += dt * beltSpeed;
      const t = Math.min(crate.progress, 1);
      crate.container.x = L.cx + Math.sin(this.elapsed * 5) * 1.2;
      crate.container.y = Phaser.Math.Linear(L.beltTopY + 12, L.junctionY, t);
      crate.glowRing.setScale(1 + Math.sin(this.elapsed * 6) * 0.06);

      if (crate.progress >= 1) {
        crate.phase = 'diverting';
        crate.progress = 0;
        crate.targetSide = this.activeGate;
        crate.startX = crate.container.x;
        crate.startY = crate.container.y;
      }
    } else if (crate.phase === 'diverting') {
      crate.progress += dt * 1.65;
      const t = Math.min(crate.progress, 1);
      const ease = 1 - Math.pow(1 - t, 2);
      const destX = crate.targetSide === 'left' ? L.leftGateX : L.rightGateX;
      crate.container.x = Phaser.Math.Linear(crate.startX, destX, ease);
      crate.container.y = Phaser.Math.Linear(crate.startY, L.chuteY, ease);

      if (crate.progress >= 1) {
        this.evaluateCrateAtGate(crate);
      }
    } else if (crate.phase === 'celebrating') {
      crate.progress += dt * 2.1;
      const t = Math.min(crate.progress, 1);
      crate.container.setScale(1 + t * 0.25);
      crate.container.setAlpha(1 - t);
      if (crate.progress >= 1) {
        this.clearActiveCrate();
        this.spawnDelay = 0.45;
      }
    } else if (crate.phase === 'holding') {
      crate.progress += dt * 1.8;
      const t = Math.min(crate.progress, 1);
      const bounceEase = 1 - Math.pow(1 - t, 3);
      crate.container.x = Phaser.Math.Linear(crate.startX, L.cx, bounceEase);
      crate.container.y = Phaser.Math.Linear(crate.startY, L.holdY, bounceEase);
      if (crate.progress >= 1) {
        crate.holdTimer -= dt;
        crate.container.setScale(1 + Math.sin(this.elapsed * 7) * 0.04);
        if (crate.holdTimer <= 0) {
          crate.phase = 'returning';
          crate.progress = 0;
          crate.startX = crate.container.x;
          crate.startY = crate.container.y;
          crate.isRetry = true;
          this.soundSys.playWordCue(crate.word.word, this.currentPair.mode, true);
          this.emitSoundWavesOnCrateAndGate(crate.word);
        }
      }
    } else if (crate.phase === 'returning') {
      crate.progress += dt * 0.95;
      const t = Math.min(crate.progress, 1);
      // Smooth curved arc along the left side back to the upper belt
      const arcX = L.cx - L.beltWidth * 0.95 * Math.sin(Math.PI * t);
      const arcY = Phaser.Math.Linear(L.holdY, L.beltTopY + 12, t);
      crate.container.setPosition(arcX, arcY).setScale(1);
      if (crate.progress >= 1) {
        crate.phase = 'rolling';
        crate.progress = 0;
      }
    }
  }

  private evaluateCrateAtGate(crate: ActiveCrate): void {
    const L = this.layout;
    const chosenLetter =
      crate.targetSide === 'left' ? this.currentPair.leftLetter : this.currentPair.rightLetter;
    const expectedLetter = getTargetLetter(crate.word, this.currentPair.mode);
    const gateX = crate.targetSide === 'left' ? L.leftGateX : L.rightGateX;

    if (chosenLetter === expectedLetter) {
      // Correct match!
      this.score += 1;
      this.streak += 1;
      this.sortedInRound += 1;
      this.dispatcherBounce = 1.0;

      if (this.score > this.bestScore) {
        this.bestScore = this.score;
      }
      if (this.streak > this.bestStreak) {
        this.bestStreak = this.streak;
      }

      this.soundSys.playCorrectMatch(
        crate.word.word,
        expectedLetter,
        this.currentPair.mode,
        this.streak,
      );

      // Celebratory waveform rings & sparkles at the matching gate
      for (let i = 0; i < 3; i++) {
        this.waveRings.push({
          x: gateX,
          y: L.chuteY,
          radius: 22 + i * 18,
          maxRadius: L.gateW * 1.15 + i * 24,
          alpha: 0.95 - i * 0.2,
          color: 0xffe066,
          lineWidth: 6 - i,
        });
      }
      this.spawnSparkles(gateX, L.chuteY, 14 + Math.min(this.streak * 2, 12));

      const verb = this.currentPair.mode === 'beginning' ? 'starts with' : 'ends with';
      const streakTag = this.streak >= 3 ? `  ★ ${this.streak} in a row!` : '';
      this.showBanner(`${crate.word.word} ${verb} ${expectedLetter}!${streakTag}`, 0x3ea88e, 1.9);

      crate.phase = 'celebrating';
      crate.progress = 0;

      // Save milestone & advance round every 4 crates
      void saveState('soundwave_sorter_records', {
        bestScore: this.bestScore,
        bestStreak: this.bestStreak,
      });

      if (this.sortedInRound >= 4) {
        this.roundIndex += 1;
        this.setupRound(this.roundIndex);
        this.soundSys.playRoundFanfare();
      }
      this.updateHudText();
    } else {
      // Gentle bounce back to the Neutral Holding Zone for another listen!
      this.streak = 0;
      this.soundSys.playGentleBounce();
      this.showBanner(`Listen again to "${crate.word.word}"!`, 0xe69545, 1.5);
      crate.phase = 'holding';
      crate.progress = 0;
      crate.holdTimer = 0.95;
      crate.startX = crate.container.x;
      crate.startY = crate.container.y;
      this.updateHudText();
    }
  }

  private drawFxLayer(): void {
    const g = this.fxGfx;
    g.clear();

    // Waveform rings
    for (const r of this.waveRings) {
      g.lineStyle(Math.max(1.5, r.lineWidth), r.color, Math.max(0, r.alpha));
      g.strokeCircle(r.x, r.y, r.radius);
    }

    // Sparkles
    for (const p of this.sparkles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      g.fillStyle(p.color, alpha);
      // 4-point diamond star
      const s = p.size;
      g.fillTriangle(p.x, p.y - s, p.x + s * 0.45, p.y, p.x, p.y + s);
      g.fillTriangle(p.x, p.y - s, p.x - s * 0.45, p.y, p.x, p.y + s);
      g.fillTriangle(p.x - s, p.y, p.x, p.y + s * 0.45, p.x + s, p.y);
      g.fillTriangle(p.x - s, p.y, p.x, p.y - s * 0.45, p.x + s, p.y);
    }
  }

  private pollHardwareGamepad(): void {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    const leftDown = (pad.axes?.[0] ?? 0) < -0.5 || Boolean(pad.buttons?.[14]?.pressed);
    const rightDown = (pad.axes?.[0] ?? 0) > 0.5 || Boolean(pad.buttons?.[15]?.pressed);
    const aDown = Boolean(pad.buttons?.[0]?.pressed);

    if (leftDown && !this.prevGamepadLeft && this.screenState === 'playing') {
      this.setGate('left', true);
    }
    if (rightDown && !this.prevGamepadRight && this.screenState === 'playing') {
      this.setGate('right', true);
    }
    if (aDown && !this.prevGamepadA) {
      if (this.screenState === 'title') {
        this.startGame();
      } else if (this.screenState === 'playing') {
        this.replayCue();
      }
    }

    this.prevGamepadLeft = leftDown;
    this.prevGamepadRight = rightDown;
    this.prevGamepadA = aDown;
  }

  update(_time: number, delta: number): void {
    if (this.paused) return;
    this.pollHardwareGamepad();
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  private getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screenState,
      score: this.score,
      bestScore: this.bestScore,
      streak: this.streak,
      bestStreak: this.bestStreak,
      lives: 3,
      mode: this.currentPair.mode,
      round: this.roundIndex + 1,
      activeGate: this.activeGate,
      leftLetter: this.currentPair.leftLetter,
      rightLetter: this.currentPair.rightLetter,
      currentWord: this.activeCrate?.word.word ?? null,
      muted: this.soundSys?.isMuted() ?? false,
      player: {
        activeGate: this.activeGate,
        streak: this.streak,
      },
    };
  }

  private registerWindowHandle(): void {
    const scene = this;
    const handle: GameHandle = {
      get state() {
        return scene.getStateSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(stepDt);
        }
      },
      pause() {
        scene.paused = true;
        scene.soundSys?.setBeltHumActive(false);
      },
      resume() {
        scene.paused = false;
        if (scene.screenState === 'playing') {
          scene.soundSys?.setBeltHumActive(true);
        }
      },
      setGate(side: GateSide) {
        scene.setGate(side, true);
      },
      replayCue() {
        scene.replayCue();
      },
      toggleMute() {
        scene.toggleMute();
      },
      toggleMode() {
        scene.toggleMode();
      },
      startGame() {
        scene.startGame();
      },
    };
    window.game = handle;
  }
}
