import Phaser from 'phaser';
import { WorkshopScene } from './scenes/WorkshopScene';
import type { GameHandle } from './types';

async function waitForFonts(): Promise<void> {
  if (!document.fonts?.load) return;
  await Promise.race([
    Promise.all([
      document.fonts.load('400 32px LilitaOne'),
      document.fonts.load('400 18px VarelaRound'),
      document.fonts.ready,
    ]),
    new Promise((resolve) => setTimeout(resolve, 1500)),
  ]);
}

async function boot(): Promise<void> {
  await waitForFonts();

  const scene = new WorkshopScene();
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#1b3149',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  const handle: GameHandle = {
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
      game.scene.pause('WorkshopScene');
    },
    resume() {
      game.scene.resume('WorkshopScene');
    },
    startGame() {
      scene.startGame();
    },
    selectTokenByIndex(index: number) {
      scene.selectTokenByIndex(index);
    },
    clearSlots() {
      scene.clearSlots();
    },
  };

  window.game = handle;
}

void boot();
