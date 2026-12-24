import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { LEVELS } from './data/phonics';
import { SoundSystem } from './audio/soundSystem';
import { HudController } from './ui/hudController';
import { GameScene } from './scenes/GameScene';
import { SaveData, SoundCode } from './types';

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (name: string) => unknown } })?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as { _renderOptions?: { wrapFrame?: boolean } } | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as {
    _hwRepeatPatched?: boolean;
    run?: (ctx: unknown, go: unknown, el: unknown) => void;
    frame?: { source?: { glTexture?: { wrapS: number; wrapT: number } }; u0: number; v0: number; u1: number; v1: number };
    uvMatrix?: { quad: number[] };
  } | undefined;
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
    if (hwRepeat && this.uvMatrix?.quad) {
      const q = this.uvMatrix.quad;
      q[1] = 1 - q[1];
      q[3] = 1 - q[3];
      q[5] = 1 - q[5];
      q[7] = 1 - q[7];
    }
  };
}

async function bootstrap(): Promise<void> {
  // Wait briefly for offline @font-face fonts so Phaser canvas text renders crisply
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
    ]);
  } catch {
    // Proceed even if FontFaceSet rejects
  }

  const defaultSave: SaveData = {
    bestScore: 0,
    starsByLevel: LEVELS.map(() => 0),
    unlockedLevel: 0,
  };
  const loadedSave = await loadState<SaveData>('sound_plank_crossing_save_v1', defaultSave);
  if (!Array.isArray(loadedSave.starsByLevel) || loadedSave.starsByLevel.length !== LEVELS.length) {
    loadedSave.starsByLevel = LEVELS.map((_, i) => loadedSave.starsByLevel?.[i] ?? 0);
  }

  const soundSys = new SoundSystem();
  void soundSys.init();

  const gameScene = new GameScene();

  const hud = new HudController({
    onPlay: () => gameScene.startGame(),
    onNextLevel: () => gameScene.nextLevel(),
    onReplayLevel: () => gameScene.replayLevel(),
    onRetry: () => gameScene.replayLevel(),
    onPlayAgain: () => gameScene.startGame(),
    onToggleMute: () => gameScene.toggleMute(),
    onHearNextWord: () => gameScene.speakNextOpenWord(),
  });

  gameScene.configure({
    soundSys,
    hud,
    saveData: loadedSave,
    onSave: (data) => {
      void saveState('sound_plank_crossing_save_v1', data);
    },
  });

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#3d8c40',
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
    scene: [gameScene],
  };

  const game = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  game.canvas?.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  // Expose deterministic window.game handle for pf-inspect / pf-playtest
  window.game = {
    get state() {
      return gameScene.getStateSnapshot();
    },
    sim(seconds: number) {
      gameScene.sim(seconds);
    },
    pause() {
      gameScene.pauseSim();
    },
    resume() {
      gameScene.resumeSim();
    },
    startGame() {
      gameScene.startGame();
    },
    startLevel(index: number) {
      gameScene.startLevel(index);
    },
    placeTile(gapIndex: number, sound: SoundCode) {
      return gameScene.placeTileBySound(gapIndex, sound);
    },
    collectDiscovery(index: number) {
      return gameScene.collectDiscoveryByIndex(index);
    },
  };
}

void bootstrap();
