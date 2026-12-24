import Phaser from 'phaser';
import { StudioAudio } from './audio';
import { StudioScene } from './scenes/StudioScene';
import { StudioUI } from './ui/StudioUI';
import type { GameHandle } from './types';

async function bootstrap(): Promise<void> {
  // Wait briefly for offline @font-face fonts so typography renders crisply
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => window.setTimeout(resolve, 1200)),
    ]);
  } catch {
    // Proceed cleanly if document.fonts is unavailable
  }

  const audio = new StudioAudio();
  void audio.preload();

  const studioScene = new StudioScene();
  const ui = new StudioUI(audio, studioScene);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'phaser-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#1d1b33',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      powerPreference: 'high-performance',
    },
    scene: [studioScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  studioScene.setOnReady(() => {
    ui.markSceneReady();
  });

  const handle: GameHandle = {
    get state() {
      return ui.getStateSnapshot();
    },
    sim(seconds: number) {
      studioScene.simStep(seconds);
    },
    pause() {
      game.scene.pause('StudioScene');
    },
    resume() {
      game.scene.resume('StudioScene');
    },
  };

  window.game = handle;
}

void bootstrap();
