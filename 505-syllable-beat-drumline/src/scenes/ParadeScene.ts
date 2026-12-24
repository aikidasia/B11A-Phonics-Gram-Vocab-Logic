import Phaser from 'phaser';
import { saveState } from '@pillowfort/web-kit/platform';
import { playCharAnim } from '../animHelper';
import { paradeAudio } from '../audio';
import { buildParadeSet } from '../data/words';
import type { SaveData, WordItem } from '../types';

interface ConfettiPiece {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  rotSpeed: number;
  swayPhase: number;
  brushed: boolean;
}

interface ChunkInfo {
  text: string;
  startIdx: number;
  endIdx: number;
  centerX: number;
  leftX: number;
  rightX: number;
}

const CHUNK_COLORS = [0xe83b4a, 0x2088b8, 0xf29f24, 0x8b42c9];
const CONFETTI_COLORS = [0xff4d6d, 0xffd166, 0x06d6a0, 0x4cc9f0, 0xf72585, 0xff9f1c];

export class ParadeScene extends Phaser.Scene {
  // Background & stage layers
  private bgTile?: Phaser.GameObjects.TileSprite;
  private crowdTile?: Phaser.GameObjects.TileSprite;
  private feverBeams?: Phaser.GameObjects.Graphics;
  private stageGraphics?: Phaser.GameObjects.Graphics;

  // Drumline characters
  private drumMajor?: Phaser.GameObjects.Sprite;
  private snareDrummer?: Phaser.GameObjects.Sprite;
  private bassDrummer?: Phaser.GameObjects.Sprite;
  private drumMajorAnim = 'drum_major_idle';

  // HUD elements
  private hudGraphics?: Phaser.GameObjects.Graphics;
  private scoreText?: Phaser.GameObjects.Text;
  private streakBadgeBg?: Phaser.GameObjects.Graphics;
  private streakText?: Phaser.GameObjects.Text;
  private progressText?: Phaser.GameObjects.Text;
  private feverLabel?: Phaser.GameObjects.Text;
  private feverBarBg?: Phaser.GameObjects.Graphics;
  private feverBarFill?: Phaser.GameObjects.Graphics;
  private hearBtn?: Phaser.GameObjects.Container;
  private muteBtn?: Phaser.GameObjects.Container;
  private muteText?: Phaser.GameObjects.Text;

  // Prompt & feedback banner
  private statusBg?: Phaser.GameObjects.Graphics;
  private statusText?: Phaser.GameObjects.Text;
  private hintText?: Phaser.GameObjects.Text;

  // Word drum-bar & slicing elements
  private trackContainer?: Phaser.GameObjects.Container;
  private chunkGraphics?: Phaser.GameObjects.Graphics;
  private guideGraphics?: Phaser.GameObjects.Graphics;
  private letterTexts: Phaser.GameObjects.Text[] = [];
  private slotZones: Phaser.GameObjects.Zone[] = [];
  private cleaverSprites: Map<number, Phaser.GameObjects.Image> = new Map();
  private cursorGraphic?: Phaser.GameObjects.Graphics;
  private beatIndicators?: Phaser.GameObjects.Graphics;

  // Bottom action controls
  private marchBtn?: Phaser.GameObjects.Container;
  private clearBtn?: Phaser.GameObjects.Container;
  private controlHintText?: Phaser.GameObjects.Text;

  // Drag-slide state
  private draggingSlot: number | null = null;
  private dragSprite?: Phaser.GameObjects.Image;
  private dragHoverSlot: number | null = null;
  private selectedCursorSlot = 1;
  private pointerDownBrush = false;

  // Confetti gust state
  private confettiPieces: ConfettiPiece[] = [];
  private gustTimer = 0;
  private gustClearedBonusGiven = false;

  // Gameplay state
  private words: WordItem[] = [];
  private wordIndex = 0;
  private placedSplits: Set<number> = new Set();
  private phase: 'slicing' | 'marching' | 'feedback' = 'slicing';
  private score = 0;
  private streak = 0;
  private bestStreak = 0;
  private correctCount = 0;
  private fever = 0;
  private feverActive = false;
  private feverWordsLeft = 0;
  private saveData: SaveData = { bestScore: 0, bestStreak: 0, paradesCompleted: 0 };

  // Layout geometry cache
  private trackY = 440;
  private groundY = 340;
  private charScale = 1;
  private tileW = 72;
  private tileH = 84;
  private letterCenters: number[] = [];
  private slotXs: number[] = [];
  private trackLeftX = 200;
  private trackRightX = 1000;

  // Marching & timing state
  private scrollX = 0;
  private feverBeamTime = 0;
  private crowdBouncePhase = 0;
  private marchElapsed = 0;
  private marchChunks: ChunkInfo[] = [];
  private marchCorrect = false;
  private marchStumbleIdx = -1;
  private marchHitIndex = -1;
  private marchStartX = 0;
  private marchEndX = 0;
  private marchDuration = 1.6;
  private marchStumbled = false;
  private feedbackTimer = 0;
  private showCorrectGuide = false;
  private isPaused = false;

  // Gamepad edge-trigger memory
  private prevPadLeft = false;
  private prevPadRight = false;
  private prevPadA = false;
  private prevPadB = false;
  private prevPadX = false;

  constructor() {
    super('ParadeScene');
  }

  public init(data?: { saveData?: SaveData }): void {
    this.saveData = data?.saveData ?? {
      bestScore: 0,
      bestStreak: 0,
      paradesCompleted: 0,
    };
    this.words = buildParadeSet();
    this.wordIndex = 0;
    this.placedSplits = new Set();
    this.phase = 'slicing';
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.correctCount = 0;
    this.fever = 0;
    this.feverActive = false;
    this.feverWordsLeft = 0;
    this.draggingSlot = null;
    this.dragHoverSlot = null;
    this.selectedCursorSlot = 1;
    this.pointerDownBrush = false;
    this.confettiPieces = [];
    this.gustTimer = 4.2;
    this.gustClearedBonusGiven = false;
    this.scrollX = 0;
    this.feverBeamTime = 0;
    this.crowdBouncePhase = 0;
    this.marchElapsed = 0;
    this.marchHitIndex = -1;
    this.marchStumbled = false;
    this.feedbackTimer = 0;
    this.showCorrectGuide = false;
    this.isPaused = false;
    this.letterTexts = [];
    this.slotZones = [];
    this.cleaverSprites = new Map();
  }

  public create(): void {
    const { width, height } = this.scale;

    paradeAudio.unlockAndStartBgm();

    // 1. Background Layers
    this.bgTile = this.add.tileSprite(0, 0, width, height, 'parade_street').setOrigin(0, 0).setDepth(0);
    this.feverBeams = this.add.graphics().setDepth(2).setAlpha(0);
    this.crowdTile = this.add
      .tileSprite(0, height, width, height, 'crowd_layer')
      .setOrigin(0, 1)
      .setDepth(4)
      .setAlpha(0.28);

    // Parade avenue & track base
    this.stageGraphics = this.add.graphics().setDepth(6);

    // 2. Drumline Characters
    const dmKey = this.textures.exists('drum_major_idle__f000')
      ? 'drum_major_idle__f000'
      : 'drum_major_static';
    const sdKey = this.textures.exists('snare_drummer_idle__f000')
      ? 'snare_drummer_idle__f000'
      : 'snare_drummer_static';
    const bdKey = this.textures.exists('bass_drummer_idle__f000')
      ? 'bass_drummer_idle__f000'
      : 'bass_drummer_static';

    this.bassDrummer = this.add.sprite(0, 0, bdKey).setDepth(14);
    this.snareDrummer = this.add.sprite(0, 0, sdKey).setDepth(15);
    this.drumMajor = this.add.sprite(0, 0, dmKey).setDepth(16);

    // 3. Word Track Container
    this.trackContainer = this.add.container(0, 0).setDepth(20);
    this.chunkGraphics = this.add.graphics();
    this.guideGraphics = this.add.graphics();
    this.cursorGraphic = this.add.graphics();
    this.beatIndicators = this.add.graphics().setDepth(24);
    this.trackContainer.add([this.chunkGraphics, this.guideGraphics, this.cursorGraphic]);

    // Drag preview sprite (hidden until dragging a cleaver baton)
    this.dragSprite = this.add
      .image(0, 0, 'cleaver_baton')
      .setDepth(35)
      .setVisible(false)
      .setAlpha(0.92);

    // 4. Status / Pattern Hint Banner
    this.statusBg = this.add.graphics().setDepth(25);
    this.statusText = this.add
      .text(0, 0, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#ffd95e',
        stroke: '#2b1038',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(26);
    this.hintText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#fff8ec',
        stroke: '#2b1038',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(26);

    // 5. Top HUD
    this.hudGraphics = this.add.graphics().setDepth(40);
    this.scoreText = this.add
      .text(0, 0, 'SCORE: 0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color: '#fff9ea',
        stroke: '#2b1038',
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5)
      .setDepth(42);

    this.streakBadgeBg = this.add.graphics().setDepth(41);
    this.streakText = this.add
      .text(0, 0, 'x1', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#2b1038',
      })
      .setOrigin(0.5)
      .setDepth(42);

    this.progressText = this.add
      .text(0, 0, 'WORD 1 / 10', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#ffe484',
        stroke: '#2b1038',
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5)
      .setDepth(42);

    this.feverLabel = this.add
      .text(0, 0, 'FEVER METER', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '14px',
        color: '#ffd95e',
        stroke: '#2b1038',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(42);

    this.feverBarBg = this.add.graphics().setDepth(41);
    this.feverBarFill = this.add.graphics().setDepth(42);

    // Hear Word & Mute buttons
    this.hearBtn = this.createSmallHudBtn('HEAR', 0x2088b8, () => {
      paradeAudio.unlockAndStartBgm();
      paradeAudio.playUi();
      const item = this.currentWordItem();
      if (item) paradeAudio.speakWord(item.word, true);
    });
    this.hearBtn.setDepth(45);

    this.muteBtn = this.createSmallHudBtn(
      paradeAudio.isMuted() ? 'MUTE' : 'SFX',
      0x5b2a86,
      () => {
        paradeAudio.unlockAndStartBgm();
        const muted = paradeAudio.toggleMute();
        this.muteText?.setText(muted ? 'MUTE' : 'SFX');
        if (!muted) paradeAudio.playUi();
      },
      (txt) => {
        this.muteText = txt;
      }
    );
    this.muteBtn.setDepth(45);

    // 6. Bottom Controls: CLEAR + MARCH!
    this.clearBtn = this.createActionBtn('CLEAR', 124, 52, 0x4b2b6b, 0xc7a4f5, () => {
      if (this.phase !== 'slicing') return;
      if (this.placedSplits.size > 0) {
        this.placedSplits.clear();
        paradeAudio.playSlice(false);
        this.rebuildWordVisuals();
        this.syncGameHandle();
      }
    });
    this.clearBtn.setDepth(45);

    this.marchBtn = this.createActionBtn('MARCH!', 210, 58, 0xd92638, 0xffd95e, () => {
      this.triggerMarch();
    });
    this.marchBtn.setDepth(45);

    const isCoarse =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches;
    const hintStr = isCoarse
      ? 'Tap or slide between letters to slice syllables • Swipe confetti away!'
      : 'Click or drag between letters to slice • Space/Enter to MARCH • Swipe confetti!';
    this.controlHintText = this.add
      .text(0, 0, hintStr, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#f8e9d2',
        stroke: '#2b1038',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(42);

    // 7. Pointer events for dragging cleavers & brushing confetti
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      paradeAudio.unlockAndStartBgm();
      this.pointerDownBrush = true;
      this.brushConfettiAt(pointer.x, pointer.y);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.draggingSlot !== null) {
        this.updateCleaverDrag(pointer.x, pointer.y);
      } else if (this.pointerDownBrush || pointer.isDown) {
        this.brushConfettiAt(pointer.x, pointer.y);
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      this.pointerDownBrush = false;
      if (this.draggingSlot !== null) {
        this.finishCleaverDrag(pointer.x, pointer.y);
      }
    });

    // 8. Keyboard Controls
    this.input.keyboard?.on('keydown-LEFT', () => this.moveCursor(-1));
    this.input.keyboard?.on('keydown-A', () => this.moveCursor(-1));
    this.input.keyboard?.on('keydown-RIGHT', () => this.moveCursor(1));
    this.input.keyboard?.on('keydown-D', () => this.moveCursor(1));
    this.input.keyboard?.on('keydown-UP', () => this.toggleSlot(this.selectedCursorSlot));
    this.input.keyboard?.on('keydown-DOWN', () => this.toggleSlot(this.selectedCursorSlot));
    this.input.keyboard?.on('keydown-S', () => this.toggleSlot(this.selectedCursorSlot));
    this.input.keyboard?.on('keydown-X', () => this.toggleSlot(this.selectedCursorSlot));
    this.input.keyboard?.on('keydown-SPACE', () => this.triggerMarch());
    this.input.keyboard?.on('keydown-ENTER', () => this.triggerMarch());
    this.input.keyboard?.on('keydown-C', () => {
      if (this.phase === 'slicing') {
        this.placedSplits.clear();
        paradeAudio.playSlice(false);
        this.rebuildWordVisuals();
      }
    });
    this.input.keyboard?.on('keydown-H', () => {
      const item = this.currentWordItem();
      if (item) paradeAudio.speakWord(item.word, true);
    });
    this.input.keyboard?.on('keydown-M', () => {
      const muted = paradeAudio.toggleMute();
      this.muteText?.setText(muted ? 'MUTE' : 'SFX');
    });

    // Load first word & lay out everything
    this.layout(width, height);
    this.loadWord(0);

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.clearConfetti();
      paradeAudio.setFeverDuck(false);
    });

    this.syncGameHandle();
  }

  private currentWordItem(): WordItem | undefined {
    return this.words[this.wordIndex];
  }

  private getMultiplier(): number {
    if (this.streak >= 6) return 4;
    if (this.streak >= 4) return 3;
    if (this.streak >= 2) return 2;
    return 1;
  }

  private createSmallHudBtn(
    label: string,
    fillColor: number,
    onClick: () => void,
    onText?: (txt: Phaser.GameObjects.Text) => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const w = 66;
    const h = 44;
    const bg = this.add
      .graphics()
      .fillStyle(fillColor, 0.94)
      .fillRoundedRect(-w / 2, -h / 2, w, h, 12)
      .lineStyle(2.5, 0xffd95e, 1)
      .strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '15px',
        color: '#fff9ea',
        stroke: '#2b1038',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    if (onText) onText(txt);
    c.add([bg, txt]);
    c.setSize(w, h).setInteractive({ useHandCursor: true });
    c.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      onClick();
    });
    return c;
  }

  private createActionBtn(
    label: string,
    w: number,
    h: number,
    fillColor: number,
    borderColor: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const bg = this.add.graphics();
    const draw = (pressed: boolean) => {
      bg.clear();
      const yOff = pressed ? 3 : 0;
      bg.fillStyle(0x210d30, 0.8);
      bg.fillRoundedRect(-w / 2, -h / 2 + 5, w, h, 16);
      bg.fillStyle(fillColor, 1);
      bg.fillRoundedRect(-w / 2, -h / 2 + yOff, w, h, 16);
      bg.fillStyle(0xffffff, 0.18);
      bg.fillRoundedRect(-w / 2 + 6, -h / 2 + 4 + yOff, w - 12, h * 0.4, 10);
      bg.lineStyle(3.5, borderColor, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2 + yOff, w, h, 16);
    };
    draw(false);

    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: label === 'MARCH!' ? '28px' : '19px',
        color: '#fff9ea',
        stroke: '#2b1038',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    c.add([bg, txt]);
    c.setSize(w, h).setInteractive({ useHandCursor: true });
    c.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      draw(true);
      txt.y = 3;
      onClick();
    });
    c.on('pointerup', () => {
      draw(false);
      txt.y = 0;
    });
    c.on('pointerout', () => {
      draw(false);
      txt.y = 0;
    });
    return c;
  }

  private loadWord(index: number): void {
    this.wordIndex = index;
    this.placedSplits.clear();
    this.phase = 'slicing';
    this.showCorrectGuide = false;
    this.marchHitIndex = -1;
    this.marchStumbled = false;
    this.selectedCursorSlot = 1;
    this.clearConfetti();
    this.gustTimer = index >= 2 ? (this.feverActive ? 2.6 : 4.2) : 999;
    this.gustClearedBonusGiven = false;

    const item = this.currentWordItem();
    if (!item) {
      this.finishParade();
      return;
    }

    // Position drumline on the left staging pad in idle pose
    this.setDrumlineIdle();
    this.updateStatusBanner(
      `${item.pattern.toUpperCase()} PATTERN  •  ${item.syllables.length} BEATS`,
      this.feverActive
        ? 'FEVER PARADE 2x POINTS! Slice the beats and hit MARCH!'
        : 'Tap or drag between letters to split the syllables!'
    );

    this.rebuildWordObjects();
    this.updateHud();
    this.syncGameHandle();

    // Gentle spoken prompt for the word
    paradeAudio.speakWord(item.word, false);
  }

  private setDrumlineIdle(): void {
    const startX = Math.max(76, this.trackLeftX - 58);
    const gap = Math.max(54, 78 * this.charScale);

    if (this.drumMajor) {
      playCharAnim(this, this.drumMajor, 'drum_major_idle', { scale: this.charScale });
      this.drumMajor.setPosition(startX, this.groundY);
      this.drumMajorAnim = 'drum_major_idle';
    }
    if (this.snareDrummer) {
      playCharAnim(this, this.snareDrummer, 'snare_drummer_idle', { scale: this.charScale });
      this.snareDrummer.setPosition(startX - gap, this.groundY);
    }
    if (this.bassDrummer) {
      playCharAnim(this, this.bassDrummer, 'bass_drummer_idle', { scale: this.charScale });
      this.bassDrummer.setPosition(startX - gap * 2, this.groundY);
    }
  }

  private rebuildWordObjects(): void {
    // Destroy old letter texts, slot zones, and cleaver sprites
    for (const t of this.letterTexts) t.destroy();
    this.letterTexts = [];
    for (const z of this.slotZones) z.destroy();
    this.slotZones = [];
    for (const s of this.cleaverSprites.values()) s.destroy();
    this.cleaverSprites.clear();

    const item = this.currentWordItem();
    if (!item || !this.trackContainer) return;

    const { width, height } = this.scale;
    const compact = height < 460 || width < 640;
    const len = item.word.length;

    const maxBarW = Math.min(width - (compact ? 44 : 110), 860);
    const gapExtra = 10;
    this.tileW = Phaser.Math.Clamp(
      Math.floor((maxBarW - gapExtra * (len - 1)) / len),
      compact ? 38 : 48,
      compact ? 64 : 84
    );
    this.tileH = compact ? 60 : 86;

    const totalW = len * this.tileW + (len - 1) * 4;
    this.trackLeftX = Math.round((width - totalW) / 2);
    this.trackRightX = this.trackLeftX + totalW;

    this.letterCenters = [];
    this.slotXs = [];

    const fontSize = Math.round(this.tileW * 0.62);

    for (let i = 0; i < len; i++) {
      const cx = this.trackLeftX + i * (this.tileW + 4) + this.tileW / 2;
      this.letterCenters.push(cx);

      const letterTxt = this.add
        .text(cx, this.trackY, item.word[i].toUpperCase(), {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: `${fontSize}px`,
          color: '#fffdf7',
          stroke: '#2b1038',
          strokeThickness: compact ? 5 : 7,
        })
        .setOrigin(0.5);
      this.trackContainer.add(letterTxt);
      this.letterTexts.push(letterTxt);

      if (i > 0) {
        const slotX = Math.round((this.letterCenters[i - 1] + cx) / 2);
        this.slotXs.push(slotX);

        // Generous touch-friendly interactive zone (>= 44px)
        const hitW = Math.max(44, Math.round(this.tileW * 0.72));
        const hitH = this.tileH + 46;
        const slotIndex = i;
        const zone = this.add
          .zone(slotX, this.trackY, hitW, hitH)
          .setOrigin(0.5)
          .setInteractive({ useHandCursor: true })
          .setDepth(28);

        zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
          if (this.phase !== 'slicing') return;
          paradeAudio.unlockAndStartBgm();
          this.selectedCursorSlot = slotIndex;

          if (this.placedSplits.has(slotIndex)) {
            // Start potential drag-slide OR click-to-remove
            this.draggingSlot = slotIndex;
            this.dragHoverSlot = slotIndex;
            this.showDragPreview(pointer.x, pointer.y);
          } else {
            this.toggleSlot(slotIndex);
          }
        });

        this.slotZones.push(zone);
      }
    }

    // Re-position idle drumline relative to updated trackLeftX
    if (this.phase === 'slicing') {
      this.setDrumlineIdle();
    }

    this.rebuildWordVisuals();
  }

  private showDragPreview(x: number, y: number): void {
    if (!this.dragSprite) return;
    const batonScale = (this.tileH + 34) / 380;
    this.dragSprite
      .setScale(batonScale)
      .setPosition(x, y)
      .setVisible(true);
    const existing = this.draggingSlot !== null ? this.cleaverSprites.get(this.draggingSlot) : undefined;
    existing?.setAlpha(0.3);
  }

  private updateCleaverDrag(x: number, y: number): void {
    if (!this.dragSprite) return;
    this.dragSprite.setPosition(x, y);

    // Find nearest slot if within vertical band
    if (Math.abs(y - this.trackY) > this.tileH * 1.15) {
      this.dragHoverSlot = null;
    } else {
      let bestSlot = 1;
      let bestDist = Infinity;
      for (let i = 0; i < this.slotXs.length; i++) {
        const d = Math.abs(x - this.slotXs[i]);
        if (d < bestDist) {
          bestDist = d;
          bestSlot = i + 1;
        }
      }
      this.dragHoverSlot = bestSlot;
      this.selectedCursorSlot = bestSlot;
    }
    this.drawCursorAndGuides();
  }

  private finishCleaverDrag(_x: number, y: number): void {
    const fromSlot = this.draggingSlot;
    const toSlot = this.dragHoverSlot;
    this.draggingSlot = null;
    this.dragHoverSlot = null;
    this.dragSprite?.setVisible(false);

    if (fromSlot === null) return;

    // Dragged far off vertically -> remove
    if (toSlot === null || Math.abs(y - this.trackY) > this.tileH * 1.15) {
      this.placedSplits.delete(fromSlot);
      paradeAudio.playSlice(false);
    } else if (toSlot === fromSlot) {
      // Quick click on an existing cleaver toggles it off
      this.placedSplits.delete(fromSlot);
      paradeAudio.playSlice(false);
    } else {
      // Slid to a new boundary slot!
      this.placedSplits.delete(fromSlot);
      this.placedSplits.add(toSlot);
      paradeAudio.playSlice(true);
      this.spawnSliceSparks(this.slotXs[toSlot - 1], this.trackY);
    }

    this.rebuildWordVisuals();
    this.syncGameHandle();
  }

  private moveCursor(dir: number): void {
    if (this.phase !== 'slicing') return;
    const item = this.currentWordItem();
    if (!item) return;
    const maxSlot = item.word.length - 1;
    this.selectedCursorSlot = Phaser.Math.Clamp(this.selectedCursorSlot + dir, 1, maxSlot);
    paradeAudio.playUi();
    this.drawCursorAndGuides();
  }

  private toggleSlot(slotIndex: number): void {
    if (this.phase !== 'slicing') return;
    const item = this.currentWordItem();
    if (!item || slotIndex < 1 || slotIndex >= item.word.length) return;

    if (this.placedSplits.has(slotIndex)) {
      this.placedSplits.delete(slotIndex);
      paradeAudio.playSlice(false);
    } else {
      this.placedSplits.add(slotIndex);
      paradeAudio.playSlice(true);
      const sx = this.slotXs[slotIndex - 1];
      if (sx !== undefined) this.spawnSliceSparks(sx, this.trackY);
    }

    this.rebuildWordVisuals();
    this.syncGameHandle();
  }

  private spawnSliceSparks(x: number, y: number): void {
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
      const dot = this.add
        .image(x, y, 'sparkle_dot')
        .setDepth(32)
        .setTint(i % 2 === 0 ? 0xffd95e : 0xff5a5f)
        .setScale(0.45);
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(ang) * (24 + Math.random() * 20),
        y: y + Math.sin(ang) * (24 + Math.random() * 20),
        alpha: 0,
        scale: 0.1,
        duration: 280,
        ease: 'Cubic.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private computeChunks(splitsArr: number[]): ChunkInfo[] {
    const item = this.currentWordItem();
    if (!item) return [];
    const sorted = [...splitsArr].sort((a, b) => a - b);
    const bounds = [0, ...sorted, item.word.length];
    const chunks: ChunkInfo[] = [];

    for (let c = 0; c < bounds.length - 1; c++) {
      const startIdx = bounds[c];
      const endIdx = bounds[c + 1];
      const leftX = this.letterCenters[startIdx] - this.tileW / 2;
      const rightX = this.letterCenters[endIdx - 1] + this.tileW / 2;
      chunks.push({
        text: item.word.slice(startIdx, endIdx),
        startIdx,
        endIdx,
        leftX,
        rightX,
        centerX: (leftX + rightX) / 2,
      });
    }
    return chunks;
  }

  private rebuildWordVisuals(): void {
    const item = this.currentWordItem();
    if (!item || !this.chunkGraphics || !this.trackContainer) return;

    // Clear old cleaver sprites
    for (const s of this.cleaverSprites.values()) s.destroy();
    this.cleaverSprites.clear();

    const sortedSplits = Array.from(this.placedSplits).sort((a, b) => a - b);
    const chunks = this.computeChunks(sortedSplits);

    this.chunkGraphics.clear();

    // Draw outer brass rhythm-track rail behind chunks
    const padX = 14;
    const padY = 12;
    this.chunkGraphics.fillStyle(0x281340, 0.82);
    this.chunkGraphics.fillRoundedRect(
      this.trackLeftX - padX,
      this.trackY - this.tileH / 2 - padY,
      this.trackRightX - this.trackLeftX + padX * 2,
      this.tileH + padY * 2,
      20
    );
    this.chunkGraphics.lineStyle(4, this.feverActive ? 0xffe66d : 0xd9a13b, 1);
    this.chunkGraphics.strokeRoundedRect(
      this.trackLeftX - padX,
      this.trackY - this.tileH / 2 - padY,
      this.trackRightX - this.trackLeftX + padX * 2,
      this.tileH + padY * 2,
      20
    );

    // Draw each sliced drum-bar chunk as a vibrant glowing capsule
    for (let c = 0; c < chunks.length; c++) {
      const ch = chunks[c];
      const inset = 3;
      const bx = ch.leftX + inset;
      const bw = Math.max(20, ch.rightX - ch.leftX - inset * 2);
      const by = this.trackY - this.tileH / 2;
      const color = CHUNK_COLORS[c % CHUNK_COLORS.length];

      const isLit = this.phase === 'marching' && c === this.marchHitIndex;

      // Glow backing when active beat
      if (isLit) {
        this.chunkGraphics.fillStyle(0xffe66d, 0.45);
        this.chunkGraphics.fillRoundedRect(bx - 6, by - 6, bw + 12, this.tileH + 12, 18);
      }

      // Main drum tile capsule
      this.chunkGraphics.fillStyle(isLit ? 0xffc83d : color, 1);
      this.chunkGraphics.fillRoundedRect(bx, by, bw, this.tileH, 14);

      // Top glossy highlight
      this.chunkGraphics.fillStyle(0xffffff, 0.22);
      this.chunkGraphics.fillRoundedRect(bx + 5, by + 4, bw - 10, this.tileH * 0.36, 10);

      // Brass rim
      this.chunkGraphics.lineStyle(3, isLit ? 0xffffff : 0xffd95e, 1);
      this.chunkGraphics.strokeRoundedRect(bx, by, bw, this.tileH, 14);
    }

    // Draw subtle number-line boundary notches between every letter
    for (let i = 0; i < this.slotXs.length; i++) {
      const sx = this.slotXs[i];
      const slotNum = i + 1;
      const hasCleaver = this.placedSplits.has(slotNum);

      // Top & bottom brass tick triangles
      this.chunkGraphics.fillStyle(hasCleaver ? 0xffd95e : 0xf4d58d, hasCleaver ? 1 : 0.7);
      this.chunkGraphics.fillCircle(sx, this.trackY - this.tileH / 2 - 5, hasCleaver ? 5 : 3.5);
      this.chunkGraphics.fillCircle(sx, this.trackY + this.tileH / 2 + 5, hasCleaver ? 5 : 3.5);

      if (hasCleaver) {
        const batonScale = (this.tileH + 34) / 380;
        const baton = this.add
          .image(sx, this.trackY - 2, 'cleaver_baton')
          .setScale(batonScale)
          .setDepth(26);
        this.trackContainer.add(baton);
        this.cleaverSprites.set(slotNum, baton);
      }
    }

    this.drawCursorAndGuides();
  }

  private drawCursorAndGuides(): void {
    if (!this.cursorGraphic || !this.guideGraphics) return;
    this.cursorGraphic.clear();
    this.guideGraphics.clear();

    const item = this.currentWordItem();
    if (!item) return;

    // Draw hover/keyboard selector slot indicator while slicing
    if (this.phase === 'slicing') {
      const activeSlot = this.dragHoverSlot ?? this.selectedCursorSlot;
      const sx = this.slotXs[activeSlot - 1];
      if (sx !== undefined) {
        this.cursorGraphic.lineStyle(3, 0xfff3b0, 0.9);
        this.cursorGraphic.lineBetween(
          sx,
          this.trackY - this.tileH / 2 - 14,
          sx,
          this.trackY + this.tileH / 2 + 14
        );
        this.cursorGraphic.fillStyle(0xffd95e, 1);
        this.cursorGraphic.fillTriangle(
          sx - 7,
          this.trackY - this.tileH / 2 - 22,
          sx + 7,
          this.trackY - this.tileH / 2 - 22,
          sx,
          this.trackY - this.tileH / 2 - 12
        );
      }
    }

    // If the player missed/stumbled, highlight the exact correct syllable split boundaries!
    if (this.showCorrectGuide) {
      for (const targetSlot of item.splits) {
        const sx = this.slotXs[targetSlot - 1];
        if (sx === undefined) continue;
        this.guideGraphics.lineStyle(5, 0x06d6a0, 1);
        this.guideGraphics.lineBetween(
          sx,
          this.trackY - this.tileH / 2 - 18,
          sx,
          this.trackY + this.tileH / 2 + 18
        );
        this.guideGraphics.fillStyle(0x06d6a0, 1);
        this.guideGraphics.fillCircle(sx, this.trackY - this.tileH / 2 - 18, 7);
        this.guideGraphics.fillCircle(sx, this.trackY + this.tileH / 2 + 18, 7);
      }
    }
  }

  public triggerMarch(): void {
    if (this.phase !== 'slicing') return;
    const item = this.currentWordItem();
    if (!item) return;

    paradeAudio.unlockAndStartBgm();
    paradeAudio.playUi();

    const placed = Array.from(this.placedSplits).sort((a, b) => a - b);
    const target = item.splits;

    this.marchCorrect =
      placed.length === target.length && placed.every((v, idx) => v === target[idx]);

    this.marchChunks = this.computeChunks(placed);
    this.marchHitIndex = -1;
    this.marchStumbled = false;
    this.marchElapsed = 0;

    // Find stumble boundary if wrong
    this.marchStumbleIdx = -1;
    if (!this.marchCorrect) {
      // Stumble at first mismatched boundary or halfway across the word
      let firstMismatchSlot: number | null = null;
      for (let s = 1; s < item.word.length; s++) {
        const hasP = this.placedSplits.has(s);
        const hasT = target.includes(s);
        if (hasP !== hasT) {
          firstMismatchSlot = s;
          break;
        }
      }
      this.marchStumbleIdx = firstMismatchSlot ?? Math.ceil(item.word.length / 2);
    }

    this.phase = 'marching';
    this.marchStartX = this.drumMajor?.x ?? this.trackLeftX - 58;
    this.marchEndX = this.marchCorrect
      ? this.trackRightX + 66
      : (this.slotXs[(this.marchStumbleIdx || 1) - 1] ?? (this.trackLeftX + this.trackRightX) / 2);

    const beatDuration = 0.44;
    this.marchDuration = this.marchCorrect
      ? Math.max(1.1, this.marchChunks.length * beatDuration + 0.35)
      : Math.max(0.65, ((this.marchEndX - this.marchStartX) / Math.max(1, this.trackRightX - this.trackLeftX)) * 1.15);

    const speed = Math.abs(this.marchEndX - this.marchStartX) / Math.max(0.3, this.marchDuration);

    if (this.drumMajor) {
      playCharAnim(this, this.drumMajor, 'drum_major_march', {
        speedPxPerSec: speed,
        scale: this.charScale,
      });
      this.drumMajorAnim = 'drum_major_march';
    }
    if (this.snareDrummer) {
      playCharAnim(this, this.snareDrummer, 'snare_drummer_march', {
        speedPxPerSec: speed,
        scale: this.charScale,
      });
    }
    if (this.bassDrummer) {
      playCharAnim(this, this.bassDrummer, 'bass_drummer_march', {
        speedPxPerSec: speed,
        scale: this.charScale,
      });
    }

    this.syncGameHandle();
  }

  private onChunkBeatHit(chunkIdx: number): void {
    const item = this.currentWordItem();
    const ch = this.marchChunks[chunkIdx];
    if (!item || !ch) return;

    this.marchHitIndex = chunkIdx;
    this.rebuildWordVisuals();

    const stressed = (item.stress[chunkIdx] ?? (chunkIdx === 0 ? 1 : 0)) === 1;
    const isFinal = chunkIdx === this.marchChunks.length - 1;
    paradeAudio.playBeat(stressed, isFinal);

    // Pop letters in this chunk
    for (let i = ch.startIdx; i < ch.endIdx; i++) {
      const txt = this.letterTexts[i];
      if (!txt) continue;
      this.tweens.add({
        targets: txt,
        y: this.trackY - (stressed ? 16 : 10),
        scaleX: stressed ? 1.2 : 1.12,
        scaleY: stressed ? 1.2 : 1.12,
        duration: 130,
        yoyo: true,
        ease: 'Back.easeOut',
      });
    }

    // Pulsing beat ring indicator above the chunk
    this.spawnBeatRing(ch.centerX, this.trackY, stressed);
  }

  private spawnBeatRing(x: number, y: number, stressed: boolean): void {
    const ring = this.add.graphics().setDepth(24);
    const state = { r: 16, alpha: 0.95 };
    const color = stressed ? 0xffd95e : 0x4cc9f0;

    this.tweens.add({
      targets: state,
      r: stressed ? 76 : 56,
      alpha: 0,
      duration: 360,
      ease: 'Cubic.easeOut',
      onUpdate: () => {
        ring.clear();
        ring.lineStyle(stressed ? 6 : 4, color, state.alpha);
        ring.strokeCircle(x, y, state.r);
      },
      onComplete: () => ring.destroy(),
    });
  }

  private resolveMarchSuccess(): void {
    const item = this.currentWordItem();
    if (!item) return;

    this.phase = 'feedback';
    this.correctCount += 1;
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);

    const mult = this.getMultiplier();
    const feverBonus = this.feverActive ? 2 : 1;
    const gained = 100 * item.syllables.length * mult * feverBonus;
    this.score += gained;

    // Fever meter progression
    let triggeredFeverNow = false;
    if (this.feverActive) {
      this.feverWordsLeft -= 1;
      if (this.feverWordsLeft <= 0) {
        this.feverActive = false;
        this.fever = 0;
        paradeAudio.setFeverDuck(false);
      }
    } else {
      const feverGain = item.syllables.length >= 3 ? 35 : 25;
      this.fever = Math.min(100, this.fever + feverGain);
      if (this.fever >= 100) {
        this.feverActive = true;
        this.feverWordsLeft = 3;
        triggeredFeverNow = true;
        paradeAudio.playFever();
        paradeAudio.setFeverDuck(true);
      }
    }

    if (!triggeredFeverNow) {
      paradeAudio.playFanfare();
    }

    // Drum major celebrates!
    if (this.drumMajor) {
      playCharAnim(this, this.drumMajor, 'drum_major_celebrate', {
        forceRestart: true,
        scale: this.charScale,
      });
      this.drumMajorAnim = 'drum_major_celebrate';
    }
    if (this.snareDrummer) {
      playCharAnim(this, this.snareDrummer, 'snare_drummer_idle', { scale: this.charScale });
    }
    if (this.bassDrummer) {
      playCharAnim(this, this.bassDrummer, 'bass_drummer_idle', { scale: this.charScale });
    }

    // Celebratory floating score pop
    this.spawnFloatingBanner(
      this.scale.width / 2,
      this.trackY - this.tileH / 2 - 44,
      triggeredFeverNow ? `FEVER PARADE! +${gained}` : `PERFECT BEAT! +${gained}`,
      triggeredFeverNow ? '#ffe66d' : '#7ef9a0'
    );

    // Burst celebratory confetti
    this.spawnCelebrationBurst(this.scale.width / 2, this.groundY - 40);

    this.updateStatusBanner(
      `${item.syllables.join(' • ').toUpperCase()}  —  GREAT MARCH!`,
      triggeredFeverNow ? 'CROWD GOES WILD! 2x FEVER POINTS ACTIVE!' : item.hint
    );

    this.updateHud();
    this.feedbackTimer = 1.45;
    this.syncGameHandle();
  }

  private resolveMarchStumble(): void {
    const item = this.currentWordItem();
    if (!item) return;

    this.phase = 'feedback';
    this.marchStumbled = true;
    this.streak = 0;
    if (!this.feverActive) {
      this.fever = Math.max(0, this.fever - 15);
    }
    this.showCorrectGuide = true;

    paradeAudio.playStumble();
    this.cameras.main.shake(180, 0.006);

    if (this.drumMajor) {
      playCharAnim(this, this.drumMajor, 'drum_major_stumble', {
        forceRestart: true,
        scale: this.charScale,
      });
      this.drumMajorAnim = 'drum_major_stumble';
    }
    if (this.snareDrummer) {
      playCharAnim(this, this.snareDrummer, 'snare_drummer_idle', { scale: this.charScale });
    }
    if (this.bassDrummer) {
      playCharAnim(this, this.bassDrummer, 'bass_drummer_idle', { scale: this.charScale });
    }

    this.drawCursorAndGuides();
    this.spawnFloatingBanner(
      this.scale.width / 2,
      this.trackY - this.tileH / 2 - 44,
      `SPLIT: ${item.syllables.join(' - ').toUpperCase()}`,
      '#ff9f68'
    );

    this.updateStatusBanner(
      `TRY THIS BEAT: ${item.syllables.join(' • ').toUpperCase()}`,
      item.hint
    );

    this.updateHud();
    this.feedbackTimer = 2.2;
    this.syncGameHandle();
  }

  private spawnFloatingBanner(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '30px',
        color,
        stroke: '#2b1038',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(50);

    this.tweens.add({
      targets: t,
      y: y - 46,
      alpha: 0,
      duration: 1150,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  private spawnCelebrationBurst(x: number, y: number): void {
    for (let i = 0; i < 18; i++) {
      const p = this.add
        .image(x + (Math.random() - 0.5) * 260, y, 'confetti_piece')
        .setDepth(48)
        .setTint(CONFETTI_COLORS[i % CONFETTI_COLORS.length])
        .setScale(0.75 + Math.random() * 0.55);
      const vx = (Math.random() - 0.5) * 220;
      const vy = -120 - Math.random() * 140;
      this.tweens.add({
        targets: p,
        x: p.x + vx,
        y: p.y + vy + 180,
        angle: (Math.random() - 0.5) * 420,
        alpha: 0,
        duration: 900 + Math.random() * 300,
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private spawnConfettiGust(): void {
    if (this.phase !== 'slicing') return;
    if (this.confettiPieces.length > 10) return;

    this.gustClearedBonusGiven = false;
    const count = this.feverActive ? 14 : 10;
    const spanW = Math.max(160, this.trackRightX - this.trackLeftX);

    for (let i = 0; i < count; i++) {
      const sx = this.trackLeftX - 40 - Math.random() * 120;
      const sy = this.trackY + (Math.random() - 0.5) * (this.tileH + 24);
      const img = this.add
        .image(sx, sy, 'confetti_piece')
        .setDepth(34)
        .setTint(CONFETTI_COLORS[i % CONFETTI_COLORS.length])
        .setScale(1.15 + Math.random() * 0.65)
        .setAngle(Math.random() * 360);

      this.confettiPieces.push({
        sprite: img,
        vx: 75 + Math.random() * 65 + (spanW / 800) * 35,
        vy: (Math.random() - 0.5) * 22,
        rotSpeed: (Math.random() - 0.5) * 220,
        swayPhase: Math.random() * Math.PI * 2,
        brushed: false,
      });
    }
  }

  private brushConfettiAt(x: number, y: number): void {
    let brushedNow = 0;
    let remainingUnbrushed = 0;

    for (const c of this.confettiPieces) {
      if (c.brushed) continue;
      const dist = Phaser.Math.Distance.Between(x, y, c.sprite.x, c.sprite.y);
      if (dist < 56) {
        c.brushed = true;
        c.vx = (c.sprite.x >= x ? 1 : -1) * (240 + Math.random() * 140);
        c.vy = -180 - Math.random() * 120;
        c.rotSpeed *= 3;
        brushedNow += 1;
      } else {
        remainingUnbrushed += 1;
      }
    }

    if (brushedNow > 0) {
      paradeAudio.playBrush();
      if (remainingUnbrushed === 0 && !this.gustClearedBonusGiven) {
        this.gustClearedBonusGiven = true;
        this.score += 15;
        this.updateHud();
        this.spawnFloatingBanner(x, Math.max(120, y - 28), 'GUST CLEARED! +15', '#4cc9f0');
      }
    }
  }

  private clearConfetti(): void {
    for (const c of this.confettiPieces) {
      c.sprite.destroy();
    }
    this.confettiPieces = [];
  }

  private updateStatusBanner(title: string, subtitle: string): void {
    this.statusText?.setText(title);
    this.hintText?.setText(subtitle);
  }

  private updateHud(): void {
    const mult = this.getMultiplier();
    this.scoreText?.setText(`SCORE: ${this.score.toLocaleString()}`);
    this.streakText?.setText(`x${mult}`);
    this.progressText?.setText(`WORD ${Math.min(this.wordIndex + 1, this.words.length)} / ${this.words.length}`);
    this.feverLabel?.setText(
      this.feverActive ? `FEVER 2x! (${this.feverWordsLeft} LEFT)` : 'FEVER METER'
    );

    this.drawFeverBar();
    this.drawStreakBadge(mult);
  }

  private drawStreakBadge(mult: number): void {
    if (!this.streakBadgeBg || !this.streakText) return;
    this.streakBadgeBg.clear();
    const x = this.streakText.x;
    const y = this.streakText.y;
    const fill =
      mult >= 4 ? 0xff4d6d : mult === 3 ? 0xff9f1c : mult === 2 ? 0x06d6a0 : 0xffd95e;
    this.streakBadgeBg.fillStyle(fill, 1);
    this.streakBadgeBg.fillRoundedRect(x - 24, y - 16, 48, 32, 10);
    this.streakBadgeBg.lineStyle(2.5, 0x2b1038, 1);
    this.streakBadgeBg.strokeRoundedRect(x - 24, y - 16, 48, 32, 10);
  }

  private drawFeverBar(): void {
    if (!this.feverBarBg || !this.feverBarFill || !this.feverLabel) return;
    const cx = this.feverLabel.x;
    const by = this.feverLabel.y + 18;
    const barW = Math.min(240, Math.max(130, this.scale.width * 0.22));
    const barH = 16;

    this.feverBarBg.clear();
    this.feverBarBg.fillStyle(0x210d30, 0.92);
    this.feverBarBg.fillRoundedRect(cx - barW / 2, by - barH / 2, barW, barH, 8);
    this.feverBarBg.lineStyle(2.5, this.feverActive ? 0xffe66d : 0xd9a13b, 1);
    this.feverBarBg.strokeRoundedRect(cx - barW / 2, by - barH / 2, barW, barH, 8);

    const pct = this.feverActive ? 1 : Phaser.Math.Clamp(this.fever / 100, 0, 1);
    this.feverBarFill.clear();
    if (pct > 0.01) {
      const fillColor = this.feverActive ? 0xff4d6d : 0xffb703;
      this.feverBarFill.fillStyle(fillColor, 1);
      this.feverBarFill.fillRoundedRect(
        cx - barW / 2 + 3,
        by - barH / 2 + 3,
        Math.max(8, (barW - 6) * pct),
        barH - 6,
        6
      );
    }
  }

  private finishParade(): void {
    const newSave: SaveData = {
      bestScore: Math.max(this.saveData.bestScore, this.score),
      bestStreak: Math.max(this.saveData.bestStreak, this.bestStreak),
      paradesCompleted: this.saveData.paradesCompleted + 1,
    };
    void saveState('syllable_drumline_save_v1', newSave);

    this.scene.start('SummaryScene', {
      score: this.score,
      correctCount: this.correctCount,
      totalWords: this.words.length,
      bestStreak: this.bestStreak,
      saveData: newSave,
    });
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
    this.rebuildWordObjects();
  }

  private layout(w: number, h: number): void {
    const compact = h < 460 || w < 640;

    if (this.bgTile) {
      this.bgTile.setSize(w, h);
      const texScale = Math.max(h / 1024, 0.42);
      this.bgTile.setTileScale(texScale, texScale);
    }

    const hudH = compact ? 54 : 68;
    this.groundY = Math.round(h * (compact ? 0.49 : 0.49));
    this.trackY = Math.round(h * (compact ? 0.67 : 0.66));
    this.charScale = Phaser.Math.Clamp(h / 740, 0.56, 0.96);

    if (this.crowdTile) {
      const crowdScale = Math.max((h * 0.58) / 1024, 0.28);
      this.crowdTile.setPosition(0, this.groundY + (compact ? 14 : 24));
      this.crowdTile.setSize(w, h * 0.48);
      this.crowdTile.setTileScale(crowdScale, crowdScale);
    }

    // Stage parade avenue strip with subtle golden rhythm-track staff lines
    if (this.stageGraphics) {
      this.stageGraphics.clear();
      const roadTop = this.groundY - (compact ? 16 : 22);
      this.stageGraphics.fillStyle(0x3a2248, 0.88);
      this.stageGraphics.fillRect(0, roadTop, w, h - roadTop);
      this.stageGraphics.fillStyle(0xffd95e, 1);
      this.stageGraphics.fillRect(0, roadTop, w, 4);
      this.stageGraphics.fillStyle(0xd92638, 1);
      this.stageGraphics.fillRect(0, roadTop + 4, w, 3);

      // Subtle golden rhythm-track staff lines running through trackY
      this.stageGraphics.lineStyle(1.5, 0xffd95e, 0.16);
      for (const offset of [-32, -16, 0, 16, 32]) {
        const ly = this.trackY + offset;
        this.stageGraphics.lineBetween(0, ly, w, ly);
      }
    }

    // Top HUD bar
    if (this.hudGraphics) {
      this.hudGraphics.clear();
      this.hudGraphics.fillStyle(0x241138, 0.88);
      this.hudGraphics.fillRect(0, 0, w, hudH);
      this.hudGraphics.fillStyle(0xffd95e, 1);
      this.hudGraphics.fillRect(0, hudH - 3, w, 3);
    }

    // Safe left margin so top-left host Play menu never collides
    const leftPad = compact ? 58 : 24;
    if (this.scoreText) {
      this.scoreText.setFontSize(compact ? '17px' : '22px');
      this.scoreText.setPosition(leftPad, compact ? 18 : 22);
    }
    if (this.progressText) {
      this.progressText.setFontSize(compact ? '12px' : '14px');
      this.progressText.setPosition(leftPad, compact ? 38 : 46);
    }
    if (this.streakText) {
      this.streakText.setFontSize(compact ? '16px' : '20px');
      const sx = leftPad + (compact ? 138 : 185);
      this.streakText.setPosition(sx, hudH / 2);
    }

    if (this.feverLabel) {
      this.feverLabel.setFontSize(compact ? '12px' : '14px');
      this.feverLabel.setPosition(w * 0.52, compact ? 16 : 20);
    }

    if (this.muteBtn) {
      this.muteBtn.setPosition(w - 44, hudH / 2);
      this.muteBtn.setScale(compact ? 0.86 : 1);
    }
    if (this.hearBtn) {
      this.hearBtn.setPosition(w - (compact ? 108 : 120), hudH / 2);
      this.hearBtn.setScale(compact ? 0.86 : 1);
    }

    // Status / Pattern Banner below HUD
    const statusY = hudH + (compact ? 24 : 34);
    const statusW = Math.min(w - 32, compact ? 460 : 580);
    const statusH = compact ? 38 : 48;
    if (this.statusBg) {
      this.statusBg.clear();
      this.statusBg.fillStyle(0x281340, 0.78);
      this.statusBg.fillRoundedRect(w / 2 - statusW / 2, statusY - statusH / 2, statusW, statusH, 14);
      this.statusBg.lineStyle(2, 0xffd95e, 0.85);
      this.statusBg.strokeRoundedRect(w / 2 - statusW / 2, statusY - statusH / 2, statusW, statusH, 14);
    }
    if (this.statusText) {
      this.statusText.setFontSize(compact ? '15px' : '19px');
      this.statusText.setPosition(w / 2, statusY - (compact ? 7 : 9));
    }
    if (this.hintText) {
      this.hintText.setFontSize(compact ? '11px' : '13px');
      this.hintText.setPosition(w / 2, statusY + (compact ? 9 : 11));
    }

    // Bottom Action Bar
    const btnY = h - (compact ? 42 : 60);
    if (this.marchBtn) {
      this.marchBtn.setPosition(w / 2 + (compact ? 48 : 66), btnY);
      this.marchBtn.setScale(compact ? 0.84 : 1);
    }
    if (this.clearBtn) {
      this.clearBtn.setPosition(w / 2 - (compact ? 104 : 126), btnY);
      this.clearBtn.setScale(compact ? 0.84 : 1);
    }
    if (this.controlHintText) {
      this.controlHintText.setVisible(!compact);
      this.controlHintText.setPosition(w / 2, h - 16);
    }

    this.updateHud();
  }

  private pollGamepad(): void {
    const pads = typeof navigator !== 'undefined' ? navigator.getGamepads?.() : null;
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const left = (pad.axes[0] ?? 0) < -0.5 || Boolean(pad.buttons[14]?.pressed);
    const right = (pad.axes[0] ?? 0) > 0.5 || Boolean(pad.buttons[15]?.pressed);
    const btnA = Boolean(pad.buttons[0]?.pressed);
    const btnB = Boolean(pad.buttons[1]?.pressed);
    const btnX = Boolean(pad.buttons[2]?.pressed);

    if (left && !this.prevPadLeft) this.moveCursor(-1);
    if (right && !this.prevPadRight) this.moveCursor(1);
    if (btnX && !this.prevPadX) this.toggleSlot(this.selectedCursorSlot);
    if (btnA && !this.prevPadA) this.triggerMarch();
    if (btnB && !this.prevPadB && this.phase === 'slicing') {
      this.placedSplits.clear();
      paradeAudio.playSlice(false);
      this.rebuildWordVisuals();
    }

    this.prevPadLeft = left;
    this.prevPadRight = right;
    this.prevPadA = btnA;
    this.prevPadB = btnB;
    this.prevPadX = btnX;
  }

  public stepSimulation(dt: number): void {
    if (this.isPaused) return;

    // 1. Background & Fever crowd animation
    const bgSpeed = this.phase === 'marching' ? 92 : this.feverActive ? 45 : 14;
    this.scrollX += bgSpeed * dt;
    if (this.bgTile) this.bgTile.tilePositionX = this.scrollX;

    if (this.crowdTile) {
      this.crowdTile.tilePositionX = this.scrollX * 1.25;
      if (this.feverActive) {
        this.crowdBouncePhase += dt * 9.5;
        this.crowdTile.setAlpha(0.72);
        const baseCrowdY = this.groundY + (this.scale.height < 460 ? 14 : 24);
        this.crowdTile.y = baseCrowdY - Math.abs(Math.sin(this.crowdBouncePhase)) * 12;
      } else {
        this.crowdTile.setAlpha(0.28);
      }
    }

    // Fever spotlights
    if (this.feverBeams) {
      if (this.feverActive) {
        this.feverBeamTime += dt;
        this.feverBeams.setAlpha(0.22);
        this.feverBeams.clear();
        const w = this.scale.width;
        const h = this.scale.height;
        for (let i = 0; i < 3; i++) {
          const bx = w * (0.2 + i * 0.3);
          const sway = Math.sin(this.feverBeamTime * 2.2 + i * 1.7) * 140;
          this.feverBeams.fillStyle(i % 2 === 0 ? 0xffe66d : 0xff5a8a, 0.55);
          this.feverBeams.fillTriangle(bx, h * 0.5, bx - 90 + sway, 0, bx + 90 + sway, 0);
        }
      } else {
        this.feverBeams.setAlpha(0);
      }
    }

    // 2. Confetti gusts during slicing
    if (this.phase === 'slicing') {
      this.gustTimer -= dt;
      if (this.gustTimer <= 0) {
        this.spawnConfettiGust();
        this.gustTimer = this.feverActive ? 4.8 : 6.8;
      }
    }

    for (let i = this.confettiPieces.length - 1; i >= 0; i--) {
      const c = this.confettiPieces[i];
      c.swayPhase += dt * 5;
      c.sprite.x += c.vx * dt;
      c.sprite.y += (c.vy + Math.sin(c.swayPhase) * 26) * dt;
      c.sprite.angle += c.rotSpeed * dt;
      if (c.brushed) {
        c.sprite.alpha = Math.max(0, c.sprite.alpha - dt * 2.4);
      }
      if (
        c.sprite.x > this.scale.width + 60 ||
        c.sprite.x < -180 ||
        c.sprite.y < -80 ||
        c.sprite.y > this.scale.height + 60 ||
        c.sprite.alpha <= 0.02
      ) {
        c.sprite.destroy();
        this.confettiPieces.splice(i, 1);
      }
    }

    // 3. Marching playback phase
    if (this.phase === 'marching') {
      this.marchElapsed += dt;
      const t = Phaser.Math.Clamp(this.marchElapsed / Math.max(0.2, this.marchDuration), 0, 1);
      const dmX = Phaser.Math.Linear(this.marchStartX, this.marchEndX, t);
      const gap = Math.max(54, 78 * this.charScale);

      if (this.drumMajor) this.drumMajor.x = dmX;
      if (this.snareDrummer) this.snareDrummer.x = dmX - gap;
      if (this.bassDrummer) this.bassDrummer.x = dmX - gap * 2;

      // Trigger beat hit as Drum Major crosses each chunk center
      for (let c = 0; c < this.marchChunks.length; c++) {
        if (c > this.marchHitIndex && dmX >= this.marchChunks[c].centerX - 8) {
          // If incorrect and we've passed stumble point, don't celebrate later chunks
          if (!this.marchCorrect && dmX >= this.marchEndX - 10) break;
          this.onChunkBeatHit(c);
        }
      }

      if (t >= 1) {
        if (this.marchCorrect) {
          this.resolveMarchSuccess();
        } else {
          this.resolveMarchStumble();
        }
      }
    } else if (this.phase === 'feedback') {
      this.feedbackTimer -= dt;
      if (this.feedbackTimer <= 0) {
        if (this.wordIndex + 1 >= this.words.length) {
          this.finishParade();
        } else {
          this.loadWord(this.wordIndex + 1);
        }
      }
    }
  }

  public update(_time: number, delta: number): void {
    this.pollGamepad();
    const dt = Math.min(delta, 50) / 1000;
    this.stepSimulation(dt);
    this.syncGameHandle();
  }

  public setSplitsProgrammatic(splits: number[]): void {
    if (this.phase !== 'slicing') return;
    this.placedSplits = new Set(splits);
    this.rebuildWordVisuals();
    this.syncGameHandle();
  }

  private syncGameHandle(): void {
    if (!window.game) return;
    const item = this.currentWordItem();
    window.game.state = {
      screen: 'playing',
      score: this.score,
      lives: 3,
      streak: this.streak,
      bestStreak: this.bestStreak,
      multiplier: this.getMultiplier(),
      fever: this.fever,
      feverActive: this.feverActive,
      wordIndex: this.wordIndex,
      totalWords: this.words.length,
      correctCount: this.correctCount,
      currentWord: item?.word ?? '',
      targetSplits: item?.splits ?? [],
      placedSplits: Array.from(this.placedSplits).sort((a, b) => a - b),
      phase: this.phase,
      player: {
        x: Math.round(this.drumMajor?.x ?? 0),
        y: Math.round(this.drumMajor?.y ?? 0),
        anim: this.drumMajorAnim,
      },
    };
    window.game.placeSplits = (splits: number[]) => this.setSplitsProgrammatic(splits);
    window.game.triggerMarch = () => this.triggerMarch();
  }
}
