import type { StageConfig } from './types';

export interface UiCallbacks {
  onStart: () => void;
  onNextStage: () => void;
  onClue: () => void;
  onToggleMute: () => boolean;
}

export class WorkshopUI {
  private readonly hudTop: HTMLElement;
  private readonly hudBottom: HTMLElement;
  private readonly stageTitleEl: HTMLElement;
  private readonly progressPillEl: HTMLElement;
  private readonly goalTextEl: HTMLElement;
  private readonly clueTextEl: HTMLElement;
  private readonly controlsHintEl: HTMLElement;
  private readonly muteLabelEl: HTMLElement;
  private readonly titleOverlay: HTMLElement;
  private readonly titleControlsNote: HTMLElement;
  private readonly startBtn: HTMLButtonElement;
  private readonly stageOverlay: HTMLElement;
  private readonly stageEyebrow: HTMLElement;
  private readonly stageHeading: HTMLElement;
  private readonly stageSummary: HTMLElement;
  private readonly nextStageBtn: HTMLButtonElement;

  private ready = false;

  constructor(callbacks: UiCallbacks) {
    this.hudTop = document.getElementById('hud-top')!;
    this.hudBottom = document.getElementById('hud-bottom')!;
    this.stageTitleEl = document.getElementById('hud-stage-title')!;
    this.progressPillEl = document.getElementById('hud-progress-pill')!;
    this.goalTextEl = document.getElementById('hud-goal-text')!;
    this.clueTextEl = document.getElementById('bird-clue-text')!;
    this.controlsHintEl = document.getElementById('controls-hint')!;
    this.muteLabelEl = document.getElementById('mute-label')!;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.titleControlsNote = document.getElementById('title-controls-note')!;
    this.startBtn = document.getElementById('btn-start') as HTMLButtonElement;
    this.stageOverlay = document.getElementById('stage-overlay')!;
    this.stageEyebrow = document.getElementById('stage-eyebrow')!;
    this.stageHeading = document.getElementById('stage-heading')!;
    this.stageSummary = document.getElementById('stage-summary')!;
    this.nextStageBtn = document.getElementById('btn-next-stage') as HTMLButtonElement;

    this.startBtn.disabled = true;
    this.startBtn.textContent = 'Lighting Lanterns...';

    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    if (isTouch) {
      this.controlsHintEl.textContent =
        'Tap a Word Rail to slide "e" • Drag crystal in/out • Tap Rune Slab for clues';
      this.titleControlsNote.textContent = 'Tap rails or drag the glowing "e" crystal directly!';
    }

    const triggerStart = () => {
      if (!this.ready) return;
      callbacks.onStart();
    };

    this.startBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerStart();
    });

    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        triggerStart();
      }
    });

    this.nextStageBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onNextStage();
    });

    const clueBtn = document.getElementById('btn-clue')!;
    clueBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onClue();
    });

    const clueBanner = document.getElementById('bird-clue-banner')!;
    clueBanner.addEventListener('click', (e) => {
      e.stopPropagation();
      callbacks.onClue();
    });

    const muteBtn = document.getElementById('btn-mute')!;
    muteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const muted = callbacks.onToggleMute();
      this.setMuted(muted);
    });
  }

  setReady(): void {
    this.ready = true;
    this.startBtn.disabled = false;
    this.startBtn.textContent = 'Enter Workshop';
  }

  setMuted(muted: boolean): void {
    this.muteLabelEl.textContent = muted ? 'Sound: Off' : 'Sound: On';
  }

  showTitle(): void {
    this.titleOverlay.classList.add('visible');
    this.stageOverlay.classList.remove('visible');
    this.hudTop.classList.remove('visible');
    this.hudBottom.classList.remove('visible');
  }

  showPlaying(): void {
    this.titleOverlay.classList.remove('visible');
    this.stageOverlay.classList.remove('visible');
    this.hudTop.classList.add('visible');
    this.hudBottom.classList.add('visible');
  }

  updateStageHud(
    stage: StageConfig,
    solvedCount: number,
    activeCrystals: number
  ): void {
    this.stageTitleEl.textContent = stage.title;
    const total = stage.rails.length;
    const crystalNote =
      stage.maxActiveCrystals < total
        ? ` • Crystals: ${activeCrystals}/${stage.maxActiveCrystals}`
        : '';
    this.progressPillEl.textContent = `${solvedCount} / ${total} Solved${crystalNote}`;
    this.goalTextEl.textContent = stage.goalText;
  }

  setClue(text: string): void {
    this.clueTextEl.textContent = text;
  }

  showStageClear(stage: StageConfig, isFinalStage: boolean, score: number): void {
    this.stageOverlay.classList.add('visible');
    if (isFinalStage) {
      this.stageEyebrow.textContent = 'All Workshops Illuminated!';
      this.stageHeading.textContent = 'Master Lantern-Maker!';
      this.stageSummary.textContent = `${stage.clearMessage} Final Score: ${score} pts.`;
      this.nextStageBtn.textContent = 'Play Again';
    } else {
      this.stageEyebrow.textContent = 'Workshop Lanterns Lit!';
      this.stageHeading.textContent = `${stage.title} Cleared!`;
      this.stageSummary.textContent = stage.clearMessage;
      this.nextStageBtn.textContent = 'Next Workshop';
    }
  }
}
