import { deleteState, loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { SoundController } from './audio';
import { CompassCanvasRenderer } from './compassCanvas';
import { FABLES, RING_META, getFallbackHint } from './fables';
import type { FableData, GameHandle, GameScreen, PlacedCardRecord, RingType, SaveData, StatementCard } from './types';

const SAVE_KEY = 'save_slot_1';
const HIGH_SCORE_KEY = 'high_score';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  currentFableIndex: 0,
  completedFableIds: [],
  earnedTrinketIds: [],
  score: 0,
  perfectCalibrations: 0,
  totalAttempts: 0,
  correctPlacements: 0,
};

class StorybookCompassGame {
  private canvas: HTMLCanvasElement;
  private compassZone: HTMLElement;
  private renderer: CompassCanvasRenderer;
  private sound: SoundController;

  // DOM elements
  private hudBar: HTMLElement;
  private workspace: HTMLElement;
  private titleOverlay: HTMLElement;
  private guideOverlay: HTMLElement;
  private completeOverlay: HTMLElement;
  private fableCompleteCard: HTMLElement;
  private dragGhost: HTMLElement;
  private hintRibbon: HTMLElement;
  private cardsList: HTMLElement;
  private sortedList: HTMLElement;
  private trinketShelf: HTMLElement;
  private hudFableNum: HTMLElement;
  private hudScore: HTMLElement;
  private fableKicker: HTMLElement;
  private fableTitle: HTMLElement;
  private fableBody: HTMLElement;
  private trayInstruction: HTMLElement;
  private rewardImg: HTMLImageElement;
  private rewardName: HTMLElement;
  private rewardSub: HTMLElement;
  private btnNextFable: HTMLButtonElement;
  private btnStart: HTMLButtonElement;
  private btnContinue: HTMLButtonElement;
  private btnMute: HTMLButtonElement;
  private btnHelp: HTMLButtonElement;
  private btnCloseGuide: HTMLButtonElement;
  private btnPlayAgain: HTMLButtonElement;
  private finalScoreEl: HTMLElement;
  private finalAccuracyEl: HTMLElement;
  private showcaseGrid: HTMLElement;

  // Game state
  private screen: GameScreen = 'title';
  private paused = false;
  private saveData: SaveData = structuredClone(DEFAULT_SAVE);
  private highScore = 0;
  private currentFableIndex = 0;
  private remainingCards: StatementCard[] = [];
  private placedCards: PlacedCardRecord[] = [];
  private cardMistakeIds = new Set<string>();
  private fableComplete = false;
  private selectedCardId: string | null = null;
  private hoveredRing: RingType | null = null;

  // Drag state
  private dragState: {
    cardId: string;
    pointerId: number;
    startX: number;
    startY: number;
    isDragging: boolean;
  } | null = null;

  private lastFrameTs = 0;
  private rafId = 0;
  private isTouchDevice = false;

  constructor() {
    this.canvas = this.requireEl<HTMLCanvasElement>('bg-canvas');
    this.compassZone = this.requireEl<HTMLElement>('compass-zone');
    this.hudBar = this.requireEl<HTMLElement>('hud-bar');
    this.workspace = this.requireEl<HTMLElement>('workspace');
    this.titleOverlay = this.requireEl<HTMLElement>('title-overlay');
    this.guideOverlay = this.requireEl<HTMLElement>('guide-overlay');
    this.completeOverlay = this.requireEl<HTMLElement>('complete-overlay');
    this.fableCompleteCard = this.requireEl<HTMLElement>('fable-complete-card');
    this.dragGhost = this.requireEl<HTMLElement>('drag-ghost');
    this.hintRibbon = this.requireEl<HTMLElement>('hint-ribbon');
    this.cardsList = this.requireEl<HTMLElement>('cards-list');
    this.sortedList = this.requireEl<HTMLElement>('sorted-list');
    this.trinketShelf = this.requireEl<HTMLElement>('trinket-shelf');
    this.hudFableNum = this.requireEl<HTMLElement>('hud-fable-num');
    this.hudScore = this.requireEl<HTMLElement>('hud-score');
    this.fableKicker = this.requireEl<HTMLElement>('fable-kicker');
    this.fableTitle = this.requireEl<HTMLElement>('fable-title');
    this.fableBody = this.requireEl<HTMLElement>('fable-body');
    this.trayInstruction = this.requireEl<HTMLElement>('tray-instruction');
    this.rewardImg = this.requireEl<HTMLImageElement>('reward-img');
    this.rewardName = this.requireEl<HTMLElement>('reward-name');
    this.rewardSub = this.requireEl<HTMLElement>('reward-sub');
    this.btnNextFable = this.requireEl<HTMLButtonElement>('btn-next-fable');
    this.btnStart = this.requireEl<HTMLButtonElement>('btn-start');
    this.btnContinue = this.requireEl<HTMLButtonElement>('btn-continue');
    this.btnMute = this.requireEl<HTMLButtonElement>('btn-mute');
    this.btnHelp = this.requireEl<HTMLButtonElement>('btn-help');
    this.btnCloseGuide = this.requireEl<HTMLButtonElement>('btn-close-guide');
    this.btnPlayAgain = this.requireEl<HTMLButtonElement>('btn-play-again');
    this.finalScoreEl = this.requireEl<HTMLElement>('final-score');
    this.finalAccuracyEl = this.requireEl<HTMLElement>('final-accuracy');
    this.showcaseGrid = this.requireEl<HTMLElement>('showcase-grid');

    this.isTouchDevice = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    this.renderer = new CompassCanvasRenderer(this.canvas, this.compassZone);
    this.sound = new SoundController();

    this.buildTrinketShelf();
    this.bindEvents();
    this.registerWindowHandle();
    void this.initAsync();
    this.startLoop();
  }

  private requireEl<T extends HTMLElement>(id: string): T {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required DOM element #${id}`);
    return el as T;
  }

  private async initAsync(): Promise<void> {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    this.sound.preload().catch(() => {
      // Audio decode failures are non-fatal
    });

    this.updateMuteButton();
    await this.hydrateSave();

    registerAutoSave(
      () => ({
        [HIGH_SCORE_KEY]: Math.max(this.highScore, this.saveData.score),
        [SAVE_KEY]: this.buildSaveSnapshot(),
      }),
      { intervalMs: 12000 }
    );
  }

  private async hydrateSave(): Promise<void> {
    try {
      const [rawSave, savedHigh] = await Promise.all([
        loadState<Partial<SaveData> | null>(SAVE_KEY, null),
        loadState<number>(HIGH_SCORE_KEY, 0),
      ]);
      this.highScore = Number.isFinite(savedHigh) ? savedHigh : 0;

      if (rawSave && typeof rawSave === 'object') {
        const idx = Number.isFinite(rawSave.currentFableIndex)
          ? Math.max(0, Math.min(FABLES.length - 1, Number(rawSave.currentFableIndex)))
          : 0;
        const completed = Array.isArray(rawSave.completedFableIds)
          ? rawSave.completedFableIds.filter((id): id is string => typeof id === 'string')
          : [];
        const trinkets = Array.isArray(rawSave.earnedTrinketIds)
          ? rawSave.earnedTrinketIds.filter((id): id is string => typeof id === 'string')
          : [];
        this.saveData = {
          ...structuredClone(DEFAULT_SAVE),
          currentFableIndex: idx,
          completedFableIds: completed,
          earnedTrinketIds: trinkets,
          score: Number.isFinite(rawSave.score) ? Number(rawSave.score) : 0,
          perfectCalibrations: Number.isFinite(rawSave.perfectCalibrations)
            ? Number(rawSave.perfectCalibrations)
            : 0,
          totalAttempts: Number.isFinite(rawSave.totalAttempts) ? Number(rawSave.totalAttempts) : 0,
          correctPlacements: Number.isFinite(rawSave.correctPlacements)
            ? Number(rawSave.correctPlacements)
            : 0,
        };

        if (completed.length > 0 && completed.length < FABLES.length && this.screen === 'title') {
          this.btnContinue.style.display = 'inline-flex';
          this.btnStart.textContent = 'New Study';
        }
        this.refreshTrinketShelf();
      }
    } catch {
      this.saveData = structuredClone(DEFAULT_SAVE);
    }
  }

  private buildSaveSnapshot(): SaveData {
    return {
      ...this.saveData,
      currentFableIndex: this.currentFableIndex,
    };
  }

  private persistProgress(): void {
    this.highScore = Math.max(this.highScore, this.saveData.score);
    void saveState(SAVE_KEY, this.buildSaveSnapshot());
    void saveState(HIGH_SCORE_KEY, this.highScore);
  }

  private buildTrinketShelf(): void {
    const label = this.trinketShelf.querySelector('.shelf-label');
    this.trinketShelf.innerHTML = '';
    if (label) this.trinketShelf.appendChild(label);

    for (const fable of FABLES) {
      const slot = document.createElement('div');
      slot.className = 'trinket-slot';
      slot.dataset.trinketId = fable.trinket.id;
      slot.title = `${fable.trinket.name} (${fable.title})`;

      const img = document.createElement('img');
      img.src = fable.trinket.spritePath;
      img.alt = fable.trinket.name;
      slot.appendChild(img);

      this.trinketShelf.appendChild(slot);
    }
  }

  private refreshTrinketShelf(justEarnedId?: string): void {
    const slots = this.trinketShelf.querySelectorAll<HTMLElement>('.trinket-slot');
    slots.forEach((slot) => {
      const id = slot.dataset.trinketId ?? '';
      const earned = this.saveData.earnedTrinketIds.includes(id);
      slot.classList.toggle('earned', earned);
      slot.classList.remove('just-earned');
      if (justEarnedId && id === justEarnedId) {
        void slot.offsetWidth;
        slot.classList.add('just-earned');
      }
    });
  }

  private bindEvents(): void {
    const onResize = () => {
      this.renderer.resize();
    };
    window.addEventListener('resize', onResize);

    // Title & Overlay buttons
    this.btnStart.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      this.startNewGame();
    });

    this.btnContinue.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      this.continueSavedGame();
    });

    this.btnPlayAgain.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      this.startNewGame();
    });

    this.btnNextFable.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      this.nextFable();
    });

    this.btnMute.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.toggleMute();
      this.updateMuteButton();
    });

    this.btnHelp.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playUiClick();
      this.guideOverlay.classList.remove('hidden');
    });

    this.btnCloseGuide.addEventListener('click', () => {
      this.sound.playUiClick();
      this.guideOverlay.classList.add('hidden');
    });

    // Global pointer move & up for smooth drag-and-drop
    window.addEventListener('pointermove', (e) => this.handlePointerMove(e));
    window.addEventListener('pointerup', (e) => this.handlePointerUp(e));
    window.addEventListener('pointercancel', (e) => this.handlePointerUp(e));

    // Clicking directly on the brass compass rings
    this.compassZone.addEventListener('pointerdown', (e) => {
      if (this.screen !== 'playing' || this.fableComplete) return;
      this.sound.unlockAndStartBgm();
      const ring = this.renderer.hitTestRing(e.clientX, e.clientY);
      if (!ring) return;

      if (this.selectedCardId) {
        this.attemptPlaceCard(this.selectedCardId, ring, e.clientX, e.clientY);
      } else {
        this.sound.playBrassClick();
        this.setHint(
          `<strong>${RING_META[ring].label}</strong> (${RING_META[ring].shortDesc}) — drag or tap a statement card first to place it here.`,
          'neutral'
        );
      }
    });

    this.compassZone.addEventListener('pointermove', (e) => {
      if (this.screen !== 'playing' || this.fableComplete || this.dragState?.isDragging) return;
      const ring = this.renderer.hitTestRing(e.clientX, e.clientY);
      this.updateHoveredRing(ring, Boolean(this.selectedCardId));
    });

    this.compassZone.addEventListener('pointerleave', () => {
      if (!this.dragState?.isDragging) {
        this.updateHoveredRing(null, Boolean(this.selectedCardId));
      }
    });

    // Keyboard shortcuts for accessibility & desktop speed
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.sound.unlockAndStartBgm();
        this.sound.playUiClick();
        this.startNewGame();
        return;
      }
      if (!this.guideOverlay.classList.contains('hidden')) {
        if (e.key === 'Escape' || e.key === 'Enter') {
          this.guideOverlay.classList.add('hidden');
        }
        return;
      }
      if (this.screen !== 'playing') return;

      if (this.fableComplete && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.sound.playUiClick();
        this.nextFable();
        return;
      }

      if (this.remainingCards.length === 0) return;

      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        this.cycleSelection(1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        this.cycleSelection(-1);
      } else if (e.key === '1' || e.key === '2' || e.key === '3') {
        const ringMap: Record<string, RingType> = { '1': 'topic', '2': 'summary', '3': 'theme' };
        const cardId = this.selectedCardId ?? this.remainingCards[0]?.id;
        if (cardId) {
          this.attemptPlaceCard(cardId, ringMap[e.key]);
        }
      }
    });
  }

  private cycleSelection(dir: 1 | -1): void {
    if (this.remainingCards.length === 0) return;
    const idx = this.remainingCards.findIndex((c) => c.id === this.selectedCardId);
    const nextIdx =
      idx === -1
        ? 0
        : (idx + dir + this.remainingCards.length) % this.remainingCards.length;
    this.selectCard(this.remainingCards[nextIdx].id);
  }

  private updateMuteButton(): void {
    const muted = this.sound.isMuted();
    this.btnMute.textContent = muted ? 'Muted' : 'Sound On';
  }

  public startNewGame(): void {
    this.saveData = structuredClone(DEFAULT_SAVE);
    void deleteState(SAVE_KEY);
    this.currentFableIndex = 0;
    this.enterPlayingScreen();
    this.loadFable(0);
  }

  private continueSavedGame(): void {
    let targetIndex = this.saveData.currentFableIndex;
    if (this.saveData.completedFableIds.includes(FABLES[targetIndex]?.id ?? '')) {
      const nextUnfinished = FABLES.findIndex(
        (f) => !this.saveData.completedFableIds.includes(f.id)
      );
      targetIndex = nextUnfinished >= 0 ? nextUnfinished : 0;
    }
    this.currentFableIndex = targetIndex;
    this.enterPlayingScreen();
    this.loadFable(targetIndex);
  }

  private enterPlayingScreen(): void {
    this.screen = 'playing';
    this.titleOverlay.classList.add('hidden');
    this.completeOverlay.classList.add('hidden');
    this.guideOverlay.classList.add('hidden');
    this.hudBar.classList.add('visible');
    this.workspace.classList.add('visible');
    this.refreshTrinketShelf();
    requestAnimationFrame(() => this.renderer.updateCompassMetrics());
  }

  private loadFable(index: number): void {
    const fable = FABLES[index] ?? FABLES[0];
    this.currentFableIndex = index;
    this.fableComplete = false;
    this.selectedCardId = null;
    this.cardMistakeIds.clear();
    this.placedCards = [];
    this.remainingCards = this.shuffleCards(fable.cards);
    this.fableCompleteCard.classList.remove('open');

    this.hudFableNum.textContent = `${index + 1} / ${FABLES.length}`;
    this.hudScore.textContent = `${this.saveData.score}`;
    this.fableKicker.textContent = `Fable ${fable.numeral} of ${FABLES.length}`;
    this.fableTitle.textContent = fable.title;
    this.fableBody.textContent = fable.story;
    this.trayInstruction.textContent = this.isTouchDevice
      ? 'Drag or tap a card, then tap a ring'
      : 'Drag a card to a ring, or click to select';

    this.setHint(
      'Sort each card into <strong>Topic</strong> (inner), <strong>Summary</strong> (middle), or <strong>Theme</strong> (outer).',
      'neutral'
    );

    this.renderCards();
    this.syncRingCounts(fable);
    this.updateHoveredRing(null, false);
    this.syncWindowState();
    requestAnimationFrame(() => this.renderer.updateCompassMetrics());
  }

  private shuffleCards(cards: StatementCard[]): StatementCard[] {
    // Deterministic-feeling interleaved shuffle so Topic/Summary/Theme aren't in fixed order
    const copy = [...cards];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = (i * 7 + this.currentFableIndex * 3 + 1) % (i + 1);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  private syncRingCounts(fable: FableData): void {
    const counts: Record<RingType, { placed: number; total: number }> = {
      topic: { placed: 0, total: 0 },
      summary: { placed: 0, total: 0 },
      theme: { placed: 0, total: 0 },
    };
    for (const c of fable.cards) {
      counts[c.ring].total += 1;
    }
    for (const p of this.placedCards) {
      counts[p.ring].placed += 1;
    }
    this.renderer.setRingCounts(counts);
  }

  private renderCards(): void {
    this.cardsList.innerHTML = '';
    for (const card of this.remainingCards) {
      const el = document.createElement('div');
      el.className = 'statement-card';
      el.dataset.cardId = card.id;
      if (this.selectedCardId === card.id) {
        el.classList.add('selected');
      }

      const grip = document.createElement('div');
      grip.className = 'card-grip';
      grip.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < 6; i++) {
        grip.appendChild(document.createElement('span'));
      }

      const text = document.createElement('div');
      text.className = 'card-text';
      text.textContent = card.text;

      el.appendChild(grip);
      el.appendChild(text);

      el.addEventListener('pointerdown', (e) => this.handleCardPointerDown(e, card));
      this.cardsList.appendChild(el);
    }

    // Render placed cards summary below
    this.sortedList.innerHTML = '';
    for (const placed of this.placedCards) {
      const row = document.createElement('div');
      row.className = 'sorted-item';

      const tag = document.createElement('span');
      tag.className = `ring-tag ${placed.ring}`;
      tag.textContent = RING_META[placed.ring].label;

      const txt = document.createElement('span');
      txt.textContent = placed.card.text;

      row.appendChild(tag);
      row.appendChild(txt);
      this.sortedList.appendChild(row);
    }
  }

  private handleCardPointerDown(e: PointerEvent, card: StatementCard): void {
    if (this.screen !== 'playing' || this.fableComplete) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    this.sound.unlockAndStartBgm();
    this.sound.playPickup();

    this.dragState = {
      cardId: card.id,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      isDragging: false,
    };
  }

  private handlePointerMove(e: PointerEvent): void {
    if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;

    const dist = Math.hypot(e.clientX - this.dragState.startX, e.clientY - this.dragState.startY);
    if (!this.dragState.isDragging && dist > 7) {
      this.dragState.isDragging = true;
      const card = this.remainingCards.find((c) => c.id === this.dragState?.cardId);
      if (card) {
        this.dragGhost.textContent = card.text;
        this.dragGhost.style.display = 'block';
        const srcEl = this.cardsList.querySelector<HTMLElement>(
          `[data-card-id="${card.id}"]`
        );
        srcEl?.classList.add('dragging-source');
      }
    }

    if (this.dragState.isDragging) {
      this.dragGhost.style.left = `${e.clientX}px`;
      this.dragGhost.style.top = `${e.clientY}px`;
      const ring = this.renderer.hitTestRing(e.clientX, e.clientY);
      this.updateHoveredRing(ring, true);
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
    const state = this.dragState;
    this.dragState = null;

    this.dragGhost.style.display = 'none';
    const srcEl = this.cardsList.querySelector<HTMLElement>(
      `[data-card-id="${state.cardId}"]`
    );
    srcEl?.classList.remove('dragging-source');

    if (state.isDragging) {
      const ring = this.renderer.hitTestRing(e.clientX, e.clientY);
      if (ring) {
        this.attemptPlaceCard(state.cardId, ring, e.clientX, e.clientY);
      } else {
        this.updateHoveredRing(null, Boolean(this.selectedCardId));
      }
    } else {
      // Treat as a crisp tap/click to select
      if (this.selectedCardId === state.cardId) {
        this.selectedCardId = null;
        this.renderCards();
        this.updateHoveredRing(null, false);
      } else {
        this.selectCard(state.cardId);
      }
    }
  }

  private selectCard(cardId: string): void {
    this.selectedCardId = cardId;
    this.renderCards();
    this.updateHoveredRing(this.hoveredRing, true);
    this.setHint(
      'Card selected! Now tap <strong>Topic</strong>, <strong>Summary</strong>, or <strong>Theme</strong> on the brass compass.',
      'neutral'
    );
    this.syncWindowState();
  }

  private updateHoveredRing(ring: RingType | null, activeSelection: boolean): void {
    if (ring !== this.hoveredRing && ring !== null) {
      this.sound.playBrassClick();
    }
    this.hoveredRing = ring;
    this.renderer.setHoveredRing(ring, activeSelection);
  }

  public attemptPlaceCard(
    cardId: string,
    ring: RingType,
    clientX?: number,
    clientY?: number
  ): boolean {
    const cardIdx = this.remainingCards.findIndex((c) => c.id === cardId);
    if (cardIdx === -1) return false;
    const card = this.remainingCards[cardIdx];
    const fable = FABLES[this.currentFableIndex];

    this.saveData.totalAttempts += 1;

    if (card.ring === ring) {
      // Correct placement!
      this.remainingCards.splice(cardIdx, 1);
      this.placedCards.push({ card, ring, placedAt: performance.now() });
      this.selectedCardId = null;

      const hadMistake = this.cardMistakeIds.has(card.id);
      const pts = hadMistake ? 100 : 150;
      this.saveData.score += pts;
      this.saveData.correctPlacements += 1;
      this.hudScore.textContent = `${this.saveData.score}`;

      this.sound.playCorrect();
      this.renderer.triggerCorrectFeedback(ring, clientX, clientY);
      navigator.vibrate?.(15);

      this.setHint(
        `<strong>Well calibrated!</strong> Placed in the <strong>${RING_META[ring].label}</strong> ring (+${pts}).`,
        'success'
      );

      this.renderCards();
      this.syncRingCounts(fable);
      this.updateHoveredRing(null, false);

      if (this.remainingCards.length === 0) {
        this.completeCurrentFable();
      } else {
        this.persistProgress();
      }
      this.syncWindowState();
      return true;
    }

    // Gentle mistake feedback & reset to tray
    this.cardMistakeIds.add(card.id);
    this.sound.playWrong();
    this.renderer.triggerWrongFeedback(ring);
    navigator.vibrate?.([12, 35, 12]);

    const hintText = card.hints[ring] ?? getFallbackHint(card.ring, ring);
    this.setHint(`<strong>Gentle nudge:</strong> ${hintText}`, 'error');

    const cardEl = this.cardsList.querySelector<HTMLElement>(`[data-card-id="${card.id}"]`);
    if (cardEl) {
      cardEl.classList.remove('wobble');
      void cardEl.offsetWidth;
      cardEl.classList.add('wobble');
    }

    this.syncWindowState();
    return false;
  }

  private completeCurrentFable(): void {
    const fable = FABLES[this.currentFableIndex];
    this.fableComplete = true;

    if (!this.saveData.completedFableIds.includes(fable.id)) {
      this.saveData.completedFableIds.push(fable.id);
    }
    const newlyEarned = !this.saveData.earnedTrinketIds.includes(fable.trinket.id);
    if (newlyEarned) {
      this.saveData.earnedTrinketIds.push(fable.trinket.id);
    }
    if (this.cardMistakeIds.size === 0) {
      this.saveData.perfectCalibrations += 1;
      this.saveData.score += 100;
      this.hudScore.textContent = `${this.saveData.score}`;
    }

    this.sound.playFanfare();
    this.renderer.triggerCalibrationPulse();
    this.refreshTrinketShelf(fable.trinket.id);
    this.persistProgress();

    this.rewardImg.src = fable.trinket.spritePath;
    this.rewardImg.alt = fable.trinket.name;
    this.rewardName.textContent = fable.trinket.name;
    this.rewardSub.textContent = `${fable.trinket.subtitle} · Added to your Study Shelf`;

    const isLast = this.currentFableIndex >= FABLES.length - 1;
    this.btnNextFable.textContent = isLast ? 'View Full Collection →' : 'Next Fable →';
    this.fableCompleteCard.classList.add('open');

    this.setHint(
      `<strong>${fable.title}</strong> calibrated! Earned the <strong>${fable.trinket.name}</strong>.`,
      'success'
    );
    this.syncWindowState();
  }

  public nextFable(): void {
    if (this.currentFableIndex < FABLES.length - 1) {
      this.loadFable(this.currentFableIndex + 1);
    } else {
      this.showGrandCompletion();
    }
  }

  private showGrandCompletion(): void {
    this.screen = 'gameover';
    this.fableCompleteCard.classList.remove('open');
    this.finalScoreEl.textContent = `${this.saveData.score}`;
    const acc =
      this.saveData.totalAttempts > 0
        ? Math.round((this.saveData.correctPlacements / this.saveData.totalAttempts) * 100)
        : 100;
    this.finalAccuracyEl.textContent = `${acc}%`;

    this.showcaseGrid.innerHTML = '';
    for (const fable of FABLES) {
      const item = document.createElement('div');
      item.className = 'showcase-item';
      const img = document.createElement('img');
      img.src = fable.trinket.spritePath;
      img.alt = fable.trinket.name;
      const name = document.createElement('span');
      name.textContent = fable.trinket.name;
      item.appendChild(img);
      item.appendChild(name);
      this.showcaseGrid.appendChild(item);
    }

    this.completeOverlay.classList.remove('hidden');
    this.syncWindowState();
  }

  private setHint(html: string, tone: 'neutral' | 'error' | 'success'): void {
    this.hintRibbon.innerHTML = html;
    this.hintRibbon.classList.remove('hint-error', 'hint-success');
    if (tone === 'error') this.hintRibbon.classList.add('hint-error');
    if (tone === 'success') this.hintRibbon.classList.add('hint-success');
  }

  private startLoop(): void {
    const tick = (ts: number) => {
      if (!this.lastFrameTs) this.lastFrameTs = ts;
      const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastFrameTs) / 1000));
      this.lastFrameTs = ts;

      if (!this.paused) {
        this.renderer.step(dt);
      }
      this.renderer.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public sim(seconds: number): void {
    const steps = Math.max(1, Math.round(seconds * 60));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      this.renderer.step(dt);
    }
    this.renderer.render();
    this.syncWindowState();
  }

  private syncWindowState(): void {
    if (!window.game) return;
    const m = this.renderer.getMetrics();
    window.game.state = {
      screen: this.screen,
      score: this.saveData.score,
      lives: 3,
      fableIndex: this.currentFableIndex,
      fableId: FABLES[this.currentFableIndex]?.id ?? '',
      fableComplete: this.fableComplete,
      remainingCards: this.remainingCards.length,
      placedCount: this.placedCards.length,
      earnedTrinkets: [...this.saveData.earnedTrinketIds],
      selectedCardId: this.selectedCardId,
      muted: this.sound.isMuted(),
      player: { x: Math.round(m.cx), y: Math.round(m.cy) },
    };
  }

  private registerWindowHandle(): void {
    const handle: GameHandle = {
      state: {
        screen: this.screen,
        score: this.saveData.score,
        lives: 3,
        fableIndex: 0,
        fableId: FABLES[0].id,
        fableComplete: false,
        remainingCards: FABLES[0].cards.length,
        placedCount: 0,
        earnedTrinkets: [],
        selectedCardId: null,
        muted: false,
        player: { x: 860, y: 380 },
      },
      sim: (seconds: number) => this.sim(seconds),
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startNewGame: () => this.startNewGame(),
      placeCard: (cardId: string, ring: RingType) => this.attemptPlaceCard(cardId, ring),
      nextFable: () => this.nextFable(),
    };
    window.game = handle;
    this.syncWindowState();
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new StorybookCompassGame();
});
