import Phaser from 'phaser';
import { LEVELS } from './levels';
import { ChainEvaluation, GameHandle, GameStateSnapshot, LevelData, SaveData } from './types';
import { TabletopScene } from './scenes/TabletopScene';
import { WorkshopAudio } from './audio';
import { attachAutoSave, loadGameSave, persistGameSave } from './storage';

async function boot(): Promise<void> {
  // Wait for local OFL fonts so Canvas/WebGL text renders cleanly on first frame
  try {
    await document.fonts.ready;
  } catch {
    // Ignore if FontFaceSet unavailable
  }

  const audio = new WorkshopAudio();
  void audio.preload();

  const saveData: SaveData = await loadGameSave(LEVELS.length);
  attachAutoSave(() => saveData);

  // DOM References
  const titleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
  const btnPlay = document.getElementById('btn-play') as HTMLButtonElement;
  const topHud = document.getElementById('top-hud') as HTMLDivElement;
  const actionBar = document.getElementById('action-bar') as HTMLDivElement;
  const levelCategoryEl = document.getElementById('level-category') as HTMLSpanElement;
  const levelTitleEl = document.getElementById('level-title') as HTMLDivElement;
  const levelGoalEl = document.getElementById('level-goal') as HTMLDivElement;
  const levelPillsEl = document.getElementById('level-pills') as HTMLDivElement;
  const statusChipEl = document.getElementById('status-chip') as HTMLDivElement;
  const btnTopple = document.getElementById('btn-topple') as HTMLButtonElement;
  const btnReset = document.getElementById('btn-reset') as HTMLButtonElement;
  const btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  const stallBanner = document.getElementById('stall-banner') as HTMLDivElement;
  const stallTitleEl = document.getElementById('stall-title') as HTMLSpanElement;
  const stallTagEl = document.getElementById('stall-tag') as HTMLSpanElement;
  const stallReasonEl = document.getElementById('stall-reason') as HTMLParagraphElement;
  const btnRetryStall = document.getElementById('btn-retry-stall') as HTMLButtonElement;

  const victoryOverlay = document.getElementById('victory-overlay') as HTMLDivElement;
  const victoryHeadingEl = document.getElementById('victory-heading') as HTMLHeadingElement;
  const victorySubtitleEl = document.getElementById('victory-subtitle') as HTMLParagraphElement;
  const chainRecapEl = document.getElementById('chain-recap') as HTMLDivElement;
  const btnReplayLevel = document.getElementById('btn-replay-level') as HTMLButtonElement;
  const btnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;

  let tabletopScene: TabletopScene | null = null;
  let sceneReady = false;

  const updateMuteIcon = (): void => {
    btnMute.textContent = audio.isMuted() ? 'Audio: Off' : 'Audio: On';
  };
  updateMuteIcon();

  const renderLevelPills = (): void => {
    levelPillsEl.innerHTML = '';
    const activeIdx = tabletopScene ? tabletopScene.currentLevelIndex : saveData.currentLevelIndex;
    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-pill';
      if (idx === activeIdx) btn.classList.add('active');
      if (saveData.completedLevels.includes(lvl.id)) btn.classList.add('completed');
      btn.textContent = String(lvl.id);
      btn.title = `${lvl.id}. ${lvl.title}`;
      btn.addEventListener('click', () => {
        audio.unlockAndStartBgm();
        audio.playClick();
        selectLevel(idx);
      });
      levelPillsEl.appendChild(btn);
    });
  };

  const syncHud = (): void => {
    if (!tabletopScene) return;
    const lvl = tabletopScene.getCurrentLevel();
    const placed = tabletopScene.getPlacedIds();
    const filled = placed.filter(Boolean).length;
    const total = placed.length;

    levelCategoryEl.textContent = lvl.category;
    levelCategoryEl.className = `category-badge ${lvl.category.toLowerCase()}`;
    levelTitleEl.textContent = `${lvl.id}. ${lvl.title}`;
    levelGoalEl.textContent = lvl.prompt;

    const isPlaying = tabletopScene.screen === 'playing' || tabletopScene.screen === 'stalled';
    const isAnimating = tabletopScene.screen === 'animating';
    const isTitle = tabletopScene.screen === 'title';

    topHud.classList.toggle('visible', !isTitle);
    actionBar.classList.toggle('visible', !isTitle && tabletopScene.screen !== 'victory');

    btnTopple.disabled = isAnimating;
    btnTopple.classList.toggle('ready-pulse', isPlaying && filled === total);

    if (isAnimating) {
      statusChipEl.textContent = 'Running chain reaction…';
    } else if (filled === 0) {
      statusChipEl.textContent =
        lvl.redHerrings.length > 0
          ? `Place ${total} true causes (skip ${lvl.redHerrings.length} coincidences!)`
          : `Place ${total} tiles in Cause → Effect order`;
    } else if (filled < total) {
      statusChipEl.textContent = `${filled} of ${total} slots wired`;
    } else {
      statusChipEl.textContent = 'All slots wired! Hit Topple to test!';
    }

    if (tabletopScene.screen !== 'stalled') {
      stallBanner.classList.remove('visible');
    }
    if (tabletopScene.screen !== 'victory') {
      victoryOverlay.classList.remove('visible');
    }

    renderLevelPills();
    updateWindowGameState();
  };

  const showStallBanner = (evalResult: ChainEvaluation): void => {
    stallTitleEl.textContent = evalResult.stallTitle;
    stallTagEl.textContent = evalResult.stallTag;
    stallReasonEl.textContent = evalResult.stallReason;
    stallBanner.classList.add('visible');
    syncHud();
  };

  const showVictoryModal = (level: LevelData): void => {
    if (!saveData.completedLevels.includes(level.id)) {
      saveData.completedLevels.push(level.id);
    }
    saveData.totalClears += 1;
    void persistGameSave(saveData);

    const isLast = tabletopScene ? tabletopScene.currentLevelIndex >= LEVELS.length - 1 : false;
    victoryHeadingEl.textContent = isLast ? '🏆 Workshop Master!' : '🔔 Chain Complete!';
    victorySubtitleEl.textContent = level.summary;

    chainRecapEl.innerHTML = '';
    const allSteps = [level.trigger, ...level.solution];
    allSteps.forEach((step, idx) => {
      const row = document.createElement('div');
      row.className = 'recap-step';
      const badge = document.createElement('span');
      badge.className = idx === 0 ? 'recap-num trigger' : 'recap-num';
      badge.textContent = idx === 0 ? '▶' : String(idx);
      const text = document.createElement('span');
      text.textContent = idx === 0 ? `${step.label}` : `→ ${step.label}`;
      row.append(badge, text);
      chainRecapEl.appendChild(row);
    });

    btnNextLevel.textContent = isLast ? 'Play Again from Level 1' : 'Next Level →';
    victoryOverlay.classList.add('visible');
    syncHud();
  };

  const startGame = (): void => {
    if (!sceneReady || !tabletopScene) return;
    audio.unlockAndStartBgm();
    audio.playClick();
    titleOverlay.classList.add('hidden');
    tabletopScene.setScreen('playing');
    syncHud();
  };

  const selectLevel = (index: number): void => {
    if (!tabletopScene) return;
    const clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
    saveData.currentLevelIndex = clamped;
    void persistGameSave(saveData);
    stallBanner.classList.remove('visible');
    victoryOverlay.classList.remove('visible');
    titleOverlay.classList.add('hidden');
    tabletopScene.loadLevel(clamped, false);
    syncHud();
  };

  // Wire UI Events
  btnPlay.addEventListener('click', startGame);
  titleOverlay.addEventListener('click', (e) => {
    if (e.target === titleOverlay && sceneReady) startGame();
  });

  btnTopple.addEventListener('click', () => {
    if (!tabletopScene) return;
    audio.unlockAndStartBgm();
    tabletopScene.runChain();
  });

  btnReset.addEventListener('click', () => {
    if (!tabletopScene) return;
    audio.unlockAndStartBgm();
    stallBanner.classList.remove('visible');
    tabletopScene.resetTrack();
  });

  btnMute.addEventListener('click', () => {
    audio.toggleMute();
    updateMuteIcon();
    updateWindowGameState();
  });

  btnRetryStall.addEventListener('click', () => {
    if (!tabletopScene) return;
    audio.playClick();
    stallBanner.classList.remove('visible');
    tabletopScene.recoverFromStall();
  });

  btnReplayLevel.addEventListener('click', () => {
    if (!tabletopScene) return;
    audio.playClick();
    selectLevel(tabletopScene.currentLevelIndex);
  });

  btnNextLevel.addEventListener('click', () => {
    if (!tabletopScene) return;
    audio.playClick();
    const nextIdx = (tabletopScene.currentLevelIndex + 1) % LEVELS.length;
    selectLevel(nextIdx);
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (!sceneReady || !tabletopScene) return;
    if (tabletopScene.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
      e.preventDefault();
      startGame();
      return;
    }
    if (e.code === 'Space' || e.code === 'Enter') {
      if (tabletopScene.screen === 'playing') {
        e.preventDefault();
        tabletopScene.runChain();
      } else if (tabletopScene.screen === 'stalled') {
        e.preventDefault();
        stallBanner.classList.remove('visible');
        tabletopScene.recoverFromStall();
      } else if (tabletopScene.screen === 'victory') {
        e.preventDefault();
        selectLevel((tabletopScene.currentLevelIndex + 1) % LEVELS.length);
      }
    } else if (e.key === 'r' || e.key === 'R') {
      if (tabletopScene.screen === 'playing' || tabletopScene.screen === 'stalled') {
        tabletopScene.resetTrack();
      }
    } else if (e.key === 'm' || e.key === 'M') {
      audio.toggleMute();
      updateMuteIcon();
      updateWindowGameState();
    }
  });

  // Boot Phaser 4 Game
  const sceneInstance = new TabletopScene();
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#1d4d3e',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      roundPixels: false,
    },
    scene: [sceneInstance],
  });

  // Pass callbacks via scene start once booted
  game.scene.start('TabletopScene', {
    levelIndex: saveData.currentLevelIndex,
    callbacks: {
      audio,
      onReady: () => {
        tabletopScene = game.scene.getScene('TabletopScene') as TabletopScene;
        sceneReady = true;
        btnPlay.disabled = false;
        btnPlay.textContent = '▶ Play Workshop';
        syncHud();
      },
      onStateChange: () => {
        syncHud();
      },
      onChainStalled: (evalResult: ChainEvaluation) => {
        showStallBanner(evalResult);
      },
      onLevelComplete: (level: LevelData) => {
        showVictoryModal(level);
      },
    },
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });

  // Register deterministic window.game handle
  const buildStateSnapshot = (): GameStateSnapshot => {
    const lvl = tabletopScene ? tabletopScene.getCurrentLevel() : LEVELS[0];
    const placed = tabletopScene ? tabletopScene.getPlacedIds() : [];
    const screen = tabletopScene ? tabletopScene.screen : 'title';
    return {
      screen,
      score: saveData.completedLevels.length * 100,
      lives: 3,
      levelIndex: tabletopScene ? tabletopScene.currentLevelIndex : 0,
      levelId: lvl.id,
      levelTitle: lvl.title,
      completedLevels: [...saveData.completedLevels],
      placedIds: placed,
      totalSlots: lvl.solution.length,
      filledSlots: placed.filter(Boolean).length,
      muted: audio.isMuted(),
      player: { x: 0, y: 0 },
    };
  };

  const gameHandle: GameHandle = {
    state: buildStateSnapshot(),
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const now = performance.now();
      for (let i = 0; i < steps; i++) {
        game.step(now + i * 16.6667, 16.6667);
      }
      updateWindowGameState();
    },
    pause() {
      game.scene.pause('TabletopScene');
    },
    resume() {
      game.scene.resume('TabletopScene');
    },
    startGame,
    selectLevel,
    placeTileInSlot(cardId: string, slotIndex: number) {
      if (!tabletopScene) return false;
      return tabletopScene.placeCardInSlot(cardId, slotIndex, false);
    },
    runChain() {
      tabletopScene?.runChain();
    },
    resetTrack() {
      tabletopScene?.resetTrack();
    },
  };

  function updateWindowGameState(): void {
    gameHandle.state = buildStateSnapshot();
  }

  window.game = gameHandle;
}

void boot();
