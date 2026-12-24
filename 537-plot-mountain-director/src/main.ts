import Phaser from 'phaser';
import {
  loadState,
  registerAutoSave,
  saveState,
} from '@pillowfort/web-kit/platform';
import { StudioAudio } from './audio/StudioAudio';
import { StoryboardScene } from './scenes/StoryboardScene';
import { HudController } from './ui/HudController';
import { SaveData } from './types';

const SAVE_KEY = 'plot_mountain_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  completedStoryIds: [],
  unlockedDirectorsCuts: [],
  watchedDirectorsCuts: [],
  totalScore: 0,
  lastStoryIndex: 0,
};

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SAVE };
  const r = raw as Partial<SaveData>;
  return {
    schemaVersion: 1,
    completedStoryIds: Array.isArray(r.completedStoryIds)
      ? r.completedStoryIds.filter((s): s is string => typeof s === 'string')
      : [],
    unlockedDirectorsCuts: Array.isArray(r.unlockedDirectorsCuts)
      ? r.unlockedDirectorsCuts.filter((s): s is string => typeof s === 'string')
      : [],
    watchedDirectorsCuts: Array.isArray(r.watchedDirectorsCuts)
      ? r.watchedDirectorsCuts.filter((s): s is string => typeof s === 'string')
      : [],
    totalScore: Number.isFinite(r.totalScore) ? Number(r.totalScore) : 0,
    lastStoryIndex: Number.isFinite(r.lastStoryIndex)
      ? Math.max(0, Math.min(2, Number(r.lastStoryIndex)))
      : 0,
  };
}

async function bootstrap(): Promise<void> {
  // Ensure offline curated fonts are loaded before Phaser renders Canvas text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed gracefully if font loading fails
    }
  }

  const loaded = await loadState<SaveData>(SAVE_KEY, DEFAULT_SAVE);
  let currentSave = hydrateSave(loaded);

  const audio = new StudioAudio();
  void audio.preload();

  const scene = new StoryboardScene();
  scene.configure(audio, currentSave, (updated) => {
    currentSave = updated;
    void saveState(SAVE_KEY, currentSave);
  });

  // Register seamless tab-close & periodic auto-save
  registerAutoSave(() => ({ [SAVE_KEY]: currentSave }), {
    intervalMs: 12000,
    key: SAVE_KEY,
  });

  const hud = new HudController(scene, audio);
  void hud;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#f4e8cd',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Graceful WebGL context loss handling
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic window.game debug & playtest handle
  window.game = {
    get state() {
      return scene.getState();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
    },
    pause() {
      game.scene.pause('StoryboardScene');
    },
    resume() {
      game.scene.resume('StoryboardScene');
    },
    startStory(index: number) {
      scene.startStory(index);
    },
    placeCardAtStation(cardId: string, stationIndex: number) {
      return scene.placeCardAtStation(cardId, stationIndex);
    },
    triggerClue() {
      return scene.triggerClue();
    },
    toggleDirectorsCut() {
      return scene.toggleDirectorsCut();
    },
    startMiniFilm(useDirectorsCut?: boolean) {
      scene.startMiniFilm(useDirectorsCut);
    },
    skipCinema() {
      scene.skipCinema();
    },
  };
}

void bootstrap();
