import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SaveData } from '../types';

const SAVE_KEY = 'comma_traffic_records_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestStreak: 0,
  bestShift: 1,
  totalCleared: 0,
};

export async function loadRecords(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE };
  }
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
    bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, Number(raw.bestStreak)) : 0,
    bestShift: Number.isFinite(raw.bestShift) ? Math.max(1, Number(raw.bestShift)) : 1,
    totalCleared: Number.isFinite(raw.totalCleared) ? Math.max(0, Number(raw.totalCleared)) : 0,
  };
}

export async function saveRecords(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
}
