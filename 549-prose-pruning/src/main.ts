import Phaser from 'phaser';
import { GardenScene } from './scenes/GardenScene';
import { GardenAudio } from './audio';
import { OverlayUI } from './ui/OverlayUI';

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
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const audio = new GardenAudio();
  void audio.preload();

  const gardenScene = new GardenScene();
  gardenScene.setAudio(audio);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#efe4ca',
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
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [gardenScene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  new OverlayUI(gardenScene, audio);

  window.game = {
    get state() {
      const snap = gardenScene.getHudSnapshot();
      return {
        screen: gardenScene.getScreen(),
        phase: snap.phase,
        score: snap.score,
        lives: Math.max(0, 3 - snap.mistakesThisLevel),
        level: snap.levelIndex + 1,
        weedsRemaining: snap.weedsRemaining,
        timeLeft: Math.round(snap.timeLeft * 10) / 10,
        selectedPlotIndex: snap.selectedPlotIndex,
        sharpShearsArmed: snap.sharpShearsArmed,
        player: { x: Math.round(gardenScene.scale.width / 2), y: Math.round(gardenScene.scale.height / 2) },
      };
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.ceil(seconds * 30));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        gardenScene.stepSimulation(dt);
      }
      gardenScene.emitHud();
    },
    pause() {
      gardenScene.setPaused(true);
    },
    resume() {
      gardenScene.setPaused(false);
    },
    startGame() {
      gardenScene.startNewGame();
    },
    selectPlot(index: number) {
      gardenScene.selectPlot(index);
    },
    snipSelected() {
      gardenScene.snipSelected();
    },
    chooseConclusion(index: number) {
      gardenScene.chooseConclusion(index);
    },
    nextLevel() {
      gardenScene.nextLevel();
    },
  };
}

void boot();
