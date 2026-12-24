import { GameStateSnapshot, ScreenState } from '../types';

export interface HudCallbacks {
  onPlay: () => void;
  onNextLevel: () => void;
  onReplayLevel: () => void;
  onRetry: () => void;
  onPlayAgain: () => void;
  onToggleMute: () => void;
  onHearNextWord: () => void;
}

export class HudController {
  private hudTop: HTMLElement;
  private levelText: HTMLElement;
  private heartsEl: HTMLElement;
  private scoreEl: HTMLElement;
  private discoveryText: HTMLElement;
  private muteBtn: HTMLButtonElement;
  private hearBtn: HTMLButtonElement;

  private toastEl: HTMLElement;
  private toastTitle: HTMLElement;
  private toastBody: HTMLElement;
  private toastTimer: number | null = null;

  private modalTitle: HTMLElement;
  private modalComplete: HTMLElement;
  private modalGameOver: HTMLElement;
  private modalVictory: HTMLElement;

  private completeHeading: HTMLElement;
  private completeStars: HTMLElement;
  private completeSummary: HTMLElement;
  private statScore: HTMLElement;
  private statRival: HTMLElement;
  private statDiscoveries: HTMLElement;

  private gameoverReason: HTMLElement;
  private victorySummary: HTMLElement;
  private victoryScore: HTMLElement;
  private victoryStarsCount: HTMLElement;

  constructor(callbacks: HudCallbacks) {
    this.hudTop = document.getElementById('hud-top')!;
    this.levelText = document.getElementById('hud-level-text')!;
    this.heartsEl = document.getElementById('hud-hearts')!;
    this.scoreEl = document.getElementById('hud-score')!;
    this.discoveryText = document.getElementById('hud-discovery-text')!;
    this.muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;
    this.hearBtn = document.getElementById('btn-hear') as HTMLButtonElement;

    this.toastEl = document.getElementById('phoneme-toast')!;
    this.toastTitle = document.getElementById('toast-title')!;
    this.toastBody = document.getElementById('toast-body')!;

    this.modalTitle = document.getElementById('modal-title')!;
    this.modalComplete = document.getElementById('modal-complete')!;
    this.modalGameOver = document.getElementById('modal-gameover')!;
    this.modalVictory = document.getElementById('modal-victory')!;

    this.completeHeading = document.getElementById('complete-heading')!;
    this.completeStars = document.getElementById('complete-stars')!;
    this.completeSummary = document.getElementById('complete-summary')!;
    this.statScore = document.getElementById('stat-score')!;
    this.statRival = document.getElementById('stat-rival')!;
    this.statDiscoveries = document.getElementById('stat-discoveries')!;

    this.gameoverReason = document.getElementById('gameover-reason')!;
    this.victorySummary = document.getElementById('victory-summary')!;
    this.victoryScore = document.getElementById('victory-score')!;
    this.victoryStarsCount = document.getElementById('victory-stars-count')!;

    document.getElementById('btn-play')?.addEventListener('click', callbacks.onPlay);
    document.getElementById('btn-next-level')?.addEventListener('click', callbacks.onNextLevel);
    document.getElementById('btn-replay-level')?.addEventListener('click', callbacks.onReplayLevel);
    document.getElementById('btn-retry')?.addEventListener('click', callbacks.onRetry);
    document.getElementById('btn-play-again')?.addEventListener('click', callbacks.onPlayAgain);
    this.muteBtn.addEventListener('click', callbacks.onToggleMute);
    this.hearBtn.addEventListener('click', callbacks.onHearNextWord);

    // Device-aware control prompt copy
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    const hint = document.getElementById('title-control-hint');
    if (hint) {
      hint.textContent = isCoarse
        ? 'Drag a floating wood plank onto a bridge gap, or tap a plank then tap a gap!'
        : 'Drag a floating plank onto a bridge gap, or click a plank then click a gap!';
    }
  }

  updateHud(state: GameStateSnapshot): void {
    this.hudTop.classList.toggle('visible', state.screen === 'playing');
    this.levelText.textContent = `River ${state.levelIndex + 1}: ${state.levelName}`;
    this.scoreEl.textContent = String(state.score);
    this.discoveryText.textContent = `${state.discoveriesFound}/${state.discoveriesTotal}`;

    let heartsHtml = '';
    for (let i = 0; i < 3; i++) {
      heartsHtml += i < state.lives ? '<span>❤️</span>' : '<span class="heart-lost">❤️</span>';
    }
    this.heartsEl.innerHTML = heartsHtml;

    this.muteBtn.textContent = state.muted ? '🔇' : '🎵';
    this.muteBtn.classList.toggle('muted', state.muted);
  }

  setScreen(screen: ScreenState): void {
    this.modalTitle.classList.toggle('visible', screen === 'title');
    this.modalComplete.classList.toggle('visible', screen === 'level_complete');
    this.modalGameOver.classList.toggle('visible', screen === 'gameover');
    this.modalVictory.classList.toggle('visible', screen === 'victory');
    this.hudTop.classList.toggle('visible', screen === 'playing');
    if (screen !== 'playing') {
      this.hideToast();
    }
  }

  showLevelComplete(opts: {
    levelName: string;
    stars: number;
    score: number;
    beatRival: boolean;
    discoveriesFound: number;
    discoveriesTotal: number;
    isLastLevel: boolean;
  }): void {
    this.completeHeading.textContent = `${opts.levelName} Cleared!`;
    let starsHtml = '';
    for (let i = 0; i < 3; i++) {
      starsHtml += i < opts.stars ? '<span>⭐</span>' : '<span class="star-dim">⭐</span>';
    }
    this.completeStars.innerHTML = starsHtml;
    this.completeSummary.textContent = opts.beatRival
      ? `The delivery cart beat the rival courier across ${opts.levelName}!`
      : `Your delivery cart crossed ${opts.levelName} safely! Beat the rival next time for a bonus star!`;
    this.statScore.textContent = `Score: ${opts.score}`;
    this.statRival.textContent = opts.beatRival ? 'Rival: Beat!' : 'Rival: Ahead';
    this.statDiscoveries.textContent = `Discoveries: ${opts.discoveriesFound}/${opts.discoveriesTotal}`;

    const nextBtn = document.getElementById('btn-next-level');
    if (nextBtn) {
      nextBtn.textContent = opts.isLastLevel ? 'Finish Valley' : 'Next River';
    }
    this.setScreen('level_complete');
  }

  showGameOver(reason: string): void {
    this.gameoverReason.textContent = reason;
    this.setScreen('gameover');
  }

  showVictory(totalScore: number, totalStars: number, maxStars: number): void {
    this.victorySummary.textContent = 'Every river bridge in the sunlit countryside is repaired and glowing!';
    this.victoryScore.textContent = `Total Score: ${totalScore}`;
    this.victoryStarsCount.textContent = `Stars: ${totalStars}/${maxStars}`;
    this.setScreen('victory');
  }

  showToast(title: string, body: string, kind: 'success' | 'mismatch' | 'info', durationMs = 2800): void {
    this.toastTitle.textContent = title;
    this.toastBody.textContent = body;
    this.toastEl.classList.remove('success', 'mismatch');
    if (kind !== 'info') {
      this.toastEl.classList.add(kind);
    }
    this.toastEl.classList.add('show');

    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.hideToast();
    }, durationMs);
  }

  hideToast(): void {
    this.toastEl.classList.remove('show');
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
  }
}
