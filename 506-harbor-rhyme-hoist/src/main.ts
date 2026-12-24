import Phaser from 'phaser';
import { HarborScene } from './scenes/HarborScene';
import type { GameHandle } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (name: string) => any } })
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
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await Promise.all([
        document.fonts.load('400 32px "Lilita One"'),
        document.fonts.load('400 18px "Varela Round"'),
      ]);
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const harborScene = new HarborScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#1c8fb8',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: (g: Phaser.Game) => {
        enableTileSpriteHardwareRepeat(g);
        g.canvas?.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
        });
      },
    },
    scene: [harborScene],
  });

  const handle: GameHandle = {
    get state() {
      return harborScene.getStateSnapshot();
    },
    sim(seconds: number) {
      harborScene.sim(seconds);
    },
    pause() {
      harborScene.setPaused(true);
    },
    resume() {
      harborScene.setPaused(false);
    },
    startGame() {
      harborScene.startGame();
    },
    restartGame() {
      harborScene.restartGame();
    },
  };

  window.game = handle;
}

void boot();
