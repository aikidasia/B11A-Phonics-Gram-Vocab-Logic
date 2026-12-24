import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { BadgeTier, SaveData } from './types';

const SAVE_KEY = 'clause_coupling_express_save';

const BADGE_ORDER: Record<BadgeTier, number> = {
  none: 0,
  bronze: 1,
  silver: 2,
  gold: 3,
};

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  bestBadge: 'none',
  totalCoupled: 0,
  muted: false,
};

export function computeBadgeForScore(score: number): BadgeTier {
  if (score >= 2000) return 'gold';
  if (score >= 1200) return 'silver';
  if (score >= 500) return 'bronze';
  return 'none';
}

export function badgeLabel(tier: BadgeTier): string {
  switch (tier) {
    case 'gold':
      return 'GOLD INSPECTOR';
    case 'silver':
      return 'SILVER INSPECTOR';
    case 'bronze':
      return 'BRONZE INSPECTOR';
    default:
      return 'ROOKIE';
  }
}

export async function hydrateSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SAVE };
  }
  const badge: BadgeTier =
    raw.bestBadge === 'bronze' || raw.bestBadge === 'silver' || raw.bestBadge === 'gold'
      ? raw.bestBadge
      : 'none';
  return {
    schemaVersion: 1,
    highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
    bestBadge: badge,
    totalCoupled: Number.isFinite(raw.totalCoupled) ? Math.max(0, Number(raw.totalCoupled)) : 0,
    muted: Boolean(raw.muted),
  };
}

export async function recordShiftResult(
  current: SaveData,
  score: number,
  trainsCoupled: number
): Promise<SaveData> {
  const earned = computeBadgeForScore(score);
  const bestBadge: BadgeTier =
    BADGE_ORDER[earned] > BADGE_ORDER[current.bestBadge] ? earned : current.bestBadge;
  const updated: SaveData = {
    ...current,
    highScore: Math.max(current.highScore, Math.round(score)),
    bestBadge,
    totalCoupled: current.totalCoupled + Math.max(0, trainsCoupled),
  };
  await saveState(SAVE_KEY, updated);
  return updated;
}

export async function saveMutePref(current: SaveData, muted: boolean): Promise<SaveData> {
  const updated: SaveData = { ...current, muted };
  await saveState(SAVE_KEY, updated);
  return updated;
}
