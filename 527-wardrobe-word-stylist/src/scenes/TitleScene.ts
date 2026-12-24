import Phaser from 'phaser';
import { CATEGORY_ORDER, CATEGORY_META } from '../types';
import { SHOWS } from '../data/costumes';
import { wardrobeAudio } from '../audio';
import { getCachedSave } from '../storage';
import { patchGameState } from '../gameState';

export class TitleScene extends Phaser.Scene {
  private selectedShow = 0;
  private starting = false;
  private rootContainer?: Phaser.GameObjects.Container;
  private onResizeBound?: () => void;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(data?: { showIndex?: number }): void {
    this.starting = false;
    if (typeof data?.showIndex === 'number') {
      this.selectedShow = Phaser.Math.Clamp(data.showIndex, 0, SHOWS.length - 1);
    }
  }

  public create(): void {
    patchGameState({
      screen: 'title',
      showIndex: this.selectedShow,
      costumeIndex: 0,
      costumeSolved: false,
    });

    this.buildLayout();

    this.onResizeBound = () => {
      if (!this.scene.isActive('TitleScene')) return;
      this.buildLayout();
    };
    this.scale.on('resize', this.onResizeBound);

    this.input.keyboard?.on('keydown-ENTER', () => this.beginShow());
    this.input.keyboard?.on('keydown-SPACE', () => this.beginShow());

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      this.input.keyboard?.removeAllListeners();
    });
  }

  private buildLayout(): void {
    this.rootContainer?.destroy(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 500 || w < 720;

    const root = this.add.container(0, 0);
    this.rootContainer = root;

    // 1. Live animated backstage room backdrop (cover-scaled)
    const bg = this.add.image(w / 2, h / 2, 'backstage_room');
    const bgScale = Math.max(w / bg.width, h / bg.height);
    bg.setScale(bgScale);
    root.add(bg);

    // Subtle warm vignette overlay so marquee stands out crisply
    const vignette = this.add.rectangle(w / 2, h / 2, w, h, 0x160a08, 0.42);
    root.add(vignette);

    // Warm stage spotlight cone over left mannequin
    const spotX = compact ? w * 0.14 : w * 0.17;
    const spotGfx = this.add.graphics();
    spotGfx.fillStyle(0xffe7a8, 0.14);
    spotGfx.fillTriangle(spotX, 0, spotX - w * 0.14, h, spotX + w * 0.14, h);
    root.add(spotGfx);

    // Animated preview mannequin + crimson cloak on the left
    const manScale = Math.min((h * 0.62) / 420, (w * 0.17) / 128);
    const mannequin = this.add
      .image(spotX, h * 0.62, 'mannequin_base')
      .setScale(manScale)
      .setOrigin(0.5, 0.5);
    root.add(mannequin);

    const cloak = this.add
      .image(spotX, h * 0.495, 'costume_cloak')
      .setScale(manScale * 0.64)
      .setTint(0xc84b61)
      .setOrigin(0.5, 0.32);
    root.add(cloak);

    this.tweens.add({
      targets: [mannequin, cloak],
      y: '+=5',
      duration: 2100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Ornate Hint Mirror on the right
    const mirrorX = compact ? w * 0.86 : w * 0.83;
    const mirrorScale = Math.min((h * 0.46) / 360, (w * 0.18) / 256);
    const mirror = this.add
      .image(mirrorX, h * 0.64, 'hint_mirror')
      .setScale(mirrorScale)
      .setOrigin(0.5, 0.5);
    root.add(mirror);

    // Mute button top-right
    this.createMuteButton(root, w - 44, 28);

    // Center Marquee Card
    const cardW = Math.min(w * (compact ? 0.72 : 0.56), 660);
    const cardH = Math.min(h * (compact ? 0.86 : 0.68), 445);
    const cx = w / 2;
    const cy = h / 2 + (compact ? 4 : 6);

    const cardShadow = this.add
      .rectangle(cx + 4, cy + 6, cardW, cardH, 0x0b0504, 0.55)
      .setOrigin(0.5);
    root.add(cardShadow);

    const cardBg = this.add.graphics();
    cardBg.fillStyle(0x2d1814, 0.94);
    cardBg.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
    cardBg.lineStyle(3, 0xd9a84e, 1);
    cardBg.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
    cardBg.lineStyle(1, 0x8c622b, 0.7);
    cardBg.strokeRoundedRect(cx - cardW / 2 + 7, cy - cardH / 2 + 7, cardW - 14, cardH - 14, 13);
    root.add(cardBg);

    // Eyebrow badge
    const topY = cy - cardH / 2;
    const eyebrow = this.add
      .text(cx, topY + (compact ? 22 : 30), 'BACKSTAGE GRAMMAR THEATER • GRADES 4–5', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '11px' : '13px',
        color: '#e8c474',
        letterSpacing: 1.5,
      })
      .setOrigin(0.5);
    root.add(eyebrow);

    // Main Title
    const titleSize = compact ? Math.max(24, Math.min(34, cardW * 0.065)) : Math.min(44, cardW * 0.072);
    const title = this.add
      .text(cx, topY + (compact ? 52 : 72), 'Wardrobe Word Stylist', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: `${Math.round(titleSize)}px`,
        color: '#fff4d6',
        stroke: '#3a1a10',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    root.add(title);

    // Subtitle
    const subtitle = this.add
      .text(
        cx,
        topY + (compact ? 82 : 112),
        'Slide adjective tags onto the hanger rail in Royal Order to dress the mannequin!',
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '12px' : '15px',
          color: '#edd9b7',
          align: 'center',
          wordWrap: { width: cardW - 48 },
        },
      )
      .setOrigin(0.5);
    root.add(subtitle);

    // 7-Peg Royal Order Preview Strip
    const pegY = topY + (compact ? 120 : 162);
    const pegGap = compact ? 4 : 6;
    const totalPegW = cardW - 44;
    const pegW = (totalPegW - pegGap * 6) / 7;
    const pegH = compact ? 28 : 34;
    const pegStartX = cx - totalPegW / 2 + pegW / 2;

    CATEGORY_ORDER.forEach((cat, idx) => {
      const meta = CATEGORY_META[cat];
      const px = pegStartX + idx * (pegW + pegGap);
      const pill = this.add.graphics();
      pill.fillStyle(meta.colorNum, 1);
      pill.fillRoundedRect(px - pegW / 2, pegY - pegH / 2, pegW, pegH, 7);
      pill.lineStyle(1.5, 0xfff3d4, 0.65);
      pill.strokeRoundedRect(px - pegW / 2, pegY - pegH / 2, pegW, pegH, 7);
      root.add(pill);

      const label = this.add
        .text(px, pegY, compact ? meta.shortLabel : meta.label, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '10px' : '12px',
          color: '#ffffff',
          stroke: '#1a0c09',
          strokeThickness: 2,
        })
        .setOrigin(0.5);
      root.add(label);
    });

    // Show Selector Pills
    const save = getCachedSave();
    const showRowY = topY + (compact ? 174 : 238);
    const showLabel = this.add
      .text(cx, showRowY - (compact ? 26 : 34), 'Choose Tonight’s Show:', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '12px' : '14px',
        color: '#e6c88a',
      })
      .setOrigin(0.5);
    root.add(showLabel);

    const pillGap = 10;
    const pillW = (cardW - 56 - pillGap * 2) / 3;
    const pillH = compact ? 54 : 72;
    const pillStartX = cx - (cardW - 56) / 2 + pillW / 2;

    SHOWS.forEach((show, idx) => {
      const px = pillStartX + idx * (pillW + pillGap);
      const isSelected = idx === this.selectedShow;
      const earnedStars = save.bestStarsByShow[show.id] ?? 0;

      const btn = this.add.container(px, showRowY + (compact ? 8 : 14));
      const g = this.add.graphics();
      g.fillStyle(isSelected ? 0x5c2724 : 0x3b221c, 1);
      g.fillRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 10);
      g.lineStyle(isSelected ? 2.5 : 1.5, isSelected ? 0xf2c45a : 0x8a6443, 1);
      g.strokeRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 10);

      const t1 = this.add
        .text(0, compact ? -13 : -17, `Show ${idx + 1}`, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: compact ? '13px' : '16px',
          color: isSelected ? '#ffe599' : '#e6cfb0',
        })
        .setOrigin(0.5);

      const shortTitle = show.title.replace(/^The /, '');
      const t2 = this.add
        .text(0, compact ? 3 : 3, shortTitle, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '10px' : '11px',
          color: '#f2e2c7',
          align: 'center',
          wordWrap: { width: pillW - 10 },
        })
        .setOrigin(0.5);

      const starStr = earnedStars > 0 ? '★'.repeat(earnedStars) + '☆'.repeat(3 - earnedStars) : '☆☆☆';
      const t3 = this.add
        .text(0, compact ? 18 : 23, starStr, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '11px' : '13px',
          color: earnedStars > 0 ? '#f5c84c' : '#8a7258',
        })
        .setOrigin(0.5);

      btn.add([g, t1, t2, t3]);
      btn.setSize(pillW, pillH);
      btn.setInteractive({ useHandCursor: true });
      btn.on('pointerdown', () => {
        wardrobeAudio.unlockAndStartBgm();
        wardrobeAudio.play('tag_click', { rate: 1.05 });
        this.selectedShow = idx;
        this.buildLayout();
      });
      root.add(btn);
    });

    // Primary Start CTA Button
    const ctaY = cy + cardH / 2 - (compact ? 42 : 58);
    const ctaW = Math.min(260, cardW - 60);
    const ctaH = compact ? 44 : 52;
    const cta = this.add.container(cx, ctaY);

    const ctaG = this.add.graphics();
    const drawCta = (hover: boolean) => {
      ctaG.clear();
      ctaG.fillStyle(hover ? 0xf2c55c : 0xdba53b, 1);
      ctaG.fillRoundedRect(-ctaW / 2, -ctaH / 2, ctaW, ctaH, 12);
      ctaG.lineStyle(2.5, 0xfff4cf, 0.9);
      ctaG.strokeRoundedRect(-ctaW / 2, -ctaH / 2, ctaW, ctaH, 12);
    };
    drawCta(false);

    const ctaLabel = this.add
      .text(0, 0, 'Open Backstage', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: compact ? '20px' : '24px',
        color: '#2b1209',
      })
      .setOrigin(0.5);

    cta.add([ctaG, ctaLabel]);
    cta.setSize(ctaW, ctaH);
    cta.setInteractive({ useHandCursor: true });
    cta.on('pointerover', () => {
      drawCta(true);
      cta.setScale(1.03);
    });
    cta.on('pointerout', () => {
      drawCta(false);
      cta.setScale(1);
    });
    cta.on('pointerdown', () => {
      this.beginShow();
    });
    root.add(cta);

    // High score caption
    if (save.highScore > 0) {
      const hs = this.add
        .text(cx, ctaY + ctaH / 2 + (compact ? 11 : 15), `Best Show Score: ${save.highScore}`, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '12px',
          color: '#d9bc8b',
        })
        .setOrigin(0.5);
      root.add(hs);
    }
  }

  private createMuteButton(parent: Phaser.GameObjects.Container, x: number, y: number): void {
    const btn = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(0x2d1814, 0.9);
    bg.fillRoundedRect(-32, -18, 64, 36, 9);
    bg.lineStyle(1.5, 0xd9a84e, 0.9);
    bg.strokeRoundedRect(-32, -18, 64, 36, 9);
    const txt = this.add
      .text(0, 0, wardrobeAudio.isMuted() ? '♪ Off' : '♪ On', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#fff1d0',
      })
      .setOrigin(0.5);
    btn.add([bg, txt]);
    btn.setSize(64, 36);
    btn.setInteractive({ useHandCursor: true });
    btn.on('pointerdown', () => {
      const muted = wardrobeAudio.toggleMute();
      txt.setText(muted ? '♪ Off' : '♪ On');
    });
    parent.add(btn);
  }

  public beginShow(overrideIndex?: number): void {
    if (this.starting) return;
    this.starting = true;
    const idx = typeof overrideIndex === 'number' ? overrideIndex : this.selectedShow;
    wardrobeAudio.unlockAndStartBgm();
    wardrobeAudio.play('curtain_swoosh', { volume: 0.7 });
    this.scene.start('WardrobeScene', { showIndex: Phaser.Math.Clamp(idx, 0, SHOWS.length - 1) });
  }
}
