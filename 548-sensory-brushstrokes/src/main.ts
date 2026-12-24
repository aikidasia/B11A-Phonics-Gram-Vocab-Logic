import Phaser from 'phaser';
import { createAudio } from '@pillowfort/web-kit/audio';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { SCENE_LEVELS, SENSE_META } from './data/scenes';
import { WatercolorScene } from './scenes/WatercolorScene';
import { StudioUI } from './ui/StudioUI';
import type { GameScreen, GameStateSnapshot, SaveProgress } from './types';

const DEFAULT_SAVE: SaveProgress = {
  schemaVersion: 1,
  completedScenes: [],
  bestScore: 0,
  currentSceneIndex: 0,
};

async function boot(): Promise<void> {
  // Wait for bundled OFL fonts before rendering
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font load errors in headless environments
    }
  }

  // Audio setup (unlocked on first user gesture)
  const audio = createAudio({
    bgmVolume: 0.28,
    sfxVolume: 0.65,
    muteStorageKey: 'sensory_brushstrokes_muted',
  });

  let audioLoading = false;
  let audioReady = false;
  let audioUnlocked = false;
  const ensureAudioStarted = async (): Promise<void> => {
    if (!audioUnlocked) {
      audioUnlocked = true;
      audio.unlock();
    }
    if (!audioLoading) {
      audioLoading = true;
      await audio.load({
        bgm: 'assets/audio/bgm_studio.mp3',
        pickup: 'assets/audio/sfx_pickup.wav',
        bloom: 'assets/audio/sfx_bloom.wav',
        wobble: 'assets/audio/sfx_wobble.wav',
        complete: 'assets/audio/sfx_complete.wav',
        click: 'assets/audio/sfx_click.wav',
      });
      audioReady = true;
    }
    if (audioReady) {
      audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
    }
  };

  const safePlaySfx = (key: string, opts?: { volume?: number; jitter?: number }): void => {
    if (!audioReady) return;
    audio.playSfx(key, opts);
  };

  // Load persistent progress safely
  const rawSave = await loadState<Partial<SaveProgress>>('sensory_brushstrokes_save', DEFAULT_SAVE);
  const save: SaveProgress = {
    schemaVersion: 1,
    completedScenes: Array.isArray(rawSave?.completedScenes)
      ? rawSave.completedScenes.filter((s): s is string => typeof s === 'string')
      : [],
    bestScore: Number.isFinite(rawSave?.bestScore) ? Number(rawSave.bestScore) : 0,
    currentSceneIndex:
      Number.isFinite(rawSave?.currentSceneIndex) &&
      Number(rawSave.currentSceneIndex) >= 0 &&
      Number(rawSave.currentSceneIndex) < SCENE_LEVELS.length
        ? Number(rawSave.currentSceneIndex)
        : 0,
  };

  // Runtime state
  let screen: GameScreen = 'title';
  let sceneIndex = 0;
  let score = 0;
  let streak = 0;
  let filledSlots = new Set<string>();
  let completedThisRun = new Set<string>();
  let selectedChipId: string | null = null;
  let draggingChipId: string | null = null;
  let paused = false;

  const wcScene = new WatercolorScene();

  const buildSnapshot = (): GameStateSnapshot => {
    const level = SCENE_LEVELS[sceneIndex] ?? SCENE_LEVELS[0];
    return {
      screen,
      score,
      lives: 5,
      streak,
      sceneIndex,
      sceneId: level.id,
      sceneTitle: level.title,
      filledCount: filledSlots.size,
      totalSlots: level.slots.length,
      completedScenes: completedThisRun.size,
      totalScenes: SCENE_LEVELS.length,
      muted: audio.isMuted(),
      player: {
        selectedChipId,
        draggingChipId,
      },
    };
  };

  const syncHandleState = (): void => {
    if (window.game) {
      window.game.state = buildSnapshot();
    }
  };

  const persistProgress = (): void => {
    save.bestScore = Math.max(save.bestScore, score);
    save.currentSceneIndex = sceneIndex;
    saveState('sensory_brushstrokes_save', save).catch(() => {});
  };

  const startLevel = (index: number): void => {
    sceneIndex = Math.max(0, Math.min(SCENE_LEVELS.length - 1, index));
    const level = SCENE_LEVELS[sceneIndex];
    filledSlots.clear();
    screen = 'playing';

    ui.showStudio();
    ui.renderScene(level, sceneIndex, SCENE_LEVELS.length);
    ui.setScore(score);

    // Defer layout sync one frame so DOM rect of #canvas-window is finalized
    wcScene.loadSceneLevel(level, false);
    requestAnimationFrame(() => wcScene.syncLayout());
    syncHandleState();
  };

  const attemptPlace = (chipId: string, slotId: string): { ok: boolean; reason?: string } => {
    if (screen !== 'playing') return { ok: false };
    const level = SCENE_LEVELS[sceneIndex];
    const slot = level.slots.find((s) => s.id === slotId);
    const chip = level.chips.find((c) => c.id === chipId);
    if (!slot || !chip || filledSlots.has(slotId)) {
      return { ok: false };
    }

    if (chip.id === slot.targetChipId) {
      filledSlots.add(slotId);
      streak += 1;
      score += 100 + Math.min(streak - 1, 4) * 20;
      ui.setScore(score);
      ui.markSlotFilled(slotId, chip);
      wcScene.triggerSenseBloom(slot.sense, slot.bloomX, slot.bloomY, slot.bloomRadius);
      safePlaySfx('bloom', { volume: 0.72, jitter: 0.05 });

      if (navigator.vibrate) {
        try {
          navigator.vibrate(15);
        } catch {
          // Ignore unsupported vibrate
        }
      }

      // Check scene completion
      if (filledSlots.size >= level.slots.length) {
        screen = 'celebration';
        score += 150;
        ui.setScore(score);
        completedThisRun.add(level.id);
        if (!save.completedScenes.includes(level.id)) {
          save.completedScenes.push(level.id);
        }
        persistProgress();

        wcScene.triggerFullBloom();
        safePlaySfx('complete', { volume: 0.8 });
        ui.showCelebration(sceneIndex >= SCENE_LEVELS.length - 1);
      }

      syncHandleState();
      return { ok: true };
    }

    // Mismatch: gentle wobble + ink splash + educational hint
    streak = 0;
    safePlaySfx('wobble', { volume: 0.6 });
    wcScene.triggerInkSplash();
    let reason: string;
    if (chip.isDecoy) {
      reason = chip.decoyHint ?? 'That word tells instead of showing! Pick a vivid sensory detail.';
    } else {
      const chipSense = SENSE_META[chip.sense].label;
      reason = `That's a ${chipSense} detail! ${slot.nudgeHint}`;
    }
    syncHandleState();
    return { ok: false, reason };
  };

  const ui = new StudioUI({
    onStartGame: () => {
      ensureAudioStarted().catch(() => {});
      safePlaySfx('click', { volume: 0.6 });
      score = 0;
      streak = 0;
      completedThisRun.clear();
      startLevel(0);
    },
    onAttemptPlace: (chipId, slotId) => {
      ensureAudioStarted().catch(() => {});
      return attemptPlace(chipId, slotId);
    },
    onPickupChip: () => {
      ensureAudioStarted().catch(() => {});
      safePlaySfx('pickup', { volume: 0.55, jitter: 0.08 });
    },
    onNextScene: () => {
      safePlaySfx('click', { volume: 0.6 });
      if (sceneIndex + 1 < SCENE_LEVELS.length) {
        startLevel(sceneIndex + 1);
      } else {
        screen = 'gameover';
        persistProgress();
        ui.showVictory(score, completedThisRun.size, SCENE_LEVELS.length, save.bestScore);
        syncHandleState();
      }
    },
    onReplayAll: () => {
      audio.playSfx('click', { volume: 0.6 });
      score = 0;
      streak = 0;
      completedThisRun.clear();
      startLevel(0);
    },
    onToggleMute: () => {
      const muted = audio.toggleMute();
      ui.setMuted(muted);
      syncHandleState();
    },
    onSelectionChange: (sel, drag) => {
      selectedChipId = sel;
      draggingChipId = drag;
      syncHandleState();
    },
  });

  ui.setMuted(audio.isMuted());

  wcScene.setOnReady(() => {
    ui.setReady();
    syncHandleState();
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'phaser-host',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#efe6d5',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: '100%',
      height: '100%',
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [wcScene],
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

  // Periodic & tab-close autosave
  registerAutoSave(
    () => ({
      sensory_brushstrokes_save: {
        ...save,
        bestScore: Math.max(save.bestScore, score),
        currentSceneIndex: sceneIndex,
      },
    }),
    { intervalMs: 12000 }
  );

  // Expose typed window.game handle for deterministic testing & debugging
  window.game = {
    state: buildSnapshot(),
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        wcScene.stepSimulation(dt);
      }
      syncHandleState();
    },
    pause() {
      paused = true;
      game.scene.pause('WatercolorScene');
    },
    resume() {
      paused = false;
      game.scene.resume('WatercolorScene');
    },
    startGame() {
      score = 0;
      streak = 0;
      completedThisRun.clear();
      startLevel(0);
    },
    nextScene() {
      if (sceneIndex + 1 < SCENE_LEVELS.length) {
        startLevel(sceneIndex + 1);
      } else {
        screen = 'gameover';
        persistProgress();
        ui.showVictory(score, completedThisRun.size, SCENE_LEVELS.length, save.bestScore);
        syncHandleState();
      }
    },
    selectScene(index: number) {
      startLevel(index);
    },
    placeChip(chipId: string, slotId: string) {
      const res = attemptPlace(chipId, slotId);
      if (!res.ok && res.reason) {
        ui.showMismatchFeedback(chipId, slotId, res.reason);
      }
      return res.ok;
    },
    toggleMute() {
      const muted = audio.toggleMute();
      ui.setMuted(muted);
      syncHandleState();
      return muted;
    },
  };

  // Prevent unused lint warning on paused
  void paused;
}

boot();
