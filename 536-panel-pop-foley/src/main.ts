import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { StudioScene } from './scenes/StudioScene';
import type { FoleySoundId, GameHandle } from './types';

function bootstrap(): void {
  const titleOverlay = document.getElementById('title-overlay') as HTMLDivElement | null;
  const startBtn = document.getElementById('btn-start') as HTMLButtonElement | null;
  const completeOverlay = document.getElementById('complete-overlay') as HTMLDivElement | null;
  const completeHeading = document.getElementById('complete-heading') as HTMLHeadingElement | null;
  const completeStars = document.getElementById('complete-stars') as HTMLDivElement | null;
  const completeStats = document.getElementById('complete-stats') as HTMLParagraphElement | null;
  const replayBtn = document.getElementById('btn-replay-strip') as HTMLButtonElement | null;
  const nextIssueBtn = document.getElementById('btn-next-issue') as HTMLButtonElement | null;

  const studioScene = new StudioScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    backgroundColor: '#0d1530',
    width: window.innerWidth,
    height: window.innerHeight,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [BootScene, studioScene],
  });

  // Handle WebGL context loss safely
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  let sceneReady = false;

  const dismissTitleAndStart = () => {
    if (!sceneReady) return;
    titleOverlay?.classList.add('hidden');
    completeOverlay?.classList.add('hidden');
    studioScene.startGame();
  };

  studioScene.setCallbacks({
    onReady: () => {
      sceneReady = true;
      if (startBtn) {
        startBtn.disabled = false;
        startBtn.textContent = 'START STUDIO!';
      }
    },
    onIssueComplete: ({ issueNumber, issueTitle, stars, score, isFinalIssue }) => {
      if (completeHeading) {
        completeHeading.textContent = isFinalIssue
          ? 'STUDIO MASTERPIECE!'
          : `ISSUE #${issueNumber} ENERGIZED!`;
      }
      if (completeStars) {
        completeStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      }
      if (completeStats) {
        completeStats.textContent = `${issueTitle}  •  Total Score: ${score}`;
      }
      if (nextIssueBtn) {
        nextIssueBtn.textContent = isFinalIssue ? 'PLAY AGAIN!' : 'NEXT ISSUE →';
      }
      completeOverlay?.classList.remove('hidden');
    },
  });

  startBtn?.addEventListener('click', dismissTitleAndStart);

  // Allow pressing Space or Enter on title screen
  window.addEventListener('keydown', (e) => {
    if (studioScene.screen === 'title' && (e.code === 'Space' || e.code === 'Enter')) {
      e.preventDefault();
      dismissTitleAndStart();
    }
  });

  replayBtn?.addEventListener('click', () => {
    completeOverlay?.classList.add('hidden');
    studioScene.replayStrip();
  });

  nextIssueBtn?.addEventListener('click', () => {
    completeOverlay?.classList.add('hidden');
    studioScene.nextIssue();
  });

  // Expose deterministic window.game handle
  const handle: GameHandle = {
    get state() {
      return {
        screen: studioScene.screen,
        score: studioScene.score,
        lives: studioScene.lives,
        issueIndex: studioScene.issueIndex,
        issueTitle: studioScene.currentIssue.title,
        activePanelIndex: studioScene.activePanelIndex,
        energizedCount: studioScene.energizedCount,
        totalPanels: studioScene.currentIssue.panels.length,
        mistakes: studioScene.mistakes,
        muted: studioScene.audioEngine?.isMuted() ?? false,
        player: { x: studioScene.activePanelIndex * 100, y: 0 },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        studioScene.stepSimulation(dt);
      }
    },
    pause() {
      game.scene.pause('StudioScene');
    },
    resume() {
      game.scene.resume('StudioScene');
    },
    startGame() {
      dismissTitleAndStart();
    },
    selectIssue(index: number) {
      completeOverlay?.classList.add('hidden');
      studioScene.selectIssue(index);
    },
    placeFoleyOnPanel(foleyId: FoleySoundId, panelIndex: number) {
      return studioScene.attemptPlaceFoley(foleyId, panelIndex);
    },
    placeWordOnActivePanel(word: string) {
      return studioScene.attemptPlaceWord(word, studioScene.activePanelIndex);
    },
    triggerPlayback() {
      studioScene.startStripPlayback();
    },
  };

  window.game = handle;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
