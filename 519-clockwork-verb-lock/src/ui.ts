import type { PuzzleDef } from './types';

export interface UICallbacks {
  onStart: () => void;
  onPlayAgain: () => void;
  onToggleMute: () => boolean;
}

export class UIController {
  private hudTop = document.getElementById('hud-top')!;
  private sentenceWrap = document.getElementById('sentence-wrap')!;
  private sentenceText = document.getElementById('sentence-text')!;
  private hudBottom = document.getElementById('hud-bottom')!;
  private feedbackToast = document.getElementById('feedback-toast')!;

  private hudPuzzle = document.getElementById('hud-puzzle')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudStreak = document.getElementById('hud-streak')!;
  private hudBest = document.getElementById('hud-best')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private titleModal = document.getElementById('title-modal')!;
  private victoryModal = document.getElementById('victory-modal')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;

  private victoryRank = document.getElementById('victory-rank')!;
  private victoryCopy = document.getElementById('victory-copy')!;
  private statScore = document.getElementById('stat-score')!;
  private statAccuracy = document.getElementById('stat-accuracy')!;
  private statStreak = document.getElementById('stat-streak')!;

  private step1Copy = document.getElementById('step1-copy')!;
  private step2Copy = document.getElementById('step2-copy')!;

  constructor(private callbacks: UICallbacks) {
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    if (isTouch) {
      this.step1Copy.textContent =
        'Tap or drag away the translucent glass shields to uncover the core subject.';
      this.step2Copy.textContent =
        'Tap a verb on the brass wheel to match singular or plural, then tap Engage!';
    }

    this.btnStart.addEventListener('click', () => {
      this.callbacks.onStart();
    });

    this.btnPlayAgain.addEventListener('click', () => {
      this.callbacks.onPlayAgain();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.callbacks.onToggleMute();
      this.setMutedVisual(muted);
    });
  }

  setMutedVisual(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇 Muted' : '🔊 Sound';
  }

  showTitle(): void {
    this.titleModal.classList.add('visible');
    this.victoryModal.classList.remove('visible');
    this.hudTop.classList.remove('visible');
    this.sentenceWrap.classList.remove('visible');
    this.hudBottom.classList.remove('visible');
  }

  showGameplay(): void {
    this.titleModal.classList.remove('visible');
    this.victoryModal.classList.remove('visible');
    this.hudTop.classList.add('visible');
    this.sentenceWrap.classList.add('visible');
    this.hudBottom.classList.add('visible');
  }

  showVictory(params: {
    score: number;
    highScore: number;
    firstTryCount: number;
    totalPuzzles: number;
    bestStreak: number;
  }): void {
    this.titleModal.classList.remove('visible');
    this.victoryModal.classList.add('visible');
    this.hudTop.classList.add('visible');
    this.sentenceWrap.classList.remove('visible');
    this.hudBottom.classList.remove('visible');

    const pct = Math.round((params.firstTryCount / Math.max(1, params.totalPuzzles)) * 100);
    let rank = 'Apprentice Watchmaker';
    let copy = 'The observatory tower is turning! Practice stripping prepositional phrases to lock even faster.';
    if (pct >= 90) {
      rank = 'Grand Horologist';
      copy = 'Flawless craftsmanship! Every brass gear train meshed with golden precision.';
    } else if (pct >= 70) {
      rank = 'Master Watchmaker';
      copy = 'Splendid alignment! Your sharp eye spotted the true subject beneath the distractors.';
    }

    this.victoryRank.textContent = rank;
    this.victoryCopy.textContent = copy;
    this.statScore.textContent = String(params.score);
    this.statAccuracy.textContent = `${pct}%`;
    this.statStreak.textContent = String(params.bestStreak);
    this.hudBest.textContent = String(Math.max(params.highScore, params.score));
  }

  updateHud(params: {
    puzzleIndex: number;
    totalPuzzles: number;
    score: number;
    streak: number;
    highScore: number;
  }): void {
    this.hudPuzzle.textContent = `${Math.min(params.puzzleIndex + 1, params.totalPuzzles)} / ${params.totalPuzzles}`;
    this.hudScore.textContent = String(params.score);
    this.hudStreak.textContent = String(params.streak);
    this.hudBest.textContent = String(Math.max(params.highScore, params.score));
  }

  updateSentence(
    puzzle: PuzzleDef,
    strippedCount: number,
    selectedVerb: string,
    verbState: 'selecting' | 'locked' | 'wrong',
  ): void {
    this.sentenceText.innerHTML = '';

    const subjSpan = document.createElement('span');
    subjSpan.className = 'tok-subject';
    subjSpan.textContent = puzzle.subject;
    this.sentenceText.appendChild(subjSpan);

    puzzle.distractors.forEach((phrase, idx) => {
      this.sentenceText.appendChild(document.createTextNode(' '));
      const dSpan = document.createElement('span');
      dSpan.className = idx < strippedCount ? 'tok-distractor stripped' : 'tok-distractor';
      dSpan.textContent = phrase;
      this.sentenceText.appendChild(dSpan);
    });

    this.sentenceText.appendChild(document.createTextNode(' '));
    const verbSpan = document.createElement('span');
    verbSpan.className =
      verbState === 'locked'
        ? 'tok-verb locked'
        : verbState === 'wrong'
          ? 'tok-verb wrong'
          : 'tok-verb';
    verbSpan.textContent = selectedVerb || '___';
    this.sentenceText.appendChild(verbSpan);

    this.sentenceText.appendChild(document.createTextNode(' ' + puzzle.predicate));
  }

  setFeedback(message: string, tone: 'neutral' | 'success' | 'error' = 'neutral'): void {
    this.feedbackToast.textContent = message;
    this.feedbackToast.classList.remove('success', 'error');
    if (tone === 'success') this.feedbackToast.classList.add('success');
    if (tone === 'error') this.feedbackToast.classList.add('error');
  }
}
