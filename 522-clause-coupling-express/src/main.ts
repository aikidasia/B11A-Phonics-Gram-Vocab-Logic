import Phaser from 'phaser';
import { RailYardScene } from './scenes/RailYardScene';
import { HudController } from './ui/HudController';
import { hydrateSave } from './storage';
import { initAudio } from './audio';
import { GameMode } from './types';

async function boot(): Promise<void> {
  // Ensure offline OFL fonts are loaded before Phaser renders any canvas text
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const [saveData] = await Promise.all([hydrateSave(), initAudio()]);

  const scene = new RailYardScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#1A2E44',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      powerPreference: 'high-performance',
    },
    scene: [scene],
  });

  // Guard WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        scene.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        scene.setPaused(false);
      });
    }
  });

  const hud = new HudController(scene, saveData);

  // Expose deterministic debug/state handle for automated playtesting
  window.game = {
    get state() {
      return scene.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    startMode(mode?: GameMode) {
      hud.startShift(mode ?? 'mad_conductor');
    },
    selectOption(index: number) {
      scene.selectOption(index);
    },
    toggleComma() {
      scene.toggleComma();
    },
    coupleNow() {
      scene.coupleNow();
    },
  };
}

boot();
