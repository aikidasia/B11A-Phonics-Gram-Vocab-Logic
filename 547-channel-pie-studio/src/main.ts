import Phaser from 'phaser';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { StudioScene } from './scenes/StudioScene';
import { studioAudio } from './audio';
import type { ChannelId, GameStats, ScreenMode } from './types';

const HIGH_SCORE_KEY = 'channel_pie_high_score';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => unknown } })
    ?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as
    | { _renderOptions?: { wrapFrame?: boolean } }
    | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as
    | {
        _hwRepeatPatched?: boolean;
        run: (ctx: unknown, go: { isCropped?: boolean }, el: unknown) => void;
        frame?: {
          u0: number;
          v0: number;
          u1: number;
          v1: number;
          source?: { glTexture?: { wrapS: number; wrapT: number } };
        };
        uvMatrix?: { quad: number[] };
      }
    | undefined;

  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (ctx: unknown, go: { isCropped?: boolean }, el: unknown) {
    origRun.call(this, ctx, go, el);
    const f = this.frame;
    const glTex = f?.source?.glTexture;
    const hwRepeat =
      !go.isCropped &&
      glTex?.wrapS === Phaser.Textures.WrapMode.REPEAT &&
      glTex?.wrapT === Phaser.Textures.WrapMode.REPEAT &&
      f.u0 === 0 &&
      f.v0 === 1 &&
      f.u1 === 1 &&
      f.v1 === 0;
    if (submitter._renderOptions) {
      submitter._renderOptions.wrapFrame = !hwRepeat;
    }
    if (hwRepeat && this.uvMatrix?.quad) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function boot(): Promise<void> {
  // Wait for local offline OFL fonts before creating canvas text
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  let highScore = await loadState<number>(HIGH_SCORE_KEY, 0);
  if (!Number.isFinite(highScore) || highScore < 0) highScore = 0;

  // Preload audio assets in the background (unlocks on first user gesture)
  void studioAudio.init();

  // DOM overlay elements
  const titleModal = document.getElementById('title-modal')!;
  const summaryModal = document.getElementById('summary-modal')!;
  const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  const btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
  const btnEndless = document.getElementById('btn-endless') as HTMLButtonElement;
  const controlsHint = document.getElementById('controls-hint')!;
  const titleBestScore = document.getElementById('title-best-score')!;
  const summaryBestScore = document.getElementById('summary-best-score')!;
  const summaryPill = document.getElementById('summary-pill')!;
  const summaryTitle = document.getElementById('summary-title')!;
  const summarySubtitle = document.getElementById('summary-subtitle')!;
  const statScore = document.getElementById('stat-score')!;
  const statAccuracy = document.getElementById('stat-accuracy')!;
  const statStreak = document.getElementById('stat-streak')!;
  const statHybrids = document.getElementById('stat-hybrids')!;

  // Device-aware control prompt copy
  if (window.matchMedia?.('(pointer: coarse)').matches) {
    controlsHint.innerHTML =
      'Tap a glowing <strong>Channel Monitor</strong> or drag a script card to route it!';
  }

  const updateBestScoreLabels = () => {
    const label = highScore > 0 ? `STUDIO RECORD: ${highScore.toLocaleString()} PTS` : '';
    titleBestScore.textContent = label;
    summaryBestScore.textContent = label;
  };
  updateBestScoreLabels();

  const studioScene = new StudioScene();
  let sceneReady = false;

  const startRun = (endless = false) => {
    if (!sceneReady) return;
    titleModal.classList.add('hidden');
    summaryModal.classList.add('hidden');
    studioScene.startBroadcast(endless);
  };

  studioScene.setCallbacks(
    {
      onReady: () => {
        sceneReady = true;
        btnStart.disabled = false;
      },
      onHighScore: (newHigh: number) => {
        if (newHigh > highScore) {
          highScore = newHigh;
          updateBestScoreLabels();
          void saveState(HIGH_SCORE_KEY, highScore);
        }
      },
      onStateChange: (mode: ScreenMode, stats: GameStats) => {
        if (mode === 'gameover' || mode === 'victory') {
          const total = stats.correctCount + stats.wrongCount;
          const acc = total > 0 ? Math.round((stats.correctCount / total) * 100) : 100;

          statScore.textContent = stats.score.toLocaleString();
          statAccuracy.textContent = `${acc}%`;
          statStreak.textContent = `${stats.bestStreak}`;
          statHybrids.textContent = `${stats.hybridsSpotted}`;

          if (mode === 'victory') {
            summaryPill.innerHTML = '<span class="on-air-dot"></span> ALL SHIFTS COMPLETE';
            summaryTitle.textContent = 'BROADCAST LEGEND!';
            summarySubtitle.textContent =
              'You mastered Persuade, Inform, Entertain—and spotted tricky Hybrids!';
            btnEndless.classList.remove('hidden');
          } else {
            summaryPill.innerHTML = '<span class="on-air-dot"></span> SIGNAL LOST';
            summaryTitle.textContent = 'OFF AIR!';
            summarySubtitle.textContent =
              'Too much static knocked the station off air. Ready for another broadcast?';
            btnEndless.classList.add('hidden');
          }

          updateBestScoreLabels();
          summaryModal.classList.remove('hidden');
        }
      },
    },
    highScore
  );

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0d121a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [studioScene],
  });

  // WebGL context lost safeguard
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // UI Button bindings
  btnStart.addEventListener('click', () => startRun(false));
  btnReplay.addEventListener('click', () => startRun(false));
  btnEndless.addEventListener('click', () => startRun(true));

  // Keyboard shortcuts for Start / Replay when modal is open
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Enter' && e.code !== 'Space') return;
    if (!titleModal.classList.contains('hidden') && sceneReady) {
      e.preventDefault();
      startRun(false);
    } else if (!summaryModal.classList.contains('hidden')) {
      e.preventDefault();
      startRun(false);
    }
  });

  // Periodic & tab-close autosave of lifetime high score
  registerAutoSave(() => ({ [HIGH_SCORE_KEY]: highScore }), { intervalMs: 15000 });

  // Expose deterministic debug/state handle for pf-playtest
  window.game = {
    get state() {
      return studioScene.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        studioScene.stepSimulation(dt);
      }
    },
    startGame(endless = false) {
      startRun(endless);
    },
    routeChannel(channel: ChannelId) {
      studioScene.routeActiveScript(channel);
    },
    pause() {
      game.scene.pause('StudioScene');
    },
    resume() {
      game.scene.resume('StudioScene');
    },
  };
}

void boot();
