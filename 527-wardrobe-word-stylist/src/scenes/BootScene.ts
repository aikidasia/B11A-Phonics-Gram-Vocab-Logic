import Phaser from 'phaser';
import { wardrobeAudio } from '../audio';
import { hydrateSave } from '../storage';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;

    // Warm dark theater loading backdrop
    this.cameras.main.setBackgroundColor('#1f1210');

    const titleText = this.add
      .text(width / 2, height / 2 - 28, 'Wardrobe Word Stylist', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '30px',
        color: '#f7dfa4',
      })
      .setOrigin(0.5);

    const barBg = this.add
      .rectangle(width / 2, height / 2 + 18, 260, 14, 0x3b241c)
      .setStrokeStyle(2, 0xc99c4e);
    const barFill = this.add
      .rectangle(width / 2 - 126, height / 2 + 18, 0, 8, 0xe8b95b)
      .setOrigin(0, 0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(4, Math.floor(252 * val));
    });

    this.load.once('complete', () => {
      titleText.setText('Opening Backstage...');
      barBg.setAlpha(0.7);
    });

    // Background
    this.load.image('backstage_room', 'assets/backgrounds/backstage_room.png');

    // Core Props & Characters
    this.load.image('mannequin_base', 'assets/sprites/mannequin_base.png');
    this.load.image('hint_mirror', 'assets/sprites/hint_mirror.png');
    this.load.spritesheet('director_sheet', 'assets/sprites/director_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    // 7 Costume Pieces
    this.load.image('costume_hat', 'assets/sprites/costume_hat.png');
    this.load.image('costume_cloak', 'assets/sprites/costume_cloak.png');
    this.load.image('costume_gown', 'assets/sprites/costume_gown.png');
    this.load.image('costume_boots', 'assets/sprites/costume_boots.png');
    this.load.image('costume_mask', 'assets/sprites/costume_mask.png');
    this.load.image('costume_satchel', 'assets/sprites/costume_satchel.png');
    this.load.image('costume_vest', 'assets/sprites/costume_vest.png');
  }

  public async create(): Promise<void> {
    // Hydrate save data, preload audio buffers, and await offline @font-face readiness
    await Promise.all([
      hydrateSave().catch(() => null),
      wardrobeAudio.preload().catch(() => null),
      (document.fonts?.ready ?? Promise.resolve()).catch(() => null),
    ]);

    this.scene.start('TitleScene');
  }
}
