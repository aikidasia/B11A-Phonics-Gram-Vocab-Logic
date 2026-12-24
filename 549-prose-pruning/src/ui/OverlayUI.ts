import type { GardenScene } from '../scenes/GardenScene';
import type { GardenAudio } from '../audio';
import type { HudSnapshot, LevelSummaryData } from '../types';

export class OverlayUI {
  private scene: GardenScene;
  private audio: GardenAudio;

  private hudTop = document.getElementById('hud-top')!;
  private bottomDock = document.getElementById('bottom-dock')!;
  private titleModal = document.getElementById('title-modal')!;
  private summaryModal = document.getElementById('summary-modal')!;

  private hudLevel = document.getElementById('hud-level')!;
  private hudWeeds = document.getElementById('hud-weeds')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudTimer = document.getElementById('hud-timer')!;
  private btnSharpShears = document.getElementById('btn-sharp-shears') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private signpostLabel = document.getElementById('signpost-label')!;
  private topicText = document.getElementById('topic-text')!;
  private feedbackToast = document.getElementById('feedback-toast')!;

  private inspectorRibbon = document.getElementById('inspector-ribbon')!;
  private inspectorPlotBadge = document.getElementById('inspector-plot-badge')!;
  private inspectorStatus = document.getElementById('inspector-status')!;
  private inspectorButterflyTag = document.getElementById('inspector-butterfly-tag')!;
  private inspectorSentence = document.getElementById('inspector-sentence')!;
  private inspectorHint = document.getElementById('inspector-hint')!;
  private btnSnip = document.getElementById('btn-snip') as HTMLButtonElement;

  private conclusionTray = document.getElementById('conclusion-tray')!;
  private conclusionOptions = document.getElementById('conclusion-options')!;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private titleBestScore = document.getElementById('title-best-score')!;

  private summaryEyebrow = document.getElementById('summary-eyebrow')!;
  private summaryTitle = document.getElementById('summary-title')!;
  private summaryStars = document.getElementById('summary-stars')!;
  private summaryStats = document.getElementById('summary-stats')!;
  private summaryParagraph = document.getElementById('summary-paragraph')!;
  private btnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;
  private btnReplayAll = document.getElementById('btn-replay-all') as HTMLButtonElement;

  private toastTimer: number | null = null;
  private renderedConclusionKey = '';
  private isCoarsePointer = false;

  constructor(scene: GardenScene, audio: GardenAudio) {
    this.scene = scene;
    this.audio = audio;
    this.isCoarsePointer = Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);

    this.bindControls();
    this.bindEvents();
  }

  private bindControls(): void {
    this.btnStart.addEventListener('click', () => {
      this.summaryModal.classList.add('hidden');
      this.titleModal.classList.add('hidden');
      this.scene.startNewGame();
    });

    this.btnSnip.addEventListener('click', () => {
      this.scene.snipSelected();
    });

    this.btnSharpShears.addEventListener('click', () => {
      this.scene.toggleSharpShears();
    });

    this.btnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.scene.emitHud();
    });

    this.btnNextLevel.addEventListener('click', () => {
      this.summaryModal.classList.add('hidden');
      this.scene.nextLevel();
    });

    this.btnReplayAll.addEventListener('click', () => {
      this.summaryModal.classList.add('hidden');
      this.scene.startNewGame();
    });

    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (this.scene.phase === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.titleModal.classList.add('hidden');
          this.scene.startNewGame();
        }
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        this.audio.toggleMute();
        this.scene.emitHud();
        return;
      }

      if (this.scene.phase === 'pruning') {
        const num = Number(e.key);
        if (num >= 1 && num <= 9) {
          this.scene.selectPlot(num - 1);
        } else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          this.scene.snipSelected();
        } else if (e.key === 's' || e.key === 'S') {
          this.scene.toggleSharpShears();
        }
      }
    });
  }

  private bindEvents(): void {
    this.scene.bus.on('hud', (snap: HudSnapshot) => this.renderHud(snap));
    this.scene.bus.on('toast', (payload: { text: string; tone: 'good' | 'warn' | 'info' }) => {
      this.showToast(payload.text, payload.tone);
    });
    this.scene.bus.on('conclusionWrong', (payload: { index: number }) => {
      const btn = this.conclusionOptions.children[payload.index] as HTMLElement | undefined;
      if (btn) {
        btn.classList.remove('wrong');
        void btn.offsetWidth;
        btn.classList.add('wrong');
      }
    });
    this.scene.bus.on('summary', (data: LevelSummaryData) => this.renderSummary(data));
  }

  private renderHud(snap: HudSnapshot): void {
    const isTitle = snap.phase === 'title';
    this.titleModal.classList.toggle('hidden', !isTitle);
    this.hudTop.classList.toggle('hidden', isTitle);
    this.bottomDock.classList.toggle('hidden', isTitle || snap.phase === 'summary' || snap.phase === 'complete');

    if (isTitle) {
      this.titleBestScore.textContent =
        snap.highScore > 0 ? `Best Unity Score: ${snap.highScore}` : '';
      return;
    }

    this.hudLevel.innerHTML = `Bed <strong>${snap.levelIndex + 1} / ${snap.totalLevels}</strong>`;
    this.hudWeeds.innerHTML = `Weeds Left: <strong>${snap.weedsRemaining}</strong>`;
    this.hudScore.innerHTML = `Unity: <strong>${snap.score}</strong>`;

    const secs = Math.ceil(snap.timeLeft);
    this.hudTimer.innerHTML = `⏱ <strong>${secs}s</strong>`;
    this.hudTimer.classList.toggle('timer-warn', secs <= 25 && secs > 10);
    this.hudTimer.classList.toggle('timer-danger', secs <= 10);

    // Sharp Shears button
    const ready = snap.sharpShearsCharge >= 2;
    this.btnSharpShears.classList.toggle('ready', ready && !snap.sharpShearsArmed);
    this.btnSharpShears.classList.toggle('armed', snap.sharpShearsArmed);
    if (snap.sharpShearsArmed) {
      this.btnSharpShears.textContent = '✂ Sharp Shears: ARMED';
    } else if (ready) {
      this.btnSharpShears.textContent = '✂ Sharp Shears READY!';
    } else {
      this.btnSharpShears.textContent = `✂ Sharp Shears (${snap.sharpShearsCharge}/2)`;
    }

    this.btnMute.textContent = snap.muted ? '🔇' : '🔊';
    this.signpostLabel.textContent = `Topic Sentence · ${snap.gradeTag} · ${snap.levelTitle}`;
    this.topicText.textContent = `“${snap.topicSentence}”`;

    // Bottom Dock switching
    const isPruning = snap.phase === 'pruning';
    const isConcluding = snap.phase === 'concluding';
    this.inspectorRibbon.classList.toggle('hidden', !isPruning);
    this.conclusionTray.classList.toggle('hidden', !isConcluding);

    if (isPruning) {
      if (snap.selectedPlot && !snap.selectedPlot.pruned) {
        this.inspectorPlotBadge.textContent = `Plot ${snap.selectedPlot.index + 1}`;
        this.inspectorSentence.textContent = `“${snap.selectedPlot.text}”`;
        this.inspectorStatus.textContent = snap.selectedPlot.choked
          ? 'Choked by nearby weeds!'
          : 'Compare this sentence against the topic signpost.';
        this.inspectorButterflyTag.classList.toggle('hidden', !snap.selectedPlot.butterflyVerified);
        this.btnSnip.disabled = false;
        this.btnSnip.classList.toggle('sharp-mode', snap.sharpShearsArmed);
        this.btnSnip.textContent = snap.sharpShearsArmed ? '✂ Twin-Snip (2)' : '✂ Snip Weed';
        this.inspectorHint.textContent = this.isCoarsePointer
          ? 'Tap the selected plot again or press Snip Weed if it is off-topic.'
          : 'Click the plot again, press Space, or click Snip Weed if it drifts off-topic.';
      } else {
        this.inspectorPlotBadge.textContent = 'Garden Bed';
        this.inspectorSentence.textContent = 'Select any blooming plot to inspect its sentence ribbon.';
        this.inspectorStatus.textContent = '';
        this.inspectorButterflyTag.classList.add('hidden');
        this.btnSnip.disabled = true;
        this.btnSnip.textContent = '✂ Snip Weed';
      }
    } else if (isConcluding) {
      const key = `${snap.levelIndex}:${snap.conclusions.map((c) => c.text).join('|')}`;
      if (this.renderedConclusionKey !== key) {
        this.renderedConclusionKey = key;
        this.conclusionOptions.innerHTML = '';
        snap.conclusions.forEach((choice, idx) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'conclusion-card';
          btn.textContent = `🌱 “${choice.text}”`;
          btn.addEventListener('click', () => this.scene.chooseConclusion(idx));
          this.conclusionOptions.appendChild(btn);
        });
      }
    }
  }

  private renderSummary(data: LevelSummaryData): void {
    this.summaryModal.classList.remove('hidden');
    this.summaryEyebrow.textContent = data.isFinalLevel
      ? 'Master Editorial Gardener!'
      : 'Paragraph Unified!';
    this.summaryTitle.textContent = data.isFinalLevel
      ? 'All Garden Beds Blooming!'
      : `${data.levelTitle} Complete`;
    this.summaryStars.textContent = '★'.repeat(data.stars) + '☆'.repeat(3 - data.stars);

    this.summaryStats.innerHTML = `
      <div class="stat-chip">Bed Score: <strong>+${data.levelScore}</strong></div>
      <div class="stat-chip">Time Bonus: <strong>+${data.timeBonus}</strong></div>
      <div class="stat-chip">Total Unity: <strong>${data.totalScore}</strong></div>
      <div class="stat-chip">Best: <strong>${data.highScore}</strong></div>
    `;

    const bodySentences = data.keptSentences.join(' ');
    this.summaryParagraph.innerHTML = `
      <span class="hl-topic">${data.topicSentence}</span>
      ${bodySentences}
      <span class="hl-conclusion">${data.conclusionSentence}</span>
    `;

    if (data.isFinalLevel) {
      this.btnNextLevel.textContent = '🌱 Play From Bed 1';
      this.btnReplayAll.classList.add('hidden');
    } else {
      this.btnNextLevel.textContent = 'Next Garden Bed →';
      this.btnReplayAll.classList.add('hidden');
    }
  }

  private showToast(text: string, tone: 'good' | 'warn' | 'info'): void {
    this.feedbackToast.textContent = text;
    this.feedbackToast.className = `show ${tone}`;
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.feedbackToast.classList.remove('show');
    }, 3000);
  }
}
