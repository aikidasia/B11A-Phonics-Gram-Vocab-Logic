import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { PlayScene } from './scenes/PlayScene';
import { TitleScene } from './scenes/TitleScene';
import type { GameHandle } from './types';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#1c140f',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth,
    height: window.innerHeight,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    pixelArt: false,
  },
  scene: [BootScene, TitleScene, PlayScene],
};

const phaserGame = new Phaser.Game(config);

// Handle WebGL context loss gracefully
phaserGame.events.once(Phaser.Core.Events.READY, () => {
  const canvas = phaserGame.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
});

// Expose deterministic window.game handle for inspection & playtesting
const handle: GameHandle = {
  state: {
    screen: 'title',
    phase: 'rolling_in',
    score: 0,
    lives: 3,
    streak: 0,
    bestStreak: 0,
    papersPrinted: 0,
    editionIndex: 0,
    editionName: 'Morning Edition',
    currentWordPair: '',
    targetContraction: '',
    selectedGapIndex: 0,
    correctGapIndex: 0,
    timeRemaining: 28,
    isJammed: false,
    player: { x: 0, y: 0 },
  },
  sim(seconds: number): void {
    const play = phaserGame.scene.getScene('PlayScene') as PlayScene | undefined;
    if (play && phaserGame.scene.isActive('PlayScene')) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        play.stepSimulation(dt);
      }
    }
  },
  pause(): void {
    phaserGame.scene.scenes.forEach((s) => {
      if (s.scene.isActive()) s.scene.pause();
    });
  },
  resume(): void {
    phaserGame.scene.scenes.forEach((s) => {
      if (s.scene.isPaused()) s.scene.resume();
    });
  },
  startGame(): void {
    const title = phaserGame.scene.getScene('TitleScene') as TitleScene | undefined;
    if (title && phaserGame.scene.isActive('TitleScene')) {
      title.beginGame();
    } else if (!phaserGame.scene.isActive('PlayScene')) {
      phaserGame.scene.start('PlayScene');
    }
  },
};

window.game = handle;
