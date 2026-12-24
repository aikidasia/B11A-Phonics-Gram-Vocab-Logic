import Phaser from 'phaser';
import { loadState } from '@pillowfort/web-kit/platform';
import { playCharAnim } from '../animHelper';
import { paradeAudio } from '../audio';
import type { SaveData } from '../types';

const DEFAULT_SAVE: SaveData = {
  bestScore: 0,
  bestStreak: 0,
  paradesCompleted: 0,
};

export class TitleScene extends Phaser.Scene {
  private bgTile?: Phaser.GameObjects.TileSprite;
  private crowdTile?: Phaser.GameObjects.TileSprite;
  private roadStrip?: Phaser.GameObjects.Graphics;
  private drumMajor?: Phaser.GameObjects.Sprite;
  private snareDrummer?: Phaser.GameObjects.Sprite;
  private bassDrummer?: Phaser.GameObjects.Sprite;

  private titleContainer?: Phaser.GameObjects.Container;
  private startBtn?: Phaser.GameObjects.Container;
  private muteBtn?: Phaser.GameObjects.Container;
  private muteText?: Phaser.GameObjects.Text;
  private bestText?: Phaser.GameObjects.Text;
  private subtitleText?: Phaser.GameObjects.Text;
  private titleMainText?: Phaser.GameObjects.Text;
  private titleSubText?: Phaser.GameObjects.Text;
  private bannerBg?: Phaser.GameObjects.Graphics;

  private starting = false;
  private scrollX = 0;
  private saveData: SaveData = { ...DEFAULT_SAVE };

  constructor() {
    super('TitleScene');
  }

  public init(): void {
    this.starting = false;
    this.scrollX = 0;
  }

  public create(): void {
    const { width, height } = this.scale;

    // 1. Live scrolling festival parade street backdrop
    this.bgTile = this.add.tileSprite(0, 0, width, height, 'parade_street').setOrigin(0, 0);

    // Subtle crowd along the background horizon
    this.crowdTile = this.add
      .tileSprite(0, height, width, height, 'crowd_layer')
      .setOrigin(0, 1)
      .setAlpha(0.32);

    // Warm cobblestone parade road strip along bottom
    this.roadStrip = this.add.graphics();

    // 2. Animated 3-person drumline marching joyfully on the live title scene!
    const dmKey = this.textures.exists('drum_major_march__f000')
      ? 'drum_major_march__f000'
      : 'drum_major_static';
    const sdKey = this.textures.exists('snare_drummer_march__f000')
      ? 'snare_drummer_march__f000'
      : 'snare_drummer_static';
    const bdKey = this.textures.exists('bass_drummer_march__f000')
      ? 'bass_drummer_march__f000'
      : 'bass_drummer_static';

    this.bassDrummer = this.add.sprite(0, 0, bdKey).setDepth(10);
    this.snareDrummer = this.add.sprite(0, 0, sdKey).setDepth(11);
    this.drumMajor = this.add.sprite(0, 0, dmKey).setDepth(12);

    playCharAnim(this, this.bassDrummer, 'bass_drummer_march', { speedPxPerSec: 110 });
    playCharAnim(this, this.snareDrummer, 'snare_drummer_march', { speedPxPerSec: 110 });
    playCharAnim(this, this.drumMajor, 'drum_major_march', { speedPxPerSec: 110 });

    // 3. Title Banner Container
    this.titleContainer = this.add.container(0, 0).setDepth(20);
    this.bannerBg = this.add.graphics();
    this.titleContainer.add(this.bannerBg);

    this.titleMainText = this.add
      .text(0, -34, 'SYLLABLE BEAT', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '54px',
        color: '#ffd95e',
        stroke: '#3c1642',
        strokeThickness: 9,
      })
      .setOrigin(0.5);

    this.titleSubText = this.add
      .text(0, 16, 'DRUMLINE', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '36px',
        color: '#fff6e0',
        stroke: '#b81d38',
        strokeThickness: 7,
      })
      .setOrigin(0.5);

    this.subtitleText = this.add
      .text(0, 56, 'Slice words between syllables, then hit MARCH to beat the drum!', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '16px',
        color: '#fff8ec',
        stroke: '#2b1038',
        strokeThickness: 4,
        align: 'center',
      })
      .setOrigin(0.5);

    this.bestText = this.add
      .text(0, 86, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#ffe484',
        stroke: '#2b1038',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    this.titleContainer.add([
      this.titleMainText,
      this.titleSubText,
      this.subtitleText,
      this.bestText,
    ]);

    // 4. Primary Start Parade CTA Button
    this.startBtn = this.createParadeButton('START PARADE', 260, 62, 0xd92638, 0xffd95e, () => {
      this.startParade();
    });
    this.startBtn.setDepth(25);

    // Gentle idle pulse on Start button
    this.tweens.add({
      targets: this.startBtn,
      scaleX: 1.04,
      scaleY: 1.04,
      duration: 750,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // 5. Mute Toggle Button (top-right safe zone)
    this.muteBtn = this.add.container(0, 0).setDepth(30);
    const mBg = this.add
      .graphics()
      .fillStyle(0x2d1746, 0.88)
      .fillRoundedRect(-52, -22, 104, 44, 14)
      .lineStyle(2.5, 0xffd95e, 1)
      .strokeRoundedRect(-52, -22, 104, 44, 14);
    this.muteText = this.add
      .text(0, 0, paradeAudio.isMuted() ? 'SOUND: OFF' : 'SOUND: ON', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#fff6e0',
      })
      .setOrigin(0.5);
    this.muteBtn.add([mBg, this.muteText]);
    this.muteBtn.setSize(104, 44).setInteractive({ useHandCursor: true });
    this.muteBtn.on('pointerdown', () => {
      paradeAudio.unlockAndStartBgm();
      const muted = paradeAudio.toggleMute();
      this.muteText?.setText(muted ? 'SOUND: OFF' : 'SOUND: ON');
      if (!muted) paradeAudio.playUi();
    });

    // Keyboard shortcut: Enter or Space starts parade
    this.input.keyboard?.on('keydown-ENTER', () => this.startParade());
    this.input.keyboard?.on('keydown-SPACE', () => this.startParade());

    // Load saved best score asynchronously
    loadState<SaveData>('syllable_drumline_save_v1', DEFAULT_SAVE).then((data) => {
      if (!this.scene.isActive('TitleScene')) return;
      this.saveData = data;
      if (data.bestScore > 0) {
        this.bestText?.setText(
          `Best Parade: ${data.bestScore.toLocaleString()} pts  •  Best Streak: ${data.bestStreak}`
        );
      }
    });

    // Layout & resize listener
    this.layout(width, height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    // Update window.game state for Title screen
    this.syncGameHandle();
  }

  private createParadeButton(
    label: string,
    w: number,
    h: number,
    fillColor: number,
    borderColor: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.add.container(0, 0);
    const bg = this.add.graphics();
    const draw = (pressed: boolean) => {
      bg.clear();
      const yOff = pressed ? 3 : 0;
      bg.fillStyle(0x2b1038, 0.75);
      bg.fillRoundedRect(-w / 2, -h / 2 + 6, w, h, 18);
      bg.fillStyle(fillColor, 1);
      bg.fillRoundedRect(-w / 2, -h / 2 + yOff, w, h, 18);
      bg.fillStyle(0xffffff, 0.18);
      bg.fillRoundedRect(-w / 2 + 6, -h / 2 + 4 + yOff, w - 12, h * 0.42, 12);
      bg.lineStyle(4, borderColor, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2 + yOff, w, h, 18);
    };
    draw(false);

    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '28px',
        color: '#fff9ea',
        stroke: '#3c1642',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    container.add([bg, txt]);
    container.setSize(w, h).setInteractive({ useHandCursor: true });

    container.on('pointerdown', () => {
      draw(true);
      txt.y = 3;
      onClick();
    });
    container.on('pointerup', () => {
      draw(false);
      txt.y = 0;
    });
    container.on('pointerout', () => {
      draw(false);
      txt.y = 0;
    });
    return container;
  }

  public startParade(): void {
    if (this.starting) return;
    this.starting = true;
    paradeAudio.unlockAndStartBgm();
    paradeAudio.playUi();
    this.scene.start('ParadeScene', { saveData: this.saveData });
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(w: number, h: number): void {
    const compact = h < 460 || w < 640;

    if (this.bgTile) {
      this.bgTile.setSize(w, h);
      const texScale = Math.max(h / 1024, 0.45);
      this.bgTile.setTileScale(texScale, texScale);
    }

    if (this.crowdTile) {
      const crowdScale = Math.max((h * 0.65) / 1024, 0.3);
      this.crowdTile.setPosition(0, h - Math.max(48, h * 0.14));
      this.crowdTile.setSize(w, h * 0.55);
      this.crowdTile.setTileScale(crowdScale, crowdScale);
    }

    const roadH = Math.max(66, Math.min(130, h * 0.22));
    const groundY = h - roadH * 0.42;

    if (this.roadStrip) {
      this.roadStrip.clear();
      this.roadStrip.fillStyle(0x4a3052, 0.92);
      this.roadStrip.fillRect(0, h - roadH, w, roadH);
      this.roadStrip.fillStyle(0xffd95e, 1);
      this.roadStrip.fillRect(0, h - roadH, w, 5);
      this.roadStrip.fillStyle(0xd92638, 1);
      this.roadStrip.fillRect(0, h - roadH + 5, w, 4);
    }

    // Drumline characters marching along the parade boulevard
    const charScale = Phaser.Math.Clamp(h / 660, 0.62, 1.12);
    const spacing = Math.min(108, w * 0.14) * charScale;
    const centerX = w * 0.5;

    if (this.drumMajor) {
      playCharAnim(this, this.drumMajor, 'drum_major_march', {
        speedPxPerSec: 110,
        scale: charScale,
      });
      this.drumMajor.setPosition(centerX + spacing, groundY);
    }
    if (this.snareDrummer) {
      playCharAnim(this, this.snareDrummer, 'snare_drummer_march', {
        speedPxPerSec: 110,
        scale: charScale,
      });
      this.snareDrummer.setPosition(centerX, groundY);
    }
    if (this.bassDrummer) {
      playCharAnim(this, this.bassDrummer, 'bass_drummer_march', {
        speedPxPerSec: 110,
        scale: charScale,
      });
      this.bassDrummer.setPosition(centerX - spacing, groundY);
    }

    // Title Banner
    const titleY = compact ? h * 0.25 : h * 0.26;
    const bannerW = Math.min(w - 36, compact ? 520 : 620);
    const bannerH = compact ? 148 : 178;

    if (this.titleContainer) {
      this.titleContainer.setPosition(w / 2, titleY);
    }
    if (this.bannerBg) {
      this.bannerBg.clear();
      this.bannerBg.fillStyle(0x281340, 0.84);
      this.bannerBg.fillRoundedRect(-bannerW / 2, -bannerH / 2, bannerW, bannerH, 24);
      this.bannerBg.lineStyle(4, 0xffd95e, 1);
      this.bannerBg.strokeRoundedRect(-bannerW / 2, -bannerH / 2, bannerW, bannerH, 24);
    }

    if (this.titleMainText && this.titleSubText && this.subtitleText && this.bestText) {
      this.titleMainText.setFontSize(compact ? '34px' : '54px');
      this.titleMainText.setY(compact ? -40 : -46);

      this.titleSubText.setFontSize(compact ? '22px' : '36px');
      this.titleSubText.setY(compact ? 6 : 10);

      this.subtitleText.setFontSize(compact ? '13px' : '16px');
      this.subtitleText.setWordWrapWidth(bannerW - 32);
      this.subtitleText.setY(compact ? 38 : 50);

      this.bestText.setY(compact ? 58 : 74);
    }

    if (this.startBtn) {
      this.startBtn.setPosition(w / 2, compact ? h * 0.56 : h * 0.52);
      this.startBtn.setScale(compact ? 0.86 : 1);
    }

    if (this.muteBtn) {
      this.muteBtn.setPosition(w - 72, 38);
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.scrollX += 68 * dt;
    if (this.bgTile) {
      this.bgTile.tilePositionX = this.scrollX;
    }
    if (this.crowdTile) {
      this.crowdTile.tilePositionX = this.scrollX * 1.25;
    }
  }

  private syncGameHandle(): void {
    if (!window.game) return;
    window.game.state = {
      screen: 'title',
      score: 0,
      lives: 3,
      streak: 0,
      bestStreak: this.saveData.bestStreak,
      multiplier: 1,
      fever: 0,
      feverActive: false,
      wordIndex: 0,
      totalWords: 10,
      correctCount: 0,
      currentWord: '',
      targetSplits: [],
      placedSplits: [],
      phase: 'idle',
      player: {
        x: this.drumMajor?.x ?? 0,
        y: this.drumMajor?.y ?? 0,
        anim: 'drum_major_march',
      },
    };
    window.game.startParade = () => this.startParade();
  }
}
