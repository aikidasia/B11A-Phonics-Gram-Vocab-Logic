import Phaser from 'phaser';
import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SoundManager } from './audio/soundManager';
import { BootScene } from './scenes/BootScene';
import { DeskScene } from './scenes/DeskScene';
import { PersistentRecords, RouteTarget } from './types';
import { OverlayController } from './ui/overlays';

const DEFAULT_RECORDS: PersistentRecords = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 0,
};

function enableTileSpriteHardwareRepeat(game: Phaser.Game): void {
  const nodes = (game.renderer as unknown as { renderNodes?: { getNode?: (k: string) => unknown } })?.renderNodes;
  const submitter = nodes?.getNode?.('SubmitterTileSprite') as
    | { _renderOptions?: { wrapFrame?: boolean } }
    | undefined;
  const texturer = nodes?.getNode?.('TexturerTileSprite') as
    | {
        _hwRepeatPatched?: boolean;
        run?: (ctx: unknown, go: { isCropped?: boolean }, el: unknown) => void;
        frame?: {
          u0: number;
          v0: number;
          u1: number;
          v1: number;
          source?: { glTexture?: { wrapS?: number; wrapT?: number } };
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
  // Wait for local OFL fonts to load before rendering canvas text
  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => undefined);
  }

  let records: PersistentRecords = { ...DEFAULT_RECORDS };
  try {
    const loaded = await loadState<Partial<PersistentRecords>>('fact_wire_records', DEFAULT_RECORDS);
    if (loaded && typeof loaded === 'object') {
      records = {
        schemaVersion: 1,
        highScore: Number.isFinite(loaded.highScore) ? Number(loaded.highScore) : 0,
        bestStreak: Number.isFinite(loaded.bestStreak) ? Number(loaded.bestStreak) : 0,
      };
    }
  } catch {
    records = { ...DEFAULT_RECORDS };
  }

  const sound = new SoundManager();
  const deskScene = new DeskScene();
  const overlays = new OverlayController({
    onStart: () => deskScene.startShift(),
    onResume: () => deskScene.resumeGame(),
    onRestart: () => deskScene.startShift(),
  });

  deskScene.configure({
    sound,
    getHighScore: () => records.highScore,
    getBestStreak: () => records.bestStreak,
    onRecordsUpdated: (highScore, bestStreak) => {
      records = { schemaVersion: 1, highScore, bestStreak };
      overlays.updateHighScore(highScore);
      saveState('fact_wire_records', records).catch(() => undefined);
    },
    onScreenChange: (screen, summary) => {
      overlays.setScreen(screen, summary);
    },
    onReady: () => {
      overlays.setReady(records.highScore);
    },
  });

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#0f172a',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    callbacks: {
      postBoot: (bootedGame: Phaser.Game) => {
        enableTileSpriteHardwareRepeat(bootedGame);
        const canvas = bootedGame.canvas;
        if (canvas) {
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
          });
        }
      },
    },
    scene: [BootScene, deskScene],
  });

  const unsubscribeAutoSave = registerAutoSave(
    () => ({ fact_wire_records: records }),
    { intervalMs: 15000 }
  );

  window.addEventListener('beforeunload', () => {
    unsubscribeAutoSave();
    sound.dispose();
  });

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      return deskScene.getStateSnapshot();
    },
    start() {
      deskScene.startShift();
    },
    restart() {
      deskScene.startShift();
    },
    pause() {
      deskScene.pauseGame();
    },
    resume() {
      deskScene.resumeGame();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        deskScene.stepSimulation(dt);
      }
    },
    flipGate(target?: RouteTarget) {
      deskScene.flipGate(target);
    },
    splitFrontMixed() {
      return deskScene.splitFrontMixed();
    },
    useStamp() {
      return deskScene.useStamp();
    },
  };

  // Prevent unused warning while keeping reference alive
  void game;
}

bootstrap();
