import Phaser from 'phaser';
import { BridgeScene } from './game/BridgeScene';
import { HudController } from './ui/HudController';
import { SoundManager } from './audio/soundManager';

async function boot(): Promise<void> {
  // Wait for bundled OFL fonts before rendering canvas/HUD text
  try {
    await document.fonts.ready;
  } catch {
    // Proceed even if fonts API is unavailable
  }

  const soundMgr = new SoundManager();
  void soundMgr.preload();

  const bridgeScene = new BridgeScene();
  bridgeScene.attachSound(soundMgr);

  const hud = new HudController(bridgeScene, soundMgr);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#071936',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [bridgeScene],
  };

  const game = new Phaser.Game(config);

  // WebGL context loss resilience
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Unlock audio on first pointer or keyboard interaction anywhere
  const unlockOnce = () => {
    soundMgr.unlockAndStartBgm();
  };
  window.addEventListener('pointerdown', unlockOnce, { once: true });
  window.addEventListener('keydown', (e) => {
    unlockOnce();
    hud.handleKeyDown(e);
  });

  // Expose deterministic window.game handle for playtesting & debugging
  window.game = {
    get state() {
      return bridgeScene.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        bridgeScene.stepSimulation(dt);
      }
    },
    pause() {
      bridgeScene.setPaused(true);
    },
    resume() {
      bridgeScene.setPaused(false);
    },
    startGame() {
      bridgeScene.startNewGame();
    },
    restart() {
      bridgeScene.startNewGame();
    },
  };
}

void boot();
