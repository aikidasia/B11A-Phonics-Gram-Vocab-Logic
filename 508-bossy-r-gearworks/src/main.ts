import Phaser from 'phaser';
import { WorkshopAudio } from './audio/soundManager';
import { GearworksScene } from './scenes/GearworksScene';
import type { GateId } from './types';

async function waitForFonts(): Promise<void> {
  if (!('fonts' in document)) return;
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 1200)),
    ]);
  } catch {
    // Continue even if font readiness rejects
  }
}

async function boot(): Promise<void> {
  await waitForFonts();

  const audio = new WorkshopAudio();
  void audio.preload();

  const titleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
  const playBtn = document.getElementById('play-btn') as HTMLButtonElement;
  const controlsHint = document.getElementById('controls-hint') as HTMLDivElement;

  const victoryOverlay = document.getElementById('victory-overlay') as HTMLDivElement;
  const victoryTitle = document.getElementById('victory-title') as HTMLElement;
  const statScore = document.getElementById('stat-score') as HTMLElement;
  const statGears = document.getElementById('stat-gears') as HTMLElement;
  const statAccuracy = document.getElementById('stat-accuracy') as HTMLElement;
  const nextRoundBtn = document.getElementById('next-round-btn') as HTMLButtonElement;
  const replayBtn = document.getElementById('replay-btn') as HTMLButtonElement;

  const isTouch =
    window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window;
  if (isTouch && controlsHint) {
    controlsHint.textContent = 'Tap any gate to switch the track • Tap the cart to hear the word';
  }

  let activeScene: GearworksScene | null = null;
  let sceneReady = false;

  const startGameplay = () => {
    if (!sceneReady || !activeScene) return;
    titleOverlay.classList.add('hidden');
    victoryOverlay.classList.add('hidden');
    activeScene.startGame();
  };

  const scene = new GearworksScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#2c1a0e',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  game.scene.add('GearworksScene', scene, true, {
    audio,
    callbacks: {
      onReady: () => {
        activeScene = scene;
        sceneReady = true;
        playBtn.disabled = false;
        playBtn.textContent = 'PLAY';
      },
      onRoundComplete: (stats: {
        round: number;
        score: number;
        gears: number;
        target: number;
        accuracy: number;
      }) => {
        victoryTitle.textContent = `Round ${stats.round} Complete!`;
        statScore.textContent = String(stats.score);
        statGears.textContent = `${stats.gears} / ${stats.target}`;
        statAccuracy.textContent = `${stats.accuracy}%`;
        victoryOverlay.classList.remove('hidden');
      },
    },
  });

  playBtn.addEventListener('click', startGameplay);
  nextRoundBtn.addEventListener('click', () => {
    if (!activeScene) return;
    victoryOverlay.classList.add('hidden');
    activeScene.startNextRound();
  });
  replayBtn.addEventListener('click', () => {
    if (!activeScene) return;
    victoryOverlay.classList.add('hidden');
    activeScene.restartGame();
  });

  // Allow Enter / Space to start from title overlay
  window.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && !titleOverlay.classList.contains('hidden')) {
      e.preventDefault();
      startGameplay();
    }
  });

  // Expose deterministic window.game handle for playtesting & debugging
  window.game = {
    get state() {
      if (!activeScene) {
        return {
          screen: 'title' as const,
          score: 0,
          lives: 3,
          round: 1,
          gearsLocked: 0,
          gearsTarget: 8,
          selectedGate: 'ar' as const,
          phase: 'idle' as const,
          activeWord: null,
          activeVowel: null,
          activeGate: null,
          accuracy: 100,
          player: { x: 0, y: 0, selectedGate: 'ar' as const },
        };
      }
      return activeScene.getStateSnapshot();
    },
    sim(seconds: number) {
      activeScene?.sim(seconds);
    },
    pause() {
      activeScene?.setPaused(true);
    },
    resume() {
      activeScene?.setPaused(false);
    },
    selectGate(gate: GateId) {
      activeScene?.selectGate(gate);
    },
    pickSubVowel(vowel: 'er' | 'ir' | 'ur') {
      activeScene?.pickSubVowel(vowel);
    },
    replayWord() {
      activeScene?.replayWord();
    },
    startGame() {
      startGameplay();
    },
    nextRound() {
      if (!activeScene) return;
      victoryOverlay.classList.add('hidden');
      activeScene.startNextRound();
    },
  };
}

void boot();
