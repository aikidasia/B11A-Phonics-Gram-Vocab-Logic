import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { OfficeUpgradeId, SaveData } from './types';
import { CASES } from './data/cases';

const SAVE_KEY = 'faded_ink_save_v1';
const HIGH_SCORE_KEY = 'faded_ink_high_score';

export const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  score: 0,
  highScore: 0,
  unlockedWords: [],
  completedCases: [],
  unlockedUpgrades: [],
  currentCaseIndex: 0,
};

const VALID_UPGRADES = new Set<OfficeUpgradeId>([
  'brass_lamp',
  'inkwell_quill',
  'pocket_watch',
  'gilded_lens',
  'wax_seal',
]);

export async function loadGameSave(): Promise<SaveData> {
  const raw = await loadState<Partial<SaveData> | null>(SAVE_KEY, null);
  const highRaw = await loadState<number>(HIGH_SCORE_KEY, 0);
  const base = structuredClone(DEFAULT_SAVE);
  if (!raw || typeof raw !== 'object') {
    base.highScore = Number.isFinite(highRaw) ? Math.max(0, highRaw) : 0;
    return base;
  }
  const caseIdx = Number.isFinite(raw.currentCaseIndex)
    ? Math.max(0, Math.min(CASES.length - 1, Math.floor(raw.currentCaseIndex!)))
    : 0;
  return {
    schemaVersion: 1,
    score: Number.isFinite(raw.score) ? Math.max(0, Math.floor(raw.score!)) : 0,
    highScore: Math.max(
      Number.isFinite(raw.highScore) ? Math.max(0, Math.floor(raw.highScore!)) : 0,
      Number.isFinite(highRaw) ? Math.max(0, Math.floor(highRaw)) : 0,
    ),
    unlockedWords: Array.isArray(raw.unlockedWords)
      ? raw.unlockedWords.filter((w): w is string => typeof w === 'string')
      : [],
    completedCases: Array.isArray(raw.completedCases)
      ? raw.completedCases.filter((c): c is string => typeof c === 'string')
      : [],
    unlockedUpgrades: Array.isArray(raw.unlockedUpgrades)
      ? raw.unlockedUpgrades.filter((u): u is OfficeUpgradeId => VALID_UPGRADES.has(u as OfficeUpgradeId))
      : [],
    currentCaseIndex: caseIdx,
  };
}

export async function persistGameSave(data: SaveData): Promise<void> {
  await saveState(SAVE_KEY, data);
  await saveState(HIGH_SCORE_KEY, data.highScore);
}

export function bindAutoSave(getSnapshot: () => SaveData): () => void {
  return registerAutoSave(
    () => {
      const snap = getSnapshot();
      return {
        [SAVE_KEY]: snap,
        [HIGH_SCORE_KEY]: snap.highScore,
      };
    },
    { intervalMs: 10000 },
  );
}
