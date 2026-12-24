import Phaser from 'phaser';
import { SoundBank } from './audio';
import { GameController } from './engine/GameController';
import { ConsoleScene } from './scenes/ConsoleScene';
import { ConsoleUI } from './ui/ConsoleUI';
import type { Era } from './types';

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if fonts check rejects
    }
  }

  const sound = new SoundBank();
  void sound.preload();

  const controller = new GameController(sound);
  const scene = new ConsoleScene();
  scene.setController(controller);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#1b1008',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      antialias: true,
    },
    scene: [scene],
  });

  const syncVignetteLayout = () => {
    const vp = document.getElementById('vignette-viewport');
    if (!vp) return;
    const rect = vp.getBoundingClientRect();
    if (rect.width >= 40 && rect.height >= 40) {
      scene.updateVignetteRect(rect.left, rect.top, rect.width, rect.height);
    }
  };

  new ConsoleUI(controller, sound, syncVignetteLayout);

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    controller.pause();
  });
  game.canvas?.addEventListener('webglcontextrestored', () => {
    controller.resume();
    syncVignetteLayout();
  });

  // Expose deterministic debug/test handle on window.game
  window.game = {
    get state() {
      return controller.getState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        controller.step(dt);
      }
    },
    pause() {
      controller.pause();
    },
    resume() {
      controller.resume();
    },
    startGame() {
      controller.startGame();
      requestAnimationFrame(syncVignetteLayout);
    },
    setEra(era: Era) {
      controller.setEra(era, true);
    },
    selectCard(cardId: string) {
      controller.selectCard(cardId);
    },
    buyUpgrade(kind: 'gears' | 'magnet' | 'repair') {
      return controller.buyUpgrade(kind);
    },
  };
}

void boot();
