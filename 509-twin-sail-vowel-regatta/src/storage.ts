import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { SaveData } from './types';

const SAVE_KEY = 'regatta_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  stars: 0,
  bestScore: 0,
  bestStreak: 0,
  wordsMastered: 0,
  highestLegCleared: -1,
  upgrades: {
    hullVarnish: 0,
    compassCharm: false,
    weatherVane: false,
  },
};

export async function loadRegattaSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_SAVE);
  }
  const u = raw.upgrades && typeof raw.upgrades === 'object' ? raw.upgrades : {};
  return {
    schemaVersion: 1,
    stars: Number.isFinite(raw.stars) ? Math.max(0, Math.floor(raw.stars!)) : 0,
    bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, Math.floor(raw.bestScore!)) : 0,
    bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, Math.floor(raw.bestStreak!)) : 0,
    wordsMastered: Number.isFinite(raw.wordsMastered) ? Math.max(0, Math.floor(raw.wordsMastered!)) : 0,
    highestLegCleared: Number.isFinite(raw.highestLegCleared) ? Math.floor(raw.highestLegCleared!) : -1,
    upgrades: {
      hullVarnish: Number.isFinite((u as any).hullVarnish)
        ? Math.min(3, Math.max(0, Math.floor((u as any).hullVarnish)))
        : 0,
      compassCharm: Boolean((u as any).compassCharm),
      weatherVane: Boolean((u as any).weatherVane),
    },
  };
}

export async function saveRegattaProgress(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}

export function attachRegattaAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), { intervalMs: 12000 });
}

export function getVarnishCost(currentLevel: number): number {
  const costs = [40, 70, 110];
  return costs[currentLevel] ?? 999;
}

export const COMPASS_COST = 50;
export const VANE_COST = 45;
