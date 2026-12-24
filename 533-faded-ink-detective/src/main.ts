import Phaser from 'phaser';
import { DeskScene } from './scenes/DeskScene';
import { OverlayFX } from './fx/OverlayFX';
import { DeskUI } from './ui/DeskUI';
import { GameAudio } from './audio';
import { bindAutoSave, loadGameSave, persistGameSave } from './storage';
import { GameHandle } from './types';

async function boot(): Promise<void> {
  // Wait briefly for offline OFL fonts so typography is sharp on first frame
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 600)),
    ]);
  } catch {
    // Continue even if FontFaceSet rejects
  }

  const audio = new GameAudio();
  void audio.init();

  const saveData = await loadGameSave();
  const fxCanvas = document.getElementById('fx-canvas') as HTMLCanvasElement;
  const fx = new OverlayFX(fxCanvas);

  const deskScene = new DeskScene();
  let paused = false;

  const ui = new DeskUI(saveData, audio, fx, {
    onUpgradesChanged: (upgrades) => {
      deskScene.syncUpgrades(upgrades);
    },
    onSaveRequested: (data) => {
      void persistGameSave(data);
    },
  });

  bindAutoSave(() => ui.getSaveData());

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'phaser-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#1a1009',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [deskScene],
  });

  // Handle WebGL context loss gracefully
  phaserGame.events.once('ready', () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Drive OverlayFX in lockstep with rAF
  let lastTs = performance.now();
  const tickFx = (ts: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    if (!paused) {
      fx.step(dt);
    }
    requestAnimationFrame(tickFx);
  };
  requestAnimationFrame(tickFx);

  // Expose typed window.game handle for deterministic verification & debugging
  const handle: GameHandle = {
    get state() {
      return ui.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        deskScene.stepSim(dt);
        fx.step(dt);
      }
    },
    pause() {
      paused = true;
      phaserGame.scene.pause('DeskScene');
    },
    resume() {
      paused = false;
      phaserGame.scene.resume('DeskScene');
    },
    startGame() {
      ui.startGame();
    },
    debugHighlightCorrect() {
      ui.debugHighlightCorrect();
    },
    debugPickCorrectDial() {
      ui.debugPickCorrectDial();
    },
    debugTriggerWrong() {
      ui.debugTriggerWrong();
    },
  };

  window.game = handle;
}

void boot();
