import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { VaultScene } from './scenes/VaultScene';
import { ApostrophePosition, GameHandle, VaultGameState } from './types';
import { ROUNDS } from './data/rounds';

const container = document.getElementById('game-container') ?? document.body;

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: container,
  width: window.innerWidth || 1280,
  height: window.innerHeight || 720,
  backgroundColor: '#1f140d',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
    width: '100%',
    height: '100%',
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    roundPixels: false,
  },
  scene: [BootScene, VaultScene],
};

const game = new Phaser.Game(config);

// WebGL context loss guard
game.events.once(Phaser.Core.Events.READY, () => {
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
    });
    canvas.addEventListener('webglcontextrestored', () => {
      const vault = getVaultScene();
      if (vault) vault.handleResize();
    });
  }
});

function getVaultScene(): VaultScene | null {
  if (!game.scene) return null;
  const s = game.scene.getScene('VaultScene') as VaultScene | undefined;
  return s && s.scene.isActive() ? s : null;
}

const fallbackState: VaultGameState = {
  screen: 'title',
  score: 0,
  lives: 3,
  roundIndex: 0,
  totalRounds: ROUNDS.length,
  currentPosition: 'after',
  firstTryCount: 0,
  attemptsOnRound: 0,
  roundSolved: false,
  muted: false,
  player: { x: 0, y: 0, position: 'after' },
};

const handle: GameHandle = {
  get state(): VaultGameState {
    const vault = getVaultScene();
    return vault ? vault.getPublicState() : fallbackState;
  },
  sim(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dtMs = (seconds * 1000) / steps;
    for (let i = 0; i < steps; i++) {
      game.step(performance.now() + i * dtMs, dtMs);
    }
  },
  pause(): void {
    const vault = getVaultScene();
    if (vault) vault.scene.pause();
  },
  resume(): void {
    const vault = getVaultScene();
    if (vault) vault.scene.resume();
  },
  startGame(): void {
    const vault = getVaultScene();
    if (vault) vault.startPlayFromTitle();
  },
  setPosition(pos: ApostrophePosition): void {
    const vault = getVaultScene();
    if (vault) vault.setApostrophePosition(pos, true);
  },
  submitAttempt(): void {
    const vault = getVaultScene();
    if (vault) vault.submitCurrentPlacement();
  },
  restartGame(): void {
    const vault = getVaultScene();
    if (vault) vault.restartVault();
  },
};

window.game = handle;
