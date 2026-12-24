import EventEmitter from 'eventemitter3';
import type { HudSnapshot, PersistedSave, RoundSummaryData, ScreenMode, TooltipEvent } from './types';

export interface UIEvents {
  startGame: [];
  nextRound: [];
  playAgain: [];
  stampGate: [];
  toggleMute: [];
}

export class GameUI {
  readonly events = new EventEmitter<UIEvents>();

  private hudTop: HTMLElement;
  private hudBottom: HTMLElement;
  private titleOverlay: HTMLElement;
  private summaryOverlay: HTMLElement;

  private roundLabelEl: HTMLElement;
  private roundTitleEl: HTMLElement;
  private progressTextEl: HTMLElement;
  private progressFillEl: HTMLElement;
  private scoreEl: HTMLElement;
  private streakEl: HTMLElement;
  private streakPlateEl: HTMLElement;
  private muteBtn: HTMLButtonElement;
  private muteIconEl: HTMLElement;

  private tooltipBanner: HTMLElement;
  private tooltipIcon: HTMLImageElement;
  private tooltipText: HTMLElement;
  private tooltipTimer: number | null = null;

  private stampBtn: HTMLButtonElement;
  private stampKeyHint: HTMLElement;
  private titleControlHint: HTMLElement;
  private titleBestScore: HTMLElement;
  private startBtn: HTMLButtonElement;

  private summaryHeading: HTMLElement;
  private summarySubheading: HTMLElement;
  private statScore: HTMLElement;
  private statAccuracy: HTMLElement;
  private statStreak: HTMLElement;
  private summaryMessage: HTMLElement;
  private summaryActionBtn: HTMLButtonElement;

  private currentSummaryIsFinal = false;

  constructor() {
    this.hudTop = document.getElementById('hud-top')!;
    this.hudBottom = document.getElementById('hud-bottom')!;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.summaryOverlay = document.getElementById('summary-overlay')!;

    this.roundLabelEl = document.getElementById('hud-round-label')!;
    this.roundTitleEl = document.getElementById('hud-round-title')!;
    this.progressTextEl = document.getElementById('hud-progress-text')!;
    this.progressFillEl = document.getElementById('hud-progress-fill')!;
    this.scoreEl = document.getElementById('hud-score')!;
    this.streakEl = document.getElementById('hud-streak')!;
    this.streakPlateEl = document.getElementById('streak-plate')!;
    this.muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;
    this.muteIconEl = document.getElementById('mute-icon')!;

    this.tooltipBanner = document.getElementById('tooltip-banner')!;
    this.tooltipIcon = document.getElementById('tooltip-icon') as HTMLImageElement;
    this.tooltipText = document.getElementById('tooltip-text')!;

    this.stampBtn = document.getElementById('stamp-cta-btn') as HTMLButtonElement;
    this.stampKeyHint = document.getElementById('stamp-key-hint')!;
    this.titleControlHint = document.getElementById('title-control-hint')!;
    this.titleBestScore = document.getElementById('title-best-score')!;
    this.startBtn = document.getElementById('start-btn') as HTMLButtonElement;

    this.summaryHeading = document.getElementById('summary-heading')!;
    this.summarySubheading = document.getElementById('summary-subheading')!;
    this.statScore = document.getElementById('stat-score')!;
    this.statAccuracy = document.getElementById('stat-accuracy')!;
    this.statStreak = document.getElementById('stat-streak')!;
    this.summaryMessage = document.getElementById('summary-message')!;
    this.summaryActionBtn = document.getElementById('summary-action-btn') as HTMLButtonElement;

    this.applyDeviceCopy();
    this.bindEvents();
  }

  private applyDeviceCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    if (isCoarse) {
      this.stampKeyHint.style.display = 'none';
      this.titleControlHint.textContent =
        'Tap any word on the scroll — or tap Stamp Royal Seal at the golden gate!';
    } else {
      this.stampKeyHint.style.display = 'inline-block';
      this.titleControlHint.textContent =
        'Click any word on the scroll — or press Space / Enter at the golden gate!';
    }
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', () => {
      this.events.emit('startGame');
    });

    this.summaryActionBtn.addEventListener('click', () => {
      if (this.currentSummaryIsFinal) {
        this.events.emit('playAgain');
      } else {
        this.events.emit('nextRound');
      }
    });

    this.stampBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.flashStampButton();
      this.events.emit('stampGate');
    });

    this.muteBtn.addEventListener('click', () => {
      this.events.emit('toggleMute');
    });
  }

  setReady(ready: boolean): void {
    this.startBtn.disabled = !ready;
  }

  setBestScore(save: PersistedSave): void {
    if (save.bestScore > 0) {
      this.titleBestScore.textContent = `Royal Record: ${save.bestScore} pts  •  Best Streak: ${save.bestStreak}`;
    } else {
      this.titleBestScore.textContent = '';
    }
  }

  setMuted(muted: boolean): void {
    this.muteIconEl.textContent = muted ? '\u{1F507}' : '\u{1F50A}';
    this.muteBtn.setAttribute('aria-label', muted ? 'Unmute Sound' : 'Mute Sound');
  }

  setScreen(mode: ScreenMode): void {
    this.titleOverlay.classList.toggle('visible', mode === 'title');
    this.summaryOverlay.classList.toggle(
      'visible',
      mode === 'round_summary' || mode === 'gameover'
    );
    const inGame = mode === 'playing';
    this.hudTop.classList.toggle('visible', inGame);
    this.hudBottom.classList.toggle('visible', inGame);
    if (!inGame) {
      this.hideTooltip();
    }
  }

  updateHud(snapshot: HudSnapshot): void {
    this.roundLabelEl.textContent = `Round ${snapshot.roundIndex + 1} of ${snapshot.totalRounds}`;
    this.roundTitleEl.textContent = snapshot.roundTitle;
    this.progressTextEl.textContent = `${snapshot.resolvedCount} / ${snapshot.totalWords}`;
    const pct = snapshot.totalWords > 0 ? Math.min(100, (snapshot.resolvedCount / snapshot.totalWords) * 100) : 0;
    this.progressFillEl.style.width = `${pct.toFixed(1)}%`;
    this.scoreEl.textContent = String(snapshot.score);
    this.streakEl.textContent = String(snapshot.streak);
    this.streakPlateEl.classList.toggle('halo-active', snapshot.haloActive);
  }

  showTooltip(ev: TooltipEvent): void {
    if (this.tooltipTimer !== null) {
      window.clearTimeout(this.tooltipTimer);
      this.tooltipTimer = null;
    }
    this.tooltipBanner.classList.remove('kind-jester', 'kind-missed');
    this.tooltipBanner.classList.add(ev.kind === 'jester' ? 'kind-jester' : 'kind-missed');
    this.tooltipIcon.src =
      ev.kind === 'jester' ? 'assets/sprites/jester_bell.png' : 'assets/sprites/crown_seal.png';
    this.tooltipText.textContent = ev.text;
    this.tooltipBanner.classList.add('show');

    this.tooltipTimer = window.setTimeout(() => {
      this.hideTooltip();
    }, 4400);
  }

  hideTooltip(): void {
    if (this.tooltipTimer !== null) {
      window.clearTimeout(this.tooltipTimer);
      this.tooltipTimer = null;
    }
    this.tooltipBanner.classList.remove('show');
  }

  flashStampButton(): void {
    this.stampBtn.classList.add('pressed');
    window.setTimeout(() => this.stampBtn.classList.remove('pressed'), 120);
  }

  showSummary(data: RoundSummaryData): void {
    this.currentSummaryIsFinal = data.isFinal;
    this.summaryHeading.textContent = data.isFinal
      ? 'Grand Royal Decree Sealed!'
      : `Round ${data.roundIndex + 1} Complete!`;
    this.summarySubheading.textContent = `Proclamation: ${data.roundTitle}`;
    this.statScore.textContent = String(data.score);
    this.statAccuracy.textContent = `${data.accuracy}%`;
    this.statStreak.textContent = String(data.bestStreak);

    if (data.accuracy >= 90) {
      this.summaryMessage.textContent =
        'Splendid work, Royal Scribe! Every proper noun gleams in gold leaf!';
    } else if (data.accuracy >= 70) {
      this.summaryMessage.textContent =
        'Well done! Your royal seal is growing sharper with every scroll!';
    } else {
      this.summaryMessage.textContent =
        'Good practice! Remember: crown specific names, titles, days, and landmarks.';
    }

    this.summaryActionBtn.textContent = data.isFinal ? 'Play Again' : 'Next Proclamation';
    this.setScreen(data.isFinal ? 'gameover' : 'round_summary');
  }
}
