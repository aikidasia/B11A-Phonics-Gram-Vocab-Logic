import { LANDMARK_LABELS, PREP_LABELS, PROP_LABELS } from './levels';
import type { LandmarkId, LevelConfig, PrepositionId, PropId } from './types';

export interface UICallbacks {
  onStart: () => void;
  onSelectProp: (propId: PropId) => void;
  onSelectPrep: (prep: PrepositionId) => void;
  onSelectLandmark: (landmark: LandmarkId) => void;
  onComfortTest: () => void;
  onToggleTime: () => void;
  onResetCamera: () => void;
  onToggleMute: () => void;
  onModalNext: () => void;
}

export class DioramaUI {
  private titleOverlay = document.getElementById('title-overlay') as HTMLDivElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private titleHint = document.getElementById('title-controls-hint') as HTMLDivElement;

  private hudTop = document.getElementById('hud-top') as HTMLDivElement;
  private hudBottom = document.getElementById('hud-bottom') as HTMLDivElement;
  private levelPill = document.getElementById('hud-level-pill') as HTMLSpanElement;
  private levelTitle = document.getElementById('hud-level-title') as HTMLSpanElement;
  private scorePill = document.getElementById('hud-score-pill') as HTMLSpanElement;
  private goalPrompt = document.getElementById('hud-goal-prompt') as HTMLParagraphElement;

  private btnTime = document.getElementById('btn-time') as HTMLButtonElement;
  private btnResetCam = document.getElementById('btn-reset-cam') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnTest = document.getElementById('btn-test') as HTMLButtonElement;
  private cameraTip = document.getElementById('camera-tip') as HTMLDivElement;

  private sentencePreview = document.getElementById('sentence-preview') as HTMLDivElement;
  private propChips = document.getElementById('prop-chips') as HTMLDivElement;
  private propDivider = document.getElementById('prop-divider') as HTMLDivElement;
  private prepChips = document.getElementById('prep-chips') as HTMLDivElement;
  private landChips = document.getElementById('land-chips') as HTMLDivElement;

  private toast = document.getElementById('feedback-toast') as HTMLDivElement;
  private toastTimer: number | null = null;

  private modalOverlay = document.getElementById('modal-overlay') as HTMLDivElement;
  private modalTitle = document.getElementById('modal-title') as HTMLHeadingElement;
  private modalText = document.getElementById('modal-text') as HTMLParagraphElement;
  private btnModalNext = document.getElementById('btn-modal-next') as HTMLButtonElement;

  private callbacks: UICallbacks;

  constructor(callbacks: UICallbacks) {
    this.callbacks = callbacks;

    // Device-aware control copy for touch vs desktop
    if (window.matchMedia('(pointer: coarse)').matches) {
      this.titleHint.textContent = 'Drag to rotate the room • Pinch to zoom • Tap phrases to place';
      this.cameraTip.textContent = 'Drag room to rotate • Pinch to zoom • Tap chips to snap props';
    }

    this.btnStart.addEventListener('click', () => {
      if (this.btnStart.dataset.gate === 'loading') return;
      this.callbacks.onStart();
    });
    this.btnTest.addEventListener('click', () => this.callbacks.onComfortTest());
    this.btnTime.addEventListener('click', () => this.callbacks.onToggleTime());
    this.btnResetCam.addEventListener('click', () => this.callbacks.onResetCamera());
    this.btnMute.addEventListener('click', () => this.callbacks.onToggleMute());
    this.btnModalNext.addEventListener('click', () => this.callbacks.onModalNext());
  }

  setReady(): void {
    this.btnStart.dataset.gate = 'ready';
    this.btnStart.textContent = 'Start Arranging';
  }

  showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudTop.classList.add('hidden');
    this.hudBottom.classList.add('hidden');
    this.modalOverlay.classList.add('hidden');
  }

  showGameplay(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.hudBottom.classList.remove('hidden');
    this.modalOverlay.classList.add('hidden');
  }

  renderLevel(
    level: LevelConfig,
    levelIndex: number,
    totalLevels: number,
    score: number,
    selectedProp: PropId,
    selectedPrep: PrepositionId | null,
    selectedLandmark: LandmarkId | null
  ): void {
    this.levelPill.textContent = `Room ${levelIndex + 1} / ${totalLevels}`;
    this.levelTitle.textContent = level.title;
    this.scorePill.textContent = `★ ${score}`;
    this.goalPrompt.innerHTML = level.promptHtml;

    // Prop chips
    this.propChips.innerHTML = '';
    if (level.props.length > 1) {
      this.propChips.style.display = 'flex';
      this.propDivider.style.display = '';
      const lbl = document.createElement('span');
      lbl.className = 'chip-label';
      lbl.textContent = 'Prop:';
      this.propChips.appendChild(lbl);

      for (const p of level.props) {
        const btn = document.createElement('button');
        btn.className = `chip-btn prop-chip${p === selectedProp ? ' active' : ''}`;
        btn.textContent = PROP_LABELS[p];
        btn.addEventListener('click', () => this.callbacks.onSelectProp(p));
        this.propChips.appendChild(btn);
      }
    } else {
      this.propChips.style.display = 'none';
      this.propDivider.style.display = 'none';
    }

    // Preposition chips
    this.prepChips.innerHTML = '';
    const prepLbl = document.createElement('span');
    prepLbl.className = 'chip-label';
    prepLbl.textContent = 'Where:';
    this.prepChips.appendChild(prepLbl);
    for (const prep of level.prepositions) {
      const btn = document.createElement('button');
      btn.className = `chip-btn prep-chip${prep === selectedPrep ? ' active' : ''}`;
      btn.textContent = PREP_LABELS[prep];
      btn.addEventListener('click', () => this.callbacks.onSelectPrep(prep));
      this.prepChips.appendChild(btn);
    }

    // Landmark chips
    this.landChips.innerHTML = '';
    const landLbl = document.createElement('span');
    landLbl.className = 'chip-label';
    landLbl.textContent = 'Landmark:';
    this.landChips.appendChild(landLbl);
    for (const lm of level.landmarks) {
      const btn = document.createElement('button');
      btn.className = `chip-btn land-chip${lm.id === selectedLandmark ? ' active' : ''}`;
      btn.textContent = LANDMARK_LABELS[lm.id].replace(/^the /, '');
      btn.addEventListener('click', () => this.callbacks.onSelectLandmark(lm.id));
      this.landChips.appendChild(btn);
    }

    this.updateSentencePreview(selectedProp, selectedPrep, selectedLandmark);
  }

  updateSentencePreview(
    prop: PropId,
    prep: PrepositionId | null,
    landmark: LandmarkId | null
  ): void {
    const prepText = prep ? PREP_LABELS[prep] : '…';
    const landText = landmark ? LANDMARK_LABELS[landmark] : '…';
    this.sentencePreview.innerHTML =
      `Place <span class="slot-badge prop">${PROP_LABELS[prop]}</span> ` +
      `<span class="slot-badge prep">${prepText}</span> ` +
      `<span class="slot-badge land">${landText}</span>`;
  }

  updateTimeButton(timeOfDay: number): void {
    if (timeOfDay >= 0.6) {
      this.btnTime.textContent = '🌙 Night';
      this.btnTime.classList.add('night-active');
    } else if (timeOfDay >= 0.35) {
      this.btnTime.textContent = '🌅 Dusk';
      this.btnTime.classList.remove('night-active');
    } else {
      this.btnTime.textContent = '☀ Day';
      this.btnTime.classList.remove('night-active');
    }
  }

  updateMuteButton(muted: boolean): void {
    this.btnMute.textContent = muted ? '🔇' : '🔊';
  }

  showToast(message: string, kind: 'hint' | 'success', durationMs = 3400): void {
    this.toast.textContent = message;
    this.toast.className = `${kind} show`;
    if (this.toastTimer !== null) window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toast.classList.remove('show');
    }, durationMs);
  }

  hideToast(): void {
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
      this.toastTimer = null;
    }
    this.toast.classList.remove('show');
  }

  showModal(title: string, body: string, buttonLabel: string): void {
    this.modalTitle.textContent = title;
    this.modalText.textContent = body;
    this.btnModalNext.textContent = buttonLabel;
    this.modalOverlay.classList.remove('hidden');
  }

  hideModal(): void {
    this.modalOverlay.classList.add('hidden');
  }
}
