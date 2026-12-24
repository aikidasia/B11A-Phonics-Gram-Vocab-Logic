import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { SaveProgress } from './types';

export const DEFAULT_SAVE: SaveProgress = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 0,
  casesSolved: 0,
  highestUnlockedCase: 0,
};

const SAVE_KEY = 'pronoun_laser_casebook_progress_v1';

export async function loadProgress(): Promise<SaveProgress> {
  try {
    const raw = await loadState<Partial<SaveProgress> | null>(SAVE_KEY, null);
    if (!raw || typeof raw !== 'object') {
      return { ...DEFAULT_SAVE };
    }
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, raw.highScore as number) : 0,
      bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, raw.bestStreak as number) : 0,
      casesSolved: Number.isFinite(raw.casesSolved) ? Math.max(0, raw.casesSolved as number) : 0,
      highestUnlockedCase: Number.isFinite(raw.highestUnlockedCase)
        ? Math.max(0, raw.highestUnlockedCase as number)
        : 0,
    };
  } catch {
    return { ...DEFAULT_SAVE };
  }
}

export async function saveProgress(progress: SaveProgress): Promise<void> {
  try {
    await saveState(SAVE_KEY, progress);
  } catch {
    // Host storage fallback handled by platform kit
  }
}

export function bindAutoSave(getSnapshot: () => SaveProgress): () => void {
  return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), {
    intervalMs: 12000,
    key: SAVE_KEY,
  });
}
