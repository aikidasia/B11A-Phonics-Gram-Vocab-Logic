import Phaser from 'phaser';
import { PlazaScene } from './scenes/PlazaScene';
import { GameAudio } from './systems/audio';
import { HudController } from './systems/hud';

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed cleanly even if FontFaceSet rejects
  }

  const audio = new GameAudio();
  void audio.preload();

  let sceneRef: PlazaScene | null = null;

  const hud = new HudController({
    onStart: () => sceneRef?.startNewGame(),
    onRestart: () => sceneRef?.startNewGame(),
    onToggleMute: () => audio.toggleMute(),
    onBoost: () => sceneRef?.boostFrontConvoy(),
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#2b3a4a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [PlazaScene],
  };

  const game = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
  });

  game.events.once('ready', () => {
    const plaza = game.scene.getScene('PlazaScene') as PlazaScene;
    sceneRef = plaza;
    plaza.scene.restart({ audio, hud });
  });

  // Register deterministic window.game handle for playtesting & debugging
  window.game = {
    get state() {
      if (sceneRef) {
        return sceneRef.getStateSnapshot();
      }
      return {
        screen: 'title' as const,
        score: 0,
        highScore: 0,
        lives: 5,
        maxLives: 5,
        combo: 0,
        bestCombo: 0,
        shift: 1,
        convoysClearedInShift: 0,
        convoysTargetInShift: 5,
        rushHourActive: false,
        activeConvoys: 0,
        jammedConvoys: 0,
        player: { x: 0, y: 0, state: 'idle' },
      };
    },
    sim(seconds: number) {
      if (!sceneRef || !Number.isFinite(seconds) || seconds <= 0) return;
      const step = 1 / 60;
      let remaining = seconds;
      while (remaining > 0) {
        const dt = Math.min(step, remaining);
        sceneRef.stepSimulation(dt);
        remaining -= dt;
      }
    },
    pause() {
      sceneRef?.setPaused(true);
    },
    resume() {
      sceneRef?.setPaused(false);
    },
    start() {
      sceneRef?.startNewGame();
    },
    toggleSlot(slotIndex: number) {
      return sceneRef?.toggleFrontSlot(slotIndex) ?? false;
    },
    clearJams() {
      return sceneRef?.clearAllJams() ?? 0;
    },
  };
}

void boot();
