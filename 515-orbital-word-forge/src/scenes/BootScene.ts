import Phaser from 'phaser';
import { SpaceportAudio } from '../audio/sfx';
import { loadProgress } from '../systems/storage';
import type { SavedProgress } from '../types';

export interface BootPayload {
  audio: SpaceportAudio;
  progress: SavedProgress;
}

export class BootScene extends Phaser.Scene {
  private audio!: SpaceportAudio;

  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#0b1024');

    const barW = Math.min(320, width * 0.6);
    const barBg = this.add.rectangle(width / 2, height / 2, barW, 14, 0x1e293b).setStrokeStyle(2, 0x38e8d8);
    const barFill = this.add.rectangle(width / 2 - barW / 2 + 2, height / 2, 4, 10, 0x38e8d8).setOrigin(0, 0.5);
    const label = this.add
      .text(width / 2, height / 2 - 28, 'INITIALIZING LAUNCHPAD...', {
        fontFamily: 'ChakraPetch, system-ui, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#e2e8f0',
      })
      .setOrigin(0.5);

    this.load.on('progress', (v: number) => {
      barFill.width = Math.max(4, (barW - 4) * v);
    });

    this.load.once('complete', () => {
      barBg.destroy();
      barFill.destroy();
      label.destroy();
    });

    this.load.image('spaceport_bg', 'assets/backgrounds/spaceport_bg.png');
    this.load.image('gantry_tower', 'assets/sprites/gantry_tower.png');
    this.load.image('prefix_nosecone', 'assets/sprites/prefix_nosecone.png');
    this.load.image('root_core', 'assets/sprites/root_core.png');
    this.load.image('suffix_booster', 'assets/sprites/suffix_booster.png');
    this.load.image('fuel_cell', 'assets/sprites/fuel_cell.png');
  }

  public create(): void {
    this.createParticleTextures();
    this.audio = new SpaceportAudio();

    const waitFonts =
      document.fonts && document.fonts.ready
        ? Promise.race([document.fonts.ready, new Promise<void>((r) => setTimeout(r, 900))])
        : Promise.resolve();

    Promise.all([waitFonts, this.audio.preload(), loadProgress()]).then(([, , progress]) => {
      const payload: BootPayload = { audio: this.audio, progress };
      this.scene.start('SpaceportScene', payload);
    });
  }

  private createParticleTextures(): void {
    if (!this.textures.exists('p_spark')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(8, 8, 7);
      g.generateTexture('p_spark', 16, 16);
      g.destroy();
    }
    if (!this.textures.exists('p_smoke')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xe2e8f0, 0.85);
      g.fillCircle(16, 16, 14);
      g.generateTexture('p_smoke', 32, 32);
      g.destroy();
    }
    if (!this.textures.exists('p_wind')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x94e2ff, 0.9);
      g.fillRoundedRect(0, 2, 48, 4, 2);
      g.generateTexture('p_wind', 48, 8);
      g.destroy();
    }
  }
}
