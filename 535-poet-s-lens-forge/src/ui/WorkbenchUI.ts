import {
  DEVICE_META,
  MIXER_COMPARISONS,
  MIXER_SUBJECTS,
  formatPoeticLine,
} from '../data/poetryData';
import {
  ForgedPoem,
  ForgeQuest,
  GameStateSnapshot,
  LiteraryDevice,
  SparkQuestion,
} from '../types';

export interface WorkbenchCallbacks {
  onStartForge: () => void;
  onStartSandbox: () => void;
  onReturnTitle: () => void;
  onToggleMode: () => void;
  onToggleMute: () => void;
  onClassify: (device: LiteraryDevice) => void;
  onStepSubject: (delta: number) => void;
  onStepDevice: (delta: number) => void;
  onStepComparison: (delta: number) => void;
  onForgeLens: () => void;
  onRandomizeMixer: () => void;
  onClearSandbox: () => void;
}

export class WorkbenchUI {
  private root: HTMLElement;
  private cb: WorkbenchCallbacks;

  private titleOverlay!: HTMLElement;
  private titleBestEl!: HTMLElement;
  private modalOverlay!: HTMLElement;
  private modalScoreEl!: HTMLElement;
  private modalStreakEl!: HTMLElement;
  private modalForgedEl!: HTMLElement;

  private hudBar!: HTMLElement;
  private modePillEl!: HTMLElement;
  private scoreValEl!: HTMLElement;
  private streakPillEl!: HTMLElement;
  private streakValEl!: HTMLElement;
  private heartsPillEl!: HTMLElement;
  private heartsWrapEl!: HTMLElement;
  private modeSwitchBtn!: HTMLButtonElement;
  private muteBtn!: HTMLButtonElement;

  private poemToastEl!: HTMLElement;
  private toastTimeout: number | null = null;

  private dockEl!: HTMLElement;

  // Phase 1 elements
  private classifySection!: HTMLElement;
  private chargePipsEl!: HTMLElement;
  private inkFillEl!: HTMLElement;
  private scrollLineEl!: HTMLElement;
  private feedbackEl!: HTMLElement;
  private deviceBtns: Record<LiteraryDevice, HTMLButtonElement> = {} as Record<
    LiteraryDevice,
    HTMLButtonElement
  >;

  // Phase 2 / Sandbox elements
  private mixerSection!: HTMLElement;
  private mixerPhaseTagEl!: HTMLElement;
  private questPillEl!: HTMLElement;
  private subjectValEl!: HTMLElement;
  private deviceValEl!: HTMLElement;
  private comparisonValEl!: HTMLElement;
  private previewLineEl!: HTMLElement;
  private sandboxControlsEl!: HTMLElement;
  private journalEl!: HTMLElement;

  constructor(root: HTMLElement, callbacks: WorkbenchCallbacks) {
    this.root = root;
    this.cb = callbacks;
    this.buildDOM();
  }

  private buildDOM(): void {
    this.root.innerHTML = `
      <header class="hud-bar hidden" id="hud-bar">
        <div class="hud-group">
          <div class="hud-pill"><span id="hud-mode-label">Lens Forge</span></div>
          <div class="hud-pill" id="hud-score-pill">Score <strong id="hud-score-val">0</strong></div>
          <div class="hud-pill hidden" id="hud-streak-pill">Streak <strong id="hud-streak-val">0</strong></div>
          <div class="hud-pill" id="hud-hearts-pill">
            <span>Ink</span>
            <span class="ink-hearts" id="hud-hearts-wrap"></span>
          </div>
        </div>
        <div class="hud-group">
          <button type="button" class="hud-btn" id="btn-mode-switch">Sandbox</button>
          <button type="button" class="hud-btn" id="btn-mute" aria-label="Toggle Audio">Sound On</button>
          <button type="button" class="hud-btn" id="btn-home">Title</button>
        </div>
      </header>

      <div class="poem-toast" id="poem-toast" aria-live="polite"></div>

      <section class="workbench-dock hidden" id="workbench-dock">
        <!-- Phase 1: Classify the Spark -->
        <div id="classify-section">
          <div class="spark-header">
            <span class="phase-tag">Phase 1 · Classify the Spark</span>
            <div class="charge-track">
              <span>Forge Charge</span>
              <span id="charge-pips"></span>
            </div>
          </div>
          <div class="ink-timer-wrap" aria-label="Ink fade timer">
            <div class="ink-timer-fill" id="ink-timer-fill"></div>
          </div>
          <div class="parchment-scroll">
            <p class="scroll-line" id="scroll-line">...</p>
          </div>
          <div class="feedback-banner neutral" id="feedback-banner">
            Choose the literary device before the ink fades!
          </div>
          <div class="device-btn-row">
            <button type="button" class="device-btn simile" data-device="simile">
              <span class="dev-title">Simile</span>
              <span class="dev-sub">like / as</span>
            </button>
            <button type="button" class="device-btn metaphor" data-device="metaphor">
              <span class="dev-title">Metaphor</span>
              <span class="dev-sub">is / are</span>
            </button>
            <button type="button" class="device-btn personification" data-device="personification">
              <span class="dev-title">Personification</span>
              <span class="dev-sub">human action</span>
            </button>
          </div>
        </div>

        <!-- Phase 2 / Sandbox: Lab Mixer Lens Forge -->
        <div id="mixer-section" class="hidden">
          <div class="mixer-top-row">
            <span class="phase-tag" id="mixer-phase-tag">Phase 2 · Forge the Lens</span>
            <span class="quest-pill" id="quest-pill">Mix a subject, device &amp; image!</span>
            <div class="mixer-actions hidden" id="sandbox-controls">
              <button type="button" class="btn-mini" id="btn-muse">Muse Spark</button>
              <button type="button" class="btn-mini" id="btn-clear-sky">Clear Sky</button>
            </div>
          </div>
          <div class="mixer-slots">
            <div class="mixer-slot">
              <span class="slot-label">Subject</span>
              <div class="slot-stepper">
                <button type="button" class="step-btn" id="subj-prev" aria-label="Previous subject">&#8249;</button>
                <span class="slot-value" id="subj-val">The Moon</span>
                <button type="button" class="step-btn" id="subj-next" aria-label="Next subject">&#8250;</button>
              </div>
            </div>
            <div class="mixer-slot">
              <span class="slot-label">Device Lens</span>
              <div class="slot-stepper">
                <button type="button" class="step-btn" id="dev-prev" aria-label="Previous device">&#8249;</button>
                <span class="slot-value" id="dev-val">Simile</span>
                <button type="button" class="step-btn" id="dev-next" aria-label="Next device">&#8250;</button>
              </div>
            </div>
            <div class="mixer-slot">
              <span class="slot-label">Evocative Image</span>
              <div class="slot-stepper">
                <button type="button" class="step-btn" id="cmp-prev" aria-label="Previous comparison">&#8249;</button>
                <span class="slot-value" id="cmp-val">glows like a silver coin</span>
                <button type="button" class="step-btn" id="cmp-next" aria-label="Next comparison">&#8250;</button>
              </div>
            </div>
          </div>
          <div class="mixer-preview-row">
            <div class="mixer-preview-text" id="preview-line">The Moon glows like a silver coin.</div>
            <button type="button" class="btn-forge" id="btn-forge-lens">Forge Lens</button>
          </div>
          <div class="sandbox-journal hidden" id="sandbox-journal"></div>
        </div>
      </section>

      <!-- Title Overlay -->
      <div class="title-overlay" id="title-overlay">
        <div class="title-card">
          <span class="title-eyebrow">Enchanted Poetry Workshop</span>
          <h1 class="title-heading">Poet's Lens Forge</h1>
          <p class="title-subtitle">
            Classify figurative sparks before the ink fades, then blend vivid subjects and comparisons to paint the twilight sky alive.
          </p>
          <div class="device-legend">
            <div class="legend-chip simile">
              <span class="chip-name">Simile</span>
              <span class="chip-hint">Compares with "like" or "as"</span>
            </div>
            <div class="legend-chip metaphor">
              <span class="chip-name">Metaphor</span>
              <span class="chip-hint">Says it IS another thing</span>
            </div>
            <div class="legend-chip personification">
              <span class="chip-name">Personification</span>
              <span class="chip-hint">Gives human actions</span>
            </div>
          </div>
          <div class="title-actions">
            <button type="button" class="btn-primary" id="btn-play-forge">Play Forge</button>
            <button type="button" class="btn-secondary" id="btn-play-sandbox">Sandbox Studio</button>
          </div>
          <div class="title-best hidden" id="title-best">Best Forge Score: 0</div>
        </div>
      </div>

      <!-- Game Over Modal -->
      <div class="modal-overlay hidden" id="gameover-modal">
        <div class="title-card">
          <span class="title-eyebrow">Inkwell Restored</span>
          <h2 class="title-heading" style="font-size: clamp(28px, 4.4vw, 40px);">Evening Anthology Complete</h2>
          <p class="title-subtitle">
            Your figurative lenses illuminated the storybook sky! Ready to forge more verses?
          </p>
          <div class="summary-stats">
            <div class="stat-box">
              <span class="stat-num" id="modal-score">0</span>
              <span class="stat-lbl">Score</span>
            </div>
            <div class="stat-box">
              <span class="stat-num" id="modal-streak">0</span>
              <span class="stat-lbl">Best Streak</span>
            </div>
            <div class="stat-box">
              <span class="stat-num" id="modal-forged">0</span>
              <span class="stat-lbl">Lenses Forged</span>
            </div>
          </div>
          <div class="title-actions">
            <button type="button" class="btn-primary" id="btn-retry-forge">Forge Again</button>
            <button type="button" class="btn-secondary" id="btn-modal-sandbox">Sandbox Studio</button>
          </div>
        </div>
      </div>
    `;

    this.titleOverlay = this.q('#title-overlay');
    this.titleBestEl = this.q('#title-best');
    this.modalOverlay = this.q('#gameover-modal');
    this.modalScoreEl = this.q('#modal-score');
    this.modalStreakEl = this.q('#modal-streak');
    this.modalForgedEl = this.q('#modal-forged');

    this.hudBar = this.q('#hud-bar');
    this.modePillEl = this.q('#hud-mode-label');
    this.scoreValEl = this.q('#hud-score-val');
    this.streakPillEl = this.q('#hud-streak-pill');
    this.streakValEl = this.q('#hud-streak-val');
    this.heartsPillEl = this.q('#hud-hearts-pill');
    this.heartsWrapEl = this.q('#hud-hearts-wrap');
    this.modeSwitchBtn = this.q('#btn-mode-switch') as HTMLButtonElement;
    this.muteBtn = this.q('#btn-mute') as HTMLButtonElement;

    this.poemToastEl = this.q('#poem-toast');
    this.dockEl = this.q('#workbench-dock');

    this.classifySection = this.q('#classify-section');
    this.chargePipsEl = this.q('#charge-pips');
    this.inkFillEl = this.q('#ink-timer-fill');
    this.scrollLineEl = this.q('#scroll-line');
    this.feedbackEl = this.q('#feedback-banner');

    (['simile', 'metaphor', 'personification'] as LiteraryDevice[]).forEach((dev) => {
      const btn = this.root.querySelector(`button[data-device="${dev}"]`) as HTMLButtonElement;
      this.deviceBtns[dev] = btn;
      btn.addEventListener('click', () => this.cb.onClassify(dev));
    });

    this.mixerSection = this.q('#mixer-section');
    this.mixerPhaseTagEl = this.q('#mixer-phase-tag');
    this.questPillEl = this.q('#quest-pill');
    this.subjectValEl = this.q('#subj-val');
    this.deviceValEl = this.q('#dev-val');
    this.comparisonValEl = this.q('#cmp-val');
    this.previewLineEl = this.q('#preview-line');
    this.sandboxControlsEl = this.q('#sandbox-controls');
    this.journalEl = this.q('#sandbox-journal');

    this.q('#btn-play-forge').addEventListener('click', () => this.cb.onStartForge());
    this.q('#btn-play-sandbox').addEventListener('click', () => this.cb.onStartSandbox());
    this.q('#btn-retry-forge').addEventListener('click', () => this.cb.onStartForge());
    this.q('#btn-modal-sandbox').addEventListener('click', () => this.cb.onStartSandbox());
    this.q('#btn-home').addEventListener('click', () => this.cb.onReturnTitle());
    this.modeSwitchBtn.addEventListener('click', () => this.cb.onToggleMode());
    this.muteBtn.addEventListener('click', () => this.cb.onToggleMute());

    this.q('#subj-prev').addEventListener('click', () => this.cb.onStepSubject(-1));
    this.q('#subj-next').addEventListener('click', () => this.cb.onStepSubject(1));
    this.q('#dev-prev').addEventListener('click', () => this.cb.onStepDevice(-1));
    this.q('#dev-next').addEventListener('click', () => this.cb.onStepDevice(1));
    this.q('#cmp-prev').addEventListener('click', () => this.cb.onStepComparison(-1));
    this.q('#cmp-next').addEventListener('click', () => this.cb.onStepComparison(1));
    this.q('#btn-forge-lens').addEventListener('click', () => this.cb.onForgeLens());
    this.q('#btn-muse').addEventListener('click', () => this.cb.onRandomizeMixer());
    this.q('#btn-clear-sky').addEventListener('click', () => this.cb.onClearSandbox());
  }

  private q(selector: string): HTMLElement {
    const el = this.root.querySelector(selector);
    if (!el) throw new Error(`Missing UI element: ${selector}`);
    return el as HTMLElement;
  }

  public syncState(
    state: GameStateSnapshot,
    currentSpark: SparkQuestion | null,
    feedback: { text: string; tone: 'neutral' | 'correct' | 'gentle'; revealClue: boolean },
    mixer: {
      subjectIndex: number;
      device: LiteraryDevice;
      comparisonIndex: number;
      quest: ForgeQuest | null;
      journal: ForgedPoem[];
    },
    buttonsLocked: boolean,
  ): void {
    // Screen visibility
    this.titleOverlay.classList.toggle('hidden', state.screen !== 'title');
    this.modalOverlay.classList.toggle('hidden', state.screen !== 'gameover');
    this.hudBar.classList.toggle('hidden', state.screen !== 'playing');
    this.dockEl.classList.toggle('hidden', state.screen !== 'playing');

    if (state.bestScore > 0) {
      this.titleBestEl.textContent = `Best Forge Score: ${state.bestScore}`;
      this.titleBestEl.classList.remove('hidden');
    }

    if (state.screen === 'gameover') {
      this.modalScoreEl.textContent = String(state.score);
      this.modalStreakEl.textContent = String(state.bestStreak);
      this.modalForgedEl.textContent = String(state.forgedCount);
    }

    // HUD
    const isSandbox = state.mode === 'sandbox';
    this.modePillEl.textContent = isSandbox ? 'Sandbox Studio' : 'Lens Forge';
    this.scoreValEl.textContent = String(state.score);
    this.q('#hud-score-pill').classList.toggle('hidden', isSandbox);
    this.heartsPillEl.classList.toggle('hidden', isSandbox);

    if (!isSandbox && state.streak >= 2) {
      this.streakValEl.textContent = `${state.streak}x`;
      this.streakPillEl.classList.remove('hidden');
    } else {
      this.streakPillEl.classList.add('hidden');
    }

    this.modeSwitchBtn.textContent = isSandbox ? 'Play Forge' : 'Sandbox';
    this.muteBtn.textContent = state.muted ? 'Muted' : 'Sound On';

    // Inkwell hearts
    let heartsHtml = '';
    for (let i = 0; i < state.maxLives; i++) {
      heartsHtml += `<span class="ink-drop${i >= state.lives ? ' spent' : ''}"></span>`;
    }
    this.heartsWrapEl.innerHTML = heartsHtml;

    if (state.screen !== 'playing') return;

    const showMixer = isSandbox || state.phase === 'mixer';
    this.classifySection.classList.toggle('hidden', showMixer);
    this.mixerSection.classList.toggle('hidden', !showMixer);

    if (!showMixer && currentSpark) {
      // Charge pips
      let pipsHtml = '';
      for (let i = 0; i < state.chargeNeeded; i++) {
        pipsHtml += `<span class="charge-pip${i < state.charge ? ' filled' : ''}"></span>`;
      }
      this.chargePipsEl.innerHTML = pipsHtml;

      // Ink timer fill
      const pct = Math.max(0, Math.min(100, (state.inkTimer / state.inkDuration) * 100));
      this.inkFillEl.style.width = `${pct.toFixed(1)}%`;

      // Highlight clue if revealed
      if (feedback.revealClue && currentSpark.cluePhrase) {
        const idx = currentSpark.text
          .toLowerCase()
          .indexOf(currentSpark.cluePhrase.toLowerCase());
        if (idx >= 0) {
          const before = currentSpark.text.slice(0, idx);
          const match = currentSpark.text.slice(idx, idx + currentSpark.cluePhrase.length);
          const after = currentSpark.text.slice(idx + currentSpark.cluePhrase.length);
          this.scrollLineEl.innerHTML = `${this.escapeHtml(before)}<mark class="clue-hl">${this.escapeHtml(match)}</mark>${this.escapeHtml(after)}`;
        } else {
          this.scrollLineEl.textContent = currentSpark.text;
        }
      } else {
        this.scrollLineEl.textContent = currentSpark.text;
      }

      this.feedbackEl.textContent = feedback.text;
      this.feedbackEl.className = `feedback-banner ${feedback.tone}`;

      (['simile', 'metaphor', 'personification'] as LiteraryDevice[]).forEach((dev) => {
        this.deviceBtns[dev].disabled = buttonsLocked;
      });
    } else if (showMixer) {
      this.mixerPhaseTagEl.textContent = isSandbox
        ? 'Sandbox Studio · Mix & Layer Living Imagery'
        : 'Phase 2 · Forge the Light-Lens';

      if (isSandbox) {
        this.questPillEl.classList.add('hidden');
        this.sandboxControlsEl.classList.remove('hidden');
      } else {
        this.sandboxControlsEl.classList.add('hidden');
        if (mixer.quest) {
          this.questPillEl.textContent = mixer.quest.label;
          this.questPillEl.classList.remove('hidden');
        } else {
          this.questPillEl.classList.add('hidden');
        }
      }

      const subject = MIXER_SUBJECTS[mixer.subjectIndex];
      const matchingComparisons = MIXER_COMPARISONS.filter((c) => c.device === mixer.device);
      const comparison =
        matchingComparisons[mixer.comparisonIndex % matchingComparisons.length];

      this.subjectValEl.textContent = subject.label;
      this.deviceValEl.textContent = DEVICE_META[mixer.device].label;
      this.deviceValEl.style.color = DEVICE_META[mixer.device].badgeColor;
      this.comparisonValEl.textContent = comparison.phrase;
      this.previewLineEl.textContent = formatPoeticLine(subject, comparison);

      if (isSandbox && mixer.journal.length > 0) {
        this.journalEl.classList.remove('hidden');
        this.journalEl.innerHTML = mixer.journal
          .slice(0, 6)
          .map((p) => `<span class="journal-chip">${this.escapeHtml(p.line)}</span>`)
          .join('');
      } else {
        this.journalEl.classList.add('hidden');
      }
    }
  }

  public showPoemToast(text: string): void {
    this.poemToastEl.textContent = text;
    this.poemToastEl.classList.add('visible');
    if (this.toastTimeout !== null) {
      window.clearTimeout(this.toastTimeout);
    }
    this.toastTimeout = window.setTimeout(() => {
      this.poemToastEl.classList.remove('visible');
      this.toastTimeout = null;
    }, 3200);
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
}
