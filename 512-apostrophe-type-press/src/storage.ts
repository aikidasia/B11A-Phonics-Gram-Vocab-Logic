import { loadState, saveState } from '@pillowfort/web-kit/platform';
import type { SaveData } from './types';

const SAVE_KEY = 'apostrophe_press_records';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestScore: 0,
  bestPapers: 0,
  bestStreak: 0,
};

let cachedRecords: SaveData = { ...DEFAULT_SAVE };

export async function hydrateRecords(): Promise<SaveData> {
  try {
    const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
    if (raw && typeof raw === 'object') {
      cachedRecords = {
        schemaVersion: 1,
        bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, raw.bestScore!) : 0,
        bestPapers: Number.isFinite(raw.bestPapers) ? Math.max(0, raw.bestPapers!) : 0,
        bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, raw.bestStreak!) : 0,
      };
    }
  } catch {
    cachedRecords = { ...DEFAULT_SAVE };
  }
  return { ...cachedRecords };
}

export function getCachedRecords(): SaveData {
  return { ...cachedRecords };
}

export async function updateRecords(
  score: number,
  papers: number,
  streak: number
): Promise<SaveData> {
  const next: SaveData = {
    schemaVersion: 1,
    bestScore: Math.max(cachedRecords.bestScore, score),
    bestPapers: Math.max(cachedRecords.bestPapers, papers),
    bestStreak: Math.max(cachedRecords.bestStreak, streak),
  };
  const changed =
    next.bestScore !== cachedRecords.bestScore ||
    next.bestPapers !== cachedRecords.bestPapers ||
    next.bestStreak !== cachedRecords.bestStreak;
  cachedRecords = next;
  if (changed) {
    try {
      await saveState(SAVE_KEY, next);
    } catch {
      // Ignore transient storage errors
    }
  }
  return { ...cachedRecords };
}
