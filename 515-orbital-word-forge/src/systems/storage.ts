import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { SavedProgress } from '../types';

const STORAGE_KEY = 'orbital_word_forge_progress_v1';

export const DEFAULT_PROGRESS: SavedProgress = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 0,
  totalLaunches: 0,
  highestMilestone: 0,
};

export async function loadProgress(): Promise<SavedProgress> {
  const raw = await loadState<Partial<SavedProgress>>(STORAGE_KEY, DEFAULT_PROGRESS);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PROGRESS };
  }
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
    bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, Number(raw.bestStreak)) : 0,
    totalLaunches: Number.isFinite(raw.totalLaunches) ? Math.max(0, Number(raw.totalLaunches)) : 0,
    highestMilestone: Number.isFinite(raw.highestMilestone) ? Math.max(0, Number(raw.highestMilestone)) : 0,
  };
}

export async function saveProgress(progress: SavedProgress): Promise<void> {
  await saveState(STORAGE_KEY, progress);
}

export function bindProgressAutoSave(getSnapshot: () => SavedProgress): () => void {
  return registerAutoSave(() => ({ [STORAGE_KEY]: getSnapshot() }), {
    intervalMs: 12000,
  });
}
