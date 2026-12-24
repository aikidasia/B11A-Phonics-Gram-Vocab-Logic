import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { WardrobeScene } from './scenes/WardrobeScene';
import { DirectorScene } from './scenes/DirectorScene';
import { sharedGameState } from './gameState';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#1f1210',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    roundPixels: false,
  },
  scene: [BootScene, TitleScene, WardrobeScene, DirectorScene],
};

const game = new Phaser.Game(config);

// Handle WebGL context loss gracefully
game.events.once('ready', () => {
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
    canvas.addEventListener('webglcontextrestored', () => {
      game.scale.refresh();
    });
  }
});

// Register typed window.game debug/state handle for deterministic playtesting
window.game = {
  get state() {
    return sharedGameState;
  },
  sim(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = 1000 / 60;
    for (let i = 0; i < steps; i++) {
      game.step(performance.now() + i * dt, dt);
    }
  },
  pause(): void {
    game.loop.sleep();
  },
  resume(): void {
    game.loop.wake();
  },
  startShow(showIndex = 0): void {
    const title = game.scene.getScene('TitleScene') as TitleScene | undefined;
    if (title && game.scene.isActive('TitleScene')) {
      title.beginShow(showIndex);
    } else {
      game.scene.start('WardrobeScene', { showIndex });
    }
  },
  solveCurrentCostume(): void {
    const ws = game.scene.getScene('WardrobeScene') as WardrobeScene | undefined;
    if (ws && game.scene.isActive('WardrobeScene')) {
      ws.debugSolveCurrent();
    }
  },
};
