import { GameStateSnapshot } from './types';

export const sharedGameState: GameStateSnapshot = {
  screen: 'title',
  score: 0,
  lives: 3,
  showIndex: 0,
  costumeIndex: 0,
  totalCostumes: 5,
  costumeSolved: false,
  hintsUsed: 0,
  firstTryCount: 0,
  stars: 0,
  player: {
    placedWords: [],
    targetOrder: [],
    noun: '',
  },
};

export function patchGameState(partial: Partial<GameStateSnapshot>): void {
  Object.assign(sharedGameState, partial);
}
