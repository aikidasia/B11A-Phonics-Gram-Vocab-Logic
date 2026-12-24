import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { WardrobeSaveData } from './types';

const SAVE_KEY = 'wardrobe_word_stylist_v1';

export const DEFAULT_SAVE: WardrobeSaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestStarsByShow: {},
  showsCompleted: 0,
};

let cachedSave: WardrobeSaveData = { ...DEFAULT_SAVE, bestStarsByShow: {} };

export async function hydrateSave(): Promise<WardrobeSaveData> {
  const raw = await loadState<Partial<WardrobeSaveData>>(SAVE_KEY, DEFAULT_SAVE);
  const starsMap: Record<string, number> = {};
  if (raw && typeof raw.bestStarsByShow === 'object' && raw.bestStarsByShow !== null) {
    for (const [k, v] of Object.entries(raw.bestStarsByShow)) {
      if (typeof v === 'number' && Number.isFinite(v)) {
        starsMap[k] = Math.max(0, Math.min(3, Math.floor(v)));
      }
    }
  }
  cachedSave = {
    schemaVersion: 1,
    highScore:
      typeof raw?.highScore === 'number' && Number.isFinite(raw.highScore)
        ? Math.max(0, Math.floor(raw.highScore))
        : 0,
    bestStarsByShow: starsMap,
    showsCompleted:
      typeof raw?.showsCompleted === 'number' && Number.isFinite(raw.showsCompleted)
        ? Math.max(0, Math.floor(raw.showsCompleted))
        : 0,
  };
  return cachedSave;
}

export function getCachedSave(): WardrobeSaveData {
  return cachedSave;
}

export async function recordShowCompletion(
  showId: string,
  score: number,
  stars: 1 | 2 | 3,
): Promise<WardrobeSaveData> {
  const prevStars = cachedSave.bestStarsByShow[showId] ?? 0;
  cachedSave = {
    schemaVersion: 1,
    highScore: Math.max(cachedSave.highScore, Math.floor(score)),
    bestStarsByShow: {
      ...cachedSave.bestStarsByShow,
      [showId]: Math.max(prevStars, stars),
    },
    showsCompleted: cachedSave.showsCompleted + 1,
  };
  await saveState(SAVE_KEY, cachedSave);
  return cachedSave;
}
