import Phaser from 'phaser';
import { SPRITE_BOUNDS } from '../data/rounds';
import { vaultAudio } from '../audio';

export class BootScene extends Phaser.Scene {
  private fontsReady = false;

  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#1f140d');

    const barW = Math.min(360, width * 0.65);
    const barH = 16;
    const barX = width / 2 - barW / 2;
    const barY = height / 2 + 12;

    const title = this.add.text(width / 2, height / 2 - 28, 'Opening Museum Vault...', {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#f5e4bc',
    }).setOrigin(0.5);

    const frame = this.add.graphics();
    frame.lineStyle(2, 0xc89a47, 1);
    frame.fillStyle(0x2f1d12, 1);
    frame.fillRoundedRect(barX - 4, barY - 4, barW + 8, barH + 8, 8);
    frame.strokeRoundedRect(barX - 4, barY - 4, barW + 8, barH + 8, 8);

    const fill = this.add.graphics();
    this.load.on('progress', (p: number) => {
      fill.clear();
      fill.fillStyle(0xd9a84e, 1);
      fill.fillRoundedRect(barX, barY, Math.max(8, barW * p), barH, 5);
    });

    this.load.on('complete', () => {
      title.destroy();
      frame.destroy();
      fill.destroy();
    });

    // Background
    this.load.image('bg_vault', 'assets/backgrounds/museum_vault.png');

    // All owner and artifact sprites
    for (const key of Object.keys(SPRITE_BOUNDS)) {
      this.load.image(key, `assets/sprites/${key}.png`);
    }

    // Kick off audio decode preload
    vaultAudio.preload();
  }

  public create(): void {
    const startVault = () => {
      if (this.fontsReady) return;
      this.fontsReady = true;
      this.scene.start('VaultScene');
    };

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]).then(startVault);
    } else {
      startVault();
    }
  }
}
