import Phaser from 'phaser';
import { WorkshopAudio } from './audio';
import { WorkshopUI } from './ui';
import { WorkshopScene } from './scenes/WorkshopScene';
import type { GameHandle } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as any)?.renderNodes;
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

async function bootstrap(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback safely if font API fails
    }
  }

  const audio = new WorkshopAudio();
  void audio.init();

  const scene = new WorkshopScene();

  const ui = new WorkshopUI({
    onStart: () => scene.startGame(),
    onNextStage: () => scene.nextStage(),
    onClue: () => scene.chirpClue(),
    onToggleMute: () => audio.toggleMute(),
  });
  ui.setMuted(audio.isMuted());

  scene.configure(audio, ui);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#131626',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },
    scene: [scene],
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  const handle: GameHandle = {
    get state() {
      return scene.getStateSnapshot();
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
      game.scene.pause('WorkshopScene');
    },
    resume() {
      game.scene.resume('WorkshopScene');
    },
    startGame() {
      scene.startGame();
    },
    nextStage() {
      scene.nextStage();
    },
    toggleRail(index: number) {
      return scene.toggleRailByIndex(index);
    },
    chirpClue() {
      scene.chirpClue();
    },
  };

  window.game = handle;
}

void bootstrap();
