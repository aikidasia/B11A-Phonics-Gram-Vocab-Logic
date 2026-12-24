import Phaser from 'phaser';
import { GameController } from './game/GameController';
import { TempleScene } from './game/TempleScene';
import { BlueprintUI } from './ui/BlueprintUI';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => unknown } })
    ?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as
    | { _renderOptions?: { wrapFrame?: boolean } }
    | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as
    | {
        _hwRepeatPatched?: boolean;
        run?: (ctx: unknown, go: unknown, el: unknown) => void;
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

  if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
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
      f?.u0 === 0 &&
      f?.v0 === 1 &&
      f?.u1 === 1 &&
      f?.v1 === 0;
    if (submitter._renderOptions) {
      submitter._renderOptions.wrapFrame = !hwRepeat;
    }
    if (hwRepeat && this.uvMatrix) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function boot(): Promise<void> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const controller = new GameController();
  const templeScene = new TempleScene();
  let activeScene: TempleScene | null = null;

  const ui = new BlueprintUI(controller, () => activeScene);

  templeScene.bindController(controller, () => {
    activeScene = templeScene;
    ui.enableStartButton();
  });

  const phaserGame = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'phaser-container',
    backgroundColor: '#08182e',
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
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        game.canvas.addEventListener('webglcontextlost', (ev) => {
          ev.preventDefault();
        });
      },
    },
    scene: [templeScene],
  });

  // Expose typed window.game handle for deterministic testing & inspection
  const gameHandle = {
    get state() {
      return controller.getSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        controller.step(dt);
      }
    },
    pause() {
      controller.setPaused(true);
      phaserGame.scene.pause('TempleScene');
    },
    resume() {
      controller.setPaused(false);
      phaserGame.scene.resume('TempleScene');
    },
    selectRoof(roofId: string) {
      controller.selectRoof(roofId);
    },
    placePillar(pillarId: string, slotIndex?: number) {
      controller.placePillar(pillarId, slotIndex);
    },
    removePillar(slotIndex: number) {
      controller.removePillar(slotIndex);
    },
    runLoadTest() {
      controller.runLoadTest();
    },
    nextLevel() {
      controller.nextLevel();
    },
    goToLevel(index: number) {
      controller.goToLevel(index);
    },
    restartGame() {
      controller.restartGame();
    },
  };

  window.game = gameHandle;
}

void boot();
