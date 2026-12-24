import { DISTRICTS, MODALS, MODAL_BY_ID } from '../data/modals';
import { DispatchRecord, OutcomeKind, Scenario, ShiftStats } from '../types';

export interface ConsoleCallbacks {
  onStartShift: () => void;
  onDialChange: (index: number) => void;
  onTransmit: () => void;
  onToggleMute: () => boolean;
}

export class ConsoleUI {
  private readonly hudTop = document.getElementById('hud-top')!;
  private readonly hudShift = document.getElementById('hud-shift')!;
  private readonly hudStreak = document.getElementById('hud-streak')!;
  private readonly hudScore = document.getElementById('hud-score')!;
  private readonly panicVal = document.getElementById('panic-val')!;
  private readonly panicFill = document.getElementById('panic-fill')!;
  private readonly panicBox = document.getElementById('panic-meter-box')!;
  private readonly safetyVal = document.getElementById('safety-val')!;
  private readonly safetyFill = document.getElementById('safety-fill')!;
  private readonly safetyBox = document.getElementById('safety-meter-box')!;
  private readonly btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private readonly toast = document.getElementById('feedback-toast')!;
  private readonly toastPill = document.getElementById('toast-pill')!;
  private readonly toastTitle = document.getElementById('toast-title')!;
  private readonly toastDetail = document.getElementById('toast-detail')!;

  private readonly consoleEl = document.getElementById('dispatch-console')!;
  private readonly districtChip = document.getElementById('briefing-district')!;
  private readonly categoryChip = document.getElementById('briefing-category')!;
  private readonly clueChip = document.getElementById('briefing-clue')!;
  private readonly briefingText = document.getElementById('briefing-text')!;
  private readonly previewSentence = document.getElementById('preview-sentence')!;
  private readonly controlHint = document.getElementById('control-hint')!;
  private readonly dialMeaning = document.getElementById('dial-meaning-readout')!;
  private readonly dialTrack = document.getElementById('dial-track-wrap')!;
  private readonly dialBarActive = document.getElementById('dial-bar-active')!;
  private readonly dialThumb = document.getElementById('dial-thumb')!;
  private readonly dialStopsEl = document.getElementById('dial-stops')!;
  private readonly btnTransmit = document.getElementById('btn-transmit') as HTMLButtonElement;

  private readonly titleOverlay = document.getElementById('title-overlay')!;
  private readonly titleLegend = document.getElementById('title-legend')!;
  private readonly titleBest = document.getElementById('title-best')!;
  private readonly btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private readonly summaryOverlay = document.getElementById('summary-overlay')!;
  private readonly summaryKicker = document.getElementById('summary-kicker')!;
  private readonly summaryGrade = document.getElementById('summary-grade')!;
  private readonly summaryHeading = document.getElementById('summary-heading')!;
  private readonly summarySubtitle = document.getElementById('summary-subtitle')!;
  private readonly sumScore = document.getElementById('sum-score')!;
  private readonly sumAccuracy = document.getElementById('sum-accuracy')!;
  private readonly sumOver = document.getElementById('sum-over')!;
  private readonly sumUnder = document.getElementById('sum-under')!;
  private readonly sumReview = document.getElementById('summary-review')!;
  private readonly btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

  private stopButtons: HTMLButtonElement[] = [];
  private currentScenario: Scenario | null = null;
  private selectedIndex = 3;
  private dragging = false;
  private toastTimer: number | null = null;
  private readonly cb: ConsoleCallbacks;

  constructor(callbacks: ConsoleCallbacks) {
    this.cb = callbacks;
    this.buildDialStops();
    this.buildTitleLegend();
    this.updateControlHint();
    this.bindEvents();
  }

  private buildDialStops(): void {
    this.dialStopsEl.innerHTML = '';
    this.stopButtons = [];
    for (const m of MODALS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dial-stop';
      btn.dataset.index = String(m.index);
      btn.innerHTML = `<span class="stop-word">${m.label}</span><span class="stop-tag">${m.shortTag}</span>`;
      btn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        this.cb.onDialChange(m.index);
      });
      this.dialStopsEl.appendChild(btn);
      this.stopButtons.push(btn);
    }
  }

  private buildTitleLegend(): void {
    this.titleLegend.innerHTML = '';
    for (const m of MODALS) {
      const span = document.createElement('span');
      span.className = 'legend-pill';
      span.style.color = m.color;
      span.textContent = m.label;
      this.titleLegend.appendChild(span);
    }
  }

  private updateControlHint(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.controlHint.textContent = isCoarse
      ? 'Drag / Tap dial • TRANSMIT'
      : 'Drag / ◄ ► • SPACE';
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => this.cb.onStartShift());
    this.btnRestart.addEventListener('click', () => this.cb.onStartShift());
    this.btnTransmit.addEventListener('click', () => this.cb.onTransmit());
    this.btnMute.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.setMutedVisual(muted);
    });

    // Pointer drag across the entire number-line dial track
    const indexFromClientX = (clientX: number): number => {
      const rect = this.dialTrack.getBoundingClientRect();
      const pad = rect.width * 0.04;
      const ratio = Math.max(0, Math.min(1, (clientX - (rect.left + pad)) / Math.max(1, rect.width - pad * 2)));
      return Math.round(ratio * (MODALS.length - 1));
    };

    this.dialTrack.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.dialTrack.setPointerCapture?.(e.pointerId);
      this.cb.onDialChange(indexFromClientX(e.clientX));
    });

    this.dialTrack.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      this.cb.onDialChange(indexFromClientX(e.clientX));
    });

    const endDrag = () => {
      this.dragging = false;
    };
    this.dialTrack.addEventListener('pointerup', endDrag);
    this.dialTrack.addEventListener('pointercancel', endDrag);

    // Keyboard controls: Left/Right or A/D to slide, Space/Enter to transmit
    window.addEventListener('keydown', (e) => {
      if (!this.titleOverlay.classList.contains('hidden')) {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.cb.onStartShift();
        }
        return;
      }
      if (!this.summaryOverlay.classList.contains('hidden')) {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.cb.onStartShift();
        }
        return;
      }
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        this.cb.onDialChange(Math.max(0, this.selectedIndex - 1));
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        this.cb.onDialChange(Math.min(MODALS.length - 1, this.selectedIndex + 1));
      } else if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        this.cb.onTransmit();
      }
    });
  }

  public setMutedVisual(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTED' : 'SFX ON';
    this.btnMute.style.color = muted ? '#92b2cc' : '#00e5ff';
  }

  public setBestScore(best: number): void {
    this.titleBest.textContent = best > 0 ? `BEST SHIFT SCORE: ${best}` : '';
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.summaryOverlay.classList.add('hidden');
    this.hudTop.classList.add('hidden');
    this.consoleEl.classList.add('hidden');
    this.hideToast();
  }

  public showPlaying(): void {
    this.titleOverlay.classList.add('hidden');
    this.summaryOverlay.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.consoleEl.classList.remove('hidden');
    this.btnTransmit.disabled = false;
  }

  public setScenario(scenario: Scenario): void {
    this.currentScenario = scenario;
    const dist = DISTRICTS[scenario.district];
    this.districtChip.textContent = dist.name;
    this.categoryChip.textContent = scenario.category;
    this.clueChip.textContent = scenario.clueTag;
    this.briefingText.textContent = scenario.briefing;
    this.renderPreview();
  }

  public setSelectedIndex(index: number): void {
    this.selectedIndex = Math.max(0, Math.min(MODALS.length - 1, index));
    const modal = MODALS[this.selectedIndex];
    const pct = 6.25 + (this.selectedIndex / (MODALS.length - 1)) * 87.5;

    this.dialThumb.style.left = `${pct}%`;
    this.dialThumb.style.borderColor = modal.color;
    this.dialThumb.style.boxShadow = `0 0 16px ${modal.color}, inset 0 0 6px rgba(255,255,255,0.5)`;
    this.dialBarActive.style.width = `${Math.max(2, pct - 4)}%`;
    this.dialMeaning.textContent = modal.meaning;
    this.dialMeaning.style.color = modal.color;
    this.dialTrack.setAttribute('aria-valuenow', String(this.selectedIndex));

    for (let i = 0; i < this.stopButtons.length; i++) {
      const btn = this.stopButtons[i];
      const active = i === this.selectedIndex;
      btn.classList.toggle('active', active);
      btn.style.color = active ? MODALS[i].color : '';
    }

    this.renderPreview();
  }

  private renderPreview(): void {
    if (!this.currentScenario) return;
    const modal = MODALS[this.selectedIndex];
    this.previewSentence.innerHTML =
      `${this.escapeHtml(this.currentScenario.templateBefore)}` +
      `<span class="modal-slot" style="border-color:${modal.color};background:${modal.color}33;box-shadow:0 0 10px ${modal.color}55">${modal.label}</span>` +
      `${this.escapeHtml(this.currentScenario.templateAfter)}`;
  }

  public updateHud(stats: ShiftStats, flashMeter?: 'panic' | 'safety'): void {
    const shownDispatch = Math.min(stats.currentIndex + 1, stats.totalDispatches);
    this.hudShift.textContent = `${shownDispatch} / ${stats.totalDispatches}`;
    this.hudStreak.textContent = `${stats.streak}`;
    this.hudScore.textContent = `${stats.score}`;

    this.panicVal.textContent = `${Math.round(stats.panic)}%`;
    this.panicFill.style.width = `${Math.max(0, Math.min(100, stats.panic))}%`;

    this.safetyVal.textContent = `${Math.round(stats.safety)}%`;
    this.safetyFill.style.width = `${Math.max(0, Math.min(100, stats.safety))}%`;

    if (flashMeter === 'panic') {
      this.panicBox.classList.remove('alert-flash');
      void this.panicBox.offsetWidth;
      this.panicBox.classList.add('alert-flash');
    } else if (flashMeter === 'safety') {
      this.safetyBox.classList.remove('alert-flash');
      void this.safetyBox.offsetWidth;
      this.safetyBox.classList.add('alert-flash');
    }
  }

  public setTransmitEnabled(enabled: boolean): void {
    this.btnTransmit.disabled = !enabled;
  }

  public showFeedback(outcome: OutcomeKind, title: string, detail: string): void {
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toast.classList.remove('exact', 'over', 'under');
    this.toast.classList.add(outcome, 'show');
    this.toastPill.textContent =
      outcome === 'exact'
        ? 'EXACT MATCH'
        : outcome === 'over'
          ? 'PANIC CASCADE'
          : 'HAZARD DAMAGE';
    this.toastTitle.textContent = title;
    this.toastDetail.textContent = detail;

    this.toastTimer = window.setTimeout(() => {
      this.toast.classList.remove('show');
      this.toastTimer = null;
    }, 2400);
  }

  public hideToast(): void {
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
    this.toast.classList.remove('show');
  }

  public showSummary(stats: ShiftStats, won: boolean, failReason: string): void {
    this.hideToast();
    this.summaryOverlay.classList.remove('hidden');
    this.consoleEl.classList.add('hidden');

    const answered = Math.max(1, stats.records.length);
    const accuracy = Math.round((stats.exactCount / answered) * 100);

    let grade = 'C';
    if (!won) {
      grade = 'F';
    } else if (accuracy >= 90 && stats.panic <= 35 && stats.safety >= 80) {
      grade = 'S';
    } else if (accuracy >= 75) {
      grade = 'A';
    } else if (accuracy >= 55) {
      grade = 'B';
    }

    this.summaryKicker.textContent = won ? 'SHIFT COMPLETE' : 'SHIFT FAILED';
    this.summaryGrade.textContent = grade;
    this.summaryGrade.classList.toggle('fail', !won);
    this.summaryHeading.textContent = won ? 'Town Safely Coordinated!' : 'Dispatch Overwhelmed!';
    this.summarySubtitle.textContent = won
      ? `You calibrated ${stats.exactCount} of ${stats.totalDispatches} modal broadcasts with a best streak of ${stats.bestStreak}.`
      : failReason;

    this.sumScore.textContent = String(stats.score);
    this.sumAccuracy.textContent = `${accuracy}%`;
    this.sumOver.textContent = String(stats.overCount);
    this.sumUnder.textContent = String(stats.underCount);

    // Populate missed-modal review list
    const missed: DispatchRecord[] = stats.records.filter((r) => r.outcome !== 'exact');
    this.sumReview.innerHTML = '';
    if (missed.length === 0) {
      const div = document.createElement('div');
      div.className = 'review-item';
      div.style.borderLeftColor = '#26e89b';
      div.textContent = 'Flawless shift! Every single modal verb matched the briefing urgency.';
      this.sumReview.appendChild(div);
    } else {
      for (const rec of missed) {
        const div = document.createElement('div');
        div.className = 'review-item';
        div.style.borderLeftColor = rec.outcome === 'over' ? '#ffca28' : '#ff3d57';
        const chosenLbl = MODAL_BY_ID[rec.chosenModal].label;
        const targetLbl = MODAL_BY_ID[rec.scenario.targetModal].label;
        div.textContent = `Sent ${chosenLbl} instead of ${targetLbl}: ${rec.scenario.explanation}`;
        this.sumReview.appendChild(div);
      }
    }
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
}
