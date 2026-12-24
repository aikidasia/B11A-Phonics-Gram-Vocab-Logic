import Phaser from 'phaser';
import { sound } from '../audio/sound';
import { EDITIONS, getContractionsForEdition } from '../data/contractions';
import { getCachedRecords, updateRecords } from '../storage';
import type { ContractionDef, EditionConfig, PressPhase } from '../types';

interface LetterBlock {
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Rectangle;
  bevel: Phaser.GameObjects.Rectangle;
  highlight: Phaser.GameObjects.Rectangle;
  label: Phaser.GameObjects.Text;
  char: string;
  wordPart: 1 | 2;
  word2Index: number; // -1 if word1
  isRedundant: boolean;
  ejected: boolean;
}

interface GapSlot {
  index: number;
  container: Phaser.GameObjects.Container;
  pillar: Phaser.GameObjects.Rectangle;
  glow: Phaser.GameObjects.Rectangle;
  marker: Phaser.GameObjects.Text;
  x: number;
}

interface FlyingLetter {
  container: Phaser.GameObjects.Container;
  vx: number;
  vy: number;
  rotSpeed: number;
  life: number;
}

export class PlayScene extends Phaser.Scene {
  // Visual layers
  private bg!: Phaser.GameObjects.Image;
  private vignette!: Phaser.GameObjects.Rectangle;
  private gearLeft!: Phaser.GameObjects.Image;
  private gearRight!: Phaser.GameObjects.Image;
  private pressFrame!: Phaser.GameObjects.Image;
  private conveyorGroup!: Phaser.GameObjects.Container;
  private conveyorSlats: Phaser.GameObjects.Rectangle[] = [];
  private timerBarBg!: Phaser.GameObjects.Rectangle;
  private timerBarFill!: Phaser.GameObjects.Rectangle;
  private timerBarWidth = 360;

  private typesetter!: Phaser.GameObjects.Sprite;
  private stackGroup!: Phaser.GameObjects.Container;
  private stackCountText!: Phaser.GameObjects.Text;

  // Interactive press pieces
  private trayGroup!: Phaser.GameObjects.Container;
  private plusClamp!: Phaser.GameObjects.Container;
  private letterBlocks: LetterBlock[] = [];
  private gapSlots: GapSlot[] = [];
  private flyingLetters: FlyingLetter[] = [];
  private apostropheStamp!: Phaser.GameObjects.Image;
  private stampGlow!: Phaser.GameObjects.Arc;
  private ghostHintGroup!: Phaser.GameObjects.Container;
  private smudgeGroup!: Phaser.GameObjects.Container;

  // Action bar (Preview + Stamp / Unjam)
  private actionGroup!: Phaser.GameObjects.Container;
  private previewPlate!: Phaser.GameObjects.Rectangle;
  private previewText!: Phaser.GameObjects.Text;
  private stampBtn!: Phaser.GameObjects.Container;
  private stampBtnBg!: Phaser.GameObjects.Rectangle;

  // Jam banner
  private jamGroup!: Phaser.GameObjects.Container;
  private jamMessageText!: Phaser.GameObjects.Text;
  private unjamBtn!: Phaser.GameObjects.Container;

  // Edition-up banner
  private editionBanner!: Phaser.GameObjects.Container;
  private editionBannerTitle!: Phaser.GameObjects.Text;
  private editionBannerSub!: Phaser.GameObjects.Text;

  // Game Over overlay
  private gameOverGroup!: Phaser.GameObjects.Container;

  // HUD
  private hudLeft!: Phaser.GameObjects.Container;
  private hudEditionText!: Phaser.GameObjects.Text;
  private hudPapersText!: Phaser.GameObjects.Text;
  private lifeDots: Phaser.GameObjects.Arc[] = [];

  private hudCenter!: Phaser.GameObjects.Container;
  private hudStepBg!: Phaser.GameObjects.Rectangle;
  private hudStepText!: Phaser.GameObjects.Text;

  private hudRight!: Phaser.GameObjects.Container;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudStreakText!: Phaser.GameObjects.Text;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteLabel!: Phaser.GameObjects.Text;

  // Gameplay state
  private phase: PressPhase = 'rolling_in';
  private preJamPhase: PressPhase = 'eject_letters';
  private score = 0;
  private lives = 3;
  private streak = 0;
  private bestStreak = 0;
  private papersPrinted = 0;
  private papersInEdition = 0;
  private editionIndex = 0;
  private currentDef!: ContractionDef;
  private deckQueue: ContractionDef[] = [];
  private selectedGapIndex = 0;
  private timeRemaining = 28;
  private timeLimit = 28;
  private beltOffset = 0;
  private gearTintTimer = 0;
  private isDraggingStamp = false;
  private lastGamepadTime = 0;

  // Layout metrics
  private pressX = 640;
  private pressY = 360;
  private pressScale = 0.85;
  private trayY = 360;
  private railY = 230;
  private blockW = 54;
  private blockH = 66;
  private blockGap = 8;

  constructor() {
    super({ key: 'PlayScene' });
  }

  init(): void {
    this.phase = 'rolling_in';
    this.preJamPhase = 'eject_letters';
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.bestStreak = 0;
    this.papersPrinted = 0;
    this.papersInEdition = 0;
    this.editionIndex = 0;
    this.deckQueue = [];
    this.selectedGapIndex = 0;
    this.letterBlocks = [];
    this.gapSlots = [];
    this.flyingLetters = [];
    this.conveyorSlats = [];
    this.lifeDots = [];
    this.isDraggingStamp = false;
    this.gearTintTimer = 0;
  }

  create(): void {
    sound.unlockAndStartBgm();

    // Background & warm vignette
    this.bg = this.add.image(0, 0, 'printshop_bg').setOrigin(0.5);
    this.vignette = this.add.rectangle(0, 0, 100, 100, 0x150d08, 0.24).setOrigin(0.5);

    // Spinning brass gears flanking press
    this.gearLeft = this.add.image(0, 0, 'brass_gear').setOrigin(0.5);
    this.gearRight = this.add.image(0, 0, 'brass_gear').setOrigin(0.5);

    // Conveyor belt behind/inside press window
    this.buildConveyor();

    // Main brass press frame
    this.pressFrame = this.add.image(0, 0, 'press_frame').setOrigin(0.5);

    // Typesetter character (left) & Newspaper stack (right)
    this.typesetter = this.add.sprite(0, 0, 'typesetter', 0).setOrigin(0.5, 1);
    this.buildNewspaperStack();

    // Interactive containers inside the press
    this.trayGroup = this.add.container(0, 0);
    this.ghostHintGroup = this.add.container(0, 0);
    this.smudgeGroup = this.add.container(0, 0);

    // Apostrophe stamp on top rail
    this.stampGlow = this.add.circle(0, 0, 26, 0xf0c869, 0.22).setVisible(false);
    this.apostropheStamp = this.add
      .image(0, 0, 'apostrophe_stamp')
      .setOrigin(0.5, 0.88)
      .setVisible(false);
    this.apostropheStamp.setInteractive({ useHandCursor: true, draggable: true });

    this.input.on(
      'dragstart',
      (_pointer: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => {
        if (obj === this.apostropheStamp && this.phase === 'place_apostrophe') {
          this.isDraggingStamp = true;
        }
      }
    );
    this.input.on(
      'drag',
      (
        _pointer: Phaser.Input.Pointer,
        obj: Phaser.GameObjects.GameObject,
        dragX: number
      ) => {
        if (obj === this.apostropheStamp && this.phase === 'place_apostrophe') {
          this.snapStampToNearestGap(dragX);
        }
      }
    );
    this.input.on(
      'dragend',
      (_pointer: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => {
        if (obj === this.apostropheStamp) {
          this.isDraggingStamp = false;
          if (this.phase === 'place_apostrophe') {
            this.moveStampToGap(this.selectedGapIndex, true);
          }
        }
      }
    );

    // Action bar, Jam panel, Edition banner, HUD, GameOver
    this.buildActionBar();
    this.buildJamBanner();
    this.buildEditionBanner();
    this.buildHUD();
    this.buildGameOverOverlay();

    // Initial layout
    this.layout(this.scale.width, this.scale.height);

    // Resize listener with clean teardown
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    // Keyboard controls
    const onKeyDown = (ev: KeyboardEvent) => this.handleKeyDown(ev);
    this.input.keyboard?.on('keydown', onKeyDown);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.input.keyboard?.off('keydown', onKeyDown);
    });

    // Spawn first word pair!
    this.spawnNextWordPair();
    this.syncWindowState();
  }

  private buildConveyor(): void {
    this.conveyorGroup = this.add.container(0, 0);
    const beltW = 520;
    const beltH = 26;
    const beltTrack = this.add
      .rectangle(0, 0, beltW, beltH, 0x261a14)
      .setStrokeStyle(3, 0x735225);
    this.conveyorGroup.add(beltTrack);

    // 14 animated wooden slats along the belt
    this.conveyorSlats = [];
    for (let i = 0; i < 14; i++) {
      const slat = this.add.rectangle(-beltW / 2 + i * 38, 0, 12, beltH - 6, 0x5c3e26);
      this.conveyorGroup.add(slat);
      this.conveyorSlats.push(slat);
    }

    // Conveyor timer bar mounted on brass rail beneath belt
    this.timerBarWidth = 360;
    this.timerBarBg = this.add
      .rectangle(0, 22, this.timerBarWidth, 10, 0x1a110b)
      .setStrokeStyle(2, 0xb88635);
    this.timerBarFill = this.add
      .rectangle(-this.timerBarWidth / 2 + 2, 22, this.timerBarWidth - 4, 6, 0x4ca66b)
      .setOrigin(0, 0.5);
    this.conveyorGroup.add([this.timerBarBg, this.timerBarFill]);
  }

  private buildNewspaperStack(): void {
    this.stackGroup = this.add.container(0, 0);
    const baseSheet = this.add.image(0, 0, 'newspaper_sheet').setOrigin(0.5);
    baseSheet.setScale(0.42);
    const badgeBg = this.add
      .rectangle(0, 56, 114, 30, 0x2b1e16, 0.94)
      .setStrokeStyle(2, 0xd4a24c);
    this.stackCountText = this.add
      .text(0, 56, '0 PRINTED', {
        fontFamily: 'Space Mono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f0c869',
      })
      .setOrigin(0.5);
    this.stackGroup.add([baseSheet, badgeBg, this.stackCountText]);
  }

  private buildActionBar(): void {
    this.actionGroup = this.add.container(0, 0).setVisible(false);

    this.previewPlate = this.add
      .rectangle(-105, 0, 210, 54, 0xf6eedb)
      .setStrokeStyle(3, 0x6b471b);
    this.previewText = this.add
      .text(-105, 0, "don't", {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#1b1817',
      })
      .setOrigin(0.5);

    this.stampBtn = this.add.container(105, 0);
    const sShadow = this.add.rectangle(0, 4, 176, 54, 0x0f1f14, 0.7);
    this.stampBtnBg = this.add
      .rectangle(0, 0, 176, 54, 0x2d7d4f)
      .setStrokeStyle(3, 0xf0c869);
    const sLabel = this.add
      .text(0, 1, 'STAMP!', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#f6eedb',
      })
      .setOrigin(0.5);
    this.stampBtn.add([sShadow, this.stampBtnBg, sLabel]);
    this.stampBtn.setSize(176, 54);
    this.stampBtn.setInteractive({ useHandCursor: true });

    this.stampBtn.on('pointerover', () => {
      this.stampBtnBg.setFillStyle(0x37945e);
    });
    this.stampBtn.on('pointerout', () => {
      this.stampBtnBg.setFillStyle(0x2d7d4f);
    });
    this.stampBtn.on('pointerdown', () => {
      this.attemptStamp();
    });

    this.actionGroup.add([this.previewPlate, this.previewText, this.stampBtn]);
  }

  private buildJamBanner(): void {
    this.jamGroup = this.add.container(0, 0).setVisible(false).setDepth(30);

    const panelW = 540;
    const panelH = 82;
    const shadow = this.add.rectangle(0, 5, panelW, panelH, 0x160705, 0.7);
    const bg = this.add
      .rectangle(0, 0, panelW, panelH, 0x4a1612, 0.96)
      .setStrokeStyle(3, 0xe86c5a);

    const badge = this.add
      .text(-panelW / 2 + 16, -20, 'PRESS JAM!', {
        fontFamily: 'Space Mono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffb4a2',
      })
      .setOrigin(0, 0.5);

    this.jamMessageText = this.add
      .text(-panelW / 2 + 16, 12, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#f6eedb',
        wordWrap: { width: 340 },
      })
      .setOrigin(0, 0.5);

    this.unjamBtn = this.add.container(panelW / 2 - 86, 0);
    const uBg = this.add
      .rectangle(0, 0, 146, 50, 0xd48e2a)
      .setStrokeStyle(2.5, 0xfbe5a2);
    const uText = this.add
      .text(0, 1, 'UNJAM', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '21px',
        fontStyle: 'bold',
        color: '#1f1208',
      })
      .setOrigin(0.5);
    this.unjamBtn.add([uBg, uText]);
    this.unjamBtn.setSize(146, 50);
    this.unjamBtn.setInteractive({ useHandCursor: true });
    this.unjamBtn.on('pointerover', () => uBg.setFillStyle(0xe5a23e));
    this.unjamBtn.on('pointerout', () => uBg.setFillStyle(0xd48e2a));
    this.unjamBtn.on('pointerdown', () => this.clearJam());

    this.jamGroup.add([shadow, bg, badge, this.jamMessageText, this.unjamBtn]);
  }

  private buildEditionBanner(): void {
    this.editionBanner = this.add.container(0, 0).setVisible(false).setDepth(35);
    const bg = this.add
      .rectangle(0, 0, 460, 108, 0x2b1e16, 0.96)
      .setStrokeStyle(4, 0xf0c869);
    this.editionBannerTitle = this.add
      .text(0, -18, 'AFTERNOON EDITION!', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '32px',
        fontStyle: 'bold',
        color: '#f0c869',
      })
      .setOrigin(0.5);
    this.editionBannerSub = this.add
      .text(0, 22, 'Faster Belt • Multi-Letter Contractions', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        color: '#f6eedb',
      })
      .setOrigin(0.5);
    this.editionBanner.add([bg, this.editionBannerTitle, this.editionBannerSub]);
  }

  private buildHUD(): void {
    // Top-left plaque: Edition + Papers + 3 Ink Roll Lives
    this.hudLeft = this.add.container(0, 0).setDepth(25);
    const leftBg = this.add
      .rectangle(0, 0, 214, 62, 0x261a13, 0.92)
      .setOrigin(0, 0)
      .setStrokeStyle(2, 0xc99642);
    this.hudEditionText = this.add.text(12, 8, 'MORNING EDITION', {
      fontFamily: 'Space Mono, monospace',
      fontSize: '12px',
      fontStyle: 'bold',
      color: '#f0c869',
    });
    this.hudPapersText = this.add.text(12, 32, 'PAPERS: 0', {
      fontFamily: 'Space Mono, monospace',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#f6eedb',
    });
    this.hudLeft.add([leftBg, this.hudEditionText, this.hudPapersText]);

    this.lifeDots = [];
    for (let i = 0; i < 3; i++) {
      const dot = this.add
        .circle(142 + i * 24, 40, 8, 0x4ca66b)
        .setStrokeStyle(2, 0xf6eedb);
      this.hudLeft.add(dot);
      this.lifeDots.push(dot);
    }

    // Top-center step instruction ribbon
    this.hudCenter = this.add.container(0, 0).setDepth(25);
    this.hudStepBg = this.add
      .rectangle(0, 0, 410, 46, 0x261a13, 0.92)
      .setStrokeStyle(2, 0xd4a24c);
    this.hudStepText = this.add
      .text(0, 0, 'STEP 1: Tap letter(s) to POP OUT!', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#f6eedb',
      })
      .setOrigin(0.5);
    this.hudCenter.add([this.hudStepBg, this.hudStepText]);

    // Top-right score + streak + mute (all positive local x coordinates)
    this.hudRight = this.add.container(0, 0).setDepth(25);
    const rightBg = this.add
      .rectangle(76, 31, 152, 62, 0x261a13, 0.92)
      .setStrokeStyle(2, 0xc99642);
    this.hudScoreText = this.add
      .text(140, 8, 'SCORE 0', {
        fontFamily: 'Space Mono, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#f6eedb',
      })
      .setOrigin(1, 0);
    this.hudStreakText = this.add
      .text(140, 34, 'STREAK 0 (x1)', {
        fontFamily: 'Space Mono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f0c869',
      })
      .setOrigin(1, 0);

    this.muteBtn = this.add.container(184, 31);
    const mBg = this.add
      .rectangle(0, 0, 48, 48, 0x261a13, 0.92)
      .setStrokeStyle(2, 0xc99642);
    this.muteLabel = this.add
      .text(0, 0, sound.isMuted() ? 'OFF' : 'SFX', {
        fontFamily: 'Space Mono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: sound.isMuted() ? '#b98968' : '#f0c869',
      })
      .setOrigin(0.5);
    this.muteBtn.add([mBg, this.muteLabel]);
    this.muteBtn.setSize(48, 48);
    this.muteBtn.setInteractive({ useHandCursor: true });
    this.muteBtn.on('pointerdown', () => this.toggleMute());

    this.hudRight.add([rightBg, this.hudScoreText, this.hudStreakText, this.muteBtn]);
  }

  private buildGameOverOverlay(): void {
    this.gameOverGroup = this.add.container(0, 0).setVisible(false).setDepth(50);
  }

  private toggleMute(): void {
    const muted = sound.toggleMute();
    this.muteLabel.setText(muted ? 'OFF' : 'SFX');
    this.muteLabel.setColor(muted ? '#b98968' : '#f0c869');
  }

  private getCurrentEdition(): EditionConfig {
    return EDITIONS[Math.min(this.editionIndex, EDITIONS.length - 1)];
  }

  private pullNextContraction(): ContractionDef {
    if (this.deckQueue.length === 0) {
      const pool = [...getContractionsForEdition(this.getCurrentEdition().level)];
      Phaser.Utils.Array.Shuffle(pool);
      this.deckQueue = pool;
    }
    return this.deckQueue.pop()!;
  }

  private spawnNextWordPair(): void {
    this.clearTray();
    this.ghostHintGroup.removeAll(true);
    this.smudgeGroup.removeAll(true);
    this.jamGroup.setVisible(false);
    this.actionGroup.setVisible(false);
    this.apostropheStamp.setVisible(false);
    this.stampGlow.setVisible(false);
    this.typesetter.setFrame(0);

    const edition = this.getCurrentEdition();
    this.currentDef = this.pullNextContraction();
    this.timeLimit = edition.timeLimitSec;
    this.timeRemaining = this.timeLimit;
    this.phase = 'rolling_in';

    this.createLetterBlocksForCurrent();
    this.updateStepBanner();
    this.updateHUD();

    // Slide the tray in from the left on the conveyor belt
    const startOffset = -Math.min(this.scale.width * 0.45, 340);
    this.trayGroup.setPosition(this.pressX + startOffset, this.trayY);

    this.tweens.add({
      targets: this.trayGroup,
      x: this.pressX,
      duration: 420,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        if (this.phase === 'rolling_in') {
          this.phase = 'eject_letters';
          this.syncWindowState();
          // Spawn optional ink smudge in Breaking News / Extra! Extra!
          if (edition.hasSmudges && this.papersPrinted % 2 === 1) {
            this.spawnInkSmudge();
          }
        }
      },
    });

    this.syncWindowState();
  }

  private clearTray(): void {
    this.trayGroup.removeAll(true);
    this.letterBlocks = [];
    this.gapSlots = [];
  }

  private createLetterBlocksForCurrent(): void {
    const def = this.currentDef;
    const ejectSet = new Set(def.ejectWord2Indices);
    const totalChars = def.word1.length + def.word2.length;

    // Fit nicely inside the press window
    const maxWindowW = Math.min(this.scale.width * 0.78, 520 * this.pressScale + 120);
    const rawStep = this.blockW + this.blockGap;
    const plusW = 36;
    const neededW = totalChars * rawStep + plusW;
    const scaleFactor = neededW > maxWindowW ? maxWindowW / neededW : 1;

    const bw = Math.max(40, Math.floor(this.blockW * scaleFactor));
    const bh = Math.max(52, Math.floor(this.blockH * scaleFactor));
    const bgap = Math.max(5, Math.floor(this.blockGap * scaleFactor));
    const pW = Math.max(26, Math.floor(plusW * scaleFactor));

    const totalW = totalChars * bw + (totalChars - 2) * bgap + pW + bgap * 2;
    let cursorX = -totalW / 2 + bw / 2;

    // Word 1 blocks
    for (let i = 0; i < def.word1.length; i++) {
      const blk = this.makeLetterBlock(def.word1[i], 1, -1, false, cursorX, bw, bh);
      this.trayGroup.add(blk.container);
      this.letterBlocks.push(blk);
      cursorX += bw + bgap;
    }

    // Brass '+' divider clamp
    const plusX = cursorX - bw / 2 + pW / 2;
    this.plusClamp = this.add.container(plusX, 0);
    const clampCircle = this.add
      .circle(0, 0, Math.max(13, pW * 0.42), 0x8c5e1a)
      .setStrokeStyle(2, 0xf0c869);
    const clampText = this.add
      .text(0, -1, '+', {
        fontFamily: 'Space Mono, monospace',
        fontSize: `${Math.max(16, Math.round(bw * 0.42))}px`,
        fontStyle: 'bold',
        color: '#f6eedb',
      })
      .setOrigin(0.5);
    this.plusClamp.add([clampCircle, clampText]);
    this.trayGroup.add(this.plusClamp);

    cursorX = plusX + pW / 2 + bgap + bw / 2;

    // Word 2 blocks
    for (let i = 0; i < def.word2.length; i++) {
      const isRedundant = ejectSet.has(i);
      const blk = this.makeLetterBlock(
        def.word2[i],
        2,
        i,
        isRedundant,
        cursorX,
        bw,
        bh
      );
      this.trayGroup.add(blk.container);
      this.letterBlocks.push(blk);
      cursorX += bw + bgap;
    }
  }

  private makeLetterBlock(
    char: string,
    wordPart: 1 | 2,
    word2Index: number,
    isRedundant: boolean,
    x: number,
    bw: number,
    bh: number
  ): LetterBlock {
    const container = this.add.container(x, 0);

    // 3D cast-metal block shadow + body + top bevel
    const shadow = this.add.rectangle(0, 5, bw, bh, 0x120d0a, 0.75);
    const bg = this.add
      .rectangle(0, 0, bw, bh, 0x3b3736)
      .setStrokeStyle(2.5, 0x9b928a);
    const bevel = this.add.rectangle(0, -bh / 2 + 6, bw - 8, 8, 0xd8cfc4, 0.25);
    const highlight = this.add
      .rectangle(0, 0, bw + 6, bh + 6, 0xf0c869, 0)
      .setStrokeStyle(3, 0xf0c869, 0);

    const fontSize = Math.max(22, Math.round(bh * 0.56));
    const label = this.add
      .text(0, 1, char, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: `${fontSize}px`,
        fontStyle: 'bold',
        color: '#f6eedb',
        stroke: '#16110e',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    container.add([shadow, bg, bevel, highlight, label]);
    container.setSize(Math.max(44, bw), Math.max(44, bh));
    container.setInteractive({ useHandCursor: true });

    const block: LetterBlock = {
      container,
      bg,
      bevel,
      highlight,
      label,
      char,
      wordPart,
      word2Index,
      isRedundant,
      ejected: false,
    };

    container.on('pointerover', () => {
      if (this.phase === 'eject_letters' && !block.ejected) {
        bg.setFillStyle(0x524c48);
        container.y = -4;
      }
    });
    container.on('pointerout', () => {
      if (this.phase === 'eject_letters' && !block.ejected) {
        bg.setFillStyle(0x3b3736);
        container.y = 0;
      }
    });
    container.on('pointerdown', () => {
      this.handleLetterClick(block);
    });

    return block;
  }

  private handleLetterClick(block: LetterBlock): void {
    if (this.phase !== 'eject_letters' || block.ejected) return;

    if (block.isRedundant) {
      // Pop the redundant letter out!
      block.ejected = true;
      sound.playClank();

      const worldX = this.trayGroup.x + block.container.x;
      const worldY = this.trayGroup.y + block.container.y;

      // Move out of tray into world space for flying arc physics
      this.trayGroup.remove(block.container, false);
      block.container.setPosition(worldX, worldY);
      block.container.disableInteractive();
      block.bg.setFillStyle(0xc98a2c);

      this.flyingLetters.push({
        container: block.container,
        vx: Phaser.Math.Between(-150, 150),
        vy: Phaser.Math.Between(-420, -320),
        rotSpeed: Phaser.Math.FloatBetween(-7, 7),
        life: 1.0,
      });

      this.spawnSparks(worldX, worldY, 0xf0c869, 8);

      // Check if all redundant letters are ejected
      const remainingRedundant = this.letterBlocks.filter(
        (b) => b.isRedundant && !b.ejected
      );
      if (remainingRedundant.length === 0) {
        this.beginSqueezePhase();
      } else {
        this.updateStepBanner();
      }
    } else {
      // Wrong letter clicked -> Jam the press and teach!
      block.bg.setFillStyle(0x9e2a22);
      this.tweens.add({
        targets: block.container,
        x: block.container.x + 6,
        duration: 50,
        yoyo: true,
        repeat: 3,
      });

      const targetLetters = this.letterBlocks.filter((b) => b.isRedundant && !b.ejected);
      for (const t of targetLetters) {
        t.highlight.setStrokeStyle(3.5, 0xf0c869, 1);
      }

      const hint = `Keep "${block.char}"! Pop out "${this.currentDef.removedText}" from "${this.currentDef.word2}".`;
      this.triggerJam(hint, 'eject_letters');
    }
  }

  private beginSqueezePhase(): void {
    this.phase = 'squeezing';
    sound.playSqueeze();

    // Fade out '+' clamp
    if (this.plusClamp) {
      this.tweens.add({
        targets: this.plusClamp,
        alpha: 0,
        scale: 0.2,
        duration: 200,
        onComplete: () => this.plusClamp.destroy(),
      });
    }

    const kept = this.letterBlocks.filter((b) => !b.ejected);
    const maxWindowW = Math.min(this.scale.width * 0.78, 520 * this.pressScale + 120);
    const bw = Math.min(this.blockW, Math.floor((maxWindowW - kept.length * 16) / kept.length));
    const gapSpace = Math.max(24, Math.min(34, Math.floor(bw * 0.55)));
    const totalW = kept.length * bw + (kept.length - 1) * gapSpace;
    let cursorX = -totalW / 2 + bw / 2;

    const targetPositions: number[] = [];
    for (let i = 0; i < kept.length; i++) {
      targetPositions.push(cursorX);
      kept[i].container.disableInteractive();
      kept[i].bg.setFillStyle(0x3b3736);
      kept[i].highlight.setStrokeStyle(3, 0xf0c869, 0);
      this.tweens.add({
        targets: kept[i].container,
        x: cursorX,
        y: 0,
        duration: 320,
        ease: 'Back.easeOut',
      });
      cursorX += bw + gapSpace;
    }

    this.time.delayedCall(340, () => {
      if (this.phase !== 'squeezing') return;
      this.buildGapSlots(targetPositions);
      this.enterApostrophePhase();
    });
  }

  private buildGapSlots(letterXs: number[]): void {
    this.gapSlots = [];
    for (let i = 0; i < letterXs.length - 1; i++) {
      const midX = (letterXs[i] + letterXs[i + 1]) / 2;
      const slotContainer = this.add.container(midX, 0);

      const glow = this.add
        .rectangle(0, 0, 26, this.blockH + 14, 0xf0c869, 0.08)
        .setStrokeStyle(2, 0xf0c869, 0.35);
      const pillar = this.add.rectangle(0, 0, 4, this.blockH - 12, 0xf0c869, 0.35);
      const marker = this.add
        .text(0, -this.blockH / 2 - 14, '▼', {
          fontFamily: 'Space Mono, monospace',
          fontSize: '14px',
          color: '#f0c869',
        })
        .setOrigin(0.5)
        .setAlpha(0.55);

      slotContainer.add([glow, pillar, marker]);
      // Generous 44px touch target
      slotContainer.setSize(44, Math.max(76, this.blockH + 24));
      slotContainer.setInteractive({ useHandCursor: true });

      const slotIndex = i;
      slotContainer.on('pointerdown', () => {
        if (this.phase !== 'place_apostrophe') return;
        if (this.selectedGapIndex === slotIndex) {
          this.attemptStamp();
        } else {
          this.moveStampToGap(slotIndex, true);
        }
      });

      this.trayGroup.add(slotContainer);
      this.gapSlots.push({
        index: slotIndex,
        container: slotContainer,
        pillar,
        glow,
        marker,
        x: midX,
      });
    }
  }

  private enterApostrophePhase(): void {
    this.phase = 'place_apostrophe';

    // Default to a non-spoiling starting slot (0, or 1 if 0 is the answer and >1 slots exist)
    if (this.gapSlots.length > 1 && this.currentDef.correctGapIndex === 0) {
      this.selectedGapIndex = 1;
    } else {
      this.selectedGapIndex = 0;
    }

    this.apostropheStamp.setVisible(true);
    this.stampGlow.setVisible(true);
    this.actionGroup.setVisible(true);

    this.moveStampToGap(this.selectedGapIndex, false);
    this.updateStepBanner();
    this.syncWindowState();
  }

  private snapStampToNearestGap(worldX: number): void {
    if (this.gapSlots.length === 0) return;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (const slot of this.gapSlots) {
      const slotWorldX = this.trayGroup.x + slot.x;
      const d = Math.abs(worldX - slotWorldX);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = slot.index;
      }
    }
    if (bestIdx !== this.selectedGapIndex) {
      this.moveStampToGap(bestIdx, true);
    } else {
      const clampedX = Phaser.Math.Clamp(
        worldX,
        this.trayGroup.x + this.gapSlots[0].x,
        this.trayGroup.x + this.gapSlots[this.gapSlots.length - 1].x
      );
      this.apostropheStamp.x = clampedX;
      this.stampGlow.x = clampedX;
    }
  }

  private moveStampToGap(index: number, playTick: boolean): void {
    if (this.gapSlots.length === 0) return;
    const clamped = Phaser.Math.Clamp(index, 0, this.gapSlots.length - 1);
    this.selectedGapIndex = clamped;
    if (playTick) sound.playTick();

    for (const slot of this.gapSlots) {
      const active = slot.index === clamped;
      slot.glow.setFillStyle(0xf0c869, active ? 0.34 : 0.06);
      slot.glow.setStrokeStyle(active ? 2.5 : 1.5, 0xf0c869, active ? 1 : 0.3);
      slot.pillar.setAlpha(active ? 0.95 : 0.25);
      slot.marker.setAlpha(active ? 1 : 0.35);
    }

    const targetX = this.trayGroup.x + this.gapSlots[clamped].x;
    this.tweens.killTweensOf(this.apostropheStamp);
    this.tweens.add({
      targets: [this.apostropheStamp, this.stampGlow],
      x: targetX,
      y: this.railY,
      duration: 120,
      ease: 'Cubic.easeOut',
    });

    this.updatePreviewText();
    this.syncWindowState();
  }

  private updatePreviewText(): void {
    const kept = this.letterBlocks.filter((b) => !b.ejected).map((b) => b.char);
    const left = kept.slice(0, this.selectedGapIndex + 1).join('');
    const right = kept.slice(this.selectedGapIndex + 1).join('');
    this.previewText.setText(`${left}'${right}`);
  }

  private attemptStamp(): void {
    if (this.phase !== 'place_apostrophe') return;
    this.phase = 'stamping';
    this.actionGroup.setVisible(false);

    const targetSlot = this.gapSlots[this.selectedGapIndex];
    const stampWorldX = this.trayGroup.x + targetSlot.x;

    // Slam stamp downward!
    this.tweens.add({
      targets: this.apostropheStamp,
      x: stampWorldX,
      y: this.trayY - 4,
      duration: 110,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        if (this.selectedGapIndex === this.currentDef.correctGapIndex) {
          this.handleStampSuccess(stampWorldX);
        } else {
          this.handleStampMisplaced();
        }
      },
    });
  }

  private handleStampSuccess(stampWorldX: number): void {
    sound.playStamp();
    this.time.delayedCall(120, () => sound.playBell());

    this.cameras.main.shake(120, 0.004);
    this.spawnSparks(stampWorldX, this.trayY, 0x1b1817, 12);
    this.spawnSparks(stampWorldX, this.trayY, 0xf0c869, 10);

    // Bounce stamp back up
    this.tweens.add({
      targets: this.apostropheStamp,
      y: this.railY,
      duration: 200,
      ease: 'Back.easeOut',
    });

    // Typesetter celebrates!
    this.typesetter.setFrame(1);
    this.tweens.add({
      targets: this.typesetter,
      y: this.typesetter.y - 14,
      duration: 140,
      yoyo: true,
      ease: 'Quad.easeOut',
    });

    // Score & streak
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const mult = Math.min(5, 1 + Math.floor((this.streak - 1) / 2));
    const speedBonus = Math.round((this.timeRemaining / this.timeLimit) * 50);
    const points = 100 * mult + speedBonus;
    this.score += points;
    this.papersPrinted += 1;
    this.papersInEdition += 1;

    this.updateHUD();
    this.syncWindowState();
    void updateRecords(this.score, this.papersPrinted, this.bestStreak);

    // Print freshly stamped cream newspaper sheet!
    this.animatePrintedNewspaper(this.currentDef, points);

    // Check Edition advancement
    const edition = this.getCurrentEdition();
    const shouldAdvance =
      this.editionIndex < EDITIONS.length - 1 &&
      this.papersInEdition >= edition.papersRequired;

    this.time.delayedCall(1150, () => {
      if (this.phase === 'gameover') return;
      if (shouldAdvance) {
        this.advanceEdition();
      } else {
        this.spawnNextWordPair();
      }
    });
  }

  private animatePrintedNewspaper(def: ContractionDef, points: number): void {
    const sheet = this.add.container(this.pressX, this.trayY).setDepth(28);
    const img = this.add.image(0, 0, 'newspaper_sheet').setScale(0.55);
    const plate = this.add
      .rectangle(0, 6, 178, 66, 0xf6eedb, 0.94)
      .setStrokeStyle(2, 0x1b1817);
    const headline = this.add
      .text(0, -6, def.contraction, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '34px',
        fontStyle: 'bold',
        color: '#1b1817',
      })
      .setOrigin(0.5);
    const sub = this.add
      .text(0, 22, `${def.word1} + ${def.word2}  +${points}`, {
        fontFamily: 'Space Mono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#2d7d4f',
      })
      .setOrigin(0.5);

    sheet.add([img, plate, headline, sub]);
    sheet.setScale(0.35);

    this.tweens.add({
      targets: sheet,
      scale: 1.0,
      y: this.trayY - 24,
      duration: 260,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.time.delayedCall(460, () => {
          this.tweens.add({
            targets: sheet,
            x: this.stackGroup.x,
            y: this.stackGroup.y,
            scale: 0.35,
            angle: 12,
            alpha: 0.2,
            duration: 360,
            ease: 'Cubic.easeIn',
            onComplete: () => {
              sheet.destroy();
              this.stackCountText.setText(`${this.papersPrinted} PRINTED`);
              this.tweens.add({
                targets: this.stackGroup,
                scale: this.stackGroup.scale * 1.1,
                duration: 90,
                yoyo: true,
              });
            },
          });
        });
      },
    });
  }

  private handleStampMisplaced(): void {
    // Bounce stamp slightly back with rattle
    this.tweens.add({
      targets: this.apostropheStamp,
      y: this.railY,
      duration: 180,
      ease: 'Quad.easeOut',
    });

    // Show educational ghost letter(s) inside the TRUE gap!
    this.ghostHintGroup.removeAll(true);
    const trueSlot = this.gapSlots[this.currentDef.correctGapIndex];
    if (trueSlot) {
      const gx = this.trayGroup.x + trueSlot.x;
      const gy = this.trayY;
      const ghostBg = this.add
        .rectangle(gx, gy, 36, 44, 0xf0c869, 0.92)
        .setStrokeStyle(2.5, 0x8c2318);
      const ghostChar = this.add
        .text(gx, gy, this.currentDef.removedText, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '20px',
          fontStyle: 'bold',
          color: '#4a1612',
        })
        .setOrigin(0.5);
      const arrow = this.add
        .text(gx, gy - 38, 'HERE!', {
          fontFamily: 'Space Mono, monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#f0c869',
          backgroundColor: '#4a1612',
          padding: { x: 4, y: 2 },
        })
        .setOrigin(0.5);
      this.ghostHintGroup.add([ghostBg, ghostChar, arrow]);
      this.ghostHintGroup.setDepth(26);
    }

    const hint = `The "${this.currentDef.removedText}" was removed here → ${this.currentDef.contraction}`;
    this.triggerJam(hint, 'place_apostrophe');
  }

  private triggerJam(message: string, resumePhase: PressPhase): void {
    this.preJamPhase = resumePhase;
    this.phase = 'jammed';
    this.streak = 0;
    this.gearTintTimer = 1.0;

    sound.playJam();
    this.cameras.main.shake(180, 0.007);
    this.typesetter.setFrame(2);
    this.gearLeft.setTint(0xd9483b);
    this.gearRight.setTint(0xd9483b);

    this.actionGroup.setVisible(false);
    this.jamMessageText.setText(message);
    this.jamGroup.setVisible(true);

    this.updateHUD();
    this.updateStepBanner();
    this.syncWindowState();
  }

  private clearJam(): void {
    if (this.phase !== 'jammed') return;
    sound.playUnjam();

    this.jamGroup.setVisible(false);
    this.ghostHintGroup.removeAll(true);
    this.gearLeft.clearTint();
    this.gearRight.clearTint();
    this.typesetter.setFrame(0);

    // Reset any red-tinted blocks back to iron
    for (const b of this.letterBlocks) {
      if (!b.ejected) {
        b.bg.setFillStyle(0x3b3736);
      }
    }

    this.phase = this.preJamPhase;
    if (this.phase === 'place_apostrophe') {
      this.actionGroup.setVisible(true);
      this.moveStampToGap(this.selectedGapIndex, false);
    }
    this.updateStepBanner();
    this.syncWindowState();
  }

  private spawnInkSmudge(): void {
    this.smudgeGroup.removeAll(true);
    const sx = this.pressX + Phaser.Math.Between(-150, 150) * this.pressScale;
    const sy = this.trayY - 58 * this.pressScale;
    const blot = this.add.container(sx, sy).setDepth(24);

    const c1 = this.add.circle(0, 0, 26, 0x141214, 0.88);
    const c2 = this.add.circle(16, -8, 14, 0x141214, 0.85);
    const c3 = this.add.circle(-14, 10, 12, 0x141214, 0.85);
    const wipeTxt = this.add
      .text(0, 0, 'WIPE', {
        fontFamily: 'Space Mono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#f0c869',
      })
      .setOrigin(0.5);

    blot.add([c1, c2, c3, wipeTxt]);
    blot.setSize(62, 52);
    blot.setInteractive({ useHandCursor: true });
    blot.on('pointerdown', () => {
      sound.playTick();
      this.score += 25;
      this.updateHUD();
      this.spawnSparks(sx, sy, 0xf6eedb, 6);
      blot.destroy();
    });

    this.smudgeGroup.add(blot);
  }

  private advanceEdition(): void {
    this.editionIndex = Math.min(this.editionIndex + 1, EDITIONS.length - 1);
    this.papersInEdition = 0;
    this.deckQueue = [];
    this.phase = 'edition_up';

    const ed = this.getCurrentEdition();
    sound.playEdition();

    this.editionBannerTitle.setText(`${ed.name.toUpperCase()}!`);
    this.editionBannerSub.setText(ed.subtitle);
    this.editionBanner.setVisible(true).setScale(0.5);

    this.tweens.add({
      targets: this.editionBanner,
      scale: 1,
      duration: 280,
      ease: 'Back.easeOut',
    });

    this.updateHUD();
    this.time.delayedCall(1550, () => {
      this.editionBanner.setVisible(false);
      if (this.phase !== 'gameover') {
        this.spawnNextWordPair();
      }
    });
  }

  private handleTimeOut(): void {
    sound.playJam();
    this.lives -= 1;
    this.streak = 0;
    this.cameras.main.shake(180, 0.008);
    this.typesetter.setFrame(2);
    this.updateHUD();
    this.syncWindowState();

    if (this.lives <= 0) {
      this.triggerGameOver();
    } else {
      this.spawnNextWordPair();
    }
  }

  private triggerGameOver(): void {
    this.phase = 'gameover';
    this.actionGroup.setVisible(false);
    this.jamGroup.setVisible(false);
    this.apostropheStamp.setVisible(false);
    this.stampGlow.setVisible(false);

    void updateRecords(this.score, this.papersPrinted, this.bestStreak).then(() => {
      this.renderGameOverCard();
    });
    this.renderGameOverCard();
    this.syncWindowState();
  }

  private renderGameOverCard(): void {
    this.gameOverGroup.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;

    const backdrop = this.add.rectangle(w / 2, h / 2, w, h, 0x100a06, 0.72);
    const cardScale = Phaser.Math.Clamp(Math.min((w - 32) / 480, (h - 32) / 360), 0.62, 1.0);
    const card = this.add.container(w / 2, h / 2).setScale(cardScale);

    const cardW = 460;
    const cardH = 336;
    const shadow = this.add.rectangle(4, 6, cardW, cardH, 0x0a0604, 0.7);
    const paper = this.add
      .rectangle(0, 0, cardW, cardH, 0xf6eedb)
      .setStrokeStyle(5, 0x3b2618);
    const innerRule = this.add
      .rectangle(0, 0, cardW - 18, cardH - 18, 0x000000, 0)
      .setStrokeStyle(1.5, 0x8c5e1a);

    const header = this.add
      .text(0, -124, 'EXTRA! SHIFT COMPLETE!', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#1b1817',
      })
      .setOrigin(0.5);

    const rule = this.add.rectangle(0, -96, cardW - 60, 2, 0x3b2618);
    const records = getCachedRecords();

    const stats = this.add
      .text(
        0,
        -12,
        [
          `FINAL SCORE:  ${this.score}`,
          `BEST SCORE:   ${Math.max(records.bestScore, this.score)}`,
          `PAPERS PRINTED:  ${this.papersPrinted}`,
          `BEST STREAK:  x${Math.max(1, this.bestStreak)}`,
          `EDITION:  ${this.getCurrentEdition().name}`,
        ].join('\n'),
        {
          fontFamily: 'Space Mono, monospace',
          fontSize: '16px',
          fontStyle: 'bold',
          color: '#2b1e16',
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    // Play Again button
    const playAgainBtn = this.add.container(0, 112);
    const bBg = this.add
      .rectangle(0, 0, 230, 56, 0x2d7d4f)
      .setStrokeStyle(3, 0xd4a24c);
    const bText = this.add
      .text(0, 1, 'PLAY AGAIN', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#f6eedb',
      })
      .setOrigin(0.5);
    playAgainBtn.add([bBg, bText]);
    playAgainBtn.setSize(230, 56);
    playAgainBtn.setInteractive({ useHandCursor: true });
    playAgainBtn.on('pointerover', () => bBg.setFillStyle(0x37945e));
    playAgainBtn.on('pointerout', () => bBg.setFillStyle(0x2d7d4f));
    playAgainBtn.on('pointerdown', () => {
      sound.playBell();
      this.scene.restart();
    });

    card.add([shadow, paper, innerRule, header, rule, stats, playAgainBtn]);
    this.gameOverGroup.add([backdrop, card]);
    this.gameOverGroup.setVisible(true);
  }

  private spawnSparks(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const p = this.add.circle(x, y, Phaser.Math.Between(3, 6), color, 0.95).setDepth(32);
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.Between(24, 72);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 14,
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(240, 420),
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private updateStepBanner(): void {
    if (this.phase === 'jammed') {
      this.hudStepBg.setStrokeStyle(2.5, 0xe86c5a);
      this.hudStepText.setText('PRESS JAMMED! Click UNJAM to clear.');
    } else if (this.phase === 'place_apostrophe') {
      this.hudStepBg.setStrokeStyle(2.5, 0x4ca66b);
      this.hudStepText.setText('STEP 2: Place the apostrophe & STAMP!');
    } else {
      this.hudStepBg.setStrokeStyle(2, 0xd4a24c);
      const remaining = this.letterBlocks.filter((b) => b.isRedundant && !b.ejected).length;
      if (remaining > 1) {
        this.hudStepText.setText(`STEP 1: Pop out ${remaining} extra letters!`);
      } else {
        this.hudStepText.setText('STEP 1: Tap the extra letter to POP OUT!');
      }
    }
  }

  private updateHUD(): void {
    const ed = this.getCurrentEdition();
    this.hudEditionText.setText(ed.name.toUpperCase());
    this.hudPapersText.setText(`PAPERS: ${this.papersPrinted}`);
    this.hudScoreText.setText(`SCORE ${this.score}`);
    const mult = Math.min(5, 1 + Math.floor(Math.max(0, this.streak - 1) / 2));
    this.hudStreakText.setText(`STREAK ${this.streak} (x${mult})`);

    for (let i = 0; i < this.lifeDots.length; i++) {
      this.lifeDots[i].setFillStyle(i < this.lives ? 0x4ca66b : 0x4a231d);
    }
  }

  private handleKeyDown(ev: KeyboardEvent): void {
    if (ev.code === 'KeyM') {
      this.toggleMute();
      return;
    }

    if (this.phase === 'gameover') {
      if (ev.code === 'Space' || ev.code === 'Enter') {
        ev.preventDefault();
        sound.playBell();
        this.scene.restart();
      }
      return;
    }

    if (this.phase === 'jammed') {
      if (ev.code === 'Space' || ev.code === 'Enter') {
        ev.preventDefault();
        this.clearJam();
      }
      return;
    }

    if (this.phase === 'place_apostrophe') {
      if (ev.code === 'ArrowLeft' || ev.code === 'KeyA') {
        ev.preventDefault();
        this.moveStampToGap(this.selectedGapIndex - 1, true);
      } else if (ev.code === 'ArrowRight' || ev.code === 'KeyD') {
        ev.preventDefault();
        this.moveStampToGap(this.selectedGapIndex + 1, true);
      } else if (ev.code === 'Space' || ev.code === 'Enter') {
        ev.preventDefault();
        this.attemptStamp();
      }
    }
  }

  private pollGamepad(time: number): void {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    if (time - this.lastGamepadTime < 180) return;
    const pads = navigator.getGamepads();
    const pad = pads?.[0];
    if (!pad) return;

    const left = pad.axes[0] < -0.5 || pad.buttons[14]?.pressed;
    const right = pad.axes[0] > 0.5 || pad.buttons[15]?.pressed;
    const confirm = pad.buttons[0]?.pressed;

    if (this.phase === 'place_apostrophe') {
      if (left) {
        this.lastGamepadTime = time;
        this.moveStampToGap(this.selectedGapIndex - 1, true);
      } else if (right) {
        this.lastGamepadTime = time;
        this.moveStampToGap(this.selectedGapIndex + 1, true);
      } else if (confirm) {
        this.lastGamepadTime = time;
        this.attemptStamp();
      }
    } else if (this.phase === 'jammed' && confirm) {
      this.lastGamepadTime = time;
      this.clearJam();
    } else if (this.phase === 'gameover' && confirm) {
      this.lastGamepadTime = time;
      this.scene.restart();
    }
  }

  private layout(w: number, h: number): void {
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
    this.vignette.setPosition(w / 2, h / 2).setSize(w, h);

    const compact = h < 480 || w < 720;
    const uiScale = Phaser.Math.Clamp(Math.min(w / 1180, h / 680), 0.54, 1.0);

    this.pressX = w * 0.5;
    this.pressY = h * (compact ? 0.52 : 0.53);
    this.pressScale = uiScale * (compact ? 0.92 : 1.02);

    this.pressFrame.setPosition(this.pressX, this.pressY).setScale(this.pressScale);

    const gearScale = this.pressScale * 0.48;
    this.gearLeft
      .setPosition(this.pressX - 184 * this.pressScale, this.pressY - 30 * this.pressScale)
      .setScale(gearScale);
    this.gearRight
      .setPosition(this.pressX + 184 * this.pressScale, this.pressY - 30 * this.pressScale)
      .setScale(gearScale);

    // Conveyor & tray centered inside the open press window
    this.trayY = this.pressY + 26 * this.pressScale;
    this.railY = this.trayY - 76 * this.pressScale;

    this.conveyorGroup
      .setPosition(this.pressX, this.trayY + 46 * this.pressScale)
      .setScale(this.pressScale);
    this.trayGroup.setPosition(this.pressX, this.trayY);

    this.apostropheStamp.setScale(this.pressScale * 0.28);
    if (this.phase === 'place_apostrophe' && this.gapSlots[this.selectedGapIndex]) {
      const sx = this.trayGroup.x + this.gapSlots[this.selectedGapIndex].x;
      this.apostropheStamp.setPosition(sx, this.railY);
      this.stampGlow.setPosition(sx, this.railY);
    }

    // Side characters / newspaper stack on wider screens
    const sideOffset = Math.min(w * 0.37, 390 * uiScale);
    this.typesetter
      .setPosition(this.pressX - sideOffset, h * (compact ? 0.90 : 0.85))
      .setScale(uiScale * (compact ? 0.44 : 0.56))
      .setVisible(w >= 680);

    this.stackGroup
      .setPosition(this.pressX + sideOffset, this.pressY + 62 * uiScale)
      .setScale(uiScale * (compact ? 0.75 : 0.95))
      .setVisible(w >= 680);

    // Action bar & Jam banner centered cleanly below the press
    const bottomY = Math.min(h - 46, this.pressY + 220 * this.pressScale);
    const barScale = Phaser.Math.Clamp(Math.min((w - 24) / 440, uiScale * 1.05), 0.65, 1.0);
    this.actionGroup.setPosition(w / 2, bottomY).setScale(barScale);

    const jamScale = Phaser.Math.Clamp(Math.min((w - 24) / 560, uiScale * 1.05), 0.6, 1.0);
    this.jamGroup.setPosition(w / 2, bottomY - 4).setScale(jamScale);

    this.editionBanner.setPosition(w / 2, h * 0.46).setScale(barScale);

    // HUD safe-zone layout (non-overlapping across desktop, editor pane, and mobile landscape)
    const hudScale = Phaser.Math.Clamp(Math.min(w / 1000, h / 540), 0.68, 1.0);
    this.hudLeft.setPosition(16, 14).setScale(hudScale);
    this.hudRight.setPosition(w - 16 - 208 * hudScale, 14).setScale(hudScale);

    // On narrow screens put step ribbon slightly lower below top bar so it never collides
    const topCenterFits = w >= 860;
    this.hudCenter
      .setPosition(w / 2, topCenterFits ? 38 : 88 * hudScale + 12)
      .setScale(hudScale);

    if (this.phase === 'gameover') {
      this.renderGameOverCard();
    }
  }

  public stepSimulation(dtSec: number): void {
    // Gear rotation
    const gearSpeed =
      this.phase === 'jammed'
        ? 0
        : this.phase === 'rolling_in'
          ? 2.2
          : 0.55 + this.editionIndex * 0.25;
    this.gearLeft.rotation += dtSec * gearSpeed;
    this.gearRight.rotation -= dtSec * gearSpeed;

    // Conveyor belt slat scrolling
    if (this.phase !== 'jammed' && this.phase !== 'gameover') {
      const beltSpeed = this.phase === 'rolling_in' ? 220 : 28 + this.editionIndex * 14;
      this.beltOffset = (this.beltOffset + beltSpeed * dtSec) % 38;
      for (let i = 0; i < this.conveyorSlats.length; i++) {
        this.conveyorSlats[i].x = -260 + i * 38 + this.beltOffset;
      }
    }

    // Flying ejected metal letters
    for (let i = this.flyingLetters.length - 1; i >= 0; i--) {
      const fl = this.flyingLetters[i];
      fl.vy += 980 * dtSec;
      fl.container.x += fl.vx * dtSec;
      fl.container.y += fl.vy * dtSec;
      fl.container.rotation += fl.rotSpeed * dtSec;
      fl.life -= dtSec;
      if (fl.life <= 0 || fl.container.y > this.scale.height + 80) {
        fl.container.destroy();
        this.flyingLetters.splice(i, 1);
      }
    }

    // Conveyor timer countdown during active input phases
    if (this.phase === 'eject_letters' || this.phase === 'place_apostrophe') {
      this.timeRemaining = Math.max(0, this.timeRemaining - dtSec);
      const ratio = this.timeLimit > 0 ? this.timeRemaining / this.timeLimit : 0;
      this.timerBarFill.width = Math.max(2, (this.timerBarWidth - 4) * ratio);
      if (ratio > 0.45) {
        this.timerBarFill.setFillStyle(0x4ca66b);
      } else if (ratio > 0.22) {
        this.timerBarFill.setFillStyle(0xe5a23e);
      } else {
        this.timerBarFill.setFillStyle(0xd9483b);
      }

      if (this.timeRemaining <= 0) {
        this.handleTimeOut();
      }
    }

    this.syncWindowState();
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const ed = this.getCurrentEdition();
    window.game.state = {
      screen: this.phase === 'gameover' ? 'gameover' : 'playing',
      phase: this.phase,
      score: this.score,
      lives: this.lives,
      streak: this.streak,
      bestStreak: this.bestStreak,
      papersPrinted: this.papersPrinted,
      editionIndex: this.editionIndex,
      editionName: ed.name,
      currentWordPair: this.currentDef
        ? `${this.currentDef.word1} + ${this.currentDef.word2}`
        : '',
      targetContraction: this.currentDef ? this.currentDef.contraction : '',
      selectedGapIndex: this.selectedGapIndex,
      correctGapIndex: this.currentDef ? this.currentDef.correctGapIndex : 0,
      timeRemaining: Math.round(this.timeRemaining * 10) / 10,
      isJammed: this.phase === 'jammed',
      player: { x: Math.round(this.pressX), y: Math.round(this.pressY) },
    };
  }

  update(time: number, delta: number): void {
    const dtSec = Math.min(0.1, delta / 1000);
    this.pollGamepad(time);
    this.stepSimulation(dtSec);
  }
}
