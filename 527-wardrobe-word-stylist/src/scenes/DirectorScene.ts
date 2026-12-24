import Phaser from 'phaser';
import { ShowRunResult } from '../types';
import { SHOWS } from '../data/costumes';
import { wardrobeAudio } from '../audio';
import { getCachedSave, recordShowCompletion } from '../storage';
import { patchGameState } from '../gameState';

export class DirectorScene extends Phaser.Scene {
  private result!: ShowRunResult;
  private rootContainer?: Phaser.GameObjects.Container;
  private onResizeBound?: () => void;

  constructor() {
    super({ key: 'DirectorScene' });
  }

  public init(data?: Partial<ShowRunResult>): void {
    const fallbackShow = SHOWS[0];
    this.result = {
      showIndex: typeof data?.showIndex === 'number' ? data.showIndex : 0,
      showTitle: data?.showTitle ?? fallbackShow.title,
      records: Array.isArray(data?.records) ? data.records : [],
      totalScore: typeof data?.totalScore === 'number' ? data.totalScore : 0,
      firstTryCount: typeof data?.firstTryCount === 'number' ? data.firstTryCount : 0,
      totalHintsUsed: typeof data?.totalHintsUsed === 'number' ? data.totalHintsUsed : 0,
      stars: data?.stars === 1 || data?.stars === 2 || data?.stars === 3 ? data.stars : 2,
    };
  }

  public create(): void {
    const show = SHOWS[this.result.showIndex] ?? SHOWS[0];
    recordShowCompletion(show.id, this.result.totalScore, this.result.stars).catch(() => null);

    patchGameState({
      screen: 'gameover',
      score: this.result.totalScore,
      stars: this.result.stars,
      showIndex: this.result.showIndex,
      costumeIndex: this.result.records.length,
      costumeSolved: true,
      hintsUsed: this.result.totalHintsUsed,
      firstTryCount: this.result.firstTryCount,
    });

    wardrobeAudio.play('director_stamp', { volume: 0.8 });
    this.time.delayedCall(260, () => {
      if (this.scene.isActive('DirectorScene') && this.result.stars >= 2) {
        wardrobeAudio.play('applause', { volume: 0.65 });
      }
    });

    this.buildLayout();

    this.onResizeBound = () => {
      if (!this.scene.isActive('DirectorScene')) return;
      this.buildLayout();
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
    });
  }

  private getDirectorReview(): { frame: number; headline: string; quote: string } {
    if (this.result.stars === 3) {
      return {
        frame: 2, // Delighted clapping
        headline: 'OPENING-NIGHT TRIUMPH!',
        quote:
          '"Magnificent! Every single costume rack sings in flawless Royal Order. The critics will adore us!"',
      };
    }
    if (this.result.stars === 2) {
      return {
        frame: 1, // Warm approving smile
        headline: 'SPLENDID DRESS REHEARSAL!',
        quote:
          '"Well styled, my dear! Only a few tiny tag tangles backstage—you are nearly ready for the grand premiere!"',
      };
    }
    return {
      frame: 0, // Skeptical monocle
      headline: 'CURTAIN CALL SAVED!',
      quote:
        '"Hmm! We made it to opening night, though a few hangers rattled! Remember: Opinion first, Material last!"',
    };
  }

  private buildLayout(): void {
    this.rootContainer?.destroy(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 500 || w < 760;

    const root = this.add.container(0, 0);
    this.rootContainer = root;

    // Backstage backdrop
    const bg = this.add.image(w / 2, h / 2, 'backstage_room');
    bg.setScale(Math.max(w / bg.width, h / bg.height));
    root.add(bg);
    root.add(this.add.rectangle(w / 2, h / 2, w, h, 0x160a08, 0.58));

    // Main review board
    const cardW = Math.min(w - 32, 860);
    const cardH = Math.min(h - 28, 590);
    const cx = w / 2;
    const cy = h / 2;

    const panel = this.add.graphics();
    panel.fillStyle(0x2b1713, 0.96);
    panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
    panel.lineStyle(3, 0xdba94b, 1);
    panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
    root.add(panel);

    const review = this.getDirectorReview();
    const topY = cy - cardH / 2;

    // Header
    const header = this.add
      .text(cx, topY + (compact ? 22 : 30), `THEATER DIRECTOR’S REVIEW • ${this.result.showTitle.toUpperCase()}`, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '11px' : '13px',
        color: '#e8c474',
      })
      .setOrigin(0.5);
    root.add(header);

    // Director portrait + speech quote row
    const dirY = topY + (compact ? 84 : 114);
    const portraitX = cx - cardW / 2 + (compact ? 72 : 108);
    const portraitR = compact ? 42 : 56;

    const pFrame = this.add.graphics();
    pFrame.fillStyle(0x47231d, 1);
    pFrame.fillCircle(portraitX, dirY, portraitR + 4);
    pFrame.lineStyle(3, 0xe8b95b, 1);
    pFrame.strokeCircle(portraitX, dirY, portraitR + 4);
    root.add(pFrame);

    const directorImg = this.add
      .image(portraitX, dirY + 4, 'director_sheet', review.frame)
      .setScale((portraitR * 2.15) / 512)
      .setOrigin(0.5, 0.5);
    root.add(directorImg);

    // Stars + Headline + Quote on the right of the portrait
    const textLeft = portraitX + portraitR + 20;
    const textMaxW = cx + cardW / 2 - textLeft - 24;

    const starsStr = '★'.repeat(this.result.stars) + '☆'.repeat(3 - this.result.stars);
    const starsTxt = this.add
      .text(textLeft, dirY - (compact ? 36 : 46), starsStr, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '24px' : '32px',
        color: '#f7c948',
        stroke: '#2b1209',
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5);
    root.add(starsTxt);

    const headTxt = this.add
      .text(textLeft + (compact ? 88 : 118), dirY - (compact ? 35 : 44), review.headline, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: compact ? '18px' : '24px',
        color: '#fff4d6',
      })
      .setOrigin(0, 0.5);
    root.add(headTxt);

    const quoteTxt = this.add
      .text(textLeft, dirY + (compact ? 2 : 6), review.quote, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '12px' : '15px',
        color: '#f2dec0',
        wordWrap: { width: textMaxW },
      })
      .setOrigin(0, 0.5);
    root.add(quoteTxt);

    // Score Stats Bar
    const statsY = topY + (compact ? 148 : 196);
    const statsH = compact ? 36 : 44;
    const statsBg = this.add.graphics();
    statsBg.fillStyle(0x3d221c, 1);
    statsBg.fillRoundedRect(cx - cardW / 2 + 24, statsY - statsH / 2, cardW - 48, statsH, 10);
    statsBg.lineStyle(1.5, 0x9c7244, 0.8);
    statsBg.strokeRoundedRect(cx - cardW / 2 + 24, statsY - statsH / 2, cardW - 48, statsH, 10);
    root.add(statsBg);

    const save = getCachedSave();
    const statItems = [
      `Score: ${this.result.totalScore}`,
      `First-Try: ${this.result.firstTryCount}/${this.result.records.length}`,
      `Mirror Hints: ${this.result.totalHintsUsed}`,
      `Best: ${Math.max(save.highScore, this.result.totalScore)}`,
    ];
    const statStep = (cardW - 48) / statItems.length;
    statItems.forEach((label, i) => {
      const sx = cx - cardW / 2 + 24 + statStep * (i + 0.5);
      root.add(
        this.add
          .text(sx, statsY, label, {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: compact ? '12px' : '15px',
            color: i === 0 ? '#ffe082' : '#f2dfc0',
          })
          .setOrigin(0.5),
      );
    });

    // Completed Costume Rack Summary
    const rackTop = statsY + (compact ? 28 : 38);
    const rackTitle = this.add
      .text(cx - cardW / 2 + 28, rackTop, 'Opening-Night Costume Rack:', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: compact ? '14px' : '17px',
        color: '#e8c474',
      })
      .setOrigin(0, 0.5);
    root.add(rackTitle);

    const listStartY = rackTop + (compact ? 22 : 30);
    const availH = cy + cardH / 2 - (compact ? 64 : 84) - listStartY;
    const rowH = Math.min(compact ? 28 : 42, Math.floor(availH / Math.max(1, this.result.records.length)));

    this.result.records.forEach((rec, i) => {
      const ry = listStartY + i * rowH + rowH / 2;
      const rowG = this.add.graphics();
      rowG.fillStyle(i % 2 === 0 ? 0x381f1a : 0x311b17, 0.9);
      rowG.fillRoundedRect(cx - cardW / 2 + 24, ry - rowH / 2 + 2, cardW - 48, rowH - 4, 7);
      root.add(rowG);

      // Mini tinted garment icon
      const icon = this.add
        .image(cx - cardW / 2 + 48, ry, rec.puzzle.spriteKey)
        .setTint(rec.puzzle.tintColor);
      const maxDim = Math.max(icon.width, icon.height);
      icon.setScale((rowH - 8) / maxDim);
      root.add(icon);

      // Phrase
      const phraseTxt = this.add
        .text(cx - cardW / 2 + 76, ry, `“${rec.phrase}”`, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '12px' : '15px',
          color: '#fff4dc',
        })
        .setOrigin(0, 0.5);
      root.add(phraseTxt);

      // Right badge
      const badgeStr = rec.firstTry ? '★ First Try!' : `✓ ${rec.attempts} tries`;
      const badge = this.add
        .text(cx + cardW / 2 - 36, ry, badgeStr, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '11px' : '13px',
          color: rec.firstTry ? '#f7c948' : '#b7d49c',
        })
        .setOrigin(1, 0.5);
      root.add(badge);
    });

    // Bottom Action Buttons
    const btnY = cy + cardH / 2 - (compact ? 32 : 42);
    const hasNextShow = this.result.showIndex + 1 < SHOWS.length;
    const btnH = compact ? 38 : 44;

    if (hasNextShow) {
      this.createActionButton(root, cx - 125, btnY, 190, btnH, 'Next Show →', 0xdba53b, '#2b1209', () => {
        wardrobeAudio.play('curtain_swoosh');
        this.scene.start('WardrobeScene', { showIndex: this.result.showIndex + 1 });
      });
      this.createActionButton(root, cx + 65, btnY, 150, btnH, 'Replay Show', 0x5c3028, '#fff2d4', () => {
        wardrobeAudio.play('tag_click');
        this.scene.start('WardrobeScene', { showIndex: this.result.showIndex });
      });
      this.createActionButton(root, cx + 215, btnY, 110, btnH, 'Title', 0x45251f, '#e8cfa4', () => {
        wardrobeAudio.play('tag_click');
        this.scene.start('TitleScene', { showIndex: this.result.showIndex });
      });
    } else {
      this.createActionButton(root, cx - 95, btnY, 180, btnH, 'Play Again', 0xdba53b, '#2b1209', () => {
        wardrobeAudio.play('curtain_swoosh');
        this.scene.start('WardrobeScene', { showIndex: 0 });
      });
      this.createActionButton(root, cx + 95, btnY, 150, btnH, 'Title Menu', 0x5c3028, '#fff2d4', () => {
        wardrobeAudio.play('tag_click');
        this.scene.start('TitleScene', { showIndex: 0 });
      });
    }
  }

  private createActionButton(
    parent: Phaser.GameObjects.Container,
    x: number,
    y: number,
    bw: number,
    bh: number,
    label: string,
    fillColor: number,
    textColor: string,
    onClick: () => void,
  ): void {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    const draw = (bright: boolean) => {
      g.clear();
      g.fillStyle(fillColor, bright ? 1 : 0.92);
      g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      g.lineStyle(2, 0xf2cf7e, bright ? 1 : 0.75);
      g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
    };
    draw(false);
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: bh < 42 ? '16px' : '19px',
        color: textColor,
      })
      .setOrigin(0.5);
    c.add([g, txt]);
    c.setSize(bw, bh);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerover', () => {
      draw(true);
      c.setScale(1.03);
    });
    c.on('pointerout', () => {
      draw(false);
      c.setScale(1);
    });
    c.on('pointerdown', onClick);
    parent.add(c);
  }
}
