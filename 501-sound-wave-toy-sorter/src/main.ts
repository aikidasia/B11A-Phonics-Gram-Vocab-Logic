import Phaser from 'phaser';
import { WorkshopScene } from './scenes/WorkshopScene';

async function boot(): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await Promise.race([
        Promise.all([
          document.fonts.load('400 36px "LilitaOne"'),
          document.fonts.load('400 18px "VarelaRound"'),
          document.fonts.ready,
        ]),
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-root',
    backgroundColor: '#e9cfa8',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [WorkshopScene],
  };

  new Phaser.Game(config);
}

void boot();
