import Phaser from 'phaser';
import { RegattaScene } from './scenes/RegattaScene';
import { RegattaUI } from './ui';
import { attachRegattaAutoSave, loadRegattaSave } from './storage';
import { LeftVowel, RightVowel } from './types';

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
  // Wait for custom OFL fonts to load before rendering canvas text
  if (document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // ignore font loading timeout
    }
  }

  const saveData = await loadRegattaSave();
  const scene = new RegattaScene();

  const ui = new RegattaUI({
    onStart: () => scene.startGame(),
    onSelectLeft: (v: LeftVowel) => scene.setLeftVowel(v),
    onSelectRight: (v: RightVowel) => scene.setRightVowel(v),
    onHoist: () => scene.hoist(),
    onOpenShop: () => scene.openHarborShop(),
    onCloseShop: () => scene.closeHarborShop(),
    onNextLeg: () => scene.startNextLeg(),
    onBuyVarnish: () => scene.buyHullVarnish(),
    onBuyCompass: () => scene.buyCompassCharm(),
    onBuyVane: () => scene.buyWeatherVane(),
  });

  scene.attachExternal(ui, saveData);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: '#87cde8',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: enableTileSpriteHardwareRepeat,
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    scene.pauseGame();
  });
  game.canvas?.addEventListener('webglcontextrestored', () => {
    scene.resumeGame();
  });

  // Auto-save lifetime progress & upgrades
  attachRegattaAutoSave(() => saveData);

  // Expose deterministic window.game handle for playtesting & debugging
  window.game = {
    get state() {
      return scene.getSnapshot();
    },
    sim(seconds: number) {
      scene.sim(seconds);
    },
    pause() {
      scene.pauseGame();
    },
    resume() {
      scene.resumeGame();
    },
    hoist() {
      return scene.hoist();
    },
    setVowels(left: LeftVowel, right: RightVowel) {
      scene.setVowels(left, right);
    },
    startGame() {
      scene.startGame();
    },
  };
}

void bootstrap();
