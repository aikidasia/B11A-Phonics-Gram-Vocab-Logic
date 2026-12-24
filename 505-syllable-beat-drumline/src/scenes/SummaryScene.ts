import Phaser from 'phaser';
import { playCharAnim } from '../animHelper';
import { paradeAudio } from '../audio';
import type { SaveData } from '../types';

interface SummaryData {
  score: number;
  correctCount: number;
  totalWords: number;
  bestStreak: number;
  saveData: SaveData;
}

export class SummaryScene extends Phaser.Scene {
  private bgTile?: Phaser.GameObjects.TileSprite;
  private crowdTile?: Phaser.GameObjects.TileSprite;
  private cardContainer?: Phaser.GameObjects.Container;
  private cardBg?: Phaser.GameObjects.Graphics;
  private titleText?: Phaser.GameObjects.Text;
  private scoreText?: Phaser.GameObjects.Text;
  private statsText?: Phaser.GameObjects.Text;
  private bestText?: Phaser.GameObjects.Text;
  private playAgainBtn?: Phaser.GameObjects.Container;
  private drumMajor?: Phaser.GameObjects.Sprite;

  private summary: SummaryData = {
    score: 0,
    correctCount: 0,
    totalWords: 10,
    bestStreak: 0,
    saveData: { bestScore: 0, bestStreak: 0, paradesCompleted: 0 },
  };
  private restarting = false;
  private scrollX = 0;

  constructor() {
    super('SummaryScene');
  }

  public init(data?: Partial<SummaryData>): void {
    this.restarting = false;
    this.scrollX = 0;
    this.summary = {
      score: data?.score ?? 0,
      correctCount: data?.correctCount ?? 0,
      totalWords: data?.totalWords ?? 10,
      bestStreak: data?.bestStreak ?? 0,
      saveData: data?.saveData ?? { bestScore: 0, bestStreak: 0, paradesCompleted: 0 },
    };
  }

  public create(): void {
    const { width, height } = this.scale;

    paradeAudio.playFanfare();

    this.bgTile = this.add.tileSprite(0, 0, width, height, 'parade_street').setOrigin(0, 0);
    this.crowdTile = this.add
      .tileSprite(0, height, width, height, 'crowd_layer')
      .setOrigin(0, 1)
      .setAlpha(0.55);

    const dmKey = this.textures.exists('drum_major_celebrate__f000')
      ? 'drum_major_celebrate__f000'
      : 'drum_major_static';
    this.drumMajor = this.add.sprite(0, 0, dmKey).setDepth(15);
    playCharAnim(this, this.drumMajor, 'drum_major_march', { speedPxPerSec: 100 });

    this.cardContainer = this.add.container(0, 0).setDepth(20);
    this.cardBg = this.add.graphics();
    this.cardContainer.add(this.cardBg);

    const acc = Math.round((this.summary.correctCount / Math.max(1, this.summary.totalWords)) * 100);
    const headline =
      acc >= 90 ? 'GRAND PARADE CHAMPION!' : acc >= 70 ? 'AWESOME DRUMLINE!' : 'PARADE COMPLETE!';

    this.titleText = this.add
      .text(0, -86, headline, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '36px',
        color: '#ffd95e',
        stroke: '#2b1038',
        strokeThickness: 7,
      })
      .setOrigin(0.5);

    this.scoreText = this.add
      .text(0, -28, `${this.summary.score.toLocaleString()} PTS`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '46px',
        color: '#fff9ea',
        stroke: '#b81d38',
        strokeThickness: 7,
      })
      .setOrigin(0.5);

    this.statsText = this.add
      .text(
        0,
        28,
        `Accuracy: ${this.summary.correctCount}/${this.summary.totalWords} (${acc}%)   •   Best Streak: ${this.summary.bestStreak}`,
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '18px',
          color: '#7ef9a0',
          stroke: '#2b1038',
          strokeThickness: 4,
          align: 'center',
        }
      )
      .setOrigin(0.5);

    this.bestText = this.add
      .text(
        0,
        62,
        `All-Time Best: ${this.summary.saveData.bestScore.toLocaleString()} pts`,
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '15px',
          color: '#ffe484',
          stroke: '#2b1038',
          strokeThickness: 3,
        }
      )
      .setOrigin(0.5);

    this.cardContainer.add([this.titleText, this.scoreText, this.statsText, this.bestText]);

    // Play Again CTA
    this.playAgainBtn = this.add.container(0, 0).setDepth(25);
    const bw = 240;
    const bh = 60;
    const bBg = this.add
      .graphics()
      .fillStyle(0xd92638, 1)
      .fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 18)
      .lineStyle(4, 0xffd95e, 1)
      .strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);
    const bTxt = this.add
      .text(0, 0, 'PLAY AGAIN', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '28px',
        color: '#fff9ea',
        stroke: '#2b1038',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.playAgainBtn.add([bBg, bTxt]);
    this.playAgainBtn.setSize(bw, bh).setInteractive({ useHandCursor: true });
    this.playAgainBtn.on('pointerdown', () => this.playAgain());

    this.input.keyboard?.on('keydown-ENTER', () => this.playAgain());
    this.input.keyboard?.on('keydown-SPACE', () => this.playAgain());

    this.layout(width, height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    this.syncGameHandle();
  }

  private playAgain(): void {
    if (this.restarting) return;
    this.restarting = true;
    paradeAudio.playUi();
    this.scene.start('ParadeScene', { saveData: this.summary.saveData });
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(w: number, h: number): void {
    const compact = h < 460 || w < 640;

    if (this.bgTile) {
      this.bgTile.setSize(w, h);
      const s = Math.max(h / 1024, 0.42);
      this.bgTile.setTileScale(s, s);
    }
    if (this.crowdTile) {
      const cs = Math.max((h * 0.62) / 1024, 0.3);
      this.crowdTile.setPosition(0, h);
      this.crowdTile.setSize(w, h * 0.55);
      this.crowdTile.setTileScale(cs, cs);
    }

    const cardW = Math.min(w - 36, compact ? 500 : 580);
    const cardH = compact ? 190 : 230;
    if (this.cardContainer) {
      this.cardContainer.setPosition(w / 2, h * (compact ? 0.38 : 0.4));
    }
    if (this.cardBg) {
      this.cardBg.clear();
      this.cardBg.fillStyle(0x281340, 0.9);
      this.cardBg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 24);
      this.cardBg.lineStyle(4, 0xffd95e, 1);
      this.cardBg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 24);
    }

    if (this.titleText && this.scoreText && this.statsText && this.bestText) {
      this.titleText.setFontSize(compact ? '26px' : '36px').setY(compact ? -64 : -78);
      this.scoreText.setFontSize(compact ? '34px' : '46px').setY(compact ? -18 : -22);
      this.statsText
        .setFontSize(compact ? '14px' : '18px')
        .setWordWrapWidth(cardW - 32)
        .setY(compact ? 26 : 32);
      this.bestText.setFontSize(compact ? '13px' : '15px').setY(compact ? 58 : 70);
    }

    if (this.playAgainBtn) {
      this.playAgainBtn.setPosition(w / 2, h * (compact ? 0.8 : 0.76));
      this.playAgainBtn.setScale(compact ? 0.88 : 1);
    }

    if (this.drumMajor) {
      const charScale = Phaser.Math.Clamp(h / 740, 0.56, 0.96);
      playCharAnim(this, this.drumMajor, 'drum_major_march', {
        speedPxPerSec: 100,
        scale: charScale,
      });
      this.drumMajor.setPosition(Math.max(82, w * 0.14), h - 22);
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.scrollX += 46 * dt;
    if (this.bgTile) this.bgTile.tilePositionX = this.scrollX;
    if (this.crowdTile) this.crowdTile.tilePositionX = this.scrollX * 1.25;
  }

  private syncGameHandle(): void {
    if (!window.game) return;
    window.game.state = {
      screen: 'gameover',
      score: this.summary.score,
      lives: 3,
      streak: 0,
      bestStreak: this.summary.bestStreak,
      multiplier: 1,
      fever: 0,
      feverActive: false,
      wordIndex: this.summary.totalWords,
      totalWords: this.summary.totalWords,
      correctCount: this.summary.correctCount,
      currentWord: '',
      targetSplits: [],
      placedSplits: [],
      phase: 'idle',
      player: {
        x: Math.round(this.drumMajor?.x ?? 0),
        y: Math.round(this.drumMajor?.y ?? 0),
        anim: 'drum_major_march',
      },
    };
    window.game.startParade = () => this.playAgain();
  }
}
