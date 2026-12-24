import Phaser from 'phaser';
import { SwitchboardScene } from './scenes/SwitchboardScene';

function bootGame(): void {
  const container = document.getElementById('game-container');
  const width = container?.clientWidth || window.innerWidth || 1280;
  const height = container?.clientHeight || window.innerHeight || 720;

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width,
    height,
    backgroundColor: '#1f130c',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [SwitchboardScene],
  };

  const game = new Phaser.Game(config);

  // Guard against WebGL context loss
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
    });
  }
}

// Await offline @font-face loading briefly before booting Phaser canvas text
const fontWait = document.fonts?.ready
  ? Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 450)),
    ])
  : Promise.resolve();

fontWait.then(() => {
  bootGame();
});
