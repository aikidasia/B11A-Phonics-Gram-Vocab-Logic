import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { LibraryScene } from './scenes/LibraryScene';
import { SummaryData } from './types';
import { preloadAudio, unlockAndStartBgm } from './audio';

const HIGH_SCORE_KEY = 'sunlit_shelf_sorter_highscore';

async function bootstrap(): Promise<void> {
  // Wait for local OFL fonts so canvas text renders with Spectral & VarelaRound
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback safely if font API rejects
    }
  }

  // Kick off audio preloading in background
  preloadAudio().catch(() => {});

  let highScore = await loadState<number>(HIGH_SCORE_KEY, 0);

  // Device-aware controls hint
  const controlsHint = document.getElementById('controls-hint');
  if (controlsHint && window.matchMedia?.('(pointer: coarse)').matches) {
    controlsHint.textContent =
      'Tap a shelf bay or drag a book onto the matching guide words!';
  }

  const titleOverlay = document.getElementById('title-overlay')!;
  const summaryOverlay = document.getElementById('summary-overlay')!;
  const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  const btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
  const btnEndless = document.getElementById('btn-endless') as HTMLButtonElement;

  const summaryBadge = document.getElementById('summary-badge')!;
  const summaryTitle = document.getElementById('summary-title')!;
  const summarySubtitle = document.getElementById('summary-subtitle')!;
  const statScore = document.getElementById('stat-score')!;
  const statStreak = document.getElementById('stat-streak')!;
  const statSorted = document.getElementById('stat-sorted')!;
  const statAccuracy = document.getElementById('stat-accuracy')!;

  const scene = new LibraryScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#2b1d12',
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

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        scene.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        scene.setPaused(false);
      });
    }
  });

  const startPlay = (endless = false): void => {
    unlockAndStartBgm();
    titleOverlay.classList.add('hidden');
    summaryOverlay.classList.add('hidden');
    scene.startNewGame(endless);
  };

  scene.setCallbacks({
    onReady: () => {
      btnStart.disabled = false;
      btnStart.textContent = 'Start Sorting';
    },
    onHighScore: (newScore: number) => {
      if (newScore > highScore) {
        highScore = newScore;
        saveState(HIGH_SCORE_KEY, highScore).catch(() => {});
      }
    },
    getHighScore: () => highScore,
    onSummary: (data: SummaryData) => {
      summaryBadge.textContent = data.victory
        ? '✦ Master Librarian Shift Complete ✦'
        : '✦ Shift Finished ✦';
      summaryTitle.textContent = data.victory ? 'Splendid Sorting!' : 'Return Chute Full!';
      summarySubtitle.textContent = data.victory
        ? `You mastered alphabetical tie-breakers up to the 4th letter! High Score: ${data.highScore}`
        : `Reached Wave ${data.waveReached} · High Score: ${data.highScore}. Ready for another sunlit shift?`;
      statScore.textContent = String(data.score);
      statStreak.textContent = String(data.bestStreak);
      statSorted.textContent = String(data.booksSorted);
      statAccuracy.textContent = `${data.accuracy}%`;

      if (data.victory) {
        btnEndless.classList.remove('hidden');
      } else {
        btnEndless.classList.add('hidden');
      }
      summaryOverlay.classList.remove('hidden');
    },
  });

  btnStart.addEventListener('click', () => startPlay(false));
  btnReplay.addEventListener('click', () => startPlay(false));
  btnEndless.addEventListener('click', () => startPlay(true));

  // Allow Enter/Space on title screen once ready
  window.addEventListener('keydown', (ev) => {
    if (
      !titleOverlay.classList.contains('hidden') &&
      !btnStart.disabled &&
      (ev.key === 'Enter' || ev.key === ' ')
    ) {
      ev.preventDefault();
      startPlay(false);
    }
  });

  // Expose deterministic window.game handle for automated playtesting
  window.game = {
    get state() {
      return scene.getStateSnapshot();
    },
    sim(seconds: number) {
      scene.sim(seconds);
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    startGame(endless = false) {
      startPlay(endless);
    },
    placeInBay(bayIndex: number) {
      return scene.placeActiveBookInBay(bayIndex);
    },
  };
}

bootstrap();
