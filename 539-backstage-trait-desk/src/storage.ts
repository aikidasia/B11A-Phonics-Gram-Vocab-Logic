import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import type { FileRecord, LetterGrade, SaveData } from './types';
import { CHARACTER_FILES } from './data/files';

const STORAGE_KEY = 'backstage_trait_desk_save_v1';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  unlockedCount: 1,
  records: {},
  muted: false,
};

function sanitizeRecord(raw: unknown): FileRecord {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const grade = obj.bestGrade === 'S' || obj.bestGrade === 'A' || obj.bestGrade === 'B'
    ? (obj.bestGrade as LetterGrade)
    : null;
  return {
    completed: Boolean(obj.completed),
    bestStars: Number.isFinite(obj.bestStars) ? Math.max(0, Math.min(3, Number(obj.bestStars))) : 0,
    bestGrade: grade,
    bestScore: Number.isFinite(obj.bestScore) ? Math.max(0, Number(obj.bestScore)) : 0,
  };
}

export async function loadProgress(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData>>(STORAGE_KEY, DEFAULT_SAVE);
  const records: Record<string, FileRecord> = {};
  if (raw?.records && typeof raw.records === 'object') {
    for (const file of CHARACTER_FILES) {
      if (raw.records[file.id]) {
        records[file.id] = sanitizeRecord(raw.records[file.id]);
      }
    }
  }
  const unlockedCount = Number.isFinite(raw?.unlockedCount)
    ? Math.max(1, Math.min(CHARACTER_FILES.length, Number(raw.unlockedCount)))
    : 1;
  return {
    schemaVersion: 1,
    unlockedCount,
    records,
    muted: Boolean(raw?.muted),
  };
}

export async function saveProgress(data: SaveData): Promise<void> {
  await saveState(STORAGE_KEY, data);
}

export function bindAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(() => getSnapshot(), {
    intervalMs: 12000,
    key: STORAGE_KEY,
  });
}
