import Phaser from 'phaser';
import { COMIC_ISSUES } from '../data/issues';
import { FoleyAudioEngine } from '../audio/foleySynth';
import { ComicVfxSystem } from '../vfx/ComicVfx';
import type {
  ComicIssue,
  FoleySoundId,
  GameScreen,
  PanelDefinition,
  PanelRuntimeState,
} from '../types';

interface PanelVisual {
  index: number;
  def: PanelDefinition;
  rect: Phaser.Geom.Rectangle;
  container: Phaser.GameObjects.Container;
  frameGfx: Phaser.GameObjects.Graphics;
  bgImage: Phaser.GameObjects.Image;
  actionSprite: Phaser.GameObjects.Image;
  actionBaseX: number;
  actionBaseY: number;
  actionBaseScale: number;
  maskShape: Phaser.GameObjects.Graphics;
  dropHintGfx: Phaser.GameObjects.Graphics;
  dropHintText: Phaser.GameObjects.Text;
  matchedBurstContainer: Phaser.GameObjects.Container;
  panelTagBg: Phaser.GameObjects.Rectangle;
  panelTagText: Phaser.GameObjects.Text;
  captionHeaderText: Phaser.GameObjects.Text;
  slotBgs: Phaser.GameObjects.Rectangle[];
  slotTexts: Phaser.GameObjects.Text[];
  hitZone: Phaser.GameObjects.Zone;
}

interface BurstTileVisual {
  foleyId: FoleySoundId;
  foleyText: string;
  burstStyle: string;
  used: boolean;
  homeX: number;
  homeY: number;
  container: Phaser.GameObjects.Container;
  bgSprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  usedStamp: Phaser.GameObjects.Text;
}

interface WordTileVisual {
  word: string;
  used: boolean;
  homeX: number;
  homeY: number;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Rectangle;
  label: Phaser.GameObjects.Text;
}

export interface StudioCallbacks {
  onReady?: () => void;
  onIssueComplete?: (info: {
    issueNumber: number;
    issueTitle: string;
    stars: number;
    score: number;
    isFinalIssue: boolean;
  }) => void;
}

export class StudioScene extends Phaser.Scene {
  public audioEngine!: FoleyAudioEngine;
  private vfx!: ComicVfxSystem;
  private callbacks: StudioCallbacks = {};

  // Game state
  public screen: GameScreen = 'title';
  public score = 0;
  public lives = 3;
  public issueIndex = 0;
  public activePanelIndex = 0;
  public mistakes = 0;
  private unlockedIssueMax = 0;

  private panelStates: PanelRuntimeState[] = [];
  private panelVisuals: PanelVisual[] = [];
  private burstTiles: BurstTileVisual[] = [];
  private wordTiles: WordTileVisual[] = [];

  // Selection / drag state
  private selectedBurstId: FoleySoundId | null = null;
  private draggingBurst: BurstTileVisual | null = null;
  private draggingWord: WordTileVisual | null = null;

  // Persistent visual layers
  private studioBg!: Phaser.GameObjects.Image;
  private boardBackdropGfx!: Phaser.GameObjects.Graphics;
  private trayBackdropGfx!: Phaser.GameObjects.Graphics;
  private hudContainer!: Phaser.GameObjects.Container;
  private trayContainer!: Phaser.GameObjects.Container;
  private panelsRoot!: Phaser.GameObjects.Container;

  // HUD text elements
  private hudIssueText!: Phaser.GameObjects.Text;
  private hudProgressText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudMuteText!: Phaser.GameObjects.Text;
  private hudMuteBg!: Phaser.GameObjects.Rectangle;
  private hudPrevBtn!: Phaser.GameObjects.Container;
  private hudNextBtn!: Phaser.GameObjects.Container;
  private trayFoleyHeader!: Phaser.GameObjects.Text;
  private trayWordHeader!: Phaser.GameObjects.Text;

  // Banner / ticker
  private bannerContainer!: Phaser.GameObjects.Container;
  private bannerBg!: Phaser.GameObjects.Rectangle;
  private bannerText!: Phaser.GameObjects.Text;
  private bannerTimer: Phaser.Time.TimerEvent | null = null;

  // Playback state
  private playbackIndex = -1;
  private playbackActive = false;
  private elapsedSec = 0;

  // Layout metrics
  private layoutW = 1280;
  private layoutH = 720;

  // Bound resize handler for clean teardown
  private onResizeBound = (gameSize: Phaser.Structs.Size) => {
    this.layoutW = gameSize.width;
    this.layoutH = gameSize.height;
    this.rebuildLayout();
  };

  constructor() {
    super({ key: 'StudioScene' });
  }

  setCallbacks(cb: StudioCallbacks): void {
    this.callbacks = cb;
  }

  get currentIssue(): ComicIssue {
    return COMIC_ISSUES[this.issueIndex] ?? COMIC_ISSUES[0];
  }

  get energizedCount(): number {
    return this.panelStates.filter((p) => p.energized).length;
  }

  create(): void {
    // Reset per-run flags safely
    this.screen = 'title';
    this.score = 0;
    this.lives = 3;
    this.issueIndex = 0;
    this.activePanelIndex = 0;
    this.mistakes = 0;
    this.unlockedIssueMax = 0;
    this.selectedBurstId = null;
    this.draggingBurst = null;
    this.draggingWord = null;
    this.playbackActive = false;
    this.playbackIndex = -1;
    this.elapsedSec = 0;

    this.layoutW = this.scale.width;
    this.layoutH = this.scale.height;

    if (!this.audioEngine) {
      this.audioEngine = new FoleyAudioEngine();
    }

    // Background image
    this.studioBg = this.add.image(this.layoutW / 2, this.layoutH / 2, 'studio_bg').setDepth(0);

    // Graphics layers
    this.boardBackdropGfx = this.add.graphics().setDepth(5);
    this.trayBackdropGfx = this.add.graphics().setDepth(8);

    // Root containers
    this.panelsRoot = this.add.container(0, 0).setDepth(12);
    this.trayContainer = this.add.container(0, 0).setDepth(22);
    this.hudContainer = this.add.container(0, 0).setDepth(50);

    // VFX layer
    this.vfx = new ComicVfxSystem(this);

    // Floating feedback / voice-over banner
    this.bannerContainer = this.add.container(this.layoutW / 2, 0).setDepth(60).setAlpha(0);
    this.bannerBg = this.add
      .rectangle(0, 0, 480, 34, 0x111111, 0.94)
      .setStrokeStyle(3, 0xffe600);
    this.bannerText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#ffe600',
      })
      .setOrigin(0.5);
    this.bannerContainer.add([this.bannerBg, this.bannerText]);

    this.buildHud();
    this.loadIssue(0, false);

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown-ONE', () => this.focusPanel(0));
    this.input.keyboard?.on('keydown-TWO', () => this.focusPanel(1));
    this.input.keyboard?.on('keydown-THREE', () => this.focusPanel(2));
    this.input.keyboard?.on('keydown-M', () => this.toggleMute());
    this.input.keyboard?.on('keydown-R', () => {
      if (this.screen === 'playing' && this.energizedCount === 3) {
        this.startStripPlayback();
      }
    });

    // Global drag handlers
    this.input.on('drag', (_pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject, dragX: number, dragY: number) => {
      if (gameObject instanceof Phaser.GameObjects.Container) {
        gameObject.setPosition(dragX, dragY);
      }
    });

    this.input.on('dragend', (pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
      if (this.draggingBurst && gameObject === this.draggingBurst.container) {
        this.handleBurstDrop(this.draggingBurst, pointer.x, pointer.y);
        this.draggingBurst = null;
      } else if (this.draggingWord && gameObject === this.draggingWord.container) {
        this.handleWordDrop(this.draggingWord, pointer.x, pointer.y);
        this.draggingWord = null;
      }
    });

    this.scale.on('resize', this.onResizeBound);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.onResizeBound);
      this.audioEngine?.stopSpeech();
      this.vfx?.destroy();
    });

    this.callbacks.onReady?.();
  }

  public startGame(): void {
    this.audioEngine.initAndUnlock();
    this.audioEngine.playUiSnap();
    this.screen = 'playing';
    for (let i = 0; i < this.panelVisuals.length; i++) {
      this.refreshPanelVisual(i);
    }
    this.showBanner('Drop a Sound Burst onto a matching panel & pick 3 words with the same starting sound!', '#ffe600', 4200);
  }

  public toggleMute(): void {
    this.audioEngine.toggleMute();
    this.refreshHud();
  }

  public selectIssue(index: number): void {
    const clamped = Phaser.Math.Clamp(index, 0, COMIC_ISSUES.length - 1);
    this.loadIssue(clamped, true);
  }

  public nextIssue(): void {
    if (this.issueIndex < COMIC_ISSUES.length - 1) {
      this.loadIssue(this.issueIndex + 1, true);
    } else {
      // Loop back to Issue 1 for replayability
      this.score = 0;
      this.loadIssue(0, true);
    }
  }

  public replayStrip(): void {
    this.startStripPlayback();
  }

  private buildHud(): void {
    this.hudContainer.removeAll(true);

    // Issue navigation & title pill
    this.hudPrevBtn = this.createSmallHudBtn('<', () => {
      if (this.screen === 'playing' && this.issueIndex > 0) {
        this.audioEngine.playUiPick();
        this.loadIssue(this.issueIndex - 1, true);
      }
    });
    this.hudNextBtn = this.createSmallHudBtn('>', () => {
      if (this.screen === 'playing' && this.issueIndex < COMIC_ISSUES.length - 1) {
        this.audioEngine.playUiPick();
        this.loadIssue(this.issueIndex + 1, true);
      }
    });

    this.hudIssueText = this.add
      .text(0, 0, '', {
        fontFamily: 'Bangers, cursive',
        fontSize: '24px',
        color: '#ffe600',
        stroke: '#111111',
        strokeThickness: 5,
        letterSpacing: 1.5,
      })
      .setOrigin(0, 0.5);

    this.hudProgressText = this.add
      .text(0, 0, '', {
        fontFamily: 'Bangers, cursive',
        fontSize: '20px',
        color: '#00e5ff',
        stroke: '#111111',
        strokeThickness: 4,
        letterSpacing: 1,
      })
      .setOrigin(0.5, 0.5);

    this.hudScoreText = this.add
      .text(0, 0, '', {
        fontFamily: 'Bangers, cursive',
        fontSize: '22px',
        color: '#ffffff',
        stroke: '#111111',
        strokeThickness: 4,
        letterSpacing: 1,
      })
      .setOrigin(1, 0.5);

    this.hudMuteBg = this.add
      .rectangle(0, 0, 88, 34, 0xffe600)
      .setStrokeStyle(3, 0x111111)
      .setInteractive({ useHandCursor: true });
    this.hudMuteText = this.add
      .text(0, 0, 'SFX ON', {
        fontFamily: 'Bangers, cursive',
        fontSize: '18px',
        color: '#111111',
        letterSpacing: 1,
      })
      .setOrigin(0.5);

    this.hudMuteBg.on('pointerdown', () => {
      this.audioEngine.initAndUnlock();
      this.toggleMute();
    });

    this.hudContainer.add([
      this.hudPrevBtn,
      this.hudNextBtn,
      this.hudIssueText,
      this.hudProgressText,
      this.hudScoreText,
      this.hudMuteBg,
      this.hudMuteText,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
  }

  private createSmallHudBtn(label: string, onClick: () => void): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const bg = this.add
      .rectangle(0, 0, 32, 32, 0x00e5ff)
      .setStrokeStyle(3, 0x111111)
      .setInteractive({ useHandCursor: true });
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'Bangers, cursive',
        fontSize: '20px',
        color: '#111111',
      })
      .setOrigin(0.5);
    bg.on('pointerdown', onClick);
    c.add([bg, txt]);
    return c;
  }

  private loadIssue(index: number, setPlaying: boolean): void {
    this.audioEngine?.stopSpeech();
    this.issueIndex = index;
    this.activePanelIndex = 0;
    this.mistakes = 0;
    this.selectedBurstId = null;
    this.playbackActive = false;
    this.playbackIndex = -1;
    if (setPlaying) {
      this.screen = 'playing';
    }

    this.panelStates = this.currentIssue.panels.map(() => ({
      foleyMatched: false,
      placedWords: [null, null, null],
      energized: false,
    }));

    this.rebuildLayout();
    this.refreshHud();

    if (setPlaying) {
      this.showBanner(`${this.currentIssue.tagline}`, '#00e5ff', 3000);
    }
  }

  private rebuildLayout(): void {
    const W = this.layoutW;
    const H = this.layoutH;
    const compact = H < 460 || W < 760;

    // Cover studio backdrop cleanly
    this.studioBg.setPosition(W / 2, H / 2);
    const bgScale = Math.max(W / this.studioBg.width, H / this.studioBg.height);
    this.studioBg.setScale(bgScale);

    // Safe margins (keep top-left clear of host Play menu)
    const topBarH = compact ? 40 : 50;
    const safeLeft = compact ? 64 : 72;
    const safeRight = 18;

    // Position HUD
    const hudY = topBarH / 2 + 4;
    this.hudPrevBtn.setPosition(safeLeft + 14, hudY);
    this.hudNextBtn.setPosition(safeLeft + 52, hudY);
    this.hudIssueText
      .setPosition(safeLeft + 76, hudY)
      .setFontSize(compact ? '18px' : '24px');

    this.hudMuteBg.setPosition(W - safeRight - 44, hudY).setSize(84, compact ? 30 : 34);
    this.hudMuteText.setPosition(W - safeRight - 44, hudY).setFontSize(compact ? '15px' : '18px');

    this.hudScoreText
      .setPosition(W - safeRight - 100, hudY)
      .setFontSize(compact ? '17px' : '22px');

    this.hudProgressText
      .setPosition(W * 0.56, hudY)
      .setFontSize(compact ? '16px' : '20px');

    // Compute Comic Board & Tray bounds
    const sidePad = compact ? 12 : 24;
    const boardTop = topBarH + (compact ? 6 : 12);
    const trayH = Math.round(Phaser.Math.Clamp(H * (compact ? 0.34 : 0.30), compact ? 126 : 176, 232));
    const bannerGap = compact ? 24 : 34;
    const boardH = Math.max(150, H - boardTop - trayH - bannerGap - 10);
    const boardW = W - sidePad * 2;
    const boardX = sidePad;

    // Draw top HUD bar backing & comic strip page backing
    this.boardBackdropGfx.clear();
    this.boardBackdropGfx.fillStyle(0x0b1024, 0.86);
    this.boardBackdropGfx.fillRect(0, 0, W, topBarH + 4);
    this.boardBackdropGfx.lineStyle(3, 0x111111, 1);
    this.boardBackdropGfx.lineBetween(0, topBarH + 4, W, topBarH + 4);
    this.boardBackdropGfx.lineStyle(2, 0x00e5ff, 0.5);
    this.boardBackdropGfx.lineBetween(0, topBarH + 1, W, topBarH + 1);

    // Comic hard shadow
    this.boardBackdropGfx.fillStyle(0x0b0e1c, 0.55);
    this.boardBackdropGfx.fillRect(boardX + 7, boardTop + 7, boardW, boardH);
    // Warm comic newsprint page
    this.boardBackdropGfx.fillStyle(0xfff9e6, 1);
    this.boardBackdropGfx.fillRect(boardX, boardTop, boardW, boardH);
    this.boardBackdropGfx.lineStyle(4, 0x111111, 1);
    this.boardBackdropGfx.strokeRect(boardX, boardTop, boardW, boardH);

    // Position banner between board and tray
    const bannerY = boardTop + boardH + bannerGap / 2;
    this.bannerContainer.setPosition(W / 2, bannerY);
    const bannerW = Math.min(W - 36, 660);
    this.bannerBg.setSize(bannerW, compact ? 24 : 30);
    this.bannerText.setFontSize(compact ? '12px' : '15px');

    // Rebuild 3 comic panels inside the comic page
    this.buildComicPanels(boardX, boardTop, boardW, boardH, compact);

    // Draw Foley Soundboard Tray
    const trayY = H - trayH - 6;
    const trayX = sidePad;
    const trayW = boardW;
    this.trayBackdropGfx.clear();
    this.trayBackdropGfx.fillStyle(0x0b0e1c, 0.7);
    this.trayBackdropGfx.fillRect(trayX + 5, trayY + 5, trayW, trayH);
    this.trayBackdropGfx.fillStyle(0x141d3d, 0.96);
    this.trayBackdropGfx.fillRect(trayX, trayY, trayW, trayH);
    this.trayBackdropGfx.lineStyle(4, 0x111111, 1);
    this.trayBackdropGfx.strokeRect(trayX, trayY, trayW, trayH);

    // Divider between Foley Bursts (left 44%) and Alliteration Words (right 56%)
    const splitX = trayX + Math.round(trayW * 0.44);
    this.trayBackdropGfx.lineStyle(3, 0x00e5ff, 0.55);
    this.trayBackdropGfx.lineBetween(splitX, trayY + 8, splitX, trayY + trayH - 8);

    this.buildSoundboardTray(trayX, trayY, trayW, trayH, splitX, compact);
    this.refreshHud();
  }

  private buildComicPanels(
    boardX: number,
    boardTop: number,
    boardW: number,
    boardH: number,
    compact: boolean
  ): void {
    // Clean up old visuals
    this.panelsRoot.removeAll(true);
    this.panelVisuals = [];

    const gutter = compact ? 10 : 16;
    const panelW = Math.floor((boardW - gutter * 4) / 3);
    const panelH = boardH - gutter * 2;
    const captionH = Math.round(Phaser.Math.Clamp(panelH * 0.28, compact ? 48 : 66, 94));
    const artH = panelH - captionH;

    this.currentIssue.panels.forEach((def, idx) => {
      const px = boardX + gutter + idx * (panelW + gutter);
      const py = boardTop + gutter;
      const rect = new Phaser.Geom.Rectangle(px, py, panelW, panelH);
      const state = this.panelStates[idx];

      const container = this.add.container(0, 0);
      const frameGfx = this.add.graphics();
      const maskShape = this.make.graphics({ x: 0, y: 0 });

      // Panel backdrop image — cropped cleanly to the exact art rectangle
      const bgImage = this.add.image(px + panelW / 2, py + artH / 2, def.bgKey);
      const bgScale = Math.max(panelW / bgImage.width, artH / bgImage.height);
      bgImage.setScale(bgScale);
      const cropW = panelW / bgScale;
      const cropH = artH / bgScale;
      bgImage.setCrop((bgImage.width - cropW) / 2, (bgImage.height - cropH) / 2, cropW, cropH);
      if (!state.energized) {
        bgImage.setTint(0xc5d2e8);
      }

      // Animated foreground action sprite
      const actionBaseX = px + panelW * 0.42;
      const actionBaseY = py + artH * 0.56;
      const actionSprite = this.add.image(actionBaseX, actionBaseY, def.spriteKey);
      const fitW = panelW * 0.58;
      const fitH = artH * 0.78;
      const actionBaseScale = Math.min(fitW / actionSprite.width, fitH / actionSprite.height);
      actionSprite.setScale(actionBaseScale);

      // Panel # tag (top-left)
      const tagW = compact ? 28 : 34;
      const tagH = compact ? 22 : 26;
      const panelTagBg = this.add
        .rectangle(px + tagW / 2 + 4, py + tagH / 2 + 4, tagW, tagH, 0xffe600)
        .setStrokeStyle(2.5, 0x111111);
      const panelTagText = this.add
        .text(px + tagW / 2 + 4, py + tagH / 2 + 4, `#${idx + 1}`, {
          fontFamily: 'Bangers, cursive',
          fontSize: compact ? '14px' : '17px',
          color: '#111111',
        })
        .setOrigin(0.5);

      // Foley burst drop target (top-right inside art area)
      const burstX = px + panelW * 0.74;
      const burstY = py + artH * 0.30;
      const dropHintGfx = this.add.graphics();
      const dropW = Math.min(panelW * 0.44, 134);
      const dropH = Math.min(artH * 0.38, 62);
      dropHintGfx.fillStyle(0x111111, 0.52);
      dropHintGfx.fillRoundedRect(burstX - dropW / 2, burstY - dropH / 2, dropW, dropH, 10);
      dropHintGfx.lineStyle(2.5, 0xffe600, 0.95);
      dropHintGfx.strokeRoundedRect(burstX - dropW / 2, burstY - dropH / 2, dropW, dropH, 10);

      const dropHintText = this.add
        .text(burstX, burstY, 'DROP\nSOUND!', {
          fontFamily: 'Bangers, cursive',
          fontSize: compact ? '13px' : '16px',
          color: '#ffe600',
          align: 'center',
          lineSpacing: -2,
          stroke: '#111111',
          strokeThickness: 3,
        })
        .setOrigin(0.5);

      // Matched Burst Sticker container
      const matchedBurstContainer = this.add.container(burstX, burstY);
      const burstImg = this.add.image(0, 0, def.burstStyle);
      const burstScale = Math.min((panelW * 0.48) / burstImg.width, (artH * 0.56) / burstImg.height);
      burstImg.setScale(burstScale);
      const burstChildren: Phaser.GameObjects.GameObject[] = [burstImg];
      if (def.burstStyle === 'burst_magenta') {
        const innerBacking = this.add.ellipse(0, 0, burstImg.displayWidth * 0.62, burstImg.displayHeight * 0.52, 0xfff9e6);
        burstChildren.push(innerBacking);
      }
      const burstWord = this.add
        .text(0, 0, def.foleyText, {
          fontFamily: 'Bangers, cursive',
          fontSize: compact ? '17px' : '24px',
          color: def.burstStyle === 'burst_magenta' ? '#ff1e7a' : '#111111',
          stroke: def.burstStyle === 'burst_magenta' ? '#111111' : '#ffffff',
          strokeThickness: 4,
          letterSpacing: 1,
        })
        .setOrigin(0.5)
        .setAngle(-5);
      burstChildren.push(burstWord);
      matchedBurstContainer.add(burstChildren);
      matchedBurstContainer.setVisible(state.foleyMatched);
      dropHintGfx.setVisible(!state.foleyMatched);
      dropHintText.setVisible(!state.foleyMatched);

      // Caption bar (bottom of panel)
      const capTop = py + artH;
      const captionHeaderText = this.add
        .text(px + panelW / 2, capTop + (compact ? 10 : 14), '', {
          fontFamily: 'Bangers, cursive',
          fontSize: compact ? '13px' : '16px',
          color: '#111111',
          letterSpacing: 1,
        })
        .setOrigin(0.5);

      const slotBgs: Phaser.GameObjects.Rectangle[] = [];
      const slotTexts: Phaser.GameObjects.Text[] = [];
      const slotPad = compact ? 5 : 8;
      const slotW = Math.floor((panelW - slotPad * 4) / 3);
      const slotH = Math.max(24, captionH - (compact ? 24 : 32));
      const slotY = capTop + (compact ? 21 : 27) + slotH / 2;

      for (let s = 0; s < 3; s++) {
        const sx = px + slotPad + s * (slotW + slotPad) + slotW / 2;
        const sbg = this.add.rectangle(sx, slotY, slotW, slotH, 0xffffff).setStrokeStyle(2.5, 0x111111);
        const stxt = this.add
          .text(sx, slotY, '', {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: compact ? '11px' : '14px',
            fontStyle: 'bold',
            color: '#111111',
          })
          .setOrigin(0.5);
        slotBgs.push(sbg);
        slotTexts.push(stxt);
      }

      // Interactive hit zone for panel click-to-focus & click-to-place burst
      const hitZone = this.add
        .zone(px + panelW / 2, py + panelH / 2, panelW, panelH)
        .setInteractive({ useHandCursor: true });

      hitZone.on('pointerdown', () => {
        if (this.screen !== 'playing') return;
        this.audioEngine.initAndUnlock();
        if (this.selectedBurstId) {
          const chosen = this.selectedBurstId;
          this.selectedBurstId = null;
          this.attemptPlaceFoley(chosen, idx);
        } else {
          this.focusPanel(idx);
        }
      });

      container.add([
        bgImage,
        actionSprite,
        frameGfx,
        panelTagBg,
        panelTagText,
        dropHintGfx,
        dropHintText,
        matchedBurstContainer,
        captionHeaderText,
        ...slotBgs,
        ...slotTexts,
        hitZone,
      ]);
      this.panelsRoot.add(container);

      const pv: PanelVisual = {
        index: idx,
        def,
        rect,
        container,
        frameGfx,
        bgImage,
        actionSprite,
        actionBaseX,
        actionBaseY,
        actionBaseScale,
        maskShape,
        dropHintGfx,
        dropHintText,
        matchedBurstContainer,
        panelTagBg,
        panelTagText,
        captionHeaderText,
        slotBgs,
        slotTexts,
        hitZone,
      };

      this.panelVisuals.push(pv);
      this.refreshPanelVisual(idx);
    });
  }

  private refreshPanelVisual(idx: number): void {
    const pv = this.panelVisuals[idx];
    const state = this.panelStates[idx];
    if (!pv || !state) return;

    const { x, y, width, height } = pv.rect;
    const compact = this.layoutH < 460 || this.layoutW < 760;
    const captionH = Math.round(Phaser.Math.Clamp(height * 0.28, compact ? 48 : 66, 94));
    const artH = height - captionH;
    const isFocused = idx === this.activePanelIndex && this.screen === 'playing';
    const isPlaybackFocus = this.playbackActive && idx === this.playbackIndex;

    // Update tint
    if (state.energized || isPlaybackFocus) {
      pv.bgImage.clearTint();
    } else {
      pv.bgImage.setTint(0xc5d2e8);
    }

    // Redraw panel frame & caption backing
    const g = pv.frameGfx;
    g.clear();

    // Caption bar background
    const capBgColor = state.energized ? 0xffe600 : isFocused ? 0xd9faff : 0xf4efe0;
    g.fillStyle(capBgColor, 1);
    g.fillRect(x, y + artH, width, captionH);

    // Divider line between art and caption
    g.lineStyle(3, 0x111111, 1);
    g.lineBetween(x, y + artH, x + width, y + artH);

    // Panel outer border
    g.lineStyle(4, 0x111111, 1);
    g.strokeRect(x, y, width, height);

    // Active focus indicator
    if (isFocused && !state.energized) {
      g.lineStyle(4, 0x00e5ff, 1);
      g.strokeRect(x - 3, y - 3, width + 6, height + 6);
    }

    // Panel tag color
    pv.panelTagBg.setFillStyle(state.energized ? 0x62ff4d : isFocused ? 0x00e5ff : 0xffe600);

    // Burst state
    pv.matchedBurstContainer.setVisible(state.foleyMatched);
    pv.dropHintGfx.setVisible(!state.foleyMatched);
    pv.dropHintText.setVisible(!state.foleyMatched);

    // Caption header
    if (state.energized) {
      pv.captionHeaderText.setText(`★ ENERGIZED! (${pv.def.targetLetter}-ALLITERATION) ★`).setColor('#b8004c');
    } else if (isFocused) {
      pv.captionHeaderText.setText(`BUILD "${pv.def.targetLetter}" HEADLINE:`).setColor('#0c4a6e');
    } else {
      pv.captionHeaderText.setText(`"${pv.def.targetLetter}" HEADLINE`).setColor('#334155');
    }

    // Word slots
    for (let s = 0; s < 3; s++) {
      const placed = state.placedWords[s];
      const bg = pv.slotBgs[s];
      const txt = pv.slotTexts[s];
      if (placed) {
        bg.setFillStyle(state.energized ? 0xffffff : 0xffe600);
        bg.setStrokeStyle(2.5, 0x111111);
        txt.setText(placed).setColor('#111111');
        // Fit long words cleanly without clipping
        const maxW = bg.width - 8;
        txt.setScale(1);
        if (txt.width > maxW) {
          txt.setScale(maxW / txt.width);
        }
      } else {
        bg.setFillStyle(0xffffff, 0.72);
        bg.setStrokeStyle(2, isFocused ? 0x0284c7 : 0x64748b);
        txt.setText(`${pv.def.targetLetter}___`).setColor('#64748b').setScale(1);
      }
    }
  }

  private buildSoundboardTray(
    trayX: number,
    trayY: number,
    trayW: number,
    trayH: number,
    splitX: number,
    compact: boolean
  ): void {
    this.trayContainer.removeAll(true);
    this.burstTiles = [];
    this.wordTiles = [];

    const leftW = splitX - trayX;
    const rightW = trayX + trayW - splitX;
    const headerY = trayY + (compact ? 14 : 18);

    // Left section header
    this.trayFoleyHeader = this.add
      .text(trayX + leftW / 2, headerY, 'FOLEY BURSTS (DRAG OR TAP)', {
        fontFamily: 'Bangers, cursive',
        fontSize: compact ? '15px' : '19px',
        color: '#ffe600',
        stroke: '#111111',
        strokeThickness: 3,
        letterSpacing: 1.2,
      })
      .setOrigin(0.5);
    this.trayContainer.add(this.trayFoleyHeader);

    // Right section header
    const activeDef = this.currentIssue.panels[this.activePanelIndex];
    this.trayWordHeader = this.add
      .text(
        splitX + rightW / 2,
        headerY,
        `PANEL #${this.activePanelIndex + 1} WORDS — FIND "${activeDef.targetLetter}" SOUND!`,
        {
          fontFamily: 'Bangers, cursive',
          fontSize: compact ? '15px' : '19px',
          color: '#00e5ff',
          stroke: '#111111',
          strokeThickness: 3,
          letterSpacing: 1.2,
        }
      )
      .setOrigin(0.5);
    this.trayContainer.add(this.trayWordHeader);

    // Build 4 Onomatopoeia Burst tiles (2x2 grid on left side)
    const burstDefs = this.getShuffledIssueBursts();
    const contentTop = trayY + (compact ? 28 : 36);
    const contentH = trayH - (compact ? 34 : 44);
    const cols = 2;
    const rows = 2;
    const cellW = (leftW - 20) / cols;
    const cellH = contentH / rows;

    burstDefs.forEach((b, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = trayX + 10 + col * cellW + cellW / 2;
      const cy = contentTop + row * cellH + cellH / 2;

      const used = this.panelStates.some(
        (st, pIdx) => st.foleyMatched && this.currentIssue.panels[pIdx].foleyId === b.foleyId
      );

      const tileC = this.add.container(cx, cy);
      const sprite = this.add.image(0, 0, b.burstStyle);
      const scale = Math.min((cellW - 14) / sprite.width, (cellH - 6) / sprite.height);
      sprite.setScale(scale);

      const children: Phaser.GameObjects.GameObject[] = [sprite];
      if (b.burstStyle === 'burst_magenta') {
        const innerOval = this.add.ellipse(0, 0, sprite.displayWidth * 0.62, sprite.displayHeight * 0.52, 0xfff9e6);
        children.push(innerOval);
      }

      const label = this.add
        .text(0, 0, b.foleyText, {
          fontFamily: 'Bangers, cursive',
          fontSize: compact ? '16px' : '22px',
          color: b.burstStyle === 'burst_magenta' ? '#ff1e7a' : '#111111',
          stroke: b.burstStyle === 'burst_magenta' ? '#111111' : '#ffffff',
          strokeThickness: 4,
          letterSpacing: 1,
        })
        .setOrigin(0.5)
        .setAngle(-3);
      children.push(label);

      const usedStamp = this.add
        .text(0, 0, '✓ PLACED', {
          fontFamily: 'Bangers, cursive',
          fontSize: compact ? '14px' : '17px',
          color: '#62ff4d',
          backgroundColor: '#111111',
          padding: { left: 6, right: 6, top: 2, bottom: 2 },
        })
        .setOrigin(0.5)
        .setVisible(used);
      children.push(usedStamp);

      tileC.add(children);
      tileC.setSize(Math.max(80, cellW - 12), Math.max(44, cellH - 4));

      const tileVisual: BurstTileVisual = {
        foleyId: b.foleyId,
        foleyText: b.foleyText,
        burstStyle: b.burstStyle,
        used,
        homeX: cx,
        homeY: cy,
        container: tileC,
        bgSprite: sprite,
        label,
        usedStamp,
      };

      if (used) {
        tileC.setAlpha(0.45);
      } else {
        tileC.setInteractive({ useHandCursor: true, draggable: true });
        this.input.setDraggable(tileC);

        tileC.on('pointerdown', () => {
          if (this.screen !== 'playing' || tileVisual.used) return;
          this.audioEngine.initAndUnlock();
          this.audioEngine.playUiPick();
          this.selectedBurstId = tileVisual.foleyId;
          this.highlightSelectedBurst();
        });

        tileC.on('dragstart', () => {
          if (this.screen !== 'playing' || tileVisual.used) return;
          this.draggingBurst = tileVisual;
          this.selectedBurstId = tileVisual.foleyId;
          this.trayContainer.bringToTop(tileC);
          tileC.setScale(1.12);
        });
      }

      this.trayContainer.add(tileC);
      this.burstTiles.push(tileVisual);
    });

    // Build Alliterative Word Tiles for the active panel (5 tiles on right side)
    this.buildWordTiles(splitX, contentTop, rightW, contentH, compact);
    this.highlightSelectedBurst();
  }

  private buildWordTiles(
    rightX: number,
    contentTop: number,
    rightW: number,
    contentH: number,
    compact: boolean
  ): void {
    // Destroy previous word tiles
    for (const wt of this.wordTiles) {
      wt.container.destroy();
    }
    this.wordTiles = [];

    const panelDef = this.currentIssue.panels[this.activePanelIndex];
    const panelState = this.panelStates[this.activePanelIndex];
    const words = this.getShuffledPanelWords(panelDef);

    // Arrange 5 word tiles in 2 tidy rows (3 on top, 2 on bottom)
    const row1Count = 3;
    const row2Count = 2;
    const padX = compact ? 10 : 14;
    const rowH = contentH / 2;
    const tileH = Math.max(compact ? 38 : 46, Math.min(rowH - 10, 56));

    words.forEach((word, i) => {
      const isRow1 = i < row1Count;
      const countInRow = isRow1 ? row1Count : row2Count;
      const idxInRow = isRow1 ? i : i - row1Count;
      const maxTileW = (rightW - padX * (countInRow + 1)) / countInRow;
      const tileW = Math.min(maxTileW, compact ? 132 : 176);
      const totalRowW = countInRow * tileW + (countInRow - 1) * padX;
      const startX = rightX + (rightW - totalRowW) / 2;
      const cx = startX + idxInRow * (tileW + padX) + tileW / 2;
      const cy = contentTop + (isRow1 ? 0 : rowH) + rowH / 2;

      const used = panelState.placedWords.includes(word);
      const tileC = this.add.container(cx, cy);
      const bg = this.add
        .rectangle(0, 0, tileW, tileH, used ? 0x334155 : 0xfff9e6)
        .setStrokeStyle(3.5, used ? 0x64748b : 0x111111);

      const label = this.add
        .text(0, 0, word, {
          fontFamily: 'Bangers, cursive',
          fontSize: compact ? '19px' : '24px',
          color: used ? '#94a3b8' : '#111111',
          letterSpacing: 1,
        })
        .setOrigin(0.5);

      if (label.width > tileW - 14) {
        label.setScale((tileW - 14) / label.width);
      }

      tileC.add([bg, label]);
      tileC.setSize(tileW, tileH);

      const wt: WordTileVisual = {
        word,
        used,
        homeX: cx,
        homeY: cy,
        container: tileC,
        bg,
        label,
      };

      if (used) {
        tileC.setAlpha(0.45);
      } else {
        tileC.setInteractive({ useHandCursor: true, draggable: true });
        this.input.setDraggable(tileC);

        let moved = false;
        tileC.on('dragstart', () => {
          moved = false;
          if (this.screen !== 'playing' || wt.used) return;
          this.draggingWord = wt;
          this.trayContainer.bringToTop(tileC);
          tileC.setScale(1.08);
        });
        tileC.on('drag', () => {
          moved = true;
        });
        tileC.on('pointerup', () => {
          if (this.screen !== 'playing' || wt.used || moved) return;
          this.audioEngine.initAndUnlock();
          this.attemptPlaceWord(wt.word, this.activePanelIndex, wt);
        });
      }

      this.trayContainer.add(tileC);
      this.wordTiles.push(wt);
    });
  }

  private getShuffledIssueBursts(): { foleyId: FoleySoundId; foleyText: string; burstStyle: string }[] {
    const list = [
      ...this.currentIssue.panels.map((p) => ({
        foleyId: p.foleyId,
        foleyText: p.foleyText,
        burstStyle: p.burstStyle,
      })),
      {
        foleyId: this.currentIssue.distractorBurst.foleyId,
        foleyText: this.currentIssue.distractorBurst.foleyText,
        burstStyle: this.currentIssue.distractorBurst.burstStyle,
      },
    ];
    // Deterministic comic shuffle by issue number
    const order = [
      [1, 3, 0, 2],
      [2, 0, 3, 1],
      [3, 1, 2, 0],
      [0, 2, 1, 3],
    ][this.issueIndex % 4];
    return order.map((idx) => list[idx]);
  }

  private getShuffledPanelWords(def: PanelDefinition): string[] {
    const combined = [...def.alliterationWords, ...def.distractorWords];
    const seed = def.id.charCodeAt(def.id.length - 1) + this.issueIndex;
    const orders = [
      [0, 3, 1, 4, 2],
      [3, 2, 0, 1, 4],
      [1, 4, 2, 3, 0],
    ];
    return orders[seed % orders.length].map((i) => combined[i]);
  }

  private highlightSelectedBurst(): void {
    for (const bt of this.burstTiles) {
      if (bt.used) continue;
      if (bt.foleyId === this.selectedBurstId) {
        bt.container.setScale(1.1);
        bt.bgSprite.setTint(0xffffff);
      } else {
        bt.container.setScale(1.0);
        bt.bgSprite.clearTint();
      }
    }
  }

  private handleBurstDrop(tile: BurstTileVisual, x: number, y: number): void {
    tile.container.setScale(1);
    const targetPanel = this.panelVisuals.findIndex((pv) => pv.rect.contains(x, y));
    if (targetPanel >= 0) {
      this.selectedBurstId = null;
      const ok = this.attemptPlaceFoley(tile.foleyId, targetPanel);
      if (ok) {
        tile.container.setPosition(tile.homeX, tile.homeY);
        return;
      }
    }
    // Snap back home with comic bounce
    this.tweens.add({
      targets: tile.container,
      x: tile.homeX,
      y: tile.homeY,
      duration: 200,
      ease: 'Back.easeOut',
    });
  }

  private handleWordDrop(tile: WordTileVisual, x: number, y: number): void {
    tile.container.setScale(1);
    const targetPanel = this.panelVisuals.findIndex((pv) => pv.rect.contains(x, y));
    if (targetPanel >= 0) {
      this.attemptPlaceWord(tile.word, targetPanel, tile);
    }
    this.tweens.add({
      targets: tile.container,
      x: tile.homeX,
      y: tile.homeY,
      duration: 180,
      ease: 'Back.easeOut',
    });
  }

  public focusPanel(index: number): void {
    if (index < 0 || index >= this.panelVisuals.length) return;
    if (this.activePanelIndex === index) return;
    this.activePanelIndex = index;
    this.audioEngine?.playUiPick();
    for (let i = 0; i < this.panelVisuals.length; i++) {
      this.refreshPanelVisual(i);
    }
    // Refresh right tray words for the newly focused panel
    const W = this.layoutW;
    const H = this.layoutH;
    const compact = H < 460 || W < 760;
    const sidePad = compact ? 12 : 24;
    const trayH = Math.round(Phaser.Math.Clamp(H * (compact ? 0.34 : 0.30), compact ? 126 : 176, 232));
    const trayY = H - trayH - 6;
    const trayW = W - sidePad * 2;
    const splitX = sidePad + Math.round(trayW * 0.44);
    const rightW = sidePad + trayW - splitX;
    const contentTop = trayY + (compact ? 28 : 36);
    const contentH = trayH - (compact ? 34 : 44);
    const activeDef = this.currentIssue.panels[this.activePanelIndex];
    this.trayWordHeader.setText(
      `PANEL #${this.activePanelIndex + 1} WORDS — FIND "${activeDef.targetLetter}" SOUND!`
    );
    this.buildWordTiles(splitX, contentTop, rightW, contentH, compact);
  }

  public attemptPlaceFoley(foleyId: FoleySoundId, panelIndex: number): boolean {
    if (panelIndex < 0 || panelIndex >= this.currentIssue.panels.length) return false;
    const def = this.currentIssue.panels[panelIndex];
    const state = this.panelStates[panelIndex];
    const pv = this.panelVisuals[panelIndex];

    if (state.foleyMatched) {
      this.showBanner(`Panel #${panelIndex + 1} already has its sound burst!`, '#00e5ff', 1800);
      return false;
    }

    if (def.foleyId === foleyId) {
      state.foleyMatched = true;
      this.score += 100;
      this.audioEngine.playFoley(foleyId);
      this.vfx.spawnSoundRipples(pv.matchedBurstContainer.x, pv.matchedBurstContainer.y, 110);
      this.vfx.spawnPopCallout(pv.matchedBurstContainer.x, pv.matchedBurstContainer.y - 16, `+100 ${def.foleyText}`, '#ffe600');

      // Pop-in animation on the matched burst
      pv.matchedBurstContainer.setVisible(true).setScale(0.2);
      this.tweens.add({
        targets: pv.matchedBurstContainer,
        scale: 1,
        duration: 280,
        ease: 'Back.easeOut',
      });

      // Mark burst tile as used
      const bt = this.burstTiles.find((t) => t.foleyId === foleyId && !t.used);
      if (bt) {
        bt.used = true;
        bt.usedStamp.setVisible(true);
        bt.container.setAlpha(0.45).disableInteractive();
      }

      // Focus this panel so player can immediately finish its headline
      if (this.activePanelIndex !== panelIndex) {
        this.focusPanel(panelIndex);
      } else {
        this.refreshPanelVisual(panelIndex);
      }

      this.checkPanelEnergized(panelIndex);
      this.refreshHud();
      return true;
    } else {
      // Gentle comic bonk wobble & hint
      this.mistakes += 1;
      this.audioEngine.playBonk();
      this.wobblePanel(panelIndex);
      this.vfx.spawnPopCallout(pv.rect.centerX, pv.rect.centerY - 20, 'BONK!', '#ff1e7a', '#ffffff');
      this.showBanner(
        `BONK! Look closely at Panel #${panelIndex + 1} (${def.actionLabel}) — try a different sound burst!`,
        '#ff6ec7',
        2600
      );
      this.highlightSelectedBurst();
      return false;
    }
  }

  public attemptPlaceWord(word: string, panelIndex: number, tile?: WordTileVisual): boolean {
    if (panelIndex < 0 || panelIndex >= this.currentIssue.panels.length) return false;
    const def = this.currentIssue.panels[panelIndex];
    const state = this.panelStates[panelIndex];
    const pv = this.panelVisuals[panelIndex];

    const slotIdx = def.alliterationWords.indexOf(word);
    if (slotIdx !== -1 && state.placedWords[slotIdx] === null) {
      state.placedWords[slotIdx] = word;
      this.score += 50;
      this.audioEngine.playUiSnap();
      this.vfx.spawnSoundRipples(pv.slotBgs[slotIdx].x, pv.slotBgs[slotIdx].y, 68, [0xffe600, 0x00e5ff]);
      this.vfx.spawnPopCallout(pv.slotBgs[slotIdx].x, pv.slotBgs[slotIdx].y - 18, `+50 "${def.targetLetter}"!`, '#00e5ff');

      if (tile) {
        tile.used = true;
        tile.bg.setFillStyle(0x334155).setStrokeStyle(3, 0x64748b);
        tile.label.setColor('#94a3b8');
        tile.container.setAlpha(0.45).disableInteractive();
      } else {
        const matchTile = this.wordTiles.find((wt) => wt.word === word);
        if (matchTile) {
          matchTile.used = true;
          matchTile.bg.setFillStyle(0x334155).setStrokeStyle(3, 0x64748b);
          matchTile.label.setColor('#94a3b8');
          matchTile.container.setAlpha(0.45).disableInteractive();
        }
      }

      this.refreshPanelVisual(panelIndex);
      this.checkPanelEnergized(panelIndex);
      this.refreshHud();
      return true;
    }

    // Wrong word (distractor or wrong panel)
    this.mistakes += 1;
    this.audioEngine.playBonk();
    const startsWith = word.charAt(0).toUpperCase();
    if (tile) {
      this.tweens.add({
        targets: tile.container,
        x: tile.homeX + 8,
        duration: 55,
        yoyo: true,
        repeat: 3,
        onComplete: () => tile.container.setPosition(tile.homeX, tile.homeY),
      });
    } else {
      this.wobblePanel(panelIndex);
    }
    this.showBanner(
      `BONK! "${word}" starts with "${startsWith}" — find words starting with "${def.targetLetter}"!`,
      '#ff6ec7',
      2600
    );
    return false;
  }

  private wobblePanel(panelIndex: number): void {
    const pv = this.panelVisuals[panelIndex];
    if (!pv) return;
    this.tweens.add({
      targets: pv.container,
      x: 6,
      duration: 50,
      yoyo: true,
      repeat: 3,
      onComplete: () => pv.container.setPosition(0, 0),
    });
  }

  private checkPanelEnergized(panelIndex: number): void {
    const state = this.panelStates[panelIndex];
    if (state.energized) return;
    const allWordsDone = state.placedWords.every((w) => w !== null);
    if (!state.foleyMatched || !allWordsDone) return;

    state.energized = true;
    this.score += 150;
    const def = this.currentIssue.panels[panelIndex];
    const pv = this.panelVisuals[panelIndex];
    const headline = def.alliterationWords.join(' ');

    this.refreshPanelVisual(panelIndex);
    this.audioEngine.playEnergizeChord();
    this.audioEngine.playFoley(def.foleyId);
    this.vfx.spawnSoundRipples(pv.rect.centerX, pv.rect.centerY, 155, [0x00e5ff, 0xffe600, 0xff1e7a]);
    this.vfx.spawnPopCallout(pv.rect.centerX, pv.rect.centerY - 12, '⚡ ENERGIZED! +150', '#62ff4d');

    this.showBanner(`🔊 "${def.foleyText} ${headline}"`, '#62ff4d', 2800);

    // Check if all 3 panels are now energized
    const allDone = this.panelStates.every((p) => p.energized);
    this.audioEngine.speakHeadline(def.foleyText, headline, () => {
      if (this.scene.isActive() && allDone && !this.playbackActive) {
        this.time.delayedCall(350, () => {
          if (!this.playbackActive && this.panelStates.every((p) => p.energized)) {
            this.startStripPlayback();
          }
        });
      }
    });

    // Auto-focus next unfinished panel
    if (!allDone) {
      const nextOpen = this.panelStates.findIndex((p) => !p.energized);
      if (nextOpen >= 0) {
        this.time.delayedCall(650, () => {
          if (this.screen === 'playing' && !this.panelStates[nextOpen].energized) {
            this.focusPanel(nextOpen);
          }
        });
      }
    }
  }

  public startStripPlayback(): void {
    if (this.playbackActive) return;
    this.playbackActive = true;
    this.screen = 'playback';
    this.playbackIndex = -1;
    this.showBanner('★ FULL COMIC STRIP PLAYBACK! ★', '#ffe600', 2200);
    this.time.delayedCall(450, () => this.advancePlaybackPanel(0));
  }

  private advancePlaybackPanel(idx: number): void {
    if (!this.playbackActive) return;
    if (idx >= this.currentIssue.panels.length) {
      this.finishIssuePlayback();
      return;
    }

    this.playbackIndex = idx;
    for (let i = 0; i < this.panelVisuals.length; i++) {
      this.refreshPanelVisual(i);
    }

    const def = this.currentIssue.panels[idx];
    const pv = this.panelVisuals[idx];
    const headline = def.alliterationWords.join(' ');

    this.audioEngine.playFoley(def.foleyId);
    this.vfx.spawnSoundRipples(pv.rect.centerX, pv.rect.centerY, 165, [0xffe600, 0x00e5ff, 0xff1e7a]);
    this.showBanner(`PANEL #${idx + 1} 🔊 "${def.foleyText} ${headline}"`, '#ffe600', 2400);

    // Punchy comic burst pulse
    this.tweens.add({
      targets: pv.matchedBurstContainer,
      scale: 1.25,
      duration: 180,
      yoyo: true,
      ease: 'Back.easeOut',
    });

    this.audioEngine.speakHeadline(def.foleyText, headline, () => {
      if (this.playbackActive) {
        this.time.delayedCall(260, () => this.advancePlaybackPanel(idx + 1));
      }
    });
  }

  private finishIssuePlayback(): void {
    this.playbackActive = false;
    this.playbackIndex = -1;
    this.screen = 'playing';
    this.unlockedIssueMax = Math.max(this.unlockedIssueMax, this.issueIndex + 1);
    this.audioEngine.playIssueFanfare();

    const stars = this.mistakes === 0 ? 3 : this.mistakes <= 2 ? 2 : 1;
    this.callbacks.onIssueComplete?.({
      issueNumber: this.currentIssue.number,
      issueTitle: this.currentIssue.title,
      stars,
      score: this.score,
      isFinalIssue: this.issueIndex >= COMIC_ISSUES.length - 1,
    });
  }

  private showBanner(message: string, color = '#ffe600', durationMs = 2400): void {
    this.bannerText.setText(message).setColor(color);
    const maxW = this.bannerBg.width - 20;
    this.bannerText.setScale(1);
    if (this.bannerText.width > maxW) {
      this.bannerText.setScale(maxW / this.bannerText.width);
    }
    this.bannerContainer.setAlpha(1);

    if (this.bannerTimer) {
      this.bannerTimer.remove(false);
    }
    this.bannerTimer = this.time.delayedCall(durationMs, () => {
      this.tweens.add({
        targets: this.bannerContainer,
        alpha: 0,
        duration: 240,
      });
    });
  }

  private refreshHud(): void {
    if (!this.hudIssueText) return;
    this.hudIssueText.setText(`ISSUE #${this.currentIssue.number}: ${this.currentIssue.title}`);
    this.hudProgressText.setText(`PANELS: ${this.energizedCount}/3`);
    this.hudScoreText.setText(`SCORE: ${this.score}`);
    const muted = this.audioEngine?.isMuted() ?? false;
    this.hudMuteText.setText(muted ? 'MUTED' : 'SFX ON');
    this.hudMuteBg.setFillStyle(muted ? 0xff6ec7 : 0xffe600);
    this.hudPrevBtn.setAlpha(this.issueIndex > 0 ? 1 : 0.4);
    this.hudNextBtn.setAlpha(this.issueIndex < COMIC_ISSUES.length - 1 ? 1 : 0.4);
  }

  public stepSimulation(dt: number): void {
    this.elapsedSec += dt;
    const t = this.elapsedSec;

    // Animate each comic panel's foreground action sprite
    for (const pv of this.panelVisuals) {
      const state = this.panelStates[pv.index];
      const boosted = state?.energized || (this.playbackActive && this.playbackIndex === pv.index);
      const speed = boosted ? 1.85 : 1.0;
      const amp = boosted ? 1.55 : 0.85;
      const s = pv.actionSprite;
      const bx = pv.actionBaseX;
      const by = pv.actionBaseY;
      const bs = pv.actionBaseScale;

      switch (pv.def.motion) {
        case 'lightning':
          s.setPosition(bx + Math.sin(t * 28 * speed) * 2.5 * amp, by + Math.cos(t * 22 * speed) * 2 * amp);
          s.setScale(bs * (1 + 0.04 * amp * Math.sin(t * 16 * speed)));
          break;
        case 'fly':
          s.setPosition(bx + Math.sin(t * 3.2 * speed) * 14 * amp, by + Math.cos(t * 4.5 * speed) * 6 * amp);
          s.setAngle(Math.sin(t * 3.2 * speed) * 4 * amp);
          break;
        case 'bounce':
          s.setPosition(bx, by - Math.abs(Math.sin(t * 4.2 * speed)) * 18 * amp);
          s.setScale(bs * (1 + 0.04 * Math.sin(t * 8.4 * speed)), bs * (1 - 0.04 * Math.sin(t * 8.4 * speed)));
          break;
        case 'sizzle':
          s.setPosition(bx + Math.sin(t * 24 * speed) * 2 * amp, by + Math.sin(t * 7 * speed) * 3 * amp);
          s.setAngle(Math.sin(t * 5 * speed) * 3 * amp);
          break;
        case 'splash':
          s.setPosition(bx, by + Math.sin(t * 4.8 * speed) * 5 * amp);
          s.setScale(bs * (1 + 0.045 * amp * Math.sin(t * 6.5 * speed)));
          break;
        case 'pop':
          s.setPosition(bx, by - Math.pow(Math.abs(Math.sin(t * 3.4 * speed)), 2) * 16 * amp);
          break;
        case 'zap':
          s.setPosition(bx + Math.sin(t * 18 * speed) * 3 * amp, by);
          s.setAngle(Math.sin(t * 6 * speed) * 3.5 * amp);
          break;
        case 'rocket':
          s.setPosition(bx + Math.sin(t * 20 * speed) * 2.5 * amp, by - Math.sin(t * 3.5 * speed) * 10 * amp);
          break;
        case 'wobble':
          s.setPosition(bx + Math.sin(t * 5 * speed) * 5 * amp, by);
          s.setAngle(Math.sin(t * 5.2 * speed) * 8 * amp);
          break;
        case 'roar':
          s.setPosition(bx, by);
          s.setScale(bs * (1 + 0.06 * amp * Math.abs(Math.sin(t * 4.5 * speed))));
          break;
        case 'buzz':
          s.setPosition(bx + Math.sin(t * 4.4 * speed) * 13 * amp, by + Math.sin(t * 8.8 * speed) * 8 * amp);
          break;
        case 'cannonball':
          s.setPosition(bx, by + Math.sin(t * 4.6 * speed) * 8 * amp);
          s.setAngle(Math.sin(t * 3.2 * speed) * 5 * amp);
          break;
      }
    }

    // Draw lightning surge electric energy around energized panels
    this.vfx.clearElectric();
    for (const pv of this.panelVisuals) {
      const st = this.panelStates[pv.index];
      const isPlaybackTarget = this.playbackActive && this.playbackIndex === pv.index;
      if (st?.energized || isPlaybackTarget) {
        this.vfx.drawElectricPanelFrame(
          pv.rect.x,
          pv.rect.y,
          pv.rect.width,
          pv.rect.height,
          t + pv.index * 0.7,
          isPlaybackTarget ? 1.35 : 0.95
        );
      }
    }

    this.vfx.update(dt);
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }
}
