import Phaser from 'phaser';
import { SoundEngine } from './audio/soundEngine';
import { TownScene } from './scenes/TownScene';
import { GameUI } from './ui/GameUI';
import type { GameHandle } from './types';

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Continue even if font readiness rejects
    }
  }

  const sound = new SoundEngine();
  const townScene = new TownScene();

  let ui: GameUI | null = null;

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'phaser-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#7bb661',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [townScene],
  });

  // Handle WebGL context loss gracefully
  phaserGame.canvas?.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
  });

  ui = new GameUI(sound, {
    onStartGame: () => {
      townScene.setDemoMode(false);
    },
    onActorStateChange: (actorState, popActor) => {
      townScene.updateActorState(actorState, popActor);
    },
    onSentenceCompleted: (isGoldenHarvest, upgradeIndex) => {
      if (isGoldenHarvest) {
        townScene.triggerGoldenHarvest(upgradeIndex);
      } else {
        townScene.triggerSentenceCelebration();
      }
    },
    onResetUpgrades: () => {
      townScene.setUpgradesUnlocked(0);
    },
  });

  const gameHandle: GameHandle = {
    get state() {
      return ui!.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        townScene.stepSim(dt);
      }
    },
    pause() {
      phaserGame.scene.pause('TownScene');
    },
    resume() {
      phaserGame.scene.resume('TownScene');
    },
    placeChipById(chipId: string, slotId: string) {
      return ui!.placeChipById(chipId, slotId);
    },
    clearSlot(slotId: string) {
      ui!.clearSlot(slotId);
    },
    useEraser() {
      return ui!.useEraser();
    },
    useCompass() {
      return ui!.useCompass();
    },
    nextLevel() {
      ui!.nextLevel();
    },
  };

  window.game = gameHandle;
}

void boot();
