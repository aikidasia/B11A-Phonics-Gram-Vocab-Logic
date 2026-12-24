import type { IdiomEntry, MirrorMode, MirrorRect, ScreenMode } from '../types';

export interface LabUICallbacks {
  onStart: () => void;
  onSelectDial: (index: number) => void;
  onStepDial: (delta: number) => void;
  onCalibrate: () => void;
  onNextIdiom: () => void;
  onRequestHint: () => void;
  onReplayMorph: () => void;
  onOpenMuseum: () => void;
  onCloseMuseum: () => void;
  onInspectIdiom: (index: number) => void;
  onToggleMute: () => void;
  onRestartRun: () => void;
}

const DIAL_ANGLES = [-60, -20, 20, 60];
const CHOICE_LETTERS = ['A', 'B', 'C', 'D'];

export class LabUI {
  private readonly cb: LabUICallbacks;

  private titleOverlay!: HTMLElement;
  private startBtn!: HTMLButtonElement;
  private hudBar!: HTMLElement;
  private splitStage!: HTMLElement;
  private mirrorOverlay!: HTMLElement;
  private mirrorBadge!: HTMLElement;
  private mirrorCaption!: HTMLElement;
  private replayBtn!: HTMLButtonElement;
  private owlScroll!: HTMLElement;
  private owlScrollText!: HTMLElement;
  private streakToast!: HTMLElement;

  private hudProgress!: HTMLElement;
  private hudStreakPips!: HTMLElement;
  private hudStamps!: HTMLElement;
  private hudGolden!: HTMLElement;
  private museumBtn!: HTMLButtonElement;
  private muteBtn!: HTMLButtonElement;

  private cardCategory!: HTMLElement;
  private cardPhrase!: HTMLElement;
  private cardLead!: HTMLElement;
  private cardDialogue!: HTMLElement;
  private dialNeedle!: SVGElement;
  private dialChoiceBtns: HTMLButtonElement[] = [];
  private dialPrevBtn!: HTMLButtonElement;
  private dialNextBtn!: HTMLButtonElement;
  private calibrateBtn!: HTMLButtonElement;
  private hintBtn!: HTMLButtonElement;
  private feedbackBanner!: HTMLElement;

  private museumModal!: HTMLElement;
  private museumGrid!: HTMLElement;
  private museumGoldenShelf!: HTMLElement;
  private museumCloseBtn!: HTMLButtonElement;

  private completeModal!: HTMLElement;
  private completeSummary!: HTMLElement;
  private completeMuseumBtn!: HTMLButtonElement;
  private completeReplayBtn!: HTMLButtonElement;

  private currentScreen: ScreenMode = 'title';
  private currentSolved = false;
  private toastTimeout: number | null = null;

  constructor(callbacks: LabUICallbacks) {
    this.cb = callbacks;
    this.bindElements();
    this.bindEvents();
  }

  private bindElements(): void {
    const q = <T extends HTMLElement>(id: string): T => {
      const el = document.getElementById(id);
      if (!el) throw new Error(`Missing UI element #${id}`);
      return el as T;
    };

    this.titleOverlay = q('title-overlay');
    this.startBtn = q('btn-start');
    this.hudBar = q('hud-bar');
    this.splitStage = q('split-stage');
    this.mirrorOverlay = q('mirror-overlay');
    this.mirrorBadge = q('mirror-mode-badge');
    this.mirrorCaption = q('mirror-caption');
    this.replayBtn = q('btn-replay-morph');
    this.owlScroll = q('owl-clue-scroll');
    this.owlScrollText = q('owl-clue-text');
    this.streakToast = q('streak-toast');

    this.hudProgress = q('hud-progress');
    this.hudStreakPips = q('hud-streak-pips');
    this.hudStamps = q('hud-stamps');
    this.hudGolden = q('hud-golden');
    this.museumBtn = q('btn-museum');
    this.muteBtn = q('btn-mute');

    this.cardCategory = q('card-category');
    this.cardPhrase = q('card-phrase');
    this.cardLead = q('card-lead');
    this.cardDialogue = q('card-dialogue');
    this.dialNeedle = document.getElementById('dial-needle-group') as unknown as SVGElement;
    this.dialPrevBtn = q('btn-dial-prev');
    this.dialNextBtn = q('btn-dial-next');
    this.calibrateBtn = q('btn-calibrate');
    this.hintBtn = q('btn-hint');
    this.feedbackBanner = q('feedback-banner');

    this.dialChoiceBtns = [0, 1, 2, 3].map((i) => q<HTMLButtonElement>(`dial-choice-${i}`));

    this.museumModal = q('museum-modal');
    this.museumGrid = q('museum-grid');
    this.museumGoldenShelf = q('museum-golden-shelf');
    this.museumCloseBtn = q('btn-museum-close');

    this.completeModal = q('complete-modal');
    this.completeSummary = q('complete-summary');
    this.completeMuseumBtn = q('btn-complete-museum');
    this.completeReplayBtn = q('btn-complete-replay');
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.cb.onStart();
    });

    // Also allow tapping anywhere on the title overlay once ready
    this.titleOverlay.addEventListener('click', () => {
      if (!this.startBtn.disabled && this.currentScreen === 'title') {
        this.cb.onStart();
      }
    });

    this.dialChoiceBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => this.cb.onSelectDial(idx));
    });

    this.dialPrevBtn.addEventListener('click', () => this.cb.onStepDial(-1));
    this.dialNextBtn.addEventListener('click', () => this.cb.onStepDial(1));

    this.calibrateBtn.addEventListener('click', () => {
      if (this.currentSolved) {
        this.cb.onNextIdiom();
      } else {
        this.cb.onCalibrate();
      }
    });

    this.hintBtn.addEventListener('click', () => this.cb.onRequestHint());
    this.replayBtn.addEventListener('click', () => this.cb.onReplayMorph());
    this.museumBtn.addEventListener('click', () => this.cb.onOpenMuseum());
    this.museumCloseBtn.addEventListener('click', () => this.cb.onCloseMuseum());
    this.muteBtn.addEventListener('click', () => this.cb.onToggleMute());

    this.completeMuseumBtn.addEventListener('click', () => this.cb.onOpenMuseum());
    this.completeReplayBtn.addEventListener('click', () => this.cb.onRestartRun());

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.currentScreen === 'title') {
        if ((e.key === 'Enter' || e.key === ' ') && !this.startBtn.disabled) {
          e.preventDefault();
          this.cb.onStart();
        }
        return;
      }
      if (this.currentScreen === 'museum') {
        if (e.key === 'Escape') {
          e.preventDefault();
          this.cb.onCloseMuseum();
        }
        return;
      }
      if (this.currentScreen !== 'playing') return;

      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        this.cb.onStepDial(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        this.cb.onStepDial(1);
      } else if (e.key >= '1' && e.key <= '4') {
        e.preventDefault();
        this.cb.onSelectDial(Number(e.key) - 1);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (this.currentSolved) this.cb.onNextIdiom();
        else this.cb.onCalibrate();
      } else if (e.key.toLowerCase() === 'h') {
        e.preventDefault();
        this.cb.onRequestHint();
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        this.cb.onOpenMuseum();
      }
    });
  }

  public setSceneReady(): void {
    this.startBtn.disabled = false;
    this.startBtn.textContent = 'Enter the Lab';
  }

  public syncMirrorOverlayLayout(rect: MirrorRect): void {
    this.mirrorOverlay.style.left = `${rect.x}px`;
    this.mirrorOverlay.style.top = `${rect.y}px`;
    this.mirrorOverlay.style.width = `${rect.width}px`;
    this.mirrorOverlay.style.height = `${rect.height}px`;
  }

  public setScreen(screen: ScreenMode): void {
    this.currentScreen = screen;
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.hudBar.classList.toggle('hidden', screen === 'title');
    this.splitStage.classList.toggle('hidden', screen === 'title');
    this.museumModal.classList.toggle('hidden', screen !== 'museum');
    this.completeModal.classList.toggle('hidden', screen !== 'gameover');
  }

  public setMuteState(muted: boolean): void {
    this.muteBtn.textContent = muted ? '🔇 Muted' : '🔊 Sound';
    this.muteBtn.setAttribute('aria-pressed', String(muted));
  }

  public updateHud(
    currentIndex: number,
    total: number,
    streak: number,
    solvedCount: number,
    goldenStamps: number,
  ): void {
    this.hudProgress.textContent = `Idiom ${currentIndex + 1} / ${total}`;
    this.hudStamps.textContent = `${solvedCount}/${total}`;
    this.hudGolden.textContent = `${goldenStamps}`;

    const streakProgress = streak % 3 === 0 && streak > 0 ? 3 : streak % 3;
    const pips = [0, 1, 2]
      .map((i) => `<span class="streak-pip ${i < streakProgress ? 'filled' : ''}">★</span>`)
      .join('');
    this.hudStreakPips.innerHTML = `<span class="hud-label">Streak ${streak}</span>${pips}`;
  }

  public renderIdiom(
    entry: IdiomEntry,
    dialIndex: number,
    mirrorMode: MirrorMode,
    solved: boolean,
    owlVisible: boolean,
    isLastIdiom: boolean,
  ): void {
    this.currentSolved = solved;
    this.cardCategory.textContent = entry.category.toUpperCase();
    this.cardCategory.dataset.category = entry.category.toLowerCase();
    this.cardPhrase.textContent = `“${entry.phrase}”`;
    this.cardLead.textContent = entry.storyLead;

    this.cardDialogue.innerHTML = `${entry.dialogueBefore}<span class="idiom-highlight">${entry.dialogueHighlight}</span>${entry.dialogueAfter}`;

    this.dialChoiceBtns.forEach((btn, i) => {
      const labelSpan = btn.querySelector('.choice-text');
      const letterSpan = btn.querySelector('.choice-letter');
      if (letterSpan) letterSpan.textContent = CHOICE_LETTERS[i];
      if (labelSpan) labelSpan.textContent = entry.choices[i];

      btn.classList.toggle('selected', i === dialIndex);
      btn.classList.toggle('correct', solved && i === entry.correctIndex);
      btn.disabled = solved;
    });

    this.dialPrevBtn.disabled = solved;
    this.dialNextBtn.disabled = solved;

    const angle = DIAL_ANGLES[dialIndex] ?? 0;
    if (this.dialNeedle) {
      this.dialNeedle.setAttribute('transform', `rotate(${angle} 60 60)`);
    }

    // Mirror nameplate + caption
    const isFig = mirrorMode === 'figurative' || mirrorMode === 'morphing';
    this.mirrorBadge.textContent = isFig ? 'FIGURATIVE REALITY' : 'LITERAL CARTOON';
    this.mirrorBadge.classList.toggle('figurative', isFig);
    this.mirrorCaption.textContent = isFig ? entry.figurativeCaption : entry.literalCaption;
    this.replayBtn.classList.toggle('hidden', !solved);

    // Owl rhyming clue scroll
    this.owlScroll.classList.toggle('hidden', !owlVisible);
    this.owlScrollText.textContent = entry.owlRhyme;

    // Action buttons
    if (solved) {
      this.calibrateBtn.textContent = isLastIdiom ? 'Finish & Celebrate ★' : 'Next Idiom →';
      this.calibrateBtn.classList.add('is-next');
      this.hintBtn.disabled = true;
    } else {
      this.calibrateBtn.textContent = 'Calibrate Mirror!';
      this.calibrateBtn.classList.remove('is-next');
      this.hintBtn.disabled = false;
    }
  }

  public setFeedback(message: string, kind: 'neutral' | 'success' | 'tryagain'): void {
    this.feedbackBanner.textContent = message;
    this.feedbackBanner.className = `feedback-banner ${kind}`;
    this.feedbackBanner.classList.toggle('hidden', !message);
  }

  public showStreakToast(text: string): void {
    this.streakToast.textContent = text;
    this.streakToast.classList.remove('hidden');
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.streakToast.classList.add('hidden');
    }, 2800);
  }

  public renderMuseum(idioms: IdiomEntry[], solvedIds: Set<string>, goldenStamps: number): void {
    // Golden Streak Medals shelf
    if (goldenStamps > 0) {
      const medals = Array.from({ length: goldenStamps }, (_, idx) => {
        return `<div class="golden-medal-chip"><img src="assets/sprites/golden_stamp.png" alt="Golden Streak Stamp" /><span>3-Streak Bonus #${idx + 1}</span></div>`;
      }).join('');
      this.museumGoldenShelf.innerHTML = `<div class="shelf-title">Golden Streak Medals (${goldenStamps})</div><div class="golden-medal-row">${medals}</div>`;
    } else {
      this.museumGoldenShelf.innerHTML = `<div class="shelf-title">Golden Streak Medals</div><div class="shelf-empty">Match 3 idioms in a row without using Owl Clues to earn a Golden Streak Medal!</div>`;
    }

    // All 10 Collector Stamp plaques
    this.museumGrid.innerHTML = idioms
      .map((item, idx) => {
        const unlocked = solvedIds.has(item.id);
        if (!unlocked) {
          return `
            <div class="museum-card locked">
              <div class="museum-stamp-slot locked-slot">?</div>
              <div class="museum-card-body">
                <div class="museum-cat">${item.category} #${idx + 1}</div>
                <div class="museum-phrase">Uncharted Expression</div>
                <div class="museum-desc">Calibrate this idiom in the Mirror Lab to unlock its collector stamp.</div>
              </div>
            </div>
          `;
        }
        return `
          <div class="museum-card unlocked">
            <div class="museum-stamp-slot">
              <img src="assets/sprites/stamp_badge.png" alt="${item.stampTitle}" />
            </div>
            <div class="museum-card-body">
              <div class="museum-cat">${item.category} · ${item.stampTitle}</div>
              <div class="museum-phrase">“${item.phrase}”</div>
              <div class="museum-desc"><strong>Meaning:</strong> ${item.choices[item.correctIndex]}</div>
              <button class="btn-inspect-mini" data-inspect-index="${idx}">Inspect in Mirror</button>
            </div>
          </div>
        `;
      })
      .join('');

    this.museumGrid.querySelectorAll<HTMLButtonElement>('[data-inspect-index]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.inspectIndex);
        this.cb.onInspectIdiom(idx);
      });
    });
  }

  public renderComplete(score: number, solvedCount: number, total: number, goldenStamps: number): void {
    this.completeSummary.innerHTML = `
      You calibrated <strong>${solvedCount} / ${total}</strong> expressions, earned
      <strong>${goldenStamps}</strong> Golden Streak Medal${goldenStamps === 1 ? '' : 's'},
      and scored <strong>${score}</strong> Translator Points!
    `;
  }
}
