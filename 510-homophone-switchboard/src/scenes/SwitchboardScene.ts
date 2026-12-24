import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SoundFX } from '../audio/SoundFX';
import { ComicRenderer } from '../comic/ComicRenderer';
import { DISPATCHES } from '../data/dispatches';
import {
  CableChoice,
  DispatchConfig,
  GameScreen,
  GameStateSnapshot,
  SaveData,
} from '../types';

const SAVE_KEY = 'homophone_switchboard_save';
const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestAccuracy: 0,
  shiftsCompleted: 0,
};

interface SocketObj {
  blankIndex: number;
  answer: string;
  x: number;
  y: number;
  hitRadius: number;
  filled: boolean;
  filledWord: string;
  filledCableId: string | null;
  mistakes: number;
  sprite: Phaser.GameObjects.Image;
  lamp: Phaser.GameObjects.Image;
  slotBg: Phaser.GameObjects.Graphics;
  wordText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
}

interface CableObj {
  choice: CableChoice;
  index: number;
  anchorX: number;
  anchorY: number;
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  lockedSocketIndex: number | null;
  isDragging: boolean;
  isPoppingBack: boolean;
  popTimer: number;
  popStartX: number;
  popStartY: number;
  container: Phaser.GameObjects.Container;
  plugImg: Phaser.GameObjects.Image;
  ringGfx: Phaser.GameObjects.Graphics;
  labelBg: Phaser.GameObjects.Graphics;
  labelText: Phaser.GameObjects.Text;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

export class SwitchboardScene extends Phaser.Scene {
  private sfx!: SoundFX;
  private comic!: ComicRenderer;
  private saveData: SaveData = { ...DEFAULT_SAVE };

  // Background & desk props
  private deskBg!: Phaser.GameObjects.Image;
  private trayGfx!: Phaser.GameObjects.Graphics;
  private telegraphKeyProp!: Phaser.GameObjects.Image;

  // HUD
  private hudBg!: Phaser.GameObjects.Graphics;
  private hudDispatchText!: Phaser.GameObjects.Text;
  private hudTwisterBadge!: Phaser.GameObjects.Container;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudAccText!: Phaser.GameObjects.Text;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;

  // Telegram card & sentence frame
  private telegramContainer!: Phaser.GameObjects.Container;
  private telegramBg!: Phaser.GameObjects.Graphics;
  private telegramHeaderText!: Phaser.GameObjects.Text;
  private telegramSenderText!: Phaser.GameObjects.Text;
  private telegramHintText!: Phaser.GameObjects.Text;
  private sentenceTexts: Phaser.GameObjects.Text[] = [];
  private sockets: SocketObj[] = [];
  private stampContainer!: Phaser.GameObjects.Container;

  // Cables & FX
  private cableGfx!: Phaser.GameObjects.Graphics;
  private sparkGfx!: Phaser.GameObjects.Graphics;
  private cables: CableObj[] = [];
  private sparks: SparkParticle[] = [];
  private selectedCableId: string | null = null;
  private draggingCable: CableObj | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;

  // Crackle alert
  private crackleAlert!: Phaser.GameObjects.Container;
  private crackleAlertBg!: Phaser.GameObjects.Graphics;
  private crackleAlertText!: Phaser.GameObjects.Text;

  // Overlays
  private titleOverlay!: Phaser.GameObjects.Container;
  private titleDim!: Phaser.GameObjects.Rectangle;
  private titleHighScoreText!: Phaser.GameObjects.Text;
  private endOverlay!: Phaser.GameObjects.Container;
  private endDim!: Phaser.GameObjects.Rectangle;
  private endStatsText!: Phaser.GameObjects.Text;
  private endRankText!: Phaser.GameObjects.Text;

  // Game state
  private screen: GameScreen = 'title';
  private isPaused = false;
  private dispatchOrder: DispatchConfig[] = [];
  private dispatchIndex = 0;
  private score = 0;
  private streak = 0;
  private bestStreak = 0;
  private attempts = 0;
  private correctCount = 0;
  private dispatchSolved = false;
  private advanceTimer = 0;
  private mistakeTimer = 0;
  private crackleCooldown = 7.0;
  private crackleActiveTimer = 0;
  private crackleScrambleTick = 0;
  private animClock = 0;

  // Cached layout rects
  private viewW = 1280;
  private viewH = 720;
  private telegramRect = { x: 0, y: 0, w: 500, h: 320 };
  private trayRect = { x: 0, y: 0, w: 1280, h: 120 };

  // Bound resize handler for clean teardown
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'SwitchboardScene' });
  }

  public preload(): void {
    this.load.image('desk_bg', 'assets/backgrounds/desk_bg.png');
    this.load.image('brass_plug', 'assets/sprites/brass_plug.png');
    this.load.image('brass_socket', 'assets/sprites/brass_socket.png');
    this.load.image('telegraph_key', 'assets/sprites/telegraph_key.png');
    this.load.image('indicator_lamp', 'assets/sprites/indicator_lamp.png');
  }

  public create(): void {
    // Reset per-run flags cleanly on create/restart
    this.screen = 'title';
    this.isPaused = false;
    this.dispatchOrder = [...DISPATCHES];
    this.dispatchIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.attempts = 0;
    this.correctCount = 0;
    this.dispatchSolved = false;
    this.advanceTimer = 0;
    this.mistakeTimer = 0;
    this.crackleActiveTimer = 0;
    this.selectedCableId = null;
    this.draggingCable = null;
    this.sparks = [];

    this.sfx = new SoundFX();

    // Hydrate saved lifetime records asynchronously
    loadState<SaveData>(SAVE_KEY, DEFAULT_SAVE)
      .then((loaded) => {
        if (loaded && typeof loaded === 'object') {
          this.saveData = {
            schemaVersion: 1,
            highScore: Number.isFinite(loaded.highScore) ? loaded.highScore : 0,
            bestAccuracy: Number.isFinite(loaded.bestAccuracy) ? loaded.bestAccuracy : 0,
            shiftsCompleted: Number.isFinite(loaded.shiftsCompleted) ? loaded.shiftsCompleted : 0,
          };
          this.refreshTitleHighScore();
        }
      })
      .catch(() => {
        // Ignore storage errors gracefully
      });

    // 1. Background Desk
    this.deskBg = this.add.image(0, 0, 'desk_bg').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Bottom Cable Tray backdrop
    this.trayGfx = this.add.graphics().setDepth(2);

    // 3. Interactive Morse Telegraph Key desk prop (fun easter egg)
    this.telegraphKeyProp = this.add
      .image(0, 0, 'telegraph_key')
      .setDepth(4)
      .setInteractive({ useHandCursor: true });
    this.telegraphKeyProp.on('pointerdown', () => {
      this.sfx.unlockAndStartBgm();
      this.sfx.playMorseBeep(0.085, 710);
      this.spawnSparks(this.telegraphKeyProp.x, this.telegraphKeyProp.y - 10, 0xffe14d, 6);
      this.tweens.add({
        targets: this.telegraphKeyProp,
        scaleX: this.telegraphKeyProp.scaleX * 0.92,
        scaleY: this.telegraphKeyProp.scaleY * 0.92,
        duration: 60,
        yoyo: true,
      });
    });

    // 4. Mini-Comic Preview Window
    this.comic = new ComicRenderer(this);
    this.comic.container.setDepth(10);

    // 5. Telegram Card & Sentence Frame
    this.buildTelegramFrame();

    // 6. Cables & Sparks graphics layers
    this.cableGfx = this.add.graphics().setDepth(24);
    this.sparkGfx = this.add.graphics().setDepth(35);

    // 7. Crackle Alert Banner
    this.buildCrackleAlert();

    // 8. Top HUD
    this.buildHud();

    // 9. Title & Shift Complete Overlays
    this.buildTitleOverlay();
    this.buildEndOverlay();

    // 10. Global pointer drag & keyboard listeners
    this.bindInputHandlers();

    // 11. Initial layout & first dispatch preview
    this.viewW = this.scale.width;
    this.viewH = this.scale.height;
    this.loadDispatch(0, false);
    this.layout(this.viewW, this.viewH);

    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.viewW = gameSize.width;
      this.viewH = gameSize.height;
      this.layout(this.viewW, this.viewH);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      this.sfx?.dispose();
    });

    // 12. Register window.game debug / playtest handle
    this.registerGameHandle();
  }

  private buildHud(): void {
    this.hudBg = this.add.graphics().setDepth(40);

    this.hudDispatchText = this.add
      .text(20, 24, 'DISPATCH 1/10', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        color: '#f8e6ba',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5)
      .setDepth(42);

    // Tongue Twister badge
    this.hudTwisterBadge = this.add.container(0, 24).setDepth(42).setVisible(false);
    const tbBg = this.add.graphics();
    tbBg.fillStyle(0xd94b3d, 1);
    tbBg.fillRoundedRect(-74, -12, 148, 24, 6);
    tbBg.lineStyle(1.5, 0xffe14d, 1);
    tbBg.strokeRoundedRect(-74, -12, 148, 24, 6);
    const tbText = this.add
      .text(0, 0, 'TONGUE TWISTER!', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        color: '#fff8d6',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);
    this.hudTwisterBadge.add([tbBg, tbText]);

    this.hudScoreText = this.add
      .text(0, 24, 'SCORE: 0  |  STREAK: 0', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        color: '#ffe17d',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(42);

    this.hudAccText = this.add
      .text(0, 24, 'ACC: 100%', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#d8f0c8',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0.5)
      .setDepth(42);

    // Mute toggle button (44px+ hit target)
    this.muteBtn = this.add.container(0, 24).setDepth(44);
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, 'SFX ON', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#2c1a0e',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);
    this.muteBtn.add([this.muteBtnBg, this.muteBtnText]);
    this.muteBtn.setInteractive(
      new Phaser.Geom.Rectangle(-38, -22, 76, 44),
      Phaser.Geom.Rectangle.Contains,
    );
    if (this.muteBtn.input) {
      this.muteBtn.input.cursor = 'pointer';
    }
    this.muteBtn.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event.stopPropagation();
      this.sfx.toggleMute();
      this.refreshMuteButton();
    });
    this.refreshMuteButton();
  }

  private refreshMuteButton(): void {
    const muted = this.sfx.isMuted();
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(muted ? 0x8c6e54 : 0xe8c474, 1);
    this.muteBtnBg.fillRoundedRect(-36, -15, 72, 30, 7);
    this.muteBtnBg.lineStyle(1.5, 0x4a2f12, 1);
    this.muteBtnBg.strokeRoundedRect(-36, -15, 72, 30, 7);
    this.muteBtnText.setText(muted ? 'MUTED' : 'SOUND');
  }

  private buildTelegramFrame(): void {
    this.telegramContainer = this.add.container(0, 0).setDepth(12);
    this.telegramBg = this.add.graphics();

    this.telegramHeaderText = this.add
      .text(0, 0, 'WESTERN HOMOPHONE TELEGRAPH', {
        fontFamily: 'Spectral, serif',
        fontSize: '18px',
        color: '#3b2412',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    this.telegramSenderText = this.add
      .text(0, 0, 'FROM: RANGER BARNABY', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#6b4728',
      })
      .setOrigin(0.5, 0.5);

    this.telegramHintText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#5c3c1e',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    // Delivered rubber ink stamp
    this.stampContainer = this.add.container(0, 0).setDepth(30).setVisible(false);
    const stBg = this.add.graphics();
    stBg.fillStyle(0xfdf5df, 0.92);
    stBg.fillRoundedRect(-108, -28, 216, 56, 8);
    stBg.lineStyle(4, 0xb82921, 1);
    stBg.strokeRoundedRect(-108, -28, 216, 56, 8);
    stBg.lineStyle(1.5, 0xb82921, 0.9);
    stBg.strokeRoundedRect(-101, -21, 202, 42, 5);
    const stText = this.add
      .text(0, 0, 'DELIVERED!', {
        fontFamily: 'Spectral, serif',
        fontSize: '30px',
        color: '#b82921',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);
    this.stampContainer.add([stBg, stText]);
    this.stampContainer.setAngle(-9);

    this.telegramContainer.add([
      this.telegramBg,
      this.telegramHeaderText,
      this.telegramSenderText,
      this.telegramHintText,
    ]);
  }

  private buildCrackleAlert(): void {
    this.crackleAlert = this.add.container(0, 0).setDepth(34).setVisible(false);
    this.crackleAlertBg = this.add.graphics();
    this.crackleAlertBg.fillStyle(0x1d2d44, 0.94);
    this.crackleAlertBg.fillRoundedRect(-155, -15, 310, 30, 8);
    this.crackleAlertBg.lineStyle(2, 0x5ce1e6, 1);
    this.crackleAlertBg.strokeRoundedRect(-155, -15, 310, 30, 8);

    this.crackleAlertText = this.add
      .text(0, 0, 'STATIC SURGE! CABLES SCRAMBLED!', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#8cf7ff',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    this.crackleAlert.add([this.crackleAlertBg, this.crackleAlertText]);
  }

  private buildTitleOverlay(): void {
    this.titleDim = this.add
      .rectangle(0, 0, 1280, 720, 0x160c06, 0.58)
      .setOrigin(0.5, 0.5)
      .setDepth(60)
      .setInteractive();

    this.titleOverlay = this.add.container(0, 0).setDepth(65);

    const card = this.add.graphics();
    // Brass & cream vintage plaque
    card.fillStyle(0x140b05, 0.65);
    card.fillRoundedRect(-256, -162, 520, 336, 18);
    card.fillStyle(0xb98d3c, 1);
    card.fillRoundedRect(-260, -168, 520, 336, 16);
    card.lineStyle(3, 0x4d3110, 1);
    card.strokeRoundedRect(-260, -168, 520, 336, 16);
    card.fillStyle(0xfbf3dc, 1);
    card.fillRoundedRect(-248, -156, 496, 312, 10);
    card.lineStyle(2, 0x8c632b, 1);
    card.strokeRoundedRect(-240, -148, 480, 296, 7);

    // Corner rivets
    for (const [rx, ry] of [
      [-252, -160],
      [252, -160],
      [-252, 160],
      [252, 160],
    ]) {
      card.fillStyle(0xf5d68a, 1);
      card.fillCircle(rx, ry, 4);
      card.lineStyle(1, 0x4d3110, 1);
      card.strokeCircle(rx, ry, 4);
    }

    const kicker = this.add
      .text(0, -124, 'WESTERN TELEGRAPH OFFICE • EST. 1924', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#7a5128',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    const title = this.add
      .text(0, -76, 'HOMOPHONE\nSWITCHBOARD', {
        fontFamily: 'Spectral, serif',
        fontSize: '40px',
        color: '#2c180a',
        fontStyle: 'bold',
        align: 'center',
        lineSpacing: -4,
      })
      .setOrigin(0.5, 0.5);

    const isCoarse =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches;
    const howTo = isCoarse
      ? 'Match the live comic panel!\nDrag or tap word plugs into telegram sockets.'
      : 'Match the live comic panel!\nDrag word plugs (or click plug → click socket).';

    const desc = this.add
      .text(0, 10, howTo, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#4a2e16',
        align: 'center',
        lineSpacing: 5,
      })
      .setOrigin(0.5, 0.5);

    this.titleHighScoreText = this.add
      .text(0, 52, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        color: '#9e2b25',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    // Tactile Brass Start Button
    const startBtn = this.createBrassButton(0, 104, 224, 52, 'START SHIFT', () => {
      this.startShift(false);
    });

    this.titleOverlay.add([card, kicker, title, desc, this.titleHighScoreText, startBtn]);
  }

  private refreshTitleHighScore(): void {
    if (this.saveData.highScore > 0) {
      this.titleHighScoreText.setText(
        `BEST SHIFT SCORE: ${this.saveData.highScore} (${this.saveData.bestAccuracy}% ACC)`,
      );
    } else {
      this.titleHighScoreText.setText('10 DISPATCHES • WATCH OUT FOR STATIC SURGES!');
    }
  }

  private buildEndOverlay(): void {
    this.endDim = this.add
      .rectangle(0, 0, 1280, 720, 0x160c06, 0.68)
      .setOrigin(0.5, 0.5)
      .setDepth(60)
      .setInteractive()
      .setVisible(false);

    this.endOverlay = this.add.container(0, 0).setDepth(65).setVisible(false);

    const card = this.add.graphics();
    card.fillStyle(0xb98d3c, 1);
    card.fillRoundedRect(-255, -172, 510, 344, 16);
    card.lineStyle(3, 0x4d3110, 1);
    card.strokeRoundedRect(-255, -172, 510, 344, 16);
    card.fillStyle(0xfbf3dc, 1);
    card.fillRoundedRect(-243, -160, 486, 320, 10);
    card.lineStyle(2, 0x8c632b, 1);
    card.strokeRoundedRect(-235, -152, 470, 304, 7);

    const heading = this.add
      .text(0, -118, 'SHIFT COMPLETE!', {
        fontFamily: 'Spectral, serif',
        fontSize: '36px',
        color: '#2c180a',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    this.endRankText = this.add
      .text(0, -76, 'RANK: MASTER TELEGRAPHIST', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        color: '#b82921',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    this.endStatsText = this.add
      .text(0, -4, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        color: '#3b2412',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5, 0.5);

    const playAgainBtn = this.createBrassButton(-105, 104, 190, 48, 'PLAY AGAIN', () => {
      this.startShift(false);
    });
    const shuffleBtn = this.createBrassButton(105, 104, 190, 48, 'SHUFFLE SHIFT', () => {
      this.startShift(true);
    });

    this.endOverlay.add([
      card,
      heading,
      this.endRankText,
      this.endStatsText,
      playAgainBtn,
      shuffleBtn,
    ]);
  }

  private createBrassButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    onClick: () => void,
  ): Phaser.GameObjects.Container {
    const btn = this.add.container(x, y);
    const bg = this.add.graphics();
    const drawBtn = (pressed: boolean, hover: boolean) => {
      bg.clear();
      const fill = pressed ? 0xb87e22 : hover ? 0xf2c863 : 0xdfa93e;
      bg.fillStyle(0x4d3110, 1);
      bg.fillRoundedRect(-w / 2, -h / 2 + 3, w, h, 10);
      bg.fillStyle(fill, 1);
      bg.fillRoundedRect(-w / 2, -h / 2 + (pressed ? 2 : 0), w, h, 10);
      bg.lineStyle(2.5, 0x3b2412, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2 + (pressed ? 2 : 0), w, h, 10);
    };
    drawBtn(false, false);

    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        color: '#241409',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    btn.add([bg, txt]);
    btn.setInteractive(
      new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h),
      Phaser.Geom.Rectangle.Contains,
    );
    if (btn.input) {
      btn.input.cursor = 'pointer';
    }
    btn.on('pointerover', () => drawBtn(false, true));
    btn.on('pointerout', () => drawBtn(false, false));
    btn.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event.stopPropagation();
      drawBtn(true, true);
      this.sfx.unlockAndStartBgm();
      this.sfx.playPlugPickup();
      onClick();
    });
    btn.on('pointerup', () => drawBtn(false, true));
    return btn;
  }

  private bindInputHandlers(): void {
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || !this.draggingCable) return;
      const dx = pointer.x - this.dragStartX;
      const dy = pointer.y - this.dragStartY;
      if (Math.hypot(dx, dy) > 8) {
        this.dragMoved = true;
      }
      if (this.dragMoved) {
        this.draggingCable.x = pointer.x;
        this.draggingCable.y = pointer.y;
        this.draggingCable.container.setPosition(pointer.x, pointer.y);
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || !this.draggingCable) return;
      const cable = this.draggingCable;
      this.draggingCable = null;
      cable.isDragging = false;

      if (this.dragMoved) {
        const target = this.findNearestOpenSocket(pointer.x, pointer.y, 78);
        if (target) {
          this.attemptPatch(cable, target);
        } else {
          this.returnCableHome(cable);
        }
        this.selectedCableId = null;
        this.updateCableHighlights();
      } else {
        // Tap/click without dragging toggles selection for tap-to-patch accessibility
        if (this.selectedCableId === cable.choice.id) {
          this.selectedCableId = null;
        } else {
          this.selectedCableId = cable.choice.id;
        }
        this.returnCableHome(cable);
        this.updateCableHighlights();
      }
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (ev.code === 'KeyM') {
        this.sfx.toggleMute();
        this.refreshMuteButton();
        return;
      }
      if (this.screen === 'title' && (ev.code === 'Space' || ev.code === 'Enter')) {
        this.startShift(false);
        return;
      }
      if (this.screen === 'gameover' && (ev.code === 'Space' || ev.code === 'Enter')) {
        this.startShift(false);
        return;
      }
      if (this.screen === 'playing' && !this.dispatchSolved) {
        if (ev.code === 'Digit1' || ev.code === 'Digit2' || ev.code === 'Digit3') {
          const idx = Number(ev.code.replace('Digit', '')) - 1;
          const cable = this.cables[idx];
          if (cable && cable.lockedSocketIndex === null) {
            this.sfx.unlockAndStartBgm();
            this.sfx.playPlugPickup();
            this.selectedCableId = cable.choice.id;
            this.updateCableHighlights();
          }
        } else if (ev.code === 'Enter' || ev.code === 'Space') {
          const selected = this.cables.find(
            (c) => c.choice.id === this.selectedCableId && c.lockedSocketIndex === null,
          );
          const openSocket = this.sockets.find((s) => !s.filled);
          if (selected && openSocket) {
            this.attemptPatch(selected, openSocket);
          }
        }
      }
    });
  }

  public startShift(shuffled: boolean): void {
    this.sfx.unlockAndStartBgm();
    this.screen = 'playing';
    this.isPaused = false;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.attempts = 0;
    this.correctCount = 0;
    this.dispatchIndex = 0;
    this.dispatchSolved = false;
    this.advanceTimer = 0;
    this.mistakeTimer = 0;
    this.crackleActiveTimer = 0;
    this.selectedCableId = null;
    this.draggingCable = null;

    this.dispatchOrder = [...DISPATCHES];
    if (shuffled) {
      for (let i = this.dispatchOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.dispatchOrder[i], this.dispatchOrder[j]] = [
          this.dispatchOrder[j],
          this.dispatchOrder[i],
        ];
      }
    }

    this.titleDim.setVisible(false);
    this.titleOverlay.setVisible(false);
    this.endDim.setVisible(false);
    this.endOverlay.setVisible(false);

    this.loadDispatch(0, true);
    this.updateHud();
  }

  private getCurrentDispatch(): DispatchConfig {
    return this.dispatchOrder[this.dispatchIndex] || DISPATCHES[0];
  }

  private loadDispatch(index: number, playArrivalSfx: boolean): void {
    this.dispatchIndex = index;
    const dispatch = this.getCurrentDispatch();
    this.dispatchSolved = false;
    this.advanceTimer = 0;
    this.mistakeTimer = 0;
    this.selectedCableId = null;
    this.draggingCable = null;
    this.crackleActiveTimer = 0;
    this.crackleCooldown = dispatch.isTongueTwister ? 5.8 : 7.5;
    this.crackleAlert.setVisible(false);
    this.stampContainer.setVisible(false);

    // Update Comic
    this.comic.setDispatch(dispatch.comicId);

    // Update Telegram text
    this.telegramHeaderText.setText(`WESTERN HOMOPHONE TELEGRAPH — ${dispatch.code}`);
    this.telegramSenderText.setText(`FROM: ${dispatch.sender}`);
    const isCoarse =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches;
    this.telegramHintText.setText(
      isCoarse
        ? 'Drag a word plug (or tap plug → tap socket) to patch!'
        : 'Drag a word plug into a brass socket (or click plug → click socket).',
    );
    this.telegramHintText.setColor('#5c3c1e');

    // Rebuild sockets & cables for this dispatch
    this.clearDispatchObjects();
    this.buildDispatchSentenceAndSockets(dispatch);
    this.buildDispatchCables(dispatch);

    this.layout(this.viewW, this.viewH);
    this.updateHud();

    if (playArrivalSfx) {
      this.sfx.playMorseArrival();
    }
  }

  private clearDispatchObjects(): void {
    for (const t of this.sentenceTexts) {
      t.destroy();
    }
    this.sentenceTexts = [];

    for (const s of this.sockets) {
      s.sprite.destroy();
      s.lamp.destroy();
      s.slotBg.destroy();
      s.wordText.destroy();
      s.hitZone.destroy();
    }
    this.sockets = [];

    for (const c of this.cables) {
      c.container.destroy();
    }
    this.cables = [];
  }

  private buildDispatchSentenceAndSockets(dispatch: DispatchConfig): void {
    for (const seg of dispatch.segments) {
      if (seg.type === 'text') {
        const txt = this.add
          .text(0, 0, seg.text, {
            fontFamily: 'SpaceMono, monospace',
            fontSize: '18px',
            color: '#241409',
            fontStyle: 'bold',
          })
          .setOrigin(0, 0.5)
          .setDepth(16);
        this.sentenceTexts.push(txt);
      } else {
        const slotBg = this.add.graphics().setDepth(15);
        const sprite = this.add.image(0, 0, 'brass_socket').setDepth(17);
        const lamp = this.add.image(0, 0, 'indicator_lamp').setDepth(17).setTint(0x7c6852);
        const wordText = this.add
          .text(0, 0, '______', {
            fontFamily: 'SpaceMono, monospace',
            fontSize: '16px',
            color: '#7a5128',
            fontStyle: 'bold',
          })
          .setOrigin(0.5, 0.5)
          .setDepth(18);
        const hitZone = this.add
          .zone(0, 0, 108, 66)
          .setDepth(19)
          .setInteractive({ useHandCursor: true });

        const socketObj: SocketObj = {
          blankIndex: seg.blankIndex,
          answer: seg.answer,
          x: 0,
          y: 0,
          hitRadius: 54,
          filled: false,
          filledWord: '',
          filledCableId: null,
          mistakes: 0,
          sprite,
          lamp,
          slotBg,
          wordText,
          hitZone,
        };

        hitZone.on('pointerdown', () => {
          if (this.screen !== 'playing' || this.dispatchSolved || socketObj.filled) return;
          if (this.selectedCableId) {
            const cable = this.cables.find(
              (c) => c.choice.id === this.selectedCableId && c.lockedSocketIndex === null,
            );
            if (cable) {
              this.attemptPatch(cable, socketObj);
            }
          }
        });

        this.sockets.push(socketObj);
      }
    }
  }

  private buildDispatchCables(dispatch: DispatchConfig): void {
    dispatch.choices.forEach((choice, idx) => {
      const container = this.add.container(0, 0).setDepth(26);
      const ringGfx = this.add.graphics();
      const plugImg = this.add.image(0, 0, 'brass_plug').setScale(0.24);
      const labelBg = this.add.graphics();
      const labelText = this.add
        .text(0, -36, choice.word, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '16px',
          color: '#fff9e8',
          fontStyle: 'bold',
        })
        .setOrigin(0.5, 0.5);

      container.add([ringGfx, plugImg, labelBg, labelText]);
      container.setInteractive(
        new Phaser.Geom.Rectangle(-56, -54, 112, 88),
        Phaser.Geom.Rectangle.Contains,
      );
      if (container.input) {
        container.input.cursor = 'grab';
      }

      const cableObj: CableObj = {
        choice,
        index: idx,
        anchorX: 0,
        anchorY: 0,
        homeX: 0,
        homeY: 0,
        x: 0,
        y: 0,
        lockedSocketIndex: null,
        isDragging: false,
        isPoppingBack: false,
        popTimer: 0,
        popStartX: 0,
        popStartY: 0,
        container,
        plugImg,
        ringGfx,
        labelBg,
        labelText,
      };

      container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.screen !== 'playing' || this.dispatchSolved) return;
        if (cableObj.lockedSocketIndex !== null) return;
        this.sfx.unlockAndStartBgm();
        this.sfx.playPlugPickup();
        // Clear any lingering mistake gag when player grabs a new cable
        if (this.mistakeTimer > 0) {
          this.mistakeTimer = 0;
          this.comic.clearMistake();
        }
        cableObj.isDragging = true;
        cableObj.isPoppingBack = false;
        this.draggingCable = cableObj;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.dragMoved = false;
        container.setDepth(32);
      });

      this.drawCableBadge(cableObj, false);
      this.cables.push(cableObj);
    });
  }

  private drawCableBadge(cable: CableObj, selected: boolean): void {
    const g = cable.ringGfx;
    const bg = cable.labelBg;
    g.clear();
    bg.clear();

    // Colored insulated collar ring around the brass plug
    g.lineStyle(selected ? 5 : 4, cable.choice.color, 1);
    g.strokeCircle(0, 0, 31);
    if (selected) {
      g.lineStyle(3, 0xffe14d, 1);
      g.strokeCircle(0, 0, 36);
    }

    // Word plaque tag above plug
    const w = Math.max(82, cable.choice.word.length * 12 + 24);
    bg.fillStyle(cable.choice.color, 1);
    bg.fillRoundedRect(-w / 2, -52, w, 30, 8);
    bg.lineStyle(selected ? 3 : 2, selected ? 0xffe14d : 0x241409, 1);
    bg.strokeRoundedRect(-w / 2, -52, w, 30, 8);
  }

  private updateCableHighlights(): void {
    for (const c of this.cables) {
      const isSelected = c.choice.id === this.selectedCableId && c.lockedSocketIndex === null;
      this.drawCableBadge(c, isSelected);
      if (c.lockedSocketIndex === null && !c.isDragging && !c.isPoppingBack) {
        c.y = isSelected ? c.homeY - 10 : c.homeY;
        c.container.setPosition(c.x, c.y);
      }
    }
  }

  private findNearestOpenSocket(x: number, y: number, maxDist: number): SocketObj | null {
    let best: SocketObj | null = null;
    let bestDist = maxDist;
    for (const s of this.sockets) {
      if (s.filled) continue;
      const d = Math.hypot(x - s.x, y - s.y);
      if (d < bestDist) {
        bestDist = d;
        best = s;
      }
    }
    return best;
  }

  private returnCableHome(cable: CableObj): void {
    cable.isPoppingBack = true;
    cable.popTimer = 0;
    cable.popStartX = cable.x;
    cable.popStartY = cable.y;
    cable.container.setDepth(26);
  }

  private attemptPatch(cable: CableObj, socket: SocketObj): void {
    this.attempts += 1;
    this.selectedCableId = null;
    const isCorrect = cable.choice.word.toLowerCase() === socket.answer.toLowerCase();

    if (isCorrect) {
      this.correctCount += 1;
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const dispatch = this.getCurrentDispatch();
      const basePts = dispatch.isTongueTwister ? 150 : 100;
      this.score += basePts + Math.min(this.streak - 1, 8) * 25;

      socket.filled = true;
      socket.filledWord = socket.answer;
      socket.filledCableId = cable.choice.id;
      socket.wordText.setText(socket.answer).setColor('#1e5c32');
      socket.lamp.setTint(0x63f58a);

      cable.lockedSocketIndex = socket.blankIndex;
      cable.x = socket.x;
      cable.y = socket.y + 18;
      cable.container.setPosition(cable.x, cable.y).setDepth(25);
      cable.labelText.setText(socket.answer);
      cable.labelText.setVisible(false);
      cable.labelBg.setVisible(false);
      cable.plugImg.setScale(0.18);
      cable.ringGfx.clear();
      cable.ringGfx.lineStyle(3, cable.choice.color, 1);
      cable.ringGfx.strokeCircle(0, 0, 22);

      this.sfx.playPlugSnap();
      this.spawnSparks(socket.x, socket.y, 0xffe14d, 14);
      this.drawSocketBox(socket, false);

      // Clear any previous mistake gag
      this.mistakeTimer = 0;
      this.comic.clearMistake();

      // Check if all blanks are filled
      if (this.sockets.every((s) => s.filled)) {
        this.onDispatchDelivered();
      }
    } else {
      // Wrong homophone -> hilarious literal mistake animation!
      this.streak = 0;
      socket.mistakes += 1;
      const dispatch = this.getCurrentDispatch();
      const gag = dispatch.wrongGags[cable.choice.word] ||
        dispatch.wrongGags[cable.choice.word.toLowerCase()] || {
          headline: 'MIXED SIGNALS!',
          subline: `"${cable.choice.word}" makes a goofy telegram here!`,
          sfx: 'boing' as const,
        };

      this.sfx.playWrongGag(gag.sfx);
      this.cameras.main.shake(180, 0.006);
      this.spawnSparks(socket.x, socket.y, 0xff5947, 16);

      // Briefly place plug at socket, then pop back home
      cable.x = socket.x;
      cable.y = socket.y + 10;
      cable.container.setPosition(cable.x, cable.y);
      this.returnCableHome(cable);

      // Show literal mistake gag in mini-comic preview
      this.comic.triggerMistake(cable.choice.word, gag.headline, gag.subline);
      this.mistakeTimer = 2.4;

      // Flash socket lamp red briefly
      socket.lamp.setTint(0xff4d4d);
      this.time.delayedCall(550, () => {
        if (!socket.filled && socket.lamp.active) {
          socket.lamp.setTint(0x7c6852);
        }
      });

      // Reveal helpful clue after 2 mistakes on this blank
      if (socket.mistakes >= 2) {
        this.telegramHintText.setText(dispatch.hint).setColor('#8f1d14');
      }
    }

    this.updateCableHighlights();
    this.updateHud();
  }

  private onDispatchDelivered(): void {
    this.dispatchSolved = true;
    this.crackleActiveTimer = 0;
    this.crackleAlert.setVisible(false);
    this.sfx.playDeliveredChime();
    this.comic.triggerSuccess();
    this.spawnSparks(this.telegramRect.x, this.telegramRect.y, 0xffe14d, 22);

    // Slam down the DELIVERED! stamp
    this.stampContainer
      .setPosition(this.telegramRect.x, this.telegramRect.y + 12)
      .setScale(1.6)
      .setAlpha(0)
      .setVisible(true);
    this.tweens.add({
      targets: this.stampContainer,
      scaleX: 1,
      scaleY: 1,
      alpha: 1,
      duration: 210,
      ease: 'Back.easeOut',
    });

    this.advanceTimer = 1.65;
  }

  private finishShift(): void {
    this.screen = 'gameover';
    this.sfx.playShiftComplete();

    const accuracy = this.getAccuracyPercent();
    const rank =
      accuracy >= 95
        ? 'MASTER TELEGRAPHIST'
        : accuracy >= 80
          ? 'CHIEF SWITCHBOARD OPERATOR'
          : 'JUNIOR DISPATCH CLERK';

    const isNewBest = this.score > this.saveData.highScore;
    this.saveData = {
      schemaVersion: 1,
      highScore: Math.max(this.saveData.highScore, this.score),
      bestAccuracy: Math.max(this.saveData.bestAccuracy, accuracy),
      shiftsCompleted: this.saveData.shiftsCompleted + 1,
    };
    saveState(SAVE_KEY, this.saveData).catch(() => {
      // Ignore storage errors gracefully
    });

    this.endRankText.setText(`RANK: ${rank}`);
    this.endStatsText.setText(
      [
        `FINAL SCORE: ${this.score}${isNewBest ? '  (NEW BEST!)' : ''}`,
        `ACCURACY: ${accuracy}%  (${this.correctCount}/${this.attempts})`,
        `BEST STREAK: ${this.bestStreak}`,
        `DISPATCHES DELIVERED: ${this.dispatchOrder.length}/${this.dispatchOrder.length}`,
      ].join('\n'),
    );

    this.endDim.setVisible(true);
    this.endOverlay.setVisible(true);
    this.refreshTitleHighScore();
  }

  private getAccuracyPercent(): number {
    if (this.attempts === 0) return 100;
    return Math.round((this.correctCount / this.attempts) * 100);
  }

  private updateHud(): void {
    const dispatch = this.getCurrentDispatch();
    this.hudDispatchText.setText(
      `DISPATCH ${this.dispatchIndex + 1}/${this.dispatchOrder.length}`,
    );
    this.hudTwisterBadge.setVisible(dispatch.isTongueTwister);
    this.hudScoreText.setText(`SCORE: ${this.score}  |  STREAK: ${this.streak}`);
    this.hudAccText.setText(`ACC: ${this.getAccuracyPercent()}%`);
  }

  private drawSocketBox(socket: SocketObj, hovered: boolean): void {
    const g = socket.slotBg;
    g.clear();
    const w = 104;
    const h = 34;
    const fill = socket.filled ? 0xdff5d8 : hovered ? 0xfff3b0 : 0xf4e4c1;
    const border = socket.filled ? 0x2f825b : hovered ? 0xd48b00 : 0x8c632b;
    g.fillStyle(fill, 1);
    g.fillRoundedRect(socket.x - w / 2, socket.y - 26, w, h, 7);
    g.lineStyle(hovered ? 3 : 2, border, 1);
    g.strokeRoundedRect(socket.x - w / 2, socket.y - 26, w, h, 7);
  }

  private spawnSparks(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 140;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0,
        maxLife: 0.25 + Math.random() * 0.25,
        color,
        size: 2.5 + Math.random() * 3,
      });
    }
  }

  private triggerCrackle(): void {
    this.crackleActiveTimer = 1.65;
    this.crackleScrambleTick = 0;
    this.sfx.playCrackle();
    this.crackleAlert.setVisible(true);
    for (const c of this.cables) {
      if (c.lockedSocketIndex === null) {
        this.spawnSparks(c.x, c.y, 0x70f3ff, 7);
      }
    }
  }

  private scrambleWord(word: string): string {
    const glyphs = '#@%&*?!$';
    let out = '';
    for (let i = 0; i < word.length; i++) {
      out +=
        Math.random() < 0.55
          ? glyphs[Math.floor(Math.random() * glyphs.length)]
          : word[Math.floor(Math.random() * word.length)];
    }
    return out;
  }

  private layout(w: number, h: number): void {
    // 1. Desk background cover
    const tex = this.textures.get('desk_bg').getSourceImage();
    const tw = tex ? tex.width : 2048;
    const th = tex ? tex.height : 1024;
    const bgScale = Math.max(w / tw, h / th);
    this.deskBg.setPosition(w / 2, h / 2).setScale(bgScale);

    // 2. Top HUD Bar
    const compact = h < 480 || w < 700;
    const hudH = compact ? 42 : 50;
    this.hudBg.clear();
    this.hudBg.fillStyle(0x24140a, 0.92);
    this.hudBg.fillRect(0, 0, w, hudH);
    this.hudBg.lineStyle(2.5, 0xc79a44, 1);
    this.hudBg.lineBetween(0, hudH, w, hudH);

    const hudY = hudH / 2;
    const hudFont = compact ? '12px' : '15px';
    this.hudDispatchText.setFontSize(hudFont).setPosition(16, hudY);
    this.hudTwisterBadge
      .setPosition(this.hudDispatchText.x + this.hudDispatchText.width + (compact ? 64 : 84), hudY)
      .setScale(compact ? 0.8 : 1);
    this.hudScoreText.setFontSize(hudFont).setPosition(w * 0.52, hudY);
    this.muteBtn.setPosition(w - 50, hudY).setScale(compact ? 0.88 : 1);
    this.hudAccText
      .setFontSize(compact ? '11px' : '14px')
      .setPosition(w - (compact ? 96 : 106), hudY);

    // 3. Bottom Cable Tray
    const trayH = compact ? 92 : 124;
    this.trayRect = { x: 0, y: h - trayH, w, h: trayH };
    this.trayGfx.clear();
    this.trayGfx.fillStyle(0x1b110a, 0.94);
    this.trayGfx.fillRect(0, h - trayH, w, trayH);
    this.trayGfx.lineStyle(3, 0xb98d3c, 1);
    this.trayGfx.lineBetween(0, h - trayH, w, h - trayH);
    this.trayGfx.lineStyle(1, 0x5c3c14, 1);
    this.trayGfx.lineBetween(0, h - trayH + 5, w, h - trayH + 5);

    this.crackleAlert.setPosition(w / 2, h - trayH - 18).setScale(compact ? 0.85 : 1);

    // 4. Middle Playfield (Comic left, Telegram right — or stacked on tall portrait)
    const playTop = hudH + (compact ? 8 : 16);
    const playBottom = h - trayH - (compact ? 10 : 18);
    const playH = Math.max(180, playBottom - playTop);
    const isPortrait = w < 620 && h > w;

    if (isPortrait) {
      // Stacked vertically on portrait phone
      const comicH = playH * 0.44;
      const comicBase = this.comic.getBaseSize();
      const comicScale = Math.min((w - 28) / (comicBase.width + 20), comicH / (comicBase.height + 20));
      this.comic.container
        .setPosition(w / 2, playTop + comicH * 0.5)
        .setScale(comicScale);

      const tgY = playTop + comicH + 10;
      const tgH = Math.max(140, playBottom - tgY);
      this.telegramRect = { x: w / 2, y: tgY + tgH / 2, w: w - 24, h: tgH };
      this.telegraphKeyProp.setVisible(false);
    } else {
      // Side-by-side landscape layout
      const gap = compact ? 14 : 24;
      const padX = compact ? 14 : 28;
      const availW = w - padX * 2 - gap;
      const leftW = availW * 0.42;
      const rightW = availW * 0.58;

      const comicBase = this.comic.getBaseSize();
      const comicScale = Math.min(
        leftW / (comicBase.width + 24),
        playH / (comicBase.height + 24),
        1.15,
      );
      const comicX = padX + leftW * 0.5;
      const comicY = playTop + playH * 0.5;
      this.comic.container.setPosition(comicX, comicY).setScale(comicScale);

      const tgW = Math.min(rightW, 640);
      const tgH = Math.min(playH, compact ? 235 : 340);
      const tgX = padX + leftW + gap + rightW * 0.5;
      const tgY = playTop + playH * 0.5;
      this.telegramRect = { x: tgX, y: tgY, w: tgW, h: tgH };

      // Decorative Morse telegraph key on bottom-right corner of desk when roomy
      const showKey = w >= 920 && h >= 560;
      this.telegraphKeyProp
        .setVisible(showKey)
        .setPosition(w - 64, h - trayH - 56)
        .setScale(0.32);
    }

    // Redraw Telegram Card & Flow Sentence + Sockets
    this.layoutTelegramContents(compact);

    // Layout Cables in Tray
    this.layoutCables(compact);

    // Layout Overlays
    const overlayScale = Math.min(1, (w - 24) / 540, (h - 24) / 370);
    this.titleDim.setPosition(w / 2, h / 2).setSize(w, h);
    this.titleOverlay.setPosition(w / 2, h / 2).setScale(overlayScale);
    this.endDim.setPosition(w / 2, h / 2).setSize(w, h);
    this.endOverlay.setPosition(w / 2, h / 2).setScale(overlayScale);
  }

  private layoutTelegramContents(compact: boolean): void {
    const { x, y, w, h } = this.telegramRect;
    this.telegramContainer.setPosition(x, y);

    const g = this.telegramBg;
    g.clear();
    // Paper drop shadow
    g.fillStyle(0x140b05, 0.45);
    g.fillRoundedRect(-w / 2 + 5, -h / 2 + 7, w, h, 8);
    // Warm vintage cream paper
    g.fillStyle(0xfbf2d8, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    g.lineStyle(2.5, 0x6e4b23, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
    // Inner telegram rule
    g.lineStyle(1.5, 0xb89358, 0.85);
    g.strokeRoundedRect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 5);
    // Header divider line
    const headerDivY = -h / 2 + (compact ? 46 : 58);
    g.lineStyle(1.5, 0x8c632b, 0.8);
    g.lineBetween(-w / 2 + 18, headerDivY, w / 2 - 18, headerDivY);

    this.telegramHeaderText
      .setFontSize(compact ? '13px' : '17px')
      .setPosition(0, -h / 2 + (compact ? 21 : 25));
    this.telegramSenderText
      .setFontSize(compact ? '10px' : '12px')
      .setPosition(0, -h / 2 + (compact ? 37 : 45));
    this.telegramHintText
      .setFontSize(compact ? '10px' : '12px')
      .setWordWrapWidth(w - 36)
      .setPosition(0, h / 2 - (compact ? 18 : 24));

    // Flow sentence tokens (words + blank sockets) cleanly into wrapped lines
    const dispatch = this.getCurrentDispatch();
    const fontSize = compact ? 14 : 18;
    const socketSlotW = compact ? 88 : 110;
    const lineHeight = compact ? 52 : 68;
    const maxLineW = w - 44;

    interface FlowItem {
      kind: 'word' | 'blank';
      width: number;
      textObj?: Phaser.GameObjects.Text;
      socketObj?: SocketObj;
    }

    // Build word-by-word tokens reusing existing text objects? Simpler: measure segments and wrap!
    // Since segments can contain multiple words, let's position each text segment or split if needed.
    // Even cleaner: rebuild crisp word-level layout for the sentence!
    for (const t of this.sentenceTexts) {
      t.destroy();
    }
    this.sentenceTexts = [];

    const items: FlowItem[] = [];
    let blankCursor = 0;

    for (const seg of dispatch.segments) {
      if (seg.type === 'text') {
        const parts = seg.text.split(/(\s+)/).filter((p) => p.length > 0);
        for (const p of parts) {
          if (/^\s+$/.test(p)) continue;
          const txt = this.add
            .text(0, 0, p, {
              fontFamily: 'SpaceMono, monospace',
              fontSize: `${fontSize}px`,
              color: '#241409',
              fontStyle: 'bold',
            })
            .setOrigin(0, 0.5)
            .setDepth(16);
          this.sentenceTexts.push(txt);
          items.push({ kind: 'word', width: txt.width + 8, textObj: txt });
        }
      } else {
        const sock = this.sockets[blankCursor++];
        if (sock) {
          items.push({ kind: 'blank', width: socketSlotW + 8, socketObj: sock });
        }
      }
    }

    // Wrap items into rows
    const rows: FlowItem[][] = [];
    let currentRow: FlowItem[] = [];
    let currentW = 0;

    for (const item of items) {
      if (currentRow.length > 0 && currentW + item.width > maxLineW) {
        rows.push(currentRow);
        currentRow = [item];
        currentW = item.width;
      } else {
        currentRow.push(item);
        currentW += item.width;
      }
    }
    if (currentRow.length > 0) rows.push(currentRow);

    const contentTop = y + headerDivY + 14;
    const contentBottom = y + h / 2 - (compact ? 34 : 44);
    const totalRowsH = rows.length * lineHeight;
    const startY =
      contentTop + Math.max(20, (contentBottom - contentTop - totalRowsH) * 0.5) + lineHeight * 0.45;

    rows.forEach((row, rIdx) => {
      const rowW = row.reduce((acc, it) => acc + it.width, 0);
      let cursorX = x - rowW / 2;
      const rowY = startY + rIdx * lineHeight;

      for (const item of row) {
        if (item.kind === 'word' && item.textObj) {
          item.textObj.setPosition(cursorX + 4, rowY - 6);
        } else if (item.kind === 'blank' && item.socketObj) {
          const s = item.socketObj;
          s.x = cursorX + item.width / 2;
          s.y = rowY + 4;
          s.sprite.setPosition(s.x, s.y + 20).setScale(compact ? 0.13 : 0.16);
          s.lamp.setPosition(s.x + (compact ? 34 : 42), s.y - 24).setScale(compact ? 0.08 : 0.095);
          s.wordText.setFontSize(compact ? '13px' : '15px').setPosition(s.x, s.y - 12);
          s.hitZone.setPosition(s.x, s.y).setSize(socketSlotW + 10, compact ? 54 : 66);
          this.drawSocketBox(s, false);

          // If a cable is already locked into this socket, keep it synced on resize
          if (s.filledCableId) {
            const lockedCable = this.cables.find((c) => c.choice.id === s.filledCableId);
            if (lockedCable) {
              lockedCable.x = s.x;
              lockedCable.y = s.y + 20;
              lockedCable.container.setPosition(lockedCable.x, lockedCable.y);
            }
          }
        }
        cursorX += item.width;
      }
    });

    if (this.stampContainer.visible) {
      this.stampContainer.setPosition(x, y + 12);
    }
  }

  private layoutCables(compact: boolean): void {
    const count = this.cables.length;
    if (count === 0) return;

    const span = Math.min(this.viewW - 120, count * (compact ? 150 : 200));
    const startX = this.viewW / 2 - span / 2;
    const step = count > 1 ? span / (count - 1) : 0;
    const plugY = this.trayRect.y + this.trayRect.h * 0.56;
    const anchorY = this.viewH + 14;

    this.cables.forEach((c, idx) => {
      const hx = count === 1 ? this.viewW / 2 : startX + idx * step;
      c.anchorX = hx;
      c.anchorY = anchorY;
      c.homeX = hx;
      c.homeY = plugY;

      if (c.lockedSocketIndex === null && !c.isDragging) {
        c.x = hx;
        c.y = c.choice.id === this.selectedCableId ? plugY - 10 : plugY;
        c.container.setPosition(c.x, c.y).setScale(compact ? 0.86 : 1);
      } else if (c.lockedSocketIndex !== null) {
        c.container.setScale(compact ? 0.82 : 1);
      }
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.stepSimulation(dt);
  }

  private stepSimulation(dt: number): void {
    if (this.isPaused) return;
    this.animClock += dt;
    this.comic.update(dt);

    // Update spring pop-back cables
    for (const c of this.cables) {
      if (c.isPoppingBack) {
        c.popTimer += dt * 4.5;
        const p = Math.min(1, c.popTimer);
        const ease = 1 - Math.pow(1 - p, 3);
        c.x = Phaser.Math.Linear(c.popStartX, c.homeX, ease);
        c.y = Phaser.Math.Linear(c.popStartY, c.homeY, ease);
        c.container.setPosition(c.x, c.y);
        if (p >= 1) {
          c.isPoppingBack = false;
        }
      }
    }

    if (this.screen === 'playing') {
      // Mistake gag recovery timer
      if (this.mistakeTimer > 0) {
        this.mistakeTimer -= dt;
        if (this.mistakeTimer <= 0) {
          this.mistakeTimer = 0;
          this.comic.clearMistake();
        }
      }

      // Auto-advance after dispatch delivered
      if (this.dispatchSolved && this.advanceTimer > 0) {
        this.advanceTimer -= dt;
        if (this.advanceTimer <= 0) {
          this.advanceTimer = 0;
          if (this.dispatchIndex + 1 < this.dispatchOrder.length) {
            this.loadDispatch(this.dispatchIndex + 1, true);
          } else {
            this.finishShift();
          }
        }
      }

      // Electrical crackles on enabled dispatches
      const dispatch = this.getCurrentDispatch();
      if (!this.dispatchSolved && dispatch.crackleEnabled) {
        if (this.crackleActiveTimer > 0) {
          this.crackleActiveTimer -= dt;
          this.crackleScrambleTick += dt;
          if (this.crackleScrambleTick >= 0.08) {
            this.crackleScrambleTick = 0;
            for (const c of this.cables) {
              if (c.lockedSocketIndex === null) {
                c.labelText.setText(this.scrambleWord(c.choice.word));
              }
            }
          }
          // Subtle jitter on unlocked cables
          for (const c of this.cables) {
            if (c.lockedSocketIndex === null && !c.isDragging && !c.isPoppingBack) {
              c.container.setPosition(
                c.x + (Math.random() - 0.5) * 5,
                c.y + (Math.random() - 0.5) * 4,
              );
            }
          }
          if (this.crackleActiveTimer <= 0) {
            this.crackleActiveTimer = 0;
            this.crackleAlert.setVisible(false);
            this.crackleCooldown = dispatch.isTongueTwister ? 7.2 : 9.0;
            for (const c of this.cables) {
              if (c.lockedSocketIndex === null) {
                c.labelText.setText(c.choice.word);
                c.container.setPosition(c.x, c.y);
              }
            }
          }
        } else {
          this.crackleCooldown -= dt;
          if (this.crackleCooldown <= 0) {
            this.triggerCrackle();
          }
        }
      }
    }

    // Highlight hovered socket when dragging
    if (this.draggingCable && this.dragMoved) {
      const nearest = this.findNearestOpenSocket(this.draggingCable.x, this.draggingCable.y, 78);
      for (const s of this.sockets) {
        if (!s.filled) {
          this.drawSocketBox(s, s === nearest);
        }
      }
    }

    // Draw flexible curved cables & electric arcs + sparks
    this.renderCablesAndEffects(dt);
  }

  private renderCablesAndEffects(dt: number): void {
    const cg = this.cableGfx;
    cg.clear();

    for (const c of this.cables) {
      const sx = c.anchorX;
      const sy = c.anchorY;
      const ex = c.x;
      const ey = c.y;
      const midX = (sx + ex) * 0.5;
      const sag = Math.min(72, Math.hypot(ex - sx, ey - sy) * 0.24 + 18);
      const midY = Math.max(sy, ey) + sag * 0.35;

      const curve = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(sx, sy),
        new Phaser.Math.Vector2(midX, midY),
        new Phaser.Math.Vector2(ex, ey),
      );
      const pts = curve.getPoints(18);

      // Dark cable shadow/outline
      cg.lineStyle(12, 0x1a0e07, 0.85);
      cg.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? cg.moveTo(p.x, p.y + 3) : cg.lineTo(p.x, p.y + 3)));
      cg.strokePath();

      // Main color-coded braided cable
      cg.lineStyle(8, c.choice.color, 1);
      cg.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? cg.moveTo(p.x, p.y) : cg.lineTo(p.x, p.y)));
      cg.strokePath();

      // Subtle glossy highlight along cord
      cg.lineStyle(2, 0xfff3d1, 0.45);
      cg.beginPath();
      pts.forEach((p, idx) => (idx === 0 ? cg.moveTo(p.x - 1, p.y - 1) : cg.lineTo(p.x - 1, p.y - 1)));
      cg.strokePath();
    }

    // Sparks & electric crackle arcs
    const sg = this.sparkGfx;
    sg.clear();

    if (this.crackleActiveTimer > 0 && this.cables.length >= 2) {
      const unlocked = this.cables.filter((c) => c.lockedSocketIndex === null);
      for (let i = 0; i < unlocked.length - 1; i++) {
        const a = unlocked[i];
        const b = unlocked[i + 1];
        this.drawElectricArc(sg, a.x, a.y - 18, b.x, b.y - 18);
      }
    }

    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 260 * dt;
      const alpha = 1 - sp.life / sp.maxLife;
      sg.fillStyle(sp.color, alpha);
      sg.fillCircle(sp.x, sp.y, sp.size * alpha);
    }
  }

  private drawElectricArc(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
  ): void {
    const segs = 8;
    const pts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const jitter = i === 0 || i === segs ? 0 : (Math.random() - 0.5) * 26;
      pts.push({
        x: Phaser.Math.Linear(x1, x2, t),
        y: Phaser.Math.Linear(y1, y2, t) + jitter,
      });
    }
    g.lineStyle(5, 0x3ad8ff, 0.55);
    g.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
    g.strokePath();

    g.lineStyle(2, 0xfff8b0, 1);
    g.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
    g.strokePath();
  }

  private getSnapshot(): GameStateSnapshot {
    const filled = this.sockets.filter((s) => s.filled).length;
    return {
      screen: this.screen,
      score: this.score,
      highScore: this.saveData.highScore,
      streak: this.streak,
      bestStreak: this.bestStreak,
      accuracy: this.getAccuracyPercent(),
      attempts: this.attempts,
      correctCount: this.correctCount,
      dispatchIndex: this.dispatchIndex,
      totalDispatches: this.dispatchOrder.length,
      blanksFilled: filled,
      totalBlanks: this.sockets.length,
      crackleActive: this.crackleActiveTimer > 0,
      lives: 3,
      player: {
        x: Math.round(this.telegramRect.x),
        y: Math.round(this.telegramRect.y),
      },
    };
  }

  private registerGameHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
      },
      pause(): void {
        self.isPaused = true;
      },
      resume(): void {
        self.isPaused = false;
      },
      start(): void {
        self.startShift(false);
      },
      restart(): void {
        self.startShift(false);
      },
    };
  }
}
