import type { GameSnapshot, RibbonChoice, RoundSpec } from '../types';

export interface HudCallbacks {
  onStart: () => void;
  onReplay: () => void;
  onSelectRibbon: (choiceIndex: number) => void;
  onNextRound: () => void;
  onToggleMute: () => void;
  isPointOverPodium: (clientX: number, clientY: number) => boolean;
}

export class HudController {
  private uiLayer: HTMLElement;
  private titleOverlay: HTMLElement;
  private summaryOverlay: HTMLElement;
  private btnStart: HTMLButtonElement;
  private btnReplay: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private btnNext: HTMLButtonElement;

  private hudRound: HTMLElement;
  private hudScore: HTMLElement;
  private hudMultiplier: HTMLElement;
  private hudTrophyPill: HTMLElement;
  private trophyPips: HTMLElement[];

  private promptCard: HTMLElement;
  private chipGroup: HTMLElement;
  private chipBase: HTMLElement;
  private chipSyllables: HTMLElement;
  private chipIrregular: HTMLElement;
  private chipBonus: HTMLElement;
  private announcerSentence: HTMLElement;
  private ribbonRack: HTMLElement;

  private feedbackBanner: HTMLElement;
  private feedbackIcon: HTMLElement;
  private feedbackTitle: HTMLElement;
  private feedbackBody: HTMLElement;

  private summaryStars: HTMLElement;
  private summaryMessage: HTMLElement;
  private sumScore: HTMLElement;
  private sumAccuracy: HTMLElement;
  private sumStreak: HTMLElement;

  private ribbonButtons: HTMLButtonElement[] = [];
  private callbacks: HudCallbacks;

  constructor(callbacks: HudCallbacks) {
    this.callbacks = callbacks;

    this.uiLayer = document.getElementById('ui-layer')!;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.summaryOverlay = document.getElementById('summary-overlay')!;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.btnNext = document.getElementById('btn-next') as HTMLButtonElement;

    this.hudRound = document.getElementById('hud-round')!;
    this.hudScore = document.getElementById('hud-score')!;
    this.hudMultiplier = document.getElementById('hud-multiplier')!;
    this.hudTrophyPill = document.getElementById('hud-trophy-pill')!;
    this.trophyPips = Array.from(document.querySelectorAll('#trophy-pips .trophy-pip'));

    this.promptCard = document.getElementById('prompt-card')!;
    this.chipGroup = document.getElementById('chip-group')!;
    this.chipBase = document.getElementById('chip-base')!;
    this.chipSyllables = document.getElementById('chip-syllables')!;
    this.chipIrregular = document.getElementById('chip-irregular')!;
    this.chipBonus = document.getElementById('chip-bonus')!;
    this.announcerSentence = document.getElementById('announcer-sentence')!;
    this.ribbonRack = document.getElementById('ribbon-rack')!;

    this.feedbackBanner = document.getElementById('feedback-banner')!;
    this.feedbackIcon = document.getElementById('feedback-icon')!;
    this.feedbackTitle = document.getElementById('feedback-title')!;
    this.feedbackBody = document.getElementById('feedback-body')!;

    this.summaryStars = document.getElementById('summary-stars')!;
    this.summaryMessage = document.getElementById('summary-message')!;
    this.sumScore = document.getElementById('sum-score')!;
    this.sumAccuracy = document.getElementById('sum-accuracy')!;
    this.sumStreak = document.getElementById('sum-streak')!;

    // Keep start button disabled until Phaser scene finishes create()
    this.btnStart.disabled = true;

    this.btnStart.addEventListener('click', () => this.callbacks.onStart());
    this.btnReplay.addEventListener('click', () => this.callbacks.onReplay());
    this.btnNext.addEventListener('click', () => this.callbacks.onNextRound());
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleMute());
  }

  setReady(): void {
    this.btnStart.disabled = false;
  }

  setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇' : '🔊';
  }

  showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.uiLayer.classList.add('hidden');
    this.summaryOverlay.classList.add('hidden');
  }

  showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.summaryOverlay.classList.add('hidden');
    this.uiLayer.classList.remove('hidden');
  }

  updateHud(state: GameSnapshot): void {
    this.hudRound.textContent = state.isBonusRound
      ? 'BONUS'
      : `${Math.min(state.roundIndex + 1, state.totalRounds)}/${state.totalRounds}`;
    this.hudScore.textContent = `${state.score}`;
    this.hudMultiplier.textContent = `×${state.multiplier}`;

    this.trophyPips.forEach((pip, idx) => {
      pip.classList.toggle('filled', idx < state.trophyCharge || state.isBonusRound);
    });
    this.hudTrophyPill.classList.toggle('bonus-active', state.isBonusRound);
  }

  renderRound(round: RoundSpec): void {
    this.hideFeedback();
    this.promptCard.classList.toggle('bonus-round', Boolean(round.isBonus));

    // Group Size chip
    this.chipGroup.textContent =
      round.groupSize === 2
        ? '2 Athletes • Comparative'
        : '3 Athletes • Superlative';
    this.chipGroup.classList.toggle('superlative', round.groupSize === 3);

    // Base Word chip
    this.chipBase.textContent = `${round.baseWord} (${round.partOfSpeech})`;

    // Syllable indicator with visual beat dots
    const dots = '● '.repeat(round.syllables).trim();
    const sylWord = round.syllables === 1 ? '1 Syllable' : `${round.syllables} Syllables`;
    this.chipSyllables.textContent = `${dots} ${sylWord} (${round.syllableDisplay})`;

    this.chipIrregular.classList.toggle('hidden', !round.isIrregular);
    this.chipBonus.classList.toggle('hidden', !round.isBonus);

    // Announcer sentence with glowing blank
    this.announcerSentence.innerHTML = `${this.escapeHtml(round.sentenceBefore)} <span class="sentence-blank" id="sentence-blank">_____</span> ${this.escapeHtml(round.sentenceAfter)}`;

    // Build 4 ribbon buttons (supports both click/tap and drag-to-podium)
    this.ribbonRack.innerHTML = '';
    this.ribbonButtons = [];

    round.choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ribbon-btn';
      btn.dataset.choiceIndex = String(idx);
      btn.innerHTML = `
        <span class="ribbon-hotkey">${idx + 1}</span>
        <img class="ribbon-icon" src="assets/sprites/ribbon_badge.png" alt="" draggable="false" />
        <span class="ribbon-label">${this.escapeHtml(choice.label)}</span>
      `;
      this.attachRibbonInteraction(btn, idx);
      this.ribbonRack.appendChild(btn);
      this.ribbonButtons.push(btn);
    });
  }

  private attachRibbonInteraction(btn: HTMLButtonElement, choiceIndex: number): void {
    let startX = 0;
    let startY = 0;
    let dragging = false;
    let ghost: HTMLElement | null = null;

    btn.addEventListener('pointerdown', (ev) => {
      if (btn.disabled) return;
      startX = ev.clientX;
      startY = ev.clientY;
      dragging = false;
      btn.setPointerCapture(ev.pointerId);
    });

    btn.addEventListener('pointermove', (ev) => {
      if (btn.disabled || !btn.hasPointerCapture(ev.pointerId)) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!dragging && Math.hypot(dx, dy) > 14) {
        dragging = true;
        ghost = btn.cloneNode(true) as HTMLElement;
        ghost.style.position = 'fixed';
        ghost.style.zIndex = '50';
        ghost.style.pointerEvents = 'none';
        ghost.style.width = `${btn.offsetWidth}px`;
        ghost.style.opacity = '0.92';
        ghost.style.transform = 'translate(-50%, -50%) scale(1.06)';
        document.body.appendChild(ghost);
      }
      if (dragging && ghost) {
        ghost.style.left = `${ev.clientX}px`;
        ghost.style.top = `${ev.clientY}px`;
      }
    });

    const finishPointer = (ev: PointerEvent, cancelled: boolean) => {
      if (ghost) {
        ghost.remove();
        ghost = null;
      }
      if (btn.hasPointerCapture(ev.pointerId)) {
        btn.releasePointerCapture(ev.pointerId);
      }
      if (cancelled || btn.disabled) return;
      if (!dragging) {
        // Crisp tap / click awards ribbon immediately
        this.callbacks.onSelectRibbon(choiceIndex);
      } else if (this.callbacks.isPointOverPodium(ev.clientX, ev.clientY)) {
        // Dragged & dropped directly onto the podium!
        this.callbacks.onSelectRibbon(choiceIndex);
      }
      dragging = false;
    };

    btn.addEventListener('pointerup', (ev) => finishPointer(ev, false));
    btn.addEventListener('pointercancel', (ev) => finishPointer(ev, true));
  }

  markChoiceResult(
    choiceIndex: number,
    choice: RibbonChoice,
    isLastRound: boolean,
    bonusUnlockedNext: boolean
  ): void {
    const btn = this.ribbonButtons[choiceIndex];
    if (choice.kind === 'correct') {
      this.ribbonButtons.forEach((b) => (b.disabled = true));
      if (btn) btn.classList.add('correct-picked');

      const blank = document.getElementById('sentence-blank');
      if (blank) {
        blank.textContent = choice.label;
      }

      this.feedbackBanner.classList.remove('hidden', 'whistle-foul');
      this.feedbackBanner.classList.add('correct-banner');
      this.feedbackIcon.textContent = bonusUnlockedNext ? '🏆' : '🏅';
      this.feedbackTitle.textContent = bonusUnlockedNext
        ? 'Gold Trophy Bonus Round Unlocked!'
        : 'Champion Ribbon Awarded!';
      this.feedbackBody.textContent = choice.explanation;
      this.btnNext.textContent = isLastRound
        ? 'See Final Results ▶'
        : bonusUnlockedNext
        ? 'Gold Bonus Round ▶'
        : 'Next Round ▶';
      this.btnNext.classList.remove('hidden');
    } else {
      if (btn) {
        btn.disabled = true;
        btn.classList.add('wrong-used');
      }
      this.feedbackBanner.classList.remove('hidden', 'correct-banner');
      const isFoul = choice.kind === 'double_comparative';
      this.feedbackBanner.classList.toggle('whistle-foul', isFoul);
      this.feedbackIcon.textContent = isFoul ? '📣' : '🦉';
      this.feedbackTitle.textContent = isFoul
        ? 'Referee Whistle — Double Comparative Foul!'
        : 'Ribbon Bounced Off! Try Another!';
      this.feedbackBody.textContent = choice.explanation;
      this.btnNext.classList.add('hidden');
    }
  }

  hideFeedback(): void {
    this.feedbackBanner.classList.add('hidden');
    this.btnNext.classList.add('hidden');
  }

  showSummary(state: GameSnapshot): void {
    this.uiLayer.classList.add('hidden');
    this.titleOverlay.classList.add('hidden');
    this.summaryOverlay.classList.remove('hidden');

    const accuracy =
      state.attemptCount > 0
        ? Math.round((state.correctCount / state.attemptCount) * 100)
        : 100;
    const stars = accuracy >= 88 ? 3 : accuracy >= 68 ? 2 : 1;

    this.summaryStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    this.summaryMessage.textContent =
      stars === 3
        ? `Gold-Medal Announcer! You cleared ${state.bonusRoundsCleared} Gold Trophy Bonus Round${state.bonusRoundsCleared === 1 ? '' : 's'}!`
        : stars === 2
        ? 'Silver-Medal Grammar Pro! Keep watching syllable counts and group sizes!'
        : 'Great warmup! Remember: 2 athletes = -er/more, 3+ = -est/most!';

    this.sumScore.textContent = `${state.score}`;
    this.sumAccuracy.textContent = `${accuracy}%`;
    this.sumStreak.textContent = `${state.bestStreak}`;
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
}
