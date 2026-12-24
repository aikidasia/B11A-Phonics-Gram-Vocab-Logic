import Phaser from 'phaser';
import { SwitchyardScene } from './scenes/SwitchyardScene';
import type { GameMode, PersistentRecords, SightWordEntry } from './types';

async function boot(): Promise<void> {
  // Wait for offline OFL fonts before rendering Phaser canvas text
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1500)),
      ]);
    } catch {
      // Proceed with fallback fonts
    }
  }

  const titleModal = document.getElementById('title-modal') as HTMLDivElement;
  const summaryModal = document.getElementById('summary-modal') as HTMLDivElement;
  const playBtn = document.getElementById('play-btn') as HTMLButtonElement;
  const replayBtn = document.getElementById('replay-btn') as HTMLButtonElement;
  const modeShiftBtn = document.getElementById('mode-shift-btn') as HTMLButtonElement;
  const modeEndlessBtn = document.getElementById('mode-endless-btn') as HTMLButtonElement;
  const controlsHint = document.getElementById('controls-hint') as HTMLDivElement;
  const titleHighScore = document.getElementById('title-highscore') as HTMLDivElement;

  const statScore = document.getElementById('stat-score') as HTMLDivElement;
  const statAccuracy = document.getElementById('stat-accuracy') as HTMLDivElement;
  const statStreak = document.getElementById('stat-streak') as HTMLDivElement;
  const reviewChips = document.getElementById('review-chips') as HTMLDivElement;
  const summaryHeading = document.getElementById('summary-heading') as HTMLHeadingElement;

  let selectedMode: GameMode = 'shift';

  // Touch-aware control prompt
  if (window.matchMedia?.('(pointer: coarse)').matches) {
    controlsHint.textContent = 'Tap a wooden sight-word sign to flip the track lever!';
  }

  const setMode = (mode: GameMode) => {
    selectedMode = mode;
    modeShiftBtn.classList.toggle('active', mode === 'shift');
    modeEndlessBtn.classList.toggle('active', mode === 'endless');
  };
  modeShiftBtn.addEventListener('click', () => setMode('shift'));
  modeEndlessBtn.addEventListener('click', () => setMode('endless'));

  const scene = new SwitchyardScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#4e311d',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  const launchPlay = (mode: GameMode = selectedMode) => {
    titleModal.classList.add('hidden');
    summaryModal.classList.add('hidden');
    scene.startGame(mode);
  };

  scene.onReady = (records: PersistentRecords) => {
    playBtn.disabled = false;
    playBtn.textContent = 'Start Shift';
    if (records.highScore > 0) {
      titleHighScore.textContent = `Best Score: ${records.highScore} · Best Streak: ${records.bestStreak}`;
    } else {
      titleHighScore.textContent = '';
    }
  };

  scene.onShiftComplete = (summary) => {
    statScore.textContent = String(summary.score);
    statAccuracy.textContent = `${summary.accuracy}%`;
    statStreak.textContent = String(summary.bestStreak);

    if (summary.accuracy >= 90) {
      summaryHeading.textContent = 'Master Stationmaster!';
    } else if (summary.accuracy >= 70) {
      summaryHeading.textContent = 'Great Switching!';
    } else {
      summaryHeading.textContent = 'Nice Practice Shift!';
    }

    reviewChips.innerHTML = '';
    if (summary.missedWords.length === 0) {
      const perfect = document.createElement('div');
      perfect.className = 'perfect-note';
      perfect.textContent = 'Perfect shift! Every express train stayed right on track!';
      reviewChips.appendChild(perfect);
    } else {
      summary.missedWords.forEach((entry: SightWordEntry) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'review-chip';
        chip.innerHTML = `🔊 <span>${entry.prefix}<span class="tricky-highlight">${entry.tricky}</span>${entry.suffix}</span>`;
        chip.addEventListener('click', () => scene.speakWord(entry.word));
        reviewChips.appendChild(chip);
      });
    }

    summaryModal.classList.remove('hidden');
  };

  playBtn.addEventListener('click', () => launchPlay(selectedMode));
  replayBtn.addEventListener('click', () => launchPlay(selectedMode));

  // Expose deterministic window.game handle for playtesting & debugging
  window.game = {
    get state() {
      return scene.gameState;
    },
    sim(seconds: number) {
      const step = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / step));
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(step);
      }
    },
    pause() {
      scene.pauseGame();
    },
    resume() {
      scene.resumeGame();
    },
    selectBranch(index: number) {
      scene.selectBranch(index);
    },
    replayPA() {
      scene.replayPA();
    },
    startGame(mode?: GameMode) {
      launchPlay(mode ?? selectedMode);
    },
  };
}

void boot();
