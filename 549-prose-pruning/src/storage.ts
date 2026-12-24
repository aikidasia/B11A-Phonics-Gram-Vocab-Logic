import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { SaveData } from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  highestLevelCompleted: 0,
};

const SAVE_KEY = 'prose_pruning_save_v1';

export async function loadProgress(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE };
  }
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
    highestLevelCompleted: Number.isFinite(raw.highestLevelCompleted)
      ? Math.max(0, Number(raw.highestLevelCompleted))
      : 0,
  };
}

export async function saveProgress(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, {
    schemaVersion: 1,
    highScore: Math.max(0, Math.round(data.highScore)),
    highestLevelCompleted: Math.max(0, Math.round(data.highestLevelCompleted)),
  });
}

export function attachAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(
    () => ({ [SAVE_KEY]: getSnapshot() }),
    { intervalMs: 15000 },
  );
}
