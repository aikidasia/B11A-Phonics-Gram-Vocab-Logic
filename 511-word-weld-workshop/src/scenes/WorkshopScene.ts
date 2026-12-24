import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import {
  BASE_WORDS,
  SCENARIOS,
  findRecipe,
  findReversedRecipe,
  getSillyQuip,
} from '../data/puzzles';
import { generateAllWorkshopTextures } from '../art/iconRenderer';
import { renderScenarioArt, SCENARIO_TEX_W, SCENARIO_TEX_H } from '../art/scenarioRenderer';
import { soundBank } from '../audio/soundBank';
import type { GameScreen, GameStateSnapshot, SaveData, ScenarioDef } from '../types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestStars: 0,
  workshopsCompleted: 0,
  discoveredCompounds: [],
};

interface TokenCard {
  index: number;
  wordId: string;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  icon: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  keyBadge: Phaser.GameObjects.Container;
  homeX: number;
  homeY: number;
  cardW: number;
  cardH: number;
  placedSlot: number | null; // 0 or 1 or null
  dragStartX: number;
  dragStartY: number;
  wasDragged: boolean;
}

interface ActiveSpark {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  rotSpeed: number;
}

interface ActiveSmoke {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  startScale: number;
}

export class WorkshopScene extends Phaser.Scene {
  // Run state
  public screen: GameScreen = 'title';
  public score = 0;
  public lives = 3;
  public puzzleIndex = 0;
  public bonusCount = 0;
  public welding = false;

  private slots: [TokenCard | null, TokenCard | null] = [null, null];
  private cards: TokenCard[] = [];
  private discoveredInRun = new Set<string>();
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private nonsenseCount = 0;
  private isCoarsePointer = false;
  private elapsedTime = 0;
  private electricTimer = 0;
  private hintActive = false;

  // Layout metrics
  private viewW = 1280;
  private viewH = 720;
  private slotPositions: [{ x: number; y: number }, { x: number; y: number }] = [
    { x: 600, y: 380 },
    { x: 760, y: 380 },
  ];
  private slotW = 110;
  private slotH = 110;
  private chamberPos = { x: 680, y: 340 };
  private scenarioPos = { x: 300, y: 270 };
  private pressBaseY = 360;
  private pressScale = 0.6;
  private smithBaseY = 390;

  // Core display objects
  private bgImage!: Phaser.GameObjects.Image;
  private pressSprite!: Phaser.GameObjects.Image;
  private smithSprite!: Phaser.GameObjects.Image;
  private chamberGlow!: Phaser.GameObjects.Arc;
  private electricGfx!: Phaser.GameObjects.Graphics;

  // Scenario display
  private scenarioContainer!: Phaser.GameObjects.Container;
  private scenarioFrameGfx!: Phaser.GameObjects.Graphics;
  private scenarioImg!: Phaser.GameObjects.Image;
  private scenarioTitleText!: Phaser.GameObjects.Text;
  private scenarioClueText!: Phaser.GameObjects.Text;

  // Press slots
  private slotContainers: [Phaser.GameObjects.Container, Phaser.GameObjects.Container] = [] as any;
  private slotGfx: [Phaser.GameObjects.Graphics, Phaser.GameObjects.Graphics] = [] as any;
  private slotHintTexts: [Phaser.GameObjects.Text, Phaser.GameObjects.Text] = [] as any;
  private plusBadge!: Phaser.GameObjects.Container;

  // HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private progressPillGfx!: Phaser.GameObjects.Graphics;
  private progressText!: Phaser.GameObjects.Text;
  private starText!: Phaser.GameObjects.Text;
  private bonusPillGfx!: Phaser.GameObjects.Graphics;
  private bonusText!: Phaser.GameObjects.Text;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteLabel!: Phaser.GameObjects.Text;
  private hintBtn!: Phaser.GameObjects.Container;
  private clearBtn!: Phaser.GameObjects.Container;
  private promptHintText!: Phaser.GameObjects.Text;

  // Toast / feedback banner
  private toastContainer!: Phaser.GameObjects.Container;
  private toastGfx!: Phaser.GameObjects.Graphics;
  private toastText!: Phaser.GameObjects.Text;
  private toastTimer?: Phaser.Time.TimerEvent;

  // Morphed invention popup
  private morphContainer!: Phaser.GameObjects.Container;

  // Overlays
  private titleOverlay!: Phaser.GameObjects.Container;
  private summaryOverlay!: Phaser.GameObjects.Container;

  // Active lightweight VFX pools
  private sparks: ActiveSpark[] = [];
  private smokes: ActiveSmoke[] = [];

  // Resize listener cleanup
  private boundResize?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'WorkshopScene' });
  }

  preload(): void {
    this.load.image('workshop_bg', 'assets/backgrounds/workshop_bg.png');
    this.load.image('fusion_press', 'assets/sprites/fusion_press.png');
    this.load.image('gadget_smith', 'assets/sprites/gadget_smith.png');
  }

  create(): void {
    // Reset per-run flags (singleton scene safety)
    this.screen = 'title';
    this.score = 0;
    this.lives = 3;
    this.puzzleIndex = 0;
    this.bonusCount = 0;
    this.welding = false;
    this.slots = [null, null];
    this.cards = [];
    this.sparks = [];
    this.smokes = [];
    this.discoveredInRun.clear();
    this.nonsenseCount = 0;
    this.elapsedTime = 0;
    this.electricTimer = 0;
    this.hintActive = false;
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(pointer: coarse)').matches);

    this.viewW = this.scale.width;
    this.viewH = this.scale.height;

    generateAllWorkshopTextures(this);
    void soundBank.preload();
    void this.hydrateSave();

    // 1. Background
    this.bgImage = this.add.image(this.viewW / 2, this.viewH / 2, 'workshop_bg').setDepth(0);

    // 2. Chamber glow (behind press hollow arch)
    this.chamberGlow = this.add
      .circle(this.chamberPos.x, this.chamberPos.y, 48, 0x38bdf8, 0.35)
      .setDepth(4);

    // 3. Fusion Press & Gadget-Smith Mascot
    this.pressSprite = this.add.image(this.chamberPos.x, this.pressBaseY, 'fusion_press').setDepth(5);
    this.smithSprite = this.add.image(this.viewW * 0.88, this.smithBaseY, 'gadget_smith').setDepth(6);

    // 4. Electric arcs layer
    this.electricGfx = this.add.graphics().setDepth(28);

    // 5. Visual Scenario Frame
    this.createScenarioFrame();

    // 6. Press Slots (Slot A + Slot B)
    this.createPressSlots();

    // 7. HUD
    this.createHud();

    // 8. Toast Banner
    this.createToast();

    // 9. Morphed Invention Pop Container
    this.morphContainer = this.add.container(0, 0).setDepth(35).setVisible(false);

    // 10. Title & Summary Overlays
    this.createTitleOverlay();
    this.createSummaryOverlay();

    // 11. Keyboard shortcuts
    this.bindKeyboard();

    // 12. Initial layout & resize listener
    this.layoutAll(this.viewW, this.viewH);
    this.boundResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutAll(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResize);

    // Prepare first scenario behind the title overlay so the workshop looks alive!
    this.loadScenario(0, false);

    // Cleanup on shutdown
    this.events.once('shutdown', () => {
      if (this.boundResize) {
        this.scale.off('resize', this.boundResize);
      }
      this.toastTimer?.remove(false);
    });
  }

  private async hydrateSave(): Promise<void> {
    try {
      const loaded = await loadState<Partial<SaveData>>('word_weld_save', DEFAULT_SAVE);
      if (loaded && typeof loaded === 'object') {
        this.saveData = {
          ...structuredClone(DEFAULT_SAVE),
          ...loaded,
          bestStars: Number.isFinite(loaded.bestStars) ? (loaded.bestStars as number) : 0,
          workshopsCompleted: Number.isFinite(loaded.workshopsCompleted)
            ? (loaded.workshopsCompleted as number)
            : 0,
          discoveredCompounds: Array.isArray(loaded.discoveredCompounds)
            ? [...loaded.discoveredCompounds]
            : [],
        };
      }
    } catch {
      // Ignore storage errors gracefully
    }
  }

  private persistSave(): void {
    const merged = new Set([
      ...this.saveData.discoveredCompounds,
      ...Array.from(this.discoveredInRun),
    ]);
    this.saveData = {
      schemaVersion: 1,
      bestStars: Math.max(this.saveData.bestStars, this.score),
      workshopsCompleted: this.saveData.workshopsCompleted,
      discoveredCompounds: Array.from(merged),
    };
    void saveState('word_weld_save', this.saveData);
  }

  private createScenarioFrame(): void {
    this.scenarioContainer = this.add.container(0, 0).setDepth(10);
    this.scenarioFrameGfx = this.add.graphics();
    renderScenarioArt(this, 'scenario_canvas', SCENARIOS[0].id, false);
    this.scenarioImg = this.add.image(0, -14, 'scenario_canvas');
    this.scenarioTitleText = this.add
      .text(0, -104, 'BLUEPRINT PUZZLE #1', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#fef08a',
        stroke: '#1b2845',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.scenarioClueText = this.add
      .text(0, 88, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '16px',
        color: '#ffffff',
        align: 'center',
        wordWrap: { width: 320 },
      })
      .setOrigin(0.5);

    this.scenarioContainer.add([
      this.scenarioFrameGfx,
      this.scenarioImg,
      this.scenarioTitleText,
      this.scenarioClueText,
    ]);
  }

  private createPressSlots(): void {
    const labels = ['WORD 1', 'WORD 2'];
    for (let i = 0; i < 2; i++) {
      const container = this.add.container(0, 0).setDepth(14);
      const gfx = this.add.graphics();
      const hint = this.add
        .text(0, 0, labels[i], {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '16px',
          color: '#bae6fd',
          stroke: '#1b2845',
          strokeThickness: 3,
        })
        .setOrigin(0.5);
      container.add([gfx, hint]);
      container.setInteractive(
        new Phaser.Geom.Rectangle(-60, -60, 120, 120),
        Phaser.Geom.Rectangle.Contains,
      );
      container.on('pointerdown', () => {
        if (this.screen !== 'playing' || this.welding) return;
        const placed = this.slots[i];
        if (placed) {
          soundBank.play('gear_click', { rate: 0.9 });
          this.returnCardToTray(placed);
          this.redrawSlots();
        }
      });
      this.slotContainers[i] = container;
      this.slotGfx[i] = gfx;
      this.slotHintTexts[i] = hint;
    }

    // Plus badge between slots
    this.plusBadge = this.add.container(0, 0).setDepth(15);
    const plusGfx = this.add.graphics();
    plusGfx.fillStyle(0xfacc15, 1);
    plusGfx.lineStyle(3.5, 0x1b2845, 1);
    plusGfx.fillCircle(0, 0, 18);
    plusGfx.strokeCircle(0, 0, 18);
    const plusTxt = this.add
      .text(0, 0, '+', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '26px',
        color: '#1b2845',
      })
      .setOrigin(0.5);
    this.plusBadge.add([plusGfx, plusTxt]);
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(40);

    // Progress & stars pill (left)
    this.progressPillGfx = this.add.graphics();
    this.progressText = this.add
      .text(0, 0, 'Puzzle 1 / 10', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '19px',
        color: '#ffffff',
        stroke: '#1b2845',
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5);
    this.starText = this.add
      .text(0, 0, '★ 0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#fde047',
        stroke: '#1b2845',
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5);

    // Bonus inventions pill
    this.bonusPillGfx = this.add.graphics();
    this.bonusText = this.add
      .text(0, 0, 'Bonus: 0', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#bae6fd',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    // Control prompt strip
    this.promptHintText = this.add
      .text(
        0,
        0,
        this.isCoarsePointer
          ? 'Tap or drag two words into the Fusion Press!'
          : 'Drag, click, or press 1–6 to weld two words! (Esc to clear)',
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '14px',
          color: '#e0f2fe',
          backgroundColor: 'rgba(15, 30, 52, 0.72)',
          padding: { x: 12, y: 4 },
        },
      )
      .setOrigin(0.5);

    // Hint button
    this.hintBtn = this.makePillButton('HINT', 0x0284c7, 0xffffff, () => {
      if (this.screen !== 'playing' || this.welding) return;
      this.triggerHint();
    });

    // Clear button
    this.clearBtn = this.makePillButton('CLEAR', 0x475569, 0xffffff, () => {
      if (this.screen !== 'playing' || this.welding) return;
      this.clearSlots();
    });

    // Mute button
    this.muteBtn = this.makePillButton('SFX ON', 0xd97706, 0xffffff, () => {
      const muted = soundBank.toggleMute();
      this.muteLabel.setText(muted ? 'MUTED' : 'SFX ON');
    });
    this.muteLabel = this.muteBtn.getAt(1) as Phaser.GameObjects.Text;
    this.muteLabel.setText(soundBank.isMuted() ? 'MUTED' : 'SFX ON');

    this.hudContainer.add([
      this.progressPillGfx,
      this.progressText,
      this.starText,
      this.bonusPillGfx,
      this.bonusText,
      this.promptHintText,
      this.hintBtn,
      this.clearBtn,
      this.muteBtn,
    ]);
  }

  private makePillButton(
    label: string,
    fillColor: number,
    textColor: number,
    onClick: () => void,
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const w = 86;
    const h = 44;
    const g = this.add.graphics();
    g.fillStyle(0x1b2845, 0.45);
    g.fillRoundedRect(-w / 2, -h / 2 + 3, w, h, 12);
    g.fillStyle(fillColor, 1);
    g.lineStyle(3, 0x1b2845, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);

    const t = this.add
      .text(0, 0, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '15px',
        color: `#${textColor.toString(16).padStart(6, '0')}`,
        stroke: '#1b2845',
        strokeThickness: 2,
      })
      .setOrigin(0.5);

    c.add([g, t]);
    c.setInteractive(new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h), Phaser.Geom.Rectangle.Contains);
    c.on('pointerdown', () => {
      soundBank.unlockAndStartBgm();
      this.tweens.add({ targets: c, scale: 0.92, duration: 70, yoyo: true });
      onClick();
    });
    return c;
  }

  private createToast(): void {
    this.toastContainer = this.add.container(0, 0).setDepth(36).setAlpha(0);
    this.toastGfx = this.add.graphics();
    this.toastText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '17px',
        color: '#ffffff',
        fontStyle: 'bold',
        align: 'center',
      })
      .setOrigin(0.5);
    this.toastContainer.add([this.toastGfx, this.toastText]);
  }

  private showToast(message: string, accentColor = 0x0ea5e9, durationMs = 2400): void {
    this.toastTimer?.remove(false);
    this.toastText.setText(message);
    const padX = 24;
    const padY = 10;
    const bw = Math.max(240, Math.min(this.viewW - 40, this.toastText.width + padX * 2));
    const bh = Math.max(42, this.toastText.height + padY * 2);

    this.toastGfx.clear();
    this.toastGfx.fillStyle(0x0f172a, 0.92);
    this.toastGfx.lineStyle(3.5, accentColor, 1);
    this.toastGfx.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
    this.toastGfx.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);

    this.toastContainer.setAlpha(1).setScale(0.9);
    this.tweens.add({
      targets: this.toastContainer,
      scale: 1,
      duration: 180,
      ease: 'Back.easeOut',
    });

    this.toastTimer = this.time.delayedCall(durationMs, () => {
      this.tweens.add({
        targets: this.toastContainer,
        alpha: 0,
        duration: 240,
      });
    });
  }

  private createTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0).setDepth(60);

    const scrim = this.add.rectangle(0, 0, 2000, 1200, 0x0f1f36, 0.52).setInteractive();
    scrim.on('pointerdown', () => this.startGame());

    const plaque = this.add.graphics();
    plaque.fillStyle(0x163252, 0.96);
    plaque.lineStyle(5, 0xfacc15, 1);
    plaque.fillRoundedRect(-270, -135, 540, 270, 22);
    plaque.strokeRoundedRect(-270, -135, 540, 270, 22);

    // Brass rivets on plaque corners
    for (const [rx, ry] of [[-248, -113], [248, -113], [-248, 113], [248, 113]]) {
      plaque.fillStyle(0xf59e0b, 1);
      plaque.fillCircle(rx, ry, 7);
      plaque.lineStyle(2, 0x1b2845, 1);
      plaque.strokeCircle(rx, ry, 7);
    }

    const title = this.add
      .text(0, -68, 'WORD WELD\nWORKSHOP', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '46px',
        color: '#fde047',
        stroke: '#1b2845',
        strokeThickness: 7,
        align: 'center',
        lineSpacing: -4,
      })
      .setOrigin(0.5);

    const subtitle = this.add
      .text(0, 16, 'Fuse two base words in the press to invent the right contraption!', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '16px',
        color: '#e0f2fe',
        align: 'center',
        wordWrap: { width: 460 },
      })
      .setOrigin(0.5);

    // Start CTA button
    const startBtn = this.add.container(0, 84);
    const btnGfx = this.add.graphics();
    btnGfx.fillStyle(0x1b2845, 0.6);
    btnGfx.fillRoundedRect(-126, -26, 252, 58, 16);
    btnGfx.fillStyle(0xf59e0b, 1);
    btnGfx.lineStyle(4, 0x1b2845, 1);
    btnGfx.fillRoundedRect(-126, -30, 252, 58, 16);
    btnGfx.strokeRoundedRect(-126, -30, 252, 58, 16);
    const btnText = this.add
      .text(0, -1, 'START WELDING', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '26px',
        color: '#ffffff',
        stroke: '#1b2845',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    startBtn.add([btnGfx, btnText]);
    startBtn.setInteractive(new Phaser.Geom.Rectangle(-126, -30, 252, 58), Phaser.Geom.Rectangle.Contains);
    startBtn.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      ptr.event?.stopPropagation();
      this.startGame();
    });

    this.tweens.add({
      targets: startBtn,
      scale: 1.04,
      duration: 650,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.titleOverlay.add([scrim, plaque, title, subtitle, startBtn]);
  }

  private createSummaryOverlay(): void {
    this.summaryOverlay = this.add.container(0, 0).setDepth(65).setVisible(false);

    const scrim = this.add.rectangle(0, 0, 2000, 1200, 0x0f1f36, 0.72).setInteractive();

    const plaque = this.add.graphics();
    plaque.fillStyle(0x163252, 0.97);
    plaque.lineStyle(5, 0xfacc15, 1);
    plaque.fillRoundedRect(-270, -155, 540, 310, 22);
    plaque.strokeRoundedRect(-270, -155, 540, 310, 22);

    const heading = this.add
      .text(0, -104, 'WORKSHOP MASTER!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '42px',
        color: '#fde047',
        stroke: '#1b2845',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const statsText = this.add
      .text(0, -12, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '20px',
        color: '#ffffff',
        align: 'center',
        lineSpacing: 10,
      })
      .setOrigin(0.5)
      .setName('summaryStats');

    const replayBtn = this.add.container(0, 96);
    const btnGfx = this.add.graphics();
    btnGfx.fillStyle(0x1b2845, 0.6);
    btnGfx.fillRoundedRect(-118, -24, 236, 56, 16);
    btnGfx.fillStyle(0x22c55e, 1);
    btnGfx.lineStyle(4, 0x1b2845, 1);
    btnGfx.fillRoundedRect(-118, -28, 236, 56, 16);
    btnGfx.strokeRoundedRect(-118, -28, 236, 56, 16);
    const btnText = this.add
      .text(0, 0, 'PLAY AGAIN', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '26px',
        color: '#ffffff',
        stroke: '#1b2845',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    replayBtn.add([btnGfx, btnText]);
    replayBtn.setInteractive(new Phaser.Geom.Rectangle(-118, -28, 236, 56), Phaser.Geom.Rectangle.Contains);
    replayBtn.on('pointerdown', () => this.restartWorkshop());

    this.summaryOverlay.add([scrim, plaque, heading, statsText, replayBtn]);
  }

  private bindKeyboard(): void {
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.screen === 'title') {
        if (ev.code === 'Space' || ev.code === 'Enter') {
          this.startGame();
        }
        return;
      }
      if (this.screen === 'gameover') {
        if (ev.code === 'Space' || ev.code === 'Enter') {
          this.restartWorkshop();
        }
        return;
      }
      if (this.welding) return;

      // Number keys 1-6
      if (ev.key >= '1' && ev.key <= '6') {
        const idx = parseInt(ev.key, 10) - 1;
        this.selectTokenByIndex(idx);
      } else if (ev.code === 'Backspace' || ev.code === 'Escape') {
        this.clearSlots();
      } else if (ev.code === 'Space' || ev.code === 'Enter') {
        if (this.slots[0] && this.slots[1]) {
          this.triggerWeld();
        }
      }
    });
  }

  public startGame(): void {
    if (this.screen !== 'title') return;
    soundBank.unlockAndStartBgm();
    soundBank.play('gear_click');
    this.screen = 'playing';
    this.titleOverlay.setVisible(false);
    this.hudContainer.setVisible(true);
    this.loadScenario(0, true);
  }

  public restartWorkshop(): void {
    soundBank.unlockAndStartBgm();
    soundBank.play('gear_click');
    this.score = 0;
    this.puzzleIndex = 0;
    this.bonusCount = 0;
    this.nonsenseCount = 0;
    this.discoveredInRun.clear();
    this.welding = false;
    this.screen = 'playing';
    this.summaryOverlay.setVisible(false);
    this.hudContainer.setVisible(true);
    this.loadScenario(0, true);
  }

  private currentScenario(): ScenarioDef {
    return SCENARIOS[Math.min(this.puzzleIndex, SCENARIOS.length - 1)];
  }

  private loadScenario(index: number, animateEntrance: boolean): void {
    this.puzzleIndex = index;
    this.welding = false;
    this.hintActive = false;
    this.slots = [null, null];

    // Destroy old cards
    for (const c of this.cards) {
      c.container.destroy(true);
    }
    this.cards = [];

    const sc = this.currentScenario();
    renderScenarioArt(this, 'scenario_canvas', sc.id, false);
    this.scenarioImg.setTexture('scenario_canvas');
    this.scenarioTitleText.setText(`BLUEPRINT #${index + 1}`);
    this.scenarioClueText.setText(sc.clue);

    // Deterministic shuffle of token order per puzzle so target words aren't always 1 & 2
    const shuffled = [...sc.tokens];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = (i * 7 + index * 3 + 2) % (i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    shuffled.forEach((wordId, idx) => {
      const card = this.createTokenCard(wordId, idx);
      this.cards.push(card);
    });

    this.updateHudText();
    this.layoutTokens();
    this.redrawSlots();

    if (animateEntrance) {
      this.cards.forEach((card, i) => {
        card.container.setScale(0.7).setAlpha(0);
        this.tweens.add({
          targets: card.container,
          scale: 1,
          alpha: 1,
          duration: 240,
          delay: i * 40,
          ease: 'Back.easeOut',
        });
      });
    }
  }

  private createTokenCard(wordId: string, index: number): TokenCard {
    const def = BASE_WORDS[wordId] ?? { id: wordId, label: wordId, accent: '#38bdf8' };
    const container = this.add.container(0, 0).setDepth(20);
    const bg = this.add.graphics();
    const icon = this.add.image(0, -14, `icon_${wordId}`).setDisplaySize(54, 54);
    const label = this.add
      .text(0, 32, def.label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#1b2845',
      })
      .setOrigin(0.5);

    // Keybind corner badge (hidden on touch/coarse pointers)
    const keyBadge = this.add.container(-38, -40);
    const badgeGfx = this.add.graphics();
    badgeGfx.fillStyle(0x1b2845, 0.9);
    badgeGfx.fillCircle(0, 0, 11);
    const badgeTxt = this.add
      .text(0, 0, `${index + 1}`, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#fde047',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    keyBadge.add([badgeGfx, badgeTxt]);
    keyBadge.setVisible(!this.isCoarsePointer);

    container.add([bg, icon, label, keyBadge]);

    const card: TokenCard = {
      index,
      wordId,
      container,
      bg,
      icon,
      label,
      keyBadge,
      homeX: 0,
      homeY: 0,
      cardW: 108,
      cardH: 106,
      placedSlot: null,
      dragStartX: 0,
      dragStartY: 0,
      wasDragged: false,
    };

    container.setInteractive(
      new Phaser.Geom.Rectangle(-54, -53, 108, 106),
      Phaser.Geom.Rectangle.Contains,
    );
    this.input.setDraggable(container);

    container.on('pointerdown', (ptr: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.welding) return;
      soundBank.unlockAndStartBgm();
      card.dragStartX = ptr.x;
      card.dragStartY = ptr.y;
      card.wasDragged = false;
      container.setDepth(32);
      this.tweens.add({ targets: container, scale: 1.07, duration: 90 });
    });

    container.on('drag', (_ptr: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      if (this.screen !== 'playing' || this.welding) return;
      if (Phaser.Math.Distance.Between(card.dragStartX, card.dragStartY, _ptr.x, _ptr.y) > 8) {
        card.wasDragged = true;
      }
      container.setPosition(dragX, dragY);
    });

    container.on('pointerup', () => {
      if (this.screen !== 'playing' || this.welding) return;
      container.setDepth(card.placedSlot !== null ? 24 : 20);
      this.tweens.add({ targets: container, scale: 1, duration: 90 });

      if (!card.wasDragged) {
        // Point-and-click / tap toggle!
        if (card.placedSlot !== null) {
          soundBank.play('gear_click', { rate: 0.9 });
          this.returnCardToTray(card);
        } else {
          this.placeCardInNextOpenSlot(card);
        }
        this.redrawSlots();
        return;
      }

      // Check drop proximity to Slot 0 or Slot 1
      const dropRadius = Math.max(this.slotW, this.slotH) * 0.85;
      const d0 = Phaser.Math.Distance.Between(
        container.x,
        container.y,
        this.slotPositions[0].x,
        this.slotPositions[0].y,
      );
      const d1 = Phaser.Math.Distance.Between(
        container.x,
        container.y,
        this.slotPositions[1].x,
        this.slotPositions[1].y,
      );

      if (d0 <= dropRadius && d0 <= d1) {
        this.placeCardInSlot(card, 0);
      } else if (d1 <= dropRadius) {
        this.placeCardInSlot(card, 1);
      } else {
        // Snap back to tray
        soundBank.play('gear_click', { rate: 0.85 });
        this.returnCardToTray(card);
      }
      this.redrawSlots();
    });

    return card;
  }

  private drawTokenCardBg(card: TokenCard, highlight = false): void {
    const w = card.cardW;
    const h = card.cardH;
    const def = BASE_WORDS[card.wordId];
    const accentNum = def ? parseInt(def.accent.replace('#', ''), 16) : 0x38bdf8;
    card.bg.clear();
    // Shadow
    card.bg.fillStyle(0x1b2845, 0.35);
    card.bg.fillRoundedRect(-w / 2, -h / 2 + 5, w, h, 14);
    // Card stock
    card.bg.fillStyle(highlight ? 0xfef9c3 : 0xfffbeb, 1);
    card.bg.lineStyle(highlight ? 4.5 : 3.5, highlight ? 0xf59e0b : 0x1b2845, 1);
    card.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    card.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
    // Accent bottom strip
    card.bg.fillStyle(accentNum, 0.25);
    card.bg.fillRoundedRect(-w / 2 + 5, h / 2 - 30, w - 10, 24, 8);
  }

  public selectTokenByIndex(index: number): void {
    if (this.screen !== 'playing' || this.welding) return;
    const card = this.cards[index];
    if (!card) return;
    soundBank.unlockAndStartBgm();
    if (card.placedSlot !== null) {
      soundBank.play('gear_click', { rate: 0.9 });
      this.returnCardToTray(card);
    } else {
      this.placeCardInNextOpenSlot(card);
    }
    this.redrawSlots();
  }

  private placeCardInNextOpenSlot(card: TokenCard): void {
    if (!this.slots[0]) {
      this.placeCardInSlot(card, 0);
    } else if (!this.slots[1]) {
      this.placeCardInSlot(card, 1);
    } else {
      // Replace slot 1
      this.placeCardInSlot(card, 1);
    }
  }

  private placeCardInSlot(card: TokenCard, slotIdx: 0 | 1): void {
    // If card was already in the other slot, clear that slot
    if (card.placedSlot !== null && card.placedSlot !== slotIdx) {
      this.slots[card.placedSlot] = null;
    }
    // If slot already has another card, return that card to tray
    const existing = this.slots[slotIdx];
    if (existing && existing !== card) {
      this.returnCardToTray(existing);
    }

    this.slots[slotIdx] = card;
    card.placedSlot = slotIdx;
    card.container.setDepth(24);
    soundBank.play('gear_click', { rate: 1.05 + slotIdx * 0.12 });

    const target = this.slotPositions[slotIdx];
    this.tweens.add({
      targets: card.container,
      x: target.x,
      y: target.y,
      duration: 180,
      ease: 'Back.easeOut',
    });

    // Auto-weld once both slots are filled!
    if (this.slots[0] && this.slots[1]) {
      this.time.delayedCall(260, () => {
        if (this.screen === 'playing' && !this.welding && this.slots[0] && this.slots[1]) {
          this.triggerWeld();
        }
      });
    }
  }

  private returnCardToTray(card: TokenCard): void {
    if (card.placedSlot !== null) {
      this.slots[card.placedSlot] = null;
      card.placedSlot = null;
    }
    card.container.setDepth(20);
    this.tweens.add({
      targets: card.container,
      x: card.homeX,
      y: card.homeY,
      duration: 210,
      ease: 'Back.easeOut',
    });
  }

  public clearSlots(): void {
    if (this.welding) return;
    let cleared = false;
    for (let i = 0; i < 2; i++) {
      const card = this.slots[i];
      if (card) {
        this.returnCardToTray(card);
        cleared = true;
      }
    }
    if (cleared) {
      soundBank.play('steam_whistle', { volume: 0.55 });
      this.redrawSlots();
    }
  }

  private triggerHint(): void {
    const sc = this.currentScenario();
    this.hintActive = true;
    soundBank.play('gear_click', { rate: 1.3 });
    this.cards.forEach((c) => {
      const isPart = c.wordId === sc.wordA || c.wordId === sc.wordB;
      this.drawTokenCardBg(c, isPart);
      if (isPart) {
        this.tweens.add({
          targets: c.container,
          y: c.container.y - 10,
          duration: 180,
          yoyo: true,
          repeat: 1,
        });
      }
    });
    this.showToast(`Hint: Try combining "${sc.wordA}" + another word!`, 0x38bdf8, 2200);
  }

  private triggerWeld(): void {
    const cardA = this.slots[0];
    const cardB = this.slots[1];
    if (!cardA || !cardB || this.welding) return;

    this.welding = true;
    const sc = this.currentScenario();
    const wordA = cardA.wordId;
    const wordB = cardB.wordId;

    // 1. Clamp press + pull tokens into chamber + electric arcs & sparks!
    soundBank.play('press_clamp');
    this.electricTimer = 0.55;
    this.chamberGlow.setFillStyle(0xfacc15, 0.85);

    this.tweens.add({
      targets: this.pressSprite,
      scaleY: this.pressScale * 0.91,
      scaleX: this.pressScale * 1.06,
      duration: 160,
      yoyo: true,
      ease: 'Quad.easeInOut',
    });

    this.tweens.add({
      targets: [cardA.container, cardB.container],
      x: this.chamberPos.x,
      y: this.chamberPos.y,
      scale: 0.72,
      duration: 210,
      ease: 'Cubic.easeIn',
    });

    this.time.delayedCall(150, () => {
      soundBank.play('spark_zap');
      this.spawnSparks(this.chamberPos.x, this.chamberPos.y, 26, 0xfde047);
    });

    // 2. Evaluate pairing after weld flash
    this.time.delayedCall(540, () => {
      const recipe = findRecipe(wordA, wordB);
      const reversed = !recipe ? findReversedRecipe(wordA, wordB) : null;

      if (recipe && recipe.id === sc.targetCompound) {
        this.handleTargetSuccess(recipe.id, sc, cardA, cardB);
      } else if (recipe) {
        this.handleBonusCompound(recipe.id, recipe.label, cardA, cardB);
      } else if (reversed) {
        this.handleReversedOrder(reversed.wordA, reversed.wordB, cardA, cardB);
      } else {
        this.handleNonsensePairing(wordA, wordB, cardA, cardB);
      }
    });
  }

  private handleTargetSuccess(
    compoundId: string,
    sc: ScenarioDef,
    cardA: TokenCard,
    cardB: TokenCard,
  ): void {
    soundBank.play('chime_success');
    soundBank.play('steam_whistle', { volume: 0.45 });
    this.spawnSparks(this.chamberPos.x, this.chamberPos.y, 34, 0x38bdf8);

    // Hide fused cards
    cardA.container.setVisible(false);
    cardB.container.setVisible(false);
    this.slots = [null, null];
    this.redrawSlots();

    // Cheerful gadget-smith jump!
    this.tweens.add({
      targets: this.smithSprite,
      y: this.smithBaseY - 24,
      duration: 200,
      yoyo: true,
      repeat: 1,
      ease: 'Quad.easeOut',
    });

    // Show morphed compound invention popping out of chamber and flying into Scenario Frame!
    this.showMorphedInvention(compoundId, compoundId.toUpperCase(), true, () => {
      // Activate solved visual scenario!
      renderScenarioArt(this, 'scenario_canvas', sc.id, true);
      this.scenarioImg.setTexture('scenario_canvas');
      this.spawnSparks(this.scenarioPos.x, this.scenarioPos.y, 28, 0xfacc15);
      this.tweens.add({
        targets: this.scenarioContainer,
        scale: 1.06,
        duration: 180,
        yoyo: true,
        ease: 'Back.easeOut',
      });

      this.score += 1;
      this.discoveredInRun.add(compoundId);
      this.updateHudText();
      this.persistSave();
      this.showToast(sc.solvedText, 0x22c55e, 1900);

      // Advance to next scenario or Workshop Master summary
      this.time.delayedCall(1550, () => {
        if (this.puzzleIndex + 1 < SCENARIOS.length) {
          this.loadScenario(this.puzzleIndex + 1, true);
        } else {
          this.showWorkshopSummary();
        }
      });
    });
  }

  private handleBonusCompound(
    compoundId: string,
    label: string,
    cardA: TokenCard,
    cardB: TokenCard,
  ): void {
    soundBank.play('bonus_chime');
    soundBank.play('steam_whistle', { volume: 0.5 });
    this.spawnSparks(this.chamberPos.x, this.chamberPos.y, 20, 0x38bdf8);

    if (!this.discoveredInRun.has(compoundId)) {
      this.discoveredInRun.add(compoundId);
      this.bonusCount += 1;
      this.updateHudText();
      this.persistSave();
    }

    this.showToast(
      `Neat invention! You welded ${label.toUpperCase()}! Now find what fits this blueprint.`,
      0x38bdf8,
      2600,
    );

    this.showMorphedInvention(compoundId, label.toUpperCase(), false, () => {
      this.bounceCardsBack(cardA, cardB);
    });
  }

  private handleReversedOrder(
    wordA: string,
    wordB: string,
    cardA: TokenCard,
    cardB: TokenCard,
  ): void {
    soundBank.play('bonus_chime', { rate: 0.85 });
    soundBank.play('steam_whistle', { volume: 0.55 });
    this.spawnSmokeCloud(this.chamberPos.x, this.chamberPos.y - 26, 4);
    this.showToast(`Almost! Try swapping the order: ${wordA} + ${wordB}!`, 0xf59e0b, 2500);
    this.bounceCardsBack(cardA, cardB);
  }

  private handleNonsensePairing(
    wordA: string,
    wordB: string,
    cardA: TokenCard,
    cardB: TokenCard,
  ): void {
    this.nonsenseCount += 1;
    soundBank.play('buzzer_nonsense');
    soundBank.play('steam_whistle', { volume: 0.6 });
    this.spawnSmokeCloud(this.chamberPos.x, this.chamberPos.y - 24, 9);

    // Comical press shake
    this.tweens.add({
      targets: this.pressSprite,
      x: this.chamberPos.x + 8,
      duration: 55,
      yoyo: true,
      repeat: 3,
      onComplete: () => this.pressSprite.setX(this.chamberPos.x),
    });

    this.showToast(getSillyQuip(wordA, wordB, this.nonsenseCount), 0xf97316, 2300);
    this.bounceCardsBack(cardA, cardB);
  }

  private bounceCardsBack(cardA: TokenCard, cardB: TokenCard): void {
    this.chamberGlow.setFillStyle(0x38bdf8, 0.35);
    this.slots = [null, null];
    cardA.placedSlot = null;
    cardB.placedSlot = null;
    cardA.container.setDepth(20);
    cardB.container.setDepth(20);

    this.tweens.add({
      targets: cardA.container,
      x: cardA.homeX,
      y: cardA.homeY,
      scale: 1,
      duration: 320,
      ease: 'Bounce.easeOut',
    });
    this.tweens.add({
      targets: cardB.container,
      x: cardB.homeX,
      y: cardB.homeY,
      scale: 1,
      duration: 320,
      ease: 'Bounce.easeOut',
      onComplete: () => {
        this.welding = false;
        this.redrawSlots();
      },
    });
  }

  private showMorphedInvention(
    compoundId: string,
    label: string,
    flyToScenario: boolean,
    onDone: () => void,
  ): void {
    this.morphContainer.removeAll(true);
    this.morphContainer.setPosition(this.chamberPos.x, this.chamberPos.y).setScale(0.3).setAlpha(1).setVisible(true);

    const cardGfx = this.add.graphics();
    cardGfx.fillStyle(0x163252, 0.96);
    cardGfx.lineStyle(5, flyToScenario ? 0xfacc15 : 0x38bdf8, 1);
    cardGfx.fillRoundedRect(-84, -76, 168, 152, 18);
    cardGfx.strokeRoundedRect(-84, -76, 168, 152, 18);

    const icon = this.add.image(0, -16, `compound_${compoundId}`).setDisplaySize(86, 86);
    const txt = this.add
      .text(0, 48, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color: '#fde047',
        stroke: '#1b2845',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.morphContainer.add([cardGfx, icon, txt]);

    this.tweens.add({
      targets: this.morphContainer,
      scale: 1.08,
      duration: 280,
      ease: 'Back.easeOut',
      onComplete: () => {
        if (flyToScenario) {
          this.time.delayedCall(420, () => {
            this.tweens.add({
              targets: this.morphContainer,
              x: this.scenarioPos.x,
              y: this.scenarioPos.y - 10,
              scale: 0.45,
              alpha: 0.15,
              duration: 420,
              ease: 'Cubic.easeInOut',
              onComplete: () => {
                this.morphContainer.setVisible(false);
                this.chamberGlow.setFillStyle(0x38bdf8, 0.35);
                onDone();
              },
            });
          });
        } else {
          this.time.delayedCall(900, () => {
            this.tweens.add({
              targets: this.morphContainer,
              scale: 0.4,
              alpha: 0,
              duration: 220,
              onComplete: () => {
                this.morphContainer.setVisible(false);
                onDone();
              },
            });
          });
        }
      },
    });
  }

  private showWorkshopSummary(): void {
    this.screen = 'gameover';
    this.welding = false;
    this.saveData.workshopsCompleted += 1;
    this.persistSave();

    soundBank.play('victory_fanfare');
    this.spawnSparks(this.viewW * 0.5, this.viewH * 0.35, 40, 0xfacc15);

    const statsTxt = this.summaryOverlay.getByName('summaryStats') as Phaser.GameObjects.Text;
    if (statsTxt) {
      statsTxt.setText(
        `Stars Earned: ${this.score} / ${SCENARIOS.length} ★\n` +
          `Bonus Inventions Found: ${this.bonusCount}\n` +
          `Total Blueprints Discovered: ${this.saveData.discoveredCompounds.length}`,
      );
    }
    this.summaryOverlay.setVisible(true);
  }

  private spawnSparks(x: number, y: number, count: number, tint: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const speed = Phaser.Math.FloatBetween(90, 290);
      const s = this.add
        .image(x, y, 'fx_spark')
        .setDepth(38)
        .setTint(i % 2 === 0 ? tint : 0xffffff)
        .setScale(Phaser.Math.FloatBetween(0.4, 0.95));
      this.sparks.push({
        sprite: s,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        life: 0,
        maxLife: Phaser.Math.FloatBetween(0.35, 0.72),
        rotSpeed: Phaser.Math.FloatBetween(-9, 9),
      });
    }
  }

  private spawnSmokeCloud(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const s = this.add
        .image(
          x + Phaser.Math.FloatBetween(-26, 26),
          y + Phaser.Math.FloatBetween(-10, 10),
          'fx_smoke',
        )
        .setDepth(34)
        .setScale(0.35);
      this.smokes.push({
        sprite: s,
        vx: Phaser.Math.FloatBetween(-45, 45),
        vy: Phaser.Math.FloatBetween(-120, -65),
        life: 0,
        maxLife: Phaser.Math.FloatBetween(0.65, 1.05),
        startScale: Phaser.Math.FloatBetween(0.45, 0.75),
      });
    }
  }

  private updateHudText(): void {
    this.progressText.setText(`Puzzle ${this.puzzleIndex + 1} / ${SCENARIOS.length}`);
    this.starText.setText(`★ ${this.score}`);
    this.bonusText.setText(`Bonus: ${this.bonusCount}`);
  }

  private redrawSlots(): void {
    const hw = this.slotW / 2;
    const hh = this.slotH / 2;
    for (let i = 0; i < 2; i++) {
      const gfx = this.slotGfx[i];
      const filled = this.slots[i] !== null;
      gfx.clear();
      gfx.fillStyle(filled ? 0x1e3a5f : 0x0f2540, filled ? 0.5 : 0.78);
      gfx.lineStyle(3.5, filled ? 0xfacc15 : 0x38bdf8, 1);
      gfx.fillRoundedRect(-hw, -hh, this.slotW, this.slotH, 14);
      gfx.strokeRoundedRect(-hw, -hh, this.slotW, this.slotH, 14);
      this.slotHintTexts[i].setVisible(!filled);
    }
  }

  private layoutAll(w: number, h: number): void {
    this.viewW = w;
    this.viewH = h;
    const isShort = h < 480;
    const isNarrow = w < 700;

    // 1. Background cover-fit anchored toward bottom workbench
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h - (1024 * bgScale) / 2).setScale(bgScale);

    // 2. Top HUD bar (respecting safe margins & top-left host area)
    const hudY = isShort ? 26 : 32;
    const leftX = isShort ? 56 : 24;

    this.progressPillGfx.clear();
    this.progressPillGfx.fillStyle(0x0f2540, 0.88);
    this.progressPillGfx.lineStyle(3, 0x38bdf8, 1);
    this.progressPillGfx.fillRoundedRect(leftX, hudY - 21, 212, 42, 12);
    this.progressPillGfx.strokeRoundedRect(leftX, hudY - 21, 212, 42, 12);
    this.progressText.setPosition(leftX + 14, hudY);
    this.starText.setPosition(leftX + 150, hudY);

    const bonusX = leftX + 272;
    this.bonusPillGfx.clear();
    if (!isNarrow) {
      this.bonusPillGfx.fillStyle(0x0f2540, 0.82);
      this.bonusPillGfx.lineStyle(2.5, 0x38bdf8, 0.8);
      this.bonusPillGfx.fillRoundedRect(bonusX - 50, hudY - 18, 100, 36, 10);
      this.bonusPillGfx.strokeRoundedRect(bonusX - 50, hudY - 18, 100, 36, 10);
      this.bonusText.setPosition(bonusX, hudY).setVisible(true);
    } else {
      this.bonusText.setVisible(false);
    }

    // Right HUD buttons
    const btnGap = 94;
    const rightMargin = 54;
    this.muteBtn.setPosition(w - rightMargin, hudY);
    this.clearBtn.setPosition(w - rightMargin - btnGap, hudY);
    this.hintBtn.setPosition(w - rightMargin - btnGap * 2, hudY);

    // 3. Upper Stage: Scenario Frame (left) + Fusion Press (center-right) + Mascot (far right)
    const trayTop = h - (isShort ? 104 : 148);
    const stageTop = hudY + 30;
    const stageMidY = (stageTop + trayTop) / 2;
    const stageH = Math.max(150, trayTop - stageTop);

    // Scenario frame sizing
    const scW = Math.min(isShort ? 280 : 390, w * (isNarrow ? 0.44 : 0.34));
    const scImgW = scW - 22;
    const scImgH = Math.min(scImgW * (SCENARIO_TEX_H / SCENARIO_TEX_W), stageH * 0.56);
    const scTotalH = scImgH + (isShort ? 66 : 86);

    const scX = isNarrow ? w * 0.25 : w * 0.24;
    const scY = stageMidY - (isShort ? 4 : 8);
    this.scenarioPos = { x: scX, y: scY };
    this.scenarioContainer.setPosition(scX, scY);

    this.scenarioFrameGfx.clear();
    this.scenarioFrameGfx.fillStyle(0x163252, 0.94);
    this.scenarioFrameGfx.lineStyle(4, 0xfacc15, 1);
    this.scenarioFrameGfx.fillRoundedRect(-scW / 2, -scTotalH / 2, scW, scTotalH, 16);
    this.scenarioFrameGfx.strokeRoundedRect(-scW / 2, -scTotalH / 2, scW, scTotalH, 16);

    this.scenarioTitleText
      .setPosition(0, -scTotalH / 2 + (isShort ? 14 : 18))
      .setFontSize(isShort ? '14px' : '18px');
    this.scenarioImg
      .setPosition(0, -scTotalH / 2 + (isShort ? 26 : 34) + scImgH / 2)
      .setDisplaySize(scImgW, scImgH);
    this.scenarioClueText
      .setPosition(0, scTotalH / 2 - (isShort ? 20 : 26))
      .setFontSize(isShort ? '13px' : '15px')
      .setWordWrapWidth(scW - 24);

    // Fusion Press placement
    const pressX = isNarrow ? w * 0.72 : w * 0.62;
    const desiredPressH = Math.min(stageH * 0.96, isShort ? 200 : 320);
    this.pressScale = desiredPressH / 512;
    this.pressBaseY = trayTop - desiredPressH * 0.45;
    this.pressSprite.setPosition(pressX, this.pressBaseY).setScale(this.pressScale);

    // Chamber center (from parts metadata: y0=222, h=152 -> center y=298/512 = 0.582 -> offset +0.082*H)
    this.chamberPos = {
      x: pressX,
      y: this.pressBaseY + (298 - 256) * this.pressScale,
    };
    this.chamberGlow
      .setPosition(this.chamberPos.x, this.chamberPos.y)
      .setRadius(42 * this.pressScale);

    // Slot A and Slot B flanking the press chamber cleanly
    this.slotW = Math.min(isShort ? 76 : 104, w * 0.12);
    this.slotH = Math.min(isShort ? 74 : 102, stageH * 0.36);
    const slotOffsetX = Math.max(this.slotW * 0.85, desiredPressH * 0.44);
    const slotY = this.chamberPos.y + (isShort ? 4 : 8);

    this.slotPositions = [
      { x: pressX - slotOffsetX, y: slotY },
      { x: pressX + slotOffsetX, y: slotY },
    ];
    this.slotContainers[0].setPosition(this.slotPositions[0].x, this.slotPositions[0].y);
    this.slotContainers[1].setPosition(this.slotPositions[1].x, this.slotPositions[1].y);
    this.slotHintTexts[0].setFontSize(isShort ? '13px' : '15px');
    this.slotHintTexts[1].setFontSize(isShort ? '13px' : '15px');
    this.plusBadge.setPosition(pressX, slotY).setScale(isShort ? 0.78 : 1);
    this.redrawSlots();

    // Gadget-Smith Mascot (right side on wide screens, tucked nicely)
    const showSmith = w >= 780;
    this.smithSprite.setVisible(showSmith);
    if (showSmith) {
      const smithH = Math.min(stageH * 0.86, isShort ? 170 : 270);
      this.smithBaseY = trayTop - smithH * 0.46;
      this.smithSprite
        .setPosition(w - Math.max(70, w * 0.09), this.smithBaseY)
        .setScale(smithH / 512);
    }

    // Prompt hint & Toast positioning (tucked cleanly under Scenario Frame)
    this.promptHintText
      .setPosition(scX, Math.min(trayTop - 16, scY + scTotalH / 2 + 22))
      .setVisible(!isShort);
    this.toastContainer.setPosition(w / 2, Math.max(hudY + 52, stageTop + 26));

    // Overlays centered & scaled cleanly for small viewports
    const overlayScale = Math.min(1, (w - 32) / 560, (h - 28) / 330);
    this.titleOverlay.setPosition(w / 2, h / 2).setScale(overlayScale);
    this.summaryOverlay.setPosition(w / 2, h / 2).setScale(overlayScale);

    // Reposition bottom tray tokens
    this.layoutTokens();
  }

  private layoutTokens(): void {
    const w = this.viewW;
    const h = this.viewH;
    const isShort = h < 480;
    const count = Math.max(1, this.cards.length);
    const padX = Math.min(36, w * 0.04);
    const gap = Math.min(14, w * 0.015);
    const availW = w - padX * 2 - gap * (count - 1);
    const cardW = Math.min(118, Math.max(70, availW / count));
    const cardH = isShort ? 82 : Math.min(112, Math.max(88, h * 0.165));
    const trayY = h - cardH / 2 - (isShort ? 10 : 18);
    const totalW = count * cardW + (count - 1) * gap;
    const startX = (w - totalW) / 2 + cardW / 2;

    this.cards.forEach((card, i) => {
      card.cardW = cardW;
      card.cardH = cardH;
      card.homeX = startX + i * (cardW + gap);
      card.homeY = trayY;

      const iconSize = Math.min(cardW * 0.56, cardH * 0.5);
      card.icon.setPosition(0, -cardH * 0.14).setDisplaySize(iconSize, iconSize);
      card.label
        .setPosition(0, cardH * 0.3)
        .setFontSize(`${Math.round(Math.min(20, Math.max(14, cardW * 0.2)))}px`);
      card.keyBadge.setPosition(-cardW / 2 + 15, -cardH / 2 + 15);
      card.container.setInteractive(
        new Phaser.Geom.Rectangle(-cardW / 2, -cardH / 2, cardW, cardH),
        Phaser.Geom.Rectangle.Contains,
      );

      this.drawTokenCardBg(
        card,
        this.hintActive &&
          (card.wordId === this.currentScenario().wordA ||
            card.wordId === this.currentScenario().wordB),
      );

      if (card.placedSlot !== null) {
        const pos = this.slotPositions[card.placedSlot];
        card.container.setPosition(pos.x, pos.y);
      } else {
        card.container.setPosition(card.homeX, card.homeY);
      }
    });
  }

  public stepSimulation(dt: number): void {
    this.elapsedTime += dt;

    // Gentle living workshop idle motion
    const pulse = 0.28 + Math.sin(this.elapsedTime * 3.2) * 0.12;
    if (this.electricTimer <= 0) {
      this.chamberGlow.setAlpha(pulse);
    }
    if (this.smithSprite.visible && !this.welding) {
      this.smithSprite.y = this.smithBaseY + Math.sin(this.elapsedTime * 2.4) * 3.5;
    }

    // Golden electrical arcs inside welding chamber
    this.electricGfx.clear();
    if (this.electricTimer > 0) {
      this.electricTimer = Math.max(0, this.electricTimer - dt);
      const cx = this.chamberPos.x;
      const cy = this.chamberPos.y;
      const r = 46 * this.pressScale;
      for (let b = 0; b < 4; b++) {
        this.electricGfx.lineStyle(b === 0 ? 4 : 2.5, b % 2 === 0 ? 0xfde047 : 0x38bdf8, 0.95);
        this.electricGfx.beginPath();
        const startX = cx - r;
        const startY = cy + Phaser.Math.FloatBetween(-r * 0.6, r * 0.6);
        this.electricGfx.moveTo(startX, startY);
        for (let seg = 1; seg <= 4; seg++) {
          const px = startX + ((r * 2) * seg) / 4;
          const py = cy + Phaser.Math.FloatBetween(-r * 0.7, r * 0.7);
          this.electricGfx.lineTo(px, py);
        }
        this.electricGfx.strokePath();
      }
    }

    // Update welding sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        sp.sprite.destroy();
        this.sparks.splice(i, 1);
        continue;
      }
      sp.vy += 420 * dt;
      sp.sprite.x += sp.vx * dt;
      sp.sprite.y += sp.vy * dt;
      sp.sprite.rotation += sp.rotSpeed * dt;
      sp.sprite.setAlpha(1 - sp.life / sp.maxLife);
    }

    // Update comical smoke clouds
    for (let i = this.smokes.length - 1; i >= 0; i--) {
      const sm = this.smokes[i];
      sm.life += dt;
      if (sm.life >= sm.maxLife) {
        sm.sprite.destroy();
        this.smokes.splice(i, 1);
        continue;
      }
      const p = sm.life / sm.maxLife;
      sm.sprite.x += sm.vx * dt;
      sm.sprite.y += sm.vy * dt;
      sm.sprite.setScale(sm.startScale + p * 0.9);
      sm.sprite.setAlpha(1 - p);
    }
  }

  override update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public getStateSnapshot(): GameStateSnapshot {
    const sc = this.currentScenario();
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      puzzleIndex: this.puzzleIndex,
      totalPuzzles: SCENARIOS.length,
      targetWord: sc.targetCompound,
      slots: [this.slots[0]?.wordId ?? null, this.slots[1]?.wordId ?? null],
      welding: this.welding,
      bonusCount: this.bonusCount,
      player: {
        x: Math.round(this.chamberPos.x),
        y: Math.round(this.chamberPos.y),
      },
    };
  }
}
