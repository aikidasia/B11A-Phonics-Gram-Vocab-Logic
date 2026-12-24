import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import {
  buildConsonantTray,
  isShortVowel,
  lookupCvcWord,
  pickNextOrder,
  SHORT_VOWELS,
} from '../data/cvcWords';
import { ensureBakeryTextures, getCookieTextureKey } from '../art/cookieArt';
import { BakeryAudio } from '../systems/bakeryAudio';
import type { CvcWordEntry, GameScreen, GameStateSnapshot } from '../types';

interface TileItem {
  id: number;
  letter: string;
  isVowel: boolean;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  homeX: number;
  homeY: number;
  slotIndex: number | null; // null = in tray, 0/1/2 = in mold slot
  isDragging: boolean;
  dragStartX: number;
  dragStartY: number;
}

interface LayoutMetrics {
  w: number;
  h: number;
  compact: boolean;
  hudY: number;
  stageTop: number;
  stageBottom: number;
  sheetX: number;
  sheetY: number;
  sheetW: number;
  sheetH: number;
  cookieY: number;
  cookieSize: number;
  moldY: number;
  slotSize: number;
  slotGap: number;
  orderX: number;
  orderY: number;
  orderW: number;
  orderH: number;
  rightX: number;
  catY: number;
  boxY: number;
  trayTop: number;
  trayTileSize: number;
  vowelRowY: number;
  consonantRowY: number;
}

interface PersistedStats {
  bestScore: number;
  bestStreak: number;
  totalBaked: number;
}

const STREAK_FOR_GOLDEN = 3;
const GOLDEN_DURATION_SEC = 22;
const STORAGE_KEY = 'sugar_spell_bakery_v1';

export class BakeryScene extends Phaser.Scene {
  public audio!: BakeryAudio;

  // Game state
  private screen: GameScreen = 'title';
  private score = 0;
  private ordersCompleted = 0;
  private streak = 0;
  private bestStreak = 0;
  private goldenBonusActive = false;
  private goldenTimer = 0;
  private goldenTreatsBaked = 0;
  private currentOrder!: CvcWordEntry;
  private orderHistory: string[] = [];
  private hintLevel = 0;
  private lastBakedWord: string | null = null;
  private lastBakedValid = false;
  private orderTransitioning = false;
  private catMood: 'idle' | 'happy' | 'thinking' = 'idle';
  private simTime = 0;

  // Mold slots: [onset, vowel, coda]
  private slotTiles: (TileItem | null)[] = [null, null, null];
  private trayTiles: TileItem[] = [];
  private nextTileId = 1;
  private currentConsonants: string[] = [];

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private goldenTintOverlay!: Phaser.GameObjects.Rectangle;
  private sheetSprite!: Phaser.GameObjects.Image;
  private moldSlotBgs: Phaser.GameObjects.Graphics[] = [];
  private moldSlotLabels: Phaser.GameObjects.Text[] = [];
  private moldSlotZones: { x: number; y: number }[] = [
    { x: 0, y: 0 },
    { x: 0, y: 0 },
    { x: 0, y: 0 },
  ];

  // Live baked treat preview
  private bakedGlow!: Phaser.GameObjects.Image;
  private bakedCookie!: Phaser.GameObjects.Image;
  private bakedWordRibbon!: Phaser.GameObjects.Container;
  private bakedWordBg!: Phaser.GameObjects.Graphics;
  private bakedWordText!: Phaser.GameObjects.Text;
  private emptyPromptText!: Phaser.GameObjects.Text;

  // Order card
  private orderCard!: Phaser.GameObjects.Container;
  private orderCardBg!: Phaser.GameObjects.Graphics;
  private orderHeaderText!: Phaser.GameObjects.Text;
  private orderCookieImg!: Phaser.GameObjects.Image;
  private orderHintText!: Phaser.GameObjects.Text;
  private goldenBarBg!: Phaser.GameObjects.Graphics;
  private goldenBarFill!: Phaser.GameObjects.Graphics;

  // Right side: Chef Cat & Bakery Box
  private chefCat!: Phaser.GameObjects.Sprite;
  private bakeryBox!: Phaser.GameObjects.Image;
  private boxCountBadge!: Phaser.GameObjects.Container;
  private boxCountBg!: Phaser.GameObjects.Graphics;
  private boxCountText!: Phaser.GameObjects.Text;

  // Tray & buttons
  private trayBg!: Phaser.GameObjects.Graphics;
  private hintBtn!: Phaser.GameObjects.Container;
  private clearBtn!: Phaser.GameObjects.Container;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnText!: Phaser.GameObjects.Text;

  // HUD pills
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBg!: Phaser.GameObjects.Graphics;
  private ordersHudText!: Phaser.GameObjects.Text;
  private streakHudText!: Phaser.GameObjects.Text;
  private scoreHudText!: Phaser.GameObjects.Text;
  private goldenBanner!: Phaser.GameObjects.Container;
  private goldenBannerBg!: Phaser.GameObjects.Graphics;
  private goldenBannerText!: Phaser.GameObjects.Text;

  // Layout cache
  private layout!: LayoutMetrics;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private keyHandler?: (ev: KeyboardEvent) => void;

  constructor() {
    super({ key: 'BakeryScene' });
  }

  init(): void {
    this.screen = 'title';
    this.score = 0;
    this.ordersCompleted = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.goldenBonusActive = false;
    this.goldenTimer = 0;
    this.goldenTreatsBaked = 0;
    this.orderHistory = [];
    this.hintLevel = 0;
    this.lastBakedWord = null;
    this.lastBakedValid = false;
    this.orderTransitioning = false;
    this.catMood = 'idle';
    this.slotTiles = [null, null, null];
    this.trayTiles = [];
    this.nextTileId = 1;
    this.simTime = 0;
  }

  preload(): void {
    this.load.image('bakery_bg', 'assets/backgrounds/bakery_bg.png');
    this.load.image('bakery_box', 'assets/sprites/bakery_box.png');
    this.load.image('wooden_tile', 'assets/sprites/wooden_tile.png');
    this.load.image('cookie_sheet', 'assets/sprites/cookie_sheet.png');
    this.load.spritesheet('chef_cat', 'assets/sprites/chef_cat_sheet_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  create(): void {
    if (!this.audio) {
      this.audio = new BakeryAudio();
      void this.audio.preload();
    }

    ensureBakeryTextures(this);
    this.layout = this.computeLayout(this.scale.width, this.scale.height);

    // Load saved best streak asynchronously
    void loadState<PersistedStats>(STORAGE_KEY, {
      bestScore: 0,
      bestStreak: 0,
      totalBaked: 0,
    }).then((saved) => {
      if (saved && typeof saved.bestStreak === 'number') {
        this.bestStreak = Math.max(this.bestStreak, saved.bestStreak);
      }
    });

    this.buildBackground();
    this.buildBakingStage();
    this.buildOrderCard();
    this.buildRightCounter();
    this.buildTrayBackdrop();
    this.buildHud();
    this.buildActionButtons();

    // Pick initial order & populate tiles
    this.currentOrder = pickNextOrder(null, this.orderHistory);
    this.orderHistory.push(this.currentOrder.word);
    this.rebuildTileTray(true);
    this.refreshOrderCard();
    this.applyLayout();

    // Input listeners
    this.setupDragListeners();
    this.setupKeyboardListeners();

    // Resize listener with clean teardown
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layout = this.computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', this.handleShutdown, this);

    // Notify title overlay that scene is ready
    this.wireTitleOverlay();
    this.registerWindowHandle();
  }

  private handleShutdown(): void {
    if (this.resizeHandler) {
      this.scale.off('resize', this.resizeHandler);
      this.resizeHandler = undefined;
    }
    if (this.keyHandler) {
      window.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = undefined;
    }
  }

  private wireTitleOverlay(): void {
    const overlay = document.getElementById('title-overlay');
    const startBtn = document.getElementById('start-btn') as HTMLButtonElement | null;
    const hintEl = document.getElementById('title-hint');
    if (startBtn) {
      startBtn.disabled = false;
    }
    if (hintEl) {
      const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
      hintEl.textContent = isCoarse
        ? 'Tap or drag wooden tiles into the 3 cookie slots!'
        : 'Drag, click, or type letters into the 3 cookie slots!';
    }

    const startGame = () => {
      if (this.screen === 'playing') return;
      this.screen = 'playing';
      this.audio.unlockAndStartBgm();
      this.audio.playUiClick();
      if (overlay) overlay.classList.add('hidden');
      this.pulseChefCat('happy', 900);
      this.spawnFlourPuff(this.layout.sheetX, this.layout.cookieY, 10);
    };

    if (startBtn) {
      startBtn.onclick = startGame;
    }
    if (overlay) {
      overlay.onclick = (e) => {
        if (e.target === overlay) startGame();
      };
    }
  }

  public startFromExternal(): void {
    const overlay = document.getElementById('title-overlay');
    if (overlay) overlay.classList.add('hidden');
    this.screen = 'playing';
    this.audio?.unlockAndStartBgm();
  }

  private computeLayout(w: number, h: number): LayoutMetrics {
    const compact = h < 480 || w < 720;
    const hudY = compact ? 22 : 30;
    const stageTop = compact ? 48 : 68;
    const trayHeight = compact ? Math.max(114, h * 0.31) : Math.max(166, h * 0.27);
    const stageBottom = h - trayHeight - (compact ? 6 : 12);
    const stageH = Math.max(160, stageBottom - stageTop);

    const sheetW = Math.min(w * 0.48, stageH * 1.48, compact ? 370 : 540);
    const sheetH = Math.min(stageH * 0.92, sheetW * 0.64);
    const sheetX = w * 0.5;
    const sheetY = stageTop + stageH * 0.52;

    const slotSize = Phaser.Math.Clamp(
      Math.min(sheetW * 0.21, sheetH * 0.33),
      compact ? 46 : 62,
      86
    );
    const slotGap = Math.max(8, slotSize * 0.16);
    const moldY = sheetY + sheetH * 0.24;
    const cookieY = sheetY - sheetH * 0.23;
    const cookieSize = Phaser.Math.Clamp(sheetH * 0.42, compact ? 62 : 92, 138);

    const sideMargin = Math.max(12, w * 0.025);
    const leftAvail = Math.max(110, sheetX - sheetW * 0.5 - sideMargin * 1.6);
    const orderW = Phaser.Math.Clamp(leftAvail, compact ? 116 : 156, 224);
    const orderH = Phaser.Math.Clamp(stageH * (compact ? 0.68 : 0.78), compact ? 124 : 196, 280);
    const orderX = Math.max(orderW * 0.5 + sideMargin, (sheetX - sheetW * 0.5) * 0.5);
    const orderY = stageTop + stageH * (compact ? 0.40 : 0.47);

    const rightX = Math.min(w - sideMargin - 70, sheetX + sheetW * 0.5 + (w - (sheetX + sheetW * 0.5)) * 0.5);
    const catY = stageTop + stageH * 0.40;
    const boxY = stageTop + stageH * 0.75;

    const trayTop = stageBottom + (compact ? 4 : 8);
    const trayTileSize = Phaser.Math.Clamp(
      Math.min((h - trayTop - 16) * 0.44, (w - 48) / 10.6),
      44,
      74
    );
    const vowelRowY = trayTop + trayTileSize * 0.58;
    const consonantRowY = vowelRowY + trayTileSize + (compact ? 7 : 11);

    return {
      w,
      h,
      compact,
      hudY,
      stageTop,
      stageBottom,
      sheetX,
      sheetY,
      sheetW,
      sheetH,
      cookieY,
      cookieSize,
      moldY,
      slotSize,
      slotGap,
      orderX,
      orderY,
      orderW,
      orderH,
      rightX,
      catY,
      boxY,
      trayTop,
      trayTileSize,
      vowelRowY,
      consonantRowY,
    };
  }

  private buildBackground(): void {
    this.bgImage = this.add.image(0, 0, 'bakery_bg').setOrigin(0.5).setDepth(0);
    this.goldenTintOverlay = this.add
      .rectangle(0, 0, 100, 100, 0xffd54f, 0)
      .setOrigin(0)
      .setDepth(1);
  }

  private buildBakingStage(): void {
    this.sheetSprite = this.add.image(0, 0, 'cookie_sheet').setOrigin(0.5).setDepth(10);

    // Live baked cookie glow + sprite
    this.bakedGlow = this.add
      .image(0, 0, 'cookie_golden_ring')
      .setOrigin(0.5)
      .setDepth(14)
      .setAlpha(0);

    this.bakedCookie = this.add
      .image(0, 0, getCookieTextureKey('cat'))
      .setOrigin(0.5)
      .setDepth(15)
      .setVisible(false);

    this.emptyPromptText = this.add
      .text(0, 0, 'Place 3 tiles to bake!', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '18px',
        color: '#9e7556',
      })
      .setOrigin(0.5)
      .setDepth(14);

    // Word ribbon under the live cookie
    this.bakedWordRibbon = this.add.container(0, 0).setDepth(18).setVisible(false);
    this.bakedWordBg = this.add.graphics();
    this.bakedWordText = this.add
      .text(0, 0, '', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '22px',
        color: '#5c3424',
      })
      .setOrigin(0.5);
    this.bakedWordRibbon.add([this.bakedWordBg, this.bakedWordText]);

    // Three magnetic cookie mold slots
    this.moldSlotBgs = [];
    this.moldSlotLabels = [];
    const slotTitles = ['1st', 'vowel', '3rd'];
    for (let i = 0; i < 3; i++) {
      const g = this.add.graphics().setDepth(12);
      this.moldSlotBgs.push(g);
      const lbl = this.add
        .text(0, 0, slotTitles[i], {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '13px',
          color: i === 1 ? '#b8506b' : '#4a7a6c',
        })
        .setOrigin(0.5)
        .setDepth(13);
      this.moldSlotLabels.push(lbl);
    }
  }

  private buildOrderCard(): void {
    this.orderCard = this.add.container(0, 0).setDepth(16);
    this.orderCardBg = this.add.graphics();
    this.orderHeaderText = this.add
      .text(0, 0, 'ORDER', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '18px',
        color: '#6b3928',
      })
      .setOrigin(0.5);
    this.orderCookieImg = this.add.image(0, 0, getCookieTextureKey('cat')).setOrigin(0.5);
    this.orderHintText = this.add
      .text(0, 0, '_  _  _', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '22px',
        color: '#7c5240',
      })
      .setOrigin(0.5);
    this.goldenBarBg = this.add.graphics();
    this.goldenBarFill = this.add.graphics();

    this.orderCard.add([
      this.orderCardBg,
      this.orderHeaderText,
      this.orderCookieImg,
      this.orderHintText,
      this.goldenBarBg,
      this.goldenBarFill,
    ]);
  }

  private buildRightCounter(): void {
    this.chefCat = this.add.sprite(0, 0, 'chef_cat', 0).setOrigin(0.5).setDepth(11);
    this.bakeryBox = this.add.image(0, 0, 'bakery_box').setOrigin(0.5).setDepth(13);

    this.boxCountBadge = this.add.container(0, 0).setDepth(17);
    this.boxCountBg = this.add.graphics();
    this.boxCountText = this.add
      .text(0, 0, '0', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '18px',
        color: '#6b3928',
      })
      .setOrigin(0.5);
    this.boxCountBadge.add([this.boxCountBg, this.boxCountText]);
  }

  private buildTrayBackdrop(): void {
    this.trayBg = this.add.graphics().setDepth(8);
  }

  private buildHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(30);
    this.hudBg = this.add.graphics();

    this.ordersHudText = this.add
      .text(0, 0, 'Orders: 0', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '18px',
        color: '#5c3424',
      })
      .setOrigin(0.5);

    this.streakHudText = this.add
      .text(0, 0, 'Streak: 0/3', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '18px',
        color: '#c46a22',
      })
      .setOrigin(0.5);

    this.scoreHudText = this.add
      .text(0, 0, 'Score: 0', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '18px',
        color: '#3c7a69',
      })
      .setOrigin(0.5);

    this.hudContainer.add([
      this.hudBg,
      this.ordersHudText,
      this.streakHudText,
      this.scoreHudText,
    ]);

    // Golden Cookie Bonus celebratory floating banner
    this.goldenBanner = this.add.container(0, 0).setDepth(35).setVisible(false);
    this.goldenBannerBg = this.add.graphics();
    this.goldenBannerText = this.add
      .text(0, 0, '★ GOLDEN COOKIE BONUS! 2x POINTS ★', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '20px',
        color: '#6b3912',
      })
      .setOrigin(0.5);
    this.goldenBanner.add([this.goldenBannerBg, this.goldenBannerText]);
  }

  private buildActionButtons(): void {
    // Hint button under Order Card
    this.hintBtn = this.createPillButton('Hint', 0xffe49e, 0xd49b38, '#6b3e16', () => {
      this.triggerHint();
    });

    // Clear Mold button next to slots
    this.clearBtn = this.createPillButton('Clear', 0xffd5dc, 0xd67c90, '#6b283a', () => {
      this.clearAllSlots(true);
    });

    // Mute/Audio toggle top-right
    this.muteBtn = this.createPillButton('Sound: ON', 0xd6f3e8, 0x76bfa8, '#2b594d', () => {
      const muted = this.audio.toggleMute();
      this.muteBtnText.setText(muted ? 'Sound: OFF' : 'Sound: ON');
      this.redrawPillButton(
        this.muteBtn,
        muted ? 0xf2d9d0 : 0xd6f3e8,
        muted ? 0xc48b7a : 0x76bfa8
      );
      if (!muted) this.audio.playUiClick();
    });
    this.muteBtnText = this.muteBtn.getData('label') as Phaser.GameObjects.Text;
  }

  private createPillButton(
    text: string,
    fillColor: number,
    strokeColor: number,
    textColor: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0).setDepth(30);
    const g = this.add.graphics();
    const t = this.add
      .text(0, 0, text, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '16px',
        color: textColor,
      })
      .setOrigin(0.5);
    c.add([g, t]);
    c.setData('bg', g);
    c.setData('label', t);
    c.setData('fill', fillColor);
    c.setData('stroke', strokeColor);
    c.setData('w', 104);
    c.setData('h', 44);
    this.redrawPillButton(c, fillColor, strokeColor);

    c.setInteractive(
      new Phaser.Geom.Rectangle(-52, -22, 104, 44),
      Phaser.Geom.Rectangle.Contains
    );
    c.on('pointerdown', () => {
      if (this.screen !== 'playing') return;
      this.tweens.add({
        targets: c,
        scaleX: 0.93,
        scaleY: 0.93,
        duration: 60,
        yoyo: true,
      });
      onClick();
    });
    return c;
  }

  private redrawPillButton(
    c: Phaser.GameObjects.Container,
    fillColor: number,
    strokeColor: number
  ): void {
    const g = c.getData('bg') as Phaser.GameObjects.Graphics;
    const bw = (c.getData('w') as number) || 104;
    const bh = (c.getData('h') as number) || 44;
    c.setData('fill', fillColor);
    c.setData('stroke', strokeColor);
    g.clear();
    g.fillStyle(strokeColor, 0.25);
    g.fillRoundedRect(-bw / 2, -bh / 2 + 3, bw, bh, bh / 2);
    g.fillStyle(fillColor, 1);
    g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
    g.lineStyle(3, strokeColor, 1);
    g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
  }

  private applyLayout(): void {
    const L = this.layout;

    // 1. Background cover
    const bgScale = Math.max(L.w / 2048, L.h / 1024);
    this.bgImage.setPosition(L.w * 0.5, L.h * 0.5).setScale(bgScale);
    this.goldenTintOverlay.setPosition(0, 0).setSize(L.w, L.h);

    // 2. Baking sheet
    this.sheetSprite.setPosition(L.sheetX, L.sheetY).setDisplaySize(L.sheetW, L.sheetH);

    // 3. Live baked cookie preview
    this.bakedCookie.setPosition(L.sheetX, L.cookieY).setDisplaySize(L.cookieSize, L.cookieSize);
    this.bakedGlow.setPosition(L.sheetX, L.cookieY).setDisplaySize(L.cookieSize * 1.4, L.cookieSize * 1.4);
    this.emptyPromptText
      .setPosition(L.sheetX, L.cookieY)
      .setFontSize(L.compact ? '14px' : '18px');

    const cookieBottom = L.cookieY + L.cookieSize * 0.46;
    const moldTop = L.moldY - L.slotSize * 0.5;
    const ribbonY = (cookieBottom + moldTop) * 0.5;
    this.bakedWordRibbon.setPosition(L.sheetX, ribbonY);
    this.bakedWordText.setFontSize(L.compact ? '16px' : '21px');
    this.redrawWordRibbon();

    // 4. Three magnetic cookie mold slots
    const totalMoldW = L.slotSize * 3 + L.slotGap * 2;
    const startX = L.sheetX - totalMoldW * 0.5 + L.slotSize * 0.5;
    for (let i = 0; i < 3; i++) {
      const sx = startX + i * (L.slotSize + L.slotGap);
      const sy = L.moldY;
      this.moldSlotZones[i] = { x: sx, y: sy };
      this.drawMoldSlot(i, false);
      this.moldSlotLabels[i]
        .setPosition(sx, sy + L.slotSize * 0.5 + (L.compact ? 9 : 12))
        .setFontSize(L.compact ? '11px' : '13px');
    }

    // 5. Order card
    this.orderCard.setPosition(L.orderX, L.orderY);
    this.redrawOrderCardFrame();
    this.orderHeaderText
      .setPosition(0, -L.orderH * 0.39)
      .setFontSize(L.compact ? '14px' : '18px');
    const orderCookieSize = Math.min(L.orderW * 0.68, L.orderH * 0.52);
    this.orderCookieImg.setPosition(0, -L.orderH * 0.03).setDisplaySize(orderCookieSize, orderCookieSize);
    this.orderHintText
      .setPosition(0, L.orderH * 0.34)
      .setFontSize(L.compact ? '17px' : '22px');
    this.redrawGoldenBar();

    // 6. Hint & Clear buttons
    const btnH = 44;
    const hintW = Math.min(L.orderW * 0.85, 114);
    this.hintBtn.setPosition(L.orderX, Math.min(L.stageBottom - 22, L.orderY + L.orderH * 0.5 + 24));
    this.resizePillButton(this.hintBtn, hintW, btnH);

    const clearW = L.compact ? 68 : 88;
    const clearX = this.moldSlotZones[2].x + L.slotSize * 0.5 + clearW * 0.5 + (L.compact ? 8 : 10);
    this.clearBtn.setPosition(clearX, L.moldY);
    this.resizePillButton(this.clearBtn, clearW, btnH);

    // 7. Right counter: Chef Cat & Bakery Box
    const rightScale = L.compact ? 0.44 : 0.66;
    this.chefCat.setPosition(L.rightX, L.catY).setScale(rightScale);
    const boxScale = L.compact ? 0.46 : 0.68;
    this.bakeryBox.setPosition(L.rightX, L.boxY).setScale(boxScale);
    this.boxCountBadge.setPosition(
      L.rightX + 46 * boxScale,
      L.boxY + 40 * boxScale
    );
    this.redrawBoxBadge();

    // 8. Bottom wooden tile tray backdrop
    this.trayBg.clear();
    const trayPadX = Math.max(12, L.w * 0.03);
    const trayW = L.w - trayPadX * 2;
    const trayH = L.h - L.trayTop - 6;
    this.trayBg.fillStyle(0x7c4a2d, 0.25);
    this.trayBg.fillRoundedRect(trayPadX, L.trayTop + 4, trayW, trayH, 20);
    this.trayBg.fillStyle(0xf9e5c6, 0.94);
    this.trayBg.fillRoundedRect(trayPadX, L.trayTop, trayW, trayH, 20);
    this.trayBg.lineStyle(4, 0xd49b66, 1);
    this.trayBg.strokeRoundedRect(trayPadX, L.trayTop, trayW, trayH, 20);

    // 9. Top HUD bar (centered-safe, clear of top-left host Play menu & top-right Mute button)
    const hudW = Math.min(L.w - 220, L.compact ? 370 : 480);
    const hudH = L.compact ? 34 : 42;
    const hudCenterX = L.w * 0.5;
    this.hudContainer.setPosition(hudCenterX, L.hudY);
    this.hudBg.clear();
    this.hudBg.fillStyle(0x6b3928, 0.2);
    this.hudBg.fillRoundedRect(-hudW / 2, -hudH / 2 + 3, hudW, hudH, hudH / 2);
    this.hudBg.fillStyle(0xfff9f0, 0.96);
    this.hudBg.fillRoundedRect(-hudW / 2, -hudH / 2, hudW, hudH, hudH / 2);
    this.hudBg.lineStyle(3, 0xe2a878, 1);
    this.hudBg.strokeRoundedRect(-hudW / 2, -hudH / 2, hudW, hudH, hudH / 2);

    const hudFont = L.compact ? '14px' : '18px';
    this.ordersHudText.setPosition(-hudW * 0.32, 0).setFontSize(hudFont);
    this.streakHudText.setPosition(0, 0).setFontSize(hudFont);
    this.scoreHudText.setPosition(hudW * 0.32, 0).setFontSize(hudFont);

    // Mute button top-right
    const muteW = L.compact ? 94 : 112;
    this.muteBtn.setPosition(L.w - muteW * 0.5 - 14, Math.max(26, L.hudY));
    this.resizePillButton(this.muteBtn, muteW, 44);
    this.muteBtnText.setFontSize(L.compact ? '13px' : '15px');

    // Golden banner
    this.goldenBanner.setPosition(L.sheetX, L.stageTop + 14);
    this.redrawGoldenBanner();

    // 10. Reposition all wooden tiles (tray + slotted)
    this.layoutAllTiles();
  }

  private resizePillButton(c: Phaser.GameObjects.Container, w: number, h: number): void {
    c.setData('w', w);
    c.setData('h', h);
    this.redrawPillButton(
      c,
      c.getData('fill') as number,
      c.getData('stroke') as number
    );
    if (c.input) {
      c.input.hitArea = new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h);
    }
  }

  private drawMoldSlot(slotIdx: number, highlight: boolean): void {
    const g = this.moldSlotBgs[slotIdx];
    const pos = this.moldSlotZones[slotIdx];
    const s = this.layout.slotSize;
    const isVowelSlot = slotIdx === 1;

    g.clear();
    const fill = highlight
      ? 0xfff0b8
      : isVowelSlot
        ? 0xffe4ea
        : 0xe4f5ee;
    const stroke = highlight
      ? 0xf2a72e
      : isVowelSlot
        ? 0xe0859c
        : 0x7bc2ad;

    g.fillStyle(fill, 0.95);
    g.fillRoundedRect(pos.x - s / 2, pos.y - s / 2, s, s, 14);
    g.lineStyle(highlight ? 4.5 : 3.5, stroke, 1);
    g.strokeRoundedRect(pos.x - s / 2, pos.y - s / 2, s, s, 14);
  }

  private redrawOrderCardFrame(): void {
    const L = this.layout;
    const g = this.orderCardBg;
    g.clear();
    const w = L.orderW;
    const h = L.orderH;

    // Drop shadow
    g.fillStyle(0x6b3928, 0.22);
    g.fillRoundedRect(-w / 2 + 3, -h / 2 + 6, w, h, 20);

    // Card body
    const bgCol = this.goldenBonusActive ? 0xfff5cc : 0xfffaf2;
    const borderCol = this.goldenBonusActive ? 0xe5a224 : 0xe4a97a;
    g.fillStyle(bgCol, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 20);
    g.lineStyle(4, borderCol, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 20);

    // Top wooden clip accent
    g.fillStyle(0xd99b66, 1);
    g.fillRoundedRect(-24, -h / 2 - 8, 48, 16, 7);
    g.lineStyle(2.5, 0x8f5a30, 1);
    g.strokeRoundedRect(-24, -h / 2 - 8, 48, 16, 7);
  }

  private redrawGoldenBar(): void {
    this.goldenBarBg.clear();
    this.goldenBarFill.clear();
    if (!this.goldenBonusActive) return;
    const w = this.layout.orderW - 28;
    const y = this.layout.orderH * 0.44;
    const frac = Phaser.Math.Clamp(this.goldenTimer / GOLDEN_DURATION_SEC, 0, 1);

    this.goldenBarBg.fillStyle(0xebd49b, 1);
    this.goldenBarBg.fillRoundedRect(-w / 2, y, w, 9, 4.5);
    this.goldenBarFill.fillStyle(0xf5a623, 1);
    this.goldenBarFill.fillRoundedRect(-w / 2, y, Math.max(8, w * frac), 9, 4.5);
  }

  private redrawGoldenBanner(): void {
    this.goldenBannerBg.clear();
    const bw = this.layout.compact ? 290 : 370;
    const bh = this.layout.compact ? 28 : 34;
    this.goldenBannerText.setFontSize(this.layout.compact ? '14px' : '18px');
    this.goldenBannerBg.fillStyle(0xffe066, 0.96);
    this.goldenBannerBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
    this.goldenBannerBg.lineStyle(3, 0xd48b24, 1);
    this.goldenBannerBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
  }

  private redrawWordRibbon(): void {
    const g = this.bakedWordBg;
    g.clear();
    const tw = Math.max(120, this.bakedWordText.width + 32);
    const th = this.layout.compact ? 28 : 34;
    const bgCol = this.lastBakedValid ? 0xfff8e6 : 0xffe8ec;
    const borderCol = this.lastBakedValid ? 0xe5a224 : 0xd98a9a;
    g.fillStyle(bgCol, 0.96);
    g.fillRoundedRect(-tw / 2, -th / 2, tw, th, th / 2);
    g.lineStyle(3, borderCol, 1);
    g.strokeRoundedRect(-tw / 2, -th / 2, tw, th, th / 2);
  }

  private redrawBoxBadge(): void {
    const g = this.boxCountBg;
    g.clear();
    g.fillStyle(0xffdf78, 1);
    g.fillCircle(0, 0, 18);
    g.lineStyle(3, 0xc98229, 1);
    g.strokeCircle(0, 0, 18);
  }

  /**
   * Rebuilds the wooden letter tiles in the lower tray while preserving any tiles
   * currently resting in the 3 cookie mold slots (for live 1-letter-swap continuity!).
   */
  private rebuildTileTray(clearMold: boolean): void {
    if (clearMold) {
      for (const t of this.slotTiles) {
        if (t) t.container.destroy();
      }
      this.slotTiles = [null, null, null];
    }

    // Destroy existing unslotted tray tiles
    for (const t of this.trayTiles) {
      if (t.slotIndex === null) {
        t.container.destroy();
      }
    }

    // Keep slotted tiles in our list
    const keptSlotted = this.slotTiles.filter((t): t is TileItem => t !== null);
    const slottedLetters = keptSlotted.map((t) => t.letter);

    this.currentConsonants = buildConsonantTray(this.currentOrder, slottedLetters, 9);

    this.trayTiles = [...keptSlotted];

    // Add all 5 short vowels (if a vowel is already in a slot, still keep one spare or reuse)
    for (const v of SHORT_VOWELS) {
      const alreadySlotted = keptSlotted.some((t) => t.letter === v);
      if (!alreadySlotted) {
        this.trayTiles.push(this.createTileItem(v, true));
      }
    }

    // Add consonants (skip if already slotted, or allow a duplicate if target has repeated consonant like 'pup' or 'pop'!)
    const targetNeedsDouble =
      this.currentOrder.onset === this.currentOrder.coda ? this.currentOrder.onset : null;

    for (const c of this.currentConsonants) {
      const slottedCount = keptSlotted.filter((t) => t.letter === c).length;
      const desiredCount = c === targetNeedsDouble ? 2 : 1;
      for (let k = slottedCount; k < desiredCount; k++) {
        this.trayTiles.push(this.createTileItem(c, false));
      }
    }

    this.layoutAllTiles();
  }

  private createTileItem(letter: string, isVowel: boolean): TileItem {
    const container = this.add.container(0, 0).setDepth(22);
    const bg = this.add.image(0, 0, 'wooden_tile').setOrigin(0.5);
    if (isVowel) {
      bg.setTint(0xffccd6);
    } else {
      bg.setTint(0xfff4e0);
    }

    const label = this.add
      .text(0, -1, letter, {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '34px',
        color: isVowel ? '#7a253d' : '#572f1d',
      })
      .setOrigin(0.5);

    container.add([bg, label]);

    const item: TileItem = {
      id: this.nextTileId++,
      letter,
      isVowel,
      container,
      bg,
      label,
      homeX: 0,
      homeY: 0,
      slotIndex: null,
      isDragging: false,
      dragStartX: 0,
      dragStartY: 0,
    };

    container.setData('tile', item);
    container.setSize(64, 64);
    container.setInteractive({ draggable: true, useHandCursor: true });
    this.input.setDraggable(container);

    return item;
  }

  private layoutAllTiles(): void {
    const L = this.layout;
    const trayVowels = this.trayTiles
      .filter((t) => t.slotIndex === null && t.isVowel)
      .sort((a, b) => SHORT_VOWELS.indexOf(a.letter as any) - SHORT_VOWELS.indexOf(b.letter as any));
    const trayConsonants = this.trayTiles
      .filter((t) => t.slotIndex === null && !t.isVowel)
      .sort((a, b) => a.letter.localeCompare(b.letter));

    const gap = Math.max(7, L.trayTileSize * 0.14);

    // Position vowel row
    const vTotalW = trayVowels.length * L.trayTileSize + Math.max(0, trayVowels.length - 1) * gap;
    const vStartX = L.w * 0.5 - vTotalW * 0.5 + L.trayTileSize * 0.5;
    trayVowels.forEach((tile, i) => {
      tile.homeX = vStartX + i * (L.trayTileSize + gap);
      tile.homeY = L.vowelRowY;
      this.sizeAndPlaceTile(tile, L.trayTileSize, tile.homeX, tile.homeY);
    });

    // Position consonant row
    const cTotalW =
      trayConsonants.length * L.trayTileSize + Math.max(0, trayConsonants.length - 1) * gap;
    const cStartX = L.w * 0.5 - cTotalW * 0.5 + L.trayTileSize * 0.5;
    trayConsonants.forEach((tile, i) => {
      tile.homeX = cStartX + i * (L.trayTileSize + gap);
      tile.homeY = L.consonantRowY;
      this.sizeAndPlaceTile(tile, L.trayTileSize, tile.homeX, tile.homeY);
    });

    // Position slotted tiles
    for (let i = 0; i < 3; i++) {
      const tile = this.slotTiles[i];
      if (tile && !tile.isDragging) {
        const z = this.moldSlotZones[i];
        this.sizeAndPlaceTile(tile, L.slotSize * 0.94, z.x, z.y);
      }
    }
  }

  private sizeAndPlaceTile(tile: TileItem, size: number, x: number, y: number): void {
    tile.bg.setDisplaySize(size, size);
    tile.label.setFontSize(`${Math.round(size * 0.56)}px`);
    tile.container.setSize(size, size);
    if (tile.container.input) {
      tile.container.input.hitArea = new Phaser.Geom.Rectangle(-size / 2, -size / 2, size, size);
    }
    if (!tile.isDragging) {
      tile.container.setPosition(x, y);
    }
  }

  private setupDragListeners(): void {
    this.input.on(
      'dragstart',
      (_pointer: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => {
        if (this.screen !== 'playing' || this.orderTransitioning) return;
        const tile = obj.getData('tile') as TileItem | undefined;
        if (!tile) return;

        this.audio.unlockAndStartBgm();
        this.audio.playTilePickup();
        tile.isDragging = true;
        tile.dragStartX = tile.container.x;
        tile.dragStartY = tile.container.y;
        tile.container.setDepth(50);
        this.tweens.add({
          targets: tile.container,
          scaleX: 1.12,
          scaleY: 1.12,
          duration: 80,
          ease: 'Back.easeOut',
        });
      }
    );

    this.input.on(
      'drag',
      (
        _pointer: Phaser.Input.Pointer,
        obj: Phaser.GameObjects.GameObject,
        dragX: number,
        dragY: number
      ) => {
        if (this.screen !== 'playing') return;
        const tile = obj.getData('tile') as TileItem | undefined;
        if (!tile || !tile.isDragging) return;

        tile.container.setPosition(dragX, dragY);
        const nearSlot = this.findNearestSlot(dragX, dragY);
        for (let i = 0; i < 3; i++) {
          this.drawMoldSlot(i, i === nearSlot);
        }
      }
    );

    this.input.on(
      'dragend',
      (_pointer: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => {
        const tile = obj.getData('tile') as TileItem | undefined;
        if (!tile || !tile.isDragging) return;
        tile.isDragging = false;
        tile.container.setDepth(22);
        this.tweens.add({
          targets: tile.container,
          scaleX: 1,
          scaleY: 1,
          duration: 90,
        });
        for (let i = 0; i < 3; i++) this.drawMoldSlot(i, false);

        if (this.screen !== 'playing' || this.orderTransitioning) {
          this.layoutAllTiles();
          return;
        }

        const movedDist = Phaser.Math.Distance.Between(
          tile.dragStartX,
          tile.dragStartY,
          tile.container.x,
          tile.container.y
        );

        // Treat tiny movement as a friendly click/tap!
        if (movedDist < 12) {
          this.handleTileTap(tile);
          return;
        }

        const dropSlot = this.findNearestSlot(tile.container.x, tile.container.y);
        if (dropSlot !== null) {
          this.placeTileInSlot(tile, dropSlot);
        } else {
          // Returned to tray
          if (tile.slotIndex !== null) {
            this.slotTiles[tile.slotIndex] = null;
            tile.slotIndex = null;
            this.audio.playFlourPuff();
            this.layoutAllTiles();
            this.evaluateMold();
          } else {
            this.tweens.add({
              targets: tile.container,
              x: tile.homeX,
              y: tile.homeY,
              duration: 180,
              ease: 'Back.easeOut',
            });
          }
        }
      }
    );
  }

  private setupKeyboardListeners(): void {
    this.keyHandler = (ev: KeyboardEvent) => {
      if (this.screen === 'title') {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          this.startFromExternal();
        }
        return;
      }
      if (this.screen !== 'playing' || this.orderTransitioning) return;

      const k = ev.key.toLowerCase();
      if (k === 'backspace') {
        ev.preventDefault();
        for (let i = 2; i >= 0; i--) {
          if (this.slotTiles[i]) {
            this.removeTileFromSlot(i);
            break;
          }
        }
        return;
      }
      if (k === 'escape') {
        this.clearAllSlots(true);
        return;
      }
      if (/^[a-z]$/.test(k)) {
        const match = this.trayTiles.find((t) => t.slotIndex === null && t.letter === k);
        if (match) {
          this.audio.unlockAndStartBgm();
          this.handleTileTap(match);
        }
      }
    };
    window.addEventListener('keydown', this.keyHandler);
  }

  private findNearestSlot(x: number, y: number): number | null {
    const maxDist = this.layout.slotSize * 0.92;
    let bestIdx: number | null = null;
    let bestD = maxDist;
    for (let i = 0; i < 3; i++) {
      const z = this.moldSlotZones[i];
      const d = Phaser.Math.Distance.Between(x, y, z.x, z.y);
      if (d < bestD) {
        bestD = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  private handleTileTap(tile: TileItem): void {
    if (tile.slotIndex !== null) {
      // Tapping a slotted tile returns it to the tray
      this.removeTileFromSlot(tile.slotIndex);
      return;
    }

    // Smart placement for K–G1 learners:
    // Vowels go straight to middle slot (1); consonants fill slot 0 then slot 2 (or swap slot 0/2)
    if (tile.isVowel) {
      this.placeTileInSlot(tile, 1);
    } else {
      if (!this.slotTiles[0]) {
        this.placeTileInSlot(tile, 0);
      } else if (!this.slotTiles[2]) {
        this.placeTileInSlot(tile, 2);
      } else {
        // Both consonant slots full: swap whichever slot does NOT match the current order, or slot 0
        const swapIdx =
          this.slotTiles[0]?.letter !== this.currentOrder.onset
            ? 0
            : this.slotTiles[2]?.letter !== this.currentOrder.coda
              ? 2
              : 0;
        this.placeTileInSlot(tile, swapIdx);
      }
    }
  }

  private removeTileFromSlot(slotIdx: number): void {
    const existing = this.slotTiles[slotIdx];
    if (!existing) return;
    this.slotTiles[slotIdx] = null;
    existing.slotIndex = null;
    this.audio.playTilePickup();
    this.layoutAllTiles();
    this.evaluateMold();
  }

  private placeTileInSlot(tile: TileItem, targetSlot: number): void {
    const prevSlot = tile.slotIndex;
    const occupant = this.slotTiles[targetSlot];

    // If moving from one slot to another, swap cleanly
    if (prevSlot !== null && prevSlot !== targetSlot) {
      this.slotTiles[prevSlot] = occupant;
      if (occupant) occupant.slotIndex = prevSlot;
    } else if (occupant && occupant !== tile) {
      // Bump previous occupant back to tray
      occupant.slotIndex = null;
    }

    this.slotTiles[targetSlot] = tile;
    tile.slotIndex = targetSlot;

    this.audio.playTileSnap(targetSlot);
    const z = this.moldSlotZones[targetSlot];
    this.spawnFlourPuff(z.x, z.y, 6);
    this.layoutAllTiles();

    // Bouncy pop on the newly snapped tile
    tile.container.setScale(1.18, 0.86);
    this.tweens.add({
      targets: tile.container,
      scaleX: 1,
      scaleY: 1,
      duration: 210,
      ease: 'Elastic.easeOut',
    });

    this.evaluateMold();
  }

  public clearAllSlots(withAudio = true): void {
    let hadAny = false;
    for (let i = 0; i < 3; i++) {
      if (this.slotTiles[i]) {
        this.slotTiles[i]!.slotIndex = null;
        this.slotTiles[i] = null;
        hadAny = true;
      }
    }
    if (hadAny && withAudio) {
      this.audio.playFlourPuff();
      this.spawnFlourPuff(this.layout.sheetX, this.layout.moldY, 10);
    }
    this.layoutAllTiles();
    this.evaluateMold();
  }

  private evaluateMold(): void {
    const s0 = this.slotTiles[0]?.letter ?? null;
    const s1 = this.slotTiles[1]?.letter ?? null;
    const s2 = this.slotTiles[2]?.letter ?? null;

    if (!s0 || !s1 || !s2) {
      this.lastBakedWord = null;
      this.lastBakedValid = false;
      this.bakedCookie.setVisible(false);
      this.bakedGlow.setAlpha(0);
      this.bakedWordRibbon.setVisible(false);
      this.emptyPromptText.setVisible(true);
      return;
    }

    const word = `${s0}${s1}${s2}`;
    const entry = lookupCvcWord(word);
    this.lastBakedWord = word;
    this.emptyPromptText.setVisible(false);

    if (!entry) {
      // Invalid 3-letter combo: harmless gentle wobble & flour puff
      this.lastBakedValid = false;
      this.bakedCookie.setVisible(false);
      this.bakedGlow.setAlpha(0);
      this.bakedWordText.setText(`${s0} · ${s1} · ${s2}  —  try another!`);
      this.redrawWordRibbon();
      this.bakedWordRibbon.setVisible(true);
      this.audio.playInvalidFizzle();
      this.pulseChefCat('thinking', 900);

      for (let i = 0; i < 3; i++) {
        const t = this.slotTiles[i];
        if (!t) continue;
        const baseX = this.moldSlotZones[i].x;
        this.tweens.add({
          targets: t.container,
          x: baseX + 6,
          duration: 55,
          yoyo: true,
          repeat: 2,
          onComplete: () => t.container.setX(baseX),
        });
      }
      this.spawnFlourPuff(this.layout.sheetX, this.layout.cookieY, 7);
      return;
    }

    // REAL CVC WORD! Live-bake the illustrated treat!
    this.lastBakedValid = true;
    const texKey = getCookieTextureKey(entry.word);
    this.bakedCookie
      .setTexture(texKey)
      .setVisible(true)
      .setPosition(this.layout.sheetX, this.layout.cookieY)
      .setAlpha(1);

    // Pop animation (squash & stretch)
    const targetScaleX = this.layout.cookieSize / 256;
    const targetScaleY = this.layout.cookieSize / 256;
    this.bakedCookie.setScale(targetScaleX * 0.35, targetScaleY * 0.35);
    this.tweens.add({
      targets: this.bakedCookie,
      scaleX: targetScaleX,
      scaleY: targetScaleY,
      duration: 320,
      ease: 'Back.easeOut',
    });

    // Sequential phonics bounce across the 3 tiles (onset -> vowel -> coda)
    for (let i = 0; i < 3; i++) {
      const t = this.slotTiles[i];
      if (!t) continue;
      this.tweens.add({
        targets: t.container,
        y: this.moldSlotZones[i].y - 10,
        duration: 120,
        delay: i * 65,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
    }

    // Word ribbon
    this.bakedWordText.setText(`${s0} · ${s1} · ${s2}  =  ${entry.word}!`);
    this.redrawWordRibbon();
    this.bakedWordRibbon.setVisible(true);

    // Flour puffs + dancing star sparkles
    this.spawnFlourPuff(this.layout.sheetX, this.layout.cookieY, 12);
    this.spawnStarSparkles(this.layout.sheetX, this.layout.cookieY, 10);

    // Check if it matches the current Picture Order!
    if (entry.word === this.currentOrder.word) {
      this.completeCurrentOrder(entry);
    } else {
      // Valid discovery word! Reward with cheerful chime & small bonus points
      this.audio.playValidWord();
      this.score += 10;
      this.updateHudTexts();
      this.bakedGlow.setAlpha(0.45);
      this.pulseChefCat('happy', 650);
    }
  }

  private completeCurrentOrder(entry: CvcWordEntry): void {
    this.orderTransitioning = true;
    this.ordersCompleted += 1;
    this.streak += 1;
    if (this.streak > this.bestStreak) this.bestStreak = this.streak;

    const wasGolden = this.goldenBonusActive;
    const pts = wasGolden ? 200 : 100 + Math.min(this.streak * 15, 75);
    this.score += pts;

    if (wasGolden) {
      this.goldenTreatsBaked += 1;
      this.audio.playGoldenFanfare();
      this.spawnStarSparkles(this.layout.sheetX, this.layout.cookieY, 22);
      this.endGoldenBonus();
    } else {
      this.audio.playOrderComplete();
      this.spawnStarSparkles(this.layout.sheetX, this.layout.cookieY, 16);
    }

    this.pulseChefCat('happy', 1300);
    this.updateHudTexts();

    // Persist progress
    void saveState<PersistedStats>(STORAGE_KEY, {
      bestScore: this.score,
      bestStreak: this.bestStreak,
      totalBaked: this.ordersCompleted,
    });

    // Warm golden glow around the finished treat
    this.bakedGlow.setAlpha(0.95);
    this.tweens.add({
      targets: this.bakedGlow,
      angle: 90,
      duration: 700,
      ease: 'Sine.easeInOut',
    });

    // Floating +score callout
    const bonusText = this.add
      .text(
        this.layout.sheetX,
        this.layout.cookieY - this.layout.cookieSize * 0.45,
        wasGolden ? `★ GOLDEN +${pts}! ★` : `+${pts} Sweet!`,
        {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: this.layout.compact ? '22px' : '28px',
          color: wasGolden ? '#d47c08' : '#3a8a6f',
          stroke: '#fffaf0',
          strokeThickness: 6,
        }
      )
      .setOrigin(0.5)
      .setDepth(45);

    this.tweens.add({
      targets: bonusText,
      y: bonusText.y - 44,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => bonusText.destroy(),
    });

    // After a joyful beat, slide the finished treat smoothly into the Bakery Box!
    this.time.delayedCall(620, () => {
      const flying = this.add
        .image(this.layout.sheetX, this.layout.cookieY, getCookieTextureKey(entry.word))
        .setDisplaySize(this.layout.cookieSize, this.layout.cookieSize)
        .setDepth(40);

      this.bakedCookie.setVisible(false);
      this.bakedGlow.setAlpha(0);

      this.tweens.add({
        targets: flying,
        x: this.layout.rightX,
        y: this.layout.boxY - 14,
        scaleX: 0.22,
        scaleY: 0.22,
        angle: 18,
        duration: 460,
        ease: 'Cubic.easeInOut',
        onComplete: () => {
          flying.destroy();
          this.spawnStarSparkles(this.layout.rightX, this.layout.boxY - 12, 10);
          // Bounce the bakery box!
          const baseScale = this.bakeryBox.scaleX;
          this.tweens.add({
            targets: this.bakeryBox,
            scaleX: baseScale * 1.12,
            scaleY: baseScale * 0.9,
            duration: 120,
            yoyo: true,
            ease: 'Quad.easeOut',
          });
          this.boxCountText.setText(`${this.ordersCompleted}`);
          this.advanceToNextOrder(wasGolden);
        },
      });
    });
  }

  private advanceToNextOrder(justFinishedGolden: boolean): void {
    const prevWord = this.currentOrder.word;
    this.currentOrder = pickNextOrder(prevWord, this.orderHistory);
    this.orderHistory.push(this.currentOrder.word);
    this.hintLevel = 0;

    // Trigger Golden Cookie Bonus Round every STREAK_FOR_GOLDEN orders!
    if (!justFinishedGolden && this.streak > 0 && this.streak % STREAK_FOR_GOLDEN === 0) {
      this.startGoldenBonus();
    }

    // Keep the previous tiles in the mold when the next order is a 1-letter swap
    // so the player can literally swap ONE wooden tile to transform the treat!
    const isOneLetterSwap =
      (prevWord[0] === this.currentOrder.word[0] ? 1 : 0) +
        (prevWord[1] === this.currentOrder.word[1] ? 1 : 0) +
        (prevWord[2] === this.currentOrder.word[2] ? 1 : 0) ===
      2;

    this.rebuildTileTray(!isOneLetterSwap);
    this.refreshOrderCard();
    this.orderTransitioning = false;

    // Pop in the new Order Card
    this.orderCard.setScale(0.84);
    this.tweens.add({
      targets: this.orderCard,
      scaleX: 1,
      scaleY: 1,
      duration: 260,
      ease: 'Back.easeOut',
    });

    if (isOneLetterSwap) {
      // Keep the previous baked treat visible until they swap a letter!
      const prevKey = getCookieTextureKey(prevWord);
      this.bakedCookie
        .setTexture(prevKey)
        .setVisible(true)
        .setDisplaySize(this.layout.cookieSize, this.layout.cookieSize);
      this.bakedWordText.setText(`Swap 1 tile from "${prevWord}"!`);
      this.redrawWordRibbon();
      this.bakedWordRibbon.setVisible(true);
      this.emptyPromptText.setVisible(false);
    } else {
      this.evaluateMold();
    }
  }

  private startGoldenBonus(): void {
    this.goldenBonusActive = true;
    this.goldenTimer = GOLDEN_DURATION_SEC;
    this.goldenBanner.setVisible(true);
    this.goldenTintOverlay.setAlpha(0.14);
    this.audio.playGoldenFanfare();
    this.spawnStarSparkles(this.layout.w * 0.5, this.layout.stageTop + 40, 20);
    this.updateHudTexts();
  }

  private endGoldenBonus(): void {
    this.goldenBonusActive = false;
    this.goldenTimer = 0;
    this.goldenBanner.setVisible(false);
    this.goldenTintOverlay.setAlpha(0);
    this.redrawOrderCardFrame();
    this.redrawGoldenBar();
    this.updateHudTexts();
  }

  private refreshOrderCard(): void {
    this.orderCookieImg.setTexture(getCookieTextureKey(this.currentOrder.word));
    this.orderHeaderText.setText(this.goldenBonusActive ? '★ GOLDEN ★' : 'ORDER');
    this.orderHeaderText.setColor(this.goldenBonusActive ? '#b56c0a' : '#6b3928');
    this.redrawOrderCardFrame();
    this.updateOrderHintDisplay();
  }

  public triggerHint(): void {
    if (this.screen !== 'playing' || this.orderTransitioning) return;
    this.audio.unlockAndStartBgm();
    this.audio.playUiClick();
    this.hintLevel = Math.min(3, this.hintLevel + 1);
    this.updateOrderHintDisplay();
    this.pulseChefCat('thinking', 600);
    this.spawnStarSparkles(this.layout.orderX, this.layout.orderY + this.layout.orderH * 0.3, 6);
  }

  private updateOrderHintDisplay(): void {
    const w = this.currentOrder.word;
    // Reveal middle short vowel first (pedagogical K–G1 scaffold!), then onset, then full word
    const c0 = this.hintLevel >= 2 ? w[0] : '_';
    const c1 = this.hintLevel >= 1 ? w[1] : '_';
    const c2 = this.hintLevel >= 3 ? w[2] : '_';
    this.orderHintText.setText(`${c0}  ${c1}  ${c2}`);
  }

  private updateHudTexts(): void {
    this.ordersHudText.setText(`Orders: ${this.ordersCompleted}`);
    if (this.goldenBonusActive) {
      this.streakHudText.setText(`★ Bonus ${Math.ceil(this.goldenTimer)}s`);
      this.streakHudText.setColor('#c97a0c');
    } else {
      const mod = this.streak % STREAK_FOR_GOLDEN;
      this.streakHudText.setText(`Streak: ${mod}/${STREAK_FOR_GOLDEN}`);
      this.streakHudText.setColor('#c46a22');
    }
    this.scoreHudText.setText(`Score: ${this.score}`);
  }

  private pulseChefCat(mood: 'idle' | 'happy' | 'thinking', durationMs: number): void {
    this.catMood = mood;
    const frame = mood === 'happy' ? 1 : mood === 'thinking' ? 2 : 0;
    this.chefCat.setFrame(frame);
    this.tweens.add({
      targets: this.chefCat,
      y: this.layout.catY - 8,
      duration: 140,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
    if (mood !== 'idle') {
      this.time.delayedCall(durationMs, () => {
        if (this.catMood === mood) {
          this.catMood = 'idle';
          this.chefCat.setFrame(0);
        }
      });
    }
  }

  private spawnFlourPuff(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 18 + Math.random() * 44;
      const p = this.add
        .image(x + (Math.random() - 0.5) * 14, y + (Math.random() - 0.5) * 14, 'fx_flour')
        .setDepth(32)
        .setScale(0.28 + Math.random() * 0.35)
        .setAlpha(0.88);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 10,
        scaleX: p.scaleX * 1.6,
        scaleY: p.scaleY * 1.6,
        alpha: 0,
        duration: 420 + Math.random() * 180,
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private spawnStarSparkles(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 28 + Math.random() * 76;
      const key = i % 2 === 0 ? 'fx_star' : 'fx_sparkle';
      const p = this.add
        .image(x, y, key)
        .setDepth(38)
        .setScale(0.25 + Math.random() * 0.38)
        .setAlpha(1);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 16,
        angle: (Math.random() - 0.5) * 240,
        scaleX: 0.05,
        scaleY: 0.05,
        alpha: 0,
        duration: 540 + Math.random() * 260,
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.stepSimulation(dt);
  }

  private stepSimulation(dt: number): void {
    this.simTime += dt;

    // Gentle living bakery animation (Chef Cat subtle idle breathing + golden glow pulse)
    if (this.chefCat && this.catMood === 'idle') {
      const baseScale = this.layout.compact ? 0.44 : 0.66;
      this.chefCat.setScale(
        baseScale,
        baseScale * (1 + Math.sin(this.simTime * 2.4) * 0.018)
      );
    }

    if (this.goldenBonusActive && this.screen === 'playing' && !this.orderTransitioning) {
      this.goldenTimer = Math.max(0, this.goldenTimer - dt);
      this.redrawGoldenBar();
      this.updateHudTexts();
      this.goldenTintOverlay.setAlpha(0.11 + Math.sin(this.simTime * 4) * 0.04);
      if (this.goldenTimer <= 0) {
        this.endGoldenBonus();
      }
    }
  }

  /** Helper for deterministic playtests & debugging: place a 3-letter word into the mold */
  public placeWordProgrammatically(word: string): void {
    if (this.screen !== 'playing') this.startFromExternal();
    if (this.orderTransitioning || word.length !== 3) return;
    this.clearAllSlots(false);
    const chars = word.toLowerCase().split('');
    for (let i = 0; i < 3; i++) {
      const ch = chars[i];
      let tile = this.trayTiles.find((t) => t.slotIndex === null && t.letter === ch);
      if (!tile) {
        tile = this.createTileItem(ch, isShortVowel(ch));
        this.trayTiles.push(tile);
      }
      this.placeTileInSlot(tile, i);
    }
  }

  public getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      ordersCompleted: this.ordersCompleted,
      streak: this.streak,
      bestStreak: this.bestStreak,
      targetWord: this.currentOrder?.word ?? '',
      slots: this.slotTiles.map((t) => t?.letter ?? null),
      lastBakedWord: this.lastBakedWord,
      lastBakedValid: this.lastBakedValid,
      goldenBonusActive: this.goldenBonusActive,
      goldenTimer: Number(this.goldenTimer.toFixed(2)),
      goldenTreatsBaked: this.goldenTreatsBaked,
      hintLevel: this.hintLevel,
      muted: this.audio?.isMuted() ?? false,
      player: {
        x: Math.round(this.chefCat?.x ?? 0),
        y: Math.round(this.chefCat?.y ?? 0),
        mood: this.catMood,
      },
    };
  }

  private registerWindowHandle(): void {
    const scene = this;
    window.game = {
      get state(): GameStateSnapshot {
        return scene.getStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause(): void {
        scene.scene.pause();
      },
      resume(): void {
        scene.scene.resume();
      },
      placeWord(word: string): void {
        scene.placeWordProgrammatically(word);
      },
      clearSlots(): void {
        scene.clearAllSlots(false);
      },
      triggerHint(): void {
        scene.triggerHint();
      },
    };
  }
}
