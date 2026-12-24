import Phaser from 'phaser';
import { sound } from '../audio/sound';
import { hydrateRecords } from '../storage';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const { width, height } = this.scale;
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x1e1510);
    bg.setOrigin(0.5);

    const barW = Math.min(320, width * 0.6);
    const barBg = this.add.rectangle(width / 2, height / 2 + 12, barW, 14, 0x3a281d);
    barBg.setStrokeStyle(2, 0xd4a24c);
    const barFill = this.add.rectangle(
      width / 2 - barW / 2 + 2,
      height / 2 + 12,
      4,
      10,
      0xf0c869
    );
    barFill.setOrigin(0, 0.5);

    this.add
      .text(width / 2, height / 2 - 22, 'WARMING UP THE PRESS...', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#f6eedb',
      })
      .setOrigin(0.5);

    this.load.on('progress', (value: number) => {
      barFill.width = Math.max(4, (barW - 4) * value);
    });

    this.load.image('printshop_bg', 'assets/backgrounds/printshop_bg.png');
    this.load.image('press_frame', 'assets/sprites/press_frame.png');
    this.load.image('brass_gear', 'assets/sprites/brass_gear.png');
    this.load.image('apostrophe_stamp', 'assets/sprites/apostrophe_stamp.png');
    this.load.image('newspaper_sheet', 'assets/sprites/newspaper_sheet.png');
    this.load.spritesheet('typesetter', 'assets/sprites/typesetter_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  create(): void {
    const audioPromise = sound.preload();
    const recordsPromise = hydrateRecords();
    const fontsPromise =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();

    // Wait briefly for fonts & records (capped so boot never hangs)
    const timeout = new Promise<void>((resolve) => {
      this.time.delayedCall(600, () => resolve());
    });

    Promise.race([Promise.all([audioPromise, recordsPromise, fontsPromise]), timeout]).then(
      () => {
        if (this.scene.isActive('BootScene')) {
          this.scene.start('TitleScene');
        }
      }
    );
  }
}
