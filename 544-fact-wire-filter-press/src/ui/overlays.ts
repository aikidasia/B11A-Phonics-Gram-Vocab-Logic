import { GameScreen, GameSummary } from '../types';

export interface OverlayCallbacks {
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
}

export class OverlayController {
  private titleCard: HTMLElement;
  private pauseCard: HTMLElement;
  private gameoverCard: HTMLElement;
  private titleBestEl: HTMLElement;
  private controlsHintEl: HTMLElement;
  private statScoreEl: HTMLElement;
  private statAccuracyEl: HTMLElement;
  private statStreakEl: HTMLElement;
  private statBestEl: HTMLElement;
  private gameoverShiftEl: HTMLElement;
  private gameoverNoteEl: HTMLElement;
  private btnStart: HTMLButtonElement;
  private btnResume: HTMLButtonElement;
  private btnRestartPause: HTMLButtonElement;
  private btnPlayAgain: HTMLButtonElement;
  private ready = false;

  constructor(callbacks: OverlayCallbacks) {
    this.titleCard = document.getElementById('title-card')!;
    this.pauseCard = document.getElementById('pause-card')!;
    this.gameoverCard = document.getElementById('gameover-card')!;
    this.titleBestEl = document.getElementById('title-best')!;
    this.controlsHintEl = document.getElementById('controls-hint')!;
    this.statScoreEl = document.getElementById('stat-score')!;
    this.statAccuracyEl = document.getElementById('stat-accuracy')!;
    this.statStreakEl = document.getElementById('stat-streak')!;
    this.statBestEl = document.getElementById('stat-best')!;
    this.gameoverShiftEl = document.getElementById('gameover-shift')!;
    this.gameoverNoteEl = document.getElementById('gameover-note')!;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.btnResume = document.getElementById('btn-resume') as HTMLButtonElement;
    this.btnRestartPause = document.getElementById('btn-restart-pause') as HTMLButtonElement;
    this.btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;

    this.btnStart.disabled = true;
    this.btnStart.textContent = 'Loading Desk...';

    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarse) {
      this.controlsHintEl.innerHTML =
        '<strong>Touch Controls:</strong> Tap words to scan clues • Tap <strong>News Wire</strong> or <strong>Op-Ed Desk</strong> to flip gate • Tap <strong>✂ Split</strong> on mixed strips • Tap <strong>Stamp</strong> to verify';
    }

    this.btnStart.addEventListener('click', () => {
      if (!this.ready) return;
      callbacks.onStart();
    });

    this.btnResume.addEventListener('click', () => {
      callbacks.onResume();
    });

    this.btnRestartPause.addEventListener('click', () => {
      callbacks.onRestart();
    });

    this.btnPlayAgain.addEventListener('click', () => {
      callbacks.onRestart();
    });
  }

  public setReady(highScore: number): void {
    this.ready = true;
    this.btnStart.disabled = false;
    this.btnStart.textContent = 'Start Shift';
    this.updateHighScore(highScore);
  }

  public updateHighScore(highScore: number): void {
    this.titleBestEl.innerHTML = `Desk Record: <strong>${highScore}</strong> pts`;
  }

  public setScreen(screen: GameScreen, summary?: GameSummary): void {
    this.titleCard.classList.toggle('hidden', screen !== 'title');
    this.pauseCard.classList.toggle('hidden', screen !== 'paused');
    this.gameoverCard.classList.toggle('hidden', screen !== 'gameover');

    if (screen === 'gameover' && summary) {
      this.statScoreEl.textContent = String(summary.score);
      this.statAccuracyEl.textContent = `${summary.accuracy}%`;
      this.statStreakEl.textContent = String(summary.bestStreak);
      this.statBestEl.textContent = String(summary.highScore);
      this.gameoverShiftEl.textContent = `SHIFT ${summary.shift}`;
      if (summary.accuracy >= 85) {
        this.gameoverNoteEl.textContent =
          'Sharp editorial eye! Keep splitting mixed headlines early to push into higher shifts.';
      } else if (summary.accuracy >= 65) {
        this.gameoverNoteEl.textContent =
          'Solid run on the wire. Scan words for numbers/dates (Facts) vs. judgment words like "best" or "unfair" (Opinions).';
      } else {
        this.gameoverNoteEl.textContent =
          'Watch out for sneaky opinion words! Click or tap words on the strip with your bias-detector lens to highlight clues.';
      }
    }
  }
}
