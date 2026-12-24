import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { WorkshopAudio } from './audio';
import { UIController } from './ui';
import { WorkshopScene } from './scenes/WorkshopScene';
import type { SaveData } from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 0,
  completions: 0,
};

async function boot(): Promise<void> {
  // Wait for local OFL fonts so Canvas/Phaser text uses Spectral & VarelaRound
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed gracefully if fonts API rejects
    }
  }

  const audio = new WorkshopAudio();
  void audio.preload();

  const rawSave = await loadState<Partial<SaveData>>('clockwork_verb_lock_save', DEFAULT_SAVE);
  const saveData: SaveData = {
    schemaVersion: 1,
    highScore: Number.isFinite(rawSave?.highScore) ? Number(rawSave.highScore) : 0,
    bestStreak: Number.isFinite(rawSave?.bestStreak) ? Number(rawSave.bestStreak) : 0,
    completions: Number.isFinite(rawSave?.completions) ? Number(rawSave.completions) : 0,
  };

  const workshopScene = new WorkshopScene();

  const ui = new UIController({
    onStart: () => workshopScene.startNewRun(),
    onPlayAgain: () => workshopScene.startNewRun(),
    onToggleMute: () => audio.toggleMute(),
  });
  ui.setMutedVisual(audio.isMuted());

  workshopScene.setDeps({
    audio,
    ui,
    initialHighScore: saveData.highScore,
    onSaveProgress: (highScore, bestStreak, completedRun) => {
      saveData.highScore = Math.max(saveData.highScore, highScore);
      saveData.bestStreak = Math.max(saveData.bestStreak, bestStreak);
      if (completedRun) saveData.completions += 1;
      void saveState('clockwork_verb_lock_save', saveData);
    },
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    backgroundColor: '#120e18',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [workshopScene],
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

  // Deterministic window.game handle for pf-inspect and pf-playtest
  window.game = {
    get state() {
      return workshopScene.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        workshopScene.stepSimulation(dt);
      }
    },
    pause() {
      game.scene.pause('WorkshopScene');
    },
    resume() {
      game.scene.resume('WorkshopScene');
    },
  };
}

void boot();
