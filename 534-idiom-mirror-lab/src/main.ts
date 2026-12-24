import Phaser from 'phaser';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { IDIOMS } from './data/idioms';
import { LabAudio } from './audio';
import { MirrorScene } from './scenes/MirrorScene';
import { LabUI } from './ui/LabUI';
import type { GameStateSnapshot, MirrorMode, SaveData, ScreenMode } from './types';

const SAVE_KEY = 'idiom_mirror_lab_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  solvedIds: [],
  currentIndex: 0,
  streak: 0,
  bestStreak: 0,
  goldenStamps: 0,
  score: 0,
  highScore: 0,
  totalCalibrations: 0,
};

function hydrateSave(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SAVE, solvedIds: [] };
  const r = raw as Partial<SaveData>;
  const validIds = new Set(IDIOMS.map((x) => x.id));
  const solvedIds = Array.isArray(r.solvedIds)
    ? r.solvedIds.filter((id): id is string => typeof id === 'string' && validIds.has(id))
    : [];
  const currentIndex =
    typeof r.currentIndex === 'number' && Number.isFinite(r.currentIndex)
      ? Math.max(0, Math.min(IDIOMS.length - 1, Math.floor(r.currentIndex)))
      : 0;
  return {
    schemaVersion: 1,
    solvedIds,
    currentIndex,
    streak: Number.isFinite(r.streak) ? Math.max(0, Number(r.streak)) : 0,
    bestStreak: Number.isFinite(r.bestStreak) ? Math.max(0, Number(r.bestStreak)) : 0,
    goldenStamps: Number.isFinite(r.goldenStamps) ? Math.max(0, Number(r.goldenStamps)) : 0,
    score: Number.isFinite(r.score) ? Math.max(0, Number(r.score)) : 0,
    highScore: Number.isFinite(r.highScore) ? Math.max(0, Number(r.highScore)) : 0,
    totalCalibrations: Number.isFinite(r.totalCalibrations)
      ? Math.max(0, Number(r.totalCalibrations))
      : 0,
  };
}

async function bootstrap(): Promise<void> {
  // Wait for bundled OFL fonts before rendering
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Ignore font load errors in restricted environments
    }
  }

  const audio = new LabAudio();
  void audio.init();

  let save = hydrateSave(await loadState(SAVE_KEY, DEFAULT_SAVE));
  const solvedSet = new Set<string>(save.solvedIds);

  let screen: ScreenMode = 'title';
  let currentIndex = save.currentIndex;
  let dialIndex = 0;
  let mirrorMode: MirrorMode = solvedSet.has(IDIOMS[currentIndex].id) ? 'figurative' : 'literal';
  let hintUsedOnCurrent = false;
  let owlVisible = false;
  let paused = false;

  const mirrorScene = new MirrorScene();

  const buildSnapshot = (): GameStateSnapshot => {
    const entry = IDIOMS[currentIndex] ?? IDIOMS[0];
    const dialAngles = [-60, -20, 20, 60];
    return {
      screen,
      score: save.score,
      highScore: save.highScore,
      lives: 3,
      currentIndex,
      currentIdiomId: entry.id,
      dialIndex,
      mirrorMode,
      streak: save.streak,
      goldenStamps: save.goldenStamps,
      solvedCount: solvedSet.size,
      totalIdioms: IDIOMS.length,
      hintUsedOnCurrent,
      owlVisible,
      player: {
        x: currentIndex,
        y: dialIndex,
        dialAngle: dialAngles[dialIndex] ?? 0,
      },
    };
  };

  const persistSave = (): void => {
    save.solvedIds = Array.from(solvedSet);
    save.currentIndex = currentIndex;
    save.highScore = Math.max(save.highScore, save.score);
    save.bestStreak = Math.max(save.bestStreak, save.streak);
    void saveState(SAVE_KEY, save);
  };

  registerAutoSave(
    () => {
      save.solvedIds = Array.from(solvedSet);
      save.currentIndex = currentIndex;
      save.highScore = Math.max(save.highScore, save.score);
      return { [SAVE_KEY]: save };
    },
    { intervalMs: 12000 },
  );

  const syncWindowHandle = (): void => {
    if (window.game) {
      window.game.state = buildSnapshot();
    }
  };

  const refreshView = (): void => {
    const entry = IDIOMS[currentIndex];
    const solved = solvedSet.has(entry.id);
    ui.updateHud(currentIndex, IDIOMS.length, save.streak, solvedSet.size, save.goldenStamps);
    ui.renderIdiom(
      entry,
      dialIndex,
      mirrorMode,
      solved,
      owlVisible,
      currentIndex === IDIOMS.length - 1,
    );
    syncWindowHandle();
  };

  const loadIdiomAt = (index: number): void => {
    currentIndex = (index + IDIOMS.length) % IDIOMS.length;
    const entry = IDIOMS[currentIndex];
    const solved = solvedSet.has(entry.id);
    dialIndex = solved ? entry.correctIndex : 0;
    mirrorMode = solved ? 'figurative' : 'literal';
    hintUsedOnCurrent = false;
    owlVisible = false;
    mirrorScene.setIdiom(entry.id, solved, false);
    ui.setFeedback(
      solved ? `Stamped! “${entry.stampTitle}” is already in your collection.` : '',
      solved ? 'success' : 'neutral',
    );
    refreshView();
  };

  const startGame = (): void => {
    audio.unlockAndStartBgm();
    audio.playUiClick();
    screen = 'playing';
    ui.setScreen('playing');
    // Jump to first unsolved idiom if any
    const firstUnsolved = IDIOMS.findIndex((x) => !solvedSet.has(x.id));
    loadIdiomAt(firstUnsolved >= 0 ? firstUnsolved : 0);
    syncWindowHandle();
  };

  const selectDial = (idx: number): void => {
    if (screen !== 'playing') return;
    const entry = IDIOMS[currentIndex];
    if (solvedSet.has(entry.id)) return;
    const clamped = Math.max(0, Math.min(3, idx));
    if (clamped !== dialIndex) {
      dialIndex = clamped;
      audio.unlockAndStartBgm();
      audio.playDialClick();
      if (navigator.vibrate) navigator.vibrate(10);
      refreshView();
    }
  };

  const stepDial = (delta: number): void => {
    selectDial((dialIndex + delta + 4) % 4);
  };

  const calibrate = (): void => {
    if (screen !== 'playing') return;
    audio.unlockAndStartBgm();
    const entry = IDIOMS[currentIndex];
    if (solvedSet.has(entry.id)) return;

    if (dialIndex === entry.correctIndex) {
      solvedSet.add(entry.id);
      mirrorMode = 'morphing';
      owlVisible = false;
      mirrorScene.hideOwl();

      let earnedGolden = false;
      if (!hintUsedOnCurrent) {
        save.streak += 1;
        save.score += 100 + save.streak * 25;
        if (save.streak > 0 && save.streak % 3 === 0) {
          save.goldenStamps += 1;
          save.score += 150;
          earnedGolden = true;
        }
      } else {
        save.streak = 0;
        save.score += 75;
      }
      save.totalCalibrations += 1;

      mirrorScene.triggerMorph(earnedGolden);
      audio.playCalibrateMagic();
      window.setTimeout(() => audio.playStampThud(), 360);

      if (earnedGolden) {
        window.setTimeout(() => audio.playStreakFanfare(), 520);
        ui.showStreakToast(`★ 3-Streak Bonus! Golden Streak Medal Unlocked! ★`);
        ui.setFeedback(
          `Magnificent! “${entry.stampTitle}” + Golden Streak Medal unlocked!`,
          'success',
        );
      } else {
        ui.setFeedback(
          `Calibrated! Collector Stamp “${entry.stampTitle}” added to your Museum!`,
          'success',
        );
      }

      if (navigator.vibrate) navigator.vibrate([15, 30, 20]);
      persistSave();
      refreshView();
    } else {
      // Incorrect tuning: friendly owl swoops in with a rhyming clue
      save.streak = 0;
      hintUsedOnCurrent = true;
      owlVisible = true;
      mirrorScene.triggerWrongShake();
      audio.playWrong();
      window.setTimeout(() => audio.playOwlHoot(), 220);
      ui.setFeedback('Not quite! Professor Hoot perched on the mirror with a rhyming clue.', 'tryagain');
      persistSave();
      refreshView();
    }
  };

  const nextIdiom = (): void => {
    audio.playUiClick();
    if (solvedSet.size >= IDIOMS.length && currentIndex === IDIOMS.length - 1) {
      screen = 'gameover';
      ui.renderComplete(save.score, solvedSet.size, IDIOMS.length, save.goldenStamps);
      ui.setScreen('gameover');
      audio.playStreakFanfare();
      syncWindowHandle();
      return;
    }
    loadIdiomAt(currentIndex + 1);
  };

  const requestHint = (): void => {
    if (screen !== 'playing') return;
    audio.unlockAndStartBgm();
    if (!owlVisible) {
      hintUsedOnCurrent = true;
      save.streak = 0;
      owlVisible = true;
      mirrorScene.showOwl();
      audio.playOwlHoot();
      ui.setFeedback('Professor Hoot dropped a rhyming clue on the mirror!', 'neutral');
      persistSave();
      refreshView();
    } else {
      audio.playOwlHoot();
    }
  };

  const replayMorph = (): void => {
    audio.playCalibrateMagic();
    mirrorMode = 'morphing';
    mirrorScene.replayMorph();
    refreshView();
  };

  const openMuseum = (): void => {
    audio.unlockAndStartBgm();
    audio.playUiClick();
    screen = 'museum';
    ui.renderMuseum(IDIOMS, solvedSet, save.goldenStamps);
    ui.setScreen('museum');
    syncWindowHandle();
  };

  const closeMuseum = (): void => {
    audio.playUiClick();
    screen = 'playing';
    ui.setScreen('playing');
    syncWindowHandle();
  };

  const inspectIdiom = (idx: number): void => {
    audio.playUiClick();
    screen = 'playing';
    ui.setScreen('playing');
    loadIdiomAt(idx);
    mirrorScene.replayMorph();
    audio.playCalibrateMagic();
  };

  const restartRun = (): void => {
    audio.playUiClick();
    solvedSet.clear();
    save = {
      ...DEFAULT_SAVE,
      solvedIds: [],
      highScore: save.highScore,
      bestStreak: save.bestStreak,
    };
    persistSave();
    screen = 'playing';
    ui.setScreen('playing');
    loadIdiomAt(0);
  };

  const ui = new LabUI({
    onStart: startGame,
    onSelectDial: selectDial,
    onStepDial: stepDial,
    onCalibrate: calibrate,
    onNextIdiom: nextIdiom,
    onRequestHint: requestHint,
    onReplayMorph: replayMorph,
    onOpenMuseum: openMuseum,
    onCloseMuseum: closeMuseum,
    onInspectIdiom: inspectIdiom,
    onToggleMute: () => {
      const muted = audio.toggleMute();
      ui.setMuteState(muted);
    },
    onRestartRun: restartRun,
  });

  ui.setMuteState(audio.isMuted());
  ui.setScreen('title');

  mirrorScene.setCallbacks(
    () => {
      ui.setSceneReady();
      loadIdiomAt(currentIndex);
    },
    (rect) => {
      ui.syncMirrorOverlayLayout(rect);
    },
  );

  // Phaser 4 full-viewport responsive canvas
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#1b110a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [mirrorScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Hardware gamepad polling (D-pad / stick to spin dial, A to calibrate/next, B for hint, Y for museum)
  let prevPadButtons: boolean[] = [];
  const pollGamepad = (): void => {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (pad) {
      const pressed = (i: number): boolean => Boolean(pad.buttons[i]?.pressed) && !prevPadButtons[i];
      if (screen === 'title' && (pressed(0) || pressed(9))) {
        startGame();
      } else if (screen === 'playing') {
        if (pressed(14) || pressed(12)) stepDial(-1);
        if (pressed(15) || pressed(13)) stepDial(1);
        if (pressed(0)) {
          if (solvedSet.has(IDIOMS[currentIndex].id)) nextIdiom();
          else calibrate();
        }
        if (pressed(1)) requestHint();
        if (pressed(3)) openMuseum();
      } else if (screen === 'museum' && pressed(1)) {
        closeMuseum();
      }
      prevPadButtons = pad.buttons.map((b) => b.pressed);
    }
    window.requestAnimationFrame(pollGamepad);
  };
  window.requestAnimationFrame(pollGamepad);

  // Expose deterministic window.game handle for playtesting
  window.game = {
    state: buildSnapshot(),
    sim(seconds: number): void {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        if (!paused) mirrorScene.stepSimulation(dt);
      }
      if (mirrorMode === 'morphing') {
        mirrorMode = 'figurative';
      }
      refreshView();
    },
    pause(): void {
      paused = true;
      game.scene.pause('MirrorScene');
    },
    resume(): void {
      paused = false;
      game.scene.resume('MirrorScene');
    },
    selectDial,
    calibrate,
    openMuseum,
    closeMuseum,
    startGame,
  };
}

void bootstrap();
