import { BackstageTraitGame } from './game';

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed if fonts API is unavailable
  }

  const canvas = document.getElementById('desk-canvas') as HTMLCanvasElement | null;
  const fxCanvas = document.getElementById('fx-canvas') as HTMLCanvasElement | null;
  const uiRoot = document.getElementById('ui-root');

  if (!canvas || !fxCanvas || !uiRoot) {
    throw new Error('Missing #desk-canvas, #fx-canvas, or #ui-root mount elements');
  }

  const game = new BackstageTraitGame(canvas, fxCanvas, uiRoot);
  window.game = game.getHandle();
}

void boot();
