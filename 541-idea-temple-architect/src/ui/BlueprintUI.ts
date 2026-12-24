import { BLUEPRINT_LEVELS } from '../data/levels';
import type { GameController } from '../game/GameController';
import type { TempleScene } from '../game/TempleScene';
import type { FailureDetail, GameSnapshot } from '../types';

export class BlueprintUI {
  private readonly hudBar = document.getElementById('hud-bar') as HTMLElement;
  private readonly workspace = document.getElementById('workspace') as HTMLElement;
  private readonly titleScreen = document.getElementById('title-screen') as HTMLElement;
  private readonly victoryScreen = document.getElementById('victory-screen') as HTMLElement;

  private readonly bpCodeEl = document.getElementById('hud-bp-code') as HTMLElement;
  private readonly bpTitleEl = document.getElementById('hud-bp-title') as HTMLElement;
  private readonly levelDotsEl = document.getElementById('hud-level-dots') as HTMLElement;
  private readonly scoreEl = document.getElementById('hud-score') as HTMLElement;
  private readonly btnHint = document.getElementById('btn-hint') as HTMLButtonElement;
  private readonly btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private readonly muteIcon = document.getElementById('mute-icon') as HTMLElement;
  private readonly muteLabel = document.getElementById('mute-label') as HTMLElement;

  private readonly passageGradeEl = document.getElementById('passage-grade') as HTMLElement;
  private readonly passageTextEl = document.getElementById('passage-text') as HTMLElement;
  private readonly roofListEl = document.getElementById('roof-list') as HTMLElement;
  private readonly pillarListEl = document.getElementById('pillar-list') as HTMLElement;
  private readonly pillarCounterEl = document.getElementById('pillar-counter') as HTMLElement;

  private readonly hintBanner = document.getElementById('hint-banner') as HTMLElement;
  private readonly hintTextEl = document.getElementById('hint-text') as HTMLElement;
  private readonly btnCloseHint = document.getElementById('btn-close-hint') as HTMLButtonElement;

  private readonly feedbackBanner = document.getElementById('feedback-banner') as HTMLElement;
  private readonly feedbackTag = document.getElementById('feedback-tag') as HTMLElement;
  private readonly feedbackText = document.getElementById('feedback-text') as HTMLElement;

  private readonly btnClear = document.getElementById('btn-clear') as HTMLButtonElement;
  private readonly btnLoadTest = document.getElementById('btn-load-test') as HTMLButtonElement;
  private readonly btnNextLevel = document.getElementById('btn-next-level') as HTMLButtonElement;
  private readonly btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private readonly btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;

  private readonly dossierPanel = document.getElementById('dossier-panel') as HTMLElement;
  private readonly victoryScoreEl = document.getElementById('victory-score') as HTMLElement;
  private readonly victoryCountEl = document.getElementById('victory-count') as HTMLElement;
  private readonly dragGhost = document.getElementById('drag-ghost') as HTMLElement;

  private dragState: {
    active: boolean;
    moved: boolean;
    type: 'roof' | 'pillar';
    id: string;
    label: string;
    startX: number;
    startY: number;
  } | null = null;

  constructor(
    private readonly controller: GameController,
    private readonly getScene: () => TempleScene | null
  ) {
    this.bindStaticEvents();
    this.bindControllerEvents();
    this.renderLevelDots(this.controller.getSnapshot());
    this.renderCurrentLevel();
    this.renderState(this.controller.getSnapshot());
  }

  public enableStartButton(): void {
    this.btnStart.disabled = false;
  }

  private setMobileTab(tab: 'passage' | 'roof' | 'pillars'): void {
    this.dossierPanel.dataset.mobileTab = tab;
    this.dossierPanel.querySelectorAll<HTMLButtonElement>('[data-tab-btn]').forEach((btn) => {
      const isActive = btn.dataset.tabBtn === tab;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
  }

  private bindStaticEvents(): void {
    this.dossierPanel.querySelectorAll<HTMLButtonElement>('[data-tab-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tabBtn as 'passage' | 'roof' | 'pillars';
        if (tab) this.setMobileTab(tab);
      });
    });

    this.btnStart.addEventListener('click', () => {
      this.controller.startGame();
    });

    this.btnPlayAgain.addEventListener('click', () => {
      this.controller.restartGame();
    });

    this.btnClear.addEventListener('click', () => {
      this.hideFeedback();
      this.controller.clearTemple();
    });

    this.btnLoadTest.addEventListener('click', () => {
      this.controller.runLoadTest();
    });

    this.btnNextLevel.addEventListener('click', () => {
      this.hideFeedback();
      this.hintBanner.classList.add('hidden');
      this.controller.nextLevel();
    });

    this.btnHint.addEventListener('click', () => {
      this.controller.requestHint();
    });

    this.btnCloseHint.addEventListener('click', () => {
      this.hintBanner.classList.add('hidden');
    });

    this.btnMute.addEventListener('click', () => {
      this.controller.toggleMute();
    });

    // Global pointer move/up for smooth click-OR-drag card placement
    window.addEventListener('pointermove', (e) => this.handlePointerMove(e));
    window.addEventListener('pointerup', (e) => this.handlePointerUp(e));
    window.addEventListener('pointercancel', () => this.cancelDrag());

    // Keyboard accessibility (Enter/Space on title, Enter to run load test)
    window.addEventListener('keydown', (e) => {
      const snap = this.controller.getSnapshot();
      if (snap.screen === 'title' && !this.btnStart.disabled && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.controller.startGame();
      } else if (snap.screen === 'playing' && e.key === 'Enter') {
        if (snap.testPhase === 'passed') {
          this.controller.nextLevel();
        } else if (snap.testPhase === 'idle' || snap.testPhase === 'failed') {
          this.controller.runLoadTest();
        }
      }
    });
  }

  private bindControllerEvents(): void {
    this.controller.on('levelLoaded', () => {
      this.hideFeedback();
      this.hintBanner.classList.add('hidden');
      this.setMobileTab('passage');
      this.renderCurrentLevel();
    });

    this.controller.on('stateChanged', (snap) => {
      this.renderState(snap);
    });

    this.controller.on('testStarted', () => {
      this.showFeedback('info', 'STRUCTURAL LOAD TEST', 'Applying weight across roof truss and supporting columns…');
    });

    this.controller.on('testFailed', (detail: FailureDetail) => {
      this.showFeedback('error', 'STRUCTURE UNSTABLE!', detail.summary);
    });

    this.controller.on('testPassed', (level, bonusScore) => {
      this.hintBanner.classList.add('hidden');
      this.showFeedback(
        'success',
        'BLUEPRINT APPROVED!',
        `Solid engineering on "${level.title}"! Main Idea roof and all ${level.requiredPillars} supporting detail pillars held firm (+${bonusScore} pts).`
      );
    });

    this.controller.on('hintRequested', (hintText) => {
      this.hintTextEl.textContent = hintText;
      this.hintBanner.classList.remove('hidden');
    });
  }

  private renderLevelDots(snap: GameSnapshot): void {
    this.levelDotsEl.innerHTML = '';
    BLUEPRINT_LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-dot';
      if (idx === snap.levelIndex) btn.classList.add('active');
      if (snap.completedLevels.includes(lvl.id)) btn.classList.add('done');
      btn.textContent = snap.completedLevels.includes(lvl.id) ? `${idx + 1}✓` : `${idx + 1}`;
      btn.title = `${lvl.code}: ${lvl.title}`;
      btn.addEventListener('click', () => {
        this.controller.goToLevel(idx);
      });
      this.levelDotsEl.appendChild(btn);
    });
  }

  private renderCurrentLevel(): void {
    const level = this.controller.getCurrentLevel();
    this.bpCodeEl.textContent = level.code;
    this.bpTitleEl.textContent = level.title;
    this.passageGradeEl.textContent = level.gradeTag;
    this.passageTextEl.textContent = level.passage;

    // Roof beam cards
    this.roofListEl.innerHTML = '';
    level.roofs.forEach((roof) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'choice-card roof-card';
      card.dataset.roofId = roof.id;
      card.innerHTML = `
        <span class="card-glyph">▲</span>
        <span class="card-text"></span>
        <span class="card-status">ROOF</span>
      `;
      (card.querySelector('.card-text') as HTMLElement).textContent = roof.text;
      card.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        this.startCardDrag(e, 'roof', roof.id, roof.text);
      });
      this.roofListEl.appendChild(card);
    });

    // Pillar cards
    this.pillarListEl.innerHTML = '';
    level.pillars.forEach((pillar) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'choice-card pillar-card';
      card.dataset.pillarId = pillar.id;
      card.innerHTML = `
        <span class="card-glyph">║</span>
        <span class="card-text"></span>
        <span class="card-status">PLACED</span>
      `;
      (card.querySelector('.card-text') as HTMLElement).textContent = pillar.text;
      card.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        this.startCardDrag(e, 'pillar', pillar.id, pillar.shortLabel);
      });
      this.pillarListEl.appendChild(card);
    });
  }

  private startCardDrag(
    e: PointerEvent,
    type: 'roof' | 'pillar',
    id: string,
    label: string
  ): void {
    const snap = this.controller.getSnapshot();
    if (snap.screen !== 'playing' || snap.testPhase === 'testing' || snap.testPhase === 'passed') {
      return;
    }
    this.controller.unlockAndStartAudio();
    this.dragState = {
      active: true,
      moved: false,
      type,
      id,
      label,
      startX: e.clientX,
      startY: e.clientY,
    };
  }

  private handlePointerMove(e: PointerEvent): void {
    if (!this.dragState || !this.dragState.active) return;
    const dist = Math.hypot(e.clientX - this.dragState.startX, e.clientY - this.dragState.startY);
    if (!this.dragState.moved && dist > 10) {
      this.dragState.moved = true;
      this.dragGhost.textContent = `${this.dragState.type === 'roof' ? '▲' : '║'} ${this.dragState.label}`;
      this.dragGhost.classList.remove('hidden');
    }
    if (this.dragState.moved) {
      this.dragGhost.style.left = `${e.clientX}px`;
      this.dragGhost.style.top = `${e.clientY}px`;
      this.getScene()?.setDragHighlight(this.dragState.type, e.clientX, e.clientY);
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    if (!this.dragState || !this.dragState.active) return;
    const state = this.dragState;
    this.cancelDrag();

    if (!state.moved) {
      // Clean tap/click -> toggle placement directly
      if (state.type === 'roof') {
        this.controller.selectRoof(state.id);
      } else {
        this.controller.placePillar(state.id);
      }
      return;
    }

    // Drag drop onto temple canvas
    const hit = this.getScene()?.hitTestDrop(state.type, e.clientX, e.clientY);
    if (hit?.hit) {
      if (state.type === 'roof') {
        this.controller.selectRoof(state.id);
      } else {
        this.controller.placePillar(state.id, hit.slotIndex);
      }
    }
  }

  private cancelDrag(): void {
    this.dragState = null;
    this.dragGhost.classList.add('hidden');
    this.getScene()?.setDragHighlight('none');
  }

  private renderState(snap: GameSnapshot): void {
    const isPlaying = snap.screen === 'playing';
    this.titleScreen.classList.toggle('hidden', snap.screen !== 'title');
    this.victoryScreen.classList.toggle('hidden', snap.screen !== 'victory');
    this.hudBar.classList.toggle('hidden', !isPlaying);
    this.workspace.classList.toggle('hidden', !isPlaying);

    this.scoreEl.textContent = `Score: ${snap.score}`;
    this.victoryScoreEl.textContent = String(snap.score);
    this.victoryCountEl.textContent = `${snap.completedLevels.length} / ${snap.totalLevels}`;

    // Audio mute UI
    this.btnMute.setAttribute('aria-pressed', String(snap.muted));
    this.muteIcon.textContent = snap.muted ? '✕' : '♪';
    this.muteLabel.textContent = snap.muted ? 'Muted' : 'Sound';

    // Pulse Hint button after 2 failed attempts on the current blueprint
    this.btnHint.classList.toggle(
      'pulse-hint',
      isPlaying && snap.failCountOnLevel >= 2 && snap.testPhase !== 'passed'
    );

    this.renderLevelDots(snap);

    const level = this.controller.getCurrentLevel();
    const placedCount = snap.placedPillarIds.filter(Boolean).length;
    this.pillarCounterEl.textContent = `${placedCount} / ${level.requiredPillars}`;

    const failure = this.controller.getLastFailure();
    const badPillarIds = new Set(failure?.pillarIssues.map((p) => p.pillarId) ?? []);

    // Update roof cards
    this.roofListEl.querySelectorAll<HTMLButtonElement>('.roof-card').forEach((card) => {
      const id = card.dataset.roofId ?? '';
      const isSelected = snap.selectedRoofId === id;
      const isBad = isSelected && snap.testPhase === 'failed' && Boolean(failure?.roofIssue);
      const isGold = isSelected && snap.testPhase === 'passed';
      card.classList.toggle('placed', isSelected && !isBad && !isGold);
      card.classList.toggle('error-flag', isBad);
      card.classList.toggle('gold-flag', isGold);
      const status = card.querySelector('.card-status') as HTMLElement;
      status.textContent = isGold ? 'SOLID' : isBad ? 'UNSTABLE' : 'ROOF';
    });

    // Update pillar cards
    this.pillarListEl.querySelectorAll<HTMLButtonElement>('.pillar-card').forEach((card) => {
      const id = card.dataset.pillarId ?? '';
      const slotIdx = snap.placedPillarIds.indexOf(id);
      const isPlaced = slotIdx !== -1;
      const isBad = isPlaced && snap.testPhase === 'failed' && badPillarIds.has(id);
      const isGold = isPlaced && snap.testPhase === 'passed';
      card.classList.toggle('placed', isPlaced && !isBad && !isGold);
      card.classList.toggle('error-flag', isBad);
      card.classList.toggle('gold-flag', isGold);
      const status = card.querySelector('.card-status') as HTMLElement;
      status.textContent = isGold
        ? 'SOLID'
        : isBad
          ? 'CRUMBLED'
          : `SLOT ${slotIdx + 1}`;
    });

    // Action bar buttons
    const testing = snap.testPhase === 'testing';
    const passed = snap.testPhase === 'passed';
    this.btnClear.disabled = testing || passed;
    this.btnLoadTest.classList.toggle('hidden', passed);
    this.btnLoadTest.disabled = testing;
    this.btnLoadTest.textContent = testing ? 'Testing Load…' : 'Run Load Test';
    this.btnNextLevel.classList.toggle('hidden', !passed);
    this.btnNextLevel.textContent =
      snap.levelIndex + 1 < snap.totalLevels ? 'Next Blueprint →' : 'Finish Exhibition →';
  }

  private showFeedback(kind: 'info' | 'error' | 'success', tag: string, text: string): void {
    this.feedbackBanner.classList.remove('hidden', 'error', 'success');
    if (kind === 'error') this.feedbackBanner.classList.add('error');
    if (kind === 'success') this.feedbackBanner.classList.add('success');
    this.feedbackTag.textContent = tag;
    this.feedbackText.textContent = text;
  }

  private hideFeedback(): void {
    this.feedbackBanner.classList.add('hidden');
  }
}
