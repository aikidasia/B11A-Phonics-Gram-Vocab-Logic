import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { REELS } from './reels';
import { SuiteAudio } from './audio';
import { TimelineCanvas } from './timelineCanvas';
import type { GameScreen, GameStateSnapshot, ReelResult, VerbChoice } from './types';

interface SavedProgress {
  bestScore: number;
  bestStreak: number;
}

const STORAGE_KEY = 'sync_cut_timeline_v1';

class SyncCutGame {
  private readonly audio = new SuiteAudio();
  private readonly canvas: TimelineCanvas;

  private screen: GameScreen = 'title';
  private reelIndex = 0;
  private score = 0;
  private bestScore = 0;
  private streak = 0;
  private bestStreak = 0;
  private attemptsOnReel = 0;
  private locked = false;
  private selectedChoiceId: string | null = null;
  private results: ReelResult[] = [];

  private paused = false;
  private autoAdvanceTimer: number | null = null;
  private rafId = 0;
  private lastFrameTime = 0;

  // Drag-and-drop state
  private dragChoice: VerbChoice | null = null;
  private dragGhost: HTMLDivElement | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;

  // DOM refs
  private readonly titleOverlay: HTMLElement;
  private readonly hudRoot: HTMLElement;
  private readonly summaryOverlay: HTMLElement;
  private readonly reelBadgeEl: HTMLElement;
  private readonly docTitleEl: HTMLElement;
  private readonly scoreEl: HTMLElement;
  private readonly streakEl: HTMLElement;
  private readonly muteBtn: HTMLButtonElement;
  private readonly narrationBeforeEl: HTMLElement;
  private readonly narrationAfterEl: HTMLElement;
  private readonly dropSlotEl: HTMLElement;
  private readonly feedbackBarEl: HTMLElement;
  private readonly clipBinEl: HTMLElement;
  private readonly nextBtn: HTMLButtonElement;
  private readonly controlHintEl: HTMLElement;

  constructor() {
    const canvasEl = document.getElementById('timeline-canvas') as HTMLCanvasElement;
    const stageEl = document.getElementById('timeline-stage');
    this.canvas = new TimelineCanvas(canvasEl, stageEl, () => this.audio.playScrub());
    this.canvas.preloadStoryboards(REELS.map((r) => r.storyboardPath));

    this.titleOverlay = this.mustGet('title-overlay');
    this.hudRoot = this.mustGet('hud-root');
    this.summaryOverlay = this.mustGet('summary-overlay');
    this.reelBadgeEl = this.mustGet('reel-badge');
    this.docTitleEl = this.mustGet('doc-title');
    this.scoreEl = this.mustGet('hud-score');
    this.streakEl = this.mustGet('hud-streak');
    this.muteBtn = this.mustGet('mute-btn') as HTMLButtonElement;
    this.narrationBeforeEl = this.mustGet('narration-before');
    this.narrationAfterEl = this.mustGet('narration-after');
    this.dropSlotEl = this.mustGet('verb-drop-slot');
    this.feedbackBarEl = this.mustGet('feedback-bar');
    this.clipBinEl = this.mustGet('clip-bin');
    this.nextBtn = this.mustGet('next-reel-btn') as HTMLButtonElement;
    this.controlHintEl = this.mustGet('control-hint');

    this.bindUI();
    this.updateDeviceCopy();
    this.syncMuteButton();
    this.exposeWindowGame();

    void this.audio.init();
    void this.hydrateProgress();

    this.canvas.setTitleMode(true);
    this.lastFrameTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private mustGet(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing DOM element #${id}`);
    return el;
  }

  private async hydrateProgress(): Promise<void> {
    const saved = await loadState<SavedProgress>(STORAGE_KEY, { bestScore: 0, bestStreak: 0 });
    this.bestScore = Math.max(0, Number(saved.bestScore) || 0);
    this.bestStreak = Math.max(0, Number(saved.bestStreak) || 0);
  }

  private persistProgress(): void {
    if (this.score > this.bestScore) this.bestScore = this.score;
    if (this.streak > this.bestStreak) this.bestStreak = this.streak;
    void saveState<SavedProgress>(STORAGE_KEY, {
      bestScore: this.bestScore,
      bestStreak: this.bestStreak,
    });
  }

  private updateDeviceCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.controlHintEl.textContent = isCoarse
      ? 'Tap or drag a verb clip into the narration slot · Drag timeline to scrub'
      : 'Click or drag a verb clip (or press 1–4) · Drag timeline to scrub';
  }

  private bindUI(): void {
    const startBtn = this.mustGet('start-btn');
    const startHandler = () => {
      this.startGame();
    };
    startBtn.addEventListener('click', startHandler);

    const replayBtn = this.mustGet('replay-btn');
    replayBtn.addEventListener('click', () => this.startGame());

    this.muteBtn.addEventListener('click', () => {
      this.audio.toggleMute();
      this.syncMuteButton();
    });

    this.nextBtn.addEventListener('click', () => {
      this.advanceReel();
    });

    window.addEventListener('resize', () => {
      this.canvas.resize();
    });

    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen !== 'playing') return;

      if (this.locked && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.advanceReel();
        return;
      }

      if (!this.locked && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        this.selectChoiceByIndex(idx);
      }
    });
  }

  private syncMuteButton(): void {
    const muted = this.audio.isMuted();
    this.muteBtn.textContent = muted ? 'AUDIO OFF' : 'AUDIO ON';
    this.muteBtn.classList.toggle('is-muted', muted);
    this.muteBtn.setAttribute('aria-pressed', String(muted));
  }

  startGame(): void {
    this.clearAutoAdvance();
    this.audio.unlockAndStartBgm();
    this.audio.playSnap();

    this.screen = 'playing';
    this.reelIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.results = [];

    this.titleOverlay.classList.add('is-hidden');
    this.summaryOverlay.classList.add('is-hidden');
    this.hudRoot.classList.remove('is-hidden');

    this.canvas.setTitleMode(false);
    this.canvas.resize();
    this.loadReel(0);
  }

  private loadReel(index: number): void {
    this.clearAutoAdvance();
    this.reelIndex = index;
    this.attemptsOnReel = 0;
    this.locked = false;
    this.selectedChoiceId = null;

    const reel = REELS[index];
    this.canvas.setReel(reel);

    this.reelBadgeEl.textContent = `REEL ${index + 1} / ${REELS.length}`;
    this.docTitleEl.textContent = reel.documentaryTitle;
    this.updateScoreHud();

    this.narrationBeforeEl.textContent = reel.beforeBlank;
    this.narrationAfterEl.textContent = reel.afterBlank;

    this.dropSlotEl.textContent = 'DROP VERB CLIP';
    this.dropSlotEl.classList.remove('is-locked', 'is-wrong', 'is-hover');
    this.nextBtn.classList.add('is-hidden');

    this.setFeedback(
      'neutral',
      'Inspect the timeline geometry above, then snap the matching verb tense into the script.'
    );

    this.renderClipBin(reel.choices);
  }

  private renderClipBin(choices: VerbChoice[]): void {
    this.clipBinEl.innerHTML = '';
    choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'verb-clip';
      btn.dataset.choiceId = choice.id;
      btn.dataset.choiceIndex = String(idx);
      btn.innerHTML = `
        <span class="clip-key">${idx + 1}</span>
        <span class="clip-parts">
          <span class="clip-aux">${choice.auxiliary}</span>
          <span class="clip-verb">${choice.participle}</span>
        </span>
      `;

      // Unified Pointer Drag + Click-to-Snap
      btn.addEventListener('pointerdown', (e) => {
        if (this.locked || btn.disabled) return;
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        this.beginDrag(choice, btn, e);
      });

      this.clipBinEl.appendChild(btn);
    });
  }

  private beginDrag(choice: VerbChoice, sourceBtn: HTMLButtonElement, startEvent: PointerEvent): void {
    this.audio.unlockAndStartBgm();
    this.dragChoice = choice;
    this.dragStartX = startEvent.clientX;
    this.dragStartY = startEvent.clientY;
    this.dragMoved = false;

    const onMove = (e: PointerEvent) => {
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      if (!this.dragMoved && Math.hypot(dx, dy) > 8) {
        this.dragMoved = true;
        this.audio.playSnap();
        sourceBtn.classList.add('is-dragging');
        this.createDragGhost(choice, e.clientX, e.clientY);
      }
      if (this.dragMoved && this.dragGhost) {
        this.dragGhost.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%) scale(1.04)`;
        const over = this.isOverDropTarget(e.clientX, e.clientY);
        this.dropSlotEl.classList.toggle('is-hover', over);
      }
    };

    const onUp = (e: PointerEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);

      sourceBtn.classList.remove('is-dragging');
      this.dropSlotEl.classList.remove('is-hover');
      this.removeDragGhost();

      const activeChoice = this.dragChoice;
      this.dragChoice = null;
      if (!activeChoice || this.locked) return;

      // Click/tap (small movement) snaps directly; drag snaps if dropped on slot or narration bar
      if (!this.dragMoved || this.isOverDropTarget(e.clientX, e.clientY)) {
        this.evaluateChoice(activeChoice, sourceBtn);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  private createDragGhost(choice: VerbChoice, x: number, y: number): void {
    this.removeDragGhost();
    const ghost = document.createElement('div');
    ghost.className = 'drag-ghost';
    ghost.textContent = choice.label;
    ghost.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(1.04)`;
    document.body.appendChild(ghost);
    this.dragGhost = ghost;
  }

  private removeDragGhost(): void {
    if (this.dragGhost) {
      this.dragGhost.remove();
      this.dragGhost = null;
    }
  }

  private isOverDropTarget(x: number, y: number): boolean {
    const slotRect = this.dropSlotEl.getBoundingClientRect();
    const pad = 42;
    return (
      x >= slotRect.left - pad &&
      x <= slotRect.right + pad &&
      y >= slotRect.top - pad &&
      y <= slotRect.bottom + pad
    );
  }

  selectChoiceByIndex(index: number): void {
    if (this.screen !== 'playing' || this.locked) return;
    const reel = REELS[this.reelIndex];
    const choice = reel?.choices[index];
    if (!choice) return;
    const btn = this.clipBinEl.querySelector<HTMLButtonElement>(`button[data-choice-index="${index}"]`);
    if (btn && !btn.disabled) {
      this.evaluateChoice(choice, btn);
    }
  }

  private evaluateChoice(choice: VerbChoice, btn: HTMLButtonElement): void {
    if (this.locked) return;
    const reel = REELS[this.reelIndex];
    this.attemptsOnReel += 1;
    this.selectedChoiceId = choice.id;

    if (choice.isCorrect) {
      this.locked = true;
      const firstTry = this.attemptsOnReel === 1;
      this.streak = firstTry ? this.streak + 1 : 1;
      const points = Math.max(50, 100 - (this.attemptsOnReel - 1) * 20) + Math.min(this.streak - 1, 5) * 15;
      this.score += points;
      this.persistProgress();
      this.updateScoreHud();

      this.results.push({
        reelId: reel.id,
        tenseLabel: reel.tenseLabel,
        aspect: reel.aspect,
        attempts: this.attemptsOnReel,
        pointsEarned: points,
        firstTry,
      });

      this.dropSlotEl.textContent = choice.label;
      this.dropSlotEl.classList.remove('is-wrong');
      this.dropSlotEl.classList.add('is-locked');

      btn.classList.add('is-correct');
      this.clipBinEl.querySelectorAll<HTMLButtonElement>('.verb-clip').forEach((b) => {
        b.disabled = true;
      });

      this.audio.playLock();
      this.canvas.triggerLockSuccess();
      navigator.vibrate?.(18);

      this.setFeedback('success', `${reel.successNote} (+${points} pts)`);
      this.nextBtn.textContent = this.reelIndex === REELS.length - 1 ? 'VIEW WRAP-UP ▶' : 'NEXT REEL ▶';
      this.nextBtn.classList.remove('is-hidden');

      // Auto-advance cleanly after 2.4s so flow feels smooth, or click Next immediately
      this.autoAdvanceTimer = window.setTimeout(() => {
        this.advanceReel();
      }, 2400);
    } else {
      this.streak = 0;
      this.updateScoreHud();
      this.audio.playBuzz();
      this.canvas.triggerWrongPulse();
      navigator.vibrate?.([12, 35, 12]);

      btn.classList.add('is-wrong-picked');
      btn.disabled = true;

      this.dropSlotEl.classList.remove('is-wrong');
      void this.dropSlotEl.offsetWidth; // restart shake animation
      this.dropSlotEl.classList.add('is-wrong');

      this.setFeedback('hint', `Not quite ("${choice.label}" is ${choice.tenseTag}). ${reel.geometryHint}`);
    }
  }

  advanceReel(): void {
    this.clearAutoAdvance();
    if (this.screen !== 'playing') return;
    if (this.reelIndex + 1 < REELS.length) {
      this.audio.playSnap();
      this.loadReel(this.reelIndex + 1);
    } else {
      this.showSummary();
    }
  }

  private showSummary(): void {
    this.screen = 'gameover';
    this.persistProgress();
    this.audio.playComplete();

    this.hudRoot.classList.add('is-hidden');
    this.summaryOverlay.classList.remove('is-hidden');

    const firstTryCount = this.results.filter((r) => r.firstTry).length;
    const accuracy = REELS.length > 0 ? Math.round((firstTryCount / REELS.length) * 100) : 100;
    const progFirst = this.results.filter((r) => r.aspect === 'progressive' && r.firstTry).length;
    const progTotal = REELS.filter((r) => r.aspect === 'progressive').length;
    const perfFirst = this.results.filter((r) => r.aspect === 'perfect' && r.firstTry).length;
    const perfTotal = REELS.filter((r) => r.aspect === 'perfect').length;

    this.mustGet('sum-score').textContent = String(this.score);
    this.mustGet('sum-best').textContent = String(this.bestScore);
    this.mustGet('sum-accuracy').textContent = `${accuracy}%`;
    this.mustGet('sum-streak').textContent = String(this.bestStreak);
    this.mustGet('sum-prog').textContent = `${progFirst} / ${progTotal} first-try`;
    this.mustGet('sum-perf').textContent = `${perfFirst} / ${perfTotal} first-try`;
  }

  private setFeedback(kind: 'neutral' | 'hint' | 'success', text: string): void {
    this.feedbackBarEl.textContent = text;
    this.feedbackBarEl.classList.remove('is-neutral', 'is-hint', 'is-success');
    this.feedbackBarEl.classList.add(`is-${kind}`);
  }

  private updateScoreHud(): void {
    this.scoreEl.textContent = String(this.score);
    this.streakEl.textContent = `${this.streak}x`;
  }

  private clearAutoAdvance(): void {
    if (this.autoAdvanceTimer !== null) {
      clearTimeout(this.autoAdvanceTimer);
      this.autoAdvanceTimer = null;
    }
  }

  private loop = (now: number): void => {
    const dt = Math.min((now - this.lastFrameTime) / 1000, 0.05);
    this.lastFrameTime = now;

    if (!this.paused) {
      this.canvas.update(dt);
    }
    this.canvas.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      bestScore: this.bestScore,
      streak: this.streak,
      bestStreak: this.bestStreak,
      lives: 3,
      reelIndex: this.reelIndex,
      totalReels: REELS.length,
      locked: this.locked,
      attemptsOnReel: this.attemptsOnReel,
      muted: this.audio.isMuted(),
      player: {
        playhead: Number(this.canvas.getPlayhead().toFixed(3)),
        selectedChoice: this.selectedChoiceId,
      },
    };
  }

  private exposeWindowGame(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getStateSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.canvas.update(dt);
        }
        self.canvas.render();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startGame() {
        self.startGame();
      },
      selectChoice(index: number) {
        self.selectChoiceByIndex(index);
      },
      nextReel() {
        self.advanceReel();
      },
    };
  }
}

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed even if font readiness rejects
    }
  }
  new SyncCutGame();
}

void boot();
