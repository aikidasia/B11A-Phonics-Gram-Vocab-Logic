import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { SaveData } from './types';

const SAVE_KEY = 'ripple_dominoes_save_v1';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  completedLevels: [],
  currentLevelIndex: 0,
  totalClears: 0,
};

export async function loadGameSave(maxLevels: number): Promise<SaveData> {
  try {
    const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
    if (!raw || typeof raw !== 'object') {
      return { ...DEFAULT_SAVE, completedLevels: [] };
    }
    const completed = Array.isArray(raw.completedLevels)
      ? raw.completedLevels.filter((n): n is number => typeof n === 'number' && Number.isFinite(n))
      : [];
    const idx =
      typeof raw.currentLevelIndex === 'number' && Number.isFinite(raw.currentLevelIndex)
        ? Math.max(0, Math.min(maxLevels - 1, Math.floor(raw.currentLevelIndex)))
        : 0;
    const totalClears =
      typeof raw.totalClears === 'number' && Number.isFinite(raw.totalClears)
        ? Math.max(0, Math.floor(raw.totalClears))
        : completed.length;

    return {
      schemaVersion: 1,
      completedLevels: Array.from(new Set(completed)),
      currentLevelIndex: idx,
      totalClears,
    };
  } catch {
    return { ...DEFAULT_SAVE, completedLevels: [] };
  }
}

export async function persistGameSave(data: SaveData): Promise<void> {
  try {
    await saveState(SAVE_KEY, data);
  } catch {
    // Non-fatal in sandboxed previews
  }
}

export function attachAutoSave(getSnapshot: () => SaveData): () => void {
  try {
    return registerAutoSave(() => getSnapshot(), {
      key: SAVE_KEY,
      intervalMs: 12000,
    });
  } catch {
    return () => {};
  }
}
