import Phaser from 'phaser';
import {
  AdjectiveItem,
  CATEGORY_META,
  CATEGORY_ORDER,
  CompletedCostumeRecord,
  CostumePuzzle,
  CostumeSpriteKey,
  ShowDefinition,
  ShowRunResult,
} from '../types';
import {
  SHOWS,
  buildCorrectPhrase,
  formatDeterminer,
  scrambleAdjectives,
} from '../data/costumes';
import { wardrobeAudio } from '../audio';
import { patchGameState } from '../gameState';

interface SlotRect {
  index: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface TagVisual {
  adjIndex: number; // Index in puzzle.adjectives (0..N-1, canonical order)
  item: AdjectiveItem;
  container: Phaser.GameObjects.Container;
  homeX: number;
  homeY: number;
  location: 'tray' | 'rail';
  railSlot: number; // -1 if in tray
}

interface StageLayout {
  w: number;
  h: number;
  compact: boolean;
  topH: number;
  stageX: number;
  stageY: number;
  stageW: number;
  stageH: number;
  rightX: number;
  rightW: number;
  upperTop: number;
  upperH: number;
  legendY: number;
  railY: number;
  railH: number;
  trayY: number;
  trayH: number;
}

const GARMENT_OFFSETS: Record<
  CostumeSpriteKey,
  { dyRatio: number; scaleMul: number; dxRatio?: number }
> = {
  costume_hat: { dyRatio: -0.39, scaleMul: 0.42 },
  costume_cloak: { dyRatio: -0.02, scaleMul: 0.56 },
  costume_gown: { dyRatio: 0.04, scaleMul: 0.62 },
  costume_boots: { dyRatio: 0.37, scaleMul: 0.36 },
  costume_mask: { dyRatio: -0.25, scaleMul: 0.24 },
  costume_satchel: { dyRatio: 0.09, scaleMul: 0.34, dxRatio: 0.09 },
  costume_vest: { dyRatio: -0.1, scaleMul: 0.39 },
};

export class WardrobeScene extends Phaser.Scene {
  private show!: ShowDefinition;
  private showIndex = 0;
  private costumeIndex = 0;
  private puzzle!: CostumePuzzle;

  // Per-show run state
  private totalScore = 0;
  private records: CompletedCostumeRecord[] = [];
  private totalHintsUsed = 0;

  // Per-costume state
  private trayOrder: number[] = []; // canonical indices currently in tray
  private railSlots: (number | null)[] = []; // length = puzzle.adjectives.length
  private selectedRailSlot: number | null = null;
  private attemptsThisCostume = 0;
  private hintsThisCostume = 0;
  private costumeSolved = false;
  private revealCategories = false;
  private wrongSlots = new Set<number>();
  private feedbackMessage = '';
  private feedbackTone: 'neutral' | 'hint' | 'warn' | 'success' = 'neutral';
  private showRulesModal = false;

  // Display objects
  private rootContainer?: Phaser.GameObjects.Container;
  private railContainer?: Phaser.GameObjects.Container;
  private modalContainer?: Phaser.GameObjects.Container;
  private leftCurtain?: Phaser.GameObjects.Graphics;
  private rightCurtain?: Phaser.GameObjects.Graphics;
  private garmentSprite?: Phaser.GameObjects.Image;
  private mannequinSprite?: Phaser.GameObjects.Image;
  private spotlightGfx?: Phaser.GameObjects.Graphics;
  private mirrorSprite?: Phaser.GameObjects.Image;
  private slotRects: SlotRect[] = [];
  private tagVisuals: TagVisual[] = [];
  private currentLayout!: StageLayout;

  // Dragging state
  private draggingTag: TagVisual | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private isDraggingMoved = false;

  private onResizeBound?: () => void;

  constructor() {
    super({ key: 'WardrobeScene' });
  }

  public init(data?: { showIndex?: number }): void {
    this.showIndex = Phaser.Math.Clamp(data?.showIndex ?? 0, 0, SHOWS.length - 1);
    this.show = SHOWS[this.showIndex];
    this.costumeIndex = 0;
    this.totalScore = 0;
    this.records = [];
    this.totalHintsUsed = 0;
    this.showRulesModal = false;
  }

  public create(): void {
    this.loadCostume(0);

    this.onResizeBound = () => {
      if (!this.scene.isActive('WardrobeScene')) return;
      this.rebuildUI();
    };
    this.scale.on('resize', this.onResizeBound);

    // Global pointer move / up for smooth drag-and-drop
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.draggingTag || this.costumeSolved) return;
      const dist = Phaser.Math.Distance.Between(
        this.dragStartX,
        this.dragStartY,
        pointer.x,
        pointer.y,
      );
      if (dist > 7) {
        this.isDraggingMoved = true;
      }
      if (this.isDraggingMoved) {
        this.draggingTag.container.setPosition(pointer.x, pointer.y);
        this.draggingTag.container.setDepth(500);
        this.draggingTag.container.setScale(1.06);
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.draggingTag) return;
      const tag = this.draggingTag;
      this.draggingTag = null;

      if (this.isDraggingMoved) {
        this.isDraggingMoved = false;
        this.handleTagDrop(tag, pointer.x, pointer.y);
      } else {
        this.handleTagClick(tag);
      }
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown-ENTER', () => {
      if (this.showRulesModal) {
        this.showRulesModal = false;
        this.rebuildUI();
        return;
      }
      if (this.costumeSolved) {
        this.advanceCostume();
      } else if (this.isRailFull()) {
        this.checkOrder();
      }
    });
    this.input.keyboard?.on('keydown-BACKSPACE', () => {
      if (this.costumeSolved || this.showRulesModal) return;
      for (let i = this.railSlots.length - 1; i >= 0; i--) {
        if (this.railSlots[i] !== null) {
          this.returnSlotToTray(i);
          break;
        }
      }
    });
    this.input.keyboard?.on('keydown-H', () => {
      if (!this.costumeSolved && !this.showRulesModal) {
        this.triggerHintMirror();
      }
    });

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      this.input.removeAllListeners();
      this.input.keyboard?.removeAllListeners();
    });
  }

  private loadCostume(index: number): void {
    this.costumeIndex = index;
    this.puzzle = this.show.costumes[index];
    this.trayOrder = scrambleAdjectives(this.puzzle);
    this.railSlots = Array(this.puzzle.adjectives.length).fill(null);
    this.selectedRailSlot = null;
    this.attemptsThisCostume = 0;
    this.hintsThisCostume = 0;
    this.costumeSolved = false;
    this.revealCategories = false;
    this.wrongSlots.clear();
    this.feedbackMessage =
      'Drag or tap adjective tags onto the hanger rail in Royal Order, then press Dress Mannequin!';
    this.feedbackTone = 'neutral';

    this.syncExternalState();
    this.rebuildUI();
  }

  private syncExternalState(): void {
    const placedWords = this.railSlots.map((idx) =>
      idx === null ? null : this.puzzle.adjectives[idx].word,
    );
    const targetOrder = this.puzzle.adjectives.map((a) => a.word);
    patchGameState({
      screen: 'playing',
      score: this.totalScore,
      lives: 3,
      showIndex: this.showIndex,
      costumeIndex: this.costumeIndex,
      totalCostumes: this.show.costumes.length,
      costumeSolved: this.costumeSolved,
      hintsUsed: this.totalHintsUsed,
      firstTryCount: this.records.filter((r) => r.firstTry).length,
      player: {
        placedWords,
        targetOrder,
        noun: this.puzzle.noun,
      },
    });
  }

  private computeLayout(w: number, h: number): StageLayout {
    const compact = h < 500 || w < 760;
    const topH = compact ? 38 : 48;
    const padX = compact ? 10 : 18;
    const usableH = h - topH - 12;

    const trayH = compact ? Math.max(66, usableH * 0.21) : Math.max(88, Math.min(106, usableH * 0.17));
    const railH = compact ? Math.max(76, usableH * 0.24) : Math.max(106, Math.min(126, usableH * 0.21));
    const legendH = compact ? 24 : 32;
    const upperH = Math.max(120, usableH - trayH - railH - legendH - (compact ? 14 : 24));

    const upperTop = topH + (compact ? 4 : 8);
    const legendY = upperTop + upperH + (compact ? 14 : 18);
    const railY = legendY + legendH / 2 + railH / 2 + (compact ? 4 : 8);
    const trayY = railY + railH / 2 + trayH / 2 + (compact ? 4 : 8);

    const stageW = Math.min(compact ? w * 0.34 : w * 0.35, 420);
    const stageX = padX;
    const rightX = stageX + stageW + (compact ? 10 : 16);
    const rightW = w - rightX - padX;

    return {
      w,
      h,
      compact,
      topH,
      stageX,
      stageY: upperTop,
      stageW,
      stageH: upperH,
      rightX,
      rightW,
      upperTop,
      upperH,
      legendY,
      railY,
      railH,
      trayY,
      trayH,
    };
  }

  private rebuildUI(): void {
    this.rootContainer?.destroy(true);
    this.modalContainer?.destroy(true);
    this.tagVisuals = [];
    this.slotRects = [];

    const layout = this.computeLayout(this.scale.width, this.scale.height);
    this.currentLayout = layout;
    const { w, h, compact } = layout;

    const root = this.add.container(0, 0);
    this.rootContainer = root;

    // 1. Backstage Room Backdrop
    const bg = this.add.image(w / 2, h / 2, 'backstage_room');
    bg.setScale(Math.max(w / bg.width, h / bg.height));
    root.add(bg);
    root.add(this.add.rectangle(w / 2, h / 2, w, h, 0x160a08, 0.34));

    // 2. Top HUD Bar
    this.buildTopHud(root, layout);

    // 3. Left Spotlighted Mannequin Stage
    this.buildMannequinStage(root, layout);

    // 4. Right Mysterious Script Scroll + Hint Mirror + Feedback Banner
    this.buildPropsPanel(root, layout);

    // 5. Color-Coded 7-Peg Royal Order Reference Strip
    this.buildCategoryLegend(root, layout);

    // 6. Wooden Hanger Rail & Slots + Locked Noun Tag
    this.buildHangerRail(root, layout);

    // 7. Bottom Scrambled Tag Tray & Action Buttons
    this.buildTrayAndActions(root, layout);

    // 8. Rules Modal if active
    if (this.showRulesModal) {
      this.buildRulesModal(w, h, compact);
    }
  }

  private buildTopHud(root: Phaser.GameObjects.Container, l: StageLayout): void {
    const { w, topH, compact } = l;

    const bar = this.add.graphics();
    bar.fillStyle(0x261310, 0.94);
    bar.fillRect(0, 0, w, topH);
    bar.lineStyle(2, 0xc79542, 0.9);
    bar.lineBetween(0, topH, w, topH);
    root.add(bar);

    const cy = topH / 2;
    const pad = compact ? 10 : 16;

    // Show & Costume Progress Pill
    const progText = `Show ${this.showIndex + 1} • Costume ${this.costumeIndex + 1}/${this.show.costumes.length}`;
    root.add(
      this.add
        .text(pad, cy, progText, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '12px' : '15px',
          color: '#ffe5a3',
        })
        .setOrigin(0, 0.5),
    );

    // Score badge
    const scoreX = pad + (compact ? 168 : 215);
    root.add(
      this.add
        .text(scoreX, cy, `Score: ${this.totalScore}`, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '12px' : '15px',
          color: '#9ee09e',
        })
        .setOrigin(0, 0.5),
    );

    // Show title centered (hide on very narrow viewports to avoid collision)
    if (w >= 760) {
      root.add(
        this.add
          .text(w / 2, cy, this.show.title, {
            fontFamily: 'Spectral, Georgia, serif',
            fontSize: compact ? '15px' : '20px',
            color: '#fff4d6',
          })
          .setOrigin(0.5),
      );
    }

    // Right HUD controls: Rules (?), Mute, Home
    const btnH = compact ? 28 : 32;
    let rx = w - pad;

    // Home button
    const homeW = compact ? 54 : 64;
    this.makeHudBtn(root, rx - homeW / 2, cy, homeW, btnH, 'Title', () => {
      wardrobeAudio.play('tag_click');
      this.scene.start('TitleScene', { showIndex: this.showIndex });
    });
    rx -= homeW + 8;

    // Mute button
    const muteW = compact ? 54 : 62;
    const muteBtn = this.makeHudBtn(
      root,
      rx - muteW / 2,
      cy,
      muteW,
      btnH,
      wardrobeAudio.isMuted() ? '♪ Off' : '♪ On',
      () => {
        const muted = wardrobeAudio.toggleMute();
        const txt = muteBtn.getAt(1) as Phaser.GameObjects.Text;
        txt.setText(muted ? '♪ Off' : '♪ On');
      },
    );
    rx -= muteW + 8;

    // Rules Guide button
    const rulesW = compact ? 64 : 82;
    this.makeHudBtn(root, rx - rulesW / 2, cy, rulesW, btnH, '? Rules', () => {
      wardrobeAudio.play('tag_click');
      this.showRulesModal = !this.showRulesModal;
      this.rebuildUI();
    });
  }

  private makeHudBtn(
    parent: Phaser.GameObjects.Container,
    x: number,
    y: number,
    bw: number,
    bh: number,
    label: string,
    onClick: () => void,
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(0x45231c, 1);
    g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
    g.lineStyle(1.5, 0xd4a34c, 0.9);
    g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
    const t = this.add
      .text(0, 0, label, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: bh < 30 ? '12px' : '13px',
        color: '#fff1d0',
      })
      .setOrigin(0.5);
    c.add([g, t]);
    c.setSize(bw, bh);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerdown', onClick);
    parent.add(c);
    return c;
  }

  private buildMannequinStage(root: Phaser.GameObjects.Container, l: StageLayout): void {
    const { stageX, stageY, stageW, stageH, compact } = l;
    const cx = stageX + stageW / 2;
    const phraseH = compact ? 36 : 44;
    const frameH = stageH - phraseH - 6;
    const frameCy = stageY + frameH / 2;

    // Stage frame box
    const frame = this.add.graphics();
    frame.fillStyle(0x241310, 0.86);
    frame.fillRoundedRect(stageX, stageY, stageW, frameH, 14);
    frame.lineStyle(2.5, 0xcf9b45, 0.95);
    frame.strokeRoundedRect(stageX, stageY, stageW, frameH, 14);
    root.add(frame);

    // Spotlight cone inside stage
    const spot = this.add.graphics();
    const spotAlpha = this.costumeSolved ? 0.28 : 0.14;
    spot.fillStyle(0xffe59c, spotAlpha);
    spot.fillTriangle(
      cx,
      stageY + 4,
      stageX + stageW * 0.15,
      stageY + frameH - 4,
      stageX + stageW * 0.85,
      stageY + frameH - 4,
    );
    root.add(spot);
    this.spotlightGfx = spot;

    // Wooden mini stage floor oval
    const floorG = this.add.graphics();
    floorG.fillStyle(0x52311f, 0.85);
    floorG.fillEllipse(cx, stageY + frameH - 16, stageW * 0.68, compact ? 18 : 24);
    floorG.lineStyle(1.5, 0xb8863d, 0.6);
    floorG.strokeEllipse(cx, stageY + frameH - 16, stageW * 0.68, compact ? 18 : 24);
    root.add(floorG);

    // Mannequin base sprite
    const manTargetH = frameH * 0.84;
    const manScale = manTargetH / 425;
    const manY = stageY + frameH * 0.52;
    const mannequin = this.add
      .image(cx, manY, 'mannequin_base')
      .setScale(manScale)
      .setOrigin(0.5, 0.5);
    root.add(mannequin);
    this.mannequinSprite = mannequin;

    // Costume garment piece on mannequin
    const placedCount = this.railSlots.filter((s) => s !== null).length;
    const offsetCfg = GARMENT_OFFSETS[this.puzzle.spriteKey];
    const garmentY = manY + manTargetH * offsetCfg.dyRatio;
    const garmentX = cx + manTargetH * (offsetCfg.dxRatio ?? 0);

    const garment = this.add
      .image(garmentX, garmentY, this.puzzle.spriteKey)
      .setOrigin(0.5, 0.5);
    const maxGDim = Math.max(garment.width, garment.height);
    const gScale = ((manTargetH * offsetCfg.scaleMul) / maxGDim) * this.puzzle.sizeScale;
    garment.setScale(gScale);
    garment.setTint(this.puzzle.tintColor);

    if (this.costumeSolved) {
      garment.setAlpha(1);
    } else if (placedCount > 0) {
      // Preview ghost that grows more solid as tags are placed
      const ratio = placedCount / this.puzzle.adjectives.length;
      garment.setAlpha(0.25 + ratio * 0.45);
    } else {
      garment.setAlpha(0.14);
    }
    root.add(garment);
    this.garmentSprite = garment;

    // Stage Velvet Curtains (partially framing the edges; sweep wide open when solved!)
    const curtainW = this.costumeSolved ? stageW * 0.11 : stageW * 0.2;
    const leftC = this.add.graphics();
    leftC.fillStyle(0x7d1c26, 0.94);
    leftC.fillRoundedRect(stageX + 2, stageY + 2, curtainW, frameH - 4, {
      tl: 12,
      bl: 12,
      tr: 0,
      br: 24,
    });
    leftC.lineStyle(2, 0xd4a146, 0.75);
    leftC.lineBetween(stageX + curtainW - 2, stageY + 6, stageX + curtainW - 6, stageY + frameH - 8);
    root.add(leftC);
    this.leftCurtain = leftC;

    const rightC = this.add.graphics();
    rightC.fillStyle(0x7d1c26, 0.94);
    rightC.fillRoundedRect(stageX + stageW - curtainW - 2, stageY + 2, curtainW, frameH - 4, {
      tl: 0,
      bl: 24,
      tr: 12,
      br: 12,
    });
    rightC.lineStyle(2, 0xd4a146, 0.75);
    rightC.lineBetween(
      stageX + stageW - curtainW + 2,
      stageY + 6,
      stageX + stageW - curtainW + 6,
      stageY + frameH - 8,
    );
    root.add(rightC);
    this.rightCurtain = rightC;

    // "ON STAGE" / "BRAVO!" badge at top of stage frame
    if (this.costumeSolved) {
      const badgeW = Math.min(stageW - 24, 200);
      const badge = this.add.graphics();
      badge.fillStyle(0xdba53b, 1);
      badge.fillRoundedRect(cx - badgeW / 2, stageY + 8, badgeW, compact ? 22 : 26, 12);
      root.add(badge);
      root.add(
        this.add
          .text(cx, stageY + (compact ? 19 : 21), '★ BRAVO! ON STAGE ★', {
            fontFamily: 'Spectral, Georgia, serif',
            fontSize: compact ? '12px' : '14px',
            color: '#2b1209',
          })
          .setOrigin(0.5),
      );
    }

    // Live Assembled Phrase Plaque right below stage frame
    const plaqueY = stageY + frameH + 6 + phraseH / 2;
    const plaqueG = this.add.graphics();
    plaqueG.fillStyle(this.costumeSolved ? 0x3b4d2b : 0x331b15, 0.95);
    plaqueG.fillRoundedRect(stageX, plaqueY - phraseH / 2, stageW, phraseH, 10);
    plaqueG.lineStyle(2, this.costumeSolved ? 0x8fd46a : 0xc79542, 0.95);
    plaqueG.strokeRoundedRect(stageX, plaqueY - phraseH / 2, stageW, phraseH, 10);
    root.add(plaqueG);

    const livePhrase = this.buildLivePhrasePreview();
    root.add(
      this.add
        .text(cx, plaqueY, livePhrase, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '12px' : '14px',
          color: this.costumeSolved ? '#eaffd6' : '#fff2d4',
          align: 'center',
          wordWrap: { width: stageW - 18 },
        })
        .setOrigin(0.5),
    );
  }

  private buildLivePhrasePreview(): string {
    const firstIdx = this.railSlots.find((s) => s !== null);
    const firstWord = firstIdx !== undefined && firstIdx !== null ? this.puzzle.adjectives[firstIdx].word : null;
    const det = formatDeterminer(this.puzzle.determiner, firstWord);
    const parts = this.railSlots.map((idx) => (idx === null ? '___' : this.puzzle.adjectives[idx].word));
    return `“${det} ${parts.join(' ')} ${this.puzzle.noun}”`;
  }

  private buildPropsPanel(root: Phaser.GameObjects.Container, l: StageLayout): void {
    const { rightX, rightW, upperTop, upperH, compact } = l;

    // Split upper-right into Script Scroll (left ~68%) + Hint Mirror (right ~32%)
    const mirrorColW = Math.min(compact ? 116 : 162, rightW * 0.34);
    const gap = compact ? 8 : 12;
    const scrollW = rightW - mirrorColW - gap;
    const feedbackH = compact ? 54 : 68;
    const scrollH = upperH - feedbackH - gap;

    // 1. Mysterious Script Scroll Card
    const scrollG = this.add.graphics();
    scrollG.fillStyle(0xf6ead0, 0.96);
    scrollG.fillRoundedRect(rightX, upperTop, scrollW, scrollH, 12);
    scrollG.lineStyle(2.5, 0x8c5a32, 1);
    scrollG.strokeRoundedRect(rightX, upperTop, scrollW, scrollH, 12);
    // Decorative wax seal dot
    scrollG.fillStyle(0x9e2a35, 1);
    scrollG.fillCircle(rightX + scrollW - 18, upperTop + 18, compact ? 7 : 9);
    scrollG.lineStyle(1.5, 0xe8b95b, 0.85);
    scrollG.strokeCircle(rightX + scrollW - 18, upperTop + 18, compact ? 7 : 9);
    root.add(scrollG);

    root.add(
      this.add
        .text(rightX + 14, upperTop + (compact ? 11 : 14), `MYSTERIOUS SCRIPT • ${this.puzzle.scriptTitle}`, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: compact ? '12px' : '15px',
          color: '#6e2324',
        })
        .setOrigin(0, 0),
    );

    root.add(
      this.add
        .text(rightX + 14, upperTop + (compact ? 30 : 38), this.puzzle.scriptClue, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '12px' : '15px',
          color: '#382115',
          wordWrap: { width: scrollW - 30 },
          lineSpacing: compact ? 2 : 4,
        })
        .setOrigin(0, 0),
    );

    // Lower parchment area: Backstage Fabric Swatch + Show Rack Progress (when vertical space allows)
    if (scrollH >= 132) {
      const divY = upperTop + scrollH - (compact ? 48 : 66);
      scrollG.lineStyle(1, 0xc4a47c, 0.75);
      scrollG.lineBetween(rightX + 14, divY, rightX + scrollW - 14, divY);

      // Fabric swatch chip on left
      const swY = divY + (compact ? 24 : 33);
      const swBoxSize = compact ? 26 : 34;
      const swX = rightX + 16 + swBoxSize / 2;
      scrollG.fillStyle(this.puzzle.tintColor, 1);
      scrollG.fillRoundedRect(swX - swBoxSize / 2, swY - swBoxSize / 2, swBoxSize, swBoxSize, 6);
      scrollG.lineStyle(2, 0x6e472b, 0.9);
      scrollG.strokeRoundedRect(swX - swBoxSize / 2, swY - swBoxSize / 2, swBoxSize, swBoxSize, 6);

      root.add(
        this.add
          .text(swX + swBoxSize / 2 + 10, swY - (compact ? 7 : 9), `Swatch: ${this.puzzle.noun.toUpperCase()}`, {
            fontFamily: 'Spectral, Georgia, serif',
            fontSize: compact ? '12px' : '14px',
            color: '#5c2424',
          })
          .setOrigin(0, 0.5),
      );
      root.add(
        this.add
          .text(
            swX + swBoxSize / 2 + 10,
            swY + (compact ? 8 : 10),
            `${this.puzzle.adjectives.length} adjective tags to order`,
            {
              fontFamily: 'VarelaRound, sans-serif',
              fontSize: compact ? '11px' : '12px',
              color: '#6b4d38',
            },
          )
          .setOrigin(0, 0.5),
      );

      // 5-costume Show Rack Progress pips on the right
      const totalC = this.show.costumes.length;
      const pipSize = compact ? 22 : 28;
      const pipGap = compact ? 5 : 8;
      const pipStartX = rightX + scrollW - 16 - (totalC - 1) * (pipSize + pipGap) - pipSize / 2;

      for (let ci = 0; ci < totalC; ci++) {
        const px = pipStartX + ci * (pipSize + pipGap);
        const done = ci < this.records.length;
        const current = ci === this.costumeIndex;
        scrollG.fillStyle(done ? 0x4c8c4a : current ? 0xdba53b : 0xdfd0b4, 1);
        scrollG.fillRoundedRect(px - pipSize / 2, swY - pipSize / 2, pipSize, pipSize, 6);
        scrollG.lineStyle(1.5, current ? 0x6e2324 : 0x8c6844, 0.9);
        scrollG.strokeRoundedRect(px - pipSize / 2, swY - pipSize / 2, pipSize, pipSize, 6);

        root.add(
          this.add
            .text(px, swY, done ? '✓' : `${ci + 1}`, {
              fontFamily: 'VarelaRound, sans-serif',
              fontSize: compact ? '11px' : '13px',
              color: done ? '#ffffff' : current ? '#2b1209' : '#73573d',
            })
            .setOrigin(0.5),
        );
      }
    }

    // 2. Clickable Hint Mirror (Right side of upper-right)
    const mirrorX = rightX + scrollW + gap + mirrorColW / 2;
    const mirrorCardH = upperH;
    const mirrorBg = this.add.graphics();
    mirrorBg.fillStyle(0x2b1713, 0.88);
    mirrorBg.fillRoundedRect(rightX + scrollW + gap, upperTop, mirrorColW, mirrorCardH, 12);
    mirrorBg.lineStyle(2, 0xd4a34c, 0.9);
    mirrorBg.strokeRoundedRect(rightX + scrollW + gap, upperTop, mirrorColW, mirrorCardH, 12);
    root.add(mirrorBg);

    const mirrorImgH = mirrorCardH - (compact ? 36 : 44);
    const mirrorSprite = this.add
      .image(mirrorX, upperTop + mirrorImgH / 2 + 6, 'hint_mirror')
      .setOrigin(0.5, 0.5);
    const mScale = Math.min((mirrorColW - 18) / 220, mirrorImgH / 340);
    mirrorSprite.setScale(mScale);
    root.add(mirrorSprite);
    this.mirrorSprite = mirrorSprite;

    const mirrorLabel = this.add
      .text(mirrorX, upperTop + mirrorCardH - (compact ? 15 : 18), '✨ Hint Mirror', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: compact ? '13px' : '15px',
        color: '#ffe08a',
      })
      .setOrigin(0.5);
    root.add(mirrorLabel);

    const mirrorHit = this.add
      .zone(mirrorX, upperTop + mirrorCardH / 2, mirrorColW, mirrorCardH)
      .setInteractive({ useHandCursor: true });
    mirrorHit.on('pointerover', () => mirrorSprite.setScale(mScale * 1.05));
    mirrorHit.on('pointerout', () => mirrorSprite.setScale(mScale));
    mirrorHit.on('pointerdown', () => this.triggerHintMirror());
    root.add(mirrorHit);

    // 3. Feedback / Mirror Whisper / Applause Banner (below script scroll)
    const fbY = upperTop + scrollH + gap;
    const toneColors: Record<typeof this.feedbackTone, { bg: number; border: number; text: string }> = {
      neutral: { bg: 0x331c17, border: 0x9c7244, text: '#f2dfc0' },
      hint: { bg: 0x262a42, border: 0x89b4f8, text: '#e3efff' },
      warn: { bg: 0x4d201c, border: 0xf08c55, text: '#ffe1cc' },
      success: { bg: 0x233d25, border: 0x8fd46a, text: '#e8ffd9' },
    };
    const tc = toneColors[this.feedbackTone];

    const fbG = this.add.graphics();
    fbG.fillStyle(tc.bg, 0.95);
    fbG.fillRoundedRect(rightX, fbY, scrollW, feedbackH, 10);
    fbG.lineStyle(2, tc.border, 1);
    fbG.strokeRoundedRect(rightX, fbY, scrollW, feedbackH, 10);
    root.add(fbG);

    root.add(
      this.add
        .text(rightX + 14, fbY + feedbackH / 2, this.feedbackMessage, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '12px' : '14px',
          color: tc.text,
          wordWrap: { width: scrollW - 28 },
          lineSpacing: 2,
        })
        .setOrigin(0, 0.5),
    );
  }

  private buildCategoryLegend(root: Phaser.GameObjects.Container, l: StageLayout): void {
    const { w, legendY, compact } = l;
    const pad = compact ? 10 : 18;
    const availW = w - pad * 2;
    const activeCats = new Set(this.puzzle.adjectives.map((a) => a.category));

    const gap = compact ? 4 : 8;
    const pillW = (availW - gap * 6) / 7;
    const pillH = compact ? 22 : 28;
    const startX = pad + pillW / 2;

    CATEGORY_ORDER.forEach((cat, idx) => {
      const meta = CATEGORY_META[cat];
      const isUsed = activeCats.has(cat);
      const px = startX + idx * (pillW + gap);

      const g = this.add.graphics();
      g.fillStyle(meta.colorNum, isUsed ? 1 : 0.36);
      g.fillRoundedRect(px - pillW / 2, legendY - pillH / 2, pillW, pillH, 7);
      if (isUsed) {
        g.lineStyle(1.5, 0xfff3d4, 0.85);
        g.strokeRoundedRect(px - pillW / 2, legendY - pillH / 2, pillW, pillH, 7);
      }
      root.add(g);

      const labelText = compact ? `${idx + 1}.${meta.shortLabel}` : `${idx + 1}. ${meta.label}`;
      root.add(
        this.add
          .text(px, legendY, labelText, {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: compact ? '10px' : '12px',
            color: isUsed ? '#ffffff' : '#cbb9a6',
            stroke: '#1a0c09',
            strokeThickness: isUsed ? 2 : 0,
          })
          .setOrigin(0.5),
      );
    });
  }

  private buildHangerRail(root: Phaser.GameObjects.Container, l: StageLayout): void {
    const { w, railY, railH, compact } = l;
    const pad = compact ? 10 : 18;
    const railW = w - pad * 2;

    const railCont = this.add.container(0, 0);
    root.add(railCont);
    this.railContainer = railCont;

    // Backboard plate behind the rail
    const bg = this.add.graphics();
    bg.fillStyle(0x2b1713, 0.86);
    bg.fillRoundedRect(pad, railY - railH / 2, railW, railH, 14);
    bg.lineStyle(2, 0x8f6236, 0.85);
    bg.strokeRoundedRect(pad, railY - railH / 2, railW, railH, 14);

    // Sculpted wooden & brass hanger rod across top of rail
    const barY = railY - railH / 2 + (compact ? 14 : 18);
    bg.fillStyle(0x7a4c28, 1);
    bg.fillRoundedRect(pad + 14, barY - 4, railW - 28, 8, 4);
    bg.lineStyle(1.5, 0xe8b95b, 0.85);
    bg.strokeRoundedRect(pad + 14, barY - 4, railW - 28, 8, 4);
    railCont.add(bg);

    // Compute N adjective slots + 1 locked Noun slot on the right
    const n = this.puzzle.adjectives.length;
    const totalSlots = n + 1;
    const innerPad = compact ? 16 : 24;
    const slotGap = compact ? 6 : 10;
    const maxSlotW = compact ? 116 : 148;
    const slotW = Math.min(maxSlotW, (railW - innerPad * 2 - slotGap * (totalSlots - 1)) / totalSlots);
    const slotH = compact ? 50 : 66;
    const totalRowW = slotW * totalSlots + slotGap * (totalSlots - 1);
    const startX = w / 2 - totalRowW / 2 + slotW / 2;
    const slotCenterY = railY + (compact ? 7 : 9);

    const showPegHints = this.costumeIndex < 2; // Friendly color-peg scaffolding on Costumes 1–2

    for (let i = 0; i < n; i++) {
      const sx = startX + i * (slotW + slotGap);
      this.slotRects.push({ index: i, x: sx, y: slotCenterY, w: slotW, h: slotH });

      const expectedCat = this.puzzle.adjectives[i].category;
      const pegColor = showPegHints ? CATEGORY_META[expectedCat].colorNum : 0xd9a84e;
      const isSelected = this.selectedRailSlot === i;
      const isWrong = this.wrongSlots.has(i);

      const sg = this.add.graphics();
      // Hanger peg on bar
      sg.fillStyle(pegColor, 1);
      sg.fillCircle(sx, barY, compact ? 5 : 6.5);
      sg.lineStyle(1.5, 0xfff1d0, 0.9);
      sg.strokeCircle(sx, barY, compact ? 5 : 6.5);
      // Hanger hook wire
      sg.lineStyle(2, 0xc99c4e, 0.85);
      sg.lineBetween(sx, barY + 5, sx, slotCenterY - slotH / 2);

      // Slot outline
      sg.fillStyle(isSelected ? 0x5c3626 : 0x22120f, 0.72);
      sg.fillRoundedRect(sx - slotW / 2, slotCenterY - slotH / 2, slotW, slotH, 10);
      sg.lineStyle(
        isSelected || isWrong ? 2.5 : 1.5,
        isWrong ? 0xff7052 : isSelected ? 0xffe082 : showPegHints ? pegColor : 0x8a6443,
        0.9,
      );
      sg.strokeRoundedRect(sx - slotW / 2, slotCenterY - slotH / 2, slotW, slotH, 10);
      railCont.add(sg);

      // Empty slot placeholder text
      if (this.railSlots[i] === null) {
        const hintLabel = showPegHints ? CATEGORY_META[expectedCat].label : `Slot ${i + 1}`;
        railCont.add(
          this.add
            .text(sx, slotCenterY, hintLabel, {
              fontFamily: 'VarelaRound, sans-serif',
              fontSize: compact ? '11px' : '12px',
              color: showPegHints ? '#e8d4b0' : '#8c725a',
            })
            .setOrigin(0.5),
        );
      }

      // Clickable zone for empty slot (places selected rail tag or lets user target slot)
      const hitZone = this.add
        .zone(sx, slotCenterY, slotW, slotH)
        .setInteractive({ useHandCursor: true });
      hitZone.on('pointerdown', () => {
        if (this.costumeSolved) return;
        if (this.selectedRailSlot !== null && this.selectedRailSlot !== i) {
          this.swapRailSlots(this.selectedRailSlot, i);
        } else if (this.railSlots[i] === null) {
          this.selectedRailSlot = this.selectedRailSlot === i ? null : i;
          wardrobeAudio.play('tag_pickup', { rate: 1.1 });
          this.rebuildUI();
        }
      });
      railCont.add(hitZone);

      // If occupied, render the stitched wardrobe tag hanging here!
      const adjIdx = this.railSlots[i];
      if (adjIdx !== null) {
        const tv = this.createTagVisual(
          railCont,
          adjIdx,
          sx,
          slotCenterY,
          slotW - 6,
          slotH - 6,
          'rail',
          i,
          isSelected,
          isWrong,
        );
        this.tagVisuals.push(tv);
      }
    }

    // Locked Noun Tag on the far right of the rail
    const nounX = startX + n * (slotW + slotGap);
    const ng = this.add.graphics();
    ng.fillStyle(0xe8b95b, 1);
    ng.fillCircle(nounX, barY, compact ? 5 : 6.5);
    ng.lineStyle(2, 0xe8b95b, 0.9);
    ng.lineBetween(nounX, barY + 5, nounX, slotCenterY - slotH / 2);

    ng.fillStyle(0x5c2429, 1);
    ng.fillRoundedRect(nounX - slotW / 2, slotCenterY - slotH / 2, slotW, slotH, 10);
    ng.lineStyle(2, 0xf0c15a, 1);
    ng.strokeRoundedRect(nounX - slotW / 2, slotCenterY - slotH / 2, slotW, slotH, 10);
    railCont.add(ng);

    railCont.add(
      this.add
        .text(nounX, slotCenterY - (compact ? 7 : 9), this.puzzle.noun.toUpperCase(), {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: compact ? '14px' : '18px',
          color: '#fff4d6',
        })
        .setOrigin(0.5),
    );
    railCont.add(
      this.add
        .text(nounX, slotCenterY + (compact ? 11 : 14), 'NOUN', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '9px' : '11px',
          color: '#f2c86b',
        })
        .setOrigin(0.5),
    );
  }

  private buildTrayAndActions(root: Phaser.GameObjects.Container, l: StageLayout): void {
    const { w, trayY, trayH, compact } = l;
    const pad = compact ? 10 : 18;
    const actionsW = compact ? 196 : 264;
    const gap = compact ? 10 : 14;
    const trayW = w - pad * 2 - actionsW - gap;

    // Tray Container Panel
    const tg = this.add.graphics();
    tg.fillStyle(0x291512, 0.88);
    tg.fillRoundedRect(pad, trayY - trayH / 2, trayW, trayH, 14);
    tg.lineStyle(2, 0x8a5f38, 0.85);
    tg.strokeRoundedRect(pad, trayY - trayH / 2, trayW, trayH, 14);
    root.add(tg);

    // Tray label if empty
    if (this.trayOrder.length === 0) {
      const msg = this.costumeSolved
        ? 'All tags neatly hung! Ready for the next costume!'
        : 'All tags are on the rail — click Dress Mannequin! to check order.';
      root.add(
        this.add
          .text(pad + trayW / 2, trayY, msg, {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: compact ? '12px' : '14px',
            color: '#d9c09e',
            align: 'center',
            wordWrap: { width: trayW - 24 },
          })
          .setOrigin(0.5),
      );
    } else {
      const count = this.trayOrder.length;
      const tGap = compact ? 6 : 10;
      const maxTagW = compact ? 114 : 138;
      const tagW = Math.min(maxTagW, (trayW - 20 - tGap * (count - 1)) / count);
      const tagH = Math.min(compact ? 48 : 58, trayH - 14);
      const totalW = tagW * count + tGap * (count - 1);
      const startX = pad + trayW / 2 - totalW / 2 + tagW / 2;

      this.trayOrder.forEach((adjIdx, idx) => {
        const tx = startX + idx * (tagW + tGap);
        const tv = this.createTagVisual(root, adjIdx, tx, trayY, tagW, tagH, 'tray', -1, false, false);
        this.tagVisuals.push(tv);
      });
    }

    // Action Buttons on the right
    const actLeft = pad + trayW + gap;
    const btnH = compact ? 44 : 52;

    if (this.costumeSolved) {
      const isLast = this.costumeIndex + 1 >= this.show.costumes.length;
      const nextLabel = isLast ? 'Director’s Review →' : 'Next Costume →';
      this.makePrimaryBtn(
        root,
        actLeft + actionsW / 2,
        trayY,
        actionsW,
        btnH,
        nextLabel,
        0x66b354,
        '#ffffff',
        true,
        () => this.advanceCostume(),
      );
    } else {
      const clearW = compact ? 60 : 74;
      const checkW = actionsW - clearW - 8;

      this.makePrimaryBtn(
        root,
        actLeft + clearW / 2,
        trayY,
        clearW,
        btnH,
        'Clear',
        0x522a22,
        '#f2dfc0',
        this.railSlots.some((s) => s !== null),
        () => this.clearRail(),
      );

      const full = this.isRailFull();
      this.makePrimaryBtn(
        root,
        actLeft + clearW + 8 + checkW / 2,
        trayY,
        checkW,
        btnH,
        compact ? 'Dress!' : 'Dress Mannequin!',
        full ? 0xdba53b : 0x5c4738,
        full ? '#2b1209' : '#baa896',
        full,
        () => this.checkOrder(),
      );
    }
  }

  private makePrimaryBtn(
    parent: Phaser.GameObjects.Container,
    x: number,
    y: number,
    bw: number,
    bh: number,
    label: string,
    fillColor: number,
    textColor: string,
    enabled: boolean,
    onClick: () => void,
  ): void {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(fillColor, enabled ? 1 : 0.72);
    g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 11);
    g.lineStyle(2, enabled ? 0xfff1c9 : 0x7a6555, enabled ? 0.95 : 0.55);
    g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 11);

    const t = this.add
      .text(0, 0, label, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: bh < 48 ? '15px' : '18px',
        color: textColor,
      })
      .setOrigin(0.5);
    c.add([g, t]);
    c.setSize(bw, bh);
    if (enabled) {
      c.setInteractive({ useHandCursor: true });
      c.on('pointerover', () => c.setScale(1.03));
      c.on('pointerout', () => c.setScale(1));
      c.on('pointerdown', onClick);
    }
    parent.add(c);
  }

  private createTagVisual(
    parent: Phaser.GameObjects.Container,
    adjIdx: number,
    x: number,
    y: number,
    tw: number,
    th: number,
    location: 'tray' | 'rail',
    railSlot: number,
    isSelected: boolean,
    isWrong: boolean,
  ): TagVisual {
    const item = this.puzzle.adjectives[adjIdx];
    const meta = CATEGORY_META[item.category];
    const compact = this.currentLayout.compact;

    const c = this.add.container(x, y);
    const g = this.add.graphics();

    // Subtle drop shadow
    g.fillStyle(0x120806, 0.35);
    g.fillRoundedRect(-tw / 2 + 2, -th / 2 + 3, tw, th, 9);

    // Cream stitched wardrobe linen tag body
    g.fillStyle(0xfbf2dd, 1);
    g.fillRoundedRect(-tw / 2, -th / 2, tw, th, 9);

    // Inner stitch line
    g.lineStyle(1, 0xcab087, 0.85);
    g.strokeRoundedRect(-tw / 2 + 4, -th / 2 + 4, tw - 8, th - 8, 6);

    // Outer border (highlights gold when selected, coral when out of order)
    const borderCol = isWrong ? 0xe8483c : isSelected ? 0xf5c542 : this.costumeSolved ? meta.colorNum : 0x6e472b;
    g.lineStyle(isSelected || isWrong || this.costumeSolved ? 2.5 : 1.5, borderCol, 1);
    g.strokeRoundedRect(-tw / 2, -th / 2, tw, th, 9);

    // Little brass grommet hole at top center
    g.fillStyle(0x52311f, 1);
    g.fillCircle(0, -th / 2 + 7, 3);
    g.lineStyle(1.2, 0xd9a84e, 1);
    g.strokeCircle(0, -th / 2 + 7, 3);

    c.add(g);

    // Show color-coded category ribbon if revealed (on wrong check or solved)
    const showCatBadge = (this.revealCategories || this.costumeSolved) && location === 'rail';
    const wordY = showCatBadge ? -5 : 2;
    const fontSize = Math.max(12, Math.min(compact ? 14 : 17, Math.floor((tw - 10) / Math.max(5, item.word.length * 0.62))));

    const wordTxt = this.add
      .text(0, wordY, item.word, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: `${fontSize}px`,
        color: '#2b150c',
      })
      .setOrigin(0.5);
    c.add(wordTxt);

    if (showCatBadge) {
      const pillH = compact ? 13 : 15;
      const pillW = Math.min(tw - 10, 74);
      const pillY = th / 2 - pillH / 2 - 4;
      const pg = this.add.graphics();
      pg.fillStyle(meta.colorNum, 1);
      pg.fillRoundedRect(-pillW / 2, pillY - pillH / 2, pillW, pillH, 5);
      c.add(pg);
      c.add(
        this.add
          .text(0, pillY, meta.shortLabel, {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: compact ? '9px' : '10px',
            color: '#ffffff',
          })
          .setOrigin(0.5),
      );
    }

    c.setSize(tw, th);
    if (!this.costumeSolved) {
      c.setInteractive({ useHandCursor: true });
      c.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.showRulesModal || this.costumeSolved) return;
        wardrobeAudio.unlockAndStartBgm();
        this.draggingTag = tv;
        this.dragStartX = pointer.x;
        this.dragStartY = pointer.y;
        this.isDraggingMoved = false;
        // Reparent to root so dragging isn't offset if rail shakes
        if (c.parentContainer && c.parentContainer !== this.rootContainer && this.rootContainer) {
          this.rootContainer.add(c);
        }
      });
    }

    parent.add(c);
    const tv: TagVisual = {
      adjIndex: adjIdx,
      item,
      container: c,
      homeX: x,
      homeY: y,
      location,
      railSlot,
    };
    return tv;
  }

  private handleTagClick(tag: TagVisual): void {
    if (this.costumeSolved) return;
    this.wrongSlots.clear();

    if (tag.location === 'tray') {
      // Place into selected slot if any, otherwise first empty slot
      let targetSlot = this.selectedRailSlot;
      if (targetSlot === null || this.railSlots[targetSlot] !== null) {
        targetSlot = this.railSlots.findIndex((s) => s === null);
      }
      if (targetSlot !== -1) {
        this.placeFromTrayToSlot(tag.adjIndex, targetSlot);
      }
    } else {
      // Tag is currently on the rail
      const slotIdx = tag.railSlot;
      if (this.selectedRailSlot === null) {
        this.selectedRailSlot = slotIdx;
        wardrobeAudio.play('tag_pickup', { rate: 1.05 });
        this.rebuildUI();
      } else if (this.selectedRailSlot === slotIdx) {
        // Second click on same rail tag sends it back to the tray
        this.returnSlotToTray(slotIdx);
      } else {
        // Swap the two rail slots!
        this.swapRailSlots(this.selectedRailSlot, slotIdx);
      }
    }
  }

  private handleTagDrop(tag: TagVisual, dropX: number, dropY: number): void {
    if (this.costumeSolved) return;
    this.wrongSlots.clear();

    // Find closest rail slot within generous snap tolerance
    let bestSlot = -1;
    let bestDist = Infinity;
    for (const rect of this.slotRects) {
      const dx = Math.abs(dropX - rect.x);
      const dy = Math.abs(dropY - rect.y);
      if (dx <= rect.w * 0.68 && dy <= rect.h * 0.85) {
        const d = Math.hypot(dropX - rect.x, dropY - rect.y);
        if (d < bestDist) {
          bestDist = d;
          bestSlot = rect.index;
        }
      }
    }

    if (bestSlot !== -1) {
      if (tag.location === 'tray') {
        this.placeFromTrayToSlot(tag.adjIndex, bestSlot);
      } else if (tag.railSlot !== bestSlot) {
        this.swapRailSlots(tag.railSlot, bestSlot);
      } else {
        this.rebuildUI();
      }
      return;
    }

    // Dropped outside rail: if it came from the rail and dropped lower (toward tray), return to tray
    if (tag.location === 'rail' && dropY > this.currentLayout.railY + this.currentLayout.railH * 0.35) {
      this.returnSlotToTray(tag.railSlot);
      return;
    }

    // Otherwise snap back cleanly
    this.rebuildUI();
  }

  private placeFromTrayToSlot(adjIdx: number, slotIdx: number): void {
    const displaced = this.railSlots[slotIdx];
    this.trayOrder = this.trayOrder.filter((i) => i !== adjIdx);
    if (displaced !== null) {
      this.trayOrder.push(displaced);
    }
    this.railSlots[slotIdx] = adjIdx;
    this.selectedRailSlot = null;
    wardrobeAudio.play('tag_click', { rate: 0.96 + slotIdx * 0.04 });
    this.syncExternalState();
    this.rebuildUI();
  }

  private swapRailSlots(a: number, b: number): void {
    const tmp = this.railSlots[a];
    this.railSlots[a] = this.railSlots[b];
    this.railSlots[b] = tmp;
    this.selectedRailSlot = null;
    wardrobeAudio.play('tag_click', { rate: 1.08 });
    this.syncExternalState();
    this.rebuildUI();
  }

  private returnSlotToTray(slotIdx: number): void {
    const adjIdx = this.railSlots[slotIdx];
    if (adjIdx === null) return;
    this.railSlots[slotIdx] = null;
    this.trayOrder.push(adjIdx);
    this.selectedRailSlot = null;
    wardrobeAudio.play('tag_pickup', { rate: 0.92 });
    this.syncExternalState();
    this.rebuildUI();
  }

  private clearRail(): void {
    if (this.costumeSolved) return;
    for (let i = 0; i < this.railSlots.length; i++) {
      const val = this.railSlots[i];
      if (val !== null) {
        this.trayOrder.push(val);
        this.railSlots[i] = null;
      }
    }
    this.selectedRailSlot = null;
    this.wrongSlots.clear();
    wardrobeAudio.play('tag_pickup', { rate: 0.85 });
    this.syncExternalState();
    this.rebuildUI();
  }

  private isRailFull(): boolean {
    return this.railSlots.every((s) => s !== null);
  }

  private checkOrder(): void {
    if (this.costumeSolved || !this.isRailFull()) return;
    this.attemptsThisCostume++;

    // Canonical order is strictly increasing adjIndex (since puzzle.adjectives is stored in Royal Order)
    const wrong = new Set<number>();
    for (let i = 0; i < this.railSlots.length; i++) {
      if (this.railSlots[i] !== i) {
        wrong.add(i);
      }
    }

    if (wrong.size === 0) {
      this.onCostumeSolved();
    } else {
      this.wrongSlots = wrong;
      this.revealCategories = true;
      const neededSeq = this.puzzle.adjectives
        .map((a) => CATEGORY_META[a.category].label)
        .join(' → ');
      this.feedbackTone = 'warn';
      this.feedbackMessage = `The hanger rail rattled! Try this Royal Order: ${neededSeq}`;
      wardrobeAudio.play('rail_rattle', { volume: 0.85 });
      this.syncExternalState();
      this.rebuildUI();

      // Gentle rail rattle shake animation
      if (this.railContainer) {
        this.tweens.add({
          targets: this.railContainer,
          x: { from: -7, to: 7 },
          duration: 55,
          yoyo: true,
          repeat: 3,
          ease: 'Sine.easeInOut',
          onComplete: () => {
            if (this.railContainer) this.railContainer.x = 0;
          },
        });
      }
    }
  }

  private onCostumeSolved(): void {
    this.costumeSolved = true;
    this.revealCategories = true;
    this.wrongSlots.clear();
    this.selectedRailSlot = null;

    const firstTry = this.attemptsThisCostume === 1;
    const basePts = 100 + this.puzzle.adjectives.length * 20;
    const firstTryBonus = firstTry ? 60 : 0;
    const hintPenalty = Math.min(40, this.hintsThisCostume * 15);
    const earned = Math.max(60, basePts + firstTryBonus - hintPenalty);
    this.totalScore += earned;

    this.records.push({
      puzzle: this.puzzle,
      phrase: buildCorrectPhrase(this.puzzle),
      firstTry,
      attempts: this.attemptsThisCostume,
      hintsUsed: this.hintsThisCostume,
      pointsEarned: earned,
    });

    this.feedbackTone = 'success';
    this.feedbackMessage = `${this.puzzle.applauseLine} (+${earned} pts${firstTry ? ' • First-Try Bonus!' : ''})`;

    wardrobeAudio.play('curtain_swoosh', { volume: 0.8 });
    this.time.delayedCall(180, () => {
      if (this.scene.isActive('WardrobeScene')) {
        wardrobeAudio.play('applause', { volume: 0.8 });
      }
    });

    this.syncExternalState();
    this.rebuildUI();

    // Pop-in animation on dressed garment + golden applause confetti stars
    if (this.garmentSprite) {
      const targetScale = this.garmentSprite.scale;
      this.garmentSprite.setScale(targetScale * 0.72);
      this.tweens.add({
        targets: this.garmentSprite,
        scale: targetScale,
        duration: 420,
        ease: 'Back.easeOut',
      });
    }
    this.spawnStageConfetti();
  }

  private spawnStageConfetti(): void {
    const { stageX, stageY, stageW, stageH } = this.currentLayout;
    const colors = [0xffdf73, 0xf28b82, 0x8fd46a, 0x7cb9f2, 0xfff3d4];
    for (let i = 0; i < 20; i++) {
      const sx = stageX + stageW * (0.2 + Math.random() * 0.6);
      const sy = stageY + 14 + Math.random() * 24;
      const star = this.add
        .text(sx, sy, i % 2 === 0 ? '★' : '✦', {
          fontSize: `${12 + Math.floor(Math.random() * 10)}px`,
          color: `#${colors[i % colors.length].toString(16).padStart(6, '0')}`,
        })
        .setOrigin(0.5)
        .setDepth(300);

      this.tweens.add({
        targets: star,
        y: sy + stageH * (0.45 + Math.random() * 0.35),
        x: sx + (Math.random() - 0.5) * 70,
        alpha: 0,
        angle: (Math.random() - 0.5) * 240,
        duration: 950 + Math.random() * 550,
        ease: 'Cubic.easeOut',
        onComplete: () => star.destroy(),
      });
    }
  }

  private triggerHintMirror(): void {
    if (this.costumeSolved) return;
    this.hintsThisCostume++;
    this.totalHintsUsed++;
    wardrobeAudio.play('mirror_chime', { volume: 0.85 });

    // Smart context-aware whisper rule!
    let whisper =
      'Mirror whispers: Follow Royal Order — Opinion, Size, Age, Shape, Color, Origin, and Material always hugs the noun!';

    // Check if there's an out-of-order placed pair on the rail
    for (let i = 0; i < this.railSlots.length - 1; i++) {
      const aIdx = this.railSlots[i];
      const bIdx = this.railSlots[i + 1];
      if (aIdx !== null && bIdx !== null && aIdx > bIdx) {
        const aItem = this.puzzle.adjectives[aIdx];
        const bItem = this.puzzle.adjectives[bIdx];
        const aCat = CATEGORY_META[aItem.category].label;
        const bCat = CATEGORY_META[bItem.category].label;
        whisper = `Mirror whispers: ${bCat} (“${bItem.word}”) belongs BEFORE ${aCat} (“${aItem.word}”)!`;
        break;
      }
    }

    // If no adjacent inversion found, hint the first empty or mismatched slot
    if (whisper.startsWith('Mirror whispers: Follow')) {
      for (let i = 0; i < this.railSlots.length; i++) {
        if (this.railSlots[i] !== i) {
          const expected = this.puzzle.adjectives[i];
          const meta = CATEGORY_META[expected.category];
          whisper = `Mirror whispers: Slot ${i + 1} wants ${meta.label} (“${expected.word}”) — ${meta.tip}`;
          break;
        }
      }
    }

    this.feedbackTone = 'hint';
    this.feedbackMessage = whisper;
    this.syncExternalState();
    this.rebuildUI();

    if (this.mirrorSprite) {
      const baseScale = this.mirrorSprite.scale;
      this.tweens.add({
        targets: this.mirrorSprite,
        scale: baseScale * 1.1,
        duration: 180,
        yoyo: true,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private advanceCostume(): void {
    if (this.costumeIndex + 1 < this.show.costumes.length) {
      wardrobeAudio.play('tag_click', { rate: 1.12 });
      this.loadCostume(this.costumeIndex + 1);
    } else {
      // Compute star rating for Director's Review
      const firstTryCount = this.records.filter((r) => r.firstTry).length;
      let stars: 1 | 2 | 3 = 1;
      if (firstTryCount >= 4 && this.totalHintsUsed <= 2) {
        stars = 3;
      } else if (firstTryCount >= 2 || this.totalHintsUsed <= 5) {
        stars = 2;
      }
      const result: ShowRunResult = {
        showIndex: this.showIndex,
        showTitle: this.show.title,
        records: this.records,
        totalScore: this.totalScore,
        firstTryCount,
        totalHintsUsed: this.totalHintsUsed,
        stars,
      };
      this.scene.start('DirectorScene', result);
    }
  }

  private buildRulesModal(w: number, h: number, compact: boolean): void {
    const mc = this.add.container(0, 0).setDepth(600);
    this.modalContainer = mc;

    const backdrop = this.add
      .rectangle(w / 2, h / 2, w, h, 0x0e0605, 0.72)
      .setInteractive();
    backdrop.on('pointerdown', () => {
      this.showRulesModal = false;
      this.rebuildUI();
    });
    mc.add(backdrop);

    const mw = Math.min(w - 36, 560);
    const mh = Math.min(h - 32, 430);
    const cx = w / 2;
    const cy = h / 2;

    const panel = this.add.graphics();
    panel.fillStyle(0x2d1814, 0.98);
    panel.fillRoundedRect(cx - mw / 2, cy - mh / 2, mw, mh, 16);
    panel.lineStyle(3, 0xdba94b, 1);
    panel.strokeRoundedRect(cx - mw / 2, cy - mh / 2, mw, mh, 16);
    mc.add(panel);

    mc.add(
      this.add
        .text(cx, cy - mh / 2 + 28, 'Royal Order of Adjectives Guide', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: compact ? '20px' : '24px',
          color: '#fff4d6',
        })
        .setOrigin(0.5),
    );

    const startY = cy - mh / 2 + (compact ? 64 : 74);
    const stepY = (mh - (compact ? 116 : 136)) / 7;

    CATEGORY_ORDER.forEach((cat, idx) => {
      const meta = CATEGORY_META[cat];
      const ry = startY + idx * stepY + stepY / 2;
      const badgeW = compact ? 86 : 102;
      const badgeX = cx - mw / 2 + 24 + badgeW / 2;

      const pg = this.add.graphics();
      pg.fillStyle(meta.colorNum, 1);
      pg.fillRoundedRect(badgeX - badgeW / 2, ry - 12, badgeW, 24, 6);
      mc.add(pg);

      mc.add(
        this.add
          .text(badgeX, ry, `${idx + 1}. ${meta.label}`, {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: compact ? '11px' : '13px',
            color: '#ffffff',
          })
          .setOrigin(0.5),
      );

      mc.add(
        this.add
          .text(badgeX + badgeW / 2 + 12, ry, `${meta.example} — ${meta.tip}`, {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: compact ? '11px' : '13px',
            color: '#f2dfc0',
            wordWrap: { width: mw - badgeW - 60 },
          })
          .setOrigin(0, 0.5),
      );
    });

    this.makePrimaryBtn(mc, cx, cy + mh / 2 - 28, 150, 38, 'Got It!', 0xdba53b, '#2b1209', true, () => {
      wardrobeAudio.play('tag_click');
      this.showRulesModal = false;
      this.rebuildUI();
    });
  }

  /** Helper used by window.game.solveCurrentCostume() for deterministic testing */
  public debugSolveCurrent(): void {
    if (this.costumeSolved) return;
    this.trayOrder = [];
    this.railSlots = this.puzzle.adjectives.map((_, i) => i);
    this.checkOrder();
  }
}
