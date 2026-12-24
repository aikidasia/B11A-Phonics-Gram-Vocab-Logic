import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { PressWorkshopScene } from './scenes/PressWorkshopScene';
import { PressAudio } from './systems/audio';
import { DeskUI } from './ui/DeskUI';

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if browser blocks font readiness
    }
  }

  const bus = new EventEmitter();
  const audio = new PressAudio();
  void audio.preload();

  const deskUI = new DeskUI(bus, audio);
  const workshopScene = new PressWorkshopScene(bus);

  bus.once('scene-ready', () => {
    deskUI.setReady();
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#27221c',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      antialias: true,
    },
    scene: [workshopScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });

  // 60 Hz UI & simulation loop synced to rAF
  let lastTs = performance.now();
  const tick = (ts: number) => {
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    deskUI.step(dt);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // Expose typed window.game handle for deterministic testing & debugging
  window.game = {
    get state() {
      return deskUI.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        deskUI.step(dt);
      }
    },
    pause() {
      deskUI.setPaused(true);
      game.scene.pause('PressWorkshopScene');
    },
    resume() {
      deskUI.setPaused(false);
      game.scene.resume('PressWorkshopScene');
    },
    startGame() {
      deskUI.startGame();
    },
    toggleClause(clauseId: string) {
      deskUI.toggleClause(clauseId);
    },
    flickAllSmudges() {
      return deskUI.flickAllSmudges();
    },
  };
}

void bootstrap();
