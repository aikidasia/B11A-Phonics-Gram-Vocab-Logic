import Phaser from 'phaser';
import { BakeryScene } from './scenes/BakeryScene';

async function boot(): Promise<void> {
  // Wait for local OFL fonts so wooden tiles and HUD text render crisply on first frame
  try {
    await document.fonts.ready;
  } catch {
    // Proceed gracefully if fonts API unavailable
  }

  const container = document.getElementById('game-container') ?? document.body;

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: container,
    backgroundColor: '#fdf2e3',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      roundPixels: false,
    },
    scene: [BakeryScene],
  };

  const game = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });
}

void boot();
