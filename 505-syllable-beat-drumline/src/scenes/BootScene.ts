import Phaser from 'phaser';
import { ANIM_NAMES } from '../animHelper';
import { paradeAudio } from '../audio';

export class BootScene extends Phaser.Scene {
  private barFill?: Phaser.GameObjects.Rectangle;
  private statusText?: Phaser.GameObjects.Text;
  private transitionStarted = false;

  constructor() {
    super('BootScene');
  }

  public init(): void {
    this.transitionStarted = false;
  }

  public preload(): void {
    const { width, height } = this.scale;
    const cx = width / 2;
    const cy = height / 2;

    this.cameras.main.setBackgroundColor('#24153d');

    this.add
      .text(cx, cy - 52, 'SYLLABLE BEAT DRUMLINE', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '34px',
        color: '#ffd95e',
        stroke: '#3c1642',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const barW = Math.min(340, width * 0.7);
    this.add
      .rectangle(cx, cy + 8, barW + 8, 26, 0x3c1642)
      .setStrokeStyle(3, 0xffd95e);

    this.barFill = this.add
      .rectangle(cx - barW / 2, cy + 8, 4, 18, 0xff5a5f)
      .setOrigin(0, 0.5);

    this.statusText = this.add
      .text(cx, cy + 44, 'Tuning the brass & drums...', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#f8e9d2',
      })
      .setOrigin(0.5);

    this.load.on('progress', (p: number) => {
      if (this.barFill) {
        this.barFill.width = Math.max(4, barW * p);
      }
    });

    // Load backgrounds & item sprites
    this.load.image('parade_street', 'assets/backgrounds/parade_street.png');
    this.load.image('crowd_layer', 'assets/backgrounds/crowd_layer.png');
    this.load.image('cleaver_baton', 'assets/sprites/cleaver_baton.png');

    // Static idle fallbacks
    this.load.image('drum_major_static', 'assets/drum_major_idle.png');
    this.load.image('snare_drummer_static', 'assets/snare_drummer_idle.png');
    this.load.image('bass_drummer_static', 'assets/bass_drummer_idle.png');

    // Load all 8 frame-sequence animation packs
    for (const animName of ANIM_NAMES) {
      this.load.pack(`${animName}_pack`, `assets/${animName}/pack.json`);
    }
  }

  public create(): void {
    // Generate small runtime textures for confetti & glow rings (guarded by exists)
    if (!this.textures.exists('confetti_piece')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillRoundedRect(0, 0, 18, 12, 3);
      g.generateTexture('confetti_piece', 18, 12);
      g.destroy();
    }
    if (!this.textures.exists('sparkle_dot')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillCircle(8, 8, 8);
      g.generateTexture('sparkle_dot', 16, 16);
      g.destroy();
    }

    const fontsReady =
      typeof document !== 'undefined' && document.fonts
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();

    Promise.all([fontsReady, paradeAudio.initAndLoad().catch(() => undefined)]).then(
      () => {
        if (this.transitionStarted || !this.scene.isActive('BootScene')) return;
        this.transitionStarted = true;
        this.scene.start('TitleScene');
      }
    );
  }
}
