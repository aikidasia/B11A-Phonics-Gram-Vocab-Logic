import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { GameScene } from './scenes/GameScene';
import { GameUI } from './ui';
import { isMuted, playSfx, toggleMute, unlockAndStartAudio } from './audio';
import { ROUNDS } from './data/rounds';
import type { PersistedSave } from './types';

const SAVE_KEY = 'royal_herald_stamp_save_v1';
const DEFAULT_SAVE: PersistedSave = { bestScore: 0, bestStreak: 0 };

/**
 * Enables continuous hardware-repeated UVs on full-frame REPEAT textures for
 * Phaser 4 TileSprites when trilinear mipmapping is active, avoiding 1-2px
 * tile border seams.
 */
function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => any } })
    ?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite');
  const texturer = nodes?.getNode?.('TexturerTileSprite');
  if (!submitter || !texturer || texturer._hwRepeatPatched) return;
  texturer._hwRepeatPatched = true;
  const origRun = texturer.run;
  texturer.run = function (this: any, ctx: any, go: any, el: any) {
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
    submitter._renderOptions.wrapFrame = !hwRepeat;
    if (hwRepeat) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function boot(): Promise<void> {
  // Wait for curated offline storybook fonts before rendering Canvas text
  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => undefined);
  }

  const ui = new GameUI();
  ui.setReady(false);
  ui.setMuted(isMuted());

  let persisted: PersistedSave = await loadState<PersistedSave>(SAVE_KEY, DEFAULT_SAVE);
  ui.setBestScore(persisted);

  const scene = new GameScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: '#23140c',
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: '100%',
      height: '100%',
    },
    callbacks: {
      postBoot: (g) => {
        enableTileSpriteHardwareRepeat(g);
        const canvas = g.canvas;
        if (canvas) {
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
          });
        }
      },
    },
    scene: [scene],
  });

  // Unlock audio on first pointer or key interaction
  const onFirstGesture = () => {
    unlockAndStartAudio();
    window.removeEventListener('pointerdown', onFirstGesture);
    window.removeEventListener('keydown', onFirstGesture);
  };
  window.addEventListener('pointerdown', onFirstGesture, { passive: true });
  window.addEventListener('keydown', onFirstGesture, { passive: true });

  // Wire scene -> UI
  scene.gameEvents.on('ready', () => {
    ui.setReady(true);
    ui.setScreen('title');
  });

  scene.gameEvents.on('screenChange', (mode) => {
    ui.setScreen(mode);
  });

  scene.gameEvents.on('hudUpdate', (snapshot) => {
    ui.updateHud(snapshot);
  });

  scene.gameEvents.on('tooltip', (ev) => {
    ui.showTooltip(ev);
  });

  scene.gameEvents.on('roundComplete', (data) => {
    ui.showSummary(data);
    if (data.score > persisted.bestScore || data.bestStreak > persisted.bestStreak) {
      persisted = {
        bestScore: Math.max(persisted.bestScore, data.score),
        bestStreak: Math.max(persisted.bestStreak, data.bestStreak),
      };
      ui.setBestScore(persisted);
      void saveState(SAVE_KEY, persisted);
    }
  });

  // Wire UI -> scene
  ui.events.on('startGame', () => {
    unlockAndStartAudio();
    playSfx('page_click');
    scene.startNewGame();
  });

  ui.events.on('nextRound', () => {
    unlockAndStartAudio();
    playSfx('page_click');
    scene.startNextRound();
  });

  ui.events.on('playAgain', () => {
    unlockAndStartAudio();
    playSfx('page_click');
    scene.startNewGame();
  });

  ui.events.on('stampGate', () => {
    unlockAndStartAudio();
    scene.stampGate();
  });

  ui.events.on('toggleMute', () => {
    unlockAndStartAudio();
    const muted = toggleMute();
    ui.setMuted(muted);
  });

  // Register deterministic window.game debug/playtest handle
  window.game = {
    get state() {
      const cfg = ROUNDS[scene.roundIndex] ?? ROUNDS[0];
      const gate = scene.getGatePosition();
      return {
        screen: scene.screenMode,
        score: scene.score,
        lives: 3,
        streak: scene.streak,
        bestStreak: scene.bestStreak,
        roundIndex: scene.roundIndex,
        roundTitle: cfg.title,
        resolvedCount: scene.resolvedCount,
        totalWords: cfg.words.length,
        activeWordCount: scene.getActiveWordCount(),
        player: {
          x: Math.round(gate.x),
          y: Math.round(gate.y),
          haloActive: scene.streak >= 3,
        },
      };
    },
    sim(seconds: number) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 0) {
        const dt = Math.min(step, remaining);
        scene.stepSimulation(dt);
        remaining -= dt;
      }
    },
    pause() {
      scene.paused = true;
    },
    resume() {
      scene.paused = false;
    },
    stampGate() {
      return scene.stampGate();
    },
    startGame() {
      scene.startNewGame();
    },
  };

  void game;
}

void boot();
