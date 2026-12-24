import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { SoundDesk } from './audio';
import { DeskScene, type DeskEvents } from './scenes/DeskScene';
import { WorkspaceController } from './ui/WorkspaceController';
import type { StructureId } from './types';

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const bus = new EventEmitter<DeskEvents>();
  const sound = new SoundDesk();
  void sound.preload();

  const deskScene = new DeskScene();
  deskScene.setBus(bus);

  const canvasHost = document.getElementById('phaser-root');
  if (!canvasHost) {
    throw new Error('Missing #phaser-root container');
  }

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: canvasHost,
    backgroundColor: '#3f5f63',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [deskScene],
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  const uiRoot = document.getElementById('ui-root');
  if (!uiRoot) {
    throw new Error('Missing #ui-root container');
  }

  const controller = new WorkspaceController(uiRoot, bus, sound);

  window.game = {
    get state() {
      return controller.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(Math.abs(seconds) * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        controller.step(dt);
      }
    },
    pause() {
      deskScene.setPaused(true);
    },
    resume() {
      deskScene.setPaused(false);
    },
    start() {
      controller.startGame();
    },
    highlightCurrentSignals() {
      return controller.highlightCurrentSignals();
    },
    placeCurrentCard(structureId: StructureId) {
      return controller.attemptPlace(structureId);
    },
  };
}

void boot();
